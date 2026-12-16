// Karten-Strategie-Format: Thermopylae 480 v. Chr. (Autopilot 16.12.2026). Quellen: Herodot 7.175-238; Britannica; Kraft et al. 1987.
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

// ---------- Regionskarte (Griechenland / Ägäis) ----------
const COS = Math.cos(38 * Math.PI / 180);
function projR(cam, lon, lat) { return [W / 2 + (lon - cam.lon) * COS * cam.s, H / 2 - (lat - cam.lat) * cam.s]; }
const CITIES = { sardis: [28.04, 38.49, "SARDIS"], abydos: [26.40, 40.19, "HELLESPONT"], therm: [22.54, 38.80, "THERMOPYLAE"], athens: [23.73, 37.98, "ATHENS"], sparta: [22.43, 37.07, "SPARTA"], salamis: [23.50, 37.96, "SALAMIS"], plataea: [23.27, 38.22, "PLATAEA"] };
const P_ROUTE = [[28.04, 38.49], [27.2, 39.3], [26.4, 40.19], [26.2, 40.75], [25.3, 40.95], [24.4, 40.85], [23.7, 40.75], [22.95, 40.6], [22.55, 40.1], [22.45, 39.4], [22.54, 38.80]];
const P_ROUTE2 = [[22.54, 38.80], [22.95, 38.55], [23.35, 38.3], [23.73, 37.98]];
const S_ROUTE = [[22.43, 37.07], [22.35, 37.55], [22.75, 37.85], [22.98, 37.93], [23.2, 38.25], [22.95, 38.55], [22.54, 38.80]];
function regionBase(cam) {
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; const r = rnd(3);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); }
  const path = new Path2D();
  for (const ring of EMED) { ring.forEach(([lo, la], k) => { const [x, y] = projR(cam, lo, la); k ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22; g.lineJoin = "round"; g.stroke(path); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 8; g.stroke(path);
  g.fillStyle = C.land; g.fill(path); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(path); g.restore();
  label2(cam, 21.6, 39.6, "GREECE", 30); label2(cam, 25.2, 38.6, "AEGEAN SEA", 26, .55, "#e8f0f0"); label2(cam, 28.3, 39.6, "PERSIA", 26, .55);
  label2(cam, 25.4, 41.5, "THRACE", 24, .45);
}
const rCity = (cam, c) => projR(cam, CITIES[c][0], CITIES[c][1]);

// ---------- Detailkarte Thermopylae (schematisch; x Ost, y Süd; Mitteltor = 0) ----------
const halfW = (x) => Math.min(260, 70 + Math.max(0, Math.abs(x) - 250) * .18);
const coastY = (x) => -halfW(x) - 15 + Math.sin(x / 170) * 10;
const PATHA = [[-900, 260], [-820, 620], [-500, 950], [0, 1080], [500, 940], [820, 600], [700, 160]]; // Anopaea-Pfad (schematisch)
const PERS = (() => { const r = rnd(41), o = []; for (let x = -150; x > -3400; x -= 21) for (let y = -halfW(x) + 16; y < halfW(x) - 12; y += 21) o.push([x + (r() - .5) * 8, y + (r() - .5) * 8, r()]); return o; })();
const MTN = (() => { const r = rnd(9), o = []; for (let i = 0; i < 700; i++) { const x = -3400 + r() * 6800, y = 90 + r() * 1700; if (y > halfW(x) + 40) o.push([x, y, 40 + r() * 50]); } return o.sort((a, b) => a[1] - b[1]); })();
const DEAD = (() => { const r = rnd(17), o = []; for (let i = 0; i < 70; i++) { const x = -150 - r() * 180, y = (r() - .5) * 2 * (halfW(x) - 15); o.push([x, y, r() * 6]); } return o; })();
function P(cam, x, y) { return [W / 2 + (x - cam.x) * cam.z, H / 2 + (y - cam.y) * cam.z]; }
const vis = (sx, sy, m = 60) => sx > -m && sx < W + m && sy > -m && sy < H + m;
function hoplite(sx, sy, s, dir, t, ph = 0, col = C.red) { g.save(); g.translate(sx, sy + Math.sin(t * 5 + ph) * 1.2 * s); g.scale(s * dir, s);
  g.strokeStyle = "#3a2615"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-6, 8); g.lineTo(22, -16); g.stroke(); g.fillStyle = "#9aa0a6"; g.beginPath(); g.moveTo(22, -16); g.lineTo(27, -20); g.lineTo(20, -19); g.fill(); // Speer
  g.fillStyle = col; g.strokeStyle = C.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-8, 10); g.quadraticCurveTo(-8, -6, 0, -6); g.quadraticCurveTo(8, -6, 8, 10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#c08a2e"; g.beginPath(); g.arc(0, -13, 6.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.redD; g.fillRect(-6, -22, 12, 3.5); // Helm + Busch
  g.fillStyle = "#d9a441"; g.beginPath(); g.arc(5, 2, 8.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#b07a22"; g.beginPath(); g.arc(5, 2, 3.5, 0, 7); g.fill(); // Bronzeschild
  g.restore(); }
function persian(sx, sy, s, dir, t, ph = 0, col = C.purple, imm = 0) { g.save(); g.translate(sx, sy + Math.sin(t * 6 + ph * 9) * 1.5 * s); g.scale(s * dir, s);
  g.strokeStyle = "#3a2615"; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, 6); g.lineTo(14, -12); g.stroke(); // kurzer Speer
  g.fillStyle = imm ? "#4b2370" : col; g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-8, 10); g.quadraticCurveTo(-8, -6, 0, -6); g.quadraticCurveTo(8, -6, 8, 10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f1c9a0"; g.beginPath(); g.arc(0, -12, 5.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = imm ? "#e9b949" : "#efe3c4"; g.beginPath(); g.ellipse(0, -16, 6.5, 3.5, 0, 0, 7); g.fill(); // Tiara/Kappe
  g.fillStyle = "#b89458"; g.fillRect(3, -5, 7, 14); g.strokeRect(3, -5, 7, 14); // Weidenschild
  if (imm) { g.fillStyle = "#e9b949"; g.fillRect(-8, 2, 16, 2.5); }
  g.restore(); }
function cross(sx, sy, s) { g.save(); g.translate(sx, sy); g.strokeStyle = "rgba(60,20,20,.75)"; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(-6 * s, -6 * s); g.lineTo(6 * s, 6 * s); g.moveTo(6 * s, -6 * s); g.lineTo(-6 * s, 6 * s); g.stroke(); g.restore(); }
// Spartaner-Block (vor der Mauer) und Verbündete (hinter der Mauer)
const SPART = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 7; r++) SPART.push([c, -54 + r * 18]);
const ALLY = []; { const r = rnd(5); for (let x = 50; x < 330; x += 22) for (let y = -halfW(x) + 18; y < halfW(x) - 14; y += 22) ALLY.push([x + (r() - .5) * 6, y + (r() - .5) * 6]); }
function local(cam, st, t) {
  const z = cam.z, ic = clamp(z / 1.1, .45, 2.4);
  // Land (Ebene) als Grund, Meer oben, Berg unten
  g.fillStyle = C.land; g.fillRect(0, 0, W, H);
  const silt = st.silt || 0;
  const sea = new Path2D(); { const xs = []; for (let x = -4000; x <= 4000; x += 40) xs.push(x); const [a, b] = P(cam, -4000, -9000); sea.moveTo(a, b); for (const x of xs) { const [sx, sy] = P(cam, x, coastY(x) - silt * 1500 + Math.sin(x / 90) * 18 * silt); sea.lineTo(sx, sy); } const [c, d] = P(cam, 4000, -9000); sea.lineTo(c, d); sea.closePath(); }
  g.save(); g.fillStyle = C.sea; g.fill(sea); g.strokeStyle = C.seaHalo; g.lineWidth = 18 * ic; g.stroke(sea); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(sea); g.restore();
  { const r = rnd(3); g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const [x, y] = P(cam, -3000 + r() * 6000, -300 - silt * 1500 - r() * 2400); if (!vis(x, y)) continue; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); } }
  // Berg Kallidromos
  const mt = new Path2D(); { const [a, b] = P(cam, -4000, 9000); mt.moveTo(a, b); for (let x = -4000; x <= 4000; x += 40) { const [sx, sy] = P(cam, x, halfW(x) + Math.sin(x / 120) * 8); mt.lineTo(sx, sy); } const [c, d] = P(cam, 4000, 9000); mt.lineTo(c, d); mt.closePath(); }
  g.save(); g.fillStyle = "#cdb487"; g.fill(mt); g.strokeStyle = "#5a4630"; g.lineWidth = 4; g.stroke(mt); g.restore();
  for (const [x, y, s] of MTN) { const [sx, sy] = P(cam, x, y); const h = s * z; if (!vis(sx, sy, h)) continue; g.fillStyle = "#b99d6e"; g.strokeStyle = "#5a4630"; g.lineWidth = 2; g.beginPath(); g.moveTo(sx - h * .7, sy); g.lineTo(sx, sy - h); g.lineTo(sx + h * .7, sy); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#efe3c4"; g.beginPath(); g.moveTo(sx - h * .18, sy - h * .74); g.lineTo(sx, sy - h); g.lineTo(sx + h * .18, sy - h * .74); g.closePath(); g.fill(); }
  // Straße
  { g.save(); g.strokeStyle = "rgba(122,75,42,.55)"; g.lineWidth = 5 * ic; g.setLineDash([16 * ic, 12 * ic]); g.beginPath(); const [a, b] = P(cam, -4000, 0), [c, d] = P(cam, 4000, 0); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.restore(); }
  // Hügel Kolonos (östlich der Mauer)
  { const [sx, sy] = P(cam, 150, 10); g.fillStyle = "#d9c08e"; g.strokeStyle = "#5a4630"; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, sy, 60 * z, 42 * z, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(sx, sy, 36 * z, 24 * z, 0, 0, 7); g.stroke(); }
  // Pfad
  if (st.path > 0) { const pts = PATHA.map(([x, y]) => P(cam, x, y)); dashedPath(pts, st.path, C.red, 7, [14, 10]); }
  // Mauer
  if (st.wall > 0) { const y0 = coastY(0) + 6, y1 = halfW(0) - 2, yy = lerp(y1, y0, st.wall); const [ax, ay] = P(cam, -12, yy), [bx, by] = P(cam, 12, y1); g.save(); g.fillStyle = C.stone; g.fillRect(ax, ay, bx - ax, by - ay); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(ax, ay, bx - ax, by - ay);
    g.strokeStyle = "rgba(59,42,26,.55)"; g.lineWidth = 1.5; for (let q = y1 - 12; q > yy; q -= 12) { const [, qy] = P(cam, 0, q); g.beginPath(); g.moveTo(ax, qy); g.lineTo(bx, qy); g.stroke(); } g.restore(); }
  // Tote
  const nd = Math.round(DEAD.length * (st.dead || 0)); for (let i = 0; i < nd; i++) { const [x, y] = DEAD[i]; const [sx, sy] = P(cam, x + (st.pDx || 0) * .3, y); if (vis(sx, sy)) cross(sx, sy, ic); }
  // Perser
  const push = st.push || 0, pDx = st.pDx || 0;
  if (st.pers ?? 1) for (const [x, y, r] of PERS) { if (st.pGone && x > -150 - st.pGone) continue; const jig = push * Math.sin(t * 7 + r * 20) * 6; const [sx, sy] = P(cam, x + pDx + jig, y); if (!vis(sx, sy)) continue; const imm = st.imm && x > -150 - 21 * 6 ? 1 : 0; persian(sx, sy, .85 * ic, 1, t, r, C.purple, imm); }
  // Immortals auf dem Bergpfad
  if (st.march > 0) { for (let i = 0; i < 26; i++) { const pr = st.march - i * .018; if (pr <= 0) continue; const p = along(PATHA, Math.min(1, pr)); const [sx, sy] = P(cam, p[0] + (i % 2) * 14, p[1]); if (vis(sx, sy)) persian(sx, sy, .85 * ic, p[2] < 0 ? -1 : 1, t, i, C.purple, 1); } }
  // Perser im Rücken (umzingelt)
  if (st.behind > 0) { const r = rnd(8); const n = Math.round(46 * st.behind); for (let i = 0; i < n; i++) { const x = 380 + r() * 300, y = (r() - .5) * 2 * (halfW(380) - 14); const [sx, sy] = P(cam, x - st.behind * 120, y); if (vis(sx, sy)) persian(sx, sy, .85 * ic, -1, t, i, C.purple, 1); } }
  // Verbündete
  if ((st.ally ?? 1) > 0) { const off = (st.allyGo || 0) * 900; g.save(); g.globalAlpha = 1 - clamp((st.allyGo || 0) * 1.3); for (const [x, y] of ALLY) { const [sx, sy] = P(cam, x + off, y); if (vis(sx, sy)) hoplite(sx, sy, .85 * ic, (st.allyGo || 0) > .05 ? 1 : -1, t, x * .1, "#3f6e9a"); } g.restore(); }
  // Spartaner
  if (st.spart ?? 1) { const rot = st.rot || 0, gDx = st.gDx || 0, dirG = st.gDir || -1;
    if (st.stand > 0) { const n = Math.round(lerp(26, 5, st.stand)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .3; const [sx, sy] = P(cam, 150 + Math.cos(a) * 38, 10 + Math.sin(a) * 26); hoplite(sx, sy, .85 * ic, Math.cos(a) < 0 ? -1 : 1, t, i); } }
    else for (const [c, y] of SPART) { let cc = ((c - rot) % 4 + 4) % 4; const fr = cc - Math.floor(cc); const x = -60 - cc * 18 + gDx; const [sx, sy] = P(cam, x, y); const a = c === Math.floor(((rot % 4) + 4) % 4) && fr > 0 ? 1 - fr * .6 : 1; g.save(); g.globalAlpha = a; hoplite(sx, sy, .85 * ic, dirG, t, c + y); g.restore(); }
    if (st.front > 0) { const [ax, ay] = P(cam, -128 + pDx, -halfW(0)), [, by] = P(cam, 0, halfW(0)); g.save(); g.globalAlpha = st.front * (.6 + .4 * Math.sin(t * 8)); g.fillStyle = "rgba(255,216,77,.35)"; g.fillRect(ax - 30 * z, ay + 6, 50 * z, by - ay - 12); g.strokeStyle = "#ffd84d"; g.lineWidth = 8; g.strokeRect(ax - 30 * z, ay + 6, 50 * z, by - ay - 12); g.restore(); } }
  if (st.night > 0) { g.fillStyle = `rgba(12,22,52,${.55 * st.night})`; g.fillRect(0, 0, W, H); }
}
function along(pts, f) { let L = 0; const s = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); s.push(d); L += d; } let rem = L * f; for (let i = 1; i < pts.length; i++) { if (rem <= s[i - 1]) { const k = rem / s[i - 1]; return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k), pts[i][0] - pts[i - 1][0]]; } rem -= s[i - 1]; } const e = pts[pts.length - 1]; return [e[0], e[1], 1]; }
function label2(cam, lon, lat, txt, size, a = .6, col = C.ink) { const [x, y] = projR(cam, lon, lat); g.font = `700 ${size}px Cinzel`; const hw = g.measureText(txt).width * .6; if (x - hw < 20 || x + hw > 880 || y < 210) return; g.save(); g.globalAlpha = a; g.fillStyle = col; g.font = `700 ${size}px Cinzel`; g.textAlign = "center"; g.fillText(txt.split("").join(String.fromCharCode(8202)), x, y); g.restore(); }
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
function medallion(x, y, s, a, who = "leo", grey = 0) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.scale(s * lerp(.4, 1, back(a)), s * lerp(.4, 1, back(a)));
  if (grey) g.filter = `grayscale(${grey})`;
  g.fillStyle = C.gold; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 5; g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.clip(); g.fillStyle = who === "leo" ? "#e9d3b0" : "#d8d0e6"; g.fillRect(-80, -80, 160, 160);
  if (who === "leo") {
    g.fillStyle = C.red; g.beginPath(); g.moveTo(-72, 80); g.quadraticCurveTo(-60, 28, 0, 24); g.quadraticCurveTo(60, 28, 72, 80); g.fill(); g.fillStyle = "#c08a2e"; g.beginPath(); g.moveTo(-38, 80); g.quadraticCurveTo(-34, 36, 0, 34); g.quadraticCurveTo(34, 36, 38, 80); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#e7b98f"; g.fillRect(-11, 6, 22, 26); g.beginPath(); g.ellipse(0, -8, 30, 36, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3b2414"; g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(-30, 40, 0, 46); g.quadraticCurveTo(30, 40, 28, 0); g.quadraticCurveTo(14, 16, 0, 14); g.quadraticCurveTo(-14, 16, -28, 0); g.fill(); // Bart
    // korinthischer Helm (hochgeschoben) + roter Busch
    g.fillStyle = "#c08a2e"; g.beginPath(); g.moveTo(-34, -14); g.quadraticCurveTo(-36, -58, 0, -60); g.quadraticCurveTo(36, -58, 34, -14); g.lineTo(26, -22); g.quadraticCurveTo(0, -34, -26, -22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = C.redD; g.beginPath(); g.moveTo(-40, -58); g.quadraticCurveTo(0, -96, 40, -58); g.quadraticCurveTo(0, -70, -40, -58); g.fill(); g.stroke();
    g.fillStyle = "#2b1a0c"; g.beginPath(); g.arc(-11, -8, 4.2, 0, 7); g.arc(11, -8, 4.2, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-9.8, -9.3, 1.4, 0, 7); g.arc(12.2, -9.3, 1.4, 0, 7); g.fill();
    g.strokeStyle = "#2b1a0c"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-18, -17); g.lineTo(-5, -14); g.moveTo(18, -17); g.lineTo(5, -14); g.stroke();
  } else {
    g.fillStyle = C.purple; g.beginPath(); g.moveTo(-72, 80); g.quadraticCurveTo(-60, 28, 0, 24); g.quadraticCurveTo(60, 28, 72, 80); g.fill(); g.fillStyle = C.gold; g.fillRect(-6, 30, 12, 50);
    g.fillStyle = "#e0b48a"; g.fillRect(-11, 6, 22, 26); g.beginPath(); g.ellipse(0, -8, 30, 36, 0, 0, 7); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#1d140e"; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(-18 + k * 12, 22 + (k % 2) * 4, 8, 24, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(0, 18, 28, 0); g.lineTo(26, 20); g.lineTo(-26, 20); g.fill(); // langer Lockenbart
    g.fillStyle = "#1d140e"; g.beginPath(); g.ellipse(-30, -10, 10, 18, 0, 0, 7); g.ellipse(30, -10, 10, 18, 0, 0, 7); g.fill();
    g.fillStyle = C.gold; g.beginPath(); g.moveTo(-28, -30); g.lineTo(-30, -74); for (let k = 0; k < 5; k++) { g.lineTo(-30 + k * 15, -82); g.lineTo(-22 + k * 15, -74); } g.lineTo(28, -30); g.closePath(); g.fill(); g.stroke(); // Zackenkrone (Kidaris)
    g.fillStyle = "#2b1a0c"; g.beginPath(); g.arc(-11, -10, 4.2, 0, 7); g.arc(11, -10, 4.2, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-9.8, -11.3, 1.4, 0, 7); g.arc(12.2, -11.3, 1.4, 0, 7); g.fill();
    g.strokeStyle = "#2b1a0c"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-18, -20); g.lineTo(-5, -17); g.moveTo(18, -20); g.lineTo(5, -17); g.stroke();
  }
  g.restore(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke();
  const name = who === "leo" ? "LEONIDAS" : "XERXES"; g.font = "800 26px Montserrat"; const w = g.measureText(name).width + 34; g.fillStyle = who === "leo" ? C.redD : C.purpleD; rr(-w / 2, 82, w, 44, 10); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 0, 105); g.restore(); }
