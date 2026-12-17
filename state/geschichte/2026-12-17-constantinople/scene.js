// Karten-Strategie-Format: Konstantinopel 1453, Schiffe über Land (Autopilot 17.12.2026). Quellen: Kritobulos 1.42-43; Barbaro; Doukas 38-39; Britannica.
(function () {
const W = 1080, H = 1920;
const cv = document.getElementById("c"), g = cv.getContext("2d");
const TM = window.TIMING, REG = window.REGION.r, LOC = window.REGION.l;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ez = (t) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
const back = (t) => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const WT = (b, i) => TM[b].words[Math.min(i, TM[b].words.length - 1)][1];
const BS = (b) => TM[b].start, BE = (b) => TM[b].end;
const C = { sea: "#6f93a0", seaDeep: "#557a88", seaHalo: "#93b5bd", land: "#ead9b3", land2: "#e2cfa4", coast: "#3e4c50", ink: "#3b2a1a",
  red: "#c0392b", redD: "#8e2a20", purple: "#6b3f8f", purpleD: "#4a2766", gold: "#e9b949", cream: "#f6ecd2", label: "#7a4b2a", stone: "#b9a888", stoneD: "#857456",
  otto: "#c0392b", ottoD: "#8e2a20", byz: "#6b3f8f", byzD: "#4a2766" };
const paper = document.createElement("canvas"); paper.width = W; paper.height = H;
{ const p = paper.getContext("2d"); const r = rnd(7);
  for (let i = 0; i < 26000; i++) { const x = r() * W, y = r() * H, a = r() * .06; p.fillStyle = r() < .5 ? `rgba(90,60,30,${a})` : `rgba(255,250,235,${a})`; p.fillRect(x, y, 1 + r() * 3, 1 + r() * 3); }
  const v = p.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, "rgba(40,25,10,0)"); v.addColorStop(1, "rgba(40,25,10,.38)"); p.fillStyle = v; p.fillRect(0, 0, W, H); }

// ---------- Karte (eine Projektion für Region und Stadt) ----------
const COS = Math.cos(41 * Math.PI / 180);
function projR(cam, lon, lat) { return [W / 2 + (lon - cam.lon) * COS * cam.s, H / 2 - (lat - cam.lat) * cam.s]; }
const PR = projR;
const CITIES = { edirne: [26.555, 41.677, "EDIRNE"], const: [28.95, 41.02, "CONSTANTINOPLE"] };
const E_ROUTE = [[26.555, 41.677], [27.0, 41.45], [27.5, 41.2], [28.0, 41.08], [28.5, 41.02], [28.92, 41.01]];
// Goldenes Horn (Wasser, schematisch nach heutiger Küste)
const HORN = [[28.995, 41.0150], [28.984, 41.0160], [28.977, 41.0175], [28.970, 41.0190], [28.962, 41.0230], [28.955, 41.0270], [28.948, 41.0310], [28.944, 41.0360], [28.939, 41.0420], [28.935, 41.0470], [28.932, 41.0530], [28.930, 41.0580],
  [28.934, 41.0590], [28.937, 41.0535], [28.941, 41.0485], [28.946, 41.0425], [28.951, 41.0378], [28.957, 41.0338], [28.963, 41.0303], [28.969, 41.0268], [28.975, 41.0238], [28.981, 41.0228], [28.995, 41.0240]];
const LANDWALL = [[28.940, 41.0425], [28.933, 41.036], [28.927, 41.028], [28.922, 41.019], [28.921, 41.010], [28.922, 41.000], [28.923, 40.993]];
const HORNWALL = [[28.940, 41.0425], [28.944, 41.0365], [28.948, 41.0315], [28.955, 41.0275], [28.962, 41.0235], [28.970, 41.0195], [28.977, 41.0180], [28.984, 41.0165]];
const GALATA = [[28.966, 41.0262], [28.971, 41.0330], [28.978, 41.0320], [28.984, 41.0255], [28.981, 41.0238], [28.975, 41.0245]];
const CHAIN = [[28.980, 41.0170], [28.977, 41.0236]];
const ROUTE = [[28.9985, 41.0395], [28.993, 41.0405], [28.986, 41.0385], [28.979, 41.0365], [28.971, 41.0340], [28.9645, 41.0312], [28.960, 41.0290]];
const HAGIA = [28.980, 41.0086], ROMANUS = [28.9215, 41.0150], DCOL = [28.996, 41.0398];
// Osmanische Flotte vor Anker am Bosporus (Doppelsäulen), Christen hinter der Kette
const OFLEET = (() => { const r = rnd(21), o = []; for (let i = 0; i < 26; i++) o.push([28.9985 + r() * .0075, 41.0215 + r() * .016, r()]); return o; })();
const CFLEET = (() => { const r = rnd(33), o = []; for (let i = 0; i < 9; i++) o.push([28.9745 + i * .0016 + r() * .0006, 41.0196 + r() * .0022, r()]); return o; })();
const OHORN = (() => { const r = rnd(44), o = []; for (let i = 0; i < 16; i++) { const f = i / 15; const sh = HORN[Math.round(4 + f * 4)], nh = HORN[22 - Math.round(4 + f * 4)]; o.push([lerp(sh[0], nh[0], .3 + r() * .4) - .002, lerp(sh[1], nh[1], .3 + r() * .4), r()]); } return o; })();
const MOUNDS = (() => { const r = rnd(5), o = []; for (let i = 0; i < 60; i++) { const lo = 28.966 + r() * .03, la = 41.033 + r() * .012; o.push([lo, la, 10 + r() * 14]); } return o; })();
function poly(cam, pts, close = true) { const p = new Path2D(); pts.forEach(([lo, la], k) => { const [x, y] = projR(cam, lo, la); k ? p.lineTo(x, y) : p.moveTo(x, y); }); if (close) p.closePath(); return p; }
function waves(seed, n = 90) { g.strokeStyle = "rgba(255,255,255,.10)"; g.lineWidth = 2; const r = rnd(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 5, x + 18, y); g.quadraticCurveTo(x + 27, y + 5, x + 36, y); g.stroke(); } }
function mapBase(cam, st = {}) {
  g.fillStyle = C.sea; g.fillRect(0, 0, W, H); waves(3);
  const loc = cam.s > 2500; const rings = loc ? LOC : REG; const path = new Path2D();
  if (loc) { const rp = new Path2D(); for (const ring of REG) { ring.forEach(([lo, la], k) => { const [x, y] = projR(cam, lo, la); k ? rp.lineTo(x, y) : rp.moveTo(x, y); }); rp.closePath(); } g.fillStyle = C.land; g.fill(rp); }
  for (const ring of rings) { ring.forEach(([lo, la], k) => { const [x, y] = projR(cam, lo, la); k ? path.lineTo(x, y) : path.moveTo(x, y); }); path.closePath(); }
  g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 22; g.lineJoin = "round"; g.stroke(path); g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 8; g.stroke(path);
  g.fillStyle = C.land; g.fill(path); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(path); g.restore();
  if (!loc) { label2(cam, 28.6, 42.3, "BLACK SEA", 30, .55, "#e8f0f0"); label2(cam, 28.0, 40.72, "SEA OF MARMARA", 24, .55, "#e8f0f0"); label2(cam, 26.6, 42.15, "OTTOMAN EMPIRE", 26, .5); label2(cam, 30.2, 40.2, "OTTOMAN EMPIRE", 26, .5); return; }
  // Hügel hinter Galata
  { const r = rnd(2); g.save(); for (const [lo, la, sz] of MOUNDS) { const [x, y] = projR(cam, lo, la); const s = sz * cam.s / 16000; if (x < -40 || x > W + 40) continue; g.fillStyle = "rgba(160,125,80,.35)"; g.strokeStyle = "rgba(90,70,48,.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - s, y); g.quadraticCurveTo(x, y - s * 1.3, x + s, y); g.fill(); g.stroke(); } g.restore(); }
  // Goldenes Horn
  const hp = poly(cam, HORN); g.save(); g.strokeStyle = C.seaHalo; g.lineWidth = 14; g.stroke(hp); g.fillStyle = C.sea; g.fill(hp); g.strokeStyle = C.coast; g.lineWidth = 3; g.stroke(hp); g.restore();
  g.save(); g.clip(hp); waves(8, 50); g.restore();
  // Mauern
  const wallCol = st.wallRed ? mix(C.stoneD, "#e74c3c", st.wallRed) : C.stoneD;
  for (const [pts, glow] of [[LANDWALL, st.landGlow || 0], [HORNWALL, st.hornGlow || 0]]) { const p = poly(cam, pts, false);
    if (glow > 0) { g.save(); g.strokeStyle = `rgba(255,216,77,${.8 * glow})`; g.lineWidth = 26; g.lineCap = "round"; g.stroke(p); g.restore(); }
    g.save(); g.strokeStyle = C.ink; g.lineWidth = 13; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(p); g.strokeStyle = pts === HORNWALL ? wallCol : C.stoneD; g.lineWidth = 8; g.stroke(p); g.setLineDash([6, 8]); g.strokeStyle = C.stone; g.lineWidth = 4; g.stroke(p); g.restore(); }
  { const p = poly(cam, GALATA); g.save(); g.fillStyle = "rgba(185,168,136,.45)"; g.fill(p); g.strokeStyle = C.stoneD; g.lineWidth = 6; g.stroke(p); g.restore(); const [x, y] = projR(cam, 28.9741, 41.0256); tower(x, y, 1); }
  // Kette
  if ((st.chain ?? 1) > 0) chainDraw(cam, st.chain ?? 1);
  // Hagia Sophia
  { const [x, y] = projR(cam, HAGIA[0], HAGIA[1]); if (x > -80 && x < W + 80) hagia(x, y, .55 * Math.min(1.6, cam.s / 16000), st.hsFlag || 0); }
  label2(cam, 28.952, 41.012, "CONSTANTINOPLE", 26, .5); label2(cam, 29.012, 41.005, "BOSPORUS", 22, .45, "#e8f0f0");
}
function chainDraw(cam, prog) { const [a, b] = projR(cam, CHAIN[0][0], CHAIN[0][1]), [c, d] = projR(cam, CHAIN[1][0], CHAIN[1][1]); const n = 16, m = Math.round(n * prog);
  g.save(); g.strokeStyle = "#2b2b2b"; g.lineWidth = 5; g.beginPath(); g.moveTo(a, b); for (let i = 1; i <= m; i++) { const k = i / n; g.lineTo(lerp(a, c, k), lerp(b, d, k) + Math.sin(k * Math.PI) * 6); } g.stroke();
  for (let i = 0; i <= m; i++) { const k = i / n; const x = lerp(a, c, k), y = lerp(b, d, k) + Math.sin(k * Math.PI) * 6; g.fillStyle = "#8a5a2b"; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 7, 4.5, Math.atan2(d - b, c - a), 0, 7); g.fill(); g.stroke(); } g.restore(); }
function tower(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = C.stone; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.fillRect(-9, -34, 18, 34); g.strokeRect(-9, -34, 18, 34); g.beginPath(); g.moveTo(-12, -34); g.lineTo(0, -54); g.lineTo(12, -34); g.closePath(); g.fillStyle = "#8e4a32"; g.fill(); g.stroke(); g.restore(); }
function hagia(x, y, s, flagA = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "#e3c9a0"; g.strokeStyle = C.ink; g.lineWidth = 3.5; g.fillRect(-70, -40, 140, 40); g.strokeRect(-70, -40, 140, 40);
  g.fillStyle = "#d9b98a"; g.beginPath(); g.arc(-44, -40, 24, Math.PI, 0); g.fill(); g.stroke(); g.beginPath(); g.arc(44, -40, 24, Math.PI, 0); g.fill(); g.stroke();
  g.fillStyle = "#e9d2a8"; g.fillRect(-36, -58, 72, 18); g.strokeRect(-36, -58, 72, 18); g.fillStyle = "#c9a46a"; g.beginPath(); g.arc(0, -58, 36, Math.PI, 0); g.fill(); g.stroke();
  g.fillStyle = C.ink; for (let k = -2; k <= 2; k++) { g.fillRect(k * 12 - 3, -66, 6, 8); } for (let k = -4; k <= 4; k++) g.fillRect(k * 14 - 3, -26, 6, 14);
  if (flagA > 0) { g.save(); g.globalAlpha = clamp(flagA * 2); flag(0, -94 + 30 * (1 - eo(flagA)), C.otto, .9, flagA * 20); g.restore(); }
  g.restore(); }
function cannon(x, y, s, dir, t, fire) { g.save(); g.translate(x, y); g.scale(s * dir, s); g.fillStyle = "#4a4a4a"; g.strokeStyle = C.ink; g.lineWidth = 2; g.save(); g.rotate(-.12); g.fillRect(-26, -9, 52, 16); g.strokeRect(-26, -9, 52, 16); g.restore();
  g.fillStyle = "#7a5230"; g.fillRect(-24, 6, 40, 8); g.strokeRect(-24, 6, 40, 8);
  if (fire > 0 && fire < 1) { g.fillStyle = `rgba(255,200,80,${1 - fire})`; g.beginPath(); g.arc(34, -6, 16 * (1 - fire) + 6, 0, 7); g.fill(); g.fillStyle = `rgba(90,80,75,${.6 * (1 - fire)})`; g.beginPath(); g.arc(38 + fire * 40, -14 - fire * 30, 12 + fire * 30, 0, 7); g.fill(); }
  g.restore(); }
function ox(x, y, s, t, ph) { g.save(); g.translate(x, y + Math.sin(t * 6 + ph) * 1.2 * s); g.scale(s, s); g.fillStyle = "#7b5434"; g.strokeStyle = C.ink; g.lineWidth = 2.2;
  for (const lx of [-14, -6, 8, 15]) { g.fillRect(lx, 4, 4, 14 + Math.sin(t * 9 + ph + lx) * 2); }
  g.beginPath(); g.ellipse(0, 0, 22, 11, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(25, -6, 8, 7, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = "#efe3c4"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(23, -12); g.quadraticCurveTo(26, -20, 32, -18); g.stroke(); g.restore(); }
function sea2(cam) { }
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
function shipO(x, y, dir, sc, t, opts = {}) { ship(x, y, dir, C.otto, sc, t, opts); }
function shipC(x, y, dir, sc, t, opts = {}) { ship(x, y, dir, "#f4efe2", sc, t, opts); g.save(); g.translate(x, y + Math.sin(t * 2.2 + x * .05) * 2 * sc); g.scale(dir * sc, sc); g.fillStyle = C.red; g.fillRect(-2.5, -37, 5, 26); g.fillRect(-13, -26, 26, 5); g.restore(); }
function medallion(x, y, s, a, who = "meh", grey = 0) { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a * 2); g.translate(x, y); g.scale(s * lerp(.4, 1, back(a)), s * lerp(.4, 1, back(a)));
  if (grey) g.filter = `grayscale(${grey})`;
  g.fillStyle = C.gold; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 5; g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.clip(); g.fillStyle = who === "meh" ? "#efd9b8" : "#ddd0e6"; g.fillRect(-80, -80, 160, 160); g.strokeStyle = C.ink; g.lineWidth = 3;
  const eyes = (yy) => { g.fillStyle = "#2b1a0c"; g.beginPath(); g.arc(-11, yy, 4.2, 0, 7); g.arc(11, yy, 4.2, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-9.8, yy - 1.3, 1.4, 0, 7); g.arc(12.2, yy - 1.3, 1.4, 0, 7); g.fill();
    g.strokeStyle = "#2b1a0c"; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-18, yy - 9); g.lineTo(-5, yy - 6); g.moveTo(18, yy - 9); g.lineTo(5, yy - 6); g.stroke(); };
  if (who === "meh") { // Mehmed II: Kaftan, großer weißer Turban mit roter Kappe, kurzer Bart, Hakennase (nach Bellini 1480)
    g.fillStyle = C.otto; g.beginPath(); g.moveTo(-74, 80); g.quadraticCurveTo(-62, 26, 0, 22); g.quadraticCurveTo(62, 26, 74, 80); g.fill(); g.stroke(); g.fillStyle = C.gold; g.fillRect(-5, 30, 10, 50);
    g.fillStyle = "#d9a67c"; g.fillRect(-11, 6, 22, 22); g.beginPath(); g.ellipse(0, -2, 28, 34, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3a2414"; g.beginPath(); g.moveTo(-26, 4); g.quadraticCurveTo(-24, 36, 0, 38); g.quadraticCurveTo(24, 36, 26, 4); g.quadraticCurveTo(12, 18, 0, 16); g.quadraticCurveTo(-12, 18, -26, 4); g.fill(); // kurzer Bart
    g.strokeStyle = "#7a4a2a"; g.lineWidth = 3; g.beginPath(); g.moveTo(1, -6); g.quadraticCurveTo(9, 4, 4, 10); g.stroke(); // Hakennase
    g.fillStyle = "#f7f2e6"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -36, 46, 30, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "rgba(59,42,26,.4)"; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(0, -36 + k * 7, 44, 5, 0, Math.PI, 2 * Math.PI); g.stroke(); }
    g.fillStyle = C.otto; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -62, 14, 12, 0, 0, 7); g.fill(); g.stroke();
    eyes(-2);
  } else { // Konstantin XI: Kamelaukion (Goldkrone mit Perlen-Gehängen), Bart, Purpur mit Gold
    g.fillStyle = C.byz; g.beginPath(); g.moveTo(-74, 80); g.quadraticCurveTo(-62, 26, 0, 22); g.quadraticCurveTo(62, 26, 74, 80); g.fill(); g.stroke(); g.fillStyle = C.gold; g.fillRect(-60, 44, 120, 10);
    g.fillStyle = "#e2b48c"; g.fillRect(-11, 6, 22, 22); g.beginPath(); g.ellipse(0, -6, 29, 35, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#6b5a4a"; g.beginPath(); g.moveTo(-28, -2); g.quadraticCurveTo(-28, 44, 0, 48); g.quadraticCurveTo(28, 44, 28, -2); g.quadraticCurveTo(14, 14, 0, 12); g.quadraticCurveTo(-14, 14, -28, -2); g.fill(); // grauer Bart
    g.fillStyle = C.gold; g.beginPath(); g.moveTo(-32, -24); g.quadraticCurveTo(-34, -70, 0, -72); g.quadraticCurveTo(34, -70, 32, -24); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#c0392b"; g.beginPath(); g.arc(0, -50, 6, 0, 7); g.fill(); g.fillStyle = "#fff"; for (let k = -3; k <= 3; k++) { g.beginPath(); g.arc(k * 9, -28, 2.6, 0, 7); g.fill(); }
    g.strokeStyle = "#fff"; g.lineWidth = 2.5; for (const sx of [-33, 33]) { g.beginPath(); g.moveTo(sx, -26); g.lineTo(sx, 6); g.stroke(); for (let q = 0; q < 4; q++) { g.fillStyle = "#fff"; g.beginPath(); g.arc(sx, -20 + q * 8, 2.4, 0, 7); g.fill(); } }
    eyes(-8);
  }
  g.restore(); g.strokeStyle = "#8a6a1a"; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke();
  const name = who === "meh" ? "MEHMED II" : "CONSTANTINE XI"; g.font = "800 26px Montserrat"; const w = g.measureText(name).width + 34; g.fillStyle = who === "meh" ? C.ottoD : C.byzD; rr(-w / 2, 82, w, 44, 10); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 0, 105); g.restore(); }

