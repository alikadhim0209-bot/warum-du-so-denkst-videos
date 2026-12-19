"""Gesichtssystem Version 4.1. Braucht bpy.

Gezielte Verbesserung von gesicht4 (Hausstil, Linienstaerken und Kopfform bleiben):
- Naeher an den Originalen (am Raster gemessen, siehe charakterdesign_v4_1/01_analyse/analyse.md):
  ausdrucksstarke Muender 25-38 % der Kopfbreite (V4: 15-22 %), Pupillen in Ringaugen etwa 38 % des Rings
  (V4: 16-28 %), halb geschlossene Augen mit fast voller schwarzer Lidflaeche (V4: halbe Breite), Brauen laenger und
  kraeftiger, Gefuehlswinkel staerker. Dadurch sind Gefuehle auch in der Totalen erkennbar.
- Neue Formen: Augen 'breit' (breite Ringaugen wie R6), 'zwinker'; Braue 'wut'; Muender 'grinsen_breit' (wie R5),
  'laecheln_breit', 'zaehne_wut', 'schmollen', 'verkniffen'.
- 9 neue Stimmungen (27 statt 18) und eine eigene Mimik je Figur (Feld 'mimik' in der Figurbeschreibung).
"""
import json
import math

import bpy

from ..bl_utils import set_interpolation
from ..v2.face2 import arc, ell
from ..v3.gesicht3 import Blatt, halb, tropfen
from ..v4 import gesicht4 as g4

AUGEN = g4.AUGEN + ["breit", "zwinker"]
BRAUEN = g4.BRAUEN + ["wut"]
MUND = g4.MUND + ["grinsen_breit", "laecheln_breit", "zaehne_wut", "schmollen", "verkniffen"]
EXTRAS = list(g4.EXTRAS)
FEST = list(g4.FEST)

OFFENHEIT = {**{"linie": 0.0, "kurz": 0.0, "mbp": 0.0, "laecheln": 0.05, "schief": 0.05, "wellig": 0.05, "traurig": 0.05,
                "kringel": 0.05, "fv": 0.15, "grinsen": 0.25, "feixen": 0.25, "zaehne": 0.25, "zaehne_leicht": 0.3,
                "o_klein": 0.4, "l": 0.45, "oval": 0.55, "rund": 0.6, "zunge": 0.5, "offen": 0.75, "lachen": 0.9,
                "offen_gross": 1.0, "schrei": 1.0},
             "grinsen_breit": 0.35, "laecheln_breit": 0.05, "zaehne_wut": 0.25, "schmollen": 0.05, "verkniffen": 0.0}

# Stimmung -> (Augen, Brauen, Mund, Extras, Blick, Brauen heben, Brauen kippen)
STIMMUNG = dict(g4.STIMMUNG)
STIMMUNG.update({
    "genervt": ("lid_tief", "streng", "schief", (), (0.5, 0.45), -0.1, 0.25),
    "stolz": ("lid", "skeptisch", "feixen", (), (0, 0), 0.25, 0.0),
    "begeistert": ("oval", "hoch", "grinsen_breit", ("wangen",), (0, 0), 0.75, 0.0),
    "erleichtert": ("zu", "traurig", "laecheln_breit", (), (0, 0), 0.35, -0.35),
    "beschaemt": ("punkt", "besorgt", "verkniffen", ("wangen",), (0.35, -0.7), 0.25, -0.45),
    "wuetend_stark": ("schraeg", "wut", "zaehne_wut", (), (0, 0), -0.45, 0.85),
    "schmollend": ("lid", "traurig", "schmollen", (), (0.55, -0.35), 0.0, -0.2),
    "zwinkernd": ("zwinker", "skeptisch", "feixen", (), (0, 0), 0.2, 0.0),
    "besorgt": ("breit", "besorgt", "wellig", ("schweiss",), (0, 0), 0.45, -0.45),
})
ZWOELF = g4.ZWOELF
NEU = ["genervt", "stolz", "begeistert", "erleichtert", "beschaemt", "wuetend_stark", "schmollend", "zwinkernd", "besorgt"]
VISEME = g4.VISEME

