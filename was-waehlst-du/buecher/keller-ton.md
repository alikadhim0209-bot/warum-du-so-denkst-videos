# Ton für „Zwei Gefesselte im Keller“

> **02.01.2027:** Eine Vorschau mit Gratis-Stimmen und Geräuschen gibt es jetzt. Was wirklich gemischt ist, steht in `horror-figuren/film/ton-keller.py`, der Weg in `keller-ablauf.md`. Zeiten, Stimmen und Stand unten sind die Planung vom 31.12.

Kanal Horror Stories (8356396). Stand 31.12.2026: Das Bild ist vom Boss-Chat freigegeben, **es gibt noch keinen Ton**. Aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs, keine andere Stimme, auch nicht zur Probe.

## Was noch fehlt, der Reihe nach
1. **Zeichen vom Boss-Chat** für die Stimmen.
2. **Vier Stimmen aussuchen** (unten), Kennungen hier eintragen.
3. **27 Sätze aufnehmen**, jeden als eigene Datei: `mann0.mp3`, `frau0.mp3` … (Namen in der Tabelle).
4. **Echte Wortzeiten speichern**, siehe „So kommen die Längen in den Film“.
5. **Feste Zeiten durchgehen** (unten), kleine Vorschau ansehen.
6. **Geräusche und Musik** mischen, mit `horror-figuren/film/schreckton.py` prüfen.
7. **Groß rechnen** (1080 × 1920), dann die Abnahme nach `FEHLERLISTE.md`.
8. **Titel, Beschreibung, Hashtags**, dann in die Liste „Nicht geplant“. Einplanen nur mit Alis Ja.

## Stimmen (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen | Kennung |
|---|---|---|---|---|---|
| DU | 28 | jung, klar, bodenständig, kann gut flüstern | 8 | 383 | offen |
| FRAU | 39 | weich, warm, etwas tiefer als DU, wirkt lieb | 7 | 240 | offen |
| MANN | 46 | rau, heiser, laut | 9 | 261 | offen |
| FREMDER | 43 | sanft, freundlich, ohne Wärme | 3 | 114 | offen |

Zusammen **998 Zeichen** ohne Regie-Wörter, **1441** mit Regie-Wörtern. Das ist ein Durchgang. Jede Wiederholung kostet noch einmal.

## Sätze mit Regie-Wörtern
Das Wort in Klammern steht vor dem Satz und wird nicht gesprochen. Ob das gewählte Modell es versteht, zuerst an einem kurzen Satz prüfen.

