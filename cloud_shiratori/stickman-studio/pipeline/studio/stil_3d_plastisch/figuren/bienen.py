# -*- coding: utf-8 -*-
"""tiere01 - Bienen, Bienenschwarm, Bienenstock (pycairo-Sprites, gleiche Flaeche/Massstab wie alle Figuren).

    from bienen import zeichne_biene, zeichne_schwarm, zeichne_bienenstock
    zeichne_biene(dict(pos=(0.0, 0.8), laenge_m=0.5, t=0.4, mimik="freundlich"), "b.png")        # Nahaufnahme
    zeichne_schwarm(dict(anzahl=600, mitte=(0, 0.9), radius=(1.2, 0.6), t=0.4, seed=1), "s.png")
    zeichne_bienenstock(dict(zustand="heil", haenge=(0, 1.75), wackeln=0.5, t=0.3), "h.png")

Biene (eigenes Skelett: Kopf - Brust - Hinterleib mit Gelenk, 2 Fluegelpaare an der Brust, 6 Beine, 2 Fuehler):
  pos (m, Mitte der Brust), laenge_m (Koerperlaenge, Std. 0,30; echte Biene 0,015 - Comic groesser), winkel (Grad, 0 = nach rechts),
  spiegel, t (Fluegel flattern je Bild: anderer Ausschlag in jedem Bild + Bewegungsschleier), phase (eigener Takt),
  aktion fliegen (Std., leichtes Auf und Ab) | stechen (u 0..1: Hinterleib biegt nach unten-vorn, Stachel stoesst) | sitzen (Fluegel ruhig),
  mimik freundlich | frech (Stich) | unschuldig (grosse Augen, roetliche Wangen) | erschrocken.
  Meta: stachel (Spitze, px), kopf_kasten, mitte.
Schwarm: anzahl, mitte, radius (rx, ry m), seed, t, laenge_m (Std. 0,045), richtung (+1 nach rechts / -1 links), schweif (m: Wolke
  zieht sich gegen die Flugrichtung in die Laenge), quelle (m) + u 0..1 (Bienen quellen nacheinander aus der Quelle, z. B. Flugloch),
  dichte_mitte (0..1, Std. 0,6). Ab kleiner Groesse vereinfachte Bienen (gelb-schwarzer Punkt + Fluegelschleier). Meta: kasten, anzahl.
Bienenstock: zustand heil | zerplatzt, haenge (Aufhaengepunkt oben, m), hoehe_m (Std. 0,55), wackeln 0..1 (Pendeln mit t),
  fallen u 0..1 (faellt vom Ast auf den Boden, dreht sich, Plumps bei u=1), ast=True (Aststueck mitzeichnen), bienen (Anzahl am Flugloch).
  Meta: aufhaenge, flugloch, unten, mitte.
"""
import math
import random

import cairo

import tier_basis as TB
from tier_basis import add, rot, weich, klemm

GELB = "#f6c431"
GELB_H = "#ffe27a"
SCHWARZ = "#2f2428"
FLUEGEL = "#e6f4ff"
WANGE = "#f39a8f"


def _fluegel_winkel(t, phase=0.0):
    """Jedes Bild ein anderer Ausschlag (bei 30 fps ca. 11 Schlaege/s sichtbar), -1..1."""
    return math.sin(2 * math.pi * (t * 30.0 / 2.6 + phase))