# Blickweite je Augenform (x, y) in Gesichtseinheiten: halb geschlossene Augen bewegen sich kaum (wie in den Originalen)
BLICK = {"lid": (0.024, 0.010), "lid_tief": (0.022, 0.008), "schraeg": (0.020, 0.010), "schlitz": (0.020, 0.0),
         "punkt": (0.048, 0.030), "oval": (0.050, 0.032), "ring": (0.060, 0.034), "ring_gross": (0.085, 0.050),
         "ring_klein": (0.062, 0.036), "ungleich": (0.045, 0.026), "breit": (0.115, 0.022), "zwinker": (0.040, 0.024),
         "schmal": (0.030, 0.0)}


def _kapsel(d, p0, p1, r, mat, layer):
    d.strich([p0, p1], 2 * r, mat, layer, spitz=1.0, druck=0.0, wellig=0.0)


class Zeichner41(g4.Zeichner4):
    """Zeichner aus Version 4 mit groesseren, kraeftigeren Gesichtsteilen und neuen Formen."""

    # ---- Augen (d = fester Teil, p = Teil, der dem Blick folgt)
    def augen(self, d, p, var):
        k, LW, EY, e = self.k, self.lw, self.EY, self.e
        ke = k * e
        for s in (-1, 1):
            x = s * self.EX
            if var == "ungleich":
                art = "ring" if s < 0 else "lid"
            elif var == "zwinker":
                art = "froh" if s > 0 else "punkt"
            else:
                art = var
            oben = EY + 0.07 * ke
            if art in ("lid", "lid_tief", "schraeg", "schlitz"):
                if art == "lid":
                    a, b, rx, ry, yy = (x - 0.138 * ke, EY + 0.055 * ke), (x + 0.138 * ke, EY + 0.055 * ke), 0.114, 0.094, EY + 0.043 * ke
                elif art == "lid_tief":
                    a, b, rx, ry, yy = (x - 0.138 * ke, EY + 0.014 * ke), (x + 0.138 * ke, EY + 0.014 * ke), 0.114, 0.058, EY + 0.002 * ke
                elif art == "schlitz":
                    a, b, rx, ry, yy = (x - 0.13 * ke, EY - 0.010 * ke), (x + 0.13 * ke, EY - 0.010 * ke), 0.105, 0.030, EY - 0.020 * ke
                else:                       # schraeg (boese): Lid faellt zur Nase hin steil ab
                    a, b = (x + s * 0.145 * ke, EY + 0.112 * ke), (x - s * 0.132 * ke, EY + 0.006 * ke)
                    rx, ry, yy = 0.106, 0.088, EY + 0.042 * ke
                p.poly(halb(x, yy, rx * ke, ry * ke, 180, 360), "tusche", 0, rings=1)
                d.strich([a, b], LW * 1.08, "tusche", 2)
                oben = max(a[1], b[1])
            elif art == "punkt":
                p.disc(x, EY, 0.071 * ke, 0.090 * ke, "tusche", 0, n=22, rings=1)
                oben = EY + 0.09 * ke
            elif art == "oval":
                p.disc(x, EY, 0.079 * ke, 0.120 * ke, "tusche", 0, n=24, rings=1)
                oben = EY + 0.12 * ke
            elif art == "schmal":           # Strichauge mit Schlitz darunter (wie der Kaiser in R4)
                d.strich(arc(x, EY - 0.055 * ke, 0.125 * ke, 0.056 * ke, 50, 130, 8), LW * 1.05, "tusche", 1)
                p.disc(x, EY - 0.010 * ke, 0.060 * ke, 0.020 * ke, "tusche", 0, n=14, rings=1)
            elif art == "froh":
                d.strich(arc(x, EY - 0.052 * ke, 0.128 * ke, 0.122 * ke, 18, 162, 14), LW * 1.15, "tusche", 1)
                oben = EY + 0.07 * ke
            elif art == "zu":
                d.strich(arc(x, EY + 0.064 * ke, 0.122 * ke, 0.082 * ke, 200, 340, 12), LW * 1.12, "tusche", 1)
            elif art in ("ring", "ring_gross", "ring_klein", "breit"):
                rx, ry, pr = {"ring": (0.140, 0.120, 0.053), "ring_gross": (0.172, 0.157, 0.046),
                              "ring_klein": (0.128, 0.108, 0.035), "breit": (0.200, 0.090, 0.046)}[art]
                d.disc(x, EY, rx * ke, ry * ke, "weiss", 0, n=30, rings=1)
                d.strich(ell(x, EY, rx * ke, ry * ke, 32), LW * 0.92, "tusche", 1, closed=True)
                p.disc(x, EY, pr * ke, pr * ke * 1.08, "tusche", 3, n=18, rings=1)
                oben = EY + ry * ke
            elif art == "kneif":
                d.strich([(x + s * 0.115 * ke, EY + 0.088 * ke), (x - s * 0.088 * ke, EY), (x + s * 0.115 * ke, EY - 0.088 * ke)],
                         LW * 1.12, "tusche", 1)
            if self.wimpern and art not in ("zu", "froh", "kneif", "schmal"):
                aussen = x + s * 0.12 * ke
                for dx, dy, l in ((0.0, 0.0, 0.08), (-0.05, 0.024, 0.065)):
                    x0, y0 = aussen + s * dx * ke, oben + dy * ke
                    d.strich([(x0, y0), (x0 + s * l * 0.75 * ke, y0 + l * ke)], LW * 0.58, "tusche", 3, spitz=0.4)

    def blick41(self, var):
        bx, by = BLICK.get(var, (0.0, 0.0))
        return bx * self.k * self.e, by * self.k * self.e

    # ---- Brauen: laenger, kraeftiger, Winkel staerker
    def braue(self, d, var, s):
        k, LW, bl = self.k, self.lw * 1.12 * self.bd, self.bl * 1.15
        if var == "neutral":
            d.strich([(-0.112 * k * bl, -0.004 * k), (0.112 * k * bl, 0.008 * k)], LW, "tusche", 4)
        elif var == "boese":
            d.strich([(s * 0.128 * k * bl, 0.074 * k), (-s * 0.108 * k * bl, -0.062 * k)], LW * 1.12, "tusche", 4)
        elif var == "wut":
            d.strich([(s * 0.130 * k * bl, 0.095 * k), (-s * 0.112 * k * bl, -0.078 * k)], LW * 1.38, "tusche", 4)
        elif var == "traurig":
            d.strich([(s * 0.128 * k * bl, -0.042 * k), (-s * 0.102 * k * bl, 0.080 * k)], LW, "tusche", 4)
        elif var == "hoch":
            d.strich(arc(0, 0.062 * k, 0.122 * k * bl, 0.070 * k, 25, 155, 10), LW, "tusche", 4)
        elif var == "skeptisch":
            if s < 0:
                d.strich(arc(0, 0.075 * k, 0.122 * k * bl, 0.075 * k, 20, 150, 10), LW, "tusche", 4)
            else:
                d.strich([(-0.112 * k * bl, -0.038 * k), (0.118 * k * bl, -0.020 * k)], LW, "tusche", 4)
        elif var == "besorgt":
            d.strich([(s * 0.122 * k * bl, 0.000 * k), (0, 0.058 * k), (-s * 0.098 * k * bl, 0.118 * k)], LW, "tusche", 4)
        elif var == "streng":
            d.strich([(s * 0.138 * k * bl, -0.014 * k), (-s * 0.132 * k * bl, -0.056 * k)], LW * 1.18, "tusche", 4)

    # ---- Mund: ausdrucksstarke Formen 1,3- bis 1,6-mal so breit wie in V4
    def mund(self, d, var):
        k, LW, MY = self.k, self.lw, self.MY
        if var == "linie":
            d.strich([(-0.135 * k, MY), (0.135 * k, MY + 0.005 * k)], LW * 1.05, "tusche", 1)
        elif var == "kurz":
            d.strich([(-0.065 * k, MY), (0.065 * k, MY)], LW * 1.05, "tusche", 1)
        elif var == "laecheln":
            d.strich(arc(0, MY + 0.120 * k, 0.250 * k, 0.175 * k, 215, 325, 16), LW * 1.05, "tusche", 1)
        elif var == "laecheln_breit":
            d.strich(arc(0, MY + 0.175 * k, 0.330 * k, 0.215 * k, 212, 328, 18), LW * 1.08, "tusche", 1)
            for s in (-1, 1):               # Wangenfalten an den Mundwinkeln
                x0 = s * 0.33 * k * math.cos(math.radians(32))
                y0 = MY + 0.175 * k - 0.215 * k * math.sin(math.radians(32))
                d.strich([(x0 - s * 0.020 * k, y0 + 0.040 * k), (x0 + s * 0.030 * k, y0 - 0.030 * k)], LW * 0.7, "tusche", 1, spitz=0.5)
        elif var in ("grinsen", "feixen"):
            if var == "grinsen":
                w, h = 0.285, 0.215
                form = [(-w * k, MY + 0.070 * k), (w * k, MY + 0.070 * k)] + arc(0, MY + 0.070 * k, w * k, h * k, 350, 190, 16)
                xs = (-0.15, -0.05, 0.05, 0.15)
            else:
                form = [(-0.205 * k, MY + 0.010 * k), (0.265 * k, MY + 0.110 * k)] + arc(0.03 * k, MY + 0.040 * k, 0.245 * k, 0.140 * k, 345, 195, 14)
                xs = (-0.10, 0.0, 0.10, 0.19)
            d.poly(form, "weiss", 0, rings=1)
            for x in xs:
                if var == "grinsen":
                    top, bot = MY + 0.066 * k, MY + 0.070 * k - 0.205 * k * math.sqrt(max(0.0, 1 - (x / w) ** 2))
                else:
                    top = MY + (0.010 + 0.100 * (x + 0.205) / 0.47) * k
                    bot = MY + 0.040 * k - 0.130 * k * math.sqrt(max(0.0, 1 - ((x - 0.03) / 0.245) ** 2))
                d.strich([(x * k, top), (x * k, bot)], LW * 0.45, "tusche", 1, spitz=1.0)
            d.strich(form, LW * 0.9, "tusche", 2, closed=True, wellig=0.5)
        elif var == "grinsen_breit":     # sehr breites Grinsen mit schmalem Zahnband (wie R5)
            w, n = 0.360, 18
            xs = [-w + 2 * w * i / n for i in range(n + 1)]
            oben = [(x * k, MY + (0.100 - 0.075 * (1 - (x / w) ** 2)) * k) for x in xs]
            unten = [(x * k, MY + (0.100 - 0.270 * (1 - (x / w) ** 2) ** 0.8) * k) for x in reversed(xs)]
            form = oben + unten[1:-1]
            d.poly(form, "mund_innen", 0, rings=1)
            dicke = [0.056 * k * math.sqrt(max(0.0, 1 - (x / w) ** 2)) for x in xs]
            band = oben + [(x, y - t) for (x, y), t in zip(reversed(oben), reversed(dicke))]
            d.poly(band, "weiss", 1, rings=1)
            for i in range(3, n - 2, 3):
                x, y = oben[i]
                d.strich([(x, y), (x, y - dicke[i])], LW * 0.42, "tusche", 2, spitz=1.0)
            d.strich(form, LW * 0.95, "tusche", 3, closed=True, wellig=0.5)
        elif var == "traurig":
            d.strich(arc(0, MY - 0.165 * k, 0.225 * k, 0.165 * k, 38, 142, 16), LW * 1.08, "tusche", 1)
        elif var == "wellig":
            d.strich([((-0.215 + 0.430 * i / 20) * k, MY + 0.032 * k * math.sin(i / 20 * 3.0 * math.pi)) for i in range(21)],
                     LW * 1.05, "tusche", 1, wellig=0.3)
        elif var == "verkniffen":
            d.strich([((-0.120 + 0.240 * i / 16) * k, MY + 0.020 * k * math.sin(i / 16 * 4.0 * math.pi)) for i in range(17)],
                     LW * 1.05, "tusche", 1, wellig=0.2)
        elif var == "schief":
            d.strich([(-0.145 * k, MY - 0.016 * k), (0.035 * k, MY - 0.010 * k), (0.135 * k, MY + 0.030 * k), (0.195 * k, MY + 0.088 * k)],
                     LW * 1.05, "tusche", 1)
        elif var == "schmollen":
            d.strich(ell(0.03 * k, MY - 0.010 * k, 0.072 * k, 0.050 * k, 18), LW * 0.95, "tusche", 1, closed=True)
            d.strich([(-0.015 * k, MY - 0.010 * k), (0.075 * k, MY - 0.010 * k)], LW * 0.6, "tusche", 2, spitz=0.6)
        elif var == "o_klein":
            self._offen(d, ell(0, MY, 0.062 * k, 0.074 * k, 18), LW * 0.75)
        elif var == "oval":
            self._offen(d, ell(0, MY - 0.012 * k, 0.135 * k, 0.092 * k, 24), LW * 0.8,
                        zunge=halb(0, MY - 0.062 * k, 0.080 * k, 0.038 * k, 0, 180, 8))
        elif var == "offen":
            form = [(-0.160 * k, MY + 0.055 * k), (0.160 * k, MY + 0.055 * k)] + arc(0, MY + 0.055 * k, 0.160 * k, 0.215 * k, 350, 190, 16)
            self._offen(d, form, LW * 0.82, zunge=halb(0, MY - 0.120 * k, 0.092 * k, 0.058 * k, 10, 170, 8))
        elif var == "offen_gross":
            self._offen(d, ell(0, MY - 0.060 * k, 0.185 * k, 0.225 * k, 28), LW * 0.85,
                        zaehne=halb(0, MY + 0.080 * k, 0.140 * k, 0.080 * k, 20, 160, 8),
                        zunge=halb(0, MY - 0.235 * k, 0.112 * k, 0.075 * k, 15, 165, 8))
        elif var in ("zaehne", "zaehne_leicht", "zaehne_wut"):
            w, h, nx = {"zaehne": (0.245, 0.090, 6), "zaehne_leicht": (0.160, 0.056, 4), "zaehne_wut": (0.285, 0.105, 7)}[var]
            bogen = 0.0 if var != "zaehne_wut" else 0.060      # Wutgrimasse: Mundwinkel nach unten
            form = ([(-w * k, MY + h * k * 0.6 - bogen * k)] + arc(0, MY + h * k * 0.6, w * k, h * k * 0.5, 170, 10, 8)
                    + [(w * k, MY + h * k * 0.6 - bogen * k)] + arc(0, MY - h * k * 0.6, w * k, h * k * 0.5 + bogen * k, 350, 190, 8))
            d.poly(form, "weiss", 0, rings=1)
            for i in range(1, nx):
                x = (-w + 2 * w * i / nx) * k
                d.strich([(x, MY + h * k * 0.95), (x, MY - h * k * 0.95)], LW * 0.44, "tusche", 1, spitz=1.0)
            if var != "zaehne_leicht":
                d.strich([(-w * k, MY), (w * k, MY)], LW * 0.44, "tusche", 1, spitz=1.0)
            d.strich(form, LW * 0.85, "tusche", 2, closed=True, wellig=0.4)
        elif var == "mbp":
            d.strich([(-0.120 * k, MY - 0.005 * k), (0, MY + 0.012 * k), (0.120 * k, MY - 0.005 * k)], LW * 1.18, "tusche", 1)
        elif var == "fv":
            d.poly([(-0.070 * k, MY), (0.070 * k, MY), (0.060 * k, MY - 0.060 * k), (-0.060 * k, MY - 0.060 * k)], "weiss", 0, rings=1)
            d.strich([(-0.070 * k, MY - 0.004 * k), (-0.060 * k, MY - 0.060 * k), (0.060 * k, MY - 0.060 * k), (0.070 * k, MY - 0.004 * k)],
                     LW * 0.5, "tusche", 1, spitz=1.0)
            d.strich([(-0.130 * k, MY), (0.130 * k, MY)], LW * 1.05, "tusche", 2)
        elif var == "l":
            self._offen(d, ell(0, MY - 0.012 * k, 0.112 * k, 0.082 * k, 22), LW * 0.78,
                        zunge=ell(0, MY + 0.016 * k, 0.062 * k, 0.036 * k, 12))
        elif var == "rund":
            self._offen(d, ell(0, MY - 0.018 * k, 0.082 * k, 0.104 * k, 22), LW * 0.9)
        elif var == "lachen":
            w, h = 0.280, 0.330
            form = [(-w * k, MY + 0.085 * k), (w * k, MY + 0.085 * k)] + arc(0, MY + 0.085 * k, w * k, h * k, 350, 190, 18)
            self._offen(d, form, LW * 0.9,
                        zaehne=[(-0.235 * k, MY + 0.078 * k), (0.235 * k, MY + 0.078 * k), (0.210 * k, MY + 0.008 * k), (-0.210 * k, MY + 0.008 * k)],
                        zunge=halb(0, MY - 0.185 * k, 0.140 * k, 0.090 * k, 10, 170, 8))
        elif var == "schrei":
            self._offen(d, ell(0, MY - 0.105 * k, 0.215 * k, 0.275 * k, 30), LW * 0.9,
                        zaehne=halb(0, MY + 0.065 * k, 0.170 * k, 0.090 * k, 15, 165, 8),
                        zunge=halb(0, MY - 0.320 * k, 0.130 * k, 0.105 * k, 15, 165, 8))
        elif var == "kringel":
            d.strich([(-0.200 * k, MY - 0.070 * k), (-0.105 * k, MY + 0.038 * k), (0, MY - 0.015 * k), (0.105 * k, MY + 0.038 * k),
                      (0.200 * k, MY - 0.070 * k)], LW * 1.05, "tusche", 1)
        elif var == "zunge":
            form = [(-0.160 * k, MY + 0.036 * k), (0.160 * k, MY + 0.036 * k)] + arc(0, MY + 0.036 * k, 0.160 * k, 0.110 * k, 350, 190, 14)
            d.poly(form, "mund_innen", 0, rings=1)
            zunge = [(-0.080 * k, MY - 0.036 * k), (0.080 * k, MY - 0.036 * k)] + arc(0, MY - 0.036 * k, 0.080 * k, 0.145 * k, 360, 180, 12)
            d.poly(zunge, "zunge", 2, rings=1)
            d.strich(form, LW * 0.85, "tusche", 3, closed=True, wellig=0.4)
            d.strich(zunge, LW * 0.62, "tusche", 4, closed=True, wellig=0.4)

    def extra(self, d, var):
        k, LW = self.k, self.lw
        if var == "schweiss":
            form = tropfen(0.640 * k, 0.420 * k, 0.072 * k)
            d.poly(form, "tropfen", 5, rings=1)
            d.strich(form, LW * 0.6, "tusche", 6, closed=True, wellig=0.3)
        elif var == "traene":
            form = tropfen(-self.EX - 0.040 * k, self.EY - 0.265 * k, 0.052 * k)
            d.poly(form, "tropfen", 5, rings=1)
            d.strich(form, LW * 0.55, "tusche", 6, closed=True, wellig=0.3)
        elif var == "wangen":
            for s in (-1, 1):
                d.disc(s * (self.EX + 0.205 * k), self.EY - 0.225 * k, 0.098 * k, 0.058 * k, "wange", 0, n=16, rings=1)


