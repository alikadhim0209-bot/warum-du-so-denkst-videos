"""Gesichtssystem v3: flache Zeichnung, die immer zur Kamera zeigt und auf dem Kopf verrutscht, wenn er sich dreht.

Direkt an den sechs Referenzvideos ausgerichtet:
- Gesicht sitzt klein und dicht in der Kopfmitte (Augenabstand etwa ein Viertel der Kopfbreite), viel Weiss drumherum.
- Normalauge ist das Halblid: kurzer dicker Balken, darunter haengt ein schwarzer Halbpunkt.
- Brauen sind kurze dicke Striche dicht ueber den Augen; Muender klein und dunkel.
- Jede Linie hat leicht wechselnde Staerke und eine leichte Unruhe. Beides ist fest je Figur, also in jedem Bild gleich
  (kein Flackern).
Steuerung ueber Zahlen am Knochen "face": augen, brauen, mund, schweiss, wangen, traene, dazu blick_x und blick_y.
"""
import math

import bpy
from mathutils import Vector, noise

from ..bl_utils import set_interpolation
from ..v2.face2 import Flaeche, _fein, arc, ell

AUGEN = ["lid", "punkt", "strich", "froh", "zu", "ring", "ring_gross", "ring_klein", "kneif", "lid_tief", "schraeg",
         "ungleich"]
BRAUEN = ["keine", "neutral", "boese", "traurig", "hoch", "skeptisch", "besorgt", "streng"]
MUND = ["linie", "kurz", "laecheln", "grinsen", "traurig", "wellig", "schief", "o_klein", "oval", "offen", "offen_gross",
        "zaehne", "zaehne_leicht", "mbp", "fv", "l", "rund", "lachen", "schrei", "kringel"]
EXTRAS = ["schweiss", "wangen", "traene"]

# Mundbilder der Lippensynchronisation (Buchstaben wie bei Rhubarb Lip Sync)
VISEME = {"X": None, "A": "mbp", "B": "zaehne_leicht", "C": "oval", "D": "offen_gross", "E": "rund", "F": "o_klein",
          "G": "fv", "H": "l"}

# Stimmung -> (Augen, Brauen, Mund, Extras, Blick)
STIMMUNG = {
    "neutral": ("lid", "keine", "linie", (), (0, 0)),
    "gluecklich": ("froh", "keine", "grinsen", (), (0, 0)),
    "traurig": ("lid_tief", "traurig", "traurig", ("traene",), (0, -0.6)),
    "wuetend": ("schraeg", "boese", "zaehne", (), (0, 0)),
    "aengstlich": ("ring_klein", "besorgt", "wellig", ("schweiss",), (0, 0)),
    "ueberrascht": ("ring", "hoch", "o_klein", (), (0, 0)),
    "geschockt": ("ring_gross", "hoch", "offen_gross", ("schweiss",), (0, 0)),
    "verwirrt": ("ungleich", "skeptisch", "schief", (), (0, 0)),
    "lachend": ("froh", "hoch", "lachen", (), (0, 0)),
    "sprechend": ("lid", "neutral", "offen", (), (0, 0)),
    "schreiend": ("kneif", "boese", "schrei", (), (0, 0)),
    "nachdenklich": ("lid", "skeptisch", "mbp", (), (0.9, 0.2)),
    "skeptisch": ("lid_tief", "skeptisch", "schief", (), (0, 0)),
    "verlegen": ("punkt", "besorgt", "wellig", ("wangen", "schweiss"), (0.6, -0.5)),
    "freundlich": ("punkt", "keine", "laecheln", (), (0, 0)),
    "streng": ("lid", "streng", "linie", (), (0, 0)),
    "schlaf": ("zu", "keine", "kurz", (), (0, 0)),
}
ZWOELF = ["neutral", "gluecklich", "traurig", "wuetend", "aengstlich", "ueberrascht", "geschockt", "verwirrt",
          "lachend", "sprechend", "schreiend", "nachdenklich"]


