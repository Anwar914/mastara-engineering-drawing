// The form tester's math. No three.js in here.
// A stepped shaft (Mastara "Stufenwelle", mm) stands in a 3-jaw chuck on an air-bearing rotary table. The datum journal A
// (s 1.8 … 11.6) sits in the chuck, so the spindle axis is datum axis A. A lever probe on a column (Z) and a radial arm
// (R) touches the part; the table angle θ is the one input that drives every reading.
//
//   reading  a(θ, u) = Σ a_k · sin(k θ + φ_k) + Σ b_j · sin(2π f_j u + ψ_j)       (sample part, mm)
//   roundness   = range of a − (c_x cos θ + c_y sin θ)        least-squares circle (Gauss): c = 2/N Σ a·(cos, sin)
//   runout      = range of a                                     (about datum axis A, ISO 1101)
//   axial runout = range of a on one measuring circle           (probe axial)
//   cylindricity = range of a − (c_x(u) cos θ + c_y(u) sin θ)  with the centre line fitted along the scan
//   straightness = range of a − (m u + c)                       least-squares line along one generatrix

export const PROFILE = [[0, 6.2], [1.8, 8], [11.6, 8], [11.6, 13.1], [28.6, 13.1], [48.6, 17.5], [56.4, 17.5], [56.4, 15], [71.3, 15], [71.3, 9], [102.2, 9], [104, 7.2]];
export const REV = 3.5; // seconds per table revolution in the scan (about 17 rpm, a usual form tester speed)

// The five measurements, each on the feature the 2D drawing names. probe: 'radial' or 'axial'.
export const MODES = {
  round: {sym: '○', de: 'RUNDHEIT', tol: 0.02, probe: 'radial', s: 63.8, r: 15, turns: 1, eval: 'circle',
    model: {rot: [[1, 2, 0.3], [0.5, 3, 1.1], [0.25, 5, 2], [0.9, 1, 0.7]], lin: []}, span: 0.014},
  runout: {sym: '↗', de: 'RUNDLAUF', tol: 0.03, probe: 'radial', s: 20, r: 13.1, turns: 1, eval: 'range',
    model: {rot: [[1, 1, 0.4], [0.4, 2, 1.3], [0.2, 3, 0.2]], lin: []}, span: 0.022},
  axial: {sym: '↗', de: 'PLANLAUF', tol: 0.05, probe: 'axial', s: 56.4, r: 16.3, turns: 1, eval: 'range',
    model: {rot: [[1, 1, 0.2], [0.45, 2, 1.4], [0.2, 3, 0.7]], lin: []}, span: 0.031},
  cyl: {sym: '⌭', de: 'ZYLINDERFORM', tol: 0.04, probe: 'radial', s: 58, s1: 70, r: 15, turns: 3, eval: 'cyl',
    model: {rot: [[0.6, 2, 0.3], [0.3, 3, 1], [0.8, 1, 0.2]], lin: [[0.5, 0.7, 0.1], [0.2, 1.9, 1]]}, span: 0.028},
  straight: {sym: '—', de: 'GERADHEIT', tol: 0.03, probe: 'radial', s: 13, s1: 27, r: 13.1, turns: 0, eval: 'line',
    model: {rot: [], lin: [[1, 0.8, 0.2], [0.5, 2.1, 1], [0.2, 4.3, 0.5], [0.6, 0.3, 0]]}, span: 0.019},
};
export const MODE_KEYS = Object.keys(MODES);

const raw = (m, th, u) => m.rot.reduce((s, [a, k, p]) => s + a * Math.sin(k * th + p), 0) + m.lin.reduce((s, [a, f, p]) => s + a * Math.sin(2 * Math.PI * f * u + p), 0);

// scale each model so its evaluated value is the sample part's 'span' (mm)
for (const k of MODE_KEYS) {
  const M = MODES[k];
  M.k = 1;
  const pts = sweep(k, 1);
  const v = evaluate(k, pts);
  M.k = M.span / v;
}
export function readingAt(key, th, u) {
  const M = MODES[key];
  return raw(M.model, th, u) * (M.k ?? 1);
}
/** scan position at progress p (0..1): table angle and axial fraction */
export function scanAt(key, p) {
  const M = MODES[key];
  const turns = M.turns || 0;
  return {th: turns ? p * turns * 2 * Math.PI : 0, u: M.s1 !== undefined ? p : 0};
}
export const scanDur = (key) => (MODES[key].turns ? MODES[key].turns * REV : 6);
/** the readings from the start of the scan to progress p */
export function sweep(key, p, n = 360) {
  const out = [];
  const N = Math.max(2, Math.round(n * Math.max(1, MODES[key].turns || 1) * p));
  for (let i = 0; i <= N; i++) {
    const q = (i / N) * p;
    const {th, u} = scanAt(key, q);
    out.push({th, u, a: readingAt(key, th, u)});
  }
  return out;
}
export function evaluate(key, pts) {
  const M = MODES[key];
  if (pts.length < 3) return 0;
  const range = (v) => Math.max(...v) - Math.min(...v);
  if (M.eval === 'range') return range(pts.map((p) => p.a));
  if (M.eval === 'circle') {
    let cx = 0, cy = 0;
    pts.forEach((p) => { cx += p.a * Math.cos(p.th); cy += p.a * Math.sin(p.th); });
    cx *= 2 / pts.length; cy *= 2 / pts.length;
    return range(pts.map((p) => p.a - cx * Math.cos(p.th) - cy * Math.sin(p.th)));
  }
  if (M.eval === 'cyl') {
    // centre line c(u) = c0 + c1 u in x and y, least squares over all points
    const A = [], bx = [];
    pts.forEach((p) => { A.push([Math.cos(p.th), Math.sin(p.th), p.u * Math.cos(p.th), p.u * Math.sin(p.th)]); bx.push(p.a); });
    const x = lsq(A, bx);
    return range(pts.map((p, i) => p.a - A[i].reduce((s, v, j) => s + v * x[j], 0)));
  }
  if (M.eval === 'line') {
    const n = pts.length, su = pts.reduce((s, p) => s + p.u, 0), sa = pts.reduce((s, p) => s + p.a, 0);
    const suu = pts.reduce((s, p) => s + p.u * p.u, 0), sua = pts.reduce((s, p) => s + p.u * p.a, 0);
    const m = (n * sua - su * sa) / (n * suu - su * su || 1), c = (sa - m * su) / n;
    return range(pts.map((p) => p.a - m * p.u - c));
  }
  return 0;
}
// normal equations, small dense solve (Gauss elimination)
function lsq(A, b) {
  const n = A[0].length, M = Array.from({length: n}, () => new Array(n + 1).fill(0));
  A.forEach((row, k) => { for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) M[i][j] += row[i] * row[j]; M[i][n] += row[i] * b[k]; } });
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    [M[i], M[p]] = [M[p], M[i]];
    const d = M[i][i] || 1e-12;
    for (let j = i; j <= n; j++) M[i][j] /= d;
    for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i]; for (let j = i; j <= n; j++) M[r][j] -= f * M[i][j]; }
  }
  return M.map((r) => r[n]);
}
/** where the probe tip is (mm, part frame: s along the axis, r out from it) at progress p */
export function probeAt(key, p) {
  const M = MODES[key];
  const s = M.s1 !== undefined ? M.s + (M.s1 - M.s) * p : M.s;
  return {s, r: M.r};
}
