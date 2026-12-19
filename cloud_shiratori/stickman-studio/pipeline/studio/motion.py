"""Bewegungsbibliothek: prozedurale, wiederverwendbare Bewegungen fuer das Studio-Skelett. Braucht bpy.

Alle Figuren haben dasselbe Skelett (gleiche Knochennamen). Eine Bewegung, die hier erzeugt wird,
passt deshalb auf jede Figur. Regeln aus der Referenzanalyse:
- Koerper wippt und schwankt staendig leicht (nie ein eingefrorenes Bild).
- Gehen: schnelle, kurze Schritte (ein Zyklus ca. 0,45-0,55 s), Rumpf bleibt starr und kippt nur.
- Mimik und Mund wechseln hart zwischen fertigen Formen, im Sprechen alle 2-3 Bilder.
- Betonung durch kurzes Stauchen/Strecken des Kopfes.

Achsen: Alle Steuerknochen zeigen nach oben. Lokal x = rechts/links (Welt X), lokal y = hoch (Welt Z),
lokal z = nach vorn (Welt -Y, Blickrichtung der Figur).
"""
import math
import random

import bpy

from . import face as facelib
from .bl_utils import fcurves_of, new_action, set_interpolation

SIDES = ("L", "R")
SPRECH_MUENDER = ["offen_klein", "offen_mittel", "linie", "offen_gross", "zaehne", "offen_mittel", "linie"]


def _loc(pb, frame, rechts=0.0, hoch=0.0, vor=0.0):
    pb.location = (rechts, hoch, vor)
    pb.keyframe_insert("location", frame=frame)


def _rot(pb, frame, nicken=0.0, drehen=0.0, kippen=0.0):
    """Grad. nicken + = nach vorn, drehen + = nach links (aus Sicht der Figur), kippen + = zur rechten Schulter."""
    pb.rotation_euler = (math.radians(nicken), math.radians(drehen), math.radians(kippen))
    pb.keyframe_insert("rotation_euler", frame=frame)


def _finish(rig, cyclic=False):
    for fc in fcurves_of(rig):
        # Nur Knochen weichzeichnen. Der Weg der ganzen Figur (travel) bleibt gleichmaessig schnell,
        # sonst passen Schritte und Strecke nicht mehr zusammen und die Fuesse rutschen.
        if '["face"]["' in fc.data_path or not fc.data_path.startswith("pose.bones"):
            continue
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"
        if cyclic and not any(m.type == "CYCLES" for m in fc.modifiers):
            fc.modifiers.new("CYCLES")
        fc.update()
    set_interpolation(rig, "CONSTANT", path_contains='["face"]["')


def reset_pose(rig):
    for pb in rig.pose.bones:
        pb.location, pb.rotation_euler, pb.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)


def idle_keys(rig, f0, f1, cycle=60, staerke=1.0, schritt_bilder=5):
    """Ruhestand (atmen, leicht schwanken) als Schluesselbilder von f0 bis f1 in die aktuelle Bewegung schreiben."""
    pb = rig.pose.bones
    frames = list(range(f0, f1, schritt_bilder)) + [f1]
    for f in frames:
        t = 2 * math.pi * (f - f0) / cycle
        _loc(pb["hips"], f, hoch=0.007 * staerke * math.sin(t))
        _rot(pb["torso"], f, nicken=1.2 * staerke * math.sin(t + 0.6), kippen=0.8 * staerke * math.sin(t))
        _rot(pb["head"], f, nicken=1.5 * staerke * math.sin(2 * t + 0.4), kippen=2.2 * staerke * math.sin(t + 1.2))
        for s, side in zip((1, -1), SIDES):
            _loc(pb[f"ik_hand.{side}"], f, rechts=0.006 * s * math.sin(t), vor=0.012 * staerke * math.sin(t + s))
            _loc(pb[f"ik_foot.{side}"], f)
            _rot(pb[f"ik_foot.{side}"], f)


