"""10_bibliotheken_bauen.py - erzeugt die Blender-Bibliotheken des Studios neu aus dem Code.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/10_bibliotheken_bauen.py -- [--nur materialien|figuren|bewegungen|vorlage|presets]

Ergebnis (alles in library/):
    blender_assets.cats.txt              Kataloge fuer den Asset-Browser
    materials/MAT_kern.blend             Kernmaterialien (Toon, Tusche, Welt, Leuchten) als Assets
    characters/CH_<id>.blend             je Figurbeschreibung eine Datei, Figur als Asset
    characters/boegen/bogen_<id>.jpg     Modellbogen (sechs Ansichten) je Figur
    motions/ACT_kern.blend               Bewegungen (Ruhe, Gehen) als Assets
    templates/SC_vorlage.blend           leere Szene mit allen Studio-Standards
    cameras/kamera_presets.json          Einstellungsgroessen, Winkel, Bewegungen (lesbar fuer andere Werkzeuge)
    lighting/licht_presets.json          Lichtstimmungen

Die Bibliotheken sind ein ERZEUGNIS: nie von Hand aendern, sondern den Code/die Beschreibung aendern
und dieses Skript neu laufen lassen. So bleibt alles wiederholbar.
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, character, face, lighting, materials, motion, render, stage  # noqa: E402
from studio.bl_utils import mark_asset, reset_scene, save_blend, write_catalogs  # noqa: E402
from studio.config import path  # noqa: E402


def build_materials():
    reset_scene()
    mats = materials.build_core_library()
    for key, mat in mats.items():
        mat.use_fake_user = True
        mark_asset(mat, "materialien", f"Studio-Material '{key}' ({mat.get('studio_typ')})", tags=("studio", mat.get("studio_typ", "")))
    mark_asset(materials.toon_group(), "materialien", "Toon-Kern: zweistufige Schattierung mit Lichtfarbe", tags=("studio", "toon"))
    p = save_blend(path("materialien") / "MAT_kern.blend")
    print("MATERIALIEN", len(mats), "->", p.name)


def build_characters():
    specs = sorted((path("figuren") / "specs").glob("*.json"))
    for sp in specs:
        spec = json.loads(sp.read_text(encoding="utf-8"))
        scene, cam = stage.new_stage(f"SC_figur_{spec['id']}", "tag_mittag", "vorschau")
        fig = stage.add_figure(spec, cam)
        mark_asset(fig["collection"], "figuren", f"{spec.get('name', spec['id'])} - Pruefwert {fig['rig']['studio_pruefwert']}",
                   tags=("studio", "figur", spec["id"]))
        face.set_face(fig["rig"], stimmung="froh")
        files = []
        for w in ("frontal", "dreiviertel_links", "seite", "frosch", "vogel", "dreiviertel_rechts"):
            camera.shot(cam, einstellung="totale", winkel=w)
            lighting.apply(scene, "tag_mittag", camera.WINKEL[w]["richtung"])
            files.append(render.render_still(scene, path("figuren") / "boegen" / f"_tmp_{w}.png"))
        stage.tile(files, path("figuren") / "boegen" / f"bogen_{spec['id']}.jpg", 3)
        for f in files:
            Path(f).unlink(missing_ok=True)
        camera.shot(cam, einstellung="totale", winkel="dreiviertel_links")
        p = save_blend(path("figuren") / f"CH_{spec['id']}.blend")
        print("FIGUR", spec["id"], fig["rig"]["studio_pruefwert"], "->", p.name)


def build_motions():
    scene, cam = stage.new_stage("SC_bewegungen", "tag_mittag", "vorschau")
    fig = stage.add_figure("basis", cam)
    rig = fig["rig"]
    acts = [motion.idle(rig, "ACT_ruhe"), motion.walk(rig, "ACT_gehen"),
            motion.walk(rig, "ACT_gehen_eilig", cycle=12, schritt=0.30, hub=0.09)]
    for act in acts:
        act.use_fake_user = True
        mark_asset(act, "bewegungen", f"Studio-Bewegung {act.name}", tags=("studio", "bewegung"))
    motion.apply_action(rig, acts[0])
    p = save_blend(path("bewegungen") / "ACT_kern.blend")
    print("BEWEGUNGEN", [a.name for a in acts], "->", p.name)


def build_template():
    scene, cam = stage.new_stage("SC_vorlage", "tag_mittag", "final")
    camera.shot(cam, einstellung="totale", winkel="dreiviertel_links")
    scene.frame_start, scene.frame_end = 1, 150
    p = save_blend(path("vorlagen") / "SC_vorlage.blend")
    print("VORLAGE ->", p.name)


def build_presets():
    cam = {"einstellung": camera.EINSTELLUNG, "winkel": camera.WINKEL, "bewegung": camera.BEWEGUNG}
    (path("kameras") / "kamera_presets.json").write_text(json.dumps(cam, indent=2, ensure_ascii=False), encoding="utf-8")
    (path("licht") / "licht_presets.json").write_text(json.dumps(lighting.PRESETS, indent=2, ensure_ascii=False), encoding="utf-8")
    faces = {"augen": face.AUGEN, "brauen": face.BRAUEN, "mund": face.MUND, "stimmung": face.STIMMUNG, "laut_zu_mund": face.VISEME}
    (path("gesichter") / "gesicht_presets.json").write_text(json.dumps(faces, indent=2, ensure_ascii=False), encoding="utf-8")
    soll = {"soll_masse_m": character.SOLL, "palette": materials.PALETTE}
    (path("figuren") / "figur_soll.json").write_text(json.dumps(soll, indent=2, ensure_ascii=False), encoding="utf-8")
    print("PRESETS -> kamera_presets.json, licht_presets.json, gesicht_presets.json, figur_soll.json")


STEPS = {"materialien": build_materials, "figuren": build_characters, "bewegungen": build_motions,
         "vorlage": build_template, "presets": build_presets}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--nur", choices=list(STEPS), default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    write_catalogs(path("bibliothek"))
    for name, fn in STEPS.items():
        if a.nur in (None, name):
            fn()
    print("FERTIG")


if __name__ == "__main__":
    main()
