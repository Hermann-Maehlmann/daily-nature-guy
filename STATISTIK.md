# Statistik für den Autopiloten „Daily Nature Guy“

Seit 16.11.2026 (Hermann): Der Autopilot lernt aus den echten Zahlen. Zwei Teile:

- **A. Statistik-Check in jedem Lauf** (AUTOPILOT.md Schritt 2): Thema und Format nach dem wählen, was bisher am besten lief.
- **B. Wochenbericht jeden Sonntagabend**: kurzer deutscher Bericht für Hermann, aktualisiert `state/statistik.json`.

## Datenquellen (Metricool, Marke 7900279, Zeitzone Europe/Berlin)

`getAnalyticsDataByMetrics` mit `brandId` 7900279. Metricool liefert Zeiten in UTC.

| Was | Metriken (genau diese Reihenfolge, `autopilot/stats.py` erwartet sie so) |
|---|---|
| TikTok pro Video | `TKPO02, TKPO05, TKPO06, TKPO07, TKPO08, TKPO09, TKPO10` (Zeit, Caption, Dauer, Aufrufe, Likes, Kommentare, Shares) |
| YouTube pro Short | `YTVP02, YTVP17, YTVP06, YTVP08, YTVP09, YTVP11, YTVP12` (Zeit, Titel, Aufrufe, Ø Sehdauer in s, Likes, Kommentare, Shares) |
| TikTok-Follower | `TKEV07` (Stand), `TKEV08` (neu pro Tag) |
| YouTube-Abos und Quellen | `YTEV01`, `YTEV05`, `YTTS01, YTTS02` (Shorts-Feed vs. Suche vs. Kanal) |

Wichtig:
- **Verzögerung:** TikTok-Zahlen kommen etwa 1 Tag später an, YouTube-Zahlen 2 bis 3 Tage. Videos, die jünger sind, nie als Flop werten. `stats.py` wertet TikTok erst ab 24 h, YouTube ab 72 h.
- **Keine Zuschauerbindung über Metricool:** `TKPO13/14/15` (Watch-Time, komplett gesehen) bleiben `null`. Die Bindungskurve (wo Leute wegwischen) gibt es nur in TikTok Studio und YouTube Studio. YouTube liefert wenigstens die Ø Sehdauer (`YTVP08`); im Verhältnis zur Videolänge ist das unser bester Bindungswert.
- Videos vom 10.11. mit unter 50 Aufrufen waren Test-Posts im 30-Minuten-Takt und zählen nicht.

So holen (Daten als Datei speichern, z. B. mit `python3 -c` aus der Tool-Antwort):

```
TikTok:  from = heute − 14 Tage, to = jetzt  →  out/tk.json   ({"rows": [...]} wie von Metricool)
YouTube: from = heute − 21 Tage, to = jetzt  →  out/yt.json
python3 autopilot/stats.py --tiktok out/tk.json --youtube out/yt.json
```

`stats.py` ordnet die Zeilen den Einträgen in `state/videos.json` zu (TikTok über die Sendezeit, YouTube über den Titel), Videos vor dem 16.11. über `state/statistik.json` → `kategorien_alt`, und druckt Tabellen plus Mediane nach **Kategorie**, **Format** und **Sendezeit**. Mit `--schreiben` speichert es die Auswertung in `state/statistik.json` → `auswertung` (nur der Wochenbericht macht das).

Kategorien (in `state/videos.json` pro Video als `"kategorie"`): `haustier` (Hund, Katze, Kaninchen, Goldfisch, Meerschweinchen …), `garten` (Garten, Park, Balkon, Vogelhaus), `haus-kueche` (Wohnung, Küche, Keller: Motten, Fliegen, Mäuse, Spinnen), `exotisch` (alles, was der Zuschauer nie selbst trifft). Format (`"format"`): `comedy` (Comedy-Story mit Rudi), `mix` (Mix-Stil ohne Geschichte), `fakt` (alter reiner Fakten-Stil).

## A. Statistik-Check in jedem Lauf

Läuft am Anfang von AUTOPILOT.md Schritt 2, dauert 1 bis 2 Minuten. Scheitert Metricool, mit `state/statistik.json` weitermachen und das nicht als Fehler melden.

