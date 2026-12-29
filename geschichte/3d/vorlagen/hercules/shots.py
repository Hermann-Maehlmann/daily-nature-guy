"""Vorlage Hercules (29.12.2026, 54 s, 25 Beats, 27 Einstellungen). Muster für Kamera, Mimik, Timing; nicht am Stück lesen: grep -n "@shot"."""
from szene import *
WI = W(16, 'shirt') - .08
@shot('a', 0, TM[0]['end'])
def a():
    h = Herc(); greek_room(); lights(); camera(42, 7, 2.8); B = W(0, 'bit')
    def f(t):
        sx, sz = sh(t, B, .09); k = ez(ramp(t, 0, .45)); p = ez(ramp(t, B - .55, B - .05)); z = eo(ramp(t, B, B + .25))
        look((lerp(-.9, .25, k) + sx, lerp(lerp(-6.4, -8.6, k), -7.6, p) + 1.0 * z, lerp(-.3, .25, k) - .7 * p + sz), (sx, 0, lerp(lerp(-.55, -1.05, k), -1.35, p)))
        flex = eo(ramp(t, .15, .5)) * (1 - ez(ramp(t, B - .02, B + .15))); pump = .07 * sin(t * 11) * flex; bite = back(ramp(t, B - .04, B + .12)); hit = ramp(t, B - .02, B + .08)
        for i, d in enumerate((-1, 1)):
            down = Vector((d * 1.45, -.45, -1.6)); up = Vector((d * 1.42, -.3, .1 + pump)); scared = Vector((d * 1.75, -.7, -.35 + .06 * sin(t * 40))); H_ = down.lerp(up, flex).lerp(scared, hit); E_ = Vector((d * 1.45, .1, -.95)).lerp(Vector((d * 2.0, 0, -.7 + pump)), max(flex, hit)); h.setarm(i, H_, E_, (0, d * .2, 0))
        h.head.rotation_euler = (lerp(.0, .22, hit), .07 * sin(t * 5) * (1 - hit), .12 * sin(t * 2.3) * (1 - hit)); h.root.location.z = .04 * abs(sin(t * 5.5)) + .22 * sin(pi * ramp(t, B, B + .3))
        if hit < .5: h.setface(gx=.15 * sin(t * 2), gz=.05, offen=.62 * blink(t, 1.3) if t > .3 else .7, brow=.55, bz=.1, mund=.5 * max(0, talk(0, t) - .1), breit=1.25)
        else: h.setface(gx=0, gz=-.95, offen=1, big=1.12, brow=-.7, bz=1.3, mund=.95, breit=.85)
        # Hemd: schielt erst heimlich, macht dann das Maul auf
        o = ramp(t, .35, .8); [e.set(.35 * sin(t * 1.7), .75 * (1 - p), lerp(.18, .75, o) * blink(t, 1.15, 2.0) if hit < .5 else 1, big=1 + .15 * hit) for e in h.meyes]; m = lerp(.12, 1, p) if t < B else (.05 if t < B + .1 else .25 + .5 * abs(sin((t - B) * 15))); h.setmaw(m); g = 1 + .28 * p + .12 * hit; h.mroot.scale = (g, 1 + .9 * p, g)
    return f
@shot('b', TM[1]['start'], TM[1]['end'])
def b():
    h = Herc(monster=False); greek_room(); lights(); camera(50, 5, 2.2); D = W(1, 'down'); T0 = TM[1]['start']
    def f(t):
        k = ez(ramp(t, D - .12, D + .22)); look((.1, -5.4 + .25 * (t - T0), .1), (0, 0, lerp(.0, -.12, k))); h.setface(0, lerp(.1, -1.0, k), lerp(1, .8, k), 1.1, brow=-.5, bz=lerp(1.2, .5, k), mund=.12, breit=.6); h.head.rotation_euler = (.16 * k, .03 * sin(t * 30) * (1 - k), 0); [h.setarm(i, (d * 1.5, -.3, -1.5)) for i, d in enumerate((-1, 1))]
    return f
def hemd(n, beat, a, z, smug=0):
    @shot(n, a, z)
    def c():
        h = Herc(); greek_room(); lights(); camera(40, 3, 2.4)
        def f(t):
            u = ramp(t, a, z); m = talk(beat, t); look((.45 - .35 * u, -6.5 + .5 * u, -1.0), (0, 0, -1.32)); laugh = smug * abs(sin((t - a) * 16)); h.setmaw(max(m, laugh * .8)); q = 1.25 + .06 * m; h.mroot.scale = (q * (1 + .04 * laugh), 1.5, q * (1 - .04 * laugh)); h.mroot.rotation_euler = (0, .09 * sin(t * 6), .1 * sin(t * 3)); h.mroot.location.z = .06 * abs(sin(t * 9)) * (m > .1) + .06 * laugh
            wi = ramp(t, a + .75, a + .85) - ramp(t, a + 1.05, a + 1.15)
            for i, e in enumerate(h.meyes): e.set(.2 * sin(t * 2.5), .85 if t < a + .5 else .35, (.95 if not smug else .55) * (1 - .97 * wi * (i == 0) * (not smug)), big=1.02)
            h.setface(0, -1.0, .95, 1.08, brow=-.8, bz=1.1, mund=.25 + .1 * sin(t * 25), breit=.55); h.head.rotation_euler = (.30, 0, .03 * sin(t * 33)); h.head.location = (0, .1, .1)
            for i, d in enumerate((-1, 1)): h.setarm(i, (d * 1.75, -.5, -.55 + .05 * sin(t * 38 + i)), (d * 1.7, .1, -1.1))
        return f
