// Theseus und der Minotaurus (Sage) im Kartenformat, 20.12.2026. Helfer aus Vorlage trojan-horse/cannae.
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

// ================= THESEUS & MINOTAURUS (Plutarch, Theseus 15-22; Apollodor Epit. 1; Catull 64) =================
const PL = { athens: [23.73, 37.98, "ATHENS"], knossos: [25.16, 35.30, "KNOSSOS"], naxos: [25.38, 37.10, "NAXOS"] };
const R_OUT = [[23.65, 37.93], [23.9, 37.55], [24.4, 37.0], [24.9, 36.25], [25.1, 35.65], [25.15, 35.38]];
const R_NAX = [[25.15, 35.38], [25.3, 35.95], [25.4, 36.55], [25.33, 37.02]];
const R_HOME = [[25.3, 37.12], [24.8, 37.42], [24.25, 37.62], [23.75, 37.9]];
const BLACK = "#262626", WHITE = "#f4f1e8", MINO = "#7a4b2a";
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
  L(22.7, 39.4, "GREECE", fs); L(25.0, 38.6, "AEGEAN SEA", fs * .75, .5, "#e8f0f0"); L(24.6, 34.75, "CRETE", fs * .8); L(27.4, 38.3, "ASIA MINOR", fs * .7);
  if (dark > 0) { g.fillStyle = `rgba(20,24,40,${.6 * dark})`; g.fillRect(0, 0, W, H); }
}
const K = { aeg: { lon: 24.6, lat: 36.9, s: 210 }, athens: { lon: 23.9, lat: 37.7, s: 420 }, crete: { lon: 24.9, lat: 35.5, s: 380 }, naxos: { lon: 25.2, lat: 36.9, s: 380 }, wide: { lon: 24.6, lat: 37.2, s: 165 } };

// ---------- Labyrinth (seeded Maze, 9 x 11 Zellen) ----------
const MC = 9, MR = 11, CS = 78, MX = 470 - MC * CS / 2, MY = 830 - MR * CS / 2, ENT = [4, 10], CEN = [4, 5];
const WALL = (() => { const wE = [], wS = []; for (let r = 0; r < MR; r++) { wE.push(Array(MC).fill(true)); wS.push(Array(MC).fill(true)); }
  const seen = new Set(), st = [[ENT[0], ENT[1]]], rr = rnd(1234); seen.add(ENT[0] + "," + ENT[1]);
  while (st.length) { const [c, r] = st[st.length - 1]; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, dr]) => [c + dc, r + dr]).filter(([a, b]) => a >= 0 && b >= 0 && a < MC && b < MR && !seen.has(a + "," + b));
    if (!nb.length) { st.pop(); continue; } const [nc, nr] = nb[Math.floor(rr() * nb.length)];
    if (nc > c) wE[r][c] = false; else if (nc < c) wE[r][nc] = false; else if (nr > r) wS[r][c] = false; else wS[nr][c] = false; seen.add(nc + "," + nr); st.push([nc, nr]); }
  return { wE, wS }; })();
