// Karten-Strategie-Format (Testclip 15.12.2026, Vorbild @MapExtraa): Alexander gegen Tyrus, 332 v. Chr.
// Quellen: Arrian, Anabasis 2.15-2.24; Diodor 17.40-46; Curtius 4.2-4; World History Encyclopedia "Alexander's Siege of Tyre".
// Alles 2D auf Canvas: Regionskarte (Natural Earth 10m, window.EMED) + Detailkarte Tyrus (schematisch, in Metern).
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

// ---------- Regionskarte ----------
const COS = Math.cos(34 * Math.PI / 180);
function projR(cam, lon, lat) { return [W / 2 + (lon - cam.lon) * COS * cam.s, H / 2 - (lat - cam.lat) * cam.s]; }
const CITIES = { issus: [36.2, 36.85, "ISSUS"], aradus: [35.86, 34.86, "ARADUS"], byblos: [35.65, 34.12, "BYBLOS"], sidon: [35.37, 33.56, "SIDON"], tyre: [35.19, 33.27, "TYRE"], gaza: [34.45, 31.5, "GAZA"] };
const ROUTE = [[36.2, 36.85], [36.0, 36.3], [35.86, 34.86], [35.65, 34.12], [35.37, 33.56], [35.19, 33.27]];
const ROUTE2 = [[35.19, 33.27], [34.9, 32.6], [34.45, 31.5], [33.2, 31.15], [31.6, 30.9]];
function regionBase(cam) {
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  // Wellenstriche
  g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; const r = rnd(3);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); }
  const path = new Path2D();
  for (const ring of EMED) { ring.forEach(([lo, la], k) => { const [x, y] = projR(cam, lo, la); k ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22; g.lineJoin = "round"; g.stroke(path); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 8; g.stroke(path);
  g.fillStyle = C.land; g.fill(path); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(path); g.restore();
  // Regionsnamen
  label2(cam, 33.0, 35.05, "CYPRUS", 30); label2(cam, 30.8, 30.2, "EGYPT", 34); label2(cam, 36.3, 34.45, "PHOENICIA", 24, .5);
  label2(cam, 33.6, 33.4, "MEDITERRANEAN", 24, .5, "#e8f0f0");
}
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

// ---------- Detailkarte Tyrus (Meter; x Ost, y Süd; Insel-Mitte 0,0) ----------
const COASTX = 1100, ISLE_E = 300; // 800 m Meerenge
const ISLE = (() => { const r = rnd(11), pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const w = 1 + (r() - .5) * .08; pts.push([Math.cos(a) * 320 * w - (Math.cos(a) > 0 ? 0 : 20), Math.sin(a) * 560 * w]); } return pts; })();
const COAST = (() => { const r = rnd(5), pts = []; pts.push([COASTX, -60000]); for (let y = -2600; y <= 2600; y += 80) pts.push([COASTX + Math.sin(y / 300) * 25 + (r() - .5) * 20, y]); pts.push([COASTX, 60000]); return pts; })();
const HOUSES = (() => { const r = rnd(21), out = []; for (let i = 0; i < 260; i++) { const x = (r() - .5) * 540, y = (r() - .5) * 980; if ((x / 270) ** 2 + (y / 500) ** 2 > 1) continue; out.push([x, y, 26 + r() * 22, 20 + r() * 18, r() < .3 ? "#c9876a" : r() < .5 ? "#e8d8b8" : "#d9c39a"]); } return out; })();
const OLDTYRE = (() => { const r = rnd(31), out = []; for (let i = 0; i < 70; i++) { const x = COASTX + 90 + r() * 330, y = -40 + (r() - .5) * 700; out.push([x, y, 26 + r() * 20, 20 + r() * 16, r() < .3 ? "#c9876a" : "#dcc69c", r()]); } return out.sort((a, b) => a[5] - b[5]); })();
const TOWERS = ISLE.filter((_, i) => i % 3 === 0);
function P(cam, x, y) { return [W / 2 + (x - cam.x) * cam.z, H / 2 + (y - cam.y) * cam.z]; }
function polyPath(cam, pts) { const p = new Path2D(); pts.forEach(([x, y], k) => { const [sx, sy] = P(cam, x, y); k ? p.lineTo(sx, sy) : p.moveTo(sx, sy); }); p.closePath(); return p; }
const SHIPS_T = [[-520, -300, 1], [-560, 250, 1], [-150, -760, -1], [200, -720, 1], [560, -400, 1], [620, 300, -1], [180, 760, 1], [-250, 720, -1], [700, -40, -1], [-640, -20, 1]];
function ring(n, rx, ry, off = 0) { const out = []; for (let i = 0; i < n; i++) { const a = off + i / n * Math.PI * 2; out.push([Math.cos(a) * rx + 60, Math.sin(a) * ry, Math.cos(a) < 0 ? 1 : -1]); } return out; }
const RING = ring(22, 560, 840, .1);
function local(cam, st, t) {
  const z = cam.z, ic = clamp(z / .55, .8, 2.2);
  // Meer mit Tiefe (dunkler an der Insel)
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  const [ix, iy] = P(cam, 0, 0); const dg = g.createRadialGradient(ix, iy, 300 * z, ix, iy, 1100 * z); dg.addColorStop(0, st.deep ? "#3f6474" : C.seaDeep); dg.addColorStop(1, "rgba(111,147,160,0)"); g.fillStyle = dg; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; { const r = rnd(9); for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, o = (t * 8 + i * 13) % 20; g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + 9, y - 5, x + o + 18, y); g.quadraticCurveTo(x + o + 27, y + 5, x + o + 36, y); g.stroke(); } }
  // Festland
  const land = new Path2D(); COAST.forEach(([x, y], k) => { const [sx, sy] = P(cam, x, y); k ? land.lineTo(sx, sy) : land.moveTo(sx, sy); }); { const [a, b] = P(cam, 60000, 60000), [c, d] = P(cam, 60000, -60000); land.lineTo(a, b); land.lineTo(c, d); land.closePath(); }
  // Landenge (heute) aus Sand
  if (st.sand > 0) { const s = st.sand, wN = lerp(30, 420, s), wS = lerp(30, 460, s); const pth = new Path2D(); const Q = (x, y) => P(cam, x, y);
    let [a, b] = Q(ISLE_E - 60, -wN * .75); pth.moveTo(a, b); let [c, d] = Q((ISLE_E + COASTX) / 2, -wN * .35); let [e, f] = Q(COASTX + 40, -wN * 1.5); pth.quadraticCurveTo(c, d, e, f);
    [a, b] = Q(COASTX + 40, wS * 1.5); pth.lineTo(a, b); [c, d] = Q((ISLE_E + COASTX) / 2, wS * .35); [e, f] = Q(ISLE_E - 60, wS * .75); pth.quadraticCurveTo(c, d, e, f); pth.closePath();
    g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 18; g.lineJoin = "round"; g.stroke(pth); g.fillStyle = "#ead7a6"; g.fill(pth); g.restore(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 20 * ic; g.lineJoin = "round"; g.stroke(land); g.fillStyle = C.land; g.fill(land); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(land); g.restore();
  // Alt-Tyrus auf dem Festland (wird abgerissen)
  const nOld = Math.round(OLDTYRE.length * st.oldCity);
  for (let i = OLDTYRE.length - nOld; i < OLDTYRE.length; i++) { const [x, y, w, h, c] = OLDTYRE[i]; const [sx, sy] = P(cam, x, y); g.fillStyle = c; g.strokeStyle = C.ink; g.lineWidth = 1.5; g.fillRect(sx, sy, w * z, h * z); g.strokeRect(sx, sy, w * z, h * z); }
  // Damm
  if (st.cw > 0) { const x0 = COASTX + 10, x1 = lerp(COASTX + 10, ISLE_E - 10, st.cw), hw = (st.cwW || 60) / 2;
    const [ax, ay] = P(cam, x1, -hw), [bx, by] = P(cam, x0, hw); g.save(); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(ax - 8, ay - 8, bx - ax + 16, by - ay + 16);
    g.fillStyle = C.stone; g.fillRect(ax, ay, bx - ax, by - ay); const r = rnd(77); g.fillStyle = C.stoneD; for (let i = 0; i < 260; i++) { const xx = lerp(x1, x0, r()), yy = (r() - .5) * hw * 1.8; const [sx, sy] = P(cam, xx, yy); g.beginPath(); g.arc(sx, sy, (2 + r() * 4) * ic, 0, 7); g.fill(); }
    g.strokeStyle = C.ink; g.lineWidth = 2.5; g.strokeRect(ax, ay, bx - ax, by - ay); g.restore(); }
  if (st.plan) { const [a, b] = P(cam, COASTX, 0), [c] = P(cam, ISLE_E, 0); g.save(); g.globalAlpha = st.plan; g.strokeStyle = C.red; g.lineWidth = 5; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(a, b); g.lineTo(c, b); g.stroke(); g.restore(); }
  // Häfen (Sidonischer im Norden, Ägyptischer im Süden)
  g.save(); g.strokeStyle = C.stoneD; g.lineWidth = 9 * ic; g.lineCap = "round";
  for (const s of [-1, 1]) { g.beginPath(); const [a, b] = P(cam, 140, 520 * s), [c, d] = P(cam, 330, 640 * s), [e, f] = P(cam, 330, 470 * s); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); }
  g.restore();
  // Insel
  const isle = polyPath(cam, ISLE); g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22 * ic; g.lineJoin = "round"; g.stroke(isle); g.fillStyle = C.land2; g.fill(isle); g.restore();
  g.save(); g.clip(isle); for (const [x, y, w, h, c] of HOUSES) { const [sx, sy] = P(cam, x, y); g.fillStyle = st.captured ? mix(c, "#c0392b", st.captured * .45) : c; g.strokeStyle = "rgba(59,42,26,.8)"; g.lineWidth = 1.2; g.fillRect(sx, sy, w * z, h * z); g.strokeRect(sx, sy, w * z, h * z); } g.restore();
  // Mauer + Türme
  g.save(); g.lineJoin = "round"; g.strokeStyle = C.ink; g.lineWidth = 16 * ic; g.stroke(isle); g.strokeStyle = st.wallHi ? mix("#cdbb94", "#ffd84d", st.wallHi) : "#cdbb94"; g.lineWidth = 10 * ic; g.stroke(isle); g.restore();
  for (const [x, y] of TOWERS) { const [sx, sy] = P(cam, x, y); g.fillStyle = "#cdbb94"; g.strokeStyle = C.ink; g.lineWidth = 2.5; const s = 13 * ic; g.fillRect(sx - s, sy - s, s * 2, s * 2); g.strokeRect(sx - s, sy - s, s * 2, s * 2); }
  // Bresche im Süden
  if (st.breach > 0) { const [bx, by] = P(cam, 230, 390); g.save(); g.translate(bx, by); g.fillStyle = "#5a4a35"; for (let i = 0; i < 9; i++) { const a = i * .7; g.beginPath(); g.arc(Math.cos(a) * 18 * ic * st.breach, Math.sin(a) * 14 * ic * st.breach, 7 * ic, 0, 7); g.fill(); }
    g.strokeStyle = "#2b1a0c"; g.lineWidth = 5; g.beginPath(); g.moveTo(-22 * ic, -16 * ic); g.lineTo(-4, 0); g.lineTo(-14 * ic, 12 * ic); g.moveTo(-4, 0); g.lineTo(20 * ic, -8 * ic); g.stroke(); g.restore(); }
  // Tempel des Melqart + Flagge
  { const [sx, sy] = P(cam, -60, -40); temple(sx, sy, .9 * ic); }
  { const [sx, sy] = P(cam, 60, -60); flag(sx, sy, st.flagRed > 0 ? mix(C.purple, C.red, st.flagRed) : C.purple, .9 * ic, t * 4); }
  // Belagerungstürme auf dem Damm
  if (st.towers > 0) { const x1 = lerp(COASTX + 10, ISLE_E - 10, st.cw); for (const yy of [-18, 18]) { const [sx, sy] = P(cam, x1 + 40, yy); if (st.charred) charred(sx + (yy > 0 ? 18 : -18) * ic, sy, ic * .9, t, yy > 0 ? 3 : 4); else siegeTower(sx + (yy > 0 ? 18 : -18) * ic, sy, ic * .9 * eo(st.towers), st.burn, t, yy > 0 ? 3 : 4); } }
  // Schiffe
  for (const s of st.ships || []) { const [sx, sy] = P(cam, s[0], s[1]); ship(sx, sy, s[2], s[3], (s[4] || .9) * ic, t, s[5] || {}); }
  // Pfeile vom Wall
  if (st.arrows > 0) { const tip = lerp(COASTX + 10, ISLE_E - 10, st.cw); const r = rnd(5); for (let i = 0; i < 34; i++) { const ph = (t * .9 + r()) % 1, sx0 = ISLE_E + 10, sy0 = (r() - .5) * 360, ex = tip + 20 + r() * 160, ey = (r() - .5) * 80;
      const x = lerp(sx0, ex, ph), y = lerp(sy0, ey, ph) - Math.sin(ph * Math.PI) * 140; const [px, py] = P(cam, x, y); const [qx, qy] = P(cam, lerp(sx0, ex, ph - .06), lerp(sy0, ey, ph - .06) - Math.sin((ph - .06) * Math.PI) * 140);
      g.save(); g.globalAlpha = st.arrows; g.strokeStyle = "#2b1a0c"; g.lineWidth = 5; g.beginPath(); g.moveTo(qx, qy); g.lineTo(px, py); g.stroke(); g.restore(); } }
  // Stoßwellen der Rammböcke
  if (st.rams > 0) for (const [x, y, ph] of [[-320, -200, 0], [-300, 260, .3], [250, 400, .55], [-120, -540, .8], [300, -330, .15]]) { const k = (t * 1.3 + ph) % 1; const [sx, sy] = P(cam, x, y); g.save(); g.globalAlpha = st.rams * (1 - k); g.strokeStyle = "#fff"; g.lineWidth = 8; g.beginPath(); g.arc(sx, sy, 14 + k * 90 * ic, 0, 7); g.stroke(); g.fillStyle = "rgba(150,130,100,.5)"; g.beginPath(); g.arc(sx, sy, 8 + k * 30, 0, 7); g.fill(); g.restore(); }
  // gestrichelte Umrisse (heute)
  if (st.ghost > 0) { g.save(); g.globalAlpha = st.ghost; g.setLineDash([14, 10]); g.strokeStyle = C.red; g.lineWidth = 5; g.stroke(isle); const [ax, ay] = P(cam, ISLE_E, -30), [bx, by] = P(cam, COASTX, 30); g.strokeRect(ax, ay, bx - ax, by - ay); g.restore(); }
}
function mix(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = [16, 8, 0].map((s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(t)))); return "rgb(" + c.join(",") + ")"; }
function temple(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "#f4ead2"; g.strokeStyle = C.ink; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-34, -22); g.lineTo(0, -44); g.lineTo(34, -22); g.closePath(); g.fill(); g.stroke(); g.fillRect(-34, -22, 68, 8); g.strokeRect(-34, -22, 68, 8);
  for (let k = -26; k <= 26; k += 13) { g.fillRect(k - 3.5, -14, 7, 30); g.strokeRect(k - 3.5, -14, 7, 30); } g.fillRect(-38, 16, 76, 8); g.strokeRect(-38, 16, 76, 8); g.restore(); }
