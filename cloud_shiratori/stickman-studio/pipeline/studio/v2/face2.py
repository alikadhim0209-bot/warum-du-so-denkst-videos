"""Gesichtssystem v2: handgezeichnet wirkende Linien, 12 Grundstimmungen, Mundformen fuer Lippensynchronisation.

Neu gegenueber v1:
- Linien laufen an den Enden duenn aus und sind leicht unruhig (fester Zufall je Figur, also in jedem Bild gleich).
- Mehr Varianten: 11 Augen, 8 Brauen, 16 Muender, dazu Schweisstropfen, Wangenrot, Traene.
- Die Muender decken die neun Standard-Mundbilder der Lippensynchronisation ab (A-H und X, wie bei Rhubarb).
Steuerung wie in v1 ueber Zahlen am Knochen 'face'.
"""
import math

from mathutils import Vector, noise

from ..bl_utils import mesh_object, parent_to_bone, set_interpolation

AUGEN = ["punkt", "linie", "offen", "offen_klein", "gross", "halb", "froh", "zu", "kneif", "blick_oben", "ungleich"]
BRAUEN = ["neutral", "boese", "traurig", "hoch", "skeptisch", "besorgt", "verwirrt", "keine"]
MUND = ["linie", "laecheln", "traurig", "wellig", "schief", "o_klein", "rund", "offen_mittel", "offen_gross",
        "zaehne", "zaehne_leicht", "mbp", "fv", "l", "lachen", "schrei"]
EXTRAS = ["schweiss", "wangen", "traene"]

# Mundbilder der Lippensynchronisation (Buchstaben wie bei Rhubarb Lip Sync)
VISEME = {"X": None, "A": "mbp", "B": "zaehne_leicht", "C": "offen_mittel", "D": "offen_gross", "E": "rund",
          "F": "o_klein", "G": "fv", "H": "l"}

# Stimmung -> (Augen, Brauen, Mund, Extras)
STIMMUNG = {
    "neutral": ("punkt", "neutral", "linie", ()),
    "gluecklich": ("froh", "neutral", "laecheln", ("wangen",)),
    "traurig": ("punkt", "traurig", "traurig", ("traene",)),
    "wuetend": ("linie", "boese", "zaehne", ()),
    "aengstlich": ("offen_klein", "besorgt", "wellig", ("schweiss",)),
    "ueberrascht": ("offen", "hoch", "o_klein", ()),
    "geschockt": ("gross", "hoch", "offen_gross", ("schweiss",)),
    "verwirrt": ("ungleich", "verwirrt", "schief", ()),
    "lachend": ("froh", "hoch", "lachen", ("wangen",)),
    "sprechend": ("punkt", "neutral", "offen_mittel", ()),
    "schreiend": ("kneif", "boese", "schrei", ()),
    "nachdenklich": ("blick_oben", "skeptisch", "mbp", ()),
    "skeptisch": ("halb", "skeptisch", "linie", ()),
    "verlegen": ("punkt", "besorgt", "wellig", ("wangen", "schweiss")),
    "schlaf": ("zu", "keine", "linie", ()),
}
ZWOELF = ["neutral", "gluecklich", "traurig", "wuetend", "aengstlich", "ueberrascht", "geschockt", "verwirrt",
          "lachend", "sprechend", "schreiend", "nachdenklich"]


