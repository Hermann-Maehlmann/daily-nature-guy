from szene import *
from mathutils import Matrix
def rasputin(**k):
    p = Herc(monster=False, kranz=False, beard=False, hair='#2a1a12', skin='#d8a583', iris='#8fc4e8', stoff='#2f4f8f', saum='#1f1d24', hose='#1a181e'); haare_lang(p, 1.45); bart_lang(p, 1.3); jacke(p, knopf='#f0b436', guertel='#6a3d20'); p.mouth.location.y = -1.07; p.tongue.location.y = -1.15; p.teeth.location.y = -1.17; return p
def prinz(ep=True, **k):
    p = Herc(monster=False, kranz=False, beard=False, hair='#3a2414', skin='#eac0a0', iris='#5a9a4a', stoff='#5a6a45', hose='#20242e'); schnurrbart(p, .3, .02); jacke(p, epauletten='#f0b436' if ep else None, orden=2, guertel='#e9e4d4'); return p
B0 = lambda i: TM[i]['start']; B1 = lambda i: TM[i]['end']
def mitte(*n): return n
def rauch(n=6): m = mat('#d8d4e0', .9, emit=.15); return [ball((0, 0, 0), .001, m) for _ in range(n)]
def rauchset(R_, t, p, g=1):
    for i, o in enumerate(R_): q = (t * .9 + i / len(R_)) % 1; o.location = Vector(p) + Vector((.12 * sin(t * 4 + i * 2), 0, 1.1 * q)); o.scale = ((.05 + .16 * q) * g * (1 - q) * 1.6 + .001,) * 3
# ---- 0: tot auf dem Fell, dann steht er ----
LX = 2.1
def totbild(t, u):   # gleiche Kamera am Anfang (u=0) und am Ende des Videos
    return (lerp(-1.75, -1.95, u), lerp(-6.6, -5.9, u), -1.7), (-1.95, 0, -2.75)
@shot('a', 0, B1(0))
def _():
    keller(); lights(950); r = rasputin(); WI_ = Wimpern(r); L = Liegen(r, LX); p = prinz(); g = pistole(p.hand[0], (0, -.15, .2), (0, 0, .5)); R_ = rauch(); camera(40, 7, 3.2); U = W(0, 'up'); ST = W(0, 'stood'); DE = W(0, 'dead')
    def f(t):
        k = 1 - back(ramp(t, ST, U + .05)); L.set(k); up = eo(ramp(t, ST, U + .1)); sx, sz = sh(t, U, .13, .5); c0, z0 = totbild(t, ramp(t, 0, ST)); c = Vector(c0).lerp(Vector((1.3, -7.4 + .5 * ramp(t, U, B1(0)), -.2)), up); z = Vector(z0).lerp(Vector((1.35, 0, -.75)), up); look(c + Vector((sx, 0, sz)), z + Vector((sx, 0, 0)))
        r.setface(0, 0, 1 if t > ST + .08 else 0, 1 + .18 * up, brow=-.7 * up, bz=1.3 * up, mund=.05 + .9 * up, breit=1.1); arme(r, Vector((-1.35, -.4, -1.5)).lerp(Vector((-1.75, -.7, -.1)), up), Vector((1.35, -.4, -1.5)).lerp(Vector((1.75, -.7, -.1)), up)); r.head.rotation_euler = (0, .5 * (1 - up), .05 * sin(t * 40) * up); tot = t <= ST + .08; [WI_.zu(i, tot) for i in (0, 1)]
        if tot: r.setface(0, 0, 0, 1, brow=-.9, bz=.5, mund=.35, breit=1.2); [WI_.zu(i, 1) for i in (0, 1)]; r.tongue.scale = (.13, .1, .15); r.tongue.location.z = -.74
        p.root.location = (lerp(-2.0, .1, up), 1.9, lerp(-.55, .25, up) + .25 * abs(sin(t * 14)) * up); p.setface(.3, lerp(-.9, 0, up), .9 + .1 * up, 1 + .2 * up, brow=-1, bz=1 + .3 * up, mund=lerp(.25 + .1 * sin(t * 20), 1, up), breit=.75); p.head.rotation_euler = (lerp(.35, -.05, up), 0, .04 * sin(t * 45)); arme(p, (-1.2 + .02 * sin(t * 50), -1.1, lerp(-1.2, -.2, up)), (1.4, -.6, lerp(-1.0, .1, up))); rauchset(R_, t, Vector((lerp(-3.1, -1.1, up), .3, lerp(-2.4, -.6, up))), 1 - up)
    return f
@shot('b', B0(1), B1(1))
def _():
    keller(); lights(); p = prinz(); g = pistole(p.hand[0], (0, -.15, .2), (0, 0, .9)); camera(42, 5, 2.8); S = W(1, 'shot')
    def f(t):
        m = talk(1, t); u = ramp(t, B0(1), B1(1)); sx, sz = sh(t, S, .07, .4); look((.25 - .4 * u + sx, lerp(-6.6, -5.5, u), .1 + sz), (0, 0, -.38)); p.setface(0, 0, 1, 1.15, brow=-1, bz=1.3, mund=m * 1.15, breit=1.05); p.head.rotation_euler = (0, .04 * sin(t * 38), .1 * sin(t * 9)); arme(p, (-1.25, -1.0, -.35 + .06 * sin(t * 45)), (1.35, -.9, -.2 + .06 * cos(t * 41)))
    return f
def buehne(h=-1.1):   # Tisch mit Tuch für Törtchen-Aufnahmen
    keller(False); lights(800); tisch((0, .3, 0), 5.4, h); flasche((-1.9, 1.0, h), 1.35); weinglas((1.85, .9, h), 1.5)
@shot('c', B0(2), B1(2))
def _():
    buehne(); c = Torte(1, True); PL = point((0, -1.6, .2), 25, (.35, 1, .15), .3); camera(44, 6, 2.8); P, T = W(2, 'poisoned'), W(2, 'two')
    def f(t):
        m = talk(2, t); hop = .3 * abs(sin((t - P) * 9)) * (ramp(t, P - .05, P) - ramp(t, P + .7, P + .8)); c.root.location = (0, 0, hop); u = ramp(t, B0(2), B1(2)); look((lerp(.7, -.2, u), lerp(-6.6, -5.6, u), .8), (0, 0, -.05)); c.set(m * 1.1, 0, .05, .95, brow=1, bz=-.2, big=1.05, q=.1 * sin(t * 16) * m); c.root.rotation_euler = (0, .07 * sin(t * 12), .1 * sin(t * 6)); z = ramp(t, T - .1, T + .1); c.arme(Vector((-1.45, -.5, -.75)).lerp(Vector((-1.4, -.7, .55 + .1 * sin(t * 20))), z), Vector((1.45, -.5, -.1 + .3 * sin(t * 18))).lerp(Vector((1.4, -.7, .55 - .1 * sin(t * 20))), z))
    return f
