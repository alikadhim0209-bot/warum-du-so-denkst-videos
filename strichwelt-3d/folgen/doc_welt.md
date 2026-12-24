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
- Stadt: Wagen kommen vom Platz bei x = -98, fahren z = +-1,6 und biegen bei x = 40 in die Querstrasse (+z) ab. Zwischen dort und x = 133 faehrt niemand.
- Stadt: Die Hauptstrasse laeuft in beiden Richtungen frei weiter (gebaut bis x = +-210, dahinter Fernstrasse bis zu den Huegeln). In der Achse steht nichts mehr: Fahrten und Blicke laengs der Strasse sind nach +x und -x moeglich. Wagen kommen dort aus den Seitenstrassen bei x = 133 und x = -144.
- Geht der Ort mit `o.mische()` in eine andere Stimmung ueber, die Figuren mitnehmen: `l.licht('nacht')` ab der Mitte des Uebergangs.
- **Nacht zu Tag ueberblenden** (`o.mische('tag', u)` oder `'morgen'`, `'nachmittag'`, `'mittag'`): Fenster, Laternen, Lichtkegel, Scheine, Leuchtschilder und die Tuerme der Fernwelt gehen zwischen u = 0,15 und 0,85 von selbst aus. Umgekehrt (Tag zu Nacht) gehen keine Lichter an: den Ort dann in der Nachtstimmung bauen und von dort mischen. Lampen, deren `intensity` die Szene selbst setzt, bleiben Sache der Szene.
  Eigene Nachtlichter anmelden: `o.nachts(kegel(...))`, ebenso fuer `lichtflecken`, `scheine` und Netze. Eigenes im Stoff `'leucht'`: Tagfarbe mit `tag: 0x7288a8` angeben, sonst wird sie aus der Nachtfarbe geschaetzt.
- **Wolken**: Orte mit hohen Haeusern koennen Wolken zusaetzlich hoch in den Himmel setzen: `new Ort(R, { wolkenOben: 36 })` (Grad ueber dem Horizont; die Stadt hat es schon).
- Renderzeit je Bild (1080x1920, beide Module zusammen, geteilter Rechner): Vorstadt ca. +13 %, Stadt ca. +10 %, Autobahn ca. +15 %, Landstrasse ca. +7 %. Aufbau zusammen 0,1 bis 0,15 s, erstes Bild einmalig ca. 1 s laenger.

## Tuschelinien hinter Rauch und Nebel
Die Linien werden erst nach dem Bild gezeichnet; was durchsichtig ist, deckt sie von allein nicht ab.
- Rauch, Staub, Qualm, Dampf aus `effekte.js` und der Qualm der Fahrzeuge (`qualm:`) unterdruecken die Linien dahinter selbst: im dichten Kern keine, am duennen Rand einzelne. Nichts weiter noetig.
- Dunst: Linien laufen zwischen 0,35 x `far` und `far` (Meter) aus. `nebelabend` hat `far: 74` wie seine Nebelgrenze, alle anderen 130. Dichterer Dunst in einer Szene: `look: { ...o.look, far: 50 }` zurueckgeben. Mit `o.mische()` dagegen `o.look` selbst zurueckgeben oder je Bild neu lesen (`get look() {...}`): eine Kopie aus bau() macht den Uebergang von Farbe und Linien nicht mit. Linienwerte (`line`, `thick`, `far`), die eine Szene nicht nennt, stehen immer auf 0,62 / 1,15 / 130 und nicht mehr auf dem Wert der Szene davor.
- Die flachen Nebelbaenke (`nebel()`, landstrasse) decken die Linien NICHT ab; sie liegen weit hinten, wo die Linien schon duenn sind. Stoert dort eine Linie: das Teil dahinter ohne Linie bauen (`fertig({ linie: false })` oder `userData.kind = 'noink'`).
- Eigene durchsichtige Teile, die Linien verdecken sollen: `m.userData.kind = 'figure'` und `m.userData.idm` = ShaderMaterial, das `gl_FragColor = vec4(0., 0., -1., Tiefe)` schreibt und durchsichtige Stellen per `discard` auslaesst (Muster: `qualmMaske` in auto_teile.js). Tiefe = Abstand zur Kamera, was davor steht, behaelt seine Linie.
- `Schwaden` (schwaden.js) und `Smoke` (world.js) haben diese Maske nicht; stattdessen `effekt.rauch`, `.staub`, `.dampf` nehmen.

## Ansehen
`python3 bild.py . welt_schau 0,1,2 ../tmp_x.jpg --w 540 --q "ort=stadt&stimmung=nacht&sicht=auge,vier,hoch"`
Sicht `k:x_y_z:x_y_z:fov` = eigene Kamera, `K:x_y_z_richtung_weit_hoch_blickweit` = Kran, `f3` = Figur 3 begleiten; `pruef=1` meldet Hindernisse auf den Wegen und Abstaende der Wagen; `r=t0,x,y,z` = Reaktion; `l={"dichte":0.5}` = Optionen fuer leben.
