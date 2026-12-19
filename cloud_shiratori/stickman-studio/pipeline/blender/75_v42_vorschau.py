"""75_v42_vorschau.py - Einzelpruefungen fuer Version 4.2 vor dem grossen Test.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/75_v42_vorschau.py -- strasse   (Strasse 4.2 rendern + Schriftpruefung)
    blender -b --factory-startup -P pipeline/blender/75_v42_vorschau.py -- lea       (Leas Ausdruecke 4.1 und 4.2)
    blender -b --factory-startup -P pipeline/blender/75_v42_vorschau.py -- lauf      (Max rennt: Messung + Bildfolge)

Ausgabe in charakterdesign_v4_2/: 02_hintergrund/ (Strassenbilder, Schriftbericht), 04_boegen/roh/ (Lea),
01_analyse/lauf42/ (Bildfolge und Messung des neuen Laufs).
"""
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, lighting, qa_scene, render, stage  # noqa: E402
from studio.bl_utils import new_action, save_blend  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v41 import figur41, gesicht41  # noqa: E402
from studio.v42 import motion42, pruefung42, strasse42  # noqa: E402

V42 = ROOT / "charakterdesign_v4_2"
SPECS42 = V42 / "03_figuren" / "specs"
SPECS41 = ROOT / "charakterdesign_v4_1" / "03_figuren" / "specs"
LICHT = "tag_mittag"


def strasse():
    out = V42 / "02_hintergrund"
    out.mkdir(parents=True, exist_ok=True)
    scene, cam = stage.new_stage("SC_strasse42", LICHT, "final", boden_material="MAT_welt_sand")
    scene.eevee.use_raytracing = False
    ziele = strasse42.strasse42(scene)
    mat3.toenen(LICHT)
    bpy.context.view_layer.update()
    rep = qa_scene.Report(scene, "S2_layout")
    erg = pruefung42.pruefe_schrift(rep, scene)
    for it in rep.items:
        print(f"  {it['status']:8} {it['pruefung']:14} {it['text']}")
    (out / "beschriftung.json").write_text(json.dumps(erg, ensure_ascii=False, indent=1), encoding="utf-8")
    r = scene.render
    r.resolution_x, r.resolution_y = 1920, 1080
    ansichten = (("gesamt", (0.0, 1.6, 2.6), 6.5, 0, 4), ("links", (-4.5, 1.6, 2.4), 5.0, -15, 4),
                 ("mitte", (0.9, 1.6, 2.6), 4.0, 10, 4), ("rechts", (4.8, 1.6, 2.4), 5.0, 20, 4),
                 ("weit_links", (-9.5, 1.6, 2.8), 5.5, -10, 4), ("weit_rechts", (9.5, 1.6, 2.8), 5.5, 12, 4))
    for name, ziel, h, az, el in ansichten:
        camera.set_shot(cam, ziel, h, az, el, 0.0, 30)
        cam.data.dof.use_dof = False
        lighting.apply(scene, LICHT, az)
        render.render_still(scene, out / f"strasse42_{name}.png")
    r.resolution_x, r.resolution_y = 1200, 800
    for name, ziel, az in (("cafe", (-1.5, 2.4, 2.95), 0), ("cafe_schraeg", (-1.5, 2.4, 2.95), 30),
                           ("baeckerei", (2.45, 2.4, 2.97), 0), ("baeckerei_schraeg", (2.45, 2.4, 2.97), -30),
                           ("blumen", (5.20, 2.4, 2.95), 0)):
        camera.set_shot(cam, ziel, 1.6, az, 6, 0.0, 50)
        cam.data.dof.use_dof = False
        lighting.apply(scene, LICHT, az)
        render.render_still(scene, out / f"schild_{name}.png")
    save_blend(out / "SC_strasse42.blend")
    print("ZIELE", {k: v for k, v in ziele.items() if k != "schilder"})
    print("FERTIG strasse")


