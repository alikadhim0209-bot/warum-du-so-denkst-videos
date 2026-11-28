"""Charakterbibliothek: baut Figuren aus einem JSON-Steckbrief (bibliothek/figuren/<id>.json).

Bauweise [REF]: großer runder Kopf mit gezeichnetem Gesicht, bohnenförmiger Rumpf in Kleidungsfarbe,
dünne schwarze Strich-Arme/-Beine, kleine Punkt-Hände, dicke dunkle Kontur um Kopf, Haare, Hut, Rumpf.

Koordinaten: Ursprung am Boden zwischen den Füßen, Figur schaut nach -Y, Z nach oben, Meter.
Rig: root, body, head, Arme/Beine je 2 Knochen mit IK (hand_ik/foot_ik) und Pol-Zielen.
"""
import hashlib
import json
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

from . import config, face, materials
from .util import collection, tag

SEG = 48            # Rundungen (Segmente) für Kopf/Rumpf
RINGS = 32


# ---------------------------------------------------------------------------------
# Steckbrief
# ---------------------------------------------------------------------------------
DEFAULT_SPEC = {
    "hoehe_m": config.CHAR["hoehe_m"],
    "proportionen": {"kopf_anteil": config.CHAR["kopf_anteil"], "bein_anteil": config.CHAR["bein_anteil"],
                     "rumpf_breite_anteil": config.CHAR["rumpf_breite_anteil"], "rumpf_form": "bohne", "arm_anteil": 0.36},
    "farben": {"haut": config.COLOR_SKIN_DEFAULT},
    "oberteil": {"farbe": "#C8312B", "details": {}},
    "haare": None,
    "kopfbedeckung": None,
    "gesicht": {"augen": "punkte", "brauen": "neutral", "mund": "ruhe", "bart": "kein"},
    "fuesse": True,
}


def load_spec(char_id_or_path):
    p = Path(char_id_or_path)
    if not p.suffix:
        p = config.CHAR_DIR / f"{char_id_or_path}.json"
    spec = json.loads(p.read_text(encoding="utf-8"))
    merged = json.loads(json.dumps(DEFAULT_SPEC))
    for k, v in spec.items():
        if isinstance(v, dict) and isinstance(merged.get(k), dict):
            merged[k].update(v)
        else:
            merged[k] = v
    merged["_hash"] = hashlib.sha1(json.dumps(spec, sort_keys=True).encode()).hexdigest()[:10]
    return merged


def measures(spec):
    """Alle abgeleiteten Maße einer Figur (auch von QA und Kamera benutzt)."""
    H = spec["hoehe_m"]; p = spec["proportionen"]
    R = H * p["kopf_anteil"] / 2
    hip_z = H * p["bein_anteil"]
    torso_top = H - 2 * R + 0.22 * R                    # Kopf überlappt den Rumpf leicht [REF: kein Hals]
    torso_w = H * p["rumpf_breite_anteil"]
    return {
        "H": H, "R": R, "head_z": H - R, "hip_z": hip_z, "torso_bottom": hip_z - 0.03 * H,
        "torso_top": torso_top, "torso_w": torso_w, "torso_d": torso_w * 0.78,
        "shoulder": Vector((torso_w * 0.44, 0.0, torso_top - 0.30 * (torso_top - hip_z))),
        "hip": Vector((torso_w * 0.20, 0.0, hip_z + 0.01)),
        "arm_len": H * p.get("arm_anteil", 0.36), "limb_r": config.CHAR["glied_radius_m"] * H / 1.8,
        "hand_r": config.CHAR["hand_radius_m"] * H / 1.8, "outline": config.CHAR["kontur_m"] * H / 1.8,
    }


# ---------------------------------------------------------------------------------
# Geometrie-Helfer (bmesh)
# ---------------------------------------------------------------------------------
def _mesh_obj(obj_name, bm, col, smooth=True):
    me = bpy.data.meshes.new(obj_name)
    bm.to_mesh(me); bm.free()
    if smooth:
        for poly in me.polygons:
            poly.use_smooth = True
    obj = bpy.data.objects.new(obj_name, me)
    col.objects.link(obj)
    return obj


