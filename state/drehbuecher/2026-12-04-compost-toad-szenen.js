// 3D-Szene "Why You Should Never Turn Your Compost In Winter" (4.12.2026), nur Englisch, hook_typ why.
// Erdkröte (Bufo bufo): gedrungen, braun-oliv, warzige Haut, große kupfer-goldene Augen, Ohrdrüsen (Parotiden) hinter den Augen,
// kurze Vorderbeine, eingeklappte Hinterbeine, helle Kehle. Dazu im Querschnitt: Grasfrosch (glatt, dunkle Maske hinter dem Auge,
// lange Hinterbeine) und Blindschleiche (beinlose Echse, glatt, bronzefarben).
// Schauplätze: Garten am Komposthaufen (Winter, Raureif) + Querschnitt durch den Kompost (Studio).
// Quelle: Froglife (compost heaps: Amphibien und Reptilien überwintern in Komposthaufen; im Winter nicht umsetzen, gefundene Tiere wieder zudecken).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["A  Just worms", "B  Frogs & lizards"];
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  let toad, rudi, heap, fork, sect, frog, worm, winterSky, frostG;
  const HX = 1.2, HZ = -1.2, HR = 1.1, HH = .75, HD = .9;
  const surf = (x, z) => HH * Math.sqrt(Math.max(0, 1 - ((x - HX) / HR) ** 2 - ((z - HZ) / HD) ** 2));

  // ---------- Erdkröte ----------
  function makeToad() {
    const skin = M(0x94683a, { roughness: .75 }), skinD = M(0x6a4526, { roughness: .8 }), belly = M(0xead7ad, { roughness: .8 }), wart = M(0x74502c, { roughness: .85 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    body.add(sph(skin, -.02, .15, 0, .25, .15, .21));
    body.add(sph(belly, 0, .09, 0, .23, .08, .18));
    for (let i = 0; i < 24; i++) { const a = i * 2.4, u = .35 + .65 * ((i % 5) / 4), x = -.03 + Math.cos(a) * .19 * u, z = Math.sin(a) * .16 * u;
      const y = .15 + .15 * Math.sqrt(Math.max(0, 1 - ((x + .02) / .25) ** 2 - (z / .21) ** 2)) * .97; body.add(sph(wart, x, y, z, .022 + (i % 3) * .006, .016, .022 + (i % 3) * .006)); }
    const head = new T.Group(); head.position.set(.2, .17, 0); body.add(head);
    head.add(sph(skin, 0, 0, 0, .15, .1, .17)); head.add(sph(skin, .08, -.02, 0, .08, .07, .13));
    head.add(sph(M(0x3a2414, { roughness: .6 }), .115, -.045, 0, .06, .008, .13)); // Maul
    const throat = sph(belly, .05, -.075, 0, .1, .04, .11); head.add(throat);
    const eyes = [];
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.035, .085, s * .085); e.rotation.y = -s * .35; head.add(e);
      const ey = K3.eye(.058, { white: M(0xd8902c, { roughness: .2 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e);
      const lid = sph(skin, 0, .022, 0, .056, .042, .062); lid.visible = false; e.add(lid); e.userData.lid = lid;
      head.add(sph(wart, -.075, .075, s * .1, .08, .035, .04)); } // Ohrdrüse hinter dem Auge
    const front = [], hind = [];
    for (const s of [-1, 1]) {
      const a = limb(.03, .13, skin); a.position.set(.17, .12, s * .13); a.rotation.set(-s * .35, 0, -.15); body.add(a); front.push(a);
      body.add(sph(skin, .2, .012, s * .18, .055, .015, .04));
      const h = new T.Group(); h.position.set(-.12, 0, 0); body.add(h); hind.push(h);
      h.add(sph(skin, -.03, .09, s * .17, .11, .07, .075)); h.add(sph(skin, .05, .04, s * .22, .1, .04, .05)); h.add(sph(skinD, .14, .012, s * .25, .09, .012, .055));
    }
    const frost = new T.Group(); frost.visible = false; body.add(frost);
    for (let i = 0; i < 40; i++) { const a = i * 2.4, u = .2 + .8 * ((i * 7 % 11) / 10), x = -.03 + Math.cos(a) * .21 * u, z = Math.sin(a) * .18 * u; const y = .15 + .15 * Math.sqrt(Math.max(0, 1 - ((x + .02) / .25) ** 2 - (z / .21) ** 2)) + .012;
      frost.add(sph(M(0xffffff, { roughness: .9, emissive: 0x8899aa }), x, y, z, .03, .014, .03)); }
    const blanket = new T.Group(); blanket.visible = false; body.add(blanket);
    const leaf = sph(M(0xe0842a, { roughness: .7 }), -.1, .26, 0, .22, .07, .23); leaf.rotation.z = .12; blanket.add(leaf);
    const vein = mesh(BOX, M(0xa8561a), -.1, .33, 0, .4, .01, .014); vein.rotation.z = .12; blanket.add(vein);
    return { root, body, head, eyes, throat, front, hind, frost, blanket };
  }
  // o: {wide, squint, lookAt, sc, hop, pitch, shiver, frost, blanket, kick}
  function poseToad(Tt, t, o) {
    o = o || {};
    Tt.body.position.y = (o.hop || 0) + (o.shiver ? Math.sin(t * 60) * .004 : 0);
    Tt.body.position.z = o.shiver ? Math.sin(t * 50) * .005 : 0;
    Tt.body.rotation.z = o.pitch || 0;
    Tt.head.rotation.z = Math.sin(t * 1.9) * .04 + (o.headUp || 0);
    Tt.throat.scale.y = .04 * (1 + Math.sin(t * (o.squint ? 3 : 7)) * .25);
    Tt.hind.forEach((h) => { h.rotation.z = -(o.kick || 0) * .5; });
    Tt.frost.visible = !!o.frost; Tt.blanket.visible = !!o.blanket;
    const blink = Math.sin(t * 1.6 + 1) > .992 ? .2 : 1, sy = o.squint ? .5 : (o.wide ? 1.15 : 1);
    Tt.eyes.forEach((e) => { e.scale.set(1, o.squint ? 1 : sy * blink, o.wide ? 1.1 : 1); e.userData.lid.visible = !!o.squint; });
    Tt.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { Tt.root.updateMatrixWorld(true); K3.aimEyes(Tt.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .55); }
  }
  // ---------- Grasfrosch + Blindschleiche (nur Querschnitt, schlafend mit halb offenen Augen) ----------
  function makeFrog() {
    const r = new T.Group(), skin = M(0x7f9440, { roughness: .45 }), dark = M(0x3d2c18, { roughness: .6 }), belly = M(0xf0e2b8, { roughness: .7 });
    r.add(sph(skin, 0, .13, 0, .22, .12, .15)); r.add(sph(belly, .02, .08, 0, .2, .07, .13));
    r.add(sph(skin, .2, .15, 0, .12, .08, .12)); r.add(sph(M(0x3a2414), .27, .125, 0, .05, .006, .09));
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.22, .22, s * .065); e.rotation.y = -s * .4; r.add(e); const ey = K3.eye(.042, { white: M(0xc9a23a, { roughness: .2 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e);
      r.add(sph(dark, .16, .17, s * .115, .085, .045, .03)); // dunkle Maske hinter dem Auge
      r.add(sph(skin, -.14, .08, s * .16, .16, .065, .065)); r.add(sph(skin, -.02, .035, s * .22, .19, .04, .05)); r.add(sph(skin, .16, .012, s * .24, .12, .012, .06)); for (let j = 0; j < 3; j++) r.add(sph(dark, -.2 + j * .08, .1, s * .2, .02, .02, .012)); }
    for (let i = 0; i < 5; i++) r.add(sph(dark, -.12 + i * .06, .24 - Math.abs(i - 2) * .01, (i % 2 ? .05 : -.05), .025, .01, .02));
    return { root: r, eyes };
  }
  function makeWorm() {
    const r = new T.Group(), sk = M(0xa8743a, { roughness: .25 }), dk = M(0x5a3818, { roughness: .3 });
    const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI * 1.6, rr = .34 - i * .005; pts.push(V(Math.cos(a) * rr, Math.sin(a) * rr * .42, 0)); }
    const curve = new T.CatmullRomCurve3(pts), tg = new T.TubeGeometry(curve, 80, .045, 16, false);
    const pos = tg.attributes.position; // Schwanz dünn auslaufen lassen
    for (let i = 0; i < pos.count; i++) { const seg = Math.floor(i / 17) / 80, c = curve.getPointAt(seg), k = .35 + .65 * Math.min(1, seg * 3); pos.setXYZ(i, c.x + (pos.getX(i) - c.x) * k, c.y + (pos.getY(i) - c.y) * k, c.z + (pos.getZ(i) - c.z) * k); }
    tg.computeVertexNormals(); const tube = new T.Mesh(tg, sk); tube.castShadow = true; r.add(tube);
    const stripe = new T.Mesh(new T.TubeGeometry(curve, 80, .012, 6, false), dk); stripe.position.set(0, .038, .02); r.add(stripe);
    const end = pts[24], prev = pts[22], ang = Math.atan2(end.y - prev.y, end.x - prev.x);
    const head = new T.Group(); head.position.copy(end); head.rotation.z = ang; r.add(head); head.add(sph(sk, .04, 0, 0, .08, .05, .052)); head.add(sph(M(0x3a2414), .1, -.02, 0, .03, .004, .035));
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.07, .022, s * .038); e.rotation.y = -s * .4; head.add(e); const ey = K3.eye(.02, { white: M(0xd9b060, { roughness: .2 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e); }
    return { root: r, eyes };
  }
  // ---------- Komposthaufen, Grabegabel, Querschnitt ----------
  function compostTex(w, h, layers) { return canvasTex(w, h, (c) => {
    c.fillStyle = "#5a3a22"; c.fillRect(0, 0, w, h);
    if (layers) { const cols = ["#7a5a2a", "#5f3f22", "#4a2f1a", "#3a2414"]; cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, h * (.15 + i * .21), w, h * .22); }); }
    for (let i = 0; i < 700; i++) { const x = (i * 97.3) % w, y = (i * 53.7 + (i % 7) * 31) % h; c.fillStyle = ["#3b2414", "#7a5232", "#2a180c", "#8a6a3a", "#c06a2a", "#6a8a3a"][i % 6]; c.globalAlpha = .55; c.beginPath(); c.ellipse(x, y, 3 + i % 5, 2 + i % 3, i, 0, 7); c.fill(); }
    if (layers) { c.globalAlpha = 1; c.strokeStyle = "#e88a8a"; c.lineWidth = 7; c.lineCap = "round"; for (let i = 0; i < 6; i++) { const x = 60 + i * 70, y = h * (.45 + (i % 3) * .13); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 14, x + 36, y); c.quadraticCurveTo(x + 52, y + 12, x + 62, y - 2); c.stroke(); } }
    c.globalAlpha = 1; }); }
  function makeHeap() {
    const r = new T.Group(); r.position.set(HX, 0, HZ); K3.yard.add(r);
    r.add(sph(new T.MeshStandardMaterial({ map: compostTex(512, 512), roughness: .95 }), 0, 0, 0, HR, HH, HD));
    const wood = M(0x9a6a3e, { roughness: .8 });
    for (let i = 0; i < 4; i++) { r.add(mesh(BOX, wood, 0, .14 + i * .22, -HD - .08, 2.5, .15, .05)); for (const s of [-1, 1]) r.add(mesh(BOX, wood, s * (HR + .15), .14 + i * .22, -.25, .05, .15, 1.4)); }
    for (const s of [-1, 1]) { r.add(mesh(BOX, wood, s * (HR + .15), .45, -HD - .08, .08, .95, .08)); r.add(mesh(BOX, wood, s * (HR + .15), .45, .45, .08, .95, .08)); }
    const lc = [0xe0842a, 0xd9b43a, 0xb8452a, 0x7a9a3a, 0xf08a3a];
    for (let i = 0; i < 16; i++) { const a = i * 2.3, rr = .2 + (i % 5) * .15, x = Math.cos(a) * rr, z = Math.sin(a) * rr * .8; const y = HH * Math.sqrt(Math.max(0, 1 - (x / HR) ** 2 - (z / HD) ** 2));
      const l = sph(M(lc[i % 5], { roughness: .7 }), x, y - .01, z, .09, .015, .06); l.rotation.set(Math.sin(i) * .4, i, Math.cos(i) * .3); r.add(l); }
    return { root: r };
  }
  function makeFork() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const wood = M(0xb98a52, { roughness: .6 }), met = M(0x9aa3ad, { metalness: .8, roughness: .3 });
    r.add(mesh(CYL, wood, 0, -.6, 0, .03, 1.15, .03));
    const grip = mesh(new T.TorusGeometry(.08, .02, 8, 20), M(0x2a2a2a, { roughness: .5 }), 0, .06, 0); r.add(grip); r.add(mesh(BOX, M(0x2a2a2a), 0, -.0, 0, .16, .03, .03));
    r.add(mesh(BOX, met, 0, -1.17, 0, .26, .05, .05));
    for (let i = 0; i < 4; i++) r.add(mesh(BOX, met, -.11 + i * .073, -1.33, 0, .02, .3, .02));
    const sign = new T.Mesh(new T.PlaneGeometry(.62, .34), new T.MeshStandardMaterial({ map: canvasTex(320, 176, (c, w, h) => { c.fillStyle = "#fff6e0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e5484d"; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = "#e5484d"; c.font = "900 52px Montserrat, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("DO NOT", w / 2, h * .36); c.fillText("DISTURB", w / 2, h * .7); }), roughness: .8, side: T.DoubleSide }));
    sign.position.set(.0, -.2, .04); sign.visible = false; r.add(sign);
    return { root: r, sign };
  }
  function makeSection() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const dome = new T.Mesh(new T.SphereGeometry(1, 40, 20, PI, PI, 0, PI / 2), new T.MeshStandardMaterial({ map: compostTex(512, 256), roughness: .95 })); dome.scale.set(1.5, .95, .9); r.add(dome);
    const face = new T.Mesh(new T.CircleGeometry(1, 48, 0, PI), new T.MeshStandardMaterial({ map: compostTex(512, 512, true), roughness: .95 })); face.scale.set(1.5, .95, 1); face.position.z = .002; r.add(face);
    return { root: r };
  }
  K3.onBuild(() => {
    rudi = K3.rudi; toad = actor(makeToad(), "Kroete"); heap = makeHeap(); fork = makeFork(); sect = makeSection();
    frog = makeFrog(); worm = makeWorm(); sect.root.add(frog.root); sect.root.add(worm.root);
    frostG = new T.Group(); K3.yard.add(frostG); for (let i = 0; i < 160; i++) { const a = i * 2.39, rr = 1 + (i % 13) * .45; const s = sph(M(0xf4f8ff, { roughness: .9 }), Math.cos(a) * rr, .005, Math.sin(a) * rr - 1, .08 + (i % 4) * .04, .004, .06); frostG.add(s); }
    winterSky = canvasTex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7fa6d6"); gr.addColorStop(.6, "#c9d9ee"); gr.addColorStop(1, "#f1e6d6"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  });
  function reset() { rudi.root.visible = false; rudi.noCheck = false; toad.root.visible = false; toad.noCheck = false; toad.root.rotation.set(0, 0, 0); fork.root.visible = false; fork.sign.visible = false; fork.root.rotation.set(0, 0, 0); sect.root.visible = false; }
  function inYard() { begin("yard"); K3.scene.background = winterSky; K3.scene.fog = new T.Fog(0xdde6f0, 12, 36); K3.hemi.intensity = .8; heap.root.visible = true; frostG.visible = true; reset(); }
  function hand(i) { rudi.root.updateMatrixWorld(true); return rudi.arms[i].localToWorld(V(0, -.62, 0)); }
  // Gabel mit Griff in Rudis Hand, Winkel th: 0 = Zinken nach unten, PI/2 = nach vorn (+x)
  function forkInHand(th) { const hp = hand(1); fork.root.visible = true; fork.root.position.copy(hp); fork.root.rotation.set(0, 0, th); }
  function forkTip() { fork.root.updateMatrixWorld(true); return fork.root.localToWorld(V(0, -1.45, 0)); }
  function toadOnHeap(dx, dz, sink) { const x = HX + dx, z = HZ + dz; toad.root.visible = true; toad.noCheck = true; toad.root.position.set(x, surf(x, z) - (sink || 0) - .03, z); }
  // 2D-Helfer
  function clods(x, y, p, n) { if (p <= 0 || p >= 1) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < (n || 9); i++) { const a = -PI / 2 + (i - 4) * .32, v = 380 + (i % 3) * 140, px = x + Math.cos(a) * v * p, py = y + Math.sin(a) * v * p + 900 * p * p, r = 10 + (i % 4) * 6;
      g.globalAlpha = 1 - p; g.fillStyle = ["#5a3a22", "#3b2414", "#7a5232", "#e0842a"][i % 4]; g.beginPath(); g.ellipse(px, py, r, r * .8, i, 0, 7); g.fill(); } g.restore(); }
  function frostDust(t, a, n) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#ffffff";
    for (let i = 0; i < n; i++) { const sd = i * 97.13, x = ((sd * 7.3 + t * -40 + Math.sin(t * 1.3 + i) * 30) % W + W) % W, y = ((sd * 13.7 + t * (60 + (i % 5) * 15)) % H + H) % H, r = 3 + (i % 3) * 2;
      g.globalAlpha = a * (.5 + (i % 3) * .15); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 58px "Montserrat"'; const w = g.measureText(s).width + 70, h = 110; g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function clock2d(x, y, mins, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.translate(x, y); const k = easeBack(clamp(a, 0, 1)); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#1d2250"; for (let i = 0; i < 12; i++) { const an = i / 12 * 2 * PI; g.fillRect(Math.sin(an) * 60 - 3, -Math.cos(an) * 60 - 3, 6, 6); }
    const mA = mins / 60 * 2 * PI, hA = (11 + mins / 60) / 12 * 2 * PI; g.strokeStyle = "#1d2250"; g.lineCap = "round"; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(hA) * 38, -Math.cos(hA) * 38); g.stroke();
    g.strokeStyle = "#e5484d"; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(mA) * 58, -Math.cos(mA) * 58); g.stroke(); g.restore(); }
  function trophy(x, y, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 2, 0, 1); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#f2c230"; g.strokeStyle = "#a87a10"; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, -70); g.lineTo(60, -70); g.quadraticCurveTo(58, 10, 0, 22); g.quadraticCurveTo(-58, 10, -60, -70); g.fill(); g.stroke();
    g.lineWidth = 12; g.strokeStyle = "#f2c230"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 62, -40, 26, s > 0 ? -PI / 2 : PI / 2, s > 0 ? PI / 2 : PI * 1.5, s < 0); g.stroke(); }
    g.fillStyle = "#f2c230"; g.fillRect(-12, 20, 24, 34); g.fillStyle = "#1d2250"; g.fillRect(-46, 54, 92, 26); g.fillStyle = "#ffffff"; g.font = '900 20px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BEST GARDEN", 0, 68); g.restore(); }
  function rec(t, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 8;
    for (const [x, y, sx, sy] of [[70, 190, 1, 1], [820, 190, -1, 1], [70, 1380, 1, -1], [820, 1380, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * 70); g.lineTo(x, y); g.lineTo(x + sx * 70, y); g.stroke(); }
    if (Math.sin(t * 6) > 0) { g.fillStyle = "#e5484d"; g.beginPath(); g.arc(110, 240, 16, 0, 7); g.fill(); }
    g.fillStyle = "#ffffff"; g.font = '900 38px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("WILD RUDI · DAY 1", 140, 242); g.restore(); }
  function gauge(x, y, v, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 2, 0, 1); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-210, -170, 420, 230, 30); g.fill();
    const cols = ["#7fc8ff", "#9fe07a", "#ffd23f", "#ff7a4d"]; for (let i = 0; i < 4; i++) { g.strokeStyle = cols[i]; g.lineWidth = 34; g.beginPath(); g.arc(0, 20, 130, PI + i * PI / 4 + .02, PI + (i + 1) * PI / 4 - .02); g.stroke(); }
    const an = PI + clamp(v, 0, 1) * PI; g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 20); g.lineTo(Math.cos(an) * 110, 20 + Math.sin(an) * 110); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(0, 20, 14, 0, 7); g.fill(); g.font = '900 36px "Montserrat"'; g.textAlign = "center"; g.fillText("TOAD SPEED", 0, -130);
    g.font = '900 26px "Montserrat"'; g.fillStyle = "#7fc8ff"; g.fillText("COLD", -150, 50); g.fillStyle = "#ff7a4d"; g.fillText("WARM", 150, 50); g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)); if (k <= 0) return; const w = 760, h = 330; x = clamp(x, w / 2 + 24, W - 190 - w / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 54px "Montserrat"'; g.fillText("Just worms", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Just worms").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 56px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Frogs & lizards", -w / 2 + 40, h / 4 + 28); g.restore(); }

  // ---------- Shots ----------
  // 0 Hook: Gabel knallt in den Kompost, Kröte schießt mit Riesenaugen heraus, Kamera rast heran
  function slamShot(t, lt, o) { o = o || {}; inYard(); const q = 1, pop = easeBack(clamp((lt - .05) / .3, 0, 1));
    const fx = HX - .7, fz = HZ + .15;
    if (o.calm) { toadOnHeap(.1, .2, .02); fork.root.visible = true; fork.root.position.set(HX - .15, surf(HX - .15, HZ - .55) + .95, HZ - .55); fork.root.rotation.set(0, 0, .06); fork.sign.visible = true; }
    else { toadOnHeap(.1, .2, .02); fork.root.visible = true; fork.root.position.set(fx, lerp(surf(fx, fz) + 1.45, surf(fx, fz) + 1.15, q * q), fz); fork.root.rotation.set(0, .3, .45 + Math.sin(lt * 40) * .03 * Math.max(0, 1 - lt * 1.5)); }
    toad.root.rotation.set(0, -PI / 2 + .45, 0); if (!o.calm) toad.root.position.y += Math.max(0, Math.sin(clamp((lt + .3) / 1.0, 0, 1) * PI)) * .38;
    poseToad(toad, t, o.calm ? { sc: 1.5, squint: true, blanket: true, lookAt: K3.camera.position } : { sc: 1.5, wide: true, headUp: .12, lookAt: K3.camera.position });
    const tp = toad.root.position;
    frameOn([FR(tp.x - .55, tp.y, tp.z - .45, tp.x + .45, tp.y + .65, tp.z + .45)], { az: lerp(o.az0 ?? -.2, .2, sm(clamp(lt / 1.8, 0, 1))), el: lerp(.42, .26, sm(clamp(lt / 1.2, 0, 1))), fill: lerp(.66, .92, sm(clamp(lt / 1.1, 0, 1))), dy: .05, t }); draw();
    if (!o.calm) { const [cx, cy] = scr(V(fx, surf(fx, fz), fz)); clods(cx, cy, (lt - .2) / .7, 10); }
    frostDust(t, .35, 14); }
  KZ.shot("cHook", (lt, d, t) => { slamShot(t, lt); stamp("THUNK!", W * .42, H * .64, (lt + .1) / .2, "#e5484d", -.08); });
  // 1 Naturdoku-Flüstern: Rudi schleicht mit der Gabel wie mit einem Speer zum Haufen, REC-Rahmen, Pokal + Uhr 11:58
  KZ.shot("cRudi", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    place(rudi, lerp(HX - 2.9, HX - 2.2, k), HZ + .7, 0); poseRudi(rudi, t, { arms: [.4, 1.45], spread: .05, walk: .45, lean: -.08, mouth: "smile", nod: .05 });
    forkInHand(PI / 2 - .2);
    toadOnHeap(.1, .2, .12); toad.root.rotation.set(0, PI * .85, 0); poseToad(toad, t, { sc: 1.5, squint: true, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    frameOn([rudi, FR(HX - 1.1, 0, HZ - .2, HX + .3, .9, HZ + .4)], { az: lerp(.55, .45, k), el: .12, fill: lerp(.92, .98, k), dy: -.1, t }); draw();
    rec(t, clamp(lt / .2, 0, 1) * (ph < .55 ? 1 : .5));
    if (ph > .55) { trophy(W * .3, H * .2, (ph - .55) * d / .3); clock2d(W * .6, H * .19, 58 + (ph - .55) * 1.5, (ph - .6) * d / .3); } });
  // 2 Dialog: Rudi am Haufen, Gabel steckt drin, Kröte auf dem Haufen: "HEY!" – "I WAS SLEEPING!"
  KZ.shot("cTalk", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph), ans = ph > .5;
    place(rudi, HX - 1.9, HZ - .3, 0); poseRudi(rudi, t, { arms: [.15, 1.2], spread: .05, mouth: ans ? "o" : "smile", wide: ans, nod: ans ? -.12 : .05 });
    forkInHand(.55);
    toadOnHeap(-.25, .3, .03); toad.root.rotation.set(0, PI + .9, 0);
    poseToad(toad, t, { sc: 1.5, squint: ans, wide: !ans, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)), headUp: .08 });
    frameOn([rudi, toad], { az: lerp(.7, .6, k), el: .1, fill: lerp(.84, .9, k), dy: -.1, t }); draw();
    const [gx, gy] = scr(toad.root.position.clone().add(V(0, .55, 0)));
    bubble(clamp(gx + 40, 230, 680), clamp(gy + 230, 1000, 1180), "HEY!", clamp((lt - .02) / .25, 0, 1) * (ans ? 0 : 1), gx, gy + 60, "#e5484d");
    bubble(clamp(gx, 330, 590), clamp(gy + 330, 1120, 1290), "I WAS SLEEPING!", ans ? clamp((ph - .5) * d / .25, 0, 1) : 0, gx, gy + 60, "#e5484d"); });
  // 3 Rate-Frage: Kröte groß auf dem Haufen, müder Seitenblick in die Kamera, Kacheln
  KZ.shot("cQuiz", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    toadOnHeap(.1, .2, .02); toad.root.rotation.set(0, -PI / 2 + .35, 0); poseToad(toad, t, { sc: 1.5, squint: ph > .5, lookAt: K3.camera.position });
    const tp = toad.root.position;
    frameOn([FR(tp.x - .5, tp.y, tp.z - .4, tp.x + .5, tp.y + .6, tp.z + .4)], { az: lerp(.35, .15, k), el: .22, fill: lerp(.7, .78, k), dy: -.18, t }); draw();
    frostDust(t, .3, 12);
    txt("WHO ELSE", W * .42, H * .13, 70, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) }); txt("SLEEPS HERE?", W * .42, H * .18, 70, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .62, QUIZ(), clamp((lt - .15) / .6, 0, 1), {}); });
  // 4 Finte: Rudi sagt "Würmer!" und gräbt weiter, die Kröte rutscht den Haufen hinunter
  KZ.shot("cDig", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    place(rudi, HX - 1.65, HZ - .27, 0); const dig = .5 + .5 * Math.sin(lt * 9);
    poseRudi(rudi, t, { arms: [.3, 1.0 + dig * .5], spread: .05, mouth: "smile", nod: .06 + dig * .05, lean: -dig * .06 });
    forkInHand(.45 + dig * .35);
    const s = sm(clamp((ph - .3) / .55, 0, 1)), dx = lerp(.1, .55, s), dz = lerp(.25, 1.05, s), x = HX + dx, z = HZ + dz;
    toad.root.visible = true; toad.noCheck = true; toad.root.position.set(x, Math.max(0, surf(x, z)) + .02, z); toad.root.rotation.set(-s * .35, .9, s < 1 ? -s * .4 : 0);
    poseToad(toad, t, { sc: 1.5, wide: s > 0, squint: s === 0, lookAt: K3.camera.position });
    frameOn([rudi, FR(HX - .9, 0, HZ - .5, HX + .9, .9, HZ + 1.3)], { az: lerp(.55, .45, k), el: .14, fill: lerp(.84, .9, k), dy: -.1, t }); draw();
    const [cx, cy] = scr(forkTip()); clods(cx, cy - 40, ((lt * 9 / (2 * PI)) % 1), 6);
    if (ph < .5) stamp("JUST WORMS!", W * .42, H * .19, (lt - .05) / .25, "#2f6fd0", -.06); else stamp("WHOOPS!", W * .42, H * .19, (ph - .5) * d / .25, "#e5484d", .06); });
  // 5 Rehook: Kröte im Raureif, will fliehen – in Zeitlupe; Tachometer TOAD SPEED steht auf kalt
  KZ.shot("cCold", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    const x = HX + .7, z = HZ + 1.25; place(toad, x, z, .35);
    const hop = Math.max(0, Math.sin(lt * 1.6)) * .025; poseToad(toad, t, { sc: 1.5, hop, kick: hop * 10, frost: true, shiver: true, wide: ph < .5, squint: ph >= .5, lookAt: K3.camera.position });
    frameOn([toad], { az: lerp(.3, .1, k), el: .25, fill: lerp(.7, .82, k), dy: -.2, t }); draw();
    frostDust(t, .55, 22);
    gauge(W * .42, H * .2, .05 + Math.sin(t * 5) * .02, clamp((lt - .1) / .35, 0, 1));
    if (ph > .3) stamp("TOO COLD!", W * .42, H * .62, (ph - .3) * d / .2, "#2f6fd0", -.06); });
  // 6 Auflösung: Querschnitt durch den Kompost – Kröte, Grasfrosch, Blindschleiche schlafen; Kacheln B, dann EXPECTED/ACTUALLY
  KZ.shot("cReveal", (lt, d, t) => { begin("studio"); reset(); sect.root.visible = true; const ph = lt / d, k = sm(ph);
    sect.root.position.set(0, 0, 0);
    toad.root.visible = true; toad.noCheck = true; toad.root.position.set(-.75, .12, .12); toad.root.rotation.set(0, .5, 0); poseToad(toad, t, { sc: 1.0, squint: true, lookAt: K3.camera.position });
    frog.root.position.set(.55, .1, .1); frog.root.rotation.set(0, -.5 + PI, 0); frog.root.scale.setScalar(1.05);
    worm.root.position.set(-.05, .55, .08); worm.root.rotation.set(0, 0, Math.sin(t * .8) * .03);
    sect.root.updateMatrixWorld(true);
    [frog, worm].forEach((a) => { a.eyes.forEach((e) => e.scale.set(1, .5, 1)); K3.aimEyes(a.eyes.map((e) => e.userData.ey), K3.camera.position, .55); });
    frameOn([FR(-1.5, 0, -.3, 1.5, 1.0, .3)], { az: lerp(.12, 0, k), el: .08, fill: lerp(.86, .92, k), dy: -.3, t }); draw();
    [frog, worm].forEach((a) => K3.aimEyes(a.eyes.map((e) => e.userData.ey), K3.camera.position, .55));
    const lab = (s, v, a) => { const [x, y] = scr(v); txt(s, clamp(x, 140, 760), y, 40, "#ffffff", { stroke: 10, a }); };
    const la = clamp((ph - .1) * d / .3, 0, 1);
    lab("TOAD", V(-.75, .6, .2), la); lab("FROG", V(.55, .55, .2), la); lab("SLOW WORM", V(-.05, .95, .2), la);
    txt("Z", W * .3 + Math.sin(t * 2) * 10, H * .36 - (t * 40 % 60), 56, "#ffd23f", { stroke: 10, a: .9 });
    if (ph < .38) quizTiles(W * .42, H * .64, QUIZ(), 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 1 });
    else fintCard(W * .42, H * .64, (ph - .38) * d / .45);
    stamp("HOTEL COMPOST", W * .42, H * .17, (lt - .15) / .25, "#36b37e", -.05); });
  // 7 Callback: gleiche Einstellung wie Bild 1, aber Gabel steckt mit DO-NOT-DISTURB-Schild, Kröte schläft unter einem Laubblatt
  KZ.shot("cLoop", (lt, d, t) => { const ph = lt / d; slamShot(t, lt, { calm: true, az0: -.3 });
    if (ph > .2) stamp("SLEEP TIGHT!", W * .42, H * .19, (ph - .2) * d / .25, "#36b37e", -.06); });

  window.__compostToad = true;
})();
