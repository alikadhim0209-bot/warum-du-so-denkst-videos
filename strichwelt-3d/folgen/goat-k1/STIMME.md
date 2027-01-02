# Trading.Goat K1: so kommt die Stimme hinein

Stand 1.1.2027: Die neun Filme der ersten Runde sind im Bild fertig, geprüft und stumm verlinkt (`zentrale/tausch/produktion-k1.md`).
Die Sprecherspur ist überall Stille. Nur ElevenLabs, bezahltes Konto, keine andere Stimme, kein Gratis-Guthaben.

Je Film (KURZ), im Ordner `strichwelt-3d/folgen`:
1. `stand/KURZ` nach `arbeit/KURZ` holen, falls der Arbeitsordner fehlt (siehe `werkzeug/`).
2. Sprechertext: `goat-k1/KURZ.text.json`, mit ElevenLabs sprechen lassen.
3. `bash werkzeug/neue_folge.sh KURZ enno AUFNAHME.mp3 SEKUNDEN` (Länge aus der Tabelle)
4. `bash werkzeug/neue_folge.sh KURZ ton`, danach `ablegen`
5. `python3 werkzeug/kamera31.py KURZ --liste` (Kamera nie still, nur die 12 Bewegungen), messen und anhören, dann `bash werkzeug/render_folge.sh KURZ fertig de`
6. Titelbild nach TEXT.md, Endfassung nach `fertige-videos/trading-goat/`

| KURZ | Länge s | Nach der Stimme besonders prüfen |
|---|---|---|
| streichpreis | 76 | Ladenton und Raumton haben feste Zeiten |
| pfandflasche | 66 | nach Schritt 3 zuerst `python3 pfandflasche_ton.py` in `arbeit/pfandflasche/ton` |
| bueroklammer | 70 | |
| qrfalle | 67 | |
| popcorn | 72 | |
| kaesebank | 66 | |
| zweitausend | 73 | Blickdrehungen bleiben ruhig genug |
| muenzmeilen | 71 | Lautstärke der Geräusche |
| klopapier | 73 | Musik und Raumton haben feste Länge |

Zweite Runde (die betonte Fassung mit den Klammern steht im Feld `enno` in `stand/KURZ/src/KURZ.text.json`):

| KURZ | Länge s | Nach der Stimme besonders prüfen |
|---|---|---|
| kampfjet | 80 | Gesamtlautstärke ist mit -33 LUFS leiser als bei den anderen |
| kleingedruckt | 84 | nach Schritt 3 zuerst `python3 kleingedruckt_ton.py` in `arbeit/kleingedruckt/ton` |
| pfaendung | 78 | ebenso mit `pfaendung_ton.py` |
| zwoelfdollar | 86 | ebenso mit `zwoelfdollar_ton.py` |
| staubsauger | 305 | ebenso mit `staubsauger_ton.py`; quer, lang, 1920x1080 |

Dritte Runde (betonte Fassung wieder im Feld `enno` in `stand/KURZ/src/KURZ.text.json`):

| KURZ | Länge s | Nach der Stimme besonders prüfen |
|---|---|---|
| leber | 82 | Hochzählen auf 208.000 passt zum Wort |
| orden | 88 | nach Schritt 3 zuerst `python3 orden_ton.py` in `arbeit/orden/ton` |
| kuechenbild | 97 | ebenso mit `kuechenbild_ton.py` |
| suppe | 84 | die 2 Sekunden Stille nach „kauen“ erhalten |
| bierdeckel | 286 | quer, lang, 1920x1080; leiser als die anderen (-31 LUFS) |

Offen: Den Ton hat noch niemand angehört, nur gemessen.
