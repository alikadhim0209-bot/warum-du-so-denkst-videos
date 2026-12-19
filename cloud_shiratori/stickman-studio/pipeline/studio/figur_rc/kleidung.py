"""figur_rc.kleidung - Kleidungsteile fuer den Rumpf (Muster als Flaechen, Baender als Ringe, Fransen) und Haare. Braucht bpy.

Jedes Teil ist ein Eintrag in figur['kleidung'] = [dict(typ=..., ...)]. Hoehen (v) zaehlen in Metern ab Rumpfmitte
(oben = +rumpf_h/2). Neue Teile: Funktion unten schreiben und in TEILE eintragen.
"""
import math

import bpy

from ..bl_utils import add_outline, lathe_data, mesh_object, parent_to_bone
from . import material as mt
from .flaeche import rumpf_radius


def _top(fig, ab=0.0):
    return fig.rumpf_h / 2 - ab


def _bot(fig, ab=0.0):
    return -fig.rumpf_h / 2 + ab


def _bau(fig, fl, name):
    ob = fl.bauen(f"CL_{fig.id}_{name}", fig.coll)
    parent_to_bone(ob, fig.rig, "torso")
    fig.teile.append(ob)
    return ob


def hemd_streifen(fig, farbe="#2FB5A6", breite=0.15, unten=0.05, kante=True, ringe=4):
    """Hemd, das zwischen offener Jacke sichtbar ist (Eddie: tuerkis)."""
    fl = fig.rumpf_flaeche()
    t, b = _top(fig, 0.0), _bot(fig, unten)
    w = breite / 2
    pts = [(-w, t), (w, t), (w * 0.82, b), (-w * 0.82, b)]
    fl.poly(pts, farbe, 1, ringe=ringe)
    if kante:
        fl.linie([(-w, t), (-w * 0.82, b)], 0.007, "tusche", 2)
        fl.linie([(w, t), (w * 0.82, b)], 0.007, "tusche", 2)
    _bau(fig, fl, "hemd")


def jackenkante(fig, farbe="#E8C98A", breite=0.15, unten=0.05):
    """Gelbe Zierstiche entlang der Jackenkanten."""
    fl = fig.rumpf_flaeche()
    t, b = _top(fig, 0.0), _bot(fig, unten)
    w = breite / 2 + 0.014
    for s in (-1, 1):
        fl.linie([(s * w, t), (s * w * 0.84, b)], 0.0045, farbe, 3, max_schritt=0.02)
    _bau(fig, fl, "jackenkante")


def nieten(fig, farbe="#F3D36B", reihe=0.07, breite=0.22, anzahl=9, laenge=0.040, rand="tusche"):
    """Reihe kurzer senkrechter Nieten/Fransen-Stiche quer ueber der Brust (Herausforderer-Hemd)."""
    fl = fig.rumpf_flaeche()
    t = _top(fig, reihe)
    for i in range(anzahl):
        u = -breite + 2 * breite * i / (anzahl - 1)
        fl.linie([(u, t), (u, t - laenge)], 0.012, rand, 2, enden=False)
        fl.linie([(u, t - 0.003), (u, t - laenge + 0.003)], 0.0065, farbe, 3, enden=False)
    _bau(fig, fl, "nieten")


def knoepfe(fig, farbe="#F3D36B", anzahl=3, ab=0.14, bis=0.30, x=0.0, r=0.017):
    fl = fig.rumpf_flaeche()
    for i in range(anzahl):
        v = _top(fig, ab) - (bis - ab) * i / max(anzahl - 1, 1)
        fl.scheibe(x, v, r, r, "tusche", 3, n=14)
        fl.scheibe(x, v, r * 0.72, r * 0.72, farbe, 4, n=14)
    _bau(fig, fl, "knoepfe")


