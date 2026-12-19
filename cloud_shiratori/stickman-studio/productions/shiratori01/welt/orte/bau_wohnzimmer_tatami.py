import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 35: Tatami-Wohnzimmer mit roter Laterne – Shoji-Wand mit Gitter, niedriger Tisch mit Schale, Kissen, Fenster, Mann und Frau."""
def bau():
    for i in range(4):
        for j in range(3): box(f'ta{i}{j}', (-3 + i * 2.0, -2 + j * 2.0, .02), (1.96, 1.96, .04), M('#b5ad78', 1.0)); box(f'tr{i}{j}', (-3 + i * 2.0, -2 + j * 2.0, .045), (1.98, .04, .01), M('#2e2b20'))
    box('decke', (0, 0, 2.6), (9, 7, .15), M('#c8bfa8', .95))
    wand = M('#d8d0bc', .95)
    box('wand_h', (0, 3.5, 1.3), (9, .2, 2.6), wand)
    # Shoji-Gitterwand links: weiß + Gitter (wie Vorlage)
    box('shoji', (-4.5, 0, 1.3), (.08, 7, 2.6), M('#eae6da', .9))
    for i in range(8):
        box(f'sg_v{i}', (-4.44, -3 + i * .85, 1.3), (.04, .035, 2.6), M('#6b5a44'))
    for j in range(6): box(f'sg_h{j}', (-4.44, 0, .2 + j * .46), (.04, 7, .035), M('#6b5a44'))
    box('wand_r', (4.5, 0, 1.3), (.2, 7, 2.6), M('#b4a284', .95)); box('wand_v', (0, -3.5, 1.3), (9, .2, 2.6), wand)
    box('fenster_r', (4.38, 0, 1.4), (.04, 1.6, 1.2), M('#b9cff5', emit=.8, name='fenster'))
    tisch('chabudai', (1.3, 1.3, 0), 1.4, 1.0, .35, '#6b4a30')
    cyl('schale', (1.3, 1.3, .38), .12, .08, M('#e6dfd0', .5), r2=.14, verts=10); cyl('tee', (1.0, 1.4, .37), .05, .06, M('#d4c9b4'), verts=8)
    for (x, y) in ((.2, 1.3), (2.4, 1.3)): box(f'zabuton{x}', (x, y, .08), (.6, .6, .1), M('#6a3a3a', .95), bevel=.04)
    laterne_papier('rote_laterne', (-3.2, -1.0, 2.0), .26, '#c8302a'); cyl('lat_schnur', (-3.2, -1.0, 2.35), .008, .6, M('#222'), verts=4)
    box('schrank', (3.9, 2.6, .9), (.5, 1.6, 1.8), M('#5e4630', .85), bevel=.02)
    box('bild', (0, 3.38, 1.7), (1.2, .04, .7), M('#a8b4a0', .9)); box('bild_r', (0, 3.36, 1.7), (1.3, .05, .8), M('#4a3322'))
    npc('shiratori', (-1.8, -.5, 0), 'idle', dreh=0, notiz='blauer Anzug in der Vorlage; hier ziviler Mann'); npc('frau', (1.5, -1.5, 0), 'sit', notiz='sitzt am Tisch mit Schale')
    himmel('#d8d0c0'); sun_probe('#ffe9c8', 1.6, (55, 20, 35))
bauen('09_wohnzimmer_tatami', ((1.8, -3.25, 1.6), (-.8, 1.5, .8), 24), '#d8d0c0', bau, cam2=((-3.5, -3.0, 1.4), (-1, 3, 1.6), 30))
