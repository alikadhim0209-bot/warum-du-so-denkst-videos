"""meinung01 - Erweiterung des abgenommenen Figuren-Kits (figur.py bleibt unveraendert).
Kopf, Kopfstrich, Augen, Arme, Beine: genau wie abgenommen. Neu sind nur Rolle/Kleidung/Haare:
    Haare:   lang (offen, mit Pony-Scheitel), zopf (Pferdeschwanz), dutt (Knoten), grau (kurz grau), kurz (Farbe frei)
             Farbe: haarfarbe=("#flaeche", "#glanz")
    Kleid:   ("tshirt", {...}) ("anzug", {...}) ("kleid", {...}) ("pulli", {...}) ("bluse_rock", {...}) + alte (sport, uniform)
    Extras:  aermel=("#f", "#dunkel") kurze Aermel; beinfarbe="#..." (Jeans); schuhe="#..."; bartfarbe="#..."
    Mimik:   weinen (Augen zu, Brauen innen hoch, Mund runter), trauer, angst; Pose-Schluessel traenen=True
    arme_spaeter=True: Arme werden nicht mit der Figur gezeichnet, sondern spaeter mit zeichne_arme() (z. B. ueber dem Tisch).
Benutzung wie figur.Figur:  from kit import figur_m as FM;  f = FM.Figur2("x", haar="lang", haarfarbe=FM.SCHWARZ, kleid=("kleid", {}))
"""
import math
import cairo
from . import figur as F

TINTE = F.TINTE
SCHWARZ = ("#211c26", "#6f6878")
GRAU = ("#77707c", "#c4bec8")
GRAUSCHWARZ = ("#625c68", "#b9b3bd")
BRAUN = ("#5a3626", "#a27d63")
DUNKELBRAUN = ("#3a2a26", "#8c7a72")

# ------------------------------------------------------------------ Mimik
F.MIMIK.setdefault("weinen", ("leer", "zu", "traurig", "traurig"))
F.MIMIK.setdefault("trauer", ("leer", "unten", "traurig", "traurig"))
F.MIMIK.setdefault("angst", ("leer", "gross", "traurig", "offen"))
F.MIMIK.setdefault("ernst", ("neutral", None, None, "gerade"))

_brauen_alt = F._brauen
_augen_alt = F._augen


def _brauen(cr, art):
    if art == "traurig":       # innen hoch, aussen tief
        F.strich(cr, "M 290 392 C 308 386, 332 374, 352 358", 14, F.AUGE)
        F.strich(cr, "M 388 358 C 408 374, 432 386, 450 392", 14, F.AUGE)
    else:
        _brauen_alt(cr, art)


def _augen(cr, art, blick=(0, 0)):
    if art == "unten":         # halb geschlossen, Blick nach unten (Trauer)
        for x, y in (F.EL, F.ER):
            cr.save(); cr.translate(x + blick[0] * 5, y + 12); cr.scale(19, 15)
            cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore(); F.farbe(cr, F.AUGE); cr.fill()
            F.strich(cr, f"M {x-31} {y-2} C {x-12} {y+6}, {x+12} {y+6}, {x+31} {y-2}", 12, F.AUGE)
    else:
        _augen_alt(cr, art, blick)


F._brauen = _brauen
F._augen = _augen


# ------------------------------------------------------------------ Haare (Kopfraum F; Kopf ca. x 188..584, y 246..630)
def _hinten_lang(cr, f, hell, laenge=760):
    d = (f"M 200 400 C 176 500, 178 620, 196 {laenge} C 236 {laenge+24}, 290 {laenge+14}, 316 {laenge-26} L 330 620 "
         f"L 440 620 L 452 {laenge-26} C 478 {laenge+14}, 532 {laenge+24}, 572 {laenge} C 590 620, 592 500, 568 400 Z")
    F.flaeche(cr, d, f, 13)
    F.strich(cr, f"M 210 500 C 204 580, 206 650, 214 {laenge-30}", 8, hell, 0.6)
    F.strich(cr, f"M 558 500 C 564 580, 562 650, 554 {laenge-30}", 8, hell, 0.6)


def _vorn_lang(cr, f, hell):
    # Scheitel links; das Haar liegt oben auf und faellt aussen an der Kopfkante herab (Gesicht bleibt frei)
    d = ("M 186 452 C 160 296, 262 208, 384 208 C 510 208, 612 296, 584 452 C 574 404, 562 372, 544 350 "
         "C 500 322, 440 314, 360 330 C 300 344, 252 360, 226 384 C 208 404, 196 426, 186 452 Z")
    F.flaeche(cr, d, f, 13)
    for q in ("M 300 250 C 330 236, 362 230, 396 232", "M 420 246 C 456 250, 492 262, 520 282", "M 222 330 C 238 296, 262 272, 292 258"):
        F.strich(cr, q, 9, hell, 0.8)


