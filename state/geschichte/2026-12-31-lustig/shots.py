from szene import *
def du(muetze=True, **k):   # der Schrotthändler = Zuschauer
    p = Herc(monster=False, kranz=False, beard=False, hair='#8a4a22', skin='#e6b08c', iris='#4f86c4', stoff='#4f7fb0', hose='#5a4632'); schnurrbart(p, .55, -.12); jacke(p, knopf='#e9e4d4', schal='#d23a2a', guertel='#6a3d20')
    if muetze: schiebermuetze(p, '#8a7a50')
    return p
def lustig(hut_=False, mantel=False, beine=True):   # Narbe links, spitzer Schnurrbart, lange Koteletten, eleganter Anzug
    p = Herc(monster=False, kranz=False, beard=False, hair='#17110f', skin='#eabf9c', iris='#5a3a1c', stoff='#4a4656' if not mantel else '#3a3f58', hose='#2a2832' if beine else None, beine=beine); schnurrbart(p, .5, .2); jacke(p, knopf='#d8b040', revers='#24222c', reihen=2); q = mat('#c96a5a', .5); tube([(.62, -.80, -.12), (.72, -.72, -.3), (.74, -.64, -.46)], [.035, .045, .03], q, p.head)
    ball((-.5, -.86, -.62), (.14, .06, .12), mat('#ffffff', .7), p.body, rot=(0, .6, 0)); [tube([(d * .98, -.42, .1), (d * .99, -.44, -.2), (d * .92, -.48, -.42)], [.12, .11, .05], p.hr, p.head) for d in (-1, 1)]
    if hut_: hut(p, 'melone', '#2a2832', '#7a1f2b')
    return p
def flic(): p = Herc(monster=False, kranz=False, beard=False, hair='#5a3a20', skin='#e2a884', iris='#4f8a4a', stoff='#2a3f7a', hose='#1f2a4a'); schnurrbart(p, .6, .05); jacke(p, epauletten='#e9e4d4', guertel='#1a1a20'); hut(p, 'offizier', '#22356a', '#c23b2c'); return p
B0 = lambda i: TM[i]['start']; B1 = lambda i: TM[i]['end']
V = Vector
def wal(p, t, w=14, k=.7): q = k * sin(t * w); arme(p, (-1.35, -.5 - q, -1.0), (1.35, -.5 + q, -1.0))
# ---- 0: Platz, Turm dahinter ----
def platz():
    paris(); T = Turm(1.0); T.root.location = (.55, 3.0, 1.5); T.root.scale = (1.35,) * 3; p = du(); p.root.location = (-1.05, -1.2, -.95); z = zettel([('RECEIPT', .3, .26), ('1 x Eiffel Tower', .02, .19)], p.body, 1.85, 1.35, 'PAID'); return T, p, z
def bild0(t, u): return (lerp(.6, .1, u), lerp(-10.6, -9.6, u), .1), (.1, 0, .35)
@shot('a', 0, B1(0))
def _():
    T, p, z = platz(); camera(33, 9, 6); BO, SC = W(0, 'bought'), W(0, 'scrap')
    def f(t):
        u = ramp(t, 0, B1(0)); k = back(ramp(t, SC, SC + .15)); sx, sz = sh(t, SC, .12, .4); a, b = bild0(t, u); look((a[0] + sx, a[1], a[2] + sz), b); h = .1 * abs(sin(t * 11)); p.root.location.z = -.95 + h; z.location = (2.02, -1.0, 1.0 + .06 * sin(t * 12)); z.rotation_euler = (0, .08 * sin(t * 9), 0); arme(p, (-1.45, -.6, .35 + .15 * sin(t * 13)), (1.75, -.85, .25)); p.setface(0, 0, 1, 1.12, brow=-.3, bz=.9, mund=.5 + .4 * abs(sin(t * 9)), breit=1.6); p.head.rotation_euler = (0, .08 * sin(t * 8), 0)
        T.set(.1 + .8 * k, -.5, -.7, .7 + .3 * k, brow=lerp(.1, -.9, k), bz=1.4 * k, big=1 + .14 * k); T.root.rotation_euler = (.07, .03 * sin(t * 3), 0); T.arme(V((-1.75, -.5, -1.0)).lerp(V((-1.55, -.7, .3)), k), V((1.75, -.5, -1.0)).lerp(V((1.55, -.7, .3)), k))
    return f
def beinbild(s_=.5):   # Händler klammert an einem Turmbein
    paris(); T = Turm(1); T.root.location = (.3, .4, 0); p = du(); p.root.scale = (s_,) * 3; p.root.location = (-1.55, -1.5, -2.35); return T, p
O1 = W(1, 'get') - .06
@shot('b', B0(1), O1)
def _():
    paris(); T = Turm(1); camera(44, 6, 3); M_ = W(1, 'excuse')
    def f(t):
        m = talk(1, t); u = ramp(t, B0(1), O1); sx, sz = sh(t, M_, .08, .4); look((.2 - .3 * u + sx, lerp(-7.6, -5.7, u), .5 + sz), (0, 0, .15)); T.set(m * 1.2, 0, 0, .95, brow=.7, bz=.9, big=1.1, breit=1.2, q=.05 * sin(t * 20) * m); T.root.rotation_euler = (0, .06 * sin(t * 12), 0); T.arme((-1.0, -1.1, -.75), (1.7, -.6, .3 + .2 * sin(t * 15)))
    return f
@shot('c', O1, B1(1))
def _():
    T, p = beinbild(); camera(34, 9, 5); F_ = W(1, 'off')
    def f(t):
        m = talk(1, t); u = ramp(t, O1, B1(1)); look((lerp(-.9, -.4, u), -8.4 + .5 * u, -.6), (-.5, 0, -1.2)); q = .12 * sin(t * 26) * ramp(t, F_, F_ + .1); T.root.rotation_euler = (0, q * .4, 0); p.root.location.x = -1.75 + q; T.set(m * 1.2, -.6, -.9, .9, brow=1, bz=.2, breit=1.1); T.arme((-1.9, -.9, -1.5 + .25 * sin(t * 15)), (1.7, -.5, .1)); arme(p, (.2, -1.0, -.1), (1.3, -.6, -.5)); p.setface(.3, .8, 1, 1.15, brow=-1, bz=1.2, mund=.5, breit=.8); p.head.rotation_euler = (-.2, 0, .3); p.root.rotation_euler = (0, .25 + q, 0)
    return f
D2 = W(2, 'gone') - .06
@shot('d', B0(2), D2)
def _():
    paris(); p = du(); camera(42, 6, 3)
    def f(t): u = ramp(t, B0(2), D2); g = ez(ramp(t, B0(2) + .15, B0(2) + .4)); look((.2, -6.6 + .4 * u, .05), (0, 0, -.35)); p.setface(-.9 * g, 0, 1, 1.12, brow=-.7, bz=.8, mund=.3, breit=1.0); p.head.rotation_euler = (0, 0, -.5 * g); arme(p, (-1.3, -.9, -.7), (1.2, -1.0, -.7))
    return f
