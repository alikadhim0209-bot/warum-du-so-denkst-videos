"""figur_rc.mimik - Gesichtsausdruecke als fertige Zeichnungen (wie im Original: harter Wechsel, nie verformt). Braucht bpy.

Ein Ausdruck = Augen + Brauen + Mund + Extras. Alle Masse in Anteilen des Kopfradius R, damit jede Kopfgroesse passt.
Neue Ausdruecke: Eintrag in MIMIK (Name -> dict). Teile: AUGEN, BRAUEN, MUND, EXTRA (Funktionen unten).
Fest im Gesicht (Schnurrbart, Stoppeln, Narbe, Pflaster, Sommersprossen, Brille ...) siehe fest().
"""
import math

from .flaeche import Flaeche

# Name -> (augen, brauen, mund, extras, optionen)
MIMIK = {
    "stur":        dict(augen="stur", brauen="stur", mund="flach"),                       # Eddie ruhig, grimmig
    "stur_blick":  dict(augen="stur", brauen="stur", mund="flach", blick=(0.35, -0.15)),
    "grinsen":     dict(augen="schlitz", brauen="boese", mund="zaehne"),                  # Herausforderer zielt
    "wuetend":     dict(augen="schlitz", brauen="boese", mund="zaehne_gross"),
    "cool":        dict(augen="stur", brauen="skeptisch", mund="schief"),
    "schweiss_blick": dict(augen="rund_klein", brauen="boese_unsicher", mund="grimmig", extra=["schweiss"], blick=(0.8, 0.0)),
    "schock":      dict(augen="rund", brauen="hoch", mund="zaehne_zitter", extra=["schweiss"]),
    "schweiss":    dict(augen="rund_klein", brauen="boese_unsicher", mund="grimmig", extra=["schweiss"]),
    "entsetzt":    dict(augen="gross", brauen="hoch", mund="schrei", extra=["schweiss"]),
    "schrei":      dict(augen="schlitz_zu", brauen="boese", mund="schrei"),
    "wirbel":      dict(augen="wirbel", brauen="keine", mund="zunge_schief"),             # am Boden, benommen
    "zunge":       dict(augen="ringe", brauen="hoch", mund="zunge"),
    "blitz":       dict(augen="blitz", brauen="hoch", mund="zaehne_zitter", extra=["schweiss"]),                       # Zunge raus
    "lachen":      dict(augen="froh", brauen="hoch", mund="lachen"),
    "staunen":     dict(augen="rund", brauen="hoch", mund="o"),
    "zittern":     dict(augen="rund", brauen="hoch", mund="zaehne_zitter"),
    "schmerz":     dict(augen="kreuz", brauen="traurig", mund="schrei"),
    "ruhe":        dict(augen="punkt", brauen="neutral", mund="flach"),
    "schlaf":      dict(augen="zu", brauen="neutral", mund="flach"),
    "kreis":       dict(augen="rund_klein", brauen="neutral", mund="o_klein"),
    "ernst":       dict(augen="stur", brauen="neutral", mund="grimmig"),
    "frech":       dict(augen="rund", brauen="skeptisch", mund="grinsen_offen"),
}


def _masse(R, p):
    return dict(ex=R * p.get("augen_x", 0.34), ey=R * p.get("augen_y", 0.10), er=R * p.get("augen_r", 0.185),
                by=R * p.get("brauen_y", 0.40), my=R * p.get("mund_y", -0.46), lw=R * 0.050)


