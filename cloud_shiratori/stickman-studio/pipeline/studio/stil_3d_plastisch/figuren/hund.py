# -*- coding: utf-8 -*-
"""keiner01 - der Tierheim-Hund (pycairo-Sprite, Seitenansicht nach Bild-rechts; spiegel=True nach links).

Mittelgross (Schulterhoehe 0,50 m), Schlappohren, Zunge, rotes Halsband, Schwanz wedelt. Eigenes Skelett mit vier Beinen:
Wirbelsaeule (Koerper-Rahmen, kipp), Vorderbein Schulter -> Ellbogen (knickt nach hinten) -> Handwurzel -> Pfote,
Hinterbein Huefte -> Knie (nach vorn) -> Sprunggelenk (nach hinten) -> Pfote, Schwanz als Kette (3 Glieder), Kopf + Ohr.
Gang: Viertakt (Phasen LH 0, LV 0,25, RH 0,5, RV 0,75), Standphase 60 %, Pfoten stehen in der Standphase fest im Boden.

    from hund import zeichne_hund
    meta = zeichne_hund(dict(aktion="gehen", u=0.8, t=1.2), "out/h.png")

Flaeche wie die Figuren: 1620 x 1500 px, Fusspunkt (810, 1370), 575,6 px je Meter (gleicher Massstab -> passt neben die Figuren).
Aktionen: stehen | gehen (u = Weg in m) | sitzen | hochspringen (u 0..1, ziel=(dx, h) m fuer die Vorderpfoten) |
          streicheln_lassen (Kopf leicht gesenkt, Augen zu, wedelt schnell) | liegen
Weitere Schluessel: t (Zeit: Atmen, Hecheln, Wedeln, Blinzeln), spiegel, wedeln 0..1 (Std. 1), zunge (Std. True),
          kopf_neig (Grad), blick_hoch 0..1, licht (Name aus sprite.LICHT_FIGUR: dunkler/kuehler Ton bei 'nacht_innen').
Meta: fuss, px_je_m, kopf_oben, kopf_kasten, nase, halsband, ruecken, pfoten (4), vorderpfoten_mitte.
"""
import math
from pathlib import Path

import cairo

B, H = 1620, 1500
FUSS = (810.0, 1370.0)
PX_JE_M = 0.85 * 1185.0 / 1.75
TINTE = "#4b3340"
FELL = "#c98b4a"
FELL_D = "#9a6332"
BRUST = "#f1d4a8"
OHR = "#7a4a2a"
HALSBAND = "#d23b3b"
FELL_H = "#d99a58"                         # Licht-Seite des Fells
OHR_ART = "schlapp"                       # schlapp | steh | knick
FLECK = None                              # Farbe eines Augenflecks (oder None)
LW = 8.0                                 # Konturbreite px

# Skelett (Meter, Koerper-Rahmen: Ursprung = Rumpfende oben, x nach vorn, y nach oben)
HUEFT_L = (0.02, -0.06)
SCHULTER_L = (0.40, -0.06)
HALS_L = (0.44, 0.04)
SCHWANZ_L = (-0.05, 0.06)
VO, VU, VP = 0.17, 0.19, 0.045            # Vorderbein: Oberarm, Unterarm, Mittelhand
HO, HU, HP = 0.17, 0.18, 0.11             # Hinterbein: Oberschenkel, Unterschenkel, Mittelfuss
SCHRITT = 0.32
KS = 1.3                                  # Kopf-Massstab
KOPF_AB = 0.17                            # Hals -> Kopfmitte (m)