// ---------- Kameras ----------
const camR = (a, b, k) => ({ lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), k)) });
const CH = { lon: 28.980, lat: 41.0275, s: 17000 };   // Horn-Mündung + Bosporus
const CHW = { lon: 28.972, lat: 41.030, s: 13000 };   // Horn + Route
const CCITY = { lon: 28.953, lat: 41.024, s: 10500 }; // ganze Stadt mit Landmauer
const CREG = { lon: 27.6, lat: 41.3, s: 330 };
const CROUTE = { lon: 28.980, lat: 41.0350, s: 24000 }, CROUTE2 = { lon: 28.980, lat: 41.025, s: 24000 };
const night = (a) => { if (a > 0) { g.fillStyle = `rgba(12,22,52,${.55 * a})`; g.fillRect(0, 0, W, H); } };
function tagAt(cam, lon, lat, txt, a, col = C.label, dy = 0) { if (a <= 0) return; const [x, y] = projR(cam, lon, lat); cityTag(clamp(x, 200, 760), clamp(y + dy, 380, 1200), txt, a, 1, col); }
function along2(pts, f) { return along(pts, clamp(f)); }
// Osmanische Flotte am Bosporus (kreist leicht)
function drawOFleet(cam, t, a = 1, n = 26) { if (a <= 0) return; g.save(); g.globalAlpha = a; for (let i = 0; i < Math.min(n, OFLEET.length); i++) { const [lo, la, r] = OFLEET[i]; const [x, y] = projR(cam, lo + Math.sin(t * .6 + r * 6) * .0006, la + Math.cos(t * .6 + r * 6) * .0004); shipO(x, y, Math.sin(t * .6 + r * 6) > 0 ? -1 : 1, .62 * cam.s / 17000, t); } g.restore(); }
function drawCFleet(cam, t, a = 1, n = 9) { if (a <= 0) return; g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const [lo, la] = CFLEET[i]; const [x, y] = projR(cam, lo, la); shipC(x, y, 1, .6 * cam.s / 17000, t); } g.restore(); }
function drawOHorn(cam, t, f, n = 16) { for (let i = 0; i < n; i++) { const fi = clamp(f * 1.6 - i / n * .6); if (fi <= 0) continue; const [lo, la] = OHORN[i]; const [ex, ey] = projR(cam, lo, la); const [sx, sy] = projR(cam, ROUTE[ROUTE.length - 1][0], ROUTE[ROUTE.length - 1][1]); shipO(lerp(sx, ex, ez(fi)), lerp(sy, ey, ez(fi)), -1, .6 * cam.s / 17000, t); } }
// Schiffe auf dem Landweg: f 0..1 (Zug), n Schiffe
function drawOverland(cam, t, f, n = 7, sc = 1) { for (let i = 0; i < n; i++) { const fi = f * 1.35 - i * .05; if (fi <= 0 || fi >= 1) continue; const p = along2(ROUTE, fi); const [x, y] = projR(cam, p[0], p[1]); shipO(x, y - 6, -1, .62 * sc * cam.s / 17000, t); } }
function road(cam, a, prog = 1) { if (a <= 0) return; const pts = ROUTE.map(([lo, la]) => projR(cam, lo, la)); g.save(); g.globalAlpha = a; dashedPath(pts, prog, "rgba(122,75,42,.85)", 14 * Math.min(1.5, cam.s / 17000), [2, 0], false); g.restore(); }
function routeArrow(cam, prog) { dashedPath(ROUTE.map(([lo, la]) => projR(cam, lo, la)), prog, C.red, 9, [18, 12]); }
// Spielfiguren-Armee vor der Landmauer
const ARMY = (() => { const r = rnd(12), o = []; for (let i = 0; i < 120; i++) { const k = r(); const p = along(LANDWALL, k); o.push([p[0] - .003 - r() * .012, p[1] + (r() - .5) * .002, r()]); } return o; })();
const DEF = (() => { const o = []; for (let i = 0; i < 12; i++) { const p = along(LANDWALL, (i + .5) / 12); o.push([p[0] + .0012, p[1]]); } return o; })();
const DEFH = (() => { const o = []; for (let i = 0; i < 12; i++) { const p = along(HORNWALL, (i + .5) / 12); o.push([p[0], p[1] - .0012]); } return o; })();
function army(cam, a, push = 0, n = 120) { if (a <= 0) return; for (let i = 0; i < Math.round(n * a); i++) { const [lo, la] = ARMY[i]; const [x, y] = projR(cam, lo + push * .006 * (1 - ARMY[i][2] * .5), la); pawn(x, y, .55 * cam.s / 10500, C.otto); } }
function defenders(cam, a, move = 0) { if (a <= 0) return; for (let i = 0; i < 12; i++) { const k = i < 6 ? move : 0; const lo = lerp(DEF[i][0], DEFH[i][0], k), la = lerp(DEF[i][1], DEFH[i][1], k); const [x, y] = projR(cam, lo, la); pawn(x, y, .55 * cam.s / 10500, C.byz); } }
function hill(a, t, sh) { card(470, 1040, 720, 400, a, (w, h) => { // Querschnitt: Bosporus - Hügel 70 m - Goldenes Horn
  const prof = (u) => -170 * Math.sin(Math.PI * clamp((u + 260) / 520)) * (u > -260 && u < 260 ? 1 : 0);
  g.fillStyle = C.sea; g.fillRect(-340, 30, 80, 100); g.fillRect(260, 30, 80, 100); g.fillStyle = "#cdb487"; g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-262, 130); for (let u = -262; u <= 262; u += 6) g.lineTo(u, 30 + prof(u)); g.lineTo(262, 130); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(122,75,42,.9)"; g.lineWidth = 8; g.setLineDash([2, 0]); g.beginPath(); for (let u = -262; u <= 262; u += 6) u === -262 ? g.moveTo(u, 26 + prof(u)) : g.lineTo(u, 26 + prof(u)); g.stroke();
  g.fillStyle = C.ink; g.font = "800 24px Montserrat"; g.textAlign = "center"; g.font = "800 20px Montserrat"; g.fillText("GOLDEN HORN", -270, 168); g.fillText("BOSPORUS", 280, 168);
  const u = lerp(300, -300, sh); const yy = u < -262 || u > 262 ? 32 : 26 + prof(u); const ang = Math.atan2(prof(u + 4) - prof(u - 4), 8); g.save(); g.translate(u, yy); g.rotate(u < -262 || u > 262 ? 0 : ang); shipO(0, -6, -1, 1.5, t); g.restore();
  g.strokeStyle = C.red; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -140); g.stroke(); g.beginPath(); g.moveTo(-14, 30); g.lineTo(14, 30); g.moveTo(-14, -140); g.lineTo(14, -140); g.stroke();
  g.fillStyle = C.red; g.font = "900 56px Cinzel"; g.fillText("~70 M", 120, -170); }); }
