"""Gesichtssystem: Augen, Brauen und Muender als austauschbare 2D-Formen auf der Kopfkugel. Braucht bpy.

Prinzip (aus der Referenzanalyse): Mimik wird nicht verformt, sondern HART zwischen fertigen Zeichnungen
gewechselt. Jede Variante ist ein eigenes Objekt. Sichtbar ist immer genau eine Variante je Merkmal;
gesteuert wird das ueber drei Zahlen am Knochen 'face' des Skeletts:
    pose.bones["face"]["augen"], ["brauen"], ["mund"]

Die Formen werden in 2D gezeichnet (Meter, u nach rechts, v nach oben, Ursprung = Gesichtsmitte) und
bogentreu auf die Kugel gelegt. Dreht man den Knochen 'face', gleitet das ganze Gesicht ueber den Kopf
(so entsteht die Kopfdrehung wie in den Referenzen).
"""
import math

import bpy

from .bl_utils import mesh_object, parent_to_bone

AUGEN = ["offen", "punkt", "halb", "froh", "zu", "kneif", "gross"]
BRAUEN = ["neutral", "boese", "traurig", "hoch", "skeptisch", "keine"]
MUND = ["linie", "laecheln", "traurig", "offen_klein", "offen_mittel", "offen_gross", "zaehne"]

# Laut -> Mundform (fuer Lippenbewegung aus der Sprachspur)
VISEME = {"ruhe": "linie", "A": "offen_gross", "E": "offen_mittel", "I": "zaehne", "O": "offen_klein",
          "U": "offen_klein", "MBP": "linie", "FV": "zaehne", "L": "offen_mittel"}

# Stimmungen als fertige Kombinationen (Augen, Brauen, Mund)
STIMMUNG = {
    "neutral": ("punkt", "neutral", "linie"),
    "froh": ("froh", "neutral", "laecheln"),
    "cool": ("halb", "skeptisch", "laecheln"),
    "boese": ("offen", "boese", "zaehne"),
    "traurig": ("punkt", "traurig", "traurig"),
    "schreck": ("gross", "hoch", "offen_klein"),
    "schmerz": ("kneif", "traurig", "offen_mittel"),
    "staunen": ("offen", "hoch", "offen_gross"),
    "gelangweilt": ("halb", "neutral", "linie"),
    "schlaf": ("zu", "keine", "linie"),
}

EX, EY = 0.088, 0.035      # Augenabstand von der Mitte, Augenhoehe
BY = EY + 0.078            # Brauenhoehe
MY = -0.088                # Mundhoehe
LW = 0.016                 # Linienstaerke im Gesicht


class Decal:
    """Sammelt 2D-Formen und legt sie als Flaechen auf die Kugel."""

    def __init__(self, radius, eps=0.0026):
        self.R, self.eps = radius, eps
        self.verts, self.faces, self.face_mat = [], [], []
        self.mats = []

    def _mat(self, key):
        if key not in self.mats:
            self.mats.append(key)
        return self.mats.index(key)

    def _v(self, u, v, layer):
        r = self.R + self.eps + 0.0011 * layer
        th, ph = u / self.R, v / self.R
        self.verts.append((r * math.sin(th) * math.cos(ph), -r * math.cos(th) * math.cos(ph), r * math.sin(ph)))
        return len(self.verts) - 1

    def disc(self, cx, cy, rx, ry, mat, layer=0, n=20, rings=2):
        m = self._mat(mat)
        c = self._v(cx, cy, layer)
        prev = None
        for k in range(1, rings + 1):
            f = k / rings
            ring = [self._v(cx + rx * f * math.cos(2 * math.pi * i / n), cy + ry * f * math.sin(2 * math.pi * i / n),
                            layer) for i in range(n)]
            for i in range(n):
                j = (i + 1) % n
                self.faces.append((c, ring[i], ring[j]) if prev is None else (prev[i], ring[i], ring[j], prev[j]))
                self.face_mat.append(m)
            prev = ring

    def stroke(self, pts, width, mat, layer=0, closed=False):
        m = self._mat(mat)
        n = len(pts)
        left, right = [], []
        for i, (x, y) in enumerate(pts):
            a = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
            b = pts[(i + 1) % n] if (closed or i < n - 1) else pts[i]
            dx, dy = b[0] - a[0], b[1] - a[1]
            d = math.hypot(dx, dy) or 1.0
            nx, ny = -dy / d * width / 2, dx / d * width / 2
            left.append(self._v(x + nx, y + ny, layer))
            right.append(self._v(x - nx, y - ny, layer))
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            self.faces.append((left[i], right[i], right[j], left[j]))
            self.face_mat.append(m)
        if not closed:  # runde Enden
            for (x, y) in (pts[0], pts[-1]):
                self.disc(x, y, width / 2, width / 2, mat, layer, n=10, rings=1)

    def build(self, name, coll, materials):
        ob = mesh_object(name, self.verts, self.faces, coll, smooth=True, mats=[materials[k] for k in self.mats])
        ob.data.polygons.foreach_set("material_index", self.face_mat)
        ob.visible_shadow = False
        return ob


