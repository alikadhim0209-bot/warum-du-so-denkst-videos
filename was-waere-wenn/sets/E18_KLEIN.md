# e18_klein: kleine Orte für Folge 18

Meter, x rechts, y nach hinten, z hoch, nach vorn offen. Je Ansicht eine eigene Welt. Bau: `sets/e18_klein.py`, Fahrten: `sets/fahrten/e18_klein.py`.
Probe mit Testpuppen: `E11_EINS=1 E11_PROBE=<ordner> python3 sets/e18_klein.py --view f --fahrt alle` (`E11_LEER=1` ohne Puppen). Fertig rechnen: `--fahrt <name> --final`.
Fahrten heißen im Shot `e18_klein_<ansicht>_<name>`.

**Schalter** (in `vorher=` der Fahrten): `haustuer(0|1|None)` zu, offen, gar kein Blatt (für `k.tuer`) · `fernsehen(0|1)` · `ampel('rot'|'gruen'|None)`.
Flackern: `spalt` und `spaltaus` haben dieselbe Kamera, also überblenden. Ebenso Ampel rot und grün.

## Maße und Anker
| Ansicht | Maße | Anker |
|---|---|---|
| `f` Abend, `fm` Morgen, `fn` tiefe Nacht | Flur x −2,2…2,4, Rückwand y 0, Höhe 2,55. Haustürloch 1,00 × 2,07 Mitte (1,4, 0), Blatt grün wie in `e18_strasse`, Band rechts, öffnet nach innen. Fernsehtür Mitte (−1,45, 0), Spalt links. Klotür linke Wand (−2,2, −2,45). Matratze x −1,1…0,7, y −1,3…−0,5, Oberkante 0,18, Kissen links. Uhr ohne Zeiger Blattradius 0,165 | `haustuer klinke schwelle tvspalt tvtuer klotuer klo matratze matratze_vorn kopfkissen uhr garderobe du mama` |
| `w` | Rückwand y 0,9. Sessel (0,9, −0,24), Sitz 0,45. Stehlampe (1,62, 0,3). Uhr (0,62, 0,84, 1,92), Radius 0,17. Tür links, Messlatte am rechten Pfosten x −1,9, Vorderseite y 0,85, Striche z 1,00…1,45 | `sessel papa lampe uhr latte latte_oben latte_boden du_latte neben_latte du fenster tuer` |
| `s` | Gang 2 m breit (Regalkanten x ±1,02), Regale y −1,1…6,6, Kühlregal vorn y 8,7. Leere Becher bei (−0,45, 0,17), Korb (0,62, 0,42) | `mann mitte links rechts hinten kuehlregal becher` |
| `k` | Altar (0, 3) auf Stufe 0,15 (ab y 2,1), Oberkante 1,08. Teppich 1,5 breit, y −6,1…2,1, darauf stehen z 0,015. Bänke \|x\| 0,9…3,3, y −3,35…0,45, Sitz 0,45 | `altar braeutigam braut drei_schritte pfarrer orgel gang` |
| `g` | Hauswand y 3,6, Terrassentür Mitte x 1,9, Terrasse ab y 1,75. Zwerg (−0,62, 0,85) genau zwischen den beiden | `einbrecher (0,9, 0) polizist (−2,0, 0) mitte terrassentuer zwerg waesche` |
| `l` | Kabinenboden z 0, Sitz 0,5, Sitzmitten x −1,05 / −0,35 / 0,35 / 1,05. Scheibenöffnung x ±1,42, z 0,82…1,72, ohne Glas. Lenkrad (1,05, −0,34, 0,97), Radius 0,235 | `fahrer1…fahrer4 lenkrad mitte mira` |
| `lh` | Laderaum x ±1,25, y −1,6…3,0, Höhe 2,3. Sofa Sitz 0,42 | `papa (−0,4) mama (0,4) sofa lampe kante` |
| `a` | Gehweg z 0, Bordsteinkante x 1,75, Fahrbahn z −0,12, Zebra y −1…1, x 2…6,3. Ampel (1,46, 0,95), schaut 20° nach links | `mann (0,7, 0) du (−0,5, 0) ampel ampel_rot ampel_gruen knopf kante drueben laterne` |

`fahrer1` sitzt links im Bild, `fahrer4` am Lenkrad.

## Fahrten
- `f`: `tot` · `halb` · `nah` (DU sitzt auf der Matratze) · `matratze` flach am Boden · `tuer` zu · `tuerauf` · `tuerloch` ohne Blatt, für `k.tuer` · `klo` (02 Z1) · `spalt` · `spaltaus`
- `fm`: `tot halb nah matratze tuer tuerauf`, Fernseher aus · `fn`: dazu `spalt spaltaus`
- `w`: `tot` · `halb` · `sessel` · `latte` (DU daneben bei `neben_latte`) · `lattenah` (nur Striche) · `uhr`
- `s`: `tot halb nah` · `kuehl` · `k`: `tot halb nah` · `quer` von der Seite
- `g`: `tot halb` · `nah` Einbrecher · `polizist`
- `l`: `tot halb` · `nah` rechte zwei Plätze · `reihe` an allen vieren entlang, 5 Stützen
- `lh`: `tot halb nah`
- `a`: `tot halb ampel` in Rot, `totgruen halbgruen ampelgruen` in Grün, `nah` (Rot)

## Hinweise
- Steht DU direkt vor dem Pfosten (`du_latte`), verdeckt der Kopf die Striche. Dann `neben_latte` nehmen.
- Laster außen: Blau und Creme wie in `e18_strasse`.
- Die Entwürfe sind mit `flicken=0` gerechnet, Lücken werden erst mit `--final` geprüft.
