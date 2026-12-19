// Odyssee (Sage) im Kartenformat, 19.12.2026. Helfer aus Vorlage tyrus.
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


// ================= ODYSSEE (Homer, Odyssee 5-12, 17, 21-23) =================
// Orte nur traditionell zugeordnet (Britannica "Geography of the Odyssey") -> auf der Karte mit "?".
const COSO = Math.cos(38 * Math.PI / 180);
let DX = 0, DY = 0; // langsame Dauer-Drift der Karte (gegen Standbilder)
function pj(cam, lon, lat) { return [470 + DX + (lon - cam.lon) * COSO * cam.s, 860 + DY - (lat - cam.lat) * cam.s]; }
function cm(a, b, k) { return { lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), s: lerp(a.s, b.s, k) }; }
const PL = { troy: [26.24, 39.96, "TROY"], ismaros: [25.55, 40.95, "CICONES"], lotus: [10.9, 33.8, "LOTUS-EATERS ?"], cyclops: [15.0, 37.75, "CYCLOPS ?"],
  aeolia: [14.95, 38.47, "AEOLUS ?"], ithaca: [20.67, 38.37, "ITHACA"], laes: [13.6, 41.27, "GIANTS ?"], circe: [12.95, 40.9, "CIRCE ?"], dead: [14.07, 40.84, "THE DEAD ?"],
  sirens: [14.43, 40.58, "SIRENS ?"], scylla: [15.63, 38.25, "SCYLLA ?"], sun: [15.0, 37.1, "THRINACIA ?"], ogygia: [14.25, 36.05, "CALYPSO ?"], scheria: [19.9, 39.62, "PHAEACIANS ?"] };
const LEGS = [
  [[26.12, 39.98], [25.95, 40.45], [25.55, 40.82]],                                                  // 0 Troja -> Kikonen
  [[25.55, 40.82], [25.2, 39.2], [24.75, 38.25], [24.0, 37.15], [23.3, 36.25], [21.8, 35.5], [18.5, 34.6], [14.5, 33.95], [11.25, 33.85]], // 1 -> Lotophagen
  [[11.25, 33.85], [12.8, 35.2], [14.6, 36.3], [15.45, 36.9], [15.3, 37.6]],                          // 2 -> Kyklop
  [[15.3, 37.6], [15.5, 38.05], [15.62, 38.28], [15.45, 38.5], [15.08, 38.55]],                       // 3 -> Aiolos
  [[15.08, 38.55], [15.62, 38.28], [16.0, 37.75], [17.6, 37.9], [19.6, 38.1], [20.45, 38.3]],         // 4 -> vor Ithaka
  [[20.45, 38.3], [19.0, 38.7], [17.2, 38.9], [15.9, 38.8], [15.08, 38.6]],                           // 5 zurückgeweht
  [[15.08, 38.6], [14.5, 39.5], [13.9, 40.5], [13.62, 41.15]],                                        // 6 -> Laistrygonen
  [[13.62, 41.15], [13.0, 40.95]],                                                                    // 7 -> Kirke
  [[13.0, 40.95], [13.7, 40.72], [14.02, 40.78]],                                                     // 8 -> Totenreich
  [[14.02, 40.78], [14.2, 40.6], [14.4, 40.53]],                                                      // 9 -> Sirenen
  [[14.4, 40.53], [15.2, 39.8], [15.6, 38.9], [15.62, 38.3]],                                         // 10 -> Skylla
  [[15.62, 38.28], [15.45, 37.7], [15.35, 37.15], [15.25, 36.95]],                                    // 11 -> Helios
  [[15.25, 36.95], [14.8, 36.3], [14.35, 36.08]],                                                     // 12 -> Ogygia (treibend)
  [[14.35, 36.08], [16.5, 37.2], [18.8, 38.7], [19.75, 39.45]],                                       // 13 Floß -> Scheria
  [[19.9, 39.45], [20.3, 38.95], [20.6, 38.5]]];                                                      // 14 -> Ithaka
const SAIL = "#b23a2a", PHA = "#2f5f8a";
function regionBase(cam, dark = 0) {
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; const r = rnd(3);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); }
  const path = new Path2D();
  for (const ring of EMED) { ring.forEach(([lo, la], k) => { const [x, y] = pj(cam, lo, la); k ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22; g.lineJoin = "round"; g.stroke(path); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 8; g.stroke(path);
  g.fillStyle = C.land; g.fill(path); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(path); g.restore();
  const L = (lon, lat, txt, size, a = .55, col = C.ink) => { const [x, y] = pj(cam, lon, lat); if (x < -200 || x > W + 200 || y < -100 || y > H + 100) return; g.save(); g.globalAlpha = a; g.fillStyle = col; g.font = `700 ${size}px Cinzel`; g.textAlign = "center"; g.fillText(txt.split("").join(String.fromCharCode(8202)), x, y); g.restore(); };
  const fs = clamp(cam.s / 9, 22, 44);
  L(22.3, 39.4, "GREECE", fs); L(14.1, 37.55, "SICILY", fs * .8); L(16.4, 40.6, "ITALY", fs); L(9.5, 32.0, "AFRICA", fs); L(29.5, 39.2, "ASIA", fs * .9);
  L(18.2, 36.2, "MEDITERRANEAN", fs * .8, .5, "#e8f0f0"); L(25.0, 38.9, "AEGEAN", fs * .7, .5, "#e8f0f0");
  if (dark > 0) { g.fillStyle = `rgba(20,24,40,${.55 * dark})`; g.fillRect(0, 0, W, H); }
}
function legPts(cam, i) { return LEGS[i].map(([a, b]) => pj(cam, a, b)); }
// Route: alle Etappen < n voll, Etappe n anteilig; gibt Endpunkt zurück
function route(cam, n, prog, opt = {}) { let end = null;
  for (let i = 0; i <= Math.min(n, LEGS.length - 1); i++) { const p = i < n ? 1 : prog; if (p <= 0) continue; const col = i === 5 ? C.purple : i >= 13 && opt.pha ? PHA : C.red;
    end = dashedPath(legPts(cam, i), p, col, i === 5 ? 6 : 7, [16, 12], i === n); }
  return end; }
function legEnd(cam, i, p) { const pts = legPts(cam, i); if (p <= 0) return pts[0]; let L = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(p); for (let k = 1; k < pts.length; k++) { if (rem <= seg[k - 1]) { const f = rem / seg[k - 1]; return [lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f), pts[k][0] < pts[k - 1][0] ? -1 : 1]; } rem -= seg[k - 1]; } const a = pts[pts.length - 2], b = pts[pts.length - 1]; return [b[0], b[1], b[0] < a[0] ? -1 : 1]; }
function fleet(x, y, n, t, sc = .8, dir = 1, sail = SAIL) { const cols = Math.min(4, n); for (let j = 0; j < n; j++) { const cx = (j % cols) - (cols - 1) / 2, cy = Math.floor(j / cols); ship(x + cx * 46 * sc - cy * 14 * sc, y + cy * 36 * sc - 10 * sc, dir, sail, sc, t + j, { wake: true }); } }
function tags(cam, list, a = 1) { for (const k of list) { const [x, y] = pj(cam, PL[k][0], PL[k][1]); if (x > -50 && x < 900 && y > 380 && y < 1290) cityTag(x, y, PL[k][2], a, cam.s > 300 ? 1 : .8, k === "ithaca" || k === "troy" ? C.redD : C.label); } }
function hud(n, a = 1, extra) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); g.font = "900 34px Cinzel"; const txt = "SHIPS " + n + (extra ? "  ·  " + extra : ""); const w = g.measureText(txt).width + 50;
  g.fillStyle = "rgba(43,30,18,.85)"; rr(470 - w / 2, 352, w, 56, 12); g.fill(); g.fillStyle = n <= 1 ? "#ffd84d" : "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 470, 382); g.restore(); }
function pulse(x, y, t, col = C.red, r0 = 56) { g.save(); g.strokeStyle = col; g.lineWidth = 6; g.globalAlpha = .9; g.beginPath(); g.arc(x, y, r0 + 10 * Math.sin(t * 6), 0, 7); g.stroke(); g.restore(); }
function bubble(x, y, txt, a, size = 34) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); const s = lerp(.5, 1, back(a)); g.scale(s, s); g.font = `900 ${size}px Montserrat`; const w = g.measureText(txt).width + 40;
  g.fillStyle = "#fff"; g.strokeStyle = C.ink; g.lineWidth = 4; rr(-w / 2, -size, w, size * 1.9, 16); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-20, size * .9); g.lineTo(-34, size * 1.7); g.lineTo(4, size * .9); g.fill(); g.stroke();
  g.fillStyle = C.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, -size * .05); g.restore(); }