def lathe(profile, seg=SEG, depth_ratio=1.0, z_offset=0.0, caps=True):
    """Dreht ein Profil [(radius, z), ...] (unten -> oben) um die Z-Achse.
    Radius 0 am Anfang/Ende ergibt einen sauberen Pol. Elliptischer Querschnitt über depth_ratio."""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        if r < 1e-6:
            rings.append([bm.verts.new((0.0, 0.0, z + z_offset))])
            continue
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * depth_ratio * math.sin(2 * math.pi * i / seg), z + z_offset))
                      for i in range(seg)])
    for r0, r1 in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            if len(r0) == 1 and len(r1) > 1:
                bm.faces.new((r0[0], r1[j], r1[i]))
            elif len(r1) == 1 and len(r0) > 1:
                bm.faces.new((r0[i], r0[j], r1[0]))
            elif len(r0) > 1:
                bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    if caps:
        if len(rings[0]) > 1:
            bm.faces.new(rings[0][::-1])
        if len(rings[-1]) > 1:
            bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def superellipse_profile(h, r_max, z0, n=26, p=2.6, bottom_bulge=0.12, top_shrink=0.0, flare=0.0):
    """Bohnen-/Kapsel-Profil für den Rumpf."""
    pts = [(0.0, z0)]
    for k in range(1, n):
        t = k / n
        base = (1 - abs(2 * t - 1) ** p) ** (1 / p)
        shape = 1 + bottom_bulge * (1 - t) - top_shrink * t + flare * max(0.0, 0.35 - t) / 0.35
        pts.append((r_max * base * shape, z0 + t * h))
    pts.append((0.0, z0 + h))
    return pts


def sphere_bm(radius, center=(0, 0, 0), scale=(1, 1, 1), seg=SEG, rings=RINGS):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=radius)
    for v in bm.verts:
        v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) + Vector(center)
    return bm


def add_outline(obj, thickness):
    obj.data.materials.append(materials.outline())
    mod = obj.modifiers.new("Kontur", "SOLIDIFY")
    mod.thickness = thickness; mod.offset = 1.0
    mod.use_flip_normals = True; mod.use_rim = False
    mod.material_offset = len(obj.data.materials) - 1
    mod.use_quality_normals = True
    return mod


def _parent_bone(obj, rig, bone):
    """Objekt fest an einen Knochen hängen, ohne es zu verschieben."""
    mw = obj.matrix_world.copy()
    obj.parent = rig; obj.parent_type = "BONE"; obj.parent_bone = bone
    pb = rig.pose.bones[bone]
    bone_mat = rig.matrix_world @ pb.matrix @ Matrix_translation(Vector((0, pb.length, 0)))
    obj.matrix_parent_inverse = bone_mat.inverted()
    obj.matrix_world = mw


def Matrix_translation(v):
    from mathutils import Matrix
    return Matrix.Translation(v)


# ---------------------------------------------------------------------------------
# Teile
# ---------------------------------------------------------------------------------
def build_head(spec, m, col, cid):
    bm = sphere_bm(m["R"])
    head = _mesh_obj(f"GEO_{cid}_Kopf", bm, col)
    head.location = (0, 0, m["head_z"])
    mat = bpy.data.materials.new(f"MAT_Toon_{cid}_Kopf")
    mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
    fg = nt.nodes.new("ShaderNodeGroup"); fg.node_tree = face.face_group(); fg.location = (-300, 0)
    from .util import hex_rgba
    fg.inputs["Haut"].default_value = hex_rgba(spec["farben"]["haut"])
    tg = nt.nodes.new("ShaderNodeGroup"); tg.node_tree = materials.toon_group(); tg.location = (0, 0)
    nt.links.new(fg.outputs["Farbe"], tg.inputs["Farbe"])
    out = nt.nodes.new("ShaderNodeOutputMaterial"); out.location = (250, 0)
    nt.links.new(tg.outputs["Shader"], out.inputs["Surface"])
    mat.diffuse_color = hex_rgba(spec["farben"]["haut"]); mat["studio_farbe"] = spec["farben"]["haut"]
    head.data.materials.append(mat)
    add_outline(head, m["outline"])
    return head


