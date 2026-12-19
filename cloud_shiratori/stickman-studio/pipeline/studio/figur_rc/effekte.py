"""figur_rc.effekte - Effekt-Bausteine der Originale: Aktionslinien/Flammen, Staubwolke, Schweisstropfen, Muendungsfeuer. Braucht bpy.

Alle Effekte sind flache, selbstleuchtende bzw. toon-Formen mit Umriss und werden mit Schluesseln animiert (kein Partikelsystem,
darum bild-genau und wiederholbar). Alle geben eine Liste der erzeugten Objekte zurueck.
    effekte.aktionslinien(pos, hoehe, f0, f1)          # goldene Flammen/Linien (Herausforderer zieht)
    effekte.staubwolke(pos, f0, dauer, groesse=1)      # Staub beim Aufprall
    effekte.schweiss(pos, f0, richtung=1, dauer=14)    # Tropfen fliegt vom Kopf
    effekte.muendungsfeuer(pos, f0, richtung=(1,0,0))  # Stern + Lichtblitz
"""
import math
import random

import bpy
from mathutils import Vector

from .. import materials as _m
from ..bl_utils import add_outline, ensure_collection, mesh_object, sphere_data
from . import material as mt


def _coll():
    return ensure_collection("COL_effekte")


def _tropfen_form(r, h):
    return [(0, 0.5 * h), (0.35 * r, 0.12 * h), (0.85 * r, -0.2 * h), (r, -0.45 * h), (0.6 * r, -0.85 * h), (0, -h),
            (-0.6 * r, -0.85 * h), (-r, -0.45 * h), (-0.85 * r, -0.2 * h), (-0.35 * r, 0.12 * h)]


def _flaeche(name, pts2d, mat, dicke=0.01, kontur=0.006):
    """Flache Form in der XZ-Ebene (blickt zur Kamera) mit Dicke und Umriss."""
    n = len(pts2d)
    v = [(x, -dicke / 2, z) for x, z in pts2d] + [(x, dicke / 2, z) for x, z in pts2d]
    f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        f.append((i, j, n + j, n + i))
    ob = mesh_object(name, v, f, _coll(), smooth=False, mats=[mat])
    if kontur:
        add_outline(ob, mt.tusche(), kontur)
    ob.visible_shadow = False
    return ob


def aktionslinien(pos, hoehe=1.6, f0=1, f1=20, breite=0.7, anzahl=9, farbe="#FFC93C", kern="#FFF3B0", seed=4, name="aktion"):
    """Senkrechte goldene Flammen-/Speedlinien um eine Position. Flackern pro Bild."""
    rnd = random.Random(seed)
    obs = []
    m1, m2 = _m.flat("RC_aktion_a", farbe, 1.6), _m.flat("RC_aktion_k", kern, 2.2)
    for i in range(anzahl):
        x = pos[0] + rnd.uniform(-breite / 2, breite / 2)
        h = hoehe * rnd.uniform(0.45, 1.0)
        w = rnd.uniform(0.025, 0.06)
        zc = pos[2] + rnd.uniform(-0.1, 0.2) + h / 2
        pts = [(0, h / 2), (w, h * 0.1), (w * 0.8, -h * 0.25), (0, -h / 2), (-w * 0.8, -h * 0.25), (-w, h * 0.1)]
        o = _flaeche(f"FX_{name}_{i}", pts, m1, kontur=0.0)
        o.location = (x, pos[1] - 0.2 - 0.05 * i, zc)
        k = _flaeche(f"FX_{name}_{i}_kern", [(px * 0.45, pz * 0.8) for px, pz in pts], m2, kontur=0.0)
        k.parent = o
        k.location = (0, -0.01, 0)
        obs += [o, k]
        for f in range(f0, f1 + 1):
            o.scale = (1.0, 1.0, max(0.05, 0.75 + 0.35 * math.sin(f * 1.9 + i * 2.1) + rnd.uniform(-0.15, 0.15)))
            o.keyframe_insert("scale", frame=f)
            o.location.z = zc + 0.05 * math.sin(f * 0.8 + i)
            o.keyframe_insert("location", frame=f)
        o.scale = (0, 0, 0)
        o.keyframe_insert("scale", frame=f0 - 1)
        o.keyframe_insert("scale", frame=f1 + 1)
    return obs


