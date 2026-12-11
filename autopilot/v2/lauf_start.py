#!/usr/bin/env python3
"""Lauf-Start (Hermann 4.12.2026: Autopilot sparsamer, Qualität gleich).

Ersetzt das Lesen der ganzen state/videos.json (~90 KB, ~30.000 Tokens pro Lauf).
Druckt in wenigen Zeilen alles, was Schritt 1 und 2 brauchen:
  - Lauf-Fenster (LAUF / SKIP), Ziel-Slot, Hook-Typ, YouTube ja/nein
  - letzte 10 Videos (Datum, Slot, Status, Kategorie, Tierart, Opener, Hook, Titel)
  - gesperrte Tierarten (letzte 8), Kaninchen/Hamster-Sperre (7 Tage), Opener der letzten 3
  - Kategorien am Sendetag + Pflicht-exotisch
  - alle bisherigen Titel (gegen Wiederholungen)

Aufrufe:
  python3 autopilot/v2/lauf_start.py               -> Übersicht (Exit 0 = bauen, Exit 3 = SKIP)
  python3 autopilot/v2/lauf_start.py --jetzt 2026-12-04T12:13   (zum Testen)
  python3 autopilot/v2/lauf_start.py --anhaengen out/<slug>-log.json
      -> hängt den Logbuch-Eintrag an state/videos.json an, ohne dass die Datei gelesen werden muss
"""
import json
import sys
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

BERLIN = ZoneInfo("Europe/Berlin")
LOG = Path(__file__).resolve().parents[2] / "state" / "videos.json"
FENSTER = [((12, 0), (13, 59), "16:00"), ((17, 0), (19, 59), "21:00")]
PAUSE = Path(__file__).resolve().parents[2] / "state" / "PAUSE"  # existiert = jeder Lauf endet sofort
SELTEN = {"kaninchen", "hase", "hamster"}


def zeit(s):
    if not s:
        return None
    try:
        d = datetime.fromisoformat(str(s))
    except ValueError:
        try:
            d = datetime.fromisoformat(str(s)[:10])
        except ValueError:
            return None
    return d.replace(tzinfo=BERLIN) if d.tzinfo is None else d.astimezone(BERLIN)


def tierart(e):
    if e.get("tierart"):
        return e["tierart"]
    t = (e.get("titel", "") + " " + e.get("thema", "")).lower()
    for k, v in [("bunny", "kaninchen"), ("rabbit", "kaninchen"), ("kaninchen", "kaninchen"), ("hamster", "hamster"),
                 ("guinea", "meerschweinchen"), ("meerschwein", "meerschweinchen"), ("dog", "hund"), ("hund", "hund"),
                 ("cat ", "katze"), ("katze", "katze"), ("goldfish", "goldfisch"), ("budgie", "wellensittich"),
                 ("tortoise", "schildkroete"), ("spider", "spinne"), ("duck", "ente"), ("hedgehog", "igel"),
                 ("sparrow", "spatz"), ("squirrel", "eichhoernchen"), ("worm", "wurm"), ("wasp", "wespe"), ("anglerfish", "anglerfisch"), ("snail", "schnecke"),
                 ("cricket", "grille"), ("ladybug", "marienkaefer"), ("bee", "biene"), ("bird", "vogel"), ("moth", "motte")]:
        if k in t:
            return v
    return "?"


def hook_typ(slot_tag, slot):
    """7-Tage-Test (AUTOPILOT.md): 16:00 ungerade Tage behauptung, gerade why; 21:00 der andere."""
    b16 = "behauptung" if slot_tag.day % 2 else "why"
    if slot == "16:00":
        return b16
    return "why" if b16 == "behauptung" else "behauptung"


