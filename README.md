# Parallel Programming: Six Labs in C++, C# and Java

[Русская версия](README-ru.md)

Course lab work (2020–2024): hands-on study of parallel-process interaction models —
shared memory, locks and conditions, message-like portfolios of tasks — plus cache-aware
algorithms and thread-pool engineering in a real-time simulation.

| # | Lab | Stack | What it demonstrates | Details |
|---|-----|-------|----------------------|---------|
| 01 | Static vs dynamic arrays | C++17 | allocation locality, function-call overhead microbenchmarks | [README](01-static-or-dynamic-array-test/README.md) |
| 02 | Block matrix multiplication | C# / .NET 8 | recursive block division, transpose-multiply, generic `INumber<T>` kernels | [README](02-block-matrix-multiplication/README.md) |
| 03 | Producer–consumer | Java | `ReentrantLock` with two conditions, ring buffer copy | [README](03-producer-and-consumer/README.md) |
| 04 | File diff | Java | three-thread read/compare pipeline | [README](04-file-diff/README.md) |
| 05 | Finding primes | Java | shared sorted buffer, cross-thread coverage synchronization | [README](05-finding-primes/README.md) |
| 06 | N-body problem | Java / Swing | per-thread force accumulators, deterministic reduction, fixed pool | [README](06-n-body-problem/README.md) |

## Demo (lab 06)

Sequential run:

![](about/n-body-problem-sequential.gif)

Parallel run (`threadsNum` from `settings.xml`):

![](about/n-body-problem-parallel.gif)

Simulation settings (window size, bodies, step, threads) come from `settings.xml`;
`durationSeconds` counts simulated time, not wall clock:

![](about/n-body-problem-settings.png)

### N-body gallery

Scenes rendered by the same lab-06 engine; every initial velocity is analytic
(Kepler circular speed, virialized dispersion, Chencin–Montgomery choreography):

| Differentially rotating dust disk — spiral winding | Counter-rotating rings around a core |
|---|---|
| ![](about/gallery/nbody-disk.gif) | ![](about/gallery/nbody-rings.gif) |
| **Equal-mass binary + circumbinary disk** | **Collision of two star clusters (tidal tails)** |
| ![](about/gallery/nbody-binary.gif) | ![](about/gallery/nbody-collide.gif) |
| **Figure-eight: three-body choreography** | |
| ![](about/gallery/nbody-eight.gif) | |

## Requirements

- JDK 16+ (records); CI matrix runs 17 and 21
- .NET 8 SDK (lab 02 was migrated from the EOL `netcoreapp3.1`)
- CMake 3.16+ and a C++17 compiler (lab 01 was ported from MSVC/Windows-only code)

## Build & run

Every lab is self-contained in its directory (no third-party dependencies anywhere).

```bash
# 01 — C++ microbenchmarks (four executables)
cmake -S 01-static-or-dynamic-array-test -B build01 -DCMAKE_BUILD_TYPE=Release
cmake --build build01 -j
./build01/static_creation && ./build01/dynamic_creation && ./build01/test1 && ./build01/test2

# 02 — C# matrix multiplication benchmarks
dotnet build 02-block-matrix-multiplication/lab.csproj -c Release
dotnet run --project 02-block-matrix-multiplication   # long: sizes go up to 2048x2048

# 03 — producer/consumer (sizes in elements; defaults 5M / 2.5M)
javac -d out03 $(find 03-producer-and-consumer/src -name '*.java')
java -cp out03 Main 5000000 2500000
java -cp out03 SequentialMain 5000000 2500000
# historical lab sizes (500M elements, ~5 GB heap):
java -Xmx6g -cp out03 Main 500000000 250000000

# 04 — file diff (creates and removes two sample files in the current directory)
javac -d out04 $(find 04-file-diff/src -name '*.java')
java -cp out04 Main

# 05 — primes: seq|par [lastNumber [threadsNum]]
javac -d out05 $(find 05-finding-primes/src -name '*.java')
java -cp out05 Main seq 1000000
java -cp out05 Main par 1000000 4      # both must print the same count=

# 06 — N-body GUI (reads settings.xml from the current directory)
javac -d out06 $(find 06-n-body-problem/src -name '*.java')
cd 06-n-body-problem && java -cp ../out06 kuznetsov.nbodyproblemgui.Main
```

## Repository layout

```
01-static-or-dynamic-array-test/  C++17, CMake
02-block-matrix-multiplication/   C#, .NET 8
03-producer-and-consumer/         Java
04-file-diff/                     Java
05-finding-primes/                Java
06-n-body-problem/                Java + Swing (main lab)
about/                            demo GIFs and settings screenshot
```

## License

Released under the [Apache-2.0](LICENSE) license.
