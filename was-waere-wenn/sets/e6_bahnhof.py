"""Bahnsteig bei Nacht (Folge 6): sets/bahnsteig.py, umgeraeumt. Ansicht n. Bahnsteig y -5.2..1.2 (Kante 1.2), Gleis dahinter.
Bank allein bei (0, .1) unter der einzigen kalten Lampe (.3, -.2, 3.2), Bahnhofsuhr auf Pfahl (1.9, .6, 2.9), dunkle Anzeigetafel (-2.1, .95)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bahnsteig.py')).read()
_s = _s[:_s.index('light_day(')]
for _a, _b in (("for x in (-9, -3, 3, 9):", "for x in (-11.5, -6.3, 5.4, 11):"),
               ("bench(-5.2, -1.6, 0, '#b5703a'); bench(4.6, -1.6, 0, '#b5703a')", "bench(0, .1, 0, '#b5703a')"),
               ("0, -.7, 2.28, 2.3", "-3.3, -.7, 2.28, 2.3"), ("text('GLEIS 2', 0, -.77", "text('GLEIS 2', -3.3, -.77"),
               ("tube([(s * .9, -.7, 2.88), (s * .9, -.7, 3.3)]", "tube([(-3.3 + s * .9, -.7, 2.88), (-3.3 + s * .9, -.7, 3.3)]"),
               ("for x in (-4.5, 6):\n    box(x, 1.02 - 3.7", "for x in (-7.5, 7.5):\n    box(x, 1.02 - 3.7"),
               ("cyl(2.6, -2.5, 0, .22, .75", "cyl(2.75, .35, 0, .19, .62"),
               ("'#3f7f78'); house(9, 15, 8, 6, 5.4, '#bfe0d4', '#c65a3a', 0, 2, 3)", "'#3f7f78', lit=.3); house(9, 15, 8, 6, 5.4, '#bfe0d4', '#c65a3a', 0, 2, 3, lit=.35)")):
    assert _s.count(_a) == 1, _a
    _s = _s.replace(_a, _b)
exec(compile(_s, 'bahnsteig.py', 'exec'), globals())
from e6_haus_bau import tupfen
NAME = 'e6_bahnhof'
dk, me = mat('#2f7f78', .5), mat('#3b3f55', .5)
# Bahnhofsuhr auf Pfahl, beidseitig lesbar, zeigt zwei Minuten vor zehn
ux, uy, uz = 1.9, .6, 2.9
cyl(ux, uy + .16, 0, .055, uz - .3, dk); cyl(ux, uy + .16, 0, .15, .12, dk, bevel=.02); tube([(ux, uy + .16, uz - .35), (ux, uy + .1, uz)], .05, dk)


def uhr(rot):
    a = math.radians(rot)
    P = lambda u, d, z: (ux + u * math.cos(a) + d * math.sin(a), uy + u * math.sin(a) - d * math.cos(a), uz + z)
    g = lambda d: d
    x, y, z = P(0, .075, 0)
    o = cyl(x, y, z, .33, .04, mat('#f4f6ff', .5, emit=.75), rot=(90, 0, rot)); o.location.z = z
    x, y, z = P(0, .06, 0)
    o = cyl(x, y, z, .38, .06, me, rot=(90, 0, rot), bevel=.01); o.location.z = z
    for i in range(12):
        w = i / 12 * 6.283
        x, y, z = P(math.sin(w) * .27, .1, math.cos(w) * .27)
        o = box(x, y, 0, .028 if i % 3 else .04, .008, .07, '#1c2140', 0, rot); o.location.z = z; o.rotation_euler = (0, w, a)
    for w, L, t in ((math.radians(299), .17, .035), (math.radians(348), .26, .024)):
        x, y, z = P(math.sin(w) * L * .42, .108, math.cos(w) * L * .42)
        o = box(x, y, 0, t, .01, L, '#1c2140', .003, rot); o.location.z = z; o.rotation_euler = (0, w, a)
    x, y, z = P(0, .115, 0); ball(x, y, z, .025, '#e2453a', scale=(1, .5, 1), sub=2)


uhr(-32); uhr(148)
# die eine Lampe: Bogen vom Dachrand nach vorn
tube([(.3, -.56, 3.36), (.3, -.45, 3.62), (.3, -.28, 3.62), (.3, -.2, 3.42)], .03, me)
cyl(.3, -.2, 3.2, .26, .2, mat('#49506b', .5), r2=.08, bevel=.01); ball(.3, -.2, 3.2, .13, mat('#e6f0ff', .4, emit=12), sub=3)
# dunkle Anzeigetafel auf zwei Beinen
tx, ty = -2.1, .95
for s in (-1, 1):
    cyl(tx + s * .55, ty, 0, .04, 2.3, dk); cyl(tx + s * .55, ty, 0, .1, .08, dk)
box(tx, ty, 1.5, 1.45, .16, .8, mat('#232840', .6), .04); box(tx, ty - .085, 1.57, 1.31, .012, .66, mat('#0d1022', .35), .004)
for i in range(4):
    box(tx, ty - .093, 1.72 + i * .14, 1.25, .004, .008, '#2b3154', 0)
box(tx + .5, ty - .094, 1.6, .16, .004, .04, mat('#e2453a', .5, emit=.4), 0)
# Fahrplankasten, Gepaeckkarre und Automat hinten auf dem Bahnsteig, damit nichts leer bleibt
cyl(4.4, .1, 0, .04, 1.9, dk); box(4.4, .02, 1.0, .85, .07, .95, mat('#2f56a8', .5), .03); box(4.4, -.02, 1.08, .72, .01, .78, '#cfd6e6', 0)
for i in range(7):
    box(4.4, -.03, 1.14 + i * .1, .6, .006, .03, '#5a6078', 0)
box(7.6, -1.9, 0, .95, .7, 1.95, mat('#c94a3a', .5), .05); box(7.5, -2.26, .75, .6, .02, 1.0, mat('#2a3356', .3, emit=.2), .01)
for i in range(3):
    for j in range(3):
        box(7.28 + i * .2, -2.275, .82 + j * .31, .11, .02, .2, mat(('#ffb52e', '#5fae9a', '#e2557a')[(i + j) % 3], .6, emit=.12), .01)
for x in (-14, 9.5):
    cyl(x, -.2, 0, .25, .5, '#8a5a3a', r2=.32); ball(x, -.2, .62, .36, mat('#4d9a3a', .9, noise=.2), lumpy=.35, sub=3); tupfen([(x + math.cos(k) * .3, -.2 + math.sin(k) * .3, .74 + .06 * (k % 3)) for k in range(6)], mat('#ff8a5c', .8), .06, 2)
# Signal am Gleis
cyl(15, 4.6, -1, .07, 4.6, me); box(15, 4.5, 2.9, .5, .2, 1.0, '#20243c', .05); ball(15, 4.36, 3.55, .11, mat('#ff5040', .4, emit=6), sub=3); ball(15, 4.36, 3.2, .11, '#1e4030', sub=3)
light_day()
nacht(mond=1.15, himmel=('#1a2258', '#4a5cae'), amb=.8, rot=(50, 0, 34))
point(.3, -.2, 3.02, 150, '#cfe0ff', .12)
point(9, 10.4, 2.4, 22, '#ffc27a', .3); point(-6, 9.6, 2.4, 22, '#ffc27a', .3)
for i in range(60):
    a, e = random.uniform(0, 6.28), random.uniform(.12, 1.0)
    ball(math.cos(a) * 150 * math.cos(e), math.sin(a) * 150 * math.cos(e), 150 * math.sin(e), random.uniform(.15, .34), mat('#ffffff', 1, emit=1.5), sub=1)
camera((-6.5, -5.5, 1.8), (.5, .6, 1.3), 26)
render('e6_bahnhof', 'n', {'bank': (0, .1, .45), 'kuchen': (.45, .1, .45), 'uhr': (ux, uy, uz), 'lampe': (.3, -.2, 3.2), 'vorbank': (0, -.7, 0), 'anzeige': (tx, ty - .1, 1.9), 'kante': (0, 1.1, 0)}, exposure=.35)