E2 = W(2, 'who') - .05
@shot('e', D2, E2)
def _():
    paris(); st = mat('#fff7e6', .9, emit=.3); S_ = [ball((0, 0, 0), .001, st) for _ in range(12)]; h = empty((0, 0, 0)); p = du(); hut(p, 'melone', '#2a2832', '#7a1f2b').parent = h; p.root.location = (30, 0, 0); camera(38, 8, 4)
    def f(t):
        u = ramp(t, D2, E2); look((.2, -7.5, -.4), (0, 0, -.9)); q = ramp(t, D2, D2 + .5); h.location = (0, 0, -.9 - 3.0 * q * q + .5 * sin(q * 3)); h.rotation_euler = (0, .7 * sin(t * 9) * (1 - q), 1.5 * q)
        for i, o in enumerate(S_): a = i * 2.4; r = eo(u) * 1.7; o.location = (cos(a) * r, sin(a) * .4, -1.4 + sin(a * 1.7) * r * 1.2); o.scale = (.62 * (1 - u) + .001,) * 3
    return f
@shot('f', E2, B1(2))
def _():
    raum('#2a3f5a', fenster=None, bilder=0); area((0, -3, 6), (0, 0, 0), 1.6, 1300, (1, .85, .6)); area((-3, -4, 1), (0, 0, -.2), 2, 160, (.6, .75, 1)); area((4, 2.5, 3), (0, 0, 0), 1.5, 900, (.4, .8, .7)); world((.03, .06, .1), 1); p = lustig(True); camera(46, 5, 2.6); WA = W(2, 'was')
    def f(t): u = ramp(t, E2, B1(2)); look((lerp(-.6, .1, u), lerp(-6.6, -5.0, ez(u)), .1), (0, 0, -.05)); k = ez(ramp(t, WA, WA + .2)); p.head.rotation_euler = (lerp(.35, 0, k), 0, lerp(.35, 0, k)); wi = ramp(t, WA + .45, WA + .52) - ramp(t, WA + .7, WA + .78); p.setface(0, 0, .7, 1.05, brow=.4, bz=.4, mund=.12, breit=1.9); p.eyes[1].set(0, 0, lerp(.7, .02, wi)); arme(p, (-1.2, -.9, -1.0), (lerp(1.0, .95, k), -1.15, lerp(.4, .95, k)), None, (1.6, -.4, -.3))
    return f
# ---- 3/4 Rückblende ----
G2 = W(3, 'you') - .06; G3 = W(3, 'a') - .05
@shot('g', B0(3), G2)
def _():
    paris(); T = Turm(1); T.root.location = (1.0, 7.5, 2.7); T.root.scale = (1.7,) * 3; camera(30, 12, 6); L_ = []
    for i, c in enumerate(('#c23b2c', '#2f5f8f')):   # Autos der 20er
        e = empty(); m = mat(c, .3, coat=.9); k_ = mat('#23242a', .5); box((0, 0, 0), (2.4, 1.0, .55), m, e, bev=.12); box((.35, 0, .6), (1.3, .95, .75), k_, e, bev=.15); box((.35, -.45, .62), (1.0, .1, .45), mat('#a9dcff', .1, coat=1), e, bev=.03); [cone((x, -.5, -.35), .36, .16, k_, e, rot=(R(90), 0, 0), r2=.36) for x in (-.8, .8)]; [cone((x, -.6, -.35), .16, .06, mat('#e9e4d4', .3), e, rot=(R(90), 0, 0), r2=.16) for x in (-.8, .8)]; ball((-1.22, -.25, .05), .15, mat('#fff0c0', .2, emit=1), e); L_.append(e)
    def f(t):
        u = ramp(t, B0(3), G2); k = eo(ramp(t, B0(3), B0(3) + .7)); look((lerp(4, -.2, k), lerp(-14, -10.8, k) + .6 * u, lerp(3.5, .6, k)), (.2, 0, .5)); T.set(.15, .6 * sin(t * 2), 0, .7, brow=-.2, bz=.6, breit=1.5); T.arme((-1.5, -.6, -.2 + .2 * sin(t * 5)), (1.4, -.8, .2 + .25 * sin(t * 6)))
        for i, e in enumerate(L_): e.location = ((3.8 - 2.4 * (t - B0(3))) if i == 0 else (-4.2 + 2.4 * (t - B0(3))), 1.5 * i - .5, -3.5 + .03 * abs(sin(t * 20))); e.rotation_euler = (0, 0, pi if i else 0); e.scale = (1.15,) * 3
    return f
def schrott(): r = random.Random(12); C = ('#8a5a3a', '#6a7078', '#a8643a', '#4f5862', '#c9862f'); [box((r.uniform(-5, 5), r.uniform(2.5, 5), -4 + r.uniform(0, 3.2)), (r.uniform(.5, 1.6), .5, r.uniform(.2, .6)), mat(C[k % 5], .45, coat=.3, bump=8), rot=(r.uniform(-.5, .5), r.uniform(-1.2, 1.2), 0), bev=.04) for k in range(44)]; [tube([(x + cos(a) * q, 2.3, -3.2 + sin(a) * q) for a in [j * pi / 10 for j in range(21)]], .14, mat('#6a7078', .4, coat=.4)) for x, q in ((-2.6, .9), (2.7, 1.0))]
@shot('h', G2, G3)
def _():
    paris(); schrott(); p = du(); e = empty((0, 0, 0), p.hand[1]); m = mat('#7d868f', .3, coat=.7); tube([(0, 0, .1), (.1, 0, .6), (.05, 0, 1.2)], .11, m, e); ball((.05, 0, 1.3), (.27, .12, .25), m, e); camera(37, 8, 4)
    def f(t): u = ramp(t, G2, G3); look((lerp(1.2, -.2, u), lerp(-8.6, -7.6, u), .2), (0, 0, -.6)); p.setface(.2, 0, .85, 1.06, brow=.1, bz=.4, mund=.3, breit=1.8); p.head.rotation_euler = (0, .1 * sin(t * 6), 0); arme(p, (-1.05, -.5, -1.35), (1.3, -1.0, -.1 + .1 * sin(t * 9)), (-1.6, .1, -.9)); e.rotation_euler = (0, .3 + .2 * sin(t * 9), 0)
    return f
@shot('i', G3, B1(3))
def _():
    paris(); schrott(); p = du(); um = umschlag(None, 1.0); camera(42, 6, 3); LE = W(3, 'letter')
    def f(t):
        u = ramp(t, G3, B1(3)); k = back(ramp(t, G3, LE + .1)); look((.1, lerp(-7.2, -6.0, u), 0), (0, 0, -.45)); um.location = V((3.4, -2.6, 1.6)).lerp(V((.1, -1.75, -.95)), k); um.rotation_euler = (-.1, 1.4 * (1 - k), .05 * sin(t * 10)); arme(p, (-.95, -1.55, -.35 - .0 * k), (1.05, -1.55, -.35)) ; p.setface(.1, -.75, 1, 1.12, brow=-.6, bz=1, mund=.35, breit=.7); p.head.rotation_euler = (.08, 0, 0)
    return f
H2 = W(4, 'the', 1) - .06
@shot('j', B0(4), H2)
def _():
    paris(); schrott(); p = du(); z = zettel([('REPUBLIQUE', .7, .22), ('FRANCAISE', .46, .22), ('TOP SECRET', .06, .26)], None, 2.0, 2.0); [ball((0 + d * .0, -.08, -.5), (.2, .05, .2), mat('#c2203a', .3, coat=.8), z) for d in (1,)]; camera(42, 6, 3)
    def f(t): u = ramp(t, B0(4), H2); look((lerp(-.4, .2, u), lerp(-6.9, -6.2, u), .1), (0, 0, -.45)); z.location = (0, -1.85, -1.55 + .03 * sin(t * 20)); arme(p, (-1.02, -1.8, -.55), (1.02, -1.8, -.55)); p.setface(0, lerp(-.8, .1, ez(ramp(t, B0(4) + .5, B0(4) + .75))), 1, 1.15, brow=-.8, bz=1.3, mund=.65, breit=1.3); p.head.rotation_euler = (0, .05 * sin(t * 30), 0)
    return f
