# e15_klein (Folge 15): kleine Orte, je Ansicht eine eigene Welt

Meter, x rechts, y nach hinten, z hoch. Vorschau: `python3 sets/e15_klein.py --view <ansicht>` (`E15_BLICK=x,y,z,zx,zy,zz,linse` = freier Blick). Fahrt: `python3 sets/e15_klein.py --view <ansicht> --fahrt <ansicht>_<id> [--final]`. Proben mit Testpuppen: `E11_PROBE=<ordner>`, dazu `E11_EINS=1`, `E11_LEER=1`, `E11_PX=960` (siehe E11.md).
Der Kulissenname in der Engine ist `e15_klein_<fahrt>`, z. B. `{ fahrt: 'e15_klein_haustuer_sitz' }`.

**Alle Koordinaten stehen auch als Anker in `fahrt.json`.** Fensterscheiben: Anker `scheibe1_lu`, `_ru`, `_ro`, `_lo` (links unten, rechts unten, rechts oben, links oben, von innen gesehen), Zählung unten links, unten rechts, oben links, oben rechts. Tropfen dort malen. Draußen steht überall der blaue Strich 2,70 m über der Straße.

| Ansicht | Scheibe | links unten | rechts oben |
|---|---|---|---|
| haustuer (rechts neben der Tür) | `scheibe1` | (0,85, 0,13, 0,99) | (1,21, 0,13, 1,48) |
| haustuer (rechts neben der Tür) | `scheibe2` | (0,85, 0,13, 1,52) | (1,21, 0,13, 2,00) |
| geburtstag, geburtstagr | `scheibe1` | (0,50, 2,03, 0,93) | (1,11, 2,03, 1,74) |
| geburtstag, geburtstagr | `scheibe2` | (1,25, 2,03, 0,93) | (1,86, 2,03, 1,74) |
| geburtstag, geburtstagr | `scheibe3` | (0,50, 2,03, 1,79) | (1,11, 2,03, 2,13) |
| geburtstag, geburtstagr | `scheibe4` | (1,25, 2,03, 1,79) | (1,86, 2,03, 2,13) |
| feuerzimmer | `scheibe1` | (−1,20, 0,06, 0,96) | (−0,69, 0,06, 1,70) |
| feuerzimmer | `scheibe2` | (−0,55, 0,06, 0,96) | (−0,04, 0,06, 1,70) |
| feuerzimmer | `scheibe3` | (−1,20, 0,06, 1,74) | (−0,69, 0,06, 2,06) |
| feuerzimmer | `scheibe4` | (−0,55, 0,06, 1,74) | (−0,04, 0,06, 2,06) |
| rathaus | `fenster1_scheibe1` | (−3,25, 2,46, 1,02) | (−2,77, 2,46, 2,28) |
| rathaus | `fenster1_scheibe2` | (−2,63, 2,46, 1,02) | (−2,15, 2,46, 2,28) |
| rathaus | `fenster1_scheibe3` | (−3,25, 2,46, 2,33) | (−2,77, 2,46, 2,88) |
| rathaus | `fenster1_scheibe4` | (−2,63, 2,46, 2,33) | (−2,15, 2,46, 2,88) |
| rathaus | `fenster2_scheibe1` | (−0,56, 2,46, 1,02) | (−0,07, 2,46, 2,28) |
| rathaus | `fenster2_scheibe2` | (0,07, 2,46, 1,02) | (0,56, 2,46, 2,28) |
| rathaus | `fenster2_scheibe3` | (−0,56, 2,46, 2,33) | (−0,07, 2,46, 2,88) |
| rathaus | `fenster2_scheibe4` | (0,07, 2,46, 2,33) | (0,56, 2,46, 2,88) |
| rathaus | `fenster3_scheibe1` | (2,15, 2,46, 1,02) | (2,63, 2,46, 2,28) |
| rathaus | `fenster3_scheibe2` | (2,77, 2,46, 1,02) | (3,25, 2,46, 2,28) |
| rathaus | `fenster3_scheibe3` | (2,15, 2,46, 2,33) | (2,63, 2,46, 2,88) |
| rathaus | `fenster3_scheibe4` | (2,77, 2,46, 2,33) | (3,25, 2,46, 2,88) |

Alle Scheiben sind senkrecht und rechteckig (y gleich), die anderen beiden Ecken ergeben sich daraus. Dazu im Türblatt der Haustür Milchglas x ±0,19, z 1,30…1,84.

