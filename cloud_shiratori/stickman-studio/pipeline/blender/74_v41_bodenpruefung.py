"""74_v41_bodenpruefung.py - allgemeine Bodenpruefung des Studios auf der GESPEICHERTEN Szene (frisch geladen).

Aufruf (macht 73_v41_test.py selbst):  blender -b <szene.blend> -P pipeline/blender/74_v41_bodenpruefung.py
Grund: Innerhalb des laufenden Szenenaufbaus las die Pruefung die Kennzeichnung der geplanten Flugphasen beim Rennen
(Eigenschaft 'studio_schwebt') nicht mit; auf der frisch geladenen Datei schon. So wird genau die Datei auf der
Platte geprueft. Ausgabe je Befund eine Zeile 'BODEN|status|objekt|text|bild'.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import qa_scene  # noqa: E402

rep = qa_scene.Report(bpy.context.scene, "S3_animation")
qa_scene.CHECKS["boden"](rep)
for it in rep.items:
    print(f"BODEN|{it['status']}|{it.get('objekt') or ''}|{it['text']}|{it.get('bild') if it.get('bild') is not None else ''}")
