// 3D-Szene "Your Empty Nest Box Is A Winter Hotel" (7.12.2026, 16:00, TikTok + YouTube), hook_typ behauptung, opener makeover-show.
// Tier: Zaunkönig (Troglodytes troglodytes): winzig, fast kugelrund, braun mit hellerem Bauch, heller Überaugenstreif,
// gebänderte Flügel und Schwanz, kurzer, steil aufgestellter Schwanz, dünner spitzer Schnabel, recht lange Beine.
// Schauplätze: verschneiter Garten mit Nistkasten am Pfahl + Infografik-Studio.
// Quelle: RSPB (more than 60 wrens once in one nest box), BTO (61 wrens in a Norfolk nest box 1969; communal roosts reduce heat loss),
// BBC Wildlife/BTO (wrens can lose up to 10 % of body weight in a night).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn, canvasTex } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["Over 60", "About 4"];
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  let wren, rudi, snow, nb, post, sign, scaleObj, flyers = [];
  const BY = 1.71; // Mitte des Nistkastens (Pfahl bei x 0, z 0, Front zeigt nach +z)

  // ---------- Zaunkönig ----------
  function makeWren(o) {
    o = o || {};
    const brown = M(0x8a5a36, { roughness: .8 }), pale = M(0xd9b98e, { roughness: .85 }), cream = M(0xf3e6c8, { roughness: .8 }),
      wingM = M(0x6e4527, { roughness: .8 }), bar = M(0x3a2414, { roughness: .8 }), beakM = M(0x3a2a20, { roughness: .4 }), legM = M(0xc99a7a, { roughness: .6 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const torso = sph(brown, 0, .16, 0, .11, .095, .09); body.add(torso);
    body.add(sph(pale, .035, .13, 0, .085, .07, .075));
    const head = new T.Group(); head.position.set(.085, .235, 0); body.add(head);
    head.add(sph(brown, 0, 0, 0, .07, .066, .066));
    head.add(sph(pale, .04, -.03, 0, .035, .03, .045)); // helle Kehle
    const up = mesh(new T.CylinderGeometry(0, .01, .075, 10), beakM, .095, -.002, 0); up.rotation.z = -PI / 2 - .1; head.add(up);
    const jaw = new T.Group(); jaw.position.set(.06, -.012, 0); head.add(jaw);
    const lo = mesh(new T.CylinderGeometry(0, .007, .055, 10), beakM, .028, 0, 0); lo.rotation.z = -PI / 2; jaw.add(lo);
    const eyes = [];
    for (const s of [-1, 1]) {
      const e = new T.Group(); e.position.set(.038, .012, s * .047); e.rotation.y = -s * .55; head.add(e);
      const ey = K3.eye(.024); e.add(ey); e.userData.ey = ey; eyes.push(e);
      const br = sph(cream, .012, .036, s * .05, .045, .008, .016); br.rotation.y = -s * .5; head.add(br); // heller Überaugenstreif
    }
    const tail = new T.Group(); tail.position.set(-.1, .19, 0); body.add(tail);
    tail.add(sph(wingM, 0, .065, 0, .02, .07, .034));
    for (let i = 0; i < 3; i++) tail.add(mesh(BOX, bar, 0, .035 + i * .032, 0, .042, .006, .064));
    const folded = [], spread = [];
    for (const s of [-1, 1]) {
      const f = new T.Group(); f.position.set(-.02, .17, s * .074); body.add(f); folded.push(f);
      const fw = sph(wingM, 0, 0, 0, .08, .055, .022); fw.rotation.z = .25; f.add(fw);
      for (let i = 0; i < 3; i++) f.add(mesh(BOX, bar, -.04 + i * .03, -.008, s * .018, .008, .05, .006));
      const p = new T.Group(); p.position.set(0, .2, s * .07); body.add(p); spread.push(p); p.visible = false;
      p.add(sph(wingM, 0, 0, s * .1, .065, .012, .11));
      for (let i = 0; i < 3; i++) p.add(mesh(BOX, bar, -.03 + i * .03, .008, s * .12, .008, .006, .1));
      const l = limb(.008, .08, legM); l.position.set(.02, .075, s * .035); body.add(l);
      body.add(mesh(BOX, legM, .04, -.003, s * .035, .05, .008, .01)); body.add(mesh(BOX, legM, -.005, -.003, s * .035, .03, .008, .008));
    }
    return { root, body, torso, head, jaw, eyes, tail, folded, spread };
  }
  // o: {sc, hop, spread, flap, beak 0..1, wide, worried, lookAt, tilt, shiver}
  function poseWren(Wr, t, o) {
    o = o || {};
    Wr.body.position.set(o.shiver ? Math.sin(t * 47) * .006 : 0, o.hop || 0, 0);
    Wr.head.rotation.set((o.tilt || 0) + Math.sin(t * 1.4) * .05, Math.sin(t * 2.3) * .08, Math.sin(t * 1.9) * .05 + (o.headUp || 0));
    Wr.jaw.rotation.z = -(o.beak || 0) * .6;
    Wr.tail.rotation.z = .35 + Math.sin(t * 6) * .12;
    Wr.torso.scale.set(.11, .095 * (1 + Math.sin(t * 3) * .02), .09);
    const sp = !!o.spread; Wr.folded.forEach((f) => f.visible = !sp);
    Wr.spread.forEach((p, i) => { p.visible = sp; const s = i ? 1 : -1; p.rotation.x = -s * (o.flap || 0); });
    const blink = Math.sin(t * 1.8 + 1) > .99 ? .2 : 1, sy = o.wide ? 1.18 : 1;
    Wr.eyes.forEach((e) => e.scale.set(1, sy * blink, o.wide ? 1.1 : 1));
    Wr.root.scale.setScalar(o.sc || 1);
    if (Wr.eyes[0].userData.ey) { Wr.root.updateMatrixWorld(true); K3.aimEyes(Wr.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .6); }
  }
  // ---------- Nistkasten, Pfahl, Schild, Schnee, Waage ----------
  function makeBox() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const wood = M(0xb67d4b, { roughness: .85 }), front = M(0xc89058, { roughness: .85 }), dark = M(0x4a2c18, { roughness: .95 }), roofM = M(0x5a6b3a, { roughness: .8 });
    r.add(mesh(BOX, dark, 0, 0, -.2, .5, .62, .04));
    for (const s of [-1, 1]) r.add(mesh(BOX, wood, s * .23, 0, 0, .04, .62, .44));
    r.add(mesh(BOX, wood, 0, -.29, 0, .5, .04, .44));
    const roof = mesh(BOX, roofM, 0, .35, .02, .64, .05, .6); roof.rotation.x = .22; r.add(roof);
    const fr = new T.Group(); r.add(fr);
    fr.add(mesh(BOX, front, 0, 0, .2, .46, .6, .04));
    const hole = new T.Mesh(new T.CircleGeometry(.07, 32), M(0x140a06, { roughness: 1 })); hole.position.set(0, .14, .222); fr.add(hole);
    const rim = mesh(new T.TorusGeometry(.072, .012, 8, 32), M(0xa06a3a), 0, .14, .222); fr.add(rim);
    const perch = mesh(CYL, M(0x7a5030), 0, -.18, .27, .018, .14, .018); perch.rotation.x = PI / 2; r.add(perch);
    // Schnee auf dem Dach
    const sn = sph(M(0xf4f8ff, { roughness: .95 }), 0, .39, .02, .3, .04, .28); sn.rotation.x = .22; r.add(sn);
    // Zaunkönig-Gedränge (nur im Querschnitt sichtbar): Köpfe nach innen, Schwänze zum Loch
    const crowd = new T.Group(); crowd.visible = false; r.add(crowd);
    const cb = M(0x8a5a36, { roughness: .8 }), ct = M(0x6e4527, { roughness: .8 }), cp = M(0xb58a5e, { roughness: .85 });
    let n = 0;
    for (let iy = 0; iy < 6; iy++) for (let ix = 0; ix < 5; ix++) for (let iz = 0; iz < 2; iz++) {
      const x = -.17 + ix * .085 + (iy % 2) * .02 - .01, y = -.235 + iy * .085, z = -.1 + iz * .14;
      const w = new T.Group(); w.position.set(x + Math.sin(n * 2.3) * .01, y, z); w.rotation.set(Math.sin(n) * .2, Math.sin(n * 1.7) * .3, Math.sin(n * .7) * .2); crowd.add(w);
      w.add(sph(n % 3 ? cb : cp, 0, 0, 0, .046, .042, .05));
      const tl = sph(ct, 0, .03, .05, .013, .036, .018); tl.rotation.x = -.7; w.add(tl);
      n++;
    }
    const glowL = new T.PointLight(0xffb36b, 0, 1.2); glowL.position.set(0, 0, .1); r.add(glowL);
    return { root: r, front: fr, crowd, glowL, perchY: -.18, perchZ: .27 };
  }
  function makePost() { const r = new T.Group(); K3.yard.add(r); r.add(mesh(CYL, M(0x7a5030, { roughness: .9 }), 0, .7, 0, .065, 1.4, .065)); r.add(sph(M(0xf4f8ff, { roughness: .95 }), 0, 0, 0, .25, .08, .25)); return r; }
  function makeSign() {
    const tex = canvasTex(512, 200, (c, w, h) => { c.fillStyle = "#1d2250"; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 30); c.fill(); c.strokeStyle = "#ffd23f"; c.lineWidth = 10; c.stroke();
      c.fillStyle = "#ffd23f"; c.font = "900 104px Montserrat, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("HOTEL", w / 2, h / 2 + 6); });
    const m = new T.Mesh(new T.PlaneGeometry(.5, .2), new T.MeshStandardMaterial({ map: tex, roughness: .6 })); m.visible = false; K3.scene.add(m); return m;
  }
  function makeSnow() {
    const r = new T.Group(); K3.yard.add(r);
    const sn = M(0xf4f8ff, { roughness: .95 });
    const d = new T.Mesh(new T.CircleGeometry(39, 64), sn); d.rotation.x = -PI / 2; d.position.y = .02; d.receiveShadow = true; r.add(d);
    for (const [x, z, s] of [[-3, -1.2, .5], [2.6, -1.4, .6], [-5, 2.6, .5], [4.6, 2.8, .4], [1.4, -.9, .35]]) r.add(sph(sn, x, 0, z, s * 1.6, s * .55, s * 1.2));
    for (const [x, z, rr] of [[-4.5, -3.5, .9], [-3.6, -4.4, .7], [4.6, -2, .8], [5.2, -3, .6], [-5.5, -1, .7]]) r.add(sph(sn, x, rr * 1.2, z, rr * .85, rr * .35, rr * .85));
    return r;
  }
  function makeScale() {
    const r = new T.Group(); r.visible = false; K3.studio.add(r);
    r.add(mesh(BOX, M(0xe9edf2, { roughness: .4 }), 0, .1, 0, .7, .2, .55));
    r.add(mesh(CYL, M(0xc5ced8, { metalness: .8, roughness: .3 }), 0, .22, 0, .3, .03, .3));
    r.add(mesh(BOX, M(0x2a3a2a, { roughness: .3 }), 0, .1, .28, .4, .1, .01));
    return { root: r };
  }
  function makeFlyer() { const f = makeWren(); f.root.visible = false; K3.scene.add(f.root); f.eyes.forEach((e) => e.userData.ey = null); return f; }
  K3.onBuild(() => { rudi = K3.rudi; wren = actor(makeWren(), "Zaunkoenig"); nb = makeBox(); post = makePost(); sign = makeSign(); snow = makeSnow(); scaleObj = makeScale();
    for (let i = 0; i < 4; i++) flyers.push(makeFlyer()); });
  function reset() { rudi.root.visible = false; wren.root.visible = false; wren.root.position.set(0, 0, 0); wren.root.rotation.set(0, 0, 0);
    nb.root.visible = false; nb.root.position.set(0, BY, 0); nb.root.rotation.set(0, 0, 0); nb.front.visible = true; nb.crowd.visible = false; nb.glowL.intensity = 0;
    sign.visible = false; scaleObj.root.visible = false; flyers.forEach((f) => f.root.visible = false); }
  function inYard() { begin("yard"); snow.visible = true; post.visible = true; reset(); nb.root.visible = true; K3.scene.fog = new T.Fog(0xe4eefc, 14, 40); }
  function inStudio() { begin("studio"); reset(); }
  const WB = () => [{ root: wren.torso }, { root: wren.head }, { root: wren.tail }]; // stabiler Bildausschnitt (Flügelschlag wackelt sonst die Kamera)
  function perchPos() { return V(0, BY + nb.perchY + .015, nb.perchZ + .07); }
  function holePos() { nb.root.updateMatrixWorld(true); return nb.root.localToWorld(V(0, .14, .23)); }
  // ---------- 2D-Helfer ----------
  function flakes(t, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .8 * (a ?? 1); g.fillStyle = "#ffffff";
    for (let i = 0; i < 50; i++) { const sp = 60 + (i % 7) * 25, x = ((i * 157.3 + Math.sin(t * .8 + i) * 30) % W + W) % W, y = ((i * 263.7 + t * sp) % H), r = 3 + (i % 4) * 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
  function dusk(a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, `rgba(120,90,200,${a})`); gr.addColorStop(1, `rgba(255,150,110,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
  function warm(x, y, r, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,170,90,${.45 * a})`); gr.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
  function showBanner(a, label) { if (a <= 0) return; const k = sm(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(-640 * (1 - k), 0);
    const grd = g.createLinearGradient(40, 0, 700, 0); grd.addColorStop(0, "#1fa37a"); grd.addColorStop(1, "#2f6fd0");
    g.fillStyle = grd; g.beginPath(); g.roundRect(40, 250, 580, 84, 24); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 42px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(label, 62, 293); g.restore(); }
  function timer(x, y, secs, a, head) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.94)"; g.beginPath(); g.roundRect(-140, -78, 280, 156, 30); g.fill(); g.strokeStyle = "#e5484d"; g.lineWidth = 7; g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 26px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(head, 0, -44);
    g.fillStyle = "#ff6b6b"; g.font = '900 72px "Montserrat"'; g.fillText(Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0"), 0, 18); g.restore(); }
  function trophy(x, y, a, label) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 2, 0, 1); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#f2c230"; g.strokeStyle = "#a87a10"; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, -70); g.lineTo(60, -70); g.quadraticCurveTo(58, 10, 0, 22); g.quadraticCurveTo(-58, 10, -60, -70); g.fill(); g.stroke();
    g.lineWidth = 12; g.strokeStyle = "#f2c230"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 62, -40, 26, s > 0 ? -PI / 2 : PI / 2, s > 0 ? PI / 2 : PI * 1.5, s < 0); g.stroke(); }
    g.fillStyle = "#f2c230"; g.fillRect(-12, 20, 24, 34); g.fillStyle = "#1d2250"; g.fillRect(-92, 54, 184, 30); g.fillStyle = "#ffffff"; g.font = '900 18px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, 0, 70); g.restore(); }
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 54px "Montserrat"'; const w = g.measureText(s).width + 70, h = 110; g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function counter(x, y, n, a) { if (a <= 0 || n < 1) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-150, -70, 300, 140, 34); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 7; g.stroke();
    g.fillStyle = "#ffd23f"; g.font = '900 84px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("× " + n, 0, 6); g.restore(); }
  function readout(x, y, grams, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(20,40,24,.95)"; g.beginPath(); g.roundRect(-230, -80, 460, 160, 30); g.fill(); g.strokeStyle = "#7dff9a"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#7dff9a"; g.font = '900 96px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(grams.toFixed(1) + " g", 0, 8); g.restore(); }
  function moonBar(x, y, v, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-300, -60, 600, 120, 30); g.fill();
    g.fillStyle = "#ffe9a8"; g.beginPath(); g.arc(-245, 0, 30, 0, 7); g.fill(); g.fillStyle = "rgba(29,34,80,1)"; g.beginPath(); g.arc(-232, -10, 26, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.font = '900 30px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("ONE NIGHT", -200, -24);
    g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.roundRect(-200, 6, 470, 32, 16); g.fill();
    g.fillStyle = "#ffd23f"; g.beginPath(); g.roundRect(-200, 6, 470 * clamp(v, .03, 1), 32, 16); g.fill(); g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .66; if (k <= 0) return; const w = 700, h = 330; x = clamp(x, w / 2 + 24, W - 190 - w / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 56px "Montserrat"'; g.fillText("About 4", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("About 4").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 58px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Over 60 🐦", -w / 2 + 40, h / 4 + 28); g.restore(); }

  // ---------- Shots ----------
  // 0 Hook + 7 Callback: Zaunkönig groß auf der Sitzstange vor dem Einflugloch
  function holeShot(t, lt, d, o) { o = o || {}; inYard();
    const pp = perchPos(); wren.root.visible = true; wren.root.position.copy(pp); wren.root.rotation.y = -PI / 2 + .6;
    if (o.calm) {
      sign.visible = true; sign.position.set(0, BY - .52, .08);
      const wave = lt > .4 && lt < 1.8;
      poseWren(wren, t, { sc: 1.1, spread: wave, flap: wave ? .5 + Math.sin(lt * 14) * .5 : 0, hop: Math.max(0, Math.sin(lt * 5)) * .02, headUp: .1, lookAt: K3.camera.position });
      frameOn([...WB(), { root: sign }], { az: lerp(.3, .24, sm(clamp(lt / 2.4, 0, 1))), el: .12, fill: lerp(.5, .54, sm(clamp(lt / 2.4, 0, 1))), dy: .02, t }); draw();
    } else {
      poseWren(wren, t, { sc: 1.1, spread: true, flap: .6 + Math.sin(lt * 22) * .6, hop: Math.abs(Math.sin(lt * 8)) * .07, wide: true, beak: Math.max(0, Math.sin(lt * 9)) * .6, headUp: .15, lookAt: K3.camera.position });
      frameOn(WB(), { az: lerp(.05, .35, sm(clamp(lt / 1.8, 0, 1))), el: lerp(.26, .14, sm(clamp(lt / 1.2, 0, 1))), fill: lerp(.44, .5, sm(clamp(lt / 1.1, 0, 1))), dy: .06, t }); draw();
    }
    flakes(t); }
  KZ.shot("wHook", (lt, d, t) => { holeShot(t, lt, d); stamp("CHECK-IN!", W * .42, H * .3, (lt + .1) / .2, "#ffd23f", -.08); });
  // 1 Makeover-Opener: Rudi reißt den Kasten vom Pfahl, Banner, Jury-Uhr, Pokal
  KZ.shot("wShow", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(clamp(ph * 1.4, 0, 1));
    place(rudi, -1.0, .02, 0); poseRudi(rudi, t, { arms: [lerp(1.85, 1.3, k), lerp(1.85, 1.3, k)], spread: .02, mouth: "smile", lean: -.1 * k });
    const hh = rudi.root.visible && (rudi.root.updateMatrixWorld(true), rudi.arms[0].localToWorld(V(0, -.62, 0)));
    nb.root.position.set(lerp(0, hh.x + .3, k), lerp(BY, hh.y - .12, k), 0); nb.root.rotation.set(0, 0, Math.sin(lt * 12) * .06 * k + .12 * k);
    frameOn([rudi, nb], { az: lerp(.8, .7, sm(ph)), el: .12, fill: lerp(.82, .9, sm(ph)), dy: -.05, t }); draw();
    flakes(t); showBanner(clamp(lt / .3, 0, 1), "★ GARDEN MAKEOVER");
    timer(W * .69, H * .215, 299 - Math.floor(ph * 8), (lt - .35) / .3, "JURY IN"); trophy(W * .18, H * .215, (lt - .7) / .3, "TIDIEST GARDEN"); });
  // 2 Dialog + Finte: Zaunkönig auf dem leeren Pfahl schimpft Rudi an, der den Kasten in den Händen hält
  KZ.shot("wBed", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    place(rudi, -1.25, .05, .15); poseRudi(rudi, t, { arms: [.75, .75], spread: .02, mouth: "o", wide: true, lean: -.06 });
    nb.root.position.set(-.72, 1.0, .14); nb.root.rotation.set(0, .15, -.1 + Math.sin(lt * 3) * .03);
    wren.root.visible = true; wren.root.position.set(.15, 1.4, 0); wren.root.rotation.y = -2.5;
    const yell = lt < 1.6;
    poseWren(wren, t, { sc: 1.7, spread: yell, flap: yell ? .4 + Math.sin(lt * 20) * .5 : 0, beak: yell ? .5 + Math.sin(lt * 14) * .5 : 0, hop: yell ? Math.abs(Math.sin(lt * 9)) * .05 : 0, wide: true, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    frameOn([rudi, ...WB()], { az: lerp(.6, .5, k), el: .12, fill: lerp(.78, .82, k), dy: -.05, t }); draw();
    flakes(t);
    const [wx, wy] = scr(wren.head.getWorldPosition(V(0, 0, 0)));
    bubble(clamp(wx - 40, 380, 520), clamp(wy - 300, 300, 560), "THAT'S OUR BEDROOM!", clamp((lt - .05) / .3, 0, 1), wx, wy - 60, "#e5484d"); });
  // 3 Rate-Frage: Zaunkönig groß auf dem Pfahl, Kopf schief, Kacheln
  KZ.shot("wQuiz", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    nb.root.visible = false;
    wren.root.visible = true; wren.root.position.set(0, 1.4, 0); wren.root.rotation.y = -PI / 2 + .35;
    poseWren(wren, t, { sc: 1.3, tilt: Math.sin(lt * 1.6) * .35, wide: ph < .5, lookAt: K3.camera.position });
    frameOn([wren], { az: lerp(.3, .1, k), el: .12, fill: lerp(.5, .56, k), dy: -.12, t }); draw();
    flakes(t, .6);
    txt("HOW MANY WRENS", W * .42, H * .13, 64, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) }); txt("IN ONE BOX?", W * .42, H * .18, 66, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .6, QUIZ(), clamp((lt - .15) / .6, 0, 1), {}); });
  // 4 Abenddämmerung: Kasten hängt wieder, Zaunkönige fliegen nacheinander hinein, Zähler, Rudi staunt
  const ENTER = (i) => .35 + i * .37;
  KZ.shot("wDusk", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    place(rudi, -1.3, .7, -.35); poseRudi(rudi, t, { arms: [.15, ph > .5 ? 1.7 : .2], spread: .1, mouth: ph > .35 ? "o" : "smile", wide: ph > .35, lean: .04 });
    const hp = holePos(); let n = 0, fi = 0;
    for (let i = 0; i < 10; i++) { const p = (lt - (ENTER(i) - .34)) / .34; if (p >= 1) { n++; continue; } if (p <= 0 || fi >= flyers.length) continue;
      const f = flyers[fi++]; f.root.visible = true; const s = i % 2 ? 1 : -1, q = sm(p);
      if (q > .86) { f.root.visible = false; continue; } const st = perchPos(); f.root.position.set(lerp(st.x, hp.x, q), lerp(st.y, hp.y - .2, q) + Math.sin(q * PI) * .04, lerp(st.z, hp.z + .02, q));
      f.root.rotation.set(0, s > 0 ? -PI + .5 : -.5, 0); f.root.rotation.set(0, -PI / 2 + PI, 0); f.root.position.x = hp.x; poseWren(f, t + i, { sc: .9, spread: q < .5, flap: .3 }); }
    rudi.root.visible = false; frameOn([nb], { az: lerp(.35, .2, k), el: .12, fill: lerp(.78, .86, k), dy: -.05, t }); draw();
    dusk(.38); const [hx, hy] = scr(hp); warm(hx, hy, 160, clamp(n / 6, 0, 1));
    counter(W * .24, H * .14, n, clamp((lt - ENTER(0)) / .15, 0, 1)); });
  // 5 Rehook + stärkster Fakt: Studio, Zaunkönig zittert auf der Waage, Gewicht sinkt um ein Zehntel
  KZ.shot("wWeight", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    scaleObj.root.visible = true; scaleObj.root.position.set(0, 0, 0);
    wren.root.visible = true; wren.root.position.set(0, .235, 0); wren.root.rotation.y = -PI / 2 + .45;
    const v = sm(clamp((lt - .9) / 1.6, 0, 1));
    poseWren(wren, t, { sc: 1.9, shiver: true, wide: v > .3, lookAt: K3.camera.position });
    wren.torso.scale.set(.11 * (1 - v * .06), .095 * (1 - v * .06), .09 * (1 - v * .06));
    frameOn([wren, scaleObj], { az: lerp(.25, .1, k), el: .16, fill: lerp(.56, .62, k), dy: .12, t }); draw();
    stamp("WHY SQUEEZE?", W * .42, H * .12, (lt - .02) / .22, "#e5484d", -.05);
    moonBar(W * .42, H * .2, v, (lt - .3) / .3);
    readout(W * .42, H * .62, 10 - v, (lt - .5) / .3);
    if (v > .9) stamp("-10%", W * .66, H * .54, (v - .9) * 10, "#e5484d", .1); });
  // 6 Auflösung: Querschnitt des Kastens bei Nacht, über 60 Zaunkönige (Schnabel rein, Po raus), Kacheln A, dann EXPECTED/ACTUALLY
  KZ.shot("wReveal", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    nb.front.visible = false; nb.crowd.visible = true; nb.glowL.intensity = 1.2;
    nb.crowd.children.forEach((w, i) => { w.scale.setScalar(1 + Math.sin(t * 2.4 + i * .7) * .03); });
    wren.root.visible = true; wren.root.position.set(.05, BY + .38, -.02); wren.root.rotation.y = -PI / 2 + .3;
    poseWren(wren, t, { sc: 1.0, wide: ph < .4, headUp: .05, lookAt: K3.camera.position });
    frameOn([nb, wren], { az: lerp(.12, -.05, k), el: .1, fill: lerp(.5, .55, k), dy: -.42, t }); draw();
    dusk(.42); const [bx, by] = scr(V(0, BY, .1)); warm(bx, by, 260, 1);
    if (ph < .38) quizTiles(W * .42, H * .6, QUIZ(), 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 0 });
    else fintCard(W * .42, H * .59, (ph - .38) * d / .45);
    stamp("BEAKS IN!", W * .42, H * .12, (lt - .4) / .2, "#ffd23f", -.05); });
  // 7 Callback: gleiche Einstellung wie Bild 1, Kasten hängt mit HOTEL-Schild, Zaunkönig winkt entspannt
  KZ.shot("wLoop", (lt, d, t) => { const ph = lt / d; holeShot(t, lt, d, { calm: true });
    if (ph > .15) stamp("STAYS UP!", W * .42, H * .655, (ph - .15) * d / .25, "#36b37e", -.06); });

  window.__wrenNestBox = true;
})();
