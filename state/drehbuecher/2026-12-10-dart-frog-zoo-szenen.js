// 3D-Szene "Zoo Poison Frogs Have Zero Poison" (10.12.2026), nur Englisch.
// Färberfrosch, blaue Form (Dendrobates tinctorius "azureus"): kräftig blau mit schwarzen Flecken, glatte glänzende Haut,
// Beine dunkler blau, schlanke Arme, große Haftscheiben an Fingern und Zehen, runde dunkle Augen, sitzt aufrecht. Männchen mit Kehlsack.
// Zoo-Picknicktisch vor dem Regenwaldhaus (Glaskuppel, Palmen, Monstera), Rudi mit Sandwich.
// Quellen: Smithsonian's National Zoo (Gift aus wilder Nahrung: Ameisen, Milben; im Zoo mit Grillen/Fruchtfliegen ungiftig).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, BOX, CYL, txt, stamp, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = ["Its own skin", "Its food"];
  let phone, frog, rudi, set, mitts, goggles, ants, flies, keyI, hemiI;
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

  // ---------- Pfeilgiftfrosch ----------
  function skinTex(base, light, spots) { return canvasTex(512, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.fillStyle = light; c.globalAlpha = .35; c.beginPath(); c.ellipse((i * 137) % w, (i * 71) % h, 30, 18, i, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = "#0b0d1a"; for (let i = 0; i < spots; i++) { const x = (i * 211 + 37) % w, y = (i * 97 + 19) % h; c.beginPath(); c.ellipse(x, y, 9 + (i % 4) * 5, 7 + (i % 3) * 4, i * .7, 0, 7); c.fill(); } }); }
  function makeFrog() {
    const sk = M(0x2a6ee0, { map: skinTex("#2a6ee0", "#5aa2ff", 34), roughness: .25 }), legM = M(0x1d3fa8, { map: skinTex("#1d3fa8", "#3a66d8", 26), roughness: .3 });
    const belly = M(0x3d7fe8, { roughness: .3 }), dark = M(0x0b0d1a, { roughness: .4 }), sac = M(0x5f9cf0, { roughness: .3 }), pad = M(0x3460c8, { roughness: .3 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const torso = sph(sk, -.04, .19, 0, .21, .13, .15); torso.rotation.z = .45; body.add(torso); // sitzt aufrecht, Hinterteil unten
    body.add(sph(belly, .05, .15, 0, .12, .1, .12));
    // Hinterbeine (eingeklappt) mit Haftscheiben
    for (const s of [-1, 1]) { body.add(sph(legM, -.12, .1, s * .13, .12, .07, .07)); body.add(sph(legM, -.03, .045, s * .19, .12, .035, .045));
      const ft = new T.Group(); ft.position.set(.02, .012, s * .2); body.add(ft); for (let k = 0; k < 4; k++) { const a = (k - 1.5) * .35; const tq = sph(legM, Math.cos(a) * .05, 0, Math.sin(a) * .05 * s, .05, .011, .013); tq.rotation.y = -a * s; ft.add(tq); ft.add(sph(pad, Math.cos(a) * .095, .004, Math.sin(a) * .095 * s, .018, .012, .018)); } }
    // Vorderbeine schlank, senkrecht, Finger mit Haftscheiben
    const arms = []; for (const s of [-1, 1]) { const a = limb(.026, .2, legM); a.position.set(.12, .22, s * .085); a.rotation.set(s * .12, 0, -.08); body.add(a); arms.push(a); a.add(sph(legM, 0, -.005, 0, .036, .045, .036)); body.add(sph(sk, .1, .24, s * .09, .055, .06, .05)); // Schulter deckt den Armansatz
      for (let k = 0; k < 3; k++) { const a2 = (k - 1) * .5; const fg = sph(legM, Math.cos(a2) * .022, -.2, Math.sin(a2) * .022, .03, .01, .012); fg.rotation.y = -a2; a.add(fg); a.add(sph(pad, Math.cos(a2) * .045, -.203, Math.sin(a2) * .045, .018, .011, .018)); } }
    // Kehlsack
    const throat = sph(sac, .17, .2, 0, .06, .05, .07); body.add(throat);
    // Kopf
    const head = new T.Group(); head.position.set(.13, .33, 0); body.add(head);
    head.add(sph(sk, 0, 0, 0, .12, .085, .13)); head.add(sph(sk, .07, -.012, 0, .08, .065, .1));
    head.add(sph(dark, .1, -.04, 0, .065, .006, .1)); // Maulspalte
    head.add(sph(M(0x7a1f3a, { roughness: .6 }), .07, -.05, 0, .07, .02, .085)); // Mundraum
    const jaw = new T.Group(); jaw.position.set(.0, -.045, 0); head.add(jaw); jaw.add(sph(belly, .07, -.01, 0, .085, .03, .095));
    const tongue = new T.Group(); tongue.position.set(.11, -.04, 0); head.add(tongue); tongue.visible = false;
    const tg = mesh(new T.CylinderGeometry(.012, .016, 1, 10), M(0xff6f8a, { roughness: .4 })); tg.rotation.z = -PI / 2; tg.position.x = .5; tongue.add(tg); tongue.add(sph(M(0xff6f8a, { roughness: .4 }), 1, 0, 0, .03));
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.04, .055, s * .085); e.rotation.y = -s * .5; head.add(e);
      e.add(sph(sk, -.01, .0, 0, .055, .06, .058)); // Lidwulst
      const ey = K3.eye(.052, { white: M(0x4a5674, { roughness: .12 }), pupil: M(0x05060c, { roughness: .05 }) }); ey.position.x = .012; e.add(ey); e.userData.ey = ey; eyes.push(e); }
    return { root, body, head, jaw, throat, tongue, eyes, arms };
  }
  // o: {sc, hop, sac, mouth, tongue, lookAt, wide, headUp, lid}
  function poseFrog(F, t, o) { o = o || {};
    const hv = o.hop ? Math.abs(Math.cos(t * 3)) : 0; F.body.position.y = hv * .11 * (o.hop || 0); if (o.hop) F.body.scale.set(1 - hv * .08, 1 + hv * .14, 1 - hv * .08); else F.body.scale.set(1, 1, 1);
    F.body.rotation.z = o.hop ? Math.sin(t * 7) * .1 * o.hop : 0;
    const sv = o.sac ?? 0; F.throat.scale.set(.06 * (1 + sv * .7), .05 * (1 + sv * .9), .07 * (1 + sv * .7)); F.throat.position.set(.17 + sv * .025, .2 - sv * .01, 0);
    F.jaw.rotation.z = -(o.mouth || 0) * .8;
    F.head.rotation.z = (o.headUp || 0) + Math.sin(t * 1.7) * .03; F.head.rotation.y = Math.sin(t * 1.1) * .06;
    F.tongue.visible = (o.tongue || 0) > .02; F.tongue.scale.set(Math.max(.02, o.tongue || 0), 1, 1);
    const blink = o.lid ?? (Math.sin(t * 1.5 + 1) > .988 ? .8 : 0);
    F.eyes.forEach((e) => e.scale.set(1, Math.max(.15, 1 - blink) * (o.wide ? 1.12 : 1), o.wide ? 1.08 : 1));
    F.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { F.root.updateMatrixWorld(true); K3.aimEyes(F.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .5); }
  }

  // ---------- Zoo: Picknicktisch, Sandwich, Regenwaldhaus ----------
  const TY = .78, TX = 0, TZ = 0, SX = .05, SZ = .05; // Tischhöhe, Sandwich-Position
  function signTex() { return canvasTex(512, 128, (c, w, h) => { c.fillStyle = "#2f6b3a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#f3e2b0"; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = "#f3e2b0"; c.font = '900 58px "Montserrat"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("RAINFOREST HOUSE", w / 2, h / 2 + 4); }); }
  function makeSet() { const root = new T.Group(), wood = M(0xb07a45, { roughness: .85 }), woodD = M(0x7d5230, { roughness: .9 });
    // Tisch + Bänke
    root.add(mesh(BOX, wood, TX, TY, TZ, 1.5, .06, .8));
    for (const sx of [-1, 1]) { const l = mesh(BOX, woodD, TX + sx * .55, TY / 2, TZ, .07, TY, .7); root.add(l); }
    root.add(mesh(BOX, wood, TX, .42, TZ + .72, 1.5, .05, .28)); root.add(mesh(BOX, woodD, TX, .2, TZ + .72, .06, .4, .2));
    // Teller + Sandwich
    root.add(mesh(new T.CylinderGeometry(.27, .24, .025, 40), M(0xffffff, { roughness: .3 }), SX, TY + .045, SZ));
    const bread = M(0xe8b86a, { roughness: .8 }), crust = M(0xb8783a, { roughness: .85 });
    const sw = new T.Group(); sw.position.set(SX, TY + .06, SZ); root.add(sw);
    sw.add(mesh(BOX, crust, 0, .02, 0, .34, .045, .3)); sw.add(mesh(BOX, bread, 0, .023, 0, .32, .046, .28));
    sw.add(mesh(new T.CylinderGeometry(.2, .2, .012, 18), M(0x6cc04a, { roughness: .6 }), 0, .052, 0, 1, 1, .85)); // Salat
    sw.add(mesh(BOX, M(0xffd23f, { roughness: .5 }), .02, .06, .0, .3, .012, .26)); // Käse
    for (const [x, z] of [[-.07, -.05], [.08, .06]]) sw.add(mesh(new T.CylinderGeometry(.065, .065, .016, 20), M(0xe5484d, { roughness: .5 }), x, .07, z));
    sw.add(mesh(BOX, crust, 0, .095, 0, .34, .045, .3)); sw.add(mesh(BOX, bread, 0, .098, 0, .32, .046, .28));
    // Regenwaldhaus (Glaskuppel) hinten
    const dome = new T.Mesh(new T.SphereGeometry(3.2, 48, 24, 0, 2 * PI, 0, PI / 2), new T.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .35, roughness: .1, metalness: .2 }));
    dome.position.set(0, 0, -6.5); dome.scale.set(1.3, .9, 1); root.add(dome);
    for (let i = 0; i < 7; i++) { const r = mesh(new T.TorusGeometry(3.2, .03, 8, 48, PI), M(0xffffff, { roughness: .4 }), 0, 0, -6.5); r.rotation.y = (i / 6) * PI; r.scale.set(1.3, .9, 1); root.add(r); }
    const sign = new T.Mesh(new T.PlaneGeometry(2.4, .6), new T.MeshBasicMaterial({ map: signTex() })); sign.position.set(0, 3.15, -3.3); root.add(sign);
    root.add(mesh(BOX, woodD, -1.1, 1.5, -3.32, .08, 3, .08)); root.add(mesh(BOX, woodD, 1.1, 1.5, -3.32, .08, 3, .08));
    // Palmen + Monstera
    const lf = M(0x2f9a4a, { roughness: .6 }), lf2 = M(0x1f7a3a, { roughness: .6 }), trunk = M(0x8a6a44, { roughness: .9 });
    for (const [x, z, h] of [[-3.2, -3.5, 3.2], [3.4, -4.2, 3.6], [-4.8, -6, 3.8], [1.8, -7.5, 4.2]]) { const p = new T.Group(); p.position.set(x, 0, z); root.add(p); p.add(mesh(CYL, trunk, 0, h / 2, 0, .14, h, .14));
      for (let k = 0; k < 6; k++) { const f = sph(k % 2 ? lf : lf2, Math.cos(k * 1.05) * .7, h + .05, Math.sin(k * 1.05) * .7, .8, .06, .22); f.rotation.y = -k * 1.05; f.rotation.z = -.3; p.add(f); } }
    for (const [x, z, r] of [[-2.2, -1.8, .7], [2.3, -1.6, .6], [-1.4, -3, .5], [3, -2.6, .8], [-3.4, -1, .6], [1.2, -3.2, .5]]) for (let k = 0; k < 5; k++) { const f = sph(k % 2 ? lf : lf2, x + Math.cos(k * 1.3) * r * .5, r * (.5 + (k % 3) * .25), z + Math.sin(k * 1.3) * r * .4, r * .55, .05, r * .4); f.rotation.set(Math.sin(k) * .5, k * 1.3, .4 + (k % 2) * .3); root.add(f); }
    return { root };
  }
  // Ofenhandschuhe + Schutzbrille für Rudi (Ringe um die Augen, keine Gläser, Augen bleiben frei)
  function makeGear(R) { const mt = []; for (const a of R.arms) { const m = sph(M(0xff8a2a, { roughness: .9 }), 0, -.64, 0, .15, .17, .13); m.visible = false; a.add(m); mt.push(m); }
    const gg = new T.Group(); gg.visible = false; R.head.add(gg); const fr = M(0x2fd3c8, { roughness: .4 });
    for (const s of [-1, 1]) { const r = mesh(new T.TorusGeometry(.085, .02, 10, 28), fr, .27, .07, s * .115); r.rotation.y = PI / 2 + s * .32; gg.add(r); }
    const strap = mesh(new T.TorusGeometry(.315, .02, 8, 40), M(0x1d2250), 0, .1, 0); strap.rotation.x = PI / 2; gg.add(strap);
    const ph = new T.Group(); ph.visible = false; R.arms[1].add(ph); ph.position.set(.1, -.6, 0); ph.add(mesh(BOX, M(0xe5484d, { roughness: .3 }), 0, 0, 0, .07, .26, .14)); ph.add(mesh(BOX, M(0x6fd0ff, { emissive: 0x3aa0ff, emissiveIntensity: .6 }), .037, 0, 0, .006, .22, .11));
    return { mt, gg, ph }; }
  function makeAnts() { const r = new T.Group(), am = M(0x3a1a10, { roughness: .4 }), am2 = M(0xc0461e, { roughness: .4 });
    for (let i = 0; i < 5; i++) { const a = new T.Group(); a.position.set(.32 + i * .14, 0, 0); r.add(a); const m = i % 2 ? am : am2;
      a.add(sph(m, -.045, .035, 0, .04, .03, .03)); a.add(sph(m, 0, .035, 0, .02, .018, .018)); a.add(sph(m, .04, .04, 0, .028, .024, .024));
      for (let k = 0; k < 3; k++) for (const s2 of [-1, 1]) { const lg = mesh(new T.CylinderGeometry(.004, .004, .06, 5), m, -.01 + (k - 1) * .02, .018, s2 * .022); lg.rotation.x = s2 * .9; a.add(lg); }
      for (const s2 of [-1, 1]) { const an = mesh(new T.CylinderGeometry(.003, .003, .05, 5), m, .065, .065, s2 * .012); an.rotation.z = -.8; a.add(an); } }
    return { root: r }; }
  function makeFlies() { const r = new T.Group(), fm = M(0x7a4a2a, { roughness: .5 }), wm = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .55 });
    for (let i = 0; i < 7; i++) { const f = new T.Group(); r.add(f); f.add(sph(fm, 0, 0, 0, .02, .014, .014)); f.add(sph(M(0xd23a2a), .018, .004, 0, .008)); for (const s of [-1, 1]) { const w = sph(wm, -.006, .012, s * .014, .018, .003, .009); f.add(w); } }
    return { root: r }; }

  K3.onBuild(() => {
    rudi = K3.rudi; frog = actor(makeFrog(), "Frosch"); set = actor(makeSet(), "Zoo"); set.noCheck = true; set.noBlob = true;
    const gear = makeGear(rudi); mitts = gear.mt; goggles = gear.gg; phone = gear.ph;
    ants = actor(makeAnts(), "Ameisen"); ants.noCheck = true; ants.noBlob = true; flies = actor(makeFlies(), "Fliegen"); flies.noCheck = true; flies.noBlob = true;
    keyI = K3.key.intensity; hemiI = K3.hemi.intensity;
  });
  function reset() { frog.root.rotation.set(0, 0, 0); frog.root.position.set(0, 0, 0); frog.noCheck = false; frog.noBlob = false; rudi.root.visible = false; rudi.noCheck = false;
    mitts.forEach((m) => m.visible = false); goggles.visible = false; phone.visible = false; ants.root.visible = false; flies.root.visible = false; K3.key.intensity = keyI; K3.hemi.intensity = hemiI; }
  function zoo() { begin("yard"); reset(); K3.yard.children.forEach((c, i) => { if (i > 0) c.visible = false; }); place(set, 0, 0, 0);
    K3.scene.background = new T.Color(0x9fd8ff).convertSRGBToLinear(); K3.scene.fog = new T.Fog(0xd6f0ff, 14, 40); }
  function studio() { begin("studio"); reset(); K3.studio.children.forEach((c) => { if (c.material && c.material.emissive && c.scale.x < .1) c.visible = false; }); }
  const SWY = TY + .2; // Oberkante Sandwich
  function onLunch(t, o, ry) { frog.root.visible = true; frog.root.position.set(SX - .02, SWY - .06, SZ); frog.root.rotation.set(0, ry ?? -.5, 0); poseFrog(frog, t, Object.assign({ sc: .75 }, o)); frog.noBlob = true; frog.noCheck = true; }
  function frogHeadPos() { frog.head.updateMatrixWorld(true); return frog.head.getWorldPosition(V(0, 0, 0)); }
  const RX = .95, RZ = .35; // Rudi am Tischende
  const rudiUp = (x, z) => FR(x - .3, .9, z - .3, x + .3, 2.35, z + .3);

  // ---------- 2D-Overlays ----------
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = `900 ${s.length > 16 ? 44 : 52}px "Montserrat"`; const w = g.measureText(s).width + 70, h = 110; x = clamp(x, w / 2 + 30, W - 200 - w / 2); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8;
    if (k > .85) { g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); if (k > .85) { g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10); }
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function sosBanner(x, y, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 620, h = 120; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x + Math.sin(KZ.t * 30) * 3, y); g.scale(k, k); g.rotate(-.03);
    const on = Math.sin(KZ.t * 10) > 0; g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 26); g.fill();
    g.fillStyle = on ? "#e5484d" : "#c2283a"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 54px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🚨 EMERGENCY", 0, 4); g.restore(); }
  function clock(x, y, a, min) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#1d2250"; g.beginPath(); g.roundRect(-170, -70, 340, 140, 26); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#ffd23f"; g.font = '900 26px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BREAK ENDS 12:00", 0, -36);
    g.fillStyle = "#ff5a5f"; g.font = '900 66px "Montserrat"'; g.fillText(`11:${min}`, 0, 20); g.restore(); }
  function factory(x, y, a, cross) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-150, -130, 300, 260, 30); g.fill();
    g.fillStyle = "#5a6488"; g.beginPath(); g.moveTo(-100, 70); g.lineTo(-100, -10); g.lineTo(-50, 20); g.lineTo(-50, -10); g.lineTo(0, 20); g.lineTo(0, -10); g.lineTo(50, 20); g.lineTo(50, -80); g.lineTo(90, -80); g.lineTo(90, 70); g.closePath(); g.fill();
    g.fillStyle = "#7ddc4a"; g.font = '900 40px "Montserrat"'; g.textAlign = "center"; g.fillText("☠", 70, -95);
    g.fillStyle = "#1d2250"; g.font = '900 28px "Montserrat"'; g.fillText("POISON FACTORY", 0, 108);
    const q = clamp(cross, 0, 1); if (q > 0) { g.strokeStyle = "#e5484d"; g.lineWidth = 18; g.lineCap = "round"; g.beginPath(); g.moveTo(-120, -100); g.lineTo(-120 + 240 * q, -100 + 200 * q); g.stroke();
      if (q > .5) { const q2 = (q - .5) * 2; g.beginPath(); g.moveTo(120, -100); g.lineTo(120 - 240 * q2, -100 + 200 * q2); g.stroke(); } }
    g.restore(); }
  function recipe(x, y, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 700, h = 150; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(10,14,40,.85)"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 30); g.fill();
    g.font = '900 46px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; g.fillText("🐜 ANTS + MITES = ☠", 0, 4); g.restore(); }
  function bars(x, y, a, k) { if (a <= 0) return; const q = easeBack(clamp(a, 0, 1)), w = 660; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(q, q);
    g.fillStyle = "rgba(10,14,40,.85)"; g.beginPath(); g.roundRect(-w / 2, -120, w, 240, 30); g.fill();
    const rows = [["WILD FROG", 1, "#e5484d", "TOXIC"], ["ZOO FROG", .0, "#36b37e", "0"]]; g.textBaseline = "middle";
    rows.forEach(([lab, v, col, tx], i) => { const yy = -55 + i * 110, bw = 300 * clamp(k * 1.4 - i * .3, 0, 1) * v; g.fillStyle = "#ffffff"; g.font = '900 32px "Montserrat"'; g.textAlign = "left"; g.fillText(lab, -w / 2 + 24, yy);
      g.fillStyle = "rgba(255,255,255,.15)"; g.beginPath(); g.roundRect(-w / 2 + 300, yy - 24, 300, 48, 24); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2 + 300, yy - 24, Math.max(48, bw), 48, 24); g.fill();
      g.fillStyle = v ? "#ffffff" : "#36b37e"; g.font = '900 30px "Montserrat"'; g.textAlign = "left"; g.fillText(tx, v ? -w / 2 + 318 : -w / 2 + 360, yy + 2); });
    g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .9; if (k <= 0) return; const w = 760, h = 330; x = clamp(x, w * .9 / 2 + 24, W - 190 - w * .9 / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 60px "Montserrat"'; g.fillText("Its own skin", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Its own skin").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 60px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Its food", -w / 2 + 40, h / 4 + 30); g.restore(); }
  function glow(x, y, r, a, col) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col || "140,255,120"},${.7 * a})`); gr.addColorStop(1, `rgba(${col || "140,255,120"},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }

  function warnBox(x, y, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 640, h = 100; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#e5484d"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 28); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 44px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⚠ WILD ONES: NO TOUCH", 0, 4); g.restore(); }
  // ---------- Shots ----------
  // 0 Hook + 7 Callback: Frosch groß auf dem Sandwich
  function hookFrame(t, ph, calm) {
    zoo();
    if (!calm) { onLunch(t, { hop: 1, sac: .4 + Math.max(0, Math.sin(t * 9)) * .5, mouth: .5 + Math.max(0, Math.sin(t * 14)) * .5, wide: true, lid: 0, headUp: .15 }, -.55); }
    else { onLunch(t, { sac: .2 + Math.max(0, Math.sin(t * 5)) * .3, lid: .3, headUp: .05, lookAt: K3.camera.position }, -.7);
      place(rudi, RX + .1, RZ, -2.6); poseRudi(rudi, t, { arms: [.15, .25 + Math.sin(t * 3) * .1], spread: .12, mouth: "smile", nod: -.15 }); rudi.noCheck = true; }
    const hp = frogHeadPos();
    if (!calm) frameOn([FR(hp.x - .2, SWY - .03, hp.z - .2, hp.x + .18, SWY + .58, hp.z + .2)], { az: lerp(.5, .42, ph), el: .2, fill: lerp(.8, .86, sm(clamp(ph * 1.5, 0, 1))), dy: -.03, t });
    else frameOn([FR(hp.x - .3, SWY - .12, hp.z - .3, hp.x + .3, hp.y + .22, hp.z + .3), rudiUp(RX, RZ)], { az: lerp(.4, .34, ph), el: .14, fill: lerp(.92, .98, ph), dy: -.1, t });
    draw(); }
  KZ.shot("pHook", (lt, d, t) => { hookFrame(t, lt / d, false); stamp("0% POISON", W * .42, H * .645, (lt + .14) / .2, "#36b37e", -.07); });
  // 1 Opener Notruf: Rudi springt vom Tisch zurück, Telefon am Ohr, Uhr 11:58
  KZ.shot("pPanic", (lt, d, t) => { const ph = lt / d, k = sm(ph); zoo();
    place(rudi, RX + .1 + sm(clamp(ph * 3, 0, 1)) * .3, RZ + .1, -2.5); phone.visible = true; poseRudi(rudi, t, { arms: [.4 + Math.sin(t * 14) * .25, 1.45], spread: .1, mouth: "o", wide: true, lean: .12 + Math.sin(t * 20) * .03, nod: .08 }); rudi.noCheck = true;
    onLunch(t, { wide: true, sac: .2, headUp: .1, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) }, -.2);
    frameOn([FR(SX - .3, TY, SZ - .3, SX + .3, SWY + .3, SZ + .3), rudiUp(RX + .4, RZ + .1)], { az: lerp(.42, .3, k), el: .14, fill: lerp(.95, 1.02, k), dy: -.12, t }); draw();
    sosBanner(W * .42, H * .14, clamp((lt - .02) / .3, 0, 1));
    rudi.head.updateMatrixWorld(true); const [hx, hy] = scr(rudi.head.localToWorld(V(.1, .25, 0)));
    bubble(W * .44, H * .25, "DEADLY FROG!", clamp((lt - .15) / .3, 0, 1), hx, hy - 30, "#e5484d");
    clock(W * .3, H * .6, clamp((lt - .9) / .3, 0, 1), lt < d * .7 ? "58" : "59"); });
  // 2 Ofenhandschuhe + Schutzbrille, dann Frosch antwortet
  KZ.shot("pGear", (lt, d, t) => { const ph = lt / d; zoo();
    if (ph < .45) { const k = ph / .45; place(rudi, RX + .2, RZ, -2.6); mitts.forEach((m) => m.visible = true); goggles.visible = true;
      poseRudi(rudi, t, { arms: [lerp(.3, .75, k) + Math.sin(t * 9) * .05, lerp(.4, .8, k)], spread: .2, mouth: "o", wide: true, nod: -.12 }); rudi.noCheck = true;
      onLunch(t, { lid: .15, headUp: .05, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) }, -.25);
      frameOn([FR(SX - .3, TY, SZ - .3, SX + .3, SWY + .3, SZ + .3), rudiUp(RX + .2, RZ)], { az: lerp(.36, .3, k), el: .12, fill: lerp(.95, 1.0, k), dy: -.08, t }); draw();
      stamp("SAFETY FIRST!", W * .42, H * .2, (lt - .1) / .3, "#ff8a2a", -.06); }
    else { const k = (ph - .45) / .55; place(rudi, RX - .05, RZ, -2.6); mitts.forEach((m) => m.visible = true); goggles.visible = true; poseRudi(rudi, t, { arms: [1.1, 1.2], spread: .2, mouth: "o", wide: true }); rudi.noCheck = true; rudi.root.visible = false;
      onLunch(t, { lid: .35, mouth: Math.max(0, Math.sin(t * 13)) * .8, sac: .2, headUp: .1, lookAt: K3.camera.position }, -.7);
      const hp = frogHeadPos(); frameOn([FR(hp.x - .17, SWY - .03, hp.z - .17, hp.x + .15, hp.y + .1, hp.z + .17)], { az: lerp(.6, .68, k), el: .16, fill: lerp(.8, .86, k), dy: .06, t }); draw();
      const [hx, hy] = scr(frog.head.localToWorld(V(.08, .08, 0))); bubble(W * .42, H * .2, "RELAX, I'M A ZOO FROG.", clamp((k * d * .55 - .05) / .3, 0, 1), hx, hy - 40, "#1d2250"); } });
  // 3 Rate-Frage: Studio, Frosch groß
  function bigFrog(t, k, o, f) { frog.root.visible = true; frog.root.position.set(0, 0, 0); frog.root.rotation.y = -.6; poseFrog(frog, t, Object.assign({ sc: 3.2, lookAt: K3.camera.position }, o || {}));
    f = f || {}; const hp = frogHeadPos();
    frameOn([frog, FR(hp.x - .3, hp.y, hp.z - .3, hp.x + .3, hp.y + .35, hp.z + .3)], { az: lerp(.45, .32, k), el: .16, fill: f.fill || lerp(.8, .86, k), dy: f.dy ?? -.2, t }); draw(); }
  KZ.shot("pQuiz", (lt, d, t) => { studio(); const ph = lt / d; bigFrog(t, sm(ph), { wide: true, headUp: .1, sac: .3 }, { dy: -.3, fill: .72 });
    txt("SKIN OR FOOD?", W * .42, H * .16, 66, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .645, QUIZ, clamp((lt - .2) / .7, 0, 1), {}); });
  // 4 Fakt: kann kein Gift selbst herstellen, Fabrik wird durchgestrichen
  KZ.shot("pFact", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph); bigFrog(t, k, { lid: .2, headUp: -.02, mouth: ph > .5 ? .3 : 0 }, { dy: .25, fill: lerp(.8, .86, k) });
    factory(W * .42, H * .2, clamp(lt / .35, 0, 1), (ph - .35) * d / .4); });
  // 5 Rehook + stärkster Fakt: Ameisen marschieren heran, Zunge schnappt, Haut leuchtet giftgrün
  KZ.shot("pAnts", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph);
    frog.root.visible = true; frog.root.position.set(0, 0, 0); frog.root.rotation.y = -.5;
    const snap = ph > .45 ? Math.max(0, Math.sin(((ph - .45) * d) * 9)) : 0;
    poseFrog(frog, t, { sc: 2.6, wide: ph > .45, headUp: .02, mouth: snap * .9, tongue: snap * .55, lookAt: V(1.6, .1, .5) });
    ants.root.visible = true; ants.root.position.set(-.1 - ((lt * .3) % .14), .01, .45); ants.root.rotation.y = -.4; ants.root.scale.setScalar(1.6);
    const hp = frogHeadPos(); frameOn([frog, FR(hp.x - .2, 0, hp.z - .2, hp.x + 1.1, hp.y + .3, hp.z + .8)], { az: lerp(.5, .4, k), el: lerp(.22, .3, k), fill: lerp(.8, .84, k), dy: -.15, t }); draw();
    if (ph < .35) txt("WHERE FROM?", W * .42, H * .17, 66, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) });
    else recipe(W * .42, H * .17, clamp((ph - .35) * d / .3, 0, 1));
    const [px, py] = scr(hp); glow(px, py + 60, 260, clamp((ph - .55) * 4, 0, 1) * (.6 + Math.sin(t * 8) * .2));
    stamp("ANT POWER!", W * .42, H * .3, (ph - .6) * d / .3, "#9d4edd", -.06); });
  // 6 Auflösung + Fruchtfliegen: Karte EXPECTED/ACTUALLY, dann Balken WILD vs. ZOO
  KZ.shot("pReveal", (lt, d, t) => { const ph = lt / d; studio();
    if (ph < .45) { const k = ph / .45; bigFrog(t, k, { wide: true, headUp: .1 }, { dy: .05, fill: .7 });
      fintCard(W * .42, H * .19, clamp(lt / .5, 0, 1));
      quizTiles(W * .42, H * .63, QUIZ, 1, { reveal: clamp((lt - .3) / .3, 0, 1), correct: 1 }); }
    else { const k = (ph - .45) / .55; frog.root.visible = true; frog.root.position.set(0, 0, 0); frog.root.rotation.y = -.6;
      poseFrog(frog, t, { sc: 2.5, lid: .25, mouth: Math.max(0, Math.sin(t * 6)) * .3, lookAt: V(.9, 1.3, .8) });
      flies.root.visible = true; flies.root.children.forEach((f, i) => { const a = t * 2.2 + i * .9; f.position.set(.42 + Math.cos(a) * .12, .64 + Math.sin(a * 1.3) * .05 + i * .01, .3 + Math.sin(a) * .1); f.rotation.y = -a; }); flies.root.scale.setScalar(2.2);
      const hp = frogHeadPos(); frameOn([frog, FR(hp.x - .2, 0, hp.z - .2, hp.x + .5, hp.y + .4, hp.z + .5)], { az: lerp(.4, .34, k), el: .15, fill: lerp(.74, .78, k), dy: .2, t }); draw();
      bars(W * .42, H * .17, clamp((k * d * .55 - .05) / .3, 0, 1), clamp(k * 1.5, 0, 1));
      stamp("HARMLESS", W * .42, H * .33, (k * d * .55 - .45) / .3, "#36b37e", -.06); } });
  KZ.shot("pLoop", (lt, d, t) => { const ph = lt / d; hookFrame(t, ph, true);
    stamp("LUNCH BUDDY", W * .42, H * .22, (lt - .3) / .3, "#36b37e", -.06);
    if (ph > .35) warnBox(W * .42, H * .125, clamp((ph - .35) * d / .3, 0, 1)); });
})();