class Stift:
    """Gezeichnete Linie: Staerke schwankt langsam (Druck der Hand), Verlauf ist leicht unruhig, Enden rund."""
    _nr = 0

    def strich(self, pts, width, mat, layer=0, closed=False, spitz=0.78, druck=0.28, wellig=1.0):
        pts = _fein(pts, closed, 0.004)
        n = len(pts)
        self._nr += 1
        sd = self.seed + 0.618 * self._nr
        s = [0.0]
        for i in range(1, n):
            s.append(s[-1] + math.dist(pts[i - 1], pts[i]))
        total = (s[-1] + (math.dist(pts[-1], pts[0]) if closed else 0.0)) or 1e-6
        m = self._mat(mat)
        left, right, ends = [], [], []
        for i, (x, y) in enumerate(pts):
            a = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
            b = pts[(i + 1) % n] if (closed or i < n - 1) else pts[i]
            dx, dy = b[0] - a[0], b[1] - a[1]
            d = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / d, dx / d
            if closed:      # Rauschen auf einem Kreis abtasten, damit Anfang und Ende zusammenpassen
                ph = 2 * math.pi * s[i] / total
                q = total / (2 * math.pi)
                p1 = Vector((math.cos(ph) * q * 11.0, math.sin(ph) * q * 11.0, sd))
                p2 = Vector((math.cos(ph) * q * 16.0, math.sin(ph) * q * 16.0, sd + 4.0))
            else:
                p1, p2 = Vector((s[i] * 11.0, sd * 1.3, 0.5)), Vector((s[i] * 16.0, sd * 2.1 + 3.0, 1.5))
            off = self.unruhe * wellig * 2.0 * noise.noise(p1)
            w = width * (1.0 + druck * 1.6 * noise.noise(p2))
            if not closed:
                e = min(s[i], total - s[i]) / (0.8 * width)
                if e < 1.0:
                    w *= spitz + (1.0 - spitz) * math.sin(e * math.pi / 2)
            x, y = x + nx * off, y + ny * off
            left.append(self._v(x + nx * w / 2, y + ny * w / 2, layer))
            right.append(self._v(x - nx * w / 2, y - ny * w / 2, layer))
            if not closed and i in (0, n - 1):
                ends.append((x, y, w))
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            self.faces.append((left[i], right[i], right[j], left[j]))
            self.face_mat.append(m)
        for (x, y, w) in ends:
            self.disc(x, y, w / 2, w / 2, mat, layer, n=10, rings=1)


class Blatt(Stift, Flaeche):
    """Flaches Zeichenblatt: u nach rechts, v nach oben (Meter), Blickrichtung +Z."""

    def __init__(self, seed=1.0, unruhe=0.0012, z0=0.0):
        Flaeche.__init__(self, seed, unruhe)
        self.z0 = z0

    def _p(self, u, v, layer):
        return (u, v, self.z0 + 0.0012 * layer)


def halb(cx, cy, rx, ry, a0, a1, n=14):
    """Kreisabschnitt als geschlossene Form (Bogen von a0 bis a1 Grad, Sehne schliesst)."""
    return arc(cx, cy, rx, ry, a0, a1, n)


def tropfen(cx, cy, r):
    return [(cx, cy + 2.0 * r)] + arc(cx, cy, r, r, 45, -225, 12)


def umriss(R, wackel, seed, n=120):
    """Kopfumriss wie mit der Hand gezogen: Kreis mit wenigen flachen Beulen. Liefert Punkte gegen den Uhrzeigersinn."""
    p2, p3, p5 = seed * 1.7, seed * 2.9 + 1.0, seed * 0.7 + 2.0
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        r = R * (1.0 + wackel * (0.022 * math.sin(2 * t + p2) + 0.016 * math.sin(3 * t + p3) + 0.008 * math.sin(5 * t + p5)))
        pts.append((r * math.cos(t), r * math.sin(t)))
    return pts


