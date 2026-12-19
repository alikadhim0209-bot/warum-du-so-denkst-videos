"""77_v42_laufmessung.py - misst einen Lauf in einer GESPEICHERTEN Szene (nur lesen, nichts wird veraendert).

Aufruf:  blender -b <szene.blend> -P pipeline/blender/77_v42_laufmessung.py -- <rig> <von> <bis> <ausgabe.json>
Dieselbe Messung (pruefung42.lauf_messen) fuer den Lauf aus 4.1 und den aus 4.2, damit der Vergleich fair ist.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio.v42 import pruefung42  # noqa: E402

rig_name, f0, f1, aus = sys.argv[sys.argv.index("--") + 1:][:4]
rig = bpy.data.objects[rig_name]
m = pruefung42.lauf_messen(bpy.context.scene, rig, int(f0), int(f1), rig.matrix_world.translation.z if False else 0.12)
Path(aus).write_text(json.dumps(m, indent=1), encoding="utf-8")
print("MESSUNG", json.dumps({k: v for k, v in m.items() if k != "reihe"}))