function mazeNb(c, r) { const o = []; if (c < MC - 1 && !WALL.wE[r][c]) o.push([c + 1, r]); if (c > 0 && !WALL.wE[r][c - 1]) o.push([c - 1, r]); if (r < MR - 1 && !WALL.wS[r][c]) o.push([c, r + 1]); if (r > 0 && !WALL.wS[r - 1][c]) o.push([c, r - 1]); return o; }
function bfs(a) { const prev = {}, dist = {}, q = [a]; dist[a.join()] = 0; while (q.length) { const p = q.shift(); for (const n of mazeNb(...p)) { const k = n.join(); if (dist[k] === undefined) { dist[k] = dist[p.join()] + 1; prev[k] = p; q.push(n); } } } return { prev, dist }; }
const B0 = bfs(ENT);
function pathTo(b) { const out = [b]; let k = b.join(); while (B0.prev[k]) { const p = B0.prev[k]; out.unshift(p); k = p.join(); } return out; }
const PATH = pathTo(CEN);
const DEAD = (() => { let best = null, bd = -1; for (let r = 0; r < MR; r++) for (let c = 0; c < MC; c++) { const k = c + "," + r; if (mazeNb(c, r).length === 1 && B0.dist[k] > bd && !PATH.some((p) => p[0] === c && p[1] === r)) { bd = B0.dist[k]; best = [c, r]; } } return pathTo(best); })();
const cxy = ([c, r]) => [MX + c * CS + CS / 2, MY + r * CS + CS / 2];
function ptsOf(P) { const pts = [[MX + ENT[0] * CS + CS / 2, MY + MR * CS + 60], ...P.map(cxy)]; return pts; }
function polyPart(pts, p) { if (p <= 0) return [pts[0]]; let L = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(p); const out = [pts[0]]; for (let k = 1; k < pts.length; k++) { if (rem >= seg[k - 1]) { out.push(pts[k]); rem -= seg[k - 1]; } else { const f = rem / seg[k - 1]; out.push([lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f)]); break; } } return out; }
function minotaur(x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = C.ink; g.lineWidth = 3;
  g.fillStyle = "#8a5a3a"; g.beginPath(); g.moveTo(-26, 0); g.lineTo(-20, -60); g.lineTo(20, -60); g.lineTo(26, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = MINO; g.beginPath(); g.ellipse(0, -84, 26, 24, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#c9a07a"; g.beginPath(); g.ellipse(0, -72, 15, 11, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#f2ead6"; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 18, -100); g.quadraticCurveTo(sd * 52, -110, sd * 46, -140); g.quadraticCurveTo(sd * 40, -114, sd * 12, -108); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = o.eyes || "#ffd84d"; g.beginPath(); g.arc(-10, -90, 4.5, 0, 7); g.arc(10, -90, 4.5, 0, 7); g.fill(); g.restore(); }
function maze(o = {}) { const t = o.t || 0; g.save();
  g.fillStyle = "#2b2219"; g.fillRect(0, 0, W, H); g.translate(DX * .15, DY * .15); g.fillStyle = "#c9b27f"; g.fillRect(MX - 20, MY - 20, MC * CS + 40, MR * CS + 40);
  g.fillStyle = "#b39a68"; for (let r = 0; r < MR; r++) for (let c = 0; c < MC; c++) if ((r + c) % 2) g.fillRect(MX + c * CS, MY + r * CS, CS, CS);
  // Lager in der Mitte
  g.fillStyle = "#8f7650"; g.fillRect(MX + CEN[0] * CS + 6, MY + CEN[1] * CS + 6, CS - 12, CS - 12);
  // Faden
  const thr = o.thread || 0; if (thr > 0) { const pp = polyPart(ptsOf(PATH), thr); g.strokeStyle = "#d0312d"; g.lineWidth = 6; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); pp.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  if (o.wander > 0) { const pp = polyPart(ptsOf(DEAD), o.wander); g.save(); g.strokeStyle = "rgba(255,255,255,.45)"; g.setLineDash([6, 10]); g.lineWidth = 4; g.beginPath(); pp.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); const [wx, wy] = pp[pp.length - 1]; pawn(wx, wy + 14, .9, "#c9a26b"); if (o.wander > .97) bubble(wx + 60, wy - 70, "?", 1, 44); }
  // Mauern
  g.strokeStyle = "#5b4a33"; g.lineWidth = 13; g.lineCap = "square"; g.beginPath();
  for (let r = 0; r < MR; r++) for (let c = 0; c < MC; c++) { const x = MX + c * CS, y = MY + r * CS; if (WALL.wE[r][c] && c < MC - 1) { g.moveTo(x + CS, y); g.lineTo(x + CS, y + CS); } if (WALL.wS[r][c] && r < MR - 1) { g.moveTo(x, y + CS); g.lineTo(x + CS, y + CS); } }
  g.moveTo(MX, MY); g.lineTo(MX + MC * CS, MY); g.lineTo(MX + MC * CS, MY + MR * CS); g.lineTo(MX + (ENT[0] + 1) * CS, MY + MR * CS); g.moveTo(MX + ENT[0] * CS, MY + MR * CS); g.lineTo(MX, MY + MR * CS); g.lineTo(MX, MY); g.stroke();
  g.strokeStyle = "#e3d2a6"; g.lineWidth = 3; g.stroke();
  // Minotaurus
  const [mx, my] = cxy(CEN); if (o.mino > 0) { g.save(); g.globalAlpha = clamp(o.mino); g.translate(mx, my + 30); g.rotate((o.dead || 0) * 1.4); minotaur(0, 0, .62, { eyes: o.dead > .5 ? "#555" : "#ffd84d" }); g.restore(); }
  // Opfer (14) gehen hinein und verschwinden
  if (o.victims > 0) { for (let j = 0; j < 14; j++) { const f = clamp(o.victims * 1.6 - j * .045); if (f <= 0 || f >= 1) continue; const pp = polyPart(ptsOf(PATH), f * .55); const [x, y] = pp[pp.length - 1]; g.save(); g.globalAlpha = 1 - ramp(f, .7, 1); pawn(x + ((j % 3) - 1) * 12, y + 14, .8, j % 2 ? "#e8dcc4" : "#c9a26b"); g.restore(); } }
  // Theseus
  if (o.hero !== undefined) { const pp = polyPart(ptsOf(PATH), o.hero); const [hx, hy] = pp[pp.length - 1]; pawn(hx, hy + 14, 1.1, "#2f5f8a"); if (o.ball) { g.fillStyle = "#d0312d"; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.arc(hx + 16, hy, 8, 0, 7); g.fill(); g.stroke(); } }
  // Dunkelheit + Fackelschein um Theseus
  if (o.dark > 0) { const pp = polyPart(ptsOf(PATH), o.hero === undefined ? 0 : o.hero); const [hx, hy] = pp[pp.length - 1]; const gr = g.createRadialGradient(hx, hy, 60, hx, hy, 420); gr.addColorStop(0, "rgba(10,8,6,0)"); gr.addColorStop(1, `rgba(10,8,6,${.82 * o.dark})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  g.restore(); }
function bull(x, y, s, t = 0) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = C.ink; g.lineWidth = 4; g.fillStyle = "#e8e0cc";
  for (const [lx, ph] of [[-70, 0], [-40, 1], [50, 2], [80, 3]]) { g.save(); g.translate(lx, 20); g.rotate(Math.sin(t * 6 + ph) * .3); g.fillRect(-7, 0, 14, 60); g.strokeRect(-7, 0, 14, 60); g.restore(); }
  g.beginPath(); g.ellipse(0, 0, 110, 46, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#9b3b2b"; g.beginPath(); g.ellipse(-30, -6, 30, 22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(40, 8, 22, 16, 0, 0, 7); g.fill();
  g.fillStyle = "#e8e0cc"; g.beginPath(); g.ellipse(130, -30, 34, 26, -.3, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.ink; g.beginPath(); g.arc(138, -38, 4, 0, 7); g.fill();
  g.strokeStyle = "#e9b949"; g.lineWidth = 7; g.beginPath(); g.moveTo(120, -52); g.quadraticCurveTo(110, -96, 80, -96); g.moveTo(140, -52); g.quadraticCurveTo(170, -92, 190, -84); g.stroke(); g.restore(); }
const SAILC = (t, i) => BLACK;

function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { const out = ramp(t, WT(0, 13) - .1, WT(0, 17)); const z = lerp(1.35, 1, eo(t / .45)); g.save(); g.translate(470, 830); g.scale(z, z); g.translate(-470, -830);
      maze({ t, victims: ramp(t, 0, WT(0, 9)), mino: 1, hero: out > 0 ? lerp(1, 0, ez(out)) : undefined, thread: out > 0 ? lerp(1, 0, ez(out)) : 0, dark: .35 }); g.restore();
      if (t < WT(0, 8)) header("14 IN", 1, 1 + .15 * Math.max(0, 1 - t / .35), 230, 120); else if (t < WT(0, 14)) header("0 OUT", 1, 1 + .15 * Math.max(0, 1 - (t - WT(0, 8)) / .3), 230, 120); else header("1 OUT", 1, 1 + .15 * Math.max(0, 1 - (t - WT(0, 14)) / .3), 230, 120);
      if (t > WT(0, 18) - .1) header("?", 1, 1, 1180, 240 * eo(ramp(t, WT(0, 18) - .1, WT(0, 18) + .2)) + 1); return; }
    case 1: { const cam = cm(K.crete, K.aeg, ez(ramp(lt, 0, 1.2))); regionBase(cam); tag(cam, "athens", 1, "#2f5f8a"); const [kx, ky] = tag(cam, "knossos", 1, C.redD);
      med(300, 1120, .85, ramp(t, WT(1, 8) - .2, WT(1, 8) + .1), "KING MINOS", { hat: "crown", beard: "#2b1a0c", robe: C.red });
      counter("THE MYTH", "AS PLUTARCH TELLS IT", ramp(lt, .1, .4) * (1 - ramp(t, WT(1, 7) - .3, WT(1, 7))), 470, 1120); stamp("ATHENS LOSES", ramp(t, WT(1, 12) - .1, WT(1, 12) + .25), 470, 560, -.08); return; }
    case 2: { const cam = K.aeg; regionBase(cam); tag(cam, "athens", 1, "#2f5f8a"); tag(cam, "knossos", 1, C.redD); const p = ez(ramp(t, WT(2, 6), BE(2))); const pts = rpts(cam, R_OUT); dashedPath(pts, p, BLACK, 7); const [x, y, dd] = along(pts, p); ship(x, y - 6, dd, BLACK, 1.2, t, { wake: true });
      header("EVERY 9 YEARS", ramp(lt, 0, .3), 1, 300, 84); counter("7 + 7", "YOUNG ATHENIANS", ramp(t, WT(2, 5) - .1, WT(2, 5) + .3), 470, 1150, C.redD); return; }
    case 3: { const cam = cm(K.aeg, K.crete, ez(ramp(lt, 0, 1))); regionBase(cam); const [kx, ky] = tag(cam, "knossos", ramp(t, WT(3, 4) - .3, WT(3, 4)), C.redD); if (t > WT(3, 4)) pulse(kx, ky, t);
      card(470, 1060, 420, 360, ramp(t, WT(3, 6) - .2, WT(3, 6) + .2), (w, h) => { g.save(); g.scale(.36, .36); g.translate(-470, -830); maze({ t }); g.restore(); cardTxt("THE LABYRINTH", -150, 28, C.redD); });
      med(700, 600, .7, ramp(t, WT(3, 12) - .2, WT(3, 12) + .1), "DAEDALUS", { beard: "#8a8a8a", hair: "#8a8a8a", robe: "#a08a6a" }); return; }
    case 4: { maze({ t, mino: ramp(t, WT(4, 3) - .3, WT(4, 4)), dark: .5, hero: undefined }); banner("THE MINOTAUR", ramp(t, WT(4, 3) - .2, WT(4, 4))); flash(t, WT(4, 4) - .05);
      counter("HALF BULL", "HALF MAN", ramp(t, WT(4, 5) - .1, WT(4, 5) + .3), 470, 1120, C.redD); return; }
    case 5: { const cam = cm(K.crete, K.athens, ez(ramp(lt, 0, 1))); regionBase(cam); tag(cam, "athens", 1, "#2f5f8a"); counter("3RD TRIBUTE", "", ramp(lt, .1, .4), 470, 560);
      med(470, 1060, 1.15, ramp(t, WT(5, 12) - .3, WT(5, 12)), "THESEUS", { hat: "helm", crest: "#2f5f8a", tagCol: "#2f5f8a", robe: "#2f5f8a" }); stamp("VOLUNTEER", ramp(t, WT(5, 11) - .1, WT(5, 11) + .25), 470, 1250 - 20, -.08, "#2f5f8a"); return; }
    case 6: { const cam = cm(K.athens, K.aeg, ez(ramp(lt, 0, d))); regionBase(cam); tag(cam, "athens", 1, "#2f5f8a"); tag(cam, "knossos", 1, C.redD); const p = ez(ramp(lt, .2, d)) * .35; const pts = rpts(cam, R_OUT); dashedPath(pts, p, BLACK, 7); const [x, y, dd] = along(pts, p); ship(x, y - 10, dd, BLACK, 1.8, t, { wake: true });
      stamp("BLACK SAIL", ramp(t, WT(6, 6) - .1, WT(6, 6) + .25), 470, 1150, -.08, BLACK); return; }
    case 7: { regionBase(K.athens); tag(K.athens, "athens", 1, "#2f5f8a"); med(300, 620, .8, ramp(lt, 0, .3), "KING AEGEUS", { hat: "crown", beard: "#bdbdbd", hair: "#bdbdbd", robe: "#2f5f8a", tagCol: "#2f5f8a" });
      card(470, 1040, 600, 380, ramp(lt, .2, .5), (w, h) => { g.fillStyle = C.sea; g.fillRect(-w / 2 + 20, 20, w - 40, h / 2 - 40); const sw = ramp(t, WT(7, 14) - .3, WT(7, 15));
        ship(-130, 40, 1, BLACK, 2.2, t, {}); ship(140, 40, 1, mix(BLACK, WHITE, sw), 2.2, t, {}); g.font = "900 60px Montserrat"; g.fillStyle = C.ink; g.textAlign = "center"; g.fillText("\u2192", 5, 0);
        cardTxt("DEAD", -140, 28, BLACK); cardTxt("ALIVE", -140 + 0, 28, "rgba(0,0,0,0)"); g.save(); g.translate(140, 0); cardTxt(sw > .5 ? "ALIVE" : "", -140, 28, "#2e7d32"); g.restore(); });
      stamp("PROMISE", ramp(t, WT(7, 6) - .1, WT(7, 6) + .25), 640, 560, -.08, "#2f5f8a"); return; }
    case 8: { maze({ t, wander: ez(ramp(lt, .2, d - .3)), dark: .2 }); banner("PROBLEM 1 · THE MAZE", ramp(lt, 0, .35)); stamp("NO WAY OUT", ramp(t, WT(8, 10) - .1, WT(8, 10) + .25), 470, 1290, -.06, C.redD, 54); return; }
    case 9: { maze({ t, mino: 1, dark: .85, hero: 0 }); banner("PROBLEM 2 · THE MINOTAUR", ramp(lt, 0, .35)); const [mx, my] = cxy(CEN); pulse(mx, my - 20, t, "#ffd84d", 70); return; }
    case 10: { regionBase(K.crete); tag(K.crete, "knossos", 1, C.redD); med(300, 960, .9, ramp(lt, 0, .3), "THESEUS", { hat: "helm", crest: "#2f5f8a", tagCol: "#2f5f8a", robe: "#2f5f8a" });
      med(640, 960, .9, ramp(t, WT(10, 9) - .3, WT(10, 9)), "ARIADNE", { fem: true, hat: "diadem", robe: C.red, hair: "#5a3a20" });
      if (t > WT(10, 9)) { g.save(); g.globalAlpha = ramp(t, WT(10, 9), WT(10, 10)); g.font = "900 90px Montserrat"; g.fillStyle = C.red; g.textAlign = "center"; g.fillText("\u2665", 470, 990 - Math.sin(t * 4) * 8); g.restore(); }
      counter("DAUGHTER OF MINOS", "", ramp(t, WT(10, 12) - .1, WT(10, 13)), 470, 600, C.redD); return; }
    case 11: { regionBase(K.crete, .3); card(470, 960, 560, 520, ramp(lt, 0, .35), (w, h) => { const r = 110; g.fillStyle = "#d0312d"; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
        g.strokeStyle = "#8e1f1b"; g.lineWidth = 4; for (let j = 0; j < 9; j++) { g.beginPath(); g.ellipse(0, 0, r - 6, 20 + j * 10, j * .35 + t * .4, 0, 7); g.stroke(); }
        g.strokeStyle = "#d0312d"; g.lineWidth = 6; g.beginPath(); g.moveTo(r * .7, r * .7); g.quadraticCurveTo(200, 160, 240, 60 + Math.sin(t * 2) * 20); g.stroke(); cardTxt("A BALL OF THREAD", -200, 32, C.redD); });
      stamp("THAT'S IT?", ramp(t, WT(11, 4) - .1, WT(11, 4) + .25) * (1 - ramp(t, WT(11, 6) - .3, WT(11, 6))), 470, 560, -.08); return; }
    case 12: { const s2 = ramp(t, WT(12, 6), WT(12, 11)), s3 = ramp(t, WT(12, 11), BE(12)); maze({ t, thread: lerp(.02, .45, ez(s2)) - .43 * ez(s3), hero: lerp(.02, .45, ez(s2)) - .43 * ez(s3), ball: true });
      const step = t < WT(12, 6) ? "1 · TIE IT AT THE DOOR" : t < WT(12, 11) ? "2 · UNROLL AS YOU GO" : "3 · FOLLOW IT BACK"; banner(step, 1, 250); return; }
    case 13: { const p = ez(ramp(lt, 0, d + .5)) * .85; maze({ t, thread: p, hero: p, ball: true, dark: .8 }); banner("TRIAL · THE LABYRINTH", ramp(lt, 0, .35), 250); return; }
    case 14: { const p = lerp(.85, 1, ez(ramp(lt, 0, WT(14, 8) - BS(14)))); maze({ t, thread: p, hero: p, ball: true, dark: .8, mino: ramp(t, WT(14, 10) - .2, WT(14, 11)) }); flash(t, WT(14, 11) - .05); banner("TRIAL · THE LABYRINTH", 1, 250); return; }
    case 15: { const kill = ramp(t, WT(15, 10), WT(15, 12) + .2); g.save(); g.translate(Math.sin(t * 50) * 8 * (1 - kill), 0); maze({ t, thread: 1, hero: 1, dark: .7, mino: 1, dead: kill }); g.restore(); flash(t, WT(15, 11) - .05);
      stamp("SLAIN", ramp(t, WT(15, 11) - .1, WT(15, 11) + .25), 470, 560, -.08); return; }
    case 16: { const b = ez(ramp(lt, 0, d)); maze({ t, thread: 1 - b, hero: 1 - b, ball: true, dark: .7 * (1 - b), mino: 1, dead: 1 }); if (b > .9) flash(t, BE(16) - .3); return; }
    case 17: { const cam = cm(K.crete, K.naxos, ez(ramp(lt, 0, d))); regionBase(cam, .55); tag(cam, "knossos", 1, C.redD); const p = ez(ramp(lt, .1, d)) * .6; const pts = rpts(cam, R_NAX); dashedPath(pts, p, BLACK, 7); const [x, y, dd] = along(pts, p); ship(x, y - 10, dd, BLACK, 1.8, t, { wake: true });
      header("NIGHT", ramp(lt, 0, .3), 1, 300, 96); counter("ESCAPED", "THESEUS · ARIADNE · ATHENIANS", ramp(t, WT(17, 4) - .1, WT(17, 5)), 470, 1150, "#2f5f8a"); return; }
    case 18: { const cam = K.naxos; regionBase(cam, .7); tag(cam, "naxos", 1); header("BUT\u2026", 1, 1 + .1 * Math.max(0, 1 - lt / .3), 820, 130); stamp("CRUEL", ramp(t, WT(18, 7) - .1, WT(18, 7) + .25), 470, 1100, -.08); return; }
    case 19: { const cam = cm(K.naxos, { lon: 25.4, lat: 37.1, s: 900 }, ez(ramp(lt, 0, 1.5))); regionBase(cam); const [nx, ny] = tag(cam, "naxos", ramp(t, WT(19, 4) - .3, WT(19, 4)), C.redD);
      const lv = ez(ramp(t, WT(19, 6), BE(19))); const [sx, sy] = pj(cam, 25.33, 37.03); woman(sx - 40, sy + 10, 1.6, { robe: C.red, hair: "#5a3a20", crown: true }); g.save(); g.globalAlpha = ramp(t, WT(19, 12), WT(19, 13)); g.font = "900 44px Cinzel"; g.fillStyle = "#fff"; g.fillText("z", sx - 10, sy - 100); g.restore();
      ship(sx + 60 + lv * 280, sy + 40 - lv * 120, 1, BLACK, 1.8, t, { wake: true }); stamp("LEFT BEHIND", ramp(t, WT(19, 11) - .1, WT(19, 11) + .25), 470, 1180, -.08, C.redD); return; }
    case 20: { const cam = { lon: 25.4, lat: 37.1, s: 900 }; regionBase(cam); tag(cam, "naxos", 1, C.redD); med(300, 1000, .85, 1, "ARIADNE", { fem: true, hat: "diadem", robe: C.red, hair: "#5a3a20" });
      med(640, 1000, .85, ramp(t, WT(20, 5) - .3, WT(20, 5)), "DIONYSUS", { beard: "#3b2414", robe: "#6a2c70", tagCol: "#6a2c70" }); if (t > WT(20, 5)) { g.save(); g.globalAlpha = ramp(t, WT(20, 5), WT(20, 6)); g.strokeStyle = "#3f7a3a"; g.lineWidth = 7; g.beginPath(); g.arc(640, 950, 52, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.restore(); }
      counter("A GOD", "TAKES HER AS WIFE", ramp(t, WT(20, 11) - .1, WT(20, 11) + .3), 470, 600, "#6a2c70"); return; }
    case 21: { const cam = cm({ lon: 25.4, lat: 37.1, s: 900 }, K.naxos, ez(ramp(lt, 0, 1))); regionBase(cam); tag(cam, "naxos"); tag(cam, "athens", 1, "#2f5f8a"); const p = ez(ramp(lt, .2, d)); const pts = rpts(cam, R_HOME); dashedPath(pts, p, BLACK, 7); const [x, y, dd] = along(pts, p); ship(x, y - 10, dd, BLACK, 1.8, t, { wake: true });
      stamp("THE SAIL", ramp(t, WT(21, 11) - .1, WT(21, 11) + .25), 470, 1150, -.08, BLACK, 70); if (t > WT(21, 11)) pulse(x, y - 30, t, "#ffd84d", 50); return; }
    case 22: case 23: { const fall = i === 23 ? ez(ramp(t, WT(23, 5), WT(23, 9))) : 0; g.fillStyle = "#d9c6a0"; g.fillRect(0, 0, W, H); g.fillStyle = "#f0dcb4"; g.fillRect(0, 0, W, 700);
      waves(900, t, 1, C.sea); g.fillStyle = C.land2; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, 560); g.lineTo(330, 560); g.lineTo(380, 700); g.lineTo(360, 1000); g.lineTo(420, 1500); g.lineTo(-10, 1500); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#c9b48c"; for (let j = 0; j < 4; j++) g.fillRect(40 + j * 70, 470, 22, 90); g.fillRect(30, 450, 290, 22);
      ship(lerp(820, 700, k) - (i === 23 ? 120 : 0), 880, -1, BLACK, 2.6, t, { wake: true });
      g.save(); g.translate(lerp(300, 470, fall), lerp(560, 980, fall * fall)); g.rotate(fall * 1.6); person(0, 0, 2.2, { tunic: "#2f5f8a", beard: "#bdbdbd", cloak: !fall }); g.restore();
      if (fall > .95) { g.fillStyle = "rgba(255,255,255,.8)"; for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(470 + Math.cos(j) * 50 * (1 + lt % 1), 960 - Math.abs(Math.sin(j)) * 40, 10, 0, 7); g.fill(); } }
      if (i === 22) { med(240, 340 + 40, .6, ramp(lt, 0, .3), "AEGEUS", { hat: "crown", beard: "#bdbdbd", hair: "#bdbdbd", robe: "#2f5f8a", tagCol: "#2f5f8a" }); stamp("BLACK SAIL", ramp(t, WT(22, 11) - .1, WT(22, 11) + .25), 600, 640, -.08, BLACK); }
      else stamp("HIS SON IS DEAD?", ramp(lt, 0, .3) * (1 - ramp(t, WT(23, 5) - .2, WT(23, 5))), 560, 640, -.08, BLACK, 50); return; }
    case 24: { const cam = cm(K.athens, K.wide, ez(ramp(lt, 0, 1.4))); regionBase(cam); tag(cam, "athens", 1, "#2f5f8a"); 
      counter("AEGEAN SEA", "NAMED AFTER AEGEUS, SAY THE GREEKS", ramp(t, WT(24, 4) - .1, WT(24, 5)), 470, 560, "#2f5f8a"); return; }
    case 25: { const cam = cm(K.wide, K.crete, ez(ramp(lt, 0, 1.2))); regionBase(cam); const [kx, ky] = tag(cam, "knossos", 1, C.redD); stamp("NO.", ramp(t, WT(25, 5) - .1, WT(25, 5) + .2) * (1 - ramp(t, WT(25, 7), WT(25, 8))), 470, 560, -.08);
      counter("1900", "ARTHUR EVANS DIGS", ramp(t, WT(25, 8) - .1, WT(25, 8) + .3), 470, 560); if (t > WT(25, 13)) pulse(kx, ky, t); return; }
    case 26: { regionBase(K.crete, .3); card(470, 960, 640, 640, ramp(lt, 0, .35), (w, h) => { const r = rnd(66); const rv = ramp(lt, .2, d - .5);
        g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); g.strokeStyle = "#5b4a33"; g.lineWidth = 3; let n = 0;
        for (let y = -h / 2 + 40; y < h / 2 - 40; y += 26) for (let x = -w / 2 + 40; x < w / 2 - 40; x += 30 + Math.floor(r() * 3) * 14) { n++; if (Math.abs(x) < 80 && Math.abs(y) < 60) continue; if (n / 220 > rv) continue; g.strokeRect(x, y, 24 + r() * 18, 22); }
        g.fillStyle = "#c9b27f"; g.fillRect(-70, -50, 140, 100); g.strokeRect(-70, -50, 140, 100); cardTxt("CENTRAL COURT", 0, 20, C.ink); cardTxt("KNOSSOS", -h / 2 + 2, 28, C.redD); });
      counter("1,000+", "ROOMS", ramp(t, WT(26, 9) - .1, WT(26, 9) + .3), 470, 1290 - 30, C.redD); return; }
    case 27: { const bk = ez(ramp(lt, d - 1.3, d - .1)); if (bk < .5) { regionBase(K.crete, .3);
        card(470, 960, 660, 480, ramp(lt, 0, .35), (w, h) => { g.fillStyle = "#4f7fa0"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); g.strokeStyle = "#e9b949"; g.lineWidth = 10; g.strokeRect(-w / 2 + 30, -h / 2 + 30, w - 60, h - 60);
          bull(-40, 80, 1, t); const jp = (lt * .6) % 1; g.save(); g.translate(lerp(-120, 140, jp), 40 - Math.sin(jp * Math.PI) * 160); g.rotate(jp * Math.PI * 2); person(0, 0, 1.4, { tunic: "#e9c29a" }); g.restore(); cardTxt("BULL-LEAPING FRESCO", 200, 26, "#fff"); });
        stamp("REAL?", ramp(t, WT(27, 14) - .1, WT(27, 14) + .25), 470, 1290 - 30, -.08, "#2e7d32", 80); }
      else { maze({ t, victims: 0, mino: 1, dark: .35 }); header("14 IN", 1, 1, 230, 120); } return; }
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
