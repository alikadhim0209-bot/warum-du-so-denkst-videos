# Das letzte Meer

Eigener Anime in einer selbst gebauten 3D-Welt (Blender + Three.js). Figur, Kleidung, Waffe, Ungeheuer, Welt, Himmel, Ton und Musik sind eigene Arbeit; keine KI-Videogeneratoren.

- `das-letzte-meer-teaser.mp4` – Teaser, 9:16, 1080 × 1920, 24 Bilder/s
- `poster.jpg` – Titelbild
- `web/` – drehbare 3D-Welt für den Browser (Three.js)
- `src/` – alle Skripte

## Neu bauen

Blender 4.5 als Python-Modul (`bpy`), dazu numpy, opencv, scipy, Pillow, OpenEXR-Unterstützung über Blender und die Erweiterung MPFB2 (Körper-Grundform, CC0).

1. `skygen.py tag 1.0` (ebenso `tot`, `rot`, `gold`) und `groundtex.py` – Himmel und Boden malen
2. `figur_bauen.py nur` – Held bauen → `blend/hero_raw.blend`
3. `shots.py sim S3 S4 S5 S6 S7 S8 S10` – Mantel und Schal berechnen
4. `shots.py render 0 1 S1 S2 S3 S4 S5 S6 S7 S8 S10` – 3D-Bilder rendern
5. `fx.py alle 0 1 S1 S2 S3 S4 S5 S6 S7 S8 S10` – Tuschelinien, Himmel, Nebel, Licht
6. `ton.py`, dann `schnitt.py teil 0 1` und `schnitt.py film`

`web_export.py` schreibt Figur und Welt für `web/`.

Schriften: Anton und Cinzel (SIL Open Font License).
