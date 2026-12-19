import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 132-190: Zelle Akita – glatte Kupferwände, himmelhohe Decke, winziges Oberlicht mit Gitterstäben (Nägel rosten), Ecke zum Hochdrücken."""
def bau():
    cu = M('#b06a42', .35, metal=.55); cu2 = M('#9c5a38', .4, metal=.5)
    boden('boden', 3, 3, '#4c4a46', rough=.9)
    for (x, y, w, d, m) in ((0, 1.2, 2.4, .1, cu), (-1.2, 0, .1, 2.4, cu2), (1.2, 0, .1, 2.4, cu2), (0, -1.2, 2.4, .1, cu)):
        box(f'wand{x}{y}', (x, y, 4.5), (w, d, 9), m)
    for i in range(1, 6): box(f'naht{i}', (0, 1.14, i * 1.5), (2.4, .012, .03), M('#6f3f26', .6, metal=.5))
    box('decke', (0, 0, 9.05), (2.6, 2.6, .12), M('#2f2c28'), parent=None)
    # Oberlicht in der Decke/oben in der Wand
    box('licht_loch', (0, 0, 8.98), (.7, .5, .06), M('#b9cff5', emit=1.6, name='oberlicht'))
    lampe('licht_oben', (0, 0, 8.4), '#b9cff5', 40, .1, flackern=False)
    for i in range(4):
        st = box(f'gitter{i}', (-.24 + i * .16, 0, 8.93), (.03, .5, .05), M('#3a3a40', .5, metal=.7)); anim(st, 'slide', achse='z', weg=-.0, hinweis='Stab wird durchgesägt (beim Sägen ausblenden)')
    for i in range(4):
        n = sph(f'nagel{i}', (-.3 + i * .2, .27, 8.93), .025, M('#8a4a22', 1.0), seg=6)
    box('tuer', (0, -1.15, 1.05), (.9, .1, 2.1), M('#4a3a2a', .85)); box('tuer_klappe', (0, -1.2, .45), (.4, .03, .2), M('#1b1b1e'))
    box('handschellen_haken', (.5, -1.1, .6), (.1, .05, .05), M('#26272c', .5, metal=.6))
    for c in range(5): box(f'staub{c}', (random.Random(c).uniform(-.8, .8), random.Random(c + 9).uniform(-.8, .8), .01), (.1, .1, .02), M('#33312d'))
    npc('shiratori', (-.7, .7, 0), 'brace', notiz='Rücken an der einen Wand, Füße an der anderen – schiebt sich nach oben (Pose brace zeigt Spreizen; Höhenfahrt per Position in Three.js, Hände/Füße an die Wände setzen)')
    himmel('#14110f'); sun_probe('#b9cff5', .3, (80, 0, 0))
    META['notiz'] = 'Höhe 9 m. Ecke (-X/+Y) zum Hochdrücken.'
bauen('04_zelle_akita', ((0.0, -.95, .5), (0, .3, 7.6), 24), '#14110f', bau, cam2=((.85, -.85, 7.7), (-.2, .2, 8.9), 30))