D2 = W(3, 'and') - .05
@shot('d', B0(3), D2)
def _():
    keller(False); lights(); tisch((.1, -1.7, 0), 3.6, -2.0); c = Torte(.52, True); c.root.location = (.95, -2.1, -1.42); r = rasputin(); camera(38, 7, 3.5); C = W(3, 'cake')
    def f(t):
        u = ramp(t, B0(3), D2); k = ez(ramp(t, B0(3), B0(3) + .35)); look((lerp(-.4, .3, u), lerp(-8.3, -7.4, u), .4), (.15, 0, -.95)); r.root.location = (-.45, 0, -.1); r.head.rotation_euler = (.22 * k, .08, .45 * k); r.setface(.35 * k, -.6 * k, 1, 1.1, brow=-.6, bz=1, mund=.25, breit=.7); arme(r, (-1.2, -1.2, -.95), (.45, -1.3, -.95)); c.set(.0, -.4, .55, 1, brow=.1, bz=.7, breit=1.6); c.root.rotation_euler = (0, 0, -.25); c.arme((-1.4, -.4, -.6), (1.45, -.5, .7 + .25 * sin(t * 18)))
    return f
@shot('D', D2, B1(3))
def _():
    keller(); lights(700, (1, .75, .5)); r = rasputin(); camera(46, 5, 2.4); A = W(3, "aren't")
    def f(t):
        u = ramp(t, D2, B1(3)); look((.1, lerp(-5.9, -4.9, ez(u)), .0), (0, 0, -.22)); d = lambda a: ez(ramp(t, a, a + .15)); r.setface(lerp(-.8, .8, d(D2 + .25)) * (1 - d(A)), -.1, 1, 1.12, brow=lerp(.5, -.8, d(A)), bz=1, mund=.12, breit=.7); r.head.rotation_euler = (0, .12 * d(A), 0); arme(r, (-1.2, -1.1, -.5), (.75, -1.35, -.35))
    return f
E2 = W(4, 'a') - .03
@shot('e', B0(4), E2)
def _():
    haeuser(); s = Schnee(); ball((2.3, 26, 9.5), 1.7, mat('#fff3cf', .6, emit=1.5)); r = rasputin(); hut(r, 'pelz', '#8a6a4a', '#5a1a26'); jacke(r, schal='#9a2f3a'); camera(34, 9, 5)
    def f(t):
        s.set(t); u = ramp(t, B0(4), E2); look((lerp(2.2, .2, eo(u)), lerp(-12.5, -8.6, eo(u)), lerp(1.4, .2, u)), (0, 0, -.85)); r.root.location.z = .1 * abs(sin(t * 9)); r.root.rotation_euler = (0, .05 * sin(t * 9), 0); r.setface(.3 * sin(t * 2), .1, .85, 1.05, brow=.2, bz=.3, mund=.1, breit=1.2); q = .5 * sin(t * 9); arme(r, (-1.45, -.4 - q, -1.4), (1.45, -.4 + q, -1.4))
    return f
@shot('E', E2, B1(4))
def _():
    haeuser(); s = Schnee(); r, p = rasputin(), prinz(); hut(r, 'pelz', '#8a6a4a', '#5a1a26'); hut(p, 'offizier', '#4a5a3a', '#7a1f2b'); r.root.location = (1.35, .4, -.05); p.root.location = (-1.2, 0, 0); camera(36, 9, 5); M_ = W(4, 'midnight')
    def f(t):
        s.set(t); u = ramp(t, E2, B1(4)); look((lerp(-.9, .3, u), lerp(-9.6, -8.3, u), .3), (.05, 0, -.75)); arme(p, (-1.3, -1.1, .15 + .22 * sin(t * 11)), (1.2, -.7, -.9), (-1.5, -.2, -.7)); wi = ramp(t, M_, M_ + .08) - ramp(t, M_ + .4, M_ + .48); p.setface(.6 * (1 - wi), 0, .85, 1.08, brow=.6, bz=.3, mund=.45, breit=1.6); p.eyes[0].set(.0, 0, lerp(.85, .02, wi), 0, 1.08); p.head.rotation_euler = (0, .08, .25 * (1 - wi))
        r.setface(-.7, 0, .95, 1.08, brow=-.4, bz=.8, mund=.35, breit=1.4); r.head.rotation_euler = (0, -.06, -.35); arme(r, (-1.0, -.9, -1.0 + .03 * sin(t * 20)), (1.4, -.5, -1.3))
    return f
F2, F3 = W(5, 'his', 1) - .04, W(5, 'and') - .04
@shot('f', B0(5), F2)
def _():
    keller(); lights(1000); r, p = rasputin(), prinz(); r.root.location = (1.25, .6, 0); p.root.location = (-1.2, 0, 0); camera(30, 10, 5)
    def f(t):
        u = ramp(t, B0(5), F2); look((lerp(1.5, .4, eo(u)), lerp(-9.2, -8.2, eo(u)), .9), (0, 0, -.7)); p.setface(.4, .1, .9, 1.05, brow=.5, bz=.3, mund=.4, breit=1.6); arme(p, (-1.75, -.5, -.1), (1.0, -.9, -.8)); r.setface(.5 * sin(t * 6), .4, 1, 1.1, brow=-.5, bz=1, mund=.4, breit=1); arme(r, (-1.3, -.5, -1.4), (1.3, -.5, -1.4))
    return f
@shot('F', F2, F3)
def _():
    keller(False); lights(800); tisch((0, .3, 0), 5.4, -1.1); [flasche((x, y, -1.1), k, c) for x, y, k, c in ((-1.0, .5, 1.5, '#2f6b35'), (1.05, .7, 1.4, '#7a4a1a'), (.0, .1, 1.7, '#7a1a2a'))]; [weinglas((x, -.75, -1.1), 1.35) for x in (-.75, .8)]; camera(44, 6, 3)
    def f(t): u = ramp(t, F2, F3); look((lerp(1.0, -.6, u), -6.2 + .5 * u, .9), (0, 0, .05))
    return f
@shot('G', F3, B1(5))
def _():
    buehne(); c = Torte(1, True); PL = point((0, -1.6, .2), 25, (.35, 1, .15), .3); camera(42, 6, 2.8); M_ = W(5, 'me')
    def f(t):
        k = back(ramp(t, F3, M_ + .12)); m = talk(5, t); c.root.location = (0, 0, lerp(-3.2, 0, k)); look((.2, lerp(-6.8, -5.4, eo(ramp(t, F3, M_ + .2))), .7), (0, 0, -.02)); c.set(m * 1.2, 0, 0, .95, brow=-.4, bz=.8, big=1.1, breit=1.4, q=.14 * sin(ramp(t, M_, M_ + .5) * 9) * (1 - ramp(t, M_, M_ + .5))); c.arme((-1.6, -.4, .75 + .1 * sin(t * 22)), (1.6, -.4, .75 - .1 * sin(t * 22)))
    return f