# --------------------------------------------------------------------------- Bauen
_treiber = g4._treiber


def build_face41(cid, rig, coll, S, materials, karte, G, seed=1.0, vor=0.10, tiefe=0.30):
    """Wie build_face4, aber mit Zeichner41, den Listen von 4.1 und eigener Blickweite je Augenform."""
    R = S["R"]
    z = Zeichner41(R * S["gesicht"], S["linie"], G)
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
        wx, wy = z.blick41(var)
        for i, prop, w in ((0, "blick_x", wx), (1, "blick_y", wy)):
            if w:
                _treiber(ob, rig, prop, f"v * {w:.5f}", pfad=("location",), index=i)
    for idx, var in enumerate(BRAUEN):
        for s, seite in ((-1, "R"), (1, "L")):
            d = Blatt(seed + 7 + idx * 0.41 + s * 0.13, unruhe, 0.0)
            z.braue(d, var, s)
            ob = fertig(d, f"FC_{cid}_braue_{var}.{seite}", "brauen", var, idx, ort=(s * z.EX, z.BY, 0.0))
            _treiber(ob, rig, "brauen", f"v != {idx}")
            _treiber(ob, rig, "brauen_hoch", f"{z.BY:.5f} + v * {0.085 * z.k:.5f}", pfad=("location",), index=1)
            _treiber(ob, rig, "brauen_kipp", f"{s} * v * 0.36", pfad=("rotation_euler",), index=2)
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
            continue
        d = Blatt(seed + 9 + FEST.index(was), unruhe, 0.0)
        z.fest(d, was)
        fertig(d, f"FC_{cid}_fest_{was}", "fest", was, 0)
    return objs, z