def _zopf_hinten(cr, f, hell):
    F.flaeche(cr, "M 520 270 C 600 260, 650 330, 640 420 C 632 500, 600 560, 612 640 C 570 600, 560 520, 572 440 "
                  "C 580 380, 560 330, 520 310 Z", f, 12)
    F.strich(cr, "M 600 330 C 618 380, 612 440, 598 500", 7, hell, 0.6)


def _dutt_hinten(cr, f, hell):
    cr.save(); cr.translate(392, 214); cr.scale(78, 62); cr.arc(0, 0, 1, 0, 2 * math.pi); cr.restore()
    F.farbe(cr, f); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(13); cr.stroke()
    F.strich(cr, "M 340 200 C 360 176, 410 170, 440 192", 8, hell, 0.8)


def _vorn_glatt(cr, f, hell):
    # straff nach hinten gekaemmt (Dutt/Zopf): schmale Haarkappe mit Strähnen nach hinten
    d = ("M 180 400 C 162 268, 270 214, 384 214 C 498 214, 606 268, 588 400 C 560 352, 520 318, 470 306 "
         "C 420 296, 350 296, 300 306 C 250 318, 206 352, 180 400 Z")
    F.flaeche(cr, d, f, 13)
    for q in ("M 236 300 C 270 262, 320 244, 370 240", "M 400 240 C 450 244, 500 262, 532 296", "M 300 280 C 340 256, 390 250, 430 256"):
        F.strich(cr, q, 7, hell, 0.75)


def _haar(art):
    def zeichne(cr, a):
        f, hell = a.get("haarfarbe", SCHWARZ)
        if art == "lang":
            _vorn_lang(cr, f, hell)
        elif art in ("zopf", "dutt"):
            _vorn_glatt(cr, f, hell)
        elif art in ("grau", "kurz"):
            F._haar_scheitel(cr, f, hell)
        elif art == "kappe_haar":
            F._haar_kappe(cr, f, hell)
    return zeichne


NEUE_HAARE = {k: _haar(k) for k in ("lang", "zopf", "dutt", "grau", "kurz", "kappe_haar")}


# ------------------------------------------------------------------ Kleidung (Rumpfraum F, wie figur.kleid_*)
def _verlauf(x0, x1, f, d):
    g = cairo.LinearGradient(x0, 0, x1, 0)
    for o, c in ((0, d), (0.32, f), (0.82, f), (1, d)):
        g.add_color_stop_rgb(o, *F._hex(c))
    return g


def _rumpf(cr, f, d):
    F.pfad(cr, F.RUMPF); cr.set_source(_verlauf(246, 540, f, d)); cr.fill()


def _rock(cr, f, d, laenge=1185, weit=70):
    """Rock/Kleid-Unterteil: von der Taille ausgestellt, mit Falten."""
    y0 = 880
    pfad = (f"M 252 {y0} C 248 960, {250-weit} {laenge-90}, {246-weit} {laenge} C 330 {laenge+26}, 450 {laenge+26}, {540+weit} {laenge} "
            f"C {534+weit} {laenge-90}, 540 960, 536 {y0} Z")
    F.pfad(cr, pfad); cr.set_source(_verlauf(246 - weit, 540 + weit, f, d)); cr.fill_preserve()
    F.farbe(cr, TINTE); cr.set_line_width(14); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
    for x0, x1 in ((330, 300), (392, 392), (452, 486)):
        F.strich(cr, f"M {x0} {y0+90} C {x0} {y0+180}, {x1} {laenge-80}, {x1} {laenge-10}", 6, TINTE, 0.55)
    F.glanz(cr, f"M {520+weit*0.6} {y0+120} C {528+weit*0.8} {y0+200}, {534+weit*0.9} {laenge-120}, {536+weit} {laenge-60}", 9, 0.35)


def kleid_tshirt(cr, hinten=False, hemd="#f7f4ef", hemd_d="#cfc9d3", hose="#4e6fae", hose_d="#344f86", aufdruck=None):
    F.kleid_sport(cr, hinten=hinten, streifen=False, hemd=hemd, hemd_d=hemd_d, hose=hose, hose_d=hose_d)
    if not hinten:   # Jeans-Naht und Knopf
        F.strich(cr, "M 300 870 C 330 900, 360 916, 392 920", 4, "#d9b26a", 0.9)
        cr.arc(392, 878, 9, 0, 7); F.farbe(cr, "#d9b26a"); cr.fill()