G2 = W(6, 'enough') - .04
@shot('g', B0(6), G2)
def _():
    buehne(); world((.04, .13, .06), 1); c = Torte(1, True); PL = point((0, -1.8, -.3), 90, (.35, 1, .15), .4); gm = goo(1.4); bl = [ball((0, 0, 0), .001, gm) for _ in range(14)]; camera(44, 5, 2.6); C = W(6, 'cyanide')
    def f(t):
        m = talk(6, t); u = ramp(t, B0(6), G2); look((lerp(-.6, .3, u), lerp(-6.2, -4.9, ez(u)), .6), (0, 0, .0)); c.set(m * 1.2, 0, 0, .7, brow=.8, bz=0, big=1.08, breit=1.6, q=.05 * sin(t * 14)); c.arme((-1.1, -.95, -.55), (1.1, -.95, -.55)); PL.data.energy = 60 + 60 * abs(sin(t * 9))
        for i, o in enumerate(bl): q = (t * .8 + i * .137) % 1; a = i * 2.4; o.location = (cos(a) * 1.45, sin(a) * .8 + .1, -.6 + 2.5 * q); o.scale = (.14 * sin(pi * q) + .001,) * 3
    return f
@shot('H', G2, B1(6))
def _():
    buehne(); world((.04, .13, .06), 1); L = [Torte(.62, True, g) for g in ('#f29ac0', '#ffd86a', '#a7e0c0')]; point((0, -2.2, .3), 70, (.35, 1, .15), .4); camera(42, 7, 3.2)
    def f(t):
        u = ramp(t, G2, B1(6)); look((lerp(.8, -.3, u), -6.9, 1.2), (0, 0, -.1))
        for i, c in enumerate(L): h = .35 * abs(sin(t * 9 + i * .9)); c.root.location = ((0, -1.3, 1.3)[i], (-1.2, .1, .1)[i], (-.42, -.35, -.35)[i] + h); c.set(talk(6, t) if i == 0 else .5 + .4 * sin(t * 15 + i), 0, .1, .9, brow=.5, breit=1.4, q=.12 * sin(t * 18 + i)); c.arme((-1.5, -.3, .8), (1.5, -.3, .8))
    return f
H2 = W(7, 'you') - .04
@shot('h', B0(7), H2)
def _():
    keller(); lights(); r = rasputin(); c = Torte(.5, True, par=r.body); camera(44, 5, 2.8); DN = W(7, "don't", 1)
    def f(t):
        u = ramp(t, B0(7), H2); k = ez(ramp(t, B0(7), DN + .3)); sx, sz = sh(t, DN, .05, .35); look((lerp(.5, -.1, u) + sx, lerp(-7.2, -5.6, k), .0 + sz), (.15, 0, -.45)); pos = Vector((.95, -1.7, -.35)).lerp(Vector((.5, -2.05, .3)), k); c.root.location = pos; c.root.rotation_euler = (0, .1 * sin(t * 25), -.35); c.set(.55, -.3, .3, 1, brow=.5, breit=1.5); c.arme((-1.4, -.3, .6), (1.4, -.3, .6)); arme(r, (-1.2, -1.0, -1.0), pos + Vector((.18, .3, -.62)), None, (1.55, -.7, -.75)); r.setface(.25, -.5, .9, 1.1, brow=-.3, bz=.7, mund=.25 + .45 * k, breit=1.1); r.head.rotation_euler = (.08, 0, .12)
    return f
@shot('I', H2, B1(7))
def _():
    keller(); lights(); r = rasputin(); C = [Torte(.4, True, g, par=r.body) for g in ('#f29ac0', '#ffd86a')]; br = mat('#b06a3a', .75, bump=7); kr = [ball((0, 0, 0), .001, br) for _ in range(16)]; camera(44, 5, 2.8); T = W(7, 'two')
    def f(t):
        look((0, -5.9, .05), (0, 0, -.45))
        for i, (c, d) in enumerate(zip(C, (-1, 1))): e = ez(ramp(t, T - .32 + .16 * i, T - .02 + .16 * i)); pos = Vector((d * .82, -1.75, -.05)).lerp(Vector((d * .05, -1.25, .42)), e); c.root.location = pos; z = 1 - .97 * ramp(e, .7, 1); c.root.scale = (z,) * 3; c.set(.8, d * -.4, .2, 1, brow=-1, bz=1); ab = ez(ramp(t, T + .1, T + .28)); r.setarm(i, (pos + Vector((d * .22, .2, -.45 * z))).lerp(Vector((d * 1.25, -1.1, -.95)), ab), (d * 1.6, -.5, -.75))
        ch = ramp(t, T + .12, T + .2); r.setface(0, .1 * ch, 1, 1.12, brow=-.2, bz=.8, mund=lerp(1.1, .25 + .25 * abs(sin(t * 16)), ch), breit=1.2); r.head.scale = (1 + .05 * ch * abs(sin(t * 16)), 1, 1 - .03 * ch * abs(sin(t * 16)))
        for i, o in enumerate(kr): q = ramp(t, T + .02 * (i % 4), T + .5 + .02 * i); a = i * 2.4; o.location = (1.1 * cos(a) * q, -1.4 - .5 * q, -.55 + .7 * abs(sin(a)) * q - 1.8 * q * q); o.scale = (.09 * (0 < q < 1) + .001,) * 3
    return f
@shot('i', B0(8), B1(8))
def _():
    keller(); lights(); r, p = rasputin(), prinz(); r.root.location = (-.75, 0, 0); p.root.location = (1.2, .9, .05); camera(38, 7, 3.6); uh = empty((0, -.1, .3), p.hand[0]); ball((0, 0, 0), (.32, .09, .32), mat('#f0b436', .2, coat=1), uh); ball((0, -.06, 0), (.26, .06, .26), mat('#fffaf0', .4), uh); z = box((0, -.13, .08), (.03, .02, .18), mat('#1a1a20', .4), uh, bev=.005)
    def f(t):
        u = ramp(t, B0(8), B1(8)); look((.2, -7.7 + .4 * u, .2), (.2, 0, -.6)); r.setface(0, 0, .6 * blink(t, B0(8) + .45, B0(8) + .8), 1.05, brow=0, bz=.2, mund=.08 + .1 * abs(sin(t * 10)), breit=1.3); arme(r, (-1.2, -.9, -1.3), (.9, -.9, -1.3)); p.setface(-.8, 0, 1, 1.15, brow=-1, bz=1.2, mund=.4, breit=.6); p.head.rotation_euler = (.05, .04 * sin(t * 40), -.4); arme(p, (-.35, -1.75, -.45), (1.2, -.9, -.4)); p.hand[0].rotation_euler = (0, 0, 0)
    return f
