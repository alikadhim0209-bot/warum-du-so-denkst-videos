"""70_v4_boegen.py - rendert die Einzelbilder der Charakterboegen Version 4.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/70_v4_boegen.py -- [--figur max] [--nur ansichten|mimik|haende|gruppe]

Je Grundcharakter: 4 Ansichten, 12 Gesichtsausdruecke, 5 Handformen. Dazu: Aufstellung der vier Grundcharaktere
(mit Massen fuer den Hausstil-Bogen), Brauen-Beweglichkeit, Garderobe (weitere Figuren im selben Stil).
Ausgabe: charakterdesign_v4/04_boegen/roh/; die beschrifteten Boegen setzt pipeline/tools/v4_boegen_montage.py zusammen.
"""
import argparse
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, lighting, render, stage  # noqa: E402
from studio.bl_utils import save_blend  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v4 import figur4, gesicht4, motion4  # noqa: E402

V4 = ROOT / "charakterdesign_v4"
ROH = V4 / "04_boegen" / "roh"


def buehne(name):
    scene, cam = stage.new_stage(name, "tag_mittag", "final", boden_material="MAT_welt_creme")
    mat3.toenen("tag_mittag")
    return scene, cam


def blick(scene, cam, ziel, hoehe, richtung, elev=5, lens=40):
    camera.set_shot(cam, ziel, hoehe, richtung, elev, 0.0, lens)
    lighting.apply(scene, "tag_mittag", richtung)


