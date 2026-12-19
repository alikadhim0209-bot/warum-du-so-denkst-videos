# -*- coding: utf-8 -*-
"""eltern01 - Requisiten in der Hand (2D cairo im Kit-Stil: dunkle Kontur #4b3340, unten links dicker, Verlauf, Glanzstrich).
Grundbausteine + griffhand/zeigefinger kopiert aus baum03/figuren/requisiten.py (Original unveraendert), neu: Schuessel mit
Kartoffeln, Zeitung (offen / sinkend), Messer, Gabel, Schoepfloeffel, Serviette (Knaeuel), offene Hand. Alle Koordinaten in
Sprite-Pixeln, m = Pixel je Meter, licht = "abend_innen" | "nacht_innen" | "tag". Requisiten, die nur in Three.js als 3D-Teil
existieren (Handy, Teller, Schnitzel, Zeitung flach auf dem Tisch), werden hier NICHT gezeichnet.

  schuessel(cr, mitte_unten, m, licht, inhalt=1.0, neig=0.0) -> dict(rand_l, rand_r, oben, unten, breite)
  zeitung(cr, mitte, m, licht, breite_m=0.56, hoehe_m=0.36, flach=0.0, neig=0.0) -> dict(ecken, oben, unten, links, rechts)
  messer(cr, griff, winkel, m, licht) -> dict(spitze)     gabel(cr, griff, winkel, m, licht) -> dict(spitze)
  schoepfloeffel(cr, griff, winkel, m, licht, voll=1.0) -> dict(laffe)
  serviette_knaeuel(cr, mitte, m, licht, dreh=0.0)
  griffhand(cr, hand, winkel, s)   zeigefinger(cr, hand, ziel, s) -> dict(spitze)   offene_hand(cr, hand, richtung, s)
"""
import math

import cairo

TINTE = (0x4b / 255, 0x33 / 255, 0x40 / 255)
PI2 = 2 * math.pi
TON = {"abend_innen": (1.0, 0.93, 0.82), "nacht_innen": (0.74, 0.80, 0.97), "tag": (1.0, 1.0, 1.0),
       # arm01
       "gold": (1.0, 0.88, 0.72), "daemmerung": (0.86, 0.76, 0.86), "nacht_mond": (0.62, 0.70, 0.95), "laterne": (0.98, 0.80, 0.60),
       "villa": (1.0, 0.96, 0.88), "bildschirm": (0.62, 0.74, 1.0), "auto_nacht": (0.66, 0.72, 0.95)}


# ================================================================== Grundbausteine (aus baum03)
def _hex(h, a=None):
    if not isinstance(h, str):
        return tuple(h) if a is None else tuple(h[:3]) + (a,)
    h = h.lstrip("#")
    c = tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return c if a is None else c + (a,)


def _f(cr, c, a=1.0):
    c = _hex(c)
    cr.set_source_rgba(c[0], c[1], c[2], a * (c[3] if len(c) > 3 else 1.0))


def _rund(cr):
    cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND)


def kontur(cr, w, f=TINTE, a=1.0):
    """Strich des aktuellen Pfads mit wechselnder Breite (unten links dicker, wie der Kit-Kopfstrich). Pfad wird verbraucht."""
    p = cr.copy_path()
    _rund(cr); _f(cr, f, a); cr.set_line_width(w); cr.stroke()
    cr.save(); cr.translate(-w * 0.22, w * 0.26); cr.append_path(p)
    cr.set_line_width(w * 0.62); _f(cr, f, a); cr.stroke(); cr.restore()


def _t(c, licht, k=1.0):
    ton = TON.get(licht, TON["tag"])
    c = _hex(c)
    return tuple(min(1.0, x * y * k) for x, y in zip(c[:3], ton))


def _vl(x0, y0, x1, y1, *stopps):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    for o, c in stopps:
        if len(c) == 3:
            g.add_color_stop_rgb(o, *c)
        else:
            g.add_color_stop_rgba(o, *c)
    return g


def _glanz(cr, pts, w, a=0.75, f=(1.0, 0.99, 0.95)):
    cr.move_to(*pts[0])
    if len(pts) == 4:
        cr.curve_to(*pts[1], *pts[2], *pts[3])
    else:
        for p in pts[1:]:
            cr.line_to(*p)
    _rund(cr); cr.set_source_rgba(f[0], f[1], f[2], a); cr.set_line_width(w); cr.stroke()


def _rrect(cr, x, y, w, h, r):
    r = max(0.0, min(r, w / 2, h / 2))
    cr.new_sub_path()
    cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()


def _ell(cr, x, y, rx, ry):
    cr.save(); cr.translate(x, y); cr.scale(max(rx, 1e-3), max(ry, 1e-3)); cr.new_sub_path(); cr.arc(0, 0, 1, 0, PI2); cr.restore()


def _text(cr, s, x, y, g, f, font="Georgia", fett=True, mitte=True):
    cr.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if fett else cairo.FONT_WEIGHT_NORMAL)
    cr.set_font_size(g)
    e = cr.text_extents(s)
    cr.move_to(x - (e.x_advance / 2 if mitte else 0), y); _f(cr, f); cr.show_text(s)
    return e.x_advance


# ================================================================== Haende (aus baum03)
def griffhand(cr, hand, winkel, s):
    """Finger, die einen Griff umschliessen - UEBER dem Gegenstand zeichnen (die runde Hand malt die Figur dahinter).
    hand = Handmittelpunkt (= Griffpunkt), winkel = Richtung der Griffachse in Grad, s = Figurenmassstab."""
    hx, hy = hand
    w = math.radians(winkel)
    ax, ay = math.cos(w), math.sin(w)
    nx, ny = -ay, ax
    _rund(cr)
    for k in (-1.5, -0.5, 0.5, 1.5):
        cx, cy = hx + ax * k * 11 * s, hy + ay * k * 11 * s
        l = (17 - abs(k) * 2.5) * s
        cr.move_to(cx - nx * l, cy - ny * l); cr.line_to(cx + nx * l * 0.9, cy + ny * l * 0.9)
        _f(cr, TINTE); cr.set_line_width(12.5 * s); cr.stroke()
    for k in (-1, 0, 1):
        cx, cy = hx + ax * k * 11 * s, hy + ay * k * 11 * s
        cr.move_to(cx - nx * 9 * s, cy - ny * 9 * s); cr.line_to(cx + nx * 12 * s, cy + ny * 12 * s)
        cr.set_source_rgba(0.60, 0.46, 0.54, 0.85); cr.set_line_width(2.2 * s); cr.stroke()
    cr.move_to(hx - nx * 16 * s - ax * 14 * s, hy - ny * 16 * s - ay * 14 * s); cr.line_to(hx - nx * 14 * s + ax * 16 * s, hy - ny * 14 * s + ay * 16 * s)
    _f(cr, TINTE); cr.set_line_width(13 * s); cr.stroke()
    _glanz(cr, [(hx + nx * 12 * s - ax * 14 * s, hy + ny * 12 * s - ay * 14 * s), (hx + nx * 13 * s + ax * 8 * s, hy + ny * 13 * s + ay * 8 * s)], 3 * s, 0.35)


def zeigefinger(cr, hand, ziel, s):
    """Kit-Hand mit ausgestrecktem Zeigefinger von hand Richtung ziel (Spitze auf ziel, hoechstens 95 s lang). Rueckgabe dict(spitze)."""
    hx, hy = hand
    dx, dy = ziel[0] - hx, ziel[1] - hy
    d = math.hypot(dx, dy) or 1.0
    ux, uy = dx / d, dy / d
    L = min(d, 95 * s)
    sp = (hx + ux * L, hy + uy * L)
    _rund(cr)
    _ell(cr, hx, hy, 29 * s, 29 * s); _f(cr, TINTE); cr.fill()
    nx, ny = -uy, ux
    for k in (-1, 0, 1):
        _ell(cr, hx + ux * 14 * s + nx * (k * 12 + 10) * s, hy + uy * 14 * s + ny * (k * 12 + 10) * s, 11 * s, 11 * s); _f(cr, TINTE); cr.fill()
    cr.move_to(hx - nx * 12 * s, hy - ny * 12 * s); cr.line_to(hx + ux * 20 * s - nx * 22 * s, hy + uy * 20 * s - ny * 22 * s)
    _f(cr, TINTE); cr.set_line_width(15 * s); cr.stroke()
    cr.move_to(hx + ux * 8 * s - nx * 4 * s, hy + uy * 8 * s - ny * 4 * s); cr.line_to(sp[0] - ux * 7 * s, sp[1] - uy * 7 * s)
    _f(cr, TINTE); cr.set_line_width(17 * s); cr.stroke()
    return dict(spitze=sp)


def offene_hand(cr, hand, richtung, s):
    """Flache Hand: vier kurze Finger in 'richtung' (Grad) ueber der runden Kit-Hand (auf Brust, Tisch, anderer Hand)."""
    hx, hy = hand
    w = math.radians(richtung)
    ux, uy = math.cos(w), math.sin(w)
    nx, ny = -uy, ux
    _rund(cr)
    for k in (-1.5, -0.5, 0.5, 1.5):
        bx, by = hx + nx * k * 11 * s + ux * 8 * s, hy + ny * k * 11 * s + uy * 8 * s
        l = (30 - abs(k) * 5) * s
        cr.move_to(bx, by); cr.line_to(bx + ux * l, by + uy * l)
        _f(cr, TINTE); cr.set_line_width(12.5 * s); cr.stroke()


# ================================================================== Schuessel mit Kartoffeln
def schuessel(cr, mitte_unten, m, licht="abend_innen", inhalt=1.0, neig=0.0):
    """Keramikschuessel (0,26 m breit, 0,10 m hoch, cremeweiss mit blauem Band), leicht von oben gesehen, mit Salzkartoffeln
    (inhalt 0..1) und Petersilie. mitte_unten = Bodenmitte. neig = Kippen in Grad."""
    x, y = mitte_unten
    b, h = 0.26 * m, 0.10 * m
    ow = max(1.5, 0.0075 * m)
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(neig))
    rim_y = -h
    if inhalt > 0.01:            # Kartoffelberg (hinter dem vorderen Rand)
        kart = [(-0.07, -0.01, 0.040), (0.07, -0.01, 0.040), (0.0, -0.025, 0.044), (-0.035, -0.055, 0.038), (0.035, -0.057, 0.038),
                (0.0, -0.085, 0.036)]
        n = max(1, int(round(len(kart) * inhalt)))
        for (kx, ky, r) in kart[:n]:
            cx, cy = kx * m, rim_y + ky * m + 0.012 * m
            _ell(cr, cx, cy, r * m, r * m * 0.82)
            cr.set_source(_vl(cx - r * m, cy - r * m, cx + r * m, cy + r * m, (0, _t("#f6d77a", licht)), (1, _t("#c99a3e", licht))))
            cr.fill_preserve(); kontur(cr, ow * 0.7)
            _glanz(cr, [(cx - r * m * 0.5, cy - r * m * 0.3), (cx - r * m * 0.1, cy - r * m * 0.55)], ow * 0.9, 0.6)
        for kx, ky in ((-0.05, -0.045), (0.03, -0.065), (0.06, -0.03), (-0.01, -0.02))[:n]:
            _ell(cr, kx * m, rim_y + ky * m + 0.012 * m, 0.007 * m, 0.0045 * m); cr.set_source_rgb(*_t("#3f8a3a", licht)); cr.fill()
    cr.move_to(-b / 2, rim_y)
    cr.curve_to(-b / 2, rim_y + h * 0.7, -b * 0.28, 0, 0, 0)
    cr.curve_to(b * 0.28, 0, b / 2, rim_y + h * 0.7, b / 2, rim_y)
    cr.curve_to(b * 0.3, rim_y + h * 0.26, -b * 0.3, rim_y + h * 0.26, -b / 2, rim_y)
    cr.close_path()
    cr.set_source(_vl(-b / 2, 0, b / 2, 0, (0, _t("#d8ccbc", licht)), (0.35, _t("#fbf5ea", licht)), (1, _t("#c2b4a2", licht))))
    cr.fill_preserve(); kontur(cr, ow)
    cr.move_to(-b * 0.47, rim_y + h * 0.42); cr.curve_to(-b * 0.25, rim_y + h * 0.62, b * 0.25, rim_y + h * 0.62, b * 0.47, rim_y + h * 0.42)
    _rund(cr); cr.set_source_rgb(*_t("#3d5d9e", licht)); cr.set_line_width(0.012 * m); cr.stroke()
    _rrect(cr, -b * 0.18, -0.012 * m, b * 0.36, 0.012 * m, 0.004 * m); cr.set_source_rgb(*_t("#bfb2a0", licht)); cr.fill_preserve(); kontur(cr, ow * 0.8)
    _glanz(cr, [(-b * 0.36, rim_y + h * 0.35), (-b * 0.30, rim_y + h * 0.75)], ow * 1.4, 0.7)
    cr.restore()
    c, s_ = math.cos(math.radians(neig)), math.sin(math.radians(neig))
    P = lambda px, py: (x + c * px - s_ * py, y + s_ * px + c * py)
    return dict(rand_l=P(-b / 2, rim_y), rand_r=P(b / 2, rim_y), oben=P(0, rim_y), unten=(x, y), breite=b)


