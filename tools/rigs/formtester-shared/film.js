// The form tester film: an operator walks the five measurements, the views and the display modes.
// Everything is a pure function of t over an event list, so live.js can drive the same machinery with its own list.
import * as THREE from 'three';
import {runSim} from 'teardown-kit/runtime.js';
import {createConsole, DISPLAY} from './console.js';
import {evaluate, MODES, probeAt, readingAt, scanAt, scanDur, sweep} from './model.js';
import {createStage} from './stage.js';
import {COL, HOUSING, PART_Y, TABLE_TOP, COL_TOP} from './rig.js';

export const SCRIPT = [
  {t: 0, mode: 'round', view: 'hero'},
  {t: 3.2, view: 'probe'},
  {t: 6.2, view: 'hero'},
  {t: 6.8, display: 'labels'},
  {t: 9.6, display: 'labels'},
  {t: 10.0, mode: 'runout', view: 'hero'},
  {t: 13.4, display: 'section'},
  {t: 16.6, display: 'section'},
  {t: 17.0, mode: 'axial', view: 'probe'},
  {t: 22.6, mode: 'cyl', view: 'table'},
  {t: 30.0, view: 'hero'},
  {t: 30.4, display: 'exploded'},
  {t: 33.4, display: 'exploded'},
  {t: 34.0, mode: 'straight', view: 'probe'},
];
export const DURATION = 42;
export const APPROACH = 1.2;
const D2R = Math.PI / 180;
const smoother = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * u * (u * (u * 6 - 15) + 10); };
export const ss = (a, b, t) => smoother((t - a) / (b - a));

export const modeAt = (ev, t) => {
  const list = ev.filter((e) => e.mode && e.t <= t);
  const cur = list[list.length - 1], prev = list[list.length - 2];
  return {mode: cur.mode, t0: cur.t, prev: prev?.mode ?? cur.mode};
};
export const displayAt = (ev, t) => {
  const out = Object.fromEntries(DISPLAY.map((k) => [k, 0]));
  for (const e of ev) if (e.display && e.t <= t) out[e.display] = out[e.display] ? 0 : 1;
  return out;
};
const lastFlip = (ev, key, t) => ev.filter((e) => e.display === key && e.t <= t).pop()?.t ?? -9;
export const easedDisplay = (ev, key, t, dur = 0.8) => { const on = displayAt(ev, t)[key], k = ss(lastFlip(ev, key, t), lastFlip(ev, key, t) + dur, t); return on ? k : 1 - k; };

// probe tip in world metres for a mode at progress p
const tipOf = (mode, p) => {
  const M = MODES[mode], {s, r} = probeAt(mode, p);
  return M.probe === 'axial' ? {x: r / 1000, y: PART_Y + s / 1000 + 0.0015, probe: 'axial'} : {x: r / 1000 + 0.0015, y: PART_Y + s / 1000, probe: 'radial'};
};
/** the measuring state at time t: mode, progress, readings, result, probe pose */
export function measureAt(ev, t) {
  const {mode, t0, prev} = modeAt(ev, t);
  const tau = t - t0;
  const p = Math.min(1, Math.max(0, (tau - APPROACH) / scanDur(mode)));
  const a = tipOf(prev, 1), b = tipOf(mode, 0), now = tipOf(mode, p);
  // approach: lift clear (12 mm out, 15 mm up), travel, set down
  const k = ss(0, APPROACH, tau);
  let tip = now;
  if (tau < APPROACH && (prev !== mode)) {
    const lift = Math.sin(Math.PI * k);
    tip = {x: a.x + (b.x - a.x) * k + 0.012 * lift, y: a.y + (b.y - a.y) * k + 0.015 * lift, probe: k < 0.5 ? a.probe : b.probe};
  }
  const pts = p > 0 ? sweep(mode, p, 240) : [];
  const value = evaluate(mode, pts);
  let cx = 0, cy = 0, mid = 0;
  if (pts.length) {
    mid = pts.reduce((s, q) => s + q.a, 0) / pts.length;
    if (MODES[mode].eval === 'circle' && p > 0.6) { pts.forEach((q) => { cx += q.a * Math.cos(q.th); cy += q.a * Math.sin(q.th); }); cx *= 2 / pts.length; cy *= 2 / pts.length; }
  }
  const {th} = scanAt(mode, p);
  return {mode, p, th, tip, pts, value, cx, cy, mid, reading: p > 0 ? readingAt(mode, th, scanAt(mode, p).u) : 0};
}

