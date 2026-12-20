// Syrakus & Archimedes (Rätsel) im Kartenformat, 20.12.2026. Helfer aus Vorlage trojan-horse/cannae/theseus.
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

// ================= SYRAKUS & ARCHIMEDES (Polybios 8.3-7, 8.37; Livius 24.33-34, 25.23-31; Plutarch, Marcellus 14-19; Cicero, Tusc. 5.64) =================
const PL = { rome: [12.49, 41.9, "ROME"], syracuse: [15.29, 37.07, "SYRACUSE"], carthage: [10.32, 36.85, "CARTHAGE"] };
const GRK = "#2f5f8a", PUN = C.purple, ROM = C.red;
function regionBase(cam, dark = 0) {
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; const r = rnd(3);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); }
  const path = new Path2D();
  for (const ring of EMED) { ring.forEach(([lo, la], k) => { const [x, y] = pj(cam, lo, la); k ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22; g.lineJoin = "round"; g.stroke(path); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 8; g.stroke(path);
  g.fillStyle = C.land; g.fill(path); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(path); g.restore();
  const L = (lon, lat, txt, size, a = .55, col = C.ink) => { const [x, y] = pj(cam, lon, lat); if (x < 60 || x > 860 || y < 200 || y > H - 100) return; g.save(); g.globalAlpha = a; g.fillStyle = col; g.font = `700 ${size}px Cinzel`; g.textAlign = "center"; g.fillText(txt.split("").join(String.fromCharCode(8202)), x, y); g.restore(); };
  const fs = clamp(cam.s / 5, 26, 46);
  if (cam.s < 600) { L(14.2, 37.45, "SICILY", fs * .9); L(15.6, 40.6, "ITALY", fs); L(9.6, 35.4, "AFRICA", fs * .8); L(12.2, 38.9, "TYRRHENIAN SEA", fs * .55, .5, "#e8f0f0"); }
  else { L(15.42, 37.02, "IONIAN SEA", fs * .7, .5, "#e8f0f0"); }
  if (dark > 0) { g.fillStyle = `rgba(20,24,40,${.6 * dark})`; g.fillRect(0, 0, W, H); }
}
const K = { wide: { lon: 12.9, lat: 39.2, s: 140 }, sic: { lon: 14.3, lat: 37.65, s: 300 }, syr: { lon: 15.2, lat: 37.12, s: 1500 } };

// ---------- Seitenansicht: Seemauer von Achradina, Schiffe davor ----------
const WX = 300, WTOP = 540, SEA = 1080;
function rock(x, y, s) { g.fillStyle = "#8d7f6a"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 40 * s, y); g.lineTo(x - 26 * s, y - 34 * s); g.lineTo(x + 10 * s, y - 44 * s); g.lineTo(x + 40 * s, y - 14 * s); g.lineTo(x + 46 * s, y); g.closePath(); g.fill(); g.stroke(); }
function stoneBall(x, y, r = 22) { g.fillStyle = "#8a8172"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .3, 0, 7); g.fill(); }
function splash(x, y, p, s = 1) { if (p <= 0 || p >= 1) return; g.save(); g.globalAlpha = 1 - p; g.fillStyle = "#fff"; for (let j = 0; j < 9; j++) { const a = -Math.PI * (.15 + .7 * j / 8); const r = 30 + 120 * eo(p) * s; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 1.3 + 60 * p * p, 10 * s, 0, 7); g.fill(); } g.restore(); }
function sambuca(x, y, lad, t, sc = 4.2) { ship(x + 70, y + 16, -1, ROM, sc, t); ship(x, y, -1, ROM, sc, t);
  const bx = x - 10, by = y - 30, tx = lerp(x + 180, WX + 6, lad), ty = lerp(y - 60, WTOP + 10, lad); g.save(); g.strokeStyle = "#6b4a2a"; g.lineWidth = 9; g.lineCap = "round";
  const nx = -(ty - by), ny = tx - bx, nl = Math.hypot(nx, ny); const ox = nx / nl * 18, oy = ny / nl * 18; g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.moveTo(bx + ox, by + oy); g.lineTo(tx + ox, ty + oy); g.stroke();
  g.lineWidth = 5; for (let j = 1; j < 12; j++) { const f = j / 12; g.beginPath(); g.moveTo(lerp(bx, tx, f), lerp(by, ty, f)); g.lineTo(lerp(bx, tx, f) + ox, lerp(by, ty, f) + oy); g.stroke(); }
  if (lad > .5) { for (let j = 0; j < 3; j++) { const f = .45 + j * .15; person(lerp(bx, tx, f) + 10, lerp(by, ty, f) - 4, 1.8, { tunic: ROM, hat: "helm", crest: ROM }); } } g.restore(); }