# ================================================================== Zeitung
def zeitung(cr, mitte, m, licht="abend_innen", breite_m=0.56, hoehe_m=0.36, flach=0.0, neig=0.0):
    """Aufgeschlagene Zeitung (Titelseite 'TAGESBOTE' rechts zur Kamera, Schlagzeile, Foto, Spalten, Mittelfalz).
    flach 0..1 = wird hingelegt (Hoehe schrumpft perspektivisch bis 12 %)."""
    x, y = mitte
    b = breite_m * m
    h = hoehe_m * m * (1.0 - 0.88 * flach)
    ow = max(1.5, 0.006 * m)
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(neig))
    cr.move_to(-b / 2, -h / 2); cr.curve_to(-b / 4, -h / 2 - 0.012 * m, -0.02 * m, -h / 2 + 0.006 * m, 0, -h / 2 + 0.01 * m)
    cr.curve_to(0.02 * m, -h / 2 + 0.006 * m, b / 4, -h / 2 - 0.012 * m, b / 2, -h / 2)
    cr.line_to(b / 2, h / 2)
    cr.curve_to(b / 4, h / 2 - 0.008 * m, 0.02 * m, h / 2 + 0.006 * m, 0, h / 2 + 0.008 * m)
    cr.curve_to(-0.02 * m, h / 2 + 0.006 * m, -b / 4, h / 2 - 0.008 * m, -b / 2, h / 2)
    cr.close_path()
    pfad = cr.copy_path()
    cr.set_source(_vl(-b / 2, 0, b / 2, 0, (0, _t("#e4ddcc", licht)), (0.48, _t("#f4efe2", licht)), (0.5, _t("#d9d1c0", licht)),
                      (0.52, _t("#f1ebdd", licht)), (1, _t("#dcd4c2", licht))))
    cr.fill()
    if h > 0.05 * m:
        cr.save(); cr.append_path(pfad); cr.clip()
        H0 = hoehe_m * m
        cr.scale(1.0, h / H0)
        tx = _t("#2b2630", licht)
        grau = _t("#8f877f", licht)
        for seite in (-1, 1):
            x0 = -b / 2 + 0.02 * m if seite < 0 else 0.02 * m
            bw = b / 2 - 0.04 * m
            if seite > 0:
                _text(cr, "TAGESBOTE", x0 + bw / 2, -H0 / 2 + 0.05 * m, 0.04 * m, tx, font="Georgia")
                cr.rectangle(x0, -H0 / 2 + 0.062 * m, bw, 0.004 * m); cr.set_source_rgb(*tx); cr.fill()
                _text(cr, "Mieten steigen weiter", x0 + bw / 2, -H0 / 2 + 0.093 * m, 0.02 * m, tx, font="Arial")
                cr.rectangle(x0, -H0 / 2 + 0.11 * m, bw * 0.48, 0.09 * m); cr.set_source_rgb(*_t("#9aa6b5", licht)); cr.fill()
                cr.move_to(x0 + 0.01 * m, -H0 / 2 + 0.2 * m); cr.line_to(x0 + bw * 0.2, -H0 / 2 + 0.14 * m); cr.line_to(x0 + bw * 0.46, -H0 / 2 + 0.2 * m)
                cr.close_path(); cr.set_source_rgb(*_t("#6d7c8f", licht)); cr.fill()
                zeilen = [(x0 + bw * 0.52, bw * 0.48, -H0 / 2 + 0.115 * m + k * 0.014 * m) for k in range(6)]
                zeilen += [(x0, bw, -H0 / 2 + 0.215 * m + k * 0.014 * m) for k in range(8)]
            else:
                _text(cr, "WIRTSCHAFT", x0 + bw / 2, -H0 / 2 + 0.035 * m, 0.02 * m, tx, font="Arial")
                zeilen = []
                for sp in range(3):
                    for k in range(14):
                        zeilen.append((x0 + sp * bw / 3, bw / 3 - 0.01 * m, -H0 / 2 + 0.055 * m + k * 0.014 * m))
                cr.rectangle(x0 + bw * 0.05, H0 / 2 - 0.09 * m, bw * 0.9, 0.07 * m); cr.set_source_rgb(*_t("#c9c0ae", licht)); cr.fill()
            for (zx, zw, zy) in zeilen:
                if zy < H0 / 2 - 0.015 * m:
                    cr.rectangle(zx, zy, zw, 0.005 * m); cr.set_source_rgb(*grau); cr.fill()
        cr.restore()
    cr.append_path(pfad); kontur(cr, ow)
    cr.move_to(0, -h / 2 + 0.01 * m); cr.line_to(0, h / 2 + 0.008 * m); cr.set_source_rgba(*TINTE, 0.5); cr.set_line_width(ow * 0.6); cr.stroke()
    cr.restore()
    c, s_ = math.cos(math.radians(neig)), math.sin(math.radians(neig))
    P = lambda px, py: (x + c * px - s_ * py, y + s_ * px + c * py)
    return dict(ecken=[P(-b / 2, -h / 2), P(b / 2, -h / 2), P(b / 2, h / 2), P(-b / 2, h / 2)], oben=P(0, -h / 2), unten=P(0, h / 2),
                links=P(-b / 2, 0), rechts=P(b / 2, 0))


# ================================================================== Besteck, Loeffel, Serviette
def _besteck_griff(cr, L, w, licht, ow):
    _rrect(cr, -w * 0.5, -w * 0.5, L, w, w * 0.5)
    cr.set_source(_vl(0, -w / 2, 0, w / 2, (0, _t("#7a4a2c", licht)), (0.5, _t("#a8704a", licht)), (1, _t("#5a3420", licht))))
    cr.fill_preserve(); kontur(cr, ow)


def messer(cr, griff, winkel, m, licht="abend_innen"):
    """Tafelmesser: Holzgriff im Griffpunkt, Klinge in Richtung 'winkel' (Grad). Rueckgabe dict(spitze)."""
    ow = max(1.2, 0.004 * m)
    cr.save(); cr.translate(*griff); cr.rotate(math.radians(winkel))
    _besteck_griff(cr, 0.09 * m, 0.018 * m, licht, ow)
    cr.move_to(0.085 * m, -0.008 * m); cr.line_to(0.2 * m, -0.006 * m); cr.curve_to(0.215 * m, -0.004 * m, 0.215 * m, 0.006 * m, 0.2 * m, 0.008 * m)
    cr.line_to(0.085 * m, 0.006 * m); cr.close_path()
    cr.set_source(_vl(0, -0.008 * m, 0, 0.008 * m, (0, _t("#eef0f4", licht)), (1, _t("#9aa0ac", licht)))); cr.fill_preserve(); kontur(cr, ow)
    cr.restore()
    w = math.radians(winkel)
    return dict(spitze=(griff[0] + math.cos(w) * 0.21 * m, griff[1] + math.sin(w) * 0.21 * m))


def gabel(cr, griff, winkel, m, licht="abend_innen"):
    """Gabel: Holzgriff im Griffpunkt, Zinken in Richtung 'winkel'. Rueckgabe dict(spitze)."""
    ow = max(1.2, 0.004 * m)
    cr.save(); cr.translate(*griff); cr.rotate(math.radians(winkel))
    _besteck_griff(cr, 0.09 * m, 0.018 * m, licht, ow)
    stahl = _t("#c9ccd4", licht)
    cr.move_to(0.085 * m, -0.004 * m); cr.line_to(0.15 * m, -0.007 * m); cr.line_to(0.15 * m, 0.007 * m); cr.line_to(0.085 * m, 0.004 * m); cr.close_path()
    cr.set_source_rgb(*stahl); cr.fill_preserve(); kontur(cr, ow)
    for k in (-1.5, -0.5, 0.5, 1.5):
        cr.move_to(0.15 * m, k * 0.0045 * m); cr.line_to(0.2 * m, k * 0.0055 * m)
        _rund(cr); _f(cr, TINTE); cr.set_line_width(0.0055 * m); cr.stroke()
        cr.move_to(0.15 * m, k * 0.0045 * m); cr.line_to(0.198 * m, k * 0.0055 * m); cr.set_source_rgb(*stahl); cr.set_line_width(0.0025 * m); cr.stroke()
    cr.restore()
    w = math.radians(winkel)
    return dict(spitze=(griff[0] + math.cos(w) * 0.2 * m, griff[1] + math.sin(w) * 0.2 * m))


def schoepfloeffel(cr, griff, winkel, m, licht="abend_innen", voll=1.0):
    """Grosser Servierloeffel (0,29 m): Griff im Griffpunkt, Laffe in Richtung 'winkel'; voll 0..1 = Kartoffel liegt in der Laffe."""
    ow = max(1.2, 0.0045 * m)
    cr.save(); cr.translate(*griff); cr.rotate(math.radians(winkel))
    stahl1, stahl2 = _t("#eef0f4", licht), _t("#9aa0ac", licht)
    cr.move_to(-0.06 * m, -0.008 * m); cr.line_to(0.2 * m, -0.005 * m); cr.line_to(0.2 * m, 0.005 * m); cr.line_to(-0.06 * m, 0.008 * m); cr.close_path()
    cr.set_source(_vl(0, -0.008 * m, 0, 0.008 * m, (0, stahl1), (1, stahl2))); cr.fill_preserve(); kontur(cr, ow)
    _ell(cr, 0.245 * m, 0, 0.05 * m, 0.035 * m)
    cr.set_source(_vl(0.2 * m, -0.035 * m, 0.29 * m, 0.035 * m, (0, stahl1), (1, stahl2))); cr.fill_preserve(); kontur(cr, ow)
    cr.restore()
    w = math.radians(winkel)
    lx, ly = griff[0] + math.cos(w) * 0.245 * m, griff[1] + math.sin(w) * 0.245 * m
    if voll > 0.02:
        r = 0.032 * m * (0.6 + 0.4 * voll)
        _ell(cr, lx, ly - r * 0.55, r, r * 0.8)
        cr.set_source(_vl(lx - r, ly - r, lx + r, ly + r, (0, _t("#f6d77a", licht)), (1, _t("#c99a3e", licht)))); cr.fill_preserve(); kontur(cr, ow * 0.8)
        _glanz(cr, [(lx - r * 0.5, ly - r * 0.8), (lx - r * 0.1, ly - r * 1.05)], ow, 0.6)
    return dict(laffe=(lx, ly))


