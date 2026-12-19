import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 12-14 (Handschellen), 20-22 (Zigarette zwischen zwei Fingern), 246-258 (Klappe Zelle 24, Miso-Suppe, rostende Nägel): Nahaufnahme-Requisiten als 3D mit echten Fingern."""
HAUT = '#f4dcc4'; AERMEL = '#b8560e'


def arm(name, pos, rotz, seite, curl=18, zeigen=False, aermel=AERMEL, rotx=-80):
    g = grp(name, pos, rotz)
    cyl(name + '_unterarm', (0, .75, .0), .055, 1.5, M(aermel, .9), r2=.07, rot=(90, 0, 0), parent=g, verts=10)
    cyl(name + '_hgelenk', (0, .12, 0), .042, .1, M(HAUT, .7), rot=(90, 0, 0), parent=g, verts=8)
    hand(name + '_hand', (0, 0, 0), seite, M(HAUT, .7), curl=curl, parent=g, rot=(rotx, 0, 0), skala=1.8, zeigen=zeigen)
    return g


def bau():
    box('hintergrund', (0, 6, 1), (6, .1, 4), M('#3a2a20', .9))
    eisen = M('#34363c', .45, metal=.8)
    # (1) Handschellen: zwei Hände aufwärts, Kette dazwischen
    arm('a1', (-.28, 0, 0), 0, 1, curl=10); arm('a2', (.28, 0, 0), 0, -1, curl=10)
    for s, x in (('l', -.28), ('r', .28)):
        cyl('schelle_' + s, (x, .12, 0), .07, .09, eisen, rot=(90, 0, 0), verts=14)
    for i in range(5): box(f'glied{i}', (-.16 + i * .08, .1 + (i % 2) * .01, -.1 - .04 * math.sin(i / 4 * 3.14)), (.09, .02, .03), eisen, bevel=.008)
    META['handschellen'] = 'Szene: Hände mit Schellen (Satz 12-13). Kette baumelt.'
    # (2) Zigarette zwischen zwei Fingern (zweite Gruppe weiter rechts)
    g = arm('a3', (2.6, 0, 0), 20, 1, curl=20, zeigen=True, aermel='#1e2230')
    cyl('zigarette', (2.6 + .02, -.14, .19), .008, .22, M('#f4f0e6', .8), verts=8, rot=(-62, 0, 20)); cyl('glut', (2.6 + .04, -.26, .27), .009, .012, M('#ff7a2a', emit=3, name='glut'), verts=6, rot=(-62, 0, 20))
    rauch = sph('rauch1', (2.6 + .06, -.3, .4), .04, M('#cfcfd2', .5, alpha=.25), scale=(1, 1, 3), seg=6); anim(rauch, 'rise', hoehe=.8, sekunden=3)
    lampe('glut_l', (2.6 + .04, -.26, .27), '#ff7a2a', 6, .01)
    # (3) Klappe Zelle 24: Türausschnitt mit Gitterstäben, Nägel, Suppenschale
    k = grp('klappe24', (-3, 0, 0))
    box('k_tuer', (0, 0, 1), (1.6, .1, 2.0), M('#5a4128', .85), parent=k); box('k_rahmen', (0, -.06, 1.1), (.64, .04, .44), eisen, parent=k); box('k_loch', (0, 0, 1.1), (.5, .2, .3), M('#0c0a09'), parent=k)
    for b in range(5):
        st = box(f'k_stab{b}', (-.2 + b * .1, -.09, 1.1), (.02, .04, .32), M('#555a60', .5, metal=.7), parent=k)
    for b in range(5):
        for z in (1.28, .92): n = cyl(f'k_nagel{b}{z}', (-.2 + b * .1, -.11, z), .012, .02, M('#8a4a22', 1.0), rot=(90, 0, 0), verts=6, parent=k); anim(n, 'hinweis', text='rostet durch Misosalz, löst sich')
    cyl('k_schale', (-3 + .5, -.5, .8), .11, .07, M('#e6dfd0', .5), r2=.14, verts=12); cyl('k_suppe', (-3 + .5, -.5, .84), .1, .01, M('#b08a4a', .3), verts=12)
    sun_probe('#ffd9a0', 2.4, (50, 10, 30)); himmel('#2a2018')
    META['notiz'] = 'Drei Requisiten-Gruppen nebeneinander: Handschellen (x=0), Zigarette (x=2.6), Klappe Zelle 24 (x=-3). Kameras je Gruppe nehmen.'
bauen('25_requisiten_haende', ((0, -2.4, .95), (0, 0, .2), 36), '#2a2018', bau, cam2=((2.6, -2.2, .9), (2.6, -.1, .25), 36))