def staubwolke(pos, f0, dauer=24, groesse=1.0, farbe="#EBD7AE", anzahl=9, seed=2, name="staub"):
    """Staubwolke aus weichen Kugeln mit Umriss: waechst, steigt, schrumpft weg."""
    rnd = random.Random(seed)
    mat = mt.farbe(farbe)
    obs = []
    for i in range(anzahl):
        r = groesse * rnd.uniform(0.10, 0.19)
        v, f = sphere_data(1.0, (0, 0, 0), 16, 10)
        ob = mesh_object(f"FX_{name}_{i}", v, f, _coll(), mats=[mat])
        add_outline(ob, mt.tusche(), 0.02)
        ob.visible_shadow = False
        a = 2 * math.pi * i / anzahl + rnd.uniform(-0.3, 0.3)
        d0 = groesse * rnd.uniform(0.1, 0.35)
        start = Vector((pos[0] + math.cos(a) * 0.05, pos[1] + math.sin(a) * 0.05, pos[2] + r * 0.4))
        ende = Vector((pos[0] + math.cos(a) * (d0 + groesse * 0.55), pos[1] + math.sin(a) * (d0 + groesse * 0.35) - 0.1,
                       pos[2] + r * 1.1 + groesse * rnd.uniform(0.05, 0.4)))
        for fr, t in ((f0, 0.0), (f0 + 3, 0.8), (f0 + dauer * 0.6, 1.0), (f0 + dauer, 1.0)):
            ob.location = start.lerp(ende, min(1.0, t))
            s = r * (0.3 + 0.9 * min(1.0, t)) * (1.0 if fr < f0 + dauer else 0.0)
            ob.scale = (s, s, s)
            ob.keyframe_insert("location", frame=int(fr))
            ob.keyframe_insert("scale", frame=int(fr))
        ob.scale = (0, 0, 0)
        ob.keyframe_insert("scale", frame=f0 - 1)
        ob.keyframe_insert("scale", frame=int(f0 + dauer) + 1)
        obs.append(ob)
    return obs


def schweiss(pos, f0, richtung=1.0, dauer=14, groesse=0.045, farbe="#8FD2FF", name="schweiss"):
    """Tropfen, der vom Kopf spritzt: Bogenflug mit Schwerkraft, verschwindet am Ende."""
    ob = _flaeche(f"FX_{name}", _tropfen_form(groesse, groesse * 1.6), _m.flat("RC_schweiss", farbe, 1.0), kontur=0.005)
    for k in range(dauer + 1):
        t = k / dauer
        ob.location = (pos[0] + richtung * 0.35 * t, pos[1] - 0.25, pos[2] + 0.25 * t - 0.55 * t * t)
        ob.rotation_euler = (0, math.radians(-richtung * 40 * t), 0)
        s = 1.0 if k < dauer else 0.0
        ob.scale = (s, s, s)
        for p in ("location", "rotation_euler", "scale"):
            ob.keyframe_insert(p, frame=f0 + k)
    ob.scale = (0, 0, 0)
    ob.keyframe_insert("scale", frame=f0 - 1)
    return [ob]


def muendungsfeuer(pos, f0, richtung=(1, 0, 0), groesse=0.5, name="feuer", licht=True):
    """Muendungsfeuer: gezackter Stern (orange) + gelber + weisser Kern, springt auf und schrumpft in 5 Bildern; Lichtblitz."""
    rnd = random.Random(7)
    obs = []

    def star(ro, ri, n):
        return [((ro if i % 2 == 0 else ri) * math.cos(math.pi * i / n), (ro if i % 2 == 0 else ri) * math.sin(math.pi * i / n)) for i in range(2 * n)]

    spec = [(1.0, 0.42, 7, "#FF8A1F", 1.2), (0.72, 0.34, 7, "#FFD43C", 1.6), (0.40, 0.22, 6, "#FFFFFF", 2.4)]
    for k, (ro, ri, n, col, st) in enumerate(spec):
        pts = star(ro * groesse * (1 + 0.15 * rnd.random()), ri * groesse, n)
        ob = _flaeche(f"FX_{name}_{k}", pts, _m.flat(f"RC_feuer_{k}", col, st), kontur=0.008 if k == 0 else 0.0)
        ob.location = (pos[0] + richtung[0] * groesse * 0.45, pos[1] - 0.05 - 0.01 * k, pos[2] + richtung[2] * groesse * 0.45)
        for fr, s in ((f0 - 1, 0.0), (f0, 0.5), (f0 + 1, 1.15), (f0 + 3, 0.8), (f0 + 5, 0.0)):
            ob.scale = (s, s, s)
            ob.keyframe_insert("scale", frame=fr)
        obs.append(ob)
    if licht:
        d = bpy.data.lights.new(f"FX_{name}_licht", "POINT")
        d.color = (1.0, 0.7, 0.3)
        lo = bpy.data.objects.new(f"FX_{name}_licht", d)
        bpy.context.scene.collection.objects.link(lo)
        lo.location = (pos[0], pos[1] - 0.6, pos[2])
        for fr, e in ((f0 - 1, 0), (f0, 800 * groesse), (f0 + 4, 0)):
            d.energy = e
            d.keyframe_insert("energy", frame=fr)
        obs.append(lo)
    return obs
