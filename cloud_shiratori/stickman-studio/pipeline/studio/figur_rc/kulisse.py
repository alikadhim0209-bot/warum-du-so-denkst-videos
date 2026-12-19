"""figur_rc.kulisse - kleine Bausteine fuer gemalt wirkende Westernkulissen (nur fuer Tests/Vergleiche; Filme bauen eigene Welten).
Boden z = 0, Rueckwand bei +y, Figuren schauen nach -y. Braucht bpy."""
import math

import bpy
from mathutils import Vector

from ..bl_utils import add_outline, ensure_collection, mesh_object
from .. import materials as _m
from . import material as mt

FLAECHEN = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]


def _coll():
    return ensure_collection("COL_umgebung")


def welt_mat(hexcol, rau=0.9, glow=0.10):
    return _m.surface(f"RCW_{hexcol.lstrip('#')}", hexcol, rau, 0.0, glow)


def quader(name, c, s, mat, kontur=0.02):
    cx, cy, cz = c
    v = [(cx + a * s[0] / 2, cy + b * s[1] / 2, cz + d * s[2] / 2) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    ob = mesh_object(name, v, FLAECHEN, _coll(), smooth=False, mats=[mat])
    if kontur:
        add_outline(ob, mt.tusche(), kontur)
    return ob


def prisma_dach(name, c, breite, tiefe, hoehe, mat, kontur=0.02):
    cx, cy, cz = c
    hb, ht = breite / 2, tiefe / 2
    v = [(cx - hb, cy - ht, cz), (cx + hb, cy - ht, cz), (cx + hb, cy + ht, cz), (cx - hb, cy + ht, cz), (cx, cy - ht, cz + hoehe), (cx, cy + ht, cz + hoehe)]
    f = [(0, 1, 4), (3, 5, 2), (0, 4, 5, 3), (1, 2, 5, 4), (0, 3, 2, 1)]
    ob = mesh_object(name, v, f, _coll(), smooth=False, mats=[mat])
    if kontur:
        add_outline(ob, mt.tusche(), kontur)
    return ob


def text(name, ort, body, groesse, farbe="#F4EAD0", staerke=1.0, dreh=0.0):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y = body, groesse, "CENTER", "CENTER"
    cu.extrude = 0.01
    ob = bpy.data.objects.new(name, cu)
    _coll().objects.link(ob)
    ob.location = ort
    ob.rotation_euler = (math.pi / 2, 0, dreh)
    ob.data.materials.append(_m.flat(f"RCT_{farbe.lstrip('#')}", farbe, staerke))
    return ob


def fassade(name, x, y, breite, hoehe, farbe, dach="#4A3A32", schild=None, schild_farbe="#F4EAD0", tiefe=3.0, fenster=True, boden_z=0.0, vorbau=None):
    """Hausfront: Wand + Giebel/Flachdach + Fenster + Schild. y = Vorderseite (Kamerarichtung -y)."""
    m = welt_mat(farbe)
    quader(f"ENV_{name}_wand", (x, y + tiefe / 2, boden_z + hoehe / 2), (breite, tiefe, hoehe), m)
    quader(f"ENV_{name}_sims", (x, y - 0.05, boden_z + hoehe + 0.1), (breite + 0.25, 0.35, 0.25), welt_mat(dach))
    if fenster:
        n = max(1, int(breite / 1.6))
        for i in range(n):
            fx = x - breite / 2 + breite * (i + 0.5) / n
            quader(f"ENV_{name}_fenster{i}", (fx, y - 0.02, boden_z + hoehe * 0.42), (0.9, 0.06, 1.2), _m.flat(f"RCF_{i%2}", "#8FB4E8" if i % 2 else "#33466E", 1.0), 0.03)
    if schild:
        quader(f"ENV_{name}_schildflaeche", (x, y - 0.08, boden_z + hoehe * 0.80), (breite * 0.72, 0.06, 0.6), welt_mat("#2A2430"), 0.02)
        text(f"ENV_{name}_schild", (x, y - 0.13, boden_z + hoehe * 0.80), schild, 0.36, schild_farbe)


def mast(name, x, y, h=6.0):
    quader(f"ENV_{name}", (x, y, h / 2), (0.16, 0.16, h), welt_mat("#6A4A32"), 0.01)
    quader(f"ENV_{name}_quer", (x, y, h * 0.9), (1.2, 0.1, 0.1), welt_mat("#6A4A32"), 0.01)


def wolke(name, ort, s=1.0):
    from ..bl_utils import sphere_data
    mat = _m.flat("RC_wolke", "#FFFFFF", 1.0)
    for i, (dx, dz, r) in enumerate([(0, 0, 1.0), (1.0, -0.15, 0.8), (-1.0, -0.2, 0.75), (0.4, 0.5, 0.7)]):
        v, f = sphere_data(r * s, (ort[0] + dx * s, ort[1], ort[2] + dz * s), 18, 10)
        mesh_object(f"ENV_{name}_{i}", v, f, _coll(), mats=[mat])


def kaktus(name, x, y, h=1.2):
    from ..bl_utils import tube_data
    m = welt_mat("#4E9A52")
    v, f, _ = tube_data([(x, y, 0), (x, y, h)], 0.11, 10)
    ob = mesh_object(f"ENV_{name}", v, f, _coll(), mats=[m])
    add_outline(ob, mt.tusche(), 0.015)
    v, f, _ = tube_data([(x, y, h * 0.5), (x + 0.3, y, h * 0.55), (x + 0.3, y, h * 0.85)], 0.07, 8)
    ob2 = mesh_object(f"ENV_{name}_arm", v, f, _coll(), mats=[m])
    add_outline(ob2, mt.tusche(), 0.012)


def boden_farbe(hexcol="#D9B27C"):
    b = bpy.data.objects["ENV_boden"]
    b.data.materials[0] = welt_mat(hexcol, 0.95, 0.12)
    return b
