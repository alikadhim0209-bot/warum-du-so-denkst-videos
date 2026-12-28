"""Folge 7: Puppenhaus-Schnitt bei Nacht. Links das Feld mit dem Mond (x < 0), bei x = 0 die Aussenwand, dann euer Haus (drei Zimmer, x 0..7,2),
danach Haus an Haus bis x 27,6. Zwei Stockwerke zu 2,5 m, jedes Zimmer 2,4 m breit und 2 m tief (y 0..2), Vorderwaende fehlen.
Fahrten und Standorte: sets/fahrten/e7_hausschnitt.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g1hilfe import *

reset(74)
fein()
RB, RT, GH, DB = 2.4, 2.0, 2.5, .16                             # Raumbreite, Raumtiefe, Geschoss, Decke
CREME, WEISS = mat('#f3e4c8', .7), mat('#fff6e4', .6)
HOLZ, HOLZ2, HELL = mat('#b06a35', .5, wood=True), mat('#8a4d26', .6, wood=True), mat('#d9a066', .5, wood=True)


def tapete(x0, z0, art, c2, seed=0, y=RT - .006, links=False):
    """Muster auf der Rueckwand (links=True: auch auf der linken Seitenwand)."""
    L = []
    X0, X1, Z0, Z1 = x0 + .07, x0 + RB - .07, z0 + .82, z0 + GH - DB - .03

    def P(u, z, r, n, zack=False, wand='h'):
        pts = [(math.cos(k / n * 6.283 + 1.57) * r * (.45 if zack and k % 2 else 1), math.sin(k / n * 6.283 + 1.57) * r * (.45 if zack and k % 2 else 1)) for k in range(n)]
        L.append([(u + a, y, z + b) if wand == 'h' else (x0 + .066, u + a, z + b) for a, b in pts])
    if art == 'streif':
        x = X0 + .08
        while x < X1 - .05:
            L.append([(x, y, Z0), (x + .075, y, Z0), (x + .075, y, Z1), (x, y, Z1)]); x += .22
    elif art == 'zick':
        for j in range(6):
            z = Z0 + .1 + j * .24
            n = 14
            w = (X1 - X0) / n
            for i in range(n):
                a, b = (0, .1) if i % 2 else (.1, 0)
                L.append([(X0 + i * w, y, z + a), (X0 + (i + 1) * w, y, z + b), (X0 + (i + 1) * w, y, z + b + .035), (X0 + i * w, y, z + a + .035)])
    else:
        n, zack, r, s = {'stern': (10, True, .05, .3), 'punkt': (12, False, .042, .24), 'raute': (4, False, .06, .22), 'blume': (12, False, .03, .3)}[art]
        for w, u0, u1 in [('h', X0, X1)] + ([('l', .08, RT - .05)] if links else []):
            j, z = 0, Z0 + .1
            while z < Z1 - .04:
                u = u0 + (.08 if j % 2 == 0 else .08 + s / 2)
                while u < u1 - .04:
                    if art == 'blume':
                        for k in range(5):
                            P(u + math.cos(k * 1.257) * .034, z + math.sin(k * 1.257) * .034, .022, 8, False, w)
                    else:
                        P(u, z, r * (1 if (j + int(u * 9)) % 3 else .7), n, zack, w)
                    u += s
                z += s * .62; j += 1
    flaechen(L, mat(c2, .85))


def kissen(b, c, h=.12):
    ball(0, 0, h * .5, .5, mat(c, .95), scale=(b, .4, h * 1.1), sub=4)


def bett(rahmen, decke, muster=None, l=1.86, b=.92, zu=False, kopfteil=True):
    """Bett entlang +y, Kopfende bei y = 0 (vorn), Mitte x = 0. zu: Decke liegt ueber einem Koerper, sonst aufgeschlagen."""
    box(0, l / 2, .16, b, l, .16, rahmen, .025); box(0, l / 2, .3, b - .08, l - .08, .16, mat('#f4efe4', .9), .05)
    for sx in (-1, 1):
        for y in (.06, l - .06):
            box(sx * (b / 2 - .05), y, 0, .07, .07, .2, rahmen, .012)
    box(0, l - .02, .1, b + .04, .06, .62, rahmen, .03)
    if kopfteil:
        box(0, .02, .1, b + .04, .06, .78, rahmen, .03)
    bau(lambda: kissen(b * .82, '#fffaf0'), 0, .3, .44)
    D = mat(decke, .95, noise=.08, noise_scale=10)
    if zu:
        def f(u, v):                                             # Koerper unter der Decke: Schulter vorn, Fuesse hinten
            x, y = (u - .5) * (b + .1), .58 + v * (l - .68)
            k = max(0, 1 - ((x + .02) / .3) ** 2) ** .55
            hoch = (.25 - .1 * v + .05 * math.exp(-((v - .93) / .07) ** 2)) * k
            e = min(1, v / .16)
            hoch *= (e * (2 - e)) ** .5                           # vorn rund geschlossen, kein Tunnel
            rand = max(0, abs(x) / (b / 2 + .05) - .86) / .14
            return (x, y, .485 + hoch + .012 * math.sin(v * 17 + u * 5) * k - .2 * rand ** 2)
        tuch(f, 40, 40, D)
        box(0, .6, .47, b - .1, .1, .05, D, .02)
    else:
        def f(u, v):
            x, y = (u - .5) * (b + .1), .95 + v * (l - 1.05)
            rand = max(0, abs(x) / (b / 2 + .05) - .86) / .14
            return (x, y, .49 + .02 * math.sin(v * 9 + u * 4) - .2 * rand ** 2)
        tuch(f, 30, 24, D)
        def g(u, v):                                             # aufgeschlagene Ecke
            return ((u - .5) * (b + .06), .78 + v * .34 + .1 * u, .5 + .075 * math.sin(v * math.pi) + .012 * math.sin(u * 11))
        tuch(g, 26, 10, mat('#fff6e4', .95))
    if muster:
        L = []
        for i in range(4):
            for j in range(4):
                u, v = .2 + i * .2 + (j % 2) * .06, (.16 if zu else .3) + j * (.22 if zu else .2)
                p = f(min(u, .86), v)
                L.append([(p[0] + math.cos(k / 10 * 6.283) * .035 * (.45 if k % 2 else 1), p[1] + math.sin(k / 10 * 6.283) * .035 * (.45 if k % 2 else 1), p[2] + .012) for k in range(10)])
        flaechen(L, mat(muster, .9))


def lampe(x, y, z, c, an=False):
    cyl(x, y, z, .055, .025, HOLZ2); cyl(x, y, z + .02, .012, .14, mat('#e0a93c', .3, .6)); cyl(x, y, z + .14, .1, .13, mat(c, .8, emit=1.5) if an else mat(c, .8), r2=.055)
    if an:
        point(x, y - .12, z + .34, 11, '#ffc470', .08)


def zimmer(x0, z0, c, sock, muster, mc, boden, t, seed, an=False):
    """Ein Zimmer. t = Woerterbuch mit den Eigenheiten."""
    r = random.Random(seed)
    xm = x0 + RB / 2
    W_, S_ = mat(c, .85, noise=.05, noise_scale=2), mat(sock, .8, noise=.05)
    box(xm, RT + .06, z0, RB, .12, GH - DB, W_, 0)
    box(xm, RT - .012, z0, RB - .1, .024, .74, S_, 0); box(xm, RT - .025, z0 + .74, RB - .1, .05, .05, WEISS, .01); box(xm, RT - .025, z0, RB - .1, .05, .1, WEISS, .01)
    for s, x in ((1, x0 + .06), (-1, x0 + RB - .06)):
        box(x - s * .03, RT / 2, z0, .06, RT, GH - DB, W_, 0); box(x + s * .004, RT / 2, z0, .012, RT, .74, S_, 0); box(x + s * .012, RT / 2, z0 + .74, .03, RT, .05, WEISS, .008)
    tapete(x0, z0, muster, mc, seed, links=t.get('links', False))
    n = 8
    for i in range(n):
        k = 1 - .05 * (i * 3 % 4)
        q = '#%02x%02x%02x' % tuple(int(int(boden[j:j + 2], 16) * k) for j in (1, 3, 5))
        box(xm, RT * (i + .5) / n, z0 - .05, RB - .1, RT / n - .006, .05, mat(q, .55, wood=True), .004)
    box(xm, RT / 2 + .02, z0 - DB, RB, RT, DB - .05, mat('#e9d9bc', .8), 0)
    A = t.get('typ', 'A') == 'A'
    if t.get('du'):
        bau(lambda: bett(HELL, '#e8873a', '#fff0c8', zu=True, kopfteil=False), x0 + .58, .04, z0)
    elif A:                                                      # Bett links, Kopf hinten
        bau(lambda: bett(t['holz'], t['decke'], t.get('muster')), x0 + .58, 1.93, z0, 180)
    else:                                                        # Bett quer an der Rueckwand, Kopf links
        bau(lambda: bett(t['holz'], t['decke'], t.get('muster'), l=1.8, b=t.get('b', .84)), x0 + .16, 1.94 - t.get('b', .84) / 2, z0, -90)
    nx = x0 + 1.32 if A else x0 + 2.13
    box(nx, 1.77, z0, .34, .32, .46, t['holz'], .015); box(nx, 1.605, z0 + .24, .28, .014, .16, HELL, .008); ball(nx, 1.59, z0 + .32, .016, mat('#e0a93c', .3, .6), sub=2)
    lampe(nx, 1.77, z0 + .46, t['lampe'], an)
    rx, ry = (x0 + 1.72, .75) if A else (x0 + 1.45, .55)
    cyl(rx, ry, z0 + .001, 1, .012, mat(t['teppich'], 1, noise=.12), seg=48).scale = (.52, .42 if A else .36, 1)
    cyl(rx, ry, z0 + .003, 1, .013, mat(t['teppich2'], 1), seg=48).scale = (.4, .32 if A else .27, 1)
    for s in (0, .13):                                           # Hausschuhe
        ball((x0 + 1.15 if A else x0 + .75) + s, .42 if A else .82, z0 + .035, .065, mat(t['decke'], .95), scale=(.65, 1.35, .55), sub=2)
    bx = x0 + 1.78 if A else x0 + .85
    art = t.get('wand', 'bild')
    if 'bild' in art:
        bau(lambda: picture(0, 0, 0, .52, .4, t.get('bc', '#8fb8e0'), '#ffe28a', frame='#c98748'), bx, RT, z0 + 1.42)
    if 'regal' in art:
        box(bx, RT - .12, z0 + 1.42, .8, .22, .035, HOLZ, .008)
        for i in range(9):
            h = r.uniform(.16, .24)
            box(bx - .34 + i * .055, RT - .12, z0 + 1.455, .045, .15, h, r.choice(('#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#f4efe2', '#8a5fd0')), .005)
        ball(bx + .27, RT - .12, z0 + 1.53, .075, mat(t.get('ding', '#e0a93c'), .4), sub=3)
    if 'spiegel' in art:
        cyl(bx, RT - .03, z0 + 1.55, .22, .03, HOLZ, rot=(90, 0, 0), bevel=.008); cyl(bx, RT - .045, z0 + 1.55, .185, .02, mat('#b9cdf2', .1), rot=(90, 0, 0))
    if 'schrank' in t:
        box(x0 + 2.08, 1.72, z0, .46, .5, 1.75, mat(t['schrank'], .6), .02)
        for s in (-1, 1):
            box(x0 + 2.08 + s * .112, 1.465, z0 + .1, .21, .02, 1.55, WEISS if t['schrank'] != '#f3e4c8' else HELL, .01); ball(x0 + 2.08 + s * .03, 1.445, z0 + .85, .016, mat('#e0a93c', .3, .6), sub=2)
    if 'pflanze' in t:
        bau(lambda: plant(0, 0, .75, t['pflanze']), x0 + 2.12, 1.6 if A else .35, z0)
    if t.get('extra'):
        t['extra'](x0, z0)


# ---------- Eigenheiten ----------
def x_du(x, z):
    box(x + 1.78, 1.86, z + 1.3, .9, .24, .035, HOLZ, .008)
    for i, c in enumerate(('#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#8a5fd0')):
        box(x + 1.42 + i * .06, 1.86, z + 1.335, .05, .16, .2 - .02 * (i % 3), c, .005)
    ball(x + 1.86, 1.86, z + 1.42, .085, mat('#e8873a', .5), sub=3); cyl(x + 2.08, 1.86, z + 1.335, .04, .16, mat('#4f9bc4', .4), r2=.05)
    box(x + 2.02, .22, z, .42, .3, .26, mat('#4f9bc4', .8), .03); ball(x + 2.02, .22, z + .34, .1, mat('#ffd23e', .6), sub=3)


def x_eltern(x, z):
    bau(lambda: picture(0, 0, 0, .3, .36, '#e7a0a8', '#fff3d6'), x + 1.95, RT, z + 1.4)


def x_opa(x, z):                                               # Koffer, Gehstock
    box(x + 2.05, .35, z, .5, .2, .36, mat('#a5642f', .7), .03); box(x + 2.05, .35, z + .13, .515, .21, .03, mat('#e0a93c', .4, .4), .005); tube([(x + 1.97, .35, z + .36), (x + 1.97, .35, z + .42), (x + 2.13, .35, z + .42), (x + 2.13, .35, z + .36)], .012, '#5a3322')
    tube([(x + 1.62, 1.92, z), (x + 1.62, 1.94, z + .8), (x + 1.6, 1.92, z + .88), (x + 1.54, 1.9, z + .86)], .015, HOLZ2)


def x_polizei(x, z):                                            # Uniformjacke am Haken, Spielzeugauto
    box(x + 1.85, 1.95, z + 1.75, .5, .05, .08, HOLZ, .01); box(x + 1.85, 1.9, z + 1.05, .36, .1, .68, mat('#2f4f94', .9), .05); box(x + 1.85, 1.845, z + 1.1, .015, .01, .58, '#e0a93c', 0)
    for i in range(3):
        ball(x + 1.885, 1.84, z + 1.2 + i * .17, .016, mat('#ffd23e', .3, .6), sub=2)
    box(x + .4, 1.88, z + 1.4, .7, .2, .035, HOLZ, .008); box(x + .36, 1.88, z + 1.45, .3, .13, .08, mat('#f4f4f8', .4), .03); box(x + .36, 1.88, z + 1.52, .16, .11, .07, mat('#3f7fd1', .4), .025); ball(x + .36, 1.88, z + 1.61, .022, mat('#4f8bff', emit=.6), sub=2)


def x_lehrer(x, z):                                             # kleine Tafel, Buecherturm, Globus
    box(x + 1.72, 1.96, z + 1.28, .84, .04, .58, HOLZ, .015); box(x + 1.72, 1.935, z + 1.33, .74, .012, .48, mat('#2c7a58', .9), .004)
    for i, w in enumerate((.42, .3, .36)):
        box(x + 1.66, 1.926, z + 1.68 - i * .11, w, .004, .016, '#f4fff4', 0)
    for i, c in enumerate(('#e8553c', '#3f7fd1', '#ffbf3a', '#4da85c', '#8a5fd0')):
        box(x + 2.08 + (i % 2) * .02, .4, z + i * .055, .3, .22, .052, c, .006, i * 9)
    ball(x + 2.09, .4, z + .37, .1, mat('#4f9bc4', .4), sub=3)


def x_baecker(x, z):                                            # Schuerze, Rollholz
    box(x + 1.9, 1.96, z + 1.7, .5, .04, .07, HOLZ, .01); box(x + 1.78, 1.93, z + 1.08, .28, .05, .58, WEISS, .03); walze(x + 2.05, 1.93, z + 1.45, .04, .3, HELL); walze(x + 2.05, 1.93, z + 1.45, .018, .42, HOLZ2)
    ball(x + 2.08, .4, z + .14, .16, mat('#e2a258', .9, noise=.2), scale=(1.2, 1, .8), sub=3); cyl(x + 2.08, .4, z, .22, .1, mat('#b5793a', .9), r2=.26)


def x_kranz(x, z):                                              # Hutstaender, Hundekorb: Mitte (x + 1.55, .5)
    tube([(x + 2.14, 1.2, z), (x + 2.14, 1.2, z + 1.7)], .02, HOLZ2); cyl(x + 2.14, 1.2, z, .16, .03, HOLZ2)
    for a in range(4):
        tube([(x + 2.14, 1.2, z + 1.6), (x + 2.14 + math.cos(a * 1.57) * .12, 1.2 + math.sin(a * 1.57) * .12, z + 1.72)], .012, HOLZ2)
    cyl(x + 2.14, 1.2, z + 1.72, .16, .02, mat('#5a4a6c', .9)); cyl(x + 2.14, 1.2, z + 1.73, .1, .12, mat('#5a4a6c', .9), r2=.085, bevel=.02)
    k = (x + 1.62, .42)
    for i in range(3):
        tube([(k[0] + math.cos(t / 24 * 6.283) * (.27 + .02 * i), k[1] + math.sin(t / 24 * 6.283) * (.2 + .02 * i), z + .04 + i * .055) for t in range(24)], .034, mat(('#c98948', '#b5763a')[i % 2], .95), True)
    ball(k[0], k[1], z + .06, .27, mat('#d8573f', .95), scale=(1, .74, .3), sub=3)
    bau(lambda: box(0, 0, 0, .11, .04, .035, '#fff6e4', .015), k[0] - .45, .2, z, 25)
    for s in (-1, 1):
        ball(k[0] - .45 + s * .05, .2 + s * .025, z + .018, .026, '#fff6e4', sub=2)


H_, H2_ = HOLZ, HOLZ2
W1, W2, W3 = WEISS, mat('#7a9bb8', .6), mat('#c96a5a', .6)
# Farben je Zimmer: Wand, Sockel, Muster, Musterfarbe, Boden, Eigenheiten, Lampe an
UNTEN = [
    ('#4a5fc0', '#34479c', 'stern', '#e6ecff', '#a9713f', dict(du=1, links=True, wand='', lampe='#ffd23e', teppich='#e8873a', teppich2='#fff0c8', decke='#e8873a', holz=HELL, extra=x_du), 0),
    ('#e7a9a0', '#a85a5c', 'blume', '#fff0e4', '#b57a48', dict(typ='B', b=1.2, decke='#b5485c', muster='#ffd9c8', holz=H2_, lampe='#fff0c8', teppich='#b5485c', teppich2='#f6d9c0', bc='#e7c08a', extra=x_eltern), 0),
    ('#a9c79a', '#5a8a68', 'streif', '#c4dbb4', '#9c6a3e', dict(decke='#e0a93c', muster='#fff0c8', holz=H_, lampe='#5a8a68', teppich='#5a8a68', teppich2='#e8e0b8', wand='bild', bc='#a9d0b0', extra=x_opa), 1),
    ('#8fb0dc', '#4a6ea8', 'raute', '#a9c4ea', '#a5703f', dict(decke='#3f6ab8', muster='#ffe28a', holz=W1, lampe='#ffd23e', teppich='#3f6ab8', teppich2='#d4e0f4', wand='', extra=x_polizei), 0),
    ('#e0c48a', '#8a6a3e', 'punkt', '#f0dcae', '#8f5f38', dict(typ='B', decke='#4f8f74', holz=H2_, lampe='#4f8f74', teppich='#8a5a3e', teppich2='#e8d0a0', wand='', extra=x_lehrer), 0),
    ('#f0d0a0', '#c98a4c', 'zick', '#fae4c0', '#b57a48', dict(decke='#f4ead0', muster='#e2a258', holz=H_, lampe='#e8553c', teppich='#c98a4c', teppich2='#fff0d0', wand='', extra=x_baecker), 0),
    ('#b8a4d0', '#6f5a94', 'streif', '#cbbae0', '#9c6a3e', dict(typ='B', decke='#7a5aa8', holz=H2_, lampe='#ffd98a', teppich='#6f5a94', teppich2='#e0d4ee', wand='bild', bc='#c9b0dc', extra=x_kranz), 1),
    ('#f0b07a', '#b5643c', 'raute', '#f8c89c', '#a9713f', dict(decke='#e8553c', muster='#fff0c8', holz=W1, lampe='#fff0c8', teppich='#b5643c', teppich2='#ffe0b8', wand='regal'), 0),
    ('#9cc8c4', '#4a8a8c', 'blume', '#e4f4ec', '#b57a48', dict(typ='B', decke='#f08aa8', muster='#ffffff', holz=W1, lampe='#f08aa8', teppich='#f08aa8', teppich2='#ffe4ec', wand='regal', ding='#ff6f91'), 0),
    ('#d8b0b8', '#94606c', 'punkt', '#ecccd2', '#8f5f38', dict(decke='#94606c', holz=H_, lampe='#ffd98a', teppich='#94606c', teppich2='#f0d8dc', wand='spiegel', pflanze='#e07a3f'), 0),
    ('#c4c890', '#7a8450', 'streif', '#d8dcac', '#9c6a3e', dict(typ='B', decke='#5f7f3c', holz=H_, lampe='#e0a93c', teppich='#7a8450', teppich2='#eef0cc', wand='bild'), 0)]
OBEN = [
    ('#f2c87e', '#b87a3c', 'raute', '#fadca4', '#a5703f', dict(typ='B', decke='#3f8f8a', holz=W1, lampe='#3f8f8a', teppich='#3f8f8a', teppich2='#dcefe4', wand='regal'), 0),
    ('#9fc4dc', '#5078a0', 'punkt', '#c8e0ee', '#b57a48', dict(decke='#e8b04a', holz=H_, lampe='#fff0c8', teppich='#5078a0', teppich2='#dceaf4', wand='bild', pflanze='#d9573f'), 0),
    ('#d8a4b4', '#8f5474', 'blume', '#fbe4ea', '#9c6a3e', dict(typ='B', decke='#8f5474', muster='#ffd9e4', holz=W1, lampe='#ffd98a', teppich='#8f5474', teppich2='#f4dce4', wand='spiegel'), 0),
    ('#b4c88c', '#6a8a44', 'zick', '#cce0a8', '#a9713f', dict(decke='#d9693a', holz=H2_, lampe='#d9693a', teppich='#6a8a44', teppich2='#e8f0cc', wand='regal', ding='#e8553c'), 1),
    ('#b0a8dc', '#64589c', 'stern', '#f4f0ff', '#8f5f38', dict(decke='#ffbf3a', muster='#ffffff', holz=W1, lampe='#ffbf3a', teppich='#64589c', teppich2='#dcd8f4', wand='bild', schrank='#8a7ac0'), 0),
    ('#ecb494', '#a85c44', 'streif', '#f6cbb2', '#b57a48', dict(typ='B', decke='#c4584a', holz=H_, lampe='#fff0c8', teppich='#a85c44', teppich2='#fbe0d0', wand='bild'), 0),
    ('#94ccb4', '#3f8468', 'punkt', '#c4e8d8', '#9c6a3e', dict(decke='#f2e0b0', muster='#3f8468', holz=H_, lampe='#ffd98a', teppich='#3f8468', teppich2='#dcf0e4', wand='regal', ding='#ffd23e'), 0),
    ('#e0cc94', '#94783c', 'blume', '#fff8dc', '#a5703f', dict(typ='B', decke='#5a7ab8', holz=H2_, lampe='#5a7ab8', teppich='#94783c', teppich2='#f6ecc8', wand='spiegel'), 0),
    ('#c89cb8', '#7c4c70', 'raute', '#dcbad0', '#b57a48', dict(decke='#7c4c70', muster='#ffd9f0', holz=W1, lampe='#ffd98a', teppich='#7c4c70', teppich2='#f0dce8', wand='bild', schrank='#f3e4c8'), 1),
    ('#a4b8e0', '#5468a4', 'zick', '#c4d2f0', '#8f5f38', dict(typ='B', decke='#e8873a', holz=H_, lampe='#e8873a', teppich='#5468a4', teppich2='#dce4f6', wand='regal'), 0),
    ('#e8c0a0', '#a06c48', 'stern', '#fff4e4', '#a9713f', dict(decke='#4f9f78', holz=H_, lampe='#fff0c8', teppich='#a06c48', teppich2='#fae6d4', wand='bild', pflanze='#3f8fc9'), 0)]

# ---------- Haeuser: (x links, Zahl der Zimmer, Fassade, Dach, Dachhoehe, Form) ----------
HAEUSER = [(0, 3, '#f0c878', '#c4553c', 2.3, 'giebel'), (7.5, 2, '#a9c4b4', '#7a4a5c', 2.0, 'walm'), (12.6, 2, '#e0a48c', '#5a5a8c', 2.5, 'giebel'), (17.7, 2, '#d8cc9c', '#a8523f', 1.9, 'walm'), (22.8, 2, '#b4a8cc', '#4f6a7c', 2.4, 'giebel')]
nr = 0
for hx, n, fa, da, dh, form in HAEUSER:
    b = n * RB
    FA = mat(fa, .9, noise=.06, noise_scale=1.5)
    for x in (hx - .075, hx + b + .075):                          # Aussenwaende, dick, vorn heller Schnitt
        box(x, RT / 2 + .06, -.4, .15 if x > 0 else .22, RT + .12, 2 * GH + .4, FA, 0)
        box(x, -.012, -.16, .15 if x > 0 else .22, .03, 2 * GH + .16, CREME, .004)
    box(hx + b / 2, RT + .17, -.4, b + .3, .1, 2 * GH + .4, FA, 0)
    for i in range(1, n):
        box(hx + i * RB, -.012, 0, .12, .03, 2 * GH, CREME, .004)
    for z in (-DB, GH - DB, 2 * GH - DB):
        box(hx + b / 2, -.014, z, b + .02, .034, DB, CREME, .004)
    box(hx + b / 2, RT / 2, 2 * GH - DB, b, RT, DB, CREME, 0)
    box(hx + b / 2, RT / 2 + .05, -.6, b + .3, RT + .3, .44, mat('#8f8494', .9, noise=.12), .02)
    # Dach
    z, x0, x1 = 2 * GH, hx - .4, hx + b + .4
    m = (x0 + x1) / 2
    DA = mat(da, .9, noise=.22, noise_scale=8, bump=.4)
    if form == 'giebel':
        prism([(hx - .15, 0), (hx + b + .15, 0), (m, dh)], RT + .2, FA, (0, RT / 2 + .06, z))
        sl, an_ = math.hypot((x1 - x0) / 2, dh + .08), math.atan2(dh, b / 2 + .15)
        sl = (b / 2 + .5) / math.cos(an_)
        for s in (-1, 1):
            o = box(0, 0, 0, sl, RT + .75, .15, DA, .03); o.location = (m + s * (b / 2 + .5) / 2, RT / 2, z + dh / 2 - .35 * math.tan(an_) / 2 + .09); o.rotation_euler = (0, s * an_, 0)
        cyl(m, -.09, z + dh * .4 - .02, .3, .04, CREME, rot=(90, 0, 0)); cyl(m, -.115, z + dh * .4 - .02, .24, .04, mat('#4a5a9c', .2, emit=.25), rot=(90, 0, 0)); box(m, -.14, z + dh * .4 - .24, .035, .02, .48, CREME, 0); box(m, -.14, z + dh * .4 - .017, .48, .02, .035, CREME, 0)
    else:
        prism([(x0, 0), (x1, 0), (x1 - 1.3, dh), (x0 + 1.3, dh)], RT + .7, DA, (0, RT / 2 + .02, z))
        for k in range(1, 6):
            q = k / 6
            box(m, -.34, z + dh * q, (x1 - x0) - 2.6 * q, .025, .035, mat(da, .9, emit=.05), .008)
    box(m, -.33, z - .08, x1 - x0 + .02, .09, .13, CREME, .02)
    box(hx + b * .74, RT * .6, z + dh * .3, .5, .45, dh * 1.1, mat('#a8604c', .9, noise=.15), .02); box(hx + b * .74, RT * .6, z + dh * 1.38, .6, .55, .1, CREME, .02)
    for i in range(n):
        for f, T in enumerate((UNTEN, OBEN)):
            c = T[nr + i]
            zimmer(hx + i * RB, f * GH, *c[:5], c[5], 100 + nr * 2 + f, bool(c[6]))
    nr += n
# Aussenwand eures Hauses: Ziegel, Efeu, Fallrohr
for i in range(22):
    for j in range(5):
        if random.random() < .5:
            box(-.225, .15 + j * .4 + (i % 2) * .2, -.1 + i * .23, .02, .36, .2, mat(random.choice(('#e6b45c', '#dca650', '#f0c878')), .9), .01)
cyl(-.32, .3, -.3, .045, 5.3, mat('#a8763f', .4, .4))
for i in range(26):
    ball(-.3 + random.uniform(-.05, .05), 1.0 + random.uniform(-.6, .7) * (1 - i / 40), -.1 + i * .13, random.uniform(.11, .19), mat('#4a7f5c', .9, noise=.3, noise_scale=5), lumpy=.35, sub=3)

# ---------- Boden: Gehweg, Strasse, links das Feld ----------
GZ = -.2
box(14, -1.05, GZ - .1, 32, 1.9, .1, mat('#8f8aa8', .9), 0)
for i in range(54):
    for j in range(3):
        box(-1.4 + i * .6 + (j % 2) * .3, -.42 - j * .6, GZ - .05, .585, .585, .062, mat(random.choice(('#b4a8b8', '#a89cae', '#bfb4c0')), .9, noise=.08), .013, seg=2) if i < 34 else None
box(16, -.05, GZ - .1, 34, .3, .12, mat('#5f8f68', .95), .02)
for i in range(34):
    box(-1.4 + i * .95, -2.05, GZ - .1, .93, .2, .14, mat('#cfc8d4', .9, noise=.08), .025)
box(8, -5.2, GZ - .14, 90, 6.1, .1, mat('#5c6086', .92, noise=.12, noise_scale=8), 0)
for i in range(18):
    box(-20 + i * 2.8, -5.1, GZ - .09, 1.4, .13, .053, '#d9d8e6', 0)
terrain(140, 90, mat('#4f8a6a', .95, noise=.2, noise_scale=.6), 0, 44.4, GZ - .06)
terrain(140, 40, mat('#4f8a6a', .95, noise=.2, noise_scale=.6), 0, -28.4, GZ - .06)
box(-22, -1.4, GZ - .1, 42, 1.3, .08, mat('#5a9270', .95, noise=.2, noise_scale=2), .02)
for i in range(26):                                               # Ackerfurchen bis zum Horizont
    x = -1.6 - i * .95
    o = box(x, 13.5, GZ - .08, .5, 27, .2, mat(('#8f7a6c', '#9c8876')[i % 2], .95, noise=.2, noise_scale=2), .09)
    for j in range(16):
        if i < 14:
            q = -.2 + j * .62 + (i % 2) * .3
            for k in range(3):
                b_ = ball(x + random.uniform(-.06, .06), q, GZ + .17, .085, mat('#7fb06a', .9), scale=(.35, 1, 1.35), sub=2); b_.rotation_euler = (0, 0, k * 1.05)
for i in range(16):                                               # Zaun am Feldrand
    x = -1.1 - i * 1.5
    box(x, -.62, GZ - .1, .1, .1, .95, HOLZ2, .015)
for z in (.22, .5):
    box(-12.2, -.68, GZ + z, 23, .045, .09, HOLZ, .012)
grass(-20, -2.0, -.4, -.75, 1300, '#6fae7c', .13); grass(-20, -1.0, 20, -.62, 0, '#6fae7c', .1) if 0 else None
for x, y in ((-7.4, 9), (-15, 14), (-23, 7)):
    tree(x, y, 4.2, '#4a8468', s=1.1)
for x, y, s in ((-4.6, 5.0, 1.0), (-11, 8, 1.2)):                      # Heuballen
    o = walze(x, y, GZ + .62 * s, .62 * s, 1.1 * s, mat('#d9b868', .95, noise=.25, noise_scale=9), bevel=.05); o.rotation_euler.z = .5
for i in range(22):                                               # Huegel und Baumreihen hinten
    ball(-70 + i * 6.4, 58 + (i % 3) * 6, GZ - 2, 8.5, mat(('#46689c', '#3f5f90')[i % 2], 1), lumpy=.12, sub=3)
for x, y, h in ((2.6, 7, 6.4), (10.4, 6.5, 6.8), (16, 7.5, 6.4), (22, 6.8, 7.0), (28.5, 5, 6.2), (30.5, 3, 5.0)):
    tree(x, y, h, '#3f7864', s=1.5)
lamp_post(11.9, -1.75, 3.3, '#2f3550', True)
for o in list(bpy.context.scene.objects)[-4:]:
    o.location.z += GZ
point(11.9, -1.9, 3.0, 26, '#ffce86', .2); lamp_post(24.6, -1.75, 3.3, '#2f3550', True)

# ---------- Himmel, Mond, Licht ----------
licht_egal([ball(-17.5, 50, 16.5, 3.1, mat('#fff4cf', emit=.95), sub=4)] + [ball(-17.5 + a, 47.1, 16.5 + b, r_, mat('#f0e0b4', emit=.8), scale=(1, .1, 1), sub=3) for a, b, r_ in ((-1.0, .8, .62), (.9, -.6, .8), (.5, 1.5, .4), (-.8, -1.4, .45))])
licht_egal([ball(-75 + random.random() * 150, 80, 8 + random.random() ** 1.3 * 44, random.uniform(.09, .24), mat('#ffffff', emit=1.8), sub=1) for i in range(150)])
bl._sun((50, 0, -32), 2.1, '#b4c4ff', 2.5)
bl._world('#1f2c78', '#5a70cc', .85)
area(8, -8, 7, 16, 420, '#a4b4ff', rot=(48, 0, 0))
ANK = {'du': (.58, .34, .52), 'papa': (1.75, .5, 0), 'eltern': (2.4 + 1.45, .5, 0), 'gast': (4.8 + 1.7, .7, 0), 'polizist': (7.5 + 1.7, .7, 0), 'brandt': (9.9 + 1.45, .5, 0), 'baecker': (12.6 + 1.7, .7, 0), 'kranz': (15.0 + .95, .5, 0), 'hund': (15.0 + 2.15, .4, 0)}
camera((5.5, -13, 3.6), (6.5, 1, 2.4), 25)
render('e7_hausschnitt', 'a', ANK, exposure=.15)