@shot('j', B0(9), B1(9))
def _():
    buehne(); c = Torte(1, True); sw = [ball((0, 0, 0), .001, mat('#bfeaff', .1, coat=1, emit=.2), c.g) for _ in range(3)]; camera(46, 5, 2.8); M_ = W(9, 'minute')
    def f(t):
        m = talk(9, t); u = ramp(t, B0(9), B1(9)); look((-.2, -6.0 + .5 * u, .6), (0, 0, .0)); g = .7 * sin(t * 7) if t < M_ else 0; c.set(m * .9, g, 0, .85, brow=-1, bz=.7, big=1.05, breit=1.3); c.root.rotation_euler = (0, .1, 0); q = .15 * sin(t * 10); c.arme((-1.5, -.6, .3 + q), (1.5, -.6, .3 + q))
        for i, o in enumerate(sw): z = (t * 1.3 + i * .33) % 1; o.location = ((-.95, .98, .75)[i], -.75, .75 - .9 * z); o.scale = (.07, .05, .11)
    return f
K2 = W(10, 'you', 1) - .04
@shot('k', B0(10), K2)
def _():
    keller(False); lights(); p = prinz(); p.root.location.x = -.75; tisch((.1, -1.9, 0), 4.2, -2.1); wg = weinglas((1.2, -2.2, -2.1), 1.5); fl = flasche((0, 0, 0), .8); st = tube([(0, 0, 0)] * 3, [.05, .045, .04], mat('#8f1230', .1, coat=1)); point((1.2, -2.9, -1.0), 30, (.35, 1, .15), .3); gb = [ball((0, 0, 0), .001, goo(1.2)) for _ in range(8)]; camera(38, 7, 3.4)
    def f(t):
        u = ramp(t, B0(10), K2); look((lerp(-.5, .5, u), lerp(-9.0, -8.0, u), .5), (.15, 0, -.85)); fz = .15 + .03 * sin(t * 20); fl.location = (.0, -2.2, fz); fl.rotation_euler = (0, 1.95, 0); mu = Vector((1.36 * sin(1.95), -2.2, fz + 1.36 * cos(1.95))); settube(st, [mu, mu + Vector((-.0, 0, -.2)), (1.22, -2.2, -1.0)], [.05, .045, .04])
        arme(p, (-1.3, -.9, -.9), (.95, -2.1, 1.05), None, (1.55, -.9, .1)); p.setface(.5, -.5, .9, 1.08, brow=.7, bz=.2, mund=.35, breit=1.7); p.head.rotation_euler = (.1, 0, .1)
        for i, o in enumerate(gb): q = (t * 1.2 + i * .125) % 1; o.location = (1.2 + .2 * sin(i * 2.4 + t * 3), -2.3, -.8 + 1.3 * q); o.scale = (.1 * sin(pi * q) + .001,) * 3
    return f
@shot('K', K2, B1(10))
def _():
    keller(); lights(); r = rasputin(); L = [weinglas((0, 0, 0), 1.15) for _ in range(2)]; [setattr(w, 'parent', h) or setattr(w, 'location', (0, -.12, .0)) for w, h in zip(L, r.hand)]; camera(40, 6, 3); M_ = W(10, 'more')
    def f(t):
        k = back(ramp(t, M_ - .15, M_ + .1)); u = ramp(t, K2, B1(10)); sx, sz = sh(t, M_, .05, .3); look((-.2 + sx, lerp(-7.6, -6.5, u), .1 + sz), (0, 0, -.45)); arme(r, (-1.12, -1.35, lerp(-.95, -.05, k)), (1.12, -1.35, lerp(-.95, -.05, k)), (-1.6, -.1, -.8), (1.6, -.1, -.8)); r.setface(0, .1, lerp(.5, .9, k), 1.1, brow=-.4, bz=.9 * k, mund=.2 + .8 * k, breit=1.5); r.head.rotation_euler = (-.1 * k, .06 * sin(t * 12), 0)
    return f
@shot('l', B0(11), B1(11))
def _():
    keller(); lights(850, (1, .75, .5)); r = rasputin(); g = gitarre(); g.scale = (.75,) * 3; camera(42, 6, 3); C = W(11, 'cheerful')
    def f(t):
        m = talk(11, t); u = ramp(t, B0(11), B1(11)); look((lerp(.5, -.1, u), lerp(-6.8, -5.7, u), .05), (0, 0, -.4)); r.setface(0, 0, .75, 1.1, brow=.1, bz=.7, mund=m * 1.2, breit=1.5); r.head.rotation_euler = (-.05, .1 * sin(t * 7), 0); g.location = (.1, -1.75, -1.75 + .06 * sin(t * 8)); g.rotation_euler = (0, -.35, 0); arme(r, (-1.0, -1.5, -.85), (1.5, -1.3, .1), (-1.6, -.5, -.9), (1.75, -.2, -.6))
    return f
def spielt(p): g = gitarre(p.root); g.location = (-.1, -1.32, -1.75); g.rotation_euler = (0, -.3, 0); g.scale = (.85,) * 3; return g
def schlag(p, t): arme(p, (-.35, -1.75, -.75 + .22 * sin(t * 17)), (1.55, -1.45, -.18), (-1.45, -.6, -.7), (1.75, -.3, -.7))
@shot('m', B0(12), B1(12))
def _():
    keller(); lights(1000); r, p = rasputin(), prinz(); spielt(p); p.root.location = (-1.0, -.4, 0); r.root.location = (1.35, .9, .1); camera(34, 8, 4); no = mat('#ffd23c', .3, emit=.5); N = []
    for i in range(4): e = empty(); ball((0, 0, 0), (.17, .1, .13), no, e); box((.13, 0, .32), (.05, .05, .6), no, e, bev=.01); N.append(e)
    def f(t):
        u = ramp(t, B0(12), B1(12)); look((lerp(1.1, -.2, u), lerp(-9.6, -8.0, u), .3), (.1, 0, -.75)); schlag(p, t); p.setface(.4, 0, 1, 1.1, brow=-1, bz=1, mund=.35 + .25 * sin(t * 13), breit=1.4); p.head.rotation_euler = (0, .1 * sin(t * 8.5), .15); r.root.rotation_euler = (0, .1 * sin(t * 6), 0); r.setface(-.4, 0, .08, 1.05, brow=-.2, bz=.8, mund=.35, breit=1.7); arme(r, (-1.3, -.9, -.2 + .25 * sin(t * 12)), (1.4, -.9, -.2 - .25 * sin(t * 12))); r.head.rotation_euler = (0, -.12 * sin(t * 6), -.15)
        for i, e in enumerate(N): q = (t * .6 + i * .25) % 1; e.location = (-1.9 + .35 * i + .25 * sin(t * 4 + i), -.9, -.5 + 2.6 * q); e.scale = (1.3 * sin(pi * q) + .001,) * 3; e.rotation_euler = (0, .3 * sin(t * 5 + i), 0)
    return f