## haustuer (Kap. 03, Z2)
Regenmorgen. Flur x −1,35…1,5, y −5…0, Tür in der Wand y 0, Innenseite schaut nach −y.
- **Briefschlitz** `schlitz`: Mitte (0, −0,034, 0,72), Öffnung 0,34 × 0,062, echtes Loch mit Bürste.
- **Klappe**, Gruppe `klappe`: Messing, 0,358 × 0,08, Scharnier oben `klappe_scharnier` (0, −0,034, 0,763). Für die Bewegung: `haustuer_schlitz` (Klappe zu) und `haustuer_schlitzauf` (ohne Klappe) sind **dieselbe Kamera**. Offen: `schlitzauf` nehmen, Klappe malen und Los durchschieben. In `sitz` ist die Klappe eingebaut, dort klein übermalen.
- **Wanduhr ohne Zeiger** `uhr`: linke Wand, Mitte (−1,298, −0,62, 1,52), schaut nach +x, Zifferblatt Radius 0,17.
- DU am Boden `du` (0, −1,32, 0), Blick 90. Fußmatte (0, −0,42), Oberkante 0,021, 0,86 × 0,5. Das Los landet bei `los_unten` (0, −0,3, 0,022).
- Fahrten: `haustuer_sitz` Halbprofil, Uhr und Schlitz im Bild · `haustuer_schlitz`, `haustuer_schlitzauf` nah · `haustuer_gegen` von der Tür auf DU, frontal (Türwand dafür ausgeblendet).

## geburtstag / geburtstagr (Kap. 03, Z1)
Dasselbe Esszimmer, gleiche Geometrie und Kamera: `geburtstag` = noch trocken, `geburtstagr` = grauer Regenhimmel. Gleiche Fahrt in beiden rechnen und überblenden, wenn der Regen anfängt.
- Tisch rund, Mitte (0, 0), Radius 0,62, Platte 0,75. **Kuchenplatz** `kuchen` (0, 0, 0,7515), frei bis Radius 0,23.
- DU `du` (0, 0,82, 0,013) hinter dem Tisch, Blick −90. Mama `mama` (−0,95, 0,75), Opa `opa` (0,95, 0,85). Serviettenstapel `serviette` (−0,42, 0,02, 0,77).
- Blender-Kuchen (Gruppe `kuchen`) mit zehn Kerzen, Höhe bis z 1,02: Dochtspitzen `kerze1`…`kerze10`, Flammen malt die Engine.
- Fahrten (jeweils auch `geburtstagr_…`): `geburtstag_nah` und `geburtstag_fenster` mit leerem Kuchenplatz · `geburtstag_nahk` und `geburtstag_fensterk` **mit** Kuchen (empfohlen).

## feuerzimmer (Kap. 03)
Regenmorgen, Tür offen zum Flur. Nirgends steht ein Wort. x −2,2…2,05, y −3,9…0.
- **Schreibtisch** `tisch`: Mitte (−0,62, −1,35), 1,25 × 0,62, Platte 0,70. Schreibplatz `papier` (−0,60, −1,27, 0,701). DU sitzt `du` (−0,62, −0,75), Sitz 0,435, Blick −90.
- Tür (1,2, 0), offen nach hinten. Stehplatz `du_steht` (0,75, −1,35). Bett Mitte (−1,63, −2,5), Liegefläche 0,5.
- Fahrten: `feuerzimmer_tot` · `feuerzimmer_tisch` von vorn · `feuerzimmer_schrift` steil auf den Schreibplatz (für den Stift).

## aufzug (Kap. 02, Z2)
Schacht vorn (y 0) aufgeschnitten, x ±1,15, y 0…1,95. Kabine unten (Dach z 0,2), rechts oben offene Schachttür (Boden z 1,2).
- **Griffpunkt** `griff` (0,42, 0,78, 2,78) am losen Hanfseil: Knoten bei z 2,60, Ende 2,16. Füße etwa z 0,7, also 0,5 m Luft bis zum Kabinendach.
- Seil ist Gruppe `seil`. Soll es schwingen: `ohne=gruppen('seil')` in die Fahrt und in der Engine malen.
- Fahrten: `aufzug_tot`, `aufzug_nah`.

