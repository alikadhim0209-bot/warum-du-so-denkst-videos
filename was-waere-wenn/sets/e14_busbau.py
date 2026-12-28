"""Folge 14, Teil C: Linienbus (reine Baufunktion, beim Import entsteht nichts).
    from e14_busbau import bus
    bus(x, y, rot=0, z=0, tuer=1, teile=('innen', 'aussen'))
Eigene Achsen (rot=0): Front zeigt nach -x, rechte Seite mit den Tueren nach +y. 11 m lang (x -5.5..5.5), 2.5 breit, 3.0 hoch, Raeder auf z 0.
Innenboden z .36, Decke 2.62. Fahrersitz (-4.35, -.62), Sitzhoehe .36 + .56. Vordertuer x -5.12..-4.02, Mitteltuer x -.6...6, tuer 0 zu..1 offen.
Uhr vorn: Mitte (-5.285, .42, 2.50), Radius .105, ohne Zeiger (malt die Engine). Schild: Mitte (-5.285, -.32, 2.50), .98 x .2.
Innenspiegel: Mitte (-5.12, .02, 2.2), .46 x .17. Haltestange vorn (-3.72, .16), Tuerstange (-3.93, .98).
Halteschlaufen haengen nicht im Set, sondern schwingen als Requisite (C.schlaufen in _teil_c.js): x -3.1 + i * .55 (i 0..8), y +-.42, z 2.42.
Gruppen G: links (Wand y -1.25 mit Fenstern), rechts, heck, front, decke, sitze, kabine, vorhang."""
from e11_bhilfe import *
from e11_bhilfe import _box0
import bl
import math, random

GELB, GELB2, CREME, DUNKEL, STANGE, GUMMI = '#f4b32e', '#d9912a', '#fff1d6', '#343a55', '#f2c53d', '#2b2d3d'
BODEN_Z, DECKE_Z = .36, 2.62
FEN0, FEN1 = 1.12, 2.36                                             # Fenster unten, oben
STOFF = ('#2f6f86', '#d9624a', '#f2b63c')


def _k(x0, x1, y0, y1, z0, z1, m, bev=.0):
    return box((x0 + x1) / 2, (y0 + y1) / 2, z0, abs(x1 - x0), abs(y1 - y0), z1 - z0, m, bev)


def _scheibe():
    m = mat('#cfe6ee', .05, alpha=.07)
    return m


def polster(i):
    """Sitzstoff: dunkles Petrol mit Konfetti (eigenes Muster, gewebt)."""
    m = mat(STOFF[0], .97, noise=.12, noise_scale=30, bump=.15)
    return m


def sitz(x, y, seed=0, hoch=.42):
    """Einzelsitz, schaut nach -x. Sitzflaeche Oberkante Boden + .46."""
    z = BODEN_Z
    r = random.Random(seed)
    sch, p = mat('#4a5568', .5), polster(0)
    o = box(x, y, z + hoch - .06, .43, .43, .05, sch, .02)
    o = box(x - .005, y, z + hoch - .02, .41, .41, .075, p, .03, seg=4)
    o = box(x + .235, y, z + hoch - .04, .055, .43, .62, sch, .025); o.rotation_euler.y = math.radians(9)
    o = box(x + .195, y, z + hoch + .02, .06, .4, .53, p, .028, seg=4); o.rotation_euler.y = math.radians(9)
    for i in range(16):                                              # Konfetti
        a, b = r.uniform(-.17, .17), r.uniform(-.17, .17)
        c = mat(('#d9624a', '#f2b63c', '#fff1d6', '#7fc0b0')[i % 4], .97)
        if i % 2:
            o = _box0(x + a, y + b, z + hoch + .0555, .034, .012, .003, c, 0); o.rotation_euler.z = r.uniform(0, 3)
        else:
            t = r.uniform(.08, .5); o = _box0(x + .163 + (t - .02) * .158, y + b, z + hoch + t, .003, .034, .012, c, 0); o.rotation_euler = (r.uniform(-1, 1), math.radians(9), 0)
    tube([(x + .29, y - .17, z + hoch + .56), (x + .335, y - .13, z + hoch + .62), (x + .335, y + .13, z + hoch + .62), (x + .29, y + .17, z + hoch + .56)], .014, mat(STANGE, .35))