def kopf_blatt(R, S, seed, z0=0.0):
    """Kopf als Zeichnung: weisse Flaeche und eine von Hand gezogene Kontur mit sichtbarem Ansatz."""
    d = Blatt(seed, 0.0, z0)
    pts = umriss(R, S["wackel"], seed)
    d.poly(pts, "haut", 0, rings=1)
    n = len(pts)
    start = int(n * (0.60 + 0.08 * math.sin(seed * 5.0)))        # Ansatz der Linie unten links
    ueber = int(n * 0.045)                                       # so weit zieht der Stift ueber den Anfang hinaus
    linie = []
    for j in range(n + ueber + 1):
        x, y = pts[(start + j) % n]
        t = j / (n + ueber)
        f = 1.0 + (S["kontur"] / R) * (-0.22 * max(0.0, 1 - t * 9) + 0.20 * max(0.0, (t - 0.90) * 10))
        linie.append((x * f, y * f))
    d.strich(linie, S["kontur"], "tusche", 1, spitz=0.45, druck=0.34, wellig=0.0)
    return d


class Zeichner:
    """Alle Gesichtsteile. k = Kopfradius, lw = Linienstaerke. Masse sind Anteile des Kopfradius."""

    def __init__(self, k, lw):
        self.k, self.lw = k, lw
        self.EX, self.EY, self.MY = 0.26 * k, 0.09 * k, -0.31 * k
        self.BY = self.EY + 0.195 * k

    # ---- Augen: d = fester Teil, p = Teil, der dem Blick folgt
    def augen(self, d, p, var):
        k, LW, EY = self.k, self.lw, self.EY
        for s in (-1, 1):
            x = s * self.EX
            art = var
            if var == "ungleich":
                art = "ring" if s < 0 else "lid"
            if art in ("lid", "lid_tief", "schraeg"):
                if art == "lid":
                    a, b, ry, yy = (x - 0.125 * k, EY + 0.050 * k), (x + 0.125 * k, EY + 0.050 * k), 0.082 * k, EY + 0.035 * k
                elif art == "lid_tief":
                    a, b, ry, yy = (x - 0.125 * k, EY + 0.010 * k), (x + 0.125 * k, EY + 0.010 * k), 0.050 * k, EY - 0.005 * k
                else:
                    a, b = (x + s * 0.130 * k, EY + 0.095 * k), (x - s * 0.120 * k, EY + 0.015 * k)
                    ry, yy = 0.078 * k, EY + 0.038 * k
                p.poly(halb(x, yy, 0.074 * k, ry, 180, 360), "tusche", 0, rings=1)
                d.strich([a, b], LW, "tusche", 2)
            elif art == "punkt":
                p.disc(x, EY, 0.060 * k, 0.076 * k, "tusche", 0, n=20, rings=1)
            elif art == "strich":
                d.strich([(x - 0.105 * k, EY), (x + 0.105 * k, EY + 0.004 * k)], LW, "tusche", 1)
            elif art == "froh":
                d.strich(arc(x, EY - 0.045 * k, 0.110 * k, 0.105 * k, 20, 160, 12), LW, "tusche", 1)
            elif art == "zu":
                d.strich(arc(x, EY + 0.055 * k, 0.105 * k, 0.070 * k, 200, 340, 12), LW, "tusche", 1)
            elif art in ("ring", "ring_gross", "ring_klein"):
                rx, ry, pr = {"ring": (0.130, 0.108, 0.036), "ring_gross": (0.158, 0.142, 0.030),
                              "ring_klein": (0.120, 0.100, 0.019)}[art]
                d.disc(x, EY, rx * k, ry * k, "weiss", 0, n=26, rings=1)
                d.strich(ell(x, EY, rx * k, ry * k, 28), LW * 0.82, "tusche", 1, closed=True)
                p.disc(x, EY, pr * k, pr * k * 1.08, "tusche", 3, n=14, rings=1)
            elif art == "kneif":
                d.strich([(x + s * 0.095 * k, EY + 0.075 * k), (x - s * 0.075 * k, EY), (x + s * 0.095 * k, EY - 0.075 * k)],
                         LW, "tusche", 1)

    def blickweite(self, var):
        return {"lid": 0.050, "lid_tief": 0.045, "schraeg": 0.040, "punkt": 0.040, "ring": 0.058, "ring_gross": 0.080,
                "ring_klein": 0.060, "ungleich": 0.045}.get(var, 0.0) * self.k

    # ---- Brauen
    def brauen(self, d, var):
        k, LW, BY = self.k, self.lw * 0.95, self.BY
        for s in (-1, 1):
            x = s * self.EX
            if var == "neutral":
                d.strich([(x - 0.110 * k, BY), (x + 0.110 * k, BY + 0.006 * k)], LW, "tusche", 4)
            elif var == "boese":
                d.strich([(x + s * 0.125 * k, BY + 0.060 * k), (x - s * 0.105 * k, BY - 0.050 * k)], LW * 1.1, "tusche", 4)
            elif var == "traurig":
                d.strich([(x + s * 0.125 * k, BY - 0.030 * k), (x - s * 0.100 * k, BY + 0.065 * k)], LW, "tusche", 4)
            elif var == "hoch":
                d.strich(arc(x, BY + 0.055 * k, 0.120 * k, 0.060 * k, 25, 155, 10), LW, "tusche", 4)
            elif var == "skeptisch":
                if s < 0:
                    d.strich(arc(x, BY + 0.065 * k, 0.120 * k, 0.065 * k, 20, 150, 10), LW, "tusche", 4)
                else:
                    d.strich([(x - 0.110 * k, BY - 0.030 * k), (x + 0.115 * k, BY - 0.015 * k)], LW, "tusche", 4)
            elif var == "besorgt":
                d.strich([(x + s * 0.120 * k, BY + 0.005 * k), (x, BY + 0.050 * k), (x - s * 0.095 * k, BY + 0.100 * k)],
                         LW, "tusche", 4)
            elif var == "streng":
                d.strich([(x + s * 0.135 * k, BY - 0.020 * k), (x - s * 0.130 * k, BY - 0.045 * k)], LW * 1.15, "tusche", 4)

    # ---- Mund
    def _offen(self, d, form, lw, zaehne=None, zunge=None):
        d.poly(form, "mund_innen", 0, rings=1)
        if zunge:
            d.poly(zunge, "zunge", 1, rings=1)
        if zaehne:
            d.poly(zaehne, "weiss", 2, rings=1)
        d.strich(form, lw, "tusche", 3, closed=True, wellig=0.5)

    def mund(self, d, var):
        k, LW, MY = self.k, self.lw, self.MY
        if var == "linie":
            d.strich([(-0.125 * k, MY), (0.125 * k, MY + 0.004 * k)], LW, "tusche", 1)
        elif var == "kurz":
            d.strich([(-0.060 * k, MY), (0.060 * k, MY)], LW, "tusche", 1)
        elif var == "laecheln":
            d.strich(arc(0, MY + 0.095 * k, 0.190 * k, 0.140 * k, 215, 325, 14), LW, "tusche", 1)
        elif var == "grinsen":
            form = [(-0.215 * k, MY + 0.060 * k), (0.215 * k, MY + 0.060 * k)] + arc(0, MY + 0.060 * k, 0.215 * k, 0.165 * k, 350, 190, 14)
            d.poly(form, "weiss", 0, rings=1)
            for x in (-0.110, -0.037, 0.037, 0.110):
                d.strich([(x * k, MY + 0.055 * k), (x * k, MY + 0.060 * k - 0.150 * k * math.sqrt(max(0.0, 1 - (x / 0.215) ** 2)))],
                         LW * 0.45, "tusche", 1, spitz=1.0)
            d.strich(form, LW * 0.85, "tusche", 2, closed=True, wellig=0.5)
        elif var == "traurig":
            d.strich(arc(0, MY - 0.105 * k, 0.165 * k, 0.115 * k, 35, 145, 14), LW, "tusche", 1)
        elif var == "wellig":
            d.strich([((-0.170 + 0.340 * i / 18) * k, MY + 0.026 * k * math.sin(i / 18 * 3.0 * math.pi)) for i in range(19)],
                     LW, "tusche", 1, wellig=0.3)
        elif var == "schief":
            d.strich([(-0.120 * k, MY - 0.012 * k), (0.030 * k, MY - 0.008 * k), (0.110 * k, MY + 0.025 * k), (0.160 * k, MY + 0.072 * k)],
                     LW, "tusche", 1)
        elif var == "o_klein":
            self._offen(d, ell(0, MY, 0.050 * k, 0.060 * k, 16), LW * 0.70)
        elif var == "oval":
            self._offen(d, ell(0, MY - 0.010 * k, 0.105 * k, 0.074 * k, 22), LW * 0.75,
                        zunge=halb(0, MY - 0.050 * k, 0.062 * k, 0.030 * k, 0, 180, 8))
        elif var == "offen":
            form = [(-0.120 * k, MY + 0.045 * k), (0.120 * k, MY + 0.045 * k)] + arc(0, MY + 0.045 * k, 0.120 * k, 0.170 * k, 350, 190, 14)
            self._offen(d, form, LW * 0.78, zunge=halb(0, MY - 0.095 * k, 0.070 * k, 0.045 * k, 10, 170, 8))
        elif var == "offen_gross":
            self._offen(d, ell(0, MY - 0.045 * k, 0.140 * k, 0.175 * k, 26), LW * 0.80,
                        zaehne=halb(0, MY + 0.060 * k, 0.105 * k, 0.062 * k, 20, 160, 8),
                        zunge=halb(0, MY - 0.180 * k, 0.085 * k, 0.060 * k, 15, 165, 8))
        elif var in ("zaehne", "zaehne_leicht"):
            w, h, nx = (0.190, 0.072, 5) if var == "zaehne" else (0.125, 0.045, 3)
            form = ([(-w * k, MY + h * k * 0.6)] + arc(0, MY + h * k * 0.6, w * k, h * k * 0.5, 170, 10, 6) + [(w * k, MY + h * k * 0.6)]
                    + arc(0, MY - h * k * 0.6, w * k, h * k * 0.5, 350, 190, 6))
            d.poly(form, "weiss", 0, rings=1)
            for i in range(1, nx):
                x = (-w + 2 * w * i / nx) * k
                d.strich([(x, MY + h * k * 0.95), (x, MY - h * k * 0.95)], LW * 0.42, "tusche", 1, spitz=1.0)
            if var == "zaehne":
                d.strich([(-w * k, MY), (w * k, MY)], LW * 0.42, "tusche", 1, spitz=1.0)
            d.strich(form, LW * 0.80, "tusche", 2, closed=True, wellig=0.4)
        elif var == "mbp":
            d.strich([(-0.105 * k, MY - 0.004 * k), (0, MY + 0.010 * k), (0.105 * k, MY - 0.004 * k)], LW * 1.12, "tusche", 1)
        elif var == "fv":
            d.poly([(-0.060 * k, MY), (0.060 * k, MY), (0.052 * k, MY - 0.052 * k), (-0.052 * k, MY - 0.052 * k)], "weiss", 0, rings=1)
            d.strich([(-0.060 * k, MY - 0.004 * k), (-0.052 * k, MY - 0.052 * k), (0.052 * k, MY - 0.052 * k), (0.060 * k, MY - 0.004 * k)],
                     LW * 0.5, "tusche", 1, spitz=1.0)
            d.strich([(-0.115 * k, MY), (0.115 * k, MY)], LW, "tusche", 2)
        elif var == "l":
            self._offen(d, ell(0, MY - 0.010 * k, 0.090 * k, 0.066 * k, 20), LW * 0.72,
                        zunge=ell(0, MY + 0.012 * k, 0.050 * k, 0.030 * k, 12))
        elif var == "rund":
            self._offen(d, ell(0, MY - 0.015 * k, 0.068 * k, 0.086 * k, 20), LW * 0.85)
        elif var == "lachen":
            form = [(-0.215 * k, MY + 0.075 * k), (0.215 * k, MY + 0.075 * k)] + arc(0, MY + 0.075 * k, 0.215 * k, 0.270 * k, 350, 190, 16)
            self._offen(d, form, LW * 0.85,
                        zaehne=[(-0.180 * k, MY + 0.068 * k), (0.180 * k, MY + 0.068 * k), (0.160 * k, MY + 0.010 * k), (-0.160 * k, MY + 0.010 * k)],
                        zunge=halb(0, MY - 0.150 * k, 0.110 * k, 0.070 * k, 10, 170, 8))
        elif var == "schrei":
            self._offen(d, ell(0, MY - 0.085 * k, 0.165 * k, 0.215 * k, 28), LW * 0.85,
                        zaehne=halb(0, MY + 0.050 * k, 0.130 * k, 0.070 * k, 15, 165, 8),
                        zunge=halb(0, MY - 0.250 * k, 0.100 * k, 0.085 * k, 15, 165, 8))
        elif var == "kringel":
            d.strich([(-0.160 * k, MY - 0.055 * k), (-0.085 * k, MY + 0.030 * k), (0, MY - 0.012 * k), (0.085 * k, MY + 0.030 * k),
                      (0.160 * k, MY - 0.055 * k)], LW, "tusche", 1)

    # ---- Zusaetze
    def extra(self, d, var):
        k, LW = self.k, self.lw
        if var == "schweiss":
            form = tropfen(0.640 * k, 0.420 * k, 0.062 * k)
            d.poly(form, "tropfen", 5, rings=1)
            d.strich(form, LW * 0.55, "tusche", 6, closed=True, wellig=0.3)
        elif var == "traene":
            form = tropfen(-self.EX - 0.035 * k, self.EY - 0.250 * k, 0.045 * k)
            d.poly(form, "tropfen", 5, rings=1)
            d.strich(form, LW * 0.5, "tusche", 6, closed=True, wellig=0.3)
        elif var == "wangen":
            for s in (-1, 1):
                d.disc(s * (self.EX + 0.200 * k), self.EY - 0.215 * k, 0.090 * k, 0.052 * k, "wange", 0, n=16, rings=1)

    def fest(self, d, was):
        k, LW = self.k, self.lw
        if was == "brille":
            for s in (-1, 1):
                d.strich(ell(s * self.EX, self.EY + 0.01 * k, 0.185 * k, 0.165 * k, 28), LW * 0.62, "tusche", 7, closed=True)
            d.strich([(-self.EX + 0.185 * k, self.EY + 0.03 * k), (self.EX - 0.185 * k, self.EY + 0.03 * k)], LW * 0.62, "tusche", 7,
                     spitz=1.0)
        elif was == "schnurrbart":      # sitzt zwischen Augen und Mund, der Mund bleibt darunter sichtbar
            y = self.MY + 0.175 * k
            form = [(0, y + 0.042 * k), (0.100 * k, y + 0.052 * k), (0.205 * k, y + 0.008 * k), (0.240 * k, y - 0.062 * k),
                    (0.140 * k, y - 0.034 * k), (0, y - 0.016 * k), (-0.140 * k, y - 0.034 * k), (-0.240 * k, y - 0.062 * k),
                    (-0.205 * k, y + 0.008 * k), (-0.100 * k, y + 0.052 * k)]
            d.poly(form, "haar", 5, rings=1)
            d.strich(form, LW * 0.55, "tusche", 6, closed=True, wellig=0.4)
        elif was == "bart":             # Kinnbart unter dem Mund
            y = self.MY - 0.120 * k
            form = [(-0.095 * k, y), (0.095 * k, y), (0.070 * k, y - 0.130 * k), (0, y - 0.215 * k), (-0.070 * k, y - 0.130 * k)]
            d.poly(form, "haar", 0, rings=1)
            d.strich(form, LW * 0.55, "tusche", 1, closed=True, wellig=0.5)
        elif was == "sommersprossen":
            for s in (-1, 1):
                for dx, dy in ((0.14, -0.17), (0.22, -0.20), (0.18, -0.25)):
                    d.disc(s * (self.EX + dx * k * 0.6), self.EY + dy * k, 0.012 * k, 0.012 * k, "haar", 0, n=8, rings=1)


