# e15_wache (Folge 15, Kap. 03, 05, 06, 08): Feuerwache innen und außen, eine Welt

Meter, x rechts, y nach hinten, z hoch. Vorderwand: Außenfläche y 0, innen y 0,2. **Draußen ist y < 0**, Boden z 0 bis y −3,2, dann fällt der Hof bis y −6 um 15 cm zur Straße (z −0,15). Halle x −6,2…6,4, y 0,2…9,2, Decke 3,9, Boden z 0.
Vorschau: `python3 sets/e15_wache.py --view mia` (`E15_BLICK=x,y,z,zx,zy,zz,linse` = freier Blick). Fahrt: `python3 sets/e15_wache.py --view <ansicht> --fahrt d_<name>`. Proben mit Puppen: `E11_PROBE=<ordner>` (siehe E11.md).

## Ansichten
| | Zeit (Wanduhr steht fest so) | Lampe 4 | draußen |
|---|---|---|---|
| `mo` | Montag 8:20, Regenlicht | rot | Pfützen, Hof nass |
| `mi` | Mittwoch 14:25 | rot | mehr Pfützen, Straße 2 bis 3 cm Wasser |
| `mia` | Mittwoch 19:10, dunkel, Laternen an, Tisch gedeckt (5 Teller) | rot | wie `mi` |
| `do` | Donnerstag 16:00, Alarmlicht und Blaulicht an, rotes Schlauchboot (Gruppe `boot`) | rot | Straße knöcheltief (Spiegel z −0,03), am Haus nur nasser Film |
| `gruen` | 18:40, heller Himmel | **grün** | Wasser geht zurück |

Regenstreifen, Tropfen, Ringe und drehendes Alarmlicht kommen aus der Engine.

## Koordinaten (alle auch als Anker in `fahrt.json`)
- **Stange** `stange` (1,6, 6,2), Radius 0,043, Loch Radius 0,55, Deckenunterkante z 3,9 (`stange_oben`), Fußboden oben z 4,2, Stange geht bis 6,2. Polsterring: Mitte des Rings 0,70 von der Stange, Dicke 0,30, innen frei bis Radius 0,55; Matte z 0,045. Landen: `stange_landung` (1,6, 5,85, 0,045). Danach über den Ring steigen (Oberkante z 0,33).
- **Mannschaftstür** `tuer` Schwelle (1,3, 0,15, 0), Loch 1,00 × 2,07, von innen Blick −y, von außen Blick +y. Eine feste, geschlossene Tür (petrol `#3f7f72`, Fenster) steht immer; in `d_tuer` und `d_hinaus…` ist sie ausgeblendet, dort `k.tuer({ welt: [1.3, .15, 0], blick: 90, freistehend: false, farbe: '#3f7f72', raum: true, klinke: 1, hinter: 'e15_wache_d_hinaus', … })`. Innen davor (1,3, 1,0), außen (1,3, −0,75).
- **Hallentor** x −5,0…−1,4, Höhe 3,5, geschlossen. Schild FEUERWEHR darüber z 4,3…5,1, Mitte x −3,2: nur in `d_aussen…` zu sehen. Am Fahrzeug steht nur „112“.
- **Blauer Strich** z 2,65…2,75 (Mitte 2,70), über Mauer, Tor und alle Nachbarhäuser.
- **Am Tor**: `kontrolleur` (−0,95, −1,35), `du_tor` (−0,05, −1,3). Wandlampe (0,3, −0,24, 2,2).
- **Tafel**: Lampenmitten `lampe1…4` x 2,05 / 2,55 / 3,05 / 3,55, y 9,07, z 1,88, Radius 0,13. Schilder darunter z 1,51. Ablage davor z 0,905, y 8,7…9,2, x 1,0…4,25; Platz für die **Kiste** `kiste` (3,35, 8,93, 0,905), dort höchstens 0,6 × 0,4. Quast (2,35, 8,1), DU (0,55, 7,6).
- **Telefon** `telefon` (1,42, 8,93, 0,905), Vorderseite −y. **Alarmglocke** (0,55, 9,1, 2,85), Radius 0,18. Rundumleuchte (0,12, 9,11, 2,86). Uhr (0,42, 9,13, 2,1).
- **Tisch** Mitte (4,1, 2,9), 2,8 × 0,92, Platte z 0,752. Stühle (Sitz z 0,465): `sitz1` (3,15, 2,18), `sitz2` (4,08, 2,16), `sitz3` (5,02, 2,2) schauen nach +y; `sitz4` (3,3, 3,64), `sitz5` (4,55, 3,62) nach −y; `sitz6` (2,38, 2,9) Kopfende, nach +x. Serviettenhalter (4,15, 2,96).
- **Haken** rechte Wand, x 6,3, y 5,0 bis 8,3 alle 0,55, z 1,98. **Leer ist Nr. 3**: `haken_leer` (6,342, 6,1, 1,98), Drehpunkt für den schaukelnden Haken der Engine, dort hängt auch keine Jacke. Davor stehen: `vor_haken` (4,65, 6,1). Bank (5,15, 6,45), längs y, Sitz z 0,455.
- **Fahrzeug** Mitte (−3,2, 4,95), Front nach −y, x −4,4…−2,0, y 1,3…8,7. `du_auto` (−1,0, 3,6).
- **Pizza**: `bote` (1,45…1,55, 1,75), `du_bote` (0,2, 3,4). **Runde**: fünf Leute x −0,90 / −0,26 / 0,38 / 1,02 / 1,66, DU 2,42, alle y 4,95.
- **Schlauchboot** (nur `do`) (−0,6, −6,5), 2,9 × 1,4, schwimmt auf z −0,03.