def _biene_gross(M, z, t, L):
    """Biene im lokalen Rahmen (Koerperlaenge L = 1), nach rechts. Rueckgabe Stachelspitze (lokal)."""
    cr = M.cr
    akt = z.get("aktion", "fliegen")
    mim = z.get("mimik", "freundlich")
    u = weich(float(z.get("u", 0.0))) if akt == "stechen" else 0.0
    fw = _fluegel_winkel(t, float(z.get("phase", 0.0))) if akt != "sitzen" else -0.2
    k = 1.0 / L            # px -> lokale Einheiten: M.px(w)*k
    lw = lambda w: M.px(w) * k
    # Fluegel hinten (fern) + Bewegungsschleier
    def fluegel(basis, laenge, breite, a, alpha, rand=True):
        cr.save(); cr.translate(*basis); cr.rotate(a)
        M.ell(laenge * 0.5, 0, laenge * 0.5, breite)
        cr.set_source_rgba(*TB.hexc(FLUEGEL), alpha); cr.fill_preserve()
        if rand:
            cr.set_source_rgba(*TB.hexc(TB.TINTE), 0.55); cr.set_line_width(lw(4)); cr.stroke()
            M.cr.move_to(laenge * 0.1, 0); M.cr.curve_to(laenge * 0.4, breite * 0.4, laenge * 0.7, breite * 0.3, laenge * 0.95, 0)
            cr.set_source_rgba(*TB.hexc(TB.TINTE), 0.3); cr.set_line_width(lw(2.5)); cr.stroke()
        else:
            cr.new_path()
        cr.restore()
    wb = (0.06, 0.13)
    a_hoch, a_tief = math.radians(120), math.radians(150)
    a = a_hoch + (a_tief - a_hoch) * (0.5 + 0.5 * fw)
    if akt != "sitzen":
        fluegel(wb, 0.42, 0.12, a_hoch + (a_tief - a_hoch) * (0.5 - 0.5 * fw), 0.18, False)     # Schleier
    fluegel((0.02, 0.13), 0.34, 0.10, a + 0.25, 0.5)
    # Beine (6, kurz, unter der Brust)
    for i, x in enumerate((0.16, 0.06, -0.04)):
        sw = 0.03 * math.sin(t * 7 + i)
        M.linie([(x, -0.08), (x - 0.03 + sw, -0.17), (x + 0.01 + sw, -0.22)], 5, SCHWARZ)
    # Hinterleib (Gelenk an der Brust, biegt beim Stechen nach unten-vorn)
    gel = (-0.02, 0.0)
    hw = math.radians(70) * u      # Hinterleib biegt nach unten-vorn
    cr.save(); cr.translate(*gel); cr.rotate(hw); cr.translate(-gel[0] + 0.03 * u, -gel[1])
    # Stachel
    M.pfad([(-0.43, 0.02), (-0.56 - 0.06 * u, -0.01), (-0.43, -0.05)]); M.fuell("#3a2c30", 4, roh=True)
    M.ell(-0.20, -0.015, 0.25, 0.185)
    cr.save(); cr.clip_preserve()
    M.fuell_verlauf(M.verlauf(0, 0.18, 0, -0.2, (0, GELB_H), (0.5, GELB), (1, "#d99a1c")), 0)
    for xs in (-0.08, -0.22, -0.36):
        cr.rectangle(xs - 0.045, -0.3, 0.075, 0.6); M.farbe(SCHWARZ, roh=True); cr.fill()
    cr.restore()
    M.ell(-0.20, -0.015, 0.25, 0.185); M.rand(6)
    M.glanz([(-0.36, 0.11), (-0.22, 0.155), (-0.08, 0.14)], 5, 0.6)
    cr.restore()
    spitze = add(gel, rot((-0.56 - 0.06 * u - gel[0] + 0.03 * u, -0.01 - gel[1]), hw))
    # Brust (pelzig)
    pelz = [(0.08 + math.cos(a_) * 0.125, 0.0 + math.sin(a_) * 0.12) for a_ in [i * 2 * math.pi / 24 for i in range(24)]]
    pelz = TB.zotteln(pelz, (0.08, 0.0), lambda q, i: 0.012, seed=3, jede=2)
    M.pfad(pelz); M.fuell_verlauf(M.verlauf(0, 0.12, 0, -0.12, (0, "#e0a53c"), (1, "#a8701e")), 6)
    # Fluegel vorn (nah)
    fluegel(wb, 0.40, 0.12, a, 0.55)
    # Kopf
    kx, ky = 0.30, 0.03
    M.ell(kx, ky, 0.16, 0.15); M.fuell_verlauf(M.verlauf(0, 0.18, 0, -0.12, (0, GELB_H), (1, GELB)), 6)
    # Fuehler
    for dx, wk in ((-0.03, 0.0), (0.05, 0.25)):
        wa = 0.05 * math.sin(t * 5 + dx * 30)
        q0 = (kx + dx, ky + 0.13); q1 = (kx + dx + 0.03 + wa, ky + 0.25); q2 = (kx + dx + 0.10 + wa, ky + 0.30)
        M.linie([q0, q1, q2], 4.5, SCHWARZ, glatt=True)
        M.ell(q2[0], q2[1], 0.025, 0.025); M.fuell(SCHWARZ, 0, roh=True)
    # Gesicht (3/4): zwei Augen, Mund
    gr = {"unschuldig": 1.25, "erschrocken": 1.2}.get(mim, 1.0)
    for ex, g in ((0.30, 1.0), (0.395, 0.8)):
        if mim == "frech":
            M.linie([(ex - 0.03 * g, 0.06), (ex, 0.075), (ex + 0.03 * g, 0.06)], 5, glatt=True)
            M.linie([(ex - 0.03 * g, 0.10 + (0.012 if g < 1 else -0.012)), (ex + 0.03 * g, 0.10 - (0.012 if g < 1 else -0.012))], 5)
            continue
        M.ell(ex, 0.065, 0.032 * g * gr, 0.042 * g * gr); M.fuell(SCHWARZ, 0, roh=True)
        M.ell(ex + 0.01 * g, 0.08, 0.012 * g * gr, 0.012 * g * gr); cr.set_source_rgba(1, 1, 1, 0.95); cr.fill()
        if mim == "unschuldig":
            M.ell(ex - 0.012 * g, 0.05, 0.006 * g, 0.006 * g); cr.set_source_rgba(1, 1, 1, 0.9); cr.fill()
    if mim in ("unschuldig", "freundlich"):
        M.ell(0.34, -0.03, 0.03, 0.017); cr.set_source_rgba(*TB.hexc(WANGE), 0.7); cr.fill()
    if mim == "erschrocken":
        M.ell(0.36, -0.04, 0.025, 0.03); M.fuell("#5a2a34", 4, roh=True)
    elif mim == "frech":
        M.linie([(0.30, -0.03), (0.36, -0.06), (0.42, -0.02)], 5, glatt=True)
    else:
        M.linie([(0.31, -0.02), (0.355, -0.05), (0.40, -0.025)], 5, glatt=True)
    return spitze


