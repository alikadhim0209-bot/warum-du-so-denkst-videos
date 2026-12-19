# -*- coding: utf-8 -*-
"""tiere02 - die Muecke (pycairo-Sprite, Flaeche 1620 x 1500, Fusspunkt (810, 1370), 575,6 px/m; schaut nach Bild-rechts).

Koerperbau (Insekt, Seitenansicht): Kopf mit grossem Facettenauge, gefiederte Fuehler, langer Stechruessel; Bruststueck (Buckel)
mit 2 Fluegeln (durchsichtig, Adern, schnelles Schwirren: jedes Bild andere Stellung + Bewegungsschleier) und Schwingkoelbchen;
Hinterleib in 7 Segmenten (dunkel mit weissen Ringen), fuellt sich beim Stechen rot. 6 Beine, je Huefte -> Schenkel -> Schiene ->
Fuss (3 Glieder je Bein, Knie knicken nach oben wie echt), weiss geringelt; ferne Beine dunkler.

    from muecke import zeichne_muecke
    zeichne_muecke(dict(aktion="fliegen", pos=(0, 1.0), laenge_m=0.6, t=0.2), "m.png")      # Grossansicht
    zeichne_muecke(dict(aktion="fliegen", pos=(0.3, 1.2), laenge_m=0.03, t=0.2), "m.png")   # klein im Bild

Schluessel: aktion fliegen | stechen | wegfliegen; pos (m: Koerpermitte; bei stechen = Ruesselspitze = Einstichpunkt),
            laenge_m (Koerperlaenge ohne Ruessel; Std. 0,05 = deutlich sichtbar klein; fuer Nahaufnahme 0,4-0,9),
            winkel (Grad, Std. je Aktion), u 0..1 (stechen: Ruessel sinkt ein, Hinterleib fuellt sich rot; wegfliegen: Bauch voll),
            mimik frech | gierig | zufrieden | neutral (+ Blinzeln), fluegel_takt (Bilder je Schlag, Std. 2 = schwirrt), t, spiegel,
            licht, flugbahn=True (zittrige Flugbahn um pos mit t), schatten=False.
Meta: kopf_kasten, ruessel_spitze, mitte, bauch, laenge_m.
Klein (< 30 px): vereinfacht (keine Adern/Ringe), Fluegel nur als Schleier.
"""
import math

import cairo

import tier_basis as TB
from tier_basis import add, rot, weich, klemm, lerp

KOERPER = "#3a3236"
KOERPER_H = "#6b5d63"
RING = "#e8e2dc"
BEIN = "#4a3f44"
AUGE = "#5a1f2a"
FLUEGEL = (0.86, 0.92, 0.98)
BLUT = "#c4142f"

MIMIK = {"neutral": dict(lid=0.15, braue=0.0, pupille=0.33),
         "frech": dict(lid=0.42, braue=0.06, pupille=0.30),
         "gierig": dict(lid=0.05, braue=0.08, pupille=0.42),
         "zufrieden": dict(lid=0.6, braue=-0.02, pupille=0.28)}


def _bein(M, a, w1, w2, w3, l=(0.30, 0.36, 0.42), breite=0.022, farbe=BEIN, ringe=True):
    """Huefte a -> Knie -> Ferse -> Fussspitze (Winkel absolut, rad)."""
    k = add(a, (math.cos(w1) * l[0], math.sin(w1) * l[0]))
    f = add(k, (math.cos(w2) * l[1], math.sin(w2) * l[1]))
    s = add(f, (math.cos(w3) * l[2], math.sin(w3) * l[2]))
    M.strich([a, k, f], breite, farbe, rand=3)
    M.strich([f, s], breite * 0.7, farbe, rand=3)
    if ringe:
        for p, q in ((k, f), (f, s)):
            for w in (0.35, 0.7):
                c = lerp(p, q, w)
                M.ell(c[0], c[1], breite * 0.55, breite * 0.55); M.farbe(RING, 0.9); M.cr.fill()
    return s


