"""Blender-Helfer: Szene, Collections, Meshes, Assets, Keyframes. Braucht bpy."""
import math
import uuid
import warnings
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

warnings.simplefilter("ignore", DeprecationWarning)

CATALOGS = ["figuren", "gesichter", "bewegungen", "objekte", "fahrzeuge", "umgebungen", "materialien",
            "kameras", "licht", "effekte", "vorlagen"]


# --------------------------------------------------------------------------- Szene
def reset_scene():
    """Leere Datei ohne Benutzer-Einstellungen: gleiche Ausgangslage auf jedem Rechner."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = "METRIC"
    sc.unit_settings.scale_length = 1.0
    return sc


def ensure_collection(name, parent=None):
    coll = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    parent = parent or bpy.context.scene.collection
    if coll.name not in parent.children:
        parent.children.link(coll)
    return coll


def save_blend(path):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)
    return path


# --------------------------------------------------------------------------- Farbe
def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(hexstr, alpha=1.0):
    """'#RRGGBB' (sRGB, wie im Bild gemessen) -> lineare RGBA-Werte fuer Blender."""
    h = hexstr.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), alpha)


# --------------------------------------------------------------------------- Meshes
def mesh_object(name, verts, faces, coll, smooth=True, mats=()):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    for m in mats:
        me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob


def sphere_data(radius=1.0, center=(0, 0, 0), segments=32, rings=16, scale=(1, 1, 1)):
    cx, cy, cz = center
    verts = [(cx, cy, cz + radius * scale[2])]
    for r in range(1, rings):
        phi = math.pi * r / rings
        for s in range(segments):
            th = 2 * math.pi * s / segments
            verts.append((cx + radius * scale[0] * math.sin(phi) * math.cos(th),
                          cy + radius * scale[1] * math.sin(phi) * math.sin(th),
                          cz + radius * scale[2] * math.cos(phi)))
    verts.append((cx, cy, cz - radius * scale[2]))
    faces = []
    for s in range(segments):
        faces.append((0, 1 + s, 1 + (s + 1) % segments))
    for r in range(rings - 2):
        a, b = 1 + r * segments, 1 + (r + 1) * segments
        for s in range(segments):
            faces.append((a + s, b + s, b + (s + 1) % segments, a + (s + 1) % segments))
    last, a = len(verts) - 1, 1 + (rings - 2) * segments
    for s in range(segments):
        faces.append((a + s, last, a + (s + 1) % segments))
    return verts, faces


def lathe_data(profile, segments=32, scale_y=1.0, center=(0, 0)):
    """Rotationskoerper um die Z-Achse. profile = Liste (radius, z); erster/letzter Radius 0 = Pol."""
    verts, rows = [], []
    for (r, z) in profile:
        if r <= 1e-6:
            rows.append([len(verts)])
            verts.append((center[0], center[1], z))
        else:
            row = []
            for s in range(segments):
                th = 2 * math.pi * s / segments
                row.append(len(verts))
                verts.append((center[0] + r * math.cos(th), center[1] + r * scale_y * math.sin(th), z))
            rows.append(row)
    faces = []
    for a, b in zip(rows[:-1], rows[1:]):
        if len(a) == 1 and len(b) > 1:
            faces += [(a[0], b[(s + 1) % segments], b[s]) for s in range(segments)]
        elif len(b) == 1 and len(a) > 1:
            faces += [(a[s], a[(s + 1) % segments], b[0]) for s in range(segments)]
        elif len(a) > 1 and len(b) > 1:
            faces += [(a[s], a[(s + 1) % segments], b[(s + 1) % segments], b[s]) for s in range(segments)]
    return verts, faces


def tube_data(path, radius, sides=10):
    """Schlauch entlang einer Punktliste, geschlossene Enden. Gibt verts, faces, param (0..1 je Vertex) zurueck."""
    pts = [Vector(p) for p in path]
    lengths = [0.0]
    for a, b in zip(pts[:-1], pts[1:]):
        lengths.append(lengths[-1] + (b - a).length)
    total = lengths[-1] or 1.0
    verts, params, rings = [], [], []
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
            verts.append(tuple(p + radius * (math.cos(a) * n + math.sin(a) * b)))
            params.append(lengths[i] / total)
        rings.append(ring)
    faces = []
    for a, b in zip(rings[:-1], rings[1:]):
        faces += [(a[s], a[(s + 1) % sides], b[(s + 1) % sides], b[s]) for s in range(sides)]
    for ring, p, flip in ((rings[0], pts[0], True), (rings[-1], pts[-1], False)):
        c = len(verts)
        verts.append(tuple(p))
        params.append(0.0 if flip else 1.0)
        for s in range(sides):
            f = (ring[s], ring[(s + 1) % sides], c)
            faces.append(f[::-1] if flip else f)
    return verts, faces, params


def ring_data(center, normal, ring_radius, tube_radius, segments=56, sides=8):
    """Geschlossener Ring (Torus), z. B. als gezeichnete Tuschelinie entlang einer Kante."""
    n = Vector(normal).normalized()
    a = n.orthogonal().normalized()
    b = n.cross(a)
    c0 = Vector(center)
    verts, faces = [], []
    for i in range(segments):
        ang = 2 * math.pi * i / segments
        radial = math.cos(ang) * a + math.sin(ang) * b
        c = c0 + ring_radius * radial
        for k in range(sides):
            phi = 2 * math.pi * k / sides
            verts.append(tuple(c + tube_radius * (math.cos(phi) * radial + math.sin(phi) * n)))
    for i in range(segments):
        j = (i + 1) % segments
        for k in range(sides):
            m = (k + 1) % sides
            faces.append((i * sides + k, j * sides + k, j * sides + m, i * sides + m))
    return verts, faces


def add_outline(ob, ink_mat, thickness):
    """Kontur als 'umgestuelpte Huelle': zweite, leicht groessere Haut in Tuschefarbe, nur von innen sichtbar."""
    if ink_mat.name not in [m.name for m in ob.data.materials if m]:
        ob.data.materials.append(ink_mat)
    mod = ob.modifiers.new("MOD_kontur", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.use_rim = False
    mod.use_even_offset = True
    mod.use_quality_normals = True
    mod.material_offset = len(ob.data.materials) - 1
    return mod


def parent_to_bone(ob, rig, bone_name):
    """Objekt starr an einen Knochen haengen, ohne dass es dabei verrutscht."""
    bone = rig.data.bones[bone_name]
    ob.parent = rig
    ob.parent_type = "BONE"
    ob.parent_bone = bone_name
    ob.matrix_parent_inverse = (rig.matrix_world @ bone.matrix_local @ Matrix.Translation((0, bone.length, 0))).inverted()


def set_active(ob):
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


# --------------------------------------------------------------------------- Assets
def catalog_uuid(name):
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"animationsstudio/{name}"))


def write_catalogs(library_root):
    """Katalogdatei der Blender-Asset-Bibliothek. Feste UUIDs, damit Zuordnungen stabil bleiben."""
    lines = ["# Asset-Katalog des Animationsstudios (automatisch erzeugt, nicht von Hand aendern)", "", "VERSION 1", ""]
    for name in CATALOGS:
        lines.append(f"{catalog_uuid(name)}:{name}:{name}")
    p = Path(library_root) / "blender_assets.cats.txt"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return p


def mark_asset(idblock, catalog, description="", tags=()):
    idblock.asset_mark()
    ad = idblock.asset_data
    ad.catalog_id = catalog_uuid(catalog)
    ad.description = description
    ad.author = "Animationsstudio"
    for t in tags:
        ad.tags.new(t, skip_if_exists=True)
    return idblock


# --------------------------------------------------------------------------- Animation
def fcurves_of(idblock):
    """Alle F-Kurven eines Objekts, auch bei den geschichteten Actions ab Blender 4.4."""
    ad = idblock.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    if hasattr(act, "layers") and len(act.layers):
        out = []
        slot = getattr(ad, "action_slot", None)
        for layer in act.layers:
            for strip in layer.strips:
                bag = strip.channelbag(slot) if slot else None
                if bag:
                    out.extend(bag.fcurves)
        return out
    return list(getattr(act, "fcurves", []))


def set_interpolation(idblock, interpolation="BEZIER", easing="AUTO", path_contains=None):
    for fc in fcurves_of(idblock):
        if path_contains and path_contains not in fc.data_path:
            continue
        for kp in fc.keyframe_points:
            kp.interpolation = interpolation
            kp.easing = easing
        fc.update()


def new_action(idblock, name):
    """Eigene, benannte Action fuer ein Objekt anlegen und aktiv machen."""
    if idblock.animation_data is None:
        idblock.animation_data_create()
    act = bpy.data.actions.new(name)
    idblock.animation_data.action = act
    return act


def ensure_action(idblock, name):
    """Sorgt dafuer, dass Schluesselbilder in einer sauber benannten Bewegung landen (statt 'XyAction')."""
    if idblock.animation_data is None or idblock.animation_data.action is None:
        return new_action(idblock, name)
    return idblock.animation_data.action
