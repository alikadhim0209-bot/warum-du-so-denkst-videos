"""Figur-Rig im abgenommenen Stil (Kopf = Ebenen aus kopf_bauen.py, Strich/Rumpf/Arme/Beine wie _zeichnen/neue_wie_eddie.py).
Figurenraum F: 800x1420 wie die abgenommenen Figuren; Ursprung der Pose = Bodenpunkt zwischen den Fuessen (F 389,1430).
Alle Posen-Laengen in F-Einheiten (Kopfbreite ~390), dy negativ = nach oben. Siehe README.md."""
import math
from pathlib import Path
import cairo
import numpy as np

D = Path(__file__).parent
TINTE = (0x4b / 255, 0x33 / 255, 0x40 / 255)
BEIN = (0x2f / 255, 0x2a / 255, 0x55 / 255)
AUGE = (0x1d / 255, 0x1b / 255, 0x33 / 255)
OX, OY = 389.0, 1430.0          # Bodenpunkt
PZ = (389.0, 960.0)             # Becken
NACKEN = (385.0, 612.0)
SCH_L, SCH_R = (292.0, 668.0), (500.0, 662.0)
HUE_L, HUE_R = (340.0, 960.0), (437.0, 960.0)
ARM_O, ARM_U = 152.0, 150.0
BEINLAENGE = 470.0
KOPF_M = (381.0, 437.0)

SEG = [((188, 372), (186, 292), (280, 246), (380, 246)), ((380, 246), (486, 246), (572, 296), (574, 372)),
       ((574, 372), (582, 420), (584, 470), (574, 500)), ((574, 500), (556, 548), (524, 574), (481, 598)),
       ((481, 598), (446, 622), (410, 630), (372, 628)), ((372, 628), (314, 624), (262, 586), (232, 534)),
       ((232, 534), (208, 497), (188, 448), (188, 372))]
RUMPF = "M 316 600 C 272 628, 248 730, 246 860 C 246 946, 270 976, 322 980 L 470 980 C 526 974, 546 900, 540 800 C 534 690, 512 626, 476 596 Z"


def _hex(h, a=None):
    h = h.lstrip("#")
    c = tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return c if a is None else c + (a,)


def farbe(cr, f, a=1.0):
    if isinstance(f, str):
        f = _hex(f)
    cr.set_source_rgba(f[0], f[1], f[2], a if len(f) < 4 else f[3] * a)


def pfad(cr, d):
    """SVG-Pfad (M L C Q Z, absolute Koordinaten) auf den Context legen."""
    t = d.replace(",", " ").split()
    i = 0; cmd = None; x = y = 0.0
    while i < len(t):
        if t[i].isalpha():
            cmd = t[i]; i += 1
            if cmd == "Z":
                cr.close_path()
            continue
        if cmd == "M":
            x, y = float(t[i]), float(t[i + 1]); cr.move_to(x, y); i += 2; cmd = "L"
        elif cmd == "L":
            x, y = float(t[i]), float(t[i + 1]); cr.line_to(x, y); i += 2
        elif cmd == "C":
            v = [float(q) for q in t[i:i + 6]]; cr.curve_to(*v); x, y = v[4], v[5]; i += 6
        elif cmd == "Q":
            x1, y1, x2, y2 = [float(q) for q in t[i:i + 4]]
            cr.curve_to(x + 2 / 3 * (x1 - x), y + 2 / 3 * (y1 - y), x2 + 2 / 3 * (x1 - x2), y2 + 2 / 3 * (y1 - y2), x2, y2)
            x, y = x2, y2; i += 4


def strich(cr, d, w=6, f=TINTE, a=1.0):
    pfad(cr, d); farbe(cr, f, a); cr.set_line_width(w)
    cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()


def flaeche(cr, d, f, w=15, rand=TINTE):
    pfad(cr, d); farbe(cr, f)
    if w:
        cr.fill_preserve(); farbe(cr, rand); cr.set_line_width(w)
        cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    else:
        cr.fill()


def glanz(cr, d, w=11, a=0.8):
    from . import glanz_plus as _GP                      # GLANZ-SCHALTER (Probe 14.12.)
    _p = _GP.P()
    if _p:
        w, a = w * _p.strich_w, min(1.0, a * _p.strich_a)
    strich(cr, d, w, (1, 1, 1), a)


def _kopfstrich():
    from scipy.interpolate import PchipInterpolator
    pts = []
    for p0, p1, p2, p3 in SEG:
        for t in np.linspace(0, 1, 60, endpoint=False):
            pts.append((1 - t) ** 3 * np.array(p0) + 3 * (1 - t) ** 2 * t * np.array(p1) + 3 * (1 - t) * t ** 2 * np.array(p2) + t ** 3 * np.array(p3))
    P = np.array(pts, float); n = len(P)
    laenge = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([P, P[:1]]), axis=0), axis=1))])
    breite = [15, 14, 13, 15, 23, 33, 31, 17]
    xs = [laenge[60 * i] for i in range(len(SEG))] + [laenge[-1]]
    w = PchipInterpolator(xs, breite)(laenge[:n])
    tang = np.roll(P, -1, axis=0) - np.roll(P, 1, axis=0)
    tang /= np.linalg.norm(tang, axis=1)[:, None]
    na = np.stack([tang[:, 1], -tang[:, 0]], axis=1)
    if np.dot(na[0], P[0] - P.mean(axis=0)) < 0:
        na = -na
    return P, P + na * (w * 0.42)[:, None], P - na * (w * 0.58)[:, None]