@shot('k', H2, B1(4))
def _():
    hotel(); lights(1000); p = du(); camera(32, 9, 5); box((0, 1.0, -4.15), (3.4, 8, .08), mat('#b3202f', .9, sss=.6), bev=.02)
    def f(t): u = ramp(t, H2, B1(4)); look((lerp(-2.2, .8, u), lerp(-9.6, -8.6, u), lerp(-.4, .7, u)), (.1, 0, -.35)); p.setface(.7 * sin(t * 4), .5, 1, 1.15, brow=-.6, bz=1.2, mund=.7, breit=1.1); p.head.rotation_euler = (-.12, 0, .4 * sin(t * 4)); arme(p, (-.35, -1.1, -.75), (.35, -1.15, -.85))
    return f
# ---- 5-13 Hotelzimmer ----
@shot('l', B0(5), W(5, "we're") - .05)
def _():
    hotel(); lights(1000); p = lustig(); camera(40, 6, 3)
    def f(t): m = talk(5, t); u = ramp(t, B0(5), W(5, "we're")); look((lerp(1.0, .1, eo(u)), lerp(-7.6, -6.4, u), .1), (0, 0, -.45)); p.setface(0, 0, .7, 1.05, brow=-.5, bz=.4, mund=m * .9, breit=1.3); p.head.rotation_euler = (.03, .08 * sin(t * 4), .06 * sin(t * 3)); arme(p, (-1.35, -1.1, -.55 + .1 * sin(t * 5)), (1.35, -1.1, -.55 + .1 * sin(t * 5 + 1)))
    return f
@shot('m', W(5, "we're") - .05, B1(5))
def _():
    hotel(); lights(900); tisch((0, .1, 0), 5.0, -1.6); T = Turm(.55); T.root.location = (-.15, -.2, .72); sk = mat('#eabf9c', .5, sss=.35, bump=5); h = empty(); ball((0, 0, 0), (.42, .3, .36), sk, h); [ball(((k - 1.5) * .2, -.1, -.34), (.11, .13, .25), sk, h) for k in range(4)]; tube([(.1, .1, .1), (.9, .8, .9), (2.2, 1.6, 1.9)], [.26, .38, .5], mat('#4a4656', .85, sss=.6, bump=9), h); camera(42, 7, 3.4); D_ = W(5, 'down')
    def f(t):
        k = ez(ramp(t, D_ - .1, D_ + .12)); sx, sz = sh(t, D_, .1, .4); look((.2 + sx, -7.4, .9 + sz), (0, 0, lerp(.35, -.35, k))); h.location = (lerp(.25, 0, k), -.2, lerp(3.35, .82, k)); T.g.scale = (.55, .55, .55); T.set(.15 + .7 * k, 0, lerp(.9, .2, k), 1, brow=-1, bz=1.2, big=1 + .15 * k, q=-.55 * k); T.root.location.z = .66 - 1.24 * k; T.arme((-1.6, -.5, .5), (1.6, -.5, .5))
    return f
@shot('n', B0(6), B1(6))
def _():
    paris(); T = Turm(1); camera(46, 5, 2.6); H_ = W(6, 'who')
    def f(t): m = talk(6, t); k = ez(ramp(t, B0(6), H_ + .1)); sx, sz = sh(t, H_, .1, .5); look((sx, lerp(-7.0, -4.9, k), .3 + sz), (0, 0, .12)); T.set(m * 1.35, 0, 0, 1, brow=.9, bz=1, big=1.15, breit=1.3, q=.08 * sin(t * 24) * m); T.arme((-1.6, -.6, .55 + .1 * sin(t * 25)), (1.6, -.6, .55 - .1 * sin(t * 25)))
    return f
O2 = W(7, 'it', 1) - .05
@shot('o', B0(7), O2)
def _():
    hotel(); lights(); p = du(); camera(42, 6, 3)
    def f(t): u = ramp(t, B0(7), O2); look((-.2, -6.6 + .5 * u, .05), (0, 0, -.4)); p.setface(.5, .4, .8, 1.08, brow=-.5, bz=.7, mund=.12, breit=.8); p.head.rotation_euler = (0, .16 + .05 * sin(t * 7), .1); arme(p, (-1.2, -.9, -1.0), (.55, -1.35, -.72), None, (1.4, -.7, -1.0))
    return f
@shot('p', O2, B1(7))
def _():
    paris(); T = Turm(1); T.root.location = (0, .8, .2); schild = empty((0, -1.5, -1.62), None); box((0, 0, 0), (2.9, .12, 1.3), mat('#fff3d0', .7), schild, bev=.05); text3d('BUILT 1889', .36, mat('#2a2430', .6), schild, (0, -.08, .18)); text3d('FOR 20 YEARS', .36, mat('#d3202f', .5, emit=.15), schild, (0, -.08, -.35)); camera(36, 8, 4); Y = W(7, 'twenty')
    def f(t): u = ramp(t, O2, B1(7)); k = ez(ramp(t, Y, Y + .15)); look((lerp(.9, 0, u), lerp(-9.6, -8.2, u), .3), (0, 0, -.45)); schild.rotation_euler = (0, .05 * sin(t * 5), 0); schild.scale = (1 + .1 * k,) * 3; T.set(.1 + .1 * k, .8 * sin(t * 3), lerp(.2, .7, k), .8, brow=-.8, bz=.6, breit=.7); T.arme((-1.4, -2.3, -1.75), (1.4, -2.3, -1.75)); T.root.rotation_euler = (0, .03 * sin(t * 6), 0)
    return f
P2 = W(8, 'tell') - .05
@shot('q', B0(8), P2)
def _():
    hotel(); lights(1000); p = lustig(); tisch((0, -1.9, 0), 4.6, -2.1); T = Turm(.3); T.root.location = (.95, -2.0, -.84); camera(38, 7, 3.4); I_ = W(8, 'iron')
    def f(t): m = talk(8, t); u = ramp(t, B0(8), P2); look((lerp(-.7, .2, u), lerp(-8.6, -7.6, u), .4), (.1, 0, -.75)); p.setface(.35, -.4, .75, 1.05, brow=.3, bz=.5, mund=m, breit=1.4); p.head.rotation_euler = (.06, .05, .15); k = ez(ramp(t, I_ - .15, I_)) ; arme(p, (-1.2, -1.2, -.9), (1.05, -2.0, lerp(1.0, .62, k)), None, (1.65, -.7, .0)); T.set(.3, 0, .9, 1, brow=-1, bz=1, breit=.7); T.arme((-1.6, -.5, .3), (1.6, -.5, .3))
    return f
