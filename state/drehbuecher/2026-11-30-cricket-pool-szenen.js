// 3D-Szene "Why Did This Cricket Just Jump Into The Pool?" (30.11.2026), nur Englisch.
// Waldgrille (Nemobius sylvestris, braun, kräftige Sprungbeine, lange Fühler, zwei Cerci) + Saitenwurm (Paragordius tricuspidatus, dunkelbraun, fadendünn, sehr lang).
// Rudis Pool am Abend (Sonnenuntergang), Rudi als Punktrichter mit 10er-Tafel (Opener-Stil "sportkommentar").
// Quellen: Thomas et al. 2002 (J. Evol. Biol.: Grillen springen in einen Freibad-Pool, Würmer kommen heraus), Thomas et al. 2008 (Animal Behaviour:
// 81,5 % der befallenen vs. 9,8 % der gesunden Grillen sprangen ins Wasser), UC IPM (Würmer bis 1 foot und länger, harmlos für Wirbeltiere,
// in Pools, Tränken, Hauswasser), Colorado State Univ. Extension (tauchen in Waschbecken und Toiletten auf).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const L = window.L || ((en) => en);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["A  One foot", "B  One inch", "C  Four inches"];
  let cri, rudi, pool, worm, wormIn;
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

  // ---------- Grille ----------
  const brown = 0x7a4a24, brownD = 0x55331a, brownL = 0xa8743f;
  function makeCricket() {
    const bM = M(brown, { roughness: .55 }), dM = M(brownD, { roughness: .55 }), lM = M(brownL, { roughness: .6 });
    const abdTex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#7a4a24"; c.fillRect(0, 0, w, h); c.fillStyle = "#5a361a"; for (let i = 0; i < 7; i++) c.fillRect(i * 38, 0, 9, h); });
    const abdM = new T.MeshStandardMaterial({ map: abdTex, roughness: .55, transparent: true, opacity: 1 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const abd = sph(abdM, -.13, .13, 0, .17, .085, .1); body.add(abd);
    body.add(sph(bM, .05, .14, 0, .08, .08, .09)); // Brust
    const prono = sph(dM, .07, .18, 0, .07, .05, .095); body.add(prono); // Halsschild
    for (const s of [-1, 1]) { const wg = sph(dM, -.11, .2, s * .035, .16, .018, .06); wg.rotation.x = s * .25; body.add(wg); } // Flügeldecken
    for (const s of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(.006, .003, .14, 8), lM); c.position.set(-.33, .16, s * .03); c.rotation.set(s * .3, 0, PI / 2 - .25); c.castShadow = true; body.add(c); } // Cerci
    const head = new T.Group(); head.position.set(.15, .15, 0); body.add(head);
    head.add(sph(bM, 0, 0, 0, .075, .085, .08));
    head.add(sph(lM, .05, -.05, 0, .035, .03, .045)); // Mundwerkzeuge
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.035, .035, s * .055); e.rotation.y = -s * .6; head.add(e);
      const ey = K3.eye(.034, { pupil: M(0x120c0c, { roughness: .1 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e); }
    const ants = []; for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 12; i++) { const q = i / 12; pts.push(V(.05 + q * .18 - q * q * .5, .07 + q * .3 - q * q * .12, s * (.03 + q * .12))); }
      const a = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .006, 6), dM); a.castShadow = true; head.add(a); ants.push(a); }
    // Sprungbeine: Hüfte -> dicker Schenkel nach hinten oben -> Knie -> dünne Schiene nach unten
    const hind = []; for (const s of [-1, 1]) { const hip = new T.Group(); hip.position.set(-.02, .12, s * .09); body.add(hip);
      const fem = sph(bM, -.1, .05, 0, .13, .04, .032); fem.rotation.z = -.42; hip.add(fem);
      const knee = new T.Group(); knee.position.set(-.21, .1, 0); hip.add(knee); const tib = limb(.011, .21, dM); knee.add(tib); tib.add(sph(dM, .02, -.22, 0, .03, .01, .015));
      hind.push({ hip, knee }); }
    const legs = []; for (const [x, s] of [[.1, -1], [.1, 1], [.02, -1], [.02, 1]]) { const l = limb(.009, .12, dM); l.position.set(x, .11, s * .07); body.add(l); legs.push(l); }
    const floats = []; for (let i = 0; i < 2; i++) { const f = new T.Mesh(new T.TorusGeometry(.045, .026, 12, 24), M(0xff7a1a, { roughness: .35 })); f.visible = false; legs[i].add(f); f.position.y = -.07; f.rotation.x = PI / 2; floats.push(f); }
    // Wurm im Bauch (Röntgen), als enge Spirale
    const coilPts = []; for (let i = 0; i <= 160; i++) { const q = i / 160, a = q * PI * 2 * 9; coilPts.push(V(-.27 + q * .26, .13 + Math.sin(a) * .045, Math.cos(a) * .055)); }
    const coil = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(coilPts), 600, .012, 6), M(0x2e1c10, { roughness: .5, emissive: 0x1a0d05 })); coil.visible = false; body.add(coil);
    return { root, body, head, eyes, ants, hind, legs, floats, abd, abdM, coil };
  }
  // o: {jump (0 hocken .. 1 gestreckt), kick, wide, lookAt, xray, floaties, paddle, sc, pitch}
  function poseCricket(C, t, o) {
    o = o || {}; const j = o.jump || 0, kick = o.kick ? Math.sin(t * 22) * o.kick : 0;
    C.hind.forEach((h, i) => { h.hip.rotation.z = lerp(0, -.75, j) + kick * .3; h.knee.rotation.z = lerp(.35, -1.6, j) + kick; });
    C.legs.forEach((l, i) => { const s = i % 2 ? 1 : -1, pd = o.paddle ? Math.sin(t * 20 + i * 1.7) * .6 : 0; l.rotation.set(s * .5, 0, (i < 2 ? -.3 : .25) + lerp(0, i < 2 ? -.9 : .9, j * .7) + pd); });
    C.ants.forEach((a, i) => { a.rotation.set(Math.sin(t * 4 + i) * .12, 0, Math.sin(t * 3 + i * 2) * .1 - j * .25); });
    C.head.rotation.z = (o.headZ || 0) + Math.sin(t * 2.2) * .04;
    C.body.rotation.z = o.pitch || 0;
    const x = !!o.xray; C.coil.visible = x; C.abdM.opacity = x ? .22 : 1; C.abdM.depthWrite = !x; C.abdM.color.setHex(x ? 0xffe2b8 : 0xffffff);
    C.floats.forEach((f) => f.visible = !!o.floaties);
    C.eyes.forEach((e) => e.scale.set(1, o.wide ? 1.15 : 1, 1));
    C.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { C.root.updateMatrixWorld(true); K3.aimEyes(C.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .5); }
  }

  // ---------- Pool am Abend ----------
  const PX0 = -1.6, PX1 = 1.6, PZ0 = -1.1, PZ1 = 1.1, WY = -.08;
  function makePool() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const tile = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#f4e6cf"; c.fillRect(0, 0, w, h); c.strokeStyle = "#dcc8a8"; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } });
    tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(6, 6); const tM = new T.MeshStandardMaterial({ map: tile, roughness: .8 });
    // Deck = 4 Platten um das Becken
    for (const [x0, x1, z0, z1] of [[-12, 12, -12, PZ0], [-12, 12, PZ1, 12], [-12, PX0, PZ0, PZ1], [PX1, 12, PZ0, PZ1]]) { const p = new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), tM); p.rotation.x = -PI / 2; p.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); p.receiveShadow = true; r.add(p); }
    const wall = M(0x7fd6f2, { roughness: .5 });
    r.add(mesh(BOX, wall, 0, -.4, PZ0 - .02, PX1 - PX0, .8, .04)); r.add(mesh(BOX, wall, 0, -.4, PZ1 + .02, PX1 - PX0, .8, .04));
    r.add(mesh(BOX, wall, PX0 - .02, -.4, 0, .04, .8, PZ1 - PZ0)); r.add(mesh(BOX, wall, PX1 + .02, -.4, 0, .04, .8, PZ1 - PZ0));
    r.add(mesh(BOX, M(0x5cc4e8, { roughness: .5 }), 0, -.8, 0, PX1 - PX0, .02, PZ1 - PZ0));
    const rim = M(0xffffff, { roughness: .4 });
    for (const [x, z, sx, sz] of [[0, PZ0 - .06, PX1 - PX0 + .24, .12], [0, PZ1 + .06, PX1 - PX0 + .24, .12], [PX0 - .06, 0, .12, PZ1 - PZ0], [PX1 + .06, 0, .12, PZ1 - PZ0]]) r.add(mesh(BOX, rim, x, .02, z, sx, .05, sz));
    const wTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#2ec4ff"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 5; for (let i = 0; i < 14; i++) { c.beginPath(); const y = i * 19 + 6; c.moveTo(0, y); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * .06 + i) * 6); c.stroke(); } });
    wTex.wrapS = wTex.wrapT = T.RepeatWrapping; wTex.repeat.set(2, 1.5);
    const water = new T.Mesh(new T.PlaneGeometry(PX1 - PX0, PZ1 - PZ0), new T.MeshStandardMaterial({ map: wTex, roughness: .15, metalness: .1, emissive: 0x0a7fb8, emissiveIntensity: .55, transparent: true, opacity: .9 }));
    water.rotation.x = -PI / 2; water.position.y = WY; r.add(water);
    // Leiter, Liegestuhl, Palme, Lampions
    const st = M(0xd8dee6, { metalness: .8, roughness: .25 });
    for (const z of [-.18, .18]) { const b = mesh(new T.TorusGeometry(.18, .018, 8, 20, PI), st, PX1 - .15, .05, z); b.rotation.y = PI / 2; r.add(b); }
    const lounger = new T.Group(); lounger.position.set(2.6, 0, -1.9); lounger.rotation.y = -.4; r.add(lounger);
    lounger.add(mesh(BOX, M(0xff5f7a, { roughness: .6 }), 0, .3, 0, 1.6, .08, .6)); const back = mesh(BOX, M(0xff5f7a, { roughness: .6 }), -.75, .55, 0, .5, .08, .6); back.rotation.z = -.9; lounger.add(back);
    for (const x of [-.6, .6]) lounger.add(mesh(BOX, M(0xffffff), x, .14, 0, .06, .28, .55));
    const palm = new T.Group(); palm.position.set(-2.8, 0, -2.6); r.add(palm);
    for (let i = 0; i < 6; i++) palm.add(mesh(CYL, M(0x9a6a3a, { roughness: .9 }), Math.sin(i * .3) * .1 * i, .3 + i * .5, 0, .14 - i * .01, .5, .14 - i * .01));
    for (let i = 0; i < 7; i++) { const lf = sph(M(0x2fa85a, { roughness: .8 }), Math.cos(i * .9) * .7, 3.1, Math.sin(i * .9) * .7, .9, .06, .25); lf.rotation.y = -i * .9; lf.rotation.z = -.35; palm.add(lf); }
    const cols = [0xffd23f, 0xff6b8a, 0x8fe388, 0x7fc8ff];
    for (let i = 0; i < 9; i++) { const x = -3 + i * .75; r.add(sph(M(cols[i % 4], { emissive: cols[i % 4], emissiveIntensity: .9 }), x, 2.6 - Math.sin(i / 8 * PI) * .3, -3, .09)); }
    r.add(mesh(CYL, M(0x444444), -3.2, 1.35, -3, .03, 2.7, .03)); r.add(mesh(CYL, M(0x444444), 3.2, 1.35, -3, .03, 2.7, .03));
    return { root: r, water, wTex };
  }
  let skyTex;
  // ---------- Saitenwurm (frei, wächst aus der Grille) ----------
  function makeWorm() { const m = new T.Mesh(new T.BufferGeometry(), M(0x3a2414, { roughness: .45, emissive: 0x140a04 })); m.castShadow = true; const root = new T.Group(); root.add(m); return { root, m }; }
  function setWorm(Wm, pts, r) { if (Wm.m.geometry) Wm.m.geometry.dispose(); Wm.m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), Math.max(20, pts.length * 6), r || .012, 7); }

  K3.onBuild(() => {
    rudi = K3.rudi; cri = actor(makeCricket(), "Grille"); worm = actor(makeWorm(), "Wurm"); worm.noCheck = true; worm.noBlob = true;
    pool = makePool();
    skyTex = canvasTex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3a3a9a"); gr.addColorStop(.5, "#b06ab3"); gr.addColorStop(1, "#ffb07a"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  });
  function reset() { cri.root.rotation.set(0, 0, 0); cri.root.position.set(0, 0, 0); cri.body.rotation.set(0, 0, 0); cri.noCheck = false; rudi.root.visible = false; rudi.noCheck = false; worm.root.visible = false; }
  function atPool(t) { begin("yard"); K3.yard.visible = false; pool.root.visible = true; K3.hemi.intensity = .9; K3.scene.background = skyTex; K3.scene.fog = new T.Fog(0xd99aa8, 14, 40);
    pool.wTex.offset.set(t * .03, Math.sin(t * .5) * .02); reset(); }
  function studio() { begin("studio"); pool.root.visible = false; reset(); }
  function hand(i) { rudi.root.updateMatrixWorld(true); return rudi.arms[i].localToWorld(V(0, -.62, 0)); }
  function wpt(x, y, z) { return scr(V(x, y, z)); }
  // Spritzer: Tropfen fliegen im Bogen, Ring auf dem Wasser
  function splash(x, y, q, a, s) { if (q <= 0 || q >= 1) return; s = s || 1; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = a * (1 - q); g.strokeStyle = "#ffffff"; g.lineWidth = 10 * s; g.beginPath(); g.ellipse(x, y, (40 + q * 260) * s, (12 + q * 60) * s, 0, 0, 7); g.stroke();
    for (let i = 0; i < 16; i++) { const an = -PI / 2 + (i / 15 - .5) * 2.2, v = (260 + (i % 4) * 90) * s, px = x + Math.cos(an) * v * q * 1.1, py = y + Math.sin(an) * v * q * 1.4 + 900 * q * q * s;
      g.globalAlpha = a * (1 - q * q); g.fillStyle = i % 3 ? "#ffffff" : "#9fe6ff"; g.beginPath(); g.ellipse(px, py, (16 - q * 8) * s, (24 - q * 10) * s, an + PI / 2, 0, 7); g.fill(); }
    g.restore(); }
  // Grille im Sprung über dem Pool: Bogen von (x0,y0) nach (x1, Wasser) in Phase q
  function arcPos(x0, x1, top, q) { return [lerp(x0, x1, q), lerp(.05, WY, q) + Math.sin(q * PI) * top]; }
  function scoreCard(x, y, n, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = "#ffffff"; g.strokeStyle = "#1b1b3a"; g.lineWidth = 8;
    g.beginPath(); g.roundRect(x - 85, y - 70, 170, 140, 16); g.fill(); g.stroke(); g.restore(); txt(n, x, y + 4, 108, "#e5484d", { stroke: 0, a }); }

  // ---------- Shots ----------
  // 0 Hook: Grille fliegt groß im Sprung über dem Wasser, Kamera rast mit, ab ~0,9 s Platsch
  function hookFrame(t, ph, lt, d) { atPool(t); const q = clamp(.35 + lt / 1.3 * .65, 0, 1);
    const [x, y] = arcPos(-.9, .2, .55, q); cri.root.visible = true; cri.root.position.set(x, y, .2); cri.root.rotation.set(0, -.25, 0);
    poseCricket(cri, t, { jump: q < 1 ? 1 : .2, pitch: q < 1 ? lerp(.35, -.7, q) : 0, wide: true, kick: q >= 1 ? 1 : 0, paddle: q >= 1, sc: 1.2, lookAt: K3.camera.position });
    if (q >= 1) cri.root.position.y = WY - .06 + Math.sin(t * 9) * .01;
    frameOn([cri, FR(x - .25, WY, .05, x + .25, y + .25, .35)], { az: lerp(-.75, -.15, sm(clamp(lt / 1.4, 0, 1))), el: .18, fill: lerp(.68, .84, sm(clamp(lt / 1.2, 0, 1))), dy: .02, t }); draw();
    const [sx, sy] = wpt(.2, WY, .2); splash(sx, sy, (lt - 1.25) / .9, 1, 1); return q; }
  KZ.shot("cHook", (lt, d, t) => { hookFrame(t, lt / d, lt, d); stamp("SPLASH!", W * .42, H * .63, (lt + .02) / .2, "#e5484d", -.08); });
  // 1 Punktrichter: Rudi am Beckenrand hält die 10 hoch, Grille macht Salto ins Wasser
  KZ.shot("cJudge", (lt, d, t) => { atPool(t); const ph = lt / d, k = sm(ph);
    place(rudi, PX1 + .75, .5, PI + .35); poseRudi(rudi, t, { arms: [.15, 2.7 + Math.sin(t * 6) * .08], spread: .05, mouth: ph > .5 ? "smile" : "o", nod: .06, wide: true });
    const q = clamp(ph / .7, 0, 1), [x, y] = arcPos(PX1 - .1, .2, .9, q); cri.root.visible = true; cri.root.position.set(x, y, .1); cri.root.rotation.set(0, PI, 0);
    cri.body.rotation.z = 0; poseCricket(cri, t, { jump: q < 1 ? 1 : .2, pitch: q < 1 ? -q * PI * 2 : 0, wide: true, sc: 1.4, paddle: q >= 1, lookAt: K3.camera.position }); if (q >= 1) cri.root.position.y = WY - .06;
    frameOn([rudi, FR(-.2, WY, -.2, PX1 + .4, 1.2, .5)], { az: lerp(.25, .32, k), el: .12, fill: lerp(.82, .86, k), dy: -.2, t }); draw();
    const [sx, sy] = wpt(.2, WY, .1); splash(sx, sy, (ph - .7) * d / .8, 1, .8);
    const hp = hand(1); const [hx, hy] = scr(hp); scoreCard(clamp(hx - 190, 160, 780), clamp(hy + 20, 330, 900), "10", clamp((lt - .15) / .2, 0, 1));
    stamp("PERFECT 10!", W * .42, H * .2, (lt - .1) / .3, "#ffd23f", -.06); });
  // 2 Schwimmflügel: Rudi kniet... steht am Rand, Grille mit orangen Schwimmflügeln auf den Fliesen, dann springt sie wieder rein
  KZ.shot("cFloaties", (lt, d, t) => { atPool(t); const ph = lt / d, k = sm(ph);
    place(rudi, PX1 + 1.0, .95, PI + .6); poseRudi(rudi, t, { arms: [.6, .9 + Math.sin(t * 4) * .1], spread: .1, mouth: ph < .55 ? "smile" : "o", nod: -.12, tilt: 0 });
    const q = clamp((ph - .55) / .3, 0, 1), [x, y] = arcPos(PX1 + .25, .6, .7, q);
    cri.root.visible = true; cri.root.position.set(x, q > 0 ? y : 0, -.4); cri.root.rotation.set(0, PI + .3, 0);
    poseCricket(cri, t, { jump: q > 0 && q < 1 ? 1 : 0, pitch: q > 0 && q < 1 ? lerp(-.3, .6, q) : 0, floaties: true, sc: 2.0, paddle: q >= 1, wide: q > 0, headZ: q === 0 ? .15 : 0, lookAt: q === 0 ? rudi.head.getWorldPosition(V(0, 0, 0)) : K3.camera.position });
    if (q >= 1) cri.root.position.y = WY - .04;
    frameOn([rudi, FR(.4, 0, -.8, PX1 + .6, .9, .6)], { az: lerp(-.1, .05, k), el: .16, fill: lerp(.8, .84, k), dy: -.3, t }); draw();
    const [sx, sy] = wpt(.6, WY, -.4); splash(sx, sy, (ph - .85) * d / .7, 1, .8);
    if (ph > .6) stamp("AGAIN?!", W * .42, H * .2, (ph - .6) * d / .3, "#e5484d", .06);
    else stamp("FLOATIES!", W * .42, H * .2, (lt - .1) / .3, "#ff7a1a", -.06); });
  // 3 Rate-Frage: Studio, Grille groß, Fragezeichen über dem Bauch, Kacheln
  function studioCricket(t, o, fr) { studio(); cri.root.visible = true; cri.root.position.set(0, 0, 0); cri.root.rotation.set(0, -.15, 0); poseCricket(cri, t, Object.assign({ sc: 4.2, lookAt: K3.camera.position }, o));
    frameOn([cri], Object.assign({ az: .1, el: .14, fill: .74, dy: -.3, t }, fr)); draw(); }
  KZ.shot("cQuiz", (lt, d, t) => { const ph = lt / d, k = sm(ph); studioCricket(t, { headZ: Math.sin(t * 2) * .08 }, { az: lerp(.25, .1, k), fill: lerp(.72, .76, k), dy: -.52 });
    txt("WORM INSIDE?!", W * .42, H * .15, 66, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .585, QUIZ(), clamp((lt - .2) / .7, 0, 1), {}); });
  // 4 Auflösung: Kacheln mit Haken, dann Röntgen: Wurm-Spirale im Bauch, daneben der ausgerollte Wurm mit Lineal
  KZ.shot("cReveal", (lt, d, t) => { const ph = lt / d;
    if (ph < .3) { studioCricket(t, {}, { fill: .76, dy: -.42 }); quizTiles(W * .42, H * .585, QUIZ(), 1, { reveal: sm(clamp((lt - .1) / .4, 0, 1)), correct: 0 }); return; }
    const k = sm((ph - .3) / .7); studioCricket(t, { xray: true, wide: true }, { az: lerp(.05, 0, k), el: .2, fill: lerp(.7, .5, k), dy: lerp(-.1, .25, k) });
    // ausgerollter Wurm als 2D-Linie unter der Grille (1 foot) gegen die Grille (1 inch)
    const y0 = H * .62, xa = 120, xb = 860, a = clamp((ph - .45) / .15, 0, 1); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.lineCap = "round";
    g.strokeStyle = "#3a2414"; g.lineWidth = 14; g.beginPath(); for (let i = 0; i <= 60; i++) { const x = lerp(xa, lerp(xa, xb, clamp((ph - .45) / .3, 0, 1)), i / 60); const yy = y0 + Math.sin(i * .5 + t * 6) * 12; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke();
    g.fillStyle = "#ffd23f"; g.fillRect(xa, y0 + 50, xb - xa, 14); for (let i = 0; i <= 12; i++) g.fillRect(xa + i * (xb - xa) / 12 - 2, y0 + 40, 4, i % 6 ? 20 : 34); g.restore();
    txt("1 FOOT (30 cm)", W * .45, y0 + 120, 56, "#ffd23f", { stroke: 12, a });
    stamp("WHAT?!", W * .42, H * .2, (ph - .35) * d / .3, "#e5484d", -.06); });
  // 5 Gehirn gekapert: Röntgen-Grille, Funkwellen vom Wurm zum Kopf, Gedankenblase mit Wassertropfen
  KZ.shot("cBrain", (lt, d, t) => { const ph = lt / d, k = sm(ph); studioCricket(t, { xray: true, kick: .25, headZ: Math.sin(t * 7) * .1 }, { az: lerp(.2, .05, k), fill: lerp(.68, .74, k), dy: -.42 });
    cri.coil.updateMatrixWorld(true); const [wx, wy] = scr(cri.body.localToWorld(V(-.14, .13, 0))), [hx, hy] = scr(cri.head.localToWorld(V(0, .02, 0)));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = "#7cff6b"; g.lineWidth = 9; g.lineCap = "round";
    for (let i = 0; i < 4; i++) { const q = ((t * 1.6 + i / 4) % 1); g.globalAlpha = clamp(lt / .3, 0, 1) * (1 - q); const mx = lerp(wx, hx, q), my = lerp(wy, hy, q) - Math.sin(q * PI) * 80;
      g.beginPath(); g.arc(mx, my, 26 + q * 30, -PI * .8, -PI * .2); g.stroke(); } g.restore();
    const bx = clamp(hx + 120, 260, 720), by = Math.max(hy - 230, 360), a = clamp((lt - .4) / .3, 0, 1);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(bx, by, 170, 110, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(bx - 120, by + 120, 22, 0, 7); g.fill(); g.beginPath(); g.arc(bx - 160, by + 165, 13, 0, 7); g.fill();
    g.fillStyle = "#2ec4ff"; g.beginPath(); g.moveTo(bx, by - 70); g.bezierCurveTo(bx + 60, by, bx + 55, by + 60, bx, by + 62); g.bezierCurveTo(bx - 55, by + 60, bx - 60, by, bx, by - 70); g.fill(); g.restore();
    stamp("HIJACKED!", W * .42, H * .17, (lt - .1) / .3, "#7cff6b", -.06); });
  // 6 Studie: Balken 82 % vs 10 % sprangen ins Wasser, kleine Grillen unten
  KZ.shot("cBars", (lt, d, t) => { const ph = lt / d, k = sm(ph); studioCricket(t, { jump: .5 + Math.sin(t * 6) * .5, kick: .3 }, { az: lerp(.3, .2, k), fill: .4, dy: 1.25 });
    const p = clamp((lt - .2) / 1.2, 0, 1), base = H * .62, maxH = 640;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (const [x, v, col, lab] of [[W * .28, .815, "#7cff6b", "INFECTED"], [W * .58, .098, "#7fc8ff", "HEALTHY"]]) { const h = maxH * v * sm(p);
      g.fillStyle = col; g.beginPath(); g.roundRect(x - 95, base - h, 190, h, 18); g.fill();
      g.restore(); txt(Math.round(v * 100 * sm(p)) + "%", x, base - h - 55, 74, "#ffffff", { stroke: 12 }); txt(lab, x, base + 50, 46, col, { stroke: 10 }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); }
    g.restore();
    txt("JUMPED INTO WATER", W * .42, H * .14, 58, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    txt("Thomas et al. 2008", W * .42, H * .2, 38, "#ffffff", { stroke: 8, a: clamp((lt - .3) / .3, 0, 1) }); });
  // 7 Wurm kommt raus: Grille treibt am Beckenrand, Wurm schlängelt sich lang ins Wasser, Rudi entsetzt
  KZ.shot("cEmerge", (lt, d, t) => { atPool(t); const ph = lt / d, k = sm(ph);
    place(rudi, PX1 + .8, .45, PI + .3); poseRudi(rudi, t, { arms: [.9, .9], spread: .35, mouth: "o", nod: -.18, wide: true, lean: .12 });
    const cx = PX1 - .45, cz = .1; cri.root.visible = true; cri.root.position.set(cx, WY - .07 + Math.sin(t * 3) * .008, cz); cri.root.rotation.set(0, PI - .4, 0);
    poseCricket(cri, t, { sc: 1.6, jump: .1, lookAt: K3.camera.position });
    cri.root.updateMatrixWorld(true); const tail = cri.body.localToWorld(V(-.28, .12, 0)); const len = lerp(.15, 2.0, clamp(ph / .8, 0, 1)), n = 40, pts = [];
    for (let i = 0; i <= n; i++) { const q = i / n, s = q * len; pts.push(V(tail.x - s * .85, WY + .01 + Math.max(0, (1 - q) * .05), tail.z - .1 * s + Math.sin(s * 9 - t * 7) * .08 * Math.min(1, s * 3))); }
    worm.root.visible = true; setWorm(worm, pts, .032);
    frameOn([rudi, FR(cx - 1.6, WY, -.4, PX1 + .2, .6, .4)], { az: lerp(-1.15, -1.0, k), el: lerp(.32, .36, k), fill: lerp(.86, .9, k), dy: -.35, t }); draw();
    stamp("EWWW!", W * .42, H * .2, (lt - .15) / .3, "#7bc043", -.06); });
  // 8 Quelle + Entwarnung: Rudi erleichtert am Pool, Karte UC IPM
  KZ.shot("cSource", (lt, d, t) => { atPool(t); const ph = lt / d, k = sm(ph);
    place(rudi, PX1 + .6, .5, PI + .7); poseRudi(rudi, t, { arms: [.3, .3], spread: .2, mouth: "smile", nod: .05 });
    const pts = []; for (let i = 0; i <= 30; i++) { const s = i / 30 * 2; pts.push(V(.6 - s * .7, WY + .01, -.3 + Math.sin(s * 7 - t * 5) * .09)); } worm.root.visible = true; setWorm(worm, pts, .02);
    frameOn([rudi, FR(-.4, WY, -.5, PX1 + .2, 1, .5)], { az: lerp(-.25, -.35, k), el: .2, fill: lerp(.84, .88, k), dy: -.55, t }); draw();
    stamp("HARMLESS!", W * .42, H * .2, (lt - .1) / .3, "#36b37e", -.06);
    infoCard(W * .42, H * .58, 920, 250, sm((ph - .15) * d / .35), "UC IPM + COLORADO STATE UNIV.", "#36b37e",
      ["Harmless to people & pets", "Pools, sinks, even toilets"], 40); });
  // 9 Loop: zurück in die Hook-Einstellung (Grille springt wieder)
  KZ.shot("cLoop", (lt, d, t) => { const ph = lt / d; atPool(t);
    const q = clamp(ph * .8, 0, 1), [x, y] = arcPos(PX1 - .1, -.3, .7, q); cri.root.visible = true; cri.root.position.set(x, y, .2); cri.root.rotation.set(0, PI + .25, 0);
    poseCricket(cri, t, { jump: ph > .1 ? 1 : 0, pitch: lerp(-.2, .4, q), wide: true, sc: 1.2, lookAt: K3.camera.position });
    frameOn([cri, FR(x - .3, y - .2, .05, x + .3, y + .3, .35)], { az: lerp(.4, .2, ph), el: .1, fill: lerp(.6, .68, ph), dy: .02, t }); draw();
    if (ph > .3) stamp("WHO'S STEERING?", W * .42, H * .2, (ph - .3) * d / .3, "#e5484d", -.06); });

  window.__cricketPool = true;
})();