def _biene_klein(cr, x, y, r, w, fw, sp_dir, alpha=1.0, tiefe=1.0):
    """Vereinfachte Biene fuer den Schwarm (Pixel-Raum), r = halbe Koerperlaenge px."""
    cr.save(); cr.translate(x, y); cr.rotate(w); cr.scale(sp_dir, 1)
    # Fluegelschleier
    cr.save(); cr.translate(-r * 0.05, -r * 0.35); cr.rotate(-0.5 - 0.6 * fw); cr.scale(r * 0.55, r * 0.3)
    cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
    cr.set_source_rgba(0.92, 0.97, 1.0, 0.55 * alpha); cr.fill()
    cr.save(); cr.scale(r, r * 0.62); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
    g = TB.misch(GELB, "#c9b48a", 1 - tiefe)
    cr.set_source_rgba(*g, alpha); cr.fill_preserve()
    cr.set_source_rgba(*TB.hexc(TB.TINTE), alpha); cr.set_line_width(max(1.0, r * 0.18)); cr.stroke()
    cr.save(); cr.scale(r, r * 0.62); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
    cr.clip()
    for xs in (-0.45, 0.0):
        cr.rectangle(r * xs - r * 0.13, -r * 0.7, r * 0.26, r * 1.4)
    cr.set_source_rgba(*TB.hexc(SCHWARZ), alpha); cr.fill(); cr.reset_clip()
    cr.arc(r * 0.95, -r * 0.05, r * 0.42, 0, 2 * math.pi); cr.set_source_rgba(*TB.hexc(SCHWARZ), alpha); cr.fill()
    if r > 9:
        cr.arc(r * 1.05, -r * 0.15, r * 0.12, 0, 2 * math.pi); cr.set_source_rgba(1, 1, 1, alpha); cr.fill()
    cr.restore()


