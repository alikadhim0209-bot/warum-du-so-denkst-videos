"""Gesichtsbibliothek: gezeichnete 2D-Gesichter auf 3D-Köpfen.

[REF] In allen sechs Referenzen sind Gesichter flach gezeichnet: dicke schwarze Linien,
Punkt- oder Kreisaugen, einfache Münder, Schnurrbärte. Wir zeichnen sie deshalb als
Bild-Atlas (je Gesichtsteil ein Raster aus Zuständen) mit numpy-Distanzfeldern
(gestochen scharf, kantengeglättet) und legen sie im Shader auf den Kopf.

Steuerung pro Figur über Eigenschaften am Rig (animierbar, konstante Interpolation):
    rig["augen"], rig["brauen"], rig["mund"], rig["bart"]   (Index = Zustand, siehe *_STATES)
"""
import math
import os

import bpy
import numpy as np

from . import config
from .util import hex_srgb

LINE = config.COLOR_LINE
WHITE = "#FFFFFF"
MOUTH_IN = "#3B1418"
TONGUE = "#E27482"
W = 0.062            # Linienstärke in Gesichtseinheiten (Kopfradius = 1)  [REF ≈ 3 % des Kopfdurchmessers]

# Zustände (Reihenfolge = Index im Atlas). Namen sind Teil der Studio-Schnittstelle.
EYE_STATES = ["punkte", "punkte_links", "punkte_rechts", "punkte_oben",
              "rund", "rund_links", "rund_rechts", "rund_oben",
              "schock", "halb", "zu_froh", "zu",
              "boese", "traurig", "kreuz", "zwinkern"]
BROW_STATES = ["keine", "neutral", "hoch", "boese", "traurig", "skeptisch", "dick", "besorgt"]
MOUTH_STATES = ["ruhe", "mbp", "zaehne_klein", "offen", "weit", "rund_mittel", "rund_klein", "fv",
                "l", "laecheln", "grinsen_offen", "traurig", "zaehne", "schrei", "schief", "wellig"]
BEARD_STATES = ["kein", "schnauzer", "schnauzer_lang", "kinnbart"]

# Rhubarb-Lip-Sync-Formen -> Mund-Zustand (Preston-Blair-Satz)
RHUBARB = {"X": "ruhe", "A": "mbp", "B": "zaehne_klein", "C": "offen", "D": "weit",
           "E": "rund_mittel", "F": "rund_klein", "G": "fv", "H": "l"}

# Ebenen: Fenster im Gesicht (x0, x1, y0, y1), Kachelgröße, Raster
LAYERS = {
    "bart":   {"states": BEARD_STATES, "win": (-0.6, 0.6, -0.78, 0.0), "tile": (768, 512), "grid": (2, 2)},
    "mund":   {"states": MOUTH_STATES, "win": (-0.6, 0.6, -0.80, 0.0), "tile": (768, 512), "grid": (4, 4)},
    "augen":  {"states": EYE_STATES, "win": (-0.75, 0.75, -0.22, 0.48), "tile": (1024, 480), "grid": (4, 4)},
    "brauen": {"states": BROW_STATES, "win": (-0.8, 0.8, 0.12, 0.66), "tile": (1024, 352), "grid": (4, 2)},
}
LAYER_ORDER = ["mund", "bart", "augen", "brauen"]      # Malreihenfolge: Schnurrbart liegt über dem Mund


def index(layer, state):
    return LAYERS[layer]["states"].index(state)


# ---------------------------------------------------------------------------------
# Distanzfeld-Maler
# ---------------------------------------------------------------------------------
class Canvas:
    def __init__(self, w, h, win):
        x0, x1, y0, y1 = win
        self.px = (x1 - x0) / w
        xs = x0 + (np.arange(w) + 0.5) * (x1 - x0) / w
        ys = y0 + (np.arange(h) + 0.5) * (y1 - y0) / h      # Zeile 0 = unten (Blender-Pixelreihenfolge)
        self.X, self.Y = np.meshgrid(xs, ys)
        self.rgb = np.zeros((h, w, 3), np.float32)
        self.a = np.zeros((h, w), np.float32)

    def _paint(self, cov, color):
        c = np.array(hex_srgb(color), np.float32)
        self.rgb = self.rgb * (1 - cov[..., None]) + c * cov[..., None]
        self.a = self.a * (1 - cov) + cov

    def fill(self, d, color):
        self._paint(np.clip(0.5 - d / self.px, 0, 1).astype(np.float32), color)

    def stroke(self, d, width, color=LINE):
        self.fill(np.abs(d) - width / 2, color)

    def outlined(self, d, color, width=W * 0.8):
        self.fill(d, color)
        self.stroke(d, width)

    def rgba(self):
        a = np.maximum(self.a, 1e-6)[..., None]
        out = np.concatenate([np.clip(self.rgb / a, 0, 1), self.a[..., None]], axis=2)
        out[self.a < 1e-6] = 0
        return out