def serviette_knaeuel(cr, mitte, m, licht="abend_innen", dreh=0.0):
    """Zerknuellte weisse Stoffserviette (in der Hand)."""
    x, y = mitte
    ow = max(1.2, 0.0045 * m)
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(dreh))
    r = 0.06 * m
    fak = (1.0, 0.8, 0.95, 0.75, 1.05, 0.85, 0.95, 0.78, 1.0)
    pts = [(math.cos(k * PI2 / 9) * r * fak[k], math.sin(k * PI2 / 9) * r * fak[k] * 0.85) for k in range(9)]
    cr.move_to(*pts[0])
    for k in range(1, 10):
        a, b = pts[(k - 1) % 9], pts[k % 9]
        mx, my = (a[0] + b[0]) * 0.62, (a[1] + b[1]) * 0.62
        cr.curve_to(mx, my, mx, my, *b)
    cr.close_path()
    cr.set_source(_vl(-r, -r, r, r, (0, _t("#fbf9f4", licht)), (1, _t("#cfc9c0", licht)))); cr.fill_preserve(); kontur(cr, ow)
    for a, b in ((-0.4, 0.2), (0.1, -0.5), (0.3, 0.3)):
        cr.move_to(a * r, b * r); cr.curve_to(a * r + 0.2 * r, b * r - 0.2 * r, a * r + 0.4 * r, b * r, a * r + 0.5 * r, b * r + 0.15 * r)
        cr.set_source_rgba(*TINTE, 0.45); cr.set_line_width(ow * 0.6); cr.stroke()
    cr.restore()


# ================================================================== keiner01 (12.12.): Handy, Kuchen, Pfanne, Buch, Portemonnaie, Leine
# Alle Masse in Metern (m = Pixel je Meter), Koordinaten Sprite-Pixel. Echte Groessen: Handy 7,6 x 15,8 cm, Kuchen 22 cm, Pfanne 26 cm.
HANDY_B, HANDY_H = 0.076, 0.158


def handy(cr, mitte, winkel, m, licht="abend_innen", leuchten=1.0, ruecken=False, balken=None):
    """Smartphone hochkant (winkel = Drehung in Grad, 0 = senkrecht). Display leuchtet (leuchten 0..1), oben Kamera/Lautsprecher.
    ruecken=True: Rueckseite mit Kameras. Rueckgabe dict(ecken, display_mitte, links, rechts)."""
    w, h = HANDY_B * m, HANDY_H * m
    cr.save(); cr.translate(*mitte); cr.rotate(math.radians(winkel))
    _rrect(cr, -w / 2, -h / 2, w, h, 0.011 * m)
    cr.set_source(_vl(-w / 2, 0, w / 2, 0, (0, _t("#1c1a24", licht)), (0.5, _t("#34303f", licht)), (1, _t("#1c1a24", licht))))
    cr.fill_preserve(); kontur(cr, max(1.6, 0.0045 * m))
    if ruecken:                                             # v4 krank01: Rueckseite mit Kameramodul (3 Linsen + Blitz), kein Display
        _rrect(cr, -w * 0.41, -h * 0.455, w * 0.50, w * 0.50, 0.007 * m); _f(cr, "#0e0c14"); cr.fill()
        for dx, dy in ((-0.285, -0.405), (-0.285, -0.305), (-0.06, -0.355)):
            _ell(cr, w * dx, h * dy, 0.0068 * m, 0.0068 * m); _f(cr, "#2a2f3f"); cr.fill()
            _ell(cr, w * dx, h * dy, 0.0040 * m, 0.0040 * m); _f(cr, "#5f7397"); cr.fill()
        _ell(cr, w * -0.06, h * -0.425, 0.0030 * m, 0.0030 * m); _f(cr, "#f3e9c8"); cr.fill()
    else:
        dw, dh = w * 0.86, h * 0.88
        _rrect(cr, -dw / 2, -dh / 2 + 0.002 * m, dw, dh, 0.007 * m)
        k = 0.25 + 0.75 * leuchten
        cr.set_source(_vl(0, -dh / 2, 0, dh / 2, (0, (0.62 * k, 0.80 * k, 0.98 * k)), (1, (0.42 * k, 0.58 * k, 0.88 * k))))
        cr.fill()
        if leuchten > 0.3:                                  # angedeutete Nachrichtenzeilen (Inhalt zeigt Three.js gross)
            for i in range(3):
                _rrect(cr, -dw * 0.38, -dh * 0.30 + i * dh * 0.17, dw * (0.55 if i % 2 else 0.70), dh * 0.08, 0.004 * m)
                cr.set_source_rgba(1, 1, 1, 0.55 * leuchten); cr.fill()
        _ell(cr, 0, -h * 0.46, 0.0035 * m, 0.0035 * m); _f(cr, "#0d0c12"); cr.fill()
        if balken is not None:                              # arm01: Empfang (0 Balken = leere Balken + rotes Kreuz)
            for i in range(4):
                bx, bh = -dw * 0.40 + i * dw * 0.09, dh * (0.025 + 0.018 * i)
                cr.rectangle(bx, -dh * 0.40 - bh, dw * 0.06, bh)
                if i < balken:
                    cr.set_source_rgba(1, 1, 1, 0.95); cr.fill()
                else:
                    cr.set_source_rgba(1, 1, 1, 0.35); cr.fill()
            if balken == 0:
                cx_, cy_, r_ = dw * 0.14, -dh * 0.43, dw * 0.07
                cr.move_to(cx_ - r_, cy_ - r_); cr.line_to(cx_ + r_, cy_ + r_); cr.move_to(cx_ + r_, cy_ - r_); cr.line_to(cx_ - r_, cy_ + r_)
                _rund(cr); cr.set_source_rgb(0.92, 0.18, 0.18); cr.set_line_width(max(1.5, 0.004 * m)); cr.stroke()
        _glanz(cr, [(-dw * 0.40, -dh * 0.40), (-dw * 0.10, -dh * 0.47)], 0.003 * m, 0.45)
    cr.restore()
    c, s = math.cos(math.radians(winkel)), math.sin(math.radians(winkel))
    P = lambda x, y: (mitte[0] + x * c - y * s, mitte[1] + x * s + y * c)
    return dict(ecken=[P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)], display_mitte=P(0, 0),
                links=P(-w / 2, 0), rechts=P(w / 2, 0), breite=w, hoehe=h)


def handy_halt_finger(cr, r, seite, s, tippen=0.0, t=0.0):
    """Haltende Hand am Handy (r = Rueckgabe von handy): Daumen aussen an der Kante 'seite' ('l'/'r', im Bild), die Fingerkuppen
    an der anderen Kante, Display bleibt frei. Wird UEBER das Handy gemalt (Handflaeche liegt dahinter)."""
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = r["ecken"]
    sg = -1 if seite == "l" else 1
    kante_d = ((x0, y0), (x3, y3)) if seite == "l" else ((x1, y1), (x2, y2))      # Daumen-Kante
    kante_f = ((x1, y1), (x2, y2)) if seite == "l" else ((x0, y0), (x3, y3))      # Fingerkuppen-Kante
    L = lambda k, u: (k[0][0] + (k[1][0] - k[0][0]) * u, k[0][1] + (k[1][1] - k[0][1]) * u)
    _rund(cr); _f(cr, TINTE)
    a, b = L(kante_d, 0.52), L(kante_d, 0.80)                          # Daumen liegt an der Kante (auf dem Rahmen)
    cr.move_to(a[0] + sg * 3 * s, a[1]); cr.line_to(b[0] + sg * 5 * s, b[1]); cr.set_line_width(14 * s); cr.stroke()
    for u in (0.55, 0.68, 0.81):                                       # Fingerkuppen greifen um die andere Kante
        p = L(kante_f, u)
        cr.move_to(p[0] - sg * 9 * s, p[1]); cr.line_to(p[0] + sg * 4 * s, p[1] + 1 * s); cr.set_line_width(11 * s); cr.stroke()


def handy_halt_ruecken(cr, r, seite, s):
    """v4 krank01: Handy zeigt dem Zuschauer die Rueckseite (Display zur Figur). Die vier Finger der haltenden Hand ('seite' l/r im
    Bild = Kante, von der die Hand kommt) liegen sichtbar UEBER der Rueckseite, der Daumen ist vorn am Display (nicht zu sehen)."""
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = r["ecken"]
    k_a = ((x0, y0), (x3, y3)) if seite == "l" else ((x1, y1), (x2, y2))
    k_b = ((x1, y1), (x2, y2)) if seite == "l" else ((x0, y0), (x3, y3))
    L = lambda k, u: (k[0][0] + (k[1][0] - k[0][0]) * u, k[0][1] + (k[1][1] - k[0][1]) * u)
    _rund(cr)
    for i, u in enumerate((0.50, 0.62, 0.74, 0.86)):
        a, b = L(k_a, u + 0.03), L(k_b, u)
        weit = (0.70, 0.76, 0.72, 0.60)[i]
        e = (a[0] + (b[0] - a[0]) * weit, a[1] + (b[1] - a[1]) * weit)
        a = (a[0] - (b[0] - a[0]) * 0.12, a[1] - (b[1] - a[1]) * 0.12)
        cr.move_to(*a); cr.line_to(*e); _f(cr, TINTE); cr.set_line_width((10.5 if i < 3 else 9.0) * s); cr.stroke()
        q = (a[0] + (e[0] - a[0]) * 0.55, a[1] + (e[1] - a[1]) * 0.55)
        cr.move_to(q[0], q[1] - 3.2 * s); cr.line_to(q[0], q[1] + 3.2 * s)
        cr.set_source_rgba(0.60, 0.46, 0.54, 0.85); cr.set_line_width(1.8 * s); cr.stroke()


def teller(cr, mitte_oben, m, licht="abend_innen", breite_m=0.27):
    """Flacher Kuchenteller, leicht von oben (Ellipse). mitte_oben = Mitte der Tellerflaeche."""
    w = breite_m * m
    x, y = mitte_oben
    _ell(cr, x, y + 0.006 * m, w / 2, w * 0.16); cr.set_source(_vl(x - w / 2, 0, x + w / 2, 0, (0, _t("#d9d4cc", licht)),
                                                                   (0.4, _t("#fbf9f4", licht)), (1, _t("#cfc9c0", licht))))
    cr.fill_preserve(); kontur(cr, max(1.5, 0.004 * m))
    _ell(cr, x, y, w * 0.36, w * 0.10); _f(cr, _t("#efeae2", licht)); cr.fill()


