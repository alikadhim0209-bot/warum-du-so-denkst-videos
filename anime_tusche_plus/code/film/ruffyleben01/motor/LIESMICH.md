# 2D-Motor zorogeboren01 – Anleitung für Szenen-Agenten

Flach 2D, nur Three.js. Vorbild zum Abschreiben: `szenen/_test.js` (3 Szenen mit allem). Bauplan: `P\BAUPLAN.md`.

## Rendern (aus dem Paket-Ordner `code/`; `<W>` = `film/ruffyleben01`, `<P>` = eigener Ausgabe-Ordner)
```
node render/render.mjs <W> --bild 900 --param "o=nur:C" --aus <P>/pruefung/<agent>/c_900.png
node render/render.mjs <W> --von 866 --sekunden 8 --vorschau --param "o=nur:C" --aus <P>/pruefung/<agent>/c.mp4
```
- Ein `--param`, Werte mit `;`: `o=nur:C;ohneut:1;q:PREVIEW`
  - `nur:C` nur `abschnitt_C.js` laden (auch `nur:C,D`); **die Zeit bleibt Filmzeit** → `--bild`/`--von` = Bildnummer im Film (t × 30)
  - `ohneut:1` ohne Untertitel · `q:PREVIEW` intern 1× (schnell, etwas kantig) · `test:1` nur `_test.js` (`ue:klinge` schaltet dort die Übergänge um)