def kleid_anzug(cr, hinten=False, f="#2d2f3b", dunkel="#1b1c25", hemd="#f2efe9", krawatte="#3a3e5c", hose="#24252f"):
    _rumpf(cr, f, dunkel)
    if not hinten:
        F.pfad(cr, "M 336 606 L 392 700 L 452 604 Z"); F.farbe(cr, hemd); cr.fill()
        F.pfad(cr, "M 382 640 L 402 640 L 410 760 L 392 790 L 374 760 Z"); F.farbe(cr, krawatte); cr.fill_preserve()
        F.farbe(cr, TINTE); cr.set_line_width(4); cr.stroke()
        F.pfad(cr, "M 380 618 L 404 618 L 400 642 L 384 642 Z"); F.farbe(cr, krawatte); cr.fill()
        F.strich(cr, "M 322 604 L 360 700 L 330 712 L 392 840", 6)          # Revers links
        F.strich(cr, "M 466 600 L 426 700 L 456 712 L 394 840", 6)          # Revers rechts
        F._knoepfe(cr, 398, (858, 910), "#4b4d5c")
        F.strich(cr, "M 276 760 L 330 756", 5, "#55576a")                  # Brusttasche
    else:
        F.strich(cr, "M 392 620 L 394 960", 6)
    F._rumpf_rand(cr)


def kleid_pulli(cr, hinten=False, f="#3c3f4a", dunkel="#262831", hose="#2a2b33", kragen="#f2efe9"):
    _rumpf(cr, f, dunkel)
    cr.save(); F.pfad(cr, F.RUMPF); cr.clip()
    F.pfad(cr, "M 200 880 C 300 896, 480 894, 600 876 L 600 1000 L 200 1000 Z"); F.farbe(cr, hose); cr.fill()
    cr.restore()
    for x in range(268, 540, 22):                                          # Buendchen-Rippen
        F.strich(cr, f"M {x} 846 L {x+2} 880", 4, dunkel, 0.8)
    F.strich(cr, "M 252 844 C 330 858, 460 856, 540 840", 6)
    if not hinten:
        F.pfad(cr, "M 340 610 L 392 664 L 448 608 L 432 600 L 392 640 L 356 602 Z"); F.farbe(cr, kragen); cr.fill_preserve()
        F.farbe(cr, TINTE); cr.set_line_width(4); cr.stroke()
        F.strich(cr, "M 324 606 C 352 660, 432 660, 466 602", 7)
    F._rumpf_rand(cr)


def kleid_kleid(cr, hinten=False, f="#2c2a33", dunkel="#1a1920", laenge=1180, weit=60, guertel=None):
    _rumpf(cr, f, dunkel)
    if not hinten:
        F.strich(cr, "M 330 612 C 356 662, 430 662, 462 608", 6)
        F.strich(cr, "M 300 650 C 292 700, 296 740, 312 770 M 492 640 C 504 690, 500 730, 488 760", 5, "#4d4a58")
    F._rumpf_rand(cr)
    _rock(cr, f, dunkel, laenge, weit)
    if guertel:
        F.flaeche(cr, "M 252 862 L 538 856 L 536 892 L 254 898 Z", guertel, 8)


def kleid_bluse_rock(cr, hinten=False, f="#2f2d36", dunkel="#1d1c22", rock="#4b3c66", rock_d="#33284a", laenge=1190, weit=50):
    _rumpf(cr, f, dunkel)
    if not hinten:
        F.strich(cr, "M 320 606 C 350 680, 436 680, 468 602", 6)          # V-Ausschnitt
    F._rumpf_rand(cr)
    _rock(cr, rock, rock_d, laenge, weit)


KLEIDER = {"sport": F.kleid_sport, "uniform": F.kleid_uniform, "tshirt": kleid_tshirt, "anzug": kleid_anzug,
           "pulli": kleid_pulli, "kleid": kleid_kleid, "bluse_rock": kleid_bluse_rock}


