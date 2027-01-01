from kit import *
import random
SKIN, HAIR = '#c98a5e', '#4a2614'
class Herc:
    """Grundfigur für ALLE Menschen (Herc(monster=False, ...)). Kopf-Mitte (0,0,0), blickt nach -Y, Kopfradius ~1; Hemd = Monster mit Augen + Maul"""
    def __init__(s, monster=True, skin=SKIN, hair=HAIR, beard=True, iris='#3f7fae', stoff='#f1e6cc', saum='#7a3aa8', fem=False, kranz=True, nackt=False, beine=True, hose=None, schuh='#2a1a14'):
        sk = s.sk = mat(skin, .5, sss=.35, bump=5); hr = s.hr = mat(hair, .62, sss=.25, bump=14); s.nackt = nackt; s.root = empty(); s.head = empty((0, 0, 0), s.root)
        ball((0, 0, 0), (1.08, .95, .98), sk, s.head)
        for d in (-1, 1): ball((d * 1.06, .05, -.08), (.16, .2, .26), sk, s.head); ball((d * 1.1, -.03, -.08), (.09, .12, .15), mat('#a8653f', .6), s.head)
        s.eyes = [Eye(s.head, (d * .43, -.68, .10), .40, iris, sk) for d in (-1, 1)]
        s.brow = [tube([(-.27, 0, 0), (0, -.05, .07), (.27, 0, 0)], [.03, .055, .03] if fem else [.05, .1, .06], hr, empty((d * .45, -1.08, .56), s.head)) for d in (-1, 1)]
        ball((0, -1.0 if fem else -1.02, -.2), (.11, .11, .1) if fem else (.17, .17, .15), sk, s.head)
        # Bart: Locken um den Kiefer, Mund davor
        import random; r = random.Random(3)
        for k in range(17 if beard else 0):
            a = lerp(-1.75, 1.75, k / 16)
            for j, (z, q, sz) in enumerate([(-.42, 1.0, .19), (-.68, .93, .24), (-.98, .72, .25)]):
                ball((sin(a) * 1.0 * q, -cos(a) * .88 * q, z - .1 * cos(a) + r.uniform(-.04, .04)), sz * r.uniform(.9, 1.12), hr, s.head)
        for d in (-1, 1) if beard else (): tube([(d * .03, -1.02, -.36), (d * .22, -1.0, -.40), (d * .44, -.86, -.34)], [.09, .1, .04], hr, s.head)
        s.mouth = ball((0, -.98 if beard else -.86, -.56), (.2, .12, .06), mat('#3a0d10', .35), s.head); s.tongue = ball((0, -1.04 if beard else -.92, -.62), (.1, .06, .04), mat('#d8596a', .3, coat=.5), s.head)
        s.teeth = box((0, -1.05 if beard else -.93, -.47), (.26, .06, .07), mat('#fffaf0', .2, coat=1), s.head, bev=.03)
        # Haare: dicke Locken
        for k in range(150):
            z = 1 - k / 150 * 1.05; q = math.sqrt(max(0, 1 - z * z)); a = k * 2.39996; x, y = cos(a) * q, sin(a) * q
            if y < -.42 and z < .66: continue
            if z < .15 and y < .1: continue
            ball((x * 1.1, y * .98 + .05, z * 1.03 + .04), r.uniform(.17, .24), hr, s.head)
        g = mat('#f0b436', .22, coat=1)
        if fem:
            for d in (-1, 1):
                for k in range(3): tube([(d * (.62 + .1 * k), -.98 + .06 * k, .32 - .02 * k), (d * (.74 + .11 * k), -1.06 + .06 * k, .47 - .05 * k)], [.03, .012], mat('#1a0f0c', .4), s.head)
                for j in range(3):
                    for k in range(7): ball((d * (1.02 + .06 * sin(k * 1.3 + j)) * (1 - .1 * j), .12 + .32 * j, .1 - k * .27), (.23, .25, .24), hr, s.head)
                ball((d * 1.12, -.12, -.42), .09, g, s.head)
            tube([(cos(a) * .27, -.88 - .05 * abs(sin(a)), -.56 + sin(a) * .085) for a in [k * pi / 8 for k in range(17)]], .04, mat('#c8414f', .3, coat=.8), s.head)
            for d in (-1, 1): ball((d * .68, -.70, -.33), (.16, .06, .1), mat('#e79a86', .8), s.head)
        for d in range(-7, 8) if kranz else ():   # Lorbeer aus Gold
            a = d * .2; ball((sin(a) * 1.0, -cos(a) * .92 + .03, 1.0 - .012 * d * d), (.115, .05, .07), g, s.head, rot=(0, -.5 if d > 0 else .5, a))
        # Körper + Hemd
        s.body = empty((0, .12, -1.0), s.root); cloth = mat(stoff, .85, sss=.6, bump=9); pur = mat(saum, .7, sss=.5); s.cloth = cloth
        lathe([(.42, .05), (.72, -.12), (.95, -.5), (1.02, -1.0), (1.1, -1.5), (1.24, -2.05), (1.28, -2.2)] if beine and not hose else [(.42, .05), (.72, -.12), (.95, -.5), (1.02, -1.0), (1.04, -1.5), (1.08, -1.95), (1.02, -2.05)] if hose else [(.42, .05), (.72, -.12), (.93, -.5), (.96, -1.0), (.9, -1.5), (.82, -2.0), (.7, -2.4)], sk if nackt else cloth, s.body, sy=.8, wav=.0 if nackt else .05)
        if nackt and beine: lathe([(1.0, -.95), (1.09, -1.0), (1.15, -1.5), (1.32, -2.05), (1.36, -2.24)], cloth, s.body, sy=.82, wav=.05); tube([(cos(a) * 1.07, sin(a) * .87, -1.02) for a in [k * pi / 16 for k in range(33)]], .08, g, s.body)
        if nackt: [ball((d * .3, -.70, -.62), (.36, .2, .26), sk, s.body) for d in (-1, 1)]
        if beine and not hose: tube([(cos(a) * 1.29 * (1 + .05 * cos(a * 8)), sin(a) * 1.29 * .8 * (1 + .05 * cos(a * 8)), -2.2) for a in [k * pi / 32 for k in range(65)]], .075, pur, s.body)
        if hose: hm = mat(hose, .8, sss=.4, bump=9); sm = mat(schuh, .25, coat=.7); [(tube([(d * .44, 0, -1.8), (d * .45, 0, -2.5), (d * .46, 0, -3.12)], [.5, .4, .36], hm, s.body), ball((d * .47, -.2, -3.2), (.33, .5, .2), sm, s.body)) for d in (-1, 1)]
        for d in (-1, 1) if beine and not hose else (): ball((d * .42, .0, -2.75), (.24, .24, .6), sk, s.body); ball((d * .44, -.22, -3.2), (.27, .42, .17), sk, s.body)
        s.arm = [tube([(0, 0, 0)] * 4, [.27, .24, .19, .17], sk, s.body) for _ in range(2)]; s.sleeve = [tube([(0, 0, 0)] * 3, [.33, .36, .38], sk if nackt else cloth, s.body) for _ in range(2)]
        s.hand = [empty((0, 0, 0), s.body) for _ in range(2)]
        for h, d in zip(s.hand, (-1, 1)):
            ball((0, 0, 0), (.23, .2, .23), sk, h)
            for k in range(3): ball(((k - 1) * .13, -.05, .21), (.085, .09, .16), sk, h, rot=(0, (k - 1) * .25, 0))
            ball((-d * .22, -.08, .05), (.09, .09, .15), sk, h, rot=(0, -d * .9, 0))
        for i, d in enumerate((-1, 1)): s.setarm(i, (d * 1.5, -.1, -1.5))
        # Monstergesicht im Hemd
        s.face = empty((0, -.86, -1.08), s.body); s.meyes = []; s.monster = monster
        if monster:
            lid = mat('#8fbf4a', .6, sss=.4, bump=9); s.mroot = empty((0, 0, 0), s.face)
            s.meyes = [Eye(s.mroot, (d * .36, .10, .42), .28, '#f2a818', lid, slit=True, white='#f5f7a8') for d in (-1, 1)]
            s.maw = empty((0, .05, -.15), s.mroot); s.mawb = ball((0, 0, 0), (.58, .2, .3), mat('#123a12', .4, emit=.25), s.maw); lip = mat('#6fae2e', .4, coat=.6, bump=9)
            s.lip = tube([(cos(a) * .6, -.02 - .1 * abs(sin(a)), sin(a) * .31) for a in [k * pi / 8 for k in range(17)]], .055, lip, s.maw)
            s.tooth = [(cone((0, 0, 0), .095, .24, mat('#fffbe6', .18, coat=1), s.maw, rot=(pi if up else 0, 0, 0)), up, x) for up in (1, 0) for x in ((-.38, -.19, 0, .19, .38) if up else (-.28, -.09, .09, .28))]
            s.mt = ball((0, -.14, -.12), (.2, .16, .07), mat('#e0476a', .3, coat=1), s.maw)
            s.setmaw(.5)
    def setmaw(s, o):   # 0 zu .. 1 weit offen
        h = lerp(.05, .36, o); s.mawb.scale = (.58, .2, h)
        settube(s.lip, [(cos(a) * .6, -.02 - .12 * abs(sin(a)), sin(a) * (h + .02)) for a in [k * pi / 8 for k in range(17)]], .055)
        for c, up, x in s.tooth: z = math.sqrt(1 - (x / .6) ** 2) * (h + .02); c.location = (x, -.16, z - .1 if up else -z + .1); 
        s.mt.location = (0, -.14, -h * .55)
    def setarm(s, i, hand, elbow=None, rot=(0, 0, 0)):
        d = -1 if i == 0 else 1; a = Vector((d * .72, 0, -.33)); h = Vector(hand); e = Vector(elbow) if elbow else (a + h) / 2 + Vector((d * .3, .15, -.12))
        settube(s.arm[i], [a, (a + e) / 2 + Vector((d * .06, 0, 0)), e, h], [.27, .24, .2, .17]); m = a.lerp(e, .75); settube(s.sleeve[i], [a - (e - a) * .1, a.lerp(e, .4), m], [.3, .35, .39] if not s.nackt else [.3, .27, .24]); s.hand[i].location = h; s.hand[i].rotation_euler = rot
    def setface(s, gx=0, gz=0, offen=.9, big=1, brow=0, bz=0, mund=.3, breit=1):
        for e in s.eyes: e.set(gx, gz, offen, 0, big)
        for d, b in zip((-1, 1), s.brow): b.parent.rotation_euler = (0, -d * brow * .38, 0); b.parent.location.z = .54 + bz * .07
        s.mouth.scale = (.2 * breit, .14, .04 + .22 * mund); s.mouth.location.z = -.5 - .12 * mund; s.tongue.location.z = -.55 - .24 * mund; s.tongue.scale = (.12 * breit, .06, .03 + .06 * mund); s.teeth.location.z = -.46; s.teeth.scale = (breit, 1, 1 if mund > .25 else .01); s.tongue.hide_render = mund < .25
