"""Figuren-Generator v2. Baut aus Beschreibung + Stilvariante eine Figur. Braucht bpy.

Neu gegenueber v1:
- Stilvariante (A/B/C) bestimmt Proportionen, Linienstaerke und Unruhe.
- Kontur mit wechselnder Staerke (wie mit der Hand gezogen), Kopf leicht breiter als hoch und nicht ganz rund.
- Flaechige, gemalte Farbe (mat2) statt Kugelschattierung.
- Kleidung als gezeichnete Details auf dem Rumpf: Hemd-Ausschnitt, Revers, Krawatte, Kragen, Schild, Abzeichen, Halstuch.
- Rumpfformen Bohne, Kittel (bis zum Knie), Gewand (bis zum Boden).
- Frisuren wellig, scheitel, dutt, lang; Huete zylinder, melone, schirmmuetze, schiebermuetze, cowboyhut, helm, kochmuetze.
- Gesichtszusaetze Brille und Schnurrbart, Requisiten Stock und Becher.
Skelett und Knochennamen wie in v1, dazu 'kopf_form' (traegt die Kopfform). Bewegungen aus v1 passen weiter.
"""
import hashlib
import json
import math

import bmesh
import bpy
from mathutils import Vector, noise

from ..bl_utils import ensure_collection, lathe_data, mesh_object, parent_to_bone, set_active, sphere_data, tube_data
from ..materials import flat as flat_mat
from . import face2, mat2
from .stil import ANKLE_Z, VARIANTEN, masse


