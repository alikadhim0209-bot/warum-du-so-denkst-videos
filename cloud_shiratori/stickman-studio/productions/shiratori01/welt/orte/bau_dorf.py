import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 293-296: Dorf unterhalb der Berge – Lehmstraße, Bauernhäuser mit Ziegeldach, Brunnen, Reisgestelle, Felder dahinter, Dorfbewohner (Krieg vorbei)."""
def bau():
    boden('gras', 160, 120, '#8a9468', rough=1.0, loc=(0, 20)); boden('strasse', 5, 120, '#a09070', z=.02, dicke=.08, loc=(0, 20))
    for k in range(7):
        for sx in (-1, 1):
            haus_jp(f'bauern{sx}{k}', (sx * (9 + (k % 3)), -10 + k * 10, 0), 7 + (k % 2), 6, 2.8, wand=['#b8a584', '#a89878', '#bcae8e'][k % 3], dach='#6a5a50', schnee=False, rotz=90 * -sx)
    cyl('brunnen', (0, 10, .4), .8, .8, M('#8d8f94', .95), verts=10); cyl('brunnen_w', (0, 10, .75), .6, .04, M('#4a6a7a', .1), verts=10)
    for sx in (-1, 1): box(f'brunnen_pfosten{sx}', (sx * .7, 10, 1.4), (.1, .1, 2.0), M(HOLZ_D))
    box('brunnen_dach', (0, 10, 2.4), (1.8, 1.0, .1), M('#5a4a42'))
    for i in range(6):
        for j in range(2): box(f'gestell{i}{j}', (-30 + i * 2.2, 22 + j * 1.2, 1.3), (.06, .06, 2.6), M(HOLZ_D)); 
        box(f'gestell_q{i}', (-30 + i * 2.2, 22.6, 2.4), (.08, 1.4, .08), M(HOLZ_D)); box(f'reis{i}', (-30 + i * 2.2, 22.6, 2.0), (.5, 1.2, .5), M('#c9ae6a', .95))
    for i in range(8): box(f'feld{i}', (-30 + i * 9, 55, .02), (8, 30, .06), M(['#6f8a4a', '#7a9650', '#668240'][i % 3], 1.0))
    for i in range(6): berg(f'b{i}', (-70 + i * 28, 110, 0), 42, 40 + (i % 3) * 12, '#6c7894')
    wald((60, 40), 30, 30, 6, 10, 4)
    figs = ['doerfler', 'bauer', 'frau', 'tante', 'kaufmannssohn']
    for i in range(10): x = -2 + (i % 3) * 2; y0 = -6 + i * 4; npc(figs[i % 5], (x, y0, 0), 'walk' if i % 2 else 'talk', weg=[(x, y0, 0), (x - 1, y0 + 6, 0)] if i % 2 else None, tempo=.5, notiz='Dorfleben; Radiodurchsage Kriegsende')
    npc('shiratori', (-6, -14, 0), 'walk', weg=[(-6, -14, 0), (-1.5, -2, 0)], tempo=.55, notiz='kommt aus dem Wald ins Dorf, erfährt vom Kriegsende')
    sun_probe('#ffe6c0', 2.6, (45, 30, 60)); himmel('#a8c4e0', nebel=('#b8d0e6', 90, 260))
bauen('19_dorf', ((0, -22, 2.6), (0, 30, 3), 30), '#a8c4e0', bau, cam2=((-5, -12, 1.7), (3, 2, 1.5), 34))
