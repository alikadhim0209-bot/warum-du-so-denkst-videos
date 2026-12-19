# -*- coding: utf-8 -*-
"""tiere01 - Requisiten als Sprites (gleiche Flaeche/Massstab: 1620 x 1500, Fusspunkt (810, 1370), 575,6 px/m).

    from requisiten_tiere import zeichne_requisit
    zeichne_requisit("dornenbusch", dict(wackeln=1, t=0.3, fell=True), "d.png")

dornenbusch : breite_m (1,4), hoehe_m (0,8), wackeln 0..1 (zittert mit t, wenn der Baer durchbricht), fell=True (Fellbueschel haengen
              an den Dornen), seed. Meta: kasten.
blume       : hoehe_m (0,45), farbe (Bluetenblaetter), wippen 0..1, beugen (Grad, z. B. wenn der Baer schnuppert). Meta: bluete.
federn      : anzahl (12), quelle (m), t, art (Farben aus gefluegel.ART), streuung (m) - Federn steigen auf, trudeln, fallen.
futtertrog  : laenge_m (1,0), koerner 0..1 (Fuellstand), wackeln 0..1, spritzer 0..1 (Koerner fliegen beim Rempeln). Meta: rand_oben.
sitzstange  : breite_m (1,2), hoehe_m (Std. 0 = Fusspunkt ist die Oberkante der Stange; Beine/Pfosten reichen bis boden_m darunter),
              boden_m (0,9), licht. Meta: oben (Oberkante Mitte).
sprechblase : breite_m (1,0), hoehe_m (0,55), art rede | ruf (zackig), spitze (x, y in m, wohin der Zipfel zeigt), mitte (m),
              text (optional; Std. leer, Text kommt spaeter), wackeln 0..1. Meta: innen (Kasten fuer Text/Bild, px).
gedankenblase: wie sprechblase (Wolkenform, 3 Kreise zur Spitze), mitte, breite_m, hoehe_m, spitze. Meta: innen.
"""
import math
import random

import cairo

import tier_basis as TB
from tier_basis import add, rot, weich, klemm


def _ende(M, tmp, surface, ziel_png, meta, name, korn=0.04):
    M.fertig()
    if korn:
        TB.koernung(tmp, korn)
    sf = TB.neue_flaeche(surface)
    ctx = cairo.Context(sf); ctx.set_source_surface(tmp, 0, 0); ctx.paint()
    TB.speichern(sf, ziel_png)
    meta.update(figur=name, datei=str(ziel_png) if ziel_png else None, groesse=[TB.B, TB.H], fuss=list(TB.FUSS),
                px_je_m=round(TB.PX_JE_M, 2))
    return meta


def dornenbusch(M, z, t):
    rng = random.Random(int(z.get("seed", 4)))
    bw, bh = float(z.get("breite_m", 1.4)), float(z.get("hoehe_m", 0.8))
    wa = float(z.get("wackeln", 0.0))
    # Grundmasse (dunkles Laub hinten)
    for i in range(7):
        x = (i / 6 - 0.5) * bw * 0.8
        r = bh * (0.35 + 0.15 * rng.random())
        y = r * 0.7 + 0.1 * rng.random() * bh
        dx = 0.02 * wa * math.sin(t * 30 + i)
        M.ell(x + dx, y, r * 0.9, r * 0.75); M.fuell("#3f5a2c" if i % 2 else "#4a6a33", 7)
    # Dornenzweige
    for i in range(14):
        x0 = (rng.random() - 0.5) * bw * 0.7
        a = math.radians(40 + 100 * rng.random())
        l = bh * (0.6 + 0.5 * rng.random())
        k = 0.25 * (rng.random() - 0.5)
        pts = []
        for j in range(6):
            s = j / 5
            sw = 0.03 * wa * math.sin(t * 28 + i + s * 3) * s
            pts.append((x0 + math.cos(a + k * s) * l * s + sw, 0.02 + math.sin(a + k * s) * l * s))
        M.strich(pts, 0.022, "#6b4a32", rand=4)
        for j in range(1, 6):                     # Dornen abwechselnd links/rechts
            p, q = pts[j - 1], pts[j]
            d = (q[0] - p[0], q[1] - p[1]); L = math.hypot(*d) or 1
            n = (-d[1] / L, d[0] / L)
            sg = 1 if j % 2 else -1
            b = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
            spitze = add(b, (n[0] * 0.045 * sg + d[0] / L * 0.02, n[1] * 0.045 * sg + d[1] / L * 0.02))
            M.pfad([add(b, (d[0] / L * -0.012, d[1] / L * -0.012)), spitze, add(b, (d[0] / L * 0.012, d[1] / L * 0.012))])
            M.fuell("#d9c9a0", 3)
        for j in (2, 4):                          # Blaetter
            p = pts[j]
            M.ell(p[0] + 0.03, p[1] + 0.01, 0.035, 0.016, a + 0.8); M.fuell("#5d8a3a", 3)
    if z.get("fell"):
        for i in range(5):
            x = (rng.random() - 0.5) * bw * 0.6; y = bh * (0.3 + 0.5 * rng.random())
            for k in range(4):
                M.linie([(x, y), (x + 0.03 * math.cos(k * 1.5), y - 0.04 - 0.01 * k)], 5, "#8a5733", roh=False)
    return dict(kasten=TB.kasten_px(M, [(-bw / 2, bh * 1.1), (bw / 2, 0)]))


