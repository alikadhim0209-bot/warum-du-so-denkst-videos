"""Folge 11: Schule. Ansichten:
k = Klassenzimmer (Kap. 01 Ende), Umbau von klasse.py a wie in e9_klasse: rechts neben der Tafel das Loch der Klassentuer, Mitte Schwelle (2.95, 3.55, 0), man schaut nach +y drauf; dahinter der Schulflur. Dienstag, Morgensonne.
f = Schulflur bei Regen (Do, Kap. 09 Anfang, 10), s = derselbe Flur mit Sonne (Fr, Kap. 11, auch Mi). Flur laengs y: x -1.8..1.8, y -3..12, H 3.0. 28 Kinder in Zweierreihen passen bei x -.35 und .35, y 10.6 bis -.4 (Abstand .85).
Loecher f/s: turnhalle Stirnwand (0, 12.05) Blick nach +y; besen (1.85, 2.4) rechts, Blick nach +x; klasse (1.85, 6.4) rechts, Blick nach +x (Schultuer fuer Kap. 11). Eine feste Klassentuer rechts y 9.6.
Fahrten: sets/fahrten/e11_schule.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *

SX, SY0, SY1, SH = 1.8, -3.0, 12.0, 3.0
Y_BS, Y_KL, Y_K2 = 2.4, 6.4, 9.6
WAND, SOCK = '#f6d595', '#63b09c'
FN = 'Baloo2-ExtraBold.ttf'
spinde = leihen(globals(), 'e8_treppe', ['spinde', 'tint_'])['spinde']
_u = leihen(globals(), 'e9_umkleide', ['trikot', 'beutel', 'handtuch'])
trikot, beutel, handtuch = _u['trikot'], _u['beutel'], _u['handtuch']


def sockelwand(achse, a, b, fest, nach, L=(), H=SH, h=1.12):
    """Schulwand: gruener Sockel, weisse Leisten."""
    W_ = an_wand(achse, fest, nach)
    for p, q in stuecke(a, b, L):
        W_(p, q, 0, .014, 0, h, mat(SOCK, .55, noise=.05), 0); W_(p, q, 0, .04, h, h + .06, mat('#fff6e6', .6), .01); W_(p, q, 0, .035, 0, .11, mat('#fff6e6', .6), .008)
    W_(a, b, 0, .04, H - .09, H, mat('#fff6e6', .6), .01)


def kinderbild(k, w=.3, h=.24):
    """Gemaltes Kinderbild auf buntem Karton, Rueckseite y 0."""
    r = random.Random(k)
    box(0, -.003, 0, w + .05, .004, h + .05, mat(('#d9624a', '#3f7fb8', '#f2b63c', '#5f9f7a', '#8a6f9a')[k % 5], .9), 0, r.uniform(-3, 3)); box(0, -.007, .025, w, .004, h, mat('#fffaf0', .9), 0)
    q = k % 6
    y = -.011
    if q == 0:                                                         # Haus und Sonne
        box(-.03, y, .05, .1, .003, .08, '#f0913c', 0); prism([(-.07, 0), (.07, 0), (0, .06)], .003, '#d8432f', (-.03, y, .13)); ball(.1, y, .22, .024, '#ffc21f', (1, .1, 1), sub=2)
    elif q == 1:                                                       # Blumen
        for i in range(3):
            box(-.08 + i * .08, y, .05, .008, .002, .1, '#4d9a3a', 0); ball(-.08 + i * .08, y, .16 + .02 * (i % 2), .026, ('#e8553c', '#3f7fd1', '#f2b63c')[i], (1, .1, 1), sub=2)
    elif q == 2:                                                       # Meer mit Boot
        box(0, y, .03, w * .95, .002, .09, '#5fb0d8', 0); prism([(-.05, 0), (.05, 0), (.07, .03), (-.07, .03)], .003, '#8a5a33', (0, y - .002, .1)); prism([(0, 0), (.06, 0), (0, .09)], .003, '#d9624a', (0, y - .002, .13))
    elif q == 3:                                                       # Regenbogen
        for i, c in enumerate(('#d9624a', '#f2b63c', '#5f9f7a', '#3f7fd1')):
            tube([(math.cos(t) * (.12 - i * .018), y, .07 + math.sin(t) * (.13 - i * .018)) for t in [j / 12 * 3.1416 for j in range(13)]], .007, c)
    elif q == 4:                                                       # Kater
        ball(0, y, .12, .055, '#e8913c', (1.1, .06, .9), sub=3); ball(.05, y - .002, .18, .035, '#e8913c', (1, .08, 1), sub=2)
        for s in (-1, 1):
            prism([(-.012, 0), (.012, 0), (0, .025)], .002, '#e8913c', (.05 + s * .02, y - .003, .205))
    else:                                                              # Baum
        box(0, y, .04, .025, .002, .1, '#8a5a33', 0); ball(0, y, .17, .06, '#5db04a', (1.1, .05, 1), sub=3)


def bank(l=1.6):
    h = mat(BUCHE, .5, wood=True)
    for q in range(3):
        box(0, -.1 - q * .11, .42, l, .095, .035, h, .008)
    for s in (-1, 1):
        for y in (-.07, -.35):
            box(s * (l / 2 - .12), y, 0, .045, .045, .42, mat('#4a7fa8', .5, .2), .006)
        box(s * (l / 2 - .12), -.21, .38, .045, .33, .04, mat('#4a7fa8', .5, .2), .006)


def schultuer(c, c2, seed):
    """Fest eingebaute Klassentuer mit Oberlicht-Fenster und Kinderbildern."""
    tuer('fenster', c, c2, rahmen='#fff6e6', griff='#c4ccd6')
    for i in range(2):
        bau(lambda: kinderbild(seed + i, .2, .16), -.14 + i * .28, -.0, .55 + .06 * i)


def nische_besen(v):
    kasten(1.8, 1.6, 2.6, '#d9c39a', '#9aa39a')
    for z in (.7, 1.15, 1.6, 2.02):
        box(0, 1.52, z, 1.76, .34, .03, mat('#8f9aa0', .5, .4), .004)
    r = random.Random(7)
    for z in (.73, 1.18, 1.63):
        for i in range(8):
            c = r.choice(('#d9624a', '#5f8fb0', '#f2b63c', '#7fa87a', '#f3e6cc', '#8a6f9a'))
            if r.random() < .5:
                cyl(-.76 + i * .215, 1.5, z, .07, r.uniform(.18, .32), mat(c, .4), bevel=.012)
            else:
                box(-.76 + i * .215, 1.5, z, .18, .24, r.uniform(.14, .3), mat(c, .8), .02)
    for x, y, c, a in ((-.68, .95, '#d9624a', 8), (-.5, 1.15, '#5f8fb0', -6), (.66, .8, '#5f9f7a', -9)):
        bau(lambda: besen(c, 1.3), x, y, 0, a)
    for x, y, c in ((.5, 1.05, '#d9624a'), (.72, 1.2, '#f2b63c')):
        cyl(x, y, 0, .14, .27, mat(c, .45), r2=.17, bevel=.008); tube([(x - .165, y, .26), (x - .1, y - .05, .4), (x + .1, y - .05, .4), (x + .165, y, .26)], .006, '#c9ccd6')
    tube([(.5, 1.05, .1), (.62, 1.4, 1.45)], .013, mat(EICHE, .6, wood=True))
    for i in range(12):                                                # Wischmopp
        a = i * .52; tube([(.5, 1.05, .32), (.5 + math.cos(a) * .08, 1.05 + math.sin(a) * .08, .3), (.5 + math.cos(a) * .15, 1.05 + math.sin(a) * .15, .16)], .011, '#efe6d4')
    s = ball(0, .8, 2.45, .07, mat('#fff1cc', .4, emit=2.5), sub=3); s.visible_shadow = False; tube([(0, .8, 2.5), (0, .8, 2.6)], .006, '#4a4a55'); tube([(.12, .8, 2.5), (.12, .8, 1.7)], .004, '#efe6d4')
    point(0, .8, 2.3, 9, '#ffd9a0', .08)


def nische_halle(v):
    """Turnhalle hinter der Stirnwandtuer: Schwingboden mit Linien, Sprossenwand, Kasten, Matten."""
    b = mat('#e0a860', .32, wood=True)
    box(0, 4.2, -.05, 8, 8.2, .05, b, 0)
    for x, c in ((-.9, '#d9624a'), (1.3, '#3f7fb8')):
        box(x, 4.2, .0006, .06, 8, .001, c, 0)
    box(0, 8.3, 0, 8, .1, 5, mat('#f3e2bd', .85), 0)
    for s in (-1, 1):
        box(s * 4, 4.2, 0, .1, 8.2, 5, mat('#f3e2bd', .85), 0)
        box(s * 2.25, .13, 0, 3.5, .05, 5, mat('#f3e2bd', .85), 0)
    licht_durch([box(0, 4.2, 5, 8, 8.2, .1, mat('#fff3dc', .9), 0)])
    h = mat(BUCHE, .5, wood=True)
    for k in range(3):
        for s in (0, 1):
            box(-1.5 + k * 1.0 + s * .92, 8.15, 0, .05, .14, 2.7, h, .008)
        for i in range(12):
            cyl(-1.5 + k * 1.0 + .46, 8.1, .2 + i * .21, .017, .9, h, rot=(0, 90, 0)).location.z = .2 + i * .21
    for i in range(4):
        box(1.0, 6.4, i * .2, .6 - i * .03, 1.4, .19, mat(BUCHE, .5, wood=True), .01)
    box(1.0, 6.4, .8, .52, 1.42, .16, mat('#8a5a33', .8), .05); box(-1.2, 6.9, 0, 1.2, 2.0, .3, mat('#3f7fb8', .8), .04)
    ball(-.6, 5.0, .12, .12, mat('#e8743a', .7), sub=3)
    point(0, 4, 4.4, 160, '#fff2dc', .5)


def nische_klasse(v):
    kasten(3.0, 2.6, 2.8, '#f3c877', '#c48a50', sockelf='#5fae9a')
    box(0, 2.62, .95, 2.2, .06, 1.2, mat('#b8763a', .6, wood=True), .02); box(0, 2.58, 1.02, 2.08, .02, 1.06, mat('#2c7a58', .9, noise=.16, noise_scale=1.6), .004)
    for x in (-.75, .7):
        box(x, 1.7, .68, 1.0, .5, .035, mat('#d2904c', .5, wood=True), .01)
        for a in (-.44, .44):
            for b in (-.2, .2):
                box(x + a, 1.7 + b, 0, .035, .035, .68, mat('#4a7fa8', .5, .2), .004)
    point(0, 1.3, 2.4, 22, '#fff2dc', .3)


def schulflur(v):
    regen = v == 'f'
    wm = mat(WAND, .9, noise=.05, noise_scale=1.5)
    # Boden: Linoleum mit Streifen am Rand, leichte Spiegelung
    box(0, (SY0 + SY1) / 2, -.1, 3.6, SY1 - SY0, .1, mat('#b7c4ba', .24, noise=.10, noise_scale=1.4), 0)
    for s in (-1, 1):
        box(s * 1.45, (SY0 + SY1) / 2, .0004, .24, SY1 - SY0, .0012, mat('#5f8f96', .28, noise=.08), 0)
    for y in [SY0 + 1.5 * i for i in range(1, 10)]:
        box(0, y, .0003, 2.66, .008, .001, mat('#94a59b', .5), 0)
    licht_egal([box(0, (SY0 + SY1) / 2, SH, 3.9, SY1 - SY0 + .4, .1, mat('#fff3dc', .9), 0)])
    for y in (-1.6, 1.4, 4.4, 7.4, 10.4):                              # runde Deckenleuchten
        s = cyl(0, y, SH - .1, .3, .08, mat('#fff8e8', .5, emit=1.6), bevel=.03); s.visible_shadow = False; cyl(0, y, SH - .03, .33, .03, mat('#c4ccd6', .4, .5))
        flaechenlicht(0, y, SH - .14, .8, .8, 26 if regen else 14, '#fff0d8', (0, y, 0))
    # ---------- links: Fenster, Baenke, Heizkoerper, Haken mit Beuteln ----------
    with grp('l'):
        F_ = [(-1.7, 0.1), (3.3, 5.1), (8.2, 10.0)]
        wand(SY0, SY1, -SX, SH, wm, [(a, b, 1.2, 2.6) for a, b in F_], t=-.2, achse='y'); sockelwand('y', SY0, SY1, -SX, 1)
        aussicht(-9, 18, 3.4, -1.2, 7.5, 'r' if regen else 't', 'y', -1) if False else None
        L = aussicht(-16, 8, 3.6, -1.0, 6.5, 'r' if regen else 't')
        T = Matrix.Rotation(math.radians(90), 4, 'Z')
        for o in L:
            o.matrix_basis = T @ o.matrix_basis
        for a, b in F_:
            c = (a + b) / 2
            bau(lambda: fenster(-(b - a) / 2, (b - a) / 2, 1.2, 2.6, 0, '#fff6e6'), -SX, c, 0, 90)
            bau(lambda: (hk(), bau(lambda: bank(1.5), 0, -.16)), -SX, c, 0, 90)
            for i, (x, k) in enumerate(((-.6, 3), (.55, 8))):
                bau(lambda: zimmerpflanze(.4, ('#d9624a', '#f2b63c')[i], '#5a9a70', k), -SX + .1, c + x, 1.2, 0, .7)
        for y0, y1, sd in ((.55, 2.85, 2), (5.6, 7.75, 5)):             # Hakenleisten mit Beuteln und Jacken
            c, n = (y0 + y1) / 2, 8
            xs = [-(y1 - y0) / 2 + .14 + i * ((y1 - y0) - .28) / (n - 1) for i in range(n)]
            bau(lambda: hakenleiste(y1 - y0, xs, False), -SX, c, -.08, 90)
            r = random.Random(sd)
            for i, x in enumerate(xs):
                k = r.random()
                col = r.choice((('#d9624a', '#ffe0a0'), ('#3f7fb8', '#fff3dc'), ('#f2b63c', '#d9624a'), ('#5f9f7a', '#fff3dc'), ('#8a6f9a', '#f2c46a'), ('#e58aa0', '#fff3dc')))
                if k < .5:
                    bau(lambda: beutel(*col), -SX + .15, c + x, 1.6, 90 + r.uniform(-14, 14), r.uniform(.8, .98))
                elif k < .8:
                    bau(lambda: mantel(col[0], col[1], r.uniform(.55, .7), .16, 0, '#fff3dc', seed=i), -SX + .13, c + x, 1.61, 90)
            bau(lambda: bank(y1 - y0), -SX, c, 0, 90)
            for i in range(5):
                bau(lambda: schuhpaar(r.choice(('#d9624a', '#3f7fb8', '#f2b63c', '#2f3550', '#5f9f7a')), 0, 0, 0, i), -SX + .22, c - .85 + i * .42 + r.uniform(-.05, .05), .0, 90 + r.uniform(-12, 12))
            for i in range(6):                                          # Bilder ueber den Haken
                bau(lambda: kinderbild(sd * 7 + i, .27, .2), -SX, c - .95 + i * .38, 2.0 + r.uniform(-.02, .04), 90)
    # ---------- rechts: Tueren, Spinde, Vitrine, Schwarzes Brett ----------
    with grp('r'):
        L = [(Y_BS, 1.0), (Y_KL, 1.0), (Y_K2, 1.0)]
        lochwand('y', SY0, SY1, SX, -1, SH, wm, L); sockelwand('y', SY0, SY1, SX, -1, L)
        loch('besen', SX + .05, Y_BS, -90, '#c9a86a', '#d9bc84', 'latten'); loch('klasse', SX + .05, Y_KL, -90, '#d9624a', '#e88468', 'fenster')
        bau(lambda: schultuer('#3f8fb0', '#62a8c4', 4), SX, Y_K2, 0, -90)
        bau(lambda: nische_besen(v), SX, Y_BS, 0, -90); bau(lambda: nische_klasse(v), SX, Y_KL, 0, -90)
        for y0, n, cc in ((1.55, 5, ('#e8a13c', '#3f9f98', '#d8604a', '#5f8fd0')), (5.6, 5, ('#5f8fd0', '#d8604a', '#3f9f98')), (8.8, 4, ('#3f9f98', '#e8a13c')), (11.75, 3, ('#d8604a', '#5f8fd0'))):
            bau(lambda: spinde(0, 0, 0, n, .42, 1.72, cc, je=1), SX - .45, y0, 0, -90)
            r = random.Random(n + int(y0))
            for i in range(n):                                          # oben drauf: Rucksack, Ball, Kartons
                k = r.random(); yy = y0 - (i + .5) * .42
                if k < .3:
                    ball(SX - .22, yy, 1.82 + .13, .13, mat(r.choice(('#e8743a', '#fff3dc', '#5f9f7a')), .6), sub=3)
                elif k < .65:
                    box(SX - .22, yy, 1.82, .34, .3, r.uniform(.16, .28), mat(r.choice(('#c9965c', '#8fb8c8', '#d9b06a')), .9), .015, r.uniform(-9, 9))
        bau(lambda: vitrine(), SX, -1.75, 0, -90)
        bau(lambda: (box(0, -.012, 1.95, 1.5, .024, .74, mat(HOLZ, .5, wood=True), .012), box(0, -.026, 1.99, 1.42, .01, .66, mat('#d8b07a', .95, noise=.2, noise_scale=40), 0), [bau(lambda: kinderbild(20 + i, .24, .18), -.52 + i % 4 * .345, -.03, 2.04 + i // 4 * .3) for i in range(8)]), SX, .5, 0, -90)
        uhrwand(SX - .02, Y_KL + 1.05 - 2.1, 2.55) if False else None
    # ---------- Stirnwand mit Turnhallentuer ----------
    with grp('h'):
        lochwand('x', -SX - .1, SX + .1, SY1, -1, SH, wm, [(0, 1.0)]); sockelwand('x', -SX, SX, SY1, -1, [(0, 1.0)])
        loch('turnhalle', 0, SY1 + .05, 0, '#3f7fb8', '#5f9ad0', 'streifen'); bau(lambda: nische_halle(v), 0, SY1)
        box(0, SY1 - .03, 2.22, 1.7, .06, .36, mat('#3f7fb8', .5), .03); text('TURNHALLE', 0, SY1 - .066, 2.3, .29, '#fff6e2', extrude=.006, font=FN)
        ball(-1.15, SY1 - .02, 1.75, .19, mat('#e8743a', .8), (1, .05, 1), sub=4)
        for t in (0, 90):
            box(-1.15, SY1 - .034, 1.745, .37 if t == 0 else .01, .002, .01 if t == 0 else .37, '#6a3a24', 0).location.z = 1.75
        bau(lambda: poster(0, .5, .7), 1.15, SY1, 1.4)
    # ---------- hinter der Kamera: Stirnwand vorn mit Glastuer nach draussen ----------
    with grp('v'):
        kiste(0, SY0 - .1, 0, 3.8, .2, SH, wm, 0); sockelwand('x', -SX, SX, SY0, 1)
        for s in (-.44, .44):
            bau(lambda: tuer('glas', '#5f8f96', '#7fa8ae', leucht=0, seite=1 if s > 0 else -1), s * 1.14, SY0 + .1, 0, 180)
        bau(lambda: fotokinder(.5, .4, 0), -1.25, SY0, 1.5, 180); bau(lambda: bild(0, 0, 0, .46, .4, 2), 1.3, SY0, 1.5, 180)
        box(0, SY0 + .03, 2.24, 1.3, .06, .3, mat('#5f9f7a', .5), .03); bau(lambda: text('AUSGANG', 0, 0, 0, .22, '#fff6e2', extrude=.006, font=FN), 0, SY0 + .066, 2.31, 180)
    for y, k in ((11.6, 5), (-2.6, 2)):
        bau(lambda: zimmerpflanze(1.1, '#d9795c', '#4f9a72', k, 1), -1.45, y)


def hk():
    m = mat('#fff6e6', .4)
    for i in range(13):
        box(-.6 + i * .1, -.07, .5, .078, .07, .5, m, .022)
    tube([(-.68, -.07, .56), (.68, -.07, .56)], .014, m); tube([(-.68, -.07, .95), (.68, -.07, .95)], .014, m)


def vitrine():
    """Glasvitrine mit Pokalen und Gebasteltem."""
    h = mat(EICHE, .5, wood=True)
    box(0, -.02, .0, 1.5, .03, 1.9, mat('#7a5238', .6, wood=True), 0)
    for s in (-1, 1):
        box(s * .75, -.19, 0, .05, .38, 1.9, h, .008)
    for z in (.02, .62, 1.05, 1.47, 1.88):
        box(0, -.19, z, 1.5, .38, .035, h, .006)
    box(0, -.37, .05, 1.44, .02, .56, h, .006)
    for i, (x, z, c) in enumerate(((-.5, .655, GOLD), (-.1, .655, '#c4ccd6'), (.35, .655, GOLD), (-.35, 1.085, '#c4ccd6'), (.45, 1.085, GOLD))):
        m = mat(c, .4, .8); cyl(x, -.2, z, .06, .05, '#5a3a28', bevel=.006); cyl(x, -.2, z + .05, .014, .07, m); cyl(x, -.2, z + .12, .03, .12 + .03 * (i % 2), m, r2=.075, bevel=.006)
        for s in (-1, 1):
            tube([(x + s * .055, -.2, z + .22), (x + s * .11, -.2, z + .2), (x + s * .045, -.2, z + .14)], .008, m)
    ball(.05, -.2, 1.14, .055, mat('#e8743a', .7), sub=3); bau(lambda: karton(.2, .16, .14, False, '#f2b63c', False), -.05, -.2, 1.505, 12)
    prism([(-.1, 0), (.1, 0), (.15, .06), (-.15, .06)], .08, mat('#5f8fb0', .7), (.4, -.2, 1.505)); prism([(0, 0), (.1, 0), (0, .18)], .008, '#fff6e2', (.4, -.2, 1.565))
    ball(-.45, -.2, 1.58, .08, mat('#8a6f9a', .8), lumpy=.1, sub=3)


def flurlicht_schule(v):
    if v == 'f':
        bl._world('#e6eaf0', '#e6eaf0', .62)
        for c in (-.8, 4.2, 9.1):
            flaechenlicht(-SX + .1, c, 1.95, 1.7, 1.3, 34, '#dbe6f0', (1.2, c, .5))
    else:
        bl._world('#fff1dc', '#fff1dc', .6)
        bl._sun((58, 0, -78), 7.0, '#ffe0a8', .8)
        dach(-SX - .3, SX + 3.2, SY0 - .3, SY1 + 8.6, SH + .15)
        for c in (-.8, 4.2, 9.1):
            flaechenlicht(-SX + .1, c, 1.95, 1.7, 1.3, 18, '#fff1d8', (1.2, c, .5))


def klassenzimmer():
    """klasse.py Ansicht a mit Loch; eigene Welt der alten Datei im Woerterbuch g."""
    g = {k: v for k, v in globals().items() if not k.startswith('__')}
    q = open(os.path.join(ROOT, 'sets', 'klasse.py')).read()
    kopf, rest = q.split('# ================= Ansicht a: Blick zur Tafel =================\n')
    a = rest.split('# ================= Ansicht b: Pult von vorn, Blick zur Rueckwand =================\n')[0]
    i0, i1 = a.index('# rechts: Landkarte'), a.index('# Fenster links (Seitenwand)')
    a = a[:i0] + 'tuerwand()\n' + a[i1:a.index('light_room(sun=')]
    for x, y in (("clock(2.62, B, 2.72, .24)", "clock(2.95, B - .01, 2.66, .22)"), ("place(pult, 1.95, 2.35, 0, -6)", "place(pult, .55, 2.2, 0, -4)"),
                 ("cyl(.95, 3.1, 0, .13, .34, mat('#3f7fd1'), r2=.17); ball(.95, 3.1, .34, .09,", "cyl(2.12, 3.25, 0, .13, .34, mat('#3f7fd1'), r2=.17); ball(2.12, 3.25, .34, .09,"),
                 ("place(lambda: (outlook(1.35, 1.4),", "place(lambda: ("), ("text('Mo', tx - 2.02", "text('Di', tx - 2.02")):
        assert a.count(x) == 1, x
        a = a.replace(x, y)
    g['tuerwand'] = tuerwand_k
    bl.box = kiste
    exec(compile(kopf, 'klasse.py', 'exec'), g)
    g['tuerwand'] = tuerwand_k
    exec(compile(a, 'klasse.py', 'exec'), g)
    bl.box = box
    return g


def tuerwand_k():
    B, L = 3.5, [(2.95, 1.0)]
    for o in list(bpy.context.scene.objects):                          # alte Rueckwand samt Sockel und Leisten
        if o.type == 'MESH' and o.dimensions.x > 7 and o.dimensions.y < .3 and 3.4 < o.location.y < 3.7 and o.location.z < 3.0:
            bpy.data.objects.remove(o)
    wm = mat('#f3c877', .9, noise=.05, noise_scale=1.5)
    lochwand('x', -4.0, 4.0, B, -1, 3.3, wm, L)
    sockelwand('x', -3.8, 3.8, B, -1, L, 3.3, 1.19)
    loch('klasse', 2.95, B + .05, 0, '#d9624a', '#e88468', 'fenster')
    # Flur dahinter: Boden, Wand mit Spinden und Bildern
    y = 7.2
    box(3.0, 5.4, -.1, 7, 3.6, .1, mat('#b7c4ba', .24, noise=.10, noise_scale=1.4), 0); box(3.0, y - .35, .0004, 7, .24, .0012, mat('#5f8f96', .28), 0)
    kiste(3.0, y + .05, 0, 7, .1, 3.0, mat(WAND, .9, noise=.05, noise_scale=1.5), 0); sockelwand('x', -.5, 6.5, y, -1)
    for x in (-.5, 6.5):
        kiste(x, 5.4, 0, .1, 3.6, 3.0, mat(WAND, .9), 0)
    bau(lambda: spinde(0, 0, 0, 3, .42, 1.72, ('#5f8fd0', '#e8a13c', '#3f9f98'), je=1), 3.3, y - .45)
    for i in range(3):
        bau(lambda: kinderbild(3 + i, .27, .2), 2.15 + i * .4, y, 1.45 + .03 * (i % 2))
    licht_durch([box(3.0, 5.4, 3.0, 7, 3.6, .1, mat('#fff3dc', .9), 0)])
    point(3.0, 5.4, 2.6, 40, '#fff0d8', .3)


def hinten_k(g):
    """Vierte Wand und zwei weitere Reihen Schulbaenke fuer Blicke zur Klasse."""
    L = gegenwand(-3.6, 7.6, 3.3, '#f3c877', sockel=mat('#5fae9a', .6), sockelh=1.19, leiste='#fff6e6')
    def f():
        hakenleiste(4.6, [-2.1 + i * .3 for i in range(15)], False)
        r = random.Random(4)
        for i in range(15):
            col = r.choice((('#d9624a', '#ffe0a0'), ('#3f7fb8', '#fff3dc'), ('#f2b63c', '#d9624a'), ('#5f9f7a', '#fff3dc'), ('#8a6f9a', '#f2c46a')))
            (bau(lambda: beutel(*col), -2.1 + i * .3, -.15, 1.68) if r.random() < .4 else bau(lambda: mantel(col[0], None, r.uniform(.6, .75), .16, 0, '#fff3dc', seed=i), -2.1 + i * .3, -.13, 1.69) if r.random() < .7 else None)
        for i in range(9):
            bau(lambda: kinderbild(i + 11, .36, .28), -2.0 + i * .5, 0, 2.1 + .03 * (i % 2))
    L += neu(lambda: bau(f, 0, -3.57, 0, 180))
    licht_egal(L)
    for i, (x, y) in enumerate(((-.95, -.2), (.95, -.35), (-1.0, -2.0), (.85, -2.1), (2.7, -2.75), (-2.65, -2.7))):
        g['place'](lambda: g['pupil'](i + 1), x, y, 0, (3, -4, -3, 2, 4, -2)[i])


for v in ('k', 'f', 's'):
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    G.clear(); LOCH.clear()
    reset(10); fein()
    bpy.context.scene.cycles.max_bounces = 6
    if v == 'k':
        g = klassenzimmer()
        W2 = 3.8
        for y in (.1, 2.0):                                            # Fensterbilder der alten Datei durch Fenster mit Aussicht ersetzt
            bau(lambda: fensterblick(1.35, 1.4), -W2, y, 1.3, 90)
        with grp('hinten'):
            hinten_k(g)
        light_room(sun=(50, 0, -32), power=1.4, ambient=.5, fill=52, h=3.0, y=0)
        g['sunpatch']([(-.6, 1.35, .75, 2.65), (1.35, 1.35, 2.65, 2.65)], -W2, 4.6, 20, '#ffd9a0', slant=-.06, lim=W2 - .3)
        camera((-1.2, -3.1, 1.6), (.9, 3, 1.25), 25)
        render('e11_schule', v, {'tuer': (2.95, 3.55, 0), 'du': (2.75, 2.75, 0), 'brandt': (-.6, 2.6, 0), 'mitte': (.6, 1.0, 0), 'tafel': (-.45, 3.38, 1.7)}, exposure=EXP if 'EXP' in globals() else 0)
        continue
    schulflur(v); flurlicht_schule(v)
    camera((-.35, -2.75, 1.65), (.1, 6, 1.25), 24)
    render('e11_schule', v, {'turnhalle': (0, SY1 + .05, 0), 'besen': (SX + .05, Y_BS, 0), 'klasse': (SX + .05, Y_KL, 0), 'vorbesen': (.75, Y_BS, 0), 'brandt': (-.6, Y_BS - .9, 0), 'bote': (.6, .1, 0), 'reihe0': (0, 10.6, 0), 'reihe13': (0, -.45, 0)}, exposure=.0)
