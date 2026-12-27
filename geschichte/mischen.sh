#!/usr/bin/env bash
# Musik unter das fertige Video legen (Hermann 13.12.2026: Stimme DEUTLICH lauter als Musik, Musik von Anfang an dramatisch).
# Aufruf: bash geschichte/mischen.sh out/<slug>-stumm.mp4 out/<slug>-musik.mp3 out/<slug>.mp4
# Video kommt aus render5.js mit "music": false (Stimme + Whoosh). Musik: volume 0.16, Sidechain-Ducking unter der Stimme,
# Optional: MUSIK_AB=<Sek.> überspringt ein leises Intro der Musik, STILLE=<Datei> = Musikpausen (stille.txt aus karten/ton.py).
# Vorher prüft geschichte/schlagzeug_check.py die Musik (Hermann 27.12.2026: kein Dauer-Schlagzeug); durchgefallen = Abbruch.
# Leichter Kompressor auf der Stimme: geflüsterte Stellen bleiben am Handy verständlich.
# Stimme x1.25, Limiter. Musik wird bei Bedarf geloopt und am Ende 1,5 s ausgeblendet. Druckt die Pegel zur Kontrolle.
set -euo pipefail
VID="$1"; MUS="$2"; OUT="$3"; MV="${4:-0.16}"  # 4. Argument optional: Musik-Lautstärke
python3 "$(cd "$(dirname "$0")" && pwd)/schlagzeug_check.py" "$MUS"
AB="${MUSIK_AB:-0}"; SX=1; [ -n "${STILLE:-}" ] && [ -f "$STILLE" ] && SX=$(cat "$STILLE")
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VID")
FO=$(python3 -c "print(max(0,$D-1.5))")
ffmpeg -y -loglevel error -i "$VID" -stream_loop -1 -i "$MUS" -filter_complex \
 "[0:a]acompressor=threshold=0.06:ratio=3:attack=8:release=180:makeup=2,volume=1.25,asplit=2[vo][sc];[1:a]atrim=$AB:$(python3 -c "print($AB+$D)"),asetpts=PTS-STARTPTS,volume=$MV,volume='$SX':eval=frame,afade=t=out:st=$FO:d=1.5[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];[vo][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k -movflags +faststart -shortest "$OUT"
# Kontrolle: Musik allein (gedämpft) vs. Stimme – Abstand soll ~7–10 dB sein
SV=$(ffmpeg -i "$VID" -af "volume=1.25,volumedetect" -f null - 2>&1 | grep mean_volume | awk '{print $5}')
SM=$(ffmpeg -ss "$AB" -i "$MUS" -t "$D" -af "volume=$MV,volumedetect" -f null - 2>&1 | grep mean_volume | awk '{print $5}')
echo "Stimme ${SV} dB, Musik vor Ducking ${SM} dB"
python3 -c "d=$SV-($SM); print('Abstand %.1f dB' % d, 'OK' if d >= 9 else 'ZU LAUT: erneut mit kleinerem 4. Argument (z. B. 0.11)')"
ls -la "$OUT"
