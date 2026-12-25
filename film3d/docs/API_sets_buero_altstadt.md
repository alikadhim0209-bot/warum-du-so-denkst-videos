# set_buero.py und set_altstadt.py

Beide folgen CONTRACT.md "Sets":

```python
import set_buero as S            # oder set_altstadt
s = S.build('buero')             # -> dict(col 'SET', marks, cams, exposure, ...)
c = S.use_cam(s, 'chef')         # Kamera aus s['cams'] anlegen
S.light_actor(ziel, heading, kamera_pos, variante)   # Licht nur für Schauspieler und nahe Objekte
S.hide_wild(kamera_pos, ziel)    # blendet Wände aus, die zwischen Kamera und Ziel stehen
```

Marke = `(x, y, z, heading, 'stand'|'sit')`. Bei `sit` ist z die Sitzhöhe.

## set_buero

Varianten: `buero` (Tag), `abend` (Schreibtischlampe, Blick auf beleuchtete Häuser), `bank` (Schalter, Beratungstisch, Wartebereich).
`build(variant, screen='bild.png')` legt ein eigenes Bild auf den Wandbildschirm. Aufbau etwa 1 s.

| Marke | Haltung | Ort |
|---|---|---|
| `chef` | sitzt | hinter dem großen Schreibtisch (in `bank`: Beratungstisch) |
| `gast` | sitzt | Besucherstuhl gegenüber |
| `steht` | steht | neben dem Tisch (in `bank`: hinter dem Schalter) |
| `platz2` | sitzt | zweiter Arbeitsplatz hinter der Glaswand |
| `kollege` | steht | neben dem Schreibtisch von `platz2`, schräg zur Kamera |
| `schlange` | steht | vor der Eingangstür (in `bank`: Warteschlange) |
| `beamer` | steht | vor dem Wandbildschirm |

Kameras: `totale`, eine je Marke, dazu `zwei`, `schulter_chef`, `schulter_gast`.

## set_altstadt

Varianten: `tag` (trocken, Sonne am Ende der Gasse), `daemmerung` (nass, Lichterketten). Aufbau etwa 14 s.

| Marke | Haltung | Ort |
|---|---|---|
| `mitte`, `links`, `rechts` | steht | in der Gasse, nebeneinander |
| `stand` | steht | Verkäufer hinter dem Strickstand |
| `kunde` | steht | vor dem Stand, dem Verkäufer zugewandt, 1,65 m entfernt |
| `bank` | sitzt | Parkbank |

Kameras: `totale`, eine je Marke, dazu `stand_total`.

Für Gespräche am Stand `stand` und `kunde` verwenden. `mitte` liegt rund 4 m vom Verkäufer entfernt.
Die Preisschilder am Stand zeigen: Pullover 59 €, Schals 10 €, Mützen 19 €.

## Nahe Objekte je Marke

`obj['near'] = 1` kennzeichnet Objekte, die mit den Schauspielern gerendert werden (Tisch, Stuhl, Stand, Bank).
`obj['marks'] = 'chef,gast,steht'` schränkt das ein: Nah ist das Objekt nur, wenn im Shot jemand auf einer dieser Marken ist, sonst gehört es zum Hintergrund.
Ohne `marks` gilt das Objekt immer als nah. Ausgewertet wird das in `film.py`, Funktion `is_near`.

## Prüfen

```
python3 test_set_buero.py bank alle 540 960 16
python3 test_set_altstadt.py tag stand,bank 324 576 10 who=lena
```

`who=` setzt einen gespeicherten Schauspieler auf die Marke und rechnet in zwei Schritten wie die Engine.
Dafür muss `cache/_<who>_steht.blend` oder `cache/_<who>_sitzt.blend` vorhanden sein.

Alle Texte und Firmen sind erfunden. Herkunft der Dateien: `assets/buero/LICENSES.txt`.

Altstadt marks for two people talking: `paar_l` / `paar_r` (1.1 m apart, facing each other, half turned to the camera), `vor_bank` = standing in front of the person on `bank`. Day exposure is now 1.65 with a weaker actor light: render old day plates again (`force=1`).
