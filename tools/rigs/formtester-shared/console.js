// The form tester console at 1600 x 900: title, the five measurements as buttons, the display modes, the views,
// the polar (or line) chart of the live probe readings with the tolerance zone, the result, and labels with leaders.
// update(s) redraws every live part from the frame's state.
import {MODES, MODE_KEYS} from './model.js';

export const C = {ink: '#1e2328', mute: '#87918f', faint: '#d3d8d5', line: '#e1e5e2', panel: 'rgba(250,251,250,.95)', ac: '#c2412d', teal: '#1d8a99', blue: '#1f5fa8'};
export const VIEWS = ['hero', 'probe', 'table', 'top'];
export const VIEW_LABEL = {hero: 'GESAMT', probe: 'TASTER', table: 'DREHTISCH', top: 'VON OBEN'};
export const DISPLAY = ['labels', 'section', 'exploded'];
export const DISPLAY_LABEL = {labels: 'BESCHRIFTUNG', section: 'SCHNITT', exploded: 'ZERLEGT'};
const CSS = `
#app{font-family:Inter,system-ui,sans-serif;color:${C.ink};-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
.ui{position:absolute;inset:0;pointer-events:none}
.mo{font-family:'JetBrains Mono',ui-monospace,monospace}
.cp{position:absolute;background:${C.panel};border:1px solid ${C.line};border-radius:6px;box-shadow:0 2px 10px rgba(40,60,60,.06)}
.ph{position:absolute;display:flex;align-items:center;gap:9px;font:700 10.5px 'JetBrains Mono',monospace;letter-spacing:1.8px}
.ph i{display:block;width:3px;height:13px;background:${C.ac}}
.sm{font:500 9px 'JetBrains Mono',monospace;letter-spacing:1.6px;color:${C.mute};text-transform:uppercase;white-space:nowrap}
.bt{position:absolute;height:24px;padding:0 10px;display:flex;align-items:center;gap:8px;border:1px solid ${C.faint};border-radius:4px;background:#fff;font:700 9.6px 'JetBrains Mono',monospace;letter-spacing:1.2px;color:${C.ink};white-space:nowrap}
.bt.on{background:${C.ink};color:#fff;border-color:${C.ink}}
.bt b{font:600 13px Inter;width:12px;text-align:center}
.call{position:absolute;white-space:nowrap;transition:none}
.call b{display:flex;align-items:center;gap:6px;font:700 9.6px 'JetBrains Mono',monospace;letter-spacing:1.3px}
.call b i{display:block;width:6px;height:6px;background:${C.ac}}
.call span{display:block;font:500 8px 'JetBrains Mono',monospace;letter-spacing:1.1px;color:${C.mute};margin-top:2px}
.cur{position:absolute;left:0;top:0;z-index:50;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}
.ring{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:1.5px solid ${C.ac};opacity:0;z-index:49}
`;
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
const num = (v, d = 3) => v.toFixed(d).replace('.', ',');

