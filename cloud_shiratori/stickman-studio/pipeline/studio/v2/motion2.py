"""Bewegung v2: Schauspiel fuer Dialoge. Braucht bpy.

Bausteine:
- Spur: Zeitverlauf mit weichen Uebergaengen (Kopfhaltung, Handziel, Rumpfneigung).
- spiele(): schreibt Kopf, Haende, Rumpf und Hueftwippen fuer einen Bildbereich, immer mit leichter Dauerbewegung.
- hand(): benannte Handziele (ruhe, zeigen, hoch, huefte, kinn, kopf, offen), aus den Massen der Figur berechnet.
- lippen(): Mundbilder aus der Lautliste; blinzeln(): Lidschlag, der zur aktuellen Augenform zurueckkehrt.
Gehen, Ruhe und Betonung (squash) kommen weiter aus studio.motion (v1) und passen auf das v2-Skelett.
"""
import json
import math
import random

from .. import motion as m1
from ..bl_utils import fcurves_of
from . import face2


class Spur:
    """Werte ueber der Zeit; zwischen zwei Eintraegen wird weich uebergeblendet (schnell hin, sanft an)."""

    def __init__(self, start):
        self.keys = [(-10 ** 6, tuple(start))]

    def setze(self, frame, werte, dauer=6):
        self.keys.append((frame, tuple(werte), dauer))
        return self

    def bei(self, frame):
        cur = self.keys[0][1]
        for k in self.keys[1:]:
            f, w, d = k
            if frame <= f:
                break
            t = min(1.0, (frame - f) / max(1, d))
            t = 1 - (1 - t) ** 3
            cur = tuple(a + (b - a) * t for a, b in zip(cur, w))
        return cur


def hand(rig, side, name):
    """Handziel als Versatz (rechts, hoch, vor) gegenueber der Ruhelage, begrenzt auf die Armlaenge."""
    M = json.loads(rig["v2_masse"])
    s = 1 if side == "L" else -1
    C, R, sh, wr = M["C"], M["R"], M["schulter"], M["handgelenk"]
    ziele = {
        "ruhe": (wr[0], wr[1], wr[2]),
        "zeigen": (0.10, -0.52, sh[2] + 0.02),
        "zeigen_tief": (0.06, -0.50, sh[2] - 0.22),
        "hoch": (0.34, -0.14, sh[2] + 0.24),
        "abwehr": (0.22, -0.34, sh[2] + 0.10),
        "huefte": (M["rb"] + 0.035, -0.02, M["hueft_z"] + 0.16),
        "kinn": (0.06, -R * 0.92, C[2] - R * 0.98),
        "kopf": (R * 0.80, 0.06, C[2] + R * 0.62),
        "offen": (0.30, -0.26, sh[2] - 0.10),
    }
    x, y, z = ziele[name]
    dx, dy, dz = x - sh[0], y - sh[1], z - sh[2]
    d = math.sqrt(dx * dx + dy * dy + dz * dz)
    grenze = 0.96 * M["arm"]
    if d > grenze:
        x, y, z = sh[0] + dx * grenze / d, sh[1] + dy * grenze / d, sh[2] + dz * grenze / d
    return (s * (x - wr[0]), z - wr[2], -(y - wr[1]))


