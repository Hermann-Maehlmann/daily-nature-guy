// 3D-Szene "Why Your Hens Stop Laying In Winter" (10.12.2026), nur Englisch.
// Henne "Hilda" (Haushuhn, braune Legehenne): rundlicher Körper, aufgestellter Schwanzfächer, kleiner Kopf mit rotem Kamm (gezackt) und zwei Kehllappen,
// kurzer gelber Schnabel, Augen seitlich, Flügel anliegend, gelbe Beine mit 3 Zehen nach vorn + 1 nach hinten.
// Garten im Winter: roter Hühnerstall mit Fenster, Nestkiste mit Stroh auf einer Kiste davor, Schnee.
// Quellen: Cornell Cooperative Extension (14–16 h Licht, Legen sinkt mit kurzen Tagen), Virginia Tech Extension (Zusatzlicht morgens per Zeitschaltuhr),
// Vögel haben Photorezeptoren tief im Gehirn (Hypothalamus), Licht dringt durch den Schädel.
(function () {
  const { g, W, H, clamp, lerp, sm, easeBack } = window.KZ;
  if (!window.K3) { const x = new XMLHttpRequest(); x.open("GET", "http://lab.local/kit3d.js", false); x.send(); (0, eval)(x.responseText); } // 3D-Baukasten
  const { T, PI, M, mesh, sph, limb, canvasTex, BOX, txt, stamp, quizTiles, poseRudi, draw, begin, place, actor, frameOn } = window.K3;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const QUIZ = ["The cold", "Too little light"];
  let hen, rudi, coop, nest, snowG, lamp, lampM, lampL, egg, blanketHand, keyI, hemiI;
  const FR = (x0, y0, z0, x1, y1, z1) => { const m = new T.Mesh(BOX); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0); return { root: m }; };
  function scr(v) { const p = v.clone().project(K3.camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
  const plaid = () => { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c8323a"; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(20,40,90,.55)"; for (let i = 0; i < 4; i++) { c.fillRect(i * 64 + 18, 0, 22, h); c.fillRect(0, i * 64 + 18, w, 22); }
    c.fillStyle = "rgba(255,230,160,.7)"; for (let i = 0; i < 4; i++) { c.fillRect(i * 64 + 50, 0, 5, h); c.fillRect(0, i * 64 + 50, w, 5); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2); return t; };
  let PLAID;

  // ---------- Henne ----------
  function makeHen() {
    const fM = M(0xb5582a, { roughness: .85 }), dM = M(0x7a3418, { roughness: .85 }), lM = M(0xd98a4a, { roughness: .85 });
    const red = M(0xe0302a, { roughness: .55 }), yel = M(0xf2b431, { roughness: .5 }), leg = M(0xf0c04a, { roughness: .6 });
    const root = new T.Group(), body = new T.Group(); root.add(body);
    body.add(sph(fM, 0, .3, 0, .27, .23, .2)); // Rumpf
    body.add(sph(lM, .14, .3, 0, .15, .17, .17)); // Brust heller
    body.add(sph(fM, -.12, .36, 0, .16, .15, .16)); // Bürzel
    // Schwanzfächer nach oben/hinten
    const tail = new T.Group(); tail.position.set(-.2, .42, 0); body.add(tail);
    for (let i = 0; i < 5; i++) { const f = sph(i % 2 ? dM : M(0x4a2414, { roughness: .6 }), 0, .12, 0, .045, .15, .028); const p = new T.Group(); p.rotation.set((i - 2) * .22, 0, .55 + Math.abs(i - 2) * .08); p.add(f); tail.add(p); }
    // Flügel (Gelenk oben an der Schulter, klappen nach außen)
    const wings = []; for (const s of [-1, 1]) { const w = new T.Group(); w.position.set(.02, .42, s * .17); body.add(w);
      const wf = sph(dM, -.04, -.1, 0, .19, .11, .035); w.add(wf); for (let k = 0; k < 3; k++) w.add(sph(M(0x5c2812, { roughness: .8 }), -.16 - k * .03, -.13 + k * .03, 0, .07, .03, .03)); w.userData.s = s; wings.push(w); }
    // Hals + Kopf
    const neck = sph(fM, .2, .46, 0, .09, .13, .09); body.add(neck);
    const head = new T.Group(); head.position.set(.24, .6, 0); body.add(head);
    head.add(sph(lM, 0, 0, 0, .1, .1, .09));
    const comb = new T.Group(); head.add(comb); for (let i = 0; i < 4; i++) comb.add(sph(red, .05 - i * .04, .1 + Math.sin(i * 1.2) * .01, 0, .032, .05 - i * .004, .018)); // gezackter Kamm
    for (const s of [-1, 1]) head.add(sph(red, .07, -.1, s * .02, .025, .045, .018)); // Kehllappen
    head.add(sph(red, .05, -.01, 0, .05, .045, .07)); // rotes Gesicht
    // Schnabel: Ober- und Unterschnabel (Unterschnabel klappt zum Sprechen)
    const bUp = mesh(new T.ConeGeometry(.035, .09, 14), yel, .13, .0, 0); bUp.rotation.z = -PI / 2; head.add(bUp);
    const jaw = new T.Group(); jaw.position.set(.08, -.02, 0); head.add(jaw); const bLo = mesh(new T.ConeGeometry(.024, .06, 12), yel, .04, 0, 0); bLo.rotation.z = -PI / 2; jaw.add(bLo);
    // Augen seitlich, leicht nach vorn
    const eyes = []; for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(.045, .03, s * .075); e.rotation.y = -s * .9; head.add(e);
      const ey = K3.eye(.03, { pupil: M(0x15100c, { roughness: .1 }), white: M(0xf7c24a, { roughness: .15 }) }); e.add(ey); e.userData.ey = ey; eyes.push(e); }
    // Beine
    const legs = []; for (const s of [-1, 1]) { const lg = limb(.022, .16, leg); lg.position.set(.02, .12, s * .07); body.add(lg);
      for (let k = 0; k < 3; k++) { const toe = sph(leg, .05, -.16, (k - 1) * .025, .05, .012, .012); toe.rotation.y = (k - 1) * .45; lg.add(toe); } lg.add(sph(leg, -.03, -.16, 0, .03, .01, .01)); legs.push(lg); }
    // Pullover-loser Look; Schneeflocken-Puderung als "fluff"
    return { root, body, head, jaw, wings, tail, eyes, legs, comb };
  }
  // o: {flap, mouth, headUp, lookAt, sc, puff, lid, sit, hop}
  function poseHen(Hn, t, o) {
    o = o || {}; const fl = o.flap || 0;
    Hn.wings.forEach((w) => { const s = w.userData.s; w.rotation.x = -s * fl * (.9 + Math.abs(Math.sin(t * 16)) * .8); w.rotation.z = fl * .35; w.scale.setScalar(1 + fl * .35); });
    Hn.jaw.rotation.z = -(o.mouth || 0) * .9;
    Hn.head.rotation.set(Math.sin(t * 2.1) * .05, Math.sin(t * 1.3) * .12, (o.headUp || 0) + Math.sin(t * 3.1) * .04);
    Hn.head.position.x = .24 + Math.max(0, Math.sin(t * 2.6)) * .015;
    const pf = o.puff || 0; Hn.body.scale.set(1 + pf * .18, 1 + pf * .14 + Math.sin(t * 2.4) * .015, 1 + pf * .2);
    Hn.body.position.y = (o.hop ? Math.abs(Math.sin(t * 8)) * .06 * o.hop : 0) - (o.sit ? .1 : 0);
    Hn.legs.forEach((l) => l.visible = !o.sit);
    const lid = o.lid ?? (Math.sin(t * 1.6 + 1) > .985 ? .85 : 0);
    Hn.eyes.forEach((e) => e.scale.set(1, Math.max(.12, 1 - lid) * (o.wide ? 1.15 : 1), 1));
    Hn.root.scale.setScalar(o.sc || 1);
    if (K3.aimEyes) { Hn.root.updateMatrixWorld(true); K3.aimEyes(Hn.eyes.map((e) => e.userData.ey), o.lookAt || K3.camera.position, .5); }
  }

  // ---------- Stall + Nestkiste + Schnee ----------
  const CX = 0, CZ = -1.5, CW = 1.9, CH = 1.7, CD = 1.0, NY = .5, NZ = -.62;
  function makeCoop() { const root = new T.Group(); const wall = M(0xc0442f, { roughness: .8 }), trim = M(0xfff8ee, { roughness: .6 });
    root.add(mesh(BOX, wall, CX, CH / 2, CZ, CW, CH, CD));
    for (const s of [-1, 1]) { const r = mesh(BOX, M(0x4a3a36, { roughness: .7 }), CX + s * CW * .27, CH + .22, CZ, CW * .62, .07, CD + .3); r.rotation.z = -s * .45; root.add(r); } // Dach
    root.add(mesh(BOX, M(0xffffff, { roughness: .9 }), CX, CH + .47, CZ, .5, .06, CD + .3)); // Schnee auf dem First
    for (const s of [-1, 1]) { const sn = mesh(BOX, M(0xffffff, { roughness: .9 }), CX + s * CW * .27, CH + .26, CZ, CW * .56, .05, CD + .2); sn.rotation.z = -s * .45; root.add(sn); }
    // Fenster (hell) + Rahmen
    const sky = canvasTex(64, 64, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#bfe3ff"); gr.addColorStop(1, "#fff4cf"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    const win = new T.Mesh(new T.PlaneGeometry(.55, .45), new T.MeshBasicMaterial({ map: sky })); win.position.set(CX + .45, 1.25, CZ + CD / 2 + .011); root.add(win);
    root.add(mesh(BOX, trim, CX + .45, 1.25, CZ + CD / 2 + .02, .04, .47, .02)); root.add(mesh(BOX, trim, CX + .45, 1.25, CZ + CD / 2 + .02, .57, .04, .02));
    root.add(mesh(BOX, trim, CX + .45, 1.25, CZ + CD / 2 + .01, .63, .53, .01));
    // Hühnerklappe + Rampe
    root.add(mesh(BOX, M(0x2a1a14, { roughness: .9 }), CX - .5, .45, CZ + CD / 2 + .01, .32, .36, .02));
    const ramp = mesh(BOX, M(0x9a6a44, { roughness: .9 }), CX - .5, .14, CZ + CD / 2 + .3, .3, .03, .7); ramp.rotation.x = .55; root.add(ramp);
    // Decken (Rudis Fehler): Vorhang vor Fenster und Front + Decke aufs Dach
    const bl = new T.MeshStandardMaterial({ map: PLAID, roughness: .95 });
    const curtain = mesh(BOX, bl, CX, CH / 2, CZ + CD / 2 + .05, CW + .08, CH, .04); root.add(curtain);
    const roofB = []; for (const s of [-1, 1]) { const r = mesh(BOX, bl, CX + s * CW * .27, CH + .3, CZ, CW * .6, .05, CD + .36); r.rotation.z = -s * .45; root.add(r); roofB.push(r); }
    // Nestkiste auf Holzkiste vor dem Stall
    const wood = M(0xa8743f, { roughness: .9 }), dark = M(0x7d5230, { roughness: .9 });
    root.add(mesh(BOX, dark, CX, NY / 2, NZ, .8, NY, .62));
    root.add(mesh(BOX, wood, CX, NY + .02, NZ, .78, .04, .6)); // Boden
    root.add(mesh(BOX, wood, CX, NY + .1, NZ - .29, .78, .2, .04)); root.add(mesh(BOX, wood, CX, NY + .07, NZ + .29, .78, .13, .04));
    for (const s of [-1, 1]) root.add(mesh(BOX, wood, CX + s * .38, NY + .1, NZ, .04, .2, .6));
    const st = M(0xf0cf6a, { roughness: 1 }), st2 = M(0xd9b24a, { roughness: 1 });
    root.add(sph(st, CX, NY + .08, NZ, .34, .06, .26));
    for (let i = 0; i < 16; i++) { const s = mesh(new T.CylinderGeometry(.006, .006, .22, 5), i % 2 ? st : st2, CX + Math.cos(i * 2.3) * .3, NY + .14, NZ + Math.sin(i * 1.7) * .22); s.rotation.set(Math.sin(i) * 1.2, i, PI / 2 + Math.cos(i) * .4); s.castShadow = false; root.add(s); }
    return { root, curtain, roofB };
  }
  function makeSnow() { const r = new T.Group(); r.visible = false; K3.scene.add(r); const sm2 = M(0xffffff, { roughness: .95 });
    for (let i = 0; i < 18; i++) { const a = i * 2.1, d = 1.6 + (i % 5) * .9; const x = Math.cos(a) * d, z = Math.sin(a) * d - 1.2; if (Math.abs(x) < 1.3 && z > -2.2 && z < .8) continue;
      const s = sph(sm2, x, .01, z, .5 + (i % 3) * .25, .04, .35 + (i % 2) * .2); s.castShadow = false; r.add(s); }
    return r; }
  function makeLamp() { const root = new T.Group(); const sh = mesh(new T.SphereGeometry(.18, 28, 12, 0, 2 * PI, 0, PI / 2), M(0x2e3138, { metalness: .5, roughness: .4 }), 0, 0, 0, 1, .8, 1); sh.material.side = T.DoubleSide; root.add(sh);
    root.add(mesh(new T.CylinderGeometry(.012, .012, .6, 8), M(0x2e3138), 0, .3, 0));
    lampM = new T.MeshStandardMaterial({ color: 0xfff2c0, emissive: new T.Color(0xffe08a), emissiveIntensity: 2, roughness: .3 }); const b = new T.Mesh(new T.SphereGeometry(.07, 20, 12), lampM); b.position.y = -.03; root.add(b);
    lampL = new T.PointLight(0xffd27a, 2.0, 4, 2); lampL.position.set(0, -.15, 0); root.add(lampL);
    // Zeitschaltuhr am Kabel
    const tm = new T.Group(); tm.position.set(.0, .62, 0); root.add(tm); tm.add(mesh(new T.CylinderGeometry(.09, .09, .05, 24), M(0xffffff, { roughness: .5 }), 0, 0, 0));
    return { root }; }

  K3.onBuild(() => {
    PLAID = plaid(); rudi = K3.rudi; hen = actor(makeHen(), "Hilda"); coop = actor(makeCoop(), "Stall"); coop.noCheck = true; coop.noBlob = true;
    lamp = actor(makeLamp(), "Lampe"); lamp.noCheck = true; lamp.noBlob = true;
    egg = actor({ root: sph(M(0xf6e3c8, { roughness: .45 }), 0, 0, 0, .085, .11, .085) }, "Ei"); egg.noCheck = true; egg.noBlob = true;
    blanketHand = new T.Mesh(BOX, new T.MeshStandardMaterial({ map: PLAID, roughness: .95 })); blanketHand.scale.set(.5, .6, .05); blanketHand.visible = false; K3.scene.add(blanketHand);
    snowG = makeSnow(); keyI = K3.key.intensity; hemiI = K3.hemi.intensity;
  });
  function reset() { hen.root.rotation.set(0, 0, 0); hen.root.position.set(0, 0, 0); hen.noCheck = false; hen.noBlob = false; rudi.root.visible = false; rudi.noCheck = false;
    blanketHand.visible = false; egg.root.visible = false; lamp.root.visible = false; K3.key.intensity = keyI; K3.hemi.intensity = hemiI; snowG.visible = false; }
  function wrap(k) { coop.curtain.visible = k > .02; const h = CH * clamp(k, .02, 1); coop.curtain.scale.y = h; coop.curtain.position.y = CH - h / 2;
    coop.roofB.forEach((r) => r.visible = k > .35); }
  function yard(wk) { begin("yard"); reset(); place(coop, 0, 0, 0); wrap(wk || 0); snowG.visible = true;
    K3.scene.background = new T.Color(0xc9dcef).convertSRGBToLinear(); K3.scene.fog = new T.Fog(0xdbe8f5, 12, 36); K3.hemi.intensity = hemiI * 1.05; }
  function studio() { begin("studio"); reset(); K3.studio.children.forEach((c) => { if (c.material && c.material.emissive && c.scale.x < .1) c.visible = false; }); }
  function inNest(t, o, ry) { hen.root.visible = true; hen.root.position.set(CX + .02, NY + .02, NZ); hen.root.rotation.set(0, ry ?? -1.0, 0); poseHen(hen, t, Object.assign({ sc: 1.25, sit: true }, o)); hen.noBlob = true; hen.noCheck = true; }
  const nestFR = () => FR(CX - .45, NY - .05, NZ - .35, CX + .45, NY + 1.0, NZ + .35);
  const rudiUp = (x, z) => FR(x - .3, .9, z - .3, x + .3, 2.35, z + .3);
  function headScr() { hen.head.updateMatrixWorld(true); return scr(hen.head.localToWorld(V(.02, .02, 0))); }

  // ---------- 2D-Overlays ----------
  function snow(a, n) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${.85 * a})`; n = n || 60;
    for (let i = 0; i < n; i++) { const sp = 90 + (i % 7) * 25, x = ((i * 197) % W + Math.sin(KZ.t * 1.3 + i) * 30 + W) % W, y = ((i * 311) % H + KZ.t * sp) % H, r = 4 + (i % 4) * 2.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
  function tint(col, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }
  function bubble(x, y, s, a, tx, ty, col) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a * 3, 0, 1);
    g.font = '900 54px "Montserrat"'; const w = g.measureText(s).width + 70, h = 110; x = clamp(x, w / 2 + 30, W - 200 - w / 2); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8;
    if (k > .85) { g.beginPath(); g.moveTo(-30, h / 2 - 6); g.lineTo((tx - x) / k, (ty - y) / k); g.lineTo(30, h / 2 - 6); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 40); g.fill(); g.stroke(); if (k > .85) { g.fillStyle = "#ffffff"; g.fillRect(-26, h / 2 - 12, 52, 10); }
    g.fillStyle = col || "#1d2250"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 0, 4); g.restore(); }
  // Backshow-Banner + Eierkarton-Zähler
  function bakeBanner(x, y, a) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 640, h = 150; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k); g.rotate(-.03);
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 30); g.fill();
    g.fillStyle = "#ff7aa8"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 30); g.fill(); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.setLineDash([18, 12]); g.beginPath(); g.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 22); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#ffffff"; g.font = '900 34px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🎂 XMAS BAKE-OFF", 0, -26);
    g.font = '900 50px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("FRIDAY!", 0, 30); g.restore(); }
  function carton(x, y, n, a, shake) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)), w = 470, h = 170; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x + (shake ? Math.sin(KZ.t * 40) * 6 : 0), y); g.scale(k, k);
    g.fillStyle = "#c9a77a"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 22); g.fill(); g.strokeStyle = "#8a6a44"; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 12; i++) { const cx = -w / 2 + 50 + (i % 6) * 74, cy = -h / 2 + 50 + Math.floor(i / 6) * 70; g.fillStyle = "#a8865a"; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.fill();
      if (i < n) { g.fillStyle = "#f6e6cc"; g.beginPath(); g.ellipse(cx, cy - 4, 22, 28, 0, 0, 7); g.fill(); } }
    g.fillStyle = "#e5484d"; g.font = '900 52px "Montserrat"'; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeText(`${n}/12`, 0, -h / 2 - 38); g.fillText(`${n}/12`, 0, -h / 2 - 38); g.restore(); }
  function thermo(x, y, a, lvl) { if (a <= 0) return; const k = easeBack(clamp(a, 0, 1)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "#ffffff"; g.strokeStyle = "#1d2250"; g.lineWidth = 8; g.beginPath(); g.roundRect(-34, -170, 68, 260, 34); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 120, 56, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3aa0ff"; g.beginPath(); g.arc(0, 120, 42, 0, 7); g.fill(); const hh = 210 * lvl; g.fillRect(-16, 90 - hh, 32, hh + 10);
    g.font = '900 56px "Montserrat"'; g.textAlign = "left"; g.textBaseline = "middle"; g.strokeStyle = "#1d2250"; g.lineWidth = 10; g.strokeText("-10°C OK", 70, 90 - hh); g.fillStyle = "#ffffff"; g.fillText("-10°C OK", 70, 90 - hh); g.restore(); }
  function lightBars(x, y, a, k) { if (a <= 0) return; const q = easeBack(clamp(a, 0, 1)) * 1.05, w = 640; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(q, q);
    g.fillStyle = "rgba(10,14,40,.85)"; g.beginPath(); g.roundRect(-w / 2, -120, w, 240, 30); g.fill();
    const rows = [["NEEDS", 14, "#ffd23f"], ["DECEMBER", 8, "#8a9bd0"]]; g.textBaseline = "middle";
    rows.forEach(([lab, hrs, col], i) => { const yy = -55 + i * 110, bw = 330 * clamp(k * 1.4 - i * .3, 0, 1) * hrs / 14; g.fillStyle = "#ffffff"; g.font = '900 32px "Montserrat"'; g.textAlign = "left"; g.fillText(lab, -w / 2 + 24, yy);
      g.fillStyle = "rgba(255,255,255,.15)"; g.beginPath(); g.roundRect(-w / 2 + 270, yy - 24, 330, 48, 24); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2 + 270, yy - 24, Math.max(48, bw), 48, 24); g.fill();
      g.fillStyle = "#1d2250"; g.font = '900 32px "Montserrat"'; g.textAlign = "left"; if (bw > 100) g.fillText(hrs + " h", -w / 2 + 288, yy + 2); });
    g.restore(); }
  function beams(x, y, a, col) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 5; i++) { const xx = x + (i - 2) * 150, q = (KZ.t * 1.5 + i * .2) % 1; const gr = g.createLinearGradient(xx, y - 600, x, y); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${.35 * a})`);
      g.strokeStyle = gr; g.lineWidth = 30; g.beginPath(); g.moveTo(xx, y - 600); g.lineTo(x, y); g.stroke();
      g.fillStyle = `rgba(${col},${.8 * a * (1 - q)})`; g.beginPath(); g.arc(lerp(xx, x, q), lerp(y - 600, y, q), 12, 0, 7); g.fill(); }
    g.restore(); }
  function ring(x, y, r, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(a, 0, 1); g.strokeStyle = "#ffd23f"; g.lineWidth = 10; g.setLineDash([22, 14]); g.lineDashOffset = -KZ.t * 60;
    g.beginPath(); g.arc(x, y, r * (1 + Math.sin(KZ.t * 6) * .05), 0, 7); g.stroke(); g.restore(); }
  function glow(x, y, r, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "lighter"; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,230,150,${.9 * a})`); gr.addColorStop(1, "rgba(255,230,150,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
  function fintCard(x, y, p) { const k = easeBack(clamp(p, 0, 1)) * .9; if (k <= 0) return; const w = 760, h = 330; x = clamp(x, w * .9 / 2 + 24, W - 190 - w * .9 / 2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(k, k);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 36); g.fill();
    g.fillStyle = "#f7f4ec"; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '900 38px "Montserrat"'; g.fillStyle = "#8a8fa8"; g.fillText("EXPECTED", -w / 2 + 40, -h / 4 - 22);
    g.font = '900 60px "Montserrat"'; g.fillText("The cold", -w / 2 + 40, -h / 4 + 30);
    const sw = g.measureText("The cold").width, q = clamp(p * 2 - .6, 0, 1); g.strokeStyle = "#e5484d"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-w / 2 + 30, -h / 4 + 30); g.lineTo(-w / 2 + 30 + (sw + 20) * q, -h / 4 + 26); g.stroke();
    g.font = '900 38px "Montserrat"'; g.fillStyle = "#36b37e"; g.fillText("ACTUALLY", -w / 2 + 40, h / 4 - 26);
    g.font = '900 60px "Montserrat"'; g.fillStyle = "#1d2250"; g.fillText("Too little light", -w / 2 + 40, h / 4 + 30); g.restore(); }

  // ---------- Shots ----------
  // 0 Hook + 7 Callback: Hilda groß in der Nestkiste vor dem Stall
  function hookFrame(t, ph, calm) {
    if (!calm) { yard(0); inNest(t, { flap: 1, mouth: .7 + Math.max(0, Math.sin(t * 14)) * .3, headUp: .25, wide: true, lid: 0, sit: false, hop: 1, lookAt: K3.camera.position }, -.7); hen.root.position.y += .08; }
    else { yard(0); place(lamp, CX + .05, NZ + .05, 0); lamp.root.position.y = NY + 1.0; lampM.emissiveIntensity = 2; lampL.intensity = 2.2;
      inNest(t, { lid: .45, headUp: -.05, lookAt: K3.camera.position }, -1.05);
      const q = clamp((ph - .08) * 2.5, 0, 1); egg.root.visible = q > 0; egg.root.position.set(CX + .14 + q * .14, NY + .22, NZ + .04 + q * .08); egg.root.rotation.x = q * 1.2; }
    hen.head.updateMatrixWorld(true); const hp = hen.head.getWorldPosition(V(0, 0, 0));
    frameOn([calm ? FR(hp.x - .42, NY + .05, hp.z - .4, hp.x + .38, hp.y + .2, hp.z + .4) : FR(hp.x - .36, hp.y - .5, hp.z - .34, hp.x + .34, hp.y + .22, hp.z + .34)], { az: lerp(.55, .46, ph), el: .2, fill: calm ? lerp(.88, .95, sm(clamp(ph * 1.5, 0, 1))) : lerp(.8, .86, sm(clamp(ph * 1.5, 0, 1))), dy: calm ? .04 : -.06, t }); draw();
    if (calm) { const [lx, ly] = scr(lamp.root.position.clone()); glow(lx, ly + 30, 240, .8); } else snow(1); }
  KZ.shot("hHook", (lt, d, t) => { hookFrame(t, lt / d, false); stamp("0 EGGS", W * .42, H * .27, (lt + .14) / .2, "#e5484d", -.07); });
  // 1 Opener Backshow: Banner FRIDAY, Eierkarton 0/12, Rudi wirft Decken über den Stall
  KZ.shot("hBake", (lt, d, t) => { const ph = lt / d, k = sm(ph); yard(clamp((ph - .15) * 1.4, 0, 1));
    const rx = CX + 1.25, rz = -.3; place(rudi, rx, rz, -2.4); poseRudi(rudi, t, { arms: [.2 + Math.sin(t * 6) * .1, lerp(2.4, 1.7, clamp((ph - .1) * 2, 0, 1))], spread: .15, mouth: "smile", wide: true, nod: -.05 }); rudi.noCheck = true;
    rudi.root.updateMatrixWorld(true); blanketHand.visible = ph < .55; blanketHand.position.copy(rudi.arms[1].localToWorld(V(0, -.75, 0))); blanketHand.rotation.y = -2.4;
    inNest(t, { wide: true, headUp: .1, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) }, -.2);
    frameOn([FR(CX - CW / 2, 0, CZ, CX + CW / 2, CH + .5, NZ + .3), rudiUp(rx, rz)], { az: lerp(.42, .34, k), el: .16, fill: lerp(1.0, 1.06, k), dy: -.1, t }); draw();
    snow(.8, 40);
    bakeBanner(W * .42, H * .18, clamp((lt - .05) / .3, 0, 1));
    carton(W * .36, H * .63, 0, clamp((lt - .7) / .3, 0, 1), true); });
  // 2 Dialog: Rudi fragt, Hilda antwortet (Stall dunkel in Decken)
  KZ.shot("hTalk", (lt, d, t) => { const ph = lt / d; yard(1);
    const rx = CX + 1.2, rz = -.05; place(rudi, rx, rz, -2.0); rudi.noCheck = true;
    if (ph < .42) { const k = ph / .42; poseRudi(rudi, t, { arms: [.15, .45 + Math.sin(t * 5) * .1], spread: .1, mouth: "smile", nod: -.12 });
      inNest(t, { lid: .1, headUp: .05, lookAt: rudi.head.getWorldPosition(V(0, 0, 0)) }, -.35);
      frameOn([nestFR(), rudiUp(rx, rz)], { az: lerp(.36, .3, k), el: .14, fill: lerp(.88, .92, k), dy: -.05, t }); draw();
      rudi.head.updateMatrixWorld(true); const [hx, hy] = scr(rudi.head.localToWorld(V(.1, .2, 0)));
      bubble(W * .44, H * .2, "WARM NOW?", clamp((lt - .05) / .3, 0, 1), hx, hy - 40, "#1d2250"); }
    else { const k = (ph - .42) / .58; rudi.root.visible = false;
      inNest(t, { lid: .35, puff: .4, headUp: .12, mouth: Math.max(0, Math.sin(t * 13)) * .7, lookAt: K3.camera.position }, -.8);
      hen.head.updateMatrixWorld(true); const hp = hen.head.getWorldPosition(V(0, 0, 0));
      frameOn([FR(hp.x - .4, NY - .05, hp.z - .4, hp.x + .4, hp.y + .3, hp.z + .4)], { az: lerp(.62, .7, k), el: .14, fill: lerp(.8, .86, k), dy: .1, t }); draw();
      tint("#7d88b0", .35 * clamp(k * 3, 0, 1));
      const [hx, hy] = headScr(); bubble(W * .42, H * .2, "TOASTY. AND DARK.", clamp((k * d * .58 - .05) / .3, 0, 1), hx, hy - 50, "#e5484d");
    } });
  // 3 Rate-Frage: Studio, Hilda groß
  function bigHen(t, k, o, f) { hen.root.visible = true; hen.root.position.set(0, 0, 0); hen.root.rotation.y = -.95; poseHen(hen, t, Object.assign({ sc: 2.6, lookAt: K3.camera.position }, o || {}));
    f = f || {}; hen.head.updateMatrixWorld(true); const hp = hen.head.getWorldPosition(V(0, 0, 0));
    frameOn([FR(hp.x - .75, hp.y - 1.25, hp.z - .7, hp.x + .55, hp.y + .4, hp.z + .7)], { az: lerp(.45, .32, k), el: .16, fill: f.fill || lerp(.84, .9, k), dy: f.dy ?? -.3, t }); draw(); }
  KZ.shot("hQuiz", (lt, d, t) => { studio(); const ph = lt / d; bigHen(t, sm(ph), { wide: true, headUp: .12, mouth: .2 }, { dy: -.25, fill: .78 });
    txt("COLD OR LIGHT?", W * .42, H * .16, 66, "#ffd23f", { stroke: 12, a: clamp(lt / .3, 0, 1) });
    quizTiles(W * .42, H * .645, QUIZ, clamp((lt - .2) / .7, 0, 1), {}); });
  // 4 Fakt: Kälte kein Problem: Hilda plustert sich auf, Thermometer -10 °C, Stempel BUILT-IN DOWN
  KZ.shot("hCold", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph); bigHen(t, k, { puff: lerp(0, 1, clamp(ph * 2, 0, 1)), lid: .3, headUp: -.02 }, { dy: .3, fill: lerp(.86, .92, k) });
    snow(1, 50); thermo(W * .2, H * .24, clamp(lt / .35, 0, 1), lerp(.55, .2, k));
    stamp("BUILT-IN DOWN", W * .45, H * .12, (ph - .35) * d / .3, "#36b37e", -.06); });
  // 5 Rehook + stärkster Fakt: Nahaufnahme Kopf, Licht strahlt durch den Schädel aufs Gehirn
  KZ.shot("hSkull", (lt, d, t) => { studio(); const ph = lt / d, k = sm(ph), on = clamp((ph - .3) * d / .4, 0, 1);
    hen.root.visible = true; hen.root.position.set(0, 0, 0); hen.root.rotation.y = -.85; poseHen(hen, t, { sc: 3.2, wide: on > .5, headUp: .05 + on * .1, lookAt: K3.camera.position });
    hen.head.updateMatrixWorld(true); const hp = hen.head.getWorldPosition(V(0, 0, 0));
    frameOn([FR(hp.x - .45, hp.y - .55, hp.z - .45, hp.x + .45, hp.y + .4, hp.z + .45)], { az: lerp(.55, .45, k), el: lerp(.2, .3, k), fill: lerp(.62, .7, k), dy: -.05, t }); draw();
    const [px, py] = scr(hen.head.localToWorld(V(-.04, .09, 0)));
    if (ph < .32) txt("WHAT'S MISSING?", W * .42, H * .17, 64, "#ffd23f", { stroke: 12, a: clamp(lt / .25, 0, 1) });
    beams(px, py, on, "255,230,150"); glow(px, py, 55, on * (.6 + Math.sin(t * 8) * .15)); ring(px, py, 80, on);
    stamp("LIGHT SENSOR!", W * .42, H * .2, (ph - .35) * d / .3, "#9d4edd", -.06); });
  // 6 Auflösung + Tipp: Karte EXPECTED/ACTUALLY + Auflösung, Schnitt: Lampe mit Zeitschaltuhr, Balken 14 h vs. 8 h
  KZ.shot("hReveal", (lt, d, t) => { const ph = lt / d;
    if (ph < .42) { studio(); const k = ph / .42; bigHen(t, k, { wide: true, headUp: .1 }, { dy: .05, fill: .74 });
      fintCard(W * .42, H * .19, clamp(lt / .5, 0, 1));
      quizTiles(W * .42, H * .63, QUIZ, 1, { reveal: clamp((lt - .3) / .3, 0, 1), correct: 1 }); }
    else { const k = (ph - .42) / .58; yard(0); place(lamp, CX + .05, NZ + .05, 0); lamp.root.position.y = NY + 1.05; lampM.emissiveIntensity = 2 * clamp(k * 4, 0, 1); lampL.intensity = 2.2 * clamp(k * 4, 0, 1);
      inNest(t, { lid: .2, headUp: .08, lookAt: lamp.root.position }, -.9);
      frameOn([nestFR(), FR(CX - .3, NY, NZ - .3, CX + .3, NY + 1.25, NZ + .3)], { az: lerp(.4, .34, k), el: .12, fill: lerp(.8, .86, k), dy: .14, t }); draw();
      const [lx, ly] = scr(lamp.root.position.clone()); glow(lx, ly + 30, 220, clamp(k * 4, 0, 1));
      lightBars(W * .42, H * .17, clamp((k * d * .58 - .05) / .3, 0, 1), clamp(k * 1.5, 0, 1));
      stamp("⏰ 6 AM ON", W * .42, H * .33, (k * d * .58 - .5) / .3, "#ffb020", -.06); } });
  KZ.shot("hLoop", (lt, d, t) => { hookFrame(t, lt / d, true); stamp("EGG!", W * .44, H * .3, (lt - .35) / .3, "#36b37e", -.06); });
})();
