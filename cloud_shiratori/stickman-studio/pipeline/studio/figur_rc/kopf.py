"""figur_rc.kopf - Kopfschmuck und Frisuren der uebrigen Originale (Krone, Basecap, Polizeimuetze, Schlafmuetze, Schale, Dutt,
Tolle, Kopfhoerer) und die Krawatte. Braucht bpy. Wird von koerper.bauen() ueber spec['hut'] / spec['haare'] / Kleidung
'krawatte' angesprochen; kann auch direkt benutzt werden: kopf.hut(fig, 'krone', farbe=...).
"""
import math

import bpy
from mathutils import Vector

from ..bl_utils import add_outline, lathe_data, mesh_object, parent_to_bone, sphere_data, tube_data
from . import material as mt
from .flaeche import Flaeche


def _ob(fig, name, v, f, mats, umriss=0.010, bone="head", matidx=None):
    ob = mesh_object(name, v, f, fig.coll, mats=mats)
    if matidx:
        ob.data.polygons.foreach_set("material_index", matidx)
    if umriss:
        add_outline(ob, mt.tusche(), umriss)
    parent_to_bone(ob, fig.rig, bone)
    fig.teile.append(ob)
    return ob


def _kappe_verts(fig, radius=1.03, hoehe=0.30, versatz=(0, 0.01, 0.05)):
    R = fig.kopf_r
    cx, cy, cz = fig.kopf_mitte
    v, f = sphere_data(R * radius, (cx + versatz[0], cy + versatz[1], cz + R * versatz[2]), 40, 20, scale=(fig.kopf_x, 0.98, fig.kopf_z))
    grenze = cz + R * hoehe
    keep = [i for i, p in enumerate(v) if p[2] >= grenze]
    idx = {o: n for n, o in enumerate(keep)}
    return [v[i] for i in keep], [tuple(idx[i] for i in fc) for fc in f if all(i in idx for i in fc)]


# ------------------------------------------------------------------------------- Frisuren
def haare(fig, h):
    """h = dict(typ=..., farbe=...). Typen: kappe | schale | dutt | tolle | igel | glatze."""
    R = fig.kopf_r
    cx, cy, cz = fig.kopf_mitte
    typ = h.get("typ", "kappe")
    farbe = mt.farbe(h.get("farbe", "#4A3426"))
    if typ == "glatze":
        return
    hoehe = {"kappe": 0.30, "schale": 0.22, "dutt": 0.28, "tolle": 0.30, "igel": 0.35}[typ]
    hoehe = h.get("hoehe", hoehe)
    v, f = _kappe_verts(fig, h.get("radius", 1.03), hoehe)
    ob = _ob(fig, f"HR_{fig.id}_haare", v, f, [farbe], 0.011)
    extra = []
    if typ == "dutt":
        bv, bf = sphere_data(R * 0.30, (cx + 0.0, cy + R * 0.55, cz + R * 0.88), 18, 10)
        extra.append(_ob(fig, f"HR_{fig.id}_dutt", bv, bf, [farbe], 0.010))
    elif typ == "tolle":
        pv, pf, _ = tube_data([(cx - R * 0.2, cy - R * 0.55, cz + R * 0.92), (cx, cy - R * 0.62, cz + R * 1.14), (cx + R * 0.35, cy - R * 0.6, cz + R * 1.18)], R * 0.14, 10)
        extra.append(_ob(fig, f"HR_{fig.id}_tolle", pv, pf, [farbe], 0.010))
    elif typ == "igel":
        for i in range(7):
            a = -0.9 + 0.3 * i
            pv, pf, _ = tube_data([(cx + R * 0.6 * math.sin(a), cy - R * 0.2, cz + R * 0.95 * math.cos(a) * 0.95),
                                   (cx + R * 0.78 * math.sin(a), cy - R * 0.2, cz + R * 1.15 * math.cos(a))], R * 0.07, 6)
            extra.append(_ob(fig, f"HR_{fig.id}_stachel{i}", pv, pf, [farbe], 0.008))
    return [ob] + extra


