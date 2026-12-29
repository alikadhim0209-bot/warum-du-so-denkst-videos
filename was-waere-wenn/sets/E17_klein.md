# e17_zimmer, e17_ort, e17_tuer, e17_foto, e17_kino (Folge 17)

Meter, x rechts, y nach hinten, z hoch. Vorschau `python3 sets/<set>.py --view <ansicht>`, Fahrt `python3 sets/<set>.py --view <ansicht> --fahrt <ansicht>_<id> [--final]`, Proben mit Testpuppen `E11_PROBE=<ordner> [E11_EINS=1]`. In der Engine heißt eine Fahrt `<set>_<fahrt>`, z. B. `{ fahrt: 'e17_zimmer_t_gesicht' }`.
**Reserve:** Jede Fahrt ist 25 % länger als geplant. Der geplante Weg ist `k.weg([0, .8])`, der Rest (.8 bis 1) ist für längere Stimmen. Alle Punkte unten stehen auch als Anker in `fahrt.json`.

## e17_zimmer (Kap. 01, 05, 06, 10, 12)
`t` Montag 7:40, neutrales Licht, Wäscheberg · `n` Nacht, Nachttischlampe, Mond, aufgeräumt. Raum x −3…3, y −2,4…2,4.
- **Fenster** (kein Glas, freier Himmel): Loch x −0,85…1,45, z 0,80…2,40, Wandebene y 2,4 (Rahmen bis 2,6). Draußen Zaun y 12, Apfelbaum `baum` (2,7, 10,5), Krone bis etwa z 2.
- **Vorhang** (Gruppe `vorhang`): x −1,25…−0,83 und 1,43…1,83, y 2,27, z 0,5…2,62. Soll er wehen: `t_gesichtov` nehmen (gleiche Kamera wie `t_gesicht`, ohne Vorhang) und malen.
- **DU nah** `du` (0,35, −0,2), Blick −90. **DU wühlt** `wuehlt` (1,72, 0,5), Blick 0. **Pommes** `hund` (−0,1, 0,1), frei im Umkreis 0,5. **Am Fenster** `am_fenster` (0,3, 1,75), Blick 90.
- **Kommode** Front x 2,50, y 0…1,15, Platte z 0,92. Offene Schublade, Mitte `schublade` (2,30, 0,575, 0,62), Griffkante x 2,16.
- **Bettkante** y 1,33, **Sitzhöhe z 0,60**. Plätze `mama_sitz` (−1,72, 1,42, 0,60), `du_sitz` (−0,98, 1,42, 0,60), Blick −90.
- **Wecker** ohne Zeiger: Mitte `wecker` (−2,60, 2,015, 0,672), Radius 0,062, schaut nach −y. **Lampe** `lampe` (−2,82, 2,17, 0,95). **Tür** (2,42, 2,4), zu.
- Fahrten `t`: `t_gesicht` nah, langsam heran · `t_gesichtov` · `t_wuehlt` halb · `t_boden` tief, 0,25 m · `t_wecker` nah auf die Uhr. `n`: `n_bett` halbnah zu zweit · `n_bettnah` beide Gesichter · `n_fenster` von hinten · `n_licht` weit auf Bett und Lampe.

## e17_ort (Kap. 02 Z7), Ansicht `a`
**Die Kante ist die Ebene x = 0.** Links Regen, nass, Pfützen; rechts Sonne, Staub. Himmel, Boden, Schatten, Schild und Buslack sind dort hart geteilt. Regen und Tropfen malt die Engine nur bei x < 0.
- Straße y 0,6…7,2, z 0. **Schild** „Heiterau / 2000 Einwohner“ (0, −0,35), Tafel x ±0,8, z 1,02…1,80.
- **Bus** Mitte (0, 5,6), Front nach −x, x ±5,5, zur Kamera die linke Seite, Fensterebene y 4,39, Fenster z 1,12…2,36.
- **Mann mit Sonnenbrille** `mann` (3,76, 4,62), Sitz z 0,82, Blick 180, hinter Fenster x 3,12…4,40. Kopf frei x 3,2…4,35, z 1,15…1,95.
- **Fahrer** `fahrer` (−4,35, 4,98), Sitz z 0,92, Blick 180, Fenster x −4,98…−3,90. **Wischer** Drehpunkte `wischer1` (−5,49, 4,85, 1,13), `wischer2` (−5,49, 5,95, 1,13), Länge 0,9, liegen in Ruhestellung in der Kulisse.
- Fahrten: `a_seite` 5,8 m am Bus entlang über die Kante · `a_mann` halbnah · `a_vorn` Front und Fahrerfenster (hier ist der ganze Himmel grau, die Felder hinten bleiben sonnig).