1. TikTok-Zahlen der letzten 14 Tage und YouTube der letzten 21 Tage holen, `stats.py` laufen lassen (ohne `--schreiben`).
2. `state/statistik.json` → `lernregeln` lesen. Diese Regeln gelten, bis der nächste Wochenbericht sie ändert.
3. **Kategorie wählen:** die Kategorie mit dem höchsten TikTok-Median. War sie schon bei den letzten 2 Videos dran, die zweitbeste. **Seit 24.11.2026 gilt zuerst der „🌍 Themen-Mix“ aus AUTOPILOT.md Schritt 2 (Hermann: nicht nur Haustiere):** höchstens 2 `haustier` pro Sendetag, nie 3 hintereinander, mindestens 1 `exotisch` pro Sendetag. Die Statistik wählt nur unter den Kategorien, die danach noch erlaubt sind. Das ist Hermanns Entscheidung: Der Wochenbericht darf `exotisch` nicht per Lernregel wieder abschalten, sondern vergleicht exotische 3D-Comedy-Videos (ab 24.11.) mit Haustier-Videos und schlägt Hermann bei Bedarf eine Änderung vor. (Früher: `exotisch` nur bei Median über Gesamtmedian; die 0 von 11 vom 16.11. waren alle alter 2D-Fakten-Stil ohne Rudi und ohne Warum-Hook.)
4. **Vom Gewinner lernen, nicht kopieren:** die 3 besten Videos der letzten 14 Tage ansehen (Zeile in `state/videos.json`). Den *Winkel* übernehmen, nie das Thema. Bisherige Gewinner hatten alle denselben Winkel: **„Etwas, das du selbst mit deinem Tier/Garten machst, ist falsch“** (Möhre fürs Kaninchen, Wurm durchschneiden, Wespe wegschlagen, Jungvogel retten, Hund sieht nur schwarz-weiß).
5. **Share-Test fürs Thema:** Würde jemand das Video einer bestimmten Person schicken („Schick das deiner Freundin mit dem Kaninchen“)? Wenn nicht, anderes Thema. Shares sind das stärkste Signal (Möhre: 14 Shares → 4.533 Aufrufe; fast alle anderen 0).
6. In die Zusammenfassung am Ende eine Zeile: `Statistik: <Kategorie> gewählt (Median <x> vs. gesamt <y>), Vorbild: <Gewinner>`.

## B. Wochenbericht (sonntags, kurz vor 20 Uhr)

Eigene geplante Aufgabe „Wochenbericht Daily Nature Guy“ (sonntags 19:47 Berlin, Hermann 16.11.2026), nicht im normalen Autopilot-Lauf. YouTube-Zahlen reichen dann wegen der Verzögerung nur bis etwa Donnerstag; das im Bericht nicht als Einbruch werten. Ablauf:

1. `git pull`, Git-Name wie in AUTOPILOT.md.
2. Zahlen holen wie oben, dazu Follower (`TKEV07`, `TKEV08`) und YouTube-Abos/Quellen (`YTEV01`, `YTEV05`, `YTTS01`, `YTTS02`) für die letzten 7 Tage. Dann `python3 autopilot/stats.py --tiktok out/tk.json --youtube out/yt.json --schreiben`.
3. Auswerten, und zwar ehrlich: wenige Videos sind wenig Beweis. Ein Muster gilt erst, wenn es bei mindestens 3 Videos auftaucht; sonst „Hinweis“, keine Regel.
4. `state/statistik.json` → `lernregeln` neu schreiben: höchstens 5 kurze Regeln, jede mit Datum und Beleg (`{"regel": "...", "beleg": "Möhre 4533, Wurm 4633 vs. exotisch Median 762", "seit": "2026-11-16"}`). Regeln, die sich nicht bestätigt haben, streichen. **Keine Regel, die eine bestimmte Tierart bevorzugt** (Hermann 25.11.2026, „nicht immer wieder Kaninchen“); es gilt die „🔁 Tierarten-Abwechslung“ in AUTOPILOT.md Schritt 2.
5. Bericht als `state/berichte/<JJJJ-MM-TT>.md` speichern, Commit „Wochenbericht <Datum>“, push auf `main`.
6. Ausgabe = der Bericht selbst (Hermann bekommt ihn als Push-Nachricht). **Deutsch, kurz, höchstens 250 Wörter**, genau diese Teile:

