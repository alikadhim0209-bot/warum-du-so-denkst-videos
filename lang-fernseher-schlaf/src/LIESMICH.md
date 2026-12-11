# Warum du mit laufendem Fernseher einschläfst (Stickman, 16:9)

Blender baut Figur und Welt, Three.js rendert. Alles läuft headless.

```bash
pip install bpy edge-tts soundfile scipy numpy && npm install
B=/pfad/zum/build                       # Frames und Ton, nicht ins Repo
python3 blender/build_assets.py         # assets/figur.glb + assets/welt.glb
python3 tts.py $B                       # Sprecher + timeline.json (Einstellungen, Wörter, Untertitel)
MID=0.5 node render.js $B               # je 1 Testbild pro Einstellung -> $B/test
node render.js $B 0 2350                # Bilder rendern (Bereiche parallel starten)
python3 sfx.py $B                       # Musikbett + Geräusche + Mix
ffmpeg -framerate 30 -i $B/frames/f_%05d.jpg -i $B/mix.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest video.mp4
node thumb.js $B ../thumb.jpg
```

| Datei | Aufgabe |
|---|---|
| `story.py` | Skript: Einstellungen (`kind`) mit Sprecherzeilen |
| `blender/build_assets.py` | Strichfigur (Skelett, 15 Clips) und Sets (Schlafzimmer, Labor, Bühne, Haus, Requisiten) |
| `scene.js` | pro Einstellung: Set, Figuren, Licht, Kamera, Einblendungen. Jeder Frame nur aus der Zeit berechnet |
| `page.js` / `index.html` | Untertitel (aktuelles Wort gelb), Kapitel-Pille, Titelkarten, Karten |
| `sfx.py` | synthetisches Musikbett und Geräusche |

Vorzeichen in den Blender-Posen: hängende Knochen (Arme, Beine) gehen mit negativem X nach vorn,
stehende Knochen (Hüfte, Rumpf, Kopf) beugen sich mit positivem X nach vorn.
