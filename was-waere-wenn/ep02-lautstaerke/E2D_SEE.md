# Kulisse e2d_see (Eigentuemer Teil D, Mitnutzer B und E)
`sets/e2d_see.py`, Orte in `e2d_see.json`. Meter, x rechts, y ueber den See, z hoch. Wasserspiegel z = -.4. Rundum gebaut: jede Blickrichtung erlaubt.
- **Anglerufer** y um 0. Steg x -.95..(.95), y .5..9.4 (Platte ab y 7, x +-1.5), z 0. **Irmi** sitzt auf dem roten Klappstuhl (0, 8.5, 0). Hinter ihr Wiese, Parkbank (-6.2, -5.2), Weg, Wald.
- **64 Hocker** mit Ruten: Liste `angler` (x, y, z, blick, reihe 0/1). Quast (-1.5, -1.6), Quasts Tisch (-2.9, -2.0), Eimer (-.75, -1.9), DU (.55, -2.5), Mama im Klappstuhl (3.4, -3.3), Pelin (5.1, -3.0), Decken (6.2, -2.6).
- **Reiher** (-14, 25) auf der Sandbank am Schilf. **Anderes Ufer** y um 146: Verleih-Bude (15.5, 151), Bootssteg y 142.3..144.2, Frau Sommer/Postbotin (-9, 149.6)/(-8, 149.9).
- **Schwan 7**, Mitte (3, 88.4) = 80 m vor Irmi. Bank am Heck = DU, Blick zum Hals; Bank vorn = Gast, Blick zum Heck.

| Ansicht (`--view`) | Schwan 7 |
|---|---|
| `leer` | keiner (Kap. 10, 18, 23) |
| `verleih` | liegt am Verleih |
| `m0` / `m1` / `m2` | Mitte: heil, zu Irmi / schraeg, Loch, nasse Fuesse / schraeg, Wasser am Knie, hinten tief |
| `m3` | Mitte, wieder genau zu Irmi, Wasser am Bauch (Kap. 21) |
| `m4` | 12 m vor dem Steg im Schlamm, Wasser am Kinn (Kap. 22) |

Sitzplaetze als Anker: `s_du`, `s_gegenueber`, `s_kanne`, `s_schild`, `s_loch`, `s_fuss`, `s_kopf`.
Eigene Fahrten: `sets/fahrten/e2d_see.py` laedt zusaetzlich `sets/fahrten/e2d_see_<teil>.py` (B: `_b`, E: `_e`). Dort nur eigene Datei anlegen, Fahrt-Namen mit Teil-Buchstaben beginnen (`b1`, `e1`).
`python3 sets/e2d_see.py --fahrt b1 --view leer [--final]`, im Shot: `S(1, 'e2d_see_leer', { fahrt: 'e2d_see_b1' }, ...)`.
