"""3D-Bilder rendern (Python mit bpy: /tmp/bl/bin/python, siehe setup.sh).
  render.py <ordner> pv <shots|alle> <Anteile>   Vorschau 216x384 nach <ordner>/pv-<PV>/  (PV=1,2,3 ... je Runde neu)
  render.py <ordner> all <shots|alle>            Endbilder 540x960 nach <ordner>/fr/ (vorhandene bleiben)
  render.py <ordner> liste                       Einstellungen + Lücken prüfen"""
import sys, os; H = os.path.dirname(os.path.abspath(__file__)); D = os.path.abspath(sys.argv[1]); os.environ['ORDNER'] = D; sys.path[:0] = [D, H]
import szene, kit; from shots import *; import bpy
def go(n, frames, out, pct=100):
    reset(); f = S[n][2](); sc = kit.sc; sc.view_settings.exposure = 0; sc.render.resolution_percentage = pct; sc.cycles.samples = 4; sc.cycles.use_adaptive_sampling = False; sc.cycles.denoising_quality = 'FAST'; sc.cycles.denoising_prefilter = 'FAST'; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 96
    for fr in frames:
        p = f'{out}/{fr:04d}.jpg'
        if os.path.exists(p): continue
        f(fr / 30); sc.render.filepath = p[:-4] + '.tmp.jpg'; bpy.ops.render.render(write_still=True); os.replace(p[:-4] + '.tmp.jpg', p)
N = math.ceil(END * 30 - 1e-6); wahl = list(S) if len(sys.argv) < 4 or sys.argv[3] == 'alle' else sys.argv[3].split(',')
if sys.argv[2] == 'liste':
    print(','.join(S)); lk = [k for k in range(N) if sum(a <= k / 30 < b for a, b, _ in S.values()) != 1]; print(f'{len(S)} Einstellungen, {N} Bilder;', 'keine Lücken' if not lk else f'FEHLER: {len(lk)} Bilder ohne oder mit doppelter Einstellung, z. B. {[round(k / 30, 2) for k in lk[:8]]} s'); sys.stdout.flush(); os._exit(bool(lk))
if sys.argv[2] == 'pv':
    o = D + '/pv-' + os.environ.get('PV', '1'); os.makedirs(o, exist_ok=True)
    for n in wahl: a, b = S[n][:2]; go(n, [int((a + (b - a) * q) * 30) for q in map(float, sys.argv[4].split(','))], o, 40)
else:
    os.makedirs(D + '/fr', exist_ok=True)
    for n in wahl: go(n, [k for k in range(N) if S[n][0] <= k / 30 < S[n][1]], D + '/fr')