def _treiber(ob, rig, prop, ausdruck):
    for p in ("hide_render", "hide_viewport"):
        drv = ob.driver_add(p).driver
        drv.type = "SCRIPTED"
        var = drv.variables.new()
        var.name, var.type = "v", "SINGLE_PROP"
        var.targets[0].id = rig
        var.targets[0].data_path = f'pose.bones["face"]["{prop}"]'
        drv.expression = ausdruck


def _blick_treiber(ob, rig, weite):
    for i, prop in ((0, "blick_x"), (1, "blick_y")):
        drv = ob.driver_add("location", i).driver
        drv.type = "SCRIPTED"
        var = drv.variables.new()
        var.name, var.type = "v", "SINGLE_PROP"
        var.targets[0].id = rig
        var.targets[0].data_path = f'pose.bones["face"]["{prop}"]'
        drv.expression = f"v * {weite * (1.0 if i == 0 else 0.6):.5f}"


def build_face(cid, rig, coll, S, materials, karte, spec_gesicht=None, seed=1.0, vor=0.0, tiefe=None):
    """Alle Varianten bauen. Das Gesicht haengt an einem Anker, der dem Knochen "gesicht" folgt und sich wie die
    Kopfkarte zur Kamera dreht."""
    R = S["R"]
    z = Zeichner(R * S.get("gesicht", 1.0), S["linie"])
    pb = rig.pose.bones["face"]
    anker = bpy.data.objects.new(f"FC_{cid}_anker", None)
    anker.empty_display_size = 0.05
    coll.objects.link(anker)
    # Der Anker haengt an der Kopfscheibe (dreht sich also mit ihr zur Kamera). Seine Lage folgt dem Knochen "gesicht",
    # wird aber auf eine Ebene dicht vor der Scheibe gedrueckt. So liegt das Gesicht immer flach auf dem Kopf und
    # hinter Haaren, Hueten und Haenden. Zeigt der Kopf von der Kamera weg, schrumpft der Anker auf null (unsichtbar).
    anker.parent = karte
    c = anker.constraints.new("COPY_LOCATION")
    c.target, c.subtarget = rig, "gesicht"
    c = anker.constraints.new("LIMIT_LOCATION")
    c.owner_space = "LOCAL"
    c.use_min_z = c.use_max_z = True
    c.min_z = c.max_z = tiefe if tiefe else vor + 0.012     # Abstand vor der Kopfmitte (zur Kamera hin)
    anker["v3_blickpruefung"] = True
    a = (rig.data.bones["gesicht"].head_local - rig.data.bones["kopf_form"].head_local).length
    for i in range(3):
        drv = anker.driver_add("scale", i).driver
        drv.type = "SCRIPTED"
        for nm, bone in (("d1", "gesicht"), ("d2", "kopf_form")):
            var = drv.variables.new()
            var.name, var.type = nm, "LOC_DIFF"
            var.targets[1].id = rig
            var.targets[1].bone_target = bone
        # Winkel zwischen Blickrichtung des Gesichts und Richtung zur Kamera (Kosinussatz): sichtbar bis etwa 98 Grad,
        # also auch genau im Profil, wie in den Referenzen.
        drv.expression = f"d1*d1 - d2*d2 < {a * a:.6f} + {0.30 * a:.6f}*d2"
    objs = [anker]

    def fertig(d, name, merkmal, variante, idx):
        if not d.verts:
            d.disc(0, 0, 0.0004, 0.0004, "tusche", 0, n=3, rings=1)
        ob = d.build(name, coll, materials)
        ob.parent = anker
        ob["v3_merkmal"], ob["v3_variante"], ob["v3_index"] = merkmal, variante, idx
        objs.append(ob)
        return ob

    unruhe = 0.0006 + 0.0022 * S["wackel"]
    z0 = 0.0
    for prop in ("blick_x", "blick_y"):
        pb[prop] = 0.0
        pb.id_properties_ui(prop).update(min=-1.0, max=1.0)
    pb["augen"] = 0
    pb.id_properties_ui("augen").update(min=0, max=len(AUGEN) - 1, description=" | ".join(f"{i}={v}" for i, v in enumerate(AUGEN)))
    for idx, var in enumerate(AUGEN):
        d, p = Blatt(seed + idx * 0.37, unruhe, z0), Blatt(seed + idx * 0.53, unruhe, z0)
        z.augen(d, p, var)
        _treiber(fertig(d, f"FC_{cid}_augen_{var}", "augen", var, idx), rig, "augen", f"v != {idx}")
        ob = fertig(p, f"FC_{cid}_pupillen_{var}", "pupillen", var, idx)
        _treiber(ob, rig, "augen", f"v != {idx}")
        if z.blickweite(var):
            _blick_treiber(ob, rig, z.blickweite(var))
    for merkmal, liste, fn in (("brauen", BRAUEN, z.brauen), ("mund", MUND, z.mund)):
        pb[merkmal] = 0
        pb.id_properties_ui(merkmal).update(min=0, max=len(liste) - 1,
                                            description=" | ".join(f"{i}={v}" for i, v in enumerate(liste)))
        for idx, var in enumerate(liste):
            d = Blatt(seed + 3 + idx * 0.41, unruhe, z0)
            fn(d, var)
            _treiber(fertig(d, f"FC_{cid}_{merkmal}_{var}", merkmal, var, idx), rig, merkmal, f"v != {idx}")
    for var in EXTRAS:
        pb[var] = 0
        pb.id_properties_ui(var).update(min=0, max=1)
        d = Blatt(seed + 5, unruhe, z0)
        z.extra(d, var)
        _treiber(fertig(d, f"FC_{cid}_extra_{var}", "extra", var, 1), rig, var, "v < 0.5")
    for was, wert in (spec_gesicht or {}).items():
        if not wert or was not in ("brille", "schnurrbart", "bart", "sommersprossen"):
            continue
        d = Blatt(seed + 9, unruhe, z0)
        z.fest(d, was)
        fertig(d, f"FC_{cid}_fest_{was}", "fest", was, 0)
    return objs


