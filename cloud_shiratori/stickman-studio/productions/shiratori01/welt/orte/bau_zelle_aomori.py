import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 53-60, 85-93: Einzelzelle Aomori – Holztür mit Klappe + Gitter (Augen dahinter), Pritsche mit Decke + Brettern darunter, Eimer."""
def bau():
    boden('boden', 6, 8, '#6d543a', rough=.9, loc=(0, 1.5))
    wand = M('#6b5a48', .95)
    box('wand_h', (0, 4.4, 1.5), (3.2, .2, 3), wand); box('wand_l', (-1.6, 2.2, 1.5), (.2, 4.4, 3), wand); box('wand_r', (1.6, 2.2, 1.5), (.2, 4.4, 3), wand)
    box('decke', (0, 2.2, 3.05), (3.4, 4.5, .15), M('#4a3a2c', .9))
    # Tür (Vorderwand bei y=0) mit Klappe
    box('tuerwand_l', (-1.2, 0, 1.5), (.8, .25, 3), wand); box('tuerwand_r', (1.2, 0, 1.5), (.8, .25, 3), wand); box('sturz', (0, 0, 2.75), (1.6, .25, .5), wand)
    box('tuer', (0, -.02, 1.1), (1.0, .1, 2.2), M('#5a4128', .85), bevel=.015)
    for i in range(1, 5): box(f'br{i}', (-.5 + i * .2, -.075, 1.1), (.012, .01, 2.1), M('#2f2216'), parent=None)
    for z in (.4, 1.8): box(f'band{z}', (0, -.08, z), (1.02, .03, .14), M('#26272b', .5, metal=.5))
    box('klappe_rahmen', (0, -.08, 1.55), (.46, .04, .26), M('#26272b', .5, metal=.5)); box('klappe_loch', (0, -.0, 1.55), (.34, .2, .18), M('#0c0a09'))
    for b in range(5): box(f'gitter{b}', (-.12 + b * .06, -.1, 1.55), (.014, .03, .2), M('#44444a', .5, metal=.7))
    sph('knauf', (.38, -.1, 1.1), .03, M('#b9a870', .3, metal=.8), seg=6)
    # Innen: Pritsche, Decke mit Brettern, Eimer, Fenster-Schlitz
    box('pritsche', (-.8, 3.2, .3), (.9, 2.0, .08), M('#7a5b3a', .85)); 
    for sy in (2.4, 4.0): box(f'pr_fuss{sy}', (-.8, sy - .0, .15), (.8, .08, .3), M(HOLZ_D))
    box('decke_bett', (-.8, 3.2, .4), (.85, 1.9, .12), M('#6a6f78', .95), bevel=.04)
    for i in range(3): box(f'brett{i}', (-.8 + (i - 1) * .18, 3.6, .5), (.12, .9, .05), M('#8a6a44'), rot=(0, 0, 0))   # Bretter unter der Decke (Attrappe)
    cyl('eimer', (.8, 3.6, .18), .17, .36, M('#6b6e70', .5, metal=.6), r2=.2, verts=10); cyl('eimer_inh', (.8, 3.6, .33), .15, .02, M('#2a3a44'), verts=10)
    box('fenster_schlitz', (1.55, 3.0, 2.4), (.12, .6, .12), M('#a8bce0', emit=1.2, name='schlitz'))
    lampe('licht_schlitz', (1.3, 3.0, 2.4), '#a8bce0', 14, .05, flackern=False)
    lampe('gang_lampe', (0, -1.5, 2.6), '#ffb866', 30, .1)
    # Gang vor der Tür
    boden('gang', 6, 3, '#7a5c40', loc=(0, -2.0))
    npc('shiratori', (0, 1.0, 0), 'idle', notiz='steht hinter der Tür, Gesicht an der Klappe (Augen sichtbar)')
    himmel('#1a1612'); sun_probe('#b6c6ee', .5, (60, 20, 10))
bauen('03_zelle_aomori', ((0, -2.0, 1.55), (0, 0, 1.55), 30), '#1a1612', bau, cam2=((0, -2.5, 2.4), (0, 3.5, .8), 28))