| Datei | Bild | Zeit geplant | Länge geplant | Rolle | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|---|
| `mann0` | E1 | 0:00,4 | 1,5 s | MANN | [shouting, hoarse] Hilfe! Hier unten! | heiser, ruft nach oben, „Hilfe!“ lang und laut, dann Luft holen |
| `mann1` | E2 | 0:02,0 | 1,8 s | MANN | [desperate, urgent] Die hat mich entführt! | drängend, schnell |
| `frau0` | E2 | 0:03,4 | 2,3 s | FRAU | [panicked] Nein! Er war’s! Bind mich los! | fällt ihm ins Wort, „Bind mich los!“ flehend |
| `du0` | E3 | 0:06,8 | 5,6 s | DU | [shocked, quiet] Das Haus steht seit vier Monaten leer. Ich soll hier nur das Wasser abstellen. | leise, erschrocken, stockt vor dem zweiten Satz |
| `frau1` | E4 | 0:13,4 | 4,5 s | FRAU | [crying] Bitte! Ich sitze seit gestern hier. Ich kann kaum noch stehen. | weint, schwach, nach „Bitte!“ ein Schluchzer |
| `mann2` | E5 | 0:19,3 | 2,9 s | MANN | [disbelief, angry] Seit gestern? Die war vorhin noch oben! | fassungslos, zweiter Satz lauter |
| `du1` | E6 | 0:23,9 | 3,0 s | DU | [suspicious] Und warum seid ihr dann beide gefesselt? | misstrauisch, langsam |
| `frau2` | E7 | 0:27,6 | 4,2 s | FRAU | [fast, pleading] Er hat sich selbst gefesselt! Als er dein Auto gehört hat. | schnell, flehend |
| `mann3` | E8 | 0:32,1 | 2,4 s | MANN | [shouting] Lüge! Das war sie! Eben gerade! | laut, drei kurze Schläge |
| `du2` | E9 | 0:35,9 | 2,4 s | DU | [determined] Kein Netz. Ich hole oben Hilfe. | entschlossen, erster Satz genervt |
| `du3` | E11 | 0:43,7 | 2,1 s | DU | [whispers] Ich hab doch abgeschlossen. | geflüstert, begreift es erst beim Sprechen |
| `fremder0` | E12 | 0:47,9 | 2,4 s | FREMDER | [friendly, calm] Wem gehört das Auto da draußen? | freundlich, ruhig, von oben. Dumpf wird es erst in der Mischung |
| `mann4` | E13 | 0:51,3 | 1,4 s | MANN | [whispers, scared] Das ist ihr Mann. | geflüstert, nackte Angst |
| `frau3` | E14 | 0:53,0 | 2,0 s | FRAU | [whispers] Nein. Das ist sein Bruder. | geflüstert, eine Spur zu schnell, wenig echte Angst |
| `mann5` | E15 | 0:55,8 | 4,3 s | MANN | [whispers, urgent] Die Kohlenluke! Allein kommst du nicht hoch. Ich hebe dich. | leise, drängend, Hoffnung |
| `frau4` | E16 | 1:01,0 | 3,3 s | FRAU | [hisses] Woher weiß er das? Weil das sein Keller ist! | gezischt, scharf |
| `mann6` | E17 | 1:04,5 | 2,6 s | MANN | [through clenched teeth] Weil ich seit gestern draufstarre! | gepresst, verzweifelt |
| `du4` | E18 | 1:09,4 | 2,1 s | DU | [startled, whispers] Was hast du da in der Hand? | erschrocken, Luft anhalten davor |
| `mann7` | E19 | 1:12,2 | 2,1 s | MANN | [quiet, caught] Eine Scherbe. Für das Seil. | leise, ertappt |
| `frau5` | E19 | 1:14,2 | 0,9 s | FRAU | [whisper-shouting] Für mich! | geflüsterter Schrei, fällt ihm ins Wort |
| `fremder1` | E21 | 1:19,4 | 3,4 s | FREMDER | [amused, friendly] Drei Schatten? Da unten sollten nur zwei sein. | fast vergnügt, nach „Schatten?“ eine Pause |
| `du5` | E22 | 1:24,0 | 2,2 s | DU | [whispers] Einer von euch gehört zu ihm. | geflüstert, langsam |
| `mann8` | E23 | 1:26,7 | 1,2 s | MANN | [whispers, begging] Bind mich los! | flehend |
| `frau6` | E23 | 1:27,8 | 1,0 s | FRAU | [whispers, begging] Nein, mich! | flehend, sofort danach |
| `du6` | E24 | 1:29,1 | 4,2 s | DU | [whispers, fast] Sie ist zu schwach für die Luke. Und er hat eine Scherbe. | hastig, zwei Gedanken |
| `du7` | E25 | 1:33,8 | 6,7 s | DU | [whispers, urgent] Für beide reicht die Zeit nicht. A, die Frau losbinden? Oder B, den Mann? Schreib es, schnell! | drängend. „A“ und „B“ klar und einzeln, vor „Oder“ kurz Luft |
| `fremder2` | E29 | 1:47,7 | 2,8 s | FREMDER | [whispers, friendly] Na? Für wen hast du dich entschieden? | ganz nah am Ohr, freundlich, langsam. Nach „Na?“ eine Pause |

Zwei Stellen überlappen mit Absicht: `frau0` fällt `mann1` ins Wort (0,45 s), `frau5` fällt `mann7` ins Wort (0,1 s), `frau6` folgt sofort auf `mann8` (0,15 s).