// o: ships[{x,y,sc,rot,lift}], sam{x,lad}, cat{p,tx}, arrows, crane{a,len,stone,claw,grab}, night, land, rope, mirror, runners
function sv(t, o = {}) {
  const night = o.night || 0; const sky = g.createLinearGradient(0, 0, 0, SEA); sky.addColorStop(0, mix("#f3dfb6", "#1d2340", night)); sky.addColorStop(1, mix("#e7c48f", "#2d3352", night)); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.save(); g.translate(DX * .2, DY * .2);
  if (o.land) { g.fillStyle = mix("#c9a873", "#3a3a40", night); g.fillRect(-100, SEA - 20, W + 200, H); }
  else { g.fillStyle = C.sea; g.fillRect(-100, SEA, W + 200, H); waves(SEA + 20, t, 1, C.seaDeep); waves(SEA + 140, t * .8, .6, C.seaDeep); }
  // Mauer + Zinnen
  g.fillStyle = mix("#d2bd92", "#55536a", night); g.strokeStyle = C.ink; g.lineWidth = 4; g.fillRect(-60, WTOP, WX + 60, SEA - WTOP + 40); g.strokeRect(-60, WTOP, WX + 60, SEA - WTOP + 40);
  for (let x = -40; x < WX; x += 56) { g.fillRect(x, WTOP - 38, 32, 40); g.strokeRect(x, WTOP - 38, 32, 40); }
  g.strokeStyle = "rgba(59,42,26,.25)"; g.lineWidth = 2; for (let y = WTOP + 40; y < SEA; y += 46) { g.beginPath(); g.moveTo(-60, y); g.lineTo(WX, y); g.stroke(); for (let x = ((y / 46) % 2) * 40 - 60; x < WX; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 46); g.stroke(); } }
  if (o.tower) { g.fillStyle = mix("#d2bd92", "#55536a", night); g.strokeStyle = C.ink; g.lineWidth = 4; g.fillRect(120, WTOP - 220, 180, 220); g.strokeRect(120, WTOP - 220, 180, 220); for (let x = 124; x < 300; x += 50) { g.fillRect(x, WTOP - 254, 30, 36); g.strokeRect(x, WTOP - 254, 30, 36); } }
  // Schießscharten
  if (o.slits) { g.fillStyle = "#2b1d10"; for (let y = 640; y < 1020; y += 90) g.fillRect(WX - 10, y, 10, 34); }
  if (!o.land) { rock(WX + 40, SEA + 10, 1.1); rock(WX + 120, SEA + 30, .8); }
  // Katapult auf der Mauer
  if (o.cat) { const arm = o.cat.p > 0 && o.cat.p < .3 ? -1.2 * eo(o.cat.p / .3) : o.cat.p >= .3 ? -1.2 : 0; g.save(); g.translate(150, WTOP - 40); g.fillStyle = "#7a5530"; g.strokeStyle = C.ink; g.lineWidth = 3; g.fillRect(-60, -10, 120, 24); g.strokeRect(-60, -10, 120, 24);
    g.rotate(arm - .2); g.fillRect(-8, -110, 16, 110); g.strokeRect(-8, -110, 16, 110); g.restore();
    const p = o.cat.p; if (p > .3 && p < .95) { const f = (p - .3) / .65; const x = lerp(150, o.cat.tx, f), y = lerp(WTOP - 150, SEA - 10, f) - Math.sin(f * Math.PI) * 420; stoneBall(x, y, 20); } if (p >= .95) splash(o.cat.tx, SEA, (p - .95) / .05 * .3 + .2); }
  // Schiffe
  for (const s of o.ships || []) { g.save(); g.translate(s.x, s.y || SEA - 8); g.rotate(s.rot || 0); g.globalAlpha = 1 - (s.sink || 0); ship(0, (s.sink || 0) * 80, s.dir || -1, ROM, (s.sc || 2.4) * 1.8, t, { wake: s.wake }); g.restore(); }
  if (o.sam) sambuca(o.sam.x, SEA - 8, o.sam.lad, t);
  // Pfeile aus den Scharten
  if (o.arrows > 0) { for (let j = 0; j < 8; j++) { const ph = (o.arrows * 2.5 + j * .37) % 1; const y0 = 657 + (j % 5) * 90; const x = WX + ph * 520; g.save(); g.globalAlpha = Math.min(1, ph * 6) * (1 - ph * .6); g.translate(x, y0 + ph * ph * 160); g.rotate(Math.atan2(ph * 320, 520)); g.scale(2, 2); g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-34, 0); g.lineTo(10, 0); g.stroke(); g.fillStyle = C.ink; g.beginPath(); g.moveTo(16, 0); g.lineTo(4, -6); g.lineTo(4, 6); g.closePath(); g.fill(); g.restore(); } }
  // Kran mit Stein oder Kralle
  if (o.crane) { const c = o.crane, px = 250, py = WTOP - 30, Lr = 360; const tx = px + Math.cos(c.a) * Lr, ty = py + Math.sin(c.a) * Lr;
    g.strokeStyle = "#5a3d22"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(px - Math.cos(c.a) * 90, py - Math.sin(c.a) * 90); g.lineTo(tx, ty); g.stroke(); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
    g.fillStyle = "#5a3d22"; g.beginPath(); g.moveTo(px - 30, WTOP); g.lineTo(px, py); g.lineTo(px + 30, WTOP); g.closePath(); g.fill(); g.stroke();
    const ey = ty + c.len; g.strokeStyle = "#3b2a1a"; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx, ey); g.stroke();
    if (c.stone) stoneBall(tx, ey + 30, 38);
    if (c.claw) { g.save(); g.translate(tx, ey); g.strokeStyle = "#3c3f44"; g.lineWidth = 12; g.lineCap = "round"; const op = c.open === undefined ? 1 : c.open; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * (30 + 20 * op), 30, sd * (10 + 18 * op), 64); g.stroke(); } g.restore(); } }
  if (o.drop) { const d = o.drop; if (d.p > 0 && d.p < 1) stoneBall(d.x, lerp(d.y0, SEA - 40, d.p * d.p), 38); splash(d.x, SEA - 20, (d.p - 1) * 2, 1.3); }
  // Seil über der Mauer (Landseite) + fliehende Römer
  if (o.rope > 0) { g.strokeStyle = "#7a5530"; g.lineWidth = 12; g.beginPath(); g.moveTo(240, WTOP - 60); g.lineTo(250 + 60 * o.rope, WTOP - 60 + 380 * o.rope); g.stroke(); g.fillStyle = "#7a5530"; g.fillRect(200, WTOP - 80, 90, 24); pulse(250 + 60 * o.rope, WTOP - 60 + 380 * o.rope, t, "#ffd84d", 40); }
  if (o.runners !== undefined) { for (let j = 0; j < 5; j++) { const r = o.runners; const x = 470 + j * 75 + (r > 0 ? r * (260 + j * 40) : 0) - (j > 2 ? 120 : 0); const y = SEA + 120 + (j % 2) * 70; person(Math.min(x, 860), y, 3, { tunic: ROM, hat: "helm", crest: ROM, dir: r > 0 ? 1 : -1 }); if (r > 0 && j % 2 === 0) bubble(Math.min(x, 820) - 20, y - 190, "!", clamp(r * 4), 40); } }
  // Brennspiegel (Legende)
  if (o.mirror > 0) { g.save(); g.globalAlpha = o.mirror; g.strokeStyle = "rgba(255,230,120,.8)"; g.lineWidth = 6; for (let j = 0; j < 6; j++) { g.beginPath(); g.moveTo(40 + j * 45, WTOP - 50); g.lineTo(640, SEA - 50); g.stroke(); } g.fillStyle = "#e0e6ea"; for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(40 + j * 45, WTOP - 60, 18, 26, 0, 0, 7); g.fill(); g.stroke(); } g.restore(); }
  if (o.climb > 0) { for (let j = 0; j < 2; j++) { const lx = 420 + j * 110; g.strokeStyle = "#6b4a2a"; g.lineWidth = 8; g.beginPath(); g.moveTo(lx, SEA); g.lineTo(306, WTOP - 210); g.moveTo(lx + 18, SEA); g.lineTo(306 + 18, WTOP - 210); g.stroke();
    for (let q = 0; q < 3; q++) { const f = clamp(o.climb * 1.3 - q * .2 - j * .1); if (f <= 0) continue; person(lerp(lx, 316, f) + 14, lerp(SEA, WTOP - 210, f), 1.3, { tunic: ROM, hat: "helm", crest: ROM }); } } }
  if (night > 0) { g.fillStyle = `rgba(10,12,30,${.35 * night})`; g.fillRect(-100, -100, W + 200, H + 200); g.fillStyle = "#f4f1e8"; g.beginPath(); g.arc(720, 330, 46, 0, 7); g.fill(); }
  g.restore(); }