KOPF_P, KOPF_AUSSEN, KOPF_INNEN = _kopfstrich()
_BILD = {}


def _kopfbild(name):
    if name not in _BILD:
        from . import kopf_code
        _BILD[name] = kopf_code.kopf(name)
    return _BILD[name]


def _poly(cr, P):
    cr.move_to(*P[0])
    for p in P[1:]:
        cr.line_to(*p)
    cr.close_path()


def kopfpfad(cr):
    _poly(cr, KOPF_P)


# ------------------------------------------------------------------ Mimik
MUND = {
    "gerade": lambda cr: strich(cr, "M 350 524 C 372 518, 402 518, 424 526", 11),
    "laecheln": lambda cr: strich(cr, "M 346 514 C 366 540, 408 540, 428 512", 11),
    "schief": lambda cr: strich(cr, "M 350 530 C 376 534, 406 524, 428 506", 11),
    "traurig": lambda cr: strich(cr, "M 348 532 C 368 514, 408 514, 428 532", 11),
    "klein": lambda cr: strich(cr, "M 372 526 C 380 522, 396 522, 404 526", 11),
    "o": lambda cr: flaeche(cr, "M 370 520 C 370 502, 406 502, 406 520 C 406 544, 370 544, 370 520 Z", "#4a2634", 8),
}


def _mund_offen(cr):
    flaeche(cr, "M 352 510 C 372 504, 408 504, 426 510 C 420 552, 360 552, 352 510 Z", "#4a2634", 8)
    flaeche(cr, "M 368 536 C 382 524, 400 526, 410 536 C 398 546, 378 546, 368 536 Z", "#d8707c", 0)


def _mund_zaehne(cr):
    flaeche(cr, "M 342 506 C 342 494, 436 494, 436 506 L 436 532 C 436 546, 342 546, 342 532 Z", "#fbf8f2", 8)
    strich(cr, "M 344 520 L 434 520 M 366 500 L 366 541 M 389 499 L 389 542 M 412 500 L 412 541", 5)


MUND["offen"] = _mund_offen
MUND["zaehne"] = _mund_zaehne
# Mimik -> (Kopfbild, Augen, Brauen, Mund)
MIMIK = {
    "neutral": ("neutral", None, None, "gerade"),
    "laecheln": ("neutral", None, None, "laecheln"),
    "schief": ("neutral", None, None, "schief"),
    "grimmig": ("leer", "schlitz", "boese", "traurig"),
    "lachen": ("leer", "froh", "hoch", "offen"),
    "zufrieden": ("leer", "froh", "normal", "laecheln"),
    "angestrengt": ("leer", "kneif", "boese", "zaehne"),
    "erschrocken": ("leer", "gross", "hoch", "o"),
    "staunen": ("leer", "gross", "hoch", "klein"),
    "schlafen": ("leer", "zu", "normal", "klein"),
    "geschlossen": ("leer", "zu", "normal", "gerade"),
    "ohne": ("leer", None, None, None),
}
EL, ER = (313.0, 427.0), (417.0, 427.0)


def _augen(cr, art, blick=(0, 0)):
    cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)
    for k, (x, y) in enumerate((EL, ER)):
        sg = -1 if k == 0 else 1
        if art == "froh":
            strich(cr, f"M {x-26} {y+8} Q {x} {y-26} {x+26} {y+8}", 11, AUGE)
        elif art == "zu":
            strich(cr, f"M {x-26} {y-6} Q {x} {y+14} {x+26} {y-6}", 11, AUGE)
        elif art == "schlitz":
            strich(cr, f"M {x-28} {y-2 - sg*7} L {x+28} {y-2 + sg*7}", 12, AUGE)
        elif art == "kneif":
            strich(cr, f"M {x - sg*24} {y-16} L {x + sg*18} {y} L {x - sg*24} {y+16}", 11, AUGE)
        elif art == "gross":
            cr.arc(x, y - 4, 37, 0, 2 * math.pi); farbe(cr, "#fdfbf7"); cr.fill_preserve()
            farbe(cr, AUGE); cr.set_line_width(8); cr.stroke()
            cr.arc(x + blick[0] * 16, y - 4 + blick[1] * 16, 12, 0, 2 * math.pi); farbe(cr, AUGE); cr.fill()
        elif art == "offen":      # wie abgenommen, aber als Vektor (fuer Blickrichtung/Blinzeln)
            cr.save(); cr.translate(x + blick[0] * 5, y + 6 + blick[1] * 4); cr.scale(21, 25)
            cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore(); farbe(cr, AUGE); cr.fill()
            strich(cr, f"M {x-33} {y-15} L {x+33} {y-15}", 13, AUGE)


