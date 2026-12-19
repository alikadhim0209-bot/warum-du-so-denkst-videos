import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 36: Spieltisch von oben (Glücksspiel) – Tuch, Holzschale/Scheibe, Münzen mit Loch, Karten-Plättchen, Hände mit echten Fingern am Tisch."""
def bau():
    box('tisch', (0, 0, -.05), (3.4, 4.2, .1), M('#6d4f30', .8)); box('tuch', (0, 0, .01), (3.0, 3.8, .02), M('#e8dfc6', .95))
    cyl('schale_rand', (0, 0, .06), .55, .1, M('#c9a24a', .4, metal=.4), verts=20); cyl('schale_mitte', (0, 0, .075), .35, .08, M('#a98238', .4, metal=.4), verts=20); cyl('schale_nabe', (0, 0, .13), .1, .06, M('#c9a24a', .3, metal=.5), verts=14)
    rnd = random.Random(4); gold = M('#c9a24a', .35, metal=.6)
    for i in range(46):
        a = rnd.uniform(0, 6.28); r = rnd.uniform(.7, 1.6); x, y = math.cos(a) * r, math.sin(a) * r * 1.2
        c = cyl(f'muenze{i}', (x, y, .02 + (i % 3) * .008), .075, .014, gold, verts=14, rot=(rnd.uniform(-8, 8), rnd.uniform(-8, 8), 0))
        box(f'loch{i}', (x, y, .035 + (i % 3) * .008), (.028, .028, .004), M('#2a2218'))
    for i in range(8): box(f'plaettchen{i}', (rnd.uniform(.4, 1.3), rnd.uniform(-1.6, -.6) + i * .05, .03), (.2, .32, .02), M('#efe7d2', .8), rot=(0, 0, rnd.uniform(-30, 30))); box(f'plp{i}', (0, 0, .045), (.05, .05, .004), M('#c0302a'))
    # Arme + Hände (mehrere Spieler): Unterarm mit Ärmel, Handgelenk, Hand mit 14 Fingergliedern, flach auf dem Tisch
    def arm(name, ziel, von_grad, seite, farbe, curl=14):
        g = grp(name, ziel, von_grad)
        cyl(name + '_unterarm', (0, 1.0, .14), .06, 1.6, M(farbe, .9), r2=.075, rot=(90, 0, 0), parent=g, verts=10)
        cyl(name + '_hgelenk', (0, .2, .1), .046, .12, M('#f0d2b8', .7), rot=(90, 0, 0), parent=g, verts=8)
        hh = hand(name + '_hand', (0, 0, .1), seite, M('#f0d2b8', .7), curl=curl, parent=g, rot=(-80, 0, 0), skala=1.7)
        return g
    arm('arm_a', (-.3, 1.4, 0), 20, 1, '#3b4a63'); arm('arm_b', (.5, 1.5, 0), -5, -1, '#3b4a63', 30)
    arm('arm_c', (-1.4, -.3, 0), -80, 1, '#6a3a3a', 40); arm('arm_d', (1.3, -.5, 0), 75, -1, '#7a6a40')
    sun_probe('#ffe9c8', 2.6, (10, 0, 30)); himmel('#4a3a2a'); META['notiz'] = 'Draufsicht; Münzen/Plättchen werden eingesammelt (Hände animieren in Three.js).'
bauen('11_spieltisch', ((0, -.4, 3.2), (0, 0, 0), 38), '#4a3a2a', bau, cam2=((.2, -1.6, .9), (0, 0, 0), 40))