def fingerprint(spec):
    return hashlib.sha256(json.dumps(spec, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:16]


# --------------------------------------------------------------------------- Hilfen
def kontur(ob, ink, dicke, wackel, seed=0.0, freq=7.0):
    """Konturhuelle mit wechselnder Staerke: Gewichte aus weichem Rauschen, fest je Figur."""
    vg = ob.vertex_groups.new(name="kontur")
    for v in ob.data.vertices:
        w = 1.0 - wackel * 0.55 * (0.5 + 0.5 * noise.noise(v.co * freq + Vector((seed, seed * 1.7, 0))))
        vg.add([v.index], max(0.2, w), "REPLACE")
    if ink.name not in [m.name for m in ob.data.materials if m]:
        ob.data.materials.append(ink)
    mod = ob.modifiers.new("MOD_kontur", "SOLIDIFY")
    mod.thickness, mod.offset, mod.use_flip_normals, mod.use_rim = dicke, 1.0, True, False
    mod.use_even_offset, mod.use_quality_normals = True, True
    mod.vertex_group, mod.thickness_vertex_group = "kontur", 0.0
    mod.material_offset = len(ob.data.materials) - 1
    return mod


def rumpf_profil(S, typ):
    z0, z1, rb, rt, p = S["z0"], S["z1"], S["rb"], S["rt"], S["power"]
    if typ == "gewand":      # Glocke bis zum Boden, unten flach
        z0, n = 0.025, 22
        prof = [(0.0, z0), (rb * 1.18, z0)]
        for i in range(1, n):
            t = i / n
            r = rb * 1.18 + (rt * 0.95 - rb * 1.18) * t ** 0.85
            prof.append((r * (1 - max(0, (t - 0.80) / 0.20) ** 2.2) ** 0.5 if t > 0.80 else r, z0 + (z1 - z0) * t))
        return prof + [(0.0, z1)]
    if typ == "kittel":      # laengere Bohne bis zum Knie
        z0, rb = z0 - 0.20, rb * 1.04
    n, prof = 26, [(0.0, z0)]
    for i in range(1, n):
        t = 0.5 - 0.5 * math.cos(math.pi * i / n)      # dichter an den Enden: runde statt spitze Pole
        prof.append(((rb + (rt - rb) * t) * (1 - abs(2 * t - 1) ** p) ** (1 / p), z0 + (z1 - z0) * t))
    return prof + [(0.0, z1)]


def radius_bei(prof, z):
    for (r0, a), (r1, b) in zip(prof[:-1], prof[1:]):
        if a <= z <= b and b > a:
            return r0 + (r1 - r0) * (z - a) / (b - a)
    return 0.0


class RumpfFlaeche(face2.Flaeche):
    """Gezeichnete Details auf der Vorderseite des Rumpfs. u = seitlich (m), v = Hoehe (m)."""

    def __init__(self, prof, tiefe, seed=1.0, unruhe=0.0015):
        super().__init__(seed, unruhe)
        self.prof, self.tiefe = prof, tiefe

    def _p(self, u, v, layer):
        r = max(radius_bei(self.prof, v), 1e-4)
        x = max(-0.97 * r, min(0.97 * r, u))
        return (x, -self.tiefe * math.sqrt(r * r - x * x) - 0.0035 - 0.0011 * layer, v)


def _limb(name, pts, radius, rig, upper, lower, coll, ink):
    steps = 28
    ctrl = [2 * pts[1][k] - 0.5 * (pts[0][k] + pts[2][k]) for k in range(3)]
    path = [tuple((1 - t) ** 2 * pts[0][k] + 2 * (1 - t) * t * ctrl[k] + t ** 2 * pts[2][k] for k in range(3))
            for t in (i / steps for i in range(steps + 1))]
    verts, faces, params = tube_data(path, radius, sides=10)
    ob = mesh_object(name, verts, faces, coll, mats=[ink])
    l1 = math.dist(pts[0], pts[1])
    tj = l1 / (l1 + math.dist(pts[1], pts[2]))
    g_up, g_lo = ob.vertex_groups.new(name=upper), ob.vertex_groups.new(name=lower)
    for i, t in enumerate(params):
        x = min(1.0, max(0.0, (t - (tj - 0.1)) / 0.2))
        lo = x * x * (3 - 2 * x)
        g_up.add([i], 1.0 - lo, "REPLACE")
        g_lo.add([i], lo, "REPLACE")
    ob.parent = rig
    ob.modifiers.new("MOD_skelett", "ARMATURE").object = rig
    return ob


def _rig(cid, coll, S, M):
    arm = bpy.data.armatures.new(f"RIG_{cid}")
    rig = bpy.data.objects.new(f"RIG_{cid}", arm)
    coll.objects.link(rig)
    set_active(rig)
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.edit_bones

    def bone(name, head, tail, parent=None, connect=False, deform=False, seg=1):
        b = eb.new(name)
        b.head, b.tail, b.use_deform, b.bbone_segments = head, tail, deform, seg
        if parent:
            b.parent, b.use_connect = eb[parent], connect

    C, hz, z1 = M["C"], S["hueft_z"], S["z1"]
    bone("root", (0, 0, 0), (0, 0, 0.2))
    bone("hips", (0, 0, hz), (0, 0, hz + 0.1), "root")
    bone("torso", (0, 0, hz + 0.04), (0, 0, z1 - 0.04), "hips")
    bone("head", (0, 0, z1 - 0.03), (0, 0, z1 + 0.17), "torso")
    bone("kopf_form", C, (C[0], C[1], C[2] + 0.1), "head")
    bone("face", C, (C[0], C[1], C[2] + 0.1), "kopf_form")
    for s, side in ((1, "L"), (-1, "R")):
        sh, el, wr, hp, kn, an = [(s * M[k][0], M[k][1], M[k][2]) for k in
                                  ("schulter", "ellbogen", "handgelenk", "huefte", "knie", "knoechel")]
        bone(f"arm_upper.{side}", sh, el, "torso", deform=True, seg=8)
        bone(f"arm_lower.{side}", el, wr, f"arm_upper.{side}", True, True, 8)
        bone(f"hand.{side}", wr, (wr[0], wr[1], wr[2] - 0.05), f"arm_lower.{side}", True)
        bone(f"leg_upper.{side}", hp, kn, "hips", deform=True, seg=8)
        bone(f"leg_lower.{side}", kn, an, f"leg_upper.{side}", True, True, 8)
        bone(f"ik_hand.{side}", wr, (wr[0], wr[1], wr[2] + 0.08), "torso")
        bone(f"ik_foot.{side}", an, (an[0], an[1], an[2] + 0.08), "root")
        bone(f"foot.{side}", an, (an[0], an[1], an[2] + 0.06), f"ik_foot.{side}")
    bpy.ops.object.mode_set(mode="OBJECT")
    for side in ("L", "R"):
        for lower, target in ((f"arm_lower.{side}", f"ik_hand.{side}"), (f"leg_lower.{side}", f"ik_foot.{side}")):
            c = rig.pose.bones[lower].constraints.new("IK")
            c.target, c.subtarget, c.chain_count = rig, target, 2
    for pb in rig.pose.bones:
        pb.rotation_mode = "XYZ"
    # Kopfform: etwas breiter als hoch. Liegt auf einem eigenen Knochen, den keine Bewegung anfasst.
    rig.pose.bones["kopf_form"].scale = (S["kopf_sx"], S["kopf_sz"], 1.0)
    return rig


# --------------------------------------------------------------------------- Haare und Huete
def _kappe(name, coll, C, r, normal, hoehe, welle, mat, zacken=5):
    """Haarkappe: Kugel an schraeger Ebene abgeschnitten, Haarlinie in Wellen gezogen, unten geschlossen."""
    verts, faces = sphere_data(r, C, 48, 28)
    ob = mesh_object(name, verts, faces, coll, mats=[mat])
    n = Vector(normal).normalized()
    c = Vector(C)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=c + n * hoehe,
                           plane_no=n, clear_inner=True)
    a = n.orthogonal().normalized()
    b = n.cross(a)
    rand = [e for e in bm.edges if e.is_boundary]
    for v in {v for e in rand for v in e.verts}:
        d = v.co - c
        phi = math.atan2(d.dot(b), d.dot(a))
        vorn = max(0.0, -d.normalized().y)           # Wellen nur vorn ueber der Stirn
        tief = welle * vorn * (0.5 + 0.5 * math.cos(zacken * phi))
        v.co = c + (d - n * tief).normalized() * r
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(ob.data)
    bm.free()
    for p in ob.data.polygons:
        p.use_smooth = len(p.vertices) <= 4
    return ob