def kuchen(cr, mitte_unten, m, licht="abend_innen", t=0.0, kerze=True, flamme=1.0, teller_mit=True, neig=0.0):
    """Runder Geburtstagskuchen (22 cm, 10 cm hoch) mit weissem Guss, roten Tropfen, Erdbeeren und Zahlenkerzen '3' '0'
    (Flamme flackert mit t; flamme 0..1, 0 = aus). mitte_unten = Mitte der Tellerflaeche. Rueckgabe dict(oben, flamme, teller)."""
    x, y = mitte_unten
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(neig)); cr.translate(-x, -y)
    if teller_mit:
        teller(cr, (x, y), m, licht)
    w, h = 0.22 * m, 0.10 * m
    ry = w * 0.12
    cr.move_to(x - w / 2, y - h); cr.line_to(x - w / 2, y); cr.curve_to(x - w / 2, y + ry * 1.3, x + w / 2, y + ry * 1.3, x + w / 2, y)
    cr.line_to(x + w / 2, y - h); cr.close_path()
    cr.set_source(_vl(x - w / 2, 0, x + w / 2, 0, (0, _t("#c98a5a", licht)), (0.35, _t("#e8b07a", licht)), (1, _t("#b9784a", licht))))
    cr.fill_preserve(); kontur(cr, max(1.6, 0.0045 * m))
    F_ = lambda u: (x - w / 2 + w * u)
    cr.move_to(x - w / 2, y - h)                                                      # Guss mit Tropfen
    for i in range(8):
        u0, u1 = i / 8, (i + 1) / 8
        tief = (0.30 + 0.25 * ((i * 37) % 5) / 4) * h
        cr.curve_to(F_(u0 + 0.03), y - h + tief * 0.2, F_(u0 + 0.05), y - h + tief, F_((u0 + u1) / 2), y - h + tief)
        cr.curve_to(F_(u1 - 0.05), y - h + tief, F_(u1 - 0.03), y - h + 0.12 * h, F_(u1), y - h + 0.1 * h)
    cr.line_to(x + w / 2, y - h); cr.close_path(); _f(cr, _t("#fbf6ee", licht)); cr.fill()
    _ell(cr, x, y - h, w / 2, ry); _f(cr, _t("#fdf9f2", licht)); cr.fill_preserve(); kontur(cr, max(1.4, 0.004 * m))
    for i in range(6):                                                                 # Erdbeeren am Rand
        a = i / 6 * 2 * math.pi + 0.3
        ex, ey = x + math.cos(a) * w * 0.38, y - h + math.sin(a) * ry * 0.75
        _ell(cr, ex, ey - 0.008 * m, 0.012 * m, 0.010 * m); _f(cr, _t("#d8343c", licht)); cr.fill_preserve(); kontur(cr, max(1, 0.002 * m))
    out = dict(oben=(x, y - h), teller=(x, y))
    if kerze:
        for k, (dx, zahl) in enumerate(((-0.025, "3"), (0.025, "0"))):
            kx, ky = x + dx * m, y - h - 0.004 * m
            _text(cr, zahl, kx, ky, 0.07 * m, _t("#e8508a", licht), font="Arial Black")
            cr.move_to(kx, ky - 0.052 * m); cr.line_to(kx, ky - 0.064 * m); _f(cr, TINTE); cr.set_line_width(max(1, 0.0025 * m)); cr.stroke()
            if flamme > 0.02:
                fl = 1.0 + 0.12 * math.sin(t * 23 + k * 2) + 0.06 * math.sin(t * 37 + k)
                fx, fy = kx + 0.002 * m * math.sin(t * 17 + k), ky - 0.066 * m
                g = cairo.RadialGradient(fx, fy - 0.01 * m, 0, fx, fy - 0.01 * m, 0.045 * m * flamme)
                g.add_color_stop_rgba(0, 1, 0.85, 0.4, 0.45 * flamme); g.add_color_stop_rgba(1, 1, 0.7, 0.3, 0)
                cr.set_source(g); _ell(cr, fx, fy - 0.01 * m, 0.045 * m, 0.045 * m); cr.fill()
                cr.move_to(fx, fy); cr.curve_to(fx - 0.009 * m, fy - 0.006 * m, fx - 0.004 * m * fl, fy - 0.02 * m * fl, fx, fy - 0.028 * m * fl * flamme)
                cr.curve_to(fx + 0.004 * m * fl, fy - 0.02 * m * fl, fx + 0.009 * m, fy - 0.006 * m, fx, fy)
                _f(cr, (1.0, 0.78, 0.25)); cr.fill()
                out["flamme"] = (fx, fy - 0.015 * m)
    cr.restore()
    return out


def kuchenstueck(cr, mitte, m, licht="abend_innen", winkel=0.0, biss=0.0):
    """Ein Stueck Kuchen (Keil, 8 cm) in der Hand; biss 0..1 = abgebissen (Spitze fehlt)."""
    cr.save(); cr.translate(*mitte); cr.rotate(math.radians(winkel))
    L = 0.085 * m * (1 - 0.45 * biss); hh = 0.05 * m
    cr.move_to(-0.03 * m, -hh / 2); cr.line_to(L - 0.03 * m, -hh * 0.15); cr.line_to(L - 0.03 * m, hh * 0.35); cr.line_to(-0.03 * m, hh / 2)
    cr.close_path(); cr.set_source(_vl(0, -hh, 0, hh, (0, _t("#e8b07a", licht)), (1, _t("#b9784a", licht)))); cr.fill_preserve()
    kontur(cr, max(1.4, 0.004 * m))
    cr.move_to(-0.03 * m, -hh / 2); cr.line_to(L - 0.03 * m, -hh * 0.15); cr.line_to(L - 0.03 * m, -hh * 0.02); cr.line_to(-0.03 * m, -hh * 0.2)
    cr.close_path(); _f(cr, _t("#fbf6ee", licht)); cr.fill()
    if biss > 0.05:
        for i in range(2):
            _ell(cr, L - 0.03 * m, -hh * 0.05 + i * hh * 0.25, 0.008 * m, 0.008 * m); _f(cr, (0, 0, 0, 0)); cr.set_operator(cairo.OPERATOR_CLEAR); cr.fill()
            cr.set_operator(cairo.OPERATOR_OVER)
    cr.restore()


def pfanne(cr, griff, winkel, m, licht="abend_innen", inhalt=1.0, t=0.0):
    """Bratpfanne (26 cm, Stiel 20 cm), von leicht oben. griff = Stielende in der Hand, winkel = Richtung vom Griff zur Pfanne
    (180 = Pfanne links von der Hand). Inhalt: Gemuese-Stuecke, die huepfen. Rueckgabe dict(mitte)."""
    w = math.radians(winkel)
    ux, uy = math.cos(w), math.sin(w)
    L = 0.20 * m
    gx, gy = griff
    ex, ey = gx + ux * L, gy + uy * L * 0.3
    cr.move_to(gx - ux * 0.02 * m, gy); cr.line_to(ex, ey); _rund(cr); _f(cr, TINTE); cr.set_line_width(0.026 * m); cr.stroke()
    cr.move_to(gx - ux * 0.02 * m, gy); cr.line_to(ex, ey); _f(cr, _t("#3a3036", licht)); cr.set_line_width(0.016 * m); cr.stroke()
    R = 0.13 * m
    mx, my = ex + ux * R, ey + 0.01 * m
    _ell(cr, mx, my + 0.02 * m, R, R * 0.38); _f(cr, _t("#2a262e", licht)); cr.fill_preserve(); kontur(cr, max(1.6, 0.005 * m))
    _ell(cr, mx, my, R * 0.92, R * 0.30); _f(cr, _t("#4a4450", licht)); cr.fill()
    if inhalt > 0:
        for i, (dx, dy, f) in enumerate(((-0.05, 0, "#e8643c"), (0.02, -0.01, "#6fc496"), (0.06, 0.008, "#f2c335"), (-0.01, 0.012, "#e8643c"),
                                         (0.04, -0.016, "#6fc496"))):
            hop = max(0.0, math.sin(t * 9 + i * 1.7)) * 0.02 * m
            _ell(cr, mx + dx * m, my + dy * m - hop, 0.014 * m, 0.010 * m); _f(cr, _t(f, licht)); cr.fill_preserve(); kontur(cr, max(1, 0.002 * m))
    _glanz(cr, [(mx - R * 0.7, my - R * 0.18), (mx - R * 0.2, my - R * 0.30)], 0.004 * m, 0.35)
    return dict(mitte=(mx, my))


def pfannenwender(cr, griff, winkel, m, licht="abend_innen"):
    """Holz-Pfannenwender (28 cm). winkel = Richtung vom Griff zum Blatt."""
    w = math.radians(winkel)
    ux, uy = math.cos(w), math.sin(w)
    gx, gy = griff
    a = (gx - ux * 0.04 * m, gy - uy * 0.04 * m); b = (gx + ux * 0.20 * m, gy + uy * 0.20 * m)
    cr.move_to(*a); cr.line_to(*b); _rund(cr); _f(cr, TINTE); cr.set_line_width(0.022 * m); cr.stroke()
    cr.move_to(*a); cr.line_to(*b); _f(cr, _t("#c8945a", licht)); cr.set_line_width(0.013 * m); cr.stroke()
    cr.save(); cr.translate(*b); cr.rotate(w); _rrect(cr, 0, -0.03 * m, 0.08 * m, 0.06 * m, 0.012 * m); cr.restore()
    _f(cr, _t("#c8945a", licht)); cr.fill_preserve(); kontur(cr, max(1.4, 0.004 * m))
    return dict(blatt=(b[0] + ux * 0.04 * m, b[1] + uy * 0.04 * m))


def buch(cr, mitte, m, licht="abend_innen", breite_m=0.30, hoehe_m=0.21, blatt=0.0, neig=0.0):
    """Aufgeschlagenes Buch (Seiten zur Figur, Umschlag dunkelblau zur Kamera sichtbar als Rand). blatt 0..1 = eine Seite wendet."""
    w, h = breite_m * m, hoehe_m * m
    cr.save(); cr.translate(*mitte); cr.rotate(math.radians(neig))
    _rrect(cr, -w / 2 - 0.006 * m, -h / 2 - 0.006 * m, w + 0.012 * m, h + 0.012 * m, 0.006 * m); _f(cr, _t("#2f4a86", licht)); cr.fill_preserve()
    kontur(cr, max(1.6, 0.0045 * m))
    for sg in (-1, 1):
        cr.move_to(0, -h / 2); cr.curve_to(sg * w * 0.2, -h / 2 - 0.012 * m, sg * w * 0.4, -h / 2 - 0.004 * m, sg * w / 2, -h / 2 + 0.002 * m)
        cr.line_to(sg * w / 2, h / 2); cr.curve_to(sg * w * 0.4, h / 2 - 0.006 * m, sg * w * 0.2, h / 2 - 0.012 * m, 0, h / 2); cr.close_path()
        _f(cr, _t("#f6f0e2", licht)); cr.fill_preserve(); kontur(cr, max(1.2, 0.003 * m))
        for i in range(7):
            yy = -h * 0.34 + i * h * 0.1
            cr.move_to(sg * w * 0.06, yy); cr.line_to(sg * w * (0.40 if i % 3 else 0.30), yy)
            _f(cr, TINTE, 0.35); cr.set_line_width(max(1, 0.0022 * m)); cr.stroke()
    if 0.0 < blatt < 1.0:                                  # wendende Seite
        k = math.cos(math.pi * blatt)
        cr.move_to(0, -h / 2); cr.line_to(k * w / 2, -h / 2 - 0.02 * m * math.sin(math.pi * blatt)); cr.line_to(k * w / 2, h / 2)
        cr.line_to(0, h / 2); cr.close_path(); _f(cr, _t("#fbf7ec", licht)); cr.fill_preserve(); kontur(cr, max(1.2, 0.003 * m))
    cr.restore()
    return dict(links=(mitte[0] - w / 2, mitte[1]), rechts=(mitte[0] + w / 2, mitte[1]))


