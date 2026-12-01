// 3D-Szene "Putting Spiders Outside Often Kills Them" (1.12.2026), nur Englisch, hook_typ behauptung.
// Große Winkelspinne (Eratigena atrica / Tegenaria): braun, Vorderkörper mit zwei dunklen Längsbändern, ovaler Hinterleib mit hellem
// Fischgrät-Muster (Chevrons), 8 lange, leicht geringelte Beine, Taster und Kieferklauen vorn, 8 Augen (2 große Cartoon-Augen + 6 kleine).
// Ein Hauptschauplatz: Rudis Flur mit Haustür in der rechten Wand, draußen Schnee (Opener-Stil "wetterbericht": minus 5 Grad, Oma in 5 Minuten).
// Quellen: Burke Museum (Rod Crawford, "Myth: House spiders belong back outside": "most don't do well there, some perish rather quickly";
// "generally fewer than 5 % of the spiders you see indoors have ever been outdoors"; einige Arten leben seit der Römerzeit in Häusern),
// National Geographic 2024 (Crawford: ~95 % waren immer drinnen), Live Science (Tipp: lieber in die Garage umsetzen).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["A  Most of them", "B  Under 1 in 20"];
  let spi, rudi, hall, glass;
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

  // ---------- Winkelspinne ----------
  const brown = 0x6e4a2c, brownD = 0x3f2716, tan = 0xc79a62;
  function makeSpider() {
    const bM = M(brown, { roughness: .6 }), dM = M(brownD, { roughness: .6 }), lM = M(0x8a6040, { roughness: .6 });
    const cephTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#a57a4c"; c.fillRect(0, 0, w, h); c.fillStyle = "#4a2e18"; c.fillRect(0, h * .18, w, h * .2); c.fillRect(0, h * .62, w, h * .2); });
    const abdTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#6b4528"; c.fillRect(0, 0, w, h); c.fillStyle = "#d9b07a";
      for (let i = 0; i < 6; i++) { const x = w * .1 + i * w * .13; c.beginPath(); c.moveTo(x, h * .5); c.lineTo(x + 22, h * .3); c.lineTo(x + 30, h * .34); c.lineTo(x + 12, h * .5); c.lineTo(x + 30, h * .66); c.lineTo(x + 22, h * .7); c.fill(); }
      c.fillStyle = "#c79a62"; c.fillRect(0, h * .46, w, h * .08); });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const ceph = sph(new T.MeshStandardMaterial({ map: cephTex, roughness: .6 }), .08, .14, 0, .13, .075, .11); ceph.rotation.y = PI / 2; body.add(ceph); // Vorderkörper
    body.add(sph(dM, -.04, .13, 0, .03, .03, .03)); // Stielchen
    const abd = sph(new T.MeshStandardMaterial({ map: abdTex, roughness: .6 }), -.2, .17, 0, .19, .12, .135); body.add(abd); // Hinterleib
    for (const s of [-1, 1]) { const sp = sph(dM, -.39, .14, s * .02, .03, .015, .012); body.add(sp); } // Spinnwarzen
    // Kopf vorn: 2 große Augen + 6 kleine, Kieferklauen, Taster
    const head = new T.Group(); head.position.set(.19, .17, 0); body.add(head);
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.01, .035, s * .042); e.rotation.y = -s * .35; head.add(e);
      const ey = K3.eye(.042, { pupil: M(0x120c0c, { roughness: .1 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e); }
    const beadM = M(0x0d0a0a, { roughness: .1, metalness: .2 });
    for (const [y, z] of [[.085, -.03], [.085, .03], [.075, -.075], [.075, .075], [-.005, -.085], [-.005, .085]]) head.add(sph(beadM, -.01, y, z, .014));
    for (const s of [-1, 1]) { const ch = sph(dM, .03, -.04, s * .028, .03, .045, .025); ch.rotation.z = -.4; head.add(ch); }
    const palps = []; for (const s of [-1, 1]) { const p = limb(.012, .11, lM); p.position.set(.0, -.02, s * .06); p.rotation.set(s * .3, 0, 2.2); head.add(p); palps.push(p); }
    // Beine: Hüfte -> Schenkel nach außen oben -> Knie -> Schiene nach außen unten zum Boden
    const legs = [], ringM = M(0x3a2414, { roughness: .6 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const phi = [.75, 1.25, 1.85, 2.4][i], hip = new T.Group(); hip.position.set(.15 - i * .05, .13, s * .06); hip.rotation.y = Math.atan2(Math.cos(phi), s * Math.sin(phi)); body.add(hip);
      const lift = new T.Group(); hip.add(lift);
      const L1 = [.24, .22, .2, .25][i], L2 = [.34, .3, .29, .35][i];
      const fem = limb(.016, L1, bM); fem.rotation.x = -2.214; lift.add(fem);
      const knee = new T.Group(); knee.position.set(0, .6 * L1, .8 * L1); lift.add(knee); knee.add(sph(dM, 0, 0, 0, .02));
      const tib = limb(.012, L2, lM); tib.rotation.x = -.53; knee.add(tib);
      for (const q of [.3, .65]) { const r = sph(ringM, 0, -L2 * q, 0, .015, .012, .015); tib.add(r); }
      legs.push({ hip, lift, knee, i, s });
    }
    // Rudis rote Bommelmütze (nur im Callback)
    const hat = new T.Group(); hat.position.set(.08, .2, 0); hat.visible = false; body.add(hat);
    hat.add(mesh(new T.SphereGeometry(.1, 24, 12, 0, 2 * PI, 0, PI / 2), M(0xe23b3b, { roughness: .7 }), 0, 0, 0, 1, .9, 1));
    const hb = mesh(new T.TorusGeometry(.098, .018, 8, 24), M(0xe23b3b, { roughness: .7 })); hb.rotation.x = PI / 2; hat.add(hb); hat.add(sph(M(0xffffff, { roughness: .9 }), 0, .1, 0, .035));
    // Schnee auf dem Rücken (im Schnee)
    const snow = new T.Group(); snow.visible = false; body.add(snow); for (const [x, z, r] of [[-.2, 0, .07], [-.1, .04, .05], [-.27, -.04, .05], [.08, 0, .045]]) snow.add(sph(M(0xffffff, { roughness: .95 }), x, .27 + (x < 0 ? .02 : -.04), z, r, r * .6, r));
    return { root, body, head, eyes, legs, palps, hat, snow };
  }
  // o: {walk, panic, wide, squint, shiver, hat, snow, lookAt, sc, yaw}
  function poseSpider(S, t, o) {
    o = o || {};
    S.legs.forEach((L) => { const ph = t * 14 + L.i * 1.6 + (L.s > 0 ? PI : 0); let a = (o.walk || 0) * Math.max(0, Math.sin(ph)) * .35;
      a += (o.panic || 0) * (.55 + Math.sin(t * 24 + L.i * 2.1 + L.s) * .35); if (o.shiver) a += Math.sin(t * 60 + L.i * 3 + L.s) * .06; L.lift.rotation.x = -a; });
    S.palps.forEach((p, i) => p.rotation.y = Math.sin(t * 5 + i * 2) * .25);
    S.body.position.y = (o.panic ? .04 + Math.abs(Math.sin(t * 12)) * .03 : 0) + (o.shiver ? Math.sin(t * 70) * .006 : 0);
    S.body.position.z = o.shiver ? Math.sin(t * 55) * .008 : 0;
    S.body.rotation.z = o.pitch || 0;
    S.head.rotation.z = Math.sin(t * 2.3) * .05;
    S.hat.visible = !!o.hat; S.snow.visible = !!o.snow;
    const sy = o.squint ? .45 : (o.wide ? 1.2 : 1), blink = Math.sin(t * 1.7 + 1) > .99 ? .2 : 1;
    S.eyes.forEach((e) => e.scale.set(1, sy * blink, o.wide ? 1.12 : 1));
    S.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { S.root.updateMatrixWorld(true); K3.aimEyes(S.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .55); }
  }

  // ---------- Glas + Karte ----------
  function makeGlass() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const gm = new T.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: .05, metalness: 0, transparent: true, opacity: .28, side: T.DoubleSide, clearcoat: 1, depthWrite: false });
    const wall = new T.Mesh(new T.CylinderGeometry(.23, .21, .36, 40, 1, true), gm); wall.position.y = .18; r.add(wall);
    const top = new T.Mesh(new T.CircleGeometry(.23, 40), gm); top.rotation.x = -PI / 2; top.position.y = .36; r.add(top);
    const rimT = new T.Mesh(new T.TorusGeometry(.23, .008, 8, 40), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); rimT.rotation.x = PI / 2; rimT.position.y = .36; r.add(rimT);
    const rimB = rimT.clone(); rimB.scale.setScalar(.21 / .23); rimB.position.y = .002; r.add(rimB);
    // Glanzstreifen
    const hl = new T.Mesh(new T.PlaneGeometry(.05, .3), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthWrite: false })); hl.position.set(.12, .19, .18); hl.rotation.y = .5; r.add(hl);
    const card = mesh(BOX, M(0xfff6e0, { roughness: .8 }), 0, -.006, 0, .56, .01, .5); r.add(card);
    const label = new T.Mesh(new T.PlaneGeometry(.3, .1), new T.MeshBasicMaterial({ map: canvasTex(256, 86, (c, w, h) => { c.fillStyle = "#ffd23f"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1d2250"; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = "#1d2250"; c.font = "900 54px Montserrat, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("GARAGE", w / 2, h / 2 + 3); }), transparent: true }));
    label.position.set(-.17, .3, .14); label.rotation.y = -.9; label.scale.setScalar(.6); label.visible = false; r.add(label);
    return { root: r, card, label };
  }

  // ---------- Flur mit Haustür rechts, draußen Schnee ----------
  const DX = 2.5, DZ0 = -1.6, DZ1 = -.5, DH = 2.3, BZ = -2.5;
  let clockH, clockM;
  function makeHall() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const wood = canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#c48a55" : "#b97d4a"; c.fillRect(0, i * 32, w, 32); c.fillStyle = "rgba(60,30,10,.25)"; c.fillRect(0, i * 32, w, 2); c.fillRect((i * 97) % w, i * 32, 2, 32); } });
    wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(5, 5);
    const floor = new T.Mesh(new T.PlaneGeometry(DX + 8, 9), new T.MeshStandardMaterial({ map: wood, roughness: .7 })); floor.rotation.x = -PI / 2; floor.position.set((DX - 8) / 2, 0, BZ + 4.5); floor.receiveShadow = true; r.add(floor);
    const paper = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#f3e3c3"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8cf9f"; for (let i = 0; i < 8; i++) c.fillRect(i * 32 + 10, 0, 12, h); });
    paper.wrapS = paper.wrapT = T.RepeatWrapping; paper.repeat.set(6, 2);
    const wallM = new T.MeshStandardMaterial({ map: paper, roughness: .9 });
    const back = new T.Mesh(new T.PlaneGeometry(DX + 8, 3.4), wallM); back.position.set((DX - 8) / 2, 1.7, BZ); back.receiveShadow = true; r.add(back);
    r.add(mesh(BOX, M(0xffffff, { roughness: .6 }), (DX - 8) / 2, .07, BZ + .02, DX + 8, .14, .04)); // Fußleiste
    // rechte Wand nur von innen sichtbar (Schnitt-Ansicht von draußen)
    const sideM = new T.MeshStandardMaterial({ map: paper, roughness: .9, side: T.FrontSide });
    const seg = (z0, z1, y0, y1) => { const p = new T.Mesh(new T.PlaneGeometry(z1 - z0, y1 - y0), sideM); p.rotation.y = -PI / 2; p.position.set(DX, (y0 + y1) / 2, (z0 + z1) / 2); p.receiveShadow = true; r.add(p); };
    seg(BZ, DZ0, 0, 3.4); seg(DZ1, 5, 0, 3.4); seg(DZ0, DZ1, DH, 3.4);
    const frM = M(0xffffff, { roughness: .5 });
    r.add(mesh(BOX, frM, DX - .03, DH + .05, (DZ0 + DZ1) / 2, .08, .1, DZ1 - DZ0 + .2)); for (const z of [DZ0 - .05]) r.add(mesh(BOX, frM, DX - .03, DH / 2, z, .08, DH, .1));
    // Tür offen nach innen
    const door = new T.Group(); door.position.set(DX - .05, 0, DZ0); door.rotation.y = -1.45; r.add(door);
    door.add(mesh(BOX, M(0x2f7a5a, { roughness: .5 }), 0, DH / 2, (DZ1 - DZ0) / 2, .06, DH - .02, DZ1 - DZ0 - .02));
    door.add(sph(M(0xf0c040, { metalness: .8, roughness: .3 }), .05, 1.05, (DZ1 - DZ0) - .12, .04));
    // Fußmatte
    const matTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#9c6b3a"; c.fillRect(0, 0, w, h); c.fillStyle = "#5a3a1a"; c.font = "900 40px Montserrat, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("WELCOME", w / 2, h / 2 + 2); });
    const mat = new T.Mesh(new T.PlaneGeometry(.75, .45), new T.MeshStandardMaterial({ map: matTex, roughness: 1 })); mat.rotation.x = -PI / 2; mat.rotation.z = PI / 2; mat.position.set(DX - .45, .006, (DZ0 + DZ1) / 2); mat.receiveShadow = true; r.add(mat);
    // Wanduhr an der Rückwand
    const clock = new T.Group(); clock.position.set(.3, 2.25, BZ + .03); r.add(clock);
    const face = mesh(CYL, M(0xffffff, { roughness: .4 }), 0, 0, 0, .3, .04, .3); face.rotation.x = PI / 2; clock.add(face);
    const ring = mesh(new T.TorusGeometry(.3, .04, 10, 36), M(0xe5484d, { roughness: .4 })); clock.add(ring);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; clock.add(mesh(BOX, M(0x1d2250), Math.sin(a) * .23, Math.cos(a) * .23, .03, .02, .05, .01)); }
    clockH = new T.Group(); clockH.position.z = .035; clock.add(clockH); clockH.add(mesh(BOX, M(0x1d2250), 0, .07, 0, .03, .14, .01));
    clockM = new T.Group(); clockM.position.z = .04; clock.add(clockM); clockM.add(mesh(BOX, M(0xe5484d), 0, .1, 0, .02, .2, .01));
    // Ahnen-Porträt (Römer-Spinne) an der Rückwand
    const pTex = canvasTex(320, 400, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5a2a6a"); gr.addColorStop(1, "#2a1238"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      // Säulen
      c.fillStyle = "#e9dcc0"; for (const x of [24, w - 56]) { c.fillRect(x, 70, 32, h - 140); c.fillRect(x - 8, 62, 48, 14); c.fillRect(x - 8, h - 84, 48, 14); }
      const cx = w / 2, cy = h * .55; c.strokeStyle = "#4a2e18"; c.lineWidth = 9; c.lineCap = "round";
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -.9 + i * .55; c.beginPath(); c.moveTo(cx + s * 30, cy - 10 + i * 12); c.lineTo(cx + s * (80 + i * 6), cy - 70 + i * 40); c.lineTo(cx + s * (110 + i * 4), cy + 20 + i * 38); c.stroke(); }
      c.fillStyle = "#6b4528"; c.beginPath(); c.ellipse(cx, cy + 40, 52, 64, 0, 0, 7); c.fill();
      c.fillStyle = "#f4efe4"; c.beginPath(); c.moveTo(cx - 54, cy + 10); c.quadraticCurveTo(cx, cy + 40, cx + 50, cy - 6); c.lineTo(cx + 54, cy + 70); c.quadraticCurveTo(cx, cy + 110, cx - 50, cy + 70); c.fill(); // Toga
      c.fillStyle = "#a57a4c"; c.beginPath(); c.ellipse(cx, cy - 30, 40, 32, 0, 0, 7); c.fill();
      for (const s of [-1, 1]) { c.fillStyle = "#fff"; c.beginPath(); c.arc(cx + s * 15, cy - 38, 11, 0, 7); c.fill(); c.fillStyle = "#120c0c"; c.beginPath(); c.arc(cx + s * 15, cy - 36, 6, 0, 7); c.fill(); }
      c.strokeStyle = "#3fa34d"; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy - 34, 42, PI * 1.08, PI * 1.92); c.stroke(); // Lorbeer
      c.fillStyle = "#3fa34d"; for (let i = 0; i < 7; i++) { const a = PI * (1.1 + i * .13); c.beginPath(); c.ellipse(cx + Math.cos(a) * 42, cy - 34 + Math.sin(a) * 42, 9, 5, a + PI / 2, 0, 7); c.fill(); }
      c.fillStyle = "#ffd23f"; c.font = "900 40px Montserrat, sans-serif"; c.textAlign = "center"; c.fillText("GRANDPA", cx, 50); c.font = "900 34px Montserrat, sans-serif"; c.fillText("ANNO 100 AD", cx, h - 26); });
    const portrait = new T.Group(); portrait.position.set(-1.5, 1.55, BZ + .03); r.add(portrait);
    portrait.add(mesh(BOX, M(0xc9962f, { metalness: .6, roughness: .35 }), 0, 0, 0, .9, 1.1, .05));
    const pic = new T.Mesh(new T.PlaneGeometry(.76, .95), new T.MeshStandardMaterial({ map: pTex, roughness: .7 })); pic.position.z = .03; portrait.add(pic);
    // Zimmerpflanze und Garderobe für Farbe
    const pot = new T.Group(); pot.position.set(-2.9, 0, BZ + .5); r.add(pot);
    pot.add(mesh(CYL, M(0xe5734d, { roughness: .6 }), 0, .2, 0, .25, .4, .25)); for (let i = 0; i < 6; i++) { const lf = sph(M(0x3fa34d, { roughness: .7 }), Math.cos(i) * .15, .65 + (i % 2) * .15, Math.sin(i) * .15, .1, .32, .06); lf.rotation.set(Math.sin(i) * .5, i, Math.cos(i) * .4); pot.add(lf); }
    for (let i = 0; i < 3; i++) { r.add(mesh(CYL, M(0xc9962f, { metalness: .6, roughness: .3 }), 1.3 + i * .3, 1.8, BZ + .06, .03, .1, .03)); }
    r.add(mesh(BOX, M(0x3b6db3, { roughness: .8 }), 1.3, 1.45, BZ + .12, .3, .65, .1)); // Jacke am Haken
    // draußen: Schnee, verschneite Büsche, Zaun
    const snowG = new T.Mesh(new T.PlaneGeometry(30, 40), M(0xf4f8ff, { roughness: .95 })); snowG.rotation.x = -PI / 2; snowG.position.set(DX + 15, -.01, 0); snowG.receiveShadow = true; r.add(snowG);
    for (const [x, z, s] of [[5.2, -3.6, .7], [7.5, -2.6, .9], [9.5, -1.0, .6], [10.5, 1.6, .8]]) { r.add(sph(M(0x3f7a5a, { roughness: .8 }), x, s * .5, z, s, s * .7, s)); r.add(sph(M(0xffffff, { roughness: .95 }), x, s * .85, z, s * .85, s * .35, s * .85)); }
    for (let i = -6; i <= 6; i++) { r.add(mesh(BOX, M(0x8a5a3a), 11.5, .5, i * .5, .08, 1, .12)); r.add(sph(M(0xffffff), 11.5, 1.02, i * .5, .07, .04, .08)); }
    return { root: r };
  }
  let winterSky;
  K3.onBuild(() => {
    rudi = K3.rudi; spi = actor(makeSpider(), "Spinne"); hall = makeHall(); glass = makeGlass();
    winterSky = canvasTex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8fb0d8"); gr.addColorStop(.6, "#cfdcec"); gr.addColorStop(1, "#eef2f8"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  });
  function reset() { glass.root.scale.setScalar(1); spi.root.rotation.set(0, 0, 0); spi.root.position.set(0, 0, 0); spi.noCheck = false; rudi.root.visible = false; rudi.noCheck = false; glass.root.visible = false; glass.root.rotation.set(0, 0, 0); glass.card.visible = true; glass.label.visible = false; }
  function inHall(t, mins) { begin("studio"); K3.studio.visible = false; hall.root.visible = true; K3.hemi.intensity = .85; K3.scene.background = winterSky; K3.scene.fog = new T.Fog(0xe6edf6, 16, 40); reset();
    const m = mins ?? 5; clockM.rotation.z = -m / 60 * 2 * PI * 12; clockH.rotation.z = -(4 + m / 60) / 12 * 2 * PI; }
  function hand(i) { rudi.root.updateMatrixWorld(true); return rudi.arms[i].localToWorld(V(0, -.62, 0)); }
  // Glas in Rudis Hand (Rudi schaut nach +x): Glas steht neben der Hand auf der Karte, Spinne drin
  function glassInHand(t, o) { o = o || {}; const hp = hand(1); glass.root.visible = true; glass.root.position.set(hp.x + .2, hp.y - .26, hp.z); glass.root.rotation.set(0, 0, o.tilt || 0); glass.root.scale.setScalar(1.25);
    if (!o.empty) { spi.root.visible = true; spi.noCheck = true; spi.root.position.set(hp.x + .2, hp.y - .25, hp.z); spi.root.rotation.set(0, o.yaw ?? -1, 0); poseSpider(spi, t, Object.assign({ sc: .62 }, o.sp)); } }
  // Schneeflocken (2D), mx = Windrichtung
  function flakes(t, a, n, mx) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#ffffff";
    for (let i = 0; i < n; i++) { const sd = i * 97.13, sp = 90 + (i % 7) * 25, x = ((sd * 7.3 + t * (mx || -60) + Math.sin(t * 1.3 + i) * 30) % W + W) % W, y = ((sd * 13.7 + t * sp) % H + H) % H, r = 4 + (i % 4) * 3;
      g.globalAlpha = a * (.55 + (i % 3) * .15); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 58px "Montserrat"'; const w = g.measureText(s).width + 70, h = 110; g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function countdown(x, y, secs, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = "#1d2250"; g.strokeStyle = "#e5484d"; g.lineWidth = 8;
    g.beginPath(); g.roundRect(x - 170, y - 62, 340, 124, 22); g.fill(); g.stroke(); g.fillStyle = "#ff5a5f"; g.font = '900 84px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle";
    const m = Math.floor(secs / 60), s = Math.floor(secs % 60); g.fillText(m + ":" + String(s).padStart(2, "0"), x, y + 6); g.restore();
    txt("TILL GRANDMA", x, y + 100, 40, "#ffffff", { stroke: 10, a }); }
  // EXPECTED / ACTUALLY-Karte (Finte)
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)); if (k <= 0) return; const w = 760, h = 330; x = clamp(x, w / 2 + 24, W - 190 - w / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 54px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("Most of them", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Most of them").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 60px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Under 1 in 20", -w / 2 + 40, h / 4 + 28); g.restore(); }

  // ---------- Shots ----------
  // 0 Hook: Glas knallt über die Spinne auf dem Flurboden, Kamera rast heran, Schnee weht durch die offene Tür
  function slamShot(t, lt, o) { o = o || {}; inHall(t, 5); const q = clamp(lt / .28, 0, 1), land = q >= 1;
    const sx = 1.35, sz = -.85; spi.root.visible = true; spi.noCheck = true; spi.root.position.set(sx, 0, sz); spi.root.rotation.set(0, -1.25, 0);
    poseSpider(spi, t, { sc: 1.3, panic: land ? .35 : 1, wide: true, hat: o.hat, lookAt: K3.camera.position });
    glass.root.visible = true; glass.card.visible = false; glass.root.position.set(sx, lerp(.75, 0, q * q), sz); glass.root.rotation.set(0, 0, land ? Math.sin(lt * 40) * .02 * Math.max(0, 1 - (lt - .28) * 3) : lerp(.25, 0, q));
    glass.label.visible = !!o.label; glass.root.scale.setScalar(2.0);
    frameOn([FR(sx - .42, 0, sz - .42, sx + .42, .55, sz + .42)], { az: lerp(o.az0 ?? -.55, .12, sm(clamp(lt / 1.1, 0, 1))), el: lerp(.38, .2, sm(clamp(lt / 1.1, 0, 1))), fill: lerp(.62, .9, sm(clamp(lt / 1.0, 0, 1))), dy: .02, t }); draw();
    glass.root.scale.setScalar(1); }
  KZ.shot("sHook", (lt, d, t) => { slamShot(t, lt); flakes(t, .8, 26, -260); stamp("GOTCHA!", W * .42, H * .64, (lt + .12) / .2, "#e5484d", -.08); });
  // 1 Wetterbericht: Rudi marschiert mit Glas und Karte zur Tür, Wanduhr, Countdown 5:00 bis Oma
  KZ.shot("sForecast", (lt, d, t) => { inHall(t, 5 - lt / d * .1); const ph = lt / d, k = sm(ph);
    place(rudi, lerp(-.3, .5, k), -1.0, 0); poseRudi(rudi, t, { arms: [.2, 1.45], spread: .05, walk: .8, mouth: "smile", nod: .04 });
    glassInHand(t, { sp: { walk: .6, wide: true, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) } });
    frameOn([rudi, FR(-.4, 0, -1.3, 1.1, 2.3, -.7)], { az: lerp(.55, .4, k), el: .1, fill: lerp(.8, .86, k), dy: -.05, t }); draw();
    flakes(t, .35, 12, -200);
    stamp("-5°C", W * .26, H * .19, (lt - .05) / .25, "#7fc8ff", -.08);
    countdown(W * .6, H * .19, 300 - lt * 6, clamp((lt - .5) / .25, 0, 1)); });
  // 2 Dialog an der Tür: "GO HOME!" – "THIS IS HOME!" (Spinne kneift die Augen zusammen, Rudi reißt die Augen auf)
  KZ.shot("sDoor", (lt, d, t) => { inHall(t, 4.8); const ph = lt / d, k = sm(ph);
    place(rudi, DX - 1.05, (DZ0 + DZ1) / 2 + .1, 0); const ans = ph > .45;
    poseRudi(rudi, t, { arms: [.15, 1.55 + Math.sin(t * 3) * .05], spread: .05, mouth: ans ? "o" : "smile", wide: ans, nod: ans ? -.12 : .06 });
    glassInHand(t, { yaw: -.95, sp: { squint: ans, panic: ans ? 0 : .1, lookAt: ans ? rudi.head.getWorldPosition(V(0, 0, 0)) : V(DX + 3, .5, -1) } });
    frameOn([rudi, FR(DX - 1.3, 0, DZ0, DX + .2, 2.2, DZ1)], { az: lerp(.75, .6, k), el: .08, fill: lerp(.86, .92, k), dy: -.05, t }); draw();
    flakes(t, .5, 18, -300);
    rudi.head.updateMatrixWorld(true); const [rx, ry] = scr(rudi.head.localToWorld(V(.1, .35, 0))), [gx, gy] = scr(spi.root.position.clone().add(V(0, .15, 0)));
    bubble(clamp(rx - 60, 230, 680), Math.max(ry - 170, 420), "GO HOME!", clamp((lt - .05) / .25, 0, 1) * (ans ? .6 : 1), rx, ry - 40);
    bubble(clamp(gx + 20, 300, 690), clamp(gy + 230, 900, 1300), "THIS IS HOME!", ans ? clamp((ph - .45) * d / .25, 0, 1) : 0, gx, gy + 40, "#e5484d"); });
  // 3 Rate-Frage: Spinne groß im Glas vor der offenen Tür, Seitenblick in die Kamera, Kacheln
  KZ.shot("sQuiz", (lt, d, t) => { inHall(t, 4.6); const ph = lt / d, k = sm(ph);
    place(rudi, DX - 1.7, (DZ0 + DZ1) / 2 + .1, 0); poseRudi(rudi, t, { arms: [.15, 1.55], spread: .05, mouth: "smile" });
    glassInHand(t, { yaw: -1.15, sp: { lookAt: K3.camera.position, squint: ph > .6, sc: .7 } }); rudi.noCheck = true;
    frameOn([glass.root], { az: lerp(.45, .3, k), el: .16, fill: lerp(.6, .66, k), dy: -.12, t }); draw();
    flakes(t, .4, 14, -220);
    txt("EVER LIVED", W * .42, H * .13, 68, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) }); txt("OUTSIDE?", W * .42, H * .18, 68, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .63, QUIZ(), clamp((lt - .2) / .6, 0, 1), {}); });
  // 4 Finte: Rudi ist sicher (A), kippt die Spinne in den Schnee
  KZ.shot("sSnow", (lt, d, t) => { inHall(t, 4.4); const ph = lt / d, k = sm(ph);
    place(rudi, DX - .7, (DZ0 + DZ1) / 2, 0); poseRudi(rudi, t, { arms: [.15, 1.55 + sm(clamp((ph - .35) / .2, 0, 1)) * .25], spread: .05, mouth: "smile", nod: .08 });
    const tip = sm(clamp((ph - .35) / .2, 0, 1)), fall = clamp((ph - .45) / .3, 0, 1);
    glassInHand(t, { empty: true, tilt: -tip * 1.9 }); glass.card.visible = tip < .3;
    const hp = hand(1), x0 = hp.x + .25, y0 = hp.y - .1, x1 = DX + .9, z = hp.z;
    spi.root.visible = true; spi.noCheck = fall < 1; spi.root.position.set(lerp(x0, x1, fall), fall < 1 ? lerp(y0, 0, fall * fall) + Math.sin(fall * PI) * .3 : 0, z);
    spi.root.rotation.set(0, -1.0, fall < 1 ? -fall * 4 : 0);
    poseSpider(spi, t, { sc: fall >= 1 ? .9 : .5, panic: fall > 0 && fall < 1 ? 1 : 0, shiver: fall >= 1, snow: fall >= 1, wide: fall > 0, lookAt: K3.camera.position });
    frameOn([rudi, FR(DX - .3, 0, z - .4, DX + 1.3, .6, z + .4)], { az: lerp(.95, .8, k), el: .14, fill: lerp(.7, .74, k), dy: -.1, t }); draw();
    flakes(t, .8, 30, -120);
    if (ph < .45) stamp("IT'S A!", W * .42, H * .19, (lt - .05) / .25, "#2f6fd0", -.06); else stamp("BRRR!", W * .42, H * .19, (ph - .75) * d / .25, "#7fc8ff", .06); });
  // 5 Rehook: Kamera fährt aufs Ahnenporträt (Römer-Spinne mit Toga und Lorbeer), draußen zittert die Spinne
  KZ.shot("sRome", (lt, d, t) => { inHall(t, 4.2); const ph = lt / d, k = sm(ph);
    const P = FR(-1.95, 1.0, BZ, -1.05, 2.1, BZ + .1);
    if (ph < .32) { // kurz: Spinne zittert im Schnee, Seitenblick in die Kamera
      spi.root.visible = true; spi.root.position.set(DX + .9, 0, (DZ0 + DZ1) / 2); spi.root.rotation.set(0, -1.2, 0); poseSpider(spi, t, { sc: .9, shiver: true, snow: true, wide: true, lookAt: K3.camera.position });
      frameOn([spi], { az: lerp(.45, .35, ph / .32), el: .2, fill: .86, dy: .05, t }); draw(); flakes(t, .9, 34, -100); stamp("SHIVERING?", W * .42, H * .19, (lt - .05) / .25, "#7fc8ff", -.05); return; }
    const q = sm((ph - .32) / .68); frameOn([P], { az: lerp(.35, 0, q), el: lerp(.05, 0, q), fill: lerp(.6, .82, q), dy: -.02, t }); draw();
    stamp("SINCE ANCIENT ROME!", W * .42, H * .2, (ph - .45) * d / .3, "#ffd23f", -.05); });
  // 6 Auflösung: Kacheln B mit Haken, dann EXPECTED/ACTUALLY-Karte, Rudi entsetzt an der Tür
  KZ.shot("sReveal", (lt, d, t) => { inHall(t, 4); const ph = lt / d, k = sm(ph);
    place(rudi, DX - .7, (DZ0 + DZ1) / 2, 0); poseRudi(rudi, t, { arms: [2.6, 2.6], spread: .25, mouth: "o", wide: true, nod: -.1 });
    spi.root.visible = true; spi.root.position.set(DX + .9, 0, (DZ0 + DZ1) / 2); spi.root.rotation.set(0, -1.0, 0); poseSpider(spi, t, { sc: 1.25, shiver: true, snow: true, squint: ph > .5, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    frameOn([rudi, spi], { az: lerp(.6, .5, k), el: .14, fill: .8, dy: -.45, t }); draw();
    flakes(t, .6, 22, -120);
    if (ph < .32) quizTiles(W * .42, H * .64, QUIZ(), 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 1 });
    else fintCard(W * .42, H * .56, (ph - .32) * d / .45);
    if (ph > .6) stamp("HOMEBODY!", W * .42, H * .19, (ph - .6) * d / .25, "#36b37e", -.06); });
  // 7 Callback-Loop: gleiche Glas-Knall-Einstellung wie Bild 1, aber Spinne trägt Rudis Bommelmütze, Glas mit GARAGE-Schild
  KZ.shot("sLoop", (lt, d, t) => { const ph = lt / d; slamShot(t, lt, { hat: true, label: ph > .25, az0: -.35 }); flakes(t, .5, 18, -260);
    if (ph > .25) stamp("GARAGE: YES!", W * .42, H * .19, (ph - .25) * d / .25, "#36b37e", -.06);
    if (ph > .55) stamp("SNOW: NO!", W * .42, H * .64, (ph - .55) * d / .25, "#e5484d", .06); });

  window.__spiderOutside = true;
})();
