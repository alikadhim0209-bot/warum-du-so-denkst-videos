import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 27: Hauszimmer – Altar mit Foto des Vaters (Relief), Kerze, Räucherstäbchen-Rauch, Tatami, Shoji-Fenster mit Mondlicht."""
def bau():
    boden('tatami', 7, 6, '#a9a572', rough=1.0)
    for i in range(3):
        for j in range(2): box(f'ta{i}{j}', (-2.0 + i * 2.0, -1.5 + j * 3.0, .02), (1.96, 2.96, .04), M('#a9a572', 1.0)); box(f'tr{i}{j}', (-2.0 + i * 2.0, -1.5 + j * 3.0, .045), (1.98, .05, .01), M('#2a2a22'))
    wand = M('#5e4a3a', .95); box('wand_h', (0, 3, 1.4), (7, .2, 2.8), wand); box('wand_l', (-3.5, 0, 1.4), (.2, 6, 2.8), wand); box('decke', (0, 0, 2.85), (7.2, 6.2, .15), M('#3a2d22'))
    box('wand_v', (0, -3, 1.4), (7, .2, 2.8), wand)
    # Shoji mit Mondlicht (rechts)
    for i in range(4): box(f'shoji{i}', (3.45, -1.8 + i * 1.2, 1.4), (.06, 1.15, 2.0), M('#d9dff0', emit=.6, name='shoji'), parent=None)
    for i in range(5):
        for j in range(5): box(f'sr{i}{j}', (3.42, -2.4 + i * 1.2, .4 + j * .5), (.04, .03, .03), M(HOLZ_D))
    lampe('mond', (3.0, 0, 1.6), '#9fb3e6', 30, .02, flackern=False)
    # Altar (Rückwand)
    box('altar', (0, 2.6, .55), (2.0, .7, 1.1), M('#3b2a1e', .8), bevel=.02); box('altar_platte', (0, 2.6, 1.12), (2.1, .8, .05), M('#2a1d14'))
    box('rahmen', (0, 2.82, 1.7), (.9, .06, 1.1), M('#25190f', .6), bevel=.03); box('glas', (0, 2.78, 1.7), (.78, .02, .98), M('#c8c0ae', .8))
    # Portrait-Relief
    sph('p_kopf', (0, 2.76, 1.82), .19, M('#9b9588', .9), scale=(1, .35, 1.2), seg=10); box('p_schulter', (0, 2.76, 1.4), (.6, .04, .3), M('#3b3a3c', .9), bevel=.05)
    box('p_haar', (0, 2.745, 1.98), (.3, .03, .1), M('#1b1b1c'), bevel=.03)
    kerze('kerze1', (.55, 2.5, 1.15), .16); kerze('kerze2', (-.55, 2.5, 1.15), .16)
    cyl('raeucher', (0, 2.45, 1.16), .08, .07, M('#6b6258', .5, metal=.5), verts=10); box('stab', (0, 2.45, 1.3), (.008, .008, .25), M('#6b3a2a'))
    rauch = sph('rauch', (0, 2.45, 1.55), .05, M('#c8c8c8', .5, alpha=.25), seg=6, scale=(1, 1, 2)); anim(rauch, 'rise', hoehe=.6, sekunden=3)
    box('kissen', (0, 1.2, .08), (.6, .6, .12), M('#6a3a3a', .9), bevel=.04)
    npc('tante', (0, 0.4, 0), 'idle', dreh=180, notiz='trauernd'); 
    himmel('#1a1612'); sun_probe('#9fb3e6', .6, (60, 40, 0))
bauen('08_haus_vater', ((0, -2.5, 1.45), (0, 2.8, 1.5), 30), '#1a1612', bau, cam2=((-1.2, 0.5, 1.2), (0.3, 2.8, 1.5), 36))
