#!/usr/bin/env python3
"""Kontaktbögen statt 50 Einzelbilder (Hermann 4.12.2026: Autopilot sparsamer, Qualität gleich).

Für die Halbsekunden-Reihe des 3D-Checks (Motiv mittig? zu klein? schwebt etwas durch?)
reichen Kontaktbögen: 12 Bilder pro Bogen (4 x 3, je 360 x 640, mit Zeitstempel).
Die Detailprüfung (Augen, Gesichter, Teile ineinander) läuft weiter auf den Beat-Bildern
in voller Größe und automatisch über den [3D-Check]/Augen-Check von render5.js.

  python3 autopilot/v2/kontaktbogen.py out/<slug>-r      -> out/<slug>-r-bogen1.jpg, -bogen2.jpg ...
  (nimmt alle out/<slug>-r-<sekunde>.jpg, die PREVIEW=... node render5.js ... out/<slug>-r geschrieben hat)
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SP, ZE, W, H = 4, 3, 360, 640


def main():
    praefix = Path(sys.argv[1])
    muster = re.compile(re.escape(praefix.name) + r"-(\d+(?:\.\d+)?)\.jpg$")
    bilder = sorted(((float(m.group(1)), p) for p in praefix.parent.iterdir() if (m := muster.match(p.name))))
    if not bilder:
        print("Keine Bilder gefunden für", praefix)
        return 1
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", 30)
    except OSError:
        font = ImageFont.load_default()
    n = SP * ZE
    for i in range(0, len(bilder), n):
        bogen = Image.new("RGB", (SP * W + (SP - 1) * 6, ZE * H + (ZE - 1) * 6), "black")
        for k, (t, p) in enumerate(bilder[i:i + n]):
            img = Image.open(p).convert("RGB").resize((W, H))
            d = ImageDraw.Draw(img)
            d.rectangle([0, 0, 110, 40], fill="black")
            d.text((8, 4), f"{t:.1f}s", fill="yellow", font=font)
            bogen.paste(img, ((k % SP) * (W + 6), (k // SP) * (H + 6)))
        ziel = praefix.with_name(f"{praefix.name}-bogen{i // n + 1}.jpg")
        bogen.save(ziel, quality=85)
        print(ziel)
    return 0


if __name__ == "__main__":
    sys.exit(main())
