"""Wohnstrasse vor dem Haus der Familie. a = Blick ueber die Strasse aufs Haus (Opas Fenster im 1. Stock rechts),
b = tief auf der Fahrbahn, c = Opas Fenster von aussen (fg = Wand, Rahmen, Laeden, Blumenkasten, Scheibe; Figur steht dahinter)."""
from bl import *

reset(21)
WX, WY = 3.9, 7.5             # Opas Fenster: Mitte x, Hausfront y
W0, W1, Z0, Z1 = WX - .8, WX + .8, 3.5, 5.02
FLOOR1 = 2.75


# ---------- Helfer ----------
def mesh(verts, faces, m, name='m'):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(M(m))
    return ob


def leafify(objs, size=.09, per=1.0, cols=('#5fb53a', '#8ed04b', '#3d8f34')):
    """Kleine Blaetter auf die Oberflaeche knubbeliger Laubkugeln setzen (macht aus Knete Laub)."""
    import numpy as np
    bpy.context.view_layer.update()
    rng = np.random.default_rng(5)
    VV = [[], [], []]
    for o in objs:
        me = o.data
        n = len(me.vertices)
        co = np.empty(n * 3); me.vertices.foreach_get('co', co)
        no = np.empty(n * 3); me.vertices.foreach_get('normal', no)
        co, no = co.reshape(-1, 3), no.reshape(-1, 3)
        mw = np.array(o.matrix_world)
        co = co @ mw[:3, :3].T + mw[:3, 3]
        no = no @ np.linalg.inv(mw[:3, :3])
        no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-9
        ext = co.max(0) - co.min(0)
        area = 3.14 * (ext[0] * ext[1] + ext[0] * ext[2] + ext[1] * ext[2]) / 3
        k = int(area / (size * size) * .62 * per)
        idx = rng.integers(0, n, k)
        jit = rng.normal(0, ext.mean() * (.075 if n < 200 else .035), (k, 3))
        jit -= no[idx] * (jit * no[idx]).sum(1, keepdims=True) * .8
        p = co[idx] + jit + no[idx] * size * rng.uniform(.1, .5, (k, 1))
        nn = no[idx] + rng.normal(0, .42, (k, 3))
        nn /= np.linalg.norm(nn, axis=1, keepdims=True)
        t = np.cross(nn, rng.normal(0, 1, (k, 3))); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
        b = np.cross(nn, t)
        s = size * rng.uniform(.6, 1.15, (k, 1))
        q = np.stack([p - t * s * .75, p + b * s * .36 + nn * s * .1, p + t * s * .75, p - b * s * .36 + nn * s * .1], 1)
        c = rng.choice(3, k, p=[.5, .27, .23])
        for j in range(3):
            VV[j].append(q[c == j])
    for j in range(3):
        v = np.concatenate(VV[j]).reshape(-1, 3)
        m = len(v) // 4
        me = bpy.data.meshes.new('laub')
        me.vertices.add(m * 4); me.vertices.foreach_set('co', v.ravel())
        me.loops.add(m * 4); me.loops.foreach_set('vertex_index', np.arange(m * 4))
        me.polygons.add(m); me.polygons.foreach_set('loop_start', np.arange(0, m * 4, 4))
        me.update(calc_edges=True)
        _link(bpy.data.objects.new('laub', me), mat(cols[j], .7))


def _link(ob, m):
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M(m))
    return ob


def made(fn, *a, **k):
    """Laubkugeln zurueckgeben, die fn erzeugt."""
    old = set(bpy.data.objects.keys())
    fn(*a, **k)
    return [o for o in bpy.data.objects if o.name not in old and o.type == 'MESH' and len(o.data.vertices) in (162, 642)]


