#!/usr/bin/env python3
"""Küstenlinien für die Regionskarte zuschneiden (Natural Earth 10m Land).
Aufruf: python3 geschichte/karten/region.py <ordner> lon_min lat_min lon_max lat_max
 -> <ordner>/region.json (Liste von Ringen [[lon,lat],...]); Ausschnitt großzügig wählen (Kamera fährt darin herum)."""
import json, sys, urllib.request, subprocess
from pathlib import Path
d = Path(sys.argv[1]); x0, y0, x1, y1 = map(float, sys.argv[2:6])
try:
    from shapely.geometry import shape, box
except ImportError:
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "shapely"], check=True); from shapely.geometry import shape, box
cache = Path("/tmp/ne_10m_land.geojson")
if not cache.exists():
    urllib.request.urlretrieve("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_land.geojson", cache)
bb = box(x0, y0, x1, y1); out = []
for f in json.load(open(cache))["features"]:
    s = shape(f["geometry"])
    if not s.intersects(bb): continue
    c = s.intersection(bb).simplify(0.006)
    for p in getattr(c, "geoms", [c]):
        if p.geom_type == "Polygon" and p.area > 0.0003: out.append([[round(x, 3), round(y, 3)] for x, y in p.exterior.coords])
(d / "region.json").write_text(json.dumps(out)); print(len(out), "Ringe,", sum(map(len, out)), "Punkte")
