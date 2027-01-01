from szene import *
V = Vector; B0 = lambda i: TM[i]['start']; B1 = lambda i: TM[i]['end']
def du(hut_=True, federn=0):   # Major Meredith = Zuschauer, Khaki-Uniform, Schlapphut OHNE Federn
    p = Herc(monster=False, kranz=False, beard=False, hair='#7a4a24', skin='#e8b088', iris='#4a8a5a', stoff='#a88c54', hose='#8a7244', schuh='#4a2a18'); schnurrbart(p, .5, .06); jacke(p, knopf='#e0b040', epauletten='#8a7244', guertel='#5a3018')
    if hut_: p.hut = schlapphut(p, federn=federn)
    return p
def farmer(): p = Herc(monster=False, kranz=False, beard=True, hair='#b5662e', skin='#e0a078', iris='#4f86c4', stoff='#c8503c', hose='#4a5f86'); hut(p, 'stroh', '#e8c870', '#7a4a2a'); return p
def minister(): p = Herc(monster=False, kranz=False, beard=False, hair='#d9d6d0', skin='#eab79a', iris='#4a6a8a', stoff='#33384a', hose='#2a2d3a'); schnurrbart(p, .62, .12); jacke(p, knopf='#d8b040', revers='#232736'); return p
def politiker(): p = Herc(monster=False, kranz=False, beard=False, hair='#3a2a22', skin='#e2a884', iris='#5a3a1c', stoff='#6a4a3a', hose='#4a342a'); brille(p); jacke(p, knopf='#2a1a14', revers='#4f3528'); return p
def steh(E_, x=0, y=0): E_.root.location = (x, y, -4.2 + 5.6 * E_.k)
def sand(y=-1.6, z=-2.9, n=5, x0=0): m = [mat(c, .9, sss=.4, bump=12) for c in ('#cdb07a', '#bfa068')]; [ball((x0 + (i - (n - 1) / 2) * 1.15 + (r % 2) * .5, y, z - .62 * r), (.68, .42, .38), m[(i + r) % 2]) for r in range(3) for i in range(n)]
def herde(n, xr, yr, rot=0, seed=1, k=(.9, 1.15), streu=.25):
    r = random.Random(seed); return [EmuKlein((r.uniform(*xr), yr[0] + (yr[1] - yr[0]) * (i + r.random()) / n, -4.25), rot + r.uniform(-streu, streu), r.uniform(*k), seed * 50 + i) for i in range(n)]
# ---- 0 / 25: Schlussbild = Anfangsbild ----
def stellung():
    outback(vorn=2.5); p = du(); p.root.location = (-.72, 0, -.7); sand(-1.75, -2.95, 6); g, kn, _ = lewis(None, .78); g.location = (-.1, -1.75, -1.75); g.rotation_euler = (0, 0, .0); e = Emu(1.0, 3); return p, g, kn, e
BILD = ((.15, -10.2, .25), (.05, 0, -.1))
def emu_da(e, k): steh(e, lerp(4.2, 1.35, k), 1.0); e.root.location.z = .95; e.root.rotation_euler = (0, 0, -.12)
@shot('a', 0, B1(0))
def _():
    p, g, kn, e = stellung(); H = herde(7, (-5, 5), (4, 9), pi / 2, 4); camera(39, 10, 7); MG, WI = W(0, 'machine'), W(0, 'winning')
    def f(t):
        fe = MG - .1 <= t < MG + .75; k = back(ramp(t, WI - .2, WI + .1)); sx = .05 * sin(t * 90) * fe; a, b = BILD; look((a[0] + sx, a[1] + .5 * ramp(t, 0, 1.2), a[2]), b); g.rotation_euler = (0, .03 * sin(t * 80) * fe, .0); kn.scale = ((.8 + .4 * sin(t * 70)) if fe and int(t * 30) % 2 else .001,) * 3
        p.setface(lerp(-.5, .9, k), lerp(0, .5, k), 1, 1.12, brow=-.6, bz=1, mund=.5 + .4 * abs(sin(t * 12)), breit=1.3); p.head.rotation_euler = (0, .04 * sin(t * 40), lerp(-.2, .35, k)); arme(p, (-.35, -1.7, -.2), (1.0, -1.7, -.25)); emu_da(e, 1); e.hals(-.1, -.1 + .1 * sin(t * 6), 0, (.12, .1, -.35)); e.set(.1 + .25 * k, -.7, -.5, .75, brow=.2, big=1.05)
        for i, q in enumerate(H): q.set(t); q.r.location.x = (i * 1.7 + 5.5 * t) % 13 - 6.5
    return f
L1 = W(1, 'lovely') - .05
@shot('b', B0(1), L1)
def _():
    outback(vorn=1); e = Emu(1.2, 3); camera(46, 6, 4)
    def f(t): m = talk(1, t); u = ramp(t, B0(1), L1); look((.5 - .3 * u, -7.6 + .7 * u, .15), (0, 0, -.1)); e.hals(0, .05 * sin(t * 9), 0, (.05, .08 * sin(t * 7), .22)); e.set(m, 0, .05, .85, brow=-.3, bz=.5, big=1.08)
    return f
@shot('c', L1, B1(1))
def _():
    p, g, kn, e = stellung(); camera(44, 9, 7); HA = W(1, 'hat')
    def f(t): m = talk(1, t); u = ramp(t, L1, B1(1)); k = ez(ramp(t, HA - .2, HA)); look((.2, -9.6 + .6 * u, .5), (.1, 0, .25)); emu_da(e, 1); e.hals(lerp(-.1, -.28, k), lerp(.2, .12, k), -.2 * k, (.2, .1, lerp(-.3, -.65, k))); e.set(m, -.7, -.5, .8, brow=-.2, bz=.4); p.setface(.95, .6, lerp(.9, .5, k), 1.05, brow=.5 * k, bz=.3, mund=.06, breit=.7); p.head.rotation_euler = (0, .05, .15); arme(p, (-.35, -1.7, -.2), (1.0, -1.7, -.25))
    return f
@shot('d', B0(2), B1(2))
def _():
    outback(vorn=3); p = du(); camera(44, 6, 3); H = herde(4, (-5, 5), (3, 5), -pi / 2, 9); BI = W(2, 'birds')
    def f(t):
        k = ez(ramp(t, BI - .1, BI + .05)); u = ramp(t, B0(2), B1(2)); sx, sz = sh(t, BI, .08, .35); look((sx, lerp(-7.4, -6.0, u), .15 + sz), (0, 0, -.1)); p.setface(0, lerp(.3, 0, k), 1, 1.1 + .05 * k, brow=-.8, bz=1, mund=.25 + .6 * k, breit=1.1); p.head.rotation_euler = (0, .1 * sin(t * 6), 0); arme(p, (-1.35, -1.0, -.45 - .1 * k), (1.35, -1.0, -.45 - .1 * k))
        for i, q in enumerate(H): q.set(t); q.r.location.x = 5 - (i * 2.6 + 6 * t) % 11
    return f
