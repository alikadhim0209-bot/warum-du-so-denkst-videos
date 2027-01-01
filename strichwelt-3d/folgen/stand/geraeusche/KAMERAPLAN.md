# Kameraplan „geraeusche“ (Sketch, 14,4 s, acht harte Schnitte)
Ein Wohnzimmer, Kamera schräg von oben, je Bild eine weiche Fahrt (Tabelle `FAHRT` in `src/geraeusche.js`), Schauspiel in `src/geraeusche_1.js`.

| Nr | Zeit | Datei | Kamera | Geräusch sitzt auf |
|---|---|---|---|---|
| 1 | 0,0–2,9 | gehauchter-ruf.mp3 | halbnah, langsam heran | Augen springen auf (2,03) |
| 2 | 2,9–4,6 | knochen-knack.mp3 | halbnah, heran | weitester Punkt beim Strecken (3,60) |
| 3 | 4,6–6,2 | wumms.mp3 | Totale mit Lampe und Bildern | Ruck durchs Zimmer (4,80) |
| 4 | 6,2–8,2 | unheimlich.mp3 | ganz nah, kalt | Licht kippt mit dem Schnitt (6,20) |
| 5 | 8,2–9,8 | geld-ist-da.mp3 | Totale, hebt sich mit dem Sprung | Handy leuchtet grün (8,40) |
| 6 | 9,8–11,4 | fehler.mp3 | halbnah, Laptop rechts | Fenster springt auf (10,07) |
| 7 | 11,4–12,8 | schlag.mp3 | halbnah, Faust füllt das Bild | Faust trifft die Kamera (11,90) |
| 8 | 12,8–14,4 | richtig.mp3 | halbnah, fährt zurück zur Startkamera | Daumen oben, Konfetti (13,07) |

Naht: Pose, Kamera, Konfetti, Staub, Dampf und Pendel enden genau dort, wo Bild 1 anfängt.
Wasserzeichen: Plakat an der Wand (Bild 1, 6, 8), rotes Kissen (Bild 3, 5).

## Echte Geräusche einsetzen
1. Die acht Dateien mit genau den Namen aus der Tabelle nach `arbeit/geraeusche/ton/geraeusche_klaenge/` legen. Dieser Ordner kommt nie ins Repo.
2. `cd arbeit/geraeusche/ton && python3 geraeusche_ton.py`. Das Skript sucht den Einsatz jeder Datei selbst und legt ihn auf die Bewegung, mischt auf −14 LUFS und druckt eine Prüfliste.
3. `werkzeug/neue_folge.sh geraeusche ablegen`, danach `stand/geraeusche/ton/geraeusche.py` löschen (das ist eine Baukasten-Datei), dann `render_folge.sh`.

Echte Stimme: `neue_folge.sh geraeusche enno AUFNAHME.mp3 14.4`, danach Schritt 2. Endet das letzte Wort nach 2,0 s, rutschen Bild 2 bis 8 und alle Geräusche von selbst gleich weit nach hinten (`src/geraeusche.takt.json`).

## Platzhalter (Claude-AI `zentrale/sounds/`, Quelle ElevenLabs, nur gemischt)
gehauchter-ruf: mensch-hauch · knochen-knack: alltag-karotte_knackt (erste 0,62 s) · wumms: reel-bass_einschlag · unheimlich: musik-spannung_2 (ab 1,55 s) · geld-ist-da: effekt-ding · fehler: reel-falsch · schlag: eigene-haki-faust · richtig: reel-richtig
Bett und kleine Handgeräusche: im Baukasten berechnet.

## Fertiger Film (Boss, 1.1.2027)
Mit echter Stimme und echten Geräuschen gerechnet: 15,1 s, −14,1 LUFS, Spitze −1,3, keine Standbilder. Die Tondateien liegen mit Absicht nicht hier, erst wird die Nutzung geklärt. So geht es in 5 Minuten noch einmal:
1. Aus Claude-AI (Branch `claude/bold-cerf-z1u105`) `zentrale/sounds/jeder-*.mp3` und `reel-richtig.mp3` nach `ton/geraeusche_klaenge/` mit den Namen aus der Tabelle. Aus `zentrale/sounds/stimmen/ali-geraeusche/` die `geraeusche_enno.mp3` als `ton/geraeusche.enno.mp3` und das Feld `words` der `.json` als eigene Datei `w.json`.
2. In `ton/`: `python3 geraeusche_stimme_el.py ../src/geraeusche.text.json geraeusche.enno.mp3 --tempo 1.2 --woerter w.json` (kürzere Pause im Satz als im Baukasten), dann `python3 geraeusche_ton.py`.
3. `ablegen`, `stand/geraeusche/ton/geraeusche.py` löschen, `render_folge.sh geraeusche fertig de`.
