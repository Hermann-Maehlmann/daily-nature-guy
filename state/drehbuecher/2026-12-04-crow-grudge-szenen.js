// 3D-Szene "That Crow Remembers Your Face For Years" (4.12.2026, 21:00, nur TikTok), hook_typ behauptung.
// Aaskrähe/Amerikanerkrähe (Corvus): ganz schwarz mit blau-violettem Schimmer, kräftiger schwarzer Schnabel, schwarze Beine mit 3 Zehen vorn + 1 hinten,
// gerader, fächerförmiger Schwanz, kompakter Kopf. Augen im Cartoon-Stil hell mit dunkler Pupille (Pflicht: Pupille sichtbar).
// Schauplätze: Einfahrt mit Rudis rotem Auto (Garten-Welt) + Infografik-Studio.
// Quelle: Marzluff et al., University of Washington (Caveman-Masken-Studie seit 2006, PNAS 2012; Groll hielt ~17 Jahre).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["A  1 year", "B  17 years"];
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  let crow, crows = [], rudi, car, paper, nut, poster, posterMask, posterWanted;
  const CX = 1.2, CZ = -1.0, ROOF = 1.06;

  // ---------- Krähe ----------
  function makeCrow() {
    const blk = M(0x1f2030, { roughness: .42 }), wingM = M(0x262a46, { roughness: .38 }), beakM = M(0x15151c, { roughness: .3 }), legM = M(0x2a2a30, { roughness: .6 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const torso = sph(blk, 0, .32, 0, .25, .16, .15); torso.rotation.z = .3; body.add(torso);
    body.add(sph(blk, .13, .41, 0, .11, .11, .105));
    const tail = sph(blk, -.29, .23, 0, .17, .022, .085); tail.rotation.z = .38; body.add(tail);
    const head = new T.Group(); head.position.set(.22, .49, 0); body.add(head);
    head.add(sph(blk, 0, 0, 0, .12, .108, .105));
    const up = mesh(new T.CylinderGeometry(0, .046, .19, 14), beakM, .17, .008, 0); up.rotation.z = -PI / 2; up.scale.set(1, 1, .8); head.add(up);
    const jaw = new T.Group(); jaw.position.set(.08, -.022, 0); head.add(jaw);
    const lo = mesh(new T.CylinderGeometry(0, .03, .15, 12), beakM, .075, 0, 0); lo.rotation.z = -PI / 2; lo.scale.set(1, 1, .8); jaw.add(lo);
    const eyes = [];
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.055, .035, s * .078); e.rotation.y = -s * .55; head.add(e);
      const ey = K3.eye(.045, { white: M(0xf2efe6, { roughness: .15 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e);
      const lid = sph(blk, 0, .045 * .62, 0, .048, .028, .052); lid.visible = false; e.add(lid); e.userData.lid = lid; }
    const folded = [], spread = [];
    for (const s of [-1, 1]) {
      const f = sph(wingM, -.07, .34, s * .135, .24, .12, .035); f.rotation.z = .3; body.add(f); folded.push(f);
      const p = new T.Group(); p.position.set(.04, .38, s * .12); body.add(p); spread.push(p); p.visible = false;
      p.add(sph(wingM, -.02, 0, s * .3, .15, .025, .3));
      for (let i = 0; i < 5; i++) p.add(sph(wingM, -.13 + i * .045, 0, s * .63, .03, .014, .11));
      const l = limb(.016, .17, legM); l.position.set(.03, .18, s * .06); body.add(l);
      body.add(mesh(BOX, legM, .08, .008, s * .06, .12, .014, .018)); body.add(mesh(BOX, legM, -.02, .008, s * .06, .07, .014, .016));
    }
    return { root, body, head, jaw, eyes, folded, spread, noBlob: false };
  }
  // o: {sc, spread 0/1, flap, beak 0..1, squint, wide, lookAt, tilt, hop}
  function poseCrow(C, t, o) {
    o = o || {};
    C.body.position.y = o.hop || 0;
    C.head.rotation.x = (o.tilt || 0) + Math.sin(t * 1.3) * .04; C.head.rotation.z = Math.sin(t * 2.1) * .04 + (o.headUp || 0);
    C.jaw.rotation.z = -(o.beak || 0) * .55;
    const sp = !!o.spread; C.folded.forEach((f) => f.visible = !sp); C.spread.forEach((p, i) => { p.visible = sp; const s = i ? 1 : -1; p.rotation.x = -s * (o.flap || 0); });
    const blink = Math.sin(t * 1.7 + 1) > .992 ? .2 : 1, sy = o.wide ? 1.15 : 1;
    C.eyes.forEach((e) => { e.scale.set(1, sy * (o.squint ? 1 : blink), o.wide ? 1.1 : 1); e.userData.lid.visible = !!o.squint; });
    C.root.scale.setScalar(o.sc || 1);
    C.root.updateMatrixWorld(true); K3.aimEyes(C.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .6);
  }
  // ---------- Auto, Zeitung, Erdnuss, Plakate ----------
  function makeCar() {
    const r = new T.Group(); r.position.set(CX, 0, CZ); K3.yard.add(r);
    const red = M(0xe5484d, { roughness: .35, metalness: .1 }), glass = M(0x9fd4ff, { roughness: .1, metalness: .2 }), tyre = M(0x222226, { roughness: .8 }), hub = M(0xd8dde4, { metalness: .7, roughness: .3 });
    r.add(mesh(BOX, red, 0, .48, 0, 2.0, .46, .98));
    r.add(mesh(BOX, red, -.1, .86, 0, 1.12, .36, .88));
    r.add(mesh(BOX, glass, -.1, .87, 0, 1.0, .26, .9)); r.add(mesh(BOX, glass, -.1, .87, 0, 1.16, .26, .8));
    for (const [x, z] of [[-.62, .5], [.62, .5], [-.62, -.5], [.62, -.5]]) { const w = mesh(CYL, tyre, x, .22, z, .22, .16, .22); w.rotation.x = PI / 2; r.add(w); const h = mesh(CYL, hub, x, .22, z + Math.sign(z) * .085, .1, .02, .1); h.rotation.x = PI / 2; r.add(h); }
    r.add(sph(M(0xfff3b0, { emissive: 0x887700 }), 1.0, .55, .3, .03, .07, .09)); r.add(sph(M(0xfff3b0, { emissive: 0x887700 }), 1.0, .55, -.3, .03, .07, .09));
    return { root: r };
  }
  function makePaper() { const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const m = mesh(CYL, M(0xece8dc, { roughness: .8 }), 0, -.12, 0, .055, .46, .055); r.add(m); r.add(mesh(CYL, M(0x8a8fa8), 0, -.05, 0, .058, .04, .058)); return { root: r }; }
  function makeNut() { const r = new T.Group(); r.visible = false; K3.scene.add(r); const m = M(0xd9a85a, { roughness: .7 });
    r.add(sph(m, -.04, .035, 0, .05, .035, .035)); r.add(sph(m, .04, .035, 0, .05, .035, .035)); return { root: r }; }
  function posterTex(kind) { return canvasTex(360, 460, (c, w, h) => {
    c.fillStyle = "#f3e2b8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8a5a2a"; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = "#8a3a1a"; c.font = "900 64px Montserrat, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(kind === "wanted" ? "WANTED" : "MASK", w / 2, 62);
    const cx = w / 2, cy = 255;
    if (kind === "wanted") { // Rudis Gesicht: Haut, rote Mütze mit Bommel, große Augen, Lächeln
      c.fillStyle = "#f3c39d"; c.beginPath(); c.arc(cx, cy, 105, 0, 7); c.fill();
      c.fillStyle = "#e23b3b"; c.beginPath(); c.arc(cx, cy - 40, 108, PI, 0); c.fill(); c.fillRect(cx - 115, cy - 52, 230, 26); c.beginPath(); c.arc(cx, cy - 150, 24, 0, 7); c.fill();
      for (const s of [-1, 1]) { c.fillStyle = "#fff"; c.beginPath(); c.arc(cx + s * 38, cy + 10, 26, 0, 7); c.fill(); c.fillStyle = "#161018"; c.beginPath(); c.arc(cx + s * 38 + 4, cy + 12, 13, 0, 7); c.fill(); }
      c.strokeStyle = "#7a3a2a"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.arc(cx, cy + 45, 30, .3, PI - .3); c.stroke();
      c.fillStyle = "#ffc928"; c.fillRect(cx - 110, cy + 100, 220, 40);
    } else { // Höhlenmenschen-Maske: Zottelhaar, Monobraue, große Nase
      c.fillStyle = "#6a3f1f"; for (let i = 0; i < 14; i++) { const a = PI + i / 13 * PI; c.beginPath(); c.arc(cx + Math.cos(a) * 110, cy - 10 + Math.sin(a) * 120, 34, 0, 7); c.fill(); }
      c.fillStyle = "#d9a07a"; c.beginPath(); c.ellipse(cx, cy + 10, 100, 120, 0, 0, 7); c.fill();
      c.fillStyle = "#3a2210"; c.fillRect(cx - 80, cy - 40, 160, 22);
      for (const s of [-1, 1]) { c.fillStyle = "#1d1208"; c.beginPath(); c.ellipse(cx + s * 40, cy, 18, 12, 0, 0, 7); c.fill(); }
      c.fillStyle = "#b9805a"; c.beginPath(); c.ellipse(cx, cy + 45, 30, 34, 0, 0, 7); c.fill();
      c.strokeStyle = "#5a2a1a"; c.lineWidth = 10; c.beginPath(); c.moveTo(cx - 45, cy + 100); c.lineTo(cx + 45, cy + 96); c.stroke();
    } }); }
  function makePoster() { const r = new T.Group(); r.visible = false; K3.scene.add(r);
    posterWanted = new T.MeshStandardMaterial({ map: posterTex("wanted"), roughness: .8 }); posterMask = new T.MeshStandardMaterial({ map: posterTex("mask"), roughness: .8 });
    const pl = new T.Mesh(new T.PlaneGeometry(.9, 1.15), posterWanted); pl.position.set(0, 1.25, .03); r.add(pl);
    r.add(mesh(BOX, M(0x9a6a3e, { roughness: .8 }), 0, 1.25, 0, 1.0, 1.25, .05)); r.add(mesh(BOX, M(0x9a6a3e), 0, .35, -.02, .08, .7, .08));
    return { root: r, pl }; }
  K3.onBuild(() => {
    rudi = K3.rudi; crow = actor(makeCrow(), "Kraehe");
    for (let i = 0; i < 3; i++) crows.push(actor(makeCrow(), "Kraehe" + (i + 2)));
    car = makeCar(); paper = makePaper(); nut = makeNut(); poster = makePoster();
  });
  function reset() { rudi.root.visible = false; crow.root.visible = false; crow.noCheck = false; crow.noBlob = false; crow.root.rotation.set(0, 0, 0);
    crows.forEach((c) => { c.root.visible = false; c.noBlob = false; c.noCheck = false; c.root.rotation.set(0, 0, 0); });
    paper.root.visible = false; nut.root.visible = false; poster.root.visible = false; }
  function inYard() { begin("yard"); car.root.visible = true; reset(); }
  function inStudio() { begin("studio"); reset(); }
  function hand(i) { rudi.root.updateMatrixWorld(true); return rudi.arms[i].localToWorld(V(0, -.62, 0)); }
  function paperInHand(i) { i = i ?? 1; const hp = hand(i); paper.root.visible = true; paper.root.position.copy(hp); rudi.arms[i].getWorldQuaternion(paper.root.quaternion); }
  function crowOnRoof(C, dx, dy) { C.root.visible = true; C.noBlob = true; C.root.position.set(CX - .1 + (dx || 0), ROOF + (dy || 0), CZ); }
  // ---------- 2D-Helfer ----------
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 58px "Montserrat"'; const w = g.measureText(s).width + 70, h = 110; g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, -h / 2 + 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, -h / 2 + 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, -h / 2 + 2, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function clock2d(x, y, hr, mins, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1); g.translate(x, y); const k = easeBack(clamp(a, 0, 1)); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#1d2250"; for (let i = 0; i < 12; i++) { const an = i / 12 * 2 * PI; g.fillRect(Math.sin(an) * 60 - 3, -Math.cos(an) * 60 - 3, 6, 6); }
    const mA = mins / 60 * 2 * PI, hA = (hr + mins / 60) / 12 * 2 * PI; g.strokeStyle = "#1d2250"; g.lineCap = "round"; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(hA) * 38, -Math.cos(hA) * 38); g.stroke();
    g.strokeStyle = "#e5484d"; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(mA) * 58, -Math.cos(mA) * 58); g.stroke();
    g.fillStyle = "#e5484d"; g.font = '900 34px "Montserrat"'; g.textAlign = "center"; g.fillText("WORK AT 9!", 0, 118); g.restore(); }
  function news(a) { if (a <= 0) return; const k = sm(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(-500 * (1 - k), 0);
    g.fillStyle = "#e5484d"; g.fillRect(40, 250, 250, 70); g.fillStyle = "#ffffff"; g.font = '900 40px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("BREAKING", 58, 287);
    g.fillStyle = "rgba(255,255,255,.95)"; g.fillRect(40, 320, 560, 58); g.fillStyle = "#1d2250"; g.font = '900 34px "Montserrat"'; g.fillText("LATE MAN VS CROW", 58, 351); g.restore(); }
  function yearCounter(x, y, n, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-230, -62, 460, 124, 30); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#ffd23f"; g.font = '900 72px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("YEAR " + n, 0, 4); g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .88; if (k <= 0) return; const w = 700, h = 330; x = clamp(x, w / 2 + 24, W - 190 - w / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 56px "Montserrat"'; g.fillText("1 year", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("1 year").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 58px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("17 years", -w / 2 + 40, h / 4 + 28); g.restore(); }
  function feathers(x, y, p) { if (p <= 0 || p >= 1) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#23243a";
    for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * .5, v = 260 + (i % 3) * 90; g.globalAlpha = 1 - p; g.save(); g.translate(x + Math.cos(a) * v * p, y + Math.sin(a) * v * p + 300 * p * p); g.rotate(i + p * 4);
      g.beginPath(); g.ellipse(0, 0, 26, 8, 0, 0, 7); g.fill(); g.restore(); } g.restore(); }

  // ---------- Shots ----------
  // 0 Hook + 7 Callback: Krähe groß auf dem Autodach, Kamera rast heran
  function roofShot(t, lt, o) { o = o || {}; inYard();
    const land = clamp(lt / .45, 0, 1);
    if (o.calm) { crowOnRoof(crow, 0, 0); poseCrow(crow, t, { sc: 1.6, tilt: Math.sin(t * 1.2) * .15, lookAt: K3.camera.position });
      nut.root.visible = true; const nf = clamp(lt / .2, 0, 1); nut.root.position.set(CX + .2, ROOF + (1 - nf * nf) * 1.0, CZ + .3); nut.root.scale.setScalar(1.6); }
    else { crowOnRoof(crow, 0, (1 - sm(land)) * .45); poseCrow(crow, t, { sc: 1.6, spread: land < 1 || lt < .9, flap: lt < .9 ? .5 + Math.sin(lt * 9) * .5 : 0, beak: lt > .25 ? .5 + .5 * Math.sin(lt * 14) : .9, squint: true, lookAt: K3.camera.position }); }
    crow.root.rotation.y = -PI / 2 + .5;
    const p = crow.root.position;
    frameOn(o.calm ? [FR(p.x - .55, p.y, p.z - .5, p.x + .55, p.y + .95, p.z + .5)] : [FR(p.x - .7, p.y, p.z - .7, p.x + .7, p.y + 1.0, p.z + .7)], { az: lerp(o.calm ? -.1 : -.35, .2, sm(clamp(lt / 1.8, 0, 1))), el: lerp(.4, .22, sm(clamp(lt / 1.2, 0, 1))), fill: o.calm ? lerp(.8, .92, sm(clamp(lt / 1.1, 0, 1))) : lerp(.8, .86, sm(clamp(lt / 1.1, 0, 1))), dy: .05, t }); draw();
    if (!o.calm) { const [fx, fy] = scr(p.clone().add(V(0, .6, 0))); feathers(fx, fy, (lt - .05) / .8); } }
  KZ.shot("kHook", (lt, d, t) => { roofShot(t, lt); stamp("I SEE YOU", W * .42, H * .64, (lt + .1) / .2, "#e5484d", -.08); });
  // 1 Nachrichten-Opener: Rudi (spät dran, Uhr 8:59) haut mit der Zeitung nach der Krähe auf dem Autodach, sie flattert hoch
  KZ.shot("kSwat", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    place(rudi, CX - 2.0, CZ + .55, -.25); const sw = Math.sin(lt * 6); poseRudi(rudi, t, { arms: [2.5 + sw * .4, .3], spread: .4, mouth: "o", wide: true, lean: -.05 + sw * .04 });
    paperInHand(0);
    const up = sm(clamp((ph - .35) / .5, 0, 1)); crowOnRoof(crow, -.15 + up * .35, up * .3); crow.root.rotation.y = -1.2;
    poseCrow(crow, t, { sc: 1.5, spread: up > 0, flap: .4 + Math.sin(lt * 8) * .5, beak: up > 0 ? .8 : .2, wide: up > 0, squint: up === 0, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    frameOn([rudi, crow, FR(CX - .7, 0, CZ - .5, CX + .3, ROOF + 1.2, CZ + .5)], { az: lerp(.6, .5, k), el: .12, fill: lerp(.82, .88, k), dy: -.05, t }); draw();
    news(clamp(lt / .3, 0, 1)); clock2d(W * .7, H * .17, 8, 55, (lt - .4) / .3);
    if (ph > .45) stamp("SHOO!", W * .42, H * .64, (ph - .45) * d / .2, "#2f6fd0", .06); });
  // 2 Dialog: Krähe ist zurück auf dem Dach, kneift die Augen zusammen: "I'LL REMEMBER YOU" – Rudi grinst erst, dann große Augen
  KZ.shot("kTalk", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph), ans = ph > .45;
    place(rudi, CX - 1.55, CZ + .65, -.3); poseRudi(rudi, t, { arms: [.2, .6], spread: .05, mouth: ans ? "o" : "smile", wide: ans, nod: ans ? -.1 : .06 });
    paperInHand();
    crowOnRoof(crow, -.3, 0); crow.root.rotation.y = -1.2;
    poseCrow(crow, t, { sc: 1.5, squint: true, beak: ph > .1 && ph < .8 ? .5 + .5 * Math.sin(lt * 16) : 0, tilt: -.12, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    frameOn([rudi, crow], { az: lerp(.7, .6, k), el: .1, fill: lerp(.84, .92, k), dy: -.05, t }); draw();
    const [gx, gy] = scr(crow.head.getWorldPosition(V(0, 0, 0)));
    bubble(clamp(gx - 40, 340, 560), clamp(gy - 300, 330, 560), "I'LL REMEMBER YOU", clamp((lt - .05) / .3, 0, 1), gx, gy - 110, "#e5484d"); });
  // 3 Rate-Frage: Krähe groß, legt den Kopf schief und starrt in die Kamera, Kacheln
  KZ.shot("kQuiz", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    crowOnRoof(crow, 0, 0); crow.root.rotation.y = -PI / 2 + .35;
    poseCrow(crow, t, { sc: 1.6, squint: ph > .45, wide: ph <= .45, tilt: Math.sin(lt * 1.5) * .25, lookAt: K3.camera.position });
    const p = crow.root.position;
    frameOn([FR(p.x - .5, p.y, p.z - .45, p.x + .5, p.y + .95, p.z + .45)], { az: lerp(.35, .12, k), el: .22, fill: lerp(.7, .78, k), dy: -.2, t }); draw();
    txt("HOW LONG", W * .42, H * .13, 70, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) }); txt("IS THE GRUDGE?", W * .42, H * .18, 66, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .62, QUIZ(), clamp((lt - .15) / .6, 0, 1), {}); });
  // 4 Finte + Hinterhalt: "ONE WEEK, TOPS" – am nächsten Morgen kreisen 3 Krähen über Rudi, er hält die Arme über den Kopf
  KZ.shot("kAmbush", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph), amb = ph > .42;
    place(rudi, CX - 1.3, CZ + .9, amb ? -1.1 : -.25);
    poseRudi(rudi, t, amb ? { arms: [.15, .15], spread: 2.2 + Math.sin(lt * 9) * .15, mouth: "o", wide: true, walk: .3 } : { arms: [.3, .9], spread: .05, mouth: "smile", nod: .08 });
    if (!amb) paperInHand();
    const rp = rudi.root.position; const hp = rudi.head.getWorldPosition(V(0, 0, 0));
    if (amb) { crows.forEach((c, i) => { const P = [[-1.15, 2.45, .4], [0, 3.55, -.6], [1.15, 2.55, .5]][i]; c.root.visible = true; c.noBlob = true;
      c.root.position.set(rp.x + P[0] + Math.sin(lt * 2.2 + i * 2) * .12, P[1] + Math.sin(lt * 3 + i) * .1, rp.z + P[2]);
      const a = Math.atan2(-(hp.z - c.root.position.z), hp.x - c.root.position.x); c.root.rotation.set(0, a, 0); poseCrow(c, t + i, { sc: 1.25, spread: true, flap: .2 + Math.sin(lt * 8 + i) * .5, beak: .5 + .5 * Math.sin(lt * 12 + i * 2), squint: true, lookAt: hp }); }); }
    else { crowOnRoof(crow, -.2, 0); crow.root.rotation.y = -1.2; poseCrow(crow, t, { sc: 1.5, squint: true, lookAt: hp }); }
    frameOn(amb ? [rudi, FR(rp.x - 1.7, 0, rp.z - 1.1, rp.x + 1.7, 4.0, rp.z + 1.1)] : [rudi, crow], { az: lerp(.55, .4, k), el: .14, fill: amb ? .92 : .9, dy: -.05, t }); draw();
    if (!amb) stamp("ONE WEEK, TOPS", W * .42, H * .19, (lt - .05) / .25, "#2f6fd0", -.06);
    else { stamp("CAW!", W * .3, H * .2, (ph - .42) * d / .2, "#e5484d", -.12); } });
  // 5 Rehook + Krähen-Schule: Lehrer-Krähe zeigt mit dem Flügel auf ein WANTED-Plakat mit Rudis Gesicht, zwei Schüler-Krähen nicken
  KZ.shot("kTeach", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    poster.root.visible = true; poster.pl.material = posterWanted; poster.root.position.set(0, 0, -.6);
    const pp = V(0, 1.25, -.55);
    crow.root.visible = true; crow.root.position.set(-1.0, 0, -.1); crow.root.rotation.y = -.25;
    poseCrow(crow, t, { sc: 1.9, spread: true, flap: .25 + Math.sin(lt * 4) * .15, beak: .5 + .5 * Math.sin(lt * 10), lookAt: ph < .5 ? K3.camera.position : pp });
    [crows[0], crows[1]].forEach((c, i) => { c.root.visible = true; c.root.position.set(.6 + i * .95, 0, -.1 + i * .7); c.root.rotation.y = PI + .35; poseCrow(c, t + i, { sc: 1.6, wide: true, hop: Math.max(0, Math.sin(lt * 6 + i)) * .03, tilt: Math.sin(lt * 3 + i) * .15, lookAt: ph < .4 ? pp : crow.head.getWorldPosition(V(0, 0, 0)) }); });
    frameOn([crow, crows[0], crows[1], poster], { az: lerp(.15, 0, k), el: .1, fill: lerp(.86, .9, k), dy: .15, t }); draw();
    stamp("CROW SCHOOL", W * .42, H * .12, (lt - .05) / .25, "#36b37e", -.05);
    if (ph > .35) stamp("MEMORIZE!", W * .42, H * .2, (ph - .35) * d / .2, "#e5484d", .06); });
  // 6 Auflösung: Krähen schimpfen auf die Höhlenmenschen-Maske, Zähler YEAR 1 -> 17, Kacheln B, dann EXPECTED/ACTUALLY
  KZ.shot("kReveal", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    poster.root.visible = true; poster.pl.material = posterMask; poster.root.position.set(0, 0, -.6);
    const pp = V(0, 1.25, -.55);
    [crow, crows[0], crows[1]].forEach((c, i) => { c.root.visible = true; const x = [-1.0, .7, 1.35][i]; c.root.position.set(x, 0, [-.1, 0, .6][i]); c.root.rotation.y = i ? PI + .4 : -.3;
      poseCrow(c, t + i, { sc: i ? 1.3 : 1.5, spread: i === 0 && Math.sin(lt * 3) > -.3, flap: .3 + Math.sin(lt * 6 + i) * .3, beak: .5 + .5 * Math.sin(lt * 11 + i * 2), squint: true, hop: Math.max(0, Math.sin(lt * 7 + i)) * .05, lookAt: pp }); });
    frameOn([crow, crows[0], crows[1], poster], { az: lerp(.1, -.05, k), el: .12, fill: lerp(.76, .8, k), dy: -.75, t }); draw();
    yearCounter(W * .42, H * .15, Math.max(1, Math.min(17, Math.round(1 + 16 * sm(clamp(ph / .55, 0, 1))))), clamp(lt / .25, 0, 1));
    if (ph < .38) quizTiles(W * .42, H * .62, QUIZ(), 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 1 });
    else fintCard(W * .42, H * .635, (ph - .38) * d / .45); });
  // 7 Callback: gleiche Einstellung wie Bild 1, aber ruhig – Rudi wirft eine Erdnuss aufs Dach, Krähe schaut freundlich
  KZ.shot("kLoop", (lt, d, t) => { const ph = lt / d; roofShot(t, lt, { calm: true });
    if (ph > .25) stamp("TRUCE?", W * .42, H * .64, (ph - .25) * d / .25, "#36b37e", -.06); });

  window.__crowGrudge = true;
})();