def sitzreihe(x, seite, seed):
    y0 = seite * .98; y1 = seite * .53
    sitz(x, y0, seed); sitz(x, y1, seed + 50)
    g = mat('#8a93a3', .45, .6)
    _k(x - .18, x + .18, min(y0, y1) - .1, max(y0, y1) + .1, BODEN_Z + .24, BODEN_Z + .36, g, .02)
    _k(x - .05, x + .05, seite * .7 - .04, seite * .7 + .04, BODEN_Z, BODEN_Z + .26, g, .01)


def stange(x, y, z0=BODEN_Z, z1=DECKE_Z, r=.018, knopf=True):
    m = mat(STANGE, .32)
    cyl(x, y, z0, r, z1 - z0, m, seg=18)
    for z in (z0, z1 - .03):
        cyl(x, y, z, r * 2.1, .03, mat('#c9ced6', .35, .7), seg=18)
    if knopf:                                                        # Haltewunschknopf
        box(x, y, BODEN_Z + 1.02, .055, .055, .12, mat('#d8362f', .45), .015)
        cyl(x - .028, y, BODEN_Z + 1.07, .016, .012, mat('#fff1d6', .4, emit=.3), rot=(0, 90, 0), seg=14).location.z = BODEN_Z + 1.085


def schlaufe(x, y, zr=2.42, neig=0):
    m = mat('#39405a', .8)
    box(x, y, zr - .17, .03, .008, .17, m, .003)
    pts = [(x + .055 * math.cos(a) * (1 if math.sin(a) < 0 else .55), y, zr - .235 + .06 * math.sin(a)) for a in [i * math.pi / 8 for i in range(16)]]
    tube(pts, .009, mat('#f3e6cc', .5), True)
    cyl(x, y, zr - .02, .028, .035, m, seg=14)


def tuerfluegel(x0, x1, y, auf, vorn=True):
    """Doppeltuer: zwei Falttueren, auf 0..1 (nach aussen neben die Oeffnung geschwenkt)."""
    r, g, gm = mat(DUNKEL, .5), _scheibe(), mat(GUMMI, .8)
    b = (x1 - x0) / 2
    for s, xa in ((1, x0), (-1, x1)):
        def blatt():
            for a, c in ((0, .05), (b - .06, b - .01)):
                _k(s * a, s * c, -.02, .02, BODEN_Z + .02, 2.38, r, .008)
            for z0, z1 in ((BODEN_Z + .02, BODEN_Z + .2), (1.02, 1.08), (2.3, 2.38)):
                _k(s * .02, s * (b - .03), -.018, .018, z0, z1, r, .006)
            _k(s * .05, s * (b - .06), -.004, .004, BODEN_Z + .2, 2.3, g)
            _k(s * (b - .02), s * (b + .004), -.016, .016, BODEN_Z + .02, 2.38, gm)
            tube([(s * (b - .13), -.03, 1.0), (s * (b - .13), -.075, 1.04), (s * (b - .13), -.075, 1.6), (s * (b - .13), -.03, 1.64)], .013, mat(STANGE, .35))
        w = (90 * auf) * s
        bau(blatt, xa, y + .03 + .06 * auf, 0, w)


def rad(x, y, seite, wink=0, flach=False):
    """Rad Radius .48, Mitte z .48, Aussenseite nach seite*y."""
    if flach:
        return []
    m, f = mat(GUMMI, .9, noise=.12, noise_scale=20), mat('#c9ced6', .35, .6)
    def bau_():
        cyl(0, 0, -.14, .48, .28, m, rot=(90, 0, 0), bevel=.05).location = (0, 0, .48)
        cyl(0, 0, 0, .3, .03, f, rot=(90, 0, 0), bevel=.01).location = (0, seite * .145, .48)
        cyl(0, 0, 0, .13, .05, mat('#8a93a3', .4, .6), rot=(90, 0, 0), bevel=.015).location = (0, seite * .165, .48)
        for i in range(10):
            a = i * math.pi / 5
            cyl(0, 0, 0, .022, .03, mat('#5b6478', .4, .6), rot=(90, 0, 0), seg=10).location = (math.cos(a) * .215, seite * .165, .48 + math.sin(a) * .215)
            cyl(0, 0, 0, .03, .012, mat('#5b6478', .7), rot=(90, 0, 0), seg=12).location = (math.cos(a + .31) * .262, seite * .16, .48 + math.sin(a + .31) * .262)
    bau(bau_, x, y, 0, wink)


