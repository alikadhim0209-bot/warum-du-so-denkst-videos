"""Kurzgeschichte Wecker: Bahnuebergang bei Nacht (hochkant). Gleis laengs y (x -.72 .. .72, Schiene oben z .04), Strasse laengs x (y -3 .. 3, z 0). Der Zug kommt von +y.
Ansichten: n = Strom da (Dorf am Hang hinten bei y 60..130 leuchtet), d = Stromausfall (genau dieselbe Welt, alle Lichter aus). Rundum gebaut, Blick nach +y und nach -y.
Nicht in der Kulisse (malt kurz/_koerper.js): Schrankenbaeume (Drehpunkt (-4.8, -3.5, 1.0) und (4.8, 3.5, 1.0)), Blinklichter, Bus, Lok, Waggons.
Opas Platz: (2.45, 4.2), Bus auf den Schienen: Mitte (0, 0), laengs x. Fahrten: sets/fahrten/k2_gleis.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from mathutils import noise as mn


def huegel(x, y):
    """Gelaendehoehe: am Gleis flach, seitlich und hinten steigend, das Dorf liegt am Hang."""
    a = min(1, max(0, (abs(x) - 9) / 40)) ** 1.5
    h = a * (5 + 5 * mn.noise(Vector((x * .03, y * .03, 1.7)))) + a * .5 * mn.noise(Vector((x * .25, y * .25, 5)))
    if y > 45:
        h += (min(1, (y - 45) / 70) ** 1.3) * 17 * min(1, max(0, (abs(x) - 4) / 14))
    return h + .05 * mn.noise(Vector((x * .9, y * .9, 2))) * min(1, max(0, (abs(x) - 2.5) / 1.5)) * min(1, max(0, (abs(y) - 3.3) / 1))


def gelaende():
    me = bpy.data.meshes.new('g'); bm = bmesh.new()
    X = [-90, -70, -55, -42, -32, -25, -19, -15, -12] + [-10 + i * .5 for i in range(41)] + [12, 15, 19, 25, 32, 42, 55, 70, 90]
    Y = [-110, -80, -60, -45, -34, -26, -20] + [-16 + i * .5 for i in range(77)] + [26, 31, 37, 44, 52, 60, 69, 78, 88, 98, 110, 125, 145]
    V = [[bm.verts.new((x, y, huegel(x, y) - .06 - (.3 if abs(y) < 3 else 0))) for x in X] for y in Y]
    for j in range(len(Y) - 1):
        for i in range(len(X) - 1):
            bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    bm.to_mesh(me); bm.free(); bl._smooth(me)
    o = bpy.data.objects.new('g', me)
    return bl._link(o, mat('#6fae5c', .95, noise=.3, noise_scale=.6, bump=.5))


def halme(n, seed=5):
    """Hohe Grasbueschel am Rand von Gleis und Strasse."""
    r = random.Random(seed); me = bpy.data.meshes.new('h'); bm = bmesh.new()
    for _ in range(n):
        x, y = r.choice((-1, 1)) * (2.7 + abs(r.gauss(0, 2.6))), r.uniform(-15, 26)
        if abs(y) < 3.5 or (1.6 < x < 3.6 and 3.2 < y < 5.6):
            continue
        z = huegel(x, y) - .06
        for _ in range(5):
            a = r.random() * 6.28; q = r.uniform(.12, .42); ox, oy = r.uniform(-.08, .08), r.uniform(-.08, .08)
            bm.faces.new([bm.verts.new(p) for p in ((x + ox - .012 * math.cos(a), y + oy - .012 * math.sin(a), z), (x + ox + .012 * math.cos(a), y + oy + .012 * math.sin(a), z), (x + ox + r.uniform(-.12, .12), y + oy + r.uniform(-.1, .1), z + q))])
    bm.to_mesh(me); bm.free()
    return bl._link(bpy.data.objects.new('h', me), mat('#8cc46c', .9, noise=.3, noise_scale=1))


def gleis():
    box(0, 17, -.2, 3.7, 260, .165, mat('#8d8894', 1, noise=.55, noise_scale=9, bump=1.0), 0)
    r = random.Random(9); st = mat('#9b96a2', .95, noise=.3, noise_scale=5)
    for i in range(620):                                              # Schottersteine in Kameranaehe
        x, y = r.uniform(-1.75, 1.75), r.uniform(-14, 24)
        if abs(y) > 3.1:
            ball(x, y, -.03 + r.uniform(-.02, .015), r.uniform(.04, .075), st, (1, r.uniform(.7, 1.2), .7), lumpy=.3, sub=1)
    for i in range(190):
        y = -60 + i * .65
        if abs(y) > 3.05 :
            box(0, y, -.1, 2.5, .25, .1, mat('#7d5a40', .9, wood=True, noise=.2), .015)
    for x in (-.72, .72):
        box(x, 17, -.05, .07, 260, .09, mat('#cfd6e4', .22, .9), .008)
        box(x, 17, -.1, .14, 260, .05, mat('#6d5a56', .7, .3), .01)
    for i in range(6):                                                # Betonplatten zwischen und neben den Schienen
        for x, b in ((0, 1.3), (-1.2, .8), (1.2, .8)):
            box(x, -2.5 + i * 1.0, -.08, b, .98, .085, mat('#b9b6bd', .9, noise=.12, noise_scale=5, bump=.2), .012)


def strasse():
    a = mat('#6f6d80', .85, noise=.14, noise_scale=22, bump=.3)
    for s in (-1, 1):
        box(s * 31.6, 0, -.1, 60, 6, .1, a, 0)
        for i in range(9):
            box(s * (6.4 + i * 3.2), 0, .0, 1.6, .13, .004, mat('#f4eedd', .8), 0)
        for y in (-2.75, 2.75):
            box(s * 31.6, y, 0, 60, .1, .004, mat('#f4eedd', .8), 0)
        box(s * 5.0, 1.45 * -s, .0, .38, 2.7, .005, mat('#f4eedd', .8), 0)           # Haltlinie


def andreaskreuz(x, y, rot):
    cyl(x, y, -.1, .045, 2.75, mat('#c9ced8', .4, .6))
    w, r_ = mat('#fbf6ec', .6), mat('#d8392f', .6); c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    for a in (38, -38):
        for u0, u1, m in ((-.58, -.3, r_), (-.3, .3, w), (.3, .58, r_)):
            o = box(0, 0, 0, u1 - u0, .03, .15, m, .006); u = (u0 + u1) / 2
            o.location = (x + c * u * math.cos(math.radians(a)) + .05 * s, y + s * u * math.cos(math.radians(a)) - .05 * c, 2.5 + u * math.sin(math.radians(a))); o.rotation_euler = (0, math.radians(-a), math.radians(rot))


def schrankenfuss(x, y):
    box(x, y, -.1, .42, .42, 1.15, mat('#c9ced8', .5, noise=.1), .03); box(x, y, 1.02, .46, .46, .08, mat('#d8392f', .5), .02)
    box(x, y, -.1, .7, .7, .16, mat('#9b98a6', .9), .02)


def mast(x, y, h=6.2):
    z = huegel(x, y) - .1
    cyl(x, y, z, .09, h, mat('#6d4a34', .9, wood=True), r2=.065); box(x, y, z + h - .5, 1.3, .08, .1, mat('#6d4a34', .9, wood=True), .01)
    for dx in (-.55, .55):
        cyl(x + dx, y, z + h - .4, .03, .12, mat('#e6f0ee', .3), seg=10)
    return z + h - .28


def dorf(an):
    """Dorf am Hang: rund 30 Haeuser, Kirche, Laternen. an = Fenster und Laternen leuchten."""
    r = random.Random(4); random.seed(4)
    W, D = ('#f6dfb2', '#f3c98a', '#e9b9a0', '#cfe0d4', '#f0e6d8', '#d9c4e0'), ('#b5533a', '#9c4a44', '#c65a3a', '#7a4f5e')
    P = []
    for j in range(5):
        for i in range(9):
            x = (-40 + i * 10 + r.uniform(-2, 2) + (j % 2) * 5); y = 62 + j * 13 + r.uniform(-2, 2)
            if abs(x) < 8 or abs(x) > 44:
                continue
            P.append((x, y))
    for x, y in P:
        a = set(bpy.data.objects); w, h = r.uniform(5.5, 8), r.uniform(4.6, 6)
        house(0, 0, w, 5.5, h, r.choice(W), r.choice(D), 0, 2, r.choice((2, 3)), True, lit=.72 if an else 0)
        z = huegel(x, y) - .8; ro = math.radians(r.uniform(-12, 12))
        for o in set(bpy.data.objects) - a:
            q = o.location.copy(); o.location = (x + q.x * math.cos(ro) - q.y * math.sin(ro), y + q.x * math.sin(ro) + q.y * math.cos(ro), z + q.z); o.rotation_euler.z += ro
    x, y = 13, 96; z = huegel(x, y) - 1                                # Kirche
    box(x, y, z, 5, 5, 13, mat('#efe4d0', noise=.08), .05); cyl(x, y, z + 13, 3.9, 8, mat('#6b5a86', .7), r2=.05, seg=4, rot=(0, 0, 45)); box(x + 7, y + 1, z, 10, 6, 7, mat('#efe4d0', noise=.08), .05)
    prism([(-5.6, 0), (5.6, 0), (4.6, 3.6), (-4.6, 3.6)], 6.6, '#b5533a', (x + 7, y + 1, z + 7))
    cyl(x, y - 2.55, z + 10.2, 1.3, .1, mat('#fff1c4', emit=2.2) if an else mat('#b9b0a0', .8), rot=(90, 0, 0))
    for i in range(16):
        x, y = r.uniform(-38, 38), r.uniform(56, 118)
        if abs(x) < 7: x += 9 if x > 0 else -9
        z = huegel(x, y); cyl(x, y, z, .07, 4.4, '#3b3f55'); ball(x, y, z + 4.5, .42 if an else .24, mat('#ffd98a', emit=6) if an else mat('#8f8a80', .6), sub=2)


def welt(an):
    if not an: _f = bl.window; bl.window = lambda *q, **w: _f(*q, **{**w, 'glass': '#05070f', 'lit': False, 'frame': '#5a6078'})   # Stromausfall: Scheiben wirklich schwarz
    gelaende(); halme(2600); gleis(); strasse()
    andreaskreuz(-5.5, -3.6, 270); andreaskreuz(5.5, 3.6, 90)
    schrankenfuss(-4.8, -3.5); schrankenfuss(4.8, 3.5)
    box(6.9, 6.6, -.1, 1.7, 1.3, 2.3, mat('#d8cbb4', .85, noise=.12, noise_scale=3), .03); box(6.9, 6.6, 2.2, 2.0, 1.6, .12, mat('#7a5a5e', .8), .03)   # Schalthaeuschen
    box(6.1, 5.93, .0, .75, .06, 1.75, mat('#4f7f86', .6), .01); box(7.25, 5.94, 1.05, .5, .04, .6, mat('#ffcf7a', emit=2) if an else mat('#3a4468', .3), .01)
    W = [(-4.2, y, mast(-4.2, y)) for y in range(-62, 122, 17)]        # Telegrafenmasten links vom Gleis
    for (x, y, z), (x2, y2, z2) in zip(W, W[1:]):
        for dx in (-.55, .55):
            tube([(x + dx, y + (y2 - y) * i / 8, z + (z2 - z) * i / 8 - .5 * (1 - (i / 4 - 1) ** 2)) for i in range(9)], .012, '#2f3148')
    r = random.Random(7); random.seed(7)
    for i in range(120):                                              # Wald: hinter der Strasse (-y) dicht, nach +y locker am Rand
        s = r.choice((-1, 1)); y = r.uniform(-75, 52); x = s * (r.uniform(9, 34) if y < 0 else r.uniform(13, 42))
        if abs(y) < 6: continue
        z = huegel(x, y); h = r.uniform(5, 9)
        a = set(bpy.data.objects)
        if r.random() < .55:
            cyl(0, 0, 0, .16, 1.2, mat('#6d4a34', .9)); m = mat(r.choice(('#3f7f62', '#356f5e', '#4a8a5c')), .95, noise=.3, noise_scale=2, bump=.6)
            for q in range(4): cyl(0, 0, .8 + q * h * .2, (1.9 - q * .42), h * .34, m, r2=.08, seg=14)
        else:
            tree(0, 0, h * .8, r.choice(('#4f9058', '#5a9a50', '#448a60')), s=1.5)
        for o in set(bpy.data.objects) - a: o.location = (o.location.x + x, o.location.y + y, o.location.z + z)
    for x, y, q in ((-3.6, 6.5, .6), (-6.5, 5, .8), (4.3, 9.5, .7), (-3.9, -7, .7), (4.4, -6.6, .8), (6.5, -9, .9), (-7, -10, 1)):
        bush(x, y, q, '#5a9a58', 5)
    for x, y in ((3.1, 4.9), (3.5, 5.3), (3.35, 4.6), (-2.7, 4.4), (-3.0, 4.9), (2.8, -4.3), (3.2, -4.7)):    # Blumen, wo Opa jede Nacht steht
        for i in range(5):
            u, v = x + r.uniform(-.2, .2), y + r.uniform(-.2, .2); cyl(u, v, -.06, .008, .24, '#4d9a3a', seg=5); ball(u, v, .2, .04, mat(r.choice(('#ffffff', '#ffd98a', '#f5a5c0'))), (1, 1, .5), sub=2)
    dorf(an)
    for i in range(170):                                              # Sterne rundum, Mond auf beiden Seiten unterschiedlich hoch
        a, e = r.random() * 6.283, math.asin(r.uniform(.2, .98)); d = 330
        ball(d * math.cos(a) * math.cos(e), d * math.sin(a) * math.cos(e), d * math.sin(e), r.uniform(.35, 1.0), mat('#fff6dc', emit=3), sub=1).visible_shadow = False
    for p, q in (((-34, 230, 104), 11), ((40, -230, 108), 11)):
        o = ball(*p, q, mat('#f7e3b0', .95, emit=.62, color2='#e2c98f', noise_scale=.13), sub=4); o.visible_shadow = o.visible_diffuse = False
    c = mat('#5a6aa8', 1, emit=.5)
    for x, y, z, s in ((-60, 260, 78, 15), (55, 250, 62, 13), (10, 270, 92, 9), (-70, -250, 80, 14), (30, -260, 66, 12)):
        for i in range(6):
            o = ball(x + (i - 2.5) * .75 * s, y, z + r.uniform(-.1, .3) * s, s * r.uniform(.4, .7), c, (1.2, .5, .55), lumpy=.1, sub=3); o.visible_shadow = o.visible_diffuse = False
    bl._world('#17235a', '#4d62ad', 1.15); bl._sun((46, 0, 28), 2.1, '#b9ccff', 2)


ANK = {'opa': (2.45, 4.2, -.05), 'bus': (0, 0, 0), 'mitte': (0, 0, 0)}
if __name__ == '__main__':
    for v in ('n', 'd'):
        if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
            continue
        reset(2); welt(v == 'n')
        camera((-1.4, -13, 2.6), (0, 6, 2.4), 27)
        render('k2_gleis', v, ANK, exposure=.15)
