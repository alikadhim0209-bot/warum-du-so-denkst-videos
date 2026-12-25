# Eigenes Bauteil: Kurzrezept
Jede Folge braucht zwei bis fuenf Dinge, die es im Baukasten noch nicht gibt. Lauffaehiges Muster mit Kommentaren: `src/muster_bauteil.js` (Klappstand aus Theke, Regal, Markise, Schild, dazu ein Schild auf einem Autodach).
Ansehen: `cd arbeit/KURZ/src && python3 bild.py . muster_bauteil 0,0.6,1,1.4,2.2,4 ../muster.jpg --w 360`

## So geht es
1. Erst suchen, ob es das schon gibt: `grep -n "export" src/aussen_*.js src/innen_*.js src/requisiten.js src/effekte.js`, Listen in `doc_wirk.md`, `doc_innen.md`, `doc_aussen.md`.
2. Eigene Datei `KURZ_hilfe.js` anlegen (der Name muss mit KURZ anfangen, sonst fehlt sie im Film). Klasse mit `this.g` (THREE.Group) und `zeige(u)`.
3. Feste Teile in EINEN `Bau` sammeln, jedes bewegliche Teil in ein eigenes `THREE.Group`, dessen Nullpunkt das Scharnier ist.
4. Zuerst allein ansehen (kleine Pruefszene wie im Muster), dann in die Folge setzen. Groesse gegen eine Figur pruefen: 1,74 m, Auto 1,4 m hoch.

## Bau (aus aussen_bau.js)
`const B = new Bau(o.W)`; `o.W` sind die Werkstoffe des Orts, damit passt das Teil von selbst zu Licht, Regen und Nacht. Am Ende `gruppe.add(B.fertig())`.

| Aufruf | Ergebnis |
|---|---|
| `B.kasten(stoff, [breit, hoch, tief], [x, y, z], { c: 0xrrggbb })` | Quader, Punkt = Mitte |
| `B.rohr(stoff, radiusUnten, radiusOben, hoehe, [x, y, z], { c, n: 16 })` | Zylinder oder Kegel, steht senkrecht |
| `B.stange(stoff, radius, [von], [bis], { c })` | Stab zwischen zwei Punkten |
| `B.profil(stoff, [[x, y], ...], tiefe, { c, p, r })` | Umriss, nach +z ausgezogen |
| `B.boden(stoff, breit, tief, [x, y, z], { c })` | liegende Flaeche |
| `B.geo(stoff, geometrie, { p, r, s, c })` | jede three.js-Geometrie, z. B. Kugel |
| `B.in({ p, r, s }, () => { ... })` | alles darin verschoben, gedreht, vergroessert |

Stoffe: `farbe` (matt, das Uebliche) `glanz` `metall` `leucht` (selbstleuchtend, mit `l: 1.3` heller) `ziegel` `putz` `beton` `schalung` (Holzbretter) `schindel` `asphalt` `wiese` `kies` `hecke` `glas`. Teile mit derselben `id: newId()` bekommen keine Tuschelinie dazwischen.

## Schilder, Markisen, Masten
- `tafel(breit, hoch, [['TEXT', groesse, '#farbe'], ...], { grund, rand, leucht: 0.3, doppel: true })` ist ein eigenes Netz, Vorderseite +z. Passt die Schrift selbst in die Breite ein. `doppel` nur, wenn man auch die Rueckseite sieht (dort steht der Text gespiegelt; besser zwei Tafeln Ruecken an Ruecken).
- `markise(B, x, y, z, breit, tief, gefaelle, farbe)` aus `aussen_stadt.js`, `schildmast(o.W, hoehe, tafel)` und `parkuhr`, `hydrant`, `tonne`, `laterne` aus `aussen_stadt.js` und `aussen_basis.js`.
- Eine Tafel nie genau auf eine Flaeche legen: 1 bis 2 cm Abstand, sonst flackert sie.

## Bewegen
- Alles aus einer Zahl `u` von 0 bis 1 berechnen, nichts merken und nichts aufsummieren. `klemm((t - t0) / dauer)` macht aus der Filmzeit ein `u`.
- Klappen mit Nachfedern: `feder(u)` im Muster. Mehrere Teile versetzt: jedes bekommt sein eigenes Stueck von `u`.
- Wegfliegen, aufploppen: `Ding` aus `aussen_bau.js` (`flug`, `plopp`).

## An etwas befestigen
- Am Auto: `a.punkt('dach').add(teil)`. Ankerpunkte (Liste in `doc_auto.md`): dach haube heck bug kofferraum kennzeichen auspuff lenkrad vorderradL/R hinterradL/R ... Dann faehrt, nickt und federt das Teil mit.
- `a.k` ist der Aufbau (nickt und federt mit), `a.g` das ganze Auto auf der Strasse. Was am Blech sitzt, an `a.k` oder einen Ankerpunkt.
- `vorderradL` liegt in der Radmitte, +z zeigt nach aussen, der Punkt lenkt mit, dreht sich aber nicht mit dem Rad. Autos zeigen nach +x, L ist die Fahrerseite (z < 0).
- Hand an ein Bauteil legen: `hand: { r: { ziel: teil.localToWorld(new THREE.Vector3(x, y, z)), vor: true } }`, vorher `a.g.updateWorldMatrix(true, true)`.

## Zum Halten in der Hand
Eine Zeichenfunktion statt eines 3D-Teils: `haelt: { r: (c, z) => flaeche(c, [[-2, -13], [2, -13], [2, 1], [-2, 1]], '#ffffff', z.w) }`. Einheit Zentimeter, Nullpunkt in der Faust, y nach unten, `flaeche` und `kreis` aus `figur_mal.js`. Fertige Gegenstaende: `doc_figur.md`.