function storm(t, a, seed = 4) { if (a <= 0) return; const r = rnd(seed); g.save(); g.globalAlpha = a; g.strokeStyle = "rgba(240,245,255,.75)"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 26; i++) { const y = r() * H, ph = (t * (.6 + r() * .5) + r()) % 1, x = -200 + ph * (W + 400); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y - 30, x + 120, y + 30, x + 180, y); g.stroke(); } g.restore(); }
function lightning(x, y, s, a) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.fillStyle = "#ffe066"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath();
  g.moveTo(10, -160); g.lineTo(-40, 0); g.lineTo(0, 0); g.lineTo(-30, 150); g.lineTo(50, -30); g.lineTo(10, -30); g.lineTo(40, -160); g.closePath(); g.fill(); g.stroke(); g.restore(); }
function trident(x, y, s, a) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.scale(s, s); g.fillStyle = "#e9b949"; g.strokeStyle = C.ink; g.lineWidth = 4;
  g.fillRect(-7, -60, 14, 220); g.strokeRect(-7, -60, 14, 220); g.beginPath(); g.moveTo(-60, -120); g.lineTo(-60, -40); g.quadraticCurveTo(-60, -10, 0, -10); g.quadraticCurveTo(60, -10, 60, -40); g.lineTo(60, -120); g.lineTo(46, -90); g.lineTo(46, -40); g.quadraticCurveTo(46, -26, 0, -26); g.quadraticCurveTo(-46, -26, -46, -40); g.lineTo(-46, -90); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-8, -20); g.lineTo(-8, -150); g.lineTo(0, -175); g.lineTo(8, -150); g.lineTo(8, -20); g.fill(); g.stroke(); for (const sx of [-53, 53]) { g.beginPath(); g.moveTo(sx - 9, -118); g.lineTo(sx, -145); g.lineTo(sx + 9, -118); g.fill(); g.stroke(); } g.restore(); }
// Figuren (Seitenansicht, Buchzeichnungs-Look)
function man(x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s * (o.dir || 1), s); g.lineWidth = 3; g.strokeStyle = C.ink;
  g.fillStyle = o.tunic || "#c9a26b"; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-12, -48); g.lineTo(12, -48); g.lineTo(16, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#e9c29a"; g.beginPath(); g.arc(0, -62, 14, 0, 7); g.fill(); g.stroke();
  if (o.beard) { g.fillStyle = "#3b2414"; g.beginPath(); g.arc(4, -54, 9, 0, Math.PI); g.fill(); }
  if (o.pilos) { g.fillStyle = "#8a5a32"; g.beginPath(); g.moveTo(-14, -66); g.lineTo(0, -92); g.lineTo(14, -66); g.closePath(); g.fill(); g.stroke(); }
  else { g.fillStyle = o.hair || "#3b2414"; g.beginPath(); g.arc(0, -66, 14, Math.PI, 0); g.fill(); }
  g.fillStyle = C.ink; g.beginPath(); g.arc(6, -63, 2.2, 0, 7); g.fill(); if (o.ears) { g.fillStyle = "#fff"; g.beginPath(); g.arc(-2, -62, 4, 0, 7); g.fill(); g.stroke(); }
  if (o.cloak) { g.fillStyle = "#6b5a44"; g.beginPath(); g.moveTo(-16, -50); g.lineTo(16, -50); g.lineTo(20, -4); g.lineTo(-20, -4); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = "#5a3a20"; g.lineWidth = 4; g.beginPath(); g.moveTo(24, -70); g.lineTo(28, 2); g.stroke(); }
  g.restore(); }