def lea():
    out = V42 / "04_boegen" / "roh"
    out.mkdir(parents=True, exist_ok=True)
    stimmungen = ["neutral", "gluecklich", "freundlich", "lachend", "ueberrascht", "geschockt", "wuetend", "genervt", "skeptisch", "stolz"]
    for version, specs in (("41", SPECS41), ("42", SPECS42)):
        scene, cam = stage.new_stage(f"SC_v42_lea_{version}", LICHT, "final", boden_material="MAT_welt_creme")
        mat3.toenen(LICHT)
        sp = json.loads((specs / "lea.json").read_text(encoding="utf-8"))
        fig = figur41.build(sp, bpy.data.collections["COL_figuren"])
        figur41.zur_kamera(cam)
        rig, M, S = fig["rig"], fig["masse"], fig["stil"]
        r = scene.render
        r.resolution_x, r.resolution_y = 560, 560
        R = S["R"]
        camera.set_shot(cam, (0, 0, M["C"][2] + 0.02), R * 2.95, 0, 2, 0.0, 60)
        lighting.apply(scene, LICHT, 0)
        for i, st in enumerate(stimmungen):
            _, _, _, _, _, bh, bk = gesicht41.stimmung_der_figur(rig, st)
            gesicht41.setze_gesicht41(rig, stimmung=st)
            pb = rig.pose.bones["face"]
            pb["brauen_hoch"], pb["brauen_kipp"] = bh, bk
            render.render_still(scene, out / f"lea{version}_{i + 1:02d}_{st}.png")
    print("FERTIG lea")


def lauf():
    out = V42 / "01_analyse" / "lauf42"
    out.mkdir(parents=True, exist_ok=True)
    scene, cam = stage.new_stage("SC_v42_lauftest", LICHT, "final", boden_material="MAT_welt_sand")
    scene.eevee.use_raytracing = False
    strasse42.strasse42(scene)
    mat3.toenen(LICHT)
    gz = strasse42.GEHWEG_Z
    sp = json.loads((SPECS42 / "max.json").read_text(encoding="utf-8"))
    fig = figur41.build(sp, bpy.data.collections["COL_figuren"])
    rig = fig["rig"]
    rig.location, rig.rotation_euler = (7.6, 1.05, gz), (0.0, 0.0, math.radians(-90.0))
    new_action(rig, "ACT_lauftest42_max")
    figur41.zur_kamera(cam)
    bpy.context.view_layer.update()
    X = motion42.Darsteller42(fig, seed=9, lebendig=1.2)
    fe = X.laufen(6, (1.0, 1.2), ende_richtung=-50.0)
    ende = fe + 30
    scene.frame_start, scene.frame_end = 1, ende
    X.backen(1, ende)
    ph = X.lauf_phasen[0]
    print("PLAN", {"fs": ph["fs"], "fe": ph["fe"], "kontakte": ph["kontakte"], "brems": ph["brems"], "stop": ph["stop"],
                   "zuege_L": [(z["f0"], z["f1"]) for z in X.zuege["L"]], "zuege_R": [(z["f0"], z["f1"]) for z in X.zuege["R"]]})
    rep = qa_scene.Report(scene, "S3_animation")
    m = pruefung42.pruefe_lauf(rep, scene, X, ph["fs"] - 4, ph["fe"] + 4)
    for it in rep.items:
        print(f"  {it['status']:8} {it['pruefung']:10} {it['text']}")
    (out / "messung_42.json").write_text(json.dumps(m, indent=1), encoding="utf-8")
    # mitfahrende Kamera wie im Test (Ganzkoerper, leicht von vorn-links)
    for f in range(1, ende + 1, 2):
        x, y = X.pos_bei(f)
        camera.set_shot(cam, (x - 0.15, y, gz + 0.78), 2.05, -50, 5, 0.0, 40, frame=f)
    camera.smooth(cam)
    lighting.apply(scene, LICHT, -50)
    r = scene.render
    r.resolution_x, r.resolution_y = 540, 960
    for f in range(ph["fs"] - 4, ph["fe"] + 10):
        render.render_still(scene, out / f"lauf_{f:04d}.png", frame=f)
    save_blend(out / "SC_lauftest42.blend")
    print("FERTIG lauf", {"von": ph["fs"] - 4, "bis": ph["fe"] + 9})


if __name__ == "__main__":
    art = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "strasse"
    {"strasse": strasse, "lea": lea, "lauf": lauf}[art]()
