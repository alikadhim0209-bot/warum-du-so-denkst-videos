"""Bewegung Version 4.3. Braucht bpy.

Baut auf motion42 (Rennen 4.2, Kontrapost, Reaktionen, Glaettung) auf. Neu: jede Figur bewegt sich nach ihrem
Bewegungsstil (stil43.STILE) - Tempo, Bewegungskurve, Ausholen, Unruhe, Gewichtsverlagerung, Atem, Haltung, Gangart,
Reaktionsstaerke. Dazu natuerlichere Ablaeufe:
- gehen43: Gang je Stil, mit kleinen Unterschieden von Schritt zu Schritt (Laenge, Takt +-1 Bild, Hub) - kein
  mechanischer Zyklus; Becken, Schultern und Arme nach Stil (Lea: schmale Spur, Hueftschwung; Brandt: aufrecht,
  gleichmaessig; Gerda: kleine Schritte, Watscheln, vorgebeugt; Max: federnd, schnell, grosse Armbewegung).
- umdrehen43: Kopf fuehrt, Koerper folgt; Dauer und Ueberschwingen nach Stil.
- geste, winken, daumen_hoch, zeigen43, greifen43: mit Ausholen und Ueberschwingen nach Stil, neue Handformen.
- lachen43 / erschrecken43: je Figur verschieden (Max ganzer Koerper, Lea dezent mit Hand vor dem Mund, Brandt
  beherrscht, Gerda herzhaft mit Hand auf dem Bauch / an der Brust).
- hinsetzen / aufstehen: Ausholen (Blick zum Sitz, leicht in die Knie), Oberkoerper beugt sich als Gegengewicht vor,
  Becken sinkt nach hinten auf den Sitz, Nachfedern; beim Aufstehen erst vorbeugen, dann hoch.
- stolpern: Max kommt aus dem Lauf ins Straucheln und faengt sich mit einem Ausfallschritt.
- zappeln (nur Stil mit 'zappeln'): kleine eigene Bewegungen im Stand (Wippen, umschauen) in unregelmaessigen Abstaenden.
"""
import math

from mathutils import Vector, noise

from .. import motion as m1
from ..bl_utils import fcurves_of, new_action, set_interpolation
from ..v3 import motion3 as m3
from ..v3.motion3 import FPS, Kurve, _glatt, links, wrap
from ..v4 import motion4 as m4
from ..v41 import motion41 as m41
from ..v42 import motion42 as m42
from . import hand43, stil43

ANKLE_Z = 0.04


def sitz_teile(s):
    """Sitzen 'erst zurueck, dann runter': das Becken ist schon ueber dem Sitz, bevor es sinkt (sonst streift ein dicker
    Koerper beim Hinsetzen die Tischkante - gemessen im 4.3-Probelauf). Gibt (runter, zurueck) je 0..1."""
    return max(0.0, min(1.0, (s - 0.15) / 0.85)), min(1.0, s * 1.6)
m3.ARTEN.setdefault("schwung43", lambda t: m4._schwung4(t, 1.9))


