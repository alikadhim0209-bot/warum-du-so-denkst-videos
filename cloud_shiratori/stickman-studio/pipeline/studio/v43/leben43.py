"""Lebendige Strasse Version 4.3. Braucht bpy.

Die Strasse aus 4.2 (strasse42) bleibt, dazu kommen dezente Bewegungen - immer klein, gedaempft und abseits der Gesichter,
damit nichts von der Handlung ablenkt:
- Baeume: Krone als eigenes Teil, wiegt sich im Wind (Rauschen auf der Drehung, ca. 1 Grad, Periode einige Sekunden).
- Topfpflanzen: Laub wiegt leicht mit.
- Blaetter: einzelne Blaetter fallen in Schlangenlinien aus den Kronen, liegen kurz am Boden, verschwinden.
- Wolken: ziehen langsam.
- Tauben: picken, hopsen, drehen sich, fliegen auf (eigene Ablaufliste je Taube).
- Voegel: kleine dunkle Silhouetten ziehen weit hinten ueber den Himmel.
- Terrasse: runder Tisch und niedrige Stuehle (Sitzhoehe passend zu den kurzen Beinen der Figuren).
"""
import math
import random

import bpy
from mathutils import Vector

from ..bl_utils import fcurves_of, new_action, set_interpolation, tube_data
from ..v2.raum import Bau
from ..v3.strasse import GEHWEG_Z
from ..v42 import strasse42

SITZ_HOEHE = 0.30            # Sitzflaeche ueber dem Gehweg (m)
TISCH_HOEHE = 0.46           # unter dem Bauch der stehenden Figuren (Koerperunterkante ab 0,50 m)
TISCH_RADIUS = 0.34


def _rauschen(ob, pfad, index, staerke, skala, phase=0.0):
    ob.keyframe_insert(pfad, index=index, frame=1)
    fc = next(c for c in fcurves_of(ob) if c.data_path == pfad and c.array_index == index)
    mod = fc.modifiers.new("NOISE")
    mod.strength, mod.scale, mod.phase = staerke, skala, phase
    return mod


def baum(obj, M, x, y, name, form=0, seed=1):
    """Baum wie strasse42.baum, aber Krone als eigenes Objekt (Drehpunkt oben am Stamm), das sich im Wind wiegt."""
    S = Bau()
    S.dreh([(0.42, GEHWEG_Z), (0.50, GEHWEG_Z), (0.50, GEHWEG_Z + 0.16), (0.42, GEHWEG_Z + 0.16)], (x, y), M["stein"], 28)
    S.dreh([(0, GEHWEG_Z), (0.43, GEHWEG_Z), (0.43, GEHWEG_Z + 0.10), (0, GEHWEG_Z + 0.10)], (x, y), M["stamm"], 28)
    # Hinweis: Der Stamm ragt in die eigene Krone (gewollt - die Krone ist ein eigenes Teil, damit sie im Wind schwingt).
    # Die allgemeine Bodenpruefung meldet das als 'Stamm ragt in Krone'; die Krone selbst haengt am Stamm.
    if form == 0:
        v, f, _ = tube_data([(x, y, GEHWEG_Z), (x + 0.04, y, 1.6), (x - 0.02, y, 2.6)], 0.09, sides=10)
        kronen = ((0, 0, 3.05, 0.78), (-0.55, 0.1, 2.75, 0.55), (0.58, -0.05, 2.80, 0.58), (0.15, -0.35, 3.45, 0.55),
                  (-0.25, 0.25, 3.55, 0.50), (0.35, 0.35, 2.55, 0.45))
        mats, pz = ("laub", "laub_dunkel"), 2.35
    else:
        v, f, _ = tube_data([(x, y, GEHWEG_Z), (x - 0.05, y, 1.4), (x + 0.03, y, 2.2)], 0.075, sides=10)
        kronen = ((0, 0, 2.70, 0.62), (-0.40, 0.05, 2.45, 0.42), (0.42, 0.0, 2.50, 0.45), (0.05, -0.25, 3.15, 0.40),
                  (0.0, 0.2, 3.10, 0.42))
        mats, pz = ("laub_hell", "laub"), 2.05
    S._add(v, f, M["stamm"])
    stamm = S.fertig(f"{name}_stamm", obj, kontur=0.007, glatt=True)
    K = Bau()
    for i, (dx, dy, dz, r) in enumerate(kronen):
        K.kugel(r, (dx, dy, dz - pz), M[mats[i % 2]], scale=(1.0, 1.0, 0.88))
    krone = K.fertig(f"{name}_krone", obj, kontur=0.007, glatt=True)
    krone.parent = stamm                    # die Krone haengt am Stamm (Stamm-Ursprung = Weltursprung)
    krone["studio_schwebt"] = True          # steht nicht auf dem Boden, sondern auf dem Stamm
    krone.location = (x, y, pz)
    new_action(krone, f"ACT_{name[3:]}_wind")
    krone.rotation_mode = "XYZ"
    _rauschen(krone, "rotation_euler", 0, 0.018, 70.0, seed * 3.1)
    _rauschen(krone, "rotation_euler", 1, 0.022, 85.0, seed * 5.7)
    krone["v43_wind"] = True
    return stamm, krone


