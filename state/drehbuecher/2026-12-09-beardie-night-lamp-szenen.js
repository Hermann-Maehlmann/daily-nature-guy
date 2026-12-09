// 3D-Szene "Your Bearded Dragon's Night Lamp Ruins His Sleep" (9.12.2026), nur Englisch.
// Bartagame "Spike" (Pogona vitticeps): flacher breiter Körper, dreieckiger Kopf, Stachelbart unter dem Kinn (wird bei Stress schwarz),
// Stachelreihen an Körperseiten und Hinterkopf, 4 gespreizte Beine mit Zehen, langer spitzer Schwanz, Scheitelauge (Parietalauge) auf dem Kopf.
// Wohnzimmer bei Nacht: Kommode mit Terrarium (Sand, Sonnenstein, Kaktus, Gitterdeckel, Wärmelampe, Keramikstrahler).
// Quellen: RSPCA (alle Lampen nachts aus, 12 h an / 12 h aus, nachts nicht unter 20–22 °C, sonst Keramikstrahler ohne Licht),
// VCA Animal Hospitals, Hepper vet-reviewed (Bartagamen sehen rotes Licht, es stört den Schlaf), Parietalauge nimmt Licht wahr.
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = ["Red is invisible", "He sees it"];
  let redB, spike, rudi, room, cab, viv, bulbM, bulbL, cheM, keyI, keyC, hemiI, dial;
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

  // ---------- Bartagame ----------
  function makeDragon() {
    const bM = M(0xe8a65a, { roughness: .8 }), dM = M(0xc4803f, { roughness: .8 }), belly = M(0xf6dca8, { roughness: .8 }), spM = M(0xd99a52, { roughness: .75 });
    const beardM = new T.MeshStandardMaterial({ color: new T.Color(0xb27a45).convertSRGBToLinear(), roughness: .8 }), mouthM = M(0x5a2a20, { roughness: .6 });
    const cone = new T.ConeGeometry(1, 1, 10);
    const spikeAt = (par, mat, x, y, z, s, rx, rz) => { const c = mesh(cone, mat, x, y, z, s * .45, s, s * .45); c.rotation.set(rx || 0, 0, rz || 0); par.add(c); return c; };
    const root = new T.Group(), body = new T.Group(); root.add(body);
    // Rumpf: breit und flach
    body.add(sph(bM, 0, .15, 0, .3, .1, .2)); body.add(sph(belly, .02, .1, 0, .27, .06, .17));
    for (let i = 0; i < 4; i++) body.add(sph(dM, .18 - i * .12, .235, 0, .05, .02, .12)); // dunkle Querbänder auf dem Rücken
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) spikeAt(body, spM, .22 - i * .075, .15, s * (.19 - Math.abs(i - 3) * .006), .045, s * 1.45, 0); // Seitenstacheln
    for (let i = 0; i < 6; i++) spikeAt(body, spM, .2 - i * .08, .245, 0, .025, 0, 0); // Rückenreihe
    // Schwanz (Segmente, schwingt)
    const tail = new T.Group(); tail.position.set(-.27, .13, 0); body.add(tail);
    const t1 = mesh(new T.CylinderGeometry(.075, .045, .32, 16), bM, 0, 0, 0); t1.rotation.z = PI / 2; t1.position.x = -.15; tail.add(t1);
    const tail2 = new T.Group(); tail2.position.x = -.3; tail.add(tail2);
    const t2 = mesh(new T.CylinderGeometry(.045, .006, .48, 16), bM, 0, 0, 0); t2.rotation.z = PI / 2; t2.position.x = -.23; tail2.add(t2);
    for (let i = 0; i < 4; i++) { const r = .075 - i * .008; const rg = mesh(new T.TorusGeometry(r, .012, 6, 20), dM, -.06 - i * .07, 0, 0); rg.rotation.y = PI / 2; tail.add(rg); }
    // Hals + Kopf
    const head = new T.Group(); head.position.set(.3, .2, 0); body.add(head);
    head.add(sph(bM, -.04, -.01, 0, .12, .085, .13)); // Hinterkopf breit
    head.add(sph(bM, .08, -.02, 0, .12, .07, .1)); // Schnauze
    head.add(sph(bM, .17, -.03, 0, .06, .05, .065));
    head.add(sph(belly, .1, -.065, 0, .12, .025, .085)); // Unterkiefer hell
    const mouth = mesh(new T.TorusGeometry(.1, .008, 6, 24, PI * .7), mouthM, .08, -.05, 0); mouth.rotation.set(PI / 2, 0, -PI * .35 + PI); head.add(mouth);
    const jaw = new T.Group(); jaw.position.set(.02, -.06, 0); head.add(jaw); jaw.add(sph(belly, .1, -.01, 0, .11, .02, .08));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) spikeAt(head, spM, -.1 + i * .04, -.0 + i * .012, s * (.12 - i * .01), .045, s * 1.2, -.3); // Kopfstacheln hinten
    // Bart: Stachelkranz unter dem Kinn, spreizt sich (puff) und wird schwarz (black)
    const beard = new T.Group(); beard.position.set(-.08, -.075, 0); head.add(beard);
    beard.add(sph(beardM, .0, 0, 0, .07, .03, .1));
    const beardSp = []; for (let i = 0; i < 9; i++) { const a = -PI * .9 + i * PI * .9 / 4; const c = spikeAt(beard, beardM, .0 + Math.cos(i * .7) * .02, -.02, Math.cos(a) * .09, .04, 0, 0); c.userData.a = a; beardSp.push(c); }
    // Scheitelauge
    const pM = new T.MeshStandardMaterial({ color: new T.Color(0x9fb4c8).convertSRGBToLinear(), emissive: new T.Color(0x9fdcff), emissiveIntensity: 0, roughness: .2 });
    const parietal = sph(pM, -.02, .078, 0, .02, .01, .02); head.add(parietal);
    // Augen seitlich
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.05, .025, s * .095); e.rotation.y = -s * 1.0; head.add(e);
      const ey = K3.eye(.034, { pupil: M(0x1a120c, { roughness: .1 }), white: M(0xf2e3b0, { roughness: .15 }) }); e.add(ey); e.userData.ey = ey;
      const brow = sph(dM, -.005, .042, 0, .03, .008, .026); e.add(brow); eyes.push(e); }
    // Beine, gespreizt
    const legs = []; for (const [x, s] of [[.17, -1], [.17, 1], [-.17, -1], [-.17, 1]]) { const lg = new T.Group(); lg.position.set(x, .13, s * .15); body.add(lg);
      const up = limb(.034, .12, bM); up.rotation.x = -s * 1.2; lg.add(up);
      const low = new T.Group(); low.position.set(0, -.12, 0); low.rotation.x = s * 1.2; up.add(low);
      const lo = limb(.028, .075, bM); low.add(lo);
      for (let k = 0; k < 4; k++) { const toe = sph(dM, .035, -.08, (k - 1.5) * .02, .04, .009, .009); toe.rotation.y = (k - 1.5) * .35; low.add(toe); }
      lg.userData.s = s; legs.push(lg); }
    return { root, body, head, tail, tail2, beard, beardSp, beardM, eyes, legs, jaw, parietal, pM };
  }
  const BC0 = new T.Color(0xb27a45).convertSRGBToLinear(), BC1 = new T.Color(0x1f1712).convertSRGBToLinear();
  // o: {lid, puff, black, headUp, mouth, lookAt, sc, wave, jolt, third}
  function poseDragon(D, t, o) {
    o = o || {}; const jl = o.jolt ? Math.max(0, Math.sin(t * 14)) * .02 * o.jolt : 0;
    D.head.rotation.set(Math.sin(t * 1.3) * .04, Math.sin(t * .9) * .08, (o.headUp || 0) + Math.sin(t * 1.7) * .03);
    D.body.position.y = Math.sin(t * 2.4) * .004 + jl; D.body.scale.set(1, 1 + Math.sin(t * 2.4) * .02, 1);
    const pf = o.puff || 0; D.beard.scale.set(1 + pf * .3, 1 + pf * .6, 1 + pf * .5);
    D.beardSp.forEach((c) => { const a = c.userData.a; c.rotation.set(-Math.cos(a) * (1.3 + pf * .5) - PI / 2 * 0, 0, PI + .3); c.rotation.x = Math.cos(a) * (.6 + pf * .9); });
    D.beardM.color.copy(BC0).lerp(BC1, clamp(o.black || 0, 0, 1));
    D.jaw.rotation.z = -(o.mouth || 0) * .35;
    const cu = o.curl || 0; D.tail.scale.setScalar(1 - cu * .35); D.tail.rotation.y = -cu * .7 + Math.sin(t * 1.1) * .1; D.tail2.rotation.y = -cu * .6 + Math.sin(t * 1.1 - .8) * .2;
    D.legs.forEach((l, i) => { l.rotation.z = (o.wave && i === 0) ? -1.2 - Math.sin(t * 5) * .4 : 0; l.rotation.x = (o.wave && i === 0) ? -.6 : 0; });
    const lid = o.lid ?? (Math.sin(t * 1.4 + 2) > .985 ? .85 : 0);
    D.eyes.forEach((e) => e.scale.set(1, Math.max(.12, 1 - lid) * (o.wide ? 1.15 : 1), 1));
    D.pM.emissiveIntensity = o.third || 0;
    D.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { D.root.updateMatrixWorld(true); K3.aimEyes(D.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .5); }
  }

  // ---------- Wohnzimmer bei Nacht ----------
  const TY = .72, CZ = -.55, VW = 1.8, VD = .8, VH = .85, RX = -.38; // Kommodenhöhe, Terrarium, Sonnenstein-x
  const LAMP = V(RX, TY + VH + .16, CZ), CHE = V(.5, TY + VH + .14, CZ);
  function makeRoom() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const wood = canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#8a5a3c" : "#7a4e33"; c.fillRect(0, i * 32, w, 32); } c.strokeStyle = "rgba(0,0,0,.2)"; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } });
    wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(8, 8);
    const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ map: wood, roughness: .8 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; r.add(floor);
    const wallTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#3b4d8f"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.06)"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 14, h); });
    wallTex.wrapS = T.RepeatWrapping; wallTex.repeat.set(12, 1);
    r.add(mesh(BOX, new T.MeshStandardMaterial({ map: wallTex, roughness: .9 }), 0, 2.5, -1.3, 30, 5, .2));
    // Fenster mit Mond (links hinten)
    const wx = -1.9, wy = 2.0; r.add(mesh(BOX, M(0xe9e4da, { roughness: .5 }), wx, wy, -1.18, 1.1, 1.2, .06));
    const sky = canvasTex(200, 220, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0b1033"); gr.addColorStop(1, "#22306b"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = "#fff6c8"; c.beginPath(); c.arc(w * .62, h * .3, 30, 0, 7); c.fill(); c.fillStyle = "#0f1640"; c.beginPath(); c.arc(w * .62 + 14, h * .3 - 8, 26, 0, 7); c.fill();
      c.fillStyle = "#ffffff"; for (let i = 0; i < 18; i++) c.fillRect((i * 53) % w, (i * 37) % (h * .8), 3, 3); });
    const pane = new T.Mesh(new T.PlaneGeometry(.95, 1.05), new T.MeshBasicMaterial({ map: sky })); pane.position.set(wx, wy, -1.14); r.add(pane);
    r.add(mesh(BOX, M(0xe9e4da), wx, wy, -1.13, .04, 1.05, .03)); r.add(mesh(BOX, M(0xe9e4da), wx, wy, -1.13, .95, .04, .03));
    // Bild an der Wand + Stehlampe rechts (aus)
    r.add(mesh(BOX, M(0xffc928, { roughness: .5 }), 1.75, 2.0, -1.18, .7, .5, .04)); r.add(mesh(BOX, M(0x36b37e, { roughness: .8 }), 1.75, 2.0, -1.15, .58, .38, .02));
    return r;
  }
  function makeCabinet() { const root = new T.Group(); const cm = M(0xf2efe6, { roughness: .6 });
    root.add(mesh(BOX, cm, 0, TY / 2, CZ, VW + .5, TY, VD + .15));
    for (const y of [TY * .3, TY * .72]) { root.add(mesh(BOX, M(0xe2ddd0, { roughness: .6 }), 0, y, CZ + VD / 2 + .08, VW + .35, TY * .34, .02)); root.add(sph(M(0xffc928, { metalness: .6, roughness: .3 }), 0, y, CZ + VD / 2 + .1, .03)); }
    // Dimmer-Drehknopf rechts auf der Kommode
    const d = new T.Group(); d.position.set(VW / 2 + .2, TY, CZ + .28); root.add(d); d.add(mesh(BOX, M(0x2a2d3a, { roughness: .5 }), 0, .07, 0, .22, .14, .18));
    const knob = new T.Group(); knob.position.set(0, .16, 0); d.add(knob); knob.add(mesh(new T.CylinderGeometry(.075, .075, .05, 20), M(0xe5484d, { roughness: .4 }), 0, 0, 0)); knob.add(mesh(BOX, M(0xffffff), .03, .025, 0, .04, .01, .012));
    dial = knob; return { root }; }
  function makeViv() { const root = new T.Group(); const fr = M(0x2a2420, { roughness: .6 }), x0 = -VW / 2, y0 = TY, z0 = CZ - VD / 2;
    root.add(mesh(BOX, fr, 0, y0 + .03, CZ, VW, .06, VD)); // Boden
    root.add(mesh(BOX, M(0xe9c98a, { roughness: 1 }), 0, y0 + .07, CZ, VW - .04, .03, VD - .04)); // Sand
    root.add(mesh(BOX, M(0x6a7ab0, { roughness: .9 }), 0, y0 + VH / 2, z0 + .02, VW - .02, VH, .03)); // Rückwand (Steinoptik)
    for (let i = 0; i < 9; i++) root.add(sph(M(0x7d8cc0, { roughness: .9 }), x0 + .15 + i * .2, y0 + .2 + (i % 3) * .22, z0 + .04, .1, .07, .02));
    for (const [x, z] of [[x0, z0], [-x0, z0], [x0, -z0 + 2 * CZ], [-x0, -z0 + 2 * CZ]]) root.add(mesh(BOX, fr, x, y0 + VH / 2, z, .04, VH, .04));
    for (const z of [z0, CZ + VD / 2]) root.add(mesh(BOX, fr, 0, y0 + VH, z, VW, .04, .04));
    for (const x of [x0, -x0]) { root.add(mesh(BOX, fr, x, y0 + VH, CZ, .04, .04, VD)); root.add(mesh(BOX, new T.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: .1, roughness: .05, depthWrite: false }), x, y0 + VH / 2, CZ, .01, VH, VD)); }
    const glass = mesh(BOX, new T.MeshStandardMaterial({ color: 0xdff1ff, transparent: true, opacity: .08, roughness: .05, depthWrite: false }), 0, y0 + VH / 2, CZ + VD / 2, VW, VH, .005); glass.castShadow = false; root.add(glass);
    // Gitterdeckel
    const lid = mesh(new T.PlaneGeometry(VW, VD, 1, 1), M(0xbfc6cf, { metalness: .6, roughness: .4, wireframe: true }), 0, y0 + VH, CZ); lid.rotation.x = -PI / 2; lid.castShadow = false; root.add(lid);
    // Sonnenstein + Kaktus + Höhle
    const rock = sph(M(0x9a8f86, { roughness: .9 }), RX, y0 + .1, CZ, .36, .1, .28); root.add(rock);
    const cac = new T.Group(); cac.position.set(.62, y0 + .08, CZ - .15); root.add(cac); const cg = M(0x3fa35a, { roughness: .8 });
    cac.add(sph(cg, 0, .2, 0, .08, .22, .08)); cac.add(sph(cg, .1, .22, 0, .04, .09, .04)); cac.add(sph(M(0xff6b8a), 0, .43, 0, .03));
    { const cave = mesh(new T.SphereGeometry(.2, 24, 12, 0, PI), M(0xb5643c, { roughness: .9 }), .35, y0 + .08, CZ - .2, 1, .7, 1); cave.rotation.x = -PI / 2; root.add(cave); }
    // Wärmelampe (Schirm + Birne) über dem Sonnenstein
    const lamp = new T.Group(); lamp.position.copy(LAMP); root.add(lamp);
    const shade = mesh(new T.SphereGeometry(.16, 28, 12, 0, 2 * PI, 0, PI / 2), M(0x2e3138, { metalness: .5, roughness: .4 }), 0, 0, 0, 1, .9, 1); shade.material.side = T.DoubleSide; lamp.add(shade);
    bulbM = new T.MeshStandardMaterial({ color: 0xfff2c0, emissive: new T.Color(0xffe08a), emissiveIntensity: 2, roughness: .3 }); const bulb = new T.Mesh(SPHg, bulbM); bulb.scale.setScalar(.075); bulb.position.y = -.02; lamp.add(bulb);
    bulbL = new T.PointLight(0xffd27a, 2.2, 3.5, 2); bulbL.position.set(0, -.12, 0); lamp.add(bulbL);
    // Keramikstrahler (rechts, leuchtet nicht)
    const che = new T.Group(); che.position.copy(CHE); root.add(che);
    const cage = mesh(new T.SphereGeometry(.12, 14, 8, 0, 2 * PI, PI / 2, PI / 2), M(0xc5ced8, { metalness: .7, roughness: .3, wireframe: true }), 0, 0, 0, 1, 1.1, 1); cage.castShadow = false; che.add(cage);
    che.add(mesh(new T.CylinderGeometry(.02, .02, .05, 12), M(0x8a8f99, { metalness: .6, roughness: .3 }), 0, .02, 0));
    cheM = new T.MeshStandardMaterial({ color: 0xf1ece2, emissive: new T.Color(0x7a1a00), emissiveIntensity: 0, roughness: .85 });
    const cb = mesh(new T.CylinderGeometry(.05, .065, .1, 24), cheM, 0, -.06, 0); che.add(cb);
    for (let i = 0; i < 3; i++) { const rb = mesh(new T.TorusGeometry(.058 + i * .004, .007, 6, 24), cheM, 0, -.03 - i * .025, 0); rb.rotation.x = PI / 2; che.add(rb); }
    return { root, lamp, che };
  }
  const SPHg = new T.SphereGeometry(1, 24, 16);

  K3.onBuild(() => {
    rudi = K3.rudi; spike = actor(makeDragon(), "Spike"); cab = actor(makeCabinet(), "Kommode"); viv = actor(makeViv(), "Terrarium");
    cab.noCheck = true; viv.noCheck = true; cab.noBlob = true; viv.noBlob = true;
    redB = new T.Mesh(SPHg, new T.MeshStandardMaterial({ color: 0xff5040, emissive: new T.Color(0xff2a1a), emissiveIntensity: 1.6, roughness: .3 })); redB.scale.set(.09, .11, .09); redB.visible = false; K3.scene.add(redB);
    room = makeRoom(); keyI = K3.key.intensity; keyC = K3.key.color.clone(); hemiI = K3.hemi.intensity;
  });
  function lampSet(on, col) { bulbM.emissiveIntensity = on * 2.2; bulbM.emissive.set(col || 0xffe08a); bulbM.color.set(on > .1 ? (col === 0xff2a1a ? 0xff6050 : 0xfff2c0) : 0x8a8478); bulbL.intensity = on * 2.4; bulbL.color.set(col === 0xff2a1a ? 0xff3020 : 0xffd27a); }
  function reset() { spike.root.rotation.set(0, 0, 0); spike.root.position.set(0, 0, 0); spike.root.scale.setScalar(1); spike.noCheck = false; spike.noBlob = false;
    rudi.root.visible = false; rudi.noCheck = false; redB.visible = false; K3.key.intensity = keyI; K3.key.color.copy(keyC); K3.hemi.intensity = hemiI; lampSet(0); cheM.emissiveIntensity = 0; }
  function night(dim) { begin("yard"); K3.yard.visible = false; room.visible = true; reset(); dim = dim ?? 1;
    K3.hemi.intensity = lerp(hemiI, .42, dim); K3.key.intensity = lerp(keyI, keyI * .45, dim); K3.key.color.set(0xaabbff);
    const bg = 0x1a2250; K3.scene.background = new T.Color(bg).convertSRGBToLinear(); K3.scene.fog = new T.Fog(bg, 14, 40);
    place(cab, 0, 0, 0); place(viv, 0, 0, 0); }
  function studio() { begin("studio"); room.visible = false; reset(); K3.studio.children.forEach((c) => { if (c.material && c.material.emissive && c.scale.x < .1) c.visible = false; }); }
  function onRock(t, o, ry, dx) { spike.root.visible = true; spike.root.position.set(RX + .12 + (dx || 0), TY + .17, CZ + .1); spike.root.rotation.set(0, ry ?? -.55, 0); poseDragon(spike, t, Object.assign({ sc: 1.2, curl: 1 }, o)); spike.noBlob = true; spike.noCheck = true; }
  const headFR = () => FR(RX - .1, TY + .14, CZ - .15, RX + .45, TY + .48, CZ + .25);
  const lampFR = () => FR(LAMP.x - .17, LAMP.y - .1, LAMP.z - .17, LAMP.x + .17, LAMP.y + .02, LAMP.z + .17);
  const vivFR = () => FR(-VW / 2, TY, CZ - VD / 2, VW / 2, TY + VH + .2, CZ + VD / 2);
  const rudiUp = (x) => FR(x - .3, TY + .1, -.5, x + .3, 2.35, .1);
  function headScr() { spike.head.updateMatrixWorld(true); return scr(spike.head.localToWorld(V(.12, .04, 0))); }
  function lampScr() { return scr(LAMP.clone().add(V(0, -.04, 0))); }

  // ---------- 2D-Overlays ----------
  function glare(x, y, r, a, col) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter"; const fl = 1 + Math.sin(KZ.t * 11) * .05; col = col || "255,220,140";
    const gr = g.createRadialGradient(x, y, 0, x, y, r * fl); gr.addColorStop(0, `rgba(${col},${.9 * a})`); gr.addColorStop(.3, `rgba(${col},${.35 * a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * fl, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) { const an = PI * .15 + i * PI * .7 / 8 + Math.sin(KZ.t * 2 + i) * .02; if (Math.abs(Math.cos(an)) < .3) continue; g.strokeStyle = `rgba(${col},${.22 * a})`; g.lineWidth = 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * r * 2.2, y + Math.sin(an) * r * 2.2); g.stroke(); }
    g.restore(); }
  function tint(col, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 54px "Montserrat"'; const w = g.measureText(s).width + 70, h = 110; x = clamp(x, w / 2 + 30, W - 200 - w / 2); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  // Schlaflabor-Monitor: Kopf, EEG-Zacken, Schlafwert, Uhr
  function monitor(x, y, sleep, clock, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 560, h = 250; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(10,14,40,.9)"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 28); g.fill(); g.strokeStyle = "#36d6a0"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#36d6a0"; g.font = '900 30px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("● SLEEP LAB", -w / 2 + 28, -h / 2 + 38);
    g.fillStyle = "#ffffff"; g.textAlign = "right"; g.fillText(clock, w / 2 - 28, -h / 2 + 38);
    g.strokeStyle = "#ff6b6b"; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 60; i++) { const xx = -w / 2 + 30 + i * (w - 60) / 60, yy = -6 + Math.sin(i * 1.7 + KZ.t * 14) * 28 * (i % 3 ? 1 : 1.8); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 34px "Montserrat"'; g.textAlign = "left"; g.fillText("SLEEP", -w / 2 + 28, h / 2 - 42);
    g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.roundRect(-w / 2 + 160, h / 2 - 60, 250, 36, 18); g.fill(); g.fillStyle = "#e5484d"; g.beginPath(); g.roundRect(-w / 2 + 160, h / 2 - 60, Math.max(36, 250 * sleep), 36, 18); g.fill();
    g.fillStyle = "#ff6b6b"; g.font = '900 40px "Montserrat"'; g.textAlign = "right"; g.fillText(Math.round(sleep * 100) + "%", w / 2 - 28, h / 2 - 42); g.restore(); }
  // 24-h-Uhr: halb Licht (12 h), halb Dunkel (12 h)
  function dayClock(x, y, r, a, hand) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.arc(8, 10, r + 14, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(0, 0, r + 14, 0, 7); g.fill();
    g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -PI / 2, PI / 2, true); g.fill();
    g.fillStyle = "#1d2250"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -PI / 2, PI / 2); g.fill();
    g.font = '64px sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("☀️", -r * .5, -r * .25); g.fillText("🌙", r * .5, -r * .25);
    g.font = '900 46px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("12 h", -r * .5, r * .3); g.fillStyle = "#ffffff"; g.fillText("12 h", r * .5, r * .3);
    g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(hand - PI / 2) * r * .85, Math.sin(hand - PI / 2) * r * .85); g.stroke();
    g.fillStyle = "#e5484d"; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.restore(); }
  function ring(x, y, r, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1); g.strokeStyle = "#ffd23f"; g.lineWidth = 10; g.setLineDash([22, 14]); g.lineDashOffset = -KZ.t * 60;
    g.beginPath(); g.arc(x, y, r * (1 + Math.sin(KZ.t * 6) * .05), 0, 7); g.stroke(); g.restore(); }
  function beams(x, y, a, col) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) { const xx = x + (i - 2) * 90, q = (KZ.t * 1.5 + i * .2) % 1; const gr = g.createLinearGradient(xx, y - 600, x, y); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${.35 * a})`);
      g.strokeStyle = gr; g.lineWidth = 30; g.beginPath(); g.moveTo(xx * 1.0 + (i - 2) * 60, y - 600); g.lineTo(x, y); g.stroke();
      g.fillStyle = `rgba(${col},${.8 * a * (1 - q)})`; g.beginPath(); g.arc(lerp(xx + (i - 2) * 60, x, q), lerp(y - 600, y, q), 12, 0, 7); g.fill(); }
    g.restore(); }
  function heatWaves(x, y, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = `rgba(255,140,80,${.6 * a})`; g.lineWidth = 7; g.lineCap = "round";
    for (let i = 0; i < 3; i++) { g.beginPath(); for (let j = 0; j <= 12; j++) { const yy = y + 30 + j * 14, xx = x + (i - 1) * 50 + Math.sin(j * .8 - KZ.t * 6 + i) * 12; j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } g.restore(); }
  function zzz(x, y, a) { if (a <= 0) return; for (let i = 0; i < 3; i++) { const q = (KZ.t * .5 + i / 3) % 1; txt("z", x + q * 90 + i * 10, y - q * 160, 50 + i * 16, "#ffffff", { stroke: 10, a: a * Math.sin(q * PI) }); } }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .9; if (k <= 0) return; const w = 760, h = 330; x = clamp(x, w * .9 / 2 + 24, W - 190 - w * .9 / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 60px "Montserrat"'; g.fillText("Red is invisible", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Red is invisible").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 60px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("He sees it", -w / 2 + 40, h / 4 + 30); g.restore(); }

  // ---------- Shots ----------
  // 0 Hook + 7 Callback: Spike groß auf dem Sonnenstein, Lampe direkt über ihm
  function hookFrame(t, ph, calm) { night(1); lampSet(calm ? 0 : 1); if (calm) cheM.emissiveIntensity = .6;
    onRock(t, calm ? { lid: .62, headUp: -.06, lookAt: K3.camera.position } : { wide: true, lid: 0, puff: 1, black: 1, headUp: .22, jolt: 1, mouth: .5, lookAt: K3.camera.position }, -1.05);
    spike.head.updateMatrixWorld(true); const hp = spike.head.getWorldPosition(V(0, 0, 0));
    frameOn([FR(hp.x - .3, hp.y - .25, hp.z - .3, hp.x + .3, hp.y + .3, hp.z + .3)], { az: lerp(.5, .44, ph), el: .18, fill: lerp(.86, .93, sm(clamp(ph * 1.5, 0, 1))), dy: .17, t }); draw();
    const [lx, ly] = lampScr(); if (!calm) glare(lx, ly, 230, 1); else { const [hx, hy] = headScr(); zzz(hx + 40, hy - 80, 1); } }
  KZ.shot("dHook", (lt, d, t) => { hookFrame(t, lt / d, false); stamp("WIDE AWAKE!", W * .4, H * .36, (lt + .14) / .2, "#e5484d", -.07); });
  // 1 Opener Schlaflabor: Rudi dreht den Dimmer hoch, Monitor 2:00 AM, Schlafwert fällt, Pokal-Frist
  KZ.shot("dLab", (lt, d, t) => { const ph = lt / d, k = sm(ph); night(1); lampSet(lerp(.7, 1.2, clamp(ph * 1.5, 0, 1)));
    const rx = VW / 2 + .72; place(rudi, rx, -.05, -2.25); poseRudi(rudi, t, { arms: [.15, .75 + Math.sin(t * 7) * .06], spread: .12, mouth: "smile", nod: -.08, wide: true }); rudi.noCheck = true;
    dial.rotation.y = -ph * 2.5;
    onRock(t, { lid: .1, puff: .6, black: .6, wide: true, headUp: .15, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) }, -.35);
    frameOn([vivFR(), rudiUp(rx)], { az: lerp(.42, .32, k), el: .2, fill: lerp(.98, 1.04, k), dy: -.05, t }); draw();
    const [lx, ly] = lampScr(); glare(lx, ly, 170, clamp(ph * 1.5, .5, 1));
    monitor(W * .42, H * .2, lerp(.2, .03, k), "2:00 AM", clamp((lt - .05) / .3, 0, 1));
    stamp("SHOW 9 AM 🏆", W * .42, H * .6, (lt - .9) / .3, "#ffb020", -.05); });
  // 2 Dialog: Spike beschwert sich (Bart schwarz), Schnitt: Rudi hält eine rote Birne hoch, Lampe wird rot
  KZ.shot("dTalk", (lt, d, t) => { const ph = lt / d; night(1);
    if (ph < .38) { const k = ph / .38; lampSet(1);
      onRock(t, { wide: true, lid: 0, puff: 1, black: 1, mouth: .4 + Math.max(0, Math.sin(t * 12)) * .4, headUp: .12, lookAt: K3.camera.position }, -.75);
      frameOn([headFR()], { az: lerp(.6, .68, k), el: .12, fill: lerp(.7, .76, k), dy: .03, t }); draw();
      const [lx, ly] = lampScr(); glare(lx, ly, 200, 1); const [hx, hy] = headScr();
      bubble(W * .42, H * .22, "I CAN'T SLEEP!", clamp((lt - .05) / .3, 0, 1), hx, hy - 60, "#e5484d"); }
    else { const k = (ph - .38) / .62; lampSet(1, 0xff2a1a);
      const rx = VW / 2 + .72; place(rudi, rx, -.05, -2.25); poseRudi(rudi, t, { arms: [.15, 2.5], spread: .1, mouth: "smile", nod: .05 }); rudi.noCheck = true;
      rudi.root.updateMatrixWorld(true); redB.visible = true; redB.position.copy(rudi.arms[1].localToWorld(V(0, -.75, 0)));
      onRock(t, { wide: true, puff: .7, black: .8, headUp: .1, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) }, -.35);
      frameOn([vivFR(), rudiUp(rx)], { az: lerp(.4, .34, k), el: .2, fill: lerp(1.0, 1.06, k), dy: -.05, t }); draw();
      const [lx, ly] = lampScr(); glare(lx, ly, 190, 1, "255,60,40"); tint("#ff9a8a", .35);
      rudi.head.updateMatrixWorld(true); const [hx, hy] = scr(rudi.head.localToWorld(V(.1, .1, 0)));
      bubble(W * .42, H * .2, "FINE, RED BULB!", clamp((k * d * .62 - .05) / .3, 0, 1), hx, hy - 60, "#1d2250");
      stamp("NIGHT BULB", W * .4, H * .34, (k * d * .62 - .35) / .3, "#e5484d", .06); } });
  // 3 Rate-Frage: Studio, Spike groß in rotem Licht
  function bigSpike(t, k, o, f) { spike.root.visible = true; spike.root.position.set(0, 0, 0); spike.root.rotation.y = -1.15; poseDragon(spike, t, Object.assign({ sc: 2.4, lookAt: K3.camera.position }, o || {}));
    spike.head.updateMatrixWorld(true); const hp = spike.head.getWorldPosition(V(0, 0, 0)); f = f || {}; const r = f.r || .75;
    frameOn([FR(hp.x - r, 0, hp.z - r, hp.x + r, hp.y + r * .6, hp.z + r)], { az: lerp(.45, .3, k), el: .22, fill: f.fill || lerp(.9, .96, k), dy: f.dy ?? -.1, t }); draw(); }
  KZ.shot("dQuiz", (lt, d, t) => { studio(); const ph = lt / d; bigSpike(t, sm(ph), { wide: true, puff: .5, black: .5, headUp: .1 }, { dy: -.45 });
    tint("#ff8a7a", .45);
    txt("CAN HE SEE RED?", W * .42, H * .16, 64, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .53, QUIZ, clamp((lt - .2) / .7, 0, 1), {}); });
  // 4 Fakt: 24-h-Uhr 12 h Licht / 12 h Dunkel, Spike schläft darunter
  KZ.shot("dDark", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph); bigSpike(t, k, { lid: lerp(.2, .62, k), headUp: -.04 }, { dy: .25, fill: lerp(.86, .92, k) });
    dayClock(W * .42, H * .2, 170, clamp(lt / .35, 0, 1), PI + k * PI * .9);
    stamp("TOTAL DARK", W * .42, H * .34, (ph - .45) * d / .3, "#1d2250", -.06); });
  // 5 Rehook + stärkster Fakt: Augen fast zu, Scheitelauge oben auf dem Kopf leuchtet, Licht strahlt darauf
  KZ.shot("dEye", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph), on = clamp((ph - .3) * d / .4, 0, 1);
    spike.root.visible = true; spike.root.position.set(0, 0, 0); spike.root.rotation.y = -.9; poseDragon(spike, t, { sc: 3.2, lid: .6, third: on * 2.5, headUp: .05, lookAt: K3.camera.position });
    spike.head.updateMatrixWorld(true);
    frameOn([{ root: spike.head }], { az: lerp(.55, .45, k), el: lerp(.55, .7, k), fill: lerp(.62, .7, k), dy: -.05, t }); draw();
    const [px, py] = scr(spike.parietal.getWorldPosition(V(0, 0, 0)));
    if (ph < .35) txt("EYES SHUT?", W * .42, H * .17, 70, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) });
    beams(px, py, on, "255,230,150"); ring(px, py, 70, on);
    stamp("THIRD EYE!", W * .42, H * .2, (ph - .35) * d / .3, "#9d4edd", -.06); });
  // 6 Auflösung + Tipp: Karte EXPECTED/ACTUALLY, Schnitt: alle Lampen aus, Keramikstrahler wärmt, Spike entspannt
  KZ.shot("dReveal", (lt, d, t) => { const ph = lt / d;
    if (ph < .42) { studio(); const k = ph / .42; bigSpike(t, k, { wide: true, headUp: .1 }, { dy: -.2, fill: .9 });
      fintCard(W * .42, H * .19, clamp(lt / .5, 0, 1));
      quizTiles(W * .42, H * .57, QUIZ, 1, { reveal: clamp((lt - .3) / .3, 0, 1), correct: 1 }); }
    else { const k = (ph - .42) / .58; night(1); lampSet(0); K3.key.intensity = keyI * .25; K3.hemi.intensity = .3; cheM.emissiveIntensity = .5 + Math.sin(t * 3) * .1;
      onRock(t, { lid: lerp(.25, .55, k), puff: 0, black: 0, headUp: -.03, lookAt: K3.camera.position }, -.55);
      frameOn([vivFR()], { az: lerp(.3, .24, k), el: .18, fill: lerp(.92, 1.0, k), dy: 0, t }); draw();
      const [cx, cy] = scr(CHE.clone()); heatWaves(cx, cy, 1);
      txt("CERAMIC = NO LIGHT", W * .42, H * .2, 54, "#ffffff", { stroke: 10, a: clamp((k * d * .58 - .4) / .3, 0, 1) });
      stamp("LIGHTS OFF", W * .42, H * .3, (k * d * .58 - .05) / .3, "#36b37e", -.06); } });
  KZ.shot("dLoop", (lt, d, t) => { hookFrame(t, lt / d, true); stamp("ZZZ...", W * .44, H * .62, (lt - .1) / .3, "#36b37e", -.06); });
})();