def walk_keys(rig, f0, f1, cycle=16, schritt=0.26, hub=0.075):
    """Gehen auf der Stelle als Schluesselbilder von f0 bis f1 (ein Zyklus = zwei Schritte)."""
    pb = rig.pose.bones
    for f in range(f0, f1 + 1):
        p = ((f - f0) / cycle) % 1.0
        for k, side in enumerate(SIDES):
            q = (p + 0.5 * k) % 1.0
            if q < 0.5:   # Standphase: Fuss am Boden, wandert nach hinten
                vor, hoch, kipp = schritt / 2 - schritt * (q / 0.5), 0.0, 0.0
            else:         # Schwungphase: Fuss hebt ab und schwingt nach vorn
                u = (q - 0.5) / 0.5
                vor, hoch, kipp = -schritt / 2 + schritt * u, hub * math.sin(math.pi * u), -18 * math.sin(math.pi * u)
            _loc(pb[f"ik_foot.{side}"], f, hoch=hoch, vor=vor)
            _rot(pb[f"ik_foot.{side}"], f, nicken=kipp)
            # Arm schwingt gegengleich zum Bein der gleichen Seite
            _loc(pb[f"ik_hand.{side}"], f, vor=-0.10 * math.cos(2 * math.pi * q), hoch=0.02 * abs(math.sin(2 * math.pi * q)))
        _loc(pb["hips"], f, hoch=-0.014 * math.cos(4 * math.pi * p) - 0.012)
        _rot(pb["torso"], f, nicken=4.0, kippen=2.2 * math.sin(2 * math.pi * p))
        _rot(pb["head"], f, nicken=-2.0 + 1.5 * math.cos(4 * math.pi * p), kippen=-1.6 * math.sin(2 * math.pi * p))


def settle(rig, frame, dauer=5):
    """Nach dem Gehen in den geraden Stand zurueck: alle Steuerknochen in 'dauer' Bildern auf null."""
    pb = rig.pose.bones
    for name in ("hips", "torso", "head", "ik_hand.L", "ik_hand.R", "ik_foot.L", "ik_foot.R"):
        _loc(pb[name], frame + dauer)
        _rot(pb[name], frame + dauer)


def idle(rig, name="ACT_ruhe", start=1, cycle=60, staerke=1.0):
    """Bibliotheks-Bewegung: ein Zyklus Ruhestand, endlos wiederholbar."""
    new_action(rig, name)
    idle_keys(rig, start, start + cycle, cycle, staerke)
    _finish(rig, cyclic=True)
    return rig.animation_data.action


def walk(rig, name="ACT_gehen", start=1, cycle=16, schritt=0.26, hub=0.075):
    """Bibliotheks-Bewegung: ein Zyklus Gehen auf der Stelle. Der Weg durch die Szene kommt ueber travel()."""
    act = new_action(rig, name)
    walk_keys(rig, start, start + cycle, cycle, schritt, hub)
    _finish(rig, cyclic=True)
    act["studio_meter_pro_zyklus"] = 2 * schritt
    act["studio_bilder_pro_zyklus"] = cycle
    return act


def frames_for_distance(distance, cycle=16, schritt=0.26):
    """Wie viele Bilder ein Weg dauern muss, damit die Fuesse nicht rutschen."""
    return max(2, round(distance / (2 * schritt) * cycle))


def walk_to(rig, f0, von, nach, cycle=16, schritt=0.26, hub=0.075):
    """Figur geht ab Bild f0 Richtung 'nach' und bleibt dort sauber stehen. Gibt das Bild zurueck, ab dem sie steht.

    Damit kein Fuss rutscht, wird der Startpunkt entlang der Strecke so verschoben, dass der Weg genau zu einer
    Schrittzahl passt, bei der ein Fuss mittig unter dem Koerper steht und der andere gerade in der Luft ist.
    """
    dx, dy = nach[0] - von[0], nach[1] - von[1]
    dist = math.hypot(dx, dy)
    half, quarter = cycle // 2, cycle // 4
    n = max(quarter, round((dist * cycle / (2 * schritt) - quarter) / half) * half + quarter)
    real = n * 2 * schritt / cycle
    start = (nach[0] - dx / dist * real, nach[1] - dy / dist * real)
    walk_keys(rig, f0, f0 + n, cycle, schritt, hub)
    travel(rig, f0, f0 + n, start, nach)
    settle(rig, f0 + n, 4)
    return f0 + n + 4


def travel(rig, f0, f1, von, nach, ausrichten=True):
    """Weg durch die Szene: bewegt das ganze Skelett-Objekt geradlinig von -> nach (x, y) und dreht es in Laufrichtung."""
    dx, dy = nach[0] - von[0], nach[1] - von[1]
    if ausrichten and (abs(dx) + abs(dy)) > 1e-6:
        rig.rotation_euler = (0, 0, math.atan2(dx, -dy))   # Figur blickt in Ruhe nach -Y
        rig.keyframe_insert("rotation_euler", frame=f0)
    for f, (x, y) in ((f0, von), (f1, nach)):
        rig.location = (x, y, 0)
        rig.keyframe_insert("location", frame=f)
    for fc in fcurves_of(rig):
        if fc.data_path == "location":
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
            fc.update()
    return math.hypot(dx, dy)


