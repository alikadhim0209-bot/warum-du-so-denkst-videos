# Ton für „Ferienwohnung, 2:10 Uhr: Jemand schließt dich ein.“

Kanal Horror Stories (8356396). Stand 02.01.2027: **Vorschau mit Gratis-Aufnahmen und Ersatzklängen fertig, siehe `ferienwohnung-ablauf.md`; Zeiten unten sind die alten Schätzungen.** Für die Endfassung fehlen noch die richtigen Aufnahmen. Aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs, keine andere Stimme, auch nicht zur Probe.

## Stimmen (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen |
|---|---|---|---|---|
| DU | 31, Frau | tief für eine Frau, ruhig, trocken, wird immer leiser | 16 | 511 |
| HANDY | ohne Alter | Vorlesestimme: freundlich, glatt, jedes Mal genau gleich | 3 | 108 |
| NOTRUF | etwa 45, Mann | wach, ruhig, menschlich | 1 | 61 |

**Ein Durchgang: 680 Zeichen** ohne Regie-Wörter, ungefähr **1174** mit Regie-Wörtern. Jede Wiederholung kostet noch einmal. Die drei Sätze vom HANDY am Stück aufnehmen, dann klingen sie gleich.

## Sätze mit Regie-Wörtern
| Datei | Bild | Zeit geplant | Länge geplant | Rolle | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|---|
| `du0` | E1 | 0:00,1 | 1,7 s | DU | [startled, pressed, half whisper] Da kommt jemand rein! | erschrocken, hält dabei die Luft an |
| `du1` | E2 | 0:01,8 | 1,8 s | DU | [whispers, realizing] Der schließt mich ein! | leise, „ein“ wird tiefer |
| `du2` | E2 | 0:03,9 | 2,3 s | DU | [calls through a door, still polite] Hallo? Ich bin noch hier drin! | laut genug für die Tür, hält es für ein Versehen |
| `handy0` | E3 | 0:06,7 | 4,7 s | HANDY | [friendly text-to-speech voice, no emotion] Ich hab abgeschlossen. Hier sind nachts zwei Gäste verschwunden. | freundlich, glatt, ohne Gefühl |
| `du3` | E3 | 0:11,5 | 2,2 s | DU | [disbelieving] Das schreibt mein Vermieter? | ungläubig, „Vermieter“ geht hoch |
| `du4` | E4 | 0:15,8 | 1,9 s | DU | [quiet, to herself] Hier wohnt sonst keiner. | ruhig, fast beiläufig. Hier darf man noch nichts ahnen |
| `du5` | E5 | 0:18,2 | 2,2 s | DU | [fast, quiet] Notruf? Ich bin eingesperrt! | schnell, kleine Pause nach „Notruf?“ |
| `notruf0` | E5 | 0:20,6 | 4,5 s | NOTRUF | [awake, calm, over the phone] Die Straße ist überflutet. Wir schicken ein Boot, das dauert. | menschlich, „das dauert“ bedauernd |
| `du6` | E6 | 0:25,7 | 2,7 s | DU | [defiant] Egal. Dann geh ich über den Balkon. | trotzig, „Egal.“ kurz |
| `du7` | E7 | 0:29,2 | 1,1 s | DU | [sharp breath in] Ist das kalt! | zieht dabei die Luft ein |
| `handy1` | E9 | 0:33,8 | 1,7 s | HANDY | [same friendly voice, no emotion] Zähl erst die Stühle. | genau wie der erste Satz |
| `du8` | E10 | 0:36,4 | 1,0 s | DU | [whispers, counting like at work] Eins. Zwei. | ruhig, zwischen beiden Wörtern eine Pause |
| `handy2` | E11 | 0:39,2 | 1,8 s | HANDY | [same friendly voice, no emotion] Gestern stand da einer. | genau gleich freundlich, das macht es unheimlich |
| `du9` | E13 | 0:46,5 | 2,4 s | DU | [whispers, small] Er liest es. Er schreibt nicht. | erst wütend, der zweite Satz ganz klein |
| `du10` | E14 | 0:50,1 | 1,8 s | DU | [straining, scared] Die geht nicht mehr zu! | ächzt beim Ziehen |
| `du11` | E15 | 0:53,8 | 2,3 s | DU | [whispers] Was macht der mit den Koffern? | misstrauisch |
| `du12` | E15 | 0:56,2 | 2,3 s | DU | [barely audible, very fast] Hat ER die Stühle hingestellt? | kaum hörbar, „ER“ betont |
| `du13` | E16 | 1:00,0 | 2,9 s | DU | [loud whisper, panicking] Das Haus sackt ab! Ich muss hier raus! | Panik, zwei Sätze ohne Luft dazwischen |
| `du14` | E17 | 1:03,3 | 10,0 s | DU | [whispers, urgent, to the viewer] A: über den Balkon, bevor alles absackt? Fünf Schritte bis zum Strand. Oder B: hier an der Tür warten? Da kommt er. Schreib A oder B, schnell! | „A“ und „B“ klar und einzeln, „schnell!“ direkt zum Zuschauer |
| `du15` | E21 | 1:19,6 | 0,6 s | DU | [a breath] Drei. | nur ein Hauch. Letztes Wort im Film |