class Flaeche:
    """Sammelt 2D-Formen; Unterklassen legen sie auf Kopf oder Rumpf. Linien sind getupft und unruhig."""

    def __init__(self, seed=1.0, unruhe=0.0015):
        self.verts, self.faces, self.face_mat, self.mats = [], [], [], []
        self.seed, self.unruhe = seed, unruhe

    def _p(self, u, v, layer):
        raise NotImplementedError

    def _v(self, u, v, layer):
        self.verts.append(self._p(u, v, layer))
        return len(self.verts) - 1

    def _mat(self, key):
        if key not in self.mats:
            self.mats.append(key)
        return self.mats.index(key)

    def poly(self, pts, mat, layer=0, rings=3):
        """Gefuellte Form (sternfoermig um ihren Schwerpunkt)."""
        m = self._mat(mat)
        if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1])) < 0:
            pts = pts[::-1]   # immer gegen den Uhrzeigersinn, sonst zeigt die Flaeche nach innen
        cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
        c, prev, n = self._v(cx, cy, layer), None, len(pts)
        for k in range(1, rings + 1):
            f = k / rings
            ring = [self._v(cx + (x - cx) * f, cy + (y - cy) * f, layer) for x, y in pts]
            for i in range(n):
                j = (i + 1) % n
                self.faces.append((c, ring[i], ring[j]) if prev is None else (prev[i], ring[i], ring[j], prev[j]))
                self.face_mat.append(m)
            prev = ring

    def disc(self, cx, cy, rx, ry, mat, layer=0, n=22, rings=2):
        self.poly([(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)],
                  mat, layer, rings)

    def stroke(self, pts, width, mat, layer=0, closed=False, taper=True):
        """Linie mit wechselnder Staerke: laeuft an den Enden duenn aus, zittert leicht."""
        pts = _fein(pts, closed)
        m, n = self._mat(mat), len(pts)
        left, right, ws = [], [], []
        for i, (x, y) in enumerate(pts):
            a = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
            b = pts[(i + 1) % n] if (closed or i < n - 1) else pts[i]
            dx, dy = b[0] - a[0], b[1] - a[1]
            d = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / d, dx / d
            t = i / max(1, n - 1)
            zit = noise.noise(Vector((x * 60, y * 60, self.seed)))
            w = width * (1.0 + 0.22 * noise.noise(Vector((x * 35, y * 35, self.seed + 7))))
            if taper and not closed:
                w *= 0.55 + 0.45 * math.sin(math.pi * t) ** 0.5
            off = self.unruhe * zit
            x, y = x + nx * off, y + ny * off
            left.append(self._v(x + nx * w / 2, y + ny * w / 2, layer))
            right.append(self._v(x - nx * w / 2, y - ny * w / 2, layer))
            ws.append((x, y, w))
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            self.faces.append((left[i], right[i], right[j], left[j]))
            self.face_mat.append(m)
        if not closed:
            for (x, y, w) in (ws[0], ws[-1]):
                self.disc(x, y, w / 2, w / 2, mat, layer, n=8, rings=1)

    def build(self, name, coll, materials):
        ob = mesh_object(name, self.verts, self.faces, coll, smooth=True, mats=[materials[k] for k in self.mats])
        ob.data.polygons.foreach_set("material_index", self.face_mat)
        ob.visible_shadow = False
        ob["studio_kein_schatten"] = True
        return ob


def _fein(pts, closed, step=0.006):
    """Punktfolge verdichten, damit Linien auf der Rundung aufliegen und gleichmaessig zittern."""
    out, n = [], len(pts)
    for i in range(n if closed else n - 1):
        a, b = pts[i], pts[(i + 1) % n]
        k = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / step))
        out += [(a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k) for j in range(k)]
    if not closed:
        out.append(pts[-1])
    return out


class KopfFlaeche(Flaeche):
    def __init__(self, radius, seed=1.0, unruhe=0.0015, eps=0.0042):
        super().__init__(seed, unruhe)
        self.R, self.eps = radius, eps

    def _p(self, u, v, layer):
        r = self.R + self.eps + 0.0011 * layer
        th, ph = u / self.R, v / self.R
        return (r * math.sin(th) * math.cos(ph), -r * math.cos(th) * math.cos(ph), r * math.sin(ph))


def arc(cx, cy, rx, ry, a0, a1, n=16):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))),
             cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]


def ell(cx, cy, rx, ry, n=26):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


def tropfen(cx, cy, r):
    return [(cx, cy + 1.9 * r)] + arc(cx, cy, r, r, 40, -220, 12)