class HydraHead:
    def __init__(s, base, i=0, scale=1, farbe=None, emit=0):
        c = farbe or ['#4aa03a', '#3c8f4e', '#5fae34'][i % 3]; s.m = mat(c, .42, sss=.3, coat=.35, bump=7, emit=emit); bel = mat('#d9d47a', .5, bump=7); s.base = Vector(base); s.k = scale; s.i = i
        s.neck = tube([(0, 0, 0)] * 5, [.42 * scale, .36 * scale, .3 * scale, .27 * scale, .25 * scale], s.m); s.h = empty(); s.h.scale = (scale,) * 3
        ball((0, .1, .12), (.5, .52, .42), s.m, s.h); s.up = ball((0, -.5, .02), (.40, .52, .22), s.m, s.h); s.jaw = empty((0, -.05, -.12), s.h); ball((0, -.42, -.04), (.36, .5, .13), s.m, s.jaw); ball((0, -.42, .03), (.29, .42, .09), mat('#c23a55', .3, coat=1), s.jaw)
        for d in (-1, 1):
            ball((d * .15, -.95, .1), .045, mat('#16301a', .5), s.h); cone((d * .3, .3, .55), .13, .55, mat('#f0dfae', .35, coat=.6, bump=6), s.h, rot=(-.6, d * .35, 0))
            for y in (-.85, -.62, -.4): cone((d * .27, y, -.16), .055, .17, mat('#fffbe6', .18, coat=1), s.h, rot=(pi, 0, 0))
        s.eyes = [Eye(s.h, (d * .27, -.14, .4), .24, '#f2a818', s.m, slit=True, white='#f8f6b0') for d in (-1, 1)]
    def set(s, pos, aim, jaw=.4, t=0, offen=.8):
        p = Vector(pos); b = s.base; d = p - b; f = (Vector(aim) - p).normalized(); s.h.location = p; s.h.rotation_euler = (-f).to_track_quat('Y', 'Z').to_euler(); s.jaw.rotation_euler = (jaw * .8, 0, 0); q = p - f * .35 * s.k
        w = lambda k: Vector((sin(t * 2.2 + s.i * 1.7 + k * 1.6) * .25 * k, 0, 0)); side = Vector((d.x * .55, .35, 0))
        settube(s.neck, [b, b + d * .3 + side * .5 + w(.5), b + d * .62 + side * .7 + w(1), b + d * .88 + side * .35 + w(.5), q], [.42 * s.k, .36 * s.k, .3 * s.k, .27 * s.k, .25 * s.k])
        for e in s.eyes: e.set(0, 0, offen)