// Archimedes (Ganzfigur, alt, weißer Bart) + Sandzeichnung
function archi(x, y, s, bend = 0) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(bend * .35); man(0, 0, 1, { tunic: "#f2efe6", beard: "#e8e8e8", hair: "#d8d8d8", cloak: true }); g.restore(); }
function sandCircles(x, y, s, p) { g.save(); g.translate(x, y); g.scale(s, s * .45); g.strokeStyle = "#7a6440"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 90, 0, Math.PI * 2 * clamp(p * 1.5)); g.stroke(); if (p > .5) { g.strokeRect(-64, -64, 128, 128); g.beginPath(); g.moveTo(-90, 0); g.lineTo(90, 0); g.moveTo(0, -90); g.lineTo(0, 90); g.stroke(); } g.restore(); }
function sphereCyl(x, y, s, p) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = C.ink; g.lineWidth = 6; const q = ez(clamp(p));
  g.beginPath(); g.ellipse(0, -110, 110, 30, 0, 0, Math.PI * 2 * q); g.stroke(); g.beginPath(); g.moveTo(-110, -110); g.lineTo(-110, -110 + 220 * q); g.moveTo(110, -110); g.lineTo(110, -110 + 220 * q); g.stroke();
  g.beginPath(); g.ellipse(0, 110, 110, 30, 0, 0, Math.PI * q); g.stroke(); g.fillStyle = "rgba(47,95,138,.25)"; g.beginPath(); g.arc(0, 0, 108 * ramp(p, .4, 1), 0, 7); g.fill(); g.stroke(); g.restore(); }