function rollers(a, t, mv) { card(470, 880, 740, 520, a, (w, h) => { // Wiege auf gefetteten Rollen, Ochsen ziehen
  const gy = 120; g.fillStyle = "#cdb487"; g.fillRect(-360, gy, 720, 130); g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(-360, gy); g.lineTo(360, gy); g.stroke();
  const off = (mv * 160) % 60; for (let k = -6; k <= 6; k++) { const x = k * 60 - off; g.save(); g.translate(x, gy - 12); g.rotate(-mv * 8); g.fillStyle = "#9b6a3e"; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); g.restore();
    g.fillStyle = "rgba(255,230,140,.55)"; g.beginPath(); g.ellipse(x, gy - 1, 14, 4, 0, 0, 7); g.fill(); }
  const sx = -120 + mv * 40; g.fillStyle = "#6b4526"; g.fillRect(sx - 110, gy - 40, 220, 16); g.strokeRect(sx - 110, gy - 40, 220, 16); // Wiege
  g.save(); g.translate(sx, gy - 46); shipO(0, 0, 1, 4.2, t); g.restore();
  g.strokeStyle = "#5a3a20"; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 110, gy - 34); g.lineTo(sx + 180, gy - 20); g.stroke();
  for (let k = 0; k < 3; k++) ox(sx + 200 + k * 58, gy - 18, 1.3, t, k); for (let k = 0; k < 3; k++) pawn(sx - 140 - k * 34, gy, 1.1, C.otto);
  g.fillStyle = C.ink; g.font = "800 24px Montserrat"; g.textAlign = "center"; g.fillText("GREASED ROLLERS", 0, gy + 80); }); }
