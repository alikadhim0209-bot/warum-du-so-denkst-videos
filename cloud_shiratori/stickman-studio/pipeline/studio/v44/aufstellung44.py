"""Automatische Aufstellung und Wegeplanung Version 4.4. Braucht bpy (zum Einlesen der Hindernisse).

- Hindernisse werden aus der fertigen Szene gelesen: jede Flaeche jedes Gegenstands (Bank, Laternen, Tisch, Stuehle,
  Fahrrad, Pflanzen, Muelleimer ...), soweit sie unter 1,5 m Hoehe liegt, wird auf ein Raster von 5 cm gezeichnet.
  Begehbar ist nur der Gehweg zwischen Bordstein und Fassade. Daraus entsteht ein Abstandsfeld (Meter bis zum
  naechsten Hindernis).
- Wege: A-Stern auf dem Raster mit Sicherheitsabstand (Koerperradius + Rand), dazu andere Figuren, die in der Zeit
  dort stehen. Danach wird die Linie gestrafft (gerade, solange frei) und an den Ecken leicht gerundet - jede Rundung
  wird gegen das Abstandsfeld geprueft, sonst bleibt die Ecke.
- Aufstellung: Gespraechspaare (Abstand je Stil, zueinander gedreht, um bis zu 'cheat' Grad zur Kamera geoeffnet),
  Gruppen im Bogen um einen Mittelpunkt (offen zur Kamera), freie Stellplaetze in der Naehe eines Wunschorts.
- Pruefung: Kollisionen von Koerpern und Fuessen mit Hindernissen ueber die ganze Szene.
"""
import heapq
import math

import bpy
from mathutils import Vector

from ..v42 import strasse42
from .motion44 import Pfad, facing, richtung_von

GZ = strasse42.GEHWEG_Z
BEREICH = (-14.5, 14.5, -0.85, 2.25)
ZELLE = 0.05
OHNE = ("taube", "vogel", "blatt", "wolke", "torte", "heber", "stock", "becher", "koffer", "brezel", "schluessel", "krone")


def _ist_hindernis(ob):
    if ob.type != "MESH" or ob.get("studio_boden") or ob.get("studio_figur") or ob.get("v41_hand"):
        return False
    n = ob.name.lower()
    if not n.startswith("pr_") or any(w in n for w in OHNE):
        return False
    p = ob.parent
    while p is not None:
        if p.type == "ARMATURE":
            return False
        p = p.parent
    return True


