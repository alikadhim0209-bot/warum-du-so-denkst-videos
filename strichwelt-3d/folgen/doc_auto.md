# Fahrzeuge (src/fahrzeuge.js)

Bilder dazu: `schau_auto.jpg`. Lauffaehige Beispiele aller Zustaende: `src/auto_probe.js` (Liste `LISTEN`), ansehen mit
`python3 bild.py . auto_probe 0,1,2 ../x.jpg --q "l=typen"` (Listen: typen, typenh, teile, teile2, schau, schlepp, orig3, innen).

```js
import { Fahrzeug, schleppe, Kralle, Reifenstapel, Rad, Scherben, Schlauch, Qualm, schleife } from './fahrzeuge.js';

const a = new Fahrzeug('limo', { schild: 'PAYLTR' });     // Optionen siehe unten
szene.add(a.g);
a.sitz('fahrer').add(figur.g);                            // Figur sitzt im Auto und faehrt/nickt mit
// in zeige(t):
a.g.position.x = x(t);                                    // Ort setzt die Regie selbst
a.zeige({ strecke: x(t), lenk: 0.2, bremslicht: t > 2 ? 1 : 0 }, t);
```

**Achsen:** Meter, y oben, Auto zeigt nach **+x**, Ursprung = Mitte zwischen den Achsen auf der Strasse.
**L = links = Fahrerseite = z < 0**, R = rechts = z > 0. FL/FR/HL/HR = vorn/hinten links/rechts.
`a.g` = ganzes Auto, `a.k` = Aufbau (nickt, federt), Raeder haengen an `a.g`.
**`zeige` ist immer vollstaendig:** jeder Zustand folgt nur aus den Werten dieses Aufrufs; was fehlt, ist 0 oder kommt aus den Optionen.

## Typen

| Typ | Vorbild | L x B x H (m) | Radradius | Achsen x | Tueren | Sitze |
|---|---|---|---|---|---|---|
| `limo` | rote Fliesshecklimousine | 4.75 x 1.88 x 1.44 | .37 | 1.45 / -1.43 | FL FR HL HR | fahrer beifahrer hinten hintenL hintenR |
| `gelaende` | weisser/tuerkiser Gelaendewagen (`farbe: 0x59c3cf` Tag, `0x25cf97` Abend) | 4.75 x 1.98 x 1.80 | .405 | 1.45 / -1.43 | 4 | 5 |
| `pickup` | schwarz, Dachlampenbalken, Ladeflaeche | 5.7 x 2.02 x 1.90 | .43 | 1.84 / -1.72 | 4 | 5 |
| `sport` | gruen, Fluegeltueren, Heckfluegel | 4.6 x 2.0 x 1.20 | .36 | 1.38 / -1.36 | FL FR | fahrer beifahrer |
| `kombi` | alt, creme, Holzstreifen | 4.8 x 1.8 x 1.45 | .335 | 1.39 / -1.37 | 4 | 5 |
| `stufe` | neutrale Limousine fuer Verkehr | 5.1 x 1.94 x 1.50 | .355 | 1.48 / -1.46 | 4 | 5 |
| `taxi` | gelb, Dachschild, Schachband, TAXI | wie stufe | | | 4 | 5 |
| `polizei` | schwarz-weiss, POLICE, Blaulichtbalken | wie stufe | | | 4 | 5 |
| `abschlepp` | gelb, Ausleger mit Haken, Hubbrille | 6.3 x 2.16 x 2.14 | .46 | 2.05 / -1.75 | FL FR | fahrer beifahrer |
| `lieferwagen` | weiss, hoch | 5.7 x 2.08 x 2.42 | .40 | 1.86 / -1.62 | FL FR | fahrer beifahrer |
| `bus` | Stadtbus | 9.6 x 2.5 x 2.95 | .48 | 3.05 / -2.70 | FR (Falttuer) | fahrer, reihe1L..reihe8R (Fenster), gang1L..gang8R |
| `feuerwehr` | kompakt, Leiter, Schlauchhaspel | 7.0 x 2.36 x 2.60 | .49 | 2.20 / -1.75 | 4 | fahrer beifahrer hintenL hinten hintenR |