def band(fig, farbe="#1A1512", von=0.02, hoehe=0.075, name="band", dicke=0.006, schnalle=None):
    """Ring um den Rumpf (Guertel, Patronengurt). von = Abstand vom Rumpfende unten (m)."""
    za, zb = fig.z0 + von, fig.z0 + von + hoehe
    pts = []
    for z in (za, (za + zb) / 2, zb):
        pts.append((rumpf_radius(z, fig.z0, fig.z1, fig.rb, fig.rt) + dicke, z))
    prof = pts + [(pts[2][0] - dicke * 1.5, zb), (pts[0][0] - dicke * 1.5, za), pts[0]]
    v, f = lathe_data(prof, segments=40, scale_y=fig.F["rumpf_tiefe"])
    ob = mesh_object(f"CL_{fig.id}_{name}", v, f, fig.coll, mats=[mt.farbe(farbe)])
    add_outline(ob, mt.tusche(), 0.006)
    parent_to_bone(ob, fig.rig, "torso")
    fig.teile.append(ob)
    return ob


def patronen(fig, band_farbe="#1A1512", patronen_farbe="#E2B13C", von=0.02, hoehe=0.075, anzahl=11, breite=0.16):
    band(fig, band_farbe, von, hoehe, "patronengurt")
    fl = fig.rumpf_flaeche()
    vm = fig.z0 + von + hoehe / 2 - fig.rumpf_mitte_z
    for i in range(anzahl):
        u = -breite + 2 * breite * i / (anzahl - 1)
        fl.linie([(u, vm - hoehe * 0.28), (u, vm + hoehe * 0.28)], 0.014, "tusche", 3, enden=False)
        fl.linie([(u, vm - hoehe * 0.25), (u, vm + hoehe * 0.15)], 0.008, patronen_farbe, 4, enden=False)
    _bau(fig, fl, "patronen")


def gurte(fig, farbe="#1A1512", x=0.095, breite=0.018):
    """Zwei schwarze Traeger von der Schulter zum Gurt."""
    fl = fig.rumpf_flaeche()
    for s in (-1, 1):
        fl.linie([(s * x, _top(fig, 0.0)), (s * (x + 0.02), _bot(fig, 0.06))], breite, farbe, 2, enden=False)
    _bau(fig, fl, "gurte")


def fransen(fig, farbe="#6B4A2E", v=None, breite=0.28, anzahl=14, laenge=0.085, rand=0.0105, dicke=0.0058):
    """Wildleder-Fransen: Reihe herabhaengender Streifen (Eddies Jacke)."""
    fl = fig.rumpf_flaeche()
    v0 = _bot(fig, 0.05) if v is None else v
    for i in range(anzahl):
        u = -breite + 2 * breite * i / (anzahl - 1)
        wob = 0.012 * math.sin(i * 1.9)
        fl.linie([(u, v0), (u + wob, v0 - laenge)], rand, "tusche", 2, enden=True)
    for i in range(anzahl):
        u = -breite + 2 * breite * i / (anzahl - 1)
        wob = 0.012 * math.sin(i * 1.9)
        fl.linie([(u, v0 + 0.004), (u + wob, v0 - laenge + 0.004)], dicke, farbe, 3, enden=True)
    _bau(fig, fl, "fransen")


def schulterfransen(fig, farbe="#6B4A2E", anzahl=7, laenge=0.07):
    fl = fig.rumpf_flaeche()
    for s in (-1, 1):
        for i in range(anzahl):
            u = s * (0.07 + i * 0.03)
            v0 = _top(fig, 0.05 + 0.02 * i)
            fl.linie([(u, v0), (u + s * 0.01, v0 - laenge)], 0.0105, "tusche", 2)
            fl.linie([(u, v0), (u + s * 0.01, v0 - laenge)], 0.0058, farbe, 3)
    _bau(fig, fl, "schulterfransen")


def taschen(fig, farbe="tusche"):
    fl = fig.rumpf_flaeche()
    for s in (-1, 1):
        fl.linie([(s * 0.10, _bot(fig, 0.14)), (s * 0.17, _bot(fig, 0.15))], 0.006, "tusche", 3)
    _bau(fig, fl, "taschen")


def weste(fig, farbe="#4E8A3A", breite=0.15, unten=0.04):
    hemd_streifen(fig, farbe, breite, unten)


def holster(fig, seite="R", **kw):
    from . import requisit
    requisit.holster(fig, seite, **kw)


def schnalle(fig, **kw):
    from . import requisit
    requisit.schnalle(fig, **kw)


def krawatte(fig, **kw):
    from . import kopf
    kopf.krawatte(fig, **kw)