## So kommen die Längen in den Film
1. Zu jeder Aufnahme die Wortzeiten holen und als `was-waehlst-du/buecher/keller-zeiten.json` speichern. Aufbau wie `keller-zeiten-beispiel.json`: je Satz die Länge der Tondatei und jedes Wort mit Anfang und Ende, in Sekunden ab Beginn der Tondatei.
2. `python3 was-waehlst-du/buecher/keller_plan.py` (Buch) und `… --json <ordner>/plan.json` (Film). Die Datei wird von selbst gefunden. Schnitte, Untertitel und Mund richten sich danach. Zum Probieren geht auch `--zeiten <andere Datei>`.
3. Passt ein Wort nicht zum Buch, fehlt eins oder überlappen Zeiten, bricht das Programm ab und nennt Satz und Wort. Sätze ohne Eintrag bleiben geschätzt, es sagt, welche.
4. Regie-Wörter wie `[whispers]` gehören nicht in die Datei.

**Getestet am 31.12. mit erfundenen Zeiten, ohne Stimme:** 27 Sätze, mal schneller, mal langsamer (Film dann 2:05 statt 1:51). Alle Wörter liegen auf der vorgegebenen Zeit, kein Satz läuft über einen Schnitt, jeder Mund bewegt sich bei jedem Wort und ist nach dem Satz zu. Von jedem Satz ein Bild angesehen: Untertitel und Figur stimmen. Eine Datei mit Fehlern wurde abgelehnt. **Nicht getestet:** echte Aufnahmen und die Bewegungen am Stück.

## Feste Zeiten im Bild
Diese Bewegungen hängen am Anfang der Einstellung, nicht am Wort. Wird ein Satz deutlich länger oder kürzer (mehr als etwa 0,3 s), hier nachsehen (`horror-figuren/web/film-keller.js`, Zeile mit der Nummer):

| Bild | Fest ab Beginn der Einstellung | Worauf achten |
|---|---|---|
| E3 | Schalter 0,42 s, Lampe aus 1,95 s | die Kamera zu DU geht schon mit der Länge mit |
| E4 | senkt den Kopf 2,2–2,6 s | nach „Bitte!“ |
| E5 | zerrt 0,15–0,85 s, sackt 3,5 s | nicht mitten im Wort |
| E8 | drei Rucke 0,12 / 0,62 / 1,10 s | je einer auf „Lüge!“, „Das war sie!“, „Eben gerade!“ |
| E10 | Schnitt nah 1,25 s, Schlüssel 1,9–2,5 s | Schlüsselgeräusch genau darauf |
| E11 | Fuß zurück 0,45–0,85 s, DU weicht 0,95–1,95 s | Tür oben bei 0,2 s |
| E12 | Kanister abgestellt 2,95 s | Geräusch darauf |
| E15 | Hände am Rand 1,55 s, sinkt 4,1–4,7 s | „Allein kommst du nicht hoch.“ passt in die Mitte |
| E18 | Hand kommt 0,4–1,4 s, zuckt 1,95 s, weg 3,0 s | Satz beginnt erst nach dem Zucken |
| E19 | DU steht auf 0,1–1,0 s, weicht 1,0–2,4 s | – |
| E20 | Tritte alle 0,74 s | Stufen darauf legen |
| E24 | Fremder eine Stufe tiefer 2,6–3,2 s | Knarren darauf |
| E27 | Lampe hoch 0,4–1,15 s | fast still |
| E28 | Licht an 0,05 s | Schlag genau auf dieses Bild |

Am Wort hängen schon: E1 (Schnitt auf „Hier unten!“), E2 (Licht springt auf „Nein!“), E9 (Handy weg nach „Kein Netz.“), E23 (Schwenk auf „Nein, mich!“), E6, E7, E16, E19 (Gesichter), E21 (Ducken), E22, E24, E25 (Nahaufnahmen bei A und B), E29 (Lächeln verschwindet).

