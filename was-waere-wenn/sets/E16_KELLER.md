# Kulisse Folge 16: e16_keller
Der Keller mit den zehn Stufen, fünf Fliesen und der elften Stufe. Meter: x rechts, y nach hinten, z hoch. Treppe, Kreidezahlen, Geländer, Schacht und Familienfotos kommen aus `e16_treppe.kellertreppe()` (gleich wie in `e16_haus`). Schnitt durch das Haus: `e16_haus`, Fahrten `s_haus`, `sf_haus`.

**Zustände (`--view`):** `g` Gerümpel, eine Glühbirne, Kohlenkammertür zu · `h` halb leer (nur Gruppe `g2` übrig), Tür zu · `f` Fest, Tür halb offen.
**Malt JS:** Türblatt oben, Schild, Ballon, Tonarm.

| Teil | Maße |
|---|---|
| Kellertür | Schwelle (0, 0, 0), Loch 1,00 × 2,07 in der Wand y −0,1…0. Dahinter kurzer Flur bis y −2,2 |
| Stufe k | z −0,22·k, Mitte y 0,27·(k − 0,5), x ±0,55. Zahl k in der Mitte (x 0) der Stirnseite y 0,27·(k − 1), z −0,22·k + 0,035…0,185 |
| Geländer | x −0,5, Handlauf 0,84 über den Stufen, Pfosten unten (−0,5, 2,5) |
| Wand rechts neben der Treppe | Fläche **x 0,58** bis y 2,43. Nagel fürs Schild (0,58, 1,2, −0,21), Schildmitte (0,545, 1,2, −0,42) |
| Schacht links | Wand x −0,58 bis y 1,2, danach offen zum Raum |
| Raum | x −2,8…2,8, y 1,2…7,43, Boden z −2,2, Decke z −0,15, Balken bis z −0,235 (y 3,05 / 4,45 / 5,85 / 7,1) |
| **Fliesen** | je 1 m, Fugen y 2,43 / 3,43 / 4,43 / 5,43 / 6,43, Kante **y 7,43**; quer x ±0,5, ±1,5, ±2,5. **Spur x −0,5…0,5 ist in `f` frei** |
| Kohlenkammer | Öffnung x ±0,55, Höhe 1,75. Stufe 11: z −2,42 ab y 7,43, bis y 9,4, x ±1,3. Zahl 11 auf der Stirnseite (von der Kammer lesbar) und auf der letzten Fliese, Mitte (0,29, 7,2), aus dem Keller lesbar |
| Kammertür | Angel links (−0,55, 7,49), in `f` 66° in die Kammer, sonst zu. Gruppe `ktuer`; für „schwingt auf“ ausblenden und malen |
| **Tisch** `f` | Mitte **(−1,25, 4,6)**, 0,8 (x) × 2,2 (y), Platte z −1,45, Tuch bis 6 cm über dem Boden, rechte Kante x ≈ −0,8 |
| Tisch `g` `h` | Mitte **(−2,33, 4,75)** an der linken Wand, ohne Tuch, gleiche Größe |
| **Plattenspieler** (nur `f`) | Truhe Mitte **(−1,75, 7,12)**, 1,0 × 0,5, Deckel z −1,45, Schauseite −y. **Plattenteller Mitte (−1,88, 7,08), Oberseite Platte z −1,398, Radius 0,15**, Rillen 0,142…0,055. **Tonarm-Achse (−1,56, 7,2, −1,365)**. Trichter: Öffnung Mitte ≈ (−1,51, 6,78, −0,83), Radius 0,29 |
| **Regal** | Mitte **(−2,63, 2,8)**, 1,3 (y) × 0,34 (x), 1,75 hoch, Schauseite +x. Böden z −2,07 / −1,65 / −1,25 / −0,87 / −0,45 |
| **Waschmaschine** | Mitte **(2,3, 3,2)**, 0,6 × 0,6, 0,88 hoch, Schauseite −x. Schlauch in Schleifen auf dem Boden um (1,85, 3,75), Platz dahinter y ≈ 4,1 |
| Wäscheleine | (0,7, 2,4) nach (2,76, 4,5), z −0,42 |
| **Stuhl** | Mitte **(0,95, 5,0)**, Sitz z −1,75, Lehne bei y 5,2, Oberkante Mitte (0,95, 5,235, −1,28) |
| Fenster | rechte Wand x 2,8, y 4,75…5,65, z −0,88…−0,36. Lichtfeld auf dem Boden um (0,5, 5,0) |
| Banner @alis.clips_22 | Rückwand (1,53, 7,38, −0,8); Plattenhülle mit 22 bei (−1,01, 7,32) |
| Glühbirne `g` `h` | (0, 4,95, −0,42) |
| Gerümpel `g` | Skischuhe (−0,92, 2,78), Schlauchboot (−1,15, 5,75), Schlitten neben der Kammertür (0,98, 7,33), Stehlampe (1,55, 6,55), Koffer (1,25, 5,95), Ski an der vorderen Wand (−1,9, 1,6), Kartons. Bleibt auch in `h`: Fahrrad (2,45, 5,4), Kartons rechts hinten, Holzkisten, Fass, Tisch. Weg (0, 2,8) bis (0, 7) frei |

**Lampions** (Mitte x, y, z, Radius), Reihenfolge vorn nach hinten:
LAMPIONLISTE

**Anker:** tuer fuss mitte kante elf stuhl lehne tisch platte arm regal wasch schild boot birne nagel0 · `s1`…`s9` Stufen · `fliese0`…`fliese5` Fugen.

**Gruppen (je Fahrt abschaltbar, dritte Angabe in der Zeile):** Sammelgruppen `r` rechte Wand mit Waschmaschine und Leine, `l` linke Wand mit Regal, `decke`, `kammer`. Fein: `wr wl wh wv wvl wasch leine regal deckel decker trennwand nische boden stufen fotos verschlag wange wanger schachtl schachtr schraeg gelaender flur kammer nebel ktuer tisch truhe stuhl lampions birne naegel g1 g2`.
`SEITE` = links aufgeschnitten (`deckel schachtl wvl wange lampions birne`). Wände und Decke werden ganz entfernt (Licht geht durch), Lampions, Birne und Geländer nur unsichtbar.

**Fahrten** (Name + `_g`, `_h`, `_f`): `hoch runter seite tot boden kante kante2 regal platte ballon rundgang oben fuenf fuenfu`. `platte` lohnt nur in `f`, `kante` nur in `f` (sonst Tür zu). `seite` und `fuenf` sind links aufgeschnitten, `fuenf` auch ohne Geländer.
```
E7_PROBE=<ordner> E7_PROBE_MASS=.3 python3 sets/e16_keller.py --view f --fahrt hoch_f     # Probebild mit Testfigur
python3 sets/e16_keller.py --view f --fahrt hoch_f            # Entwurf      ... --final  fertig
```
Neue Fahrt: Teil F unten in `sets/fahrten/e16_keller.py`, Teil G in `sets/fahrten/e16_keller_g.py` (wird am Ende mit denselben Namen ausgeführt, wenn es sie gibt): `F({'name': ([(kamera, ziel, linse), ...], [testfiguren], ('r', 'decke'))})`.
**Zeit:** ZEITEN
**Grenzen:** Raumhöhe nur 2,05 m, Lampions hängen bis z −0,62. Nebel zählt nicht zur Tiefe und liegt immer hinter Figuren.
**Schatten am Boden:** `BODEN` in `engine/fahrt.js`, e16_keller.