def _brauen(cr, art):
    if art == "normal":
        strich(cr, "M 297 380 C 315 370, 338 368, 356 372", 14, AUGE)
        strich(cr, "M 388 372 C 408 366, 432 370, 450 380", 14, AUGE)
    elif art == "boese":
        strich(cr, "M 290 366 L 352 392", 15, AUGE); strich(cr, "M 384 392 L 448 366", 15, AUGE)
    elif art == "hoch":
        strich(cr, "M 288 366 C 306 350, 336 348, 354 358", 13, AUGE)
        strich(cr, "M 386 358 C 406 348, 436 350, 452 366", 13, AUGE)


# ------------------------------------------------------------------ Haare, Muetzen, Bart (im Kopfraum F)
def _haar_kappe(cr, f, hell, strähnen=True):
    d = ("M 176 392 C 160 250, 280 214, 382 214 C 492 214, 606 256, 590 388 C 566 372, 548 350, 520 356 "
         "C 498 334, 468 336, 446 354 C 420 330, 380 332, 356 352 C 330 330, 290 334, 268 356 C 236 346, 200 366, 176 392 Z")
    flaeche(cr, d, f, 13)
    if strähnen:
        for q in ("M 300 262 C 312 250, 326 244, 344 240", "M 352 276 C 366 260, 384 252, 404 248", "M 412 284 C 424 270, 440 262, 458 258"):
            strich(cr, q, 9, hell, 0.9)


def _haar_scheitel(cr, f, hell):
    d = ("M 178 396 C 158 260, 268 210, 384 210 C 500 210, 610 262, 588 392 C 572 350, 536 322, 478 318 "
         "C 420 316, 370 330, 330 352 C 290 372, 230 372, 178 396 Z")
    flaeche(cr, d, f, 13)
    for q in ("M 330 268 C 350 252, 374 246, 398 246", "M 396 290 C 414 274, 436 268, 458 268"):
        strich(cr, q, 9, hell, 0.85)


def _haar_wild(cr, f, hell):
    d = ("M 172 400 L 150 330 L 196 318 L 178 250 L 240 256 L 250 196 L 318 226 L 356 176 L 408 220 L 470 184 L 496 234 "
         "L 566 222 L 560 282 L 620 300 L 586 344 L 606 398 C 570 366, 540 350, 510 354 C 470 334, 430 338, 400 354 "
         "C 360 332, 320 338, 290 356 C 250 346, 208 366, 172 400 Z")
    flaeche(cr, d, f, 13)
    strich(cr, "M 310 270 C 326 256, 346 250, 366 250 M 400 282 C 416 268, 436 262, 452 262", 9, hell, 0.8)


def _glatze_vor(cr, f):          # graue Haarbueschel an den Seiten (hinter dem Kopf)
    flaeche(cr, "M 196 400 C 150 384, 140 470, 196 486 Z", f, 12)
    flaeche(cr, "M 572 400 C 622 384, 632 470, 574 486 Z", f, 12)


def _schnurrbart(cr, f="#8d8790"):
    flaeche(cr, "M 388 494 C 360 474, 316 482, 306 512 C 300 530, 318 536, 338 524 C 356 516, 372 514, 388 518 "
                "C 404 514, 420 516, 438 524 C 458 536, 476 530, 470 512 C 460 482, 416 474, 388 494 Z", f, 9)
    strich(cr, "M 352 498 L 346 516 M 372 496 L 370 512 M 406 496 L 408 512 M 426 498 L 432 516", 4, "#b9b3bb", 0.9)


def _schiffchen(cr, f="#3f62b4", dunkel="#2c4686"):
    flaeche(cr, "M 170 360 C 190 280, 250 196, 330 190 C 430 176, 540 196, 590 250 C 606 290, 604 330, 598 356 "
                "C 470 330, 300 332, 170 360 Z", f, 15)
    flaeche(cr, "M 168 364 C 300 318, 470 318, 600 358 L 598 318 C 470 284, 300 286, 176 322 Z", dunkel, 12)
    strich(cr, "M 330 196 C 420 214, 520 240, 588 262", 6)
    glanz(cr, "M 232 268 C 258 232, 292 214, 326 208", 12, 0.6)
    cr.arc(250, 318, 9, 0, 7); farbe(cr, "#d8463f"); cr.fill_preserve(); farbe(cr, TINTE); cr.set_line_width(3); cr.stroke()


def _muetze_hell(cr, f="#cfd8ea", dunkel="#a9b6d2"):
    flaeche(cr, "M 186 356 C 180 240, 280 190, 384 190 C 492 190, 586 244, 578 356 C 460 334, 300 334, 186 356 Z", f, 15)
    flaeche(cr, "M 180 328 C 300 302, 470 302, 584 328 L 584 372 C 466 348, 300 348, 180 372 Z", dunkel, 13)
    strich(cr, "M 384 196 C 384 240, 384 280, 384 306", 6)
    glanz(cr, "M 236 276 C 258 236, 296 216, 330 208", 13, 0.6)


def _kopfhoerer(cr):
    strich(cr, "M 176 430 C 150 200, 620 200, 592 430", 26, "#2a2630")
    for x in (170, 598):
        cr.save(); cr.translate(x, 440); cr.scale(34, 58); cr.arc(0, 0, 1, 0, 7); cr.restore()
        farbe(cr, "#3a3540"); cr.fill_preserve(); farbe(cr, "#1c1920"); cr.set_line_width(12); cr.stroke()


