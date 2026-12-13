// The form tester as a page you drive: the film's machine and console in real time. The five measurements, three
// display modes and four views are buttons; drag orbits, the wheel zooms. Left alone it plays the film's script as an
// auto tour with the cursor, looped; any click, drag, wheel or key hands control to the visitor, 25 s of quiet hands it back.
import {warmComposer} from 'teardown-kit/warm.js';
import {createConsole, DISPLAY, VIEWS} from './console.js';
import {DURATION, makeCursor, makeFrame, SCRIPT} from './film.js';
import {MODE_KEYS} from './model.js';
import {createStage} from './stage.js';

const W = 1600, H = 900, IDLE = 25;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const CSS = `
html,body{background:#eef0ee;overflow:hidden;margin:0}
#app{position:absolute!important;inset:auto!important;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}
#gl{touch-action:none;cursor:grab}
#gl.drag{cursor:grabbing}
.bt{pointer-events:auto;cursor:pointer}
.bt:hover{filter:brightness(.95)}
.tourchip{position:absolute;left:800px;top:112px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;height:24px;padding:0 12px;border:1px solid #e1e5e2;border-radius:4px;background:rgba(250,251,250,.95);color:#1e2328;font:700 9.4px 'JetBrains Mono',monospace;letter-spacing:1.3px;white-space:nowrap;cursor:pointer;pointer-events:auto}
.tourchip i{display:block;width:6px;height:6px;border-radius:50%;background:#c2412d}
.tourchip.on i{animation:blink 1.2s steps(2) infinite}
@keyframes blink{50%{opacity:.15}}
`;

export function runLive() {
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const app = document.getElementById('app');
  const canvas = document.createElement('canvas'); canvas.id = 'gl'; app.appendChild(canvas);
  const st = createStage({canvas});
  const ui = createConsole(app);
  const tourFrame = makeFrame(st, ui, SCRIPT, makeCursor(ui, SCRIPT));

  const TIERS = [{ao: true, shadow: 2048, pr: 2}, {ao: false, shadow: 1024, pr: 1.25}];
  let tier = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 700 ? 1 : 0;
  let scale = 1;
  const fit = () => {
    scale = Math.min(innerWidth / W, innerHeight / H);
    app.style.transform = `translate(${(innerWidth - W * scale) / 2}px, ${(innerHeight - H * scale) / 2}px) scale(${scale})`;
    st.resize(W, H, clamp((devicePixelRatio || 1) * scale, 0.75, TIERS[tier].pr));
  };
  const applyTier = () => { const {pr, ...q} = TIERS[tier]; st.setQuality(q); fit(); };
  applyTier();
  addEventListener('resize', fit);

  const chip = document.createElement('div'); chip.className = 'tourchip'; ui.root.appendChild(chip);

  // manual state: its own event list on the live clock, same machinery as the film
  let T = 0, tour = true, tourT0 = 0, lastInput = -99;
  let ev = [{t: 0, mode: 'round', view: 'hero'}];
  const orbit = {az: 0, el: 0, k: 1};
  const handOver = () => {
    lastInput = T;
    if (tour) {
      // freeze the tour's current state into the manual list
      const tt = (T - tourT0) % DURATION;
      const past = SCRIPT.filter((e) => e.t <= tt);
      const mode = past.filter((e) => e.mode).pop().mode, view = past.filter((e) => e.view).pop().view;
      ev = [{t: T - 100, mode, view}];
      for (const k of DISPLAY) { const n = past.filter((e) => e.display === k).length; if (n % 2) ev.push({t: T - 100, display: k}); }
      tour = false;
    }
  };
  const press = (e) => {
    const b = e.target.closest('.bt');
    if (!b) return;
    handOver();
    const idx = [...document.querySelectorAll('.ui .bt')].indexOf(b);
    if (idx < MODE_KEYS.length) ev.push({t: T, mode: MODE_KEYS[idx]});
    else if (idx < MODE_KEYS.length + DISPLAY.length) ev.push({t: T, display: DISPLAY[idx - MODE_KEYS.length]});
    else ev.push({t: T, view: VIEWS[idx - MODE_KEYS.length - DISPLAY.length]});
  };
  app.addEventListener('pointerdown', press);
  chip.addEventListener('pointerdown', (e) => { e.stopPropagation(); tour = true; tourT0 = T; Object.assign(orbit, {az: 0, el: 0, k: 1}); });
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { handOver(); drag = [e.clientX, e.clientY]; canvas.classList.add('drag'); canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; orbit.az -= (e.clientX - drag[0]) * 0.25; orbit.el += (e.clientY - drag[1]) * 0.2; drag = [e.clientX, e.clientY]; lastInput = T; });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; canvas.classList.remove('drag'); });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); handOver(); orbit.k = clamp(orbit.k * Math.exp(e.deltaY * 0.001), 0.35, 2.2); }, {passive: false});
  addEventListener('keydown', () => handOver());

  let mf = null, mfEv = null;
  const manualFrame = (t) => { if (mfEv !== ev || mf?.n !== ev.length) { mf = makeFrame(st, ui, ev, null); mf.n = ev.length; mfEv = ev; } mf(t, {orbit}); };
  let last = performance.now(), slow = 0;
  const loop = async (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now; T += dt;
    if (!tour && T - lastInput > IDLE) { tour = true; tourT0 = T; Object.assign(orbit, {az: 0, el: 0, k: 1}); }
    chip.classList.toggle('on', tour);
    chip.innerHTML = tour ? '<i></i>AUTOMATISCHE TOUR · KLICKEN ZUM STEUERN' : '<i></i>TOUR STARTEN';
    if (tour) tourFrame((T - tourT0) % DURATION);
    else manualFrame(T);
    // drop to the light tier when frames run slow
    slow = dt > 1 / 40 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 90 && tier === 0) { tier = 1; applyTier(); }
    requestAnimationFrame(loop);
  };
  warmComposer(st.renderer, st.composer, st.scene, st.camera).catch(() => {}).finally(() => requestAnimationFrame(loop));
}