def huelle(tuer, innen, aussen):
    la, li = mat(GELB, .38, noise=.05, noise_scale=2), mat('#dfe3dc', .7, noise=.04, noise_scale=3)
    cr, du, gu = mat(CREME, .4), mat(DUNKEL, .5), mat(GUMMI, .7)
    hin = 5.42
    # Boden, Dach
    with grp('boden'):
        _k(-5.42, hin, -1.2, 1.2, .24, BODEN_Z, mat('#5f6f80', .85, noise=.22, noise_scale=60), 0)
        for i in range(260):                                         # Sprenkel im Bodenbelag
            r = random.Random(i); x, y = r.uniform(-5.2, 5.2), r.uniform(-.45, .45) if i % 3 else r.uniform(-1.1, 1.1)
            _box0(x, y, BODEN_Z, .02, .02, .0015, mat(('#8fa0b0', '#3f4c5c', '#c9b98a')[i % 3], .9), 0)
        for y in (-.33, .33):
            _k(-3.6, 5.1, y - .012, y + .012, BODEN_Z, BODEN_Z + .003, mat(STANGE, .7))
        for x0, x1 in ((-5.12, -4.02), (-.6, .6)):                   # Einstieg: Riffelgummi mit gelber Kante
            _k(x0, x1, .72, 1.2, BODEN_Z, BODEN_Z + .004, mat('#3a4152', .9))
            for i in range(7):
                _k(x0 + .04, x1 - .04, .77 + i * .055, .785 + i * .055, BODEN_Z + .003, BODEN_Z + .009, mat('#4a5266', .9))
            _k(x0, x1, 1.17, 1.215, BODEN_Z, BODEN_Z + .01, mat(STANGE, .6))
    with grp('decke'):
        _k(-5.36, hin, -1.22, 1.22, DECKE_Z, DECKE_Z + .05, mat('#efe9da', .8, noise=.03), 0)
        for y in (-.62, .62):                                        # Lichtbaender
            for x in range(-4, 5, 2):
                _k(x - .8, x + .8, y - .07, y + .07, DECKE_Z - .025, DECKE_Z, mat('#fff3d8', .5, emit=1.6), .01)
                _k(x - .84, x + .84, y - .09, y + .09, DECKE_Z - .012, DECKE_Z, mat('#c9ced6', .5), .004)
        for x in (-1.6, 2.4):                                        # Dachluken
            _k(x - .32, x + .32, -.3, .3, DECKE_Z - .015, DECKE_Z, mat('#c9ced6', .5), .006); _k(x - .27, x + .27, -.25, .25, DECKE_Z - .022, DECKE_Z, mat('#dfeaf0', .4), .006)
    if aussen:
        with grp('dach'):
            o = _k(-5.44, 5.5, -1.24, 1.24, 2.66, 2.98, cr, .13); o.name = 'dach'
            _k(-1.2, 1.4, -.8, .8, 2.96, 3.14, cr, .06); _k(2.6, 4.4, -.7, .7, 2.96, 3.1, cr, .05)
            for i in range(9):
                _k(-1.0 + i * .26, -.88 + i * .26, -.6, .6, 3.13, 3.15, mat('#c9bfa8', .6), .004)
    # Seitenwaende
    fen_l = [(-4.98, -3.9), (-3.78, -2.5), (-2.4, -1.12), (-1.02, .26), (.36, 1.64), (1.74, 3.02), (3.12, 4.4)]
    fen_r = [(-3.9, -2.4), (-2.3, -.72), (.72, 1.96), (2.06, 3.3), (3.4, 4.5)]
    loch = [(-5.12, -4.02), (-.6, .6)]
    for s, name, fen in ((-1, 'links', fen_l), (1, 'rechts', fen_r)):
        L = [] if s < 0 else loch
        with grp(name):
            ya, yi = s * 1.25, s * 1.18
            def seg(x0, x1, z0, z1):                                 # Aussenhaut + Innenverkleidung
                if aussen:
                    _k(x0, x1, s * 1.215, ya, z0, z1, la if z1 <= 1.13 else du, 0)
                _k(x0, x1, yi, s * 1.216, max(z0, BODEN_Z), z1, li if z1 <= 1.13 else mat('#e9e4d4', .7), 0)
            # untere Wand
            st = sorted([-5.42] + [v for q in L for v in q] + [5.5])
            for i in range(0, len(st), 2):
                seg(st[i], st[i + 1], .3, FEN0)
            # Holme und oberes Band
            xs = [-5.42] + [v for q in sorted(fen + L) for v in q] + [5.5]
            for i in range(0, len(xs), 2):
                if xs[i + 1] - xs[i] > .01:
                    seg(xs[i], xs[i + 1], FEN0, FEN1 + .02)
            if aussen:
                _k(-5.42, 5.5, s * 1.215, ya, FEN1, 2.72, cr, 0)
            _k(-5.42, 5.42, yi, s * 1.216, FEN1, DECKE_Z, mat('#e9e4d4', .7), 0)
            for x0, x1 in fen:                                       # Scheiben, Gummirahmen
                _k(x0, x1, s * 1.205, s * 1.211, FEN0, FEN1, _scheibe())
                for a, b, c, d in ((x0, x1, FEN0, FEN0 + .035), (x0, x1, FEN1 - .035, FEN1), (x0, x0 + .035, FEN0, FEN1), (x1 - .035, x1, FEN0, FEN1)):
                    _k(a, b, s * 1.17, s * 1.255, c, d, gu, .008)
                if x1 - x0 > 1.2:                                    # Klappfenster oben
                    _k(x0 + .03, x1 - .03, s * 1.185, s * 1.215, 1.97, 2.0, gu, .005)
                    for q in (.3, .7):
                        _k(x0 + (x1 - x0) * q - .05, x0 + (x1 - x0) * q + .05, s * 1.165, s * 1.19, 1.985, 2.01, mat('#c9ced6', .4, .6), .004)
            # Fensterbank, Fussleiste, Schraubenreihe
            for i in range(0, len(st), 2):
                _k(st[i] + .02, st[i + 1] - .02, s * 1.14, s * 1.185, FEN0 - .05, FEN0 - .01, mat('#b9c0c4', .5), .008)
                _k(st[i] + .02, st[i + 1] - .02, s * 1.165, s * 1.185, BODEN_Z, BODEN_Z + .11, mat('#4a5568', .8), .004)
            if aussen:
                for i in range(0, len(st), 2):                       # Zierstreifen
                    _k(st[i], st[i + 1], s * 1.249, s * 1.256, .86, .98, cr, .002); _k(st[i], st[i + 1], s * 1.249, s * 1.256, .8, .83, mat('#3d8f86', .4), .002)
                    _k(st[i], st[i + 1], s * 1.24, s * 1.27, .3, .36, du, .006)
                for x in (-1.6, 2.0, 4.6):
                    _k(x - .06, x + .06, s * 1.25, s * 1.268, .52, .57, mat('#ff9a3c', .3, emit=.4), .006)
                for x in (-2.9, 3.0):                                # Radkaesten
                    cyl(0, 0, 0, .6, .06, mat('#22242f', .9), rot=(90, 0, 0)).location = (x, s * 1.232, .48)
                    pts = [(x + .62 * math.cos(a), s * 1.262, .48 + .62 * math.sin(a)) for a in [math.pi * i / 24 for i in range(25)]]
                    tube(pts, .022, du)
    with grp('rechts'):
        for x0, x1 in loch:
            tuerfluegel(x0, x1, 1.2, tuer)
            for x in (x0, x1):
                _k(x - .03, x + .03, 1.14, 1.26, BODEN_Z, 2.42, gu, .012)
            _k(x0, x1, 1.13, 1.25, 2.38, 2.62, mat('#e9e4d4', .7), .01)
            _k(x0 + .1, x0 + .35, 1.115, 1.14, 2.44, 2.5, mat('#d8362f', .4, emit=.5), .008)
    with grp('raeder'):
        if aussen:
            for x in (-2.9, 3.0):
                for s in (-1, 1):
                    rad(x, s * 1.1, s)


