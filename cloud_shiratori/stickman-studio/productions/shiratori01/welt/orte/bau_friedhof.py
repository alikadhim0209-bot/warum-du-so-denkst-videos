import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 106: Friedhof im Morgennebel – Grabsteine (Schriftplatten), Steinlaternen, Holztafeln, Bambus, kahle Bäume, Weg, Zaun."""
def bau():
    boden('gras', 60, 60, '#6f7a68', rough=1.0); boden('weg', 2.4, 60, '#a8a390', z=.02, dicke=.06)
    rnd = random.Random(12)
    for r in range(5):
        for c in range(7):
            x = -9 + c * 3.0 + (1.4 if c > 3 else 0); y = -6 + r * 4; h = rnd.uniform(.9, 1.7)
            box(f'stein{r}{c}', (x + rnd.uniform(-.2, .2), y, h / 2), (.6, .4, h), M('#8c8f94', .95), bevel=.04, rot=(rnd.uniform(-2, 2), 0, rnd.uniform(-6, 6)))
            for z in range(3): box(f'schr{r}{c}{z}', (x, y - .21, h * .6 - z * .22), (.3, .01, .04), M('#3c3e42'))
            box(f'fuss{r}{c}', (x, y, .08), (.8, .6, .16), M('#7a7d82', .95))
            if rnd.random() < .5: box(f'tafel{r}{c}', (x + .8, y + .3, 1.0), (.1, .03, 1.8), M('#8a7a5e', .9))
    for sx in (-1, 1):
        for k in range(4):
            y = -8 + k * 6; box(f'sl_fuss{sx}{k}', (sx * 1.9, y, .2), (.5, .5, .4), M('#7a7d82')); box(f'sl_st{sx}{k}', (sx * 1.9, y, .75), (.22, .22, .7), M('#868a90')); box(f'sl_k{sx}{k}', (sx * 1.9, y, 1.25), (.55, .55, .3), M('#868a90'), bevel=.05); giebel(f'sl_d{sx}{k}', (sx * 1.9, y, 1.4), .8, .8, .35, M('#7a7d82'))
            box(f'sl_licht{sx}{k}', (sx * 1.9, y - .29, 1.25), (.12, .04, .12), M('#ffcf8a', emit=.9, name='fe'))
    for i in range(30):
        a = rnd.uniform(0, 6.28); r = rnd.uniform(18, 30); x, y = math.cos(a) * r, math.sin(a) * r
        cyl(f'baum{i}', (x, y, 3), .22, 6, M('#3e3226'), r2=.1, verts=6)
        for k in range(4): cyl(f'ast{i}{k}', (x + rnd.uniform(-1, 1), y + rnd.uniform(-1, 1), 5 + k * .5), .06, 2.2, M('#3e3226'), verts=5, rot=(rnd.uniform(-40, 40), rnd.uniform(-40, 40), 0))
    for i in range(20):
        x = -26 + i * 1.3; cyl(f'bambus{i}', (x, 26, 3), .07, 6, M('#7f9a5a'), verts=6)
    box('zaun', (0, -28, .6), (60, .1, 1.2), M('#5a4630')); box('zaun_o', (0, -28, 1.2), (60, .12, .1), M('#4a3624'))
    npc('shiratori', (-2, -22, 0), 'walk', weg=[(-2, -22, 0), (-1.5, -12, 0)], tempo=.3, notiz='geschwächt, halb verhungert – langsam, gebückt (Pose crouch/walk mit lean)'); npc('doerfler', (-14, 4, 0), 'idle', notiz='Besucher')
    for i in range(7): berg(f'ferne{i}', (-60 + i * 22, 70, 0), 28, 24 + (i % 3) * 8, '#7d8aa0', False)
    sun_probe('#ffe2c8', 1.6, (60, 40, 50)); himmel('#c8cdd4', nebel=('#c8cdd4', 15, 70))
bauen('16_friedhof', ((0, -24, 2.1), (0, 8, 1.4), 30), '#c8cdd4', bau, cam2=((5, -12, 1.2), (0, 0, 1.2), 34))
