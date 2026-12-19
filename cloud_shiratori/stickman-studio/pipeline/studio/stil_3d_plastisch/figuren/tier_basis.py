# -*- coding: utf-8 -*-
"""tiere01 - gemeinsame Bausteine fuer die Tier-Sprites (Baer, Bienen, Gefluegel, Requisiten).

Gleiche Sprite-Geometrie wie die Menschen/Hunde aus arm01: Flaeche 1620 x 1500 px, transparent, Fusspunkt (810, 1370),
575,6 px je Meter. Gezeichnet wird in METERN (x rechts, y oben) ueber die Klasse Mal (cairo-Transform), Strichbreiten in px.
Stil: Kontur #4b3340 (TINTE), nie reinweiss, Verlauf von der Lichtseite, Glanzstrich, feine Koernung (koernung()).
"""
import math
from pathlib import Path

import cairo
import numpy as np

B, H = 1620, 1500
FUSS = (810.0, 1370.0)
PX_JE_M = 0.85 * 1185.0 / 1.75
TINTE = "#4b3340"

# Farbton je Licht (multipliziert). Namen wie sprite.LICHT_FIGUR/requisiten.TON, dazu Orte von tiere01.
TON = {"tag": (1.0, 1.0, 1.0), "abend_innen": (1.0, 0.93, 0.82), "nacht_innen": (0.74, 0.80, 0.97), "gold": (1.0, 0.88, 0.72),
       "daemmerung": (0.86, 0.76, 0.86), "nacht_mond": (0.62, 0.70, 0.95), "laterne": (0.98, 0.80, 0.60),
       "wald": (0.96, 1.0, 0.92),            # Lichtung: leicht gruenliches Tageslicht
       "fluss_kalt": (0.84, 0.92, 1.0),      # eiskalter Fluss
       "hof": (1.0, 0.98, 0.93),             # Bauernhof Mittag
       "hof_abend": (1.0, 0.86, 0.72),       # Zeitraffer Abend
       "nacht_stall": (0.58, 0.64, 0.92)}    # Huehnerstange nachts


def hexc(h):
    if not isinstance(h, str):
        return tuple(h[:3])
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def ton(h, licht="tag", k=1.0):
    c = hexc(h)
    tt = TON.get(licht, TON["tag"])
    return tuple(max(0.0, min(1.0, a * b * k)) for a, b in zip(c, tt))


def misch(a, b, w):
    a, b = hexc(a), hexc(b)
    return tuple(x + (y - x) * w for x, y in zip(a, b))


def klemm(u, a=0.0, b=1.0):
    return max(a, min(b, u))


def weich(u):
    u = klemm(u)
    return u * u * (3 - 2 * u)


def rot(p, w):
    c, s = math.cos(w), math.sin(w)
    return (p[0] * c - p[1] * s, p[0] * s + p[1] * c)


def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def lerp(a, b, w):
    if isinstance(a, tuple):
        return tuple(x + (y - x) * w for x, y in zip(a, b))
    return a + (b - a) * w


def rausch(k, seed=0):
    x = math.sin(k * 12.9898 + seed * 78.233 + 4.1) * 43758.5453
    return x - math.floor(x)


def blinzelt(t, seed=0, abstand=3.3, dauer=0.14):
    k = int(t // abstand)
    tb = k * abstand + 0.4 + rausch(k, seed) * (abstand - 0.8)
    return tb <= t < tb + dauer


def ik(a, ziel, l1, l2, seite):
    """Zwei-Knochen-IK (Meter). seite +1: Gelenk links der Richtung a->ziel (Normal (-dy, dx)), -1 rechts.
    Vierbeiner nach rechts: Vorderbein (Ellbogen hinten) seite=-1, Hinterbein (Knie vorn) seite=+1."""
    dx, dy = ziel[0] - a[0], ziel[1] - a[1]
    d0 = math.hypot(dx, dy) or 1e-6
    d = klemm(d0, abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4)
    ux, uy = dx / d0, dy / d0
    x = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    hh = math.sqrt(max(0.0, l1 * l1 - x * x))
    nx, ny = -uy, ux
    j = (a[0] + ux * x + nx * hh * seite, a[1] + uy * x + ny * hh * seite)
    e = (a[0] + ux * d, a[1] + uy * d)
    return j, e


def catmull(pts, n=10, zu=True):
    """Glatte geschlossene Kurve durch die Punkte (Catmull-Rom), n Punkte je Abschnitt."""
    out = []
    m = len(pts)
    rng = range(m) if zu else range(m - 1)
    for i in rng:
        p0, p1, p2, p3 = pts[(i - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]
        if not zu:
            p0 = pts[max(i - 1, 0)]; p3 = pts[min(i + 2, m - 1)]
        for k in range(n):
            s = k / n
            s2, s3 = s * s, s * s * s
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3) for j in (0, 1)))
    if not zu:
        out.append(pts[-1])
    return out