def front(innen, aussen):
    la, cr, du, gu = mat(GELB, .38, noise=.05, noise_scale=2), mat(CREME, .4), mat(DUNKEL, .5), mat(GUMMI, .7)
    with grp('frontaussen'):
        if aussen:
            _k(-5.55, -5.42, -1.25, 1.25, .3, 1.12, la, .05); _k(-5.62, -5.5, -1.22, 1.22, .3, .52, du, .04)
            _k(-5.56, -5.54, -1.1, 1.1, .9, 1.0, cr, .004)
            for s in (-1, 1):
                cyl(0, 0, 0, .12, .05, mat('#c9ced6', .3, .7), rot=(0, 90, 0), bevel=.015).location = (-5.56, s * .92, .72)
                cyl(0, 0, 0, .095, .03, mat('#fff3d0', .2, emit=3.2), rot=(0, 90, 0)).location = (-5.583, s * .92, .72)
                _k(-5.585, -5.55, s * .66 - .06, s * .66 + .06, .67, .77, mat('#ff9a3c', .3, emit=.5), .012)
                tube([(-5.5, s * 1.2, 2.5), (-5.72, s * 1.34, 2.5), (-5.74, s * 1.36, 2.36)], .018, du); _k(-5.78, -5.71, s * 1.36 - .1, s * 1.36 + .1, 1.96, 2.36, du, .03)
            _k(-5.566, -5.55, -.26, .26, .56, .67, mat('#f7f3e6', .5), .006); text('WW B 600', -5.568, 0, .615, .1, mat('#2a2540', .6), rot=(90, 0, -90), extrude=.001)
            for z in (.38, .43, .48):
                _k(-5.625, -5.615, -.6, .6, z, z + .02, mat('#5b6478', .6), .002)
            _k(-5.56, -5.38, -1.25, 1.25, 2.4, 2.72, cr, .05)
            _k(-5.575, -5.555, -.95, .95, 2.46, 2.66, mat('#1c1f2b', .4), .01); text('6  GARTENWEG', -5.577, 0, 2.56, .16, mat('#ffb13c', .4, emit=2.2), rot=(90, 0, -90), extrude=.001)
    with grp('front'):
        for s in (-1, 1):
            _k(-5.52, -5.36, s * 1.13, s * 1.25, 1.12, 2.42, du, .03)
        _k(-5.47, -5.455, -1.13, 1.13, 1.1, 2.42, _scheibe())
        for z in (1.1, 2.4):
            _k(-5.5, -5.42, -1.14, 1.14, z - .02, z + .02, gu, .01)
        _k(-5.42, -5.24, -1.18, 1.18, 2.38, 2.62, mat('#e9e4d4', .75), .02)          # Kopftafel: Schild und Uhr
        _k(-5.5, -5.18, -1.18, 1.18, BODEN_Z, 1.02, mat('#4a5568', .8), .02)          # Armaturenbrett
        _k(-5.5, -5.1, -1.18, 1.18, .98, 1.08, mat('#39405a', .85, noise=.1, noise_scale=40), .035)
        # Wischer
        for y in (-.75, .35):
            tube([(-5.49, y, 1.13), (-5.49, y + .5, 1.4), (-5.488, y + .62, 1.78)], .009, gu)
        # Schild (Text zweizeilig, gut lesbar)
        _k(-5.245, -5.226, -.83, .19, 2.405, 2.6, mat('#fff6e4', .5), .01)
        _k(-5.2262, -5.225, -.815, .175, 2.42, 2.585, mat('#d8362f', .5), 0); _k(-5.2252, -5.224, -.8, .16, 2.435, 2.57, mat('#fff6e4', .5), 0)
        for t_, z in (('WÄHREND DER FAHRT NICHT', 2.535), ('MIT DEM FAHRER SPRECHEN', 2.47)):
            text(t_, -5.2225, -.32, z, .064, mat('#2a2540', .6), rot=(90, 0, 90), extrude=.0008)
        for y in (-.79, .15):
            for z in (2.425, 2.58):
                ball(-5.223, y, z, .006, mat('#8a93a3', .4, .6), sub=2)
        # Uhr ohne Zeiger
        cyl(0, 0, 0, .118, .03, mat('#39405a', .4, .3), rot=(0, 90, 0), bevel=.01).location = (-5.232, .42, 2.5)
        cyl(0, 0, 0, .104, .006, mat('#fffaf0', .5), rot=(0, 90, 0)).location = (-5.216, .42, 2.5)
        for i in range(12):
            a = i * math.pi / 6
            o = _box0(0, 0, 0, .002, .007 if i % 3 else .011, .02 if i % 3 else .028, mat('#2a2540', .6), 0); o.location = (-5.2125, .42 + math.sin(a) * .086, 2.5 + math.cos(a) * .086); o.rotation_euler = (-a, 0, 0)
        # kleine Lampe, Funk, Lueftung
        _k(-5.245, -5.215, .7, 1.05, 2.43, 2.57, mat('#39405a', .6), .008)
        for i in range(5):
            _k(-5.216, -5.212, .73, 1.02, 2.445 + i * .024, 2.455 + i * .024, mat('#1c1f2b', .7))


