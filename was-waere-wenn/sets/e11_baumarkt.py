"""Folge 11, Kap. 06: Baumarkt, Gang 14, Tuerenausstellung. Gang laengs y (Kamera schaut nach +y), x -1.75..1.75, Tueren alle 1,22 m, links und rechts, y -5.7..13.8.
Loecher (1,00 x 2,07): ankunft (-1.75, 3.66) links, Blick darauf nach -x: daraus kommt DU, und aus derselben, nun verbrauchten Tuer guckt spaeter Nils; weiter (1.75, 1.22) rechts, Blick darauf nach +x: die Tuer zum Strand.
Schild GANG 14 TUEREN haengt bei y 6.4, Beschlagregal rechts y 6.1..8.5, Kasse hinten y 15.5, Fliesen und Toilettenschild vorn (y -7). Neonroehren, glatter Boden mit leichter Spiegelung. Ansicht a. Fahrten: sets/fahrten/e11_baumarkt.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_bhilfe import *

GX, DS, HH = 1.75, 1.22, 6.2
FN = 'Baloo2-ExtraBold.ttf'
PLAETZE = [round(-6.1 + i * DS, 2) for i in range(17)]                 # -6.1 ... 13.42
FARB = (('#4f7fb0', '#6a98c6'), ('#a85a4a', '#c2715f'), ('#7a8f5f', '#92a678'), ('#e0a84a', '#ecbf6e'), ('#f3ead6', '#e4d8bd'), ('#8a6f9a', '#a288b2'), ('#3f7f7a', '#589a94'), ('#d98f86', '#e8aaa2'), ('#c9d3d8', '#b4c2ca'), ('#5a4a44', '#74615a'), ('#e8743a', '#f08e58'), ('#9fc4a8', '#b6d5bd'))
HOLZF = (('#c98f52', '#b87d42'), ('#8a5530', '#754526'), ('#e0b878', '#d2a662'), ('#a9683a', '#965a30'))
STILE = ('kassette', 'vier', 'streifen', 'bogen', 'sechs', 'bullauge', 'natur', 'fenster', 'latten', 'herz', 'glas')
LOECHER = {('l', 3.66): 'ankunft', ('r', 1.22): 'weiter'}


def seite(sd):
    """Eine Gangseite: Loecherwand, Tueren, Preisschilder, Blende, Lager darueber."""
    s = -1 if sd == 'l' else 1
    rot = 90 if sd == 'l' else -90
    regal = [y for y in PLAETZE if sd == 'r' and 6.0 < y < 8.6]
    L = [(y, 1.0) for y in PLAETZE if y not in regal]
    r = random.Random(11 if sd == 'l' else 23)
    wt = ('#efe6d4', '#dfe6df', '#f1dfc0', '#d9e4e6')
    lochwand('y', PLAETZE[0] - DS / 2, PLAETZE[-1] + DS / 2, s * GX, -s, 2.4, mat('#efe6d4', .8), L, t=.12)
    W_ = an_wand('y', s * GX, -s)
    for i, y in enumerate(PLAETZE):
        nah = -1.5 < y < 8
        if y in regal:
            continue
        for q in (-1, 1):                                              # farbige Felder zwischen den Tueren
            W_(y + q * .555 - .054, y + q * .555 + .054, 0, .012, .0, 2.25, mat(wt[(i + (sd == 'r')) % 4], .7), .003)
        W_(y - DS / 2 - .028, y - DS / 2 + .028, 0, .06, 0, 2.4, mat('#8f9aa0', .45, .5), .008)
        name = LOECHER.get((sd, y))
        if name:
            loch(name, s * (GX + .05), y, rot, *(('#5f9f8a', '#7ab5a2') if name == 'ankunft' else ('#4f8fc0', '#6da6d2')))
            kiste(s * (GX + .62), y, 0, .04, 1.3, 2.4, mat('#c9b48e', .9, noise=.06), 0); point(s * (GX + .38), y, 2.2, 2.2, '#ffdcae', .1)      # Eigenlicht, sonst ist es hinter der offenen Tuer schwarz
            for q in (-1, 1):
                kiste(s * (GX + .36), y + q * .62, 0, .5, .04, 2.4, mat('#bfa983', .9), 0)
        else:
            st = STILE[(i * 4 + (3 if sd == 'l' else 8)) % len(STILE)]
            holz = st in ('natur', 'latten') or r.random() < .22
            c, c2 = r.choice(HOLZF) if holz else FARB[(i * 5 + (0 if sd == 'l' else 7)) % len(FARB)]
            f = 1 + r.uniform(-.07, .07)
            rm = r.choice((LEISTE, '#fffaf0', '#c98f52', '#8f9aa0', '#5a4a44', '#e9dcc0'))
            bau(lambda: tuer(st, dunkler(c, f), dunkler(c2, f), rahmen=rm, seite=1 if r.random() < .7 else -1, griff=r.choice((MESSING, '#c4ccd6', '#4a4a55')), leucht=.35 if st in ('glas',) else 0, sparsam=not nah), s * (GX + .02), y, 0, rot)
        # Preisschild oben auf der Blende und Zettel an der Tuer
        def preis():
            box(0, -.018, 0, .34, .014, .17, mat('#ffd23e', .6), .008)
            if nah:
                text('%d,-' % (r.randrange(7, 40) * 10 + 9), -.015, -.027, .035, .135, mat('#b8321f', .6), extrude=.002, font=FN)
            else:
                box(0, -.027, .055, .2, .004, .06, '#b8321f', 0)
        bau(preis, s * GX, y, 2.135, rot)
        if i % 3 != 1 and not name:
            bau(lambda: (box(0, 0, 0, .13, .004, .18, '#fffaf0', 0), box(0, -.004, .11, .1, .002, .045, r.choice(('#d9624a', '#3f7fb8', '#5f9f7a')), 0), [box(0, -.004, .03 + k * .022, .09, .002, .007, '#9aa4b0', 0) for k in range(3)]), s * (GX - .035), y + r.uniform(-.1, .1), 1.5 + r.uniform(-.06, .04), rot + r.uniform(-1, 1), kipp=(0, r.uniform(-5, 5)))
    # Blende mit Streifen, Lampenleiste
    a, b = PLAETZE[0] - DS / 2, PLAETZE[-1] + DS / 2
    W_(a, b, -.02, .1, 2.36, 2.74, mat('#2f7f86', .5), .012); W_(a, b, .1, .108, 2.42, 2.47, mat('#ffd23e', .5), 0); W_(a, b, .0, .16, 2.74, 2.78, mat('#e8742e', .45, .2), .008)
    for i in range(0, 17, 2):
        y = PLAETZE[i] + DS / 2
        if -4 < y < 13:
            bau(lambda: text('TÜREN', 0, -.115, .1, .23, mat('#fff6e2', .6), extrude=.004, font=FN), s * GX, y, 2.42, rot)
    # Lager oben: Stahltraeger, Paletten, Kartons, eingepackte Tueren
    st = mat('#e8742e', .45, .2)
    for y in [a + k * 2.44 for k in range(9)]:
        for d in (.12, 1.2):
            kiste(s * (GX + d), y, 0, .07, .07, 5.0, mat('#2f5f8f', .45, .3), .006)
    for z in (3.95,):
        W_(a, b, -.12, -.06, z, z + .1, st, .006)
    for z0 in (2.78, 4.05):
        y = a + .1
        while y < b - .5:
            w = r.uniform(.5, 1.05); h = r.uniform(.45, 1.0)
            k = r.random()
            if k < .55:
                c = r.choice(('#c9965c', '#d2a56c', '#b98650', '#c9965c'))
                kiste(s * (GX + .55), y + w / 2, z0, .8, w - .05, h, mat(c, .95, noise=.07, noise_scale=8), .01)
                kiste(s * (GX + .148), y + w / 2, z0 + h * .45, .006, w - .06, .055, mat('#e8d2a4', .6), 0)
            elif k < .8:                                               # Folienrollen, Eimer
                for q in range(int(w / .3)):
                    cyl(s * (GX + .4), y + .16 + q * .3, z0, .13, h * .8, mat(r.choice(('#f3ead6', '#5f8fb0', '#d9624a', '#f2b63c', '#5f9f7a')), .6), bevel=.012)
            else:                                                       # Paket Bretter
                for q in range(5):
                    kiste(s * (GX + .5), y + w / 2, z0 + q * .09, .7, w - .04, .08, mat(r.choice(('#e6c48c', '#d9a866', '#c98f52')), .6, wood=True), .005)
            y += w


def beschlaege():
    """Regal mit Klinken, Griffen, Baendern: rechts, Mitte y 7.32, Breite 2.44; Schauseite -y im Ursprung."""
    b = 2.4
    box(0, .09, 0, b, .06, 2.36, mat('#5f8f8a', .7), .01)
    r = random.Random(4)
    for i in range(19):                                                # Lochplatte
        for j in range(11):
            box(-1.1 + i * .122, .058, .9 + j * .125, .012, .006, .012, '#3f6a66', 0)
    box(0, -.06, .08, b, .34, .62, mat('#e8dcc4', .6), .012); box(0, -.07, .7, b + .02, .38, .035, mat('#e8742e', .45, .2), .008)
    for i in range(4):
        box(-.9 + i * .6, -.235, .14, .54, .02, .5, mat(('#d9624a', '#f2b63c', '#3f7fb8', '#5f9f7a')[i], .5), .01); box(-.9 + i * .6, -.25, .42, .2, .012, .06, '#fffaf0', .004)
    for i in range(12):                                                # Schuettkaesten mit Schrauben
        box(-1.09 + i * .198, -.13, .735, .18, .2, .1, mat(('#3f7fb8', '#d9624a', '#f2b63c')[i % 3], .5), .012); box(-1.09 + i * .198, -.13, .825, .15, .17, .018, mat('#c4ccd6', .4, .7, noise=.4, noise_scale=70), 0)
    for i in range(10):
        for j in range(4):
            x, z = -1.06 + i * .236, 1.0 + j * .32
            c = mat(r.choice((MESSING, '#c4ccd6', '#4a4a55', '#b87a45')), .4, .75)
            box(x, .045, z, .17, .006, .27, mat('#fff6e2' if (i + j) % 3 else '#d9ecf0', .7), .003); box(x, .04, z + .21, .17, .004, .06, mat(('#d9624a', '#3f7fb8', '#5f9f7a', '#f2b63c')[(i // 3 + j) % 4], .7), 0)
            k = (i // 3 + j) % 3
            if k == 0:                                                 # Klinke
                box(x - .04, .034, z + .03, .035, .01, .16, c, .004); tube([(x - .04, .03, z + .13), (x - .04, -.015, z + .13), (x + .06, -.018, z + .13)], .009, c)
            elif k == 1:                                               # Knauf
                cyl(x, .034, z + .11 - .005, .035, .01, c, rot=(90, 0, 0)); ball(x, .0, z + .11, .03, c, sub=3)
            else:                                                      # Band
                box(x - .025, .034, z + .05, .042, .008, .12, c, .003); box(x + .025, .034, z + .05, .042, .008, .12, c, .003); cyl(x, .03, z + .045, .007, .13, c)


def kasse():
    """Hinten quer: Kassentisch mit Band, Leuchtschild, Farbregal dahinter. Mitte x 0, y 15.4."""
    y = 15.4
    box(.5, y, 0, 2.6, .8, .85, mat('#e8dcc4', .6), .03); box(.5, y - .41, .1, 2.6, .03, .4, mat('#e8742e', .5), .01); box(.2, y - .1, .86, 1.9, .5, .03, mat('#3a3f4a', .7), .006)
    box(1.45, y, .85, .34, .3, .32, mat('#4a5568', .5), .02); box(1.45, y - .16, .95, .26, .012, .17, mat('#9fd8e8', .3, emit=.8), .004)
    for i, c in enumerate(('#d9624a', '#f2b63c', '#5f9f7a')):
        cyl(-.4 + i * .4, y - .1, .89, .08, .2, mat(c, .4), bevel=.01)
    for q in (-1.7, 1.7):
        cyl(q, y, 0, .03, 3.0, mat('#8f9aa0', .4, .6))
    box(0, y, 2.62, 1.7, .1, .52, mat('#ffd23e', .5, emit=.45), .04); text('KASSE', 0, y - .06, 2.72, .42, '#b8321f', extrude=.01, font=FN)
    r = random.Random(5)
    for z in (.1, .62, 1.14, 1.66, 2.18):
        box(0, 17.3, z, 8, .5, .04, mat('#8f9aa0', .45, .4), .005)
        for i in range(30):
            cyl(-3.9 + i * .27, 17.15, z + .04, .115, r.uniform(.26, .34), mat(r.choice(('#d9624a', '#f2b63c', '#5f9f7a', '#3f7fb8', '#8a6f9a', '#fff6e2', '#e8743a', '#3f9f9a')), .45), bevel=.01, seg=18)
    box(0, 17.7, 0, 16, .1, HH, mat('#dfe2da', .8), 0)
    box(0, 17.6, 2.75, 8, .1, .7, mat('#2f7f86', .5), .01); text('FARBEN', 0, 17.54, 2.88, .42, '#fff6e2', extrude=.01, font=FN)


def vorn():
    """Hinter der ersten Kamera (Gegenblick): Fliesenwand und Toilettenschild."""
    y = -8.6
    box(0, y - .1, 0, 16, .1, HH, mat('#dfe2da', .8), 0)
    r = random.Random(8)
    for i in range(7):
        x = -3.3 + i * 1.1
        box(x, y + .05, .15, 1.02, .12, 2.1, mat('#8f9aa0', .5, .4), .01)
        c1, c2 = r.choice((('#9fc8c8', '#e8f0e8'), ('#e8b89a', '#f6e2cc'), ('#7f9fc0', '#dfe8f0'), ('#d9c08a', '#f3e6c4'), ('#a8c49a', '#eaf0da'))) 
        A, B = [], []
        for a in range(6):
            for b in range(12):
                u, w = x - .48 + a * .16, .2 + b * .166
                (A if (a + b) % 2 else B).append([(u, y + .115, w), (u + .152, y + .115, w), (u + .152, y + .115, w + .158), (u, y + .115, w + .158)])
        flaeche(A, mat(c1, .2)); flaeche(B, mat(c2, .2))
    box(0, y + .1, 2.6, 7.8, .1, .7, mat('#2f7f86', .5), .01)
    bau(lambda: text('FLIESEN', 0, 0, 0, .42, '#fff6e2', extrude=.01, font=FN), -.9, y + .17, 2.74, 180)
    def wc():
        box(0, 0, 0, 1.1, .05, .42, mat('#3f7fb8', .5), .03); text('WC', -.22, -.03, .1, .28, '#fff6e2', extrude=.006, font=FN)
        prism([(0, -.09), (.17, -.09), (.17, -.17), (.33, 0), (.17, .17), (.17, .09), (0, .09)], .012, '#fff6e2', (.1, -.03, .21))
    bau(wc, 1.0, -6.9, 2.95, 180)
    for q in (.6, 1.4):
        cyl(q, -6.9, 3.35, .008, HH - 3.35, '#6a7480', seg=8)


def kram():
    # Stehleiter, Einkaufswagen, Palette mit liegenden Tueren, Eimer mit Zollstoecken
    st = mat('#c4ccd6', .4, .7)
    def leiter():
        for q in (-1, 1):
            tube([(q * .24, -.32, .01), (q * .17, 0, 1.45)], .018, st); tube([(q * .24, .36, .01), (q * .17, .02, 1.42)], .014, mat('#3f7fb8', .5))
        for k in range(5):
            u = (k + 1) / 6; box(0, -.32 * (1 - u), 1.45 * u, .48 - .12 * u, .11, .03, mat('#3f7fb8', .5), .006)
        box(0, .01, 1.45, .4, .2, .035, mat('#e8742e', .5), .01)
    with grp('leiter'):
        bau(leiter, 1.24, 5.15, 0, 78)
    def wagen():
        for q in (-1, 1):
            tube([(q * .26, -.4, .14), (q * .26, .4, .14), (q * .27, .5, .95)], .014, st)
        for z in (.5, .66, .82, .95):
            tube([(-.27, -.45, z), (.27, -.45, z), (.27, .4, z), (-.27, .4, z)], .007, st, True)
        for i in range(8):
            tube([(-.27, -.45 + i * .121, .5), (-.27, -.45 + i * .121, .95)], .005, st); tube([(.27, -.45 + i * .121, .5), (.27, -.45 + i * .121, .95)], .005, st)
        for i in range(5):
            tube([(-.2 + i * .1, -.45, .5), (-.2 + i * .1, -.45, .95)], .005, st)
        box(0, -.02, .49, .52, .84, .015, st, .003); tube([(-.27, .52, .98), (.27, .52, .98)], .02, mat('#e8742e', .5))
        for x in (-.24, .24):
            for y in (-.36, .36):
                cyl(x, y, .065 - .0125, .06, .025, mat('#3a3f4a', .7), rot=(0, 90, 0)).location.z = .062
        box(.05, -.1, .51, .3, .4, .2, mat('#c9965c', .95), .01); cyl(-.14, .2, .51, .08, .22, mat('#f2b63c', .5), bevel=.01); box(-.1, -.3, .51, .2, .14, .3, mat('#5f8fb0', .8), .02)
    bau(wagen, -1.12, 9.4, 0, 8)
    def palette():
        for q in range(5):
            box(-.45 + q * .225, 0, .11, .13, 1.1, .022, mat('#c99a62', .7, wood=True), .003)
        for y in (-.48, 0, .48):
            box(0, y, 0, 1.04, .1, .11, mat('#b98650', .7, wood=True), .004)
        for i, (c, a) in enumerate((('#e0b878', 1), ('#4f7fb0', -2), ('#c98f52', 2), ('#f3ead6', -1), ('#7a8f5f', 3))):
            box(0, 0, .135 + i * .046, .86, 1.0, .04, mat(c, .5), .006, a)
        tube([(-.445, .1, .13), (-.445, .1, .37), (.445, .1, .37), (.445, .1, .13)], .006, '#3a3f4a')
    bau(palette, 1.12, 10.6, 0, 3)
    cyl(-1.42, 6.12, 0, .13, .34, mat('#d9624a', .5), r2=.16, bevel=.01)
    for i in range(7):
        box(-1.42 + .06 * math.cos(i * .9), 6.12 + .06 * math.sin(i * .9), .1, .026, .012, .5 + .03 * (i % 3), mat('#f2c84a' if i % 3 else '#fff6e2', .6), .002, i * 40)


def halle():
    dieleb = mat('#bdb6a6', .24, noise=.10, noise_scale=1.1)
    box(0, 4.5, -.1, 16, 27, .1, dieleb, 0)
    for x in (-1.32, 1.32):
        box(x, 4.0, .0006, .07, 21, .0012, mat('#e8c23a', .4), 0)
    for y in [-8 + i * 2.4 for i in range(11)]:                        # Fugen
        box(0, y, .0004, 16, .012, .001, mat('#8f897a', .6), 0)
    L = [box(0, 4.5, HH, 16, 27, .1, mat('#d4dadb', .8), 0)]
    for y in [-7 + i * 2.6 for i in range(10)]:                        # Fachwerktraeger
        L += [box(0, y, 5.75, 12, .12, .09, mat('#7f93a0', .5, .3), 0), box(0, y, 5.3, 12, .1, .07, mat('#7f93a0', .5, .3), 0)]
        L += [tube([(x, y, 5.33), (x + .5, y, 5.78), (x + 1.0, y, 5.33)], .02, mat('#7f93a0', .5, .3)) for x in range(-6, 6)]
    for x in (-3.3, 3.3):
        cyl(x, -9, 5.1, .16, 26, mat('#c4ccd0', .4, .4), rot=(-90, 0, 0)).location.y = 4
    licht_egal(L)
    ne = mat('#f6fcff', .4, emit=4.0)
    for i in range(9):                                                 # Neonroehren
        y = -6.6 + i * 2.6
        for x in (-.55, .55):
            licht_egal([box(x, y, 4.7, .2, 1.7, .05, mat('#e8ecee', .5), .01), box(x, y, 4.66, .09, 1.62, .045, ne, .015)])
            cyl(x, y, 4.75, .006, 1.0, '#7f93a0', seg=8)
        flaechenlicht(0, y, 4.6, 1.4, 1.7, 84, '#fff4e0', (0, y, 0))


def schild():
    y = 6.4
    for q in (-1, 1):
        cyl(q * 1.0, y, 3.62, .01, 1.3, '#7f93a0', seg=8)
    for d, rot in ((-1, 0), (1, 180)):
        def f():
            box(0, .0, 0, 2.5, .05, .78, mat('#ffd23e', .5), .04); box(-.92, -.03, .06, .56, .02, .66, mat('#2f7f86', .5), .05)
            text('14', -.92, -.045, .17, .6, '#fff6e2', extrude=.008, font=FN); text('GANG 14', .3, -.03, .43, .34, '#2a3f55', extrude=.006, font=FN); text('TÜREN', .3, -.03, .08, .42, '#b8321f', extrude=.006, font=FN)
        bau(f, 0, y + d * .03, 2.86, rot)


ANK = {'ankunft': (-GX - .05, 3.66, 0), 'weiter': (GX + .05, 1.22, 0), 'du': (-.55, 3.5, 0), 'haendler': (.75, 3.95, 0), 'kasse': (0, 14.6, 0), 'mitte': (0, 3.6, 0), 'beschlaege': (1.45, 7.32, 1.2)}
reset(10); fein()
bpy.context.scene.cycles.max_bounces = 5
halle()
with grp('l'):
    seite('l')
with grp('r'):
    seite('r'); bau(beschlaege, GX - .13, 7.32, 0, -90)
kasse(); vorn(); schild()
with grp('kram'):
    kram()
bl._world('#fdf0dc', '#fdf0dc', .5)
camera((.35, -1.9, 1.62), (-.1, 6, 1.42), 24)
render('e11_baumarkt', 'a', ANK, exposure=.0)