class Welt:
    def __init__(self, scene, bereich=BEREICH, zelle=ZELLE, hoehe=1.5, extra=()):
        self.x0, self.x1, self.y0, self.y1 = bereich
        self.z = zelle
        self.nx = int(round((self.x1 - self.x0) / zelle)) + 1
        self.ny = int(round((self.y1 - self.y0) / zelle)) + 1
        self.block = [[False] * self.ny for _ in range(self.nx)]
        self.namen = {}
        self.zmin, self.zmax = {}, {}          # Hoehe der Gegenstaende je Zelle (fuer die Kollisionspruefung in 3D)
        self.hindernisse = []
        deps = bpy.context.evaluated_depsgraph_get()
        for ob in scene.objects:
            if not _ist_hindernis(ob):
                continue
            n = self._zeichne(ob, deps, GZ + hoehe)
            if n:
                self.hindernisse.append(ob.name)
        for name, (cx, cy, r) in extra:
            self.kreis(name, cx, cy, r)
        self._abstand()

    # ------------------------------------------------------------------ Raster
    def zelle(self, x, y):
        return int(round((x - self.x0) / self.z)), int(round((y - self.y0) / self.z))

    def mitte(self, i, j):
        return self.x0 + i * self.z, self.y0 + j * self.z

    def _setze(self, i, j, name, zlo=None, zhi=None):
        if 0 <= i < self.nx and 0 <= j < self.ny:
            if not self.block[i][j]:
                self.block[i][j] = True
                self.namen[(i, j)] = name
            zlo = GZ if zlo is None else zlo
            zhi = GZ + 3.0 if zhi is None else zhi
            self.zmin[(i, j)] = min(self.zmin.get((i, j), 99.0), zlo)
            self.zmax[(i, j)] = max(self.zmax.get((i, j), -99.0), zhi)

    def _zeichne(self, ob, deps, zmax):
        oe = ob.evaluated_get(deps)
        me = oe.to_mesh()
        mw = oe.matrix_world
        me.calc_loop_triangles()
        vs = [mw @ v.co for v in me.vertices]
        n = 0
        for tri in me.loop_triangles:
            a, b, c = (vs[k] for k in tri.vertices)
            if min(a.z, b.z, c.z) > zmax or max(a.z, b.z, c.z) < GZ + 0.02:
                continue
            n += self._dreieck(ob.name, (a.x, a.y), (b.x, b.y), (c.x, c.y), min(a.z, b.z, c.z), min(zmax, max(a.z, b.z, c.z)))
        oe.to_mesh_clear()
        return n

    def _dreieck(self, name, a, b, c, zlo=None, zhi=None):
        n = 0
        for p, q in ((a, b), (b, c), (c, a)):
            L = math.hypot(q[0] - p[0], q[1] - p[1])
            for k in range(int(L / (self.z * 0.5)) + 1):
                u = k / max(1, int(L / (self.z * 0.5)))
                i, j = self.zelle(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)
                self._setze(i, j, name, zlo, zhi)
                n += 1
        det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(det) < 1e-9:
            return n
        i0, j0 = self.zelle(min(a[0], b[0], c[0]), min(a[1], b[1], c[1]))
        i1, j1 = self.zelle(max(a[0], b[0], c[0]), max(a[1], b[1], c[1]))
        for i in range(max(0, i0), min(self.nx, i1 + 1)):
            for j in range(max(0, j0), min(self.ny, j1 + 1)):
                x, y = self.mitte(i, j)
                l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / det
                l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / det
                if l1 >= -0.01 and l2 >= -0.01 and 1.0 - l1 - l2 >= -0.01:
                    self._setze(i, j, name, zlo, zhi)
                    n += 1
        return n

    def kreis(self, name, cx, cy, r):
        i0, j0 = self.zelle(cx - r, cy - r)
        i1, j1 = self.zelle(cx + r, cy + r)
        for i in range(i0, i1 + 1):
            for j in range(j0, j1 + 1):
                x, y = self.mitte(i, j)
                if math.hypot(x - cx, y - cy) <= r:
                    self._setze(i, j, name)
        self.hindernisse.append(name)

    def _abstand(self):
        """Abstandsfeld (Chamfer, zwei Durchlaeufe): Meter bis zur naechsten blockierten Zelle oder zum Rand."""
        INF = 1e9
        D = [[0.0 if self.block[i][j] else INF for j in range(self.ny)] for i in range(self.nx)]
        a, b = self.z, self.z * math.sqrt(2)
        for i in range(self.nx):
            for j in range(self.ny):
                v = D[i][j]
                if v == 0.0:
                    continue
                for di, dj, w in ((-1, 0, a), (0, -1, a), (-1, -1, b), (-1, 1, b)):
                    ii, jj = i + di, j + dj
                    if 0 <= ii < self.nx and 0 <= jj < self.ny and D[ii][jj] + w < v:
                        v = D[ii][jj] + w
                D[i][j] = v
        for i in range(self.nx - 1, -1, -1):
            for j in range(self.ny - 1, -1, -1):
                v = D[i][j]
                if v == 0.0:
                    continue
                for di, dj, w in ((1, 0, a), (0, 1, a), (1, 1, b), (1, -1, b)):
                    ii, jj = i + di, j + dj
                    if 0 <= ii < self.nx and 0 <= jj < self.ny and D[ii][jj] + w < v:
                        v = D[ii][jj] + w
                D[i][j] = v
        self.D_fuss = self._feld(lambda c: self.zmin.get(c, 99.0) < GZ + 0.15)
        self.D_koerper = self._feld(lambda c: self.zmax.get(c, -99.0) > GZ + 0.50)
        # Rand des Gehwegs (Bordstein, Fassade) zaehlt als Hindernis
        for i in range(self.nx):
            for j in range(self.ny):
                x, y = self.mitte(i, j)
                rand = min(y - self.y0 + 0.20, self.y1 + 0.30 - y, x - self.x0, self.x1 - x)
                D[i][j] = min(D[i][j], max(0.0, rand))
        self.D = D

    def _feld(self, maske):
        """Abstandsfeld nur zu den Zellen, fuer die maske((i, j)) gilt (z.B. Teile in Koerperhoehe)."""
        INF = 1e9
        D = [[0.0 if (self.block[i][j] and maske((i, j))) else INF for j in range(self.ny)] for i in range(self.nx)]
        a, b = self.z, self.z * math.sqrt(2)
        for rueck in (False, True):
            ii = range(self.nx - 1, -1, -1) if rueck else range(self.nx)
            for i in ii:
                jj = range(self.ny - 1, -1, -1) if rueck else range(self.ny)
                for j in jj:
                    v = D[i][j]
                    if v == 0.0:
                        continue
                    nb = ((1, 0, a), (0, 1, a), (1, 1, b), (1, -1, b)) if rueck else ((-1, 0, a), (0, -1, a), (-1, -1, b), (-1, 1, b))
                    for di, dj, w in nb:
                        i2, j2 = i + di, j + dj
                        if 0 <= i2 < self.nx and 0 <= j2 < self.ny and D[i2][j2] + w < v:
                            v = D[i2][j2] + w
                    D[i][j] = v
        return D

    def _wert(self, D, x, y):
        i, j = self.zelle(x, y)
        if not (0 <= i < self.nx and 0 <= j < self.ny):
            return 9.0
        return D[i][j]

    def abstand(self, x, y):
        i, j = self.zelle(x, y)
        if not (0 <= i < self.nx and 0 <= j < self.ny):
            return 0.0
        return self.D[i][j]

    def naechstes(self, x, y, radius=0.6):
        """Name des naechsten Hindernisses (fuer Berichte)."""
        ci, cj = self.zelle(x, y)
        best, bn = None, None
        k = int(radius / self.z)
        for i in range(ci - k, ci + k + 1):
            for j in range(cj - k, cj + k + 1):
                if (i, j) in self.namen:
                    d = math.hypot(i - ci, j - cj)
                    if best is None or d < best:
                        best, bn = d, self.namen[(i, j)]
        return bn

    def frei(self, x, y, r, andere=()):
        if self.abstand(x, y) < r:
            return False
        return all(math.hypot(x - ax, y - ay) >= r + ar for ax, ay, ar in andere)

    # ------------------------------------------------------------------ Wege
    def _segment_frei(self, a, b, r, andere):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        n = max(1, int(L / (self.z * 0.5)))
        for k in range(n + 1):
            u = k / n
            if not self.frei(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r, andere):
                return False
        return True

    def weg(self, start, ziel, r, andere=(), glatt=True, rand=0.06):
        """Kuerzester freier Weg (Liste von Punkten ohne den Start). Start und Ziel duerfen knapp im Sperrbereich liegen
        (z.B. vor einer Bank): die Suche beginnt dann an der naechsten freien Zelle. Gibt None, wenn kein Weg existiert."""
        rr = r + rand
        si, sj = self.zelle(*start)
        zi, zj = self.zelle(*ziel)

        def ok(i, j):
            if not (0 <= i < self.nx and 0 <= j < self.ny):
                return False
            x, y = self.mitte(i, j)
            return self.frei(x, y, rr, andere)

        def naechste_freie(i, j):
            if ok(i, j):
                return i, j
            for k in range(1, 30):
                kand = [(i + di, j + dj) for di in range(-k, k + 1) for dj in range(-k, k + 1) if max(abs(di), abs(dj)) == k]
                kand = [c for c in kand if ok(*c)]
                if kand:
                    return min(kand, key=lambda c: math.hypot(c[0] - i, c[1] - j))
            return None

        s0, z0 = naechste_freie(si, sj), naechste_freie(zi, zj)
        if s0 is None or z0 is None:
            return None
        offen = [(0.0, s0)]
        kosten = {s0: 0.0}
        her = {}
        schritte = [(1, 0, 1.0), (-1, 0, 1.0), (0, 1, 1.0), (0, -1, 1.0), (1, 1, 1.414), (1, -1, 1.414), (-1, 1, 1.414), (-1, -1, 1.414)]
        while offen:
            _, c = heapq.heappop(offen)
            if c == z0:
                break
            for di, dj, w in schritte:
                n = (c[0] + di, c[1] + dj)
                if not ok(*n):
                    continue
                x, y = self.mitte(*n)
                nah = max(0.0, 0.35 - (self.abstand(x, y) - rr))          # Mitte freier Flaechen bevorzugen
                g = kosten[c] + w * self.z * (1.0 + 1.5 * nah)
                if g < kosten.get(n, 1e18):
                    kosten[n] = g
                    her[n] = c
                    hz = math.hypot(n[0] - z0[0], n[1] - z0[1]) * self.z
                    heapq.heappush(offen, (g + hz, n))
        if z0 not in kosten:
            return None
        zellen = [z0]
        while zellen[-1] != s0:
            zellen.append(her[zellen[-1]])
        zellen.reverse()
        roh = [tuple(start)] + [self.mitte(*c) for c in zellen] + [tuple(ziel)]
        # straffen: so weit wie moeglich gerade
        pts = [roh[0]]
        i = 0
        while i < len(roh) - 1:
            j = len(roh) - 1
            while j > i + 1 and not self._segment_frei(roh[i], roh[j], rr * 0.98, andere):
                j -= 1
            pts.append(roh[j])
            i = j
        if glatt and len(pts) > 2:
            pts = self._runden(pts, r, andere)
        return pts[1:]

    def _runden(self, pts, r, andere, q=0.22):
        neu = pts
        for _ in range(2):
            kand = [neu[0]]
            for a, b in zip(neu, neu[1:]):
                kand += [(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q), (a[0] + (b[0] - a[0]) * (1 - q), a[1] + (b[1] - a[1]) * (1 - q))]
            kand = [kand[0]] + kand[2:-1] + [neu[-1]]
            if all(self._segment_frei(a, b, r, andere) for a, b in zip(kand, kand[1:])):
                neu = kand
        return neu

    def weg_laenge(self, start, punkte):
        return Pfad([start] + list(punkte)).L

    # ------------------------------------------------------------------ Stellplaetze
    def stellplatz(self, wunsch, r, andere=(), suche=0.8):
        """Naechster freier Punkt zum Wunschort (Spirale)."""
        if self.frei(wunsch[0], wunsch[1], r, andere):
            return tuple(wunsch)
        best = None
        for k in range(1, int(suche / 0.02)):
            d = k * 0.02
            for a in range(0, 360, 15):
                x, y = wunsch[0] + d * math.cos(math.radians(a)), wunsch[1] + d * math.sin(math.radians(a))
                if self.frei(x, y, r, andere):
                    best = (x, y)
                    break
            if best:
                break
        return best

    def paar(self, mitte, achse, abstand, r1, r2, kamera_az, cheat=25.0, andere=()):
        """Zwei Gespraechspartner: Mittelpunkt, Richtung der Verbindungslinie (Grad, Welt: 0 = +x), Abstand der
        Koerpermitten. Beide blicken zueinander und oeffnen sich um bis zu 'cheat' Grad zur Kamera. Ist ein Platz
        nicht frei, wird das Paar als Ganzes verschoben."""
        ax, ay = math.cos(math.radians(achse)), math.sin(math.radians(achse))
        for d in [0.0] + [k * 0.05 for k in range(1, 30)]:
            for richt in range(0, 360, 30) if d > 0 else (0,):
                cx = mitte[0] + d * math.cos(math.radians(richt))
                cy = mitte[1] + d * math.sin(math.radians(richt))
                p1 = (cx - ax * abstand / 2, cy - ay * abstand / 2)
                p2 = (cx + ax * abstand / 2, cy + ay * abstand / 2)
                if self.frei(*p1, r1, andere) and self.frei(*p2, r2, andere) and math.hypot(p1[0] - p2[0], p1[1] - p2[1]) >= r1 + r2:
                    h1 = richtung_von(p2[0] - p1[0], p2[1] - p1[1])
                    h2 = richtung_von(p1[0] - p2[0], p1[1] - p2[1])
                    return (p1, self.zur_kamera(h1, kamera_az, cheat)), (p2, self.zur_kamera(h2, kamera_az, cheat))
        return None

    @staticmethod
    def zur_kamera(h, kamera_az, cheat):
        from ..v3.motion3 import wrap
        return h + max(-cheat, min(cheat, wrap(kamera_az - h)))

    def bogen(self, mitte, radius, winkel, rs, kamera_az, cheat=20.0, andere=(), blick=None):
        """Gruppe im Bogen um einen Mittelpunkt (z.B. Tisch): winkel (Grad, Welt) je Figur. Blickrichtung zur Mitte
        (oder zum Punkt 'blick'), zur Kamera geoeffnet. Belegte Plaetze werden entlang des Bogens verschoben."""
        out, belegt = [], list(andere)
        for w, r in zip(winkel, rs):
            platz = None
            for dw in (0, 6, -6, 12, -12, 18, -18, 24, -24):
                for dr in (0.0, 0.05, 0.10, 0.15):
                    a = math.radians(w + dw)
                    p = (mitte[0] + (radius + dr) * math.cos(a), mitte[1] + (radius + dr) * math.sin(a))
                    if self.frei(*p, r, belegt):
                        platz = p
                        break
                if platz:
                    break
            if platz is None:
                platz = self.stellplatz((mitte[0] + radius * math.cos(math.radians(w)), mitte[1] + radius * math.sin(math.radians(w))), r, belegt)
            ziel = blick or mitte
            h = richtung_von(ziel[0] - platz[0], ziel[1] - platz[1])
            out.append((platz, self.zur_kamera(h, kamera_az, cheat)))
            belegt.append((platz[0], platz[1], r + 0.08))
        return out

    # ------------------------------------------------------------------ Pruefung
    def kollisionen(self, darsteller, f0, f1, schritt=1, rand=0.0, versteckt=None):
        """Koerper (Becken, Radius 0,8 R) und Fuesse jeder Figur gegen die Hindernisse. Sitzende Figuren auf ihrem Sitz
        und Figuren ausserhalb des Gehwegs (Fassade/Strasse) werden uebergangen. Gibt Liste von Treffern."""
        treffer = []
        for d in darsteller:
            for f in range(f0, f1 + 1, schritt):
                if d.sitz.bei(f)[0] > 0.05 or (versteckt and versteckt(d, f)):
                    continue
                x, y = d.pos_bei(f)
                if not (self.x0 + 0.3 < x < self.x1 - 0.3):
                    continue
                r = d.S["R"] * 0.8
                a = self._wert(self.D_koerper, x, y)
                if a < r - rand and self.y0 + 0.15 < y < self.y1 - 0.05:
                    treffer.append({"figur": d.cid, "bild": f, "teil": "koerper", "tiefe_cm": round((r - a) * 100, 1),
                                    "hindernis": self.naechstes(x, y)})
                for side in "LR":
                    fx, fy = d.fuss_bei(side, f)[:2]
                    af = self._wert(self.D_fuss, fx, fy)
                    if af < 0.035 and self.y0 + 0.15 < fy < self.y1 - 0.05:
                        treffer.append({"figur": d.cid, "bild": f, "teil": f"fuss.{side}", "tiefe_cm": round((0.035 - af) * 100, 1),
                                        "hindernis": self.naechstes(fx, fy)})
        return treffer