def spiele(rig, f0, f1, kopf=None, hand_l=None, hand_r=None, rumpf=None, akzente=(), seed=1, lebendig=1.0, schritt=2):
    """Schreibt die Koerperbewegung. kopf: Spur (nicken, drehen, kippen in Grad); hand_*: Spur (rechts, hoch, vor);
    rumpf: Spur (neigen, kippen in Grad); akzente: Bilder, an denen der Kopf kurz nickt (betonte Silben)."""
    rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.28) for _ in range(6)]
    pb = rig.pose.bones
    kopf, rumpf = kopf or Spur((0, 0, 0)), rumpf or Spur((0, 0))
    hand_l, hand_r = hand_l or Spur((0, 0, 0)), hand_r or Spur((0, 0, 0))
    for f in list(range(f0, f1, schritt)) + [f1]:
        t = (f - f0) / 30.0
        nick = sum(5.5 * math.exp(-(f - a) / 3.5) * math.sin((f - a) * 0.9) for a in akzente if 0 <= f - a < 14)
        n, d, k = kopf.bei(f)
        m1._rot(pb["head"], f, nicken=n + nick + 1.2 * lebendig * math.sin(t * 2.3 + ph[0]),
                drehen=d + 1.5 * lebendig * math.sin(t * 1.3 + ph[1]), kippen=k + 2.0 * lebendig * math.sin(t * 1.7 + ph[2]))
        rn, rk = rumpf.bei(f)
        m1._rot(pb["torso"], f, nicken=rn + 0.9 * lebendig * math.sin(t * 2.0 + ph[3]) + 0.3 * nick, kippen=rk + 0.8 * lebendig * math.sin(t * 1.5 + ph[4]))
        m1._loc(pb["hips"], f, hoch=0.006 * lebendig * math.sin(t * 3.1 + ph[5]) - 0.0015 * abs(nick))
        for side, spur, s in (("L", hand_l, 1), ("R", hand_r, -1)):
            x, y, z = spur.bei(f)
            aktiv = min(1.0, (abs(x) + abs(y) + abs(z)) * 6)       # erhobene Hand bewegt sich staerker mit
            m1._loc(pb[f"ik_hand.{side}"], f, rechts=x + 0.006 * math.sin(t * 2.1 + ph[0] + s),
                    hoch=y + (0.004 + 0.012 * aktiv) * math.sin(t * 5.2 + ph[1] + s) + 0.004 * nick * aktiv,
                    vor=z + (0.008 + 0.010 * aktiv) * math.sin(t * 3.4 + ph[2] + s))
            m1._loc(pb[f"ik_foot.{side}"], f)


def kopf_schuetteln(spur, f0, basis, weite=16, mal=3, tempo=5):
    for i in range(mal * 2):
        spur.setze(f0 + i * tempo, (basis[0], basis[1] + (weite if i % 2 == 0 else -weite), basis[2]), tempo)
    spur.setze(f0 + mal * 2 * tempo, basis, tempo + 2)


def nicken(spur, f0, basis, tiefe=10, mal=2, tempo=5):
    for i in range(mal * 2):
        spur.setze(f0 + i * tempo, (basis[0] + (tiefe if i % 2 == 0 else 0), basis[1], basis[2]), tempo)


def lippen(rig, laute, fps=30, ruhe="linie", versatz=0):
    """Mundbilder aus der Lautliste [{'t', 'laut'}]. X = Ruhemund."""
    last = None
    for v in laute:
        frame = round(v["t"] * fps) + versatz
        if frame == last:
            continue
        face2.set_face(rig, frame=frame, mund=face2.VISEME.get(v["laut"]) or ruhe)
        last = frame


def blinzeln(rig, f0, f1, seed=1):
    """Lidschlag alle 1,5 bis 3,5 s; kehrt zur Augenform zurueck, die an der Stelle gerade gilt."""
    rnd = random.Random(seed)
    zu = face2.AUGEN.index("zu")
    pb = rig.pose.bones["face"]
    fc = next((c for c in fcurves_of(rig) if c.data_path.endswith('["augen"]')), None)
    f = f0 + rnd.randint(15, 50)
    while f < f1 - 5:
        jetzt = int(round(fc.evaluate(f))) if fc else int(pb["augen"])
        if face2.AUGEN[jetzt] in ("punkt", "linie", "offen", "halb", "blick_oben", "offen_klein"):
            pb["augen"] = zu
            pb.keyframe_insert('["augen"]', frame=f)
            pb["augen"] = jetzt
            pb.keyframe_insert('["augen"]', frame=f + 3)
        f += rnd.randint(45, 105)
    m1.set_interpolation(rig, "CONSTANT", path_contains='["face"]["')