def zotteln(kurve, mitte, staerke_fn, seed=0, jede=3, nach_unten=None):
    """Fell-Rand: verschiebt jeden 'jede'-ten Punkt der Kurve nach aussen (Spitze) -> Zotteln/Straeuben.
    staerke_fn(punkt, i) -> Laenge in m. nach_unten(punkt) -> Laenge eines haengenden (nassen) Zipfels nach unten."""
    out = []
    n = len(kurve)
    for i, p in enumerate(kurve):
        a, b = kurve[(i - 1) % n], kurve[(i + 1) % n]
        tx, ty = b[0] - a[0], b[1] - a[1]
        l = math.hypot(tx, ty) or 1e-6
        nx, ny = ty / l, -tx / l
        if (p[0] - mitte[0]) * nx + (p[1] - mitte[1]) * ny < 0:
            nx, ny = -nx, -ny
        if i % jede == 0:
            s = staerke_fn(p, i) * (0.6 + 0.8 * rausch(i, seed))
            q = (p[0] + nx * s, p[1] + ny * s)
            if nach_unten:
                q = (q[0], q[1] - nach_unten(p) * (0.5 + rausch(i + 7, seed)))
            out.append(q)
        else:
            out.append(p)
    return out


class Mal:
    """Zeichnen in Metern: Ursprung = Fusspunkt, y nach oben, g = Massstab (1 = 575,6 px/m)."""

    def __init__(self, cr, g=1.0, licht="tag", spiegel=False, ursprung=FUSS):
        self.cr = cr
        self.g = g
        self.s = PX_JE_M * g
        self.licht = licht
        self.sp = spiegel
        self.u = ursprung
        cr.save()
        if spiegel:
            cr.translate(2 * ursprung[0], 0); cr.scale(-1, 1)
        cr.translate(*ursprung); cr.scale(self.s, -self.s)
        self.cr.set_line_cap(cairo.LINE_CAP_ROUND); self.cr.set_line_join(cairo.LINE_JOIN_ROUND)

    def fertig(self):
        self.cr.restore()

    def px(self, w):
        return w / self.s

    def T(self, h, k=1.0):
        return ton(h, self.licht, k)

    def P(self, m):
        """Meter -> Sprite-Pixel (mit Spiegelung) fuer Meta."""
        x = self.u[0] + m[0] * self.s
        if self.sp:
            x = 2 * self.u[0] - x
        return [round(x, 1), round(self.u[1] - m[1] * self.s, 1)]

    def ell(self, x, y, rx, ry, dreh=0.0):
        cr = self.cr
        cr.save(); cr.translate(x, y); cr.rotate(dreh); cr.scale(rx, ry); cr.new_sub_path(); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()

    def pfad(self, pts, zu=True):
        cr = self.cr
        cr.move_to(*pts[0])
        for q in pts[1:]:
            cr.line_to(*q)
        if zu:
            cr.close_path()

    def glatt(self, pts, zu=True, n=8):
        self.pfad(catmull(pts, n, zu), zu)

    def farbe(self, f, a=1.0, roh=False):
        c = hexc(f) if roh else self.T(f)
        self.cr.set_source_rgba(c[0], c[1], c[2], a)

    def fuell(self, f, rand=7.0, a=1.0, roh=False):
        cr = self.cr
        self.farbe(f, a, roh)
        if rand:
            cr.fill_preserve(); self.rand(rand)
        else:
            cr.fill()

    def rand(self, w=7.0, f=TINTE, a=1.0):
        cr = self.cr
        c = hexc(f)
        cr.set_source_rgba(c[0], c[1], c[2], a); cr.set_line_width(self.px(w)); cr.stroke()

    def verlauf(self, x0, y0, x1, y1, *stopps, roh=False):
        g = cairo.LinearGradient(x0, y0, x1, y1)
        for o, f in stopps:
            c = hexc(f) if roh else self.T(f)
            g.add_color_stop_rgb(o, *c)
        return g

    def fuell_verlauf(self, grad, rand=7.0):
        cr = self.cr
        cr.set_source(grad)
        if rand:
            cr.fill_preserve(); self.rand(rand)
        else:
            cr.fill()

    def strich(self, pts, breite_m, f, rand=None, a=1.0, roh=False, kappe=cairo.LINE_CAP_ROUND):
        """Dicker Strich (Bein, Feder). rand = px Konturbreite (zuerst dunkler Strich darunter)."""
        cr = self.cr
        cr.set_line_cap(kappe)
        if rand:
            self.pfad(pts, False)
            c = hexc(TINTE); cr.set_source_rgba(c[0], c[1], c[2], a); cr.set_line_width(breite_m + 2 * self.px(rand)); cr.stroke()
        self.pfad(pts, False)
        self.farbe(f, a, roh); cr.set_line_width(breite_m); cr.stroke()
        cr.set_line_cap(cairo.LINE_CAP_ROUND)

    def linie(self, pts, w_px, f=TINTE, a=1.0, roh=True, glatt=False):
        cr = self.cr
        if glatt and len(pts) > 2:
            self.pfad(catmull(pts, 8, False), False)
        else:
            self.pfad(pts, False)
        self.farbe(f, a, roh); cr.set_line_width(self.px(w_px)); cr.stroke()

    def glanz(self, pts, w_px=6, a=0.55):
        self.linie(pts, w_px, "#fffaf2", a, glatt=True)


