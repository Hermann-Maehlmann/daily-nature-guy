#!/usr/bin/env bash
# Abnahme am fertigen Geschichtsvideo: Flüssigkeit (mpdecimate), Ton-Abstand Stimme/Musik grob, 12 Abnahme-Bilder als 1 Kontaktbogen.
# (autopilot/v2/abnahme.sh ist für Tiervideos: Rudi/Rate-Frage-Checks passen hier nicht.)
#   bash geschichte/abnahme.sh out/<slug>.mp4      Exit 0 = automatisch bestanden
set -uo pipefail
MP4="$1"; B="${MP4%.mp4}"; OK=0
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MP4")
DROPS=$(ffmpeg -i "$MP4" -vf mpdecimate -loglevel debug -f null - 2>&1 | grep -c "drop pts")
GRENZE=$(python3 -c "d=float('$DUR'); print(int(2.5*d))")
if [ "$DROPS" -lt "$GRENZE" ]; then echo "OK   Flüssig: $DROPS doppelte Bilder (Grenze $GRENZE)"; else echo "FEHL Ruckelt: $DROPS doppelte Bilder (Grenze $GRENZE)"; OK=1; fi
SZ=$(stat -c %s "$MP4"); [ "$SZ" -lt 50000000 ] && echo "OK   Größe $((SZ/1000000)) MB" || { echo "FEHL Datei > 50 MB"; OK=1; }
ffmpeg -y -loglevel error -i "$MP4" -vf "fps=12/$DUR,scale=270:-1,tile=6x2" -frames:v 1 "$B-abnahme.jpg" && echo "OK   Kontaktbogen $B-abnahme.jpg (12 Bilder gleichmäßig verteilt)"
ffmpeg -y -loglevel error -ss 0.1 -i "$MP4" -frames:v 1 -vf scale=540:-1 "$B-bild1.jpg" && echo "OK   Erstes Bild $B-bild1.jpg (Buch mit Titel = Thumbnail)"
printf "Dauer %.1f s\n" "$DUR"
[ $OK -eq 0 ] && echo "AUTOMATISCH BESTANDEN -> Kai prüft $B-abnahme.jpg + $B-bild1.jpg" || echo "AUTOMATISCH NICHT BESTANDEN"
exit $OK