def augen(f, art, R, p, blick=(0.0, 0.0)):
    m = _masse(R, p)
    ex, ey, er, lw = m["ex"], m["ey"], m["er"], m["lw"]
    px, py = blick
    for s in (-1, 1):
        x = s * ex
        if art in ("rund", "gross", "rund_klein"):
            k = {"rund": 1.0, "gross": 1.3, "rund_klein": 0.82}[art]
            f.scheibe(x, ey, er * k, er * k * 1.02, "#FFFFFF", 1, n=24)
            f.ring(x, ey, er * k, er * k * 1.02, lw, "tusche", 2)
            pr = er * k * (0.34 if art != "gross" else 0.24)
            f.scheibe(x + px * er * 0.5, ey + py * er * 0.5, pr, pr * 1.05, "tusche", 3, n=14)
        elif art == "ringe":          # weite Augen mit zwei Ringen (Zunge raus, benommen, Schock)
            f.scheibe(x, ey, er * 1.1, er * 1.1, "#FFFFFF", 1, n=24)
            f.ring(x, ey, er * 1.1, er * 1.1, lw, "tusche", 2)
            f.ring(x, ey, er * 0.62, er * 0.62, lw * 0.7, "tusche", 3)
            f.scheibe(x + px * er * 0.3, ey + py * er * 0.3, er * 0.22, er * 0.22, "tusche", 4, n=10)
        elif art == "blitz":          # Schock: gelb leuchtende Ringaugen
            f.scheibe(x, ey, er * 1.25, er * 1.25, "#FFF2A0", 1, n=24)
            f.ring(x, ey, er * 1.25, er * 1.25, lw, "tusche", 2)
            f.ring(x, ey, er * 0.8, er * 0.8, lw * 0.6, "#E8C030", 3)
            f.scheibe(x, ey, er * 0.28, er * 0.28, "tusche", 4, n=10)
        elif art == "stur":
            # halb geschlossene Augen: weisse untere Haelfte, schwere Oberlidlinie, kleine Pupille
            w, h = er * 1.05, er * 0.60
            f.poly([(x + w * math.cos(math.radians(a)), ey - 0.0 + h * math.sin(math.radians(a)) * 1.0)
                    for a in range(180, 361, 20)], "#FFFFFF", 1, ringe=2)
            f.bogen(x, ey, w, h, 180, 360, lw * 0.8, "tusche", 2)
            f.linie([(x - w * 1.12, ey + h * 0.05), (x + w * 1.12, ey + h * 0.05)], lw * 1.25, "tusche", 3)
            f.scheibe(x + px * w * 0.4 - s * er * 0.05, ey - h * 0.35 + py * h * 0.3, er * 0.30, er * 0.30, "tusche", 3, n=12)
        elif art in ("schlitz", "schlitz_zu"):
            tilt = er * 0.35
            f.linie([(x - s * er * 1.0, ey + tilt * 0.4 - (0 if s < 0 else 0)),
                     (x + s * er * 1.0, ey - tilt * 0.4)], lw * 1.2, "tusche", 2)
            if art == "schlitz":
                f.scheibe(x, ey - er * 0.3, er * 0.30, er * 0.28, "tusche", 3, n=12)
        elif art == "wirbel":
            f.scheibe(x, ey, er * 1.15, er * 1.15, "#FFFFFF", 1, n=24)
            f.ring(x, ey, er * 1.15, er * 1.15, lw, "tusche", 2)
            f.spirale(x, ey, er * 1.0, lw * 0.75, 2.0, "tusche", 3)
        elif art == "kreuz":
            d = er * 0.8
            f.linie([(x - d, ey - d), (x + d, ey + d)], lw, "tusche", 2)
            f.linie([(x - d, ey + d), (x + d, ey - d)], lw, "tusche", 2)
        elif art == "froh":
            f.bogen(x, ey - er * 0.35, er * 1.0, er * 0.9, 25, 155, lw * 1.2, "tusche", 2)
        elif art == "zu":
            f.bogen(x, ey + er * 0.5, er * 1.0, er * 0.8, 205, 335, lw * 1.1, "tusche", 2)
        elif art == "punkt":
            f.scheibe(x, ey, er * 0.38, er * 0.42, "tusche", 2, n=14)