class Zeichner:
    """Zeichnet alle Gesichtsteile im Massstab k (Kopfgroesse x Gesichtsgroesse der Variante)."""

    def __init__(self, k, lw):
        self.k, self.lw = k, lw
        self.EX, self.EY, self.MY = 0.094 * k, 0.008 * k, -0.112 * k
        self.BY = self.EY + 0.074 * k

    def augen(self, d, var):
        k, LW, EY = self.k, self.lw, self.EY
        for s in (-1, 1):
            x = s * self.EX
            if var in ("offen", "offen_klein", "gross") or (var == "ungleich" and s < 0):
                rx, ry, pr = {"offen": (0.042, 0.047, 0.014), "offen_klein": (0.040, 0.045, 0.0065),
                              "gross": (0.056, 0.061, 0.010), "ungleich": (0.050, 0.055, 0.011)}[var]
                d.disc(x, EY, rx * k, ry * k, "haut", 1)
                d.stroke(ell(x, EY, rx * k, ry * k), LW * 0.85, "tusche", 2, closed=True)
                d.disc(x - s * 0.004 * k, EY - 0.002 * k, pr * k, pr * k * 1.1, "tusche", 3, n=14, rings=1)
            elif var == "ungleich":
                d.disc(x, EY - 0.006 * k, 0.012 * k, 0.014 * k, "tusche", 1, n=14, rings=1)
            elif var == "punkt":
                d.disc(x, EY, 0.0165 * k, 0.021 * k, "tusche", 1, n=16, rings=1)
            elif var == "blick_oben":
                d.disc(x + 0.014 * k, EY + 0.016 * k, 0.0155 * k, 0.019 * k, "tusche", 1, n=16, rings=1)
            elif var == "linie":
                d.stroke([(x - 0.026 * k, EY), (x + 0.026 * k, EY)], LW * 1.15, "tusche", 1)
            elif var == "halb":
                d.stroke([(x - 0.042 * k, EY + 0.013 * k), (x + 0.042 * k, EY + 0.013 * k)], LW * 1.15, "tusche", 2, taper=False)
                d.disc(x + 0.004 * k, EY - 0.006 * k, 0.0145 * k, 0.0145 * k, "tusche", 1, n=14, rings=1)
            elif var == "froh":
                d.stroke(arc(x, EY - 0.014 * k, 0.040 * k, 0.032 * k, 15, 165), LW, "tusche", 1)
            elif var == "zu":
                d.stroke(arc(x, EY + 0.016 * k, 0.036 * k, 0.020 * k, 205, 335), LW, "tusche", 1)
            elif var == "kneif":
                d.stroke([(x - s * 0.034 * k, EY + 0.027 * k), (x + s * 0.022 * k, EY), (x - s * 0.034 * k, EY - 0.027 * k)],
                         LW, "tusche", 1)

    def brauen(self, d, var):
        if var == "keine":
            return
        k, BY, EX = self.k, self.BY, self.EX
        for s in (-1, 1):
            i, m, o = s * (EX - 0.046 * k), s * EX, s * (EX + 0.046 * k)
            if var == "neutral":
                pts = [(i, BY), (m, BY + 0.009 * k), (o, BY + 0.002 * k)]
            elif var == "boese":
                pts = [(i, BY - 0.030 * k), (m, BY - 0.004 * k), (o, BY + 0.016 * k)]
            elif var == "traurig":
                pts = [(i, BY + 0.022 * k), (m, BY + 0.004 * k), (o, BY - 0.016 * k)]
            elif var == "hoch":
                pts = arc(m, BY + 0.004 * k, 0.046 * k, 0.026 * k, 165 if s > 0 else 15, 15 if s > 0 else 165, 9)
            elif var == "besorgt":
                pts = [(i, BY + 0.030 * k), (s * (EX - 0.018 * k), BY + 0.012 * k), (m + s * 0.012 * k, BY + 0.010 * k),
                       (o, BY - 0.006 * k)]
            elif var == "skeptisch":
                pts = (arc(m, BY + 0.004 * k, 0.046 * k, 0.026 * k, 165, 15, 9) if s > 0
                       else [(i, BY - 0.018 * k), (m, BY - 0.008 * k), (o, BY - 0.004 * k)])
            else:  # verwirrt: eine Braue hoch, die andere gewellt
                pts = (arc(m, BY + 0.008 * k, 0.046 * k, 0.028 * k, 165, 15, 9) if s > 0
                       else [(i, BY - 0.004 * k), (s * (EX - 0.016 * k), BY + 0.012 * k), (s * (EX + 0.012 * k), BY - 0.010 * k),
                             (o, BY + 0.006 * k)])
            d.stroke(pts, self.lw * 1.25, "tusche", 1)

    def _offen(self, d, cy, rx, ry, zunge=None, zaehne=None, eckig=False):
        k, LW = self.k, self.lw
        form = ell(0, cy, rx, ry)
        if eckig:   # oben gerade, unten rund (Lachen)
            form = [(-rx, cy + ry * 0.55), (rx, cy + ry * 0.55)] + arc(0, cy + ry * 0.55, rx, ry * 1.55, 0, -180, 14)[1:-1]
        d.poly(form, "mund_innen", 1)
        if zunge:
            d.disc(0, cy + zunge * ry, rx * 0.55, ry * 0.30, "zunge", 2, n=14, rings=1)
        if zaehne:
            top = cy + (ry * 0.55 if eckig else ry * 0.80)
            d.poly([(-rx * 0.80, top), (rx * 0.80, top), (rx * 0.70, top - zaehne * ry), (-rx * 0.70, top - zaehne * ry)],
                   "zahn", 3, rings=2)
        d.stroke(form, LW * 0.85, "tusche", 4, closed=True)

    def mund(self, d, var):
        k, LW, MY = self.k, self.lw, self.MY
        if var == "linie":
            d.stroke([(-0.046 * k, MY + 0.002 * k), (0, MY - 0.002 * k), (0.046 * k, MY + 0.001 * k)], LW, "tusche", 1)
        elif var == "mbp":
            d.stroke(arc(0, MY - 0.012 * k, 0.030 * k, 0.012 * k, 20, 160, 8), LW * 1.3, "tusche", 1)
        elif var == "laecheln":
            d.stroke(arc(0, MY + 0.032 * k, 0.066 * k, 0.044 * k, 205, 335), LW, "tusche", 1)
        elif var == "traurig":
            d.stroke(arc(0, MY - 0.036 * k, 0.054 * k, 0.036 * k, 25, 155), LW, "tusche", 1)
        elif var == "wellig":
            d.stroke([(-0.050 * k + 0.1 * k * i / 20, MY + 0.008 * k * math.sin(i / 20 * math.pi * 3.2)) for i in range(21)],
                     LW, "tusche", 1)
        elif var == "schief":
            d.stroke([(-0.040 * k, MY - 0.010 * k), (-0.006 * k, MY - 0.012 * k), (0.030 * k, MY), (0.052 * k, MY + 0.020 * k)],
                     LW, "tusche", 1)
        elif var == "o_klein":
            self._offen(d, MY, 0.019 * k, 0.022 * k)
        elif var == "rund":
            self._offen(d, MY - 0.004 * k, 0.030 * k, 0.036 * k, zunge=-0.55)
        elif var == "offen_mittel":
            self._offen(d, MY - 0.004 * k, 0.044 * k, 0.034 * k, zunge=-0.5)
        elif var == "offen_gross":
            self._offen(d, MY - 0.014 * k, 0.052 * k, 0.058 * k, zunge=-0.55, zaehne=0.32)
        elif var == "l":
            self._offen(d, MY - 0.004 * k, 0.040 * k, 0.034 * k, zunge=0.30, zaehne=0.30)
        elif var == "fv":
            self._offen(d, MY, 0.036 * k, 0.020 * k, zaehne=0.95)
        elif var == "zaehne_leicht":
            self._offen(d, MY, 0.042 * k, 0.017 * k, zaehne=0.9)
        elif var == "lachen":
            self._offen(d, MY - 0.004 * k, 0.066 * k, 0.040 * k, zunge=-0.75, zaehne=0.34, eckig=True)
        elif var == "schrei":
            self._offen(d, MY - 0.022 * k, 0.050 * k, 0.074 * k, zunge=-0.6, zaehne=0.24)
        elif var == "zaehne":
            w, h = 0.056 * k, 0.025 * k
            form = [(-w, MY + h * 0.4), (-w * 0.8, MY + h), (w * 0.8, MY + h), (w, MY + h * 0.4),
                    (w, MY - h * 0.4), (w * 0.8, MY - h), (-w * 0.8, MY - h), (-w, MY - h * 0.4)]
            d.poly(form, "zahn", 1)
            d.stroke(form, LW * 0.85, "tusche", 3, closed=True)
            for x in (-0.028 * k, 0.0, 0.028 * k):
                d.stroke([(x, MY + h * 0.85), (x, MY - h * 0.85)], LW * 0.5, "tusche", 2, taper=False)
            d.stroke([(-w * 0.9, MY), (w * 0.9, MY)], LW * 0.5, "tusche", 2, taper=False)

    def extra(self, d, var):
        k, LW = self.k, self.lw
        if var == "schweiss":
            f = tropfen(self.EX + 0.085 * k, self.EY + 0.070 * k, 0.017 * k)
            d.poly(f, "tropfen", 1)
            d.stroke(f, LW * 0.6, "tusche", 2, closed=True)
        elif var == "traene":
            f = tropfen(-self.EX - 0.012 * k, self.EY - 0.066 * k, 0.013 * k)
            d.poly(f, "tropfen", 1)
            d.stroke(f, LW * 0.55, "tusche", 2, closed=True)
        elif var == "wangen":
            for s in (-1, 1):
                d.disc(s * (self.EX + 0.030 * k), self.EY - 0.058 * k, 0.028 * k, 0.017 * k, "wange", 0, n=16, rings=1)

    def fest(self, d, was, farbe_key="tusche"):
        """Feste Gesichtszusaetze: Brille, Schnurrbart."""
        k, LW = self.k, self.lw
        if was == "brille":
            for s in (-1, 1):
                d.stroke(ell(s * self.EX, self.EY, 0.060 * k, 0.058 * k), LW * 0.7, "tusche", 5, closed=True)
            d.stroke([(-self.EX + 0.058 * k, self.EY + 0.01 * k), (self.EX - 0.058 * k, self.EY + 0.01 * k)], LW * 0.7, "tusche", 5,
                     taper=False)
        elif was == "schnurrbart":
            y = self.MY + 0.040 * k
            form = [(0, y + 0.016 * k), (0.045 * k, y + 0.020 * k), (0.090 * k, y - 0.004 * k), (0.100 * k, y - 0.030 * k),
                    (0.060 * k, y - 0.018 * k), (0, y - 0.008 * k), (-0.060 * k, y - 0.018 * k), (-0.100 * k, y - 0.030 * k),
                    (-0.090 * k, y - 0.004 * k), (-0.045 * k, y + 0.020 * k)]
            d.poly(form, farbe_key, 6)
            d.stroke(form, LW * 0.55, "tusche", 7, closed=True)


