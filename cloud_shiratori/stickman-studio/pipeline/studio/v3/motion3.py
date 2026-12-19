"""Bewegung v3: Schauspiel fuer die gezeichneten Figuren in der 3D-Szene. Braucht bpy.

Neu gegenueber v1 und v2:
- Kurve: Uebergaenge mit Ausholen (kurz in die Gegenrichtung) und Nachschwingen (leicht ueber das Ziel hinaus).
- Gehen mit echten Fussabdruecken: jeder Fuss bleibt fest an seinem Platz stehen, bis er wieder abhebt (kein Rutschen).
  Die Huefte sinkt beim Auftreten und hebt sich in der Schrittmitte, das Gewicht wandert auf das Standbein,
  die Arme schwingen gegengleich und zwei Bilder verzoegert. Anlauf (kurz zuruecklehnen, Knie beugen) und
  Ankunft (Oberkoerper schwingt nach).
- Umdrehen auf der Stelle mit zwei Schritten; der Kopf dreht vor dem Koerper.
- Stehen: Atmen, langsame Gewichtsverlagerung von einem Bein aufs andere, kleine Kopfbewegungen aus weichem Rauschen
  statt gleichmaessiger Sinuswellen.
- Sprechen: Kopfnicken und kleine Handschlaege auf betonten Woertern.
- Blick: Die Pupillen suchen den Kopf des Gegenuebers im Bild (Blickkontakt) und springen wie echte Augen (Sakkaden);
  Blinzeln zufaellig und bei grossen Blickwechseln.
Alle Werte werden am Ende Bild fuer Bild als Schluesselbilder geschrieben (backen), damit die Kurven genau so
ablaufen wie berechnet.
"""
import math
import random

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector, noise

from .. import motion as m1
from ..bl_utils import fcurves_of, new_action, set_interpolation
from ..v2 import motion2 as m2
from . import figur3, gesicht3
from .stil3 import ANKLE_Z

FPS = 30


# --------------------------------------------------------------------------- Bewegungsarten
def _glatt(t):
    return t * t * t * (t * (6 * t - 15) + 10)


def _schwung(t, s=1.6):
    t -= 1.0
    return 1.0 + (s + 1.0) * t ** 3 + s * t ** 2


def _zack(t):
    return 1.0 - (1.0 - t) ** 4


def _gehen(t, r=0.16):
    v = 1.0 / (1.0 - r)
    if t < r:
        return v * t * t / (2 * r)
    if t > 1 - r:
        return 1.0 - v * (1.0 - t) ** 2 / (2 * r)
    return v * (t - r / 2)


ARTEN = {"weich": _glatt, "schwung": _schwung, "zack": _zack, "gehen": _gehen, "linear": lambda t: t,
         "sanft": lambda t: 0.5 - 0.5 * math.cos(math.pi * t)}


def wrap(a):
    return (a + 180.0) % 360.0 - 180.0


def links(h):
    """Linke Seite einer Figur mit Drehung h (Bogenmass); die Figur blickt bei h = 0 nach -Y."""
    return math.cos(h), math.sin(h)


class Kurve:
    """Werte ueber die Zeit. Jeder Eintrag: ab Bild f in d Bildern zum Zielwert, mit einer Bewegungsart."""

    def __init__(self, start):
        self.start = tuple(float(x) for x in start)
        self.keys = []

    def setze(self, f, ziel, d=8, art="weich"):
        self.keys.append((f, tuple(float(x) for x in ziel), max(1, d), art))
        self.keys.sort(key=lambda k: k[0])
        return self

    def bewege(self, f, ziel, d=10, art="schwung", vorlauf=0.15, vd=4):
        """Mit Ausholen: erst kurz ein Stueck in die Gegenrichtung, dann mit Schwung zum Ziel."""
        cur = self.bei(f - vd)
        gegen = tuple(c - (z - c) * vorlauf for c, z in zip(cur, ziel))
        self.setze(f - vd, gegen, vd, "weich")
        return self.setze(f, ziel, d, art)

    def bei(self, frame):
        cur = self.start
        for f, ziel, d, art in self.keys:
            if frame <= f:
                break
            t = min(1.0, (frame - f) / d)
            k = ARTEN[art](t)
            cur = tuple(a + (b - a) * k for a, b in zip(cur, ziel))
        return cur


