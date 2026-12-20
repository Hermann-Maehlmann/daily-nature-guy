// Cannae 216 v. Chr. im Kartenformat, 20.12.2026. Helfer aus Vorlage trojan-horse/odyssey.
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
const SAIL = C.red, TRO = C.purple;
const COSO = Math.cos(39 * Math.PI / 180);
let DX = 0, DY = 0;
function pj(cam, lon, lat) { return [470 + DX + (lon - cam.lon) * COSO * cam.s, 860 + DY - (lat - cam.lat) * cam.s]; }
function cm(a, b, k) { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key], k); return o; }
function rpts(cam, R) { return R.map(([a, b]) => pj(cam, a, b)); }
function along(pts, p) { let L = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(p); for (let k = 1; k < pts.length; k++) { if (rem <= seg[k - 1]) { const f = rem / seg[k - 1]; return [lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f), pts[k][0] >= pts[k - 1][0] ? 1 : -1]; } rem -= seg[k - 1]; }
  const n = pts.length - 1; return [pts[n][0], pts[n][1], pts[n][0] >= pts[n - 1][0] ? 1 : -1]; }
function tag(cam, k, a = 1, col = C.label, txt) { const [x, y] = pj(cam, PL[k][0], PL[k][1]); if (x > -50 && x < 900 && y > 380 && y < 1290) cityTag(x, y, txt || PL[k][2], a, cam.s > 600 ? 1 : .85, col); return [x, y]; }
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
function person(x, y, s, o = {}) { man(x, y, s, o); if (o.hat === "helm") { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.fillStyle = "#b8873a"; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -66, 15, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = o.crest || C.red; g.beginPath(); g.moveTo(-14, -80); g.quadraticCurveTo(4, -100, 20, -76); g.fill(); g.restore(); } }
function woman(x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.lineWidth = 3; g.strokeStyle = C.ink; g.fillStyle = o.robe || "#f2efe6"; g.beginPath(); g.moveTo(-20, 0); g.lineTo(-11, -50); g.lineTo(11, -50); g.lineTo(20, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.ellipse(-2, -58, 17, 20, 0, 0, 7); g.fill(); g.fillStyle = "#e9c29a"; g.beginPath(); g.arc(2, -62, 13, 0, 7); g.fill(); g.stroke(); g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.arc(0, -66, 14, Math.PI, 0); g.fill();
  if (o.crown) { g.fillStyle = C.gold; g.fillRect(-12, -80, 24, 6); } g.fillStyle = C.ink; g.beginPath(); g.arc(8, -63, 2.2, 0, 7); g.fill(); g.restore(); }

// ================= CANNAE 216 v. Chr. (Polybios 3.107-117; Livius 22.44-51) =================
const PL = { rome: [12.48, 41.9, "ROME"], cannae: [16.13, 41.31, "CANNAE"], trebia: [9.6, 45.05, "TREBIA 218 BC"], tras: [12.1, 43.15, "TRASIMENE 217 BC"], carthage: [10.32, 36.85, "CARTHAGE"], zama: [9.3, 36.25, "ZAMA 202 BC"] };
const R_HAN = [[5.6, 44.2], [6.6, 45.0], [7.5, 45.1], [8.6, 45.1], [9.6, 45.0], [10.8, 44.3], [11.6, 43.6], [12.1, 43.2], [13.2, 42.6], [14.4, 42.0], [15.3, 41.6], [16.1, 41.32]];
const R_ROM = [[12.48, 41.9], [13.4, 41.55], [14.4, 41.3], [15.3, 41.2], [16.05, 41.28]];
const R_MARCH = [[16.13, 41.31], [15.2, 41.3], [14.2, 41.5], [13.2, 41.75], [12.55, 41.88]];
function regionBase(cam, dark = 0) {
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; const r = rnd(3);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); }
  const path = new Path2D();
  for (const ring of EMED) { ring.forEach(([lo, la], k) => { const [x, y] = pj(cam, lo, la); k ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22; g.lineJoin = "round"; g.stroke(path); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 8; g.stroke(path);
  g.fillStyle = C.land; g.fill(path); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(path); g.restore();
  // Alpen
  if (cam.s < 300) { g.save(); g.fillStyle = "#cbb68e"; g.strokeStyle = C.ink; g.lineWidth = 2; for (let j = 0; j < 9; j++) { const [x, y] = pj(cam, 6.6 + j * .75, 45.4 + Math.sin(j * 1.7) * .35 + (j > 5 ? .5 : 0)); const s = clamp(cam.s / 8, 8, 26); g.beginPath(); g.moveTo(x - s, y + s * .6); g.lineTo(x, y - s); g.lineTo(x + s, y + s * .6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x - s * .35, y - s * .3); g.lineTo(x, y - s); g.lineTo(x + s * .35, y - s * .3); g.closePath(); g.fill(); g.fillStyle = "#cbb68e"; } g.restore(); }
  const L = (lon, lat, txt, size, a = .55, col = C.ink) => { const [x, y] = pj(cam, lon, lat); if (x < -200 || x > W + 200 || y < -100 || y > H + 100) return; g.save(); g.globalAlpha = a; g.fillStyle = col; g.font = `700 ${size}px Cinzel`; g.textAlign = "center"; g.fillText(txt.split("").join(String.fromCharCode(8202)), x, y); g.restore(); };
  const fs = clamp(cam.s / 4, 24, 44);
  if (cam.s < 300) { L(12.9, 42.9, "ITALY", fs); L(8.2, 46.3, "ALPS", fs * .7); L(9.8, 34.8, "AFRICA", fs * .8); L(10.3, 39.5, "MEDITERRANEAN", fs * .6, .5, "#e8f0f0"); }
  else { L(15.6, 41.85, "APULIA", fs * .8); L(16.9, 41.85, "ADRIATIC", fs * .6, .5, "#e8f0f0"); }
  if (dark > 0) { g.fillStyle = `rgba(20,24,40,${.6 * dark})`; g.fillRect(0, 0, W, H); }
}
const K = { italy: { lon: 12.0, lat: 41.6, s: 92 }, north: { lon: 9.6, lat: 43.6, s: 150 }, apulia: { lon: 15.6, lat: 41.4, s: 520 }, africa: { lon: 11.2, lat: 39.0, s: 78 } };
const ROM = C.red, CAR = C.purple, AFR = "#4b2a66", GAUL = "#9b6bb0";

// ---------- Schlachtfeld (Draufsicht, Norden oben; Römer oben, Blick nach Süden) ----------
// Zustand: adv (Römer rücken vor), bend (Halbmond 0 vorgewölbt -> 1 eingedellt), turn (Afrikaner schwenken ein), cav (0..4: Reiter), sq (Ring zieht zu), deep (Römer tief gestaffelt)
function cavIcon(x, y, s, col, dir = 1) { g.save(); g.translate(x, y); g.scale(s * dir, s); g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, 8); g.lineTo(-10, -6); g.lineTo(6, -8); g.lineTo(14, -18); g.lineTo(18, -12); g.lineTo(12, 2); g.lineTo(12, 10); g.lineTo(6, 10); g.lineTo(4, 2); g.lineTo(-6, 2); g.lineTo(-8, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); }
function cavUnit(x, y, col, a = 1, dir = 1, n = 9, sp = 26) { if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a); for (let j = 0; j < n; j++) cavIcon(x + ((j % 3) - 1) * sp, y + (Math.floor(j / 3) - 1) * sp * .8, 1.05, col, dir); g.restore(); }
function sq(x, y, s, col) { g.fillStyle = col; g.fillRect(x - s / 2, y - s / 2, s, s); g.strokeStyle = C.ink; g.lineWidth = 1.6; g.strokeRect(x - s / 2, y - s / 2, s, s); }
function tagS(x, y, txt, a = 1, col = C.label) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); g.font = "800 24px Montserrat"; const w = g.measureText(txt).width + 22; g.fillStyle = col; rr(x - w / 2, y - 18, w, 36, 8); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x, y + 1); g.restore(); }
function field(cam, S, t) { const adv = S.adv || 0, bend = S.bend || 0, turn = S.turn || 0, cav = S.cav || 0, sqz = S.sq || 0, deep = S.deep || 0;
  g.save(); g.translate(470, 860); g.scale(cam.z, cam.z); g.translate(-cam.x - DX * .2 / cam.z, -cam.y - DY * .2 / cam.z);
  g.fillStyle = C.land; g.fillRect(-1200, -1200, 3500, 4300);
  g.fillStyle = C.land2; for (const [hx, hy, hr] of [[860, 300, 140], [120, 1500, 160], [860, 1500, 130], [500, 150, 110]]) { g.beginPath(); g.ellipse(hx, hy, hr, hr * .5, 0, 0, 7); g.fill(); }
  // Fluss Aufidus (links, rechte Flanke der Römer)
  g.strokeStyle = C.seaHalo; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.moveTo(40, -600); g.bezierCurveTo(130, 200, 40, 700, 110, 1200); g.bezierCurveTo(160, 1600, 60, 2000, 90, 2600); g.stroke(); g.strokeStyle = C.sea; g.lineWidth = 20; g.stroke();
  // Römische Infanterie (Raster), tief gestaffelt
  const cols = Math.round(lerp(16, 12, deep)), rows = Math.round(lerp(6, 10, deep)), sz = 22, gap = 5;
  const loss = sqz; const x0 = 470 - (cols * (sz + gap)) / 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const u = (c + .5) / cols - .5; const front = r === rows - 1;
    const bendIn = Math.max(0, bend * (1 - (2 * u) * (2 * u))) * 120 * adv; const squeezeX = -u * 90 * sqz, squeezeY = (r - rows / 2) * -4 * sqz;
    const x = x0 + c * (sz + gap) + (sz + gap) / 2 + squeezeX + Math.sin(t * 3 + r + c) * 1.2 * adv, y = 560 - (rows - r) * (sz + gap) + adv * 170 + bendIn + squeezeY;
    sq(x, y, sz, ((r * 7 + c * 3) % 10) / 10 < loss * .85 ? "#9b7f78" : ROM); }
  // Römische Reiter (am Fluss) und Bundesgenossen-Reiter (rechts)
  const k1 = clamp(cav), k3 = clamp(cav - 2), k4 = clamp(cav - 3);
  cavUnit(220, 520 + adv * 60, ROM, 1 - ramp(k1, .5, 1), -1);
  cavUnit(730, 520 + adv * 60, "#c96f5f", 1 - ramp(k3, .3, 1), -1);
  // Karthago: Halbmond (Gallier + Iberer), Afrikaner, Reiter
  for (let j = 0; j < 15; j++) { const u = (j / 14) * 2 - 1, x = 470 + u * 190; const bulge = (1 - u * u) * lerp(-90, 110, bend) * (S.bulge === undefined ? 1 : S.bulge);
    for (let r = 0; r < 2; r++) sq(x, 760 + adv * 40 + bulge + r * 26 + sqz * 0, 22, j % 2 ? GAUL : "#b58bc6"); }
  for (const sd of [-1, 1]) { const ax = 470 + sd * lerp(250, 230, turn) + sd * sqz * -30, ay = lerp(840, 700, turn) + adv * 20; g.save(); g.translate(ax, ay); g.rotate(sd * -turn * Math.PI / 2 * .9);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) sq((c - 1.5) * 26, (r - 1.5) * 26, 22, AFR); g.restore(); if (S.afrTag) tagS(ax, ay + 80, "AFRICANS", S.afrTag, AFR); }
  // Hasdrubals schwere Reiter: Phase 0-1 Fluss-Flanke, 1-2 hinten herum, 2-3 Bundesgenossen-Reiter, 3-4 römischer Rücken
  let hx, hy; if (cav <= 1) { hx = 220; hy = lerp(900, 600, ez(k1)); } else if (cav <= 2) { const p = ez(cav - 1); hx = lerp(220, 730, p); hy = 600 - Math.sin(p * Math.PI) * 330; } else if (cav <= 3) { hx = 730; hy = lerp(380, 520, ez(k3)); } else { hx = lerp(730, 470, ez(k4)); hy = lerp(420, 230 + adv * 170 - 20, ez(k4)); }
  if (cav > 1 && cav < 3.2) { g.save(); g.globalAlpha = .7; dashedPath([[220, 600], [300, 330], [470, 260], [640, 330], [730, 520]], clamp((cav - 1) / 1.2), CAR, 6); g.restore(); }
  cavUnit(hx, hy, CAR, 1, cav > 1 && cav < 2 ? 1 : 1);
  cavUnit(730 + (cav > 2 ? 0 : 0), lerp(900, 640, k3), "#a07ab8", 1);
  if (S.ring > 0) { g.save(); g.strokeStyle = C.redD; g.lineWidth = 10; g.setLineDash([22, 14]); g.globalAlpha = clamp(S.ring); g.beginPath(); g.ellipse(470, 560 + adv * 120, lerp(330, 260, sqz), lerp(240, 190, sqz), 0, 0, Math.PI * 2 * eo(S.ring)); g.stroke(); g.restore(); }
  if (S.after) S.after();
  g.restore(); }