// ---------- Shots ----------
const CAMP = { x: -110, y: 130, z: 1.6 };
const CAMW = { x: 0, y: 330, z: .42 };
function camL(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) }; }
function camR(a, b, k) { return { lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), s: lerp(a.s, b.s, k) }; }
const ST = (o) => Object.assign({ wall: 1, push: .6, dead: 0, ally: 1, spart: 1 }, o);
const CR1 = { lon: 25.3, lat: 39.4, s: 150 }, CR2 = { lon: 22.9, lat: 38.2, s: 250 };
function stele(a, t) { card(470, 820, 620, 740, a, (w, h) => { g.fillStyle = "#a9a59c"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-170, 270); g.lineTo(-150, -230); g.quadraticCurveTo(0, -290, 150, -230); g.lineTo(170, 270); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#4a463f"; g.textAlign = "center"; g.font = "900 46px Cinzel"; const L = ["GO TELL", "THE SPARTANS,", "STRANGER", "PASSING BY,", "THAT HERE", "WE LIE"]; L.forEach((s, i) => { g.globalAlpha = clamp(a * 2) * ramp(t, i * .25, i * .25 + .3); g.fillText(s, 0, -150 + i * 64); });
  g.globalAlpha = 1; g.font = "800 20px Montserrat"; g.fillStyle = C.ink; g.fillText("SIMONIDES, VIA HERODOTUS 7.228", 0, 300); }); }
