# Ton für „40 Meter hoch: Der Retter klopft. Mach nicht auf!“

Kanal Horror Stories (8356396). Stand 31.12.2026: **Es gibt noch keinen Ton.** Aufnehmen erst, wenn der Boss-Chat das Zeichen gibt. Nur ElevenLabs, keine andere Stimme, auch nicht zur Probe.

## Stimmen (noch nicht ausgesucht)
| Rolle | Alter | Klang | Sätze | Zeichen | Kennung |
|---|---|---|---|---|---|
| DU | 27 | klar, warm, kann gut flüstern, wird gehetzter | 12 | 511 | offen |
| RETTER | 37 | tief, freundlich, sicher, ohne Eile | 8 | 352 | offen |
| JONAS | 23 | jung, sehr müde | 1 | 28 | offen |

**Ein Durchgang: 891 Zeichen** ohne Regie-Wörter, **1252** mit Regie-Wörtern. Jede Wiederholung kostet noch einmal. Die FRAU spricht nie.

## Sätze mit Regie-Wörtern
Das Wort in Klammern steht vor dem Satz und wird nicht gesprochen. Ob das gewählte Modell es versteht, zuerst an einem kurzen Satz prüfen.

| Datei | Bild | Zeit geplant | Länge geplant | Rolle | Text für die Aufnahme | So klingt es |
|---|---|---|---|---|---|---|
| `retter0` | E1 | 0:00,3 | 2,3 s | RETTER | [shouting, urgent] Bergrettung! Mach die Tür auf! | kräftig, freundlich dringend, gegen den Sturm. „Bergrettung!“ lang, kurze Pause |
| `du0` | E2 | 0:03,5 | 3,4 s | DU | [startled] Nicht aufmachen? Das ist doch die Bergrettung! | liest erst stockend vor, zweiter Satz ungläubig |
| `du1` | E3 | 0:08,6 | 5,1 s | DU | [quiet, tense] Wir hängen vierzig Meter hoch. Seit zwanzig Minuten steht alles still. | leise, zählt auf, müde vom Warten |
| `du2` | E4 | 0:15,2 | 2,0 s | DU | [tender, urgent] Jonas? Nicht einschlafen! | liebevoll, zweiter Satz schärfer |
| `jonas0` | E4 | 0:17,4 | 2,2 s | JONAS | [sleepy, barely audible] Mir ist gar nicht mehr kalt. | fast nur Atem, lächelt dabei |
| `retter1` | E5 | 0:20,3 | 2,7 s | RETTER | [calm, firm] Dein Bruder muss hier raus. Sofort. | ruhig und bestimmt, „Sofort.“ für sich allein |
| `du3` | E6 | 0:24,3 | 2,7 s | DU | [breathless, rushed] Der Notruf ist tot. Mein Handy auch. | gehetzt, zwei Schläge |
| `du4` | E7 | 0:28,1 | 3,1 s | DU | [suspicious] Warum hält die Frau dann den Zettel hoch? | langsam, denkt beim Sprechen |
| `retter2` | E8 | 0:31,6 | 3,2 s | RETTER | [quiet, almost friendly] Frag sie doch, wer die Bahn angehalten hat. | beiläufig, ein kleines Lächeln in der Stimme |
| `du5` | E9 | 0:36,1 | 3,0 s | DU | [loud, incredulous] Waren Sie das? Haben Sie uns angehalten? | laut durchs Glas, zweiter Satz wütend |
| `du6` | E10 | 0:41,3 | 0,9 s | DU | [toneless] Sie nickt. | ohne Ton, begreift es erst |
| `retter3` | E11 | 0:43,4 | 4,0 s | RETTER | [quiet, bitter] Vor zwölf Jahren ist hier einer abgestürzt. Wegen ihr. | zum ersten Mal echt. Vor „Wegen ihr.“ eine Pause |
| `retter4` | E13 | 0:52,1 | 3,1 s | RETTER | [shouting, urgent] Die Klemme rutscht! Zieh den roten Hebel! | laut, drängend, gleich nach dem Ruck |
| `du7` | E14 | 0:55,7 | 2,3 s | DU | [demanding] Machen Sie doch von außen auf! | fordernd, laut |
| `retter5` | E14 | 0:58,3 | 1,8 s | RETTER | [quick, evasive] Das geht nur von innen. | einen Tick zu schnell, dann glatt |
| `du8` | E15 | 1:02,2 | 2,5 s | DU | [desperate] Kommt in zehn Minuten? Wer denn? | liest vor, „Wer denn?“ kippt |
| `retter6` | E16 | 1:05,6 | 6,1 s | RETTER | [gentle] So lange hält er nicht durch. Lass mich rein, und in fünf Minuten liegt er im Warmen. | sanft wie zu einem Kind, sehr ruhig |
| `du9` | E17 | 1:12,9 | 2,5 s | DU | [panicked, voice breaking] Jonas? Jonas! Mach die Augen auf! | erst fragend, dann rufen, letzter Satz bricht |
| `du10` | E19 | 1:20,7 | 4,0 s | DU | [whispers, rushed] Jonas erfriert mir hier. Und einer von den beiden lügt. | geflüstert, zwei Gedanken |
| `du11` | E20 | 1:25,3 | 6,7 s | DU | [whispers, urgent] Mach ich A und öffne die Tür? Oder B, und wir warten und frieren weiter? Schreib es, schnell! | drängend. „A“ und „B“ klar und einzeln, vor „Oder“ kurz Luft |
| `retter7` | E23 | 1:38,2 | 3,1 s | RETTER | [whispers, friendly] Dir ist doch auch kalt. Mach die Tür auf. | ganz nah am Ohr, freundlich, langsam |

