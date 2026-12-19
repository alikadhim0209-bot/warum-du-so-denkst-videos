"""figur_rc.flaeche - flache 2D-Formen (Gesicht, Kleidungsmuster) bogentreu auf Kopf und Rumpf legen. Braucht bpy.

Eine Flaeche liefert zu (u, v) in Metern (u rechts, v oben, Ursprung = Mitte) einen Punkt knapp VOR der Koerperoberflaeche
(Figur blickt nach -y). Zeichnen: poly/scheibe/linie/bogen/ring/spirale; bauen: Flaeche.bauen(name, sammlung).
"""
import math

from ..bl_utils import mesh_object
from . import material as mt


class Flaeche:
    def __init__(self, oberflaeche, eps=0.0030):
        """oberflaeche(u, v) -> (x, y, z) auf dem Koerper (y < 0 = Vorderseite)."""
        self.surf = oberflaeche
        self.eps = eps
        self.verts, self.faces, self.fmat, self.mats = [], [], [], []

    def _m(self, farbe, art):
        k = (farbe, art)
        if k not in self.mats:
            self.mats.append(k)
        return self.mats.index(k)

    def _v(self, u, v, layer):
        x, y, z = self.surf(u, v)
        self.verts.append((x, y - self.eps - 0.0009 * layer, z))
        return len(self.verts) - 1

    # --- Grundformen
    def poly(self, pts, farbe, layer=0, art="toon", ringe=3):
        """Gefuellte, ungefaehr konvexe Flaeche (Faecher vom Schwerpunkt mit Zwischenringen -> folgt der Woelbung)."""
        m = self._m(farbe, art)
        cx = sum(p[0] for p in pts) / len(pts)
        cy = sum(p[1] for p in pts) / len(pts)
        c = self._v(cx, cy, layer)
        prev = None
        n = len(pts)
        for k in range(1, ringe + 1):
            f = k / ringe
            ring = [self._v(cx + (p[0] - cx) * f, cy + (p[1] - cy) * f, layer) for p in pts]
            for i in range(n):
                j = (i + 1) % n
                self.faces.append((c, ring[i], ring[j]) if prev is None else (prev[i], ring[i], ring[j], prev[j]))
                self.fmat.append(m)
            prev = ring

    def scheibe(self, cx, cy, rx, ry, farbe, layer=0, art="toon", n=20, rot=0.0):
        r = math.radians(rot)
        pts = []
        for i in range(n):
            a = 2 * math.pi * i / n
            x, y = rx * math.cos(a), ry * math.sin(a)
            pts.append((cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r)))
        self.poly(pts, farbe, layer, art, ringe=2)

    def linie(self, pts, breite, farbe="tusche", layer=0, art="toon", geschlossen=False, verjuengen=None,
              max_schritt=0.012, enden=True):
        """Strich mit runden Enden. verjuengen=(a, b): Breite am Anfang/Ende als Faktor (Schnurrbart-Spitzen)."""
        pts = list(pts)
        orig = list(pts)
        dense = []
        seg = pts + ([pts[0]] if geschlossen else [])
        for a, b in zip(seg[:-1], seg[1:]):
            n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / max_schritt))
            for i in range(n):
                dense.append((a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n))
        if not geschlossen:
            dense.append(pts[-1])
        pts = dense
        m = self._m(farbe, art)
        n = len(pts)
        L, R = [], []
        for i, (x, y) in enumerate(pts):
            a = pts[(i - 1) % n] if (geschlossen or i > 0) else pts[i]
            b = pts[(i + 1) % n] if (geschlossen or i < n - 1) else pts[i]
            dx, dy = b[0] - a[0], b[1] - a[1]
            d = math.hypot(dx, dy) or 1.0
            w = breite
            if verjuengen:
                t = i / max(n - 1, 1)
                w = breite * (verjuengen[0] + (verjuengen[1] - verjuengen[0]) * t)
            nx, ny = -dy / d * w / 2, dx / d * w / 2
            L.append(self._v(x + nx, y + ny, layer))
            R.append(self._v(x - nx, y - ny, layer))
        for i in range(n if geschlossen else n - 1):
            j = (i + 1) % n
            self.faces.append((L[i], R[i], R[j], L[j]))
            self.fmat.append(m)
        if not geschlossen and enden and not verjuengen:
            for (x, y) in (orig[0], orig[-1]):
                self.scheibe(x, y, breite / 2, breite / 2, farbe, layer, art, n=10)

    def bogen(self, cx, cy, rx, ry, a0, a1, breite, farbe="tusche", layer=0, n=16, art="toon", **kw):
        pts = [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))),
                cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]
        self.linie(pts, breite, farbe, layer, art, **kw)

    def ring(self, cx, cy, rx, ry, breite, farbe="tusche", layer=0, art="toon", n=28):
        self.linie([(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)],
                   breite, farbe, layer, art, geschlossen=True)

    def spirale(self, cx, cy, r, breite, windungen=2.2, farbe="tusche", layer=0, n=40):
        pts = [(cx + r * (i / n) * math.cos(windungen * 2 * math.pi * i / n),
                cy + r * (i / n) * math.sin(windungen * 2 * math.pi * i / n)) for i in range(1, n + 1)]
        self.linie(pts, breite, farbe, layer)

    # --- Objekt
    def bauen(self, name, sammlung, sichtbar_schatten=False):
        if not self.verts:
            self.scheibe(0, 0, 0.0004, 0.0004, "tusche", 0, n=3)
        mats = [mt.tusche() if f == "tusche" else mt.farbe(f, a) for f, a in self.mats]
        ob = mesh_object(name, self.verts, self.faces, sammlung, smooth=True, mats=mats)
        ob.data.polygons.foreach_set("material_index", self.fmat)
        ob.visible_shadow = sichtbar_schatten
        return ob


def ellipsoid(cx, cy, cz, rx, ry, rz):
    """Oberflaeche eines Ellipsoids (Kopf). u, v in Metern, bogentreu."""
    def f(u, v):
        th, ph = u / rx, v / rz
        return (cx + rx * math.sin(th) * math.cos(ph), cy - ry * math.cos(th) * math.cos(ph), cz + rz * math.sin(ph))
    return f


def rumpf_radius(z, z0, z1, rb, rt, power=2.6):
    t = min(max((z - z0) / (z1 - z0), 0.0), 1.0)
    rr = rb + (rt - rb) * t
    return rr * max(1 - abs(2 * t - 1) ** power, 1e-6) ** (1 / power)


def superellipsoid(cx, cy, z0, z1, rb, rt, tiefe, power=2.6):
    """Oberflaeche des Rumpfs (passt zum Rumpfprofil in koerper.py): u = x, v = z - Mitte."""
    zm = (z0 + z1) / 2

    def f(u, v):
        z = zm + v
        r = rumpf_radius(z, z0, z1, rb, rt, power)
        uu = max(-r * 0.995, min(r * 0.995, u))
        y = math.sqrt(max(r * r - uu * uu, 0.0)) * tiefe
        return (cx + uu, cy - y, z)
    return f
