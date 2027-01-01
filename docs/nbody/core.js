'use strict';
/*
 * Shared physics core of the browser N-body demo.
 * Loaded on the page and inside the Web Workers (importScripts).
 *
 * The model mirrors lab 06 of this repository:
 *   pairwise softened gravity   a_i = Σ_j G·m_j·Δr / (r²+eps²)^{3/2}
 *   leapfrog advance            dv = a·dt,  dp = (v + dv/2)·dt
 * Forces are accumulated per thread over disjoint index ranges and
 * reduced in a fixed range order, so the result is deterministic
 * regardless of the order in which the workers finish — the same
 * per-thread-accumulator + fixed-reduction scheme as in BodiesSimulation.
 */

// Deterministic RNG (same seed → same scene, like the seeded Java one).
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeState(n) {
  return {
    n,
    px: new Float64Array(n), py: new Float64Array(n),
    vx: new Float64Array(n), vy: new Float64Array(n),
    m: new Float64Array(n),
    ax: new Float64Array(n), ay: new Float64Array(n),
  };
}

// Accumulate accelerations for bodies [i0, i1) from every other body.
// O(range · n); the cutoff eps2 suppresses the r→0 singularity.
function accumulate(s, i0, i1, G, eps2) {
  const n = s.n, px = s.px, py = s.py, m = s.m, ax = s.ax, ay = s.ay;
  for (let i = i0; i < i1; i++) {
    const xi = px[i], yi = py[i];
    let sx = 0, sy = 0;
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const dx = px[j] - xi, dy = py[j] - yi;
      const r2 = dx * dx + dy * dy + eps2;
      const k = G * m[j] / (r2 * Math.sqrt(r2));
      sx += dx * k;
      sy += dy * k;
    }
    ax[i] += sx;
    ay[i] += sy;
  }
}

// Leapfrog pair, the staggered reading of the lab's dv/dp formulas:
// drift with the acceleration stored from the previous force evaluation,
// then kick with ½(a_old + a_new) once the new forces are reduced.
// s.ax/s.ay always hold the acceleration at the *current* position.
function drift(s, dt) {
  const n = s.n, px = s.px, py = s.py, vx = s.vx, vy = s.vy, ax = s.ax, ay = s.ay;
  const h = 0.5 * dt * dt;
  for (let i = 0; i < n; i++) {
    px[i] += vx[i] * dt + ax[i] * h;
    py[i] += vy[i] * dt + ay[i] * h;
  }
}

function kick(s, i0, i1, nx, ny, dt) {
  const vx = s.vx, vy = s.vy, ax = s.ax, ay = s.ay;
  const h = 0.5 * dt;
  for (let i = i0; i < i1; i++) {
    vx[i] += (ax[i] + nx[i]) * h;
    vy[i] += (ay[i] + ny[i]) * h;
    ax[i] = nx[i];
    ay[i] = ny[i];
  }
}

// Total energy (kinetic + softened potential) for the drift readout.
function energy(s, G, eps2) {
  const n = s.n, px = s.px, py = s.py, vx = s.vx, vy = s.vy, m = s.m;
  let e = 0;
  for (let i = 0; i < n; i++) {
    e += 0.5 * m[i] * (vx[i] * vx[i] + vy[i] * vy[i]);
    for (let j = i + 1; j < n; j++) {
      const dx = px[j] - px[i], dy = py[j] - py[i];
      e -= G * m[i] * m[j] / Math.sqrt(dx * dx + dy * dy + eps2);
    }
  }
  return e;
}

// ---------------------------------------------------------------------------
// Scene generators. Every initial velocity is analytic (circular Keplerian
// speed, virialised dispersion, Chenciner–Montgomery choreography) — the same
// convention as the gallery scenes rendered by the Java engine.
// make(rng, n) → state + per-preset constants; n is clamped per preset.
// ---------------------------------------------------------------------------

function fromArrays(px, py, vx, vy, m) {
  const s = makeState(px.length);
  s.px.set(px); s.py.set(py); s.vx.set(vx); s.vy.set(vy); s.m.set(m);
  return s;
}