Kein Satz überlappt. Pausen dazwischen sind schon eingeplant: vor `jonas0` 0,25 s, vor `retter5` 0,3 s.

## So kommen die Längen in den Film
1. Zu jeder Aufnahme die Wortzeiten holen und als `gondel-zeiten.json` neben dem Buch speichern. Aufbau wie `gondel-zeiten-beispiel.json`: je Satz die Länge der Tondatei und jedes Wort mit Anfang und Ende, in Sekunden ab Beginn der Datei. Ohne Regie-Wörter.
2. `python3 was-waehlst-du/buecher/gondel_plan.py` (Buch) und `… --json <ordner>/plan.json` (Film). Schnitte, Untertitel und Mund richten sich danach.
3. Passt ein Wort nicht zum Buch, fehlt eins oder überlappen Zeiten, bricht das Programm ab und nennt Satz und Wort.

**Getestet am 31.12. mit erfundenen Zeiten, ohne Stimme:** 21 Sätze, mal schneller, mal langsamer. Alle Wörter liegen auf der vorgegebenen Zeit, kein Satz läuft über einen Schnitt, eine Datei mit Fehlern wurde abgelehnt. **Nicht getestet:** echte Aufnahmen und die Bewegungen am Stück.

## Feste Zeiten im Bild
Diese Bewegungen hängen am Anfang der Einstellung, nicht am Wort. Wird ein Satz mehr als etwa 0,3 s länger oder kürzer, hier nachsehen (`horror-figuren/web/film-gondel.js`, Zeile mit der Nummer):

| Bild | Fest ab Beginn der Einstellung | Worauf achten |
|---|---|---|
| E1 | Schläge 0,0 / 0,26 / 0,52 / 1,98 / 2,20 s | die letzten zwei liegen am Satzende |
| E3 | Leiter ab 1,95 s, Gondeln ab etwa 4,2 s | „steht alles still“ auf die Gondeln |
| E6 | Knopf 0,30 und 0,78 s, Schnitt 1,08 s | Klick darauf |
| E8, E9 | Nicken 0,9–1,8 s, Funkgerät sinkt 1,7 s | – |
| E10 | Nicken 1,05 und 2,15 s | „Sie nickt.“ nach dem ersten Nicken |
| E11 | Kamera fliegt 1,9–3,7 s | „Wegen ihr.“ erst bei der FRAU |
| E12 | rutscht 2,12 s, Stopp 2,64 s | Geräusch auf das Bild |
| E15 | Fäuste bis 0,9 s, Zettel 1,4–1,75 s | Satz beginnt erst danach |
| E16 | sieht DU an 1,7 s, JONAS 4,4 s, DU 5,6 s | – |
| E17 | Kopf rutscht 0,25 s, Hand an der Wange 0,85 s | „Jonas?“ gleich danach |
| E21 | weiß 0,4 s, Schnee rutscht 0,95–1,8 s | Stille |
| E22 | Hände 0,067 s, Gesicht 0,2 s | Schlag genau auf 0,067 s |