def uebersicht(jetzt):
    log = json.loads(LOG.read_text(encoding="utf-8"))
    oeff = [e for e in log if e.get("status") in ("oeffentlich", "geplant")]
    oeff.sort(key=lambda e: zeit(e.get("geplant_fuer")) or datetime.min.replace(tzinfo=BERLIN))

    slot = None
    for (h0, m0), (h1, m1), s in FENSTER:
        if (h0, m0) <= (jetzt.hour, jetzt.minute) <= (h1, m1):
            slot = s
    print(f"Jetzt Berlin: {jetzt:%Y-%m-%d %H:%M}")
    if not slot:
        print("LAUF-FENSTER: SKIP (nur Starts 12:00–13:59 und 17:00–19:59 bauen ein Video). "
              "Sofort beenden: 'Lauf übersprungen (nur noch 2 Videos pro Tag)'. Kein Commit.")
        return 3
    h, m = map(int, slot.split(":"))
    ziel = jetzt.replace(hour=h, minute=m, second=0, microsecond=0)
    belegt = [e for e in oeff if (zeit(e.get("geplant_fuer")) or ziel) == ziel]
    tag = [e for e in oeff if (zeit(e.get("geplant_fuer")) or ziel).date() == ziel.date()]
    print(f"LAUF-FENSTER: LAUF -> Slot {ziel:%Y-%m-%d} {slot} | Hook-Typ: {hook_typ(ziel, slot)} | "
          f"YouTube: {'ja (nur Alltag: haustier/garten/haus-kueche)' if slot == '16:00' else 'nein, nur TikTok'}")
    if belegt:
        print(f"ACHTUNG: Slot laut Logbuch schon belegt ({belegt[0].get('titel')}). Mit getScheduledPosts prüfen; "
              "belegt -> sofort beenden.")
    print("(Slot-Belegung zusätzlich mit getScheduledPosts prüfen, das Logbuch kann hinterherhinken.)")

    print("\nKategorien am Sendetag schon: " + (", ".join(f"{zeit(e['geplant_fuer']):%H:%M} {e.get('kategorie', '?')}" for e in tag) or "keine"))
    if slot == "16:00":
        print("Regel: 16:00 = Alltagsthema (haustier/garten/haus-kueche), 21:00 = exotisch (TikTok).")
    elif not any(e.get("kategorie") == "exotisch" for e in tag):
        print("Regel: Sendetag hat noch kein exotisch -> dieses Video MUSS exotisch sein.")
    letzte2 = [e.get("kategorie", "?") for e in oeff[-2:]]
    print(f"Letzte 2 Kategorien: {', '.join(letzte2)}  (nie 3x haustier hintereinander, nie 2x exotisch hintereinander)")

    letzte8 = [tierart(e) for e in oeff[-8:]]
    print(f"\nGESPERRTE TIERARTEN (letzte 8 öffentlich): {', '.join(sorted(set(letzte8) - {'?'}))}")
    grenze = ziel - timedelta(days=7)
    selten = sorted({tierart(e) for e in oeff if tierart(e) in SELTEN and (zeit(e.get("geplant_fuer")) or grenze) > grenze})
    print(f"Kaninchen/Hamster in 7 Tagen: {', '.join(selten) or 'keine'} (je Art höchstens 1 pro 7 Tage)")
    opener = [e.get("opener_stil") for e in oeff[-3:] if e.get("opener_stil")]
    print(f"Opener-Stile der letzten 3 (verboten): {', '.join(opener) or '-'} (Details: opener_check.py --liste)")

    print("\nLETZTE 10 VIDEOS (Slot | Status | Kategorie | Tierart | Opener | Hook | Titel):")
    for e in log[-10:]:
        g = zeit(e.get("geplant_fuer"))
        print(f"  {g:%d.%m. %H:%M} | {e.get('status')} | {e.get('kategorie', '?')} | {tierart(e)} | "
              f"{e.get('opener_stil', '-')} | {e.get('hook_typ', '-')} | {e.get('titel')}" if g else f"  ? | {e.get('titel')}")

    print("\nALLE BISHERIGEN TITEL (Thema nie wiederholen):")
    print("  " + " · ".join(e.get("titel", "?") for e in log))
    return 0


def anhaengen(datei):
    eintrag = json.loads(Path(datei).read_text(encoding="utf-8"))
    for k in ("datum", "thema", "titel", "status", "geplant_fuer", "kategorie", "tierart"):
        if k not in eintrag:
            print(f"FEHLER: Feld '{k}' fehlt im Logbuch-Eintrag")
            return 1
    log = json.loads(LOG.read_text(encoding="utf-8"))
    if any(e.get("titel") == eintrag["titel"] and e.get("geplant_fuer") == eintrag["geplant_fuer"] for e in log):
        print("Schon im Logbuch, nichts geändert.")
        return 0
    log.append(eintrag)
    LOG.write_text(json.dumps(log, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Angehängt: {eintrag['titel']} ({len(log)} Einträge)")
    return 0


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["--anhaengen"]:
        sys.exit(anhaengen(a[1]))
    jetzt = datetime.now(BERLIN)
    if a[:1] == ["--jetzt"]:
        jetzt = datetime.fromisoformat(a[1]).replace(tzinfo=BERLIN)
    if PAUSE.exists():
        print("LAUF-FENSTER: SKIP (PAUSE: " + PAUSE.read_text(encoding="utf-8").strip() + ")")
        sys.exit(3)
    sys.exit(uebersicht(jetzt))
