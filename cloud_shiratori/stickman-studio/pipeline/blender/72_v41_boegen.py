"""72_v41_boegen.py - rendert die Einzelbilder der Charakterboegen Version 4.1.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/72_v41_boegen.py -- [--figur max] [--nur ansichten|mimik|haende|gruppe]

Je Grundcharakter: 4 Ansichten (mit Gegenstand in der Hand), 21 Gesichtsausdruecke (12 Grundausdruecke + 9 neue),
6 Handformen gross und eine Reihe "Halten". Dazu die Aufstellung der vier Grundcharaktere.
Ausgabe: charakterdesign_v4_1/04_boegen/roh/; die beschrifteten Boegen setzt pipeline/tools/v41_boegen_montage.py
zusammen.
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

from studio import camera, lighting, render, stage  # noqa: E402
from studio.bl_utils import save_blend  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v41 import figur41, gesicht41, hand41, motion41  # noqa: E402

V41 = ROOT / "charakterdesign_v4_1"
ROH = V41 / "04_boegen" / "roh"
SEITE = {"becher": "L", "koffer": "R", "stock": "R", "brezel": "L"}


def buehne(name):
    scene, cam = stage.new_stage(name, "tag_mittag", "final", boden_material="MAT_welt_creme")
    mat3.toenen("tag_mittag")
    return scene, cam


def blick(scene, cam, ziel, hoehe, richtung, elev=5, lens=40):
    camera.set_shot(cam, ziel, hoehe, richtung, elev, 0.0, lens)
    lighting.apply(scene, "tag_mittag", richtung)


def haltepose(fig):
    """Hand mit Gegenstand in eine natuerliche Haltung (Becher und Brezel vor der Brust, Koffer und Stock seitlich)."""
    rig, sp = fig["rig"], fig["spec"]
    art = sp.get("requisit")
    if not art:
        return None, None
    side = SEITE[art]
    d = motion41.Darsteller41(fig)
    sh = fig["masse"]["schulter"][2]
    if art in ("becher", "brezel"):
        rig.pose.bones[f"ik_hand.{side}"].location = d.hand_lokal(side, (0.13, -0.20, sh - 0.16))
    elif art == "stock":
        rig.pose.bones[f"ik_hand.{side}"].location = d.hand_lokal(side, (fig["masse"]["handgelenk"][0] + 0.06, -0.10, fig["masse"]["handgelenk"][2] + 0.03))
    hand41.handform(rig, side, "halten")
    ob = figur41.requisit_fuer(fig)
    return ob, side


def requisit_setzen(ob, rig, side, cam, tiefe=0.03):
    """Gegenstand statisch an den Griffpunkt setzen (aufrecht in der Ausrichtung der Figur)."""
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    re = rig.evaluated_get(deps)
    pos, _ = hand41.griffpunkt(re, side)
    campos = cam.matrix_world.translation
    ob.rotation_mode = "QUATERNION"
    ob.location = pos - (campos - pos).normalized() * tiefe
    ob.rotation_quaternion = re.matrix_world.to_quaternion()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--figur", default=None)
    ap.add_argument("--nur", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    cast = json.loads((V41 / "03_figuren" / "besetzung.json").read_text(encoding="utf-8"))
    ROH.mkdir(parents=True, exist_ok=True)
    for sp in cast["grundcharaktere"]:
        cid = sp["id"]
        if a.figur and a.figur != cid:
            continue
        scene, cam = buehne(f"SC_v41_{cid}")
        fig = figur41.build(sp, bpy.data.collections["COL_figuren"])
        figur41.zur_kamera(cam)
        rig, M, S = fig["rig"], fig["masse"], fig["stil"]
        r = scene.render
        if a.nur in (None, "ansichten"):
            ob, side = haltepose(fig)
            r.resolution_x, r.resolution_y = 720, 1100
            mitte = (0, 0, M["hoehe"] * 0.52)
            gesicht41.setze_gesicht41(rig, stimmung="freundlich")
            for name, richtung in (("1_vorn", 0), ("2_dreiviertel", 40), ("3_seite", 90), ("4_hinten", 180)):
                blick(scene, cam, mitte, max(1.25, M["hoehe"] * 1.20), richtung)
                if ob:
                    requisit_setzen(ob, rig, side, cam)
                render.render_still(scene, ROH / f"{cid}_ansicht_{name}.png")
            if ob:
                bpy.data.objects.remove(ob, do_unlink=True)
            for side_ in "LR":
                rig.pose.bones[f"ik_hand.{side_}"].location = (0, 0, 0)
                hand41.handform(rig, side_, "rund")
        if a.nur in (None, "mimik"):
            r.resolution_x, r.resolution_y = 560, 560
            R = S["R"]
            hut = bool(sp.get("hut"))
            blick(scene, cam, (0, 0, M["C"][2] + (0.27 * R if hut else 0.02)), R * (3.15 if hut else 2.95), 0, 2, 60)
            for i, st in enumerate(gesicht41.ZWOELF + gesicht41.NEU):
                _, _, _, _, _, bh, bk = gesicht41.stimmung_der_figur(rig, st)
                gesicht41.setze_gesicht41(rig, stimmung=st)
                pb = rig.pose.bones["face"]
                pb["brauen_hoch"], pb["brauen_kipp"] = bh, bk
                render.render_still(scene, ROH / f"{cid}_mimik_{i + 1:02d}_{st}.png")
            gesicht41.setze_gesicht41(rig, stimmung="neutral")
            rig.pose.bones["face"]["brauen_hoch"] = rig.pose.bones["face"]["brauen_kipp"] = 0.0
        if a.nur in (None, "haende"):
            r.resolution_x, r.resolution_y = 560, 560
            d = motion41.Darsteller41(fig)
            sh = M["schulter"][2]
            pbR = rig.pose.bones["ik_hand.R"]
            pbR.location = d.hand_lokal("R", (M["schulter"][0] + 0.93 * S["arm"], -0.02, sh - 0.04))   # Arm gestreckt zur Seite, Hand vor freiem Hintergrund
            bpy.context.view_layer.update()
            deps = bpy.context.evaluated_depsgraph_get()
            re = rig.evaluated_get(deps)
            hw = re.matrix_world @ re.pose.bones["hand.R"].head
            h = fig["hand"]
            blick(scene, cam, (hw.x - 0.03, hw.y, hw.z - 0.9 * h), max(0.20, 7.0 * h), 0, 4, 70)
            cam.data.dof.use_dof = False
            for i, form in enumerate(hand41.HANDFORMEN):
                hand41.handform(rig, "R", form)
                render.render_still(scene, ROH / f"{cid}_hand_{i + 1}_{form}.png")
            pbR.location = (0, 0, 0)
            hand41.handform(rig, "R", "rund")
        save_blend(V41 / "03_figuren" / f"CH41_{cid}.blend")
    if a.nur in (None, "gruppe") and not a.figur:
        scene, cam = buehne("SC_v41_gruppe")
        figs, top = [], 0.0
        n = len(cast["grundcharaktere"])
        for i, sp in enumerate(cast["grundcharaktere"]):
            f = figur41.build(sp, bpy.data.collections["COL_figuren"])
            f["rig"].location.x = (i - (n - 1) / 2) * 0.92
            gesicht41.setze_gesicht41(f["rig"], stimmung=("begeistert", "stolz", "streng", "frech")[i])
            top = max(top, f["masse"]["hoehe"])
            figs.append(f)
        figur41.zur_kamera(cam)
        halter = [haltepose(f) for f in figs]
        r = scene.render
        r.resolution_x, r.resolution_y = 1920, 1080
        breite = n * 0.92 + 0.4
        blick(scene, cam, (0, 0, top * 0.52), max(top * 1.35, breite * 9 / 16) * 16 / 9, 0, 3, 50)
        for f, (ob, side) in zip(figs, halter):
            if ob:
                requisit_setzen(ob, f["rig"], side, cam)
        render.render_still(scene, ROH / "gruppe_grundcharaktere.png")
    print("FERTIG")


if __name__ == "__main__":
    main()
