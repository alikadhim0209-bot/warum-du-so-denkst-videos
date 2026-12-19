import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 181-190: Dach des Gefängnisses im Sturm (Regen) – Blechdach mit First, Oberlicht-Loch ohne Gitter, Mauer dahinter, Pfützen, Blitzlicht, Baumstamm."""
def bau():
    boden('hof', 90, 90, '#3b4046', rough=.6, z=-8.0)
    # Dach: Satteldach 30 x 14, Neigung, Blechrippen
    rd = giebel('dach', (0, 0, 0), 14, 30, 3.6, M('#4d5258', .45, metal=.6), ueber=.4); rd.location = (0, 0, 0)
    for i in range(24):
        for sx in (-1, 1): box(f'rippe{i}{sx}', (sx * 3.4, -14 + i * 1.25, 1.7), (.05, .06, 3.4 / math.cos(.5)), M('#3a3e43', .5, metal=.7), rot=(0, -sx * 28, 0))
    box('first', (0, 0, 3.62), (.4, 30.6, .15), M('#2e3236', .5, metal=.6))
    # Oberlicht (Block) mit herausgestoßenem Gitter
    box('lichtkasten', (0, -6, 3.75), (2.4, 3.0, .6), M('#2e3236', .5, metal=.6)); box('lichtloch', (0, -6, 4.06), (1.7, 2.2, .04), M('#0a0b0d'))
    for i in range(3): b = box(f'gitterstab{i}', (-.6 + i * .6, -4.8 + i * 0, 4.2), (.03, 1.9, .03), M('#555a60', .5, metal=.7), rot=(0, 0, 25 * i)); b.location.x = -2.5 - i * 1.0; b.location.z = -1.2
    # Mauer dahinter + Wachturm
    mauer('mauer', (-22, 20), (22, 20), 6.0, '#5e3f38', 1.0, z=-8.0 + 0); 
    box('turm', (14, 12, -1), (3.5, 3.5, 14), M('#4a4036')); lampe('turm_l', (14, 12, 6.5), '#ffd890', 80, .2)
    for sx in (-1, 1): lampe(f'sturmlampe{sx}', (sx * 6, 10, -2), '#d8e4ff', 60, .15)
    for i in range(6):
        p = box(f'pfuetze{i}', (random.Random(i).uniform(-2.5, 2.5), random.Random(i + 7).uniform(-12, 12), 3.0 + .5), (.6, .9, .02), M('#8fa4c0', .05, alpha=.5))
        p.location.z = 1.0 + abs(p.location.x) * .0
    stamm = cyl('stamm_werkstatt', (4, 2, 0), .22, 6.5, M('#4a3322'), verts=8, rot=(0, 90, 0)); stamm.location = (-4.4, 12, 2.4)
    regen_hinweis(3200); META['blitz'] = dict(intervall_s=[6, 11], dauer_s=.12, farbe='#cfe0ff', staerke=3)
    npc('shiratori', (0, -7.5, 4.1), 'crouch', notiz='klettert aus dem Oberlicht, überquert das Dach geduckt (Sturm übertönt Schritte), Dachneigung ~28° beachten')
    sun_probe('#6f86c0', 1.2, (40, 30, 30)); himmel('#141a28', nebel=('#141a28', 25, 90))
bauen('17_dach_sturm', ((0, -22, 9.0), (0, 0, 2.0), 28), '#141a28', bau, cam2=((3, -12, 7), (0, -5, 3.5), 30))