def portemonnaie(cr, mitte, m, licht="abend_innen", offen=0.0, winkel=0.0):
    """Braunes Leder-Portemonnaie (11 x 9 cm). offen 0..1 klappt auf (Scheine schauen heraus)."""
    w, h = 0.11 * m, 0.09 * m
    cr.save(); cr.translate(*mitte); cr.rotate(math.radians(winkel))
    bw = w * (1 + offen)
    if offen > 0.05:
        for i, f in enumerate(("#7fb98a", "#e0a0a8")):
            _rrect(cr, -bw / 2 + 0.01 * m + i * 0.006 * m, -h / 2 - 0.03 * m * offen - i * 0.004 * m, w * 0.9, h * 0.6, 0.003 * m)
            _f(cr, _t(f, licht)); cr.fill_preserve(); kontur(cr, max(1, 0.002 * m))
    _rrect(cr, -bw / 2, -h / 2, bw, h, 0.012 * m)
    cr.set_source(_vl(0, -h / 2, 0, h / 2, (0, _t("#8a5a36", licht)), (1, _t("#5e3a22", licht)))); cr.fill_preserve()
    kontur(cr, max(1.6, 0.0045 * m))
    if offen > 0.05:
        cr.move_to(0, -h / 2 + 0.004 * m); cr.line_to(0, h / 2 - 0.004 * m); _f(cr, TINTE, 0.7); cr.set_line_width(max(1, 0.003 * m)); cr.stroke()
    cr.move_to(-bw / 2 + 0.008 * m, -h / 2 + 0.01 * m); cr.line_to(bw / 2 - 0.008 * m, -h / 2 + 0.01 * m)
    cr.set_dash([0.006 * m, 0.004 * m]); _f(cr, _t("#e8c890", licht)); cr.set_line_width(max(1, 0.002 * m)); cr.stroke(); cr.set_dash([])
    cr.restore()


def scheine(cr, mitte, m, licht="abend_innen", n=3, winkel=0.0, flach=0.0):
    """Ein kleiner Faecher Geldscheine (14 x 7 cm). flach 0..1 = auf der Theke liegend (stark gestaucht)."""
    for i in range(n):
        cr.save(); cr.translate(mitte[0] + i * 0.012 * m, mitte[1] - i * 0.004 * m); cr.rotate(math.radians(winkel + i * 7))
        cr.scale(1, 1 - 0.75 * flach)
        w, h = 0.14 * m, 0.07 * m
        _rrect(cr, -w / 2, -h / 2, w, h, 0.004 * m); _f(cr, _t(("#7fb98a", "#e0a0a8", "#8fb0e0")[i % 3], licht)); cr.fill_preserve()
        kontur(cr, max(1, 0.0025 * m))
        _ell(cr, 0, 0, 0.016 * m, 0.016 * m); _f(cr, TINTE, 0.25); cr.fill()
        cr.restore()


def leine(cr, a, b, m, durchhang=0.10, farbe="#d23b3b"):
    """Hundeleine von a (Hand) nach b (Halsband), haengt durch (durchhang in m)."""
    mx, my = (a[0] + b[0]) / 2, max(a[1], b[1]) + durchhang * m
    cr.move_to(*a); cr.curve_to(a[0] + (mx - a[0]) * 0.7, my, b[0] + (mx - b[0]) * 0.7, my, *b)
    _rund(cr); _f(cr, TINTE); cr.set_line_width(max(2, 0.014 * m)); cr.stroke()
    cr.move_to(*a); cr.curve_to(a[0] + (mx - a[0]) * 0.7, my, b[0] + (mx - b[0]) * 0.7, my, *b)
    _f(cr, farbe); cr.set_line_width(max(1, 0.008 * m)); cr.stroke()


def decke(cr, matrix, farbe=("#6f86b8", "#4a5f8e"), bis=700.0, form=False):
    """Bettdecke ueber der liegenden Figur (im Figurenraum F, matrix = Figur-Matrix): von unter den Fuessen bis 'bis' (F-y, 700 =
    unter den Schultern). Faellt seitlich ueber den Koerper; Falten."""
    f, d = farbe
    cr.save(); cr.transform(matrix)
    if form:      # v7 (keiner01): Decke folgt der Koerperform (Brust breit, Huefte, Beine schmaler), Rand knapp unter dem Kinn
        m = 387.0
        def w(y):
            return 178 if y < 900 else 178 - (y - 900) * 0.11
        p = (f"M {m - 182} {bis} C {m - 190} {bis + 120}, {m - 184} 860, {m - w(900)} 900 C {m - 176} 1050, {m - 150} 1200, {m - 130} 1300 "
             f"C {m - 118} 1400, {m - 112} 1450, {m - 100} 1478 L {m + 100} 1478 C {m + 112} 1450, {m + 118} 1400, {m + 130} 1300 "
             f"C {m + 150} 1200, {m + 176} 1050, {m + w(900)} 900 C {m + 184} 860, {m + 190} {bis + 120}, {m + 182} {bis} "
             f"C {m + 90} {bis - 34}, {m - 90} {bis - 34}, {m - 182} {bis} Z")
        F_ = __import__("kit.figur", fromlist=["pfad"])
        F_.pfad(cr, p)
        g = cairo.LinearGradient(m - 185, 0, m + 185, 0)
        for o, c in ((0, d), (0.35, f), (0.65, f), (1, d)):
            g.add_color_stop_rgb(o, *_hex(c))
        cr.set_source(g); cr.fill_preserve(); _f(cr, TINTE); cr.set_line_width(12); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
        F_.pfad(cr, f"M {m - 178} {bis + 8} C {m - 80} {bis - 18}, {m + 80} {bis - 18}, {m + 178} {bis + 8}")
        _f(cr, "#e8e4dc", 0.85); cr.set_line_width(22); cr.stroke()                                   # umgeschlagener Rand
        for y, k in ((bis + 200, 0.8), (1000, 0.7), (1220, 0.55)):
            F_.pfad(cr, f"M {m - 120 * k} {y} C {m - 40} {y + 26}, {m + 40} {y + 18}, {m + 120 * k} {y + 40}")
            _f(cr, TINTE, 0.3); cr.set_line_width(7); cr.stroke()
        cr.restore()
        return
    p = (f"M 196 {bis} C 186 {bis + 260}, 186 1240, 200 1470 L 672 1470 C 676 1240, 672 {bis + 260}, 668 {bis} "
         f"C 540 {bis - 26}, 330 {bis - 26}, 196 {bis} Z")
    F_ = __import__("kit.figur", fromlist=["pfad"])
    F_.pfad(cr, p)
    g = cairo.LinearGradient(196, 0, 672, 0)
    for o, c in ((0, f), (0.6, f), (1, d)):
        g.add_color_stop_rgb(o, *_hex(c))
    cr.set_source(g); cr.fill_preserve(); _f(cr, TINTE); cr.set_line_width(14); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    F_.pfad(cr, f"M 196 {bis} C 330 {bis + 40}, 540 {bis + 40}, 668 {bis}"); _f(cr, "#f2efe9", 0.9); cr.set_line_width(26); cr.stroke()
    for y in (bis + 180, bis + 380, 1250):
        F_.pfad(cr, f"M 260 {y} C 330 {y + 30}, 420 {y + 20}, 500 {y + 50}"); _f(cr, TINTE, 0.35); cr.set_line_width(7); cr.stroke()
    cr.restore()


# ================================================================== arm01 (12.12.): neue Requisiten
# Alle in Sprite-Pixeln, m = Pixel je Welt-Meter. Rueckgabe: wichtige Punkte (Griffe, Mitte) fuer Meta/Haende.
def funkeln(cr, punkt, g, a=1.0, t=0.0):
    """Glanz-Stern (Gold blitzt): 4 Zacken, dreht und pulsiert leicht. g = Radius px."""
    if a <= 0.01:
        return
    x, y = punkt
    k = g * (0.75 + 0.25 * math.sin(t * 9.0))
    cr.save(); cr.translate(x, y); cr.rotate(0.3 * math.sin(t * 2.0))
    for w, l in ((0, 1.0), (math.pi / 2, 1.0), (math.pi / 4, 0.5), (3 * math.pi / 4, 0.5)):
        cr.save(); cr.rotate(w)
        cr.move_to(-k * l, 0); cr.curve_to(-k * 0.1, -k * 0.08, -k * 0.08, -k * 0.1, 0, -k * l * 0.12)
        cr.line_to(k * l, 0); cr.line_to(0, k * l * 0.12); cr.close_path()
        cr.set_source_rgba(1.0, 0.97, 0.80, a); cr.fill(); cr.restore()
    g2 = cairo.RadialGradient(0, 0, 0, 0, 0, k * 0.6)
    g2.add_color_stop_rgba(0, 1, 1, 0.9, a); g2.add_color_stop_rgba(1, 1, 0.9, 0.5, 0)
    cr.set_source(g2); cr.arc(0, 0, k * 0.6, 0, PI2); cr.fill()
    cr.restore()


def lenkrad(cr, mitte, m, licht="tag", r_m=0.17, dreh=0.0):
    """Lenkrad des Cabrios (fast frontal gesehen): Lederkranz, drei Speichen, Nabe mit Goldlogo. dreh = Lenkwinkel Grad."""
    x, y = mitte
    r = r_m * m
    w = 0.032 * m
    cr.save(); cr.translate(x, y); cr.scale(1.0, 0.94); cr.rotate(math.radians(dreh))
    for wi in (90, 210, 330):                                  # Speichen
        a_ = math.radians(wi)
        cr.move_to(0, 0); cr.line_to(math.cos(a_) * r * 0.92, math.sin(a_) * r * 0.92)
        _rund(cr); _f(cr, TINTE); cr.set_line_width(w * 0.95); cr.stroke()
        cr.move_to(0, 0); cr.line_to(math.cos(a_) * r * 0.9, math.sin(a_) * r * 0.9)
        _f(cr, _t("#5a5866", licht)); cr.set_line_width(w * 0.6); cr.stroke()
    cr.new_sub_path(); cr.arc(0, 0, r, 0, PI2)
    _f(cr, TINTE); cr.set_line_width(w * 1.35); cr.stroke()
    cr.new_sub_path(); cr.arc(0, 0, r, 0, PI2)
    _f(cr, _t("#2c2832", licht)); cr.set_line_width(w * 0.95); cr.stroke()
    cr.new_sub_path(); cr.arc(0, 0, r, math.radians(200), math.radians(300))
    cr.set_source_rgba(1, 1, 1, 0.35); cr.set_line_width(w * 0.25); cr.stroke()
    _ell(cr, 0, 0, r * 0.26, r * 0.26); _f(cr, _t("#3a3844", licht)); cr.fill_preserve(); kontur(cr, max(1.5, 0.004 * m))
    _ell(cr, 0, 0, r * 0.11, r * 0.11); _f(cr, _t("#e2b33c", licht)); cr.fill()
    cr.restore()
    return dict(mitte=(x, y), radius=r)