@shot('n', B0(13), B1(13))
def _():
    keller(); lights(800); p = prinz(); spielt(p); wa = mat('#bfeaff', .1, coat=1, emit=.25); Z = [ball((0, 0, 0), .001, wa, p.head) for _ in range(8)]; camera(44, 5, 2.8); DI = W(13, 'die')
    def f(t):
        m = talk(13, t); k = ez(ramp(t, DI - .1, DI + .2)); u = ramp(t, B0(13), B1(13)); sx, sz = sh(t, DI, .05, .5); look((-.3 + .3 * u + sx, lerp(-6.8, -5.0, k), sz), (0, 0, lerp(-.55, -.25, k)), roll=.07 * k); schlag(p, t); p.setface(0, .5 * k, lerp(.9, .5, k), 1.12, brow=-1.2, bz=1, mund=m * 1.25, breit=1.2); p.head.rotation_euler = (-.12 * k, .1 * sin(t * 9), 0)
        for i, o in enumerate(Z): d = (-1, 1)[i % 2]; q = (t * 1.6 + i * .125) % 1; o.location = (d * (.75 + .75 * q), -.95, .1 + .55 * q - 1.6 * q * q); o.scale = (.08, .06, .1)
    return f
O2, O3 = W(14, 'grabs') - .04, W(14, 'bang') - .06
@shot('o', B0(14), O2)
def _():
    keller(False); lights(1000); st = mat('#a97b5c', .7, bump=4)
    for k in range(9): box((-1.9 + k * .85, 1.0, -4.0 + k * .55), (.95, 2.6, .5), st, bev=.06); box((-1.9 + k * .85, 1.0, -5.0 + k * .55), (.9, 2.4, 1.6), mat('#7d5542', .85, bump=4))
    p = prinz(); p.root.scale = (.8,) * 3; camera(34, 9, 5)
    def f(t):
        u = ramp(t, B0(14), O2); x = lerp(-1.6, 1.9, u); p.root.location = (x, .1, -.35 + (x + 1.6) * .62 + .16 * abs(sin(t * 16))); p.root.rotation_euler = (0, .16, .75); look((x * .6 - .2, -9.0, .2 + 1.3 * u), (x * .75, 0, -1.0 + 1.6 * u)); q = .7 * sin(t * 16); arme(p, (-1.2, -.7 - q, -.6), (1.2, -.7 + q, -.6)); p.setface(-.2, .1, 1, 1.1, brow=-1, bz=1.1, mund=.75, breit=1); p.head.rotation_euler = (0, 0, -.5)
    return f
@shot('O', O2, O3)
def _():
    raum(); lights(800); tisch((0, .2, 0), 5.0, -1.1, decke=None); g = pistole(None, (0, 0, 0), (0, R(90), R(65))); g.scale = (2.0,) * 3; sk = mat('#eac0a0', .5, sss=.35, bump=5); h = empty(); ball((0, 0, 0), (.5, .5, .34), sk, h); [ball(((k - 1.5) * .25, -.5, -.08), (.14, .3, .15), sk, h) for k in range(4)]; tube([(0, .3, .05), (.8, 1.3, .8), (2.2, 2.6, 2.2)], [.3, .42, .55], mat('#5a6a45', .85, sss=.6, bump=9), h); camera(42, 6, 3); G = W(14, 'grabs')
    def f(t):
        d = ez(ramp(t, O2, G + .12)); up = eo(ramp(t, G + .2, O3)); h.location = (lerp(1.4, .25, d), lerp(1, -.05, d), lerp(1.8, -.45, d) + 1.7 * up); g.location = (0, 0, -.75 + 1.7 * up); look((-.3, -6.2, 2.1), (0, 0, -.25 + .5 * up))
    return f
@shot('P', O3, B1(14))
def _():
    keller(); lights(900); p = prinz(); g = pistole(p.hand[1], (.05, -.15, .25), (0, 0, 1.25)); K_ = knall(None, 2.1); PL = point((2.2, -1.6, -.4), 10, (1, .7, .3), .3); camera(38, 7, 3.6); BA = W(14, 'bang')
    def f(t):
        k = ramp(t, BA - .04, BA + .05) * (1 - ramp(t, BA + .32, BA + .5)); sx, sz = sh(t, BA, .16, .5); look((.8 + sx, -7.9, .1 + sz), (.7, 0, -.5)); K_.location = (2.0, -1.3, -.45); K_.scale = ((.3 + 1.0 * back(ramp(t, BA - .04, BA + .12))) * k + .001,) * 3; K_.rotation_euler = (0, .4 * (t - BA), 0); PL.data.energy = 900 * k + 1; p.root.location.x = -.55 - .15 * k; arme(p, (-1.3, -.9, .0), (1.35, -1.3, -.45 + .25 * k), None, (1.3, -.4, -.8)); p.setface(0, 0, .02, 1.1, brow=-1, bz=.2, mund=.55, breit=1.5); p.head.rotation_euler = (0, -.12, .35)
    return f
Q2 = W(15, "it's") - .04
@shot('p', B0(15), Q2)
def _():
    keller(); lights(850); r = rasputin(); WI_ = Wimpern(r); L = Liegen(r, LX); p = prinz(); camera(38, 8, 4); T0 = B0(15); PU = W(15, 'pulse')
    def f(t):
        k = min(1, 1.0 * ez(ramp(t, T0, T0 + .38))); b = .06 * sin(pi * ramp(t, T0 + .38, T0 + .55)); L.set(k - b); sx, sz = sh(t, T0 + .38, .08, .35); u = ramp(t, T0, Q2); c_ = ez(ramp(t, T0, T0 + .38)); look((lerp(1.4, lerp(-.6, -1.1, u), c_) + sx, lerp(-9.0, -7.8, u), lerp(.1, -.6, c_) + sz), (lerp(1.7, -.75, c_), 0, lerp(-1.1, -2.2, c_))); r.setface(0, 0, lerp(1, 0, ramp(t, T0 + .2, T0 + .35)), 1.02, brow=-.7, bz=.4, mund=.35, breit=1.1); r.head.rotation_euler = (0, .4 * k, 0); [WI_.zu(i, t > T0 + .34) for i in (0, 1)]; q = ez(ramp(t, PU - .45, PU - .1)); arme(r, (-1.1, -.9, -1.2), (1.1, -.9, -.9))
        p.root.location = (lerp(1.7, .15, q), 1.55, -.75); p.setface(-.6, -.75, 1, 1.08, brow=-1, bz=1, mund=.25, breit=.6); p.head.rotation_euler = (.3, 0, -.25); arme(p, (-.9, -1.4, lerp(-1.0, -1.25, q)), (1.2, -.8, -.9))
    return f
