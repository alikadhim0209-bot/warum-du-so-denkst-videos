"""Objektbibliothek (Requisiten). [REF] Häufig in den Referenzen: Handy, Tisch, Stuhl, Tür,
Wanduhr, Lampe, Kiste, Schild, Bildschirm. Alle Requisiten bekommen eine Kontur wie die Figuren,
wenn outline=True (für Requisiten im Vordergrund empfohlen), und das Tag studio_steht für die QA.
"""
import math

import bmesh
import bpy

from . import config, materials
from .character import add_outline
from .environment import _box
from .util import collection, tag

OUT = config.CHAR["kontur_m"] * 0.6


def _col():
    return collection("COL_Requisiten")


def phone(name="PRP_Handy", loc=(0, 0, 1.0), screen_hex="#3D7BFF", outline=True):
    """Smartphone 7,2 x 15 cm. Bildschirm als eigenes Teil (Material austauschbar, z.B. Bild/Video)."""
    col = _col()
    body = _box(name, (0.072, 0.009, 0.150), loc, materials.get("Plastik_Schwarz"), col, bevel=0.006)
    scr = _box(f"{name}_Bildschirm", (0.064, 0.001, 0.138), (0, -0.0047, 0), materials.emissive(f"Bildschirm_{name}", screen_hex, 1.8), col)
    scr.parent = body
    if outline:
        add_outline(body, OUT * 0.5)
    return body


def table(name="PRP_Tisch", loc=(0, 0, 0), w=1.4, d=0.8, h=0.75, mat="Holz_Hell", outline=False):
    col = _col()
    top = _box(name, (w, d, 0.05), (loc[0], loc[1], loc[2] + h - 0.025), materials.get(mat), col, bevel=0.01)
    for sx in (-1, 1):
        for sy in (-1, 1):
            leg = _box(f"{name}_Bein", (0.06, 0.06, h - 0.05), (sx * (w / 2 - 0.08), sy * (d / 2 - 0.08), -(h - 0.05) / 2 - 0.025), materials.get(mat), col)
            leg.parent = top
    if outline:
        add_outline(top, OUT)
    tag(top, steht=True)
    return top


def chair(name="PRP_Stuhl", loc=(0, 0, 0), rot_z=0.0, mat="Holz_Dunkel"):
    col = _col()
    seat = _box(name, (0.45, 0.45, 0.05), (loc[0], loc[1], loc[2] + 0.45), materials.get(mat), col, bevel=0.01)
    back = _box(f"{name}_Lehne", (0.45, 0.05, 0.5), (0, 0.2, 0.27), materials.get(mat), col, bevel=0.01); back.parent = seat
    for sx in (-1, 1):
        for sy in (-1, 1):
            leg = _box(f"{name}_Bein", (0.04, 0.04, 0.43), (sx * 0.19, sy * 0.19, -0.24), materials.get(mat), col); leg.parent = seat
    seat.rotation_euler.z = rot_z
    tag(seat, steht=True)
    return seat


def door(name="PRP_Tuer", loc=(0, 0, 0), w=0.95, h=2.1, color="#7A4E2D"):
    col = _col()
    d = _box(name, (w, 0.05, h), (loc[0], loc[1], loc[2] + h / 2), materials.pbr(f"Tuer_{name}", color, 0.6), col, bevel=0.01)
    knob = _box(f"{name}_Griff", (0.1, 0.05, 0.03), (w * 0.38, -0.05, -0.05), materials.get("Metall_Gold"), col); knob.parent = d
    tag(d, steht=True)
    return d


def wall_clock(name="PRP_Wanduhr", loc=(0, 0, 2.2), radius=0.22):
    """[REF Japan-Job: tickende Uhr] Ziffernblatt + Zeiger (Zeiger einzeln animierbar: rotation_euler.y)."""
    col = _col()
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=radius, radius2=radius, depth=0.05)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    face_o = bpy.data.objects.new(name, me); col.objects.link(face_o)
    face_o.location = loc; face_o.rotation_euler.x = math.pi / 2
    me.materials.append(materials.pbr("Uhr_Rahmen", "#C8312B", 0.4))
    dial = _box(f"{name}_Blatt", (radius * 1.7, radius * 1.7, 0.002), (0, 0, 0.026), materials.get("Plastik_Weiss"), col); dial.parent = face_o
    hands = []
    for i, (ln, wd) in enumerate(((radius * 0.55, 0.018), (radius * 0.8, 0.012))):
        hnd = _box(f"{name}_Zeiger{i}", (wd, ln, 0.004), (0, ln / 2, 0.03), materials.get("Plastik_Schwarz"), col)
        hnd.parent = face_o; hands.append(hnd)
    add_outline(face_o, OUT)
    return face_o, hands


def hanging_lamp(name="LGT_Haengelampe", loc=(0, 0, 2.6), color_hex="#FFC782", power=250):
    """Hängelampe, Licht zeigt nach unten (Lektion aus Dunkle_Akte: kein Rahmen um Lampen)."""
    col = _col()
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=32, radius1=0.22, radius2=0.06, depth=0.2)
    me = bpy.data.meshes.new(f"PRP_{name}_Schirm"); bm.to_mesh(me); bm.free()
    shade = bpy.data.objects.new(me.name, me); col.objects.link(shade); shade.location = loc
    me.materials.append(materials.pbr("Lampenschirm", "#2E3A2C", 0.5))
    bulb = _box(f"PRP_{name}_Birne", (0.06, 0.06, 0.06), (0, 0, -0.09), materials.get("Licht_Warm"), col); bulb.parent = shade
    ld = bpy.data.lights.new(name, "SPOT"); ld.energy = power; ld.spot_size = math.radians(95); ld.spot_blend = 0.6
    from .util import hex_rgba
    ld.color = hex_rgba(color_hex)[:3]
    lo = bpy.data.objects.new(name, ld); col.objects.link(lo); lo.location = (loc[0], loc[1], loc[2] - 0.12)  # zeigt nach -Z
    return shade, lo


def crate(name="PRP_Kiste", loc=(0, 0, 0), size=0.6):
    col = _col()
    c = _box(name, (size, size, size), (loc[0], loc[1], loc[2] + size / 2), materials.get("Holz_Hell"), col, bevel=0.015)
    tag(c, steht=True)
    return c


def sign(name="PRP_Schild", text="SCHILD", loc=(0, 0, 2.0), w=1.6, h=0.5, bg="#2E5E3E", fg="#F4F1E8"):
    """Schild mit Text (deutsche Beschriftung!)."""
    col = _col()
    board = _box(name, (w, 0.05, h), loc, materials.pbr(f"Schild_{name}", bg, 0.6), col, bevel=0.01)
    cu = bpy.data.curves.new(f"{name}_Text", "FONT"); cu.body = text; cu.align_x = "CENTER"; cu.align_y = "CENTER"
    cu.size = h * 0.45; cu.extrude = 0.004
    t = bpy.data.objects.new(f"{name}_Text", cu); col.objects.link(t)
    t.rotation_euler.x = math.pi / 2; t.location = (0, -0.03, 0); t.parent = board
    cu.materials.append(materials.pbr(f"Schrift_{name}", fg, 0.5))
    return board
