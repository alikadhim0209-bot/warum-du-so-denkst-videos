"""Folge 8: Schultreppenhaus (Umbau von treppe a, Helfer von dort nur gelesen) und Schulflur quer.
Ansicht a: gleiche Masse wie treppe a. Treppe steigt nach rechts, Fuss x -.75, zehn Stufen (.29 x .18), Podest z 1.8 ab x 2.15 bis zur rechten Wand x 8.3, Rueckwand y 1.2, Gelaender vorn y .11 (Handlauf Podest z 2.72). Offener Bogen x 5.2..7.2 in den Flur im ersten Stock.
Ansicht f: Gang y .4 von x -6 bis 6, Rueckwand mit Spinden y 2, drei offene Tuerrahmen quer zum Gang bei x -2.4, 0, 2.4: Oeffnung y -.2..1.0, 2.1 hoch. Tuerblaetter sind Requisiten (Band am hinteren Pfosten y 1.0, Anker tuer1..3)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from bl import *
from e8_g1hilfe import *

_eig = (box, himmel)
exec(compile(quelle('treppe', (), 'reset(4)\nwall, low, tr'), 'treppe', 'exec'), globals())
WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
GRUEN, GRUEN2, FUGE = '#5fa588', '#4f957a', '#d8e6d2'
XL, XR, H = -4.2, 8.3, 5.0
HOLZ = '#a5602c'
hoehe = lambda x: max(0, min(TOP, (x - SX) * RISE / RUN))


def gemaelde(x, y, z, k, w=.5, h=.38, wand_='x'):
    """Kinderbild auf buntem Karton, keine Schrift, keine Figuren. y = Wandflaeche"""
    c = ('#ffd76a', '#9fd8e8', '#f7b0a0', '#b9dca0', '#cdb6ee')[k % 5]
    box(x, y - .008, z, w, .012, h, mat(c, .85), .003); box(x, y - .016, z + .03, w - .07, .008, h - .06, mat('#fffaf0', .9), 0)
    q = y - .022
    a, b = x, z + h / 2
    if k % 6 == 0:                                                                   # Haus
        box(a, q, z + .06, .16, .004, .13, mat('#e2553f'), 0); prism([(-.11, 0), (.11, 0), (0, .09)], .004, mat('#7a4a34'), (a, q, z + .19)); ball(a + .15, q, z + h - .1, .035, '#ffc83a', scale=(1, .1, 1), sub=2)
    elif k % 6 == 1:                                                                 # Baum
        box(a, q, z + .06, .035, .004, .12, mat('#8a5a33'), 0); ball(a, q, z + .22, .085, '#d9972e', scale=(1.1, .05, 1), lumpy=.15, sub=3)
    elif k % 6 == 2:                                                                 # Riesenrad
        linien([[(a + math.cos(i / 20 * 6.283) * .11, q, b + math.sin(i / 20 * 6.283) * .11) for i in range(21)]] + [[(a, q, b), (a + math.cos(i / 6 * 6.283) * .11, q, b + math.sin(i / 6 * 6.283) * .11)] for i in range(6)], .006, mat('#2f6fae'))
        for i in range(6):
            ball(a + math.cos(i / 6 * 6.283) * .11, q - .003, b + math.sin(i / 6 * 6.283) * .11, .02, ('#e2453a', '#ffc83a', '#3fa56a')[i % 3], scale=(1, .2, 1), sub=2)
    elif k % 6 == 3:                                                                 # Regenbogen
        for i, cc in enumerate(('#e2453a', '#ffc83a', '#3fa56a', '#2f8fd0')):
            linien([[(a + math.cos(t / 14 * math.pi) * (.16 - i * .025), q, z + .08 + math.sin(t / 14 * math.pi) * (.16 - i * .025)) for t in range(15)]], .011, mat(cc))
    elif k % 6 == 4:                                                                 # Blatt
        prism([(math.cos(t) * .05 * (1 + .3 * math.cos(3 * t)), math.sin(t) * .11) for t in [i / 20 * 6.283 for i in range(20)]], .004, mat('#c8702a'), (a - .08, q, b)); prism([(math.cos(t) * .05, math.sin(t) * .1) for t in [i / 20 * 6.283 for i in range(20)]], .004, mat('#e3b545'), (a + .09, q, b))
    else:                                                                            # Rakete
        prism([(-.045, -.08), (.045, -.08), (.045, .05), (0, .12), (-.045, .05)], .004, mat('#2f8fd0'), (a, q, b)); prism([(-.03, 0), (.03, 0), (0, -.06)], .004, mat('#ff8a3c'), (a, q - .002, b - .085))
    ball(x, y - .024, z + h - .02, .013, '#e2453a', sub=2)


def spinde(x, y, z, n, w=.42, h=1.75, cols=('#e8a13c', '#3f9f98', '#d8604a', '#5f8fd0'), je=2):
    """Schulspinde nebeneinander, Front bei y, nach -y"""
    box(x + n * w / 2, y + .22, z, n * w + .04, .44, .1, mat('#5a6480', .7), .008)
    box(x + n * w / 2, y + .23, z + .1, n * w, .42, h, mat('#c9ccd6', .7), .008)
    for i in range(n):
        c = cols[(i // je) % len(cols)]
        for j in range(2):
            zz = z + .12 + j * h / 2
            box(x + (i + .5) * w, y + .015, zz, w - .025, .03, h / 2 - .035, mat(c, .5), .012)
            for q in range(3):
                box(x + (i + .5) * w, y - .002, zz + h / 2 - .16 - q * .035, w * .45, .006, .012, mat(tint_(c, .7), .8), 0)
            box(x + (i + .82) * w, y - .012, zz + h * .22, .03, .03, .1, mat('#dfe6f0', .3, .5), .006)


def tint_(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[i:i + 2], 16) * k))) for i in (1, 3, 5))


def aussen(y0, licht=1.0):
    """November draussen: Himmelstafel, Haeuser, kahle Baeume"""
    licht_egal(box(-2, y0 + 9, -1, 26, .05, 12, verlauf([(0, '#ffe8cc'), (.35, '#dfe6e6'), (.7, '#a9d0ee'), (1, '#7ab4e6')], licht), 0))


def schulwand(x0, x1, y, z0, h, wm):
    box((x0 + x1) / 2, y + .1, z0, x1 - x0, .2, h, wm, 0)


def ansicht_a():
    reset(4)
    wm, tr = mat('#f6e3bd', .95, noise=.04, noise_scale=1.4), mat('#fff6e4', .7)
    # Boden: heller Terrazzo
    F_ = []
    for i in range(int((XR - XL) / .6) + 1):
        for j in range(12):
            a, b = XL + i * .6, B - (j + 1) * .6
            F_.append((a + .004, b + .004, min(XR, a + .596), b + .596))
    quads(F_[::2], .002, mat('#dcd6c8', .45, noise=.1, noise_scale=25)); quads(F_[1::2], .002, mat('#d2ccbe', .45, noise=.1, noise_scale=25))
    box((XL + XR) / 2, B - 3.6, -.1, XR - XL + .4, 8, .1, '#aaa494', 0)
    # Rueckwand mit Fenster und Bogen
    FX0, FX1, FZ0, FZ1 = -2.62, -1.28, 1.72, 3.3
    BX0, BX1, BZ = 5.15, 7.15, TOP + 2.35
    wand(XL, XR, B, H, wm, [(FX0, FX1, FZ0, FZ1), (BX0, BX1, TOP, BZ)], .2)
    for x, s in ((XL, -1), (XR, 1)):
        box(x + s * .1, B - 3.2, 0, .2, 6.6, H, wm, 0)
    # Fliesensockel: laeuft mit der Treppe hoch
    s_, kz = RUN / 2, .15
    A_, B_ = [], []
    x = XL
    while x < XR - .01:
        x2 = min(XR, x + s_)
        if not (BX0 - .05 < (x + x2) / 2 < BX1 + .05):
            for j in range(7):
                za, zb = hoehe(x) + .1 + j * kz, hoehe(x2) + .1 + j * kz
                (A_ if (int(round((x - XL) / s_)) + j) % 2 else B_).append([(x + .004, B - .013, za + .004), (x2 - .004, B - .013, zb + .004), (x2 - .004, B - .013, zb + kz - .004), (x + .004, B - .013, za + kz - .004)])
        x = x2
    flaechen(A_, mat(GRUEN, .3, noise=.05)); flaechen(B_, mat(GRUEN2, .3, noise=.05))
    for a, b in ((XL, BX0 - .05), (BX1 + .05, XR)):
        P = [p for p in (a, SX, LX, b) if a <= p <= b]
        prism([(p, hoehe(p)) for p in P] + [(p, hoehe(p) + 1.15) for p in P[::-1]], .02, mat(FUGE, .8), (0, B, 0))
        prism([(p, hoehe(p) + 1.15) for p in P] + [(p, hoehe(p) + 1.22) for p in P[::-1]], .06, mat(HOLZ, .5, wood=True), (0, B - .02, 0), bevel=.01)
        prism([(p, hoehe(p)) for p in P] + [(p, hoehe(p) + .1) for p in P[::-1]], .05, mat('#8a8f8a', .7), (0, B - .02, 0))
    Q = [[(XR - .012, B - (j + 1) * .15 + .004, .1 + k * .15 + .004), (XR - .012, B - j * .15 - .004, .1 + k * .15 + .004), (XR - .012, B - j * .15 - .004, .25 + k * .15 - .004), (XR - .012, B - (j + 1) * .15 + .004, .25 + k * .15 - .004)] for j in range(8) for k in range(19)]
    flaechen(Q[::2], mat(GRUEN, .3)); flaechen(Q[1::2], mat(GRUEN2, .3)); box(XR - .004, B - .6, 0, .012, 1.2, 2.95, mat(FUGE, .8), 0); box(XR - .03, B - .6, 2.95, .06, 1.2, .07, mat(HOLZ, .5, wood=True), .01)
    # untere Zone rechts und links: Seitenwaende gefliest
    for x, s in ((XL + .012, 1), (XR - .012, -1)):
        R_ = [[(x, -.03 - (j + 1) * .15 + .004, .1 + k * .15 + .004), (x, -.03 - j * .15 - .004, .1 + k * .15 + .004), (x, -.03 - j * .15 - .004, .25 + k * .15 - .004), (x, -.03 - (j + 1) * .15 + .004, .25 + k * .15 - .004)] for j in range(28) for k in range(7)]
        flaechen(R_[::2], mat(GRUEN, .3)); flaechen(R_[1::2], mat(GRUEN2, .3)); box(x - s * .008, -2.1, 0, .012, 4.2 if s < 0 else 6.5, 1.15, mat(FUGE, .8), 0); box(x + s * .02, -2.1, 1.15, .06, 4.2 if s < 0 else 6.5, .07, mat(HOLZ, .5, wood=True), .01)
    # Fenster
    fw = mat('#fffaf0', .5)
    aussen(B, 1.0)
    for x in (FX0, FX1, (FX0 + FX1) / 2):
        box(x, B + .08, FZ0, .07, .1, FZ1 - FZ0, fw, .01)
    for z in (FZ0, FZ1 - .06, FZ0 + 1.05):
        box((FX0 + FX1) / 2, B + .08, z, FX1 - FX0, .1, .065, fw, .01)
    box((FX0 + FX1) / 2, B - .03, FZ0 - .06, FX1 - FX0 + .24, .34, .06, tr, .015)
    fernhaus(-4.6, B + 7.5, 3.4, 2, 2.6, '#e8b48c', '#a4503c', stock=2, sp=3); fernhaus(-.4, B + 7.8, 3.6, 2, 2.9, '#f0d49a', '#94483a', stock=2, sp=3)
    kahlbaum(-2.5, B + 3.6, 4.6, .8, 14, '#8a6650', 90, r=.07); kahlbaum(-.7, B + 5.2, 4.4, .8, 9, '#8a6650', 40, r=.07)
    box(-2, B + 5, -.1, 16, 8, .1, mat('#b0a75e', .95), 0)
    for i, x in enumerate((-2.42, -1.55)):
        cyl(x, B - .06, FZ0, .075, .14, mat(('#e2553f', '#3f9f98')[i], .6), r2=.1, seg=18)
        for k in range(7):
            a = k * .9; o = ball(x + math.cos(a) * .06, B - .06 + math.sin(a) * .05, FZ0 + .26, .1, mat('#4f9a5a', .8), scale=(.3, .3, 1.3), sub=2); o.rotation_euler = (math.sin(a) * -.4, math.cos(a) * .4, 0)
    # Stufen: grauer Kunststein mit dunkler Kante
    st, st2, ka = mat('#c6c8cc', .6, noise=.12, noise_scale=30), mat('#aeb2b8', .7, noise=.1, noise_scale=30), mat('#6f7684', .7)
    for i in range(1, N):
        x0, z = SX + (i - 1) * RUN, i * RISE
        box(x0 + RUN / 2, B - SW / 2, 0, RUN, SW - .04, z - .04, st2, 0)
        box(x0 + RUN / 2 - .015, B - SW / 2, z - .045, RUN + .04, SW + .03, .045, st, .012)
        box(x0 - .008, B - SW / 2, z - .002, .05, SW - .06, .006, ka if i > 1 else mat('#f2c230', .7), 0)
    P0 = LX - RUN                                                                    # das Podest beginnt mit der zehnten Stufe
    pl = (P0 + XR) / 2
    box(P0 + .3, B - SW / 2, 0, .6, SW - .04, TOP - .04, st2, 0); box(pl, B - SW / 2, TOP - .3, XR - P0, SW - .04, .255, st2, 0)
    box(pl - .015, B - SW / 2, TOP - .045, XR - P0 + .04, SW + .03, .045, st, .012)
    box(P0 - .008, B - SW / 2, TOP - .002, .05, SW - .06, .006, mat('#f2c230', .7), 0)
    for i in range(8):
        box(LX + .75 + i * .75, B - SW / 2, TOP - .0035, .008, SW - .06, .005, ka, 0)
    # Wange vorn: hell verkleidet mit gruenem Fuss, Tueren
    sk = mat('#f3dcae', .75, noise=.04)
    prism([(SX, 0), (XR, 0), (XR, TOP - .05), (LX, TOP - .05), (LX, TOP - RISE), (SX + .02, 0)], .05, sk, (0, YF + .03, 0))
    prism([(SX - .04, 0), (SX + .16, 0), (LX + .05, TOP - .22), (XR, TOP - .22), (XR, TOP - .03), (LX - .03, TOP - .03), (SX - .02, RISE - .06)], .05, mat('#8f97a4', .6), (0, YF - .005, 0), bevel=.01)
    box((SX + .5 + XR) / 2, YF - .01, 0, XR - SX - .5, .05, .14, mat(GRUEN2, .5), .012)
    pn, pnf = mat('#e9cb8e', .75), mat('#fff3dc', .7)

    def feld_(pts):
        prism(pts, .02, pnf, (0, YF - .008, 0), bevel=.008)
        c = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
        prism([(c[0] + (p[0] - c[0]) * .88, c[1] + (p[1] - c[1]) * .88) for p in pts], .02, pn, (0, YF - .014, 0), bevel=.006)
    sl = lambda x: (x - SX) * RISE / RUN - .3
    feld_([(.12, .2), (.7, .2), (.7, sl(.7))])
    feld_([(1.86, .2), (2.32, .2), (2.32, 1.46), (1.86, sl(1.86))])
    dr = [(.82, .14), (1.72, .14), (1.72, sl(1.72)), (.82, sl(.82))]                        # Putzkammer
    prism(dr, .05, mat('#3f7fa8', .6), (0, YF - .012, 0), bevel=.012); prism([(.92, .24), (1.62, .24), (1.62, sl(1.62) - .1), (.92, sl(.92) - .1)], .02, mat('#5a9ac0', .6), (0, YF - .04, 0), bevel=.006)
    ball(1.6, YF - .07, .62, .035, mat('#dfe6f0', .3, .5), sub=3)
    tube([(1.22, YF - .056, .82), (1.3, YF - .056, .5)], .012, '#fff3dc'); ball(1.32, YF - .056, .46, .07, '#fff3dc', scale=(1, .15, .7), lumpy=.2, sub=3)
    # Podestwand rechts: Pinnwand, Schaukasten, Spinde, Bank
    box(3.35, YF - .03, .55, 1.6, .05, .95, mat(HOLZ, .6, wood=True), .012); box(3.35, YF - .055, .6, 1.5, .01, .85, mat('#d9a86c', .95, noise=.2, noise_scale=40), 0)
    for i, (x, z, k) in enumerate(((2.86, 1.02, 0), (3.36, .98, 2), (3.84, 1.03, 3), (2.9, .63, 4), (3.42, .62, 5), (3.88, .64, 1))):
        gemaelde(x, YF - .06, z, k, .42, .34)
    spinde(4.5, YF - .42, 0, 6, .42, 1.4)
    box(7.6, YF - .3, .4, 1.1, .36, .05, mat('#c98746', .6, wood=True), .015)
    for x in (7.15, 8.05):
        box(x, YF - .3, 0, .05, .32, .4, mat('#6f7684', .6), .01)
    box(7.45, YF - .3, .45, .4, .26, .3, mat('#e2453a', .8), .09); gemaelde(7.35, YF, .95, 1, .5, .4); gemaelde(7.95, YF, .97, 0, .46, .38)
    # links: Vitrine mit Pokalen, Plan, Papierkorb, Heizkoerper unter dem Fenster
    box(-3.45, B - .14, .95 + .3, 1.15, .28, 1.5, mat(HOLZ, .55, wood=True), .015); box(-3.45, B - .285, 1.32, 1.03, .01, 1.36, mat('#e9f4f0', .9, emit=.12), 0)
    for z in (1.32, 1.98):
        box(-3.45, B - .3, z, 1.03, .06, .03, mat('#fff3dc'), .003)
    for i, (x, z, c) in enumerate(((-3.8, 1.35, '#e2ab3c'), (-3.45, 1.35, '#dfe6f0'), (-3.1, 1.35, '#c98746'), (-3.68, 2.01, '#dfe6f0'), (-3.22, 2.01, '#e2ab3c'))):
        m = mat(c, .3, .5)
        cyl(x, B - .32, z, .06, .05, '#4a3a34', seg=16); cyl(x, B - .32, z + .05, .02, .1, m, seg=12); cyl(x, B - .32, z + .14, .035, .16, m, r2=.085, seg=20)
        for s in (-1, 1):
            tube([(x + s * .06, B - .32, z + .28), (x + s * .12, B - .32, z + .25), (x + s * .05, B - .32, z + .17)], .009, m)
    for i in range(9):
        box(-2.42 + i * .12, B - .12, .12, .09, .12, .72, mat('#fff6e4', .5), .03)
    tube([(-2.5, B - .12, .2), (-1.36, B - .12, .2)], .02, '#fff6e4'); tube([(-1.36, B - .12, .2), (-1.28, B - .12, .1), (-1.28, B - .02, .08)], .02, '#fff6e4')
    abf = lambda x, y: (cyl(x, y, 0, .14, .42, mat('#3f7fa8', .5), r2=.18, bevel=.01), cyl(x, y, .4, .185, .03, mat('#5a9ac0', .5)))
    abf(-1.0, B - .3)
    box(-3.1, .35, 0, 1.5, 1.1, .02, mat('#6f7684', 1, noise=.3, noise_scale=60), .01)
    # Bilder und Uhr die Treppe hinauf
    for i, (x, dz) in enumerate(((-.55, 1.62), (.1, 1.58), (.72, 1.64), (1.34, 1.57), (1.96, 1.62))):
        gemaelde(x, B, hoehe(x) + dz, i + 2, .5, .4)
    for i, x in enumerate((.42, 1.1)):
        gemaelde(x, B, hoehe(x) + 2.33, i, .46, .36)
    clock(3.15, B, TOP + 1.95, .23, '#3f7fa8')
    # Podest: Pinnwand hinter Edda, Feuerloescher, Pflanze
    box(4.2, B - .02, TOP + 1.38, 1.25, .05, .85, mat(HOLZ, .6, wood=True), .012); box(4.2, B - .045, TOP + 1.43, 1.15, .01, .75, mat('#d9a86c', .95, noise=.2, noise_scale=40), 0)
    for x, z, k in ((3.88, 1.82, 3), (4.46, 1.8, 0), (3.9, 1.46, 5), (4.48, 1.45, 4)):
        gemaelde(x, B - .05, TOP + z, k, .42, .3)
    for i, (x, dz) in enumerate(((2.5, 1.45), (2.52, 2.05))):
        gemaelde(x, B, TOP + dz, i + 1, .5, .4)
    fx = 7.75
    cyl(fx, B - .14, TOP + .35, .085, .5, mat('#d8231f', .35), bevel=.03, seg=24); cyl(fx, B - .14, TOP + .85, .03, .09, '#2b2f45', seg=12); tube([(fx, B - .14, TOP + .9), (fx + .12, B - .16, TOP + .82), (fx + .13, B - .18, TOP + .5)], .014, '#2b2f45'); box(fx, B - .02, TOP + 1.3, .24, .02, .24, mat('#d8231f', .5), .005); prism([(-.05, -.08), (.05, -.08), (.05, .05), (-.05, .05)], .01, mat('#ffffff'), (fx, B - .034, TOP + 1.43))
    # Bogen in den Flur
    for x in (BX0, BX1):
        box(x, B + .05, TOP, .12, .34, BZ - TOP + .06, tr, .015)
    box((BX0 + BX1) / 2, B + .05, BZ, BX1 - BX0 + .24, .34, .12, tr, .015)
    fy = B + 3.4
    box(6.2, B + 1.8, TOP - .1, 6.4, 3.4, .1, mat('#cfc8b6', .5, noise=.08, noise_scale=20), 0); box(6.2, B + 1.8, TOP + 3.0, 6.4, 3.4, .1, mat('#fff6e4'), 0)
    box(6.2, fy + .1, TOP, 6.4, .2, 3.0, mat('#f0dcae', .95), 0); box(3.2, B + 1.8, TOP, .2, 3.4, 3.0, wm, 0); box(8.7, B + 1.8, TOP, .2, 3.4, 3.0, wm, 0)
    spinde(4.3, fy - .44, TOP, 5, .42, 1.75); box(7.55, fy - .03, TOP, 1.05, .08, 2.12, tr, .015); box(7.55, fy - .08, TOP + .01, .88, .06, 2.03, mat('#e8a13c', .6), .012); box(7.55, fy - .115, TOP + 1.2, .4, .01, .6, mat('#dff0f4', .3, emit=.3), .004); ball(7.2, fy - .14, TOP + 1.0, .035, mat('#dfe6f0', .3, .5), sub=2)
    bau(lambda: spinde(-1.3, 0, 0, 6, .42, 1.75, je=1), 8.12, B + 1.75, TOP, -90)
    for i in range(4):
        bau(lambda: gemaelde(0, 0, 0, i + 2, .56, .44), 8.6, B + .75 + i * .72, TOP + 2.08, -90)
    gemaelde(5.0, fy, TOP + 2.05, 2, .55, .42); gemaelde(5.8, fy, TOP + 2.05, 5, .55, .42)
    point(6.6, B + 1.5, TOP + 2.6, 90, '#fff0d0', .3)
    # Gelaender: Holz, weisse Staebe
    rw, ws = mat(HOLZ, .4, wood=True), mat('#fffaf0', .5)
    y = YF + .03
    for x, z, h in ((SX - .06, 0, 1.12), (LX + .06, TOP, .98), (5.2, TOP, .98), (XR - .08, TOP, .98)):
        box(x, y, z, .12, .12, h, rw, .02); box(x, y, z + h, .16, .16, .04, rw, .012); ball(x, y, z + h + .09, .065, rw, sub=3)
    for i in range(1, N):
        for f in (.22, .72):
            cyl(SX + (i - 1 + f) * RUN, y, i * RISE, .018, .9 + (f - .5) * RISE - .04, ws, seg=10)
    tube([(SX - .06, y, 1.02), (LX + .06, y, TOP + .92)], .042, rw)
    x = LX + .22
    while x < XR - .12:
        cyl(x, y, TOP, .018, .88, ws, seg=10); x += .15
    tube([(LX + .06, y, TOP + .92), (XR, y, TOP + .92)], .042, rw); tube([(LX + .06, y, TOP + .12), (XR, y, TOP + .12)], .018, ws)
    # Wandhandlauf
    tube([(SX + .1, B - .1, 1.02), (LX, B - .1, TOP + .95)], .026, rw)
    # Kugellampen
    for x, z in ((-2.0, 4.05), (3.3, 4.55), (6.2, 4.6)):
        tube([(x, .3, H), (x, .3, z)], .012, '#6f7684'); ball(x, .3, z - .16, .19, mat('#fff6dc', .5, emit=1.0), sub=3); cyl(x, .3, z - .02, .08, .08, mat('#e8a13c', .5), seg=18)
    # Decke nur fuer die Kamera
    o = box((XL + XR) / 2, B - 3, H, XR - XL + .4, 6.6, .1, mat('#fff8ea'), 0)
    for a in ('visible_diffuse', 'visible_shadow', 'visible_glossy', 'visible_transmission'):
        setattr(o, a, False)
    light_room(sun=(50, 0, -30), power=2.3, ambient=.62, fill=60, h=4.4, y=-1.5)
    area(5, -1.5, 4.6, 3, 40, '#fff1d8')
    A = {'edda': (2.75, .65, TOP), 'du': (3.4, .85, TOP), 'wand': (4.6, .95, TOP), 'gelaender': (3.7, .65, TOP), 'du_unten': (-1.7, -.2, 0), 'edda_unten': (-.75, -.2, 0), 'handlauf': (2.75, y, TOP + .96)}
    for i in range(1, N):
        A['stufe%d' % i] = (round(tread(i)[0], 3), YF + .55, round(tread(i)[1], 3))
    camera((-2.6, -5.4, 1.9), (1.5, .7, 1.9), 25)
    render('e8_treppe', 'a', A, exposure=.02)


def ansicht_f():
    reset(6)
    wm, tr = mat('#f6e3bd', .95, noise=.04, noise_scale=1.4), mat('#fff6e4', .65)
    X0, X1, Y, H_ = -7.4, 7.4, 2.0, 3.1
    A_, B_ = [], []
    for i in range(int((X1 - X0) / .6) + 1):
        for j in range(12):
            a, b = X0 + i * .6, Y - (j + 1) * .6
            (A_ if (i + j) % 2 else B_).append((a + .004, b + .004, a + .596, b + .596))
    quads(A_, .002, mat('#e3d9c2', .4, noise=.08, noise_scale=20)); quads(B_, .002, mat('#cfd8c6', .4, noise=.08, noise_scale=20)); box(0, Y - 3.6, -.1, X1 - X0 + 1, 8, .1, '#aaa494', 0)
    wand(X0, X1, Y, H_, wm, [], .2)
    for x, s in ((X0, -1), (X1, 1)):
        box(x + s * .1, Y - 1.6, 0, .2, 3.4, H_, wm, 0)
        box(x - s * .03, .4, 0, .08, 1.3, 2.2, tr, .015); box(x - s * .08, .4, .01, .05, 1.12, 2.1, mat('#3f7fa8', .6), .012); box(x - s * .11, .4, 1.15, .01, .7, .75, mat('#dff0f4', .3, emit=.35), .004)
    # Fliesensockel und Holzleiste an der Rueckwand
    walltiles(X0, X1, .1, 1.15, .15, .15, Y - .005, GRUEN, FUGE); box(0, Y - .03, 1.15, X1 - X0, .06, .07, mat(HOLZ, .5, wood=True), .01); box(0, Y - .03, 0, X1 - X0, .06, .1, mat('#8a8f8a', .7), .008)
    # Spinde in jedem Abschnitt, darueber Bilder
    for x, n in ((-7.2, 5), (-4.85, 5), (-2.15, 5), (.25, 5), (2.65, 5), (5.1, 5)):
        spinde(x, Y - .46, 0, n - (1 if x in (-4.85,) else 0), .42, 1.75, je=1)
    for i, x in enumerate((-6.8, -6.1, -5.4, -4.55, -3.85, -3.2, -1.85, -1.2, -.55, .55, 1.2, 1.85, 2.95, 3.6, 4.25, 5.4, 6.1, 6.8)):
        gemaelde(x, Y, 2.12 + .05 * (i % 2), i, .52, .42)
    for x, c in ((-6.6, '#e2453a'), (-3.9, '#2f6fd6'), (.9, '#ffb52e'), (4.3, '#3fa56a')):                 # Taschen und Baelle auf den Spinden
        box(x, Y - .24, 1.85, .4, .28, .24, mat(c, .8), .08)
    ball(-1.0, Y - .24, 1.98, .13, mat('#ff8a3c', .6), sub=3); ball(5.9, Y - .24, 1.98, .13, mat('#fbfbf5', .5), sub=3)
    cyl(3.3, Y - .24, 1.85, .1, .12, mat('#e2553f', .6), r2=.13, seg=18); ball(3.3, Y - .24, 2.1, .17, mat('#4f9a5a', .9, noise=.3), lumpy=.35, sub=3)
    # drei Tuerrahmen quer zum Gang: Wandscheibe hinten, Sturz, schmaler Pfosten vorn
    blau = ('#3f7fa8', '#d8604a', '#3f9f98')
    for i, x in enumerate((-2.4, 0, 2.4)):
        c = mat(blau[i], .55)
        box(x, (1.06 + Y) / 2, 0, .14, Y - 1.06, H_, wm, 0)
        box(x, (-.26 + 1.1) / 2, 2.16, .14, 1.36, H_ - 2.16, wm, 0)
        box(x, 1.03, 0, .18, .07, 2.16, c, .01); box(x, .4, 2.1, .18, 1.32, .07, c, .01); box(x, -.23, 0, .085, .06, 2.16, c, .012)
        box(x - .075, (1.06 + Y - .46) / 2, .1, .012, Y - .46 - 1.06, 1.05, mat(GRUEN, .4), 0); box(x + .075, (1.06 + Y - .46) / 2, .1, .012, Y - .46 - 1.06, 1.05, mat(GRUEN, .4), 0)
        box(x, 1.2, 1.15, .17, .3, .05, mat(HOLZ, .5, wood=True), .008)
        for z in (.35, 1.75):
            cyl(x, .985, z, .018, .1, mat('#b9c0cf', .3, .6), seg=12)
    # Lampen, Papierkorb
    for x in (-3.8, -1.2, 1.2, 3.8):
        box(x, .5, H_ - .1, 1.1, .3, .08, mat('#fff8e4', .6, emit=1.6), .02)
    for x, c in ((-2.85, '#3f7fa8'), (4.95, '#e8a13c')):
        cyl(x, 1.2, 0, .13, .4, mat(c, .5), r2=.17, bevel=.01)
    o = box(0, Y - 3, H_, X1 - X0 + .4, 6.4, .1, mat('#fff8ea'), 0)
    for a in ('visible_diffuse', 'visible_shadow', 'visible_glossy', 'visible_transmission'):
        setattr(o, a, False)
    light_room(sun=(48, 0, -28), power=2.2, ambient=.64, fill=55, h=3.0, y=-1.2)
    A = {'gang0': (-6, .4, 0), 'gang1': (6, .4, 0), 'du': (-2.9, .4, 0), 'brandt': (.45, .4, 0)}
    for i, x in enumerate((-2.4, 0, 2.4)):
        A['tuer%d' % (i + 1)] = (x, 1.0, 0); A['kante%d' % (i + 1)] = (x, -.2, 0); A['sturz%d' % (i + 1)] = (x, .4, 2.1)
    camera((-3.0, -3.4, 1.45), (-2.2, .4, 1.15), 28)
    render('e8_treppe', 'f', A, exposure=.02)


for v, f in (('a', ansicht_a), ('f', ansicht_f)):
    if not WANT or v == WANT:
        f()