function siegeTower(x, y, s, burn, t, seed) { if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = burn > .6 ? "#3a2a20" : "#8a5a32"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, 10); g.lineTo(-16, -92); g.lineTo(16, -92); g.lineTo(22, 10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = burn > .6 ? "#2a1d15" : "#c49a6c"; for (let k = 0; k < 4; k++) { g.fillRect(-14, -84 + k * 23, 28, 9); } g.strokeStyle = "#2b1a0c"; g.lineWidth = 2; for (let k = 0; k < 4; k++) g.strokeRect(-14, -84 + k * 23, 28, 9);
  g.restore(); if (burn > 0) { smoke(x, y - 90 * s, s * 1.3, t, seed + 4, .5 * burn); fireAt(x, y - 20 * s, s * 1.7 * clamp(burn * 1.4), t, seed); fireAt(x, y - 70 * s, s * 1.3 * clamp(burn * 1.4 - .2), t, seed + 1); } }

function charred(x, y, s, t, seed) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "#2a1d15"; g.strokeStyle = "#111"; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, 10); g.lineTo(-18, -30); g.lineTo(-6, -44); g.lineTo(4, -28); g.lineTo(14, -38); g.lineTo(22, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); smoke(x, y - 40 * s, s * .9, t, seed + 4, .25); }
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
function medallion(x, y, s, a, name = "ALEXANDER") { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.scale(s * lerp(.4, 1, back(a)), s * lerp(.4, 1, back(a)));
  g.fillStyle = C.gold; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 5; g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.clip(); g.fillStyle = "#d8e6e8"; g.fillRect(-80, -80, 160, 160);
  // Körper: Brustpanzer (Linothorax) + roter Umhang
  g.fillStyle = C.red; g.beginPath(); g.moveTo(-70, 80); g.quadraticCurveTo(-60, 26, 0, 22); g.quadraticCurveTo(60, 26, 70, 80); g.fill(); g.fillStyle = "#efe3c4"; g.beginPath(); g.moveTo(-40, 80); g.quadraticCurveTo(-36, 34, 0, 32); g.quadraticCurveTo(36, 34, 40, 80); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
  // Hals + Kopf
  g.fillStyle = "#f1c9a0"; g.fillRect(-11, 8, 22, 26); g.beginPath(); g.ellipse(0, -12, 34, 40, 0, 0, 7); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
  // Locken (blond, Anastole)
  g.fillStyle = "#d9a441"; for (const [hx, hy, hr] of [[-26, -40, 14], [-10, -50, 15], [8, -51, 15], [25, -42, 14], [34, -24, 11], [-34, -24, 11], [0, -56, 10]]) { g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.fill(); g.stroke(); }
  // Gesicht
  g.fillStyle = "#2b1a0c"; g.beginPath(); g.arc(-12, -10, 4.5, 0, 7); g.arc(12, -10, 4.5, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-10.5, -11.5, 1.5, 0, 7); g.arc(13.5, -11.5, 1.5, 0, 7); g.fill();
  g.strokeStyle = "#2b1a0c"; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, -20); g.lineTo(-6, -18); g.moveTo(18, -20); g.lineTo(6, -18); g.stroke(); g.beginPath(); g.arc(0, 8, 9, .3, Math.PI - .3); g.stroke();
  g.restore(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke();
  g.font = "800 26px Montserrat"; const w = g.measureText(name).width + 34; g.fillStyle = C.redD; rr(-w / 2, 82, w, 44, 10); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 0, 105); g.restore(); }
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

