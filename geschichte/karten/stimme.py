#!/usr/bin/env python3
"""Oliver-Take (EIN mp3 fürs ganze Video) -> voice.wav (etwas schneller) + timing.json (Beat- und Wortzeiten).
Aufruf: python3 geschichte/karten/stimme.py <ordner> <oliver.mp3>
<ordner>/script.json: {"atempo": 1.08, "beats": [{"say": "Untertitel mit *Schlüsselwort*", "sprich": "Sprechertext mit [Regie-Tags], Zahlen ausgeschrieben", "boom": [Wortindex,...]}]}
timing.json: je Beat start/end (Schnitt in der Pause), t0/t1 (erstes/letztes Wort), words [[Anzeige-Wort, start, ende], ...].
Danach prüfen: 'Treffer' soll >= 90 % sein."""
import json, re, sys, difflib, subprocess
from pathlib import Path
import numpy as np
d = Path(sys.argv[1]); mp3 = sys.argv[2]
spec = json.loads((d / "script.json").read_text()); S = spec["beats"]
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-af", f"atempo={spec.get('atempo', 1.08)}", "-ar", "48000", "-ac", "1", str(d / "voice.wav")], check=True)
pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(d / "voice.wav"), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
try:
    from faster_whisper import WhisperModel
except ImportError:
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "faster-whisper"], check=True); from faster_whisper import WhisperModel
segs, _ = WhisperModel("base.en", device="cpu", compute_type="int8").transcribe(np.frombuffer(pcm, np.float32), word_timestamps=True)
W = [[w.word.strip(), float(w.start), float(w.end)] for s in segs for w in s.words]
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))
sp, own = [], []
for bi, b in enumerate(S):
    for w in re.sub(r"\[[^\]]*\]|…|\.\.\.", " ", (b.get("sprich") or b["say"]).replace("*", "")).split(): sp.append(norm(w)); own.append(bi)
tm = [None] * len(sp)
for a, b, n in difflib.SequenceMatcher(None, sp, [norm(w[0]) for w in W], autojunk=False).get_matching_blocks():
    for k in range(n): tm[a + k] = (W[b + k][1], W[b + k][2])
print("Treffer %d/%d (%.0f %%)" % (sum(x is not None for x in tm), len(sp), 100 * sum(x is not None for x in tm) / len(sp)))
for i in range(len(tm)):
    if tm[i] is None:
        p = next((tm[j] for j in range(i - 1, -1, -1) if tm[j]), (0, 0)); q = next((tm[j] for j in range(i + 1, len(tm)) if tm[j]), (p[1] + .3, p[1] + .3))
        tm[i] = (p[1], q[0] if q[0] > p[1] else p[1] + .2)
beats = []
for bi, b in enumerate(S):
    toks = [(sp[i], tm[i]) for i in range(len(sp)) if own[i] == bi]; t0, t1 = toks[0][1][0], toks[-1][1][1]
    out, j = [], 0
    for wd in b["say"].split():
        nd = norm(wd.replace("*", "")); hit = next((k for k in range(j, len(toks)) if toks[k][0] == nd), None)
        if hit is not None: out.append([wd, toks[hit][1][0], toks[hit][1][1]]); j = hit + 1
        else: out.append([wd, None, None])
    k = 0
    while k < len(out):  # Anzeige-Wörter ohne gesprochenes Gegenstück (z. B. "332", "8,000") gleichmäßig verteilen
        if out[k][1] is None:
            r = [m for m in range(k, len(out))]; r = r[:next((i for i, m in enumerate(r) if out[m][1] is not None), len(r))]
            prev = out[k - 1][2] if k else t0; nxt = out[r[-1] + 1][1] if r[-1] + 1 < len(out) else t1; span = max(.05, (nxt - prev) / len(r))
            for q, m in enumerate(r): out[m][1] = prev + q * span; out[m][2] = prev + (q + 1) * span
            k = r[-1]
        k += 1
    beats.append({"t0": t0, "t1": t1, "words": out, "boom": b.get("boom", [])})
for i, b in enumerate(beats): b["start"] = 0 if i == 0 else (beats[i - 1]["t1"] + b["t0"]) / 2
for i, b in enumerate(beats): b["end"] = beats[i + 1]["start"] if i + 1 < len(beats) else b["t1"] + 1.6
(d / "timing.json").write_text(json.dumps(beats, indent=0))
for i, b in enumerate(beats): print(i, "%.2f-%.2f" % (b["start"], b["end"]), " ".join(w[0] for w in b["words"])[:70])
print("Dauer %.1f s" % beats[-1]["end"])
