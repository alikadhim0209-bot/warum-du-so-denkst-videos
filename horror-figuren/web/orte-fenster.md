# Orte für „Er zählt die Fenster“

`web/orte-fenster.js` braucht `bau-echt.js`, `bausteine.js`, `maschine.js`; nur die Straße zusätzlich `auto-mama.js` und `cc0/`.

```js
import { baueFenster } from '/orte-fenster.js';
const w = await baueFenster('hof');        // Szene in w.s
w.auge([x, y, z]);                         // Schnee folgt der Kamera (vor w.zeit)
w.zeit(t);                                 // alles hängt nur von t und den gesetzten Schaltern ab
const c = w.kameras.sims;                  // { p, z, fov } fertig für 9:16
```

- 1 Einheit = 1 Meter. `w.punkte.<name>` = [x, y, z] für Füße oder Gegenstände, `w.teile.<name>` = bewegliche Gruppen, `w.l.<name>` = Lichter.
- Alle Schalter laufen von 0 bis 1, setzen einen Zustand und dürfen in jedem Bild in beliebiger Reihenfolge gerufen werden. Weiche An- und Abläufe macht der Film (z. B. `weich()`).
- Kamera: `near` .05, `far` 260 (Orte mit Blick nach draußen). Look der Testbilder: `{ kontrast: 1.04, vig: .72, linie: 2.7 }`.
- `w.wind` 0..1 treibt den Schnee zur Seite, `w.schneeNetz.visible = false` schaltet ihn ab.
- Prüfen: `NODE_PATH=$(npm root -g) node film/ort-fenster.js <ausgabe> hof` rechnet alle empfohlenen Kamerapunkte (Seite `web/orte-fenster.html`, vorher `npm i three@0.170.0` in `web/`).

**Gemeinsamer Grundriss (Weltmaße):** Haus A (Du und Mutter) hat die Hoffront bei z = 0 und die Ecke bei (0, 0). Der 12. Stock liegt bei y = 33,6 (2,8 m je Stockwerk). Haus B steht 30 m gegenüber. Wohnzimmer, Hof, Nachbar und Flur passen genau aneinander.

## 1. `hof`: zwei Hochhäuser, Sims, Tiefblick
Weltmaße, y = 0 ist der Hof. Sims: 30 cm tief, Oberkante y = 33,6, Brüstung der Fenster 80 cm darüber.

- **Laufweg Sims:** `w.weg(s)` mit s = 0 (Fenster der Mutter, x = −4) bis 11,8 (Fenster des Nachbarn, z = −7,6), Hausecke bei s = 4. Liefert `{ p, ry, aussen }`: Ort, Laufrichtung und Blickrichtung mit dem Rücken an der Wand. Zwischen Wand und Kante sind 30 cm, also seitlich gehen lassen.
- **Schalter:** `w.fenster(links, rechts)` Fenster der Mutter, `w.fensterNachbar(l, r)` (offen voreingestellt), `w.lampeNachbar(k)`, `w.mutterTuer(k)` helle Tür hinten in der Wohnung (fliegt auf), `w.lichtB.setze(licht, vorhang)` das helle Fenster drüben: Licht 1/0, Vorhang 0 offen bis 1 zu (Figuren dahinter werden zum Umriss), `w.treppeB(stock)` Treppenlicht drüben wandert mit, `null` = aus.
- **Punkte:** `taeterB`, `frauB` (Zimmer drüben), `simsStart`, `simsEcke`, `simsNachbar`, `haustuerA`, `haustuerB`, `wegMitte`.
- **Kameras:** `start` (Mann im Fenster, Tele), `startWeit` (dunkle Front, ein Licht), `zwillinge` (beide Häuser), `sims`, `ecke`, `seite` (Richtung Nachbar), `tief` (Blick nach unten), `vogel`, `unten`, `hof` (Hof auf Augenhöhe).
- Rechenzeit: 0,5 bis 0,8 s je Bild bei 1080 × 1920.
