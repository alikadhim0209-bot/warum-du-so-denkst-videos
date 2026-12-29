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
