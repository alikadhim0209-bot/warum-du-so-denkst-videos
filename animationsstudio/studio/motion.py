"""Bewegungsbibliothek: prozedurale, wiederverwendbare Animationen für Studio-Figuren.

Alle Funktionen setzen Keyframes auf das Rig einer Figur (character.Character) und sind
deterministisch (gleicher seed = gleiche Bewegung). Bewegungen lassen sich hintereinander
und übereinander legen (z.B. walk + talk), weil sie unterschiedliche Steuerknochen benutzen.

Steuerknochen: root (Position/Richtung), body (Wippen/Neigen), head (Nicken/Drehen),
foot_ik.L/R (Füße), hand_ik.L/R (Hände). Gesicht: rig["augen"|"brauen"|"mund"].
[REF] Gang: ruhig, Strichbeine wechseln, leichtes Wippen; Sprechen: Mundformen wechseln
etwa alle 0,1-0,2 s, Kopf nickt/kippt leicht, Gesten mit den Strich-Armen.
"""
import math
import random

import bpy
from mathutils import Matrix, Vector

from . import face
from .util import fcurves_of, key


# ---------------------------------------------------------------------------------
# Grundfunktionen
# ---------------------------------------------------------------------------------
def _pb(char, bone):
    return char.rig.pose.bones[bone]


def _local(pb, delta):
    """Verschiebung in Rig-Achsen -> lokale Achsen des Knochens (Ruhelage)."""
    return pb.bone.matrix_local.to_3x3().inverted() @ Vector(delta)


def key_loc(char, bone, frame, delta_rig):
    pb = _pb(char, bone)
    pb.location = _local(pb, delta_rig)
    pb.keyframe_insert("location", frame=frame)


def key_rot(char, bone, frame, euler_xyz_deg):
    pb = _pb(char, bone)
    pb.rotation_euler = [math.radians(a) for a in euler_xyz_deg]
    pb.keyframe_insert("rotation_euler", frame=frame)


