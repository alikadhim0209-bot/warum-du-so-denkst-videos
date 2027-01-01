# Ton für „Dein Handy zeigt dich. Schlafend. Gerade eben.“ (Kennwort schlaffoto)

Kanal Horror Stories (@horror.storys_22). **Es gibt noch keinen Ton, der Film ist stumm.** Aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs, keine andere Stimme.

## Stimme (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen |
|---|---|---|---|---|
| LEA | Mitte 30, Frau | warm, etwas rau, flüstert fast immer, erst genervt, dann voller Angst | 25 | 556 |

Du sagst nie etwas, auch kein Keuchen von dir: So kann jeder „du“ sein.
Leas Stimme leicht wie aus einem Handy filtern (Bässe weg, etwas eng), aber klar verständlich. In E3, E11, E15 und E16 liegt das Handy tiefer, dort etwas weiter weg.

**Ein Durchgang: 556 Zeichen** ohne Regie-Wörter, **1116** mit.

## Sätze mit Regie-Wörtern
| Datei | Bild | Zeit geplant | Länge | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|
| `lea0` | E1 | 0:00,1 | 3.4 s | [whispers, annoyed, tired] Warum läufst du seit einer Stunde hin und her? | genervt und müde, sofort da, kein Anlauf |
| `lea1` | E2 | 0:03,9 | 2.2 s | [whispers] Ich hör dich durch die Decke. | zeigt nach oben, trocken |
| `lea2` | E3 | 0:06,6 | 2.5 s | [whispers, confused, slowing down] Warte mal. Du liegst ja im Bett. | stockt nach „mal“, rechnet im Kopf |
| `lea3` | E4 | 0:09,7 | 2.1 s | [barely audible, scared] Wer läuft dann bei dir rum? | ganz leise, danach lange Pause |
| `lea4` | E4 | 0:13,1 | 1.4 s | [whispers, tense] Du sagst nichts? | wartet wirklich auf eine Antwort |
| `lea5` | E4 | 0:14,8 | 1.8 s | [whispers, realizing] Dann bist das nicht du. | begreift, „nicht du“ fällt ab |
| `lea6` | E6 | 0:18,4 | 1.8 s | [gasps, whispers] Was blitzt da bei dir? | erschrickt, kurz |
| `lea7` | E7 | 0:20,5 | 1.1 s | [whispers, urgent] Zeig mal her. | drängt |
| `lea8` | E8 | 0:22,4 | 1.3 s | [whispers, puzzled] Das bist ja du. | liest dabei |
| `lea9` | E8 | 0:23,9 | 1.6 s | [whispers, scared] Wer macht die Fotos? | schaut wieder zu dir |
| `lea10` | E9 | 0:27,2 | 1.3 s | [gasps, shaky whisper] Das bin ja ich. | erkennt sich selbst |
| `lea11` | E9 | 0:28,6 | 1.4 s | [barely audible] Auf deinem Handy. | haucht |
| `lea12` | E10 | 0:30,5 | 1.7 s | [firm whisper, commanding] Halt das Handy still. | befiehlt, „still“ betont |
| `lea13` | E10 | 0:32,4 | 2.3 s | [slow, tense whisper] Guck mal, von wo das Foto ist. | langsam, letzte Wörter nach oben gedacht |
| `lea14` | E11 | 0:35,7 | 1.4 s | [barely audible, trembling] Was ist über dir? | kaum hörbar |
| `lea15` | E12 | 0:38,9 | 1.6 s | [whispers, listening] Es läuft nicht mehr. | lauscht nach jedem Wort |
| `lea16` | E12 | 0:40,7 | 1.9 s | [voiceless whisper, terrified] Es steht genau über mir. | ohne Stimme, „genau“ betont |
| `lea17` | E14 | 0:44,9 | 1.8 s | [whispers, breaking off, horrified] Das … ist meine Küche. | Pause nach „Das“, dann tonlos |
| `lea18` | E15 | 0:47,4 | 1.8 s | [whispers, flat] Es läuft in der Decke. | ohne Gefühl, wie eine Feststellung |
| `lea19` | E15 | 0:49,3 | 1.1 s | [barely audible breath] Zwischen uns. | nur noch Luft, **wichtigster Satz** |
| `lea20` | E16 | 0:51,0 | 2.5 s | [whispers, fast] Machst du Licht an, siehst du es. | schnell, sachlich |
| `lea21` | E16 | 0:53,7 | 1.5 s | [slow whisper] Und es sieht dich. | langsam, „dich“ betont |
| `lea22` | E17 | 0:55,6 | 2.9 s | [whispers, crying] Bleibst du still liegen, holt es mich. | Tränen in der Stimme, bittet nicht laut |
| `lea23` | E18 | 0:58,9 | 1.2 s | [whispers, pleading] Was machst du? | fleht, danach Stille |
| `lea24` | E18 | 1:01,3 | 0.9 s | [barely audible, pleading] A oder B? | A und B klar und einzeln |

## So kommen die echten Längen in den Film
1. Wortzeiten als `k1-schlaffoto-zeiten.json` neben das Buch legen.
2. `python3 buecher/k1_schlaffoto_plan.py` und `… --json <ordner>/plan.json`.
3. Danach alle Einstellungen neu rechnen. Die Pausen nach Leas Fragen (E4, E8, E18) bleiben dabei erhalten.

