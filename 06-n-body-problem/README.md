# Lab 06 — Gravitational N-Body Problem (Java + Swing)

[← Back to overview](../README.md)

## Task

Simulate the gravitational interaction of `n` bodies on a 2D plane with a parallel program
built on one of the interaction models: bodies are "interacting equals", each pair
contributes `F = G·mᵢ·mⱼ/r²` (with a cutoff distance `eps` to suppress the singularity),
positions advance by the leapfrog scheme `dv = (F/m)·dt`, `dp = (v + dv/2)·dt`. The program
renders the moving bodies in a window for a simulated duration.

## Demo

Sequential: ![](../about/n-body-problem-sequential.gif) &nbsp;&nbsp;
Parallel: ![](../about/n-body-problem-parallel.gif)

Settings file contents: ![](../about/n-body-problem-settings.png)

More scenes rendered with this engine (disk, counter-rotating rings, cluster collision,
binary + circumbinary disk, figure-eight choreography): see the
[gallery section of the root README](../README.md#n-body-gallery).

## Architecture

```
src/kuznetsov/
  physics/       Body (m, p, v, f), BodyGenerator (interface), BodyGeneratorRandom, Physics (G, dv, dp)
  point/         Point (mutable 2D vector), Points (distance, direction)
  simulation/    Simulation interface (dt/n/p/compute/shutdown)
  nbodyproblem/  BodiesParameters (validated record) + defaults, BodiesSimulation (the solver)
  nbodyproblemgui/ Main, ParamsParser (+Defaults)
  simulationgui/   SimulationFrame, SimulationPanel (Swing Timer drives compute; paint only renders)
```

`Main` reads `settings.xml` from the current directory, builds random bodies around the
window center, and starts the GUI.

## Parallel model

`BodiesSimulation.compute()` runs on a fixed thread pool (`threadsNum` threads) in
barrier-separated phases:

1. **forces** — body indices are split into contiguous ranges; thread `t` owns pairs
   `(i, j)`, `i < j`, with `i` in its range, and applies Newton's third law (`+df` to `i`,
   `-df` to `j`) into **its own** accumulator arrays — no locks, no critical sections;
   coincident bodies (`distance == 0`) are skipped (they used to yield `NaN`);
2. **reduction** — after all threads join, forces are summed into the bodies in a fixed
   thread order, making every run **bit-for-bit deterministic**;
3. **moves** — `dv`/`dp` updates over disjoint body ranges.

The solver runs from the Swing `Timer` action; painting only renders the state. Closing the
window stops the timer and shuts the executor down.

## Build & Run

```bash
# run from this directory
javac -d out $(find src -name '*.java')
java -cp out kuznetsov.nbodyproblemgui.Main   # settings.xml is read from the cwd
```

## Settings (`settings.xml`)

| tag | meaning | default |
|-----|---------|---------|
| `width` / `height` | window size | 500 / 500 |
| `bodiesNum` | number of bodies | 4 |
| `bodyMass` | mass of each body | 1e10 |
| `deltaTime` | simulated step, ms | 16 |
| `durationSeconds` | simulated duration (not wall clock!) | 10 s |
| `errorDistance` | force cutoff radius | 1e2 |
| `threadsNum` | worker threads | 1 |

A missing or malformed tag silently falls back to its default. `threadsNum` is capped at 64;
on an 8-core laptop 4–8 threads already give ~2.5× on 500 bodies.

## Notes

- Numerically verified (tests, not claims): a two-body circular orbit — analytic
  `v = sqrt(G·m/2r)` — stays closed within ~5% over a full period; the center of mass
  drifts < 1e-12 px; total momentum is conserved to machine precision (pairwise ±ΔF is
  exact). This is a leapfrog scheme with a fixed `deltaTime` and a near-field cutoff:
  it is built for visual dynamics, not for long-term energy conservation (with the cutoff
  disabled, violent close encounters make the fixed `dt` far too coarse — which is exactly
  what `errorDistance` exists to prevent).
- Historically this lab shipped as two separate projects (`06-n-body-problem-parallel`
  with an `NbodySolver` of `Callable` portfolios and synchronized critical sections, and a
  sequential twin). A later refactor merged them into the single `Simulation` above — the
  parallel path was lost during that merge (`threadsNum` was parsed but unused) and has
  been re-implemented as the lock-free accumulator scheme described here.
- N-body motion is chaotic: changing the summation order (or thread count) changes the
  exact trajectory after enough steps; the parallel and sequential runs agree bit-for-bit
  only at `threadsNum = 1`.
- `durationSeconds=2000000` in the shipped config means ~23 simulated days; reduce it for
  quick look-and-feel runs.