def topfpflanze(obj, M, x, y, name, groesse=1.0, bluete=None, seed=1):
    """Topf (fest) und Laub (wiegt leicht)."""
    g = groesse
    T = Bau()
    T.dreh([(0, GEHWEG_Z), (0.13 * g, GEHWEG_Z), (0.17 * g, GEHWEG_Z + 0.32 * g), (0.18 * g, GEHWEG_Z + 0.34 * g),
            (0, GEHWEG_Z + 0.34 * g)], (x, y), M["topf"], 16)
    topf = T.fertig(f"{name}_topf", obj, kontur=0.005)
    L = Bau()
    z0 = 0.34 * g
    for i, (dx, dy, dz, r) in enumerate(((0, 0, 0.55, 0.20), (-0.10, 0.04, 0.45, 0.14), (0.11, -0.03, 0.47, 0.15), (0.02, 0.06, 0.70, 0.13))):
        L.kugel(r * g, (dx * g, dy * g, (dz - 0.34) * g), M["laub_dunkel" if i % 2 else "laub"], scale=(1, 1, 0.9))
    if bluete:
        for i in range(6):
            a = 2 * math.pi * i / 6
            L.kugel(0.035 * g, (0.15 * g * math.cos(a), -0.1 * g + 0.05 * math.sin(a), (0.56 + 0.12 * (i % 2) - 0.34) * g), M[bluete])
    laub = L.fertig(f"{name}_laub", obj, kontur=0.005, glatt=True)
    laub.location = (x, y, GEHWEG_Z + z0)
    new_action(laub, f"ACT_{name[3:]}_wind")
    _rauschen(laub, "rotation_euler", 0, 0.03, 45.0, seed * 1.3)
    _rauschen(laub, "rotation_euler", 1, 0.03, 55.0, seed * 2.9)
    laub["v43_wind"] = True
    return topf, laub