def walk_frames_for(distance, action):
    """Wie viele Bilder der Weg dauern muss, damit die Fuesse nicht rutschen."""
    return max(2, round(distance / action["studio_meter_pro_zyklus"] * action["studio_bilder_pro_zyklus"]))


def talk(rig, f0, f1, seed=1, ruhe="laecheln"):
    """Sprechen ohne Lautanalyse: Mundformen wechseln alle 2-3 Bilder (wie in den Referenzen)."""
    rnd = random.Random(seed)
    f, last = f0, None
    while f < f1:
        m = rnd.choice([x for x in SPRECH_MUENDER if x != last])
        facelib.set_face(rig, frame=f, mund=m)
        last = m
        f += rnd.choice((2, 2, 3))
    facelib.set_face(rig, frame=f1, mund=ruhe)


def lipsync(rig, visemes, fps=30, offset=0, ruhe="laecheln"):
    """Lippenbewegung aus einer Lautliste [{'t': Sekunde, 'laut': 'A'|'E'|...}] (siehe tools/visemes.py)."""
    last_frame = None
    for v in visemes:
        frame = round(v["t"] * fps) + offset
        if frame == last_frame:
            continue
        facelib.set_face(rig, frame=frame, mund=facelib.VISEME.get(v["laut"], "linie"))
        last_frame = frame
    if visemes:
        facelib.set_face(rig, frame=round(visemes[-1]["t"] * fps) + offset + 4, mund=ruhe)


def blink(rig, f0, f1, seed=1, offen="punkt"):
    """Blinzeln: alle 1,7-3,7 s die Augen fuer 3 Bilder schliessen."""
    rnd = random.Random(seed)
    f = f0 + rnd.randint(20, 70)
    while f < f1 - 4:
        facelib.set_face(rig, frame=f, augen="zu")
        facelib.set_face(rig, frame=f + 3, augen=offen)
        f += rnd.randint(50, 110)


def squash(rig, frame, staerke=0.16):
    """Betonung: Kopf fuer 2 Bilder breit/flach, dann kurz lang/schmal, dann normal (Stauchen und Strecken)."""
    pb = rig.pose.bones["head"]
    for f, (sx, sy) in ((frame - 1, (1, 1)), (frame + 1, (1 + staerke, 1 - staerke)),
                        (frame + 4, (1 - staerke * 0.45, 1 + staerke * 0.45)), (frame + 8, (1, 1))):
        pb.scale = (sx, sy, sx)
        pb.keyframe_insert("scale", frame=f)


def arm_heben(rig, side, f0, halten=20, hoehe=0.62, vor=0.22, seitlich=0.10):
    """Arm hoch (zeigen, winken, gruessen) und nach 'halten' Bildern wieder zurueck."""
    pb = rig.pose.bones[f"ik_hand.{side}"]
    s = 1 if side == "L" else -1
    _loc(pb, f0, 0, 0, 0)
    _loc(pb, f0 + 5, rechts=s * seitlich, hoch=hoehe, vor=vor)
    _loc(pb, f0 + 5 + halten, rechts=s * seitlich, hoch=hoehe, vor=vor)
    _loc(pb, f0 + 11 + halten, 0, 0, 0)


def face_to_camera(rig, cam, anteil=0.45):
    """Gesicht dreht sich ein Stueck zur Kamera mit (wie in den Referenzen: das Gesicht 'rutscht' ueber den Kopf)."""
    pb = rig.pose.bones["face"]
    con = pb.constraints.get("Zur_Kamera") or pb.constraints.new("DAMPED_TRACK")
    con.name = "Zur_Kamera"
    con.target = cam
    con.track_axis = "TRACK_Z"   # lokal z des Knochens = Blickrichtung des Gesichts
    con.influence = anteil
    return con


def apply_action(rig, action):
    """Eine Bewegung aus der Bibliothek auf eine (andere) Figur legen."""
    if rig.animation_data is None:
        rig.animation_data_create()
    rig.animation_data.action = action
    slots = getattr(action, "slots", None)
    if slots:
        try:
            rig.animation_data.action_slot = slots[0]
        except (TypeError, AttributeError) as exc:
            print(f"[motion] Slot konnte nicht gesetzt werden: {exc}")
    return action


def finish(rig, cyclic=False):
    """Nach dem Setzen aller Schluesselbilder aufrufen: weiche Kurven fuer den Koerper, harte Wechsel fuer das Gesicht."""
    _finish(rig, cyclic)
