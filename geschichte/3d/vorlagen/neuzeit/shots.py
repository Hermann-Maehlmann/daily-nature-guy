"""Musterfiguren + Orte für Geschichten nach 1500 (Rasputin, Jussupow). Kein Ton: Zeiten sind fest. Zum Abschauen, nicht als Video."""
from szene import *
def rasputin():
    p = Herc(monster=False, kranz=False, beard=False, hair='#2a1a12', skin='#d8a583', iris='#8fc4e8', stoff='#1f1d24', saum='#1f1d24', hose='#1a181e'); haare_lang(p, 1.45); bart_lang(p, 1.3); jacke(p, knopf='#1a181e', guertel='#6a3d20'); g = mat('#f0b436', .22, coat=1); box((0, -1.02, -1.0), (.1, .06, .42), g, p.body, bev=.02); box((0, -1.02, -.92), (.28, .06, .1), g, p.body, bev=.02); return p
def prinz():
    p = Herc(monster=False, kranz=False, beard=False, hair='#3a2414', skin='#eac0a0', iris='#5a7a4a', stoff='#3f4a5c', hose='#20242e'); schnurrbart(p, .3, .02); jacke(p, epauletten='#f0b436', orden=2, revers=None, guertel='#e9e4d4'); return p
@shot('salon', 0, 1)
def _():
    raum(); lights(); r, p = rasputin(), prinz(); r.root.location = (-1.0, 0, 0); p.root.location = (1.55, .9, -.1); tisch((-.6, -1.7, 0), 2.3, -2.35); [kuchen((-1.3 + .5 * i, -2.0 + .18 * (i % 2), -2.33), .8) for i in range(4)]; flasche((.05, -1.45, -2.33), .85); camera(34, 8, 4)
    def f(t): look((.1, -9.6, .3), (.15, 0, -1.0)); r.setface(0, -.1, .95, 1.08, brow=.5, bz=.6, mund=.6 * abs(sin(t * 12)), breit=1.4); p.setface(-.8, 0, .9, 1.08, brow=-1, bz=1, mund=.2, breit=.7); arme(r, (-1.2, -1.2, -.7), (.9, -1.3, -.6)); arme(p, (-1.0, -.9, -.6), (1.0, -.9, -.6))
    return f
@shot('gesicht', 1, 2)
def _():
    raum(wand='#1f3f4a'); lights(700, (1, .7, .45)); r = rasputin(); camera(50, 5, 2.6)
    def f(t): look((0, -5.4, .0), (0, 0, -.15)); r.setface(0, 0, 1, 1.15, brow=.6, bz=.9, mund=.1, breit=1.3)
    return f
@shot('hof', 2, 3)
def _():
    haeuser(); s = Schnee(); r = rasputin(); hut(r, 'pelz', '#8a6a4a', '#5a1a26'); camera(36, 9, 5)
    def f(t): s.set(t); look((.6, -9.5, .2), (0, 0, -1.1)); r.root.location.z = .1 * abs(sin(t * 12)); r.setface(.5, 0, 1, 1.05, brow=-.6, bz=1, mund=.7, breit=1.3); arme(r, (-1.6, -.5, .1), (1.6, -.5, .1))
    return f
@shot('huete', 3, 4)
def _():
    haeuser(nacht=False, schnee=False); camera(30, 12, 8); L = []
    for i, (a, c, b) in enumerate((('zylinder', '#1a1a20', '#7a1f2b'), ('offizier', '#4a5a3a', '#7a1f2b'), ('dreispitz', '#1f2a4a', '#1f2a4a'), ('krone', '#f0b436', '#7a1f2b'), ('melone', '#3a2a20', '#1a1a20'), ('stahlhelm', '#56614a', '#1a1a20'))):
        q = Herc(monster=False, kranz=False, beard=False, hose='#2a2a34', stoff=('#30343f', '#5a6a45', '#a8302f', '#6a2a7a', '#7a5a3a', '#6a7050')[i], hair='#5a3a20'); hut(q, a, c, b); jacke(q, revers='#20222a' if i in (0, 4) else None, epauletten='#f0b436' if i in (1, 2) else None, orden=3 if i == 1 else 0, reihen=2 if i == 2 else 1); q.root.location = ((i % 3 - 1) * 2.6, 3 * (i // 3), 3.6 * (i // 3) - 1.2); q.root.scale = (.8,) * 3; L.append(q)
        if i == 0: brille(q); schnurrbart(q)
    def f(t): look((0, -13, 1.5), (0, 0, .0)); [q.setface(0, 0, .9, 1, mund=.2, breit=1.4) for q in L]
    return f