## cockpit (Kap. 02, Z2; Kap. 09, Z8)
Bug zeigt nach +y. Keine Schrift, keine Logos.
- **Pilotensitz** (links) `sitz_pilot` (−0,52, −0,02), Sitz 0,46, Blick 90 (nach vorn). Copilot (+0,52). Steuerhorn-Griffe `horn_l` (−0,71, 0,49, 0,90), `horn_r` (−0,33, 0,49, 0,90). Anleitung in der Hand `anleitung` (−0,52, 0,3, 1,02). Auf dem Blendschutz liegt ein roter Kamm.
- Fahrten: `cockpit_rein` von schräg hinten hinein · `cockpit_nah` Gesicht von vorn (Scheibe ausgeblendet) · `cockpit_vorn` von außen durch die Scheibe, mit Holmen und Wischern.

## kino (Kap. 05, Z12)
- **Große Filmrolle** `rolle` (−0,22, −0,03, 2,02), Achse y, **Radius 0,33**, Dicke 0,05; Nabe 0,05, Halskrause außen herum. Rolle ist Gruppe `rolle`. Untere Rolle (−0,34, −0,03, 0,74), Radius 0,29.
- Linse (0,62, 0,1, 1,36), Luke (1,75, 0,1, 1,40), der Lichtstrahl ist gebaut; Staub darin malt die Engine. Klopfpunkt an der Seite `klopfen` (−0,45, −0,06, 1,3).
- Tierarzt links `tierarzt` (−1,0, −0,25), rechts `tierarzt2` (0,72, −0,35).
- Fahrten: `kino_tot`, `kino_nah`.

## rathaus (Kap. 05, Z16 bis Z20)
Tisch 6,6 × 1,15 längs x, Platte **0,75**. Sitzhöhe **0,47**. x −5,2…5,2, y −3,9…2,3, H 3,5.

| Platz | x, y | Blick |
|---|---|---|
| `platz1` = `mama` (Kopfende links, hoher Stuhl) | −3,68, 0 | 0 |
| `platz2`…`platz8` hinten | −2,73 / −1,82 / −0,91 / 0 / 0,91 / 1,82 / 2,73, 0,93 | −90 |
| `platz9` = `quast` (Kopfende rechts) | 3,68, 0 | 180 |

- Drei Regenfenster hinten: Anker `fenster1_scheibe1_lu` … `fenster3_scheibe4_lo`.
- Hinter Mama das erfundene Wappen, hinter Quast die Wandkarte: Fluss, Damm, vier rote Klappen 1 bis 4, Wiese. Blecheimer unter einem Leck: Tropfen von `tropfen` (−4,3, −0,95, 3,5) in `eimer` (−4,3, −0,95, 0,26).
- Fahrten: `rathaus_tot` · `rathaus_mama` · `rathaus_quast` · `rathaus_listen` von links nach rechts an allen sieben Gesichtern entlang.

## Vorschlag für BODEN in engine/fahrt.js (nicht eingetragen)
`e15_klein: { rgb: [44, 28, 36], schlag: .44, kontakt: .74 }, e15_klein_haustuer: { rgb: [40, 40, 48], schlag: .36, kontakt: .74 }, e15_klein_feuerzimmer: { rgb: [48, 28, 34], schlag: .42, kontakt: .74 }, e15_klein_rathaus: { rgb: [44, 14, 20], schlag: .4, kontakt: .74 }, e15_klein_kino: { rgb: [30, 14, 18], schlag: .5, kontakt: .76 }`

## Stand
- Kulissen sind für Kap. 02, 03 und 05 eingefroren. Alle Fahrten liegen nur als Entwurf in `build/fahrten`; Endfahrten `--final` rechnen die Kulisse aus dem aktuellen Code neu.
- **Im Code neuer als der Entwurf:** `cockpit` (dunkle Platte im Bild behoben, Blendschutz sitzt jetzt vorn unter der Scheibe), `rathaus` (nur Laub draußen heller), `geburtstagr_fenster`, `geburtstagr_fensterk`, `geburtstagr_d_fenster` (draußen jetzt Hecken und Bäume). Beim ersten Endbild kurz ansehen, vor allem `cockpit`.
- Fahrten mit `d_`, `d5_` am Dateiende stammen von den Kapiteln.
- **Bekannter Fehler, wegen des Einfrierens nicht behoben:** `feuerzimmer_tot` zeigt am Anfang der Fahrt ein schwarzes Quadrat auf dem Straßenteppich (Kreuzung, zwei Flächen auf gleicher Höhe) und eine schwarze Fuge am Regal rechts. Am Ende der Fahrt ist beides aus dem Bild: `k.weg` auf die zweite Hälfte legen und ansehen. Sauber wäre: in `feuerzimmer()` die beiden Querstraßen des Teppichs 1 mm höher legen.
