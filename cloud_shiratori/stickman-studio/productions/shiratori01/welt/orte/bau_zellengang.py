import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 20 ff., 61-71, 216-224: Zellengang Block 4, Zellen 17-42, Gaslicht, Holzdecke mit Oberlicht, Wanduhr am Ende, Schichtwechsel."""
L = 44.0   # Länge (y von -22 bis +22)


def bau():
    boden('boden', 5.2, L + 2, '#86694a', rough=.8)
    for i in range(int(L / .4)): box(f'bd{i}', (0, -L / 2 + i * .4, .005), (5.0, .015, .01), M('#5b4630'))
    wand, balken, dach = M('#7d5f45', .9), M(HOLZ_D, .85), M('#5a4230', .9)
    box('wand_l', (-2.7, 0, 2.5), (.3, L, 5), wand); box('wand_r', (2.7, 0, 2.5), (.3, L, 5), wand)
    box('decke_l', (-1.65, 0, 5.25), (2.4, L, .25), dach); box('decke_r', (1.65, 0, 5.25), (2.4, L, .25), dach)
    # Oberlicht-Streifen mit Kreuzstreben, Glas leuchtet kühl
    glas = box('oberlicht_glas', (0, 0, 5.3), (.9, L, .08), M('#8fb0e6', emit=.9, name='oberlicht_glas', alpha=.85))
    anim(glas, 'flicker', staerke=.05)
    for i in range(int(L / 1.2)): box(f'ol{i}', (0, -L / 2 + i * 1.2, 5.28), (1.1, .07, .1), balken)
    for i in range(int(L / 2.4)):
        box(f'tr{i}', (0, -L / 2 + 1.2 + i * 2.4, 5.0), (5.6, .22, .3), balken)
    # Türen: links gerade Nummern 18..42, rechts ungerade 17..41
    for k in range(13):
        y = -L / 2 + 3 + k * 3.1
        for side, nr in ((-1, 18 + 2 * k), (1, 17 + 2 * k)):
            g = grp(f'zelle{nr}', (side * 2.52, y, 0), 90 * -side * 1 if side == 1 else -90 * -1)
            box(f'tuer{nr}', (0, 0, 1.15), (1.1, .1, 2.3), M('#5b412c', .85), bevel=.012, parent=g)
            box(f'bandA{nr}', (0, -.06, .5), (1.12, .03, .12), M('#25272c', .5, metal=.5), parent=g); box(f'bandB{nr}', (0, -.06, 1.9), (1.12, .03, .12), M('#25272c', .5, metal=.5), parent=g)
            box(f'klappe{nr}', (0, -.06, 1.55), (.34, .03, .2), M('#1b1b1e'), parent=g)
            for b in range(3): box(f'gitter{nr}_{b}', (-.1 + b * .1, -.08, 1.55), (.012, .02, .2), M('#3a3a40', .5, metal=.7), parent=g)
            box(f'schild{nr}', (.35, -.07, 2.05), (.2, .012, .13), M('#e9e0c8', .7), parent=g)
            t = text(f'nr{nr}', str(nr), (0, 0, 0), .085, M('#1b1612'), rot=(90, 0, 0)); t.parent = g; t.location = (.35, -.082, 2.05)
        if k % 2 == 0: lampe(f'gas{k}', (0, y + 1.5, 4.6), '#ffb866', 26, .1)
    # Wärterposten am Ende (vor Zelle 24) + Wanduhr
    box('posten', (0, 16, .5), (2.2, 1.0, 1.0), M('#5b4630'), bevel=.03); stuhl('posten_stuhl', (0, 16.9, 0), HOLZ, 0)
    box('stirnwand', (0, L / 2, 2.5), (5.3, .3, 5), wand)
    uhr = grp('uhr', (0, L / 2 - .25, 3.4)); cyl('uhr_blatt', (0, 0, 0), .42, .06, M('#efe7d4', .6), rot=(90, 0, 0), parent=uhr, verts=24)
    cyl('uhr_rahmen', (0, .0, 0), .48, .05, M('#4a3322'), rot=(90, 0, 0), parent=uhr, verts=24)
    sk = box('zeiger_min', (0, -.04, .17), (.03, .02, .34), M('#15110e'), parent=uhr); sk.location = (0, -.04, 0)
    pm = grp('min_pivot', (0, -.04, 0)); pm.parent = uhr; box('zm', (0, 0, .16), (.025, .015, .32), M('#15110e'), parent=pm); anim(pm, 'rotate', achse='y', grad_pro_s=-6)
    box('zh', (0, -.045, .1), (.035, .015, .2), M('#15110e'), parent=uhr).rotation_euler = (0, math.radians(140), 0)
    sk.hide_render = True; bpy.data.objects.remove(sk)
    # Hintergrundleben: Wärter auf Runde, Schichtwechsel
    npc('waerter', (0, -18, 0), 'walk', weg=[(0, -18, 0), (0, 14, 0)], tempo=.8, dreh=0, notiz='Runde (10 min) – Schritte zählen')
    npc('waerter', (0, 14, 0), 'walk', weg=[(0, 14, 0), (0, -10, 0)], tempo=.8, notiz='Schichtwechsel: zwei Wärter treffen sich')
    npc('aufseher', (0.6, 16.9, .0), 'sit', notiz='Posten vor Zelle 24')
    himmel('#2a2018', nebel=('#2a2018', 14, 46)); sun_probe('#b9c8ee', .8, (60, 0, 0))
    META['kamera_gang'] = 'Fahrt entlang +Y; Zelle 24 = linke Tür bei y=%.1f' % (-L / 2 + 3 + 3 * 3.1)


bauen('02_zellengang', ((0, -20.5, 1.7), (0, 6, 2.0), 26), '#2a2018', bau, cam2=((.9, 4, 1.5), (-2.5, 9.5, 1.5), 30))
