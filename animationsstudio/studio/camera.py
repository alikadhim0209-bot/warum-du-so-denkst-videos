"""Kamerapresets [REF]: Kamera fast nie still. Gemessen in den Referenzen:
Push-ins/Zooms in ~40-60 % der Einstellungen, Schwenks/Neigungen, Rollen bis ±20°,
Reißschwenks mit starker Bewegungsunschärfe, leichtes Wackeln, viele Untersichten.

Einstellungsgrößen (shot_size) beziehen sich auf die Figur, die Kamera wird so platziert,
dass die Figur im 9:16-Bild richtig sitzt (Kopf im oberen Drittel, Untertitelzone frei).
"""
import math
import random

import bpy
from mathutils import Vector

from .util import collection, fcurves_of, key

SENSOR_H_MM = 36.0       # vertikale Sensorhöhe (Hochformat wie Vollformat-Langseite)

# sichtbare Höhe als Vielfaches der Figurhöhe, Ankerpunkt (Anteil Figurhöhe), Ankerlage im Bild (0=oben, 1=unten), Brennweite, Blende
SHOT_SIZES = {
    "TOTALE":       dict(visible=3.2,  anchor=0.50, frame_y=0.55, lens=24, fstop=8.0),
    "HALBTOTALE":   dict(visible=1.45, anchor=0.55, frame_y=0.50, lens=28, fstop=5.6),
    "AMERIKANISCH": dict(visible=0.95, anchor=0.66, frame_y=0.45, lens=35, fstop=4.0),
    "HALBNAH":      dict(visible=0.66, anchor=0.78, frame_y=0.42, lens=40, fstop=2.8),
    "NAH":          dict(visible=0.46, anchor=0.86, frame_y=0.40, lens=50, fstop=2.2),
    "GROSS":        dict(visible=0.30, anchor=0.875, frame_y=0.42, lens=70, fstop=2.0),
    "DETAIL":       dict(visible=0.12, anchor=0.875, frame_y=0.45, lens=85, fstop=2.0),
}
ANGLES = {                 # Kamerahöhe als Anteil der Figurhöhe
    "AUGENHOEHE": 0.875, "FROSCH": 0.18, "LEICHT_UNTEN": 0.55, "VOGEL": 1.9, "TOP_DOWN": None,
}


def vfov(cam):
    return 2 * math.atan(cam.data.sensor_height / 2 / cam.data.lens)


def add_camera(cname="CAM_Haupt", lens=35, scene=None):
    sc = scene or bpy.context.scene
    cd = bpy.data.cameras.new(cname)
    cd.lens = lens; cd.sensor_fit = "VERTICAL"; cd.sensor_height = SENSOR_H_MM; cd.sensor_width = SENSOR_H_MM * 9 / 16
    cd.clip_start = 0.05; cd.clip_end = 500
    cam = bpy.data.objects.new(cname, cd)
    collection("COL_Kameras").objects.link(cam)
    sc.camera = cam
    return cam


def aim(cam, target, roll_deg=0.0):
    d = Vector(target) - cam.location
    q = d.to_track_quat("-Z", "Y")
    cam.rotation_mode = "XYZ"
    cam.rotation_euler = q.to_euler()
    if roll_deg:
        cam.rotation_euler.rotate_axis("Z", math.radians(roll_deg))