def hummer_teller(cr, mitte, m, licht="villa", neig=0.0):
    """Goldteller (0,36 m) mit rotem Hummer (Scheren, Schwanzfaecher, Fuehler), leicht von oben."""
    x, y = mitte
    w = 0.36 * m
    ow = max(1.5, 0.004 * m)
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(neig))
    _ell(cr, 0, 0.01 * m, w / 2, w * 0.17)
    cr.set_source(_vl(-w / 2, 0, w / 2, 0, (0, _t("#b8862a", licht)), (0.4, _t("#f6d76e", licht)), (0.7, _t("#e2b33c", licht)),
                      (1, _t("#a8781e", licht))))
    cr.fill_preserve(); kontur(cr, ow)
    _ell(cr, 0, 0.004 * m, w * 0.36, w * 0.11); _f(cr, _t("#f0cf6a", licht)); cr.fill()
    rot, dk = _t("#e0442e", licht), _t("#a82a1c", licht)
    L = 0.27 * m
    for i in range(5):                                         # Panzer-Segmente (Schwanz nach rechts)
        sx = -L * 0.05 + i * L * 0.11
        _ell(cr, sx, -0.02 * m, L * 0.075, 0.035 * m - i * 0.002 * m)
        cr.set_source(_vl(0, -0.05 * m, 0, 0.02 * m, (0, rot), (1, dk))); cr.fill_preserve(); kontur(cr, ow * 0.8)
    cr.move_to(L * 0.50, -0.02 * m); cr.line_to(L * 0.66, -0.06 * m); cr.line_to(L * 0.70, -0.02 * m); cr.line_to(L * 0.66, 0.02 * m)
    cr.close_path(); _f(cr, rot); cr.fill_preserve(); kontur(cr, ow * 0.8)
    _ell(cr, -L * 0.20, -0.03 * m, L * 0.15, 0.045 * m)          # Kopf/Brust
    cr.set_source(_vl(0, -0.07 * m, 0, 0.02 * m, (0, rot), (1, dk))); cr.fill_preserve(); kontur(cr, ow)
    for sg in (-1, 1):                                         # Scheren
        cx, cy = -L * 0.45, -0.03 * m + sg * 0.045 * m
        cr.move_to(-L * 0.28, -0.03 * m); cr.line_to(cx + 0.03 * m, cy); _f(cr, dk); cr.set_line_width(0.014 * m); cr.stroke()
        _ell(cr, cx, cy, 0.045 * m, 0.024 * m); _f(cr, rot); cr.fill_preserve(); kontur(cr, ow * 0.8)
        cr.move_to(cx - 0.045 * m, cy); cr.line_to(cx - 0.015 * m, cy + sg * 0.004 * m); _f(cr, TINTE); cr.set_line_width(ow); cr.stroke()
    for sg in (-1, 1):                                         # Fuehler
        cr.move_to(-L * 0.32, -0.05 * m); cr.curve_to(-L * 0.6, -0.12 * m, -L * 0.8, -0.06 * m + sg * 0.03 * m, -L * 0.95, -0.10 * m + sg * 0.05 * m)
        _f(cr, dk); cr.set_line_width(max(1.2, 0.003 * m)); cr.stroke()
    _ell(cr, -L * 0.28, -0.055 * m, 0.006 * m, 0.006 * m); _f(cr, TINTE); cr.fill()
    _glanz(cr, [(-L * 0.25, -0.06 * m), (L * 0.2, -0.05 * m)], 0.004 * m, 0.5)
    for dx in (-0.12, 0.13):                                   # Zitronenscheiben
        _ell(cr, dx * m, 0.025 * m, 0.022 * m, 0.012 * m); _f(cr, _t("#f6e05a", licht)); cr.fill_preserve(); kontur(cr, ow * 0.6)
    cr.restore()
    return dict(mitte=(x, y), breite=w)


def geschenk(cr, mitte, m, licht="villa", groesse_m=0.30, winkel=0.0, farbe=("#3f72cf", "#2a4f99"), band="#f2c94c"):
    """Geschenkkarton mit Band und Schleife (Vorderseite + Deckel von oben). Rueckgabe dict(mitte, links, rechts)."""
    x, y = mitte
    a = groesse_m * m
    ow = max(1.5, 0.005 * m)
    f, d = farbe
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(winkel))
    cr.move_to(-a / 2, -a / 2); cr.line_to(-a / 2 + a * 0.18, -a / 2 - a * 0.18); cr.line_to(a / 2 + a * 0.18, -a / 2 - a * 0.18)
    cr.line_to(a / 2, -a / 2); cr.close_path(); _f(cr, _t(f, licht, 1.1)); cr.fill_preserve(); kontur(cr, ow)
    cr.rectangle(-a / 2, -a / 2, a, a); cr.set_source(_vl(-a / 2, 0, a / 2, 0, (0, _t(d, licht)), (0.5, _t(f, licht)), (1, _t(d, licht))))
    cr.fill_preserve(); kontur(cr, ow)
    cr.rectangle(-a * 0.07, -a / 2, a * 0.14, a); _f(cr, _t(band, licht)); cr.fill()
    cr.move_to(-a * 0.07 + a * 0.09, -a / 2 - a * 0.09); cr.line_to(a * 0.07 + a * 0.09, -a / 2 - a * 0.09)
    _f(cr, _t(band, licht)); cr.set_line_width(a * 0.10); cr.stroke()
    for sg in (-1, 1):
        cr.save(); cr.translate(a * 0.09, -a / 2 - a * 0.12); cr.rotate(sg * 0.6)
        _ell(cr, sg * a * 0.12, 0, a * 0.13, a * 0.07); _f(cr, _t(band, licht)); cr.fill_preserve(); kontur(cr, ow * 0.8); cr.restore()
    _ell(cr, a * 0.09, -a / 2 - a * 0.12, a * 0.05, a * 0.04); _f(cr, _t(band, licht, 0.85)); cr.fill_preserve(); kontur(cr, ow * 0.8)
    cr.restore()
    c, s_ = math.cos(math.radians(winkel)), math.sin(math.radians(winkel))
    return dict(mitte=(x, y), links=(x - c * a / 2, y - s_ * a / 2), rechts=(x + c * a / 2, y + s_ * a / 2))


def gluehbirne(cr, mitte, m, an=1.0, t=0.0, groesse_m=0.22):
    """Gluehbirne ueber dem Kopf (Idee): Glaskolben, Gewinde, bei an > 0 gelb mit Schein und Strahlen."""
    x, y = mitte
    g = groesse_m * m
    ow = max(1.5, 0.006 * m)
    if an > 0.02:
        r = g * (1.3 + 0.08 * math.sin(t * 8))
        gr = cairo.RadialGradient(x, y, 0, x, y, r)
        gr.add_color_stop_rgba(0, 1, 0.95, 0.55, 0.75 * an); gr.add_color_stop_rgba(1, 1, 0.9, 0.4, 0)
        cr.set_source(gr); cr.arc(x, y, r, 0, PI2); cr.fill()
        for k in range(8):
            w = -math.pi / 2 + (k - 3.5) * 0.42
            if abs(k - 3.5) > 3:
                continue
            cr.move_to(x + math.cos(w) * g * 0.75, y + math.sin(w) * g * 0.75)
            cr.line_to(x + math.cos(w) * g * (1.05 + 0.1 * an), y + math.sin(w) * g * (1.05 + 0.1 * an))
            _rund(cr); cr.set_source_rgba(1, 0.85, 0.2, an); cr.set_line_width(g * 0.07); cr.stroke()
    cr.move_to(x - g * 0.18, y + g * 0.30)
    cr.curve_to(x - g * 0.22, y + g * 0.10, x - g * 0.48, y - g * 0.02, x - g * 0.46, y - g * 0.26)
    cr.curve_to(x - g * 0.44, y - g * 0.62, x + g * 0.44, y - g * 0.62, x + g * 0.46, y - g * 0.26)
    cr.curve_to(x + g * 0.48, y - g * 0.02, x + g * 0.22, y + g * 0.10, x + g * 0.18, y + g * 0.30); cr.close_path()
    k = an
    _f(cr, (0.86 + 0.14 * k, 0.88 + 0.10 * k, 0.92 - 0.45 * k)); cr.fill_preserve(); kontur(cr, ow)
    cr.move_to(x - g * 0.08, y + g * 0.28); cr.line_to(x - g * 0.04, y - g * 0.10); cr.line_to(x + g * 0.04, y - g * 0.02)
    cr.line_to(x + g * 0.08, y + g * 0.28); _f(cr, (0.55 + 0.4 * k, 0.45 + 0.3 * k, 0.2)); cr.set_line_width(ow * 0.6); cr.stroke()
    for i in range(3):
        _rrect(cr, x - g * 0.19, y + g * (0.30 + i * 0.075), g * 0.38, g * 0.07, g * 0.03)
        _f(cr, "#9a96a2" if i % 2 == 0 else "#bdb9c4"); cr.fill_preserve(); kontur(cr, ow * 0.5)
    _ell(cr, x, y + g * 0.56, g * 0.08, g * 0.04); _f(cr, TINTE); cr.fill()
    _glanz(cr, [(x - g * 0.30, y - g * 0.30), (x - g * 0.18, y - g * 0.45)], g * 0.05, 0.8)


def rollkoffer(cr, griff, boden_y, m, licht="tag", richtung=-1, hoehe_m=0.85, breite_m=0.58, abstand_m=1.0):
    """Riesiger Rollkoffer (gold-weiss, Designer), gezogen: Raeder am Boden 'abstand_m' hinter der Hand (richtung -1 = links im Bild),
    Koffer kippt zur Hand, Teleskopgriff von der Kofferoberkante bis in die Hand. Rueckgabe dict(rad, oben, griff)."""
    hx, hy = griff
    wx, wy = hx + richtung * abstand_m * m, boden_y - 0.05 * m
    dx, dy = hx - wx, hy - wy
    L = math.hypot(dx, dy) or 1.0
    ux, uy = dx / L, dy / L
    H_, B_ = hoehe_m * m, breite_m * m
    ow = max(1.5, 0.005 * m)
    ang = math.atan2(uy, ux)
    cr.save(); cr.translate(wx, wy); cr.rotate(ang + math.pi / 2)        # lokale y nach unten = vom Koffer weg; Achse = -y
    # Rad
    for k in (-1, 1):
        _ell(cr, k * B_ * 0.16, 0.0, 0.045 * m, 0.045 * m); _f(cr, "#2a2630"); cr.fill_preserve(); kontur(cr, ow * 0.6)
    _rrect(cr, -B_ / 2 * 0.62, -H_ - 0.01 * m, B_ * 0.62, H_, 0.05 * m)
    cr.set_source(_vl(-B_ / 2, 0, B_ / 2, 0, (0, _t("#cfc6b0", licht)), (0.5, _t("#f4efe2", licht)), (1, _t("#bdb39c", licht))))
    cr.fill_preserve(); kontur(cr, ow)
    for k in (-0.18, 0.0, 0.18):                              # Rillen
        cr.move_to(k * B_, -H_ + 0.05 * m); cr.line_to(k * B_, -0.06 * m); _f(cr, _t("#b8ae96", licht)); cr.set_line_width(ow); cr.stroke()
    for yy in (-H_ * 0.35, -H_ * 0.72):                        # Goldecken/-Logo
        _ell(cr, 0, yy, 0.03 * m, 0.03 * m); _f(cr, _t("#e2b33c", licht)); cr.fill_preserve(); kontur(cr, ow * 0.6)
    # Teleskopgriff
    gl = L - H_
    for k in (-1, 1):
        cr.move_to(k * 0.05 * m, -H_); cr.line_to(k * 0.05 * m, -H_ - gl + 0.02 * m)
        _f(cr, TINTE); cr.set_line_width(0.018 * m); cr.stroke()
        cr.move_to(k * 0.05 * m, -H_); cr.line_to(k * 0.05 * m, -H_ - gl + 0.02 * m)
        _f(cr, "#a9a6b2"); cr.set_line_width(0.009 * m); cr.stroke()
    _rrect(cr, -0.075 * m, -H_ - gl - 0.012 * m, 0.15 * m, 0.03 * m, 0.012 * m); _f(cr, "#2a2630"); cr.fill()
    cr.restore()
    return dict(rad=(wx, wy), oben=(wx + ux * H_, wy + uy * H_), griff=(hx, hy), winkel=math.degrees(ang))