def build_torso(spec, m, col, cid):
    form = spec["proportionen"].get("rumpf_form", "bohne")
    h = m["torso_top"] - m["torso_bottom"]
    z0 = m["torso_bottom"]
    kw = {"kapsel": dict(bottom_bulge=0.0), "bohne": dict(bottom_bulge=0.12),
          "birne": dict(bottom_bulge=0.30, top_shrink=0.12), "robe": dict(bottom_bulge=0.18, flare=0.25),
          "breit": dict(bottom_bulge=0.05, p=3.2)}.get(form, {})
    if form == "robe":                                   # lange Robe bis knapp über den Boden [REF Kaiser]
        z0 = m["H"] * 0.06; h = m["torso_top"] - z0
    prof = superellipse_profile(h, m["torso_w"] / 2, z0, **kw)
    bm = lathe(prof, depth_ratio=m["torso_d"] / m["torso_w"])
    torso = _mesh_obj(f"GEO_{cid}_Rumpf", bm, col)
    color = spec["oberteil"]["farbe"]
    torso.data.materials.append(materials.toon(f"{cid}_Oberteil", color, reuse=False))
    add_outline(torso, m["outline"])
    return torso


def build_details(spec, m, col, cid, torso):
    """Knöpfe, Gürtel, Krawatte, Kragen – kleine Teile mit Kontur, Kinder des Rumpfs."""
    det = spec["oberteil"].get("details", {}) or {}
    parts = []
    front_y = -m["torso_d"] / 2
    z_top, z_bot = m["torso_top"], m["torso_bottom"]
    n = int(det.get("knoepfe", 0))
    if n:
        mat = materials.toon(f"{cid}_Knopf", det.get("knopf_farbe", "#F4F1E8"), reuse=False)
        for i in range(n):
            z = z_top - (z_top - z_bot) * (0.38 + 0.42 * i / max(1, n - 1)) if n > 1 else (z_top + z_bot) / 2
            b = _mesh_obj(f"GEO_{cid}_Knopf{i + 1}", sphere_bm(m["H"] * 0.011, (0, front_y * 0.98, z), (1, 0.45, 1), 16, 10), col)
            b.data.materials.append(mat); add_outline(b, m["outline"] * 0.45); parts.append(b)
    if det.get("guertel"):
        zb = z_bot + (z_top - z_bot) * 0.22
        r = m["torso_w"] / 2 * 1.13
        prof = [(r * 0.97, zb - 0.022), (r, zb - 0.02), (r, zb + 0.02), (r * 0.97, zb + 0.022)]
        g = _mesh_obj(f"GEO_{cid}_Guertel", lathe(prof, depth_ratio=m["torso_d"] / m["torso_w"]), col)
        g.data.materials.append(materials.toon(f"{cid}_Guertel", det["guertel"], reuse=False)); add_outline(g, m["outline"] * 0.6)
        parts.append(g)
        if det.get("schnalle"):
            s = _mesh_obj(f"GEO_{cid}_Schnalle", sphere_bm(0.04, (0, -m["torso_d"] / 2 * 1.13 - 0.004, zb), (1, 0.3, 0.75), 20, 12), col)
            s.data.materials.append(materials.toon(f"{cid}_Schnalle", det["schnalle"], reuse=False)); add_outline(s, m["outline"] * 0.5)
            parts.append(s)
    if det.get("krawatte"):
        L = (z_top - z_bot) * 0.5
        bm = bmesh.new()
        pts = [(0, z_top - 0.05), (0.035, z_top - 0.09), (0.05, z_top - 0.09 - L * 0.8), (0, z_top - 0.09 - L), (-0.05, z_top - 0.09 - L * 0.8), (-0.035, z_top - 0.09)]
        vs = [bm.verts.new((x, 0, z)) for x, z in pts]
        bm.faces.new(vs)
        bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.012)
        k = _mesh_obj(f"GEO_{cid}_Krawatte", bm, col, smooth=False)
        k.location = (0, front_y - 0.012, 0)
        k.data.materials.append(materials.toon(f"{cid}_Krawatte", det["krawatte"], reuse=False)); add_outline(k, m["outline"] * 0.5)
        parts.append(k)
    for p in parts:
        p.parent = torso
    return parts


