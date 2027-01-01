# Ton für „„Ihre Begleitung hat schon bezahlt.“ Ich bin allein.“ (Kennwort tankstelle)

Kanal Horror Stories (@horror.storys_22). **Es gibt noch keinen Ton, der Film ist stumm.** Aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs, keine andere Stimme.

## Stimmen (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen |
|---|---|---|---|---|
| KASSIERER | 45, Mann | müde, höflich, leise, nah am Mikrofon; er hat Angst und versteckt sie | 22 | 589 |
| MANN DRAUSSEN | um 55, Mann | rau, laut, außer Atem; beim Mischen dumpf machen, als käme er durch eine Scheibe | 5 | 143 |

Die zwei Stimmen müssen sich klar unterscheiden. **Keiner darf böse klingen:** Beide wollen dich retten. Du sagst nie etwas, das Wesen spricht nicht.

**Ein Durchgang: 732 Zeichen** ohne Regie-Wörter, 1193 mit Regie-Wörtern.

## Sprechertext mit Regie-Wörtern
| Datei | Bild | Zeit geplant | Länge | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|
| `uwe0` | E1 | 0:00,1 | 2.6 s | [calm, tired, polite] Ihre Begleitung hat schon bezahlt. | freundlich und müde, wie jeden Satz an der Kasse; **nicht** unheimlich |
| `uwe1` | E2 | 0:03,5 | 1.5 s | [calm] Da. In Ihrem Auto. | nach „Da.“ eine kleine Pause |
| `uwe2` | E3 | 0:06,2 | 2.7 s | [almost kind] Er winkt Ihnen schon die ganze Zeit. | fast nett |
| `uwe3` | E4 | 0:10,4 | 3.1 s | [quiet, lips barely moving] Nicht umdrehen. Tun Sie, als wäre nichts. | ganz nah, gepresst; „Nicht umdrehen“ langsam |
| `uwe4` | E5 | 0:14,8 | 2.7 s | [normal voice, a bit too loud] Nehmen Sie den Kaffee. Ich rufe an. | er spielt normal |
| `uwe5` | E6 | 0:18,6 | 2.3 s | [quiet] Kein Ton. Die Leitung ist tot. | nach „Kein Ton.“ hört er noch einmal hin |
| `uwe6` | E7 | 0:22,5 | 2.0 s | [whispers] Trinken Sie. Ganz normal. | beruhigend, aber er schluckt |
| `uwe7` | E8 | 0:26,3 | 1.7 s | [quiet] Damit hat er bezahlt. | ohne Betonung |
| `uwe8` | E10 | 0:32,7 | 1.7 s | [too friendly] Steht da etwas drauf? | das Lächeln ist zu hören |
| `uwe9` | E11 | 0:36,0 | 1.4 s | [too friendly, slow] Suchen Sie etwas? | gleich freundlich, eine Spur schärfer |
| `uwe10` | E12 | 0:39,5 | 2.0 s | [flat] Jetzt ist er ausgestiegen. | ohne Betonung, genau das ist schlimm |
| `mann0` | E14 | 0:44,0 | 2.2 s | [shouting, muffled] Ich bin Uwe! Kommen Sie raus! | laut, dumpf durch das Glas |
| `uwe11` | E15 | 0:47,1 | 2.0 s | [short, flat] Den Mann kenne ich nicht. | zu schnell geantwortet |
| `mann1` | E16 | 0:50,6 | 2.8 s | [shouting, urgent] Der Mann da drin arbeitet hier nicht! | schnell, dumpf |
| `uwe12` | E17 | 0:54,4 | 1.8 s | [tired] Das sagt er jede Nacht. | seufzt fast |
| `mann2` | E18 | 0:57,2 | 3.0 s | [shouting, angry] Er hat keinen Schlüssel! Fragen Sie ihn! | wütend aus Angst |
| `uwe13` | E19 | 1:01,9 | 1.6 s | [calm, smiling] Ich brauche keinen. | erst nach einer zu langen Pause |
| `uwe14` | E20 | 1:04,3 | 3.1 s | [calm, explaining] Um Mitternacht geht die Tür von selbst zu. | wie eine Hausregel |
| `uwe15` | E20 | 1:07,7 | 2.2 s | [calm] Dann kommt keiner mehr rein. | nickt dabei |
| `uwe16` | E20 | 1:10,4 | 1.4 s | [serious, quiet] Und keiner raus. | das Lächeln ist weg |
| `uwe17` | E22 | 1:15,6 | 2.1 s | [whispers] Sehen Sie? Er will nur Sie. | nah, verschwörerisch |
| `uwe18` | E22 | 1:18,1 | 2.5 s | [insistent, quiet] Er saß in Ihrem Auto. Nicht ich. | „Nicht ich“ betont |
| `uwe19` | E23 | 1:21,7 | 1.8 s | [barely audible, terrified breath] Bitte. Nicht umdrehen. | nur noch Luft |
| `mann3` | E24 | 1:24,9 | 1.8 s | [shouting, voice breaking] Sehen Sie es nicht an! | die Stimme kippt |
| `mann4` | E25 | 1:27,3 | 1.3 s | [screaming, desperate] Raus da! Jetzt! | er schlägt dabei dreimal gegen das Glas |
| `uwe20` | E26 | 1:29,1 | 2.7 s | [pleading, quiet] Bleiben Sie bei mir. Hier ist Licht. | zum ersten Mal ehrlich |
| `uwe21` | E27 | 1:32,5 | 1.3 s | [quiet, pleading] Was machen Sie? | langsam, danach nichts mehr |