def greek_room():
    wall = mat('#27508f', .85, bump=3); fl = mat('#b5603a', .45, bump=4); box((0, 4.2, 1.5), (16, .3, 14), wall); box((0, 0, -4.35), (16, 12, .3), fl)
    for x in range(-4, 5):
        for y in (-2, 0, 2, 4): box((x * 1.55 + (y % 4) * .3, y - .2, -4.2), (1.45, 1.85, .06), mat('#c46d43' if (x + y // 2) % 2 else '#a9552f', .4, bump=5), bev=.04)
    box((0, 4.0, -3.4), (16, .3, .35), mat('#e9b949', .4), bev=.06)
    for k in range(9): box((-6 + k * 1.5, 4.0, 3.2), (.9, .12, .16), mat('#e9b949', .4)); box((-6 + k * 1.5 + .37, 4.0, 2.95), (.16, .12, .5), mat('#e9b949', .4))
    w = mat('#f3ead8', .6, bump=4)
    for x in (-3.3, 3.5):
        lathe([(.62, 5), (.52, 4.6), (.56, 0), (.62, -4.1)], w, loc=(x, 3.1, 0), wav=.0); 
        for k in range(12): a = k / 12 * 2 * pi; tube([(x + cos(a) * .55, 3.1 + sin(a) * .55, -4), (x + cos(a) * .52, 3.1 + sin(a) * .52, 4.6)], .09, w)
        lathe([(.7, -3.6), (.85, -3.8), (.85, -4.0), (.9, -4.2)], w, loc=(x, 3.1, 0))
    amph(( -1.9, 3.0, -4.15), .9); amph((2.0, 3.1, -4.15), .65)
def amph(loc, k):
    t = mat('#c9622f', .4, coat=.4, bump=5); b = mat('#1d1a22', .4, coat=.4); P = [(.02, 0), (.32, .02), (.7, .7), (.82, 1.2), (.66, 1.75), (.3, 2.05), (.27, 2.4), (.42, 2.55), (.36, 2.6)]
    o = lathe([(r * k, z * k) for r, z in reversed(P)], t, loc=loc); 
    for z in (.9, 1.5): r = .8 if z < 1.2 else .77; lathe([(r * k * 1.0, (z + .07) * k), (r * k * 1.025, z * k), (r * k * .985, (z - .07) * k)], b, loc=loc)
    for d in (-1, 1): tube([(loc[0] + d * .3 * k, loc[1], loc[2] + 2.35 * k), (loc[0] + d * .85 * k, loc[1], loc[2] + 2.2 * k), (loc[0] + d * .72 * k, loc[1], loc[2] + 1.6 * k)], .07 * k, t)
    return o
def lights(key=900, warm=(1, .82, .62), rim=(.55, .6, 1)):
    area((-3.4, -5, 4.2), (0, 0, -.6), 2.6, key, warm); area((4.5, -3, 1.5), (0, 0, -.8), 3.5, key * .28, (.7, .75, 1)); area((2.8, 2.9, 4), (0, 0, 0), 1.8, key * .8, rim); world((.05, .07, .16), 1)

WIFE = dict(monster=False, skin='#dba27c', hair='#7a3a1c', beard=False, iris='#4f8a4a', stoff='#2f8f97', saum='#f0b436', fem=True, kranz=False)
class Kentaur(Herc):
    def __init__(s):
        super().__init__(monster=False, skin='#b9784d', hair='#1f1512', iris='#8a5a24', kranz=False, nackt=True, beine=False); f = mat('#7a4426', .6, sss=.4, bump=8); dk = mat('#1f1512', .6, sss=.2, bump=12)
        ball((0, 1.9, -2.55), (1.05, 1.95, .95), f, s.root); ball((0, .25, -2.45), (1.02, .95, .85), f, s.root); tube([(cos(a) * .92, sin(a) * .8 - .02, -1.78 - .1 * sin(a)) for a in [k * pi / 16 for k in range(33)]], .1, mat('#f0b436', .22, coat=1), s.root); s.leg = []
        for y in (.35, 3.0):
            for d in (-1, 1): e = empty((d * .6, y, -2.9), s.root); tube([(0, 0, .2), (0, 0, -.5), (0, 0, -1.0)], [.36, .27, .24], f, e); ball((0, -.03, -1.12), (.3, .34, .2), dk, e); s.leg.append(e)
        s.tail = tube([(0, 3.6, -2.2), (0, 4.3, -1.9), (0, 4.7, -2.7), (0, 4.6, -3.4)], [.16, .28, .3, .06], dk, s.root)
    def gallop(s, t):
        for k, e in enumerate(s.leg): e.rotation_euler = (.85 * sin(t * 15 + (0, .7, pi, pi + .7)[k]), 0, 0)
class Flamme:
    def __init__(s, loc, k=1, n=9, seed=1):
        r = random.Random(seed); s.k = k; s.b = []
        for i in range(n):
            c, e = [('#ff3c00', .3), ('#ff7a00', .42), ('#ffc400', .6)][i % 3]; q = (1.0, .75, .5)[i % 3]; o = ball(loc, .1, mat(c, .6, emit=e)); s.b.append((o, Vector(loc) + Vector((r.uniform(-.5, .5) * k, r.uniform(-.25, .25) * k - .1 * (i % 3), 0)), q, r.uniform(0, 6)))
    def set(s, t, g=1):
        for o, p, q, a in s.b: h = (.75 + .25 * sin(t * 13 + a) + .15 * sin(t * 23 + a * 2)) * q * g * s.k; o.scale = (.27 * q * g * s.k + .001, .22 * q * g * s.k + .001, .75 * h + .001); o.location = p + Vector((.06 * sin(t * 9 + a), 0, .55 * h)); o.rotation_euler = (0, .15 * sin(t * 11 + a), 0)
def wolke(loc, k, m, seed=0):
    r = random.Random(seed); return [ball((loc[0] + r.uniform(-1.3, 1.3) * k, loc[1] + r.uniform(-.4, .4) * k, loc[2] + r.uniform(-.2, .3) * k), k * r.uniform(.45, .85), m) for _ in range(9)]
def fluss():
    box((0, -1, -4.35), (40, 6.4, .3), mat('#6fae3c', .85, bump=3)); box((0, 12, -4.5), (60, 20, .3), mat('#2f93c4', .1, coat=1, bump=1.4)); ball((0, 34, -6), (40, 3, 26), mat('#8fd0f0', .9, emit=.55)); r = random.Random(4)
    for k in range(14): x = -15 + k * 2.4 + r.uniform(-.6, .6); ball((x, 21, -4.4), (2.4, 1.6, r.uniform(1.6, 3.6)), mat(['#4f9a45', '#3d8748', '#6aae4a'][k % 3], .85, bump=2))
    for k in range(5): wolke((-10 + k * 5.2, 27, 5 + (k % 2) * 2.4), 1.1, mat('#ffffff', .9, emit=.6), k)
    for k in range(26): x = r.choice((-1, 1)) * r.uniform(2.6, 8); y = r.uniform(-1, 2); tube([(x, y, -4.25), (x + .05, y, -3.8), (x + r.uniform(-.2, .2), y, -3.4)], [.05, .04, .015], mat('#3f7a2a', .7))
    area((-6, -7, 8), (0, 0, -1), 3.2, 2300, (1, .93, .78)); area((6, -4, 3), (0, 0, -1), 4, 420, (.7, .85, 1)); area((3, 6, 6), (0, 0, -1), 3, 900, (1, .9, .7)); world((.32, .5, .72), .75)
def krug(k=1, offen=True):
    e = empty(); t = mat('#c9622f', .4, coat=.4, bump=5); b = mat('#1d1a22', .4, coat=.4); P = [(.02, 0), (.32, .02), (.7, .6), (.78, 1.0), (.6, 1.5), (.4, 1.68), (.46, 1.85), (.4, 1.87), (.33, 1.66)]
    lathe([(a * k, z * k) for a, z in reversed(P)], t, e)
    for z, q in ((.75, .77), (1.15, .775)): tube([(cos(a) * q * k, sin(a) * q * k, z * k) for a in [j * pi / 16 for j in range(33)]], .045 * k, b, e)
    ball((0, 0, 1.55 * k), (.4 * k, .4 * k, .06 * k), mat('#3fc41c', .12, emit=.6, coat=1), e); return e

goo = lambda e=1.2: mat('#3fc41c', .12, emit=e * .28, coat=1)
def swamp():
    box((0, 6, -4.4), (40, 30, .3), mat('#1d5a4e', .12, coat=1, bump=1.3)); r = random.Random(2)
    for k in range(26): x = r.uniform(-9, 9); y = r.uniform(5, 11); ball((x, y + 2, -4), (r.uniform(.9, 1.7), 1, r.uniform(1.2, 2.6)), mat(['#1f4d4a', '#27605a', '#193f49'][k % 3], .8, bump=4))
    for k in range(30): x = r.choice((-1, 1)) * r.uniform(1.6, 5); y = r.uniform(-1, 4); tube([(x, y, -4.4), (x + .05, y, -3.4), (x + r.uniform(-.3, .3), y, -2.6 + r.random())], [.05, .045, .02], mat('#3f7a3a', .6)); ball((x + .1, y, -2.7), (.09, .09, .28), mat('#6b3d20', .8))
    ball((2.6, 12, 4.6), 1.25, mat('#fff3cf', .6, emit=1.6))
herc = lambda **k: Herc(monster=False, **k)
def arme(h, l, r, le=None, re_=None): h.setarm(0, l, le); h.setarm(1, r, re_)
def bogen(par):
    wo = mat('#8a4f22', .45, coat=.3, bump=9); e = empty((0, 0, 0), par); tube([(0, .55, 1.55), (0, .15, 1.3), (0, -.12, .6), (0, 0, 0), (0, -.12, -.6), (0, .15, -1.3), (0, .55, -1.55)], [.05, .08, .1, .12, .1, .08, .05], wo, e); s_ = tube([(0, .5, 1.5), (0, .5, 0), (0, .5, -1.5)], .018, mat('#f3ead8', .5), e); return e, s_
def pfeil(par=None):
    q = empty((0, 0, 0), par); tube([(0, 0, 0), (0, 1.2, 0), (0, 2.5, 0)], .05, mat('#a9743c', .55, bump=9), q); cone((0, -.15, 0), .17, .45, mat('#c9d2dc', .22, coat=1), q, rot=(R(90), 0, 0)); ball((0, -.18, 0), (.15, .3, .15), goo(6), q); [box((cos(s * 2.09) * .13, 2.35, sin(s * 2.09) * .13), (.26, .5, .03), mat('#d23a2a', .7, sss=.5), q, rot=(0, -s * 2.09, 0), bev=.012) for s in range(3)]; return q
def himmel():
    ball((0, 30, -4), (40, 2, 30), mat('#4fa8f5', .9, emit=.7)); ball((0, 27, -9), (26, 2, 15), mat('#dcefff', .9, emit=.75)); wm = mat('#ffffff', .9, sss=.6, emit=.35); w = mat('#f7ecd2', .5, bump=4); g = mat('#f0b436', .22, coat=1)
    for k in range(9): wolke((-7 + k * 1.75, 1.2 + (k % 3) * 1.1, -4.6), 1.15, wm, k)
    for x in (-3.9, 3.9): lathe([(.62, 6), (.55, 5.6), (.6, 0), (.66, -4.1)], w, loc=(x, 5.0, 0)); [tube([(x + cos(a) * .58, 5 + sin(a) * .58, -4), (x + cos(a) * .55, 5 + sin(a) * .55, 5.6)], .09, w) for a in [j * pi / 6 for j in range(12)]]; tube([(x + cos(a) * .7, 5 + sin(a) * .7, -2.6) for a in [j * pi / 16 for j in range(33)]], .09, g)
    for k in range(4): wolke((-8 + k * 5.4, 14, 3 + (k % 2) * 2.6), 1.2, wm, 20 + k)
    area((-5, -6, 7), (0, 0, -1), 3, 1500, (1, .9, .7)); area((5, -4, 2), (0, 0, -1), 4, 380, (.75, .85, 1)); area((2, 6, 6), (0, 0, -1), 3, 1200, (1, .85, .55)); world((.4, .48, .62), .7)
GOTT = dict(monster=False, nackt=True, stoff='#fff4d8', saum='#f0b436')

# ---------- Neuzeit: Kleidung, Haare, Hüte. Aufruf nach p = Herc(monster=False, kranz=False, beard=False, hose='#22242c', stoff='#30343f') ----------
def haare_lang(p, laenge=1.5, farbe=None):
    """glattes, langes Haar mit Mittelscheitel (Rasputin, Frauen, Barock)"""
    m = mat(farbe, .5, sss=.3, bump=16) if farbe else p.hr
    for d in (-1, 1):
        for k in range(9): a = 1.0 + k * .26; x, y = sin(a) * 1.12, -cos(a) * 1.0; tube([(d * .04, y * .35 - .2, 1.14), (d * x * .8, y * .85, .85), (d * x * 1.07, y * 1.03 + .06, .1), (d * x * 1.06, y * 1.02 + .1, .1 - laenge)], [.13, .2, .19, .06], m, p.head)
def bart_lang(p, laenge=1.3, farbe=None):
    m = mat(farbe, .55, sss=.3, bump=16) if farbe else p.hr
    for k in range(11): a = lerp(-1.5, 1.5, k / 10); q = 1 - abs(a) / 2.2; tube([(sin(a) * 1.0, -cos(a) * .86, -.38), (sin(a) * .82, -cos(a) * .98, -.85), (sin(a) * .35, -cos(a) * .5 - .55, -.8 - laenge * q)], [.17, .19, .05], m, p.head)
    for d in (-1, 1): tube([(d * .03, -1.02, -.36), (d * .26, -1.02, -.42), (d * .52, -.88, -.62)], [.09, .1, .04], m, p.head)
def schnurrbart(p, breit=.5, hoch=.1, farbe=None):
    m = mat(farbe, .5, sss=.2, bump=14) if farbe else p.hr
    for d in (-1, 1): tube([(d * .02, -1.0, -.37), (d * breit * .5, -.98, -.42), (d * breit, -.84, -.38 + hoch)], [.08, .1, .02], m, p.head)
def brille(p, farbe='#2a2320'):
    m = mat(farbe, .3, coat=.6)
    for d in (-1, 1): tube([(d * .43 + cos(a) * .4, -1.12, .08 + sin(a) * .4) for a in [k * pi / 10 for k in range(21)]], .035, m, p.head); tube([(d * .83, -1.1, .1), (d * 1.05, -.5, .1), (d * 1.08, .1, .05)], .03, m, p.head)
    tube([(-.06, -1.14, .12), (0, -1.16, .15), (.06, -1.14, .12)], .035, m, p.head)
def hut(p, art='zylinder', farbe='#1a1a20', band='#7a1f2b'):
    """zylinder, melone, pelz, offizier, dreispitz, krone, stahlhelm, ritter, stroh"""
    m = mat(farbe, .6, sss=.5, bump=9); b = mat(band, .5, sss=.3); g = mat('#f0b436', .22, coat=1); e = empty((0, .06, .72), p.head); e.rotation_euler = (-.1, 0, 0)
    if art in ('zylinder', 'melone', 'stroh'):
        lathe({'zylinder': [(.02, 1.35), (.86, 1.33), (.9, 1.25), (.82, .5), (.9, .05), (1.4, .0), (1.45, .06), (1.4, -.05), (.85, -.06)], 'melone': [(.02, .95), (.5, .88), (.85, .6), (.98, .2), (1.0, .02), (1.4, .06), (1.45, .13), (1.38, -.03), (.9, -.06)], 'stroh': [(.02, .55), (.8, .53), (.86, .45), (.92, .03), (1.6, .0), (1.65, .04), (1.6, -.05), (.85, -.06)]}[art], m, e)
        tube([(cos(a) * .96, sin(a) * .96, .16) for a in [k * pi / 16 for k in range(33)]], .07, b, e)
    elif art == 'pelz':
        r = random.Random(5); [ball((cos(k * 2.4) * 1.0, sin(k * 2.4) * .95, .02 + .5 * (k / 60)), r.uniform(.2, .28), m, e) for k in range(60)]; ball((0, 0, .45), (.98, .92, .45), b, e)
    elif art == 'offizier':
        lathe([(.02, .62), (1.12, .6), (1.22, .5), (1.0, .2), (1.0, -.05)], m, e); tube([(cos(a) * 1.02, sin(a) * 1.0, .08) for a in [k * pi / 16 for k in range(33)]], .1, b, e); ball((0, -.92, -.03), (.72, .42, .06), mat('#101014', .15, coat=1), e, rot=(.35, 0, 0)); ball((0, -1.1, .3), (.13, .06, .13), g, e)
    elif art == 'dreispitz':
        ball((0, 0, .15), (1.0, .95, .55), m, e)
        for k in range(3): a = -pi / 2 + k * 2 * pi / 3; q = a + 2 * pi / 3; P = lambda w, r_: (cos(w) * r_, sin(w) * r_); tube([(*P(a, 1.55), .12), (*P((a + q) / 2 - .35, 1.02), .42), (*P((a + q) / 2 + .35, 1.02), .42), (*P(q, 1.55), .12)], [.07, .2, .2, .07], m, e); tube([(*P(a, 1.56), .2), (*P((a + q) / 2, 1.05), .62), (*P(q, 1.56), .2)], .035, g, e)
    elif art == 'krone':
        lathe([(1.04, .45), (1.0, .0), (.98, -.02)], g, e)
        for k in range(8): a = k * pi / 4; cone((cos(a) * 1.02, sin(a) * 1.0, .58), .2, .5, g, e, r2=.03); ball((cos(a) * 1.04, sin(a) * 1.02, .86), .08, g, e); ball((cos(a) * 1.05, sin(a) * 1.03, .22), .09, mat('#c2203a' if k % 2 else '#2257c9', .1, coat=1), e)
    elif art == 'stahlhelm': lathe([(.02, .72), (.6, .64), (.98, .3), (1.08, .0), (1.3, -.12), (1.32, -.17), (1.05, -.1)], m, e)
    elif art == 'ritter':
        q = mat('#b9c0cb', .25, coat=.8); lathe([(.02, .78), (.6, .68), (1.05, .3), (1.16, -.2)], q, e); [box((d * 1.12, -.05, -.55), (.14, 1.1, .9), q, e, bev=.06) for d in (-1, 1)]; box((0, -1.12, -.28), (.13, .1, .8), q, e, bev=.04); tube([(0, -.6, .66), (0, .2, 1.3), (0, 1.2, .7)], [.08, .26, .06], b, e)
    return e
def jacke(p, knopf='#f0b436', revers=None, epauletten=None, orden=0, guertel=None, schal=None, reihen=1):
    """Knöpfe, Kragen, Schulterstücke, Orden, Gürtel, Schal auf das Hemd der Figur"""
    b = p.body; k_ = mat(knopf, .22, coat=1); F_ = lambda x, z: (x, -(.8 * lerp(.95, 1.08, cl((-z - .5) / 1.4)) * math.sqrt(max(.05, 1 - (x / 1.05) ** 2)) + .02), z)
    for r_ in range(reihen):
        for i in range(4): x = 0 if reihen == 1 else (-.3, .3)[r_]; ball(F_(x, -.62 - i * .33), (.075, .05, .075), k_, b)
    if revers:
        q = mat(revers, .6, sss=.4); [tube([F_(d * .42, -.18), F_(d * .34, -.5), F_(d * .06, -.95)], [.1, .17, .04], q, b) for d in (-1, 1)]; ball((0, -.72, -.36), (.26, .14, .3), mat('#fbf7ee', .7), b)
    if epauletten:
        q = mat(epauletten, .3, coat=.6)
        for d in (-1, 1): ball((d * .86, 0, -.2), (.36, .34, .1), q, b, rot=(0, d * .45, 0)); [tube([(d * (1.08 + .02 * k), -.24 + k * .12, -.3), (d * (1.16 + .02 * k), -.25 + k * .12, -.55)], .035, q, b) for k in range(5)]
    for i in range(orden): c = mat(('#c2203a', '#2257c9', '#e9e4d4')[i % 3], .5); x, y, z = F_(-.52 + .26 * i, -.72); box((x, y - .02, z), (.13, .05, .2), c, b, bev=.02); ball((x, y - .03, z - .2), (.09, .04, .09), k_, b)
    if guertel: tube([(cos(a) * 1.08, sin(a) * .87, -1.55) for a in [k * pi / 16 for k in range(33)]], .1, mat(guertel, .4, coat=.5), b); box((0, -.93, -1.55), (.3, .1, .26), k_, b, bev=.04)
    if schal: q = mat(schal, .85, sss=.6, bump=14); tube([(cos(a) * .62, sin(a) * .56, -.02) for a in [k * pi / 16 for k in range(33)]], .2, q, b); tube([(.25, -.62, -.1), (.32, -.95, -.6), (.28, -.98, -1.15)], [.17, .2, .19], q, b)
# ---------- Neuzeit: Orte + Requisiten ----------
def raum(wand='#5b2438', boden='#7a4a2a', holz='#4a2a1a', fenster='nacht', bilder=2, muster=True):
    """Zimmer mit Vertäfelung, Dielen, Fenster ('nacht', 'tag', None), Bilderrahmen; danach lights() aufrufen"""
    w = mat(wand, .85, bump=3); h = mat(holz, .5, bump=5); g = mat('#d8a840', .3, coat=.6); box((0, 4.2, 1.5), (18, .3, 14), w); box((0, 3.95, -3.2), (18, .3, 2.2), h); box((0, 3.85, -2.05), (18, .4, .16), h)
    for x in range(-6, 7): box((x * 1.3, 3.75, -3.2), (1.0, .1, 1.6), h, bev=.06)
    for x in range(-9, 10): box((x * .95, 0, -4.3), (.92, 14, .2), mat(boden, .4, bump=5) if x % 2 else mat(holz, .45, bump=6), bev=.03)
    if muster:
        q = mat(wand, .5, emit=.08)
        for i in range(-5, 6):
            for z in range(6): ball((i * 1.15 + (z % 2) * .57, 4.04, -1.4 + z * 1.05), (.13, .03, .22), q)
    if fenster:
        x = -2.2; box((x, 4.0, 1.4), (2.1, .2, 3.6), mat('#f3ead8', .6)); box((x, 3.9, 1.4), (1.75, .1, 3.25), mat('#1c2c66' if fenster == 'nacht' else '#a9dcff', .5, emit=.5 if fenster == 'nacht' else 1.1)); box((x, 3.8, 1.4), (.1, .1, 3.3), mat('#f3ead8', .6)); box((x, 3.8, 1.6), (1.8, .1, .1), mat('#f3ead8', .6))
        for d in (-1, 1): [tube([(x + d * (1.0 + .16 * k), 3.6, 3.4), (x + d * (1.0 + .16 * k), 3.55 - .1 * (k % 2), 1.2), (x + d * (1.05 + .16 * k), 3.6, -1.9)], .13, mat('#8f2435', .8, sss=.6), None) for k in range(4)]
    for i in range(bilder): x = 1.1 + i * 1.75; box((x, 3.95, 1.5 + .5 * (i % 2)), (1.25, .16, 1.6), g, bev=.06); box((x, 3.85, 1.5 + .5 * (i % 2)), (.95, .1, 1.3), mat(('#2f5a4a', '#6a4a2a', '#31456e')[i % 3], .8, bump=3))
def haeuser(farben=('#c9803f', '#a84a3a', '#d8b45a', '#7a8fae'), nacht=True, schnee=True):
    """Straße/Hof mit Häuserzeile, Fenster leuchten; schnee=True = verschneit"""
    sn = mat('#eef4ff', .8, sss=.5, bump=3); box((0, 2, -4.4), (40, 26, .3), sn if schnee else mat('#6b6760', .8, bump=6)); ball((0, 34, -6), (44, 3, 30), mat('#1b2350' if nacht else '#8fd0f0', .9, emit=.5)); r = random.Random(7); fe = mat('#ffc860', .5, emit=1.6 if nacht else .2)
    for k in range(6):
        x = -8.5 + k * 3.4; H = r.uniform(5.5, 8); c = mat(farben[k % len(farben)], .8, bump=3); box((x, 9, -4.3 + H / 2), (3.2, 3, H), c); cone((x, 9, -4.3 + H + .75), 2.6, 1.6, sn if schnee else mat('#5a2f28', .7), rot=(0, 0, R(45)), r2=.4, seg=4)
        for i in (-1, 0, 1):
            for z in range(int(H / 1.9)): box((x + i * .95, 7.45, -3.1 + z * 1.8), (.55, .12, .95), fe if r.random() < .6 else mat('#24305a', .3, coat=.5), bev=.03); box((x + i * .95, 7.4, -3.65 + z * 1.8), (.7, .25, .1), sn if schnee else c, bev=.03)
    if schnee: [ball((r.uniform(-8, 8), r.uniform(3, 6.5), -4.35), (r.uniform(.8, 1.8), .8, r.uniform(.25, .6)), sn) for _ in range(12)]
    if nacht: area((-4, -6, 6), (0, 0, -1), 3, 700, (.65, .75, 1)); area((4, -4, 2), (0, 0, -1), 3, 260, (1, .7, .4)); area((3, 5, 5), (0, 0, -1), 2.5, 800, (.6, .7, 1)); world((.06, .08, .2), 1)
    else: area((-6, -7, 8), (0, 0, -1), 3.2, 2300, (1, .93, .78)); area((6, -4, 3), (0, 0, -1), 4, 420, (.7, .85, 1)); world((.32, .5, .72), .75)
class Schnee:
    def __init__(s, n=90, seed=3): r = random.Random(seed); m = mat('#ffffff', .6, emit=.9); s.p = [(ball((0, 0, 0), r.uniform(.03, .07), m), r.uniform(-5, 5), r.uniform(-4, 6), r.uniform(0, 10), r.uniform(.8, 1.7), r.uniform(0, 6)) for _ in range(n)]
    def set(s, t):
        for o, x, y, z, v, a in s.p: o.location = (x + .35 * sin(t * 1.3 + a), y, 5 - (z + t * v) % 10)
def tisch(loc=(0, -1.2, 0), breite=3.0, hoehe=-2.3, decke='#f3ead8', holz='#5a3420'):
    x, y, _ = loc; h = mat(holz, .45, bump=5); lathe([(.02, 0), (breite / 2, -.01), (breite / 2 + .05, -.1), (breite / 2 + .08, -.75)] if decke else [(.02, 0), (breite / 2, 0), (breite / 2 + .03, -.1), (.3, -.14)], mat(decke, .85, sss=.4) if decke else h, loc=(x, y, hoehe), sy=.7, wav=.05 if decke else 0, n=10); return cone((x, y, (hoehe - 4.4) / 2), .3, 4.0 + hoehe, h, r2=.18)
def kuchen(loc, k=1, glasur='#f29ac0'):
    e = empty(loc); e.scale = (k,) * 3; cone((0, 0, .12), .26, .28, mat('#8a4f2a', .8, bump=9), e, r2=.34); ball((0, 0, .3), (.36, .36, .17), mat(glasur, .3, coat=.7, sss=.3), e); ball((0, 0, .5), .09, mat('#d3122e', .15, coat=1), e); return e
def flasche(loc, k=1, farbe='#2f6b35', etikett='#f3e2b8'):
    e = empty(loc); e.scale = (k,) * 3; lathe([(.02, 1.62), (.11, 1.6), (.1, 1.15), (.3, .85), (.32, .05), (.28, 0), (.02, 0)], mat(farbe, .1, coat=1), e); cone((0, 0, 1.68), .09, .16, mat('#a8743f', .8), e, r2=.09); cone((0, 0, .45), .335, .4, mat(etikett, .8), e, r2=.335); return e
def weinglas(loc, k=1, wein='#8f1230'):
    e = empty(loc); e.scale = (k,) * 3; g = mat('#dcebf5', .05, coat=1); lathe([(.2, .95), (.27, .65), (.16, .42), (.04, .34), (.035, .06), (.2, .02), (.2, 0)], g, e); ball((0, 0, .78), (.215, .215, .03), mat(wein, .1, coat=1), e); lathe([(.262, .76), (.272, .65), (.17, .425), (.05, .35)], mat(wein, .1, coat=1), e); return e
def pistole(par, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Spielzeug-Revolver, Lauf zeigt nach -Y; nur kurz, nie auf den Zuschauer"""
    e = empty(loc, par); e.rotation_euler = rot; m = mat('#4b525e', .25, coat=.8); cone((0, -.5, .1), .085, .85, m, e, rot=(R(90), 0, 0), r2=.085); cone((0, -.02, .08), .17, .32, m, e, rot=(R(90), 0, 0), r2=.17); box((0, .22, -.2), (.15, .22, .55), mat('#6a3d20', .5, bump=8), e, rot=(.35, 0, 0)); return e
# ---------- 30.12.2026 Rasputin: sprechendes Törtchen, Gitarre, Keller, Buch ----------
class Torte:
    """Sprechendes Törtchen mit Augen, Mund, Ärmchen (Größe ~ Kopf einer Figur, Mitte = Glasurrand, Boden bei z -1.1*k). gift=True: grüne Tropfen"""
    def __init__(s, k=1, gift=False, glasur='#f29ac0', iris='#7a3ab0', par=None):
        s.k = k; s.root = empty((0, 0, 0), par); s.g = g = empty((0, 0, 0), s.root); g.scale = (k,) * 3; gl = s.gl = mat(glasur, .3, coat=.7, sss=.3); br = mat('#5a2a1c', .5)
        lathe([(1.02, .02), (.98, -.15), (.86, -.65), (.74, -1.08), (.02, -1.1)], mat('#ffd79a', .75, bump=7), g, wav=.045, n=18); ball((0, 0, .16), (1.16, 1.1, .56), gl, g); ball((0, .08, .66), (.84, .78, .44), gl, g); ball((0, .1, 1.05), (.48, .46, .3), gl, g)
        ball((0, .08, 1.42), .27, mat('#d3122e', .12, coat=1), g); tube([(0, .08, 1.66), (.06, .08, 1.85), (.2, .08, 2.0)], .03, mat('#3f7a2a', .6), g)
        r = random.Random(4); st = [mat(c, .4, coat=.5) for c in ('#ffe04a', '#5ad0ff', '#ffffff', '#8a5aff')]
        for i in range(26):
            a = r.uniform(.75, 2 * pi - .75) - pi / 2; z = r.uniform(.05, .6); q = 1.13 * math.sqrt(max(.1, 1 - ((z - .16) / .6) ** 2)); ball((cos(a) * q, sin(a) * q * .95, z), (.04, .04, .1), st[i % 4], g, rot=(r.uniform(-1, 1), r.uniform(-1, 1), 0))
        if gift:
            for i in range(9): a = .62 + i * .605 - pi / 2; h = .28 + .2 * (i % 3); tube([(cos(a) * 1.0, sin(a) * .97, .36), (cos(a) * 1.15, sin(a) * 1.1, .1), (cos(a) * 1.08, sin(a) * 1.04, .1 - h)], [.09, .12, .13], goo(1.0), g)
        s.eyes = [Eye(g, (d * .41, -.78, .42), .37, iris, gl) for d in (-1, 1)]; s.brow = [tube([(-.24, 0, 0), (0, -.04, .05), (.24, 0, 0)], [.04, .075, .04], br, empty((d * .43, -1.1, .86), g)) for d in (-1, 1)]
        s.mouth = ball((0, -.98, -.16), (.28, .16, .1), mat('#3a0d10', .35), g); s.tongue = ball((0, -1.06, -.24), (.15, .08, .05), mat('#d8596a', .3, coat=.5), g)
        s.arm = [tube([(0, 0, 0)] * 3, [.1, .09, .09], br, g) for _ in range(2)]; s.hand = [ball((0, 0, 0), .17, mat('#ffffff', .5), g) for _ in range(2)]; s.arme((-1.5, -.35, -.5), (1.5, -.35, -.5)); s.set()
    def arme(s, l, r):
        for i, (d, h) in enumerate(((-1, l), (1, r))): a = Vector((d * .92, -.1, -.35)); h = Vector(h); settube(s.arm[i], [a, (a + h) / 2 + Vector((d * .15, 0, -.12)), h], [.1, .09, .09]); s.hand[i].location = h
    def set(s, mund=.1, gx=0, gz=0, offen=.95, brow=0, bz=0, big=1, breit=1, q=0):
        """brow > 0 böse, < 0 besorgt; q = stauchen/strecken"""
        for e in s.eyes: e.set(gx, gz, offen, 0, big)
        for d, b in zip((-1, 1), s.brow): b.parent.rotation_euler = (0, -d * brow * .45, 0); b.parent.location.z = .9 + .1 * bz
        s.mouth.scale = (.3 * breit, .1, .035 + .27 * mund); s.mouth.location.z = -.12 - .16 * mund; s.tongue.location.z = -.16 - .33 * mund; s.tongue.hide_render = mund < .22; s.g.scale = (s.k * (1 - q * .5), s.k * (1 - q * .5), s.k * (1 + q))
def gitarre(par=None):
    """Mitte = Schallloch, Decke nach -Y, Hals nach +X"""
    e = empty((0, 0, 0), par); d = mat('#d08a3c', .25, coat=.8, bump=3); z = mat('#4a2413', .4, coat=.5)
    ball((-.62, 0, 0), (.78, .2, .72), d, e); ball((.18, 0, 0), (.58, .19, .54), d, e); ball((0, -.16, 0), (.24, .06, .24), mat('#1d0f0a', .6), e); box((1.45, -.08, 0), (2.1, .14, .2), z, e, bev=.04); box((2.65, -.05, 0), (.5, .14, .32), z, e, bev=.05); box((-.85, -.2, 0), (.12, .08, .5), z, e, bev=.03)
    for k in range(4): tube([(-.85, -.26, -.09 + k * .06), (.8, -.2, -.07 + k * .045), (2.5, -.17, -.07 + k * .045)], .011, mat('#f3ead8', .3), e)
    for k in range(3): [ball((2.5 + k * .15, -.05, q * .22), .06, mat('#f0b436', .2, coat=1), e) for q in (-1, 1)]
    return e
def keller(teppich=True):
    """Gewölbekeller mit Vorhängen, bunten Laternen, Regal, weißem Fell; danach lights()"""
    w = mat('#8a5f4a', .85, bump=3); st = mat('#a97b5c', .8, bump=4); box((0, 4.4, 1.5), (18, .3, 14), w); r = random.Random(6)
    for z in range(9):
        for x in range(-5, 6): 
            if r.random() < .45: box((x * 1.7 + (z % 2) * .8, 4.2, -3.8 + z * .95), (1.5, .12, .82), mat(('#94674f', '#7d5542', '#9f7257')[r.randrange(3)], .85, bump=4), bev=.08)
    for x in range(-6, 7):
        for y in range(-3, 4): box((x * 1.5, y * 1.5, -4.3), (1.45, 1.45, .2), mat('#6d6a78' if (x + y) % 2 else '#57546a', .5, bump=4), bev=.05)
    for x in (-3.5, 3.5): tube([(x + 2.9 * cos(a) * (1 if x < 0 else 1), 3.9, 1.0 + 2.9 * sin(a)) for a in [k * pi / 8 for k in range(9)]], .3, st); 
    box((0, 3.8, -1.6), (.75, .6, 5.4), st, bev=.1); q = mat('#b3202f', .8, sss=.6)
    for d in (-1, 1): [tube([(d * (2.0 + .28 * k), 3.6 - .12 * (k % 2), 3.6), (d * (2.0 + .28 * k), 3.5 - .12 * (k % 2), .5), (d * (2.1 + .28 * k), 3.6, -4.1)], .2, q) for k in range(6)]
    for x, z, c in ((-2.3, 2.2, '#ff9a3c'), (.2, 2.75, '#5ac8ff'), (2.4, 2.1, '#ff5a7a')): tube([(x, 2.2, 6), (x, 2.2, 4), (x, 2.2, z + .4)], .03, mat('#2a1a14', .5)); ball((x, 2.2, z), (.3, .3, .38), mat(c, .3, emit=1.3), None); [cone((x, 2.2, z + d * .4), .2, .14, mat('#d8a840', .25, coat=1), rot=(0 if d > 0 else pi, 0, 0)) for d in (-1, 1)]
    if teppich:
        f = mat('#f4f1ea', .95, sss=.8, bump=16); [ball(p, s_, f) for p, s_ in (((0, .3, -4.2), (3.0, 1.5, .16)), ((-2.6, -.9, -4.2), (.9, .45, .14)), ((2.6, -.9, -4.2), (.9, .45, .14)), ((-2.6, 1.5, -4.2), (.9, .45, .14)), ((2.6, 1.5, -4.2), (.9, .45, .14)))]
def buch(titel='RASPUTIN', autor='by the man who shot him', farbe='#8f1f2f', k=1, par=None):
    """Buchdeckel nach -Y, Schrift aus Blender-Text"""
    e = empty((0, 0, 0), par); e.scale = (k,) * 3; g = mat('#f0c050', .25, coat=1, emit=.12); box((0, 0, 0), (1.9, .3, 2.6), mat(farbe, .4, coat=.4), e, bev=.06); box((.06, 0, 0), (1.86, .22, 2.48), mat('#f6eedb', .8), e, bev=.02)
    for z, b in ((1.12, 1.6), (-1.12, 1.6)): box((0, -.16, z), (b, .03, .05), g, e, bev=.01)
    for s_, z, h in ((titel, .62, .3), (autor, .3, .155)):
        c = bpy.data.curves.new('txt', 'FONT'); c.body = s_; c.size = h; c.align_x = 'CENTER'; c.extrude = .012; o = link(bpy.data.objects.new('txt', c), g, e); o.location = (0, -.17, z); o.rotation_euler = (pi / 2, 0, 0)
    return e
def knall(par=None, k=1):
    """Comic-Stern für einen Schuss, Fläche nach -Y; per scale ein-/ausblenden"""
    e = empty((0, 0, 0), par)
    for q, c, y in ((1.0, '#ff7a1a', 0), (.7, '#ffd23c', -.08), (.4, '#fffbe0', -.16)):
        v = [(cos(i * pi / 9) * q * k * (1 if i % 2 else .55), y, sin(i * pi / 9) * q * k * (1 if i % 2 else .55)) for i in range(18)]; me = bpy.data.meshes.new('kn'); me.from_pydata(v, [], [tuple(range(18))]); link(bpy.data.objects.new('kn', me), mat(c, .6, emit=1.4), e)
    return e
class Liegen:
    """Figur um die Füße kippen: k=1 liegt auf der Seite (Kopf links, Gesicht zur Kamera), k=0 steht"""
    def __init__(s, p, x=0, y=0): s.e = empty((x, y, -4.2)); s.x = x; p.root.parent = s.e; p.root.location = (0, 0, 4.2)
    def set(s, k): s.e.rotation_euler = (0, -k * pi / 2, 0); s.e.location.z = -4.2 + 1.0 * cl(k)
class Wimpern:
    """Dicke dunkle Lidlinie für geschlossene Augen (tot, schlafend): ohne sie wirken zwei geschlossene Kugelaugen wie nackte Haut. zu(i, 1) nach jedem setface"""
    def __init__(s, p):
        m = mat('#140c0a', .5); s.p = p; s.w = []
        for d, e in zip((-1, 1), p.eyes):
            q = empty((0, 0, 0), e.root); R_ = e.r * 1.12; F_ = lambda x, z: (x, -math.sqrt(max(0, R_ * R_ - x * x - z * z)), z); tube([F_(-.36, .02), F_(-.2, -.07), F_(0, -.1), F_(.2, -.07), F_(.36, .02)], [.02, .045, .055, .045, .02], m, q)
            for x in (-.28, -.1, .1, .28): a = Vector(F_(x, -.07)); tube([a, a + Vector((x * .35, -.07, -.13))], [.03, .01], m, q)
            s.w.append(q)
    def zu(s, i, k):
        for c in s.w[i].children: c.hide_render = not k
        if k: s.p.eyes[i].root.scale = (.8,) * 3
# ---------- 31.12.2026 Lustig: sprechender Eiffelturm, Paris, Hotel, Zug, Dampfer, Papier ----------
def text3d(s_, h, m, par=None, loc=(0, 0, 0), extr=.012):
    """Schrift nach -Y, mittig"""
    c = bpy.data.curves.new('txt', 'FONT'); c.body = s_; c.size = h; c.align_x = 'CENTER'; c.extrude = extr; o = link(bpy.data.objects.new('txt', c), m, par); o.location = loc; o.rotation_euler = (pi / 2, 0, 0); return o
class Turm:
    """Sprechender Eiffelturm: Gesicht-Mitte (0,0,0), Füße z -4.2, Spitze z 3.6, blickt nach -Y; Arme mit Handschuhen, Lippenstift"""
    PR = [(-4.1, 2.05), (-3.3, 1.72), (-2.35, 1.42), (-1.15, 1.12), (0, .98), (1.0, .72), (1.8, .46), (2.7, .24)]
    def __init__(s, k=1, farbe='#b9753a', par=None):
        s.root = empty((0, 0, 0), par); s.g = g = empty((0, 0, 0), s.root); g.scale = (k,) * 3; s.k = k; m = s.m = mat(farbe, .42, coat=.4, bump=5); d = mat('#8a5226', .5, coat=.3); go = mat('#f0b436', .22, coat=1); P = s.PR
        for x in (-1, 1):
            for y in (-1, 1): tube([(x * w, y * w * .8, z) for z, w in P], [.27, .25, .22, .2, .17, .14, .11, .08], m, g)
        for i in range(len(P) - 1):
            (z0, a), (z1, b) = P[i], P[i + 1]
            for q in (-1, 1):
                if i > 0: tube([(-q * a, -a * .8, z0), (0, -(a + b) * .4, (z0 + z1) / 2), (q * b, -b * .8, z1)], .065, d, g)
                for sx_ in (-1, 1): tube([(sx_ * a, -q * a * .8, z0), (sx_ * (a + b) / 2, 0, (z0 + z1) / 2), (sx_ * b, q * b * .8, z1)], .065, d, g)
        for y in (-1, 1): tube([(cos(a) * 1.6, y * 1.25, -3.75 + 1.25 * sin(a)) for a in [j * pi / 10 for j in range(11)]], .11, m, g)
        for z, w, h in ((-2.3, 1.72, .26), (-1.12, 1.36, .22), (1.62, .72, .18), (2.7, .4, .2)): box((0, 0, z), (w * 2, w * 1.65, h), m, g, bev=.06); box((0, 0, z + h * .62), (w * 2.06, w * 1.7, .07), go, g, bev=.03)
        ball((0, 0, 2.98), (.3, .26, .3), m, g); tube([(0, 0, 3.1), (0, 0, 3.4), (0, 0, 3.75)], [.07, .05, .02], m, g); ball((0, 0, 3.78), .08, go, g)
        s.kopf = ball((0, .0, .12), (1.0, .86, 1.15), m, g); lid = mat('#d98a9a', .4, coat=.4)
        s.eyes = [Eye(g, (x * .40, -.70, .38), .38, '#2f8f97', lid) for x in (-1, 1)]; br = mat('#4a2614', .5)
        s.brow = [tube([(-.26, 0, 0), (0, -.04, .07), (.26, 0, 0)], [.03, .065, .03], br, empty((x * .43, -1.03, .84), g)) for x in (-1, 1)]
        for x in (-1, 1):
            for j in range(3): tube([(x * (.66 + .06 * j), -.93 + .05 * j, .56 - .06 * j), (x * (.84 + .07 * j), -1.0 + .06 * j, .72 - .1 * j)], [.035, .012], mat('#1a0f0c', .4), g)
            ball((x * .72, -.70, -.12), (.17, .07, .11), mat('#e8806a', .7), g)
        s.mouth = ball((0, -.88, -.42), (.28, .14, .1), mat('#3a0d10', .35), g); s.tongue = ball((0, -.96, -.5), (.14, .07, .05), mat('#d8596a', .3, coat=.5), g); s.lip = tube([(cos(a) * .3, -.95, -.42 + sin(a) * .1) for a in [j * pi / 8 for j in range(17)]], .055, mat('#d3203f', .25, coat=.9), g)
        s.arm = [tube([(0, 0, 0)] * 3, [.13, .12, .11], m, g) for _ in range(2)]; s.hand = []
        for x in (-1, 1):
            h = empty((0, 0, 0), g); w_ = mat('#ffffff', .5); ball((0, 0, 0), .21, w_, h); [ball(((j - 1) * .13, -.04, .2), (.075, .08, .14), w_, h) for j in range(3)]; s.hand.append(h)
        s.arme((-1.75, -.5, -.9), (1.75, -.5, -.9)); s.set()
    def arme(s, l, r):
        for i, (d, h) in enumerate(((-1, l), (1, r))): a = Vector((d * 1.02, -.15, -.75)); h = Vector(h); settube(s.arm[i], [a, (a + h) / 2 + Vector((d * .22, 0, -.15)), h], [.13, .12, .11]); s.hand[i].location = h
    def set(s, mund=.1, gx=0, gz=0, offen=.85, brow=0, bz=0, big=1, breit=1, q=0):
        for e in s.eyes: e.set(gx, gz, offen, 0, big)
        for d, b in zip((-1, 1), s.brow): b.parent.rotation_euler = (0, -d * brow * .45, 0); b.parent.location.z = .87 + .1 * bz
        w, h = .27 * breit, .03 + .24 * mund; z = -.36 - .16 * mund; s.mouth.scale = (w, .14, h); s.mouth.location.z = z; settube(s.lip, [(cos(a) * (w + .01), -.93 - .06 * abs(sin(a)), z + sin(a) * (h + .02)) for a in [j * pi / 8 for j in range(17)]], .055)
        s.tongue.location.z = z - h * .5; s.tongue.scale = (w * .55, .08, h * .4); s.tongue.hide_render = mund < .22; s.g.scale = (s.k * (1 - q * .4), s.k * (1 - q * .4), s.k * (1 + q))
def paris(turm=False, x=2.6):
    """Platz in Paris am Tag: helle Häuserzeile mit blauen Dächern, Laternen, Wölkchen (mit Licht)"""
    box((0, 2, -4.4), (40, 30, .3), mat('#cdb58c', .85, bump=6)); ball((0, 40, -6), (50, 3, 34), mat('#8fd0f0', .9, emit=.55)); r = random.Random(9); ro = mat('#4f6f9a', .6, coat=.2); fe = mat('#35507a', .25, coat=.8); we = mat('#fff7e6', .6); ir = mat('#2a3038', .4, coat=.6)
    for k in range(6):
        X = -9.5 + k * 3.8; H = 5.2 + r.uniform(-.4, .7); c = mat(('#f0dfb8', '#e8c9a0', '#f3e6cc', '#e2bfa8')[k % 4], .8, bump=3); box((X, 13, -4.3 + H / 2), (3.7, 3, H), c); box((X, 13, -4.3 + H + .55), (3.4, 2.6, 1.2), ro, bev=.3)
        for i in (-1, 0, 1):
            for z in range(3): box((X + i * 1.1, 11.45, -3.2 + z * 1.6), (.62, .12, 1.05), fe, bev=.03); box((X + i * 1.1, 11.35, -3.8 + z * 1.6), (.8, .25, .12), we, bev=.03)
            box((X + i * 1.1, 11.6, -4.3 + H + .5), (.5, .2, .6), we, bev=.05)
    for q in (-4.6, 4.8): tube([(q, 7.5, -4.3), (q, 7.5, -2), (q, 7.5, .2)], [.13, .08, .06], ir); ball((q, 7.5, .5), .32, mat('#fff0c0', .3, emit=.5)); cone((q, 7.5, .9), .3, .25, ir)
    for k in range(4): wolke((-9 + k * 6, 32, 7 + (k % 2) * 3), 1.4, mat('#ffffff', .9, emit=.6), 30 + k)
    for k in range(5): ball((-8 + k * 4.2, 10.5, -3.9), (1.0, .7, .85), mat(('#5f9f4a', '#4f8f45')[k % 2], .85, bump=3))
    area((-6, -7, 8), (0, 0, -1), 3.2, 2300, (1, .93, .78)); area((6, -4, 3), (0, 0, -1), 4, 480, (.75, .85, 1)); area((3, 6, 6), (0, 0, -1), 3, 900, (1, .9, .7)); world((.32, .5, .72), .75)
def hotel(wand='#2f6b62'):
    """Vornehmes Pariser Hotelzimmer: Fenster, Goldrahmen, Kronleuchter; danach lights()"""
    raum(wand, '#8a5630', '#f0e2c4', 'tag', 2); g = mat('#f0b436', .22, coat=1); tube([(1.5, 2.6, 7), (1.5, 2.6, 5), (1.5, 2.6, 3.5)], .05, g); tube([(1.5 + cos(a) * .95, 2.6 + sin(a) * .7, 3.3) for a in [k * pi / 12 for k in range(25)]], .06, g)
    for k in range(8): a = k * pi / 4; x, y = 1.5 + cos(a) * .95, 2.6 + sin(a) * .7; cone((x, y, 3.55), .06, .36, mat('#fff7e6', .5), r2=.06); ball((x, y, 3.85), (.07, .07, .14), mat('#ffd86a', .4, emit=1.6)); ball((x, y, 3.05), (.07, .07, .13), mat('#dff2ff', .05, coat=1))
def schiebermuetze(p, farbe='#7a6a4a'):
    m = mat(farbe, .85, sss=.5, bump=12); e = empty((0, .06, .72), p.head); e.rotation_euler = (-.05, 0, 0); ball((0, .0, .22), (1.22, 1.18, .42), m, e, rot=(.12, 0, 0)); ball((0, -1.02, -.02), (.72, .45, .07), m, e, rot=(.25, 0, 0)); ball((0, .05, .64), .1, m, e); return e
def zeitung(par=None, titel='LE JOURNAL', k=1):
    e = empty((0, 0, 0), par); e.scale = (k,) * 3; w = mat('#f4eedd', .9); t = mat('#2a2a2e', .7); g = mat('#9a968a', .8)
    for d in (-1, 1): box((d * .68, 0, 0), (1.36, .03, 1.9), w, e, rot=(0, 0, d * .12), bev=.01)
    text3d(titel, .32, t, e, (0, -.12, .6), .006)
    for c in (-1, 1):
        for i in range(7): box((c * .66, -.11, .36 - i * .17), (1.0, .02, .06), g, e, rot=(0, 0, c * .12), bev=.005)
    return e
def zettel(zeilen, par=None, b=1.7, h=1.2, stempel=None):
    """Papier nach -Y; zeilen = [(Text, Höhe z, Größe)]; stempel = Text rot schräg"""
    e = empty((0, 0, 0), par); box((0, 0, 0), (b, .04, h), mat('#fbf3df', .85), e, bev=.012); box((0, -.02, 0), (b * .94, .03, h * .92), mat('#f3e6c4', .85), e, bev=.01); [text3d(s_, q, mat('#2a2430', .6), e, (0, -.045, z), .006) for s_, z, q in zeilen]
    if stempel: s_ = text3d(stempel, h * .2, mat('#d3202f', .5, emit=.15), e, (0, -.06, -h * .32), .008); s_.rotation_euler = (pi / 2, -.18, 0)
    return e
def umschlag(par=None, k=1):
    e = empty((0, 0, 0), par); e.scale = (k,) * 3; box((0, 0, 0), (1.7, .08, 1.1), mat('#f6ead0', .8), e, bev=.02); [tube([(d * .83, -.06, .52), (d * .4, -.07, .2), (0, -.08, -.08)], .025, mat('#c9b48a', .7), e) for d in (-1, 1)]; ball((0, -.09, -.08), (.2, .07, .2), mat('#c2203a', .3, coat=.8), e); return e
def geldkoffer(par=None, k=1, voll=True):
    """offener Koffer mit Scheinbündeln, Öffnung nach -Y/oben"""
    e = empty((0, 0, 0), par); e.scale = (k,) * 3; l = mat('#7a4424', .4, coat=.5, bump=8); g = mat('#f0b436', .22, coat=1); box((0, 0, 0), (2.3, 1.5, .55), l, e, bev=.08); box((0, .82, .85), (2.3, .22, 1.5), l, e, rot=(-.18, 0, 0), bev=.08); box((0, .70, .85), (2.05, .1, 1.28), mat('#c23b4a', .8), e, rot=(-.18, 0, 0), bev=.03)
    if voll:
        for x in range(4):
            for y in range(2): box((-.8 + x * .53, -.35 + y * .62, .34 + .05 * ((x + y) % 2)), (.48, .56, .22), mat('#8fc98a', .7), e, bev=.02); box((-.8 + x * .53, -.35 + y * .62, .35 + .05 * ((x + y) % 2)), (.14, .58, .23), mat('#fff3d0', .7), e, bev=.01)
    for d in (-1, 1): box((d * .7, -.77, .1), (.24, .06, .2), g, e, bev=.02)
    return e
def lok(par=None):
    """Dampflok von der Seite, fährt nach -X, Fenster des Führerstands/Wagens bei x 2.6..5; Räder z -1.3"""
    e = empty((0, 0, 0), par); r = mat('#2f6b52', .3, coat=.8); s_ = mat('#23242a', .4, coat=.6); ro = mat('#c23b2c', .35, coat=.7); g = mat('#f0b436', .22, coat=1); cone((-2.2, 0, 0), .85, 3.6, r, e, rot=(0, R(90), 0), r2=.85, bev=.08); cone((-4.05, 0, 0), .9, .3, s_, e, rot=(0, R(90), 0), r2=.9, bev=.06); cone((-3.3, 0, 1.15), .3, .9, s_, e, r2=.42); ball((-1.9, 0, .85), (.38, .38, .45), g, e); box((-1.6, 0, -.85), (5.4, 1.5, .35), ro, e, bev=.06)
    for x in (-3.0, -1.0): tube([(x, .87 * cos(a), .87 * sin(a)) for a in [k * pi / 10 for k in range(21)]], .05, g, e)
    ball((-4.25, -.3, .35), .22, mat('#fff0c0', .2, emit=1.2), e); s_r = []
    for x, q in ((-3.4, .5), (-2.2, .5), (-.9, .72), (.6, .72)):
        w = empty((x, -.85, -1.55 + q), e); tube([(cos(a) * q, 0, sin(a) * q) for a in [k * pi / 10 for k in range(21)]], .11, s_, w); [box((0, 0, 0), (q * 1.9, .08, .1), ro, w, rot=(0, k * pi / 3, 0), bev=.02) for k in range(3)]; s_r.append(w)
    return e, s_r
def dampfer(par=None, name=''):
    """Ozeandampfer von der Seite, Bug nach -X, Deck z .5"""
    e = empty((0, 0, 0), par); s_ = mat('#24304a', .35, coat=.7); w = mat('#fbf7ee', .5); ro = mat('#c23b2c', .35, coat=.7); box((.4, 0, -.35), (7.2, 1.7, 1.5), s_, e, bev=.25); cone((-3.6, 0, -.35), .95, 2.0, s_, e, rot=(0, R(-90), 0), r2=.1, seg=4); box((.3, 0, .5), (7.6, 1.8, .16), w, e, bev=.05); box((.8, 0, 1.0), (4.6, 1.3, .9), w, e, bev=.08)
    for x in (-.6, 1.0, 2.6): cone((x, .1, 2.1), .42, 1.5, ro, e, r2=.42); cone((x, .1, 2.75), .44, .3, mat('#23242a', .4), e, r2=.44)
    for k in range(9): ball((-2.3 + k * .72, -.87, -.15), (.15, .06, .15), mat('#ffd86a', .3, emit=.8), e)
    return e
# ---------- 1.1.2027 Emu War: Emu, Emu-Herde, Outback, Schlapphut, Lewis-MG, Laster, Wappen ----------
def straehnen(liste, rad, m, par=None):
    """viele Strähnen/Halme/Federn als EIN Objekt; liste = [[p0, p1, p2], ...], rad = Radien je Punkt"""
    cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 1; cu.resolution_u = 4; cu.use_fill_caps = True
    for P in liste:
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(P) - 1)
        for b, q, r in zip(sp.bezier_points, P, rad): b.co = q; b.handle_left_type = b.handle_right_type = 'AUTO'; b.radius = r
    return link(bpy.data.objects.new('s', cu), m, par)
class Emu:
    """Sprechender Emu: Kopf-Mitte (0,0,0), blickt nach -Y, Füße bei z -5.6*k (auf dem Boden: root.location.z = -4.2 + 5.6*k). set() Gesicht, lauf(t) Beine, hals(dx, dz) Kopf verschieben"""
    def __init__(s, k=1, seed=1, medaille=False):
        s.k = k; r = random.Random(seed); s.root = empty(); s.g = g = empty((0, 0, 0), s.root); g.scale = (k,) * 3; s.head = h = empty((0, 0, 0), g); sk = s.sk = mat('#6fa3bd', .5, sss=.3, bump=6); fe = mat('#7a5c3c', .8, sss=.5, bump=12); f2 = mat('#57402a', .8, sss=.5, bump=12); dk = mat('#2c2226', .7, sss=.3, bump=14); sn = mat('#4a4048', .3, coat=.6)
        ball((0, .05, 0), (.74, .78, .68), sk, h)
        s.eyes = [Eye(h, (d * .40, -.46, .22), .37, '#d9781e', sk) for d in (-1, 1)]; s.brow = [tube([(-.25, 0, 0), (0, -.04, .06), (.25, 0, 0)], [.04, .08, .04], dk, empty((d * .42, -.80, .66), h)) for d in (-1, 1)]
        s.up = ball((0, -.95, -.14), (.34, .66, .13), sn, h); ball((0, -1.5, -.18), (.14, .16, .1), sn, h); s.jaw = empty((0, -.45, -.24), h); ball((0, -.48, -.03), (.29, .58, .09), sn, s.jaw); ball((0, -.42, .03), (.23, .48, .07), mat('#d8596a', .3, coat=.6), s.jaw)
        for d in (-1, 1): ball((d * .13, -1.22, -.06), (.05, .09, .04), mat('#17100f', .6), h)
        straehnen([[(cos(a) * q, .1 + sin(a) * q, .58), (cos(a) * q * 1.5, .15 + sin(a) * q * 1.5, .95 + r.uniform(0, .2)), (cos(a) * q * 2.4 + r.uniform(-.1, .1), .25 + sin(a) * q * 2.2, 1.05 + r.uniform(-.1, .35))] for a, q in [(r.uniform(0, 6.28), r.uniform(.05, .36)) for _ in range(46)]], [.07, .06, .012], dk, h)
        s.neck = tube([(0, 0, 0)] * 4, [.34, .36, .5, .85], sk, g); s.nf = None
        ball((0, 2.35, -2.7), (1.35, 1.95, 1.15), f2, g); L1, L2 = [], []
        for i in range(330):
            a = r.uniform(0, 2 * pi); z = r.uniform(-.55, 1); q = math.sqrt(1 - z * z); n = Vector((cos(a) * q, sin(a) * q, z)); p = Vector((n.x * 1.3, 2.35 + n.y * 1.9, -2.7 + n.z * 1.1)); o = Vector((n.x * .35, n.y * .3 + .25, -.35)); (L1 if i % 3 else L2).append([p, p + n * .16 + o * .6, p + n * .1 + o * 1.5])
        for i in range(70):
            a = r.uniform(0, 2 * pi); z = r.uniform(-2.5, -1.35); q = lerp(.42, .95, (-1.35 - z) / 1.15); p = Vector((cos(a) * q, .75 + (-1.35 - z) * .3 + sin(a) * q * .8, z)); o = Vector((cos(a) * .22, sin(a) * .2, -.3)); L1.append([p, p + o * .7, p + o * 1.6])
        straehnen(L1, [.1, .085, .015], fe, g); straehnen(L2, [.1, .085, .015], f2, g); s.leg = []
        for d in (-1, 1):
            e = empty((d * .52, 2.35, -3.4), g); ball((0, 0, -.1), (.42, .5, .55), f2, e); kn = empty((0, 0, -.55), e); tube([(0, 0, .1), (0, .12, -.5), (0, .05, -1.0)], [.17, .13, .12], sn, kn); fu = empty((0, .05, -1.05), kn); [tube([(0, 0, .05), (x * .2, -.3, -.05), (x * .38, -.62, -.08)], [.12, .11, .05], sn, fu) for x in (-1, 0, 1)]; s.leg.append((e, kn, fu))
        if medaille: go = mat('#f0b436', .2, coat=1, emit=.1); b = mat('#c2203a', .6, sss=.4); [tube([(d * .5, .1, -1.0), (d * .48, -.62, -1.35), (0, -1.0, -1.95)], .08, b, g) for d in (-1, 1)]; cone((0, -1.05, -2.3), .46, .12, go, g, rot=(R(90), 0, 0), r2=.46, bev=.04); text3d('1', .5, mat('#8a5a10', .4), g, (0, -1.13, -2.47))
        s.hals(); s.set(); s.beine(0, 0)
    def hals(s, dx=0, dz=0, dy=0, rot=(0, 0, 0)):
        h = Vector((dx, dy, dz)); s.head.location = h; s.head.rotation_euler = rot; settube(s.neck, [h + Vector((0, .25, -.25)), h * .75 + Vector((0, .45, -.95)), h * .3 + Vector((0, .75, -1.75)), (0, 1.25, -2.5)], [.34, .36, .48, .85])
    def set(s, mund=.1, gx=0, gz=0, offen=.85, brow=0, bz=0, big=1):
        for e in s.eyes: e.set(gx, gz, offen, 0, big)
        for d, b in zip((-1, 1), s.brow): b.parent.rotation_euler = (0, -d * brow * .45, 0); b.parent.location.z = .66 + .1 * bz
        s.jaw.rotation_euler = (.06 + .62 * mund, 0, 0)
    def beine(s, a, b):
        for (e, kn, fu), q in zip(s.leg, (a, b)): e.rotation_euler = (q, 0, 0); kn.rotation_euler = (-max(0, q) * .9 - .05, 0, 0); fu.rotation_euler = (-q * .3, 0, 0)
    def lauf(s, t, w=15, amp=.75, ph=0): a = amp * sin(t * w + ph); s.beine(a, -a); s.g.location.z = .16 * s.k * abs(cos(t * w + ph)); return a
class EmuKlein:
    """schlichter Emu für Herden (läuft in lokale -Y-Richtung, Füße bei z 0, ~3.6 hoch bei k=1); set(t) laufen, pick=True frisst"""
    _f = {}
    def __init__(s, loc, rot=0, k=1, seed=0):
        r = random.Random(seed); s.r = empty(loc); s.r.rotation_euler = (0, 0, rot); s.r.scale = (k,) * 3; s.p = r.uniform(0, 6); s.w = r.uniform(13, 17); b = mat(('#7a5c3c', '#6a4e33', '#866845')[seed % 3], .85, sss=.5, bump=12); d = mat('#4a4048', .4); n = mat('#6fa3bd', .5, sss=.3); s.b = empty((0, 0, 0), s.r); ball((0, .35, 1.75), (.62, .95, .58), b, s.b, rot=(-.12, 0, 0))
        for q in range(7): a = q * .9; ball((cos(a) * .36, .5 + sin(a) * .5, 1.55 + .12 * (q % 3)), (.33, .5, .42), b, s.b)
        s.h = empty((0, -.3, 1.9), s.b); tube([(0, .1, -.1), (0, -.18, .55), (0, -.22, 1.3)], [.3, .16, .14], n, s.h); ball((0, -.26, 1.45), (.24, .3, .23), n, s.h); cone((0, -.62, 1.4), .12, .45, d, s.h, rot=(R(90), 0, 0)); ball((0, -.1, 1.68), (.14, .16, .12), mat('#2c2226', .7, sss=.3, bump=14), s.h)
        for x in (-1, 1): ball((x * .16, -.42, 1.54), .115, mat('#fdf8ee', .12, coat=1), s.h); ball((x * .17, -.51, 1.55), .06, mat('#0b0708', .08, coat=1), s.h)
        s.l = []
        for x in (-1, 1): e = empty((x * .25, .35, 1.35), s.b); tube([(0, 0, 0), (0, .1, -.65), (0, 0, -1.3)], [.13, .07, .06], d, e); ball((0, -.12, -1.32), (.13, .25, .05), d, e); s.l.append(e)
    def set(s, t, lauf=1, pick=0):
        a = .75 * lauf * sin(t * s.w + s.p); s.l[0].rotation_euler = (a, 0, 0); s.l[1].rotation_euler = (-a, 0, 0); s.b.location.z = .12 * lauf * abs(cos(t * s.w + s.p)); s.h.rotation_euler = (.15 * lauf + pick * (1.75 + .25 * sin(t * 9 + s.p)) + .06 * sin(t * s.w + s.p), 0, 0)
def outback(weizen=True, zaun=False, vorn=-1.0, wasser=False):
    """Rote Erde, Weizenfeld, Eukalyptus, Hitzehimmel, Licht. wasser=True: Damm/Wasserloch statt Weizen"""
    er = mat('#c4683a', .9, bump=5); box((0, 6, -4.4), (70, 60, .3), er); ball((0, 46, -7), (80, 3, 64), mat('#7cc6f0', .9, emit=.55)); ball((0, 43, -11), (50, 2, 14), mat('#ffe2b0', .9, emit=.5)); r = random.Random(8)
    for k in range(9): x = -17 + k * 4.2 + r.uniform(-1, 1); y = r.uniform(20, 27); tube([(x, y, -4.3), (x + .3, y, -2), (x + r.uniform(-.5, .8), y, .2)], [.3, .22, .16], mat('#e8dcc8', .7, bump=4)); [ball((x + r.uniform(-1.3, 1.5), y, .6 + r.uniform(-.5, .9)), (r.uniform(.8, 1.3), .8, r.uniform(.5, .8)), mat(('#7f9a5a', '#6a8a52')[q % 2], .9, bump=4)) for q in range(5)]
    for k in range(4): wolke((-12 + k * 8, 38, 8 + (k % 2) * 3), 1.5, mat('#ffffff', .9, emit=.6), 40 + k)
    if weizen:
        H, A = [], []
        for i in range(1500):
            y = vorn + 17 * r.random() ** 1.5; x = r.uniform(-1, 1) * (4.5 + y * .55); h = r.uniform(1.0, 1.45); w = r.uniform(-.15, .2); H.append([(x, y, -4.3), (x + w * .4, y, -4.3 + h * .6), (x + w, y, -4.3 + h)]); A.append([(x + w, y, -4.35 + h), (x + w * 1.3, y, -4.1 + h), (x + w * 1.8, y, -3.9 + h)])
        straehnen(H, [.035, .03, .025], mat('#d9a53a', .8)); straehnen(A, [.05, .095, .02], mat('#f2c250', .7, sss=.4))
    else: [ball((r.choice((-1, 1)) * r.uniform(3, 11), r.uniform(3, 16), -4.2), (r.uniform(.4, .9), .5, r.uniform(.3, .6)), mat(('#9aa05a', '#b59a4a')[k % 2], .9, bump=6)) for k in range(16)]
    if wasser: ball((0, 7.5, -4.33), (6.5, 3.6, .14), mat('#3f8fb0', .08, coat=1, bump=1.5)); tube([(-8, 11.3, -4.2), (-3, 11.9, -3.7), (3, 11.9, -3.7), (8, 11.3, -4.2)], [.6, .9, .9, .6], er)
    if zaun: drahtzaun((0, zaun if zaun is not True else 4, 0))
    area((-6, -7, 8), (0, 0, -1), 3.2, 2300, (1, .9, .7)); area((6, -4, 3), (0, 0, -1), 4, 420, (.75, .85, 1)); area((3, 6, 6), (0, 0, -1), 3, 1100, (1, .85, .6)); world((.42, .5, .62), .75)
def drahtzaun(loc=(0, 0, 0), h=2.6, par=None, n=7, b=2.2):
    e = empty(loc, par); m = mat('#8a6a48', .85, bump=8); w = mat('#8d98a3', .3, coat=.6); X = b * (n - 1) / 2; [tube([(-X + i * b, 0, -4.4), (-X + i * b + .04, 0, -4.3 + h * .5), (-X + i * b, 0, -4.2 + h)], .14, m, e) for i in range(n)]
    straehnen([[(-X - 1, -.14, -4.2 + h * z), (0, -.14, -4.22 + h * z), (X + 1, -.14, -4.2 + h * z)] for z in (.15, .38, .61, .84, .96)], [.03] * 3, w, e); straehnen([[(-X + j * .44, -.13, -4.2), (-X + j * .44, -.13, -4.2 + h * .45), (-X + j * .44, -.13, -4.2 + h * .9)] for j in range(int(X * 2 / .44) + 1)], [.017] * 3, w, e); return e
def schlapphut(p, farbe='#a98a58', federn=0, band='#6a4a2a'):
    """australischer Slouch Hat, linke Krempe (im Bild rechts) hochgeklappt; federn = Anzahl Emu-Federn"""
    m = mat(farbe, .8, sss=.5, bump=12); e = empty((0, .06, .72), p.head); e.rotation_euler = (-.1, 0, 0); lathe([(.02, .86), (.35, .8), (.62, .86), (.84, .7), (.95, .1), (1.0, .02)], m, e); tube([(cos(a) * .98, sin(a) * .98, .14) for a in [k * pi / 16 for k in range(33)]], .085, mat(band, .7, sss=.4), e); vs, fs = [], []
    for i in range(41):
        a = i / 40 * 2 * pi; u = max(0, cos(a)) ** 1.5
        for q in (0, .5, 1): R_ = .93 + .68 * q * (1 - .8 * u); vs.append((cos(a) * R_, sin(a) * R_, .02 - .07 * q * (1 - u) + .78 * q * u))
    for i in range(40): [fs.append((i * 3 + q, i * 3 + q + 1, i * 3 + q + 4, i * 3 + q + 3)) for q in (0, 1)]
    me = bpy.data.meshes.new('kr'); me.from_pydata(vs, [], fs); smooth(me); o = link(bpy.data.objects.new('kr', me), m, e); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .08; u_ = o.modifiers.new('u', 'SUBSURF'); u_.levels = u_.render_levels = 1; ball((1.12, -.12, .42), (.06, .17, .17), mat('#f0b436', .22, coat=1), e)
    if federn: r = random.Random(2); straehnen([[(1.1, -.1, .4), (1.25 + r.uniform(-.1, .2), r.uniform(-.3, .2), 1.0), (1.45 + r.uniform(-.3, .45), r.uniform(-.45, .4), 1.35 + r.uniform(-.3, .4))] for _ in range(federn)], [.05, .06, .012], mat('#57402a', .8, sss=.5), e)
    return e
def lewis(par=None, k=1):
    """Lewis-MG als Spielzeug: dicker Kühlmantel nach -X, Tellermagazin, Kolben nach +X, Zweibein; Mündungsfeuer .knall"""
    e = empty((0, 0, 0), par); e.scale = (k,) * 3; m = mat('#4b525e', .3, coat=.8); d = mat('#2f343d', .35, coat=.6); h = mat('#7a4a26', .5, coat=.4, bump=8); cone((-1.15, 0, 0), .2, 1.9, m, e, rot=(0, R(90), 0), r2=.2, bev=.04); cone((-2.2, 0, 0), .12, .3, d, e, rot=(0, R(90), 0), r2=.14); box((.2, 0, -.02), (1.0, .26, .34), d, e, bev=.05); cone((.05, 0, .27), .52, .18, m, e, r2=.52, bev=.04); [box((.05, 0, .37), (.95, .05, .03), d, e, rot=(0, 0, j * pi / 4), bev=.01) for j in range(4)]; box((1.15, 0, -.12), (1.0, .2, .36), h, e, rot=(0, .12, 0), bev=.08); box((.45, 0, -.35), (.16, .16, .42), h, e, rot=(0, -.3, 0), bev=.04)
    s_ = [tube([(-1.5, 0, -.15), (-1.5, y * .3, -.6), (-1.5, y * .55, -1.05)], .055, d, e) for y in (-1, 1)]; kn = knall(e, .62); kn.location = (-2.75, 0, 0); kn.scale = (.001,) * 3; return e, kn, s_
def laster(par=None, farbe='#5f7a4a'):
    """Pritschenwagen um 1930, fährt nach -X; Räder unten z -1.5, Pritsche oben z .35 bei x .4..3.4. Rückgabe (e, Räder)"""
    e = empty((0, 0, 0), par); m = mat(farbe, .35, coat=.7); d = mat('#23242a', .5, coat=.3); h = mat('#8a5f38', .7, bump=6); g = mat('#d9dde2', .2, coat=1); box((-2.5, 0, -.25), (1.7, 1.2, .85), m, e, bev=.15); box((-3.4, 0, -.25), (.14, 1.0, .8), g, e, bev=.05); box((-.95, 0, .2), (1.5, 1.6, 1.0), m, e, bev=.1); box((-.9, 0, 1.55), (1.75, 1.75, .18), m, e, bev=.08); [box((x, y, 1.05), (.12, .12, .95), m, e, bev=.03) for x in (-1.6, -.25) for y in (-.72, .72)]; box((1.9, 0, 0), (3.6, 1.9, .2), h, e, bev=.04); [box((1.9, y, .42), (3.6, .1, .34), h, e, bev=.03) for y in (-.92, .92)]; box((0, 0, -.55), (6.2, .9, .22), d, e, bev=.05); W_ = []
    for y in (-.5, .5): ball((-3.35, y * 1.3, .1), .24, mat('#fff0c0', .2, emit=.8), e)
    for x in (-2.5, 2.3):
        for y in (-.95, .95): w = empty((x, y, -.9), e); cone((0, 0, 0), .62, .3, d, w, rot=(R(90), 0, 0), r2=.62, bev=.1); cone((0, -.14 if y < 0 else .14, 0), .32, .1, mat('#e9d9a8', .4), w, rot=(R(90), 0, 0), r2=.32); [box((0, -.2 if y < 0 else .2, 0), (.56, .03, .07), d, w, rot=(0, j * pi / 3, 0), bev=.01) for j in range(3)]; W_.append(w)
        box((x, -.95, -.22), (1.5, .5, .1), m, e, bev=.04)
    return e, W_
def wappen(par=None, k=1):
    """Spielzeug-Version des australischen Wappens von 1912: Schild mit 6 Feldern, Stern, Känguru links, Emu rechts, Schriftband"""
    e = empty((0, 0, 0), par); e.scale = (k,) * 3; g = mat('#f0b436', .22, coat=1); w = mat('#fbf7ee', .6); C = ('#fbf7ee', '#2257c9', '#3f78d0', '#f6d23c', '#f6e7a0', '#e9e4d4'); box((0, 0, .1), (1.9, .2, 1.75), g, e, bev=.12); box((0, 0, -.72), (1.3, .2, .6), g, e, rot=(0, R(45), 0), bev=.1)
    for i in range(6): box((-.56 + .56 * (i % 3), -.11, .5 - .72 * (i // 3)), (.5, .1, .64), mat(C[i], .5), e, bev=.05)
    box((-.56, -.19, .5), (.5, .06, .12), mat('#c2203a', .5), e, bev=.01); box((-.56, -.19, .5), (.12, .06, .62), mat('#c2203a', .5), e, bev=.01); [ball((x * .1, -.19, .5 + z * .12), .05, w, e) for x, z in ((0, 1.6), (0, -1.6), (1.2, .2), (-1.2, .2), (.5, -.4))]; ball((.56, -.19, .5), (.15, .05, .15), g, e); ball((-.56, -.19, -.22), (.17, .05, .1), mat('#c2203a', .5), e); ball((0, -.19, -.22), (.15, .05, .12), mat('#17110f', .5), e); ball((.56, -.19, -.22), (.17, .05, .1), mat('#c2203a', .5), e)
    v = [(cos(i * pi / 7 + pi / 2) * (.42 if i % 2 == 0 else .2), 0, 1.5 + sin(i * pi / 7 + pi / 2) * (.42 if i % 2 == 0 else .2)) for i in range(14)]; me = bpy.data.meshes.new('st'); me.from_pydata(v, [], [tuple(range(14))]); o = link(bpy.data.objects.new('st', me), g, e); o.modifiers.new('s', 'SOLIDIFY').thickness = .12
    f = mat('#c9743c', .7, sss=.4, bump=10); x = -1.75; ball((x, 0, -.5), (.5, .32, .62), f, e); ball((x + .12, 0, .15), (.33, .26, .5), f, e); ball((x + .2, -.05, .82), (.27, .25, .3), f, e); ball((x + .42, -.1, .74), (.24, .15, .14), f, e); ball((x + .64, -.1, .76), .06, mat('#17110f', .4), e); ball((x + .3, -.26, .9), .07, mat('#0b0708', .1, coat=1), e); [ball((x + .08 + q * .16, 0, 1.2), (.08, .06, .26), f, e, rot=(0, .15 - .2 * q, 0)) for q in (0, 1)]; tube([(x + .25, -.2, .3), (x + .6, -.25, .25), (x + .85, -.2, .4)], [.1, .08, .06], f, e); tube([(x - .3, 0, -.7), (x - .8, .1, -1.1), (x - 1.2, .1, -1.15)], [.2, .14, .05], f, e); ball((x + .25, -.15, -1.12), (.45, .16, .12), f, e)
    E_ = EmuKlein((1.95, .1, -1.22), -pi / 2, .78, 1); E_.r.parent = e; E_.set(0, 0); box((0, -.1, -1.42), (3.6, .2, .46), w, e, bev=.08); text3d('AUSTRALIA', .34, mat('#22356a', .5), e, (0, -.22, -1.54)); [ball((d * (.5 + .32 * q), .05, -1.05 + .1 * (q % 2)), .13, mat('#ffd23c', .7, emit=.1), e) for d in (-1, 1) for q in range(4)]; return e, E_