## So kommen die echten Längen in den Film
1. Wortzeiten als `ferienwohnung-zeiten.json` neben das Buch legen (Aufbau wie `gondel-zeiten-beispiel.json`).
2. `python3 was-waehlst-du/buecher/ferienwohnung_plan.py` und `… --json <ordner>/plan.json`.
3. Danach alle Einstellungen neu rechnen.

**Getestet am 31.12. mit erfundenen Zeiten, ohne Stimme:** 8 % schneller (1:17,5), 10 % langsamer (1:26,8) und gemischt (1:23,3). Kein Satz läuft aus seiner Einstellung, keine Lücken zwischen den Einstellungen. Eine Datei mit falschem Wort wurde abgelehnt. Die langsame Fassung habe ich als 130 Einzelbilder angesehen, die Bildwechsel passen. **Nicht getestet:** echte Aufnahmen und die flüssige Bewegung mit neuen Längen.

Am Wort hängen Untertitel, Lippen und die Bildwechsel in E2, E3, E5, E9, E10, E13, E15, E16 und E17. Die übrigen Bewegungen laufen fest ab Beginn der Einstellung.

## Beim großen Rechnen
- E18: näher heran, ihr Gesicht ist klein.
- E22: näher am Ausschnitt von Bild 1.
- E17: „A Balkon“ und „B Tür“ nicht auf ihrem Haar.
- E14: Hände am Türrahmen prüfen.
- E19, E20, E21 neu rechnen: Zähne und Stäbe sind nach der Vorschau geändert. Alle Einstellungen mit Balkon mitprüfen, das Geländer hat ein neues Material.
- E19: Das lila Rad ist schon gebaut (Probe 6). Es soll sichtbar zwischen den Zähnen herauskommen.
- E20: Kamera etwas näher, ihr erschrockenes Gesicht größer. Stäbe so dick und so nah an der Tür wie in E22.
- Jacke: Taille wirkt abgeschnürt, dunkler Fleck auf der Brust (rund 19 s und 77 s). Gerade und locker fallen lassen, Schatten weich.
- Gesicht: Ab „Gestern stand da einer“ wächst die Angst sichtbar. Augen größer, Atem schneller, Blick springt zum Balkon.
- 6,7 bis 11,5 s ist fast nur das Handy zu sehen. Bei „zwei Gäste verschwunden“ kurz zum Hemd oder Balkon schneiden, dann zurück.

## Geräusche
„Sammlung“ = `zentrale/sounds` im privaten Repo, „Horror“ = `klaenge` dort. Nur nach Namen ausgesucht, **noch nichts angehört**. Klangdateien nie in dieses öffentliche Repo legen. „(neu)“ steht in der Liste der fehlenden Geräusche im Buch.