function cyclops(x, y, s, o = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = C.ink; g.lineWidth = 5;
  g.fillStyle = "#8c6e4f"; g.beginPath(); g.moveTo(-90, 0); g.lineTo(-70, -200); g.lineTo(70, -200); g.lineTo(90, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#d8a77a"; g.beginPath(); g.ellipse(0, -270, 78, 82, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#4a2e18"; g.beginPath(); g.arc(0, -310, 70, Math.PI * 1.05, -.05 * Math.PI); g.fill(); g.beginPath(); g.ellipse(0, -215, 60, 30, 0, 0, Math.PI); g.fill();
  if (o.shut) { g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.moveTo(-34, -280); g.lineTo(34, -276); g.stroke(); g.fillStyle = "rgba(192,57,43,.8)"; g.beginPath(); g.arc(0, -278, 18, 0, 7); g.fill(); }
  else if (o.two) { for (const ex of [-30, 30]) { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(ex, -280, 20, 16, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.ink; g.beginPath(); g.arc(ex, -280, 8, 0, 7); g.fill(); } }
  else { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(0, -280, 34, 26, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.ink; g.beginPath(); g.arc(o.look || 0, -280, 13, 0, 7); g.fill(); }
  g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(-50, -305); g.lineTo(50, -305 - (o.angry ? 0 : 6)); g.stroke();
  if (o.mouth) { g.fillStyle = "#5a1a10"; g.beginPath(); g.ellipse(0, -232, 26 * o.mouth, 20 * o.mouth, 0, 0, 7); g.fill(); g.stroke(); }
  g.restore(); }
function sheep(x, y, s, t = 0) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = C.ink; g.lineWidth = 3; g.fillStyle = "#3b2a1a"; for (const lx of [-28, -12, 14, 28]) g.fillRect(lx, 0, 6, 30 + Math.sin(t * 8 + lx) * 3);
  g.fillStyle = "#f4efe2"; for (const [cx, cy, r] of [[-30, -10, 22], [-8, -20, 26], [18, -14, 24], [34, -2, 18], [0, 4, 26]]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = "#3b2a1a"; g.beginPath(); g.ellipse(56, -16, 16, 12, .3, 0, 7); g.fill(); g.restore(); }
function pig(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "#f2a7a0"; g.strokeStyle = C.ink; g.lineWidth = 3; for (const lx of [-20, -6, 10, 22]) { g.fillRect(lx, 8, 7, 18); g.strokeRect(lx, 8, 7, 18); }
  g.beginPath(); g.ellipse(0, 0, 38, 24, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(36, -8, 16, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(48, -6, 6, 8, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(28, -22); g.lineTo(34, -34); g.lineTo(40, -22); g.fill(); g.stroke(); g.fillStyle = C.ink; g.beginPath(); g.arc(38, -12, 2.5, 0, 7); g.fill(); g.restore(); }
function cow(x, y, s, dead = 0) { g.save(); g.translate(x, y); g.rotate(dead * Math.PI / 2 * .9); g.scale(s, s); g.fillStyle = "#e8e0cc"; g.strokeStyle = C.ink; g.lineWidth = 3;
  for (const lx of [-26, -12, 12, 24]) { g.fillRect(lx, 10, 7, 26); g.strokeRect(lx, 10, 7, 26); } g.beginPath(); g.ellipse(0, 0, 42, 22, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#7a4b2a"; g.beginPath(); g.ellipse(-10, -4, 12, 9, 0, 0, 7); g.fill(); g.fillStyle = "#e8e0cc"; g.beginPath(); g.ellipse(48, -12, 16, 13, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = "#e9b949"; g.lineWidth = 5; g.beginPath(); g.moveTo(44, -24); g.quadraticCurveTo(36, -44, 28, -40); g.moveTo(54, -24); g.quadraticCurveTo(62, -44, 70, -40); g.stroke(); g.restore(); }
function dog(x, y, s, wag, dim) { g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= 1 - dim * .45; g.fillStyle = "#9a6b3e"; g.strokeStyle = C.ink; g.lineWidth = 3;
  g.save(); g.translate(-46, -4); g.rotate(-.6 + Math.sin(wag) * .5); g.fillRect(-26, -4, 28, 8); g.strokeRect(-26, -4, 28, 8); g.restore();
  g.beginPath(); g.ellipse(0, 0, 50, 20, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(52, -8 + dim * 10, 20, 16, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#6b4426"; g.beginPath(); g.ellipse(44, -2 + dim * 10, 8, 14, .3, 0, 7); g.fill(); g.fillStyle = C.ink; g.beginPath(); g.arc(60, -12 + dim * 10, 2.8, 0, 7); g.fill(); g.restore(); }
function axe(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = C.ink; g.lineWidth = 3; g.fillStyle = "#8a5a32"; g.fillRect(-4, -10, 8, 90); g.strokeRect(-4, -10, 8, 90);
  g.fillStyle = "#b8bcc0"; g.beginPath(); g.moveTo(-34, -40); g.quadraticCurveTo(0, -24, 34, -40); g.lineTo(28, 8); g.quadraticCurveTo(0, -6, -28, 8); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f6ecd2"; g.beginPath(); g.arc(0, -16, 8, 0, 7); g.fill(); g.stroke(); g.restore(); }
function bow(x, y, s, strung) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = "#5a3a20"; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -120); g.quadraticCurveTo(70, 0, 0, 120); g.stroke();
  g.strokeStyle = "#e8e0cc"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -120); if (strung) g.lineTo(0, 120); else g.quadraticCurveTo(-30, 0, -10, 60); g.stroke(); g.restore(); }
function arrowAt(x, y, s, a = 1) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.strokeStyle = "#5a3a20"; g.lineWidth = 5; g.beginPath(); g.moveTo(-60, 0); g.lineTo(20, 0); g.stroke(); g.fillStyle = "#777"; g.beginPath(); g.moveTo(34, 0); g.lineTo(16, -9); g.lineTo(16, 9); g.fill(); g.fillStyle = C.red; g.fillRect(-64, -8, 14, 6); g.fillRect(-64, 2, 14, 6); g.restore(); }
function bigShip(x, y, s, t, o = {}) { g.save(); g.translate(x, y + Math.sin(t * 2) * 4); g.rotate(Math.sin(t * 1.6) * .03 + (o.tilt || 0)); g.scale(s, s); g.strokeStyle = C.ink; g.lineWidth = 4;
  g.fillStyle = "#6b4426"; g.beginPath(); g.moveTo(-170, -20); g.lineTo(170, -20); g.quadraticCurveTo(200, -40, 210, -80); g.lineTo(200, -20); g.quadraticCurveTo(160, 40, 0, 40); g.quadraticCurveTo(-150, 40, -190, -10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f6ecd2"; for (let k = -130; k <= 130; k += 40) { g.beginPath(); g.arc(k, 2, 6, 0, 7); g.fill(); g.stroke(); }
  g.strokeStyle = "#2b1a0c"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, -260); g.stroke(); if (!o.noSail) { g.fillStyle = o.sail || SAIL; g.lineWidth = 4; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-110, -250); g.lineTo(110, -250); g.quadraticCurveTo(124, -170, 110, -110); g.lineTo(-110, -110); g.quadraticCurveTo(-96, -170, -110, -250); g.fill(); g.stroke(); }
  g.restore(); }
function waves(y, t, a = 1, col = "#557a88") { g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 20) g.lineTo(x, y + Math.sin(x * .02 + t * 2.4) * 14); g.lineTo(W + 10, H); g.fill(); g.restore(); }
function medallion(x, y, s, a, name = "ODYSSEUS", who = "o") { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.scale(s * lerp(.4, 1, back(a)), s * lerp(.4, 1, back(a)));
  g.fillStyle = C.gold; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 5; g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.clip(); g.fillStyle = "#d8e6e8"; g.fillRect(-80, -80, 160, 160);
  g.fillStyle = who === "p" ? "#7b3f8f" : "#8e5b2e"; g.beginPath(); g.moveTo(-70, 80); g.quadraticCurveTo(-60, 26, 0, 22); g.quadraticCurveTo(60, 26, 70, 80); g.fill();
  g.fillStyle = "#e9c29a"; g.fillRect(-11, 8, 22, 26); g.beginPath(); g.ellipse(0, -12, 32, 38, 0, 0, 7); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
  if (who === "p") { g.fillStyle = "#3b2414"; g.beginPath(); g.arc(0, -24, 36, Math.PI * .95, Math.PI * 2.05); g.fill(); g.beginPath(); g.ellipse(-30, 6, 10, 30, 0, 0, 7); g.ellipse(30, 6, 10, 30, 0, 0, 7); g.fill(); g.fillStyle = "#f6ecd2"; g.beginPath(); g.moveTo(-40, -30); g.quadraticCurveTo(0, -70, 40, -30); g.lineTo(40, -40); g.quadraticCurveTo(0, -84, -40, -40); g.fill(); }
  else { g.fillStyle = "#3b2414"; for (const [hx, hy, hr] of [[-30, -16, 11], [30, -16, 11], [-24, 12, 12], [24, 12, 12], [-12, 24, 13], [12, 24, 13], [0, 28, 12]]) { g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.fill(); }
    g.fillStyle = "#8a5a32"; g.beginPath(); g.moveTo(-36, -30); g.quadraticCurveTo(-30, -84, 0, -92); g.quadraticCurveTo(30, -84, 36, -30); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#e9c29a"; g.fillRect(-14, 10, 28, 6); }
  g.fillStyle = "#2b1a0c"; g.beginPath(); g.arc(-12, -12, 4.5, 0, 7); g.arc(12, -12, 4.5, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-10.5, -13.5, 1.5, 0, 7); g.arc(13.5, -13.5, 1.5, 0, 7); g.fill();
  g.strokeStyle = "#2b1a0c"; g.lineWidth = 3; g.beginPath(); g.moveTo(-19, -22); g.lineTo(-6, -20); g.moveTo(19, -22); g.lineTo(6, -20); g.stroke(); if (who === "p") { g.beginPath(); g.arc(0, 6, 7, .3, Math.PI - .3); g.stroke(); }
  g.restore(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke();
  g.font = "800 26px Montserrat"; const w = g.measureText(name).width + 34; g.fillStyle = C.redD; rr(-w / 2, 82, w, 44, 10); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 0, 105); g.restore(); }
function cardTxt(txt, y, size = 30, col = C.ink) { g.fillStyle = col; g.font = `800 ${size}px Montserrat`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, y); }
function hall(w, h, n, fallen, t) { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40);
  for (const cx of [-150, -50, 50, 150]) { g.fillStyle = "#c9876a"; g.fillRect(cx - 9, -h / 2 + 30, 18, 26); }
  g.fillStyle = "#e67e22"; g.beginPath(); g.arc(0, -40, 26 + Math.sin(t * 9) * 3, 0, 7); g.fill(); g.strokeStyle = C.ink; g.stroke();
  const r = rnd(41); for (let i = 0; i < n; i++) { const x = -w / 2 + 50 + r() * (w - 100), y = -h / 2 + 80 + r() * (h - 130); if (Math.hypot(x, y + 40) < 44) continue; const f = clamp(fallen * 1.6 - i / 108 * .6);
    g.save(); g.translate(x, y); g.rotate(f * 1.4); pawn(0, 0, .55, f > .5 ? "#9b8b7a" : "#7b3f8f"); g.restore(); } }
// Kamera-Stationen
const K = { troy: { lon: 25.9, lat: 40.15, s: 700 }, aeg: { lon: 25.4, lat: 40.25, s: 420 }, greece: { lon: 23.0, lat: 38.9, s: 165 }, wide: { lon: 18.2, lat: 37.6, s: 62 },
  lotus: { lon: 11.6, lat: 34.2, s: 300 }, sic: { lon: 15.2, lat: 37.9, s: 330 }, ion: { lon: 17.8, lat: 38.4, s: 165 }, tyr: { lon: 14.0, lat: 40.2, s: 330 }, bay: { lon: 13.8, lat: 40.8, s: 700 },
  strait: { lon: 15.4, lat: 38.4, s: 520 }, malta: { lon: 14.8, lat: 36.7, s: 330 }, home: { lon: 19.5, lat: 38.7, s: 230 }, ith: { lon: 20.5, lat: 38.45, s: 900 } };
function mapShot(cam, n, p, o = {}) { regionBase(cam, o.dark || 0); const end = route(cam, n, p, o); if (o.tags) tags(cam, o.tags, o.tagA === undefined ? 1 : o.tagA); return end; }
const ALL = ["troy", "ismaros", "lotus", "cyclops", "aeolia", "laes", "circe", "dead", "sirens", "scylla", "sun", "ogygia", "scheria", "ithaca"];
const VIS = (n) => ["troy", "ithaca", ...["ismaros", "lotus", "cyclops", "aeolia", "aeolia", "aeolia", "laes", "circe", "dead", "sirens", "scylla", "sun", "ogygia", "scheria", "ithaca"].slice(0, n)];
function shipAt(cam, leg, p, n, t, sc = .8, sail = SAIL) { const [x, y, d] = legEnd(cam, leg, p); fleet(x, y - 8, n, t, sc, d, sail); return [x, y]; }

function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { const tl = ramp(t, WT(0, 4) - .1, WT(0, 8)); const cam = cm(cm(K.troy, { lon: 25.8, lat: 40.1, s: 560 }, eo(t / .5)), K.wide, ez(tl));
      regionBase(cam); let p = ez(tl), n = Math.floor(p * 15), pr = p * 15 - n; if (n > 14) { n = 14; pr = 1; } route(cam, n, pr); const ships = Math.max(1, Math.round(lerp(12, 1, ez(ramp(tl, .2, .95)))));
      if (tl <= 0) { const [x, y] = pj(cam, 25.95, 40.0); fleet(x - 40 - lt * 30, y + 40, 12, t, 1.1, -1); } else shipAt(cam, Math.min(n, 14), pr, ships, t, lerp(1.1, .7, tl));
      tags(cam, tl > .95 ? ["troy", "ithaca"] : ["troy"]);
      if (tl < .5) header("12 SHIPS", 1, 1 + .15 * Math.max(0, 1 - lt / .35), 300, 124); else header(t < WT(0, 8) ? "YEAR " + Math.max(1, Math.round(lerp(1, 10, ez(tl)))) : "1 MAN", 1, 1 + .15 * Math.max(0, 1 - (t - WT(0, 8)) / .3), 300, 124);
      stamp("ALONE", ramp(t, WT(0, 11) - .05, WT(0, 11) + .3) * (1 - ramp(t, WT(0, 12) - .15, WT(0, 12))), 470, 1080, -.1);
      if (t > WT(0, 12) - .1) header("?", 1, 1, 1000, 260 * eo(ramp(t, WT(0, 12) - .1, WT(0, 12) + .2)) + 1);
      return; }
    case 1: { const cam = cm(K.wide, K.greece, ez(ramp(lt, 0, 1.2))); regionBase(cam); tags(cam, ["troy"]); const [tx, ty] = pj(cam, 26.0, 39.95); fleet(tx - 30, ty + 40, 12, t, .7, -1);
      header("THE ODYSSEY", ramp(lt, 0, .3) * (1 - ramp(t, WT(1, 6) - .3, WT(1, 6))), 1, 300, 96); counter("HOMER", "c. 700 BC", ramp(t, WT(1, 0) - .1, WT(1, 0) + .3) * (1 - ramp(t, WT(1, 6) - .3, WT(1, 6))), 470, 1080);
      medallion(330, 1000, .9, ramp(t, WT(1, 10) - .2, WT(1, 11) + .1));
      if (t > WT(1, 12)) { g.save(); g.globalAlpha = .7; g.setLineDash([6, 14]); g.strokeStyle = C.ink; g.lineWidth = 4; const [ix, iy] = pj(cam, 20.67, 38.37); g.beginPath(); g.moveTo(tx, ty); g.lineTo(lerp(tx, ix, ez(ramp(t, WT(1, 12), WT(1, 15)))), lerp(ty, iy, ez(ramp(t, WT(1, 12), WT(1, 15))))); g.stroke(); g.restore(); }
      if (t > WT(1, 15) - .2) { const [ix, iy] = pj(cam, 20.67, 38.37); cityTag(ix, iy, "ITHACA", ramp(t, WT(1, 15) - .2, WT(1, 15) + .1), 1, C.redD); pulse(ix, iy, t); }
      hud(12, ramp(lt, .3, .7)); return; }
    case 2: { const cam = cm(K.greece, K.aeg, ez(ramp(lt, 0, .8))); const p = ez(ramp(lt, .2, WT(2, 5) - BS(2))); mapShot(cam, 0, p, { tags: ["troy"] }); shipAt(cam, 0, p, 12, t, .9);
      banner("STOP 1 · THE CICONES", ramp(lt, 0, .35)); if (t > WT(2, 3)) { const [x, y] = pj(cam, PL.ismaros[0] + .1, PL.ismaros[1] + .12); fireAt(x, y, 1.2, t, 5); fireAt(x + 50, y + 10, .9, t, 9); smoke(x + 20, y - 30, 1, t, 3); }
      { const [x, y] = pj(cam, PL.ismaros[0], PL.ismaros[1]); cityTag(x, y, "CICONES", ramp(t, WT(2, 6) - .3, WT(2, 6))); }
      counter("−72", "MEN LOST", ramp(t, WT(2, 10) - .1, WT(2, 10) + .3), 470, 1080, C.redD); hud(12, 1); return; }
    case 3: { const cam = cm(K.aeg, K.wide, ez(ramp(lt, 0, 1.6))); const p = ez(ramp(lt, .3, d - .3)); mapShot(cam, 1, p, { tags: VIS(1) }); shipAt(cam, 1, p, 12, t, .7);
      storm(t, ramp(lt, 0, .5) * (1 - ramp(t, WT(3, 9), BE(3))) * .8); header("9 DAYS", ramp(t, WT(3, 5) - .1, WT(3, 5) + .2), 1, 520, 90);
      banner("STOP 2 · THE LOTUS-EATERS", ramp(t, WT(3, 9) - .2, WT(3, 10))); if (t > WT(3, 9)) { const c = cm(K.wide, K.wide, 0); const [x, y] = pj(cam, PL.lotus[0], PL.lotus[1]); cityTag(x, y, PL.lotus[2], ramp(t, WT(3, 9), WT(3, 10))); } hud(12, 1); return; }
    case 4: { const cam = cm(K.wide, K.lotus, ez(ramp(lt, 0, .8))); mapShot(cam, 1, 1, { tags: VIS(2) }); shipAt(cam, 1, 1, 12, t, .8); banner("STOP 2 · THE LOTUS-EATERS", 1); hud(12, 1);
      card(470, 960, 600, 440, ramp(lt, .3, .7), (w, h) => { // Lotus + vergessliche Männer
        g.save(); g.translate(-150, 40); for (let j = 0; j < 8; j++) { g.save(); g.rotate(j / 8 * Math.PI * 2 + Math.sin(t) * .05); g.fillStyle = j % 2 ? "#f3b6c8" : "#f7d1dc"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -48, 20, 46, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
        g.fillStyle = "#e9b949"; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.stroke(); g.restore(); cardTxt("LOTUS", 170, 30);
        for (let j = 0; j < 3; j++) { man(80 + j * 70, 110, 1.4, { tunic: "#c9a26b", beard: true }); if (t > WT(4, 6)) { g.save(); g.globalAlpha = .6 + .4 * Math.sin(t * 4 + j); g.font = "900 30px Montserrat"; g.fillStyle = C.purple; g.fillText("~", 90 + j * 70, -20 - j * 6); g.restore(); } } });
      stamp("FORGET HOME", ramp(t, WT(4, 8) - .1, WT(4, 8) + .25), 470, 1180, -.08); return; }
    case 5: { const tr = ez(ramp(lt, 0, WT(5, 4) - BS(5))); const cam = cm(K.lotus, K.sic, tr); const p = tr; mapShot(cam, 2, p, { tags: VIS(2) }); shipAt(cam, 2, p, 12, t, .85);
      banner("STOP 3 · THE CYCLOPS", ramp(t, WT(5, 3), WT(5, 4) + .1)); if (t > WT(5, 3)) { const [x, y] = pj(cam, PL.cyclops[0], PL.cyclops[1]); cityTag(x, y, PL.cyclops[2], ramp(t, WT(5, 3), WT(5, 4))); } hud(12, 1);
      card(470, 960, 620, 520, ramp(t, WT(5, 5) - .3, WT(5, 5) + .1), (w, h) => { g.fillStyle = "#4a3a2c"; rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12); g.fill();
        g.fillStyle = "#6b5a48"; g.beginPath(); g.ellipse(0, 40, w / 2 - 30, h / 2 - 40, 0, Math.PI, 0); g.fill(); cyclops(-110, 230, .72, { look: Math.sin(t * 2) * 8 });
        for (let j = 0; j < 6; j++) { const gone = ramp(t, WT(5, 14) + j * .05, WT(5, 15) + .2); g.save(); g.globalAlpha = 1 - gone; man(80 + j * 34, 220, 1.05, { tunic: "#c9a26b", dir: -1 }); g.restore(); }
        for (let j = 0; j < 4; j++) man(130 + j * 34, 150, .9, { tunic: "#a88a5a", dir: -1 });
        const bk = ez(ramp(t, WT(5, 8) - .2, WT(5, 12))); g.fillStyle = "#8a7d6b"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.arc(w / 2 - 40 - (1 - bk) * 140, 120, 110, 0, 7); g.fill(); g.stroke(); });
      counter("−6", "MEN EATEN", ramp(t, WT(5, 15) - .1, WT(5, 15) + .3), 470, 580, C.redD); return; }
    case 6: { regionBase(K.sic); tags(K.sic, VIS(3)); hud(12, 1); banner("STOP 3 · THE CYCLOPS", 1);
      card(470, 960, 620, 520, 1, (w, h) => { g.fillStyle = "#4a3a2c"; rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12); g.fill(); const hit = ramp(t, WT(6, 16) - .1, WT(6, 17));
        cyclops(-120, 230, .72, { shut: hit > .5, mouth: hit > .5 ? 1 : 0, look: 6 }); medallion(170, -120, .6, ramp(lt, .1, .5)); bubble(170, 20, "\"NOBODY\"", ramp(t, WT(6, 5) - .2, WT(6, 5) + .2) * (1 - ramp(t, WT(6, 10), WT(6, 11))), 30);
        if (t > WT(6, 6) - .2 && t < WT(6, 10)) { g.fillStyle = "#7a2b3a"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.ellipse(40, 120, 46, 18, 0, 0, Math.PI); g.fill(); g.stroke(); cardTxt("WINE", 170, 26); }
        if (t > WT(6, 10)) { const sp = ez(ramp(t, WT(6, 11), WT(6, 17))); const x0 = lerp(260, -60, sp), y0 = lerp(80, -45, sp); g.save(); g.translate(x0, y0); g.rotate(-.35); g.fillStyle = "#8a5a32"; g.strokeStyle = C.ink; g.lineWidth = 4; g.fillRect(0, -9, 240, 18); g.strokeRect(0, -9, 240, 18); g.restore(); fireAt(x0, y0 + 4, .8, t, 7); }
        if (hit > 0) { g.save(); g.globalAlpha = 1 - hit * .6; g.strokeStyle = "#ffd84d"; g.lineWidth = 8; for (let j = 0; j < 10; j++) { const a = j / 10 * 6.28; g.beginPath(); g.moveTo(-120 + Math.cos(a) * 40, 28 + Math.sin(a) * 40); g.lineTo(-120 + Math.cos(a) * (60 + hit * 60), 28 + Math.sin(a) * (60 + hit * 60)); g.stroke(); } g.restore(); } });
      flash(t, WT(6, 17) - .05); return; }
    case 7: { regionBase(K.sic); tags(K.sic, VIS(3)); hud(12, 1); banner("STOP 3 · THE CYCLOPS", 1);
      card(470, 960, 620, 520, 1, (w, h) => { g.fillStyle = "#4a3a2c"; rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12); g.fill(); g.save(); g.translate(Math.sin(t * 40) * 4 * (1 - k), 0); cyclops(-60, 240, .72, { shut: true, mouth: 1 + .15 * Math.sin(t * 12), angry: true }); g.restore();
        bubble(40, -200, "NOBODY IS HURTING ME!", ramp(lt, 0, .3), 28);
        for (let j = 0; j < 2; j++) { g.save(); g.globalAlpha = .55 * ramp(t, WT(7, 5), WT(7, 7)); g.translate(220, 60 + j * 120); g.scale(.35, .35); cyclops(0, 0, 1, { look: -10 }); g.restore(); } });
      stamp("NO HELP", ramp(t, WT(7, 10) - .1, WT(7, 10) + .25), 470, 1180, -.08); return; }
    case 8: { const out = ez(ramp(t, WT(8, 6) - .3, WT(8, 6) + .4)); const cam = K.sic; const p = ez(ramp(t, WT(8, 6), BE(8))) * .5; mapShot(cam, 3, p, { tags: VIS(3) }); shipAt(cam, 3, p, 12, t, .9); hud(12, 1);
      card(470, 960, 620, 440, 1 - out, (w, h) => { g.fillStyle = "#4a3a2c"; rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12); g.fill(); g.fillStyle = "#d9c08f"; g.fillRect(w / 2 - 160, -h / 2 + 14, 146, h - 28);
        for (let j = 0; j < 3; j++) { const x = lerp(-240, 200, (lt * .25 + j * .32) % 1); sheep(x, 80 + j * 8, 1.1, t); man(x - 8, 128, .8, { tunic: "#c9a26b" }); } });
      if (t > WT(8, 7)) { const [x, y] = legEnd(cam, 3, p); medallion(330, 1020, .75, ramp(t, WT(8, 7) - .1, WT(8, 7) + .3)); bubble(560, 900, "I AM ODYSSEUS!", ramp(t, WT(8, 8) - .1, WT(8, 9)), 30); }
      return; }
    case 9: { const cam = cm(K.sic, K.ion, ez(k)); regionBase(cam, ramp(t, WT(9, 6), WT(9, 9)) * .6); tags(cam, VIS(3)); route(cam, 3, .5); shipAt(cam, 3, .5, 12, t, .8); hud(12, 1);
      trident(470, 1020, 1.1, ramp(t, WT(9, 4) - .2, WT(9, 5) + .1)); counter("POSEIDON", "GOD OF THE SEA", ramp(t, WT(9, 5) - .1, WT(9, 5) + .3), 470, 560, PHA);
      if (t > WT(9, 6)) waves(lerp(H, 1500, ez(ramp(t, WT(9, 6), WT(9, 10)))), t, .9, "#3f6474"); stamp("HUNTED", ramp(t, WT(9, 12) - .1, WT(9, 12) + .25), 470, 1200, -.1); return; }
    case 10: { const cam = cm(K.ion, K.wide, ez(ramp(lt, 0, .6))); regionBase(cam); route(cam, 3, .5); g.save(); g.globalAlpha = .45; for (let j = 3; j < 15; j++) if (j !== 5) dashedPath(legPts(cam, j), 1, C.ink, 4, [6, 12], false); g.restore();
      const n = Math.floor(ramp(lt, .2, d - .2) * 11); tags(cam, ["troy", "ithaca", "ismaros", "lotus", "cyclops"]); tags(cam, ["aeolia", "laes", "circe", "sirens", "scylla", "sun", "ogygia", "scheria"].slice(0, n), .9);
      header("THE EASY PART", ramp(t, WT(10, 3) - .2, WT(10, 4)), 1, 300, 84); hud(12, ramp(lt, .0, .1) * (1 - ramp(t, WT(10, 3) - .2, WT(10, 3)))); return; }
    case 11: { const cam = cm(K.wide, K.sic, ez(ramp(lt, 0, .6))); const p = ez(ramp(lt, .3, WT(11, 4) - BS(11))); const p3 = lerp(.5, 1, p); mapShot(cam, 3, p3, { tags: VIS(4) }); shipAt(cam, 3, p3, 12, t, .9);
      banner("STOP 4 · THE WINDS", ramp(lt, .1, .45)); hud(12, 1);
      card(470, 980, 560, 440, ramp(t, WT(11, 7) - .4, WT(11, 7)), (w, h) => { g.save(); g.translate(0, 30); g.fillStyle = "#8a5a32"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -110); g.quadraticCurveTo(-150, -40, -110, 80); g.quadraticCurveTo(0, 140, 110, 80); g.quadraticCurveTo(150, -40, 40, -110); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = "#e9b949"; g.lineWidth = 8; g.beginPath(); g.moveTo(-46, -100); g.lineTo(46, -100); g.stroke(); g.restore();
        g.save(); g.globalAlpha = .7; g.strokeStyle = "#e8f0f0"; g.lineWidth = 6; for (let j = 0; j < 4; j++) { const a = t * 2 + j * 1.6; g.beginPath(); g.arc(Math.cos(a) * 30, 40 + Math.sin(a) * 20, 30 + j * 10, a, a + 3); g.stroke(); } g.restore(); cardTxt("ALL STORM WINDS", 190, 28); });
      return; }
    case 12: { const cam = cm(K.sic, K.ion, ez(ramp(lt, 0, 1))); const p = ez(ramp(lt, .2, WT(12, 5) - BS(12))); mapShot(cam, 4, p, { tags: VIS(4) }); const [x, y] = shipAt(cam, 4, p, 12, t, .75); hud(12, 1);
      header("DAY " + Math.max(1, Math.round(lerp(1, 9, p))), ramp(lt, 0, .3), 1, 300, 110); { const [ix, iy] = pj(cam, PL.ithaca[0], PL.ithaca[1]); if (t > WT(12, 4)) pulse(ix, iy, t, C.gold, 70); }
      if (t > WT(12, 8)) { g.save(); g.globalAlpha = ramp(t, WT(12, 8), WT(12, 9)); g.font = "900 54px Montserrat"; g.fillStyle = "#fff"; g.strokeStyle = C.ink; g.lineWidth = 8; const zz = "Z z z"; g.strokeText(zz, x - 60, y - 90 - Math.sin(t * 3) * 8); g.fillText(zz, x - 60, y - 90 - Math.sin(t * 3) * 8); g.restore(); } return; }
    case 13: { const op = ramp(t, WT(13, 6) - .1, WT(13, 6) + .2); const cam = K.ion; const p = ez(ramp(t, WT(13, 9), BE(13))); mapShot(cam, 5, p, { tags: VIS(4) }); shipAt(cam, p > 0 ? 5 : 4, p > 0 ? p : 1, 12, t, .75); hud(12, 1);
      storm(t, ramp(t, WT(13, 9), WT(13, 11)), 8); card(470, 960, 520, 400, 1 - ramp(t, WT(13, 9) - .2, WT(13, 9) + .1), (w, h) => { g.save(); g.translate(0, 30); g.fillStyle = "#8a5a32"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -110); g.quadraticCurveTo(-150, -40, -110, 80); g.quadraticCurveTo(0, 140, 110, 80); g.quadraticCurveTo(150, -40, 40, -110); g.closePath(); g.fill(); g.stroke(); g.restore();
        if (op < .5) { g.font = "900 120px Cinzel"; g.fillStyle = "#e9b949"; g.textAlign = "center"; g.fillText("?", 0, 80); cardTxt("GOLD?", -150, 34, C.redD); }
        else { g.save(); g.strokeStyle = "#fff"; g.lineWidth = 9; for (let j = 0; j < 9; j++) { const a = -Math.PI / 2 + (j - 4) * .3; g.beginPath(); g.moveTo(0, -80); g.lineTo(Math.cos(a) * 260 * op, -80 + Math.sin(a) * 200 * op); g.stroke(); } g.restore(); } });
      flash(t, WT(13, 6)); stamp("BLOWN BACK", ramp(t, WT(13, 14) - .1, WT(13, 14) + .25), 470, 1150, -.1); return; }
    case 14: { const tr = ez(ramp(lt, 0, WT(14, 2) - BS(14))); const cam = cm(K.ion, K.tyr, tr); mapShot(cam, 6, tr, { tags: VIS(7) }); if (tr < 1) shipAt(cam, 6, tr, 12, t, .8);
      const sunk = Math.round(11 * ez(ramp(t, WT(14, 4), WT(14, 11)))); hud(12 - sunk, 1); banner("STOP 5 · THE GIANTS", ramp(lt, 0, .35));
      card(470, 960, 620, 520, ramp(t, WT(14, 2) - .3, WT(14, 2) + .1), (w, h) => { g.fillStyle = "#6f93a0"; rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12); g.fill();
        g.fillStyle = "#a08a6a"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-w / 2 + 14, -h / 2 + 14); g.lineTo(-60, -h / 2 + 14); g.lineTo(-130, 60); g.lineTo(-w / 2 + 14, 200); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(w / 2 - 14, -h / 2 + 14); g.lineTo(60, -h / 2 + 14); g.lineTo(130, 60); g.lineTo(w / 2 - 14, 200); g.closePath(); g.fill(); g.stroke();
        for (let j = 0; j < 2; j++) { g.save(); g.translate(j ? 200 : -200, -170); g.scale(.3, .3); cyclops(0, 0, 1, { mouth: .6, angry: true, two: true }); g.restore(); }
        for (let j = 0; j < 11; j++) { const sk = ramp(t, WT(14, 4) + j * .18, WT(14, 4) + j * .18 + .5); const x = -70 + (j % 4) * 46, y = -120 + Math.floor(j / 4) * 70; g.save(); g.globalAlpha = 1 - sk; ship(x, y + sk * 30, 1, SAIL, .8 * (1 - sk * .4), t + j, {}); g.restore();
          if (sk > 0 && sk < 1) { g.fillStyle = "#7d6e5a"; g.beginPath(); g.arc(x, y - 120 * (1 - sk * 2), 16, 0, 7); g.fill(); } }
        ship(0, 190, -1, SAIL, 1, t, { wake: true }); });
      counter("11 / 12", "SHIPS SUNK", ramp(t, WT(14, 9) - .1, WT(14, 9) + .3), 470, 580, C.redD); return; }
    case 15: { const cam = cm(K.tyr, K.bay, ez(k)); mapShot(cam, 6, 1, { tags: VIS(7) }); const [x, y] = pj(cam, 13.45, 41.05); ship(x, y, -1, SAIL, 1.4, t, { wake: true }); hud(1, 1);
      header("1 SHIP", ramp(lt, 0, .3), 1 + .1 * Math.max(0, 1 - lt / .3), 300, 120); return; }
    case 16: { const cam = cm(K.bay, K.tyr, ez(ramp(lt, 0, .8))); const p = ez(ramp(lt, 0, .7)); mapShot(cam, 7, p, { tags: VIS(8) }); shipAt(cam, 7, p, 1, t, 1); hud(1, 1); banner("STOP 6 · CIRCE", ramp(lt, 0, .35));
      card(470, 960, 620, 440, ramp(lt, .4, .8), (w, h) => { const pg = ramp(t, WT(16, 9) - .3, WT(16, 9)) * (1 - ramp(t, WT(16, 11), WT(16, 12)));
        for (let j = 0; j < 5; j++) { const x = -200 + j * 100; if (pg > .5) pig(x, 60, 1.1); else man(x, 100, 1.5, { tunic: "#c9a26b", beard: true }); }
        if (Math.abs(pg - .5) < .3) { g.save(); g.globalAlpha = 1 - Math.abs(pg - .5) / .3; g.fillStyle = "#c39bd3"; for (let j = 0; j < 14; j++) { g.beginPath(); g.arc(-220 + j * 34, 30 + Math.sin(j * 2 + t * 8) * 30, 10, 0, 7); g.fill(); } g.restore(); }
        cardTxt(pg > .5 ? "PIGS" : "HIS MEN", -150, 32, C.purpleD); });
      counter("1 YEAR", "WITH CIRCE", ramp(t, WT(16, 16) - .1, WT(16, 17) + .2), 470, 580); return; }
    case 17: { const cam = cm(K.tyr, K.bay, ez(ramp(lt, 0, 1))); const p = ez(ramp(lt, .2, d * .7)); mapShot(cam, 8, p, { tags: VIS(9), dark: ramp(lt, .5, d) }); shipAt(cam, 8, p, 1, t, 1); hud(1, 1);
      banner("STOP 7 · THE DEAD", ramp(lt, 0, .35)); const ga = ramp(t, WT(17, 13), WT(17, 16));
      for (let j = 0; j < 7; j++) { const x = 160 + j * 95, y = 1000 + Math.sin(t * 1.5 + j) * 20 + (j % 2) * 60; g.save(); g.globalAlpha = .75 * ga; g.fillStyle = "#dfe6ee"; g.beginPath(); g.arc(x, y - 40, 24, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 30, y - 30); g.quadraticCurveTo(x, y - 60, x + 30, y - 30); g.lineTo(x + 34, y + 50); g.lineTo(x + 12, y + 34); g.lineTo(x, y + 52); g.lineTo(x - 12, y + 34); g.lineTo(x - 34, y + 50); g.closePath(); g.fill(); g.fillStyle = "#223"; g.beginPath(); g.arc(x - 8, y - 42, 4, 0, 7); g.arc(x + 8, y - 42, 4, 0, 7); g.fill(); g.restore(); }
      return; }
    case 18: { const cam = cm(K.bay, { lon: 14.3, lat: 40.6, s: 700 }, ez(ramp(lt, 0, 1))); const p = ez(ramp(lt, 0, .8)); mapShot(cam, 9, p, { tags: VIS(10) }); shipAt(cam, 9, p, 1, t, 1); hud(1, 1);
      banner("STOP 8 · THE SIRENS", ramp(lt, 0, .35));
      card(470, 960, 620, 560, ramp(lt, .5, .9), (w, h) => { g.fillStyle = "#6f93a0"; rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12); g.fill(); g.fillStyle = "#a08a6a"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.ellipse(200, 40, 100, 60, 0, Math.PI, 0); g.fill(); g.stroke();
        for (let j = 0; j < 3; j++) { const sx = 150 + j * 50, sy = -30 - (j % 2) * 30 + Math.sin(t * 3 + j) * 6; g.fillStyle = "#c9876a"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, sy, 20, 16, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(sx - 4, sy - 4); g.lineTo(sx - 46, sy - 20 + Math.sin(t * 9 + j) * 12); g.lineTo(sx - 6, sy + 8); g.fill(); g.stroke(); g.fillStyle = "#e9c29a"; g.beginPath(); g.arc(sx + 14, sy - 20, 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#3b2414"; g.beginPath(); g.arc(sx + 14, sy - 26, 11, Math.PI, 0); g.fill(); }
        g.save(); g.globalAlpha = .8; g.font = "900 40px serif"; g.fillStyle = "#fff"; for (let j = 0; j < 4; j++) g.fillText("♪", 60 - j * 60 + Math.sin(t * 2 + j) * 8, -90 - ((t * 40 + j * 30) % 80)); g.restore();
        g.save(); g.translate(-110, 200); g.scale(.75, .75); bigShip(0, 0, 1, t); const ty = -150; man(0, -20, 1.6, { tunic: "#8e5b2e", beard: true, pilos: true });
        if (t > WT(18, 12) - .2) { g.strokeStyle = "#e9b949"; g.lineWidth = 6; for (const yy of [-50, -80, -110]) { g.beginPath(); g.moveTo(-26, yy); g.lineTo(26, yy); g.stroke(); } }
        for (const xx of [-120, -70, 80, 130]) man(xx, -20, 1.1, { tunic: "#c9a26b", ears: t > WT(18, 5) - .2 }); g.restore(); });
      return; }
    case 19: { const cam = cm({ lon: 14.3, lat: 40.6, s: 700 }, K.strait, ez(ramp(lt, 0, 1))); const p = ez(ramp(lt, 0, .9)); mapShot(cam, 10, p, { tags: VIS(11) }); shipAt(cam, 10, p, 1, t, 1); hud(1, 1);
      banner("STOP 9 · SCYLLA & CHARYBDIS", ramp(lt, 0, .35));
      card(470, 960, 620, 560, ramp(lt, .5, .9), (w, h) => { g.fillStyle = "#6f93a0"; rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12); g.fill(); g.fillStyle = "#a08a6a"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-w / 2 + 14, -h / 2 + 14); g.lineTo(-120, -h / 2 + 14); g.lineTo(-90, h / 2 - 14); g.lineTo(-w / 2 + 14, h / 2 - 14); g.closePath(); g.fill(); g.stroke();
        const sa = ramp(t, WT(19, 4), WT(19, 5)); for (let j = 0; j < 6; j++) { const grab = ramp(t, WT(19, 16) - .1, WT(19, 18)); const bx = -120, by = -120 + j * 30, hx = bx + 60 + 70 * Math.sin(t * 2 + j) * .3 + grab * 140, hy = by - 40 + j * 10 + grab * 120;
          g.save(); g.globalAlpha = sa; g.strokeStyle = "#4f7a3a"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 40, by - 60, hx, hy); g.stroke(); g.fillStyle = "#4f7a3a"; g.beginPath(); g.ellipse(hx, hy, 20, 13, .4, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(hx + 6, hy - 4, 4, 0, 7); g.fill(); g.restore(); }
        const ca = ramp(t, WT(19, 10), WT(19, 11)); g.save(); g.globalAlpha = ca; g.translate(170, 40); g.rotate(t * 3); g.strokeStyle = "#e8f0f0"; g.lineWidth = 7; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(0, 0, 20 + j * 22, j, j + 4.2); g.stroke(); } g.restore();
        cardTxt("SCYLLA", 240, 28, sa > .5 ? "#2e4a22" : "rgba(0,0,0,0)"); g.save(); g.translate(170, 0); cardTxt("CHARYBDIS", 160, 28, ca > .5 ? "#fff" : "rgba(0,0,0,0)"); g.restore();
        ship(20, 40, 1, SAIL, 1.5, t, { wake: true }); });
      counter("−6", "MEN", ramp(t, WT(19, 17) - .1, WT(19, 17) + .3), 470, 580, C.redD); return; }
    case 20: { const cam = cm(K.strait, K.malta, ez(ramp(lt, 0, 1))); const p = ez(ramp(lt, 0, .9)); mapShot(cam, 11, p, { tags: VIS(12) }); shipAt(cam, 11, p, 1, t, 1); hud(1, 1);
      banner("STOP 10 · CATTLE OF THE SUN", ramp(lt, 0, .35));
      card(470, 960, 620, 440, ramp(lt, .5, .9), (w, h) => { g.save(); g.translate(0, -120); g.fillStyle = "#f5c242"; g.strokeStyle = C.ink; g.lineWidth = 3; for (let j = 0; j < 12; j++) { g.save(); g.rotate(j / 12 * 6.28 + t * .3); g.beginPath(); g.moveTo(-10, -50); g.lineTo(0, -78); g.lineTo(10, -50); g.fill(); g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.stroke(); g.restore();
        for (let j = 0; j < 4; j++) cow(-210 + j * 140, 90, 1, j === 1 ? ramp(t, WT(20, 10), WT(20, 13)) : 0); });
      stamp("SACRED", ramp(t, WT(20, 12) - .1, WT(20, 12) + .25), 470, 1190, -.1); return; }
    case 21: { const cam = K.malta; regionBase(cam, .7); tags(cam, VIS(12)); route(cam, 11, 1); const [x, y] = legEnd(cam, 11, 1); storm(t, 1, 12);
      const br = ramp(t, WT(21, 6), WT(21, 8)); if (br <= 0) ship(x, y, 1, SAIL, 1.4, t, {}); else { g.save(); g.globalAlpha = 1 - br; g.translate(-br * 40, br * 20); g.rotate(-br * .6); ship(x - 20, y, 1, SAIL, 1.3, t, {}); g.restore(); g.save(); g.globalAlpha = 1 - br; g.translate(br * 40, br * 30); g.rotate(br * .7); ship(x + 20, y, -1, SAIL, 1.2, t, {}); g.restore(); }
      lightning(x + 10, y - 220, 1, ramp(t, WT(21, 3) - .1, WT(21, 3)) * (1 - ramp(t, WT(21, 4), WT(21, 6)))); flash(t, WT(21, 3) - .05);
      hud(br > .5 ? 0 : 1, 1); counter("1", "SURVIVOR", ramp(t, WT(21, 13) - .1, WT(21, 13) + .3), 470, 1150, C.redD); return; }
    case 22: { const cam = cm(K.malta, { lon: 14.5, lat: 36.3, s: 520 }, ez(k)); regionBase(cam, .3); tags(cam, VIS(12)); route(cam, 12, ez(k)); const [x, y] = legEnd(cam, 12, ez(k));
      g.save(); g.translate(x, y + Math.sin(t * 2) * 5); g.fillStyle = "#8a5a32"; g.strokeStyle = C.ink; g.lineWidth = 3; g.fillRect(-40, -6, 80, 12); g.strokeRect(-40, -6, 80, 12); g.restore(); man(x, y - 4, 1.1, { tunic: "#8e5b2e", beard: true, pilos: true });
      header("ALONE", ramp(t, WT(22, 2) - .2, WT(22, 3)), 1, 300, 120); hud(0, 1); return; }
    case 23: { const cam = { lon: 14.5, lat: 36.3, s: 520 }; mapShot(cam, 12, 1, { tags: VIS(13) }); banner("STOP 11 · CALYPSO", ramp(lt, 0, .35)); const yrs = Math.max(1, Math.round(lerp(1, 7, ez(ramp(t, WT(23, 10), WT(23, 12) + .6)))));
      card(470, 960, 620, 460, ramp(lt, .3, .7), (w, h) => { g.fillStyle = "#6f93a0"; rr(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12); g.fill(); g.fillStyle = "#e2cfa4"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 90, 250, 90, 0, Math.PI, 0); g.fill(); g.stroke();
        g.fillStyle = "#4a3a2c"; g.beginPath(); g.ellipse(-90, 60, 60, 50, 0, Math.PI, 0); g.fill(); for (const tx of [90, 170, -190]) { g.fillStyle = "#4f7a3a"; g.beginPath(); g.arc(tx, -30, 40, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#6b4426"; g.fillRect(tx - 6, 10, 12, 50); }
        man(-10, 70, 1.6, { tunic: "#8e5b2e", beard: true, pilos: true }); man(50, 70, 1.6, { tunic: "#f6ecd2", hair: "#e3b04b", dir: -1 }); cardTxt("CALYPSO", -170, 32, C.purpleD); });
      hud(0, 1); counter(yrs + (yrs > 1 ? " YEARS" : " YEAR"), "WITH CALYPSO", ramp(t, WT(23, 10) - .2, WT(23, 10) + .2), 470, 580, C.purpleD); stamp("NO", ramp(t, WT(23, 20) - .1, WT(23, 20) + .25), 470, 1200, -.1, C.red, 90); return; }
    case 24: { const cam = cm({ lon: 14.5, lat: 36.3, s: 520 }, { lon: 16.4, lat: 37.6, s: 190 }, ez(ramp(lt, 0, 1.2))); const p = ez(ramp(t, WT(24, 6), WT(24, 10))) * .55; mapShot(cam, 13, p, { tags: VIS(13) }); const [x, y] = legEnd(cam, 13, p);
      const sm = ramp(t, WT(24, 11) - .1, WT(24, 12)); g.save(); g.translate(x, y); g.rotate(sm * .5); g.fillStyle = "#8a5a32"; g.strokeStyle = C.ink; g.lineWidth = 3; for (let j = 0; j < 4; j++) { g.save(); g.translate(sm * (j - 1.5) * 50, sm * (j % 2) * 30); g.fillRect(-36 + j * 18, -20, 14, 40); g.strokeRect(-36 + j * 18, -20, 14, 40); g.restore(); } g.restore();
      man(x + sm * 40, y - 6 + sm * 20, 1, { tunic: "#8e5b2e", beard: true, pilos: true }); counter("RAFT", "", ramp(t, WT(24, 8) - .1, WT(24, 8) + .3) * (1 - sm), 470, 560);
      trident(470, 1060, .8, ramp(t, WT(24, 10) - .2, WT(24, 10) + .1)); if (t > WT(24, 10)) waves(lerp(H, 1300, ez(ramp(t, WT(24, 10), WT(24, 12)))), t, .85, "#3f6474"); flash(t, WT(24, 11) - .05); hud(0, 1, "YEAR 10"); return; }
    case 25: { const cam = cm({ lon: 16.4, lat: 37.6, s: 190 }, K.home, ez(ramp(lt, 0, 1))); const p1 = ez(ramp(lt, 0, .9)), p2 = ez(ramp(t, WT(25, 5), WT(25, 9)));
      regionBase(cam); route(cam, 12, 1); dashedPath(legPts(cam, 13), lerp(.55, 1, p1), C.red, 7); dashedPath(legPts(cam, 14), p2, PHA, 7); tags(cam, ["troy", "scheria", "ithaca", "ogygia"]);
      const [x, y, dd] = p2 > 0 ? legEnd(cam, 14, p2) : legEnd(cam, 13, lerp(.55, 1, p1)); ship(x, y, dd, PHA, 1.2, t, { wake: true });
      counter("PHAEACIANS", "SAIL HIM HOME", ramp(t, WT(25, 1) - .1, WT(25, 1) + .3) * (1 - ramp(t, WT(25, 8) - .2, WT(25, 8))), 420, 1120, PHA);
      if (t > WT(25, 9) - .2) { const [ix, iy] = pj(cam, PL.ithaca[0], PL.ithaca[1]); pulse(ix, iy, t, C.gold, 70); } banner("STOP 12 · HOME", ramp(t, WT(25, 9) - .2, WT(25, 9) + .1)); hud(0, 1, "YEAR 10"); return; }
    case 26: { const cam = cm(K.home, K.ith, ez(ramp(lt, 0, .8))); regionBase(cam); tags(cam, ["ithaca"]); banner("STOP 12 · HOME", 1); const n = Math.round(108 * ez(ramp(t, WT(26, 5), WT(26, 7) + .3)));
      card(470, 960, 640, 520, ramp(lt, .3, .7), (w, h) => hall(w, h, n, 0, t)); counter(n + "", "SUITORS", ramp(t, WT(26, 6) - .2, WT(26, 6) + .2), 470, 560, C.purpleD);
      medallion(730, 590, .7, ramp(t, WT(26, 14) - .2, WT(26, 14) + .2), "PENELOPE", "p"); return; }
    case 27: { regionBase(K.ith); tags(K.ith, ["ithaca"]); banner("STOP 12 · HOME", 1);
      card(470, 960, 640, 520, 1, (w, h) => { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40);
        man(lerp(-200, -100, ez(ramp(lt, 0, 1.5))), 140, 3, { tunic: "#6b5a44", beard: true, cloak: true }); cardTxt("BEGGAR?", -190, 32, C.redD);
        const dim = ramp(t, WT(27, 16), WT(27, 17) + .4); dog(120, 160, 1.6, t > WT(27, 12) && t < WT(27, 16) ? t * 14 : 0, dim); g.save(); g.translate(120, 0); cardTxt("ARGOS", 240, 28, t > WT(27, 9) ? C.ink : "rgba(0,0,0,0)"); g.restore();
        if (t > WT(27, 11) && t < WT(27, 16)) { g.save(); g.globalAlpha = .9; g.fillStyle = C.red; g.font = "900 60px Montserrat"; g.textAlign = "center"; g.fillText("♥", 150, 40 - Math.sin(t * 4) * 8); g.restore(); } });
      medallion(700, 600, .6, ramp(lt, .2, .6)); return; }
    case 28: { regionBase(K.ith); tags(K.ith, ["ithaca"]); banner("THE TEST", ramp(lt, 0, .3));
      card(470, 960, 660, 520, 1, (w, h) => { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); bow(-230, -20, .9 * ramp(t, WT(28, 5) - .3, WT(28, 6)), false);
        const na = Math.round(12 * ez(ramp(t, WT(28, 8), WT(28, 11)))); for (let j = 0; j < na; j++) axe(-130 + j * 34, 60, .6); });
      medallion(240, 1240, .6, ramp(lt, 0, .4), "PENELOPE", "p"); counter("12", "AXES", ramp(t, WT(28, 10) - .1, WT(28, 10) + .3), 620, 600); return; }
    case 29: { regionBase(K.ith); tags(K.ith, ["ithaca"]); banner("THE TEST", 1); const fl = ez(ramp(t, WT(29, 12), WT(29, 16)));
      card(470, 960, 660, 520, 1, (w, h) => { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); for (let j = 0; j < 12; j++) axe(-130 + j * 34, 60, .6);
        const strung = t > WT(29, 8); g.save(); g.translate(-240, 44); bow(0, 0, .7, strung); g.restore();
        if (t < WT(29, 5)) for (let j = 0; j < 3; j++) { g.save(); g.globalAlpha = .9; pawn(-180 + j * 60, 220, 1.2, "#7b3f8f"); g.restore(); }
        else man(-290, 160, 2.2, { tunic: "#6b5a44", beard: true, cloak: true });
        if (t > WT(29, 12) - .1) arrowAt(lerp(-200, 330, fl), 44, 1); cardTxt(Math.round(12 * fl) + " / 12", -180, 40, C.redD); });
      stamp("NO ONE", ramp(t, WT(29, 3) - .1, WT(29, 3) + .25) * (1 - ramp(t, WT(29, 5) - .2, WT(29, 5))), 470, 760, -.1); flash(t, WT(29, 16) - .05); return; }
    case 30: { regionBase(K.ith); tags(K.ith, ["ithaca"]); const fa = ramp(lt, .2, d);
      card(470, 960, 640, 520, 1, (w, h) => { hall(w, h, 108, fa, t); for (let j = 0; j < 5; j++) { const ph = (lt * 1.6 + j * .2) % 1; if (lt > .1) { g.save(); g.translate(-280 + ph * 560, -150 + j * 70); arrowAt(0, 0, .8, 1 - ph * .3); g.restore(); } } });
      medallion(470, 560, .9, ramp(lt, 0, .3)); flash(t, BS(30) + .02); return; }
    case 31: { regionBase(K.ith); tags(K.ith, ["ithaca"]);
      card(470, 960, 640, 520, 1 - ramp(t, WT(31, 15) - .4, WT(31, 15)), (w, h) => { g.fillStyle = "#e2cfa4"; g.fillRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40); g.strokeStyle = C.ink; g.lineWidth = 4;
        g.fillStyle = "#5f7d3a"; for (const [cx, cy, r] of [[0, -150, 70], [-70, -120, 55], [70, -120, 55], [0, -200, 50]]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke(); }
        g.fillStyle = "#7a5230"; g.fillRect(-22, -110, 44, 230); g.strokeRect(-22, -110, 44, 230); const bd = ez(ramp(t, WT(31, 5), WT(31, 9)));
        g.save(); g.globalAlpha = bd; g.fillStyle = "#a0703f"; g.fillRect(-200, 40, 400, 70); g.strokeRect(-200, 40, 400, 70); g.fillStyle = "#f6ecd2"; g.fillRect(-180, 20, 340, 28); g.strokeRect(-180, 20, 340, 28); g.restore(); cardTxt("OLIVE TREE BED", 200, 30, C.ink); });
      medallion(300, 1000, .9 * ramp(t, WT(31, 15) - .2, WT(31, 15) + .2), ramp(t, WT(31, 15) - .2, WT(31, 15) + .2)); medallion(640, 1000, .9 * ramp(t, WT(31, 15) - .1, WT(31, 15) + .3), ramp(t, WT(31, 15) - .1, WT(31, 15) + .3), "PENELOPE", "p");
      header("20 YEARS", ramp(t, WT(31, 16) - .2, WT(31, 17)), 1, 300, 110); stamp("HOME", ramp(t, WT(31, 20) - .1, WT(31, 20) + .25), 470, 1220, -.08, "#2e7d32", 80); return; }
    case 32: { const bk = ez(ramp(lt, d - 1.6, d - .1)); const cam = cm(cm(K.ith, K.wide, ez(ramp(lt, 0, 1.4))), { lon: 25.8, lat: 40.1, s: 560 }, bk); regionBase(cam); if (bk < .9) route(cam, 14, 1 - bk / .9); if (bk < .5) tags(cam, ALL, 1 - bk * 2); else tags(cam, ["troy"]);
      if (bk > .3) { const [x, y] = pj(cam, 25.95, 40.0); fleet(x - 40, y + 40, 12, t, lerp(.6, 1.1, bk), -1); }
      header(bk > .9 ? "12 SHIPS" : t < WT(32, 7) ? "12 → 1" : "2,700 YEARS LATER", 1, 1, 300, bk > .9 ? 124 : t < WT(32, 7) ? 120 : 70);
      stamp("ODYSSEY", ramp(t, WT(32, 18) - .1, WT(32, 18) + .25) * (1 - bk), 470, 1100, -.08, C.redD, 80); return; }
  } }
function flash(t, at) { const k = 1 - clamp((t - at) / .35); if (t < at || k <= 0) return; g.fillStyle = `rgba(255,240,220,${.55 * k})`; g.fillRect(0, 0, W, H); }

window.__S = { cv, dur: TM[TM.length - 1].end, frame(t) {
  let i = 0; while (i < TM.length - 1 && t >= BS(i + 1)) i++;
  DX = 60 * Math.sin(t * .6) - 60 * Math.sin(0); DY = 40 * Math.sin(t * .45);
  g.save();
  const lt = t - BS(i); const pk = i === 0 ? Math.max(0, 1 - t / .4) * .12 : Math.max(0, 1 - lt / .25) * .035; g.translate(W / 2, H / 2); g.scale(1 + pk, 1 + pk);
  if (i === 0 && t < .45) g.translate(Math.sin(t * 90) * 14 * (1 - t / .45), Math.cos(t * 77) * 10 * (1 - t / .45)); g.translate(-W / 2, -H / 2);
  shot(i, t); g.restore();
  if (i === 0) { flash(t, .05); }
  g.drawImage(paper, 0, 0); captions(t); } };
})();
