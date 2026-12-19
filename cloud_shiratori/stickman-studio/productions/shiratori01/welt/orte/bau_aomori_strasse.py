import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 23-26: Aomori – lange Einkaufsstraße im Schnee in der Dämmerung, Holzläden mit Laternen, Masten mit Draht, Berge am Ende, viele Menschen, Rikscha."""
def bau():
    boden('strasse', 16, 200, '#d9dfe8', rough=1.0, loc=(0, 40))
    for sx in (-1, 1):
        for k in range(10):
            y = -20 + k * 13.5; w = 9 + (k % 3) * 1.5; h = 3.4 + (k % 2) * .5
            g = haus_jp(f'laden{sx}{k}', (sx * (8.5 + w / 2 + 2), y, 0), w, 10, h, wand=['#c9b896', '#b8a07c', '#c4b49a'][k % 3], holz=HOLZ, dach=['#4d5262', '#5a4a46', '#44505a'][k % 3], rotz=90 * -sx, stockwerke=1 + (k % 2), balkon=(k % 3 == 0))
            # Vordach, Noren, Laternen, Schild
            box(f'vordach{sx}{k}', (sx * (8.0), y, 3.0), (1.6, w * .9, .1), M(HOLZ_D), rot=(0, 0, 0))
            for j in range(3): box(f'noren{sx}{k}{j}', (sx * 7.4, y - w * .25 + j * w * .25, 2.3), (.05, w * .2, .9), M(['#2e4a68', '#8a2f2a', '#3a3f4a'][(k + j) % 3], .9))
            laterne_papier(f'lat{sx}{k}', (sx * 7.3, y + w * .1, 2.9), .2, '#c0302a' if k % 2 else '#e0a43a')
            box(f'schild{sx}{k}', (sx * 7.6, y, 3.8), (.08, 1.6, .7), M('#e9e0c8', .8))
    for k in range(10): mast(f'mast{k}', (-7.4 if k % 2 else 7.4, -15 + k * 14), 7.5)
    for i in range(7): berg(f'berg{i}', (-60 + i * 22, 175, 0), 40, 38 + (i % 3) * 14, ['#5d6a82', '#6c7893', '#58637a'][i % 3])
    # Rikscha
    g = grp('rikscha', (2, 4, 0), 0); box('sitz', (0, 0, .75), (.9, 1.2, .7), M('#3a2a22'), parent=g); giebel('dach', (0, 0, 1.2), 1.1, 1.3, .35, M('#2a2018'), ueber=.1).parent = g
    for sx in (-1, 1): cyl(f'rad{sx}', (sx * .55, .3, .4), .4, .06, M('#222'), rot=(0, 90, 0), verts=14, parent=g)
    for sx in (-1, 1): box(f'deichsel{sx}', (sx * .4, -1.3, .6), (.04, 2.0, .04), M(HOLZ_H), parent=g)
    anim(g, 'loop_slide', achse='y', weg=-28, sekunden=40)
    figs = ['doerfler', 'frau', 'tante', 'bauer', 'kaufmannssohn', 'polizist']
    for i in range(16):
        x = -4.5 + (i % 5) * 2.2; y0 = -10 + i * 6; npc(figs[i % 6], (x, y0, 0), 'walk', weg=[(x, y0, 0), (x + (1.2 if i % 2 else -1.2), y0 + 10, 0)], tempo=.5 + (i % 3) * .1, notiz='Straßenleben, laufen/stehen')
    wolken_schnee_hinweis(700, 'sanft')
    sun_probe('#ffc9a0', 2.2, (70, 0, 70)); sun_probe('#9fb3e6', 1.0, (20, 0, 200)); himmel('#e0a98a', nebel=('#d8b8a8', 60, 220))
bauen('06_aomori_strasse', ((0, -26, 3.4), (0, 40, 5), 28), '#dba98c', bau, cam2=((-4, -4, 1.7), (6, 14, 3), 34))
