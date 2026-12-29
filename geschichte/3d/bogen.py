"""Kontaktbogen: bogen.py <ordner mit jpg> <ziel.jpg> [Spalten]; Zahl im Bild = Bildnummer (÷ 30 = Sekunde)"""
import sys, glob
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '/[0-9]*.jpg')); W = int(sys.argv[3]) if len(sys.argv) > 3 else 9; ims = [Image.open(f).convert('RGB') for f in fs]; w, h = 216, 384
o = Image.new('RGB', (w * W, h * ((len(fs) + W - 1) // W)))
for i, (f, m) in enumerate(zip(fs, ims)): m = m.resize((w, h)); ImageDraw.Draw(m).text((4, 4), f[-8:-4], fill='yellow'); o.paste(m, (i % W * w, i // W * h))
o.save(sys.argv[2])
