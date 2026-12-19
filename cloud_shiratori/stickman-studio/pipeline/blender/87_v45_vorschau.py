"""87_v45_vorschau.py - Pruefblatt der Haende 4.5: alle 13 Handformen, nah und fern, vor heller und dunkler Kleidung.

Aufruf:  blender -b --factory-startup -P pipeline/blender/87_v45_vorschau.py
Ergebnis: charakterdesign_v4_5/01_vorschau/haende/nah_XX.png, fern_XX.png (XX = Nummer der Form)
Linke Hand der Figur: erhoben neben dem Kopf (aufrechte Formen). Rechte Hand: vor dem Bauch (Lesbarkeit vor dem Koerper).
"""
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, lighting, render, stage  # noqa: E402
from studio.bl_utils import new_action  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v42 import strasse42  # noqa: E402
from studio.v44 import motion44  # noqa: E402
from studio.v45 import figur45, hand45  # noqa: E402

V45 = ROOT / "charakterdesign_v4_5"
SPECS = ROOT / "charakterdesign_v4_4" / "03_figuren" / "specs"
OUT = V45 / "01_vorschau" / "haende"
GZ = strasse42.GEHWEG_Z


def main():
    scene, cam = stage.new_stage("SC_haende_v45", "tag_mittag", "final", boden_material="MAT_welt_sand")
    strasse42.strasse42(scene)
    mat3.toenen("tag_mittag")
    ds = []
    for cid, x in (("max", -0.45), ("brandt", 0.45)):
        fig = figur45.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"], cam)
        fig["rig"].location = (5.6 + x, 1.3, GZ)
        new_action(fig["rig"], f"ACT_haende_{cid}")
        d = motion44.Darsteller44(fig, seed=3)
        M = d.M
        d.hand["L"] = motion44.Kurve(d.hand_lokal("L", (M["schulter"][0] + 0.17, -0.07, M["C"][2] + 0.02)))
        d.hand["R"] = motion44.Kurve(d.hand_lokal("R", (0.07, -0.25, d.S["hueft_z"] + 0.16)))
        ds.append(d)
    figur45.zur_kamera(cam)
    n = len(hand45.HANDFORMEN45)
    import studio.v43.hand43 as h43
    h43.handform = hand45.handform
    for d in ds:
        d.backen(1, n + 2)
        for i, form in enumerate(hand45.HANDFORMEN45):
            for side in "LR":
                hand45.handform(d.rig, side, form, frame=i + 1)
    lighting.apply(scene, "tag_mittag", -5)
    OUT.mkdir(parents=True, exist_ok=True)
    for name, H, zz in (("nah", 1.9, 0.95), ("fern", 4.6, 1.5)):
        camera.set_shot(cam, (5.6, 1.3, GZ + zz), H, 0.0, 6.0, 0.0, 40)
        for i in range(n):
            render.render_still(scene, OUT / f"{name}_{i:02d}.png", frame=i + 1)
    print("HAENDE", hand45.HANDFORMEN45)


if __name__ == "__main__":
    main()