// ------------------------------------------------------------ views: target (m), az / el (deg), distance (m)
export const VIEW_FN = {
  hero: (u, m) => ({tx: 0.07, ty: 0.3, tz: 0, az: 32 + 1.6 * u, el: 18, d: 1.75, sx: -30, sy: -20}),
  probe: (u, m) => ({tx: m.tip.x - 0.01, ty: m.tip.y, tz: 0, az: 18 + 1.2 * u, el: 9, d: 0.36, sx: 0, sy: -10}),
  table: (u, m) => ({tx: 0.0, ty: 0.33, tz: 0, az: -24 + 1.5 * u, el: 20, d: 0.72, sx: 20, sy: -10}),
  top: (u, m) => ({tx: 0.02, ty: 0.3, tz: 0, az: 30 + 2 * u, el: 68, d: 0.95, sx: 0, sy: 0}),
};
const blend = (a, b, k) => {
  const o = {};
  for (const key in b) o[key] = key === 'az' ? a.az + ((((b.az - a.az + 540) % 360) - 180) * k) : a[key] + (b[key] - a[key]) * k;
  return o;
};
export function camAt(ev, t, m) {
  const V = ev.filter((e) => e.view).map((e) => [e.t, e.view]);
  let i = 0;
  while (i < V.length - 1 && V[i + 1][0] <= t) i++;
  const cur = VIEW_FN[V[i][1]](t - V[i][0], m);
  if (i > 0) { const k = ss(V[i][0], V[i][0] + 1.4, t); if (k < 1) return blend(VIEW_FN[V[i - 1][1]](t - V[i - 1][0], m), cur, k); }
  return cur;
}
export const viewAt = (ev, t) => ev.filter((e) => e.view && e.t <= t).pop();

// ------------------------------------------------------------ the operator's pointer (film tour)
const REST = [[820, 520], [700, 430], [940, 560], [760, 380]];
export function makeCursor(ui, ev) {
  const EV = ev.filter((e) => e.t > 0).flatMap((e) => {
    const out = [];
    if (e.mode) out.push({t: e.t, spot: ui.spots[e.mode]});
    if (e.view) out.push({t: e.t + (e.mode ? 0.4 : 0), spot: ui.spots[e.view]});
    if (e.display) out.push({t: e.t, spot: ui.spots[e.display]});
    return out;
  });
  const WP = [[0, 820, 520]];
  EV.forEach((e, i) => { WP.push([e.t - 0.18, ...e.spot], [e.t + 0.22, ...e.spot], [e.t + 1.5, ...REST[i % REST.length]]); });
  WP.sort((a, b) => a[0] - b[0]);
  return (t) => {
    let i = 0;
    while (i < WP.length - 2 && t > WP[i + 1][0]) i++;
    const [t0, x0, y0] = WP[i], [t1, x1, y1] = WP[i + 1];
    const k = ss(t0, t1, t), len = Math.hypot(x1 - x0, y1 - y0), bow = Math.sin(Math.PI * k) * Math.min(24, len * 0.07);
    let press = false, ring = 0, rx = 0, ry = 0;
    for (const e of EV) { if (t >= e.t - 0.07 && t < e.t + 0.09) press = true; if (t >= e.t && t < e.t + 0.55) { ring = 1 - (t - e.t) / 0.55; [rx, ry] = e.spot; } }
    return {x: x0 + (x1 - x0) * k + (len ? (-(y1 - y0) / len) * bow : 0), y: y0 + (y1 - y0) * k + (len ? ((x1 - x0) / len) * bow : 0), press, ring, ringX: rx, ringY: ry};
  };
}