## Optionen `new Fahrzeug(typ, {...})`

| Option | Wirkung |
|---|---|
| `farbe` | Lackfarbe, z. B. `0x2f6fd0` |
| `schild`, `land` | Kennzeichen (bis ca. 8 Zeichen) und Kopfzeile (Standard OHIO). Spaeter aendern: `a.setzeSchild('LOUDR')` |
| `farbe2` | Farbe unter `neulack` / `abwaschen` (siehe Umlackieren) |
| `zweit` | Zweitfarbe (Polizei: Tueren und Dach) |
| `licht`, `blaulicht`, `schmutz` ... | jeder `zeige`-Wert darf als Vorgabe auch hier stehen |
| `schleife: true` | rote Geschenkschleife mit Baendern auf dem Dach; oder `{farbe, gross, laenge, quer}` |
| `lichtkegel: true` | Lichtfleck auf der Strasse vor dem Auto (nachts) |
| `nass: true` | rote Spiegelstreifen der Ruecklichter auf nasser Strasse |
| `umlicht: true` oder Zahl | nur polizei/feuerwehr: echtes rot-blaues Blinklicht auf die Umgebung (true = 26, kostet etwas Zeit) |
| `text` | Aufschrift bei lieferwagen (ohne = leer), abschlepp, bus, feuerwehr. `linie` = Zielanzeige am Bus, `nummer` = Wagennummer, `dachtext`/`taxiwort` beim Taxi |
| `innen`, `innen2`, `himmel` | Farbe Sitze / Armaturen / Dachhimmel |
| `glasSeite`, `glasFront`, `glasHeck` | Staerke der Scheibenspiegelung, 1 = normal, 0.4 = klarer |
| `kofferLeer: true` | ohne Verbandtasche und Wagenheber |
| `grob: true` | **Hintergrundverkehr:** 4x schneller gebaut, keine Sitze, kein Motor |
| `grund`, `tonOben` | Grundhelligkeit (.2) und Blau-/Magentastich nach oben zeigender Flaechen (.1) |

## `a.zeige({...}, t)`

| Schluessel | Werte |
|---|---|
| `strecke` | gefahrene Meter, dreht nur die Raeder (rueckwaerts = kleiner werdend) |
| `lenk` | Einschlag in rad, + = nach links; dreht auch das Lenkrad |
| `nick`, `roll` | rad; nick + = Bug hoch (Gas), - = Bremsen; roll + = nach rechts |
| `federn` | Aufbau hoch/runter in m (-0.08 = schwer beladen) |
| `zittern` | 0..1 Motorschuetteln |
| `licht` | 0 aus, 1 an, 2 Fernlicht (stark). Pickup: Dachbalken folgt `licht`, eigener Wert mit `dachlicht` |
| `bremslicht` | 0..1 |
| `blinker` | `'L'`, `'R'`, `'warn'` (blinkt mit 1,5 Hz aus t) |
| `tuerFL tuerFR tuerHL tuerHR` | 0..1. Bus: `tuerFR` faltet |
| `fluegel`, `fluegelL`, `fluegelR` | 0..1, Fluegeltueren am `sport` |
| `kofferraum`, `motorhaube` | 0..1 (Heckklappe bei gelaende/kombi/lieferwagen) |
| `fensterFL ...` | 0..1 heruntergekurbelt |
| `bruchFL FR HL HR`, `bruchF`, `bruchH` | 0 heil, bis .5 gesprungen, darueber zersplittert (offenes Loch mit Zacken) |
| `wischer` | `true` = laeuft, oder 0..1 |
| `dellen` | 0..1 rundum, oder `{heck, bug, links, rechts, dach}` |
| `stossstange` | 0 fest, 1 haengt schief, 1..2 faellt ab, ab 2 weg (hinten) |
| `platt` | `{vorderradL: 1, ...}` platter Reifen, Auto sackt dort ab |
| `ohneRad` | `['vorderradL', ...]` Rad fehlt (dazu ein loses `Rad`) |
| `qualm` | Zahl = Reifenqualm, oder `{reifen, vorn, motor, auspuff}` je 0..1 |
| `schmutz` | 0..1 |
| `neulack`, `abwaschen`, `geist` | siehe Umlackieren |
| `blaulicht` | `true` = blinkt nach t, Zahl = eigene Blinkzeit (Standbild), 0 = aus. polizei, feuerwehr |
| `warnlicht` | ebenso, gelb, abschlepp |
| `ausleger`, `seil`, `pendeln`, `hub` | abschlepp: Auslegerhoehe 0..1, Seillaenge 0..1, Schwingen 0..1, Hubbrille 0..1 |
| `dachschild`, `schildlicht` | taxi: 0 = weg, bis 1 senkt es sich aufs Dach; Leuchten |
| `leiter` | feuerwehr: Dachleiter kippt hoch 0..1 |

