# Ton für „Die 110 ruft an: „Lass die Polizei nicht rein!““

Kanal Horror Stories (8356396). Stand 31.12.2026: **Es gibt noch keinen Ton.** Aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs, keine andere Stimme, auch nicht zur Probe.

## Stimmen (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen |
|---|---|---|---|---|
| DU | 36, Frau | klar, warm, viel geflüstert | 10 | 369 |
| STIMME | etwa 45, Mann | tief, freundlich, zu ruhig, ohne Atem | 4 | 144 |
| NOTRUF | etwa 40, Frau | wach, sachlich, schnell, menschlich | 5 | 191 |
| NACHBARIN | 67, Frau | hell, freundlich, verschlafen. Im letzten Satz dieselbe Stimme ohne Gefühl | 2 | 39 |

**Ein Durchgang: 743 Zeichen** ohne Regie-Wörter, ungefähr **1266** mit Regie-Wörtern und dem stummen Rest „meine Stimme“. Jede Wiederholung kostet noch einmal. Die vier Sätze der STIMME am Stück aufnehmen, dann klingen sie gleich.

## Sätze mit Regie-Wörtern
| Datei | Bild | Zeit geplant | Länge geplant | Rolle | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|---|
| `stimme0` | E1 | 0:00,1 | 1.6 s | STIMME | [calm, friendly, close to the phone] Lass sie nicht rein. | ruhig, freundlich, viel zu gelassen |
| `du0` | E2 | 0:02,0 | 2.3 s | DU | [whispers, disbelieving] Die sind doch von der Polizei! | ungläubig, „Polizei“ wird höher |
| `du1` | E4 | 0:07,4 | 3.2 s | DU | [whispers, convincing herself] Er hat mich gewarnt, da war noch keiner da. | sie redet es sich ein, wird am Ende ruhiger |
| `stimme1` | E4 | 0:10,8 | 3.8 s | STIMME | [gentle, certain] Vertrau mir. Ich sag dir, wann du aufmachen kannst. | sanft wie zu einem Kind, kleine Pause nach „mir.“ |
| `stimme2` | E5 | 0:16,5 | 3.0 s | STIMME | [calm, like a good friend] Sie sehen echt aus. Sind sie aber nicht. | beiläufig, „Sind sie aber nicht.“ genauso freundlich |
| `du2` | E5 | 0:20,2 | 1.6 s | DU | [barely a breath, realizing] Die sprechen ja mit. | fast nur Atem |
| `stimme3` | E6 | 0:22,7 | 2.5 s | STIMME | [warm, soothing] Bleib ganz ruhig und hör nur auf meine Stimme. | ganzen Satz sprechen: „Bleib ganz ruhig und hör nur auf meine Stimme.“ Im Film reißt er nach „auf“ ab, „meine Stimme“ braucht nur die Lippen |
| `du3` | E8 | 0:27,8 | 1.7 s | DU | [quiet, determined] Dann wähl ich selbst. | leise, fester Entschluss |
| `du4` | E9 | 0:31,2 | 2.5 s | DU | [whispers, fast, hopeful] Haben Sie mich gerade angerufen? | schnell, erste Hoffnung |
| `notruf0` | E9 | 0:34,4 | 2.8 s | NOTRUF | [awake, clear, factual] Nein. Wir rufen nie unter der 110 an. | „Nein.“ sofort. Der zweite Satz langsam und klar, er steht groß im Bild |
| `du5` | E10 | 0:39,0 | 2.6 s | DU | [barely audible, cold] Und wer steht dann vor meiner Tür? | jedes Wort einzeln |
| `notruf1` | E10 | 0:41,9 | 3.8 s | NOTRUF | [calm, firm] Von uns niemand. Ein Wagen fährt los, acht Minuten. | sachlich, „acht Minuten“ deutlich |
| `notruf2` | E11 | 0:47,6 | 4.0 s | NOTRUF | [very clear, every word] Heute kommen wir mit Blaulicht. Vorher nicht aufmachen! | „Blaulicht“ betont |
| `du6` | E12 | 0:52,9 | 1.9 s | DU | [loud whisper, hopeful] Blaulicht! Sind sie das? | sie glaubt es fast |
| `notruf3` | E12 | 0:56,3 | 2.1 s | NOTRUF | [fast, sharp] Nein. Noch nicht aufmachen! | sofort dazwischen |
| `nachbarin0` | E14 | 1:02,6 | 1.5 s | NACHBARIN | [old, friendly, sleepy, muffled behind a door] Hallo? Ist da wer? | verschlafen, freut sich |
| `du7` | E15 | 1:04,7 | 2.6 s | DU | [whispers, pleading] Meine Nachbarin! Rufen Sie sie an! | flehend, überschlägt sich |
| `notruf4` | E15 | 1:07,6 | 1.7 s | NOTRUF | [fast] Haben Sie die Nummer? | knapp |
| `du8` | E15 | 1:09,6 | 0.6 s | DU | [choked] Nein! | fast ohne Stimme |
| `du9` | E16 | 1:10,5 | 8.9 s | DU | [whispers, urgent, building] Mach ich A: laut rufen und sie warnen? Dann kommen sie zu mir. Oder B: still bleiben? Dann macht sie auf. Schreib es, schnell! | „A“ und „B“ klar und einzeln, „Schreib es, schnell!“ direkt zum Zuschauer |
| `nachbarin1` | E19 | 1:24,6 | 1.7 s | NACHBARIN | [same old voice, far too calm, no emotion] Machen Sie bitte auf! | dieselbe Stimme wie vorher, aber ohne Gefühl. Zwei Münder sprechen es |