def _straehne(C, r, p0, p1, hoehe):
    """Gezeichnete Haarstraehne: duenner Schlauch als Bogen auf der Kappe."""
    c, a, b = Vector(C), Vector(p0).normalized(), Vector(p1).normalized()
    pts = []
    for i in range(13):
        t = i / 12
        d = (a * (1 - t) + b * t).normalized()
        pts.append(tuple(c + d * (r + hoehe)))
    return tube_data(pts, 0.0038, sides=6)[:2]


def haare(cid, coll, rig, S, M, spec, ink, mats):
    C, R, typ = M["C"], S["R"], spec["typ"]
    r = R + 0.017
    mat = mats("haar", spec["farbe"])
    teile, linien = [], []
    if typ == "wellig":
        teile.append(_kappe(f"HR_{cid}_haare", coll, C, r, (0, 0.42, 1), 0.16 * R, 0.30 * R, mat, 5))
        linien = [((-0.5, -0.5, 0.75), (-0.2, 0.3, 0.95)), ((0.1, -0.6, 0.78), (0.3, 0.2, 0.95)), ((0.55, -0.4, 0.75), (0.7, 0.3, 0.7))]
    elif typ == "scheitel":
        teile.append(_kappe(f"HR_{cid}_haare", coll, C, r, (-0.22, 0.40, 1), 0.22 * R, 0.14 * R, mat, 3))
        linien = [((0.35, -0.55, 0.78), (0.25, 0.35, 0.92)), ((0.05, -0.62, 0.80), (-0.15, 0.30, 0.95)),
                  ((-0.30, -0.55, 0.80), (-0.55, 0.20, 0.82)), ((-0.60, -0.40, 0.72), (-0.85, 0.10, 0.55))]
    elif typ == "dutt":
        teile.append(_kappe(f"HR_{cid}_haare", coll, C, r, (0, 0.50, 1), 0.24 * R, 0.05 * R, mat, 2))
        v, f = sphere_data(0.42 * R, (C[0], C[1] + 0.30 * R, C[2] + 1.02 * R), 24, 14)
        teile.append(mesh_object(f"HR_{cid}_dutt", v, f, coll, mats=[mat]))
        v, f, _ = tube_data([(C[0] - 0.62 * R, C[1] + 0.30 * R, C[2] + 1.10 * R), (C[0] + 0.62 * R, C[1] + 0.30 * R, C[2] + 0.98 * R)],
                            0.008, sides=8)
        nadel = mesh_object(f"HR_{cid}_nadel", v, f, coll, mats=[mats("stoff", "#F2C230")])
        parent_to_bone(nadel, rig, "kopf_form")
        linien = [((-0.4, -0.5, 0.80), (-0.1, 0.2, 1.0)), ((0.4, -0.5, 0.80), (0.1, 0.2, 1.0))]
    elif typ == "lang":
        teile.append(_kappe(f"HR_{cid}_haare", coll, C, r, (0, 0.34, 1), 0.14 * R, 0.20 * R, mat, 4))
        v, f = sphere_data(1.0, (C[0], C[1] + 0.42 * R, C[2] - 0.55 * R), 28, 16, scale=(1.04 * R, 0.62 * R, 1.25 * R))
        teile.append(mesh_object(f"HR_{cid}_haare_lang", v, f, coll, mats=[mat]))
        linien = [((-0.45, -0.5, 0.78), (-0.75, 0.2, 0.5)), ((0.45, -0.5, 0.78), (0.75, 0.2, 0.5)), ((0.0, -0.6, 0.82), (0.0, 0.4, 0.95))]
    for i, ob in enumerate(teile):
        kontur(ob, ink, S["kontur"], S["wackel"], seed=3.1 + i)
        parent_to_bone(ob, rig, "kopf_form")
    for i, (p0, p1) in enumerate(linien):
        v, f = _straehne(C, r, p0, p1, 0.004)
        ln = mesh_object(f"HR_{cid}_straehne_{i + 1}", v, f, coll, mats=[ink])
        ln.visible_shadow = False
        ln["studio_kein_schatten"] = True
        parent_to_bone(ln, rig, "kopf_form")
        teile.append(ln)
    return teile


