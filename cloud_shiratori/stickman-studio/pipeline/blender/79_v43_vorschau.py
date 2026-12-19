"""79_v43_vorschau.py - Einzelpruefungen fuer Version 4.3 vor dem grossen Test.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/79_v43_vorschau.py -- glieder   (Arme/Beine 4.2 gegen 4.3, gebeugt)
    blender -b --factory-startup -P pipeline/blender/79_v43_vorschau.py -- haende    (alle 10 Handformen, nah und weit)
    blender -b --factory-startup -P pipeline/blender/79_v43_vorschau.py -- sitzen    (Brandt und Gerda setzen sich, stehen auf)
    blender -b --factory-startup -P pipeline/blender/79_v43_vorschau.py -- gehen     (alle vier gehen nebeneinander, je eigener Stil)

Ausgabe: charakterdesign_v4_3/01_vorschau/<art>/
"""
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, lighting, render, stage  # noqa: E402
from studio import motion as m1  # noqa: E402
from studio.bl_utils import new_action  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v41 import figur41, gesicht41  # noqa: E402
from studio.v43 import figur43, hand43, leben43, motion43  # noqa: E402

V43 = ROOT / "charakterdesign_v4_3"
SPECS = ROOT / "charakterdesign_v4_2" / "03_figuren" / "specs"
LICHT = "tag_mittag"
GZ = 0.0


def spec(cid):
    return json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8"))


def buehne(name):
    scene, cam = stage.new_stage(name, LICHT, "final", boden_material="MAT_welt_creme")
    mat3.toenen(LICHT)
    return scene, cam


def glieder():
    out = V43 / "01_vorschau" / "glieder"
    scene, cam = buehne("SC_v43_glieder")
    figs = []
    for i, (cid, alt) in enumerate((("max", True), ("max", False), ("gerda", True), ("gerda", False))):
        sp = spec(cid)
        sp = dict(sp, id=f"{cid}{'41' if alt else '43'}")
        fig = (figur41.build(sp, bpy.data.collections["COL_figuren"]) if alt else
               figur43.build(sp, bpy.data.collections["COL_figuren"], cam))
        fig["rig"].location.x = (i - 1.5) * 0.85
        figs.append(fig)
    figur43.zur_kamera(cam)
    for fig in figs:
        pb = fig["rig"].pose.bones
        m1._loc(pb["hips"], 1, rechts=0.0, hoch=-0.13, vor=-0.06)       # in die Knie (Huefte runter und zurueck)
        d = motion43.Darsteller43(fig)
        M = fig["masse"]
        pb["ik_hand.L"].location = d.hand_lokal("L", (M["schulter"][0] + 0.10, -0.20, M["schulter"][2] + 0.05))
        pb["ik_hand.R"].location = d.hand_lokal("R", (M["schulter"][0] + 0.05, -0.12, M["schulter"][2] - 0.25))
        gesicht41.setze_gesicht41(fig["rig"], stimmung="freundlich")
    r = scene.render
    r.resolution_x, r.resolution_y = 2000, 1100
    cam.data.sensor_fit, cam.data.sensor_height = "VERTICAL", 36.0   # 36 mm fuer die Bildhoehe: Rahmung stimmt auch im Querformat
    camera.set_shot(cam, (0, 0, 0.70), 1.80, 4, 4, 0.0, 50)
    cam.data.dof.use_dof = False
    lighting.apply(scene, LICHT, 8)
    render.render_still(scene, out / "glieder_41_43.png")
    print("FERTIG glieder")


def haende():
    out = V43 / "01_vorschau" / "haende"
    scene, cam = buehne("SC_v43_haende")
    fig = figur43.build(spec("brandt"), bpy.data.collections["COL_figuren"], cam)
    figur43.zur_kamera(cam)
    rig, M = fig["rig"], fig["masse"]
    d = motion43.Darsteller43(fig)
    pbR = rig.pose.bones["ik_hand.R"]
    posen = {"winken": d.hand_lokal("R", (M["schulter"][0] + 0.12, -0.08, M["C"][2] + 0.06)),
             "daumen": d.hand_lokal("R", (M["schulter"][0] + 0.10, -0.22, M["schulter"][2] - 0.02)),
             "zeigen": d.hand_zu("R", (-1.2, -1.0, 1.0), 1, reich=0.86),
             "unten": (0.0, 0.0, 0.0)}
    pbR.location = posen["winken"]
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    re = rig.evaluated_get(deps)
    hw = re.matrix_world @ re.pose.bones["hand.R"].head
    h = fig["hand"]
    r = scene.render
    r.resolution_x, r.resolution_y = 520, 520
    for i, form in enumerate(hand43.HANDFORMEN43):
        hand43.handform(rig, "R", form)
        camera.set_shot(cam, (hw.x, hw.y, hw.z + 1.4 * h), max(0.26, 9.0 * h), 0, 4, 0.0, 70)
        cam.data.dof.use_dof = False
        render.render_still(scene, out / f"nah_{i + 1:02d}_{form}.png")
    r.resolution_x, r.resolution_y = 540, 960
    for form, pose in (("rund", "unten"), ("zeigefinger", "zeigen"), ("daumen", "daumen"), ("winken", "winken")):
        pbR.location = posen[pose]
        hand43.handform(rig, "R", form)
        camera.set_shot(cam, (0, 0, 0.9), 4.2, 0, 6, 0.0, 38)             # weite Einstellung (wie eine Totale)
        cam.data.dof.use_dof = False
        render.render_still(scene, out / f"weit_{form}.png")
    print("FERTIG haende")