def blaetter(obj, M, quellen, f0, f1, name="PR_blatt", n_je=3, seed=7):
    """Fallende Blaetter: je Quelle (Kronenmitte, Radius) n Blaetter, die nacheinander fallen, kurz liegen, verschwinden."""
    rnd = random.Random(seed)
    obs = []
    for qi, (cx, cy, cz, rr) in enumerate(quellen):
        for i in range(n_je):
            B = Bau()
            farbe = M[("laub_hell", "laub", "blume_gelb")[(i + qi) % 3]]
            B._add([(-0.035, 0, 0), (0, 0.012, 0.0), (0.035, 0, 0), (0, -0.012, 0.0)], [(0, 1, 2, 3)], farbe)
            B._add([(-0.035, 0, 0), (0, -0.012, 0.0), (0.035, 0, 0), (0, 0.012, 0.0)], [(0, 1, 2, 3)], farbe)
            ob = B.fertig(f"{name}_{qi}_{i}", obj)
            ob["studio_schwebt"] = True
            ob["studio_kein_schatten"] = True
            ob.visible_shadow = False
            new_action(ob, f"ACT_blatt_{qi}_{i}")
            f = f0 + rnd.randint(0, 120) + i * 90
            while f < f1:
                sx, sy = cx + rnd.uniform(-rr * 0.6, rr * 0.6), cy + rnd.uniform(-rr * 0.5, 0.0)
                sz = cz - rr * 0.3
                dauer = rnd.randint(110, 170)
                amp, frq, dreh = rnd.uniform(0.15, 0.30), rnd.uniform(1.5, 2.5), rnd.uniform(4, 8)
                for k in range(0, dauer + 1, 3):
                    u = k / dauer
                    ob.location = (sx + amp * math.sin(frq * 2 * math.pi * u), sy - 0.25 * u, sz + (GEHWEG_Z + 0.004 - sz) * u)
                    ob.rotation_euler = (0.6 * math.sin(dreh * u * 2 * math.pi), 0.0, dreh * u * 2 * math.pi)
                    ob.scale = (1, 1, 1)
                    ob.keyframe_insert("location", frame=f + k)
                    ob.keyframe_insert("rotation_euler", frame=f + k)
                    ob.keyframe_insert("scale", frame=f + k)
                liegen = rnd.randint(40, 80)
                ob.keyframe_insert("location", frame=f + dauer + liegen)
                ob.scale = (0.0, 0.0, 0.0)
                ob.keyframe_insert("scale", frame=f + dauer + liegen + 12)
                ob.keyframe_insert("scale", frame=f + dauer + liegen + 30)
                f += dauer + liegen + 30 + rnd.randint(60, 160)
            obs.append(ob)
    return obs


def wolken_ziehen(f0, f1, strecke=1.2):
    ob = bpy.data.objects.get("ENV_wolken")
    if ob is None:
        return None
    new_action(ob, "ACT_wolken_ziehen")
    ob.location.x = 0.0
    ob.keyframe_insert("location", index=0, frame=f0)
    ob.location.x = strecke
    ob.keyframe_insert("location", index=0, frame=f1)
    set_interpolation(ob, "LINEAR")
    return ob