```
📊 Wochenbericht Daily Nature Guy, KW <nr>
TikTok: <Aufrufe gesamt> Aufrufe aus <n> Videos (Median <x>, Vorwoche <y>), Follower <stand> (+<neu>)
YouTube: <Aufrufe> Aufrufe aus <n> Shorts (Median <x>), Ø gesehen <s> s von <länge> s (<%>), Abos <stand> (+<neu>)
🏆 Top 3: <Titel – Aufrufe – warum vermutlich>
👎 Flop 3: <Titel – Aufrufe – warum vermutlich>
📺 YouTube vs. TikTok: <1–2 Sätze, was dort anders läuft>
🫳 Weggewischt: <YouTube-Median % (Ziel < 20 %), bester und schlechtester Einstieg>
💡 Gelernt: <2–3 Punkte>
➡️ Nächste Woche ändert der Autopilot: <1–2 konkrete Dinge, schon in lernregeln eingetragen>
🚀 Promote-Kandidat: <Video ≥ 3× Median ohne Werbung, oder „keiner“>
```

7. Liegt ein Video über dem 3-fachen Median, als Promote-Kandidat nennen (Hermann entscheidet selbst in der TikTok-App, Ziel „Follower“, 5 bis 10 €). Der Autopilot startet nie selbst Werbung.
8. Fehlen Zahlen (Connector kaputt), beginnt der Bericht mit „⚠️ Hermann, bitte kümmern:“.
9. **Wegwischen (seit 23.11.2026, Pflicht):** Zeile `🫳 Weggewischt: YouTube Median <x> % aus <n> Shorts (Ziel < 20 %), bester/schlechtester Einstieg` aus der Tabelle „Wegwischen“ von `stats.py`. Am Ende des Berichts Hermann bitten, für die 3 neuesten Shorts den Wert „Angesehen vs. weggewischt“ zu schicken (siehe Teil E). Noch keine Werte → nur die Bitte.
10. Bindungskurve: Einmal im Monat Hermann bitten, für das beste und das schlechteste Video einen Screenshot der Bindungskurve aus TikTok Studio zu schicken, weil Metricool sie nicht liefert.

## C. YouTube Shorts (eigene Regeln seit 16.11.2026)

Stand 16.11.2026: YouTube-Zahlen gibt es erst für 3 Shorts (Enten 1.276, Goldfisch 1.277, Igel 74). Ø Sehdauer 6 bis 22 s bei 37 bis 44 s Länge, also sieht kaum jemand die Hälfte. 2.536 Aufrufe kamen aus dem Shorts-Feed, 69 über die YouTube-Suche. Was daraus folgt:

1. **Titel = Suchfrage.** Die Suche ist auf YouTube die zweite Quelle (auf TikTok spielt sie kaum eine Rolle) und bringt auch Monate später noch Aufrufe. Deshalb `youtubeData.title` als Frage oder Satz, den Leute wirklich eintippen, Schlüsselwort vorn, höchstens 60 Zeichen plus „ #shorts“: z. B. „Can Dogs See Color? 🐶 #shorts“, „Is Milk Bad For Cats? 🥛 #shorts“, „Are Bats Really Blind? 🦇 #shorts“ statt „Bats Aren't Actually Blind“. Der TikTok-Titel bleibt wie gehabt.
2. **Tags** = die 3 bis 5 Suchbegriffe dazu („can dogs see color“, „dog vision“, „are dogs colorblind“), nicht „nature facts“.
3. **Länge:** YouTube zählt, wie viel Prozent gesehen werden, und Wiederholungen. Videos über 36 s fallen dort stärker ab als auf TikTok. Die Comedy-Story mit 28 bis 36 s passt; länger nicht.
4. **Sendezeit (Update 1.12.2026):** nur noch 2 Videos pro Tag (16:00 und 21:00), YouTube höchstens 1 Short pro Tag um 16:00. Update 22.11.2026: höchstens 3 Shorts pro Tag, nur 10:00, 16:00, 18:00. Bis 19.11. bekam jeder Short nach ca. 20 Uhr 10–93 Aufrufe (9 von 9), die davor 840–2.550. Der 21:00-Slot ist nur noch TikTok. Ursprünglicher Text: Sendezeit bleibt gleich wie TikTok (feste Slots). Die zwei Shorts am Vormittag hatten je ~1.280 Aufrufe, der am Abend 74. Das ist noch zu wenig für eine Regel; der Wochenbericht schaut weiter auf „Nach Sendezeit“ bei YouTube und schlägt eine Änderung vor, sobald es mindestens 3 Videos pro Zeitfenster gibt.
5. Im Wochenbericht hat YouTube immer eine eigene Zeile und den Vergleich „dasselbe Video auf beiden Plattformen“ (druckt `stats.py`).