def zeichne_biene(zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    t = float(z.get("t", 0.0))
    L = float(z.get("laenge_m", 0.30))
    pos = tuple(z.get("pos", (0.0, 0.6)))
    akt = z.get("aktion", "fliegen")
    if akt == "fliegen":
        pos = (pos[0], pos[1] + 0.06 * L * math.sin(t * 6.0 + float(z.get("phase", 0)) * 6))
    sf = TB.neue_flaeche(surface)
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, TB.B, TB.H)
    cr = cairo.Context(tmp)
    M = TB.Mal(cr, 1.0, z.get("licht", "tag"), bool(z.get("spiegel", False)))
    cr.save(); cr.translate(*pos); cr.rotate(math.radians(float(z.get("winkel", 0.0)))); cr.scale(L, L)
    if L * TB.PX_JE_M < 28:
        cr.restore()
        x, y = M.P(pos)
        M.fertig()
        cc = cairo.Context(tmp)
        _biene_klein(cc, x, y, L * TB.PX_JE_M * 0.5, 0.0, _fluegel_winkel(t), -1 if z.get("spiegel") else 1)
        spitze = M.P((pos[0] - L * 0.5, pos[1]))
        kk = [x - 4, y - 4, x + 4, y + 4]
    else:
        s_alt = M.s; M.s = s_alt * L          # Strichbreiten in px bleiben gleich, egal wie gross die Biene ist
        sp_l = _biene_gross(M, z, t, 1.0)
        M.s = s_alt
        cr.restore()
        w = math.radians(float(z.get("winkel", 0.0)))
        spitze = M.P(add(pos, rot((sp_l[0] * L, sp_l[1] * L), w)))
        kk = TB.kasten_px(M, [add(pos, rot((q[0] * L, q[1] * L), w)) for q in ((0.14, 0.2), (0.48, 0.2), (0.48, -0.13), (0.14, -0.13))])
        M.fertig()
        TB.koernung(tmp, 0.035)
    ctx = cairo.Context(sf); ctx.set_source_surface(tmp, 0, 0); ctx.paint()
    TB.speichern(sf, ziel_png)
    return dict(figur="biene", aktion=akt, t=round(t, 3), datei=str(ziel_png) if ziel_png else None, groesse=[TB.B, TB.H],
                fuss=list(TB.FUSS), px_je_m=round(TB.PX_JE_M, 2), stachel=spitze, kopf_kasten=kk, mitte=TB.Mal.P(M, pos))


def schwarm_positionen(z):
    """Positionen (m), Groesse, Tiefe, Phase je Biene (fuer eigene Verwendung, z. B. in Three.js als Punkte)."""
    n = int(z.get("anzahl", 300))
    rng = random.Random(int(z.get("seed", 1)))
    mx, my = z.get("mitte", (0.0, 0.9))
    rx, ry = z.get("radius", (1.0, 0.55))
    rich = float(z.get("richtung", 1.0))
    schweif = float(z.get("schweif", 0.0))
    t = float(z.get("t", 0.0))
    u = z.get("u")
    quelle = z.get("quelle")
    dm = float(z.get("dichte_mitte", 0.6))
    out = []
    for i in range(n):
        a = rng.random() * 2 * math.pi
        r = rng.random() ** (0.5 + dm)
        bx, by = math.cos(a) * r * rx, math.sin(a) * r * ry
        if schweif:
            s = rng.random() ** 1.6
            bx -= rich * s * schweif
            by *= 1.0 - 0.5 * s
        f1, f2 = 1.2 + rng.random() * 2.0, 1.0 + rng.random() * 2.2
        p1, p2 = rng.random() * 6.3, rng.random() * 6.3
        amp = 0.05 + 0.10 * rng.random()
        x = mx + bx + amp * math.sin(t * f1 + p1) + 0.02 * math.sin(t * 9 + p2)
        y = my + by + amp * 0.8 * math.cos(t * f2 + p2) + 0.015 * math.sin(t * 11 + p1)
        tiefe = rng.random()
        if quelle is not None and u is not None:
            d = rng.random() * 0.7
            q = weich((float(u) - d) / 0.3)
            if q <= 0:
                continue
            x = quelle[0] + (x - quelle[0]) * q
            y = quelle[1] + (y - quelle[1]) * q
        out.append(dict(x=x, y=y, tiefe=tiefe, phase=rng.random(), dreh=0.25 * math.sin(t * 3 + p1)))
    out.sort(key=lambda b: b["tiefe"])
    return out


