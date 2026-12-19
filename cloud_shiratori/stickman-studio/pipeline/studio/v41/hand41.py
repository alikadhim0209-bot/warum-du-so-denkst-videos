"""Haende Version 4.1: gezeichnete Faeustlinge statt schwarzer Kugeln. Braucht bpy.

In V4 waren die Haende kleine schwarze 3D-Formen und wirkten aus der Entfernung wie Punkte. In 4.1 ist jede Hand
eine flache, schwarze Zeichnung mit Daumen und Fingern (wie die Faeustlinge der Originale). Sie haengt am Handknochen,
zeigt mit den Fingern in Richtung Unterarm und dreht sich immer zur Kamera (Bedingung 'K3_kamera_hand'), damit der
Umriss mit Daumen in jeder Ansicht lesbar bleibt. Sie liegt 4 cm vor dem Handgelenk (zur Kamera hin), so liegt sie vor
dem Armende und vor gehaltenen Gegenstaenden.

Sechs Formen (Zahl 'form' am Knochen hand.L / hand.R): rund (Ruhe), offen (Finger gespreizt: winken, erklaeren,
erschrecken), faust, zeigen (Zeigefinger), flach (Stopp, erklaeren), halten (greift einen Gegenstand, Daumen oben).
"""
import math

import bpy
from mathutils import Matrix, Vector

from ..bl_utils import parent_to_bone, set_interpolation
from ..v3.gesicht3 import Blatt
from ..v4.figur4 import _treiber_knochen

HANDFORMEN = ["rund", "offen", "faust", "zeigen", "flach", "halten"]
VOR_KAMERA = 0.040          # Abstand der Handzeichnung vor dem Handgelenk, zur Kamera hin (m)
GRIFF = {"rund": 1.12, "offen": 0.95, "faust": 1.0, "zeigen": 0.92, "flach": 1.4, "halten": 1.02}


def _kapsel(d, p0, p1, r, layer=0):
    d.strich([p0, p1], 2 * r, "tusche", layer, spitz=1.0, druck=0.0, wellig=0.0)


def _rund_rechteck(cx, cy, hw, hh, r, n=6):
    pts = []
    for qx, qy, a0 in ((hw - r, hh - r, 0), (-(hw - r), hh - r, 90), (-(hw - r), -(hh - r), 180), (hw - r, -(hh - r), 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + qx + r * math.cos(a), cy + qy + r * math.sin(a)))
    return pts


def zeichne(d, form, h, t):
    """Eine Handform. Handgelenk bei (0, 0), Finger zeigen nach unten (-v), Daumen zur Seite t (+1 oder -1)."""
    if form == "rund":                  # entspannter Faeustling, Daumen liegt an
        d.disc(0, -1.12 * h, 0.74 * h, 0.98 * h, "tusche", 0, n=26, rings=1)
        _kapsel(d, (t * 0.50 * h, -0.72 * h), (t * 0.92 * h, -1.22 * h), 0.25 * h)
    elif form == "offen":               # Handflaeche, vier Finger gespreizt, Daumen weit ab
        d.disc(0, -0.95 * h, 0.78 * h, 0.78 * h, "tusche", 0, n=26, rings=1)
        for ang in (-30, -10, 10, 30):
            a = math.radians(ang)
            x0, y0 = math.sin(a) * 0.40 * h, -1.25 * h
            _kapsel(d, (x0, y0), (x0 + math.sin(a) * 1.05 * h, y0 - math.cos(a) * 1.05 * h), 0.185 * h)
        _kapsel(d, (t * 0.50 * h, -0.75 * h), (t * 1.35 * h, -1.10 * h), 0.20 * h)
    elif form == "faust":               # geballte Faust mit Knoecheln
        d.disc(0, -1.0 * h, 0.80 * h, 0.78 * h, "tusche", 0, n=26, rings=1)
        for kx in (-0.42, 0.0, 0.42):
            d.disc(kx * h, -1.62 * h, 0.25 * h, 0.22 * h, "tusche", 0, n=12, rings=1)
        _kapsel(d, (t * 0.66 * h, -0.62 * h), (t * 0.84 * h, -1.04 * h), 0.23 * h)
    elif form == "zeigen":              # Faust mit gestrecktem Zeigefinger
        d.disc(0, -0.92 * h, 0.70 * h, 0.70 * h, "tusche", 0, n=26, rings=1)
        _kapsel(d, (t * 0.18 * h, -1.15 * h), (t * 0.26 * h, -2.75 * h), 0.18 * h)
        _kapsel(d, (t * 0.62 * h, -0.62 * h), (t * 0.88 * h, -1.05 * h), 0.20 * h)
    elif form == "flach":               # flache Hand, Finger geschlossen, Daumen ab (Stopp, erklaeren, entschuldigen)
        d.poly(_rund_rechteck(0, -1.42 * h, 0.72 * h, 1.18 * h, 0.40 * h), "tusche", 0, rings=1)
        _kapsel(d, (t * 0.52 * h, -0.70 * h), (t * 1.28 * h, -1.05 * h), 0.21 * h)
    elif form == "halten":              # greift: runde Faust, Daumen liegt quer oben drueber
        d.disc(0, -1.02 * h, 0.84 * h, 0.80 * h, "tusche", 0, n=26, rings=1)
        _kapsel(d, (t * 0.72 * h, -0.52 * h), (-t * 0.05 * h, -0.40 * h), 0.21 * h)


def haende41(cid, coll, rig, M, ink, h, seed=1.0):
    """Sechs Handformen je Hand als kamerazugewandte Zeichnungen. h = Handgroesse (Meter)."""
    teile = []
    for s, side in ((1, "L"), (-1, "R")):
        w = Vector((s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2]))
        pb = rig.pose.bones[f"hand.{side}"]
        pb["form"] = 0
        pb.id_properties_ui("form").update(min=0, max=len(HANDFORMEN) - 1, description=" | ".join(HANDFORMEN))
        for idx, form in enumerate(HANDFORMEN):
            d = Blatt(seed + idx * 0.31 + s * 0.17, 0.0005, VOR_KAMERA)
            zeichne(d, form, h, -s)                       # Daumen zeigt zur Koerpermitte
            ob = d.build(f"GEO_{cid}_hand_{form}.{side}", coll, {"tusche": ink})
            ob.matrix_world = Matrix.Translation(w) @ Matrix.Rotation(math.radians(90), 4, "X")
            parent_to_bone(ob, rig, f"hand.{side}")
            c = ob.constraints.new("DAMPED_TRACK")
            c.name, c.track_axis = "K3_kamera_hand", "TRACK_Z"
            _treiber_knochen(ob, rig, f"hand.{side}", "form", f"v != {idx}")
            ob["v41_hand"] = side
            teile.append(ob)
    rig["v41_hand_groesse"] = h
    return teile


def handform(rig, side, form, frame=None):
    pb = rig.pose.bones[f"hand.{side}"]
    pb["form"] = HANDFORMEN.index(form)
    if frame is not None:
        pb.keyframe_insert('["form"]', frame=frame)
        set_interpolation(rig, "CONSTANT", path_contains='["form"]')


def griffpunkt(rig_eval, side):
    """Welt-Lage des Griffpunkts (Mitte des Faeustlings) und Drehung des Handknochens."""
    mw = rig_eval.matrix_world
    pb = rig_eval.pose.bones[f"hand.{side}"]
    m = mw @ pb.matrix
    y = (m.to_3x3() @ Vector((0.0, 1.0, 0.0))).normalized()
    h = rig_eval.get("v41_hand_groesse", 0.03)
    return m.translation + y * GRIFF["halten"] * h, m.to_quaternion()
