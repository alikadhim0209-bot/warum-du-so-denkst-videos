"""Figuren-Generator: baut aus einer kleinen Beschreibung (dict/JSON) eine komplette, geriggte Figur. Braucht bpy.

Bauweise (Entscheidung siehe docs/03_blender_architektur.md):
- Kopf = Kugel, Rumpf = Bohne, Arme/Beine = duenne Schlaeuche in Tuschefarbe, Haende = Kugeln.
  Alles echte 3D-Koerper, die durch flaechige Toon-Farbe und Konturhuelle wie gezeichnet aussehen
  und aus JEDEM Kamerawinkel stimmen.
- Gesicht = austauschbare 2D-Formen auf der Kopfkugel (studio.face).
- Ein Skelett fuer alle Figuren (gleiche Knochennamen) -> Bewegungen sind zwischen Figuren austauschbar.

Die Figur blickt in Richtung -Y, steht auf z = 0, Masse in Metern.
"""
import hashlib
import json
import math

import bmesh
import bpy
from mathutils import Vector

from . import face as facelib
from . import materials as matlib
from .bl_utils import (add_outline, ensure_collection, lathe_data, mesh_object, parent_to_bone, ring_data,
                       set_active, sphere_data, tube_data)
from .config import CFG

F = CFG["figur"]
R_HEAD = F["kopf_radius_m"]
HEAD_C = (0.0, 0.0, 1.345)           # Kopfmitte
TORSO_Z0, TORSO_Z1 = 0.56, 1.14      # Rumpf unten / oben
TORSO_RB, TORSO_RT, TORSO_DEPTH = 0.185, 0.150, 0.82
HIP_Z, HIP_X = 0.62, 0.085
SHOULDER = (0.135, 0.0, 1.02)      # liegt IM Rumpf, damit der Arm nie neben dem Koerper ansetzt
ELBOW = (0.270, 0.035, 0.83)
WRIST = (0.325, -0.02, 0.62)
KNEE = (0.09, -0.03, 0.33)
ANKLE = (0.09, 0.0, 0.04)

DEFAULT_SPEC = {
    "id": "basis",
    "name": "Basisfigur",
    "haut": "#FFFFFF",
    "rumpf": {"farbe": "#F2C230", "knoepfe": 2, "guertel": None},
    "haare": {"typ": "kappe", "farbe": "#8A5A2B"},
    "hut": None,
    "start_gesicht": ["punkt", "neutral", "laecheln"],
}

def _torso_profile(z0, z1, rb, rt, n=18, power=2.7):
    prof = [(0.0, z0)]
    for i in range(1, n):
        t = i / n
        rr = rb + (rt - rb) * t
        prof.append((rr * (1 - abs(2 * t - 1) ** power) ** (1 / power), z0 + (z1 - z0) * t))
    prof.append((0.0, z1))
    return prof


# Unveraenderliche Soll-Masse, gegen die die Qualitaetssicherung prueft
SOLL = {"hoehe": F["hoehe_m"], "kopf_durchmesser": 2 * R_HEAD, "rumpf_hoehe": TORSO_Z1 - TORSO_Z0,
        "rumpf_breite": 2 * max(r for r, _z in _torso_profile(TORSO_Z0, TORSO_Z1, TORSO_RB, TORSO_RT)),
        "bein_laenge": HIP_Z, "kopf_anteil": 2 * R_HEAD / F["hoehe_m"]}


