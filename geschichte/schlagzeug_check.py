#!/usr/bin/env python3
"""Prüft, ob Musik ein durchgehendes Schlagzeug hat (Hermann 27.12.2026: "dieses Schlagzeug ... hat mich sehr genervt").
Zählt starke Anschläge pro Sekunde (Spektralfluss). Hercules-Musik vom 27.12.: ~1,4/s, ruhige Streicher: ~0/s.
Aufruf: python3 geschichte/schlagzeug_check.py <musik.mp3> [...]   Exit 1, wenn eine Datei über GRENZE liegt."""
import subprocess, sys
import numpy as np
GRENZE, SR, N, HOP = 0.4, 22050, 1024, 512

def anschlaege(datei):
    roh = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", datei, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(roh, np.float32)
    a = a * (0.18 / (np.sqrt(np.mean(a ** 2)) + 1e-9))  # auf gleiche Lautheit bringen
    f = np.lib.stride_tricks.sliding_window_view(a, N)[::HOP] * np.hanning(N)
    s = np.log1p(100 * np.abs(np.fft.rfft(f, axis=1)) / (N / 2))
    fluss = np.maximum(0, np.diff(s, axis=0)).mean(1)
    spitzen = (fluss[1:-1] > 0.12) & (fluss[1:-1] >= fluss[:-2]) & (fluss[1:-1] > fluss[2:])
    return spitzen.sum() / (len(a) / SR)

schlecht = False
for datei in sys.argv[1:]:
    n = anschlaege(datei); zu_viel = n > GRENZE; schlecht |= zu_viel
    print(f"{'FEHL' if zu_viel else 'OK  '} {datei}: {n:.2f} starke Anschläge/s (Grenze {GRENZE})")
sys.exit(1 if schlecht else 0)