def rock(fig, farbe="#C8312B", laenge=0.55, weite=0.30, saum="#E8C060"):
    """Langes Gewand/Robe ab Rumpfende (Koenige, Oma): Glockenform, Beine schauen darunter hervor."""
    za = fig.z0 + 0.10
    zb = fig.z0 - laenge
    prof = [(0.0, za), (fig.rb * 0.96, za), (fig.rb * 1.02, fig.z0), (weite * 0.7, fig.z0 - laenge * 0.5), (weite, zb), (weite * 0.97, zb - 0.0), (0.0, zb + 0.01)]
    v, f = lathe_data(prof, segments=36, scale_y=0.9)
    ob = mesh_object(f"CL_{fig.id}_rock", v, f, fig.coll, mats=[mt.farbe(farbe)])
    add_outline(ob, mt.tusche(), 0.012)
    parent_to_bone(ob, fig.rig, "torso")
    fig.teile.append(ob)
    pr = [(weite * 0.98, zb + 0.07), (weite * 1.0, zb + 0.07), (weite * 1.0, zb), (weite * 0.98, zb)]
    v2, f2 = lathe_data([(weite * 0.99, zb + 0.07), (weite * 1.005, zb + 0.07), (weite * 1.005, zb + 0.005), (weite * 0.99, zb + 0.005), (weite * 0.99, zb + 0.07)], 36, 0.9)
    ob2 = mesh_object(f"CL_{fig.id}_saum", v2, f2, fig.coll, mats=[mt.farbe(saum)])
    parent_to_bone(ob2, fig.rig, "torso")
    fig.teile.append(ob2)


def umhang(fig, farbe="#1D7F8A", laenge=0.9):
    """Umhang hinter dem Rumpf (Kegel nach hinten unten)."""
    za, zb = fig.z1 - 0.05, fig.z0 - laenge
    v, f = lathe_data([(0.0, za), (fig.rb * 1.05, za - 0.05), (fig.rb * 1.5, fig.z0), (fig.rb * 1.7, zb), (0.0, zb)], 28, 0.45, center=(0, fig.rb * 0.55))
    ob = mesh_object(f"CL_{fig.id}_umhang", v, f, fig.coll, mats=[mt.farbe(farbe)])
    add_outline(ob, mt.tusche(), 0.012)
    parent_to_bone(ob, fig.rig, "torso")
    fig.teile.append(ob)


def streifen_quer(fig, farbe="#F4F1EA", v=0.0, hoehe=0.05):
    band(fig, farbe, von=fig.rumpf_h / 2 + v - hoehe / 2, hoehe=hoehe, name="streifen")


TEILE = {k: v for k, v in globals().items() if callable(v) and not k.startswith("_") and k not in ("add_outline", "lathe_data", "mesh_object", "parent_to_bone", "rumpf_radius")}


def anwenden(fig, items):
    for it in items:
        it = dict(it)
        typ = it.pop("typ")
        TEILE[typ](fig, **it)


def haare(fig, h):
    from . import kopf
    return kopf.haare(fig, h)


def _haare_alt(fig, h):
    from ..bl_utils import sphere_data
    R = fig.kopf_r
    cx, cy, cz = fig.kopf_mitte
    v, f = sphere_data(R * 1.012, (cx, cy + 0.01, cz + R * 0.05), 36, 18, scale=(fig.kopf_x, 0.98, fig.kopf_z))
    # nur obere Kappe: Punkte unterhalb cz + h*R auf die Kopfflaeche projizieren, Rest beschneiden
    grenze = cz + R * h.get("hoehe", 0.30)
    keep = [i for i, p in enumerate(v) if p[2] >= grenze]
    idx = {o: n for n, o in enumerate(keep)}
    v2 = [v[i] for i in keep]
    f2 = [tuple(idx[i] for i in fc) for fc in f if all(i in idx for i in fc)]
    ob = mesh_object(f"HR_{fig.id}_haare", v2, f2, fig.coll, mats=[mt.farbe(h.get("farbe", "#4A3426"))])
    add_outline(ob, mt.tusche(), 0.011)
    parent_to_bone(ob, fig.rig, "head")
    fig.teile.append(ob)
