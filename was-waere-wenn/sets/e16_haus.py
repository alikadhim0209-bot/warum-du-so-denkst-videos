"""Folge 16, Hauptkulisse: Flur im Erdgeschoss, Haustreppe, obere Stockwerke, Dach und der Schnitt durch das ganze Haus. Masse, Anker, Fahrten: sets/E16.md
Ansichten (--view): t Flur Alltag (Sonne) | r wie t, Rueckblick vor sieben Jahren (nur zwei Fotos) | v Flur voll mit Kellersachen, Sonne (Freitag, Samstag) | f Fest im Flur | h1 h2 h3 erster, zweiter, dritter Stock (Boden jeweils z 0) | d Dach mit Luke
                    s Schnitt, Keller voll Geruempel | sf Schnitt, Keller im Fest-Zustand | sp wie sf, Flur leer
Schwelle der Kellertuer (0, 0, 0). Haustreppe in einer Linie mit der Kellertreppe: Stufe k auf z .18 k, Vorderkante y -3.6 - (k-1) .28; Stufe 8 = Absatz."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e16_treppe import *
import e11_haus as eh
import e11_bhilfe

XL, XR, YV, HF, ST = -1.9, 2.3, -6.8, 2.7, 2.88                     # Flur links, rechts, Stirnwand, Deckenhoehe, Stockwerk
SY, SR, SH, SB = -3.6, .28, .18, .55                                # Haustreppe: Fuss, Auftritt, Steigung, halbe Breite
YA, ZA, X2 = SY - 7 * SR, 8 * SH, -1.2                              # Absatz: Vorderkante y -5.56, z 1.44; zweiter Lauf Mitte x -1.2
RUECK = False
RW, HELL, STU, STU2 = '#a5602c', '#fff3dc', '#c98746', '#fff0d2'


def sy(k):
    """Vorderkante der Stufe k im ersten Lauf."""
    return SY - (k - 1) * SR


# ================================================================ Treppe
def lauf(x, z0, hin, wange=True, zu=True):
    """Acht Setzstufen: hin -1 vom Fuss (y -3.6) zum Absatz, hin 1 vom Absatz zurueck. z0 = Hoehe unten. zu: darunter geschlossen."""
    st, st2, tr = mat(STU, .45, wood=True), mat(STU2, .6), mat(LEISTE, .55)
    f = (lambda k: SY - (k - 1) * SR) if hin < 0 else (lambda k: YA + (k - 1) * SR)
    for k in range(1, 9):
        z = z0 + k * SH
        y = f(k)
        kiste(x, y + hin * -.004, z - SH, 2 * SB, .012, SH - .03, st2, 0)
        if k < 8:
            box(x, y + hin * (SR / 2 - .014), z - .04, 2 * SB + .02, SR + .03, .04, st, .013)
            box(x, y + hin * (SR / 2), z - .034, .62, SR + .031, .0385, mat('#b8483c', .98, noise=.12, noise_scale=30), .012)      # Laeufer
        else:
            box(x, y + hin * .05, z - .04, 2 * SB + .02, .13, .041, st, .013)
        kiste(x, y - hin * .012, z - SH + .004, .62, .012, SH - .036, mat('#a83f36', .98, noise=.12, noise_scale=30), 0)
        for s in (-1, 1):
            if k < 8:
                cyl(x + s * .325, y + hin * (SR - .012), z + .004, .009, .012, mat(MESSING, .3, .7), seg=10)
        ms = walze(x, y + hin * .012, z - SH + .012, .006, .68, mat(MESSING, .3, .7), seg=10)
    pts = [(f(1), z0), (f(1), z0 + SH - .05), (f(8), z0 + 8 * SH - .05), (f(8), z0 + 7 * SH - .05)] if not zu else [(f(1), z0), (f(1), z0 + SH - .06), (f(8), z0 + 8 * SH - .06), (f(8), z0)]
    kw = mat('#f0dcb4', .7, noise=.04)
    if wange:
        for s in (-1, 1):
            prism(pts, .04, kw, (x + s * (SB - .01), 0, 0), (0, 0, 90))
            prism([(f(1) - hin * .03, z0 + .0), (f(1) - hin * .03, z0 + SH + .0), (f(8) + hin * .02, z0 + 8 * SH - .0), (f(8) + hin * .02, z0 + 7 * SH - .05), (f(1) + hin * .22, z0 + .0)], .035, mat(STU, .5, wood=True), (x + s * (SB + .02), 0, 0), (0, 0, 90))
    if not zu:                                                      # Untersicht
        a, b = f(1), f(8)
        prism([(a, z0 - .06), (b, z0 + 7 * SH - .06), (b, z0 + 7 * SH + .08), (a, z0 + .08)], 2 * SB, mat('#fbeed3', .9), (x, 0, 0), (0, 0, 90))


def gelaender(x, z0, hin, k0=1, unten=True, oben=True):
    rw, gs = mat(RW, .4, wood=True), mat(HELL, .5)
    f = (lambda k: SY - (k - 1) * SR) if hin < 0 else (lambda k: YA + (k - 1) * SR)
    y0, y1 = f(1) - hin * .06, f(8) + hin * .06
    H = .84

    def pf(y, z, h):
        box(x, y, z, .1, .1, h, rw, .018); box(x, y, z + h, .135, .135, .035, rw, .01); ball(x, y, z + h + .085, .06, rw, sub=3)
    if unten:
        pf(y0, z0, H + .1)
    if oben:
        pf(y1, z0 + 8 * SH, H + .04)
    za, zb = z0 + H, z0 + 8 * SH + H - .04
    tube([(x, y0, za + .05), (x, f(1) + hin * .1, za + SH + .02), (x, f(8) - hin * .1, zb - SH + .06), (x, y1, zb)], .036, rw)
    for k in range(1, 8):
        for q in (.25, .75):
            y = f(k) + hin * q * SR
            zo = za + SH * (k - 1 + q) + .08
            cyl(x, y, z0 + k * SH, .016, zo - z0 - k * SH, gs, seg=12); ball(x, y, z0 + k * SH + .3, .026, gs, scale=(1, 1, 1.5), sub=2)


def bruestung(x0, x1, y0, y1, z=0.0):
    """Waagerechtes Gelaender auf einem Podest."""
    rw, gs = mat(RW, .4, wood=True), mat(HELL, .5)
    L = math.hypot(x1 - x0, y1 - y0); n = max(2, round(L / .15))
    tube([(x0, y0, z + .86), (x1, y1, z + .86)], .036, rw); tube([(x0, y0, z + .1), (x1, y1, z + .1)], .018, rw)
    for i in range(n + 1):
        cyl(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, z, .016, .86, gs, seg=12)


def buntglas(x, y, z, b=1.05, h=1.7, k=1.0):
    """Rundbogenfenster aus buntem Glas in der Stirnwand (Schauseite +y): Sonne, Huegel, Ranken. Leuchtet."""
    def f():
        fr = mat(HELL, .5)
        r = b / 2
        bogen = lambda r_, z0: [(-r_, 0), (r_, 0)] + [(r_ * math.cos(t), z0 + r_ * math.sin(t)) for t in [i / 24 * math.pi for i in range(25)]]
        prism(bogen(r + .09, h - r), .1, fr, (0, -.02, -.07), bevel=.012)
        prism(bogen(r, h - r), .1, mat('#3a3040', .6), (0, -.03, 0))
        cols = ['#f2b63c', '#e8864a', '#d9604a', '#5fae8a', '#4f8fc0', '#8a6fc0', '#ffe08a', '#7cc0a0']
        Rn = random.Random(4)
        cz = h * .56
        inside = lambda px, pz: abs(px) < r - .02 and .02 < pz and (pz < h - r or px * px + (pz - h + r) ** 2 < (r - .02) ** 2)
        teile = []
        for ring, (r0, r1, n) in enumerate(((0, .13, 1), (.145, .3, 8), (.315, .5, 12), (.515, .74, 14), (.755, 1.05, 18), (1.065, 1.5, 20))):
            for i in range(n):
                a0, a1 = 2 * math.pi * i / n + .02 + ring * .13, 2 * math.pi * (i + 1) / n - .02 + ring * .13
                m_ = 24 if n == 1 else 5
                P_ = [(r0 * math.cos(a0 + (a1 - a0) * j / m_), cz + r0 * math.sin(a0 + (a1 - a0) * j / m_)) for j in range(m_ + 1)] if r0 else []
                P_ += [(r1 * math.cos(a1 - (a1 - a0) * j / m_), cz + r1 * math.sin(a1 - (a1 - a0) * j / m_)) for j in range(m_ + 1)]
                # auf das Fenster zuschneiden: Punkte nach innen ziehen
                Q_ = []
                for px, pz in P_:
                    u = 1.0
                    while u > 0 and not inside(px * u, cz + (pz - cz) * u):
                        u -= .02
                    Q_.append((px * u, cz + (pz - cz) * u))
                if max(q[0] for q in Q_) - min(q[0] for q in Q_) < .03 or max(q[1] for q in Q_) - min(q[1] for q in Q_) < .03:
                    continue
                if any(abs(q[0]) < 1e-3 and abs(q[1] - cz) < 1e-3 for q in Q_) and r0:
                    continue
                mitte = sum(q[1] for q in Q_) / len(Q_)
                c = '#ffd23e' if ring == 0 else ('#ffb648', '#f2903c')[i % 2] if ring == 1 else (('#5fae8a', '#3f8f6a', '#7cc05a')[Rn.randrange(3)] if mitte < h * .3 else ('#4f9fd0', '#7fc0e0', '#e2708a', '#f2c46a', '#8a7fd0')[Rn.randrange(5)])
                teile.append((c, Q_))
        for c in sorted(set(t[0] for t in teile)):
            flaeche([[(px, -.0835 - .0, pz) for px, pz in q] for cc, q in teile if cc == c], mat(c, .2, emit=.62 * k))
        box(0, -.12, -.1, b + .32, .2, .05, fr, .012)
    return bau(f, x, y, z, 180)


# ================================================================ Haus
def treppenhaus(z0=0.0, unten=True, absatzdeko=True, licht=1.0, fensterwand=True, zweiter=True, drunter=True):
    """Erster Lauf, Absatz mit Buntglas, zweiter Lauf. z0 = Boden des Stocks."""
    cr = mat(CREME, .9, noise=.04, noise_scale=1.3)
    lauf(0, z0, -1, zu=unten)
    kiste((XL + SB) / 2, (YV + YA) / 2, z0 + ZA - .2, SB - XL, YA - YV, .1, mat('#fbeed3', .9), 0)
    plattenboden(XL, SB + .02, YV, YA - .1, .28, z0 + ZA)
    kiste((X2 + SB + .02 + 0) / 2 - .02, YA - .05, z0 + ZA - .1, 2 * SB + (0 - X2) + .0, .1, .1, mat(STU, .5, wood=True), 0)
    box(SB + .02, (YV + YA) / 2, z0 + ZA - .22, .05, YA - YV, .23, mat(STU, .5, wood=True), .01)
    if zweiter:
        lauf(X2, z0 + ZA, 1, zu=False)
        gelaender(X2 + SB + .03, z0 + ZA, 1, unten=False)
    gelaender(-SB + .02, z0, -1); gelaender(SB - .02, z0, -1)
    bruestung(SB, SB, YA - .1, YV + .02, z0 + ZA)
    if unten and drunter:                                                       # Verkleidung unter dem Absatz zum Gang hin, mit Besenkammertuerchen
        box(SB - .02, (YV + YA) / 2, z0, .05, YA - YV, ZA - .2, mat('#f0dcb4', .7, noise=.04), 0)
        bau(lambda: (box(0, -.012, .06, .74, .024, 1.1, mat(F_PETROL, .55), .01), box(0, -.024, .16, .54, .02, .9, mat('#4a8aa0', .55), .008), ball(-.29, -.05, .62, .024, mat(MESSING, .3, .7), sub=3)), SB + .005, (YV + YA) / 2, z0, 90)
    if fensterwand:
        buntglas(-.05, YV, z0 + ZA + .78)
    if absatzdeko:                                                   # Truhenbank unter dem Fenster (hier sitzt der Mann vom Amt)
        bau(lambda: (box(0, -.2, 0, 1.1, .4, .4, mat('#8a4f26', .5, wood=True), .014), box(0, -.2, .4, 1.16, .44, .04, mat(STU, .45, wood=True), .014),
                     [box(q * .27, -.404, .06, .44, .014, .28, mat('#a5662f', .5, wood=True), .006) for q in (-1, 1)], box(-.0, -.2, .44, 1.0, .36, .05, mat('#5f8fb0', .95, noise=.1, noise_scale=20), .022)), 0, YV + .0, z0 + ZA, 180)
        bau(lambda: zimmerpflanze(.8, '#d9795c', '#4f9a72', 3, 1), -1.55, YV + .35, z0 + ZA)


def grundwand(h=HF, z0=0.0, hinten=(), rechts=(), vorn=()):
    """Waende eines Stocks: hinten y 0, rechts x 2.3, links x -1.9, Stirnwand y -6.8, samt Kachelsockel."""
    cr = mat('#f1dab6', .9, noise=.05, noise_scale=1.3)
    with grp('h'):
        wand(XL - .1, XR + .1, 0, h, cr, [(q - .5, q + .5, 0, LH_) for q in hinten], t=.1, z0=0)
        sockel([(a, 0, b, 0) for a, b in stuecke(XL, XR, [(q, 1.0) for q in hinten])], 0, -1); stuck('x', XL, XR, 0, -1, h)
    with grp('r'):
        wand(YV, .1, XR, h, cr, list(rechts), t=.12, achse='y')
        frei = [((c0 + c1) / 2, c1 - c0) for c0, c1, z_, _ in rechts if z_ < .9]
        sockel([(a, 0, b, 0) for a, b in stuecke(YV, 0, frei)], XR, -1, 'y'); stuck('y', YV, 0, XR, -1, h)
    with grp('l'):
        wand(YV, .1, XL, h + (ST if h < 4 else 0), cr, [], t=-.12, achse='y')
        sockel([(SY + .3, 0, 0, 0)], XL, 1, 'y'); stuck('y', SY, 0, XL, 1, h)
        sockel([(YV, ZA, YA, ZA), (YA, ZA, SY, ST - SH)], XL, 1, 'y')
    with grp('v'):
        wand(XL - .1, XR + .1, YV, h + ST, cr, [(q - .5, q + .5, 0, LH_) for q in vorn], t=-.12)
        sockel([(XL, ZA, SB, ZA)], YV, 1)
        sockel([(a, 0, b, 0) for a, b in stuecke(SB + .05, XR, [(q, 1.0) for q in vorn])], YV, 1)


def decke(h=HF, c='#fbeed3'):
    with grp('decke'):
        licht_egal([box((XL + XR) / 2, SY / 2, h, XR - XL + .3, -SY + .2, .14, mat(c, .9), 0), box((SB + .1 + XR) / 2, (SY + YV) / 2, h, XR - SB, SY - YV + .2, .14, mat(c, .9), 0)])


def aufzug(z0=0, schild=True, y=-4.6):
    """Altes Aufzuggitter in der rechten Wand, dahinter dunkler Schacht mit Seilen."""
    ei, gd = mat('#3a4a4f', .45, .6), mat(MESSING, .35, .7)

    def f():                                                        # Schauseite -y, Oeffnung x -.6...6, z 0..2.2
        kiste(0, 1.0, 0, 1.3, .05, 2.3, mat('#4a4250', .9, noise=.2), 0)
        for s in (-1, 1):
            kiste(s * .64, .5, 0, .05, 1.0, 2.3, mat('#564c58', .9, noise=.2), 0)
        kiste(0, .5, -.02, 1.3, 1.0, .02, mat('#2f2a36', .9), 0); kiste(0, .5, 2.25, 1.3, 1.0, .02, mat('#2f2a36', .9), 0)
        for x in (-.18, -.1, .14):
            cyl(x, .6, 0, .012, 2.25, mat('#6a6470', .5, .5), seg=10)
        box(.0, .62, .0, .9, .5, .34, mat('#6d4f34', .6, wood=True), .01)              # Kabine steckt halb unten fest
        for s in (-1, 1):
            box(s * .66, -.02, 0, .12, .1, 2.32, ei, .012)
        box(0, -.02, 2.2, 1.44, .1, .13, ei, .012)
        prism([(-.6, 0), (.6, 0), (.5, .16), (.22, .3), (0, .34), (-.22, .3), (-.5, .16)], .05, ei, (0, -.02, 2.32), bevel=.01); ball(0, -.06, 2.46, .06, gd, scale=(1, .5, 1), sub=3)
        for j in range(3):                                          # Scherengitter
            z = .1 + j * .7
            for i in range(-6, 6):
                x = i * .1
                tube([(x, .0, z), (x + .1, .0, z + .35)], .0065, gd); tube([(x + .1, .012, z), (x, .012, z + .35)], .0065, gd)
                tube([(x, .0, z + .35), (x + .1, .0, z + .7)], .0065, gd); tube([(x + .1, .012, z + .35), (x, .012, z + .7)], .0065, gd)
        for z in (.08, 1.05, 2.16):
            box(0, .005, z, 1.2, .03, .03, ei, .004)
        box(.5, -.05, .95, .04, .05, .26, gd, .01)
        box(.82, -.012, 1.05, .11, .024, .2, gd, .01); cyl(.82, -.03, 1.17, .02, .02, mat('#d9604a', .4, emit=.1), rot=(90, 0, 0), seg=18); cyl(.82, -.03, 1.1, .02, .02, mat('#f7e8cb', .4), rot=(90, 0, 0), seg=18)
        if schild:
            def s_():
                box(0, 0, 0, .62, .016, .3, mat('#fff6dc', .8, noise=.05), .008)
                for zz, t in ((.2, 'AUSSER'), (.085, 'BETRIEB')):
                    text(t, 0, -.0105, zz, .115, mat('#c2332d', .7), extrude=.001)
                for x in (-.24, .24):
                    tube([(x, 0, .3), (x * .3, .0, .52)], .004, '#8a6a4a')
            bau(s_, 0, -.05, 1.28, 0, kipp=(0, -4))
    with grp('aufzug'):
        bau(f, XR + .02, y, z0, -90)


def wandlampe(x, y, z, rot=0, an=1.2, watt=0):
    def f():
        gd = mat(MESSING, .3, .65)
        cyl(0, 0, z, .07, .02, gd, rot=(90, 0, 0), seg=24); tube([(0, -.01, z), (0, -.1, z - .02), (0, -.13, z + .04)], .011, gd)
        cyl(0, -.13, z + .04, .05, .03, gd, r2=.06)
        o = ball(0, -.13, z + .13, .085, mat('#ffe9bd', .5, emit=an), sub=3); o.visible_shadow = False
    bau(f, x, y, 0, rot)
    if watt:
        a = math.radians(rot)
        point(x + math.sin(a) * .3, y - math.cos(a) * .3, z + .15, watt, '#ffd59a', .12)


def matte(x, y, rot=0, c='#a9713c'):
    bau(lambda: (box(0, 0, 0, .78, .46, .022, mat(c, 1, noise=.35, noise_scale=60), .008), box(0, 0, .004, .68, .36, .022, mat(dunkler(c, 1.2), 1, noise=.3, noise_scale=60), .004), [box(0, q * .09, .008, .6, .028, .022, mat(dunkler(c, .7), 1), .003) for q in (-1, 0, 1)]), x, y, 0, rot)


def stuhl(c='#c98746', polster='#d9795c'):
    """Kuechenstuhl, Sitz z .45, Schauseite -y."""
    h = mat(c, .5, wood=True)
    for sx in (-1, 1):
        for s_ in (-1, 1):
            cyl(sx * .18, s_ * .17, 0, .017, .43, h, r2=.02, seg=14)
        tube([(sx * .18, .18, .43), (sx * .185, .2, .7), (sx * .17, .24, .95)], .018, h)
        tube([(sx * .18, -.17, .2), (sx * .18, .17, .2)], .01, h)
    box(0, 0, .42, .43, .41, .035, h, .014); box(0, -.005, .45, .38, .36, .035, mat(polster, .95, noise=.1, noise_scale=25), .016)
    for z in (.62, .76, .9):
        box(0, .2 + (z - .62) * .13, z, .33, .018, .07, h, .008)


def klingel(x, y, rot, name=True):
    bau(lambda: (box(0, -.012, 1.28, .16, .024, .12, mat(MESSING, .3, .65), .01), cyl(.04, -.03, 1.34, .015, .014, mat('#d9604a', .4), rot=(90, 0, 0), seg=18), box(-.03, -.026, 1.31, .075, .006, .055, '#fffaf0', .003)), x, y, 0, rot)


# ---------------------------------------------------------------- Kellersachen im Flur
def schlauchboot(l=1.9, b=1.0):
    """Aufgeblasenes Schlauchboot, liegt flach, Laenge in x, Mitte unten im Ursprung."""
    o_, g = mat('#f2903c', .42, noise=.05, noise_scale=4), mat('#5f6f8f', .5)
    r = .15
    P_ = [(-l / 2 + r, -b / 2 + r), (l / 2 - .55, -b / 2 + r)] + [(l / 2 - .55 + (.55 - r) * math.sin(t), -(b / 2 - r) * math.cos(t)) for t in [i / 14 * math.pi for i in range(1, 14)]] + [(l / 2 - .55, b / 2 - r), (-l / 2 + r, b / 2 - r)]
    tube([(x, y, r) for x, y in P_], r, o_, True)
    tube([(x, y, r * 1.02) for x, y in P_], r * .2, g, True)
    prism([(x * .96, y * .96) for x, y in P_], .03, mat('#e0dccb', .6), (0, 0, .06), (90, 0, 0))
    tube([(-.25, -b / 2 + r, .16), (-.25, b / 2 - r, .16)], .1, o_)
    for s in (-1, 1):
        tube([(-.55, s * (b / 2 - .02), .24), (-.2, s * (b / 2 + .02), .2), (.15, s * (b / 2 - .02), .24)], .012, '#f7e8cb'); cyl(.28, s * (b / 2 - .0), .15, .045, .03, g, rot=(90, 0, 0), seg=18)
    cyl(-l / 2 + .02, .18, .2, .025, .05, g, rot=(0, -60, 0), seg=14)


def schlitten():
    """Holzschlitten, Laenge x 1.05, Mitte unten im Ursprung."""
    h, ei = mat('#c98746', .5, wood=True), mat('#8a8f9f', .35, .8)
    for s in (-1, 1):
        P_ = [(-.5, s * .19, .02), (.3, s * .19, .02), (.47, s * .19, .07), (.55, s * .19, .18), (.5, s * .19, .27)]
        tube(P_, .016, h); tube([(x, y, z - .015) for x, y, z in P_[:3]], .008, ei)
        for x in (-.35, .0, .3):
            box(x, s * .19, .03, .04, .025, .2, h, .006)
    for i in range(5):
        box(-.04, -.17 + i * .085, .23, .92, .06, .02, h, .006)
    tube([(.5, -.19, .27), (.5, .19, .27)], .014, h); tube([(.5, -.1, .27), (.72, -.05, .08), (.74, .08, .03), (.5, .1, .27)], .008, '#d9604a')


def stehlampe(an=0):
    gd = mat('#8a5a34', .5, wood=True)
    cyl(0, 0, 0, .15, .03, gd, bevel=.01); cyl(0, 0, .03, .016, 1.3, gd, seg=16); ball(0, 0, .7, .035, gd, sub=3)
    o = cyl(0, 0, 1.27, .23, .3, mat('#e8b04c', .95, noise=.1, noise_scale=12, emit=.5 * an), r2=.14, seg=36); tube([(math.cos(t) * .23, math.sin(t) * .23, 1.27) for t in [i / 24 * 6.283 for i in range(24)]], .012, '#c2553d', True)


def waschbaer():
    """Waschbaer aus Pluesch, sitzt, 45 cm, Schauseite -y."""
    g, d, h = [mat(c, 1, noise=.25, noise_scale=30, bump=.4) for c in ('#9a94a0', '#4a4350', '#efe6da')]
    ball(0, 0, .15, .14, g, scale=(1, .9, 1.1), sub=3); ball(0, -.07, .14, .1, h, scale=(.9, .7, 1.1), sub=3)
    ball(0, -.02, .36, .12, g, scale=(1.15, .95, .95), sub=3); ball(0, -.125, .33, .05, h, scale=(1.1, 1, .8), sub=3); ball(0, -.175, .345, .018, '#2a2430', sub=2)
    for s in (-1, 1):
        ball(s * .055, -.105, .375, .037, d, scale=(1.3, .5, .9), sub=3); ball(s * .052, -.127, .378, .014, mat('#1c1620', .2), sub=2); ball(s * .1, .0, .46, .04, d, scale=(1, .5, 1.1), sub=2)
        ball(s * .1, -.13, .05, .055, d, scale=(.9, 1.3, .8), sub=2); ball(s * .13, -.05, .2, .045, d, scale=(.8, .9, 1.7), sub=2)
    for i in range(6):
        ball(.13 + i * .035, .1, .05 + i * .006, .055 - i * .004, d if i % 2 else g, scale=(.7, 1, 1), sub=2)


def skipaar():
    for s in (-1, 1):
        o = tube([(s * .05, 0, .0), (s * .05, -.02, 1.45), (s * .055, -.07, 1.6), (s * .06, -.14, 1.68)], .028, mat('#3f7fb8' if s < 0 else '#3f7fb8', .3))
        box(s * .05, -.03, .55, .06, .04, .26, '#2a2d3f', .01)


def skischuhe():
    """Die Skischuhe, in denen spaeter der Abholzettel steckt (Zettel malt JS): Oeffnung etwa z .3."""
    for s in (-1, 1):
        def f():
            r, d, g = mat('#2f7fd0', .3), mat('#2a2d3f', .5), mat('#c9ced8', .3, .7)
            box(0, -.03, 0, .11, .3, .03, d, .01); box(0, -.05, .03, .1, .25, .09, r, .035); cyl(0, .06, .08, .062, .22, r, r2=.07, seg=28, bevel=.01); cyl(0, .06, .285, .055, .03, d, seg=28)
            for z, y in ((.1, -.09), (.17, -.0), (.24, -.0)):
                box(0, y, z, .118 if z < .12 else .13, .03, .018, g, .004)
            box(.066, -.01, .19, .014, .05, .03, g, .004)
        bau(f, s * .09, 0, 0, s * 7)


def fass_kisten():
    bau(lambda: karton(.5, .4, .36), 0, 0); bau(lambda: karton(.42, .36, .3, offen=True, c='#d3a56a'), .02, .02, .37, 8)


def kellersachen(fest=False):
    """Alles, was Papa hochgetragen hat. Feste Plaetze, in v und f gleich."""
    with grp('boot'):                                                # lehnt hochkant an der linken Wand
        bau(lambda: bau(schlauchboot, 0, 0, 0, 0), XL + .36, -2.45, .52, 90, kipp=(78, 0))
    with grp('kram'):
        bau(schlitten, XR - .3, -2.62, .02, 90, kipp=(0, 0))
        bau(waschbaer, XR - .3, -2.72, .26, -70)
        bau(lambda: stehlampe(1 if fest else 0), XR - .28, -3.42)
        bau(skipaar, XR - .1, -3.75, 0, -90, kipp=(-4, 0))
        bau(fass_kisten, XL + .32, -3.85, 0, 82)
        if not fest:
            bau(lambda: karton(.5, .4, .36, zeichen=1), 1.9, -.55, 0, -12); bau(lambda: karton(.4, .34, .28, c='#d3a56a'), 1.92, -.5, .37, 9)
    with grp('skischuhe'):
        bau(skischuhe, XL + .4, -1.35, 0, 62)


# ---------------------------------------------------------------- Grundausstattung Flur
def kellertuer():
    """Kellertuer steht immer offen, Blatt nach links an die Wand geklappt (Band x -.43)."""
    with grp('kellertuer'):
        bau(lambda: tuer('latten', '#b5793f', '#c98d50', offen=-156, seite=-1), 0, 0)
        box(0, .05, -.03, 1.0, .12, .034, mat('#8a4f26', .5, wood=True), .004)


def torte(x, y, z):
    """Dreistoeckige Torte, daran das Schild mit dem Wasserzeichen. Ein Stueck fehlt nicht: Stuecke auf Tellern malt JS."""
    def f():
        cr, rs, gn = mat('#fff3dc', .55, noise=.03), mat('#e2708a', .5), mat('#5fae8a', .6)
        cyl(0, 0, 0, .27, .015, mat('#e9eef2', .25), bevel=.004)
        for r, z0, h in ((.23, .015, .13), (.165, .145, .11), (.1, .255, .09)):
            cyl(0, 0, z0, r, h, cr, bevel=.012, seg=56)
            n = round(r * 62)
            for i in range(n):
                a = 6.283 * i / n; ball(math.cos(a) * r * .97, math.sin(a) * r * .97, z0 + h, .017, rs if i % 2 else cr, sub=2)
        for i in range(7):
            a = i * .9; ball(math.cos(a) * .055, math.sin(a) * .055, .355, .018, mat('#d8323f', .3), sub=2)
        for i in range(5):
            x_ = (i - 2) * .035; cyl(x_, .0, .345, .005, .08, ('#5f8fb0', '#f2b63c', '#d9604a')[i % 3], seg=10); ball(x_, 0, .44, .009, mat('#ffcf5a', .5, emit=3), scale=(1, 1, 1.7), sub=2)
    bau(f, x, y, z)


def tortenschild(x, y, z):
    def f():
        box(0, 0, 0, .56, .012, .2, mat('#fff8e8', .7), .006); box(0, -.002, .012, .53, .0125, .176, mat('#2f6f86', .6), .004); box(0, -.0035, .02, .515, .0125, .16, mat('#fff8e8', .7), .003)
        text('@alis.clips_22', 0, -.0115, .127, .072, mat('#2b2f55', .7), extrude=.0006); text('22', 0, -.0115, .053, .085, mat('#d9402f', .7), extrude=.0006)
        for s in (-1, 1):
            prism([(-.02, 0), (.02, 0), (0, .15)], .01, mat(STU, .5, wood=True), (s * .2, .04, 0))
    bau(f, x, y, z, 0, kipp=(-8, 0))


def wimpel(p, q, n=9, tief=.18, s=.17, cols=('#d9604a', '#f2b63c', '#5fae8a', '#4f8fc0', '#e2708a')):
    P_ = [(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u - tief * 4 * u * (1 - u)) for u in [i / 24 for i in range(25)]]
    tube(P_, .005, '#fff3dc')
    a = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))
    for i in range(n):
        u = (i + .5) / n; X_ = P_[round(u * 24)]
        bau(lambda: prism([(-s * .45, 0), (s * .45, 0), (0, -s * 1.15)], .006, mat(cols[i % len(cols)], .9, noise=.05)), X_[0], X_[1], X_[2], a + (i * 37 % 11) - 5, kipp=((i * 53 % 17) - 8, 0))


def lampion(x, y, z, zd, c, r=.15, an=1.1):
    tube([(x, y, z + r), (x, y, zd)], .003, '#5a4a4a')
    o = ball(x, y, z, r, mat(c, .8, emit=an), scale=(1, 1, .92), sub=4); o.visible_shadow = False
    for k in (-.6, -.3, 0, .3, .6):
        q = r * math.sqrt(1 - k * k) * 1.012
        tube([(x + math.cos(t) * q, y + math.sin(t) * q, z + k * r * .92) for t in [i / 20 * 6.283 for i in range(20)]], .003, dunkler(c, .75), True)
    for s in (-1, 1):
        cyl(x, y, z + s * r * .86 - .012, .045, .024, '#8a4f26', seg=20)


def festtisch():
    """Tisch zwischen Schlauchboot und Schlitten: Mitte (1.12, -1.5), 1,25 x .7, Platte z .75."""
    X, Y = 1.12, -1.5
    tu = mat('#f7f1e4', .95, noise=.03)
    box(X, Y, .735, 1.29, .74, .018, tu, .008)

    def saum(u, v):                                                 # Tischtuch faellt rundum
        L = 2 * (1.29 + .74); s = u * L; a, b = 1.29 / 2, .74 / 2
        if s < 1.29: x, y, nx, ny = -a + s, -b, 0, -1
        elif s < 2.03: x, y, nx, ny = a, -b + s - 1.29, 1, 0
        elif s < 3.32: x, y, nx, ny = a - (s - 2.03), b, 0, 1
        else: x, y, nx, ny = -a, b - (s - 3.32), -1, 0
        w = (.012 + .022 * math.sin(s * 19) + .01 * math.sin(s * 41)) * v
        return X + x + nx * (w + .012 * v), Y + y + ny * (w + .012 * v), .75 - v * .3
    tuch(saum, 200, 8, tu)
    for sx in (-1, 1):
        for s in (-1, 1):
            box(X + sx * .56, Y + s * .29, 0, .055, .055, .735, mat('#a5662f', .5, wood=True), .008)
    # Borte aus roten Punkten
    for i in range(16):
        ball(X - .6 + i * .08, Y - .392, .5 + .008 * math.sin(i * 2), .013, mat('#d9604a', .9), scale=(1, .2, 1), sub=2)
    torte(X + .08, Y + .04, .753); tortenschild(X - .3 + .06, Y - .27, .753)
    for i, (dx, dy) in enumerate(((.5, .2), (.5, -.12), (-.5, .22))):   # Teller, Glaeser
        cyl(X + dx, Y + dy, .753, .095, .012, mat('#eef2f4', .25), r2=.11, seg=32); cyl(X + dx, Y + dy, .766, .06, .002, mat(('#e2708a', '#5f8fb0', '#f2b63c')[i], .4), seg=28)
    for dx, dy, c in ((.36, .27, '#f2903c'), (-.38, .05, '#e2557a'), (-.27, .28, '#f2903c')):
        cyl(X + dx, Y + dy, .753, .03, .1, mat('#e6f2f6', .1), r2=.036, seg=22); cyl(X + dx, Y + dy, .757, .0305, .06, mat(c, .15), r2=.034, seg=22)


def rohbau(v):
    """Flur, Treppenhaus, Tuerloecher. v: t v f."""
    grundwand(hinten=(0, 1.45), rechts=[(-2.45, -1.35, 1.05, 2.15), (-5.2, -4.0, 0, 2.2)], vorn=(1.45,))
    with grp('boden'):
        musterboden(XL, XR, SY - .0, 0, .35); plattenboden(SB + .05, XR, YV, SY, .3); kiste((XL - SB) / 2, (YV + SY) / 2, -.1, SB * -1 - XL, SY - YV, .099, mat('#a8937a', .8), 0)
        plattenboden(XL, -SB - .02, YV, SY, .3)
    kiste(.2, (YV + 0) / 2, -.16, XR - XL + .3, -YV + .3, .058, mat('#6a5a4a', .9), 0)
    decke()
    with grp('treppe'):
        treppenhaus()
        # Rueckwand unter dem zweiten Lauf: Nische mit Garderobe bleibt offen
    with grp('oben'):                                                # Anfang des naechsten Stocks, nur Andeutung
        lauf(0, ST, -1, zu=False); gelaender(-SB + .02, ST, -1); gelaender(SB - .02, ST, -1)
        box(X2, SY + .5, ST - .18, 2 * SB, 1.0, .18, mat('#fbeed3', .9), 0)
        w1 = mat('#f1dab6', .9, noise=.05, noise_scale=1.3)          # Waende des ersten Stocks: sonst sieht man vom Absatz aus neben der Decke den Himmel
        kiste(XR + .06, YV / 2, HF + .01, .12, -YV + .3, ST * 2 - HF, w1, 0); kiste(.2, .06, HF + .01, XR - XL + .3, .1, ST * 2 - HF, w1, 0)
        kiste(0, YV / 2 - .5, ST * 2 - .1, 6, 8, .1, mat('#fbeed3', .9), 0).visible_shadow = False
    kellertuer()
    kellertreppe(bilder=(2, 3) if RUECK else True)                 # im Rueckblick (09) haengen Fahrrad und Schultag noch nicht
    with grp('kellerblick'):                                         # was man von oben sieht: Kellerboden, Waende; der echte Keller ist e16_keller
        kiste(0, 4.2, KZ - .1, 5.6, 3.6, .1, mat('#d9cdb8', .6, noise=.1), 0); kiste(0, 6.0, KZ, 5.6, .1, 2.2, mat('#cbb492', .9, noise=.1), 0)
        for s in (-1, 1):
            kiste(s * 2.8, 4.2, KZ, .1, 3.8, 2.2, mat('#cbb492', .9, noise=.1), 0)
        kiste(0, 4.3, -.15, 5.6, 3.6, .1, mat('#b9a487', .9), 0)
        point(.6, 4.0, -.7, 26 if v != 't' else 16, '#ffc98a', .2)
    # Wohnungstuer (zu), Haustuer (zu, mit Glas), Aufzug
    bau(lambda: tuer('kassette', '#3f7f98', '#5a97ae'), 1.45, 0); klingel(2.08, 0, 0); matte(1.45, -.36)
    bau(lambda: tuer('fenster', '#7a4f2e', '#94633a', leucht=.5), 1.45, YV, 0, 180); matte(1.45, YV + .38, 0, '#7f5a3a')
    aufzug()


def grundkram(v):
    """Was immer im Flur steht."""
    with grp('kram0'):
        # Briefkaesten in der rechten Wand zwischen Fenster und Aufzug
        def bk():
            box(0, -.05, 1.12, 1.02, .1, .76, mat('#a5662f', .5, wood=True), .012)
            for i, c in enumerate(('#d9795c', '#f2b63c', '#5f8fb0', '#d98f86', '#7cae7a', '#8a7fb0')):
                x, z = (i % 3 - 1) * .325, 1.155 + (i // 3) * .355
                box(x, -.11, z, .3, .035, .33, mat(c, .5), .01); box(x, -.131, z + .235, .19, .008, .026, '#2a2430', .002); box(x - .04, -.13, z + .12, .13, .006, .05, '#fffaf0', .002); cyl(x + .1, -.132, z + .09, .011, .008, mat(MESSING, .3, .6), rot=(90, 0, 0), seg=14)
        bau(bk, XR, -3.22, 0, -90)
        # Garderobe links vorn und Bank mit Schuhen
        def gd():
            eh.hakenleiste(.95, (-.36, -.12, .12, .36), True)
            for x, c, c2 in ((-.36, '#3f7f98', '#2f6f86'), (.12, '#d9a03c', '#b9802c')):
                bau(lambda: mantel(c, c2, .82, .2, 0), x, -.12, 1.7, 0)
            ball(-.18, -.13, 1.985, .1, mat('#c2553d', .95, noise=.1), scale=(1.2, 1, .55), sub=3); box(.22, -.13, 1.935, .34, .2, .13, mat('#c9a86a', .95, noise=.2, noise_scale=40), .02)
        bau(gd, XL, -.95 if v == 't' else -.95, 0, 90)
        schuhpaar('#c2553d', XL + .2, -.72, 0, 80); schuhpaar('#3f5f8f', XL + .2, -1.02, 0, 96)
        cyl(XR - .18, -.2, 0, .1, .42, mat('#5f8fb0', .5), r2=.12)
        for a, c in ((-6, '#d8432f'), (7, '#f2b63c')):
            cyl(XR - .18 + a * .004, -.2, .2, .033, .5, mat(c), rot=(0, a, 0), r2=.018); tube([(XR - .18 + a * .009, -.2, .68), (XR - .18 + a * .011, -.2, .82), (XR - .14 + a * .013, -.2, .86), (XR - .11 + a * .012, -.2, .81)], .011, '#8a4b2d')
        bild(.76, 0, 1.62, .26, .34, 0); bild(.76, 0, 1.22, .22, .28, 2)
        bild(-1.62, 0, 1.45, .0 + .3, .4, 3)
        bau(lambda: bild(0, 0, 0, .5, .38, 1), XR, -5.85, 1.35, -90)
        bau(lambda: zimmerpflanze(.95, '#5f8fb0', '#5a9a70', 4, 1), XR - .3, YV + .35)
        # Fenster in der rechten Wand
        bau(lambda: eh.fenster(-.55, .55, 1.05, 2.15, 0, tief=.12), XR, -1.9, 0, -90)
        def dr():
            zt = [(0, '#a9d88a'), (.3, '#cfe8c0'), (.45, '#dff0fa'), (1, '#8ccdf5')]
            licht_egal([box(0, .75, .2, 3.4, .03, 3.4, verlauf(zt, 1.0), 0)])
        bau(dr, XR, -1.9, 0, -90)
        if v == 't':
            bau(lambda: zimmerpflanze(.36, '#d9795c', '#5a9a62', 7), XR - .1, -1.62, 1.03)
        # Oma-Stuhl neben der Kellertuer
    with grp('stuhl'):
        bau(lambda: stuhl(), -1.0 if v != 'f' else -.72, -.62 if v != 'f' else -1.15, 0, 18 if v != 'f' else 12)
        if v != 'f':                                                 # Wollkorb
            bau(lambda: (cyl(0, 0, 0, .12, .16, mat('#b98a4a', .9, noise=.3, noise_scale=40), r2=.15), ball(.03, -.02, .17, .07, mat('#e2708a', .95, noise=.2, noise_scale=40), sub=3), ball(-.06, .03, .16, .06, mat('#5fae8a', .95, noise=.2, noise_scale=40), sub=3)), -1.42, -.46)


def lampen(v):
    with grp('lampen'):
        an = {'t': .5, 'v': .7, 'f': 1.3}[v]                      # Freitag und Samstag scheint die Sonne
        for x, y in ((.25, -1.9), (1.45, -5.2)):
            gd = mat(MESSING, .3, .65)
            cyl(x, y, HF - .035, .075, .035, gd, bevel=.01); cyl(x, y, HF - .16, .009, .14, gd); cyl(x, y, HF - .19, .05, .035, gd, r2=.03)
            o = ball(x, y, HF - .29, .125, mat('#fff0cc', .4, emit=an), sub=4); o.visible_shadow = False
        wandlampe(XL, -2.2, 1.95, 90, an * .6); wandlampe(.95 - .19 + .0, 0, 2.2, 0, an * .6)
        bau(lambda: None)


def flurlicht(v):
    t, w = True, {'t': 0, 'v': .15, 'f': .45}[v]                # immer Sonne; w = wie viel Lampenlicht dazu kommt
    bl._world('#d8e6f2' if t else '#c3c9d8', '#f3e4cc', .55 if t else .46)
    o = bl._sun((58, 0, 104), 2.0, '#ffe6b8', 2.5) if t else None    # Sonne durchs rechte Fenster nach links
    flaechenlicht(XR + .3, -1.9, 1.7, 1.2, 1.2, 60 if t else 30, '#fff2dc' if t else '#cfdcf0', (0, -1.9, .6))
    dach(XL - .4, XR + .4, YV - .4, .5, ST * 2 + .1)
    point(.25, -1.9, HF - .3, 34 + 28 * w, '#ffe2b8', .16); point(1.45, -5.2, HF - .3, 24 + 16 * w, '#ffe0b4', .16)
    flaechenlicht(-.05, YV + .35, ZA + 1.7, 1.0, 1.6, 46 if t else 26, '#ffdba6' if t else '#c9c6e6', (0, -3.0, .5))        # Buntglas
    flaechenlicht(.3, -3.4, 2.55, 3.0, 1.0, 26 + 4 * w, '#ffeed6', (.2, -.2, .9))
    point(-.9, -4.6, ST + 1.4, 24, '#ffe6c4', .3)
    point(0, 1.0, .9, 5, '#ffdcae', .1)


def flur(v):
    rohbau(v); grundkram(v); lampen(v)
    if v != 't':
        kellersachen(v == 'f')
    else:
        with grp('skischuhplatz'):
            pass
    if v == 'f':
        with grp('fest'):
            festtisch()
            wimpel((XL, -3.35, 2.5), (XR, -3.35, 2.5), 13, .22); wimpel((XL, -.25, 2.5), (XR, -1.1, 2.48), 13, .2); wimpel((XL, -1.9, 2.52), (XR, -.2, 2.5), 13, .2)
            for x, y, z, c in ((-1.3, -1.4, 2.16, '#f2b63c'), (-.35, -2.5, 2.24, '#e8864a'), (.95, -2.75, 2.2, '#5fae8a'), (1.75, -.75, 2.14, '#e2708a'), (.45, -.7, 2.26, '#4f9fd0')):
                lampion(x, y, z, HF, c)
            Rn = random.Random(3)
            for i in range(170):                                     # Konfetti
                x, y = Rn.uniform(XL + .2, XR - .2), Rn.uniform(-3.4, -.2)
                box(x, y, .006, .018, .012, .001, mat(('#d9604a', '#f2b63c', '#5fae8a', '#4f8fc0', '#e2708a')[i % 5], .8), 0, Rn.uniform(0, 90))
    flurlicht(v)


ANK = {'kellertuer': (0, 0, 0), 'vorkeller': (0, -.45, 0), 'wohnung': (1.45, 0, 0), 'haustuer': (1.45, YV, 0), 'aufzug': (XR, -4.6, 0), 'stuhl': (-1.0, -.62, 0), 'stuhlfest': (-.72, -1.15, 0), 'mitte': (.1, -1.9, 0), 'treppenfuss': (0, -3.3, 0), 'absatz': (0, YA - .45, ZA), 'amt': (0, YV + .38, ZA), 'tisch': (1.12, -1.5, .75), 'torte': (1.2, -1.46, 1.1), 'skischuhe': (XL + .4, -1.35, .3)}
for k_ in range(1, 9):
    ANK['hoch%d' % k_] = (0, sy(k_) - SR / 2 if k_ < 8 else YA - .4, k_ * SH)
for k_ in range(1, 11):
    ANK['runter%d' % k_] = (0, ky(k_) + KT / 2, -KH * k_)

def flurblick(voll=True):
    """Fuer e16_keller: der echte Flur, wie man ihn von unten durch die offene Kellertuer sieht (Haustreppe, Buntglas, Haustuer, Decke, Kellertuerblatt), ohne Kellertreppe, Moebel nur links. Aufruf in grp('flur')."""
    grundwand(hinten=(0, 1.45), rechts=[(-2.45, -1.35, 1.05, 2.15), (-5.2, -4.0, 0, 2.2)], vorn=(1.45,))
    musterboden(XL, XR, SY, 0, .35); plattenboden(SB + .05, XR, YV, SY, .3); plattenboden(XL, -SB - .02, YV, SY, .3)
    decke(); treppenhaus(); lauf(0, ST, -1, zu=False); kellertuer()
    kiste(0, YV / 2 - .5, ST * 2 - .1, 6, 8, .1, mat('#fbeed3', .9), 0).visible_shadow = False
    bau(lambda: tuer('fenster', '#7a4f2e', '#94633a', leucht=.35), 1.45, YV, 0, 180)
    aufzug()
    if voll:
        with grp('boot'):
            bau(lambda: bau(schlauchboot, 0, 0, 0, 0), XL + .36, -2.45, .52, 90, kipp=(78, 0))
    for x, y in ((.25, -1.9), (1.45, -5.2)):
        gd = mat(MESSING, .3, .65); cyl(x, y, HF - .16, .009, .14, gd); o = ball(x, y, HF - .29, .125, mat('#fff0cc', .4, emit=1.6), sub=4); o.visible_shadow = False
        point(x, y, HF - .3, 46, '#ffe2b8', .16)
    flaechenlicht(-.05, YV + .35, ZA + 1.7, 1.0, 1.6, 26, '#ffdba6', (0, -3.0, .5)); flaechenlicht(.3, -3.4, 2.55, 3.0, 1.0, 26, '#ffeed6', (.2, -.2, .9))


if __name__ == '__main__':
    VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
    for v in ('t', 'r', 'v', 'f', 'h1', 'h2', 'h3', 'd', 's', 'sf', 'sp'):
        if VIEW and v != VIEW:
            continue
        G.clear(); LOCH.clear()
        reset(16); fein()
        bpy.context.scene.cycles.max_bounces = 6
        RUECK = v == 'r'
        if v in 'rtvf':
            flur('t' if RUECK else v)
            camera((.9, -3.5, 1.5), (-.1, 0, 1.05), 25)
            render('e16_haus', v, ANK, exposure=.0)
        elif v in ('h1', 'h2', 'h3', 'd'):
            import e16_oben
            e16_oben.bauen(v, globals())
        else:
            import e16_schnitt
            e16_schnitt.bauen(v, globals())
