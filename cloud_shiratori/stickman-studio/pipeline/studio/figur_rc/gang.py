"""figur_rc.gang - Skelett-Gang mit IK und festen Standfuessen (kein Fussrutschen). Braucht bpy.

    from studio.figur_rc import gang
    gang.gehen(fig, start=(0, 0), ziel=(3, 0), f0=1, f1=60, stil="gehen")      # 'gehen' | 'schlendern' | 'rennen'
    gang.pruefe_rutschen(fig, 1, 60)   -> {'rutschen_max_m': ..., 'erreichbar_max_m': ...}

Prinzip: Der Koerper laeuft mit gleichbleibender Geschwindigkeit entlang der Strecke. Jeder Fuss wird an festen Weltpunkten
(Abstand = Doppelschrittlaenge) abgesetzt, bleibt waehrend der Standphase dort stehen (Fuss rutscht nie), schwingt dann in
einem Bogen zum naechsten Punkt. Die Huefte sinkt genau so weit, wie die Beine es brauchen (leichtes Wippen). Arme pendeln
gegengleich zu den Beinen. Alle Werte werden pro Bild als Schluessel gesetzt.
"""
import math

import bpy
from mathutils import Vector

from ..bl_utils import set_interpolation
from .koerper import _bone_welt

STILE = {
    "gehen": dict(schritt=0.42, duty=0.62, hub=0.09, arme=0.20, nick=0.0),
    "schlendern": dict(schritt=0.36, duty=0.68, hub=0.06, arme=0.12, nick=0.0),
    "rennen": dict(schritt=0.80, duty=0.36, hub=0.30, arme=0.35, nick=8.0),
}


def _ease(t):
    return t * t * (3 - 2 * t)


def fuss_punkt(s, c, Lc, duty, hub):
    """Fusspfad-Koordinate (entlang der Strecke) und Hoehe fuer Koerperstand s. c = Versatz des Fusses."""
    u = (s - c + Lc * duty / 2) / Lc
    k = math.floor(u)
    frac = u - k
    fp = c + k * Lc
    if frac <= duty:
        return fp, 0.0
    t = (frac - duty) / (1 - duty)
    return fp + Lc * _ease(t), hub * math.sin(math.pi * t)


def gehen(fig, start, ziel, f0, f1, stil="gehen", fps=30, schritt=None, blick=None, gesicht_zur_kamera=0.7):
    """Laufweg mit IK-Fuessen. blick: Blickrichtung (Grad), sonst Laufrichtung. Gibt Tempo/Schrittdaten zurueck."""
    P = dict(STILE[stil])
    if schritt:
        P["schritt"] = schritt
    rig = fig.rig
    a, b = Vector((start[0], start[1], 0)), Vector((ziel[0], ziel[1], 0))
    d = b - a
    laenge = d.length
    dirn = d.normalized()
    dauer = (f1 - f0) / fps
    v = laenge / dauer
    Lc = 2 * P["schritt"]
    duty = P["duty"]
    heading = math.degrees(math.atan2(dirn.x, -dirn.y)) if blick is None else blick
    rig.rotation_euler = (0, 0, math.radians(heading))
    if gesicht_zur_kamera:       # beim Seitwaertslaufen dreht sich das Gesicht ueber den Kopf zur Kamera (wie im Original)
        w = heading if abs(heading) <= 180 else heading - math.copysign(360, heading)
        fig.blick(yaw=w * gesicht_zur_kamera, frame=f0)
        fig.blick(yaw=w * gesicht_zur_kamera, frame=f1)
    H = fig.bein
    leff = 0.985 * (H - 0.04)
    hx = fig.F["hueft_x"]
    az = math.radians(heading)
    right = Vector((math.cos(az), math.sin(az), 0))
    off = {"L": 0.0, "R": Lc / 2}
    sx = fig.F["schulter_x"]
    zw = fig.z1 - 0.10 - fig.F["arm_laenge"]
    wr0 = {"L": Vector((sx + 0.05, -0.01, zw)), "R": Vector((-(sx + 0.05), -0.01, zw))}
    rig.animation_data_create()
    for f in range(f0, f1 + 1):
        s = v * (f - f0) / fps
        rig.location = a + dirn * s
        rig.keyframe_insert("location", frame=f)
        rig.keyframe_insert("rotation_euler", frame=f)
        bpy.context.scene.frame_set(f)
        bpy.context.view_layer.update()
        hips, feet = [], {}
        for sd, sgn in (("L", 1), ("R", -1)):
            fs, hh = fuss_punkt(s, off[sd], Lc, duty, P["hub"])
            feet[sd] = a + dirn * fs + right * (sgn * hx) + Vector((0, 0, 0.03 + hh))
            dx = fs - s
            hips.append(math.sqrt(max(leff ** 2 - dx ** 2, 0.01)) + 0.03 + hh)
        dz = min(0.0, min(hips) - (H - 0.01))
        _bone_welt(rig, "hips", rig.matrix_world @ Vector((0, 0, H + dz)), f)
        bpy.context.view_layer.update()
        for sd in ("L", "R"):
            _bone_welt(rig, f"ik_foot.{sd}", feet[sd], f)
        for sd in ("L", "R"):
            ph = 2 * math.pi * ((s - off["R" if sd == "L" else "L"]) / Lc)
            sw = P["arme"] * math.sin(ph)
            if stil == "rennen":
                loc = wr0[sd] + Vector((0.0, -sw * 1.2, 0.18 + 0.05 * math.sin(ph)))
            else:
                loc = wr0[sd] + Vector((0, -sw, 0.04 * abs(math.sin(ph))))
            _bone_welt(rig, f"ik_hand.{sd}", rig.matrix_world @ loc, f)
        if P["nick"]:
            pt = rig.pose.bones["torso"]
            pt.rotation_euler = (math.radians(-P["nick"]), 0, 0)
            pt.keyframe_insert("rotation_euler", frame=f)
    set_interpolation(rig, "LINEAR", path_contains="location")
    return dict(tempo=v, schritt=P["schritt"], doppelschritt=Lc, dauer=dauer)


def pruefe_rutschen(fig, f0, f1, toleranz=0.01):
    """Misst Fussrutschen: Waehrend der Standphase (Fussziel liegt auf dem Boden und ruht) darf sich der Knoechel nicht
    bewegen. Gibt max. Rutschen, max. Abstand Knoechel-Ziel (Erreichbarkeit) und ok zurueck."""
    sc = bpy.context.scene
    rig = fig.rig
    prev = {}
    rutsch = erreich = 0.0
    for f in range(f0, f1 + 1):
        sc.frame_set(f)
        for sd in ("L", "R"):
            tgt = rig.matrix_world @ rig.pose.bones[f"ik_foot.{sd}"].head
            ank = rig.matrix_world @ rig.pose.bones[f"leg_lower.{sd}"].tail
            erreich = max(erreich, (tgt - ank).length)
            p = prev.get(sd)
            if p and tgt.z < 0.0305 and p[1].z < 0.0305 and (tgt - p[1]).length < 0.003:
                rutsch = max(rutsch, (ank - p[0]).length)
            prev[sd] = (ank, tgt)
    return {"rutschen_max_m": rutsch, "erreichbar_max_m": erreich, "ok": rutsch < toleranz}
