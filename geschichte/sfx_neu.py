#!/usr/bin/env python3
"""Neuen Soundeffekt in die Sammlung aufnehmen (Lautheit angleichen, Einschlag-Zeitpunkt finden).
Aufruf: python3 geschichte/sfx_neu.py <name> <datei.mp3> "<wozu>" [von bis] [--ende|--anfang]
--ende: Sound soll auf dem Wort ENDEN (Riser). --anfang: Sound beginnt auf dem Wort (Hall, Brüllen). Sonst sitzt der lauteste Einschlag auf dem Wort."""
import json, os, subprocess, sys
from pathlib import Path
import numpy as np
arg = [a for a in sys.argv[1:] if not a.startswith("--")]; name, datei, wozu = arg[:3]; sr = 48000
D = Path(os.environ.get("SFX_DIR", "/mnt/project-files/ki-labor/sfx")); kat = json.loads((D / "sfx.json").read_text())
if name in kat: sys.exit(f"{name} gibt es schon: anderen Namen nehmen")
x = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", datei, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
if len(arg) > 4: x = x[int(float(arg[3]) * sr):int(float(arg[4]) * sr)]
x /= np.abs(x).max(); S = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / sr)
if S[f > 200].sum() < .3 * S.sum(): x = np.tanh(x * 8) * .85 + x * .15  # Obertöne, sonst hört man reinen Bass am Handy nicht
X = np.fft.rfft(x); x = np.fft.irfft(X / (1 + (55 / np.maximum(f, 1e-3)) ** 4), len(x))
laut = np.sqrt((x[:len(x) // 480 * 480].reshape(-1, 480) ** 2).mean(1)); glatt = np.sqrt(np.convolve(laut ** 2, np.ones(10) / 10, "same"))
if "--ende" not in sys.argv:
    los = max(0, int(np.argmax(laut > .06 * laut.max())) - 1); x = x[los * 480:]; laut = laut[los:]  # Stille am Anfang weg
x = np.clip(x * 10 ** (-14 / 20) / glatt.max(), -.98, .98); k = min(len(x) // 3, int((.01 if "--ende" in sys.argv else .25) * sr)); x[-k:] *= np.linspace(1, 0, k); x[:240] *= np.linspace(0, 1, 240)
anker = len(x) / sr if "--ende" in sys.argv else 0.0 if "--anfang" in sys.argv else float(np.argmax(laut > .5 * laut.max())) / 100
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", str(D / f"{name}.wav")], input=x.astype(np.float32).tobytes(), check=True)
kat[name] = {"anker": round(anker, 2), "dauer": round(len(x) / sr, 2), "wozu": wozu}; (D / "sfx.json").write_text(json.dumps(kat, indent=1, ensure_ascii=False)); print(name, kat[name])
