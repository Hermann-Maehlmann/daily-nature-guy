#!/usr/bin/env python3
"""Oliver-Erzählung (EIN ElevenLabs-Take für das ganze Video) an Satzgrenzen in Beat-WAVs schneiden.

Aufruf: python3 geschichte/stimme_teilen.py out/<slug>.json out/<slug>-oliver.mp3
 -> schreibt out/<slug>-b<i>.wav pro Beat, setzt "wav" + "gap" in out/<slug>-cb.json und druckt die Beat-Längen.
Ablauf: faster-whisper (base.en, Wort-Zeitstempel) -> Skript-Wörter per difflib auf erkannte Wörter abbilden ->
Schnitt in der Mitte der Pause nach dem letzten Wort jedes Beats.
"""
import difflib, json, re, subprocess, sys
from pathlib import Path

import numpy as np

ZAHL = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine"}


def norm(s):
    s = s.lower().replace("’", "'")
    return [w for w in re.sub(r"[^a-z0-9' ]+", " ", s).split() if w]


def main():
    spec_f, mp3 = Path(sys.argv[1]), Path(sys.argv[2])
    spec = json.loads(spec_f.read_text())
    sr = 16000
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.float32)
    from faster_whisper import WhisperModel
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(audio, language="en", word_timestamps=True, vad_filter=False)
    erk = []  # (wort, start, ende)
    for sg in segs:
        for w in sg.words:
            for t in norm(w.word):
                erk.append((t, w.start, w.end))
    # Skript-Wörter mit Beat-Nummer; gesprochene Fassung "sprich" hat Vorrang vor "say"
    skript = []
    for i, b in enumerate(spec["beats"]):
        text = re.sub(r"\[[^\]]*\]", " ", b.get("sprich") or b["say"]).replace("*", "")
        for t in norm(text):
            skript.append((t, i))
    sm = difflib.SequenceMatcher(None, [w for w, _ in skript], [w for w, _, _ in erk], autojunk=False)
    zu = {}
    for a, bb, n in sm.get_matching_blocks():
        for k in range(n):
            zu[a + k] = bb + k
    nb = len(spec["beats"])
    letzte = []
    for i in range(nb):
        idx = [j for j, (_, bi) in enumerate(skript) if bi == i and j in zu]
        if not idx:
            sys.exit(f"FEHLER: Beat {i} nicht in der Aufnahme gefunden – Text prüfen")
        letzte.append(zu[idx[-1]])
    schnitte = [0.0]
    for i in range(nb - 1):
        e = erk[letzte[i]][2]
        nxt = erk[letzte[i] + 1][1] if letzte[i] + 1 < len(erk) else e
        schnitte.append(max(e, (e + nxt) / 2))
    dauer = len(audio) / sr
    schnitte.append(dauer)
    treffer = len(zu) / max(1, len(skript))
    print(f"Wort-Treffer {treffer:.0%} ({len(zu)}/{len(skript)}), Aufnahme {dauer:.1f} s")
    if treffer < .8:
        print("WARNUNG: <80 % Treffer – Aufnahme weicht vom Skript ab (anhören/Text vergleichen)")
    stem = spec_f.with_suffix("")
    for i, b in enumerate(spec["beats"]):
        a, e = schnitte[i], schnitte[i + 1]
        wav = Path(f"{stem}-b{i}.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3), "-ss", f"{a:.3f}", "-to", f"{e:.3f}",
                        "-ac", "1", "-ar", "44100", str(wav)], check=True)
        b["wav"] = wav.name
        b["gap"] = 0.02
        print(f"b{i:02d} {e - a:5.2f} s  {b['say'][:60]}")
    out = Path(f"{stem}-cb.json")
    out.write_text(json.dumps(spec, ensure_ascii=False, indent=1))
    print("OK", out)


if __name__ == "__main__":
    main()
