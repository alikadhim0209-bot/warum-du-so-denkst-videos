# Grosse, belebte Welt: src/fernwelt.js und src/leben.js
Zu kopieren: `src/fernwelt.js`, `src/leben.js` (beide brauchen nur den vorhandenen Baukasten). Zum Ansehen: `src/welt_schau.js`.
Alles folgt nur aus t. Beide haengen sich selbst in `o.zeige` ein, es ist nichts weiter aufzurufen.

```js
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
// in bau(): erst den Ort, dann die Welt, dann das Leben
const o = vorstadt(R, { stimmung: 'sonnenuntergang' });
fernwelt(o, { ort: 'vorstadt' });
const l = leben(o, { ort: 'vorstadt', sperre: [[-8, 10, 4, 16]] });
l.reaktion(2.4, [0, 1, 2]);           // ab 2,4 s Filmzeit erschrecken alle und drehen sich zu diesem Punkt
// in zeige(t): wie bisher Kamera setzen, Figuren zeigen, dann als letztes
o.zeige(t, cam);
```

## fernwelt(o, { ort, ... })
`ort`: vorstadt, autohof, stadt, autobahn, landstrasse, abschlepphof, flughafen. Huegel, Felder, Waelder, Doerfer mit Kirchturm und Wasserturm, Fluss mit Bruecken, Skyline, Windraeder, Fernstrassen mit Verkehr, Ballone, Flugzeug, Voegel. Farben, Licht, Dunst und Nachtlichter kommen aus der Stimmung; `o.mische()` und `o.klart()` gehen mit.
| Option | Wirkung |
|---|---|
| `skyline: [[x, z, groesse]]` oder `false` | Lage der Hochhaeuser, z. B. genau in die Fahrtrichtung setzen: `[[900, 60, 1.2]]` |
| `klar` (Vorgabe je Ort) | Nebelgrenze der nahen Szene, groesser = weiter sehen |
| `ballon, flugzeug, voegel: false` | weglassen |
| `dichte`, `seed` | Anzahl Baeume/Haeuser, andere Anordnung |

Rueckgabe: `{ gruppe, hoehe(x, z), wasser(x, z), wege }`. Nur einmal je Ort aufrufen.

## leben(o, { ort, ... })
| Option | Vorgabe | Wirkung |
|---|---|---|
| `dichte` | 1 | 0 bis 1: Anteil der Leute |
| `sperre: [[x0, x1, z0, z1]]` | vorstadt: Vorgarten des Haupthauses | dort steht, laeuft und faehrt niemand: Handlungsort eintragen. Wegstuecke werden gekuerzt. Liegt die Fahrspur darin, entfallen Wagen/Raeder dieser Spur |
| `weg: [[x, z], ...]`, `wegbreite` 1.6 | - | Kamera- oder Laufweg als Sperre |
| `autos` | 1 | 0 = keine fahrenden Wagen, 2 = doppelt so viele |
| `spuren: [1]` | beide | nur Fahrtrichtung +x (`-1` = Gegenrichtung) |
| `raeder: 0`, `tauben: 0` | an | weglassen |
| `regen`, `nacht` | aus der Stimmung | Schirme, weniger Leute, keine Kinder/Rasenmaeher |
| `taubenflug` | 5.5 | Zeitpunkt, zu dem der Schwarm auffliegt (stadt) |
| `nah` | nach Bildgroesse | bis zu dieser Entfernung (m) echte Figur, danach vereinfacht; ohne Angabe wird gewechselt, wenn eine Person kleiner als 32 Bildpunkte ist |

`l.reaktion(t0, [x, y, z], { dauer, autos: true, staerke: 1 })`: Schreckwelle vom Punkt nach aussen, Wagen und Raeder bremsen, Tauben fliegen davon. Vor dem Drehen aufrufen (in bau()), nicht je Bild. `l.figuren`, `l.wagen` geben Zugriff.

## Je Ort
- **vorstadt**: Leute auf beiden Gehwegen (z = +-6,95), Hund, Jogger, Roller, Rasenmaeher, Drachen, Zeitungsleser auf den Rasen, Radfahrer am Rand (z = +-3,35), Wagen auf z = +-2. Eigene Autos auf der Fahrbahn: `autos: 0` oder die Spur sperren, z. B. `sperre: [[-60, 60, 0.5, 4]]`.
- **stadt**: Gehwege z = 7,4 bis 8,3; Telefonierer, Zeitungsleser, Koffer, Tauben bei x = -7,6 und 18. Bei `stadt(R, { verkehr: 1 })` hier `autos: 0` setzen.
- **landstrasse**: zwei Radfahrer, Wanderer am Rand. **abschlepphof**: Gehweg vor dem Zaun, Wagen auf der Strasse. **flughafen**: Reisende mit Koffern vor der Glasfront. **autobahn**: Leute auf den Bruecken; der Verkehr gehoert zum Ort selbst.

## Kamera
- **Kran mit `kran()` aus fahrten.js: immer `blickweit: 60` (bis 90) angeben.** Mit der Vorgabe 14 schaut er am Ende steil nach unten und zeigt nur Dach und Rasen; mit 60 liegen Huegel, Skyline und Ballon im oberen Bilddrittel. Beispiel Vorstadt: `kran(cam, [14, 0, 2], t, { t0: 0, t1: 3, richtung: 185, dreh: 25, weit: 40, hoch: 16, blickweit: 60 })`.
- Hoehe 10 bis 25 m, Blick 5 bis 12 Grad nach unten, fov 50 bis 60. Hoechstens etwa 40 m hoch und 150 m vom Ortsmittelpunkt weg (Autobahn: in x unbegrenzt).
- Weg vorher ansehen: Baumkronen stehen in der Vorstadt bei z = +-5,25, in der Stadt bei z = +-6,25, Hauswaende der Stadt bei z = +-9,6. Fahrten ueber der Strassenmitte bleiben frei.
- Schoene Blickrichtungen: vorstadt entlang +x (Skyline) oder -x (Haengebruecke, Dorf); autobahn entlang +x (Skyline) oder schraeg nach +z; landstrasse von oben nach -x (Skyline, Dorf); abschlepphof nach -z; flughafen nach +x.
- Leute naeher als 1,7 m an der Kamera blenden weich aus. Trotzdem Kameraweg als `weg` oder `sperre` eintragen.

## Gut zu wissen
- Stadt: Wagen kommen vom Platz bei x = -98, fahren z = +-1,6 und biegen bei x = 40 in die Querstrasse (+z) ab. Oestlich davon faehrt niemand.
- Geht der Ort mit `o.mische()` in eine andere Stimmung ueber, die Figuren mitnehmen: `l.licht('nacht')` ab der Mitte des Uebergangs.
- Renderzeit je Bild (1080x1920, beide Module zusammen, geteilter Rechner): Vorstadt ca. +13 %, Stadt ca. +10 %, Autobahn ca. +15 %, Landstrasse ca. +7 %. Aufbau zusammen 0,1 bis 0,15 s, erstes Bild einmalig ca. 1 s laenger.

## Ansehen
`python3 bild.py . welt_schau 0,1,2 ../tmp_x.jpg --w 540 --q "ort=stadt&stimmung=nacht&sicht=auge,vier,hoch"`
Sicht `k:x_y_z:x_y_z:fov` = eigene Kamera, `K:x_y_z_richtung_weit_hoch_blickweit` = Kran, `f3` = Figur 3 begleiten; `pruef=1` meldet Hindernisse auf den Wegen und Abstaende der Wagen; `r=t0,x,y,z` = Reaktion; `l={"dichte":0.5}` = Optionen fuer leben.