## e17_tuer (Kap. 02 Z9 bis 12, 04, 05, 06)
`a` Tür offen, grünes Feld · `d` trockenes gelbes Feld, winzige Pflanzen, ohne Haus · `b` Tür geschlossen. Loch 1,00 × 2,07 m, Mitte (0, 0, 0). Flur x −1,35…1,5, y −3,6…0. Feld y 5…38, Dämme längs y alle 1,25 m, Vogelscheuche (1,95, 11,05).
- `harms` (0, 0,75), Blick −90 · `du` (0,3, −1,1), Blick 90 · `hand` (0,55, 1,0, 1,15) · `gurke` (0,1, 5,2, 1,1) · `korb` (1,05, 5,55): Platz frei, den Korb malt die Engine (`gurkenkorb17`).
- **Briefschlitz** `schlitz` (0, −0,034, **1,00**), 0,34 × 0,062, echtes Loch. Klappe 0,358 × 0,08, Scharnier `klappe_scharnier` (0, −0,034, 1,043). **Matte** `matte` (0, −0,45, 0,022), 0,86 × 0,50. DU `du_brief` (0,45, −0,95), Blick 90.
- Das Blatt ist in `a` fest offen (nach innen, Band rechts). `E17_TUER=weg` lässt Blatt und Rahmen weg, falls `k.tuer` sie malt.
- Fahrten: `a_ueber` über DUs Schulter · `a_bauer` · `a_glas` · `a_du` von draußen auf DU, hinten Garderobe · `d_gurke` · `d_korb` · `b_brief` folgt der Karte vom Schlitz auf die Matte, 0,3 m hoch · `b_briefauf` gleiche Kamera ohne Klappe (Karte fällt durch, Klappe selbst malen).
- Karte in `b_brief`: bei u 0 am Schlitz, u .25 auf z 0,72, u .5 auf z 0,36, ab u .75 liegt sie.

## e17_foto (Kap. 03 Z1), Ansicht `a`
Wand y 0. **Leere Bildflächen**, Ebene y −0,030: `o` oben links, `r` nach rechts, `u` nach unten (Anker `bild1_o`, `bild1_r`, `bild1_u` sind die drei Ecken).

| Bild | o | r | u |
|---|---|---|---|
| 1 | (0,070, 1,700) | 0,46 | 0,34 |
| 2 | (0,905, 1,745) | 0,33 | 0,43 |
| 3 | (1,650, 1,715) | 0,58 | 0,41 |
| 4 | (2,660, 1,750) | 0,36 | 0,46 |
| 5 | (3,360, 1,680) | 0,46 | 0,33 |
| 6 | (4,200, 1,725) | 0,56 | 0,42 |

(o als x, z.) Fahrt `a_reihe`: 4,5 m seitlich, Abstand 1,1 m. In der Reserve hängt rechts eine rote Hundeleine.

## e17_kino (Kap. 05 Z4), Ansicht `a`
- **Leinwand** 5,00 × 2,60, Ebene y −0,060: o (−2,50, −0,060, 3,85), r (5,00, 0, 0), u (0, 0, −2,60). Anker `leinwand_o`, `_r`, `_u` (Ecken).
- **Reihen** k 1…6 (1 vorn): y −3,00 − (k−1)·0,95, Boden z 0,10·(k−1), **Sitzhöhe Boden + 0,45**. Plätze i 1…10: x (i − 5,5)·0,62. Anker `r<k>p<i>`, Blick 90.
- **Alter Mann** `alter` = `r2p6` (0,31, −3,95, 0,55). In `a_alter` Plätze `r1p5` bis `r1p8` leer lassen.
- Fahrten: `a_leinwand` über Köpfe hinweg · `a_saal` Gegenblick · `a_alter` halbnah, leicht von oben.