Beide bleiben den ganzen Film beim „Sie“.

## So kommen die echten Längen in den Film
1. Wortzeiten als `k1-tankstelle-zeiten.json` neben das Buch legen.
2. `python3 buecher/k1_tankstelle_plan.py` und `… --json <ordner>/plan.json`.
3. Danach alle Einstellungen neu rechnen. Die Uhr im Bild rechnet sich selbst neu, sie springt immer genau mit dem Riegel auf 0:00:00.

Geprüft mit einer erfundenen Zeitendatei (jeder Satz 15 % länger): Film 1:52,3 statt 1:43,7, kein Satz läuft aus seiner Einstellung, von jeder Einstellung ein Bild kurz vor Schluss angesehen, Uhr und Untertitel passen.

## Geräusche
S = Sammlung `zentrale/sounds` im privaten Repo, H = Horror-Sammlung `klaenge/` im privaten Repo. Nach Namen und Beschreibung ausgesucht, **noch nichts angehört**. Klangdateien nie in dieses öffentliche Repo legen. Stärke: 100 % = so laut wie die Stimme des Kassierers. Keine Musik.

**Das Wichtigste:** Was hinter dir steht, hört man nur, es erwähnt keiner. Alle Atemgeräusche kommen **von hinten**. Um 0:00 Uhr reißt alles ab.

