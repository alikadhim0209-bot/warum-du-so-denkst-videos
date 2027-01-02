# Ton für „Licht aus im Hallenbad. Unten am Grund sitzt jemand.“

Kanal Horror Stories (8356396). Stand 31.12.2026: **Es gibt noch keinen Ton.** Aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs, keine andere Stimme, auch nicht zur Probe.

## Stimmen (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen |
|---|---|---|---|---|
| DU | 41, Mann | warm, etwas rau, kann gut flüstern | 14 | 576 |
| DURCHSAGE | etwa 35, Frau | freundlich, hell, altes Band | 2 | 110 |

**Ein Durchgang: 686 Zeichen** ohne Regie-Wörter, **1103** mit. Jede Wiederholung kostet noch einmal.

## Sätze mit Regie-Wörtern
| Datei | Bild | Zeit geplant | Länge geplant | Rolle | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|---|
| `du0` | E1 | 0:00,3 | 1.8 s | DU | [whispers, frightened] Da unten sitzt jemand. | erschrickt beim Sehen, „jemand“ fast ohne Ton |
| `du1` | E2 | 0:02,4 | 2.6 s | DU | [whispers, hurried] Schwimm ich? Oder bleib ich still? | zwei Gedanken, dazwischen Luft holen |
| `du2` | E4 | 0:11,6 | 4.0 s | DU | [quiet, uneasy] Heute ist zu, wegen Wartung. Außer mir ist keiner hier. | redet sich Mut zu, „keiner“ wird leiser |
| `du3` | E5 | 0:18,9 | 2.2 s | DU | [toneless, disbelieving] Ein Tropfen. Nur ein Tropfen. | erst fest, die Wiederholung begreift es |
| `ansage0` | E7 | 0:25,7 | 4.6 s | DURCHSAGE | [friendly, old pre-recorded announcement] Achtung. In einer Minute startet der Testlauf der Wellenanlage. | hell, freundlich, gleichmäßig, wie 1974 aufgenommen |
| `du4` | E8 | 0:31,0 | 2.5 s | DU | [whispers, voice breaking] Wellen? Nein. Bitte nicht jetzt! | „Wellen?“ fragt, „Nein.“ allein, der Rest bittet |
| `du5` | E9 | 0:35,6 | 2.8 s | DU | [whispers, calculating] Vier Meter. Drei Züge bis zur Leiter. | zählt, ruhig, macht sich bereit |
| `du6` | E10 | 0:41,3 | 2.9 s | DU | [gasping, whispers] Ein Zug, und es ist schon halb bei mir! | außer Atem, schnell |
| `du7` | E11 | 0:46,1 | 2.7 s | DU | [through clenched teeth] Nicht zittern. Bitte nicht zittern! | zu sich selbst, die Wiederholung zittert |
| `du8` | E12 | 0:49,9 | 1.6 s | DU | [coaxing, shaky] Na komm. Da drüben. | wie zu einem Tier, sehr leise |
| `du9` | E14 | 0:57,7 | 2.8 s | DU | [quiet, realizing] Es hält alles fest, bis es still ist. | langsam, vor „bis es still ist“ kurze Pause |
| `du10` | E15 | 1:01,7 | 5.3 s | DU | [whispers, wants to believe it] Gleich bewegt sich hier alles. Vielleicht findet es mich dann nicht mehr. | erst Angst, ab „Vielleicht“ Hoffnung |
| `du11` | E16 | 1:09,6 | 4.0 s | DU | [whispers, then hopeless] Ganz langsam geht es. Aber dafür reicht die Zeit nicht. | erst Staunen, bei „Aber“ fällt es zusammen |
| `du12` | E18 | 1:20,8 | 1.5 s | DU | [barely audible, breath only] Das ist mein Herz. | fast nur Atem |
| `ansage1` | E19 | 1:31,8 | 3.5 s | DURCHSAGE | [friendly, cheerful, old pre-recorded announcement] Der Testlauf beginnt. Viel Spaß mit den Wellen! | viel zu fröhlich |
| `du13` | E20 | 1:35,7 | 6.5 s | DU | [whispers, urgent] Es ist weg! Mach ich A und bleib still? Oder B und schwimm zur Leiter? Schreib es, schnell! | „Es ist weg!“ erleichtert, dann drängend. „A“ und „B“ klar und einzeln |

## So kommen die echten Längen in den Film
1. Wortzeiten als `hallenbad-zeiten.json` neben das Buch legen (Aufbau wie `gondel-zeiten-beispiel.json`).
2. `python3 was-waehlst-du/buecher/hallenbad_plan.py` und `… --json <ordner>/plan.json`.
3. Von der ersten Durchsage bis zum zweiten Gong bleiben es genau 60 Sekunden, E17 gleicht aus. Wird E17 kürzer als 3,5 s, bricht das Programm ab.

