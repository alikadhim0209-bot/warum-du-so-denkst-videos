"""Figur Version 4.3. Braucht bpy.

Baut die Figur genau wie 4.1/4.2 (figur41.build: Koerper, Kleidung, Kopf, Haare, Gesicht, Farben, Proportionen bleiben)
und ersetzt danach nur zwei Dinge:
- Arme und Beine: statt gleich dicker Schlaeuche leicht verjuengt (Arm: Schulter 112 % -> Handgelenk 80 % der bisherigen
  Dicke, Bein: Huefte 114 % -> Knoechel 82 %), Mittelwert fast wie bisher, damit der Hausstil bleibt. Knie und Ellbogen:
  die Uebergangszone der Haut zwischen Ober- und Unterknochen ist von +-10 % auf +-3,5 % der Laenge verkuerzt (so knickt
  das Glied am Gelenk sichtbar statt rund zu biegen) und das Gelenk ist um 9 % verdickt (wie ein Knie unter der Linie).
- Haende: alle Formen aus hand43 (4.1-Formen + winken, daumen, zeigefinger, greifen), in weiten Einstellungen groesser.
"""
import math

import bpy
from mathutils import Vector

from ..bl_utils import mesh_object
from ..v41 import figur41
from . import hand43

ARM = {"oben": 1.12, "unten": 0.80}
BEIN = {"oben": 1.14, "unten": 0.82}
KNICK = 0.035           # halbe Breite der Uebergangszone am Gelenk (Anteil der Gliedlaenge)
BEULE = 0.09            # Verdickung am Gelenk


def _schlauch(path, radien, sides=12):
    """Wie bl_utils.tube_data, aber mit eigenem Radius je Punkt."""
    pts = [Vector(p) for p in path]
    laengen = [0.0]
    for a, b in zip(pts[:-1], pts[1:]):
        laengen.append(laengen[-1] + (b - a).length)
    total = laengen[-1] or 1.0
    verts, params, ringe = [], [], []
    prev_n = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        n = prev_n - t * prev_n.dot(t) if prev_n is not None else t.orthogonal()
        n.normalize()
        prev_n = n
        b = t.cross(n)
        ring = []
        for s in range(sides):
            a = 2 * math.pi * s / sides
            ring.append(len(verts))
            verts.append(tuple(p + radien[i] * (math.cos(a) * n + math.sin(a) * b)))
            params.append(laengen[i] / total)
        ringe.append(ring)
    faces = []
    for a, b in zip(ringe[:-1], ringe[1:]):
        faces += [(a[s], a[(s + 1) % sides], b[(s + 1) % sides], b[s]) for s in range(sides)]
    for ring, p, flip in ((ringe[0], pts[0], True), (ringe[-1], pts[-1], False)):
        c = len(verts)
        verts.append(tuple(p))
        params.append(0.0 if flip else 1.0)
        for s in range(sides):
            f = (ring[s], ring[(s + 1) % sides], c)
            faces.append(f[::-1] if flip else f)
    return verts, faces, params


def glied43(name, pts, radius, rig, upper, lower, coll, ink, profil):
    """Verjuengtes Glied mit Knick am Gelenk (gleiche Bahn wie c2._limb, damit Ruhepose und Masse gleich bleiben)."""
    steps = 32
    ctrl = [2 * pts[1][k] - 0.5 * (pts[0][k] + pts[2][k]) for k in range(3)]
    path = [tuple((1 - t) ** 2 * pts[0][k] + 2 * (1 - t) * t * ctrl[k] + t ** 2 * pts[2][k] for k in range(3))
            for t in (i / steps for i in range(steps + 1))]
    l1 = math.dist(pts[0], pts[1])
    tj = l1 / (l1 + math.dist(pts[1], pts[2]))
    laengen = [0.0]
    for a, b in zip(path[:-1], path[1:]):
        laengen.append(laengen[-1] + math.dist(a, b))
    ts = [x / laengen[-1] for x in laengen]
    radien = [radius * (profil["oben"] + (profil["unten"] - profil["oben"]) * t) * (1.0 + BEULE * math.exp(-((t - tj) / 0.05) ** 2))
              for t in ts]
    verts, faces, params = _schlauch(path, radien)
    ob = mesh_object(name, verts, faces, coll, mats=[ink])
    g_up, g_lo = ob.vertex_groups.new(name=upper), ob.vertex_groups.new(name=lower)
    for i, t in enumerate(params):
        x = min(1.0, max(0.0, (t - (tj - KNICK)) / (2 * KNICK)))
        lo = x * x * (3 - 2 * x)
        g_up.add([i], 1.0 - lo, "REPLACE")
        g_lo.add([i], lo, "REPLACE")
    ob.parent = rig
    ob.modifiers.new("MOD_skelett", "ARMATURE").object = rig
    ob["v43_glied"] = True
    return ob


def build(spec, parent_collection=None, cam=None):
    fig = figur41.build(spec, parent_collection)
    rig, M, S, coll = fig["rig"], fig["masse"], fig["stil"], fig["collection"]
    cid = spec["id"]
    ink = None
    for s, side in ((1, "L"), (-1, "R")):
        sh, el, wr, hp, kn, an = [(s * M[k][0], M[k][1], M[k][2]) for k in
                                  ("schulter", "ellbogen", "handgelenk", "huefte", "knie", "knoechel")]
        for art, pts, r, up, lo, prof in (("arm", (sh, el, wr), S["arm_r"], "arm_upper", "arm_lower", ARM),
                                          ("bein", (hp, kn, an), S["bein_r"], "leg_upper", "leg_lower", BEIN)):
            alt = bpy.data.objects.get(f"GEO_{cid}_{art}.{side}")
            if alt is None:
                continue
            ink = alt.data.materials[0]
            bpy.data.objects.remove(alt, do_unlink=True)
            glied43(f"GEO_{cid}_{art}.{side}", pts, r, rig, f"{up}.{side}", f"{lo}.{side}", coll, ink, prof)
    hand43.haende43(cid, coll, rig, M, ink, fig["hand"], cam, seed=(sum(map(ord, cid)) % 100) / 37.0)
    for ob in coll.objects:
        ob["studio_figur"] = cid          # neue Glieder und Haende gehoeren zur Figur (Pruefungen suchen danach)
    fig["teile"] = [o for o in coll.objects]
    rig["v43"] = True
    return fig


def zur_kamera(cam):
    figur41.zur_kamera(cam)


def requisit_fuer(fig, art=None, coll=None, name=None):
    return figur41.requisit_fuer(fig, art, coll, name)