hemd('c', 2, TM[2]['start'], TM[2]['end'])
@shot('d', TM[3]['start'], TM[3]['end'])
def d():
    swamp(); world((.02, .07, .10), 1.0); ball((0, 14, -3), (16, 1, 6), mat('#2c8f86', .9, emit=.35)); ball((-3.5, 12.6, -3.4), (5, .5, 3), mat('#1f6a6b', .9, emit=.2)); area((-4, -4, 6), (0, 1, 0), 4, 1100, (.75, 1, .8)); area((3.4, 7, 6), (0, 0, -1), 3, 1500, (.5, .8, 1)); point((0, .8, -3.4), 260, (.35, 1, .2), .5); camera(32, 8, 4)
    ball((0, 1.6, -4.1), (2.1, 1.5, 1.4), mat('#3c8f4e', .42, sss=.3, coat=.35, bump=5)); P = [(-1.9, -2.0), (-.65, -2.35), (.65, -2.3), (1.9, -1.95), (-2.35, .1), (-1.0, .15), (.3, .55), (1.55, .2), (2.45, .75)]
    H = [HydraHead((x * .5, 1.3 + .1 * (i // 4), -3.6), i, .80 if i < 4 else .86) for i, (x, z) in enumerate(P)]; T0, HY, K = TM[3]['start'], W(3, 'hydra'), W(3, 'killed'); Z = TM[3]['end']
    def f(t):
        sx, sz = sh(t, HY, .12, .6); u = ramp(t, T0, Z); look((lerp(-1.2, .8, ez(u)) + sx, lerp(-8.6, -7.0, u), -2.6 + 1.0 * u + sz), (0, 1, -1.35), roll=.05 * sin(t * 1.4))
        for i, ((x, z), h) in enumerate(zip(P, H)):
            r = back(ramp(t, T0 - .1 + (0 if i in (6, 1, 2) else .12) + .035 * i, T0 + .42 + .05 * i)); y = -.6 if i < 4 else .5; pos = (x + .16 * sin(t * 2.6 + i), y + .1 * sin(t * 3 + i * 2) - .6 * sin(pi * ramp(t, HY + .02 * i, HY + .3 + .02 * i)), lerp(-4.4, z, r) + .13 * sin(t * 3.1 + i * 1.3)); snap = max(0, sin(t * 7 + i * 2.1)); h.set(pos, (pos[0] * .35, -9, -1.2), .15 + .85 * (snap if t > HY + .7 else ramp(t, HY - .1, HY)), t, .55 + .35 * (t < HY + .5))
    return f
@shot('e', TM[4]['start'], TM[4]['end'])
def e():
    box((0, 0, -2.3), (14, 10, .3), mat('#2b2350', .7, bump=3)); box((0, 4, 1), (14, .3, 12), mat('#231d4a', .9, bump=2)); prof = [(1.72, .75), (1.62, .85), (1.45, .7), (1.4, .4)]; br = mat('#c9622f', .4, coat=.5, bump=5)
    lathe([(1.45, .5), (1.62, .72), (1.78, .7), (1.75, .5), (1.95, -.2), (1.75, -1.2), (1.1, -2.0), (.9, -2.15)], br); band = mat('#1d1a22', .4, coat=.4); tube([(cos(a) * 1.93, sin(a) * 1.93, -.45) for a in [k * pi / 16 for k in range(33)]], .07, band); tube([(cos(a) * 1.78, sin(a) * 1.78, -1.1) for a in [k * pi / 16 for k in range(33)]], .07, band)
    g = goo(1.0); ball((0, 0, .42), (1.55, 1.55, .12), g); bub = [ball((cos(k * 2.4) * (.3 + .13 * k), sin(k * 2.4) * (.3 + .13 * k), .5), .1, g) for k in range(9)]
    A = empty(); fl = mat('#d23a2a', .7, sss=.5); wo = mat('#a9743c', .55, bump=9); drops = []
    for j, x in enumerate((-.34, 0, .34)):
        q = empty((x, 0, 0), A); q.rotation_euler = (0, x * .55, 0); tube([(0, 0, 0), (0, 0, 1.4), (0, 0, 2.9)], .055, wo, q); cone((0, 0, -.2), .19, .5, mat('#c9d2dc', .22, coat=1), q, rot=(pi, 0, 0)); ball((0, 0, -.18), (.15, .15, .3), goo(1.6), q)
        for s in range(3): box((cos(s * 2.09) * .15, sin(s * 2.09) * .15, 2.75), (.3, .035, .6), fl, q, rot=(0, 0, s * 2.09), bev=.015)
        drops.append(ball((x, 0, 0), (.06, .06, .1), goo(1.6)))
    sk = mat(SKIN, .5, sss=.35, bump=5); ha = empty((0, 0, 1.75), A); ball((0, .12, 0), (.55, .32, .38), sk, ha); [ball(((k - 1.5) * .25, -.18, -.02 * abs(k - 1.5)), (.14, .2, .17), sk, ha) for k in range(4)]; ball((-.5, -.1, .15), (.13, .16, .24), sk, ha, rot=(0, .6, 0)); tube([(.3, .25, .05), (1.4, .7, .5), (3.2, 1.2, 1.2)], [.3, .38, .5], sk, ha)
    area((-3, -4, 5), (0, 0, .5), 2.5, 520, (1, .85, .7)); area((3, 3, 4), (0, 0, 1), 2, 650, (.6, .6, 1)); point((0, -.2, 1.2), 55, (.35, 1, .15), .4); world((.04, .04, .10), 1); camera(42, 6, 2.8); T0, DI, BL, Z = TM[4]['start'], W(4, 'dipped'), W(4, 'blood'), TM[4]['end']
    def f(t):
        d_ = ez(ramp(t, T0, DI + .12)) ; up = back(ramp(t, BL - .15, BL + .25)); z = lerp(1.9, .25, d_) + 1.45 * up; A.location = (.05 * sin(t * 6), 0, z); A.rotation_euler = (0, .05 * sin(t * 4), .1 * sin(t * 2)); u = ramp(t, T0, Z); look((lerp(-.9, .5, u), -6.6 + .6 * u, 2.9 - .4 * u), (0, 0, .95 + .35 * up))
        for k, b_ in enumerate(bub): p = (t * 1.6 + k * .37) % 1; b_.scale = (.17 * p,) * 3 if p < .9 else (.001,) * 3
        for k, q in enumerate(drops): p = ((t - BL) * 2.1 + k * .33) % 1; q.location = (-.34 + .34 * k + A.location.x, 0, z - .5 - p * p * 1.4); q.hide_render = up < .8 or q.location.z < .5
    return f
@shot('f', TM[5]['start'], TM[5]['end'])
def f_():
    h = Herc(monster=False); greek_room(); lights(700, (.75, 1, .7), (.4, 1, .4)); point((0, -2, -1.8), 120, (.35, 1, .2), .5); camera(34, 4, 2.4); T0, N, Z = TM[5]['start'], W(5, 'no'), TM[5]['end']
    def f(t):
        k = eo(ramp(t, N - .08, N + .25)); sx, sz = sh(t, N, .05, .5); look((sx, lerp(-5.0, -3.5, k) + .2 * (t - T0), .05 + sz), (sx, 0, lerp(-.05, -.08, k)), roll=lerp(0, .12, k)); h.setface(0, lerp(-.6, 0, k), 1, lerp(1.05, 1.2, k), brow=-1, bz=1.3, mund=lerp(.2, 1.15, k), breit=lerp(.6, .85, k)); h.head.rotation_euler = (0, 0, .03 * sin(t * 45)); [h.setarm(i, (d * lerp(1.6, 1.22, k), -.75, lerp(-1.5, -.35, k)), (d * 1.6, -.1, -1.2)) for i, d in enumerate((-1, 1))]
    return f
@shot('g', TM[16]['start'], WI)
def g_():
    box((0, 0, -1.6), (12, 9, .4), mat('#8a5a34', .5, bump=2.5)); box((0, 4.5, 2), (16, .3, 10), mat('#7b3650', .9, bump=2)); cl_ = mat('#f1e6cc', .85, sss=.6, bump=9); sh_ = empty((0, 0, -1.2))
    box((0, 0, 0), (2.5, 3.0, .34), cl_, sh_, bev=.16); [box((d * 1.45, .95, 0), (1.3, 1.0, .3), cl_, sh_, rot=(0, 0, -d * .5), bev=.14) for d in (-1, 1)]; box((0, -1.42, .0), (2.54, .26, .37), mat('#7a3aa8', .7, sss=.5), sh_, bev=.12); tube([(cos(a) * .5, 1.42 + sin(a) * .2, .17) for a in [k * pi / 8 for k in range(17)]], .07, mat('#d8c9a6', .8), sh_)
    G = [ball((0, 0, 0), .001, goo(1.1)) for _ in range(14)]; r = random.Random(5); GP = [(r.uniform(-.75, .75), r.uniform(-.8, .7), r.uniform(.2, .42)) for _ in G]; GP[0] = (0, 0, .75); fe = mat('#e2a981', .5, sss=.35, bump=5); H = empty()
    ball((0, 0, 0), (.46, .5, .27), fe, H); [ball(((k - 1.5) * .24, -.5 + .05 * abs(k - 1.5), -.05), (.12, .27, .13), fe, H) for k in range(4)]; ball((-.5, -.1, -.03), (.13, .27, .14), fe, H, rot=(0, 0, .6)); tube([(0, .35, .05), (.7, 1.6, .7), (1.8, 3, 1.8)], [.27, .33, .42], fe, H); tube([(.45, 1.15, .5), (1.0, 2.0, 1.0), (1.9, 3.1, 1.9)], [.42, .55, .7], mat('#2f8f97', .8, sss=.5), H); tube([(cos(a) * .33 + .22, .75 + sin(a) * .15, .22 + sin(a) * .3) for a in [k * pi / 8 for k in range(17)]], .06, mat('#f0b436', .2, coat=1), H)
    amph((-2.0, .7, -1.4), .75); area((-3, -4, 5), (0, 0, -1), 2.5, 620, (1, .85, .68)); area((4, 1, 4), (0, 0, -1), 2.5, 420, (.75, .7, 1)); world((.08, .05, .07), 1); PL = point((0, 0, .1), 1, (.35, 1, .15), .4); camera(42, 6, 2.8); T0, RU = TM[16]['start'], W(16, 'rubbed')
    def f(t):
        p = ramp(t, RU - .25, WI); a = t * 13; H.location = (.55 * cos(a) * (p > 0) + lerp(1.4, 0, ez(ramp(t, T0, RU - .1))), .4 * sin(a) * (p > 0), lerp(1.0, -.72, ez(ramp(t, T0 + .1, RU - .1)))); H.rotation_euler = (.08, 0, .2 * sin(a)); PL.data.energy = 140 * p; u = ramp(t, T0, WI); look((lerp(-.5, .3, u), -5.6 + .7 * u, 4.6 - .5 * u), (0, -.1, -.9))
        for k, (o, (x, y, s)) in enumerate(zip(G, GP)): q = back(ramp(p, k * .045, k * .045 + .3)); o.location = (x, y, -1.0); o.scale = (s * q + .001, s * q + .001, .1 * q + .001)
    return f
hemd('h', 16, WI, TM[16]['end'], 1)
hemd('W', 6, TM[6]['start'], TM[6]['end'], 1)
hemd('M', 18, TM[18]['start'], TM[18]['end'])
@shot('i', TM[19]['start'], TM[19]['end'])
def i_():
    h = Herc(); greek_room(); lights(); camera(38, 7, 2.8); T0, PU, IT, BA, END = TM[19]['start'], W(19, 'pull'), W(19, 'it'), W(19, 'back'), TM[19]['end']; gr = mat('#6fae2e', .42, sss=.3, coat=.4, bump=9)
    arms = [tube([(0, 0, 0)] * 4, [.16, .15, .14, .13], gr) for _ in range(2)]; hands = [empty() for _ in range(2)]
    for q, d in zip(hands, (-1, 1)): ball((0, 0, 0), (.24, .2, .22), gr, q); [ball(((k - 1) * .16, -.06, .22), (.09, .1, .19), gr, q) for k in range(3)]; [cone(((k - 1) * .17, -.1, .42), .05, .14, mat('#fffbe6', .2, coat=1), q) for k in range(3)]
    def f(t):
        pull = eo(ramp(t, PU - .12, PU + .15)) * (1 - ez(ramp(t, IT, IT + .2))); st = pull * (.75 + .12 * sin(t * 34)); out = back(ramp(t, IT + .02, IT + .32)); yank = back(ramp(t, BA - .06, BA + .14)); sx, sz = sh(t, BA, .11, .5); z_ = ez(ramp(t, IT, BA)); end = ramp(t, BA + .1, END)
        look((lerp(.5, -.2, z_) + sx, lerp(-8.4, -6.9, max(z_ * .7, yank)) + .3 * end, lerp(-.5, -.35, z_) + sz), (0, 0, lerp(-1.15, -.95, yank)), roll=.05 * z_)
        h.mroot.scale = (1.15 + .1 * yank, 1 + 1.4 * st + .5 * out, 1.15 + .1 * yank); h.mroot.location.y = -.55 * st; h.setmaw(.25 + .3 * st if t < IT else (.55 + .4 * abs(sin(t * 15))))
        for e_ in h.meyes: e_.set(0, .6, .45 if t < IT else .95, big=1 + .1 * out)
        for i, d in enumerate((-1, 1)):
            pu = Vector((d * .78, -1.35 - 1.1 * st, -1.15)); pan = Vector((d * 1.95, -.6, .1 + .15 * sin(t * 24 + i * 2))); q = ez(ramp(t, IT + .05, IT + .3)); h.setarm(i, pu.lerp(pan, q), Vector((d * 1.45, -.7, -1.35)).lerp(Vector((d * 1.75, -.1, -.6)), q))
            s = Vector((d * .78, -.75, -1.45)); g = Vector((d * .74, -1.22 - .1 * yank, -.62 - .12 * yank)); e = s.lerp(g, out); settube(arms[i], [s, s.lerp(e, .35) + Vector((d * .75 * out, -.35 * out, -.1 * out)), s.lerp(e, .75) + Vector((d * .85 * out, -.25 * out, .1 * out)), e], [.17, .16, .14, .13]); hands[i].location = e; hands[i].rotation_euler = (.3, -d * .7, 0); arms[i].hide_render = out < .05
            for c_ in hands[i].children: c_.hide_render = out < .05
        h.head.rotation_euler = (.10 * st + .30 * yank, 0, .05 * sin(t * 30) * (st + yank)); h.head.location = (0, .12 * st - .30 * yank, -.10 * yank); h.head.scale = (1 + .05 * yank, 1, 1 - .06 * yank)
        if t < IT: h.setface(0, -.9, .5, 1, brow=.9, bz=-.1, mund=.55, breit=1.2)
        else: h.setface(0, -.9 if t < BA else 0, 1, 1.05 + .15 * yank, brow=-1, bz=1.3, mund=.6 + .5 * yank, breit=.8)
    return f

@shot('j', TM[7]['start'], TM[7]['end'])
def j_():
    fluss(); h = herc(stoff='#c23b2c', saum='#f0b436'); w = Herc(**WIFE); h.root.location = (-1.32, 0, 0); w.root.location = (1.32, .1, -.35); w.root.scale = (.92,) * 3; camera(36, 9, 5); T0, Z, WF = TM[7]['start'], TM[7]['end'], W(7, 'wife'); red = mat('#e8344e', .25, coat=1); hz = []
    for k in range(4): e = empty(); [ball((d * .1, 0, 0), (.14, .11, .27), red, e, rot=(0, d * .72, 0)) for d in (-1, 1)]; hz.append(e)
    def f(t):
        u = ramp(t, T0, Z); look((lerp(1.6, -.3, ez(u)), lerp(-11.5, -9.3, eo(u)), lerp(1.0, .1, u)), (0, 0, -1.35)); b = .08 * abs(sin(t * 6)); h.root.location.z = b; w.root.location.z = -.35 + .08 * abs(sin(t * 6 + 1.2)); k = ez(ramp(t, WF - .5, WF))
        h.head.rotation_euler = (0, .1 * sin(t * 3), .4 * k); w.head.rotation_euler = (0, -.1 * sin(t * 3 + 1), -.4 * k); h.setface(.6 * k, 0, .85, 1.05, brow=-.3, bz=.6, mund=.45, breit=1.4); w.setface(-.6 * k, .1, .9, 1.08, brow=-.2, bz=.6, mund=.35, breit=1.2)
        arme(h, (-1.5, -.2, -1.5), (1.25, -.65, -1.25)); arme(w, (-1.2, -.6, -1.15), (1.35, -.4, -.7 + .12 * sin(t * 12)))
        for i, e in enumerate(hz): p = (t * .55 + i * .25) % 1; e.location = (.9 * sin(i * 2.3 + t), -.4, .6 + 2.3 * p); e.scale = (1.2 * sin(pi * p) + .001,) * 3; e.rotation_euler = (0, .3 * sin(t * 4 + i), 0)
    return f
@shot('k', TM[8]['start'], TM[8]['end'])
def k_():
    fluss(); c = Kentaur(); c.root.rotation_euler = (0, 0, -1.0); camera(33, 7, 3.2); T0, Z, L = TM[8]['start'], TM[8]['end'], W(8, 'lady')
    def f(t):
        u = ramp(t, T0, Z); m = talk(8, t); inn = back(ramp(t, T0 - .05, T0 + .3)); c.root.location = (lerp(5, -.75, inn), 0, .06 * abs(sin(t * 7))); look((-.5 + .4 * u, -8.8 + .8 * u, .3), (.05, 0, -1.15)); c.head.rotation_euler = (0, .12 * sin(t * 5), .75 + .08 * sin(t * 3)); wi = ramp(t, L + .05, L + .13) - ramp(t, L + .4, L + .48)
        c.setface(-.3, 0, .62, 1.05, brow=.35 * sin(t * 6), bz=.8 * abs(sin(t * 6)), mund=m, breit=1.45); c.eyes[1].set(-.3, 0, lerp(.62, .02, wi)); arme(c, (-1.7, -.8, -.75 + .15 * sin(t * 9)), (1.35, -.55, -1.6), (-1.55, 0, -1.0)); [setattr(e, 'rotation_euler', (.12 * sin(t * 6 + i), 0, 0)) for i, e in enumerate(c.leg)]
    return f
@shot('l', TM[9]['start'], TM[9]['end'])
def l_():
    fluss(); c = Kentaur(); w = Herc(**WIFE); c.root.rotation_euler = (0, 0, pi / 2); w.root.parent = c.root; w.root.rotation_euler = (0, 0, -pi / 2); w.root.scale = (.74,) * 3; wa = mat('#d8f2ff', .1, coat=1, emit=.2); sp = [ball((0, 0, 0), .1, wa) for _ in range(26)]; camera(36, 9, 5); T0, Z, ST = TM[9]['start'], TM[9]['end'], W(9, 'stealing')
    def f(t):
        u = t - T0; x = -4 + 5.2 * u; bo = .28 * abs(sin(t * 7.5)); y0 = 4.3; c.root.location = (x, y0, -.35 + bo); c.root.rotation_euler = (0, -.07 * sin(t * 15), pi / 2); c.gallop(t); c.head.rotation_euler = (.0, .0, -.75); c.setface(-.2, 0, .7, 1.05, brow=.7, bz=0, mund=.75, breit=1.5); arme(c, (-1.3, -1.2, -.8 + .3 * sin(t * 15)), (1.3, -1.2, -.8 - .3 * sin(t * 15)))
        w.root.location = (0, 1.95, .52 + .16 * abs(sin(t * 7.5 + .5))); w.head.rotation_euler = (0, .16 * sin(t * 18), 0); w.setface(0, .1, 1, 1.15, brow=-1, bz=1.2, mund=.95 + .1 * sin(t * 30), breit=1.0); arme(w, (-1.45, -.3, .55 + .3 * sin(t * 22)), (1.45, -.3, .55 + .3 * cos(t * 22)), (-1.6, 0, -.4), (1.6, 0, -.4))
        k = ez(ramp(t, ST - .15, ST + .25)); look((x - 1.4 + .3 * sin(t * 2), lerp(-8.4, -5.4, k), lerp(.4, .7, k)), (x - 1.1, y0, lerp(-1.4, -.65, k)), roll=.04 * sin(t * 7.5))
        for i, o in enumerate(sp): p = (t * 2.3 + i * .137) % 1; r_ = (i * 37 % 26) / 26; o.location = (x - 3.2 * r_ - 1.8 * p, y0 - .8 - .5 * (i % 3) / 2, -4.3 + (2.2 + r_) * p * (1 - p) * 2.2); o.scale = (.2 * (1 - p) * (.6 + r_),) * 3
    return f
@shot('m', TM[10]['start'], TM[10]['end'])
def m_():
    fluss(); h = herc(stoff='#c23b2c', saum='#f0b436'); bo, sn = bogen(h.root); pf = pfeil(h.root); pl = point((0, -3, -.7), 70, (.35, 1, .15), .3); camera(36, 6, 4); T0, Z, TH = TM[10]['start'], TM[10]['end'], W(10, 'those')
    def f(t):
        z = ez(ramp(t, T0, T0 + .6)); los = ramp(t, TH + .05, TH + .07); fl = max(0, t - TH - .05); zi = .04 * sin(t * 30) * z; look((lerp(.8, .3, ez(ramp(t, T0, TH))), lerp(-9.6, -8.4, ez(ramp(t, T0, TH))), .1), (.45, -.6, -.8)); bo.location = (-.75 + zi * .3, -2.15, -1.05); st = z * (1 - los); settube(sn, [(0, .5, 1.5), (0, .5 + 1.0 * st + .05 * sin(t * 90) * los, 0), (0, .5, -1.5)], .018)
        h.root.rotation_euler = (0, 0, .8); pf.location = (-.75, lerp(-4.0, -3.1, z) - 24 * fl, -1.05); pl.location = pf.location + Vector((-.3, -.3, .2)); arme(h, (-.8, lerp(-1.5, -.75, z) - .3 * los, -1.05), (-.55, -2.05, -1.1), (-1.9, .1, -.95), (.5, -1.6, -1.35)); h.head.rotation_euler = (.03, -.1, -.35)
        h.setface(0, 0, .75, 1.05, brow=1, bz=-.2, mund=.35, breit=1.3); h.eyes[1].set(0, 0, lerp(.7, .04, z) if los < .5 else 1)
    return f
@shot('n', TM[11]['start'], TM[11]['end'])
def n_():
    fluss(); c = Kentaur(); w = Herc(**WIFE); p = pfeil(c.root); p.location = (.35, -1.15, -1.75); p.rotation_euler = (.35, 0, .5); p.scale = (.8,) * 3; kr = krug(.42); point((0, -2.2, -1.3), 45, (.35, 1, .15), .3); [setattr(e, 'location', (e.location.x * 1.5, e.location.y, -2.2)) or setattr(e, 'rotation_euler', (1.3, 0, 0)) for e in c.leg]; camera(38, 8, 4); T0, Z, LO = TM[11]['start'], TM[11]['end'], W(11, 'love')
    def f(t):
        u = ramp(t, T0, Z); m = talk(11, t); c.root.location = (-1.25, .2, -1.05 + .03 * sin(t * 5)); c.root.rotation_euler = (0, -.16, .3); c.head.rotation_euler = (0, -.22 + .05 * sin(t * 4), .35); c.setface(.7, .2, .42 + .1 * sin(t * 7), 1, brow=-.8, bz=.3, mund=m * .8, breit=1.1); k = ez(ramp(t, T0 + .1, T0 + .7))
        w.root.location = (1.5, .2, -.75); w.root.rotation_euler = (0, 0, -.3); w.head.rotation_euler = (.1, .1, -.35); w.setface(-.6, -.25, 1, 1.08 + .08 * ramp(t, LO, LO + .2), brow=-.7, bz=1, mund=.3, breit=.7); jar = Vector((.1, -1.5, lerp(-2.9, -1.75, k))); kr.location = jar
        c.setarm(1, (1.35, -1.55, -.0 + lerp(-1.1, -.15, k)), (1.5, -.7, -1.3)); c.setarm(0, (-1.2, -.6, -1.5)); arme(w, (-1.15, -1.1, lerp(-1.3, -.45, k)), (.55, -1.0, .15 - .4 * (1 - k))); look((lerp(-.6, .35, u), lerp(-9.4, -7.8, u), .2), (.05, 0, -1.35))
    return f
@shot('o', TM[12]['start'], TM[13]['end'])
def o_():
    greek_room(); lights(); w = Herc(**WIFE); kr = krug(.95); hy = HydraHead((0, -1.75, -1.0), 2, .62); PL = point((0, -2.4, .1), 60, (.35, 1, .15), .3); camera(38, 6, 3); T0, NO, ME, Z = TM[12]['start'], W(12, 'not'), W(13, 'me'), TM[13]['end']; T1 = TM[13]['start']
    def f(t):
        up = back(ramp(t, T1 - .05, T1 + .22)); sx, sz = sh(t, T1, .06, .5); kr.location = (0, -1.75, -2.45 + .03 * sin(t * 20) * ramp(t, NO, T1)); look((.3 * sin(t) + sx, lerp(-7.0, -8.2, up), .1 + sz), (0, 0, lerp(-.75, -.8, up))); arme(w, (-.85, -1.75, -.75), (.85, -1.75, -.75), (-1.4, -.6, -1.1), (1.4, -.6, -1.1))
        w.head.location = (0, .35 * up, .42 * up); hy.set((.12 * sin(t * 5), -2.05, lerp(-1.3, -.12, up) + .05 * sin(t * 9)), (0, -12, .0), talk(13, t) if t > T1 else .1, t, .95); hy.h.rotation_euler.z += .15 * sin(t * 8); PL.data.energy = 40 + 60 * up
        if t < T1: w.setface(.0, lerp(.4, -.8, ez(ramp(t, NO - .1, NO + .2))), 1, 1.1, brow=-.4, bz=.7, mund=.3, breit=1.1)
        else: w.setface(0, -.9, 1, 1.18, brow=-1, bz=1.3, mund=.9, breit=.8)
        for q in list(hy.h.children_recursive) + [hy.neck]: q.hide_render = up < .02
    return f
Y14 = W(14, 'then') - .1
@shot('q', TM[14]['start'], Y14)
def q_():
    box((0, 2.2, 0), (9, .3, 14), mat('#5a2f45', .9, bump=2)); wo = mat('#8a5a34', .5, bump=3); dk = mat('#4c2d1c', .7, bump=3); box((0, 2.0, -.6), (3.6, .4, 4.0), dk, bev=.06); [box((x, .9, -.6), (.28, 1.5, 4.5), wo) for x in (-1.9, 1.9)]; [box((0, .9, z), (4.1, 1.5, .28), wo) for z in (-2.8, 1.6)]; kr = krug(1.0); kr.location = (0, .95, -2.65); hy = HydraHead((0, .95, -1.3), 2, .62); D = [empty((d * 1.8, .1, -.6)) for d in (-1, 1)]
    for e, d in zip(D, (-1, 1)): box((-d * .92, 0, 0), (1.82, .2, 4.1), wo, e, bev=.07); box((-d * .92, -.1, 0), (1.3, .1, 3.4), mat('#9c6a3e', .5, bump=3), e, bev=.05); ball((-d * 1.62, -.22, 0), .13, mat('#f0b436', .2, coat=1), e)
    area((-3.4, -5, 4), (0, 0, -.6), 2.4, 620, (1, .82, .62)); area((4, -3, 1), (0, 0, -.6), 3, 200, (.7, .7, 1)); world((.06, .05, .10), 1); point((0, -.3, .4), 60, (.35, 1, .15), .3); camera(40, 7, 4); T0, HI, YE = TM[14]['start'], W(14, 'hides'), W(14, 'years'); web = mat('#e8e6f2', .9)
    webs = [tube([(d * 1.8, -.12, 1.5 - .3 * k), (d * (1.45 - .2 * k), -.16, 1.5 - .1 * k), (d * (1.8 - .55 * k - .2), -.12, 1.5)], .014, web) for d in (-1, 1) for k in range(1, 4)]
    def f(t):
        k = ez(ramp(t, HI - .05, HI + .35)); u = ramp(t, T0, Y14); look((.4 - .5 * u, -8.2 + .7 * u, .2), (0, .5, -.65)); po = .5 + .5 * sin(t * 5); hy.set((.1 * sin(t * 4), .85, -.05 - .75 * k), (.5 * sin(t * 3), -12, -.3), .25, t, .9)
        for e, d in zip(D, (-1, 1)): e.rotation_euler = (0, 0, -d * lerp(-1.95, 0, k) * -1); 
        for q in webs: q.hide_render = t < YE + .02
        kit.sc.view_settings.exposure = 0 if t < HI + .3 else -.55 + .55 * abs(cos((t - HI - .3) * 9))
    return f
@shot('Q', Y14, TM[14]['end'])
def Q_():
    greek_room(); lights(); w = Herc(**WIFE); h = herc(stoff='#c23b2c', saum='#f0b436'); y = Herc(**{**WIFE, 'hair': '#e8b84a', 'skin': '#efc09c', 'stoff': '#e77fa6', 'iris': '#4f86c4'}); h.root.location = (.1, 3.2, .1); y.root.location = (2.3, 3.2, -.3); y.root.scale = (.92,) * 3; camera(34, 5, 3.2); YO, Z = W(14, 'younger'), TM[14]['end']
    def f(t):
        k = ez(ramp(t, YO - .1, YO + .25)); u = ramp(t, Y14, Z); w.root.location = (-1.0, -.6, -.9); w.root.rotation_euler = (0, 0, .15); look((.1 + .2 * u, -9.2 + .9 * u, .2), (.4, 0, -.95)); w.head.rotation_euler = (.05, .04 * sin(t * 30) * k, lerp(.6, 0, k)); w.setface(lerp(.9, 0, k), 0, lerp(1, .5, k), 1.08, brow=lerp(-.5, 1.1, k), bz=lerp(.8, -.6, k), mund=lerp(.5, .1, k), breit=lerp(.7, 1, k)); arme(w, (-1.2, -.7, -1.2), (1.2, -.7, -1.2))
        h.root.location.z = .1 + .07 * abs(sin(t * 7)); y.root.location.z = -.3 + .07 * abs(sin(t * 7 + 1)); h.setface(.5, .1, .8, 1.05, brow=-.3, bz=.6, mund=.5, breit=1.5); h.head.rotation_euler = (0, 0, .25); y.setface(-.1, .2, .95, 1.1, brow=-.3, bz=.8, mund=.45, breit=1.3); arme(h, (-1.4, -.3, .3 + .15 * sin(t * 10)), (1.45, -.4, -1.1)); arme(y, (-1.2, -.4, -1.2), (1.45, -.3, .1 + .2 * sin(t * 14)))
    return f
@shot('p', TM[15]['start'], TM[15]['end'])
def p_():
    box((0, 3, 0), (14, .3, 14), mat('#5a2f45', .9, bump=2)); box((0, 0, -2.4), (14, 5, .3), mat('#8a5a34', .5, bump=3)); kr = krug(1.25); kr.location = (0, .2, -2.25); hy = HydraHead((0, .2, -.6), 2, .95); area((-3, -4, 4), (0, 0, 0), 2.4, 560, (1, .85, .68)); area((3, 2, 3), (0, 0, 0), 2, 520, (.6, .6, 1)); point((0, -1, .2), 45, (.35, 1, .15), .3); world((.06, .05, .10), 1); camera(47, 7, 2.8); T0, B = TM[15]['start'], W(15, 'bad')
    def f(t):
        m = talk(15, t); sch = .38 * sin((t - B) * 13) * ramp(t, B - .1, B + .1); hy.set((.45 * sch, -.35, .75 + .05 * sin(t * 6)), (3 * sch, -12, .3), m, t * .7, .55 if t > B else .95); look((.6 - .3 * (t - T0), -7.6, .5), (0, 0, -.15)); hy.h.rotation_euler.y += .12 * sin(t * 4)
    return f
@shot('r', TM[17]['start'], TM[17]['end'])
def r_():
    greek_room(); lights(520, (1, .72, .45)); h = Herc(); h.root.location = (-1.0, .4, 0); st = mat('#e9dcc2', .6, bump=4); box((1.55, -1.0, -3.5), (1.7, 1.5, 1.4), st); box((1.55, -1.0, -2.75), (2.0, 1.8, .22), st); fl = Flamme((1.55, -1.0, -2.65), 1.35, 12); PL = point((1.7, -1.6, -1.6), 420, (1, .5, .15), .4); camera(37, 8, 3.5); T0, Z, WA = TM[17]['start'], TM[17]['end'], W(17, 'warm')
    def f(t):
        u = ramp(t, T0, Z); fl.set(t); PL.data.energy = 380 + 110 * sin(t * 17) + 60 * sin(t * 29); k = ez(ramp(t, WA - .3, WA + .1)); look((lerp(.9, -.4, u), lerp(-10, -8.3, ez(u)), lerp(.1, -.4, u)), (lerp(.15, -.15, k), 0, lerp(-1.3, -1.35, k))); go = ramp(t, T0, T0 + .9); h.root.location.x = lerp(-2.4, -1.05, eo(go)); h.root.location.z = .1 * abs(sin(t * 9)) * (1 - go); h.head.rotation_euler = (.05, 0, .35 * (1 - k)); arme(h, (-1.35, -.9, -1.0), (1.35, -1.1, -.85), None, None)
        h.setface(.6 * (1 - k), -.2 - .75 * k, .8 + .2 * k, 1.03, brow=lerp(-.2, -.8, k), bz=.3 + .6 * k, mund=.25, breit=lerp(1.3, .7, k)); sn = .5 + .5 * sin(t * 4); o = eo(ramp(t, WA + .02, WA + .2)); h.setmaw(.12 + .12 * sn); [e.set(0, .3, lerp(.03, .8 if i else .45, o)) for i, e in enumerate(h.meyes)]; g = 1.05 + .05 * sn; h.mroot.scale = (g, 1.1 + .15 * sn, g)
    return f
@shot('s', TM[20]['start'], TM[20]['end'])
def s_():
    box((0, 0, -4.35), (40, 20, .3), mat('#3a3350', .9, bump=2)); ball((0, 22, -5), (30, 2, 19), mat('#3b2a66', .9, emit=.5)); ball((0, 19, -6.5), (17, 2, 9), mat('#c9503f', .9, emit=.45)); rr = random.Random(8); [ball((rr.uniform(-9, 9), 18, rr.uniform(3, 9)), .05, mat('#ffffff', .5, emit=6)) for _ in range(40)]; lo = [mat(c, .75, bump=4) for c in ('#7a4a2a', '#6a3d22', '#8c5833')]
    for z in range(3):
        for k in range(6 - z): cone(((k - (5 - z) / 2) * 1.0, .1, -3.75 + z * .62), .36, 3.0, lo[(k + z) % 3], rot=(R(90), 0, 0), r2=.36, bev=.06)
    h = Herc(); h.root.scale = (.82,) * 3; h.root.rotation_euler = (0, -pi / 2, 0); F = [Flamme((x, y, z), k, 9, i) for i, (x, y, z, k) in enumerate([(-2.9, -1.4, -3.9, 1.3), (-1.0, -1.7, -4.0, 1.1), (.9, -1.7, -4.0, 1.2), (2.8, -1.3, -3.9, 1.4), (-3.2, 1.8, -3.6, 2.0), (3.0, 1.8, -3.6, 2.0), (0, 2.2, -3.4, 2.1)])]; PL = point((0, -2.6, -2.6), 500, (1, .45, .12), .6); area((-4, -5, 5), (0, 0, -1.5), 3, 1000, (.85, .8, 1)); area((4, 4, 5), (0, 0, -1), 3, 700, (1, .5, .3)); world((.07, .05, .14), 1); camera(36, 9, 4); T0, FU, Z = TM[20]['start'], W(20, 'funeral'), TM[20]['end']
    def f(t):
        k = ez(ramp(t, FU - .35, FU + .15)); [q.set(t, .02 + 1.05 * back(ramp(t, FU - .1 + .03 * i, FU + .3 + .03 * i))) for i, q in enumerate(F)]; PL.data.energy = (420 + 120 * sin(t * 19)) * k + 5; u = ramp(t, T0, Z); look((lerp(-.6, .5, u), lerp(-8.4, -9.2, k), lerp(.7, .0, k)), (-.15, 0, -1.6)); za = (1 - k); h.root.location = (-1.6, -.35, -1.15 + .07 * sin(t * 31) * za)
        arme(h, (-.62, -1.35 - .45 * za * abs(sin(t * 9)), -1.2), (.62, -1.35 - .45 * za * abs(sin(t * 9)), -1.2)); h.mroot.scale = (1.1, 1.1 + .6 * za * abs(sin(t * 9)), 1.1); h.head.rotation_euler = (0, .08 * sin(t * 16) * za, 0); h.setface(0, -.8 * za, .9 if za > .5 else .55, 1.05, brow=lerp(-.2, .9, za), bz=.3, mund=lerp(.15, .6, za), breit=1.2)
        for e in h.meyes: e.set(.3 * sin(t * 9) * k, .4 * za, lerp(.5, 1, k), big=1 + .25 * k)
        h.setmaw(lerp(.35, .75 + .25 * abs(sin(t * 18)), k))
    return f
GOTT = dict(monster=False, nackt=True, stoff='#fff4d8', saum='#f0b436')
@shot('z', TM[21]['start'], TM[21]['end'])
def z_():
    ball((0, 24, 0), (34, 2, 26), mat('#46338a', .9, emit=.45)); wm = mat('#b9a8e8', .9, sss=.5, emit=.06); z = Herc(monster=False, skin='#d99a6c', hair='#f3f0ea', iris='#f0b020', stoff='#fff4d8', saum='#f0b436'); WL = [(wolke((d * (1.9 + .75 * k), -1.5 - .3 * k, -2.0 - .45 * k), 1.0, wm, 3 * k + d), d) for d in (-1, 1) for k in range(4)]; wolke((0, -1.4, -3.4), 1.3, wm, 40); bl = mat('#fff2a0', .4, emit=7); B = []
    for d in (-1, 1): e = empty((d * 2.3, 5, 4.6)); P = [(0, 0, 0), (d * .5, 0, -1.4), (-d * .1, 0, -1.6), (d * .7, 0, -3.4)]; [tube([P[i], P[i + 1]], [.13, .1], bl, e) for i in range(3)]; B.append(e)
    area((-4, -6, 5), (0, 0, 0), 2.8, 900, (1, .88, .62)); area((4, 3, 5), (0, 0, 0), 2.5, 1300, (.7, .6, 1)); FL = area((0, -5, 6), (0, 0, 0), 5, 10, (1, .97, .8)); world((.14, .11, .28), 1); camera(33, 6, 3.5); T0, BO, Z = TM[21]['start'], W(21, 'boy'), TM[21]['end']
    def f(t):
        inn = back(ramp(t, T0 - .1, T0 + .3)); m = talk(21, t); sx, sz = sh(t, T0 + .12, .08, .5); z.root.location = (0, 0, lerp(-3.5, -.1, inn)); look((sx, -6.4 + .3 * (t - T0), -.9 + sz), (0, 0, -.45)); z.head.rotation_euler = (.05, .05 * sin(t * 6), 0); z.setface(0, -.25, .95, 1.06, brow=-.2, bz=.9, mund=m * 1.1, breit=1.6); arme(z, (-1.65, -.9, -.35 + .1 * sin(t * 12)), (1.65, -.9, -.35 + .1 * sin(t * 12 + 1)))
        for (w_, d) in WL: pass
        an = (int(t * 14) % 4 == 0) or T0 + .02 < t < T0 + .16; [setattr(q, 'hide_render', not an) for e in B for q in e.children]; FL.data.energy = 900 if an else 10
    return f
UP = W(22, 'no') - .1
@shot('u', TM[22]['start'], UP)
def u_():
    himmel(); h = Herc(**GOTT); H = empty(); wc = mat('#ffffff', .9, sss=.6, emit=.1); C_ = wolke((0, 0, 0), 1.25, wc, 77) + [ball((d * k * .75, -.7, -.1 * k), .72, wc) for d in (-1, 1) for k in (1, 2)] + [ball((0, -.7, 0), .72, wc)] + [ball((0, -.8, -.45), .78, wc)]; gs = mat('#ffcf3a', .3, emit=2.2)
    for o in C_: o.parent = H
    sp = [ball((0, 0, 0), .1, gs) for _ in range(34)]; camera(34, 9, 5); T0 = TM[22]['start']
    def f(t):
        k = eo(ramp(t, T0 - .1, UP)); z = lerp(-6.5, .9, k); h.root.location = (0, .3, z); h.root.scale = (.9,) * 3; H.location = (0, .3, z - 4.1); [(setattr(o, 'location', (2.3 * cos(i * 2.4 + t * 2), .3 + 1.6 * sin(i * 2.4 + t * 2), z - 5 + ((i * .31 + t * .9) % 1) * 7)), setattr(o, 'scale', (.13 * abs(sin(t * 9 + i)) + .01,) * 3)) for i, o in enumerate(sp)]; look((.7 - .5 * k, -11, lerp(-1.6, .1, k)), (0, 0, lerp(-1.6, -.75, k))); h.head.rotation_euler = (0, .1 * sin(t * 9), 0); h.setface(0, .5, 1, 1.08, brow=-.6, bz=1, mund=.75, breit=1.3); arme(h, (-1.5, -.3, .5 + .15 * sin(t * 14)), (1.5, -.3, .5 + .15 * cos(t * 14)), (-1.7, 0, -.4), (1.7, 0, -.4))
    return f
@shot('U', UP, TM[22]['end'])
def U_():
    himmel(); h = Herc(**GOTT); camera(38, 8, 4); SA, NM = W(22, 'safe'), W(22, 'no', 1)
    def f(t):
        u = ramp(t, UP, TM[22]['end']); k = back(ramp(t, SA - .15, SA + .1)); look((lerp(-.6, .4, u), lerp(-9.0, -7.6, ez(u)), .1), (0, 0, -1.0)); h.root.location.z = .12 * abs(sin(t * 8)) + .25 * sin(pi * ramp(t, SA - .1, SA + .3)); p = .5 + .5 * sin(t * 16); d_ = Vector((-.55, -1.2, -1.45 + .12 * p)); e_ = Vector((.55, -1.2, -1.45 + .12 * (1 - p)))
        h.setarm(0, d_.lerp(Vector((-1.5, -.3, .65)), k), Vector((-1.45, -.4, -1.3)).lerp(Vector((-1.75, 0, -.35)), k)); h.setarm(1, e_.lerp(Vector((1.5, -.3, .65)), k), Vector((1.45, -.4, -1.3)).lerp(Vector((1.75, 0, -.35)), k)); h.head.rotation_euler = (.18 * (1 - k), .08 * sin(t * 8), 0); h.setface(0, -.75 * (1 - k), lerp(.85, .5, k), 1.05, brow=-.3, bz=.7, mund=lerp(.3, .8, k), breit=1.55)
    return f
@shot('v', TM[23]['start'], TM[23]['end'])
def v_():
    himmel(); h = Herc(**GOTT); camera(50, 5, 2.6); D_, T0 = W(23, 'up'), TM[23]['start']
    def f(t):
        k = ez(ramp(t, D_ - .12, D_ + .2)); look((.1, -5.6 + .3 * (t - T0), .0), (0, 0, lerp(-.05, .12, k))); h.setface(0, lerp(0, .95, k), 1, 1.1, brow=-.6, bz=lerp(.6, 1.3, k), mund=lerp(.35, .12, k), breit=lerp(1.4, .6, k)); h.head.rotation_euler = (-.20 * k, .025 * sin(t * 30) * k, 0); arme(h, (-1.5, -.3, -1.5), (1.5, -.3, -1.5))
    return f
@shot('x', TM[24]['start'], END)
def x_():
    ball((0, 26, 0), (36, 2, 28), mat('#101a4a', .9, emit=.5)); ball((3, 23.5, -3), (13, 1, 6), mat('#2a2470', .9, emit=.4)); rr = random.Random(12); sm = mat('#ffffff', .5, emit=7); st = [ball((rr.uniform(-8, 8), 20, rr.uniform(-12, 12)), rr.uniform(.03, .09), sm) for _ in range(110)]; hy = HydraHead((2.2, 3, -6.5), 1, 2.35, '#2c5fd8', .22); by = [ball((0, 0, 0), .13, mat('#fff3b0', .5, emit=8)) for _ in range(9)]; K_ = [HydraHead((x, 5, -7), i + 3, .95, '#2850b8', .16) for i, x in enumerate((-3.4, -2.6, -1.2, .4, 1.6, 3.0, 4.2, 5))]
    h = Herc(**GOTT); h.root.scale = (.5,) * 3; h.root.rotation_euler = (0, 0, pi); wm = mat('#c8d4ff', .9, sss=.5); [wolke((x, -2.8, -5.0), .75, wm, i) for i, x in enumerate((-2.2, -.7, .9, 2.4))]; area((-4, -5, 5), (0, 0, 0), 3, 900, (.75, .85, 1)); area((4, 5, 5), (0, 0, 0), 3, 1100, (.6, .5, 1)); area((0, -9, -3), (0, -2, -4), 2, 160, (1, .85, .6)); world((.06, .08, .22), 1); camera(34, 10, 8); T0, RE = TM[24]['start'], W(24, 'remember')
    def f(t):
        inn = back(ramp(t, T0 - .1, T0 + .45)); m = talk(24, t); u = ramp(t, T0, END); pos = (.1 + .2 * sin(t * 1.6), 1.2, lerp(-7, 1.15, inn) + .1 * sin(t * 3)); hy.set(pos, (pos[0] * .4, -12, -2.0), m, t, .95); wi = ramp(t, RE + .55, RE + .65) - ramp(t, RE + .9, RE + 1.0); hy.eyes[0].set(0, 0, lerp(.95, .02, wi)); hy.h.rotation_euler.y += .08 * sin(t * 4)
        P = [p.co.copy() for p in hy.neck.data.splines[0].bezier_points]
        for i, b_ in enumerate(by): a = i / 8 * 3.999; j = int(a); b_.location = P[j].lerp(P[j + 1], a - j) + Vector((0, -.95, 0)); b_.scale = (.12 + .05 * sin(t * 8 + i * 1.7),) * 3
        for i, q in enumerate(K_): x = (-2.7, -2.75, -2.2, -.85, .75, 2.2, 2.85, 2.8)[i]; z_ = (-1.2, .9, 3.0, 4.0, 4.1, 3.2, 1.2, -.9)[i]; q.set((x + .15 * sin(t * 2 + i), 4.5, lerp(-8, z_, back(ramp(t, T0 + .2 + .07 * i, T0 + .6 + .07 * i)))), (x * .4, -12, -2), .3 + .4 * abs(sin(t * 6 + i)) * (t > RE), t, .7)
        h.root.location = (-.1, -2.6, -2.75 + .03 * sin(t * 30)); arme(h, (-1.6, -.4, .1 + .1 * sin(t * 25)), (1.6, -.4, .1 + .1 * cos(t * 25))); h.head.rotation_euler = (-.35, 0, 0); look((.0, -11.5 + .9 * u, -1.6), (0, 0, -.55))
    return f
