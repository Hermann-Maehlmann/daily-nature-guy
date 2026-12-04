#!/usr/bin/env bash
# Automatische Abnahme am fertigen Video in EINEM Aufruf (Hermann 4.12.2026: sparsamer, Qualität gleich).
# Fasst zusammen, was vorher einzelne Schritte waren: Flüssigkeit (mpdecimate), Kontrollbild,
# 10 Abnahme-Bilder, Erste-Sekunde-Check mit Kontaktblatt. Druckt nur eine kurze Zusammenfassung
# und die Bildpfade für die Bildprüfung (Prüf-Agent, siehe AUTOPILOT.md Schritt 4).
#   bash autopilot/v2/abnahme.sh out/<slug>-cb.json out/<slug>.mp4     (NACH cover.sh)
# Exit 0 = alle automatischen Checks bestanden, 1 = mindestens einer nicht.
set -uo pipefail
CB="$1"; MP4="$2"; B="${MP4%.mp4}"; OK=0
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MP4")
DROPS=$(ffmpeg -i "$MP4" -vf mpdecimate -loglevel debug -f null - 2>&1 | grep -c "drop pts")
GRENZE=$(python3 -c "d=float('$DUR'); print(100 if d <= 40 else int(2.5*d))")
if [ "$DROPS" -lt "$GRENZE" ]; then echo "OK   Flüssig: $DROPS doppelte Bilder (Grenze $GRENZE)"; else echo "FEHL Ruckelt: $DROPS doppelte Bilder (Grenze $GRENZE) -> nicht posten"; OK=1; fi
ffmpeg -y -loglevel error -i "$MP4" -vf "select='eq(n\,30)+eq(n\,300)+eq(n\,600)',scale=270:-1,tile=3x1" -frames:v 1 "$B.png" \
  && echo "OK   Kontrollbild $B.png" || { echo "FEHL Kontrollbild ging nicht"; OK=1; }
rm -f "$B"-k??.jpg
ffmpeg -y -loglevel error -i "$MP4" -vf "fps=10/$DUR" "$B-k%02d.jpg" && echo "OK   Abnahme-Bilder: $(ls "$B"-k??.jpg | tr '\n' ' ')"
OUT=$(python3 autopilot/v2/erste_sekunde_check.py "$CB" "$MP4" 2>&1); RC=$?
echo "$OUT" | head -15
[ $RC -eq 0 ] && echo "OK   Erste Sekunde: Kontaktblatt ${B}-sek1.jpg" || { echo "FEHL Erste-Sekunde-Check (siehe oben)"; OK=1; }
printf "Dauer %.1f s\n" "$DUR"
[ $OK -eq 0 ] && echo "AUTOMATISCH BESTANDEN -> jetzt Bildprüfung (Prüf-Agent) mit $B.png, $B-k01..10.jpg, ${B}-sek1.jpg" || echo "AUTOMATISCH NICHT BESTANDEN"
exit $OK