def blume(M, z, t):
    h = float(z.get("hoehe_m", 0.45))
    w = math.radians(float(z.get("beugen", 0.0))) + math.radians(4) * float(z.get("wippen", 0.5)) * math.sin(t * 2.5)
    farbe = z.get("farbe", "#e85a8a")
    pts = [(0, 0)]
    for j in range(1, 7):
        s = j / 6
        pts.append((math.sin(w * s) * h * s, math.cos(w * s) * h * s))
    M.strich(pts, 0.016, "#4f8a36", rand=4)
    for s, sg in ((0.35, 1), (0.55, -1)):
        p = pts[int(s * 6)]
        M.cr.save(); M.cr.translate(*p); M.cr.rotate(-w * s + sg * 0.7)
        M.cr.move_to(0, 0); M.cr.curve_to(sg * 0.03, 0.03, sg * 0.09, 0.03, sg * 0.11, 0.0); M.cr.curve_to(sg * 0.08, -0.02, sg * 0.03, -0.02, 0, 0)
        M.fuell("#5d9a3e", 4); M.cr.restore()
    k = pts[-1]
    for i in range(6):
        a = i * math.pi / 3 + w
        M.ell(k[0] + math.cos(a) * 0.045, k[1] + math.sin(a) * 0.045, 0.04, 0.025, a); M.fuell(farbe, 5)
    M.ell(k[0], k[1], 0.03, 0.03); M.fuell("#f6c431", 5)
    return dict(bluete=M.P(k))


def federn(M, z, t):
    import gefluegel as G
    a = G.ART[z.get("art", "hahn")]
    n = int(z.get("anzahl", 12))
    q = z.get("quelle", (0.0, 0.4))
    st = float(z.get("streuung", 0.6))
    for i in range(n):
        ph = (t * 0.5 + TB.rausch(i, 9)) % 1.0
        x = q[0] + (TB.rausch(i, 3) - 0.5) * st * (0.4 + ph) + 0.06 * math.sin(t * 3 + i)
        y = q[1] + 0.35 * math.sin(math.pi * ph) * (0.5 + TB.rausch(i, 4)) - 0.3 * ph * ph
        if y < 0.01:
            y = 0.01
        farbe = [a["koerper"], a["kragen"], a["fluegel_spitze"]][i % 3]
        G.feder(M, (x, y), t * 2.5 + i, 0.07 + 0.04 * TB.rausch(i, 5), farbe)
    return {}


def futtertrog(M, z, t):
    L = float(z.get("laenge_m", 1.0))
    wa = float(z.get("wackeln", 0.0))
    dx = 0.01 * wa * math.sin(t * 40)
    M.cr.save(); M.cr.translate(dx, 0)
    for x in (-L / 2 + 0.06, L / 2 - 0.06):     # Fuesse
        M.pfad([(x - 0.05, 0), (x + 0.05, 0), (x + 0.02, 0.08), (x - 0.02, 0.08)]); M.fuell("#6b4a32", 6)
    M.pfad([(-L / 2, 0.24), (L / 2, 0.24), (L / 2 - 0.06, 0.07), (-L / 2 + 0.06, 0.07)])
    M.fuell_verlauf(M.verlauf(0, 0.24, 0, 0.07, (0, "#a8784c"), (1, "#7a5232")), 7)
    for k in range(1, 3):
        y = 0.07 + k * 0.057
        M.linie([(-L / 2 + 0.06 - (0.06 * (y - 0.07) / 0.17), y), (L / 2 - 0.06 + (0.06 * (y - 0.07) / 0.17), y)], 3, "#5a3a22", 0.6)
    fu = klemm(float(z.get("koerner", 0.8)))
    rng = random.Random(2)
    M.ell(0, 0.24, L / 2 - 0.01, 0.035); M.fuell("#5a3a22", 6)
    if fu > 0:
        M.cr.save(); M.ell(0, 0.24, L / 2 - 0.02, 0.03); M.cr.clip()
        M.ell(0, 0.235 + 0.02 * fu, L / 2 - 0.03, 0.03); M.fuell("#e8c060", 0)
        for i in range(80):
            M.ell((rng.random() - 0.5) * (L - 0.08), 0.24 + (rng.random() - 0.5) * 0.04, 0.008, 0.006); M.farbe("#c9962e"); M.cr.fill()
        M.cr.restore()
    sp = float(z.get("spritzer", 0.0))
    if sp > 0:
        for i in range(int(20 * sp)):
            ph = (t * 1.6 + TB.rausch(i, 3)) % 1.0
            x = (TB.rausch(i, 4) - 0.5) * L + (TB.rausch(i, 6) - 0.5) * 0.6 * ph
            y = 0.25 + 0.35 * math.sin(math.pi * ph) * TB.rausch(i, 5)
            M.ell(x, y, 0.009, 0.007); M.fuell("#e8c060", 2)
    M.cr.restore()
    return dict(rand_oben=M.P((0, 0.24)))


