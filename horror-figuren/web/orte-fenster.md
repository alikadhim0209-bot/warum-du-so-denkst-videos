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

## 2. `wohnzimmer`: Wohnzimmer der Mutter, 12. Stock
Ursprung = Fußboden unter der Fenstermitte an der Außenkante der Fassade, Fenster nach +z. Raum x −2,4 bis 2,4, z −4,9 bis −0,3, Höhe 2,5. In Weltmaße: + (−4 / 33,6 / 0). Draußen liegen derselbe Hof, das Haus gegenüber und der Sims wie in `hof`.

- **Fenster:** 1,8 × 1,5 m, Brüstung 0,8 m, zwei Flügel nach innen. **Wohnungstür:** Rückwand, Mitte x = −1,5, 0,9 × 2,03 m, geht nach innen auf (Band links, Klinke bei x = −1,11, y = 1,05). Dahinter 4 m Hausflur.
- **Laufweg:** Tür (−1,5 / −4,05) → über den Teppich → Fenster (0 / −0,95). Der Tisch steht rechts (1,22 / −1,85, Ø 0,95, Höhe 0,745), das Sofa links an der Wand. Der Weg in der Mitte ist frei. Aus dem Fenster: Stuhl 2 (Sitz 0,46) → Fensterbank (0,8) → Sims (z = 0,16).
- **Schalter:** `vorhang(zu, spalt, mitte)` 0 offen, 1 bis auf den Spalt zu (Breite und Ort des Spalts in Metern, Vorgabe .05 und .42), `fenster(l, r)`, `wehen(k)` Schnee weht herein, `tasse(k)` 0 steht, 0–1 fällt vom Tisch (rund 0,4 s), 1–2 zerspringt, `lampe(k)`, `uhr(h, m)`, `klinke(k)`, `tuer(k)` (bis .07 hält die Kette, sie spannt sich mit), `kette(1/0)` vorgelegt oder hängend, `bruch(k)` Splitter an Schloss und Zarge, `spalt(licht, fuesse, dx)` Licht unter der Tür mit zwei Fußschatten, `flurlicht(k)`, `lichtB.setze(licht, vorhang)`, `treppeB(stock)`.
- **Punkte:** `mutterFenster`, `duFenster`, `tisch`, `tasse1`, `tasse2` (fällt), `vorTuer`, `hinterTuer`, `fensterbank`, `sims`, `taeterB` (im Zimmer gegenüber), `klinke`, `stuhl1`, `stuhl2`.
- **Kameras:** `totale`, `fenster`, `spalt` (Tele durch den Vorhangspalt auf das helle Fenster, dazu `vorhang(1, .12)`), `tisch`, `tassen`, `tuer`, `kette`, `tuerspalt`, `vonTuer` (aus dem Flur, dazu `tuer(1)`), `hinunter` (aus dem offenen Fenster in die Tiefe), `boden` (Scherben, dazu `tasse(2)`).
- Rechenzeit: 1,1 bis 1,6 s je Bild bei 1080 × 1920.
