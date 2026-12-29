#!/usr/bin/env python3
"""Ton fürs stumme Video: voice.wav + Soundeffekte -> audio.wav, dazu stille.txt (Musikpausen für mischen.sh).
Hermann 27.12.2026: Dauer-Schlagzeug nervt. 29.12.2026: "virale Soundeffekte ... es muss noch packender werden".
script.json je Beat:
  "sfx": [["riss","rip"], ["biss","eating",0.8]]  = [Name, Wort im Beat (2. Vorkommen: "arrow#2"), Lautstärke 0.3-1.2, Standard 1]
         Der Einschlag des Sounds sitzt genau auf dem Wort; "riser" ENDET auf dem Wort. Namen + Einsatz: sfx.json in der Sammlung.
  "effekt": "geist"  = Hall auf der Stimme (Figur spricht: Sterbender, Orakel, Gott), höchstens 2 Beats
  "stille": [Wortindex] (Musik fällt ~0,9 s vor diesem Wort weg), "boom": [Wortindex] (alter Kunst-Boom, nur ohne Sammlung)
Sammlung: $SFX_DIR, sonst /mnt/project-files/ki-labor/sfx (ElevenLabs, kommerziell nur IM Video nutzbar: nie als Dateien ins öffentliche Repo).
Aufruf: python3 geschichte/karten/ton.py <ordner>   (Musik kommt danach mit geschichte/mischen.sh dazu)"""
import collections, json, os, re, sys, subprocess, wave
from pathlib import Path
import numpy as np
d = Path(sys.argv[1]); b = json.loads((d / "timing.json").read_text()); sr = 48000; dur = b[-1]["end"]
SAMMLUNG = Path(os.environ.get("SFX_DIR", "/mnt/project-files/ki-labor/sfx"))
MAX_BOOM, MAX_GLEICH, MAX_SCHLAG, DICHTE, ABSTAND_DB, LUECKE_DB = 4, 3, 5, 3.0, 10, 1  # DICHTE: im Schnitt höchstens 1 Sound je 3 s; Stimme rund 10 dB über jedem Sound
def lade(p): return np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
_sp = json.loads((d / "script.json").read_text()); script = _sp["beats"]; DICHTE = 2.0 if _sp.get("format") == "3d" else DICHTE; norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))
n = int((dur + .1) * sr); v = np.zeros(n, np.float32); q = lade(d / "voice.wav"); v[:min(len(q), n)] = q[:n]
tw = lambda i, w: b[i]["words"][w][1]; rng = np.random.default_rng(1); fx = np.zeros(n, np.float32)
def add(t, y):
    i = int(t * sr)
    if i < 0: y, i = y[-i:], 0
    fx[i:i + len(y)] += y[:max(0, n - i)].astype(np.float32)
for i, s in enumerate(script):  # Hall auf der Figurenstimme
    if s.get("effekt") == "geist":
        a, z = int(b[i]["start"] * sr), int(b[i]["end"] * sr); teil = v[a:z].copy()
        dumpf = np.convolve(teil, np.ones(14) / 14, "same")
        for dt, g in ((.09, .42), (.19, .3), (.31, .2), (.46, .12)): k = int(dt * sr); m = min(len(teil), n - a - k); v[a + k:a + k + m] += dumpf[:m] * g
sprech = lambda a, z: (lambda x: float(np.sqrt((x[np.abs(x) > .02] ** 2).mean())) if (np.abs(x) > .02).sum() > .05 * sr else 0.0)(v[max(0, a):z])
GESAMT = sprech(0, n); liste, fehler = [], []
def zeit(i, wort):
    w, _, k = wort.partition("#"); tr = [x[1] for x in b[i]["words"] if norm(x[0]) == norm(w)]
    if len(tr) < int(k or 1): fehler.append(f'Beat {i}: Wort "{wort}" kommt nicht vor'); return 0
    return tr[int(k or 1) - 1]
katalog = json.loads((SAMMLUNG / "sfx.json").read_text()) if (SAMMLUNG / "sfx.json").exists() else None
if katalog:
    for i, s in enumerate(script):
        for name, wort, *g in s.get("sfx", []):
            if name not in katalog: fehler.append(f'Beat {i}: Sound "{name}" fehlt. Vorhanden: {", ".join(katalog)}'); continue
            liste.append((zeit(i, wort), name, g[0] if g else 1.0))
