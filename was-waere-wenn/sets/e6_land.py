"""Nasse Landstrasse bei Nacht (Folge 6): sehr leer. Strasse quer zur Kamera, y .2..6.6, das Dreirad (Requisit) faehrt auf y 1.9 von links nach rechts.
Regen und Lichtkegel kommen in 2D dazu, der Asphalt spiegelt. Ansicht: n."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e6_haus_bau as H6
from e6_g2hilfe import ansichten


def pfosten(x, y, s):
    box(x, y, 0, .13, .13, 1.0, mat('#eef1fa', .6), .035); box(x, y, .66, .136, .136, .2, mat('#2b2f45', .6), .01); box(x, y + s * .072, .7, .06, .012, .12, mat('#ffd98a', .3, emit=1.0), .004)


def land():
    terrain(260, 200, mat('#3f6e58', .95, noise=.35, noise_scale=.6, color2='#345c58'), y=60, z=-.16, amp=.35, scale=.12, res=90)
    box(0, 3.4, -.1, 260, 7.2, .1, mat('#4a5478', .95, noise=.2, noise_scale=1.2), 0)               # Bankett
    box(0, 3.4, -.08, 260, 6.5, .09, mat('#465076', .1, noise=.4, color2='#333c60', noise_scale=.7, bump=.04), 0)
    for i in range(44):
        box(-66 + i * 3, 3.4, .0101, 1.6, .13, .004, mat('#dfe4f2', .35), 0)
    for y in (.45, 6.35):
        box(0, y, .0101, 260, .13, .004, mat('#dfe4f2', .35), 0)
    for i in range(16):
        pfosten(-60 + i * 8 + 2.5, -.35, -1); pfosten(-60 + i * 8 + 2.5, 7.15, -1)
    for x, y, rx, ry in ((-6, 1.3, 1.7, .4), (3.2, .95, 1.2, .28), (9, 2.6, 1.6, .35), (-2.4, 5.2, 1.8, .4), (6, 5.4, 1.4, .3), (-12, 2.8, 1.5, .35)):   # Pfuetzen
        o = cyl(x, y, .0102, 1, .003, mat('#5a6aa4', .02, .0), seg=48); o.scale = (rx, ry, 1)
    for i, (x, y, rx, ry) in enumerate(((-7, -3.0, 5.2, .42), (4.5, -2.7, 4.4, .36), (15, -3.1, 5, .4), (-17, -2.7, 4.5, .36))):    # Wasser im Strassengraben
        o = cyl(x, y, .0, 1, .012, mat('#5a6aa4', .02), seg=48); o.scale = (rx, ry, 1)
    grass(-16, -8, 16, -.6, 2600, '#4f8a66', .16); grass(-20, 7.3, 20, 12, 1500, '#4a8262', .2)
    for x, y, h in ((-15, 11, 7.5), (-8.8, 12.5, 6.6), (12.5, 11.5, 7.2), (21, 12, 7.8), (-26, 12, 7.4), (31, 12.5, 7)):
        tree(x, y, h, '#457f5c', s=1.25)
    for x, y, h in ((-40, 60, 8), (-34, 62, 7), (26, 66, 8), (33, 64, 9), (40, 66, 7)):
        tree(x, y, h, '#3b6a5c', s=1.6)
    for ang, w, h, c in ((62, 60, 12, '#34577a'), (92, 75, 9, '#3a5f84'), (120, 60, 13, '#34577a')):
        H6.hill(ang, 150, w, h, c, lump=.2)
    # ein einziger Hof weit hinten, ein Fenster hell
    H6.gruppe(lambda: (house(0, 0, 7, 6, 4.4, '#8a7a9a', '#5a4a6e', 0, 1, 2, True, '#6a6a8a'), box(-1.7, -3.05, 1.4, .9, .05, .9, mat('#ffd98a', .5, emit=1.3), 0)), 9.5, 58, -.1)


for ANS in ansichten('n'):
    reset(5)
    land()
    light_day()
    nacht(mond=2.3, himmel=('#26316e', '#6f7fb8'), amb=.85, rot=(58, 0, 24))
    bl._sun((72, 0, 180), 2.0, '#a9b8ee', 4)                                        # Schimmer von hinten: Glanz auf dem Asphalt
    camera((0, -16, 2.6), (0, 2, 1.2), 30)
    render('e6_land', ANS, {'fahrt': (0, 1.9, .01), 'links': (-9, 1.9, .01), 'rechts': (9, 1.9, .01), 'vorne': (0, -2, 0)}, exposure=.1)
