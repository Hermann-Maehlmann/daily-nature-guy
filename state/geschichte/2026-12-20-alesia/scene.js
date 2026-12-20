// Kartenformat: Caesar bei Alesia, 52 v. Chr. (Autopilot 20.12.2026)
// Quellen: Caesar, Bellum Gallicum 7.68-89; Plutarch, Caesar 27; Cassius Dio 43.19; Britannica; Musée d'Archéologie nationale.
// Regionskarte Gallien (Natural Earth 10m + 50m Flüsse) + schematische Detailkarte Alesia (Meter; x Ost, y Süd; Mont Auxois = 0,0).
(function () {
const W = 1080, H = 1920;
const cv = document.getElementById("c"), g = cv.getContext("2d");
const TM = window.TIMING, REG = window.REGION;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ez = (t) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
const back = (t) => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const WT = (b, i) => TM[b].words[Math.min(i, TM[b].words.length - 1)][1];
const BS = (b) => TM[b].start, BE = (b) => TM[b].end;
const C = { sea: "#6f93a0", seaHalo: "#93b5bd", land: "#ead9b3", land2: "#e2cfa4", coast: "#3e4c50", ink: "#3b2a1a", river: "#5f8796",
  red: "#c0392b", redD: "#8e2a20", blue: "#2f5d8a", blueD: "#1f3f60", gold: "#e9b949", cream: "#f6ecd2", label: "#7a4b2a", hill: "#d6c39a", hillD: "#bfa979", wall: "#7a5230", grey: "#9a948a" };
const paper = document.createElement("canvas"); paper.width = W; paper.height = H;
{ const p = paper.getContext("2d"); const r = rnd(7);
  for (let i = 0; i < 26000; i++) { const x = r() * W, y = r() * H, a = r() * .06; p.fillStyle = r() < .5 ? `rgba(90,60,30,${a})` : `rgba(255,250,235,${a})`; p.fillRect(x, y, 1 + r() * 3, 1 + r() * 3); }
  for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H, rr = 40 + r() * 160; const gr = p.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(120,85,40,${.03 + r() * .03})`); gr.addColorStop(1, "rgba(120,85,40,0)"); p.fillStyle = gr; p.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  const v = p.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, "rgba(40,25,10,0)"); v.addColorStop(1, "rgba(40,25,10,.38)"); p.fillStyle = v; p.fillRect(0, 0, W, H); }

// ---------- Regionskarte Gallien ----------
const COS = Math.cos(47 * Math.PI / 180);
function projR(cam, lon, lat) { return [W / 2 + (lon - cam.lon) * COS * cam.s, H / 2 - (lat - cam.lat) * cam.s]; }
const CITIES = { alesia: [4.50, 47.54, "ALESIA"], gergovia: [3.12, 45.71, "GERGOVIA"], bibracte: [4.04, 46.92, "BIBRACTE"], avaricum: [2.40, 47.08, "AVARICUM"], lutetia: [2.35, 48.86, "LUTETIA"], massilia: [5.37, 43.30, "MASSILIA"] };
const VROUTE = [[3.12, 45.71], [3.6, 46.3], [4.04, 46.92], [4.6, 47.2], [5.0, 47.35], [4.75, 47.48], [4.5, 47.54]];
const TRIBES = [[0.0, 47.2], [1.2, 45.4], [2.9, 46.6], [-1.8, 48.2], [0.6, 49.1], [3.6, 49.6], [-0.6, 44.6], [5.5, 48.6], [1.9, 48.2], [4.2, 45.9], [-3.4, 47.9], [2.0, 44.6], [3.0, 48.0], [5.9, 47.1]];
// Hilfsheere zogen aus ganz Gallien heran (Caesar BG 7.75-76)
const RELIEF = [[-3.2, 48.0], [0.4, 49.3], [3.4, 49.9], [-0.5, 45.2], [1.9, 46.0], [6.2, 48.4], [3.2, 45.9]];
function regionBase(cam, prov = 1, redAll = 0) {
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; const r = rnd(3);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); }
  const path = new Path2D();
  for (const ring of REG) { ring.forEach(([lo, la], k) => { const [x, y] = projR(cam, lo, la); k ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22; g.lineJoin = "round"; g.stroke(path); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 8; g.stroke(path);
  g.fillStyle = C.land; g.fill(path);
  g.clip(path);
  // Römische Provinz (Gallia Transalpina, schematisch) leicht rot
  if (prov > 0) { const pv = [[-0.2, 42.4], [1.5, 43.9], [3.2, 44.3], [4.6, 45.2], [5.9, 46.2], [6.8, 46.4], [7.4, 45.6], [7.3, 43.6], [4, 42], [-0.2, 42.4]]; g.beginPath(); pv.forEach(([a, b], k) => { const [x, y] = projR(cam, a, b); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = `rgba(192,57,43,${.22 * prov})`; g.fill(); }
  // Italien rot (römisch)
  { const it = [[7.0, 46.2], [7.6, 46.0], [10.5, 46.8], [14, 46.6], [14, 40], [7.5, 40], [7.0, 44.0], [7.6, 44.9]]; g.beginPath(); it.forEach(([a, b], k) => { const [x, y] = projR(cam, a, b); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = "rgba(192,57,43,.22)"; g.fill(); }
  if (redAll > 0) { g.fillStyle = `rgba(192,57,43,${.28 * redAll})`; g.fillRect(0, 0, W, H); }
  // Flüsse
  g.strokeStyle = C.river; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round";
  for (const k in RIV) for (const line of RIV[k]) { g.beginPath(); line.forEach(([lo, la], i) => { const [x, y] = projR(cam, lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  g.restore();
  g.save(); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(path); g.restore();
  label2(cam, 2.6, 47.9, "GAUL", 46, .55); label2(cam, 4.3, 43.75, "ROMAN PROVINCE", 22, .7, C.redD); label2(cam, 10.6, 44.6, "ITALY", 30, .6, C.redD);
  label2(cam, -4.6, 46.0, "ATLANTIC", 26, .5, "#e8f0f0"); label2(cam, 5.2, 42.4, "MEDITERRANEAN", 24, .5, "#e8f0f0");
}
function label2(cam, lon, lat, txt, size, a = .6, col = C.ink) { let [x, y] = projR(cam, lon, lat); g.save(); g.font = `700 ${size}px Cinzel`; const s = txt.split("").join(String.fromCharCode(8202)); const w = g.measureText(s).width;
  if (x + w / 2 > 880 || x - w / 2 < 20 || y < 220 || y > 1250) { g.restore(); return; } g.globalAlpha = a; g.fillStyle = col; g.textAlign = "center"; g.fillText(s, x, y); g.restore(); }
const RIV = {"Rhein": [[[9.13, 47.67], [8.88, 47.66]], [[9.18, 47.67], [9.55, 47.51]], [[8.75, 46.68], [9.42, 46.83]], [[9.41, 46.83], [9.52, 46.91], [9.53, 46.96], [9.5, 47.03], [9.48, 47.17], [9.63, 47.47], [9.55, 47.51]], [[9.13, 47.67], [9.18, 47.67]]], "Rh\u00f4ne": [[[6.13, 46.2], [6.23, 46.33], [6.43, 46.43], [6.87, 46.4]], [[4.62, 43.71], [4.51, 43.7], [4.44, 43.65], [4.43, 43.59], [4.37, 43.53], [4.41, 43.45]], [[6.13, 46.2], [5.9, 46.12], [5.81, 46.01], [5.75, 45.74], [5.68, 45.68], [5.57, 45.7], [5.44, 45.82], [5.35, 45.85], [5.19, 45.8], [4.95, 45.81], [4.82, 45.71], [4.81, 45.63], [4.85, 45.56], [4.78, 45.44], [4.79, 45.29], [4.86, 45.06], [4.86, 44.91], [4.78, 44.76], [4.77, 44.64], [4.72, 44.57], [4.67, 44.35], [4.71, 44.13], [4.84, 44.01], [4.69, 43.91], [4.64, 43.83], [4.62, 43.72], [4.63, 43.64], [4.72, 43.55], [4.74, 43.45], [4.79, 43.4]], [[8.25, 46.48], [7.96, 46.33], [7.65, 46.33], [7.09, 46.15], [7.02, 46.2], [6.87, 46.4]]], "Rhine": [[[8.23, 48.97], [8.42, 49.21], [8.5, 49.4], [8.38, 49.61], [8.44, 49.77], [8.36, 49.91], [8.24, 50.02], [7.96, 49.99], [7.8, 50.04], [7.61, 50.22], [7.63, 50.32], [7.61, 50.37], [7.34, 50.49], [7.26, 50.56], [7.18, 50.67], [7.03, 50.8], [6.94, 51.04], [6.88, 51.06], [6.82, 51.17], [6.76, 51.19], [6.74, 51.27], [6.69, 51.3], [6.69, 51.52], [6.59, 51.59], [6.6, 51.64], [6.36, 51.78], [6.08, 51.87], [5.62, 51.89], [5.25, 51.81], [4.99, 51.82]]], "Seine": [[[4.71, 47.58], [4.58, 47.74], [4.55, 47.81], [4.57, 47.89], [4.41, 48.08], [4.21, 48.19], [3.86, 48.52], [3.76, 48.55], [3.04, 48.39], [2.82, 48.41], [2.5, 48.58], [2.4, 48.7], [2.43, 48.77], [2.4, 48.81], [2.3, 48.85], [2.25, 48.91], [2.17, 48.9], [2.14, 48.95], [2.01, 48.96], [1.98, 49.0], [1.72, 48.99], [1.67, 49.05], [1.5, 49.08], [1.35, 49.21], [1.24, 49.22], [1.19, 49.31], [1.09, 49.31], [1.02, 49.38], [0.85, 49.41], [0.78, 49.47], [0.59, 49.45], [0.49, 49.49], [0.44, 49.47]]], "Garonne": [[[1.45, 43.42], [1.36, 43.69], [1.08, 44.03], [0.32, 44.3], [0.26, 44.42], [0.0, 44.56], [-0.22, 44.59], [-0.34, 44.64], [-0.56, 44.83], [-0.55, 45.0]]], "Loire": [[[3.08, 46.99], [3.02, 47.15], [2.92, 47.29], [2.89, 47.36], [2.92, 47.42], [2.88, 47.5], [2.79, 47.59], [2.36, 47.8], [1.97, 47.89], [1.77, 47.87], [1.16, 47.47], [0.43, 47.34], [0.08, 47.22], [-0.04, 47.25], [-0.22, 47.36], [-0.42, 47.4], [-1.06, 47.37], [-1.25, 47.34], [-1.56, 47.22], [-1.74, 47.22]], [[3.08, 46.99], [3.25, 46.95], [3.33, 46.85], [3.49, 46.83], [3.72, 46.64], [3.75, 46.56], [3.98, 46.46], [4.04, 46.24], [4.1, 46.17], [4.1, 46.06], [4.03, 45.98], [4.05, 45.93], [4.16, 45.85], [4.21, 45.74], [4.26, 45.48], [4.08, 45.24], [3.95, 45.2], [3.91, 45.12], [3.9, 44.97], [3.93, 44.87], [4.17, 44.77], [4.2, 44.82]]]};
function cityTag(x, y, txt, a = 1, sc = 1, col = C.label) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc);
  g.fillStyle = C.ink; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.fillStyle = C.cream; g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fill();
  g.font = "800 26px Montserrat"; const w = g.measureText(txt).width + 26;
  g.fillStyle = col; rr(-w / 2, 16, w, 40, 8); g.fill(); g.strokeStyle = C.cream; g.lineWidth = 2.5; rr(-w / 2 + 4, 20, w - 8, 32, 6); g.stroke();
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, 37); g.restore(); }
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function dashedPath(pts, prog, col, wdt, dash = [18, 12], arrow = true) {
  if (prog <= 0) return; let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * prog; g.save(); g.strokeStyle = col; g.lineWidth = wdt; g.lineCap = "round"; g.setLineDash(dash); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  let end = pts[0], ang = 0; for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / seg[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; ang = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]); g.lineTo(end[0], end[1]); rem -= seg[i - 1]; }
  g.stroke(); g.setLineDash([]);
  if (arrow) { g.translate(end[0], end[1]); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(wdt * 2.6, 0); g.lineTo(-wdt * 1.6, -wdt * 2); g.lineTo(-wdt * 1.6, wdt * 2); g.closePath(); g.fill(); }
  g.restore(); return end; }
function flag(x, y, col, sc = 1, wave = 0) { g.save(); g.translate(x, y); g.scale(sc, sc); g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -64); g.stroke();
  g.fillStyle = col; g.beginPath(); g.moveTo(2, -64); g.quadraticCurveTo(22, -70 + Math.sin(wave) * 4, 44, -62); g.lineTo(44, -36); g.quadraticCurveTo(22, -44 + Math.sin(wave + 1) * 4, 2, -38); g.closePath(); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2.5; g.stroke(); g.restore(); }

// ---------- Schiff (Seitenansicht-Icon wie im Vorbild) ----------
function ship(x, y, dir, sail, sc = 1, t = 0, opts = {}) {
  g.save(); g.translate(x, y + Math.sin(t * 2.2 + x * .05) * 2 * sc); g.scale(dir * sc, sc);
  // Kielwasser
  if (opts.wake) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-28, 8); g.lineTo(-58, 6); g.moveTo(-26, 12); g.lineTo(-50, 14); g.stroke(); }
  // Ruder
  g.strokeStyle = "#3a2615"; g.lineWidth = 2; for (let k = -16; k <= 14; k += 6) { g.beginPath(); g.moveTo(k, 4); g.lineTo(k - 4, 16); g.stroke(); }
  // Rumpf
  g.fillStyle = "#6b4426"; g.strokeStyle = "#2b1a0c"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-28, -4); g.lineTo(26, -4); g.quadraticCurveTo(34, -6, 36, -14); g.lineTo(38, -12); g.quadraticCurveTo(36, 4, 24, 6); g.lineTo(-22, 6); g.quadraticCurveTo(-30, 4, -28, -4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#9b6a3e"; g.fillRect(-24, -4, 46, 3);
  if (opts.ram) { g.fillStyle = "#7d7d7d"; g.beginPath(); g.moveTo(30, 0); g.lineTo(46 + opts.ram * 8, 1); g.lineTo(30, 4); g.fill(); g.fillStyle = "#5a3a20"; g.fillRect(-10, -16, 40, 6); }
  // Mast + Segel
  g.strokeStyle = "#2b1a0c"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -40); g.stroke();
  g.fillStyle = sail; g.beginPath(); g.moveTo(-14, -38); g.lineTo(14, -38); g.quadraticCurveTo(17, -22, 14, -10); g.lineTo(-14, -10); g.quadraticCurveTo(-11, -22, -14, -38); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke();
  g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(-14, -27, 28, 4);
  if (opts.fire) fireAt(0, -20, 1.4 * opts.fire, t, 11);
  g.restore(); }
function fireAt(x, y, s, t, seed) { const r = rnd(seed); g.save(); g.translate(x, y);
  for (let i = 0; i < 9; i++) { const ph = r() * 6, fx = (r() - .5) * 30 * s, h = (20 + r() * 26) * s * (0.75 + .25 * Math.sin(t * 14 + ph)); const w = (8 + r() * 8) * s;
    g.fillStyle = i % 3 ? "#f39c12" : "#e74c3c"; g.beginPath(); g.moveTo(fx - w, 0); g.quadraticCurveTo(fx - w * .3, -h * .6, fx, -h); g.quadraticCurveTo(fx + w * .3, -h * .6, fx + w, 0); g.fill();
    g.fillStyle = "#ffe08a"; g.beginPath(); g.moveTo(fx - w * .4, 0); g.quadraticCurveTo(fx, -h * .5, fx + w * .4, 0); g.fill(); }
  g.restore(); }
function smoke(x, y, s, t, seed, a = .5) { const r = rnd(seed); for (let i = 0; i < 7; i++) { const ph = (t * .5 + r()) % 1; g.fillStyle = `rgba(70,60,55,${a * (1 - ph)})`; g.beginPath(); g.arc(x + (r() - .5) * 20 * s + ph * 30 * s, y - ph * 140 * s, (14 + ph * 30) * s, 0, 7); g.fill(); } }
function mix(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = [16, 8, 0].map((s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(t)))); return "rgb(" + c.join(",") + ")"; }
function temple(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "#f4ead2"; g.strokeStyle = C.ink; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-34, -22); g.lineTo(0, -44); g.lineTo(34, -22); g.closePath(); g.fill(); g.stroke(); g.fillRect(-34, -22, 68, 8); g.strokeRect(-34, -22, 68, 8);
  for (let k = -26; k <= 26; k += 13) { g.fillRect(k - 3.5, -14, 7, 30); g.strokeRect(k - 3.5, -14, 7, 30); } g.fillRect(-38, 16, 76, 8); g.strokeRect(-38, 16, 76, 8); g.restore(); }
// ---------- Overlays ----------
function header(txt, a = 1, sc = 1, y = 300, size = 120) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(470, y); g.scale(sc, sc); g.font = `900 ${size}px Cinzel`; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.strokeStyle = C.cream; g.lineWidth = 18; g.strokeText(txt, 0, 0); g.fillStyle = C.ink; g.fillText(txt, 0, 0); g.restore(); }
function banner(txt, a, y = 270) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); const k = eo(a); g.translate(470, y); g.scale(lerp(.6, 1, k), 1); g.font = "900 40px Cinzel"; const w = g.measureText(txt).width + 80;
  g.fillStyle = C.redD; g.beginPath(); g.moveTo(-w / 2 - 40, 10); g.lineTo(-w / 2, 10); g.lineTo(-w / 2, 50); g.lineTo(-w / 2 - 40, 50); g.lineTo(-w / 2 - 24, 30); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w / 2 + 40, 10); g.lineTo(w / 2, 10); g.lineTo(w / 2, 50); g.lineTo(w / 2 + 40, 50); g.lineTo(w / 2 + 24, 30); g.closePath(); g.fill();
  g.fillStyle = C.red; g.fillRect(-w / 2, -30, w, 70); g.strokeStyle = C.cream; g.lineWidth = 3; g.strokeRect(-w / 2 + 6, -24, w - 12, 58); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, 6); g.restore(); }
function stamp(txt, a, x, y, rot = -.12, col = C.red, size = 64) { if (a <= 0) return; g.save(); const k = clamp(a); g.globalAlpha = clamp(k * 3); g.translate(x, y); g.rotate(rot); const s = lerp(2.2, 1, back(k)); g.scale(s, s);
  g.font = `900 ${size}px Montserrat`; const w = g.measureText(txt).width + 50, h = size + 34; g.fillStyle = "rgba(246,236,210,.92)"; rr(-w / 2, -h / 2, w, h, 10); g.fill(); g.strokeStyle = col; g.lineWidth = 7; rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 6); g.stroke();
  g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, 4); g.restore(); }
function counter(big, small, a, x, y, col = C.ink) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); const s = lerp(.5, 1, back(a)); g.scale(s, s);
  g.font = "900 92px Cinzel"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = C.cream; g.lineWidth = 16; g.strokeText(big, 0, 0); g.fillStyle = col; g.fillText(big, 0, 0);
  if (small) { g.font = "800 30px Montserrat"; const w = g.measureText(small).width + 40; g.fillStyle = "rgba(43,30,18,.85)"; rr(-w / 2, 52, w, 48, 10); g.fill(); g.fillStyle = "#fff"; g.fillText(small, 0, 77); } g.restore(); }
function card(x, y, w, h, a, drawIn) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); const s = lerp(.6, 1, back(a)); g.scale(s, s); g.fillStyle = "rgba(0,0,0,.25)"; rr(-w / 2 + 8, -h / 2 + 10, w, h, 18); g.fill();
  g.fillStyle = "#f6ecd2"; rr(-w / 2, -h / 2, w, h, 18); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke(); drawIn(w, h); g.restore(); }
function measure(x0, y0, x1, y1, a, txt) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.strokeStyle = "#fff"; g.fillStyle = "#fff"; g.lineWidth = 5; const xe = lerp(x0, x1, eo(a)); g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, y1); g.stroke();
  for (const xx of [x0, xe]) { g.beginPath(); g.moveTo(xx, y0 - 18); g.lineTo(xx, y0 + 18); g.stroke(); } g.restore(); }

// ---------- Untertitel (Wort für Wort, Schlüsselwort gelb) ----------
const CHUNKS = []; { let id = 0; TM.forEach((b) => { let n = 0; b.words.forEach((w, k) => { if (k > 0 && (n >= 3 || /[.,!?]\*?$/.test(b.words[k - 1][0]))) { id++; n = 0; } CHUNKS.push({ id, txt: w[0].replace(/\*/g, ""), key: false, t0: w[1], t1: w[2] }); n++; }); id++; });
  let on = false; TM.forEach((b) => b.words.forEach((w) => { })); let k = 0; TM.forEach((b) => b.words.forEach((w) => { const st = w[0].startsWith("*"), en = /\*[.,!?]*$/.test(w[0]); if (st) on = true; CHUNKS[k].key = on; if (en) on = false; k++; })); }
function captions(t) { let cur = null; for (const c of CHUNKS) if (c.t0 <= t + .02) cur = c.id; if (cur === null) return; const ws = CHUNKS.filter((c) => c.id === cur); const last = ws[ws.length - 1]; if (t > last.t1 + .5) return;
  g.save(); g.font = "900 70px Montserrat"; g.textBaseline = "middle"; g.lineJoin = "round"; let sp = 26; let widths = ws.map((w) => g.measureText(w.txt.toUpperCase()).width); let tot = widths.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); if (tot > 800) { const f = 800 / tot; g.font = `900 ${Math.floor(70 * f)}px Montserrat`; sp *= f; widths = widths.map((w) => w * f); tot = 800; }
  let x = 470 - tot / 2; const y = 1350; ws.forEach((w, i) => { const vis = t >= w.t0 - .02; if (vis) { const k = clamp((t - w.t0) / .12); g.save(); g.translate(x + widths[i] / 2, y); g.scale(lerp(1.12, 1, k), lerp(1.12, 1, k)); const s = w.txt.toUpperCase();
      g.strokeStyle = "#111"; g.lineWidth = 16; g.strokeText(s, -widths[i] / 2, 0); g.fillStyle = w.key ? "#ffd84d" : "#fff"; g.fillText(s, -widths[i] / 2, 0); g.restore(); } x += widths[i] + sp; }); g.restore(); }

// ---------- Detailkarte Alesia (Meter; x Ost, y Süd; Plateau Mont Auxois 0,0) ----------
const INNER = { cx: -300, cy: 0, rx: 3000, ry: 2000 };   // Umfang ~16 km (11 röm. Meilen, BG 7.69)
const OUTER = { cx: -300, cy: 0, rx: 3900, ry: 2900 };   // Umfang ~21 km (14 röm. Meilen, BG 7.74)
const ePt = (R, a, f = 1) => [R.cx + R.rx * f * Math.cos(a), R.cy + R.ry * f * Math.sin(a)];
const HILLS = [[0, -2450, 1100, 520, "BUSSY"], [150, 2450, 1200, 520, "FLAVIGNY"], [3050, 150, 700, 900, ""], [-2650, -2650, 800, 520, "MOUNT REA"]];
const REA_CAMP = [-2050, -2250];
const CAMPS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * Math.PI * 2 + .35; return ePt({ cx: -300, cy: 0, rx: 3450, ry: 2450 }, a); }).concat([REA_CAMP]);
const PLAT = (() => { const r = rnd(41), pts = []; for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; const w = 1 + (r() - .5) * .09; pts.push([Math.cos(a) * 1000 * w, Math.sin(a) * 380 * w]); } return pts; })();
const HOUSES = (() => { const r = rnd(21), out = []; for (let i = 0; i < 240; i++) { const x = (r() - .5) * 1800, y = (r() - .5) * 660; if ((x / 900) ** 2 + (y / 330) ** 2 > 1) continue; out.push([x, y, 34 + r() * 30, 26 + r() * 22, r() < .4 ? "#b98a5a" : "#d9c39a"]); } return out; })();
function army(n, cx, cy, rx, ry, seed) { const r = rnd(seed), o = []; while (o.length < n) { const x = (r() - .5) * 2, y = (r() - .5) * 2; if (x * x + y * y > 1) continue; o.push([cx + x * rx, cy + y * ry, r() * 6]); } return o.sort((a, b) => a[1] - b[1]); }
const GAULS_IN = army(70, 0, 0, 820, 290, 5);
const MANDUBII = army(26, -1650, 450, 260, 160, 6);
const RELIEF_W = army(90, -4850, 600, 420, 1400, 7);
const RELIEF_NW = army(60, -3200, -3550, 800, 380, 8);
const ROMANS = []; for (let i = 0; i < 54; i++) { const a = i / 54 * Math.PI * 2; ROMANS.push(ePt({ cx: -300, cy: 0, rx: 3450, ry: 2450 }, a)); }
function P(cam, x, y) { return [W / 2 + (x - cam.x) * cam.z, H / 2 + (y - cam.y) * cam.z]; }
function polyPath(cam, pts) { const p = new Path2D(); pts.forEach(([x, y], k) => { const [sx, sy] = P(cam, x, y); k ? p.lineTo(sx, sy) : p.moveTo(sx, sy); }); p.closePath(); return p; }
function ellPath(cam, R, f, prog = 1, a0 = -Math.PI / 2) { const p = new Path2D(); const n = Math.max(2, Math.round(160 * prog)); for (let i = 0; i <= n; i++) { const a = a0 + i / 160 * Math.PI * 2; const [x, y] = P(cam, ...ePt(R, a, f)); i ? p.lineTo(x, y) : p.moveTo(x, y); } return p; }
function pawn(x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -30, 10, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-12, -20, 0, -20); g.quadraticCurveTo(12, -20, 12, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }
function rider(x, y, s, col, dir = 1) { g.save(); g.translate(x, y); g.scale(s * dir, s); g.fillStyle = "#6b4426"; g.strokeStyle = C.ink; g.lineWidth = 2.5;
  g.beginPath(); g.ellipse(0, -14, 22, 9, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(16, -18); g.lineTo(30, -32); g.lineTo(34, -26); g.lineTo(22, -12); g.closePath(); g.fill(); g.stroke();
  for (const lx of [-14, -6, 8, 15]) { g.beginPath(); g.moveTo(lx, -8); g.lineTo(lx + 2, 4); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.arc(0, -38, 8, 0, 7); g.fill(); g.stroke(); g.fillRect(-7, -32, 14, 14); g.strokeRect(-7, -32, 14, 14); g.restore(); }
function hillAt(cam, h) { const [x, y] = P(cam, h[0], h[1]); g.save(); g.translate(x, y); for (let k = 0; k < 3; k++) { const f = 1 - k * .28; g.fillStyle = k ? (k === 1 ? C.hill : "#e3d2a8") : C.hillD; g.beginPath(); g.ellipse(0, 0, h[2] * cam.z * f, h[3] * cam.z * f, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(90,65,35,.35)"; g.lineWidth = 2; g.stroke(); } g.restore(); }
function riverLine(cam, pts, w) { g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = w + 8; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, y], k) => { const [sx, sy] = P(cam, x, y); k ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }); g.stroke(); g.strokeStyle = C.river; g.lineWidth = w; g.stroke(); g.restore(); }
const OSE = [[4500, -900], [2500, -760], [1200, -700], [0, -720], [-1200, -640], [-2300, -420]];
const OSERAIN = [[4500, 1100], [2500, 820], [1200, 700], [0, 720], [-1200, 640], [-2300, 420]];
const BRENNE = [[-2600, -6000], [-2450, -3000], [-2300, -420], [-2300, 420], [-2350, 3000], [-2500, 6000]];
function fort(cam, R, prog, dir, ic, traps) { // dir: -1 Graben innen (gegen die Stadt), +1 Graben außen
  if (prog <= 0) return; const ditch = ellPath(cam, R, 1 + dir * .045, prog), wallP = ellPath(cam, R, 1, prog);
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  if (traps > 0) { g.globalAlpha = traps; g.strokeStyle = "#5a3a20"; g.lineWidth = 2; const n = Math.round(260 * prog); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / 260 * Math.PI * 2; for (const f of [1 + dir * .085, 1 + dir * .11]) { const [x, y] = P(cam, ...ePt(R, a + (f > 1.09 || f < .91 ? .006 : 0), f)); const s = 4 * ic; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); } } g.globalAlpha = 1; }
  g.strokeStyle = C.seaHalo; g.lineWidth = 9 * ic; g.stroke(ditch); g.strokeStyle = C.river; g.lineWidth = 5 * ic; g.stroke(ditch);
  g.strokeStyle = C.ink; g.lineWidth = 13 * ic; g.stroke(wallP); g.strokeStyle = C.wall; g.lineWidth = 8 * ic; g.stroke(wallP);
  const nT = Math.round(46 * prog); g.fillStyle = "#c49a6c"; g.strokeStyle = C.ink; g.lineWidth = 2; for (let i = 0; i < nT; i++) { const a = -Math.PI / 2 + i / 46 * Math.PI * 2; const [x, y] = P(cam, ...ePt(R, a)); const s = 6 * ic; g.fillRect(x - s, y - s, s * 2, s * 2); g.strokeRect(x - s, y - s, s * 2, s * 2); }
  // Bauspitze
  if (prog < 1) { const [x, y] = P(cam, ...ePt(R, -Math.PI / 2 + prog * Math.PI * 2)); g.fillStyle = C.red; g.beginPath(); g.arc(x, y, 12 * ic, 0, 7); g.fill(); }
  g.restore(); }
function campAt(cam, x, y, ic, hi = 0) { const [sx, sy] = P(cam, x, y); const s = 26 * ic; g.save(); g.fillStyle = hi ? mix("#e8d2b0", "#ff6b4d", hi) : "#e8d2b0"; g.strokeStyle = C.ink; g.lineWidth = 3; g.fillRect(sx - s, sy - s * .75, s * 2, s * 1.5); g.strokeRect(sx - s, sy - s * .75, s * 2, s * 1.5);
  g.strokeStyle = C.redD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(sx - s, sy); g.lineTo(sx + s, sy); g.moveTo(sx, sy - s * .75); g.lineTo(sx, sy + s * .75); g.stroke(); g.restore(); }
function local(cam, st, t) {
  const z = cam.z, ic = clamp(z / .16, .7, 2.4);
  g.fillStyle = "#e6d4ab"; g.fillRect(0, 0, W, H);
  // Ebene von Les Laumes (Westen) heller
  { const [x, y] = P(cam, -3300, 0); const gr = g.createRadialGradient(x, y, 0, x, y, 2600 * z); gr.addColorStop(0, "#efe2bf"); gr.addColorStop(1, "rgba(239,226,191,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  for (const h of HILLS) hillAt(cam, h);
  riverLine(cam, BRENNE, 9 * ic); riverLine(cam, OSE, 6 * ic); riverLine(cam, OSERAIN, 6 * ic);
  // Plateau mit Hang-Schraffur
  { const slope = polyPath(cam, PLAT.map(([x, y]) => [x * 1.28, y * 1.6])); g.fillStyle = C.hillD; g.fill(slope); g.save(); g.clip(slope); g.strokeStyle = "rgba(90,65,35,.45)"; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; const [x0, y0] = P(cam, Math.cos(a) * 1000, Math.sin(a) * 380), [x1, y1] = P(cam, Math.cos(a) * 1290, Math.sin(a) * 620); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } g.restore(); }
  const plat = polyPath(cam, PLAT); g.fillStyle = C.land2; g.fill(plat); g.strokeStyle = C.ink; g.lineWidth = 5 * ic; g.stroke(plat); g.strokeStyle = "#cdbb94"; g.lineWidth = 2.5 * ic; g.stroke(plat);
  g.save(); g.clip(plat); for (const [x, y, w, h, c] of HOUSES) { const [sx, sy] = P(cam, x, y); g.fillStyle = st.starve ? mix(c, "#8a7f70", st.starve * .6) : c; g.strokeStyle = "rgba(59,42,26,.8)"; g.lineWidth = 1.2; g.fillRect(sx, sy, w * z, h * z); g.strokeRect(sx, sy, w * z, h * z); } g.restore();
  // Ringe
  fort(cam, INNER, st.inner, -1, ic, st.traps); fort(cam, OUTER, st.outer, 1, ic, st.traps * (st.outer >= 1 ? 1 : 0));
  if (st.plan > 0) { g.save(); g.globalAlpha = st.plan; g.setLineDash([22, 16]); g.strokeStyle = C.red; g.lineWidth = 6; g.stroke(ellPath(cam, INNER, 1)); g.restore(); }
  if (st.camps > 0) CAMPS.forEach(([x, y], i) => { if (i < 8 * st.camps || (i === 8 && st.camps >= 1)) campAt(cam, x, y, ic * .8, i === 8 ? st.reaHi || 0 : 0); });
  // Truppen
  const ps = .55 * ic;
  for (const [x, y, ph] of GAULS_IN.slice(0, Math.round(GAULS_IN.length * st.gauls))) { const [sx, sy] = P(cam, x + (st.sally ? st.sally[0] * (1 + Math.sin(ph) * .2) : 0), y + (st.sally ? st.sally[1] : 0)); pawn(sx, sy + Math.sin(t * 5 + ph) * 2, ps, C.blue); }
  if (st.mand > 0) for (const [x, y, ph] of MANDUBII) { const k = st.mand; const [sx, sy] = P(cam, lerp(x * .2, x, k), lerp(y * .2, y, k)); pawn(sx, sy + Math.sin(t * 3 + ph) * 1.5, ps * .9, C.grey); }
  if (st.romans > 0) for (const [x, y] of ROMANS.slice(0, Math.round(ROMANS.length * st.romans))) { const [sx, sy] = P(cam, x, y); pawn(sx, sy, ps * .9, st.romHi ? mix(C.red, "#ffd84d", st.romHi * (.5 + .5 * Math.sin(t * 12))) : C.red); }
  if (st.relief > 0) { const d = st.flee || 0; for (const arr of [RELIEF_W, RELIEF_NW]) for (const [x, y, ph] of arr.slice(0, Math.round(arr.length * st.relief))) { const k = st.reliefIn || 1; const fx = x - 2500 * (1 - k) * Math.sign(x + 300) - d * 2600, fy = y + (y < -3000 ? -1800 * (1 - k) - d * 1500 : d * 300);
    const [sx, sy] = P(cam, fx, fy); pawn(sx + Math.sin(t * 6 + ph) * 2, sy, ps, C.blue); } }
  if (st.reaAtk > 0) { const r = rnd(3); for (let i = 0; i < 34; i++) { const x = -2900 + (r() - .5) * 900, y = -3200 + (r() - .5) * 500; const [sx, sy] = P(cam, lerp(x, REA_CAMP[0] - 250 + r() * 400, st.reaAtk * .85), lerp(y, REA_CAMP[1] - 350 + r() * 200, st.reaAtk * .85)); pawn(sx + Math.sin(t * 8 + i) * 2, sy, ps * 1.1, C.blue); } }
  if (st.statue > 0) statue(...P(cam, -250, -60), .8 * ic * eo(st.statue));
}
function statue(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "#6f7f78"; g.strokeStyle = C.ink; g.lineWidth = 3;
  g.fillRect(-34, -10, 68, 30); g.strokeRect(-34, -10, 68, 30); g.fillRect(-24, -40, 48, 30); g.strokeRect(-24, -40, 48, 30);
  g.beginPath(); g.moveTo(-14, -40); g.lineTo(-18, -120); g.quadraticCurveTo(0, -132, 18, -120); g.lineTo(14, -40); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(0, -138, 14, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-14, -146); g.quadraticCurveTo(-22, -130, -18, -118); g.moveTo(14, -146); g.quadraticCurveTo(22, -130, 18, -118); g.stroke();
  g.beginPath(); g.moveTo(14, -100); g.lineTo(30, -70); g.stroke(); g.strokeStyle = "#cfd6d2"; g.lineWidth = 5; g.beginPath(); g.moveTo(30, -70); g.lineTo(32, -28); g.stroke(); g.restore(); }

// ---------- Medaillons ----------
function medallion(x, y, s, a, who = "caesar") { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.scale(s * lerp(.4, 1, back(a)), s * lerp(.4, 1, back(a)));
  g.fillStyle = C.gold; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 5; g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.clip(); g.fillStyle = who === "caesar" ? "#e9dcc0" : "#d8e6e8"; g.fillRect(-80, -80, 160, 160);
  if (who === "caesar") { // roter Feldherrnmantel (paludamentum) über Muskelpanzer, kurzes Haar, glatt rasiert
    g.fillStyle = C.red; g.beginPath(); g.moveTo(-74, 80); g.quadraticCurveTo(-62, 24, 0, 20); g.quadraticCurveTo(62, 24, 74, 80); g.fill(); g.fillStyle = "#c9a24a"; g.beginPath(); g.moveTo(-34, 80); g.quadraticCurveTo(-32, 36, 0, 32); g.quadraticCurveTo(32, 36, 34, 80); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#f1c9a0"; g.fillRect(-11, 6, 22, 26); g.beginPath(); g.ellipse(0, -14, 32, 40, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#5a3d24"; g.beginPath(); g.moveTo(-32, -22); g.quadraticCurveTo(-30, -52, 0, -54); g.quadraticCurveTo(30, -52, 32, -22); g.quadraticCurveTo(24, -40, 0, -42); g.quadraticCurveTo(-24, -40, -32, -22); g.fill();
    g.strokeStyle = "#3f7a3a"; g.lineWidth = 5; g.beginPath(); g.arc(0, -16, 36, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); // Lorbeer
  } else { // Arverner: langes Haar, Schnurrbart, Torques, karierter Umhang
    g.fillStyle = C.blue; g.beginPath(); g.moveTo(-74, 80); g.quadraticCurveTo(-62, 24, 0, 20); g.quadraticCurveTo(62, 24, 74, 80); g.fill(); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 3; for (let k = -60; k <= 60; k += 16) { g.beginPath(); g.moveTo(k, 30); g.lineTo(k, 80); g.stroke(); }
    g.fillStyle = "#c98f3a"; g.beginPath(); g.moveTo(-50, -30); g.quadraticCurveTo(-60, 20, -44, 40); g.lineTo(44, 40); g.quadraticCurveTo(60, 20, 50, -30); g.closePath(); g.fill();
    g.fillStyle = "#f1c9a0"; g.strokeStyle = C.ink; g.lineWidth = 3; g.fillRect(-11, 6, 22, 26); g.beginPath(); g.ellipse(0, -14, 32, 40, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#c98f3a"; g.beginPath(); g.moveTo(-36, -10); g.quadraticCurveTo(-38, -60, 0, -58); g.quadraticCurveTo(38, -60, 36, -10); g.quadraticCurveTo(28, -42, 0, -44); g.quadraticCurveTo(-28, -42, -36, -10); g.fill(); g.stroke();
    g.fillStyle = "#a8732c"; g.beginPath(); g.moveTo(-20, 6); g.quadraticCurveTo(0, -2, 20, 6); g.quadraticCurveTo(24, 18, 18, 22); g.quadraticCurveTo(10, 10, 0, 10); g.quadraticCurveTo(-10, 10, -18, 22); g.quadraticCurveTo(-24, 18, -20, 6); g.fill();
    g.strokeStyle = C.gold; g.lineWidth = 7; g.beginPath(); g.arc(0, 30, 20, .25, Math.PI - .25); g.stroke(); }
  g.fillStyle = "#2b1a0c"; g.beginPath(); g.arc(-12, -14, 4.5, 0, 7); g.arc(12, -14, 4.5, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-10.5, -15.5, 1.5, 0, 7); g.arc(13.5, -15.5, 1.5, 0, 7); g.fill();
  g.strokeStyle = "#2b1a0c"; g.lineWidth = 3; g.beginPath(); g.moveTo(-19, -24); g.lineTo(-6, -22); g.moveTo(19, -24); g.lineTo(6, -22); g.stroke(); if (who === "caesar") { g.beginPath(); g.moveTo(-8, 10); g.lineTo(8, 10); g.stroke(); }
  g.restore(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke();
  const name = who === "caesar" ? "CAESAR" : "VERCINGETORIX"; g.font = "800 26px Montserrat"; const w = g.measureText(name).width + 34; g.fillStyle = who === "caesar" ? C.redD : C.blueD; rr(-w / 2, 82, w, 44, 10); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 0, 105); g.restore(); }
function flash(t, at) { const k = 1 - clamp((t - at) / .35); if (t < at || k <= 0) return; g.fillStyle = `rgba(255,240,220,${.55 * k})`; g.fillRect(0, 0, W, H); }
function night(a) { if (a <= 0) return; g.fillStyle = `rgba(15,20,45,${.5 * a})`; g.fillRect(0, 0, W, H); }
function arrowTo(cam, a, b, prog, col, w = 14) { dashedPath([P(cam, ...a), P(cam, ...b)], prog, col, w, [1, 0]); }

// ---------- Shots ----------
const FULL = { x: -150, y: 0, z: .105 }, CLOSE = { x: 120, y: 0, z: .4 }, GAUL = { lon: 1.6, lat: 46.7, s: 118 };
const camL = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a.z * Math.pow(b.z / a.z, k) });
const camR = (a, b, k) => ({ lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), s: a.s * Math.pow(b.s / a.s, k) });
const ST = (o) => Object.assign({ inner: 0, outer: 0, traps: 0, plan: 0, camps: 0, gauls: 1, mand: 0, romans: 0, relief: 0, reliefIn: 1, flee: 0, reaAtk: 0, reaHi: 0, starve: 0, statue: 0, sally: null, romHi: 0 }, o);
const DONE = { inner: 1, outer: 1, traps: 1, camps: 1, romans: 1 };
function zoomIn(lt, dur, toCam, st, t) { // Regionskarte -> Detailkarte (Kamera taucht auf Alesia)
  const tr = ez(ramp(lt, 0, dur)); const s = 420 * Math.pow(14000 / 420, tr); regionBase({ lon: 4.5, lat: 47.54, s });
  const z = s / 111000; const cam = camL({ x: 0, y: 0, z }, toCam, ramp(tr, .85, 1)); if (tr > .35) { g.save(); g.globalAlpha = ramp(tr, .35, .8); local(tr < .85 ? { x: 0, y: 0, z } : cam, st, t); g.restore(); } return tr; }
function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { // Cold Open: 80,000 eingeschlossen -> 250,000 schließen Caesar ein -> gewonnen?
      const t2 = WT(0, 5) - .1, th = WT(0, 8) - .1, tw = WT(0, 11) - .1;
      const cam = camL({ x: 80, y: 0, z: .3 }, FULL, ez(ramp(t, .1, t2 + .6)));
      const rin = ez(ramp(t, 0, 1.6)), rel = ez(ramp(t, t2, t2 + 1.2));
      local(cam, ST({ inner: rin, outer: ez(ramp(t, t2 - .3, th)), romans: rin, camps: rin, relief: rel > 0 ? 1 : 0, reliefIn: rel, flee: ez(ramp(t, tw, tw + 1)) * .6 }), t);
      if (t < t2) header("80,000", 1, 1 + .15 * Math.max(0, 1 - lt / .35), 300, 130); else header(t < tw ? "+250,000" : "?", 1, 1 + .12 * Math.max(0, 1 - (t - t2) / .3), 300, t < tw ? 120 : 160);
      if (t < tw) counter("", t < t2 ? "GAULS TRAPPED" : "GAULS OUTSIDE", 1, 470, 290);
      medallion(470, 760, .95, ramp(t, th - .1, th + .3) * (1 - ramp(t, WT(0, 12) - .3, WT(0, 12))));
      stamp("TRAPPED", ramp(t, th, th + .3) * (1 - ramp(t, tw - .2, tw)), 470, 1120, -.1);
      stamp("HE WON", ramp(t, tw, tw + .3), 470, 1120, -.1, "#2e7d32");
      if (t > WT(0, 12) - .1) header("HOW?", 1, 1, 1000 - 0, 140 * eo(ramp(t, WT(0, 12) - .1, WT(0, 12) + .2)) + 1);
      flash(t, t2); flash(t, th); return; }
    case 1: { const cam = camR({ lon: 1.6, lat: 46.4, s: 105 }, GAUL, ez(k)); regionBase(cam);
      TRIBES.forEach(([lo, la], j) => { const tj = BS(1) + .5 + j * .28; const a = ramp(t, tj, tj + .25); if (a > 0) { const [x, y] = projR(cam, lo, la); flag(x, y, C.blue, .7 * eo(a), t * 4 + j); } });
      for (const c of ["gergovia", "lutetia", "massilia"]) { const [x, y] = projR(cam, CITIES[c][0], CITIES[c][1]); cityTag(x, y, CITIES[c][2], ramp(lt, .2, .6), .85, c === "massilia" ? C.redD : C.label); }
      header("52 BC", ramp(lt, 0, .25), 1, 300, 120); medallion(470, 1040, 1, ramp(t, WT(1, 11) - .3, WT(1, 11) + .2), "verc"); return; }
    case 2: { const cam = camR(GAUL, { lon: 4.0, lat: 46.9, s: 330 }, ez(ramp(lt, 0, d * .8))); regionBase(cam);
      const pts = VROUTE.map(([a, b]) => projR(cam, a, b)); const end = dashedPath(pts, ez(ramp(lt, .1, d * .85)), C.blue, 8);
      for (const c of ["gergovia", "bibracte", "alesia"]) { const [x, y] = projR(cam, CITIES[c][0], CITIES[c][1]); cityTag(x, y, CITIES[c][2], c === "alesia" ? ramp(t, WT(2, 9) - .3, WT(2, 9)) : 1, c === "alesia" ? 1 + .2 * Math.max(0, Math.sin((t - WT(2, 9)) * 6)) * ramp(t, WT(2, 9), WT(2, 9) + .1) : .9); }
      { const [x, y] = projR(cam, 5.0, 47.35); stamp("BATTLE LOST", ramp(t, WT(2, 2) - .1, WT(2, 2) + .3) * (1 - ramp(t, WT(2, 9) - .3, WT(2, 9))), 470, 1120, -.1, C.blueD, 50); }
      if (end) rider(end[0], end[1] - 6, 1.1, C.blue, -1); return; }
    case 3: { const tr = zoomIn(lt, 1.3, CLOSE, ST({}), t);
      if (tr >= 1) { const cam = camL(CLOSE, { x: 60, y: 60, z: .36 }, ez(ramp(lt, 1.3, d))); local(cam, ST({}), t);
        { const [x, y] = P(cam, 0, -760); cityTag(x, y - 60, "ALESIA", 1); }
        const [ox, oy] = P(cam, 650, -760), [sx, sy] = P(cam, 650, 640); cityTag(ox, oy, "OSE", ramp(t, WT(3, 3), WT(3, 5)), .75, "#4f7584"); cityTag(sx, sy, "OSERAIN", ramp(t, WT(3, 3), WT(3, 5)), .75, "#4f7584");
        counter("80,000", "GAUL WARRIORS", ramp(t, WT(3, 8) - .1, WT(3, 8) + .3), 470, 560, C.blueD); }
      return; }
    case 4: { const cam = camL({ x: 60, y: 60, z: .36 }, { x: -900, y: 200, z: .2 }, ez(ramp(lt, 0, 1.5))); local(cam, ST({ romans: ez(ramp(lt, .3, 1.8)) * .35 }), t);
      banner("THE PROBLEM", ramp(lt, 0, .3)); counter("60,000", "ROMANS, AT MOST", ramp(t, WT(4, 5) - .1, WT(4, 5) + .3), 470, 520, C.redD);
      stamp("SUICIDE", ramp(t, WT(4, 10) - .05, WT(4, 10) + .3), 470, 1100, -.1); return; }
    case 5: { const cam = camL({ x: -900, y: 200, z: .2 }, FULL, ez(ramp(lt, 0, 1.2))); local(cam, ST({ romans: .35, plan: ramp(t, WT(5, 5) - .2, WT(5, 7)) * (.7 + .3 * Math.sin(t * 8)) }), t);
      medallion(470, 1010, .85, ramp(lt, .1, .5)); stamp("LOCK THEM IN", ramp(t, WT(5, 6) - .05, WT(5, 6) + .3), 470, 1190, -.08); return; }
    case 6: { const cam = camL(FULL, { x: 150, y: 0, z: .125 }, k); const pr = ez(ramp(lt, .2, d - .3)); local(cam, ST({ inner: pr, camps: pr, romans: lerp(.35, 1, pr), plan: 1 - pr }), t);
      banner("FIRST MOVE · THE RING", ramp(lt, 0, .35)); counter(Math.round(16 * pr) + " KM", "AROUND THE HILL", ramp(t, WT(6, 10) - .1, WT(6, 10) + .3), 470, 1180); return; }
    case 7: { const cam = camL({ x: 150, y: 0, z: .125 }, { x: 0, y: -100, z: .16 }, ez(k)); const tn = WT(7, 6) - .2; const nk = ramp(t, tn, tn + .5);
      local(cam, ST({ inner: .94, camps: .9, romans: 1 }), t); night(nk);
      if (t > tn) { const r = rnd(4); for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + .94 * Math.PI * 2 + .12 + (r() - .5) * .1; const pk = ez(ramp(t, tn + .3 + j * .12, BE(7))); const x = lerp(0, Math.cos(a - .1) * 5200 - 300, pk) , y = lerp(-200, Math.sin(a - .1) * 3600, pk); const [sx, sy] = P(cam, x + j * 80, y + (j % 3) * 90); rider(sx, sy, 1.5, C.blue, -1); } }
      counter("30 DAYS", "OF FOOD", ramp(t, WT(7, 5) - .1, WT(7, 5) + .3) * (1 - ramp(t, tn - .2, tn)), 470, 1100, C.blueD);
      stamp("RAISE ALL GAUL", ramp(t, WT(7, 16), WT(7, 16) + .3), 470, 1120, -.08, C.blueD, 54); return; }
    case 8: { const cam = camR({ lon: 4.5, lat: 47.54, s: 330 }, GAUL, ez(ramp(lt, 0, 1.2))); regionBase(cam);
      const [ax, ay] = projR(cam, 4.5, 47.54); cityTag(ax, ay, "ALESIA", 1, 1 + .15 * Math.sin(t * 8));
      RELIEF.forEach(([lo, la], j) => { const [x, y] = projR(cam, lo, la); dashedPath([[x, y], [lerp(x, ax, .82), lerp(y, ay, .82)]], ez(ramp(t, WT(8, 5) - .3 + j * .08, BE(8))), C.blue, 9, [1, 0]); pawn(x, y, .9, C.blue); });
      medallion(330, 640, .7, ramp(lt, .1, .5)); stamp("COMING", ramp(t, WT(8, 9) - .05, WT(8, 9) + .3), 470, 1150, -.1, C.blueD); return; }
    case 9: { const cam = camL({ x: -2400, y: 600, z: .3 }, { x: -2300, y: 500, z: .34 }, ez(k)); local(cam, ST({ inner: 1, camps: 1, romans: 1, traps: ez(ramp(t, WT(9, 6), WT(9, 8))) }), t);
      banner("SECOND MOVE · THE TRAPS", ramp(lt, 0, .35));
      card(470, 980, 780, 470, ramp(t, WT(9, 7) - .2, WT(9, 7) + .2), (w, h) => { // Querschnitt Grube mit Pfahl (lilium) + Eisenhaken (stimulus)
        g.fillStyle = "#c8b48a"; g.fillRect(-300, -10, 600, 190); g.fillStyle = "#7da35a"; g.fillRect(-300, -22, 600, 14);
        g.fillStyle = "#e9dcc0"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-200, -10); g.lineTo(-150, 150); g.lineTo(-70, 150); g.lineTo(-20, -10); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#8a5a32"; g.beginPath(); g.moveTo(-122, 150); g.lineTo(-110, -30); g.lineTo(-98, 150); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "rgba(125,163,90,.7)"; g.fillRect(-205, -24, 190, 10);
        g.fillStyle = "#8a5a32"; g.fillRect(105, -10, 28, 70); g.strokeRect(105, -10, 28, 70); g.strokeStyle = "#555"; g.lineWidth = 6; g.beginPath(); g.moveTo(119, -10); g.lineTo(119, -46); g.quadraticCurveTo(119, -60, 132, -56); g.stroke();
        g.fillStyle = C.ink; g.font = "900 40px Cinzel"; g.textAlign = "center"; g.fillText("LILY", -170, -150); g.fillText("HOOK", 200, -150);
        g.font = "800 20px Montserrat"; g.fillText("PIT + SHARPENED STAKE", -170, -110); g.fillText("IRON HOOK IN WOOD", 200, -110); g.fillText("CAESAR, GALLIC WAR 7.73", 0, 205); });
      stamp("LILIES", ramp(t, WT(9, 21) - .05, WT(9, 21) + .3), 470, 1250, -.08, C.red, 56); return; }
    case 10: { const cam = camL({ x: -2300, y: 500, z: .34 }, { x: 150, y: 0, z: .1 }, ez(ramp(lt, 0, 1.4))); const pr = ez(ramp(t, WT(10, 4), BE(10) - .2));
      local(cam, ST({ inner: 1, camps: 1, romans: 1, traps: 1, outer: pr }), t);
      banner("THIRD MOVE · THE SECOND RING", ramp(lt, 0, .35));
      if (pr > .1) { for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + .5; const [x0, y0] = P(cam, ...ePt(OUTER, a, 1.06)), [x1, y1] = P(cam, ...ePt(OUTER, a, 1.22)); dashedPath([[x0, y0], [x1, y1]], ramp(pr, j / 6 * .8, j / 6 * .8 + .2), C.red, 8, [1, 0]); } }
      counter(Math.round(21 * pr) + " KM", "FACING OUTWARD", ramp(t, WT(10, 7) - .1, WT(10, 7) + .3), 470, 1180, C.redD); return; }
    case 11: { const cam = camL({ x: 150, y: 0, z: .1 }, FULL, ez(k)); local(cam, ST(Object.assign({}, DONE, { romHi: ramp(t, WT(11, 4) - .3, WT(11, 4)) })), t);
      const ins = [[-300, 0], [1000, 300], [-1200, -400]]; ins.forEach(([x, y], j) => { const a = Math.atan2(y, x + 300); arrowTo(cam, [x * .6, y * .6], ePt(INNER, a, .9), ramp(t, WT(11, 2) + j * .1, WT(11, 4)), C.blue, 10); });
      for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + .3; arrowTo(cam, ePt(OUTER, a, 1.35), ePt(OUTER, a, 1.08), ramp(t, WT(11, 2) + j * .06, WT(11, 4)), C.blue, 10); }
      stamp("BESIEGED", ramp(t, WT(11, 4) - .05, WT(11, 4) + .3), 470, 1180, -.1); return; }
    case 12: { const cam = camL(FULL, { x: -900, y: 250, z: .26 }, ez(ramp(lt, 0, 1.6))); const sv = ramp(lt, 0, 1);
      local(cam, ST(Object.assign({}, DONE, { starve: sv, gauls: lerp(1, .8, sv), mand: ez(ramp(t, WT(12, 4) - .3, WT(12, 8))) })), t);
      { const [x, y] = P(cam, -1650, 700); cityTag(x, y, "MANDUBII", ramp(t, WT(12, 6), WT(12, 7)), .9, "#6b655c"); }
      if (t > WT(12, 9)) { const [x, y] = P(cam, -2550, 450); g.save(); g.strokeStyle = C.red; g.lineWidth = 12; g.globalAlpha = ramp(t, WT(12, 9), WT(12, 11)); g.beginPath(); g.moveTo(x - 40, y - 40); g.lineTo(x + 40, y + 40); g.moveTo(x + 40, y - 40); g.lineTo(x - 40, y + 40); g.stroke(); g.restore(); }
      counter("0", "FOOD LEFT", ramp(t, WT(12, 2) - .1, WT(12, 2) + .3) * (1 - ramp(t, WT(12, 4), WT(12, 5))), 470, 560, C.redD);
      stamp("BETWEEN THE WALLS", ramp(t, WT(12, 18) - .05, WT(12, 18) + .3), 470, 1180, -.06, C.redD, 50); return; }
    case 13: { const cam = camL({ x: -900, y: 250, z: .26 }, { x: -900, y: -300, z: .085 }, ez(ramp(lt, 0, 1.3))); const ri = ez(ramp(t, WT(13, 0), WT(13, 7)));
      local(cam, ST(Object.assign({}, DONE, { starve: 1, gauls: .8, mand: 1, relief: 1, reliefIn: ri })), t);
      counter("250,000", "CAESAR'S COUNT", ramp(t, WT(13, 7) - .1, WT(13, 7) + .3), 470, 1120, C.blueD); flash(t, WT(13, 7) - .05); return; }
    case 14: { const cam = camL({ x: -900, y: -300, z: .085 }, { x: -400, y: -100, z: .1 }, ez(k));
      local(cam, ST(Object.assign({}, DONE, { starve: 1, gauls: .8, mand: 1, relief: 1, romHi: ramp(t, WT(14, 11), WT(14, 12)), sally: [-500 * ez(ramp(t, WT(14, 4), WT(14, 7))), 0] })), t);
      for (const [a, b] of [[[-5000, 700], [-4250, 500]], [[-3500, -3700], [-2900, -2800]], [[-5000, -1200], [-4300, -900]]]) arrowTo(cam, a, b, ramp(t, WT(14, 0), WT(14, 3)), C.blue, 16);
      arrowTo(cam, [-700, 0], [-2900, 200], ramp(t, WT(14, 4), WT(14, 7)), C.blueD, 16);
      stamp("TWO FRONTS", ramp(t, WT(14, 11) - .05, WT(14, 11) + .3), 470, 1180, -.08); return; }
    case 15: { const cam = camL({ x: -400, y: -100, z: .1 }, { x: -2350, y: -2350, z: .3 }, ez(ramp(lt, 0, 1.6)));
      local(cam, ST(Object.assign({}, DONE, { starve: 1, gauls: .8, mand: 1, relief: .5, reaAtk: ez(ramp(t, WT(15, 4), BE(15))), reaHi: ramp(t, WT(15, 10), WT(15, 13)) * (.5 + .5 * Math.sin(t * 10)) })), t);
      counter("60,000", "CHOSEN GAULS", ramp(t, WT(15, 3) - .1, WT(15, 3) + .3), 600, 640, C.blueD);
      { const [x, y] = P(cam, -2300, -1750); cityTag(x, y, "MOUNT REA", ramp(t, WT(15, 13) - .4, WT(15, 13)), 1); }
      stamp("WEAK SPOT", ramp(t, WT(15, 8) - .05, WT(15, 8) + .3), 470, 1180, -.08); return; }
    case 16: { const cam = camL({ x: -2350, y: -2350, z: .3 }, { x: -2300, y: -2100, z: .19 }, ez(ramp(lt, 0, 1.5)));
      local(cam, ST(Object.assign({}, DONE, { starve: 1, gauls: .8, mand: 1, relief: .5, reaAtk: 1, reaHi: (1 - ramp(t, WT(16, 4), WT(16, 7))) * (.5 + .5 * Math.sin(t * 12)) })), t);
      banner("FINAL MOVE · THE CAVALRY", ramp(lt, 0, .35));
      const cp = ez(ramp(t, WT(16, 4), WT(16, 11))); { const [x, y] = P(cam, lerp(-300, -1800, cp), lerp(1600, -2000, cp)); medallion(clamp(x, 220, 760), clamp(y, 520, 1050), .6, ramp(t, WT(16, 4) - .2, WT(16, 4) + .2)); }
      const kp = ez(ramp(t, WT(16, 13), BE(16))); const path = [[-1200, -3300], [-1400, -4000], [-2400, -4300], [-3300, -3700]];
      for (let j = 0; j < 6; j++) { const f = clamp(kp - j * .05); const seg = f * 3, si = Math.min(2, Math.floor(seg)), sf = seg - si; const x = lerp(path[si][0], path[si + 1][0], sf), y = lerp(path[si][1], path[si + 1][1], sf); if (f > 0) { const [sx, sy] = P(cam, x + (j % 2) * 90, y + (j % 3) * 70); rider(sx, sy, 1.6, C.red, x < path[0][0] ? -1 : 1); } }
      stamp("INTO THEIR BACKS", ramp(t, WT(16, 19) - .05, WT(16, 19) + .3), 470, 1180, -.08, C.red, 54); return; }
    case 17: { const cam = camL({ x: -2300, y: -2100, z: .19 }, { x: -900, y: -300, z: .09 }, ez(k)); const fl = ez(ramp(t, WT(17, 3) - .2, BE(17)));
      local(cam, ST(Object.assign({}, DONE, { starve: 1, gauls: .8, mand: 1, relief: 1, flee: fl, reaAtk: 1 - fl, sally: [-200 * (1 - fl), 0] })), t);
      stamp("BROKEN", ramp(t, WT(17, 3) - .05, WT(17, 3) + .3), 470, 1100, -.1); flash(t, WT(17, 3) - .05); return; }
    case 18: { const cam = camL({ x: -900, y: -300, z: .09 }, { x: -1500, y: 0, z: .3 }, ez(ramp(lt, 0, 1.5)));
      local(cam, ST(Object.assign({}, DONE, { starve: 1, gauls: .6, mand: 0 })), t);
      const [cx, cy] = P(cam, -2700, 0); const tc = ramp(t, WT(18, 5), WT(18, 9) + .3); medallion(470, 900, .8, ramp(lt, .3, .7));
      if (tc > 0 && t < WT(18, 11)) { const a = tc * Math.PI * 2 - Math.PI / 2; rider(470 + Math.cos(a) * 190, 900 + Math.sin(a) * 190 + 30, 1.4, C.blue, Math.sin(a) > 0 ? -1 : 1); }
      if (t > WT(18, 11) - .2) { const dp = eo(ramp(t, WT(18, 11) - .2, WT(18, 13))); g.save(); g.strokeStyle = "#d0d4d6"; g.lineWidth = 9; g.lineCap = "round"; for (let j = 0; j < 3; j++) { const x = 380 + j * 90, y = lerp(700, 1080, dp); g.save(); g.translate(x, y); g.rotate(.6 + j * .5); g.beginPath(); g.moveTo(-50, 0); g.lineTo(50, 0); g.stroke(); g.strokeStyle = "#6b4426"; g.beginPath(); g.moveTo(-50, -14); g.lineTo(-50, 14); g.stroke(); g.restore(); } g.restore(); }
      medallion(300, 560, .75, ramp(t, WT(18, 4) - .2, WT(18, 4) + .2) * (1 - ramp(t, WT(18, 5) - .2, WT(18, 5))), "verc"); stamp("SURRENDER", ramp(t, WT(18, 17) - .05, WT(18, 17) + .3), 470, 1200, -.08); return; }
    case 19: { g.fillStyle = "#2a2018"; g.fillRect(0, 0, W, H); const yr = Math.round(lerp(52, 46, ez(ramp(lt, .2, d - 1)))); header(yr + " BC", 1, 1, 300, 120); g.save(); g.fillStyle = C.cream; g.globalAlpha = .9; g.restore();
      // Gefängnis (Tullianum) -> Triumph -> Hinrichtung
      medallion(470, 860, 1.1, ramp(lt, 0, .4), "verc");
      if (t < WT(19, 6)) { g.save(); g.strokeStyle = "#1a1410"; g.lineWidth = 16; const bars = ramp(lt, .2, .8); for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(470 + j * 52, 860 - 140); g.lineTo(470 + j * 52, 860 - 140 + 280 * bars); g.stroke(); } g.restore(); counter("6 YEARS", "IN A ROMAN CELL", ramp(t, WT(19, 0), WT(19, 2)), 470, 1150, C.ink); }
      else if (t < WT(19, 11) - .1) { stamp("TRIUMPH IN ROME", ramp(t, WT(19, 6), WT(19, 7)), 470, 1130, -.06, C.redD, 52); for (let j = 0; j < 7; j++) pawn(150 + j * 110 + ((t * 60) % 110), 1250, 1, C.red); }
      else { g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, 0, W, H); stamp("EXECUTED", ramp(t, WT(19, 11) - .05, WT(19, 11) + .3), 470, 1130, -.1); }
      return; }
    case 20: { const cam = camR(GAUL, { lon: 2.0, lat: 46.6, s: 112 }, ez(k)); const rd = ez(ramp(lt, .2, d - .3)); regionBase(cam, 1, rd);
      const yr = Math.round(lerp(-52, 450, rd)); header(yr < 0 ? -yr + " BC" : "AD " + Math.max(1, yr), 1, 1, 300, 110);
      counter("500 YEARS", "ROMAN GAUL", ramp(t, WT(20, 4) - .1, WT(20, 4) + .3), 470, 1100, C.redD); return; }
    case 21: { const tr = ramp(lt, 0, 1.3); const bk = ez(ramp(lt, d - 1.3, d - .05));
      if (tr < 1) { zoomIn(lt, 1.3, CLOSE, ST({ statue: 1, gauls: 0 }), t); }
      else { const cam = camL(camL(CLOSE, { x: -60, y: -120, z: .55 }, ez(ramp(lt, 1.3, d - 1.3))), { x: 80, y: 0, z: .3 }, bk); local(cam, ST({ statue: 1 - bk, gauls: bk, inner: bk, romans: bk, camps: bk }), t);
        { const [x, y] = P(cam, -250, -60); cityTag(x, y + 380 * cam.z, "ALISE-SAINTE-REINE, FRANCE", ramp(lt, 1.3, 1.7) * (1 - bk) * (1 - ramp(t, WT(21, 13) - .3, WT(21, 13))), .8); } }
      header(bk > .5 ? "80,000" : "TODAY", 1, 1, 300, bk > .5 ? 130 : 110);
      stamp("NOT CAESAR", ramp(t, WT(21, 9) - .05, WT(21, 9) + .3) * (1 - ramp(t, WT(21, 12) - .2, WT(21, 12))), 470, 1150, -.08, C.redD, 52);
      medallion(470, 1130, .9, ramp(t, WT(21, 13) - .1, WT(21, 13) + .2) * (1 - bk), "verc"); return; }
  } }

window.__S = { cv, dur: TM[TM.length - 1].end, frame(t) {
  let i = 0; while (i < TM.length - 1 && t >= BS(i + 1)) i++;
  g.save(); const lt = t - BS(i); const pk = i === 0 ? Math.max(0, 1 - t / .4) * .12 : Math.max(0, 1 - lt / .25) * .035;
  // langsamer Dauer-Zoom gegen Standbilder
  const dr = .045 * clamp(lt / Math.max(1, BE(i) - BS(i))); g.translate(W / 2, H / 2); g.scale(1 + pk + dr, 1 + pk + dr);
  if (i === 0 && t < .45) g.translate(Math.sin(t * 90) * 14 * (1 - t / .45), Math.cos(t * 77) * 10 * (1 - t / .45)); g.translate(-W / 2, -H / 2);
  shot(i, t); g.restore();
  if (i === 0) flash(t, .05);
  g.drawImage(paper, 0, 0); captions(t); } };
})();