// ------------------------------------------------------------ labels
const V3 = THREE.Vector3;
const PARTS = [
  {name: 'LUFTGELAGERTER DREHTISCH', sub: 'SPINDELACHSE = BEZUG A', at: () => new V3(0.08, (HOUSING[0] + HOUSING[1]) / 2, 0.08)},
  {name: 'ZENTRIER- UND KIPPTISCH', sub: 'RICHTET DIE ACHSE AUS', at: () => new V3(0.06, TABLE_TOP - 0.013, 0.06)},
  {name: 'DREIBACKENFUTTER', sub: 'SPANNT ZAPFEN A', at: () => new V3(0.04, TABLE_TOP + 0.02, 0.03)},
  {name: 'PRÜFLING', sub: 'STUFENWELLE ⌀30 / ⌀26', at: () => new V3(-0.015, PART_Y + 0.08, 0)},
  {name: 'MESSSÄULE (Z)', sub: 'FÄHRT DEN TASTER HOCH', at: () => new V3(COL[0] + 0.01, COL_TOP - 0.04, COL[1] + 0.03)},
  {name: 'RADIALARM (R)', sub: 'STELLT DEN MESSRADIUS', at: (m) => new V3(m.tip.x + 0.08, m.tip.y, 0)},
  {name: 'HEBELTASTER', sub: 'RUBINKUGEL ⌀3 MM', at: (m) => new V3(m.tip.x, m.tip.y, 0)},
];
export function makeLabels(st) {
  return (m, o) => {
    if (o < 0.02) return [];
    const pts = PARTS.map((p) => ({p, at: st.project(...p.at(m).toArray())})).filter((x) => x.at && x.at[0] > 360 && x.at[0] < 1210 && x.at[1] > 120 && x.at[1] < 820);
    const L = pts.filter((x) => x.at[0] < 780).sort((a, b) => a.at[1] - b.at[1]);
    const R = pts.filter((x) => x.at[0] >= 780).sort((a, b) => a.at[1] - b.at[1]);
    const out = [];
    const stack = (col, x, w) => { let y = 140; for (const c of col) { y = Math.max(y, Math.min(790, c.at[1] - 10)); out.push({name: c.p.name, sub: c.p.sub, at: c.at, label: [x, y], w, o}); y += 36; } };
    stack(L, 370, 190);
    stack(R, 1020, 190);
    return out;
  };
}

/** draw one frame of the machine and the console from an event list at time t */
export function makeFrame(st, ui, ev, cursorAt) {
  const labels = makeLabels(st);
  return (t, extra = {}) => {
    const m = measureAt(ev, t);
    const disp = displayAt(ev, t);
    const explode = easedDisplay(ev, 'exploded', t);
    const section = easedDisplay(ev, 'section', t, 0.5);
    let cam = camAt(ev, t, m);
    if (extra.orbit) cam = {...cam, az: cam.az + extra.orbit.az, el: Math.max(2, Math.min(85, cam.el + extra.orbit.el)), d: cam.d * extra.orbit.k};
    st.frame({th: m.th, probe: m.tip.probe, tipX: m.tip.x, tipY: m.tip.y, explode, section}, {...cam, az: cam.az * D2R, el: cam.el * D2R});
    const v = viewAt(ev, t);
    ui.update({mode: m.mode, progress: m.p, th: m.th, pts: m.pts, value: m.value, cx: m.cx, cy: m.cy, mid: m.mid, reading: m.reading, view: v.view, display: disp,
      callouts: labels(m, easedDisplay(ev, 'labels', t, 0.5) * ss(v.t + 1.0, v.t + 1.6, t)), cursor: cursorAt ? cursorAt(t) : extra.cursor});
  };
}

export const DEFAULTS = {duration: DURATION, fps: 60, theme: 'light', hud: {enabled: false, title: 'Formmessgerät', subtitle: ''}, director: {enabled: false}, watermark: ''};
export const run = () => runSim(DEFAULTS, async ({canvas, capture}) => {
  const st = createStage({canvas});
  const resize = () => st.resize(1600, 900, capture ? devicePixelRatio || 1 : Math.min(devicePixelRatio || 1, 2));
  resize();
  const ui = createConsole(document.getElementById('app'));
  const frame = makeFrame(st, ui, SCRIPT, makeCursor(ui, SCRIPT));
  return {resize, render(t) { frame(t); return {}; }};
});
