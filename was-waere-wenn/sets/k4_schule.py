"""Kurzgeschichte Nachsitzen (hochkant): Klassenzimmer und Flur in einer Welt, eine Ansicht.
Klasse x -3.8 .. 3.8, y .2 .. 8; Tafelwand y 8 (Tafel Mitte (-.4, 7.93, 1.75), 3,2 x 1,3), Pult Mitte (0, 6.5), Platte z .76 (x -.85 .. .85, y 6.15 .. 6.85), Fenster links, Uhr ohne Zeiger rechts neben der Tafel (2.35, 7.93, 2.3).
Schueler schauen nach +y. Tische (Mitte) x -2.4, 0, 2.4 und y 4.9, 3.6, 2.3, 1.1; Platte z .68, Stuehle y Tisch -.55 (x +-.32). Milos Tisch: (0, 4.9).
Tuer hinten rechts in der Wand y 0..(.2): Loch x 1.9 .. 2.9 (Mitte 2.4), 2.07 hoch. Davor der Flur: y -3 .. 0, x -6 .. 8."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=.02, rot=0, seg=3):
    _nb[0] += 1; k = (_nb[0] * 5 % 11) * .0004
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz + (k if sz > .03 else 0), m, bevel, rot, seg)


bl.box = box
r = random.Random(4)


def tisch(x, y, i):
    ho, ro = mat('#d2a062', .5, wood=True), mat('#4f7f8a', .4, .3); q = r.uniform(-1.5, 1.5)
    box(x, y, .64, 1.24, .52, .04, ho, .015, q)
    for s in (-1, 1): tube([(x + s * .54, y - .2, 0), (x + s * .54, y - .2, .62), (x + s * .54, y + .2, .62), (x + s * .54, y + .2, 0)], .018, ro)
    for s in (-1, 1):
        c = ('#e8553c', '#3f8fd0', '#efb52e', '#5db04a', '#8a5fd0')[(i * 2 + (s > 0)) % 5]; sx, sy = x + s * .32, y - .55
        box(sx, sy, .4, .36, .36, .035, mat(c, .5), .02); box(sx, sy - .18, .56, .36, .03, .26, mat(c, .5), .02)
        for a in (-.15, .15): tube([(sx + a, sy + .16, 0), (sx + a, sy + .16, .4), (sx + a, sy - .18, .4), (sx + a, sy - .18, .8)], .012, ro); cyl(sx + a, sy - .17, 0, .012, .4, ro, seg=8)
        if r.random() < .7: box(sx, y, .68, .24, .3, .012, mat(('#fffaf0', '#8fc4e0', '#f2b0a0', '#c9dca0')[(i + (s > 0)) % 4], .8), .003, r.uniform(-12, 12))
    cyl(x + .02, y + .16, .68, .04, .1, mat('#efb52e', .5), seg=14); [cyl(x + .02 + .02 * math.cos(a), y + .16 + .02 * math.sin(a), .7, .006, .14, c, seg=6) for a, c in ((0, '#e8553c'), (2, '#3f8fd0'), (4, '#5db04a'))]


def welt():
    w, so, l = mat('#f4dfae', .88, noise=.06, noise_scale=1.4, bump=.06), mat('#5f9f94', .55, noise=.05), mat('#fbf3e2', .5)
    for i in range(16):
        for j in range(16): box(-3.75 + i * .5, .45 + j * .5, -.1, .49, .49, .1 + r.uniform(0, .002), mat(('#c9b28a', '#b99f78')[(i + j) % 2], .5, noise=.1, noise_scale=3), .006)
    for i in range(30):
        for j in range(7): box(-6.2 + i * .5, -2.9 + j * .5 - .25, -.1, .49, .49, .1 + r.uniform(0, .002), mat(('#d9d2c0', '#a9bcc4')[(i + j) % 2], .4, noise=.08, noise_scale=3), .006)
    # Tafelwand
    box(0, 8.1, 0, 8, .2, 3.3, w, 0); box(0, 7.985, 0, 7.6, .03, 1.0, so, 0); box(0, 7.97, 1.0, 7.6, .06, .06, l, .01)
    box(-.4, 7.95, 1.06, 3.4, .06, 1.42, mat('#8a5a36', .5, wood=True), .02); box(-.4, 7.915, 1.12, 3.24, .02, 1.3, mat('#2f5f50', .95, noise=.14, noise_scale=2.5), 0); box(-.4, 7.86, 1.04, 3.3, .14, .035, mat('#8a5a36', .5, wood=True), .01)
    for x, c in ((-1.2, '#ffffff'), (-.6, '#ffd98a'), (.5, '#f2a0a0')): box(x, 7.85, 1.075, .09, .02, .02, c, .004)
    for R_, c, d in ((.28, '#c8433a', .06), (.24, '#fff8e8', .075)): o = cyl(2.35, 7.94, 0, R_, d, mat(c, .5), rot=(90, 0, 0)); o.location = (2.35, 7.94, 2.35)
    for i in range(12): a = i * math.pi / 6; box(2.35 + .195 * math.sin(a), 7.895, 2.35 + .195 * math.cos(a) - .014, .013, .01, .03, '#3a2a40', 0)
    box(2.4, 7.97, 1.15, .9, .02, .7, '#e9d8a8', .004); prism([(-.3, 0), (.32, .05), (.2, .4), (-.1, .5), (-.35, .25)], .01, '#7fae6a', (2.4, 7.95, 1.23)); prism([(-.1, .1), (.1, .08), (.05, .3)], .01, '#d98a5a', (2.45, 7.94, 1.28))
    # Fensterwand links, rechts Regal und Bilder
    F_ = (1.6, 3.7, 5.8); c = .2
    for y in F_: box(-3.9, (c + y - .75) / 2, 0, .2, y - .75 - c, 3.3, w, 0); box(-3.9, y, 0, .2, 1.5, .95, w, 0); box(-3.9, y, 2.75, .2, 1.5, .55, w, 0); c = y + .75
    box(-3.9, (c + 8) / 2, 0, .2, 8 - c, 3.3, w, 0); box(-3.785, 4.1, 0, .03, 7.8, .85, so, 0)
    for y in F_:
        for q in (-.75, 0, .75): box(-3.84, y + q, .93, .12, .07, 1.84, l, .01)
        for z in (.92, 2.1, 2.72): box(-3.838, y, z, .125, 1.56, .07, l, .01)
        box(-3.72, y, .86, .34, 1.7, .05, l, .01); cyl(-3.7, y + .4, .91, .07, .13, '#c9623a', r2=.09)
        for i in range(9): ball(-3.7 + r.uniform(-.09, .09), y + .4 + r.uniform(-.09, .09), 1.08 + r.uniform(0, .16), .06, mat('#5aa04a', .85, noise=.3), lumpy=.2, sub=2)
    box(-14, 4, -2, .1, 40, 16, mat('#9ad6f5', 1, emit=.9), 0)
    for i in range(7): ball(-9 + r.uniform(-1, 1), -3 + i * 2.4, .8 + r.uniform(0, .8), 1.5, mat('#6ab04e', .9, noise=.3, emit=.15), lumpy=.25, sub=3)
    box(3.9, 4.1, 0, .2, 8, 3.3, w, 0); box(3.785, 4.1, 0, .03, 7.8, 1.0, so, 0); box(3.77, 4.1, 1.0, .06, 7.8, .06, l, .01)
    for i in range(12):
        x, y, z = 3.77, 1.0 + (i % 6) * 1.0, 1.35 + (i // 6) * .66; box(x, y, z, .02, .62, .48, '#fffaf0', .003, r.uniform(-2, 2)); ball(x - .012, y + r.uniform(-.1, .1), z + .27, .12, mat(('#e8553c', '#3f8fd0', '#efb52e', '#5db04a')[i % 4]), (.08, 1, 1), sub=2); box(x - .013, y, z + .06, .008, .5, .09, ('#7fbf5a', '#8fc4e0')[i % 2], 0)
    # Pult
    ho = mat('#b8703a', .5, wood=True); box(0, 6.5, .71, 1.75, .74, .05, ho, .02); box(0, 6.2, .08, 1.62, .04, .63, mat('#d08a4a', .5, wood=True), .01)
    for s in (-1, 1): box(s * .8, 6.5, 0, .06, .64, .71, mat('#a5642f', .5, wood=True), .01)
    n = 0
    for y in (4.9, 3.6, 2.3, 1.1):
        for x in (-2.4, 0, 2.4):
            if y == 1.1 and x == 2.4: continue
            tisch(x, y, n); n += 1
    # Wand mit Tuer zum Flur
    for a, b, z0, z1 in ((-6.5, 1.9, 0, 3.3), (1.9, 2.9, 2.07, 3.3), (2.9, 8.5, 0, 3.3)): box((a + b) / 2, .1, z0, b - a, .2, z1 - z0, w, 0)
    fl = mat('#7fa8b8', .55, noise=.05)
    for y, s, m in ((-.012, -1, fl), (.212, 1, so)):
        for a, b in ((-6.5, 1.78), (3.02, 8.5)):
            b = min(b, 3.8) if s > 0 else b; a = max(a, -3.8) if s > 0 else a; box((a + b) / 2, y, 0, b - a, .03, 1.0, m, 0); box((a + b) / 2, y + s * .02, 1.0, b - a, .06, .06, l, .01)
        for x in (1.84, 2.96): box(x, y, 0, .12, .05, 2.17, l, .01)
        box(2.4, y, 2.07, 1.25, .052, .12, l, .01)
    box(3.35, -.02, 1.35, .42, .03, .3, '#fffaf0', .005); text('4B', 3.35, -.045, 1.5, .24, '#2f6fae')
    for i in range(7):                                               # Garderobe im Flur
        x = -3.4 + i * .62; tube([(x, -.03, 1.5), (x, -.12, 1.47), (x, -.13, 1.53)], .011, mat('#e0a83a', .3, .7)); ball(x, -.15, 1.18, .2, mat(('#e8553c', '#3f7fd1', '#efb52e', '#8a5fd0', '#5db04a')[i % 5], .95, noise=.1), (.8, .5, 1.25), lumpy=.18)
    box(-1.55, -.03, 1.5, 4.3, .05, .14, ho, .015); box(-1.55, -.3, .4, 4.3, .36, .05, ho, .015); [box(x, -.3, 0, .05, .32, .4, ho, .01) for x in (-3.6, -1.55, .5)]
    box(1, -3.1, 0, 15, .2, 3.3, mat('#efe0bc', .9, noise=.05), 0).visible_shadow = False; box(1, -2.985, 0, 15, .03, 1.0, fl, 0).visible_shadow = False
    for x, y in ((0, 4), (0, -1.4)): d = box(x if y > 0 else 1, y if y < 0 else 4.1, 3.3, 15 if y < 0 else 8, 3.4 if y < 0 else 8.2, .1, mat('#fbf4e4', .9), 0); d.visible_shadow = False
    for x, y in ((-1.8, 2.4), (1.8, 2.4), (-1.8, 5.6), (1.8, 5.6), (-3, -1.4), (2.4, -1.4), (6, -1.4)): box(x, y, 3.2, 1.3, .22, .08, mat('#fff6dc', emit=2.6), .02); area(x, y, 3.1, 1.0, 26, '#fff0d4')
    bl._world('#eef4ff', '#fff1dc', .62); bl._sun((56, 0, -68), 3.0, '#ffe6b8', 1.5)


if __name__ == '__main__':
    reset(4); welt()
    camera((0, 1, 1.6), (0, 8, 1.4), 26)
    render('k4_schule', 'a', {'pult': (0, 6.5, .76)}, exposure=.02)