function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { // Cold Open: Tag 1 -> Tag 3, sie halten immer noch
      const ff = ramp(t, WT(0, 6) - .1, WT(0, 8) + .3); const day = Math.max(1, Math.round(lerp(1, 3, ez(ff))));
      const cam = camL({ x: -140, y: 20, z: 2.1 }, CAMP, eo(t / .45) * .8 + ez(ff) * .2);
      local(cam, ST({ push: 1, dead: .25 + .75 * ez(ff) }), t);
      header("DAY " + day, 1, 1 + .15 * Math.max(0, 1 - lt / .35) + .12 * Math.max(0, Math.sin((t - WT(0, 6)) * 5)) * ramp(t, WT(0, 6), WT(0, 8)), 300, 130);
      { const [x, y] = P(cam, -420, -40); cityTag(Math.max(180, x), y, "PERSIAN ARMY", ramp(t, WT(0, 1), WT(0, 2)) * (1 - ramp(t, WT(0, 5), WT(0, 6))), 1, C.purpleD); }
      counter("7,000", "GREEKS", ramp(t, WT(0, 4) - .1, WT(0, 4) + .3) * (1 - ramp(t, WT(0, 6) - .2, WT(0, 6))), 560, 1110, C.redD);
      stamp("STILL HOLDING", ramp(t, WT(0, 10) - .05, WT(0, 10) + .3) * (1 - ramp(t, WT(0, 14) - .3, WT(0, 14) - .1)), 470, 1110, -.1, C.redD, 58);
      if (t > WT(0, 14) - .1) header("?", 1, 1, 1000, 260 * eo(ramp(t, WT(0, 14) - .1, WT(0, 14) + .2)) + 1);
      return; }
    case 1: { const cam = camR({ lon: 26.6, lat: 39.4, s: 160 }, CR1, ez(k)); regionBase(cam);
      const end = dashedPath(P_ROUTE.map(([a, b]) => projR(cam, a, b)), ez(ramp(lt, .3, d * .95)), C.purple, 9);
      for (const c of ["sardis", "abydos"]) { const [x, y] = rCity(cam, c); cityTag(x, y, CITIES[c][2], ramp(lt, c === "sardis" ? 0 : .8, c === "sardis" ? .3 : 1.1), 1, C.purpleD); }
      { const [x, y] = rCity(cam, "therm"); cityTag(x, y, "THERMOPYLAE", ramp(t, WT(1, 11) - .3, WT(1, 11) + .1)); }
      { const [x, y] = projR(cam, 25.6, 41.95); medallion(clamp(x, 200, 760), clamp(y, 420, 1100), .8, ramp(t, WT(1, 3) - .2, WT(1, 3) + .2), "xer"); }
      header("480 BC", ramp(lt, 0, .25), 1); return; }
    case 2: { const cam = camR(CR1, { lon: 25.0, lat: 39.6, s: 170 }, ez(k)); regionBase(cam); dashedPath(P_ROUTE.map(([a, b]) => projR(cam, a, b)), 1, C.purple, 9, [18, 12], false);
      const n = Math.round(60 * ez(ramp(lt, 0, d * .6))); for (let j = 0; j < n; j++) { const p = along(P_ROUTE, j / 60); const [x, y] = projR(cam, p[0], p[1]); const r = rnd(j + 3); persian(x + (r() - .5) * 40, y + (r() - .5) * 30, 1.1, -1, t, j); }
      counter("2,600,000", "HERODOTUS", ramp(t, WT(2, 2) - .1, WT(2, 2) + .3), 470, 700, C.purpleD);
      const cut = ramp(t, WT(2, 5) - .1, WT(2, 5) + .3); if (cut > 0) { g.save(); g.strokeStyle = C.red; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(230, 690); g.lineTo(lerp(230, 710, cut), 690 - 30 * cut); g.stroke(); g.restore(); }
      counter("100-300K", "HISTORIANS TODAY", ramp(t, WT(2, 8) - .1, WT(2, 8) + .3), 470, 1020, C.ink); return; }
    case 3: { regionBase(CR2); g.fillStyle = "rgba(40,25,10,.3)"; g.fillRect(0, 0, W, H); banner("THE PROBLEM", ramp(lt, 0, .3));
      card(470, 900, 680, 520, ramp(lt, .1, .5), (w, h) => { for (let j = 0; j < 10; j++) { const a = ramp(lt, .3 + j * .06, .5 + j * .06); if (a > 0) { g.save(); g.globalAlpha = a; persian(-250 + (j % 5) * 52, -120 + Math.floor(j / 5) * 80, 2.4, 1, t, j); g.restore(); } }
        g.save(); g.globalAlpha = ramp(lt, .9, 1.2); hoplite(200, -80, 3.2, -1, t, 0); g.restore();
        g.fillStyle = C.ink; g.font = "900 120px Cinzel"; g.textAlign = "center"; g.globalAlpha = ramp(t, WT(3, 8) - .2, WT(3, 8) + .1); g.fillText("10 : 1", 0, 170); g.globalAlpha = 1; });
      return; }
    case 4: { const cam = camR({ lon: 22.7, lat: 37.6, s: 300 }, CR2, ez(k)); regionBase(cam);
      dashedPath(S_ROUTE.map(([a, b]) => projR(cam, a, b)), ez(ramp(t, WT(4, 4), BE(4) - .2)), C.red, 9);
      for (const c of ["sparta", "therm"]) { const [x, y] = rCity(cam, c); cityTag(x, y, CITIES[c][2], ramp(lt, 0, .3), 1, c === "sparta" ? C.redD : C.label); }
      { const [x, y] = rCity(cam, "sparta"); medallion(clamp(x + 190, 200, 740), clamp(y - 120, 500, 1080), .8, ramp(t, WT(4, 1) - .2, WT(4, 1) + .2), "leo"); }
      counter("300", "SPARTANS", ramp(t, WT(4, 7) - .1, WT(4, 7) + .3), 300, 480, C.redD); counter("+ ALLIES", "", ramp(t, WT(4, 12) - .1, WT(4, 12) + .3), 330, 660, C.ink); return; }
    case 5: { const tr = ez(ramp(t, WT(5, 4), WT(5, 6))); const camr = camR(CR2, { lon: 22.54, lat: 38.80, s: 2400 }, tr);
      if (tr < 1) { regionBase(camr); const [x, y] = rCity(camr, "therm"); cityTag(x, y, "THERMOPYLAE", 1); g.save(); g.globalAlpha = tr; }
      const cam = camL({ x: 0, y: 200, z: .12 }, CAMW, ez(ramp(t, WT(5, 4), BE(5)))); local(cam, ST({ wall: 0, dead: 0, push: 0, spart: 0, ally: 0 }), t); if (tr < 1) g.restore();
      banner("FIRST MOVE · THE PASS", ramp(lt, 0, .35));
      if (tr >= 1) { const [x, y] = P(cam, 60, -110); smoke(x, y, 1.2, t, 3, .35 * ramp(t, WT(5, 6), WT(5, 7))); cityTag(clamp(x, 200, 760), y + 140, "THERMOPYLAE", 1); }
      stamp("HOT GATES", ramp(t, WT(5, 7) - .05, WT(5, 7) + .3), 470, 1100, -.1, C.redD); return; }
    case 6: { const cam = camL(CAMW, { x: -40, y: 20, z: 1.5 }, ez(ramp(t, WT(6, 9), WT(6, 14)))); local(cam, ST({ wall: 0, dead: 0, push: 0, spart: 0, ally: 0 }), t);
      { const [x, y] = P(cam, -150, 460); cityTag(clamp(x, 220, 740), Math.min(y, 1180), "MT KALLIDROMOS", ramp(t, WT(6, 0) - .1, WT(6, 1)) * (1 - ramp(t, WT(6, 9), WT(6, 11))), 1, "#5a4630"); }
      { const [x, y] = P(cam, -100, -420); cityTag(clamp(x, 220, 740), Math.max(y, 420), "MALIAN GULF", ramp(t, WT(6, 5) - .1, WT(6, 6)) * (1 - ramp(t, WT(6, 9), WT(6, 11))), 1, "#3d6574"); }
      const a = ramp(t, WT(6, 15) - .3, WT(6, 15) + .2); if (a > 0) { const [x, y0] = P(cam, -40, coastY(-40)), [, y1] = P(cam, -40, halfW(-40)); g.save(); g.globalAlpha = a; g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, lerp(y0, y1, eo(a))); g.stroke(); for (const yy of [y0, lerp(y0, y1, eo(a))]) { g.beginPath(); g.moveTo(x - 22, yy); g.lineTo(x + 22, yy); g.stroke(); } g.restore();
        counter("15 M", "HERODOTUS", a, 300, 640); } return; }
    case 7: { const cam = camL({ x: -40, y: 20, z: 1.5 }, CAMP, ez(ramp(lt, 0, 1.2))); local(cam, ST({ wall: 0, ally: 0, push: .8, front: ramp(t, WT(7, 7) - .2, WT(7, 7) + .2) }), t);
      stamp("FRONT ROW ONLY", ramp(t, WT(7, 7) - .05, WT(7, 7) + .3), 470, 1120, -.08, C.redD, 54); return; }
    case 8: { local(CAMP, ST({ wall: ez(ramp(t, WT(8, 4), WT(8, 9))), ally: ramp(lt, 0, .4) }), t);
      banner("SECOND MOVE · THE WALL", ramp(lt, 0, .35)); { const [x, y] = P(CAMP, 0, -80); cityTag(Math.min(x, 760), y - 90, "PHOCIAN WALL", ramp(t, WT(8, 6), WT(8, 7))); } return; }
    case 9: { const cam = camL(CAMP, { x: -95, y: 0, z: 2.5 }, ez(ramp(lt, 0, 1))); const rot = ez(ramp(t, WT(9, 9), BE(9))) * 2;
      local(cam, ST({ rot }), t); banner("THIRD MOVE · THE PHALANX", ramp(lt, 0, .35));
      { const [x, y] = P(cam, -60, -54); cityTag(Math.min(x, 740), y - 150, "BRONZE SHIELDS", ramp(t, WT(9, 4) - .1, WT(9, 4) + .2) * (1 - ramp(t, WT(9, 9) - .2, WT(9, 9)))); }
      { const [x, y] = P(cam, -120, 54); cityTag(Math.max(x, 220), y + 60, "LONGER SPEARS", ramp(t, WT(9, 6) - .1, WT(9, 6) + .2) * (1 - ramp(t, WT(9, 9) - .2, WT(9, 9)))); }
      if (t > WT(9, 9)) { const [x, y] = P(cam, -87, 75); dashedPath([[x + 60, y + 40], [x - 60, y + 40]], ramp(t, WT(9, 9), WT(9, 11)), "#ffd84d", 8); dashedPath([[x - 60, y - 230], [x + 60, y - 230]], ramp(t, WT(9, 10), WT(9, 12)), "#ffd84d", 8); }
      return; }
    case 10: { const go = ez(ramp(t, WT(10, 5), WT(10, 8))), turn = ez(ramp(t, WT(10, 9) - .1, WT(10, 10) + .1)); const gDx = 70 * go * (1 - turn), pDx = 90 * go - 40 * turn;
      local(camL(CAMP, { x: -60, y: 40, z: 1.3 }, ez(k)), ST({ gDx, pDx, gDir: go > .3 && turn < .5 ? 1 : -1, dead: .3 + .5 * ez(ramp(t, WT(10, 11), BE(10))) }), t);
      { const [x, y] = P(camL(CAMP, { x: -60, y: 40, z: 1.3 }, ez(k)), -110, -110); dashedPath([[x - 60, y], [x + 90, y]], ez(ramp(t, WT(10, 5), WT(10, 7))) * (1 - turn), "#ffd84d", 8); dashedPath([[x + 90, y - 40], [x - 90, y - 40]], turn, C.red, 9); }
      stamp("FAKE RETREAT", ramp(t, WT(10, 5) - .05, WT(10, 5) + .3) * (1 - ramp(t, WT(10, 9) - .3, WT(10, 9))), 470, 1120, -.08, C.redD, 56);
      flash(t, WT(10, 11)); return; }
    case 11: { const cam = camL({ x: -60, y: 40, z: 1.3 }, { x: -170, y: 40, z: 1.2 }, ez(k)); local(cam, ST({ imm: 1, push: 1, dead: .8 + .2 * ramp(t, WT(11, 8), BE(11)) }), t);
      { const [x, y] = P(cam, -260, -40); cityTag(Math.max(220, x), y - 140, "THE IMMORTALS", ramp(t, WT(11, 6) - .2, WT(11, 6) + .1), 1, C.purpleD); }
      stamp("FAILED", ramp(t, WT(11, 8) - .05, WT(11, 8) + .3), 470, 1100, -.1); return; }
    case 12: { local({ x: -170, y: 40, z: 1.2 }, ST({ imm: 1, push: 1, dead: 1 }), t); g.fillStyle = "rgba(40,25,10,.45)"; g.fillRect(0, 0, W, H);
      const jumps = [WT(12, 4), WT(12, 8), WT(12, 9)]; let up = 0; for (const j of jumps) up = Math.max(up, Math.sin(clamp((t - j) / .35) * Math.PI));
      card(470, 860, 660, 700, ramp(lt, 0, .35), (w, h) => { g.scale(1.35, 1.35); // Thron
        g.fillStyle = C.gold; g.strokeStyle = C.ink; g.lineWidth = 4; g.fillRect(-150, -60, 300, 40); g.strokeRect(-150, -60, 300, 40); g.fillRect(-150, -200, 40, 300); g.strokeRect(-150, -200, 40, 300); g.fillRect(110, -200, 40, 300); g.strokeRect(110, -200, 40, 300); g.fillStyle = C.purple; g.fillRect(-110, -170, 220, 110); g.strokeRect(-110, -170, 220, 110);
        g.fillStyle = "#b07a22"; for (const xx of [-130, 130]) { g.beginPath(); g.arc(xx, 110, 22, 0, 7); g.fill(); g.stroke(); } });
      medallion(470, 660 - up * 200, 1.3, ramp(lt, .1, .45), "xer");
      counter("3×", "FROM HIS THRONE", ramp(t, WT(12, 8) - .1, WT(12, 8) + .3), 470, 1180, C.purpleD); return; }
    case 13: { const cam = camL(CAMP, CAMW, ez(ramp(lt, 0, 1.4))); local(cam, ST({ path: ez(ramp(t, WT(13, 9), BE(13) - .1)) }), t);
      const ew = ez(ramp(t, WT(13, 3), WT(13, 9))); const [ex, ey] = P(cam, lerp(-700, -520, ew), lerp(700, 120, ew)); pawn(ex, ey, 1.4, "#7d8a3a"); cityTag(Math.max(220, ex), ey + 20, "EPHIALTES", ramp(t, WT(13, 4) - .2, WT(13, 4) + .1), 1, "#56602a");
      { const [x, y] = P(cam, 0, 1080); cityTag(clamp(x, 220, 740), Math.min(y + 10, 1200), "ANOPAEA PATH", ramp(t, WT(13, 10), WT(13, 11)), 1, C.redD); } return; }
    case 14: { const nt = 1 - ramp(t, WT(14, 5), WT(14, 7)); local(CAMW, ST({ path: 1, march: ez(ramp(t, WT(14, 1), WT(14, 6))), night: nt, behind: ez(ramp(t, WT(14, 8), WT(14, 10) + .3)) }), t);
      header(nt > .5 ? "NIGHT" : "DAWN", 1, 1, 300, 110); stamp("SURROUNDED", ramp(t, WT(14, 10) - .05, WT(14, 10) + .3), 470, 1120, -.08); flash(t, WT(14, 10)); return; }
    case 15: { const cam = camL(CAMW, { x: 60, y: 30, z: .95 }, ez(ramp(lt, 0, 1.4))); local(cam, ST({ path: 1, behind: 1, allyGo: ez(ramp(t, WT(15, 1), WT(15, 7) + .5)) }), t);
      counter("300", "SPARTANS", ramp(t, WT(15, 10) - .1, WT(15, 10) + .3), 330, 560, C.redD); counter("700", "THESPIANS", ramp(t, WT(15, 12) - .1, WT(15, 12) + .3), 620, 780, "#2e4d6b"); counter("400", "THEBANS", ramp(t, WT(15, 15) - .1, WT(15, 15) + .3), 330, 1000, "#2e4d6b"); return; }
    case 16: { const cam = camL({ x: 60, y: 30, z: .95 }, { x: 150, y: 20, z: 1.9 }, ez(ramp(lt, 0, d))); local(cam, ST({ ally: 0, stand: ez(ramp(lt, .3, d)), behind: 1, push: 1, dead: 1, pGone: 0 }), t);
      g.fillStyle = `rgba(60,10,10,${.3 * ramp(lt, 0, 1)})`; g.fillRect(0, 0, W, H); header("DAY 3", ramp(lt, 0, .3), 1, 300, 120);
      medallion(470, 640, .9, ramp(lt, 0, .3) * (1 - ramp(t, WT(16, 3), WT(16, 5))), "leo", ramp(t, WT(16, 1), WT(16, 2)));
      stamp("BARE HANDS", ramp(t, WT(16, 10) - .05, WT(16, 10) + .3), 470, 1120, -.1); return; }
    case 17: { const cam = camR({ lon: 22.9, lat: 38.6, s: 330 }, { lon: 23.2, lat: 38.3, s: 300 }, ez(k)); regionBase(cam);
      dashedPath(P_ROUTE2.map(([a, b]) => projR(cam, a, b)), ez(ramp(t, WT(17, 3), WT(17, 7))), C.purple, 9);
      for (const c of ["therm", "athens"]) { const [x, y] = rCity(cam, c); cityTag(x, y, CITIES[c][2], 1); }
      { const [x, y] = rCity(cam, "athens"); const b = ramp(t, WT(17, 7) - .1, WT(17, 8)); if (b > 0) { smoke(x, y - 40, 1.6, t, 9, .6 * b); fireAt(x, y - 8, 1.8 * b, t, 4); } }
      stamp("ATHENS BURNS", ramp(t, WT(17, 7) - .05, WT(17, 7) + .3), 470, 1150, -.08, C.red, 56); flash(t, WT(17, 7)); return; }
    case 18: { const cam = camR({ lon: 23.2, lat: 38.3, s: 300 }, { lon: 23.35, lat: 38.1, s: 420 }, ez(k)); regionBase(cam);
      const [sx, sy] = rCity(cam, "salamis"); const bt = ramp(t, WT(18, 6) - .3, BE(18));
      for (let j = 0; j < 6; j++) { const sink = clamp(bt * 1.6 - j * .12); g.save(); g.globalAlpha = 1 - sink * .8; ship(sx - 120 + j * 22, sy + 60 + (j % 2) * 26 + sink * 10, 1, C.purple, .8, t, { fire: sink > .2 ? sink : 0 }); g.restore(); }
      for (let j = 0; j < 6; j++) ship(sx + 140 - j * 20, sy + 40 + (j % 2) * 30, -1, C.red, .8, t, { wake: true });
      cityTag(sx, sy, "SALAMIS", ramp(t, WT(18, 6) - .2, WT(18, 6) + .1), 1, C.redD); { const [x, y] = rCity(cam, "plataea"); cityTag(x, y, "PLATAEA", ramp(t, WT(18, 8) - .2, WT(18, 8) + .1), 1, C.redD); flag(x + 10, y - 14, C.red, .9 * ramp(t, WT(18, 8), WT(18, 9)), t * 4); }
      header("480-479 BC", ramp(lt, 0, .3), 1, 300, 96); stamp("INVASION CRUSHED", ramp(t, WT(18, 10) - .05, WT(18, 10) + .3), 470, 1160, -.08, C.redD, 50); return; }
    case 19: { const sl = ez(ramp(t, WT(19, 5), WT(19, 9))); const cam = camL({ x: 0, y: 200, z: .42 }, { x: 0, y: -300, z: .3 }, sl);
      local(cam, ST({ ally: 0, spart: 0, push: 0, wall: 1, silt: sl, dead: 0, pers: 0 }), t); g.save(); g.globalAlpha = 1; g.restore();
      header(sl < .5 ? "480 BC" : "TODAY", 1, 1 + .15 * Math.max(0, Math.sin((sl - .5) * 6)) * (sl > .5 ? 1 : 0), 300, 110);
      { const [x, y0] = P(cam, -250, coastY(-250)), [, y1] = P(cam, -250, coastY(-250) - 1500 * sl); if (sl > .05) dashedPath([[x, y0], [x, y1]], 1, C.red, 8); }
      counter("KILOMETERS", "OF NEW LAND", ramp(t, WT(19, 9) - .1, WT(19, 9) + .3) * (1 - ramp(t, WT(19, 11), WT(19, 12))), 470, 1000, C.redD);
      stamp("PLAIN", ramp(t, WT(19, 17) - .05, WT(19, 17) + .3), 470, 1100, -.1); return; }
    case 20: { const back2 = ez(ramp(lt, d - 1.0, d - .05)); const cam = camL({ x: 0, y: -300, z: .3 }, CAMP, back2);
      local(cam, ST(back2 < .5 ? { ally: 0, spart: 0, push: 0, silt: 1, dead: 0, pers: 0 } : { push: 1, dead: .25 }), t);
      if (back2 < .5) stele(ramp(lt, .1, .5) * (1 - ramp(back2, 0, .4)), ramp(t, WT(20, 2) - .3, WT(20, 9)) * 1.6);
      if (back2 > .9) header("DAY 1", ramp(back2, .9, 1), 1, 300, 130); return; }
  } }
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