def hut(cid, coll, rig, S, M, spec, ink, mats):
    C, R, typ = M["C"], S["R"], spec["typ"]
    k = R / 0.255
    mat = mats("stoff", spec.get("farbe", "#2B2B36"))
    band = mats("stoff", spec["band"]) if spec.get("band") else None
    b = C[2] + R * 0.62          # Hoehe, auf der der Hut sitzt
    teile = []

    def dreh(name, prof, m=mat, scale_y=1.0, center=(0, 0), rot=None):
        v, f = lathe_data(prof, 40, scale_y=scale_y, center=(C[0] + center[0], C[1] + center[1]))
        ob = mesh_object(name, v, f, coll, mats=[m])
        if rot:
            piv = Vector((C[0], C[1], b))
            for vert in ob.data.vertices:
                vert.co = piv + rot @ (vert.co - piv)
        teile.append(ob)
        return ob

    def bogen(rr, hh, z, a0=10, a1=90, st=10):
        return [(rr * math.cos(math.radians(a)), z + hh * math.sin(math.radians(a))) for a in range(a0, a1, st)]

    if typ == "zylinder":
        dreh(f"HR_{cid}_hut", [(0, b - 0.012), (0.31 * k, b - 0.012), (0.31 * k, b + 0.012), (0.19 * k, b + 0.014),
                               (0.178 * k, b + 0.27 * k), (0.192 * k, b + 0.30 * k), (0, b + 0.30 * k)])
        if band:
            dreh(f"HR_{cid}_hutband", [(0, b + 0.016), (0.196 * k, b + 0.016), (0.193 * k, b + 0.062 * k), (0, b + 0.062 * k)], band)
    elif typ == "melone":
        dreh(f"HR_{cid}_hut", [(0, b - 0.012), (0.29 * k, b - 0.014), (0.295 * k, b + 0.006), (0.205 * k, b + 0.014)]
             + bogen(0.205 * k, 0.19 * k, b + 0.014, 12, 90, 12) + [(0, b + 0.204 * k)])
    elif typ == "kochmuetze":
        dreh(f"HR_{cid}_hut", [(0, b - 0.03), (0.215 * k, b - 0.03), (0.215 * k, b + 0.10 * k), (0.25 * k, b + 0.13 * k)]
             + bogen(0.275 * k, 0.17 * k, b + 0.16 * k, 0, 90, 10) + [(0, b + 0.33 * k)])
    elif typ == "helm":
        hb = C[2] + R * 0.40
        dreh(f"HR_{cid}_hut", [(0, hb), (R + 0.055, hb), (R + 0.06, hb + 0.03), (R + 0.022, hb + 0.035)]
             + bogen(R + 0.022, R * 0.62 + 0.022, hb + 0.035, 8, 90, 8) + [(0, C[2] + R + 0.022)])
        v, f = sphere_data(0.05 * k, (C[0], C[1], C[2] + R + 0.055), 14, 10)
        teile.append(mesh_object(f"HR_{cid}_helmbusch", v, f, coll, mats=[mats("stoff", spec.get("band", "#D8362B"))]))
    elif typ == "cowboyhut":
        rot = None
        dreh(f"HR_{cid}_hut", [(0, b - 0.02), (0.30 * k, b - 0.02), (0.44 * k, b + 0.03 * k), (0.455 * k, b + 0.055 * k),
                               (0.44 * k, b + 0.045 * k), (0.30 * k, b + 0.0), (0.185 * k, b + 0.012), (0.165 * k, b + 0.20 * k),
                               (0.175 * k, b + 0.235 * k), (0.10 * k, b + 0.215 * k), (0, b + 0.19 * k)], scale_y=0.86)
        if band:
            dreh(f"HR_{cid}_hutband", [(0, b + 0.014), (0.192 * k, b + 0.014), (0.186 * k, b + 0.055 * k), (0, b + 0.055 * k)], band,
                 scale_y=0.86)
    elif typ in ("schirmmuetze", "schiebermuetze"):
        if typ == "schirmmuetze":
            dreh(f"HR_{cid}_hut", [(0, b - 0.02), (0.235 * k, b - 0.02), (0.24 * k, b + 0.055 * k), (0.285 * k, b + 0.12 * k),
                                   (0.27 * k, b + 0.155 * k), (0, b + 0.175 * k)])
            if band:
                dreh(f"HR_{cid}_hutband", [(0, b - 0.012), (0.243 * k, b - 0.012), (0.246 * k, b + 0.045 * k), (0, b + 0.045 * k)], band)
            v, f = sphere_data(0.024 * k, (C[0], C[1] - 0.262 * k, b + 0.095 * k), 12, 8, scale=(1, 0.4, 1))
            teile.append(mesh_object(f"HR_{cid}_abzeichen", v, f, coll, mats=[mats("stoff", "#F2C230")]))
        else:
            dreh(f"HR_{cid}_hut", [(0, b - 0.02), (0.25 * k, b - 0.02), (0.30 * k, b + 0.03 * k), (0.295 * k, b + 0.075 * k),
                                   (0.20 * k, b + 0.115 * k), (0, b + 0.125 * k)], scale_y=1.08, center=(0, -0.02 * k))
        v, f = sphere_data(1.0, (C[0], C[1] - 0.27 * k, b - 0.012), 20, 10, scale=(0.20 * k, 0.13 * k, 0.014))
        teile.append(mesh_object(f"HR_{cid}_schirm", v, f, coll, mats=[band or mat]))
    for i, ob in enumerate(teile):
        kontur(ob, ink, S["kontur"] * (0.55 if "band" in ob.name or "abzeichen" in ob.name else 1.0), S["wackel"], seed=5.3 + i)
        parent_to_bone(ob, rig, "kopf_form")
    return teile


