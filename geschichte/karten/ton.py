#!/usr/bin/env python3
"""Ton fürs stumme Video: voice.wav + wenige Akzente -> audio.wav, dazu stille.txt (Musikpausen für mischen.sh).
Hermann 27.12.2026: das dauernde Schlagzeug nervt. Deshalb höchstens MAX_BOOM Booms im ganzen Video und KEIN Whoosh an jedem Schnitt.
script.json je Beat: "boom": [Wortindex] (nur die 3-4 größten Wendepunkte), "whoosh": true (Schnitt mit Zisch, sparsam),
"stille": [Wortindex] (Musik fällt ~0,9 s vor diesem Wort ganz weg, das Wort trifft in die Stille).
Aufruf: python3 geschichte/karten/ton.py <ordner>   (Musik kommt danach mit geschichte/mischen.sh dazu)"""
import json, sys, subprocess, wave
from pathlib import Path
import numpy as np
d = Path(sys.argv[1]); b = json.loads((d / "timing.json").read_text()); sr = 48000; dur = b[-1]["end"]
v = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(d / "voice.wav"), "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
n = int((dur + .1) * sr); a = np.zeros(n, np.float32); a[:min(len(v), n)] = v[:n]; rng = np.random.default_rng(1)
def add(t, y): i = int(max(0, t) * sr); a[i:i + len(y)] += y[:max(0, len(a) - i)].astype(np.float32)
def whoosh(t): L = int(.35 * sr); y = np.convolve(rng.standard_normal(L), np.ones(30) / 30, "same") * np.sin(np.linspace(0, np.pi, L)) ** 2 * .36; add(t - .15, y)
def boom(t): L = int(.8 * sr); tt = np.arange(L) / sr; ph = 2 * np.pi * np.cumsum(110 * np.exp(-tt * 2.2) + 38) / sr; add(t, np.sin(ph) * np.exp(-tt * 5) * .5 + rng.standard_normal(L) * np.exp(-tt * 18) * .15)
MAX_BOOM = 4
script = json.loads((d / "script.json").read_text())["beats"]
tw = lambda i, w: b[i]["words"][w][1]
booms = [max(.03, tw(i, w) - .05) for i, q in enumerate(script) for w in q.get("boom", [])]
if len(booms) > MAX_BOOM: sys.exit(f"FEHL {len(booms)} Booms, erlaubt sind {MAX_BOOM}: nur die größten Wendepunkte behalten (script.json \"boom\")")
for t in booms: boom(t)
for i, q in enumerate(script):
    if i and q.get("whoosh"): whoosh(b[i]["start"])
st = [(max(0, tw(i, w) - .9), tw(i, w) + .1) for i, q in enumerate(script) for w in q.get("stille", [])]
(d / "stille.txt").write_text("*".join(f"(1-clip(min((t-{x:.2f})/0.35,({y + .5:.2f}-t)/0.5),0,1))" for x, y in st) or "1")
with wave.open(str(d / "audio.wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
print("audio.wav", round(dur, 1), "s,", len(booms), "Booms,", len(st), "Musikpausen")
