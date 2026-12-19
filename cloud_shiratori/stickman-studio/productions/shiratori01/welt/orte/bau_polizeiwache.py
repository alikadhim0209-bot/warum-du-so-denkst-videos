import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 47-52: Polizeiwache – grün-graue Wand, Wanduhr, Tisch mit Papieren/Stempel (RAUB · MORD / GESTÄNDNIS), zwei Polizisten, Fenster nachts."""
def bau():
    boden('boden', 9, 7, '#6b5038', rough=.9)
    wand = M('#8fa08a', .95); box('wand_h', (0, 3.5, 1.6), (9, .2, 3.2), wand); box('sockel', (0, 3.38, .55), (9, .05, 1.1), M('#5d6a58', .95)); box('wand_l', (-4.5, 0, 1.6), (.2, 7, 3.2), wand); box('wand_r', (4.5, 0, 1.6), (.2, 7, 3.2), wand)
    box('decke', (0, 0, 3.25), (9.2, 7.2, .15), M('#c8c4b0'))
    fenster('fenster', (-2.6, 3.38, 2.0), 1.6, 1.3, '#16224a', 0, kreuz=True)
    cyl('uhr', (1.0, 3.35, 2.4), .35, .05, M('#efe9d8', .6), rot=(90, 0, 0), verts=24); cyl('uhr_r', (1.0, 3.37, 2.4), .39, .04, M('#2a2018'), rot=(90, 0, 0), verts=24)
    pm = grp('uhr_zeiger', (1.0, 3.3, 2.4)); box('zm', (0, 0, .14), (.025, .015, .28), M('#15110e'), parent=pm); anim(pm, 'rotate', achse='y', grad_pro_s=-6)
    box('tafel', (3.0, 3.38, 2.2), (1.8, .06, 1.0), M('#202a52', .9)); box('rotes_blatt', (-4.35, 1.0, 2.4), (.04, .5, .65), M('#b9402f', .8))
    tisch('tisch', (0, 0, 0), 3.4, 1.5, .78, '#5a3d24'); box('papier', (-.5, 0, .79), (.5, .7, .008), M('#efe8d4', .9), rot=(0, 0, 8)); box('papier2', (.4, -.1, .8), (.6, .8, .008), M('#f4ecd8', .9), rot=(0, 0, -5))
    box('stempel', (.55, .2, .86), (.09, .09, .14), M('#3a2a22')); box('siegel', (.55, .2, .8), (.1, .1, .004), M('#c0302a')); box('lampe_tisch', (-1.2, .5, .9), (.15, .15, .22), M('#2a4a3a', .5)); lampe('tischlampe', (-1.2, .5, 1.15), '#ffd790', 22, .08)
    for i, x in enumerate((-1.5, 0, 1.5)): stuhl(f'stuhl{i}', (x, -1.1 if i == 1 else 1.2, 0), HOLZ, 0 if i == 1 else 180)
    lampe('decke_l', (0, 0, 3.0), '#ffe9c0', 45, .14); box('lampenschirm', (0, 0, 3.12), (.6, .6, .1), M('#e8e2d0'), parent=None)
    npc('polizist', (-2.1, 1.4, 0), 'idle', dreh=0, notiz='steht links'); npc('polizist', (2.1, 1.4, 0), 'idle'); npc('shiratori', (0, -1.1, 0), 'sit', notiz='sitzt am Tisch, schlägt ihm das Geständnis aus ihm heraus')
    himmel('#20281c'); sun_probe('#ffe9c8', .7, (60, 0, 0))
bauen('13_polizeiwache', ((0, -4.2, 1.5), (0, 2, 1.2), 32), '#20281c', bau, cam2=((3.5, -3, 2.2), (0, 1, 1.2), 30))
