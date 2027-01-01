'use strict';
/*
 * One physics worker: owns a contiguous index range of bodies and computes
 * their accelerations from the full state snapshot broadcast by the main
 * thread (message passing — SharedArrayBuffer would need COOP/COEP headers
 * that GitHub Pages cannot set).
 */
importScripts('core.js');

self.onmessage = (e) => {
  const d = e.data;
  if (d.type !== 'step') return;
  const s = {
    n: d.n,
    px: d.px, py: d.py, m: d.m,
    ax: new Float64Array(d.n), ay: new Float64Array(d.n),
  };
  self.NBCore.accumulate(s, d.i0, d.i1, d.G, d.eps2);
  self.postMessage(
    { type: 'forces', reqId: d.reqId, i0: d.i0, i1: d.i1, ax: s.ax, ay: s.ay },
    [s.ax.buffer, s.ay.buffer],
  );
};