def arc(cx, cy, rx, ry, a0, a1, n=14):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))),
             cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]


def ellipse(cx, cy, rx, ry, n=24):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


# --------------------------------------------------------------------------- Formen
def draw_augen(d, variante):
    for s in (-1, 1):
        x = s * EX
        if variante in ("offen", "gross"):
            rx, ry, pr = (0.041, 0.045, 0.014) if variante == "offen" else (0.053, 0.057, 0.011)
            d.disc(x, EY, rx, ry, "haut", 1)
            d.stroke(ellipse(x, EY, rx, ry), LW * 0.9, "tusche", 2, closed=True)
            d.disc(x - s * 0.004, EY - 0.002, pr, pr * 1.1, "tusche", 3, n=14, rings=1)
        elif variante == "punkt":
            d.disc(x, EY, 0.016, 0.019, "tusche", 1, n=16, rings=1)
        elif variante == "halb":
            d.stroke([(x - 0.040, EY + 0.012), (x + 0.040, EY + 0.012)], LW * 1.1, "tusche", 2)
            d.disc(x + 0.004, EY - 0.006, 0.014, 0.014, "tusche", 1, n=14, rings=1)
        elif variante == "froh":
            d.stroke(arc(x, EY - 0.012, 0.038, 0.030, 20, 160), LW, "tusche", 1)
        elif variante == "zu":
            d.stroke([(x - 0.036, EY), (x + 0.036, EY)], LW, "tusche", 1)
        elif variante == "kneif":
            d.stroke([(x - s * 0.034, EY + 0.026), (x + s * 0.020, EY), (x - s * 0.034, EY - 0.026)], LW, "tusche", 1)


def draw_brauen(d, variante):
    if variante == "keine":
        return
    for s in (-1, 1):
        inner, outer = s * (EX - 0.044), s * (EX + 0.044)
        if variante == "neutral":
            pts = [(inner, BY), (s * EX, BY + 0.008), (outer, BY + 0.002)]
        elif variante == "boese":
            pts = [(inner, BY - 0.026), (outer, BY + 0.016)]
        elif variante == "traurig":
            pts = [(inner, BY + 0.020), (outer, BY - 0.016)]
        elif variante == "hoch":
            pts = [(inner, BY + 0.014), (s * EX, BY + 0.028), (outer, BY + 0.016)]
        else:  # skeptisch: eine hoch, eine tief
            pts = ([(inner, BY + 0.012), (s * EX, BY + 0.026), (outer, BY + 0.014)] if s > 0
                   else [(inner, BY - 0.014), (outer, BY - 0.002)])
        d.stroke(pts, LW * 1.15, "tusche", 1)