def d_circle(c, cx, cy, r):
    return np.hypot(c.X - cx, c.Y - cy) - r


def d_ellipse(c, cx, cy, rx, ry, rot_deg=0.0):
    r = math.radians(rot_deg)
    dx, dy = c.X - cx, c.Y - cy
    u = (math.cos(r) * dx + math.sin(r) * dy) / rx
    v = (-math.sin(r) * dx + math.cos(r) * dy) / ry
    return (np.hypot(u, v) - 1.0) * min(rx, ry)


def d_poly(c, pts):
    d = np.full(c.X.shape, 1e9, np.float32)
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        pax, pay, bax, bay = c.X - ax, c.Y - ay, bx - ax, by - ay
        h = np.clip((pax * bax + pay * bay) / (bax * bax + bay * bay + 1e-12), 0, 1)
        d = np.minimum(d, np.hypot(pax - bax * h, pay - bay * h))
    return d


def d_roundrect(c, cx, cy, hw, hh, r):
    qx = np.abs(c.X - cx) - hw + r
    qy = np.abs(c.Y - cy) - hh + r
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r


def arc(cx, cy, r, a0, a1, n=40):
    return [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
            for a in np.linspace(a0, a1, n)]


def bez(p0, p1, p2, n=40):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in np.linspace(0, 1, n)]


# ---------------------------------------------------------------------------------
# Gesichtsteile
# ---------------------------------------------------------------------------------
EX, EY = 0.29, 0.10          # Augenmitte (±x, y)


def draw_eyes(c, s):
    for side in (-1, 1):
        x = side * EX
        if s.startswith("punkte") or s in ("boese", "traurig"):
            ox = {"punkte_links": -0.05, "punkte_rechts": 0.05}.get(s, 0.0)
            oy = 0.04 if s == "punkte_oben" else 0.0
            c.fill(d_ellipse(c, x + ox, EY + oy, 0.072, 0.098), LINE)
            if s == "boese":      # Lid schräg nach innen unten
                c.stroke(d_poly(c, [(x - side * 0.14, EY + 0.17), (x + side * 0.12, EY + 0.08)]), W)
            if s == "traurig":
                c.stroke(d_poly(c, [(x - side * 0.13, EY + 0.08), (x + side * 0.12, EY + 0.17)]), W)
        elif s.startswith("rund") or s == "schock":
            r = 0.21 if s == "schock" else 0.175
            c.outlined(d_circle(c, x, EY, r), WHITE, W * 0.75)
            pr = 0.034 if s == "schock" else 0.068
            ox = {"rund_links": -0.075, "rund_rechts": 0.075}.get(s, 0.0)
            oy = 0.07 if s == "rund_oben" else 0.0
            c.fill(d_circle(c, x + ox, EY + oy, pr), LINE)
        elif s == "halb":
            c.fill(d_ellipse(c, x, EY - 0.02, 0.078, 0.045), LINE)
            c.stroke(d_poly(c, [(x - 0.11, EY + 0.04), (x + 0.11, EY + 0.04)]), W)
        elif s == "zu_froh":
            c.stroke(d_poly(c, arc(x, EY - 0.04, 0.105, 20, 160)), W)
        elif s == "zu":
            c.stroke(d_poly(c, arc(x, EY + 0.07, 0.11, 205, 335)), W)
        elif s == "kreuz":
            c.stroke(d_poly(c, [(x - 0.08, EY - 0.08), (x + 0.08, EY + 0.08)]), W)
            c.stroke(d_poly(c, [(x - 0.08, EY + 0.08), (x + 0.08, EY - 0.08)]), W)
        elif s == "zwinkern":
            if side < 0:
                c.fill(d_ellipse(c, x, EY, 0.072, 0.098), LINE)
            else:
                c.stroke(d_poly(c, arc(x, EY - 0.04, 0.105, 20, 160)), W)