Geprüft mit einer erfundenen Zeitendatei (jeder Satz 15 % länger): Film 1:12,1 statt 1:05,2, kein Satz läuft aus seiner Einstellung, von jeder Einstellung ein Bild kurz vor Schluss angesehen, Untertitel passen. Die drei Punkte in „Das … ist meine Küche.“ zählen nicht als eigenes Wort.

## Geräusche
S = Sammlung `zentrale/sounds` im privaten Repo, H = Horror-Sammlung `klaenge/` im privaten Repo. Nach Namen ausgesucht, **noch nichts angehört**. Klangdateien nie in dieses öffentliche Repo legen. Stärke: 100 % = so laut wie Leas Stimme. Keine Musik.

**Das Wichtigste:** Jedes Foto-Klicken kommt **von oben**, mit etwas Raumhall, nie aus dem Handy. Das ist der Hinweis nur zum Hören. Kein Klingeln, kein Nachrichten-Ton, kein Vibrieren: Nichts darf klingen wie das Handy des Zuschauers.

| Bild | Zeit | Datei | Woher | Stärke | Wozu |
|---|---|---|---|---|---|
| E1 | 0:00,0 | `alltag-schritte_barfuss`, dumpf gefiltert | S | 60 % | Schritte durch die Decke, sofort mit Leas Satz, kommen aus dem Handy |
| E1 | 0:00,0 | `spannung_teppich` | H | 12 % | tiefes Brummen durch den Film, in den Pausen lauter, vor jedem Schreck ganz weg |
| E2 | 0:04,1 | `effekt-knock`, dumpf | S | 55 % | drei Schritte genau über Lea |
| E3 | 0:06,7 | Schritte hören auf | – | – | mitten im Schritt abgeschnitten |
| E3 | 0:07,7 | `alltag-stoff_wolle` (kurz) | S | 30 % | du drehst dich zu den Hausschuhen |
| E4 | 0:11,5 | **Stille**, nur `alltag-atem` aus dem Handy | S | 35 % | sie wartet auf dich |
| E5 | 0:17,0 | `alltag-sand_schieben`, sehr leise und hoch | S | 30 % | Putz rieselt, immer kurz vor einem Foto |
| E5 | 0:17,8 | `reel-kamerablitz` | S | 90 % | Klick von oben, genau auf dem weißen Bild |
| E6 | 0:18,3 | `reel-klang_uebergang_am` | S | 40 % | tiefer Ton, Foto 2 steht da |
| E7 | 0:20,7 | `effekt-wisch_schnell` zweimal, `alltag-tippen_handy` einmal | S | 30 % | Wischen bei 0,28 und 0,78 s, Tippen bei 1,36 s |
| E9 | 0:26,5 | **Stille**, nur Rieseln | – | – | 0,4 s vor dem Schlag |
| E9 | 0:26,9 | `reel-kamerablitz`, `reel-bass_einschlag`, `schreck_schlag_2` | S, H | **110 %** | **1. Schreck:** Foto 3 knallt hinein, danach sofort still |
| E10 | 0:30,6 | `herz_schneller` | H | 40 % | Herzschlag beginnt, läuft leise bis E18 |
| E11 | 0:35,3 | `reel-metall_anstieg`, dann 0,5 s still | S | 55 % | Blick zur Decke, Ton reißt ab, wenn die Abdrücke zu sehen sind |
| E12 | 0:38,7 | `alltag-stuhl_knarrt`, langsam | S | 35 % | Leas Lampe schwingt |
| E13 | 0:43,0 | `reel-kamerablitz`, dumpf und weit weg | S | 60 % | diesmal klickt es bei ihr, aus dem Handy |
| E13 | 0:43,9 | `reel-bass_einschlag` | S | 85 % | **Wendung:** das Bild ist ganz da, es ist ihre Küche |
| E14 | 0:45,0 | `alltag-sand_schieben`, aus dem Handy | S | 30 % | Staub fällt auf Lea |
| E15 | 0:47,7 | `effekt-creak` | S | 45 % | die Luke, nur ein kurzer Laut |
| E16 | 0:50,9 | `herz_schneller` lauter, `geigen_steigen` ganz leise | H | 55 % | wird unter A und B dichter |
| E17 | 0:55,9 | `alltag-platte_schieben` (kurz) | S | 40 % | Holz schabt über Lea |
| E18 | 0:58,8 | **alles weg, auch das Herz** | – | – | sie wartet auf deine Antwort |
| E19 | 1:02,4 | `alltag-sand_schieben` | S | 25 % | nur Staub, nach 0,6 s gar nichts mehr |
| E20 | 1:03,5 | `reel-kamerablitz` und `schreck_schlag_1` | S, H | 110 % | Blitz 1: Finger vor deiner Hand |
| E20 | 1:03,9 | `reel-kamerablitz` und `knochen_brechen_1` | S, H | 120 % | Blitz 2: Finger um das Handy |
| E20 | 1:04,3 | `schreck_schlag_2`, `schrei_verzerrt_2`, `geigen_reissen_2`, `reel-kamerablitz` | S, H | **140 %** | **letzter Schreck, der lauteste im Film:** das Gesicht, hart abgeschnitten mit dem letzten Bild |

Es fehlt kein Geräusch. Das Rieseln ist ein Ersatz (`alltag-sand_schieben`), falls es nicht passt, einmal neu machen: „feiner Putz rieselt auf Stoff“.

**Schreckmomente:** zwei, 0:26,9 und 1:03,5 bis 1:04,3, der letzte am stärksten. Davor ist wirklich nichts zu hören. Danach `python3 film/schreckton.py pruefe <video> 26.9 64.3`.
