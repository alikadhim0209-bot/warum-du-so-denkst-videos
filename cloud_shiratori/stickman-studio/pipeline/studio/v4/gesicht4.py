"""Gesichtssystem Version 4. Braucht bpy.

Gegenueber Version 3:
- Gesichtsmerkmale je Figur einstellbar: Augenabstand, Augenhoehe, Augengroesse, Brauendicke und -laenge,
  Mundbreite und -hoehe, Ruheauge und Ruhemund, feste Merkmale (Brillen, Sonnenbrille, Baerte, Falten,
  Sommersprossen, Wimpern, Wangenrot).
- Augenbrauen beweglich: jede Braue ist ein eigenes Teil; brauen_hoch (heben/senken) und brauen_kipp (boese/traurig
  kippen) lassen sie stufenlos bewegen, zusaetzlich zu den 8 Brauenformen.
- Neue Augenformen: oval (grosse Punktaugen wie R5), schmal (Strichaugen wie R4), schlitz (Zwischenbild beim Blinzeln).
- Neue Muender: zunge (Zunge raus), feixen (schiefes Grinsen mit Zaehnen).
- Kopfumriss je Figur: rund bis leicht eckig, unten abgeflacht (Hamsterbacken, Doppelkinn).
"""
import math

import bpy

from ..bl_utils import set_interpolation
from ..v2.face2 import arc, ell
from ..v3.gesicht3 import Blatt, halb, tropfen

AUGEN = ["lid", "punkt", "oval", "schmal", "froh", "zu", "schlitz", "ring", "ring_gross", "ring_klein", "kneif",
         "lid_tief", "schraeg", "ungleich"]
BRAUEN = ["keine", "neutral", "boese", "traurig", "hoch", "skeptisch", "besorgt", "streng"]
MUND = ["linie", "kurz", "laecheln", "grinsen", "traurig", "wellig", "schief", "o_klein", "oval", "offen", "offen_gross",
        "zaehne", "zaehne_leicht", "mbp", "fv", "l", "rund", "lachen", "schrei", "kringel", "zunge", "feixen"]
EXTRAS = ["schweiss", "wangen", "traene"]
FEST = ["brille", "brille_rund", "sonnenbrille", "schnurrbart", "walross", "kinnbart", "sommersprossen", "falten",
        "wimpern", "wangen_fest"]

VISEME = {"X": None, "A": "mbp", "B": "zaehne_leicht", "C": "oval", "D": "offen_gross", "E": "rund", "F": "o_klein",
          "G": "fv", "H": "l"}
# Wie weit ein Mund offen ist (0 zu, 1 weit offen) - fuer die Lippenpruefung
OFFENHEIT = {"linie": 0.0, "kurz": 0.0, "mbp": 0.0, "laecheln": 0.05, "schief": 0.05, "wellig": 0.05, "traurig": 0.05,
             "kringel": 0.05, "fv": 0.15, "grinsen": 0.25, "feixen": 0.25, "zaehne": 0.25, "zaehne_leicht": 0.3,
             "o_klein": 0.4, "l": 0.45, "oval": 0.55, "rund": 0.6, "zunge": 0.5, "offen": 0.75, "lachen": 0.9,
             "offen_gross": 1.0, "schrei": 1.0}

# Stimmung -> (Augen, Brauen, Mund, Extras, Blick, Brauen heben, Brauen kippen)
STIMMUNG = {
    "neutral": ("lid", "keine", "linie", (), (0, 0), 0.0, 0.0),
    "gluecklich": ("froh", "keine", "grinsen", (), (0, 0), 0.2, 0.0),
    "traurig": ("lid_tief", "traurig", "traurig", ("traene",), (0, -0.6), 0.0, -0.4),
    "wuetend": ("schraeg", "boese", "zaehne", (), (0, 0), -0.2, 0.5),
    "aengstlich": ("ring_klein", "besorgt", "wellig", ("schweiss",), (0, 0), 0.4, -0.3),
    "ueberrascht": ("ring", "hoch", "o_klein", (), (0, 0), 0.6, 0.0),
    "geschockt": ("ring_gross", "hoch", "offen_gross", ("schweiss",), (0, 0), 0.9, 0.0),
    "verwirrt": ("ungleich", "skeptisch", "schief", (), (0, 0), 0.2, 0.0),
    "lachend": ("froh", "hoch", "lachen", (), (0, 0), 0.4, 0.0),
    "sprechend": ("lid", "neutral", "offen", (), (0, 0), 0.1, 0.0),
    "schreiend": ("kneif", "boese", "schrei", (), (0, 0), -0.1, 0.6),
    "nachdenklich": ("lid", "skeptisch", "mbp", (), (0.9, 0.3), 0.1, 0.0),
    "skeptisch": ("lid_tief", "skeptisch", "schief", (), (0, 0), 0.0, 0.0),
    "verlegen": ("punkt", "besorgt", "wellig", ("wangen", "schweiss"), (0.6, -0.5), 0.2, -0.3),
    "freundlich": ("punkt", "keine", "laecheln", (), (0, 0), 0.1, 0.0),
    "streng": ("lid", "streng", "linie", (), (0, 0), -0.2, 0.3),
    "frech": ("lid", "skeptisch", "feixen", (), (0, 0), 0.1, 0.0),
    "albern": ("froh", "hoch", "zunge", (), (0, 0), 0.3, 0.0),
}
ZWOELF = ["neutral", "gluecklich", "traurig", "wuetend", "aengstlich", "ueberrascht", "geschockt", "verwirrt",
          "lachend", "sprechend", "schreiend", "nachdenklich"]