| Bild | Zeit | Datei | Woher | Wozu |
|---|---|---|---|---|
| E1 | 0:00,0 | `schluessel_dreht` | Horror | **Bild 0:** Der Film beginnt mitten im Drehen |
| E1 | 0:00,5 | `alltag-schloss_klick` | Sammlung | Riegel schlägt um |
| E2 | 0:01,9 | `klinke_ruettelt` | Horror | zweimal, bei 0,2 und 0,75 s |
| E3 | 0:06,5 | `alltag-nachricht_ton` | Sammlung | Handy leuchtet auf |
| E3 | 0:06,6 | `brandung_1` | Horror | ab hier sehr leise bis zum Schluss |
| E6 | 0:25,3 | `alltag-viele_koffer_rollen` | Sammlung | leise, eher zu viele Koffer |
| E6 | 0:26,8 | `alltag-waggontuer_schiebt` | Sammlung | Glastür, eher zu schwer. Danach wird das Meer laut |
| E7 | 0:29,1 | `alltag-barfuss_fliesen` | Sammlung | ein Schritt, dann ihr Atem |
| E8 | 0:31,2 | Flasche fällt und rollt (neu) | – | wird schneller, schlägt bei etwa 1,2 s an |
| E9 | 0:33,2 | `schreck_schlag_1` | Horror | **2. Schreck:** Licht geht an, harter Schlag |
| E9 | 0:33,8 | `alltag-nachricht_ton` | Sammlung | Nachricht 2 |
| E10 | 0:36,5 | `alltag-stoppuhr_klick` | Sammlung | zweimal: bei „Eins“ und bei „Zwei“ |
| E11 | 0:39,1 | `alltag-nachricht_ton` | Sammlung | Nachricht 3 |
| E11 | 0:40,9 | – | – | **2 s alles weg.** Nur Atem und Meer, ganz fern |
| E12 | 0:43,1 | `mensch-herzschlag_handy` | Sammlung | ab hier leise bis E16 |
| E13 | 0:45,1 | `alltag-tippen_handy` | Sammlung | sechs Tasten, dann nichts |
| E14 | 0:49,9 | `alltag-stein_knirscht` | Sammlung | Glas schlägt gegen Stein, danach zweimal Rütteln ab 1,5 s |
| E15 | 0:52,8 | `taxi_autotuer_zu` | Horror | Koffer steht, dahinter fällt der Kofferraum zu |
| E16 | 0:58,8 | `alltag-stein_knirscht` | Sammlung | **3. Schreck:** laut und lang, dazu die Lampe bei 0,65 s |
| E17 | 1:03,3 | `mensch-herzrasen_handy` | Sammlung | dazu `geigen_steigen_2` (Horror) bis zum Schluss der Wahl |
| E18 | 1:13,6 | – | – | **Alles weg.** Kein Herz, keine Musik |
| E18 | 1:13,7 | Ein Koffer rollt über Fliesen (neu) | – | 1,9 s, sonst nichts |
| E19 | 1:16,0 | Das Geländer schlägt zu (neu) | – | **Stärkster Schreck,** 0,2 s bis zum Aufschlag. Dazu `schreck_schlag_2` und `geigen_reissen_2` (Horror) |
| E19 | 1:16,4 | Das Geländer schlägt zu (neu) | – | zweiter Teil: nasses Schlucken, die Birnen klirren |
| E19 | 1:16,0 | – | – | Koffer splittert bei 0,7 s, ein kleines Rad springt heraus und rollt ab 1,0 s. Geräusch noch nicht ausgesucht |
| E20 | 1:17,1 | Fliesen klappern (neu) | – | läuft unter ihr durch, bis 0,45 s |
| E20 | 1:17,3 | Eisenstäbe schießen aus Stein (neu) | – | sehr schnell nacheinander |
| E21 | 1:18,1 | Klappstuhl aus Holz (neu) | – | klack, klack bei etwa 0,4 und 0,75 s |
| E22 | 1:20,3 | `schluessel_dreht` | Horror | wie in Bild 0, **bricht mitten im Drehen ab** |

## Regeln für die Mischung
- Stimme vorn, Musik und Raum in den Sätzen mindestens 18 dB leiser. Spitze höchstens −1 dBTP.
- NOTRUF klingt aus dem Handy, dünn. HANDY klingt aus dem Lautsprecher, etwas klarer.
- In E11 (2 s) und E18 (1,9 s) fast still, nie ganz tot. Davon lebt der Schreck danach.
- Das Zuschnappen ist der lauteste Moment im ganzen Film.
- Der Film beginnt mit Ton in Bild 0 und endet mitten im Schlüsseldrehen, ohne Ausblenden.