const PRESETS = {
  // Three-body choreography (Chenciner–Montgomery), G = m = 1,
  // classic initial conditions, period ≈ 6.326.
  eight: {
    minN: 3, maxN: 3, step: 1,
    G: 1, eps2: 1e-8, dt: 0.0025, view: 1.7, trails: true,
    make() {
      const p = 0.9700436, q = -0.24308753;
      const u = -0.93240737, w = -0.86473146;
      return fromArrays(
        [p, 0, -p],
        [q, 0, -q],
        [-u / 2, u, -u / 2],
        [-w / 2, w, -w / 2],
        [1, 1, 1],
      );
    },
  },

  // Equal-mass binary + circumbinary disk on near-circular orbits.
  binary: {
    minN: 60, maxN: 4000, step: 20,
    G: 1, eps2: 0.05, dt: 0.002, view: 26, trails: false,
    make(rng, n) {
      const mStar = 120, d = 4, M = 2 * mStar, nd = n - 2; // G = 1
      const v = Math.sqrt(mStar / (2 * d)); // equal-mass circular binary
      const px = [d / 2, -d / 2], py = [0, 0], vx = [0, 0], vy = [v, -v], m = [mStar, mStar];
      for (let k = 0; k < nd; k++) {
        const r = 5 + 12 * Math.sqrt(rng());
        const a = rng() * Math.PI * 2;
        const vk = Math.sqrt(M / r) * (1 + 0.015 * (rng() + rng() - 1));
        px.push(r * Math.cos(a)); py.push(r * Math.sin(a));
        vx.push(-vk * Math.sin(a)); vy.push(vk * Math.cos(a));
        m.push(0.001);
      }
      return fromArrays(px, py, vx, vy, m);
    },
  },

  // Differentially rotating dust disk around a massive core.
  disk: {
    minN: 100, maxN: 6000, step: 50,
    G: 1, eps2: 0.3, dt: 0.0015, view: 22, trails: false,
    make(rng, n) {
      const M = 2500;
      const px = [0], py = [0], vx = [0], vy = [0], m = [M];
      for (let k = 1; k < n; k++) {
        const r = 2.2 + 19 * Math.pow(rng(), 0.7);
        const a = rng() * Math.PI * 2;
        const vk = Math.sqrt(M / r) * (1 + 0.01 * (rng() + rng() - 1));
        px.push(r * Math.cos(a)); py.push(r * Math.sin(a));
        vx.push(-vk * Math.sin(a)); vy.push(vk * Math.cos(a));
        m.push(0.0005);
      }
      return fromArrays(px, py, vx, vy, m);
    },
  },

  // Counter-rotating rings around a core.
  rings: {
    minN: 60, maxN: 4000, step: 20,
    G: 1, eps2: 0.04, dt: 0.002, view: 17, trails: false,
    make(rng, n) {
      const M = 1100;
      const px = [0], py = [0], vx = [0], vy = [0], m = [M];
      const half = Math.floor((n - 1) / 2);
      for (let k = 0; k < n - 1; k++) {
        const inner = k < half;
        const r = (inner ? 6 : 12) + (inner ? 0.9 : 1.4) * (rng() + rng() - 1);
        const a = rng() * Math.PI * 2;
        const dir = inner ? 1 : -1;
        const vk = Math.sqrt(M / r) * (1 + 0.02 * (rng() + rng() - 1));
        px.push(r * Math.cos(a)); py.push(r * Math.sin(a));
        vx.push(-dir * vk * Math.sin(a)); vy.push(dir * vk * Math.cos(a));
        m.push(0.001);
      }
      return fromArrays(px, py, vx, vy, m);
    },
  },

  // Two virialised clusters on a near-parabolic collision course.
  collide: {
    minN: 100, maxN: 3000, step: 20,
    G: 1, eps2: 0.5, dt: 0.0015, view: 34, trails: true,
    make(rng, n) {
      const per = Math.max(20, Math.floor(n / 2));
      const N = 2 * per, Mc = per, R = 5, sigma = 0.2 * Math.sqrt(Mc / R);
      const px = new Float64Array(N), py = new Float64Array(N);
      const vx = new Float64Array(N), vy = new Float64Array(N);
      const m = new Float64Array(N).fill(1);
      const gauss = () => (rng() + rng() + rng() + rng() - 2) * 1.2;
      for (let c = 0; c < 2; c++) {
        const sgn = c === 0 ? 1 : -1;
        const cx = 16 * sgn, cy = -1.6 * sgn;        // mirror-symmetric setup
        const vhx = -3.6 * sgn, vhy = -0.4 * sgn;   // slight offset ⇒ tidal tails
        for (let k = 0; k < per; k++) {
          const i = c * per + k;
          const r = R * Math.sqrt(rng()), a = rng() * Math.PI * 2;
          px[i] = cx + r * Math.cos(a); py[i] = cy + r * Math.sin(a);
          vx[i] = vhx + sigma * gauss(); vy[i] = vhy + sigma * gauss();
        }
      }
      return fromArrays(px, py, vx, vy, m);
    },
  },

  // Random cloud, the closest analogue of BodyGeneratorRandom from the Java lab.
  cloud: {
    minN: 60, maxN: 1500, step: 20,
    G: 1, eps2: 1.0, dt: 0.0015, view: 16, trails: true,
    make(rng, n) {
      const px = new Float64Array(n), py = new Float64Array(n);
      const vx = new Float64Array(n), vy = new Float64Array(n);
      const m = new Float64Array(n);
      const R = 9, sigma = 0.5 * Math.sqrt(n / R);
      for (let i = 0; i < n; i++) {
        const r = R * Math.sqrt(rng()), a = rng() * Math.PI * 2;
        px[i] = r * Math.cos(a); py[i] = r * Math.sin(a);
        vx[i] = sigma * (rng() + rng() + rng() - 1.5); vy[i] = sigma * (rng() + rng() + rng() - 1.5);
        m[i] = 0.5 + rng();
      }
      return fromArrays(px, py, vx, vy, m);
    },
  },
};

if (typeof self !== 'undefined' && typeof window === 'undefined') {
  self.NBCore = { mulberry32, makeState, accumulate, drift, kick, energy, PRESETS, fromArrays };
} else if (typeof window !== 'undefined') {
  window.NBCore = { mulberry32, makeState, accumulate, drift, kick, energy, PRESETS, fromArrays };
}