# --------------------------------------------------------------------------- Tauben
class Taube:
    """Taube aus wenigen Formen: Koerper (Ursprung zwischen den Fuessen), Kopf (pickt), Fluegel (beim Fliegen).
    Ablauf als Liste: picken, hopsen, drehen, fliegen (Bahn) - wird Bild fuer Bild gebacken."""

    def __init__(self, obj, M, name, ort, richtung=0.0, seed=1):
        self.name, self.rnd = name, random.Random(seed)
        grau, dunkel = M["metall"], M["eisen"]
        mats = {"grau": grau, "dunkel": dunkel, "schnabel": M["gold"], "hals": M["laub_dunkel"], "fuss": M["hydrant"]}
        K = Bau()
        K.kugel(0.075, (0.0, 0.0, 0.085), mats["grau"], scale=(0.85, 1.35, 0.85))
        K.kugel(0.045, (0.0, 0.10, 0.10), mats["dunkel"], scale=(0.8, 1.3, 0.35))      # Schwanz
        for s in (-1, 1):
            v, f, _ = tube_data([(s * 0.02, 0.0, 0.02), (s * 0.022, 0.0, 0.0)], 0.006, sides=6)
            K._add(v, f, mats["fuss"])
        self.koerper = K.fertig(f"PR_{name}", obj, kontur=0.004, glatt=True)
        H = Bau()
        H.kugel(0.042, (0.0, -0.035, 0.035), mats["grau"])
        H.kugel(0.03, (0.0, -0.01, 0.0), mats["hals"], scale=(1.0, 1.0, 1.2))
        H._add([(0.0, -0.075, 0.035), (0.012, -0.10, 0.030), (-0.012, -0.10, 0.030)], [(0, 1, 2)], mats["schnabel"])
        H.kugel(0.008, (0.026, -0.055, 0.045), mats["dunkel"])
        H.kugel(0.008, (-0.026, -0.055, 0.045), mats["dunkel"])
        self.kopf = H.fertig(f"PR_{name}_kopf", obj, kontur=0.003, glatt=True)
        self.kopf.parent = self.koerper
        self.kopf.location = (0.0, -0.07, 0.13)
        self.fluegel = []
        for s in (-1, 1):
            Fl = Bau()
            Fl._add([(0, -0.05, 0), (s * 0.20, 0.0, 0.02), (s * 0.16, 0.06, 0), (0, 0.05, 0)], [(0, 1, 2, 3)], mats["grau"])
            Fl._add([(0, -0.05, 0), (0, 0.05, 0), (s * 0.16, 0.06, 0), (s * 0.20, 0.0, 0.02)], [(0, 1, 2, 3)], mats["grau"])
            fl = Fl.fertig(f"PR_{name}_fluegel_{'l' if s > 0 else 'r'}", obj, kontur=0.003)
            fl.parent = self.koerper
            fl.location = (s * 0.03, 0.0, 0.11)
            fl["seite"] = s
            self.fluegel.append(fl)
        for ob in [self.koerper, self.kopf] + self.fluegel:
            ob["studio_kein_schatten"] = True
            ob["studio_schwebt"] = True                 # Kopf/Fluegel haengen am Koerper; der Koerper fliegt zeitweise
            ob.visible_shadow = ob is self.koerper
        self.koerper["studio_boden"] = False
        self.ort, self.richtung = Vector((ort[0], ort[1], GEHWEG_Z + 0.002)), richtung
        self.plan = []          # (bild, art, daten)
        self.ab = None          # sichtbar erst ab diesem Bild (davor Groesse 0)

    def picken(self, f, mal=2):
        self.plan.append((f, "picken", mal))
        return f + 7 * mal

    def hopsen(self, f, versatz, dauer=6):
        self.plan.append((f, "hopsen", (Vector((versatz[0], versatz[1], 0.0)), dauer)))
        return f + dauer

    def drehen(self, f, grad, dauer=5):
        self.plan.append((f, "drehen", (grad, dauer)))
        return f + dauer

    def fliegen(self, f, bahn, dauer):
        """bahn: Liste von Weltpunkten (Start = aktueller Ort wird vorangestellt)."""
        self.plan.append((f, "fliegen", ([Vector(p) for p in bahn], dauer)))
        return f + dauer

    def landen(self, f, ort, dauer=18, hoehe=0.6):
        self.plan.append((f, "landen", (Vector(ort), dauer, hoehe)))
        return f + dauer

    def backen(self, f0, f1):
        for ob in [self.koerper, self.kopf] + self.fluegel:
            new_action(ob, f"ACT_{ob.name[3:]}")
        ort, richtung = self.ort.copy(), self.richtung
        plan = sorted(self.plan, key=lambda p: p[0])
        for f in range(f0, f1 + 1):
            kopf_nick, fl_offen, flap = 0.0, 0.0, 0.0
            hop_z = 0.0
            for fr, art, dat in plan:
                if art == "picken" and fr <= f < fr + 7 * dat:
                    u = ((f - fr) % 7) / 7.0
                    kopf_nick = 55.0 * math.sin(math.pi * u) ** 2
                elif art == "hopsen" and f == fr:
                    self._hop = (fr, ort.copy(), dat[0], dat[1])
                elif art == "drehen" and fr <= f <= fr + dat[1]:
                    if f == fr:
                        self._dreh = (fr, richtung, dat[0], dat[1])
                elif art in ("fliegen", "landen") and fr <= f <= fr + dat[1]:
                    if f == fr:
                        if art == "fliegen":
                            self._flug = (fr, [ort.copy()] + dat[0], dat[1])
                        else:
                            ziel, dauer, hoehe = dat
                            start = ziel + Vector((-1.2, 0.4, hoehe + 0.6))
                            self._flug = (fr, [start, ziel + Vector((-0.3, 0.1, hoehe * 0.4)), ziel], dauer)
            if getattr(self, "_hop", None) and self._hop[0] <= f <= self._hop[0] + self._hop[3]:
                fr, st, vs, du = self._hop
                u = (f - fr) / du
                ort = st + vs * (0.5 - 0.5 * math.cos(math.pi * u))
                hop_z = 0.05 * math.sin(math.pi * u)
            if getattr(self, "_dreh", None) and self._dreh[0] <= f <= self._dreh[0] + self._dreh[3]:
                fr, r0, dg, du = self._dreh
                richtung = r0 + dg * (0.5 - 0.5 * math.cos(math.pi * (f - fr) / du))
            if getattr(self, "_flug", None) and self._flug[0] <= f <= self._flug[0] + self._flug[2]:
                fr, pts, du = self._flug
                u = (f - fr) / du
                seg = min(len(pts) - 2, int(u * (len(pts) - 1)))
                lu = u * (len(pts) - 1) - seg
                lu = lu * lu * (3 - 2 * lu)
                neu = pts[seg].lerp(pts[seg + 1], lu)
                dvec = neu - ort
                if dvec.xy.length > 1e-4:
                    richtung = math.degrees(math.atan2(dvec.x, -dvec.y))
                ort = neu
                fl_offen, flap = 1.0, math.sin(2 * math.pi * (f - fr) / 4.0)
                if u > 0.85 and pts[-1].z < GEHWEG_Z + 1.5:          # landet: Fluegel zu
                    fl_offen = max(0.0, 1.0 - (u - 0.85) / 0.15)
            self.koerper.location = ort + Vector((0.0, 0.0, hop_z))
            self.koerper.scale = (0.0,) * 3 if (self.ab is not None and f < self.ab) else (1.0,) * 3
            self.koerper.rotation_euler = (0.0, 0.0, math.radians(richtung))
            self.kopf.rotation_euler = (math.radians(-kopf_nick), 0.0, 0.0)
            for fl in self.fluegel:
                s = fl["seite"]
                fl.scale = (max(0.001, fl_offen),) * 3
                fl.rotation_euler = (0.0, s * math.radians(35.0 * flap * fl_offen), 0.0)
            for ob, pf in ((self.koerper, ("location", "rotation_euler", "scale")), (self.kopf, ("rotation_euler",)),):
                for p in pf:
                    ob.keyframe_insert(p, frame=f)
            for fl in self.fluegel:
                fl.keyframe_insert("scale", frame=f)
                fl.keyframe_insert("rotation_euler", frame=f)
        self.koerper["studio_schwebt"] = True
        for ob in [self.koerper, self.kopf] + self.fluegel:
            set_interpolation(ob, "LINEAR")


