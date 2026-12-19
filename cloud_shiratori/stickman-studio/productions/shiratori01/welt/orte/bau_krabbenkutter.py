import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 32: Krabbenkutter auf eisigem Meer vor Russland – Rumpf, Kajüte mit Lichtern, Mast, Ladebaum, Krabbenkörbe, Treibeis, Nebel."""
def bau():
    meer = box('meer', (0, 0, -.3), (400, 400, .6), M('#34505c', .25)); 
    sk = M('#1d2a30', .6); rot = M('#a8322b', .6); wei = M('#e6e8ea', .7)
    # Rumpf (Spitzbug aus Prisma)
    v = [(-2.6, -6, 0), (2.6, -6, 0), (2.6, 6, 0), (-2.6, 6, 0), (-2.6, -6, 2.3), (2.6, -6, 2.3), (2.6, 6, 2.3), (-2.6, 6, 2.3), (0, -11, 2.3), (0, -11, 0)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (3, 0, 4, 7), (1, 2, 6, 5)]
    poly('rumpf', [(-2.6, 5.5, 0), (2.6, 5.5, 0), (2.6, -5, 0), (-2.6, -5, 0), (-2.9, 5.5, 2.4), (2.9, 5.5, 2.4), (2.9, -5, 2.4), (-2.9, -5, 2.4), (0, -10.5, 2.6), (0, -10, 0)],
         [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (3, 7, 6, 2), (3, 0, 4, 7), (1, 2, 6, 5), (3, 8, 7), (2, 6, 8), (3, 9, 8), (2, 8, 9), (3, 2, 9)], sk, loc=(0, 0, .0))
    box('wasserlinie', (0, .25, .65), (5.8, 11, .35), rot_m := rot, bevel=.02)
    box('reling_l', (-2.8, 0, 2.95), (.06, 10, .06), M('#cfd2d4')); box('reling_r', (2.8, 0, 2.95), (.06, 10, .06), M('#cfd2d4'))
    box('deck', (0, .5, 2.4), (5.4, 10, .1), M('#6b5a46', .9))
    box('kajuete', (0, 3.0, 3.6), (4.2, 3.6, 2.4), wei, bevel=.05); box('kajuete_dach', (0, 3.0, 4.9), (4.4, 3.8, .15), rot); box('bruecke', (0, 2.4, 5.4), (3.2, 2.2, 1.2), wei, bevel=.05)
    for i in range(4): box(f'bullauge{i}', (-1.5 + i, 1.18, 3.9), (.55, .04, .55), M('#ffc66a', emit=1.4, name='fe'))
    for i in range(3): box(f'bruecke_f{i}', (-1 + i, 1.29, 5.5), (.8, .04, .6), M('#ffd98a', emit=1.2, name='fe'))
    lampe('bruecke_l', (0, 1.2, 5.5), '#ffd98a', 40, .1); lampe('mast_l', (0, -2.0, 8.6), '#ffe0a0', 30, .12)
    box('schornstein', (0, 4.2, 6.2), (.9, .9, 1.6), M('#2a2a2e')); box('s_streifen', (0, 4.2, 6.5), (.95, .95, .3), rot)
    cyl('mast', (0, -2.0, 5.5), .14, 7, M('#4a4036'), verts=8); box('mast_quer', (0, -2.0, 7.2), (3.2, .1, .1), M('#4a4036'))
    box('ladebaum', (-1.2, -4.0, 5.0), (.12, .12, 5.5), M('#4a4036'), rot=(0, 35, 0)); cyl('winde', (0, -3.3, 3.0), .5, .6, M('#3a3a3e'), verts=10)
    for i in range(6): box(f'korb{i}', (-1.6 + (i % 3) * 1.6, -2.8 - (i // 3) * 1.1, 3.0), (1.1, .9, .6), M('#a58a60', .9)); 
    for i in range(5): sph(f'boje{i}', (2.4, 4.8 - i * 1.2, 2.9), .22, M('#c0302a', .6), seg=7)
    rn = [(-12, 20), (16, 12), (-18, -14), (22, -8), (-6, 34), (9, -26), (-26, 6)]
    for i, (x, y) in enumerate(rn):
        e = box(f'eisscholle{i}', (x, y, .1), (random.Random(i).uniform(4, 9), random.Random(i + 9).uniform(4, 9), .5), M('#e8f0f4', .8), rot=(0, 0, i * 27), bevel=.15); anim(e, 'bob', hoehe=.12, sekunden=4 + i * .5)
    for i in range(8): box(f'scholle_k{i}', (random.Random(i).uniform(-30, 30), random.Random(i + 3).uniform(-30, 30), .08), (1.6, 1.4, .3), M('#e8f0f4', .8), bevel=.1)
    sg = grp('schiff_wippt', (0, 0, 0))
    npc('doerfler', (0.5, -2.5, 2.45), 'walk', weg=[(0.5, -2.5, 2.45), (-1, 0, 2.45)], tempo=.5, notiz='Seemann in gelbem Ölzeug (Figur mit gelbem Mantel einfärben), zieht Korb')
    npc('bauer', (-1.0, -4.5, 2.45), 'idle', notiz='Seemann an der Winde'); npc('shiratori', (1.2, -3.0, 2.45), 'walk', weg=[(1.2, -3.0, 2.45), (1.2, 0, 2.45)], tempo=.4, notiz='junger Shiratori, Arbeit an Deck')
    wolken_schnee_hinweis(500, 'quer')
    sun_probe('#b9c8e6', 2.0, (55, 20, 60)); himmel('#8a98a4', nebel=('#9aa8b0', 50, 160))
    META['notiz'] = 'Schiff wippt: Knoten anim_schiff_wippt (Three.js: kleine Rollbewegung); Eisschollen anim_bob.'
    anim(sg, 'rotate', achse='x', grad_pro_s=0, hinweis='leichtes Rollen ±2°, 6 s')
bauen('10_krabbenkutter', ((-15, -24, 7.0), (0, 0, 3.5), 30), '#8a98a4', bau, cam2=((5.5, -2.0, 4.8), (0, -4, 3), 36))