def korb(cr, mitte_oben, m, licht="tag", breite_m=0.44, handy=False, t=0.0):
    """Weidenkorb (Flechtmuster), Henkel an beiden Seiten. handy=True: das Handy liegt darin (schaut heraus).
    Rueckgabe dict(griff_l, griff_r, oeffnung)."""
    x, y = mitte_oben
    b = breite_m * m
    h = 0.24 * m
    ow = max(1.5, 0.005 * m)
    hell, dunkel = _t("#d9a35a", licht), _t("#a8742e", licht)
    _ell(cr, x, y, b / 2, b * 0.12); _f(cr, _t("#5a3a1e", licht)); cr.fill()
    if handy:
        cr.save(); cr.translate(x + b * 0.08, y - 0.03 * m); cr.rotate(math.radians(-18))
        _rrect(cr, -0.04 * m, -0.075 * m, 0.08 * m, 0.15 * m, 0.012 * m); _f(cr, "#1c1a24"); cr.fill_preserve(); kontur(cr, ow * 0.7)
        _rrect(cr, -0.032 * m, -0.066 * m, 0.064 * m, 0.13 * m, 0.008 * m); _f(cr, "#26283a"); cr.fill()
        cr.restore()
    cr.move_to(x - b / 2, y); cr.line_to(x - b * 0.40, y + h); cr.curve_to(x - b * 0.2, y + h + 0.02 * m, x + b * 0.2, y + h + 0.02 * m, x + b * 0.40, y + h)
    cr.line_to(x + b / 2, y); cr.curve_to(x + b * 0.2, y + b * 0.12, x - b * 0.2, y + b * 0.12, x - b / 2, y); cr.close_path()
    pfad = cr.copy_path()
    cr.set_source(_vl(x - b / 2, 0, x + b / 2, 0, (0, dunkel), (0.4, hell), (1, dunkel))); cr.fill()
    cr.save(); cr.append_path(pfad); cr.clip()
    for i in range(7):
        yy = y + 0.02 * m + i * h / 6.5
        for j in range(12):
            xx = x - b / 2 + j * b / 11 + (i % 2) * b / 22
            _ell(cr, xx, yy, b / 26, h / 18); _f(cr, hell if (i + j) % 2 else dunkel); cr.fill()
    cr.restore()
    cr.append_path(pfad); kontur(cr, ow)
    _ell(cr, x, y, b / 2, b * 0.12); _f(cr, hell); cr.set_line_width(0.02 * m); cr.stroke()
    _ell(cr, x, y, b / 2, b * 0.12); kontur(cr, ow * 0.6)
    gl, gr = (x - b / 2 - 0.02 * m, y + 0.05 * m), (x + b / 2 + 0.02 * m, y + 0.05 * m)
    for (gx, gy), sg in ((gl, -1), (gr, 1)):
        cr.new_sub_path(); cr.arc(gx - sg * 0.01 * m, gy, 0.035 * m, 0, PI2); _f(cr, dunkel); cr.set_line_width(0.016 * m); cr.stroke()
    return dict(griff_l=gl, griff_r=gr, oeffnung=(x, y))


def eimer(cr, griff, m, licht="tag", t=0.0, wasser=0.85, schwapp=0.0, breite_m=0.28, hoehe_m=0.30, spritzer=0.0):
    """Zinkeimer am Buegel (griff = Hand), Wasser schwappt (schwapp -1..1), spritzer 0..1 = Tropfen fliegen heraus."""
    gx, gy = griff
    b, h = breite_m * m, hoehe_m * m
    ow = max(1.5, 0.005 * m)
    ry = gy + 0.13 * m                                         # Eimerrand
    cr.move_to(gx - b / 2, ry); cr.curve_to(gx - b / 2, gy - 0.02 * m, gx + b / 2, gy - 0.02 * m, gx + b / 2, ry)   # Buegel
    _f(cr, TINTE); cr.set_line_width(max(2, 0.009 * m)); cr.stroke()
    cr.move_to(gx - b / 2, ry); cr.line_to(gx - b * 0.38, ry + h); cr.curve_to(gx - b * 0.2, ry + h + 0.02 * m, gx + b * 0.2, ry + h + 0.02 * m, gx + b * 0.38, ry + h)
    cr.line_to(gx + b / 2, ry); cr.close_path()
    cr.set_source(_vl(gx - b / 2, 0, gx + b / 2, 0, (0, _t("#8d939e", licht)), (0.45, _t("#d7dbe2", licht)), (1, _t("#7c818c", licht))))
    cr.fill_preserve(); kontur(cr, ow)
    for k in (0.3, 0.7):
        cr.move_to(gx - b * (0.5 - 0.12 * k), ry + h * k); cr.line_to(gx + b * (0.5 - 0.12 * k), ry + h * k)
        _f(cr, _t("#6c717c", licht)); cr.set_line_width(ow * 0.7); cr.stroke()
    _ell(cr, gx, ry, b / 2, b * 0.11); _f(cr, _t("#5b616c", licht)); cr.fill()
    cr.save(); _ell(cr, gx, ry, b / 2 * 0.94, b * 0.10); cr.clip()
    wy = ry + (1 - wasser) * 0.04 * m
    cr.move_to(gx - b, wy + schwapp * 0.03 * m); cr.line_to(gx + b, wy - schwapp * 0.03 * m); cr.line_to(gx + b, ry + b); cr.line_to(gx - b, ry + b)
    cr.close_path(); _f(cr, _t("#6fb6e8", licht)); cr.fill()
    _glanz(cr, [(gx - b * 0.25, wy + 0.004 * m), (gx + b * 0.05, wy)], 0.004 * m, 0.7)
    cr.restore()
    _ell(cr, gx, ry, b / 2, b * 0.11); kontur(cr, ow * 0.8)
    for k in (-1, 1):
        _ell(cr, gx + k * b / 2, ry + 0.004 * m, 0.008 * m, 0.008 * m); _f(cr, TINTE); cr.fill()
    if spritzer > 0.02:
        for i in range(4):
            q = ((t * 1.6 + i * 0.27) % 1.0)
            sx = gx + (i - 1.5) * b * 0.25 + (i - 1.5) * q * 0.08 * m
            sy = ry - q * 0.10 * m + q * q * 0.16 * m
            _ell(cr, sx, sy, 0.008 * m, 0.011 * m); cr.set_source_rgba(0.55, 0.78, 0.98, spritzer * (1 - q)); cr.fill()
    return dict(rand=(gx, ry), boden=(gx, ry + h))


def tropfen(cr, x, y, g, a=1.0):
    """Schweisstropfen (wie das Kit: hellblau mit Kontur). g = Groesse (1 = 60 px hoch)."""
    cr.save(); cr.translate(x, y); cr.scale(g, g)
    cr.move_to(0, -34); cr.curve_to(22, -4, 24, 22, 0, 26); cr.curve_to(-24, 22, -22, -4, 0, -34); cr.close_path()
    cr.set_source_rgba(0.44, 0.71, 0.95, a); cr.fill_preserve(); cr.set_source_rgba(0.17, 0.37, 0.61, a); cr.set_line_width(6); cr.stroke()
    cr.move_to(-8, -6); cr.line_to(-3, -18); cr.set_source_rgba(1, 1, 1, 0.8 * a); cr.set_line_width(5); cr.stroke()
    cr.restore()


def schweiss_spritzer(cr, kopf, r, t=0.0, staerke=1.0, s=1.0):
    """Uebertriebene Schweisstropfen: spritzen in Boegen vom Kopf weg (Zyklus 0,7 s), zwei kleben auf der Stirn. kopf = Kopfmitte px,
    r = Kopfradius px, s = Figurenmassstab."""
    kx, ky = kopf
    n = int(4 + 4 * staerke)
    for i in range(n):
        q = (t / 0.7 + i / n) % 1.0
        sg = -1 if i % 2 else 1
        w = -math.pi / 2 + sg * (0.5 + 0.35 * (i % 3))
        d = r * (1.05 + 0.9 * q)
        x = kx + math.cos(w) * d
        y = ky + math.sin(w) * d + (q * q) * r * 0.9
        tropfen(cr, x, y, 0.55 * s * (1 - 0.3 * q) / 0.5 * 0.5, a=staerke * (1 - q ** 3))


def tablett(cr, mitte, m, licht="villa", neig=0.0, inhalt="glas"):
    """Silbernes Tablett (oval, 0,46 m) leicht von oben, mit Glas Orangensaft (inhalt 'glas') oder leer."""
    x, y = mitte
    w = 0.46 * m
    ow = max(1.5, 0.005 * m)
    cr.save(); cr.translate(x, y); cr.rotate(math.radians(neig))
    _ell(cr, 0, 0.012 * m, w / 2, w * 0.13); _f(cr, _t("#8e929c", licht)); cr.fill_preserve(); kontur(cr, ow)
    _ell(cr, 0, 0, w / 2, w * 0.13)
    cr.set_source(_vl(-w / 2, 0, w / 2, 0, (0, _t("#b9bdc6", licht)), (0.45, _t("#f2f4f7", licht)), (1, _t("#a6aab4", licht))))
    cr.fill_preserve(); kontur(cr, ow)
    _ell(cr, 0, 0, w * 0.40, w * 0.09); _f(cr, _t("#dfe2e8", licht)); cr.fill()
    if inhalt == "glas":
        gx, gy = 0.05 * m, -0.005 * m
        cr.move_to(gx - 0.035 * m, gy - 0.14 * m); cr.line_to(gx - 0.028 * m, gy); cr.line_to(gx + 0.028 * m, gy); cr.line_to(gx + 0.035 * m, gy - 0.14 * m)
        cr.close_path(); cr.set_source_rgba(0.9, 0.95, 1.0, 0.55); cr.fill_preserve(); kontur(cr, ow * 0.7)
        cr.move_to(gx - 0.032 * m, gy - 0.10 * m); cr.line_to(gx - 0.028 * m, gy - 0.004 * m); cr.line_to(gx + 0.028 * m, gy - 0.004 * m)
        cr.line_to(gx + 0.032 * m, gy - 0.10 * m); cr.close_path(); _f(cr, _t("#f39a2a", licht)); cr.fill()
        _glanz(cr, [(gx - 0.02 * m, gy - 0.12 * m), (gx - 0.018 * m, gy - 0.03 * m)], 0.005 * m, 0.7)
    cr.restore()
    return dict(mitte=(x, y))


