"""Folge 14: Klassenzimmer an einem Sommervormittag (Umbau von klasse a, Datei bleibt unveraendert). Eine Ansicht a, vier Waende: Blicke nach vorn (+y) und zurueck (-y).
Raum x -3.8..3.8, y -3.5..3.5. Tafel Mitte x -.45, Kreideebene y 3.375, z 1.07-2.33; die Aufgabe '36 : 4 = 9' steht unten links (Unterstrich malt die Szene).
PULT Mitte (-.35, 2.1), Platte 1.6 x .7, Oberkante z .77 (y 1.75..2.45), links Buecher, rechts die Kiste mit den Holzwuerfeln (.3, 2.2), Kreidetuch (-.8, 1.93).
DU und JULE: Doppeltisch Mitte (0, -1.1), Platte 1.7 x .56, Oberkante z .705 (y -1.38..-.82). Stuehle DU (.42, -1.72), JULE (-.42, -1.72), sie schauen nach +y. Davor ist der Gang frei bis zum Pult.
SITZE der Klasse (26, je zwei an einem Tisch) stehen in shots3d/03_mathe.js: Tischmitte x +-.27, y -.48. Fahrten: sets/fahrten/e14_klasse.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from e5_winter import *

TISCHE = ((-2.6, 1.15), (-.95, 1.15), (.95, 1.15), (2.6, 1.15), (-2.85, 0), (-1.58, 0), (1.58, 0), (2.85, 0), (-2.95, -1.1), (-1.72, -1.1), (1.72, -1.1), (-.75, -2.3), (.75, -2.3))
_r = random.Random(14)


def bank(i):
    """Zweiertisch mit zwei Stuehlen, jeder Platz anders"""
    desk()
    for s in (-1, 1):
        place(lambda: chair(['#e8553c', '#3f8fd0', '#ffb52e', '#5db04a', '#8a5fd0'][(i * 2 + (s > 0) + i // 3) % 5]), s * .27, -.48, 0, 180 + _r.uniform(-7, 7))
        x = s * .28
        if _r.random() < .75:
            book(x + _r.uniform(-.03, .03), -.03, .705, .2, .27, .02, _r.choice(['#3f7fd1', '#5db04a', '#e8553c', '#8a5fd0', '#ffb52e']), _r.uniform(-14, 14))
        else:
            box(x, -.04, .705, .22, .29, .008, '#fff6e0', .002, _r.uniform(-14, 14))
    if i % 3 != 1:
        pencils(_r.uniform(-.06, .06), .16, .705, ['#ffd23e', '#ff6f91', '#6cc4e8', '#ff7a4a'][i % 4])
    if i % 4 == 1:
        ball(.0, .1, .745, .042, mat('#7cc65c', .4)); cyl(.0, .1, .78, .004, .025, '#5a3a22', seg=6)


def pult14():
    box(0, 0, .72, 1.6, .7, .05, mat('#b8703a', wood=True), .02)
    box(0, -.3, .1, 1.46, .04, .62, mat('#d08a4a', wood=True), .01)
    for s in (-1, 1):
        box(s * .71, 0, 0, .06, .6, .72, mat('#a5642f', wood=True), .01)
    book(-.62, .06, .77, .24, .32, .045, '#3f7fd1', 3); book(-.61, .06, .815, .22, .3, .035, '#e8553c', -4); book(-.63, .07, .85, .2, .28, .04, '#ffbf3a', 6)
    box(-.43, -.2, .77, .19, .13, .008, mat('#6cb7c9', .95, noise=.1), .003, 9); box(-.43, -.2, .778, .17, .11, .004, mat('#8fd0de', .95), .002, 9)   # Tuch fuer die Kreide
    # Holzkiste, darin liegen noch Wuerfel
    h, d = mat('#c98746', wood=True), mat('#7d4a22', wood=True)
    box(.62, .1, .77, .3, .3, .012, d, 0)
    for s in (-1, 1):
        box(.62 + s * .15, .1, .77, .014, .314, .15, h, .004); box(.62, .1 + s * .15, .77, .3, .014, .15, h, .004)
    for x, y, c, w in ((-.066, -.066, '#e9c58c', 4), (.066, -.064, '#c98e55', -3), (-.06, .068, '#d6a468', 2)):
        box(.62 + x, .1 + y, .79, .12, .12, .12, mat(c, .6, wood=True), .006, w)


exec(quelle('klasse', "light_room(sun=(50, 0, -32), power=2.0, ambient=.5, fill=55, h=3.0, y=0)", (
    ("for i, (x, y) in enumerate(((-2.75, 1.35), (2.85, .75), (-2.55, -1.0), (2.6, -1.15))):\n    place(lambda: pupil(i), x, y, 0, (4, -5, 2, -3)[i])", "for i, (x, y) in enumerate(TISCHE):\n    place(lambda: bank(i), x, y, 0, (1.5, -1, 1, -2, .6)[i % 5])"),
    ("place(lambda: schoolbag('#8a5fd0', '#ffb52e'), -1.98, -.95, 0, 25)", "place(lambda: schoolbag('#8a5fd0', '#ffb52e'), -2.25, -.45, 0, 95)"),
    ("place(lambda: schoolbag('#e23b30', '#3f7fd1'), 2.05, .6, 0, -20)", "place(lambda: schoolbag('#5db04a', '#ffd23e'), 1.02, -.42, 0, 80); place(lambda: schoolbag('#3f7fd1', '#ff8a5c'), .72, -1.95, 0, 190)"),
    ('place(pult, 1.95, 2.35, 0, -6)', 'place(pult14, -.35, 2.1, 0)'),
    ('36 : 4 = ?', '36 : 4 = 9'), ("text('Mo', tx - 2.02", "text('Do', tx - 2.02"),
    ('clock(2.62, B, 2.72, .24)', "clock(2.62, B, 2.72, .24, zeit=(10, 20))"),
    ("def clock(x, y, z, r=.2, c='#e8553c'):", "def clock(x, y, z, r=.2, c='#e8553c', zeit=(10, 20)):"),
    ('for a, L, t in ((1.0, .42, .02), (-1.05, .62, .014)):', 'for a, L, t in ((math.radians(zeit[0] % 12 * 30 + zeit[1] / 2), .42, .02), (math.radians(zeit[1] * 6), .62, .014)):'),
)), globals())
G, wm = -3.5, mat('#f3c877', noise=.05, noise_scale=1.5)


# ---------- Tisch von DU (rechts, x .42) und JULE (links, x -.42), Schreibflaeche bei x -.42 .. .12 frei ----------
def doppeltisch():
    desk(1.7, top='#d2904c')
    for x, rot, c in ((.5, 4, '#5db04a'),):
        box(x, -.03, .705, .42, .29, .006, mat(c, .8), .002, rot)
        for s in (-1, 1):
            o = box(x + s * .103, -.03 + s * .007, .711, .2, .275, .006, '#fffaf0', .002, rot)
    book(-.68, .03, .705, .19, .26, .03, '#e8553c', 8); book(-.675, .035, .735, .18, .25, .022, '#3f7fd1', -5)
    pencils(.2, .19, .705, '#3f7fd1'); box(.02, .2, .705, .055, .032, .02, mat('#ff9ab0'), .008, 24)
    # Gebrauchsspuren: Kerben und ein eingeritztes Herz am Rand
    for a, b, w, q in ((-.2, .24, .05, 20), (.32, -.24, .07, -8), (.78, .2, .04, 50)):
        box(a, b, .7047, w, .003, .0008, '#8f5a2c', 0, q)


place(doppeltisch, 0, -1.1, 0)
for x, c in ((.42, '#e8553c'), (-.42, '#3f8fd0')):
    place(lambda: chair(c), x, -1.72, 0, 180)

# ---------- Rueckwand mit Garderobe, Kinderbildern und Wimpeln; Lampen ----------
gegenwand(G, 7.6, 3.3, wm, sockel=mat('#5fae9a', noise=.05), sockelh=1.188)


def garderobe():
    box(0, -.03, 1.55, 4.3, .06, .16, mat('#b8763a', wood=True), .02)
    for i, c in enumerate(('#e8553c', '#3f7fd1', '#ffb52e', '#8a5fd0', '#5db04a', '#f08aa8', '#2f9ad8')):          # Sommer: Turnbeutel und Ranzen, nur eine duenne Jacke
        x = -1.86 + i * .62
        tube([(x, -.06, 1.62), (x, -.14, 1.6), (x, -.15, 1.65)], .012, mat('#e0a83a', .3, .7))
        if i in (1, 5):
            place(lambda: schoolbag(c, '#ffd23e' if i == 1 else '#ff8a5c'), x, -.14, 1.18)
        elif i == 3:
            jm = mat(c, .95, noise=.1)
            ball(x, -.14, 1.22, .3, jm, scale=(.62, .3, 1.15), lumpy=.1)
            for s in (-1, 1):
                o = ball(x + s * .19, -.15, 1.18, .22, jm, scale=(.3, .34, 1.25)); o.rotation_euler = (0, s * -.12, 0)
        else:
            tube([(x - .03, -.13, 1.5), (x, -.15, 1.63), (x + .03, -.13, 1.5)], .006, '#fff6e0')
            ball(x, -.14, 1.33, .17, mat(c, .95, noise=.12), scale=(.8, .5, 1.1), lumpy=.18); box(x, -.235, 1.3, .1, .012, .05, '#fff6e0', .004)
    box(0, -.2, .3, 4.3, .34, .045, mat('#c98746', wood=True), .012)
    for x in (-2.1, -.7, .7, 2.1):
        box(x, -.2, 0, .05, .3, .3, mat('#a5642f', wood=True), .01)
    for i, c in enumerate(('#e23b30', '#3f7fd1', '#ffb52e', '#5db04a', '#ff6f91', '#8a5fd0')):
        for s in (0, .11):
            ball(-1.8 + i * .66 + s, -.22, .045, .07, mat(c), scale=(.62, 1.4, .65), sub=3)


geist(stelle(garderobe, -.9, G, 0, 180))
geist(stelle(lambda: (box(0, -.03, 0, 2.0, .05, 1.05, mat('#b8763a', wood=True), .02), box(0, -.06, .06, 1.88, .01, .93, mat('#dfa863', 1, noise=.2, noise_scale=30), 0),
                      [drawing(-.72 + i % 4 * .48, -.066, .13 + i // 4 * .44, i * 3 + i // 4) for i in range(8)]), 2.55, G, 1.45, 180))


def wimpel():
    P = [(-3.8 + i * .38, -.12, 3.0 - .16 * math.sin((i % 7) / 7 * 3.14)) for i in range(21)]
    tube(P, .008, '#8a5a33')
    for i, p in enumerate(P[:-1]):
        prism([(-.11, 0), (.11, 0), (0, -.24)], .008, mat(['#ff6f5a', '#ffd23e', '#59b8e6', '#7cc65c', '#f08aa8'][i % 5]), (p[0] + .19, p[1], p[2] - .01))


geist(stelle(wimpel, 0, G, 0, 180))
for x, y in ((-1.6, .2), (1.6, .2)):
    geist(cyl(x, y, 2.95, .012, .35, '#fff8ee'), ball(x, y, 2.86, .2, mat('#fff3d2', .5, emit=.35), scale=(1, 1, .7)))

light_room(sun=(50, 0, -32), power=1.9, ambient=.54, fill=55, h=3.0, y=0)
sunpatch([(-.6, 1.35, .75, 2.65), (1.35, 1.35, 2.65, 2.65)], -W / 2, 4.2, 33, slant=-.2, lim=W / 2 - .3)
camera((2.6, -3.05, 1.75), (-1.0, 1.3, 1.05), 26)
render('e14_klasse', 'a', {'mitte': (0, .1, 0), 'du': (.42, -1.72, 0), 'jule': (-.42, -1.72, 0), 'brandt': (-.35, 2.78, 0), 'pult': (-.35, 2.1, .77), 'tisch': (0, -1.1, .705)}, exposure=.08)
