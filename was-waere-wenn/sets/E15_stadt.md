# Folge 15 „Montag“: Kulisse `e15_stadt`

Eine Welt, eine Straße längs x, Meter, x rechts, y hinten, z hoch. Links die Ladenstraße (Bausteine `e10_strasse`), ab x 17 die Wohnstraße (Bausteine `strasse`), rechts am Ende Damm, Fluss, Brücke mit Messstab. Straße eben: Gehweg z 0 (±1 cm), Fahrbahn z etwa −0,03 (±3 cm). Kamera nur nach hinten (+y) oder schräg längs; die Südseite ist auch bebaut (Gruppe `SUED`, `sued(False)` blendet sie für die Kamera aus).

**Blauer Strich:** `STRICH_Z = 2.70` (Mitte), 10 cm breit, auf allen Fassaden. Er steckt im Putz-Stoff und hängt nur an der Welthöhe, ist also überall exakt gleich hoch. Abgeblättert, keine Beschriftung.
**Messstab:** Null bei z −1,30, darum liegt die rote 4 genau auf der Höhe des blauen Strichs (z 2,70). Der Fluss steht hinter dem Damm (Krone z 3,1) höher als die Stadt. **Unterkante** der Marke = Pegelhöhe.

## Ansichten (`--view`, immer angeben)
| Ansicht | Straße | Pegel, Wasser z am Stab | gemalte Striche |
|---|---|---|---|
| `so` | trocken, grau, Lampen an | 0,8 m, −0,50 | nur rote 4 |
| `mo` | matt nass, wenige kleine Pfützen | 1 m, −0,30 | 1 |
| `di` | mehr Pfützen, der Rinnstein läuft | 2 m, 0,70 | 1, 2 |
| `mi` | Pfützen größer, zum Teil verbunden | 3 m, 1,70 | 1, 2, 3 |
| `do` | Fahrbahn unter einem dünnen klaren Film (z −0,014, 1 bis 3 cm), Pflaster und Bordstein sichtbar, Rinnstein läuft stark; Gehweg frei, viele Pfützen | 3,9 m, 2,60 | 1, 2, 3 (unter Wasser) |
| `rot` | wie `do` | 4 m, 2,70 | 1, 2, 3 (unter Wasser) |
| `gut` | Sonne von links vorn, trocken | 0,8 m, −0,50 | 1, 2, 3 |
| `flut` | Nacht, Wasser überall z 2,70, Mitte des Strichs; obere Hälfte bleibt sichtbar | 4 m, 2,70 | nur rote 4 |

Die Geometrie ist in allen Ansichten gleich, nur Wasser, Marken, Himmel und Lampen wechseln: gleiche Fahrt in zwei Ansichten rechnen und überblenden. Was aus einem schon überspülten Strich wird, sieht man nicht: Am Dienstag steht die 1 unter Wasser, neu im Bild ist je Tag nur die neue Zahl.
**Aus der Engine:** Regen, Ringe auf den Pfützen, Dampf, treibendes Bett, Leiter, Löschfahrzeug, Katze, Lose, alle Leute.

## Fahrten
In der Grundansicht heißt die Fahrt `d_name`, in jeder anderen `d_name_<ansicht>`: `--view di --fahrt d_stab_di`, `--view mo --fahrt d_flut_mo`. Jede Fahrt geht in jeder Ansicht. `--fahrt alle` rechnet die in `ALLE` genannten.
| Fahrt | Grundansicht | wer wo steht |
|---|---|---|
| `d_regen` | mo | DU rennt aus der Praxistür (8,6, 3,0), bleibt bei (10,9, 0,9) stehen, dahinter freie Hauswand mit Strich |
| `d_tasche` | mo | DU gleiche Stelle, Hüfte und Tasche nah (z 0,5 bis 0,85) |
| `d_flut` | flut | gleiche Hauswand, gleiche Richtung, Kamera z 4,2 über dem Wasser. Für den Schnitt aus dem Heute: `d_flut_mo` |
| `d_flutlang` | flut | Wohnstraße entlang über dem Wasser; Gegenstück `d_flutlang_do` (07 Z10 und Z11) |
| `d_flug` | mo | 7:00, sechs Haustüren, Leute an `vor3`…`vor15` |
| `d_tuer` | mo | Haustür Nr. 7, Briefschlitz z 1,10 |
| `d_fragen` | mo | DU (1,5, 0,75), Mann (2,55, 1,2) hält die Hand auf etwa 2,2 m: im Bild vor dem Strich; rechts das Minigolf-Plakat |
| `d_schlange` | mo | acht Wartende von `schlange1` (Tür Friseur) nach links |
| `d_katze` | di | Katze auf `ast`, Feuerwehr (32,2, 1,9), DU (30,0, 1,1) |
| `d_leiter` | di | Leiter an Haus 9, Spitze am Strich, Quast (37,45, 3,2), DU (39,6, 2,6) |
| `d_zurueck` | di | beginnt bei der Leiter, fährt zurück und hinauf, ganze Straße |
| `d_stab` | mo | Messstab; dazu `_di _mi _do _rot _gut` mit derselben Kamera |
| `d_stabhoch` | mi | von der 3 hinauf zur roten 4 (nur bis Pegel 3 m, sonst ist die Kamera unter Wasser) |
| `d_stabrot` | do | nah auf die rote 4 bei 3,90 m, `d_stabrot_rot` bei 4 m |
| `d_kreis` | mi | Gespräch vor Haus 11, (43,1, 1,5) und (44,1, 1,5) |

