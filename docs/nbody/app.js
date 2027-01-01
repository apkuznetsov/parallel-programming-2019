'use strict';
/*
 * Browser demo of lab 06: fixed thread pool, per-thread force accumulators,
 * reduction in fixed range order (deterministic), Web Workers as threads.
 */
(function () {
  const core = window.NBCore;
  const canvas = document.getElementById('nb-canvas');
  const ctx = canvas.getContext('2d');
  const $ = (id) => document.getElementById(id);
  const t = (k) => (window.I18N ? window.I18N.t(k) : k);

  const MAX_HW = Math.min(navigator.hardwareConcurrency || 4, 16);
  const elPreset = $('nb-preset');
  const elN = $('nb-n');
  const elNVal = $('nb-n-val');
  const elThreads = $('nb-threads');
  const elSpeed = $('nb-speed');
  const elTrails = $('nb-trails');
  const elRun = $('nb-run');
  const elReset = $('nb-reset');
  const elBench = $('nb-bench');
  const elHud = $('nb-hud');
  const elBenchOut = $('nb-bench-out');

  let presetKey = 'disk';
  let n = 1200;
  let threads = Math.min(4, MAX_HW);
  let speed = 2;
  let trails = false;
  let running = true;
  let seed = 20240601;

  let P = null;            // preset descriptor
  let s = null;            // state
  let e0 = 0;             // reference energy
  let ranges = [];        // contiguous [i0, i1) per worker
  let workers = [];
  let stepMsAvg = 0;
  let fpsAvg = 0;
  let frames = 0, lastFpsT = performance.now();
  let busy = false;
  let benching = false;

  // ---- pool ---------------------------------------------------------------

  // Generation counter: buildPool invalidates any stepOnce still awaiting
  // worker replies (preset/threads changed mid-step), so the loop can never
  // hang on a terminated worker.
  let gen = 0;

  function buildPool(T) {
    for (const w of workers) w.terminate();
    workers = [];
    ranges = [];
    const per = Math.ceil(s.n / T);
    for (let i = 0; i < T; i++) {
      const i0 = i * per;
      const i1 = Math.min(s.n, i0 + per);
      if (i0 >= i1) break;
      ranges.push([i0, i1]);
      const w = new Worker('nbody/worker.js');
      w._i0 = i0; w._i1 = i1;
      workers.push(w);
    }
    gen++;
  }

  // ---- one physics step ----------------------------------------------------

  function stepOnce() {
    return new Promise((resolve) => {
      const myGen = gen;
      let settled = false;
      const done = () => { if (!settled) { settled = true; resolve(); } };
      core.drift(s, P.dt);
      const out = new Map();
      const reqId = ++stepOnce._id | 0;
      let count = 0;
      const t0 = performance.now();
      const watchdog = setInterval(() => {
        // pool replaced (new scene / new thread count) or a worker went silent
        if (myGen !== gen || performance.now() - t0 > 4000) { clearInterval(watchdog); done(); }
      }, 24);
      for (const w of workers) {
        w.onmessage = (e) => {
          const d = e.data;
          if (d.reqId !== reqId || myGen !== gen) return;
          out.set(d.i0, d);
          if (++count === workers.length) {
            clearInterval(watchdog);
            // fixed range order → same result whatever the completion order
            for (const [i0, i1] of ranges) {
              const r = out.get(i0);
              core.kick(s, i0, i1, r.ax, r.ay, P.dt);
            }
            const ms = performance.now() - t0;
            stepMsAvg += (ms - stepMsAvg) * 0.1;
            done();
          }
        };
      }
      for (const w of workers) {
        w.postMessage({
          type: 'step', reqId, n: s.n, i0: w._i0, i1: w._i1,
          G: P.G, eps2: P.eps2,
          px: s.px.slice(), py: s.py.slice(), m: s.m.slice(),
        });
      }
    });
  }
  stepOnce._id = 0;

  // ---- scene ----------------------------------------------------------------

  function rebuild(newSeed) {
    P = core.PRESETS[presetKey];
    if (newSeed !== undefined) seed = newSeed;
    else seed = (seed + 1) | 0;
    s = P.make(core.mulberry32(seed >>> 0), n);
    core.accumulate(s, 0, s.n, P.G, P.eps2); // initial accelerations
    e0 = core.energy(s, P.G, P.eps2);
    trails = !!P.trails;
    elTrails.checked = trails;
    buildPool(threads);
    stepMsAvg = 0;
    paintBackground(true);
  }

  function applyN(nv) {
    P = core.PRESETS[presetKey];
    n = Math.max(P.minN, Math.min(P.maxN, nv));
    elN.min = P.minN; elN.max = P.maxN; elN.step = P.step;
    elN.value = n;
    elNVal.textContent = n;
    elN.disabled = P.minN === P.maxN;
    rebuild();
  }

  // ---- rendering ------------------------------------------------------------

  let cw = 0, ch = 0, dpr = 1;

  function themeColors() {
    const css = getComputedStyle(document.documentElement);
    return {
      bg: css.getPropertyValue('--nb-bg').trim() || '#0b0f19',
      body: css.getPropertyValue('--nb-body').trim() || '#7fb2ff',
      warm: css.getPropertyValue('--nb-warm').trim() || '#ffcf6b',
      hot: css.getPropertyValue('--nb-hot').trim() || '#ff9d5c',
    };
  }
  let col = themeColors();
  window.addEventListener('storage', () => { col = themeColors(); });
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', () => { col = themeColors(); paintBackground(true); });

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.round(canvas.clientWidth * dpr);
    ch = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw; canvas.height = ch;
      paintBackground(true);
    }
  }
  window.addEventListener('resize', resize);

  function paintBackground(hard) {
    const c = themeColors();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.bg;
    if (!hard && elTrails.checked) ctx.globalAlpha = 0.16;
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = 1;
  }

  function draw() {
    resize();
    paintBackground(false);
    const c = themeColors();
    const view = P.view;
    const sc = Math.min(cw, ch) * 0.46 / view;
    const ox = cw / 2, oy = ch / 2;
    ctx.fillStyle = c.body;
    for (let i = 0; i < s.n; i++) {
      const mi = s.m[i];
      const r = Math.max(1.1 * dpr, Math.cbrt(mi) * 1.5 * dpr);
      const x = ox + s.px[i] * sc, y = oy - s.py[i] * sc;
      if (mi >= 8) {
        ctx.fillStyle = c.hot;
        ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 6.2832); ctx.fill();
        ctx.fillStyle = c.warm;
      } else {
        ctx.fillStyle = c.body;
      }
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
  }

  // ---- HUD ------------------------------------------------------------------

  function updateHud() {
    frames++;
    const now = performance.now();
    if (now - lastFpsT > 500) {
      fpsAvg += (frames * 1000 / (now - lastFpsT) - fpsAvg) * 0.6;
      frames = 0; lastFpsT = now;
    }
    if (s.n <= 1200 && (updateHud._k = (updateHud._k || 0) + 1) % 30 === 1) {
      updateHud._e = core.energy(s, P.G, P.eps2);
    }
    const driftPct = s.n <= 1200 && updateHud._e !== undefined
      ? ((updateHud._e - e0) / Math.abs(e0) * 100).toFixed(2) + '%' : '—';
    const npl = (v, e1, eN, ru) => (window.I18N ? window.I18N.pl(v, e1, eN, ru) : eN);
    elHud.innerHTML =
      '<b>' + s.n + '</b> ' + npl(s.n, 'body', 'bodies', ['тело', 'тела', 'тел']) +
      ' · <b>' + workers.length + '</b> ' + npl(workers.length, 'thread', 'threads', ['поток', 'потока', 'потоков']) +
      ' · <b>' + stepMsAvg.toFixed(2) + ' ms</b> ' + t('perStep') +
      ' · <b>' + fpsAvg.toFixed(0) + ' fps</b>' +
      ' · ' + t('energyDrift') + ' <b>' + driftPct + '</b>';
  }

  // ---- loop -----------------------------------------------------------------
  // The loop is the single runner of physics steps; the benchmark is queued
  // as a flag so it never races stepOnce for the worker message handlers.

  let benchQueued = false;

  async function loop() {
    if (busy) return;
    busy = true;
    while (true) {
      if (benchQueued) { benchQueued = false; await runBenchmark(); }
      else if (running) {
        for (let k = 0; k < speed; k++) await stepOnce();
      }
      draw();
      updateHud();
      await new Promise((r) => requestAnimationFrame(r));
    }
  }

  // ---- benchmark --------------------------------------------------------------

  async function runBenchmark() {
    if (benching) return;
    benching = true;
    elBench.disabled = true;
    const configs = [...new Set([1, 2, 4, MAX_HW])].sort((a, b) => a - b);
    const B_N = 1000, B_STEPS = 60;
    const savedKey = presetKey, savedN = n, savedThreads = threads, savedSeed = seed;
    const results = [];
    elBenchOut.innerHTML = '<div class="bench-run">' + t('benchRunning') + '</div>';
    for (const T of configs) {
      presetKey = 'disk'; n = B_N; threads = T;
      rebuild(2024);
      for (let k = 0; k < 10; k++) await stepOnce(); // warm-up
      const t0 = performance.now();
      for (let k = 0; k < B_STEPS; k++) await stepOnce();
      results.push([T, (performance.now() - t0) / B_STEPS]);
    }
    presetKey = savedKey; n = savedN; threads = savedThreads;
    rebuild(savedSeed);
    const base = results[0][1];
    let maxSp = 1;
    for (const [, ms] of results) maxSp = Math.max(maxSp, base / ms);
    let html = '<table class="bench-table"><tr><th>' + t('benchThreads') + '</th><th>' +
      t('benchMs') + '</th><th>' + t('benchSpeedup') + '</th><th></th></tr>';
    for (const [T, ms] of results) {
      const sp = base / ms;
      html += '<tr><td>' + T + '</td><td>' + ms.toFixed(2) + '</td><td class="sp">' +
        sp.toFixed(2) + '×</td><td class="barcell"><div class="bar" style="width:' +
        Math.round(100 * sp / maxSp) + '%"></div></td></tr>';
    }
    html += '</table><p class="bench-note">' + t('benchNote') + '</p>';
    elBenchOut.innerHTML = html;
    elBench.disabled = false;
    benching = false;
  }

  // ---- wiring -----------------------------------------------------------------

  for (const k of Object.keys(core.PRESETS)) {
    const o = document.createElement('option');
    o.value = k; o.dataset.i18n = 'preset.' + k;
    elPreset.appendChild(o);
  }
  for (const T of [...new Set([1, 2, 4, MAX_HW])].sort((a, b) => a - b)) {
    const o = document.createElement('option');
    o.value = T; o.textContent = T + (T === MAX_HW ? ' ← max' : '');
    elThreads.appendChild(o);
  }
  elThreads.value = threads;
  // Belt and braces: label the freshly created options even if the initial
  // i18n pass happened before this script ran (script order / caching).
  if (window.I18N) window.I18N.apply();

  elPreset.addEventListener('change', () => { presetKey = elPreset.value; applyN(core.PRESETS[presetKey].maxN >= 1200 ? 1200 : core.PRESETS[presetKey].maxN); });
  elN.addEventListener('input', () => { n = +elN.value; elNVal.textContent = n; });
  elN.addEventListener('change', () => rebuild());
  elThreads.addEventListener('change', () => { threads = +elThreads.value; buildPool(threads); });
  elSpeed.addEventListener('input', () => { speed = +elSpeed.value; });
  elTrails.addEventListener('change', () => { if (!elTrails.checked) paintBackground(true); });
  elRun.addEventListener('click', () => {
    running = !running;
    elRun.textContent = running ? t('pause') : t('play');
  });
  elReset.addEventListener('click', () => rebuild());
  elBench.addEventListener('click', () => { benchQueued = true; });
  window.addEventListener('langchange', () => {
    elRun.textContent = running ? t('pause') : t('play');
    for (const o of elThreads.options) if (!/^\d+$/.test(o.textContent)) o.textContent = o.value + (o.value == MAX_HW ? ' ← max' : '');
  });

  applyN(1200);
  resize();
  loop();
})();
