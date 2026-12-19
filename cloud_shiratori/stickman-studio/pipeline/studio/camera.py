"""Kamerapresets und Kamerabewegungen. Braucht bpy.

Eine Einstellung wird nicht ueber 'Abstand' beschrieben, sondern ueber das, was man sieht:
    ziel (Punkt, auf den die Kamera schaut), sichtbare Hoehe in Metern, Richtung, Hoehenwinkel, Schraeglage.
Daraus rechnet das Studio Kameraposition und -drehung aus. So bleibt eine Einstellung gleich,
egal welche Brennweite gewaehlt ist.
"""
import math

import bpy
from mathutils import Matrix, Vector

from .bl_utils import ensure_action, fcurves_of

SENSOR = 36.0

# Einstellungsgroessen fuer eine 1,60 m grosse Figur: sichtbare Bildhoehe (m) und Zielhoehe (m)
EINSTELLUNG = {
    "weit": {"hoehe": 7.0, "ziel_z": 1.2, "brennweite": 24},
    "totale": {"hoehe": 3.3, "ziel_z": 0.95, "brennweite": 28},
    "halbtotale": {"hoehe": 2.3, "ziel_z": 0.95, "brennweite": 32},
    "amerikanisch": {"hoehe": 1.65, "ziel_z": 1.10, "brennweite": 35},
    "nah": {"hoehe": 1.05, "ziel_z": 1.25, "brennweite": 40},
    "gross": {"hoehe": 0.68, "ziel_z": 1.34, "brennweite": 50},
    "detail": {"hoehe": 0.30, "ziel_z": 1.34, "brennweite": 60},
}

# Blickwinkel: richtung 0 = frontal von vorn, 90 = von der rechten Bildseite; hoehe = Grad ueber Augenhoehe
WINKEL = {
    "frontal": {"richtung": 0, "hoehe": 4},
    "dreiviertel_links": {"richtung": -32, "hoehe": 6},
    "dreiviertel_rechts": {"richtung": 32, "hoehe": 6},
    "seite": {"richtung": 80, "hoehe": 3},
    "frosch": {"richtung": 12, "hoehe": -18},
    "vogel": {"richtung": 10, "hoehe": 48},
    "draufsicht": {"richtung": 0, "hoehe": 82},
}

# Bewegungen: wie sich die Einstellung ueber die Dauer aendert (Faktoren/Deltas auf die Startwerte)
BEWEGUNG = {
    "ruhig_ran": {"hoehe_faktor": 0.93, "kurve": "LINEAR"},                 # langsames Heranfahren im Halten
    "ruhig_weg": {"hoehe_faktor": 1.08, "kurve": "LINEAR"},
    "schub_ran": {"hoehe_faktor": 0.45, "kurve": "AUSKLINGEN"},             # schneller Ruck nach vorn, klingt aus
    "rueckzug": {"hoehe_faktor": 2.6, "kurve": "AUSKLINGEN"},
    "umkreisen": {"richtung_delta": 28, "kurve": "LINEAR"},
    "schwenk_reissen": {"richtung_delta": 85, "kurve": "AUSKLINGEN"},
    "kippen": {"rollen_delta": 9, "kurve": "AUSKLINGEN"},
}


def add_camera(name="CAM_haupt", lens=35.0, collection=None):
    data = bpy.data.cameras.new(name)
    data.lens = lens
    data.sensor_width = SENSOR
    data.sensor_fit = "AUTO"   # Hochformat: die 36 mm liegen auf der Bildhoehe
    data.clip_start, data.clip_end = 0.05, 2000.0
    ob = bpy.data.objects.new(name, data)
    (collection or bpy.context.scene.collection).objects.link(ob)
    ob.rotation_mode = "QUATERNION"
    return ob


def solve(target, visible_height, richtung=0.0, hoehe=4.0, rollen=0.0, lens=35.0):
    """Kameraposition und -drehung fuer eine Einstellung. Gibt (location, quaternion) zurueck."""
    target = Vector(target)
    dist = visible_height * lens / SENSOR
    az, el = math.radians(richtung), math.radians(hoehe)
    offset = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist
    loc = target + offset
    quat = (target - loc).to_track_quat("-Z", "Y")
    if rollen:
        quat = quat @ Matrix.Rotation(math.radians(rollen), 4, "Z").to_quaternion()
    return loc, quat