## D. A/B-Test 3D-Look (seit 16.11.2026)

Hermann 16.11.2026: Test, ob 3D-Animation (three.js, Spielzeug-/Knet-Look, Rudi in 3D) besser läuft als der flache 2D-Stil. Erstes 3D-Video: „A Wagging Tail Doesn't Mean Happy“ (Hund, Kategorie `haustier`, Comedy-Story, 16.11.2026 21:30 Berlin, Extra-Slot außerhalb der festen Zeiten). In `state/videos.json` haben 3D-Videos `"look": "3d"`, alle anderen gelten als `"2d"`.

Im Wochenbericht eine Zeile **„🧊 3D vs. 2D“**: Aufrufe, Likes, Shares und YouTube-Ø-Sehdauer der 3D-Videos gegen den Median der 2D-Videos derselben Kategorie (`haustier`/`garten`/`haus-kueche`) aus den letzten 14 Tagen. Erst ab 3 3D-Videos von einem Muster sprechen. Achtung: Ab 16.11.2026 beginnt jedes Video mit einer „Why …?“-Frage, das ist eine zweite Änderung gleichzeitig; im Bericht erwähnen, dass beides zusammen getestet wird.

## E. Wegwisch-Quote pro Video (seit 23.11.2026)

Hermann 23.11.2026 („Wir müssen viral gehen“): Der Worm-Short hatte 75 % Ø Bindung, aber 28,3 % wischten im ersten Moment weg und er blieb bei ~2.000 Aufrufen. Die erste Sekunde ist deshalb jetzt Pflicht-Regel (AUTOPILOT.md „⚡ ERSTE SEKUNDE“), und wir messen, ob es wirkt. **Ziel: unter 20 % weggewischt.**

- **Metricool liefert diese Zahl nicht** (geprüft 23.11.2026: weder YouTube `YTVP*` noch TikTok `TKPO*` haben „swiped away“; TikTok-Bindung `TKPO13–15` ist leer). Sie steht nur in **YouTube Studio** (Short → Analytics → „Angesehen vs. weggewischt“) und in **TikTok Studio** (Zuschauerbindung bei 1–2 s).
- Werte kommen deshalb **von Hermann** (Screenshot oder Zahl). Jede Sitzung, die so einen Wert bekommt, trägt ihn in `state/swipe.json` ein und pusht auf `main`:
  `{"titel": "<titel aus videos.json oder YouTube-Titel ohne #shorts>", "plattform": "youtube"|"tiktok", "angesehen_prozent": 71.7, "stand": "JJJJ-MM-TT", "quelle": "..."}`
  Bei TikTok als `angesehen_prozent` den Bindungswert bei 2 s nehmen.
- `stats.py` druckt dazu die Tabelle „Wegwischen in der ersten Sekunde“ mit Opener-Stil und der gemessenen Bewegung in Sekunde 1 (`erste_sekunde` aus `state/videos.json`) und speichert mit `--schreiben` den YouTube-Median als `youtube_weggewischt_median`. Ab 5 Werten im Wochenbericht prüfen, welche Opener-Stile und wie viel Bewegung unter 20 % bleiben, und das als Lernregel eintragen.
- Bis genug Werte da sind, ist die YouTube-Spalte „Ø Sek. (%)“ der automatische Ersatz: Ø Sehdauer im Verhältnis zur Länge.
- Ausgangswert: Worm-Short 28,3 % (12./14.11.2026, alter 2D-Stil).
