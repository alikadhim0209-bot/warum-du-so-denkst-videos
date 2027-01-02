# Ton für „Waschanlage: Der Handabdruck geht nicht ab. Er ist innen.“

Kanal Horror Stories (8356396). Stand 02.01.2027: **Es gibt eine Vorschau mit Gratis-Stimmen** (nicht zum Veröffentlichen), siehe `waschanlage-ablauf.md`. Die geplanten Zeiten und Längen in den Tabellen unten sind von davor; es gelten die gemessenen in `waschanlage-zeiten.json` und `waschanlage.md`. Endgültig aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs.

## Stimmen (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen |
|---|---|---|---|---|
| DU | 52, Frau | dunkel, klar, trocken, kippt langsam | 14 | 566 |
| ANLAGE | etwa 40, Mann | freundlich, glatt, immer gleich, vom Band | 4 | 143 |
| NAVI | etwa 30, Frau | höflich, ohne Gefühl | 1 | 13 |

**Ein Durchgang: 722 Zeichen** ohne Regie-Wörter, **1238** mit. Jede Wiederholung kostet noch einmal. Die vier Sätze der ANLAGE am Stück aufnehmen, dann klingen sie gleich.

## Sätze mit Regie-Wörtern
| Datei | Bild | Zeit geplant | Länge geplant | Rolle | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|---|
| `du0` | E1 | 0:00,1 | 1.8 s | DU | [whispers, annoyed, uneasy] Die Hand geht nicht ab. | ärgerlich, noch keine Angst, „nicht“ wird fester |
| `du1` | E2 | 0:01,9 | 1.2 s | DU | [toneless, realizing] Die ist innen. | jedes Wort einzeln, „innen“ fast ohne Ton. Muss bis 0:03,0 zu Ende sein |
| `anlage0` | E3 | 0:05,7 | 3.9 s | ANLAGE | [friendly, smooth pre-recorded announcement] Bandstopp. Bitte nehmen Sie die Hand aus dem Fenster. | freundlich wie immer, kurze Pause nach „Bandstopp.“ |
| `du2` | E4 | 0:10,2 | 2.6 s | DU | [barely audible, slow] Meine Hände sind hier. Alle beide. | sieht auf ihre Hände, „Alle beide“ noch leiser |
| `du3` | E6 | 0:17,6 | 4.2 s | DU | [breathless, hurried] Das Auto hab ich erst seit heute. Die Karte lag noch drin. | sucht eine Erklärung, redet zu schnell |
| `du4` | E6 | 0:22,1 | 2.1 s | DU | [quieter, sinking] Und nachts ist hier keiner. | fällt nach unten ab |
| `anlage1` | E7 | 0:25,0 | 2.9 s | ANLAGE | [friendly, smooth pre-recorded announcement] Ich prüfe alle Stationen. Eins: Schaum. | „Eins:“ hebt an, „Schaum.“ freundlich |
| `du5` | E8 | 0:29,9 | 2.2 s | DU | [defiant, shaky] Dann wisch ich dich eben weg. | trotzig, Atem zittert |
| `du6` | E9 | 0:34,9 | 2.0 s | DU | [whispers, startled] Sie kommt mit meinem Atem! | erschrickt, betont „Atem“ |
| `anlage2` | E11 | 0:42,9 | 1.1 s | ANLAGE | [friendly, smooth pre-recorded announcement] Zwei: Wasser. | genau wie „Eins: Schaum.“ |
| `du7` | E11 | 0:44,5 | 3.7 s | DU | [whispers, halting] Da hinten sitzt keiner. Und die Kurbel dreht sich! | erst erleichtert, vor „Und die Kurbel“ stockt sie |
| `du8` | E12 | 0:48,9 | 3.4 s | DU | [determined, fast] Es kommt mit dem Wasser! Heizung, volle Kraft! | begreift, dann Befehl an sich selbst. „volle Kraft“ stark |
| `du9` | E13 | 0:54,7 | 2.0 s | DU | [hopeful, almost laughing] Es trocknet. Es hört auf! | zwei kleine Sätze, der zweite glaubt es fast |
| `du10` | E14 | 0:58,9 | 3.0 s | DU | [loud, desperate] Nein! Die Lüftung saugt das Wasser rein! | „Nein!“ ist der lauteste Laut im Film, dann überschlägt sie sich |
| `du11` | E17 | 1:08,8 | 3.5 s | DU | [whispers, thinking] Alle Hände sind an den Türen. Will es nur raus? | erst zählen, dann eine echte Frage |
| `anlage3` | E18 | 1:13,4 | 2.9 s | ANLAGE | [friendly, smooth pre-recorded announcement] Gleich drei: Bürsten. Danach Heißluft. | unverändert freundlich, das macht es schlimm |
| `du12` | E18 | 1:16,4 | 2.2 s | DU | [whispers, quick] Heißluft! Da trocknet es aus. | ein Plan entsteht |
| `du13` | E19 | 1:19,1 | 8.4 s | DU | [whispers, urgent, building] Mach ich A: raus, bevor die Bürsten kommen? Oder B: Türen zu, umdrehen und das Fenster zukurbeln? Schreib es, schnell! | drängend. „A“ und „B“ klar und einzeln, „Schreib es, schnell!“ direkt zum Zuschauer |
| `navi0` | E20 | 1:28,1 | 1.1 s | NAVI | [calm, polite navigation voice] Bitte wenden. | höflich, ohne jedes Gefühl |