# ------------------------------------------------------------------ Figur
class Figur2(F.Figur):
    def __init__(self, typ="dunkel", bein=1.0, **extra):
        super().__init__(typ, bein, **extra)
        self.arme_spaeter = extra.get("arme_spaeter", False)

    # Arm wie abgenommen + kurzer Aermel
    def _arm(self, cr, s, e, h, hand=True):
        if getattr(self, "_arme_unterdrueckt", False):
            return
        super()._arm(cr, s, e, h, hand)
        ae = self.a.get("aermel")
        if ae:
            f, d = ae
            dx, dy = e[0] - s[0], e[1] - s[1]
            l = math.hypot(dx, dy) or 1.0
            qx, qy = -dy / l, dx / l
            P = lambda u, w: (s[0] + dx * u + qx * w, s[1] + dy * u + qy * w)
            w0 = math.atan2(qy, qx)
            cr.move_to(*P(0, 34)); cr.line_to(*P(0.5, 26)); cr.line_to(*P(0.5, -26)); cr.line_to(*P(0, -34))
            cr.arc_negative(s[0], s[1], 34, w0 + math.pi, w0); cr.close_path()
            g = cairo.LinearGradient(*P(0, -34), *P(0, 34))
            g.add_color_stop_rgb(0, *F._hex(d)); g.add_color_stop_rgb(0.5, *F._hex(f)); g.add_color_stop_rgb(1, *F._hex(d))
            cr.set_source(g); cr.fill()
            for sg in (1, -1):
                F.strich(cr, f"M {P(0.08, 33*sg)[0]} {P(0.08, 33*sg)[1]} L {P(0.5, 26*sg)[0]} {P(0.5, 26*sg)[1]}", 9)
            F.strich(cr, f"M {P(0.5, 27)[0]} {P(0.5, 27)[1]} L {P(0.5, -27)[0]} {P(0.5, -27)[1]}", 9)

    def _bein(self, cr, hu, k, f, fussdx):
        cr.move_to(*hu); cr.line_to(*k); cr.line_to(*f)
        if fussdx:
            cr.line_to(f[0] + fussdx, f[1])
        F.farbe(cr, self.a.get("beinfarbe", F.BEIN)); cr.set_line_width(25 if not self.a.get("beinfarbe") else 30)
        cr.set_line_cap(cairo.LINE_CAP_ROUND); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
        sh = self.a.get("schuhe")
        if sh:
            fx = f[0] + (fussdx or 0) * 0.55
            cr.save(); cr.translate(fx, f[1] + 2); cr.scale(34 + abs(fussdx or 0) * 0.3, 18); cr.arc(0, 0, 1, 0, 7); cr.restore()
            F.farbe(cr, sh); cr.fill_preserve(); F.farbe(cr, TINTE); cr.set_line_width(5); cr.stroke()

    def _kopf(self, cr, p):
        a = self.a; art = a.get("haar")
        hinten = p.get("ansicht") == "hinten"
        f, hell = a.get("haarfarbe", SCHWARZ)
        if art == "lang":
            _hinten_lang(cr, f, hell, a.get("haarlaenge", 760))
        elif art == "zopf":
            _zopf_hinten(cr, f, hell)
        elif art == "dutt":
            _dutt_hinten(cr, f, hell)
        neu = art in NEUE_HAARE
        alt_sb = F._schnurrbart
        if a.get("bartfarbe"):
            F._schnurrbart = lambda c, ff=a["bartfarbe"]: alt_sb(c, ff)
        if neu:
            a["haar"] = None
        try:
            super()._kopf(cr, p)
        finally:
            a["haar"] = art; F._schnurrbart = alt_sb
        if neu and not hinten:
            NEUE_HAARE[art](cr, a)
        if p.get("traenen") and not hinten:
            dreh = p.get("kopf_dreh", 0.0) * 34
            cr.save(); cr.translate(dreh, 0)
            for x, sg in ((F.EL[0] - 6, -1), (F.ER[0] + 6, 1)):
                F.strich(cr, f"M {x} 446 C {x + sg*4} 480, {x + sg*2} 520, {x + sg*6} 556", 9, (0.42, 0.72, 0.95), 0.85)
                cr.save(); cr.translate(x + sg * 8, 576); cr.scale(0.55, 0.55)
                F.flaeche(cr, "M 0 -34 C 22 -4, 24 22, 0 26 C -24 22, -22 -4, 0 -34 Z", "#7cc2f4", 6, "#2c5f9c"); cr.restore()
            cr.restore()

    def zeichne(self, cr, p, licht=None):
        """Wie figur.Figur.zeichne, mit den neuen Kleidern (und Rock ueber den Beinen)."""
        r = self._teile(p)
        hinten = p.get("ansicht") == "hinten"
        vorn = p.get("vorn", "")
        self._arme_unterdrueckt = self.arme_spaeter
        cr.save()
        if licht or p.get("alpha", 1) < 1:
            cr.push_group()
        cr.transform(r["m"])
        fd = p.get("fuss")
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
        KLEIDER[art](cr, hinten=hinten, **opt)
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
        self._arme_unterdrueckt = False
        return self.punkte(p)

    def zeichne_arme(self, cr, p, seiten="lr"):
        """Arme (mit Aermeln) einzeln zeichnen, z. B. nach einer Tisch-Platte."""
        r = self._teile(p)
        cr.save(); cr.transform(r["m"])
        for seite in seiten:
            self._arm(cr, r["sch_" + seite], r["ell_" + seite], r["hand_" + seite])
        cr.restore()