def brauen(f, art, R, p):
    if art == "keine":
        return
    m = _masse(R, p)
    ex, by, er, lw = m["ex"], m["by"], m["er"], m["lw"]
    for s in (-1, 1):
        i, o = s * (ex - er * 1.05), s * (ex + er * 1.05)
        if art == "neutral":
            pts = [(i, by), (s * ex, by + er * 0.12), (o, by - er * 0.03)]
        elif art == "boese":
            pts = [(i, by - er * 0.55), (o, by + er * 0.35)]
        elif art == "boese_unsicher":
            pts = [(i, by - er * 0.2), (s * ex, by + er * 0.35), (o, by + er * 0.10)]
        elif art == "stur":           # Eddie: flache, schwere Brauen, innen leicht tief
            pts = [(i, by - er * 0.30), (o, by + er * 0.10)]
        elif art == "hoch":
            pts = [(i, by + er * 0.30), (s * ex, by + er * 0.72), (o, by + er * 0.35)]
        elif art == "traurig":
            pts = [(i, by + er * 0.45), (o, by - er * 0.30)]
        else:  # skeptisch: rechts hoch, links tief
            pts = ([(i, by + er * 0.30), (s * ex, by + er * 0.70), (o, by + er * 0.35)] if s > 0
                   else [(i, by - er * 0.35), (o, by + er * 0.05)])
        f.linie(pts, lw * 1.35, "tusche", 1)


def mund(f, art, R, p):
    m = _masse(R, p)
    my, lw = m["my"], m["lw"]
    if art == "flach":
        f.linie([(-R * 0.14, my), (R * 0.14, my + R * 0.01)], lw * 0.9, "tusche", 1)
    elif art == "grimmig":
        f.bogen(0, my - R * 0.10, R * 0.20, R * 0.12, 30, 150, lw, "tusche", 1)
    elif art == "schief":
        f.linie([(-R * 0.16, my - R * 0.02), (R * 0.05, my + R * 0.0), (R * 0.20, my + R * 0.07)], lw, "tusche", 1)
    elif art in ("zaehne", "zaehne_gross", "zaehne_zitter"):
        w = R * {"zaehne": 0.30, "zaehne_gross": 0.38, "zaehne_zitter": 0.27}[art]
        h = R * {"zaehne": 0.13, "zaehne_gross": 0.19, "zaehne_zitter": 0.14}[art]
        rr = [(-w, my + h * 0.4), (-w * 0.8, my + h), (w * 0.8, my + h), (w, my + h * 0.4),
              (w, my - h * 0.4), (w * 0.8, my - h), (-w * 0.8, my - h), (-w, my - h * 0.4)]
        f.poly(rr, "#FFFFFF", 1, ringe=2)
        f.linie(rr, lw * 0.9, "tusche", 2, geschlossen=True)
        for x in (-w * 0.5, 0.0, w * 0.5):
            f.linie([(x, my + h * 0.95), (x, my - h * 0.95)], lw * 0.45, "tusche", 3)
        f.linie([(-w * 0.95, my), (w * 0.95, my)], lw * 0.45, "tusche", 3)
    elif art == "grinsen_offen":
        f.bogen(0, my + R * 0.12, R * 0.30, R * 0.22, 200, 340, lw, "tusche", 1)
    elif art == "lachen":
        pts = [(R * 0.26 * math.cos(math.radians(a)), my + R * 0.04 + R * 0.20 * math.sin(math.radians(a))) for a in range(180, 361, 15)]
        f.poly(pts, "#7A1F2B", 1, art="flat", ringe=2)
        f.linie(pts, lw, "tusche", 2, geschlossen=True)
    elif art in ("schrei", "o", "o_klein"):
        rx, ry = {"schrei": (R * 0.24, R * 0.30), "o": (R * 0.12, R * 0.15), "o_klein": (R * 0.07, R * 0.09)}[art]
        cy = my - (ry - R * 0.1) * 0.3
        f.scheibe(0, cy, rx, ry, "#7A1F2B", 1, art="flat", n=22)
        f.ring(0, cy, rx, ry, lw, "tusche", 2)
        if art == "schrei":
            f.scheibe(0, cy - ry * 0.55, rx * 0.6, ry * 0.30, "#E46A7A", 3, art="flat", n=14)
    elif art in ("zunge", "zunge_schief"):
        sh = 0.0 if art == "zunge" else R * 0.06
        pts = [(R * 0.24 * math.cos(math.radians(a)) + sh, my + R * 0.05 + R * 0.12 * math.sin(math.radians(a))) for a in range(180, 361, 15)]
        f.poly(pts, "#7A1F2B", 1, art="flat", ringe=2)
        f.linie(pts, lw, "tusche", 2, geschlossen=True)
        f.poly([(sh - R * 0.09, my - R * 0.02), (sh + R * 0.09, my - R * 0.02), (sh + R * 0.09, my - R * 0.20),
                (sh, my - R * 0.27), (sh - R * 0.09, my - R * 0.20)], "#E46A7A", 3, art="flat", ringe=2)
        f.linie([(sh - R * 0.09, my - R * 0.02), (sh - R * 0.09, my - R * 0.20), (sh, my - R * 0.27),
                 (sh + R * 0.09, my - R * 0.20), (sh + R * 0.09, my - R * 0.02)], lw * 0.7, "tusche", 4)