@shot('q', Q2, B1(15))
def _():
    keller(); lights(850); p = prinz(); camera(44, 6, 3)
    def f(t):
        u = ramp(t, Q2, B1(15)); look((.2, -6.2 + .4 * u, 0), (0, 0, -.4)); w = eo(ramp(t, Q2, Q2 + .3)); p.setface(0, .1, lerp(.7, .1, w), 1.08, brow=-.6, bz=.7, mund=.35, breit=1.6); p.head.rotation_euler = (-.06, .1, 0); arme(p, (-1.3, -.8, -1.0), (lerp(.75, .25, ez(ramp(t, Q2 + .3, B1(15)))), -1.45, 1.62), None, (1.75, -.6, .3))
    return f
@shot('r', B0(16), B1(16))
def _():
    keller(); lights(520, (1, .72, .5)); r = rasputin(); WI_ = Wimpern(r); L = Liegen(r, 4.2); L.set(1); camera(52, 4, 2.4); O_ = W(16, 'opens')
    def f(t):
        u = ramp(t, B0(16), B1(16)); k = ramp(t, O_ - .02, O_ + .08); sx, sz = sh(t, O_, .04, .3); look((sx, lerp(-5.8, -4.2, ez(u)), -3.05 + sz), (0, 0, -3.15), roll=-.75 + .1 * u); r.setface(0, 0, .0, 1.0, brow=lerp(-.6, .5, k), bz=.3, mund=.35 * (1 - k), breit=1); [WI_.zu(i, i == 0 or k < .1) for i in (0, 1)]; r.eyes[1].set(.25 * k, .1 * k, back(k) if k else 0, 0, 1.0 + .22 * k if k >= .1 else .8)
    return f
R2 = W(17, 'and') - .04
@shot('s', B0(17), R2)
def _():
    keller(); lights(1000); r, p = rasputin(), prinz(False); q = mat('#f0b436', .3, coat=.6); EP = [empty((d * .86, 0, -.2)) for d in (-1, 1)]
    for e, d in zip(EP, (-1, 1)): e.parent = p.body; ball((0, 0, 0), (.36, .34, .1), q, e); [tube([(d * (.22 + .02 * k), -.24 + k * .12, -.1), (d * (.3 + .02 * k), -.25 + k * .12, -.35)], .035, q, e) for k in range(5)]
    camera(34, 8, 4); RI = W(17, 'rip')
    def f(t):
        T0 = B0(17); u = ramp(t, T0, R2); g = back(ramp(t, T0, T0 + .22)); k = eo(ramp(t, RI, RI + .25)); sx, sz = sh(t, RI, .09, .4); look((lerp(-.6, .3, u) + sx, lerp(-9.0, -7.7, u), .2 + sz), (0, 0, -.65)); r.root.location = (lerp(-2.2, -.95, g), 0, .1); p.root.location = (1.2 + .35 * k, .5, 0); e = EP[0]; e.location = Vector((-.86, 0, -.2)).lerp(Vector((-1.25, -1.87, .0)), k); e.scale = (1 + .35 * k,) * 3; e.rotation_euler = (0, 1.2 * k, 0)
        hl = p.root.location + Vector((-.86, 0, -.2)); hand = Vector((lerp(1.29, 1.2, k), lerp(-.1, -1.15, k), lerp(-.15, -.3, k))); arme(r, (-1.3, -.8, -.4), hand, None, (1.35, -.7, -.3)); r.setface(.5, 0, 1, 1.12, brow=1, bz=0, mund=.8, breit=1.3); r.head.rotation_euler = (0, .05 * sin(t * 30), .3); p.setface(-.5, 0, 1, 1.18, brow=-1, bz=1.3, mund=1, breit=.9); p.head.rotation_euler = (0, .1 + .06 * sin(t * 35), -.15); arme(p, (-1.1, -1.1, -.2 + .1 * sin(t * 30)), (1.5, -.6, .2 + .1 * sin(t * 28)))
    return f
@shot('t', R2, B1(17))
def _():
    haeuser(); s = Schnee(); r = rasputin(); sn = mat('#eef4ff', .8, sss=.5, bump=3); K_ = [ball((0, 0, 0), .001, sn) for _ in range(16)]; ep = ball((0, -.1, .3), (.3, .28, .09), mat('#f0b436', .3, coat=.6), r.hand[1]); camera(34, 9, 5)
    def f(t):
        s.set(t); u = ramp(t, R2, B1(17)); y = lerp(3.2, -1.0, u); w = t * 15; r.root.location = (.25 * sin(t * 4), y, .22 * abs(sin(w))); r.root.rotation_euler = (.12, .07 * sin(w), 0); look((.4, -9.2, .5), (0, y, -.65)); arme(r, (-1.55, -.5 - .5 * sin(w), -.2 + .35 * sin(w)), (1.55, -.5 + .5 * sin(w), -.2 - .35 * sin(w))); r.setface(.3 * sin(t * 6), 0, 1, 1.12, brow=-.8, bz=1.1, mund=.85, breit=1.2)
        for i, o in enumerate(K_): q = (t * 2.2 + i / 16) % 1; o.location = ((-1, 1)[i % 2] * (.5 + 1.2 * q), y + .4, -4.1 + 2.6 * q * (1 - q)); o.scale = (.2 * (1 - q) + .001,) * 3
    return f
S2 = W(18, 'this') - .04
@shot('u', B0(18), S2)
def _():
    haeuser(); s = Schnee(); r = rasputin(); camera(36, 8, 5); SH = W(18, 'shots'); FL = area((-5, -4, 1), (0, 0, -.6), 1.5, 5, (1, .75, .4))
    def f(t):
        s.set(t); u = ramp(t, B0(18), S2); k = max(0, 1 - abs(t - SH - .05) / .09) + max(0, 1 - abs(t - SH - .38) / .09); FL.data.energy = 4500 * k + 5; look((.3, lerp(-7.6, -6.6, u), .1), (0, 0, -.4)); r.setface(-.7, 0, 1, 1.12, brow=-1, bz=1.2, mund=.5, breit=.6); r.head.rotation_euler = (0, 0, -.35 * ez(ramp(t, B0(18), SH))); arme(r, (-1.5, -.7, -.1), (1.5, -.7, -.1))
    return f
