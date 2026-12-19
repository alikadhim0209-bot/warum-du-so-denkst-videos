"""Buehne: leere Standard-Szene mit Boden, Licht, Kamera und Render-Einstellungen. Braucht bpy.

Jede Szene des Studios startet hier. So sind Ordnung (Collections), Technik und Licht ueberall gleich.
"""
import json
import subprocess
from pathlib import Path

import bpy

from . import camera, character, lighting, materials, motion, render
from .bl_utils import ensure_collection, mesh_object, reset_scene
from .config import path

COLLECTIONS = ["COL_figuren", "COL_umgebung", "COL_objekte", "COL_fahrzeuge", "COL_effekte", "COL_licht", "COL_kamera"]


def new_stage(name="SC_buehne", licht="tag_mittag", qualitaet="vorschau", boden_material="MAT_welt_sand",
              boden_groesse=40.0, kamera_richtung=0.0):
    scene = reset_scene()
    scene.name = name
    materials.build_core_library()
    for c in COLLECTIONS:
        ensure_collection(c)
    s = boden_groesse
    boden = mesh_object("ENV_boden", [(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [(0, 1, 2, 3)],
                        bpy.data.collections["COL_umgebung"], smooth=False, mats=[bpy.data.materials[boden_material]])
    boden["studio_boden"] = True
    lights = lighting.apply(scene, licht, kamera_richtung)
    for ob in lights.values():   # Lichter in ihre Collection einsortieren
        for c in list(ob.users_collection):
            c.objects.unlink(ob)
        bpy.data.collections["COL_licht"].objects.link(ob)
    cam = camera.add_camera("CAM_haupt", collection=bpy.data.collections["COL_kamera"])
    scene.camera = cam
    render.setup(scene, qualitaet)
    render.add_bloom(scene)
    return scene, cam


def load_spec(cid):
    """Figurbeschreibung aus der Bibliothek lesen (library/characters/specs/<id>.json)."""
    p = path("figuren") / "specs" / f"{cid}.json"
    return json.loads(p.read_text(encoding="utf-8"))


def add_figure(cid_or_spec, cam=None, ort=(0.0, 0.0), blick_grad=0.0, rolle="haupt", gesicht_zur_kamera=0.45):
    """Figur aus der Bibliothek auf die Buehne stellen. blick_grad: 0 = schaut zur Kamera (-Y), 90 = nach rechts."""
    import math
    spec = load_spec(cid_or_spec) if isinstance(cid_or_spec, str) else cid_or_spec
    fig = character.build_character(spec, bpy.data.collections.get("COL_figuren"))
    rig = fig["rig"]
    rig.location = (ort[0], ort[1], 0.0)
    rig.rotation_euler = (0, 0, math.radians(blick_grad))
    rig["studio_rolle"] = rolle
    if cam is not None and gesicht_zur_kamera:
        motion.face_to_camera(rig, cam, gesicht_zur_kamera)
    return fig


def tile(files, out, cols):
    """Mehrere Bilder zu einem Bogen zusammensetzen (ueber ffmpeg, weil Blender kein Pillow mitbringt)."""
    files = [str(f) for f in files]
    rows = (len(files) + cols - 1) // cols
    while len(files) < cols * rows:
        files.append(files[-1])
    cmd = ["ffmpeg", "-v", "error", "-y"]
    for f in files:
        cmd += ["-i", f]
    cmd += ["-filter_complex", f"xstack=inputs={len(files)}:grid={cols}x{rows}", "-q:v", "3", str(out)]
    subprocess.run(cmd, check=False)
    return Path(out)