# ---- 3-5 Rückblende ----
E1 = W(3, 'twenty') - .05
@shot('e', B0(3), E1)
def _():
    outback(vorn=-.4); p = farmer(); camera(36, 9, 6); hs = mat('#e8dcc0', .8, bump=4); ro = mat('#9a4a34', .6); box((5.5, 17, -2.4), (5, 3, 3.6), hs); box((5.5, 15.4, -.3), (5.8, 4.4, .25), ro, rot=(-.25, 0, 0)); [tube([(x, 13.6, -4.3), (x, 13.6, -2), (x, 13.6, -.6)], .1, hs) for x in (3.3, 5.5, 7.7)]; tube([(-3.6, 15, -4.3), (-3.6, 15, 0), (-3.6, 15, 4)], .14, mat('#7d868f', .4)); w = empty((-3.6, 14.7, 4)); [box((cos(a) * .85, 0, sin(a) * .85), (1.3, .05, .34), mat('#c9d2dc', .4), w, rot=(.4, -a, 0), bev=.02) for a in [j * pi / 4 for j in range(8)]]
    def f(t): k = eo(ramp(t, B0(3), B0(3) + .7)); look((lerp(3.5, .2, k), lerp(-13, -9.4, k), lerp(3, .5, k)), (0, 0, lerp(.6, .1, k))); w.rotation_euler = (0, t * 3, 0); p.root.location = (-.3, 0, -.5); p.setface(.3, 0, .8, 1.05, brow=-.2, bz=.5, mund=.35, breit=1.8); p.head.rotation_euler = (0, .06 * sin(t * 5), .15); arme(p, (-1.25, -.5, -1.45), (1.3, -.7, .1 + .15 * sin(t * 9)))
    return f
@shot('f', E1, B1(3))
def _():
    outback(vorn=-3); H = herde(17, (-5.5, 5.5), (1, 17), 0, 5, (1.0, 1.25)); e = Emu(.8, 3); camera(34, 12, 9)
    def f(t):
        s = t - E1; look((.3 - .3 * s, -9.5, lerp(-.6, .2, ramp(t, E1, B1(3)))), (0, 2, -1.1)); steh(e, .1, 1.5 - 1.3 * s); e.lauf(t, 11, .5); e.hals(0, .1 * sin(t * 11), 0, (.05, .1 * sin(t * 5.5), .15 * sin(t * 3))); e.set(.12, 0, 0, .7, brow=.6)
        for q in H: q.set(t, .75); q.r.location.y -= 0; q.r.location.z = -4.25
        for i, q in enumerate(H): q.y0 = getattr(q, 'y0', q.r.location.y); q.r.location.y = q.y0 - 1.5 * s
    return f
F1 = W(4, 'bring') - .06
@shot('g', B0(4), F1)
def _():
    outback(vorn=-2.3); e = Emu(1.05, 3); H = herde(4, (-4, 4), (4, 8), .4, 11); camera(42, 8, 5); BU = W(4, 'buffet')
    def f(t): m = talk(4, t); k = ez(ramp(t, BU - .1, BU + .1)); look((-.3, -8.4 + .4 * k, .2), (0, 0, -.25)); e.hals(0, .15 * k, 0, (-.1 * k, .1 * sin(t * 12), -.2)); e.set(m * 1.1, .1, .2, 1, brow=-.7, bz=1, big=1.1); [q.set(t, 0, 1) for q in H]
    return f
@shot('h', F1, B1(4))
def _():
    outback(vorn=-.5); e = Emu(.85, 3); steh(e, .9, 1.2); K = [EmuKlein((-2.0 + i * .95, -1.6 - .25 * (i % 2), -4.2), .25, .5, 30 + i) for i in range(4)]; camera(36, 9, 7)
    def f(t):
        m = talk(4, t); u = ramp(t, F1, B1(4)); look((-.3, -9.8, -.9), (.05, 0, -1.5)); e.hals(-.1, -.1, 0, (.25, .06 * sin(t * 9), -.35)); e.set(m, -.4, -.6, .85, brow=-.5, bz=.6)
        for i, q in enumerate(K): q.set(t * 1.2, 1); q.r.location.x = -2.6 + i * .95 + .7 * u; q.r.location.z = -4.2 + .35 * abs(sin(t * 9 + i))
    return f
I1 = W(5, 'so') - .05
@shot('i', B0(5), I1)
def _():
    outback(vorn=3); z = drahtzaun((0, 0, -4.2)); [setattr(c, 'location', V((c.location.x, 0, c.location.z + 4.2))) for c in z.children]; e = Emu(.95, 3); H = herde(6, (-4, 4), (3, 7), 0, 13, (1.1, 1.3)); camera(36, 10, 8); FE = W(5, 'fences')
    def f(t):
        k = ez(ramp(t, FE - .3, FE - .02)); sx, sz = sh(t, FE - .1, .13, .35); s = t - B0(5); look((.3 + sx, -10, -.2 + sz), (0, 0, -.9)); z.rotation_euler = (1.35 * k, 0, .0); steh(e, .1, lerp(3.2, -1.2, ramp(t, B0(5), I1))); e.lauf(t, 15, .7); e.hals(0, -.1, -.2, (.15, 0, .1 * sin(t * 9))); e.set(.5, 0, 0, .8, brow=1, bz=.2)
        for q in H: q.set(t); q.y0 = getattr(q, 'y0', q.r.location.y); q.r.location.y = q.y0 - 3.5 * s
    return f
@shot('j', I1, B1(5))
def _():
    outback(vorn=2); p = farmer(); camera(42, 6, 4); H = herde(4, (-3.4, 3.4), (3, 6), .5, 14); HE = W(5, 'help')
    def f(t): u = ramp(t, I1, B1(5)); k = ez(ramp(t, HE - .1, HE + .1)); look((-.2, lerp(-7.6, -6.5, u), .2), (0, 0, -.35)); p.setface(0, .1, 1, 1.12, brow=-1, bz=1.1, mund=.3 + .5 * k, breit=.9); p.head.rotation_euler = (-.05, .08 * sin(t * 8), 0); arme(p, (-.24, -1.5, -.72 + .06 * sin(t * 20)), (.24, -1.5, -.72 + .06 * sin(t * 20)), (-1.3, -.7, -1.1), (1.3, -.7, -1.1)); [q.set(t, 0, 1) for q in H]
    return f
# ---- 6-8 Auftrag ----
def depot(): raum('#6a7a5a', '#8a6a48', '#5a4a34', 'tag', 0, False); lights(1000)
J1, J2 = W(6, 'two') - .05, W(6, 'ten') - .06
@shot('k', B0(6), J1)
def _():
    outback(vorn=3); p = du(); camera(38, 8, 5); Y = W(6, 'you')
    def f(t): k = back(ramp(t, Y - .12, Y + .1)); u = ramp(t, B0(6), J1); sx, sz = sh(t, Y, .06, .3); look((lerp(1.6, .1, eo(u)) + sx, lerp(-9.5, -7.2, ez(u)), lerp(-1, .1, u) + sz), (0, 0, lerp(-1.2, -.2, ez(u)))); p.setface(0, .1, .9, 1.06, brow=.4, bz=.5, mund=.15, breit=1.7); arme(p, (-1.3, -.3, -1.75), V((1.3, -.6, -1.4)).lerp(V((1.1, -1.05, .42)), k), None, V((1.5, 0, -.9)).lerp(V((1.9, -.5, -.4)), k))
    return f