function cityMap(cam, col, t, o = {}) { regionBase(cam, o.dark || 0); const [x, y] = pj(cam, PL.syracuse[0], PL.syracuse[1]);
  g.save(); g.strokeStyle = col; g.lineWidth = 7; g.setLineDash([16, 10]); g.beginPath(); g.ellipse(x - 70, y - 120, 210, 150, -.3, 0, 7); g.stroke(); g.restore(); tag(cam, "syracuse", 1, col); flag(x - 120, y - 220, col, 1.4, t); return [x, y]; }

function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { const back = ez(ramp(t, WT(0, 13) - .2, BE(0))); const z = lerp(1.3, 1, eo(t / .45)); g.save(); g.translate(470, 900); g.scale(z, z); g.translate(-470, -900);
      const adv = ez(ramp(t, 0, WT(0, 9))) * (1 - back);
      sv(t, { ships: [{ x: lerp(820, 560, adv), sc: 2.2, wake: true }, { x: lerp(980, 760, adv), y: SEA + 90, sc: 2.5 }, { x: lerp(700, 440, adv), y: SEA + 190, sc: 2.8, rot: back * -1.2, sink: back * .4 }],
        crane: { a: -.35, len: 300, claw: true, open: .3 }, cat: { p: ramp(t, .1, 1.6), tx: 640 } }); g.restore(); splash(600, SEA, ramp(t, 1.5, 2.3));
      counter(t < WT(0, 7) ? "60" : "1", t < WT(0, 7) ? "ROMAN WARSHIPS" : "OLD MAN", 1, 470, 290, t < WT(0, 7) ? ROM : GRK);
      if (t > WT(0, 14) - .1) header("?", 1, 1, 1180, 240 * eo(ramp(t, WT(0, 14) - .1, WT(0, 14) + .2)) + 1); return; }
    case 1: { const cam = cm(K.sic, K.wide, ez(ramp(lt, 0, 1.3))); regionBase(cam); tag(cam, "rome", 1, ROM); tag(cam, "carthage", 1, PUN); const sw = ramp(t, WT(1, 13) - .2, WT(1, 13) + .2);
      const [sx, sy] = tag(cam, "syracuse", 1, mix(GRK, PUN, sw)); flag(sx - 40, sy - 70, mix(GRK, PUN, sw), 1.1, t); if (sw > 0) { const [cx, cy] = pj(cam, PL.carthage[0], PL.carthage[1]); dashedPath([[sx, sy], [lerp(sx, cx, .5), sy + 60], [cx, cy]], sw, PUN, 6); }
      counter("214 BC", "", ramp(lt, .05, .35), 470, 400); stamp("ROME vs CARTHAGE", ramp(t, WT(1, 3) - .1, WT(1, 3) + .25) * (1 - ramp(t, WT(1, 10) - .3, WT(1, 10))), 470, 1230, -.06, C.ink, 52); return; }
    case 2: { const cam = cm(K.wide, K.syr, ez(ramp(t, WT(2, 9), WT(2, 13)))); const [x, y] = cityMap(cam, PUN, t); med(470, 560, .9, ramp(t, WT(2, 3) - .3, WT(2, 3)) * (1 - ramp(t, WT(2, 10), WT(2, 11))), "MARCELLUS", { hat: "helm", crest: ROM, robe: ROM, tagCol: ROM });
      const p = ez(ramp(t, WT(2, 13), BE(2))); if (p > 0) { dashedPath([[x - 400, y - 420], [x - 330, y - 260], [x - 220, y - 150]], p, ROM, 9); dashedPath([[x + 300, y - 420], [x + 260, y - 220], [x + 120, y - 90]], p, ROM, 9); fleet(x + 220, y - 120 + (1 - p) * -200, 4, t, 1.1, -1, ROM); }
      stamp("LAND + SEA", ramp(t, WT(2, 14) - .1, WT(2, 14) + .25), 470, 1230, -.06, ROM); return; }
    case 3: { sv(t, { sam: { x: lerp(820, 560, ez(ramp(lt, 0, d * .6))), lad: ez(ramp(t, WT(3, 10) - .4, BE(3))) } }); banner("SAMBUCA · LADDER SHIPS", ramp(t, WT(3, 3) - .2, WT(3, 4)), 250);
      counter("2 SHIPS = 1 LADDER", "", ramp(t, WT(3, 5) - .1, WT(3, 7)) * (1 - ramp(t, WT(3, 10) - .2, WT(3, 10))), 470, 1240 - 20, ROM); return; }
    case 4: { sv(t, { night: .1 }); g.fillStyle = "rgba(43,30,18,.35)"; g.fillRect(0, 0, W, H); archi(470, 1080, 6 * lerp(.92, 1, ez(k)));
      counter("~75", "YEARS OLD", ramp(t, WT(4, 8) - .1, WT(4, 8) + .3) * (1 - ramp(t, WT(4, 12) - .2, WT(4, 12))), 470, 420, C.ink);
      med(470, 400, 1.0, ramp(t, WT(4, 13) - .3, WT(4, 13)), "ARCHIMEDES", { beard: "#e8e8e8", hair: "#d8d8d8", robe: "#f2efe6", tagCol: GRK }); return; }
    case 5: { sv(t, { night: .1 }); card(470, 900, 680, 640, ramp(lt, 0, .3), (w, h) => { g.fillStyle = "#e9dcbc"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); g.strokeStyle = "#4a6a8a"; g.lineWidth = 8; const p = ramp(lt, .1, d);
        g.beginPath(); g.moveTo(-220, 200); g.lineTo(-220, 200 - 300 * clamp(p * 3)); g.lineTo(-220 + 360 * clamp(p * 3 - 1), -100 - 60 * clamp(p * 3 - 1)); g.stroke(); if (p > .66) { g.beginPath(); g.moveTo(140, -160); g.lineTo(140, 60); g.stroke(); g.beginPath(); g.moveTo(140, 60); g.quadraticCurveTo(110, 100, 120, 130); g.moveTo(140, 60); g.quadraticCurveTo(170, 100, 160, 130); g.stroke(); }
        for (const [cx, cy, r] of [[-120, 150, 70], [10, 100, 44]]) { g.save(); g.translate(cx, cy); g.rotate(t * (r > 30 ? 1 : -1.5)); g.beginPath(); for (let q = 0; q < 16; q++) { const a = q / 16 * Math.PI * 2; const rr2 = q % 2 ? r : r + 10; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.closePath(); g.stroke(); g.restore(); }
        cardTxt("MACHINES", -h / 2 + 60, 34, "#4a6a8a"); }); stamp("FOR WAR", ramp(t, WT(5, 5) - .1, WT(5, 5) + .25), 600, 500, -.08, GRK); return; }
    case 6: { const cp = ramp(t, WT(6, 7) - .2, WT(6, 9) + .2); sv(t, { ships: [{ x: lerp(900, 780, k), sc: 2.0, wake: true }, { x: lerp(1000, 860, k), y: SEA + 120, sc: 2.3, wake: true }], cat: { p: cp, tx: 780 } });
      banner("MOVE 1 · CATAPULTS", ramp(lt, 0, .3), 250); stamp("HIT", ramp(t, WT(6, 9), WT(6, 9) + .25), 640, 760, -.08); measure(WX, 1300, 760, 1300, ramp(t, WT(6, 12) - .3, WT(6, 13)), ""); return; }
    case 7: { const cl = ez(ramp(lt, 0, WT(7, 8) - BS(7))); sv(t, { slits: true, ships: [{ x: lerp(760, 520, cl), sc: 2.4, wake: true }, { x: lerp(880, 660, cl), y: SEA + 120, sc: 2.6, wake: true }], arrows: t > WT(7, 10) - .1 ? (t - WT(7, 10)) : 0 });
      banner("MOVE 2 · ARROW SLITS", ramp(lt, 0, .3), 250); stamp("TOO CLOSE", ramp(t, WT(7, 5) - .1, WT(7, 5) + .25) * (1 - ramp(t, WT(7, 9), WT(7, 10))), 600, 560, -.08, ROM, 54);
      card(640, 560, 300, 220, ramp(t, WT(7, 19) - .3, WT(7, 19)), (w, h) => { g.fillStyle = "#d2bd92"; g.fillRect(-w / 2 + 20, -h / 2 + 30, w - 40, h - 50); g.fillStyle = "#2b1d10"; g.fillRect(-12, -40, 24, 80); cardTxt("A HAND WIDE", -h / 2 + 4, 24, C.ink); }); return; }
    case 8: { const sw = ez(ramp(t, WT(8, 8), WT(8, 10))); const dr = ramp(t, WT(8, 12), WT(8, 14) + .1); const tx = 250 + Math.cos(lerp(-1.2, -.15, sw)) * 360;
      sv(t, { sam: { x: 560, lad: dr > .9 ? lerp(1, .4, ramp(t, WT(8, 14), BE(8))) : 1 }, crane: { a: lerp(-1.2, -.15, sw), len: 120, stone: dr <= 0 }, drop: { x: tx, y0: WTOP - 30 + Math.sin(-.15) * 360 + 150, p: dr + ramp(t, WT(8, 14), BE(8)) } });
      banner("MOVE 3 · CRANES", ramp(lt, 0, .3), 250); if (dr >= 1) { flash(t, WT(8, 14)); stamp("CRUSHED", ramp(t, WT(8, 14), WT(8, 14) + .25), 600, 560, -.08); } return; }
    case 9: { const dn = ez(ramp(t, WT(9, 6) - .3, BE(9))); sv(t, { ships: [{ x: 560, sc: 2.6 }], crane: { a: -.2, len: lerp(80, 430, dn), claw: true, open: 1 } }); banner("MOVE 4 · THE CLAW", ramp(lt, 0, .3), 250); flash(t, WT(9, 8) - .05);
      counter("IRON CLAW", "", ramp(t, WT(9, 8) - .1, WT(9, 8) + .3), 470, 1250 - 20, C.ink); return; }
    case 10: { const lift = ez(ramp(t, WT(10, 1) - .1, WT(10, 12))), rel = ramp(t, WT(10, 15) - .1, BE(10)); const tipx = 250 + Math.cos(-.2) * 360, tipy = WTOP - 30 + Math.sin(-.2) * 360;
      const bowY = lerp(SEA - 20, SEA - 420, lift); const fall = rel * rel; const sy = lerp(bowY, SEA + 30, fall);
      sv(t, { crane: { a: -.2, len: rel > 0 ? bowY - tipy - 60 - rel * 120 : bowY - tipy - 60, claw: true, open: rel > 0 ? 1 : .2 } });
      g.save(); g.translate(DX * .2, DY * .2); g.translate(tipx, sy); g.rotate(lerp(0, -1.2, lift) + fall * -1.2); ship(40 * 4.6, 0, -1, ROM, 4.6, t); g.restore();
      if (rel > .9) splash(tipx + 120, SEA, ramp(t, BE(10) - .1, BE(10) + .6), 1.5);
      stamp("LIFTED", ramp(t, WT(10, 7), WT(10, 7) + .25) * (1 - rel), 470, 290, -.08, GRK); flash(t, WT(10, 15)); return; }
    case 11: { sv(t, { ships: [{ x: 480, sc: 2.6, rot: 2.6, sink: ramp(lt, 0, d) * .6 }, { x: 700, y: SEA + 100, sc: 2.4, rot: -.7, sink: ramp(t, WT(11, 7), BE(11)) }, { x: 380, y: SEA + 20, sc: 2.2, rot: .5 }] }); splash(480, SEA, ramp(lt, 0, .8)); splash(700, SEA + 100, ramp(t, WT(11, 7), WT(11, 7) + .8));
      stamp("SUNK", ramp(t, WT(11, 8) - .1, WT(11, 8) + .25), 600, 560, -.08); return; }
    case 12: { sv(t, { land: true, rope: ramp(t, WT(12, 11) - .2, WT(12, 12) + .2), runners: t > WT(12, 18) - .2 ? ez(ramp(t, WT(12, 18) - .2, BE(12))) : 0 }); banner("ON LAND", ramp(lt, 0, .3), 250);
      counter("A ROPE", "WAS ENOUGH", ramp(t, WT(12, 11) - .1, WT(12, 12)) * (1 - ramp(t, WT(12, 17) - .3, WT(12, 17))), 640, 560, ROM); stamp("RUN!", ramp(t, WT(12, 18) - .1, WT(12, 18) + .25), 600, 560, -.08, ROM, 80); return; }
    case 13: { const cam = K.syr; const [x, y] = cityMap(cam, PUN, t); const ring = ez(ramp(t, WT(13, 4), WT(13, 7)));
      for (let j = 0; j < 9; j++) { const a = -2.9 + j * .32 * ring; g.save(); g.globalAlpha = ring; pawn(x - 70 + Math.cos(a) * 330, y - 120 + Math.sin(a) * 260, 1.3, ROM); g.restore(); } fleet(x + 230, y + 60, 5, t, 1, -1, ROM);
      header("SIEGE", ramp(lt, 0, .3), 1, 300, 110); const yr = ramp(t, WT(13, 9), BE(13)); counter(yr < .5 ? "214 BC" : "212 BC", "2 YEARS", ramp(t, WT(13, 12) - .2, WT(13, 12) + .2), 470, 1220, ROM); return; }
    case 14: { const fade = ramp(t, WT(14, 8), WT(14, 9)); sv(t, { ships: [{ x: 640, sc: 2.6 }], mirror: ramp(lt, .1, .5) * (1 - fade * .7) }); if (t < WT(14, 8)) fireAt(640, SEA - 60, 1.2 * ramp(t, WT(14, 4), WT(14, 7)), t, 3);
      counter("CENTURIES LATER", "LUCIAN · GALEN · TZETZES", ramp(t, WT(14, 12) - .1, WT(14, 12) + .3) * (1 - ramp(t, WT(14, 15) - .2, WT(14, 15))), 470, 330, C.ink); stamp("LEGEND", ramp(t, WT(14, 16) - .1, WT(14, 16) + .25), 470, 560, -.08, "#666", 90); return; }
    case 15: { const nt = ramp(t, WT(15, 11) - .4, WT(15, 12)); sv(t, { land: true, tower: true, night: nt, climb: ramp(t, WT(15, 13), BE(15) + .5) });
      if (nt < 1) { for (let j = 0; j < 5; j++) { const fx = 40 + j * 55; g.save(); g.globalAlpha = 1 - nt; g.fillStyle = "#e9b949"; g.beginPath(); g.arc(fx, WTOP - 290 + Math.sin(t * 6 + j) * 6, 9, 0, 7); g.fill(); g.restore(); } }
      counter("212 BC", "", ramp(lt, 0, .3) * (1 - ramp(t, WT(15, 5), WT(15, 6))), 620, 420, C.ink); stamp("FESTIVAL", ramp(t, WT(15, 7) - .1, WT(15, 7) + .25) * (1 - nt), 600, 640, -.08, GRK); stamp("TOWER", ramp(t, WT(15, 18) - .1, WT(15, 18) + .25), 640, 1240 - 20, -.08, ROM); return; }
    case 16: { const cam = K.syr; const fl = ramp(lt, 0, .5); cityMap(cam, mix(PUN, ROM, fl), t); flash(t, BS(16) + .05); stamp("FALLS", ramp(lt, .05, .3) * (1 - ramp(t, WT(16, 2) - .2, WT(16, 2))), 470, 560, -.08, ROM, 80);
      med(470, 560, .9, ramp(t, WT(16, 2) - .3, WT(16, 2)), "MARCELLUS", { hat: "helm", crest: ROM, robe: ROM, tagCol: ROM }); bubble(640, 430, "ALIVE!", ramp(t, WT(16, 10) - .1, WT(16, 10) + .2), 40); return; }
    case 17: { const kill = ramp(t, WT(17, 13) - .1, WT(17, 13) + .3); g.fillStyle = "#e6cf9f"; g.fillRect(0, 0, W, H); g.fillStyle = "#d9bf8a"; g.fillRect(0, 1180, W, H);
      sandCircles(430, 1260, 2.2, ramp(lt, 0, d * .7)); archi(260, 1220, 5, .5 + kill * .8);
      const sx = lerp(950, 600, ez(ramp(t, WT(17, 4), WT(17, 12)))); person(Math.min(sx, 820), 1230, 5, { tunic: ROM, hat: "helm", crest: ROM, dir: -1 });
      flash(t, WT(17, 13)); med(470, 560, .85, ramp(t, WT(17, 13) - .2, WT(17, 13)), "ARCHIMEDES", { beard: "#e8e8e8", hair: "#d8d8d8", robe: "#f2efe6", tagCol: GRK, cross: ramp(t, WT(17, 13), WT(17, 14) + .2) });
      counter("212 BC", "", ramp(lt, 0, .3) * (1 - ramp(t, WT(17, 12) - .3, WT(17, 12))), 470, 400); return; }
    case 18: { regionBase(K.syr, .25); card(470, 960, 600, 620, ramp(lt, 0, .3), (w, h) => { g.fillStyle = "#cfc6b4"; g.strokeStyle = C.ink; g.lineWidth = 4; g.fillRect(-150, -120, 300, 300); g.strokeRect(-150, -120, 300, 300); g.beginPath(); g.moveTo(-170, -120); g.lineTo(0, -210); g.lineTo(170, -120); g.closePath(); g.fill(); g.stroke();
        const cut = ramp(t, WT(18, 13), BE(18)); g.fillStyle = "#4f7a3a"; const rr3 = rnd(7); for (let j = 0; j < 26; j++) { const bx = (rr3() - .5) * 420, by = -120 + rr3() * 300; if (rr3() < cut) continue; g.beginPath(); g.arc(bx, by, 26 + rr3() * 24, 0, 7); g.fill(); }
        if (cut > .5) sphereCyl(0, 30, .5, cut * 2 - 1); cardTxt("TOMB OF ARCHIMEDES", h / 2 - 50, 26, C.ink); });
      counter("75 BC", "137 YEARS LATER", ramp(lt, 0, .3) * (1 - ramp(t, WT(18, 5) - .3, WT(18, 5))), 470, 420, C.ink); med(470, 420, .85, ramp(t, WT(18, 5) - .2, WT(18, 5)), "CICERO", { robe: "#f2efe6", tagCol: ROM }); return; }
    case 19: { const bk = ez(ramp(lt, d - 1.3, d - .1)); if (bk < .5) { regionBase(K.syr, .25);
        card(470, 900, 560, 620, ramp(lt, 0, .3), (w, h) => { sphereCyl(0, -20, 1, ramp(lt, 0, WT(19, 6) - BS(19))); cardTxt("SPHERE = 2/3 CYLINDER", h / 2 - 60, 26, GRK); });
        counter("2 YEARS", "ONE OLD MAN VS ROME", ramp(t, WT(19, 17) - .1, WT(19, 17) + .3), 470, 420, GRK); }
      else { sv(t, { ships: [{ x: 820, sc: 2.2 }, { x: 980, y: SEA + 90, sc: 2.5 }, { x: 700, y: SEA + 190, sc: 2.8 }], crane: { a: -.35, len: 300, claw: true, open: .3 } }); counter("60", "ROMAN WARSHIPS", 1, 470, 290, ROM); } return; }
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
