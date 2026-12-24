"""Klassenzimmer mit offener Tuer (Folge 6): sets/klasse.py Ansicht a, rechte Wand mit Tuer (Mitte y .7), dahinter Schulflur x 4.0..6.6.
Ansicht a. Der Strom Kinder zieht bei x 4.3..5.2 von y 2.4 nach -1.6 vorbei (Flur ist von y -7 bis 8 gebaut)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e6_haus_bau as H
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'klasse.py')).read()
_s = _s[:_s.index('# ================= Ansicht b')]
for _a, _b in (("room(7.6, 7, 3.3, wall='#f3c877', floor='#c48a50', wall2='#5fae9a')", "room(7.6, 7, 3.3, wall='#f3c877', floor='#c48a50', wall2='#5fae9a', side='l'); tuerwand()"),
               ("for i, (x, y) in enumerate(((-2.75, 1.35), (2.85, .75), (-2.55, -1.0), (2.6, -1.15))):\n    place(lambda: pupil(i), x, y, 0, (4, -5, 2, -3)[i])",
                "for i, (x, y) in enumerate(((-2.75, 1.35), (-.75, -1.3), (-2.55, -1.0), (2.75, -1.75), (-1.0, 1.15))):\n    if i != 1:\n        place(lambda: pupil(i), x, y, 0, (4, -5, 2, -3, 3)[i])"),
               ("place(lambda: schoolbag('#e23b30', '#3f7fd1'), 2.05, .6, 0, -20)", "place(lambda: schoolbag('#e23b30', '#3f7fd1'), 3.45, -.75, 0, -80)"),
               ("W / 2, 1.7, 1.4, -90)", "W / 2, -1.75, 1.4, -90)"),
               ("light_room(sun=(50, 0, -32), power=2.0, ambient=.5, fill=55, h=3.0, y=0)", "schulflur()\nlight_room(sun=(50, 0, -32), power=2.0, ambient=.5, fill=55, h=3.0, y=0)"),
               ("render('klasse', 'a', {", "rueckwand()\nrender('e6_klasse', 'a', {'tuer': (3.4, .7, 0), 'strom1': (4.3, 2.4, 0), 'strom2': (4.3, -1.6, 0), 'du': (1.9, .1, 0), 'jule': (1.3, .55, 0), ")):
    assert _s.count(_a) == 1, _a
    _s = _s.replace(_a, _b)
T0, T1, TH = .05, 1.35, 2.14                                   # Tueroeffnung y, Hoehe


def tuerwand():
    """rechte Wand mit Loch, gleiche Farben wie der Raum"""
    H.gruppe(lambda: H.lochwand(-3.7, 3.7, 0, 3.3, 0, .2, [(-T1, 0, -T0, TH)], mat('#f3c877', noise=.05, noise_scale=1.5)), 3.8, 0, 0, -90)
    for a, b in ((-3.5, T0 - .05), (T1 + .05, 3.5)):
        box(3.788, (a + b) / 2, 0, .025, b - a, 3.3 * .36, mat('#5fae9a', noise=.05), 0)
        box(3.77, (a + b) / 2, 3.3 * .36, .06, b - a, .06, '#ffffff', .01); box(3.77, (a + b) / 2, 0, .06, b - a, .12, '#ffffff', .01)
    w = mat('#fff6e6', .5)
    for x in (3.78, 4.02):
        for y in (T0 - .02, T1 + .02):
            box(x, y, 0, .06, .1, TH + .05, w, .012)
        box(x, (T0 + T1) / 2, TH - .02, .06, T1 - T0 + .14, .1, w, .012)
    box(3.9, (T0 + T1) / 2, -.09, .24, T1 - T0, .1, mat('#a8743f', .6, wood=True), 0)
    # Tuerblatt, offen in den Raum geschwenkt, Band hinten
    def blatt():
        box(.63, 0, .01, 1.24, .05, TH - .05, mat('#e8553c', .5), .015)
        for s in (-1, 1):
            box(.63, s * .025, 1.25, .66, .025, .62, mat('#fff6e6', .5), .01); box(.63, s * .032, 1.29, .58, .025, .54, mat('#bfe6f4', .3, emit=.2), .005)
            for z in (.18, .7):
                box(.63, s * .025, z, .92, .02, .42, mat('#cf4630', .5), .015)
            ball(1.16, s * .07, 1.02, .035, mat('#e0a83a', .3, .7), sub=3)
    H.gruppe(blatt, 3.72, T1 + .05, 0, 103)
    box(3.77, -.22, 1.62, .02, .28, .2, '#2f6fd6', .01)
    o = text('6b', 3.755, -.22, 1.72, .15, '#ffffff', extrude=.002); o.rotation_euler = (math.radians(90), 0, math.radians(-90))


def schulflur():
    """Flur hinter der Tuer: Boden, Gegenwand mit Garderobe, Bank, Fenster, Lampen."""
    XB = 6.7
    box(5.35, .5, -.1, 2.75, 16, .1, mat('#8fb6a8', .45, noise=.06), 0)
    for i in range(16):
        for j in range(3):
            if (i + j) % 2:
                box(4.45 + j * .9, -7 + i * .98, -.001, .88, .96, .004, mat('#e6ddc4', .45, noise=.05), .001)
    wm = mat('#f7dfae', .9, noise=.05, noise_scale=1.5)
    box(XB + .1, .5, 0, .2, 16, 3.1, wm, 0); box(XB - .012, .5, 0, .025, 16, 1.15, mat('#e8915a', .8, noise=.05), 0); box(XB - .03, .5, 1.15, .06, 16, .06, '#fff6e6', .01); box(XB - .03, .5, 0, .06, 16, .12, '#fff6e6', .01)
    for y in (-7.5, 8.5):
        box(5.35, y, 0, 2.9, .2, 3.1, wm, 0)
    box(5.35, 8.37, 0, 1.5, .06, 2.3, mat('#5fae9a', .6), .02); box(5.35, -7.37, 0, 1.5, .06, 2.3, mat('#5fae9a', .6), .02)
    o = box(5.35, .5, 3.1, 2.9, 16, .1, '#fff3dc', 0); o.visible_diffuse = o.visible_shadow = o.visible_glossy = False
    box(XB - .05, .8, 1.62, .06, 7.2, .14, mat('#b8763a', wood=True), .02)            # Garderobe
    for i in range(15):
        y = -2.6 + i * .48
        ball(XB - .13, y, 1.66, .025, mat('#e0a83a', .3, .7), sub=2)
        if i % 5 in (0, 1, 3):
            m = mat(('#e8553c', '#3f7fd1', '#ffb52e', '#8a5fd0', '#5db04a')[i % 5 if i % 2 else (i + 2) % 5], .95, noise=.1)
            ball(XB - .18, y, 1.28, .27, m, scale=(.45, .72, 1.2), lumpy=.12, sub=3)
        elif i % 5 == 2:
            place(lambda: schoolbag(('#8a5fd0', '#e23b30', '#5db04a')[i // 5], '#ffd23e'), XB - .16, y, 1.2, -90)
    box(XB - .22, .8, .36, .36, 7.2, .05, mat('#c98746', wood=True), .015)
    for i in range(6):
        box(XB - .22, -2.7 + i * 1.4, 0, .32, .06, .36, mat('#a5642f', wood=True), .01)
    for i in range(11):
        c = ('#e23b30', '#3f7fd1', '#ffb52e', '#5db04a', '#ff6f91')[i % 5]
        for s in (0, .11):
            ball(XB - .26, -2.5 + i * .62 + s, .045, .07, mat(c), scale=(1.4, .62, .65), sub=3)
    for y, k in ((-1.9, 0), (-1.1, 1), (-.3, 2), (.5, 3), (1.3, 0), (2.1, 1), (2.9, 2)):    # Kinderbilder ueber den Haken
        place(lambda: drawing(0, 0, 0, k), XB, y, 2.0, -90, 1.5)
    for y in (-4.6, 5.6):
        place(lambda: outlook(1.3, 1.4), XB - .02, y, 1.3, -90)
    plant(6.3, 4.4, 1.2, '#e8553c'); plant(6.3, -3.6, 1.2, '#3f7fd1')
    for y in (-4.5, -1.2, 2.1, 5.4):
        box(5.35, y, 2.98, 1.1, .3, .08, mat('#fff8e6', .5, emit=2.2), .03)
        area(5.35, y, 2.9, .9, 26, '#fff1d8')


def rueckwand():
    """Wand hinter der Klasse (y -3.5), fuer Blicke zurueck in den Raum. Wirft keinen Schatten."""
    L = H.neu(lambda: gegenwand(-3.5, 7.6, 3.3, '#f3c877', '#5fae9a', 1.19, '#ffffff', None, [(-2.6, 1.5, .8, .6, '#8fd3f4'), (2.4, 1.5, .7, .9, '#ffd98a')]))
    def f():
        box(0, 0, 1.55, 3.2, .06, .16, mat('#b8763a', wood=True), .02)
        for i, c in enumerate(('#e8553c', '#3f7fd1', '#ffb52e', '#8a5fd0', '#5db04a', '#e2557a')):
            x = -1.35 + i * .54
            ball(x, -.1, 1.6, .025, mat('#e0a83a', .3, .7), sub=2)
            if i % 3 == 1:
                place(lambda: schoolbag(c, '#ffd23e'), x, -.12, 1.16)
            else:
                ball(x, -.14, 1.22, .27, mat(c, .95, noise=.1), scale=(.7, .42, 1.2), lumpy=.12, sub=3)
        box(0, -.18, .34, 3.2, .36, .05, mat('#c98746', wood=True), .015)
        for x in (-1.5, 0, 1.5):
            box(x, -.18, 0, .06, .32, .34, mat('#a5642f', wood=True), .01)
        for i in range(5):
            for s in (0, .1):
                ball(-1.25 + i * .58 + s, -.2, .045, .07, mat(('#e23b30', '#ffb52e', '#3f7fd1', '#5db04a', '#ff6f91')[i]), scale=(.62, 1.4, .65), sub=3)
    L += H.gruppe(f, -.2, -3.44, 0, 180)
    for i in range(20):
        L.append(prism([(-.11, 0), (.11, 0), (0, -.24)], .008, mat(['#ff6f5a', '#ffd23e', '#59b8e6', '#7cc65c', '#f08aa8'][i % 5]), (-3.6 + i * .38, -3.4, 3.0 - .14 * math.sin((i % 7) / 7 * 3.14))))
    for o in L:
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


exec(compile(_s, 'klasse.py', 'exec'), globals())