def voegel(obj, M, f0, f1, anzahl=4, seed=3):
    """Kleine dunkle Silhouetten weit hinten ueber dem Himmel (ziehen langsam, Fluegelschlag)."""
    rnd = random.Random(seed)
    obs = []
    for i in range(anzahl):
        B = Bau()
        for s in (-1, 1):
            v, f, _ = tube_data([(0, 0, 0), (s * 0.18, 0, 0.10), (s * 0.40, 0, 0.02)], 0.035, sides=6)
            B._add(v, f, M["eisen"])
        ob = B.fertig(f"PR_vogel_{i}", obj)
        ob["studio_schwebt"] = True
        ob["studio_kein_schatten"] = True
        ob.visible_shadow = False
        new_action(ob, f"ACT_vogel_{i}")
        start = f0 + rnd.randint(0, 200) + i * 160
        dauer = rnd.randint(260, 380)
        richtung = rnd.choice((-1, 1))
        y, z = rnd.uniform(22.0, 32.0), rnd.uniform(9.0, 13.5)
        x0 = -richtung * rnd.uniform(14.0, 18.0)
        for k in range(0, dauer + 1, 2):
            u = k / dauer
            ob.location = (x0 + richtung * 32.0 * u, y, z + 0.6 * math.sin(2 * math.pi * u * 1.3))
            ob.scale = (1.0, 1.0, 1.0 + 0.6 * math.sin(2 * math.pi * k / 10.0))
            ob.keyframe_insert("location", frame=start + k)
            ob.keyframe_insert("scale", frame=start + k)
        set_interpolation(ob, "LINEAR")
        obs.append(ob)
    return obs


