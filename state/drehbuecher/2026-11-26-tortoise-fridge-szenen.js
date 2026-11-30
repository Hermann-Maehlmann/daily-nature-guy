// 3D-Szene "Why Your Tortoise Belongs In The Fridge" / "Warum deine Schildkröte in den Kühlschrank gehört" (26.11.2026), zweisprachig: Bildtexte als L("EN", "DE").
// Griechische Landschildkröte (Testudo hermanni): hoch gewölbter Panzer, gelb-oliv mit schwarzbraunen Schildflecken, Randschilde, stumpfe Elefantenbeine
// mit Schuppen, kurzer Schwanz, Hornschnabel. Kühlschrank (offen, Licht innen, Milch, Käse), Wohnküche (aus dem Hamster-Video), Heizdecke, Heizlüfter,
// Laubhaufen im Garten, Rudi als Superheld mit Umhang, Küchenwaage, 2D-Thermometer-Infografik.
// Opener-Stil "superheld": Super-Rudi rettet die Schildkröte aus dem Kühlschrank.
// Quellen: Tortoise Protection Group ("The ideal hibernation temperature to aim for is 4°C to 5°C"; "At temperatures of 2°C the eye tissue may become damaged
// and could result in loss of sight"; "at temperatures over 10°C, the tortoise will no longer be in a hibernation state"),
// BVA/BSAVA/BVZS 2016 ("Using a fridge to hibernate a tortoise may seem odd but can provide a safe and reliable hibernation chamber"; vet check; weigh weekly).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const L = window.L || ((en) => en);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["15 °C", "5 °C", "−2 °C"];
  let kroete, fridge, blanket, heater, leaves, scale, cape, room, winterSky, table;
  const TY = .78;
  function makeTable() { const root = new T.Group(); const w = M(0x8a5a3c, { roughness: .6 }), wl = M(0x6e4630, { roughness: .6 });
    root.add(mesh(BOX, w, 0, TY - .04, 0, 1.3, .08, .8)); root.add(mesh(BOX, wl, 0, TY / 2, -.05, 1.2, TY - .1, .65)); return { root }; }

  // ---------- Landschildkröte ----------
  function shellTex() {
    return canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = "#d9b44a"; c.fillRect(0, 0, w, h);
      const cell = (x, y, rw, rh) => { c.fillStyle = "#3a2a16"; c.beginPath(); c.ellipse(x, y, rw, rh, 0, 0, 7); c.fill();
        c.fillStyle = "#e6c35a"; c.beginPath(); c.ellipse(x, y - rh * .15, rw * .35, rh * .3, 0, 0, 7); c.fill(); };
      // obere Reihe (Wirbelschilde, laufen oben zusammen), mittlere Reihe (Rippenschilde), Randschilde
      for (let i = 0; i < 6; i++) cell((i + .5) * w / 6, h * .18, w / 15, h * .12);
      for (let i = 0; i < 8; i++) cell((i + .25) * w / 8, h * .52, w / 20, h * .16);
      c.strokeStyle = "#f2d77a"; c.lineWidth = 7; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo((i + .75) * w / 8, h * .32); c.lineTo((i + .75) * w / 8, h * .72); c.stroke(); }
      c.beginPath(); c.moveTo(0, h * .32); c.lineTo(w, h * .32); c.stroke(); c.beginPath(); c.moveTo(0, h * .73); c.lineTo(w, h * .73); c.stroke();
      for (let i = 0; i < 24; i++) { c.fillStyle = "#4a3418"; c.fillRect(i * w / 24 + 4, h * .78, w / 24 - 14, h * .17); c.fillStyle = "#e9c75c"; c.fillRect(i * w / 24 + w / 48, h * .74, 6, h * .24); }
    });
  }
  function makeTortoise() {
    const skin = M(0xa8a060, { roughness: .85 }), skinD = M(0x7d7744, { roughness: .85 }), beakM = M(0x4a4030, { roughness: .5 }), rimM = M(0xcfa646, { roughness: .8 }), plas = M(0xe2cf85, { roughness: .8 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const shell = new T.Mesh(new T.SphereGeometry(1, 48, 24, 0, 2 * PI, 0, PI / 2), new T.MeshStandardMaterial({ map: shellTex(), roughness: .6 }));
    shell.scale.set(.34, .26, .27); shell.position.y = .1; shell.castShadow = true; body.add(shell);
    const rim = mesh(new T.CylinderGeometry(1, .96, 1, 48), rimM, 0, .095, 0); rim.scale.set(.355, .04, .285); body.add(rim);
    body.add(sph(plas, 0, .07, 0, .32, .035, .25));
    // Kopf am Hals (Blickrichtung +x)
    const neck = new T.Group(); neck.position.set(.28, .12, 0); body.add(neck);
    const nk = sph(skinD, .04, 0, 0, .09, .055, .055); neck.add(nk);
    const head = new T.Group(); head.position.set(.13, .03, 0); neck.add(head);
    head.add(sph(skin, 0, 0, 0, .085, .07, .07));
    head.add(sph(skin, .06, -.01, 0, .05, .045, .05));
    const beak = sph(beakM, .095, -.03, 0, .025, .018, .035); head.add(beak);
    const mouth = mesh(BOX, M(0x3a2a20), .06, -.038, 0, .06, .006, .09); head.add(mouth);
    head.add(sph(skinD, .0, .055, 0, .05, .02, .045)); // Kopfschild
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.045, .025, s * .052); head.add(e); const ey = K3.eye(.03); ey.rotation.y = -s * .5; e.add(ey); e.userData.ey = ey; eyes.push(e); }
    const lids = eyes.map((e, i) => { const l = sph(skin, .0, .02, 0, .034, .018, .034); l.position.copy(e.position); l.position.y += .03; head.add(l); return l; });
    // stumpfe Elefantenbeine mit Schuppen
    const legs = []; for (const [x, z] of [[.17, .17], [.17, -.17], [-.17, .17], [-.17, -.17]]) { const l = new T.Group(); l.position.set(x, .11, z); body.add(l);
      l.add(mesh(new T.CylinderGeometry(.05, .058, .12, 16), skin, 0, -.06, 0)); for (let k = 0; k < 3; k++) l.add(sph(skinD, x > 0 ? .03 : -.03, -.03 - k * .03, (z > 0 ? 1 : -1) * .03, .02, .014, .02));
      l.add(sph(M(0x6a6038), x > 0 ? .02 : -.02, -.115, 0, .045, .02, .045)); legs.push(l); }
    const tail = mesh(new T.ConeGeometry(.03, .09, 12), skinD, -.36, .09, 0); tail.rotation.z = PI / 2 + .3; body.add(tail);
    return { root, body, shell, neck, head, eyes, lids, legs, tail };
  }
  // o: {sc, walk, out 0..1 (Hals raus), lookAt, lid 0..1, shiver, nod, wide}
  function poseT(B, t, o) {
    o = o || {};
    const out = o.out ?? 1, sh = o.shiver ? Math.sin(t * 50) * .01 * o.shiver : 0;
    B.neck.position.set(.2 + .08 * out, .1 + .02 * out, 0); B.neck.rotation.z = .1 * out + Math.sin(t * 1.3) * .04 + (o.nod || 0);
    B.neck.rotation.y = o.turn || 0;
    B.head.rotation.z = -.1 * out + (o.tilt || 0);
    const w = o.walk || 0; B.legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 6 + (i % 3 ? PI : 0)) * .35 * w; });
    B.body.position.set(sh, Math.abs(Math.sin(t * 6)) * .01 * w + Math.sin(t * 2.2) * .003, 0);
    B.body.rotation.x = o.roll || 0;
    const lid = o.lid ?? (Math.sin(t * 1.5 + 1) > .985 ? .8 : 0);
    B.eyes.forEach((e) => e.scale.set(1, (1 - Math.min(lid, .6)) * (o.wide ? 1.15 : 1), 1));
    B.lids.forEach((l, i) => { l.position.y = B.eyes[i].position.y + .03 - .02 * Math.min(lid, .6); });
    if (K3.aimEyes) { B.root.updateMatrixWorld(true); K3.aimEyes(B.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .55); }
    B.root.scale.setScalar(o.sc || 1);
  }

  // ---------- Kühlschrank (Front zu +z) ----------
  const FW = 1.0, FH = 1.8, FD = .72, SH = [.55, 1.0, 1.4];
  function makeFridge() {
    const root = new T.Group(); const wh = M(0xf2f4f8, { roughness: .45 }), inn = M(0xe9f4ff, { emissive: 0xbfe2ff, emissiveIntensity: .35, roughness: .5 }), glass = M(0xd8efff, { roughness: .1, metalness: .1 });
    root.add(mesh(BOX, wh, 0, FH / 2, -FD / 2 + .03, FW, FH, .06));
    for (const s of [-1, 1]) root.add(mesh(BOX, wh, s * (FW / 2 - .03), FH / 2, 0, .06, FH, FD));
    root.add(mesh(BOX, wh, 0, FH - .03, 0, FW, .06, FD)); root.add(mesh(BOX, wh, 0, .09, 0, FW, .18, FD));
    root.add(mesh(BOX, inn, 0, FH / 2, -FD / 2 + .065, FW - .12, FH - .3, .01));
    for (const y of SH) root.add(mesh(BOX, glass, 0, y, 0, FW - .12, .025, FD - .1));
    const door = new T.Group(); door.position.set(-FW / 2, 0, FD / 2); root.add(door);
    door.add(mesh(BOX, wh, FW / 2, FH / 2, .03, FW, FH, .06));
    door.add(mesh(BOX, M(0xb9c3d0, { metalness: .6, roughness: .3 }), FW - .1, FH * .6, .08, .04, .4, .04));
    for (const y of [.6, 1.1]) door.add(mesh(BOX, M(0xdbe7f3, { roughness: .4 }), FW / 2, y, -.05, FW - .14, .12, .08));
    // Milch und Käse auf dem mittleren Fach
    const milkTex = canvasTex(128, 256, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.fillStyle = "#2f8fe0"; c.fillRect(0, h * .45, w, h * .3); c.fillStyle = "#fff"; c.font = '900 34px "Montserrat"'; c.textAlign = "center"; c.fillText(L("MILK", "MILCH"), w / 2, h * .62); });
    const milk = new T.Mesh(new T.BoxGeometry(.16, .32, .16), new T.MeshStandardMaterial({ map: milkTex, roughness: .6 })); milk.position.set(-.33, SH[1] + .17, -.12); root.add(milk);
    const roof = mesh(new T.ConeGeometry(.12, .08, 4), M(0xffffff, { roughness: .6 }), -.33, SH[1] + .37, -.12); roof.rotation.y = PI / 4; root.add(roof);
    const cheese = mesh(new T.CylinderGeometry(.15, .15, .1, 3), M(0xffc928, { roughness: .6 }), .34, SH[1] + .065, -.08); cheese.rotation.y = .4; root.add(cheese);
    for (const [x, y] of [[.3, .035], [.36, .06]]) root.add(sph(M(0xe0a81a), x + .05, SH[1] + y + .03, .0, .02));
    // unten Gemüse
    for (let i = 0; i < 4; i++) root.add(sph(M([0x36b37e, 0xe5484d, 0xff8a1a, 0x7ac74f][i], { roughness: .6 }), -.3 + i * .2, SH[0] - .3, .05, .08));
    const light = new T.PointLight(0xdff1ff, 0, 3); light.position.set(0, FH - .25, .1); root.add(light);
    return { root, door, light };
  }
  function fridgeOpen(F, a) { F.door.rotation.y = -a * 1.9; F.light.intensity = a * 1.1; }

  // ---------- Requisiten ----------
  function makeBlanket() { const root = new T.Group(); const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#e5484d"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ffd23f"; c.lineWidth = 10;
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * w / 5, 0); c.lineTo(i * w / 5, h); c.stroke(); c.beginPath(); c.moveTo(0, i * h / 5); c.lineTo(w, i * h / 5); c.stroke(); } });
    const bl = new T.Mesh(new T.SphereGeometry(1, 32, 16, 0, 2 * PI, 0, PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: .95, side: T.DoubleSide })); bl.scale.set(.46, .3, .4); root.add(bl);
    root.add(mesh(new T.CylinderGeometry(.012, .012, .5, 8), M(0x2a2e40), -.45, .02, .1)); // Kabel
    return { root }; }
  function makeHeater() { const root = new T.Group(); const body = M(0xdfe3ea, { roughness: .4 }), glow = M(0xff7a1a, { emissive: 0xff5a00, emissiveIntensity: 1.2 });
    root.add(mesh(BOX, body, 0, .3, 0, .36, .5, .22)); for (let i = 0; i < 4; i++) root.add(mesh(BOX, glow, 0, .18 + i * .08, .115, .26, .03, .01));
    root.add(mesh(BOX, M(0x2a2e40), 0, .03, 0, .44, .06, .28)); const pl = new T.PointLight(0xff8a3a, 1.2, 2.4); pl.position.set(0, .35, .35); root.add(pl); return { root }; }
  function makeLeaves() { const root = new T.Group(); const cols = [0xd9682a, 0xe8a23a, 0xb9472a, 0xc98a2a];
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .1 + (i % 9) * .06; const lf = sph(M(cols[i % 4], { roughness: .9 }), Math.cos(a) * r, .04 + (8 - i % 9) * .025, Math.sin(a) * r * .8, .1, .018, .065); lf.rotation.set(i * .7, i * 1.3, i * .4); root.add(lf); }
    return { root }; }
  function makeScale() { const root = new T.Group(); root.add(mesh(BOX, M(0xf2f4f8, { roughness: .4 }), 0, .04, 0, .6, .08, .45)); root.add(mesh(new T.CylinderGeometry(.24, .24, .02, 32), M(0xb9c3d0, { metalness: .6, roughness: .3 }), 0, .09, 0));
    const disp = canvasTex(256, 96, (c, w, h) => { c.fillStyle = "#1d2250"; c.fillRect(0, 0, w, h); c.fillStyle = "#7dffb0"; c.font = '900 60px "Montserrat"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1.240 g", w / 2, h / 2); });
    const d = new T.Mesh(new T.PlaneGeometry(.3, .11), new T.MeshBasicMaterial({ map: disp })); d.position.set(0, .05, .226); root.add(d); return { root }; }
  function makeCape() { const g0 = new T.Group(); const m = new T.Mesh(new T.PlaneGeometry(.75, 1.05, 4, 6), M(0xe23b3b, { roughness: .8, side: T.DoubleSide })); m.position.y = -.5; m.rotation.y = PI / 2; g0.add(m);
    const R = K3.rudi; g0.position.set(-.3, 1.42, 0); R.body.add(g0); g0.visible = false; return g0; }

  // ---------- Wohnküche (aus dem Hamster-Video, plus Kühlschrank-Ecke) ----------
  function makeRoom() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const wood = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c98f5a"; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#bf8550" : "#d19a66"; c.fillRect(0, i * h / 8, w, h / 8 - 3); c.fillStyle = "#a8743f"; c.fillRect(((i * 97) % w), i * h / 8, 3, h / 8); } });
    wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(8, 8);
    const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ map: wood, roughness: .7 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; r.add(floor);
    r.add(mesh(BOX, M(0x9fd3c7, { roughness: .9 }), 0, 2.5, -3, 30, 5, .2));
    r.add(mesh(BOX, M(0xffffff, { roughness: .6 }), 0, .08, -2.88, 30, .16, .06));
    const fr = M(0xffffff, { roughness: .5 }); const wx = 1.4, wy = 2.2;
    r.add(mesh(BOX, fr, wx, wy, -2.88, 1.9, 1.5, .08));
    const dayTex = canvasTex(256, 200, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7fa9d6"); gr.addColorStop(1, "#d9e8f4"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffffff"; for (let i = 0; i < 20; i++) { c.beginPath(); c.arc((i * 53) % w, (i * 37) % h, 4, 0, 7); c.fill(); } });
    const win = new T.Mesh(new T.PlaneGeometry(1.7, 1.3), new T.MeshBasicMaterial({ map: dayTex })); win.position.set(wx, wy, -2.83); r.add(win);
    r.add(mesh(BOX, fr, wx, wy, -2.8, .06, 1.3, .04)); r.add(mesh(BOX, fr, wx, wy, -2.8, 1.7, .06, .04));
    for (const s of [-1, 1]) r.add(mesh(BOX, M(0xe5484d, { roughness: 1 }), wx + s * 1.15, 2.2, -2.78, .35, 1.8, .06));
    const rug = new T.Mesh(new T.CircleGeometry(1.6, 40), M(0xffd23f, { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(.3, .006, .3); rug.scale.set(1.6, 1, 1); rug.receiveShadow = true; r.add(rug);
    // Sofa
    const sofa = new T.Group(); sofa.position.set(2.6, 0, -1.9); r.add(sofa); const sc = M(0x4b6cc9, { roughness: .9 });
    sofa.add(mesh(BOX, sc, 0, .25, 0, 1.8, .4, .8)); sofa.add(mesh(BOX, sc, 0, .65, -.32, 1.8, .6, .2)); for (const s of [-1, 1]) sofa.add(mesh(BOX, sc, s * .85, .45, 0, .16, .45, .8));
    const pot = new T.Group(); pot.position.set(-2.6, 0, -2.3); r.add(pot); pot.add(mesh(new T.CylinderGeometry(.25, .2, .45, 24), M(0xe0603c, { roughness: .7 }), 0, .22, 0));
    for (let i = 0; i < 7; i++) { const lf = sph(M(0x36b37e, { roughness: .8 }), Math.cos(i * .9) * .2, .7 + (i % 3) * .2, Math.sin(i * .9) * .2, .12, .35, .06); lf.rotation.z = Math.cos(i * .9) * .5; lf.rotation.x = Math.sin(i * .9) * .5; pot.add(lf); }
    return r;
  }

  K3.onBuild(() => {
    kroete = actor(makeTortoise(), "Schildkroete"); fridge = actor(makeFridge(), "Kuehlschrank"); blanket = actor(makeBlanket(), "Heizdecke"); heater = actor(makeHeater(), "Heizluefter");
    leaves = actor(makeLeaves(), "Laub"); scale = actor(makeScale(), "Waage"); table = actor(makeTable(), "Tisch"); table.noCheck = true;
    for (const a of [fridge, blanket, leaves, scale]) a.noCheck = true; blanket.noBlob = true; leaves.noBlob = true; fridge.noBlob = true;
    cape = makeCape(); room = makeRoom();
    winterSky = canvasTex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7fa9d6"); gr.addColorStop(.55, "#c9def0"); gr.addColorStop(1, "#f1e9f2"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  });
  const rudi = () => K3.rudi;
  function reset() { const R = rudi(); R.noCheck = false; R.root.position.y = 0; R.root.rotation.set(0, 0, 0); cape.visible = false;
    for (const b of [kroete, fridge, blanket, heater, leaves, scale, table]) { b.root.rotation.set(0, 0, 0); b.root.position.set(0, 0, 0); b.root.scale.setScalar(1); b.noEyeCheck = false; }
    kroete.noCheck = false; heater.noCheck = false; fridgeOpen(fridge, 1); }
  function inRoom() { begin("yard"); K3.yard.visible = false; room.visible = true; reset(); const bg = 0xf3e7d3; K3.scene.background = new T.Color(bg).convertSRGBToLinear(); K3.scene.fog = new T.Fog(bg, 16, 40); K3.hemi.intensity = .85; }
  function inYard() { begin("yard"); room.visible = false; reset(); K3.scene.background = winterSky; K3.scene.fog = new T.Fog(0xe4edf6, 12, 34); }
  function studio() { begin("studio"); room.visible = false; reset(); }
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function at(B, x, y, z, ry) { B.root.visible = true; B.root.position.set(x, y, z); B.root.rotation.set(0, ry || 0, 0); }
  function hand(i) { const R = rudi(); R.root.updateMatrixWorld(true); return R.arms[i].localToWorld(V(0, -.62, 0)); }
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  // kalter Nebel aus dem Kühlschrank (2D)
  function mist(x, y, t, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 18; i++) { const q = (t * .9 + i / 18) % 1, xx = x + Math.sin(i * 2.1) * 160 + q * (i % 2 ? 1 : -1) * 220, yy = y + q * 380 - 60, r = 50 + q * 110;
      const gr = g.createRadialGradient(xx, yy, 0, xx, yy, r); gr.addColorStop(0, `rgba(235,247,255,${a * .45 * (1 - q)})`); gr.addColorStop(1, "rgba(235,247,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill(); } g.restore(); }
  function flakes(t, a, n) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#ffffff";
    for (let i = 0; i < (n || 30); i++) { const x = ((i * 263) % 1060) + 10 + Math.sin(t * 1.3 + i) * 40, y = ((i * 151 + t * (90 + (i % 5) * 30)) % 1800) + 60; g.globalAlpha = a * (.55 + (i % 3) * .15); g.beginPath(); g.arc(x, y, 5 + (i % 4) * 2.5, 0, 7); g.fill(); } g.restore(); }
  function tint(col, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }
  // Akku-Balken "Reserven" (2D)
  function battery(x, y, lvl, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(a, 1); const w = 420, h = 110;
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.roundRect(x - w / 2 + 8, y - h / 2 + 10, w, h, 20); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 20); g.fill(); g.fillRect(x + w / 2, y - 22, 22, 44);
    const col = lvl > .5 ? "#36b37e" : lvl > .25 ? "#ffb020" : "#e5484d"; g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2 + 12, y - h / 2 + 12, (w - 24) * lvl, h - 24, 12); g.fill();
    g.restore(); txt(L("RESERVES ", "RESERVEN ") + Math.round(lvl * 100) + " %", x, y, 44, "#1d2250", { w: 900, a }); }
  // Thermometer-Infografik (2D): Skala -5..20 °C, Zonen
  function thermo(x, y0, y1, p, mode, t) { if (p <= 0) return; const k = easeBack(Math.min(p, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, (y0 + y1) / 2); g.scale(k, k); g.translate(-x, -(y0 + y1) / 2);
    const tw = 70, Y = (c) => y1 - (c + 5) / 25 * (y1 - y0);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.roundRect(x - tw / 2 + 8, y0 - 30 + 10, tw, y1 - y0 + 60, 35); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(x - tw / 2, y0 - 30, tw, y1 - y0 + 60, 35); g.fill(); g.beginPath(); g.arc(x, y1 + 50, 62, 0, 7); g.fill();
    const zones = [[-5, 2, "#e5484d"], [3, 7, "#36b37e"], [10, 20, "#ff8a1a"]];
    zones.forEach(([a, b, c], i) => { const show = mode === "ideal" ? i === 1 : true; g.globalAlpha = show ? 1 : .18; g.fillStyle = c; g.fillRect(x - tw / 2 + 12, Y(b), tw - 24, Y(a) - Y(b)); });
    g.globalAlpha = 1; const cur = mode === "ideal" ? 5 : 5 + Math.sin(t * 1.6) * 0; g.fillStyle = "#2f6fd0"; g.beginPath(); g.arc(x, y1 + 50, 48, 0, 7); g.fill(); g.fillRect(x - 12, Y(cur), 24, y1 + 50 - Y(cur));
    g.font = '800 34px "Montserrat"'; g.textAlign = "right"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; g.strokeStyle = "rgba(0,0,0,.75)"; g.lineWidth = 8; g.lineJoin = "round";
    for (const c of [20, 10, 5, 0, -5]) { const s = (c < 0 ? "−" + -c : c) + " °"; g.strokeText(s, x - tw / 2 - 18, Y(c)); g.fillText(s, x - tw / 2 - 18, Y(c)); }
    g.restore();
    const lab = (s, c, col, a) => txt(s, x + 260, Y(c), 42, col, { stroke: 10, a: a * k, align: "center" });
    if (mode === "ideal") lab(L("IDEAL 4–5 °C", "IDEAL 4–5 °C"), 5, "#7dffb0", clamp(p * 2 - .5, 0, 1));
    else { lab(L("WAKES UP", "WACHT AUF"), 14, "#ffb36b", clamp(p * 2 - .3, 0, 1)); lab(L("IDEAL", "IDEAL"), 5, "#7dffb0", clamp(p * 2 - .6, 0, 1)); lab(L("BLIND!", "BLIND!"), -2, "#ff6b6b", clamp(p * 2 - .9, 0, 1)); }
  }

  // ---------- Shots ----------
  // Hook: Kühlschranktür schwingt auf, Nebel, Schildkröte im Fach guckt empört in die Kamera, 5-GRAD-Stempel ab Bild 1
  function hookFrame(t, ph, lt, door) {
    place(fridge, 0, 0, 0); fridgeOpen(fridge, door);
    at(kroete, .05, SH[1] + .015, .02, -PI / 2 + .75); poseT(kroete, t, { sc: 1.3, out: 1, wide: true, walk: 1, nod: Math.sin((lt ?? t) * 9) * .12, turn: Math.sin((lt ?? t) * 5) * .25, lookAt: K3.camera.position }); kroete.noCheck = true;
    frameOn([kroete, FR(-.4, SH[1] - .02, -.25, .45, SH[1] + .45, .3)], { az: lerp(.7, .15, clamp(ph * 2.2, 0, 1)), el: lerp(.26, .12, clamp(ph * 2, 0, 1)), fill: lerp(.8, 1.0, clamp(ph * 2.2, 0, 1)), dy: -.02, t }); draw();
    kroete.root.updateMatrixWorld(true); const [mx, my] = scr(kroete.root.localToWorld(V(0, 0, .3))); mist(mx, my, t, 1); flakes(t * 3, .9, 44); }
  KZ.shot("tHook", (lt, d, t) => { inRoom(); const ph = lt / d; hookFrame(t, ph, lt, sm(clamp(.55 + lt / .35, 0, 1)));
    stamp(L("5 DEGREES!", "5 GRAD!"), W * .42, H * .62, (lt + .02) / .2, "#2f6fd0", -.07); });
  // 1 Superheld: Rudi mit Umhang fliegt mit der Schildkröte im Arm durch die Küche, Schnitt: Schildkröte unter der Heizdecke
  KZ.shot("tHero", (lt, d, t) => { inRoom(); const ph = lt / d;
    if (ph < .58) { const k = sm(ph / .58), R = rudi();
      place(fridge, -1.6, -.9, .5); fridgeOpen(fridge, 1);
      place(R, lerp(1.4, -.2, k), .3, -.15); R.root.position.y = .35 + Math.sin(t * 4) * .06; R.root.rotation.z = -.35; cape.visible = true; cape.rotation.z = -.5 - Math.sin(t * 14) * .18;
      poseRudi(R, t, { arms: [1.35, 1.35], spread: .02, mouth: "smile", lean: 0, nod: .15 });
      const h0 = hand(0), h1 = hand(1); at(kroete, (h0.x + h1.x) / 2 + .05, (h0.y + h1.y) / 2 - .08, (h0.z + h1.z) / 2, .3 - .15); poseT(kroete, t, { sc: 1.1, wide: true, walk: 1, lookAt: K3.camera.position }); kroete.noCheck = true; R.noCheck = true;
      frameOn([R, kroete], { az: lerp(.55, .45, k), el: .1, fill: .8, dy: -.2, t }); draw();
      stamp(L("SUPER-RUDI!", "SUPER-RUDI!"), W * .42, H * .2, (lt - .05) / .25, "#e23b3b", -.06);
      // Speedlines
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 6; for (let i = 0; i < 9; i++) { const y = 520 + i * 95, x = ((t * 1900 + i * 230) % 1300) - 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 160, y); g.stroke(); } g.restore(); }
    else { const k = sm((ph - .58) / .42);
      at(kroete, 0, 0, 0, -PI / 2 + .7); poseT(kroete, t, { sc: 1.6, out: .8, lookAt: K3.camera.position }); place(blanket, -.12, .02, 0); blanket.root.scale.set(1.25, 1.45 * lerp(1.4, 1, sm(clamp((ph - .58) / .12, 0, 1))), 1.25); blanket.root.position.y = .12;
      place(heater, -.25, -.85, .4);
      frameOn([kroete, heater], { az: lerp(.35, .25, k), el: .2, fill: .86, dy: -.1, t }); draw();
      stamp(L("COZY!", "KUSCHELIG!"), W * .42, H * .2, (ph - .58) * d / .25, "#ff8a1a", .05); } });
  // 2 Wohnzimmer: Schildkröte hellwach unter der Heizdecke, läuft unruhig, Akku "Reserven" fällt
  KZ.shot("tSofa", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph);
    at(kroete, Math.sin(t * 1.2) * .08, 0, 0, -PI / 2 + .9 + Math.sin(t * 1.2) * .2); poseT(kroete, t, { sc: 1.6, out: 1, walk: 1, wide: true, lookAt: K3.camera.position });
    place(blanket, 0, 0, 0); blanket.root.visible = false; place(heater, -.7, -1.0, .4);
    frameOn([kroete, heater], { az: lerp(.2, .35, k), el: .22, fill: lerp(.82, .9, k), dy: .3, t }); draw();
    txt("22 °C", W * .42, H * .33, 64, "#ff8a1a", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    battery(W * .42, H * .2, lerp(1, .12, sm(clamp((ph - .15) / .75, 0, 1))), clamp(lt / .25, 0, 1));
    if (ph > .7) stamp(L("EMPTY!", "LEER!"), W * .42, H * .62, (ph - .7) * d / .25, "#e5484d", .06); });
  // 3 Garten: Rudi schaufelt Laub auf die Schildkröte, Schnitt: Nacht, Frost, Schildkröte zittert
  KZ.shot("tLeaves", (lt, d, t) => { inYard(); const ph = lt / d;
    if (ph < .5) { const k = sm(ph / .5), R = rudi();
      place(R, 1.3, .3, PI + .35); poseRudi(R, t, { arms: [.6 + Math.sin(t * 7) * .5, .6 + Math.sin(t * 7 + 1) * .5], spread: .05, mouth: "smile", nod: -.12, lean: -.08 });
      at(kroete, -.05, 0, 0, -PI / 2 + .9); poseT(kroete, t, { sc: 1.5, out: .9, wide: true, lookAt: V(1, 1.7, .2) });
      place(leaves, -.05, 0, 0); leaves.root.scale.set(1.5, lerp(.6, 1.2, k), 1.5);
      frameOn([R, kroete], { az: lerp(-.35, -.45, k), el: .16, fill: .86, dy: -.35, t }); draw();
      // fliegende Blätter
      R.root.updateMatrixWorld(true); const [hx, hy] = scr(hand(1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < 10; i++) { const q = (t * 1.6 + i / 10) % 1; g.fillStyle = ["#d9682a", "#e8a23a", "#b9472a"][i % 3]; g.globalAlpha = 1 - q * .6; g.beginPath(); g.ellipse(hx - q * 260 + Math.sin(i) * 40, hy + q * 200 - Math.sin(q * PI) * 160, 22, 12, q * 6 + i, 0, 7); g.fill(); } g.restore();
      stamp(L("LEAF BED!", "LAUBBETT!"), W * .42, H * .2, (lt - .1) / .3, "#d9682a", -.06); }
    else { const k = sm((ph - .5) / .5);
      at(kroete, 0, 0, 0, -PI / 2 + .8); poseT(kroete, t, { sc: 1.6, out: .7, shiver: 1, wide: true, lookAt: K3.camera.position }); place(leaves, 0, 0, 0); leaves.root.scale.set(1.6, 1.1, 1.6);
      frameOn([kroete], { az: lerp(.3, .2, k), el: .25, fill: lerp(.7, .78, k), dy: .1, t }); draw(); tint("#1b2a6e", .38); flakes(t, .9, 40);
      stamp("−3 °C", W * .42, H * .2, (ph - .5) * d / .25, "#2f6fd0", .05); } });
  // 4 Rate-Frage: Studio, Schildkröte auf dem Sockel, Kacheln
  KZ.shot("tQuiz", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph);
    at(kroete, 0, 0, 0, -PI / 2 + .8); poseT(kroete, t, { sc: 2.6, out: 1, tilt: Math.sin(t * 2) * .08, lookAt: K3.camera.position });
    frameOn([kroete], { az: lerp(.3, .15, k), el: .18, fill: lerp(.55, .6, k), dy: -.35, t }); draw();
    txt(L("HOW COLD?", "WIE KALT?"), W * .42, H * .2, 64, "#8fd3ff", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    txt(L("for winter sleep", "im Winterschlaf"), W * .42, H * .255, 42, "#ffffff", { stroke: 10, a: clamp((lt - .2) / .3, 0, 1) });
    quizTiles(W * .42, H * .575, QUIZ(), clamp((lt - .2) / .7, 0, 1), {}); });
  // 5 Auflösung: Kacheln mit Haken, dann Thermometer, Ideal 4-5 °C, Schildkröte schläft im Kühlschrank
  KZ.shot("tFive", (lt, d, t) => { const ph = lt / d;
    if (ph < .4) { studio(); at(kroete, 0, 0, 0, -PI / 2 + .8); poseT(kroete, t, { sc: 2.6, out: 1, lookAt: K3.camera.position });
      frameOn([kroete], { az: .15, el: .18, fill: .6, dy: -.35, t }); draw();
      quizTiles(W * .42, H * .575, QUIZ(), 1, { reveal: sm(clamp((lt - .1) / .4, 0, 1)), correct: 1 }); }
    else { inRoom(); const k = sm((ph - .4) / .6); place(fridge, 0, 0, 0); fridgeOpen(fridge, 1);
      at(kroete, .05, SH[1] + .015, .02, -PI / 2 + .75); poseT(kroete, t, { sc: 1.15, out: .5, lid: .55, lookAt: K3.camera.position }); kroete.noCheck = true;
      frameOn([fridge], { az: lerp(.2, .1, k), el: .1, fill: .62, dy: .55, t }); draw();
      thermo(W * .3, H * .09, H * .25, (ph - .42) * d / .4, "ideal", t);
      stamp("TPG", W * .6, H * .66, (ph - .6) * d / .3, "#36b37e", -.05); } });
  // 6 Skala: Thermometer mit allen Zonen, Schildkröte im Studio blinzelt erschrocken
  KZ.shot("tScale", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph);
    at(kroete, 0, 0, 0, -PI / 2 + .6); poseT(kroete, t, { sc: 2.4, out: lerp(1, .3, sm(clamp((ph - .55) / .2, 0, 1))), wide: true, lookAt: K3.camera.position });
    frameOn([kroete], { az: lerp(.1, .25, k), el: .2, fill: .55, dy: .55, t }); draw();
    thermo(W * .3, H * .17, H * .44, lt / .4, "all", t);
    if (ph > .55) stamp(L("BLIND!", "BLIND!"), W * .6, H * .5, (ph - .55) * d / .25, "#e5484d", .07); });
  // 7 Tierärzte: Rudi in der Küche, Mund offen, zeigt auf den offenen Kühlschrank mit schlafender Schildkröte; Quellenkarte BVA
  KZ.shot("tVets", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), R = rudi();
    place(fridge, 0, 0, 0); fridgeOpen(fridge, 1); at(kroete, .05, SH[1] + .015, .02, -PI / 2 + .75); poseT(kroete, t, { sc: 1.15, out: .5, lid: .55, lookAt: V(1.3, 1.7, .9) }); kroete.noCheck = true;
    place(R, 1.45, 1.0, -PI / 2 - .2); poseRudi(R, t, { arms: [.2, .2], spread: .25, mouth: "o", tilt: .05, wide: true });
    frameOn([R, fridge], { az: lerp(.2, .28, k), el: .1, fill: .9, dy: -.75, t }); draw();
    stamp(L("NO JOKE!", "KEIN WITZ!"), W * .42, H * .2, (lt - .1) / .3, "#2f6fd0", -.06);
    infoCard(W * .42, H * .59, 920, 240, sm((ph - .2) * d / .35), L("BRITISH VETS (BVA)", "TIERÄRZTE (BVA)"), "#2f6fd0",
      [L("\"A fridge can be a safe and", "„Ein Kühlschrank kann eine sichere"), L("reliable hibernation chamber\"", "Winterschlaf-Kammer sein“")], 38); });
  // 8 Tipp: Rudi wiegt die Schildkröte auf der Küchenwaage, Tipp-Karte
  KZ.shot("tTip", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), R = rudi();
    place(table, 0, 0, 0); place(scale, 0, 0, 0); scale.root.position.y = TY; scale.root.scale.setScalar(1.3); at(kroete, 0, TY + .13, 0, -PI / 2 + .8); poseT(kroete, t, { sc: 1.4, out: .9, lookAt: K3.camera.position });
    place(R, 1.3, -.5, PI + .5); poseRudi(R, t, { arms: [.3, .9], spread: .05, mouth: "smile", nod: -.15, lean: -.05 });
    frameOn([R, kroete, table], { az: lerp(-.3, -.4, k), el: .16, fill: .88, dy: -.8, t }); draw();
    stamp(L("WEIGH-IN!", "WIEGEN!"), W * .42, H * .2, (lt - .1) / .3, "#36b37e", -.06);
    infoCard(W * .42, H * .59, 920, 260, sm((ph - .25) * d / .35), L("TIP", "TIPP"), "#36b37e",
      [L("Vet check before hibernation", "Vorher Check beim Tierarzt"), L("Thermometer in the fridge", "Thermometer in den Kühlschrank"), L("Weigh her every week", "Jede Woche wiegen")], 38); });
  // 9 Loop: zurück zur Hook-Einstellung
  KZ.shot("tLoop", (lt, d, t) => { inRoom(); const ph = lt / d; hookFrame(t, 1 - ph * .9, lt, 1);
    if (ph > .3) stamp(L("NEXT TO THE CHEESE?", "NEBEN DEM KÄSE?"), W * .42, H * .2, (ph - .3) * d / .3, "#ffc21a", -.06); });

  window.__tortoiseFridge = true;
})();