def build_hair(spec, m, col, cid, head):
    hair = spec.get("haare")
    if not hair or hair.get("typ") in (None, "glatze"):
        return []
    R = m["R"] * 1.035
    bm = sphere_bm(R)
    front, back = hair.get("ansatz_vorne", 0.46), hair.get("ansatz_hinten", -0.30)
    kill = [v for v in bm.verts if v.co.z < R * (0.5 * (front + back) + 0.5 * (front - back) * (-v.co.y / R))]
    bmesh.ops.delete(bm, geom=kill, context="VERTS")
    objs = [_mesh_obj(f"GEO_{cid}_Haare", bm, col)]
    typ = hair.get("typ", "kurz")
    if typ == "dutt":
        objs.append(_mesh_obj(f"GEO_{cid}_Dutt", sphere_bm(m["R"] * 0.42, (0, m["R"] * 0.45, m["R"] * 0.92), (1, 1, 0.85), 24, 14), col))
    if typ == "pony":
        objs.append(_mesh_obj(f"GEO_{cid}_Pony", sphere_bm(m["R"] * 0.62, (m["R"] * 0.28, -m["R"] * 0.62, m["R"] * 0.56), (1.0, 0.55, 0.45), 24, 14), col))
    if typ == "lang":
        objs.append(_mesh_obj(f"GEO_{cid}_Haare_Lang", sphere_bm(m["R"] * 0.98, (0, m["R"] * 0.32, -m["R"] * 0.55), (1.02, 0.6, 1.0), 32, 16), col))
    mat = materials.toon(f"{cid}_Haare", hair.get("farbe", "#5A3A22"), reuse=False)
    for o in objs:
        o.location = head.location.copy()
        o.data.materials.append(mat); add_outline(o, m["outline"])
    return objs


def build_hat(spec, m, col, cid, head):
    hat = spec.get("kopfbedeckung")
    if not hat:
        return []
    R = m["R"]; typ = hat["typ"]
    base = R * hat.get("sitz", 0.50)                     # Höhe der Hutunterkante über Kopfmitte
    objs = []

    def add(label, prof, color, depth=1.0, caps=True):
        o = _mesh_obj(f"GEO_{cid}_{label}", lathe(prof, depth_ratio=depth, caps=caps), col)
        o.data.materials.append(materials.toon(f"{cid}_{label}", color, reuse=False)); add_outline(o, m["outline"])
        objs.append(o)
        return o
    c, band = hat.get("farbe", "#2A2A30"), hat.get("band")
    if typ == "melone":
        dome = [(R * 0.86 * math.cos(a), base + R * 0.70 * math.sin(a)) for a in [i * math.pi / 2 / 12 for i in range(13)]]
        add("Hut", [(R * 0.86, base - 0.001)] + dome[1:-1] + [(0.0, base + R * 0.70)], c)
        add("Hut_Krempe", [(R * 0.80, base - 0.012), (R * 1.18, base - 0.008), (R * 1.24, base + 0.03), (R * 1.18, base + 0.012), (R * 0.80, base + 0.01)], c)
        if band:
            add("Hut_Band", [(R * 0.875, base + 0.005), (R * 0.875, base + R * 0.16)], band, caps=False)
    elif typ == "zylinder":
        add("Hut", [(R * 0.72, base), (R * 0.70, base + R * 0.4), (R * 0.76, base + R * 1.15), (0, base + R * 1.15)], c)
        add("Hut_Krempe", [(R * 0.7, base - 0.01), (R * 1.15, base - 0.005), (R * 1.2, base + 0.03), (R * 1.15, base + 0.012), (R * 0.7, base + 0.012)], c)
        if band:
            add("Hut_Band", [(R * 0.725, base + 0.01), (R * 0.715, base + R * 0.22)], band, caps=False)
    elif typ == "cowboy":
        crown = [(R * 0.78, base), (R * 0.80, base + R * 0.35), (R * 0.70, base + R * 0.62), (R * 0.35, base + R * 0.70), (0, base + R * 0.62)]
        add("Hut", crown, c)
        add("Hut_Krempe", [(R * 0.75, base - 0.01), (R * 1.35, base - 0.005), (R * 1.62, base + R * 0.20), (R * 1.58, base + R * 0.22), (R * 1.33, base + 0.02), (R * 0.75, base + 0.012)], c)
        if band:
            add("Hut_Band", [(R * 0.79, base + 0.01), (R * 0.80, base + R * 0.14)], band, caps=False)
    elif typ in ("schiebermuetze", "schirmmuetze"):
        top = 1.05 if typ == "schiebermuetze" else 0.98
        dome = [(R * top * math.cos(a), base - R * 0.08 + R * 0.42 * math.sin(a)) for a in [i * math.pi / 2 / 10 for i in range(11)]]
        add("Muetze", [(R * 0.92, base - R * 0.12)] + dome, c)
        bm = sphere_bm(R * 0.62, (0, -R * 0.86, base - R * 0.10), (1.0, 0.75, 0.10), 24, 10)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > -R * 0.70], context="VERTS")
        v = _mesh_obj(f"GEO_{cid}_Muetze_Schirm", bm, col)
        v.data.materials.append(materials.toon(f"{cid}_Schirm", hat.get("schirm", c), reuse=False)); add_outline(v, m["outline"])
        objs.append(v)
        if band:
            add("Muetze_Band", [(R * 0.93, base - R * 0.11), (R * 0.95, base + R * 0.04)], band, caps=False)
    elif typ == "helm":
        dome = [(R * 1.07 * math.cos(a), base - R * 0.25 + R * 0.85 * math.sin(a)) for a in [i * math.pi / 2 / 12 for i in range(13)]]
        add("Helm", [(R * 1.18, base - R * 0.27)] + dome, c)
    else:
        raise ValueError(f"Unbekannte Kopfbedeckung: {typ}")
    tilt = math.radians(hat.get("neigung_grad", 0.0))
    for o in objs:
        o.location = head.location.copy(); o.rotation_euler.x = tilt
    return objs