## So kommen die echten Längen in den Film
1. Wortzeiten als `anruf110-zeiten.json` neben das Buch legen (Aufbau wie `gondel-zeiten-beispiel.json`).
2. `python3 was-waehlst-du/buecher/anruf110_plan.py` und `… --json <ordner>/plan.json`.
3. Danach alle Einstellungen neu rechnen. „meine Stimme“ gehört nicht in die Zeiten-Datei, die Lippen in E7 laufen dafür von allein.

**Getestet am 31.12. mit erfundenen Zeiten, ohne Stimme:** 8 % schneller (1:24,5), 10 % langsamer (1:34,7) und gemischt (1:27,9). Alle Wörter liegen genau auf der vorgegebenen Zeit, kein Satz läuft aus seiner Einstellung, keine Lücken, kein Untertitel überlappt. Eine Datei mit falschem Wort wurde abgelehnt. **Nicht getestet:** echte Aufnahmen und die Bewegungen mit neuen Längen.

Fest ab Beginn der Einstellung laufen fast alle Bewegungen. Am Wort hängen die Untertitel, alle Lippen, der große Satz in E9, die Hoffnung bei „Blaulicht“ in E11 und in E15 und E16 die Bildwechsel.

## Geräusche
„Sammlung“ = `zentrale/sounds` im privaten Repo, „Horror“ = `klaenge` dort. Nur nach Namen ausgesucht, **noch nichts angehört**. Klangdateien nie in dieses öffentliche Repo legen. „(neu)“ steht in der Liste der fehlenden Geräusche im Buch.