# --------------------------------------------------------------------------- Kopfumriss
def umriss4(R, eckig=2.0, unten_flach=0.0, wackel=0.5, seed=1.0, n=120):
    """Kopfumriss wie mit der Hand gezogen: rund bis leicht eckig (Superellipse), unten abflachbar, mit flachen Beulen."""
    p2, p3, p5 = seed * 1.7, seed * 2.9 + 1.0, seed * 0.7 + 2.0
    e = 2.0 / max(2.0, eckig)
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        c, s = math.cos(t), math.sin(t)
        x = math.copysign(abs(c) ** e, c)
        y = math.copysign(abs(s) ** e, s)
        if y < 0:
            y *= 1.0 - unten_flach
        k = R * (1.0 + wackel * (0.022 * math.sin(2 * t + p2) + 0.016 * math.sin(3 * t + p3) + 0.008 * math.sin(5 * t + p5)))
        pts.append((x * k, y * k))
    return pts


def kopf_blatt4(R, S, seed, z0=0.0):
    d = Blatt(seed, 0.0, z0)
    pts = umriss4(R, S.get("kopf_eckig", 2.0), S.get("kopf_unten_flach", 0.0), S["wackel"], seed)
    d.poly(pts, "haut", 0, rings=1)
    n = len(pts)
    start = int(n * (0.60 + 0.08 * math.sin(seed * 5.0)))
    ueber = int(n * 0.045)
    linie = []
    for j in range(n + ueber + 1):
        x, y = pts[(start + j) % n]
        t = j / (n + ueber)
        f = 1.0 + (S["kontur"] / R) * (-0.22 * max(0.0, 1 - t * 9) + 0.20 * max(0.0, (t - 0.90) * 10))
        linie.append((x * f, y * f))
    d.strich(linie, S["kontur"], "tusche", 1, spitz=0.45, druck=0.34, wellig=0.0)
    return d