@shot('r', P2, B1(8))
def _():
    hotel(); lights(700, (1, .75, .5)); p = lustig(); camera(48, 5, 2.4)
    def f(t): m = talk(8, t); u = ramp(t, P2, B1(8)); look((.1, lerp(-6.2, -5.1, ez(u)), .0), (0, 0, -.12)); p.setface(0, 0, .6, 1.05, brow=.6, bz=.2, mund=m * .7, breit=1.0); p.head.rotation_euler = (.06, 0, .04 * sin(t * 6)); arme(p, (-1.2, -1.0, -1.2), (.42, -1.75, .32), None, (1.35, -.9, -.6))
    return f
Q2 = W(9, 'he') - .06
@shot('s', B0(9), Q2)
def _():
    hotel(); lights(800); p = du(); camera(46, 5, 2.6)
    def f(t): u = ramp(t, B0(9), Q2); look((lerp(.5, 0, u), lerp(-6.0, -5.0, u), .05), (0, 0, -.12)); p.setface(.55 * sin(t * 5), 0, .45, 1.05, brow=.8, bz=.2, mund=.1, breit=.7); p.head.rotation_euler = (0, .12, 0); arme(p, (-1.2, -1, -1.2), (1.2, -1, -1.2))
    return f
def zwei(t, a, b, na, nb): a.root.location = na; b.root.location = nb
@shot('t', Q2, B1(9))
def _():
    hotel(); lights(700, (1, .78, .55)); p, l = du(), lustig(); camera(38, 7, 3.6)
    def f(t):
        k = ez(ramp(t, Q2, B1(9) - .1)); look((.1, -8.0 + .5 * k, .1), (0, 0, -.55)); p.root.location = (-1.15, 0, 0); l.root.location = (lerp(2.1, 1.05, k), -.25, .05); l.root.rotation_euler = (0, -.16 * k, 0); l.setface(-.8, 0, .6, 1.05, brow=.3, bz=.3, mund=.12, breit=1.7); l.head.rotation_euler = (.05, 0, -.75 * k); p.setface(.85, 0, 1, 1.1, brow=-.7, bz=.9, mund=.2, breit=.7); p.head.rotation_euler = (0, -.08 * k, .3); arme(p, (-1.2, -.9, -1.2), (1.0, -.9, -1.2)); arme(l, (-.75, -1.15, -.35), (1.2, -.8, -1.2), (-1.2, -.4, -.7))
    return f
@shot('u', B0(10), B1(10))
def _():
    hotel(); lights(520, (1, .7, .45)); p = lustig(); camera(50, 4.5, 2.2); A = W(10, 'paid'); g = mat('#f0b436', .2, coat=1)
    def f(t): m = talk(10, t); u = ramp(t, B0(10), B1(10)); look((lerp(-.4, .1, u), lerp(-5.8, -4.9, ez(u)), .0), (.05, 0, -.18)); k = ez(ramp(t, A - .1, A + .1)); p.setface(lerp(-.8, 0, ramp(t, B0(10) + .3, B0(10) + .5)), -.1 * k, .6, 1.05, brow=lerp(-1, .5, k), bz=.6, mund=m * .75, breit=1.3); p.head.rotation_euler = (.05, .12, 0); q = .05 * sin(t * 28); arme(p, (-1.2, -.9, -1.2), (1.0, -1.75, -.52 + q), None, (1.55, -.7, -1.1))
    return f
R2_ = W(11, 'so') - .06
@shot('v', B0(11), R2_)
def _():
    hotel(); lights(); p = du(); camera(44, 5, 2.8); BR = W(11, 'bribe')
    def f(t): k = back(ramp(t, BR - .1, BR + .1)); sx, sz = sh(t, BR, .07, .35); look((sx, lerp(-6.6, -5.2, k), sz), (0, 0, -.25)); p.setface(0, 0, .5 + .5 * k, 1 + .15 * k, brow=-.8, bz=1.3 * k, mund=.1 + .75 * k, breit=1); arme(p, (-1.25, -1, lerp(-1.2, -.3, k)), (1.25, -1, lerp(-1.2, -.3, k)))
    return f
@shot('w', R2_, B1(11))
def _():
    hotel(); lights(1000); p = du(); camera(40, 6, 3); gl = mat('#ffe27a', .4, emit=1.3); G_ = [ball((0, 0, 0), .001, gl) for _ in range(10)]; K_ = empty((0, .5, 1.75)); [tube([(cos(a) * .85, sin(a) * .7, 0) for a in [j * pi / 12 for j in range(25)]], .08, gl, K_)]
    def f(t):
        u = ramp(t, R2_, B1(11)); look((lerp(.4, -.2, u), -7.2 + .5 * u, .2), (0, 0, -.25)); p.setface(0, .15, .75, 1.1, brow=-.3, bz=.9, mund=.6, breit=1.9); p.head.rotation_euler = (-.05, .12 * sin(t * 7), 0); arme(p, (-.28, -1.5, -.62), (.28, -1.5, -.62), (-1.3, -.7, -1.0), (1.3, -.7, -1.0)); K_.location.z = 1.75 + .06 * sin(t * 5); p.root.location.z = -.25
        for i, o in enumerate(G_): q = (t * .9 + i * .37) % 1; a = i * 2.51; o.location = (cos(a) * 1.8, -.4, sin(a) * 1.4 - .2); o.scale = (.1 * sin(pi * q) + .001,) * 3
    return f
S2, S3 = W(12, "don't", 1) - .05, W(12, 'you') - .05
@shot('x', B0(12), S2)
def _():
    hotel(); lights(); p = du(); k_ = geldkoffer(None, .62); camera(38, 7, 3.4)
    def f(t): u = ramp(t, B0(12), S2); look((lerp(.8, .2, u), lerp(-8.2, -7.4, u), .5), (0, 0, -.75)); k_.location = (0, -1.85, -1.75 + .04 * sin(t * 10)); arme(p, (-.95, -1.75, -1.0), (.95, -1.75, -1.0)); p.setface(0, -.6, .9, 1.1, brow=-.3, bz=.6, mund=.35, breit=1.6); p.head.rotation_euler = (.1, 0, 0)
    return f
@shot('y', S2, S3)
def _():
    paris(); T = Turm(1); camera(44, 5, 2.8)
    def f(t): u = ramp(t, S2, S3); sx, sz = sh(t, S2 + .08, .1, .5); look((sx, lerp(-6.8, -5.5, u), .35 + sz), (0, 0, .1)); T.set(.9 + .15 * sin(t * 22), 0, 0, 1, brow=-1, bz=1.3, big=1.12, breit=1.1); q = .45 * sin(t * 17); T.arme((-.95 - q * .6, -1.55, -1.0), (.95 - q * .6, -1.55, -1.0)); T.root.rotation_euler = (0, .09 * sin(t * 17), 0)
    return f
