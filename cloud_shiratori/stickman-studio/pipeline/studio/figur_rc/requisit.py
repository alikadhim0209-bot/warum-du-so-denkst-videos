"""figur_rc.requisit - Gegenstaende im Look der Originale: Huete, Revolver, Holster, Strohhalm, Bierkrug, Handy, Karten ... Braucht bpy.

Jeder Gegenstand ist ein Objekt (oder eine Gruppe) mit Umriss. Handhaben: Gegenstand hat einen GRIFF (rund, Radius, Achse), und
figur.halte(seite, gegenstand) legt ihn in die Hand und schliesst die Finger (siehe koerper.py / hand.py).
Alle Funktionen geben ein dict zurueck: {"objekte": [...], "wurzel": Objekt, "griff": {...}}.
"""
import math

import bpy
from mathutils import Matrix, Vector

from ..bl_utils import add_outline, lathe_data, mesh_object, sphere_data, tube_data, parent_to_bone
from . import material as mt

UMRISS = 0.008


# --------------------------------------------------------------------------- Bausteine
def _kombi(teile):
    """teile = [(verts, faces, matindex)] -> ein Mesh."""
    V, F, M = [], [], []
    for v, f, mi in teile:
        o = len(V)
        V += list(v)
        F += [tuple(i + o for i in fc) for fc in f]
        M += [mi] * len(f)
    return V, F, M


def _objekt(name, teile, mats, coll, umriss=UMRISS, kontur_ab=None, schatten=True):
    V, F, M = _kombi(teile)
    ob = mesh_object(name, V, F, coll, smooth=True, mats=mats)
    ob.data.polygons.foreach_set("material_index", M)
    if umriss:
        add_outline(ob, mt.tusche(), umriss)
    ob.visible_shadow = schatten
    return ob