def draw_brows(c, s):
    for side in (-1, 1):
        x = side * EX
        if s == "keine":
            return
        if s in ("neutral", "dick"):
            pts = bez((x - 0.13, EY + 0.24), (x, EY + 0.30), (x + 0.13, EY + 0.25))
            c.stroke(d_poly(c, pts), W * (1.7 if s == "dick" else 1.0))
        elif s == "hoch":
            c.stroke(d_poly(c, bez((x - 0.13, EY + 0.33), (x, EY + 0.43), (x + 0.13, EY + 0.34))), W)
        elif s == "boese":
            inner, outer = x - side * 0.12, x + side * 0.15
            c.stroke(d_poly(c, [(inner, EY + 0.20), (outer, EY + 0.31)]), W * 1.25)
        elif s in ("traurig", "besorgt"):
            inner, outer = x - side * 0.12, x + side * 0.15
            y0 = 0.05 if s == "besorgt" else 0.0
            c.stroke(d_poly(c, [(inner, EY + 0.31 + y0), (outer, EY + 0.21 + y0)]), W)
        elif s == "skeptisch":
            if side < 0:
                c.stroke(d_poly(c, bez((x - 0.13, EY + 0.22), (x, EY + 0.23), (x + 0.13, EY + 0.22))), W)
            else:
                c.stroke(d_poly(c, bez((x - 0.13, EY + 0.33), (x, EY + 0.42), (x + 0.13, EY + 0.33))), W)


MY = -0.36                   # Mundmitte (y)


def draw_mouth(c, s):
    if s == "ruhe":
        c.stroke(d_poly(c, bez((-0.12, MY + 0.01), (0, MY - 0.02), (0.12, MY + 0.01))), W)
    elif s == "mbp":
        c.stroke(d_poly(c, [(-0.15, MY), (0.15, MY)]), W * 1.25)
    elif s == "zaehne_klein":
        d = d_roundrect(c, 0, MY, 0.14, 0.055, 0.05)
        c.fill(d, MOUTH_IN)
        c.fill(np.maximum(d, -(c.Y - (MY + 0.01))), WHITE)
        c.stroke(d, W * 0.8)
    elif s in ("offen", "weit", "rund_mittel", "l", "schrei"):
        rx, ry = {"offen": (0.15, 0.10), "weit": (0.19, 0.17), "rund_mittel": (0.11, 0.12),
                  "l": (0.14, 0.12), "schrei": (0.21, 0.27)}[s]
        cy = MY - (0.08 if s == "schrei" else 0.0)
        d = d_ellipse(c, 0, cy, rx, ry)
        c.fill(d, MOUTH_IN)
        if s in ("weit", "schrei"):
            c.fill(np.maximum(d, -(c.Y - (cy + ry * 0.55))), WHITE)                   # obere Zähne
        if s != "rund_mittel":
            ty = cy + ry * 0.55 if s == "l" else cy - ry * 0.55
            c.fill(np.maximum(d, d_ellipse(c, 0, ty, rx * 0.6, ry * 0.45)), TONGUE)   # Zunge
        c.stroke(d, W * 0.8)
    elif s == "rund_klein":
        d = d_ellipse(c, 0, MY, 0.065, 0.075)
        c.fill(d, MOUTH_IN); c.stroke(d, W * 0.8)
    elif s == "fv":
        d = d_ellipse(c, 0, MY, 0.13, 0.06)
        c.fill(d, MOUTH_IN)
        c.fill(np.maximum(d, -(c.Y - MY)), WHITE)
        c.stroke(d, W * 0.8)
    elif s == "laecheln":
        c.stroke(d_poly(c, arc(0, MY + 0.12, 0.2, 215, 325)), W)
    elif s == "grinsen_offen":
        d = np.maximum(d_ellipse(c, 0, MY + 0.02, 0.19, 0.17), c.Y - (MY + 0.03))
        c.fill(d, MOUTH_IN)
        c.fill(np.maximum(d, d_ellipse(c, 0, MY - 0.13, 0.12, 0.07)), TONGUE)
        c.stroke(d, W * 0.8)
    elif s == "traurig":
        c.stroke(d_poly(c, arc(0, MY - 0.17, 0.2, 35, 145)), W)
    elif s == "zaehne":
        d = d_roundrect(c, 0, MY, 0.20, 0.085, 0.07)
        c.fill(d, WHITE)
        for x in (-0.1, 0.0, 0.1):
            c.stroke(np.maximum(d_poly(c, [(x, MY - 0.1), (x, MY + 0.1)]), d), W * 0.45)
        c.stroke(np.maximum(d_poly(c, [(-0.2, MY), (0.2, MY)]), d), W * 0.45)
        c.stroke(d, W * 0.8)
    elif s == "schief":
        c.stroke(d_poly(c, bez((-0.15, MY - 0.02), (0.04, MY - 0.06), (0.17, MY + 0.07))), W)
    elif s == "wellig":
        xs = np.linspace(-0.17, 0.17, 7)
        c.stroke(d_poly(c, [(x, MY + (0.03 if i % 2 else -0.03)) for i, x in enumerate(xs)]), W * 0.9)


