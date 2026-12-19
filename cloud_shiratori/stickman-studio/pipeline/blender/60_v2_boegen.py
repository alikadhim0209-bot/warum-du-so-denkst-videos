"""60_v2_boegen.py - rendert die Einzelbilder fuer die Designboegen des Charakterdesigns v2.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/60_v2_boegen.py -- [--variante A|B|C] [--nur ansichten|mimik|besetzung]

Je Variante: 4 Ansichten der Hauptfigur (vorn, dreiviertel, Seite, hinten), 12 Gesichtsausdruecke,
1 Gruppenbild der vier Figuren. Ausgabe als Einzelbilder nach docs/bilder/v2/roh/; die beschrifteten Boegen
setzt danach pipeline/tools/v2_boegen_montage.py zusammen. Schreibt auch library/characters_v2/specs/*.json.
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, lighting, render, stage  # noqa: E402
from studio.bl_utils import save_blend  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v2 import character2, face2, mat2  # noqa: E402

LIB = ROOT / "library" / "characters_v2"
ROH = ROOT / "docs" / "bilder" / "v2" / "roh"


def buehne(name):
    scene, cam = stage.new_stage(name, "tag_mittag", "final", boden_material="MAT_welt_creme")
    return scene, cam


def blick(scene, cam, ziel, hoehe, richtung, elev=5, lens=40, licht="tag_mittag"):
    camera.set_shot(cam, ziel, hoehe, richtung, elev, 0.0, lens)
    lighting.apply(scene, licht, richtung)
    mat2.licht_abgleichen(lighting.PRESETS[licht]["schatten"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--variante", default=None)
    ap.add_argument("--nur", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    cast = json.loads((LIB / "besetzung.json").read_text(encoding="utf-8"))
    ROH.mkdir(parents=True, exist_ok=True)
    (LIB / "specs").mkdir(exist_ok=True)
    for var in ("A", "B", "C"):
        if a.variante and a.variante != var:
            continue
        specs = cast[var]
        for sp in specs:
            (LIB / "specs" / f"{sp['id']}.json").write_text(json.dumps(sp, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        # ---- Hauptfigur: Ansichten und Mimik
        scene, cam = buehne(f"SC_v2_{var.lower()}")
        fig = character2.build(specs[0], bpy.data.collections["COL_figuren"])
        rig, M = fig["rig"], fig["masse"]
        r = scene.render
        if a.nur in (None, "ansichten"):
            r.resolution_x, r.resolution_y = 720, 1100
            mitte = (0, 0, M["hoehe"] * 0.52)
            for name, richtung in (("1_vorn", 0), ("2_dreiviertel", 38), ("3_seite", 90), ("4_hinten", 180)):
                blick(scene, cam, mitte, M["hoehe"] * 1.22, richtung)
                render.render_still(scene, ROH / f"{var}_ansicht_{name}.png")
        if a.nur in (None, "mimik"):
            r.resolution_x, r.resolution_y = 560, 560
            blick(scene, cam, (0, 0, M["C"][2] - 0.02), fig["stil"]["R"] * 2.75, 0, 2, 60)
            for i, st in enumerate(face2.ZWOELF):
                face2.set_face(rig, stimmung=st)
                render.render_still(scene, ROH / f"{var}_mimik_{i + 1:02d}_{st}.png")
            face2.set_face(rig, stimmung=specs[0].get("start_gesicht", "neutral"))
        save_blend(LIB / f"CH2_{specs[0]['id']}.blend")
        # ---- Besetzung: vier Figuren nebeneinander (Querformat)
        if a.nur in (None, "besetzung"):
            scene, cam = buehne(f"SC_v2_{var.lower()}_besetzung")
            top = 0
            for i, sp in enumerate(specs):
                f = character2.build(sp, bpy.data.collections["COL_figuren"])
                f["rig"].location.x = (i - 1.5) * 0.78
                f["rig"].rotation_euler.z = 0.22 * (1.5 - i) / 1.5
                top = max(top, f["masse"]["hoehe"])
            r = scene.render
            r.resolution_x, r.resolution_y = 1920, 1080
            blick(scene, cam, (0, 0, top * 0.56), top * 1.55 * 16 / 9, 0, 4, 50)
            render.render_still(scene, ROH / f"{var}_besetzung.png")
        print("VARIANTE", var, "fertig")
    print("FERTIG")


if __name__ == "__main__":
    main()