@shot('v', S2, B1(18))
def _():
    haeuser(); s = Schnee(140); sn = mat('#eef4ff', .8, sss=.5, bump=3); [ball(p, q, sn) for p, q in (((0, .8, -4.4), (3.2, 1.6, 1.0)), ((-1.8, .3, -4.4), (1.6, 1.0, .5)), ((2.0, .2, -4.4), (1.7, 1.0, .45)))]; lb = mat('#3a2418', .3, coat=.7); e = empty((.1, -1.1, -3.85)); e.rotation_euler = (0, 0, .7); ball((0, -.35, 0), (.42, .85, .3), lb, e); tube([(0, .15, .05), (0, .28, .6), (0, .3, 1.15)], [.36, .36, .4], lb, e); tube([(cos(a) * .4, .3 + sin(a) * .4, 1.18) for a in [k * pi / 8 for k in range(17)]], .07, mat('#8a5a3a', .6), e); camera(38, 7, 4)
    def f(t): s.set(t * .6); u = ez(ramp(t, S2, B1(18))); look((lerp(.9, .3, u), lerp(-8.4, -6.8, u), -1.4), (0, -.3, -2.95))
    return f
T2 = W(19, 'he') - .04
def doktor():
    p = Herc(monster=False, kranz=False, beard=False, hair='#8a8784', skin='#e2b596', iris='#6a4a2a', stoff='#f3f5f8', hose='#2a2a34'); bart_lang(p, .35); brille(p); jacke(p, knopf='#9aa0aa'); return p
def lupe(par=None):
    e = empty((0, 0, 0), par); g = mat('#c9a040', .2, coat=1); tube([(cos(a) * .62, 0, sin(a) * .62) for a in [k * pi / 12 for k in range(25)]], .07, g, e); tube([(.45, 0, -.45), (.8, 0, -.8), (1.25, 0, -1.25)], [.07, .1, .11], mat('#5a2f1a', .4, coat=.5), e); return e
@shot('w', B0(19), T2)
def _():
    raum('#3f6f6a', '#8a8f96', '#5a6a6a', 'tag', 0); lights(1000, (1, .95, .88)); d = doktor(); tisch((0, -1.8, 0), 4.2, -2.0, '#dfe8ee'); c = Torte(.62); c.root.location = (-.75, -2.3, -1.3); lu = lupe(); camera(38, 7, 3.4); d.root.location = (.35, 0, .1)
    def f(t):
        u = ramp(t, B0(19), T2); look((lerp(.9, -.3, u), lerp(-8.6, -7.0, u), .5), (-.05, 0, -.85)); x = .15 * sin(t * 3.5); lu.location = (-.68 + x, -3.1, -1.0); arme(d, (-1.2, -1.3, -.9), (.28 + x, -2.95, -1.05), None, (1.3, -1.3, -.9)); d.setface(-.4, -.75, 1, 1.08, brow=.6, bz=.3, mund=.1, breit=.7); d.head.rotation_euler = (.2, 0, -.2); c.set(.05, .3 * sin(t * 5), .25, 1, brow=-.8, bz=.6, big=1.05, breit=.6); c.root.rotation_euler = (0, .03 * sin(t * 35), 0)
    return f
@shot('x', T2, B1(19))
def _():
    raum('#3f6f6a', '#8a8f96', '#5a6a6a', 'tag', 0); lights(1000, (1, .95, .88)); d = doktor(); camera(42, 6, 3); N = W(19, 'none'); zt = empty((0, -1.75, -1.55)); box((0, 0, 0), (1.5, .05, 1.9), mat('#fbf7ee', .8), zt, bev=.01); [box((0, -.04, .6 - .22 * k), (1.1, .02, .05), mat('#8a93a0', .7), zt, bev=.005) for k in range(4)]; rd = mat('#e02a3a', .4, emit=.3); X = empty((0, -.09, .3), zt); [box((0, 0, 0), (.75, .04, .13), rd, X, rot=(0, q, 0), bev=.02) for q in (-.8, .8)]
    def f(t):
        k = back(ramp(t, N - .05, N + .15)); sx, sz = sh(t, N, .05, .3); look((sx, lerp(-7.4, -6.6, ramp(t, T2, B1(19))), .0 + sz), (0, 0, -.8)); X.scale = (1.35 * k + .001,) * 3; zt.location.z = -1.75 + .1 * k; arme(d, (-.85, -1.75, -.75), (.85, -1.75, -.75)); d.setface(0, 0, 1, 1.12, brow=-.8, bz=1.1, mund=.35, breit=.7); d.head.rotation_euler = (0, .18 * sin(t * 13) * 0, .22 * sin(t * 14))
    return f
@shot('y', B0(20), B1(20))
def _():
    raum('#3f6f6a', '#8a8f96', '#5a6a6a', 'tag', 0); lights(1000, (1, .95, .88)); tisch((0, .3, 0), 5.4, -1.1, '#dfe8ee'); c = Torte(1); camera(42, 5, 2.8); WH, C = W(20, 'what'), W(20, 'cake')
    def f(t):
        m = talk(20, t); k = back(ramp(t, WH, WH + .15)); c_ = ez(ramp(t, C - .1, C + .12)); sx, sz = sh(t, WH, .08, .4); look((sx, lerp(-6.8, lerp(-6.2, -4.7, c_), k), .7 + sz), (0, 0, lerp(.05, .1, c_))); c.root.location.z = .45 * sin(pi * ramp(t, WH, WH + .35)); c.set(m * 1.35, 0, 0, 1, brow=-1, bz=1.6, big=1.08 + .14 * k, breit=1.1, q=.16 * sin(t * 24) * m); q = .1 * sin(t * 25); c.arme(Vector((-1.6, -.4, .8 + q)).lerp(Vector((-1.12, -.85, .1)), c_), Vector((1.6, -.4, .8 - q)).lerp(Vector((1.12, -.85, .1)), c_))
    return f
V2 = W(21, 'the', 1) - .04
def frau(): return Herc(monster=False, kranz=False, skin='#eac0a0', hair='#a8602a', beard=False, iris='#4f8a4a', stoff='#7a3a8a', saum='#f0b436', fem=True)
@shot('z', B0(21), V2)
def _():
    haeuser(nacht=False); a, b, c = frau(), Herc(monster=False, kranz=False, beard=False, hose='#2a2a34', stoff='#30343f', hair='#5a3a20'), Herc(monster=False, kranz=False, beard=True, hose='#3a2a20', stoff='#8a5a3a', hair='#8a5a2a'); hut(b, 'zylinder'); jacke(b, revers='#20222a'); hut(c, 'pelz', '#6a4a3a', '#2a4a5a'); jacke(c, schal='#c23b2c'); a.root.location = (0, -.6, -1.05); a.root.scale = (.8,) * 3; b.root.location = (-1.4, .5, .3); c.root.location = (1.4, .5, .3); camera(34, 9, 5)
    def f(t):
        u = ramp(t, B0(21), V2); look((lerp(-1.0, .6, u), lerp(-9.6, -8.4, u), .5), (0, 0, -.7))
        for i, (p, g) in enumerate(((a, 0), (b, .8), (c, -.8))): s_ = t * 5 + i * 2.1; p.head.rotation_euler = (0, .1 * sin(s_), .45 * sin(s_) if i == 0 else g * .5); p.setface(.8 * sin(s_) if i == 0 else g, -.2 if i else 0, 1, 1.1, brow=-.7, bz=1, mund=.2 + .5 * abs(sin(t * 11 + i)), breit=1); arme(p, (-1.0, -1.2, -.3 if i == 2 else -1.0), (1.0, -1.2, -.3 if i == 1 else -1.0))
    return f
