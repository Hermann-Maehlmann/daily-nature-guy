// 3D-Szene "The Salt, Not The Snow, Hurts Your Dog" (5.12.2026, 16:00, TikTok + YouTube), hook_typ behauptung, opener gameshow.
// Hund "Bello": Beagle (dreifarbig: lohfarben, schwarzer Sattel, weiße Brust/Pfoten/Schwanzspitze, lange Schlappohren, kräftige Schnauze).
// Körper aus dem Umarmungs-Video (22.11.) übernommen, Augen neu mit K3.eye (Pupillen drehen), neue Posen: Pfote heben (Salz brennt), Pfote lecken, Schnee schnüffeln.
// Schauplätze: verschneiter Garten/Gehweg mit gestreutem Salzweg (Garten-Welt mit Schneedecke) + Infografik-Studio.
// Quelle: RSPCA (Rock salt poisoning: meist lecken Tiere das Salz von den Pfoten; Durst, Erbrechen, Trägheit, schwer: Krämpfe, Nierenschäden; Pfoten, Beine, Bauch abwischen).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["Eating snow", "Licking paws"];
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  let dog, rudi, snow, leash, towel, pedestal;
  const PZ = .9; // Salzweg läuft entlang x bei z = PZ

  // ---------- Hund: Beagle ----------
  function makeDog() {
    const tan = M(0xc9803c, { roughness: .8 }), white = M(0xfbf3e6, { roughness: .85 }), black = M(0x2b2420, { roughness: .75 }), nose = M(0x1d1614, { roughness: .3 }), ear = M(0x9a5a2a, { roughness: .8 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const torso = sph(tan, 0, .56, 0, .46, .27, .25); body.add(torso);
    body.add(sph(black, -.06, .66, 0, .36, .19, .235));
    body.add(sph(white, .3, .5, 0, .2, .22, .2));
    body.add(sph(white, 0, .43, 0, .34, .13, .18));
    const col = mesh(new T.TorusGeometry(.17, .03, 10, 28), M(0xe5484d, { roughness: .5 }), .4, .74, 0); col.rotation.set(0, PI / 2, .5); body.add(col); // rotes Halsband
    const legs = [];
    for (const [x, z] of [[.27, .14], [.27, -.14], [-.27, .14], [-.27, -.14]]) { const l = limb(.075, .36, tan); l.position.set(x, .48, z); l.add(sph(white, .035, -.38, 0, .095, .06, .085)); l.add(sph(white, 0, -.28, 0, .078, .1, .078)); body.add(l); legs.push(l); }
    const head = new T.Group(); head.position.set(.46, .88, 0); body.add(head);
    head.add(sph(tan, 0, 0, 0, .27, .25, .25));
    head.add(sph(white, .04, .17, 0, .05, .12, .06));
    head.add(sph(white, .2, -.08, 0, .17, .12, .14));
    head.add(sph(nose, .36, -.03, 0, .06, .05, .065));
    const eyes = [], brows = [], ears = [];
    for (const s of [-1, 1]) {
      const e = new T.Group(); e.position.set(.17, .07, s * .13); e.rotation.y = -s * .45; head.add(e);
      const ey = K3.eye(.078); e.add(ey); e.userData.ey = ey; eyes.push(e);
      const b = mesh(BOX, M(0x8a4a1c), .2, .17, s * .13, .03, .02, .09); head.add(b); brows.push(b);
      const ep = new T.Group(); ep.position.set(-.04, .1, s * .27); head.add(ep);
      ep.add(sph(ear, 0, -.2, 0, .1, .24, .05)); ep.rotation.x = s * .15; ears.push(ep);
    }
    const mouth = new T.Group(); mouth.position.set(.27, -.15, 0); head.add(mouth);
    mouth.add(sph(M(0x5a1a22), 0, 0, 0, .09, .04, .085));
    const happyMo = mesh(new T.TorusGeometry(.05, .011, 8, 16, PI), M(0x3a2018), .3, -.12, 0); happyMo.rotation.set(0, PI / 2, PI); head.add(happyMo);
    const ohMo = sph(M(0x3a1018), .33, -.14, 0, .03, .04, .04); head.add(ohMo);
    const tongue = sph(M(0xff7b8a, { roughness: .3 }), .3, -.24, 0, .06, .1, .05); head.add(tongue);
    const tail = new T.Group(); tail.position.set(-.42, .68, 0); tail.rotation.order = "YZX"; body.add(tail);
    const segs = []; let prev = tail;
    for (let i = 0; i < 10; i++) { const sg = new T.Group(); sg.position.set(i ? -.042 : -.02, 0, 0); prev.add(sg); sg.add(sph(i > 7 ? white : tan, -.02, 0, 0, .06 - i * .003)); segs.push(sg); prev = sg; }
    return { root, body, torso, head, legs, eyes, brows, ears, mouth, happyMo, ohMo, tongue, tail, segs };
  }
  // o: {sc, wag, paw 0..1.6 (Vorderpfote 0 heben), paw2 (Vorderpfote 1), hop, sit, walk, nod (Kopf hoch +/runter -), turn (Kopf drehen),
  //     wide, worried, happy, oh, tongue, lookAt}
  function poseDog(D, t, o) {
    o = o || {};
    const wag = o.wag ?? .4, w = Math.sin(t * 2.2 * 2 * PI);
    D.tail.rotation.y = w * wag; D.tail.rotation.z = -(o.tailDown ? .5 : 1.05);
    D.segs.forEach((s, i) => { s.rotation.z = i ? -.05 : 0; s.rotation.y = i ? -Math.sin(t * 13.8 - i * .3) * wag * .08 : 0; });
    D.torso.scale.set(.46, .27 * (1 + Math.sin(t * 2.4) * .015), .25);
    D.head.rotation.set(0, (o.turn || 0) + Math.sin(t * 1.1) * .03, (o.nod || 0) + Math.sin(t * 1.3) * .03);
    D.brows.forEach((b, i) => { const s = i ? 1 : -1; b.visible = !!o.worried; b.rotation.x = s * .4; });
    const blink = o.wide ? 1 : (Math.sin(t * 2.1 + 1) > .985 ? .15 : 1), wd = o.wide ? 1.18 : 1;
    D.eyes.forEach((e) => e.scale.set(wd, blink * wd, wd));
    D.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.x = s * (.28 + (o.wide ? .2 : 0) + Math.sin(t * 3 + i) * .04); e.rotation.z = o.hop ? Math.sin(t * 14) * .25 : 0; });
    D.mouth.visible = !!o.oh; D.ohMo.visible = false; D.happyMo.visible = !!o.happy && !o.oh; D.tongue.visible = !!o.tongue;
    if (o.tongue) D.tongue.position.y = -.24 + Math.max(0, Math.sin(t * 11)) * .04;
    const walk = o.walk || 0; D.legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 9 + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)) * .45 * walk; });
    const sit = o.sit || 0; D.body.rotation.z = sit * .42; D.body.position.y = Math.abs(Math.sin(t * 9)) * .04 * walk - sit * .12 + (o.hop || 0);
    D.legs.forEach((l, i) => { if (i > 1) l.rotation.z += -sit * .9; else l.rotation.z += -sit * .38; });
    D.legs[0].rotation.z += o.paw || 0; D.legs[1].rotation.z += o.paw2 || 0;
    D.root.scale.setScalar(o.sc || 1);
    D.root.updateMatrixWorld(true); K3.aimEyes(D.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .6);
  }
  // ---------- Schnee, Salzweg, Leine, Handtuch, Sockel ----------
  function makeSnow() {
    const r = new T.Group(); K3.yard.add(r);
    const sn = M(0xf4f8ff, { roughness: .95 });
    const d = new T.Mesh(new T.CircleGeometry(39, 64), sn); d.rotation.x = -PI / 2; d.position.y = .02; d.receiveShadow = true; r.add(d);
    const road = mesh(BOX, M(0x9aa0ad, { roughness: .9 }), 0, .025, PZ, 16, .02, 1.5); road.receiveShadow = true; r.add(road);
    const salt = M(0xffffff, { roughness: .25, emissive: 0x334455 }), salt2 = M(0xd8c7b0, { roughness: .7 });
    for (let i = 0; i < 240; i++) { const x = ((i * 7.31) % 16) - 8, z = PZ - .7 + ((i * 3.77) % 1.4), s = .025 + (i % 3) * .01;
      const c = mesh(BOX, i % 4 ? salt : salt2, x, .045, z, s, s * .8, s); c.rotation.set(i, i * 2, 0); r.add(c); }
    for (const [x, z, s] of [[-3, -1.2, .5], [2.6, -1.4, .6], [-5, 2.6, .5], [4.6, 2.8, .4], [1.4, -.6, .35]]) r.add(sph(sn, x, 0, z, s * 1.6, s * .55, s * 1.2)); // Schneehaufen
    for (const [x, z, rr] of [[-4.5, -3.5, .9], [-3.6, -4.4, .7], [4.6, -2, .8], [5.2, -3, .6], [-5.5, -1, .7]]) r.add(sph(sn, x, rr * 1.2, z, rr * .85, rr * .35, rr * .85)); // Schneehauben auf Büschen
    return r;
  }
  function makeLeash() { const m = new T.Mesh(new T.CylinderGeometry(.018, .018, 1, 8), M(0x2f6fd0, { roughness: .5 })); m.visible = false; K3.scene.add(m); return m; }
  function leashBetween(a, b) { leash.visible = true; const mid = a.clone().add(b).multiplyScalar(.5); leash.position.copy(mid); const dir = b.clone().sub(a); leash.scale.set(1, dir.length(), 1); leash.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); }
  function makeTowel() { const r = new T.Group(); r.visible = false; K3.scene.add(r); r.add(mesh(BOX, M(0x36b3c9, { roughness: .9 }), 0, 0, 0, .24, 1, .05)); r.add(mesh(BOX, M(0xffffff, { roughness: .9 }), 0, .45, 0, .25, .06, .055)); r.add(mesh(BOX, M(0xffffff, { roughness: .9 }), 0, -.45, 0, .25, .06, .055)); return r; }
  function towelBetween(a, b) { towel.visible = true; const dir = b.clone().sub(a); towel.position.copy(a.clone().add(b).multiplyScalar(.5)); towel.scale.set(1, dir.length(), 1); towel.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); }
  function makePedestal() { const r = new T.Group(); r.visible = false; K3.studio.add(r); r.add(mesh(CYL, M(0x2a3170, { roughness: .6 }), 0, .1, 0, 1.0, .2, 1.0)); r.add(mesh(CYL, M(0xffd23f, { roughness: .4 }), 0, .205, 0, 1.02, .02, 1.02)); return r; }
  K3.onBuild(() => { rudi = K3.rudi; dog = actor(makeDog(), "Hund"); snow = makeSnow(); leash = makeLeash(); towel = makeTowel(); pedestal = makePedestal(); });
  function reset() { rudi.root.visible = false; dog.root.visible = false; dog.root.rotation.set(0, 0, 0); dog.root.position.set(0, 0, 0); leash.visible = false; towel.visible = false; pedestal.visible = false; rudi.hat.visible = true; }
  function inYard() { begin("yard"); snow.visible = true; reset(); K3.scene.fog = new T.Fog(0xe4eefc, 14, 40); }
  function inStudio() { begin("studio"); reset(); }
  function hand(i) { rudi.root.updateMatrixWorld(true); return rudi.arms[i].localToWorld(V(0, -.62, 0)); }
  function collar() { dog.root.updateMatrixWorld(true); return dog.body.localToWorld(V(.4, .74, 0)); }
  function pawPos(i) { dog.root.updateMatrixWorld(true); return dog.legs[i].localToWorld(V(.03, -.38, 0)); }
  // ---------- 2D-Helfer ----------
  function flakes(t, a) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .8 * (a ?? 1); g.fillStyle = "#ffffff";
    for (let i = 0; i < 50; i++) { const sp = 60 + (i % 7) * 25, x = ((i * 157.3 + Math.sin(t * .8 + i) * 30) % W + W) % W, y = ((i * 263.7 + t * sp) % H), r = 3 + (i % 4) * 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
  function sparks(x, y, p) { if (p <= 0 || p >= 1) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * .32, v = 160 + (i % 3) * 70; g.globalAlpha = 1 - p; g.fillStyle = i % 2 ? "#ffffff" : "#ffe9a8";
      g.save(); g.translate(x + Math.cos(a) * v * p, y + Math.sin(a) * v * p + 260 * p * p); g.rotate(i + p * 5); g.fillRect(-9, -9, 18, 18); g.restore(); } g.restore(); }
  function showBanner(a) { if (a <= 0) return; const k = sm(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(-560 * (1 - k), 0);
    const grd = g.createLinearGradient(40, 0, 660, 0); grd.addColorStop(0, "#8a3ad8"); grd.addColorStop(1, "#e5484d");
    g.fillStyle = grd; g.beginPath(); g.roundRect(40, 250, 620, 84, 24); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 42px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("★ SNOW WALK SHOW", 62, 293);
    for (let i = 0; i < 6; i++) { g.fillStyle = Math.sin(Date.now ? i * 2.1 : 0) > 0 ? "#ffd23f" : "#ffffff"; } g.restore(); }
  function timer(x, y, secs, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.94)"; g.beginPath(); g.roundRect(-130, -62, 260, 124, 30); g.fill(); g.strokeStyle = secs < 50 ? "#e5484d" : "#ffd23f"; g.lineWidth = 7; g.stroke();
    g.fillStyle = secs < 50 ? "#ff6b6b" : "#ffd23f"; g.font = '900 76px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("0:" + String(Math.max(0, secs)).padStart(2, "0"), 0, 6); g.restore(); }
  function trophy(x, y, a, label) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 2, 0, 1); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#f2c230"; g.strokeStyle = "#a87a10"; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, -70); g.lineTo(60, -70); g.quadraticCurveTo(58, 10, 0, 22); g.quadraticCurveTo(-58, 10, -60, -70); g.fill(); g.stroke();
    g.lineWidth = 12; g.strokeStyle = "#f2c230"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 62, -40, 26, s > 0 ? -PI / 2 : PI / 2, s > 0 ? PI / 2 : PI * 1.5, s < 0); g.stroke(); }
    g.fillStyle = "#f2c230"; g.fillRect(-12, 20, 24, 34); g.fillStyle = "#1d2250"; g.fillRect(-58, 54, 116, 26); g.fillStyle = "#ffffff"; g.font = '900 18px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label || "CHAMPION", 0, 68); g.restore(); }
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 58px "Montserrat"'; const w = g.measureText(s).width + 70, h = 110; g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function sodium(x, y, v, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-300, -70, 600, 140, 30); g.fill();
    g.fillStyle = "#ffffff"; g.font = '900 34px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("SALT IN BLOOD", -270, -30);
    g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.roundRect(-270, 4, 540, 40, 20); g.fill();
    const grd = g.createLinearGradient(-270, 0, 270, 0); grd.addColorStop(0, "#36b37e"); grd.addColorStop(.55, "#ffd23f"); grd.addColorStop(1, "#e5484d");
    g.fillStyle = grd; g.beginPath(); g.roundRect(-270, 4, 540 * clamp(v, .04, 1), 40, 20); g.fill(); g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .66; if (k <= 0) return; const w = 700, h = 330; x = clamp(x, w / 2 + 24, W - 190 - w / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 56px "Montserrat"'; g.fillText("Eating snow", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Eating snow").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 58px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Licking paws", -w / 2 + 40, h / 4 + 28); g.restore(); }

  // ---------- Shots ----------
  // 0 Hook + 7 Callback: Bello groß auf dem Salzweg
  function pathShot(t, lt, o) { o = o || {}; inYard();
    const dx = o.calm ? 0 : Math.min(lt, 1.2) * .25;
    place(dog, -.2 + dx, PZ, o.calm ? .2 : -.45);
    if (o.calm) {
      const wipe = Math.sin(lt * 9);
      poseDog(dog, t, { sc: 1.25, paw: 1.25, happy: true, tongue: true, wag: .7, lookAt: K3.camera.position });
      place(rudi, 1.55, PZ - .7, PI + .9); poseRudi(rudi, t, { arms: [.15, .75 + wipe * .1], spread: .05, mouth: "smile", lean: .18 });
      const pp = pawPos(0).add(V(.06 + wipe * .03, .05, 0)); towelBetween(hand(1), pp);
      frameOn([dog, rudi], { az: lerp(.25, .4, sm(clamp(lt / 1.6, 0, 1))), el: .2, fill: lerp(.86, .92, sm(clamp(lt / 1.2, 0, 1))), dy: .02, t }); draw();
    } else {
      const ph = Math.sin(lt * 9);
      poseDog(dog, t, { sc: 1.3, paw: ph > 0 ? 1.15 * ph : 0, paw2: ph < 0 ? -1.15 * ph : 0, hop: Math.max(0, Math.sin(lt * 18)) * .06, wide: true, oh: true, worried: true, wag: .1, tailDown: true, lookAt: K3.camera.position });
      const p = dog.root.position;
      frameOn([dog], { az: lerp(-.25, .2, sm(clamp(lt / 1.8, 0, 1))), el: lerp(.32, .2, sm(clamp(lt / 1.2, 0, 1))), fill: lerp(.78, .84, sm(clamp(lt / 1.1, 0, 1))), dy: .02, t }); draw();
      const [sx, sy] = scr(pawPos(Math.sin(lt * 9) > 0 ? 1 : 0)); sparks(sx, sy, ((lt * 9 / PI) % 1)); }
    flakes(t); }
  KZ.shot("sHook", (lt, d, t) => { pathShot(t, lt); stamp("OUCH!", W * .27, H * .31, (lt + .1) / .2, "#e5484d", -.1); });
  // 1 Gameshow-Opener: Rudi zerrt Bello an der Leine über den Salzweg, Banner, Countdown 1:00, Pokal
  KZ.shot("sShow", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    const x0 = -1.6 + lt * .55;
    place(rudi, x0 + 1.1, PZ - .35, 0); poseRudi(rudi, t, { arms: [.2, -.5], spread: .1, walk: 1, mouth: "smile", lean: -.05 });
    place(dog, x0 - .4, PZ + .2, 0); const pw = Math.sin(lt * 10); poseDog(dog, t, { walk: .6, paw: pw > .5 ? .6 : 0, paw2: pw < -.5 ? .6 : 0, wide: true, oh: true, worried: true, wag: .1, tailDown: true, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    leashBetween(hand(0), collar());
    frameOn([rudi, dog], { az: lerp(.55, .45, k), el: .14, fill: lerp(.86, .92, k), dy: -.05, t }); draw();
    flakes(t); showBanner(clamp(lt / .3, 0, 1)); timer(W * .64, H * .22, 60 - Math.floor(ph * 10), (lt - .35) / .3); trophy(W * .2, H * .25, (lt - .7) / .3, "CHAMPION");
    if (ph > .6) { const [sx, sy] = scr(pawPos(0)); sparks(sx, sy, (ph - .6) / .35); } });
  // 2 Dialog + Finte: Bello schnüffelt am Schneehaufen, Rudi: "NO SNOW, BELLO!" -> Stempel SAVED!
  KZ.shot("sSnow", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph), stop = ph > .3;
    place(dog, .3, PZ + .5, -.4); poseDog(dog, t, { nod: stop ? .05 : -.55, turn: stop ? .5 : 0, wide: stop, wag: stop ? .1 : .5, lookAt: stop ? rudi.head.getWorldPosition(V(0, 0, 0)) : V(1.5, 0, PZ + 1) });
    place(rudi, -.9, PZ - .4, -.55); poseRudi(rudi, t, { arms: [.2, stop ? 1.45 + Math.sin(lt * 8) * .12 : .3], spread: .3, mouth: "o", wide: true, lean: stop ? .08 : 0 });
    leashBetween(hand(0), collar());
    frameOn([rudi, dog], { az: lerp(.5, .4, k), el: .14, fill: lerp(.84, .9, k), dy: -.05, t }); draw();
    flakes(t);
    const [hx, hy] = scr(rudi.head.getWorldPosition(V(0, 0, 0)));
    bubble(clamp(hx + 60, 360, 540), clamp(hy - 260, 300, 520), "NO SNOW, BELLO!", clamp((lt - .05) / .3, 0, 1), hx, hy - 110, "#e5484d");
    if (ph > .62) stamp("SAVED!", W * .42, H * .63, (ph - .62) * d / .2, "#36b37e", .06); });
  // 3 Rate-Frage: Bello groß, legt den Kopf schief, Kacheln
  KZ.shot("sQuiz", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    place(dog, 0, PZ, .45); poseDog(dog, t, { sc: 1.3, turn: Math.sin(lt * 1.6) * .2, nod: .05, wide: ph < .5, worried: ph >= .5, wag: .3, lookAt: K3.camera.position });
    dog.head.rotation.x = Math.sin(lt * 1.5) * .25;
    const p = dog.root.position;
    frameOn([dog], { az: lerp(.3, .1, k), el: .2, fill: lerp(.66, .72, k), dy: -.22, t }); draw();
    flakes(t, .6);
    txt("HOW DO DOGS", W * .42, H * .13, 68, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) }); txt("SWALLOW SALT?", W * .42, H * .18, 66, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .6, QUIZ(), clamp((lt - .15) / .6, 0, 1), {}); });
  // 4 Zu Hause: Bello sitzt vor der Hütte und leckt die Pfote, Rudi jubelt im Hintergrund mit Pokal
  KZ.shot("sLick", (lt, d, t) => { inYard(); const ph = lt / d, k = sm(ph);
    place(dog, -.6, -.1, -.35); const lk = Math.sin(lt * 7);
    poseDog(dog, t, { sc: 1.2, sit: 1, paw: 1.5 + lk * .08, nod: -.8, turn: -.15, tongue: true, wag: .2, lookAt: pawPos(0) });
    frameOn([dog], { az: lerp(.35, .2, k), el: .16, fill: lerp(.66, .74, k), dy: -.1, t }); draw();
    flakes(t, .7);
    stamp("SLURP", W * .42, H * .63, (lt - .35) / .2, "#e5484d", -.06); });
  // 5 Rehook + stärkster Fakt: Studio, Bello schlapp auf dem Sockel, Salz-im-Blut-Balken steigt, Karte mit Folgen
  KZ.shot("sKidney", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    pedestal.visible = true; pedestal.position.set(0, 0, 0);
    dog.root.visible = true; dog.root.position.set(-.1, .21, 0); dog.root.rotation.y = .5;
    poseDog(dog, t, { sc: 1.25, worried: true, wide: ph > .45, wag: 0, tailDown: true, nod: -.15, oh: ph > .45, lookAt: K3.camera.position });
    frameOn([dog, pedestal], { az: lerp(.25, .1, k), el: .16, fill: lerp(.66, .72, k), dy: .3, t }); draw();
    stamp("WORST PART?", W * .42, H * .12, (lt - .02) / .22, "#e5484d", -.05);
    sodium(W * .42, H * .2, sm(clamp((lt - .3) / 1.4, 0, 1)) * .95, (lt - .2) / .3);
    infoCard(W * .42, H * .615, 600, 200, clamp((lt - .9) / .4, 0, 1), "TOO MUCH SALT", "#e5484d", ["thirst · vomiting", "kidney damage"], 44); });
  // 6 Auflösung: Kacheln B, dann EXPECTED/ACTUALLY, Bello leckt auf dem Sockel die Pfote
  KZ.shot("sReveal", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    pedestal.visible = true; pedestal.position.set(0, 0, 0);
    dog.root.visible = true; dog.root.position.set(-.1, .21, 0); dog.root.rotation.y = .5;
    poseDog(dog, t, { sc: 1.25, sit: 1, paw: 1.5 + Math.sin(lt * 7) * .08, nod: -.8, turn: -.15, tongue: true, wag: .2, lookAt: K3.camera.position });
    frameOn([dog, pedestal], { az: lerp(.1, -.05, k), el: .16, fill: lerp(.66, .7, k), dy: .45, t }); draw();
    if (ph < .38) quizTiles(W * .42, H * .6, QUIZ(), 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 1 });
    else fintCard(W * .42, H * .645, (ph - .38) * d / .45);
    if (ph > .55) stamp("WIPE PAWS!", W * .42, H * .13, (ph - .55) * d / .2, "#36b37e", -.05); });
  // 7 Callback: gleiche Einstellung wie Bild 1, Rudi wischt Bello mit dem Handtuch die Pfote ab
  KZ.shot("sLoop", (lt, d, t) => { const ph = lt / d; pathShot(t, lt, { calm: true });
    if (ph > .2) stamp("CLEAN!", W * .42, H * .63, (ph - .2) * d / .25, "#36b37e", -.06); });

  window.__dogSaltPaws = true;
})();
