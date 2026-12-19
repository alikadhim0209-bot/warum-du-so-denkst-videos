"""Haende Version 4.4. Braucht bpy.

Wie 4.3 (flache Zeichnung je Form am Handknochen, zur Kamera gedreht, waechst mit dem Kameraabstand). Drei neue Formen
fuer Fingerbewegungen:
- 'greifen_halb'  halb geschlossene Greifhand - Zwischenstufe beim Zugreifen (offen -> halb -> halten)
- 'spreizen'      fuenf gespreizte Finger (Freude, Ueberraschung, "Ta-da")
- 'zwei'          zwei Finger (Zaehlen: "Zweimal")
Mit Formwechseln im Abstand weniger Bilder entstehen Fingerbewegungen (trommeln, zaehlen, zugreifen).
"""
import math

import bpy
from mathutils import Matrix, Vector

from ..bl_utils import parent_to_bone, set_interpolation
from ..v3.gesicht3 import Blatt
from ..v4.figur4 import _treiber_knochen
from ..v43 import hand43

NEU = ["greifen_halb", "spreizen", "zwei"]
HANDFORMEN44 = list(hand43.HANDFORMEN43) + NEU
AUFRECHT = hand43.AUFRECHT + ("spreizen", "zwei")


def _kapsel(d, p0, p1, r):
    d.strich([p0, p1], 2 * r, "tusche", 0, spitz=1.0, druck=0.0, wellig=0.0)


def zeichne44(d, form, h, t):
    """Handgelenk bei (0, 0), Finger zeigen nach unten (-v), Daumen zur Seite t."""
    if form in hand43.HANDFORMEN43:
        return hand43.zeichne43(d, form, h, t)
    if form == "greifen_halb":
        d.disc(0, -0.95 * h, 0.74 * h, 0.78 * h, "tusche", 0, n=26, rings=1)
        for dx in (-0.40, -0.06, 0.28):
            x0 = -t * dx * h
            d.strich([(x0, -1.40 * h), (x0 + t * 0.05 * h, -1.85 * h), (x0 + t * 0.32 * h, -2.05 * h)], 0.36 * h, "tusche", 0,
                     spitz=1.0, druck=0.0, wellig=0.0)
        d.strich([(t * 0.62 * h, -0.85 * h), (t * 0.95 * h, -1.35 * h), (t * 0.62 * h, -1.75 * h)], 0.42 * h, "tusche", 0,
                 spitz=1.0, druck=0.0, wellig=0.0)
    elif form == "spreizen":
        d.disc(0, -1.0 * h, 0.84 * h, 0.84 * h, "tusche", 0, n=26, rings=1)
        for ang in (-42, -15, 12, 38):
            a = math.radians(ang)
            x0, y0 = math.sin(a) * 0.5 * h, -1.45 * h
            _kapsel(d, (x0, y0), (x0 + math.sin(a) * 1.20 * h, y0 - math.cos(a) * 1.20 * h), 0.19 * h)
        _kapsel(d, (t * 0.60 * h, -0.80 * h), (t * 1.70 * h, -0.40 * h), 0.21 * h)
    elif form == "zwei":
        d.disc(0, -0.92 * h, 0.76 * h, 0.74 * h, "tusche", 0, n=26, rings=1)
        for ang in (-13, 13):
            a = math.radians(ang)
            x0 = math.sin(a) * 0.30 * h
            _kapsel(d, (x0, -1.25 * h), (x0 + math.sin(a) * 1.85 * h, -1.25 * h - math.cos(a) * 1.85 * h), 0.21 * h)
        _kapsel(d, (t * 0.60 * h, -0.62 * h), (t * 0.25 * h, -1.05 * h), 0.21 * h)
    else:
        raise ValueError(f"unbekannte Handform {form}")


def haende44(cid, coll, rig, M, ink, h, cam=None, seed=1.0):
    """Alle 13 Handformen je Hand; ersetzt die Hand-Objekte aus 4.1/4.3."""
    for ob in [o for o in coll.objects if o.get("v41_hand")]:
        bpy.data.objects.remove(ob, do_unlink=True)
    teile = []
    for s, side in ((1, "L"), (-1, "R")):
        w = Vector((s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2]))
        pb = rig.pose.bones[f"hand.{side}"]
        pb["form"] = 0
        pb.id_properties_ui("form").update(min=0, max=len(HANDFORMEN44) - 1, description=" | ".join(HANDFORMEN44))
        for idx, form in enumerate(HANDFORMEN44):
            d = Blatt(seed + idx * 0.31 + s * 0.17, 0.0005, hand43.VOR_KAMERA)
            zeichne44(d, form, h, -s)
            ob = d.build(f"GEO_{cid}_hand_{form}.{side}", coll, {"tusche": ink})
            ob.matrix_world = Matrix.Translation(w) @ Matrix.Rotation(math.radians(90), 4, "X")
            parent_to_bone(ob, rig, f"hand.{side}")
            c = ob.constraints.new("DAMPED_TRACK")
            c.name, c.track_axis = "K3_kamera_hand", "TRACK_Z"
            if form in AUFRECHT:
                c = ob.constraints.new("LOCKED_TRACK")
                c.name, c.target, c.subtarget = "K43_aufrecht", rig, "head"
                c.track_axis, c.lock_axis = "TRACK_NEGATIVE_Y", "LOCK_Z"
            _treiber_knochen(ob, rig, f"hand.{side}", "form", f"v != {idx}")
            if cam is not None:
                for i in range(3):
                    fc = ob.driver_add("scale", i)
                    drv = fc.driver
                    drv.type = "SCRIPTED"
                    var = drv.variables.new()
                    var.name, var.type = "d", "LOC_DIFF"
                    var.targets[0].id = ob
                    var.targets[1].id = cam
                    drv.expression = hand43.GROESSE
            ob["v41_hand"] = side
            ob["v43_hand"] = form
            ob["studio_figur"] = cid
            teile.append(ob)
    rig["v41_hand_groesse"] = h
    return teile


def handform(rig, side, form, frame=None):
    pb = rig.pose.bones[f"hand.{side}"]
    pb["form"] = HANDFORMEN44.index(form)
    if frame is not None:
        pb.keyframe_insert('["form"]', frame=frame)
        set_interpolation(rig, "CONSTANT", path_contains='["form"]')
