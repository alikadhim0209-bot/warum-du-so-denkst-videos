import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baust import *
"""Satz 359-370: Parkbank – Kirschbäume, Weg, Teich, Laternen, Bank; Polizist setzt sich neben Shiratori und bietet eine Zigarette an."""
def bau():
    boden('gras', 70, 70, '#7e9a68', rough=1.0); boden('weg', 3, 70, '#b8aa8c', z=.02, dicke=.06)
    bank('parkbank', (-1.0, 3, 0), 1.7, '#6b4a30', 0)
    for i, (x, y) in enumerate(((-6, 8), (7, 14), (-10, 20), (9, -4), (-8, -8), (12, 26))): blueten_baum(f'kirsche{i}', (x, y, 0), 5.2)
    cyl('teich', (12, 4, .01), 6, .04, M('#6f94a8', .05), verts=18)
    for i in range(12): sph(f'bluetenblatt{i}', (random.Random(i).uniform(-3, 3), random.Random(i + 8).uniform(-6, 20), .04), .04, M('#f0c4d0'), seg=4, scale=(1, 1, .3))
    for k in range(4): strasse_laterne(f'l{k}', (2.4, -6 + k * 10), 3.4, '#ffe0a0', 20)
    for i in range(5): box(f'busch{i}', (-4 + i * 2.5, 30, .5), (2, 1.4, 1.0), M('#3e6a3e', .95), bevel=.3)
    for i in range(6): berg(f'b{i}', (-60 + i * 24, 80, 0), 34, 28 + (i % 3) * 8, '#8a9ab4', False)
    npc('polizist', (-.55, 3, 0), 'sit', notiz='setzt sich neben ihn, erkennt ihn nicht, holt Zigarette heraus und bietet sie an'); npc('shiratori', (-1.45, 3, 0), 'sit', notiz='sitzt, Bart gestutzt, ziviler Mantel (Farbe ändern)')
    for i in range(6): npc(['frau', 'doerfler', 'tante'][i % 3], (-1.2 + i * .4, -8 - i * 3, 0), 'walk', weg=[(-1.2, 8 + i * 4, 0), (1.2, -12, 0)] if i % 2 else [(1.2, -12, 0), (-1.2, 12, 0)], tempo=.5, notiz='Spaziergänger')
    sun_probe('#fff0d8', 3.0, (45, 20, 55)); sun_probe('#a8c4e8', 1.0, (20, 0, 200)); himmel('#bcd8ee', nebel=('#d0e4f0', 70, 220))
bauen('21_parkbank', ((4.0, -3.6, 1.3), (-1.0, 3.2, .9), 34), '#bcd8ee', bau, cam2=((-1.0, -6, 1.7), (-1, 3, 1.0), 38))