@shot('z', S3, B1(12))
def _():
    hotel(); lights(); p, l = du(), lustig(); k_ = geldkoffer(None, .6); camera(34, 8, 4); E_ = W(12, 'everything'); gm = mat('#8fc98a', .7); G_ = [box((0, 0, 0), (.42, .03, .24), gm, bev=.01) for _ in range(14)]
    def f(t):
        k = ez(ramp(t, S3, E_)); u = ramp(t, S3, B1(12)); sx, sz = sh(t, E_, .06, .4); look((.1 + sx, lerp(-9.4, -8.4, u), .5 + sz), (0, 0, -.7)); p.root.location = (-1.35, 0, 0); l.root.location = (1.35, 0, .05); k_.location = (lerp(-.7, .55, k), -1.7, -1.55); arme(p, (-.35, -1.6, -1.05), (lerp(1.2, 1.55, k), -1.55, -.8)); arme(l, (lerp(-1.5, -1.25, k), -1.55, -.75), (lerp(.6, .2, k), -1.6, -1.0)); p.setface(.4, -.4, .9, 1.08, brow=-.6, bz=.8, mund=.4, breit=1.7); p.head.rotation_euler = (0, 0, .4); l.setface(lerp(-.6, -.2, k), -.6, 1, 1.12, brow=.5, bz=.6, mund=.5, breit=1.9); l.head.rotation_euler = (.12, 0, -.35)
        for i, o in enumerate(G_): q = ramp(t, E_ - .05 + .02 * i, E_ + .75 + .02 * i); a = i * 2.4; o.location = V((lerp(-.7, .55, k), -1.75, -1.2)) + V((cos(a) * 1.5 * q, -.3 * q, 2.6 * q - 2.6 * q * q + .5 * sin(a) * q)); o.scale = (1 if 0 < q < 1 else .001,) * 3; o.rotation_euler = (t * 6 + i, t * 4, i)
    return f
@shot('A', B0(13), B1(13))
def _():
    hotel(); lights(1000); p, l = du(), lustig(); z = zettel([('RECEIPT', .3, .26), ('1 x Eiffel Tower', .02, .2)], None, 2.0, 1.35, 'PAID'); camera(36, 8, 4); YO = W(13, 'yours')
    def f(t): m = talk(13, t); u = ramp(t, B0(13), B1(13)); look((lerp(-.6, .3, u), lerp(-9.0, -7.9, u), .3), (0, 0, -.6)); p.root.location = (-1.2, 0, 0); l.root.location = (1.25, -.1, .05); z.location = (0, -2.1, -1.35 + .05 * sin(t * 9)); z.rotation_euler = (0, .06 * sin(t * 7), 0); arme(l, (-.35, -2.0, -1.05), (1.5, -.9, .0 + .1 * sin(t * 10)), (-1.2, -.9, -.9)); arme(p, (-1.4, -.8, -.1 + .1 * sin(t * 13)), (.35, -2.0, -1.05), None, (1.2, -.9, -.9)); l.setface(-.4, 0, .75, 1.05, brow=.2, bz=.7, mund=m * 1.1, breit=1.8); l.head.rotation_euler = (0, .1 * sin(t * 8), -.3); p.setface(.4, -.4, 1, 1.12, brow=-.6, bz=1, mund=.7, breit=1.7); p.head.rotation_euler = (0, .1 * sin(t * 9), .25)
    return f
A2 = W(14, "he's") - .06
@shot('B', B0(14), A2)
def _():
    paris(); T = Turm(1); T.root.location = (1.0, 2.5, .45); T.root.scale = (1.15,) * 3; p = du(); p.root.location = (-1.0, 0, -.45); camera(34, 9, 5); w = mat('#7d868f', .3, coat=.7); k_ = empty((0, 0, 0)); tube([(0, 0, .1), (.05, 0, .6), (.0, 0, 1.25)], .11, w, k_); ball((0, 0, 1.35), (.3, .13, .27), w, k_)
    def f(t): u = ramp(t, B0(14), A2); look((lerp(-.6, .4, u), -9.6 + .5 * u, .3), (-.05, 0, -.1)); k_.location = p.root.location + V((-1.25, -.95, -1.25)); k_.rotation_euler = (0, -.25, 0); arme(p, (-1.25, -1.0, -.25), (.95, -1.1, -.3 + .06 * sin(t * 18)), None, (1.5, -.4, -.8)); p.setface(-.1, .1, .85, 1.08, brow=-.4, bz=.6, mund=.3, breit=1.5); p.head.rotation_euler = (0, .08 * sin(t * 5), 0); T.set(.08, -.7, -.5, .5, brow=.5, breit=.7); T.arme((-1.0, -1.05, -1.0), (1.0, -1.1, -1.1)); T.root.rotation_euler = (.06, 0, 0)
    return f
@shot('C', A2, B1(14))
def _():
    paris(); L, WL = lok(); wa = empty((0, 0, 0), L); g = mat('#7a2a3a', .35, coat=.8); go = mat('#f0b436', .22, coat=1); box((2.0, .5, -.35), (3.4, 1.6, 1.4), g, wa, bev=.08); box((2.0, .5, 3.45), (3.9, 2.0, .3), g, wa, bev=.1); [box((x, 1.1, 1.8), (.22, .3, 3.2), g, wa, bev=.05) for x in (.4, 3.65)]; box((2.0, -.3, .4), (3.5, .12, .14), go, wa, bev=.03); l = lustig(True, beine=False); l.root.parent = L; [cone((x, -.42, -1.35), .55, .16, mat('#23242a', .4, coat=.6), L, rot=(R(90), 0, 0), r2=.55) for x in (1.2, 2.9)]; l.root.scale = (.92,) * 3; l.root.location = (2.45, .8, 1.35); k_ = geldkoffer(L, .42); k_.location = (.98, .05, .62); point((2.2, -3.2, 1.6), 260, (1, .9, .75), .5); rm = mat('#f2f0f4', .95, emit=.2); RA = [ball((0, 0, 0), .001, rm) for _ in range(12)]; [box((0, y, -4.0), (40, .14, .16), mat('#6a7078', .3, coat=.6), bev=.03) for y in (.0, 1.4)]; [box((x * 1.1, .7, -4.15), (.4, 2.6, .14), mat('#5a4030', .8), bev=.03) for x in range(-12, 13)]; camera(34, 9, 5)
    def f(t):
        s = t - A2; x = lerp(1.2, -2.6, ramp(t, A2, B1(14))); L.location = (x, .7, -2.0 + .04 * abs(sin(t * 22))); [setattr(w, 'rotation_euler', (0, -t * 9, 0)) for w in WL]; look((lerp(-.4, .2, ramp(t, A2, B1(14))), -9.8, -.3), (0, 0, -.9)); l.setface(-.5, .0, .7, 1.1, brow=.2, bz=.6, mund=.5, breit=1.9); l.head.rotation_euler = (0, .08 * sin(t * 9), -.15); arme(l, (-1.0, -1.1, -1.0), (1.45, -.8, .35 + .3 * sin(t * 13)))
        for i, o in enumerate(RA): q = (t * 1.1 + i / 12) % 1; o.location = (x - 3.3 + 4.2 * q, .8 + .2 * sin(i), -.2 + 2.6 * q + .2 * sin(i * 2)); o.scale = (.2 + .75 * q,) * 3 if q < .9 else (.001,) * 3
    return f
@shot('D', B0(15), B1(15))
def _():
    paris(); T = Turm(1); T.root.location = (.35, .4, 0); p = du(); p.root.scale = (.55,) * 3; p.root.location = (-1.25, -1.9, -2.2); camera(35, 8, 4); PO, WN = W(15, 'police'), W(15, 'walnut')
    def f(t):
        m = talk(15, t); u = ramp(t, B0(15), B1(15)); sx, sz = sh(t, PO, .07, .35); look((-.2 + sx, -9.2 + .7 * u, .0 + sz), (-.1, 0, -.85)); T.set(m * 1.25, -.6, -.7, .95, brow=1, bz=.5, big=1.05, breit=1.2); T.root.rotation_euler = (.05, .04 * sin(t * 14), 0); b = abs(sin((t - WN) * 10)) * ramp(t, WN - .02, WN) * (1 - ramp(t, WN + .5, WN + .6)); T.arme((-1.45, -1.9, -1.0 + .35 * b), (1.6, -.5, .3 + .15 * sin(t * 14))); p.setface(.3, .8, 1 if t < WN else .3, 1.12, brow=-1, bz=1, mund=.3, breit=.7); p.head.rotation_euler = (-.12, .1 * b, .15); p.root.location.z = -2.2 - .1 * b; arme(p, (-1.2, -.9, -1.1), (1.2, -.9, -1.1))
    return f
