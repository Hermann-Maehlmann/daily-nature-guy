#!/usr/bin/env python3
"""Echtes Relief (Land-Schummerung + Meerestiefe) als Kartentextur im Pergament-Look.
  python3 geschichte/karten/relief.py <ordner> lon_min lat_min lon_max lat_max [px_pro_grad=200]
-> <ordner>/relief.jpg + relief.json {bbox}. Projektion linear in Laenge/Breite (wie pj()).
Hoehendaten: AWS Terrain Tiles (Terrarium), frei nutzbar. Senken unter 0 m (Jordantal) bleiben Land: Natural Earth sagt, was Meer/See ist."""
import sys, json, math, io, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
d, x0, y0, x1, y1 = sys.argv[1], *map(float, sys.argv[2:6]); ppd = int(sys.argv[6]) if len(sys.argv) > 6 else 200
z = min(9, max(4, round(math.log2(ppd * 360 / 256)))); n = 2 ** z
tx = lambda lon: (lon + 180) / 360 * n
ty = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
X0, X1, Y0, Y1 = int(tx(x0)), int(tx(x1)), int(ty(y1)), int(ty(y0))
def tile(p):
    for v in range(4):
        try: return p, np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f"https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{p[0]}/{p[1]}.png", timeout=30).read())).convert("RGB"))
        except Exception as e: err = e
    raise err
E = np.zeros(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256), np.float32)
with ThreadPoolExecutor(8) as ex:
    for (a, b), im in ex.map(tile, [(a, b) for a in range(X0, X1 + 1) for b in range(Y0, Y1 + 1)]):
        im = im.astype(np.float32); E[(b - Y0) * 256:(b - Y0 + 1) * 256, (a - X0) * 256:(a - X0 + 1) * 256] = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
cos = math.cos(math.radians((y0 + y1) / 2)); wpx, hpx = int((x1 - x0) * cos * ppd), int((y1 - y0) * ppd)
lons = x0 + (np.arange(wpx) + .5) / wpx * (x1 - x0); lats = y1 - (np.arange(hpx) + .5) / hpx * (y1 - y0)
cx = ((lons + 180) / 360 * n - X0) * 256 - .5; cy = np.array([(ty(a) - Y0) * 256 - .5 for a in lats])
ix = np.clip(cx.astype(int), 0, E.shape[1] - 2); iy = np.clip(cy.astype(int), 0, E.shape[0] - 2); fx = (cx - ix).astype(np.float32)[None]; fy = (cy - iy).astype(np.float32)[:, None]
G = E[np.ix_(iy, ix)] * (1 - fx) * (1 - fy) + E[np.ix_(iy, ix + 1)] * fx * (1 - fy) + E[np.ix_(iy + 1, ix)] * (1 - fx) * fy + E[np.ix_(iy + 1, ix + 1)] * fx * fy; del E
gy, gx = np.gradient(G); k = ppd / 111000 * 9; gx *= k; gy *= k
sh = ((-gx * -.6 - gy * -.6 * 1 + .55) / np.sqrt(gx * gx + gy * gy + 1)) / .55   # Licht von oben links, eben = 1
def maske(datei, ok=lambda e: True):   # Natural-Earth-Polygone im Ausschnitt -> bool-Raster
    c = f"/tmp/{datei}.geojson"
    if not os.path.exists(c): urllib.request.urlretrieve(f"https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/{datei}.geojson", c)
    im = Image.new("1", (wpx, hpx)); dr = ImageDraw.Draw(im); px = lambda r: [((a[0] - x0) / (x1 - x0) * wpx, (y1 - a[1]) / (y1 - y0) * hpx) for a in r]
    for f in json.load(open(c))["features"]:
        g = f["geometry"]
        if not g or not ok(f["properties"]): continue
        for poly in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]):
            xs, ys = [a[0] for a in poly[0]], [a[1] for a in poly[0]]
            if max(xs) < x0 or min(xs) > x1 or max(ys) < y0 or min(ys) > y1: continue
            dr.polygon(px(poly[0]), fill=1)
            for loch in poly[1:]: dr.polygon(px(loch), fill=0)
    return np.asarray(im)
see = maske("ne_10m_lakes", lambda e: e.get("featurecla") in ("Lake", "Alkaline Lake") and (e.get("scalerank") or 0) <= 6)   # keine Stauseen (zu modern)
see = see | maske("ne_50m_geography_marine_polys", lambda e: "caspian" in str(e.get("name")).lower())
festland = ((G > 0) | maske("ne_10m_land")) & ~see
tiefe = np.where(see, 80, np.maximum(-G, 0))
def grad(v, st):
    xs = [s[0] for s in st]; return np.stack([np.interp(v, xs, [int(s[1][i:i + 2], 16) for s in st]) for i in (1, 3, 5)], -1).astype(np.float32)
land = grad(G, [(0, "#e3d3a4"), (150, "#dcc993"), (500, "#cfb27a"), (1100, "#b98f5c"), (1800, "#a0774f"), (2400, "#efe6d2")])
sea = grad(tiefe, [(0, "#9cc4c4"), (60, "#7fb0b6"), (250, "#5f97a4"), (900, "#477f91"), (2200, "#33677c"), (4500, "#27536a")])
sea_i = Image.fromarray(np.clip(sea * np.clip(.75 + .25 * sh, .85, 1.12)[..., None], 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(ppd / 45))
out = np.where(festland[..., None], land * np.clip(sh, .42, 1.4)[..., None], np.asarray(sea_i).astype(np.float32))
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f"{d}/relief.jpg", quality=88)
json.dump({"bbox": [x0, y0, x1, y1]}, open(f"{d}/relief.json", "w")); print("relief", wpx, hpx, "zoom", z)