| Bild | Zeit | Datei | Woher | Stärke | Wozu |
|---|---|---|---|---|---|
| E1 | 0:00,0 | `alltag-ladenglocke`, **zweimal** (das zweite Mal 0,7 s später, leiser) | S | 55 % | Hinweis: Nach dir kommt noch etwas herein |
| E1 | 0:00,0 | `raum-regen_draussen`, dumpf | S | 14 % | Regen draußen, läuft bis 0:00 Uhr im Film durch |
| E1 | 0:00,0 | `spannung_teppich_1` | H | 10 % | tiefes Summen der Kühlung, vor jedem Schreck ganz weg |
| E1 | 0:00,3 | `alltag-schluessel` | S | 45 % | dein Schlüssel auf der Theke |
| E2 | 0:03,5 | `alltag-putzwagen_quietscht`, ganz kurz | S | 30 % | der Arm vom Bildschirm dreht sich |
| E3 | 0:05,6 | leises Bildrauschen | – | 12 % | Kamerabild, bei jedem Bildschirm gleich |
| E4 | 0:10,1 | Regen und Summen halb so laut | – | – | es wird eng, man hört ihn schlucken |
| E5 | 0:15,0 | `alltag-papier_schieben` | S | 40 % | der Becher rutscht über die Theke |
| E6 | 0:18,1 | kurz `110-freizeichen`, bricht nach 0,2 s ab | S | 20 % | Hörer am Ohr, dann tot |
| E7 | 0:22,1 | `alltag-klopf_innen`, sehr tief und dumpf, **zu jedem Ring im Kaffee einer** | S | 30 % bis 45 % | Schritte, die keiner erwähnt |
| E8 | 0:26,3 | `alltag-papier_leicht` | S | 45 % | der Schein |
| E9 | 0:29,0 | `alltag-papier_leicht` | S | 50 % | du drehst den Schein um |
| E9 | 0:29,4 | `reel-klang_klavier_a` | S | 40 % | du liest den Zettel |
| E9 | 0:30,5 | `atem_schacht_1`, dicht hinter dir | H | 22 % | der zweite Schatten, Hinweis |
| E10 | 0:34,7 | nichts | – | – | er lächelt, kein Ton darunter |
| E11 | 0:36,4 | `alltag-wassertropfen` | S | 45 % | die Schuhe |
| E12 | 0:38,6 | `reel-klang_uebergang_am` | S | 45 % | der Sitz ist leer |
| E12 | 0:41,6 | **Stille** | – | – | 0,7 s, auch der Regen ist weg |
| E13 | 0:42,3 | `schreck_schlag_1`, `alltag-klopf_innen` hart, `reel-bass_einschlag` | S, H | **115 %** | **1. Schreck:** die Hand knallt auf die Scheibe; genau auf das Bild legen |
| E14 | 0:43,9 | `raum-regen_draussen`, lauter | S | 25 % | er steht im Regen |
| E16 | 0:50,7 | `herz_schneller_1` | H | 20 % | Herzschlag beginnt |
| E17 | 0:53,8 | `alltag-glas_wischen`, im Takt des Lappens | S | 30 % | er wischt immer dieselbe Stelle |
| E18 | 0:57,3 | `alltag-schluessel`, drei- bis viermal | S | 55 % | der Bund klirrt am Glas |
| E19 | 1:00,8 | nur `alltag-uhr_tickt` | S | 45 % | die Pause, in der er keine Antwort hat |
| E20 | 1:04,0 | `alltag-uhr_tickt` | S | 25 % | tickt ab jetzt bis 0:00 |
| E21 | 1:12,2 | fast nichts, nur Regen | S | 15 % | sein Finger geht von dir nach oben |
| E21 | 1:13,5 | `atem_schacht_1`, über dir | H | 35 % | wohin er zeigt, da atmet es |
| E23 | 1:21,4 | `atem_schacht_1`, näher und höher | H | 45 % | es richtet sich auf |
| E24 | 1:24,7 | `reel-klang_anstieg_am` | S | 45 % | zieht bis E26 hoch |
| E25 | 1:27,4 | `alltag-klopf_innen` hart, dreimal (0,16 s, 0,62 s und 1,12 s nach dem Schnitt) | S | 75 % | er schlägt gegen die Scheibe |
| E26 | 1:29,0 | `herz_schneller_2` | H | 40 % | bis zur Wahl dichter |
| E27 | 1:33,8 | `reel-metall_anstieg` | S | 45 % | A erscheint, kurz danach B; reißt mit 0:00 ab |
| E28 | 1:37,1 | `effekt-eisenriegel_1`, kurz | S | **90 %** | **Klack.** Uhr, Regen, Herz und Geigen reißen ab |
| E28 | 1:37,4 | **Stille** | – | – | gar nichts bis zum Kamerabild |
| E29 | 1:38,7 | ein kurzes Knacken vom Bildschirm | – | 30 % | Kamera 2 springt an |
| E29 | 1:39,0 | nur `atem_schacht_1`, ganz nah an beiden Ohren | H | 25 % | man sieht es hinter dir |
| E29 | 1:40,4 | `knochen_brechen_1`, sehr leise und langsam | H | 35 % | sein Hals dreht sich zur Kamera |
| E29 | 1:41,6 | **alles weg** | – | – | 0,7 Sekunden gar nichts |
| E30 | 1:42,3 | `effekt-wisch_schnell` | S | 70 % | dein Blick reißt herum |
| E30 | 1:42,4 | `schreck_schlag_2`, `geigen_reissen_2`, `reel-bass_einschlag` | S, H | **130 %** | **letzter Schreck:** es steht vor dir |
| E30 | 1:42,6 | `schrei_verzerrt_2`, `einatmen_nass_1`, `alltag-papier_zerreissen` tief | S, H | **140 %** | die Haut über dem Mund reißt auf, **der lauteste Moment im Film**; hart abgeschnitten mit dem letzten Bild |

**Schreckmomente:** drei, 0:42,3 (Scheibe), 1:37,1 (Riegel) und 1:42,4 (Gesicht). Der letzte ist der stärkste. Davor ist jedes Mal wirklich nichts zu hören. Danach `python3 film/schreckton.py pruefe <video> 42.3 102.4`.