| Bild | Zeit | Datei | Woher | Wozu |
|---|---|---|---|---|
| E1 | 0:00,0 | `faust_tuer_2` | Horror | **Bild 0:** Schlag aufs Türblatt, der Film beginnt damit |
| E1 | 0:00,0 | `alltag-amb_flur` | Sammlung | Hausflur, sehr leise unter dem ganzen Film |
| E2 | 0:01,9 | `raum-trafo_brummen` | Sammlung | Neonröhre, flackert mit |
| E2 | 0:02,0 | `atem_frau` | Horror | ihr Atem am Spion, nah |
| E3 | 0:05,2 | Etagenklingel (neu) | – | **1. Schreck:** schrill, viel zu lang. Zur Not `alltag-tuerklingel` |
| E4 | 0:07,3 | `mensch-herzschlag_handy` | Sammlung | ab hier leise |
| E6 | 0:24,9 | `alltag-taste_klick` | Sammlung | Auflegen. **Die Stimme reißt ab, alles still** |
| E7 | 0:25,2 | `mensch-herzschlag_handy` | Sammlung | **2. Schreck, ohne Ton:** nur das Herz, sonst nichts |
| E8 | 0:28,2 | Tastentöne und Freizeichen (neu) | – | 1 bei 0,62 s, 1 bei 1,18 s, 0 bei 1,72 s, Hörer bei 2,34 s |
| E9 | 0:30,8 | `alltag-handy_ablegen` | Sammlung | Handy steht wieder in der Schale |
| E9 | 0:34,5 | `drone_dunkel` | Horror | der große Satz steht in Stille, danach ein tiefer Ton |
| E10 | 0:39,2 | Altes Holz biegt sich (neu) | – | 1,1 bis 2,6 s, dann bleibt es unter Druck. Dazu `alltag-diele_knarrt` |
| E10 | 0:41,4 | `alltag-stuhl_knarrt` | Sammlung | Schraube dreht sich am Riegel |
| E11 | 0:45,9 | Altes Holz biegt sich (neu) | – | leise weiter, **hört bei „Blaulicht“ auf** |
| E12 | 0:51,9 | Summen aus dem Hals (neu) | – | ganz leise im Takt des blauen Lichts, etwa alle 1,2 s. Keine Sirene, kein Motor |
| E12 | 0:54,8 | – | – | schwarzes Fenster: 1,4 s fast still |
| E13 | 0:58,7 | Summen aus dem Hals (neu) | – | **3. Schreck:** laut, dazu `schreck_schlag_1` (Horror) |
| E14 | 1:01,9 | `alltag-hebelschalter` | Sammlung | Licht bei der Nachbarin, sehr leise |
| E14 | 1:03,1 | Köpfe drehen (neu) | – | ein trockenes Knacken, einmal. Zur Not `biss_knacken_2` (Horror) |
| E15 | 1:04,8 | Altes Holz biegt sich (neu) | – | rückwärts, das Holz geht zurück |
| E15 | 1:08,0 | Dünne Türkette (neu) | – | klappert draußen, fern |
| E16 | 1:10,4 | `mensch-herzrasen_handy` | Sammlung | laut, dazu `geigen_steigen_1` (Horror) bis zum Schluss der Wahl |
| E16 | 1:13,0 | Köpfe drehen (neu) | – | die zwei drehen zugleich die Köpfe, ein Knacken |
| E17 | 1:20,1 | Dünne Türkette (neu) | – | spannt sich. **Danach fast still**, nur Neonröhre und Atem |
| E18 | 1:21,8 | `schritt_stein_2` | Horror | Rennen, beide als ein Donnern, wird lauter |
| E18 | 1:23,3 | Dünne Türkette (neu) | – | **4. und stärkster Schreck:** Kette knallt straff. Dazu `effekt-holz_treffer`, `geigen_reissen_1` und `schrei_verzerrt_1` |
| E19 | 1:23,9 | Dünne Türkette (neu) | – | klirrt nach, die Schraube wackelt |
| E20 | 1:26,5 | `alltag-klingelton` | Sammlung | 110 ruft wieder an, bis zum letzten Bild |
| E20 | 1:26,8 | `schritt_stein_3` | Horror | Schritte donnern heran bis 0,98 s |
| E20 | 1:27,5 | `faust_tuer_4` | Horror | Schlag aufs Türblatt. Der Film endet mitten im Klingeln, die Lippen beginnen |

## Regeln für die Mischung
- Stimme vorn, Musik und Raum in den Sätzen mindestens 18 dB leiser. Spitze höchstens −1 dBTP.
- STIMME und NOTRUF klingen aus dem Handy, dünn. Die STIMME ist dazu ganz leise auch durchs Holz zu hören (E5).
- **Zu zweit, aber ein Klang:** Schritte und Schläge der zwei immer nur einmal, nie doppelt.
- In E7 und am Ende von E17 fast still, nie ganz tot. Davon leben die Schrecke danach.
- Der Film beginnt mit Ton in Bild 0 und endet mitten im Klingeln, ohne Ausblenden.

## Beim großen Rechnen
Das Bild ist seit 31.12. frei (Boss-Chat, b012936). Erst mit echten Stimmen neu rechnen, dann in voller Größe. Dabei noch ändern:
- **E13:** ohne Zunge (schon im Programm geändert). Rachen dunkel, Licht am hellsten ganz hinten und unten, Lippenrand und Gaumen leuchten schwach mit. Standbild ist frei. Noch: rotes Dreieck beim Mann weg, innerer Mundrand glatt statt zackig.
- **E3, halbnah:** Zeigefinger bei beiden sichtbar strecken.