`flut` nur mit `d_flut` und `d_flutlang` (und `d_stab`), alle anderen Kameras liegen unter 2,70 m.

## Anker (Namen für `welt` und `zu`)
- Laden: `praxistuer` (8,6, 3,0), `du_drin` (8,6, 3,7), `du_regen` (10,9, 0,9), `wand_strich` (11,2, 3,0, 2,70), `friseurtuer` (−3,6, 3,0), `schlange1`…`schlange8` (−4,55…−10,85, y ≈ 1,9), `fragen_du`, `fragen_hand`, `fragen3`, `fragen4`, `plakat` (3,95, 1,34, 1,5). Die Praxistür steht 24° nach innen offen, Tür 1,06 × 2,2 m.
- Wohnhäuser Nord, Front y 4,6: `tuer3` x 22,0 · `tuer7` 30,7 · `tuer9` 34,5 · `tuer11` 43,6 · `tuer13` 48,8 · `tuer15` 57,4 (Schwelle z 0,15). `schlitz<nr>` = Briefschlitz, Mitte (x, 4,58, 1,10), Öffnung 32 × 5,5 cm, `vor<nr>` = Standplatz (x, 3,6). Südseite gerade Nummern 2 bis 12, Front y −9,4.
- Katze und Leiter: `baum` (33,05, 3,35), `ast` (30,75, 2,35, 3,33) = Oberkante, `leiterfuss` (38,55, 3,72, 0), `leiterspitze` (38,55, 4,57, 2,70), `loeschwagen` (34,6, −2,4), Fahrbahn y −5,2…0 frei. `E15_LEITER=1` stellt eine einfache Leiter fest in die Kulisse.
- Fluss: `stab` (74, −4,66, −1,30) = Null, `stab4` (74, −4,66, 2,70), `wasser_fluss` = Wasser der Ansicht am Stab. Treibendes Bett: `bett_von` (−4, −1,6, 2,70) nach `bett_bis` (24, −2,6, 2,70), bei `d_flut` quer durchs Bild.
- Laternen (Licht z 3,7): x −34,6, −20,2, −10,35, 14,4 (y 2,6), 25,55, 47,0, 54,0 (y 0,55).

Probebogen mit Testpuppen wie in `E11.md`: `E11_PROBE=<ordner> E11_BILDER=enden|alle python3 sets/e15_stadt.py --view di --fahrt d_katze,d_leiter`. Aufbau rund 35 s je Ansicht.

## Vorschlag für BODEN in engine/fahrt.js (nicht eingetragen)
`e15_stadt: { rgb: [30, 26, 44], schlag: .3, kontakt: .74 }, e15_stadt_gut: { rgb: [34, 24, 58], schlag: .54, kontakt: .74 }, e15_stadt_flut: { rgb: [10, 14, 36], schlag: 0, kontakt: .3 }`
**Fußhöhe:** in allen Ansichten von heute gleich, auch `do` und `rot`: Gehweg z 0, Fahrbahn z −0,03. Auf der Fahrbahn reicht der Film in `do`/`rot` nur bis an die Sohle, keine Füße unter Wasser mehr.

**Licht:** Fenster und Läden leuchten zum Teil, warm und kalt gemischt (Friseur und Spielzeug kalt, Bücher und Angelbedarf fast dunkel). Laternen haben Hof und schwachen Lichtkegel (nicht in `gut`); sie zählen nicht zur Tiefe, eine Figur dahinter bekommt keinen Schein. Nur die Pfützen spiegeln, das Pflaster ist matt nass.