def set_face(rig, frame=None, stimmung=None, augen=None, brauen=None, mund=None, blick=None, **extras):
    """Gesicht setzen; mit frame als harter Wechsel im Zeitverlauf. blick = (x, y) von -1 bis 1."""
    werte = {}
    if stimmung:
        a, b, m, ex, bl = STIMMUNG[stimmung]
        werte.update(augen=a, brauen=b, mund=m, **{e: (1 if e in ex else 0) for e in EXTRAS})
        if blick is None:
            blick = bl
    for key, val in (("augen", augen), ("brauen", brauen), ("mund", mund)):
        if val is not None:
            werte[key] = val
    werte.update(extras)
    listen = {"augen": AUGEN, "brauen": BRAUEN, "mund": MUND}
    pb = rig.pose.bones["face"]
    for key, val in werte.items():
        pb[key] = listen[key].index(val) if isinstance(val, str) else int(val)
        if frame is not None:
            pb.keyframe_insert(f'["{key}"]', frame=frame)
    if blick is not None:
        pb["blick_x"], pb["blick_y"] = float(blick[0]), float(blick[1])
        if frame is not None:
            pb.keyframe_insert('["blick_x"]', frame=frame)
            pb.keyframe_insert('["blick_y"]', frame=frame)
    if frame is not None:
        set_interpolation(rig, "CONSTANT", path_contains='["face"]["')
