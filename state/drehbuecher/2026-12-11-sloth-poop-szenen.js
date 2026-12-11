// 3D-Szene "Why Do Sloths Risk Death Just To Poop?" (11.12.2026), nur Englisch.
// Braunkehl-Faultier (Bradypus variegatus): zottiges grau-braunes Fell mit grünlichem Algenschimmer, runder Kopf,
// helles Gesicht mit dunklem Augenstreifen ("Maske"), dunkle Nase, leichtes Dauerlächeln, dunkle Kehle,
// lange Arme mit je 3 langen gebogenen Krallen, kurze Beine mit 3 Krallen, Stummelschwanz. Hängt/klettert am Stamm.
// Regenwald-Baum mit Boden (Kothaufen in Mulde, Jaguar-Augen im Busch), Rudi mit Töpfchen. Studio für Rate-Frage + Auflösung.
// Quellen: Pauli et al. 2014 (Proc. R. Soc. B), UW-Madison News: ca. 1x pro Woche Abstieg, Motten legen Eier in den Kot,
// Motten bringen Nährstoffe ins Fell, Algen wachsen, Faultier frisst die Algen (Hypothese: "scientists think").
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, BOX, CYL, txt, stamp, quizTiles, infoCard, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = ["To farm its fur", "To hide the smell"];
  let sloth, rudi, set, pole, moths, keyI, hemiI;
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

  // ---------- Faultier ----------
  function furTex(base, dark, light) { return canvasTex(512, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); c.lineCap = "round";
    for (let i = 0; i < 900; i++) { const x = (i * 157) % w, y = (i * 83) % h; c.strokeStyle = i % 3 ? dark : light; c.globalAlpha = .28; c.lineWidth = 3 + (i % 4);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y + 14, x + (i % 2 ? 4 : -4), y + 30); c.stroke(); } }); }
  function claws(mat, n, len) { const gq = new T.CylinderGeometry(.016, .003, len, 10); gq.translate(0, -len / 2, 0); const grp = new T.Group();
    for (let k = 0; k < n; k++) { const c = new T.Mesh(gq, mat); c.castShadow = true; c.position.set(0, 0, (k - (n - 1) / 2) * .03); c.rotation.z = .35 + (k % 2) * .05; grp.add(c); } return grp; }
  function makeSloth() {
    const fur = M(0x9c8a70, { map: furTex("#9c8a70", "#6e5f4a", "#c2b296"), roughness: .95 }), furD = M(0x7a6a55, { map: furTex("#7a6a55", "#56493a", "#9c8a70"), roughness: .95 });
    const face = M(0xeadfc8, { roughness: .8 }), mask = M(0x3a2a1e, { roughness: .7 }), nose = M(0x241a14, { roughness: .35 }), throatM = M(0x5a4232, { roughness: .9 });
    const clawM = M(0xd9c9a3, { roughness: .5 }), algM = M(0x7fae4e, { roughness: .9 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    body.add(sph(fur, 0, .55, 0, .26, .36, .24)); // Rumpf aufrecht
    for (const [x, y, z, r] of [[-.15, .75, .14, .09], [-.17, .5, -.15, .1], [-.2, .35, .08, .08], [.02, .2, .17, .08], [.0, .22, -.17, .08], [-.12, .9, -.1, .08]]) body.add(sph(furD, x, y, z, r, r * 1.3, r)); // Zotteln
    body.add(sph(fur, -.2, .22, 0, .07, .06, .07)); // Stummelschwanz
    const alg = new T.Group(); body.add(alg); // Algen im Fell (Rücken, Schultern)
    for (const [x, y, z, sx, sy, sz] of [[-.2, .62, .08, .09, .13, .07], [-.21, .45, -.06, .08, .1, .07], [-.12, .82, .13, .07, .06, .06], [-.13, .8, -.13, .07, .06, .06], [-.22, .3, .1, .06, .07, .05]]) {
      const a = sph(algM, x, y, z, sx, sy, sz); a.userData.base = a.scale.clone(); alg.add(a); }
    // Kopf
    const head = new T.Group(); head.position.set(.05, 1.06, 0); body.add(head);
    head.add(sph(fur, 0, 0, 0, .19, .17, .19)); head.add(sph(furD, -.04, .12, 0, .13, .05, .14)); // Scheitel-Zottel
    head.add(sph(throatM, .06, -.14, 0, .1, .07, .12)); // dunkle Kehle
    head.add(sph(face, .1, -.01, 0, .1, .13, .15)); // helles Gesicht
    const eyes = []; for (const s of [-1, 1]) { const st = sph(mask, .15, .035, s * .09, .065, .036, .05); st.rotation.y = s * .35; head.add(st); // Augenstreifen nach hinten
      const ey = K3.eye(.034); ey.position.set(.19, .04, s * .062); ey.rotation.y = -s * .3; head.add(ey); eyes.push(ey); }
    head.add(sph(nose, .2, -.035, 0, .035, .028, .045));
    const smileG = new T.Group(); smileG.position.set(.19, -.075, 0); smileG.rotation.y = PI / 2; head.add(smileG);
    const sm0 = mesh(new T.TorusGeometry(.035, .007, 6, 18, PI), mask); sm0.rotation.z = PI; smileG.add(sm0);
    const mouthO = sph(M(0x3a1a18, { roughness: .6 }), .185, -.08, 0, .02, .025, .03); mouthO.visible = false; head.add(mouthO);
    // Arme lang mit 3 Krallen, Beine kurz mit 3 Krallen
    const arms = [], legs = [];
    for (const s of [-1, 1]) { const a = limb(.055, .5, fur); a.position.set(.06, .82, s * .17); body.add(a); arms.push(a); a.add(sph(furD, 0, -.12, 0, .07, .12, .07));
      const cl = claws(clawM, 3, .14); cl.position.set(0, -.52, 0); a.add(cl);
      const l = limb(.06, .3, fur); l.position.set(.05, .32, s * .15); body.add(l); legs.push(l);
      const cl2 = claws(clawM, 3, .1); cl2.position.set(0, -.31, 0); l.add(cl2); }
    body.add(sph(fur, .06, .84, -.17, .08)); body.add(sph(fur, .06, .84, .17, .08)); // Schultern decken Armansatz
    return { root, body, head, eyes, arms, legs, alg, smile: smileG, mouthO };
  }
  // o: {climb, dir(+1 hoch/-1 runter), turn, lookAt, wide, lid, chew, algae, sc}
  function poseSloth(S, t, o) { o = o || {}; const c = o.climb || 0;
    // fernes Arm (i 0) greift hoch über den Kopf, nahes Arm (i 1, Kamera-Seite) umarmt den Stamm unter dem Kinn -> Gesicht bleibt frei
    S.arms.forEach((a, i) => { const sw = Math.sin(t * 2.2 + i * PI) * c; if (i) a.rotation.set(0, .32, 1.45 + sw * .1); else a.rotation.set(.3, 0, 2.55 + sw * .18); });
    S.legs.forEach((l, i) => { const s = i ? 1 : -1; l.rotation.set(-s * .15, 0, 1.25 + Math.sin(t * 2.2 + i * PI + PI) * .18 * c); });
    S.body.rotation.x = Math.sin(t * 2.2) * .04 * c; S.body.position.y = Math.sin(t * 1.6) * .006;
    S.head.rotation.set(Math.sin(t * 1.3) * .04, o.turn ?? -1.1, (o.tilt || 0) + Math.sin(t * 1.1) * .03);
    const blink = o.lid ?? (Math.sin(t * 1.4 + 1) > .985 ? .85 : 0);
    S.eyes.forEach((e) => e.scale.set(1, Math.max(.15, 1 - blink) * (o.wide ? 1.15 : 1), o.wide ? 1.1 : 1));
    const ch = o.chew ? Math.max(0, Math.sin(t * 9)) : 0; S.mouthO.visible = !!o.chew || !!o.mouth; S.smile.visible = !S.mouthO.visible;
    S.mouthO.scale.set(.02, .012 + ch * .02 + (o.mouth || 0) * .025, .03);
    const ag = o.algae ?? .4; S.alg.children.forEach((a, i) => { const b = a.userData.base; const k = .55 + ag * .9 + (o.algae > .5 ? Math.sin(t * 3 + i) * .05 : 0); a.scale.set(b.x * k, b.y * k, b.z * 1.0); });
    S.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { S.root.updateMatrixWorld(true); K3.aimEyes(S.eyes, o.lookAt || K3.camera.position, .55); }
  }

  // ---------- Regenwald ----------
  const TRX = 0, TRZ = 0, TRR = .22; // Hauptstamm
  function makeSet() { const root = new T.Group(), bark = M(0x7a5a3c, { map: furTex("#7a5a3c", "#5a4028", "#9a7a56"), roughness: .95 }), barkD = M(0x5e4430, { roughness: .95 });
    const lf = M(0x2f9a4a, { roughness: .6 }), lf2 = M(0x1f7a3a, { roughness: .6 }), lf3 = M(0x4fb85a, { roughness: .6 }), vine = M(0x3f7a2a, { roughness: .8 });
    root.add(mesh(CYL, bark, TRX, 3.5, TRZ, TRR, 7, TRR)); // Stamm
    for (const [y, r] of [[.1, .38], [.25, .3]]) root.add(mesh(CYL, barkD, TRX, y, TRZ, r, .2, r)); // Wurzelfuß
    const stub = mesh(CYL, bark, TRX - .55, 2.68, TRZ + .2, .06, 1.1, .06); stub.rotation.z = PI / 2 - .1; stub.rotation.y = -.35; root.add(stub); // Ast für das Töpfchen
    // Waldboden: Laub, Mulde, Kothäufchen
    for (let i = 0; i < 26; i++) { const a = i * 2.39, r = .6 + (i % 7) * .45; const l = sph(i % 2 ? M(0xa06a3a, { roughness: .9 }) : M(0x8a5a2e, { roughness: .9 }), Math.cos(a) * r, .01, Math.sin(a) * r, .14, .01, .08); l.rotation.y = a; root.add(l); }
    const hole = mesh(new T.CircleGeometry(.13, 28), M(0x7a5434, { roughness: 1 }), TRX - .82, .018, TRZ + .58); hole.rotation.x = -PI / 2; root.add(hole);
    const poop = new T.Group(); poop.position.set(TRX - .82, .02, TRZ + .58); root.add(poop);
    for (let k = 0; k < 9; k++) { const a = k * 2.1, r = (k % 3) * .045; poop.add(sph(M(0x5a3a22, { roughness: .7 }), Math.cos(a) * r, .025 + (k > 5 ? .035 : 0), Math.sin(a) * r, .035, .028, .028)); }
    // Hintergrund: Urwaldriesen, Lianen, Palmen, Monstera, Büsche
    for (const [x, z, h, r] of [[-3, -4, 9, .45], [3.2, -5, 10, .5], [-5.5, -7, 10, .55], [6, -8, 11, .6], [.8, -9, 11, .5]]) { root.add(mesh(CYL, barkD, x, h / 2, z, r, h, r));
      for (const [dx, dy, dz, rr] of [[0, 0, 0, 2], [-1.3, -.5, .4, 1.4], [1.4, -.4, .3, 1.5]]) root.add(sph(dx ? lf2 : lf, x + dx, h + dy, z + dz, rr, rr * .6, rr)); }
    for (const [x, z, h] of [[-1.6, -2.4, 3.6], [1.6, -2.8, 4], [-.6, -3.6, 4.4], [2.6, -1.6, 3.4]]) { const v = mesh(CYL, vine, x, 7 - h / 2, z, .025, h, .025); root.add(v); root.add(sph(lf3, x, 7 - h, z, .12, .08, .12)); }
    const palm = M(0x8a6a44, { roughness: .9 });
    for (const [x, z, h] of [[-3.2, -2.5, 3.2], [3.4, -3.2, 3.6], [-4.6, -5, 3.8]]) { const p = new T.Group(); p.position.set(x, 0, z); root.add(p); p.add(mesh(CYL, palm, 0, h / 2, 0, .13, h, .13));
      for (let k = 0; k < 6; k++) { const f = sph(k % 2 ? lf : lf2, Math.cos(k * 1.05) * .7, h + .05, Math.sin(k * 1.05) * .7, .8, .06, .22); f.rotation.y = -k * 1.05; f.rotation.z = -.3; p.add(f); } }
    for (const [x, z, r] of [[-2.2, -1.2, .7], [2.1, -1.1, .65], [-1.3, -2.4, .55], [2.9, -2.2, .8], [-3.4, -.4, .6], [1.1, -2.6, .5]]) for (let k = 0; k < 5; k++) { const f = sph(k % 2 ? lf : lf2, x + Math.cos(k * 1.3) * r * .5, r * (.5 + (k % 3) * .25), z + Math.sin(k * 1.3) * r * .4, r * .55, .05, r * .4); f.rotation.set(Math.sin(k) * .5, k * 1.3, .4 + (k % 2) * .3); root.add(f); }
    // Busch mit Jaguar-Augen
    const bush = new T.Group(); bush.position.set(-1.2, 0, -1.05); root.add(bush);
    for (const [x, y, z, r] of [[0, .45, 0, .6], [-.5, .35, .1, .45], [.5, .35, .05, .5], [0, .8, -.1, .45]]) bush.add(sph(M(0x1f5a2e, { roughness: .8 }), x, y, z, r, r * .85, r * .7));
    const jag = new T.Group(); jag.position.set(0, .55, .42); bush.add(jag); jag.visible = false;
    for (const s of [-1, 1]) { jag.add(sph(M(0xffd23f, { emissive: 0xffb000, emissiveIntensity: 1.2 }), s * .12, 0, 0, .065, .05, .03)); jag.add(mesh(BOX, M(0x111111), s * .12, 0, .028, .016, .085, .01)); }
    // Töpfchen am Seil
    const potty = new T.Group(); potty.position.set(TRX - .98, 1.4, TRZ + .38); root.add(potty); potty.visible = false;
    potty.add(mesh(CYL, M(0xd8c8a8, { roughness: .8 }), 0, .62, 0, .008, 1.24, .008)); // Seil
    const pm = M(0xff8fb1, { roughness: .4 }); potty.add(mesh(new T.CylinderGeometry(.17, .12, .2, 32), pm, 0, -.02, 0)); const rim = mesh(new T.TorusGeometry(.17, .028, 10, 32), pm, 0, .08, 0); rim.rotation.x = PI / 2; potty.add(rim);
    const hdl = mesh(new T.TorusGeometry(.05, .016, 8, 16), pm, .19, 0, 0); potty.add(hdl);
    return { root, jag, potty, poop };
  }
  function makePole() { const root = new T.Group(); root.add(mesh(CYL, M(0x7a5a3c, { map: furTex("#7a5a3c", "#5a4028", "#9a7a56"), roughness: .95 }), 0, 1.2, 0, TRR, 2.4, TRR));
    for (let k = 0; k < 4; k++) { const l = sph(M(k % 2 ? 0x2f9a4a : 0x4fb85a, { roughness: .6 }), Math.cos(k * 1.6) * .25, 2.3 + (k % 2) * .1, Math.sin(k * 1.6) * .25, .3, .04, .12); l.rotation.y = k * 1.6; root.add(l); } return { root }; }
  function makeMoths() { const r = new T.Group(), bm = M(0x4a3a2c, { roughness: .7 }), wm = M(0xc9a46e, { roughness: .8 }), sp = M(0x5a4030, { roughness: .8 });
    for (let i = 0; i < 6; i++) { const f = new T.Group(); r.add(f); f.add(sph(bm, 0, 0, 0, .035, .014, .014)); f.add(sph(bm, .03, .004, 0, .012)); for (const s2 of [-1, 1]) { const an = mesh(new T.CylinderGeometry(.002, .002, .04, 5), bm, .05, .014, s2 * .01); an.rotation.set(s2 * .5, 0, -1.0); f.add(an); }
      for (const s of [-1, 1]) { const wg = new T.Group(); wg.position.z = s * .01; f.add(wg); const w = sph(wm, -.012, .004, s * .04, .045, .006, .026); w.rotation.y = s * .55; wg.add(w); wg.add(sph(sp, -.008, .009, s * .05, .012, .003, .012)); f.userData["w" + s] = wg; } }
    return { root: r }; }

  K3.onBuild(() => {
    rudi = K3.rudi; sloth = actor(makeSloth(), "Faultier"); set = actor(makeSet(), "Wald"); set.noCheck = true; set.noBlob = true;
    pole = actor(makePole(), "Ast"); pole.noCheck = true; pole.noBlob = true;
    moths = actor(makeMoths(), "Motten"); moths.noCheck = true; moths.noBlob = true;
    keyI = K3.key.intensity; hemiI = K3.hemi.intensity;
  });
  function reset() { sloth.root.rotation.set(0, 0, 0); sloth.noCheck = false; sloth.noBlob = true; rudi.root.visible = false; rudi.noCheck = false;
    set.jag.visible = false; set.potty.visible = false; moths.root.visible = false; K3.key.intensity = keyI; K3.hemi.intensity = hemiI; }
  function jungle() { begin("yard"); reset(); K3.yard.children.forEach((c, i) => { if (i > 0) c.visible = false; }); place(set, 0, 0, 0);
    K3.scene.background = new T.Color(0xa6dcc4).convertSRGBToLinear(); K3.scene.fog = new T.Fog(0xc4ead6, 12, 36); }
  function studio() { begin("studio"); reset(); K3.studio.children.forEach((c) => { if (c.material && c.material.emissive && c.scale.x < .1) c.visible = false; }); }
  // Faultier am Stamm: Bauch zum Stamm (+x), Kopf dreht über die Schulter zur Kamera
  function onTrunk(y, t, o) { sloth.root.visible = true; sloth.root.position.set(TRX - .47, y, TRZ); sloth.root.rotation.set(0, 0, 0); poseSloth(sloth, t, o); sloth.noCheck = true; }
  function headPos() { sloth.head.updateMatrixWorld(true); return sloth.head.getWorldPosition(V(0, 0, 0)); }
  const slothBox = (y) => FR(TRX - .78, y + .15, TRZ - .3, TRX + .05, y + 1.22, TRZ + .3);
  const RX = -1.75, RZ = -.3; // Rudi am Fuß des Baums
  const rudiUp = (x, z) => FR(x - .3, .9, z - .3, x + .3, 2.35, z + .3);
  function mothsAt(t, cx, cy, cz, spread, sc, n) { moths.root.visible = true; moths.root.position.set(0, 0, 0); moths.root.scale.setScalar(1);
    moths.root.children.forEach((f, i) => { f.visible = i < (n ?? 6); const a = t * 1.1 + i * 2.094; f.position.set(cx + Math.cos(a) * spread, cy + Math.sin(a * 1.4) * spread * .5 + (i % 3) * spread * .3, cz + Math.sin(a) * spread * .7);
      f.rotation.y = -a; f.scale.setScalar(sc); const fl = .25 + Math.sin(t * 9 + i) * .25; f.userData["w-1"].rotation.x = fl; f.userData["w1"].rotation.x = -fl; }); }

  // ---------- 2D-Overlays ----------
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = `900 ${s.length > 16 ? 44 : 52}px "Montserrat"`; const w = g.measureText(s).width + 70, h = 110; x = clamp(x, w / 2 + 30, W - 200 - w / 2); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8;
    if (k > .85) { g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); if (k > .85) { g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10); }
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  function scoreboard(x, y, a, sec) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 640, h = 170; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 26); g.fill();
    g.fillStyle = "#1d2250"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26); g.fill(); g.strokeStyle = "#ffd23f"; g.lineWidth = 6; g.stroke();
    const on = Math.sin(KZ.t * 8) > -.3; g.fillStyle = "#e5484d"; g.beginPath(); g.roundRect(-w / 2 + 20, -h / 2 + 18, 150, 56, 16); g.fill();
    g.fillStyle = "#ffffff"; g.font = '900 34px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText((on ? "● " : "  ") + "LIVE", -w / 2 + 95, -h / 2 + 48);
    g.fillStyle = "#ffffff"; g.font = '900 40px "Montserrat"'; g.textAlign = "left"; g.fillText("JUNGLE CUP", -w / 2 + 190, -h / 2 + 48);
    g.fillStyle = "#ffd23f"; g.font = '900 32px "Montserrat"'; g.textAlign = "center"; g.fillText("TOUR BUS LEAVES", -70, 40);
    g.fillStyle = "#ff5a5f"; g.font = '900 50px "Montserrat"'; g.fillText(`1:${String(sec).padStart(2, "0")}`, 200, 40); g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .9; if (k <= 0) return; const w = 760, h = 330; x = clamp(x, w * .9 / 2 + 24, W - 190 - w * .9 / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 60px "Montserrat"'; g.fillText(QUIZ[1], -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText(QUIZ[1]).width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 60px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText(QUIZ[0], -w / 2 + 40, h / 4 + 30); g.restore(); }
  // Kreislauf-Karte: Motte -> Kot -> Algen -> Snack
  function cycleCard(x, y, a, k) { if (a <= 0) return; const q = easeBack(clamp(a, 0, 1)), w = 700, h = 230; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(q, q);
    g.fillStyle = "rgba(10,14,40,.88)"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 30); g.fill();
    const items = [["🦋", "MOTHS"], ["💩", "NUTRIENTS"], ["🌱", "ALGAE"], ["😋", "SNACK"]]; g.textAlign = "center"; g.textBaseline = "middle";
    items.forEach(([ic, lab], i) => { const vis = clamp(k * 4 - i, 0, 1); if (vis <= 0) return; const xx = -w / 2 + 88 + i * 175; g.globalAlpha = vis;
      g.font = '64px "Noto Color Emoji", "Montserrat"'; g.fillText(ic, xx, -30); g.fillStyle = i === 3 ? "#ffd23f" : "#ffffff"; g.font = '900 27px "Montserrat"'; g.fillText(lab, xx, 58);
      if (i < 3 && clamp(k * 4 - i - .6, 0, 1) > 0) { g.fillStyle = "#7fd36a"; g.font = '900 44px "Montserrat"'; g.fillText("→", xx + 86, -30); } g.fillStyle = "#ffffff"; });
    g.restore(); }
  function compostCard(x, y, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 620, h = 110; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#36b37e"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 28); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#ffffff"; g.font = '900 44px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("= YOUR COMPOST 🌱", 0, 4); g.restore(); }

  // ---------- Shots ----------
  // 0 Hook + 7 Callback: Faultier groß am Stamm, dreht den Kopf zur Kamera
  function hookFrame(t, ph, calm) { jungle();
    if (!calm) { const sl = sm(clamp(ph * 3, 0, 1)); onTrunk(1.3 - sl * .25 - ph * .05, t, { climb: 1, wide: true, lid: 0, turn: -1.15, algae: .4 }); }
    else { onTrunk(.95 + ph * .12, t, { climb: .7, lid: .35, turn: -1.1, chew: true, algae: .8 });
      mothsAt(t, TRX - .4, 2.3, TRZ + .1, .05, 2.4, 1); moths.root.children[0].position.copy(headPos()).add(V(0, .2, 0)); }
    const hp = headPos();
    frameOn([FR(hp.x - .33, hp.y - .6, hp.z - .28, hp.x + .3, hp.y + .26, hp.z + .3)], { az: calm ? .3 : lerp(.16, .3, sm(clamp(ph * 2, 0, 1))), el: .1, fill: calm ? lerp(.82, .86, ph) : lerp(.74, .9, sm(clamp(ph * 2.5, 0, 1))), dy: -.05, t });
    draw(); }
  KZ.shot("sHook", (lt, d, t) => { hookFrame(t, lt / d, false); stamp("RISKY!", W * .42, H * .645, (lt + .14) / .2, "#e5484d", -.07); });
  // 1 Sportkommentar: Rudi hängt das Töpfchen auf, Anzeigetafel mit Bus-Uhr
  KZ.shot("sPotty", (lt, d, t) => { const ph = lt / d, k = sm(ph); jungle(); set.potty.visible = true;
    set.potty.rotation.z = Math.sin(t * 3) * .12 * (1 - k * .5);
    onTrunk(1.0, t, { climb: .4, lid: .1, turn: -1.3, lookAt: set.potty.getWorldPosition(V(0, 0, 0)).add(V(0, -.1, 0)) });
    place(rudi, RX, RZ, -.15); poseRudi(rudi, t, { arms: [.3, 1.5 + Math.sin(t * 6) * .12], spread: .15, mouth: "smile", nod: -.18, lean: -.05 }); rudi.noCheck = true;
    frameOn([slothBox(1.0), rudiUp(RX, RZ), FR(TRX - 1.18, 1.2, TRZ + .2, TRX - .78, 1.6, TRZ + .55)], { az: lerp(.42, .32, k), el: .1, fill: lerp(.92, .98, k), dy: -.05, t }); draw();
    scoreboard(W * .42, H * .135, clamp((lt - .02) / .3, 0, 1), lt < d * .55 ? 59 : 58);
    stamp("GOAL?!", W * .42, H * .62, (lt - d * .6) / .25, "#ff8a2a", -.06); });
  // 2 Dialog: Rudi "SAVES THE TRIP!", Faultier "NOPE." und klettert am Töpfchen vorbei nach unten
  KZ.shot("sNope", (lt, d, t) => { const ph = lt / d; jungle(); set.potty.visible = true; set.potty.rotation.z = Math.sin(t * 3) * .06;
    if (ph < .45) { const k = ph / .45; onTrunk(1.0 - k * .05, t, { climb: .5, lid: .2, turn: -1.25, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) });
      place(rudi, RX, RZ, -.15); poseRudi(rudi, t, { arms: [.3, 1.2 + Math.sin(t * 5) * .1], spread: .15, mouth: "o", nod: -.2 }); rudi.noCheck = true;
      frameOn([slothBox(.95), rudiUp(RX, RZ)], { az: lerp(.3, .24, k), el: .1, fill: lerp(.95, 1.0, k), dy: -.05, t }); draw();
      rudi.head.updateMatrixWorld(true); const [hx, hy] = scr(rudi.head.localToWorld(V(.1, .25, 0)));
      bubble(W * .42, H * .17, "SAVES THE TRIP!", clamp((lt - .05) / .3, 0, 1), hx, hy - 30, "#1d2250"); }
    else { const k = (ph - .45) / .55; set.potty.visible = false; onTrunk(.9 - k * .1, t, { climb: 1, lid: .45, turn: -1.05, lookAt: K3.camera.position });
      const hp = headPos(); frameOn([FR(hp.x - .3, hp.y - .5, hp.z - .28, hp.x + .28, hp.y + .26, hp.z + .3)], { az: lerp(.42, .48, k), el: .12, fill: lerp(.8, .86, k), dy: .02, t }); draw();
      const [hx, hy] = scr(sloth.head.localToWorld(V(.15, .12, .1))); bubble(W * .42, H * .18, "NOPE.", clamp((k * d * .55 - .02) / .3, 0, 1), hx, hy - 40, "#e5484d");
      stamp("STINKY?", W * .42, H * .62, (k * d * .55 - .5) / .3, "#9d4edd", -.06); } });
  // 3 Rate-Frage: Studio, Faultier groß am Ast
  function bigSloth(t, k, o, f) { const sc = 2.2; pole.root.visible = true; pole.root.position.set(0, -.05, 0); pole.root.scale.set(sc * .9, sc * .9, sc * .9);
    sloth.root.visible = true; sloth.root.position.set(-.47 * sc, .05, 0); sloth.root.rotation.set(0, 0, 0);
    poseSloth(sloth, t, Object.assign({ sc, lookAt: K3.camera.position, turn: -1.1 }, o || {})); sloth.noCheck = true;
    f = f || {}; const hp = headPos();
    frameOn([FR(hp.x - .75, hp.y - 1.4, hp.z - .6, hp.x + .7, hp.y + .55, hp.z + .65)], { az: lerp(.35, .25, k), el: .12, fill: f.fill || lerp(.8, .86, k), dy: f.dy ?? -.2, t }); draw(); }
  KZ.shot("sQuiz", (lt, d, t) => { studio(); const ph = lt / d; bigSloth(t, sm(ph), { wide: true, lid: 0, algae: .4, climb: .3 }, { dy: -.45, fill: .72 });
    txt("WHY GO DOWN?", W * .42, H * .16, 66, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .52, QUIZ, clamp((lt - .2) / .7, 0, 1), {}); });
  // 4 Fakt: einmal pro Woche ganz nach unten, Jaguar-Augen im Busch
  KZ.shot("sWeek", (lt, d, t) => { const ph = lt / d, k = sm(ph); jungle(); set.jag.visible = ph > .35;
    set.jag.scale.set(1, ph > .35 && Math.sin(t * 1.8) > .97 ? .2 : 1, 1);
    onTrunk(lerp(.3, .08, k), t, { climb: .8, wide: ph > .4, lid: ph > .4 ? 0 : .3, turn: -1.25, lookAt: set.jag.getWorldPosition(V(0, 0, 0)) });
    frameOn([slothBox(.08), FR(-1.4, .35, -.7, -1.0, .75, -.55)], { az: lerp(.35, .28, k), el: lerp(.16, .1, k), fill: lerp(1.02, 1.08, k), dy: .1, t }); draw();
    infoCard(W * .42, H * .2, 520, 190, clamp(lt / .35, 0, 1), "TRIPS DOWN", "#ff8a2a", ["1× A WEEK"], 64);
    });
  // 5 Rehook + stärkster Fakt: Kothaufen, Motten legen Eier, fliegen ins Fell
  KZ.shot("sMoths", (lt, d, t) => { const ph = lt / d, k = sm(ph); jungle();
    onTrunk(.06, t, { climb: .2, lid: .25, turn: -1.35, lookAt: set.poop.getWorldPosition(V(0, 0, 0)) });
    const pp = set.poop.getWorldPosition(V(0, 0, 0)); mothsAt(t, pp.x, pp.y + .22 + k * .1, pp.z + .1, .22, 2.6, 3);
    frameOn([FR(pp.x - .3, 0, pp.z - .25, pp.x + .3, .6, pp.z + .3), FR(TRX - .7, .3, TRZ - .1, TRX - .25, 1.25, TRZ + .2)], { az: lerp(.2, .1, k), el: lerp(.2, .14, k), fill: lerp(.92, .98, k), dy: -.05, t }); draw();
    if (ph < .35) txt("WORTH IT?", W * .42, H * .17, 70, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) });
    else stamp("MOTH NURSERY", W * .42, H * .18, (ph - .35) * d / .3, "#9d4edd", -.06); });
  // 6 Auflösung: Karte EXPECTED/ACTUALLY, dann Algen wachsen, Kreislauf-Karte, Faultier kaut
  KZ.shot("sReveal", (lt, d, t) => { const ph = lt / d; studio();
    if (ph < .42) { const k = ph / .42; bigSloth(t, k, { wide: true, algae: .45 }, { dy: .1, fill: .7 });
      fintCard(W * .42, H * .19, clamp(lt / .5, 0, 1));
      quizTiles(W * .42, H * .52, QUIZ, 1, { reveal: clamp((lt - .3) / .3, 0, 1), correct: 0 }); }
    else { const k = (ph - .42) / .58; bigSloth(t, k, { lid: .3, chew: k > .45, algae: lerp(.45, 1, sm(clamp(k * 1.6, 0, 1))), turn: -1.0 }, { dy: .15, fill: .74 });
      mothsAt(t, sloth.root.position.x - .1, 2.6, .5, .35, 2.4, 3);
      cycleCard(W * .42, H * .19, clamp((k * d * .58 - .02) / .3, 0, 1), clamp(k * 1.5, 0, 1));
      stamp("FUR SALAD", W * .42, H * .34, (k - .55) * d * .58 / .3, "#36b37e", -.06); } });
  KZ.shot("sLoop", (lt, d, t) => { const ph = lt / d; hookFrame(t, ph, true);
    compostCard(W * .42, H * .14, clamp(lt / .3, 0, 1));
    stamp("SNACK TIME", W * .42, H * .645, (lt - d * .45) / .3, "#36b37e", -.06); });
})();
