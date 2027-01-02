# Endfassung „Licht aus im Hallenbad. Unten am Grund sitzt jemand.“ rechnen

Kennwort `hallenbad`. Stand 02.01.2027: kleine Vorschau mit Gratis-Stimmen (DU Achim, DURCHSAGE Laura) und Geräuschen ist gerechnet, 1:44,7. **Nur gemessen und in Einzelbildern angesehen, niemand hat sie angehört.** Endfassung erst rechnen, wenn die Zentrale das Zeichen gibt. Nichts einplanen, nichts hochladen. Stimmen, Geräusche und jede Fassung mit Ton gehören nie in ein öffentliches Repo.

## Einmal einrichten (rund 3 Minuten)
```
pip install -q numpy scipy pillow soundfile trimesh espeakng-loader
cd horror-figuren && python3 bau/hol_daten_paket.py /tmp/mhdata && (cd web && npm i three@0.170.0 --no-save --silent)
MH_DATA=/tmp/mhdata python3 bau/hallenbad.py; bash film/laute-einrichten.sh
```
Privates Repo `Claude-AI` anhängen und flach klonen (Zweig `claude/bold-cerf-z1u105`), dazu die Horror-Klänge:
```
cd <klon> && git fetch --depth 1 origin claude/affectionate-gates-2uiy6z && mkdir -p /home/user/klang && git archive FETCH_HEAD klaenge | tar x -C /home/user/klang
```

## Rechnen
```
bash film/hallenbad-fertig.sh vorschau <arbeitsordner> <klon> /home/user/klang/klaenge          # 540 x 960, 15 Bilder je Sekunde, rund 8 Minuten
bash film/hallenbad-fertig.sh vorschau <arbeitsordner> <klon> /home/user/klang/klaenge nurton   # nur Zeiten, Mund und Ton, rund 2 Minuten
bash film/hallenbad-fertig.sh ende     <arbeitsordner> <klon> /home/user/klang/klaenge          # 1080 x 1920, 30 Bilder je Sekunde, noch nie gerechnet
```
Im Hintergrund starten. Nach einem Abbruch denselben Befehl noch einmal, er macht beim nächsten Bild weiter. Am Schluss muss „bestanden“ stehen.

## Neue Aufnahmen
1. Gleich benannte Dateien (`du0.mp3` …, `ansage0.mp3`) samt `zeiten.json` nach `zentrale/sounds/stimmen/hallenbad` legen, Klon holen.
2. Erst `nurton`, dann `vorschau`. Neue Aufnahmen merkt das Programm selbst: Es misst die Wortzeiten mit zwei Verfahren nach und verschiebt Schnitte, Mund, Untertitel, Geräusche und Schrecke. In `<arbeitsordner>/stimmen.txt` steht je Satz, was auffällt.
3. Der Abstand je Satz muss mindestens 18 dB sein (ein `!` heißt zu wenig). Lautstärken stehen in `film/ton-hallenbad.py`.
4. Von der Durchsage bis zum zweiten Gong bleiben es genau 60 Sekunden. `du4` bis `du12` dürfen zusammen höchstens rund 4 s länger werden als jetzt, sonst bricht es mit klarer Meldung ab.
5. Einzelbilder ansehen, dann `ende`. `hallenbad-zeiten.json` und `hallenbad-zeiten.stand` pushen.

## Was für die echten Stimmen geändert wurde
- **E1:** Die drei Lichtreihen gehen bei 0,10 / 0,34 / 0,58 s aus, erst danach spricht er (0,76 s). Vorher lagen die Schalter auf den Wörtern.
- **E10:** Satz 0,35 s später. Vorher schnitt das Bild mitten im Sprung des Wesens weg.
- **E12, E14, E15, E16, E18:** feste Mindestlänge (`MIND` im Plan), damit die Bewegung fertig wird. E17 gleicht aus.
- **E20:** Beide Schnitte liegen jetzt in den Sprechpausen statt im Satz.
- **Untertitel:** längere Zeilen statt einzelner Restwörter, in E12 oben, damit das Brett frei bleibt. Kein Rest läuft mehr über den Schnitt.
- **E4, E12, E14:** kein Blinzeln, das sah aus wie Lachen.
- **3. Schreck (E14)** ist jetzt laut statt leise, nach der festen Regel in `FILMREGELN.md`.

## Messwerte der Vorschau (02.01.)
Alle 16 Sätze 20 bis 44 dB über dem Hintergrund, Mund passt zum Ton. Schrecke bei 39,9 / 56,2 / 89,4 / 102,2 s, der letzte ist der stärkste, `schreckton.py` am fertigen Video „bestanden“. Der 1. Schreck (E1) liegt ganz am Anfang und hat kein Davor, ihn misst das Programm nicht. Probe mit künstlich schnelleren und langsameren Sätzen: alles hat sich von selbst mitverschoben, auch „bestanden“.

## Schwache Aufnahmen, bei der Neuaufnahme beachten
- `du12` und `du0` sehr leise, `du3` leise. Die Sätze von DU schwanken stark in der Lautstärke.
- `du9`: das letzte Wort „ist.“ ist viel leiser als der Rest.
- `du6`: beginnt mit Keuchen, „Ein“ ist schwer zu erkennen.
- `ansage0`, `du7`, `du8`: vorn fast keine Pause vor dem ersten Laut, bitte etwas Luft lassen.

## Ersatzklänge (fehlen in der Sammlung, nichts neu gemacht)
| Gebraucht | Ersatz |
|---|---|
| Glaston zu den Ringen | `aufzug_ding_1` ohne Anschlag, gut dreimal langsamer |
| Fliese auf Fliese unter Wasser | `alltag-wuerfel_setzen_1` bis `_3` tief und dumpf, dazu `alltag-stein_knirscht` |
| Gong aus altem Lautsprecher | `turm_uhrschlag` in zwei Höhen mit Hall |
| leere Schwimmhalle | `klassentreffen_keller_raumton`, einzelne Tropfen mit Hall |
| Wellenmaschine | `effekt-einschlag`, `effekt-muellpresse`, `effekt-dunkles_grollen` |
| große Welle in der Halle | `brandung_1`, `turm_welle`, `wasser_schiesst_1` |
| Scheiben der Bahnleine | `alltag-wuerfel_setzen_1` und `_2`, doppelt so schnell |
| flache Hand auf Wasser | `alltag-hand_nasses_blech`, `raum-bugwelle_ruhig` |
