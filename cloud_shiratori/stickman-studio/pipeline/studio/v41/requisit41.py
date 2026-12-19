"""Gegenstaende Version 4.1: waehrend der ganzen Bewegung korrekt gehalten. Braucht bpy.

In V4 hing ein Gegenstand starr am Handknochen: drehte sich die Hand, kippte auch der Becher. In 4.1 wird jeder
Gegenstand nach dem Backen der Bewegung Bild fuer Bild an den Griffpunkt der haltenden Hand gesetzt:
- Lage: Mitte des Faeustlings, ein Stueck hinter der Hand (von der Kamera aus gesehen), damit die gezeichnete Hand
  den Gegenstand sichtbar umfasst.
- Ausrichtung je nach Art: 'aufrecht' (Becher, Brezel: bleiben gerade), 'pendel' (Koffer: haengt senkrecht und
  schwingt bei Bewegung gedaempft nach), 'starr' (Stock beim Drohen: dreht mit der Hand). Wechsel weich ueberblendet.
- Uebergabe: beide Haende halten kurz gemeinsam, der Gegenstand gleitet in einigen Bildern von einer Hand zur anderen.
- Abstellen: liegt dann fest an einem Ort.
Die Formen werden im Raum der Figur gebaut: Ursprung = Griffpunkt, x = linke Seite der Figur, y = hinten, z = oben.
"""
import math

import bpy
from mathutils import Matrix, Quaternion, Vector

from ..bl_utils import lathe_data, mesh_object, new_action, set_interpolation, tube_data
from ..v2 import character2 as c2
from ..v2.raum import Bau
from .hand41 import griffpunkt