def draw_mund(d, variante):
    if variante == "linie":
        d.stroke([(-0.034, MY), (0.034, MY)], LW, "tusche", 1)
    elif variante == "laecheln":
        d.stroke(arc(0, MY + 0.030, 0.062, 0.040, 205, 335), LW, "tusche", 1)
    elif variante == "traurig":
        d.stroke(arc(0, MY - 0.034, 0.052, 0.034, 25, 155), LW, "tusche", 1)
    elif variante.startswith("offen"):
        rx, ry = {"offen_klein": (0.026, 0.030), "offen_mittel": (0.042, 0.038), "offen_gross": (0.052, 0.060)}[variante]
        cy = MY - (ry - 0.03) * 0.5
        d.disc(0, cy, rx, ry, "tusche", 1)
        d.disc(0, cy, rx - 0.009, ry - 0.009, "mund_innen", 2)
        if variante != "offen_klein":
            d.disc(0, cy - ry * 0.52, (rx - 0.009) * 0.62, (ry - 0.009) * 0.36, "zunge", 3, n=16, rings=1)
    elif variante == "zaehne":
        w, h = 0.052, 0.024
        outline = ([(-w, MY + h * 0.4), (-w * 0.8, MY + h), (w * 0.8, MY + h), (w, MY + h * 0.4),
                    (w, MY - h * 0.4), (w * 0.8, MY - h), (-w * 0.8, MY - h), (-w, MY - h * 0.4)])
        d.disc(0, MY, w * 0.96, h * 0.98, "zahn", 1, n=24, rings=2)
        d.stroke(outline, LW * 0.9, "tusche", 2, closed=True)
        for x in (-0.026, 0.0, 0.026):
            d.stroke([(x, MY + h * 0.9), (x, MY - h * 0.9)], LW * 0.5, "tusche", 3)
        d.stroke([(-w * 0.92, MY), (w * 0.92, MY)], LW * 0.5, "tusche", 3)


DRAW = {"augen": (AUGEN, draw_augen), "brauen": (BRAUEN, draw_brauen), "mund": (MUND, draw_mund)}


def build_face(cid, rig, coll, radius, center, materials, start=("punkt", "neutral", "laecheln")):
    """Baut alle Gesichtsvarianten, haengt sie an den Knochen 'face' und verdrahtet die Sichtbarkeit."""
    pb = rig.pose.bones["face"]
    objs = []
    for (merkmal, (varianten, fn)), startwert in zip(DRAW.items(), start):
        pb[merkmal] = varianten.index(startwert)
        ui = pb.id_properties_ui(merkmal)
        ui.update(min=0, max=len(varianten) - 1, description=" | ".join(f"{i}={v}" for i, v in enumerate(varianten)))
        for idx, variante in enumerate(varianten):
            d = Decal(radius)
            fn(d, variante)
            if not d.verts:  # z. B. 'keine' Brauen: leeres Platzhalter-Objekt, damit die Zaehlung stimmt
                d.disc(0, 0, 0.0005, 0.0005, "tusche", 0, n=3, rings=1)
            ob = d.build(f"FC_{cid}_{merkmal}_{variante}", coll, materials)
            ob.location = center
            parent_to_bone(ob, rig, "face")
            ob["studio_merkmal"], ob["studio_variante"], ob["studio_index"] = merkmal, variante, idx
            for prop in ("hide_render", "hide_viewport"):
                fc = ob.driver_add(prop)
                drv = fc.driver
                drv.type = "SCRIPTED"
                var = drv.variables.new()
                var.name, var.type = "v", "SINGLE_PROP"
                var.targets[0].id = rig
                var.targets[0].data_path = f'pose.bones["face"]["{merkmal}"]'
                drv.expression = f"v != {idx}"
            objs.append(ob)
    return objs


def set_face(rig, frame=None, augen=None, brauen=None, mund=None, stimmung=None):
    """Gesicht setzen und (mit frame) als harten Wechsel im Zeitverlauf festhalten."""
    if stimmung:
        a, b, m = STIMMUNG[stimmung]
        augen, brauen, mund = augen or a, brauen or b, mund or m
    pb = rig.pose.bones["face"]
    for merkmal, wert in (("augen", augen), ("brauen", brauen), ("mund", mund)):
        if wert is None:
            continue
        pb[merkmal] = DRAW[merkmal][0].index(wert) if isinstance(wert, str) else int(wert)
        if frame is not None:
            pb.keyframe_insert(f'["{merkmal}"]', frame=frame)
    if frame is not None:
        from .bl_utils import set_interpolation
        set_interpolation(rig, "CONSTANT", path_contains='["face"]["')