def kiste(loc, s_=(1.7, 1.0, .9), txt='AMMO'): e = empty(loc); h = mat('#8a6a3c', .7, bump=8); box((0, 0, 0), s_, h, e, bev=.05); [box((0, -s_[1] / 2 - .02, z * s_[2] * .38), (s_[0] * 1.02, .07, .12), mat('#6a4e2a', .7, bump=8), e, bev=.02) for z in (-1, 1)]; text3d(txt, .32, mat('#1f1a14', .7), e, (0, -s_[1] / 2 - .03, -.12)); return e
@shot('l', J1, J2)
def _():
    depot(); tisch((0, -.4, 0), 6.0, -1.3, None); g1, _, _ = lewis(None, .95); g2, _, _ = lewis(None, .95); camera(38, 8, 5)
    def f(t): u = ramp(t, J1, J2); look((lerp(-.7, .3, u), -8.0, 3.0), (-.1, 0, -.75)); a, b = back(ramp(t, J1, J1 + .22)), back(ramp(t, J1 + .3, J1 + .52)); g1.location = (.35, .75, lerp(5, -.33, a)); g2.location = (.35, -1.15, lerp(5, -.33, b)); g1.rotation_euler = g2.rotation_euler = (0, 0, .12)
    return f
@shot('m', J2, B1(6))
def _():
    depot(); [kiste((-1.35 + 1.85 * (i % 3) - .4 * (i // 3), .9 + .0 * i, -3.7 + .95 * (i // 3))) for i in range(12)]; p = du(); p.root.location = (0, -.5, -.1); go = mat('#e0a83a', .2, coat=1); P_ = [cone((0, 0, 0), .09, .5, go, r2=.07) for _ in range(26)]; camera(40, 7, 4)
    def f(t):
        u = ramp(t, J2, B1(6)); look((lerp(.6, 0, u), lerp(-8.4, -7.4, u), .2), (0, 0, -.5)); p.setface(0, -.1, .95, 1.1, brow=.2, bz=.6, mund=.6, breit=2.0); p.head.rotation_euler = (0, .07 * sin(t * 10), 0); arme(p, (-.75, -1.45, -.95), (.75, -1.45, -.95))
        for i, o in enumerate(P_): q = (t * 1.3 + i * .137) % 1; o.location = ((1 if i % 2 else -1) * (1.3 + .6 * abs(sin(i * 2.3))), -1.2 + .3 * cos(i), 3.2 - 5.6 * q); o.rotation_euler = (t * 6 + i, i, 0)
    return f
M1 = W(7, 'for') - .05
def buero(): raum('#7a2f34', '#7a4a2a', '#4a2a1a', None, 2); lights(1000); w, _ = wappen(None, .62); w.location = (-1.9, 3.75, 2.2)
@shot('n', B0(7), M1)
def _():
    buero(); p = minister(); tisch((0, -1.4, 0), 5.0, -2.2, None); camera(40, 7, 4)
    def f(t): m = talk(7, t); u = ramp(t, B0(7), M1); look((lerp(-.9, 0, u), -7.9 + .7 * u, .25), (0, 0, -.4)); p.setface(0, 0, .75, 1.05, brow=.5, bz=.6, mund=m, breit=1.3); p.head.rotation_euler = (-.06, .07 * sin(t * 7), .05); arme(p, (-1.3, -1.1, -1.3), (.95, -1.6, .15 + .12 * sin(t * 10)), None, (1.6, -.7, -.5))
    return f
@shot('o', M1, B1(7))
def _():
    buero(); p = minister(); h = empty((0, 0, 0)); d = du(True, 34); d.hut.parent = h; d.hut.location = (0, 0, 0); d.hut.scale = (.78,) * 3; d.root.location = (60, 0, 0); camera(40, 7, 4); HA = W(7, 'hats')
    def f(t): m = talk(7, t); u = ramp(t, M1, B1(7)); k = back(ramp(t, M1, M1 + .3)); look((.2, -7.6 + .5 * u, .2), (.1, 0, -.3)); h.location = (-.1, -1.75, lerp(-3.4, -1.75, k)); h.rotation_euler = (.1, .08 * sin(t * 8), .3); arme(p, (-1.15, -1.7, lerp(-2, -.85, k)), (.95, -1.9, lerp(-2, -1.0, k))); p.setface(.1, -.6, .8, 1.08, brow=-.3, bz=.9, mund=m, breit=1.6); p.head.rotation_euler = (.1, .05 * sin(t * 6), 0)
    return f
@shot('p', B0(8), B1(8))
def _():
    outback(vorn=1); e = Emu(1.25, 3); camera(46, 6, 4); HA = W(8, 'hat'); A = W(8, 'for')
    def f(t): m = talk(8, t); k = ez(ramp(t, A, HA)); sx, sz = sh(t, HA, .1, .4); look((sx, lerp(-8.0, -6.1, k), .2 + sz), (0, 0, 0)); e.hals(0, .1 + .1 * k, -.1 * k, (-.04, .07 * sin(t * 24) * m, .16)); e.set(m * 1.25, 0, 0, 1, brow=.4 + .6 * k, bz=1.2, big=1.12 + .1 * k)
    return f
# ---- 9-11 Damm ----
P1 = W(9, 'a', 1) - .05
@shot('q', B0(9), P1)
def _():
    outback(False, wasser=True); p = du(); p.root.location = (0, .3, -1.5); er = mat('#b55c32', .95, bump=5); [ball((x, -1.5, -3.5), (1.5, .8, 1.15), er) for x in (-2.6, -1.2, .3, 1.7, 3)]; gr = mat('#9aa05a', .8); r = random.Random(3); straehnen([[(x, -1.5, -2.6), (x + r.uniform(-.1, .1), -1.6, -2.1), (x + r.uniform(-.4, .4), -1.7, -1.6 + r.uniform(-.2, .3))] for x in [r.uniform(-3, 3) for _ in range(70)]], [.05, .045, .01], gr); g, _, _ = lewis(None, .8); g.location = (-.3, -1.6, -2.2); camera(40, 8, 5)
    def f(t): u = ramp(t, B0(9), P1); k = ez(ramp(t, B0(9) + .1, B0(9) + .5)); look((lerp(.8, .1, u), -8.6 + .5 * u, .1), (0, 0, -1.0)); p.root.location.z = lerp(-2.9, -1.35, k); p.setface(.8 * sin(t * 5), 0, .95, 1.1, brow=.5, bz=.4, mund=.06, breit=.7); p.head.rotation_euler = (.1, 0, .3 * sin(t * 5)); arme(p, (-.7, -1.35, -1.0), (.7, -1.35, -1.0))
    return f
@shot('r', P1, B1(9))
def _():
    outback(False, wasser=True); H = herde(20, (-6, 6), (3.5, 14), 0, 17, (1.0, 1.25), .3); e = Emu(.72, 3); camera(36, 12, 9)
    def f(t):
        s = t - P1; u = ramp(t, P1, B1(9)); look((lerp(-.8, .5, u), -9.6, .6), (0, 2, -1.3)); steh(e, -.1, 1.6 - 1.6 * u); e.lauf(t, 7, .4); e.hals(0, .05 * sin(t * 7), 0, (.1, 0, .5 * sin(t * 2.4))); e.set(.05, .5 * sin(t * 2.4), 0, .75, brow=-.2, bz=.3)
        for i, q in enumerate(H): q.y0 = getattr(q, 'y0', q.r.location.y); q.r.location.y = q.y0 - 1.4 * s; q.set(t * .6, .5, .0)
    return f
Q1, Q2_ = W(10, 'fire') - .08, W(10, 'and') - .05
@shot('s', B0(10), Q1)
def _():
    outback(False, wasser=True); p = du(); camera(52, 5, 2.6); C2 = W(10, 'closer', 1)
    def f(t): k = ez(ramp(t, C2 - .08, C2 + .05)); look((0, lerp(-6.2, -4.7, k), .12), (0, 0, .12)); p.setface(.1 * sin(t * 30), 0, lerp(.55, .75, k), 1.08, brow=.8, bz=.1, mund=.08, breit=.8); p.head.rotation_euler = (.05, .02 * sin(t * 30), 0); arme(p, (-.8, -1, -1.3), (.8, -1, -1.3))
    return f
@shot('t', Q1, Q2_)
def _():
    outback(False, wasser=True); p = du(); p.root.location = (1.0, .1, -.4); g, kn, _ = lewis(None, .92); g.location = (.55, -1.55, -1.35); sand(-1.5, -2.9, 6); camera(38, 9, 6)
    def f(t): sx, sz = .06 * sin(t * 95), .05 * cos(t * 83); look((-.3 + sx, -9.3, .2 + sz), (-.2, 0, -.5)); kn.scale = ((1.5 + .4 * sin(t * 60)) if int(t * 30) % 2 == 0 else .5,) * 3; g.location.x = .55 + .06 * sin(t * 90); p.setface(-.6, -.1, .6, 1.05, brow=.9, bz=0, mund=.7, breit=1.5); p.head.rotation_euler = (.05, .05 * sin(t * 70), -.3); arme(p, (-.6, -1.5, -.05), (.6, -1.5, -.1))
    return f
@shot('u', Q2_, B1(10))
def _():
    outback(False, wasser=True); p = du(); p.root.location = (.45, .1, -.3); g, kn, _ = lewis(None, .72); g.location = (.3, -1.7, -1.4); rm = mat('#8d8a88', .95, emit=.1); R_ = [ball((0, 0, 0), .001, rm) for _ in range(16)]; camera(36, 8, 5); JA = W(10, 'jams')
    def f(t):
        k = ez(ramp(t, JA - .05, JA + .12)); sx, sz = sh(t, JA, .07, .35); look((.1 + sx, lerp(-8.4, -7.3, k), .25 + sz), (.1, 0, -.4)); p.setface(-.2, lerp(-.5, 0, k), 1, 1.12 + .06 * k, brow=-.9 * k + .2, bz=1.1 * k, mund=.1 + .2 * k, breit=.7); p.head.rotation_euler = (.1 * (1 - k), 0, -.1); arme(p, (-.7, -1.65, -.25), (.6, -1.75, -.05 + .2 * abs(sin(t * 12)) * (1 - k)))
        for i, o in enumerate(R_): q = (t * 1.0 + i / 16) % 1; o.location = (-1.3 + (.05 + .22 * q) * sin(i * 2.4 + t), -1.75, -1.35 + 1.7 * q); o.scale = ((.07 + .22 * q) * (1 - q) * 1.5 * k + .001,) * 3
    return f
@shot('v', B0(11), B1(11))
def _():
    outback(vorn=2); e = Emu(1.1, 3); H = herde(6, (-4, 4), (3, 7), 0, 19); camera(44, 7, 5)
    def f(t):
        m = talk(11, t); u = ramp(t, B0(11), B1(11)); look((.3, lerp(-8.0, -6.9, u), .1), (0, 0, -.1)); e.hals(0, .15, 0, (-.15, .1 * sin(t * 20), .25)); e.set(m * 1.3, 0, .2, 1, brow=.5, bz=1, big=1.1)
        for i, q in enumerate(H): q.set(t); q.r.rotation_euler.z = (pi / 2 if i % 2 else -pi / 2); q.r.location.x += .0; q.x0 = getattr(q, 'x0', q.r.location.x); q.r.location.x = q.x0 + (1 if i % 2 else -1) * 5 * (t - B0(11))
    return f
# ---- 12-15 Laster ----
S1 = W(12, 'so') - .05
@shot('w', B0(12), S1)
def _():
    outback(False); n = 26; r = random.Random(23); H = []
    for i in range(n): a = i * 2 * pi / n + r.uniform(-.1, .1); q = EmuKlein((0, 0, -4.25), a + pi / 2, r.uniform(1.0, 1.25), 60 + i); q.a = a; q.v = r.uniform(1.2, 2.6); q.o = r.uniform(1.0, 3.2); H.append(q)
    p = du(); p.root.scale = (.6,) * 3; p.root.location = (0, 1, -1.8); camera(36, 13, 10)
    def f(t):
        s = t - B0(12); look((.2, -8.8, 7.4), (0, .9, -2.4)); p.setface(.9 * sin(t * 9), .2, 1, 1.15, brow=-.9, bz=1, mund=.6, breit=1); p.head.rotation_euler = (-.3, 0, .8 * sin(t * 6)); arme(p, (-1.5, -.6, -.3), (1.5, -.6, -.3))
        for q in H: d = q.o + q.v * s + 1.3; q.r.location = (cos(q.a) * d, 1 + sin(q.a) * d, -4.25); q.set(t)
    return f
def fahrt(mitp=True, farbe='#5f7a4a'):
    L, WL = laster(None, farbe); g, kn, _ = lewis(L, .8); g.location = (1.5, -.2, 1.3); g.rotation_euler = (0, 0, 0); [tube([(1.5 + d * .35, y, .2), (1.5, 0, .7), (1.5, -.1, 1.1)], .07, mat('#2f343d', .4), L) for d, y in ((-1, -.3), (1, -.3), (0, .4))]; p = None
    if mitp: p = du(); p.root.parent = L; p.root.scale = (.62,) * 3; p.root.location = (2.4, .25, 2.3)
    return L, WL, g, kn, p
@shot('x', S1, B1(12))
def _():
    outback(False); L, WL, g, kn, p = fahrt(); L.location = (-1.6, .3, -2.75); s_ = empty((0, 0, 0), p.hand[0]); m = mat('#c9d2dc', .25, coat=1); tube([(0, 0, .1), (0, 0, .5), (0, 0, 1.0)], .09, m, s_); ball((0, 0, 1.1), (.22, .1, .2), m, s_); camera(38, 9, 6); TR = W(12, 'truck')
    def f(t): u = ramp(t, S1, B1(12)); sx, sz = sh(t, TR, .06, .3); look((lerp(-1.4, .5, eo(u)) + sx, lerp(-10.5, -8.2, eo(u)), .7 + sz), (lerp(-.6, .2, u), 0, -.7)); p.setface(-.4, -.4, .9, 1.1, brow=.2, bz=.6, mund=.5, breit=1.9); p.head.rotation_euler = (.1, 0, -.3); arme(p, (-.95, -1.3, -.75), (1.1, -1.2, -.9)); s_.rotation_euler = (0, -.5 + .6 * sin(t * 13), 0)
    return f
T1 = W(13, 'you') - .06
@shot('y', B0(13), T1)
def _():
    outback(vorn=2); e = Emu(1.15, 3); camera(46, 6, 4); DO = W(13, "don't")
    def f(t): u = ramp(t, B0(13), T1); k = ramp(t, DO - .05, DO + .1); look((-.3, -7.4 + .7 * u, .1), (0, 0, -.05)); e.hals(0, 0, 0, (.02, .05 * sin(t * 15), .15 + .45 * k * sin((t - DO) * 15))); e.set(.12, 0, 0, lerp(1, .6, k), brow=-.7, bz=.8, big=1.08)
    return f
@shot('z', T1, B1(13))
def _():
    outback(False); L, WL, g, kn, p = fahrt(); L.location = (-2.1, 0, -2.75); camera(46, 8, 5); DO = W(13, 'do', 1)
    def f(t): k = back(ramp(t, DO - .1, DO + .1)); look((.3, -8.0 + .4 * k, .2), (.2, 0, -.35)); p.setface(0, 0, .75, 1.08, brow=.2, bz=.6, mund=.55, breit=2.1); p.head.rotation_euler = (.12 * sin(t * 16), 0, 0); arme(p, (-.9, -1.2, -.95), V((1.2, -.9, -1.0)).lerp(V((1.3, -1.1, .3)), k))
    return f
U1 = W(14, 'it') - .06
staub = lambda n=14: [ball((0, 0, 0), .001, mat('#d99a6a', .95, sss=.4)) for _ in range(n)]
def staub_set(S_, t, x, z=-3.9, y=-.6, v=5):
    for i, o in enumerate(S_): q = (t * 1.5 + i / len(S_)) % 1; o.location = (x + v * q, y + .5 * sin(i * 3), z + .9 * q + .25 * sin(i * 2)); o.scale = ((.15 + .7 * q) * (1 - q) ** .5 + .001,) * 3
def buschlauf(n=12): r = random.Random(6); return [(ball((0, 0, 0), (r.uniform(.3, .7), .4, r.uniform(.25, .5)), mat(('#9aa05a', '#b59a4a')[i % 2], .9, bump=6)), r.uniform(0, 26), r.choice((-3.2, 3.5, 5, 7))) for i in range(n)]
def busch_set(B_, t, v): [setattr(o, 'location', ((x + v * t) % 26 - 13, y, -4.15)) for o, x, y in B_]
@shot('A', B0(14), U1)
def _():
    outback(False); L, WL, g, kn, p = fahrt(); H = [EmuKlein((-4.6 - 1.5 * (i % 3), .2 + 1.3 * i, -4.25), -pi / 2, 1.15, 80 + i) for i in range(5)]; S_ = staub(); B_ = buschlauf(); camera(26, 12, 9)
    def f(t):
        u = ramp(t, B0(14), U1); look((lerp(.3, -.3, u), -10.2, -.7), (lerp(-.1, -.5, u), 0, -1.75)); L.location = (.35, 0, -2.72 + .22 * abs(sin(t * 15))); L.rotation_euler = (0, .07 * sin(t * 17), 0); [setattr(w, 'rotation_euler', (0, -t * 14, 0)) for w in WL]; p.setface(-.7, 0, 1, 1.12, brow=-.4, bz=.8, mund=.8, breit=1.5); p.head.rotation_euler = (0, .1 * sin(t * 19), -.5); arme(p, (-1.0, -1.1, -.9), (1.3, -.7, .1)); staub_set(S_, t, 4.2); busch_set(B_, t, 17)
        for i, q in enumerate(H): q.set(t * 1.3); q.r.location.x = -3.3 - 1.1 * i - .3 * u
    return f
@shot('B', U1, B1(14))
def _():
    outback(False); L, WL, g, kn, p = fahrt(); S_ = staub(8); B_ = buschlauf(); camera(44, 8, 5); SH = W(14, 'shoot')
    def f(t):
        q = abs(sin(t * 13)); look((.25 + .05 * sin(t * 31), -8.2, .25 + .08 * sin(t * 27)), (.15, 0, -.3)); L.location = (-2.1, 0, -2.85 + .4 * q); L.rotation_euler = (0, .12 * sin(t * 13 + 1), 0); p.root.location.z = 2.3 + .45 * abs(sin(t * 13 - .9)); g.rotation_euler = (0, .55 * sin(t * 19), .3 * sin(t * 15)); p.setface(.5 * sin(t * 23), .4 * cos(t * 19), 1, 1.15, brow=-.8, bz=1.1, mund=.7, breit=1.2); p.head.rotation_euler = (.15 * sin(t * 21), .28 * sin(t * 13), 0); p.hut.location.z = .72 + .35 * abs(sin(t * 13 - 1.4)); arme(p, (-1.0, -1.3, -.7 + .3 * sin(t * 19)), (1.1, -1.2, -.6 - .3 * sin(t * 19))); busch_set(B_, t, 17); staub_set(S_, t, 1.5, -3.6, -1.2)
    return f
@shot('C', B0(15), B1(15))
def _():
    outback(False); L, WL, g, kn, p = fahrt(); S_ = staub(8); B_ = buschlauf(); e = Emu(.95, 3); camera(38, 9, 6)
    def f(t):
        m = talk(15, t); u = ramp(t, B0(15), B1(15)); look((-.2, -9.6, .2), (-.1, 0, -.45)); e.root.location = (lerp(-.1, -.8, u), -1.3, .45); e.root.rotation_euler = (0, 0, -1.1); e.lauf(t, 20, .8); e.hals(0, .1 * sin(t * 20), 0, (.05, .05 * sin(t * 10), .95)); e.set(m * 1.1, .1, 0, .6, brow=.3, bz=.7); L.location = (.25, 2.6, -2.72 + .3 * abs(sin(t * 15))); L.rotation_euler = (0, .07 * sin(t * 17), 0); [setattr(w, 'rotation_euler', (0, -t * 14, 0)) for w in WL]; p.setface(-.5, -.3, 1, 1.12, brow=.8, bz=.3, mund=.3, breit=.8); p.head.rotation_euler = (0, .1 * sin(t * 15), -.2); arme(p, (-1.1, -1.1, -.9), (1.1, -1.1, -.9)); staub_set(S_, t, 3.5, -3.8, 1.5); busch_set(B_, t, 17)
    return f
# ---- 16-17 Erklärung ----
X1, X2 = W(16, 'they') - .06, W(16, 'and') - .05
@shot('D', B0(16), X1)
def _():
    outback(False); p = du(); st = mat('#c4784a', .9); r = random.Random(5); [ball((sin(a) * 1.0, -cos(a) * .93, z), (.14, .05, .1), st, p.head) for a, z in ((.75, -.25), (-.8, -.3), (.3, .55), (-.55, .62))]; camera(44, 6, 3)
    def f(t): u = ramp(t, B0(16), X1); look((0, -6.9 + .7 * u, .1), (0, 0, -.2)); p.setface(0, .2, .9, 1.1, brow=-1, bz=1, mund=.5, breit=.9); p.head.rotation_euler = (-.05, .1 * sin(t * 7), 0); arme(p, (-1.4, -1.0, -.4), (1.4, -1.0, -.4))
    return f
@shot('E', X1, X2)
def _():
    outback(vorn=4); G_ = []; camera(34, 12, 9)
    for j, (x, y, n) in enumerate(((-1.75, .2, 3), (1.75, 1.6, 3), (-.3, 9, 3))):
        for i in range(n): q = EmuKlein((x + .78 * (i - (n - 1) / 2), y + .9 * (i % 2), -4.25), .9 * (i - 1), 1.05, 100 + 10 * j + i); q.w_ = i == 1; q.j = j; G_.append(q)
    def f(t):
        u = ramp(t, X1, X2); look((lerp(-1.2, .6, u), -10.2, .6), (0, 2, -1.7))
        for q in G_: k = back(ramp(t, X1 + .12 * q.j, X1 + .12 * q.j + .25)); q.r.scale = ((1.15 if q.w_ else .72) * (1.25 if q.j == 2 else 1) * max(k, .001),) * 3; q.set(t, 0, 0 if q.w_ else 1); q.h.rotation_euler = (0, 0, .9 * sin(t * 5 + q.j)) if q.w_ else q.h.rotation_euler
    return f
@shot('F', X2, B1(16))
def _():
    outback(vorn=2); e = Emu(1.05, 3); go = mat('#e0a83a', .2, coat=1, emit=.1); K = [cone((0, 0, 0), .08, .32, go, r2=.05) for _ in range(14)]; camera(40, 8, 5)
    def f(t):
        u = ramp(t, X2, B1(16)); look((-.2, -8.8 + .6 * u, -.1), (0, 0, -.65)); e.hals(0, .06 * sin(t * 8), 0, (.05, .1 * sin(t * 6), .3)); e.set(.1 + .2 * (sin(t * 12) > 0), .3, -.3, .6, brow=-.1, bz=.3); e.root.location.x = .05 * sin(t * 60)
        for i, o in enumerate(K): q = (t * 2.1 + i * .31) % 1; a = -1.0 + .25 * (i % 9); z = -2.0 - .25 * (i % 4); H_ = V((.5 * sin(a), -.65, z)); o.location = V((-4.5, -2.5, z + .6)).lerp(H_, q / .45) if q < .45 else H_ + V((-1.6 * (q - .45) * 2 + .4 * (i % 3), -1.2 * (q - .45), 1.6 * (q - .45) - 5 * (q - .45) ** 2)); o.rotation_euler = (0, pi / 2 if q < .45 else t * 20 + i, 0)
    return f
@shot('G', B0(17), B1(17))
def _():
    outback(False); e = Emu(1.1, 3); h = hut(e, 'stahlhelm', '#5f6a4a'); h.scale = (.78,) * 3; h.location = (0, .12, .56); camera(38, 7, 5); TA, FE = W(17, 'tanks'), W(17, 'with'); S_ = staub(10)
    def f(t): k = ez(ramp(t, TA - .15, TA + .05)); k2 = ez(ramp(t, FE - .05, FE + .2)); sx, sz = sh(t, TA, .1, .4); look((lerp(0, -.7, k2) + sx, lerp(-9.8, -7.2, k) - 1.3 * k2, lerp(-1.0, -.7, k) + .5 * k2 + sz), (0, 0, lerp(-.3, .05, k) - .7 * k2)); e.root.rotation_euler = (0, 0, .55 * k2); e.hals(0, .1, 0, (.06, 0, -.5 * k2 + .12)); e.set(.05, 0, 0, .55, brow=1, bz=0); staub_set(S_, t, -2.4, -3.6, 1.5)
    return f
# ---- 18-21 Heimweg + Parlament ----
@shot('H', B0(18), B1(18))
def _():
    outback(vorn=4); p = du(); p.root.location = (-.2, -.6, -.55); k_ = geldkoffer(None, .5, False); box((0, 0, .36), (2.3, 1.5, .3), mat('#7a4424', .4, coat=.5, bump=8), k_, bev=.08); E_ = [Emu(.8, 3 + i) for i in range(2)]; camera(36, 9, 7); HO = W(18, 'home')
    for c in list(k_.children)[1:3]: c.hide_render = True
    def f(t):
        u = ramp(t, B0(18), B1(18)); look((lerp(-.5, .4, u), -9.9 + .5 * u, .25), (.05, 0, -.5)); q = .1 * abs(sin(t * 7)); p.root.location.z = -.55 + q; p.setface(-.1, -.5, .55, 1.05, brow=-1, bz=.3, mund=.08, breit=.7); p.head.rotation_euler = (.22, .08 * sin(t * 7), 0); arme(p, (-1.25, -.6, -1.7), (1.2, -.6, -1.6)); k_.location = (-1.5, -1.3, -2.75 + q)
        for i, e in enumerate(E_): e.root.location = ((-1.75, 1.85)[i], 2.3, .95); w = .25 * sin(t * 14 + i * 2); e.hals(0, .15 * abs(sin(t * 8 + i)), 0, (0, w, (.3, -.3)[i])); e.set(.5 + .4 * sin(t * 14 + i), (.3, -.3)[i], -.3, .5, brow=-.5, bz=.8)
    return f
def parlament(mitw=True):
    raum('#2f5a44', '#6a3f24', '#7a4a28', None, 0, False); gr = mat('#2f7a52', .5, coat=.4, bump=4)
    for x in (-3, -1, 1, 3): box((x, 2.9, -2.6), (1.9, .7, 2.0), gr, bev=.25)
    if mitw: w, E_ = wappen(None, .8); w.location = (0, 3.6, 2.6)
    lights(1050); area((0, 0, 7), (0, 3, 1), 3, 300, (1, .9, .75))
def medaille(k=1): e = empty(); e.scale = (k,) * 3; go = mat('#f0b436', .2, coat=1, emit=.1); b = mat('#c2203a', .6, sss=.4); cone((0, 0, 0), .8, .2, go, e, rot=(R(90), 0, 0), r2=.8, bev=.06); tube([(cos(a) * .66, -.12, sin(a) * .66) for a in [j * pi / 16 for j in range(33)]], .045, mat('#c98a20', .3, coat=1), e); [box((d * .32, .05, 1.25), (.42, .06, 1.4), b, e, rot=(0, d * .32, 0), bev=.02) for d in (-1, 1)]; text3d('1st', .6, mat('#8a5a10', .4), e, (0, -.12, -.22), .03); return e
Y1 = W(19, 'who') - .06
@shot('I', B0(19), Y1)
def _():
    parlament(); Q = [minister(), politiker(), Herc(monster=False, kranz=False, beard=True, hair='#8a8784', skin='#e2b596', iris='#6a4a2a', stoff='#3a4a6a', hose='#2a2d3a')]; jacke(Q[2], revers='#26324a'); [setattr(q.root, 'location', a) for q, a in zip(Q, ((-2.1, .8, -.5), (0, 0, -.9), (2.1, .8, -.5)))]; camera(38, 10, 8)
    def f(t):
        u = ramp(t, B0(19), Y1); look((lerp(1.4, 0, u), lerp(-11.6, -10.4, u), .9), (0, 0, .25))
        for i, q in enumerate(Q): q.setface((.6, 0, -.6)[i], 0, .9, 1.06, brow=-.4, bz=.7, mund=.25 + .5 * abs(sin(t * 10 + i * 2)), breit=1.2); q.head.rotation_euler = (0, .07 * sin(t * 6 + i), (.3, 0, -.3)[i]); arme(q, (-1.3, -.9, -.7 + .2 * sin(t * 7 + i)), (1.3, -.9, -.7 + .2 * sin(t * 8 + i)))
    return f
@shot('J', Y1, B1(19))
def _():
    parlament(False); m = medaille(1.15); ki = mat('#5a2f8a', .7, sss=.7); ball((0, .6, -2.1), (1.9, 1.0, .5), ki); st = mat('#fff3b0', .5, emit=1.5); S_ = [ball((0, 0, 0), .001, st) for _ in range(8)]; camera(44, 7, 5)
    def f(t):
        u = ramp(t, Y1, B1(19)); look((0, -7.6 + .7 * u, .3), (0, 0, .1)); m.location = (0, -.2, lerp(-.5, -.25, u)); m.rotation_euler = (0, 0, lerp(-1.3, .15, eo(u)))
        for i, o in enumerate(S_): a = i * pi / 4 + t; o.location = (cos(a) * 1.35, -.3, sin(a) * 1.35); o.scale = (.09 * abs(sin(t * 8 + i)) + .001,) * 3
    return f
Z1 = W(20, 'they') - .06
@shot('K', B0(20), Z1)
def _():
    parlament(False); p = politiker(); camera(44, 6, 3); EM = W(20, 'emus')
    def f(t): m = talk(20, t); k = back(ramp(t, EM - .1, EM + .1)); sx, sz = sh(t, EM, .07, .35); look((sx, lerp(-7.2, -6.2, k), .15 + sz), (0, 0, -.2)); p.setface(0, 0, .95, 1.1, brow=.4, bz=.9, mund=m * 1.2, breit=1.3); p.head.rotation_euler = (-.05, .05 * sin(t * 9), 0); arme(p, (-1.25, -.9, -1.0), V((1.2, -1, -1)).lerp(V((1.0, -1.3, .55)), k), None, (1.6, -.6, -.5))
    return f
@shot('L', Z1, B1(20))
def _():
    parlament(False); p = politiker(); e = Emu(.95, 3, True); camera(38, 9, 7); SO = W(20, 'so')
    def f(t): m = talk(20, t); u = ramp(t, Z1, B1(20)); look((lerp(.5, -.1, u), -10.4 + .8 * u, .5), (.05, 0, -.15)); p.root.location = (-1.15, 0, -.6); e.root.location = (1.15, .3, .95); p.setface(.3, .2, .85, 1.05, brow=-.2, bz=.7, mund=m * 1.1, breit=1.5); p.head.rotation_euler = (0, .06 * sin(t * 8), .15); arme(p, (-1.3, -.9, -.6 + .2 * sin(t * 9)), (1.25, -1.1, -.35), None, (1.3, -.5, -1.0)); e.hals(0, .12 * ez(u), 0, (-.08, .05 * sin(t * 5), -.2)); e.set(.06, -.4 * (1 - u), .1, .6, brow=-.4, bz=.5)
    return f
@shot('M', B0(21), B1(21))
def _():
    parlament(False); e = Emu(1.1, 3, True); camera(40, 8, 6)
    def f(t): m = talk(21, t); u = ramp(t, B0(21), B1(21)); look((.3, -8.9 + .6 * u, -.5), (0, 0, -1.15)); e.hals(0, .1 + .1 * m, 0, (-.12 * m, .12 * sin(t * 9), .15)); e.set(m * 1.25, 0, .2, .9, brow=-.5, bz=1, big=1.1)
    return f
# ---- 22-25 Schluss ----
A1, A2 = W(22, '986') - .08, W(22, 'almost') - .05
@shot('N', B0(22), A1)
def _():
    p, g, kn, e = stellung(); e.root.location = (40, 0, 0); st = mat('#c4784a', .9); [ball((sin(a) * 1.0, -cos(a) * .93, z), (.14, .05, .1), st, p.head) for a, z in ((.75, -.25), (-.8, -.3), (.3, .55))]; camera(42, 9, 6); MO = W(22, 'month')
    def f(t): fe = t > MO - .05; u = ramp(t, B0(22), A1); p.root.location.x = g.location.x = 0; g.location.x = .25; look((.3 + .05 * sin(t * 90) * fe, -9.0 + .5 * u, .2), (0, 0, -.45)); kn.scale = (1.1 if fe and int(t * 30) % 2 else .001,) * 3; p.setface(-.3, 0, .5, 1.05, brow=-.5, bz=.2, mund=.12, breit=.8); p.head.rotation_euler = (.12, .04 * sin(t * 50) * fe, 0); arme(p, (-.35, -1.7, -.2), (1.0, -1.7, -.25))
    return f
@shot('O', A1, A2)
def _():
    outback(vorn=1.0); H = herde(9, (-4.2, 4.2), (3, 9), 0, 29, (1.1, 1.3), 1.2); p = du(); p.root.location = (-1.05, 0, -.9); b = empty((1.12, -1.3, -.95)); box((0, 0, 0), (2.0, .12, 1.7), mat('#2f4a3c', .8), b, bev=.04); [box((0, -.02, z), (2.15, .16, .14), mat('#8a5f38', .6, bump=8), b, bev=.03) for z in (-.85, .85)]; [box((x, -.02, 0), (.14, .16, 1.8), mat('#8a5f38', .6, bump=8), b, bev=.03) for x in (-1.02, 1.02)]; text3d('986', .72, mat('#fbf7ee', .8, emit=.2), b, (0, -.08, .05)); text3d('of 20,000', .32, mat('#ffd86a', .8, emit=.2), b, (0, -.08, -.5)); camera(36, 9, 7)
    def f(t): u = ramp(t, A1, A2); look((lerp(-.3, .3, u), -10.0 + .5 * u, .5), (.05, 0, -.35)); b.rotation_euler = (0, .05 * sin(t * 6), -.1); p.setface(.5, -.1, .8, 1.06, brow=-.8, bz=.6, mund=.1, breit=.7); p.head.rotation_euler = (.05, .1, .25); arme(p, (-1.25, -.7, -1.3), (1.2, -1.2, -.9)); [q.set(t, 0, 1) for q in H]
    return f
@shot('P', A2, B1(22))
def _():
    outback(vorn=4); p = du(); p.root.location = (0, .3, -1.5); go = mat('#e0a83a', .22, coat=1); r = random.Random(31)
    for i in range(330): x = r.gauss(0, 1.5); h = 1.45 * math.exp(-(x / 1.7) ** 2); cone((x, -1.0 + r.uniform(-.7, .5), -4.2 + h * r.random() ** .5 + .25), .085, .5, go, rot=(r.uniform(0, 3), r.uniform(0, 3), 0), r2=.075, seg=10)
    F_ = [cone((0, 0, 0), .085, .5, go, r2=.075, seg=10) for _ in range(12)]; camera(40, 8, 5)
    def f(t):
        u = ramp(t, A2, B1(22)); look((lerp(.5, -.2, u), lerp(-7.8, -9.0, u), .1), (0, 0, -1.1)); p.setface(0, -.1, .7, 1.08, brow=-.9, bz=.5, mund=.1, breit=.7); p.head.rotation_euler = (.1, .05 * sin(t * 5), 0); arme(p, (-1.2, -1.0, -1.1), (1.2, -1.0, -1.1))
        for i, o in enumerate(F_): q = (t * 1.1 + i * .29) % 1; o.location = ((1 if i % 2 else -1) * (1.45 + .4 * abs(sin(i * 2.1))), -1.2, 3.5 - 6.5 * q); o.rotation_euler = (t * 7 + i, i, 0)
    return f
C1 = W(23, 'a') - .1
@shot('Q', B0(23), C1)
def _():
    outback(vorn=2); p = du(); H = herde(5, (-4, 4), (3, 7), .3, 37); camera(44, 6, 4)
    def f(t): u = ramp(t, B0(23), C1); look((.2, -6.9 + .4 * u, .1), (0, 0, -.22)); p.setface(.5, .5, .8, 1.08, brow=-.5, bz=.7, mund=.1, breit=.8); p.head.rotation_euler = (0, .18, .1); arme(p, (-1.2, -.9, -1.0), (.5, -1.4, -.75), None, (1.4, -.7, -1.0)); [q.set(t, 0, 1) for q in H]
    return f
@shot('R', C1, B1(23))
def _():
    outback(vorn=4); drahtzaun((0, -1.9, 0), 4.5, None, 4, 3.4); e = Emu(1.0, 3); H = herde(4, (-4, 4), (3, 6), 0, 41, (1.2, 1.4)); camera(40, 9, 7); FE = W(23, 'fence')
    def f(t): k = ramp(t, C1, FE); b = sh(t, FE, .12, .4); look((.15 + b[0], -9.6, .3 + b[1]), (0, 0, -.3)); e.root.location = (0, lerp(1.2, .15, k * k), .55); q = 1 if t > FE else 0; e.hals(0, 0, .25 * q * (1 - ramp(t, FE, FE + .25)), (0, .15 * q * sin(t * 20) * (1 - ramp(t, FE, FE + .5)), .2)); e.set(.35 * q, .0, 0, 1, brow=-.8 * q, bz=1 * q, big=1 + .12 * q); [x.set(t, .3) for x in H]
    return f
D1 = W(24, 'own') - .06
@shot('S', B0(24), D1)
def _():
    parlament(); p = du(); p.root.location = (-.1, -.3, -1.25); camera(36, 10, 9)
    def f(t): u = ramp(t, B0(24), D1); k = ez(ramp(t, B0(24) + .2, B0(24) + .5)); look((lerp(.5, .1, u), -10.8 + .7 * u, .9), (0, 0, .35)); p.setface(.2 * k, lerp(0, .9, k), 1, 1.1, brow=-.7, bz=1, mund=.15 + .4 * k, breit=.9); p.head.rotation_euler = (-.3 * k, 0, 0); arme(p, (-1.2, -.9, -1.0), V((1.2, -.9, -1.0)).lerp(V((1.55, -.5, .9)), k), None, (1.75, -.2, -.3))
    return f
@shot('T', D1, B1(24))
def _():
    parlament(False); w, E_ = wappen(None, 1.15); w.location = (0, 2.4, .5); camera(40, 9, 8); AR = W(24, 'arms'); e = Emu(.66, 3); E_.r.location = (60, 0, 0); e.root.parent = w; e.root.location = (1.95, -.1, 1.05); point((3.2, -1.2, 2.6), 90, (1, .95, .85), .5); e.root.scale = (.72,) * 3; e.root.rotation_euler = (0, 0, -.5)
    def f(t): u = ramp(t, D1, B1(24)); k = ez(ramp(t, AR - .1, AR + .1)); look((lerp(.2, 1.3, k), lerp(-8.4, -3.3, k), lerp(.6, 1.3, k)), (lerp(.15, 2.0, k), 2, lerp(.4, 1.3, k))); wi = ramp(t, AR + .12, AR + .2) - ramp(t, AR + .36, AR + .44); e.hals(0, 0, 0, (0, .12 * k, .45 * k)); e.set(.1 + .2 * k, 0, 0, .9, brow=-.3, bz=.6); e.eyes[1].set(0, 0, lerp(.9, .02, wi))
    return f
L2 = W(25, 'lovely') - .05
@shot('U', B0(25), L2)
def _():
    outback(vorn=1); e = Emu(1.2, 3); camera(46, 6, 4)
    def f(t): m = talk(25, t); u = ramp(t, B0(25), L2); look((-.5 + .3 * u, -7.5 + .7 * u, .15), (0, 0, -.1)); e.hals(0, .05 * sin(t * 9), 0, (.05, .08 * sin(t * 7), -.22)); e.set(m, 0, .05, .7, brow=.1, bz=.6, big=1.08)
    return f
@shot('V', L2, END + .1)
def _():
    p, g, kn, e = stellung(); H = herde(7, (-5, 5), (4, 9), pi / 2, 4); camera(39, 10, 7); HA = W(25, 'hat')
    def f(t):
        m = talk(25, t) if t < B1(25) - .3 else .08; u = ramp(t, L2, END); k = ez(ramp(t, HA + .2, END - .1)); a, b = BILD; look((a[0], lerp(-8.9, a[1], k), lerp(.5, a[2], k)), (b[0], 0, lerp(.25, b[2], k))); emu_da(e, 1); e.hals(-.1, -.1 + .1 * sin(t * 6), 0, (.12, .1, -.35)); e.set(m, -.7, -.5, .75, brow=.2, big=1.05)
        q = ez(ramp(t, HA + .5, HA + .9)); p.setface(lerp(.9, -.5, q), lerp(.5, 0, q), 1 - .5 * (1 - q), 1.05 + .07 * q, brow=lerp(.4, -.6, q), bz=q, mund=lerp(.06, .5, q), breit=lerp(.7, 1.3, q)); p.head.rotation_euler = (0, .03, lerp(.35, -.2, q)); arme(p, (-.35, -1.7, -.2), (1.0, -1.7, -.25))
        for i, x in enumerate(H): x.set(t); x.r.location.x = (i * 1.7 + 5.5 * (t - END)) % 13 - 6.5
    return f