def limb_mesh(points, radius, bone_names, blend=0.12, end_sphere=None, seg=12):
    """Röhre entlang Punkten (Schulter->Ellbogen->Hand), Gewichte weich am Gelenk.
    end_sphere: Radius einer Kugel am Ende (Hand/Fuß wird separat gebaut, hier optional)."""
    bm = bmesh.new()
    pts = [Vector(p) for p in points]
    seglen = [(b - a).length for a, b in zip(pts, pts[1:])]
    total = sum(seglen); joint = seglen[0]
    steps = 28
    rings, ws = [], []
    for k in range(steps + 1):
        s = total * k / steps
        if s <= joint:
            t = s / joint; c = pts[0].lerp(pts[1], t); d = (pts[1] - pts[0]).normalized()
        else:
            t = (s - joint) / seglen[1]; c = pts[1].lerp(pts[2], t); d = (pts[2] - pts[1]).normalized()
        # Ring senkrecht zu d
        a = d.orthogonal().normalized(); b = d.cross(a).normalized()
        w_low = min(1.0, max(0.0, (s - (joint - blend * total)) / (2 * blend * total)))
        ring = []
        for i in range(seg):
            ang = 2 * math.pi * i / seg
            v = bm.verts.new(c + radius * (math.cos(ang) * a + math.sin(ang) * b))
            ring.append(v); ws.append((v, w_low))
        rings.append(ring)
    for r0, r1 in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    for ring, flip in ((rings[0], True), (rings[-1], False)):
        bm.faces.new(ring[::-1] if flip else ring)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm, ws