# --------------------------------------------------------------------------- Kleidung
def kleidung(cid, coll, rig, S, prof, r, mats, ink, seed):
    z1 = S["z1"]
    d = RumpfFlaeche(prof, S["tiefe"], seed, 0.0008 + 0.0014 * S["wackel"])
    lw = S["linie"] * 0.62
    m = {"tusche": ink}
    hals = z1 - 0.050
    if r.get("hemd"):                      # sichtbares Hemd im Ausschnitt, dazu Revers-Linien
        m["hemd"] = mats("stoff", r["hemd"])
        w, tief = 0.50 * S["rt"], 0.26
        d.poly([(-w, hals), (w, hals), (0, hals - tief)], "hemd", 0, rings=5)
        d.stroke([(-w, hals), (0, hals - tief)], lw, "tusche", 1, taper=False)
        d.stroke([(w, hals), (0, hals - tief)], lw, "tusche", 1, taper=False)
        d.stroke([(0, hals - tief), (0, S["z0"] + 0.10)], lw * 0.8, "tusche", 1)
    if r.get("krawatte"):
        m["krawatte"] = mats("stoff", r["krawatte"])
        y = hals - 0.012
        knoten = [(-0.020, y), (0.020, y), (0.013, y - 0.034), (-0.013, y - 0.034)]
        blatt = [(-0.012, y - 0.034), (0.012, y - 0.034), (0.026, y - 0.185), (0, y - 0.225), (-0.026, y - 0.185)]
        for form in (blatt, knoten):
            d.poly(form, "krawatte", 2, rings=4)
            d.stroke(form, lw * 0.7, "tusche", 3, closed=True)
    if r.get("kragen"):
        m["kragen"] = mats("stoff", r["kragen"])
        for s in (-1, 1):
            form = [(s * 0.008, hals + 0.004), (s * 0.085, hals + 0.012), (s * 0.060, hals - 0.052)]
            d.poly(form, "kragen", 4, rings=3)
            d.stroke(form, lw * 0.7, "tusche", 5, closed=True)
    if r.get("halstuch"):
        m["halstuch"] = mats("stoff", r["halstuch"])
        form = [(-0.085, hals + 0.006), (0.085, hals + 0.006), (0.012, hals - 0.105)]
        d.poly(form, "halstuch", 4, rings=4)
        d.stroke(form, lw * 0.7, "tusche", 5, closed=True)
    x_knopf = 0.0 if not r.get("hemd") else 0.0
    start = hals - (0.30 if r.get("hemd") else 0.075 if not (r.get("krawatte") or r.get("halstuch")) else 0.27)
    for i in range(int(r.get("knoepfe") or 0)):
        d.disc(x_knopf, start - i * 0.072, 0.0115, 0.0115, "tusche", 2, n=12, rings=1)
    if r.get("schild"):
        m["schild"] = mats("stoff", "#FFFFFF")
        x, y = 0.058, hals - 0.135
        form = [(x - 0.040, y + 0.020), (x + 0.040, y + 0.024), (x + 0.042, y - 0.018), (x - 0.038, y - 0.022)]
        d.poly(form, "schild", 2, rings=3)
        d.stroke(form, lw * 0.6, "tusche", 3, closed=True)
        d.stroke([(x - 0.026, y + 0.005), (x + 0.028, y + 0.008)], lw * 0.45, "tusche", 3, taper=False)
        d.stroke([(x - 0.026, y - 0.008), (x + 0.012, y - 0.006)], lw * 0.45, "tusche", 3, taper=False)
    if r.get("abzeichen"):
        m["abzeichen"] = mats("stoff", r["abzeichen"])
        x, y = -0.062, hals - 0.125
        d.disc(x, y, 0.023, 0.023, "abzeichen", 2, n=16)
        d.stroke(face2.ell(x, y, 0.023, 0.023, 18), lw * 0.6, "tusche", 3, closed=True)
    if r.get("tasche"):
        x, y = 0.060, hals - 0.20
        d.stroke([(x - 0.036, y), (x + 0.036, y), (x + 0.032, y - 0.05), (x - 0.032, y - 0.05)], lw * 0.6, "tusche", 2, closed=True)
    teile = []
    if d.verts:
        ob = d.build(f"GEO_{cid}_kleidung", coll, m)
        parent_to_bone(ob, rig, "torso")
        teile.append(ob)
    if r.get("guertel"):
        z = S["z0"] + 0.24 * (z1 - S["z0"])
        rr = radius_bei(prof, z) + 0.006
        v, f = lathe_data([(0.0, z - 0.026), (rr, z - 0.026), (rr + 0.004, z), (rr, z + 0.026), (0.0, z + 0.026)], 36,
                          scale_y=S["tiefe"])
        g = mesh_object(f"GEO_{cid}_guertel", v, f, coll, mats=[mats("stoff", r["guertel"])])
        kontur(g, ink, S["kontur"] * 0.5, S["wackel"], seed=8.0)
        parent_to_bone(g, rig, "torso")
        v, f = sphere_data(1.0, (0, -rr * S["tiefe"] - 0.006, z), 12, 8, scale=(0.030, 0.008, 0.024))
        sch = mesh_object(f"GEO_{cid}_schnalle", v, f, coll, mats=[mats("stoff", "#F2C230")])
        kontur(sch, ink, S["kontur"] * 0.4, 0.0)
        parent_to_bone(sch, rig, "torso")
        teile += [g, sch]
    return teile