def sitzstange(M, z, t):
    bw = float(z.get("breite_m", 1.2))
    bo = float(z.get("boden_m", 0.9))
    r = 0.03
    for x in (-bw / 2 + 0.05, bw / 2 - 0.05):
        M.pfad([(x - 0.03, -bo), (x + 0.03, -bo), (x + 0.03, -r), (x - 0.03, -r)])
        M.fuell_verlauf(M.verlauf(x - 0.03, 0, x + 0.03, 0, (0, "#8a6440"), (1, "#5e4028")), 6)
    M.pfad([(-bw / 2, -2 * r), (bw / 2, -2 * r), (bw / 2, 0), (-bw / 2, 0)])
    M.fuell_verlauf(M.verlauf(0, 0, 0, -2 * r, (0, "#b08458"), (1, "#6b4a32")), 6)
    M.linie([(-bw / 2 + 0.1, -0.02), (bw / 2 - 0.2, -0.025)], 3, "#5a3a22", 0.5)
    M.glanz([(-bw / 2 + 0.05, -0.006), (bw / 2 - 0.05, -0.006)], 4, 0.35)
    return dict(oben=M.P((0, 0)))


def _blase_text(M, text, mitte, bw, bh):
    if not text:
        return
    cr = M.cr
    cr.save(); cr.translate(*mitte); cr.scale(1, -1)
    cr.select_font_face("Arial", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    g = bh * 0.32
    cr.set_font_size(g)
    e = cr.text_extents(text)
    if e.width > bw * 0.85:
        g *= bw * 0.85 / e.width; cr.set_font_size(g); e = cr.text_extents(text)
    cr.move_to(-e.width / 2 - e.x_bearing, -e.height / 2 - e.y_bearing)
    cr.set_source_rgb(*TB.hexc(TB.TINTE)); cr.show_text(text)
    cr.restore()


def sprechblase(M, z, t):
    mx, my = z.get("mitte", (0.0, 1.0))
    bw, bh = float(z.get("breite_m", 1.0)), float(z.get("hoehe_m", 0.55))
    sx, sy = z.get("spitze", (mx - bw * 0.35, my - bh * 0.9))
    wa = float(z.get("wackeln", 0.0))
    s = 1.0 + 0.04 * wa * math.sin(t * 18)
    cr = M.cr
    cr.save(); cr.translate(mx, my); cr.scale(s, s); cr.translate(-mx, -my)
    ruf = z.get("art", "rede") == "ruf"

    def form(d=0.0):
        if ruf:
            M.pfad([(mx + math.cos(i * 2 * math.pi / 18) * (bw / 2 * (1.0 if i % 2 == 0 else 0.80) * 1.08 - d),
                     my + math.sin(i * 2 * math.pi / 18) * (bh / 2 * (1.0 if i % 2 == 0 else 0.80) * 1.12 - d)) for i in range(18)])
        else:
            M.ell(mx, my, bw / 2 - d, bh / 2 - d)
    a0 = math.atan2(sy - my, sx - mx)
    b1 = (mx + math.cos(a0 - 0.22) * bw * 0.42, my + math.sin(a0 - 0.22) * bh * 0.42)
    b2 = (mx + math.cos(a0 + 0.22) * bw * 0.42, my + math.sin(a0 + 0.22) * bh * 0.42)
    M.pfad([b1, (sx, sy), b2]); M.fuell("#fffdf8", 9, roh=True)          # Zipfel
    form(); M.fuell("#fffdf8", 9, roh=True)                               # Blase
    c = ((b1[0] + b2[0] + sx) / 3, (b1[1] + b2[1] + sy) / 3)
    M.pfad([TB.lerp(q, c, 0.12) for q in (b1, (sx, sy), b2)]); M.fuell("#fffdf8", 0, roh=True)   # Naht weg
    form(0.0); M.cr.new_path()
    _blase_text(M, z.get("text", ""), (mx, my), bw, bh)
    cr.restore()
    return dict(innen=TB.kasten_px(M, [(mx - bw * 0.36, my + bh * 0.33), (mx + bw * 0.36, my - bh * 0.33)]), spitze=M.P((sx, sy)))


def gedankenblase(M, z, t):
    mx, my = z.get("mitte", (0.0, 1.0))
    bw, bh = float(z.get("breite_m", 1.0)), float(z.get("hoehe_m", 0.65))
    sx, sy = z.get("spitze", (mx - bw * 0.45, my - bh * 0.95))
    cr = M.cr
    sch = 1.0 + 0.015 * math.sin(t * 2.0)
    pts = []
    n = 11
    for i in range(n):
        a = i * 2 * math.pi / n
        pts.append((mx + math.cos(a) * bw / 2 * 0.86 * sch, my + math.sin(a) * bh / 2 * 0.8 * sch))
    # Wolke: Kreise auf dem Rand, dann gemeinsame Innenflaeche
    r = min(bw, bh) * 0.2
    for q in pts:
        M.ell(q[0], q[1], r, r)
    M.ell(mx, my, bw / 2 * 0.86, bh / 2 * 0.8)
    cr.set_fill_rule(cairo.FILL_RULE_WINDING)
    M.farbe("#fffdf8", roh=True); cr.fill_preserve(); M.rand(9)
    for q in pts:
        M.ell(q[0], q[1], r - 0.008, r - 0.008)
    M.ell(mx, my, bw / 2 * 0.86, bh / 2 * 0.8)
    M.farbe("#fffdf8", roh=True); cr.fill()
    for k, f in enumerate((0.55, 0.3, 0.12)):          # drei kleine Kreise zur Spitze
        a = (mx + (sx - mx) * (1 - f * 0.9), my + (sy - my) * (1 - f * 0.9))
        a = (sx + (mx - sx) * (0.15 + 0.22 * (2 - k)) * 0.9, sy + (my - sy) * (0.15 + 0.22 * (2 - k)) * 0.9)
        rr = min(bw, bh) * (0.035 + 0.03 * (2 - k))
        M.ell(a[0], a[1], rr, rr); M.fuell("#fffdf8", 8, roh=True)
    _blase_text(M, z.get("text", ""), (mx, my), bw, bh)
    return dict(innen=TB.kasten_px(M, [(mx - bw * 0.38, my + bh * 0.33), (mx + bw * 0.38, my - bh * 0.33)]), spitze=M.P((sx, sy)))


# ================================================================== tiere02 (13.12.): Saege, Kalenderblatt, Rauch, Fragezeichen, Handy-Display
SAEGE_STD = dict(x0=-0.78, laenge_m=1.55, y=0.45, hoehe_griff=0.24, hoehe_spitze=0.15, griff_l=0.32)


def saege_masse(z):
    """Masse der Saege (Meter). y = Zahnspitzen-Linie (Unterkante), x0 = linkes Griffende. Rueckgabe (d, x_klinge_anfang, x_spitze)."""
    d = {k: float((z or {}).get(k, v)) for k, v in SAEGE_STD.items()}
    xg = d["x0"] + d["griff_l"] - 0.04
    xe = d["x0"] + d["laenge_m"]
    return d, xg, xe


def klinge_kanten(x, z):
    """(y_unten = Zahnspitzen, y_oben = Ruecken) der Klinge an der Stelle x - gleiche Werte nutzt schlange.wickel_pfad."""
    d, xg, xe = saege_masse(z)
    w = klemm((x - xg) / (xe - xg))
    return d["y"], d["y"] + d["hoehe_griff"] + (d["hoehe_spitze"] - d["hoehe_griff"]) * w


def _stern(M, x, y, r, a=1.0, dreh=0.0):
    cr = M.cr
    g = cairo.RadialGradient(x, y, 0, x, y, r * 1.6)
    g.add_color_stop_rgba(0, 1, 1, 0.95, 0.85 * a); g.add_color_stop_rgba(1, 1, 1, 0.9, 0.0)
    cr.set_source(g); M.ell(x, y, r * 1.6, r * 1.6); cr.fill()
    pts = []
    for i in range(8):
        w = dreh + i * math.pi / 4
        rr = r if i % 2 == 0 else r * 0.22
        pts.append((x + math.cos(w) * rr, y + math.sin(w) * rr))
    M.glatt(pts, True, 3); cr.set_source_rgba(1, 1, 0.97, a); cr.fill()


class _Spiegel:
    """Zeichen-Proxy: spiegelt die Saege so, dass die Zaehne oben liegen und der flache Ruecken unten auf y bleibt
    (je Stelle x: y' = y0 + h(x) - (y - y0); am Griff ist das ein reiner Spiegel)."""
    def __init__(self, M, f):
        self._M, self._f = M, f

    def __getattr__(self, k):
        return getattr(self._M, k)

    def pfad(self, pts, *a, **k):
        return self._M.pfad([self._f(p) for p in pts], *a, **k)

    def glatt(self, pts, *a, **k):
        return self._M.glatt([self._f(p) for p in pts], *a, **k)

    def linie(self, pts, *a, **k):
        return self._M.linie([self._f(p) for p in pts], *a, **k)

    def glanz(self, pts, *a, **k):
        return self._M.glanz([self._f(p) for p in pts], *a, **k)

    def ell(self, x, y, *a, **k):
        q = self._f((x, y)); return self._M.ell(q[0], q[1], *a, **k)

    def verlauf(self, x0, y0, x1, y1, *st, **k):
        a = self._f((x0, y0)); b = self._f((x1, y1)); return self._M.verlauf(a[0], a[1], b[0], b[1], *st, **k)


def saege(M, z, t):
    """zaehne_oben=True (tiere02 v2, Ali 13.12.): Zaehne zeigen nach oben, flacher Ruecken liegt auf dem Klotz.
    blut=[(x, staerke 0..1), ...]: Blut an den Zaehnen an diesen Stellen (wo sich die Schlange geschnitten hat)."""
    if z.get("zaehne_oben"):
        d, xg, xe = saege_masse(z)
        y0 = d["y"]

        def f(p):
            h = klinge_kanten(p[0], z)[1] - y0
            return (p[0], y0 + h - (p[1] - y0))
        zz = dict(z); zz.pop("zaehne_oben"); bl = float(zz.pop("blitz", 0.0))
        meta = _saege_roh(_Spiegel(M, f), zz, t)
        for x, st in z.get("blut") or []:                     # Blut auf den Zaehnen: Fleck + Tropfen laufen an der Klinge herab
            st = klemm(float(st))
            if st < 0.02:
                continue
            yt = klinge_kanten(x, z)[1]
            M.glatt([(x - 0.045, yt + 0.004), (x - 0.02, yt + 0.012), (x + 0.02, yt + 0.012), (x + 0.045, yt + 0.004),
                     (x + 0.03, yt - 0.02), (x - 0.03, yt - 0.02)], True, 6)
            M.fuell("#b3122c", 2.0, a=0.9 * st, roh=True)
            for k, dx in enumerate((-0.022, 0.006, 0.026)):
                ln = (0.03 + 0.025 * k) * st
                M.linie([(x + dx, yt - 0.01), (x + dx, yt - 0.01 - ln)], 6, "#9e0f26", 0.85 * st)
                M.ell(x + dx, yt - 0.012 - ln, 0.0075, 0.009); M.fuell("#b3122c", 1.5, a=0.85 * st, roh=True)
        if bl > 0.01:
            bx = float(z.get("blitz_x", xg + (xe - xg) * 0.25))
            _stern(M, bx, klinge_kanten(bx, z)[1] + 0.01, 0.14 * bl, 1.0, t * 1.5)
        return meta
    return _saege_roh(M, z, t)


def _saege_roh(M, z, t):
    """Fuchsschwanz: Holzgriff (geschlossen, Griffloch, 3 Messingnieten), Klinge mit Zahnreihe unten, Glanz, Blitz-Stern.
    teil: alles | klinge | griff. blitz 0..1 an blitz_x (m), glanz_x (wandernder Glanzstreifen, Std. mit t)."""
    d, xg, xe = saege_masse(z)
    y0 = d["y"]
    zahn = 0.026
    teil = z.get("teil", "alles")
    cr = M.cr
    if teil in ("alles", "klinge"):
        yo0, yo1 = y0 + d["hoehe_griff"], y0 + d["hoehe_spitze"]
        # Zaehne (Spitzen auf y0), leicht nach vorn geneigt
        n = int((xe - xg - 0.02) / 0.03)
        zpts = [(xe - 0.005, y0 + zahn)]
        for i in range(n, -1, -1):
            x = xg + 0.02 + i * (xe - xg - 0.03) / n
            zpts += [(x + 0.012, y0), (x - 0.006, y0 + zahn)]
        umriss = [(xg, yo0), (xe - 0.02, yo1), (xe, yo1 - 0.02), (xe, y0 + zahn)] + zpts[1:] + [(xg, y0 + zahn)]
        M.pfad(umriss)
        M.fuell_verlauf(M.verlauf(0, yo0, 0, y0, (0, "#eef2f6"), (0.35, "#c4ccd6"), (0.55, "#f7f9fb"), (0.8, "#a9b3bf"),
                                  (1, "#8e98a6")), 6)
        cr.save(); M.pfad(umriss); cr.clip()
        gx = float(z.get("glanz_x", xg + (xe - xg) * ((t * 0.25) % 1.0)))
        M.pfad([(gx - 0.05, y0 - 0.02), (gx + 0.02, y0 - 0.02), (gx + 0.12, yo0 + 0.02), (gx + 0.05, yo0 + 0.02)])
        cr.set_source_rgba(1, 1, 1, 0.55); cr.fill()
        M.linie([(xg, y0 + zahn + 0.006), (xe, y0 + zahn + 0.006)], 3, "#7c8694", 0.6)       # Schleifkante
        cr.restore()
        M.glanz([(xg + 0.05, yo0 - 0.025), (xe - 0.08, yo1 - 0.025)], 5, 0.7)
        bl = float(z.get("blitz", 0.0))
        if bl > 0.01:
            bx = float(z.get("blitz_x", xg + (xe - xg) * 0.25))
            _stern(M, bx, klinge_kanten(bx, z)[1] - 0.03, 0.14 * bl, 1.0, t * 1.5)
    if teil in ("alles", "griff"):
        x0, gl = d["x0"], d["griff_l"]
        yt, yb = y0 + d["hoehe_griff"] + 0.07, y0 - 0.03
        aussen = TB.catmull([(x0 + 0.02, yb + 0.02), (x0 + gl * 0.5, yb), (x0 + gl, yb + 0.02), (x0 + gl + 0.01, yt - 0.04),
                             (x0 + gl * 0.7, yt), (x0 + gl * 0.25, yt + 0.01), (x0 - 0.01, yt - 0.06), (x0 - 0.02, yb + 0.12)], 8)
        loch = TB.catmull([(x0 + 0.08, yb + 0.10), (x0 + gl * 0.62, yb + 0.09), (x0 + gl * 0.70, yt - 0.10),
                           (x0 + gl * 0.42, yt - 0.07), (x0 + 0.06, yt - 0.12)], 8)
        cr.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        M.pfad(aussen); M.pfad(loch)
        M.fuell_verlauf(M.verlauf(x0, yt, x0 + gl, yb, (0, "#c9874a"), (0.5, "#a8652f"), (1, "#7a4420")), 7)
        cr.set_fill_rule(cairo.FILL_RULE_WINDING)
        for k in range(4):                                     # Holzmaserung
            M.linie([(x0 + 0.02, yb + 0.03 + k * 0.025), (x0 + 0.07, yb + 0.035 + k * 0.025)], 2.5, "#6b3a1c", 0.45)
        M.glanz([(x0 + 0.02, yt - 0.06), (x0 + gl * 0.3, yt - 0.005), (x0 + gl * 0.7, yt - 0.01)], 5, 0.45)
        for yy in (y0 + 0.05, y0 + d["hoehe_griff"] * 0.55, y0 + d["hoehe_griff"] - 0.03):   # Messingnieten
            M.ell(x0 + gl - 0.02, yy, 0.016, 0.016); M.fuell("#e2b443", 4)
            M.ell(x0 + gl - 0.025, yy + 0.005, 0.005, 0.005); cr.set_source_rgba(1, 1, 0.9, 0.9); cr.fill()
    return dict(klinge=TB.kasten_px(M, [(xg, y0 + d["hoehe_griff"]), (xe, y0)]), griff=M.P((d["x0"] + d["griff_l"] * 0.4, y0 + 0.1)),
                spitze=M.P((xe, y0 + d["hoehe_spitze"] / 2)),
                blitz=M.P((float(z.get("blitz_x", xg + (xe - xg) * 0.25)), klinge_kanten(float(z.get("blitz_x", xg + (xe - xg) * 0.25)), z)[1] - 0.03)))


def kalenderblatt(M, z, t):
    """Abreisskalender-Blatt, das wegfliegt: mitte (m), groesse_m (0,32), zahl, monat ('MAERZ'), dreh (Grad, Std. mit t),
    flattern (Blatt kippt um die Hochachse: Breite * cos), flug=(vx, vy) m/s (mit t verschoben)."""
    cr = M.cr
    mx, my = z.get("mitte", (0.0, 1.0))
    vx, vy = z.get("flug", (0.0, 0.0))
    mx += vx * t; my += vy * t - 0.1 * t * t * (1 if vy else 0)
    g = float(z.get("groesse_m", 0.32))
    dreh = math.radians(float(z.get("dreh", 25 * math.sin(t * 3.1) + 40 * t)))
    fl = 0.35 + 0.65 * abs(math.cos(t * 4.2 + float(z.get("phase", 0.0)))) if z.get("flattern", True) else 1.0
    cr.save(); cr.translate(mx, my); cr.rotate(dreh); cr.scale(fl, 1.0)
    w, h = g * 0.8, g
    M.pfad([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]); M.fuell("#fffdf6", 6, roh=True)
    M.pfad([(-w / 2, h / 2 - h * 0.26), (w / 2, h / 2 - h * 0.26), (w / 2, h / 2), (-w / 2, h / 2)]); M.fuell("#d8393c", 6, roh=True)
    for k in range(5):                                           # Abriss-Zacken oben
        M.ell(-w / 2 + w * (k + 0.5) / 5, h / 2, w * 0.035, w * 0.035); M.fuell("#fffdf6", 3, roh=True)
    _blase_text_farbe(M, str(z.get("monat", "TAG")), (0, h / 2 - h * 0.13), w * 0.9, h * 0.30, "#fffdf6")
    _blase_text_farbe(M, str(z.get("zahl", 12)), (0, -h * 0.12), w, h * 0.85, TB.TINTE)
    cr.restore()
    return dict(mitte=M.P((mx, my)))


def _blase_text_farbe(M, text, mitte, bw, bh, farbe):
    cr = M.cr
    cr.save(); cr.translate(*mitte); cr.scale(1, -1)
    cr.select_font_face("Arial", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    g = bh * 0.62
    cr.set_font_size(g)
    e = cr.text_extents(text)
    if e.width > bw * 0.85:
        g *= bw * 0.85 / e.width; cr.set_font_size(g); e = cr.text_extents(text)
    cr.move_to(-e.width / 2 - e.x_bearing, -e.height / 2 - e.y_bearing)
    cr.set_source_rgb(*TB.hexc(farbe)); cr.show_text(text)
    cr.restore()


def rauch(M, z, t):
    """Kleine Rauchwoelkchen steigen auf, wachsen, werden heller und verblassen: quelle (m), anzahl (6), hoehe_m (0,6),
    farbe (#8e8a90), staerke 0..1."""
    cr = M.cr
    qx, qy = z.get("quelle", (0.0, 0.5))
    n = int(z.get("anzahl", 6))
    hm = float(z.get("hoehe_m", 0.6))
    st = float(z.get("staerke", 1.0))
    for i in range(n):
        ph = (t * 0.55 + i / n) % 1.0
        x = qx + 0.05 * math.sin(ph * 5 + i) + 0.06 * ph * (TB.rausch(i, 2) - 0.5)
        y = qy + hm * ph
        r = 0.03 + 0.09 * ph
        a = st * (1 - ph) ** 1.2 * min(1.0, ph * 6)
        f = TB.misch(z.get("farbe", "#8e8a90"), "#e8e4ea", ph * 0.7)
        for k, (dx, dy, rr) in enumerate(((0, 0, 1.0), (-0.6, -0.2, 0.7), (0.6, -0.15, 0.75), (0.1, 0.45, 0.65))):
            M.ell(x + dx * r, y + dy * r, r * rr, r * rr)
        cr.set_source_rgba(*TB.hexc(TB.TINTE), a * 0.8); cr.set_line_width(M.px(5)); cr.stroke_preserve()
        cr.set_source_rgba(f[0], f[1], f[2], a); cr.fill()
    return dict(quelle=M.P((qx, qy)))


def fragezeichen(M, z, t):
    """Grosses gezeichnetes Fragezeichen (Strich + Punkt, Kontur), wackelt: mitte (m), groesse_m (0,35), farbe, wackeln 0..1, pop 0..1."""
    cr = M.cr
    mx, my = z.get("mitte", (0.0, 1.2))
    g = float(z.get("groesse_m", 0.35)) * (0.3 + 0.7 * weich(float(z.get("pop", 1.0))) + 0.15 * math.sin(math.pi * klemm(float(z.get("pop", 1.0)))))
    wa = float(z.get("wackeln", 1.0))
    cr.save(); cr.translate(mx, my); cr.rotate(math.radians(10 * wa * math.sin(t * 6))); cr.scale(g, g)
    bogen = [(-0.22, 0.25), (-0.1, 0.42), (0.12, 0.42), (0.24, 0.26), (0.18, 0.08), (0.02, -0.02), (0.0, -0.18)]
    k = TB.catmull(bogen, 8, zu=False)
    f = z.get("farbe", "#f6c431")
    M.pfad(k, False); cr.set_source_rgb(*TB.hexc(TB.TINTE)); cr.set_line_width(0.17); cr.stroke()
    M.pfad(k, False); cr.set_source_rgb(*TB.hexc(f)); cr.set_line_width(0.11); cr.stroke()
    M.ell(0.0, -0.38, 0.085, 0.085); M.fuell(f, 7, roh=True)
    M.pfad(k[:12], False); cr.set_source_rgba(1, 1, 1, 0.55); cr.set_line_width(0.03); cr.stroke()
    cr.restore()
    return dict(mitte=M.P((mx, my)))


def handy_display(M, z, t):
    """Handy-Display als eigene Flaeche (fuer Nahaufnahmen/Einblendung): Kommentar-Karte(n) auf hellem App-Bildschirm.
    mitte (m), breite_m (0,9; Hoehe 2,05 x), karten = [dict(name, text, zeit, herz, neu 0..1 (ploppt ein))],
    eingabe (Text im Antwortfeld, tippen 0..1 = wie viel davon schon getippt), dunkel=True (Nachtmodus).
    Schrift: Arial fett; Emojis als gezeichnete Smileys (Platzhalter :lach:). Meta: display (Kasten px)."""
    cr = M.cr
    mx, my = z.get("mitte", (0.0, 1.1))
    bw = float(z.get("breite_m", 0.9)); bh = bw * 2.05
    dk = bool(z.get("dunkel", False))
    hg, tx, kart = ("#15171c", "#f2f2f2", "#262a31") if dk else ("#f4f5f7", "#1c1d22", "#ffffff")
    x0, y0 = mx - bw / 2, my - bh / 2

    def rrect(x, y, w, h, r):
        cr.new_sub_path()
        cr.arc(x + w - r, y + r, r, -math.pi / 2, 0); cr.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
        cr.arc(x + r, y + h - r, r, math.pi / 2, math.pi); cr.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); cr.close_path()
    rrect(x0 - 0.04, y0 - 0.04, bw + 0.08, bh + 0.08, 0.1); M.fuell("#202228", 8, roh=True)        # Gehaeuse
    rrect(x0, y0, bw, bh, 0.07); M.fuell(hg, 0, roh=True)
    rrect(mx - 0.11, y0 + bh - 0.06, 0.22, 0.04, 0.02); M.fuell("#202228", 0, roh=True)            # Kamera-Insel
    M.ell(mx + 0.06, y0 + bh - 0.04, 0.012, 0.012); M.fuell("#3b4a66", 0, roh=True)

    def text(s, x, y, gr, farbe, fett=True):
        cr.save(); cr.translate(x, y); cr.scale(1, -1)
        cr.select_font_face("Arial", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if fett else cairo.FONT_WEIGHT_NORMAL)
        cr.set_font_size(gr)
        teile = s.split(":lach:")
        xx = 0.0
        for k, tl in enumerate(teile):
            if tl:
                cr.move_to(xx, 0); cr.set_source_rgb(*TB.hexc(farbe)); cr.show_text(tl); xx += cr.text_extents(tl).x_advance
            if k < len(teile) - 1:                             # Lach-Smiley gezeichnet
                r = gr * 0.5
                cr.arc(xx + r, -r * 0.8, r, 0, 7); cr.set_source_rgb(1.0, 0.8, 0.2); cr.fill_preserve()
                cr.set_source_rgb(*TB.hexc(TB.TINTE)); cr.set_line_width(gr * 0.07); cr.stroke()
                cr.arc(xx + r, -r * 0.7, r * 0.55, 0.1, math.pi - 0.1); cr.set_source_rgb(0.45, 0.15, 0.2); cr.fill()
                for sx in (-0.35, 0.35):
                    cr.move_to(xx + r + sx * r - 0.15 * r, -r * 1.25); cr.line_to(xx + r + sx * r + 0.15 * r, -r * 1.05)
                    cr.set_line_width(gr * 0.08); cr.stroke()
                cr.arc(xx + r - r * 0.85, -r * 0.95, r * 0.18, 0, 7); cr.set_source_rgb(0.5, 0.8, 1.0); cr.fill()
                xx += 2 * r + gr * 0.15
        cr.restore()
    text("Kommentare", x0 + 0.06, y0 + bh - 0.15, bw * 0.075, tx)
    M.linie([(x0 + 0.04, y0 + bh - 0.19), (x0 + bw - 0.04, y0 + bh - 0.19)], 2, "#9aa0aa", 0.6)
    y = y0 + bh - 0.24
    for i, k in enumerate(z.get("karten", [dict(name="user_4821", text="Was ist DAS denn? :lach:", zeit="2 Min.", herz=12)])):
        neu = klemm(float(k.get("neu", 1.0)))
        if neu <= 0:
            continue
        kh = bw * 0.36                                          # v2: Karte hoeher, Nachricht deutlich unter dem Profil-Kreis
        sk = 0.6 + 0.4 * weich(neu) + 0.08 * math.sin(math.pi * neu)
        cx, cy = mx, y - kh / 2
        cr.save(); cr.translate(cx, cy); cr.scale(sk, sk); cr.translate(-cx, -cy)
        rrect(x0 + 0.035, y - kh, bw - 0.07, kh, 0.035); M.fuell(kart, 4, roh=True)
        M.ell(x0 + 0.1, y - kh * 0.24, bw * 0.05, bw * 0.05); M.fuell(k.get("farbe", "#7aa7e6"), 3, roh=True)
        text("@" + k.get("name", "user"), x0 + 0.17, y - kh * 0.29, bw * 0.05, "#6b7280")
        text(k.get("text", ""), x0 + 0.07, y - kh * 0.66, bw * 0.068, tx)
        text(f"{k.get('zeit', 'jetzt')}   ♥ {k.get('herz', 0)}", x0 + 0.07, y - kh * 0.89, bw * 0.045, "#8a8f99", fett=False)
        cr.restore()
        y -= kh + 0.03
    ein = z.get("eingabe")
    if ein is not None:
        tp = klemm(float(z.get("tippen", 1.0)))
        rrect(x0 + 0.035, y0 + 0.05, bw - 0.07, 0.11, 0.05); M.fuell(kart, 3, roh=True)
        s = ein[:int(round(len(ein) * tp))]
        text(s + ("|" if (t * 2) % 1 < 0.5 else ""), x0 + 0.07, y0 + 0.09, bw * 0.06, tx)
    return dict(display=TB.kasten_px(M, [(x0, y0 + bh), (x0 + bw, y0)]))


REQUISITEN = {"dornenbusch": dornenbusch, "blume": blume, "federn": federn, "futtertrog": futtertrog, "sitzstange": sitzstange,
              "sprechblase": sprechblase, "gedankenblase": gedankenblase,
              "saege": saege, "kalenderblatt": kalenderblatt, "rauch": rauch, "fragezeichen": fragezeichen, "handy_display": handy_display}
_STD_LICHT = {"dornenbusch": "wald", "blume": "wald", "futtertrog": "hof", "sitzstange": "nacht_stall"}
_KEIN_LICHT = ("sprechblase", "gedankenblase", "fragezeichen", "handy_display")


def zeichne_requisit(name, zustand, ziel_png=None, surface=None):
    z = dict(zustand)
    t = float(z.get("t", 0.0))
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, TB.B, TB.H)
    cr = cairo.Context(tmp)
    licht = "tag" if name in _KEIN_LICHT else z.get("licht", _STD_LICHT.get(name, "tag"))
    M = TB.Mal(cr, float(z.get("groesse", 1.0)), licht, bool(z.get("spiegel", False)))
    if name in ("futtertrog",) and z.get("schatten", True):
        TB.boden_schatten(M, 0.0, float(z.get("laenge_m", 1.0)) * 0.55)
    meta = REQUISITEN[name](M, z, t)
    meta["t"] = round(t, 3)
    return _ende(M, tmp, surface, ziel_png, meta, name, korn=0.0 if name in _KEIN_LICHT + ("rauch",) else 0.04)