# ---------------------------------------------------------------------------------
# Rig
# ---------------------------------------------------------------------------------
def build_rig(m, col, cid):
    arm = bpy.data.armatures.new(f"RIG_{cid}")
    rig = bpy.data.objects.new(f"RIG_{cid}", arm)
    col.objects.link(rig)
    arm.display_type = "STICK"
    rig.show_in_front = True
    bpy.context.view_layer.objects.active = rig
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.edit_bones

    def bone(n, head, tail, parent=None, deform=True):
        b = eb.new(n); b.head = head; b.tail = tail
        if parent:
            b.parent = eb[parent]
        b.use_deform = deform
        return b
    H, R = m["H"], m["R"]
    bone("root", (0, 0, 0), (0, H * 0.18, 0), deform=False)
    bone("body", (0, 0, m["hip_z"]), (0, 0, m["torso_top"]), "root")
    bone("head", (0, 0, m["head_z"] - R), (0, 0, m["head_z"] + R), "body")
    for side, sx in (("L", 1), ("R", -1)):
        sh = m["shoulder"].copy(); sh.x *= sx
        L = m["arm_len"]
        hand = sh + Vector((sx * 0.06 * H, 0.0, -L * 0.97))
        elbow = (sh + hand) / 2 + Vector((0, 0.035 * H, 0))           # leicht nach hinten vorgebeugt (IK-Richtung)
        bone(f"arm_up.{side}", sh, elbow, "body")
        bone(f"arm_lo.{side}", elbow, hand, f"arm_up.{side}").use_connect = True
        # Steuer-Knochen zeigen alle nach +Y: ihre Pose-Verschiebung entspricht dann den Rig-Achsen
        bone(f"hand_ik.{side}", hand, hand + Vector((0, 0.08 * H, 0)), "body", deform=False)
        bone(f"ellbogen_pol.{side}", elbow + Vector((sx * 0.1 * H, 0.35 * H, 0)), elbow + Vector((sx * 0.1 * H, 0.40 * H, 0)), "body", deform=False)
        hp = m["hip"].copy(); hp.x *= sx
        ankle = Vector((hp.x * 1.05, 0, 0.035 * H / 1.8))
        knee = (hp + ankle) / 2 + Vector((0, -0.012 * H, 0))          # Knie minimal nach vorn
        bone(f"leg_up.{side}", hp, knee, "body")
        bone(f"leg_lo.{side}", knee, ankle, f"leg_up.{side}").use_connect = True
        bone(f"foot_ik.{side}", ankle, ankle + Vector((0, 0.10 * H, 0)), "root", deform=True)    # verformt den Fuß
        bone(f"knie_pol.{side}", knee + Vector((0, -0.45 * H, 0)), knee + Vector((0, -0.40 * H, 0)), "root", deform=False)
    bpy.ops.object.mode_set(mode="POSE")
    for side in ("L", "R"):
        for chain, tgt, pole in ((f"arm_lo.{side}", f"hand_ik.{side}", f"ellbogen_pol.{side}"),
                                 (f"leg_lo.{side}", f"foot_ik.{side}", f"knie_pol.{side}")):
            c = rig.pose.bones[chain].constraints.new("IK")
            c.target = rig; c.subtarget = tgt; c.pole_target = rig; c.pole_subtarget = pole
            c.chain_count = 2; c.pole_angle = math.radians(-90)
    for pb in rig.pose.bones:
        pb.rotation_mode = "XYZ"
    bpy.ops.object.mode_set(mode="OBJECT")
    return rig


def _pole_angle_fix(rig):
    """Pol-Winkel so wählen, dass der Rest-Pose unverändert bleibt (Test über Gelenkposition)."""
    dg = bpy.context.evaluated_depsgraph_get()
    for side in ("L", "R"):
        for lo, up in ((f"arm_lo.{side}", f"arm_up.{side}"), (f"leg_lo.{side}", f"leg_up.{side}")):
            c = rig.pose.bones[lo].constraints["IK"]
            rest = rig.data.bones[lo].head_local.copy()
            best = None
            for ang in (-90, 90, 0, 180):
                c.pole_angle = math.radians(ang)
                dg.update()
                cur = rig.evaluated_get(dg).pose.bones[lo].head
                err = (cur - rest).length
                if best is None or err < best[0]:
                    best = (err, ang)
            c.pole_angle = math.radians(best[1])
    dg.update()


# ---------------------------------------------------------------------------------
# Figur bauen
# ---------------------------------------------------------------------------------
class Character:
    def __init__(self, cid, spec, m, rig, parts):
        self.id, self.spec, self.m, self.rig, self.parts = cid, spec, m, rig, parts

    @property
    def head(self):
        return self.parts["kopf"]