def _hex(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def _klemm(u, a=0.0, b=1.0):
    return max(a, min(b, u))


def _weich(u):
    u = _klemm(u)
    return u * u * (3 - 2 * u)


def _rot(p, w):
    c, s = math.cos(w), math.sin(w)
    return (p[0] * c - p[1] * s, p[0] * s + p[1] * c)


def _ik(a, t, l1, l2, knick_vorn):
    """Zwei-Knochen-IK in Metern. knick_vorn=True: Gelenk zeigt nach +x (Knie hinten), sonst nach -x (Ellbogen, Sprunggelenk)."""
    dx, dy = t[0] - a[0], t[1] - a[1]
    d = _klemm(math.hypot(dx, dy), 1e-4, l1 + l2 - 1e-4)
    base = math.atan2(dy, dx)
    c = _klemm((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)
    w = math.acos(c)
    j1 = (a[0] + math.cos(base + w) * l1, a[1] + math.sin(base + w) * l1)
    j2 = (a[0] + math.cos(base - w) * l1, a[1] + math.sin(base - w) * l1)
    j = max(j1, j2, key=lambda p: p[0]) if knick_vorn else min(j1, j2, key=lambda p: p[0])
    e = (a[0] + dx / max(math.hypot(dx, dy), 1e-6) * d, a[1] + dy / max(math.hypot(dx, dy), 1e-6) * d)
    return j, e


def _blinzelt(t):
    k = int(t // 3.4)
    x = math.sin(k * 12.9898 + 4.1) * 43758.5453
    tb = k * 3.4 + 0.4 + (x - math.floor(x)) * 2.4
    return tb <= t < tb + 0.14


# ------------------------------------------------------------------ Gang
def _pfote_gang(c):
    """Pfote relativ zur Ruhelage (x, Hub) fuer Zyklus c 0..1 (Stand 0..0,6 fest im Boden, Schwung 0,6..1)."""
    c %= 1.0
    if c < 0.6:
        return SCHRITT / 2 - SCHRITT * (c / 0.6), 0.0
    q = (c - 0.6) / 0.4
    return -SCHRITT / 2 + SCHRITT * _weich(q), 0.06 * math.sin(math.pi * q)


# ------------------------------------------------------------------ Posen
def _pose(z, t):
    """Liefert Koerper-Ursprung O (m), kipp (rad), Pfotenziele (m) je Bein, Kopfwinkel, Schwanzwinkel, Mimik."""
    akt = z.get("aktion", "stehen")
    atem = math.sin(t * 2.2 * (1.8 if z.get("hecheln", True) else 1.0))
    wed = float(z.get("wedeln", 1.0))
    p = {"O": (-0.20, 0.52 + 0.004 * atem), "kipp": 0.0, "kopf": math.radians(float(z.get("kopf_neig", 0.0))), "augen": "offen",
         "zunge": z.get("zunge", True), "maul": 0.5 + 0.2 * abs(math.sin(t * 7.0)),
         "schwanz": math.radians(55 + 22 * wed * math.sin(t * 11.0)), "ohr": 0.15 * math.sin(t * 3.0), "dreh_x": 0.0}
    ruhe = {"lv": (0.19, 0.0), "rv": (0.23, 0.0), "lh": (-0.20, 0.0), "rh": (-0.16, 0.0)}
    pf = dict(ruhe)
    if akt == "gehen":
        u = float(z.get("u", 0.0))
        cyc = u / (SCHRITT / 0.6)
        ph = {"lh": 0.0, "lv": 0.25, "rh": 0.5, "rv": 0.75}
        for k, v in ruhe.items():
            dx, hub = _pfote_gang(cyc + ph[k])
            pf[k] = (v[0] + dx, hub)
        p["O"] = (-0.20, 0.52 + 0.012 * math.sin(4 * math.pi * cyc))
        p["kopf"] += 0.06 * math.sin(4 * math.pi * cyc)
        p["ohr"] = 0.30 * math.sin(4 * math.pi * cyc)
    elif akt == "sitzen":
        p.update(O=(-0.12, 0.17 + 0.004 * atem), kipp=math.radians(38))
        pf = {"lv": (0.25, 0.0), "rv": (0.29, 0.0), "lh": (0.02, 0.0), "rh": (0.06, 0.0)}
        p["kopf"] -= math.radians(30)
        p["sitz"] = True
    elif akt == "liegen":
        p.update(O=(-0.28, 0.21 + 0.004 * atem), kipp=0.0)
        pf = {"lv": (0.50, 0.0), "rv": (0.54, 0.0), "lh": (0.02, 0.0), "rh": (0.06, 0.0)}
        p["liegen"] = True
        p["zunge"] = z.get("zunge", False)
        p["maul"] = 0.0 if not p["zunge"] else p["maul"]
    elif akt == "hochspringen":
        u = float(z.get("u", 1.0))
        zx, zy = z.get("ziel", (0.48, 0.88))
        hock = math.sin(math.pi * _klemm(u / 0.25)) * (u < 0.25)
        hoch = _weich((u - 0.15) / 0.30)
        bounce = 0.02 * math.sin(t * 9.0) * hoch
        k = math.radians(62) * hoch
        p["kipp"] = k
        p["O"] = (-0.20 + 0.08 * hoch, 0.52 - 0.10 * hock - 0.14 * hoch + bounce)
        sx, sy = _welt(p, SCHULTER_L)
        vz = (sx + (zx - sx) * hoch, 0.0 + (zy - 0.0) * hoch)
        pf["lv"] = (vz[0] - 0.02, vz[1] + 0.01 * math.sin(t * 9))
        pf["rv"] = (vz[0] + 0.02, vz[1] - 0.01 * math.sin(t * 9))
        if hoch > 0.01:
            pf["lv"] = (pf["lv"][0], max(pf["lv"][1], 0.06 * math.sin(math.pi * _klemm((u - 0.15) / 0.3))))
        pf["lh"] = (-0.12 + 0.06 * hoch, 0.0)
        pf["rh"] = (-0.08 + 0.06 * hoch, 0.0)
        p["kopf"] -= k * 0.75
        p["schwanz"] = math.radians(25 + 30 * wed * math.sin(t * 14.0))
        p["sprung"] = True
    elif akt == "streicheln_lassen":
        p["kopf"] -= math.radians(8)
        p["augen"] = "gluecklich"
        p["schwanz"] = math.radians(55 + 30 * wed * math.sin(t * 16.0))
        p["zunge"] = True
    elif akt == "rennen":                                   # arm01: Galopp (Paare: Hinterbeine, dann Vorderbeine), Flugphase
        u = float(z.get("u", 0.0))
        cyc = u / 0.95
        ph = {"lh": 0.0, "rh": 0.08, "lv": 0.45, "rv": 0.53}
        for k, v in ruhe.items():
            c = (cyc + ph[k]) % 1.0
            if c < 0.4:
                dx, hub = 0.17 - 0.34 * (c / 0.4), 0.0
            else:
                q = (c - 0.4) / 0.6
                dx, hub = -0.17 + 0.34 * _weich(q), 0.10 * math.sin(math.pi * q)
            pf[k] = (v[0] + dx, hub)
        w2 = 2 * math.pi * cyc
        p["O"] = (-0.20, 0.50 + 0.05 * max(0.0, math.sin(w2 + 1.2)))
        p["kipp"] = math.radians(7) * math.sin(w2 + 0.4)
        p["kopf"] += 0.12 * math.sin(w2) - math.radians(8)
        p["ohr"] = 0.6 * math.sin(w2 + 1.5)
        p["schwanz"] = math.radians(35 + 15 * math.sin(w2))
        p["maul"] = 0.8
        p["sprung"] = True
    elif akt == "spielen":                                  # arm01: Spielaufforderung (Vorderkoerper runter) + Hopser
        ph = (t % 1.3) / 1.3
        bow = _weich(ph / 0.35) * (1 - _weich((ph - 0.55) / 0.2))
        hops = math.sin(math.pi * _klemm((ph - 0.7) / 0.25))
        p["kipp"] = math.radians(-20) * bow + math.radians(12) * hops
        p["O"] = (-0.20, 0.52 - 0.03 * bow + 0.13 * hops)
        pf = {"lv": (0.34 + 0.08 * bow, 0.08 * hops), "rv": (0.38 + 0.08 * bow, 0.06 * hops), "lh": (-0.20, 0.03 * hops), "rh": (-0.16, 0.02 * hops)}
        p["kopf"] += math.radians(25) * bow
        p["schwanz"] = math.radians(70 + 30 * math.sin(t * 18.0))
        p["maul"] = 0.9
        p["sprung"] = bow > 0.2
    elif akt == "gelangweilt":                              # arm01: liegt, Kinn auf den Pfoten, Augen halb zu, Schwanz still
        p.update(O=(-0.28, 0.21 + 0.003 * atem), kipp=0.0)
        pf = {"lv": (0.50, 0.0), "rv": (0.54, 0.0), "lh": (0.02, 0.0), "rh": (0.06, 0.0)}
        p["liegen"] = True
        p["zunge"] = False; p["maul"] = 0.0
        p["kopf"] -= math.radians(28)
        p["augen"] = "gelangweilt" if (t % 5.0) < 4.2 else "zu"
        p["schwanz"] = math.radians(15 + 3 * math.sin(t * 0.8))
        p["ohr"] = 0.0
    if float(z.get("blick_hoch", 0.0)) > 0:
        p["kopf"] += math.radians(25) * float(z["blick_hoch"])
    if p["augen"] in ("offen", "gelangweilt") and _blinzelt(t):
        p["augen"] = "zu"
    p["pfoten"] = pf
    return p


def _welt(p, lokal):
    r = _rot(lokal, p["kipp"])
    return (p["O"][0] + r[0], p["O"][1] + r[1])


# ------------------------------------------------------------------ Zeichnen
class _Z:
    def __init__(self, cr):
        self.cr = cr

    def P(self, m):
        return (FUSS[0] + m[0] * PX_JE_M, FUSS[1] - m[1] * PX_JE_M)

    def strich(self, pts, w, farbe, cap=cairo.LINE_CAP_ROUND):
        cr = self.cr
        cr.move_to(*self.P(pts[0]))
        for q in pts[1:]:
            cr.line_to(*self.P(q))
        cr.set_source_rgb(*_hex(farbe)); cr.set_line_width(w); cr.set_line_cap(cap); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()


def _bein(Z, pts, farbe, pfote_w):
    """Bein als Doppelstrich (Kontur + Fell), mit Pfote (Oval) am Ende."""
    Z.strich(pts, 0.056 * PX_JE_M + 2 * LW * 0.6, TINTE)
    Z.strich(pts, 0.056 * PX_JE_M - 2, farbe)
    cr = Z.cr
    x, y = Z.P(pts[-1])
    cr.save(); cr.translate(x + 0.018 * PX_JE_M, y - 0.017 * PX_JE_M); cr.scale(0.040 * PX_JE_M, 0.020 * PX_JE_M)
    cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
    cr.set_source_rgb(*_hex(farbe)); cr.fill_preserve(); cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(LW * 0.8); cr.stroke()
    for k in (-1, 0, 1):        # Zehenstriche
        cr.move_to(x + (0.030 + 0.012 * k) * PX_JE_M, y - 0.030 * PX_JE_M); cr.line_to(x + (0.032 + 0.012 * k) * PX_JE_M, y - 0.012 * PX_JE_M)
        cr.set_line_width(3); cr.stroke()


def _vorderbein(p, seite_pf):
    s = _welt(p, SCHULTER_L)
    paw = seite_pf
    hw = (paw[0] - 0.012, paw[1] + VP) if not p.get("sprung") else (paw[0] - 0.03, paw[1] + VP * 0.6)
    e, w = _ik(s, hw, VO, VU, knick_vorn=False)
    return [s, e, w, paw]


def _hinterbein(p, seite_pf):
    h = _welt(p, HUEFT_L)
    paw = seite_pf
    if p.get("sitz"):
        sg = (paw[0] - 0.13, 0.035)
    elif p.get("liegen"):
        sg = (paw[0] - 0.12, 0.035)
    else:
        sg = (paw[0] - 0.035, paw[1] + HP)
    k, sg2 = _ik(h, sg, HO, HU, knick_vorn=True)
    return [h, k, sg2, paw]


def _koerper_pfad(Z, p):
    loc = [(-0.07, 0.04), (0.06, 0.10), (0.30, 0.09), (0.44, 0.08), (0.53, 0.00), (0.52, -0.14), (0.42, -0.20),
           (0.24, -0.17), (0.08, -0.15), (-0.04, -0.13), (-0.10, -0.04)]
    pts = [Z.P(_welt(p, q)) for q in loc]
    cr = Z.cr
    n = len(pts)
    cr.move_to((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2)
    for i in range(1, n + 1):
        a, b = pts[i % n], pts[(i + 1) % n]
        cr.curve_to(a[0], a[1], a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    cr.close_path()


def _kopf(Z, p, t):
    cr = Z.cr
    hx, hy = _welt(p, HALS_L)
    w = p["kipp"] * 0.45 + p["kopf"]
    km = (hx + math.cos(w + 1.05) * KOPF_AB, hy + math.sin(w + 1.05) * KOPF_AB)
    m = PX_JE_M
    X, Y = Z.P(km)
    cr.save(); cr.translate(X, Y); cr.rotate(-w); cr.scale(m * KS, -m * KS)      # Kopf-Rahmen in Metern, y oben
    lw = LW / (m * KS)

    def ell(x, y, rx, ry):
        cr.save(); cr.translate(x, y); cr.scale(rx, ry); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()

    def fuell(f, rand=True):
        cr.set_source_rgb(*_hex(f)); cr.fill_preserve() if rand else cr.fill()
        if rand:
            cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(lw); cr.stroke()
    # Ohr hinten (andere Seite) als Schatten-Andeutung
    ell(-0.035, 0.035, 0.03, 0.05); fuell(OHR)
    # Schaedel + Schnauze
    ell(0.0, 0.0, 0.092, 0.082); fuell(FELL)
    cr.move_to(0.03, 0.035); cr.curve_to(0.10, 0.03, 0.14, 0.02, 0.145, -0.01)
    cr.curve_to(0.15, -0.045, 0.12, -0.06, 0.07, -0.06); cr.curve_to(0.04, -0.06, 0.03, -0.04, 0.02, -0.02); cr.close_path()
    fuell(BRUST)
    # Nase
    ell(0.142, -0.008, 0.018, 0.014); cr.set_source_rgb(*_hex("#2a1e24")); cr.fill()
    ell(0.138, -0.002, 0.005, 0.003); cr.set_source_rgba(1, 1, 1, 0.8); cr.fill()
    # Maul + Zunge
    auf = p["maul"] if p["zunge"] else 0.0
    cr.move_to(0.13, -0.035); cr.curve_to(0.11, -0.05 - 0.02 * auf, 0.08, -0.055 - 0.02 * auf, 0.055, -0.04)
    cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(lw * 0.8); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
    if p["zunge"]:
        lz = 0.045 + 0.02 * auf
        sw = 0.006 * math.sin(t * 7.0)
        cr.move_to(0.075, -0.048); cr.curve_to(0.07 + sw, -0.048 - lz, 0.11 + sw, -0.048 - lz, 0.105, -0.05)
        cr.close_path(); fuell("#e77a8c")
        cr.move_to(0.09 + sw * 0.5, -0.055); cr.line_to(0.09 + sw, -0.04 - lz * 0.9)
        cr.set_source_rgb(*_hex("#b84c60")); cr.set_line_width(lw * 0.4); cr.stroke()
    # Auge
    if FLECK:
        ell(0.045, 0.028, 0.034, 0.032); cr.set_source_rgb(*_hex(FLECK)); cr.fill()
    if p["augen"] == "gelangweilt":                         # arm01: halb zu, Lid gerade
        ell(0.045, 0.022, 0.016, 0.014); cr.set_source_rgb(*_hex("#2a1e24")); cr.fill()
        cr.rectangle(0.025, 0.026, 0.045, 0.03); cr.set_source_rgb(*_hex(FELL if not FLECK else FLECK)); cr.fill()
        cr.move_to(0.027, 0.026); cr.line_to(0.064, 0.026); cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(lw * 0.8); cr.stroke()
    elif p["augen"] == "offen":
        ell(0.045, 0.025, 0.016, 0.019); cr.set_source_rgb(*_hex("#2a1e24")); cr.fill()
        ell(0.049, 0.031, 0.005, 0.005); cr.set_source_rgb(1, 1, 1); cr.fill()
        cr.move_to(0.025, 0.05); cr.curve_to(0.04, 0.058, 0.055, 0.058, 0.065, 0.05)
        cr.set_source_rgb(*_hex(FELL_D)); cr.set_line_width(lw * 0.7); cr.stroke()
    else:
        cr.move_to(0.03, 0.028)
        if p["augen"] == "gluecklich":
            cr.curve_to(0.038, 0.04, 0.052, 0.04, 0.06, 0.028)
        else:
            cr.curve_to(0.038, 0.02, 0.052, 0.02, 0.06, 0.028)
        cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(lw * 0.8); cr.stroke()
    # Schlappohr (vordere Seite), haengt und schwingt
    if OHR_ART == "steh":                                   # arm01: Stehohr (spitz, wackelt leicht)
        cr.save(); cr.translate(-0.02, 0.06); cr.rotate(0.25 + p["ohr"] * 0.3)
        cr.move_to(-0.035, 0); cr.line_to(-0.02, 0.105); cr.line_to(0.035, 0.0); cr.close_path(); fuell(OHR)
        cr.move_to(-0.018, 0.01); cr.line_to(-0.014, 0.07); cr.line_to(0.015, 0.01); cr.close_path(); fuell(BRUST, rand=False)
        cr.restore()
    elif OHR_ART == "knick":                                # Kippohr: steht, Spitze knickt nach vorn
        cr.save(); cr.translate(-0.02, 0.06); cr.rotate(0.15 + p["ohr"] * 0.4)
        cr.move_to(-0.035, 0); cr.line_to(-0.02, 0.075); cr.line_to(0.045, 0.04); cr.line_to(0.03, 0.0); cr.close_path(); fuell(OHR)
        cr.restore()
    else:
        oa = -0.25 + p["ohr"] - (p["kopf"] + p["kipp"] * 0.45) * 0.7
        cr.save(); cr.translate(-0.015, 0.06); cr.rotate(oa)
        cr.move_to(0, 0); cr.curve_to(-0.055, 0.0, -0.065, -0.09, -0.035, -0.125); cr.curve_to(-0.01, -0.14, 0.03, -0.12, 0.03, -0.08)
        cr.curve_to(0.03, -0.04, 0.03, -0.01, 0, 0); cr.close_path(); fuell(OHR)
        cr.restore()
    cr.restore()
    oben = Z.P((km[0], km[1] + 0.09 * KS))
    nase = Z.P((km[0] + math.cos(w) * 0.14 * KS, km[1] + math.sin(w) * 0.14 * KS))
    return km, oben, nase


def _schwanz(Z, p):
    b = _welt(p, SCHWANZ_L)
    w = math.pi - p["schwanz"] + p["kipp"]
    pts = [b]
    for k in range(3):
        w += 0.25 * (1 if k else 0) * (-1)
        pts.append((pts[-1][0] + math.cos(w) * 0.085, pts[-1][1] + math.sin(w) * 0.085))
    Z.strich(pts, 0.036 * PX_JE_M + 2 * LW * 0.6, TINTE)
    Z.strich(pts, 0.036 * PX_JE_M - 2, FELL)
    Z.strich(pts[-2:], 0.030 * PX_JE_M - 2, BRUST)


def _zeichne_hund_roh(zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    t = float(z.get("t", 0.0))
    sp = bool(z.get("spiegel", False))
    p = _pose(z, t)
    sf = surface or cairo.ImageSurface(cairo.FORMAT_ARGB32, B, H)
    cr = cairo.Context(sf)
    if sp:
        cr.translate(2 * FUSS[0], 0); cr.scale(-1, 1)
    Z = _Z(cr)
    pf = p["pfoten"]
    # Bodenschatten
    cr.save(); cr.translate(FUSS[0] + 0.02 * PX_JE_M, FUSS[1] - 2); cr.scale(0.45 * PX_JE_M, 0.04 * PX_JE_M); cr.arc(0, 0, 1, 0, 7)
    cr.restore(); cr.set_source_rgba(0.2, 0.12, 0.18, 0.22); cr.fill()
    # hintere (ferne) Beine dunkler
    _bein(Z, _hinterbein(p, pf["rh"]), FELL_D, 1)
    _bein(Z, _vorderbein(p, pf["rv"]), FELL_D, 1)
    _schwanz(Z, p)
    _koerper_pfad(Z, p)
    x0, y0 = Z.P(_welt(p, (0.2, 0.1))); x1, y1 = Z.P(_welt(p, (0.2, -0.17)))
    g = cairo.LinearGradient(x0, y0, x1, y1)
    g.add_color_stop_rgb(0, *_hex(FELL_H)); g.add_color_stop_rgb(0.6, *_hex(FELL)); g.add_color_stop_rgb(1, *_hex(FELL_D))
    cr.set_source(g); cr.fill_preserve(); cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(LW); cr.stroke()
    # Brustlatz
    a, b_, c = Z.P(_welt(p, (0.50, -0.01))), Z.P(_welt(p, (0.43, -0.16))), Z.P(_welt(p, (0.40, -0.02)))
    cr.move_to(*a); cr.curve_to(a[0], a[1] + 40, b_[0] + 10, b_[1], *b_); cr.curve_to(b_[0] - 20, b_[1] - 30, c[0], c[1] + 20, *c); cr.close_path()
    cr.set_source_rgb(*_hex(BRUST)); cr.fill()
    # nahe Beine
    hb = _hinterbein(p, pf["lh"])
    _bein(Z, hb, FELL, 1)
    vb = _vorderbein(p, pf["lv"])
    _bein(Z, vb, FELL, 1)
    # Oberschenkel-Andeutung (Muskel) ueber dem nahen Hinterbein
    hx, hy = Z.P(hb[0]); kx, ky = Z.P(hb[1])
    cr.save(); cr.translate((hx + kx) / 2, (hy + ky) / 2); cr.rotate(math.atan2(ky - hy, kx - hx))
    cr.scale(0.11 * PX_JE_M, 0.065 * PX_JE_M); cr.arc(0, 0, 1, 0, 7); cr.restore()
    cr.set_source_rgb(*_hex(FELL)); cr.fill_preserve(); cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(LW * 0.8); cr.stroke()
    # Hals + Kopf
    hals = _welt(p, HALS_L)
    w = p["kipp"] * 0.45 + p["kopf"]
    km = (hals[0] + math.cos(w + 1.05) * KOPF_AB, hals[1] + math.sin(w + 1.05) * KOPF_AB)
    Z.strich([_welt(p, (0.40, -0.02)), hals, (km[0] - 0.02, km[1] - 0.02)], 0.15 * PX_JE_M + 2 * LW, TINTE)
    Z.strich([_welt(p, (0.40, -0.02)), hals, (km[0] - 0.02, km[1] - 0.02)], 0.15 * PX_JE_M, FELL)
    # Halsband
    hb1 = ((hals[0] + km[0]) / 2 - 0.005, (hals[1] + km[1]) / 2 - 0.02)
    dirx, diry = km[0] - hals[0], km[1] - hals[1]
    ll = math.hypot(dirx, diry) or 1
    nx, ny = -diry / ll, dirx / ll
    a1 = (hb1[0] + nx * 0.085, hb1[1] + ny * 0.085); a2 = (hb1[0] - nx * 0.085, hb1[1] - ny * 0.085)
    Z.strich([a1, a2], 0.032 * PX_JE_M + 2 * LW * 0.6, TINTE, cairo.LINE_CAP_BUTT)
    Z.strich([a1, a2], 0.032 * PX_JE_M - 2, HALSBAND, cairo.LINE_CAP_BUTT)
    mk = Z.P((a2[0] + (a1[0] - a2[0]) * 0.25, a2[1] + (a1[1] - a2[1]) * 0.25 - 0.01))
    cr.arc(mk[0], mk[1] + 12, 9, 0, 7); cr.set_source_rgb(*_hex("#f2c94c")); cr.fill_preserve(); cr.set_source_rgb(*_hex(TINTE))
    cr.set_line_width(3); cr.stroke()
    km2, oben, nase = _kopf(Z, p, t)
    if PUDEL:
        _pudel_locken(Z, p, t, km2)
    sf.flush()
    if ziel_png:
        Path(ziel_png).parent.mkdir(parents=True, exist_ok=True)
        sf.write_to_png(str(ziel_png))

    def S(pt):
        x, y = pt
        return [round(2 * FUSS[0] - x if sp else x, 1), round(y, 1)]
    kx, ky = Z.P(km2)
    r = 0.11 * KS * PX_JE_M
    kk = [kx - r, ky - r, kx + r * 1.4, ky + r]
    if sp:
        kk = [2 * FUSS[0] - kk[2], kk[1], 2 * FUSS[0] - kk[0], kk[3]]
    meta = {"figur": "hund", "aktion": z.get("aktion", "stehen"), "t": round(t, 3), "datei": str(ziel_png) if ziel_png else None,
            "groesse": [B, H], "fuss": list(FUSS), "px_je_m": round(PX_JE_M, 2), "spiegel": sp,
            "kopf_oben": S(oben), "kopf_kasten": [round(v, 1) for v in kk], "nase": S(nase), "halsband": S(Z.P(hb1)),
            "ruecken": S(Z.P(_welt(p, (0.2, 0.10)))),
            "pfoten": {k: S(Z.P(v)) for k, v in pf.items()},
            "vorderpfoten_mitte": S(Z.P(((pf["lv"][0] + pf["rv"][0]) / 2, (pf["lv"][1] + pf["rv"][1]) / 2)))}
    return meta


# ================================================================== arm01 (12.12.): 4 Hofhunde + Pudel
# Jede Rasse setzt Farben/Ohren und eine Groesse g (1 = Schulterhoehe 0,50 m). Gezeichnet wird um den Fusspunkt skaliert,
# alle Meta-Punkte sind danach umgerechnet. Aufruf: zeichne_hund(dict(rasse="hund2", aktion="rennen", u=1.3, t=0.4), "x.png")
PUDEL = False
RASSEN = {
    # Hofhund 1 "Bello": grosser goldbrauner Mischling, Schlappohren (Original keiner01)
    "hund1": dict(g=1.10, FELL="#c98b4a", FELL_D="#9a6332", FELL_H="#d99a58", BRUST="#f1d4a8", OHR="#7a4a2a", HALSBAND="#d23b3b",
                  OHR_ART="schlapp", FLECK=None),
    # Hofhund 2 "Wolf": schwarz-brauner Schaeferhund-Typ, Stehohren, am groessten
    "hund2": dict(g=1.18, FELL="#3a3036", FELL_D="#231c22", FELL_H="#5a4a50", BRUST="#c9874a", OHR="#2a2228", HALSBAND="#2f6fd1",
                  OHR_ART="steh", FLECK=None),
    # Hofhund 3 "Flecki": weiss mit schwarzem Augenfleck, mittel, Kippohren
    "hund3": dict(g=0.85, FELL="#f3eee6", FELL_D="#cfc6b8", FELL_H="#ffffff", BRUST="#ffffff", OHR="#2a2228", HALSBAND="#3fa34d",
                  OHR_ART="knick", FLECK="#2a2228"),
    # Hofhund 4 "Krümel": kleiner rotbrauner Terrier, Stehohren
    "hund4": dict(g=0.62, FELL="#b4552e", FELL_D="#84391c", FELL_H="#cf6d40", BRUST="#f0c89a", OHR="#84391c", HALSBAND="#f2c94c",
                  OHR_ART="knick", FLECK=None),
    # Pudel "Princess": klein, schneeweiss, Lockenbommel, rosa Schleife und Halsband
    "pudel": dict(g=0.66, FELL="#fbf8f4", FELL_D="#ddd6d8", FELL_H="#ffffff", BRUST="#ffffff", OHR="#f2ecee", HALSBAND="#f08ab4",
                  OHR_ART="schlapp", FLECK=None, PUDEL=True),
}
_STD = {k: globals()[k] for k in ("FELL", "FELL_D", "FELL_H", "BRUST", "OHR", "HALSBAND", "OHR_ART", "FLECK", "PUDEL")}


def _bommel(cr, x, y, r, farbe="#fbf8f4", n=7):
    """Lockenbommel: Kreis aus kleinen Locken mit Kontur."""
    for i in range(n):
        w = 2 * math.pi * i / n
        cr.arc(x + math.cos(w) * r * 0.55, y + math.sin(w) * r * 0.55, r * 0.5, 0, 2 * math.pi); cr.new_sub_path()
    cr.arc(x, y, r * 0.6, 0, 2 * math.pi)
    cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(LW * 0.7); cr.stroke_preserve()
    cr.set_source_rgb(*_hex(farbe)); cr.fill()
    cr.arc(x - r * 0.25, y - r * 0.25, r * 0.18, 0, 2 * math.pi); cr.set_source_rgba(1, 1, 1, 0.9); cr.fill()


def _pudel_locken(Z, p, t, km):
    """Pudel-Frisur: Lockenbommel am Kopf (mit rosa Schleife), Ohr-Locke, Brust-Mantel, Schwanzbommel, Fussbommel."""
    cr = Z.cr
    m = PX_JE_M
    w = p["kipp"] * 0.45 + p["kopf"]
    kx, ky = Z.P(km)
    # Brust-/Schultermantel
    for q in ((0.34, 0.02), (0.44, -0.04), (0.42, -0.14), (0.30, 0.06)):
        x, y = Z.P(_welt(p, q)); _bommel(cr, x, y, 0.075 * m)
    # Schwanzbommel
    b = _welt(p, SCHWANZ_L)
    ws = math.pi - p["schwanz"] + p["kipp"]
    sx, sy = Z.P((b[0] + math.cos(ws) * 0.22, b[1] + math.sin(ws) * 0.22))
    _bommel(cr, sx, sy, 0.07 * m)
    # Fussbommel (nur nahe Beine sichtbar genug)
    for k in ("lh", "lv"):
        fx, fy = Z.P(p["pfoten"][k]); _bommel(cr, fx + 0.015 * m, fy - 0.07 * m, 0.045 * m, n=6)
    # Ohr-Locke (haengt seitlich am Kopf)
    ox, oy = kx - math.cos(w) * 0.03 * m * KS, ky + 0.06 * m * KS
    _bommel(cr, ox, oy, 0.06 * m * KS, farbe="#f4eef0")
    # Kopf-Dutt + Schleife
    tx, ty = kx - math.sin(w) * 0.0 - 0.01 * m, ky - 0.10 * m * KS
    _bommel(cr, tx, ty, 0.075 * m * KS)
    bx, by = tx + 0.03 * m, ty - 0.06 * m * KS
    for sg in (-1, 1):
        cr.move_to(bx, by); cr.line_to(bx + sg * 0.055 * m, by - 0.03 * m); cr.line_to(bx + sg * 0.055 * m, by + 0.03 * m); cr.close_path()
        cr.set_source_rgb(*_hex("#f08ab4")); cr.fill_preserve(); cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(LW * 0.6); cr.stroke()
    cr.arc(bx, by, 0.015 * m, 0, 2 * math.pi); cr.set_source_rgb(*_hex("#e0609a")); cr.fill_preserve()
    cr.set_source_rgb(*_hex(TINTE)); cr.set_line_width(LW * 0.6); cr.stroke()


def zeichne_hund(zustand, ziel_png=None, surface=None):
    """Wie oben, plus rasse = hund1..hund4 | pudel (Farben, Ohren, Groesse; Std. 'hund1'), groesse (ueberschreibt g),
    aktionen zusaetzlich rennen (u = Weg m, Galopp), spielen (Spielaufforderung + Hopser), gelangweilt (liegt, Augen halb zu).
    samtkissen=True (Pudel): liegt auf einem roten Samtkissen (wird mitgezeichnet, Hund liegt 0,10 m hoeher)."""
    z = dict(zustand)
    rasse = z.get("rasse", "hund1")
    r = RASSEN[rasse]
    g = float(z.get("groesse", r["g"]))
    alt = {k: globals()[k] for k in _STD}
    globals().update(_STD)
    globals().update({k: v for k, v in r.items() if k != "g"})
    sp = bool(z.get("spiegel", False))
    hub = 0.0
    try:
        sf = surface or cairo.ImageSurface(cairo.FORMAT_ARGB32, B, H)
        cr = cairo.Context(sf)
        if z.get("samtkissen"):
            import requisiten as R
            R.samtkissen(cr, FUSS, PX_JE_M, z.get("licht", "villa"), breite_m=0.75)
            hub = 0.10
        tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, B, H)
        meta = _zeichne_hund_roh(z, None, tmp)
        fx, fy = FUSS
        cr.save(); cr.translate(fx, fy - hub * PX_JE_M); cr.scale(g, g); cr.translate(-fx, -fy)
        cr.set_source_surface(tmp, 0, 0); cr.paint(); cr.restore()
        sf.flush()
        if ziel_png:
            Path(ziel_png).parent.mkdir(parents=True, exist_ok=True)
            sf.write_to_png(str(ziel_png))
    finally:
        globals().update(alt)

    def T(pt):
        return [round(fx + (pt[0] - fx) * g, 1), round(fy - hub * PX_JE_M + (pt[1] - fy) * g, 1)]
    for k in ("kopf_oben", "nase", "halsband", "ruecken", "vorderpfoten_mitte"):
        meta[k] = T(meta[k])
    meta["pfoten"] = {k: T(v) for k, v in meta["pfoten"].items()}
    kk = meta["kopf_kasten"]
    a, b_ = T(kk[:2]), T(kk[2:])
    meta["kopf_kasten"] = a + b_
    meta.update(figur=rasse, rasse=rasse, massstab=g, datei=str(ziel_png) if ziel_png else None, schulter_m=round(0.50 * g, 3))
    return meta