def kabine():
    du, gr, hz = mat(DUNKEL, .6), mat('#4a5568', .7), mat('#b9794a', .6, wood=True)
    z = BODEN_Z
    with grp('kabine'):
        with grp('fahrersitz'):
            pass
        _alt = set(o.name for o in bpy.data.objects)
        # Podest und Fahrersitz
        _k(-4.75, -3.9, -1.16, -.18, z, z + .1, gr, .015)
        cyl(-4.35, -.62, z + .1, .13, .2, du, r2=.09); _k(-4.6, -4.12, -.86, -.38, z + .42, z + .54, mat('#3f7fb8', .95, noise=.1, noise_scale=30), .05); _k(-4.58, -4.14, -.84, -.4, z + .28, z + .43, du, .03)
        o = _k(-4.12, -4.0, -.86, -.38, z + .5, z + 1.16, mat('#3f7fb8', .95, noise=.1, noise_scale=30), .05); o.rotation_euler.y = math.radians(7)
        for i in range(5):                                           # Holzperlenauflage
            for j in range(9):
                ball(-4.135 + j * .008, -.76 + i * .07, z + .56 + j * .058, .017, hz, sub=2)
        G.setdefault('fahrersitz', []).extend(o for o in bpy.data.objects if o.name not in _alt)
        # Lenkrad flach geneigt
        a = math.radians(28)
        P_ = [(-4.92 + .25 * math.cos(w) * math.cos(a), -.62 + .25 * math.sin(w), z + .84 - .25 * math.cos(w) * math.sin(a) * -1) for w in [i * math.pi / 18 for i in range(36)]]
        tube(P_, .017, mat(GUMMI, .6), True)
        for w in (0, 2.1, 4.2):
            tube([(-4.92, -.62, z + .83), (-4.92 + .25 * math.cos(w) * math.cos(a), -.62 + .25 * math.sin(w), z + .84 + .25 * math.cos(w) * math.sin(a))], .011, du)
        cyl(-4.92, -.62, z + .8, .06, .05, du, rot=(0, -28, 0), bevel=.012); tube([(-4.92, -.62, z + .82), (-5.2, -.62, z + .45)], .035, du)
        # Instrumente
        o = _k(-5.22, -5.12, -.98, -.26, 1.06, 1.22, mat('#2b3044', .6), .03); o.rotation_euler.y = math.radians(-14)
        for y, r_ in ((-.8, .055), (-.62, .066), (-.44, .055)):
            cyl(0, 0, 0, r_, .012, mat('#fffaf0', .4, emit=.35), rot=(0, 76, 0)).location = (-5.108, y, 1.145); _box0(-5.098, y + .012, 1.145, .003, .006, r_ * .75, mat('#d8362f', .5), 0)
        for i, c in enumerate(('#7fd08a', '#f2b63c', '#d8362f', '#8fd0ff', '#f2b63c')):
            ball(-5.12, -.2 + i * .045, 1.1, .012, mat(c, .4, emit=1.0), sub=2)
        # Papas Sachen auf dem Armaturenbrett: Thermosbecher, gruener Kaktus, Foto von DU, Wackelhund
        cyl(-5.3, .12, 1.08, .04, .17, mat('#3d8f86', .4), r2=.036, bevel=.008); cyl(-5.3, .12, 1.25, .034, .035, mat('#fff1d6', .5), bevel=.006)
        cyl(-5.32, .72, 1.08, .045, .07, mat('#d9795c', .9), r2=.055); ball(-5.32, .72, 1.2, .05, mat('#5f9f5a', .9), scale=(1, 1, 1.35)); ball(-5.32, .72, 1.275, .014, '#ff8fb0', sub=2)
    with grp('kasse'):
        # Bordkasse (Pult) und halbhohe Tuer der Kabine
        _k(-4.72, -4.36, -.2, -.02, z + .1, z + .86, gr, .02); _k(-4.76, -4.32, -.24, .02, z + .86, z + .93, du, .015)
        _k(-4.72, -4.58, -.2, -.04, z + .97, z + 1.09, mat('#5b6478', .5), .02); _k(-4.583, -4.575, -.18, -.06, z + 1.02, z + 1.075, mat('#9fd0b0', .3, emit=.5), .003)
