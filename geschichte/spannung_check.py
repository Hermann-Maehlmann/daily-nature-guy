#!/usr/bin/env python3
"""Spannungs-Check fürs Skript, VOR der Stimme (Hermann 27.12.2026 zu Hercules: "so langweilig ... ich hätte sofort geskippt").
Aufruf: python3 geschichte/spannung_check.py out/<slug>/script.json [--sprechertext]
Exit 1 = umschreiben. --sprechertext druckt den ganzen Text für ElevenLabs (mit Regie-Tags).
Der Check findet nur messbare Fehler; ob die Geschichte packt, entscheidet die Lese-Probe in AUTOPILOT.md."""
import json, re, sys
from pathlib import Path

spec = json.loads(Path(sys.argv[1]).read_text()); B = spec["beats"]; D3 = spec.get("format") == "3d"  # 3D-Spielzeug (Hermann 29.12.2026): kürzere Sätze, Figuren reden selbst
if "--sprechertext" in sys.argv:
    print("\n".join((b.get("sprich") or b["say"]).replace("*", "") for b in B)); sys.exit()
rein = [b["say"].replace("*", "") for b in B]; n = [len(s.split()) for s in rein]; fehler = []
def pruefe(ok, text):
    print("OK  " if ok else "FEHL", text)
    if not ok: fehler.append(text)

pruefe(n[0] <= 10, f"Hook hat {n[0]} Wörter (höchstens 10)")
pruefe(not re.search(r"\b(years later|centuries|once upon|in the year)\b", rein[0], re.I), "Hook spielt mitten in der Szene (keine Zusammenfassung über Jahre)")
pruefe(any("?" in s for s in rein[1:6]), "Frage zum Verrückten steht in Beat 1-5")
for f in ("irrsinn", "erklaerung_beat", "faden", "frage", "einsatz", "fehler_beat", "wende_beat", "payoff_beat"):
    pruefe(f in spec, f'Feld "{f}" ausgefüllt')
pruefe(len(B) > 1 and not re.search(r"\b(BC|AD|\d{3,4})\b|in the (greek )?myth", rein[1], re.I), "Beat 1 ohne Jahreszahl und ohne Quellen-Satz")
if "fehler_beat" in spec:
    vor = sum(n[:spec["fehler_beat"]]); pruefe(vor <= 0.45 * sum(n), f"Fehler/Entscheidung nach {vor} von {sum(n)} Wörtern (höchstens 45 %)")
if "erklaerung_beat" in spec:
    vor = sum(n[:spec["erklaerung_beat"]]); pruefe(vor >= 0.6 * sum(n), f"Erklärung erst nach {vor} von {sum(n)} Wörtern (mindestens 60 %)")
if "payoff_beat" in spec: pruefe(spec["payoff_beat"] >= len(B) - 3, "Auflösung liegt in den letzten 3 Beats")
aufz = [i for i, s in enumerate(rein) if re.search(r"\b(task|trial|labou?r|stop|move|problem) (\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b", s, re.I)]
pruefe(len(aufz) <= 3, f"Aufzählung in {len(aufz)} Beats (höchstens 3, sonst ist es eine Liste)")
kette = [i for i, s in enumerate(rein) if re.match(r"(then|next|after that|and then)\b", s, re.I)]
pruefe(len(kette) <= 4, f'{len(kette)} Beats beginnen mit "Then/Next" (höchstens 4; besser "But" / "So")')
pruefe(sum(len(b.get("boom", [])) for b in B) <= 4, "höchstens 4 Booms")
sfx = [x for b in B for x in b.get("sfx", [])]
pruefe(len(sfx) >= 12 and len({x[0] for x in sfx}) >= 8, f"{len(sfx)} Soundeffekte, {len({x[0] for x in sfx})} verschiedene (mindestens 12 und 8)")
pruefe(any(b.get("sfx") for b in B[:1]), "Soundeffekt schon in Beat 0")
pruefe(sum(len(b.get("stille", [])) for b in B) >= 2, "mindestens 2 Musikpausen (stille)")
tags = {t.lower() for b in B for t in re.findall(r"\[([^\]]+)\]", b.get("sprich", ""))}
pruefe(len(tags) >= 6, f"{len(tags)} verschiedene Regie-Tags in sprich (mindestens 6, sonst klingt Oliver eintönig)")
RUHIG = r"\b(slow|slowly|quiet|quietly|soft|softly|whisper|whispers|sad|calm|tender|gentle|pause|long pause)\b"
still = [i for i, b in enumerate(B) if re.search(RUHIG, " ".join(re.findall(r"\[([^\]]+)\]", b.get("sprich", ""))), re.I)]
pruefe(len(still) <= 4, f"{len(still)} ruhige Beats (höchstens 4, Hermann: Stimme muss hektischer sein)")
laut = sum(bool(re.search(r"\b[A-Z]{2,}\b", re.sub(r"\[[^\]]*\]", "", b.get("sprich", "")))) for b in B)
pruefe(laut >= .4 * len(B), f"{laut} von {len(B)} Beats mit betontem Wort in GROSSBUCHSTABEN (mindestens 40 %)")
if D3:
    figur = [i for i, b in enumerate(B) if b.get("farbe")]; pruefe(len(figur) >= .25 * len(B), f"{len(figur)} von {len(B)} Beats spricht eine Figur selbst (Feld farbe, mindestens 25 %)")
    pruefe(sum(bool(re.search(r"\b(you|your|you're)\b", s, re.I)) for s in rein) >= .3 * len(B), 'Erzählung in "you" (mindestens 30 % der Beats)')
    pruefe(max(n) <= 16, f"längster Beat {max(n)} Wörter (höchstens 16)"); pruefe(150 <= sum(n) <= 215, f"{sum(n)} Wörter (150 bis 215, Ziel 50-65 Sekunden)")
else: pruefe(200 <= sum(n) <= 280, f"{sum(n)} Wörter (200 bis 280, Ziel 60-70 Sekunden; Hermann 29.12.2026: 95 s war zu lang)")
print("BESTANDEN" if not fehler else f"NICHT BESTANDEN: {len(fehler)} Punkt(e) umschreiben"); sys.exit(1 if fehler else 0)