function titleCard(a, t) { card(470, 860, 680, 420, a, () => { g.textAlign = "center"; g.fillStyle = C.ottoD; g.font = "900 70px Cinzel"; g.fillText("KAYSER-I RÛM", 0, -30); g.fillStyle = C.ink; g.font = "800 34px Montserrat"; g.fillText("\u201CCAESAR OF ROME\u201D", 0, 50); g.font = "800 20px Montserrat"; g.fillText("TITLE OF MEHMED II (BRITANNICA)", 0, 150); }); }
function timeline(a, burn) { card(470, 860, 740, 360, a, () => { g.textAlign = "center"; g.font = "900 34px Cinzel"; g.fillStyle = C.ink; g.fillText("27 BC", -280, -80); g.fillText("AD 1453", 270, -80);
  g.fillStyle = C.byz; g.fillRect(-320, -40, 640, 46); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(-320, -40, 640, 46);
  if (burn > 0) { g.fillStyle = "rgba(40,25,10,.85)"; g.fillRect(320 - 640 * burn * .02, -40, 640 * burn * .02, 46); }
  g.font = "800 22px Montserrat"; g.fillText("ROMAN EMPIRE (EAST FROM 395)", 0, 60); }); }
const flash2 = (t, at) => { const k = 1 - clamp((t - at) / .35); if (t < at || k <= 0) return; g.fillStyle = `rgba(255,240,220,${.55 * k})`; g.fillRect(0, 0, W, H); };

