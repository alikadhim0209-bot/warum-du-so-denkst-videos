# Ton für „Die Blinde grüßt jemanden neben mir. Da sitzt keiner.“ (Kennwort haltestelle)

Kanal Horror Stories (@horror.storys_22). **Es gibt noch keinen Ton, der Film ist stumm.** Aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs, keine andere Stimme.

## Stimmen (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen |
|---|---|---|---|---|
| HEDDA | um 70, Frau | warm, klar, ruhig, hört genau hin; nie zittrig, nie komisch, nie wie eine Hexe | 16 | 396 |
| ER | ohne Alter, Mann | sehr tief, nass, ganz nah am Ohr, atmet beim Sprechen ein statt aus | 1 | 11 |

Du sagst nie etwas. Auch deinen Atem hört man nur dort, wo es unten steht.

**Ein Durchgang: 407 Zeichen** ohne Regie-Wörter.

## Sprechertext mit Regie-Wörtern
| Datei | Bild | Zeit geplant | Länge | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|
| `hedda0` | E1 | 0:00,1 | 1.8 s | [warm, friendly] Guten Abend, Sie beide. | freundlich, nickt dabei, „beide“ ganz selbstverständlich |
| `hedda1` | E2 | 0:02,7 | 2.5 s | [calm, a little amused] Sie sehen keinen. Ich auch nicht. | Pause nach dem ersten Satz, der zweite leiser |
| `hedda2` | E3 | 0:05,9 | 2.0 s | [quiet, serious] Aber ich höre drei atmen. | das Lächeln ist weg |
| `hedda3` | E3 | 0:08,0 | 2.0 s | [slow, counting] Sie. Mich. Und noch einen. | drei einzelne Stücke mit Pausen, „einen“ fast geflüstert |
| `hedda4` | E4 | 0:10,6 | 2.1 s | [quiet, gentle command] Halten Sie mal die Luft an. | wie eine Ärztin |
| `hedda5` | E5 | 0:13,2 | 0.9 s | [whispers] Ich auch. | kurz, danach fünf Sekunden nichts |
| `hedda6` | E6 | 0:20,0 | 1.6 s | [barely audible] Einer atmet weiter. | nur noch Luft, **wichtigster Satz** |
| `hedda7` | E9 | 0:26,8 | 3.8 s | [whispers, urgent] Ab jetzt sag ich du. Sonst denkt er, ich meine ihn. | schnell, dann langsam bei „ich meine ihn“ |
| `hedda8` | E10 | 0:30,9 | 1.7 s | [firm whisper] Sprich nicht mit ihm. | befiehlt, jedes Wort einzeln |
| `hedda9` | E10 | 0:32,8 | 2.2 s | [whispers, trembling] Und sag nie, dass er da ist. | „nie“ betont |
| `hedda10` | E11 | 0:35,6 | 1.3 s | [whispers, hopeful] Wie lange noch? | fragt nach dem Bus |
| `hedda11` | E12 | 0:39,7 | 2.1 s | [whispers, puzzled, kind] Warum atmest du so schnell? | meint dich, aber der Atem ist an ihrem eigenen Ohr |
| `hedda12` | E13 | 0:42,4 | 2.4 s | [whispers, listening] Was tropft da vor deinen Füßen? | tippt dabei mit dem Stock |
| `hedda13` | E15 | 0:49,4 | 1.4 s | [firm, quiet] Steig nicht ein. | sofort, ohne Zögern |
| `hedda14` | E15 | 0:51,1 | 2.4 s | [whispers, slow] Ich höre darin niemanden atmen. | „niemanden“ betont |
| `er0` | E16 | 0:54,7 | 1.0 s | [very deep, inhaling whisper, close to the ear] Einsteigen. | ein einziges Wort, beim Einatmen gesprochen |
| `hedda15` | E17 | 0:57,0 | 1.2 s | [whispers, pleading] Was machst du? | danach Stille |

Mit Regie-Wörtern: 758 Zeichen.

Hedda sagt am Anfang „Sie“. In E9 wechselt sie mit Absicht zum „du“, damit der Dritte nicht denkt, er sei gemeint.

## So kommen die echten Längen in den Film
1. Wortzeiten als `k1-haltestelle-zeiten.json` neben das Buch legen.
2. `python3 buecher/k1_haltestelle_plan.py` und `… --json <ordner>/plan.json`.
3. Danach alle Einstellungen neu rechnen. Das Zählen von 5 bis 1 bleibt dabei immer fünf echte Sekunden lang.

Geprüft mit einer erfundenen Zeitendatei (jeder Satz 15 % länger): Film 1:09,7 statt 1:04,5, kein Satz läuft aus seiner Einstellung, von jeder Einstellung ein Bild kurz vor Schluss angesehen, Untertitel passen.

