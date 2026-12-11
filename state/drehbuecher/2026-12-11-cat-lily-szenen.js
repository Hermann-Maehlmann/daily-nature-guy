// 3D-Szene "Your Poinsettia Won't Kill Your Cat" (11.12.2026), nur Englisch, Hook-Typ Behauptung, Opener-Stil "partyplaner".
// Schauplätze: Wohnzimmer mit Weihnachtsbaum (aus cat-meow übernommen) + Infografik-Studio.
// Figuren: graue Tigerkatze Luna (Bau aus cat-meow), Weihnachtsstern im Topf (rote Hochblätter), Lilien in Glasvase (weiße Trichterblüten, orange Staubbeutel), Rudi.
// Quelle: ASPCA (Weihnachtsstern "generally over-rated in toxicity", nur Maul-/Magenreizung), UC Davis Vet Med (Lilien: akutes Nierenversagen, schon Pollen/Vasenwasser).
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, CYL, BOX, txt, stamp, infoCard, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  let roomPlant, luna, rudi, room, roomBg, plant, vase, handVase, tree;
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
  // Pollen im Gesicht + Blattstück im Maul (Kinder des Katzenkopfs)
  function catExtras(C) {
    const pol = new T.Group(); pol.visible = false; C.head.add(pol); const or = M(0xff8a1c, { roughness: .6 });
    for (const [x, y, z, r] of [[.25, -.02, .03, .02], [.24, .0, -.04, .018], [.2, .06, .0, .016], [.22, -.09, .07, .02], [.18, .08, -.09, .017], [.12, .15, .05, .02], [.26, -.06, -.02, .015], [.15, -.12, -.1, .018]]) pol.add(sph(or, x, y, z, r * 1.7));
    C.pollen = pol;
    // ein großes, klar erkennbares Weihnachtsstern-Blatt: grüner Stiel im Maul, rote Spreite mit Mittel- und Seitenadern, Spitze ragt seitlich heraus
    const lf = new T.Group(); lf.position.set(.24, -.14, .03); lf.visible = false; C.head.add(lf); C.leaf = lf; const lr = M(0xe0222e, { roughness: .6 }), lv = M(0x9a101a, { roughness: .6 });
    const stem = mesh(new T.CylinderGeometry(.008, .008, .1, 8), M(0x3f9a3c), 0, 0, .05); stem.rotation.x = PI / 2; lf.add(stem);
    const blade = new T.Group(); blade.position.set(0, 0, .1); blade.rotation.set(.6, .35, 0); lf.add(blade);
    blade.add(sph(lr, 0, 0, .12, .1, .012, .13)); const tip = mesh(new T.ConeGeometry(.055, .1, 16), lr, 0, 0, .27); tip.rotation.x = PI / 2; tip.scale.set(1, 1, .22); blade.add(tip);
    const rib = mesh(BOX, lv, 0, .011, .14, .009, .004, .26); rib.castShadow = false; blade.add(rib);
    for (const z of [.07, .13, .19]) for (const sx of [-1, 1]) { const v = mesh(BOX, lv, sx * .03, .011, z + .02, .05, .004, .007); v.rotation.y = sx * .6; v.castShadow = false; blade.add(v); }
  }
  // ---------- Weihnachtsstern (Euphorbia pulcherrima): roter Folientopf, grüne Blätter, rote Hochblätter-Sterne mit gelben Cyathien ----------
  function makePoinsettia() {
    const root = new T.Group(), foil = M(0xd8202c, { metalness: .5, roughness: .3 }), soil = M(0x4a3020), green = M(0x2f7a32, { roughness: .7 }), red = M(0xe0222e, { roughness: .6 }), yel = M(0xffd23f, { roughness: .5 });
    root.add(mesh(new T.CylinderGeometry(.2, .15, .3, 28), foil, 0, .15, 0)); root.add(mesh(new T.CylinderGeometry(.18, .18, .02, 28), soil, 0, .29, 0));
    root.add(mesh(new T.CylinderGeometry(.205, .205, .05, 28), M(0xffd23f, { metalness: .5, roughness: .3 }), 0, .27, 0));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; const l = sph(green, Math.cos(a) * .2, .4, Math.sin(a) * .2, .14, .025, .07); l.rotation.set(0, -a, -.35); root.add(l); }
    for (const [cx, cy, cz] of [[0, .58, 0], [.14, .5, .12], [-.13, .5, -.1], [.1, .49, -.15], [-.12, .49, .14]]) {
      const st = new T.Group(); st.position.set(cx, cy, cz); root.add(st);
      for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + cx; const b = sph(red, Math.cos(a) * .1, 0, Math.sin(a) * .1, .11, .018, .05); b.rotation.set(0, -a, .15); st.add(b); }
      for (let i = 0; i < 4; i++) st.add(sph(yel, Math.cos(i * 1.6) * .02, .025, Math.sin(i * 1.6) * .02, .016));
    }
    return { root };
  }
  // ---------- Lilien in Glasvase: weiße Trichterblüten aus 6 Blütenblättern, orange Staubbeutel (Pollen!) ----------
  function makeLilies() {
    const root = new T.Group(), glass = new T.MeshStandardMaterial({ color: 0xcfefff, roughness: .1, transparent: true, opacity: .45 }), water = new T.MeshStandardMaterial({ color: 0x8fd0ff, roughness: .1, transparent: true, opacity: .5 });
    const stemM = M(0x3f9a3c, { roughness: .7 }), wh = M(0xfbf6ee, { roughness: .6 }), pinkM = M(0xffc0cb, { roughness: .6 }), or = M(0xff8a1c, { roughness: .6 });
    root.add(mesh(new T.CylinderGeometry(.13, .1, .36, 28), glass, 0, .18, 0)); root.add(mesh(new T.CylinderGeometry(.115, .095, .22, 28), water, 0, .11, 0));
    for (const [ax, az, h] of [[0, 0, .78], [.1, .06, .66], [-.09, -.05, .62]]) {
      const top = V(ax * 2.2, h, az * 2.2); const st = mesh(new T.CylinderGeometry(.012, .012, 1, 8), stemM); st.position.set(top.x / 2, top.y / 2 + .05, top.z / 2); st.scale.y = top.length(); st.lookAt(top.clone().multiplyScalar(2)); st.rotateX(PI / 2); root.add(st);
      const fl = new T.Group(); fl.position.copy(top); fl.rotation.set(az * 4, 0, -ax * 4); root.add(fl);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; const p = new T.Group(); p.rotation.set(0, -a, 0); fl.add(p);
        const pe = sph(wh, .07, .06, 0, .1, .025, .045); pe.rotation.z = .75; p.add(pe); const pn = sph(pinkM, .05, .045, 0, .05, .027, .015); pn.rotation.z = .75; p.add(pn); }
      for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; fl.add(mesh(new T.CylinderGeometry(.004, .004, .1, 6), stemM, Math.cos(a) * .02, .06, Math.sin(a) * .02)); fl.add(sph(or, Math.cos(a) * .035, .115, Math.sin(a) * .035, .018, .01, .01)); }
    }
    return { root };
  }
  // ---------- Weihnachtsbaum (Hintergrund) ----------
  function makeTree() {
    const r = new T.Group(), gr = M(0x2e7d3a, { roughness: .8 }); r.add(mesh(new T.CylinderGeometry(.08, .1, .3, 12), M(0x6b4423), 0, .15, 0));
    for (const [y, rad, h] of [[.6, .7, .8], [1.05, .55, .7], [1.45, .38, .6]]) r.add(mesh(new T.ConeGeometry(rad, h, 28), gr, 0, y, 0));
    const cols = [0xe5484d, 0xffd23f, 0x2f6fd0, 0xffffff]; for (let i = 0; i < 16; i++) { const y = .35 + (i % 8) * .16, a = i * 2.4, rr = (1.75 - y) * .45; r.add(sph(M(cols[i % 4], { metalness: .4, roughness: .3 }), Math.cos(a) * rr, y, Math.sin(a) * rr, .05)); }
    r.add(sph(M(0xffd23f, { emissive: 0xffb000, emissiveIntensity: .6 }), 0, 1.8, 0, .08)); return r;
  }
  // 2D-Helfer
  function bubble(s, x, y, p, col) { if (p <= 0) return; const k = easeBack(clamp(p, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.font = '900 54px "Montserrat"'; const w = g.measureText(s).width + 70, h = 104;
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.roundRect(-w / 2 + 6, -h / 2 + 8, w, h, 40); g.fill();
    g.fillStyle = col || "#ffffff"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill();
    g.beginPath(); g.moveTo(-30, h / 2 - 4); g.lineTo(-58, h / 2 + 46); g.lineTo(6, h / 2 - 4); g.closePath(); g.fill();
    g.fillStyle = "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  K3.onBuild(() => {
    rudi = K3.rudi;
    luna = actor(makeCat({ base: "#8f949c", stripe: "#4e535c", fur: 0x8f949c, dark: 0x5a5f68, iris: 0xf2b632 }), "Luna"); luna.sc = 1.25; catExtras(luna);
    plant = actor(makePoinsettia(), "Weihnachtsstern"); plant.sc = 1.3;
    vase = actor(makeLilies(), "Lilien"); vase.sc = 1.3;
    handVase = makeLilies().root; handVase.visible = false; rudi.arms[1].add(handVase); handVase.scale.setScalar(.9);
    room = makeRoom(); roomPlant = room.children.find((c) => c.isGroup && Math.abs(c.position.x + 1.9) < .01 && Math.abs(c.position.z + 2.4) < .01); tree = makeTree(); tree.position.set(2.1, 0, -2.3); room.add(tree); roomBg = new T.Color(0xcfe3df).convertSRGBToLinear();
    rudi.eyes.forEach((e) => { if (e.children[1] && e.children[1].isGroup) { e.userData.pv = e.children[1]; e.userData.pv0 = e.children[1].rotation.clone(); } });
  });
  function reset() { handVase.visible = false; if (roomPlant) roomPlant.visible = true; if (luna) { luna.pollen.visible = false; luna.leaf.visible = false; } if (rudi) rudi.noCheck = false; }
  function inRoom() { begin("yard"); reset(); K3.yard.visible = false; room.visible = true; K3.scene.background = roomBg; K3.scene.fog = new T.Fog(0xcfe3df, 16, 40); K3.hemi.intensity = .8; }
  function studio() { begin("studio"); reset(); room.visible = false; K3.studio.children.forEach((c) => { if (c.material && c.material.emissive && c.scale.x < .1) c.visible = false; }); }
  function rudiEyes(target) { rudi.root.updateMatrixWorld(true); if (target) K3.aimEyes(rudi.eyes, target); else rudi.eyes.forEach((e) => { if (e.userData.pv0) e.userData.pv.rotation.copy(e.userData.pv0); }); }
  const camPos = () => K3.camera.position.clone();
  const headOf = (C) => C.head.getWorldPosition(new T.Vector3());
  const ryCam = (az) => az - PI / 2;
  function propAt(P, x, y, z, ry) { P.noCheck = false; P.root.visible = true; P.root.position.set(x, y || 0, z); P.root.rotation.set(0, ry || 0, 0); P.root.scale.setScalar(P.sc || 1); }
  // Rudi hält die Vase in der rechten Hand (aufrecht, egal wie der Arm steht)
  function holdVase(armR) { handVase.visible = true; handVase.position.set(.02, -.7, 0); handVase.rotation.set(0, 0, -armR); }
  // Uhr-Karte "5:42 PM / PARTY 6 PM"
  function partyClock(x, y, p, time) { if (p <= 0) return; const k = easeBack(clamp(p, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k); g.rotate(-.04);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.roundRect(-220, -78, 440, 170, 30); g.fill();
    g.fillStyle = "#1d2250"; g.beginPath(); g.roundRect(-220, -86, 440, 170, 30); g.fill(); g.strokeStyle = "#e5484d"; g.lineWidth = 8; g.stroke();
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffd23f"; g.font = '800 38px "Montserrat"'; g.fillText("PARTY AT 6 PM", 0, -44);
    g.fillStyle = "#ffffff"; g.font = '900 76px "Montserrat"'; g.fillText(time, 0, 30); g.restore(); }
  // Nieren-Karte: zwei Bohnen, Farbe gesund -> krank, Tageszähler
  function kidneys(x, y, p, sick, days) { if (p <= 0) return; const k = easeBack(clamp(p, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    const w = 600, h = 400; g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 34); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 34); g.fill();
    g.fillStyle = "#1d2250"; g.font = '900 44px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CAT KIDNEYS", 0, -150);
    const s = clamp(sick, 0, 1), c0 = [232, 120, 130], c1 = [110, 70, 80], col = `rgb(${c0.map((v, i) => Math.round(lerp(v, c1[i], s))).join(",")})`;
    for (const sx of [-1, 1]) { g.save(); g.translate(sx * 120, 10); g.scale(sx, 1); g.fillStyle = col; g.beginPath();
      g.moveTo(-10, -95); g.bezierCurveTo(-110, -110, -120, 100, -10, 95); g.bezierCurveTo(50, 90, 40, 30, 15, 15); g.bezierCurveTo(0, 0, 0, -5, 15, -20); g.bezierCurveTo(40, -40, 50, -90, -10, -95); g.fill();
      g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 6; g.stroke();
      if (s > .5) { g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.beginPath(); g.moveTo(-70, -40); g.lineTo(-35, -10); g.lineTo(-60, 20); g.lineTo(-30, 50); g.stroke(); } g.restore(); }
    g.fillStyle = s > .5 ? "#e5484d" : "#36b37e"; g.font = '900 52px "Montserrat"'; g.fillText(days, 0, 150); g.restore(); }
  function expected(x, y, p, strike) { if (p <= 0) return; const k = easeBack(clamp(p, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    const w = 640, h = 300; g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 34); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 34); g.fill();
    g.textBaseline = "middle"; g.textAlign = "left"; g.font = '800 36px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -78);
    g.font = '900 54px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("A whole flower", -w / 2 + 40, -22);
    const sw = clamp(strike, 0, 1); if (sw > 0) { g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -20); g.lineTo(-w / 2 + 30 + 440 * sw, -26); g.stroke(); }
    g.font = '800 36px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, 50);
    g.globalAlpha = clamp(strike * 2 - 1, 0, 1); g.font = '900 60px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Just pollen ✓", -w / 2 + 40, 108); g.restore(); }

  // Positionen Wohnzimmer: Luna sitzt bei (0, .6) und schaut +x, Pflanze/Vase rechts vor ihr
  const LX = 0, LZ = .6, PX = .82, PZ = .6;
  const hookFR = () => FR(-.6, .3, .3, .9, 1.2, 1.35), headFR = () => FR(-.2, .62, .4, .62, 1.12, 1.3);
  // 0 Hook: Luna beißt in den Weihnachtsstern, Blattstück im Maul, schielt in die Kamera. Kamera rast heran. CHOMP! ab Bild 1.
  KZ.shot("pHook", (lt, d, t) => { inRoom(); const z = sm(clamp((lt - .25) / .8, 0, 1)), az = lerp(1.15, .5, z);
    catAt(luna, LX, LZ, -.55, t, { meow: .45 + Math.abs(Math.sin(t * 9)) * .4, ears: .05, wide: true, nod: .32, look: .1, tilt: Math.sin(t * 9) * .12 });
    luna.leaf.visible = true; roomPlant.visible = false; propAt(plant, .5, 0, 1.0, .3); plant.root.scale.setScalar(1.05); plant.noCheck = true;
    frameOn([headFR()], { az: lerp(.62, .45, z), el: lerp(.16, .1, z), fill: lerp(.95, 1.02, z), t }); K3.aimEyes(luna.eyes, camPos()); draw();
    stamp("CHOMP!", W * .3, H * .3, .15 + lt / .15, "#e5484d", -.1); });
  // 1 Partyplaner: Uhr 5:42, Rudi wirft den Weihnachtsstern im Bogen weg und hält stolz die Lilien hoch; Luna schaut dem Topf mit großen Augen nach
  KZ.shot("pSwap", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), th = sm(clamp(ph / .55, 0, 1)), az = lerp(.62, .45, k);
    place(rudi, -.55, -.2, ryCam(az) + .55); const ar = lerp(.4, .65, th); poseRudi(rudi, t, { arms: [lerp(2.4, .4, th), ar], spread: .08, mouth: ph > .5 ? "smile" : "o", wide: ph < .5, nod: -.08 }); holdVase(ar);
    catAt(luna, .8, 1.0, ryCam(az) - .2, t, { wide: true, ears: .3, look: -.2 });
    const fly = clamp(ph / .5, 0, 1); propAt(plant, lerp(-1.15, -3.2, fly), Math.sin(fly * PI) * .6, lerp(.2, -.3, fly), fly * 6); plant.noCheck = true; plant.root.visible = fly < .98;
    frameOn([rudi, luna], { az, el: .2, fill: lerp(.92, .98, k), dy: .1, t });
    rudi.root.updateMatrixWorld(true); K3.aimEyes(luna.eyes, ph < .45 ? plant.root.position.clone() : handVase.getWorldPosition(new T.Vector3())); rudiEyes(ph > .55 ? camPos() : plant.root.position.clone()); draw();
    partyClock(W * .44, H * .2, lt / .3, "5:42 PM");
    if (ph > .5) stamp("YEET!", W * .3, H * .5, (ph - .5) * d / .25, "#ff9f43", .08); });
  // 2 Dialog: Vase steht vor Luna, sie schnuppert genüsslich; Rudi dahinter "Safer?", Luna "Lovely."
  KZ.shot("pSniff", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), az = lerp(.5, .38, k);
    catAt(luna, LX, LZ, .1, t, { lid: ph > .45 ? .6 : 0, ears: 0, nod: .18 + Math.sin(t * 6) * .03, look: .05 }); propAt(vase, PX + .05, 0, PZ, 0);
    luna.pollen.visible = ph > .6;
    place(rudi, -.6, -.55, ryCam(az) + .45); poseRudi(rudi, t, { arms: [.5, .5], spread: .3, mouth: "smile", nod: -.1 });
    frameOn([luna, vase, rudi], { az, el: .2, fill: lerp(.92, .98, k), dy: .1, t });
    rudiEyes(headOf(luna)); if (ph < .45) K3.aimEyes(luna.eyes, vase.root.localToWorld(V(0, .8, 0))); else K3.aimEyes(luna.eyes, camPos()); draw();
    bubble("Safer?", W * .3, H * .2, lt / .3, "#ffffff");
    if (ph > .45) bubble("Lovely.", W * .62, H * .4, (ph - .45) * d / .3, "#ffc0e0"); });
  // 3 Rate-Frage: Rudi zeigt stolz auf die Vase und zwinkert in die Kamera (Finte SAFE PICK!), Luna sitzt dicht an den Lilien
  KZ.shot("pQuiz", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), az = lerp(.42, .32, k);
    catAt(luna, LX, LZ, .1, t, { lid: .3, ears: 0, nod: .1, look: .1 }); luna.pollen.visible = true; propAt(vase, PX + .1, 0, PZ - .3, 0);
    frameOn([luna, vase], { az, el: .2, fill: lerp(.62, .66, k), dy: .75, t });
    K3.aimEyes(luna.eyes, vase.root.localToWorld(V(0, .8, 0))); draw();
    stamp("SAFE PICK!", W * .44, H * .15, (lt - .1) / .3, "#36b37e", -.06);
    quizTiles(W * .44, H * .42, ["A whole flower", "Just pollen"], (lt - .4) / .6, {}); });
  // 4 Studio: Weihnachtsstern auf dem Sockel, Luna leckt kurz am Blatt und verzieht das Gesicht. Karte "Drool, upset tummy", Stempel OVERRATED
  KZ.shot("pTummy", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph), az = lerp(.55, .4, k);
    catAt(luna, -.3, 0, .1, t, { lid: ph > .3 ? .45 : 0, ears: ph > .3 ? .35 : 0, meow: ph > .3 ? .3 : 0, nod: .08, look: .1 }); propAt(plant, .68, 0, 0, .2);
    frameOn([luna, plant], { az, el: .18, fill: .8, dy: .55, t }); K3.aimEyes(luna.eyes, ph > .3 ? camPos() : plant.root.localToWorld(V(0, .6, 0))); draw();
    infoCard(W * .44, H * .25, 600, 230, (lt - .1) / .3, "POINSETTIA", "#e5484d", ["Drool + tummy ache", "Rarely serious"], 40);
    if (ph > .55) stamp("OVERRATED", W * .44, H * .62, (ph - .55) * d / .25, "#7a5cff", .06); });
  // 5 Rehook + stärkster Fakt: "?" dann Nieren-Karte, Nieren verfärben sich, 1-3 DAYS; Luna neben der Vase reißt die Augen auf
  KZ.shot("pKidney", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph), az = lerp(.4, .25, k);
    catAt(luna, -.3, 0, .1, t, { wide: ph > .3, ears: ph > .3 ? .5 : .1, look: .1, tilt: ph < .3 ? Math.sin(t * 2) * .08 : 0 }); propAt(vase, .62, 0, 0, 0); luna.pollen.visible = true;
    frameOn([luna, vase], { az, el: .16, fill: .78, dy: .6, t }); K3.aimEyes(luna.eyes, camPos()); draw();
    if (ph < .3) txt("?", W * .44, H * .26 + Math.sin(t * 4) * 12, 240, "#ffd23f", { stroke: 16, a: clamp(lt / .2, 0, 1) });
    else kidneys(W * .44, H * .25, (ph - .3) * d / .3, (ph - .33) / .15, ph > .4 ? "1–3 DAYS" : "HEALTHY"); });
  // 6 Auflösung: Luna nah mit orangem Pollen im Gesicht, große Augen; Rudi dahinter trägt die Lilien weg. Kacheln B grün, dann EXPECTED/ACTUALLY
  KZ.shot("pReveal", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), az = lerp(.6, .5, k);
    roomPlant.visible = false; catAt(luna, .55, .6, ryCam(az) - .5, t, { wide: true, ears: .25, nod: .05 }); luna.pollen.visible = true;
    frameOn([luna], { az, el: .18, fill: lerp(.55, .6, k), dy: .5, t });
    K3.aimEyes(luna.eyes, camPos()); draw();
    expected(W * .44, H * .24, lt / .25, (lt - .15) / .25);
    txt("Source: ASPCA, UC Davis", W * .44, H * .345, 34, "#ffffff", { stroke: 8, a: clamp((lt - .2) / .3, 0, 1) }); });
  // 7 Callback: Einstellung vom Anfang, Luna schnuppert gelassen am Weihnachtsstern, Rudi trägt hinten die Lilien weg. PHEW!
  KZ.shot("pLoop", (lt, d, t) => { inRoom(); const ph = lt / d, k = sm(ph), az = lerp(.6, .4, k);
    roomPlant.visible = false; catAt(luna, LX, LZ, -.55, t, { lid: .4, ears: 0, nod: .15, look: .1 }); propAt(plant, .5, 0, 1.0, .3); plant.root.scale.setScalar(1.05); plant.noCheck = true;
    frameOn([headFR()], { az, el: lerp(.18, .12, k), fill: .9, t }); K3.aimEyes(luna.eyes, camPos()); draw();
    if (ph > .2) stamp("PHEW!", W * .3, H * .3, (ph - .2) * d / .25, "#36b37e", -.1); });

  window.__catlily3d = true;
})();
