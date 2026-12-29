#!/usr/bin/env python3
"""Lauf-Start Geschichts-Autopilot "History Unfolded" (Hermann 14.12.2026: 1 Video pro Tag, 18:00 Berlin).

  python3 geschichte/lauf_start.py                 -> LAUF (Exit 0) oder SKIP (Exit 3) + nächste Themen + bisherige Videos
  python3 geschichte/lauf_start.py --jetzt 2026-12-15T13:13
  python3 geschichte/lauf_start.py --sperren       -> schreibt state/geschichte-lauf.txt (heute in Arbeit); danach SOFORT committen + pushen
  python3 geschichte/lauf_start.py --anhaengen out/<slug>-log.json   -> Eintrag an state/geschichte.json anhängen

Bauen nur bei Start 13:00–14:59 Berlin (die Aufgabe feuert 8:13, 13:13, 14:13, 18:13; nur der erste Lauf im Fenster baut).
SKIP, wenn state/PAUSE existiert, wenn heute schon ein Lauf gesperrt hat oder wenn für heute schon ein Video im Logbuch steht.
"""
import json
import re
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

BERLIN = ZoneInfo("Europe/Berlin")
ROOT = Path(__file__).resolve().parents[1]
LOG = ROOT / "state" / "geschichte.json"
LOCK = ROOT / "state" / "geschichte-lauf.txt"
PAUSE = ROOT / "state" / "PAUSE"
THEMEN = ROOT / "geschichte" / "themen.md"
FENSTER = ((13, 0), (14, 59))
SLOT = "18:00"


def log():
    return json.loads(LOG.read_text(encoding="utf-8")) if LOG.exists() else []


def look_zeile(L):
    """Hermann 29.12.2026 zum 3D-Hercules: "so jetzt jeden Tag". Beendet den Look-v2-Test (2 von 3 Videos)."""
    return "LOOK: 3d-spielzeug -> AUTOPILOT.md Abschnitt 3D-SPIELZEUG, im Logbuch look = 3d-spielzeug"


def main(argv):
    jetzt = datetime.now(BERLIN)
    if "--jetzt" in argv:
        jetzt = datetime.fromisoformat(argv[argv.index("--jetzt") + 1]).replace(tzinfo=BERLIN)
    heute = jetzt.date().isoformat()
    if "--anhaengen" in argv:
        e = json.loads(Path(argv[argv.index("--anhaengen") + 1]).read_text(encoding="utf-8"))
        L = log(); L.append(e); LOG.write_text(json.dumps(L, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print("angehängt:", e.get("titel"), "->", LOG.relative_to(ROOT)); return 0
    if "--sperren" in argv:
        LOCK.write_text(f"{heute} {jetzt:%H:%M}\n", encoding="utf-8"); print("gesperrt:", heute); return 0

    print(f"Jetzt Berlin: {jetzt:%Y-%m-%d %H:%M}")
    if PAUSE.exists():
        print("SKIP: state/PAUSE existiert (" + PAUSE.read_text(encoding="utf-8").strip() + "). Sofort beenden, kein Commit."); return 3
    if not (FENSTER[0] <= (jetzt.hour, jetzt.minute) <= FENSTER[1]):
        print("SKIP: gebaut wird nur bei Start 13:00–14:59 (1 Video pro Tag, 18:00). Sofort beenden: 'Lauf übersprungen (nicht im Bau-Fenster)'. Kein Commit."); return 3
    if LOCK.exists() and LOCK.read_text(encoding="utf-8").startswith(heute):
        print("SKIP: heute baut schon ein Lauf (state/geschichte-lauf.txt). Sofort beenden, kein Commit."); return 3
    L = log()
    if any(str(e.get("geplant_fuer", "")).startswith(heute) for e in L):
        print("SKIP: für heute steht schon ein Video im Logbuch. Sofort beenden, kein Commit."); return 3

    print(f"LAUF: Ziel heute {heute} {SLOT} Berlin (TikTok + YouTube Short). Zuerst --sperren, committen, pushen.")
    print(look_zeile(L))
    print("\nBisherige Geschichten (nie wiederholen):")
    for e in L:
        print(f"  {str(e.get('geplant_fuer',''))[:16]}  {e.get('status','?'):11} {e.get('thema','')} | {e.get('titel','')}")
    erledigt = {str(e.get("thema", "")).strip().lower() for e in L}  # "thema" im Logbuch = genau der fette Name aus themen.md
    offen = []
    for z in THEMEN.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^\d+\.\s+\*\*(.+?)\*\*(.*)", z)
        if m and m.group(1).strip().lower() not in erledigt:
            offen.append(m.group(1) + m.group(2))
    print("\nNächste Themen aus geschichte/themen.md (oberstes nehmen, außer es gibt einen guten Grund):")
    for t in offen[:5]:
        print("  -", t)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