## Fahrten
Erste Ansicht ohne Zusatz, weitere mit `_<ansicht>`.
| Fahrt | Ansicht | Bild |
|---|---|---|
| `d_tor`, `d_kreis`, `d_helm` | mo | Kontrolleur und DU halbnah; Bogen um beide; DUs Kopf von leicht unten, Strich darüber |
| `d_aussen`, `d_aussen_mo` | do, mo | ganze Vorderseite mit Schild (nie mit Serviette zeigen!), bei `do` Wasser und Boot |
| `d_hinaus`, `d_hinaus_mo` | mia, mo | Blick aus der Tür auf die Straße, für `hinter:` |
| `d_stange`, `d_stange_do` | mi, do | Totale: Stange ganz, dahinter Tafel mit roter Vier |
| `d_stange2`, `d_stange2_do` | mi, do | Gegenseite: Tisch, Tür, Tor, Fahrzeug |
| `d_stange3`, `d_stange3_do` | mi, do | tief von unten ins Loch |
| `d_tisch` | mia | auf den Tisch, Küche, Fenster |
| `d_tuer` | mia | Mannschaftstür, Loch offen |
| `d_bote` | mia | vom Gesicht des Boten hinunter zu den Füßen |
| `d_gegen` | mia | DU vor dem Fahrzeug |
| `d_glocke` | do | Alarmglocke und Uhr |
| `d_lampen`, `d_lampen_gruen` | do, gruen | nah 1-2-3, hält mit der Vier rechts im Bild |
| `d_runde` | do | an fünf Gesichtern entlang zu DU |
| `d_haken` | do | leerer Haken zwischen den Helmen |
| `d_telefon` | do | Telefon, darüber die rote Vier |
| `d_tot`, `d_tot_do`, `d_tot_mia` | mi, do, mia | Totale der Halle |

## Vorschlag für BODEN in engine/fahrt.js (nicht eingetragen)
`e15_wache: { rgb: [44, 34, 40], schlag: .46, kontakt: .74 }, e15_wache_mo: { rgb: [30, 30, 46], schlag: .34, kontakt: .74 }`
