import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 304, 371-381: Gerichtssaal Sapporo – Richterbank erhöht, Holztäfelung, Wappen, Zeugenstand, Anklagebank, Zuschauerbänke, hohe Fenster, Balkendecke."""
def bau():
    boden('boden', 14, 18, '#5a3e28', rough=.7)
    wand = M('#8a7a62', .95); box('wand_h', (0, 9, 3.2), (14, .3, 6.4), wand); box('wand_l', (-7, 0, 3.2), (.3, 18, 6.4), wand); box('wand_r', (7, 0, 3.2), (.3, 18, 6.4), wand); box('wand_v', (0, -9, 3.2), (14, .3, 6.4), wand)
    box('taefel_h', (0, 8.8, 1.2), (14, .1, 2.4), M('#4a3322', .7)); box('taefel_l', (-6.85, 0, 1.2), (.1, 18, 2.4), M('#4a3322', .7)); box('taefel_r', (6.85, 0, 1.2), (.1, 18, 2.4), M('#4a3322', .7))
    box('decke', (0, 0, 6.5), (14.4, 18.4, .2), M('#3a2d22'))
    for i in range(6): box(f'balken{i}', (0, -8 + i * 3.2, 6.2), (14, .35, .45), M(HOLZ_D))
    for sx in (-1, 1):
        for k in range(3): fenster(f'hf{sx}{k}', (sx * 6.82, -5 + k * 5, 3.9), 1.2, 2.6, '#cfe0ff', 1.6, rotz=90, kreuz=True)
    box('richterpodest', (0, 7.4, .5), (6, 2, 1.0), M('#5a3e28', .7), bevel=.03); box('richterbank', (0, 7.9, 1.55), (5.2, .5, 1.1), M('#4a3322', .6), bevel=.03)
    for i in range(3): stuhl(f'richterstuhl{i}', (-1.4 + i * 1.4, 7.1, 1.0), '#3a2a1c', 180, h=.5)
    cyl('wappen', (0, 8.78, 4.0), .9, .1, M('#c9a24a', .4, metal=.5), rot=(90, 0, 0), verts=16); cyl('wappen_i', (0, 8.72, 4.0), .6, .06, M('#8a2f2a', .6), rot=(90, 0, 0), verts=16)
    box('zeugenstand', (-4, 3, .5), (1.6, 1.2, 1.0), M('#5a3e28'), bevel=.03); box('anklagebank', (3.5, 2, .45), (2.6, 1.6, .9), M('#5a3e28'), bevel=.03); box('gitter_a', (3.5, 1.2, 1.3), (2.6, .05, .9), M('#3a3a40', .5, metal=.6))
    for k in range(4):
        for sx in (-1, 1): bank(f'zuschauer{sx}{k}', (sx * 3.2, -2.4 - k * 1.7, 0), 3.8, '#5a3e28', 0)
    tisch('staatsanwalt', (-3.5, 0.5, 0), 2.2, 1.0, .8, '#5a3e28'); tisch('anwalt', (3.5, -1.4, 0), 2.2, 1.0, .8, '#5a3e28')
    for i in range(3): lampe(f'kron{i}', (-3 + i * 3, 1, 5.4), '#ffe0a8', 40, .15); cyl(f'kron_s{i}', (-3 + i * 3, 1, 5.9), .02, 1.0, M('#2a2a2e'), verts=4)
    npc('richter', (0, 7.9, 1.0), 'idle', dreh=180, notiz='auf dem Podest'); npc('waerter', (2.8, 2.3, 0), 'idle', dreh=0, notiz='Wärter an der Anklagebank'); npc('shiratori', (3.5, 2.0, 0), 'sit', notiz='sitzt auf der Anklagebank (Todesurteil / später 20 Jahre)')
    himmel('#3a3026'); sun_probe('#cfe0ff', 1.4, (45, 70, 40))
bauen('22_gericht', ((0, -8.4, 2.0), (0, 7, 1.8), 28), '#3a3026', bau, cam2=((-6, -6, 2.4), (2, 5, 1.4), 30))
