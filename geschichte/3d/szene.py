"""Gemeinsamer Kopf jeder shots.py: Wortzeiten, Lippen, Wackeln, @shot. ORDNER setzt render.py."""
import sys, json, re, os, random
import kit; from figs import *
D = os.environ.get('ORDNER', '.'); P = os.path.join(D, 'timing.json'); TM = json.load(open(P)) if os.path.exists(P) else []
nrm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
def W(b, w, n=0):
    """Startzeit des Wortes w in Beat b (n = 0 erstes, 1 zweites Vorkommen)"""
    r = [x[1] for x in TM[b]['words'] if nrm(x[0]) == w]
    if len(r) <= n: raise SystemExit(f'Beat {b}: Wort "{w}" ({n + 1}. Mal) fehlt: ' + ' '.join(x[0] for x in TM[b]['words']))
    return r[n]
def talk(b, t):
    """Mundöffnung im Takt der Wörter von Beat b"""
    for x in TM[b]['words']:
        if x[1] - .03 <= t <= x[2] + .04: return .3 + .55 * abs(sin((t - x[1]) * 17))
    return .06
sh = lambda t, t0, amp, d=.4: (sin(t * 71) * amp * max(0, 1 - (t - t0) / d), cos(t * 57) * amp * max(0, 1 - (t - t0) / d)) if t0 <= t < t0 + d else (0, 0)   # Wackeln nach Einschlag
blink = lambda t, *a: min([1] + [abs(t - b) / .09 for b in a])
END = TM[-1]['end'] if TM else 4.0
S = {}
def shot(n, a, b): return lambda f: S.__setitem__(n, (a, b, f))
def beat(b): return TM[b]['start'], TM[b]['end']