## Geräusche
S = Sammlung `zentrale/sounds` im privaten Repo, H = Horror-Sammlung `klaenge/` im privaten Repo. Nach Namen und Beschreibung ausgesucht, **noch nichts angehört**. Klangdateien nie in dieses öffentliche Repo legen. Stärke: 100 % = so laut wie Heddas Stimme. Keine Musik.

**Das Wichtigste:** Der Film lebt vom Atmen. Ab E3 liegt ganz leise ein dritter Atem auf der **rechten Seite** (Kopfhörer: nur rechts), in E12 wandert er nach **links** zu Hedda. Das ist der Hinweis nur zum Hören.

| Bild | Zeit | Datei | Woher | Stärke | Wozu |
|---|---|---|---|---|---|
| E1 | 0:00,0 | `alltag-regen_fenster` | S | 14 % | Regen nur hier, in E4, E8 und E14 hörbar, sonst fast weg (kein Rauschteppich) |
| E1 | 0:00,0 | `spannung_teppich` | H | 12 % | tiefes Brummen durch den Film, vor jedem Schreck ganz weg |
| E2 | 0:02,7 | `reel-klang_uebergang_am` | S | 40 % | Blick auf den leeren Platz |
| E3 | 0:08,0 | `alltag-atem`, nur rechts | S | 20 % | der dritte Atem beginnt, kaum zu merken |
| E4 | 0:11,5 | `effekt-summen` | S | 15 % | Brummen der Anzeige |
| E5 | 0:14,4 | **Stille**, `herz_schneller` ganz leise | H | 25 % | du hältst die Luft an, fünf Schläge, genau auf den Zahlen |
| E5 | 0:16,5 | `alltag-atem`, nur rechts | S | 55 % | eine Atemwolke über dem leeren Platz |
| E5 | 0:18,3 | `alltag-atem`, nur rechts | S | 70 % | noch eine |
| E7 | 0:21,5 | **Stille** | – | – | 0,5 s vor dem Schlag, auch das Herz ist weg |
| E7 | 0:22,2 | `reel-bass_einschlag`, `schreck_schlag_1`, `geigen_reissen_1` | S, H | **115 %** | **1. Schreck:** in der Scheibe sitzt er neben dir |
| E8 | 0:24,5 | `alltag-wassertropfen`, `alltag-tropfen_blecheimer` | S | 60 % | Wasser prasselt auf etwas, das nicht zu sehen ist |
| E9 | 0:26,6 | `alltag-stoff_wolle` (kurz) | S | 45 % | Hedda greift deinen Arm |
| E11 | 0:37,2 | `effekt-summen` stottert | S | 45 % | aus 1 MIN wird 2 MIN |
| E12 | 0:39,0 | `atem_schacht_1`, nur links | H | 45 % | der Atem ist jetzt an Heddas Ohr |
| E13 | 0:42,3 | `alltag-langstock`, etwa dreimal in zwei Sekunden | S | 50 % | Stock tippt auf die Steine |
| E13 | 0:44,9 | `effekt-drip` und ein nasses Klatschen (`alltag-wassertropfen`, tief) | S | 75 % | dritter Fußabdruck, Zehen zu dir |
| E14 | 0:46,5 | `raum-bus_innen` tief gefiltert, `alltag-auto_bremst_nass` | S | 55 % | der Bus kommt |
| E14 | 0:48,5 | `effekt-luftbremse` | S | 60 % | er steht |
| E15 | 0:49,0 | `alltag-bus_tuer` | S | 65 % | Tür geht auf |
| E16 | 0:54,2 | **Stille** | – | – | nichts mehr, auch kein Bus |
| E16 | 0:54,7 | `reel-metall_anstieg`, reißt ab | S | 50 % | unter seinem einen Wort |
| E17 | 0:56,8 | `herz_schneller`, `geigen_steigen` leise | H | 45 % | wird unter A und B dichter |
| E18 | 1:01,1 | `effekt-motor_aus` | S | 70 % | das Licht im Bus geht aus |
| E18 | 1:02,0 | **alles weg** | – | – | sein Kopf steigt über den Fahrplan, man hört nur einmal Einatmen (`alltag-atem`, 30 %) |
| E19 | 1:03,4 | `schreck_schlag_2`, `schrei_verzerrt_2`, `geigen_reissen_2`, `knochen_brechen_2`, `reel-bass_einschlag` | S, H | **140 %** | **letzter Schreck, der lauteste im Film:** der Kiefer reißt auf, hart abgeschnitten mit dem letzten Bild |

Es fehlt kein Geräusch. Zu prüfen beim Anhören: `alltag-atem` ist ein leiser Männeratem wie aus einem Telefon, falls er zu dünn klingt, `atem_schacht_1` nehmen.

**Schreckmomente:** zwei, 0:22,2 und 1:03,4, der letzte am stärksten. Davor ist wirklich nichts zu hören. Danach `python3 film/schreckton.py pruefe <video> 22.2 63.4`.