**Umlackieren:** `farbe` = alter Lack, `farbe2` = neuer. `neulack: 0..1` laesst die neue Farbe von hinten nach vorn ueber das Auto laufen,
`abwaschen: 0..1` spuelt sie von oben in Schlieren wieder ab. `geist: .35` = alte Aufschrift TAXI scheint durch, `geist: 0` = ganz weg.
```js
const x = new Fahrzeug('taxi', { farbe2: 0xd01030 });
x.zeige({ neulack: weich(1, 2, t), abwaschen: weich(6, 9, t), geist: 0.3 }, t);
```

## Figuren im Auto: `a.sitz(name)`

Object3D auf der Sitzflaeche, x = Fahrtrichtung. `a.sitz('fahrer').userData.kopfhoehe` = Platz von der Sitzflaeche bis unter das Dach
(limo ca. .72 m, sport ca. .56 m, hohe Wagen 1.0). Kopfoberkante dorthin legen; ist die Figur groesser, verkleinern (sport ca. 0.75).
- Tafelfiguren muessen sich zur Kamera drehen; dabei die Drehung von `a.g` abziehen (`kopf.parent.worldToLocal(kamera)`).
- **renderOrder der Figuren unter 4 lassen** (Scheiben haben 5), sonst liegen sie vor dem Glas.
- Arm oder Kopf aus dem Fenster: Fenster mit `fensterFL: 1` oeffnen und an `a.punkt('fensterFL')` ausrichten.

## Ankerpunkte: `a.punkt(name)`

Object3D, bewegt sich mit dem Teil mit. Weltort: `a.punkt('dach').getWorldPosition(v)`. Falscher Name wirft einen Fehler mit der Liste aller Namen.
- alle: `dach haube heck bug kennzeichen motor kofferraum auspuff frontscheibe wischer lenkrad scheinwerferL/R ruecklichtL/R vorderradL/R hinterradL/R boden_vL boden_vR boden_hL boden_hR`
- Pkw, Transporter: `innenspiegel` (Duftbaum anhaengen), `armaturen spiegelL/R fensterF fensterH fensterFL ...`
- pickup `ladeflaeche dachlampen`; polizei/feuerwehr `blaulicht`; abschlepp `haken auslegerspitze brille warnlicht`
- feuerwehr `trittL trittM trittR` (Trittbrett hinten, Feuerwehrleute stehen hier), `griffstange schlauch leiterspitze`; bus `tuer einstieg`

Dinge aufs Dach stellen: `a.punkt('dach').add(schild)` und `federn: -0.06`.

## Kleinteile (jeweils `.g` in die Szene haengen)