# (Kabine ist zum Gang offen: Papa geht in 10 dort hinaus)
        cyl(-4.46, -.1, z + .93, .045, .02, mat('#c9ced6', .3, .7))
    with grp('kabine'):
        # Trennwand hinter dem Fahrer: unten Holz, oben Glas
        _k(-3.88, -3.84, -1.18, -.13, z, z + .95, hz, .008); _k(-3.88, -3.84, -1.18, -.13, z + .93, z + .98, du, .008); _k(-3.866, -3.856, -1.17, -.15, z + .98, 1.98, _scheibe())
        _k(-3.88, -3.84, -1.18, -.13, 1.96, 2.01, du, .008)
        _k(-3.84, -3.836, -.95, -.4, z + .5, z + .84, mat('#fff6e4', .7), .003); _k(-3.8355, -3.8345, -.92, -.43, z + .7, z + .81, mat('#3d8f86', .6)); text('LINIE 6', -3.834, -.675, z + .755, .07, '#fff6e4', rot=(90, 0, 90), extrude=.0005)
        for i in range(4):
            _k(-3.8355, -3.8345, -.9, -.5 - .06 * (i % 2), z + .535 + i * .036, z + .545 + i * .036, mat('#6a7080', .7))
        # Innenspiegel
        tube([(-5.24, .02, 2.36), (-5.14, .02, 2.32)], .012, du); _k(-5.15, -5.115, -.22, .26, 2.115, 2.29, du, .015)
        # Jacke am Haken
        tube([(-3.9, -1.1, 2.1), (-3.95, -1.1, 2.08)], .01, mat('#c9ced6', .4, .6))