def _glatt(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


# --------------------------------------------------------------------------- Formen
def becher(name, coll, mats, hull, kontur, farbe="#FFFFFF", band="#8E63D6"):
    v, f = lathe_data([(0.0, -0.050), (0.034, -0.050), (0.0352, -0.012), (0.0373, 0.026), (0.040, 0.058), (0.0, 0.058)], 24,
                      center=(0.0, 0.0))
    ob = mesh_object(name, v, f, coll, mats=[mats(farbe), mats(band), mats("#4A2C1C")])
    for p in ob.data.polygons:
        if -0.012 < p.center.z < 0.026 and abs(p.normal.z) < 0.5:
            p.material_index = 1
        elif p.center.z > 0.057:
            p.material_index = 2
    c2.kontur(ob, hull, kontur * 0.40, 0.2)
    return ob


def koffer(name, coll, mats, hull, kontur, farbe="#7A4A26"):
    B = Bau()
    w, dd, hh = 0.30, 0.085, 0.215
    B.quader((w, dd, hh), (0.0, 0.0, -0.032 - hh / 2), mats(farbe))
    B.quader((w + 0.004, dd + 0.004, 0.022), (0.0, 0.0, -0.032 - hh * 0.30), mats("#5A3418"))
    for x in (-0.09, 0.09):
        B.quader((0.03, dd + 0.008, 0.024), (x, 0.0, -0.045), mats("#E2B13C"))
    v, f, _ = tube_data([(-0.055, 0.0, -0.034), (-0.045, 0.0, -0.005), (0.0, 0.0, 0.008), (0.045, 0.0, -0.005), (0.055, 0.0, -0.034)],
                        0.009, sides=8)
    B._add(v, f, mats("#3A2414"))
    ob = B.fertig(name, coll, glatt=False)
    c2.kontur(ob, hull, kontur * 0.45, 0.0)
    return ob


def stock(name, coll, mats, hull, kontur, laenge, farbe="#8A5A2B"):
    """Spazierstock: Griff als Haken ueber der Hand, Schaft bis zum Boden (laenge = Abstand Griff - Boden)."""
    # Haken: vom Schaft ueber der Hand nach vorn umgebogen (Figur blickt nach -y)
    haken = [(0.0, -0.064, 0.050), (0.0, -0.058, 0.074), (0.0, -0.040, 0.090), (0.0, -0.018, 0.090), (0.0, -0.003, 0.074), (0.0, 0.0, 0.050)]
    pfad = haken + [(0.0, 0.0, 0.0), (0.0, 0.0, -laenge * 0.5), (0.0, 0.0, -laenge)]
    v, f, _ = tube_data(pfad, 0.0115, sides=10)
    ob = mesh_object(name, v, f, coll, mats=[mats(farbe)])
    c2.kontur(ob, hull, kontur * 0.40, 0.2)
    return ob


def brezel(name, coll, mats, hull, kontur, g=0.060):
    """Brezel als gezeichneter Teigstrang mit Salzkoernern, steht in der Ebene der Figur (zur Kamera)."""
    pts = [(math.sin(t) * (1.10 + 0.15 * math.cos(2 * t)), 0.75 * math.cos(t) - 0.25 * math.cos(2 * t) - 0.25)
           for t in (2 * math.pi * i / 40 for i in range(41))]
    arme = [[(-0.52, 0.07), (-0.18, -0.35), (0.18, -0.77), (0.50, -1.11)], [(0.52, 0.07), (0.18, -0.35), (-0.18, -0.77), (-0.50, -1.11)]]
    B = Bau()
    for linie in [pts] + arme:
        v, f, _ = tube_data([(x * g, 0.0, -y * g - 0.4 * g) for x, y in linie], 0.24 * g, sides=8)
        B._add(v, f, mats("#C27A3A"))
    for i, (x, y) in enumerate(pts[3:38:5]):
        B.kugel(0.05 * g, (x * g * 0.97, -0.24 * g, -y * g - 0.4 * g), mats("#FFFFFF"))
    ob = B.fertig(name, coll, glatt=True)
    c2.kontur(ob, hull, kontur * 0.35, 0.2)
    return ob


# --------------------------------------------------------------------------- Halten
class Requisit:
    def __init__(self, ob, art="aufrecht", tiefe=0.030, pendel_laenge=0.14):
        self.ob, self.tiefe, self.L = ob, tiefe, pendel_laenge
        self.besitz = []            # (bild, darsteller oder None, seite oder (ort, drehung), uebergang)
        self.arten = [(-10 ** 6, art, 1)]
        self.u, self.v = Vector((0.0, 0.0)), Vector((0.0, 0.0))     # Pendel: Auslenkung und Geschwindigkeit (m, m/s)
        self.vorher = []
        self.log = []

    def halten(self, bild, darsteller, seite, uebergang=4):
        self.besitz.append((bild, darsteller, seite, uebergang))
        self.besitz.sort(key=lambda b: b[0])
        return self

    def ablegen(self, bild, ort, drehung_grad=0.0, uebergang=4):
        self.besitz.append((bild, None, (Vector(ort), drehung_grad), uebergang))
        self.besitz.sort(key=lambda b: b[0])
        return self

    def art(self, bild, art, uebergang=6):
        self.arten.append((bild, art, uebergang))
        self.arten.sort(key=lambda a: a[0])
        return self

    def halter_bei(self, f):
        """Wer hält den Gegenstand in Bild f? Liefert (darsteller, seite) oder (None, ort) - die Hand, die zuletzt gegriffen hat."""
        cur = None
        for b in self.besitz:
            if b[0] <= f:
                cur = b
        return cur


def _lage_einzeln(r, eintrag, f, deps):
    """Griffpunkt, Drehung der Figur und der Hand fuer einen Besitzeintrag."""
    _, d, seite, _ = eintrag
    if d is None:
        ort, drehung = seite
        return Vector(ort), Quaternion((0, 0, 1), math.radians(drehung)), None, None
    re = d.rig.evaluated_get(deps)
    pos, q_hand = griffpunkt(re, seite)
    q_figur = re.matrix_world.to_quaternion()
    q_ruhe = d.rig.data.bones[f"hand.{seite}"].matrix_local.to_quaternion()
    return pos, q_figur, q_hand, q_ruhe


def backen(requisiten, scene, f0, f1):
    """Setzt alle Gegenstaende Bild fuer Bild (nach dem Backen der Figuren aufrufen)."""
    for r in requisiten:
        r.ob.rotation_mode = "QUATERNION"
        r.ob.parent = None
        if r.ob.animation_data:
            r.ob.animation_data_clear()
        new_action(r.ob, f"ACT_req_{r.ob.name.lower()}")      # benannte Bewegung (Namensregel des Studios)
        r.u, r.v, r.vorher, r.log = Vector((0.0, 0.0)), Vector((0.0, 0.0)), [], []
    q_alt = {r.ob.name: None for r in requisiten}
    dt = 1.0 / scene.render.fps
    for f in range(f0, f1 + 1):
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        cam = scene.camera.evaluated_get(deps).matrix_world.translation
        for r in requisiten:
            if not r.besitz:
                continue
            # Besitz: aktueller Eintrag und gegebenenfalls Ueberblendung vom vorigen
            aktuell = r.halter_bei(f) or r.besitz[0]
            i = r.besitz.index(aktuell)
            pos, q_fig, q_hand, q_ruhe = _lage_einzeln(r, aktuell, f, deps)
            if i > 0 and f < aktuell[0] + aktuell[3]:
                t = _glatt((f - aktuell[0] + 1) / (aktuell[3] + 1))
                p0, qf0, qh0, qr0 = _lage_einzeln(r, r.besitz[i - 1], f, deps)
                pos = p0.lerp(pos, t)
                q_fig = qf0.slerp(q_fig, t)
                if qh0 is not None and q_hand is not None:
                    q_hand = qh0.slerp(q_hand, t)
            # Pendel (fuer 'pendel'): Auslenkung des Gegenstands unter dem Griff, angetrieben von der Beschleunigung
            r.vorher.append(pos.copy())
            if len(r.vorher) >= 3:
                a = (r.vorher[-1] - 2 * r.vorher[-2] + r.vorher[-3]) / (dt * dt)
                a_lok = q_fig.inverted() @ a
                g, c = 9.81, 5.5
                for _ in range(4):
                    acc = -(g / r.L) * r.u - c * r.v - Vector((a_lok.x, a_lok.y))
                    r.v += acc * (dt / 4)
                    r.u += r.v * (dt / 4)
                if r.u.length > 0.6 * r.L:
                    r.u *= 0.6 * r.L / r.u.length
            # Ausrichtung je Art, Wechsel weich
            def dreh(art):
                if art == "starr" and q_hand is not None:
                    return q_hand @ q_ruhe.inverted()
                if art == "pendel":
                    unten = Vector((r.u.x, r.u.y, -r.L)).normalized()
                    return q_fig @ Vector((0, 0, -1)).rotation_difference(unten)
                return q_fig
            art_jetzt = [a for a in r.arten if a[0] <= f][-1]
            q = dreh(art_jetzt[1])
            k = r.arten.index(art_jetzt)
            if k > 0 and f < art_jetzt[0] + art_jetzt[2]:
                q = dreh(r.arten[k - 1][1]).slerp(q, _glatt((f - art_jetzt[0] + 1) / (art_jetzt[2] + 1)))
            if q_alt[r.ob.name] is not None and q.dot(q_alt[r.ob.name]) < 0:
                q.negate()
            q_alt[r.ob.name] = q.copy()
            # ein Stueck hinter die Hand (von der Kamera aus), damit die Hand den Gegenstand umfasst
            if aktuell[1] is not None:
                pos = pos - (cam - pos).normalized() * r.tiefe
            r.ob.location = pos
            r.ob.rotation_quaternion = q
            r.ob.keyframe_insert("location", frame=f)
            r.ob.keyframe_insert("rotation_quaternion", frame=f)
            r.log.append((f, pos.copy()))
    for r in requisiten:
        set_interpolation(r.ob, "LINEAR")