Am Wort hängen schon: E2 (Blick zur Tür), E4 (Lächeln bei „nicht mehr kalt“), E14 (Blick zum Griff, Hand weg), E19 (Gesicht), E20 (A, B und die Nahaufnahmen), E23 („A oder B?“ nach dem Satz).

## Geräusche
„Sammlung“ = `zentrale/sounds/<Datei>.mp3` im privaten Repo. „Horror“ = `klaenge/<Datei>.ogg` im selben Repo, Branch `claude/affectionate-gates-2uiy6z`. Alle Namen unten sind mit den beiden Listen verglichen, sie sind da. **Klangdateien nie in dieses öffentliche Repo legen.** Alles ist nur nach dem Namen ausgesucht, **noch nichts angehört**.

| Bild | Zeit | Datei | Woher | Wozu |
|---|---|---|---|---|
| E1 | 0:00,0 | `raum-sturmwind` | Sammlung | Sturm, innen dumpf. Läuft unter allen Kabinenbildern, weich überblenden |
| E1 | 0:00,0 | `klopfen` | Horror | **1. Schreck:** drei Schläge bei 0,0 / 0,26 / 0,52 s, dann zwei bei 1,98 und 2,20 s. Hart, trocken, laut. Besser neu machen (Knöchel auf dickem Glas) |
| E1 | 0:00,1 | `mensch-einatmen_schreck_frau` | Sammlung | DU erschrickt |
| E2 | 0:02,9 | `papier` | Horror | Zettel klatscht drüben ans Glas, dumpf |
| E3 | 0:07,4 | `turm_sturm` | Horror | Sturm voll und offen |
| E3 | 0:09,4 | `effekt-wind` | Sammlung | Kamera steigt die Leiter hoch |
| E3 | 0:13,0 | `mast_aechzt_1` | Horror | Stütze und Seil ächzen |
| E4 | 0:14,7 | `alltag-stoff_wolle` | Sammlung | DU reibt seinen Arm, im Takt der Hände |
| E4 | 0:14,9 | `mensch-zaehneklappern` | Sammlung | nur DU, nicht JONAS |
| E4 | 0:13,7 | `herzschlag_handy` | Horror | ab hier bis E21, Schlag für Schlag: in den Pausen laut und vorn, mit der Angst schneller, nach dem Schreck ruhiger, unter Sätzen leise |
| E5 | 0:20,1 | `holz_frost_1` | Horror | Eis wächst unter seiner Hand, ganz fein |
| E6 | 0:23,7 | `alltag-taste_klick` | Sammlung | Notruf, leer. Noch einmal bei 0,78 s |
| E6 | 0:24,8 | `alltag-stoff_jacke` | Sammlung | sie dreht sich um, holt das Handy hoch |
| E7 | 0:28,0 | `turm_eisen_knarrt` | Horror | Kabine knarrt |
| E8 | 0:31,5 | `raum-sturmwind` | Sammlung | eine Bö mehr, sonst nur sein Satz |
| E9 | 0:35,2 | `funk_1` | Horror | rauscht ganz fern, bricht bei 1,7 s ab |
| E10 | 0:39,5 | – | – | alles leiser, nur Herz und Wind |
| E11 | 0:42,9 | `wind` | Horror | zieht nach unten weg |
| E11 | 0:43,2 | `drone_dunkel` | Horror | tiefer Ton beginnt, endet mit E11 |
| E12 | 0:49,3 | `turm_eisen_knarrt` | Horror | er verlagert sein Gewicht |
| E12 | 0:50,3 | `effekt-schnur_sirrt` | Sammlung | Klemme rutscht übers Seil, wird lauter. Besser neu machen |
| E12 | 0:50,8 | `aufzug_ruck_1` | Horror | **2. Schreck:** harter Stopp, dazu `schlag_tief` (Horror) |
| E12 | 0:50,9 | `alltag-sand_schieben` | Sammlung | Schnee fällt vom Dach |
| E13 | 0:51,9 | `klopfen` | Horror | schnell: 0,1 / 0,36 / 1,5 / 1,76 s |
| E13 | 0:52,1 | `turm_eisen_knarrt` | Horror | Kabine schwingt nach |
| E14 | 0:55,5 | – | – | keine Extrageräusche. Nur Sturm und Herz, damit man auf den Griff schaut |
| E15 | 1:00,5 | `effekt-faust_kunststoff` | Sammlung | **3. Schreck:** Fäuste drüben, 0,05 / 0,32 / 0,60 / 0,86 s, dumpf |
| E15 | 1:00,5 | `alltag-glas_wischen` | Sammlung | DU reibt mit dem Ärmel |
| E15 | 1:02,0 | `papier` | Horror | zweiter Zettel |
| E15 | 1:02,4 | `holz_frost_1` | Horror | Eis wächst |
| E16 | 1:05,4 | `turm_klopfen` | Horror | ein Finger tippt, alle 0,82 s, leise. Herz im selben Takt |
| E17 | 1:12,6 | `alltag-stoff_jacke_2` | Sammlung | sein Kopf rutscht, sie fängt ihn |
| E17 | 1:15,5 | `frau_schluchzt` | Horror | einmal, leise |
| E18 | 1:17,0 | `turm_sturm` | Horror | Sturm voll |
| E18 | 1:17,3 | `effekt-faust_kunststoff` | Sammlung | FRAU schlägt ans Fenster, weit weg |
| E18 | 1:18,7 | `aufzug_ruck_2` | Horror | kurzer Ruck |
| E18 | 1:17,2 | `geigen_steigen_1` | Horror | Geigen beginnen |
| E19 | 1:21,3 | `alltag-hebelschalter` | Sammlung | ihre Finger am Hebel, nur anklicken |
| E20 | 1:25,3 | `klopfen` | Horror | wird schneller: alle 0,85 s bis alle 0,36 s |
| E20 | 1:25,1 | `geigen_steigen_2` | Horror | steigt über die ganze Wahl |
| E20 | 1:26,1 | `spannung_steigt` | Horror | ein Ton steigt an |
| E21 | 1:33,7 | `raum-sturm` | Sammlung | Böe wie eine Wand, bei 0,4 s **Klopfen und Musik weg** |
| E21 | 1:34,6 | `alltag-sand_schieben` | Sammlung | Schnee rutscht über das Glas |
| E21 | 1:35,4 | `atem_frau` | Horror | ein Ausatmen, sonst fast still |
| E22 | 1:36,3 | `schreck_schlag_1` | Horror | **4. und stärkster Schreck.** Genau auf dem dritten Bild, alle vier zusammen |
| E22 | 1:36,3 | `schrei_verzerrt_1` | Horror | dazu |
| E22 | 1:36,3 | `geigen_reissen_1` | Horror | dazu |
| E22 | 1:36,3 | `glas_zerbricht_1` | Horror | dazu, kurz: Eis springt weg (die Scheibe bleibt ganz) |
| E22 | 1:36,8 | – | – | Schläge klingen aus, nur Wind |
| E23 | 1:37,8 | `drone_dunkel` | Horror | sehr leise unter seinem Satz |
| E23 | 1:38,4 | `holz_frost_1` | Horror | Eis wächst zu |
| E23 | 1:41,7 | `klopfen` | Horror | ein einzelnes Klopfen, wie am Anfang. Letzter Ton |

**Vielleicht neu machen** (erst mit Erlaubnis): Knöchel auf dickem Kabinenglas (Leitgeräusch), Klemme rutscht auf Stahlseil und stoppt hart, Eis wächst auf Glas.

## Regeln für die Mischung
- Stimmen vorn, Musik und Raum in den Sätzen mindestens 18 dB leiser, in Pausen mindestens 14 dB leiser.
- RETTER klingt durchs Glas leicht dumpf, in E23 trocken und ganz nah. In E3, E11, E12, E18 ist der Sturm offen, innen dumpf.
- Der RETTER atmet nie hörbar. Das ist Absicht.
- Vor E22 rund 1,8 s fast still. E22 ist der lauteste Moment.
- Prüfen: `python3 horror-figuren/film/schreckton.py pruefe <video> 0.0 50.8 60.5 96.3` (Zeiten nach der Aufnahme anpassen).