E3 = W(16, 'so') - .06
@shot('E', B0(16), E3)
def _():
    paris(); p = du(); p.root.location = (-.1, -.9, -1.15); Q = [flic(), Herc(monster=False, kranz=False, skin='#eac0a0', hair='#c9862f', beard=False, iris='#4f8a4a', stoff='#c23b6a', saum='#f0b436', fem=True), Herc(monster=False, kranz=False, beard=True, hair='#8a8784', skin='#e2b596', iris='#6a4a2a', stoff='#5a7a5a', hose='#3a2a20')]; hut(Q[2], 'zylinder'); [setattr(q.root, 'location', a) for q, a in zip(Q, ((-1.95, 1.0, .3), (.1, 1.9, 1.2), (2.05, 1.0, .3)))]; camera(32, 9, 5); LA = W(16, 'laughs')
    def f(t):
        u = ramp(t, B0(16), E3); k = lerp(.55, 1, ez(ramp(t, LA - .15, LA + .1))); look((lerp(.5, -.1, u), lerp(-10.4, -9.2, u), .6), (0, 0, -.1)); p.setface(.3 * sin(t * 6), .1, 1, 1.12, brow=-1, bz=1, mund=.15, breit=.6); p.head.rotation_euler = (.12, 0, .3 * sin(t * 6)); arme(p, (-.8, -1.2, -.6), (.8, -1.2, -.6))
        for i, q in enumerate(Q): h = k * abs(sin(t * 13 + i)); q.setface((.6, 0, -.6)[i], -.5, lerp(.9, .3, k), 1.05, brow=-.2, bz=.8, mund=.35 + .85 * k * (.6 + .4 * h), breit=1.5); q.head.rotation_euler = (-.15 * h, .1 * sin(t * 13 + i), (.35, 0, -.35)[i]); s_ = (.1, 1.4, -.1)[i]; arme(q, (-1.2, -.9, -1.0), ((.9, -1.2, -.35) if i != 2 else (1.2, -.9, -1.0))); q.setarm(0, (-.9, -1.2, -.35) if i == 2 else (-1.2, -.9, -1.0))
    return f
@shot('F', E3, B1(16))
def _():
    paris(); p = du(); camera(44, 5, 2.8); N = W(16, 'nothing')
    def f(t): u = ramp(t, E3, B1(16)); k = ez(ramp(t, N - .3, N)); look((.1, lerp(-6.4, -5.3, ez(u)), .0), (0, 0, -.22)); p.setface(.7 * sin(t * 5) * (1 - k), -.1, .95, 1.1, brow=-.9, bz=.8, mund=.06, breit=lerp(.9, .45, k)); arme(p, (-.3, lerp(-1.3, -1.32, k), lerp(-1.0, -.02, k)) if False else (-1.2, -1.0, -1.1), V((1.1, -1.1, -1.0)).lerp(V((.12, -1.45, .22)), k), None, (1.5, -.75, -.9)); p.head.rotation_euler = (.05, .06 * sin(t * 14), 0)
    return f
def cafe():
    raum('#8a3a34', '#6a4a30', '#5a3420', 'tag', 2)
G4 = W(17, 'not') - .06
@shot('G', B0(17), G4)
def _():
    cafe(); lights(1000); l = lustig(True); z = zeitung(None, 'WIEN', 1.0); tisch((0, -1.4, 0), 4.4, -2.5); camera(38, 7, 3.4); NW = W(17, 'newspaper'); k_ = weinglas((1.65, -1.9, -2.5), .9, '#4a2a18')
    def f(t): u = ramp(t, B0(17), G4); k = ez(ramp(t, NW - .3, NW)); look((lerp(1.0, .0, u), lerp(-8.8, -7.6, u), .4), (0, 0, -.6)); z.location = (0, -1.95, lerp(-.9, -1.5, k)); z.rotation_euler = (-.05, .03 * sin(t * 8), 0); arme(l, (-1.32, -1.9, lerp(-.0, -.55, k)), (1.32, -1.9, lerp(-.0, -.55, k)), (-1.6, -.6, -.7), (1.6, -.6, -.7)); l.setface(.75 * sin(t * 7), -.5, .95, 1.1, brow=-.4, bz=.6, mund=.1, breit=.8); l.head.rotation_euler = (.05, 0, .15 * sin(t * 7))
    return f
@shot('H', G4, B1(17))
def _():
    cafe(); lights(800); l = lustig(); camera(46, 5, 2.6); WO = W(17, 'word')
    def f(t): u = ramp(t, G4, B1(17)); k = ez(ramp(t, WO - .05, WO + .25)); look((lerp(-.4, 0, u), lerp(-6.0, -4.9, u), .0), (0, 0, -.12)); l.setface(0, 0, lerp(.9, .6, k), 1.08, brow=lerp(-.5, .6, k), bz=.7, mund=lerp(.08, .2, k), breit=lerp(.7, 2.0, k)); l.head.rotation_euler = (0, .12 * k, 0); arme(l, (-1.2, -1, -1.2), (lerp(1.2, .72, k), -1.12, lerp(-1.2, .02, k)), None, (1.5, -.6, -.9))
    return f
@shot('I', B0(18), B1(18))
def _():
    cafe(); lights(1000); l = lustig(); T = Turm(.3); T.root.parent = l.body; camera(40, 6, 3); AG = W(18, 'again'); gm = mat('#f0b436', .2, coat=1); G_ = [cone((0, 0, 0), .16, .05, gm, r2=.16) for _ in range(12)]
    def f(t):
        m = talk(18, t); u = ramp(t, B0(18), B1(18)); k = back(ramp(t, AG - .35, AG)); look((lerp(-.4, .2, u), lerp(-7.8, -7.1, u), .2), (.3, 0, -.3)); h = V((1.05, -1.4, lerp(-1.6, -.75, k))); T.root.location = h + V((0, -.1, 1.35)); T.set(.2 + .5 * k, 0, 0, 1, brow=-1, bz=1); T.arme((-1.6, -.5, .4), (1.6, -.5, .4)); arme(l, (-1.35, -1.0, -.2 + .12 * sin(t * 12)), h, None, (1.55, -.5, -1.0)); l.setface(.2, 0, .8, 1.08, brow=.3, bz=.8, mund=m * 1.2, breit=1.7); l.head.rotation_euler = (-.05, .1 * sin(t * 9), 0)
        for i, o in enumerate(G_): q = ramp(t, AG + .02 * i, AG + .7 + .02 * i); a = i * 2.4; o.location = (cos(a) * 2.0 * q, 1.4, .6 + 2.2 * q - 3.2 * q * q + .5 * sin(a)); o.scale = (1 if 0 < q < 1 else .001,) * 3; o.rotation_euler = (t * 8 + i, i, 0)
    return f