def fingerprint(spec):
    """Kurzer Pruefwert der Figurbeschreibung. Aendert sich, sobald Farbe, Frisur oder Kleidung abweichen."""
    return hashlib.sha256(json.dumps(spec, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:16]


def _mat(prefix, color, cache):
    key = f"{prefix}_{color.lstrip('#').lower()}"
    if key not in cache:
        cache[key] = matlib.toon(f"MAT_{key}", color)
        cache[key]["studio_haut"] = prefix == "haut"
    return cache[key]


def _build_rig(cid, coll):
    arm = bpy.data.armatures.new(f"RIG_{cid}")
    rig = bpy.data.objects.new(f"RIG_{cid}", arm)
    coll.objects.link(rig)
    set_active(rig)
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.edit_bones

    def bone(name, head, tail, parent=None, connect=False, deform=False, segments=1):
        b = eb.new(name)
        b.head, b.tail = head, tail
        b.use_deform = deform
        b.bbone_segments = segments
        if parent:
            b.parent = eb[parent]
            b.use_connect = connect
        return b

    bone("root", (0, 0, 0), (0, 0, 0.20))
    bone("hips", (0, 0, HIP_Z), (0, 0, HIP_Z + 0.10), "root")
    bone("torso", (0, 0, HIP_Z + 0.04), (0, 0, 1.10), "hips")
    bone("head", (0, 0, 1.12), (0, 0, 1.12 + 0.20), "torso")
    bone("face", HEAD_C, (HEAD_C[0], HEAD_C[1], HEAD_C[2] + 0.10), "head")
    for s, side in ((1, "L"), (-1, "R")):
        sh, el, wr = [(s * p[0], p[1], p[2]) for p in (SHOULDER, ELBOW, WRIST)]
        hp, kn, an = (s * HIP_X, 0, HIP_Z), (s * KNEE[0], KNEE[1], KNEE[2]), (s * ANKLE[0], ANKLE[1], ANKLE[2])
        bone(f"arm_upper.{side}", sh, el, "torso", deform=True, segments=8)
        bone(f"arm_lower.{side}", el, wr, f"arm_upper.{side}", connect=True, deform=True, segments=8)
        bone(f"hand.{side}", wr, (wr[0], wr[1], wr[2] - 0.05), f"arm_lower.{side}", connect=True)
        bone(f"leg_upper.{side}", hp, kn, "hips", deform=True, segments=8)
        bone(f"leg_lower.{side}", kn, an, f"leg_upper.{side}", connect=True, deform=True, segments=8)
        bone(f"ik_hand.{side}", wr, (wr[0], wr[1], wr[2] + 0.08), "torso")
        bone(f"ik_foot.{side}", an, (an[0], an[1], an[2] + 0.08), "root")
        # Der Fuss haengt am Fuss-Ziel: so bleibt er flach am Boden, egal wie der Unterschenkel steht
        bone(f"foot.{side}", an, (an[0], an[1], an[2] + 0.06), f"ik_foot.{side}")
    bpy.ops.object.mode_set(mode="OBJECT")

    for side in ("L", "R"):
        for lower, target in ((f"arm_lower.{side}", f"ik_hand.{side}"), (f"leg_lower.{side}", f"ik_foot.{side}")):
            c = rig.pose.bones[lower].constraints.new("IK")
            c.name = "IK"
            c.target, c.subtarget, c.chain_count = rig, target, 2
    for pb in rig.pose.bones:
        pb.rotation_mode = "XYZ"
    rig.show_in_front = True
    return rig


def _limb(name, pts, radius, rig, upper, lower, coll, ink):
    """Schlauch von Gelenk zu Gelenk, weich an zwei Knochen gebunden (Gummischlauch-Look)."""
    # Bogen statt Knick: weiche Kurve, die durch das Gelenk laeuft (Bezier 2. Grades)
    steps = 28
    ctrl = [2 * pts[1][k] - 0.5 * (pts[0][k] + pts[2][k]) for k in range(3)]
    path = []
    for i in range(steps + 1):
        t = i / steps
        path.append(tuple((1 - t) ** 2 * pts[0][k] + 2 * (1 - t) * t * ctrl[k] + t ** 2 * pts[2][k] for k in range(3)))
    verts, faces, params = tube_data(path, radius, sides=10)
    ob = mesh_object(name, verts, faces, coll, mats=[ink])
    l1 = math.dist(pts[0], pts[1])
    tj = l1 / (l1 + math.dist(pts[1], pts[2]))
    g_up, g_lo = ob.vertex_groups.new(name=upper), ob.vertex_groups.new(name=lower)
    w = 0.10
    for i, t in enumerate(params):
        x = min(1.0, max(0.0, (t - (tj - w)) / (2 * w)))
        lo = x * x * (3 - 2 * x)
        g_up.add([i], 1.0 - lo, "REPLACE")
        g_lo.add([i], lo, "REPLACE")
    ob.parent = rig
    mod = ob.modifiers.new("MOD_skelett", "ARMATURE")
    mod.object = rig
    return ob


def _hair_cap(cid, coll, rig, color, ink, mats_cache):
    """Haarkappe: obere Kugelschale mit schraeger Haarlinie (vorn hoeher, hinten tiefer) plus Tuschelinie."""
    r = R_HEAD + 0.016
    verts, faces = sphere_data(r, HEAD_C, 40, 24)
    ob = mesh_object(f"HR_{cid}_haare", verts, faces, coll, mats=[_mat("stoff", color, mats_cache)])
    # Kugel an einer schraegen Ebene abschneiden: vorn liegt die Haarlinie hoch, hinten tief
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5,
                           plane_co=Vector((HEAD_C[0], HEAD_C[1], HEAD_C[2] + 0.055)),
                           plane_no=Vector((0.0, 0.45, 1.0)).normalized(), clear_inner=True)
    # Schnittflaeche schliessen: so entsteht ein geschlossener Koerper (die Flaeche liegt unsichtbar im Kopf).
    # Nur geschlossene Koerper bekommen eine saubere Konturhuelle.
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(ob.data)
    bm.free()
    for poly in ob.data.polygons:
        poly.use_smooth = len(poly.vertices) <= 4
    add_outline(ob, ink, F["kontur_m"])
    parent_to_bone(ob, rig, "head")
    ob["studio_teil"] = "haare"
    # Gezeichnete Linie entlang der Haarlinie (Schnittkreis von Ebene und Kopfkugel)
    n = Vector((0.0, 0.45, 1.0)).normalized()
    d = 0.055 * n.z
    rk = R_HEAD + 0.006
    v, f = ring_data(Vector(HEAD_C) + n * d, n, math.sqrt(rk * rk - d * d), F["kontur_m"] * 0.42)
    line = mesh_object(f"HR_{cid}_haarlinie", v, f, coll, mats=[ink])
    line.visible_shadow = False
    parent_to_bone(line, rig, "head")
    line["studio_teil"] = "haare"
    return [ob, line]


