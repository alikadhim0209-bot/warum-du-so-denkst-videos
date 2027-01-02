# Nach der echten Stimme: was je Film zu tun ist (Stand 2.1.)

Alle Filme hier sind im Bild fertig und geprüft. Es fehlt nur die echte Stimme (Enno). Nichts mehr am Bild ändern, nur Schritt 5 für die Kamera.

## Ablauf für jeden Film
1. `bash werkzeug/neue_folge.sh KURZ` und `bash werkzeug/neue_folge.sh KURZ enno AUFNAHME.mp3` (fehlt whisper: `WOERTER=zeiten.json` davor).
2. `ton/zusatz/` füllen: Dateinamen stehen im `KAMERAPLAN.md` des Films (nur mischen, nie in dieses Repo legen).
3. Extra-Schritt aus der Tabelle, dann der Ton des Films (das Skript, nicht `neue_folge.sh KURZ ton`).
4. Bogen alle 2 s ansehen: Sitzen Haken, Griffe und Schluss noch auf den Wörtern? Lautheit um −14 LUFS, Spitze höchstens −1 dBTP.
5. Kamera (Regel 31) auf die echten Zeiten legen: `python3 werkzeug/kamera12.py KURZ`, es darf kein `PRUEFEN` dastehen. Dann `python3 werkzeug/kamera12.py KURZ bogen AUS` und je Einstellung das erste und letzte Bild ansehen. Lange Filme beide Male mit `QUER=1` davor.
6. `neue_folge.sh KURZ ablegen`, dann `render_folge.sh KURZ fertig de`. Der Ordner `arbeit/KURZ` danach weg.
7. Fertigen Film und Titelbild nach `fertige-videos/ali-clips` erst, wenn die Videozentrale das Zeichen gibt.

## Kurze Filme (hoch)
| KURZ | Extra vor dem Ton (in `src`) | Ton | Darauf achten |
|---|---|---|---|
| ziegen | – | `ton/ziegen_ton.py` | |
| kugeln | – | `ton/kugeln_ton.py` | drei Geräusche in den Ordner `kugeln_sounds` |
| schlauch | – | `src/schlauch_ton.py` | |
| koffer | `koffer_untertitel.py` | `ton/koffer_ton.py` | drei Stellen mit anderer Stimme: Ruf bei 17 s, Telefon bei 56 s, Flüstern bei 61 s |
| hydrant | – | `ton/hydrant_ton.py` | |
| pappe | – | `ton/pappe_ton.py` | Pause nach Satz 5 behalten |
| moewe | `moewe_untertitel.py` | `ton/moewe_ton.py` | |
| strafzettel | `strafzettel_untertitel.py` | `ton/strafzettel_ton.py` | Pausen: 0,75 s nach Satz 6, 2,3 s nach Satz 7 |
| schlagloch | `schlagloch_untertitel.py` | `ton/schlagloch_ton.py` | |
| suchtrupp | `suchtrupp_untertitel.py` | `ton/suchtrupp_ton.py` | |
| biber | – | `ton/biber_ton.py` | Ordner in Bild 1 kippt auf festen Sekunden |
| schild | `schild_untertitel.py` | `ton/schild_ton.py` | |
| gartenstuhl | `gartenstuhl_untertitel.py` | `ton/gartenstuhl_ton.py` | |
| bushund | – | `ton/bushund_ton.py` | |
| liveshow | – | `ton/liveshow_ton.py` | vorher `LIVESHOW_SOUNDS` auf den Geräusche-Ordner setzen |

## Lange Filme (quer, mit Kapiteln und Vorschaubild)
| KURZ | Ton | Darauf achten |
|---|---|---|
| gartenland (4:48) | neue `zeit.json` nach `src`, dann `ton/gartenland_ton.py` | Schnitte bei 211, 240, 249 und 277 bis 280 s ansehen, Kapitelzeiten neu |
| marathon (4:47) | `neue_folge.sh marathon enno AUFNAHME.mp3 290`, `ton/marathon_ton.py` | Kapitelzeiten neu |

Vorschaubilder: Befehle in `stand/KURZ/TEXTE.md` oder `KAMERAPLAN.md`, fertiger Schritt mit `ton/KURZ_titel.py`.

## Titelbilder (hoch)
Schon fertig als `stand/KURZ/titelbild.jpg`: ziegen, schlauch, koffer, hydrant, pappe, geraeusche. Alle anderen mit einem Befehl: `bash werkzeug/titelbild.sh KURZ ZIEL.jpg` (1080 x 1920, deutsche Schilder, Schrift ist drin). `bild.py` nur zum Ansehen, es schreibt die Sekunde ins Bild.

## Neue Geräusche vom 2.1.
Kein Ersatz mehr nötig: Die 30 neuen Aufnahmen und fünf vom 1.1. sind in die Tonskripte von hydrant, pappe, moewe, strafzettel, schlagloch, suchtrupp, biber, schild, gartenstuhl, bushund und marathon eingebaut. Namen stehen je Film im `KAMERAPLAN.md`. Probemischung mit Platzhalter-Stimme: alle um −14 LUFS, Spitze höchstens −1 dBTP.
- Die Klänge wurden nur gemessen, nicht angehört. Beim ersten fertigen Mix jedes Films gezielt auf die neuen Stellen achten.
- Nicht benutzt: alltag-hund_schuettelt_sich (im Film bushund schüttelt sich kein Hund).
- Die alten `stand/KURZ/*.mix.m4a` und `src/KURZ.ton.json` enthalten noch den Ersatz. Tonskript und danach `ablegen` schreiben beides neu.