def _haar_hinten(cr, f, hell):   # Rueckenansicht: Haar bedeckt den Kopf, unten bleibt ein Streifen Nacken
    cr.save(); kopfpfad(cr); cr.clip()
    flaeche(cr, "M 150 200 L 620 200 L 620 500 C 560 560, 470 584, 384 584 C 300 584, 210 560, 150 500 Z", f, 0)
    strich(cr, "M 300 300 C 316 360, 316 430, 304 500 M 384 290 C 392 360, 392 440, 384 520 M 468 300 C 462 370, 462 440, 470 500", 9, hell, 0.5)
    cr.restore()
    strich(cr, "M 190 520 C 250 580, 330 592, 384 592 C 440 592, 520 580, 574 512", 9)


HAARE = {
    "dunkel": lambda cr: _haar_kappe(cr, "#2a2431", "#8f8a98"),
    "dunkel2": lambda cr: _haar_scheitel(cr, "#3a2c2e", "#9a8d8a"),
    "rot": lambda cr: _haar_scheitel(cr, "#c8652d", "#f0a665"),
    "braun": lambda cr: _haar_kappe(cr, "#6b4030", "#b08a6a"),
    "wild": lambda cr: _haar_wild(cr, "#2f2530", "#8f8a98"),
    "schiffchen": _schiffchen,
    "muetze_hell": _muetze_hell,
    "glatze": lambda cr: None,
    None: lambda cr: None,
}
HAARFARBE = {"dunkel": ("#2a2431", "#8f8a98"), "dunkel2": ("#3a2c2e", "#9a8d8a"), "rot": ("#c8652d", "#f0a665"),
             "braun": ("#6b4030", "#b08a6a"), "wild": ("#2f2530", "#8f8a98"), "glatze": ("#e9e6f4", "#ffffff")}


# ------------------------------------------------------------------ Kleidung (im Rumpfraum F)
def _rumpf_basis(cr, f, dunkel, rand=True):
    g = cairo.LinearGradient(246, 0, 540, 0)
    for o, c in ((0, dunkel), (0.32, f), (0.82, f), (1, dunkel)):
        g.add_color_stop_rgb(o, *_hex(c))
    pfad(cr, RUMPF); cr.set_source(g); cr.fill()


def _rumpf_rand(cr):
    pfad(cr, RUMPF); farbe(cr, TINTE); cr.set_line_width(15); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    glanz(cr, "M 488 636 C 512 668, 522 712, 524 760", 12, 0.6)


def _guertel(cr, f="#3b2733"):
    flaeche(cr, "M 254 902 L 538 896 L 532 950 L 258 954 Z", f, 15)
    cr.new_path(); x, y, w, h, r = 366, 896, 58, 52, 12
    cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.arc(x + w - r, y + r, r, 1.5 * math.pi, 0)
    cr.arc(x + w - r, y + h - r, r, 0, 0.5 * math.pi); cr.arc(x + r, y + h - r, r, 0.5 * math.pi, math.pi); cr.close_path()
    farbe(cr, "#f4e3a0"); cr.fill_preserve(); farbe(cr, TINTE); cr.set_line_width(6); cr.stroke()


def _knoepfe(cr, x, ys, f="#ffd052"):
    for y in ys:
        cr.arc(x, y, 11, 0, 7); farbe(cr, f); cr.fill_preserve(); farbe(cr, TINTE); cr.set_line_width(3); cr.stroke()


def kleid_sport(cr, hinten=False, streifen=True, hemd="#f8f4ec", hemd_d="#cfc8cf", hose="#2f3d94", hose_d="#1f2868"):
    _rumpf_basis(cr, hemd, hemd_d)
    cr.save(); pfad(cr, RUMPF); cr.clip()
    g = cairo.LinearGradient(246, 0, 540, 0)
    for o, c in ((0, hose_d), (0.3, hose), (0.8, hose), (1, hose_d)):
        g.add_color_stop_rgb(o, *_hex(c))
    pfad(cr, "M 200 846 C 300 862, 480 860, 600 840 L 600 1000 L 200 1000 Z"); cr.set_source(g); cr.fill()
    if streifen:
        pfad(cr, "M 200 742 C 300 754, 480 752, 600 738 L 600 768 C 480 782, 300 784, 200 772 Z"); farbe(cr, "#3f73d8"); cr.fill()
    cr.restore()
    strich(cr, "M 248 850 C 330 864, 460 862, 542 846", 6)
    if not hinten:
        strich(cr, "M 330 612 C 356 652, 430 652, 462 608", 6)
        strich(cr, "M 300 640 C 290 690, 296 730, 312 760 M 496 632 C 510 680, 506 724, 492 754", 5, "#b9b2bd")
    else:
        strich(cr, "M 336 606 C 366 624, 420 624, 456 602", 6)
    _rumpf_rand(cr)