def draw_beard(c, s):
    if s in ("schnauzer", "schnauzer_lang"):
        for side in (-1, 1):
            c.fill(d_ellipse(c, side * 0.105, MY + 0.13, 0.125, 0.055, side * -14), LINE)
        c.fill(d_ellipse(c, 0, MY + 0.15, 0.06, 0.045), LINE)
        if s == "schnauzer_lang":
            for side in (-1, 1):
                c.stroke(d_poly(c, arc(side * 0.27, MY + 0.17, 0.07, -90 if side > 0 else 270, 60 if side > 0 else 120)), W * 0.8)
    elif s == "kinnbart":
        c.fill(d_ellipse(c, 0, MY - 0.24, 0.07, 0.1), LINE)


DRAW = {"augen": draw_eyes, "brauen": draw_brows, "mund": draw_mouth, "bart": draw_beard}


# ---------------------------------------------------------------------------------
# Atlas erzeugen / laden
# ---------------------------------------------------------------------------------
def atlas_path(layer):
    return str(config.FACE_DIR / f"IMG_Gesicht_{layer}.png")


def build_atlas(layer, force=False):
    """Zeichnet den Atlas einer Ebene und speichert ihn als PNG. Gibt das Blender-Bild zurück."""
    path = atlas_path(layer)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    spec = LAYERS[layer]
    tw, th = spec["tile"]; cols, rows = spec["grid"]
    if force or not os.path.exists(path):
        atlas = np.zeros((rows * th, cols * tw, 4), np.float32)
        for i, state in enumerate(spec["states"]):
            c = Canvas(tw, th, spec["win"])
            DRAW[layer](c, state)
            col, row = i % cols, i // cols
            r0 = (rows - 1 - row) * th            # Zeile 0 unten -> Kachel 0 oben links
            atlas[r0:r0 + th, col * tw:(col + 1) * tw] = c.rgba()
        img = bpy.data.images.new(f"IMG_Gesicht_{layer}_tmp", cols * tw, rows * th, alpha=True)
        img.pixels.foreach_set(atlas.ravel())
        img.filepath_raw = path; img.file_format = "PNG"; img.save()
        bpy.data.images.remove(img)
    img = bpy.data.images.load(path, check_existing=True)
    img.name = f"IMG_Gesicht_{layer}"
    return img


