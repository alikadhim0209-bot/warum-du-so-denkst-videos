"""Kurzgeschichte Brot (hochkant). Zwei Ansichten:
i Backstube: Raum x -2.6 .. 2.6, y -6 .. 3. Steinofen hinten: Oeffnung Mitte (0, 2.35, 1.05), 1.1 breit, .55 hoch, Glut innen. Tisch (−1.55, .6), Platte z .86. Brotregal rechts (2.2, 1.2). Tonne (1.55, 1.9), Rand z .8. Kreidetafel links hinten (-1.75, 2.93, 1.75), Wanduhr (1.6, 2.93, 2.35) ohne Zeiger, Haken mit Schuerze (-1.0, 2.93, 1.6).
h Dorf vor Sonnenaufgang: Strasse laengs y, faellt zum Hafen (y 24). Baeckerei links: Front x -2.2, schaut nach +x, Tuer Mitte y 0 (Loch 1.00 x 2.07, Schwelle z .1), Schaufenster y 2.0, Schornstein (-4.6, 1.2, 7.4).
  Kai y 24, Wasser z -.9 dahinter bis zum Horizont, sieben Poller y 23.2, x -6 .. 6 alle 2 m. Leuchtturm kaputt (11, 52), dunkel. Nebel macht JS (H.nebelwand)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from mathutils import Matrix, noise as mn

_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=.02, rot=0, seg=3):
    """jede Kiste minimal anders gross, sonst flimmern deckungsgleiche Flaechen schwarz"""
    _nb[0] += 1; k = (_nb[0] * 5 % 11) * .0004
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz + (k if sz > .03 else 0), m, bevel, rot, seg)


bl.box = box


def gruppe(f, x, y, z=0, rot=0, s=1):
    alt = set(bpy.data.objects); f(); bpy.context.view_layer.update()
    M4 = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in set(bpy.data.objects) - alt: o.matrix_world = M4 @ o.matrix_world


def laib(x, y, z, s=1, c='#d9953f', rot=0):
    o = ball(x, y, z + .075 * s, .15 * s, mat(c, .75, noise=.35, noise_scale=6, bump=.3), (1.25, .85, .62), sub=3); o.rotation_euler.z = math.radians(rot)
    for i in (-1, 0, 1): q = box(x + i * .075 * s * math.cos(math.radians(rot)), y + i * .075 * s * math.sin(math.radians(rot)), z + .155 * s, .016 * s, .13 * s, .012 * s, mat('#f3d59a', .9), .003, rot + 18)


def backstube():
    r = random.Random(3)
    for i in range(12):
        for j in range(20):
            box(-2.75 + (i + .5) * .46, -6.2 + (j + .5) * .46, -.1, .45, .45, .1 + r.uniform(0, .003), mat(r.choice(('#c98a5e', '#bd7c52', '#d2966a')), .6, noise=.1, noise_scale=4), .008)
    w = mat('#f0dcb4', .92, noise=.07, noise_scale=1.4, bump=.12); so = mat('#5f8f92', .5, noise=.05)
    box(0, 3.1, 0, 5.6, .2, 3.3, w, 0)
    for s in (-1, 1):
        box(s * 2.7, -1.5, 0, .2, 9.4, 3.3, w, 0)
        for j in range(5):
            for i in range(28): box(s * 2.59, 2.8 - i * .33, .03 + j * .23, .03, .315, .215, so, .012)
    for j in range(5):
        for i in range(17):
            x = -2.55 + i * .32
            if abs(x) > 1.05: box(x, 2.985, .03 + j * .23, .305, .03, .215, so, .012)
    for i in range(5): box(0, 2.4 - i * 1.7, 3.05, 5.4, .2, .22, mat('#8a5a36', .7, wood=True), .03)
    d = box(0, -1.5, 3.3, 5.6, 9.4, .1, mat('#e7d2a8', .9), 0); d.visible_shadow = False
    # Rueckwand (nur aus dem Ofen heraus zu sehen): Tuer, Fenster in die Nacht, Kellen an Haken
    box(0, -6.3, 0, 5.6, .2, 3.3, w, 0); gruppe(lambda: window(0, 0, 1.3, 1.3, 1.1, lit=False), 1.35, -6.18, 0, 180)
    for j in range(5):
        for i in range(17):
            x = -2.55 + i * .32
            if abs(x + 1.3) > .72: box(x, -6.185, .03 + j * .23, .305, .03, .215, so, .012)
    box(-1.3, -6.17, 0, 1.24, .07, 2.3, '#fbf1de', .015); box(-1.3, -6.14, 0, 1.0, .07, 2.16, mat('#4f7fb0', .6, noise=.05), .02)
    for z in (.2, 1.15): box(-1.3, -6.095, z, .7, .03, .8, mat('#5f8fc0', .6), .02)
    ball(-.92, -6.05, 1.05, .045, mat('#e2ab3c', .3, .7)); box(.1, -6.17, 2.05, 1.1, .06, .07, mat('#8a5a36', .7, wood=True), .01)
    for i in range(4): cyl(-.3 + i * .27, -6.1, 1.5, .012, .52, mat('#c9ced8', .3, .6)); ball(-.3 + i * .27, -6.1, 1.44, (.07, .09, .06, .08)[i], mat('#c9ced8', .3, .6), (1, .4, 1), sub=2)
    # Steinofen: Ziegel ringsum, Oeffnung mit Bogen
    zi = [mat(c, .9, noise=.2, noise_scale=8, bump=.4) for c in ('#b5573c', '#a64c36', '#c26a48', '#b0604a')]
    for j in range(17):
        z = j * .145
        for i in range(9):
            x = -1.02 + i * .27 + (j % 2) * .13
            if x > 1.12: continue
            oben = 1.05 + .32 * math.sqrt(max(0, 1 - (x / .62) ** 2)) if abs(x) < .62 else 0
            if .86 < z + .07 < oben + .06 and abs(x) < .6: continue
            box(x, 2.42, z, .262, .5, .137, r.choice(zi), .014)
    for a in range(-80, 81, 16):
        q = math.radians(a); o = box(0, 2.14, 0, .15, .16, .24, mat('#8a3f2e', .9, noise=.2, bump=.3), .015); o.location = (.7 * math.sin(q), 2.14, 1.0 + .5 * math.cos(q)); o.rotation_euler = (0, q, 0)
    box(0, 2.1, .8, 1.5, .3, .08, mat('#6d6a78', .6, noise=.1), .02)
    box(0, 2.9, .8, 1.3, .06, .8, mat('#3a1a14', 1), 0); box(0, 2.6, .845, 1.24, .6, .03, mat('#ff7a2a', 1, emit=1.5, noise=.6, noise_scale=9, color2='#c8280c'), 0)
    for i in range(46): ball(r.uniform(-.56, .56), r.uniform(2.35, 2.85), .885, r.uniform(.025, .06), mat(r.choice(('#ff9a3a', '#ffcf5a', '#e2401a', '#4a1a14')), 1, emit=r.choice((2.5, 1.6, .2))), lumpy=.3, sub=2)
    for i in range(6): box(0, 2.62, 2.46 + i * .14, 1.7 - i * .1, .8 - i * .02, .137, r.choice(zi), .014)
    # Tisch mit Teig, Mehl, Laiben
    ho = mat('#c79257', .6, wood=True); box(-1.7, .55, .8, 1.5, 2.6, .07, ho, .02)
    for x in (-2.3, -1.1):
        for y in (-.55, 1.65): box(x, y, 0, .1, .1, .8, ho, .012)
    for i in range(6): laib(-2.1 + (i % 2) * .5, .0 + (i // 2) * .5, .87, .95, '#f3dfb4', 10 * i)
    for i in range(3): ball(-1.3, -.35 + i * .22, .875, .1 - i * .02, mat('#fffaf0', 1), (1, 1, .12), sub=2)
    cyl(-1.2, 1.4, .87, .12, .2, mat('#6f9fc0', .4), r2=.16)
    # Regal rechts mit goldenen Laiben
    for z in (.35, .95, 1.55, 2.15): box(2.25, .9, z, .55, 2.5, .05, ho, .012)
    for y in (-.33, 2.13): box(2.25, y, 0, .55, .06, 2.5, ho, .012)
    for z in (.4, 1.0, 1.6):
        for i in range(6): laib(2.2, -.08 + i * .39, z, 1.05, r.choice(('#d9953f', '#cf8836', '#e0a24a')), 90 + r.uniform(-9, 9))
    cyl(1.62, 1.75, 0, .3, .8, mat('#7d8797', .45, .4), r2=.34); [cyl(1.62, 1.75, z, .33, .03, mat('#5f6878', .45, .4), r2=.335) for z in (.2, .6)]
    for i in range(3): o = cyl(-2.35, 2.3 + i * .16, 0, .17, .5, mat(('#e9dcc0', '#d9c8a4', '#efe4cc')[i], .95, noise=.1), r2=.14)
    box(-1.75, 2.96, 1.25, 1.15, .05, 1.0, mat('#7a5230', .5, wood=True), .015); box(-1.75, 2.925, 1.31, 1.03, .02, .88, mat('#2f4f48', .95, noise=.12, noise_scale=3), 0)
    cyl(1.62, 2.95, 2.35, .25, .06, mat('#7a5230', .5, wood=True), rot=(90, 0, 0)).location = (1.62, 2.96, 2.4); cyl(1.62, 2.92, 2.35, .21, .03, mat('#fff8e8', .5), rot=(90, 0, 0)).location = (1.62, 2.92, 2.4)
    for i in range(12): a = i * math.pi / 6; box(1.62 + .175 * math.sin(a), 2.9, 2.4 + .175 * math.cos(a) - .012, .012, .01, .03, '#3a2a40', 0)
    tube([(-1.0, 2.98, 1.72), (-1.0, 2.88, 1.68), (-1.0, 2.86, 1.73)], .012, mat('#e2ab3c', .3, .7))
    bl._world('#46588c', '#5a6aa0', .55); area(0, 2.2, 1.15, .9, 95, '#ff9448', rot=(-90, 0, 0)); area(-.6, -1.5, 3.0, 1.8, 70, '#ffd7a0'); area(1.6, -4.5, 2.4, 2, 34, '#9fb4f0', rot=(50, 0, 20))


def hoehe(x, y): return -.045 * max(0, y - 2)


def baeckerei():
    """Vorderseite -y, Mitte der Tuer im Ursprung, Schwelle z .1"""
    w = mat('#f3c98a', .9, noise=.08, noise_scale=1.5, bump=.12); ho = mat('#7a4a2c', .55, wood=True); X0, X1 = -2.6, 3.6
    for a, b, z0, z1 in ((X0, -.5, 0, 5.6), (-.5, .5, 2.17, 5.6), (.5, 1.1, 0, 5.6), (1.1, 2.9, 0, .8), (1.1, 2.9, 2.35, 5.6), (2.9, X1, 0, 5.6)): box((a + b) / 2, .12, z0, b - a, .24, z1 - z0, w, 0)
    box((X0 + X1) / 2, 2.8, 0, X1 - X0, .2, 5.6, w, 0)
    for x in (X0 + .1, X1 - .1): box(x, 1.45, 0, .2, 2.7, 5.6, w, 0)
    box(.5, .02, -.5, 6.3, .12, .95, mat('#a8887a', .9, noise=.2, bump=.3), .02) if False else [box(x, -.02, .0, .62, .1, .5, mat(('#a8887a', '#b8998a', '#9c7d70')[i % 3], .9, noise=.15, bump=.3), .02) for i, x in enumerate((-2.28, -1.63, -.98, .82, 1.5, 2.15, 2.8, 3.35))]
    for s in (-.57, .57): box(s, -.02, .1, .14, .08, 2.13, '#fbf1de', .01)
    box(0, -.02, 2.17, 1.3, .08, .15, '#fbf1de', .01); box(0, -.35, 0, 1.5, .7, .1, mat('#a7a3ad', .85, noise=.1), .02)
    box(0, 1.6, .02, 5.8, 2.4, .08, mat('#b98458', .6), 0); box(.5, 2.55, .1, 5.6, .05, 3, mat('#e8c98e', .9), 0)
    for s in (1.1, 2.9): box(s, -.02, .75, .1, .1, 1.68, '#fbf1de', .01)
    for z in (.75, 2.33): box(2.0, -.02, z, 1.92, .11, .1, '#fbf1de', .01)
    box(2.0, .3, .8, 1.75, .5, .04, ho, .01)
    for i in range(6): laib(1.35 + i * .26, .25, .84, .85, ('#d9953f', '#cf8836')[i % 2], 80)
    for i in range(9): o = box(1.1 + i * .225, -.35, 2.42, .225, .85, .05, '#d9553f' if i % 2 else '#fff3dc', 0); o.rotation_euler.x = math.radians(24)
    box(.95, -.06, 2.95, 3.6, .1, .62, ho, .03); text('BÄCKEREI', .95, -.13, 3.27, .5, mat('#ffe9b8', emit=.5))
    for x in (-1.6, .4, 2.4): window(x, -.01, 3.95, .95, 1.1, lit=False); [box(x + s * .68, -.05, 3.9, .36, .06, 1.2, mat('#4f8a86'), .015) for s in (-1, 1)]
    for s, a in ((-1, 0), (1, 0)):
        o = box(.5, 0, 0, 6.9, 2.1, .16, mat('#a8503c', .85, noise=.25, noise_scale=9, bump=.4), .03); o.location = (.5, 1.42 + s * .82, 6.25); o.rotation_euler = (math.radians(-s * 40), 0, 0)
    for x in (X0 + .02, X1 - .02): prism([(-1.45, 0), (1.45, 0), (0, 1.25)], .2, w, (x, 1.42, 5.6), (0, 0, 90))
    box(1.2, 2.2, 6.0, .7, .6, 1.5, mat('#a64c36', .9, noise=.2, bump=.4), .03); box(1.2, 2.2, 7.5, .85, .75, .12, mat('#8a8694', .9), .02)
    tube([(-1.5, 0, 3.3), (-1.5, -.75, 3.3)], .025, '#3b3f55'); [tube([(-1.5 + .0, -.45 + .19 * math.cos(q / 12 * 6.283 + p) , 3.0 + .14 * math.sin(q / 12 * 6.283 + p)) for q in range(13)], .035, mat('#d9953f', .6)) for p in (0,)]
    cyl(-1.05, -.12, 2.35, .1, .22, mat('#ffe2a0', emit=4), r2=.07); point(-1.05, -.4, 2.4, 30, '#ffc878', .1); area(2.0, .9, 2.2, 1.2, 26, '#ffcf8a')


def turm(x, y):
    """kaputter Leuchtturm: dunkel, Laterne zerbrochen, Bretter"""
    z = -1.2; r = random.Random(2)
    for i in range(10): ball(x + r.uniform(-4, 4), y + r.uniform(-3, 3), z, r.uniform(1.0, 2.0), mat('#6f7088', .95, noise=.3, bump=.6), (1, 1, .55), lumpy=.35, sub=3)
    for i in range(6): cyl(x, y, z + 1 + i * 2.1, 1.9 - i * .15, 2.12, mat('#d9d4d8' if i % 2 else '#b04a48', .85, noise=.2, noise_scale=2, bump=.2), r2=1.75 - i * .15, seg=36)
    cyl(x, y, z + 13.6, 1.5, .2, '#4a4d64'); cyl(x, y, z + 13.8, .75, 1.5, mat('#3a4468', .3), seg=10); o = cyl(x + .2, y, z + 15.3, 1.05, .9, mat('#7a3a3c', .7), r2=.05, seg=10); o.rotation_euler = (.12, .25, 0)
    for i in range(10): a = i * .628; cyl(x + 1.4 * math.cos(a), y + 1.4 * math.sin(a), z + 13.8, .03, .8 if i != 7 else .3, '#4a4d64', seg=6)
    for q in (24, -20): o = box(x - .1, y - .95, z + 14.2, 1.7, .08, .22, mat('#9a7450', .9, wood=True), .01); o.rotation_euler.y = math.radians(q)


def dorf():
    r = random.Random(8); random.seed(8)
    me = bpy.data.meshes.new('g'); bm = bmesh.new(); X = [-60, -40, -26, -16, -9, -5, -2.2, 0, 2.2, 5, 9, 16, 26, 40, 60]; Y = [-40, -20, -10, -4, 0, 2, 6, 10, 14, 18, 21, 24]
    V = [[bm.verts.new((x, y, hoehe(x, y) - .06 + max(0, abs(x) - 9) * .06)) for x in X] for y in Y]
    for j in range(len(Y) - 1):
        for i in range(len(X) - 1): bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
    bm.to_mesh(me); bm.free(); bl._link(bpy.data.objects.new('g', me), mat('#7a8a78', .95, noise=.2, noise_scale=1, bump=.3))
    st = [mat(c, .85, noise=.15, noise_scale=5, bump=.3) for c in ('#8f8a9c', '#847f92', '#9a95a6', '#7c778a')]     # Kopfsteinpflaster
    for j in range(116):
        y = -13.5 + j * .325
        for i in range(17):
            x = -2.55 + i * .33 + (j % 2) * .16
            if y < 23.6: ball(x + r.uniform(-.02, .02), y, hoehe(x, y) - .03, .185, r.choice(st), (1, .95, .34), sub=2)
    gruppe(baeckerei, -2.2, 0, 0, 90)
    W, D = ('#c9dbe0', '#f0c8a8', '#e9e0c8', '#d8b8c4', '#bcd4bc', '#e8b48c'), ('#8a4a40', '#5f6a8a', '#a8503c')
    for s, y, w in ((1, -2.5, 6), (1, 4, 5.6), (1, 10.2, 5.2), (1, 16, 5.4), (-1, 8.6, 5.6), (-1, 14.8, 5.4), (-1, -7.5, 6), (1, -9.5, 6)):
        a = set(bpy.data.objects); h = r.uniform(4.2, 5.6); house(0, 0, w, 5, h, r.choice(W), r.choice(D), 0, 2, 3, True, r.choice(('#4f8a86', '#3f6fa8', None)), lit=.16); bpy.context.view_layer.update()
        M4 = Matrix.Translation((s * (4.9 + r.uniform(0, .3)), y, hoehe(0, y) - .2)) @ Matrix.Rotation(math.radians(-90 * s), 4, 'Z')
        for o in set(bpy.data.objects) - a: o.matrix_world = M4 @ o.matrix_world
    for x, y in ((2.5, 1.5), (-2.4, 11.6), (2.5, 13.2)):
        z = hoehe(x, y) - .05; cyl(x, y, z, .06, 3.3, '#2f3550'); cyl(x, y, z, .12, .35, '#2f3550', r2=.07); cyl(x, y, z + 3.3, .14, .36, mat('#ffe2a0', emit=4), r2=.2, seg=6); cyl(x, y, z + 3.66, .25, .18, '#2f3550', r2=.03, seg=6); point(x, y - .1, z + 3.2, 45, '#ffc878', .15)
    z = hoehe(0, 24)                                                 # Kai, sieben Poller, Netze, Kisten
    box(0, 24.0, z - 2, 60, .8, 2.02, mat('#8f8a98', .9, noise=.2, noise_scale=3, bump=.4), .05)
    for i in range(7): x = -6 + i * 2; cyl(x, 23.4, z, .15, .42, '#3b3f55'); cyl(x, 23.4, z + .42, .22, .12, '#3b3f55', bevel=.03)
    for x, y in ((3.6, 21.6), (4.4, 22.0), (-4.2, 21.8)): box(x, y, hoehe(x, y) - .05, .8, .55, .42, mat('#a9784a', .8, wood=True), .02, r.uniform(-20, 20))
    for i in range(14): tube([(-5.2 + r.uniform(-.5, .5), 21 + r.uniform(-.4, .4), z + .1), (-5.2 + r.uniform(-.6, .6), 21 + r.uniform(-.4, .4), z + .5), (-5.2 + r.uniform(-.7, .7), 21 + r.uniform(-.5, .5), z + .06)], .015, '#4f8a86')
    me = bpy.data.meshes.new('w'); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=150, y_segments=150, size=.5)
    for v in bm.verts: x, y = v.co.x * 90, v.co.y * 90; v.co = (x, 24.3 + 45 + y, -2.0 + .1 * mn.noise(Vector((x * .5, y * .8, 0))) + .05 * mn.noise(Vector((x * 1.6, y * 2, 4))))
    bm.to_mesh(me); bm.free(); bl._smooth(me); wm = mat('#2f5a86', .12, 0, noise=.2, noise_scale=.3); bl._link(bpy.data.objects.new('w', me), wm); box(0, 260, -2.3, 900, 300, .1, wm, 0)
    turm(11, 52)
    for i in range(60): a, e = r.uniform(.2, 2.94), math.asin(r.uniform(.25, .95)); d = 330; ball(d * math.cos(a) * math.cos(e), d * math.sin(a) * math.cos(e), d * math.sin(e), r.uniform(.3, .7), mat('#fff6dc', emit=1.6), sub=1).visible_shadow = False
    bl._world('#2c3f86', '#e2a493', 1.05); bl._sun((62, 0, 150), 1.3, '#ffc9a8', 3); bl._sun((40, 0, -30), .9, '#b9ccff', 4)


if __name__ == '__main__':
    for v in ('i', 'h'):
        if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
            continue
        reset(3)
        if v == 'i': backstube()
        else: dorf()
        camera((0, -4, 1.6), (0, 3, 1.4), 27)
        render('k3_hafen', v, {'ofen': (0, 2.35, 1.05)}, exposure=.16)
