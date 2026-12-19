import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 285-293: verlassenes Bergwerk hoch in den Bergen, fast zwei Jahre allein – Stolleneingang mit Holzstützen, Loren-Gleis, Lore, Wald, Lagerfeuer, Hütte."""
def bau():
    boden('hang', 120, 100, '#7e8a76', rough=1.0, loc=(0, 20)); 
    berg('fels', (0, 50, 0), 40, 36, '#6a6f78', False); box('portal_l', (-2.2, 22, 2), (.5, .6, 4), M('#4a3626')); box('portal_r', (2.2, 22, 2), (.5, .6, 4), M('#4a3626')); box('portal_o', (0, 22, 4.2), (5.2, .6, .5), M('#4a3626'))
    box('stollen', (0, 23.5, 2), (4, 3, 4), M('#0a0908')); box('stein_l', (-5, 22.5, 2.5), (6, 2, 5), M('#6a6f78'), bevel=.3); box('stein_r', (5, 22.5, 2.5), (6, 2, 5), M('#6a6f78'), bevel=.3)
    for i in range(10): box(f'schwelle{i}', (0, 8 + i * 1.4, .05), (2.0, .25, .1), M('#4a3626'))
    for sx in (-.5, .5): box(f'schiene{sx}', (sx, 14.5, .13), (.06, 16, .06), M('#6b4a3a', .6, metal=.5))
    lore = grp('lore', (0, 10, 0)); box('lore_k', (0, 0, .6), (1.2, 1.6, .8), M('#6b3a2a', .7, metal=.4), parent=lore, bevel=.04)
    for sx, sy in ((-.55, -.5), (.55, -.5), (-.55, .5), (.55, .5)): cyl(f'lore_r{sx}{sy}', (sx, sy, .22), .2, .08, M('#2a2a2e'), rot=(0, 90, 0), verts=10, parent=lore)
    box('huette', (-12, 12, 1.5), (4.5, 3.5, 3), M('#5a4636', .95)); giebel('h_dach', (-12, 12, 3), 5.2, 4.2, 1.4, M('#3e3a34')); box('h_tuer', (-12, 10.2, 1.1), (1, .1, 2.2), M('#2a1d14'))
    wald((0, 10), 60, 110, 7, 14, 3, frei=lambda x, y: abs(x) < 8 and y > 4 and y < 28)
    # Lagerfeuer
    for i in range(6): cyl(f'holz{i}', (6 + math.cos(i) * .3, 8 + math.sin(i) * .3, .12), .06, .9, M('#3e2a1a'), verts=5, rot=(80, 0, i * 60))
    fl = cyl('feuer', (6, 8, .5), .25, .9, M('#ffa63a', emit=3.5, name='feuer'), r2=.02, verts=8); anim(fl, 'flicker', staerke=.3); lampe('feuer_licht', (6, 8, .9), '#ff9a3a', 90, .1)
    for i in range(5): box(f'beere{i}', (-8 + i * .3, 14, .3), (.2, .2, .2), M('#8a2f4a'))
    npc('shiratori', (5, 6.5, 0), 'sit', notiz='sitzt am Feuer, allein; später (Bart länger) – Bart-Variante: figur bart größer skalieren'); npc('doerfler', (30, -10, 0), 'idle', notiz='ferne Dörfler unten (optional)')
    sun_probe('#ffe2c8', 1.0, (35, 30, 20)); sun_probe('#8fa4d0', .8, (20, 0, 200)); himmel('#6a7488', nebel=('#7a8498', 30, 140))
bauen('18_bergwerk_wald', ((6, -6, 3.0), (0, 22, 2.4), 30), '#6a7488', bau, cam2=((-4, -4, 1.7), (6, 8, 1.0), 32))
