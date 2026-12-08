// 3D-Szene "Why Your Non-Stick Pan Can Kill Your Budgie" (8.12.2026), nur Englisch.
// Wellensittich-Hahn "Kiwi" (Bauteile aus 2026-11-30-budgie-mirror-szenen.js: grüner Körper, gelbes Gesicht, Wellenzeichnung,
// violette Wangenflecken, Kehlpunkte, blaue Wachshaut, Hakenschnabel, langer blaugrüner Schwanz) im Käfig auf der Küchenanrichte.
// Küche: Wand, Fenster, Anrichte mit Kochfeld, Antihaft-Pfanne (glüht), Drehknopf. Opener "livestream": LIVE-Badge, Zuschauer, Countdown.
// Lila Dunst = Cartoon-Darstellung der eigentlich unsichtbaren PTFE-Dämpfe.
// Quellen: Merck Veterinary Manual (PTFE-Gas aus überhitztem Antihaft-Geschirr ab 280 °C / 536 °F, oft plötzlicher Tod),
// VCA Animal Hospitals (Vögel auch im Nebenraum gefährdet, Wellensittiche am empfindlichsten), PMC3276392 (9 Luftsäcke, sehr effiziente Lunge).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = ["Safe next door", "Still in danger"];
  let kiwi, cage, counter, kitchen, pan, rudi, winL, winR;
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

  // ---------- Wellensittich ----------
  function wingTex(base) { return canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.strokeStyle = "#1a1a14"; c.lineWidth = 7;
    for (let r = 0; r < 9; r++) for (let i = 0; i < 7; i++) { const x = i * 40 + (r % 2) * 20, y = 20 + r * 28; c.beginPath(); c.arc(x, y, 16, .15 * PI, .85 * PI); c.stroke(); } }); }
  function makeBudgie() {
    const bM = M(0x6fd14a, { roughness: .8 }), bD = M(0x4fae32, { roughness: .8 }), fM = M(0xffe24a, { roughness: .8 }), blk = M(0x1a1a14, { roughness: .7 });
    const cere = M(0x3d6ee0, { roughness: .4 }), beakM = M(0xe9c983, { roughness: .45 }), cheek = M(0x6a4fd6, { roughness: .6 }), tailM = M(0x2a5fa8, { roughness: .7 }), leg = M(0xb9a7c8, { roughness: .6 });
    const wingM = M(0xffffff, { map: wingTex("#d9e04a"), roughness: .85 });
    const root = new T.Group(), body0 = new T.Group(); root.add(body0);
    const torso = new T.Group(); torso.position.set(0, .16, 0); torso.rotation.z = .28; body0.add(torso);
    torso.add(sph(bM, 0, 0, 0, .085, .135, .085)); torso.add(sph(bD, -.02, .02, 0, .07, .11, .075));
    const tail = new T.Group(); tail.position.set(-.04, -.08, 0); torso.add(tail);
    tail.add(mesh(BOX, tailM, -.02, -.12, 0, .035, .26, .05)); tail.add(mesh(BOX, M(0x2fb0a8, { roughness: .7 }), -.005, -.09, 0, .02, .2, .055));
    const head = new T.Group(); head.position.set(.03, .3, 0); body0.add(head);
    head.add(sph(fM, 0, 0, 0, .085, .08, .08));
    head.add(sph(fM, .03, -.045, 0, .06, .05, .062));
    for (let i = 0; i < 4; i++) { const st = sph(blk, -.045 - i * .006, .035 - i * .022, 0, .012, .006, .07); st.rotation.z = .5; head.add(st); }
    for (const s of [-1, 1]) head.add(sph(cheek, .045, -.055, s * .045, .016, .022, .01));
    for (const z of [-.022, 0, .022]) head.add(sph(blk, .07, -.088, z, .009, .009, .009));
    head.add(sph(cere, .08, .012, 0, .018, .014, .026));
    const beak = new T.Group(); beak.position.set(.088, -.012, 0); head.add(beak);
    beak.add(sph(beakM, 0, 0, 0, .022, .03, .022)); const hk = sph(beakM, .012, -.024, 0, .012, .018, .014); hk.rotation.z = -.5; beak.add(hk);
    const jaw = sph(M(0xd8b56e, { roughness: .45 }), .004, -.03, 0, .014, .01, .016); beak.add(jaw); // Unterschnabel (klappt beim Japsen)
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.045, .022, s * .056); e.rotation.y = -s * .55; head.add(e);
      const ey = K3.eye(.024, { pupil: M(0x120c0c, { roughness: .1 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e); }
    const wings = []; for (const s of [-1, 1]) { const wg = new T.Group(); wg.position.set(-.01, .2, s * .062); body0.add(wg);
      const wm = sph(wingM, -.035, -.03, 0, .06, .105, .018); wm.rotation.z = .35; wg.add(wm); wings.push(wg); }
    const legs = []; for (const s of [-1, 1]) { const l = limb(.011, .06, leg); l.position.set(.01, .06, s * .03); l.add(sph(leg, .015, -.065, 0, .028, .01, .016)); body0.add(l); legs.push(l); }
    return { root, body: body0, torso, head, eyes, wings, legs, tail, beak, jaw };
  }
  // o: {flap, puff, sc, lookAt, lid, hop, gasp, tiltHead, shiver, wide, lean}
  function poseBudgie(B, t, o) {
    o = o || {}; const sh = o.shiver ? Math.sin(t * 50) * .006 * o.shiver : 0, gp = o.gasp ? Math.max(0, Math.sin(t * 9)) * o.gasp : 0;
    B.head.position.set(.03 + sh + gp * .012, .3 + gp * .01, 0);
    B.head.rotation.set(0, 0, (o.tiltHead || 0) + gp * .22 + Math.sin(t * 2.3) * .05);
    B.jaw.position.y = -.03 - gp * .018;
    const pf = o.puff || 1; B.torso.scale.set(pf, pf * .97, pf);
    B.wings.forEach((w, i) => { const s = i ? 1 : -1; w.position.y = o.flap ? .24 : .2; w.position.z = s * .062 * pf; w.rotation.set(s * (o.flap ? (1.0 + Math.sin(t * 30 + i) * .7) * o.flap : .05), 0, o.flap ? -.7 : 0); });
    B.tail.rotation.z = Math.sin(t * 3) * .05 + (o.flap ? Math.sin(t * 20) * .1 : 0);
    B.body.position.y = (o.hop ? Math.abs(Math.sin(t * 8)) * .05 : 0) + Math.sin(t * 3) * .003;
    B.body.position.x = sh; B.body.rotation.z = o.lean || 0;
    const lid = o.lid ?? (Math.sin(t * 1.6 + 1) > .985 ? .85 : 0);
    B.eyes.forEach((e) => e.scale.set(1, Math.max(.08, 1 - lid) * (o.wide ? 1.15 : 1), 1));
    B.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { B.root.updateMatrixWorld(true); K3.aimEyes(B.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .5); }
  }

  // ---------- Küche ----------
  const TY = .9, CX = -.55, CZ = -.85, SX = .2, SZ = -.5; // Anrichte-Höhe, Käfig-Platz, Herdplatte
  function makeKitchen() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const tile = canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#f3efe6" : "#d9cfc0"; c.fillRect(i * 64, j * 64, 64, 64); } });
    tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(10, 10);
    const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ map: tile, roughness: .7 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; r.add(floor);
    r.add(mesh(BOX, M(0xbfe3df, { roughness: .9 }), 0, 2.5, -1.3, 30, 5, .2)); // mintgrüne Wand
    const spl = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#cfd8dc"; c.lineWidth = 3; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    const sp = new T.Mesh(new T.PlaneGeometry(4, .7), new T.MeshStandardMaterial({ map: spl, roughness: .5 })); sp.position.set(.1, TY + .35, -1.19); r.add(sp); // Fliesenspiegel
    // Fenster über dem Käfig, zwei Flügel (gehen beim Tipp auf)
    const fr = M(0xffffff, { roughness: .5 }), wx = -.55, wy = 2.05;
    r.add(mesh(BOX, fr, wx, wy, -1.18, 1.3, 1.05, .06));
    const sky = canvasTex(256, 200, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7cc4ff"); gr.addColorStop(1, "#d6efff"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(w * .3, h * .5, 50, 18, 0, 0, 7); c.fill(); c.fillStyle = "#67c46a"; c.fillRect(0, h * .82, w, h * .18); });
    const glassM = new T.MeshBasicMaterial({ map: sky }); const pane = new T.Mesh(new T.PlaneGeometry(1.18, .93), glassM); pane.position.set(wx, wy, -1.14); r.add(pane);
    const wing = (s) => { const p = new T.Group(); p.position.set(wx + s * .59, wy, -1.12); r.add(p); const f = M(0xffffff, { roughness: .5 });
      p.add(mesh(BOX, f, -s * .295, .45, 0, .59, .05, .04)); p.add(mesh(BOX, f, -s * .295, -.45, 0, .59, .05, .04)); p.add(mesh(BOX, f, -s * .57, 0, 0, .05, .93, .04)); p.add(mesh(BOX, f, -s * .02, 0, 0, .05, .93, .04));
      const gl = new T.Mesh(new T.PlaneGeometry(.54, .86), new T.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: .35, roughness: .05 })); gl.position.set(-s * .295, 0, .005); p.add(gl); return p; };
    winL = wing(-1); winR = wing(1);
    // Hängeschrank rechts
    r.add(mesh(BOX, M(0xf4a259, { roughness: .6 }), 1.25, 2.15, -1.0, 1.1, .8, .5));
    for (const x of [.98, 1.52]) r.add(sph(M(0xffffff, { roughness: .3 }), x, 1.9, -.74, .03));
    // Topfpflanze links
    const pot = new T.Group(); pot.position.set(-2.1, 0, -.9); r.add(pot); pot.add(mesh(new T.CylinderGeometry(.22, .18, .4, 24), M(0xe0603c, { roughness: .7 }), 0, .2, 0));
    for (let i = 0; i < 7; i++) { const lf = sph(M(0x36b37e, { roughness: .8 }), Math.cos(i * .9) * .18, .62 + (i % 3) * .18, Math.sin(i * .9) * .18, .1, .3, .05); lf.rotation.z = Math.cos(i * .9) * .5; lf.rotation.x = Math.sin(i * .9) * .5; pot.add(lf); }
    return r;
  }
  function makeCounter() { const root = new T.Group(); const top = M(0xf7f4ec, { roughness: .5 }), cab = M(0x4a8fe0, { roughness: .6 });
    root.add(mesh(BOX, top, .1, TY - .03, -.75, 3.2, .06, .95)); root.add(mesh(BOX, cab, .1, (TY - .06) / 2, -.78, 3.1, TY - .06, .85));
    for (const x of [-1, -.2, .6, 1.4]) root.add(mesh(BOX, M(0x3a78c8, { roughness: .6 }), x, (TY - .06) / 2, -.35, .7, TY - .2, .02));
    for (const x of [-1, -.2, .6, 1.4]) root.add(sph(M(0xffd23f, { metalness: .6, roughness: .3 }), x + .28, TY - .2, -.33, .025));
    // Kochfeld (schwarzes Glas) mit Herdplatte, Glühring und Drehknopf
    root.add(mesh(BOX, M(0x1d1f26, { roughness: .2, metalness: .3 }), SX, TY + .005, SZ, .7, .012, .46));
    const ringM = new T.MeshStandardMaterial({ color: 0x3a1010, emissive: 0xff3a10, emissiveIntensity: 0, roughness: .4 });
    const ring = new T.Mesh(new T.TorusGeometry(.2, .018, 10, 40), ringM); ring.rotation.x = -PI / 2; ring.position.set(SX, TY + .014, SZ); root.add(ring);
    const knob = new T.Group(); knob.position.set(SX + .3, TY - .12, -.25); root.add(knob);
    knob.add(mesh(new T.CylinderGeometry(.06, .06, .05, 24), M(0xe9ecef, { metalness: .5, roughness: .3 }), 0, 0, .02)).rotation.x = PI / 2;
    const nub = mesh(BOX, M(0xe5484d, { roughness: .4 }), 0, .035, .05, .018, .05, .02); knob.add(nub);
    return { root, ringM, knob, ring };
  }
  function makePan() { const root = new T.Group(); const blkM = new T.MeshStandardMaterial({ color: 0x2a2c33, emissive: 0xff3a00, emissiveIntensity: 0, roughness: .35, metalness: .2 });
    const dish = mesh(new T.CylinderGeometry(.24, .2, .07, 40, 1, true), M(0x8a8f99, { metalness: .7, roughness: .3 }), 0, .035, 0); dish.material.side = T.DoubleSide; root.add(dish);
    const bottom = mesh(new T.CylinderGeometry(.2, .2, .012, 40), blkM, 0, .008, 0); root.add(bottom);
    const handle = mesh(BOX, M(0x1a1a1a, { roughness: .6 }), .42, .06, 0, .34, .035, .05); handle.rotation.z = .12; root.add(handle);
    return { root, blkM };
  }

  // ---------- Käfig (vereinfacht aus dem Spiegel-Video) ----------
  const CW = .8, CD = .45, CH = .85, TH = .07, PERCH = .36;
  function makeCage() { const root = new T.Group(); const tray = M(0x2fb0a8, { roughness: .45 }), wire = M(0xf2f4f6, { metalness: .6, roughness: .3 });
    root.add(mesh(BOX, tray, 0, TH / 2, 0, CW, TH, CD)); root.add(mesh(BOX, M(0xfff4dc, { roughness: 1 }), 0, TH + .005, 0, CW - .05, .015, CD - .05));
    const bar = (x, z, r) => { const b = mesh(CYL, wire, x, TH + CH / 2, z, r, CH, r); b.castShadow = false; root.add(b); return b; };
    for (let i = 0; i <= 10; i++) bar(-CW / 2 + i * CW / 10, -CD / 2, .006);
    const side = []; for (const s of [-1, 1]) for (let i = 0; i <= 6; i++) side.push(bar(s * CW / 2, -CD / 2 + i * CD / 6, .006));
    const front = []; for (let i = 0; i <= 8; i++) front.push(bar(-CW / 2 + i * CW / 8, CD / 2, .007));
    { const y = TH + CH; for (const z of [-CD / 2, CD / 2]) root.add(mesh(BOX, wire, 0, y, z, CW, .018, .018)); for (const s of [-1, 1]) root.add(mesh(BOX, wire, s * CW / 2, y, 0, .018, .018, CD));
      const dome = mesh(new T.SphereGeometry(.5, 24, 10, 0, 2 * PI, 0, PI / 2), M(0xf2f4f6, { metalness: .6, roughness: .3, wireframe: true }), 0, y, 0, CW, .3, CD); dome.castShadow = false; root.add(dome); }
    const perch = mesh(new T.CylinderGeometry(.018, .018, CW - .02, 16), M(0xb98a52, { roughness: .8 }), 0, TH + PERCH, 0); perch.rotation.z = PI / 2; root.add(perch);
    root.add(mesh(new T.CylinderGeometry(.07, .055, .05, 20), M(0xffc928, { roughness: .4 }), -.26, TH + .03, .08));
    return { root, front, side };
  }

  K3.onBuild(() => {
    rudi = K3.rudi; kiwi = actor(makeBudgie(), "Kiwi"); counter = actor(makeCounter(), "Anrichte"); cage = actor(makeCage(), "Kaefig"); pan = actor(makePan(), "Pfanne");
    for (const a of [counter, cage, pan]) a.noCheck = true;
    kitchen = makeKitchen();
  });
  function reset() { kiwi.root.rotation.set(0, 0, 0); kiwi.root.position.set(0, 0, 0); kiwi.root.scale.setScalar(1); kiwi.noCheck = false; kiwi.noBlob = false;
    rudi.root.visible = false; rudi.noCheck = false; pan.root.scale.setScalar(1); pan.root.rotation.set(0, 0, 0); pan.noBlob = false;
    cage.front.forEach((b) => b.visible = true); cage.side.forEach((b) => b.visible = true); winL.rotation.y = 0; winR.rotation.y = 0; }
  function inKitchen() { begin("yard"); K3.yard.visible = false; kitchen.visible = true; K3.hemi.intensity = .85; const bg = 0xe6f4f1; K3.scene.background = new T.Color(bg).convertSRGBToLinear(); K3.scene.fog = new T.Fog(bg, 16, 40); reset(); }
  function studio() { begin("studio"); kitchen.visible = false; reset(); K3.studio.children.forEach((c) => { if (c.material && c.material.emissive && c.scale.x < .1) c.visible = false; }); }
  function heat(h) { counter.ringM.emissiveIntensity = 2.2 * h; pan.blkM.emissiveIntensity = 2.6 * h; counter.knob.rotation.z = -h * 2.4; }
  function setKitchen(h) { place(counter, 0, 0, 0); counter.ring.position.set(SX, TY + .014, SZ); place(cage, CX, CZ, 0); cage.root.position.y = TY; place(pan, SX, SZ, 0); pan.root.position.y = TY + .012; heat(h); }
  const perchY = () => TY + TH + PERCH + .018;
  function onPerch(B, x, t, o, ry) { B.root.visible = true; B.root.position.set(CX + x, perchY(), CZ); B.root.rotation.set(0, ry || 0, 0); poseBudgie(B, t, o); B.noCheck = true; }
  function open() { cage.front.forEach((b) => b.visible = false); cage.side.forEach((b) => b.visible = false); }
  const kiwiFR = () => FR(CX - .1, perchY() - .02, CZ - .1, CX + .14, perchY() + .38, CZ + .1);
  const stoveFR = () => FR(SX - .3, TY, SZ - .25, SX + .45, TY + .3, SZ + .2);
  const rudiUp = () => FR(SX + .45, TY + .2, -.35, SX + 1.0, 2.35, .25);
  const winFR = () => FR(-1.2, 1.5, -1.2, .1, 2.6, -1.1);
  function beakScr(B) { B.beak.updateMatrixWorld(true); return scr(B.beak.localToWorld(V(.02, -.02, 0))); }
  function panScr() { pan.root.updateMatrixWorld(true); return scr(pan.root.localToWorld(V(0, .08, 0))); }

  // ---------- 2D-Overlays ----------
  // Lila Dunst: weiche Schwaden, die von (x0,y0) nach (x1,y1) ziehen und um das Ziel kreisen
  function haze(x0, y0, x1, y1, t, a, n) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); n = n || 16;
    for (let i = 0; i < n; i++) { const q = (t * .45 + i / n) % 1, wob = Math.sin(t * 2.2 + i * 1.7);
      const x = lerp(x0, x1, sm(q)) + wob * 70 * q, y = lerp(y0, y1, sm(q)) + Math.cos(t * 1.8 + i) * 50 * q - Math.sin(q * PI) * 120, r = 50 + q * 90 + (i % 3) * 20;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(185,105,255,${.5 * a * Math.min(1, q * 5) * (1 - q * .5)})`); gr.addColorStop(1, "rgba(190,120,255,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.restore(); }
  function hot(x, y, r, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter"; const fl = 1 + Math.sin(KZ.t * 13) * .06;
    const gr = g.createRadialGradient(x, y, 0, x, y, r * fl); gr.addColorStop(0, `rgba(255,120,40,${.75 * a})`); gr.addColorStop(.45, `rgba(255,60,10,${.35 * a})`); gr.addColorStop(1, "rgba(255,40,0,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * fl, r * .55 * fl, 0, 0, 7); g.fill(); g.restore(); }
  function liveBadge(x, y, viewers, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#e5484d"; g.beginPath(); g.roundRect(-10, -36, 172, 72, 18); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(24, 0, 11 + Math.sin(KZ.t * 8) * 2, 0, 7); g.fill();
    g.font = '900 40px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("LIVE", 44, 3);
    g.fillStyle = "rgba(29,34,80,.9)"; g.beginPath(); g.roundRect(170, -36, 200, 72, 18); g.fill(); g.fillStyle = "#ffffff"; g.font = '900 34px "Montserrat"'; g.fillText("👁 " + viewers.toLocaleString("en-US"), 188, 3); g.restore(); }
  function timer(x, y, secs, a, head) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.94)"; g.beginPath(); g.roundRect(-140, -78, 280, 156, 30); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 7; g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 26px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(head, 0, -44);
    g.fillStyle = "#ffd23f"; g.font = '900 72px "Montserrat"'; g.fillText("0:" + String(secs).padStart(2, "0"), 0, 18); g.restore(); }
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 54px "Montserrat"'; const w = g.measureText(s).width + 70, h = 110; x = clamp(x, w / 2 + 30, W - 200 - w / 2); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function thermo(x, y, v, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), hh = 520; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-70, -hh / 2 - 40, 140, hh + 130, 50); g.fill();
    g.fillStyle = "rgba(255,255,255,.2)"; g.beginPath(); g.roundRect(-22, -hh / 2, 44, hh, 22); g.fill();
    const col = v > .8 ? "#ff3a10" : "#ffb020"; g.fillStyle = col; g.beginPath(); g.roundRect(-22, hh / 2 - hh * clamp(v, .04, 1), 44, hh * clamp(v, .04, 1), 22); g.fill();
    g.beginPath(); g.arc(0, hh / 2 + 34, 44, 0, 7); g.fill();
    const ty = hh / 2 - hh * .8; g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.beginPath(); g.moveTo(-40, ty); g.lineTo(40, ty); g.stroke(); g.restore();
    txt("280°C", x + 175, y + (ty - 18) * k, 52, v > .8 ? "#ff6b6b" : "#ffffff", { stroke: 12, a: clamp(a, 0, 1) });
    txt("536°F", x + 175, y + (ty + 38) * k, 40, "#ffd23f", { stroke: 10, a: clamp(a, 0, 1) }); }
  // Luftsäcke als halb durchsichtige Ballons um den Rumpf, Partikel werden zum Schnabel gezogen
  function airSacs(cx, cy, s, t, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1);
    const pts = [[-.9, -.6], [-.2, -1.0], [.55, -.8], [-1.1, .15], [.95, -.05], [-.75, .8], [.1, .95], [.8, .7], [0, 0]];
    pts.forEach(([px, py], i) => { const br = 1 + Math.sin(t * 5 + i) * .08, x = cx + px * s, y = cy + py * s, r = s * (i === 8 ? .42 : .36) * br * easeBack(clamp(a * 2 - i * .08, 0, 1));
      if (r <= 0) return; g.fillStyle = "rgba(110,200,255,.38)"; g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); });
    g.restore(); }
  function suck(x0, y0, tx, ty, t, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 18; i++) { const q = (t * 1.3 + i / 18) % 1, ang = i * 2.39, R = 330 * (1 - q); const x = tx + Math.cos(ang) * R + (x0 - tx) * .0, y = ty + Math.sin(ang) * R * .8;
      g.globalAlpha = a * Math.min(1, q * 4) * .9; g.fillStyle = i % 2 ? "#c77dff" : "#9d4edd"; g.beginPath(); g.arc(x, y, 14 - q * 6, 0, 7); g.fill(); } g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .66; if (k <= 0) return; const w = 760, h = 330; x = clamp(x, w * .66 / 2 + 24, W - 190 - w * .66 / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 56px "Montserrat"'; g.fillText("Safe next door", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Safe next door").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 54px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Fumes go through walls", -w / 2 + 40, h / 4 + 28); g.restore(); }
  // Grundriss: Küche links (Pfanne), Nebenzimmer rechts (Käfig), Tür dazwischen; Dunst zieht mit f (0..1) hinüber
  function floorPlan(cx, cy, f, t, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 640, h = 300; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(cx, cy); g.scale(k, k);
    g.fillStyle = "#f7f4ec"; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = "#1d2250"; g.lineWidth = 14; g.strokeRect(-w / 2, -h / 2, w, h);
    g.beginPath(); g.moveTo(0, -h / 2); g.lineTo(0, 30); g.moveTo(0, 110); g.lineTo(0, h / 2); g.stroke(); // Wand mit Tür
    g.fillStyle = "#1d2250"; g.font = '900 30px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("KITCHEN", -w / 4, -h / 2 + 40); g.fillText("NEXT ROOM", w / 4, -h / 2 + 40);
    g.font = '64px sans-serif'; g.fillText("🍳", -w / 4, 30); g.fillText("🐦", w / 4, 30);
    for (let i = 0; i < 14; i++) { const reach = i < 7 ? 1 : f; const q = (t * .4 + i / 14) % 1; const x = -w / 4 + (i < 7 ? Math.sin(i * 2 + t) * 100 : lerp(0, w / 2 - 30, (i - 7) / 7) * reach + Math.sin(t * 2 + i) * 20), y = -10 + Math.cos(i * 3 + t * 1.5) * 80;
      if (i >= 7 && f <= 0) continue; const gr = g.createRadialGradient(x, y, 0, x, y, 70); gr.addColorStop(0, `rgba(170,90,255,${.45 * (i < 7 ? 1 : f) * (1 - q * .3)})`); gr.addColorStop(1, "rgba(170,90,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 70, 0, 7); g.fill(); }
    g.restore(); }

  // ---------- Shots ----------
  // 0 Hook + 7 Callback: Kiwi groß im offenen Käfig, Dunst zieht von der glühenden Pfanne heran
  function hookFrame(t, ph, o) { o = o || {}; inKitchen(); setKitchen(o.calm ? 0 : 1); open();
    if (o.calm) { winL.rotation.y = -1.1; winR.rotation.y = 1.1; }
    onPerch(kiwi, .02, t, o.calm ? { puff: 1.12, tiltHead: .15 + Math.sin(t * 2) * .08, lid: .35, lookAt: K3.camera.position, _ry: 1 } : { flap: 1.4, gasp: 1, wide: true, hop: true, lookAt: K3.camera.position }, -2.2);
    pan.root.position.x = SX - .08; pan.root.position.z = SZ - .05; counter.ring.position.set(SX - .08, TY + .014, SZ - .05); frameOn([kiwi, kiwiFR(), FR(SX - .32, TY, SZ - .29, SX + .2, TY + .07, SZ + .19)], { az: lerp(-.7, -.6, ph), el: .2, fill: lerp(1.1, 1.18, sm(clamp(ph * 2, 0, 1))), dy: .02, t }); draw();
    const [px, py] = panScr(); if (!o.calm) { hot(px, py, 260, 1); const [bx, by] = beakScr(kiwi); haze(px, py, bx + 110, by + 90, t, 1.2, 20); } }
  KZ.shot("pHook", (lt, d, t) => { const ph = lt / d; hookFrame(t, ph);
    stamp("COUGH!", W * .58, H * .4, (lt + .02) / .2, "#9d4edd", -.07); });
  // 1 Livestream: Rudi dreht die leere Pfanne auf MAX, LIVE-Badge, Zuschauer, Countdown 60
  KZ.shot("pLive", (lt, d, t) => { inKitchen(); const ph = lt / d, k = sm(ph); setKitchen(clamp(ph * 1.6, 0, 1));
    place(rudi, SX + .72, -.05, PI + .6); poseRudi(rudi, t, { arms: [.15, .55 + Math.sin(t * 6) * .08], spread: .05, mouth: "smile", nod: .05, wide: true });
    onPerch(kiwi, .02, t, { lookAt: V(SX, TY + .1, SZ), tiltHead: .1 }, -.35);
    rudi.noCheck = true; frameOn([rudiUp(), stoveFR(), kiwiFR()], { az: lerp(.3, .2, k), el: .3, fill: lerp(.98, 1.04, k), dy: 0, t }); draw();
    { const [px, py] = panScr(); hot(px, py, 220, clamp(ph * 1.6, 0, 1)); }
    liveBadge(80, 300, 1204 + Math.floor(lt * 140), clamp((lt - .05) / .25, 0, 1));
    timer(W * .2, H * .6, 60 - Math.floor(lt * 1.2), clamp((lt - .3) / .3, 0, 1), "SPEED PANCAKES");
    stamp("MAX HEAT!", W * .42, H * .25, (lt - .6) / .3, "#ff6b1a", -.06);
    if (ph > .55) { const [px, py] = panScr(); haze(px, py, px - 80, py - 400, t, clamp((ph - .55) / .3, 0, 1) * .7, 8); } });
  // 2 Dialog: Kiwi japst (Sprechblase), Schnitt auf Rudi am Herd: "Relax, no smoke!"
  KZ.shot("pGasp", (lt, d, t) => { inKitchen(); const ph = lt / d; setKitchen(1);
    if (ph < .52) { const k = ph / .52; open();
      onPerch(kiwi, .02, t, { gasp: 1.2, wide: true, shiver: .7, puff: 1.05, lookAt: K3.camera.position }, -.6);
      frameOn([kiwi, kiwiFR()], { az: lerp(-.25, -.4, k), el: .1, fill: lerp(.9, .98, k), dy: .1, t }); draw();
      const [bx, by] = beakScr(kiwi); haze(W + 60, by + 150, bx, by, t, 1.1, 14);
      bubble(W * .42, H * .22, "I CAN'T BREATHE!", clamp((lt - .05) / .3, 0, 1), bx - 20, by - 150, "#9d4edd"); }
    else { const k = (ph - .52) / .48;
      place(rudi, SX + .72, -.05, PI + .9); poseRudi(rudi, t, { arms: [.7, .7], spread: .55, mouth: "smile", nod: -.06, tilt: .05 });
      onPerch(kiwi, .02, t, { gasp: .8, wide: true, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) }, -.35);
      rudi.noCheck = true; frameOn([rudiUp(), stoveFR(), kiwiFR()], { az: lerp(.36, .28, k), el: .22, fill: lerp(1.0, 1.05, k), dy: 0, t }); draw();
      rudi.head.updateMatrixWorld(true); const [hx, hy] = scr(rudi.head.localToWorld(V(.1, .1, 0)));
      bubble(W * .42, H * .2, "RELAX, NO SMOKE!", clamp((k * d * .48 - .05) / .3, 0, 1), hx, hy - 60, "#1d2250");
      const [px, py] = panScr(); hot(px, py, 220, 1); const [kx, ky] = beakScr(kiwi); haze(px, py, kx, ky, t, .9, 12); } });
  // 3 Rate-Frage: Studio, Kiwi groß, Kacheln
  function quizKiwi(t, k, o) { kiwi.root.visible = true; kiwi.root.position.set(0, 0, 0); kiwi.root.rotation.y = -.5; poseBudgie(kiwi, t, Object.assign({ sc: 3.4, tiltHead: Math.sin(t * 2) * .1, lookAt: K3.camera.position }, o || {}));
    frameOn([kiwi], { az: lerp(.35, .2, k), el: .12, fill: lerp(.62, .68, k), dy: -.36, t }); draw(); }
  KZ.shot("pQuiz", (lt, d, t) => { studio(); const ph = lt / d; quizKiwi(t, sm(ph), { wide: true });
    txt("SAFE NEXT DOOR?", W * .42, H * .15, 62, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .56, QUIZ, clamp((lt - .2) / .7, 0, 1), {}); });
  // 4 Fakt: Studio, große glühende Pfanne auf dem Sockel, Thermometer steigt über 280 °C, lila Dämpfe steigen auf
  KZ.shot("pFumes", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph);
    pan.root.visible = true; pan.root.position.set(.15, .02, 0); pan.root.scale.setScalar(3.2); pan.root.rotation.set(0, -.3, 0); const v = clamp(ph * 1.9, 0, 1); pan.blkM.emissiveIntensity = 2.6 * v;
    frameOn([pan], { az: lerp(.2, .05, k), el: lerp(.5, .42, k), fill: lerp(.8, .86, k), dy: .1, t }); draw();
    const [px, py] = panScr(); hot(px, py + 20, 330, v);
    thermo(W * .12, H * .4, v, clamp(lt / .3, 0, 1));
    if (v > .7) haze(px, py + 20, px + 60, py - 700, t, clamp((v - .7) / .2, 0, 1) * 1.4, 16);
    stamp("INVISIBLE!", W * .56, H * .17, (ph - .35) * d / .3, "#9d4edd", -.06);
    txt("no smell · no smoke", W * .56, H * .245, 54, "#ffffff", { stroke: 10, a: clamp((ph - .45) * d / .3, 0, 1) }); });
  // 5 Rehook + stärkster Fakt: "Why is Rudi fine?" -> Röntgenblick: 9 Luftsäcke saugen alles ein
  KZ.shot("pLungs", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph);
    kiwi.root.visible = true; kiwi.root.position.set(0, 0, 0); kiwi.root.rotation.y = -.35; poseBudgie(kiwi, t, { sc: 3.6, wide: ph > .4, gasp: ph > .4 ? .6 : 0, lookAt: K3.camera.position });
    frameOn([kiwi], { az: lerp(.3, .1, k), el: .1, fill: lerp(.6, .7, k), dy: -.2, t }); draw();
    if (ph < .42) txt("WHY IS RUDI FINE?", W * .42, H * .2, 62, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) });
    kiwi.torso.updateMatrixWorld(true); const [cx, cy] = scr(kiwi.torso.localToWorld(V(0, .02, 0))); const [bx, by] = beakScr(kiwi);
    const xa = clamp((ph - .35) * d / .4, 0, 1); airSacs(cx, cy, 150, t, xa); suck(bx, by, bx, by, t, xa);
    stamp("9 AIR SACS", W * .42, H * .125, (ph - .42) * d / .3, "#2f6fd0", -.06); });
  // 6 Auflösung: Kacheln (B), Grundriss mit Dunst ins Nebenzimmer + EXPECTED/ACTUALLY, dann Tipp in der Küche
  KZ.shot("pReveal", (lt, d, t) => { const ph = lt / d;
    if (ph < .4) { studio(); const q = ph / .4;
      if (q < .42) { quizKiwi(t, .9, { wide: true }); quizTiles(W * .42, H * .56, QUIZ, 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 1 }); }
      else { pan.root.visible = true; pan.root.position.set(.15, .02, 0); pan.root.scale.setScalar(3.2); pan.root.rotation.set(0, -.3, 0); pan.blkM.emissiveIntensity = 2.6;
        frameOn([pan], { az: .1, el: .45, fill: .55, dy: 1.15, t }); draw(); { const [px, py] = panScr(); hot(px, py + 20, 280, 1); }
        floorPlan(W * .42, H * .24, clamp((q - .42) / .35, 0, 1), t, clamp((q - .42) * d / .25, 0, 1)); fintCard(W * .42, H * .43, clamp((q - .5) * d * .4 / .35, 0, 1)); }
      return; }
    inKitchen(); const k = (ph - .4) / .6; setKitchen(clamp(.6 - k * 2, 0, 1)); winL.rotation.y = -1.1 * sm(clamp(k * 2, 0, 1)); winR.rotation.y = 1.1 * sm(clamp(k * 2, 0, 1));
    place(rudi, SX + .72, -.05, PI + .6); poseRudi(rudi, t, { arms: [.15, 1.0], spread: .05, mouth: "o", nod: -.08 });
    onPerch(kiwi, .02, t, { puff: 1.05, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) }, -.35);
    rudi.noCheck = true; frameOn([rudiUp(), stoveFR(), kiwiFR(), FR(-1.2, 1.6, -1.2, .1, 2.5, -1.1)], { az: lerp(.24, .3, k), el: .12, fill: lerp(.98, 1.03, k), dy: 0, t }); draw();
    stamp("OFF!", W * .2, H * .42, (k * d * .6 - .05) / .25, "#36b37e", -.06);
    infoCard(W * .42, H * .2, 760, 180, sm(clamp(k * d * .6 / .35, 0, 1)), "TIP", "#36b37e", ["Never heat a pan empty", "Birds out of the kitchen"], 40); });
  // 7 Callback: Hook-Einstellung, aber Herd aus, Fenster offen, Kiwi zufrieden
  KZ.shot("pLoop", (lt, d, t) => { const ph = lt / d; hookFrame(t, 1 - ph * .9, { calm: true });
    stamp("AIR OK!", W * .58, H * .4, (lt - .15) / .3, "#36b37e", -.06); });

  window.__budgiePan = true;
})();