## Geräusche
„Sammlung“ = `zentrale/sounds/<Datei>.mp3` im privaten Repo. „Horror“ = `klaenge/<Datei>.ogg` im selben privaten Repo, Branch `claude/affectionate-gates-2uiy6z`. Alle Dateinamen unten habe ich mit den beiden Listen verglichen, sie sind da. **Klangdateien nie in dieses öffentliche Repo legen.**

Alles ist nur nach dem Namen ausgesucht. **Noch nichts angehört.**

| Bild | Zeit | Datei | Woher | Wozu |
|---|---|---|---|---|
| E1 | 0:00,0 | `raum-kohlenkammer` | Sammlung | Raumton, ganz leise, läuft unter allen Kellerbildern (12 s, weich überblenden) |
| E1 | 0:00,0 | `alltag-seil_spannt` | Sammlung | er zerrt |
| E1 | 0:01,1 | `alltag-holzstufe_knarrt_1` | Sammlung | Tritt |
| E1 | 0:01,6 | `alltag-holzstufe_knarrt_2` | Sammlung | Tritt |
| E2 | 0:02,1 | `alltag-stuhl_knarrt` | Sammlung | sein Stuhl ruckt |
| E2 | 0:03,2 | `alltag-seil_spannt` | Sammlung | Seil spannt, kurz |
| E3 | 0:06,7 | `lichtschalter_2` | Horror | Schalter, die Birne flackert zweimal |
| E3 | 0:08,2 | `alltag-taste_klick` | Sammlung | Lampe aus |
| E3 | 0:08,5 | `alltag-stoff_jacke` | Sammlung | Lampe in die Tasche |
| E3 | 0:10,3 | `wassertropfen_1` | Horror | ein Tropfen |
| E4 | 0:15,0 | `frau_schluchzt` | Horror | leise, zwischen ihren Sätzen |
| E5 | 0:18,8 | `alltag-seil_spannt` | Sammlung | er zerrt, sackt zurück |
| E5 | 0:19,2 | `alltag-tasse_ab` | Sammlung | Becher klirrt, leise |
| E6 | 0:23,2 | `alltag-schritte_stein` | Sammlung | zwei Schritte |
| E8 | 0:32,2 | `alltag-stuhl_knarrt_2` | Sammlung | Stuhl kippt |
| E8 | 0:32,6 | `stuhl_1` | Horror | schlägt auf Stein, dazu bei 1,0 und 1,6 (stuhl_2, stuhl_3) |
| E9 | 0:37,0 | `alltag-stoff_jacke_2` | Sammlung | Handy in die Tasche |
| E9 | 0:37,8 | `schritt_stein_1` | Horror | erster Schritt, dann schritt_stein_2 und _3 |
| E10 | 0:39,2 | `wind` | Horror | kurz, nur in diesem Bild |
| E10 | 0:39,2 | `effekt-motor_aus` | Sammlung | zweites Auto geht aus |
| E10 | 0:41,1 | `schluessel_dreht` | Horror | **1. Schreck, klein:** Schlüssel im Schloss, trocken und nah |
| E11 | 0:42,4 | `tuer_knarrt` | Horror | Haustür oben, dumpf gefiltert |
| E11 | 0:42,8 | `mensch-herzrasen_handy` | Sammlung | ab hier leise bis E26, langsam lauter |
| E11 | 0:43,2 | `spannung_teppich_1` | Horror | Spannung beginnt |
| E12 | 0:46,5 | `schritt_holz_1` | Horror | Schritte oben, dumpf: schritt_holz_1 bis _4 auf seine Tritte |
| E12 | 0:47,0 | `alltag-sand_schieben` | Sammlung | Putz rieselt, leise |
| E12 | 0:49,3 | `alltag-eimer_abstellen` | Sammlung | **Kanister** auf Dielen, dumpf |
| E14 | 0:54,4 | `wassertropfen_2` | Horror | ein Tropfen |
| E15 | 0:55,4 | `alltag-schritte_stein_2` | Sammlung | DU läuft |
| E15 | 0:56,9 | `alltag-stoff_jacke_3` | Sammlung | reckt sich, Hände auf Stein |
| E16 | 1:01,1 | `alltag-stuhl_knarrt` | Sammlung | sie beugt sich vor |
| E17 | 1:04,5 | `diele_knarrt` | Horror | oben, dumpf |
| E17 | 1:05,0 | `schritt_stein_2` | Horror | DU geht um den Stuhl |
| E18 | 1:07,6 | `kratzen_1` | Horror | Scherbe schabt am Seil bis 1,9 s, dann plötzlich weg |
| E18 | 1:09,4 | `mensch-einatmen_schreck_frau` | Sammlung | DU zuckt zurück |
| E20 | 1:15,2 | `geigen_steigen_1` | Horror | steigt bis „Drei Schatten?“ |
| E20 | 1:15,3 | `alltag-holzstufe_knarrt_1` | Sammlung | fünf Tritte im Abstand von 0,74 s, jede Stufe anders (_1, _2, _3, diele_knarrt) |
| E21 | 1:19,4 | – | – | **2. Schreck:** Schritte halten an, Musik reißt ab, 0,5 s fast still vor „Drei Schatten?“ |
| E21 | 1:21,5 | `erschrecken_1` | Horror | DU duckt sich, sehr leise |
| E22 | 1:24,2 | `alltag-stoff_jacke` | Sammlung | Lampe aus der Tasche |
| E23 | 1:26,6 | `alltag-seil_spannt` | Sammlung | beide beugen sich vor |
| E24 | 1:31,6 | `alltag-holzstufe_knarrt_3` | Sammlung | eine Stufe tiefer |
| E25 | 1:33,5 | `geigen_steigen_2` | Horror | steigt über die ganze Wahl |
| E25 | 1:38,8 | `alltag-holzstufe_knarrt_2` | Sammlung | noch eine Stufe, leise |
| E26 | 1:42,3 | `kratzen_1` | Horror | Finger auf Putz, sehr leise, kurz |
| E26 | 1:43,4 | `lichtschalter_4` | Horror | Klick. **Alles bricht ab**, auch Herz und Raum |
| E27 | 1:44,1 | `atem_frau` | Horror | nur ihr Atem |
| E27 | 1:45,0 | `alltag-holzstufe_knarrt_1` | Sammlung | eine Stufe, sehr nah |
| E28 | 1:45,8 | `alltag-taste_klick` | Sammlung | Lampe an, direkt vor dem Schlag |
| E28 | 1:45,8 | `schreck_schlag_1` | Horror | **3. und stärkster Schreck**, alle vier zusammen |
| E28 | 1:45,8 | `schrei_verzerrt_1` | Horror | dazu |
| E28 | 1:45,8 | `geigen_reissen_1` | Horror | dazu |
| E28 | 1:45,8 | `knochen_brechen_1` | Horror | dazu |
| E29 | 1:47,4 | `drone_dunkel` | Horror | sehr leise unter seinem Satz |
| E29 | 1:50,3 | `alltag-stuhl_knarrt_2` | Sammlung | im Dunkeln knarrt ein Stuhl |
| E29 | 1:50,8 | `alltag-ablegen_weich` | Sammlung | ein Seil fällt auf Stein, letzter Ton |

**Vielleicht neu machen** (erst mit Erlaubnis): Klick der Taschenlampe, Scherbe am Seil, Seil fällt auf Stein.

## Regeln für die Mischung
- Stimmen vorn, Musik und Raum in den Sätzen mindestens 18 dB leiser, in Pausen mindestens 14 dB leiser.
- Herzrasen nur `herzrasen_handy`, ab E11, unter den Stimmen leise.
- FREMDER in E12 dumpf (von oben), in E21 nah hinter der Wand, in E29 trocken und ganz nah.
- Vor E28 1,8 s fast still. E28 ist der lauteste Moment, mindestens vier Geräusche zusammen.
- Prüfen: `python3 horror-figuren/film/schreckton.py pruefe <video> 41.1 79.4 105.8` (Zeiten nach der Aufnahme anpassen).
- Kein schwarzes Ende, der letzte Ton ist das Seil auf Stein.