def build(char_id_or_path, location=(0, 0, 0), rotation_z_deg=0.0, suffix=""):
    """Baut eine Figur aus dem Steckbrief und gibt ein Character-Objekt zurück."""
    spec = load_spec(char_id_or_path)
    cid = spec["id"] + suffix
    m = measures(spec)
    col = collection(f"COL_CHR_{cid}", collection("COL_Figuren"))
    rig = build_rig(m, col, cid)
    _pole_angle_fix(rig)
    head = build_head(spec, m, col, cid)
    torso = build_torso(spec, m, col, cid)
    details = build_details(spec, m, col, cid, torso)
    hair = build_hair(spec, m, col, cid, head)
    hats = build_hat(spec, m, col, cid, head)

    # Glieder (eine Mesh, Armature-Modifier)
    bm_all = bmesh.new()
    limb_specs = []
    for side, sx in (("L", 1), ("R", -1)):
        bones = rig.data.bones
        limb_specs.append((f"arm_up.{side}", f"arm_lo.{side}", [bones[f"arm_up.{side}"].head_local, bones[f"arm_up.{side}"].tail_local, bones[f"arm_lo.{side}"].tail_local]))
        limb_specs.append((f"leg_up.{side}", f"leg_lo.{side}", [bones[f"leg_up.{side}"].head_local, bones[f"leg_up.{side}"].tail_local, bones[f"leg_lo.{side}"].tail_local]))
    limbs_me = bpy.data.meshes.new(f"GEO_{cid}_Glieder")
    limbs = bpy.data.objects.new(f"GEO_{cid}_Glieder", limbs_me)
    col.objects.link(limbs)
    vg_weights = []
    for up, lo, pts in limb_specs:
        bm, ws = limb_mesh(pts, m["limb_r"], (up, lo))
        offset = len(bm_all.verts)
        tmp = bpy.data.meshes.new("tmp"); bm.to_mesh(tmp); bm.free()
        bm_all.from_mesh(tmp); bpy.data.meshes.remove(tmp)
        vg_weights.append((up, lo, offset, [w for _, w in ws]))
    # Hände und Füße
    extra = []
    for side in ("L", "R"):
        hand_c = rig.data.bones[f"arm_lo.{side}"].tail_local
        extra.append((f"arm_lo.{side}", sphere_bm(m["hand_r"], hand_c, (1, 1, 1), 16, 10)))
        if spec.get("fuesse", True):
            a = rig.data.bones[f"leg_lo.{side}"].tail_local
            extra.append((f"foot_ik.{side}", sphere_bm(m["H"] * 0.022, (a.x, a.y - m["H"] * 0.012, a.z - m["H"] * 0.006), (1.0, 1.9, 0.62), 16, 10)))
    for bname, bm in extra:
        offset = len(bm_all.verts)
        tmp = bpy.data.meshes.new("tmp"); bm.to_mesh(tmp); bm.free()
        bm_all.from_mesh(tmp); bpy.data.meshes.remove(tmp)
        vg_weights.append((bname, None, offset, None))
    bm_all.to_mesh(limbs_me); bm_all.free()
    for p in limbs_me.polygons:
        p.use_smooth = True
    n_total = len(limbs_me.vertices)
    bounds = [v[2] for v in vg_weights] + [n_total]
    for k, (up, lo, offset, ws) in enumerate(vg_weights):
        end = bounds[k + 1]
        g_up = limbs.vertex_groups.get(up) or limbs.vertex_groups.new(name=up)
        if lo is None:
            g_up.add(list(range(offset, end)), 1.0, "REPLACE")
            continue
        g_lo = limbs.vertex_groups.get(lo) or limbs.vertex_groups.new(name=lo)
        for i, w in enumerate(ws):
            vi = offset + i
            if w < 1.0:
                g_up.add([vi], 1.0 - w, "REPLACE")
            if w > 0.0:
                g_lo.add([vi], w, "REPLACE")
        # Deckel-Verts (nach den Ringen) gehören zur Röhre und sind schon in ws enthalten
    limbs.data.materials.append(materials.line_solid())
    am = limbs.modifiers.new("Rig", "ARMATURE"); am.object = rig; am.use_deform_preserve_volume = True
    limbs.parent = rig

    # Feste Teile an Knochen hängen (vorher Matrizen aktualisieren, sonst sind matrix_world-Werte veraltet)
    bpy.context.view_layer.update()
    for o in [torso]:
        _parent_bone(o, rig, "body")
    for o in [head]:
        _parent_bone(o, rig, "head")
    bpy.context.view_layer.update()
    for o in hair + hats:
        mw = o.matrix_world.copy(); o.parent = head; o.matrix_parent_inverse = head.matrix_world.inverted(); o.matrix_world = mw

    face.add_face_controls(rig, head, {k: face.index(k, v) for k, v in
                                       (("augen", spec["gesicht"].get("augen", "punkte")),
                                        ("brauen", spec["gesicht"].get("brauen", "neutral")),
                                        ("mund", spec["gesicht"].get("mund", "ruhe")),
                                        ("bart", spec["gesicht"].get("bart", "kein")))})
    tag(rig, char_id=spec["id"], spec_hash=spec["_hash"], typ="figur", hoehe_m=m["H"])
    for o in col.objects:
        if o.type == "MESH":
            tag(o, char_id=spec["id"])
    rig.location = location
    rig.rotation_euler.z = math.radians(rotation_z_deg)
    bpy.context.view_layer.update()
    return Character(cid, spec, m, rig, {"kopf": head, "rumpf": torso, "glieder": limbs, "details": details, "haare": hair, "hut": hats})