def anzug():
    p = Herc(monster=False, kranz=False, beard=False, hair='#3a2414', skin='#eac0a0', iris='#5a9a4a', stoff='#2a2f4a', hose='#20242e'); schnurrbart(p, .3, .02); jacke(p, revers='#171a2c'); return p
@shot('Y', V2, B1(21))
def _():
    raum('#5b2438', fenster='nacht'); lights(500); area((0, -4, 7), (0, 0, -.5), 1.0, 900, (1, .95, .8)); p = anzug(); camera(42, 6, 3); S_ = W(21, 'shot')
    def f(t):
        u = ramp(t, V2, B1(21)); k = ez(ramp(t, S_ - .1, S_ + .15)); look((lerp(-.8, .1, eo(u)), lerp(-7.6, -5.6, ez(u)), .05), (0, 0, -.4)); p.head.rotation_euler = (.05 * k, 0, lerp(-.7, 0, eo(ramp(t, V2, V2 + .4)))); p.setface(lerp(-.6, .0, k), 0, .8, 1.1, brow=lerp(.7, -.7, k), bz=.6 * k, mund=lerp(.1, .35, k), breit=1.7); arme(p, (-1.2, -1.1, -.7), (lerp(1.2, .5, k), -1.35, lerp(-.7, -.55, k)))
    return f
@shot('X', B0(22), B1(22))
def _():
    raum('#5b2438', fenster='nacht'); lights(1000); p = anzug(); b = buch(k=.82); fk = mat('#fff2a0', .4, emit=1.5); F_ = [ball((0, 0, 0), .001, fk) for _ in range(10)]; camera(40, 6, 3.2); PL_ = W(22, 'please')
    def f(t):
        m = talk(22, t); u = ramp(t, B0(22), B1(22)); k = back(ramp(t, B0(22), B0(22) + .3)); look((lerp(.5, -.2, u), lerp(-7.6, -6.6, u), .1), (0, 0, -.7)); b.location = (0, -1.75, lerp(-3.2, -1.95, k) + .05 * sin(t * 12)); b.rotation_euler = (-.08, 0, .06 * sin(t * 6)); arme(p, (-.88, -1.85, -.95 - (1 - k)), (.88, -1.85, -.95 - (1 - k)), (-1.55, -.7, -1.0), (1.55, -.7, -1.0)); pl = ramp(t, PL_, PL_ + .15); p.setface(0, 0, .95, 1.1 + .08 * pl, brow=lerp(.3, -1, pl), bz=.8, mund=m, breit=1.6); p.head.rotation_euler = (0, .12 * sin(t * 8), 0)
        for i, o in enumerate(F_): q = (t * 1.3 + i * .37) % 1; a = i * 2.51; o.location = (cos(a) * 1.35, -1.9, -1.9 + sin(a) * 1.4); o.scale = (.09 * sin(pi * q) + .001, .02, .09 * sin(pi * q) + .001)
    return f
Z2 = W(23, 'did') - .06
@shot('Z', B0(23), Z2)
def _():
    keller(); lights(1000); p = prinz(); d = Herc(monster=False, kranz=False, beard=False, hair='#6a4424', skin='#efc8a8', iris='#4f86c4', stoff='#a8302f', hose='#20242e'); hut(d, 'offizier', '#7a2a2a', '#e9e4d4'); jacke(d, epauletten='#f0b436', orden=3); u_ = Herc(monster=False, kranz=False, beard=True, hair='#4a3424', skin='#dba884', iris='#6a4a2a', stoff='#5a5a4a', hose='#2a2a24'); brille(u_); jacke(u_, guertel='#6a3d20'); p.root.location = (0, -.9, -.35); d.root.location = (-1.6, .8, .2); u_.root.location = (1.6, .8, .2); camera(34, 9, 5); K = W(23, 'killers')
    def f(t):
        u = ramp(t, B0(23), Z2); k = ez(ramp(t, K - .1, K + .15)); look((lerp(.9, -.4, u), lerp(-9.6, -8.3, u), .3), (0, 0, -.7))
        for i, (q, g) in enumerate(((p, .85), (d, -.85), (u_, .85))): z = sin(t * 4 + i * 2); q.head.rotation_euler = (0, .1 * z, (.3 if g > 0 else -.3) * k); q.setface(g * k, lerp(0, .6, k), .95, 1.08, brow=-.6, bz=lerp(.3, 1.2, k), mund=.18 + .05 * z, breit=lerp(1.4, .45, k)); arme(q, (-1.25, -.5, -1.45), (1.25, -.5, -1.45))
    return f
@shot('ZZ', Z2, END)
def _():
    keller(); lights(950); r = rasputin(); WI_ = Wimpern(r); L = Liegen(r, LX); L.set(1); p = prinz(); g = pistole(p.hand[0], (0, -.15, .2), (0, 0, .5)); R_ = rauch(); camera(40, 7, 3.2); U = W(23, 'up')
    def f(t):
        u = 1 - ez(ramp(t, Z2, END)); a, b = totbild(t, u); look(a, b); k = ramp(t, U + .1, U + .2) - ramp(t, END - .35, END - .25); r.setface(0, 0, 0, 1, brow=-.9 + 1.2 * k, bz=.5, mund=.35, breit=1.2); r.eyes[1].set(.0, .0, .9 * k, 0, 1 + .1 * k); [WI_.zu(i, i == 0 or k < .1) for i in (0, 1)]; r.head.rotation_euler = (0, .5, 0); r.tongue.scale = (.13, .1, .15); r.tongue.location.z = -.74; arme(r, (-1.35, -.4, -1.5), (1.35, -.4, -1.5))
        tt = t - END; p.root.location = (-2.0, 1.9, -.55); p.setface(.3, -.9, .9, 1, brow=-1, bz=1, mund=.25 + .1 * sin(tt * 20), breit=.75); p.head.rotation_euler = (.35, 0, .04 * sin(tt * 45)); arme(p, (-1.2 + .02 * sin(tt * 50), -1.1, -1.2), (1.4, -.6, -1.0)); rauchset(R_, tt, (-3.1, .3, -2.4))
    return f
