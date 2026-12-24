"""Raststaette mit gelber Riesentasse (Folge 6). Nullpunkt = Tuerschwelle, wenn das Haus da steht.
Fahrbahn y .8..6 (nah y 2.1, fern y 4.7), Fahrtrichtung +x, Bordstein y -.35..0 (oben z .12), davor Gehweg und Wiese. Tasse Mitte (15, 26), z 7..18, auf dem Dach des Rasthofs;
Uhr in der Tasse Mitte (15, 21.9, 11.5), Radius 1.5, Ziffernblatt ohne Zeiger, rechts daneben das dunkle Kassenfenster. Schranke bei x 5.6: Kasten und Arm sind Requisiten, gebaut sind Sockel, Auflage und das Schild AB 5:30.
Hintereinfahrt bei (-18, -4) mit kleinem Schild und dunklem Pfoertnerhaus (Arm als Requisit, Anker schranke2).
Laster: 73 gleiche. Schlange in Kehren auf dem Platz, vorderster Platz = Stossstange x -3.72 (Papas Laster, Netz 'papalaster'). In s und d ist dieser Platz leer, damit fahrende Laster (Requisiten) hineinpassen;
nur d_weit und d_papa stellen ihn hin.
Ansichten: p Morgen, Parkbuchten, Haus auf Platz 73; s heller Morgen an der Schranke, ohne Haus; d Daemmerung, 73 Laster, ohne Haus; h Sonnenaufgang, Haus genau zwischen Papas Stossstange und Schranke."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e6_haus_bau as H
from e6_haus_bau import mesh, tint, neu
from e6_g2hilfe import ansichten, eins, kopien

GELB = '#ffc91f'
PX = -3.72


def platz():
    """Grosser Asphaltplatz hinten, Autobahn, Huegel."""
    box(-30, 37, -.105, 190, 74.4, .1, mat('#8089a2', .92, noise=.12, color2='#757e98', noise_scale=.5, bump=.06), 0)
    terrain(420, 420, mat('#82c25c', .95, noise=.25, noise_scale=.5), z=-.13, res=4)
    for ang, w, h, c in ((20, 60, 17, '#86c069'), (55, 56, 20, '#92c871'), (88, 60, 22, '#7ab765'), (118, 58, 19, '#92c871'), (155, 60, 20, '#86c069'), (200, 60, 17, '#92c871'), (-20, 60, 16, '#7ab765'), (-60, 60, 17, '#92c871'), (-95, 60, 19, '#86c069'), (-130, 60, 17, '#7ab765')):
        H.hill(ang, 165, w, h, c, lump=.2)
    for x, y, h in ((-70, 82, 7), (-52, 84, 8), (-36, 82, 7), (-18, 84, 8), (0, 83, 7), (36, 46, 7), (40, 34, 6.4), (44, 24, 7), (52, 60, 8), (-8, 85, 7), (34, 60, 7.4)):
        tree(x, y, h, random.choice(('#5aa83e', '#6fb84c', '#4f9e4a')), s=1.3)


def strasse():
    """Fahrbahn, Bordstein, Gehweg, Wiese vorn mit Picknickplatz, Autobahn dahinter."""
    asph = mat('#6b728c', .9, noise=.12, color2='#60677f', noise_scale=1.2, bump=.1)
    we = mat('#f3f0e2', .85, noise=.1, noise_scale=10)
    box(-20, 3.4, -.09, 170, 5.2, .1, asph, 0)
    box(-20, 5.92, .0101, 170, .12, .003, we, 0); box(-20, .92, .0101, 170, .1, .003, we, 0)
    for i in range(40):
        box(-100 + i * 4, 3.4, .0101, 1.8, .12, .003, we, 0)
    def pfeil():
        box(0, -.5, 0, .16, 1.6, .003, we, 0); prism([(-.36, 0), (.36, 0), (0, .8)], .003, we, (0, .3, .0015), (90, 0, 0))
    for x, y in ((8.8, 2.1), (8.8, 4.7), (-24, 2.1)):
        H.gruppe(pfeil, x, y, .0101, -90)
    st = mat('#cfcac2', .9, noise=.1, noise_scale=5)
    for i in range(130):
        box(-70 + i * 1.0, -.175, -.08, .985, .35, .2, mat(tint('#cfcac2', random.choice((.95, 1, 1.04))), .9), .03)
    geh = mat('#9298ad', .92, noise=.12, color2='#878da3', noise_scale=1.1, bump=.12)       # Gehweg aus hellem Asphalt
    box(-5, -3.35, -.1, 150, 6.0, .1, geh, 0)
    gb = mat('#ffcf4a', .85, noise=.12, noise_scale=9)
    for i in range(56):
        if not -19 < -40 + i * 1.5 < -13:
            box(-40 + i * 1.5, -.62, .0004, .95, .12, .003, gb, 0)
    pl = [mat(c, .9, noise=.06) for c in ('#dcc9ab', '#d3bd9c', '#e2d2b6')]
    for i in range(62):
        for j in range(2):
            box(-31 + i * 1.0 + j * .5, -5.42 - j * .8, -.05, .985, .785, .065, random.choice(pl), .012)
    box(-5, -14.2, -.1, 170, 15.6, .1, mat('#86c853', .95, noise=.25, noise_scale=1.0), 0)
    grass(-14, -16, 16, -6.6, 3200, '#8fcf5a', .13)
    for x0, x1 in ((-11, -7.6), (8.2, 12.4), (15.4, 18.4)):
        flowers(x0, -7.6, x1, -6.8, 44, h=.34)
    hedge(-75, -22, 60, -22, 1.5, 1.1, '#5f9f45')
    for x, y, h in ((-13, -20, 5.4), (-6.5, -20.6, 4.8), (4.6, -20.4, 5.4), (11.8, -20, 5.0), (18, -20.6, 5.6), (-26, -20, 5.4), (27, -20, 5), (-1, -26, 6.5)):
        tree(x, y, h, random.choice(('#5aa83e', '#6fb84c', '#7dbf4f')))

    def tisch():
        w = mat('#c98b52', .8, wood=True)
        box(0, 0, .7, 1.8, .75, .06, w, .015)
        for s in (-1, 1):
            box(0, s * .72, .42, 1.8, .28, .05, w, .015)
            tube([(s * .65, -.7, 0), (s * .65, -.2, .7)], .04, w); tube([(s * .65, .7, 0), (s * .65, .2, .7)], .04, w)
    H.gruppe(tisch, 11.6, -10.5, 0, 12); H.gruppe(tisch, -10.6, -13.5, 0, -8); H.gruppe(tisch, 16, -13, 0, 30)
    H.gruppe(lambda: bench(0, 0), 10.2, -4.6, 0, 0)
    for x in (8.9, -8.4):
        cyl(x, -4.2, 0, .24, .8, mat('#3f9f98', .6), bevel=.03); cyl(x, -4.2, .8, .27, .08, mat('#fff0d8', .6), bevel=.02)
    # Autobahn vorn: Fahrbahn, Leitplanke
    box(0, -36, -.1, 260, 12, .11, asph, 0); box(0, -29.6, .5, 260, .08, .3, mat('#cfd6e0', .4, .4), .02)
    for i in range(40):
        box(-80 + i * 4, -29.55, 0, .1, .1, .6, mat('#aab2c0', .5, .3), .01)


def schranke_ort():
    """Sockel, Auflage gegenueber, grosses Schild AB 5:30."""
    be = mat('#c9c6c0', .9, noise=.1)
    box(5.6, -.34, 0, .8, .62, .13, be, .02)
    box(5.6, 6.25, 0, .5, .4, .12, be, .02); box(5.6, 6.25, .12, .12, .12, .82, mat('#e8ecf2', .5), .02)
    for s in (-1, 1):
        box(5.6 + s * .07, 6.25, .92, .05, .1, .16, mat('#e2453a', .5), .01)
    box(5.6, 3.4, .0105, .35, 5.0, .003, mat('#f3f0e2', .85), 0)

    def schild():
        for s in (-1, 1):
            cyl(s * .5, .03, 0, .04, 2.42, mat('#b9c0cf', .4, .4))
        box(0, 0, 1.38, 1.5, .06, 1.0, mat('#fffaf0', .5), .04); box(0, -.034, 1.43, 1.4, .006, .9, mat('#2f6fd6', .5), .03); box(0, -.038, 1.47, 1.32, .006, .82, mat('#fffaf0', .5), .02)
        text('AB', 0, -.05, 2.13, .34, mat('#d8342c', .5), extrude=.008); text('5:30', 0, -.05, 1.71, .44, mat('#2a2f6a', .5), extrude=.008)
    H.gruppe(schild, 7.35, -.75, 0, -30)


def tasse(licht):
    """Rasthof mit Riesentasse auf dem Dach."""
    wa, tr, gl = mat('#fff0d8', .8, noise=.04), mat('#d9482f', .5), mat('#ffd98a' if licht else '#9fd3ee', .2, emit=1.4 if licht else .15)
    box(15, 28, 0, 27, 12, 5.2, wa, .06); box(15, 27.7, 5.2, 27.8, 12.8, .55, tr, .06); box(15, 28, 5.75, 26.6, 11.6, .25, mat('#cfd6e0', .8), 0)
    box(15, 21.96, 0, 27.05, .1, .7, mat('#3f9f98', .7), .02)
    for i in range(9):
        x = 3.4 + i * 2.9
        if i == 4:
            box(x, 21.94, .02, 2.3, .1, 2.7, mat('#d9482f', .5), .02); box(x, 21.9, .2, 1.95, .1, 2.35, gl, .02); box(x, 21.84, .1, .07, .06, 2.5, mat('#fff0d8', .5), .01)
        else:
            box(x, 21.94, 1.0, 2.4, .1, 2.1, mat('#fffaf0', .5), .02); box(x, 21.9, 1.1, 2.2, .1, 1.9, gl, .02); box(x, 21.84, 1.1, .07, .06, 1.9, mat('#fffaf0', .5), .01)
    for i in range(26):                                                            # Markise
        prism([(0, 0), (0, .12), (1.5, -.42), (1.5, -.54)], .99, mat(GELB if i % 2 else '#fffaf0', .85), (2.5 + i * 1.0, 21.9, 3.75), (0, 0, -90), .01)
    for x, t, b in ((6.0, 'RASTHOF', 6.4), (24.0, 'ZUR TASSE', 7.6)):               # Schilder auf der Dachkante
        box(x, 21.75, 5.85, b, .25, 1.7, mat('#fffaf0', .6, emit=.12 if licht else 0), .06); text(t, x, 21.58, 6.18, 1.35, mat('#d8342c', .6), extrude=.05)
    # Tasse
    g, w = mat(GELB, .32, emit=.10 if licht else .02), mat('#fffaf0', .35)
    prof = [(r_ * .9, z_) for r_, z_ in [(0, 7.0), (2.5, 7.0), (2.75, 7.1), (2.95, 7.45), (3.35, 8.5), (3.72, 9.8), (4.02, 11.2), (4.24, 12.8), (4.42, 14.6), (4.55, 16.4), (4.62, 17.8), (4.6, 18.0), (4.45, 18.05), (4.32, 17.9), (4.25, 16.8), (0, 16.8)]]
    n = 96
    V = [(15 + r * math.cos(i / n * 6.28319), 26 + r * math.sin(i / n * 6.28319), z) for r, z in prof for i in range(n)]
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    o = mesh(V, F, g, 'tasse')
    for p in o.data.polygons:
        p.use_smooth = True
    cyl(15, 26, 16.9, 3.8, .06, mat('#7a4526', .3), seg=80)                       # Kaffee
    cyl(15, 26, 6.0, 4.5, .35, w, r2=5.3, seg=96, bevel=.08); cyl(15, 26, 6.35, 3.0, .7, w, r2=2.35, seg=64)
    tube([(15 + 3.65 + 2.35 * math.sin(a), 26, 13.0 - 2.9 * math.cos(a)) for a in [math.pi * k / 14 for k in range(15)]][0:15], .48, g)
    for z in (17.0,):
        kr = [(15 + 4.16 * math.cos(i / 60 * 6.283), 26 + 4.16 * math.sin(i / 60 * 6.283), z) for i in range(60)]
        tube(kr, .11, w, True)
    # Uhr: Kasten ragt aus der Tasse, Ziffernblatt genau y 21.9
    cyl(15, 22.35, 11.5 - .43, 1.78, .86, mat('#d9482f', .4), rot=(90, 0, 0), bevel=.05, seg=72).location.z = 11.5
    cyl(15, 21.95, 0, 1.52, .1, mat('#fffdf4', .5, emit=.9 if licht else .12), rot=(90, 0, 0), seg=72).location.z = 11.5
    dk = mat('#2a2f6a', .5)
    for i in range(60):
        a = i * math.pi / 30
        o = box(15 + 1.36 * math.sin(a), 21.895, 0, .09 if i % 5 == 0 else .03, .02, .2 if i % 5 == 0 else .09, dk, 0); o.location.z = 11.5 + 1.36 * math.cos(a); o.rotation_euler = (0, a, 0)
    for i, t in ((3, '3'), (6, '6'), (9, '9'), (12, '12')):
        a = i * math.pi / 6
        text(t, 15 + 1.02 * math.sin(a), 21.89, 11.5 + 1.02 * math.cos(a) - .16, .44, dk, extrude=.01)

    def kasse():                                                                   # dunkles Kassenfenster in der Tassenwand
        box(0, 0, -.1, 1.7, .7, 1.5, w, .05); box(0, -.36, .15, 1.35, .04, 1.0, mat('#1c2148', .3), .02)
        for i in range(6):
            box(-.75 + i * .3, -.6, 1.32, .29, .55, .06, mat('#d9482f' if i % 2 else '#fffaf0', .8), .01)
        box(0, -.5, -.02, 1.75, .4, .07, w, .02); text('KASSE', 0, -.4, 1.44, .3, mat('#2a2f6a', .5), extrude=.02)
    a = math.radians(-44)
    H.gruppe(kasse, 15 + 3.4 * math.cos(a), 26 + 3.4 * math.sin(a), 10.4, 42)
    for k, (dx, h) in enumerate(((-1.3, 2.4), (.2, 3.2), (1.6, 2.3))):               # Dampf aus Blech, gehoert zum Schild
        tube([(15 + dx + .32 * math.sin(u * 6.0 + k), 25.6, 18.1 + h * u) for u in [j / 16 for j in range(17)]], .17, mat('#ffffff', .5, emit=.35 if licht else .12))


def hinten(licht):
    """Hintereinfahrt fuer Lieferanten: schmale Zufahrt in y-Richtung, Mitte x -15.9."""
    box(-15.9, -13, -.02, 3.6, 26, .04, mat('#6b728c', .9, noise=.12, noise_scale=1.2), 0)
    box(-15.9, -3.55, .0205, 3.2, .22, .003, mat('#f3f0e2', .85), 0)
    box(-17.95, -3.55, 0, .55, .5, .12, mat('#c9c6c0', .9), .02); box(-13.75, -3.55, 0, .4, .4, .12, mat('#c9c6c0', .9), .02); box(-13.75, -3.55, .12, .1, .1, .85, mat('#e8ecf2', .5), .02)

    def schild():
        cyl(0, .03, 0, .035, 2.42, mat('#b9c0cf', .4, .4)); box(0, 0, 1.86, .92, .04, .48, mat('#fffaf0', .5), .025); box(0, -.022, 1.885, .87, .006, .43, mat('#d8342c', .5), .02); box(0, -.026, 1.905, .82, .006, .39, mat('#fffaf0', .5), .015)
        text('NUR FÜR', 0, -.034, 2.175, .12, mat('#2a2f6a', .5), extrude=.004); text('LIEFERANTEN', 0, -.034, 2.005, .115, mat('#2a2f6a', .5), extrude=.004)
    H.gruppe(schild, -18, -4, 0, 32)

    def haeuschen():
        box(0, 0, 0, 2.0, 1.8, 2.45, mat('#8fcdb4', .8, noise=.04), .03); box(0, 0, 2.45, 2.5, 2.3, .16, mat('#d9482f', .5), .04); box(0, -.91, 0, 2.02, .03, .7, mat('#3f9f98', .7), .01)
        box(.05, -.915, 1.0, 1.4, .05, 1.05, mat('#fffaf0', .5), .02); box(.05, -.935, 1.07, 1.26, .05, .91, mat('#1c2148', .25), .01); box(.05, -.97, 1.07, .05, .04, .91, mat('#fffaf0', .5), .01); box(.05, -1.02, .95, 1.6, .3, .06, mat('#fffaf0', .5), .015)
        text('PFORTE', .05, -.96, 2.14, .2, mat('#fffaf0', .5), extrude=.01)
    H.gruppe(haeuschen, -20.4, -2.6, 0, 24)
    for a, b in ((-60, -22.2), (-13.1, -9.6)):
        hedge(a, -1.6, b, -1.6, 1.25, .7, '#5f9f45')
    hedge(-23.4, -13, -23.4, -5.4, 1.1, .7, '#5f9f45')
    flowers(-22, -5.6, -19, -4.8, 40, h=.32); tree(-24.6, -7.2, 4.6, '#6fb84c'); tree(-27.5, -4.6, 5.2, '#5aa83e')
    H.laterne(-22.6, -4.4, licht, 3.4, watt=120)


def schlange(n):
    """Plaetze der Laster in Kehren, von vorn nach hinten: (x, y, z, rot); Stossstange an (x, y)."""
    P = []
    y, r = 2.1, 0
    L = 9.75
    while len(P) < n:
        if r % 2 == 0:                                                             # faehrt nach +x
            for i in range(8 if r else 7):
                P.append(((PX if r == 0 else -8.5) - i * L, y, 0, 90))
            P.append((-79.5, y + 3.2, 0, 35))
        else:                                                                      # faehrt nach -x
            for i in range(7):
                P.append((-74 + i * L, y, 0, -90))
            P.append((-3.4, y + 3.4, 0, -35))
        y += 9.6; r += 1
    return P[:n]


def vorlage(licht, innen=False):
    return eins(neu(lambda: H.laster(0, 0, 0, licht=licht, innen=innen)), 'laster')


def papas(licht):
    L = neu(lambda: H.laster(PX, 2.1, 90, licht=licht, innen=True))
    return L


def zeig(L, an):
    for o in L:
        o.hide_render = not an
        o.hide_viewport = not an


def laternen(an):
    for x, y in ((-9.2, -3.9), (9.8, -3.2), (-34, -2.2), (24, -2.2)):
        H.laterne(x, y, an, 5.0, watt=190)
    for x, y in ((2.5, 15), (2.5, 34), (-40, 8), (-20, 45.5), (31, 14)):
        H.laterne(x, y, an, 7.0, watt=420)


def buchten():
    """Ansicht p: Parkbuchten, Haus auf Platz 73, ringsum 72 Laster."""
    we = mat('#f3f0e2', .85, noise=.12, noise_scale=10)
    P = []
    xl = [-6.4 - i * 4.1 for i in range(13)]
    xr = [7.9 + i * 4.1 for i in range(5)]
    for x in xl + xr:
        P.append((x, .9, 0, 0))
    for x in [-4.35 - i * 4.1 for i in range(13)] + [5.85 + i * 4.1 for i in range(6)]:
        box(x, 4.4, .001, .16, 11.5, .004, we, 0)
    for j, y in enumerate((15.5, 28.5, 41.5, 54.5)):
        for i in range(14):
            if len(P) < 72:
                P.append((-2.3 - i * 4.1, y, 0, 0))
        for i in range(15):
            box(-.25 - i * 4.1, y + 3.6, .001, .14, 10.5, .004, we, 0)
    for i, x in enumerate(xl):
        text(str(72 - i), x, -1.15, .003, .95, we, rot=(0, 0, 0), extrude=.002)
    text('73', .75, -4.2, .003, 2.3, we, rot=(0, 0, 0), extrude=.002)
    for x in (-3.9, 5.4):
        box(x, -2.3, .001, .16, 5.0, .004, we, 0)
    box(.75, -4.75, .001, 9.46, .16, .004, we, 0)
    assert len(P) == 72
    return P


A = {'schranke': (5.6, -.3, 0), 'mann': (5.4, -.9, 0), 'matti': (-.1, -.9, 0), 'du': (.5, -1.1, 0), 'sitzm': (-.1, -.2, .12), 'sitzd': (.45, -.2, .12), 'papa': (-.9, -.9, 0), 'laster1': (4.9, 2.1, .01),
     'papalaster': (PX, 2.1, .01), 'spur': (0, 2.1, .01), 'spurfern': (0, 4.7, .01), 'tasse': (15, 26, 18), 'uhr': (15, 21.88, 11.5), 'hinten': (-18, -4, 2.1), 'ole': (-16.6, -5.2, 0), 'schranke2': (-17.95, -3.55, 0),
     'dreirad': (-15.6, -6.6, .02), 'kasse': (17.6, 23.3, 11.2), 'schild': (7.35, -.75, 1.9), 'mama': (3.9, -1.5, 0), 'stoss': (PX, 1.0, .6), 'platz73': (.75, -3.4, 0)}
for ANS in ansichten('psdh'):
    reset(17)
    LICHT = ANS == 'd'
    platz(); tasse(LICHT)
    if ANS == 'p':
        v0 = vorlage(False)
        kopien(v0, buchten()); bpy.data.objects.remove(v0)
        box(0, -28.1, -.105, 200, 56, .1, mat('#8089a2', .92, noise=.12, color2='#757e98', noise_scale=.5), 0)
        H.haus(kueche='offen', matti='zu')
        for x, y in ((-26, 13), (2.9, 14), (28.5, 12), (2.9, 40)):
            H.laterne(x, y, False, 7.0)
        PAPA = []
    else:
        strasse(); schranke_ort(); hinten(LICHT); laternen(LICHT)
        S = schlange(73 if ANS != 'h' else 52)
        v0 = vorlage(LICHT)
        kopien(v0, S[1:]); bpy.data.objects.remove(v0)
        PAPA = papas(LICHT)
        if LICHT:
            for x, y, z, r in S[1:4]:
                point(x + .5, y, 1.1, 14, '#ffe9a8', .12)
        if ANS == 'h':
            H.haus(kueche='offen', matti='zu')
        else:
            zeig(PAPA, False)
    H.wolken([(110, 215, 72, 6), (66, 215, 64, 5), (-72, 200, 44, 6), (-112, 200, 52, 6), (150, 205, 58, 6)], c='#ffffff' if ANS in 'ps' else '#ffd2c4' if ANS == 'h' else '#c9a6c8', e=.5 if ANS != 'd' else .3)
    if ANS in 'ps':
        light_day(sun=(56, 0, -40), power=3.6, sky='#64baf6', sky2='#e4f1ff', ambient=.74, warm='#ffeccc', soft=1.4)
        bl._sun((60, 0, 150), .6, '#fff0dc', 6)
        EX = -.12
    elif ANS == 'h':
        light_day(sun=(66, 0, -48), power=3.5, sky='#7fb4ea', sky2='#ffd6a4', ambient=.72, warm='#ffc890', soft=1.6)
        bl._sun((58, 0, 140), .7, '#ffd9b8', 6)
        EX = -.06
    else:
        light_day()
        nacht(mond=1.9, himmel=('#6c73ba', '#f0b9a6'), amb=.92, rot=(54, 0, -36))
        for x in (10.6, 15, 19.4):                                                 # Tasse angestrahlt
            area(x, 19.6, 6.2, 1.6, 260, '#ffe0a0', (142, 0, 0))
        area(15, 19.5, 3.4, 8, 160, '#ffdf9a', (40, 0, 0))
        EX = .1
    camera(*H.KAM['tot'][0])
    render('e6_rast', ANS, {**H.ANKER, **A}, exposure=EX)
