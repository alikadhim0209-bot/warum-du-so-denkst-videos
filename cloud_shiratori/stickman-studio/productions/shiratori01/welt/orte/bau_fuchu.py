import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 394-405: Gefängnis Fuchu in Tokio – moderner roter Ziegelbau, Torhaus, gepflegter Hof mit Beeten, freundliche Wärter; 1961 Entlassung durchs offene Tor, Baustelle."""
def bau():
    boden('hof', 90, 70, '#a8a290', rough=1.0); boden('strasse', 40, 40, '#74767a', z=.0, dicke=.1, loc=(0, -38))
    box('torhaus', (0, 18, 4), (20, 6, 8), M('#8a4a3c', .95), bevel=.1); box('tor_ein', (0, 14.9, 2.4), (5.0, .3, 4.8), M('#0e0b0a')); box('tor_l', (-3.0, 14.7, 2.2), (.12, 1.6, 4.4), M('#2e2e32', .5, metal=.5), rot=(0, 0, -60)); box('tor_r', (3.0, 14.7, 2.2), (.12, 1.6, 4.4), M('#2e2e32', .5, metal=.5), rot=(0, 0, 60))
    giebel('torhaus_dach', (0, 18, 8), 20.6, 7, 2.2, M('#5a5f6a')); text('torschild', 'FUCHU', (0, 14.75, 6.6), .9, M('#e9e0c8'), rot=(90, 0, 0))
    mauer('hmauer_l', (-45, 15), (-10, 15), 5.5, '#8a4a3c', .8); mauer('hmauer_r', (10, 15), (45, 15), 5.5, '#8a4a3c', .8)
    for i in range(3): box(f'zellblock{i}', (-26 + i * 26, 34, 5), (18, 10, 10), M('#9a5a48', .95)); giebel(f'zb_d{i}', (-26 + i * 26, 34, 10), 19, 11, 2.4, M('#5a5f6a'))
    for i in range(3):
        for j in range(9): box(f'zbf{i}{j}', (-33 + i * 26 + j * 1.8, 28.95, 5.4), (.9, .06, 1.2), M('#c8d8ee', emit=.5, name='fensterhell'))
    for i in range(8): box(f'beet{i}', (-18 + i * 5, 8, .15), (3.5, 1.6, .3), M('#6a5a3e', 1.0)); box(f'beet_p{i}', (-18 + i * 5, 8, .4), (3.2, 1.3, .3), M(['#6f9a4a', '#e0a43a', '#c8604a'][i % 3], .95), bevel=.2)
    wald((0, -50), 50, 18, 5, 8, 2)
    npc('aufseher', (-5, 12, 0), 'idle', notiz='freundlicher Wärter, grüßt'); npc('kobayashi', (5, 12, 0), 'talk', notiz='spricht mit Shiratori wie mit einem Menschen'); npc('shiratori', (0, 10, 0), 'walk', weg=[(0, 10, 0), (0, -30, 0)], tempo=.55, notiz='1961 durch das Tor in die Freiheit (54 J.)')
    sun_probe('#fff0d4', 3.0, (45, 20, 55)); himmel('#a8c8e8', nebel=('#c0d8ec', 90, 280))
bauen('23_fuchu', ((8, -18, 2.6), (0, 14, 3.0), 30), '#a8c8e8', bau, cam2=((0, 3, 1.7), (0, 16, 3), 34))