def set_shot(cam, target, visible_height, richtung=0.0, hoehe=4.0, rollen=0.0, lens=None, frame=None,
             focus=True, fstop=None):
    lens = lens or cam.data.lens
    loc, quat = solve(target, visible_height, richtung, hoehe, rollen, lens)
    prev = cam.rotation_quaternion.copy()
    cam.location, cam.data.lens = loc, lens
    if frame is not None and prev.dot(quat) < 0:   # kuerzesten Drehweg nehmen, sonst dreht die Kamera durch
        quat.negate()
    cam.rotation_quaternion = quat
    if focus:
        cam.data.dof.use_dof = True
        # Scharfgestellt wird auf die der Kamera zugewandte Seite der Figur, nicht auf ihre Mitte
        cam.data.dof.focus_distance = max(0.2, (Vector(target) - loc).length - 0.18)
        # Die Figur muss in jeder Groesse komplett scharf sein, nur der Hintergrund wird weich.
        # Je naeher die Kamera, desto kleiner die Schaerfentiefe -> dort staerker abblenden.
        cam.data.dof.aperture_fstop = fstop or (22.0 if visible_height < 0.8 else 14.0 if visible_height < 1.3
                                                else 9.0 if visible_height < 2.0 else 8.0)
    if frame is not None:
        ensure_action(cam, "ACT_kamera")
        ensure_action(cam.data, "ACT_kamera_optik")
        cam.keyframe_insert("location", frame=frame)
        cam.keyframe_insert("rotation_quaternion", frame=frame)
        cam.data.keyframe_insert("lens", frame=frame)
        cam.data.dof.keyframe_insert("focus_distance", frame=frame)
        cam.data.dof.keyframe_insert("aperture_fstop", frame=frame)
    return loc, quat


def shot(cam, subject_xy=(0, 0), einstellung="amerikanisch", winkel="frontal", frame=None, **over):
    e, w = EINSTELLUNG[einstellung], WINKEL[winkel]
    target = (subject_xy[0], subject_xy[1], over.pop("ziel_z", e["ziel_z"]))
    return set_shot(cam, target, over.pop("sichtbare_hoehe", e["hoehe"]), over.pop("richtung", w["richtung"]),
                    over.pop("hoehe", w["hoehe"]), over.pop("rollen", 0.0), over.pop("brennweite", e["brennweite"]),
                    frame=frame)


def move(cam, f0, f1, subject_xy=(0, 0), einstellung="amerikanisch", winkel="frontal", bewegung="ruhig_ran"):
    """Bewegte Einstellung zwischen Bild f0 und f1. Zwischenbilder werden gesetzt, damit die Bahn rund bleibt."""
    e, w, b = EINSTELLUNG[einstellung], WINKEL[winkel], BEWEGUNG[bewegung]
    steps = max(2, min(8, (f1 - f0) // 6))
    for i in range(steps + 1):
        t = i / steps
        k = 1 - (1 - t) ** 3 if b["kurve"] == "AUSKLINGEN" else t   # Ruck am Anfang, dann ausklingen
        h = e["hoehe"] * (1 + (b.get("hoehe_faktor", 1.0) - 1) * k)
        set_shot(cam, (subject_xy[0], subject_xy[1], e["ziel_z"]), h, w["richtung"] + b.get("richtung_delta", 0) * k,
                 w["hoehe"], b.get("rollen_delta", 0) * k, e["brennweite"], frame=round(f0 + (f1 - f0) * t))
    for idb in (cam, cam.data):
        for fc in fcurves_of(idb):
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
            fc.update()


def smooth(cam):
    """Weiche Kurven fuer alle Kamerawerte (nach dem Setzen der Einstellungen aufrufen)."""
    for idb in (cam, cam.data):
        for fc in fcurves_of(idb):
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
            fc.update()


def hard_cut(cam, frame):
    """Harter Schnitt: Kurven am Schnittbild auf 'konstant' stellen, damit nichts zwischen zwei Einstellungen gleitet."""
    for idb in (cam, cam.data):
        for fc in fcurves_of(idb):
            for kp in fc.keyframe_points:
                if round(kp.co[0]) == frame - 1:
                    kp.interpolation = "CONSTANT"
            fc.update()
    marker = bpy.context.scene.timeline_markers.new(f"SCHNITT_{frame}", frame=frame)
    return marker