export function createConsole(app) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const ui = el('<div class="ui"></div>'); app.appendChild(ui);
  const add = (h) => { const n = el(h); ui.appendChild(n); return n; };
  const panel = (x, y, w, h, title, n) => {
    add(`<div class="cp" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`);
    add(`<div class="ph" style="left:${x + 14}px;top:${y + 13}px"><i></i>${title}</div>`);
    add(`<div class="sm" style="position:absolute;right:${1600 - x - w + 14}px;top:${y + 15}px">${n}</div>`);
  };
  const spots = {};

  // header
  add(`<div style="position:absolute;left:0;top:0;width:12px;height:96px;background:${C.ac}"></div>`);
  add(`<div class="sm" style="position:absolute;left:40px;top:28px;letter-spacing:2.4px">MASTARA · PRÜFSTAND 04</div>`);
  add(`<div style="position:absolute;left:39px;top:43px;font-size:34px;font-weight:700;letter-spacing:-.6px;line-height:1">Formmessgerät <span style="color:${C.ac};font-weight:400">/</span></div>`);
  add(`<div class="mo" style="position:absolute;left:41px;top:84px;font-size:11px;letter-spacing:2.2px;color:#5f6967">RUNDHEIT · LAUF · ZYLINDERFORM · GERADHEIT</div>`);
  add(`<div class="sm" style="position:absolute;left:1250px;top:40px;line-height:15px;letter-spacing:2.2px;text-align:right;width:310px">DREHTISCH AUF LUFTLAGER · 17 MIN⁻¹<br>BEZUGSACHSE A = SPINDELACHSE</div>`);

  // 01 measurement
  panel(28, 130, 300, 282, 'MESSUNG', '01');
  const modeBtns = MODE_KEYS.map((k, i) => {
    const y = 168 + i * 34;
    const b = add(`<div class="bt" style="left:42px;top:${y}px;width:248px"><b>${MODES[k].sym}</b>${MODES[k].de}<span style="margin-left:auto" class="mo">${num(MODES[k].tol, 2)}${k === 'round' || k === 'cyl' || k === 'straight' ? '' : ' | A'}</span></div>`);
    spots[k] = [42 + 124, y + 12];
    return b;
  });
  add(`<div class="sm" style="position:absolute;left:42px;top:${168 + 5 * 34 + 6}px;line-height:14px">TOLERANZEN AUS DER ZEICHNUNG<br>STUFENWELLE · BEZUG A IM FUTTER</div>`);

  // 02 display + views
  panel(28, 428, 300, 196, 'ANSICHT', '02');
  const dispBtns = DISPLAY.map((k, i) => {
    const x = 42 + i * 92;
    const b = add(`<div class="bt" style="left:${x}px;top:466px;width:86px;justify-content:center">${DISPLAY_LABEL[k]}</div>`);
    spots[k] = [x + 43, 478];
    return b;
  });
  const viewBtns = VIEWS.map((k, i) => {
    const x = 42 + (i % 2) * 138, y = 508 + Math.floor(i / 2) * 34;
    const b = add(`<div class="bt" style="left:${x}px;top:${y}px;width:132px;justify-content:center">${VIEW_LABEL[k]}</div>`);
    spots[k] = [x + 66, y + 12];
    return b;
  });
  const stateLine = add(`<div class="sm" style="position:absolute;left:42px;top:584px"></div>`);

  // 03 chart
  panel(1232, 130, 340, 410, 'MESSKURVE', '03');
  const chart = add(`<canvas width="620" height="620" style="position:absolute;left:1247px;top:162px;width:310px;height:310px"></canvas>`);
  const g = chart.getContext('2d');
  const chartNote = add(`<div class="sm" style="position:absolute;left:1246px;top:482px;width:312px;line-height:14px;white-space:normal"></div>`);

  // 04 result
  panel(1232, 556, 340, 196, 'ERGEBNIS', '04');
  const resName = add(`<div class="sm" style="position:absolute;left:1246px;top:594px"></div>`);
  const resVal = add(`<div style="position:absolute;left:1244px;top:610px;font-size:54px;font-weight:700;letter-spacing:-1.5px"></div>`);
  const resBar = add(`<div style="position:absolute;left:1246px;top:684px;width:310px;height:5px;background:#e6eae8;border-radius:3px"><div style="height:5px;border-radius:3px;width:0"></div></div>`);
  const resSub = add(`<div class="mo" style="position:absolute;left:1246px;top:700px;font-size:11px;color:#4d5755;line-height:17px"></div>`);
  const resChip = add(`<div class="mo" style="position:absolute;right:42px;top:624px;font-size:11px;font-weight:700;padding:4px 8px;border-radius:3px"></div>`);

  // floor note
  add(`<div class="sm" style="position:absolute;left:40px;top:860px;letter-spacing:1.8px">BEISPIELTEIL · ABWEICHUNGEN VORGEGEBEN · ZONEN IM DIAGRAMM ÜBERHÖHT</div>`);
  add(`<div class="sm" style="position:absolute;right:40px;top:860px;letter-spacing:1.8px">ISO 1101 · ISO 12181 · ISO 12180 · ISO 12780</div>`);

  const callLayer = add('<div style="position:absolute;inset:0"></div>');
  const leaders = add('<svg style="position:absolute;inset:0" width="1600" height="900"></svg>');
  const ring = add('<div class="ring"></div>');
  const cur = add(`<svg class="cur" width="22" height="26" viewBox="0 0 22 26"><path d="M2 2l16 12-7 1.2 4 8-3 1.4-4-8L2 20z" fill="#fff" stroke="${C.ink}" stroke-width="1.4" stroke-linejoin="round"/></svg>`);

  function drawChart(s) {
    const M = MODES[s.mode], W = 620, cx = W / 2, cy = W / 2;
    g.clearRect(0, 0, W, W);
    const zoneMM = M.tol, R0 = 170, scale = 150 / zoneMM; // tolerance width = 150 px
    g.lineWidth = 2;
    if (M.eval === 'line') {
      // straightness: reading along the generatrix with the least-squares line and the two parallel zone lines
      const x0 = 50, x1 = W - 50, y0 = cy;
      g.strokeStyle = C.faint; g.setLineDash([]);
      for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10; g.beginPath(); g.moveTo(x, y0 - 230); g.lineTo(x, y0 + 230); g.stroke(); }
      g.strokeStyle = C.ac; g.setLineDash([12, 8]);
      for (const k of [-0.5, 0.5]) { g.beginPath(); g.moveTo(x0, y0 + k * zoneMM * scale); g.lineTo(x1, y0 + k * zoneMM * scale); g.stroke(); }
      g.setLineDash([]); g.strokeStyle = C.teal; g.lineWidth = 4; g.beginPath();
      s.pts.forEach((p, i) => { const x = x0 + (x1 - x0) * p.u, y = y0 - (p.a - s.mid) * scale; i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
    } else {
      g.strokeStyle = C.faint;
      for (const r of [R0 - 120, R0, R0 + 120]) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40); g.lineTo(cx + Math.cos(a) * 300, cy + Math.sin(a) * 300); g.stroke(); }
      g.strokeStyle = C.ac; g.setLineDash([12, 8]);
      for (const k of [-0.5, 0.5]) { g.beginPath(); g.arc(cx + s.cx * scale, cy - s.cy * scale, R0 + k * zoneMM * scale, 0, Math.PI * 2); g.stroke(); }
      g.setLineDash([]); g.strokeStyle = C.teal; g.lineWidth = 4; g.beginPath();
      s.pts.forEach((p, i) => { const r = R0 + (p.a - s.mid) * scale, x = cx + r * Math.cos(p.th), y = cy - r * Math.sin(p.th); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
      const last = s.pts[s.pts.length - 1];
      if (last) { const r = R0 + (last.a - s.mid) * scale; g.fillStyle = C.ac; g.beginPath(); g.arc(cx + r * Math.cos(last.th), cy - r * Math.sin(last.th), 8, 0, Math.PI * 2); g.fill(); }
    }
    g.lineWidth = 2;
  }

  return {
    root: ui, spots,
    update(s) {
      const M = MODES[s.mode];
      modeBtns.forEach((b, i) => b.classList.toggle('on', MODE_KEYS[i] === s.mode));
      dispBtns.forEach((b, i) => b.classList.toggle('on', !!s.display[DISPLAY[i]]));
      viewBtns.forEach((b, i) => b.classList.toggle('on', VIEWS[i] === s.view));
      stateLine.textContent = `${s.th !== undefined ? `θ ${String(Math.round(((s.th * 180) / Math.PI) % 360)).padStart(3, ' ')}° · ` : ''}${M.probe === 'axial' ? 'TASTER AXIAL' : 'TASTER RADIAL'} · ${num(s.progress * 100, 0)} %`;
      drawChart(s);
      chartNote.textContent = M.eval === 'circle' ? 'Polardiagramm · Ausgleichskreis nach Gauß · Zone 2 konzentrische Kreise' : M.eval === 'cyl' ? 'Wendelabtastung, 3 Umdrehungen · Zone 2 koaxiale Zylinder' : M.eval === 'line' ? 'Mantellinie · Ausgleichsgerade · Zone 2 parallele Geraden' : 'Polardiagramm um Bezugsachse A · Spanne max − min';
      resName.textContent = `${M.sym}  ${M.de} · TOLERANZ ${num(M.tol, 2)} MM`;
      resVal.innerHTML = `${num(s.value)}<span style="font-size:22px;font-weight:500;color:${C.mute}"> mm</span>`;
      const ok = s.value <= M.tol;
      const f = resBar.firstElementChild; f.style.width = `${Math.min(100, (s.value / M.tol) * 100)}%`; f.style.background = ok ? C.teal : C.ac;
      resSub.innerHTML = `Messuhr ${s.reading >= 0 ? '+' : '−'}${num(Math.abs(s.reading))} mm<br>${s.progress < 1 ? 'Messung läuft …' : 'Messung abgeschlossen'}`;
      resChip.textContent = ok ? 'IN TOLERANZ' : 'AUSSER TOLERANZ';
      resChip.style.background = ok ? '#dff1ee' : '#f8e1dc'; resChip.style.color = ok ? '#0d6672' : C.ac;
      // labels
      callLayer.innerHTML = '';
      let svg = '';
      for (const c of s.callouts || []) {
        const [lx, ly] = c.label, [ax, ay] = c.at;
        const left = lx < ax;
        callLayer.insertAdjacentHTML('beforeend', `<div class="call" style="left:${left ? lx : lx}px;top:${ly}px;opacity:${c.o}"><b><i></i>${c.name}</b><span>${c.sub}</span></div>`);
        const ex = left ? lx + c.w : lx - 6;
        svg += `<path d="M${ex} ${ly + 7}H${(ex + ax) / 2}L${ax} ${ay}" fill="none" stroke="${C.ink}" stroke-width="1" opacity="${c.o * 0.6}"/><circle cx="${ax}" cy="${ay}" r="3" fill="${C.ac}" opacity="${c.o}"/>`;
      }
      leaders.innerHTML = svg;
      const k = s.cursor;
      if (k) { cur.style.display = ''; cur.style.transform = `translate(${k.x - 2}px,${k.y - 2}px) scale(${k.press ? 0.9 : 1})`; ring.style.opacity = k.ring * 0.9; ring.style.left = `${k.ringX}px`; ring.style.top = `${k.ringY}px`; ring.style.transform = `scale(${1.6 - k.ring * 0.6})`; }
      else { cur.style.display = 'none'; ring.style.opacity = 0; }
    },
  };
}
