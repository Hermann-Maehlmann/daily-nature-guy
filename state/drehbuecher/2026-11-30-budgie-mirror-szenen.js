// 3D-Szene "Why This Mirror Is Making Your Budgie Sick" / "Warum der Spiegel deinen Wellensittich krank macht" (30.11.2026), zweisprachig: Bildtexte als L("EN", "DE").
// Wellensittich-Hahn "Pieps" (grüner Körper, gelbes Gesicht, schwarz-gelbe Wellenzeichnung an Nacken und Flügeln, violett-blaue Wangenflecken,
// schwarze Kehlpunkte, blaue Wachshaut, hornfarbener Hakenschnabel, langer blaugrüner Schwanz) + blauer Kumpel für den Tipp.
// Käfig auf der Anrichte im Wohnzimmer (Raum aus dem Hamster-Video), Spiegel mit Glöckchen. Das Spiegelbild ist eine zweite, gespiegelte
// Figur hinter dem halb durchsichtigen Glas, per Clipping auf den Spiegelrahmen begrenzt.
// Opener-Stil "hochzeit": Rudi verheiratet Pieps mit einem Spiegel.
// Quelle: Deutscher Tierschutzbund, Broschüre "Haltung von Wellensittichen": "Ein Wellensittich ist nicht in der Lage, sich selbst im Spiegel zu erkennen.
// Er hält das Spiegelbild für einen anderen Vogel und versucht, diesen zu füttern ... So würgt das Tier immer wieder Körner aus seinem Kropf hervor.
// Da es sie nicht los wird, schluckt es sie wieder herunter ... es kommt zu Kropfentzündungen ..., die sogar tödlich enden können."
// (EN-Fassung derselben Seite: "This causes severe irritation to the crop, leading to crop inflammation ... which can even be fatal.")
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const L = window.L || ((en) => en);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => [L("A  A love song", "A  Ein Liebeslied"), L("B  Thrown-up seeds", "B  Hochgewürgte Körner"), L("C  A feather", "C  Eine Feder")];
  let pieps, refl, buddy, cage, table, room, held, rudi;
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

  // ---------- Wellensittich ----------
  function wingTex(base) { return canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.strokeStyle = "#1a1a14"; c.lineWidth = 7;
    for (let r = 0; r < 9; r++) for (let i = 0; i < 7; i++) { const x = i * 40 + (r % 2) * 20, y = 20 + r * 28; c.beginPath(); c.arc(x, y, 16, .15 * PI, .85 * PI); c.stroke(); } }); }
  function makeBudgie(o) {
    o = o || {}; const body = o.body ?? 0x6fd14a, bodyD = o.bodyD ?? 0x4fae32, face = o.face ?? 0xffe24a;
    const bM = M(body, { roughness: .8 }), bD = M(bodyD, { roughness: .8 }), fM = M(face, { roughness: .8 }), blk = M(0x1a1a14, { roughness: .7 });
    const cere = M(0x3d6ee0, { roughness: .4 }), beakM = M(0xe9c983, { roughness: .45 }), cheek = M(0x6a4fd6, { roughness: .6 }), tailM = M(o.tail ?? 0x2a5fa8, { roughness: .7 }), leg = M(0xb9a7c8, { roughness: .6 });
    const wingM = M(0xffffff, { map: wingTex(o.wing ?? "#d9e04a"), roughness: .85 });
    const root = new T.Group(), body0 = new T.Group(); root.add(body0);
    const torso = new T.Group(); torso.position.set(0, .16, 0); torso.rotation.z = .28; body0.add(torso);
    torso.add(sph(bM, 0, 0, 0, .085, .135, .085)); torso.add(sph(bD, -.02, .02, 0, .07, .11, .075));
    // Schwanz: lang, schmal, schräg nach hinten unten
    const tail = new T.Group(); tail.position.set(-.04, -.08, 0); torso.add(tail);
    const tl = mesh(BOX, tailM, -.02, -.12, 0, .035, .26, .05); tail.add(tl); const tl2 = mesh(BOX, M(0x2fb0a8, { roughness: .7 }), -.005, -.09, 0, .02, .2, .055); tail.add(tl2);
    const head = new T.Group(); head.position.set(.03, .3, 0); body0.add(head);
    head.add(sph(fM, 0, 0, 0, .085, .08, .08));
    head.add(sph(fM, .03, -.045, 0, .06, .05, .062)); // gelbe Maske / Kehle
    for (let i = 0; i < 4; i++) { const st = sph(blk, -.045 - i * .006, .035 - i * .022, 0, .012, .006, .07); st.rotation.z = .5; head.add(st); } // Wellen am Hinterkopf
    for (const s of [-1, 1]) head.add(sph(cheek, .045, -.055, s * .045, .016, .022, .01)); // Wangenflecken
    for (const z of [-.022, 0, .022]) head.add(sph(blk, .07, -.088, z, .009, .009, .009)); // Kehlpunkte
    head.add(sph(cere, .08, .012, 0, .018, .014, .026)); // Wachshaut (blau = Hahn)
    const beak = new T.Group(); beak.position.set(.088, -.012, 0); head.add(beak);
    beak.add(sph(beakM, 0, 0, 0, .022, .03, .022)); const hk = sph(beakM, .012, -.024, 0, .012, .018, .014); hk.rotation.z = -.5; beak.add(hk);
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.045, .022, s * .056); e.rotation.y = -s * .55; head.add(e);
      const ey = K3.eye(.024, { pupil: M(0x120c0c, { roughness: .1 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e); }
    const wings = []; for (const s of [-1, 1]) { const wg = new T.Group(); wg.position.set(-.01, .2, s * .062); body0.add(wg);
      const wm = sph(wingM, -.035, -.03, 0, .06, .105, .018); wm.rotation.z = .35; wg.add(wm); wings.push(wg); }
    const legs = []; for (const s of [-1, 1]) { const l = limb(.011, .06, leg); l.position.set(.01, .06, s * .03); l.add(sph(leg, .015, -.065, 0, .028, .01, .016)); body0.add(l); legs.push(l); }
    return { root, body: body0, torso, head, eyes, wings, legs, tail, beak };
  }
  // o: {kiss, bob, flap, puff, sc, lookAt, lid, hop, turn, tiltHead, shiver}
  function poseBudgie(B, t, o) {
    o = o || {};
    const kiss = o.kiss ? Math.max(0, Math.sin(t * 11)) * o.kiss : 0, bob = o.bob ? Math.sin(t * 16) * o.bob : 0, sh = o.shiver ? Math.sin(t * 50) * .006 * o.shiver : 0;
    B.head.position.set(.03 + kiss * .035 + Math.max(0, bob) * .012 + sh, .3 - Math.abs(bob) * .03, 0);
    B.head.rotation.set(0, 0, (o.tiltHead || 0) - kiss * .15 - bob * .25 + Math.sin(t * 2.3) * .05);
    const pf = o.puff || 1; B.torso.scale.set(pf, pf * .97, pf);
    B.wings.forEach((w, i) => { const s = i ? 1 : -1; w.position.z = s * .062 * pf; w.rotation.set(s * (o.flap ? (.5 + Math.sin(t * 32 + i) * .9) * o.flap : .05), 0, o.flap ? -.25 : 0); });
    B.tail.rotation.z = Math.sin(t * 3) * .05 + (o.flap ? Math.sin(t * 20) * .1 : 0);
    B.body.position.y = (o.hop ? Math.abs(Math.sin(t * 8)) * .05 : 0) + Math.sin(t * 3) * .003;
    B.body.position.x = sh; B.body.rotation.z = o.lean || 0;
    const lid = o.lid ?? (Math.sin(t * 1.6 + 1) > .985 ? .85 : 0);
    B.eyes.forEach((e) => e.scale.set(1, Math.max(.08, 1 - lid) * (o.wide ? 1.15 : 1), 1));
    B.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { B.root.updateMatrixWorld(true); K3.aimEyes(B.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .5); }
  }

  // ---------- Wohnzimmer (aus dem Hamster-Video) ----------
  function makeRoom() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const wood = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c98f5a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#bf8550" : "#d19a66"; c.fillRect(0, i * h / 8, w, h / 8 - 3); c.fillStyle = "#a8743f"; c.fillRect(((i * 97) % w), i * h / 8, 3, h / 8); } });
    wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(8, 8);
    const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ map: wood, roughness: .7 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; r.add(floor);
    r.add(mesh(BOX, M(0xf2c6d6, { roughness: .9 }), 0, 2.5, -3, 30, 5, .2)); // rosa Wand (Hochzeit)
    r.add(mesh(BOX, M(0xffffff, { roughness: .6 }), 0, .08, -2.88, 30, .16, .06));
    const fr = M(0xffffff, { roughness: .5 }); const wx = -.4, wy = 2.2;
    r.add(mesh(BOX, fr, wx, wy, -2.88, 1.9, 1.5, .08));
    const dayTex = canvasTex(256, 200, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5fb8ff"); gr.addColorStop(1, "#bfe6ff"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(w * .68, h * .35, 34, 0, 7); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(w * .28, h * .55, 50, 18, 0, 0, 7); c.fill(); });
    const win = new T.Mesh(new T.PlaneGeometry(1.7, 1.3), new T.MeshBasicMaterial({ map: dayTex })); win.position.set(wx, wy, -2.83); r.add(win);
    r.add(mesh(BOX, fr, wx, wy, -2.8, .06, 1.3, .04)); r.add(mesh(BOX, fr, wx, wy, -2.8, 1.7, .06, .04));
    for (const s of [-1, 1]) r.add(mesh(BOX, M(0x8a5ad6, { roughness: 1 }), wx + s * 1.15, 2.2, -2.78, .35, 1.8, .06));
    const rug = new T.Mesh(new T.CircleGeometry(1.6, 40), M(0x36b3a8, { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(-.3, .006, .5); rug.scale.set(1.6, 1, 1); rug.receiveShadow = true; r.add(rug);
    const pot = new T.Group(); pot.position.set(2.3, 0, -2.2); r.add(pot); pot.add(mesh(new T.CylinderGeometry(.25, .2, .45, 24), M(0xe0603c, { roughness: .7 }), 0, .22, 0));
    for (let i = 0; i < 7; i++) { const lf = sph(M(0x36b37e, { roughness: .8 }), Math.cos(i * .9) * .2, .7 + (i % 3) * .2, Math.sin(i * .9) * .2, .12, .35, .06); lf.rotation.z = Math.cos(i * .9) * .5; lf.rotation.x = Math.sin(i * .9) * .5; pot.add(lf); }
    return r;
  }
  const TY = .75;
  function makeTable() { const root = new T.Group(); const w = M(0x8a5a3c, { roughness: .6 }), wl = M(0x6e4630, { roughness: .6 });
    root.add(mesh(BOX, w, 0, TY - .04, 0, 1.5, .08, .9)); root.add(mesh(BOX, wl, 0, TY / 2, -.05, 1.4, TY - .1, .75));
    for (const s of [-1, 1]) root.add(sph(M(0xffd23f, { metalness: .6, roughness: .3 }), s * .35, TY / 2, .33, .03));
    return { root }; }

  // ---------- Spiegel (Rahmen pink, Glöckchen) ----------
  const MW = .26, MH = .32, MROT = .6; // Breite (z) und Höhe des Glases
  function makeMirror() { const root = new T.Group(); const frM = M(0xff5fa2, { roughness: .4 }), gold = M(0xffc928, { metalness: .7, roughness: .3 });
    const glassTex = canvasTex(128, 160, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#eaf6ff"); gr.addColorStop(.5, "#b7d9f2"); gr.addColorStop(1, "#dff1ff"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.moveTo(w * .15, 0); c.lineTo(w * .4, 0); c.lineTo(w * .05, h * .5); c.lineTo(w * .0, h * .35); c.fill(); });
    const glass = new T.Mesh(new T.PlaneGeometry(MW, MH), new T.MeshStandardMaterial({ map: glassTex, transparent: true, opacity: .5, roughness: .05, metalness: .2, depthWrite: false, side: T.DoubleSide }));
    glass.rotation.y = -PI / 2; root.add(glass); // Glas schaut nach -x
    for (const [y, sy, sz] of [[MH / 2 + .012, .025, MW + .05], [-MH / 2 - .012, .025, MW + .05]]) root.add(mesh(BOX, frM, .005, y, 0, .03, sy, sz));
    for (const s of [-1, 1]) root.add(mesh(BOX, frM, .005, 0, s * (MW / 2 + .012), .03, MH + .05, .025));
    root.add(mesh(new T.CylinderGeometry(.004, .004, .14, 8), gold, .005, MH / 2 + .09, 0)); // Aufhängung
    const bell = sph(gold, .005, -MH / 2 - .06, 0, .03, .034, .03); root.add(bell); root.add(sph(gold, .005, -MH / 2 - .03, 0, .008));
    const seeds = new T.Group(); root.add(seeds); const sm1 = M(0xc9a35a, { roughness: .7 }), sm2 = M(0xe6d29a, { roughness: .7 });
    for (let i = 0; i < 18; i++) { const s = sph(i % 2 ? sm1 : sm2, -.012, -.08 + ((i * 37) % 13) / 13 * .14, -.07 + ((i * 53) % 11) / 11 * .14, .012, .008, .01); s.castShadow = false; seeds.add(s); }
    return { root, glass, bell, seeds };
  }
  function setSeeds(m, f) { m.seeds.children.forEach((s, i) => s.visible = i < Math.floor(f * m.seeds.children.length)); }

  // ---------- Käfig mit Sitzstange, Hauptspiegel rechts, 3 Extra-Spiegel an der Rückwand ----------
  const CW = .9, CD = .5, CH = .95, TH = .08, PERCH = .42, PX = -.12, MX = .14;
  function makeCage() { const root = new T.Group(); const tray = M(0x2fb0a8, { roughness: .45 }), wire = M(0xf2f4f6, { metalness: .6, roughness: .3 });
    root.add(mesh(BOX, tray, 0, TH / 2, 0, CW, TH, CD)); root.add(mesh(BOX, M(0xfff4dc, { roughness: 1 }), 0, TH + .005, 0, CW - .05, .015, CD - .05));
    const bar = (x, z, r) => { const b = mesh(CYL, wire, x, TH + CH / 2, z, r, CH, r); b.castShadow = false; root.add(b); return b; };
    for (let i = 0; i <= 10; i++) bar(-CW / 2 + i * CW / 10, -CD / 2, .006);
    const side = []; for (const s of [-1, 1]) for (let i = 0; i <= 6; i++) side.push(bar(s * CW / 2, -CD / 2 + i * CD / 6, .006));
    const front = []; for (let i = 0; i <= 8; i++) front.push(bar(-CW / 2 + i * CW / 8, CD / 2, .007));
    { const y = TH + CH; for (const z of [-CD / 2, CD / 2]) root.add(mesh(BOX, wire, 0, y, z, CW, .018, .018)); for (const s of [-1, 1]) root.add(mesh(BOX, wire, s * CW / 2, y, 0, .018, .018, CD));
      const dome = mesh(new T.SphereGeometry(.5, 24, 10, 0, 2 * PI, 0, PI / 2), M(0xf2f4f6, { metalness: .6, roughness: .3, wireframe: true }), 0, y, 0, CW, .35, CD); dome.castShadow = false; root.add(dome); }
    const perch = mesh(new T.CylinderGeometry(.018, .018, CW - .02, 16), M(0xb98a52, { roughness: .8 }), 0, TH + PERCH, 0); perch.rotation.z = PI / 2; root.add(perch);
    // Futternapf links unten
    root.add(mesh(new T.CylinderGeometry(.08, .06, .05, 20), M(0xffc928, { roughness: .4 }), -.32, TH + .03, .1));
    const mir = makeMirror(); mir.root.position.set(MX, TH + PERCH + .3, 0); mir.root.rotation.y = MROT; root.add(mir.root);
    const extras = []; [[-.3, .62, .4], [.0, .78, -.3], [.28, .55, .2]].forEach(([x, y, r]) => { const e = makeMirror(); e.root.position.set(x, TH + y, -CD / 2 + .04); e.root.rotation.y = -PI / 2 + r * .2; e.root.scale.setScalar(.8); root.add(e.root); extras.push(e); });
    return { root, front, side, mir, extras };
  }

  K3.onBuild(() => {
    rudi = K3.rudi; pieps = actor(makeBudgie(), "Pieps"); refl = actor(makeBudgie(), "Spiegelbild"); buddy = actor(makeBudgie({ body: 0x6fb6ff, bodyD: 0x4a8fe0, face: 0xffffff, wing: "#e8eef7", tail: 0x2a4fa8 }), "Kumpel");
    table = actor(makeTable(), "Anrichte"); cage = actor(makeCage(), "Kaefig"); held = actor(makeMirror(), "Handspiegel");
    for (const a of [table, cage, held]) a.noCheck = true; held.noBlob = true; refl.noBlob = true; refl.noCheck = true; refl.noEyeCheck = true;
    refl.root.traverse((m) => { if (m.isMesh) m.castShadow = false; }); refl.torso.visible = false; refl.wings.forEach((w) => w.visible = false); refl.legs.forEach((l) => l.visible = false); // Spiegelbild = nur der Kopf hinter dem Glas
    room = makeRoom();
  });
  const CX = .2, CZ = -.3;
  function reset() { for (const b of [pieps, refl, buddy]) { b.root.rotation.set(0, 0, 0); b.root.position.set(0, 0, 0); b.root.scale.setScalar(1); b.noCheck = false; }
    refl.noCheck = true; rudi.noCheck = false; rudi.root.visible = false;
    cage.front.forEach((b) => b.visible = true); cage.side.forEach((b) => b.visible = true); cage.mir.root.visible = true; cage.extras.forEach((e) => { e.root.visible = false; setSeeds(e, 0); }); setSeeds(cage.mir, 0); }
  function inRoom() { begin("yard"); K3.yard.visible = false; room.visible = true; K3.hemi.intensity = .85; const bg = 0xf6e3ea; K3.scene.background = new T.Color(bg).convertSRGBToLinear(); K3.scene.fog = new T.Fog(bg, 16, 40); reset(); }
  function studio() { begin("studio"); room.visible = false; reset(); }
  function cageScene() { place(table, CX, CZ, 0); place(cage, CX, CZ, 0); cage.root.position.y = TY; }
  const perchY = () => TY + TH + PERCH + .018;
  // Pieps auf der Stange (Welt-x), Blick +x zum Hauptspiegel; Spiegelbild symmetrisch hinter dem Glas, auf den Rahmen begrenzt
  function onPerch(B, x, t, o, ry) { B.root.visible = true; B.root.position.set(CX + x, perchY(), CZ); B.root.rotation.set(0, ry || 0, 0); poseBudgie(B, t, o); B.noCheck = true; }
  function open() { cage.front.forEach((b) => b.visible = false); cage.side.forEach((b) => b.visible = false); }
  function withReflection(t, o) { const xm = CX + MX; onPerch(pieps, MX - .15, t, o);
    // Spiegelbild: nur der Kopf, hinter der Glasmitte, schaut aus dem Glas heraus (Glas ist zur Kamera gedreht, Cartoon-Spiegel)
    const n = V(-Math.cos(MROT), 0, Math.sin(MROT)), yc = TY + TH + PERCH + .3, tgt = V(xm, yc - .01, CZ).addScaledVector(n, -.075);
    refl.root.visible = true; refl.root.rotation.set(0, Math.atan2(-n.z, n.x), 0); poseBudgie(refl, t, Object.assign({}, o, { sc: .95, lookAt: pieps.head.getWorldPosition(V(0, 0, 0)) }));
    refl.root.position.copy(tgt).addScaledVector(n, -.03 * .95); refl.root.position.y -= .3 * .95; refl.noCheck = true;
  }
  function mirFR() { const xm = CX + MX, yc = TY + TH + PERCH + .3; return FR(xm - .02, yc - MH / 2 - .08, CZ - MW / 2, xm + .02, yc + MH / 2, CZ + MW / 2); }
  function hand(i) { rudi.root.updateMatrixWorld(true); return rudi.arms[i].localToWorld(V(0, -.62, 0)); }
  function heart(x, y, s, col) { g.beginPath(); g.moveTo(x, y + s * .35); g.bezierCurveTo(x - s * 1.1, y - s * .45, x - s * .45, y - s * 1.15, x, y - s * .45); g.bezierCurveTo(x + s * .45, y - s * 1.15, x + s * 1.1, y - s * .45, x, y + s * .35); g.fillStyle = col; g.fill(); }
  function hearts(x, y, t, a, n, spread) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < (n || 7); i++) { const q = (t * .9 + i / (n || 7)) % 1; g.globalAlpha = a * (1 - q) * Math.min(1, q * 6);
    heart(x + Math.sin(i * 2.1 + t * 2) * (spread || 90) * (.4 + q), y - q * 330, 22 + (i % 3) * 10, i % 2 ? "#ff4f8b" : "#ff8fb8"); } g.restore(); }
  function confetti(t, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const cols = ["#ff4f8b", "#ffd23f", "#36b3a8", "#8a5ad6", "#ffffff"];
    for (let i = 0; i < 46; i++) { const x = (i * 211) % 1060 + 10 + Math.sin(t * 2 + i) * 30, y = ((i * 137) + t * (260 + (i % 4) * 60)) % 1500 + 120; g.globalAlpha = a; g.fillStyle = cols[i % 5];
      g.save(); g.translate(x, y); g.rotate(t * 4 + i); g.fillRect(-9, -5, 18, 10); g.restore(); } g.restore(); }
  function seedFly(x0, y0, x1, y1, t, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 6; i++) { const q = (t * 2.4 + i / 6) % 1; g.globalAlpha = a * (1 - q * .4);
    g.fillStyle = i % 2 ? "#d9b36a" : "#efe0a8"; g.beginPath(); g.ellipse(lerp(x0, x1, q), lerp(y0, y1, q) - Math.sin(q * PI) * 40, 11, 7, q * 6, 0, 7); g.fill(); } g.restore(); }
  function beakScr(B) { B.beak.updateMatrixWorld(true); return scr(B.beak.localToWorld(V(.02, -.02, 0))); }

  // ---------- Shots ----------
  // Hook: Nahaufnahme, Pieps schnäbelt hektisch mit dem Spiegelbild, Herzen ploppen, VERLIEBT!-Stempel ab Bild 1
  function hookFrame(t, ph, lt) { cageScene(); open();
    withReflection(t, { kiss: 1, wide: true, lookAt: V(CX + MX + .2, perchY() + .3, CZ) });
    frameOn([pieps, mirFR()], { az: lerp(-.05, -.3, ph), el: .12, fill: lerp(.78, 1.0, sm(clamp(ph * 2.2, 0, 1))), dy: .07, t }); draw();
    const [bx, by] = beakScr(pieps); hearts(bx + 30, by - 40, t, 1, 8, 110); }
  KZ.shot("wHook", (lt, d, t) => { inRoom(); const ph = lt / d; hookFrame(t, ph, lt);
    stamp(L("IN LOVE!", "VERLIEBT!"), W * .42, H * .62, (lt + .02) / .2, "#ff4f8b", -.07); });
  // 1 Hochzeit: Rudi hält den Spiegel an den Käfig wie ein Trauzeuge, Konfetti, JA, ICH WILL!
  KZ.shot("wWedding", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph); cageScene(); cage.mir.root.visible = false;
    place(rudi, CX + .95, CZ + .45, PI + .45); poseRudi(rudi, t, { arms: [.25, 1.25], spread: .05, mouth: "smile", nod: .05 });
    const h1 = hand(1); held.root.visible = true; held.root.position.set(h1.x - .05, h1.y + .12, h1.z); held.root.rotation.set(0, .55, Math.sin(t * 5) * .06); held.root.scale.setScalar(1.3);
    onPerch(pieps, .05, t, { flap: ph > .45 ? .5 : 0, hop: ph > .45, wide: true, lookAt: held.root.position }, 0);
    frameOn([rudi, FR(CX - .45, TY, CZ - .25, CX + .45, TY + 1.2, CZ + .25)], { az: lerp(-.45, -.35, k), el: .1, fill: lerp(.88, .9, k), dy: -.25, t }); draw();
    confetti(t, clamp((lt - .1) / .3, 0, 1));
    held.root.updateMatrixWorld(true); const [mx, my] = scr(held.root.localToWorld(V(0, -.3, 0))); txt(L("$2", "2 €"), clamp(mx, 160, 840), my + 30, 54, "#ffd23f", { stroke: 12, a: clamp((ph - .55) / .15, 0, 1) });
    if (ph > .45) { const [bx, by] = beakScr(pieps); hearts(bx, by - 30, t, 1, 5, 60); }
    stamp(L("I DO!", "JA, ICH WILL!"), W * .42, H * .2, (lt - .1) / .3, "#ff4f8b", -.06); });
  // 2 Mehr Bräute: Rudi hängt Spiegel auf (ploppen nacheinander), Schnitt: Pieps hüpft hektisch zwischen allen hin und her
  KZ.shot("wMore", (lt, d, t) => { inRoom(); const ph = lt / d; cageScene();
    cage.extras.forEach((e, i) => { const p = clamp((ph - .08 - i * .12) / .1, 0, 1); e.root.visible = p > 0; e.root.scale.setScalar(.8 * easeBack(p)); });
    if (ph < .5) { const k = ph / .5;
      place(rudi, CX + .95, CZ + .45, PI + .45); poseRudi(rudi, t, { arms: [.2, 1.5 + Math.sin(t * 9) * .15], spread: .05, mouth: "smile", nod: -.05 });
      onPerch(pieps, PX + .04, t, { puff: 1.05, lookAt: V(CX, TY + .8, CZ - .3) });
      frameOn([rudi, FR(CX - .45, TY, CZ - .25, CX + .45, TY + 1.2, CZ + .25)], { az: lerp(-.35, -.45, k), el: .12, fill: lerp(.84, .88, k), dy: -.25, t }); draw();
      stamp(L("MORE LOVE!", "MEHR LIEBE!"), W * .42, H * .2, (lt - .1) / .3, "#8a5ad6", -.06); }
    else { const k = (ph - .5) / .5; open();
      const x = Math.sin(t * 5) * .28, ry = Math.cos(t * 5) > 0 ? -.5 : PI + .5;
      onPerch(pieps, x, t, { flap: .9, hop: true, wide: true, lookAt: V(CX + x, TY + .7, CZ - .4) }, ry);
      frameOn([FR(CX - .42, TY + TH + .3, CZ - .25, CX + .42, TY + TH + .9, CZ + .1)], { az: lerp(.15, .05, k), el: .1, fill: lerp(.86, .92, k), dy: 0, t }); draw();
      cage.extras.forEach((e) => { e.root.updateMatrixWorld(true); const [hx, hy] = scr(e.root.localToWorld(V(0, .15, 0))); hearts(hx, hy, t + hx, .9, 3, 30); });
      stamp(L("THREE BRIDES!", "DREI BRÄUTE!"), W * .42, H * .2, (k * d * .5 - .02) / .25, "#ff4f8b", .05); } });
  // 3 Rate-Frage: Studio, Pieps groß mit Herzchen, Kacheln
  KZ.shot("wQuiz", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph);
    pieps.root.visible = true; pieps.root.position.set(0, 0, 0); pieps.root.rotation.y = -.5; poseBudgie(pieps, t, { sc: 3.4, tiltHead: Math.sin(t * 2) * .1, lookAt: K3.camera.position });
    frameOn([pieps], { az: lerp(.35, .2, k), el: .12, fill: lerp(.62, .68, k), dy: -.36, t }); draw();
    txt(L("HIS GIFT FOR HER?", "SEIN GESCHENK?"), W * .42, H * .15, 60, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .575, QUIZ(), clamp((lt - .2) / .7, 0, 1), {}); });
  // 4 Auflösung: Kacheln mit Haken, dann Nahaufnahme: Pieps würgt Körner hoch, Körner fliegen an den Spiegel und kleben dort
  KZ.shot("wVomit", (lt, d, t) => { const ph = lt / d;
    if (ph < .34) { studio(); pieps.root.visible = true; pieps.root.position.set(0, 0, 0); pieps.root.rotation.y = -.5; poseBudgie(pieps, t, { sc: 3.4, lookAt: K3.camera.position });
      frameOn([pieps], { az: .2, el: .12, fill: .68, dy: -.36, t }); draw();
      quizTiles(W * .42, H * .575, QUIZ(), 1, { reveal: sm(clamp((lt - .1) / .4, 0, 1)), correct: 1 }); return; }
    inRoom(); const k = (ph - .34) / .66; cageScene(); open(); setSeeds(cage.mir, clamp(k * 1.3, 0, 1));
    withReflection(t, { bob: 1, wide: true, lookAt: V(CX + MX + .2, perchY() + .3, CZ) });
    frameOn([pieps, mirFR()], { az: lerp(-.2, -.3, k), el: .12, fill: lerp(.92, 1.0, k), dy: .02, t }); draw();
    const [bx, by] = beakScr(pieps); cage.mir.root.updateMatrixWorld(true); const [mx, my] = scr(cage.mir.root.localToWorld(V(0, -.03, 0)));
    seedFly(bx, by, mx, my, t, 1);
    stamp(L("EW!", "BÄH!"), W * .42, H * .2, (k * d * .66 - .05) / .25, "#7bc043", -.06); });
  // 5 Kreislauf-Infografik: Studio, Pieps würgt und schluckt, Kreispfeil HOCH/RUNTER mit Zähler
  KZ.shot("wCycle", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph);
    pieps.root.visible = true; pieps.root.position.set(0, 0, 0); pieps.root.rotation.y = -.5; poseBudgie(pieps, t, { sc: 3.2, bob: .8, lookAt: K3.camera.position });
    frameOn([pieps], { az: lerp(.3, .15, k), el: .1, fill: lerp(.46, .5, k), dy: .55, t }); draw();
    const cx = W * .42, cy = H * .34, R = 125, a0 = t * 2.4; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = clamp(lt / .3, 0, 1); g.lineWidth = 26; g.lineCap = "round";
    for (const [s, col] of [[0, "#ffd23f"], [PI, "#ff6b6b"]]) { g.strokeStyle = col; g.beginPath(); g.arc(cx, cy, R, a0 + s, a0 + s + PI * .8); g.stroke();
      const e = a0 + s + PI * .8, ex = cx + Math.cos(e) * R, ey = cy + Math.sin(e) * R; g.fillStyle = col; g.beginPath(); g.save(); g.translate(ex, ey); g.rotate(e + PI / 2);
      g.moveTo(26, 0); g.lineTo(-18, -24); g.lineTo(-18, 24); g.closePath(); g.fill(); g.restore(); }
    g.restore();
    const n = 1 + Math.floor(clamp(lt / d, 0, 1) * 11); txt("×" + n, cx, cy, 84, "#ffffff", { stroke: 14, a: clamp(lt / .3, 0, 1) });
    txt(L("UP", "HOCH"), cx - 250, cy - 120, 52, "#ffd23f", { stroke: 12, a: clamp((lt - .2) / .3, 0, 1) });
    txt(L("DOWN", "RUNTER"), cx + 250, cy + 120, 52, "#ff6b6b", { stroke: 12, a: clamp((lt - .5) / .3, 0, 1) });
    stamp(L("AGAIN!", "NOCHMAL!"), W * .42, H * .17, (lt - .9) / .3, "#ff6b6b", -.06); });
  // 6 Quelle: Pieps sitzt krank aufgeplustert, Rudi erschrocken, Karte Deutscher Tierschutzbund
  KZ.shot("wSource", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph); cageScene(); setSeeds(cage.mir, 1);
    place(rudi, CX + .95, CZ + .45, PI + .45); poseRudi(rudi, t, { arms: [.15, .15], spread: .25, mouth: "o", nod: -.12, tilt: .05 });
    onPerch(pieps, PX + .04, t, { puff: 1.3, lid: .55, shiver: .6, tiltHead: -.15, lookAt: V(CX + .5, TY + .6, CZ + .8) });
    frameOn([rudi, FR(CX - .45, TY, CZ - .25, CX + .45, TY + 1.2, CZ + .25)], { az: lerp(-.4, -.5, k), el: .12, fill: lerp(.84, .88, k), dy: -.55, t }); draw();
    stamp(L("OUCH!", "AUA!"), W * .42, H * .2, (lt - .1) / .3, "#e5484d", -.06);
    infoCard(W * .42, H * .58, 920, 250, sm((ph - .15) * d / .35), L("GERMAN ANIMAL WELFARE FED.", "DEUTSCHER TIERSCHUTZBUND"), "#e5484d",
      [L("\"crop inflammation ...", "„Kropfentzündungen …"), L("can even be fatal\"", "die sogar tödlich enden können“")], 40); });
  // 7 Tipp: Spiegel weg, Pieps mit blauem Kumpel auf der Stange, kraulen sich, Herzen, Tipp-Karte
  KZ.shot("wTip", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph); cageScene(); open(); cage.mir.root.visible = false;
    onPerch(pieps, -.1, t, { tiltHead: .15 + Math.sin(t * 3) * .08, lookAt: V(CX + .2, perchY() + .3, CZ) }, 0);
    onPerch(buddy, .14, t + 1.3, { tiltHead: .1, lookAt: V(CX - .1, perchY() + .3, CZ) }, PI); buddy.noCheck = true;
    frameOn([pieps, buddy, FR(CX - .3, perchY(), CZ - .1, CX + .3, perchY() + .45, CZ + .1)], { az: lerp(.25, .1, k), el: .1, fill: lerp(.8, .86, k), dy: -.12, t }); draw();
    const [bx, by] = beakScr(pieps); hearts(bx + 40, by - 40, t, 1, 5, 60);
    stamp(L("REAL LOVE!", "ECHTE LIEBE!"), W * .42, H * .2, (lt - .1) / .3, "#36b37e", -.06);
    infoCard(W * .42, H * .6, 900, 200, sm((ph - .3) * d / .35), L("TIP", "TIPP"), "#36b37e",
      [L("Mirror out, buddy in", "Spiegel raus, Kumpel rein"), L("never keep one alone", "nie allein halten")], 40); });
  // 8 Loop: zurück zur Hook-Einstellung
  KZ.shot("wLoop", (lt, d, t) => { inRoom(); const ph = lt / d; hookFrame(t, 1 - ph * .9, lt);
    if (ph > .3) stamp(L("STILL A MIRROR?", "NOCH SPIEGEL?"), W * .42, H * .2, (ph - .3) * d / .3, "#ff4f8b", -.06); });

  window.__budgieMirror = true;
})();
