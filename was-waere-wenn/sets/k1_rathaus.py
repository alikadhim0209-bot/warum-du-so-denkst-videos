"""Kurzgeschichte Ausgang: das Rathaus (hochkant). Eine Kulisse, je Tuer ein Raum mit eigener Farbe. Mitte der Tuer immer x 0, Rueckwand y 3 (Loch 1,00 x 2,07 fuer k.tuer), Raum nach vorn (-y) offen.
f Flur (creme): Gang laengs y von -3 bis 15, x -1.7 .. 1.7, Tueren 1 bis 4 abwechselnd links und rechts, Schilder AUSGANG in beide Richtungen, Fenster rechts bei y 2.2: Achterbahn im Bau.
r Ratssaal (blau): langer Tisch laengs y (x -.75 .. .75, y -3.2 .. 1.6, Platte z .75), Plaetze x +-1.15.
b Buehne (rot): Vorhang bei y 0 mit Spalt x 0, Buehnenkante y -2.6 (z 0), davor der Saal (Boden z -1). Gasse links x -3.2, rechts x 3.2.
h Erste Hilfe (mint): Matte Mitte (0, .4), Skelett links, Regal rechts.
t Trauzimmer (rosa, gold): Blumenbogen y 1.9, Tisch des Beamten (0, 1.35), Mittelgang, Gaeste x +-1.3 .. 2.4.
s Sofa im dritten Stock (orange): Sofa Mitte (0, 1.9), Sitz z .44, rechts Tuer FUNDBUERO.
a dieselbe Wohnung, Blick durch die offene Tuer nach draussen: Wand y 0 mit Loch x -.5 .. .5, dahinter Wiese, Sonne, fertige Achterbahn."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl


def loch(x0, x1, y, h, m, tx=0, b=1.0, th=2.07, t=.2):
    """Wand mit Tuerloch."""
    for a, c in ((x0, tx - b / 2), (tx + b / 2, x1)):
        if c - a > .01: box((a + c) / 2, y + t / 2, 0, c - a, t, h, m, 0)
    box(tx, y + t / 2, th, b, t, h - th, m, 0)
    w = mat('#fbf3e2', .5)
    for s in (-1, 1): box(tx + s * (b / 2 + .06), y - .015, 0, .12, .05, th + .1, w, .01)
    box(tx, y - .02, th, b + .25, .052, .13, w, .01)


def dahinter(y):
    """Stueck Flur hinter der offenen Tuer."""
    box(0, y + 2.2, 0, 7, .1, 3.4, mat('#f0dfb8', noise=.05), 0); box(0, y + 1.2, -.1, 7, 2.2, .1, mat('#cfa777', .6, noise=.1), 0); box(0, y + 2.14, 0, 7, .06, .9, mat('#b98a5a', .6, wood=True), .01)
    area(0, y + 1.2, 2.9, 1.6, 40, '#ffe6bd')


def boden(f, f2, x0=-4, x1=4, y0=-7, y1=3.2, k=.5):
    r = random.Random(3); nx, ny = int((x1 - x0) / k), int((y1 - y0) / k)
    a, b = mat(f, .45, noise=.08, noise_scale=3), mat(f2, .45, noise=.08, noise_scale=3)
    for i in range(nx):
        for j in range(ny):
            box(x0 + (i + .5) * k, y0 + (j + .5) * k, -.1, k - .008, k - .008, .1 + r.uniform(0, .002), a if (i + j) % 2 else b, .004)
    box((x0 + x1) / 2, (y0 + y1) / 2, -.2, x1 - x0, y1 - y0, .1, '#4a3a3a', 0)


def dielen(f, x0=-4, x1=4, y0=-7, y1=3.2, k=.24):
    r = random.Random(4); box((x0 + x1) / 2, (y0 + y1) / 2, -.2, x1 - x0, y1 - y0, .14, '#5a3a26', 0)
    for i in range(int((x1 - x0) / k)):
        c = r.choice((0, .06, .12)); col = '#%02x%02x%02x' % tuple(int(int(f[j:j + 2], 16) * (1 - c)) for j in (1, 3, 5))
        box(x0 + (i + .5) * k, (y0 + y1) / 2, -.1, k - .008, y1 - y0, .1, mat(col, .5, wood=True), .004)


def raum(w, sockel, h=3.5, b=3.4, tuer=True, decke='#f7efdf', y0=-7, muster=None):
    wm, sm, l = mat(w, .85, noise=.06, noise_scale=1.5, bump=.05), mat(sockel, .55, wood=True), mat('#fbf3e2', .5)
    if tuer: loch(-b, b, 3, h, wm); dahinter(3.2)
    else: box(0, 3.1, 0, 2 * b, .2, h, wm, 0)
    for s in (-1, 1):
        o = box(s * (b + .1), (y0 + 3.2) / 2, 0, .2, 3.2 - y0, h, wm, 0)
        box(s * (b - .015), (y0 + 3) / 2, 0, .03, 3 - y0, .95, sm, 0); box(s * (b - .03), (y0 + 3) / 2, .95, .06, 3 - y0, .06, l, .01); box(s * (b - .04), (y0 + 3) / 2, h - .16, .08, 3 - y0, .16, l, .02)
        a, c = (.62, b) if s > 0 else (-b, -.62)
        if not tuer: a, c = (0, b) if s > 0 else (-b, 0)
        box((a + c) / 2, 2.985, 0, c - a, .03, .95, sm, 0); box((a + c) / 2, 2.97, .95, c - a, .06, .06, l, .01)
        if muster:
            for j in range(7):
                for i in range(18):
                    if (i + j) % 2: q = cyl(s * (b - .004), 2.7 - i * .52, 1.3 + j * .32, .035, .006, mat(muster, .9), rot=(0, 90, 0), seg=8)
    if muster:
        for j in range(7):
            for i in range(-6, 7):
                x = i * .5 + (j % 2) * .25
                if abs(x) < b - .1 and not (abs(x) < .7 and 1.3 + j * .32 < 2.35): cyl(x, 2.996, 1.3 + j * .32 - .003, .035, .006, mat(muster, .9), rot=(90, 0, 0), seg=8)
    box(0, 2.96, h - .16, 2 * b, .08, .16, l, .02); d = box(0, (y0 + 3) / 2, h, 2 * b + .4, 3.4 - y0, .1, mat(decke, .9), 0); d.visible_shadow = False


def gegen(w, so, h=3.6, b=3.4, y=-7):
    """Rueckwand hinter der Kamera, fuer Blicke nach -y (kein Schatten, Licht bleibt gleich)."""
    L = [box(0, y - .1, 0, 2 * b + .4, .2, h, mat(w, .85, noise=.06, noise_scale=1.5), 0), box(0, y + .015, 0, 2 * b, .03, .95, mat(so, .55, wood=True), 0), box(0, y + .03, .95, 2 * b, .06, .06, '#fbf3e2', .01), box(0, y + .04, h - .16, 2 * b, .08, .16, '#fbf3e2', .02)]
    for x, c in ((-1.9, '#cfe0ea'), (0, '#f0d9a8'), (1.9, '#c9dcc4')): L += [box(x, y + .03, 1.45, 1.1, .05, 1.3, mat('#c9973a', .4, .5), .014), box(x, y + .06, 1.52, .96, .012, 1.16, c, 0)]
    for o in L: o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def kronleuchter(x, y, z, n=8, r=.55, c='#e2ab3c'):
    g = mat(c, .3, .7); cyl(x, y, z + .1, .02, 1.2, g); ball(x, y, z + .1, .11, g, sub=3)
    for i in range(n):
        a = i / n * 6.283; tube([(x, y, z + .1), (x + math.cos(a) * r * .5, y + math.sin(a) * r * .5, z - .06), (x + math.cos(a) * r, y + math.sin(a) * r, z + .06)], .012, g); cyl(x + math.cos(a) * r, y + math.sin(a) * r, z + .06, .022, .1, '#fff6e2'); ball(x + math.cos(a) * r, y + math.sin(a) * r, z + .2, .04, mat('#ffe9b0', emit=8), (1, 1, 1.4), sub=2)
    point(x, y, z - .2, 40, '#ffe2b0', .4)


def stuhl(x, y, rot, c='#b5533a', holz='#7a4526'):
    a = math.radians(rot); P = lambda dx, dy: (x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a))
    for dx in (-.19, .19):
        for dy in (-.19, .19): cyl(*P(dx, dy), 0, .02, .44, mat(holz, .5), seg=8)
    box(*P(0, 0), .42, .46, .46, .07, mat(c, .9), .03, rot); box(*P(0, .21), .5, .44, .06, .55, mat(c, .9), .03, rot)


def bild(x, z, w, h, c1, c2, y=2.985):
    box(x, y - .02, z, w, .045, h, mat('#c9973a', .4, .5), .014); box(x, y - .045, z + .05, w - .1, .012, h - .1, c1, 0); prism([(-w * .4, 0), (w * .4, 0), (w * .15, h * .35), (0, h * .2), (-w * .2, h * .45)], .008, mat(c2), (x, y - .055, z + .06)); ball(x + w * .22, y - .052, z + h * .72, .04, '#fff3c8', (1, .12, 1), sub=2)


def achterbahn(x, y, z, s, teil=1.0, farbe='#e2473a'):
    """Achterbahn aus Rohren, breit entlang x. teil < 1: nur bis dorthin gebaut."""
    P = []
    for i in range(161):
        u = i / 160 * teil
        if u < .42: q = u / .42; p = (-15 + 14 * q, 1.4 * math.sin(q * 3.1), .8 + 11 * (.5 - .5 * math.cos(math.pi * min(1, q * 1.35))) * (1 if q < .74 else 1 - .93 * ((q - .74) / .26) ** 1.4))
        elif u < .68: q = (u - .42) / .26 * 2 * math.pi; p = (-1 + 3.0 * math.sin(q) + 2.2 * (u - .42) / .26, 1.1 * (u - .42) / .26, 1.57 + 3.3 * (1 - math.cos(q)))
        else: q = (u - .68) / .32; p = (1.2 + 13.5 * q, 1.1 - 2 * q, 1.57 + 5.5 * math.sin(q * math.pi) * (1 if q < .5 else .8) + 2.2 * math.sin(q * 3 * math.pi) * .5)
        P.append((x + p[0] * s, y + p[1] * s, z + p[2] * s))
    m, w = mat(farbe, .4), mat('#fbf6ea', .5)
    for d in (-.35, .35): tube([(a, b + d * s, c) for a, b, c in P], .09 * s, m)
    tube([(a, b, c - .28 * s) for a, b, c in P], .13 * s, m)
    for i in range(0, len(P), 2): box(P[i][0], P[i][1], P[i][2] - .1 * s, .1 * s, .8 * s, .08 * s, w, 0)
    for i in range(0, len(P), 5):
        a, b, c = P[i]
        if c - z > .9 * s and not .43 < i / 160 * teil < .67:
            for d in (-1, 1): tube([(a, b, c - .3 * s), (a, b + d * (.3 * s + (c - z) * .16), z)], .07 * s, w)
    return P


def wiese(y0=.3):
    box(0, y0 + 60, -.3, 200, 120, .28, mat('#7cc25a', .95, noise=.25, noise_scale=1), 0); grass(-6, y0 + .2, 6, y0 + 12, 1500, '#86cc5e', .1); flowers(-4, y0 + 1, 4, y0 + 8, 60)
    for i in range(18): tree(-40 + i * 4.8, y0 + 44 + (i % 3) * 3, 6, ('#5aa845', '#6bb84e')[i % 2], s=1.7)
    for i in range(5): cloud(-24 + i * 12, y0 + 70, 20 + (i % 2) * 5, 3.2)


def welt(v):
    bl._world('#fff4e2', '#fff4e2', .62)
    if v == 'f':
        w, so, l = mat('#f0dfb8', .85, noise=.05, noise_scale=1.5), mat('#6f9a8a', .6, noise=.05), mat('#fbf3e2', .5); boden('#e9d6b0', '#b9cfc0', -1.75, 1.75, -7, 16, .5)
        T = [(-1, .4, '#3f6fa8', '1'), (1, 5.2, '#b23a48', '2'), (-1, 6.6, '#3f9a7c', '3'), (1, 9.8, '#d98aa6', '4')]
        for s in (-1, 1):
            Y = sorted(y for q, y, _, _ in T if q == s); F = [(2.2, 1.5)] if s > 0 else []; cut = sorted([(y - .5, y + .5, 0, 2.07) for y in Y] + [(y - b / 2, y + b / 2, .95, 2.35) for y, b in F]); c = -7
            for a, b, z0, z1 in cut:
                box(s * 1.85, (c + a) / 2, 0, .2, a - c, 3.3, w, 0)
                if z0: box(s * 1.85, (a + b) / 2, 0, .2, b - a, z0, w, 0)
                box(s * 1.85, (a + b) / 2, z1, .2, b - a, 3.3 - z1, w, 0); c = b
            box(s * 1.85, (c + 16) / 2, 0, .2, 16 - c, 3.3, w, 0); c = -7
            for y in Y + [99]:
                e = min(16, y - .62); box(s * 1.735, (c + e) / 2, 0, .03, e - c, 1.0, so, 0); box(s * 1.72, (c + e) / 2, 1.0, .06, e - c, .06, l, .01); c = y + .62
            box(s * 1.71, 4.5, 3.12, .08, 23, .18, l, .02)
        for s, y, c, n in T:
            for d in (-.56, .56): box(s * 1.73, y + d, 0, .06, .12, 2.17, l, .01)
            box(s * 1.728, y, 2.07, .068, 1.25, .132, l, .01); box(s * 1.79, y, .01, .05, .98, 2.05, mat(c, .5, wood=True), .01)
            for z, q in ((.2, .7), (1.05, .85)): box(s * 1.758, y, z, .02, .7, q, mat(c, .45), .02)
            ball(s * 1.72, y + .36, 1.0, .04, mat('#e2ab3c', .3, .7), sub=3); cyl(s * 1.735, y, 2.42, .19, .03, mat(c, .5), rot=(0, 90, 0)); text(n, s * 1.71, y, 2.435, .3, '#ffffff', rot=(90, 0, -s * 90))
        x = 1.74                                                        # Fenster: Achterbahn im Bau, klein
        for y in (1.45, 2.95): box(x, y, .92, .1, .08, 1.46, l, .01)
        for z in (.9, 2.33): box(x - .004, 2.2, z, .112, 1.57, .085, l, .01)
        box(x, 2.2, .92, .06, .05, 1.42, l, .01); box(x - .06, 2.2, .84, .26, 1.7, .05, l, .01)
        box(16, 5, -1.2, 26, 60, .3, mat('#7cc25a', .95, noise=.2, noise_scale=1), 0); a = set(bpy.data.objects); achterbahn(0, 0, 0, .34, .55)
        for o in set(bpy.data.objects) - a: q = o.location.copy(); o.location = (13 - q.y, 9.6 + q.x, -.6 + q.z); o.rotation_euler.z += math.radians(90)
        cyl(13, 11.3, -1, .11, 6.4, mat('#f2c53d', .5)); box(13, 9.7, 5.2, .2, 5.4, .22, mat('#f2c53d', .5), .02); tube([(13, 7.7, 5.2), (13, 7.7, 3.4)], .03, '#3b3f55'); box(13, 7.7, 3.1, .3, .9, .3, mat('#e2473a', .5), .02); box(48, 30, -10, .2, 120, 40, mat('#8ccdf4', 1, emit=.85), 0)
        for i in range(9): ball(24 + (i % 3), -2 + i * 3, .6, 2.1, mat('#5aa845', .9, noise=.3), lumpy=.25, sub=3)
        o = box(1.95, 2.2, .95, .02, 1.4, 1.4, mat('#cfeaff', .1, alpha=.12), 0)
        for y, s, t in ((3.9, -1, 'AUSGANG >'), (3.9, 1, '< AUSGANG')):       # Schilder widersprechen sich
            pass
        for y, t, d in ((1.6, '< AUSGANG', -.1), (4.4, 'AUSGANG >', .1), (7.9, '< AUSGANG >', 0)):
            box(d, y, 2.55, 1.5, .06, .34, mat('#2f8f5b', .5, emit=.25), .02); text(t, d, y - .04, 2.725, .23, mat('#ffffff', emit=.6))
            for q in (-.6, .6): cyl(d + q, y, 2.88, .01, .42, '#8a8f9a', seg=6)
        for y in (-1.6, 3.6, 8.2): bench(1.42, y, -90, '#a9653a', w=1.3) if y != 3.6 else bench(-1.42, y, 90, '#a9653a', w=1.3)
        for x, y in ((-1.45, 2.2), (1.45, 7.0), (-1.45, 9.2)):
            cyl(x, y, 0, .16, .32, '#c9623a', r2=.2)
            for i in range(16): a = i * 2.4; ball(x + .16 * math.cos(a), y + .16 * math.sin(a), .5 + .045 * i, .13, mat('#4f9a4a', .8, noise=.3), (1, 1, .6), lumpy=.2, sub=2)
        box(0, 16.1, 0, 3.8, .2, 3.3, w, 0); box(0, 15.98, 0, 1.0, .05, 2.05, mat('#8a6a4a', .5, wood=True), .01); box(0, 4.5, 3.3, 4, 23.4, .1, mat('#f7efdf', .9), 0).visible_shadow = False
        for y in (-2, 1.2, 4.4, 7.6, 10.8, 14): ball(0, y, 3.18, .17, mat('#fff3cf', emit=3), (1, 1, .7), sub=3); area(0, y, 3.0, 1.2, 34, '#ffe9c4')
        bl._sun((58, 0, 74), 2.6, '#ffe2b0', 2)
    elif v == 'r':
        raum('#5c86b8', '#7a4a2c', 3.6, 3.4, muster='#7fa6d0'); boden('#d8c9ae', '#8fa3bd')
        for s in (-1, 1):
            for i in range(10): stuhl(s * 1.2, -3.2 + i * .5, 90 * -s, '#a83c3c')
        box(0, -.85, .72, 1.5, 5.4, .06, mat('#8a4b2c', .3, wood=True), .03)
        for y in (-3.2, -1.6, 0, 1.5): box(0, y, 0, .9, .16, .72, mat('#6d3a22', .5, wood=True), .02)
        for i in range(10):
            for s in (-1, 1): box(s * .5, -3.2 + i * .5, .78, .2, .28, .006, '#fffaf0', 0, 4 * s); cyl(s * .28, -3.05 + i * .5, .78, .026, .1, mat('#cfe6f2', .1), r2=.032, seg=12)
        for i in range(3): cyl(0, -2.6 + i * 1.7, .78, .07, .16, mat('#4f8fc0', .3), r2=.05); [ball(.05 * math.cos(q), -2.6 + i * 1.7 + .05 * math.sin(q), .99 + .03 * (q % 2), .05, mat(('#f2c53d', '#ffffff', '#e8707a')[int(q) % 3]), sub=2) for q in range(6)]
        gegen('#5c86b8', '#7a4a2c')
        bild(-2.2, 1.45, 1.1, 1.3, '#cfe0ea', '#6f8f5a'); bild(2.2, 1.45, 1.1, 1.3, '#f0d9a8', '#4f7fa8'); kronleuchter(0, .4, 2.75); light_room((50, 0, 30), 1.8, .55, 60, 3.4)
    elif v == 'b':
        dielen('#a9653a', -5.5, 5.5, -2.6, 4.4); box(0, -2.62, -1.0, 11, .06, 1.0, mat('#6d2230', .7), 0); box(0, -2.62, -.1, 11, .12, .14, mat('#e2ab3c', .4, .4), .02)
        ro = mat('#b8243a', .85, noise=.1, noise_scale=6); ro2 = mat('#96182e', .85, noise=.1)
        for s in (-1, 1):
            for i in range(19): cyl(s * (.17 + i * .165), .0 + .05 * (i % 2), 0, .115, 5.2, ro if i % 2 else ro2, r2=.1, seg=14)
            for i in range(9): cyl(s * (3.75 + i * .2), -1.3 + .05 * (i % 2), 0, .14, 5.6, ro2 if i % 2 else ro, r2=.12, seg=14)
        for i in range(24): ball(-5.4 + i * .47, -1.4, 4.75 + .12 * (i % 2), .33, ro if i % 2 else ro2, (1, .4, 1.3), sub=3)
        box(0, -1.45, 5.2, 11.4, .3, 1.8, mat('#e9c77a', .6), .05); box(0, -1.62, 5.1, 11.4, .06, .14, mat('#e2ab3c', .4, .5), .02)
        for i in range(15): ball(-4.9 + i * .7, -2.75, .04, .07, mat('#ffe9b0', emit=5), sub=2)
        box(0, 4.5, 0, 12, .2, 6, mat('#3a2440', .9), 0)
        # der Saal: Boden, Seitenwaende mit Raengen, Rueckwand (Menge malt JS)
        box(0, -14, -1.15, 16, 23, .15, mat('#6d2230', .9, noise=.1), 0); sw = mat('#7a3142', .9, noise=.06)
        for s in (-1, 1):
            box(s * 8, -14, -1, .3, 23, 9, sw, 0)
            for z in (2.4, 5.0): box(s * 7.2, -14, z, 1.6, 21, .7, mat('#e9c77a', .6), .08); [ball(s * 6.35, -5 - i * 2.4, z + .35, .13, mat('#ffe2a0', emit=4), sub=2) for i in range(8)]
        box(0, -25.4, -1, 16, .3, 9, sw, 0); box(0, -25, 2.4, 16, 1.6, .7, mat('#e9c77a', .6), .08); box(0, -14, 8, 16.4, 23, .2, mat('#5a2434', .9), 0)
        for y in (-7, -13, -19): kronleuchter(0, y, 6.2, 12, 1.1)
        bl._world('#6a4a6a', '#6a4a6a', .5); area(0, -3.4, 5.2, 2.2, 260, '#fff0d0', rot=(28, 0, 0)); area(0, -9, 7.4, 6, 240, '#ffdca8')
    elif v == 'h':
        raum('#9fd8c4', '#e9f2ea', 3.5, 3.3, muster='#c4ebdd'); boden('#eef3ea', '#c9e4da')
        box(0, .4, 0, 2.3, 1.2, .07, mat('#4f8fc0', .8), .03); box(0, .4, .07, 2.2, .06, .003, '#ffffff', 0)
        for z in (.7, 1.25, 1.8): box(2.9, 1.2, z, .55, 1.6, .04, '#ffffff', .01)
        for i in range(24): z = (.74, 1.29, 1.84)[i % 3]; y = .55 + (i // 3) * .18; cyl(2.85, y, z, .07, .1, mat('#fffdf6' if i % 4 else '#f3c9c0', .95), rot=(0, 0, 0), seg=16)
        for d in (.42, 1.98): box(2.9, d, 0, .55, .04, 2.3, '#e9e4d8', .01)
        w = mat('#fbf6e8', .7); sx, sy = -2.6, 1.7                      # Skelett
        cyl(sx, sy, 0, .25, .05, '#8a8f9a'); cyl(sx, sy + .1, 0, .02, 1.9, '#8a8f9a'); ball(sx, sy, 1.72, .15, w, (1, 1.1, 1.15)); box(sx, sy - .06, 1.5, .14, .12, .1, w, .03)
        for e in (-.055, .055): ball(sx + e, sy - .14, 1.73, .035, '#3a3440', sub=2)
        for i in range(6): o = cyl(sx, sy, 1.12 + i * .06, .15 - abs(i - 3) * .012, .025, w, seg=20)
        cyl(sx, sy, .85, .025, .6, w); ball(sx, sy, .85, .13, w, (1.2, .8, .6))
        for s in (-1, 1): tube([(sx + s * .18, sy, 1.42), (sx + s * .26, sy, 1.1), (sx + s * .24, sy - .05, .8)], .02, w); tube([(sx + s * .08, sy, .82), (sx + s * .1, sy, .45), (sx + s * .1, sy, .08)], .025, w)
        for x, c in ((-1.7, '#e8553c'), (1.55, '#4f8fc0')): box(x, 2.97, 1.35, .8, .02, 1.1, '#fffaf0', .005); box(x, 2.955, 2.2, .7, .01, .14, c, 0); ball(x, 2.95, 1.9, .1, '#f2c4a0', (1, .1, 1), sub=2); box(x, 2.95, 1.5, .24, .01, .3, c, 0)
        box(1.55, 2.95, 1.62, .4, .012, .1, '#ffffff', 0); box(1.55, 2.95, 1.47, .1, .012, .4, '#ffffff', 0); light_room((50, 0, -30), 2.2, .6, 60, 3.4)
    elif v == 't':
        raum('#e7a8b8', '#fbf0e0', 3.6, 3.4, muster='#f3c9d2'); gegen('#e7a8b8', '#fbf0e0'); dielen('#c98d55'); box(0, -2, .0, 1.3, 9, .012, mat('#b8344e', .95, noise=.1), 0)
        r = random.Random(6); C = ('#ffffff', '#ffd3de', '#f7e3a0', '#f08aa8')
        for i in range(150):
            a = math.pi * r.random(); x, z = 1.15 * math.cos(a), 1.5 + 1.05 * math.sin(a); z = z if r.random() < .6 else r.uniform(.1, 1.5); x = x if z > 1.5 else math.copysign(1.15, x); ball(x + r.gauss(0, .07), 1.95 + r.gauss(0, .07), z + r.gauss(0, .06), r.uniform(.05, .1), mat(r.choice(C) if r.random() < .7 else '#5a9a58', .9), lumpy=.3, sub=2)
        box(0, 1.3, .0, 1.2, .5, .92, mat('#fffaf0', .5), .03); box(0, 1.3, .92, 1.35, .62, .05, mat('#c9973a', .4, .4), .015)
        for s in (-1, 1):
            for j in range(4):
                for i in range(2): stuhl(s * (1.35 + i * .72), -3.6 + j * 1.05, 180, '#fff3ea', '#c9973a')
                cyl(s * .82, -3.6 + j * 1.05, .7, .04, .16, '#ffffff', r2=.06); [ball(s * .82 + .06 * math.cos(q), -3.6 + j * 1.05 + .06 * math.sin(q), .93, .06, mat(C[q % 4], .9), sub=2) for q in range(5)]
        for i in range(24): x = -3.2 + i * .28; ball(x, 2.93, 3.05 - .22 * math.sin((i % 8) / 7 * math.pi), .07, mat(C[i % 4], .9), sub=2)
        kronleuchter(0, -.6, 2.75); light_room((48, 0, 34), 2.2, .62, 60, 3.4)
    elif v == 's':
        raum('#e9a25a', '#8a5a36', 3.2, 2.7, tuer=False, muster='#f3bd7f'); dielen('#b5794a', -3, 3); rug(0, -.1, 1.5, .85, c='#3f7f8a', c2='#f3d9a0')
        c, c2 = mat('#4f8a86', .95, noise=.1, noise_scale=10), mat('#66a39d', .95, noise=.08)
        box(0, 1.95, .12, 2.7, .95, .28, c, .07, seg=5); box(0, 2.38, .3, 2.7, .3, .8, c, .1, seg=5)
        for s in (-1, 1): box(s * 1.32, 1.92, .2, .28, .98, .5, c, .09, seg=5)
        for i in range(3): box(-.78 + i * .78, 1.83, .37, .76, .74, .13, c2, .05, seg=5)
        o = box(-1.0, 2.12, .5, .4, .16, .38, mat('#f2c53d', .95), .07, 12, seg=5); o.rotation_euler = (math.radians(-16), 0, .2)
        bild(-.75, 1.55, .6, .7, '#cfe0ea', '#6f8f5a'); box(1.55, 2.98, 0, .92, .05, 2.05, mat('#7a5a8a', .5, wood=True), .01); box(1.55, 2.95, 1.45, .86, .03, .26, '#fbf3e2', .01); text('FUNDBÜRO', 1.55, 2.925, 1.585, .17, '#3a2a55')
        for d in (-.52, .52): box(1.55 + d, 2.97, 0, .1, .07, 2.15, '#fbf3e2', .01)
        box(1.55, 2.97, 2.05, 1.14, .07, .1, '#fbf3e2', .01); ball(1.2, 2.92, 1.0, .035, mat('#e2ab3c', .3, .7), sub=3)
        cyl(-2.2, 2.3, 0, .16, .03, '#6b3a1c'); cyl(-2.2, 2.3, 0, .018, 1.6, '#c9973a'); cyl(-2.2, 2.3, 1.5, .26, .3, mat('#ffe2a0', emit=.9), r2=.16); point(-2.2, 2.2, 1.5, 14)
        light_room((50, 0, 34), 2.2, .6, 46, 3.1)
    else:
        w = mat('#e9a25a', .85, noise=.05); loch(-2.8, 2.8, 0, 3.4, w); dielen('#b5794a', -3, 3, -6, .3)
        for s in (-1, 1): box(s * 2.9, -3, 0, .2, 6.2, 3.4, w, 0); box(s * (.62 + 1.09), -.015, 0, 2.18, .03, .9, mat('#8a5a36', .55, wood=True), 0)
        d = box(0, -3, 3.4, 6, 6.4, .1, mat('#f7efdf', .9), 0); wiese(); achterbahn(-1, 26, -.1, .95)
        for i in range(8): box(-5.6 + i * 1.6, 9, -.05, .1, .06, .8, '#ffffff', .01)
        box(0, .17, -.02, 1.3, .62, .034, mat('#c98d5c', .5, wood=True), .004)
        box(0, 9, .45, 13, .05, .09, '#ffffff', .01); box(0, 4.6, -.03, 1.3, 9, .03, mat('#e3cfa2', .95, noise=.15), 0)
        bl._world('#58b4f2', '#cfeeff', .9); bl._sun((44, 0, -28), 3.6, '#fff0cc', 1.5); area(0, -3.2, 3.2, 2.6, 210, '#ffe3bd'); area(0, -5.4, 1.9, 2.0, 90, '#fff0dc', rot=(80, 0, 0)); ball(14, 90, 46, 5, mat('#fff3b8', emit=4), sub=3)


if __name__ == '__main__':
    for v in 'frbhtsa':
        if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
            continue
        reset(5); welt(v)
        camera((0, -4, 1.6), (0, 3, 1.4), 27)
        render('k1_rathaus', v, {'tuer': (0, 3, 0)}, exposure=.1)
