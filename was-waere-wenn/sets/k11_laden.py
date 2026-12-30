"""Kurzgeschichte Laden (k11, hochkant): kleiner Lebensmittelladen, eine Ansicht. Meter: x rechts, y nach hinten, z hoch. Raum x -3.6..3.6, y -3.4..4, Decke 3.2.
PFIRSICHREGAL an der Rueckwand: Mitte x -1.5, Breite 2.5, Vorderkante y 3.5; Boeden (Oberkante) z .5, .98, 1.46, 1.94. Boden 1.46 und .98 sind LEER: die 23 Dosen sind Requisiten (y 3.62).
THEKE rechts: x .75..2.95, y 2.2..2.8, Platte z 1.0. Dahinter Platz fuer den Chef (1.9, 3.3). Freie Wand fuer den Rahmen: Mitte (2.0, 3.97, 2.25).
Apfelkiste vorn links (-2.5, .6), Oberkante z .72. Gang frei: x -1.6..2.6, y -3..2. Tuer links hinten gemalt an der linken Wand."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
R_ = random.Random(11)
F_ = ['#e8553c', '#3f8fc9', '#efb52e', '#5db04a', '#8a5fd0', '#e58a4a', '#f3b6c8', '#6fbcb0']


def ware(x0, x1, y, z, h, i):
    x = x0
    while x < x1 - .1:
        b, c = R_.uniform(.11, .2), F_[R_.randrange(8)]; k = R_.uniform(.7, 1) * h
        if R_.random() < .45: cyl(x + b / 2, y, z, b * .44, k * .8, mat(c, .4), seg=18); cyl(x + b / 2, y, z + k * .8, b * .4, .02, mat('#d9dde6', .3, .5), seg=18)
        else: box(x + b / 2, y, z, b * .92, .2, k, mat(c, .6), .01); box(x + b / 2, y - .101, z + k * .35, b * .7, .004, k * .3, mat('#fff6e2', .7), .002)
        x += b + .015


def regal(cx, b, y, leer=()):
    ho, he = mat('#b8703a', .55, wood=True), mat('#d89a5a', .55, wood=True)
    box(cx, y + .19, 0, b + .12, .03, 2.45, mat('#e8c890', .7), .005)
    for s in (-1, 1): box(cx + s * (b / 2 + .03), y, 0, .06, .4, 2.5, ho, .012)
    for i, z in enumerate((.02, .46, .94, 1.42, 1.90, 2.44)):
        box(cx, y, z, b, .4, .04, he, .008)
        if i and i < 5: box(cx, y - .205, z - .005, b, .012, .055, mat('#fff6e2', .6), .003)
        if i < 5 and i not in leer: ware(cx - b / 2 + .04, cx + b / 2 - .02, y + .02, z + .04, (.36, .38, .38, .38, .42)[i], i)


def welt():
    wand, unten, l = mat('#f3dca6', .9, noise=.06, noise_scale=1.4), mat('#7fae9a', .7, noise=.05), mat('#fff6e6', .5)
    for i in range(16):
        for j in range(17): box(-3.75 + i * .5, -3.6 + j * .5, -.1, .49, .49, .1, mat(('#e9dcc0', '#c86a54')[(i + j) % 2], .45, noise=.08, noise_scale=3), .006)
    box(0, 4.1, 0, 7.6, .2, 3.3, wand, 0); box(0, 3.985, 0, 7.4, .03, 1.0, unten, 0); box(0, 3.97, 1.0, 7.4, .05, .06, l, .01)
    for s in (-1, 1): box(s * 3.7, .3, 0, .2, 7.8, 3.3, wand, 0); box(s * 3.585, .3, 0, .03, 7.6, 1.0, unten, 0); box(s * 3.57, .3, 1.0, .05, 7.6, .06, l, .01)
    regal(-1.5, 2.5, 3.7, leer=(2, 3))
    # Seitenregale
    for y0 in (1.6,):
        for s in (-1, 1): pass
    # Theke mit Kasse
    ho = mat('#a5642f', .5, wood=True); box(1.85, 2.5, 0, 2.2, .6, .95, ho, .02); box(1.85, 2.48, .95, 2.34, .72, .06, mat('#f0dcb4', .4), .015)
    for i in range(5): box(1.03 + i * .41, 2.19, .12, .34, .03, .7, mat('#c98a4a', .5, wood=True), .01)
    box(2.45, 2.55, 1.01, .46, .38, .2, mat('#b8344e', .4), .03); box(2.45, 2.62, 1.2, .4, .22, .24, mat('#c94a5e', .4), .04); box(2.45, 2.5, 1.28, .3, .02, .12, mat('#2a2438', .3), .01)
    for i in range(12): box(2.33 + (i % 4) * .08, 2.4 + (i // 4) * .06, 1.21, .05, .04, .02, mat('#fff6e2', .4), .006)
    for x, c in ((1.0, '#f2b63c'), (1.17, '#e2557a'), (1.34, '#5db04a')): cyl(x, 2.45, 1.01, .075, .2, mat('#dff0f4', .15, alpha=.6), seg=20); [ball(x + R_.uniform(-.04, .04), 2.45 + R_.uniform(-.04, .04), 1.04 + R_.uniform(0, .12), .028, mat(c, .3), sub=1) for _ in range(12)]; cyl(x, 2.45, 1.21, .06, .03, mat('#c9973a', .3, .5), seg=20)
    # Uhr ohne Zeiger, Mitte (.55, 3.93, 2.7)
    o = cyl(.55, 3.95, 0, .24, .06, mat('#b8344e', .5), rot=(90, 0, 0)); o.location = (.55, 3.95, 2.7); o = cyl(.55, 3.94, 0, .2, .075, mat('#fff8e8', .5), rot=(90, 0, 0)); o.location = (.55, 3.94, 2.7)
    for i in range(12): a = i * math.pi / 6; box(.55 + .165 * math.sin(a), 3.89, 2.7 + .165 * math.cos(a) - .012, .012, .01, .026, '#3a2a40', 0)
    # Apfelkiste, Kartoffelsack, Koerbe
    kis = mat('#d89a5a', .7, wood=True)
    for z in (0, .3): [box(-2.5, .6 + s * .3, z + .04, .9, .03, .2, kis, .008) for s in (-1, 1)]; [box(-2.5 + s * .44, .6, z + .04, .03, .6, .2, kis, .008) for s in (-1, 1)]
    box(-2.5, .6, .5, .84, .56, .03, kis, .005)
    for i in range(34): ball(-2.5 + R_.uniform(-.36, .36), .6 + R_.uniform(-.22, .22), .6 + R_.uniform(0, .09), .075, mat(('#d8392f', '#e8553c', '#9fc24a')[i % 3], .3), sub=2)
    for x, y, c in ((3.0, .9, '#c9a06a'), (2.85, .35, '#b8905a')): ball(x, y, .32, .34, mat(c, .95, noise=.2), lumpy=.06, sub=3); cyl(x, y, .58, .1, .12, mat(c, .95), seg=14)
    # Fensterfront links, Werbung, Lampen
    box(-3.57, 1.9, 1.15, .04, 1.9, 1.5, mat('#bfe6f6', .3, emit=.6), .01)
    for y in (.95, 1.9, 2.85): box(-3.54, y, 1.1, .06, .07, 1.6, l, .01)
    for z in (1.1, 2.65): box(-3.54, 1.9, z, .06, 1.97, .07, l, .01)
    box(0, .3, 3.3, 7.6, 7.8, .1, mat('#fbf0d8', .9), 0).visible_shadow = False
    for x, y in ((-1.6, .6), (1.6, .6), (-1.5, 2.6), (1.8, 2.4)):
        tube([(x, y, 3.3), (x, y, 2.95)], .012, mat('#4a3a40')); cyl(x, y, 2.8, .2, .16, mat('#3f8f86', .4), r2=.06); ball(x, y, 2.8, .07, mat('#fff3c8', emit=5)); area(x, y, 2.72, .7, 34, '#ffe9c4')
    for i in range(15): box(-3.4 + i * .49, 3.9, 2.98, .24, .02, .2, mat(F_[i % 5], .8), .01, 45 * 0)
    # Gegenwand
    box(0, -3.5, 0, 7.6, .2, 3.3, wand, 0).visible_shadow = False
    bl._world('#fff4e0', '#ffe9c8', .62); bl._sun((58, 0, 62), 2.4, '#ffe2b0', 1.6)


if __name__ == '__main__':
    reset(11); welt()
    camera((0, -2.6, 1.6), (0, 3, 1.4), 26)
    render('k11_laden', 'a', {'gang': (0, 0, 0)}, exposure=.0)