// ---------- Shots ----------
const TYRE_FLEET = (t, k = 1) => SHIPS_T.map(([x, y, d], i) => [x + Math.sin(t * .4 + i) * 40 * k, y + Math.cos(t * .3 + i) * 20 * k, d, C.purple, .9, { wake: true }]);
const HOOK_FLEET = (t) => { const o = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * .35; o.push([Math.cos(a) * 470 + 40, Math.sin(a) * 760, -Math.sin(a) >= 0 ? 1 : -1, C.purple, 1, { wake: true }]); } return o; };
const MAC_RING = (a = 1, rams = 0, t = 0) => RING.slice(0, Math.round(RING.length * a)).map(([x, y, d]) => [x, y, d, C.red, .9, {}]);
const RAMMERS = (k, t) => [[-430, -200, 1], [-400, 260, 1], [330, 470, -1], [-140, -680, 1], [400, -330, -1]].map(([x, y, d], i) => [x + Math.sin(t * 2.6 + i) * 14 * k, y, d, C.red, 1.2, { ram: k }]);
const CAMI = { x: 720, y: 0, z: .46 };
const CAMR = { lon: 34.9, lat: 33.6, s: 230 };
function camL(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) }; }
function camR(a, b, k) { return { lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), s: lerp(a.s, b.s, k) }; }
const ST = (o) => Object.assign({ cw: 0, cwW: 60, oldCity: 1, towers: 0, burn: 0, ships: [], arrows: 0, rams: 0, breach: 0, captured: 0, flagRed: 0, sand: 0, ghost: 0, deep: 0, plan: 0, wallHi: 0 }, o);

