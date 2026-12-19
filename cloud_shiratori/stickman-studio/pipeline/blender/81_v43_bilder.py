"""81_v43_bilder.py - rendert ausgewaehlte Bilder aus der GESPEICHERTEN Szene des Produktionstests 4.3 neu
(Kopie von 78_v42_bilder.py mit 4.3-Ordner; die 4.2-Datei bleibt unveraendert).

Aufruf:  blender -b charakterdesign_v4_3/05_animationstest/szene/SC_produktionstest_v43.blend -P pipeline/blender/81_v43_bilder.py -- <von-bis,von-bis,...> [ordner]
Gebraucht, wenn nach einer kleinen Korrektur nur einzelne Bilder neu muessen (alles andere ist unveraendert, die Szene
wird mit festen Zufallswerten gebaut). Ohne Ordner landen die Bilder in 05_animationstest/bilder.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import render  # noqa: E402
from studio.config import ROOT  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
ziel = Path(args[1]) if len(args) > 1 else ROOT / "charakterdesign_v4_3" / "05_animationstest" / "bilder"
bilder = []
for teil in args[0].split(","):
    a, _, b = teil.partition("-")
    bilder += list(range(int(a), int(b or a) + 1))
scene = bpy.context.scene
for f in sorted(set(bilder)):
    render.render_still(scene, ziel / f"bild_{f:04d}.png", frame=f)
print("NEU GERENDERT", len(set(bilder)), "Bilder nach", ziel)