@shot('J', B0(19), B1(19))
def _():
    paris(); T = Turm(1); camera(50, 4.5, 2.4); A = W(19, 'again')
    def f(t): m = talk(19, t); k = eo(ramp(t, B0(19), A + .1)); sx, sz = sh(t, A, .14, .6); look((sx, lerp(-6.2, -4.5, k), .1 + sz), (0, 0, .08), roll=.08 * sin(t * 30) * k); T.set(max(.6, m * 1.4), 0, 0, 1, brow=-.3, bz=1.6, big=1.22, breit=1.2, q=.1 * sin(t * 26)); T.arme((-1.3, -.9, .45), (1.3, -.9, .45))
    return f
J2 = W(20, 'so') - .06
@shot('K', B0(20), J2)
def _():
    hotel('#7a4a6a'); lights(1000); d = Herc(monster=False, kranz=False, beard=True, hair='#c9702f', skin='#e9b593', iris='#4f8a4a', stoff='#6a8a4a', hose='#3a2a20'); jacke(d, revers='#4a5a34'); hut(d, 'stroh', '#e8cf8a', '#2f5f8f'); f_ = flic(); d.root.location = (-.62, -.3, -.1); m1 = mat('#1a1a20', .2, coat=1); h = empty((0, 0, 0), d.body); tube([(0, 0, -.5), (.0, -.12, 0), (0, 0, .5)], .1, m1, h); [ball((0, -.02, q * .5), (.2, .22, .16), m1, h) for q in (-1, 1)]; camera(34, 8, 4); PO = W(20, 'police')
    def f(t): u = ramp(t, B0(20), J2); k = back(ramp(t, PO - .25, PO + .05)); look((lerp(-.5, .2, u), lerp(-9.6, -8.9, u), .3), (0, 0, -.55)); arme(d, (-1.28, -.85, .85), (1.2, -1.2, -.55 + .1 * sin(t * 12)), (-1.7, -.3, -.2)); h.location = (-1.26, -.72, .92); h.rotation_euler = (0, .1, 0); d.setface(.2, 0, .8, 1.08, brow=.9, bz=.2, mund=.25 + .55 * abs(sin(t * 12)), breit=1.1); d.head.rotation_euler = (0, 0, .15); f_.root.location = (lerp(4.4, 1.5, k), .5, .1); f_.setface(-.2, 0, .9, 1.08, brow=.8, bz=.3, mund=.25, breit=.9); f_.head.rotation_euler = (0, 0, -.2); arme(f_, (-1.1, -.6, -1.4), (.95, -.75, 1.0) if k > .6 else (1.1, -.6, -1.2), None, (1.7, -.1, .3))
    return f
@shot('L', J2, B1(20))
def _():
    box((0, 8, -4.6), (60, 40, .3), mat('#2a7fb0', .12, coat=1, bump=1.6)); ball((0, 40, -6), (50, 3, 34), mat('#ffc58a', .9, emit=.6)); [wolke((-9 + k * 6, 32, 5 + (k % 2) * 3), 1.4, mat('#fff0e0', .9, emit=.5), 40 + k) for k in range(4)]; area((-6, -7, 8), (0, 0, -1), 3.2, 2100, (1, .88, .7)); area((6, -4, 3), (0, 0, -1), 4, 480, (.75, .85, 1)); world((.4, .42, .55), .75)
    D = dampfer(); D.scale = (1.15,) * 3; l = lustig(True); l.root.parent = D; l.root.location = (-1.75, -.25, 2.6); l.root.scale = (.75,) * 3; sc_ = mat('#ffffff', .8, emit=.3); G_ = [ball((0, 0, 0), .001, sc_) for _ in range(16)]; RA = [ball((0, 0, 0), .001, mat('#d8d4e0', .9, emit=.15)) for _ in range(9)]; camera(36, 9, 5)
    def f(t):
        u = ramp(t, J2, B1(20)); x = lerp(1.6, -.1, eo(u)); D.location = (x, .5, -3.0 + .12 * sin(t * 5)); D.rotation_euler = (0, .04 * sin(t * 5), 0); look((lerp(-1.6, -.9, u), lerp(-10.5, -8.6, u), .5), (lerp(-.4, -1.35, u), 0, -.7)); wal(l, t, 17, .8); l.setface(-.5, 0, 1, 1.12, brow=-.8, bz=1, mund=.7, breit=1.3); l.head.rotation_euler = (0, .08 * sin(t * 17), -.35); l.root.location.z = 2.6 + .12 * abs(sin(t * 17))
        for i, o in enumerate(G_): q = (t * 1.5 + i / 16) % 1; o.location = (x - 5.0 + 6.5 * q, -.7, -4.2 + 1.2 * q * (1 - q) * (1 + i % 3 * .4)); o.scale = (.32 * (1 - q) + .05,) * 3
        for i, o in enumerate(RA): q = (t * .8 + i / 9) % 1; j = i % 3; o.location = (x + (-.7, 1.15, 3.0)[j] + 1.5 * q, .6, .5 + 2.0 * q); o.scale = (.15 + .5 * q,) * 3 if q < .92 else (.001,) * 3
    return f
K2, K3 = W(21, 'and') - .05, W(21, 'who') - .05
@shot('M', B0(21), K2)
def _():
    raum('#3a5a8a', fenster=None, bilder=0); lights(1000); p = lustig(); t_ = zettel([('48065', -.28, .5)], p.body, 2.2, .75); camera(42, 6, 3); LU = W(21, 'lustig')
    [box((0, 4.0, -2 + k * 1.0), (12, .08, .05), mat('#e9e4d4', .7), bev=.01) for k in range(6)]
    def f(t): u = ramp(t, B0(21), K2); fl = max(0, 1 - abs(t - LU) / .09); look((0, lerp(-7.0, -6.0, u), .0), (0, 0, -.45)); world((.05 + fl, .07 + fl, .16 + fl), 1); t_.location = (0, -1.45, -.38); arme(p, (-1.1, -1.35, -.42), (1.1, -1.35, -.42), (-1.5, -.5, -.9), (1.5, -.5, -.9)); p.setface(0, 0, .7, 1.05, brow=.3, bz=.5, mund=.15, breit=1.9); p.head.rotation_euler = (0, .07 * sin(t * 3), 0)
    return f
@shot('N', K2, K3)
def _():
    hotel(); lights(700, (1, .78, .5)); l = lustig(); sk = l.sk; camera(42, 6, 3); TR = W(21, 'trick'); gm = mat('#8fc98a', .7); [box((.22 * q, -.2 - .03 * q, .48 - .06 * abs(q)), (.36, .03, .8), mat(('#8fc98a', '#a9dba0')[q % 2], .7), l.hand[i], rot=(0, .4 * q, 0), bev=.01) for i in (0, 1) for q in (-1, 0, 1)]
    def f(t): u = ramp(t, K2, K3); k = back(ramp(t, TR - .08, TR + .12)); sx, sz = sh(t, TR, .06, .35); look((sx, lerp(-7.2, -6.0, ez(u)), .1 + sz), (0, 0, -.35)); arme(l, (-.85, -1.4, lerp(-1.3, -.65, k)), (.85, -1.4, lerp(-1.3, -.65, k)), (-1.5, -.5, -1.0), (1.5, -.5, -1.0)); l.setface(0, 0, .75, 1.05 + .05 * k, brow=.5, bz=.3 + .5 * k, mund=.1 + .35 * k, breit=1.8); l.head.rotation_euler = (0, .08 * sin(t * 6), 0)
    return f