def _hat(cid, coll, rig, spec, ink, mats_cache):
    """Huete als Rotationskoerper: melone, zylinder, kappe (ohne Schirm)."""
    typ, color = spec["typ"], spec.get("farbe", "#2B2B36")
    top = HEAD_C[2] + R_HEAD
    base = top - 0.085
    if typ == "zylinder":
        prof = [(0.0, base - 0.01), (0.30, base - 0.01), (0.30, base + 0.012), (0.185, base + 0.014),
                (0.175, base + 0.27), (0.185, base + 0.29), (0.0, base + 0.29)]
    elif typ == "melone":
        prof = [(0.0, base - 0.01), (0.285, base - 0.012), (0.29, base + 0.006), (0.20, base + 0.014)]
        prof += [(0.20 * math.cos(math.radians(a)), base + 0.014 + 0.19 * math.sin(math.radians(a)))
                 for a in range(12, 90, 12)] + [(0.0, base + 0.204)]
    else:  # kappe
        prof = [(0.0, base + 0.02), (0.262, base + 0.02)]
        prof += [(0.262 * math.cos(math.radians(a)), base + 0.02 + 0.13 * math.sin(math.radians(a)))
                 for a in range(15, 90, 15)] + [(0.0, base + 0.15)]
    verts, faces = lathe_data(prof, 36)
    ob = mesh_object(f"HR_{cid}_hut", verts, faces, coll, mats=[_mat("stoff", color, mats_cache)])
    add_outline(ob, ink, F["kontur_m"])
    parent_to_bone(ob, rig, "head")
    ob["studio_teil"] = "hut"
    return ob