def kleid_uniform(cr, hinten=False, f="#3157b0", dunkel="#223f86", guertel="#1d2038", knopf="#ffd052", riemen=False, taschen=True):
    _rumpf_basis(cr, f, dunkel)
    if not hinten:
        strich(cr, "M 320 602 L 392 676 L 470 598", 6); strich(cr, "M 392 676 L 396 900", 6)
        _knoepfe(cr, 394, (720, 790, 860), knopf)
        if taschen:
            for x in (290, 432):
                flaeche(cr, f"M {x} 720 L {x+74} 716 L {x+72} 792 L {x+2} 794 Z", dunkel, 6)
                strich(cr, f"M {x} 742 L {x+74} 738", 5)
    else:
        strich(cr, "M 392 620 L 394 900", 6)
    if riemen:
        strich(cr, "M 300 628 L 500 900", 22, TINTE); strich(cr, "M 300 628 L 500 900", 11, "#6b4a35")
    _rumpf_rand(cr)
    _guertel(cr, guertel)


# ------------------------------------------------------------------ Figuren dieser Vorlage
TYPEN = {
    "dunkel": dict(haar="dunkel", kleid=("sport", dict(streifen=True))),
    "rot": dict(haar="rot", kleid=("sport", dict(streifen=False)), sommersprossen=True),
    "glatze": dict(haar="glatze", bart=True, kleid=("sport", dict(streifen=False))),
    "dunkel2": dict(haar="dunkel2", kleid=("sport", dict(streifen=False)), sommersprossen=True),
    "braun": dict(haar="braun", kleid=("sport", dict(streifen=True))),
    "wache": dict(haar="schiffchen", kleid=("uniform", dict())),
    "horcher": dict(haar="schiffchen", bart=True, kopfhoerer=True, kleid=("uniform", dict())),
    "posten": dict(haar="muetze_hell", kleid=("uniform", dict(f="#aebbd6", dunkel="#8493b6", guertel="#3b3f55", knopf="#e9edf5", riemen=True, taschen=False))),
    "graeber": dict(haar="wild", kleid=("uniform", dict(f="#7a5a3c", dunkel="#553d28", guertel="#3b2733", knopf="#d9b86a"))),
}


def _ik(a, b, l1, l2, wahl):
    """2-Knochen-IK: Gelenk zwischen a und b. wahl: 'links','rechts','oben','unten' (Lage des Gelenks)."""
    ax, ay = a; bx, by = b
    dx, dy = bx - ax, by - ay
    d = math.hypot(dx, dy) or 1e-6
    dmax = (l1 + l2) * 0.999
    if d > dmax:
        bx, by = ax + dx / d * dmax, ay + dy / d * dmax; dx, dy = bx - ax, by - ay; d = dmax
    d = max(d, abs(l1 - l2) + 1e-3)
    q = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    h = math.sqrt(max(l1 * l1 - q * q, 0))
    mx, my = ax + dx / d * q, ay + dy / d * q
    k1 = (mx - dy / d * h, my + dx / d * h); k2 = (mx + dy / d * h, my - dx / d * h)
    if wahl == "links":
        k = k1 if k1[0] < k2[0] else k2
    elif wahl == "rechts":
        k = k1 if k1[0] > k2[0] else k2
    elif wahl == "oben":
        k = k1 if k1[1] < k2[1] else k2
    else:
        k = k1 if k1[1] > k2[1] else k2
    return k, (bx, by)