## So kommen die echten Längen in den Film
1. Wortzeiten als `waschanlage-zeiten.json` neben das Buch legen (Aufbau wie `gondel-zeiten-beispiel.json`).
2. `python3 was-waehlst-du/buecher/waschanlage_plan.py` und `… --json <ordner>/plan.json`.
3. Danach alle Einstellungen neu rechnen. Alles drei macht `horror-figuren/film/waschanlage-fertig.sh` in einem Zug.

**Getestet am 31.12. mit erfundenen Zeiten, ohne Stimme:** 8 % schneller, 10 % langsamer und gemischt. Alle Wörter liegen genau auf der vorgegebenen Zeit, kein Satz läuft aus seiner Einstellung, keine Lücken. Eine Datei mit falschem Wort und falscher Zeit wurde abgelehnt. **Achtung:** Spricht sie 10 % langsamer, endet „innen“ erst bei 3,4 s statt 3,0 s. Die ersten zwei Sätze müssen zügig sein. **Nicht getestet:** echte Aufnahmen und die Bewegungen mit neuen Längen.

Fest ab Beginn der Einstellung laufen fast alle Bewegungen. Am Wort hängen die Untertitel, die Umschnitte innerhalb einer Einstellung (`schnitte` im Planprogramm) und in E19 die Bilder zu „A“, „B“ und „Schreib“. Werden Sätze in E9, E12, E14 oder E18 deutlich länger, die Bewegung dort nachsehen.

## Geräusche
„Sammlung“ = `zentrale/sounds` im privaten Repo, „Horror“ = `klaenge` dort. Nur nach Namen ausgesucht, **noch nichts angehört**. Was wirklich im Film liegt, steht in `horror-figuren/film/ton-waschanlage.py`, der Ersatz für alles mit „(neu)“ in `waschanlage-ablauf.md`. Klangdateien nie in dieses öffentliche Repo legen. „(neu)“ steht in der Liste der fehlenden Geräusche im Buch.