- `--vorschau` = 540×960. Voll = intern 2160×3840 → Lanczos → 1080×1920.
- Bildnummern der Szenen: in der Browser-Konsole `film.szenen` (`--server`), oder t = `satz(n).start` aus `daten/zeiten.json` × 30.
- Gemessen (RTX 5070, zwei Figuren im Bild): voll 13 Bilder/s, Vorschau 35 Bilder/s, `q:PREVIEW` 30 Bilder/s.
- `--pngs` legt `W\ausgabe\bilder\` an: danach wieder löschen.

## Szenendatei `szenen/abschnitt_X.js`
```js
export const szenen = [{
  id: 'C03', von: 52, bis: 54,                 // Satznummern; Szene läuft von satz(52).start bis satz(55).start
  ut: 'unten',                                 // 'oben' | 'mitte' | 'unten' | 'aus'  oder je Satz: { std: 'unten', 53: 'oben' }
  stark: ['Pfahl', 'frei'],                    // starke Wörter (größer, mit Ruck); GROSS geschriebene und Wörter mit „!“ automatisch
  ein: { art: 'iris', punkt: [540, 1100] },    // Übergang von der Szene davor (siehe unten); erste Szene des Films: keiner
  baue(b) {                                    // b = eigene „Sicht“ dieser Szene (darf async sein)
    const ort = baueOrt(b, {});                // Ort: for (const s of ort.schichten) b.ebene(s.gruppe, s.ebene, { parallaxe: s.parallaxe });
    const fig = erstelle…(b.stil, { x: 540, y: ort.boden, variante: 'zoro_alt' });
    poseStehenGriff(fig); merkeRuhe(fig);      // Ruhe einmal merken (nach Bau + Grundpose)
    b.ebene(fig.wurzel, 60);                   // JEDE Figur/Schicht über b.ebene (Schablone wird je Gruppe geleert)
    return {
      zeichne(t, tLokal) { … },                // t = Filmzeit in s, tLokal = t − Szenenstart. NUR aus t rechnen.
      entferne() {},                           // optional; Geometrien/Materialien/Texturen der Sicht räumt der Motor selbst weg
    };
  },
}];
```
Pflicht:
- `zeichne` hängt **nur von t** ab (kein Zähler, kein `+=` über Bilder, kein Date.now/Math.random) → Einzelbild = Bild im Durchlauf (geprüft per Prüfsumme).
- `zeichne` muss auch kurz **vor dem Start und nach dem Ende** der Szene stimmen (bis 0,45 s; währenddessen läuft der Übergang, beide Szenen sind sichtbar).
- Innerhalb einer Figur/Schicht keine weitere `THREE.Group` (nur `Object3D`), sonst geht die Ebene verloren. Nichts direkt in `b.welt` hängen.
- Aufeinanderfolgende Szenen lückenlos (`bis + 1` = nächstes `von`), sonst gibt es dort keinen Übergang und Papier statt Bild.

## Bühne `b` (buehne2d.js)
- Bild 0…1080 × 0…1920, y nach oben. `b.stil` (Comic, für alle Bau-Funktionen), `b.o` (Parameter).
- Kamera: `b.kamera = { x, y, zoom, dreh }` oder kurz `b.schaue(x, y, zoom, dreh)`: Weltpunkt (x, y) liegt in der Bildmitte; Start 540, 960, 1, 0. Jedes Bild setzen.
- `b.ebene(gruppe, nr, { parallaxe })`: 0–9 Himmel, 10–29 fern, 30–49 Mitte, 50–79 Figuren (weiter unten = höher), 80–89 Vordergrund, 90–94 Effekte. Parallaxe 1 = Welt, 0 = fest am Bild.
- `b.hudEbene(gruppe, nr = 95)`: fest am Bild (Schrift, Banner). `b.setzeEbene(gruppe, nr)` zum Umsortieren.
- `b.zuBild(x, y)` Welt → Bildpunkt, `b.zuWelt(bx, by)`, `b.bildVon(objekt, lx, ly)` Bildpunkt eines Knochens/Objekts (z. B. Auge: `b.bildVon(fig.knochen.lid_R, 0, -8)`).
- `b.hintergrund = new THREE.Color(0x…)`: Farbe hinter allem (falls der Ort eine Lücke lässt).
- Schrift als Fläche: `schriftMesh('Text', { groesse, farbe, kontur, schatten, maxBreite })`.

## Zeit (zeit.js)
`satz(n)` → `{ start, ende, woerter:[{ w, s, e }] }` (Filmzeit), `wort(n, 'Text')` → Zeit des Wortes (für „gesagt = animiert“), `wortEnde`, `woerterVon(a, b)`,
`anteil(t, t0, t1)`, `weich(t, t0, t1)`, `huegel(t, t0, t1, rampe)`, `ease`, `easeEin`, `easeAus`, `easeRuck`, `mische`, `klemme`, `zufall(seed, i)`, `rauschen(x, seed)`.
```js
const tSchlag = wort(64, 'schneidet');         // genau dann trifft die Klinge
const k = weich(t, tSchlag - 0.25, tSchlag);   // 0 → 1
```

## Bewegung (bewegung2d.js) – Reihenfolge je Bild einhalten
```js
haltung(fig, 'ruhe');                          // 1. Grundpose (oder mischePosen / posenFolge / setzePose / fig.pose über haltung(fig, name, k))
atmen(fig, t);                                 // 2. Zusätze (addieren sich auf die Grundpose)
gehenSeite(fig, t, { x0: 150, x1: 900, t0, t1 });   // setzt auch fig.wurzel.position.x; Fuß am Boden rutscht nicht
sprechen(fig, t, woerterVon(61, 61));          // nur die Figur, die spricht (Erzähler-Sätze: niemand bewegt den Mund)
blinzeln(fig, t, 7);                           // seed je Figur verschieden
fig.aktualisiere();                            // 3. zum Schluss
```
- Pose = `{ knochen: winkel, …, versatz: [dx, dy], mund, lider }`; fehlende Knochen = Ruhe. `lesePose(fig)` liest die aktuelle Pose (z. B. nach `fig.greife`), `merkePose(name, tabelle)`.
- `mischePosen(fig, A, B, k)` weich; `posenFolge(fig, t, [{ t, pose, halte }, …])` für Abläufe (Ausholen → Schlag → Ausschwingen).
- `gehenVorn(fig, t, { tempo, staerke, arme })`: Schritte auf der Stelle, `staerke` weich 0 → 1 → 0 (Anlauf/Auslauf). `stelleFuss(fig, 'L', [x, y])` Fuß frei setzen.
- `gehenSeite`: Standard Seitschritte (85 px × Maßstab); größere `schritt` → Beine kreuzen. Arme: `arme: 'beide' | 'L' | 'R' | false` (Arm am Schwertgriff nicht schwingen).

## Effekte (effekte2d.js)
Muster: beim Bauen `const f = funken(b, { x, y, t0 })`, in `zeichne`: `f.zeichne(t)` (gleiche Uhr wie t0). `opt.fest: true` = fest am Bild, `opt.ebene`.
`schnittlinie` (x1,y1,x2,y2,t0) · `funken` · `staub` · `tempolinien` (punkt, von, bis | winkel) · `strahlen` (Hintergrund) · `wackeln(b, t, t0, { staerke })` (nach `b.schaue`) ·
`schriftKnall(b, 'SCHING!', x, y, t0, { fest: true })` · `banner(b, 'TEXT', { von, bis })` (oben, y von oben 330) · `blut` (dezent) · `regen` · `blaetter` (farbe rosa = Blüten) · `nebel` · `blasen` ·
`zahlZaehler(b, { von: 2000, bis: 2001, t0, dauer, x, y })`. Bausteine: `form(stil, punkte, farbe, { ordnung })` (mit Kontur), `flaeche(...)` (ohne).
Welt-Effekte wachsen mit dem Kamera-Zoom; Schrift-Effekte bei Nahaufnahmen mit `fest: true` setzen. Nie auf Gesichter legen.

## Übergänge (uebergang.js) – `ein:` der neuen Szene
`{ art, dauer (0,4–0,9), lage: 'mitte' | 'anfang', punkt: [x, y] | (alt, neu) => [x, y], … }` – Punkte in Bild-Pixeln der alten Szene.
| art | Wirkung | Angaben |
|---|---|---|
| `zoomPunkt` | Fahrt ins Auge/in einen Punkt, neue Szene wächst daraus | `punkt` (z. B. `(alt) => alt.auge()`), `zoom` |
| `zoomBild` | Fahrt in ein Bild/Fenster/Steckbrief, darin die neue Szene | `rechteck: [xMitte, yMitte, breite]` (9:16) |
| `klinge` | Blitzstrich schneidet das Bild, Hälften gleiten weg | `punkt`, `winkel` |
| `vordergrund` | etwas fährt durchs Bild (mehr in LIESMICH_PLUS Abschnitt 10) | `sorte: 'bambus'|'segel'|'mantel'|'welle'|'flamme'|'zeitung'|'rauch'|'wolke'|'nebel'|'schnee'|'blasen'`, `richtung` (auch hoch/runter) |
| `iris` | Kreis öffnet sich (auch für Match-Form: gleiche runde Form in beiden Szenen an `punkt`) | `punkt` |
| `schub` | Comic-Panel schiebt | `richtung: 'links'|'rechts'|'hoch'|'runter'` |
| `wirbel` | Wirbel mit Blättern/Blüten | `punkt`, `farbe` |
| `blinzeln` | Lider zu und auf (nie ganz zu) | `punkt` (Höhe) |
| `reissschwenk` | schneller Schwenk mit Wischspur | `richtung` |
Damit `punkt` der alten Szene folgt: die alte Szene gibt in ihrem Rückgabe-Objekt eine Funktion mit (`auge: () => b.bildVon(...)`). Jedes Mal eine andere Art wählen.
Bei `zoomPunkt`/`zoomBild` wird die neue Szene kurz kleiner gezeigt: der Ort sollte rundum größer als das Bild sein.

## Untertitel (untertitel.js)
Laufen automatisch aus den Wortzeiten (Wort für Wort, weiß/rot, 2–4 Wörter, höchstens 2 Zeilen, x 105–885). Die Szene bestimmt nur `ut` und `stark`.
Lage so wählen, dass die Schrift nie auf einem Gesicht liegt (oben ≈ 425, mitte ≈ 900, unten ≈ 1275 px von oben; ut: 'auto' + autoUt() wählt selbst; Höhe bis ca. 200 px).

## Markenzeichen (markenzeichen2d.js)
`rahmen(b, { x, y, breite, ordnung })`, `schild(b, { x, y, breite, pfosten, ordnung })`, `aufdruck(b, { x, y, breite, ordnung })` → Object3D, in eine Orts-Schicht hängen
(`schicht.add(...)`, `ordnung` = renderOrder über der Wand/Kiste). „One Piece“ + „22“; 2–4 Stellen im Film, 1× gut erkennbar.

## Bekannte Grenzen
- Schraffur der Figuren (stile.js) hängt am Bildschirm, nicht an der Figur: bei Kamerafahrt/Zoom wandert das Strichmuster leicht.
- Figuren sind von vorn gezeichnet: Gehen zur Seite ist ein Seitschritt; ein Bein „nach vorn“ wird gestaucht, nicht im Profil gezeigt.
- Mund: nur auf/zu je Silbe (keine Mundformen). Übergänge brauchen zwei gebaute Szenen (kurz doppelte Last).

## Fassung 2: Figuren sprechen selbst
- `zitat(n)` aus `motor/zeit.js` liefert für Sätze mit wörtlicher Rede `{ sprecher, von, bis, woerter }` (sonst null). In dieser Zeit bewegt NUR die sprechende Figur den Mund: `sprechen(fig, t, zitat(n).woerter)`; alle anderen Münder zu. Sätze mit Zitat: 14, 35, 36, 38 (kindzoro), 33 (kuina), 59, 65, 83, 86, 100, 106, 124, 156 (zoro), 61, 120 (ruffy), 82, 87 (mihawk), 105 (sanji).