class Figur:
    """Eine Figur. typ aus TYPEN oder eigene Angaben: haar, kleid=(art, optionen), bart, sommersprossen, kopfhoerer, bein (Beinlaengenfaktor)."""

    def __init__(self, typ="dunkel", bein=1.0, **extra):
        self.typ = typ
        self.a = dict(TYPEN.get(typ, {})); self.a.update(extra)
        self.bein = bein

    # ---- Matrizen
    def matrix(self, p):
        s = p.get("s", 1.0)
        m = cairo.Matrix()
        m.translate(p.get("x", 0), p.get("y", 0))
        m.rotate(math.radians(p.get("rot", 0)))
        m.scale(-s if p.get("spiegel") else s, s)
        m.translate(-OX, -OY)
        return m

    def _teile(self, p):
        """Rechnet alle Gelenke im Figurenraum F."""
        L = BEINLAENGE * self.bein
        hx, hy = p.get("hueft", (0, 0))
        hy = hy + (BEINLAENGE - L)
        mt = cairo.Matrix(); mt.translate(hx, hy)
        mt.translate(*PZ); mt.rotate(math.radians(p.get("neig", 0))); mt.translate(-PZ[0], -PZ[1])
        mh = cairo.Matrix(); mh.translate(*NACKEN); mh.rotate(math.radians(p.get("kopf_neig", 0))); mh.translate(-NACKEN[0], -NACKEN[1])
        mh = mh * mt
        m = self.matrix(p); inv = self.matrix(p); inv.invert()

        def ziel(key, std):
            if p.get(key + "_w") is not None:
                return inv.transform_point(*p[key + "_w"])
            if p.get(key) is not None:
                return (OX + p[key][0], OY + p[key][1])
            return std
        r = {"m": m, "mt": mt, "mh": mh}
        sl, sr = mt.transform_point(*SCH_L), mt.transform_point(*SCH_R)
        hl = ziel("hand_l", mt.transform_point(205 + p.get("schwung", 0) * 26, 950))
        hr = ziel("hand_r", mt.transform_point(497 + p.get("schwung", 0) * 26, 978))
        r["ell_l"], hl = _ik(sl, hl, ARM_O, ARM_U, {"aussen": "links", "innen": "rechts"}.get(p.get("ell_l", "aussen"), p.get("ell_l", "aussen")))
        r["ell_r"], hr = _ik(sr, hr, ARM_O, ARM_U, {"aussen": "rechts", "innen": "links"}.get(p.get("ell_r", "aussen"), p.get("ell_r", "aussen")))
        r.update(sch_l=sl, sch_r=sr, hand_l=hl, hand_r=hr)
        bl = (HUE_L[0] + hx, HUE_L[1] + hy); br = (HUE_R[0] + hx, HUE_R[1] + hy)
        fl = ziel("fuss_l", (340, OY)); fr = ziel("fuss_r", (437, OY))
        r["knie_l"], fl = _ik(bl, fl, L / 2, L / 2, {"aussen": "links", "innen": "rechts"}.get(p.get("knie_l", "aussen"), p.get("knie_l", "aussen")))
        r["knie_r"], fr = _ik(br, fr, L / 2, L / 2, {"aussen": "rechts", "innen": "links"}.get(p.get("knie_r", "aussen"), p.get("knie_r", "aussen")))
        r.update(hue_l=bl, hue_r=br, fuss_l=fl, fuss_r=fr)
        return r

    def punkte(self, p):
        """Haltepunkte in Weltkoordinaten (ohne zu zeichnen): hand_l, hand_r, ell_l, ell_r, sch_l, sch_r, fuss_l, fuss_r, kopf, kopf_oben, mund, huefte, brust."""
        r = self._teile(p); m = r["m"]
        o = {k: m.transform_point(*r[k]) for k in ("hand_l", "hand_r", "ell_l", "ell_r", "sch_l", "sch_r", "fuss_l", "fuss_r", "knie_l", "knie_r")}
        o["kopf"] = m.transform_point(*r["mh"].transform_point(*KOPF_M))
        o["kopf_oben"] = m.transform_point(*r["mh"].transform_point(381, 215))
        o["mund"] = m.transform_point(*r["mh"].transform_point(388, 522))
        o["huefte"] = m.transform_point(*r["mt"].transform_point(*PZ))
        o["brust"] = m.transform_point(*r["mt"].transform_point(392, 760))
        o["kopf_r"] = 198 * p.get("s", 1.0)
        return o

    # ---- Zeichnen
    def _arm(self, cr, s, e, h, hand=True):
        cx, cy = 2 * e[0] - (s[0] + h[0]) / 2, 2 * e[1] - (s[1] + h[1]) / 2
        cr.move_to(*s)
        cr.curve_to(s[0] + 2 / 3 * (cx - s[0]), s[1] + 2 / 3 * (cy - s[1]), h[0] + 2 / 3 * (cx - h[0]), h[1] + 2 / 3 * (cy - h[1]), h[0], h[1])
        farbe(cr, TINTE); cr.set_line_width(21); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.stroke()
        if hand:
            cr.arc(h[0], h[1], 26, 0, 2 * math.pi); cr.fill()

    def _bein(self, cr, hu, k, f, fussdx):
        cr.move_to(*hu); cr.line_to(*k); cr.line_to(*f)
        if fussdx:
            cr.line_to(f[0] + fussdx, f[1])
        farbe(cr, BEIN); cr.set_line_width(25); cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()

    def _kopf(self, cr, p):
        a = self.a; hinten = p.get("ansicht") == "hinten"
        mim = p.get("mimik", "neutral")
        bild, augen, brauen, mund = MIMIK[mim]
        if p.get("blinzeln"):
            bild, augen, brauen = "leer", "zu", "normal"
        if hinten:
            bild, augen, brauen, mund = "leer", None, None, None
        mund = p.get("mund", mund)
        dreh = p.get("kopf_dreh", 0.0) * 34
        if a.get("haar") == "glatze":
            _glatze_vor(cr, "#8d8790")
        cr.save(); kopfpfad(cr); cr.clip()
        if abs(dreh) > 0.5:
            cr.save(); cr.translate(*KOPF_M); cr.scale(1.2, 1.02); cr.translate(-KOPF_M[0], -KOPF_M[1])
            cr.set_source_surface(_kopfbild("leer"), 150, 230); cr.paint(); cr.restore()
        cr.set_source_surface(_kopfbild(bild), 150 + dreh, 230)
        cr.get_source().set_filter(cairo.FILTER_BEST if p.get("s", 1) > 0.5 else cairo.FILTER_GOOD)
        cr.paint()
        cr.translate(dreh, 0)
        if a.get("sommersprossen") and not hinten:
            farbe(cr, "#c98a6a", 0.75)
            for x, y in ((262, 478), (280, 492), (252, 498), (470, 478), (488, 492), (500, 474)):
                cr.arc(x, y, 5, 0, 7); cr.fill()
        if augen:
            _augen(cr, augen, p.get("blick", (0, 0)))
        if brauen:
            _brauen(cr, brauen)
        if a.get("bart") and not hinten:
            _schnurrbart(cr)
            if mund in ("gerade", "laecheln", "schief", "traurig", "klein"):
                mund = None
        if mund:
            if a.get("bart"):
                cr.translate(0, 26)
            MUND[mund](cr)
        cr.restore()
        if hinten and a.get("haar") in HAARFARBE:
            _haar_hinten(cr, *HAARFARBE[a["haar"]])
        # Kopfstrich mit wechselnder Breite
        _poly(cr, KOPF_AUSSEN); _poly(cr, KOPF_INNEN)
        cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); farbe(cr, TINTE); cr.fill_preserve()
        cr.set_line_width(1); cr.stroke(); cr.set_fill_rule(cairo.FILL_RULE_WINDING)
        if not hinten or a.get("haar") in ("schiffchen", "muetze_hell"):
            HAARE[a.get("haar")](cr)
        if a.get("kopfhoerer"):
            _kopfhoerer(cr)
        if p.get("schweiss") and not hinten:
            for x, y, g in ((566, 300, 1.0), (606, 352, 0.8)):
                cr.save(); cr.translate(x, y); cr.scale(g, g)
                flaeche(cr, "M 0 -34 C 22 -4, 24 22, 0 26 C -24 22, -22 -4, 0 -34 Z", "#6fb6f2", 6, "#2c5f9c"); cr.restore()

    def zeichne(self, cr, p, licht=None):
        """Zeichnet die Figur. p = Pose (dict). licht = (r,g,b,a) dezente Toenung ueber die ganze Figur.
        Gibt die Haltepunkte (Weltkoordinaten) zurueck."""
        r = self._teile(p)
        hinten = p.get("ansicht") == "hinten"
        vorn = p.get("vorn", "")
        cr.save()
        if licht or p.get("alpha", 1) < 1:
            cr.push_group()
        cr.transform(r["m"])
        fd = p.get("fuss")                 # Fusslaenge/-richtung: Zahl (beide), (links, rechts) oder None = nach aussen
        if fd is None:
            fdl, fdr = -30, 30
        elif isinstance(fd, (int, float)):
            fdl = fdr = fd
        else:
            fdl, fdr = fd
        for seite in "lr":
            if seite not in vorn:
                self._arm(cr, r["sch_" + seite], r["ell_" + seite], r["hand_" + seite])
        self._bein(cr, r["hue_l"], r["knie_l"], r["fuss_l"], fdl)
        self._bein(cr, r["hue_r"], r["knie_r"], r["fuss_r"], fdr)
        cr.save(); cr.transform(r["mt"])
        art, opt = self.a.get("kleid", ("sport", {}))
        (kleid_sport if art == "sport" else kleid_uniform)(cr, hinten=hinten, **opt)
        cr.restore()
        cr.save(); cr.transform(r["mh"]); self._kopf(cr, p); cr.restore()
        for seite in "lr":
            if seite in vorn:
                self._arm(cr, r["sch_" + seite], r["ell_" + seite], r["hand_" + seite])
        if licht or p.get("alpha", 1) < 1:
            cr.identity_matrix()
            if licht:
                cr.set_operator(cairo.OPERATOR_ATOP); cr.set_source_rgba(*licht); cr.paint()
                cr.set_operator(cairo.OPERATOR_OVER)
            cr.pop_group_to_source(); cr.paint_with_alpha(p.get("alpha", 1))
        cr.restore()
        return self.punkte(p)

    def schatten(self, cr, p, vektor=(0.9, -0.35), f=(0.25, 0.18, 0.1), a=0.32):
        """Langer Schlagschatten am Boden: Silhouette der Figur, vom Bodenpunkt aus in Richtung 'vektor' gelegt
        (vektor = wohin die Figurenhoehe am Boden zeigt, in Figurenhoehen)."""
        s = p.get("s", 1.0)
        cr.save(); cr.push_group()
        q = dict(p); q["x"] = 0; q["y"] = 0; q["rot"] = 0
        m = cairo.Matrix(1, 0, -vektor[0], -vektor[1], p.get("x", 0), p.get("y", 0))
        cr.transform(m)
        self.zeichne(cr, q)
        pat = cr.pop_group()
        cr.set_source_rgba(f[0], f[1], f[2], a); cr.mask(pat)
        cr.restore()