# ---------------------------------------------------------------------------------
# Shader: Gesicht über Hautfarbe legen
# ---------------------------------------------------------------------------------
def face_group():
    """Node-Group 'NG_Studio_Gesicht': Eingang Haut -> Ausgang Farbe (mit Gesicht).
    Liest die Zustände per Attribute-Node (Objekt-Eigenschaften augen/brauen/mund/bart)."""
    gname = "NG_Studio_Gesicht"
    ng = bpy.data.node_groups.get(gname)
    if ng:
        return ng
    ng = bpy.data.node_groups.new(gname, "ShaderNodeTree")
    ng.interface.new_socket("Haut", in_out="INPUT", socket_type="NodeSocketColor").default_value = (0.9, 0.85, 0.75, 1)
    ng.interface.new_socket("Farbe", in_out="OUTPUT", socket_type="NodeSocketColor")
    N, L = ng.nodes, ng.links
    gi = N.new("NodeGroupInput"); gi.location = (-1800, 400)
    go = N.new("NodeGroupOutput"); go.location = (1400, 400)

    def math(op, a=None, b=None, x=0, y=0):
        m = N.new("ShaderNodeMath"); m.operation = op; m.location = (x, y)
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                m.inputs[i].default_value = v
            else:
                L.new(v, m.inputs[i])
        return m.outputs[0]

    tc = N.new("ShaderNodeTexCoord"); tc.location = (-1800, 0)
    nrm = N.new("ShaderNodeVectorMath"); nrm.operation = "NORMALIZE"; nrm.location = (-1600, 0)
    L.new(tc.outputs["Object"], nrm.inputs[0])
    sep = N.new("ShaderNodeSeparateXYZ"); sep.location = (-1400, 0)
    L.new(nrm.outputs["Vector"], sep.inputs[0])
    fx, fy, ny = sep.outputs["X"], sep.outputs["Z"], sep.outputs["Y"]
    # nur Vorderseite (Figur schaut nach -Y): weicher Übergang
    front = N.new("ShaderNodeMapRange"); front.location = (-1200, -300)
    L.new(ny, front.inputs["Value"])
    front.inputs["From Min"].default_value = -0.15; front.inputs["From Max"].default_value = 0.05
    front.inputs["To Min"].default_value = 1.0; front.inputs["To Max"].default_value = 0.0
    color = gi.outputs["Haut"]
    y0 = 600
    for li, layer in enumerate(LAYER_ORDER):
        spec = LAYERS[layer]
        x0w, x1w, y0w, y1w = spec["win"]; cols, rows = spec["grid"]
        yy = y0 - li * 420
        attr = N.new("ShaderNodeAttribute"); attr.attribute_type = "OBJECT"; attr.attribute_name = layer
        attr.location = (-1200, yy)
        idx = attr.outputs["Fac"]
        u = math("DIVIDE", math("SUBTRACT", fx, x0w, -1000, yy), x1w - x0w, -850, yy)
        v = math("DIVIDE", math("SUBTRACT", fy, y0w, -1000, yy - 120), y1w - y0w, -850, yy - 120)
        col = math("FLOOR", math("FLOORED_MODULO", idx, cols, -1000, yy - 240), None, -850, yy - 240)
        row = math("FLOOR", math("DIVIDE", idx, cols, -1000, yy - 330), None, -850, yy - 330)
        U = math("DIVIDE", math("ADD", u, col, -700, yy), cols, -550, yy)
        V = math("DIVIDE", math("ADD", v, math("SUBTRACT", rows - 1, row, -700, yy - 330), -550, yy - 120), rows, -400, yy - 120)
        inside = math("MULTIPLY",
                      math("MULTIPLY", math("GREATER_THAN", u, 0.0, -700, yy - 200), math("LESS_THAN", u, 1.0, -700, yy - 260), -550, yy - 230),
                      math("MULTIPLY", math("GREATER_THAN", v, 0.0, -700, yy - 290), math("LESS_THAN", v, 1.0, -700, yy - 350), -550, yy - 300),
                      -400, yy - 260)
        cxyz = N.new("ShaderNodeCombineXYZ"); cxyz.location = (-250, yy)
        L.new(U, cxyz.inputs["X"]); L.new(V, cxyz.inputs["Y"])
        tex = N.new("ShaderNodeTexImage"); tex.location = (-80, yy)
        tex.image = build_atlas(layer); tex.extension = "CLIP"; tex.interpolation = "Cubic"
        L.new(cxyz.outputs["Vector"], tex.inputs["Vector"])
        a = math("MULTIPLY", math("MULTIPLY", tex.outputs["Alpha"], inside, 250, yy - 150), front.outputs["Result"], 400, yy - 150)
        mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.location = (650, yy)
        fac_in = [s for s in mix.inputs if s.name == "Factor" and getattr(s, "enabled", True)][0]
        a_in = [s for s in mix.inputs if s.name == "A" and s.type == "RGBA"][0]
        b_in = [s for s in mix.inputs if s.name == "B" and s.type == "RGBA"][0]
        L.new(a, fac_in); L.new(color, a_in); L.new(tex.outputs["Color"], b_in)
        color = [s for s in mix.outputs if s.name == "Result" and s.type == "RGBA"][0]
    L.new(color, go.inputs["Farbe"])
    return ng


def add_face_controls(rig, head_obj, defaults):
    """Gesichts-Eigenschaften am Rig anlegen und per Treiber an den Kopf weitergeben."""
    for layer in LAYER_ORDER:
        n = len(LAYERS[layer]["states"])
        rig[layer] = int(defaults.get(layer, 0))
        rig.id_properties_ui(layer).update(min=0, max=n - 1, description=", ".join(
            f"{i}={s}" for i, s in enumerate(LAYERS[layer]["states"])))
        head_obj[layer] = rig[layer]
        fc = head_obj.driver_add(f'["{layer}"]')
        drv = fc.driver; drv.type = "SCRIPTED"
        var = drv.variables.new(); var.name = "v"; var.type = "SINGLE_PROP"
        var.targets[0].id = rig; var.targets[0].data_path = f'["{layer}"]'
        drv.expression = "v"