```js
// Parkkralle: schwenkt um das Rad, Scheibe klappt vor die Muttern, Schloss schnappt ein (u 0..1)
const k = new Kralle({ r: a.T.r }); a.punkt('vorderradL').add(k.g); k.zeige(u, { zittern: 0 }, t);
// Reifenstapel und loses Rad (rollt, eiert, kippt um); Rad liegt auf y = 0
const st = new Reifenstapel({ n: 4 }); st.zeige({ wackeln: 0.5 }, t);
const r = new Rad({ r: 0.37, stil: 'speichen' }); r.g.position.x = s; r.zeige({ strecke: s, eiern: 0.4, kippen: 0 }, t);   // stil: speichen sport alt taxi lkw
// Glas- oder Blechsplitter; Argument = Sekunden seit dem Bruch (negativ = unsichtbar)
const g = new Scherben({ art: 'glas', ort: [0.2, 1.2, -0.9], wurf: [0, 1.2, -3] }); g.zeige(t - tBruch);
// Feuerwehrschlauch durch beide Seitenfenster (limo): Punkte in Metern, voll 0..1 = Druck
const s = new Schlauch({ r: 0.09, P: [[-1,.05,-4],[.1,.4,-2.6],[.2,1.13,-1.2],[.1,1.15,0],[.2,1.13,1.2],[.1,.4,2.6],[1,.05,4]] });
s.zeige({ voll: weich(2, 2.4, t), zittern: 1 }, t);   a.zeige({ bruchFL: 1, bruchFR: 1 }, t);
// Qualmwolke frei: q.zeige(staerke 0..1, t)
const q = new Qualm({ farbe: 0x8d8f98, steig: 1.9, gross: 0.8 });
```

**Abschleppen:** beide Autos in derselben Gruppe, `schleppe` jedes Bild nach dem Setzen des Trucks aufrufen.
```js
truck.g.position.x = x(t); truck.zeige({ strecke: x(t), hub: u, ausleger: .25, seil: .35, warnlicht: true }, t);
schleppe(truck, limo, u, { schwank: 0.05 * Math.sin(t * 3) });      // Vorderraeder angehoben; { ende: 'heck' } = Hinterraeder
```

## Szenen aus den Entwuerfen

```js
// Kofferraum springt auf, Kamera schaut aus dem Kofferraum nach oben
limo.zeige({ kofferraum: Math.min(1, 1.15 * weich(1, 1.25, t)) }, t);   // Kamera etwa bei [-1.5, .62, .15] mit Blick auf [-3.4, 1.7, -.1], fov 70
// Auffahrunfall: Beule waechst, Stossstange haengt und faellt
limo.zeige({ dellen: { heck: 0.7 * weich(2, 2.08, t) }, stossstange: weich(2, 2.2, t) + weich(3, 3.4, t), nick: 0.04 * stoss(t, 2) }, t);
// gruener Wagen mit Schleife, Fluegeltuer auf
sport.zeige({ fluegelL: weich(1, 1.8, t), licht: 1 }, t);
// Lichthupe des Pickups
pickup.zeige({ licht: Math.sin(t * 25) > 0 ? 2 : 0.3 }, t);
```

## Leistung

- Ein ausfuehrlicher Wagen hat 150 000 bis 280 000 Dreiecke, Bauzeit 1 bis 2,5 s, kostet je Bild rund 0,5 s bei voller Breite. Hoechstens 3 ausfuehrliche Wagen je Szene, Rest mit `grob: true` (Bauzeit ca. 0,4 s, kaum messbare Bildzeit).
- Wagen einmal in `bau()` bauen, nie in `zeige()`. `dellen` rechnet nur neu, wenn sich der Wert aendert.
- Dichter Qualm deckt die Tuschelinien dahinter ab, duenner Rand laesst einzelne durch. Lichthoefe sind durchsichtig: Linien dahinter bleiben sichtbar.
- `car.js` mit `makeCar` bleibt unveraendert vorhanden, ist aber deutlich schlichter. Fuer neue Szenen `Fahrzeug` nehmen.
