// The form tester's geometry, built from code in metres, Y up. Datum axis A is the spindle axis (x = z = 0).
// update(st) poses everything from one state: table angle, probe position, mode, explode, section.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {PROFILE} from './model.js';

const mm = (v) => v / 1000;
export const BASE_TOP = 0.2;            // top of the cast base
export const HOUSING = [BASE_TOP, BASE_TOP + 0.07];
export const TABLE_TOP = HOUSING[1] + 0.022 + 0.026;   // turntable + centring/tilting table
export const PART_Y = TABLE_TOP + 0.036; // chuck face, the part's s = 0
export const COL = [0.23, -0.0];         // column position (x, z)
export const COL_TOP = PART_Y + 0.16;

const lathe = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const disc = (r, h, seg = 96) => { const c = Math.min(r, h) * 0.08; return lathe([[0, -h / 2], [r - c, -h / 2], [r, -h / 2 + c], [r, h / 2 - c], [r - c, h / 2], [0, h / 2]], seg); };
const rbox = (w, h, d, r = Math.min(w, h, d) * 0.1) => new RoundedBoxGeometry(w, h, d, 3, r);

export function buildRig(env) {
  const M = (o) => new THREE.MeshPhysicalMaterial({envMap: env, envMapIntensity: 1.0, ...o});
  const mat = {
    cast: M({color: 0xd9dcdc, roughness: 0.55, metalness: 0, clearcoat: 0.3}),
    dark: M({color: 0x2a2e33, roughness: 0.5, metalness: 0.2}),
    steel: M({color: 0xc4c8cc, roughness: 0.42, metalness: 1}),
    bright: M({color: 0xdfe2e5, roughness: 0.3, metalness: 1}),
    part: M({color: 0xc9cdd1, roughness: 0.38, metalness: 1}),
    granite: M({color: 0x1d2024, roughness: 0.4, metalness: 0, clearcoat: 0.4}),
    accent: M({color: 0xc2412d, roughness: 0.45, metalness: 0}),
    ruby: M({color: 0xc01830, roughness: 0.08, metalness: 0, transmission: 0.4, thickness: 0.002}),
    glow: new THREE.MeshBasicMaterial({color: 0x30b5c8, transparent: true, opacity: 0.0, depthWrite: false}),
  };
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  for (const k of ['cast', 'dark']) mat[k + 'Cut'] = mat[k].clone();
  mat.castCut.clippingPlanes = [clipPlane];
  mat.darkCut.clippingPlanes = [clipPlane];
  mat.castCut.side = mat.darkCut.side = THREE.DoubleSide;

  const root = new THREE.Group();
  const groups = {};
  const G = (name, explode) => { const g = new THREE.Group(); g.userData.explode = explode; groups[name] = g; root.add(g); return g; };
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

  // ---------------- base: cast housing on four feet, granite top plate
  const base = G('base', [0, -0.12, 0]);
  add(base, rbox(0.66, BASE_TOP - 0.03, 0.46, 0.02), mat.cast, 0.06, 0.015 + (BASE_TOP - 0.03) / 2, 0);
  add(base, rbox(0.66, 0.02, 0.46, 0.004), mat.granite, 0.06, BASE_TOP - 0.01, 0);
  for (const x of [-0.24, 0.36]) for (const z of [-0.2, 0.2]) add(base, disc(0.022, 0.016, 32), mat.dark, x, 0.008, z);
  add(base, rbox(0.2, 0.05, 0.004, 0.002), mat.dark, 0.06, 0.1, 0.232); // name plate
  add(base, rbox(0.012, 0.012, 0.004, 0.003), mat.accent, 0.15, 0.1, 0.235);

  // ---------------- spindle housing (sectioned in SECTION), air bearing, spindle shaft
  const spindle = G('spindle', [0, -0.03, 0]);
  add(spindle, lathe([[0.03, HOUSING[0]], [0.115, HOUSING[0]], [0.12, HOUSING[0] + 0.005], [0.12, HOUSING[1] - 0.004], [0.116, HOUSING[1]], [0.07, HOUSING[1]], [0.07, HOUSING[1] - 0.012], [0.03, HOUSING[1] - 0.012]], 128), mat.castCut);
  add(spindle, lathe([[0.024, HOUSING[0] + 0.004], [0.064, HOUSING[0] + 0.004], [0.064, HOUSING[1] - 0.012], [0.024, HOUSING[1] - 0.012]], 96), mat.darkCut); // bearing stator
  const air = add(spindle, lathe([[0.0645, HOUSING[0] + 0.008], [0.0685, HOUSING[0] + 0.008], [0.0685, HOUSING[1] - 0.004], [0.0645, HOUSING[1] - 0.004]], 96), mat.glow);
  air.castShadow = false;
  // the rotor: shaft and the turntable (turn with θ)
  const rotor = G('rotor', [0, 0.035, 0]);
  add(rotor, disc(0.022, HOUSING[1] - HOUSING[0] + 0.01, 48), mat.bright, 0, (HOUSING[0] + HOUSING[1]) / 2 + 0.004, 0);
  add(rotor, disc(0.068, 0.04, 96), mat.steel, 0, HOUSING[1] - 0.022, 0);
  const tt = add(rotor, disc(0.1, 0.022, 128), mat.steel, 0, HOUSING[1] + 0.011, 0);
  {
    const tick = new THREE.BoxGeometry(0.0012, 0.0008, 0.008);
    for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, l = i % 6 ? 0.006 : 0.011; const m = add(rotor, new THREE.BoxGeometry(0.0012, 0.0008, l), mat.dark, Math.cos(a) * (0.094 - l / 2), HOUSING[1] + 0.0224, Math.sin(a) * (0.094 - l / 2)); m.rotation.y = -a + Math.PI / 2; m.castShadow = false; }
    tick.dispose();
  }
  void tt;
  // centring and tilting table with its four adjust screws
  const ctt = G('ctt', [0, 0.07, 0]);
  add(ctt, disc(0.085, 0.026, 96), mat.cast, 0, HOUSING[1] + 0.022 + 0.013, 0);
  for (const a of [0, 90, 180, 270]) {
    const r = Math.PI / 180 * a;
    const k = add(ctt, disc(0.008, 0.03, 24), mat.dark, Math.cos(r) * 0.095, HOUSING[1] + 0.035, Math.sin(r) * 0.095);
    k.rotation.set(0, -r, Math.PI / 2);
  }
  // three-jaw chuck: body and jaws on the part's datum journal A (r 8 mm)
  const chuck = G('chuck', [0, 0.1, 0]);
  add(chuck, disc(0.052, 0.034, 96), mat.steel, 0, TABLE_TOP + 0.017, 0);
  for (const a of [90, 210, 330]) {
    const r = (Math.PI / 180) * a;
    const j = add(chuck, rbox(0.018, 0.012 + 0.0098, 0.012, 0.002), mat.bright, Math.cos(r) * (mm(8) + 0.009), PART_Y + 0.0049, Math.sin(r) * (mm(8) + 0.009));
    j.rotation.y = -r;
  }
  // the part: stepped shaft, s = 0 on the chuck face
  const part = G('part', [0, 0.17, 0]);
  const runs = [[PROFILE[0]]];
  for (let i = 1; i < PROFILE.length; i++) { if (PROFILE[i][0] === PROFILE[i - 1][0]) runs.push([PROFILE[i]]); else runs[runs.length - 1].push(PROFILE[i]); }
  for (const run of runs.filter((r) => r.length > 1)) {
    const pts = [[0, mm(run[0][0])], ...run.map(([s, r]) => [mm(r), mm(s)]), [0, mm(run[run.length - 1][0])]];
    add(part, lathe(pts, 128), mat.part, 0, PART_Y, 0);
  }
  // a keyway mark so the turning reads
  add(part, rbox(0.0046, 0.018, 0.002, 0.0008), mat.dark, 0, PART_Y + mm(88), mm(9));
  add(part, rbox(0.003, 0.03, 0.001, 0.0004), mat.accent, 0, PART_Y + mm(64), mm(15.05));

  // ---------------- column, Z carriage, R arm, lever probe
  const column = G('column', [0.1, 0, 0]);
  add(column, rbox(0.09, 0.03, 0.09, 0.006), mat.dark, COL[0], BASE_TOP + 0.015, COL[1]);
  add(column, rbox(0.05, COL_TOP - BASE_TOP, 0.06, 0.006), mat.cast, COL[0] + 0.01, BASE_TOP + (COL_TOP - BASE_TOP) / 2, COL[1]);
  add(column, rbox(0.004, COL_TOP - BASE_TOP - 0.06, 0.03, 0.001), mat.bright, COL[0] - 0.0155, BASE_TOP + (COL_TOP - BASE_TOP) / 2, COL[1]);
  add(column, rbox(0.054, 0.014, 0.064, 0.004), mat.accent, COL[0] + 0.01, COL_TOP + 0.007, COL[1]);
  const carriage = G('carriage', [0.14, 0.03, 0]);
  add(carriage, rbox(0.07, 0.05, 0.08, 0.006), mat.dark, COL[0] + 0.01, 0, COL[1]);
  add(carriage, disc(0.01, 0.014, 24), mat.bright, COL[0] + 0.05, 0, COL[1] + 0.02).rotation.z = Math.PI / 2;
  // the R arm slides through the carriage; its tip end carries the probe
  const arm = new THREE.Group(); carriage.add(arm);
  add(arm, rbox(0.2, 0.014, 0.016, 0.003), mat.bright, 0.1, 0, 0);
  const probeR = new THREE.Group(); arm.add(probeR); // radial: stylus pointing -x
  add(probeR, disc(0.009, 0.028, 32), mat.dark, 0.004, 0, 0).rotation.z = Math.PI / 2;
  const styR = add(probeR, disc(0.0012, 0.028, 16), mat.bright, -0.02, 0, 0); styR.rotation.z = Math.PI / 2;
  add(probeR, new THREE.SphereGeometry(0.0015, 20, 12), mat.ruby, -0.034, 0, 0);
  const probeA = new THREE.Group(); arm.add(probeA); // axial: stylus pointing down
  add(probeA, disc(0.009, 0.028, 32), mat.dark, 0.004, 0, 0).rotation.z = Math.PI / 2;
  add(probeA, disc(0.0012, 0.024, 16), mat.bright, -0.006, -0.012, 0);
  add(probeA, new THREE.SphereGeometry(0.0015, 20, 12), mat.ruby, -0.006, -0.0255, 0);

  for (const g of Object.values(groups)) g.userData.base = g.position.clone();

  return {
    root, groups, mat, clipPlane, carriage, arm, probeR, probeA,
    /** st: {th, probe:'radial'|'axial', tipY, tipX (m, world), explode 0..1, section 0..1} */
    update(st) {
      const e = st.explode ?? 0;
      for (const [k, g] of Object.entries(groups)) {
        const o = g.userData.explode || [0, 0, 0];
        g.position.set(o[0] * e, o[1] * e, o[2] * e);
      }
      for (const k of ['rotor', 'ctt', 'chuck', 'part']) groups[k].rotation.y = -st.th;
      // carriage height and arm reach put the ruby ball on (tipX, tipY)
      const radial = st.probe !== 'axial';
      probeR.visible = radial; probeA.visible = !radial;
      const ballX = radial ? -0.034 : -0.006, ballY = radial ? 0 : -0.0255;
      carriage.position.y += st.tipY - ballY;
      arm.position.x = st.tipX - ballX; // the arm slides through the carriage; its tip end carries the probe
      arm.position.z = COL[1];
      // clip plane follows the section toggle: off → far away
      clipPlane.constant = st.section > 0.5 ? 0 : 10;
      mat.glow.opacity = st.section * 0.85 * (0.75 + 0.25 * Math.sin(st.th * 6));
    },
  };
}