def build_character(spec=None, parent_collection=None):
    """Baut die Figur und gibt {'collection', 'rig', 'teile'} zurueck."""
    spec = {**DEFAULT_SPEC, **(spec or {})}
    cid = spec["id"]
    coll = ensure_collection(f"CH_{cid}", parent_collection)
    cache = {}
    ink = bpy.data.materials.get("MAT_tusche") or matlib.ink()
    skin = _mat("haut", spec["haut"], cache)
    cloth = _mat("stoff", spec["rumpf"]["farbe"], cache)
    face_mats = {
        "tusche": ink, "haut": skin,
        "mund_innen": bpy.data.materials.get("MAT_mund_innen") or matlib.flat("MAT_mund_innen", matlib.PALETTE["mund_innen"]),
        "zunge": bpy.data.materials.get("MAT_zunge") or matlib.flat("MAT_zunge", matlib.PALETTE["zunge"]),
        "zahn": bpy.data.materials.get("MAT_zahn") or matlib.toon("MAT_zahn", matlib.PALETTE["zahn"]),
    }
    rig = _build_rig(cid, coll)
    kontur = F["kontur_m"]
    teile = []

    # Rumpf (Bohne)
    verts, faces = lathe_data(_torso_profile(TORSO_Z0, TORSO_Z1, TORSO_RB, TORSO_RT), 36, scale_y=TORSO_DEPTH)
    torso = mesh_object(f"GEO_{cid}_rumpf", verts, faces, coll, mats=[cloth])
    add_outline(torso, ink, kontur)
    parent_to_bone(torso, rig, "torso")
    teile.append(torso)

    # Knoepfe und Guertel
    for i in range(int(spec["rumpf"].get("knoepfe") or 0)):
        z = 0.98 - i * 0.10
        t = (z - TORSO_Z0) / (TORSO_Z1 - TORSO_Z0)
        rr = (TORSO_RB + (TORSO_RT - TORSO_RB) * t) * (1 - abs(2 * t - 1) ** 2.7) ** (1 / 2.7) * TORSO_DEPTH
        v, f = sphere_data(0.017, (0, -rr - 0.004, z), 12, 8, scale=(1, 0.45, 1))
        b = mesh_object(f"GEO_{cid}_knopf_{i + 1}", v, f, coll, mats=[ink])
        parent_to_bone(b, rig, "torso")
        b.visible_shadow = False
        teile.append(b)
    if spec["rumpf"].get("guertel"):
        z = 0.70
        t = (z - TORSO_Z0) / (TORSO_Z1 - TORSO_Z0)
        rr = (TORSO_RB + (TORSO_RT - TORSO_RB) * t) * (1 - abs(2 * t - 1) ** 2.7) ** (1 / 2.7) + 0.006
        prof = [(0.0, z - 0.028), (rr, z - 0.028), (rr + 0.004, z), (rr, z + 0.028), (0.0, z + 0.028)]
        v, f = lathe_data(prof, 36, scale_y=TORSO_DEPTH)
        belt = mesh_object(f"GEO_{cid}_guertel", v, f, coll, mats=[_mat("stoff", spec["rumpf"]["guertel"], cache)])
        add_outline(belt, ink, kontur * 0.6)
        parent_to_bone(belt, rig, "torso")
        teile.append(belt)

    # Kopf
    verts, faces = sphere_data(R_HEAD, HEAD_C, 40, 24)
    head = mesh_object(f"GEO_{cid}_kopf", verts, faces, coll, mats=[skin])
    add_outline(head, ink, kontur)
    parent_to_bone(head, rig, "head")
    teile.append(head)

    # Arme, Beine, Haende, Fuesse
    for s, side in ((1, "L"), (-1, "R")):
        sh, el, wr = [(s * p[0], p[1], p[2]) for p in (SHOULDER, ELBOW, WRIST)]
        hp, kn, an = (s * HIP_X, 0, HIP_Z), (s * KNEE[0], KNEE[1], KNEE[2]), (s * ANKLE[0], ANKLE[1], ANKLE[2])
        teile.append(_limb(f"GEO_{cid}_arm.{side}", (sh, el, wr), F["arm_radius_m"], rig,
                           f"arm_upper.{side}", f"arm_lower.{side}", coll, ink))
        teile.append(_limb(f"GEO_{cid}_bein.{side}", (hp, kn, an), F["bein_radius_m"], rig,
                           f"leg_upper.{side}", f"leg_lower.{side}", coll, ink))
        v, f = sphere_data(0.037, wr, 16, 10)
        hand = mesh_object(f"GEO_{cid}_hand.{side}", v, f, coll, mats=[ink])
        parent_to_bone(hand, rig, f"hand.{side}")
        v, f = sphere_data(1.0, (an[0], an[1] - 0.035, 0.028), 16, 10, scale=(0.042, 0.075, 0.028))
        foot = mesh_object(f"GEO_{cid}_fuss.{side}", v, f, coll, mats=[ink])
        parent_to_bone(foot, rig, f"foot.{side}")
        teile += [hand, foot]

    # Haare / Hut
    if spec.get("haare") and spec["haare"].get("typ") == "kappe":
        teile += _hair_cap(cid, coll, rig, spec["haare"]["farbe"], ink, cache)
    if spec.get("hut"):
        teile.append(_hat(cid, coll, rig, spec["hut"], ink, cache))

    # Gesicht
    teile += facelib.build_face(cid, rig, coll, R_HEAD, HEAD_C, face_mats, tuple(spec["start_gesicht"]))

    # Kennzeichnung fuer Bibliothek und Qualitaetssicherung
    rig["studio_figur"] = cid
    rig["studio_spec"] = json.dumps(spec, sort_keys=True, ensure_ascii=False)
    rig["studio_pruefwert"] = fingerprint(spec)
    rig["studio_soll"] = json.dumps(SOLL)
    coll["studio_figur"] = cid
    for ob in teile:
        ob["studio_figur"] = cid
    return {"collection": coll, "rig": rig, "teile": teile, "spec": spec}