# --------------------------------------------------------------------------- Terrasse
def tisch(obj, M, x, y, name="PR_terrasse_tisch"):
    T = Bau()
    gz = GEHWEG_Z
    r = TISCH_RADIUS
    T.dreh([(0, gz), (0.20, gz), (0.18, gz + 0.03), (0.035, gz + 0.05), (0.035, gz + TISCH_HOEHE - 0.03), (0, gz + TISCH_HOEHE - 0.03)],
           (x, y), M["eisen"], 18)
    T.dreh([(0, gz + TISCH_HOEHE - 0.03), (r - 0.01, gz + TISCH_HOEHE - 0.03), (r, gz + TISCH_HOEHE), (0, gz + TISCH_HOEHE)], (x, y), M["weiss"], 32)
    ob = T.fertig(name, obj, kontur=0.005)
    ob["v43_tischhoehe"] = gz + TISCH_HOEHE
    return ob


def bank(obj, M, bx, by, name="PR_bank"):
    """Parkbank wie in 4.2 (gleicher Ort, gleiches Aussehen), aber Sitzflaeche in SITZ_HOEHE - passend zu den kurzen
    Beinen der Figuren (die 4.2-Bank war 0,465 m hoch: Figuren konnten darauf nicht richtig sitzen)."""
    Bk = Bau()
    gz = GEHWEG_Z
    Bk.quader((1.50, 0.44, 0.05), (bx, by - 0.05, gz + SITZ_HOEHE - 0.025), M["holz"])
    for z in (0.46, 0.61):
        Bk.quader((1.50, 0.05, 0.11), (bx, by + 0.19, gz + z), M["holz"])
    for dx in (-0.62, 0.62):
        Bk.quader((0.06, 0.40, SITZ_HOEHE - 0.05), (bx + dx, by - 0.05, gz + (SITZ_HOEHE - 0.05) / 2), M["eisen"])
        Bk.quader((0.06, 0.06, 0.40), (bx + dx, by + 0.19, gz + 0.48), M["eisen"])
    ob = Bk.fertig(name, obj, kontur=0.005)
    ob["v43_sitzhoehe"] = gz + SITZ_HOEHE
    return ob


def stuhl(obj, M, x, y, richtung, name):
    """Niedriger Terrassenstuhl, Sitzflaeche SITZ_HOEHE ueber dem Gehweg; richtung = Blickrichtung des Sitzenden (Grad)."""
    S = Bau()
    gz = GEHWEG_Z
    w = 0.38
    S.quader((w, w, 0.04), (0, 0, gz + SITZ_HOEHE - 0.02), M["holz"])
    S.quader((w, 0.04, 0.34), (0, w / 2 - 0.02, gz + SITZ_HOEHE + 0.17), M["holz"])
    for dx in (-w / 2 + 0.03, w / 2 - 0.03):
        for dy in (-w / 2 + 0.03, w / 2 - 0.03):
            S.quader((0.03, 0.03, SITZ_HOEHE - 0.04), (dx, dy, gz + (SITZ_HOEHE - 0.04) / 2), M["eisen"])
        S.quader((0.03, 0.03, 0.36), (dx, w / 2 - 0.02, gz + SITZ_HOEHE + 0.16), M["eisen"])
    ob = S.fertig(name, obj, kontur=0.005)
    ob.location = (x, y, 0.0)
    ob.rotation_euler = (0.0, 0.0, math.radians(richtung))
    ob["v43_sitzhoehe"] = gz + SITZ_HOEHE
    return ob


def materialien():
    return strasse42._materialien42()
