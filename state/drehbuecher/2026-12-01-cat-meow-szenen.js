// 3D-Szene "Your Cat Never Meows At Other Cats" (1.12.2026), nur Englisch, Hook-Typ Behauptung, Opener-Stil "countdown".
// Ein Schauplatz: Wohnzimmer (aus dem Katzen-Wassernapf-Video übernommen) mit Stehpult + Laptop für Rudis Job-Interview.
// Figuren: graue Tigerkatze Luna (aus cat-water, Augen jetzt mit K3.eye + aimEyes), roter Kater Mo (gleicher Bau, andere Fellfarbe), Rudi.
// Quelle: ASPCA ("adult cats don't actually meow at each other, just at people. Kittens meow to let their mother know they're cold or hungry"),
// Cats Protection ("Pet cats usually only meow to communicate with humans"; Katzen fauchen/knurren sich bei Konflikten an),
// LA Times/Schwartz 2026 (Hypothese: Menschen übernehmen die Mutterrolle).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  let luna, mo, rudi, room, roomBg, desk;
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

  // ---------- Katze (Tigerkatze, sitzend/stehend) ----------
  function furTex(base, stripe) { return canvasTex(512, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
    c.fillStyle = stripe; for (let i = 0; i < 13; i++) { const x = i * w / 13 + 6; c.beginPath(); c.moveTo(x, h * .1); c.quadraticCurveTo(x + 16, h * .5, x - 2, h * .9); c.lineTo(x + 12, h * .9); c.quadraticCurveTo(x + 30, h * .5, x + 13, h * .1); c.fill(); } }); }
  function makeCat(col) {
    const furT = new T.MeshStandardMaterial({ map: furTex(col.base, col.stripe), roughness: .75 }), fur = M(col.fur, { roughness: .75 }), furD = M(col.dark, { roughness: .75 });
    const white = M(0xfbf8f2, { roughness: .8 }), pink = M(0xff9aa8, { roughness: .5 });
    const iris = M(col.iris, { roughness: .15 }), dark = M(0x3a1a1a), clawM = M(0xffffff, { roughness: .3 });
    const root = new T.Group();
    function paw(parent, x, y, z) { const p = sph(white, x, y, z, .065, .045, .06); parent.add(p); return p; }
    const sit = new T.Group(); root.add(sit);
    const sb = sph(furT, 0, .32, 0, .25, .33, .23); sb.rotation.z = -.18; sit.add(sb);
    sit.add(sph(white, .15, .38, 0, .13, .21, .15));
    for (const s of [-1, 1]) { sit.add(sph(furT, -.06, .15, s * .15, .21, .16, .12));
      const fl = limb(.05, .3, fur); fl.position.set(.16, .32, s * .085); paw(fl, .03, -.31, 0); sit.add(fl);
      sit.add(sph(white, .11, .035, s * .2, .08, .04, .06)); }
    const tc = new T.CatmullRomCurve3([V(-.22, .06, 0), V(-.34, .04, .14), V(-.22, .04, .3), V(.04, .04, .32), V(.16, .05, .25)]);
    const tailS = mesh(new T.TubeGeometry(tc, 40, .045, 12, false), fur); sit.add(tailS); sit.add(sph(furD, .16, .05, .25, .046));
    // gesträubter Schwanz (Fauchen): steil nach oben, dicker
    const tp = new T.CatmullRomCurve3([V(-.22, .1, 0), V(-.36, .3, 0), V(-.4, .6, 0), V(-.34, .82, 0)]);
    const tailP = mesh(new T.TubeGeometry(tp, 30, .075, 12, false), fur); sit.add(tailP); tailP.visible = false;
    const head = new T.Group(); root.add(head);
    head.add(sph(furT, 0, 0, 0, .23, .2, .22));
    for (const s of [-1, 1]) head.add(sph(fur, .05, -.06, s * .1, .13, .11, .12));
    head.add(sph(white, .17, -.075, 0, .09, .075, .12));
    head.add(sph(pink, .255, -.035, 0, .03, .022, .035));
    for (const z of [-.05, 0, .05]) { const st = mesh(BOX, furD, .12, .13, z, .07, .012, .018); st.rotation.z = .5; st.castShadow = false; head.add(st); }
    const ears = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(-.02, .14, s * .12); head.add(e);
      e.add(mesh(new T.ConeGeometry(.085, .18, 24), fur, 0, .08, 0)); e.add(mesh(new T.ConeGeometry(.055, .12, 24), pink, .03, .06, 0));
      e.rotation.x = s * .32; ears.push(e); }
    // Augen: K3.eye mit gelber Iris als Augapfel, Pupille etwas schmaler (Katze), Blick über K3.aimEyes
    const eyes = []; for (const s of [-1, 1]) { const e = K3.eye(.068, { white: iris }); e.position.set(.165, .035, s * .095); head.add(e);
      const pup = e.userData.pv.children[0]; pup.scale.z *= .62; pup.base = pup.scale.clone(); e.pupil = pup; eyes.push(e); }
    const wh = M(0xffffff, { roughness: .4 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = mesh(CYL, wh, .2, -.07 + i * .025, s * .2, .005, .2, .005); w.rotation.x = s * (PI / 2 - .25 + i * .18); w.castShadow = false; head.add(w); }
    // offenes Maul (Miauen / Fauchen)
    const open = new T.Group(); head.add(open); open.add(sph(dark, .21, -.13, 0, .045, .04, .06)); open.add(sph(pink, .215, -.15, 0, .03, .015, .04));
    for (const s of [-1, 1]) { const f = mesh(new T.ConeGeometry(.012, .04, 8), clawM, .235, -.105, s * .03); f.rotation.z = PI; f.castShadow = false; open.add(f); }
    const mouth = mesh(new T.TorusGeometry(.03, .007, 8, 16, PI), M(0x5a2a20), .245, -.1, 0); mouth.rotation.set(0, PI / 2, PI); head.add(mouth);
    return { root, sit, head, ears, eyes, open, mouth, tailS, tailP };
  }
  // o: {ears 0..1 (angelegt), lid 0..1, wide, meow 0..1 (Maul auf), hiss, look, tilt, nod, aim (Vector3 Blickziel)}
  function poseCat(C, t, o) {
    o = o || {};
    C.head.position.set(.13, .73 + Math.sin(t * 2) * .006 + (o.meow || 0) * .02, 0);
    C.head.rotation.set(o.tilt || 0, o.look || 0, (o.nod || 0) + Math.sin(t * 1.5) * .025 + (o.meow || 0) * .18);
    const ea = o.ears || 0; C.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.x = s * (.32 + ea * .9); e.rotation.z = ea * .5; });
    const lid = o.lid ?? (Math.sin(t * 1.3 + 1) > .985 ? .85 : 0);
    C.eyes.forEach((e) => { e.scale.set(1, Math.max(.12, (1 - lid)) * (o.wide ? 1.18 : 1), 1); e.pupil.scale.copy(e.pupil.base); if (o.wide) e.pupil.scale.z *= 1.5; });
    const op = (o.meow || 0) > .25 || o.hiss; C.open.visible = !!op; C.mouth.visible = !op;
    if (op) C.open.scale.set(1, o.hiss ? 1.25 : .7 + (o.meow || 0) * .5, 1);
    C.tailS.visible = !o.hiss; C.tailP.visible = !!o.hiss; C.sit.scale.y = o.hiss ? 1.05 : 1;
    C.root.updateMatrixWorld(true);
    if (o.aim) K3.aimEyes(C.eyes, o.aim); else C.eyes.forEach((e) => e.userData.pv.rotation.set(0, 0, 0));
  }
  function catAt(C, x, z, ry, t, o) { C.root.visible = true; C.root.position.set(x, 0, z); C.root.rotation.set(0, ry, 0); C.root.scale.setScalar(C.sc || 1); poseCat(C, t, o); }
  const meowWave = (t, f) => Math.max(0, Math.sin(t * (f || 5)));

  // ---------- Wohnzimmer ----------
  function makeRoom() {
    const r = new T.Group(); r.visible = false; K3.scene.add(r);
    const wood = canvasTex(512, 512, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = ["#b98656", "#ad7a4b", "#c4915f", "#b37f50"][i % 4]; c.fillRect(0, i * h / 8, w, h / 8); c.fillStyle = "rgba(90,50,20,.35)"; c.fillRect(0, i * h / 8, w, 3); c.fillRect((i * 173) % w, i * h / 8, 3, h / 8); } });
    wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(6, 6);
    const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ map: wood, roughness: .7 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; r.add(floor);
    const wallTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#cfe3df"; c.fillRect(0, 0, w, h); c.fillStyle = "#c2d9d4"; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 14, h); });
    wallTex.wrapS = wallTex.wrapT = T.RepeatWrapping; wallTex.repeat.set(10, 3);
    r.add(mesh(BOX, new T.MeshStandardMaterial({ map: wallTex, roughness: .9 }), 0, 2.5, -3, 30, 5, .2));
    r.add(mesh(BOX, M(0xffffff), 0, .08, -2.88, 30, .16, .06));
    const sky = canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5fb6ff"); gr.addColorStop(1, "#cdeeff"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.beginPath(); c.arc(80, 90, 26, 0, 7); c.arc(110, 80, 32, 0, 7); c.arc(140, 92, 24, 0, 7); c.fill(); });
    const win = new T.Mesh(new T.PlaneGeometry(1.6, 1.4), new T.MeshStandardMaterial({ map: sky, emissive: 0xffffff, emissiveMap: sky, emissiveIntensity: .5 })); win.position.set(-2.2, 2.3, -2.89); r.add(win);
    const fr = M(0xffffff, { roughness: .5 }); for (const [x, y, sx, sy] of [[-2.2, 3.03, 1.75, .08], [-2.2, 1.57, 1.75, .08], [-3.04, 2.3, .08, 1.5], [-1.36, 2.3, .08, 1.5], [-2.2, 2.3, .05, 1.4], [-2.2, 2.3, 1.6, .05]]) r.add(mesh(BOX, fr, x, y, -2.87, sx, sy, .06));
    const pic = canvasTex(256, 200, (c, w, h) => { c.fillStyle = "#ffd23f"; c.fillRect(0, 0, w, h); c.fillStyle = "#ff6b8a"; c.beginPath(); c.arc(90, 110, 50, 0, 7); c.fill(); c.fillStyle = "#2f6fd0"; c.beginPath(); c.arc(170, 80, 36, 0, 7); c.fill(); });
    r.add(mesh(BOX, M(0x5a3a2a), 2.1, 2.5, -2.88, 1.0, .8, .04)); const pm = new T.Mesh(new T.PlaneGeometry(.88, .68), new T.MeshStandardMaterial({ map: pic })); pm.position.set(2.1, 2.5, -2.85); r.add(pm);
    const rug = new T.Mesh(new T.CircleGeometry(1.8, 48), M(0x6a5acd, { roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(.1, .006, -.2); rug.scale.set(1.3, .8, 1); rug.receiveShadow = true; r.add(rug);
    const rug2 = new T.Mesh(new T.RingGeometry(1.45, 1.6, 48), M(0xffd23f, { roughness: 1 })); rug2.rotation.x = -PI / 2; rug2.position.set(.1, .008, -.2); rug2.scale.set(1.3, .8, 1); r.add(rug2);
    const sofa = new T.Group(); sofa.position.set(.2, 0, -2.25); r.add(sofa);
    const teal = M(0xe0703c, { roughness: .8 }), tealD = M(0xc25f30, { roughness: .85 });
    sofa.add(mesh(BOX, tealD, 0, .22, 0, 2.4, .36, .8)); for (const x of [-.55, .55]) sofa.add(mesh(BOX, teal, x, .45, .04, 1.08, .14, .72));
    sofa.add(mesh(BOX, teal, 0, .85, -.32, 2.4, .8, .2)); for (const x of [-1.27, 1.27]) sofa.add(mesh(BOX, teal, x, .5, 0, .2, .62, .8));
    const pl = new T.Group(); pl.position.set(-1.9, 0, -2.4); r.add(pl); pl.add(mesh(new T.CylinderGeometry(.25, .18, .45, 24), M(0x2f6fd0), 0, .22, 0));
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; const lf = sph(M(i % 2 ? 0x4fae4a : 0x3f9a3c), Math.cos(a) * .2, .75 + (i % 3) * .1, Math.sin(a) * .2, .1, .35, .05); lf.rotation.set(Math.sin(a) * .5, -a, Math.cos(a) * .5); pl.add(lf); }
    return r;
  }
  // Stehpult mit Laptop (Bildschirm zeigt zu Rudi, Rückseite mit Sticker zur Kamera)
  function makeDesk() {
    const root = new T.Group(), wood = M(0x7a4a2a, { roughness: .6 }), alu = M(0xc9ced6, { metalness: .6, roughness: .3 });
    root.add(mesh(BOX, wood, 0, .95, 0, .62, .05, .55)); for (const [x, z] of [[-.25, -.22], [.25, -.22], [-.25, .22], [.25, .22]]) root.add(mesh(BOX, wood, x, .47, z, .05, .93, .05));
    root.add(mesh(BOX, alu, 0, .985, 0, .3, .02, .4));
    const lid = new T.Group(); lid.position.set(.13, .995, 0); root.add(lid);
    const scr = mesh(BOX, alu, 0, .14, 0, .02, .28, .4); lid.add(scr); lid.rotation.z = .18;
    const st = mesh(new T.CylinderGeometry(.05, .05, .005, 24), M(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .2 }), .012, .15, 0); st.rotation.z = PI / 2; lid.add(st);
    return { root };
  }

  K3.onBuild(() => {
    rudi = K3.rudi;
    luna = actor(makeCat({ base: "#8f949c", stripe: "#4e535c", fur: 0x8f949c, dark: 0x5a5f68, iris: 0xf2b632 }), "Luna");
    mo = actor(makeCat({ base: "#e8913a", stripe: "#b8601e", fur: 0xe8913a, dark: 0xb8601e, iris: 0x7cc96b }), "Mo");
    desk = actor(makeDesk(), "Pult"); desk.noCheck = true; luna.sc = mo.sc = 1.25;
    room = makeRoom(); roomBg = new T.Color(0xcfe3df).convertSRGBToLinear();
    // Rudis Pupillen für aimEyes freigeben (Look v3: Pupillengruppe ist das 2. Kind)
    rudi.eyes.forEach((e) => { if (e.children[1] && e.children[1].isGroup) { e.userData.pv = e.children[1]; e.userData.pv0 = e.children[1].rotation.clone(); } });
  });
  function inRoom() { if (rudi) rudi.noCheck = false; begin("yard"); K3.yard.visible = false; room.visible = true; K3.scene.background = roomBg; K3.scene.fog = new T.Fog(0xcfe3df, 16, 40); K3.hemi.intensity = .8; }
  function rudiEyes(target) { rudi.root.updateMatrixWorld(true); if (target) K3.aimEyes(rudi.eyes, target); else rudi.eyes.forEach((e) => { if (e.userData.pv0) e.userData.pv.rotation.copy(e.userData.pv0); }); }
  const camPos = () => K3.camera.position.clone();

  // Positionen: Pult links, Rudi dahinter (schaut +x zur Kamera-Seite), Luna sitzt rechts davor und schaut zu Rudi
  const DX = -.45, DZ = -.2, RX = -.95, RZ = -.2, LX = .15, LZ = .75;
  function deskScene(t, ro) { place(desk, DX, DZ, 0); place(rudi, RX, RZ, 0); poseRudi(rudi, t, ro); }

  // 2D-Helfer
  function bubble(s, x, y, p, col) { if (p <= 0) return; const k = easeBack(clamp(p, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.font = '900 54px "Montserrat"'; const w = g.measureText(s).width + 70, h = 104;
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, 40); g.fill();
    g.fillStyle = col || "#ffffff"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill();
    g.beginPath(); g.moveTo(-30, h / 2 - 4); g.lineTo(-58, h / 2 + 46); g.lineTo(6, h / 2 - 4); g.closePath(); g.fill();
    g.fillStyle = "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function clock(sec, x, y, p, red) { if (p <= 0) return; const k = easeBack(clamp(p, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k); g.rotate(-.04);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.roundRect(-190, -62, 380, 132, 30); g.fill();
    g.fillStyle = red ? "#e5484d" : "#1d2250"; g.beginPath(); g.roundRect(-190, -70, 380, 132, 30); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 8; g.stroke();
    // Stoppuhr-Symbol
    g.strokeStyle = "#ffffff"; g.lineWidth = 9; g.beginPath(); g.arc(-122, -4, 34, 0, 7); g.stroke(); g.fillStyle = "#ffffff"; g.fillRect(-130, -52, 16, 12);
    const a = -PI / 2 + (sec % 60) / 60 * 2 * PI; g.beginPath(); g.moveTo(-122, -4); g.lineTo(-122 + Math.cos(a) * 24, -4 + Math.sin(a) * 24); g.stroke();
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60); g.font = '900 78px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff";
    g.fillText(red ? "LIVE" : `${m}:${String(s).padStart(2, "0")}`, 48, 0); g.restore(); }
  function expected(x, y, p, strike) { if (p <= 0) return; const k = easeBack(clamp(p, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    const w = 640, h = 300; g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 34); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 34); g.fill();
    g.textBaseline = "middle"; g.textAlign = "left"; g.font = '800 36px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -78);
    g.font = '900 56px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("Other cats", -w / 2 + 40, -22);
    const sw = clamp(strike, 0, 1); if (sw > 0) { g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -20); g.lineTo(-w / 2 + 30 + 340 * sw, -26); g.stroke(); }
    g.font = '800 36px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, 50);
    g.globalAlpha = clamp(strike * 2 - 1, 0, 1); g.font = '900 64px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Humans ✓", -w / 2 + 40, 108); g.restore(); }

  // ---------- Shots ----------
  const ryCam = (az) => az - PI / 2;   // Blickrichtung zur Kamera bei frameOn(az)
  const headOf = (C) => C.head.getWorldPosition(new T.Vector3());
  // 0 Hook: Luna groß vorn, miaut mit offenem Maul in die Kamera (zu DIR), Rudi dahinter am Laptop. Kamera rast heran. MEOW!-Stempel ab Bild 1.
  KZ.shot("mHook", (lt, d, t) => { inRoom(); const z = sm(lt / .6), az = lerp(1.15, .55, z);
    deskScene(t, { arms: [.35, .35], spread: .05, mouth: "o", wide: true, nod: -.1 });
    catAt(luna, LX + .15, LZ + .55, ryCam(.55) - .25, t, { meow: .6 + meowWave(t, 7) * .4, ears: .1, wide: true, nod: .05 });
    mo.root.visible = false; rudiEyes(headOf(luna));
    rudi.noCheck = true; frameOn([luna], { az, el: lerp(.22, .08, z), fill: lerp(.6, .62, z), dy: .25, t }); K3.aimEyes(luna.eyes, camPos()); draw();
    stamp("MEOW!", W * .3, H * .45, .15 + lt / .15, "#e5484d", -.1); });
  // 1 Countdown: Uhr 9:59 läuft, Rudi tippt hektisch, Luna dreht den Kopf zu Rudi und miaut weiter, Rudi Seitenblick in die Kamera
  KZ.shot("mClock", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), az = lerp(.62, .48, k);
    deskScene(t, { arms: [.55 + Math.sin(t * 18) * .08, .55 + Math.cos(t * 18) * .08], spread: .02, mouth: ph > .5 ? "o" : "smile", nod: -.18, wide: ph > .5 });
    catAt(luna, LX - .1, LZ, ryCam(.55) - .55, t, { meow: meowWave(t, 6), ears: .05, look: -.35, aim: headOf(rudi) });
    mo.root.visible = false;
    frameOn([rudi, luna, desk], { az, el: .2, fill: lerp(.92, 1.0, k), t });
    rudiEyes(ph > .5 ? camPos() : headOf(luna)); draw();
    clock(600 - lt * 1.6, W * .44, H * .19, lt / .3, false);
    if (ph > .5) stamp("MEOW!", W * .5, H * .62, (ph - .5) * d / .25, "#e5484d", .07); });
  // Katzen-Paar: Luna links schaut nach rechts, Mo rechts schaut nach links (Profil), Rudi dahinter zur Kamera
  const AX = -.2, AZ = .55, BX = .85, BZ = .55;
  // 2 Freund: Rudi setzt Kater Mo ab. Sprechblase "Talk to him!"
  KZ.shot("mFriend", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), drop = sm(ph / .3), az = lerp(.38, .28, k);
    place(desk, DX - .6, DZ - .5, 0);
    place(rudi, BX - .1, BZ - 1.3, ryCam(az) + .35); poseRudi(rudi, t, { arms: [lerp(1.3, .5, drop), lerp(1.3, .5, drop)], spread: .12, mouth: "smile", nod: -.12 });
    catAt(luna, AX, AZ, .1, t, { ears: .2, lid: .25, look: .25, aim: headOf(mo) });
    catAt(mo, BX, BZ, PI - .1, t, { ears: 0, wide: drop > .9, look: .25 }); mo.root.position.y = (1 - drop) * .45; poseCat(mo, t, { ears: 0, wide: drop > .9, look: .25, aim: headOf(luna) });
    frameOn([rudi, luna, mo], { az, el: .22, fill: lerp(.92, .98, k), t });
    rudiEyes(ph > .6 ? headOf(luna) : headOf(mo)); draw();
    if (ph > .45) bubble("Talk to him!", W * .44, H * .19, (ph - .45) * d / .3); });
  // 3 Rate-Frage: Katzen sitzen sich gegenüber, Rudi dahinter zeigt siegessicher auf sie und zwinkert in die Kamera (Finte: OBVIOUSLY A)
  KZ.shot("mQuiz", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), az = lerp(.3, .22, k);
    place(desk, DX - .6, DZ - .5, 0);
    catAt(luna, AX, AZ, .1, t, { ears: .25, lid: .3, look: .25, aim: headOf(mo) });
    catAt(mo, BX, BZ, PI - .1, t, { ears: .2, lid: .2, look: .25, aim: headOf(luna) });
    place(rudi, (AX + BX) / 2 - .1, BZ - 1.35, ryCam(az) + .2); poseRudi(rudi, t, { arms: [.2, 1.25], spread: .1, mouth: "smile", nod: .05 });
    frameOn([rudi, luna, mo], { az, el: .24, fill: lerp(.95, 1.0, k), dy: .15, t });
    rudiEyes(camPos()); draw();
    stamp("OBVIOUSLY A", W * .44, H * .15, (lt - .2) / .3, "#ff9f43", -.06);
    quizTiles(W * .44, H * .5, ["A  Other cats", "B  Humans"], (lt - .5) / .6, {}); });
  // 4 Fauchen: nah, Luna faucht Mo an (Ohren flach, Schwanz gesträubt, Augen zusammengekniffen), Mo reißt die Augen auf. 0 MEOWS
  KZ.shot("mHiss", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), hs = ph > .1, az = lerp(.28, .12, k);
    rudi.root.visible = false; desk.root.visible = false;
    catAt(luna, AX + .05, AZ, .1, t, { hiss: hs, ears: hs ? 1 : .2, lid: hs ? .45 : .2, look: .2, aim: headOf(mo) });
    catAt(mo, BX + (hs ? sm((ph - .1) / .2) * .15 : 0), BZ, PI - .1, t, { wide: hs, ears: hs ? .7 : 0, look: .2, aim: headOf(luna) });
    frameOn([luna, mo], { az, el: .12, fill: lerp(.88, .9, k), t }); draw();
    if (hs) stamp("HSSSS!", W * .44, H * .2, (ph - .1) * d / .25, "#e5484d", -.07);
    if (ph > .5) stamp("0 MEOWS", W * .44, H * .62, (ph - .5) * d / .25, "#7a5cff", .06); });
  // 5 Rehook: Luna dreht sich zur Kamera, Augen zusammengekniffen, Seitenblick in die Kamera, großes Fragezeichen
  KZ.shot("mRehook", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), tn = sm(ph / .35), az = lerp(.35, .2, k);
    rudi.root.visible = false; mo.root.visible = false;
    catAt(luna, AX, AZ, lerp(.1, ryCam(.25) + .3, tn), t, { lid: .45, ears: .1, tilt: Math.sin(t * 2) * .06 });
    frameOn([luna], { az, el: .14, fill: lerp(.5, .6, k), dy: .12, t }); K3.aimEyes(luna.eyes, camPos()); draw();
    txt("?", W * .44 + 220, H * .3 + Math.sin(t * 4) * 12, 220, "#ffd23f", { stroke: 16, a: clamp((lt - .3) / .25, 0, 1) });
    stamp("WHY MEOW?", W * .42, H * .15, (lt - .1) / .3, "#2f6fd0", -.05); });
  // 6 Auflösung: Luna miaut zu Rudi hoch. Kacheln: B grün, dann EXPECTED/ACTUALLY-Karte, Rudi reißt die Augen auf: MOM?!
  KZ.shot("mReveal", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), az = lerp(.6, .5, k);
    mo.root.visible = false;
    place(desk, DX - .6, DZ - .5, 0);
    place(rudi, -.55, -.15, ryCam(az) + .5); poseRudi(rudi, t, { arms: ph > .55 ? [1.6, 1.6] : [.3, .3], spread: ph > .55 ? .5 : .05, mouth: "o", wide: true, nod: -.12 });
    catAt(luna, .75, .6, ryCam(az) - .7, t, { meow: meowWave(t, 6), ears: 0, nod: .2, look: -.3, aim: headOf(rudi) });
    frameOn([rudi, luna], { az, el: .2, fill: lerp(.9, .95, k), dy: .45, t });
    rudiEyes(ph > .55 ? camPos() : headOf(luna)); draw();
    if (ph < .38) quizTiles(W * .44, H * .5, ["A  Other cats", "B  Humans"], 1, { reveal: sm(lt / .3), correct: 1 });
    else expected(W * .44, H * .26, (ph - .38) * d / .3, (ph - .45) * d / .35);
    if (ph > .7) stamp("MOM?!", W * .44, H * .6, (ph - .7) * d / .25, "#ff5d8f", -.07);
    txt("Source: ASPCA", W * .44, H * .655, 34, "#ffffff", { stroke: 8, a: clamp((lt - .2) / .3, 0, 1) }); });
  // 7 Loop/Callback: Einstellung vom Anfang, Uhr zeigt LIVE, jetzt miaut Rudi ins Interview, Luna schaut entsetzt in die Kamera
  KZ.shot("mLoop", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), az = lerp(.85, .6, k);
    deskScene(t, { arms: [.35, .35], spread: .05, mouth: Math.sin(t * 7) > 0 ? "o" : "smile", wide: true, nod: -.05 });
    catAt(luna, LX + .15, LZ + .55, ryCam(.55) - .25, t, { wide: true, ears: .3, look: ph > .35 ? 0 : -.5 });
    mo.root.visible = false; rudiEyes(desk.root.localToWorld(V(.2, 1.1, 0)));
    rudi.noCheck = true; frameOn([luna], { az, el: lerp(.16, .1, k), fill: lerp(.56, .6, k), dy: .25, t }); K3.aimEyes(luna.eyes, ph > .35 ? camPos() : headOf(rudi)); draw();
    clock(0, W * .44, H * .19, lt / .3, true);
    if (ph > .15) bubble("MEOW!", W * .3, H * .3, (ph - .15) * d / .3, "#ffd23f"); });

  window.__catmeow3d = true;
})();
