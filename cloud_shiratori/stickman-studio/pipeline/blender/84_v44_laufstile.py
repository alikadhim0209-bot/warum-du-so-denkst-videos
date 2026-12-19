"""84_v44_laufstile.py - Vorschau: das eigene Rennen jeder Figur (Version 4.4) nebeneinander.

Aufruf:  blender -b --factory-startup -P pipeline/blender/84_v44_laufstile.py
Ergebnis: charakterdesign_v4_4/01_vorschau/laufstile/bild_*.png und laufstile_messung.json

Alle vier Grundcharaktere rennen gleichzeitig 4,5 m auf eigenen Bahnen (rennen44 mit stil44.RENNEN). Im Produktionstest
rennen nur Max (zweimal) und Brandt (Trab); hier sieht man auch Lea und Gerda. Gemessen werden Schritttakt, Dauer der
Schritte, Tempo und Vorlage - je Figur.
"""
import json
import math
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

from studio import camera, lighting, render, stage  # noqa: E402
from studio.bl_utils import new_action  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v42 import strasse42  # noqa: E402
from studio.v44 import figur44, motion44  # noqa: E402

V44 = ROOT / "charakterdesign_v4_4"
SPECS = V44 / "03_figuren" / "specs"
OUT = V44 / "01_vorschau" / "laufstile"
GZ = strasse42.GEHWEG_Z


def main():
    scene, cam = stage.new_stage("SC_laufstile_v44", "tag_mittag", "final", boden_material="MAT_welt_sand")
    strasse42.strasse42(scene)
    mat3.toenen("tag_mittag")
    bahnen = {"gerda": 0.35, "lea": 0.95, "brandt": 1.55, "max": 2.15}
    figs, ds = {}, []
    for i, (cid, y) in enumerate(bahnen.items()):
        fig = figur44.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"], cam)
        fig["rig"].location = (-6.0, y, GZ)
        fig["rig"].rotation_euler = (0.0, 0.0, math.radians(90.0))
        new_action(fig["rig"], f"ACT_lauf_{cid}")
        figs[cid] = fig
    figur44.zur_kamera(cam)
    bpy.context.view_layer.update()
    mess = {}
    ende = 1
    for cid, y in bahnen.items():
        d = motion44.Darsteller44(figs[cid], seed=7)
        fe = d.rennen44(10, [(-1.5, y)], ende_richtung=90.0)
        ende = max(ende, fe + 20)
        ds.append(d)
        w = d.wege[-1]
        dauern = [b - a for a, b in zip(w["kontakte"], w["kontakte"][1:])]
        r = d.stil["renn"]
        mess[cid] = {"dauer_bilder": fe - 10, "schritte": len(w["kontakte"]), "takt_bilder": [min(dauern), max(dauern)],
                     "takt_median": statistics.median(dauern), "tempo_m_s": round(r["tempo"] * 30, 2), "vorlage_grad": r["neigung"],
                     "boden_anteil": r["stand"], "armschwung": r["arme"], "fusshoehe_anteil_bein": r["hub"]}
    for d in ds:
        d.backen(1, ende)
    scene.frame_start, scene.frame_end = 1, ende
    lighting.apply(scene, "tag_mittag", -5)
    camera.set_shot(cam, (-3.6, 1.25, GZ + 0.62), 2.9, 28.0, 6.0, 0.0, 32)
    OUT.mkdir(parents=True, exist_ok=True)
    bilder = [20, 30, 40, 50, 60, 72, 86]
    for f in bilder:
        render.render_still(scene, OUT / f"bild_{f:04d}.png", frame=f)
    (OUT / "laufstile_messung.json").write_text(json.dumps({"bilder": bilder, "figuren": mess}, indent=1, ensure_ascii=False), encoding="utf-8")
    print("LAUFSTILE", mess)


if __name__ == "__main__":
    main()
