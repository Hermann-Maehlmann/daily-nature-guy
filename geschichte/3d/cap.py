"""Untertitel + Hochskalieren: fr/*.jpg -> stumm-v.mp4 (1080x1920). Aufruf: cap.py <ordner>
script.json: je Beat "farbe": "#8df04a" = Schlüsselwort-Farbe, wenn eine Figur spricht (Erzähler gelb);
"tafel": [["HYDRA", "the largest constellation in the sky", Beat, "wort"]] = kurze Einblendung oben (y 235);
optional 5. Wert = Wort, vor dem sie verschwindet (sonst bis Beat-Ende)"""
import json, re, sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(sys.argv[1])
f = TTFont(H + '/../karten/fonts/montserrat-latin-900-normal.woff2'); f.flavor = None; f.save('m.ttf'); F = {}
T = json.load(open('timing.json')); SP = json.load(open('script.json')); COL = {i: b['farbe'] for i, b in enumerate(SP['beats']) if b.get('farbe')}; C = []
nrm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
TAF = [(a, b, next((x[1] for x in T[k]['words'] if nrm(x[0]) == w), T[k]['start']), next((x[1] - .1 for x in T[k]['words'] if e and nrm(x[0]) == e[0]), T[k]['end'])) for a, b, k, w, *e in SP.get('tafel', [])]
for bi, b in enumerate(T):
    g = []
    for x in b['words']:
        g.append(x)
        if len(g) == 3 or re.search(r'[.,!?]\*?$', x[0]): C.append((bi, g)); g = []
    if g: C.append((bi, g))
def cap(im, t):
    cur = None
    for k, (bi, g) in enumerate(C):
        e = min(C[k + 1][1][0][1] if k + 1 < len(C) else 99, g[-1][2] + .35, T[C[k][0]]['end'])
        if g[0][1] - .02 <= t < e: cur = (bi, g)
    if not cur: return im
    bi, g = cur; key = any('*' in w[0] for w in g); s = ' '.join(w[0].replace('*', '') for w in g); s = s.upper() if key else s; p = min(1, (t - g[0][1] + .05) / .1); size = int((92 if key else 74) * (.82 + .18 * p + (.08 if key else 0) * (1 - abs(2 * p - 1))))
    while True:
        fo = F.setdefault(size, ImageFont.truetype('m.ttf', size)); w = fo.getlength(s)
        if w < 900: break
        size -= 3
    d = ImageDraw.Draw(im); x, y = 520 - w / 2, 1550 - size / 2; d.text((x + 3, y + 7), s, font=fo, fill='#000', stroke_width=11, stroke_fill='#000'); d.text((x, y), s, font=fo, fill=(COL.get(bi, '#ffd23c') if key else '#fff'), stroke_width=9, stroke_fill='#101018'); return im
def tag(im, t):
    for gross, klein, t0, t1 in TAF:
        a = min(1, max(0, (t - t0) / .2))
        if a <= 0 or t > t1: continue
        o = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(o)
        for y, s_, z, c in ((235, gross, 64, '#fff3b0'), (312, klein, 40, '#ffffff')):
            fo = F.setdefault(z, ImageFont.truetype('m.ttf', z)); d.text((520 - fo.getlength(s_) / 2, y), s_, font=fo, fill=c, stroke_width=5, stroke_fill='#101018')
        o.putalpha(o.getchannel('A').point(lambda v: int(v * a))); im.paste(o, (0, 0), o)
    return im
if __name__ == '__main__':
    n = -int(-(T[-1]['end'] * 30 - 1e-6) // 1); ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-maxrate', '6M', '-bufsize', '12M', '-preset', 'medium', '-pix_fmt', 'yuv420p', 'stumm-v.mp4'], stdin=subprocess.PIPE)
    for i in range(n):
        im = Image.open(f'fr/{i:04d}.jpg').resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2, 70, 2)); ff.stdin.write(tag(cap(im, i / 30), i / 30).tobytes())
    ff.stdin.close(); ff.wait()
