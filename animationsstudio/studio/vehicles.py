"""Fahrzeugbibliothek: parametrische Autos (Limousine, SUV, Sportwagen) aus Grundformen.

[REF Dashcam] Die Referenz nutzt eher realistische Low-Poly-Autos mit Lack-Glanz, Scheinwerfern
und dunklen Scheiben. Dieser Generator liefert dieselbe Lesbarkeit (Silhouette, Farbe, Räder,
Lichter); für Nahaufnahmen später ein CC0-Automodell (z.B. Quaternius/Kenney) in bibliothek/ ablegen.

drive(car, f0, f1, start, end) bewegt das Auto und dreht die Räder passend (kein Rutschen).
"""
import math

import bmesh
import bpy
from mathutils import Vector

from . import materials
from .environment import _box
from .util import collection, tag

STYLES = {   # Länge, Breite, Höhe Unterbau, Kabine (Länge-Anteil, Höhe, Versatz), Radradius
    "limousine": dict(L=4.5, W=1.8, base_h=0.62, cab=(0.48, 0.52, -0.05), wheel=0.34, clearance=0.16),
    "suv":       dict(L=4.6, W=1.9, base_h=0.80, cab=(0.62, 0.62, 0.08), wheel=0.38, clearance=0.24),
    "sport":     dict(L=4.3, W=1.85, base_h=0.50, cab=(0.38, 0.40, -0.10), wheel=0.33, clearance=0.12),
}


def car(name="VEH_Auto", style="limousine", color="#C8141E", loc=(0, 0, 0), rot_z=0.0):
    s = STYLES[style]; col = collection(f"COL_{name}", collection("COL_Fahrzeuge"))
    root = bpy.data.objects.new(name, None); root.empty_display_type = "ARROWS"; col.objects.link(root)
    paint = materials.pbr(f"Lack_{name}", color, 0.18, coat=1.0)
    L, W = s["L"], s["W"]; r = s["wheel"]; z0 = s["clearance"]
    body = _box(f"{name}_Karosserie", (L, W, s["base_h"]), (0, 0, z0 + s["base_h"] / 2), paint, col, bevel=0.12)
    cl, ch, cx = s["cab"]
    cab = _box(f"{name}_Kabine", (L * cl, W * 0.86, ch), (L * cx, 0, z0 + s["base_h"] + ch / 2 - 0.02), paint, col, bevel=0.14)
    glass = materials.pbr("Autoglas", "#1C2733", 0.05, 0.6)
    win = _box(f"{name}_Scheiben", (L * cl * 0.98, W * 0.88, ch * 0.62), (L * cx, 0, z0 + s["base_h"] + ch * 0.48), glass, col, bevel=0.08)
    head = materials.emissive("Scheinwerfer", "#FFF4D6", 4.0); tail = materials.emissive("Ruecklicht", "#FF1A1A", 3.0)
    parts = [body, cab, win]
    for sx in (-1, 1):
        parts.append(_box(f"{name}_Scheinwerfer", (0.05, 0.32, 0.1), (-L / 2 - 0.0, sx * W * 0.32, z0 + s["base_h"] * 0.7), head, col))
        parts.append(_box(f"{name}_Ruecklicht", (0.05, 0.36, 0.09), (L / 2, sx * W * 0.32, z0 + s["base_h"] * 0.72), tail, col))
    wheels = []
    tire, rim = materials.get("Reifen"), materials.get("Metall_Stahl")
    for wx in (-L * 0.32, L * 0.32):
        for sy in (-1, 1):
            bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=r, radius2=r, depth=0.24)
            me = bpy.data.meshes.new(f"{name}_Rad"); bm.to_mesh(me); bm.free()
            for p in me.polygons:
                p.use_smooth = True
            wo = bpy.data.objects.new(me.name, me); col.objects.link(wo)
            wo.location = (wx, sy * (W / 2 - 0.08), r); wo.rotation_euler.x = math.pi / 2
            me.materials.append(tire)
            cap = _box(f"{name}_Felge", (r * 1.1, r * 1.1, 0.02), (0, 0, sy * 0.125), rim, col); cap.parent = wo
            wheels.append(wo)
    for o in parts + wheels:
        o.parent = root
    root.location = loc; root.rotation_euler.z = rot_z
    root["studio_rad_radius"] = r
    tag(root, typ="fahrzeug", steht=True)
    root["studio_raeder"] = [w.name for w in wheels]
    return root


def drive(car_root, f0, f1, start, end, ease=True):
    """Fährt von start nach end (x, y). Räder drehen sich passend zur Strecke.
    Das Auto zeigt mit der Front (-X lokal) in Fahrtrichtung."""
    a, b = Vector((*start, 0)), Vector((*end, 0))
    d = b - a; dist = d.length
    heading = math.atan2(d.y, d.x) + math.pi
    car_root.location = a; car_root.rotation_euler.z = heading
    car_root.keyframe_insert("location", frame=f0); car_root.keyframe_insert("rotation_euler", frame=f0)
    car_root.location = b
    car_root.keyframe_insert("location", frame=f1)
    r = car_root["studio_rad_radius"]
    turns = dist / r
    for wn in car_root["studio_raeder"]:
        w = bpy.data.objects[wn]
        w.rotation_euler.y = 0; w.keyframe_insert("rotation_euler", index=1, frame=f0)
        w.rotation_euler.y = -turns; w.keyframe_insert("rotation_euler", index=1, frame=f1)
    if not ease:
        from .util import fcurves_of
        for o in [car_root] + [bpy.data.objects[n] for n in car_root["studio_raeder"]]:
            for fc in fcurves_of(o):
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