def box(c, s, dreh=None):
    cx, cy, cz = c
    sx, sy, sz = s[0] / 2, s[1] / 2, s[2] / 2
    v = [(cx + a * sx, cy + b * sy, cz + d * sz) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    if dreh:
        m = dreh
        v = [tuple(Vector(c) + m @ (Vector(p) - Vector(c))) for p in v]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return v, f


def zyl(p0, p1, r, seiten=14):
    v, f, _ = tube_data([p0, p1], r, sides=seiten)
    return v, f


def kappe(p, r, n=10):
    return sphere_data(r, p, n, max(4, n // 2))


# --------------------------------------------------------------------------- Huete
HUETE = {
    # Profil von der Kronenmitte aussen herab bis Krempenrand, dann Unterseite zurueck. (Radius, Hoehe) in Kopfradien.
    "cowboy": dict(profil=[(0, 0.60), (0.16, 0.74), (0.36, 0.78), (0.52, 0.72), (0.60, 0.50), (0.66, 0.26), (0.70, 0.10), (0.92, 0.04),
                           (1.15, 0.05), (1.45, 0.07), (1.45, 0.035), (1.15, 0.0), (0.92, -0.03), (0.66, -0.02), (0, -0.02)],
                   band_z=(0.06, 0.18), band_r=0.70, tiefe=0.86, kurve=(0.34, 0.12)),
    "breit_flach": dict(profil=[(0, 0.52), (0.40, 0.53), (0.56, 0.49), (0.60, 0.34), (0.62, 0.10), (0.9, 0.05), (1.3, 0.04),
                                (1.62, 0.05), (1.62, 0.015), (1.3, 0.0), (0.9, 0.0), (0.62, -0.02), (0, -0.02)],
                        band_z=(0.07, 0.19), band_r=0.625, tiefe=0.86, kurve=(0.05, 0.0)),
    "melone": dict(profil=[(0, 0.55), (0.35, 0.52), (0.55, 0.38), (0.64, 0.15), (0.70, 0.04), (0.95, 0.0), (0.95, -0.02), (0.64, -0.02), (0, -0.02)],
                   band_z=(0.04, 0.12), band_r=0.68, tiefe=0.95),
}


def hut(fig, typ="cowboy", farbe="#F2E7C8", band="#6B4A2A", kippen=(0.0, 0.0), hoehe=0.72):
    """Hut auf dem Kopf der Figur. kippen = (Nicken, Seitenneigung) in Grad. hoehe = Krempenhoehe ueber Kopfmitte (R)."""
    R = fig.kopf_r
    cx, cy, cz = fig.kopf_mitte
    h = HUETE[typ]
    prof = [(r * R, z * R) for r, z in h["profil"]]
    v, f = lathe_data(prof, segments=44, scale_y=h["tiefe"])
    ku = h.get("kurve", (0.0, 0.0))
    nv = []
    for x, y, z in v:                      # Krempe: Seiten biegen hoch, vorn haengt sie leicht
        rr = math.hypot(x, y)
        t = max(0.0, (rr - 0.8 * R) / (0.8 * R))
        if rr > 1e-6 and t > 0:
            z += ku[0] * R * t * (abs(x) / rr) ** 2 - ku[1] * R * t * max(0.0, -y / rr)
        nv.append((x, y, z))
    v = nv
    base = Vector((cx, cy, cz + hoehe * R * fig.kopf_z))
    rot = Matrix.Rotation(math.radians(kippen[0]), 4, "X") @ Matrix.Rotation(math.radians(kippen[1]), 4, "Y")
    piv = Vector((cx, cy, cz))
    v = [tuple(piv + rot.to_3x3() @ (Vector(p) + base - piv)) for p in v]
    ob = _objekt(f"ACC_{fig.id}_hut", [(v, f, 0)], [mt.farbe(farbe)], fig.coll, umriss=0.011)
    bz0, bz1 = h["band_z"]
    # Band als dünner Ring um die Krone
    bprof = [(h["band_r"] * R * 1.0 + 0.004 * R, bz0 * R), (h["band_r"] * R * 1.0 + 0.004 * R, bz1 * R)]
    bv, bf = _ring_flaeche(bprof[0][0], bz0 * R, bz1 * R, h["tiefe"], 44)
    bv = [tuple(piv + rot.to_3x3() @ (Vector(p) + base - piv)) for p in bv]
    bob = _objekt(f"ACC_{fig.id}_hutband", [(bv, bf, 0)], [mt.farbe(band)], fig.coll, umriss=0.004)
    for o in (ob, bob):
        parent_to_bone(o, fig.rig, "head")
        o["studio_figur"] = fig.id
    fig.teile += [ob, bob]
    return {"objekte": [ob, bob], "wurzel": ob}


def _ring_flaeche(r, z0, z1, tiefe, n):
    """Zylindermantel (ohne Deckel) mit leichter Aufweitung nach unten (Hutkrone ist konisch)."""
    v, f = [], []
    for k, z in enumerate((z0, z1)):
        rr = r * (1.0 + 0.045 * (1 - k))
        for s in range(n):
            a = 2 * math.pi * s / n
            v.append((rr * math.cos(a), rr * tiefe * math.sin(a), z))
    for s in range(n):
        j = (s + 1) % n
        f.append((s, j, n + j, n + s))
    return v, f


# --------------------------------------------------------------------------- Revolver
def revolver(fig, groesse=1.0, griff="#2A1C16", metall="#4A5F86", messing="#D8A93A", name="revolver", griff_muster=None):
    """Revolver mit rundem Griff. Ursprung = Griffachse in Handmitte, Griff Achse = Z, Lauf zeigt nach +Y.
    groesse=1.0 -> riesiger Cartoon-Revolver (Lauf ca. 0.8 m). Griff-Radius siehe ['griff']['radius']."""
    s = groesse
    teile = []
    # 0 Metall, 1 Griff, 2 Messing, 3 Muster/Schmuck
    teile.append((*zyl((0, 0.10 * s, 0.085 * s), (0, 0.62 * s, 0.085 * s), 0.044 * s, 16), 0))          # Lauf
    teile.append((*zyl((0, 0.55 * s, 0.085 * s), (0, 0.64 * s, 0.085 * s), 0.064 * s, 16), 0))          # Muendungswulst
    teile.append((*zyl((0, 0.30 * s, 0.150 * s), (0, 0.62 * s, 0.150 * s), 0.016 * s, 8), 0))           # Visierschiene
    teile.append((*box((0, 0.045 * s, 0.085 * s), (0.090 * s, 0.30 * s, 0.100 * s)), 0))                # Rahmen
    teile.append((*zyl((0, 0.05 * s, 0.090 * s), (0, 0.26 * s, 0.090 * s), 0.082 * s, 18), 0))          # Trommel (gross)
    teile.append((*box((0, -0.04 * s, 0.170 * s), (0.034 * s, 0.08 * s, 0.060 * s)), 0))                # Hahn
    teile.append((*box((0, 0.63 * s, 0.150 * s), (0.020 * s, 0.03 * s, 0.04 * s)), 0))                  # Korn
    teile.append((*zyl((0, 0.05 * s, 0.090 * s), (0, 0.06 * s, 0.090 * s), 0.088 * s, 18), 2))          # Messingring
    for k in range(6):                                                                                  # Kammern vorn
        a = 2 * math.pi * k / 6
        teile.append((*zyl((0.045 * s * math.cos(a), 0.255 * s, 0.090 * s + 0.045 * s * math.sin(a)),
                           (0.045 * s * math.cos(a), 0.266 * s, 0.090 * s + 0.045 * s * math.sin(a)), 0.016 * s, 8), 2))
    gr = 0.032 * s
    teile.append((*zyl((0, 0, -0.14 * s), (0, 0, 0.045 * s), gr, 14), 1))                              # Griff (Achse Z)
    teile.append((*kappe((0, 0, -0.145 * s), gr * 1.1, 10), 2))                                         # Griffkappe
    teile.append((*box((0, 0.045 * s, 0.025 * s), (0.026 * s, 0.05 * s, 0.05 * s)), 0))                 # Abzugsbuegel-Ansatz
    bog = [(0, 0.04 * s + 0.045 * s * math.sin(math.pi * t), 0.035 * s - 0.065 * s * math.cos(math.pi * t) + 0.0 * s) for t in [i / 10 for i in range(11)]]
    bog = [(0, 0.10 * s - 0.07 * s * math.cos(math.pi * t), 0.02 * s - 0.07 * s * math.sin(math.pi * t)) for t in [i / 10 for i in range(11)]]
    teile.append((*tube_data(bog, 0.009 * s, 6)[:2], 0))
    if griff_muster:
        for k in range(5):
            teile.append((*box((0.0, -gr * 0.98, -0.12 * s + k * 0.03 * s), (0.05 * s, 0.006 * s, 0.014 * s)), 3))
    mats = [mt.farbe(metall), mt.farbe(griff), mt.farbe(messing), mt.farbe(griff_muster or "#FFFFFF")]
    ob = _objekt(f"ACC_{fig.id}_{name}", teile, mats, fig.coll, umriss=0.010 * s ** 0.5)
    fig.teile.append(ob)
    return {"objekte": [ob], "wurzel": ob, "griff": {"radius": gr, "mitte": (0, 0, 0), "achse": (0, 0, 1), "lauf": (0, 1, 0)}}


def muendungsfeuer_ort(gegenstand, groesse=1.0):
    """Position der Muendung im Gegenstandsraum (fuer effekte.muendungsfeuer)."""
    return Vector((0, 0.66 * groesse, 0.085 * groesse))


# --------------------------------------------------------------------------- Holster, Schnalle
def holster(fig, seite="R", revolver_griff="#F4EFE0", muster="#C8C2B0", gross=0.5):
    """Lederhalfter an der Huefte mit steckendem Revolver (Griff schaut oben heraus). Haengt am Rumpf."""
    R = fig.kopf_r
    x = (fig.rb * 0.92) * (1 if seite == "L" else -1)
    z_top = fig.z0 + fig.rumpf_h * 0.22
    y = -fig.rb * 0.55
    teile = []
    # Lederbeutel (Kapsel, schraeg), 0 Leder, 1 Naht
    prof = [(0, 0.0), (0.040, 0.01), (0.052, 0.06), (0.052, 0.16), (0.045, 0.20), (0, 0.205)]
    v, f = lathe_data([(r * gross * 1.2, z * gross * 1.2 - 0.20 * gross * 1.2) for r, z in prof], segments=14, scale_y=0.8)
    teile.append((v, f, 0))
    mats = [mt.farbe("#3A2A22"), mt.farbe("#C8A878")]
    ob = _objekt(f"ACC_{fig.id}_holster.{seite}", teile, mats, fig.coll, umriss=0.008)
    ob.location = (x, y, z_top)
    ob.rotation_euler = (0.0, math.radians(-8 if seite == "L" else 8), 0.0)
    parent_to_bone(ob, fig.rig, "torso")
    # Revolver-Griff im Halfter
    gv = _objekt(f"ACC_{fig.id}_holstergriff.{seite}",
                 [(*zyl((0, 0, -0.02), (0, 0.0, 0.11 * gross * 2), 0.030 * gross * 1.6, 10), 0),
                  (*box((0, 0.0, 0.11 * gross * 2 + 0.02), (0.036 * gross * 1.6, 0.05 * gross * 1.6, 0.04)), 1)],
                 [mt.farbe(revolver_griff), mt.farbe(muster)], fig.coll, umriss=0.008)
    gv.location = (x, y, z_top)
    gv.rotation_euler = ob.rotation_euler
    parent_to_bone(gv, fig.rig, "torso")
    fig.teile += [ob, gv]
    return {"objekte": [ob, gv], "wurzel": ob}


def strohhalm(fig, farbe="#E8C86A", laenge=0.18):
    """Strohhalm im Mundwinkel (schraeg nach vorn-unten, Ende ausgefranst)."""
    R = fig.kopf_r
    cx, cy, cz = fig.kopf_mitte
    mx, mz = -R * 0.05, cz + R * fig.mund_y * 0.80
    a = [(mx - R * 0.12, cy - R * 0.98, mz + R * 0.05), (mx - R * 0.22, cy - R * 1.12, mz - R * 0.02),
         (mx - R * 0.32, cy - R * 1.25, mz - R * 0.14)]
    v, f, _ = tube_data(a, 0.008, 6)
    ob = _objekt(f"ACC_{fig.id}_strohhalm", [(v, f, 0)], [mt.farbe(farbe)], fig.coll, umriss=0.004)
    parent_to_bone(ob, fig.rig, "face")
    fig.teile.append(ob)
    return {"objekte": [ob], "wurzel": ob}


def schnalle(fig, farbe="#C9CED6", z=None):
    """Runde Silber-Gurtschnalle auf dem Rumpf (Scheibe mit Ring und Kern)."""
    z = z if z is not None else fig.z0 + fig.rumpf_h * 0.14
    fl = fig.rumpf_flaeche()
    fl.scheibe(0, z - fig.rumpf_mitte_z, 0.050, 0.050, farbe, 6, n=20)
    fl.ring(0, z - fig.rumpf_mitte_z, 0.050, 0.050, 0.008, "tusche", 7)
    fl.ring(0, z - fig.rumpf_mitte_z, 0.030, 0.030, 0.005, "tusche", 7)
    fl.scheibe(0, z - fig.rumpf_mitte_z, 0.014, 0.014, "#E0B84A", 8, n=10)
    ob = fl.bauen(f"CL_{fig.id}_schnalle", fig.coll)
    parent_to_bone(ob, fig.rig, "torso")
    fig.teile.append(ob)
    return {"objekte": [ob], "wurzel": ob}


def bierkrug(fig, farbe="#D9A53A", schaum="#FFFFFF", name="krug"):
    """Bierkrug mit Henkel. Ursprung = Henkelachse (Griff Z), Krug links davon (-X)... Griff-Radius 0.014."""
    teile = []
    prof = [(0, -0.10), (0.058, -0.10), (0.066, 0.0), (0.066, 0.09), (0.0, 0.09)]
    v, f = lathe_data([(r, z) for r, z in prof], segments=18)
    v = [(x - 0.095, y, z) for x, y, z in v]
    teile.append((v, f, 0))
    sv, sf = lathe_data([(0, 0.15), (0.05, 0.14), (0.068, 0.10), (0.068, 0.085), (0, 0.085)], segments=18)
    teile.append(([(x - 0.095, y, z) for x, y, z in sv], sf, 1))
    hv, hf, _ = tube_data([(-0.03, 0, 0.065), (0.0, 0, 0.065), (0.0, 0, 0.02), (-0.03, 0, -0.04), (-0.03, 0, -0.07)], 0.014, 8)
    teile.append((hv, hf, 2))
    ob = _objekt(f"ACC_{fig.id}_{name}", teile, [mt.farbe(farbe), mt.farbe(schaum), mt.farbe("#7A5A3A")], fig.coll, umriss=0.007)
    fig.teile.append(ob)
    return {"objekte": [ob], "wurzel": ob, "griff": {"radius": 0.014, "mitte": (0, 0, 0.0), "achse": (0, 0, 1), "lauf": (-1, 0, 0)}}


def handy(fig, farbe="#1F2430", bildschirm="#7FD4FF"):
    """Handy (Platte). Griff: Kante, Radius 0.012, Achse X."""
    teile = [(*box((0, 0, 0), (0.10, 0.018, 0.19)), 0), (*box((0, -0.0095, 0.0), (0.088, 0.002, 0.17)), 1)]
    ob = _objekt(f"ACC_{fig.id}_handy", teile, [mt.farbe(farbe), mt.farbe(bildschirm, "glow", staerke=2.5)], fig.coll, umriss=0.005)
    fig.teile.append(ob)
    return {"objekte": [ob], "wurzel": ob, "griff": {"radius": 0.012, "mitte": (0, 0, 0), "achse": (1, 0, 0), "lauf": (0, 0, -1)}}