def zeichne_schwarm(zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    t = float(z.get("t", 0.0))
    L = float(z.get("laenge_m", 0.045))
    rich = 1 if float(z.get("richtung", 1.0)) >= 0 else -1
    sf = TB.neue_flaeche(surface)
    cr = cairo.Context(sf)
    xs, ys = [], []
    bienen = schwarm_positionen(z)
    for b in bienen:
        g = 0.65 + 0.55 * b["tiefe"]
        r = L * TB.PX_JE_M * 0.5 * g
        x = TB.FUSS[0] + b["x"] * TB.PX_JE_M
        y = TB.FUSS[1] - b["y"] * TB.PX_JE_M
        if x < -20 or x > TB.B + 20 or y < -20 or y > TB.H + 20:
            continue
        _biene_klein(cr, x, y, r, b["dreh"], _fluegel_winkel(t, b["phase"]), rich, 1.0, 0.55 + 0.45 * b["tiefe"])
        xs.append(x); ys.append(y)
    TB.speichern(sf, ziel_png)
    kasten = [round(min(xs), 1), round(min(ys), 1), round(max(xs), 1), round(max(ys), 1)] if xs else None
    return dict(figur="schwarm", t=round(t, 3), datei=str(ziel_png) if ziel_png else None, groesse=[TB.B, TB.H],
                fuss=list(TB.FUSS), px_je_m=round(TB.PX_JE_M, 2), kasten=kasten, anzahl=len(xs))


# ------------------------------------------------------------------ Bienenstock
PAPIER = "#d8ad5c"
PAPIER_D = "#b5853a"
PAPIER_H = "#f0cf86"
WABE = "#f2b630"
HONIG = "#e8901c"


def _waben(M, x0, y0, x1, y1, r, alpha=1.0, gefuellt=True, seed=1):
    cr = M.cr
    rng = random.Random(seed)
    dy = r * math.sqrt(3)
    j = 0
    y = y0
    while y < y1 + dy:
        x = x0 + (r * 1.5 if j % 2 else 0)
        while x < x1 + 2 * r:
            pts = [(x + math.cos(k * math.pi / 3) * r * 0.92, y + math.sin(k * math.pi / 3) * r * 0.92) for k in range(6)]
            M.pfad(pts)
            if gefuellt:
                f = HONIG if rng.random() < 0.55 else WABE
                M.farbe(f, alpha); cr.fill_preserve()
            cr.set_source_rgba(*TB.hexc("#8a5a1c"), 0.8 * alpha); cr.set_line_width(M.px(3)); cr.stroke()
            x += 3 * r
        y += dy / 2
        j += 1


def zeichne_bienenstock(zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    t = float(z.get("t", 0.0))
    hz = float(z.get("hoehe_m", 0.55))
    ax, ay = z.get("haenge", (0.0, 1.75))
    zust = z.get("zustand", "heil")
    sf = TB.neue_flaeche(surface)
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, TB.B, TB.H)
    cr = cairo.Context(tmp)
    M = TB.Mal(cr, 1.0, z.get("licht", "wald"), bool(z.get("spiegel", False)))
    meta = {}
    if z.get("ast", False):
        M.strich([(ax - 0.5, ay + 0.06), (ax, ay + 0.02), (ax + 0.45, ay + 0.05)], 0.07, "#6b4a32", rand=7)
        M.linie([(ax - 0.3, ay + 0.055), (ax - 0.1, ay + 0.04)], 3, "#4a3222", 0.6)
    if zust == "heil":
        fu = float(z.get("fallen", 0.0))
        wa = math.radians(9) * float(z.get("wackeln", 0.0)) * math.sin(t * 7.5)
        if fu > 0:
            q = klemm(fu)
            fall = q * q
            cx = ax + 0.15 * q
            cy = ay - (ay - hz * 0.55) * fall
            dreh = math.radians(-60) * q
            if q >= 1.0:
                cy -= 0.04 * math.sin(min(1.0, (fu - 1.0) * 6) * math.pi)
        else:
            cx, cy, dreh = ax, ay, wa
        cr.save(); cr.translate(cx, cy); cr.rotate(dreh)
        if fu <= 0:
            M.linie([(0, 0.03), (0, -0.04)], 9, "#6b4a32")
        form = TB.catmull([(0.0, -0.02), (0.13, -0.10), (0.24, -0.30), (0.22, -0.50), (0.10, -0.62), (0.0, -0.64),
                           (-0.10, -0.62), (-0.22, -0.50), (-0.24, -0.30), (-0.13, -0.10)], 8)
        form = [(q[0] * hz / 0.62, q[1] * hz / 0.62) for q in form]
        M.pfad(form)
        M.fuell_verlauf(M.verlauf(-0.2, 0, 0.2, 0, (0, PAPIER_H), (0.55, PAPIER), (1, PAPIER_D)), 8)
        cr.save(); M.pfad(form); cr.clip()
        for k in range(1, 9):     # Papierschichten
            y = -k * hz / 9
            M.linie([(-0.3, y + 0.02), (-0.1, y - 0.015), (0.1, y + 0.01), (0.3, y - 0.012)], 6, PAPIER_D, 0.7, glatt=True)
            M.linie([(-0.3, y + 0.03), (-0.1, y - 0.005), (0.1, y + 0.02), (0.3, y - 0.002)], 3, PAPIER_H, 0.6, glatt=True)
        _waben(M, -0.3, -hz * 1.05, 0.3, 0.0, 0.03, alpha=0.16, gefuellt=False)
        cr.restore()
        M.pfad(form); M.rand(9)
        M.glanz([(-0.16, -0.18 * hz / 0.62), (-0.19, -0.32 * hz / 0.62), (-0.15, -0.46 * hz / 0.62)], 7, 0.5)
        fl = (0.03, -0.47 * hz / 0.62)
        M.ell(fl[0], fl[1], 0.055 * hz / 0.55, 0.04 * hz / 0.55); M.fuell("#2a1a14", 5, roh=True)
        cr.restore()
        def W(q):
            return add((cx, cy), rot(q, dreh))
        meta.update(aufhaenge=M.P((ax, ay)), flugloch=M.P(W(fl)), unten=M.P(W((0, -hz * 1.03))), mitte=M.P(W((0, -hz * 0.5))))
        nb = int(z.get("bienen", 3))
        M.fertig()
        cc = cairo.Context(tmp)
        for i in range(nb):
            a = t * 2.2 + i * 2.1
            bx, by = W((fl[0] + 0.10 * math.cos(a) + 0.05 * i, fl[1] + 0.06 * math.sin(a * 1.3) - 0.02))
            x, y = M.P((bx, by))
            _biene_klein(cc, x, y, 0.045 * TB.PX_JE_M * 0.5, 0.2 * math.sin(a), _fluegel_winkel(t, i * 0.3), 1 if math.cos(a) < 0 else -1)
    else:
        # zerplatzt am Boden: untere Haelfte offen, Waben mit Honig, Scherben, Honigpfuetze
        M.ell(0.0, 0.01, 0.42, 0.05); M.fuell(HONIG, 0, a=0.85)
        M.ell(-0.1, 0.015, 0.18, 0.02); M.cr.set_source_rgba(1, 0.9, 0.6, 0.5); M.cr.fill()
        schale = [(-0.27, 0.02), (-0.30, 0.18), (-0.22, 0.30), (-0.16, 0.24), (-0.10, 0.33), (-0.03, 0.26), (0.04, 0.35),
                  (0.11, 0.25), (0.18, 0.31), (0.25, 0.22), (0.30, 0.12), (0.27, 0.02)]
        M.pfad(schale)
        M.fuell_verlauf(M.verlauf(-0.3, 0, 0.3, 0, (0, PAPIER_H), (0.55, PAPIER), (1, PAPIER_D)), 8)
        cr.save()
        M.pfad([(-0.22, 0.06), (-0.22, 0.22), (-0.16, 0.20), (-0.10, 0.27), (-0.03, 0.21), (0.04, 0.28), (0.11, 0.20), (0.18, 0.24),
                (0.22, 0.17), (0.22, 0.06)])
        cr.clip()
        _waben(M, -0.25, 0.04, 0.25, 0.3, 0.032, seed=5)
        cr.restore()
        for k in range(3):        # Honig tropft
            x = -0.12 + k * 0.12
            l = 0.04 + 0.03 * (0.5 + 0.5 * math.sin(t * 2 + k))
            M.linie([(x, 0.07), (x, 0.07 - l)], 9, HONIG, 0.95, roh=False)
        for i, (x, y, w) in enumerate(((-0.55, 0.03, 0.4), (0.48, 0.04, -0.7), (0.62, 0.02, 1.2), (-0.38, 0.03, 2.0), (0.32, 0.03, 2.6))):
            cr.save(); cr.translate(x, y); cr.rotate(w)
            M.pfad([(-0.07, -0.02), (0.06, -0.025), (0.08, 0.02), (0.0, 0.04), (-0.06, 0.02)])
            M.fuell(PAPIER if i % 2 else PAPIER_D, 6); cr.restore()
        meta.update(mitte=M.P((0, 0.15)), unten=M.P((0, 0)), flugloch=M.P((0, 0.2)), aufhaenge=None)
        M.fertig()
    TB.koernung(tmp, 0.04)
    ctx = cairo.Context(sf); ctx.set_source_surface(tmp, 0, 0); ctx.paint()
    TB.speichern(sf, ziel_png)
    meta.update(figur="bienenstock", zustand=zust, t=round(t, 3), datei=str(ziel_png) if ziel_png else None, groesse=[TB.B, TB.H],
                fuss=list(TB.FUSS), px_je_m=round(TB.PX_JE_M, 2))
    return meta
