import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 296-303: Feld des Bauern – gepflügte Reihen, Hütte, Werkzeuge, Scheunentor, Strohballen, Streit (Notwehr) – Tag, tiefe Sonne."""
def bau():
    boden('feld', 120, 100, '#6a5a3e', rough=1.0, loc=(0, 20))
    for i in range(26): box(f'furche{i}', (-30 + i * 2.4, 25, .1), (1.0, 70, .22), M('#53442f' if i % 2 else '#6e5c40', 1.0), bevel=.05)
    box('huette', (24, 8, 1.6), (6, 5, 3.2), M('#8a7458', .95)); giebel('hd', (24, 8, 3.2), 7, 6, 2, M('#6a5a40')); box('htuer', (24, 5.45, 1.1), (1.1, .1, 2.2), M('#3a2a1c'))
    for i in range(4): cyl(f'ballen{i}', (14 + i * 1.3, 14, .5), .5, 1.0, M('#c9ae6a', 1.0), verts=10, rot=(0, 90, 0))
    h = box('hacke', (-3, 4, 1.0), (.06, .06, 1.8), M(HOLZ_H), rot=(0, 15, 0)); box('hacke_k', (-3.35, 4, .15), (.35, .06, .12), M('#6a6e70', .5, metal=.6))
    box('forke_s', (-1, 6, 1.0), (.05, .05, 2.0), M(HOLZ_H), rot=(0, -10, 0))
    for i in range(6): cyl(f'vogel_s{i}', (random.Random(i).uniform(-10, 10), random.Random(i + 2).uniform(10, 30), 1.5), .04, 1, M('#222'), verts=4)
    box('vogelscheuche', (-14, 20, 1.2), (.08, .08, 2.4), M(HOLZ_H)); box('vs_arm', (-14, 20, 1.9), (1.6, .08, .08), M(HOLZ_H)); sph('vs_kopf', (-14, 20, 2.55), .2, M('#c9ae6a'), seg=7); cyl('vs_hut', (-14, 20, 2.72), .32, .06, M('#8a6a3a'), verts=10)
    wald((0, 70), 50, 50, 6, 10, 6); 
    for i in range(5): berg(f'b{i}', (-60 + i * 30, 100, 0), 40, 36 + (i % 2) * 14, '#6a7a94')
    npc('bauer', (-2, 8, 0), 'idle', notiz='hält Shiratori für einen Dieb, Kampf: zwei Figuren aufeinander zu (Animation in Three.js); Bauer fällt'); npc('shiratori', (2, 6, 0), 'idle')
    sun_probe('#ffcf98', 3.0, (22, 40, 70)); himmel('#e6c8a0', nebel=('#e6c8a0', 80, 240))
bauen('20_feld', ((0, -8, 2.4), (0, 16, 1.4), 30), '#e6c8a0', bau, cam2=((12, -4, 1.7), (-3, 8, 1.2), 30))