class Darsteller43(m42.Darsteller42):
    def __init__(self, fig, seed=1, stil=None, lebendig=None):
        cid = fig["spec"]["id"]
        self.stil = stil or stil43.STILE.get(cid, stil43.STILE["passant"])
        super().__init__(fig, seed, lebendig if lebendig is not None else self.stil["unruhe"])
        self.sitz = Kurve((0.0,))
        self.sitz_tief = self.sitz_zurueck = 0.0
        self.sitz_phasen = []
        self.ereignisse = []                       # (bild, art) - fuer Pruefung und Bericht

    # ------------------------------------------------------------------ Stil-Hilfen
    def T(self, d):
        return max(2, int(round(d * self.stil["tempo"])))

    @property
    def art(self):
        return self.stil["art"]

    def handform(self, frame, side, form):
        if form not in hand43.HANDFORMEN43:
            raise ValueError(f"unbekannte Handform {form}")
        self.handformen.append((frame, side, form))

    def _im_rumpf(self, f, lok):
        """Punkt im Raum der Figur (Wurzel; x links, y hinten, z oben) -> Ruhe-Raum des Oberkoerpers.
        Die Handziele haengen am Oberkoerper (Elternknochen 'torso'): sitzt die Figur, sind Becken und Oberkoerper um
        sitz_tief nach unten und sitz_zurueck nach hinten verschoben; neigt sie sich vor, dreht sich alles um das Becken."""
        s = self.sitz.bei(f)[0]
        neig = self.rumpf.bei(f)[0] + self.stil["haltung"]["rumpf"] * (1.0 - 0.6 * s) + self._stoss_bei(f, "rumpf")[0]
        hb, hs = self.huefte.bei(f), self._stoss_bei(f, "huefte")           # Becken (rechts, hoch, vor) - z.B. in die Knie
        sz, sy = sitz_teile(s)
        p = Vector((lok[0] - hb[0] - hs[0], lok[1] - self.sitz_zurueck * sy + hb[2] + hs[2], lok[2] + self.sitz_tief * sz - hb[1] - hs[1]))
        pz = self.S["hueft_z"] + 0.04
        a = math.radians(neig)
        y, z = p.y, p.z - pz
        return Vector((p.x, y * math.cos(a) + z * math.sin(a), -y * math.sin(a) + z * math.cos(a) + pz))

    def _lokal(self, punkt, f):
        x, y = self.pos_bei(f)
        h = math.radians(self.dreh.bei(f)[0])
        dx, dy, dz = punkt[0] - x, punkt[1] - y, punkt[2] - self.z0
        c, sn = math.cos(-h), math.sin(-h)
        return self._im_rumpf(f, (dx * c - dy * sn, dx * sn + dy * c, dz))

    def hand_genau(self, side, punkt, f, grenze=0.93):
        """Handziel, mit dem das Handgelenk in Bild f auf einem Weltpunkt liegt (solange der Arm reicht) - beruecksichtigt
        Sitzen und Vorneigen. Gibt (ziel, reichweite)."""
        M, s = self.M, (1 if side == "L" else -1)
        lok = self._lokal(punkt, f)
        sh = Vector((s * M["schulter"][0], M["schulter"][1], M["schulter"][2]))
        v = lok - sh
        reich = v.length / self.S["arm"]
        if reich > grenze:
            v = v.normalized() * grenze * self.S["arm"]
        hand = sh + v
        wr = (s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2])
        return (hand.x - wr[0], hand.z - wr[2], -(hand.y - wr[1])), reich

    def hand_zu(self, side, ziel, f, reich=0.86):
        """Wie motion3.hand_zu (Hand zeigt auf einen Weltpunkt), aber auch im Sitzen und beim Vorneigen richtig."""
        M, s = self.M, (1 if side == "L" else -1)
        lok = self._lokal(ziel, f)
        sh = Vector((s * M["schulter"][0], M["schulter"][1], M["schulter"][2]))
        hand = sh + (lok - sh).normalized() * reich * self.S["arm"]
        wr = (s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2])
        return (hand.x - wr[0], hand.z - wr[2], -(hand.y - wr[1]))

    # ------------------------------------------------------------------ Gesten
    def geste(self, f, side, ziel, dauer=10, form=None, art=None, ausholen=None):
        """Hand zu einem Ziel (Handziel wie hand_lokal) - Dauer, Kurve und Ausholen nach Stil."""
        d = self.T(dauer)
        art = art or self.art
        a = self.stil["antizipation"] if ausholen is None else ausholen
        start = self.hand[side].bei(f)
        vor = tuple(s0 - 0.09 * a * (z0 - s0) for s0, z0 in zip(start, ziel))
        if a >= 0.5 and self.reich_ziel(side, vor) > 0.97:
            a = 0.0                     # Ausholen wuerde den Arm ueberstrecken (z.B. aus der Ruhelage nach unten) - weglassen
        if a >= 0.5:
            self.hand[side].bewege(f, ziel, d, art, vorlauf=0.09 * a, vd=max(2, round(3 * a)))
        else:
            self.hand[side].setze(f, ziel, d, art)
        if form:
            self.handform(f + max(1, d // 3), side, form)
        return f + d

    def reich_ziel(self, side, ziel):
        """Wie weit der Arm fuer ein Handziel (rechts, hoch, vor - relativ zur Ruhelage) gestreckt ist (1 = ganz)."""
        M, s = self.M, (1 if side == "L" else -1)
        wr = Vector((s * M["handgelenk"][0] + ziel[0], M["handgelenk"][1] - ziel[2], M["handgelenk"][2] + ziel[1]))
        sh = Vector((s * M["schulter"][0], M["schulter"][1], M["schulter"][2]))
        return (wr - sh).length / self.S["arm"]

    def hand_zurueck(self, f, side, dauer=12, form="rund"):
        d = self.T(dauer)
        self.hand[side].setze(f, (0.0, 0.0, 0.0), d, "weich")
        if form:
            self.handform(f + max(1, d // 2), side, form)
        return f + d

    def winken(self, f, side, dauer=34, hoehe=0.06):
        M = self.M
        hoch = self.hand_lokal(side, (M["schulter"][0] + 0.12, -0.08, M["C"][2] + hoehe))
        e = self.geste(f, side, hoch, 9, "winken")
        per = max(5, self.T(8))
        amp = {"max": 0.065, "lea": 0.030, "brandt": 0.035, "gerda": 0.05}.get(self.cid, 0.045)
        n = max(2, round(dauer / per))
        for i in range(n):
            self.stoss(e + i * per, f"hand.{side}", (amp if i % 2 == 0 else -amp, 0.0, 0.0), per, "beule")
        self.ereignisse.append((f, "winken"))
        return e + n * per

    def daumen_hoch(self, f, side, halten=18):
        M = self.M
        ziel = self.hand_lokal(side, (M["schulter"][0] + 0.10, -0.22, M["schulter"][2] - 0.02))   # vor der Brust, aussen
        e = self.geste(f, side, ziel, 9, "daumen")
        self.stoss(e, f"hand.{side}", (0.0, 0.025, 0.0), 8, "nicken")
        self.ereignisse.append((f, "daumen"))
        return e + halten

    def zeigen43(self, f, side, punkt, reich=0.86, dauer=9):
        ziel = self.hand_zu(side, punkt, f, reich=reich)
        e = self.geste(f, side, ziel, dauer, "zeigefinger")
        if self.cid == "brandt":                     # praezise: kurzer, sauberer Halt mit kleinem Nachdruck
            self.stoss(e, f"hand.{side}", (0.0, 0.0, 0.012), 6, "nicken")
        self.ereignisse.append((f, "zeigen"))
        return e

    def greifen43(self, f, side, punkt, dauer=10, grenze=0.92):
        """Hand faehrt mit offener Greifhand zum Gegenstand, schliesst beim Ankommen. Gibt (bild_kontakt, reichweite)."""
        ziel, reich = self.hand_genau(side, punkt, f + self.T(dauer), grenze)
        e = self.geste(f, side, ziel, dauer, "greifen")
        self.handform(e, side, "halten")
        self.ereignisse.append((e, "greifen"))
        return e, reich

    # ------------------------------------------------------------------ Drehen
    def umdrehen43(self, f0, richtung, dauer=12):
        kv = {"max": 0.5, "lea": 0.62, "brandt": 0.32, "gerda": 0.45}.get(self.cid, 0.5)
        d = self.T(dauer)
        e = self.umdrehen(f0, richtung, dauer=d, kopf_vorweg=kv)
        if self.cid == "max":
            self.stoss(f0 + 2, "huefte", (0.0, 0.018, 0.0), 6, "beule")        # kleiner Hopser
        elif self.cid == "brandt":
            self.stoss(e - 2, "rumpf", (-2.0, 0.0, 0.0), 6, "nicken")         # zackiger Halt
        self.ereignisse.append((f0, "drehen"))
        return e

    # ------------------------------------------------------------------ Gehen
    def gehen43(self, f0, ziel, ende_richtung=None, gang=None):
        """Gehen im eigenen Stil; gang (dict) ueberschreibt einzelne Werte, z.B. vorsichtiges Tragen."""
        g = dict(self.stil["geh"], **(gang or {}))
        takt, st = g["takt"], g["streuung"]
        schritt = g["schritt"] * self.beinlaenge
        hub = g["hub"] * self.beinlaenge
        x0, y0 = self.pos.bei(f0)
        h0 = self.dreh.bei(f0)[0]
        dx, dy = ziel[0] - x0, ziel[1] - y0
        L = math.hypot(dx, dy)
        d = (dx / L, dy / L)
        hw = h0 + wrap(math.degrees(math.atan2(dx, -dy)) - h0)
        he = hw if ende_richtung is None else hw + wrap(ende_richtung - hw)
        n = max(2, round(L / schritt) + 1)
        s = L / (n - 1)
        fs = f0 + 5
        t = fs
        reihe = ("R", "L") if self.rnd.random() < 0.5 else ("L", "R")
        vorher = 0.0
        for k in range(n):
            side = reihe[k % 2]
            basis = takt if 0 < k < n - 1 else max(5, round(takt * 0.85))
            dur = max(4, basis + (self.rnd.choice((-1, 0, 0, 0, 1)) if 0 < k < n - 2 and st > 0.03 else 0))
            if k < n - 2:
                entlang = min(L, max(vorher + 0.3 * s, s * (k + 1) * (1.0 + self.rnd.uniform(-st, st) * 0.5)))
            else:
                entlang = min(L, s * (k + 1))
            vorher = entlang
            c = (x0 + d[0] * entlang, y0 + d[1] * entlang)
            hk = hw if k < n - 2 else he          # die letzten zwei Fuesse symmetrisch zur Endrichtung (sonst springt der
                                                  # Koerper nach dem Gehen von der Fussmitte zum Ziel - gemessen 3 cm)
            lx, ly = links(math.radians(hk))
            sg = 1 if side == "L" else -1
            spur = self.hx * g["spur"]
            ziel_fuss = (c[0] + lx * sg * spur, c[1] + ly * sg * spur, hk)
            hh = hub * (0.65 if k in (0, n - 1) else 1.0) * (1.0 + self.rnd.uniform(-st, st) * 1.5)
            self.zuege[side].append(dict(f0=t, f1=t + dur, von=self.stand[side], nach=ziel_fuss, hub=hh))
            self.stand[side] = ziel_fuss
            t += dur
        fe = t
        self.pos.setze(fs, (x0, y0), 1, "linear")
        self.pos.setze(fs + 1, (ziel[0], ziel[1]), fe - fs + 1, "gehen")
        if abs(hw - h0) > 1:
            self.dreh.setze(fs - 1, (hw,), takt + 2, "weich")
        if abs(he - hw) > 1:
            self.dreh.setze(fe - 2 * takt, (he,), 2 * takt + 2, "weich")
        self.gehen_phasen.append(dict(fs=fs, fe=fe, s=s, d=d, takt=takt, v43=True, gang=g))
        self.ereignisse.append((fs, "gehen"))
        return fe

    def _gehschicht(self, f):
        alle = self.gehen_phasen
        self.gehen_phasen = [ph for ph in alle if not ph.get("v43")]
        try:
            h, r, k, hand = super()._gehschicht(f)       # Rennen (4.2) und alte Gehphasen
        finally:
            self.gehen_phasen = alle
        for ph in alle:
            if not ph.get("v43"):
                continue
            g = ph.get("gang", self.stil["geh"])
            fs, fe, takt = ph["fs"], ph["fe"], ph["takt"]
            if f < fs - 7 or f > fe + 22:
                continue
            w = _glatt(max(0.0, min(1.0, (f - fs) / takt, (fe - f) / takt)))
            for side in "LR":
                z = self._zug_bei(side, f)
                if z is None:
                    continue
                u = (f - z["f0"]) / (z["f1"] - z["f0"])
                sg = 1 if side == "R" else -1
                h[1] += (-0.017 - 0.011 * math.cos(2 * math.pi * u)) * w * g["bob"]
                h[0] += sg * 0.011 * math.sin(math.pi * u) * w * g["huefte"]
                r[1] += (3.0 if side == "L" else -3.0) * math.sin(math.pi * u) * w * (0.5 + 0.5 * g["huefte"])
                r[2] += -sg * 1.5 * math.sin(math.pi * u) * w * g["huefte"]
            r[0] += g["neigung"] * w
            k[0] += -2.5 * w
            for side in "LR":
                rel = self._fuss_rel(side, f - 2, ph)
                frei = 1.0 - min(1.0, sum(abs(v) for v in self.hand[side].bei(f)) * 5)
                hand[side][2] += -0.11 * rel * w * frei * g["arme"]
                hand[side][1] += 0.02 * abs(rel) * w * frei * g["arme"]
            if fs - 7 <= f < fs + 3:
                b = math.sin(math.pi * (f - (fs - 7)) / 10)
                r[0] += -3.5 * b * self.stil["antizipation"]
                h[1] += -0.014 * b * self.stil["antizipation"]
            if f >= fe - 1:
                t = f - (fe - 1)
                r[0] += 7.0 * math.exp(-t / 5.0) * math.sin(t * 0.42) * (0.5 + 0.5 * self.stil["reaktion"])
                h[1] += -0.022 * math.exp(-t / 3.5) * min(1.0, t / 2.0)
                k[0] += -3.0 * math.exp(-t / 5.0) * math.sin(t * 0.42 - 0.6)
        return h, r, k, hand

    # ------------------------------------------------------------------ Lachen, Erschrecken, Stolpern
    def lachen43(self, f, dauer=36, staerke=1.0):
        cid, s = self.cid, staerke * self.stil["reaktion"]
        M = self.M
        if cid == "max":
            self.stoss(f, "rumpf", (12.0 * s, 0.0, 0.0), self.T(14), "nicken")           # kruemmt sich vor Lachen
            self.stoesse.append((f + 4, "rumpf", (3.2 * s, 0.0, 0.0), dauer, "lachen"))
            self.stoss(f + 2, "kopf", (-8.0 * s, 0.0, 3.0), dauer, "nicken")
            knie = self.hand_lokal("L", (M["huefte"][0] + 0.06, -0.14, self.S["hueft_z"] - 0.06))
            self.geste(f + 3, "L", knie, 6, "flach")
            for i in range(2):
                self.stoss(f + 10 + i * 7, "hand.L", (0.0, -0.03, 0.0), 6, "beule")
            self.hand_zurueck(f + 26, "L")
        elif cid == "lea":
            mund = self.hand_lokal("R", (0.05, -0.20, M["C"][2] - 0.75 * self.S["R"]))
            self.geste(f, "R", mund, 10, "flach")
            self.stoesse.append((f + 3, "rumpf", (1.1 * s, 0.0, 0.0), dauer, "lachen"))
            self.stoss(f + 2, "kopf", (-2.0, 0.0, 7.0 * s), dauer, "nicken")
            self.hand_zurueck(f + dauer, "R")
        elif cid == "brandt":
            self.stoesse.append((f, "rumpf", (1.0 * s, 0.0, 0.0), int(dauer * 0.6), "lachen"))
            for i in range(2):
                self.stoss(f + i * 9, "kopf", (3.0 * s, 0.0, 0.0), 8, "nicken")
        elif cid == "gerda":
            bauch = self.hand_lokal("L", (0.06, -0.24, self.S["hueft_z"] + 0.12))
            self.geste(f, "L", bauch, 8, "flach")
            self.stoesse.append((f + 2, "rumpf", (3.0 * s, 0.0, 0.0), int(dauer * 1.3), "lachen"))
            self.stoss(f, "kopf", (-10.0 * s, 0.0, 2.0), int(dauer * 1.2), "nicken")
            self.hand_zurueck(f + int(dauer * 1.3), "L")
        else:
            self.lachen(f, dauer, staerke)
        self.ereignisse.append((f, "lachen"))

    def erschrecken43(self, f, staerke=1.0):
        cid, s = self.cid, staerke * self.stil["reaktion"]
        M = self.M
        if cid == "max":
            self.stoss(f, "huefte", (0.0, 0.030 * s, 0.025 * s), 8, "beule")
            self.stoss(f, "rumpf", (-12.0 * s, 0.0, 0.0), 14, "nicken")
            self.stoss(f, "kopf", (-6.0 * s, 0.0, 0.0), 14, "nicken")
            for side in "LR":
                hoch = self.hand_lokal(side, (M["schulter"][0] + 0.16, -0.10, M["schulter"][2] + 0.22))
                self.hand[side].setze(f, hoch, 5, "zack")
                self.handform(f + 1, side, "offen")
        elif cid == "lea":
            self.stoss(f, "rumpf", (-4.0 * s, 0.0, 0.0), 12, "nicken")
            self.stoss(f, "kopf", (-4.0 * s, 0.0, 0.0), 12, "nicken")
        elif cid == "brandt":
            self.stoss(f, "huefte", (0.0, 0.014, 0.0), 5, "beule")
            self.stoss(f, "rumpf", (-6.0 * s, 0.0, 0.0), 8, "nicken")
        elif cid == "gerda":
            brust = self.hand_lokal("L", (0.05, -0.18, M["schulter"][2] - 0.10))
            self.hand["L"].setze(f, brust, 6, "zack")
            self.handform(f + 2, "L", "flach")
            self.stoss(f, "rumpf", (-9.0 * s, 0.0, 0.0), 16, "nicken")
            self.stoss(f, "kopf", (-6.0 * s, 0.0, 0.0), 16, "nicken")
        self.ereignisse.append((f, "erschrecken"))

    def stolpern(self, f, richtung_xy):
        """Straucheln nach dem Bremsen: Oberkoerper kippt vor, Arme rudern, ein Ausfallschritt faengt ab."""
        self.stoss(f, "rumpf", (20.0, 0.0, 6.0), 16, "nachschwingen")
        self.stoss(f, "kopf", (-10.0, 0.0, 0.0), 16, "nachschwingen")
        for i, side in enumerate("LR"):
            ruder = self.hand_lokal(side, (self.M["schulter"][0] + 0.22, -0.18, self.M["schulter"][2] + 0.10 + 0.08 * i))
            self.hand[side].setze(f + i * 2, ruder, 5, "zack")
            self.handform(f + 1, side, "offen")
        self.schritt(f + 3, (richtung_xy[0] * 0.13, richtung_xy[1] * 0.13), dauer=6)
        self.ereignisse.append((f, "stolpern"))
        return f + 12

    def uhr_ansehen(self, f, side="L", dauer=30):
        M = self.M
        uhr = self.hand_lokal(side, (0.07, -0.24, M["schulter"][2] - 0.06))
        e = self.geste(f, side, uhr, 9, "faust")
        self.kopf.setze(e - 3, (16.0, 6.0 if side == "L" else -6.0, 0.0), 8, "weich")
        self.kopf.setze(f + dauer, (0.0, 0.0, 0.0), 10, "weich")
        self.hand_zurueck(f + dauer, side)
        self.ereignisse.append((f, "uhr"))
        return f + dauer + 10

    # ------------------------------------------------------------------ Sitzen
    def sitzmasse(self, sitz_z):
        """Wie tief und wie weit nach hinten das Becken beim Sitzen auf einer Sitzflaeche in Welthoehe sitz_z muss."""
        hz, zb = self.S["hueft_z"], self.S["z0"]
        ziel = sitz_z - self.z0 + (hz - zb) + 0.004
        tief = max(0.0, hz - ziel)
        ober = (hz - ANKLE_Z) / 2.0
        knie_z = ANKLE_Z + ober
        dz = max(0.0, min(ober * 0.9, ziel - knie_z))
        zurueck = math.sqrt(max(0.0, ober ** 2 - dz ** 2)) * 0.92
        return tief, zurueck

    def hinsetzen(self, f, sitz_z, dauer=22, haende="knie"):
        d = self.T(dauer)
        self.sitz_tief, self.sitz_zurueck = self.sitzmasse(sitz_z)
        a = max(3, round(6 * max(0.4, self.stil["antizipation"])))
        self.stoss(f - a, "huefte", (0.0, -0.018, 0.0), a + 3, "beule")      # leicht in die Knie
        self.stoss(f - a, "kopf", (10.0, 0.0, 0.0), d + a, "beule")           # Blick nach unten/hinten
        art = "sanft" if self.cid in ("lea", "gerda") else "weich"
        self.sitz.setze(f, (1.0,), d, art)
        self.stoss(f, "rumpf", (24.0 if self.cid != "lea" else 16.0, 0.0, 0.0), d, "beule")   # Gegengewicht nach vorn
        self.stoss(f + d - 1, "huefte", (0.0, -0.010 * self.stil["reaktion"], 0.0), 7, "beule")  # Nachfedern
        if haende == "knie":
            for side in "LR":
                knie = self.hand_lokal(side, self.knie_punkt())
                self.geste(f + d // 2, side, knie, 12, "rund")
        self.sitz_phasen.append((f - a, f + d + 8, "hinsetzen"))
        self.ereignisse.append((f, "hinsetzen"))
        return f + d

    def knie_punkt(self):
        """Hand auf dem Oberschenkel einer sitzenden Figur (Ruhe-Raum des Oberkoerpers, Handziele haengen daran)."""
        return (self.M["huefte"][0] + 0.03, -0.70 * self.sitz_zurueck - 0.02, self.S["hueft_z"] + 0.05)

    def sitzt(self, f, sitz_z):
        """Figur sitzt schon ab Bild f (z.B. Szenenbeginn)."""
        self.sitz_tief, self.sitz_zurueck = self.sitzmasse(sitz_z)
        self.sitz = Kurve((1.0,))
        self.sitz_phasen.append((f, f, "sitzt"))
        return self

    def aufstehen(self, f, dauer=18):
        d = self.T(dauer)
        a = max(3, round(6 * max(0.4, self.stil["antizipation"])))
        self.stoss(f - a, "rumpf", (30.0 if self.cid != "lea" else 20.0, 0.0, 0.0), d + a, "beule")
        self.sitz.setze(f, (0.0,), d, "weich")
        self.stoss(f + d - 2, "huefte", (0.0, 0.012, 0.0), 7, "beule")
        for side in "LR":
            self.hand_zurueck(f + d - 4, side)
        self.sitz_phasen.append((f - a, f + d + 8, "aufstehen"))
        self.ereignisse.append((f, "aufstehen"))
        return f + d

    # ------------------------------------------------------------------ Gewicht und Zappeln
    def _gewicht_plan(self, f0, f1):
        self._gw = []
        a0, a1 = self.stil["gewicht"]["abstand"]
        g0, g1 = self.stil["gewicht"]["groesse"]
        f, seite = f0 + self.rnd.randint(10, 36), self.rnd.choice((-1, 1))
        while f < f1:
            frei = not any(ph["fs"] - 14 <= f <= ph["fe"] + 24 for ph in self.gehen_phasen + self.lauf_phasen)
            if frei and self.sitz.bei(f)[0] < 0.1:
                self._gw.append((f, seite * self.rnd.uniform(g0, g1)))
                seite = -seite
            f += self.rnd.randint(a0, a1)

    def _gewicht_bei(self, f):
        cur = 0.0
        dauer = self.T(30)
        for fk, ziel in self._gw:
            if f <= fk:
                break
            cur = cur + (ziel - cur) * _glatt(min(1.0, (f - fk) / dauer))
        frei = 1.0 - max(self._gehgewicht(f), self._schrittgewicht(f))
        return cur * frei

    def zappeln(self, f0, f1, ruhig=()):
        """Kleine eigene Bewegungen im Stand (Stil 'zappeln'): wippen, Gewicht schnell wechseln, umschauen."""
        if not self.stil.get("zappeln"):
            return []
        plan, f = [], f0 + self.rnd.randint(20, 45)
        while f < f1:
            frei = (not any(ph["fs"] - 10 <= f <= ph["fe"] + 20 for ph in self.gehen_phasen + self.lauf_phasen)
                    and not any(a <= f <= b for a, b in ruhig) and self.sitz.bei(f)[0] < 0.1)
            if frei:
                art = self.rnd.choice(("wippen", "wippen", "umschauen"))
                if art == "wippen":
                    for i in range(2):
                        self.stoss(f + i * 7, "huefte", (0.0, 0.010, 0.0), 6, "beule")
                else:
                    self.stoss(f, "kopf", (0.0, self.rnd.choice((-12.0, 12.0)), 0.0), 18, "beule")
                plan.append((f, art))
            f += self.rnd.randint(45, 80)
        self.ereignisse += [(fr, f"zappeln_{a}") for fr, a in plan]
        return plan

    # ------------------------------------------------------------------ Backen
    def backen(self, f0, f1):
        rig, pb = self.rig, self.rig.pose.bones
        if rig.animation_data is None or rig.animation_data.action is None:
            new_action(rig, f"ACT_spiel_{self.cid}")
        self._gewicht_plan(f0, f1)
        sd = self.seed * 7.31
        L = self.lebendig
        periode, atem_st = self.stil["atem"]
        hr, hk = self.stil["haltung"]["rumpf"], self.stil["haltung"]["kopf"]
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
            s = self.sitz.bei(f)[0]
            s_runter, s_zurueck = sitz_teile(s)
            gw = self._gewicht_bei(f) * (1.0 - s)
            t = f / FPS
            atmen = math.sin(2 * math.pi * t / periode + sd)
            nz = lambda i, frq: noise.noise(Vector((t * frq, sd + i * 3.7, 0.5)))
            bewegt = max(self._gehgewicht(f), self._schrittgewicht(f))
            ruhe = 1.0 - 0.6 * bewegt
            knie = self.knie * (1.0 - bewegt) * (1.0 - s)
            b = self.huefte.bei(f)
            st = self._stoss_bei(f, "huefte")
            m1._loc(pb["hips"], f, rechts=b[0] + gh[0] + gw + st[0],
                    hoch=b[1] + gh[1] - knie - abs(gw) * 0.22 + 0.0035 * atem_st * atmen * L * ruhe + st[1] - self.sitz_tief * s_runter,
                    vor=b[2] + gh[2] + st[2] - self.sitz_zurueck * s_zurueck)
            m1._rot(pb["hips"], f, kippen=gw * 150.0)
            b = self.rumpf.bei(f)
            st = self._stoss_bei(f, "rumpf")
            m1._rot(pb["torso"], f, nicken=b[0] + gr[0] + hr * (1.0 - 0.6 * s) + (0.8 * atem_st * atmen + 0.8 * nz(1, 0.35)) * L * ruhe + st[0],
                    drehen=b[1] + gr[1] + 1.4 * nz(2, 0.25) * L * ruhe + st[1],
                    kippen=b[2] + gr[2] - gw * 230.0 + 0.8 * nz(3, 0.3) * L * ruhe + st[2])
            b = self.kopf.bei(f)
            st = self._stoss_bei(f, "kopf")
            m1._rot(pb["head"], f, nicken=b[0] + gk[0] + hk + 1.3 * nz(4, 0.45) * L + st[0],
                    drehen=b[1] + gk[1] + 2.0 * nz(5, 0.3) * L + st[1],
                    kippen=b[2] + gk[2] + gw * 120.0 + 1.6 * nz(6, 0.4) * L + st[2])
            for side, sg in (("L", 1), ("R", -1)):
                b = self.hand[side].bei(f)
                st = self._stoss_bei(f, f"hand.{side}")
                aktiv = min(1.0, (abs(b[0]) + abs(b[1]) + abs(b[2])) * 6)
                m1._loc(pb[f"ik_hand.{side}"], f,
                        rechts=b[0] + ghand[side][0] + 0.004 * nz(7 + sg, 0.5) * L + st[0],
                        hoch=b[1] + ghand[side][1] + (0.003 + 0.008 * aktiv) * nz(9 + sg, 0.8) * L + st[1] + knie * 0.6,
                        vor=b[2] + ghand[side][2] + (0.006 + 0.008 * aktiv) * nz(11 + sg, 0.4) * L + st[2])
        for fc in fcurves_of(rig):
            if '["face"]["' in fc.data_path:
                continue
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
            fc.update()
        set_interpolation(rig, "CONSTANT", path_contains='["face"]["')
        schutz = [(ph["fs"] - 6, ph["fe"] + 6) for ph in self.gehen_phasen + self.lauf_phasen]
        m41.glaetten(rig, f0, f1, schutz=schutz)
        for frame, side, form in sorted(self.handformen):
            if f0 - 10 <= frame <= f1:
                hand43.handform(rig, side, form, frame=max(f0, frame))
        pbf = rig.pose.bones["face"]
        for f in range(f0, f1 + 1):
            hb, kb = self.brauen.bei(f)
            puls = sum(s_ * 0.4 * math.sin(math.pi * (f - a) / 12.0) ** 2 for a, s_ in self.akzente4 if 0 <= f - a <= 12)
            pbf["brauen_hoch"] = max(-1.0, min(1.0, hb + puls))
            pbf["brauen_kipp"] = max(-1.0, min(1.0, kb))
            pbf.keyframe_insert('["brauen_hoch"]', frame=f)
            pbf.keyframe_insert('["brauen_kipp"]', frame=f)
        m4.brauen_weich(rig)


blinzeln43 = m41.blinzeln41
blicke_backen = m41.blicke_backen
gesicht_backen = m41.gesicht_backen
brauen_weich = m41.brauen_weich
Kurve = Kurve
