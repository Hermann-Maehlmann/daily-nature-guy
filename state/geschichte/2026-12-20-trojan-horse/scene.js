// Trojanisches Pferd (Sage) im Kartenformat, 20.12.2026. Helfer aus Vorlage odyssey/tyrus.
(function () {
const W = 1080, H = 1920;
const cv = document.getElementById("c"), g = cv.getContext("2d");
const TM = window.TIMING, EMED = window.REGION;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ez = (t) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
const back = (t) => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const WT = (b, i) => TM[b].words[i][1]; // Startzeit von Wort i in Beat b
const BS = (b) => TM[b].start, BE = (b) => TM[b].end;

// Farben
const C = { sea: "#6f93a0", seaDeep: "#557a88", seaHalo: "#93b5bd", land: "#ead9b3", land2: "#e2cfa4", coast: "#3e4c50", ink: "#3b2a1a",
  red: "#c0392b", redD: "#8e2a20", purple: "#7b3f8f", purpleD: "#55275f", gold: "#e9b949", cream: "#f6ecd2", label: "#7a4b2a", stone: "#b9a888", stoneD: "#857456" };

// Papier-Textur einmal vorberechnen
const paper = document.createElement("canvas"); paper.width = W; paper.height = H;
{ const p = paper.getContext("2d"); const r = rnd(7); p.fillStyle = "rgba(0,0,0,0)"; p.clearRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) { const x = r() * W, y = r() * H, a = r() * .06; p.fillStyle = r() < .5 ? `rgba(90,60,30,${a})` : `rgba(255,250,235,${a})`; p.fillRect(x, y, 1 + r() * 3, 1 + r() * 3); }
  for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H, rr = 40 + r() * 160; const gr = p.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(120,85,40,${.03 + r() * .03})`); gr.addColorStop(1, "rgba(120,85,40,0)"); p.fillStyle = gr; p.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  const v = p.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, "rgba(40,25,10,0)"); v.addColorStop(1, "rgba(40,25,10,.38)"); p.fillStyle = v; p.fillRect(0, 0, W, H); }

function label2(cam, lon, lat, txt, size, a = .6, col = C.ink) { const [x, y] = projR(cam, lon, lat); g.save(); g.globalAlpha = a; g.fillStyle = col; g.font = `700 ${size}px Cinzel`; g.textAlign = "center"; g.fillText(txt.split("").join(String.fromCharCode(8202)), x, y); g.restore(); }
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
function pawn(x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -30, 10, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-12, -20, 0, -20); g.quadraticCurveTo(12, -20, 12, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); }

// ---------- Untertitel (Wort für Wort, Schlüsselwort gelb) ----------
const CHUNKS = []; { let id = 0; TM.forEach((b) => { let n = 0; b.words.forEach((w, k) => { if (k > 0 && (n >= 3 || /[.,!?]\*?$/.test(b.words[k - 1][0]))) { id++; n = 0; } CHUNKS.push({ id, txt: w[0].replace(/\*/g, ""), key: false, t0: w[1], t1: w[2] }); n++; }); id++; });
  let on = false; TM.forEach((b) => b.words.forEach((w) => { })); let k = 0; TM.forEach((b) => b.words.forEach((w) => { const st = w[0].startsWith("*"), en = /\*[.,!?]*$/.test(w[0]); if (st) on = true; CHUNKS[k].key = on; if (en) on = false; k++; })); }
function captions(t) { let cur = null; for (const c of CHUNKS) if (c.t0 <= t + .02) cur = c.id; if (cur === null) return; const ws = CHUNKS.filter((c) => c.id === cur); const last = ws[ws.length - 1]; if (t > last.t1 + .5) return;
  g.save(); g.font = "900 70px Montserrat"; g.textBaseline = "middle"; g.lineJoin = "round"; let sp = 26; let widths = ws.map((w) => g.measureText(w.txt.toUpperCase()).width); let tot = widths.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); if (tot > 800) { const f = 800 / tot; g.font = `900 ${Math.floor(70 * f)}px Montserrat`; sp *= f; widths = widths.map((w) => w * f); tot = 800; }
  let x = 470 - tot / 2; const y = 1350; ws.forEach((w, i) => { const vis = t >= w.t0 - .02; if (vis) { const k = clamp((t - w.t0) / .12); g.save(); g.translate(x + widths[i] / 2, y); g.scale(lerp(1.12, 1, k), lerp(1.12, 1, k)); const s = w.txt.toUpperCase();
      g.strokeStyle = "#111"; g.lineWidth = 16; g.strokeText(s, -widths[i] / 2, 0); g.fillStyle = w.key ? "#ffd84d" : "#fff"; g.fillText(s, -widths[i] / 2, 0); g.restore(); } x += widths[i] + sp; }); g.restore(); }

function fleet(x, y, n, t, sc = .8, dir = 1, sail = SAIL) { const cols = Math.min(4, n); for (let j = 0; j < n; j++) { const cx = (j % cols) - (cols - 1) / 2, cy = Math.floor(j / cols); ship(x + cx * 46 * sc - cy * 14 * sc, y + cy * 36 * sc - 10 * sc, dir, sail, sc, t + j, { wake: true }); } }
function pulse(x, y, t, col = C.red, r0 = 56) { g.save(); g.strokeStyle = col; g.lineWidth = 6; g.globalAlpha = .9; g.beginPath(); g.arc(x, y, r0 + 10 * Math.sin(t * 6), 0, 7); g.stroke(); g.restore(); }
function bubble(x, y, txt, a, size = 34) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); const s = lerp(.5, 1, back(a)); g.scale(s, s); g.font = `900 ${size}px Montserrat`; const w = g.measureText(txt).width + 40;
  g.fillStyle = "#fff"; g.strokeStyle = C.ink; g.lineWidth = 4; rr(-w / 2, -size, w, size * 1.9, 16); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-20, size * .9); g.lineTo(-34, size * 1.7); g.lineTo(4, size * .9); g.fill(); g.stroke();
  g.fillStyle = C.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, -size * .05); g.restore(); }
function man(x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.lineWidth = 3; g.strokeStyle = C.ink;
  g.fillStyle = o.tunic || "#c9a26b"; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-12, -48); g.lineTo(12, -48); g.lineTo(16, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#e9c29a"; g.beginPath(); g.arc(0, -62, 14, 0, 7); g.fill(); g.stroke();
  if (o.beard) { g.fillStyle = "#3b2414"; g.beginPath(); g.arc(4, -54, 9, 0, Math.PI); g.fill(); }
  if (o.pilos) { g.fillStyle = "#8a5a32"; g.beginPath(); g.moveTo(-14, -66); g.lineTo(0, -92); g.lineTo(14, -66); g.closePath(); g.fill(); g.stroke(); }
  else { g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.arc(0, -66, 14, Math.PI, 0); g.fill(); }
  g.fillStyle = C.ink; g.beginPath(); g.arc(6, -63, 2.2, 0, 7); g.fill(); if (o.ears) { g.fillStyle = "#fff"; g.beginPath(); g.arc(-2, -62, 4, 0, 7); g.fill(); g.stroke(); }
  if (o.cloak) { g.fillStyle = "#6b5a44"; g.beginPath(); g.moveTo(-16, -50); g.lineTo(16, -50); g.lineTo(20, -4); g.lineTo(-20, -4); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = "#5a3a20"; g.lineWidth = 4; g.beginPath(); g.moveTo(24, -70); g.lineTo(28, 2); g.stroke(); }
  g.restore(); }
function arrowAt(x, y, s, a = 1) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.strokeStyle = "#5a3a20"; g.lineWidth = 5; g.beginPath(); g.moveTo(-60, 0); g.lineTo(20, 0); g.stroke(); g.fillStyle = "#777"; g.beginPath(); g.moveTo(34, 0); g.lineTo(16, -9); g.lineTo(16, 9); g.fill(); g.fillStyle = C.red; g.fillRect(-64, -8, 14, 6); g.fillRect(-64, 2, 14, 6); g.restore(); }
function waves(y, t, a = 1, col = "#557a88") { g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 20) g.lineTo(x, y + Math.sin(x * .02 + t * 2.4) * 14); g.lineTo(W + 10, H); g.fill(); g.restore(); }
function cardTxt(txt, y, size = 30, col = C.ink) { g.fillStyle = col; g.font = `800 ${size}px Montserrat`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, y); }
function flash(t, at) { const k = 1 - clamp((t - at) / .35); if (t < at || k <= 0) return; g.fillStyle = `rgba(255,240,220,${.55 * k})`; g.fillRect(0, 0, W, H); }

// ================= TROJANISCHES PFERD (Homer Od. 4, 8, 11; Vergil Aen. 2; Apollodor Epit. 5) =================
const SAIL = C.red, TRO = C.purple;
const COSO = Math.cos(39 * Math.PI / 180);
let DX = 0, DY = 0;
function pj(cam, lon, lat) { return [470 + DX + (lon - cam.lon) * COSO * cam.s, 860 + DY - (lat - cam.lat) * cam.s]; }
function cm(a, b, k) { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key], k); return o; }
const PL = { troy: [26.24, 39.96, "TROY"], tenedos: [26.03, 39.83, "TENEDOS"], sparta: [22.43, 37.07, "SPARTA"], mycenae: [22.76, 37.73, "MYCENAE"], aulis: [23.6, 38.43, "AULIS"], hisarlik: [26.24, 39.96, "HISARLIK"] };
const R_PARIS = [[22.43, 37.07], [22.6, 36.75], [23.2, 36.4], [24.2, 36.9], [25.0, 37.7], [25.5, 38.8], [25.9, 39.6], [26.15, 39.93]];
const R_FLEET = [[23.6, 38.43], [23.25, 38.75], [23.05, 39.0], [23.6, 39.2], [24.5, 39.45], [25.3, 39.62], [26.0, 39.88]];
const R_HIDE = [[26.12, 39.98], [25.98, 39.9], [25.93, 39.84]];
const R_BACK = [[25.93, 39.84], [26.02, 39.93], [26.14, 39.98]];
function regionBase(cam, dark = 0) {
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; const r = rnd(3);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); }
  const path = new Path2D();
  for (const ring of EMED) { ring.forEach(([lo, la], k) => { const [x, y] = pj(cam, lo, la); k ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22; g.lineJoin = "round"; g.stroke(path); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 8; g.stroke(path);
  g.fillStyle = C.land; g.fill(path); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(path); g.restore();
  const L = (lon, lat, txt, size, a = .55, col = C.ink) => { const [x, y] = pj(cam, lon, lat); if (x < -200 || x > W + 200 || y < -100 || y > H + 100) return; g.save(); g.globalAlpha = a; g.fillStyle = col; g.font = `700 ${size}px Cinzel`; g.textAlign = "center"; g.fillText(txt.split("").join(String.fromCharCode(8202)), x, y); g.restore(); };
  const fs = clamp(cam.s / 5, 26, 46);
  if (cam.s < 600) { L(22.3, 39.6, "GREECE", fs); L(27.4, 38.3, "ASIA MINOR", fs * .7); L(24.9, 38.6, "AEGEAN SEA", fs * .75, .5, "#e8f0f0"); L(24.9, 35.0, "CRETE", fs * .6); }
  if (dark > 0) { g.fillStyle = `rgba(20,24,40,${.6 * dark})`; g.fillRect(0, 0, W, H); }
}
function rpts(cam, R) { return R.map(([a, b]) => pj(cam, a, b)); }
function along(pts, p) { let L = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(p); for (let k = 1; k < pts.length; k++) { if (rem <= seg[k - 1]) { const f = rem / seg[k - 1]; return [lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f), pts[k][0] >= pts[k - 1][0] ? 1 : -1]; } rem -= seg[k - 1]; }
  const n = pts.length - 1; return [pts[n][0], pts[n][1], pts[n][0] >= pts[n - 1][0] ? 1 : -1]; }
function tag(cam, k, a = 1, col = C.label, txt) { const [x, y] = pj(cam, PL[k][0], PL[k][1]); if (x > -50 && x < 900 && y > 380 && y < 1290) cityTag(x, y, txt || PL[k][2], a, cam.s > 600 ? 1 : .85, col); return [x, y]; }
const K = { aeg: { lon: 24.4, lat: 38.4, s: 165 }, north: { lon: 24.6, lat: 39.2, s: 260 }, troyR: { lon: 25.85, lat: 39.75, s: 900 }, troyC: { lon: 26.0, lat: 39.86, s: 1900 }, hisar: { lon: 26.05, lat: 39.75, s: 800 } };

// ---------- Ebene vor Troja (Detailkarte, schematisch) ----------
const TX = 770, TY = 860, TR = 150, GA = Math.PI - .42, BA = Math.PI + .3;
const GATE = [TX + Math.cos(GA) * TR, TY + Math.sin(GA) * TR], BREACH = [TX + Math.cos(BA) * TR, TY + Math.sin(BA) * TR];
const HOUSES = (() => { const r = rnd(21), o = []; for (let i = 0; i < 46; i++) { const a = r() * 7, d = 20 + r() * 112; const x = TX + Math.cos(a) * d, y = TY + Math.sin(a) * d; if (Math.hypot(x - 760, y - 830) < 34) continue; o.push([x, y, 14 + r() * 12, r()]); } return o; })();
const TENTS = []; for (let y = 470; y < 1450; y += 92) TENTS.push([300 + (y % 3) * 6, y]);
const PC = { x: 540, y: 960, z: 1 };
function plain(cam, o = {}) {
  g.save(); g.translate(470, 860); g.scale(cam.z, cam.z); g.translate(-cam.x - DX * .25 / cam.z, -cam.y - DY * .25 / cam.z);
  g.fillStyle = C.land; g.fillRect(-900, -900, 2900, 3700);
  // Hügel
  g.fillStyle = C.land2; for (const [hx, hy, hr] of [[980, 300, 160], [1040, 1400, 200], [900, 1700, 150], [560, 180, 120]]) { g.beginPath(); g.ellipse(hx, hy, hr, hr * .55, 0, 0, 7); g.fill(); }
  // Fluss Skamander
  g.strokeStyle = C.seaHalo; g.lineWidth = 20; g.lineCap = "round"; g.beginPath(); g.moveTo(640, -400); g.bezierCurveTo(520, 300, 560, 700, 470, 1050); g.bezierCurveTo(400, 1300, 330, 1500, 200, 1650); g.stroke();
  g.strokeStyle = C.sea; g.lineWidth = 11; g.stroke();
  // Meer
  const sea = new Path2D(); sea.moveTo(-900, -900); sea.lineTo(230, -900); sea.bezierCurveTo(250, 200, 200, 700, 250, 1000); sea.bezierCurveTo(290, 1350, 200, 1700, 150, 2800); sea.lineTo(-900, 2800); sea.closePath();
  g.fillStyle = "#f1e3bf"; g.strokeStyle = "#f1e3bf"; g.lineWidth = 90; g.stroke(sea);
  g.fillStyle = C.sea; g.fill(sea); g.strokeStyle = C.seaHalo; g.lineWidth = 16; g.stroke(sea); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(sea);
  g.save(); g.clip(sea); g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 3; const r = rnd(5); for (let i = 0; i < 40; i++) { const x = -300 + r() * 520, y = -200 + r() * 2300; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 6, x + 20, y); g.quadraticCurveTo(x + 30, y + 6, x + 40, y); g.stroke(); } g.restore();
  // Griechisches Lager
  const camp = o.camp === undefined ? 1 : o.camp;
  if (camp > 0) for (let i = 0; i < TENTS.length; i++) { const [x, y] = TENTS[i]; g.save(); g.globalAlpha = camp; g.fillStyle = "#efe2c4"; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 22, y + 14); g.lineTo(x, y - 20); g.lineTo(x + 22, y + 14); g.closePath(); g.fill(); g.stroke(); g.restore();
    if (o.burn > 0 && i / TENTS.length < o.burn * 1.3) { fireAt(x, y + 10, .6, o.t || 0, 30 + i); smoke(x, y - 10, .5, o.t || 0, 40 + i, .35); } }
  const ns = o.ships === undefined ? 9 : o.ships; for (let i = 0; i < ns; i++) { const y = 520 + i * 105; ship(200 - (o.away || 0) * (420 + i * 40) + (i % 2) * 14, y, -1, SAIL, 1, (o.t || 0) + i, { wake: (o.away || 0) > 0 }); }
  // Troja
  g.fillStyle = "#d9c393"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.ellipse(TX, TY + 20, 230, 200, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#e7d6ae"; g.beginPath(); g.arc(TX, TY, TR - 6, 0, 7); g.fill();
  for (const [x, y, s, v] of HOUSES) { g.fillStyle = v > .5 ? "#cdb68a" : "#bfa77b"; g.strokeStyle = C.ink; g.lineWidth = 1.5; g.fillRect(x - s / 2, y - s / 2, s, s); g.strokeRect(x - s / 2, y - s / 2, s, s); }
  // Palast + Athena-Tempel
  g.fillStyle = "#c9876a"; g.fillRect(TX - 30, TY - 70, 60, 40); g.strokeRect(TX - 30, TY - 70, 60, 40);
  g.fillStyle = "#efe6cf"; g.fillRect(TX + 40, TY - 40, 46, 30); g.strokeRect(TX + 40, TY - 40, 46, 30); g.fillStyle = C.ink; for (let k = 0; k < 5; k++) g.fillRect(TX + 44 + k * 9, TY - 36, 3, 22);
  // Mauer
  const br = o.breach || 0;
  for (let k = 0; k < 64; k++) { const a0 = k / 64 * Math.PI * 2, a1 = (k + 1) / 64 * Math.PI * 2, am = (a0 + a1) / 2;
    const dg = Math.abs(Math.atan2(Math.sin(am - GA), Math.cos(am - GA))), db = Math.abs(Math.atan2(Math.sin(am - BA), Math.cos(am - BA)));
    if (dg < .07) continue; if (db < .16 * br) continue;
    g.strokeStyle = C.stoneD; g.lineWidth = 24; g.beginPath(); g.arc(TX, TY, TR, a0 - .002, a1 + .002); g.stroke(); g.strokeStyle = C.stone; g.lineWidth = 16; g.stroke(); }
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + .2; const db = Math.abs(Math.atan2(Math.sin(a - BA), Math.cos(a - BA))); if (db < .2 * br) continue; const x = TX + Math.cos(a) * TR, y = TY + Math.sin(a) * TR;
    g.fillStyle = C.stone; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.fillRect(x - 16, y - 16, 32, 32); g.strokeRect(x - 16, y - 16, 32, 32); g.fillStyle = C.stoneD; for (let j = 0; j < 3; j++) g.fillRect(x - 14 + j * 11, y - 22, 7, 7); }
  if (br > 0) { const r2 = rnd(8); g.fillStyle = C.stoneD; for (let j = 0; j < 12 * br; j++) { g.beginPath(); g.arc(BREACH[0] - 30 + r2() * 50, BREACH[1] - 20 + r2() * 40, 4 + r2() * 6, 0, 7); g.fill(); } }
  // Tor
  const go = o.gate || 0; g.save(); g.translate(GATE[0], GATE[1]); g.rotate(GA + Math.PI / 2); g.fillStyle = "#6b4426"; g.strokeStyle = C.ink; g.lineWidth = 2.5;
  g.save(); g.rotate(-go * 1.2); g.fillRect(-20, -5, 20, 10); g.strokeRect(-20, -5, 20, 10); g.restore(); g.save(); g.rotate(go * 1.2); g.fillRect(0, -5, 20, 10); g.strokeRect(0, -5, 20, 10); g.restore(); g.restore();
  if (o.after) o.after();
  // Nacht + Brand
  if (o.night > 0) { g.fillStyle = `rgba(16,20,48,${.62 * o.night})`; g.fillRect(-900, -900, 2900, 3700); }
  if (o.torches > 0) { for (const [x, y, s, v] of HOUSES) if (v > .55) { g.save(); g.globalAlpha = o.torches * (.75 + .25 * Math.sin((o.t || 0) * 9 + x)); g.fillStyle = "#ffcc66"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.restore(); } }
  if (o.fire > 0) { for (let i = 0; i < HOUSES.length; i++) if (i / HOUSES.length < o.fire) { const [x, y] = HOUSES[i]; fireAt(x, y, .55, o.t || 0, 60 + i); if (i % 3 === 0) smoke(x, y - 20, .6, o.t || 0, 80 + i, .4); } }
  if (o.top) o.top();
  g.restore(); }
// Pferd (Seitenansicht, Holzplanken, auf Rollbrett), Fußpunkt = Mitte unten
function horse(x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.strokeStyle = C.ink; g.lineWidth = 4;
  g.fillStyle = "#6b4426"; g.fillRect(-140, -26, 280, 16); g.strokeRect(-140, -26, 280, 16);
  for (const wx of [-110, -40, 40, 110]) { g.fillStyle = "#5a3a20"; g.beginPath(); g.arc(wx, -8, 14, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.stone; g.beginPath(); g.arc(wx, -8, 4, 0, 7); g.fill(); }
  g.fillStyle = "#a0703f"; for (const lx of [-95, -60, 55, 90]) { g.fillRect(lx - 9, -150, 18, 126); g.strokeRect(lx - 9, -150, 18, 126); }
  g.fillStyle = "#b07b45"; g.beginPath(); g.moveTo(-130, -170); g.quadraticCurveTo(-140, -250, -60, -255); g.lineTo(80, -255); g.quadraticCurveTo(130, -250, 125, -175); g.quadraticCurveTo(120, -140, 70, -140); g.lineTo(-90, -140); g.quadraticCurveTo(-128, -140, -130, -170); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#b07b45"; g.beginPath(); g.moveTo(70, -250); g.lineTo(115, -360); g.lineTo(150, -360); g.lineTo(128, -215); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(108, -350); g.lineTo(160, -395); g.lineTo(205, -352); g.lineTo(188, -330); g.lineTo(150, -335); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5a3a20"; g.beginPath(); g.moveTo(112, -362); g.lineTo(78, -255); g.lineTo(92, -252); g.lineTo(126, -360); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(140, -392); g.lineTo(148, -418); g.lineTo(158, -394); g.fill(); g.stroke();
  g.fillStyle = C.ink; g.beginPath(); g.arc(166, -365, 5, 0, 7); g.fill();
  g.strokeStyle = "#5a3a20"; g.lineWidth = 10; g.beginPath(); g.moveTo(-130, -225); g.quadraticCurveTo(-175, -200, -165, -130); g.stroke();
  g.strokeStyle = "rgba(60,35,15,.45)"; g.lineWidth = 2.5; for (let py = -235; py < -150; py += 20) { g.beginPath(); g.moveTo(-122, py); g.lineTo(118, py); g.stroke(); }
  if (o.inside > 0) { g.save(); g.globalAlpha = o.inside; g.fillStyle = "rgba(40,24,10,.82)"; g.beginPath(); g.ellipse(-5, -198, 112, 44, 0, 0, 7); g.fill();
    const n = o.men || 10; for (let j = 0; j < n; j++) { const cx = -88 + (j % 7) * 29, cy = -178 - Math.floor(j / 7) * 34; pawn(cx, cy, .75, o.manCol ? o.manCol(j) : C.red); } g.restore(); }
  if (o.hatch > 0) { g.save(); g.fillStyle = "#2b1a0c"; g.fillRect(-30, -142, 60, 4 + 0 * o.hatch); g.translate(-30, -140); g.rotate(o.hatch * 1.4); g.fillStyle = "#8a5a32"; g.fillRect(0, 0, 60, 8); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(0, 0, 60, 8); g.restore();
    if (o.rope > 0) { g.strokeStyle = "#d8c38f"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -140); g.lineTo(0, -140 + 120 * o.rope); g.stroke(); } }
  if (o.spear) { g.save(); g.translate(-40, -210); g.rotate(-.5); g.strokeStyle = "#5a3a20"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(-150, 0); g.stroke(); g.restore(); }
  g.restore(); }
// Medaillon mit Kopfbedeckung je Figur
function med(x, y, s, a, name, o = {}) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); const k = s * lerp(.4, 1, back(a)); g.scale(k, k);
  g.fillStyle = o.ring || C.gold; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 5; g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.clip(); g.fillStyle = o.bg || "#d8e6e8"; g.fillRect(-80, -80, 160, 160);
  g.fillStyle = o.robe || "#8e5b2e"; g.beginPath(); g.moveTo(-70, 80); g.quadraticCurveTo(-60, 26, 0, 22); g.quadraticCurveTo(60, 26, 70, 80); g.fill();
  if (o.fem) { g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.ellipse(0, 0, 44, 56, 0, 0, 7); g.fill(); }
  g.fillStyle = "#e9c29a"; g.fillRect(-11, 8, 22, 26); g.beginPath(); g.ellipse(0, -12, 32, 38, 0, 0, 7); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
  if (o.beard) { g.fillStyle = o.beard; g.beginPath(); g.moveTo(-30, -6); g.quadraticCurveTo(-28, 34, 0, 36); g.quadraticCurveTo(28, 34, 30, -6); g.quadraticCurveTo(16, 12, 0, 12); g.quadraticCurveTo(-16, 12, -30, -6); g.fill(); }
  const hat = o.hat;
  if (o.fem) { g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.arc(0, -24, 34, Math.PI * .95, Math.PI * 2.05); g.fill(); }
  else if (!hat || hat === "crown") { g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.arc(0, -26, 33, Math.PI, 0); g.fill(); }
  if (hat === "crown") { g.fillStyle = C.gold; g.strokeStyle = "#8a6a1a"; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, -40); g.lineTo(-30, -62); g.lineTo(-15, -50); g.lineTo(0, -68); g.lineTo(15, -50); g.lineTo(30, -62); g.lineTo(30, -40); g.closePath(); g.fill(); g.stroke(); }
  if (hat === "diadem") { g.fillStyle = C.gold; g.fillRect(-30, -44, 60, 8); }
  if (hat === "helm") { g.fillStyle = "#b8873a"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-36, -6); g.lineTo(-36, -34); g.quadraticCurveTo(-30, -66, 0, -68); g.quadraticCurveTo(30, -66, 36, -34); g.lineTo(36, -6); g.lineTo(22, -6); g.lineTo(22, -26); g.lineTo(-22, -26); g.lineTo(-22, -6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = o.crest || C.red; g.beginPath(); g.moveTo(-30, -64); g.quadraticCurveTo(0, -100, 40, -70); g.quadraticCurveTo(10, -78, -30, -64); g.fill(); g.stroke(); }
  if (hat === "phryg") { g.fillStyle = TRO; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, -24); g.quadraticCurveTo(-36, -70, 10, -74); g.quadraticCurveTo(40, -70, 30, -46); g.quadraticCurveTo(38, -30, 34, -24); g.closePath(); g.fill(); g.stroke(); }
  if (hat === "pilos") { g.fillStyle = "#8a5a32"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-36, -30); g.quadraticCurveTo(-30, -84, 0, -92); g.quadraticCurveTo(30, -84, 36, -30); g.closePath(); g.fill(); g.stroke(); }
  if (hat === "veil") { g.fillStyle = "#f2efe6"; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(-44, 40); g.quadraticCurveTo(-48, -60, 0, -62); g.quadraticCurveTo(48, -60, 44, 40); g.lineTo(32, 40); g.quadraticCurveTo(34, -40, 0, -44); g.quadraticCurveTo(-34, -40, -32, 40); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = "#2b1a0c"; g.beginPath(); g.arc(-12, -12, 4.5, 0, 7); g.arc(12, -12, 4.5, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-10.5, -13.5, 1.5, 0, 7); g.arc(13.5, -13.5, 1.5, 0, 7); g.fill();
  g.strokeStyle = "#2b1a0c"; g.lineWidth = 3; g.beginPath(); g.moveTo(-19, -22); g.lineTo(-6, o.fem ? -22 : -20); g.moveTo(19, -22); g.lineTo(6, o.fem ? -22 : -20); g.stroke();
  if (o.fem) { g.strokeStyle = "#a0453a"; g.beginPath(); g.arc(0, 4, 7, .3, Math.PI - .3); g.stroke(); }
  g.restore(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke();
  if (o.cross > 0) { g.save(); g.globalAlpha = clamp(o.cross * 2); g.strokeStyle = C.red; g.lineWidth = 14; g.lineCap = "round"; const c = 60 * eo(o.cross); g.beginPath(); g.moveTo(-c, -c); g.lineTo(c, c); g.moveTo(c, -c); g.lineTo(-c, c); g.stroke(); g.restore(); }
  g.font = "800 26px Montserrat"; const w = g.measureText(name).width + 34; g.fillStyle = o.tagCol || C.redD; rr(-w / 2, 82, w, 44, 10); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 0, 105); g.restore(); }
function serpent(x0, y0, x1, y1, p, t, ph) { if (p <= 0) return; g.save(); g.strokeStyle = "#2e6b3a"; g.lineWidth = 20; g.lineCap = "round"; g.beginPath(); const n = 30;
  for (let i = 0; i <= n * p; i++) { const u = i / n, x = lerp(x0, x1, u) + Math.sin(u * 12 + t * 5 + ph) * 26, y = lerp(y0, y1, u) + Math.cos(u * 9 + t * 4 + ph) * 12; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.strokeStyle = "#5fa05a"; g.lineWidth = 7; g.stroke(); const u = p, hx = lerp(x0, x1, u) + Math.sin(u * 12 + t * 5 + ph) * 26, hy = lerp(y0, y1, u) + Math.cos(u * 9 + t * 4 + ph) * 12;
  g.fillStyle = "#2e6b3a"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.ellipse(hx, hy, 22, 15, Math.atan2(y1 - y0, x1 - x0), 0, 7); g.fill(); g.stroke(); g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(hx + 6, hy - 5, 3.5, 0, 7); g.fill(); g.restore(); }
function person(x, y, s, o = {}) { man(x, y, s, o); if (o.hat === "helm") { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.fillStyle = "#b8873a"; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -66, 15, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = o.crest || C.red; g.beginPath(); g.moveTo(-14, -80); g.quadraticCurveTo(4, -100, 20, -76); g.fill(); g.restore(); } }
function woman(x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.lineWidth = 3; g.strokeStyle = C.ink; g.fillStyle = o.robe || "#f2efe6"; g.beginPath(); g.moveTo(-20, 0); g.lineTo(-11, -50); g.lineTo(11, -50); g.lineTo(20, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.ellipse(-2, -58, 17, 20, 0, 0, 7); g.fill(); g.fillStyle = "#e9c29a"; g.beginPath(); g.arc(2, -62, 13, 0, 7); g.fill(); g.stroke(); g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.arc(0, -66, 14, Math.PI, 0); g.fill();
  if (o.crown) { g.fillStyle = C.gold; g.fillRect(-12, -80, 24, 6); } g.fillStyle = C.ink; g.beginPath(); g.arc(8, -63, 2.2, 0, 7); g.fill(); g.restore(); }
const P = { home: { x: 560, y: 900, z: 1.15 }, gate: { x: 700, y: 880, z: 1.8 }, beach: { x: 480, y: 960, z: 1.6 }, city: { x: 745, y: 880, z: 2.6 }, wide: { x: 520, y: 940, z: 1.0 }, front: { x: 600, y: 930, z: 1.6 }, hook: { x: 700, y: 880, z: 2.3 } };
const HB = [340, 1010]; // Pferd am Strand
const HG = [GATE[0] - 70, GATE[1] + 30]; // Pferd vor dem Tor
const HI = [745, 880]; // Pferd in der Stadt
function siege(t, a = 1) { if (a <= 0) return; for (let j = 0; j < 14; j++) { const ph = (t * .5 + j * .137) % 1; const x = lerp(360, GATE[0] - 40, ez(ph < .7 ? ph / .7 : 1 - (ph - .7) / .3)), y = 760 + (j % 7) * 50 + Math.floor(j / 7) * 18; g.save(); g.globalAlpha = a; pawn(x, y, .75, C.red); g.restore(); }
  for (let j = 0; j < 8; j++) { const x = GATE[0] - 40 - (j % 4) * 22, y = 820 + Math.floor(j / 4) * 70 + (j % 2) * 30; g.save(); g.globalAlpha = a; pawn(x + Math.sin(t * 3 + j) * 6, y, .75, TRO); g.restore(); } }

function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { const h = ramp(t, WT(0, 9) - .1, WT(0, 9) + .25), bn = ramp(t, WT(0, 14) - .1, WT(0, 15));
      let cam = cm(P.hook, P.gate, eo(t / .45)); cam = cm(cam, { x: 470, y: 960, z: 1.6 }, ez(h)); cam = cm(cam, { x: 740, y: 880, z: 1.9 }, ez(bn));
      plain(cam, { t, camp: 1 - bn, ships: bn > .5 ? 0 : 9, fire: bn, night: bn * .6, gate: bn, after: () => { siege(t, 1 - h); if (h > 0) horse(bn > .3 ? HI[0] : lerp(HB[0], HB[0], 0), bn > .3 ? HI[1] : HB[1], .42 * back(h), {}); } });
      const yr = Math.max(1, Math.min(10, Math.round(lerp(1, 10, ez(ramp(t, 0, WT(0, 8)))))));
      if (h < .5) header("YEAR " + yr, 1, 1 + .15 * Math.max(0, 1 - t / .35), 300, 124); else if (bn < .5) header("1 GIFT", 1, 1 + .15 * Math.max(0, 1 - (t - WT(0, 9)) / .3), 300, 124); else header("1 NIGHT", 1, 1 + .15 * Math.max(0, 1 - (t - WT(0, 14)) / .3), 300, 124);
      stamp("GONE", ramp(t, WT(0, 19) - .05, WT(0, 19) + .3) * (1 - ramp(t, WT(0, 20) - .15, WT(0, 20))), 470, 1120, -.1);
      if (t > WT(0, 20) - .1) header("?", 1, 1, 1050, 260 * eo(ramp(t, WT(0, 20) - .1, WT(0, 20) + .2)) + 1);
      return; }
    case 1: { const cam = cm(K.troyR, K.aeg, ez(ramp(lt, 0, 1.2))); regionBase(cam); tag(cam, "troy", 1, C.redD); tag(cam, "sparta", ramp(t, WT(1, 13) - .3, WT(1, 13)));
      const rp = ez(ramp(t, WT(1, 12), BE(1))); if (rp > 0) { const pts = rpts(cam, R_PARIS); dashedPath([...pts].reverse(), 1, "rgba(0,0,0,0)", 1, [1, 1], false); dashedPath(pts, rp, TRO, 7); const [x, y, dd] = along(pts, rp); ship(x, y - 6, dd, TRO, 1, t, { wake: true }); }
      counter("HOMER · VIRGIL", "THE MYTH OF TROY", ramp(lt, .1, .4) * (1 - ramp(t, WT(1, 7) - .3, WT(1, 7))), 470, 1080);
      med(300, 1100, .85, ramp(t, WT(1, 11) - .2, WT(1, 11) + .1), "PARIS", { hat: "phryg", tagCol: TRO, robe: TRO });
      med(640, 1100, .85, ramp(t, WT(1, 13) - .2, WT(1, 13) + .1), "HELEN", { fem: true, hat: "diadem", robe: "#f2efe6", hair: "#c8913b" }); return; }
    case 2: { const cam = cm(K.aeg, { lon: 23.6, lat: 38.6, s: 230 }, ez(ramp(lt, 0, 1.5))); regionBase(cam); tag(cam, "troy", 1, C.redD); tag(cam, "sparta"); tag(cam, "mycenae", ramp(t, WT(2, 4) - .2, WT(2, 4) + .1));
      const ga = ramp(t, WT(2, 5), WT(2, 9)); const [ax, ay] = pj(cam, PL.aulis[0], PL.aulis[1]); if (ga > 0) { tag(cam, "aulis", ga); const n = Math.round(lerp(2, 16, ez(ga))); fleet(ax - 60, ay + 70, n, t, .62, 1); }
      med(300, 620, .8, ramp(t, WT(2, 4) - .2, WT(2, 4) + .1), "AGAMEMNON", { hat: "crown", beard: "#3b2414" });
      counter("1,186", "SHIPS (HOMER)", ramp(t, WT(2, 11) - .1, WT(2, 11) + .3), 470, 1150, C.redD); return; }
    case 3: { const cam = cm({ lon: 23.6, lat: 38.6, s: 230 }, K.north, ez(ramp(lt, 0, 1.2))); regionBase(cam); tag(cam, "aulis"); tag(cam, "troy", 1, C.redD);
      const p = ez(ramp(lt, .1, WT(3, 10) - BS(3))); const pts = rpts(cam, R_FLEET); dashedPath(pts, p, C.red, 7); const [x, y, dd] = along(pts, p); fleet(x, y - 10, 12, t, .6, dd);
      const [tx, ty] = pj(cam, PL.troy[0], PL.troy[1]); if (t > WT(3, 10)) pulse(tx, ty, t);
      counter("TURKEY", "TODAY", ramp(t, WT(3, 14) - .1, WT(3, 15)), 470, 1150, C.redD);
      return; }
    case 4: { const cam = cm(P.home, P.gate, ez(k)); plain(cam, { t, after: () => { for (let j = 0; j < 3; j++) { const fall = ramp(lt, .6 + j * .4, 1 + j * .4); const a = GA - .5 + j * .5, x = TX + Math.cos(a) * (TR + 30), y = TY + Math.sin(a) * (TR + 30);
        g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + fall * 1.1); g.strokeStyle = "#8a5a32"; g.lineWidth = 5; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-8, -70); g.moveTo(8, 0); g.lineTo(8, -70); for (let r = -10; r > -70; r -= 14) { g.moveTo(-8, r); g.lineTo(8, r); } g.stroke(); g.restore(); pawn(x - 20, y + 10, .75, C.red); } } });
      banner("THE PROBLEM", ramp(lt, 0, .35)); stamp("NO WAY IN", ramp(t, WT(4, 6) - .1, WT(4, 6) + .25), 470, 1180, -.08); return; }
    case 5: { const cam = cm(P.gate, P.beach, ez(ramp(lt, 0, 2))); plain(cam, { t, after: () => siege(t, 1) });
      header("YEAR " + Math.max(1, Math.min(9, Math.round(lerp(1, 9, ramp(lt, 0, WT(5, 8) - BS(5)))))), ramp(lt, 0, .3) * (1 - ramp(t, WT(5, 8) - .3, WT(5, 8))), 1, 300, 110);
      med(300, 620, .8, ramp(t, WT(5, 11) - .2, WT(5, 11) + .1), "ACHILLES", { hat: "helm", crest: C.red });
      med(640, 620, .8, ramp(t, WT(5, 13) - .2, WT(5, 14)), "HECTOR", { hat: "helm", crest: TRO, tagCol: TRO, cross: ramp(t, WT(5, 15) - .1, WT(5, 15) + .3) }); return; }
    case 6: { plain(P.beach, { t, after: () => siege(t, 1) }); med(640, 620, .8, 1, "HECTOR", { hat: "helm", crest: TRO, tagCol: TRO, cross: 1 });
      med(300, 620, .8, 1, "ACHILLES", { hat: "helm", crest: C.red, cross: ramp(t, WT(6, 6) - .1, WT(6, 6) + .3) });
      const ap = ez(ramp(t, WT(6, 2), WT(6, 6))); if (ap > 0 && ap < 1) arrowAt(lerp(860, 330, ap), lerp(1000, 640, ap), 1.3); med(640, 1000, .7, ramp(t, WT(6, 3) - .2, WT(6, 4)), "PARIS", { hat: "phryg", tagCol: TRO, robe: TRO }); return; }
    case 7: { const cam = cm(P.beach, P.wide, ez(k)); plain(cam, { t, after: () => { siege(t, 1); const r = rnd(77); for (let j = 0; j < 26 * ramp(t, WT(7, 2), WT(7, 3)); j++) { g.save(); g.translate(380 + r() * 220, 600 + r() * 700); g.rotate(1.4); pawn(0, 0, .7, r() < .55 ? "#b07a70" : "#8f7a96"); g.restore(); } } });
      header("10 YEARS", ramp(lt, 0, .25), 1 + .12 * Math.max(0, 1 - lt / .3), 300, 120); counter("THOUSANDS", "DEAD", ramp(t, WT(7, 2) - .1, WT(7, 2) + .3), 470, 560, C.redD);
      stamp("STILL STANDING", ramp(t, WT(7, 8) - .1, WT(7, 8) + .25), 470, 1180, -.08); return; }
    case 8: { plain(P.wide, { t, night: .25 }); banner("THE TRICK", ramp(t, WT(8, 7) - .2, WT(8, 8)));
      med(470, 1020, 1.25, ramp(lt, 0, .35), "ODYSSEUS", { hat: "pilos", beard: "#3b2414" }); bubble(620, 820, "!", ramp(t, WT(8, 7), WT(8, 9)), 70); return; }
    case 9: { plain(P.beach, { t, after: () => { const b = ez(ramp(t, WT(9, 3), BE(9))); g.save(); g.beginPath(); g.rect(HB[0] - 200, HB[1] - 220 * b - 10, 400, 230 * b + 20); g.clip(); horse(HB[0], HB[1], .42, {}); g.restore();
        if (b < 1) { g.strokeStyle = "#8a5a32"; g.lineWidth = 4; for (const sx of [-80, 80]) { g.beginPath(); g.moveTo(HB[0] + sx, HB[1]); g.lineTo(HB[0] + sx, HB[1] - 190); g.stroke(); } for (let yy = 0; yy < 190; yy += 38) { g.beginPath(); g.moveTo(HB[0] - 80, HB[1] - yy); g.lineTo(HB[0] + 80, HB[1] - yy); g.stroke(); } }
        person(HB[0] + 130, HB[1], 1.1, { tunic: "#c9a26b", beard: true, dir: -1 }); } });
      banner("THE TRICK", 1); med(300, 620, .75, ramp(t, WT(9, 2) - .2, WT(9, 2) + .1), "EPEIUS", { beard: "#5a3a20", robe: "#a08a6a" }); stamp("WOODEN HORSE", ramp(t, WT(9, 6) - .1, WT(9, 6) + .25), 470, 1220, -.08, C.redD); return; }
    case 10: { plain(P.beach, { t, night: .2 }); banner("THE TRICK", 1);
      card(470, 960, 660, 560, ramp(lt, 0, .35), (w, h) => { g.save(); g.translate(0, 230); horse(0, 0, 1.15, { inside: ramp(lt, .2, .8), men: 14 }); g.restore(); cardTxt("INSIDE THE HORSE", -240, 30, C.redD); });
      counter(t < WT(10, 12) - .1 ? "30?" : "50?", "WARRIORS", ramp(t, WT(10, 9) - .1, WT(10, 9) + .3), 470, 1340 - 80, C.redD); return; }
    case 11: { const away = ez(ramp(t, WT(11, 9), BE(11) + 1)); const cam = cm(P.beach, P.wide, ez(k)); plain(cam, { t, camp: 1 - ramp(t, WT(11, 8), BE(11)) * .6, burn: ramp(t, WT(11, 5) - .1, WT(11, 8)), away, after: () => horse(HB[0], HB[1], .42, {}) });
      banner("THE TRICK", 1); stamp("CAMP BURNED", ramp(t, WT(11, 8) - .1, WT(11, 8) + .25), 470, 1180, -.08); return; }
    case 12: { const cam = cm(K.troyR, K.troyC, ez(ramp(lt, 0, 1.2))); regionBase(cam); tag(cam, "troy", 1, C.redD); const p = ez(ramp(lt, .1, WT(12, 6) - BS(12)));
      const pts = rpts(cam, R_HIDE); dashedPath(pts, p, C.red, 7); const [x, y, dd] = along(pts, p); fleet(x - 30, y - 6, 8, t, .55, dd);
      if (t > WT(12, 7) - .3) { const [ix, iy] = tag(cam, "tenedos", ramp(t, WT(12, 7) - .3, WT(12, 8))); pulse(ix, iy - 4, t, C.gold, 90); } stamp("HIDDEN", ramp(t, WT(12, 3) - .1, WT(12, 3) + .25), 470, 560, -.08); return; }
    case 13: { const cam = cm(P.wide, P.beach, ez(ramp(lt, 0, 1.4))); const dawn = 1 - ramp(lt, 0, 1); plain(cam, { t, camp: .4, ships: 0, gate: ramp(t, WT(13, 2), WT(13, 4)), night: dawn * .6, after: () => { horse(HB[0], HB[1], .42, {}); const ex = ramp(t, WT(13, 3), BE(13));
        for (let j = 0; j < 10; j++) { const x = lerp(GATE[0] - 20, 470 + (j % 5) * 26, ez(clamp(ex * 1.4 - j * .05))), y = lerp(GATE[1], 860 + Math.floor(j / 5) * 50 + (j % 2) * 20, ez(clamp(ex * 1.4 - j * .05))); if (ex * 1.4 - j * .05 > 0) pawn(x, y, .8, TRO); } } });
      stamp("EMPTY", ramp(t, WT(13, 7) - .1, WT(13, 7) + .25) * (1 - ramp(t, WT(13, 12) - .2, WT(13, 12))), 470, 1180, -.08);
      if (t > WT(13, 12) - .1) header("?", 1, 1, 560, 200 * eo(ramp(t, WT(13, 12) - .1, WT(13, 12) + .2)) + 1); return; }
    case 14: { plain(P.beach, { t, camp: .4, ships: 0, gate: 1, after: () => { horse(HB[0], HB[1], .42, {}); for (let j = 0; j < 10; j++) pawn(470 + (j % 5) * 26, 860 + Math.floor(j / 5) * 50 + (j % 2) * 20, .8, TRO); } });
      card(470, 1000, 600, 420, ramp(t, WT(14, 5) - .3, WT(14, 5) + .1), (w, h) => { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40);
        person(0, 140, 2.4, { tunic: "#a88a5a", beard: true }); g.strokeStyle = "#d8c38f"; g.lineWidth = 6; g.beginPath(); g.moveTo(-26, 30); g.lineTo(26, 40); g.moveTo(-26, 40); g.lineTo(26, 30); g.stroke();
        for (let j = 0; j < 2; j++) person(j ? 180 : -180, 140, 2, { tunic: TRO, hat: "helm", crest: TRO, dir: j ? -1 : 1 }); cardTxt("SINON", -150, 34, C.redD); });
      bubble(470, 700, "THEY WANTED ME DEAD!", ramp(t, WT(14, 7) - .1, WT(14, 8)), 32); return; }
    case 15: { const cmp = ez(ramp(t, WT(15, 9) - .2, WT(15, 11))); const cam = cm(P.beach, P.front, ez(ramp(lt, 0, 1)));
      plain(cam, { t, camp: .4, ships: 0, gate: 0, after: () => { const hx = lerp(HB[0], GATE[0] - 90, cmp), hy = lerp(HB[1], GATE[1] + 40, cmp); horse(hx, hy, lerp(.42, .62, cmp), {}); } });
      bubble(470, 640, "A GIFT FOR ATHENA", ramp(t, WT(15, 6) - .2, WT(15, 8)) * (1 - ramp(t, WT(15, 9), WT(15, 10))), 34);
      stamp("TOO BIG FOR THE GATE", ramp(t, WT(15, 15) - .1, WT(15, 15) + .25), 470, 1190, -.06, C.redD, 52); return; }
    case 16: { plain({ x: 470, y: 960, z: 1.6 }, { t, camp: .4, ships: 0, after: () => horse(GATE[0] - 90, GATE[1] + 40, .62, {}) });
      card(470, 980, 640, 500, ramp(lt, 0, .35), (w, h) => { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); person(-150, 190, 2.8, { tunic: "#f2efe6", beard: "#8a8a8a", cloak: true });
        g.save(); g.globalAlpha = ramp(t, WT(16, 6) - .2, WT(16, 7)); g.font = "900 34px Cinzel"; g.fillStyle = C.ink; g.textAlign = "center"; g.fillText("\u201CI FEAR THE GREEKS,", 110, -110); g.fillText("EVEN BEARING", 110, -60); g.fillStyle = C.redD; g.fillText("GIFTS.\u201D", 110, -10);
        g.font = "700 22px Montserrat"; g.fillStyle = C.label; g.fillText("VIRGIL, AENEID 2", 110, 40); g.restore(); cardTxt("LAOCO\u00D6N, PRIEST", 210, 30, C.redD); });
      return; }
    case 17: { const sp = ez(ramp(t, WT(17, 1), WT(17, 5))), sr = ramp(t, WT(17, 8), WT(17, 14)), kill = ramp(t, WT(17, 16), WT(17, 20));
      plain({ x: 470, y: 960, z: 1.6 }, { t, camp: .4, ships: 0, after: () => horse(GATE[0] - 90, GATE[1] + 40, .62, { spear: sp >= 1 }) });
      card(470, 980, 660, 540, 1, (w, h) => { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); g.fillStyle = C.sea; g.fillRect(-w / 2 + 20, 120, w - 40, h / 2 - 140);
        g.save(); g.translate(-150, 120); g.rotate(kill * 1.3); person(0, 0, 2.6, { tunic: "#f2efe6", beard: "#8a8a8a", cloak: true }); g.restore();
        for (let j = 0; j < 2; j++) { g.save(); g.translate(-40 + j * 60, 120); g.rotate(kill * 1.2); person(0, 0, 1.6, { tunic: "#e8dcc4" }); g.restore(); }
        if (sp > 0 && sp < 1) { g.save(); g.translate(lerp(-100, 240, sp), lerp(-60, -160, sp)); g.rotate(-.3); g.strokeStyle = "#5a3a20"; g.lineWidth = 7; g.beginPath(); g.moveTo(-70, 0); g.lineTo(40, 0); g.stroke(); g.restore(); }
        g.save(); g.translate(230, 110); horse(0, 0, .55, { spear: sp >= 1 }); g.restore();
        serpent(300, 260, -120, 40, sr, t, 0); serpent(260, 280, -40, 70, sr * .95, t, 2); });
      counter("2", "SEA SERPENTS", ramp(t, WT(17, 8) - .1, WT(17, 8) + .3), 470, 580, "#2e6b3a"); flash(t, WT(17, 6) - .05); return; }
    case 18: { plain({ x: 470, y: 960, z: 1.6 }, { t, camp: .4, ships: 0, after: () => { horse(GATE[0] - 90, GATE[1] + 40, .62, { spear: true }); for (let j = 0; j < 8; j++) { const x = GATE[0] - 40 + (j % 4) * 24, y = GATE[1] + 10 + Math.floor(j / 4) * 34; pawn(x, y, .7, TRO); }
        g.strokeStyle = "#d8c38f"; g.lineWidth = 4; for (let j = 0; j < 2; j++) { g.beginPath(); g.moveTo(GATE[0] - 40, GATE[1] + 10 + j * 34); g.lineTo(GATE[0] + 40, GATE[1] + 10 + j * 34); g.stroke(); } } });
      stamp("A SIGN", ramp(t, WT(18, 6) - .1, WT(18, 6) + .25), 470, 1160, -.08, C.purpleD); counter("THE GODS", "WANT IT INSIDE", ramp(t, WT(18, 8) - .1, WT(18, 8) + .3), 470, 560, C.purpleD); return; }
    case 19: { const pull = ez(ramp(t, WT(19, 7), BE(19) + .3)); const cam = cm(P.front, { x: 700, y: 860, z: 1.9 }, ez(k)); const sx = GATE[0] - 90, sy = GATE[1] + 40;
      plain(cam, { t, camp: .4, ships: 0, breach: ez(ramp(t, WT(19, 2) - .1, WT(19, 6))), after: () => { const hx = lerp(sx, BREACH[0], pull), hy = lerp(sy, BREACH[1] + 30, pull); horse(hx, hy, lerp(.62, .5, pull), { spear: true }); for (let j = 0; j < 6; j++) pawn(hx + 70 + (j % 3) * 22, hy - 20 + Math.floor(j / 3) * 30, .7, TRO); } });
      flash(t, WT(19, 2)); stamp("WALL TORN OPEN", ramp(t, WT(19, 3) - .1, WT(19, 3) + .25), 470, 1220, -.06, C.redD, 56); return; }
    case 20: { plain({ x: 720, y: 860, z: 2.2 }, { t, camp: .4, ships: 0, breach: 1, night: ramp(lt, 0, d) * .3, after: () => horse(HI[0], HI[1], .5, { spear: true }) });
      card(470, 1000, 560, 460, ramp(lt, 0, .35), (w, h) => { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); woman(-120, 170, 3, { robe: TRO, crown: true });
        for (let j = 0; j < 3; j++) { g.save(); g.globalAlpha = .9; person(110 + j * 60, 170, 1.6, { tunic: "#8f7a96", dir: -1 }); g.restore(); } cardTxt("CASSANDRA", -170, 32, C.purpleD); });
      bubble(470, 640, "IT'S A TRAP!", ramp(t, WT(20, 2) - .1, WT(20, 3)) * (1 - ramp(t, WT(20, 7), WT(20, 8))), 40);
      stamp("NOBODY LISTENS", ramp(t, WT(20, 8) - .1, WT(20, 8) + .25), 470, 1290, -.06, C.redD, 54); return; }
    case 21: { const ang = lt * .9; plain({ x: 745, y: 870, z: 3 }, { t, camp: .4, ships: 0, breach: 1, night: .8, torches: .8, top: () => { horse(HI[0], HI[1], .5, { spear: true }); woman(HI[0] + Math.cos(ang) * 90, HI[1] + 18 + Math.sin(ang) * 20, .9, { robe: "#f2efe6", hair: "#c8913b", crown: true, dir: Math.sin(ang) > 0 ? -1 : 1 }); } });
      med(300, 1080, .75, ramp(lt, 0, .3), "HELEN", { fem: true, hat: "diadem", robe: "#f2efe6", hair: "#c8913b" });
      bubble(560, 560, "\u2026HUSBAND?", ramp(t, WT(21, 13) - .2, WT(21, 13) + .2), 36); header("NIGHT", ramp(lt, 0, .3), 1, 300, 96); return; }
    case 22: { plain({ x: 745, y: 870, z: 3 }, { t, camp: .4, ships: 0, breach: 1, night: .8, torches: .8 }); header("NIGHT", 1, 1, 300, 96);
      card(470, 960, 660, 560, 1, (w, h) => { g.save(); g.translate(0, 230); horse(0, 0, 1.15, { inside: 1, men: 14, manCol: (j) => j === 3 ? (t > WT(22, 0) && t < WT(22, 4) ? "#e67e22" : C.red) : C.red }); g.restore();
        if (t > WT(22, 4) - .1) { g.save(); g.translate(-30, -40); g.fillStyle = "#e9c29a"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 22, 12, -.3, 0, 7); g.fill(); g.stroke(); g.restore(); }
        cardTxt(t < WT(22, 3) ? "ANTICLUS" : "ODYSSEUS", -240, 30, C.redD); });
      stamp("SILENCE", ramp(t, WT(22, 4) - .1, WT(22, 4) + .25), 470, 1220, -.08); return; }
    case 23: { const sl = ramp(t, WT(23, 3), WT(23, 5)); plain(cm({ x: 745, y: 870, z: 3 }, { x: 735, y: 880, z: 2.2 }, ez(k)), { t, camp: .4, ships: 0, breach: 1, night: lerp(.5, 1, sl), torches: 1 - sl, after: () => horse(HI[0], HI[1], .5, { spear: true }) });
      if (sl > 0) { g.save(); g.globalAlpha = sl; g.font = "900 70px Cinzel"; g.fillStyle = "#fff"; g.textAlign = "center"; for (let j = 0; j < 3; j++) g.fillText("Z", 560 + j * 50, 640 - j * 50 - Math.sin(t * 2 + j) * 10); g.restore(); }
      header(sl > .5 ? "MIDNIGHT" : "FEAST", 1, 1, 300, 96); return; }
    case 24: { const hp = ez(ramp(t, WT(24, 4) - .2, WT(24, 5))), cl = ramp(t, WT(24, 6), WT(24, 10)), go = ez(ramp(t, WT(24, 11), WT(24, 13)));
      const cam = cm({ x: 745, y: 880, z: 3.2 }, { x: 690, y: 880, z: 2.2 }, ez(ramp(t, WT(24, 9), BE(24))));
      plain(cam, { t, camp: .4, ships: 0, breach: 1, night: 1, gate: go, after: () => { horse(HI[0], HI[1], .5, { spear: true, hatch: hp, rope: ramp(t, WT(24, 5), WT(24, 6)) });
        for (let j = 0; j < 9; j++) { const f = clamp(cl * 1.5 - j * .06); if (f <= 0) continue; const x = lerp(HI[0], lerp(HI[0] - 40, GATE[0] + 10, go), f) + (j % 3) * 14, y = lerp(HI[1] - 70, HI[1] + 10 + Math.floor(j / 3) * 16, f); pawn(x, y, .55, C.red); } } });
      banner("NIGHT ATTACK", ramp(lt, 0, .35)); stamp("GATES OPEN", ramp(t, WT(24, 12) - .1, WT(24, 12) + .25), 470, 1220, -.08); return; }
    case 25: { const cam = cm(K.troyC, K.troyR, ez(ramp(lt, 0, 1.2))); regionBase(cam, .75); tag(cam, "troy", 1, C.redD); tag(cam, "tenedos");
      const [tx, ty] = pj(cam, PL.troy[0], PL.troy[1]); if (t > WT(25, 3) - .2) { fireAt(tx, ty - 30, 1.3 * ramp(t, WT(25, 3) - .2, WT(25, 4)), t, 7); pulse(tx, ty - 30, t, "#ffcc66", 70); }
      const p = ez(ramp(t, WT(25, 6), BE(25))); const pts = rpts(cam, R_BACK); dashedPath(pts, p, C.red, 7); const [x, y, dd] = along(pts, p); fleet(x - 30, y - 6, 8, t, .55, dd);
      counter("FIRE", "THE SIGNAL", ramp(t, WT(25, 3) - .1, WT(25, 3) + .3), 470, 1150, "#c0392b"); return; }
    case 26: { const cam = cm({ x: 690, y: 880, z: 2.2 }, P.home, ez(ramp(lt, 0, 2))); const day = ramp(lt, 0, 1);
      plain(cam, { t, camp: 0, ships: 9, breach: 1, gate: 1, night: 1 - day * .7, fire: ramp(lt, 0, 1.2), after: () => { for (let j = 0; j < 20; j++) { const r = rnd(200 + j); pawn(TX - 100 + r() * 200, TY - 100 + r() * 200, .55, C.red); } } });
      header("BURNING", ramp(lt, 0, .3) * (1 - ramp(t, WT(26, 9) - .3, WT(26, 9))), 1, 300, 110);
      med(470, 600, .8, ramp(t, WT(26, 6) - .2, WT(26, 6) + .1) * (1 - ramp(t, WT(26, 9) - .3, WT(26, 9))), "PRIAM", { hat: "crown", beard: "#bdbdbd", hair: "#bdbdbd", robe: TRO, tagCol: TRO, cross: ramp(t, WT(26, 8) - .1, WT(26, 8) + .3) });
      if (t > WT(26, 9) - .3) header("10 YEARS · 1 NIGHT", ramp(t, WT(26, 9) - .3, WT(26, 9)), 1, 300, 70);
      stamp("TROY FALLS", ramp(t, WT(26, 15) - .1, WT(26, 15) + .25), 470, 1200, -.08); return; }
    case 27: { const cam = cm(K.troyR, K.aeg, ez(ramp(lt, 0, 1.5))); regionBase(cam); tag(cam, "troy", 1, C.redD);
      header("CENTURIES LATER", ramp(lt, 0, .4), 1, 300, 76); counter("MYTH?", "JUST A STORY?", ramp(t, WT(27, 6) - .2, WT(27, 8)), 470, 1100, C.redD); return; }
    case 28: { const cam = cm(K.aeg, K.hisar, ez(ramp(lt, 0, 1.5))); regionBase(cam); tag(cam, "hisarlik", ramp(t, WT(28, 11) - .3, WT(28, 11)), C.redD);
      counter("1870s", "SCHLIEMANN DIGS", ramp(t, WT(28, 3) - .1, WT(28, 3) + .3), 470, 560);
      card(470, 1060, 520, 300, ramp(t, WT(28, 6) - .2, WT(28, 6) + .2), (w, h) => { g.fillStyle = "#b9d3d8"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); g.fillStyle = "#c9a26b"; g.beginPath(); g.moveTo(-w / 2 + 20, 120); g.quadraticCurveTo(0, -80, w / 2 - 20, 120); g.closePath(); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
        const dg = ez(ramp(t, WT(28, 6), WT(28, 11))); g.fillStyle = "#7a5230"; g.beginPath(); g.moveTo(-40, -2 - 0); g.lineTo(40, -2); g.lineTo(30, -2 + 110 * dg); g.lineTo(-30, -2 + 110 * dg); g.closePath(); g.fill(); g.stroke(); person(-90, 30, 1.3, { tunic: "#3b3b3b", beard: true }); });
      return; }
    case 29: { const cam = K.hisar; regionBase(cam); tag(cam, "hisarlik", 1, C.redD);
      card(470, 980, 620, 600, ramp(lt, 0, .35), (w, h) => { const L = ["TROY IX", "TROY VIII", "TROY VIIa", "TROY VI", "TROY V", "TROY IV", "TROY III", "TROY II", "TROY I"]; const hl = ramp(t, WT(29, 10) - .2, WT(29, 12));
        for (let j = 0; j < 9; j++) { const y = -h / 2 + 40 + j * 56; const burnt = j === 2; g.fillStyle = burnt ? mix("#c9a26b", "#4a2a1a", hl) : (j % 2 ? "#c9a26b" : "#b8935a"); g.fillRect(-w / 2 + 30, y, w - 60, 50); g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(-w / 2 + 30, y, w - 60, 50);
          g.font = "800 24px Montserrat"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = burnt && hl > .5 ? "#fff" : C.ink; g.fillText(L[j], -w / 2 + 50, y + 26); if (burnt && hl > 0) { g.save(); g.translate(150, y + 40); fireAt(0, 0, .5 * hl, t, 3); fireAt(90, 0, .5 * hl, t, 4); g.restore(); } } });
      stamp("REAL CITY", ramp(t, WT(29, 3) - .1, WT(29, 3) + .25) * (1 - ramp(t, WT(29, 10) - .3, WT(29, 10))), 470, 560, -.08, "#2e7d32");
      counter("c. 1180 BC", "DESTROYED BY FIRE", ramp(t, WT(29, 14) - .1, WT(29, 14) + .3), 470, 560, C.redD); return; }
    case 30: { const bk = ez(ramp(lt, d - 1.5, d - .1)); if (bk < .5) { plain(cm({ x: 400, y: 980, z: 1.9 }, { x: 390, y: 980, z: 2.1 }, ez(k)), { t, camp: 0, ships: 0, after: () => horse(HB[0], HB[1], .42, {}) });
        if (t < WT(30, 8)) header("?", ramp(t, WT(30, 4) - .1, WT(30, 4) + .2), 1, 560, 220); stamp("TROJAN", ramp(t, WT(30, 20) - .1, WT(30, 20) + .25), 470, 1180, -.08, C.redD, 90);
        counter("HIDDEN ENEMY", "INSIDE A GIFT", ramp(t, WT(30, 10) - .1, WT(30, 10) + .3) * (1 - ramp(t, WT(30, 20) - .2, WT(30, 20))), 470, 600, C.ink); }
      else { plain(P.hook, { t, after: () => siege(t, 1) }); header("YEAR 1", 1, 1, 300, 124); }
      return; }
  } }

window.__S = { cv, dur: TM[TM.length - 1].end, frame(t) {
  let i = 0; while (i < TM.length - 1 && t >= BS(i + 1)) i++;
  DX = 60 * Math.sin(t * .6); DY = 40 * Math.sin(t * .45);
  g.save();
  const lt = t - BS(i); const pk = i === 0 ? Math.max(0, 1 - t / .4) * .12 : Math.max(0, 1 - lt / .25) * .035; g.translate(W / 2, H / 2); g.scale(1 + pk, 1 + pk);
  if (i === 0 && t < .45) g.translate(Math.sin(t * 90) * 14 * (1 - t / .45), Math.cos(t * 77) * 10 * (1 - t / .45)); g.translate(-W / 2, -H / 2);
  shot(i, t); g.restore();
  if (i === 0) { flash(t, .05); }
  g.drawImage(paper, 0, 0); captions(t); } };
})();
