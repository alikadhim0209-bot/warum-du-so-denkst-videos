import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 94, 187-190, 345-352: Gefängnishof mit hoher Ziegelmauer, Werkstatt mit Baumstämmen, angehäufter Schnee vor der letzten Mauer, Lampen, Wachturm."""
def bau():
    boden('hof', 70, 50, '#9a8f78', rough=1.0, loc=(0, 5)); boden('aussen', 140, 100, SCHNEE, z=-.02, loc=(0, 70))
    mauer('mauer_h', (-30, 28), (30, 28), 6.0, ZIEGEL, 1.0); mauer('mauer_l', (-30, -20), (-30, 28), 6.0, ZIEGEL, 1.0); mauer('mauer_r', (30, -20), (30, 28), 6.0, ZIEGEL, 1.0)
    for i in range(8): box(f'strebe{i}', (-26 + i * 7.5, 27.3, 3.0), (.8, .6, 6.0), M('#6e3c30'))
    box('wachturm', (22, 24, 5.5), (4, 4, 11), M('#6a584a'), bevel=.1); box('turm_kabine', (22, 24, 12.2), (5, 5, 2.4), M('#4a4036')); giebel('turm_dach', (22, 24, 13.4), 6, 6, 2, M('#3a3f4e'), ueber=.3)
    for i in range(3): box(f'turm_f{i}', (19.4, 24 - 1.4 + i * 1.4, 12.3), (.06, .8, .9), M('#ffe0a0', emit=1.2, name='fe'))
    lampe('turm_l', (22, 24, 12.2), '#ffe0a0', 60, .2)
    # Hauptgebäude + Werkstatt
    box('gebaeude', (-14, -8, 5), (24, 12, 10), M('#8f6a58', .95)); giebel('gebaeude_dach', (-14, -8, 10), 25, 13, 3, M('#4d5262')); giebel('gebaeude_schnee', (-14, -8, 10.1), 24.6, 12.6, 2.9, M(SCHNEE, 1.0))
    for i in range(7): box(f'g_fe{i}', (-24 + i * 3.3, -14.05, 6), (1.2, .05, 1.6), M('#ffc66a', emit=1.0, name='fe'))
    box('werkstatt', (16, -4, 2.5), (9, 7, 5), M('#7a5c42', .9)); giebel('w_dach', (16, -4, 5), 10, 8, 2, M('#4a4036')); box('w_tor', (11.4, -4, 2), (.1, 3, 4), M('#2a1d14'))
    for i in range(6): cyl(f'stamm{i}', (8 + i * .02, 4 + i * .55, .3), .25, 6, M('#5a3e28'), rot=(0, 90, 0), verts=8).location.x = 12 + (i % 2) * .3
    stamm = cyl('anim_stamm_lang', (0, 0, 0), .22, 7.0, M('#6b4a30'), verts=8, rot=(0, 20, 0)); stamm.location = (20, 20.5, 3.2); anim(stamm, 'hinweis', text='Baumstamm lehnt an der Mauer (Weg über die Mauer 5 m)')
    for i in range(9): schneehaufen(f'drift{i}', (-14 + i * 3.2, 27.6, 0), 2.6 + (i % 3) * .5, 3.3 + (i % 3) * .4)   # angehäufter Schnee vor der letzten Mauer
    for i in range(6): lampe(f'hof_l{i}', (-24 + i * 9.5, 0, 4.4), '#ffd08a', 40, .15); cyl(f'hof_lm{i}', (-24 + i * 9.5, 0, 2.2), .06, 4.4, M('#2b2b30'), verts=6)
    wald((0, 80), 60, 40, 6, 11, 9)
    npc('waerter', (-6, 6, 0), 'walk', weg=[(-6, 6, 0), (8, 8, 0)], tempo=.6, notiz='Hofwache'); npc('aufseher', (10, 12, 0), 'idle'); npc('doerfler', (-20, 4, 0), 'walk', weg=[(-20, 4, 0), (-12, 10, 0)], tempo=.45, notiz='Häftling beim Hofgang (Orange einfärben)')
    npc('shiratori', (0, -4, 0), 'run', weg=[(0, -4, 0), (3, 26, 0)], tempo=1.0, notiz='überquert den Hof, springt über die Mauer (Juni 1936) / klettert über Schneehaufen (März 1947)')
    sun_probe('#ffe3c0', 2.4, (50, 10, 40)); himmel('#b9c8dc')
bauen('15_hof_mauer', ((0, -22, 3.5), (0, 20, 4), 30), '#b9c8dc', bau, cam2=((-3, 14, 2.2), (4, 28, 4.8), 34))
