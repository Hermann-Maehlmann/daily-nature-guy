#!/usr/bin/env python3
"""Versteht man die Stimme trotz Musik und Soundeffekten? Fertiges Video per whisper abhören und mit dem Skript vergleichen.
Aufruf: python3 geschichte/verstehen_check.py <fertig.mp4> <ordner>   Exit 1 = zu viel verdeckt; Sounds an den genannten Beats leiser oder verschieben."""
import difflib, json, re, subprocess, sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
B = json.loads((Path(sys.argv[2]) / "script.json").read_text())["beats"]; norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))
pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
W = [norm(w) for s in WhisperModel("base.en", device="cpu", compute_type="int8").transcribe(np.frombuffer(pcm, np.float32))[0] for w in s.text.split()]
soll = [(norm(w), i) for i, b in enumerate(B) for w in re.sub(r"\[[^\]]*\]|\.\.\.", " ", (b.get("sprich") or b["say"]).replace("*", "")).split() if norm(w)]
da = set(); [da.update(range(a, a + n)) for a, _, n in difflib.SequenceMatcher(None, [w for w, _ in soll], W, autojunk=False).get_matching_blocks()]
weg = [(i, w) for k, (w, i) in enumerate(soll) if k not in da]; q = 100 * len(da) / len(soll)
print(f"Verstanden: {q:.1f} % von {len(soll)} Wörtern", "OK" if q >= 96 else "ZU VIEL VERDECKT"); print("nicht erkannt (Beat, Wort):", weg); sys.exit(q < 96)