# ------------------------------------------------------------------ Bewegungen (liefern Posen-Teile)
def _weich(u):
    u = min(max(u, 0.0), 1.0)
    return u * u * (3 - 2 * u)


def schritt(strecke, schrittlaenge=150.0, hub=60.0, lauf=False, tiefe=False):
    """Gang/Lauf ohne Fussrutschen. strecke = bisher zurueckgelegter Weg der Figur in F-Einheiten
    (= Weltweg / s; bei Bewegung nach links negativ zaehlen und spiegel=True setzen ODER negativen Weg geben).
    Die Fuesse bleiben in der Standphase an ihrem Weltort stehen. Rueckgabe: Posen-Teil (fuss_l, fuss_r, hueft, knie_*, schwung, neig)."""
    Lg = schrittlaenge
    p = strecke / (2 * Lg)
    o = {}
    hoch = []
    stand = 0.5 if not lauf else 0.36
    for key, off in (("fuss_l", 0.0), ("fuss_r", 0.5)):
        k = math.floor(p + off); q = p + off - k
        f0 = 2 * Lg * (k - off) + Lg * stand
        if q < stand:
            fx, fy = f0, 0.0
        else:
            u = (q - stand) / (1 - stand)
            fx = f0 + 2 * Lg * _weich(u); fy = -hub * math.sin(math.pi * u) * (1.6 if lauf else 1.0)
        if tiefe:      # Gehen auf die Kamera zu / von ihr weg: Schritt liegt in der Bildtiefe (verkuerzt), Fuesse nebeneinander
            o[key] = ((-49 if key == "fuss_l" else 48), min((fx - strecke) * 0.22 + fy, 0.0))
        else:
            o[key] = (fx - strecke + (-49 if key == "fuss_l" else 48) * 0.35, fy)
        hoch.append(fy)
    wipp = math.cos(4 * math.pi * p)
    o["hueft"] = (0, (14 + 10 * wipp) if not lauf else (10 + 22 * wipp - 26))
    o["knie_l"] = o["knie_r"] = "rechts"
    o["fuss"] = 36
    if tiefe:
        o["knie_l"], o["knie_r"] = "aussen", "aussen"; o["fuss"] = None; o["hueft"] = (math.sin(2 * math.pi * p) * 10, 22 + 10 * wipp)
    o["schwung"] = math.sin(2 * math.pi * p) * (1.2 if not lauf else 2.2)
    o["neig"] = 3 if not lauf else 9
    return o


