# Strichwelt 3D: Stil-Baukasten

Dick umrandete Strichfiguren in einer gemalten 3D-Welt (Autos, Autobahn, Cockpit).
`src/nachbau.js` baut die ersten 10,17 s der Vorlage nach (305 Bilder).

| Datei | Inhalt |
|---|---|
| `src/nachbau.js`, `src/nachbau.captions.json` | Szenenablauf, Kameras, Untertitel (bildgenau) |
| `src/engine.js` | Renderer: Tuschelinien, Leuchten, Farben, Schärfe |
| `src/puppe.js`, `koepfe.js`, `posen.js`, `spuren.js` | Figuren: Zeichenwerkzeug, Köpfe, Haltungen je Bild, Lage im Bild |
| `src/auto_rot.js`, `rot_maler.js`, `rot_spuren.js` | rotes Auto: 3D-Modell und gemalte Ansichten |
| `src/auto_suv.js`, `auto_suv_bahn.js`, `suv_scheiben.js` | weißer Geländewagen, blaues Auto, ferne Wagen, Fahrwege |
| `src/schwaden.js` | Staub, Rauch, Dampf |
| `src/himmel.js`, `kulissen.js`, `landschaft.js`, `strasse.js`, `umrisse.js` | Himmel, Wolken, Bäume, Schilder, Straße |
| `src/innen*.js`, `scheiben*.js`, `mal.js` | Innenraum des roten Autos, Malwerkzeuge |
| `src/cockpit.js` | Blick aus dem weißen Geländewagen |
| `src/car.js`, `src/world.js` | einfache 3D-Autos und Umgebung für freie Blickwinkel |

## Was sich wiederverwenden lässt

- **Frei verwendbar:** Figuren und Köpfe, Himmel, Straße, Schilder, Staub, Untertitel, Renderer, die 3D-Autos in `car.js`,
  `auto_suv.js` und `auto_rot.js`.
- **Nur für diese Kamerafahrten:** die gemalten Ansichten des roten Autos (`rot_spuren.js`), Baumreihen (`umrisse.js`),
  Innenraum, Cockpit und die Tabellen mit Haltungen und Fahrwegen je Bild.
- Umrisse, Farbwerte und Bewegungen sind aus der Vorlage vermessen, zum Teil automatisch nachgezeichnet.
  Bilddateien oder Ausschnitte der Vorlage sind nicht enthalten.

## Rendern

```
cd src && npm install
TIMES=1.05,3.4 node render.js nachbau out     # Testbilder
node render.js nachbau out 0 305              # alle Bilder, Bereiche parallel möglich
ffmpeg -framerate 30 -i out/f_%05d.jpg -i ton.wav -c:v libx264 -crf 17 -pix_fmt yuv420p video.mp4
```

Playwright mit Chromium muss installiert sein. Der Ton der Vorlage liegt nicht im Repository.
