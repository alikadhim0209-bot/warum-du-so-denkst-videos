import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 420-427: Museum Abashiri – Block 4 sauber und hell, Besucherweg, Vitrinen, unter dem Oberlicht die Figur von Shiratori, die hinausklettert; 'Er bricht immer noch aus.'"""
def bau():
    L = 30.0
    boden('boden', 5.2, L, '#9a7a56', rough=.6, loc=(0, 0))
    wand = M('#a08a6e', .9); box('wand_l', (-2.7, 0, 2.5), (.3, L, 5), wand); box('wand_r', (2.7, 0, 2.5), (.3, L, 5), wand); box('decke_l', (-1.65, 0, 5.25), (2.4, L, .25), M('#6b5238')); box('decke_r', (1.65, 0, 5.25), (2.4, L, .25), M('#6b5238'))
    glas = box('anim_glas', (0, 0, 5.3), (.9, L, .08), M('#cfe0ff', emit=1.2, name='oberlicht_glas', alpha=.8))
    for i in range(int(L / 1.2)): box(f'ol{i}', (0, -L / 2 + i * 1.2, 5.28), (1.1, .07, .1), M(HOLZ_D))
    for i in range(int(L / 3)): box(f'tr{i}', (0, -L / 2 + 1.5 + i * 3, 5.0), (5.6, .22, .3), M(HOLZ_D))
    for k in range(9):
        y = -L / 2 + 3 + k * 3.2
        for side in (-1, 1):
            g = grp(f'zelle{side}{k}', (side * 2.52, y, 0), -90 * side)
            box(f't{side}{k}', (0, 0, 1.15), (1.1, .1, 2.3), M('#6a4c32', .85), bevel=.012, parent=g); box(f'kl{side}{k}', (0, -.06, 1.55), (.34, .03, .2), M('#1b1b1e'), parent=g)
            for b in range(3): box(f'gt{side}{k}{b}', (-.1 + b * .1, -.08, 1.55), (.012, .02, .2), M('#3a3a40', .5, metal=.7), parent=g)
        if k % 2 == 0: lampe(f'lamp{k}', (0, y + 1.5, 4.6), '#ffe0b0', 22, .1)
    # Vitrinen + Infotafel
    for k in range(3): box(f'vitrine{k}', (1.9, -8 + k * 6, .6), (.7, 1.6, 1.2), M('#b9d0e6', .05, alpha=.4)); box(f'vit_f{k}', (1.9, -8 + k * 6, .25), (.8, 1.7, .5), M('#3a2a1c'))
    box('info', (-2.45, -6, 1.5), (.04, 1.6, 1.0), M('#e9e0c8', .9)); text('info_t', 'ABASHIRI', (-2.42, -6, 1.7), .22, M('#1b1612'), rot=(90, 0, 90))
    # Figur unterm Oberlicht (Statue, klettert hinaus) – dunkles Material (Figur wird in Three.js geklont und dunkel getönt)
    box('leiter_hinweis', (0, 3, 4.6), (.02, .02, .02), M('#000'))
    npc('shiratori', (0, 3.0, 4.05), 'hands_up', notiz='Museumsfigur an der Decke von Block 4, klettert durch das Oberlicht hinaus (Pose hands_up / brace, grau-bronzen tönen, an der Decke hängend: Figur auf den Kopf stellen / Rotation 180° um X und an Deckenbalken)')
    npc('doerfler', (0, -8, 0), 'walk', weg=[(0, -12, 0), (0, 8, 0)], tempo=.45, notiz='Besucher'); npc('frau', (.8, -4, 0), 'idle', dreh=180, notiz='Besucherin schaut hoch')
    himmel('#4a4034', nebel=('#4a4034', 18, 55)); sun_probe('#cfe0ff', 1.0, (60, 0, 0))
bauen('24_museum_block4', ((0, -14, 1.7), (0, 3, 4.1), 24), '#4a4034', bau, cam2=((0.3, -1.5, 1.7), (0, 3, 4.6), 30))