elif any(s.get("sfx") for s in script): print(f"WARNUNG: Sound-Sammlung {SAMMLUNG} fehlt, nur Kunst-Booms")
liste.sort(); zahl = collections.Counter(x[1] for x in liste); schlag = zahl["impact"] + zahl["bumm"]
if len(liste) > dur / DICHTE: fehler.append(f"{len(liste)} Sounds in {dur:.0f} s, erlaubt {int(dur / DICHTE)}")
if schlag > MAX_SCHLAG: fehler.append(f"{schlag} tiefe Schläge (impact + bumm), erlaubt {MAX_SCHLAG}")
fehler += [f'"{k}" {z} Mal, erlaubt {MAX_GLEICH}' for k, z in zahl.items() if z > MAX_GLEICH]
if katalog:  # Geplante Effekte ersetzen die Kunst-Booms und das Zischen
    booms = [] if liste else [max(.03, tw(i, w) - .05) for i, s in enumerate(script) for w in s.get("boom", [])]
else: booms = [max(.03, tw(i, w) - .05) for i, s in enumerate(script) for w in s.get("boom", [])]
if len(booms) > MAX_BOOM: fehler.append(f"{len(booms)} Booms, erlaubt {MAX_BOOM}")
if fehler: sys.exit("FEHL " + "\nFEHL ".join(fehler))
for t, name, g in liste:
    y = lade(SAMMLUNG / f"{name}.wav") * g; t0 = t - katalog[name]["anker"]; a = int(t0 * sr); h = sr // 50
    if a < 0: y = y[-a:]; a = 0; t0 = 0
    # Wo gesprochen wird, jeden 20-ms-Abschnitt auf ABSTAND_DB unter die Stimme drücken (weich geglättet); in Sprechpausen bis LUECKE_DB unter die Stimme
    st = sprech(a, a + len(y)); hue = np.ones(len(y) // h + 2, np.float32)
    for k in range(len(y) // h):
        w = v[a + k * h - 2 * h if a + k * h > 2 * h else 0:a + (k + 3) * h]; e = float(np.sqrt((y[k * h:(k + 1) * h] ** 2).mean()))
        ziel = st * 10 ** (-ABSTAND_DB / 20) if st and len(w) and np.abs(w).max() > .05 else GESAMT * 10 ** (-LUECKE_DB / 20)
        if e > ziel: hue[k] = ziel / e
    hue = np.convolve(np.pad(hue, 2, mode="edge"), np.ones(5) / 5, "valid"); y = y * np.interp(np.arange(len(y)) / h, np.arange(len(hue)), hue); add(t0, y)
    print(f"  {t:6.2f} s  {name}")
for t in booms: L = int(.8 * sr); tt = np.arange(L) / sr; ph = 2 * np.pi * np.cumsum(110 * np.exp(-tt * 2.2) + 38) / sr; add(t, np.sin(ph) * np.exp(-tt * 5) * .5 + rng.standard_normal(L) * np.exp(-tt * 18) * .15)
if not liste:
    for i, s in enumerate(script):
        if i and s.get("whoosh"): L = int(.35 * sr); add(b[i]["start"] - .15, np.convolve(rng.standard_normal(L), np.ones(30) / 30, "same") * np.sin(np.linspace(0, np.pi, L)) ** 2 * .36)
st = [(max(0, tw(i, w) - .9), tw(i, w) + .1) for i, s in enumerate(script) for w in s.get("stille", [])]
(d / "stille.txt").write_text("*".join(f"(1-clip(min((t-{x:.2f})/0.35,({y + .5:.2f}-t)/0.5),0,1))" for x, y in st) or "1")
with wave.open(str(d / "audio.wav"), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(v + fx, -1, 1) * 32767).astype(np.int16).tobytes())
maske = np.convolve((np.abs(v) > .03).astype(np.float32)[::480], np.ones(5), "same") > 0; m = min(len(maske), n // 480)
ef = np.sqrt((fx[:m * 480].reshape(m, 480) ** 2).mean(1)); ev = np.sqrt((v[:m * 480].reshape(m, 480) ** 2).mean(1)); wo = maske[:m] & (ef > 1e-4)
if wo.any(): print("Stimme über Sounds, wo beides läuft: %.1f dB" % (20 * np.log10(np.sqrt((ev[wo] ** 2).mean()) / np.sqrt((ef[wo] ** 2).mean()))))
print("audio.wav", round(dur, 1), "s,", len(liste), "Sounds,", len(booms), "Booms,", len(st), "Musikpausen")
