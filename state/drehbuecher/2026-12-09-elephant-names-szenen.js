// 3D-Szene "Why Does This Elephant Answer To Her Name?" (9.12.2026, 21:00, nur TikTok), hook_typ why, opener durchsage.
// Afrikanischer Savannenelefant: riesige Ohren (Form wie Afrika), Stoßzähne, langer Rüssel mit zwei "Fingern" vorn, Rücken mit Senke,
// vier Säulenbeine mit hellen Zehennägeln, dünner Schwanz mit Haarbüschel, graue faltige Haut.
// Schauplätze: Savanne am Wasserloch + Infografik-Studio.
// Quelle: Pardo et al. 2024, Nature Ecology & Evolution (469 Rumbles, Samburu + Amboseli, Kenia; Playback: Empfängerin reagiert stärker; Namen sind keine Nachahmung).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); }
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, quizTiles, infoCard, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = () => ["Copy her trumpet", "A real name"];
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  let rudi, sav, mom, e2, e3, mega, speaker, savTex;

  // ---------- Elefant (Blick +x) ----------
  function makeElephant(col) {
    const skin = M(col || 0x8e8a8f, { roughness: .85 }), inner = M(0xd98f98, { roughness: .8 }), nail = M(0xe9e1cf, { roughness: .6 }),
      ivory = M(0xf3ead6, { roughness: .4 }), dark = M(0x3b3438, { roughness: .7 }), lip = M(0xb98a8c, { roughness: .7 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    body.add(sph(skin, 0, 1.62, 0, 1.0, .74, .64));            // Rumpf
    body.add(sph(skin, -.55, 1.58, 0, .62, .7, .6));           // Hinterteil
    body.add(sph(skin, .45, 1.72, 0, .62, .76, .62));          // Schulter
    body.add(sph(skin, .2, 1.22, 0, .8, .4, .5));              // Bauch
    const legs = [];
    for (const [x, z] of [[.55, .3], [.55, -.3], [-.6, .3], [-.6, -.3]]) {
      const lg = new T.Group(); lg.position.set(x, 1.15, z); body.add(lg); legs.push(lg);
      lg.add(limb(.21, .98, skin));
      lg.add(mesh(new T.CylinderGeometry(.24, .25, .14, 24), skin, 0, -1.06, 0));
      for (const a of [-.5, 0, .5]) lg.add(sph(nail, .21 * Math.cos(a), -1.08, .21 * Math.sin(a), .05, .045, .045));
    }
    // Schwanz mit Büschel
    const tail = limb(.035, .62, skin); tail.position.set(-1.1, 1.78, 0); tail.rotation.z = -.22; body.add(tail);
    tail.add(sph(dark, 0, -.66, 0, .05, .1, .05));
    // Kopf am Drehpunkt
    const headP = new T.Group(); headP.position.set(.95, 1.98, 0); body.add(headP);
    const head = new T.Group(); head.position.set(.22, 0, 0); headP.add(head);
    head.add(sph(skin, 0, 0, 0, .55, .56, .5));
    head.add(sph(skin, .14, .2, 0, .42, .4, .42));             // Stirn
    // Ohren: Gelenk seitlich am Kopf, Ohr hängt nach hinten/unten, öffnet sich nach außen
    const ears = [];
    for (const s of [-1, 1]) { const hg = new T.Group(); hg.position.set(-.08, .12, s * .36); head.add(hg);
      hg.add(sph(skin, -.32, -.2, 0, .5, .64, .07));
      hg.add(sph(inner, -.3, -.2, s * .045, .4, .52, .035));
      hg.add(sph(skin, -.5, -.72, 0, .2, .22, .06));           // Ohrzipfel unten (Afrika-Form)
      ears.push(hg); }
    // Stoßzähne
    for (const s of [-1, 1]) { const tk = mesh(new T.ConeGeometry(.05, .5, 16), ivory, .5, -.25, s * .2); tk.rotation.z = -1.22; tk.rotation.x = s * .12; head.add(tk);
      head.add(sph(skin, .4, -.28, s * .2, .1, .09, .09)); }
    // Unterlippe
    const mouth = sph(lip, .4, -.36, 0, .12, .06, .13); head.add(mouth);
    // Augen + Brauen
    const eyes = [], brows = [];
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.38, .1, s * .3); e.rotation.y = -s * .6; head.add(e);
      const ey = K3.eye(.11); e.add(ey); e.userData.ey = ey; eyes.push(e);
      const br = sph(dark, .36, .24, s * .33, .1, .022, .05); br.rotation.y = -s * .75; head.add(br); brows.push(br); }
    // Rüssel: verjüngte Röhre, wird jedes Bild neu gebaut
    const trunk = new T.Mesh(new T.SphereGeometry(.01), skin); trunk.castShadow = true; head.add(trunk);
    const tip = sph(skin, 0, 0, 0, .085, .085, .085); head.add(tip);
    // Namensschild (nur im Schluss)
    const tagTex = canvasTex(256, 180, (c, w, h) => { c.fillStyle = "#e5484d"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffffff"; c.fillRect(10, 62, w - 20, h - 74);
      c.font = "900 40px Montserrat"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("HELLO", w / 2, 22); c.font = "800 20px Montserrat"; c.fillText("my name is", w / 2, 48);
      c.strokeStyle = "#1d2250"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); for (let i = 0; i <= 40; i++) { const x = 30 + i * 4.9, y = 118 + Math.sin(i * .9) * 22 * Math.sin(i / 40 * PI); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
    const tag = new T.Mesh(new T.PlaneGeometry(.46, .32), new T.MeshStandardMaterial({ map: tagTex, roughness: .7 })); tag.position.set(.5, .4, 0); tag.rotation.set(0, PI / 2, -.3); tag.scale.setScalar(.85); tag.visible = false; head.add(tag);
    return { root, body, legs, headP, head, ears, eyes, brows, trunk, tip, mouth, tag, skin };
  }
  function bez(p0, p1, p2, p3, u) { const a = 1 - u; return V(
    a * a * a * p0.x + 3 * a * a * u * p1.x + 3 * a * u * u * p2.x + u * u * u * p3.x,
    a * a * a * p0.y + 3 * a * a * u * p1.y + 3 * a * u * u * p2.y + u * u * u * p3.y,
    a * a * a * p0.z + 3 * a * a * u * p1.z + 3 * a * u * u * p2.z + u * u * u * p3.z); }
  const TH = [V(.46, -.06, 0), V(.78, -.5, 0), V(.66, -1.25, 0), V(.8, -1.72, 0)];
  const TU = [V(.46, -.06, 0), V(1.0, -.05, 0), V(1.12, .65, 0), V(.82, 1.0, 0)];
  // o: {ears 0..1, trunk 0..1 (hoch), swing, turn (Kopf seitlich), up (Kopf heben), walk, lookAt, brow (-1 böse .. 1 hoch), mouth, tag, sc}
  function poseEle(E, t, o) {
    o = o || {}; const br = Math.sin(t * 1.4) * .01;
    E.body.position.y = br; const w = o.walk || 0;
    E.legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 5 + (i === 0 || i === 3 ? 0 : PI)) * .28 * w; });
    E.body.rotation.z = Math.sin(t * 5) * .015 * w;
    E.headP.rotation.y = o.turn || 0; E.headP.rotation.z = (o.up || 0) + Math.sin(t * 1.1) * .03;
    const ea = lerp(.18, 1.15, clamp(o.ears || 0, 0, 1.3)) + Math.sin(t * (o.ears > .5 ? 7 : 2)) * (o.ears > .5 ? .07 : .05);
    E.ears.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.y = s * ea; });
    const k = sm(clamp(o.trunk || 0, 0, 1)), sw = (o.swing ?? 1) * Math.sin(t * 1.8) * .12;
    const P = TH.map((p, i) => p.clone().lerp(TU[i], k).add(V(0, 0, i ? sw * i : 0)));
    const pts = []; for (let i = 0; i <= 20; i++) pts.push(bez(P[0], P[1], P[2], P[3], i / 20));
    const curve = new T.CatmullRomCurve3(pts), seg = 48, rad = 10, geo = new T.TubeGeometry(curve, seg, 1, rad, false);
    const pos = geo.attributes.position, c = new T.Vector3(), v = new T.Vector3();
    for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const r = lerp(.21, .075, i / seg);
      for (let j = 0; j <= rad; j++) { const idx = i * (rad + 1) + j; v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(r).add(c); pos.setXYZ(idx, v.x, v.y, v.z); } }
    geo.computeVertexNormals(); const old = E.trunk.geometry; E.trunk.geometry = geo; old.dispose();
    curve.getPointAt(1, c); E.tip.position.copy(c);
    E.mouth.scale.set(.12, .06 + (o.mouth || 0) * .06, .13);
    const b = o.brow || 0; E.brows.forEach((x) => { x.position.y = .24 + b * .04; x.rotation.x = 0; x.rotation.z = -b * .25; });
    E.tag.visible = !!o.tag;
    E.root.scale.setScalar(o.sc || 1);
    E.root.updateMatrixWorld(true); K3.aimEyes(E.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .7);
  }
  function headPos(E) { E.root.updateMatrixWorld(true); return E.head.getWorldPosition(V(0, 0, 0)); }

  // ---------- Savanne, Requisiten ----------
  function makeSavanna() {
    const r = new T.Group();
    const gr = new T.Mesh(new T.CircleGeometry(40, 64), M(0xcf9c52, { roughness: .95 })); gr.rotation.x = -PI / 2; gr.receiveShadow = true; r.add(gr);
    const water = new T.Mesh(new T.CircleGeometry(4, 48), M(0x6fb3c9, { roughness: .2, metalness: .1 })); water.rotation.x = -PI / 2; water.position.set(-5, .006, -9); water.scale.set(1.8, 1, 1); r.add(water);
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const grass = [M(0xc39a4c, { roughness: .9 }), M(0xa8a957, { roughness: .9 })];
    for (let i = 0; i < 70; i++) { const x = -12 + rnd() * 24, z = -14 + rnd() * 16; if (Math.abs(x) < 3 && z > -5) continue; const h = .2 + rnd() * .3;
      r.add(mesh(new T.ConeGeometry(.12 + rnd() * .1, h, 6), grass[i % 2], x, h / 2, z)); }
    const bark = M(0x6b4a33, { roughness: .9 }), leaf = M(0x6f8f3a, { roughness: .9 });
    for (const [x, z, s] of [[-7, -10, 1.2], [8, -13, 1.4], [3, -18, 1], [-13, -16, 1.3]]) {
      r.add(mesh(new T.CylinderGeometry(.12 * s, .18 * s, 2.6 * s, 10), bark, x, 1.3 * s, z));
      r.add(sph(leaf, x, 2.75 * s, z, 1.8 * s, .3 * s, 1.4 * s)); r.add(sph(leaf, x + .8 * s, 2.55 * s, z + .3, 1.0 * s, .22 * s, .9 * s)); }
    for (let i = 0; i < 4; i++) r.add(mesh(new T.ConeGeometry(4 + rnd() * 3, 2.5 + rnd() * 1.5, 24), M(0xb9a27c, { roughness: .95 }), -18 + i * 12, 1.2, -28 - rnd() * 4));
    return { root: r };
  }
  function makeMega() { const r = new T.Group(); const o = M(0xff8a1f, { roughness: .5 }), wh = M(0xffffff, { roughness: .5 });
    const cone = mesh(new T.CylinderGeometry(.05, .17, .42, 28, 1, true), o, 0, -.84, 0); cone.material.side = T.DoubleSide; r.add(cone);
    const band = mesh(new T.CylinderGeometry(.172, .172, .05, 28, 1, true), wh, 0, -1.03, 0); r.add(band);
    r.add(mesh(new T.CylinderGeometry(.04, .04, .14, 12), M(0x2b2f3a, { roughness: .5 }), 0, -.66, 0));
    r.visible = false; return r; }
  function makeSpeaker() { const r = new T.Group(); const blk = M(0x2b2f3a, { roughness: .6 }), gr = M(0x8b93a6, { roughness: .4, metalness: .3 });
    for (const a of [0, 2.1, 4.2]) { const l = mesh(new T.CylinderGeometry(.025, .025, 1.2, 8), gr, Math.cos(a) * .22, .55, Math.sin(a) * .22); l.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); r.add(l); }
    r.add(mesh(BOX, blk, 0, 1.35, 0, .4, .55, .4));
    for (const y of [1.48, 1.22]) { const c = mesh(new T.CylinderGeometry(.13, .13, .03, 24), gr, .2, y, 0); c.rotation.z = PI / 2; r.add(c); }
    return { root: r }; }
  K3.onBuild(() => {
    rudi = K3.rudi;
    sav = actor(makeSavanna(), "Savanne"); sav.noCheck = true; sav.noBlob = true; sav.noEyeCheck = true;
    mom = actor(makeElephant(0x6c6670), "Elefant"); e2 = actor(makeElephant(0x8a8079), "Elefant2"); e3 = actor(makeElephant(0x736d78), "Elefant3");
    speaker = actor(makeSpeaker(), "Lautsprecher"); speaker.noEyeCheck = true;
    mega = makeMega(); rudi.arms[1].add(mega);
    savTex = canvasTex(64, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3f9fe6"); gr.addColorStop(.6, "#ffc27a"); gr.addColorStop(1, "#ffd9a0"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  });
  function reset() { for (const a of [rudi, mom, e2, e3, speaker]) { a.root.visible = false; a.noCheck = false; } rudi.root.rotation.set(0, 0, 0); mega.visible = false; }
  function atSav() { begin("studio"); K3.studio.visible = false; K3.scene.background = savTex; K3.scene.fog = new T.Fog(0xf2c98e, 60, 140); K3.hemi.intensity = .85; reset(); sav.root.visible = true; }
  function inStudio() { begin("studio"); sav.root.visible = false; reset(); }
  function megaTip() { rudi.root.updateMatrixWorld(true); return rudi.arms[1].localToWorld(V(0, -1.05, 0)); }

  // ---------- 2D-Helfer ----------
  function bubble(x, y, s, a, tx, ty, col, fs) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); if (k < .05) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 ' + (fs || 54) + 'px "Montserrat"'; const w = g.measureText(s).width + 70, h = 104; x = clamp(x, w / 2 + 30, W - 200 - w / 2); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; if (k > .85) { g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10);
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  // Schallwellen-Bögen (Rumble), wandern von (x,y) in Richtung ang
  function rings(x, y, t, ang, col, a, rmax) { rmax = rmax || 300; if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.lineCap = "round";
    for (let i = 0; i < 4; i++) { const q = (t * 1.3 + i / 4) % 1, r = 30 + q * rmax; g.globalAlpha = clamp(a, 0, 1) * (1 - q) * .95;
      g.strokeStyle = col || "#ffd23f"; g.lineWidth = 22 - q * 10; g.beginPath(); g.arc(x, y, r, ang - .55, ang + .55); g.stroke(); } g.restore(); }
  function paBanner(a, t, secs) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(W * .42, H * .17); g.scale(k, k); g.rotate(-.04);
    g.fillStyle = "#1d2250"; g.beginPath(); g.roundRect(-340, -62, 680, 124, 30); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 8; g.stroke();
    g.fillStyle = (Math.sin(t * 10) > 0) ? "#ffd23f" : "#ffffff"; g.font = '900 54px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("📢 ATTENTION!", 0, 4); g.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1); const x = W * .42, y = H * .265;
    g.fillStyle = "#e5484d"; g.beginPath(); g.roundRect(x - 230, y - 44, 460, 88, 24); g.fill();
    g.fillStyle = "#ffffff"; g.font = '900 46px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle";
    const s = Math.max(0, secs); g.fillText("🚚 " + Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"), x, y + 2); g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .88; if (k <= 0) return; const w = 760, h = 330; x = clamp(x, w * .44 + 24, W - 190 - w * .44);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 54px "Montserrat"'; g.fillText("Copy her trumpet", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("Copy her trumpet").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 58px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("A real name", -w / 2 + 40, h / 4 + 28); g.restore(); }
  // Wellenform-Karte: 469 Rumbles
  function waveCard(x, y, p, t) { const k = easeBack(clamp(p, 0, 1)); if (k <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(29,34,80,.92)"; g.beginPath(); g.roundRect(-330, -80, 660, 160, 28); g.fill();
    g.strokeStyle = "#ffd23f"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath();
    for (let i = 0; i <= 120; i++) { const xx = -300 + i * 5, env = Math.sin(i / 120 * PI), yy = Math.sin(i * .55 + t * 9) * 52 * env * (.5 + .5 * Math.sin(i * .13)); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); }

  // ---------- Kamera-Rahmen ----------
  const HEADF = (E) => ({ root: E.headP });
  const famPos = () => { place(mom, 0, 0, -1.2); };
  const HEADC = (E) => { const h = headPos(E); return FR(h.x - 1.08, h.y - 1.0, h.z - .95, h.x + .82, h.y + .62, h.z + .95); };

  // 0 Hook + 7 Callback: Elefantenkopf groß, Ohren klappen auf, Kopf dreht zur Kamera, Schallwellen treffen sie
  function hookShot(t, lt, o) { o = o || {}; atSav(); famPos();
    e2.root.visible = false; e2.root.position.set(-3.4, 0, -4.2); e2.root.rotation.set(0, -.3, 0); poseEle(e2, t + 1, { ears: .2, trunk: 0, turn: .2 });
    const q = o.calm ? 1 : sm(clamp(lt / .45, 0, 1));
    poseEle(mom, t, { ears: o.calm ? .75 : lerp(.75, 1.05, sm(clamp(lt / .5, 0, 1))), trunk: o.calm ? .35 : lerp(.1, .62, q), turn: o.calm ? .05 : lerp(.75, .05, q), up: o.calm ? .05 : lerp(-.1, .12, q),
      brow: o.calm ? .4 : 1, mouth: o.calm ? .5 : .9, tag: !!o.calm, lookAt: K3.camera.position });
    frameOn([HEADC(mom)], { az: o.calm ? lerp(-.05, .05, sm(clamp(lt / 1.5, 0, 1))) : lerp(-.15, .05, q), el: .08, fill: o.calm ? lerp(.72, .75, sm(clamp(lt / 1.4, 0, 1))) : lerp(.64, .73, sm(clamp(lt / .9, 0, 1))), dy: -.1, t }); draw();
    if (!o.calm) rings(40, H * .45, lt, 0, "#ffe14d", 1 - clamp((lt - 1.6) / .5, 0, 1)); }
  KZ.shot("eHook", (lt, d, t) => { hookShot(t, lt); stamp("HER NAME?!", W * .34, H * .3, (lt + .1) / .2, "#e5484d", -.08); });
  // 1 Durchsage: Rudi mit Megafon vorn links, Herde hinten, Truck-Uhr 5:00 läuft
  function herdSet(t, o) { o = o || {}; const look = o.look;
    place(mom, .9, -.7, PI + 1.05); place(e2, 1.9, -3.1, PI + 1.2); place(e3, -.9, -3.3, PI + 1.35); e2.noCheck = true; e3.noCheck = true;
    poseEle(mom, t, Object.assign({ ears: .3, trunk: .05, lookAt: look }, o.m || {}));
    poseEle(e2, t + 2, Object.assign({ ears: .3, trunk: .1, lookAt: look }, o.e || {}));
    poseEle(e3, t + 4, Object.assign({ ears: .3, trunk: 0, lookAt: look }, o.e3 || {})); }
  KZ.shot("eCall", (lt, d, t) => { atSav(); const ph = lt / d, k = sm(ph);
    place(rudi, -1.2, 1.1, -.5); mega.visible = true;
    poseRudi(rudi, t, { arms: [-.2, 1.75 + Math.sin(lt * 7) * .05], spread: .1, mouth: "o", wide: true, lean: -.05 });
    herdSet(t, { look: rudi.head.getWorldPosition(V(0, 0, 0)), m: { turn: .4, brow: -.3 }, e: { turn: .3 }, e3: { turn: -.2 } });
    frameOn([rudi, mom], { az: lerp(.62, .5, k), el: .06, fill: lerp(.95, 1.0, k), dy: .55, t }); draw();
    const [mx, my] = scr(megaTip()); rings(mx, my, lt, -.35, "#ffffff", clamp(lt / .2, 0, 1), 170);
    paBanner(clamp(lt / .25, 0, 1), t, 300 - lt * 9); });
  // 2 Dialog: "HEY, ELEPHANT!" -> alle drei drehen sich um: "WHICH ONE?"
  KZ.shot("eHerd", (lt, d, t) => { atSav(); const ph = lt / d, k = sm(ph), q = sm(clamp((lt - 1.2) / .4, 0, 1));
    place(rudi, -1.2, 1.1, -.5); mega.visible = true;
    poseRudi(rudi, t, { arms: [-.2, lerp(1.75, 1.5, q)], spread: .1, mouth: ph < .45 ? "o" : "smile", wide: ph > .45 });
    const rh = rudi.head.getWorldPosition(V(0, 0, 0));
    herdSet(t, { look: rh, m: { ears: lerp(.3, 1.1, q), turn: lerp(.5, -.05, q), brow: 1 }, e: { ears: lerp(.3, 1.05, q), turn: lerp(.7, 0, q), brow: 1 }, e3: { ears: lerp(.3, 1.0, q), turn: lerp(-.6, 0, q), brow: 1 } });
    frameOn([rudi, mom], { az: lerp(.6, .5, k), el: .1, fill: lerp(.88, .92, k), dy: .55, t }); draw();
    const [rx, ry] = scr(rh);
    if (ph < .68) bubble(rx + 120, ry - 300, "HEY, ELEPHANT!", clamp((lt - .02) / .3, 0, 1), rx + 40, ry - 80, "#e5484d", 50);
    else { const [hx, hy] = scr(headPos(mom).add(V(0, .7, 0))); bubble(W * .42, H * .2, "WHICH ONE?", clamp((ph - .68) * d / .25, 0, 1), hx, hy - 30, "#2f6fd0", 56);
      for (const E of [e2, e3]) { const [qx, qy] = scr(headPos(E).add(V(0, .9, 0))); stamp("?", qx, qy, (ph - .72) * d / .2, "#2f6fd0", .1); } } });
  // 3 Rate-Frage + Finte: Rudi trötet ins Megafon "COPY HER!", Elefantin genervt, Kacheln
  KZ.shot("eQuiz", (lt, d, t) => { atSav(); const ph = lt / d, k = sm(ph);
    place(rudi, -.9, .8, -.25); mega.visible = true;
    poseRudi(rudi, t, { arms: [-.2, 1.8 + Math.sin(lt * 14) * .06], spread: .1, mouth: "o", wide: true, lean: -.08 });
    place(mom, 1.5, -1.2, PI + .95); poseEle(mom, t, { ears: .25, trunk: .02, turn: .25, brow: -1, mouth: 0, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
    frameOn([rudi, mom], { az: lerp(.5, .4, k), el: .06, fill: lerp(.93, .98, k), dy: -.6, t }); draw();
    txt("HOW DO YOU CALL HER?", W * .42, H * .1, 58, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    const [mx, my] = scr(megaTip()); rings(mx, my, lt, -.9, "#ffffff", 1, 150);
    const [bx, by] = scr(rudi.head.getWorldPosition(V(0, .75, 0))); bubble(clamp(bx + 60, 330, 600), clamp(by - 230, 260, 600), "TOOOT! COPY HER!", clamp((lt - .1) / .3, 0, 1), bx, by - 70, "#2f6fd0", 44);
    quizTiles(W * .42, H * .58, QUIZ(), clamp((lt - .35) / .6, 0, 1), {}); });
  // 4 Fakt: Studio, Elefantin rumpelt, Wellenform, Karte 469 Rumbles / 101 callers / Kenya
  KZ.shot("eData", (lt, d, t) => { inStudio(); const ph = lt / d, k = sm(ph);
    place(mom, 0, 0, -.7); poseEle(mom, t, { ears: .6, trunk: .2 + .1 * Math.sin(lt * 3), turn: .1, mouth: .6, brow: .3, lookAt: K3.camera.position });
    frameOn([mom], { az: lerp(.3, .18, k), el: .08, fill: lerp(.66, .72, k), dy: -.9, t }); draw();
    waveCard(W * .42, H * .14, clamp(lt / .3, 0, 1), t);
    infoCard(W * .42, H * .59, 640, 230, clamp((lt - .5) / .35, 0, 1), "KENYA", "#2f6fd0", ["469 rumbles", "from 101 elephants"], 46);
    if (ph > .6) stamp("RECORDED", W * .58, H * .25, (ph - .6) * d / .2, "#36b37e", .08); });
  // 5 Rehook: Lautsprecher spielt einen Ruf, Elefantin hebt den Kopf + Ohren auf, die anderen fressen weiter, Rudi lugt hinter dem Lautsprecher hervor
  KZ.shot("ePlay", (lt, d, t) => { atSav(); const ph = lt / d, k = sm(ph), q = sm(clamp((lt - .25) / .4, 0, 1));
    place(speaker, -.2, .1, 0); place(rudi, -1.5, -.1, -.7);
    poseRudi(rudi, t, { arms: [.2, .2], spread: .3, mouth: "o", wide: true, nod: .1 });
    place(mom, 2.0, -1.3, PI + .95); poseEle(mom, t, { ears: lerp(.2, 1.3, q), trunk: lerp(.0, .5, q), turn: lerp(.5, -.15, q), up: lerp(-.25, .22, q), brow: 1, mouth: .3, lookAt: speaker.root.position.clone().add(V(0, 1.3, 0)) });
    place(e2, 3.3, -4.4, PI - .6); e2.noCheck = true; e3.noCheck = true; poseEle(e2, t + 2, { ears: .2, trunk: 0, up: -.25, turn: .3 });
    place(e3, .2, -5.0, -.6); poseEle(e3, t + 4, { ears: .2, trunk: 0, up: -.25, turn: -.2 });
    frameOn([rudi, speaker, mom], { az: lerp(.45, .35, k), el: .07, fill: lerp(.86, .9, k), dy: -.15, t }); draw();
    speaker.root.updateMatrixWorld(true); const [sx, sy] = scr(speaker.root.localToWorld(V(.2, 1.35, 0))); rings(sx, sy, lt, -.25, "#ffd23f", 1, 140);
    txt("WHO ANSWERED?", W * .42, H * .12, 76, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) });
    if (ph > .3) { const [hx, hy] = scr(headPos(mom)); stamp("!", hx, hy - 220, (ph - .3) * d / .2, "#e5484d", .1); } });
  // 6 Auflösung: sie kommt zum Lautsprecher und rumpelt zurück, Rudi jubelt; Kacheln B richtig, dann EXPECTED/ACTUALLY
  KZ.shot("eReveal", (lt, d, t) => { atSav(); const ph = lt / d, k = sm(ph), wk = clamp(1 - ph * 1.6, 0, 1);
    place(speaker, -.2, .1, 0); place(rudi, -1.5, -.1, -.7); poseRudi(rudi, t, { arms: [1.3, 1.3], spread: .7, mouth: "smile", wide: true, nod: .05 });
    place(mom, lerp(2.2, 1.6, sm(clamp(ph * 1.6, 0, 1))), -1.2, PI + .95); poseEle(mom, t, { ears: 1.05, trunk: .45, turn: -.1, up: .1, walk: wk, brow: .6, mouth: .8, lookAt: K3.camera.position });
    frameOn([rudi, speaker, mom], { az: lerp(.4, .32, k), el: .07, fill: lerp(.9, .94, k), dy: -.5, t }); draw();
    const hp = headPos(mom); const [hx, hy] = scr(hp); rings(hx - 40, hy, lt, PI + .2, "#36b37e", 1, 120);
    if (ph < .3) quizTiles(W * .42, H * .57, QUIZ(), 1, { reveal: sm(clamp((lt - .05) / .35, 0, 1)), correct: 1 });
    else fintCard(W * .42, H * .62, (ph - .3) * d / .4);
    stamp("HER NAME!", W * .42, H * .13, (lt - .1) / .25, "#36b37e", -.04); });
  // 7 Callback: wie Bild 1, aber sie trägt ein Namensschild und schaut zufrieden
  KZ.shot("eLoop", (lt, d, t) => { const ph = lt / d; hookShot(t, lt, { calm: true });
    if (ph > .25) stamp("ANSWERED", W * .34, H * .3, (ph - .25) * d / .25, "#36b37e", -.06); });

  window.__elephant = true;
})();