def innenleben():
    with grp('stangen'):
        stange(-3.72, .1); stange(-3.93, 1.0, knopf=False); stange(-2.05, -.3); stange(-.72, .42); stange(.72, .42); stange(1.1, -.3, knopf=False); stange(3.0, .3)
        m = mat(STANGE, .32)
        for y in (-.42, .42):
            tube([(-3.72, y * .6, 2.42), (-3.4, y, 2.42), (4.6, y, 2.42)], .016, m)
            for x in range(-3, 5):
                tube([(x + .1, y, 2.42), (x + .1, y, DECKE_Z)], .01, m)
    with grp('windfang'):
        # halbhohe Wand an der Vordertuer, Entwerter, Papierkorb
        _k(-3.98, -3.94, .62, 1.17, BODEN_Z, BODEN_Z + .78, mat('#dfe3dc', .6), .012); tube([(-3.96, .62, BODEN_Z), (-3.96, .62, BODEN_Z + 1.0), (-3.96, 1.16, BODEN_Z + 1.0)], .016, m)
    with grp('stangen'):
        box(-3.72, .1, BODEN_Z + .72, .11, .12, .2, mat('#ff9a3c', .45), .025); _box0(-3.78, .1, BODEN_Z + .86, .004, .07, .012, mat('#2a2540', .5), 0)
        _k(-3.9, -3.78, .82, 1.04, BODEN_Z + .3, BODEN_Z + .62, mat('#3d8f86', .6), .02)
    with grp('sitze'):
        for x in (-2.9, 3.0):                                        # Radkaesten innen
            for s in (-1, 1):
                _k(x - .6, x + .6, s * .86, s * 1.18, BODEN_Z, BODEN_Z + .66, mat('#8793a0', .75, noise=.08, noise_scale=20), .07)
        for i, x in enumerate((-3.1, -2.3, -1.5, 1.6, 2.4, 3.2)):
            with grp('sitzvorn' if i < 2 else 'sitzhinten'):
                sitzreihe(x, -1, i * 3)
        for i, x in enumerate((-2.9, -2.1, -1.3, 1.6, 2.4, 3.2)):
            sitzreihe(x, 1, 100 + i * 3)
        for i in range(5):
            sitz(4.7, -.9 + i * .45, 200 + i)
        _k(4.4, 5.4, -1.17, 1.17, BODEN_Z, BODEN_Z + .3, mat('#4a5568', .7), .02)
    with grp('heck'):
        _k(5.36, 5.5, -1.24, 1.24, .3, 1.35, mat('#dfe3dc', .7), 0); _k(5.36, 5.5, -1.24, 1.24, 2.3, 2.66, mat('#e9e4d4', .7), 0)
        for s in (-1, 1):
            _k(5.36, 5.5, s * 1.0, s * 1.24, 1.35, 2.3, mat('#e9e4d4', .7), 0)
        _k(5.42, 5.43, -1.0, 1.0, 1.35, 2.3, _scheibe())
    with grp('links'):                                               # Aushaenge ueber den Fenstern
        for x, c, c2 in ((-2.9, '#d9624a', '#fff1d6'), (-1.2, '#3f7fb8', '#f2b63c'), (.6, '#5f9f7a', '#fff1d6'), (2.4, '#7a5f9f', '#f2b63c')):
            _k(x - .42, x + .42, -1.182, -1.172, 2.39, 2.58, mat(c, .6), .004); _k(x - .34, x + .1, -1.1722, -1.1705, 2.5, 2.54, mat(c2, .6)); _k(x - .34, x - .05, -1.1722, -1.1705, 2.43, 2.46, mat(c2, .6)); ball(x + .28, -1.172, 2.485, .055, mat(c2, .6), scale=(1, .1, 1), sub=3)
    with grp('rechts'):
        for x, c, c2 in ((-3.15, '#f2b63c', '#2f6f86'), (-1.5, '#d9624a', '#fff1d6'), (1.35, '#3f7fb8', '#fff1d6'), (2.7, '#5f9f7a', '#f2b63c')):
            _k(x - .42, x + .42, 1.172, 1.182, 2.39, 2.58, mat(c, .6), .004); _k(x - .1, x + .34, 1.1705, 1.1722, 2.5, 2.54, mat(c2, .6)); _k(x + .05, x + .34, 1.1705, 1.1722, 2.43, 2.46, mat(c2, .6)); ball(x - .28, 1.172, 2.485, .055, mat(c2, .6), scale=(1, .1, 1), sub=3)
        _k(-3.55, -3.3, 1.13, 1.178, .62, .98, mat('#d8362f', .5), .02)       # Feuerloescherkasten
        text('SOS', -3.425, 1.126, .82, .1, '#fff6e4', rot=(90, 0, 0), extrude=.0005)


def buslicht(stark=1.0):
    for x in (-4.2, -2.0, .6, 3.0):
        area(x, 0, DECKE_Z - .04, 1.1, 9 * stark, '#ffe6bd', rot=(0, 0, 0))


def bus(x=0, y=0, rot=0, z=0, tuer=1, innen=True, aussen=True):
    def alles():
        huelle(tuer, innen, aussen); front(innen, aussen)
        if innen:
            kabine(); innenleben()
        if aussen:
            with grp('heck'):
                if not innen:
                    _k(5.36, 5.5, -1.24, 1.24, .3, 2.66, mat(GELB, .4), .04)
                for s in (-1, 1):
                    _k(5.49, 5.53, s * 1.02, s * 1.18, .7, .95, mat('#d8362f', .35, emit=.8), .012)
    return bau(alles, x, y, z, rot)