# ------------------------------------------------------------------------------- Kopfschmuck
def hut(fig, typ, farbe="#C8362B", band="#F4F1EA", kippen=(0.0, 0.0), hoehe=0.72, **kw):
    """Typen: krone | basecap | polizei | schlafmuetze | kopfhoerer"""
    R = fig.kopf_r
    cx, cy, cz = fig.kopf_mitte
    kz = cz + R * fig.kopf_z
    mats = []
    if typ == "krone":
        n = 5
        pts, faces, mi = [], [], []
        r0, r1 = R * 0.62, R * 0.70
        z0, z1, zt = kz - R * 0.14, kz + R * 0.10, kz + R * 0.42
        for i in range(2 * n):
            a = 2 * math.pi * i / (2 * n)
            top = i % 2 == 0
            pts.append((cx + (r1 if top else r0) * math.cos(a), cy + (r1 if top else r0) * math.sin(a) * 0.9, zt if top else z1))
        for i in range(2 * n):
            a = 2 * math.pi * i / (2 * n)
            pts.append((cx + r1 * math.cos(a), cy + r1 * math.sin(a) * 0.9, z0))
        m = 2 * n
        for i in range(m):
            j = (i + 1) % m
            faces.append((i, j, m + j, m + i))
        ob = _ob(fig, f"ACC_{fig.id}_krone", pts, faces, [mt.farbe(farbe)], 0.009)
        sp = []
        for i in range(0, 2 * n, 2):
            a = 2 * math.pi * i / (2 * n)
            sv, sf = sphere_data(R * 0.055, (cx + r1 * math.cos(a), cy + r1 * math.sin(a) * 0.9 - 0.01, zt + R * 0.02), 8, 5)
            sp.append(_ob(fig, f"ACC_{fig.id}_juwel{i}", sv, sf, [mt.farbe(band if band != "#F4F1EA" else "#D8362B")], 0.004))
        return {"objekte": [ob] + sp, "wurzel": ob}
    if typ == "basecap":
        v, f = _kappe_verts(fig, 1.045, 0.10, (0, 0.0, 0.0))
        ob = _ob(fig, f"ACC_{fig.id}_cap", v, f, [mt.farbe(farbe)], 0.011)
        # Schirm: flacher Halbkreis vorn
        sv, sf = [], []
        yc = cy - R * 0.80
        zc = cz + R * 0.33
        sv.append((cx, yc, zc))
        for i in range(0, 13):
            a = math.pi * i / 12
            sv.append((cx + R * 0.80 * math.cos(a) * -1, yc - R * 0.78 * math.sin(a), zc - R * 0.05 * math.sin(a)))
        for i in range(1, 13):
            sf.append((0, i, i + 1))
        ob2 = _ob(fig, f"ACC_{fig.id}_schirm", sv, sf + [(0, i + 1, i) for i in range(1, 13)], [mt.farbe(band if band != "#F4F1EA" else farbe)], 0.009)
        return {"objekte": [ob, ob2], "wurzel": ob}
    if typ == "polizei":
        v, f = _kappe_verts(fig, 1.06, 0.40, (0, 0, 0.02))
        ob = _ob(fig, f"ACC_{fig.id}_muetze", v, f, [mt.farbe(farbe)], 0.011)
        pv, pf = lathe_data([(0, 0.0), (R * 0.95, 0.0), (R * 0.95, R * 0.12), (0, R * 0.12)], 32, 0.85)
        pv = [(x + cx, y + cy, z + cz + R * 0.52) for x, y, z in pv]
        ob2 = _ob(fig, f"ACC_{fig.id}_muetzenband", pv, pf, [mt.farbe(band if band != "#F4F1EA" else "#1A1E40")], 0.009)
        return {"objekte": [ob, ob2], "wurzel": ob}
    if typ == "schlafmuetze":
        v, f = lathe_data([(0, R * 1.40), (R * 0.20, R * 1.15), (R * 0.65, R * 0.82), (R * 0.98, R * 0.50), (R * 0.98, R * 0.40), (0, R * 0.40)], 30, 0.95)
        v = [(x + cx, y + cy, z + cz) for x, y, z in v]
        ob = _ob(fig, f"ACC_{fig.id}_schlafmuetze", v, f, [mt.farbe(farbe)], 0.011)
        bv, bf = sphere_data(R * 0.14, (cx + R * 0.25, cy, cz + R * 1.40), 12, 8)
        ob2 = _ob(fig, f"ACC_{fig.id}_bommel", bv, bf, [mt.farbe(band)], 0.006)
        return {"objekte": [ob, ob2], "wurzel": ob}
    if typ == "kopfhoerer":
        v, f, _ = tube_data([(cx - R * 1.05, cy, cz), (cx - R * 0.95, cy, cz + R * 0.75), (cx, cy, cz + R * 1.15), (cx + R * 0.95, cy, cz + R * 0.75), (cx + R * 1.05, cy, cz)], R * 0.07, 8)
        ob = _ob(fig, f"ACC_{fig.id}_buegel", v, f, [mt.farbe(farbe)], 0.007)
        ms = []
        for s in (-1, 1):
            mv, mf = sphere_data(R * 0.26, (cx + s * R * 1.05, cy, cz), 14, 8, scale=(0.55, 1.0, 1.0))
            ms.append(_ob(fig, f"ACC_{fig.id}_muschel{s}", mv, mf, [mt.farbe(band if band != "#F4F1EA" else farbe)], 0.008))
        return {"objekte": [ob] + ms, "wurzel": ob}
    raise KeyError(typ)


TYPEN = ("krone", "basecap", "polizei", "schlafmuetze", "kopfhoerer")


# ------------------------------------------------------------------------------- Krawatte
def krawatte(fig, farbe="#7A3A22", streifen="#C98A52", knoten=0.030, laenge=0.30, breite=0.055):
    fl = fig.rumpf_flaeche()
    t = fig.rumpf_h / 2 - 0.02
    fl.poly([(-knoten, t), (knoten, t), (knoten * 0.7, t - 0.05), (-knoten * 0.7, t - 0.05)], farbe, 5, ringe=2)
    blade = [(-knoten * 0.7, t - 0.05), (knoten * 0.7, t - 0.05), (breite, t - laenge * 0.8), (0, t - laenge), (-breite, t - laenge * 0.8)]
    fl.poly(blade, farbe, 5, ringe=3)
    fl.linie(blade, 0.006, "tusche", 6, geschlossen=True)
    fl.linie([(-knoten, t), (knoten, t), (knoten * 0.7, t - 0.05), (-knoten * 0.7, t - 0.05)], 0.006, "tusche", 6, geschlossen=True)
    if streifen:
        for k in range(5):
            yy = t - 0.09 - k * 0.045
            w = breite * (0.5 + 0.12 * k)
            fl.linie([(-w * 0.8, yy), (w * 0.8, yy - 0.03)], 0.007, streifen, 7, enden=False)
    ob = fl.bauen(f"CL_{fig.id}_krawatte", fig.coll)
    parent_to_bone(ob, fig.rig, "torso")
    fig.teile.append(ob)
    return ob