# --------------------------------------------------------------------------- Zeichner
class Zeichner4:
    """Alle Gesichtsteile, mit den Merkmalen einer Figur. k = Gesichtsgroesse, lw = Linienstaerke."""

    def __init__(self, k, lw, G):
        G = G or {}
        self.k, self.lw, self.G = k, lw, G
        self.EX = 0.26 * k * G.get("augen_abstand", 1.0)
        self.EY = (0.09 + G.get("augen_hoehe", 0.0)) * k
        self.MY = (-0.31 + G.get("mund_hoehe", 0.0)) * k
        self.BY = self.EY + 0.195 * k * G.get("brauen_abstand", 1.0)
        self.e = G.get("augen_groesse", 1.0)
        self.bd = G.get("brauen_dicke", 1.0)
        self.bl = G.get("brauen_laenge", 1.0)
        self.mb = G.get("mund_breite", 1.0)
        self.wimpern = "wimpern" in (G.get("fest") or [])

    # ---- Augen (d = fester Teil, p = Teil, der dem Blick folgt)
    def augen(self, d, p, var):
        k, LW, EY, e = self.k, self.lw, self.EY, self.e
        ke = k * e
        for s in (-1, 1):
            x = s * self.EX
            art = ("ring" if s < 0 else "lid") if var == "ungleich" else var
            oben = EY + 0.06 * ke
            if art in ("lid", "lid_tief", "schraeg", "schlitz"):
                if art == "lid":
                    a, b, ry, yy = (x - 0.125 * ke, EY + 0.050 * ke), (x + 0.125 * ke, EY + 0.050 * ke), 0.082 * ke, EY + 0.035 * ke
                elif art == "lid_tief":
                    a, b, ry, yy = (x - 0.125 * ke, EY + 0.010 * ke), (x + 0.125 * ke, EY + 0.010 * ke), 0.050 * ke, EY - 0.005 * ke
                elif art == "schlitz":
                    a, b, ry, yy = (x - 0.12 * ke, EY - 0.010 * ke), (x + 0.12 * ke, EY - 0.010 * ke), 0.026 * ke, EY - 0.022 * ke
                else:
                    a, b = (x + s * 0.130 * ke, EY + 0.095 * ke), (x - s * 0.120 * ke, EY + 0.015 * ke)
                    ry, yy = 0.078 * ke, EY + 0.038 * ke
                p.poly(halb(x, yy, 0.074 * ke, ry, 180, 360), "tusche", 0, rings=1)
                d.strich([a, b], LW, "tusche", 2)
                oben = max(a[1], b[1])
            elif art == "punkt":
                p.disc(x, EY, 0.060 * ke, 0.076 * ke, "tusche", 0, n=20, rings=1)
            elif art == "oval":
                p.disc(x, EY, 0.066 * ke, 0.100 * ke, "tusche", 0, n=22, rings=1)
                oben = EY + 0.10 * ke
            elif art == "schmal":
                d.strich(arc(x, EY - 0.05 * ke, 0.105 * ke, 0.05 * ke, 50, 130, 8), LW * 0.95, "tusche", 1)
            elif art == "froh":
                d.strich(arc(x, EY - 0.045 * ke, 0.110 * ke, 0.105 * ke, 20, 160, 12), LW, "tusche", 1)
                oben = EY + 0.06 * ke
            elif art == "zu":
                d.strich(arc(x, EY + 0.055 * ke, 0.105 * ke, 0.070 * ke, 200, 340, 12), LW, "tusche", 1)
            elif art in ("ring", "ring_gross", "ring_klein"):
                rx, ry, pr = {"ring": (0.130, 0.108, 0.036), "ring_gross": (0.158, 0.142, 0.030),
                              "ring_klein": (0.120, 0.100, 0.019)}[art]
                d.disc(x, EY, rx * ke, ry * ke, "weiss", 0, n=26, rings=1)
                d.strich(ell(x, EY, rx * ke, ry * ke, 28), LW * 0.82, "tusche", 1, closed=True)
                p.disc(x, EY, pr * ke, pr * ke * 1.08, "tusche", 3, n=14, rings=1)
                oben = EY + ry * ke
            elif art == "kneif":
                d.strich([(x + s * 0.095 * ke, EY + 0.075 * ke), (x - s * 0.075 * ke, EY), (x + s * 0.095 * ke, EY - 0.075 * ke)],
                         LW, "tusche", 1)
            if self.wimpern and art not in ("zu", "froh", "kneif", "schmal"):
                aussen = x + s * 0.11 * ke
                for dx, dy, l in ((0.0, 0.0, 0.075), (-0.05, 0.022, 0.06)):
                    x0, y0 = aussen + s * dx * ke, oben + dy * ke
                    d.strich([(x0, y0), (x0 + s * l * 0.75 * ke, y0 + l * ke)], LW * 0.55, "tusche", 3, spitz=0.4)

    def blickweite(self, var):
        return {"lid": 0.050, "lid_tief": 0.045, "schraeg": 0.040, "schlitz": 0.04, "punkt": 0.040, "oval": 0.045,
                "ring": 0.058, "ring_gross": 0.080, "ring_klein": 0.060, "ungleich": 0.045}.get(var, 0.0) * self.k * self.e

    # ---- Brauen: eine Seite, um den Brauenmittelpunkt (0, 0) gezeichnet
    def braue(self, d, var, s):
        k, LW, bl = self.k, self.lw * 0.95 * self.bd, self.bl
        if var == "neutral":
            d.strich([(-0.110 * k * bl, 0), (0.110 * k * bl, 0.006 * k)], LW, "tusche", 4)
        elif var == "boese":
            d.strich([(s * 0.125 * k * bl, 0.060 * k), (-s * 0.105 * k * bl, -0.050 * k)], LW * 1.1, "tusche", 4)
        elif var == "traurig":
            d.strich([(s * 0.125 * k * bl, -0.030 * k), (-s * 0.100 * k * bl, 0.065 * k)], LW, "tusche", 4)
        elif var == "hoch":
            d.strich(arc(0, 0.055 * k, 0.120 * k * bl, 0.060 * k, 25, 155, 10), LW, "tusche", 4)
        elif var == "skeptisch":
            if s < 0:
                d.strich(arc(0, 0.065 * k, 0.120 * k * bl, 0.065 * k, 20, 150, 10), LW, "tusche", 4)
            else:
                d.strich([(-0.110 * k * bl, -0.030 * k), (0.115 * k * bl, -0.015 * k)], LW, "tusche", 4)
        elif var == "besorgt":
            d.strich([(s * 0.120 * k * bl, 0.005 * k), (0, 0.050 * k), (-s * 0.095 * k * bl, 0.100 * k)], LW, "tusche", 4)
        elif var == "streng":
            d.strich([(s * 0.135 * k * bl, -0.020 * k), (-s * 0.130 * k * bl, -0.045 * k)], LW * 1.15, "tusche", 4)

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
        elif var in ("grinsen", "feixen"):
            if var == "grinsen":
                form = [(-0.215 * k, MY + 0.060 * k), (0.215 * k, MY + 0.060 * k)] + arc(0, MY + 0.060 * k, 0.215 * k, 0.165 * k, 350, 190, 14)
            else:
                form = [(-0.160 * k, MY + 0.010 * k), (0.205 * k, MY + 0.085 * k)] + arc(0.02 * k, MY + 0.03 * k, 0.19 * k, 0.11 * k, 345, 195, 12)
            d.poly(form, "weiss", 0, rings=1)
            for x in (-0.110, -0.037, 0.037, 0.110):
                top = MY + 0.055 * k if var == "grinsen" else MY + (0.02 + 0.18 * (x + 0.16)) * k
                d.strich([(x * k, top), (x * k, MY + 0.060 * k - 0.150 * k * math.sqrt(max(0.0, 1 - (x / 0.215) ** 2)))],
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
        elif var == "zunge":
            form = [(-0.130 * k, MY + 0.030 * k), (0.130 * k, MY + 0.030 * k)] + arc(0, MY + 0.030 * k, 0.130 * k, 0.090 * k, 350, 190, 12)
            d.poly(form, "mund_innen", 0, rings=1)
            zunge = [(-0.065 * k, MY - 0.03 * k), (0.065 * k, MY - 0.03 * k)] + arc(0, MY - 0.03 * k, 0.065 * k, 0.12 * k, 360, 180, 10)
            d.poly(zunge, "zunge", 2, rings=1)
            d.strich(form, LW * 0.8, "tusche", 3, closed=True, wellig=0.4)
            d.strich(zunge, LW * 0.6, "tusche", 4, closed=True, wellig=0.4)

    # ---- Zusaetze und feste Merkmale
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
        k, LW, EX, EY, MY = self.k, self.lw, self.EX, self.EY, self.MY
        if was == "brille_rund":
            for s in (-1, 1):
                d.strich(ell(s * EX, EY + 0.01 * k, 0.185 * k, 0.165 * k, 28), LW * 0.62, "tusche", 7, closed=True)
            d.strich([(-EX + 0.185 * k, EY + 0.03 * k), (EX - 0.185 * k, EY + 0.03 * k)], LW * 0.62, "tusche", 7, spitz=1.0)
        elif was == "brille":
            for s in (-1, 1):
                x0, x1 = s * EX - 0.19 * k, s * EX + 0.19 * k
                form = [(x0, EY + 0.13 * k), (x1, EY + 0.13 * k), (x1 - 0.02 * k, EY - 0.11 * k), (x0 + 0.02 * k, EY - 0.11 * k)]
                d.strich(form, LW * 0.62, "tusche", 7, closed=True, wellig=0.3)
            d.strich([(-EX + 0.19 * k, EY + 0.08 * k), (EX - 0.19 * k, EY + 0.08 * k)], LW * 0.6, "tusche", 7, spitz=1.0)
        elif was == "sonnenbrille":
            for s in (-1, 1):
                x0, x1 = s * EX - 0.20 * k, s * EX + 0.20 * k
                form = [(x0, EY + 0.12 * k), (x1, EY + 0.12 * k)] + arc(s * EX, EY + 0.12 * k, 0.20 * k, 0.21 * k, 360, 180, 12)
                d.poly(form, "glas", 6, rings=1)
                d.strich(form, LW * 0.6, "tusche", 7, closed=True, wellig=0.3)
                d.strich([(s * EX - 0.11 * k, EY + 0.06 * k), (s * EX - 0.03 * k, EY + 0.0 * k)], LW * 0.5, "weiss", 8, spitz=0.6)
            d.strich([(-EX + 0.20 * k, EY + 0.10 * k), (EX - 0.20 * k, EY + 0.10 * k)], LW * 0.7, "tusche", 7, spitz=1.0)
        elif was in ("schnurrbart", "walross"):
            y = MY + 0.175 * k
            g = 1.0 if was == "schnurrbart" else 1.35
            form = [(0, y + 0.042 * k * g), (0.100 * k * g, y + 0.052 * k * g), (0.205 * k * g, y + 0.008 * k),
                    (0.240 * k * g, y - 0.062 * k * g), (0.140 * k * g, y - 0.034 * k * g), (0, y - 0.016 * k * g),
                    (-0.140 * k * g, y - 0.034 * k * g), (-0.240 * k * g, y - 0.062 * k * g), (-0.205 * k * g, y + 0.008 * k),
                    (-0.100 * k * g, y + 0.052 * k * g)]
            d.poly(form, "haar", 5, rings=1)
            d.strich(form, LW * 0.55, "tusche", 6, closed=True, wellig=0.4)
            if was == "walross":
                for x in (-0.15, -0.05, 0.05, 0.15):
                    d.strich([(x * k * g, y + 0.02 * k), (x * 1.2 * k * g, y - 0.05 * k)], LW * 0.32, "tusche", 6, spitz=0.6)
        elif was == "kinnbart":
            y = MY - 0.120 * k
            form = [(-0.095 * k, y), (0.095 * k, y), (0.070 * k, y - 0.130 * k), (0, y - 0.215 * k), (-0.070 * k, y - 0.130 * k)]
            d.poly(form, "haar", 0, rings=1)
            d.strich(form, LW * 0.55, "tusche", 1, closed=True, wellig=0.5)
        elif was == "sommersprossen":
            for s in (-1, 1):
                for dx, dy in ((0.14, -0.17), (0.22, -0.20), (0.18, -0.25), (0.26, -0.15)):
                    d.disc(s * (EX + dx * k * 0.6), EY + dy * k, 0.013 * k, 0.013 * k, "haar", 0, n=8, rings=1)
        elif was == "falten":
            for s in (-1, 1):
                d.strich(arc(s * EX, EY - 0.075 * k, 0.085 * k, 0.04 * k, 200, 340, 8), LW * 0.38, "tusche", 1, spitz=0.3)
                d.strich([(s * (EX + 0.16 * k), EY + 0.02 * k), (s * (EX + 0.22 * k), EY - 0.02 * k)], LW * 0.34, "tusche", 1, spitz=0.3)
        elif was == "wangen_fest":
            for s in (-1, 1):
                d.disc(s * (EX + 0.200 * k), EY - 0.215 * k, 0.085 * k, 0.048 * k, "wange", 0, n=16, rings=1)


# --------------------------------------------------------------------------- Bauen
def _treiber(ob, rig, prop, ausdruck, pfad=("hide_render", "hide_viewport"), index=-1):
    for p in pfad:
        drv = ob.driver_add(p, index).driver if index >= 0 else ob.driver_add(p).driver
        drv.type = "SCRIPTED"
        var = drv.variables.new()
        var.name, var.type = "v", "SINGLE_PROP"
        var.targets[0].id = rig
        var.targets[0].data_path = f'pose.bones["face"]["{prop}"]'
        drv.expression = ausdruck


def build_face4(cid, rig, coll, S, materials, karte, G, seed=1.0, vor=0.10, tiefe=0.30):
    """Gesicht mit Anker (wie v3): Anker folgt dem Knochen 'gesicht', liegt vor den Haaren, dreht mit der Kopfscheibe."""
    R = S["R"]
    z = Zeichner4(R * S["gesicht"], S["linie"], G)
    pb = rig.pose.bones["face"]
    anker = bpy.data.objects.new(f"FC_{cid}_anker", None)
    anker.empty_display_size = 0.05
    coll.objects.link(anker)
    anker.parent = karte
    c = anker.constraints.new("COPY_LOCATION")
    c.target, c.subtarget = rig, "gesicht"
    c = anker.constraints.new("LIMIT_LOCATION")
    c.owner_space = "LOCAL"
    c.use_min_z = c.use_max_z = True
    c.min_z = c.max_z = tiefe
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
        drv.expression = f"d1*d1 - d2*d2 < {a * a:.6f} + {0.30 * a:.6f}*d2"
    objs = [anker]

    def fertig(d, name, merkmal, variante, idx, ort=(0.0, 0.0, 0.0)):
        if not d.verts:
            d.disc(0, 0, 0.0004, 0.0004, "tusche", 0, n=3, rings=1)
        ob = d.build(name, coll, materials)
        ob.parent = anker
        ob.location = ort
        ob["v3_merkmal"], ob["v3_variante"], ob["v3_index"] = merkmal, variante, idx
        objs.append(ob)
        return ob

    unruhe = 0.0006 + 0.0022 * S["wackel"]
    for prop, lo, hi in (("blick_x", -1.0, 1.0), ("blick_y", -1.0, 1.0), ("brauen_hoch", -1.0, 1.0), ("brauen_kipp", -1.0, 1.0)):
        pb[prop] = 0.0
        pb.id_properties_ui(prop).update(min=lo, max=hi)
    for merkmal, liste in (("augen", AUGEN), ("brauen", BRAUEN), ("mund", MUND)):
        pb[merkmal] = 0
        pb.id_properties_ui(merkmal).update(min=0, max=len(liste) - 1, description=" | ".join(f"{i}={v}" for i, v in enumerate(liste)))
    for idx, var in enumerate(AUGEN):
        d, p = Blatt(seed + idx * 0.37, unruhe, 0.0), Blatt(seed + idx * 0.53, unruhe, 0.0)
        z.augen(d, p, var)
        _treiber(fertig(d, f"FC_{cid}_augen_{var}", "augen", var, idx), rig, "augen", f"v != {idx}")
        ob = fertig(p, f"FC_{cid}_pupillen_{var}", "pupillen", var, idx)
        _treiber(ob, rig, "augen", f"v != {idx}")
        w = z.blickweite(var)
        if w:
            for i, prop in ((0, "blick_x"), (1, "blick_y")):
                _treiber(ob, rig, prop, f"v * {w * (1.0 if i == 0 else 0.6):.5f}", pfad=("location",), index=i)
    for idx, var in enumerate(BRAUEN):
        for s, seite in ((-1, "R"), (1, "L")):      # aus Sicht der Figur: links im Bild = ihre rechte Braue
            d = Blatt(seed + 7 + idx * 0.41 + s * 0.13, unruhe, 0.0)
            z.braue(d, var, s)
            ob = fertig(d, f"FC_{cid}_braue_{var}.{seite}", "brauen", var, idx, ort=(s * z.EX, z.BY, 0.0))
            _treiber(ob, rig, "brauen", f"v != {idx}")
            _treiber(ob, rig, "brauen_hoch", f"{z.BY:.5f} + v * {0.075 * z.k:.5f}", pfad=("location",), index=1)
            _treiber(ob, rig, "brauen_kipp", f"{s} * v * 0.32", pfad=("rotation_euler",), index=2)
    for idx, var in enumerate(MUND):
        d = Blatt(seed + 3 + idx * 0.41, unruhe, 0.0)
        z.mund(d, var)
        if abs(z.mb - 1.0) > 1e-3:
            d.verts = [(vx * z.mb, vy, vz) for vx, vy, vz in d.verts]
        _treiber(fertig(d, f"FC_{cid}_mund_{var}", "mund", var, idx), rig, "mund", f"v != {idx}")
    for var in EXTRAS:
        pb[var] = 0
        pb.id_properties_ui(var).update(min=0, max=1)
        d = Blatt(seed + 5, unruhe, 0.0)
        z.extra(d, var)
        _treiber(fertig(d, f"FC_{cid}_extra_{var}", "extra", var, 1), rig, var, "v < 0.5")
    for was in (G.get("fest") or []):
        if was == "wimpern":
            continue                                   # in die Augenformen eingezeichnet
        d = Blatt(seed + 9 + FEST.index(was), unruhe, 0.0)
        z.fest(d, was)
        fertig(d, f"FC_{cid}_fest_{was}", "fest", was, 0)
    return objs, z


def set_face4(rig, frame=None, stimmung=None, augen=None, brauen=None, mund=None, blick=None, **extras):
    """Gesicht setzen (harter Wechsel). Brauen heben/kippen steuert motion4 stufenlos."""
    werte = {}
    if stimmung:
        a, b, m, ex, bl, _, _ = STIMMUNG[stimmung]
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
        for key in list(werte) + (["blick_x", "blick_y"] if blick is not None else []):
            set_interpolation(rig, "CONSTANT", path_contains=f'["face"]["{key}"]')
