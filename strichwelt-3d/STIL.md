# Strichwelt 3D: Stil-Baukasten

Flache, dick umrandete Strichfiguren in einer gerenderten 3D-Welt (Autos, Autobahn, Cockpit).
`src/nachbau.js` baut die ersten 10,17 s der Vorlage nach.

| Datei | Inhalt |
|---|---|
| `src/figure.js`, `src/cast.js` | Figuren: Haltung, Gesichter, Frisuren, Besetzung |
| `src/car.js` | Autos (Limousine, Geländewagen, 80er-Kasten), Schäden, Scheiben |
| `src/world.js` | Himmel, Wolken, Straße, Wand, Bäume, Häuser, Tankstelle |
| `src/innen.js` | gemalter Innenraum und Cockpit in Ebenen |
| `src/engine.js` | Renderer: Tuschelinien, Leuchten, Farben |
| `src/nachbau.js`, `src/nachbau.captions.json` | Szenenablauf, Kameras, Untertitel |

## Rendern

```
cd src && npm install
TIMES=1.05,3.4 node render.js nachbau out     # Testbilder
node render.js nachbau out 0 305              # alle Bilder, Bereiche parallel möglich
ffmpeg -framerate 30 -i out/f_%05d.jpg -i ton.wav -c:v libx264 -crf 17 -pix_fmt yuv420p video.mp4
```

Playwright mit Chromium muss installiert sein. Der Ton der Vorlage liegt nicht im Repository.