def reihe(scene, cam, specs, abstand, datei, drehen=0.18):
    top, figs = 0.0, []
    n = len(specs)
    for i, sp in enumerate(specs):
        f = figur4.build(sp, bpy.data.collections["COL_figuren"])
        f["rig"].location.x = (i - (n - 1) / 2) * abstand
        f["rig"].rotation_euler.z = drehen * ((n - 1) / 2 - i) / max(1.0, (n - 1) / 2)
        top = max(top, f["masse"]["hoehe"])
        figs.append(f)
    figur4.zur_kamera(cam)
    r = scene.render
    r.resolution_x, r.resolution_y = 1920, 1080
    breite = n * abstand + 0.4
    blick(scene, cam, (0, 0, top * 0.52), max(top * 1.35, breite * 9 / 16) * 16 / 9, 0, 3, 50)
    render.render_still(scene, datei)
    return figs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--figur", default=None)
    ap.add_argument("--nur", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    cast = json.loads((V4 / "03_figuren" / "besetzung.json").read_text(encoding="utf-8"))
    ROH.mkdir(parents=True, exist_ok=True)
    (V4 / "03_figuren" / "specs").mkdir(exist_ok=True)
    masse = {}
    for sp in cast["grundcharaktere"] + cast["garderobe"]:
        (V4 / "03_figuren" / "specs" / f"{sp['id']}.json").write_text(json.dumps(sp, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for sp in cast["grundcharaktere"]:
        cid = sp["id"]
        if a.figur and a.figur != cid:
            continue
        if a.nur in (None, "ansichten", "mimik", "haende"):
            scene, cam = buehne(f"SC_v4_{cid}")
            fig = figur4.build(sp, bpy.data.collections["COL_figuren"])
            figur4.zur_kamera(cam)
            rig, M, S = fig["rig"], fig["masse"], fig["stil"]
            masse[cid] = json.loads(rig["v4_anteile"])
            r = scene.render
            if a.nur in (None, "ansichten"):
                r.resolution_x, r.resolution_y = 720, 1100
                mitte = (0, 0, M["hoehe"] * 0.52)
                for name, richtung in (("1_vorn", 0), ("2_dreiviertel", 40), ("3_seite", 90), ("4_hinten", 180)):
                    blick(scene, cam, mitte, max(1.25, M["hoehe"] * 1.20), richtung)
                    render.render_still(scene, ROH / f"{cid}_ansicht_{name}.png")
            if a.nur in (None, "mimik"):
                r.resolution_x, r.resolution_y = 560, 560
                R = S["R"]
                hut = bool(sp.get("hut"))
                blick(scene, cam, (0, 0, M["C"][2] + (0.27 * R if hut else 0.02)), R * (3.15 if hut else 2.95), 0, 2, 60)
                for i, st in enumerate(gesicht4.ZWOELF):
                    a_, b_, m_, ex, bl, bh, bk = gesicht4.STIMMUNG[st]
                    figur4.setze_gesicht(rig, stimmung=st)
                    pb = rig.pose.bones["face"]
                    pb["brauen_hoch"], pb["brauen_kipp"] = bh, bk
                    render.render_still(scene, ROH / f"{cid}_mimik_{i + 1:02d}_{st}.png")
                figur4.setze_gesicht(rig, stimmung="neutral")
                rig.pose.bones["face"]["brauen_hoch"] = rig.pose.bones["face"]["brauen_kipp"] = 0.0
            if a.nur in (None, "haende"):
                r.resolution_x, r.resolution_y = 560, 560
                d = motion4.Darsteller4(fig)
                pbL, pbR = rig.pose.bones["ik_hand.L"], rig.pose.bones["ik_hand.R"]
                hoehe = M["schulter"][2]
                pbL.location = d.hand_lokal("L", (0.075, -0.30, hoehe + 0.05))
                pbR.location = d.hand_lokal("R", (0.075, -0.30, hoehe + 0.05))
                requisiten = [o for o in bpy.data.objects if o.name.startswith(f"ACC_{cid}_")]
                for o in requisiten:
                    o.hide_render = True                      # Stock, Tasse usw. verdecken sonst die Haende
                bpy.context.view_layer.update()
                deps = bpy.context.evaluated_depsgraph_get()
                re = rig.evaluated_get(deps)
                hand_welt = re.matrix_world @ re.pose.bones["hand.R"].head
                blick(scene, cam, (hand_welt.x, hand_welt.y, hand_welt.z + S["hand_r"] * 1.2), S["hand_r"] * 7.5, 0, 6, 70)
                cam.data.dof.use_dof = False                  # Nahaufnahme: alles scharf
                for i, form in enumerate(figur4.HANDFORMEN):
                    figur4.handform(rig, "L", form)
                    figur4.handform(rig, "R", form)
                    render.render_still(scene, ROH / f"{cid}_hand_{i + 1}_{form}.png")
                pbL.location = pbR.location = (0, 0, 0)
                for o in requisiten:
                    o.hide_render = False
                figur4.handform(rig, "L", "rund")
                figur4.handform(rig, "R", "rund")
            save_blend(V4 / "03_figuren" / f"CH4_{cid}.blend")
    if a.nur in (None, "gruppe") and not a.figur:
        scene, cam = buehne("SC_v4_gruppe")
        figs = reihe(scene, cam, cast["grundcharaktere"], 0.88, ROH / "gruppe_grundcharaktere.png", drehen=0.0)
        for f in figs:
            masse[f["spec"]["id"]] = json.loads(f["rig"]["v4_anteile"])
        # Brauen beweglich: gleiche Figur, Brauen stufenlos
        scene, cam = buehne("SC_v4_brauen")
        sp = cast["grundcharaktere"][0]
        fig = figur4.build(sp, bpy.data.collections["COL_figuren"])
        figur4.zur_kamera(cam)
        rig, M, R = fig["rig"], fig["masse"], fig["stil"]["R"]
        r = scene.render
        r.resolution_x, r.resolution_y = 560, 560
        blick(scene, cam, (0, 0, M["C"][2] + 0.02), R * 2.95, 0, 2, 60)
        pb = rig.pose.bones["face"]
        for i, (name, h, k) in enumerate((("tief", -0.8, 0.0), ("normal", 0.0, 0.0), ("hoch", 0.9, 0.0), ("boese", -0.3, 0.8), ("traurig", 0.4, -0.8))):
            figur4.setze_gesicht(rig, stimmung="neutral", brauen="neutral")
            pb["brauen_hoch"], pb["brauen_kipp"] = h, k
            render.render_still(scene, ROH / f"brauen_{i + 1}_{name}.png")
        scene, cam = buehne("SC_v4_garderobe")
        figs = reihe(scene, cam, cast["garderobe"], 0.82, ROH / "garderobe.png")
        for f in figs:
            masse[f["spec"]["id"]] = json.loads(f["rig"]["v4_anteile"])
    alt = V4 / "04_boegen" / "masse.json"
    gesamt = json.loads(alt.read_text(encoding="utf-8")) if alt.is_file() else {}
    gesamt.update(masse)
    alt.write_text(json.dumps(gesamt, indent=1, ensure_ascii=False), encoding="utf-8")
    print("FERTIG")


if __name__ == "__main__":
    main()