def _treiber(ob, rig, prop, ausdruck):
    for p in ("hide_render", "hide_viewport"):
        drv = ob.driver_add(p).driver
        drv.type = "SCRIPTED"
        var = drv.variables.new()
        var.name, var.type = "v", "SINGLE_PROP"
        var.targets[0].id = rig
        var.targets[0].data_path = f'pose.bones["face"]["{prop}"]'
        drv.expression = ausdruck


def build_face(cid, rig, coll, S, center, materials, spec_gesicht=None, seed=1.0):
    """Alle Varianten bauen, an den Knochen 'face' haengen, Sichtbarkeit verdrahten."""
    R = S["R"]
    z = Zeichner(R / 0.255 * S["gesicht"], S["linie"] * R / 0.255)
    pb = rig.pose.bones["face"]
    objs = []

    def fertig(d, name, merkmal, variante, idx):
        if not d.verts:
            d.disc(0, 0, 0.0005, 0.0005, "tusche", 0, n=3, rings=1)
        ob = d.build(name, coll, materials)
        ob.location = center
        parent_to_bone(ob, rig, "face")
        ob["v2_merkmal"], ob["v2_variante"], ob["v2_index"] = merkmal, variante, idx
        objs.append(ob)
        return ob

    unruhe = 0.0009 + 0.0016 * S["wackel"]
    for merkmal, liste, fn in (("augen", AUGEN, z.augen), ("brauen", BRAUEN, z.brauen), ("mund", MUND, z.mund)):
        pb[merkmal] = 0
        pb.id_properties_ui(merkmal).update(min=0, max=len(liste) - 1,
                                            description=" | ".join(f"{i}={v}" for i, v in enumerate(liste)))
        for idx, var in enumerate(liste):
            d = KopfFlaeche(R, seed + idx * 0.37, unruhe)
            fn(d, var)
            _treiber(fertig(d, f"FC_{cid}_{merkmal}_{var}", merkmal, var, idx), rig, merkmal, f"v != {idx}")
    for var in EXTRAS:
        pb[var] = 0
        pb.id_properties_ui(var).update(min=0, max=1)
        d = KopfFlaeche(R, seed + 5, unruhe)
        z.extra(d, var)
        _treiber(fertig(d, f"FC_{cid}_extra_{var}", "extra", var, 1), rig, var, "v < 0.5")
    for was, wert in (spec_gesicht or {}).items():
        if not wert:
            continue
        d = KopfFlaeche(R, seed + 9, unruhe)
        z.fest(d, was, "haar" if was == "schnurrbart" else "tusche")
        fertig(d, f"FC_{cid}_fest_{was}", "fest", was, 0)
    return objs


def set_face(rig, frame=None, stimmung=None, augen=None, brauen=None, mund=None, **extras):
    """Gesicht setzen; mit frame als harter Wechsel im Zeitverlauf."""
    werte = {}
    if stimmung:
        a, b, m, ex = STIMMUNG[stimmung]
        werte.update(augen=a, brauen=b, mund=m, **{e: (1 if e in ex else 0) for e in EXTRAS})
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
    if frame is not None:
        set_interpolation(rig, "CONSTANT", path_contains='["face"]["')