function shot(i, t) { const lt = t - BS(i), d = BE(i) - BS(i), k = clamp(lt / d);
  switch (i) {
    case 0: { // Cold Open: DAY 1 Kette, Flotte draußen -> Zeitraffer DAY 17, Schiffe drinnen
      const ff = ez(ramp(t, WT(0, 12) - .1, WT(0, 17))); const day = Math.max(1, Math.round(lerp(1, 17, ff)));
      const cam = camR({ lon: 28.984, lat: 41.024, s: 26000 }, CHW, eo(t / .5) * .6 + ff * .4);
      mapBase(cam, { chain: 1 }); drawCFleet(cam, t, 1); drawOFleet(cam, t, 1);
      // Rammen an der Kette
      { const [x, y] = projR(cam, 28.983, 41.0205); shipO(x + 30 + Math.sin(t * 7) * 6, y, -1, .7 * cam.s / 17000, t, { wake: 1 }); }
      road(cam, ff); drawOverland(cam, t, ff, 8); drawOHorn(cam, t, ramp(t, WT(0, 15), BE(0)), 12);
      header("DAY " + day, 1, 1 + .15 * Math.max(0, 1 - t / .35), 340, 130);
      tagAt(cam, 28.9855, 41.0196, "THE CHAIN", ramp(t, WT(0, 2) - .2, WT(0, 2) + .1) * (1 - ramp(t, WT(0, 12), WT(0, 13))), "#2b2b2b", 0);
      stamp("70 SHIPS INSIDE", ramp(t, WT(0, 15) - .05, WT(0, 15) + .3) * (1 - ramp(t, WT(0, 18) - .3, WT(0, 18) - .1)), 470, 1120, -.1, C.redD, 54);
      if (t > WT(0, 18) - .1) header("HOW?", 1, 1, 1080, 150 * eo(ramp(t, WT(0, 18) - .1, WT(0, 18) + .2)) + 1);
      return; }
    case 1: { const cam = camR({ lon: 27.3, lat: 41.4, s: 280 }, CREG, ez(k)); mapBase(cam);
      dashedPath(E_ROUTE.map(([a, b]) => projR(cam, a, b)), ez(ramp(t, WT(1, 6), BE(1) - .2)), C.otto, 9);
      { const [x, y] = projR(cam, CITIES.edirne[0], CITIES.edirne[1]); cityTag(x, y, "EDIRNE", ramp(lt, 0, .3), 1, C.ottoD); }
      { const [x, y] = projR(cam, CITIES.const[0], CITIES.const[1]); cityTag(Math.min(x, 720), y, "CONSTANTINOPLE", ramp(t, WT(1, 9) - .3, WT(1, 10)), 1, C.byzD); }
      medallion(330, 1120, .85, ramp(t, WT(1, 1) - .2, WT(1, 1) + .2), "meh");
      counter("21", "YEARS OLD", ramp(t, WT(1, 4) - .1, WT(1, 4) + .3), 640, 620, C.ottoD);
      header("1453", ramp(lt, 0, .25), 1); return; }
    case 2: { const cam = camR(CREG, CCITY, ez(ramp(lt, 0, d * .55))); mapBase(cam, { chain: 0, landGlow: ramp(t, WT(2, 8) - .2, WT(2, 9)) });
      stamp("LAST ROMAN CAPITAL", ramp(t, WT(2, 4) - .2, WT(2, 5)) * (1 - ramp(t, WT(2, 7), WT(2, 8))), 470, 560, -.08, C.byzD, 50);
      { const [x, y] = projR(cam, 28.921, 41.018); cityTag(Math.max(220, x + 40), y + 120, "LAND WALLS", ramp(t, WT(2, 8) - .2, WT(2, 9)), 1, "#5a4630"); }
      counter("1,000", "YEARS UNBROKEN", ramp(t, WT(2, 13) - .2, WT(2, 13) + .2), 520, 620, C.byzD); return; }
    case 3: { const cam = camR(CCITY, { lon: 28.940, lat: 41.020, s: 13000 }, ez(k)); mapBase(cam, { chain: 0 });
      army(cam, ez(ramp(t, WT(3, 2), WT(3, 4) + .4))); defenders(cam, ramp(t, WT(3, 8), WT(3, 9)));
      counter("80,000", "OTTOMAN SOLDIERS", ramp(t, WT(3, 3) - .1, WT(3, 3) + .3), 400, 520, C.ottoD);
      counter("7,000", "DEFENDERS", ramp(t, WT(3, 9) - .1, WT(3, 9) + .3), 560, 1100, C.byzD); return; }
    case 4: { const pan = ez(ramp(t, WT(4, 7), WT(4, 14))); const cam = camR({ lon: 28.938, lat: 41.020, s: 13000 }, CHW, pan); mapBase(cam, { chain: 0, hornGlow: ramp(t, WT(4, 16), WT(4, 18)) });
      army(cam, 1); defenders(cam, 1);
      for (let j = 0; j < 4; j++) { const p = along(LANDWALL, .2 + j * .2); const [x, y] = projR(cam, p[0] - .006, p[1]); const ph = ((t - BS(4)) * 1.3 + j * .27) % 1; cannon(x, y, 1.1, 1, t, ph); const [wx, wy] = projR(cam, p[0], p[1]); smoke(wx, wy, .7, t, j + 3, .4); }
      tagAt(cam, 28.952, 41.034, "GOLDEN HORN", ramp(t, WT(4, 16) - .2, WT(4, 17)), "#3d6574", -60); return; }
    case 5: { const cam = camR(CHW, CH, ez(ramp(lt, 0, 1.2))); mapBase(cam, { chain: ez(ramp(t, WT(5, 3), WT(5, 12))) });
      banner("THE PROBLEM", ramp(lt, 0, .35));
      tagAt(cam, 28.9855, 41.0196, "THE CHAIN", ramp(t, WT(5, 3) - .1, WT(5, 4)), "#2b2b2b", 0);
      tagAt(cam, 28.975, 41.031, "GALATA", ramp(t, WT(5, 12) - .2, WT(5, 13)), C.label, -90); return; }
    case 6: { mapBase(CH); drawCFleet(CH, t, 1, Math.round(9 * ez(ramp(lt, 0, d * .6))));
      counter("26", "CHRISTIAN SHIPS", ramp(t, WT(6, 4) - .1, WT(6, 4) + .3), 470, 700, C.byzD); return; }
    case 7: { const cam = camR(CH, { lon: 28.990, lat: 41.020, s: 15000 }, ez(ramp(lt, 0, 2))); mapBase(cam); drawCFleet(cam, t, 1);
      const go = ez(ramp(t, WT(7, 2), WT(7, 13))); const enter = ez(ramp(t, WT(7, 13) - .3, WT(7, 14) + .4));
      drawOFleet(cam, t, 1 - .4 * enter);
      for (let j = 0; j < 4; j++) { const lo = lerp(29.002 + j * .002, 28.988, enter), la = lerp(40.995 + j * .003, 41.012 + j * .002, go) + enter * .006; const [x, y] = projR(cam, lo, la); shipC(x, y, -1, .9, t, { wake: 1 }); }
      if (go > .3 && go < 1) for (let j = 0; j < 4; j++) { const [x, y] = projR(cam, 29.0 + j * .002, 41.005 + go * .01); smoke(x, y, .6, t, j + 9, .35); }
      header("APRIL 20", ramp(lt, 0, .25), 1);
      medallion(300, 560, .8, ramp(t, WT(7, 17) - .2, WT(7, 17) + .2), "meh");
      stamp("ADMIRAL BEATEN", ramp(t, WT(7, 21) - .05, WT(7, 21) + .3), 520, 1100, -.1, C.redD, 52); return; }
    case 8: { const cam = camR(CH, CHW, ez(ramp(lt, 0, 1.5))); mapBase(cam); drawCFleet(cam, t, 1); drawOFleet(cam, t, 1);
      medallion(300, 560, .8, ramp(lt, 0, .3), "meh");
      routeArrow(cam, ez(ramp(t, WT(8, 7), BE(8) - .1))); tagAt(cam, 28.975, 41.0285, "GALATA", ramp(lt, .2, .6), C.label, 0);
      stamp("OVER LAND", ramp(t, WT(8, 13) - .1, WT(8, 13) + .25), 520, 1120, -.1, C.redD, 64); return; }
    case 9: { const z = ez(ramp(lt, 0, 1.3)); const cam = camR(camR(CHW, CROUTE, z), CROUTE2, ez(ramp(t, WT(9, 10), WT(9, 12)))); mapBase(cam); drawOFleet(cam, t, 1); road(cam, 1, ez(ramp(t, WT(9, 2), WT(9, 9))));
      tagAt(cam, 28.975, 41.0285, "GALATA", ramp(t, WT(9, 8), WT(9, 9)), C.label, 0);
      banner("FIRST MOVE · THE ROAD", ramp(lt, 0, .35));
      tagAt(cam, 28.996, 41.0402, "DOUBLE COLUMNS", ramp(t, WT(9, 4), WT(9, 5)) * (1 - ramp(t, WT(9, 11) - .3, WT(9, 11))), C.ottoD, -110);
      hill(ramp(t, WT(9, 11) - .2, WT(9, 11) + .2), t, ramp(t, WT(9, 12), BE(9) + 1.5)); return; }
    case 10: { mapBase(CROUTE); road(CROUTE, 1); g.fillStyle = "rgba(40,25,10,.25)"; g.fillRect(0, 0, W, H);
      banner("SECOND MOVE · GREASE", ramp(lt, 0, .35));
      rollers(ramp(lt, .1, .5), t, ez(ramp(lt, .3, d))); return; }
    case 11: { const cam = camR(CROUTE2, { lon: 28.975, lat: 41.025, s: 17000 }, ez(ramp(lt, 0, d))); mapBase(cam); road(cam, 1); night(.62); drawOverland(cam, t, .08 + ez(ramp(lt, 0, d)) * .47, 10, 1.3);
      // Geschütze feuern zur Ablenkung
      for (let j = 0; j < 3; j++) { const ph = ((t - BS(11)) * 1.1 + j * .33) % 1; const [x, y] = projR(cam, 28.983 - j * .002, 41.031 + j * .002); if (ph < .25) flash2(t, t - ph * .3); cannon(x, y, .9, -1, t, ph); }
      banner("THIRD MOVE · THE NIGHT", ramp(lt, 0, .35));
      card(470, 1080, 520, 300, ramp(t, WT(11, 12) - .2, WT(11, 12) + .2), () => { g.fillStyle = "#cdb487"; g.fillRect(-260, 70, 520, 80); g.save(); g.translate(0, 50); shipO(0, 0, 1, 3.4, t); g.strokeStyle = "#3a2615"; g.lineWidth = 5; for (let q = -2; q <= 2; q++) { const a = Math.sin(t * 6 + q) * .5; g.save(); g.translate(q * 22, 14); g.rotate(.6 + a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.stroke(); g.restore(); } g.restore();
        g.fillStyle = C.ink; g.font = "800 22px Montserrat"; g.textAlign = "center"; g.fillText("ROWING THROUGH THE AIR (KRITOBULOS)", 0, -110); });
      return; }
    case 12: { const cam = camR(CHW, { lon: 28.962, lat: 41.031, s: 15000 }, ez(k)); mapBase(cam); road(cam, 1); drawOverland(cam, t, .55 + .45 * ez(ramp(lt, 0, d * .6)), 8); drawOHorn(cam, t, ramp(t, WT(12, 7), BE(12)), 16); night(1 - ramp(lt, 0, 1.2));
      header("APRIL 22", ramp(lt, 0, .25), 1);
      counter("~70", "SHIPS IN THE HORN", ramp(t, WT(12, 8) - .1, WT(12, 8) + .3), 420, 1100, C.ottoD); return; }
    case 13: { const cam = camR({ lon: 28.962, lat: 41.031, s: 15000 }, CHW, ez(ramp(lt, 0, 1.2))); mapBase(cam); drawCFleet(cam, t, 1); drawOFleet(cam, t, 1); drawOHorn(cam, t, 1);
      { const [x, y] = projR(cam, 28.9785, 41.0203); g.save(); g.strokeStyle = "#ffd84d"; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 60 + Math.sin(t * 6) * 4, 0, 7); g.stroke(); g.restore(); }
      stamp("BEHIND THE CHAIN", ramp(t, WT(13, 7) - .05, WT(13, 7) + .3), 470, 1120, -.08, C.redD, 52); flash2(t, WT(13, 7)); return; }
    case 14: { const cam = camR(CHW, CCITY, ez(ramp(lt, 0, 1.4))); mapBase(cam, { hornGlow: ramp(t, WT(14, 4), WT(14, 6)) * (.6 + .4 * Math.sin(t * 6)) }); drawOHorn(cam, t, 1); army(cam, 1); defenders(cam, 1, ez(ramp(t, WT(14, 6), BE(14))));
      counter("+5 KM", "WALL TO GUARD", ramp(t, WT(14, 4) - .2, WT(14, 4) + .3), 470, 560, C.redD);
      stamp("NOT ENOUGH MEN", ramp(t, WT(14, 10) - .05, WT(14, 10) + .3), 470, 1120, -.08, C.byzD, 52); return; }
    case 15: { const cam = { lon: 28.955, lat: 41.031, s: 18000 }; mapBase(cam); drawOHorn(cam, t, 1); night(.85);
      const go = ez(ramp(t, WT(15, 1), WT(15, 9))); const sink = ramp(t, WT(15, 9), BE(15));
      { const [x, y] = projR(cam, lerp(28.972, 28.961, go), lerp(41.022, 41.0285, go)); g.save(); g.globalAlpha = 1 - sink * .9; shipC(x, y + sink * 30, -1, 1.1, t, { fire: 1 }); g.restore(); }
      { const [x, y] = projR(cam, 28.958, 41.0345); cannon(x, y, 1.2, 1, t, ramp(t, WT(15, 9) - .3, WT(15, 9) + .4)); }
      stamp("BETRAYED", ramp(t, WT(15, 9) - .05, WT(15, 9) + .3), 470, 560, -.1, C.redD, 66);
      stamp("FAILED", ramp(t, WT(15, 11) - .05, WT(15, 11) + .3), 470, 1120, .06, C.ink, 60); return; }
    case 16: { const cam = camR(CCITY, { lon: 28.926, lat: 41.016, s: 22000 }, ez(ramp(lt, 0, d))); const br = ez(ramp(t, WT(16, 8), WT(16, 11))); mapBase(cam, { chain: 1 });
      army(cam, 1, br); defenders(cam, 1 - br * .7);
      { const [x, y] = projR(cam, ROMANUS[0], ROMANUS[1]); if (br > 0) { fireAt(x, y, 1.3 * br, t, 5); smoke(x, y - 20, 1, t, 4, .5 * br); } cityTag(clamp(x + 160, 220, 760), y + 120, "ST ROMANUS GATE", ramp(t, WT(16, 12), WT(16, 13))); }
      g.save(); g.globalAlpha = ramp(lt, 0, .25) * .9; g.fillStyle = C.cream; rr(200, 220, 540, 160, 20); g.fill(); g.globalAlpha = ramp(t, WT(16, 4) - .1, WT(16, 4) + .3) * .9; rr(400, 470, 460, 230, 20); g.fill(); g.restore(); header("MAY 29", ramp(lt, 0, .25), 1); counter("53 DAYS", "OF SIEGE", ramp(t, WT(16, 4) - .1, WT(16, 4) + .3), 640, 560, C.ottoD); flash2(t, WT(16, 9)); return; }
    case 17: { mapBase(CCITY, { wallRed: 1 }); army({ ...CCITY }, 1, 1); g.fillStyle = "rgba(40,25,10,.35)"; g.fillRect(0, 0, W, H);
      medallion(470, 820, 1.4, ramp(t, WT(17, 2) - .3, WT(17, 3)), "con", ramp(t, WT(17, 5), WT(17, 7)));
      stamp("LAST EMPEROR", ramp(t, WT(17, 2) - .1, WT(17, 3) + .1), 470, 1120, -.06, C.byzD, 52); return; }
    case 18: { const cam = camR(CCITY, { lon: 28.978, lat: 41.011, s: 30000 }, ez(ramp(lt, 0, d * .7))); mapBase(cam, { hsFlag: ramp(t, WT(18, 4), BE(18)) });
      medallion(330, 700, .75, ramp(t, WT(18, 2) - .2, WT(18, 2) + .2), "meh"); { const [hx, hy] = projR(cam, HAGIA[0], HAGIA[1]); dashedPath([[380, 800], [hx - 30, hy - 40]], ez(ramp(t, WT(18, 3), WT(18, 6))), C.otto, 8); }
      tagAt(cam, HAGIA[0], HAGIA[1], "HAGIA SOPHIA", ramp(t, WT(18, 6) - .2, WT(18, 7)), C.label, 40); return; }
    case 19: { mapBase(CCITY, { wallRed: 1 }); g.fillStyle = "rgba(40,25,10,.35)"; g.fillRect(0, 0, W, H);
      timeline(ramp(lt, 0, .4), ramp(t, WT(19, 8) - .2, WT(19, 8) + .3) * 50);
      counter("~1,500", "YEARS", ramp(t, WT(19, 4) - .1, WT(19, 4) + .3), 470, 560, C.byzD);
      stamp("GONE", ramp(t, WT(19, 8) - .05, WT(19, 8) + .3), 470, 1120, -.1, C.redD, 80); return; }
    case 20: { mapBase(CCITY, { hsFlag: 1 }); g.fillStyle = "rgba(40,25,10,.35)"; g.fillRect(0, 0, W, H);
      medallion(470, 520, .9, ramp(lt, 0, .3), "meh"); titleCard(ramp(t, WT(20, 6) - .2, WT(20, 6) + .2), t); return; }
    case 21: { const back2 = ez(ramp(lt, 0, d - .1)); const cam = camR(CHW, { lon: 28.984, lat: 41.024, s: 26000 }, back2); mapBase(cam, { chain: 1 }); drawCFleet(cam, t, 1); drawOFleet(cam, t, 1); road(cam, 1 - back2); drawOverland(cam, t, .2 + .5 * (1 - back2), 8);
      header("DAY 1", ramp(lt, d - .6, d - .1), 1, 300, 130);
      stamp("OVER A HILL", ramp(t, WT(21, 5) - .1, WT(21, 6) + .2) * (1 - ramp(lt, d - .5, d - .2)), 470, 1120, -.08, C.redD, 60); return; }
  }
}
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
  const lt = t - BS(i); const pk = i === 0 ? Math.max(0, 1 - t / .4) * .12 : Math.max(0, 1 - lt / .25) * .035; const dr = .045 * clamp(lt / (BE(i) - BS(i))); g.translate(W / 2, H / 2); g.scale(1 + pk + dr, 1 + pk + dr); // langsamer Dauer-Zoom gegen Standbilder
  if (i === 0 && t < .45) g.translate(Math.sin(t * 90) * 14 * (1 - t / .45), Math.cos(t * 77) * 10 * (1 - t / .45)); g.translate(-W / 2, -H / 2);
  shot(i, t); g.restore();
  if (i === 0) { flash(t, .05); }
  g.drawImage(paper, 0, 0); captions(t); } };
})();
