#!/usr/bin/env python3
"""Vorschaubilder <ordner>/pv/*.jpg zu Kontaktbögen (je 12, mit Zeitstempel) -> <ordner>/pv-bogen<N>.jpg"""
import sys, glob
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(sys.argv[1]); fs = sorted(glob.glob(str(d / "pv" / "*.jpg")), key=lambda f: float(Path(f).stem[1:]))
for s in range(0, len(fs), 12):
    ims = fs[s:s + 12]; w, h = 270, 480; sh = Image.new("RGB", (w * 4, h * ((len(ims) + 3) // 4)), "white")
    for i, f in enumerate(ims):
        im = Image.open(f).resize((w, h)); ImageDraw.Draw(im).text((5, 5), Path(f).stem[1:], fill="red"); sh.paste(im, ((i % 4) * w, (i // 4) * h))
    sh.save(d / f"pv-bogen{s // 12}.jpg", quality=80); print(d / f"pv-bogen{s // 12}.jpg")