# --------------------------------------------------------------------------- Setzen
def set_face41(rig, frame=None, stimmung=None, augen=None, brauen=None, mund=None, blick=None, **extras):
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


def stimmung_der_figur(rig, stimmung):
    """Augen, Brauen, Mund, Extras, Blick, Brauen heben, Brauen kippen - mit der eigenen Mimik der Figur."""
    a, b, m, ex, bl, bh, bk = STIMMUNG[stimmung]
    # erst die Ruheformen der Figur fuer die Standardformen, dann die eigene Mimik (die gilt genau so, wie sie dasteht)
    if a == "lid":
        a = rig.get("v4_ruhe_augen", "lid")
    if m == "linie":
        m = rig.get("v4_ruhe_mund", "linie")
    if b == "keine":
        b = rig.get("v4_ruhe_brauen", "keine")
    eigen = json.loads(rig.get("v41_mimik", "{}")).get(stimmung, {})
    a, b, m = eigen.get("augen", a), eigen.get("brauen", b), eigen.get("mund", m)
    ex = tuple(eigen.get("extras", ex))
    bh, bk = eigen.get("brauen_hoch", bh), eigen.get("brauen_kipp", bk)
    return a, b, m, ex, bl, bh, bk


def setze_gesicht41(rig, frame=None, stimmung=None, **kw):
    """Gesicht setzen; die eigene Mimik der Figur und ihre Ruheformen ersetzen die Standardformen der Stimmung."""
    if stimmung:
        a, b, m, ex, bl, _, _ = stimmung_der_figur(rig, stimmung)
        kw.setdefault("augen", a)
        kw.setdefault("brauen", b)
        kw.setdefault("mund", m)
        for e in EXTRAS:
            kw.setdefault(e, 1 if e in ex else 0)
        if kw.get("blick") is None:
            kw["blick"] = bl
    set_face41(rig, frame=frame, **kw)