def stehen(t, atem=1.0):
    """Ruhiges Stehen mit Atmen/Wiegen (t in Sekunden) - nie ganz still."""
    return {"hueft": (math.sin(t * 1.7) * 3 * atem, 4 + math.sin(t * 2.3) * 4 * atem), "neig": math.sin(t * 1.3) * 1.2 * atem,
            "kopf_neig": math.sin(t * 1.9 + 1) * 1.5 * atem, "schwung": math.sin(t * 1.7) * 0.25}


def jubeln(t, staerke=1.0):
    """Beide Arme hoch (t in Sekunden, wippt)."""
    w = math.sin(t * 9) * 14 * staerke
    return {"hand_l": (-262, -1012 + w), "hand_r": (276, -1016 - w), "ell_l": "aussen", "ell_r": "aussen",
            "hueft": (0, 6 + math.sin(t * 9) * 6), "kopf_neig": math.sin(t * 4.5) * 3}


def hocken(tief=1.0):
    """In die Hocke (tief 0..1): Becken sinkt, Knie nach aussen."""
    return {"hueft": (0, 250 * tief), "neig": 8 * tief, "knie_l": "aussen", "knie_r": "aussen",
            "fuss_l": (-110 * (0.45 + 0.55 * tief), 0), "fuss_r": (110 * (0.45 + 0.55 * tief), 0)}


def sprung(u, hoehe=420.0, hocke=0.5):
    """Sprungbogen 0..1: Absprung (u<0.12), Flug, Landung (u>0.9). Rueckgabe Posen-Teil mit 'dy' = Hoehe des
    Bodenpunkts ueber dem Boden (F-Einheiten, negativ = oben); die Szene addiert dy*s auf y. Beine angezogen, Arme hoch."""
    u = min(max(u, 0), 1)
    if u < 0.12:
        k = u / 0.12
        return {"dy": 0, "hueft": (0, 150 * math.sin(k * math.pi / 2) * (1 - k * 0.6)), "knie_l": "rechts", "knie_r": "rechts",
                "hand_l": (-150, -620 + 120 * k), "hand_r": (150, -620 + 120 * k), "neig": 10}
    if u > 0.9:
        k = (u - 0.9) / 0.1
        return {"dy": 0, "hueft": (0, 190 * math.sin(k * math.pi) + 20 * (1 - k)), "knie_l": "aussen", "knie_r": "aussen",
                "hand_l": (-250, -700 + 200 * k), "hand_r": (250, -700 + 200 * k), "neig": 6 * (1 - k)}
    k = (u - 0.12) / 0.78
    h = -hoehe * 4 * k * (1 - k)
    z = math.sin(k * math.pi) * hocke
    return {"dy": h, "fuss_l": (-70 - 60 * z, -BEINLAENGE * 0.55 * z), "fuss_r": (60 + 80 * z, -BEINLAENGE * 0.5 * z),
            "knie_l": "aussen", "knie_r": "aussen", "hand_l": (-230, -900 - 80 * z), "hand_r": (235, -890 - 80 * z),
            "neig": 12 * (1 - 2 * k), "kopf_neig": -6 * (1 - 2 * k)}


def liegen(kopf_rechts=True):
    """Liegende Pose (Tunnel): ganze Figur um 90 Grad gedreht. x,y = Punkt der Fusssohlen; Kopf zeigt nach rechts/links."""
    return {"rot": 90 if kopf_rechts else -90}