@shot('O', K3, B1(21))
def _():
    hotel(); lights(900); p, l = du(), lustig(); camera(38, 7, 3.4); GR = W(21, 'greedy')
    def f(t): u = ramp(t, K3, B1(21)); k = ez(ramp(t, GR - .1, GR + .2)); look((.1, lerp(-8.4, -7.4, u), .1), (0, 0, -.5)); p.root.location = (-1.1, -.3, 0); l.root.location = (1.25, .7, .1); p.setface(lerp(.6, 0, k), lerp(0, .3, k), 1, 1.1, brow=-1, bz=1, mund=lerp(.1, .55, k), breit=.9); p.head.rotation_euler = (.05 * k, 0, lerp(.4, 0, k)); arme(p, V((-1.2, -1, -1.1)).lerp(V((-1.2, -.95, .75)), k), V((1.2, -1, -1.1)).lerp(V((1.2, -.95, .75)), k), None, None); l.setface(-.6, 0, .6, 1.05, brow=.4, bz=.4, mund=.15, breit=1.9); l.head.rotation_euler = (0, .1, -.25); arme(l, (-1.2, -.8, -1.1), (1.0, -1.1, -.6 + .06 * sin(t * 25)), None, (1.5, -.4, -1.0))
    return f
L2 = W(22, 'the') - .06; L3 = W(22, 'salesman') - .1
@shot('P', B0(22), L2)
def _():
    raum('#5a6a78', '#6a6d74', '#4a5560', None, 0); lights(700, (.8, .9, 1)); p = Herc(monster=False, kranz=False, beard=False, hair='#6a6560', skin='#eabf9c', iris='#5a3a1c', stoff='#8fa3b8', hose='#5a6a7a'); tube([(.62, -.80, -.12), (.72, -.72, -.3), (.74, -.64, -.46)], [.035, .045, .03], mat('#c96a5a', .5), p.head); st = mat('#3a4048', .3, coat=.6); [tube([(x, -2.0, -5), (x, -2.0, 0), (x, -2.0, 5)], .09, st) for x in (-1.75, -.92, .92, 1.75)]; box((0, -2.0, -2.35), (5, .16, .22), st, bev=.03); camera(38, 7, 3.6)
    def f(t): u = ramp(t, B0(22), L2); look((lerp(-.7, .1, u), -7.5 + .4 * u, .1), (0, 0, -.45)); arme(p, (-.92, -1.95, -.85), (.92, -1.95, -.85)); p.setface(0, -.2, .55, 1.0, brow=-.6, bz=.2, mund=.06, breit=1.1); p.head.rotation_euler = (.08, .06, 0)
    return f
def urkunde(): e = zettel([('CERTIFICATE', 1.0, .3), ('OF DEATH', .66, .3), ('1947', .28, .26), ('Occupation:', -.15, .26)], None, 2.7, 3.2); [box((0, -.05, z), (2.2, .02, .03), mat('#9a968a', .8), e, bev=.005) for z in (.55, .18, -.28)]; return e
@shot('Q', L2, L3)
def _():
    raum('#6a4a34', fenster='tag', bilder=1); lights(900); tisch((0, .4, 0), 6, -2.0, None); e = urkunde(); fr = mat('#d3202f', .5, emit=.2); q_ = text3d('?', .6, fr, e, (0, -.07, -.95)); camera(42, 6, 3)
    def f(t): u = ramp(t, L2, L3); look((lerp(.5, .0, u), lerp(-8.4, -5.9, ez(u)), lerp(.6, .1, u)), (0, 0, lerp(0, -.3, u))); e.rotation_euler = (-.08, .04, 0); q_.scale = (1 + .2 * sin(t * 12),) * 3
    return f
@shot('R', L3, B1(22))
def _():
    raum('#6a4a34', fenster='tag', bilder=1); lights(900); tisch((0, .4, 0), 6, -2.0, None); e = urkunde(); s_ = text3d('apprentice', .38, mat('#d3202f', .5, emit=.2), e, (0, -.08, -.72)); s2 = text3d('SALESMAN', .47, mat('#d3202f', .5, emit=.2), e, (0, -.08, -1.25)); camera(42, 6, 3); SA = W(22, 'salesman')
    def f(t): k = back(ramp(t, SA - .08, SA + .08)); sx, sz = sh(t, SA, .1, .45); look((sx, lerp(-6.4, -5.9, ramp(t, L3, B1(22))), .0 + sz), (0, 0, -.3)); e.rotation_euler = (-.08, .04, 0); s2.scale = (max(.001, 1.6 - .6 * k) if t > SA - .08 else .001,) * 3; s_.scale = (1 if t > SA - .08 else .001,) * 3
    return f
Z2 = W(23, 'you', 1) - .06
@shot('S', B0(23), Z2)
def _():
    paris(); T = Turm(1); T.root.location = (1.1, 1.6, -.1); p = du(); p.root.location = (-1.1, 0, -.2); camera(36, 8, 4); YY = W(23, 'you')
    def f(t): u = ramp(t, B0(23), Z2); k = ez(ramp(t, YY - .1, YY + .15)); look((.2, lerp(-9.0, -8.2, u), .2), (0, 0, -.35)); p.setface(lerp(.6, 0, k), 0, .9, 1.1, brow=-.8, bz=.9, mund=.2, breit=.8); p.head.rotation_euler = (0, 0, lerp(.4, 0, k)); arme(p, (-1.2, -.9, -1.0), (1.2, -.9, -1.0)); T.set(.1, -.7, -.3, .6, brow=.6, breit=.8); T.arme((-.55, -1.05, -.95), (.55, -1.1, -1.05)); T.root.rotation_euler = (.04, 0, 0)
    return f
@shot('T', Z2, END)
def _():
    T, p, z = platz(); camera(33, 9, 6); RE = W(23, 'receipt')
    def f(t):
        u = ez(ramp(t, Z2, END)); k = back(ramp(t, RE - .15, RE + .1)); e = ez(ramp(t, END - .5, END)); a, b = bild0(t, 1 - u); look(a, b); tt = t - END; h = .1 * abs(sin(tt * 11)); p.root.location.z = -.95 + h; z.location = (2.02, -1.0, lerp(-1.6, 1.0, k) + .06 * sin(tt * 12)); z.rotation_euler = (0, .08 * sin(tt * 9), 0); arme(p, (-1.45, -.6, .35 + .15 * sin(tt * 13)), (1.75, -.85, lerp(-1.7, .25, k))); p.setface(0, 0, 1, 1.12, brow=-.3, bz=.9, mund=.5 + .4 * abs(sin(tt * 9)), breit=1.6); p.head.rotation_euler = (0, .08 * sin(tt * 8), 0)
        T.set(.1, -.5, -.7, lerp(.35, .7, e), brow=lerp(.8, .1, e), breit=lerp(.6, 1, e)); T.root.rotation_euler = (.07, .03 * sin(tt * 3), 0); f_ = V((-1.0, -1.05, -.6)).lerp(V((-1.75, -.5, -1.0)), e); T.arme(f_, V((1.0, -1.1, -.7)).lerp(V((1.75, -.5, -1.0)), e))
    return f
