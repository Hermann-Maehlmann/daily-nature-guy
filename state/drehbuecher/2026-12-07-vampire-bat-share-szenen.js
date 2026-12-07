// 3D-Szene "Why Do Vampire Bats Share Their Blood Dinner?" (7.12.2026, 21:00, nur TikTok), hook_typ why, opener horror-trailer.
// Gemeine Vampirfledermaus (Desmodus rotundus): graubraunes Fell, hellerer Bauch, kurze stumpfe "Schweine"-Schnauze mit rosa Nasenpolster,
// spitze Ohren, zwei kleine weiße Schneidezähne, dunkle Flughäute mit Fingerknochen, langer Daumen mit Kralle, hängt kopfüber.
// Schauplätze: Fledermaushöhle bei Nacht + Infografik-Studio (Hängestange).
// Quelle: Carter & Wilkinson, Proc. R. Soc. B 2013; Smithsonian STRI; Scientific American 2026 (etwa 2 Nächte ohne Blut = Tod).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["Only family", "Old friends"];
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  let rock, rudi, cave, rod, batA, batB, batC, drop, torch, bowl, caveTex;
  const CE = 2.8, ROD = 2.45;
  // Paar-Positionen: A (satt, groß) schaut nach +x, B (hungrig, dünn, kleiner) schaut nach -x, Schnauzen fast Spitze an Spitze
  const AX = 0, BX = .68, BDROP = .14, RY = .42;

  // ---------- Vampirfledermaus ----------
  function makeBat(o) {
    o = o || {}; const th = o.thin ? .8 : 1;
    const fur = M(o.col || 0x7a6252, { roughness: .8 }), belly = M(o.bel || 0xae927c, { roughness: .85 }), wingM = M(0x4e3542, { roughness: .6 }),
      boneM = M(0x3a2632, { roughness: .6 }), skinM = M(0xe0a2a0, { roughness: .5 }), noseM = M(0xb86a72, { roughness: .45 }), fangM = M(0xffffff, { roughness: .2 });
    const root = new T.Group(), hang = new T.Group(); hang.rotation.x = PI; root.add(hang);
    const body = new T.Group(); hang.add(body);
    // Füße mit Krallen oben an der Decke (y = 0), kurze Beine
    for (const s of [-1, 1]) { const l = limb(.016, .06, boneM); l.position.set(-.03, .085, s * .045); body.add(l);
      for (const dz of [-.012, 0, .012]) body.add(sph(boneM, -.01, .02, s * .045 + dz, .022, .01, .007)); }
    body.add(sph(fur, 0, .25, 0, .13 * th, .17, .12 * th));
    body.add(sph(belly, .045 * th, .24, 0, .1 * th, .13, .095 * th));
    body.add(sph(fur, .01, .36, 0, .12 * th, .085, .115 * th));
    const head = new T.Group(); head.position.set(.04, .49, 0); head.scale.setScalar(1.2); body.add(head);
    head.add(sph(fur, 0, 0, 0, .12, .105, .11));
    head.add(sph(skinM, .1, -.025, 0, .055, .045, .06)); // kurze Schnauze
    head.add(sph(noseM, .148, -.012, 0, .014, .03, .042)); // Nasenpolster
    for (const s of [-1, 1]) { const f = mesh(new T.CylinderGeometry(0, .011, .034, 10), fangM, .118, -.07, s * .018); head.add(f); } // zwei Schneidezähne
    const jaw = new T.Group(); jaw.position.set(.09, -.06, 0); head.add(jaw);
    jaw.add(sph(skinM, .025, -.006, 0, .04, .014, .042));
    const mouthIn = sph(M(0x5a1a22, { roughness: .6 }), .085, -.065, 0, .028, .016, .03); head.add(mouthIn); mouthIn.visible = false;
    for (const s of [-1, 1]) { const ear = new T.Group(); ear.position.set(-.02, .06, s * .075); ear.rotation.set(0, -s * .35, 0); ear.rotation.x = s * .62; head.add(ear);
      ear.add(mesh(new T.CylinderGeometry(0, .07, .2, 18), fur, 0, .1, 0, 1, 1, .42));
      ear.add(mesh(new T.CylinderGeometry(0, .048, .14, 14), skinM, .022, .085, 0, 1, 1, .28)); }
    const eyes = [];
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.078, .032, s * .062); e.rotation.y = -s * .5; head.add(e);
      const ey = K3.eye(.042); e.add(ey); e.userData.ey = ey; eyes.push(e);
      const lid = sph(fur, 0, .042 * .6, 0, .045, .026, .048); lid.visible = false; e.add(lid); e.userData.lid = lid; }
    const folded = [], spread = [];
    for (const s of [-1, 1]) {
      const fw = new T.Group(); body.add(fw); folded.push(fw);
      const cl = sph(wingM, .012, .27, s * .085 * th, .11 * th, .2, .07); cl.rotation.x = -s * .12; fw.add(cl); // Flügel als Umhang um den Körper gefaltet
      fw.add(sph(boneM, .0, .44, s * .1 * th, .016, .05, .016));
      fw.add(sph(boneM, .02, .43, s * .11 * th, .012, .03, .012)); fw.add(sph(skinM, .03, .455, s * .11 * th, .012)); // Daumen mit Kralle
      const p = new T.Group(); p.position.set(0, .36, s * .1 * th); body.add(p); spread.push(p); p.visible = false;
      p.add(sph(wingM, -.02, -.06, s * .25, .02, .2, .24));
      for (const [y, z, r] of [[.07, .42, -.35], [-.06, .46, 0], [-.2, .36, .5]]) { const b = mesh(CYL, boneM, -.01, y / 2, s * z / 2, .009, Math.hypot(y, z), .009); b.rotation.x = s * (PI / 2 - Math.atan2(y, z)); p.add(b); }
      for (let i = 0; i < 3; i++) p.add(sph(wingM, -.02, -.2 + i * .02, s * (.14 + i * .12), .018, .07, .06));
      p.add(sph(boneM, 0, .1, s * .05, .01, .03, .01)); p.add(sph(skinM, 0, .13, s * .05, .012));
    }
    return { root, hang, body, head, jaw, mouthIn, eyes, folded, spread };
  }
  // o: {sc, spread, flap, mouth 0..1, wide, lid, lookAt, sway, tilt}
  function poseBat(B, t, o) {
    o = o || {};
    B.body.rotation.z = (o.sway || 0) + Math.sin(t * 1.4) * .03;
    B.head.rotation.z = (o.tilt || 0) + Math.sin(t * 1.9) * .04;
    const m = o.mouth || 0; B.jaw.rotation.z = -m * .6; B.mouthIn.visible = m > .15;
    const sp = !!o.spread; B.folded.forEach((f) => f.visible = !sp); B.spread.forEach((p, i) => { p.visible = sp; const s = i ? 1 : -1; p.rotation.x = s * (o.flap || 0); p.rotation.y = -s * .25; });
    const blink = Math.sin(t * 1.6 + 2) > .992 ? .2 : 1, sy = o.wide ? 1.18 : 1;
    B.eyes.forEach((e) => { e.scale.set(1, sy * (o.lid ? 1 : blink), o.wide ? 1.1 : 1); e.userData.lid.visible = !!o.lid; });
    B.root.scale.setScalar(o.sc || 1);
    B.root.updateMatrixWorld(true); K3.aimEyes(B.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .6);
  }
  function hangAt(B, x, y, z, ry) { B.root.visible = true; B.noBlob = true; B.root.position.set(x, y, z); B.root.rotation.set(0, ry || 0, 0); }
  function mouthPos(B) { B.root.updateMatrixWorld(true); return B.head.localToWorld(V(.15, -.05, 0)); }

  // ---------- Höhle, Stange, Requisiten ----------
  function makeCave() {
    const r = new T.Group(); const rock = M(0x5b4a6e, { roughness: .9 }), rock2 = M(0x6c5a80, { roughness: .9 }), floor = M(0x3e3150, { roughness: .95 });
    const fl = new T.Mesh(new T.CircleGeometry(30, 64), floor); fl.rotation.x = -PI / 2; fl.receiveShadow = true; r.add(fl);
    r.add(mesh(BOX, rock, 0, CE + .3, -2, 18, .6, 16));
    // Stummel über B (B hängt etwas tiefer, damit die Schnauzen auf gleicher Höhe sind)
    r.add(mesh(new T.CylinderGeometry(.09, .05, BDROP + .02, 16), rock2, BX + .02, CE - BDROP / 2 + .01, 0));
    let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const x = -7 + rnd() * 14, z = -9 + rnd() * 8.5; if (Math.abs(x) < 2.2 && z > -2.5) continue; const h = .4 + rnd() * 1.1;
      r.add(mesh(new T.CylinderGeometry(.13 + rnd() * .12, 0, h, 12), i % 2 ? rock : rock2, x, CE - h / 2, z)); }
    for (let i = 0; i < 16; i++) { const x = -7 + rnd() * 14, z = -9 + rnd() * 8; if (Math.abs(x) < 2.5 && z > -3) continue; const h = .3 + rnd() * .9;
      r.add(mesh(new T.CylinderGeometry(0, .15 + rnd() * .15, h, 12), rock2, x, h / 2, z)); }
    r.add(mesh(new T.CylinderGeometry(9, 9, 6, 48, 1, true, PI * .6, PI * .8), M(0x4a3b5e, { roughness: .95, side: T.BackSide }), 0, 2.4, -1));
    return { root: r };
  }
  function makeRod() { const r = new T.Group(); const wood = M(0x9a6a3e, { roughness: .8 });
    const bar = mesh(CYL, wood, 0, ROD + .04, 0, .05, 3.4, .05); bar.rotation.z = PI / 2; r.add(bar);
    for (const x of [-1.7, 1.7]) r.add(mesh(CYL, wood, x, ROD / 2, 0, .06, ROD + .1, .06));
    r.add(mesh(CYL, wood, BX + .02, ROD - BDROP / 2 + .02, 0, .018, BDROP, .018)); // Schlaufe für B
    return { root: r }; }
  function makeDrop() { const m = sph(M(0xd7263d, { roughness: .15 }), 0, 0, 0, .028, .036, .028); m.visible = false; K3.scene.add(m); return m; }
  function makeTorch() { const r = new T.Group(); r.visible = false; K3.scene.add(r);
    r.add(mesh(CYL, M(0x30343c, { roughness: .4 }), 0, -.1, 0, .045, .26, .045)); r.add(mesh(CYL, M(0xfff3b0, { emissive: 0xffe066, emissiveIntensity: 1 }), 0, -.24, 0, .055, .03, .055)); return { root: r }; }
  function makeBowl() { const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const b = mesh(new T.SphereGeometry(.17, 32, 16, 0, 2 * PI, PI / 2, PI / 2), M(0x2f8fd8, { roughness: .4, side: T.DoubleSide }), 0, 0, 0); r.add(b);
    const soup = new T.Mesh(new T.CircleGeometry(.155, 32), M(0xf2a23a, { roughness: .4 })); soup.rotation.x = -PI / 2; soup.position.y = -.025; r.add(soup); return { root: r }; }
  K3.onBuild(() => {
    rudi = K3.rudi;
    cave = actor(makeCave(), "Hoehle"); rod = actor(makeRod(), "Stange");
    for (const a of [cave, rod]) { a.noCheck = true; a.noBlob = true; a.noEyeCheck = true; }
    batA = actor(makeBat({}), "Fledermaus-satt"); batB = actor(makeBat({ thin: true, col: 0x7d6656 }), "Fledermaus-hungrig"); batC = actor(makeBat({ col: 0x947560 }), "Fledermaus3");
    drop = makeDrop(); torch = makeTorch(); bowl = makeBowl();
    rock = mesh(new T.CylinderGeometry(.42, .55, .25, 20), M(0x6c5a80, { roughness: .9 }), -1.0, .125, .55); rock.visible = false; K3.scene.add(rock);
    caveTex = canvasTex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a2150"); gr.addColorStop(.6, "#3a2c66"); gr.addColorStop(1, "#4b3a70"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  });
  function reset() { rudi.root.visible = false; rudi.root.rotation.set(0, 0, 0); [batA, batB, batC].forEach((b) => { b.root.visible = false; b.noCheck = false; });
    drop.visible = false; rock.visible = false; torch.root.visible = false; bowl.root.visible = false; }
  function inCave(dark) { begin("studio"); K3.studio.visible = false; K3.scene.background = caveTex; K3.scene.fog = new T.Fog(0x2a2150, 9, 30); K3.hemi.intensity = dark ? .62 : .8; reset(); cave.root.visible = true; }
  function inStudio() { begin("studio"); reset(); rod.root.visible = true; K3.studio.children.forEach((c) => { if (c.material && c.material.emissive && c.scale.x < .1) c.visible = false; }); }
  function hand(i) { rudi.root.updateMatrixWorld(true); return rudi.arms[i].localToWorld(V(0, -.62, 0)); }
  function torchInHand(i) { const hp = hand(i); torch.root.visible = true; torch.root.position.copy(hp); rudi.arms[i].getWorldQuaternion(torch.root.quaternion); }
  function pair(sw) { hangAt(batA, AX, CE, 0, -RY); hangAt(batB, BX, CE - BDROP, 0, PI + RY); return sw; }
  function pairStudio() { hangAt(batA, AX, ROD, 0, -RY); hangAt(batB, BX, ROD - BDROP, 0, PI + RY); }
  function dropFlow(t, sp) { const a = mouthPos(batA), b = mouthPos(batB), k = (t * (sp || 1.6)) % 1; drop.visible = true; drop.position.lerpVectors(a, b, sm(k)); drop.position.y -= Math.sin(k * PI) * .02; }
  // ---------- 2D-Helfer ----------
  function bubble(x, y, s, a, tx, ty, col, fs) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 ' + (fs || 54) + 'px "Montserrat"'; const w = g.measureText(s).width + 70, h = 104; g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function clock2d(x, y, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1); g.translate(x, y); const k = easeBack(clamp(a, 0, 1)); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#1d2250"; for (let i = 0; i < 12; i++) { const an = i / 12 * 2 * PI; g.fillRect(Math.sin(an) * 54 - 3, -Math.cos(an) * 54 - 3, 6, 6); }
    const mA = 59 / 60 * 2 * PI, hA = (11 + 59 / 60) / 12 * 2 * PI; g.strokeStyle = "#1d2250"; g.lineCap = "round"; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(hA) * 34, -Math.cos(hA) * 34); g.stroke();
    g.strokeStyle = "#e5484d"; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(mA) * 52, -Math.cos(mA) * 52); g.stroke();
    g.fillStyle = "#ffd23f"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.font = '900 32px "Montserrat"'; g.textAlign = "center"; g.strokeText("BAT HERO EXAM", 0, 108); g.fillText("BAT HERO EXAM", 0, 108); g.restore(); }
  function horror(a, t) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const gr = g.createRadialGradient(W / 2, H * .45, H * .22, W / 2, H * .45, H * .7); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(40,0,10,.75)"); g.globalAlpha = clamp(a, 0, 1); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const fl = Math.sin(t * 37) > .85 ? .6 : 1; g.globalAlpha = clamp(a, 0, 1) * fl; g.font = '900 96px "Georgia", serif'; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 10; g.strokeStyle = "#1a0006"; g.strokeText("MIDNIGHT", W * .42, H * .135); g.fillStyle = "#ff2a3a"; g.fillText("MIDNIGHT", W * .42, H * .135);
    g.fillStyle = "#ff2a3a"; for (const [x, l] of [[W * .25, 40], [W * .37, 64], [W * .52, 30], [W * .6, 52]]) { const L = l * clamp(a * 1.5, 0, 1); g.fillRect(x - 4, H * .135 + 40, 8, L); g.beginPath(); g.arc(x, H * .135 + 40 + L, 9, 0, 7); g.fill(); }
    g.restore(); }
  function calendar(x, y, n, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    for (let i = 0; i < 2; i++) { const cx = (i - .5) * 250; g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(cx - 105, -95, 210, 190, 24); g.fill(); g.fillStyle = "#e5484d"; g.beginPath(); g.roundRect(cx - 105, -95, 210, 56, [24, 24, 0, 0]); g.fill();
      g.fillStyle = "#ffffff"; g.font = '900 32px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NIGHT " + (i + 1), cx, -67);
      g.fillStyle = "#1d2250"; g.font = '900 34px "Montserrat"'; g.fillText("NO FOOD", cx, 4);
      if (n > i) { const q = clamp(n - i, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(cx - 70, -25); g.lineTo(cx - 70 + 140 * q, -25 + 100 * q); g.stroke(); } }
    g.restore(); }
  function battery(x, y, lvl, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1); g.translate(x, y);
    g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.beginPath(); g.roundRect(-90, -40, 170, 80, 14); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(84, -16, 14, 32);
    g.fillStyle = lvl > .4 ? "#36b37e" : "#e5484d"; g.fillRect(-80, -30, 150 * clamp(lvl, .04, 1), 60); g.restore(); }
  function tally(x, y, n, a, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-95, -46, 190, 92, 22); g.fill(); g.strokeStyle = col || "#ffd23f"; g.lineWidth = 5; g.stroke();
    g.strokeStyle = col || "#ffd23f"; g.lineWidth = 9; g.lineCap = "round"; for (let i = 0; i < n; i++) { if (i === 4) { g.beginPath(); g.moveTo(-70, 22); g.lineTo(55, -22); g.stroke(); continue; } const xx = -60 + i * 30; g.beginPath(); g.moveTo(xx, -26); g.lineTo(xx, 26); g.stroke(); }
    g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .88; if (k <= 0) return; const w = 700, h = 330; x = clamp(x, w / 2 + 24, W - 190 - w / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 56px "Montserrat"'; g.fillText("Only family", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Only family").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 58px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Old friends", -w / 2 + 40, h / 4 + 28); g.restore(); }
  function steam(x, y, t) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 8; g.lineCap = "round";
    for (let i = 0; i < 3; i++) { const ph = (t * .8 + i / 3) % 1; g.globalAlpha = Math.sin(ph * PI); g.beginPath(); for (let k = 0; k <= 10; k++) { const yy = y - k * 9 - ph * 40, xx = x + (i - 1) * 34 + Math.sin(k * .8 + t * 4 + i) * 9; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
    g.restore(); }

  // ---------- Shots ----------
  const PAIR = (y0) => FR(AX - .45, y0 - 1.0, -.55, BX + .62, y0 - .05, .55);
  // 0 Hook + 7 Callback: Paar kopfüber Schnauze an Schnauze, satte gibt der dünnen einen roten Tropfen; Kamera rast heran
  function pairShot(t, lt, o) { o = o || {}; inCave(); pair();
    const fl = o.calm ? 0 : clamp(1 - lt / 1.1, 0, 1);
    poseBat(batA, t, { sc: 1.6, mouth: .45 + .2 * Math.sin(lt * 9), lookAt: K3.camera.position, tilt: .08 });
    poseBat(batB, t, { sc: 1.3, sway: Math.sin(lt * 13) * .14 * fl, mouth: .7, wide: !o.calm, lookAt: K3.camera.position, tilt: .08 });
    dropFlow(t, 1.4);
    let list = [FR(AX - .3, CE - .98, -.35, BX + .35, CE - .25, .35)];
    if (o.calm) { place(rudi, -1.0, .55, -.3); rudi.root.position.y = .25; rock.visible = true; poseRudi(rudi, t, { arms: [2.25, .3], spread: .05, mouth: "smile", nod: .12 });
      const hp = hand(0); bowl.root.visible = true; bowl.root.position.copy(hp).add(V(.05, .1, 0));
      list = [PAIR(CE), FR(-1.45, .25, .1, -.5, 2.7, 1.0)]; }
    frameOn(list, { az: lerp(o.calm ? .05 : -.3, .15, sm(clamp(lt / 1.8, 0, 1))), el: o.calm ? .06 : lerp(-.12, -.02, sm(clamp(lt / 1.2, 0, 1))), fill: o.calm ? lerp(.84, .9, sm(clamp(lt / 1.2, 0, 1))) : lerp(.86, .97, sm(clamp(lt / 1.1, 0, 1))), dy: o.calm ? .1 : -.05, t }); draw();
    if (o.calm) { const [sx, sy] = scr(bowl.root.position.clone().add(V(0, .15, 0))); steam(sx, sy, t); } }
  KZ.shot("vHook", (lt, d, t) => { pairShot(t, lt); stamp("GULP!", W * .42, H * .31, (lt + .1) / .2, "#e5484d", -.08); });
  // 1 Horror-Trailer-Opener: Mitternacht, Rudi mit Taschenlampe reißt die satte Fledermaus weg ("Vampir-Angriff!"), Uhr 11:59 BAT HERO EXAM
  KZ.shot("vSave", (lt, d, t) => { inCave(true); const ph = lt / d, k = sm(ph), yank = sm(clamp((ph - .3) / .35, 0, 1));
    pair(); batA.root.position.x = AX; batA.root.rotation.z = -.45 * yank + Math.sin(lt * 7) * .1 * yank;
    place(rudi, -1.65, .35, -.15); poseRudi(rudi, t, { arms: [1.9 + yank * .5, .5], spread: .1, mouth: "o", wide: true, lean: -.1 * yank });
    torchInHand(1);
    poseBat(batA, t, { sc: 1.6, mouth: .3, wide: yank > .2, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    poseBat(batB, t, { sc: 1.3, spread: yank > .1, flap: .5 + Math.sin(lt * 10) * .3, mouth: .9, wide: true, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    if (yank < .3) dropFlow(t, 1.4);
    frameOn([rudi, PAIR(CE)], { az: lerp(.55, .45, k), el: .02, fill: lerp(.84, .9, k), dy: -.1, t }); draw();
    horror(clamp(lt / .25, 0, 1), t); clock2d(W * .2, H * .29, (lt - .35) / .3);
    if (ph > .5) stamp("YANK!", W * .42, H * .64, (ph - .5) * d / .2, "#2f6fd0", .05); });
  // 2 Dialog: die dünne Fledermaus schimpft Rudi an: "THAT WAS MY DINNER!" – Rudi große Augen
  KZ.shot("vTalk", (lt, d, t) => { inCave(); const ph = lt / d, k = sm(ph);
    hangAt(batB, BX, CE - BDROP, 0, PI + .75); hangAt(batA, AX - .35, CE, -.55, -.3);
    place(rudi, -.75, .75, -.3); poseRudi(rudi, t, { arms: [.4, .2], spread: .1, mouth: "o", wide: true, nod: -.08 });
    torchInHand(0);
    const rh = rudi.head.getWorldPosition(V(0, 0, 0));
    poseBat(batB, t, { sc: 1.35, mouth: ph > .05 && ph < .75 ? .5 + .5 * Math.sin(lt * 15) : .2, spread: true, flap: .2 + Math.sin(lt * 5) * .15, lid: true, lookAt: rh, tilt: .15 });
    poseBat(batA, t, { sc: 1.5, mouth: .2, lookAt: rh });
    frameOn([rudi, FR(BX - .6, CE - 1.0, -.75, BX + .75, CE - .1, .75)], { az: lerp(.45, .35, k), el: .03, fill: lerp(.86, .92, k), dy: -.05, t }); draw();
    const [gx, gy] = scr(batB.head.getWorldPosition(V(0, 0, 0)));
    bubble(clamp(gx - 60, 340, 570), 300, "THAT WAS MY DINNER!", clamp((lt - .05) / .3, 0, 1), gx, gy - 40, "#e5484d", 44); });
  // 3 Rate-Frage + Finte: Rudi zeigt auf die große Fledermaus "MUST BE MOM!", Kacheln
  KZ.shot("vQuiz", (lt, d, t) => { inCave(); const ph = lt / d, k = sm(ph);
    pair(); poseBat(batA, t, { sc: 1.6, mouth: .4, lookAt: mouthPos(batB) }); poseBat(batB, t, { sc: 1.3, mouth: .6, lookAt: K3.camera.position, wide: true });
    dropFlow(t, 1.2);
    place(rudi, -1.1, .55, -.25); poseRudi(rudi, t, { arms: [2.3, .3], spread: .1, mouth: "smile", nod: .1 });
    frameOn([rudi, PAIR(CE)], { az: lerp(.25, .15, k), el: .05, fill: lerp(.8, .86, k), dy: -.95, t }); draw();
    txt("WHO GETS FED?", W * .42, H * .1, 68, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    const [rx, ry] = scr(rudi.head.getWorldPosition(V(0, .45, 0)));
    const [mx, my] = scr(rudi.head.getWorldPosition(V(0, -.1, 0))); bubble(clamp(mx + 200, 300, 660), clamp(my + 230, 330, 1020), "MUST BE MOM!", clamp((lt - .1) / .3, 0, 1), mx + 60, my + 40, "#2f6fd0", 44);
    quizTiles(W * .42, H * .63, QUIZ(), clamp((lt - .2) / .6, 0, 1), {}); });
  // 4 Fakt: die dünne Fledermaus allein, schlaff; Kalender NIGHT 1/2 durchgestrichen, Akku leert sich; Rudi erschrocken
  KZ.shot("vStarve", (lt, d, t) => { inCave(); const ph = lt / d, k = sm(ph);
    hangAt(batB, BX, CE - BDROP, 0, -PI / 2 + .25 + Math.sin(lt * 1.3) * .05);
    poseBat(batB, t, { sc: 1.6, mouth: .25, lid: true, sway: .18 + Math.sin(lt * 1.5) * .2, tilt: -.25, lookAt: K3.camera.position });
    place(rudi, -.55, .8, -.45); poseRudi(rudi, t, { arms: [.2, .2], spread: .3, mouth: "o", wide: true });
    frameOn([rudi, FR(BX - .45, CE - 1.05, -.4, BX + .45, CE - .1, .4)], { az: lerp(.2, .1, k), el: .05, fill: lerp(.82, .9, k), dy: -.7, t }); draw();
    calendar(W * .42, H * .63, clamp((ph - .15) / .5, 0, 1) * 2, clamp(lt / .3, 0, 1));
    const [bx, by] = scr(batB.head.getWorldPosition(V(0, 0, 0))); battery(clamp(bx, 200, 680), clamp(by + 170, 500, 900), 1 - sm(clamp(ph / .85, 0, 1)), clamp((lt - .1) / .3, 0, 1));
    if (ph > .6) stamp("STARVING", W * .42, H * .2, (ph - .6) * d / .2, "#e5484d", -.06); });
  // 5 Rehook + Fakt: Studio, drei Fledermäuse an der Stange, über jeder eine Strichliste "wer hat mich gefüttert"
  KZ.shot("vScore", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    hangAt(batA, -1.0, ROD, 0, .35); hangAt(batB, 0, ROD, 0, 0); hangAt(batC, 1.0, ROD, 0, -.35);
    [batA, batB, batC].forEach((b, i) => poseBat(b, t + i, { sc: 1.4, mouth: .2, wide: i === 1, tilt: Math.sin(lt * 2 + i) * .12, lookAt: i === 1 ? K3.camera.position : batB.head.getWorldPosition(V(0, 0, 0)) }));
    frameOn([FR(-1.4, ROD - .9, -.4, 1.4, ROD + .1, .4)], { az: lerp(.1, 0, k), el: .05, fill: lerp(.86, .92, k), dy: -.25, t }); draw();
    txt("SO WHY", W * .42, H * .1, 76, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) }); txt("SHARE?", W * .42, H * .16, 76, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) });
    [batA, batB, batC].forEach((b, i) => { const [x, y] = scr(b.root.position.clone().add(V(0, -.85 * 1.4, 0))); tally(x, y + 90, [3, 5, 2][i], (ph - .2 - i * .08) * d / .3, ["#ffd23f", "#36b37e", "#ff8fa3"][i]); });
    if (ph > .55) stamp("FED ME", W * .42, H * .23, (ph - .55) * d / .2, "#36b37e", -.05); });
  // 6 Auflösung: Studio, Paar teilt an der Stange, Kacheln B, dann EXPECTED/ACTUALLY
  KZ.shot("vReveal", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    pairStudio(); poseBat(batA, t, { sc: 1.6, mouth: .4, lookAt: mouthPos(batB) }); poseBat(batB, t, { sc: 1.3, mouth: .6, lookAt: mouthPos(batA) });
    dropFlow(t, 1.4);
    frameOn([PAIR(ROD)], { az: lerp(.15, .05, k), el: .04, fill: lerp(.72, .78, k), dy: -.8, t }); draw();
    if (ph < .38) quizTiles(W * .42, H * .55, QUIZ(), 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 1 });
    else fintCard(W * .42, H * .55, (ph - .38) * d / .45);
    stamp("NOT RELATED", W * .42, H * .13, (lt - .1) / .25, "#36b37e", -.05); });
  // 7 Callback: wie Bild 1, aber ruhig – Rudi reicht von unten eine dampfende Suppenschüssel hoch
  KZ.shot("vLoop", (lt, d, t) => { const ph = lt / d; pairShot(t, lt, { calm: true });
    if (ph > .2) stamp("FRIENDS!", W * .42, H * .2, (ph - .2) * d / .25, "#36b37e", -.06); });

  window.__vampireBat = true;
})();