def extra(f, art, R, p):
    m = _masse(R, p)
    if art == "schweiss":                       # Tropfen an der Schlaefe
        x, y = R * 0.72, R * 0.55
        f.poly([(x, y + R * 0.20), (x + R * 0.08, y - R * 0.02), (x + R * 0.05, y - R * 0.10), (x - R * 0.05, y - R * 0.10),
                (x - R * 0.08, y - R * 0.02)], "#8FD2FF", 5, art="flat", ringe=2)
        f.linie([(x, y + R * 0.20), (x + R * 0.08, y - R * 0.02), (x + R * 0.05, y - R * 0.10), (x - R * 0.05, y - R * 0.10),
                 (x - R * 0.08, y - R * 0.02)], m["lw"] * 0.6, "tusche", 6, geschlossen=True)
    elif art == "wangen":
        for s in (-1, 1):
            f.scheibe(s * R * 0.55, -R * 0.2, R * 0.16, R * 0.10, "#F2A39A", 0, n=14)
    elif art == "traenen":
        for s in (-1, 1):
            f.scheibe(s * R * 0.55, -R * 0.1, R * 0.05, R * 0.09, "#8FD2FF", 5, art="flat", n=10)


def zeichnen(fl, name, R, p, ausdruck=None):
    """Zeichnet Ausdruck 'name' (oder dict) auf Flaeche fl."""
    a = MIMIK[name] if isinstance(name, str) else name
    augen(fl, a["augen"], R, p, a.get("blick", (0.0, 0.0)))
    brauen(fl, a["brauen"], R, p)
    mund(fl, a["mund"], R, p)
    for e in a.get("extra", []):
        extra(fl, e, R, p)