# --------------------------------------------------------------------------- Figur
def build(spec, parent_collection=None):
    S = VARIANTEN[spec["variante"]]
    M = masse(S)
    cid = spec["id"]
    seed = (int(fingerprint({"id": cid}), 16) % 1000) / 37.0
    coll = ensure_collection(f"CH_{cid}", parent_collection)
    cache = {}

    def mats(art, farbe):
        key = f"{art}2_{farbe.lstrip('#').lower()}" + ("" if art != "haut" else f"_{spec['variante'].lower()}")
        if key not in cache:
            cache[key] = bpy.data.materials.get(f"MAT_{key}") or mat2.flach(f"MAT_{key}", farbe, haut=(art == "haut"),
                                                                        verlauf=S["verlauf"])
        return cache[key]

    ink_key = f"MAT_tusche2_{S['tusche'].lstrip('#').lower()}"
    ink = bpy.data.materials.get(ink_key) or mat2.tusche(ink_key, S["tusche"])
    skin = mats("haut", spec.get("haut", "#FFFFFF"))
    r = spec["rumpf"]
    typ = r.get("typ", "bohne")
    rig = _rig(cid, coll, S, M)
    teile = []

    prof = rumpf_profil(S, typ)
    v, f = lathe_data(prof, 40, scale_y=S["tiefe"])
    torso = mesh_object(f"GEO_{cid}_rumpf", v, f, coll, mats=[mats("stoff", r["farbe"])])
    kontur(torso, ink, S["kontur"], S["wackel"], seed)
    parent_to_bone(torso, rig, "torso")
    teile.append(torso)
    teile += kleidung(cid, coll, rig, S, prof, r, mats, ink, seed)

    # Kopf: Kugel mit ganz leichter Unrundung
    v, f = sphere_data(S["R"], M["C"], 48, 28)
    c = Vector(M["C"])
    v = [tuple(c + (Vector(p) - c) * (1 + 0.006 * S["wackel"] * noise.noise((Vector(p) - c) * 5.0 + Vector((seed, 0, 0))))) for p in v]
    head = mesh_object(f"GEO_{cid}_kopf", v, f, coll, mats=[skin])
    kontur(head, ink, S["kontur"], S["wackel"], seed + 1.0)
    parent_to_bone(head, rig, "kopf_form")
    teile.append(head)

    for s, side in ((1, "L"), (-1, "R")):
        sh, el, wr, hp, kn, an = [(s * M[k][0], M[k][1], M[k][2]) for k in
                                  ("schulter", "ellbogen", "handgelenk", "huefte", "knie", "knoechel")]
        teile.append(_limb(f"GEO_{cid}_arm.{side}", (sh, el, wr), S["arm_r"], rig, f"arm_upper.{side}", f"arm_lower.{side}", coll, ink))
        if typ != "gewand":
            teile.append(_limb(f"GEO_{cid}_bein.{side}", (hp, kn, an), S["bein_r"], rig, f"leg_upper.{side}", f"leg_lower.{side}", coll, ink))
        v, f = sphere_data(S["hand_r"], wr, 16, 10)
        hand = mesh_object(f"GEO_{cid}_hand.{side}", v, f, coll, mats=[ink])
        parent_to_bone(hand, rig, f"hand.{side}")
        fy = -0.030 if typ != "gewand" else -(S["rb"] * 1.18 * S["tiefe"] - 0.02)
        v, f = sphere_data(1.0, (an[0], an[1] + fy, 0.024), 16, 10, scale=(S["hand_r"] * 1.15, S["hand_r"] * 2.0, 0.024))
        foot = mesh_object(f"GEO_{cid}_fuss.{side}", v, f, coll, mats=[ink])
        parent_to_bone(foot, rig, f"foot.{side}")
        teile += [hand, foot]

    if spec.get("haare"):
        teile += haare(cid, coll, rig, S, M, spec["haare"], ink, mats)
    if spec.get("hut"):
        teile += hut(cid, coll, rig, S, M, spec["hut"], ink, mats)

    gm = {"tusche": ink, "haut": skin, "zahn": mats("stoff", "#FFFFFF"),
          "haar": mats("haar", (spec.get("gesicht") or {}).get("bartfarbe") or (spec.get("haare") or {}).get("farbe", "#3A2A22")),
          "mund_innen": bpy.data.materials.get("MAT_mund_innen2") or flat_mat("MAT_mund_innen2", "#7A1F2B"),
          "zunge": bpy.data.materials.get("MAT_zunge2") or flat_mat("MAT_zunge2", "#E8707F"),
          "tropfen": bpy.data.materials.get("MAT_tropfen2") or flat_mat("MAT_tropfen2", "#8FD0F5"),
          "wange": bpy.data.materials.get("MAT_wange2") or flat_mat("MAT_wange2", "#F7B7C0")}
    gesicht = {k: v for k, v in (spec.get("gesicht") or {}).items() if k in ("brille", "schnurrbart")}
    teile += face2.build_face(cid, rig, coll, S, M["C"], gm, gesicht, seed)
    face2.set_face(rig, stimmung=spec.get("start_gesicht", "neutral"))

    wr = M["handgelenk"]
    if spec.get("requisit") == "stock":
        v, f, _ = tube_data([(-wr[0] - 0.01, wr[1] - 0.03, wr[2] + 0.06), (-wr[0] - 0.03, wr[1] - 0.10, 0.01)], 0.011, sides=10)
        st = mesh_object(f"ACC_{cid}_stock", v, f, coll, mats=[mats("stoff", "#8A5A2B")])
        kontur(st, ink, S["kontur"] * 0.45, 0.2)
        parent_to_bone(st, rig, "hand.R")
        teile.append(st)
    elif spec.get("requisit") == "becher":
        z = wr[2] - 0.01
        v, f = lathe_data([(0, z - 0.05), (0.030, z - 0.05), (0.038, z + 0.05), (0, z + 0.05)], 20, center=(wr[0] + 0.01, wr[1] - 0.045))
        be = mesh_object(f"ACC_{cid}_becher", v, f, coll, mats=[mats("stoff", "#FFFFFF")])
        kontur(be, ink, S["kontur"] * 0.45, 0.2)
        parent_to_bone(be, rig, "hand.L")
        teile.append(be)

    xs = [p[0] for p in prof]
    soll = {"hoehe": M["hoehe"], "kopf_durchmesser": 2 * S["R"], "rumpf_hoehe": prof[-1][1] - prof[0][1],
            "rumpf_breite": 2 * max(xs), "kopf_anteil": 2 * S["R"] / M["hoehe"]}
    rig["studio_figur"], rig["studio_spec"] = cid, json.dumps(spec, sort_keys=True, ensure_ascii=False)
    rig["studio_pruefwert"], rig["studio_soll"] = fingerprint(spec), json.dumps(soll)
    rig["v2_variante"] = spec["variante"]
    rig["v2_masse"] = json.dumps({**M, "arm": S["arm"], "rb": S["rb"], "hueft_z": S["hueft_z"], "tiefe": S["tiefe"]})
    coll["studio_figur"] = cid
    for ob in teile:
        ob["studio_figur"] = cid
    return {"collection": coll, "rig": rig, "teile": teile, "spec": spec, "stil": S, "masse": M}