# --------------------------------------------------------------------------- Darsteller
class Darsteller:
    """Eine Figur mit allen Bewegungsspuren. Erst Spuren setzen (gehen, umdrehen, kopf, hand ...), dann backen()."""

    def __init__(self, fig, seed=1, lebendig=1.0):
        self.fig, self.rig = fig, fig["rig"]
        self.M, self.S = fig["masse"], fig["stil"]
        self.cid = fig["spec"]["id"]
        self.seed, self.lebendig = seed, lebendig
        self.rnd = random.Random(seed)
        rig = self.rig
        self.z0 = rig.location.z
        self.pos = Kurve((rig.location.x, rig.location.y))
        self.dreh = Kurve((math.degrees(rig.rotation_euler.z),))
        self.kopf = Kurve((0, 0, 0))          # nicken, drehen, kippen (Grad, relativ zum Rumpf)
        self.rumpf = Kurve((0, 0, 0))         # nicken, drehen, kippen
        self.huefte = Kurve((0, 0, 0))        # rechts, hoch, vor (m)
        self.hand = {"L": Kurve((0, 0, 0)), "R": Kurve((0, 0, 0))}   # rechts, hoch, vor (m), relativ zur Ruhelage
        self.akzente, self.stoesse, self.blickziele = [], [], []
        self.gehen_phasen, self.zuege = [], {"L": [], "R": []}
        self.hx = self.M["knoechel"][0]
        h = math.radians(self.dreh.start[0])
        lx, ly = links(h)
        self.stand = {side: (rig.location.x + lx * s * self.hx, rig.location.y + ly * s * self.hx, self.dreh.start[0])
                      for side, s in (("L", 1), ("R", -1))}
        self.start_stand = dict(self.stand)
        self.anker = {side: (s * self.M["knoechel"][0], self.M["knoechel"][1], self.M["knoechel"][2]) for side, s in (("L", 1), ("R", -1))}
        self.beinlaenge = self.S["hueft_z"] - ANKLE_Z
        self.blickspruenge = []
        self._gw = []

    # ------------------------------------------------------------------ Hilfen
    def winkel_zu(self, f, ziel_xy):
        """Wie weit (Grad) sich die Figur drehen muesste, um zu einem Punkt zu blicken."""
        x, y = self.pos_bei(f)
        th = math.degrees(math.atan2(ziel_xy[0] - x, -(ziel_xy[1] - y)))
        return wrap(th - self.dreh.bei(f)[0])

    def hand_zu(self, side, ziel, f, reich=0.86):
        """Handziel (rechts, hoch, vor) fuer eine Hand, die auf einen Punkt in der Welt zeigt."""
        M, s = self.M, (1 if side == "L" else -1)
        x, y = self.pos_bei(f)
        h = math.radians(self.dreh.bei(f)[0])
        dx, dy, dz = ziel[0] - x, ziel[1] - y, ziel[2] - self.z0
        c, sn = math.cos(-h), math.sin(-h)
        lok = Vector((dx * c - dy * sn, dx * sn + dy * c, dz))
        sh = Vector((s * M["schulter"][0], M["schulter"][1], M["schulter"][2]))
        hand = sh + (lok - sh).normalized() * reich * self.S["arm"]
        wr = (s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2])
        return (hand.x - wr[0], hand.z - wr[2], -(hand.y - wr[1]))

    def hand_lokal(self, side, punkt):
        """Handziel fuer einen Punkt im Raum der Figur (x zur linken Seite, y nach hinten, z nach oben; die Figur
        blickt nach -y). x gilt fuer die linke Hand und wird fuer die rechte gespiegelt."""
        M, s = self.M, (1 if side == "L" else -1)
        wr = (s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2])
        return (s * punkt[0] - wr[0], punkt[2] - wr[2], -(punkt[1] - wr[1]))

    def handpose(self, side, name):
        return m2.hand(self.rig, side, name)

    def akzent(self, frame, staerke=1.0):
        self.akzente.append((frame, staerke))

    def stoss(self, frame, kanal, werte, dauer=12, art="nachschwingen"):
        """Kurzer Zusatzimpuls auf einen Kanal ('kopf', 'rumpf', 'huefte', 'hand.L', 'hand.R')."""
        self.stoesse.append((frame, kanal, tuple(werte), dauer, art))

    def blick(self, frame, ziel):
        """Blickziel ab einem Bild: anderer Darsteller, Punkt (x, y, z), ('fest', (bx, by)) oder None (nicht steuern)."""
        self.blickziele.append((frame, ziel))
        self.blickziele.sort(key=lambda k: k[0])

    def blickziel_bei(self, f):
        cur = None
        for fr, z in self.blickziele:
            if fr > f:
                break
            cur = z
        return cur

    def kopf_welt(self, deps):
        re = self.rig.evaluated_get(deps)
        return re.matrix_world @ re.pose.bones["kopf_form"].head

    # ------------------------------------------------------------------ Gehen und Drehen
    def gehen(self, f0, ziel, ende_richtung=None, schritt=None, takt=8, hub=None):
        """Geht ab Bild f0 zum Punkt ziel (x, y). Gibt das Bild zurueck, an dem der letzte Fuss steht."""
        schritt = schritt or 0.42 * self.beinlaenge
        hub = hub or 0.13 * self.beinlaenge
        x0, y0 = self.pos.bei(f0)
        h0 = self.dreh.bei(f0)[0]
        dx, dy = ziel[0] - x0, ziel[1] - y0
        L = math.hypot(dx, dy)
        d = (dx / L, dy / L)
        hw = h0 + wrap(math.degrees(math.atan2(dx, -dy)) - h0)
        he = hw if ende_richtung is None else hw + wrap(ende_richtung - hw)
        n = max(2, round(L / schritt) + 1)
        s = L / (n - 1)
        fs = f0 + 5                       # davor: Anlauf
        t = fs
        reihe = ("R", "L") if self.rnd.random() < 0.5 else ("L", "R")
        for k in range(n):
            side = reihe[k % 2]
            dur = takt if 0 < k < n - 1 else max(5, round(takt * 0.85))
            c = (x0 + d[0] * min(L, s * (k + 1)), y0 + d[1] * min(L, s * (k + 1)))
            hk = hw if k < n - 2 else hw + (he - hw) * (0.5 if k == n - 2 else 1.0)
            lx, ly = links(math.radians(hk))
            sg = 1 if side == "L" else -1
            ziel_fuss = (c[0] + lx * sg * self.hx, c[1] + ly * sg * self.hx, hk)
            self.zuege[side].append(dict(f0=t, f1=t + dur, von=self.stand[side], nach=ziel_fuss,
                                         hub=hub * (0.65 if k in (0, n - 1) else 1.0)))
            self.stand[side] = ziel_fuss
            t += dur
        fe = t
        self.pos.setze(fs, (x0, y0), 1, "linear")
        self.pos.setze(fs + 1, (ziel[0], ziel[1]), fe - fs + 1, "gehen")
        if abs(hw - h0) > 1:
            self.dreh.setze(fs - 1, (hw,), takt + 2, "weich")
        if abs(he - hw) > 1:
            self.dreh.setze(fe - 2 * takt, (he,), 2 * takt + 2, "weich")
        self.gehen_phasen.append(dict(fs=fs, fe=fe, s=s, d=d, takt=takt))
        return fe

    def umdrehen(self, f0, neue_richtung, dauer=12, kopf_vorweg=0.55, kopf_ende=None):
        """Dreht sich auf der Stelle mit zwei kleinen Schritten. Der Kopf dreht zuerst, der Koerper folgt mit Schwung."""
        x, y = self.pos.bei(f0)
        h0 = self.dreh.bei(f0)[0]
        h1 = h0 + wrap(neue_richtung - h0)
        dh = h1 - h0
        # Kopf voraus, danach holt der Koerper auf und der Kopf kehrt in die Mitte zurueck
        k = self.kopf.bei(f0)
        self.kopf.setze(f0, (k[0], k[1] + dh * kopf_vorweg, k[2]), 6, "weich")
        self.kopf.setze(f0 + 6, tuple(kopf_ende) if kopf_ende else (k[0], k[1], k[2]), dauer + 2, "weich")
        self.dreh.setze(f0 + 2, (h0 - dh * 0.05,), 3, "weich")          # kurz ausholen
        self.dreh.setze(f0 + 5, (h1 + dh * 0.05,), dauer, "weich")       # leicht ueber das Ziel hinaus ...
        self.dreh.setze(f0 + 5 + dauer, (h1,), 6, "weich")               # ... und zurueckfedern
        erst = "L" if dh > 0 else "R"                                      # bei Linksdrehung tritt links zuerst
        for i, side in enumerate((erst, "R" if erst == "L" else "L")):
            lx, ly = links(math.radians(h1))
            sg = 1 if side == "L" else -1
            ziel_fuss = (x + lx * sg * self.hx, y + ly * sg * self.hx, h1)
            a = f0 + 4 + i * (dauer // 2 + 1)                               # nacheinander, nie beide Fuesse in der Luft
            self.zuege[side].append(dict(f0=a, f1=a + dauer // 2, von=self.stand[side], nach=ziel_fuss,
                                         hub=0.06 * self.beinlaenge))
            self.stand[side] = ziel_fuss
        self.stoss(f0 + 5, "huefte", (0, -0.016, 0), dauer, "beule")
        return f0 + 5 + dauer

    def _zug_bei(self, side, f):
        for z in self.zuege[side]:
            if z["f0"] <= f < z["f1"]:
                return z
        return None

    def fuss_bei(self, side, f):
        """Fuss in der Welt: (x, y, drehung, hoehe ueber dem Boden, Kippung)."""
        cur = self.start_stand[side]
        for z in sorted(self.zuege[side], key=lambda q: q["f0"]):
            if f < z["f0"]:
                break
            if f < z["f1"]:
                u = (f - z["f0"]) / (z["f1"] - z["f0"])
                e = 0.7 * u + 0.3 * _glatt(u)
                a, b = z["von"], z["nach"]
                return (a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + wrap(b[2] - a[2]) * e,
                        z["hub"] * math.sin(math.pi * u) ** 0.9, 11.0 * math.sin(2 * math.pi * u))
            cur = z["nach"]
        return cur[0], cur[1], cur[2], 0.0, 0.0

    def pos_bei(self, f):
        """Koerperposition: beim Gehen genau zwischen den Fuessen (so kann kein Bein ueberstreckt werden), sonst die Kurve."""
        for ph in self.gehen_phasen:
            if ph["fs"] - 1 <= f <= ph["fe"]:
                a, b = self.fuss_bei("L", f), self.fuss_bei("R", f)
                return (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        return self.pos.bei(f)

    def _fuss_rel(self, side, f, ph):
        fx, fy = self.fuss_bei(side, f)[:2]
        x, y = self.pos_bei(f)
        return max(-1.0, min(1.0, ((fx - x) * ph["d"][0] + (fy - y) * ph["d"][1]) / max(0.05, ph["s"])))

    def _gehgewicht(self, f):
        w = 0.0
        for ph in self.gehen_phasen:
            if ph["fs"] - 8 <= f <= ph["fe"] + 14:
                w = max(w, _glatt(max(0.0, min(1.0, (f - ph["fs"] + 8) / 10.0, (ph["fe"] + 14 - f) / 14.0))))
        return w

    # ------------------------------------------------------------------ Schichten
    def _gehschicht(self, f):
        h, r, k = [0.0, 0.0, 0.0], [0.0, 0.0, 0.0], [0.0, 0.0, 0.0]
        hand = {"L": [0.0, 0.0, 0.0], "R": [0.0, 0.0, 0.0]}
        for ph in self.gehen_phasen:
            fs, fe, takt = ph["fs"], ph["fe"], ph["takt"]
            if f < fs - 7 or f > fe + 22:
                continue
            w = _glatt(max(0.0, min(1.0, (f - fs) / takt, (fe - f) / takt)))
            for side in "LR":
                z = self._zug_bei(side, f)
                if z is None:
                    continue
                u = (f - z["f0"]) / (z["f1"] - z["f0"])
                sg = 1 if side == "R" else -1              # Standbein ist das andere Bein
                h[1] += (-0.017 - 0.011 * math.cos(2 * math.pi * u)) * w
                h[0] += sg * 0.011 * math.sin(math.pi * u) * w
                r[1] += (3.0 if side == "L" else -3.0) * math.sin(math.pi * u) * w
                r[2] += -sg * 1.5 * math.sin(math.pi * u) * w
            r[0] += 5.0 * w
            k[0] += -2.5 * w
            for side in "LR":
                rel = self._fuss_rel(side, f - 2, ph)
                frei = 1.0 - min(1.0, sum(abs(v) for v in self.hand[side].bei(f)) * 5)   # erhobene Hand schwingt nicht mit
                hand[side][2] += -0.11 * rel * w * frei
                hand[side][1] += 0.02 * abs(rel) * w * frei
            if fs - 7 <= f < fs + 3:                      # Anlauf: zuruecklehnen, Knie beugen
                b = math.sin(math.pi * (f - (fs - 7)) / 10)
                r[0] += -3.5 * b
                h[1] += -0.014 * b
            if f >= fe - 1:                               # Ankunft: Oberkoerper schwingt nach
                t = f - (fe - 1)
                r[0] += 7.0 * math.exp(-t / 5.0) * math.sin(t * 0.42)
                h[1] += -0.022 * math.exp(-t / 3.5) * min(1.0, t / 2.0)
                k[0] += -3.0 * math.exp(-t / 5.0) * math.sin(t * 0.42 - 0.6)
        return h, r, k, hand

    def _gewicht_plan(self, f0, f1):
        self._gw = []
        f, seite = f0 + self.rnd.randint(8, 30), self.rnd.choice((-1, 1))
        while f < f1:
            if not any(ph["fs"] - 14 <= f <= ph["fe"] + 24 for ph in self.gehen_phasen):
                self._gw.append((f, seite * self.rnd.uniform(0.011, 0.018)))
                seite = -seite
            f += self.rnd.randint(55, 115)

    def _gewicht_bei(self, f):
        cur = 0.0
        for fk, ziel in self._gw:
            if f <= fk:
                break
            cur = cur + (ziel - cur) * _glatt(min(1.0, (f - fk) / 26.0))
        return cur * (1.0 - self._gehgewicht(f))

    def _stoss_bei(self, f, kanal):
        out = [0.0, 0.0, 0.0]
        for fr, ka, werte, dauer, art in self.stoesse:
            t = f - fr
            if ka != kanal or t < 0 or t > dauer * 2.5:
                continue
            if art == "beule":
                k = math.sin(math.pi * t / dauer) if t <= dauer else 0.0
            else:                                         # nachschwingen: ausschlagen, zurueckfedern, auslaufen
                k = math.exp(-3.0 * t / dauer) * math.sin(3.0 * math.pi * t / dauer) * 1.6
            for i in range(3):
                out[i] += werte[i] * k
        return out

    # ------------------------------------------------------------------ Mund
    def lippen(self, laute, ruhe="linie", versatz=0):
        """Mundbilder aus der Lautliste [{'t', 'laut'}]. X = Ruhemund."""
        last = None
        for v in laute:
            frame = round(v["t"] * FPS) + versatz
            if frame == last:
                continue
            figur3.setze_gesicht(self.rig, frame=frame, mund=gesicht3.VISEME.get(v["laut"]) or ruhe)
            last = frame

    # ------------------------------------------------------------------ Backen
    def backen(self, f0, f1):
        rig, pb = self.rig, self.rig.pose.bones
        if rig.animation_data is None or rig.animation_data.action is None:
            new_action(rig, f"ACT_spiel_{self.cid}")
        self._gewicht_plan(f0, f1)
        sd = self.seed * 7.31
        L = self.lebendig
        for f in range(f0, f1 + 1):
            x, y = self.pos_bei(f)
            h = self.dreh.bei(f)[0]
            rig.location = (x, y, self.z0)
            rig.keyframe_insert("location", frame=f)
            rig.rotation_euler = (0.0, 0.0, math.radians(h))
            rig.keyframe_insert("rotation_euler", frame=f)
            c, sn = math.cos(-math.radians(h)), math.sin(-math.radians(h))
            for side in "LR":
                fx, fy, fh, hoch, kipp = self.fuss_bei(side, f)
                lx, ly = (fx - x) * c - (fy - y) * sn, (fx - x) * sn + (fy - y) * c
                an = self.anker[side]
                m1._loc(pb[f"ik_foot.{side}"], f, rechts=lx - an[0], hoch=hoch, vor=-(ly - an[1]))
                m1._rot(pb[f"ik_foot.{side}"], f, nicken=kipp, drehen=wrap(fh - h))
            gh, gr, gk, ghand = self._gehschicht(f)
            gw = self._gewicht_bei(f)
            t = f / FPS
            atmen = math.sin(2 * math.pi * t / 3.4 + sd)
            nz = lambda i, frq: noise.noise(Vector((t * frq, sd + i * 3.7, 0.5)))
            ruhe = 1.0 - 0.6 * self._gehgewicht(f)
            # Huefte
            b = self.huefte.bei(f)
            st = self._stoss_bei(f, "huefte")
            m1._loc(pb["hips"], f, rechts=b[0] + gh[0] + gw + st[0], hoch=b[1] + gh[1] + 0.0035 * atmen * L * ruhe + st[1],
                    vor=b[2] + gh[2] + st[2])
            # Rumpf
            b = self.rumpf.bei(f)
            st = self._stoss_bei(f, "rumpf")
            m1._rot(pb["torso"], f, nicken=b[0] + gr[0] + (0.7 * atmen + 0.8 * nz(1, 0.35)) * L * ruhe + st[0],
                    drehen=b[1] + gr[1] + 1.4 * nz(2, 0.25) * L * ruhe + st[1],
                    kippen=b[2] + gr[2] + gw * 60.0 + 0.8 * nz(3, 0.3) * L * ruhe + st[2])
            # Kopf: Grundhaltung + Gehen + Rauschen + Nicken auf Betonungen
            b = self.kopf.bei(f)
            st = self._stoss_bei(f, "kopf")
            nick = sum(s * 6.5 * math.exp(-(f - a) / 4.0) * math.sin((f - a) * 0.75) for a, s in self.akzente if 0 <= f - a < 18)
            m1._rot(pb["head"], f, nicken=b[0] + gk[0] + 1.3 * nz(4, 0.45) * L + nick + st[0],
                    drehen=b[1] + gk[1] + 2.0 * nz(5, 0.3) * L + st[1],
                    kippen=b[2] + gk[2] - gw * 35.0 + 1.6 * nz(6, 0.4) * L + st[2])
            # Haende
            for side, s in (("L", 1), ("R", -1)):
                b = self.hand[side].bei(f)
                st = self._stoss_bei(f, f"hand.{side}")
                aktiv = min(1.0, (abs(b[0]) + abs(b[1]) + abs(b[2])) * 6)
                beat = sum(-sv * 0.032 * math.exp(-(f - a) / 3.5) * math.sin((f - a) * 0.9) for a, sv in self.akzente if 0 <= f - a < 14)
                m1._loc(pb[f"ik_hand.{side}"], f,
                        rechts=b[0] + ghand[side][0] + 0.004 * nz(7 + s, 0.5) * L + st[0],
                        hoch=b[1] + ghand[side][1] + beat * aktiv + (0.003 + 0.008 * aktiv) * nz(9 + s, 0.8) * L + st[1],
                        vor=b[2] + ghand[side][2] + (0.006 + 0.008 * aktiv) * nz(11 + s, 0.4) * L + st[2])
        for fc in fcurves_of(rig):
            if '["face"]["' in fc.data_path:
                continue
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
            fc.update()
        set_interpolation(rig, "CONSTANT", path_contains='["face"]["')


# --------------------------------------------------------------------------- Blick und Blinzeln
def blicke_backen(darsteller, scene, cam, f0, f1, schnitte=(), schritt=2, schwelle=0.22):
    """Pupillen auf das Blickziel richten, so wie es im fertigen Bild erscheint. Gesetzt wird nur, wenn sich die
    Richtung deutlich aendert (dann springt der Blick wie bei echten Augen), dazu an jedem Schnitt."""
    W, H = scene.render.resolution_x, scene.render.resolution_y
    letzte = {d.cid: None for d in darsteller}
    frames = sorted(set(list(range(f0, f1 + 1, schritt)) + [c for c in schnitte if f0 <= c <= f1]))
    neu_ab = {d.cid: {fr for fr, _ in d.blickziele} for d in darsteller}
    for f in frames:
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        for d in darsteller:
            ziel = d.blickziel_bei(f)
            if ziel is None:
                continue
            if isinstance(ziel, tuple) and ziel and ziel[0] == "fest":
                bx, by = ziel[1]
            else:
                p0 = d.kopf_welt(deps)
                p1 = ziel.kopf_welt(deps) if isinstance(ziel, Darsteller) else Vector(ziel)
                a, b = world_to_camera_view(scene, cam, p0), world_to_camera_view(scene, cam, p1)
                dx, dy = (b.x - a.x) * W, (b.y - a.y) * H
                if b.z < 0:
                    dx, dy = -dx, -dy
                n = math.hypot(dx, dy)
                k = min(1.0, n / 100.0)
                bx, by = (dx / n * k, dy / n * k * 0.7) if n > 1e-3 else (0.0, 0.0)
            l = letzte[d.cid]
            frisch = any(f - schritt < fr <= f for fr in neu_ab[d.cid])
            if l is None or math.hypot(bx - l[0], by - l[1]) > schwelle or f in schnitte or frisch:
                pb = d.rig.pose.bones["face"]
                pb["blick_x"], pb["blick_y"] = float(bx), float(by)
                pb.keyframe_insert('["blick_x"]', frame=f)
                pb.keyframe_insert('["blick_y"]', frame=f)
                if l is not None and math.hypot(bx - l[0], by - l[1]) > 0.6 and f not in schnitte:
                    d.blickspruenge.append(f)
                letzte[d.cid] = (bx, by)
    for d in darsteller:
        set_interpolation(d.rig, "CONSTANT", path_contains='["face"]["')


OFFEN = {"lid", "punkt", "lid_tief", "schraeg", "ring", "ring_klein", "ring_gross", "strich", "ungleich"}


def blinzeln(d, f0, f1):
    """Lidschlag alle 2 bis 4 s und bei grossen Blickspruengen; kehrt zur gerade gueltigen Augenform zurueck."""
    rig = d.rig
    pb = rig.pose.bones["face"]
    fc = next((c for c in fcurves_of(rig) if c.data_path.endswith('["augen"]')), None)
    keys = [kp.co[0] for kp in fc.keyframe_points] if fc else []
    zu = gesicht3.AUGEN.index("zu")
    plan, f = [], f0 + d.rnd.randint(18, 50)
    while f < f1 - 4:
        plan.append(f)
        f += d.rnd.randint(60, 120)
    plan += [s for s in d.blickspruenge if d.rnd.random() < 0.6]
    gesetzt = []
    for f in sorted(set(plan)):
        if any(abs(f - k) <= 3 for k in keys) or any(abs(f - g) < 20 for g in gesetzt):
            continue
        jetzt = int(round(fc.evaluate(f))) if fc else int(pb["augen"])
        if gesicht3.AUGEN[jetzt] not in OFFEN:
            continue
        pb["augen"] = zu
        pb.keyframe_insert('["augen"]', frame=f)
        pb["augen"] = jetzt
        pb.keyframe_insert('["augen"]', frame=f + 2 + (1 if d.rnd.random() < 0.35 else 0))
        gesetzt.append(f)
        fc = fc or next((c for c in fcurves_of(rig) if c.data_path.endswith('["augen"]')), None)
    set_interpolation(rig, "CONSTANT", path_contains='["face"]["')
    return gesetzt


def gesicht_backen(darsteller, scene, cam, f0, f1, an=96.0, aus=104.0, mindest=4):
    """Sichtbarkeit der Gesichter Bild fuer Bild festlegen (ersetzt in Animationen den Treiber).
    Mit Hysterese: sichtbar unter 96 Grad, unsichtbar ueber 104 Grad, dazwischen bleibt der letzte Zustand. Kurze
    Inseln unter 'mindest' Bildern werden entfernt. So springt ein Gesicht an der Grenze nie hin und her."""
    zust = {d.cid: [] for d in darsteller}
    for f in range(f0, f1 + 1):
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        cpos = cam.evaluated_get(deps).matrix_world.translation
        for d in darsteller:
            re = d.rig.evaluated_get(deps)
            c = re.matrix_world @ re.pose.bones["kopf_form"].head
            g = re.matrix_world @ re.pose.bones["gesicht"].head
            w = math.degrees((g - c).angle(cpos - c))
            z = zust[d.cid]
            vorher = z[-1] if z else w < (an + aus) / 2
            z.append(True if w < an else False if w > aus else vorher)
    for d in darsteller:
        z = zust[d.cid]
        i = 0
        while i < len(z):
            j = i
            while j < len(z) and z[j] == z[i]:
                j += 1
            if i > 0 and j < len(z) and j - i < mindest:
                for k in range(i, j):
                    z[k] = z[i - 1]
            i = j
        anker = bpy.data.objects[f"FC_{d.cid}_anker"]
        anker.driver_remove("scale")
        new_action(anker, f"ACT_gesicht_{d.cid}")
        vorher = None
        for k, s in enumerate(z):
            if s != vorher:
                anker.scale = (1.0, 1.0, 1.0) if s else (0.0, 0.0, 0.0)
                anker.keyframe_insert("scale", frame=f0 + k)
                vorher = s
        set_interpolation(anker, "CONSTANT")
        d.gesicht_wechsel = [f0 + k for k in range(1, len(z)) if z[k] != z[k - 1]]
