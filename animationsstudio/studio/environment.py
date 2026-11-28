"""Umgebungsbibliothek: modulare Bausteine für Sets (Boden, Straße, Raum, Gebäude, Bäume).

[REF] Die Referenzen nutzen sehr detailreiche, stilisierte 3D-Welten (Wild-West-Straße, Raumschiff,
Canyon mit Bahn, Kaiserpalast, Büro, Vorstadt-Highway). Diese Bausteine sind das Grundgerüst;
für Hintergründe mit vielen Details werden freie Asset-Pakete (CC0) in bibliothek/sets/ ergänzt
(siehe docs/06_werkzeuge.md).
"""
import random

import bmesh
import bpy
from mathutils import Vector

from . import materials
from .util import collection, tag


def _box(name, size, loc, mat, col, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    o.location = loc
    if mat:
        me.materials.append(mat)
    if bevel > 0:
        b = o.modifiers.new("Fase", "BEVEL"); b.width = bevel; b.segments = 3
        b.limit_method = "ANGLE"
        for p in me.polygons:
            p.use_smooth = True
    return o


def _plane(name, w, d, loc, mat, col, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in bm.verts:
        v.co.x *= w; v.co.y *= d
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    if mat:
        me.materials.append(mat)
    return o


def ground(size=60.0, material="Sand", name="SET_Boden"):
    col = collection("COL_Set")
    return _plane(name, size, size, (0, 0, 0), materials.get(material), col)


def street(length=60.0, width=7.0, sidewalk=2.5, markings=True):
    """Straße entlang Y mit Gehwegen und Mittelstreifen [REF Dashcam/Highway]."""
    col = collection("COL_Set")
    objs = [_plane("SET_Strasse", width, length, (0, 0, 0.001), materials.get("Asphalt"), col)]
    for sx in (-1, 1):
        objs.append(_box(f"SET_Gehweg_{'L' if sx > 0 else 'R'}", (sidewalk, length, 0.14), (sx * (width / 2 + sidewalk / 2), 0, 0.07),
                         materials.get("Pflaster"), col, bevel=0.02))
    if markings:
        white = materials.pbr("Markierung_Weiss", "#F2F2EE", 0.5)
        n = int(length / 4)
        for i in range(n):
            objs.append(_plane(f"SET_Markierung_{i:02d}", 0.15, 2.0, (0, -length / 2 + 2 + i * 4, 0.003), white, col))
    return objs


def room(w=6.0, d=5.0, h=3.0, wall="Putz_Hell", floor="Holz_Hell", window=True, door=True, ceiling=True):
    """Raum mit offener Vorderseite (Kamera-Seite -Y). Fenster in der Rückwand, Tür links."""
    col = collection("COL_Set")
    wm, fm = materials.get(wall), materials.get(floor)
    objs = [_plane("SET_Raum_Boden", w, d, (0, 0, 0), fm, col)]
    t = 0.12
    # Rückwand aus Stücken um das Fenster herum
    if window:
        ww, wh, wz = min(2.2, w * 0.4), 1.4, 1.0
        objs.append(_box("SET_Raum_Wand_Hinten_Unten", (w, t, wz), (0, d / 2, wz / 2), wm, col))
        objs.append(_box("SET_Raum_Wand_Hinten_Oben", (w, t, h - wz - wh), (0, d / 2, wz + wh + (h - wz - wh) / 2), wm, col))
        side = (w - ww) / 2
        for sx in (-1, 1):
            objs.append(_box(f"SET_Raum_Wand_Hinten_{'L' if sx < 0 else 'R'}", (side, t, wh), (sx * (ww / 2 + side / 2), d / 2, wz + wh / 2), wm, col))
        objs.append(_box("SET_Raum_Fensterglas", (ww, 0.01, wh), (0, d / 2, wz + wh / 2), materials.get("Glas"), col))
    else:
        objs.append(_box("SET_Raum_Wand_Hinten", (w, t, h), (0, d / 2, h / 2), wm, col))
    for sx in (-1, 1):
        objs.append(_box(f"SET_Raum_Wand_{'Links' if sx < 0 else 'Rechts'}", (t, d, h), (sx * w / 2, 0, h / 2), wm, col))
    if door:
        objs.append(_box("SET_Raum_Tuer", (0.05, 0.95, 2.1), (-w / 2 + 0.07, d * 0.15, 1.05), materials.get("Holz_Dunkel"), col, bevel=0.01))
    if ceiling:
        objs.append(_box("SET_Raum_Decke", (w, d, t), (0, 0, h + t / 2), wm, col))
    return objs


def building(name, w=8.0, d=8.0, floors=3, loc=(0, 0, 0), color="#C9B79C", window_hex="#2B3A4A", lit_windows=0.0, seed=1):
    """Einfaches Gebäude mit Fensterraster. lit_windows: Anteil beleuchteter Fenster (Nacht)."""
    col = collection("COL_Set")
    rnd = random.Random(seed)
    fh = 3.0
    body = _box(f"SET_{name}", (w, d, floors * fh), (loc[0], loc[1], floors * fh / 2), materials.pbr(f"Fassade_{name}", color, 0.8), col, bevel=0.03)
    glass = materials.pbr(f"Fenster_{name}", window_hex, 0.15)
    warm = materials.emissive(f"Fenster_Licht_{name}", "#FFCF7A", 6.0)
    cols_n = max(2, int(w / 2.0))
    for f in range(floors):
        for c in range(cols_n):
            x = loc[0] - w / 2 + (c + 0.5) * w / cols_n
            m = warm if rnd.random() < lit_windows else glass
            win = _box(f"SET_{name}_Fenster_{f}_{c}", (w / cols_n * 0.5, 0.06, fh * 0.45), (x, loc[1] - d / 2 - 0.02, f * fh + fh * 0.55), m, col)
            win.parent = None
    return body


def tree(name, loc=(0, 0, 0), height=4.0, seed=1):
    """Stilisierter Baum: Stamm + drei Kugeln Laub."""
    col = collection("COL_Set")
    rnd = random.Random(seed)
    trunk = _box(f"PRP_{name}_Stamm", (0.25, 0.25, height * 0.45), (loc[0], loc[1], height * 0.225), materials.get("Holz_Dunkel"), col)
    leaf = materials.procedural("Laub", "#3F7F2A", "#5E9E36", "noise", 4.0, 0.8, 0.3)
    for i in range(3):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=height * rnd.uniform(0.18, 0.25))
        me = bpy.data.meshes.new(f"PRP_{name}_Laub{i}"); bm.to_mesh(me); bm.free()
        for p in me.polygons:
            p.use_smooth = True
        o = bpy.data.objects.new(me.name, me); col.objects.link(o)
        o.location = (loc[0] + rnd.uniform(-0.4, 0.4), loc[1] + rnd.uniform(-0.4, 0.4), height * rnd.uniform(0.6, 0.85))
        me.materials.append(leaf)
    tag(trunk, steht=True)
    return trunk


def scatter_trees(count=12, area=(-20, 20, 8, 30), seed=3):
    rnd = random.Random(seed)
    return [tree(f"Baum{i:02d}", (rnd.uniform(area[0], area[1]), rnd.uniform(area[2], area[3]), 0), rnd.uniform(3.0, 5.5), seed + i)
            for i in range(count)]