**Getestet am 31.12. mit erfundenen Zeiten, ohne Stimme:** 16 Sätze, schneller und gemischt. Alle Wörter liegen genau auf der vorgegebenen Zeit, kein Satz läuft über einen Schnitt, die Uhr läuft echte 60 Sekunden. Eine Datei mit falschem Wort und falscher Zeit wurde abgelehnt. Sprechen alle rund 11 % langsamer, bricht das Programm ab: Zwischen Durchsage und Gong ist nur 2,9 s Luft. **Das lösen wir bei der Aufnahme:** `du4` bis `du12` zügig genug sprechen lassen, zusammen höchstens 2,9 s länger als geplant. **Nicht getestet:** echte Aufnahmen und die Bewegungen am Stück.

 Fest ab Beginn der Einstellung laufen: E3 (Ring), E5 (Tropfen), E10 (Zug), E13, E14 (Hand am Brett), E19, E21, E22. Am Wort hängen: E2, E5 (Schluss), E8 bis E12, E14 (Gesicht), E15, E16, E18, E20.

## Geräusche
„Sammlung“ = `zentrale/sounds` im privaten Repo, „Horror“ = `klaenge` dort im Branch `claude/affectionate-gates-2uiy6z`. Nur nach Namen ausgesucht, **noch nichts angehört**. Klangdateien nie in dieses öffentliche Repo legen. „(neu)“ steht in der Liste der fehlenden Geräusche im Buch.

| Bild | Zeit | Datei | Woher | Wozu |
|---|---|---|---|---|
| E1 | 0:00,0 | `alltag-hebelschalter` | Sammlung | **1. Schreck:** Lichtreihen aus bei 0,10 / 0,34 / 0,58 s. Hall dazu |
| E1 | 0:00,0 | `raum-trafo_brummen` | Sammlung | Baustrahler summt, sehr leise, durch den ganzen Film |
| E2 | 0:02,7 | `effekt-fluessig_schwappt` | Sammlung | halber Schwimmzug |
| E3 | 0:05,5 | Glaston (neu) | – | läuft mit dem Ring mit, 0,25 bis 2,4 s, endet genau beim Berühren |
| E3 | 0:08,4 | Fliesen (neu) | – | zwei Züge, je 0,64 s |
| E4 | 0:11,6 | `mensch-herzschlag_handy` | Sammlung | ab hier leise bis E9 |
| E5 | 0:16,6 | `alltag-wassertropfen` | Sammlung | Tropfen löst sich, trifft das Wasser bei etwa 1,0 s |
| E5 | 0:18,3 | Fliesen (neu) | – | ein Finger tippt, ganz leise |
| E7 | 0:24,2 | Gong (neu) | – | Tafel springt bei 0,45 s an |
| E7 | 0:24,6 | `turm_ticken` | Horror | Tafel tickt, erst nach der Durchsage, dann bis E19 |
| E9 | 0:33,8 | `alltag-metall_wischen` | Sammlung | loser Holm tickt gegen die Fliese |
| E10 | 0:38,7 | `effekt-fluessig_schwappt` | Sammlung | ganzer Zug |
| E10 | 0:40,6 | `sog_schnitt_1` | Horror | **2. Schreck:** schießt vor |
| E11 | 0:44,5 | Scheiben klappern (neu) | – | wird schneller, reißt beim Loslassen ab |
| E13 | 0:52,8 | Fliesen (neu) | – | vier Züge zu 0,85 s, ganz nah, von rechts nach links |
| E14 | 0:56,6 | Fliesen (neu) | – | **3. Schreck, laut** (feste Regel in `FILMREGELN.md`): Finger am Brett |
| E15 | 1:00,8 | `drone_dunkel` | Horror | tiefer Ton beginnt |
| E17 | 1:15,1 | `mensch-herzschlag_handy` | Sammlung | erster Schlag 1,0 s nach dem Schnitt, dann alle 0,62 s, genau auf den Ringen. Davor 1 s ganz still. Alles andere weg |
| E18 | 1:23,7 | Hand auf Wasser (neu) | – | Hand kommt heraus, dann streicht sie ab etwa 5 s |
| E19 | 1:30,2 | Gong (neu) | – | **4. Schreck,** dazu Wellenmaschine (neu) |
| E19 | 1:30,9 | `sog_schnitt_2` | Horror | Wesen schießt zum Loch, 1,9 s |
| E20 | 1:35,6 | `geigen_steigen_1` | Horror | steigt über die ganze Wahl |
| E20 | 1:35,8 | `mensch-herzrasen_handy` | Sammlung | laut |
| E21 | 1:42,6 | – | – | Musik reißt ab. 1,5 s nur ablaufendes Wasser |
| E22 | 1:44,1 | Große Welle (neu) | – | baut sich auf |
| E22 | 1:45,2 | `schreck_schlag_1` | Horror | **5. und stärkster Schreck.** Das Licht schwillt ab 0,3 s an und ist bei 1,1 s ganz hell, dort liegt der Schlag, dazu `geigen_reissen_1` und `schrei_verzerrt_1` |

## Regeln für die Mischung
- Stimme vorn, Musik und Raum in den Sätzen mindestens 18 dB leiser. Spitze höchstens −1 dBTP.
- Der Glaston gehört nur zu den Ringen. Er kommt nie ohne Ring, damit man die Regel auch hört.
- In E17 und E18 fast still, in E21 1,5 s fast still. Nie ganz tot.
- Unter Wasser (E6, E13, E17 zweite Hälfte) klingt alles dumpf.