def smoothstep(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def current(char, data_path, frame, index=0, default=0.0):
    """Wert einer animierten Eigenschaft an einem Frame (oder aktueller Wert ohne Animation).
    Beispiele: '["augen"]', 'pose.bones["root"].location' (index 0..2)."""
    for fc in fcurves_of(char.rig):
        if fc.data_path == data_path and fc.array_index == index:
            return fc.evaluate(frame)
    try:
        if data_path.startswith('["'):
            return char.rig[data_path[2:-2]]
        if data_path.startswith("pose.bones"):
            bone = data_path.split('"')[1]; attr = data_path.rsplit(".", 1)[1]
            return getattr(char.rig.pose.bones[bone], attr)[index]
    except (KeyError, IndexError, AttributeError):
        pass
    return default


ROOT_LOC = 'pose.bones["root"].location'
ROOT_ROT = 'pose.bones["root"].rotation_euler'


def expression(char, frame, augen=None, brauen=None, mund=None, bart=None):
    """Gesichtsausdruck ab Frame setzen (Namen aus face.*_STATES)."""
    for layer, state in (("augen", augen), ("brauen", brauen), ("mund", mund), ("bart", bart)):
        if state is not None:
            key(char.rig, f'["{layer}"]', frame, face.index(layer, state))
    finalize_face(char)


def finalize_face(char):
    """Gesichts-Kurven auf konstante Interpolation (Zustände springen, sie blenden nicht)."""
    for fc in fcurves_of(char.rig):
        if fc.data_path.startswith('["'):
            for kp in fc.keyframe_points:
                kp.interpolation = "CONSTANT"


# ---------------------------------------------------------------------------------
# Augen
# ---------------------------------------------------------------------------------
def blink(char, frame, length=3):
    """Blinzeln: Augen für `length` Frames zu, danach wieder der vorherige Zustand."""
    before = int(round(current(char, '["augen"]', frame - 1, default=char.rig["augen"])))
    if face.EYE_STATES[before] in ("zu", "zu_froh", "kreuz"):
        return
    key(char.rig, '["augen"]', frame - 1, before)
    key(char.rig, '["augen"]', frame, face.index("augen", "zu"))
    key(char.rig, '["augen"]', frame + length, before)
    finalize_face(char)


def auto_blink(char, f0, f1, seed=1, every_s=(2.2, 4.8)):
    rnd = random.Random(seed)
    fps = bpy.context.scene.render.fps
    f = f0 + int(rnd.uniform(*every_s) * fps * 0.5)
    while f < f1 - 4:
        blink(char, f)
        f += int(rnd.uniform(*every_s) * fps)


# ---------------------------------------------------------------------------------
# Stehen / Atmen
# ---------------------------------------------------------------------------------
def idle(char, f0, f1, seed=1, intensity=1.0):
    """Ruhiges Stehen: Atmen (Rumpf wippt minimal), Kopf wandert leicht, Blinzeln."""
    H = char.m["H"]; rnd = random.Random(seed)
    fps = bpy.context.scene.render.fps
    period = int(3.4 * fps)
    f = f0
    while f <= f1:
        key_loc(char, "body", f, (0, 0, 0))
        mid = min(f1, f + period // 2)
        key_loc(char, "body", mid, (0, 0, 0.004 * H * intensity))
        f += period
    f = f0
    while f <= f1:
        key_rot(char, "head", f, (rnd.uniform(-2, 2) * intensity, rnd.uniform(-3, 3) * intensity, rnd.uniform(-2.5, 2.5) * intensity))
        f += int(rnd.uniform(1.0, 1.8) * fps)
    auto_blink(char, f0, f1, seed)


# ---------------------------------------------------------------------------------
# Gehen (Füße bleiben am Boden stehen, kein Rutschen)
# ---------------------------------------------------------------------------------
def walk(char, f0, f1, distance=None, target=None, step_len=None, lift=None, bob=None, arm_swing=0.35):
    """Geht von der aktuellen Root-Position geradeaus (Blickrichtung) oder zu `target` (x, y im Rig-Raum).
    Füße werden pro Frame berechnet: Standbein steht exakt still, Schwungbein hebt sich im Bogen."""
    H = char.m["H"]
    step_len = step_len or 0.26 * H
    lift = lift if lift is not None else 0.05 * H
    bob = bob if bob is not None else 0.012 * H
    root = _pb(char, "root")
    p0 = Vector((current(char, ROOT_LOC, f0, 0), current(char, ROOT_LOC, f0, 1), 0.0))
    yaw0 = current(char, ROOT_ROT, f0, 2)
    if target is not None:
        d_vec = Vector((target[0], target[1], 0)) - p0
    else:
        fwd = Matrix.Rotation(yaw0, 3, "Z") @ Vector((0, -1, 0))
        d_vec = fwd * (distance or 2.0)
    d = d_vec.length
    if d < 1e-4:
        return
    direction = d_vec.normalized()
    heading = math.atan2(direction.x, -direction.y)
    n = max(2, round(d / step_len))
    a = d / n
    # Fußpositionen (Abstand entlang des Wegs) – L, R, L, ... und am Ende Füße zusammen
    rest = {s: char.rig.data.bones[f"foot_ik.{s}"].head_local.copy() for s in ("L", "R")}
    falls = []          # (seite, von, nach, start_r, ende_r)
    last = {"L": 0.0, "R": 0.0}
    for i in range(1, n + 1):
        s = "L" if i % 2 else "R"
        to = i * a
        falls.append((s, last[s], to, max(0.0, (i - 1.5) * a), min(d, (i - 0.5) * a)))
        last[s] = to
    other = "R" if n % 2 else "L"
    falls.append((other, last[other], d, max(0.0, (n - 0.5) * a), d))
    total = f1 - f0
    rot = Matrix.Rotation(heading, 3, "Z")
    rot_inv = Matrix.Rotation(-heading, 3, "Z")
    for f in range(f0, f1 + 1):
        t = (f - f0) / total
        # sanft anlaufen und abbremsen
        r = d * (t * t * (3 - 2 * t) * 0.35 + t * 0.65)
        rp = p0 + direction * r
        root.location = rp
        root.rotation_euler = (0, 0, heading)
        root.keyframe_insert("location", frame=f); root.keyframe_insert("rotation_euler", frame=f)
        foot_world = {}
        for s in ("L", "R"):
            along, h = 0.0, 0.0
            for fs, frm, to, r0, r1 in falls:
                if fs != s:
                    continue
                if r >= r1:
                    along = to
                elif r > r0:
                    u = (r - r0) / max(1e-6, r1 - r0)
                    along = frm + (to - frm) * smoothstep(u)
                    h = lift * math.sin(math.pi * u)
                    break
                else:
                    along = frm
                    break
            # Rig-Raum-Position des Fußes: Startpunkt + Weg + seitlicher Abstand (Ruhelage gedreht)
            foot_world[s] = p0 + direction * along + rot @ Vector((rest[s].x, rest[s].y, 0)) + Vector((0, 0, h))
        for s in ("L", "R"):
            rel = rot_inv @ (foot_world[s] - rp)                  # in Root-Richtung
            key_loc(char, f"foot_ik.{s}", f, (rel.x - rest[s].x, rel.y - rest[s].y, rel.z))
        # Körper wippt: tief beim Aufsetzen, hoch in der Schwungphase
        phase = (r / a) % 1.0
        key_loc(char, "body", f, (0, 0, -bob * 0.5 * (1 + math.cos(2 * math.pi * phase))))
        # Arme schwingen gegengleich zu den Beinen
        for s, o in (("L", "R"), ("R", "L")):
            fw = (rot_inv @ (foot_world[o] - rp)).y - rest[o].y
            key_loc(char, f"hand_ik.{s}", f, (0, fw * arm_swing, 0.0))
    return heading


def turn(char, f0, f1, angle_deg, lift=None):
    """Auf der Stelle drehen mit zwei kleinen Schritten: Der Standfuß bleibt exakt stehen (kein Rutschen).
    angle_deg > 0 = Linksdrehung. Erst setzt der Fuß auf der Drehseite um, dann der andere."""
    H = char.m["H"]
    lift = lift if lift is not None else 0.035 * H
    root = _pb(char, "root")
    yaw0 = current(char, ROOT_ROT, f0, 2)
    yaw1 = yaw0 + math.radians(angle_deg)
    p = Vector((current(char, ROOT_LOC, f0, 0), current(char, ROOT_LOC, f0, 1), 0.0))
    rest = {s: char.rig.data.bones[f"foot_ik.{s}"].head_local.copy() for s in ("L", "R")}

    def world_at_start(s):
        loc = Vector([current(char, f'pose.bones["foot_ik.{s}"].location', f0, i) for i in range(3)])
        loc = _pb(char, f"foot_ik.{s}").bone.matrix_local.to_3x3() @ loc          # lokale -> Rig-Achsen
        return p + Matrix.Rotation(yaw0, 3, "Z") @ Vector((rest[s].x + loc.x, rest[s].y + loc.y, 0))
    start = {s: world_at_start(s) for s in ("L", "R")}
    end = {s: p + Matrix.Rotation(yaw1, 3, "Z") @ Vector((rest[s].x, rest[s].y, 0)) for s in ("L", "R")}
    first = "L" if angle_deg > 0 else "R"
    fm = (f0 + f1) / 2.0
    for f in range(f0, f1 + 1):
        t = (f - f0) / max(1, f1 - f0)
        yaw = yaw0 + (yaw1 - yaw0) * smoothstep(t)
        root.location = p
        root.rotation_euler = (0, 0, yaw)
        root.keyframe_insert("location", frame=f); root.keyframe_insert("rotation_euler", frame=f)
        rot_inv = Matrix.Rotation(-yaw, 3, "Z")
        for s in ("L", "R"):
            u = (f - f0) / max(1e-6, fm - f0) if s == first else (f - fm) / max(1e-6, f1 - fm)
            u = max(0.0, min(1.0, u))
            w = start[s].lerp(end[s], smoothstep(u))
            h = lift * math.sin(math.pi * u) if 0.0 < u < 1.0 else 0.0
            rel = rot_inv @ (w - p)
            key_loc(char, f"foot_ik.{s}", f, (rel.x - rest[s].x, rel.y - rest[s].y, h))


def turn_to(char, f0, f1, target_xy):
    """Zu einem Punkt (x, y im Rig-Raum) drehen, z.B. zur Kamera oder zu einer anderen Figur."""
    p = Vector((current(char, ROOT_LOC, f0, 0), current(char, ROOT_LOC, f0, 1)))
    d = Vector(target_xy[:2]) - p
    want = math.atan2(d.x, -d.y)
    delta = math.degrees(want - current(char, ROOT_ROT, f0, 2))
    delta = (delta + 180.0) % 360.0 - 180.0
    if abs(delta) > 1.0:
        turn(char, f0, f1, delta)
    return delta


def clear_keys(char, bone, f0, f1, attrs=("location", "rotation_euler")):
    """Vorhandene Keyframes eines Steuerknochens im Bereich [f0, f1] entfernen.
    Spätere Bewegungen ersetzen so frühere im selben Zeitraum (kein Mischmasch -> keine Sprünge)."""
    paths = {f'pose.bones["{bone}"].{a}' for a in attrs}
    for fc in fcurves_of(char.rig):
        if fc.data_path in paths:
            for kp in reversed(list(fc.keyframe_points)):
                if f0 <= kp.co.x <= f1:
                    fc.keyframe_points.remove(kp)


# ---------------------------------------------------------------------------------
# Sprechen und Gesten
# ---------------------------------------------------------------------------------
def talk(char, f0, f1, seed=1, intensity=1.0, mouth=True, gestures=True, gesture_side=None):
    """Sprechen ohne Lip-Sync-Daten: Kopf nickt/kippt, Mund wechselt Formen, ab und zu eine Geste.
    Mit echter Tonspur stattdessen lipsync.apply() benutzen (mouth=False)."""
    rnd = random.Random(seed)
    fps = bpy.context.scene.render.fps
    clear_keys(char, "head", f0, f1, ("rotation_euler",))
    f = f0
    while f < f1:
        key_rot(char, "head", f, (rnd.uniform(-5, 4) * intensity, rnd.uniform(-6, 6) * intensity, rnd.uniform(-5, 5) * intensity))
        f += int(rnd.uniform(0.35, 0.7) * fps)
    key_rot(char, "head", f1, (0, 0, 0))
    if mouth:
        shapes = ["offen", "zaehne_klein", "weit", "rund_mittel", "mbp", "offen", "fv"]
        f = f0
        while f < f1 - 2:
            key(char.rig, '["mund"]', f, face.index("mund", rnd.choice(shapes)))
            f += rnd.choice((3, 4, 4, 5, 6))
        key(char.rig, '["mund"]', f1, face.index("mund", "ruhe"))
        finalize_face(char)
    if gestures and (f1 - f0) > fps * 1.2:
        side = gesture_side or rnd.choice(("L", "R")); H = char.m["H"]
        g0 = f0 + int(0.2 * fps); g1 = min(f1, g0 + int(0.9 * fps))
        sx = 1 if side == "L" else -1
        clear_keys(char, f"hand_ik.{side}", g0, g1)
        key_loc(char, f"hand_ik.{side}", g0, (0, 0, 0))
        key_loc(char, f"hand_ik.{side}", (g0 + g1) // 2, (sx * 0.08 * H, -0.12 * H, 0.22 * H))
        key_loc(char, f"hand_ik.{side}", g1, (0, 0, 0))


def wave(char, f0, side="R", duration_s=1.4):
    fps = bpy.context.scene.render.fps; H = char.m["H"]; sx = 1 if side == "L" else -1
    f1 = f0 + int(duration_s * fps)
    clear_keys(char, f"hand_ik.{side}", f0, f1)
    key_loc(char, f"hand_ik.{side}", f0, (0, 0, 0))
    up = (sx * 0.18 * H, -0.05 * H, 0.62 * H)
    key_loc(char, f"hand_ik.{side}", f0 + 8, up)
    f = f0 + 8; k = 0
    while f < f1 - 8:
        f += 5; k += 1
        key_loc(char, f"hand_ik.{side}", f, (up[0] + sx * (0.06 if k % 2 else -0.04) * H, up[1], up[2]))
    key_loc(char, f"hand_ik.{side}", f1, (0, 0, 0))


def point(char, f0, f1, target, side="R"):
    """Mit gestrecktem Arm auf einen Punkt (Welt) zeigen."""
    rig = char.rig
    sh = rig.data.bones[f"arm_up.{side}"].head_local
    sh_w = rig.matrix_world @ sh
    d = (Vector(target) - sh_w).normalized()
    d_local = rig.matrix_world.to_3x3().inverted() @ d
    hand_rest = rig.data.bones[f"hand_ik.{side}"].head_local
    goal = sh + d_local * char.m["arm_len"] * 0.92
    delta = goal - hand_rest
    clear_keys(char, f"hand_ik.{side}", f0, f1)
    key_loc(char, f"hand_ik.{side}", f0, (0, 0, 0))
    key_loc(char, f"hand_ik.{side}", f0 + 6, delta)
    key_loc(char, f"hand_ik.{side}", f1 - 6, delta)
    key_loc(char, f"hand_ik.{side}", f1, (0, 0, 0))


def arms_up(char, f0, f1, shake=True):
    """Panik/Jubel [REF]: beide Arme hoch."""
    H = char.m["H"]
    for s, sx in (("L", 1), ("R", -1)):
        clear_keys(char, f"hand_ik.{s}", f0, f1)
        key_loc(char, f"hand_ik.{s}", f0, (0, 0, 0))
        key_loc(char, f"hand_ik.{s}", f0 + 5, (sx * 0.12 * H, 0, 0.75 * H))
        if shake:
            for k, f in enumerate(range(f0 + 8, f1 - 5, 4)):
                key_loc(char, f"hand_ik.{s}", f, (sx * (0.12 + 0.03 * (k % 2)) * H, 0, (0.75 - 0.03 * (k % 2)) * H))
        key_loc(char, f"hand_ik.{s}", f1, (0, 0, 0))


def shrug(char, f0, length=18):
    H = char.m["H"]
    for s, sx in (("L", 1), ("R", -1)):
        clear_keys(char, f"hand_ik.{s}", f0, f0 + length)
        key_loc(char, f"hand_ik.{s}", f0, (0, 0, 0))
        key_loc(char, f"hand_ik.{s}", f0 + length // 2, (sx * 0.16 * H, -0.08 * H, 0.16 * H))
        key_loc(char, f"hand_ik.{s}", f0 + length, (0, 0, 0))
    clear_keys(char, "head", f0, f0 + length, ("rotation_euler",))
    key_rot(char, "head", f0, (0, 0, 0)); key_rot(char, "head", f0 + length // 2, (0, 0, 9)); key_rot(char, "head", f0 + length, (0, 0, 0))
    expression(char, f0, brauen="hoch", mund="schief")


def nod(char, f0, times=2):
    clear_keys(char, "head", f0, f0 + times * 8, ("rotation_euler",))
    for i in range(times):
        key_rot(char, "head", f0 + i * 8, (0, 0, 0)); key_rot(char, "head", f0 + i * 8 + 4, (12, 0, 0))
    key_rot(char, "head", f0 + times * 8, (0, 0, 0))


def head_shake(char, f0, times=3):
    clear_keys(char, "head", f0, f0 + times * 6, ("rotation_euler",))
    for i in range(times):
        key_rot(char, "head", f0 + i * 6, (0, 14 if i % 2 else -14, 0))
    key_rot(char, "head", f0 + times * 6, (0, 0, 0))


def jump(char, f0, height=None):
    """Sprung mit Ausholen (Body tiefer), Flug (Root hoch) und Landung."""
    H = char.m["H"]; h = height or 0.25 * H
    z0 = current(char, ROOT_LOC, f0, 2)
    root = _pb(char, "root")
    for f, dz in ((f0, 0), (f0 + 5, 0), (f0 + 11, h), (f0 + 17, 0)):
        root.location.z = z0 + dz; root.keyframe_insert("location", index=2, frame=f)
    key_loc(char, "body", f0, (0, 0, 0)); key_loc(char, "body", f0 + 5, (0, 0, -0.05 * H))
    key_loc(char, "body", f0 + 9, (0, 0, 0.02 * H)); key_loc(char, "body", f0 + 17, (0, 0, -0.04 * H)); key_loc(char, "body", f0 + 22, (0, 0, 0))


def fall_back(char, f0, length=10):
    """Rückwärts umfallen [REF Duell]: Drehung um die Füße."""
    root = _pb(char, "root")
    root.rotation_euler.x = 0; root.keyframe_insert("rotation_euler", index=0, frame=f0)
    root.rotation_euler.x = math.radians(-88); root.keyframe_insert("rotation_euler", index=0, frame=f0 + length)
    expression(char, f0, augen="kreuz", mund="wellig")


def look(char, f0, yaw_deg=0, pitch_deg=0, eyes=None):
    """Kopf drehen (yaw: + = nach links der Figur) und optional Augenrichtung."""
    key_rot(char, "head", f0, (pitch_deg, yaw_deg, 0))
    if eyes:
        expression(char, f0, augen=eyes)
