import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 67-71: Wanduhr mit Zeiger + Nummernschild '36' + Schrift '15 MINUTEN' (Nahaufnahme, Zeiger animiert)."""
def bau():
    box('wand', (0, .3, 1.5), (3.4, .2, 3.2), M('#7d5f45', .9))
    box('schild', (0, .12, 2.55), (.9, .06, .45), M('#b9b29f', .7)); text('nr36', '36', (0, .085, 2.55), .3, M('#1b1612'), rot=(90, 0, 0))
    box('uhr_kasten', (0, .1, 1.35), (1.2, .12, 1.7), M(HOLZ_D, .8), bevel=.04)
    cyl('blatt', (0, .03, 1.5), .5, .05, M('#efe7d4', .6), rot=(90, 0, 0), verts=32)
    for i in range(12):
        a = math.radians(i * 30); text(f'z{i}', str(12 if i == 0 else i), (math.sin(a) * .39, .0, 1.5 + math.cos(a) * .39), .07, M('#1b1612'), rot=(90, 0, 0))
    pm = grp('min', (0, -.01, 1.5)); box('zm', (0, 0, .22), (.03, .02, .44), M('#14100d'), parent=pm); anim(pm, 'rotate', achse='y', grad_pro_s=-12)
    ph = grp('std', (0, -.012, 1.5)); box('zh', (0, 0, .15), (.045, .02, .3), M('#14100d'), parent=ph); ph.rotation_euler = (0, math.radians(100), 0)
    sph('nabe', (0, -.02, 1.5), .03, M('#14100d'), seg=8)
    box('pendel', (0, .0, .95), (.03, .02, .5), M('#b9a870', .3, metal=.8)); cyl('linse', (0, -.0, .66), .1, .03, M('#b9a870', .3, metal=.8), rot=(90, 0, 0))
    lampe('licht', (-.9, -1.4, 2.4), '#ffb866', 20, .08); sun_probe('#ffd9a0', 1.5, (60, 0, 20))
    himmel('#2a2018')
bauen('14_wanduhr', ((0, -3.0, 1.7), (0, 0, 1.6), 32), '#2a2018', bau)
