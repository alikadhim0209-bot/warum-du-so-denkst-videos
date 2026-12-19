import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 307-349: Zelle Sapporo – gepanzerte Decke (Platten + Nieten), lose Bodenbretter mit Erde darunter + Tunnelloch, Toiletteneimer, Essensschale, Waschbecken."""
def bau():
    st = M('#3d4047', .45, metal=.7)
    box('boden_erde', (0, 0, -.05), (4, 4, .1), M('#4b3a2a', 1.0))
    for i in range(10):
        b = box(f'bodenbrett{i}', (-1.0 + i * .22, 0, .03), (.2, 3.0, .05), M('#8a6a46', .85))
        if i == 4: b.location.z = .08; b.rotation_euler = (math.radians(6), 0, 0); anim(b, 'slide', achse='z', weg=.35, hinweis='Brett wird angehoben')
    box('tunnelloch', (.1, 0, -.02), (.5, .5, .06), M('#150f0a'))
    for sx in (-1, 1): box(f'wand{sx}', (sx * 2.0, 0, 1.5), (.2, 4.2, 3), M('#5c5750', .95))
    box('wand_h', (0, 2.1, 1.5), (4.2, .2, 3), M('#5c5750', .95)); box('wand_v', (0, -2.1, 1.5), (4.2, .2, 3), M('#5c5750', .95))
    for i in range(4): box(f'panzer{i}', (-1.5 + i * 1.0, 0, 3.05), (.96, 4.0, .12), st)
    for i in range(4):
        for j in range(6): sph(f'niete{i}{j}', (-1.5 + i * 1.0, -1.7 + j * .7, 2.97), .03, M('#555960', .4, metal=.8), seg=5)
    box('tuer', (0, -2.0, 1.1), (1.1, .1, 2.2), st); box('klappe', (0, -2.06, 1.6), (.4, .03, .22), M('#14110f'))
    box('pritsche', (1.4, .6, .28), (.8, 1.9, .08), M('#6d5a42')); box('decke_bett', (1.4, .6, .36), (.78, 1.8, .1), M('#697079', .95), bevel=.04)
    cyl('eimer', (1.5, -1.5, .2), .2, .4, M('#6b6e70', .5, metal=.6), r2=.24, verts=10)
    cyl('schale', (-.9, -1.2, .06), .12, .1, M('#a8a29a', .4, metal=.6), r2=.15, verts=10)
    box('becken', (-1.6, 1.7, .9), (.5, .35, .2), M('#cfd2d4', .3, metal=.4), bevel=.04); box('becken_f', (-1.6, 1.9, .45), (.1, .1, .9), M('#9b9ea1', .4, metal=.5))
    for c in range(7): sph(f'erde{c}', (.1 + random.Random(c).uniform(-.25, .25), random.Random(c + 4).uniform(-.25, .25), .03), .09, M('#4b3a2a', 1.0), scale=(1, 1, .45), seg=6)
    lampe('lampe', (0, 0, 2.7), '#ffc98a', 30, .1)
    # draußen: zwei Wärter-Stühle
    stuhl('w_stuhl1', (-.6, -3.0, 0), HOLZ, 180); stuhl('w_stuhl2', (.6, -3.0, 0), HOLZ, 180)
    npc('waerter', (-.6, -3.0, 0), 'sit', notiz='zwei Wärter bewachen gleichzeitig, schauen zur Decke'); npc('waerter', (.6, -3.0, 0), 'sit')
    npc('shiratori', (.0, 0.2, 0), 'crouch', notiz='hockt über dem Loch, gräbt mit der Essensschale')
    himmel('#14110f'); sun_probe('#c5cde8', .4, (80, 0, 0))
bauen('05_zelle_sapporo', ((1.5, -1.7, 2.1), (-.5, 1.0, .5), 28), '#14110f', bau, cam2=((0, -1.3, 2.7), (0, 1.0, 0), 30))
