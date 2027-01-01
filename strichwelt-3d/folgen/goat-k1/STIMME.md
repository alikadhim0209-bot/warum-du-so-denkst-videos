# Trading.Goat K1: so kommt die Stimme hinein

Stand 1.1.2027: Alle neun Filme sind im Bild fertig, geprüft und stumm verlinkt (`zentrale/tausch/produktion-k1.md`).
Die Sprecherspur ist überall Stille. Nur ElevenLabs, bezahltes Konto, keine andere Stimme, kein Gratis-Guthaben.

Je Film (KURZ), im Ordner `strichwelt-3d/folgen`:
1. `stand/KURZ` nach `arbeit/KURZ` holen, falls der Arbeitsordner fehlt (siehe `werkzeug/`).
2. Sprechertext: `goat-k1/KURZ.text.json`, mit ElevenLabs sprechen lassen.
3. `bash werkzeug/neue_folge.sh KURZ enno AUFNAHME.mp3 SEKUNDEN` (Länge aus der Tabelle)
4. `bash werkzeug/neue_folge.sh KURZ ton`, danach `ablegen`
5. Messen und anhören, dann `bash werkzeug/render_folge.sh KURZ fertig de`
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

Offen: Den Ton hat noch niemand angehört, nur gemessen.