def _fluegel(M, basis, w, laenge, a=1.0, adern=True):
    cr = M.cr
    cr.save(); cr.translate(*basis); cr.rotate(w)
    form = TB.catmull([(0, 0.02), (laenge * 0.35, 0.07), (laenge * 0.8, 0.065), (laenge, 0.02), (laenge * 0.95, -0.03),
                       (laenge * 0.5, -0.05), (laenge * 0.1, -0.03)], 6)
    M.pfad(form)
    cr.set_source_rgba(FLUEGEL[0], FLUEGEL[1], FLUEGEL[2], 0.45 * a); cr.fill_preserve()
    c = TB.hexc(TB.TINTE); cr.set_source_rgba(c[0], c[1], c[2], 0.75 * a); cr.set_line_width(M.px(3)); cr.stroke()
    if adern:
        for y0, y1 in ((0.01, 0.04), (0.0, 0.0), (-0.01, -0.03)):
            M.linie([(0.02, y0), (laenge * 0.9, y1)], 1.8, TB.TINTE, 0.45 * a)
    M.glanz([(laenge * 0.2, 0.04), (laenge * 0.6, 0.05)], 3, 0.5 * a)
    cr.restore()


def zeichne_muecke(zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    t = float(z.get("t", 0.0))
    akt = z.get("aktion", "fliegen")
    u = klemm(float(z.get("u", 1.0 if akt == "wegfliegen" else 0.0)))
    mimik = z.get("mimik") or {"fliegen": "frech", "stechen": "gierig", "wegfliegen": "zufrieden"}.get(akt, "neutral")
    mm = MIMIK[mimik]
    L = float(z.get("laenge_m", 0.05))
    px = L * TB.PX_JE_M * float(z.get("groesse", 1.0))
    klein = px < 30
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, TB.B, TB.H)
    cr = cairo.Context(tmp)
    sp = bool(z.get("spiegel", False))
    M = TB.Mal(cr, float(z.get("groesse", 1.0)), z.get("licht", "tag"), sp)
    pos = tuple(z.get("pos", (0.0, 1.0)))
    if z.get("flugbahn", akt != "stechen"):
        pos = (pos[0] + L * 0.25 * math.sin(t * 5.3) + L * 0.12 * math.sin(t * 13.1),
               pos[1] + L * 0.3 * math.sin(t * 4.1 + 1) + L * 0.1 * math.sin(t * 17.0))
    w_std = {"fliegen": 6.0, "stechen": -32.0, "wegfliegen": 28.0}[akt]
    w = math.radians(float(z.get("winkel", w_std)))
    # Lokale Einheiten: Koerperlaenge 1. Ruessel-Winkel je Aktion
    rw = math.radians(-28 if akt != "stechen" else -58)
    ruessel_l = 0.62 - (0.10 * weich(klemm(u / 0.3)) if akt == "stechen" else 0.0)     # sinkt ins Ziel
    kopf = (0.36, 0.02)
    r_basis = add(kopf, (0.09, -0.05))
    r_spitze = add(r_basis, (math.cos(rw) * ruessel_l, math.sin(rw) * ruessel_l))
    cr.save()
    if akt == "stechen":       # Ruesselspitze sitzt auf pos
        sx, sy = rot(r_spitze, w)
        cr.translate(pos[0] - sx * L, pos[1] - sy * L)
    else:
        cr.translate(*pos)
    cr.scale(L, L); cr.rotate(w)
    Ms = M.s
    M.s = Ms * L                                               # px() bleibt in Bildpixeln
    blut = weich(klemm((u - 0.15) / 0.8)) if akt == "stechen" else (1.0 if akt == "wegfliegen" else 0.0)
    # --- Beine (ferne zuerst)
    hueften = [(0.22, -0.06), (0.14, -0.07), (0.06, -0.06)]
    if akt == "stechen":    # Beine stehen auf der Haut (Linie entlang des Ruessels darunter)
        winkel = [(0.35, -0.55, -1.0), (-1.3, -1.9, -2.2), (2.2, 2.9, 1.9)]
    else:                   # im Flug: Vorderbeine vorn-unten, Mittelbeine haengen, Hinterbeine nach hinten-oben (typisch)
        sw = 0.12 * math.sin(t * 6)
        winkel = [(-0.5 + sw, -1.3 + sw, -1.0), (-1.8, -2.3 + sw, -2.0), (2.5, 3.3 + sw, 2.6 + sw)]
    for k, ((hx, hy), (a1, a2, a3)) in enumerate(zip(hueften, winkel)):
        _bein(M, (hx + 0.03, hy + 0.01), a1 + 0.15, a2 + 0.15, a3 + 0.1, farbe=TB.misch(BEIN, "#1a1518", 0.5), ringe=not klein)
    # --- Hinterleib
    voll = 1.0 + 0.45 * blut
    seg = 7
    for i in range(seg - 1, -1, -1):
        s = i / (seg - 1)
        cx = -0.06 - s * 0.62
        cy = -0.02 - s * 0.10
        ry = (0.085 - 0.03 * s) * voll * (1 - 0.35 * s * s)
        M.ell(cx, cy, 0.075, ry, -0.15)
        f = TB.misch(KOERPER, BLUT, blut * 0.85)
        M.fuell(f, 4)
        if not klein:
            M.ell(cx - 0.05, cy - 0.003, 0.016, ry * 0.95, -0.15); M.farbe(TB.misch(RING, "#ff9aa8", blut * 0.6), 0.9); cr.fill()
    if blut > 0.1 and not klein:
        M.glanz([(-0.12, 0.05 * voll), (-0.45, 0.0)], 5, 0.6)
    # --- ferner Fluegel (Schleier)
    takt = max(1, int(z.get("fluegel_takt", 2)))
    bild = int(round(t * 30))
    ph = (bild % takt) / takt if akt != "stechen" else 0.0
    def fw(p):
        return math.radians(150 + 55 * math.cos(2 * math.pi * p))
    basis = (0.10, 0.12)
    if akt == "stechen":
        _fluegel(M, basis, math.radians(172), 0.75, 0.9, not klein)
    else:
        for k in range(4):
            _fluegel(M, basis, fw(ph + 0.5 + k * 0.08), 0.72, 0.22, False)
    # --- Bruststueck (Buckel)
    M.pfad(TB.catmull([(0.30, 0.02), (0.22, 0.14), (0.08, 0.16), (-0.04, 0.10), (-0.07, -0.02), (0.04, -0.10), (0.22, -0.09)], 6))
    M.fuell_verlauf(M.verlauf(0, 0.16, 0, -0.1, (0, KOERPER_H), (1, KOERPER)), 5)
    if not klein:
        M.linie([(0.04, 0.13), (0.2, 0.1)], 4, RING, 0.7)          # heller Rueckenstreif
        M.ell(0.0, 0.07, 0.022, 0.022); M.fuell("#c8b9a6", 2)       # Schwingkoelbchen
    # --- naehere Beine
    for k, ((hx, hy), (a1, a2, a3)) in enumerate(zip(hueften, winkel)):
        _bein(M, (hx, hy), a1, a2, a3, ringe=not klein)
    # --- Kopf, Ruessel, Fuehler
    M.strich([r_basis, lerp(r_basis, r_spitze, 0.5), r_spitze], 0.03, "#7a2c3a", rand=4)       # Stechruessel (rotbraun, gut erkennbar)
    for sg, l in ((1, 0.26), (-1, 0.22)):
        a = add(kopf, (0.06, 0.07))
        e = add(a, (0.12 + 0.04 * sg, 0.20 + 0.02 * sg))
        M.linie([a, lerp(a, e, 0.5), e], 3.5, TB.TINTE, glatt=True)
        if not klein:
            for j in range(1, 6):          # gefiedert
                q = lerp(a, e, j / 6)
                M.linie([q, add(q, (0.035, -0.012))], 2, TB.TINTE, 0.7); M.linie([q, add(q, (-0.03, 0.02))], 2, TB.TINTE, 0.7)
    M.ell(kopf[0], kopf[1], 0.11, 0.10); M.fuell(KOERPER, 5)
    # grosses Auge (Facetten) mit Cartoon-Pupille
    ex, ey = kopf[0] + 0.02, kopf[1] + 0.015
    M.ell(ex, ey, 0.075, 0.072); M.fuell("#f3ece4", 4)
    blinz = TB.blinzelt(t, 21, abstand=2.9, dauer=0.12)
    if blinz:
        M.cr.save(); M.ell(ex, ey, 0.075, 0.072); M.cr.clip(); M.ell(ex, ey, 0.08, 0.08); M.farbe(KOERPER_H); cr.fill(); M.cr.restore()
        M.linie([(ex - 0.065, ey - 0.005), (ex + 0.065, ey - 0.005)], 4)
    else:
        pr = 0.075 * mm["pupille"]
        M.ell(ex + 0.025, ey - 0.008, pr, pr * 1.1); M.farbe(AUGE); cr.fill()
        M.ell(ex + 0.03, ey - 0.01, pr * 0.55, pr * 0.6); M.farbe("#140c10", roh=True); cr.fill()
        M.ell(ex + 0.015, ey + 0.012, pr * 0.3, pr * 0.3); cr.set_source_rgba(1, 1, 1, 0.95); cr.fill()
        if mm["lid"] > 0.02:
            M.cr.save(); M.ell(ex, ey, 0.075, 0.072); M.cr.clip()
            yl = ey + 0.072 - 0.144 * mm["lid"]
            cr.rectangle(ex - 0.09, yl, 0.18, 0.2); M.farbe(KOERPER_H); cr.fill(); M.cr.restore()
            M.linie([(ex - 0.07, yl), (ex + 0.07, yl)], 4)
    b = mm["braue"]
    M.linie([(ex - 0.06, ey + 0.085 - b * 0.3), (ex + 0.07, ey + 0.085 - b)], 5)
    # --- naher Fluegel
    if akt == "stechen":
        _fluegel(M, basis, math.radians(168), 0.75, 1.0, not klein)
    else:
        for k in range(3, 0, -1):
            _fluegel(M, basis, fw(ph - k * 0.07), 0.75, 0.25, False)
        _fluegel(M, basis, fw(ph), 0.75, 1.0, not klein)
    M.s = Ms
    cr.restore()

    def welt(q):
        if akt == "stechen":
            sx, sy = rot(r_spitze, w)
            o = (pos[0] - sx * L, pos[1] - sy * L)
        else:
            o = pos
        q = rot(q, w)
        return (o[0] + q[0] * L, o[1] + q[1] * L)
    meta = dict(kopf_kasten=TB.kasten_px(M, [welt(add(kopf, (-0.12, 0.13))), welt(add(kopf, (0.13, -0.11)))]),
                ruessel_spitze=M.P(welt(r_spitze)), mitte=M.P(welt((0.0, 0.0))), bauch=M.P(welt((-0.35, -0.05))))
    M.fertig()
    if not klein:
        TB.koernung(tmp, 0.03)
    sf = TB.neue_flaeche(surface)
    ctx = cairo.Context(sf); ctx.set_source_surface(tmp, 0, 0); ctx.paint()
    TB.speichern(sf, ziel_png)
    meta.update(figur="muecke", aktion=akt, mimik=mimik, t=round(t, 3), datei=str(ziel_png) if ziel_png else None, groesse=[TB.B, TB.H],
                fuss=list(TB.FUSS), px_je_m=round(TB.PX_JE_M, 2), spiegel=sp, laenge_m=L)
    return meta