def fest(fl, merkmale, R, p, haare_farbe="#2A2018"):
    """Dauerhafte Gesichtsmerkmale. merkmale: Liste aus Namen oder (Name, Optionen)."""
    m = _masse(R, p)
    lw = m["lw"]
    for it in merkmale:
        name, o = (it, {}) if isinstance(it, str) else it
        farbe = o.get("farbe", haare_farbe)
        if name == "schnurrbart":      # breit, hufeisenfoermig mit herunterhaengenden Spitzen (Eddie)
            y = m["my"] + R * o.get("hoch", 0.20)
            w = R * o.get("breite", 0.40)
            top = [(-w, y - R * 0.16), (-w * 0.62, y + R * 0.02), (-w * 0.25, y + R * 0.07), (0, y + R * 0.0),
                   (w * 0.25, y + R * 0.07), (w * 0.62, y + R * 0.02), (w, y - R * 0.16)]
            low = [(w * 0.80, y - R * 0.05), (w * 0.4, y - R * 0.06), (0, y - R * 0.09), (-w * 0.4, y - R * 0.06), (-w * 0.80, y - R * 0.05)]
            fl.poly(top + low, farbe, 4, ringe=3)
            fl.linie(top + low, lw * 0.45, "tusche", 5, geschlossen=True)
        elif name == "schnurrbart_duenn":   # Herausforderer: kleiner Bart-Strich mit Kinnbart
            y = m["my"] + R * 0.17
            fl.linie([(-R * 0.26, y - R * 0.04), (-R * 0.1, y + R * 0.04), (0, y + R * 0.0), (R * 0.1, y + R * 0.04), (R * 0.26, y - R * 0.04)],
                     lw * 1.0, farbe, 4, verjuengen=(0.35, 0.35))
        elif name == "stoppeln":
            import random
            rnd = random.Random(o.get("seed", 3))
            for _ in range(o.get("anzahl", 22)):
                u = rnd.uniform(-R * 0.6, R * 0.6)
                v = rnd.uniform(-R * 0.75, -R * 0.15)
                fl.scheibe(u, v, R * 0.016, R * 0.016, farbe, 2, n=6)
        elif name == "sommersprossen":
            import random
            rnd = random.Random(o.get("seed", 9))
            for _ in range(o.get("anzahl", 18)):
                s = rnd.choice((-1, 1))
                fl.scheibe(s * rnd.uniform(R * 0.30, R * 0.62), rnd.uniform(-R * 0.25, R * 0.12), R * 0.022, R * 0.022, "#B98A5A", 1, n=6)
        elif name == "narbe":
            x, y = o.get("pos", (R * 0.52, R * 0.12))
            fl.linie([(x - R * 0.08, y + R * 0.20), (x + R * 0.06, y - R * 0.18)], lw * 0.9, "#C27A6A", 4)
            for k in (-0.08, 0.0, 0.08):
                fl.linie([(x - R * 0.04 + k * R, y + k * R * 0.5 - R * 0.05 + 0.0), (x + R * 0.05 + k * R, y + k * R * 0.5 - R * 0.03)],
                         lw * 0.4, "tusche", 5)
        elif name == "pflaster":
            x, y = o.get("pos", (-R * 0.52, -R * 0.08))
            a = o.get("winkel", 25)
            fl.scheibe(x, y, R * 0.20, R * 0.075, "#F0C79A", 4, n=16, rot=a)
            fl.ring(x, y, R * 0.20, R * 0.075, lw * 0.5, "tusche", 5, n=16)
        elif name == "brille":
            for s in (-1, 1):
                fl.ring(s * m["ex"], m["ey"], m["er"] * 1.5, m["er"] * 1.5, lw * 0.8, "tusche", 6)
            fl.linie([(-m["ex"] + m["er"] * 1.5, m["ey"]), (m["ex"] - m["er"] * 1.5, m["ey"])], lw * 0.8, "tusche", 6)
        elif name == "stirnband":    # Telegrafist: gruenes Stirnband/Visier
            y = R * o.get("hoehe", 0.62)
            pts = [(-R * 0.98, y - R * 0.10), (0, y - R * 0.20), (R * 0.98, y - R * 0.10),
                   (R * 0.98, y + R * 0.20), (0, y + R * 0.10), (-R * 0.98, y + R * 0.20)]
            fl.poly(pts, o.get("farbe", "#2E9A4A"), 3, ringe=4)
            fl.linie(pts, lw * 0.6, "tusche", 4, geschlossen=True)
        elif name == "spitzbart":      # Koenig: spitzer Kinnbart
            y = m["my"] - R * 0.14
            pts = [(-R * 0.16, y), (R * 0.16, y), (R * 0.05, y - R * 0.34), (-R * 0.05, y - R * 0.34)]
            fl.poly(pts, farbe, 3, ringe=3)
            fl.linie(pts, lw * 0.5, "tusche", 4, geschlossen=True)
        elif name == "vollbart":       # weisser Vollbart (tuerkiser Koenig, Opa)
            pts = [(-R * 0.80, R * 0.02), (-R * 0.66, -R * 0.45), (-R * 0.30, -R * 0.82), (R * 0.30, -R * 0.82), (R * 0.66, -R * 0.45), (R * 0.80, R * 0.02)]
            fl.poly(pts, farbe, 0, ringe=4)
            fl.linie(pts, lw * 0.5, "tusche", 1, geschlossen=True)
        elif name == "kuss":
            pass
        elif name == "nase":
            fl.bogen(0, -R * 0.12, R * 0.07, R * 0.10, 190, 350, lw * 0.7, "tusche", 3)
        elif name == "falten":
            for s in (-1, 1):
                fl.linie([(s * R * 0.2, R * 0.58), (s * R * 0.45, R * 0.60)], lw * 0.45, "tusche", 3)