function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { // Cold Open: Tag 1 -> Tag 210 im Zeitraffer
      const ff = ramp(t, WT(0, 7) - .1, WT(0, 10) - .1); const day = Math.max(1, Math.round(lerp(1, 210, ez(ff))));
      const cam = camL({ x: 520, y: 0, z: .6 }, { x: 700, y: 20, z: .47 }, eo(t / .4) * .7 + ez(ff) * .3);
      const ships = ff < .5 ? HOOK_FLEET(t) : MAC_RING(ez(ramp(ff, .3, 1)));
      if (ff >= .5) ships.push(...TYRE_FLEET(t).slice(0, 3).map((s) => [s[0] * .25, s[1] * .9, s[2], C.purple, .7, {}]));
      local(cam, ST({ cw: ez(ff), towers: ff > .6 ? 1 : 0, ships, flagRed: ramp(t, WT(0, 12) - .15, WT(0, 12) + .2), captured: ramp(t, WT(0, 12), WT(0, 12) + .4), rams: ff > .7 && ff < 1 ? 1 : 0 }), t);
      header("DAY " + day, 1, 1 + .15 * Math.max(0, 1 - lt / .35), 300, 130);
      stamp("NO SHIPS", ramp(t, WT(0, 5) - .05, WT(0, 5) + .3) * (1 - ramp(t, WT(0, 7) - .2, WT(0, 7))), 560, 1110);
      medallion(330, 900, .95, ramp(t, WT(0, 3) - .1, WT(0, 3) + .3) * (1 - ramp(t, WT(0, 7) - .2, WT(0, 7))));
      if (lt > WT(0, 13) - .1) header("?", 1, 1, 1000, 260 * eo(ramp(t, WT(0, 13) - .1, WT(0, 13) + .2)) + 1);
      return; }
    case 1: { const cam = camR({ lon: 35.3, lat: 34.6, s: 200 }, { lon: 35.0, lat: 33.6, s: 220 }, ez(k)); regionBase(cam);
      const pts = ROUTE.map(([a, b]) => projR(cam, a, b)); const prog = ez(ramp(lt, .2, d * .8)); const end = dashedPath(pts, prog, C.red, 8);
      dashedPath(ROUTE2.map(([a, b]) => projR(cam, a, b)), ramp(lt, d * .78, d), C.red, 6, [10, 14]);
      for (const c of ["issus", "aradus", "byblos", "sidon", "tyre", "gaza"]) { const [x, y] = projR(cam, CITIES[c][0], CITIES[c][1]); cityTag(x, y, CITIES[c][2], c === "gaza" ? ramp(lt, d * .8, d) : 1); }
      if (end) medallion(end[0] - 190, end[1] - 40, .7, ramp(lt, 0, .4));
      header("332 BC", ramp(lt, 0, .25), 1); return; }
    case 2: { const cam = camR({ lon: 35.0, lat: 33.6, s: 220 }, { lon: 35.25, lat: 33.5, s: 330 }, ez(ramp(t, WT(2, 6), BE(2)))); regionBase(cam);
      dashedPath(ROUTE.map(([a, b]) => projR(cam, a, b)), 1, C.red, 8, [18, 12], false);
      const flips = { aradus: WT(2, 1), byblos: WT(2, 3), sidon: WT(2, 5) };
      for (const c of ["issus", "aradus", "byblos", "sidon", "tyre"]) { const [x, y] = projR(cam, CITIES[c][0], CITIES[c][1]); cityTag(x, y, CITIES[c][2], 1, c === "tyre" ? 1 + .25 * Math.max(0, Math.sin((t - WT(2, 8)) * 6)) * ramp(t, WT(2, 8), WT(2, 8) + .1) : 1, c === "tyre" ? C.purpleD : C.label);
        if (c !== "issus") { const red = c === "tyre" ? 0 : ramp(t, flips[c] - .1, flips[c] + .2); flag(x + 10, y - 14, mix(C.purple, C.red, red), .8, t * 4); } }
      if (t > WT(2, 6)) { const [x, y] = projR(cam, CITIES.tyre[0], CITIES.tyre[1]); g.save(); g.strokeStyle = C.red; g.lineWidth = 6; g.globalAlpha = .9; g.beginPath(); g.arc(x, y, 60 + 10 * Math.sin(t * 6), 0, 7); g.stroke(); g.restore(); }
      stamp("OPEN", ramp(t, WT(2, 4) - .1, WT(2, 4) + .2) * (1 - ramp(t, WT(2, 6) - .2, WT(2, 6))), 470, 980, -.1, "#2e7d32");
      return; }
    case 3: { const tr = ez(ramp(lt, 0, .7)); if (tr < 1) { const cam = camR({ lon: 35.25, lat: 33.5, s: 330 }, { lon: 35.19, lat: 33.27, s: 2600 }, tr); regionBase(cam); g.save(); g.globalAlpha = tr; local(camL({ x: 380, y: 0, z: .12 }, CAMI, tr), ST({ ships: TYRE_FLEET(t) }), t); g.restore(); }
      else local(camL(CAMI, { x: 660, y: 0, z: .5 }, ez(ramp(lt, .7, d))), ST({ ships: TYRE_FLEET(t) }), t);
      const cam = camL(CAMI, { x: 660, y: 0, z: .5 }, ez(ramp(lt, .7, d))); const [ax, ay] = P(cam, ISLE_E, 0), [bx] = P(cam, COASTX, 0);
      measure(ax, ay, bx, ay, ramp(t, WT(3, 6) - .3, WT(3, 6) + .4)); counter("800 M", "OPEN SEA", ramp(t, WT(3, 6) - .1, WT(3, 6) + .3), (ax + bx) / 2, ay - 170);
      { const [x, y] = P(cam, 0, -720); cityTag(x, y, "TYRE", ramp(lt, .6, 1)); } { const [x, y] = P(cam, COASTX + 80, 700); }
      return; }
    case 4: { const cam = camL({ x: 660, y: 0, z: .5 }, { x: 250, y: 40, z: 1.05 }, ez(ramp(lt, 0, 1.4))); local(cam, ST({ ships: TYRE_FLEET(t), wallHi: ramp(t, WT(4, 4), WT(4, 6)) * (.6 + .4 * Math.sin(t * 8)) }), t);
      card(470, 980, 560, 420, ramp(t, WT(4, 8) - .5, WT(4, 8) - .1), (w, h) => { // Querschnitt Mauer vs. Mensch
        g.fillStyle = "#cdbb94"; g.strokeStyle = C.ink; g.lineWidth = 4; const hh = 300 * eo(ramp(t, WT(4, 8) - .3, WT(4, 8) + .4)); g.fillRect(-60, 150 - hh, 120, hh); g.strokeRect(-60, 150 - hh, 120, hh);
        g.strokeStyle = "rgba(59,42,26,.5)"; g.lineWidth = 2; for (let yy = 150 - 30; yy > 150 - hh; yy -= 30) { g.beginPath(); g.moveTo(-60, yy); g.lineTo(60, yy); g.stroke(); }
        pawn(120, 150, .55, "#d9a441"); g.fillStyle = C.ink; g.font = "800 24px Montserrat"; g.textAlign = "center"; g.fillText("1 MAN", 120, 180);
        g.font = "900 70px Cinzel"; g.fillText(Math.round(46 * eo(ramp(t, WT(4, 8) - .3, WT(4, 8) + .4))) + " M", -170, 40); g.font = "800 22px Montserrat"; g.fillText("ACCORDING TO ARRIAN", -170, 90); });
      return; }
    case 5: { const cam = camL({ x: 250, y: 40, z: 1.05 }, CAMI, ez(ramp(lt, 0, 1))); local(cam, ST({ ships: TYRE_FLEET(t, 2.2) }), t);
      banner("THE PROBLEM", ramp(lt, 0, .3)); medallion(640, 1000, .8, ramp(t, WT(5, 5) - .2, WT(5, 5) + .2));
      stamp("NO NAVY", ramp(t, WT(5, 6) - .05, WT(5, 6) + .3), 420, 1150); return; }
    case 6: { local(CAMI, ST({ ships: TYRE_FLEET(t), plan: ramp(t, WT(6, 6), WT(6, 7)), cw: .12 * ez(ramp(t, WT(6, 6), BE(6))) }), t);
      banner("FIRST MOVE · THE ROAD", ramp(lt, 0, .35)); return; }
    case 7: { const cam = camL(CAMI, { x: 640, y: 0, z: .5 }, ez(ramp(lt, 0, d))); const dem = ez(ramp(t, WT(7, 4), BE(7))); local(cam, ST({ ships: TYRE_FLEET(t), plan: 1, cw: lerp(.12, .55, dem), oldCity: 1 - dem * .85 }), t);
      // fliegende Steine von Alt-Tyrus zum Damm
      const tip = lerp(COASTX + 10, ISLE_E - 10, lerp(.12, .55, dem)); const r = rnd(8); for (let n = 0; n < 14; n++) { const ph = (t * .8 + r()) % 1; const x0 = COASTX + 150 + r() * 250, y0 = (r() - .5) * 600; const x = lerp(x0, tip + 30, ph), y = lerp(y0, (r() - .5) * 40, ph) - Math.sin(ph * Math.PI) * 120; const [sx, sy] = P(cam, x, y); g.fillStyle = C.stoneD; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, 9, 0, 7); g.fill(); g.stroke(); }
      { const [x, y] = P(cam, COASTX + 140, 460); cityTag(x, y, "OLD TYRE", ramp(lt, .2, .6)); }
      stamp("STONE BY STONE", ramp(t, WT(7, 16) - .1, WT(7, 16) + .3), 450, 1060, -.08); return; }
    case 8: { const cam = camL({ x: 640, y: 0, z: .5 }, { x: 560, y: 0, z: .66 }, ez(k)); const cw = lerp(.55, .74, eo(k)); local(cam, ST({ ships: TYRE_FLEET(t).map((s, i) => i < 4 ? [lerp(s[0], 620 + i * 40, .6), (i - 1.5) * 160, -1, C.purple, .9, {}] : s), cw, deep: 1, arrows: ramp(t, WT(8, 7), WT(8, 8)) }), t);
      counter("5.5 M", "DEEP WATER", ramp(t, WT(8, 5) - .1, WT(8, 5) + .3), 560, 1110);
      banner("FIRST MOVE · THE ROAD", 1); return; }
    case 9: { const cam = camL({ x: 560, y: 0, z: .66 }, { x: 600, y: -40, z: .95 }, ez(k)); local(cam, ST({ ships: TYRE_FLEET(t), cw: .76, towers: ramp(t, WT(9, 4) - .1, WT(9, 5) + .3), deep: 1, arrows: .5 }), t);
      counter("2", "SIEGE TOWERS", ramp(t, WT(9, 4), WT(9, 5)), 560, 1110); banner("FIRST MOVE · THE ROAD", 1); return; }
    case 10: { const cam = camL({ x: 600, y: -40, z: .95 }, { x: 520, y: -160, z: .8 }, ez(ramp(lt, 0, 1.2))); const tb = WT(10, 14) - .15, tf0 = WT(10, 4) - .2;
      const pf = ez(ramp(t, tf0, tb)); const fx = lerp(150, 470, pf), fy = lerp(-700, -60, pf);
      const ships = TYRE_FLEET(t).slice(4); ships.push([fx, fy, -1, "#3b2a1a", 1.1, { fire: ramp(t, WT(10, 6), WT(10, 7)) * 1 }]); if (pf < .85) { ships.push([fx - 60, fy - 120, -1, C.purple, .9, { wake: true }], [fx + 90, fy - 110, -1, C.purple, .9, { wake: true }]); }
      local(cam, ST({ ships, cw: .76, towers: 1, burn: ramp(t, tb, tb + 1.2), deep: 1 }), t);
      if (pf < .85) { for (const dx of [-60, 90]) { const [a, b] = P(cam, fx + dx, fy - 115), [c2, d2] = P(cam, fx, fy); g.strokeStyle = "#2b1a0c"; g.lineWidth = 3; g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d2); g.stroke(); } }
      { const [x, y] = P(cam, fx, fy); if (t < tb) cityTag(x, y + 30, "FIRE SHIP", ramp(t, tf0, tf0 + .3), 1, C.purpleD); }
      stamp("BURNED", ramp(t, WT(10, 14) - .05, WT(10, 14) + .3), 470, 1050); flash(t, tb + .1); return; }
    case 11: { const tr = ez(ramp(lt, 0, 1.2)); const cam = camR({ lon: 35.19, lat: 33.27, s: 2600 }, { lon: 34.4, lat: 34.3, s: 210 }, tr); regionBase(cam); if (tr < 1) { g.save(); g.globalAlpha = 1 - tr; local(camL({ x: 520, y: -160, z: .8 }, { x: 380, y: 0, z: .2 }, tr), ST({ cw: .76, towers: 1, charred: 1 }), t); g.restore(); }
      banner("SECOND MOVE · THE FLEET", ramp(lt, .2, .55)); medallion(470, 1010, .9, ramp(t, WT(11, 5), WT(11, 7)));
      { const [x, y] = projR(cam, CITIES.tyre[0], CITIES.tyre[1]); cityTag(x, y, "TYRE", tr, 1, C.purpleD); } return; }
    case 12: { const cam = { lon: 34.4, lat: 34.3, s: 210 }; regionBase(cam); banner("SECOND MOVE · THE FLEET", 1);
      const [tx, ty] = projR(cam, CITIES.tyre[0], CITIES.tyre[1]); for (const c of ["aradus", "byblos", "sidon", "tyre"]) { const [x, y] = projR(cam, CITIES[c][0], CITIES[c][1]); cityTag(x, y, CITIES[c][2], 1, 1, c === "tyre" ? C.purpleD : C.label); }
      const p1 = ez(ramp(t, WT(12, 0), WT(12, 9))), p2 = ez(ramp(t, WT(12, 11), BE(12) - .2));
      const srcs = [["aradus", 5], ["byblos", 5], ["sidon", 6]]; for (const [c, n] of srcs) { const [x, y] = projR(cam, CITIES[c][0], CITIES[c][1]); for (let j = 0; j < n; j++) { const ox = -40 - (j % 3) * 46, oy = Math.floor(j / 3) * 40 - 20; const sx = lerp(x + ox, tx - 60 + ox * .6, p1 * .9), sy = lerp(y + oy, ty - 60 + oy * .6, p1 * .9); ship(sx, sy, -1, C.red, .8, t, { wake: true }); } }
      const [cx, cy] = projR(cam, 34.45, 34.75); for (let j = 0; j < 18; j++) { const ox = (j % 6) * 44 - 110, oy = Math.floor(j / 6) * 40 - 40; ship(lerp(cx + ox, tx - 150 + ox * .5, p2), lerp(cy + oy, ty - 60 + oy * .5, p2), 1, C.red, .8, t, { wake: true }); }
      counter("80", "PHOENICIAN SHIPS", ramp(t, WT(12, 6) - .1, WT(12, 6) + .3), 640, 560); counter("+120", "FROM CYPRUS", ramp(t, WT(12, 12) - .1, WT(12, 12) + .3), 300, 1000);
      return; }
    case 13: { const tr = ez(ramp(lt, 0, .8)); if (tr < 1) { regionBase(camR({ lon: 34.4, lat: 34.3, s: 210 }, { lon: 35.19, lat: 33.27, s: 2600 }, tr)); g.save(); g.globalAlpha = tr; }
      const trap = ez(ramp(t, WT(13, 2), WT(13, 7)));
      const tyr = SHIPS_T.slice(0, 6).map(([x, y, d], i) => [lerp(x, 230 + (i % 3) * 40, trap), lerp(y, (i < 3 ? -590 : 590), trap), d, C.purple, .8, {}]);
      local(camL({ x: 380, y: 0, z: .12 }, { x: 300, y: 0, z: .5 }, tr), ST({ ships: [...tyr, ...MAC_RING(ez(ramp(lt, 0, 1.2)))], cw: .76, towers: 1, charred: 1 }), t); if (tr < 1) g.restore();
      const cam = { x: 300, y: 0, z: .5 }; { const [x, y] = P(cam, 230, -720); cityTag(x, y, "SIDONIAN HARBOR", ramp(t, WT(13, 7) - .4, WT(13, 7)), .85, C.purpleD); } { const [x, y] = P(cam, 230, 690); cityTag(x, y, "EGYPTIAN HARBOR", ramp(t, WT(13, 7) - .2, WT(13, 7) + .2), .85, C.purpleD); }
      stamp("TRAPPED", ramp(t, WT(13, 7), WT(13, 7) + .3), 470, 1000, .1); return; }
    case 14: { const cam = camL({ x: 300, y: 0, z: .5 }, { x: 220, y: 0, z: .6 }, ez(k)); const rk = ramp(t, WT(14, 2), WT(14, 4));
      local(cam, ST({ ships: [...MAC_RING(1).filter((_, i) => i % 2), ...RAMMERS(rk, t)], cw: .76, towers: 1, charred: 1, rams: ramp(t, WT(14, 7), WT(14, 9)) }), t);
      banner("THIRD MOVE · THE RAMS", ramp(lt, 0, .35)); return; }
    case 15: { const cam = camL({ x: 220, y: 0, z: .6 }, { x: 240, y: 360, z: 1.3 }, ez(ramp(t, WT(15, 6) - 1, WT(15, 9)))); const tb = WT(15, 9) - .1;
      local(cam, ST({ ships: [...MAC_RING(1).filter((_, i) => i % 2), ...RAMMERS(1, t)], cw: .76, towers: 1, charred: 1, rams: t < tb ? 1 : .3, breach: ramp(t, tb, tb + .25) }), t);
      header("SUMMER 332 BC", ramp(lt, 0, .3), 1, 300, 84); stamp("BREACH", ramp(t, tb, tb + .3), 470, 1020, -.1); flash(t, tb); return; }
    case 16: { const cam = camL({ x: 240, y: 360, z: 1.3 }, { x: 260, y: 60, z: .52 }, ez(ramp(lt, 0, 1.6))); const sh = ez(ramp(t, WT(16, 5), BE(16)));
      const harb = [[[330, -650, -1], [240, -580, -1]], [[330, 650, -1], [240, 590, -1]]]; const ships = [...MAC_RING(1).filter((_, i) => i % 2)];
      for (const h of harb) for (let j = 0; j < 3; j++) ships.push([lerp(h[0][0] + 200 + j * 70, h[1][0] - j * 30, sh), lerp(h[0][1], h[1][1], sh), -1, C.red, .9, { wake: true }]);
      local(cam, ST({ ships, cw: .76, towers: 1, charred: 1, breach: 1, captured: ez(ramp(t, WT(16, 1), BE(16))) * .7, flagRed: ramp(t, WT(16, 10), BE(16)) }), t);
      { const [x, y] = P(cam, 230, 390); medallion(Math.min(x + 260, 720), Math.min(y + 120, 1080), .7, ramp(lt, .2, .6)); dashedPath([[x + 200, y + 170], [x + 40, y + 30]], ez(ramp(lt, .3, 1.3)), C.red, 9); } return; }
    case 17: { const cam = camL({ x: 260, y: 60, z: .52 }, { x: 200, y: 0, z: .55 }, ez(k)); local(cam, ST({ ships: MAC_RING(1).filter((_, i) => i % 2), cw: .76, towers: 1, charred: 1, breach: 1, captured: .7, flagRed: 1 }), t);
      g.fillStyle = "rgba(30,15,10,.35)"; g.fillRect(0, 0, W, H); header("7 MONTHS", ramp(lt, 0, .3), 1, 300, 110);
      counter("8,000", "DEAD", ramp(t, WT(17, 5) - .1, WT(17, 5) + .3), 300, 760, C.redD); counter("30,000", "SOLD AS SLAVES", ramp(t, WT(17, 7) - .1, WT(17, 7) + .3), 620, 1040, C.redD); return; }
    case 18: { const cam = camL({ x: 200, y: 0, z: .55 }, { x: 680, y: 0, z: .5 }, ez(ramp(lt, 0, 1.5))); const sd = ez(ramp(t, WT(18, 6), BE(18)));
      local(cam, ST({ cw: .76, cwW: lerp(60, 120, sd), oldCity: .15, sand: sd, captured: lerp(.5, 0, sd), flagRed: 1 }), t);
      const yr = lerp(-332, 2026, ez(ramp(t, WT(18, 6), BE(18) - .2))); header(yr < 0 ? Math.round(-yr) + " BC" : "AD " + Math.max(1, Math.round(yr)), 1, 1, 300, 110);
      if (t > WT(18, 0) && t < WT(18, 6) + .5) { const [x, y] = P(cam, 700, 0); cityTag(x, y + 40, "ALEXANDER'S ROAD", ramp(t, WT(18, 0), WT(18, 2))); } return; }
    case 19: { const cam = camL({ x: 680, y: 0, z: .5 }, { x: 640, y: 0, z: .46 }, ez(k)); local(cam, ST({ cw: .76, cwW: 120, oldCity: .15, sand: 1, flagRed: 1, ghost: ramp(t, WT(19, 9), WT(19, 12)) }), t);
      header("TODAY", ramp(lt, 0, .3), 1, 300, 120); { const [x, y] = P(cam, 0, -700); cityTag(x, y, "TYRE, LEBANON", ramp(lt, .2, .6)); }
      stamp("PENINSULA", ramp(t, WT(19, 7) - .05, WT(19, 7) + .3), 470, 1020, -.1); { const [x, y] = P(cam, 700, 0); cityTag(x, y - 130, "ROAD BURIED HERE", ramp(t, WT(19, 9), WT(19, 11))); } return; }
    case 20: { // Schluss: zurück zur Insel wie in Sekunde 0 (Loop)
      const back2 = ez(ramp(lt, d - 1.6, d - .1)); const cam = camL({ x: 640, y: 0, z: .46 }, { x: 560, y: 0, z: .6 }, back2);
      local(cam, ST({ cw: .76 * (1 - back2), cwW: 120, oldCity: lerp(.15, 1, back2), sand: 1 - back2, flagRed: 1 - back2, ships: back2 > .5 ? TYRE_FLEET(t) : [] }), t);
      { const [x, y] = P(cam, 60, -60); g.save(); g.globalAlpha = ramp(lt, 0, .4) * (1 - back2); g.strokeStyle = C.purple; g.lineWidth = 8; g.beginPath(); g.arc(x, y - 30, 120 + 8 * Math.sin(t * 5), 0, 7); g.stroke(); g.restore(); }
      header("ONE CITY", ramp(lt, .2, .5) * (1 - back2), 1, 300, 110); if (back2 > .9) header("DAY 1", ramp(back2, .9, 1), 1, 300, 130); return; }
  } }
function flash(t, at) { const k = 1 - clamp((t - at) / .35); if (t < at || k <= 0) return; g.fillStyle = `rgba(255,240,220,${.55 * k})`; g.fillRect(0, 0, W, H); }

window.__S = { cv, dur: TM[TM.length - 1].end, frame(t) {
  let i = 0; while (i < TM.length - 1 && t >= BS(i + 1)) i++;
  g.save(); // Schnitt-Ruck (Crash-Zoom am Beat-Anfang, im Cold Open zusätzlich Wackeln)
  const lt = t - BS(i); const pk = i === 0 ? Math.max(0, 1 - t / .4) * .12 : Math.max(0, 1 - lt / .25) * .035; g.translate(W / 2, H / 2); g.scale(1 + pk, 1 + pk);
  if (i === 0 && t < .45) g.translate(Math.sin(t * 90) * 14 * (1 - t / .45), Math.cos(t * 77) * 10 * (1 - t / .45)); g.translate(-W / 2, -H / 2);
  shot(i, t); g.restore();
  if (i === 0) { flash(t, .05); }
  g.drawImage(paper, 0, 0); captions(t); } };
})();