def boden_schatten(M, x, breite, y=0.0, a=0.22, hoehe=None):
    M.ell(x, y + 0.004, breite, hoehe or max(0.025, breite * 0.09))
    M.cr.set_source_rgba(0.2, 0.12, 0.18, a); M.cr.fill()


_KORN = {}


def koernung(sf, staerke=0.05, seed=3):
    """Feine Koernung (wie im Hausstil) nur auf deckenden Pixeln. Fester Seed -> ruhige Textur ohne Flimmern."""
    sf.flush()
    w, h, st = sf.get_width(), sf.get_height(), sf.get_stride()
    key = (w, h, seed)
    if key not in _KORN:
        rng = np.random.default_rng(seed)
        _KORN[key] = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)
    n = _KORN[key]
    a = np.ndarray((h, st // 4, 4), np.uint8, sf.get_data())[:, :w, :]
    al = a[:, :, 3].astype(np.float32)
    m = al > 0
    if not m.any():
        return
    d = n * (staerke * 255.0) * (al / 255.0)
    for c in range(3):
        k = a[:, :, c].astype(np.float32) + d
        a[:, :, c] = np.clip(np.minimum(k, al), 0, 255).astype(np.uint8)
    sf.mark_dirty()


def blass_blau(sf, staerke=0.35, deckkraft=0.8):
    """Spiegelbild-Look: blasser, leicht blaeulich, etwas durchsichtig."""
    sf.flush()
    w, h, st = sf.get_width(), sf.get_height(), sf.get_stride()
    a = np.ndarray((h, st // 4, 4), np.uint8, sf.get_data())[:, :w, :]
    f = a.astype(np.float32)
    al = f[:, :, 3:4]
    ziel = np.array([0.98, 0.90, 0.80], np.float32) * 255.0   # BGR: blaeulich-hell
    f[:, :, :3] = f[:, :, :3] * (1 - staerke) + ziel * (al / 255.0) * staerke
    f *= deckkraft
    a[:] = np.clip(f, 0, 255).astype(np.uint8)
    sf.mark_dirty()


def neue_flaeche(surface=None):
    return surface or cairo.ImageSurface(cairo.FORMAT_ARGB32, B, H)


def speichern(sf, ziel_png):
    sf.flush()
    if ziel_png:
        Path(ziel_png).parent.mkdir(parents=True, exist_ok=True)
        sf.write_to_png(str(ziel_png))


def unter_linie_weg(sf, y_px):
    """Alles unter der Pixelzeile y_px loeschen (im Wasser)."""
    cr = cairo.Context(sf)
    cr.set_operator(cairo.OPERATOR_CLEAR); cr.rectangle(0, y_px, sf.get_width(), sf.get_height()); cr.fill()


def kasten_px(M, punkte_m):
    xs, ys = [], []
    for q in punkte_m:
        p = M.P(q); xs.append(p[0]); ys.append(p[1])
    return [round(min(xs), 1), round(min(ys), 1), round(max(xs), 1), round(max(ys), 1)]