def lines3d(polys, r, m):
    cu = bpy.data.curves.new('net', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 1
    for pts in polys:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            sp.points[i].co = (*p, 1)
    ob = bpy.data.objects.new('net', cu)
    bpy.context.scene.collection.objects.link(ob)
    cu.materials.append(M(m))
    return ob


def hill(ang, dist, w, h, c, z=-2.0, lump=.12, c2=None):
    a = math.radians(ang)
    o = ball(math.cos(a) * dist, math.sin(a) * dist, z, 1, mat(c, 1, noise=.2, noise_scale=5, color2=c2), lumpy=lump)
    o.scale = (w, w * .55, h)
    o.rotation_euler = (0, 0, a - math.pi / 2)



def lawn(x0, y0, x1, y1, per=110, h=.07, cols=('#6cbd38', '#97d64c', '#4fa233')):
    n = int((x1 - x0) * (y1 - y0) * per / len(cols))
    for c in cols:
        V, F = [], []
        for _ in range(n * 3):
            a = random.random() * 6.28
            q = random.uniform(.5, 1.3) * h
            dx, dy = math.cos(a) * .012, math.sin(a) * .012
            ox, oy = random.uniform(x0, x1), random.uniform(y0, y1)
            i = len(V)
            V += [(ox - dx, oy - dy, 0), (ox + dx, oy + dy, 0), (ox + random.uniform(-.04, .04), oy + random.uniform(-.04, .04), q)]
            F.append((i, i + 1, i + 2))
        mesh(V, F, mat(c, .9), 'lawn')


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


def paving(x0, x1, y0, y1, z, s=.5, c='#dcc6a4'):
    """Gehwegplatten im Verband."""
    ms = [mat(tint(c, k), .9, noise=.07, noise_scale=9) for k in (.9, .95, 1, 1.04)]
    ny = max(1, round((y1 - y0) / s))
    sy = (y1 - y0) / ny
    for j in range(ny):
        x = x0 - (j % 2) * s * .5
        while x < x1:
            box(x + s / 2, y0 + (j + .5) * sy, z - .06, s - .016, sy - .016, .06 + random.uniform(-.003, .003), random.choice(ms), .012, seg=2)
            x += s
    box((x0 + x1) / 2, (y0 + y1) / 2, z - .09, x1 - x0 + 1, y1 - y0, .07, '#8f7d66', 0)


def shutter(x, y, z, w, h, c):
    m, m2 = mat(c, .6), mat(tint(c, .86), .6)
    box(x, y, z, w, .06, h, m, .015)
    for k in (0, 1):
        n = 9
        z0 = z + .08 + k * (h / 2 - .02)
        hh = h / 2 - .14
        box(x, y - .03, z0, w - .16, .02, hh, mat(tint(c, .7), .7), 0)
        for i in range(n):
            o = box(x, y - .045, z0 + (i + .08) * hh / n, w - .17, .02, hh / n * .95, m2, .005)
            o.rotation_euler = (math.radians(-22), 0, 0)
    for zz in (z + .2, z + h - .26):
        box(x, y - .05, zz, w * .55, .02, .05, '#39415c', .006)


def picket(x0, x1, y, z=.4, h=.85, c='#fff4de'):
    m = mat(c, .7)
    n = int((x1 - x0) / .2)
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        prism([(-.055, 0), (.055, 0), (.055, h - .07), (0, h), (-.055, h - .07)], .035, m, (x, y, z + .05), bevel=.006)
    for zz in (z + .2, z + h * .72):
        box((x0 + x1) / 2, y + .035, zz, x1 - x0 + .1, .035, .08, m, .008)


def lowwall(x0, x1, y, h=.42):
    x = x0
    while x < x1 - .05:
        w = min(random.uniform(.38, .62), x1 - x)
        for k in range(2):
            box(x + w / 2, y, k * h / 2, w - .012, .26, h / 2 - .01, mat(tint('#c9a988', random.choice([.9, 1, 1.08])), .9, noise=.12, noise_scale=8), .03)
        x += w
    box((x0 + x1) / 2, y, h, x1 - x0 + .04, .34, .07, '#e9d6b8', .02)


def geranien(x0, x1, y, z, n=26, cols=('#f0405a', '#ff6f91', '#ffffff')):
    lm = [mat('#4fa03a', .7), mat('#6fbf45', .7), mat('#3d8733', .7)]
    for i in range(n * 6):
        o = ball(random.uniform(x0, x1), y + random.uniform(-.13, .1), z + random.uniform(-.08, .13), random.uniform(.035, .06), random.choice(lm), scale=(1, 1, .35), sub=2)
        o.rotation_euler = (random.uniform(-.9, .9), random.uniform(-.7, .7), 0)
    for i in range(n):
        x, yy, zz = random.uniform(x0, x1), y + random.uniform(-.14, .06), z + random.uniform(.06, .22)
        c = mat(cols[int((x - x0) / (x1 - x0) * 5.999) % 3], .6)
        cyl(x, yy, z, .006, zz - z, lm[2], seg=6)
        for _ in range(9):
            a, b = random.random() * 6.28, random.uniform(-.4, 1.2)
            ball(x + math.cos(a) * .04 * math.cos(b), yy + math.sin(a) * .04 * math.cos(b), zz + .035 * math.sin(b), .024, c, sub=2)


def bike(x, y, c='#e2453a'):
    r = .3
    for dx in (-.48, .48):
        tube([(x + dx + math.cos(i / 30 * 6.283) * r, y, r + math.sin(i / 30 * 6.283) * r) for i in range(30)], .022, '#2f3550', True)
        lines3d([[(x + dx, y, r), (x + dx + math.cos(i / 10 * 6.283) * r, y, r + math.sin(i / 10 * 6.283) * r)] for i in range(10)], .004, '#dfe5f0')
        cyl(x + dx, y - .03, r - .03, .035, .06, '#dfe5f0', rot=(90, 0, 0))
    m = mat(c, .35)
    A, B, C, D, E_ = (x - .48, y, .3), (x - .08, y, .27), (x - .2, y, .68), (x + .33, y, .72), (x + .48, y, .3)
    for p in ([A, B, C, A], [B, D, C], [D, E_]):
        tube(p, .02, m)
    tube([C, (x - .23, y, .82)], .013, '#dfe5f0'); tube([D, (x + .3, y, .9)], .013, '#dfe5f0')
    box(x - .24, y, .8, .24, .12, .06, '#8a4b2d', .025)
    tube([(x + .3, y, .9), (x + .22, y - .2, .92)], .014, '#2f3550'); tube([(x + .3, y, .9), (x + .22, y + .2, .92)], .014, '#2f3550')
    box(x + .5, y, .62, .24, .28, .2, mat('#c98a4a', wood=True), .03)
    cyl(x - .08, y - .05, .2, .08, .03, '#39415c', rot=(90, 0, 0)).location.z = .27


def tonne(x, y, c, rot=0):
    box(x, y, .06, .5, .52, .86, mat(c, .55), .06, rot)
    box(x, y - .02, .92, .56, .6, .09, mat(tint(c, .85), .5), .035, rot)
    for d in (-.2, .2):
        cyl(x + d, y + .24, .0, .08, .06, '#2a2f4a', rot=(0, 90, 0)).location.z = .08


def window(x, y, z, w=1.1, h=1.3, frame='#ffffff', glass='#bfe6ff', rot=0, lit=False, cross=True, sill=True):
    """Wie bl.window, aber ohne deckungsgleiche Flaechen (keine schwarzen Punkte an den Rahmenecken)."""
    fm = mat('#fffaf0', .5)
    box(x, y, z, w, .05, h, mat(glass, .12, emit=.22), 0)
    prism([(-.05, 0), (.12, 0), (.42, h * .9), (.25, h * .9)], .004, mat('#d6f0ff', .2, emit=.4), (x - w * .3, y - .028, z + .05))
    for dx in (-w / 2, w / 2):
        box(x + dx, y - .03, z - .03, .09, .12, h + .06, fm, .015)
    for zz in (z - .06, z + h - .03):
        box(x, y - .034, zz, w + .1, .135, .09, fm, .015)
    box(x, y - .03, z, .05, .08, h, fm, .01)
    box(x, y - .034, z + h * .55, w, .09, .05, fm, .01)
    box(x, y - .1, z - .12, w + .24, .24, .07, fm, .015)


import bl
bl.window = window


# ---------- Boden, Strasse, Gehwege ----------
terrain(420, 420, mat('#6fb944', .95, noise=.2, noise_scale=1.2), z=-.06, res=4)
box(0, .4, -.1, 120, 5.0, .1, mat('#737a92', .95, color2='#656b83', noise=.1, noise_scale=1.4, bump=.12), 0)
for i in range(-14, 15):                                  # Mittellinie
    if not 2.6 < i * 1.9 < 6.6:
        box(i * 1.9 - .5, .4, 0, 1.0, .11, .006, mat('#f3f0e2', .9, noise=.15, noise_scale=15), 0)
for i in range(5):                                        # Zebrastreifen rechts
    box(4.75, -1.62 + i * .98 + .06, 0, 2.7, .5, .007, mat('#f3f0e2', .9, noise=.13, noise_scale=12), 0)
box(-1.95, 1.75, 0, 1.5, .7, .004, mat('#616780', .95, noise=.1, noise_scale=8), 0)      # Flickstelle
cyl(-.95, -.95, .0, .34, .008, '#4d5268', bevel=.003)
cyl(-.95, -.95, .0, .27, .012, mat('#6a6f86', .6, .3))
for i in range(5):
    box(-.95, -1.12 + i * .085, .01, .36, .03, .008, '#4d5268', 0)
for sgn, yk in ((-1, -2.13), (1, 2.93)):
    x = -16.0
    while x < 16:                                         # Bordsteine und Rinne
        box(x + .5, yk, -.05, .985, .16, .19, mat(tint('#c3c1c4', random.choice([.93, 1, 1.05])), .9, noise=.08), .025)
        x += 1
    for i in range(-60, 60):
        box(i * .25, yk - sgn * .17, -.05, .235, .16, .056, mat(tint('#8b8ea1', random.choice([.92, 1, 1.07])), .9), .01, seg=2)
paving(-7, 7, -5.2, -2.21, .14, .5, '#dcc3a0')
paving(-13, 13, 3.01, 4.72, .14, .5, '#dcc3a0')
box(2.2, -1.93, .0, .52, .2, .02, '#3c4058', .004)        # Gully
for i in range(6):
    box(2.0 + i * .08, -1.93, .012, .025, .17, .014, '#8b8ea1', 0)
for _ in range(46):                                       # Laub
    x, y = random.uniform(-4.5, 4.5), random.choice([random.uniform(-4.2, -2.3), random.uniform(-1.9, -1.6), random.uniform(3.1, 4.6)])
    z = .15 if (y < -2.2 or y > 3) else .02
    o = ball(x, y, z, .04, random.choice(['#8ed04b', '#ffc24a', '#5fb53a']), scale=(1, .55, .15), sub=2)
    o.rotation_euler = (0, 0, random.random() * 6)
# Vordergrund rechts: Hydrant, links: Blumenkuebel
HX, HY = 2.72, -2.62
vor = set(o.name for o in bpy.data.objects)
rd = mat('#e2453a', .4)
cyl(HX, HY, .14, .13, .05, '#8f2a26'); cyl(HX, HY, .18, .095, .46, rd); cyl(HX, HY, .6, .12, .05, rd, bevel=.01)
ball(HX, HY, .66, .1, rd, scale=(1, 1, .75)); cyl(HX, HY, .72, .03, .05, '#ffcf3f')
for s in (-1, 1):
    cyl(HX + s * .11, HY, .42, .05, .09, '#ffcf3f', rot=(0, 90, 0))
cyl(HX, HY - .11, .4, .06, .08, '#ffcf3f', rot=(90, 0, 0))
cyl(-2.95, -2.75, .14, .24, .36, mat('#d9693a', .8, noise=.08), r2=.31, bevel=.02)
cyl(-2.95, -2.75, .44, .32, .07, mat('#c95a2f', .8), bevel=.015)
geranien(-3.2, -2.7, -2.75, .56, 16, ('#ffd23e', '#ff6f91', '#ffffff'))

NURA = [o for o in bpy.data.objects if o.name not in vor]   # in b und c ausblenden
for _ in range(900):                                      # Splitt im Asphalt
    box(random.uniform(-5.5, 5), random.uniform(-1.85, 2.7), 0, .025, .018, .004, random.choice(['#8d93aa', '#5d637a', '#99a0b4']), 0, random.uniform(0, 90))

# ---------- Garten ----------
NAH, FERN = [], []
for x0, x1 in [(-2.9, .75), (2.45, 6.1)]:
    lowwall(x0, x1, 5.0)
    picket(x0 + .15, x1 - .15, 5.0, .47)
for x in (.75, 2.45):                                     # Torpfosten
    box(x, 5.0, 0, .3, .32, 1.45, mat('#d9b48c', .9, noise=.08), .03)
    box(x, 5.0, 1.45, .4, .42, .09, '#fff0d8', .02)
    ball(x, 5.0, 1.63, .12, '#fff0d8')
o = [prism([(-.05, 0), (.05, 0), (.05, .8 + .12 * math.sin(i / 6 * 3.14)), (-.05, .8 + .12 * math.sin(i / 6 * 3.14))], .035, mat('#3f8f88'), (.98 + i * .205, 5.0, .16), bevel=.006) for i in range(7)]
for zz in (.35, .8):
    box(1.6, 5.03, zz, 1.36, .035, .08, mat('#3f8f88'), .008)
lawn(-2.9, 5.2, 6.2, 7.4, 150)
for i in range(4):
    box(1.6, 5.45 + i * .52, 0, 1.0, .46, .03, mat(tint('#e0c7a2', random.choice([.93, 1])), .9), .03)
flowers(2.5, 5.3, 6.0, 5.8, 60, h=.45, cols=('#ff6f91', '#ffd23e', '#ffffff', '#b06fe0'))
flowers(-2.8, 5.3, .8, 5.8, 60, h=.45, cols=('#ffd23e', '#ff8a3a', '#ffffff', '#ff6f91'))
for x, r in [(-2.2, .45), (-.1, .38), (2.95, .42), (5.3, .46)]:
    NAH += made(bush, x, 6.95, r, '#3f8a33')
NAH += made(hedge, -3.15, 5.2, -3.15, 9.5, 1.5, .6, '#3f8a33')
NAH += made(hedge, 6.45, 5.2, 6.45, 9.5, 1.5, .6, '#3f8a33')

# ---------- Haus der Familie ----------
HL, HR, HH, HB = -2.6, 5.8, 5.75, 14.5
WALL = mat('#ffcf78', .9, noise=.05, noise_scale=2.2, bump=.05)
vor = set(o.name for o in bpy.data.objects)
box((HL + W0) / 2, WY + .15, 0, W0 - HL, .3, HH, WALL, 0)
box((HR + W1) / 2, WY + .15, 0, HR - W1, .3, HH, WALL, 0)
box(WX, WY + .15, 0, W1 - W0, .3, Z0, WALL, 0)
box(WX, WY + .15, Z1, W1 - W0, .3, HH - Z1, WALL, 0)
box((HL + HR) / 2, WY - .03, 0, HR - HL + .08, .1, .55, mat('#c98a5c', .9, noise=.12, noise_scale=5), .03)
box((HL + HR) / 2, WY - .02, FLOOR1 - .12, HR - HL + .06, .09, .14, '#fff0d8', .02)
for s, x in ((-1, HL), (1, HR)):                          # Eckquader
    for i in range(12):
        w = .42 if i % 2 else .28
        box(x - s * w / 2 + s * .03, WY - .01, .56 + i * .435, w, .08, .4, '#fff0d8', .025)
fr = mat('#fffaf0', .5)
for x in (W0 + .045, W1 - .045):                          # Rahmen Opas Fenster
    box(x, WY + .02, Z0, .09, .14, Z1 - Z0, fr, .015)
for z, h in ((Z0, .1), (Z1 - .09, .09), (4.64, .07)):
    box(WX, WY + .02, z, W1 - W0, .13, h, fr, .015)
box(WX, WY + .02, 4.7, .06, .11, Z1 - 4.75, fr, .01)
for z, h, w in ((Z1, .14, 1.98),):                        # Sturz und Bank
    box(WX, WY - .03, z, w, .12, h, '#fff0d8', .02)
    prism([(-.13, 0), (.13, 0), (.18, .22), (-.18, .22)], .15, mat('#c98a5c', .9), (WX, WY - .04, z - .01), bevel=.015)
box(WX, WY - .12, Z0 - .09, 1.95, .36, .09, '#fff0d8', .02)
shutter(W0 - .47, WY - .05, Z0 - .04, .76, Z1 - Z0 + .1, '#3f9f98')
shutter(W1 + .47, WY - .05, Z0 - .04, .76, Z1 - Z0 + .1, '#3f9f98')
# Scheibe mit Lichtstreifen
gm = mat('#cfeaff', .3, alpha=.10)
box(WX, WY + .03, Z0 + .08, W1 - W0 - .16, .008, Z1 - Z0 - .16, gm, 0)
for x, w in ((WX - .42, .2), (WX - .14, .07)):
    prism([(-w / 2 - .16, 0), (w / 2 - .16, 0), (w / 2 + .3, 1.03), (-w / 2 + .3, 1.03)], .004, mat('#ffffff', .5, emit=.35, alpha=.16), (x, WY + .02, Z0 + .11))
# Blumenkasten
box(WX, WY - .33, Z0 - .34, 1.78, .3, .27, mat('#b5653a', wood=True), .03)
box(WX, WY - .49, Z0 - .13, 1.84, .03, .06, mat('#d98a52', wood=True), .01)
for s in (-1, 1):
    tube([(WX + s * .65, WY, Z0 - .62), (WX + s * .65, WY - .4, Z0 - .36), (WX + s * .65, WY, Z0 - .36)], .018, '#39415c')
geranien(WX - .84, WX + .84, WY - .35, Z0 - .05, 44, ('#f0405a', '#ff7fa0', '#f0405a', '#ffffff'))
for i in range(120):                                      # haengende Ranken
    x = WX - .85 + (i % 12) * .155
    k = (i // 12) / 10
    o = ball(x + random.uniform(-.04, .04), WY - .51 + random.uniform(-.02, .02), Z0 - .06 - k * (.22 + .2 * math.sin(i % 12 * 2.1) ** 2), .036, random.choice(['#4fa03a', '#6fbf45', '#3d8733']), scale=(1, .4, 1), sub=2)
# Kletterrosen links und Fallrohr rechts
VX = 1.86
tube([(VX + .12 * math.sin(i * .8), WY - .06, i * .22) for i in range(24)], .025, '#7a4f2e')
rank = []
for i in range(250):
    z = random.uniform(.2, 5.1)
    x = VX + .12 * math.sin(z / .22 * .8) + random.gauss(0, .13)
    o = ball(x, WY - .07 - random.uniform(0, .07), z, random.uniform(.045, .075), random.choice(['#4fa03a', '#6fbf45', '#3d8733']), scale=(1, .35, .8), sub=2)
    o.rotation_euler = (random.uniform(-.5, .5), random.uniform(-.8, .8), 0)
for i in range(34):
    z = random.uniform(.8, 5.1)
    x, y = VX + .12 * math.sin(z / .22 * .8) + random.gauss(0, .12), WY - .16
    ball(x, y, z, .055, '#ff8fae', scale=(1, .7, 1), sub=2); ball(x, y - .03, z, .03, '#e2557a', sub=2)
cyl(HR - .5, WY - .2, 0, .05, HH, mat('#a8653f', .4, .3))
for z in (1.2, 3.2, 5.0):
    cyl(HR - .5, WY - .2, z, .062, .05, mat('#8a4f30', .4, .3))
# uebrige Fenster, Tuer
for x, z, w, h in [(-1.1, Z0, 1.3, 1.45), (1.02, Z0, .8, 1.45), (-1.1, .95, 1.5, 1.4), (WX, .95, 1.7, 1.4)]:
    window(x, WY - .02, z, w, h, glass='#7fbbe0')
    if w > 1:
        for s in (-1, 1):
            shutter(x + s * (w / 2 + .3), WY - .05, z - .04, .44, h + .06, '#3f9f98')
    if w > 1:
        box(x, WY - .26, z - .3, w, .24, .2, mat('#b5653a', wood=True), .03)
        geranien(x - w * .46, x + w * .46, WY - .27, z - .08, 14, ('#ff7fa0', '#ffffff', '#ffd23e'))
DX = 1.02
box(DX, WY - .05, .3, 1.12, .12, 2.15, '#fff0d8', .03)
box(DX, WY - .1, .32, .94, .08, 2.02, mat('#d9482f', .5), .03)
for z in (.5, 1.1):
    box(DX, WY - .15, z, .66, .03, .48, mat('#bd3a26', .5), .02)
box(DX, WY - .15, 1.72, .56, .03, .45, mat('#ffe2a0', .2, emit=.3), .02)
ball(DX + .36, WY - .18, 1.22, .045, mat('#ffd23e', .3, .6))
box(DX, WY - .3, 0, 1.5, .7, .15, '#d9b48c', .03); box(DX, WY - .2, .15, 1.3, .45, .15, '#e0c09a', .03)
o = box(DX, WY - .45, 2.55, 1.7, 1.0, .1, mat('#cf5638', noise=.2, noise_scale=8), .03); o.rotation_euler = (math.radians(14), 0, 0)
for s in (-1, 1):
    tube([(DX + s * .7, WY, 2.05), (DX + s * .7, WY - .75, 2.42)], .03, mat('#8a5a33'))
box(DX + .85, WY - .04, 1.75, .28, .05, .24, '#2f6fd6', .02); text('7', DX + .85, WY - .08, 1.87, .19, '#ffffff')
vorn = [o for o in bpy.data.objects if o.name not in vor]
# Dach, Seiten, Schornstein
box(HL + .15, (WY + HB) / 2 + .15, 0, .3, HB - WY - .3, HH, WALL, 0); box(HR - .15, (WY + HB) / 2 + .15, 0, .3, HB - WY - .3, HH, WALL, 0)
RM = mat('#cf5638', .85, noise=.2, noise_scale=7)
ms = [mat(tint('#d15a3a', k), .85) for k in (.88, .96, 1.03, 1.1)]
D = (HB - WY) / 2 + .55
RH = 3.0
prism([(-D, 0), (D, 0), (0, RH)], HR - HL + .8, RM, ((HL + HR) / 2, (WY + HB) / 2, HH), (0, 0, 90))
sl = math.atan2(RH, D)
for r in range(9):                                        # Ziegelreihen
    for i in range(38):
        k = (r + .5) * .42
        o = box(HL - .35 + i * .244 + (r % 2) * .12, WY - .55 + k * math.cos(sl), 0, .236, .46, .05, random.choice(ms), .02, seg=2)
        o.location.z = HH + k * math.sin(sl) + .05
        o.rotation_euler = (sl + .06, 0, 0)
tr = [box((HL + HR) / 2, WY - .3, HH - .12, HR - HL + .7, .5, .1, '#fff0d8', .02)]
tr.append(cyl((HL + HR) / 2, WY - .62, HH - .05, .09, HR - HL + .9, mat('#a8653f', .4, .3), rot=(0, 90, 0))); tr[-1].location.z = HH + .02
vorn += tr
box(-1.2, 10.4, 7.2, .8, .7, 2.2, mat('#c9764a', noise=.15), .04)
# Zimmer hinter Opas Fenster
RL, RR, RB = 2.0, HR - .3, 11.0
iw = mat('#6f86b8', .95, noise=.04)
box((RL + RR) / 2, RB, FLOOR1, RR - RL + .4, .2, 2.9, iw, 0)
box(RL - .1, (WY + RB) / 2 + .2, FLOOR1, .2, RB - WY, 2.9, iw, 0); box(RR + .1, (WY + RB) / 2 + .2, FLOOR1, .2, RB - WY - .2, 2.9, iw, 0)
box((RL + RR) / 2, (WY + RB) / 2 + .2, FLOOR1 - .1, RR - RL + .4, RB - WY, .1, mat('#9a6238', wood=True), 0)
box((RL + RR) / 2, (WY + RB) / 2 + .2, HH - .12, RR - RL + .4, RB - WY, .1, '#a9b4cf', 0)
for i in range(9):                                        # Tapetenstreifen
    box(RL + .2 + i * .42, RB - .108, FLOOR1, .15, .012, 2.9, mat('#7d94c4', .95), 0)
picture(WX - .75, RB - .11, 4.15, .72, .56, '#e8a95a', '#ffe28a')
picture(WX + .1, RB - .11, 4.35, .42, .5, '#7fbf9a', '#fff3d6', frame='#d9a04a')
box(5.0, RB - .4, FLOOR1, 1.0, .55, 2.05, mat('#8a5230', wood=True), .03)              # Schrank mit Krimskrams
box(5.0, RB - .69, FLOOR1 + .1, .03, .02, 1.85, '#5a3420', 0)
cyl(4.8, RB - .45, 4.8, .13, .22, '#d9693a', r2=.09); ball(5.2, RB - .45, 4.94, .14, '#e8c15a')
cyl(2.75, RB - .5, FLOOR1, .03, 1.4, '#39415c'); cyl(2.75, RB - .5, 4.1, .24, .3, mat('#ffcf7a', emit=1.1), r2=.15)
point(2.75, RB - .7, 4.2, 9)
area(WX, 9.0, 5.5, 1.2, 9, '#cfd8ff')
for s in (-1, 1):                                         # Vorhaenge
    for i in range(5):
        cyl(WX + s * (.62 + i * .065), WY + .42 + (i % 2) * .03, FLOOR1 + .1, .05, 2.35, mat('#f2a63c', .95), r2=.04)
    box(WX + s * .73, WY + .4, 3.75, .36, .14, .07, '#d9693a', .03)
tube([(WX - 1.1, WY + .43, 5.12), (WX + 1.1, WY + .43, 5.12)], .025, '#8a5a33')

# ---------- Nachbarn ----------
def nachbar(x, w, wall, roof, sh, y=8.2, h=5.6):
    house(x, y + 3, w, 6, h, wall, roof, 0, 2, 3, True, sh)
    for f in range(2):
        for c in range(3):
            if f or c != 1:
                xx = x + (c - 1) * w / 3
                box(xx, y - .22, f * h / 2 + h / 2 * .32 - .3, .95, .2, .18, mat('#b5653a', wood=True), .03)
                geranien(xx - .42, xx + .42, y - .22, f * h / 2 + h / 2 * .32 - .1, 7, ('#ff7fa0', '#ffd23e', '#ffffff'))


nachbar(-7.6, 6.2, '#f7a48c', '#a9483a', '#fff0d8')
nachbar(11.2, 6.4, '#9fd2c0', '#d1573a', '#fff0d8')
nachbar(-17, 7, '#ffe09a', '#cf5638', '#3f7fd1')
lawn(-12, 5.2, -3.4, 8.0, 60); lawn(6.7, 5.2, 14, 8.0, 60)
NAH += made(hedge, -12.5, 5.2, -8.4, 5.2, .95, .6, '#3f8a33'); NAH += made(hedge, -6.7, 5.2, -3.5, 5.2, .95, .6, '#3f8a33')
NAH += made(hedge, 6.8, 5.2, 14, 5.2, .95, .6, '#3f8a33')
flowers(-6.6, 4.76, -3.5, 4.86, 30, h=.2); flowers(6.8, 4.76, 11, 4.86, 30, h=.2)
for x, y, h, s in [(-3.9, 10.5, 6.0, 1.35), (7.0, 11, 6.2, 1.3), (-12.6, 10, 6.4, 1.5), (16, 9, 6, 1.5)]:
    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=s)
for x in range(-30, 34, 6):
    FERN += made(tree, x + random.uniform(-1, 1), 21 + random.uniform(-2, 2), random.uniform(6, 8), '#458f33', s=1.8)
SCH = made(tree, -7.4, -9.2, 6.4, '#4f9e35', s=1.7)
leafify(NAH, .1, 1.9)
leafify(FERN + SCH, .19, 1.8)

# ---------- Strassenmoebel ----------
lamp_post(-4.5, 3.35, 4.2)
bx = -5.6                                                 # Briefkasten
box(bx, 4.3, .14, .12, .12, .8, '#5a6078', .01)
box(bx, 4.28, .85, .52, .36, .66, mat('#ffcf1f', .45), .05); box(bx, 4.08, 1.32, .4, .03, .05, '#3a3f55', .01)
text('POST', bx, 4.09, 1.13, .15, '#2a2f4a')
bike(-1.75, 4.62)
tonne(5.35, 4.42, '#3f7fd1', 3); tonne(4.75, 4.42, '#4f9a45', -4)
cyl(6.35, 3.3, .14, .035, 2.5, '#b9c0cf'); cyl(6.35, 3.25, 2.3, .33, .04, '#e2453a', rot=(90, 0, 0)); cyl(6.35, 3.22, 2.3, .26, .04, '#ffffff', rot=(90, 0, 0))
text('30', 6.35, 3.19, 2.33, .27, '#2a2f4a')
cyl(-2.85, 3.3, .14, .035, 2.6, '#b9c0cf'); box(-2.85, 3.26, 2.45, .95, .04, .24, mat('#2f6fd6', .5), .02); text('Ahornweg', -2.85, 3.23, 2.57, .17, '#ffffff')

# ---------- Huegel, Wolken, Licht ----------
for ang, w, h, c in [(35, 60, 19, '#86c069'), (62, 56, 17, '#92c871'), (90, 60, 20, '#7ab765'), (118, 58, 17, '#92c871'), (145, 60, 19, '#86c069')]:
    hill(ang, 125, w, h, c, lump=.2)
for ang, w, h in [(50, 80, 30), (78, 70, 26), (104, 80, 32), (132, 80, 28)]:
    hill(ang, 190, w, h, '#8fb9b0', lump=.35)
for ang, dist, z, s in [(110, 170, 59, 5), (66, 170, 60, 5), (124, 170, 80, 5)]:
    a = math.radians(ang)
    for i in range(7):
        k = i - 3
        ball(math.cos(a) * dist + k * math.sin(a) * s * .8, math.sin(a) * dist - k * math.cos(a) * s * .8, z + random.uniform(0, .3) * s,
             s * (1.05 - abs(k) * .17) * random.uniform(.85, 1.1), mat('#ffffff', 1, emit=.5), lumpy=.1, sub=4)
light_day(sun=(50, 0, -38), power=3.4, sky='#5db4f5', sky2='#cfeaff', ambient=.68, soft=1.5)

EX = -.15
camera((0.2, -8.1, 1.6), (0.2, 2, 1.68), 28)
render('strasse', 'a', {
    'strasse': (.35, .1, 0), 'gehweg': (-1.6, -2.55, .14), 'gehwegrechts': (1.75, -2.55, .14), 'auto': (-3.3, .75, 0), 'haus': (1.6, 4.0, .14),
    'fensteroben': (WX, WY, Z0), 'gehweghinten': (-1.6, 3.7, .14), 'gartentor': (1.6, 4.4, .14)}, exposure=EX)
for o in NURA:
    o.hide_render = True
camera((-1.5, -4.15, .92), (-1.5, 2, 1.06), 28)
render('strasse', 'b', {'mitte': (-1.2, .75, 0), 'links': (-3.0, .9, 0), 'rechts': (.35, .9, 0), 'auto': (-3.4, 1.1, 0), 'gehweg': (-.6, 3.6, .14)}, exposure=EX)
SCHEIBE = [o for o in vorn if o.data.materials and o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value < 1]
for o in SCHEIBE:                                         # Glas kommt unten rauschfrei in die fg-Ebene
    o.hide_render = True
vorn = [o for o in vorn if o not in SCHEIBE]
cam = camera((WX - .22, 3.75, 4.0), (WX + .02, WY, 4.13), 33)
render('strasse', 'c', {'fenster': (WX, WY + .3, FLOOR1), 'fensterbrett': (WX, WY, Z0)}, fg=vorn, exposure=EX)


def glas(fin):
    """Spiegelstreifen und leichter Glasschimmer hinter Rahmen und Blumen, vor der Figur."""
    from PIL import Image, ImageDraw
    f = os.path.join(OUT, 'strasse_c_fg.png' if fin else 'strasse_c_fg_prev.png')
    im = Image.open(f).convert('RGBA')
    k = 3
    a = Image.new('L', (im.width * k, im.height * k), 0)
    d = ImageDraw.Draw(a)

    def px(x, z):
        q = world_to_camera_view(bpy.context.scene, cam, Vector((x, WY + .03, z)))
        return q.x * a.width, (1 - q.y) * a.height
    l, r, b, t, q = W0 + .05, W1 - .05, Z0 + .05, Z1 - .05, 4.67
    d.polygon([px(l, b), px(r, b), px(r, t), px(l, t)], fill=16)
    for x, w, al in ((WX - .44, .2, 52), (WX - .17, .07, 46), (WX + .5, .1, 40)):
        for z0, z1 in ((b, q), (q, t)):
            m = lambda z: (z - b) * .42
            d.polygon([px(x - w / 2 + m(z0), z0), px(x + w / 2 + m(z0), z0), px(x + w / 2 + m(z1), z1), px(x - w / 2 + m(z1), z1)], fill=al)
    g = Image.new('RGBA', im.size, (226, 243, 255, 0))
    g.putalpha(a.resize(im.size, Image.LANCZOS))
    Image.alpha_composite(g, im).save(f)


if '--view' not in sys.argv or sys.argv[sys.argv.index('--view') + 1] == 'c':
    glas('--final' in sys.argv)