def sitzen():
    out = V43 / "01_vorschau" / "sitzen"
    scene, cam = buehne("SC_v43_sitzen")
    M = leben43.materialien()
    figs, ds = {}, {}
    for cid, x in (("brandt", -0.55), ("gerda", 0.55)):
        fig = figur43.build(spec(cid), bpy.data.collections["COL_figuren"], cam)
        fig["rig"].location = (x, 0.0, GZ)
        new_action(fig["rig"], f"ACT_sitz_{cid}")
        figs[cid] = fig
    figur43.zur_kamera(cam)
    bpy.context.view_layer.update()
    ende = 150
    scene.frame_start, scene.frame_end = 1, ende
    for cid, x in (("brandt", -0.55), ("gerda", 0.55)):
        d = motion43.Darsteller43(figs[cid], seed=5)
        tief, zurueck = d.sitzmasse(GZ + leben43.SITZ_HOEHE)
        st = leben43.stuhl(bpy.data.collections["COL_objekte"], M, x, zurueck, 0.0, f"PR_stuhl_{cid}")
        st.location.z = -leben43.GEHWEG_Z
        f = d.hinsetzen(20, GZ + leben43.SITZ_HOEHE)
        d.aufstehen(f + 50)
        d.backen(1, ende)
        ds[cid] = d
        print("SITZ", cid, {"tief": round(tief, 3), "zurueck": round(zurueck, 3)})
    r = scene.render
    r.resolution_x, r.resolution_y = 1000, 800
    camera.set_shot(cam, (0, 0.1, 0.62), 1.55, 30, 6, 0.0, 45)
    cam.data.dof.use_dof = False
    lighting.apply(scene, LICHT, 30)
    for fr in (1, 18, 26, 34, 42, 60, 92, 100, 108, 120):
        render.render_still(scene, out / f"sitzen_{fr:04d}.png", frame=fr)
    print("FERTIG sitzen")


def gehen():
    out = V43 / "01_vorschau" / "gehen"
    scene, cam = buehne("SC_v43_gehen")
    figs = {}
    ende = 110
    scene.frame_start, scene.frame_end = 1, ende
    for i, cid in enumerate(("max", "lea", "brandt", "gerda")):
        fig = figur43.build(spec(cid), bpy.data.collections["COL_figuren"], cam)
        fig["rig"].location = (2.2, i * 0.9 - 1.35, GZ)
        fig["rig"].rotation_euler = (0, 0, math.radians(-90))
        new_action(fig["rig"], f"ACT_geh_{cid}")
        figs[cid] = fig
    figur43.zur_kamera(cam)
    bpy.context.view_layer.update()
    for i, cid in enumerate(("max", "lea", "brandt", "gerda")):
        d = motion43.Darsteller43(figs[cid], seed=3 + i)
        d.gehen43(1, (-2.2, i * 0.9 - 1.35), ende_richtung=-90)
        d.backen(1, ende)
    r = scene.render
    r.resolution_x, r.resolution_y = 1600, 900
    camera.set_shot(cam, (0.0, 0.0, 0.7), 3.4, -90 + 75, 6, 0.0, 30)
    cam.data.dof.use_dof = False
    lighting.apply(scene, LICHT, -15)
    for fr in range(20, 81, 4):
        render.render_still(scene, out / f"gehen_{fr:04d}.png", frame=fr)
    print("FERTIG gehen")


if __name__ == "__main__":
    art = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "glieder"
    {"glieder": glieder, "haende": haende, "sitzen": sitzen, "gehen": gehen}[art]()