def frame_character(cam, char, size="HALBTOTALE", angle="AUGENHOEHE", yaw_deg=0.0, lens=None, roll_deg=0.0, dof=True, offset_x=0.0):
    """Platziert die Kamera für eine Einstellungsgröße. yaw_deg: 0 = frontal, 90 = von rechts der Figur.
    Gibt (Position, Zielpunkt) zurück – nützlich als Start für Kamerafahrten."""
    s = SHOT_SIZES[size]; H = char.m["H"]
    cam.data.lens = lens or s["lens"]
    vis = s["visible"] * H
    dist = vis / (2 * math.tan(vfov(cam) / 2))
    rig = char.rig
    base = rig.matrix_world.translation.copy()
    fwd = (rig.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized()
    anchor = base + Vector((0, 0, s["anchor"] * H))
    # Ankerlage im Bild: Ziel so verschieben, dass der Anker bei frame_y sitzt
    shift = (s["frame_y"] - 0.5) * vis
    yaw = math.radians(yaw_deg)
    dir_h = Vector((fwd.x * math.cos(yaw) - fwd.y * math.sin(yaw), fwd.x * math.sin(yaw) + fwd.y * math.cos(yaw), 0)).normalized()
    if angle == "TOP_DOWN":
        cam.location = anchor + Vector((0, 0, dist))
        aim(cam, anchor + dir_h * 0.001, roll_deg)
        target = anchor
    else:
        cam_h = ANGLES[angle] * H
        cam.location = base + dir_h * dist + Vector((0, 0, cam_h))
        screen_right = Vector((0, 0, 1)).cross(dir_h).normalized()
        # offset_x: Anteil der Bildbreite; +0.2 = Figur sitzt 20 % rechts der Mitte
        target = anchor + Vector((0, 0, shift)) - screen_right * (offset_x * vis * 9 / 16)
        # Abstand entlang der Blickrichtung korrigieren, damit Höhe stimmt
        cam.location = target + (cam.location - target).normalized() * dist
        aim(cam, target, roll_deg)
    if dof:
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop = s["fstop"]
        cam.data.dof.focus_distance = (cam.location - anchor).length
    return cam.location.copy(), target


def frame_group(cam, chars, frame=None, angle="LEICHT_UNTEN", yaw_deg=0.0, lens=28.0, margin=1.3, dof=True):
    """Zwei oder mehr Figuren gemeinsam einrahmen (Dialog-Einstellung).
    frame: Frame, an dem die Positionen gemessen werden (z.B. Ende eines Gangs).
    yaw_deg: 0 = Kamera schaut nach +Y (von vorne auf Figuren, die nach -Y schauen).
    margin: Luft um die Gruppe; 1,3 lässt Platz für einen Push-in von ca. 20 %."""
    sc = bpy.context.scene
    keep = sc.frame_current
    if frame is not None:
        sc.frame_set(frame)
    pts = [c.rig.matrix_world @ c.rig.pose.bones["root"].head for c in chars]
    if frame is not None:
        sc.frame_set(keep)
    H = max(c.m["H"] for c in chars)
    center = sum(pts, Vector()) / len(pts)
    yaw = math.radians(yaw_deg)
    view = Vector((math.sin(yaw), math.cos(yaw), 0.0))
    right = view.cross(Vector((0, 0, 1))).normalized()
    xs = [(p - center).dot(right) for p in pts]
    width = (max(xs) - min(xs)) + 0.40 * H                   # plus Körperbreite
    height = 1.18 * H
    cam.data.lens = lens
    vf = vfov(cam)
    hf = 2 * math.atan(math.tan(vf / 2) * 9 / 16)
    dist = max(width * margin / (2 * math.tan(hf / 2)), height * margin / (2 * math.tan(vf / 2)))
    target = center + right * ((max(xs) + min(xs)) / 2) + Vector((0, 0, 0.52 * H))
    cam.location = target - view * dist + Vector((0, 0, ANGLES.get(angle, 0.55) * H - 0.52 * H))
    cam.location = target + (cam.location - target).normalized() * dist
    aim(cam, target)
    if dof:
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop = 5.6
        cam.data.dof.focus_distance = dist
    return cam.location.copy(), target


# ---------------------------------------------------------------------------------
# Kamerabewegungen (alle mit weichem Ein-/Ausklang)
# ---------------------------------------------------------------------------------
def _key_tf(cam, frame):
    key(cam, "location", frame); key(cam, "rotation_euler", frame)


def push_in(cam, f0, f1, amount=0.25):
    """Fahrt auf das Motiv zu. amount = Anteil der Entfernung (0.25 = 25 % näher). [REF häufigste Bewegung]"""
    _key_tf(cam, f0)
    fwd = cam.matrix_world.to_3x3() @ Vector((0, 0, -1))
    dist = cam.data.dof.focus_distance if cam.data.dof.use_dof else 3.0
    cam.location = cam.location + fwd * dist * amount
    if cam.data.dof.use_dof:
        cam.data.dof.keyframe_insert("focus_distance", frame=f0)
        cam.data.dof.focus_distance = dist * (1 - amount)
        cam.data.dof.keyframe_insert("focus_distance", frame=f1)
    _key_tf(cam, f1)


def pull_out(cam, f0, f1, amount=0.25):
    push_in(cam, f0, f1, -amount)


def orbit(cam, f0, f1, center, degrees=25.0, steps=6):
    """Bogenfahrt um einen Punkt."""
    c = Vector(center)
    v = cam.location - c
    for i in range(steps + 1):
        a = math.radians(degrees) * i / steps
        rv = Vector((v.x * math.cos(a) - v.y * math.sin(a), v.x * math.sin(a) + v.y * math.cos(a), v.z))
        cam.location = c + rv
        aim(cam, c)
        _key_tf(cam, round(f0 + (f1 - f0) * i / steps))


def crane(cam, f0, f1, dz=1.0, look_at=None):
    _key_tf(cam, f0)
    cam.location.z += dz
    if look_at is not None:
        aim(cam, look_at)
    _key_tf(cam, f1)


def pan(cam, f0, f1, degrees=20.0):
    _key_tf(cam, f0)
    cam.rotation_euler.z += math.radians(degrees)
    _key_tf(cam, f1)


def tilt(cam, f0, f1, degrees=15.0):
    _key_tf(cam, f0)
    cam.rotation_euler.rotate_axis("X", math.radians(degrees))
    _key_tf(cam, f1)


def roll(cam, f0, f1, degrees=8.0):
    _key_tf(cam, f0)
    cam.rotation_euler.rotate_axis("Z", math.radians(degrees))
    _key_tf(cam, f1)


def whip_pan(cam, f_center, degrees=70.0, frames=6):
    """Reißschwenk als Übergang [REF]: sehr schnelle Drehung, Bewegungsunschärfe erledigt den Rest."""
    f0, f1 = f_center - frames // 2, f_center + frames // 2
    _key_tf(cam, f0)
    cam.rotation_euler.z += math.radians(degrees)
    _key_tf(cam, f1)


def crash_zoom(cam, f0, f1, factor=2.2):
    """Schneller Zoom (Brennweite) für komische Betonung."""
    cam.data.keyframe_insert("lens", frame=f0)
    cam.data.lens *= factor
    cam.data.keyframe_insert("lens", frame=f1)


def shake(cam, strength=0.6, speed=1.0, seed=1):
    """Leichtes Handkamera-Wackeln über Noise-Modifier auf den Rotationskurven. strength in Grad."""
    if not cam.animation_data or not cam.animation_data.action:
        _key_tf(cam, bpy.context.scene.frame_start)
    rnd = random.Random(seed)
    for fc in fcurves_of(cam):
        if fc.data_path == "rotation_euler":
            m = fc.modifiers.new("NOISE")
            m.scale = 18.0 / max(0.1, speed); m.strength = math.radians(strength) * (1.0 if fc.array_index != 1 else 0.4)
            m.phase = rnd.uniform(0, 100); m.depth = 1
