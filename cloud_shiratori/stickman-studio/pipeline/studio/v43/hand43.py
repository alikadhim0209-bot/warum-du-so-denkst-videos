"""Haende Version 4.3. Braucht bpy.

Bau und Prinzip wie 4.1 (flache schwarze Zeichnung je Form, haengt am Handknochen, immer zur Kamera gedreht). Neu:
- Vier zusaetzliche Formen: 'winken' (Handflaeche mit vier gespreizten Fingern und weit abstehendem Daumen),
  'daumen' (Faust mit dickem Daumen in Fingerrichtung - bei erhobenem Unterarm zeigt er nach oben), 'zeigefinger'
  (Faust mit langem, kraeftigem Zeigefinger - deutlicher als 'zeigen' aus 4.1), 'greifen' (C-Form: gekruemmte Finger,
  gegenueberliegender Daumen - die Hand ist auf dem Weg zum Gegenstand).
- In weiten Einstellungen erkennbar: jede Handzeichnung wird mit dem Abstand zur Kamera groesser (Treiber, Faktor 1,0 in
  Nahaufnahmen bis 1,38 in Totalen). Gemessen wird der echte Abstand Hand-Kamera in jedem Bild.
"""
import math

import bpy
from mathutils import Matrix, Vector

from ..bl_utils import parent_to_bone, set_interpolation
from ..v3.gesicht3 import Blatt
from ..v4.figur4 import _treiber_knochen
from ..v41 import hand41

NEU = ["winken", "daumen", "zeigefinger", "greifen"]
HANDFORMEN43 = list(hand41.HANDFORMEN) + NEU
VOR_KAMERA = hand41.VOR_KAMERA
GROESSE = "min(1.38, max(1.0, 0.80 + 0.11 * d))"      # d = Abstand Hand-Kamera in Metern
AUFRECHT = ("daumen", "winken")


def _kapsel(d, p0, p1, r, layer=0):
    d.strich([p0, p1], 2 * r, "tusche", layer, spitz=1.0, druck=0.0, wellig=0.0)


def _bogen(d, pts, r, layer=0):
    d.strich(pts, 2 * r, "tusche", layer, spitz=1.0, druck=0.0, wellig=0.0)


def zeichne43(d, form, h, t):
    """Handgelenk bei (0, 0), Finger zeigen nach unten (-v), Daumen zur Seite t."""
    if form in hand41.HANDFORMEN:
        return hand41.zeichne(d, form, h, t)
    if form == "winken":
        d.disc(0, -1.0 * h, 0.84 * h, 0.84 * h, "tusche", 0, n=26, rings=1)
        for ang in (-26, -9, 9, 26):
            a = math.radians(ang)
            x0, y0 = math.sin(a) * 0.46 * h, -1.40 * h
            _kapsel(d, (x0, y0), (x0 + math.sin(a) * 1.22 * h, y0 - math.cos(a) * 1.22 * h), 0.20 * h)
        _kapsel(d, (t * 0.55 * h, -0.85 * h), (t * 1.55 * h, -0.55 * h), 0.22 * h)
    elif form == "daumen":
        d.disc(0, -1.0 * h, 0.86 * h, 0.82 * h, "tusche", 0, n=26, rings=1)
        for kx in (-0.40, 0.02, 0.44):
            d.disc(-t * 0.55 * h, (-0.70 - kx) * h, 0.26 * h, 0.24 * h, "tusche", 0, n=12, rings=1)
        _kapsel(d, (t * 0.22 * h, -1.45 * h), (t * 0.30 * h, -2.65 * h), 0.27 * h)
    elif form == "zeigefinger":
        d.disc(0, -0.92 * h, 0.76 * h, 0.74 * h, "tusche", 0, n=26, rings=1)
        _kapsel(d, (t * 0.12 * h, -1.25 * h), (t * 0.18 * h, -3.25 * h), 0.22 * h)
        _kapsel(d, (t * 0.64 * h, -0.62 * h), (t * 0.92 * h, -1.08 * h), 0.21 * h)
    elif form == "greifen":
        d.disc(0, -0.92 * h, 0.72 * h, 0.76 * h, "tusche", 0, n=26, rings=1)
        for k, dx in enumerate((-0.42, -0.08, 0.26)):
            x0 = -t * dx * h
            _bogen(d, [(x0, -1.40 * h), (x0 - t * 0.10 * h, -2.05 * h), (x0 + t * 0.25 * h, -2.45 * h)], 0.18 * h)
        _bogen(d, [(t * 0.62 * h, -0.85 * h), (t * 1.05 * h, -1.45 * h), (t * 0.80 * h, -1.95 * h)], 0.21 * h)
    else:
        raise ValueError(f"unbekannte Handform {form}")


def haende43(cid, coll, rig, M, ink, h, cam=None, seed=1.0):
    """Alle Handformen (4.1 + neu) je Hand; ersetzt die Hand-Objekte aus 4.1. Mit cam: Groesse nach Kameraabstand."""
    for ob in [o for o in coll.objects if o.get("v41_hand")]:
        bpy.data.objects.remove(ob, do_unlink=True)
    teile = []
    for s, side in ((1, "L"), (-1, "R")):
        w = Vector((s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2]))
        pb = rig.pose.bones[f"hand.{side}"]
        pb["form"] = 0
        pb.id_properties_ui("form").update(min=0, max=len(HANDFORMEN43) - 1, description=" | ".join(HANDFORMEN43))
        for idx, form in enumerate(HANDFORMEN43):
            d = Blatt(seed + idx * 0.31 + s * 0.17, 0.0005, VOR_KAMERA)
            zeichne43(d, form, h, -s)
            ob = d.build(f"GEO_{cid}_hand_{form}.{side}", coll, {"tusche": ink})
            ob.matrix_world = Matrix.Translation(w) @ Matrix.Rotation(math.radians(90), 4, "X")
            parent_to_bone(ob, rig, f"hand.{side}")
            c = ob.constraints.new("DAMPED_TRACK")
            c.name, c.track_axis = "K3_kamera_hand", "TRACK_Z"
            if form in AUFRECHT:
                # Daumen hoch / Winken: Zeichnung in ihrer Ebene zum Kopf drehen, damit Daumen bzw. Finger nach oben
                # zeigen (der Unterarm zeigt mit der Armsteuerung hoechstens ~35 Grad nach oben - gemessen)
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
                    drv.expression = GROESSE
            ob["v41_hand"] = side
            ob["v43_hand"] = form
            teile.append(ob)
    rig["v41_hand_groesse"] = h
    return teile


def handform(rig, side, form, frame=None):
    pb = rig.pose.bones[f"hand.{side}"]
    pb["form"] = HANDFORMEN43.index(form)
    if frame is not None:
        pb.keyframe_insert('["form"]', frame=frame)
        set_interpolation(rig, "CONSTANT", path_contains='["form"]')