| Bild | Zeit | Datei | Woher | Wozu |
|---|---|---|---|---|
| E1 | 0:00,0 | Raumklang (neu) | – | Tropfen und Brummen im Auto, leise durch den ganzen Film |
| E1 | 0:00,0 | Bürsten von innen (neu) | – | von Sekunde 0 an. Bei 0,8 bis 1,1 s wischt eine Bürste ganz über die Scheibe, dort lauter |
| E2 | 0:02,3 | `effekt-squeak` | Sammlung | Fingerkuppe zieht auf nassem Glas bis 1,35 s. Sonst nichts |
| E3 | 0:04,6 | `aufzug_ruck_1` | Horror | **1. Schreck:** Band kracht, das Auto nickt bei 0,3 s |
| E3 | 0:05,4 | `alltag-hebelschalter` | Sammlung | Tafel springt an |
| E4 | 0:10,4 | `mensch-herzschlag_handy` | Sammlung | ab hier leise bis E9 |
| E5 | 0:13,2 | Nasse Hand (neu) | – | Finger tasten, bei 1,6 bis 2,4 s ziehen sie sich zurück, dazu `alltag-stoff_auswringen` |
| E6 | 0:15,9 | `alltag-papier_schieben` | Sammlung | Karte |
| E6 | 0:19,8 | Nasse Hand (neu) | – | ganz leise, die Finger kommen hinter ihr wieder |
| E7 | 0:24,5 | `alltag-hebelschalter` | Sammlung | Eins leuchtet |
| E7 | 0:25,5 | Schaum aufs Dach (neu) | – | fällt bis etwa 4 s, dazu `alltag-schaum` |
| E8 | 0:30,3 | `alltag-glas_wischen` | Sammlung | sechs Züge bis 2,6 s |
| E9 | 0:33,3 | `atem_frau` | Horror | sie atmet aus, die Scheibe beschlägt |
| E9 | 0:33,8 | Nasse Hand (neu) | – | drei Hände: 0,95 / 2,05 / 3,0 s. Feld 1 bekommt das X bei 2,05 s |
| E10 | 0:37,7 | `alltag-stoff_auswringen` | Sammlung | rückwärts und langsam: der Stoff saugt sich voll |
| E10 | 0:37,8 | `drone_dunkel` | Horror | tiefer Ton beginnt |
| E11 | 0:41,6 | `effekt-wasserstrahl` | Sammlung | **2. Schreck:** Hochdruck trifft Blech |
| E11 | 0:42,9 | `alltag-fensterkurbel` | Sammlung | ruckweise alle 0,62 s ein Viertel |
| E12 | 0:49,1 | `alltag-messbrett_klack` | Sammlung | Regler bis zum Anschlag, 0,55 bis 1,15 s |
| E12 | 0:49,7 | `raum-tischventilator` | Sammlung | Gebläse fährt hoch, läuft bis E14 |
| E13 | 0:53,4 | `alltag-stoff_wolle` | Sammlung | Himmel zieht sich glatt, Herz wird langsamer |
| E14 | 0:57,2 | `effekt-mond_sog` | Sammlung | Gitter saugt den Schaum an |
| E14 | 0:58,5 | Düsen spucken (neu) | – | **3. Schreck,** davor `effekt-fluessig_gurgelt`. Gebläse stirbt ab |
| E15 | 1:02,3 | Nasse Hand (neu) | – | zwölf Hände, wandern von links nach rechts um den Kopf |
| E16 | 1:04,8 | `alltag-stoff_wolle` | Sammlung | **fast still:** Hand drückt sich in den Stoff, gleitet ab 1,0 s. Dazu Herz |
| E16 | 1:07,0 | Nasse Hand (neu) | – | Finger kommen über der Tür heraus |
| E17 | 1:08,8 | `alltag-fensterkurbel` | Sammlung | wieder da, schneller |
| E18 | 1:13,4 | `raum-trafo_brummen` | Sammlung | Bürstenmotoren laufen warm, Ton steigt |
| E19 | 1:18,9 | `mensch-herzrasen_handy` | Sammlung | laut, dazu `geigen_steigen_2` (Horror) bis zum Schluss der Wahl |
| E20 | 1:27,8 | Navi-Ton | – | kurzer Zweiklang, `effekt-ding` prüfen. **Dann fast still** |
| E20 | 1:29,7 | `alltag-wassertropfen` | Sammlung | Tropfen trifft den Handrücken. Das einzige Geräusch |
| E21 | 1:31,5 | Stoff reißt (neu) | – | ein langer Zug, 0,1 bis 0,6 s, dazu `alltag-naht_reissen` |
| E21 | 1:32,4 | `schreck_schlag_2` | Horror | **4. und stärkster Schreck:** Hand auf Glas, mit Nasse Hand (neu) und `geigen_reissen_2` |
| E21 | 1:32,5 | Bürsten laufen an (neu) | – | werden lauter bis zum letzten Bild |
| E21 | 1:33,0 | Nasse Hand (neu) | – | zweiter Schlag, dazu `schrei_verzerrt_2` |
| E21 | 1:34,0 | Nasse Hand (neu) | – | dritter Stoß. Der Film endet mitten im Lärm |

## Regeln für die Mischung
- Stimme vorn, Musik und Raum in den Sätzen mindestens 18 dB leiser. Spitze höchstens −1 dBTP.
- **Nasse Hand auf Glas ist das Leitgeräusch.** Sie kommt nur, wenn das Wesen da ist, nie bei Handgriffen der Frau.
- In E16 und in E20 nach dem Navi fast still, nie ganz tot. Davon lebt der Schluss.
- Was draußen ist, klingt dumpf. Was drinnen ist, klingt nah.
- Der Film beginnt mit Ton in Bild 0 und endet mitten im Lärm, ohne Ausblenden.

## Merkliste vom Boss-Chat (31.12.): erledigt am 02.01., steckt im Film
1. **Blinzeln** (rund 0:22,8 und 1:06): Geschlossene Lider sind nach oben gebogen und wirken wie Lachen. Nach unten gebogen zeichnen, mit Schalter, andere Filme bleiben gleich.
2. **E9:** Untertitel weg vom Wasserzeichen. **E16 an der Tür:** ihr Gesicht nicht angeschnitten.
3. **Neue E16 und tropfenfreie Wasserzeichen** in den Film nehmen. Alle Einstellungen neu rechnen, die alte Vorschau nicht weiterverwenden. Die Hand in E16 am Anfang (erste 0,3 s) weich auftauchen lassen.
