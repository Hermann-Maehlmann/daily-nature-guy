// 3D-Szene "Flamingos Are NOT Born Pink" (8.12.2026, 21:00, nur TikTok), hook_typ behauptung, opener teleshopping.
// Flamingo (Rosaflamingo/Kubaflamingo): langer S-Hals, kleiner Kopf, dicker, in der Mitte nach unten geknickter Schnabel (hell mit schwarzer Spitze),
// sehr lange dünne rosa Beine mit "Knie" (Fersengelenk) in der Mitte, Schwimmfüße, schwarze Handschwingen hinten an den Flügeln.
// Küken: graue Daunen, gerader kurzer dunkler Schnabel, dicke graue Beine, sitzt auf dem kegelförmigen Schlammnest.
// Schauplätze: Salzsee mit Schlammnest + Infografik-Studio.
// Quelle: Smithsonian's National Zoo (Küken grau, pink erst mit 2-3 Jahren, Farbe aus der Nahrung, Eltern werden durch Kropfmilch fast weiß); IUCN 2026.
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["Pink genes", "Their food"];
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  const PINK = new T.Color(0xff4f8a), PALE = new T.Color(0xf6ece9), WPINK = new T.Color(0xf04a80), WPALE = new T.Color(0xe9dcd9);
  let rudi, lake, nest, mom, chick, sweaterHand, carrot, drop, lakeTex;
  const NEST_H = .32, NX = 0, NZ = 0; // Küken sitzt auf dem Nest bei (NX, NEST_H, NZ)

  // ---------- erwachsener Flamingo (Blick +x) ----------
  function makeFlamingo() {
    const bodyM = M(0xff6f9e, { roughness: .7 }), wingM = M(0xf56592, { roughness: .7 }), legM = M(0xf2789a, { roughness: .55 }),
      blackM = M(0x1d1a22, { roughness: .5 }), beakM = M(0xf4e6dc, { roughness: .45 }), beakTipM = M(0x1d1a22, { roughness: .4 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    body.add(sph(bodyM, 0, 1.0, 0, .3, .2, .19));            // Rumpf
    body.add(sph(bodyM, -.26, 1.04, 0, .13, .09, .12));       // Schwanzpartie
    for (const s of [-1, 1]) {
      const w = sph(wingM, -.06, 1.06, s * .13, .27, .14, .07); w.rotation.z = .12; body.add(w); // gefalteter Flügel
      body.add(sph(blackM, -.3, 1.1, s * .1, .12, .04, .05)); // schwarze Handschwingen hinten
    }
    // Beine: Unterschenkel bis zum "Knie" (Fersengelenk), dann Lauf bis zum Fuß
    const legs = [];
    for (const s of [-1, 1]) { const lg = new T.Group(); lg.position.set(-.02, .86, s * .07); body.add(lg); legs.push(lg);
      const up = limb(.022, .36, legM); lg.add(up);
      const knee = new T.Group(); knee.position.set(0, -.36, 0); lg.add(knee); knee.add(sph(legM, 0, 0, 0, .033));
      const low = limb(.018, .48, legM); knee.add(low);
      const foot = new T.Group(); foot.position.set(0, -.48, 0); knee.add(foot);
      foot.add(mesh(new T.CylinderGeometry(.075, .075, .012, 3), legM, .04, -.005, 0, 1, 1, .8));
      lg.userData.knee = knee; }
    // Hals als Kugelkette, Kopf
    const neck = new T.Mesh(new T.SphereGeometry(.01), bodyM); neck.castShadow = true; body.add(neck);
    const neckBase = sph(bodyM, .22, 1.1, 0, .075); body.add(neckBase);
    const head = new T.Group(); body.add(head);
    head.add(sph(bodyM, 0, 0, 0, .085, .075, .07));
    const beak = new T.Group(); beak.position.set(.06, -.01, 0); head.add(beak);
    const b1 = mesh(new T.CylinderGeometry(.03, .045, .13, 16), beakM, .06, 0, 0); b1.rotation.z = -PI / 2; beak.add(b1);
    const tip = new T.Group(); tip.position.set(.12, 0, 0); tip.rotation.z = -.95; beak.add(tip); // Knick nach unten
    const b2 = mesh(new T.CylinderGeometry(.012, .03, .1, 14), beakTipM, .05, 0, 0); b2.rotation.z = -PI / 2; tip.add(b2);
    const eyes = [];
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.035, .025, s * .055); e.rotation.y = -s * .6; head.add(e);
      const ey = K3.eye(.028, { white: M(0xfff3a8, { roughness: .2 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e); }
    return { root, body, legs, neck, head, eyes, mats: [bodyM, wingM], legM };
  }
  function bez(p0, p1, p2, p3, u) { const a = 1 - u; return V(
    a * a * a * p0.x + 3 * a * a * u * p1.x + 3 * a * u * u * p2.x + u * u * u * p3.x,
    a * a * a * p0.y + 3 * a * a * u * p1.y + 3 * a * u * u * p2.y + u * u * u * p3.y, 0); }
  // o: {bend 0 = aufrecht .. 1 = Kopf unten beim Küken, fade 0..1 (weiß), lookAt, headTilt, sc, beakOpen}
  function poseFlamingo(F, t, o) {
    o = o || {}; const b = clamp(o.bend || 0, 0, 1), br = Math.sin(t * 1.6) * .012;
    const f = clamp(o.fade || 0, 0, 1); F.mats[0].color.copy(PINK).lerp(PALE, f); F.mats[1].color.copy(WPINK).lerp(WPALE, f);
    F.legM.color.set(0xf2789a).lerp(new T.Color(0xe8b9c2), f * .6);
    const p0 = V(.24, 1.1, 0), hU = V(.3, 1.92 + br, 0), hD = V(.95, .85 + br, 0);
    const p3 = hU.clone().lerp(hD, sm(b));
    const p1 = V(.42, 1.35, 0).lerp(V(.5, 1.38, 0), b), p2 = V(.05, 1.7, 0).lerp(V(.95, 1.25, 0), b);
    const pts = []; for (let i = 0; i <= 14; i++) pts.push(bez(p0, p1, p2, p3, i / 14 * .97));
    const old = F.neck.geometry; F.neck.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .045, 12, false); old.dispose();
    F.head.position.copy(p3);
    F.head.rotation.z = lerp(0, -.8, sm(b)) + (o.headTilt || 0) + Math.sin(t * 1.3) * .04;
    F.body.position.y = br * .3; F.body.rotation.z = lerp(0, -.12, b);
    F.legs.forEach((l) => { l.rotation.z = lerp(0, .12, b); l.userData.knee.rotation.z = lerp(0, -.12, b); });
    F.root.scale.setScalar(o.sc || 1);
    F.root.updateMatrixWorld(true); K3.aimEyes(F.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .7);
  }

  // ---------- Küken (Blick +x) ----------
  function makeChick() {
    const down = M(0xa9a7ad, { roughness: .95 }), down2 = M(0xc9c7cc, { roughness: .95 }), legM = M(0x7f7c84, { roughness: .7 }), billM = M(0x3a3640, { roughness: .45 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    body.add(sph(down, 0, .17, 0, .17, .15, .15));
    body.add(sph(down2, .06, .14, 0, .11, .1, .11));
    for (const s of [-1, 1]) { const l = limb(.026, .1, legM); l.position.set(0, .06, s * .06); body.add(l);
      body.add(mesh(new T.CylinderGeometry(.045, .045, .01, 3), legM, .03, -.04, s * .06, 1, 1, .8)); }
    const wings = []; for (const s of [-1, 1]) { const w = new T.Group(); w.position.set(-.02, .22, s * .14); body.add(w); wings.push(w);
      w.add(sph(down, -.04, -.02, s * .015, .07, .04, .03)); }
    const head = new T.Group(); head.position.set(.1, .33, 0); body.add(head);
    head.add(sph(down, 0, 0, 0, .105, .1, .1));
    head.add(sph(down, -.01, .09, 0, .03, .03, .03)); // Daunenbüschel
    const bill = new T.Group(); bill.position.set(.09, -.015, 0); head.add(bill);
    const bu = mesh(new T.CylinderGeometry(.012, .026, .085, 14), billM, .04, .006, 0); bu.rotation.z = -PI / 2; bill.add(bu);
    const jaw = new T.Group(); jaw.position.set(0, -.012, 0); bill.add(jaw);
    const bl = mesh(new T.CylinderGeometry(.008, .02, .075, 12), billM, .035, 0, 0); bl.rotation.z = -PI / 2; jaw.add(bl);
    const eyes = [];
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.06, .03, s * .065); e.rotation.y = -s * .55; head.add(e);
      const ey = K3.eye(.042); e.add(ey); e.userData.ey = ey; eyes.push(e); }
    // Pullover (Rudis Ware): pinke Hülle um den Rumpf mit weißen Streifen
    const sweater = new T.Group(); sweater.visible = false; body.add(sweater);
    const pk = M(0xff4f8b, { roughness: .9 });
    sweater.add(sph(pk, 0, .16, 0, .182, .135, .162));
    for (const y of [.1, .2]) { const r = mesh(new T.TorusGeometry(.165, .012, 8, 32), M(0xffffff, { roughness: .9 }), 0, y, 0); r.rotation.x = PI / 2; r.scale.set(1.05, .93, 1); sweater.add(r); }
    return { root, body, head, jaw, wings, eyes, sweater };
  }
  // o: {flap, mouth, wide, sweater, lookAt, hop, tilt, sc}
  function poseChick(C, t, o) {
    o = o || {};
    C.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.x = s * (o.flap || 0); });
    C.jaw.rotation.z = -(o.mouth || 0) * .5;
    C.head.rotation.z = (o.tilt || 0) + Math.sin(t * 2.3) * .05;
    C.body.position.y = Math.abs(Math.sin(t * 9)) * (o.hop || 0);
    const blink = Math.sin(t * 1.7 + 1) > .992 ? .2 : 1; C.eyes.forEach((e) => e.scale.set(1, (o.wide ? 1.15 : 1) * blink, 1));
    C.sweater.visible = !!o.sweater;
    C.root.scale.setScalar(o.sc || 1);
    C.root.updateMatrixWorld(true); K3.aimEyes(C.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .6);
  }

  // ---------- Salzsee, Nest, Requisiten ----------
  function makeLake() {
    const r = new T.Group();
    const salt = new T.Mesh(new T.CircleGeometry(30, 64), M(0xeadfcf, { roughness: .95 })); salt.rotation.x = -PI / 2; salt.receiveShadow = true; r.add(salt);
    const water = new T.Mesh(new T.CircleGeometry(9, 64), M(0x7fc6d8, { roughness: .2, metalness: .1 })); water.rotation.x = -PI / 2; water.position.set(2, .006, -7); water.scale.set(1.6, 1, 1); r.add(water);
    let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const mud = M(0x9a7b5e, { roughness: .95 });
    for (let i = 0; i < 9; i++) { const x = -6 + rnd() * 12, z = -4 - rnd() * 5; r.add(mesh(new T.CylinderGeometry(.12, .3, .26, 16), mud, x, .13, z)); }
    for (let i = 0; i < 4; i++) r.add(mesh(new T.ConeGeometry(2.5 + rnd() * 2, 1.5 + rnd(), 24), M(0xc9a98a, { roughness: .95 }), -14 + i * 9, .7, -20 - rnd() * 4));
    return { root: r };
  }
  function makeNest() { const r = new T.Group(); const mud = M(0x8d6e52, { roughness: .95 });
    r.add(mesh(new T.CylinderGeometry(.24, .4, NEST_H, 24), mud, 0, NEST_H / 2, 0));
    const top = new T.Mesh(new T.CircleGeometry(.235, 24), M(0x7a5d44, { roughness: .95 })); top.rotation.x = -PI / 2; top.position.y = NEST_H + .002; r.add(top);
    return { root: r }; }
  function makeSweaterProp() { const r = new T.Group(); r.visible = false; K3.scene.add(r); const pk = M(0xff4f8b, { roughness: .9 });
    r.add(mesh(BOX, pk, 0, -.12, 0, .3, .26, .06));
    for (const s of [-1, 1]) { const a = mesh(BOX, pk, s * .2, -.06, 0, .12, .08, .05); r.add(a); }
    for (const y of [-.2, -.06]) r.add(mesh(BOX, M(0xffffff, { roughness: .9 }), 0, y, .032, .3, .025, .01));
    return { root: r }; }
  function makeCarrot() { const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const c = mesh(new T.ConeGeometry(.045, .28, 16), M(0xff8a1f, { roughness: .6 }), 0, -.1, 0); c.rotation.z = PI; r.add(c);
    for (const a of [-.4, 0, .4]) { const l = mesh(new T.ConeGeometry(.018, .14, 8), M(0x3fae4a, { roughness: .7 }), Math.sin(a) * .04, .08, 0); l.rotation.z = a; r.add(l); }
    return { root: r }; }
  function makeDrop() { const m = sph(M(0xe0233f, { roughness: .15 }), 0, 0, 0, .022, .03, .022); m.visible = false; K3.scene.add(m); return m; }
  K3.onBuild(() => {
    rudi = K3.rudi;
    lake = actor(makeLake(), "Salzsee"); nest = actor(makeNest(), "Nest");
    for (const a of [lake, nest]) { a.noCheck = true; a.noBlob = true; a.noEyeCheck = true; }
    mom = actor(makeFlamingo(), "Flamingo"); chick = actor(makeChick(), "Kueken");
    sweaterHand = makeSweaterProp(); carrot = makeCarrot(); drop = makeDrop();
    lakeTex = canvasTex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5fb4f0"); gr.addColorStop(.55, "#ffc6a8"); gr.addColorStop(1, "#ffe2c4"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  });
  function reset() { rudi.noCheck = false; rudi.root.visible = false; rudi.root.rotation.set(0, 0, 0); mom.root.visible = false; chick.root.visible = false; nest.root.visible = false;
    sweaterHand.root.visible = false; carrot.root.visible = false; drop.visible = false; mom.noCheck = false; chick.noCheck = false; }
  function atLake() { begin("studio"); K3.studio.visible = false; K3.scene.background = lakeTex; K3.scene.fog = new T.Fog(0xffd9bd, 12, 34); K3.hemi.intensity = .85; reset(); lake.root.visible = true; }
  function inStudio() { begin("studio"); lake.root.visible = false; reset(); K3.studio.children.forEach((c) => { if (c.material && c.material.emissive && c.scale.x < .1) c.visible = false; }); }
  function hand(i) { rudi.root.updateMatrixWorld(true); return rudi.arms[i].localToWorld(V(0, -.62, 0)); }
  function propInHand(p, i, off) { const hp = hand(i); p.root.visible = true; p.root.position.copy(hp).add(off || V(0, 0, 0)); p.root.rotation.set(0, 0, 0); }
  // Familie am Nest: Küken auf dem Nest, Mama links davon, beugt sich herunter
  // Mama steht bei x = -.75 und schaut nach +x; mit bend 1 liegt ihr Kopf bei x ≈ -.75 + .66 = -.09 über dem Küken
  const MX = 0, MZ = -.72, MRY = -PI / 2 + .25;
  function family(o) { o = o || {}; nest.root.visible = true; nest.root.position.set(NX, 0, NZ);
    chick.root.visible = true; chick.root.position.set(NX, NEST_H, NZ); chick.root.rotation.set(0, o.chickRy ?? -.6, 0); chick.noBlob = true;
    mom.root.visible = true; if (o.side) { mom.root.position.set(-.7, 0, -.45); mom.root.rotation.set(0, -.5, 0); } else { mom.root.position.set(MX, 0, MZ); mom.root.rotation.set(0, o.momRy ?? MRY, 0); }
    mom.noCheck = true; } // Kopf der Mama ist absichtlich nah am Küken (füttert) -> Überlappungsprüfung für dieses Paar aus
  function momBeak() { mom.root.updateMatrixWorld(true); return mom.head.localToWorld(V(.2, -.12, 0)); }
  function chickBill() { chick.root.updateMatrixWorld(true); return chick.head.localToWorld(V(.13, -.02, 0)); }

  // ---------- 2D-Helfer ----------
  function bubble(x, y, s, a, tx, ty, col, fs) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 ' + (fs || 54) + 'px "Montserrat"'; const w = g.measureText(s).width + 70, h = 104; g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  // Teleshopping-Overlay: Preisschild, CALL NOW blinkt, Countdown
  function shopTV(a, t, secs) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1);
    const k = easeBack(clamp(a, 0, 1)); g.translate(W * .42, H * .2); g.scale(k, k); g.rotate(-.05);
    g.fillStyle = "#ffd23f"; g.strokeStyle = "#1d2250"; g.lineWidth = 10; g.beginPath(); g.roundRect(-330, -70, 660, 140, 30); g.fill(); g.stroke();
    g.fillStyle = "#e5484d"; g.font = '900 46px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PINK SWEATERS", 0, -24);
    g.fillStyle = "#1d2250"; g.font = '900 52px "Montserrat"'; g.fillText("ONLY $9.99", 0, 32); g.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1) * (Math.sin(t * 12) > 0 ? 1 : .35);
    g.fillStyle = "#e5484d"; g.beginPath(); g.roundRect(W * .3 - 170, H * .27 - 38, 340, 76, 38); g.fill(); g.fillStyle = "#ffffff"; g.font = '900 44px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CALL NOW!", W * .3, H * .27); g.restore();
    countdown(W * .64, H * .27, secs, a); }
  function countdown(x, y, secs, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(x - 95, y - 46, 190, 92, 22); g.fill(); g.strokeStyle = "#ff4f8b"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 54px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("0:" + String(Math.max(0, Math.floor(secs))).padStart(2, "0"), x, y + 2); g.restore(); }
  // Farb-Zeitleiste: YEAR 0 .. 3, Balken von grau nach pink
  function yearBar(x, y, p, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    const w = 640, h = 70; g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-w / 2 - 20, -h / 2 - 70, w + 40, h + 150, 28); g.fill();
    const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, "#a9a7ad"); gr.addColorStop(.55, "#d7b3be"); gr.addColorStop(1, "#ff6f9e");
    g.fillStyle = "rgba(255,255,255,.15)"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 20); g.fill();
    g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w * clamp(p, .02, 1), h, 20); g.clip(); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h); g.restore();
    g.fillStyle = "#ffffff"; g.font = '900 34px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle";
    for (let i = 0; i <= 3; i++) { const xx = -w / 2 + w * i / 3; g.globalAlpha = p * 3 >= i - .05 ? 1 : .35; g.fillText(i ? "YEAR " + i : "BORN", clamp(xx, -w / 2 + 50, w / 2 - 50), h / 2 + 40); }
    g.globalAlpha = 1; g.fillStyle = "#ffd23f"; g.font = '900 40px "Montserrat"'; g.fillText("FEATHER COLOR", 0, -h / 2 - 34); g.restore(); }
  // Nahrungskette-Karte: Alge -> Krebschen -> Flamingo (2D-Symbole)
  function foodChain(x, y, p) { const k = easeBack(clamp(p, 0, 1)); if (k <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-330, -95, 660, 190, 30); g.fill();
    // Alge
    g.fillStyle = "#e5484d"; for (const [dx, dy] of [[-250, -15], [-225, 20], [-270, 22], [-240, 45]]) { g.beginPath(); g.arc(dx, dy, 16, 0, 7); g.fill(); }
    g.fillStyle = "#ffffff"; g.font = '900 30px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ALGAE", -245, -65);
    arrow(-185, 10, -115, 10);
    // Krebschen
    g.fillStyle = "#ff7a59"; g.beginPath(); g.ellipse(-40, 12, 62, 22, -.15, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) { g.strokeStyle = "#ff7a59"; g.lineWidth = 5; g.beginPath(); g.moveTo(-80 + i * 14, 26 - i * 2); g.lineTo(-86 + i * 14, 50); g.stroke(); }
    g.fillStyle = "#1d2250"; g.beginPath(); g.arc(14, 2, 6, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.fillText("SHRIMP", -40, -65);
    arrow(45, 10, 115, 10);
    // Feder
    g.save(); g.translate(225, 10); g.rotate(-.5); g.fillStyle = "#ff6f9e"; g.beginPath(); g.ellipse(0, 0, 26, 68, 0, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -60); g.lineTo(0, 80); g.stroke(); g.restore();
    g.fillStyle = "#ffffff"; g.fillText("PINK!", 225, -65); g.restore(); }
  function arrow(x0, y0, x1, y1) { g.strokeStyle = "#ffd23f"; g.fillStyle = "#ffd23f"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - 12, y1); g.stroke();
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 22, y1 - 16); g.lineTo(x1 - 22, y1 + 16); g.closePath(); g.fill(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .88; if (k <= 0) return; const w = 700, h = 330; x = clamp(x, w / 2 + 24, W - 190 - w / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 56px "Montserrat"'; g.fillText("Pink genes", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Pink genes").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 58px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Their food", -w / 2 + 40, h / 4 + 28); g.restore(); }

  // ---------- Shots ----------
  // Ausschnitt: Küken + Mamas Kopf (Kopf ist beim Füttern unten beim Küken)
  const CLOSE = () => FR(NX - .3, NEST_H - .02, -.3, NX + .35, NEST_H + .62, .3);
  const FAM = () => FR(-.4, .15, -.95, .45, 2.0, .35), FAMLOW = () => FR(-.4, .2, -.95, .45, 1.25, .35);
  // 0 Hook + 7 Callback
  function famShot(t, lt, o) { o = o || {}; atLake(); family({});
    const fl = o.calm ? 0 : clamp(1 - lt / 1.2, 0, 1);
    poseFlamingo(mom, t, { bend: o.calm ? .78 : .85, fade: o.calm ? .85 : 0, lookAt: chick.head.getWorldPosition(V(0, 0, 0)) });
    poseChick(chick, t, { flap: o.calm ? .1 + Math.sin(lt * 3) * .05 : .6 + Math.sin(lt * 22) * .45 * (.4 + fl), mouth: o.calm ? .15 : .5 + .5 * Math.sin(lt * 16), wide: !o.calm, hop: o.calm ? 0 : .025, sweater: !!o.calm, lookAt: K3.camera.position, tilt: o.calm ? .1 : 0 });
    let list = [FR(-.3, NEST_H - .02, -.3, .4, 1.2, .3)];
    if (o.calm) { carrot.root.visible = true; carrot.root.position.set(NX + .12, NEST_H + .04, NZ + .2); carrot.root.rotation.set(0, .4, PI / 2 - .15);
      list = [FR(-.3, NEST_H - .02, -.3, .4, 1.15, .3)]; }
    frameOn(list, { az: lerp(o.calm ? -.2 : -.25, o.calm ? -.05 : .12, sm(clamp(lt / 1.6, 0, 1))), el: o.calm ? .08 : lerp(.05, .1, sm(clamp(lt / 1.2, 0, 1))), fill: o.calm ? lerp(.9, .95, sm(clamp(lt / 1.2, 0, 1))) : lerp(.88, .98, sm(clamp(lt / 1.1, 0, 1))), dy: o.calm ? .0 : .1, t }); draw(); }
  KZ.shot("fHook", (lt, d, t) => { famShot(t, lt); stamp("GREY?!", W * .26, H * .4, (lt + .1) / .2, "#5a6b8c", .08); });
  // 1 Teleshopping-Opener: Rudi hält dem Küken einen pinken Pullover hin, Preisschild, CALL NOW, Countdown 0:59 läuft
  KZ.shot("fShop", (lt, d, t) => { atLake(); const ph = lt / d, k = sm(ph); family({ side: true });
    poseFlamingo(mom, t, { bend: .2, lookAt: rudi.head ? rudi.head.getWorldPosition(V(0, 0, 0)) : K3.camera.position, headTilt: .15 });
    place(rudi, .95, -.7, -2.0); rudi.noCheck = true; poseRudi(rudi, t, { arms: [.15, 1.35 + Math.sin(lt * 6) * .12], spread: .1, mouth: "smile", wave: false, nod: .08 });
    propInHand(sweaterHand, 1, V(-.05, 0, 0));
    poseChick(chick, t, { flap: .3, mouth: .2, wide: true, lookAt: sweaterHand.root.position });
    frameOn([CLOSE(), FR(-1.0, .3, -.7, -.4, 2.0, -.2), FR(.7, 1.1, -1.0, 1.2, 2.45, -.4)], { az: lerp(.35, .25, k), el: .05, fill: lerp(.97, 1.03, k), dy: .05, t }); draw();
    shopTV(clamp(lt / .25, 0, 1), t, 59 - lt * 3); });
  // 2 Dialog: Küken weicht dem Pullover aus und schimpft "I'M A BABY!"
  KZ.shot("fTalk", (lt, d, t) => { atLake(); const ph = lt / d, k = sm(ph); family({ chickRy: .25, side: true });
    poseFlamingo(mom, t, { bend: .3, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    place(rudi, 1.0, -.7, -2.0); rudi.noCheck = true; poseRudi(rudi, t, { arms: [.1, 1.1], spread: .1, mouth: "o", wide: true, nod: -.06 });
    propInHand(sweaterHand, 1, V(-.05, 0, 0));
    const rh = rudi.head.getWorldPosition(V(0, 0, 0));
    poseChick(chick, t, { flap: .8 + Math.sin(lt * 18) * .4, mouth: ph < .75 ? .5 + .5 * Math.sin(lt * 15) : .1, hop: .02, lookAt: rh, tilt: .2 });
    frameOn([CLOSE(), FR(-1.0, .3, -.7, -.4, 2.0, -.2), FR(.75, 1.1, -1.0, 1.5, 2.45, -.4)], { az: lerp(.4, .3, k), el: .03, fill: lerp(.98, 1.04, k), dy: .1, t }); draw();
    const [gx, gy] = scr(chick.head.getWorldPosition(V(0, 0, 0)));
    bubble(clamp(gx + 40, 360, 520), clamp(gy - 380, 230, 480), "I'M A BABY!", clamp((lt - .05) / .3, 0, 1), gx, gy - 60, "#e5484d", 52); });
  // 3 Rate-Frage + Finte: Rudi zeigt auf die pinke Mama "PINK DNA!", Kacheln
  KZ.shot("fQuiz", (lt, d, t) => { atLake(); const ph = lt / d, k = sm(ph); family({ side: true });
    poseFlamingo(mom, t, { bend: 0, lookAt: K3.camera.position });
    poseChick(chick, t, { mouth: .1, lookAt: mom.head.getWorldPosition(V(0, 0, 0)), tilt: .25 });
    place(rudi, .9, -.6, -2.3); poseRudi(rudi, t, { arms: [.1, 1.5], spread: .1, mouth: "smile", nod: .1 });
    frameOn([FR(-1.1, 0, -.8, .35, 2.05, .3), rudi], { az: lerp(.2, .12, k), el: .05, fill: lerp(.9, .95, k), dy: -.6, t }); draw();
    txt("WHERE'S THE PINK FROM?", W * .42, H * .1, 58, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    const [mx, my] = scr(rudi.head.getWorldPosition(V(0, .1, 0)));
    bubble(clamp(mx, 330, 600), clamp(my - 170, 260, 700), "PINK DNA!", clamp((lt - .1) / .3, 0, 1), mx, my - 50, "#2f6fd0", 48);
    quizTiles(W * .42, H * .63, QUIZ(), clamp((lt - .2) / .6, 0, 1), {}); });
  // 4 Fakt: Küken allein groß, Rudi tippt ungeduldig auf die Uhr, Farbbalken BORN..YEAR 3 füllt sich langsam
  KZ.shot("fYears", (lt, d, t) => { atLake(); const ph = lt / d, k = sm(ph);
    nest.root.visible = true; nest.root.position.set(NX, 0, NZ); chick.root.visible = true; chick.root.position.set(NX, NEST_H, NZ); chick.root.rotation.set(0, .35, 0); chick.noBlob = true;
    poseChick(chick, t, { mouth: .05, sweater: false, tilt: Math.sin(lt * 2) * .15, lookAt: K3.camera.position });
    frameOn([CLOSE()], { az: lerp(-.1, -.25, k), el: .06, fill: lerp(.7, .78, k), dy: -.25, t }); draw();
    yearBar(W * .42, H * .6, sm(clamp((ph - .1) / .8, 0, 1)) * .97, clamp(lt / .3, 0, 1));
    if (ph > .55) stamp("STILL GREY", W * .42, H * .17, (ph - .55) * d / .2, "#5a6b8c", -.06); });
  // 5 Rehook: Mama füttert das Küken mit roter Kropfmilch und wird dabei sichtbar weiß; Rudi erschrocken
  KZ.shot("fFade", (lt, d, t) => { atLake(); const ph = lt / d, k = sm(ph); family({});
    poseFlamingo(mom, t, { bend: .78, fade: sm(clamp(ph / .9, 0, 1)) * .85, lookAt: chick.head.getWorldPosition(V(0, 0, 0)) });
    poseChick(chick, t, { mouth: .6 + .3 * Math.sin(lt * 10), flap: .25, tilt: .35, lookAt: mom.head.getWorldPosition(V(0, 0, 0)) });
    const a = momBeak(), b = chickBill(), q = (lt * 1.5) % 1; drop.visible = true; drop.position.lerpVectors(a, b, sm(q));
    frameOn([FAMLOW()], { az: lerp(.45, .35, k), el: .06, fill: lerp(.9, .96, k), dy: -.25, t }); draw();
    txt("WHY IS MOM", W * .42, H * .1, 74, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) }); txt("TURNING WHITE?", W * .42, H * .16, 74, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) });
    if (ph > .5) stamp("FADING!", W * .68, H * .42, (ph - .5) * d / .2, "#e5484d", .06); });
  // 6 Auflösung: Studio, Mama (blass) füttert Küken; Kacheln B, Nahrungskette, dann EXPECTED/ACTUALLY
  KZ.shot("fReveal", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    nest.root.visible = true; nest.root.position.set(NX, 0, NZ); chick.root.visible = true; chick.root.position.set(NX, NEST_H, NZ); chick.root.rotation.set(0, -.6, 0); chick.noBlob = true;
    mom.root.visible = true; mom.root.position.set(MX, 0, MZ); mom.root.rotation.set(0, MRY, 0); mom.noCheck = true;
    poseFlamingo(mom, t, { bend: .78, fade: .65, lookAt: chick.head.getWorldPosition(V(0, 0, 0)) });
    poseChick(chick, t, { mouth: .6, tilt: .35, lookAt: mom.head.getWorldPosition(V(0, 0, 0)) });
    const a = momBeak(), b = chickBill(), q = (lt * 1.5) % 1; drop.visible = true; drop.position.lerpVectors(a, b, sm(q));
    frameOn([FAMLOW()], { az: lerp(.42, .32, k), el: .05, fill: lerp(.8, .86, k), dy: -.35, t }); draw();
    if (ph < .3) quizTiles(W * .42, H * .5, QUIZ(), 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 1 });
    else if (ph < .62) foodChain(W * .42, H * .5, (ph - .3) * d / .35);
    else fintCard(W * .42, H * .64, (ph - .62) * d / .4);
    stamp("DIET = PINK", W * .42, H * .13, (lt - .1) / .25, "#36b37e", -.04); });
  // 7 Callback: wie Bild 1, aber Mama fast weiß, Küken zufrieden im pinken Pullover, Rudi mit Karotte
  KZ.shot("fLoop", (lt, d, t) => { const ph = lt / d; famShot(t, lt, { calm: true });
    if (ph > .2) stamp("SOLD: 1", W * .42, H * .2, (ph - .2) * d / .25, "#36b37e", -.06); });

  window.__flamingo = true;
})();
