#!/usr/bin/env python3
"""Ton fürs stumme Video: voice.wav + Boom (Wörter aus script.json "boom", Wortindex) + Whoosh an jedem Schnitt -> audio.wav.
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
booms = [max(.03, b[i]["words"][w][1] - .05) for i in range(len(b)) for w in b[i].get("boom", [])]
for t in booms: boom(t)
for i in range(1, len(b)):
    if all(abs(b[i]["start"] - t) > .3 for t in booms): whoosh(b[i]["start"])
with wave.open(str(d / "audio.wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
print("audio.wav", round(dur, 1), "s,", len(booms), "Booms")