const F = { hook: { x: 470, y: 640, z: 1.5 }, home: { x: 470, y: 640, z: 1.15 }, wide: { x: 470, y: 620, z: 1.0 }, center: { x: 470, y: 700, z: 1.7 }, left: { x: 330, y: 650, z: 1.6 }, rear: { x: 470, y: 520, z: 1.5 } };

function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { const tl = ez(ramp(t, WT(0, 6) - .2, WT(0, 7) + .3)); const cam = cm(cm({ x: 470, y: 620, z: 2.1 }, F.hook, eo(t / .45)), F.home, tl);
      field(cam, { adv: lerp(ramp(t, 0, 4) * .5, 1, tl), bend: tl, turn: tl, cav: lerp(0, 4, tl), sq: tl * .6, deep: 1, ring: ramp(t, WT(0, 7), WT(0, 7) + .5) }, t);
      if (tl < .5) header("86,000", 1, 1 + .15 * Math.max(0, 1 - t / .35), 300, 124); else header("SUNSET", 1, 1 + .15 * Math.max(0, 1 - (t - WT(0, 7)) / .3), 300, 124);
      if (tl < .5) banner("ROMAN ARMY", 1, 420); else stamp("SURROUNDED", ramp(t, WT(0, 11) - .05, WT(0, 11) + .3) * (1 - ramp(t, WT(0, 12) - .2, WT(0, 12))), 470, 1120, -.08, C.redD, 66);
      if (t > WT(0, 12) - .1) header("?", 1, 1, 1080, 240 * eo(ramp(t, WT(0, 12) - .1, WT(0, 12) + .2)) + 1); return; }
    case 1: { const cam = cm(K.north, K.italy, ez(ramp(lt, .5, d))); regionBase(cam); const p = ez(ramp(lt, 0, d - .2)); const pts = rpts(cam, R_HAN); dashedPath(pts, p, CAR, 7); const [x, y, dd] = along(pts, p); cavIcon(x, y - 10, 1.6, CAR, dd);
      tag(cam, "rome", 1, C.redD); tag(cam, "trebia", ramp(t, WT(1, 12) - .3, WT(1, 12)), ROM); tag(cam, "tras", ramp(t, WT(1, 12), BE(1)), ROM);
      header("216 BC", ramp(lt, 0, .3), 1, 300, 110); med(300, 1120, .8, ramp(t, WT(1, 2) - .2, WT(1, 2) + .1), "HANNIBAL", { hat: "helm", crest: CAR, beard: "#2b1a0c", tagCol: CAR, robe: CAR }); return; }
    case 2: { const cam = cm(K.italy, { lon: 13.8, lat: 41.6, s: 170 }, ez(ramp(lt, 0, d))); regionBase(cam); tag(cam, "rome", 1, C.redD); tag(cam, "trebia", 1, ROM); tag(cam, "tras", 1, ROM);
      const [rx, ry] = pj(cam, PL.rome[0], PL.rome[1]); const n = Math.round(lerp(1, 8, ez(ramp(t, WT(2, 5) - .3, WT(2, 8))))); for (let j = 0; j < n; j++) sq(rx - 60 + (j % 4) * 40, ry + 60 + Math.floor(j / 4) * 40, 32, ROM);
      counter("8 LEGIONS", "+ ALLIES", ramp(t, WT(2, 8) - .1, WT(2, 8) + .3), 470, 1150, C.redD); med(640, 600, .7, ramp(lt, 0, .3), "ROME", { hat: "helm", crest: ROM }); return; }
    case 3: { const cam = cm({ lon: 13.8, lat: 41.6, s: 170 }, K.apulia, ez(ramp(lt, .3, d))); regionBase(cam); tag(cam, "rome", 1, C.redD);
      const p = ez(ramp(lt, 0, d * .7)); const pts = rpts(cam, R_ROM); dashedPath(pts, p, ROM, 7); const [x, y] = along(pts, p); sq(x, y - 14, 26, ROM);
      const [cx, cy] = tag(cam, "cannae", ramp(t, WT(3, 7) - .3, WT(3, 7)), C.redD); if (t > WT(3, 7)) pulse(cx, cy, t);
      if (t > WT(3, 13) - .2) { const [ax, ay] = pj(cam, 16.0, 41.42); g.save(); g.globalAlpha = ramp(t, WT(3, 13) - .2, WT(3, 13) + .2); g.font = "700 30px Cinzel"; g.fillStyle = C.sea; g.textAlign = "center"; g.fillText("AUFIDUS", ax - 40, ay - 26); g.restore(); }
      counter("SOUTHERN ITALY", "AUGUST 216 BC", ramp(t, WT(3, 8) - .1, WT(3, 8) + .3), 470, 1150); return; }
    case 4: { field(cm(F.wide, F.home, ez(k)), { deep: 0 }, t); tagS(470, 400, "ROME", 1, ROM); tagS(470, 1250, "HANNIBAL", 1, CAR);
      counter("80,000", "ROMAN INFANTRY", ramp(t, WT(4, 7) - .1, WT(4, 7) + .3), 470, 560 - 0, ROM); counter("40,000", "HANNIBAL'S INFANTRY", ramp(t, WT(4, 12) - .1, WT(4, 12) + .3), 470, 1150, CAR);
      banner("THE PROBLEM", ramp(lt, 0, .35)); return; }
    case 5: { const dp = ez(ramp(t, WT(5, 7) - .3, WT(5, 8) + .3)); field(F.home, { deep: dp, adv: ramp(t, WT(5, 9), BE(5)) * .25, after: () => { if (t > WT(5, 9)) { g.save(); g.globalAlpha = ramp(t, WT(5, 9), WT(5, 10)); g.fillStyle = C.redD; g.beginPath(); g.moveTo(440, 600); g.lineTo(500, 600); g.lineTo(500, 680); g.lineTo(530, 680); g.lineTo(470, 750); g.lineTo(410, 680); g.lineTo(440, 680); g.closePath(); g.fill(); g.restore(); } } }, t);
      banner("ROME'S PLAN", ramp(lt, 0, .35)); stamp("DEEP", ramp(t, WT(5, 8) - .1, WT(5, 8) + .25), 760, 1150, -.08, ROM); stamp("THROUGH THE MIDDLE", ramp(t, WT(5, 13) - .1, WT(5, 13) + .25), 470, 1150, -.06, C.redD, 50); return; }
    case 6: { const bu = ez(ramp(t, WT(6, 6) - .3, WT(6, 10))); field(cm(F.home, F.center, ez(k)), { deep: 1, bend: 0, bulge: lerp(0, 1, bu), after: () => { if (t > WT(6, 9)) { g.save(); g.globalAlpha = ramp(t, WT(6, 9), WT(6, 10)); g.strokeStyle = "#fff"; g.lineWidth = 6; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(280, 820); g.quadraticCurveTo(470, 560, 660, 820); g.stroke(); g.restore(); } } }, t);
      banner("FIRST MOVE · THE CURVE", ramp(lt, 0, .35)); tagS(470, 1010, "GAULS & SPANIARDS", ramp(t, WT(6, 6) - .2, WT(6, 7)), GAUL); return; }
    case 7: { field(cm(F.center, F.home, ez(k)), { deep: 1, afrTag: ramp(t, WT(7, 4) - .2, WT(7, 5)), after: () => { if (t > WT(7, 6)) for (const sd of [-1, 1]) pulse(470 + sd * 250, 840, t, C.gold, 70); } }, t);
      banner("FIRST MOVE · THE CURVE", 1); stamp("WAITING", ramp(t, WT(7, 6) - .1, WT(7, 6) + .25), 470, 1180, -.08, AFR); return; }
    case 8: { const c = ez(ramp(t, WT(8, 4), WT(8, 7))); field(cm(F.home, F.left, ez(ramp(lt, 0, .8))), { deep: 1, cav: c }, t); banner("SECOND MOVE · THE CAVALRY", ramp(lt, 0, .35));
      tagS(470, 1050, "HASDRUBAL'S HEAVY CAVALRY", ramp(lt, .2, .6), CAR); flash(t, WT(8, 6) - .05); stamp("CRUSHED", ramp(t, WT(8, 6) - .1, WT(8, 6) + .25), 470, 1180, -.08); return; }
    case 9: { const c = 1 + ez(ramp(t, WT(9, 5) - .3, BE(9))) * 1.6; field(cm(F.left, F.wide, ez(ramp(lt, 0, 1))), { deep: 1, cav: c }, t); banner("SECOND MOVE · THE CAVALRY", 1);
      stamp("ALL THE WAY AROUND", ramp(t, WT(9, 8) - .1, WT(9, 8) + .25), 470, 1180, -.06, CAR, 50); return; }
    case 10: { const b = ez(ramp(t, WT(10, 6) - .2, BE(10))); field(cm(F.wide, F.center, ez(k)), { deep: 1, cav: 2.6, adv: lerp(.2, .7, ez(ramp(lt, 0, d))), bend: b }, t);
      banner("THE CENTER", ramp(lt, 0, .35)); stamp("ON PURPOSE", ramp(t, WT(10, 12) - .1, WT(10, 12) + .25), 470, 1180, -.08, CAR); return; }
    case 11: { field(cm(F.center, F.home, ez(k)), { deep: 1, cav: 2.6, adv: lerp(.7, 1, ez(k)), bend: 1 }, t); counter("WINNING?", "THE ROMANS THINK SO", ramp(lt, .1, .5), 470, 1150, ROM); return; }
    case 12: { const tu = ez(ramp(t, WT(12, 2) - .2, WT(12, 5))); field(F.home, { deep: 1, cav: 2.6, adv: 1, bend: 1, turn: tu, afrTag: 1 }, t); banner("THIRD MOVE · THE TRAP", ramp(lt, 0, .35)); flash(t, WT(12, 3) - .05);
      stamp("TURN INWARD", ramp(t, WT(12, 3) - .1, WT(12, 3) + .25), 470, 1180, -.08, AFR); return; }
    case 13: { const c = lerp(2.6, 4, ez(ramp(t, WT(13, 2), WT(13, 7)))); field(cm(F.home, F.rear, ez(ramp(lt, 0, 1))), { deep: 1, cav: c, adv: 1, bend: 1, turn: 1 }, t); banner("THIRD MOVE · THE TRAP", 1); flash(t, WT(13, 7) - .05);
      stamp("REAR", ramp(t, WT(13, 7) - .1, WT(13, 7) + .25), 470, 1180, -.08); return; }
    case 14: { const s = ez(ramp(lt, 0, d)); field(cm(F.rear, F.home, ez(k)), { deep: 1, cav: 4, adv: 1, bend: 1, turn: 1, sq: s, ring: ramp(lt, 0, 1) }, t);
      header("TRAPPED", ramp(lt, 0, .3), 1, 300, 110); stamp("NO ROOM TO FIGHT", ramp(t, WT(14, 11) - .1, WT(14, 11) + .25), 470, 1180, -.06, C.redD, 52); return; }
    case 15: { field(F.home, { deep: 1, cav: 4, adv: 1, bend: 1, turn: 1, sq: 1, ring: 1 }, t); g.fillStyle = "rgba(40,20,15,.35)"; g.fillRect(0, 0, W, H);
      counter("~70,000", "ROMANS DEAD (POLYBIUS)", ramp(t, WT(15, 3) - .1, WT(15, 3) + .3), 470, 1150, C.redD);
      med(470, 620, .85, ramp(t, WT(15, 8) - .3, WT(15, 9)), "CONSUL PAULLUS", { hat: "helm", crest: ROM, cross: ramp(t, WT(15, 9), WT(15, 10)) }); return; }
    case 16: { field(F.home, { deep: 1, cav: 4, adv: 1, bend: 1, turn: 1, sq: 1, ring: 1 }, t); g.fillStyle = "rgba(40,20,15,.35)"; g.fillRect(0, 0, W, H);
      counter("~70,000", "ROME", 1, 470, 560, C.redD); counter("< 6,000", "HANNIBAL", ramp(t, WT(16, 3) - .1, WT(16, 4) + .2), 470, 1150, CAR); return; }
    case 17: { const cam = cm(K.apulia, K.italy, ez(ramp(lt, 0, 1.2))); regionBase(cam); tag(cam, "cannae", 1, CAR); const [rx, ry] = tag(cam, "rome", 1, C.redD);
      const p = ez(ramp(t, WT(17, 6), WT(17, 10))); dashedPath(rpts(cam, R_MARCH), p, CAR, 7); if (p >= 1) { header("?", 1, 1, 560, 200); }
      med(300, 1120, .75, ramp(t, WT(17, 2) - .2, WT(17, 3)), "MAHARBAL", { beard: "#2b1a0c", robe: CAR, tagCol: CAR }); stamp("HE WAITED", ramp(t, WT(17, 11) - .1, WT(17, 11) + .25), 560, 1250 - 50, -.08, CAR); return; }
    case 18: { regionBase(K.italy); tag(K.italy, "cannae", 1, CAR); tag(K.italy, "rome", 1, C.redD);
      card(470, 920, 700, 500, ramp(lt, 0, .35), (w, h) => { g.font = "900 40px Cinzel"; g.fillStyle = C.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("\u201CYOU KNOW HOW", 0, -150); g.fillText("TO WIN A VICTORY,", 0, -95);
        g.fillStyle = C.redD; g.globalAlpha = ramp(t, WT(18, 7) - .2, WT(18, 7) + .1); g.fillText("BUT NOT HOW", 0, -20); g.fillText("TO USE IT.\u201D", 0, 35); g.globalAlpha = 1; g.font = "700 24px Montserrat"; g.fillStyle = C.label; g.fillText("MAHARBAL TO HANNIBAL \u00B7 LIVY 22.51", 0, 120); }); return; }
    case 19: { const cam = cm(K.italy, K.africa, ez(ramp(lt, 0, 1.5))); regionBase(cam); tag(cam, "rome", 1, C.redD); tag(cam, "carthage", 1, CAR); const [zx, zy] = tag(cam, "zama", ramp(t, WT(19, 11) - .3, WT(19, 11)), ROM);
      stamp("NO SURRENDER", ramp(t, WT(19, 2) - .1, WT(19, 2) + .25) * (1 - ramp(t, WT(19, 3) + .4, WT(19, 4))), 470, 560, -.08, ROM); header("202 BC", ramp(t, WT(19, 4) - .2, WT(19, 5)), 1, 300, 110);
      med(640, 1120, .75, ramp(t, WT(19, 6) - .2, WT(19, 7)), "HANNIBAL", { hat: "helm", crest: CAR, beard: "#2b1a0c", tagCol: CAR, robe: CAR, cross: ramp(t, WT(19, 11), BE(19)) }); return; }
    case 20: { const bk = ez(ramp(lt, d - 1.4, d - .1)); if (bk < .5) { field(cm(F.wide, F.home, ez(k)), { deep: 1, cav: 4, adv: 1, bend: 1, turn: 1, sq: 1, ring: 1 }, t);
        header(t < WT(20, 5) ? "216 BC" : "2,000 YEARS LATER", 1, 1, 300, t < WT(20, 5) ? 110 : 70); stamp("A CANNAE", ramp(t, WT(20, 15) - .1, WT(20, 15) + .25), 470, 1180, -.08, C.redD, 90); }
      else { field(cm({ x: 470, y: 620, z: 2.1 }, F.hook, 1), { adv: 0, deep: 1 }, t); header("86,000", 1, 1, 300, 124); banner("ROMAN ARMY", 1, 420); } return; }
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