def tuete(cr, griff, m, licht="villa", winkel=0.0, steht=False):
    """Papier-Einkaufstuete mit Henkeln (haengt an der Hand = griff; steht=True: griff = Bodenmitte), Baguette und Salat schauen heraus,
    Aufdruck 'MARKT'. Rueckgabe dict(boden)."""
    gx, gy = griff
    b, h = 0.30 * m, 0.38 * m
    ow = max(1.5, 0.005 * m)
    cr.save()
    if steht:
        cr.translate(gx, gy - h - 0.10 * m)
    else:
        cr.translate(gx, gy)
    cr.rotate(math.radians(winkel))
    top = 0.10 * m
    for k in (-1, 1):                                          # Henkel
        cr.move_to(k * b * 0.28, top); cr.curve_to(k * b * 0.28, -0.01 * m, k * 0.01 * m, -0.02 * m, 0, 0)
        _f(cr, _t("#a8742e", licht)); cr.set_line_width(max(2, 0.008 * m)); cr.stroke()
    cr.save(); cr.translate(-b * 0.18, top); cr.rotate(-0.25)                                    # Baguette
    _rrect(cr, -0.025 * m, -0.16 * m, 0.05 * m, 0.24 * m, 0.024 * m); _f(cr, _t("#d9a35a", licht)); cr.fill_preserve(); kontur(cr, ow * 0.7)
    for k in range(3):
        cr.move_to(-0.015 * m, -0.12 * m + k * 0.05 * m); cr.line_to(0.015 * m, -0.135 * m + k * 0.05 * m)
        _f(cr, _t("#a8742e", licht)); cr.set_line_width(ow * 0.6); cr.stroke()
    cr.restore()
    for k in range(4):                                         # Salat
        _ell(cr, b * 0.08 + k * 0.03 * m, top - 0.03 * m - (k % 2) * 0.02 * m, 0.04 * m, 0.035 * m)
        _f(cr, _t("#6fbf4a", licht)); cr.fill_preserve(); kontur(cr, ow * 0.5)
    cr.rectangle(-b / 2, top, b, h); cr.set_source(_vl(-b / 2, 0, b / 2, 0, (0, _t("#b8875a", licht)), (0.5, _t("#d9ae7e", licht)),
                                                       (1, _t("#a87a4e", licht)))); cr.fill_preserve(); kontur(cr, ow)
    cr.move_to(-b / 2, top + 0.025 * m); cr.line_to(b / 2, top + 0.025 * m); _f(cr, _t("#a87a4e", licht)); cr.set_line_width(ow); cr.stroke()
    _text(cr, "MARKT", 0, top + h * 0.6, 0.05 * m, _t("#3f8a5a", licht), font="Arial")
    cr.restore()
    boden = (gx, gy - 0.0) if steht else (gx, gy + top + h)
    return dict(boden=boden)


def samtkissen(cr, mitte_unten, m, licht="villa", breite_m=0.70):
    """Rotes Samtkissen mit Goldkordel und Quasten (Pudel liegt darauf). Rueckgabe dict(oben) = Liegeflaeche."""
    x, y = mitte_unten
    b, h = breite_m * m, 0.12 * m
    ow = max(1.5, 0.005 * m)
    cr.move_to(x - b / 2, y - h * 0.3); cr.curve_to(x - b / 2, y - h * 1.2, x + b / 2, y - h * 1.2, x + b / 2, y - h * 0.3)
    cr.curve_to(x + b / 2, y + h * 0.15, x - b / 2, y + h * 0.15, x - b / 2, y - h * 0.3); cr.close_path()
    cr.set_source(_vl(0, y - h, 0, y, (0, _t("#c23a4e", licht)), (0.5, _t("#9e2238", licht)), (1, _t("#6e1426", licht))))
    cr.fill_preserve(); kontur(cr, ow)
    cr.move_to(x - b / 2, y - h * 0.3); cr.curve_to(x - b * 0.2, y - h * 0.15, x + b * 0.2, y - h * 0.15, x + b / 2, y - h * 0.3)
    _f(cr, _t("#e2b33c", licht)); cr.set_line_width(0.012 * m); cr.stroke()
    for sg in (-1, 1):
        qx, qy = x + sg * b / 2, y - h * 0.3
        cr.move_to(qx, qy); cr.line_to(qx + sg * 0.03 * m, qy + 0.05 * m); _f(cr, _t("#e2b33c", licht)); cr.set_line_width(0.02 * m); cr.stroke()
    _glanz(cr, [(x - b * 0.3, y - h * 0.85), (x + b * 0.1, y - h * 0.95)], 0.006 * m, 0.35)
    return dict(oben=(x, y - h * 0.9))


def wasser_linie(cr, x0, x1, y, m, t=0.0, spritzer=0.5):
    """Wasseroberflaeche um eine schwimmende Figur: Ring-Wellen + Spritzer (die Figur ist darunter abgeschnitten)."""
    for k in range(3):
        q = (t * 0.8 + k / 3) % 1.0
        w = (x1 - x0) * (0.55 + 0.6 * q)
        _ell(cr, (x0 + x1) / 2, y, w / 2, 0.03 * m * (1 + q))
        cr.set_source_rgba(1, 1, 1, 0.55 * (1 - q)); cr.set_line_width(max(1.5, 0.006 * m)); cr.stroke()
    _ell(cr, (x0 + x1) / 2, y, (x1 - x0) * 0.42, 0.022 * m); cr.set_source_rgba(0.55, 0.80, 0.95, 0.65); cr.fill()
    for i in range(int(6 * spritzer)):
        q = (t * 1.3 + i * 0.19) % 1.0
        sx = x0 + (x1 - x0) * (0.1 + 0.8 * ((i * 0.37) % 1.0))
        sy = y - math.sin(math.pi * q) * 0.25 * m
        _ell(cr, sx, sy, 0.012 * m, 0.016 * m); cr.set_source_rgba(0.65, 0.86, 1.0, 0.9 * (1 - q)); cr.fill()


# ------------------------------------------------------------------ Riesen-Karotte (eigenes Sprite, gleiche Geometrie wie die Figuren)
def zeichne_karotte(zustand, ziel_png=None, surface=None):
    """Riesige Karotte (1,1 m lang, Uebertreibung) im Gemuesebeet: u 0..1 = wie weit sie aus der Erde gezogen ist (0: nur Kopf und
    Kraut, 1: ganz draussen und leicht angehoben), t (Kraut wippt, Erdkruemel fliegen bei u 0,5..0,9), spiegel, licht.
    Flaeche 1620 x 1500, Fusspunkt (810, 1370) = Erdoberflaeche in der Mitte des Lochs, 575,6 px je Meter.
    Meta: griff (Krautansatz, hier greifen die Haende), spitze, oben, loch."""
    B_, H_ = 1620, 1500
    FX, FY = 810.0, 1370.0
    m = 0.85 * 1185.0 / 1.75
    z = dict(zustand)
    u = max(0.0, min(1.0, float(z.get("u", 0.0))))
    t = float(z.get("t", 0.0))
    licht = z.get("licht", "tag")
    sf = surface or cairo.ImageSurface(cairo.FORMAT_ARGB32, B_, H_)
    cr = cairo.Context(sf)
    if z.get("spiegel"):
        cr.translate(2 * FX, 0); cr.scale(-1, 1)
    L, Bk = 1.10 * m, 0.36 * m
    hub = (-0.08 + 1.18 * u) * L if u < 0.95 else L * 1.04 + 0.05 * m * math.sin(t * 6)
    oben_y = FY - hub + L * 0.0                               # Oberkante der Ruebe
    wipp = math.radians(4 * math.sin(t * 5))
    # Loch / Erde
    _ell(cr, FX, FY + 0.01 * m, Bk * 0.8, 0.07 * m); _f(cr, _t("#5a3a24", licht)); cr.fill()
    # Ruebe (nur ueber der Erde sichtbar)
    cr.save(); cr.rectangle(0, 0, B_, FY + 0.005 * m); cr.clip()
    cr.translate(FX, oben_y); cr.rotate(wipp * 0.3)
    cr.move_to(-Bk / 2, 0); cr.curve_to(-Bk / 2, L * 0.35, -Bk * 0.15, L * 0.8, 0, L)
    cr.curve_to(Bk * 0.15, L * 0.8, Bk / 2, L * 0.35, Bk / 2, 0); cr.curve_to(Bk * 0.25, -0.04 * m, -Bk * 0.25, -0.04 * m, -Bk / 2, 0)
    cr.close_path()
    cr.set_source(_vl(-Bk / 2, 0, Bk / 2, 0, (0, _t("#c8561e", licht)), (0.4, _t("#f08a2e", licht)), (1, _t("#b44a18", licht))))
    cr.fill_preserve(); kontur(cr, max(2, 0.006 * m))
    for k in range(1, 7):
        yy = L * k / 8
        w = Bk / 2 * (1 - (k / 8) ** 1.6)
        cr.move_to(-w * 0.8, yy); cr.curve_to(-w * 0.3, yy + 0.01 * m, -w * 0.1, yy + 0.01 * m, -w * 0.05, yy)
        _f(cr, _t("#a8401a", licht)); cr.set_line_width(max(1.5, 0.004 * m)); cr.stroke()
    _glanz(cr, [(Bk * 0.25, L * 0.08), (Bk * 0.18, L * 0.4)], 0.008 * m, 0.45)
    cr.restore()
    # Kraut
    kx, ky = FX, oben_y - 0.01 * m
    for i, (w, l) in enumerate(((-0.55, 0.55), (-0.25, 0.70), (0.0, 0.78), (0.28, 0.68), (0.55, 0.52))):
        a_ = -math.pi / 2 + w + wipp
        ex, ey = kx + math.cos(a_) * l * 0.62 * m, ky + math.sin(a_) * l * 0.62 * m
        cr.move_to(kx, ky); cr.curve_to(kx + math.cos(a_) * 0.15 * m, ky + math.sin(a_) * 0.2 * m, ex - 0.03 * m, ey + 0.08 * m, ex, ey)
        _f(cr, TINTE); cr.set_line_width(0.03 * m); cr.stroke()
        cr.move_to(kx, ky); cr.curve_to(kx + math.cos(a_) * 0.15 * m, ky + math.sin(a_) * 0.2 * m, ex - 0.03 * m, ey + 0.08 * m, ex, ey)
        _f(cr, _t("#4fa03a", licht)); cr.set_line_width(0.018 * m); cr.stroke()
        for j in range(3):
            q = 0.45 + j * 0.2
            lx, ly = kx + (ex - kx) * q, ky + (ey - ky) * q
            for sg in (-1, 1):
                _ell(cr, lx + sg * 0.035 * m, ly, 0.04 * m, 0.022 * m); _f(cr, _t("#6fbf4a", licht)); cr.fill_preserve(); kontur(cr, 1.5)
    # Erdwall vorn + Kruemel
    cr.move_to(FX - Bk * 0.95, FY + 0.02 * m); cr.curve_to(FX - Bk * 0.6, FY - 0.06 * m, FX + Bk * 0.6, FY - 0.06 * m, FX + Bk * 0.95, FY + 0.02 * m)
    cr.close_path(); _f(cr, _t("#7a5236", licht)); cr.fill_preserve(); kontur(cr, max(1.5, 0.004 * m))
    if 0.45 < u < 0.95:
        st = math.sin(math.pi * (u - 0.45) / 0.5)
        for i in range(9):
            q = (t * 1.5 + i * 0.13) % 1.0
            sx = FX + (i - 4) * 0.06 * m * (0.5 + q)
            sy = FY - 0.05 * m - math.sin(math.pi * q) * 0.35 * m * st
            _ell(cr, sx, sy, 0.014 * m, 0.012 * m); _f(cr, _t("#6a4228", licht), 0.95); cr.fill()
    sf.flush()
    if ziel_png:
        from pathlib import Path
        Path(ziel_png).parent.mkdir(parents=True, exist_ok=True)
        sf.write_to_png(str(ziel_png))
    S = (lambda x, y: [round(2 * FX - x if z.get("spiegel") else x, 1), round(y, 1)])
    return {"figur": "karotte", "u": round(u, 3), "datei": str(ziel_png) if ziel_png else None, "groesse": [B_, H_], "fuss": [FX, FY],
            "px_je_m": round(m, 2), "griff": S(kx, ky - 0.10 * m), "oben": S(FX, oben_y), "spitze": S(FX, oben_y + L), "loch": S(FX, FY)}
