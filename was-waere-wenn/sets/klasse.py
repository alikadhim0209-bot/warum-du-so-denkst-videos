"""Klassenzimmer. Ansichten: a = Blick zur Tafel (Totale), b = Pult mit Mathearbeit von vorn (Pult = fg)."""
from bl import *
import bl
from mathutils import Matrix


# ---------- Helfer dieses Sets ----------
_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=0, seg=3):
    """Wie bl.box, aber jede Kiste minimal anders gross: deckungsgleiche Flaechen wuerden sonst schwarz flimmern."""
    _nb[0] += 1
    k = (_nb[0] * 5 % 11) * .00016
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz, m, bevel, rot, seg)


bl.box = box


def place(f, x=0, y=0, z=0, rot=0, s=1.0):
    """f() baut im Ursprung (Vorderseite -y); danach alles gemeinsam verschieben/drehen."""
    old = set(o.name for o in bpy.data.objects)
    f()
    new = [o for o in bpy.data.objects if o.name not in old]
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in new:
        o.matrix_basis = T @ o.matrix_basis
    return new


def quads(rects, z_or_y, m, flat='floor', bevel=0):
    """Viele Rechtecke (a0,b0,a1,b1) als ein Mesh; flat floor: auf dem Boden, wall: an der Rueckwand."""
    me = bpy.data.meshes.new('q')
    bm = bmesh.new()
    for a0, b0, a1, b1 in rects:
        c = ((a0, b0), (a1, b0), (a1, b1), (a0, b1))
        bm.faces.new([bm.verts.new((p[0], p[1], z_or_y) if flat == 'floor' else (p[0], z_or_y, p[1])) for p in c])
    bm.to_mesh(me)
    bm.free()
    return _lk(bpy.data.objects.new('q', me), m)


def _lk(ob, m):
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M(m))
    return ob


def tiles(x0, x1, y0, y1, s, c1, c2, grout='#8a8f9a', gap=.012, rough=.35):
    A, B = [], []
    for i in range(int((x1 - x0) / s) + 1):
        for j in range(int((y1 - y0) / s) + 1):
            r = (x0 + i * s + gap / 2, y0 + j * s + gap / 2, x0 + (i + 1) * s - gap / 2, y0 + (j + 1) * s - gap / 2)
            (A if (i + j) % 2 else B).append(r)
    quads(A, .003, mat(c1, rough, noise=.08, noise_scale=1.2))
    quads(B, .003, mat(c2, rough, noise=.08, noise_scale=1.2))
    box((x0 + x1) / 2, (y0 + y1) / 2, -.1, x1 - x0 + 1, y1 - y0 + 1, .1015, grout, 0)


def walltiles(x0, x1, z0, z1, s, sz, y, c, grout, n=0):
    box((x0 + x1) / 2, y + .02, z0, x1 - x0, .04, z1 - z0, grout, 0)
    R = []
    j = 0
    z = z0
    while z < z1 - .02:
        x = x0 - (s / 2 if j % 2 and n else 0)
        while x < x1:
            a, b = max(x, x0) + .005, min(x + s, x1) - .005
            if b > a + .01:
                R.append((a, z + .005, b, min(z + sz, z1) - .005))
            x += s
        z += sz
        j += 1
    return quads(R, y - .003, mat(c, .3, noise=.08, noise_scale=2), 'wall')


def dots(x0, x1, z0, z1, step, y, c, r=.02, star=False):
    """Tapetenmuster an der Rueckwand."""
    me = bpy.data.meshes.new('d')
    bm = bmesh.new()
    n = 10 if star else 8
    j = 0
    z = z0
    while z < z1:
        x = x0 + (step / 2 if j % 2 else 0)
        while x < x1:
            bm.faces.new([bm.verts.new((x + math.cos(k / n * 6.283 + 1.57) * r * (.45 if star and k % 2 else 1), y, z + math.sin(k / n * 6.283 + 1.57) * r * (.45 if star and k % 2 else 1))) for k in range(n)])
            x += step
        z += step * .8
        j += 1
    bm.to_mesh(me)
    bm.free()
    return _lk(bpy.data.objects.new('d', me), mat(c))


def curtain(x0, x1, z0, z1, m, folds=6, amp=.04, y=0, gather=0.0):
    """Gewellter Vorhang in der Ebene y."""
    me = bpy.data.meshes.new('cu')
    bm = bmesh.new()
    nx, nz = folds * 10, 14
    g = []
    cx = (x0 + x1) / 2
    for j in range(nz + 1):
        k = j / nz
        w = 1 - gather * math.sin(k * math.pi) ** 2
        g.append([bm.verts.new((cx + (x0 + (x1 - x0) * i / nx - cx) * w, y + math.sin(i / nx * folds * 6.283) * amp * (1 - .35 * k), z0 + (z1 - z0) * k)) for i in range(nx + 1)])
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me)
    bm.free()
    return _lk(bpy.data.objects.new('cu', me), m)


def outlook(w, h, night=False, frame='#ffffff', cross=2, e=.75):
    """Fenster (Mitte x=0, Unterkante z=0) mit Aussicht: Himmel, Wolken, Huegel, Baeume."""
    for dx in (-w / 2, w / 2):
        box(dx, -.03, -.03, .09, .12, h + .06, frame, .015)
    for zz in (-.06, h - .03):
        box(0, -.034, zz, w + .1, .135, .09, frame, .015)
    box(0, -.11, -.12, w + .24, .26, .07, frame, .015)
    sky, hill, hill2, cl = ('#1d2b6b', '#142050', '#0f1a45', '#ffe9a8') if night else ('#8fd2ff', '#8fcf6a', '#62b04e', '#ffffff')
    box(0, -.03, 0, w, .01, h, mat(sky, emit=e, color2='#2a3d8c' if night else '#c4ebff', noise_scale=1.2), 0)

    def hl(a, b, f, p, m, yy):
        n = 16
        pts = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 - w * i / n, max(.02, h * (a + b * math.sin(i / n * f + p)))) for i in range(n + 1)]
        prism(pts, .004, mat(m, emit=e * .7), (0, yy, 0))
    hl(.3, .06, 5, w * 3, hill, -.038)
    if night:
        ball(w * .24, -.04, h * .74, min(w, h) * .11, mat('#fff3c4', emit=1.3), scale=(1, .04, 1), sub=3)
        for i in range(9):
            ball(random.uniform(-.44, .44) * w, -.037, random.uniform(.45, .95) * h, .009, mat('#ffffff', emit=1.5), scale=(1, .2, 1), sub=1)
    else:
        for i in range(4):
            ball(-w * .2 + i * w * .1, -.038, h * (.72 + .03 * (i % 2)), w * .08, mat(cl, emit=e), scale=(1, .03, 1), sub=3)
        for i in range(3):
            ball(-w * .34 + i * w * .33, -.044, h * (.3 - .03 * (i % 2)), w * .13, mat('#4f9e3e', emit=e * .55), scale=(1, .03, 1.1), lumpy=.15, sub=3)
    hl(.16, .04, 4, w * 5, hill2, -.05)
    if cross:
        box(0, -.055, 0, .05, .05, h, frame, .01)
        box(0, -.055, h * (.62 if cross == 2 else .5), w, .05, .05, frame, .01)


def ceiling(w, d, h, c='#fff3dc', trim='#ffffff'):
    """Nur fuer die Kamera sichtbar, damit das Licht hereinkommt; Stuckleiste an der Rueckwand."""
    o = box(0, 0, h, w + .4, d + .4, .1, mat(c), 0)
    for a in ('visible_diffuse', 'visible_shadow', 'visible_glossy', 'visible_transmission'):
        setattr(o, a, False)
    box(0, d / 2 - .05, h - .12, w, .1, .12, trim, .03)
    for s in (-1, 1):
        box(s * (w / 2 - .05), 0, h - .1215, .1, d, .12, trim, .03)


def sunpatch(rects, x, power, ang, c='#ffe2a6', slant=0, lim=99):
    """Sonnenflecken: Sonne scheint von links (x<0) oder rechts durch Fensterloecher (y0,z0,y1,z1) in Ebene x.
    lim: Dinge jenseits davon (Fensterwand) halten dieses Licht nicht auf."""
    s = 1 if x > 0 else -1
    o_all = []
    R = sorted(rects)
    m = mat('#000000')
    ys = [-30]
    for y0, z0, y1, z1 in R:
        o_all += [box(x, (ys[-1] + y0) / 2, -6, .02, y0 - ys[-1], 40, m, 0), box(x, (y0 + y1) / 2, -6, .02, y1 - y0, 6 + z0, m, 0), box(x, (y0 + y1) / 2, z1, .02, y1 - y0, 30, m, 0),
                  box(x, (y0 + y1) / 2, z0, .02, .06, z1 - z0, m, 0), box(x, (y0 + y1) / 2, z0 + (z1 - z0) * .6, .02, y1 - y0, .06, m, 0)]
        ys.append(y1)
    o_all.append(box(x, (ys[-1] + 30) / 2, -6, .02, 30 - ys[-1], 40, m, 0))
    l = bpy.data.lights.new('sp', 'SUN')
    l.energy, l.color, l.angle = power, rgb(c)[:3], math.radians(1.2)
    o = bpy.data.objects.new('sp', l)
    d = Vector((-s * math.cos(math.radians(ang)), slant, -math.sin(math.radians(ang))))
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    # Blende wirft nur fuer diese Sonne Schatten, Seitenwand nur fuer die anderen Lichter
    for q in o_all:
        for a in ('visible_camera', 'visible_diffuse', 'visible_glossy'):
            setattr(q, a, False)
    col = bpy.data.collections.new('blk')
    for q in bpy.context.scene.objects:
        if q.type != 'LIGHT' and (q in o_all or s * q.location.x < lim):
            col.objects.link(q)
    o.light_linking.blocker_collection = col
    col2 = bpy.data.collections.new('blk2')
    gone = set(q.name for q in o_all)
    for q in bpy.context.scene.objects:
        if q.type != 'LIGHT' and q.name not in gone:
            col2.objects.link(q)
    for q in bpy.context.scene.objects:
        if q.type == 'LIGHT' and q != o:
            q.light_linking.blocker_collection = col2


def books(x, y, z, n, dx=.05, cols=('#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#f4efe2', '#8a5fd0', '#f08aa8'), h=(.2, .28), d=.17):
    for i in range(n):
        w = random.uniform(.6, 1) * dx
        o = box(x + dx / 2, y, z, w * .95, d, random.uniform(*h), random.choice(cols), .006)
        if i == n - 1 and n > 4:
            o.rotation_euler = (0, math.radians(-9), 0)
            o.location.x += .025
        x += w


def poster(x, y, z, w, h, bg, rot=0, pins=True):
    box(x, y - .008, z, w, .012, h, mat(bg, .8), .003)
    if pins:
        for s in (-1, 1):
            ball(x + s * (w / 2 - .035), y - .018, z + h - .035, .014, mat('#ff5a4a', .4), sub=2)


def disc(x, y, z, r, m, t=.008, sx=1, sz=1):
    o = cyl(x, y, z - t / 2, r, t, m, rot=(90, 0, 0), seg=36)
    o.scale = (sx, sz, 1)
    return o


def clock(x, y, z, r=.2, c='#e8553c'):
    disc(x, y - .02, z, r, M(c), .05)
    disc(x, y - .05, z, r * .85, mat('#fff8e6'), .02)
    for i in range(12):
        a = i / 12 * 6.283
        ball(x + math.sin(a) * r * .7, y - .062, z + math.cos(a) * r * .7, r * .05, '#2b2f55', scale=(1, .3, 1), sub=1)
    for a, L, t in ((1.0, .42, .02), (-1.05, .62, .014)):
        o = box(x + math.sin(a) * L * r / 2, y - .066, 0, t, .008, L * r, '#2b2f55', .002)
        o.location.z = z + math.cos(a) * L * r / 2
        o.rotation_euler = (0, a, 0)


WOOD, STEEL = '#c98746', '#4a6fa5'
EXP = .12


def chair(c='#3f8fd0'):
    """Schulstuhl, Lehne bei +y (Kind schaut nach -y)."""
    for sx in (-1, 1):
        tube([(sx * .17, -.16, 0), (sx * .17, -.16, .43), (sx * .17, .16, .43), (sx * .17, .2, .8)], .014, mat(STEEL, .4, .3))
        tube([(sx * .17, .19, 0), (sx * .17, .12, .43)], .014, mat(STEEL, .4, .3))
    box(0, -.01, .43, .4, .38, .035, mat(c, .6), .016)
    box(0, .19, .62, .4, .035, .2, mat(c, .6), .016)


def desk(w=1.15, stuff=True, top=WOOD):
    box(0, 0, .66, w, .56, .045, mat(top, .5, wood=True), .018)
    box(0, .03, .55, w - .14, .42, .09, mat('#9a6232', wood=True), .01)
    for sx in (-1, 1):
        tube([(sx * (w / 2 - .08), -.2, 0), (sx * (w / 2 - .08), -.2, .64)], .018, mat(STEEL, .4, .3))
        tube([(sx * (w / 2 - .08), .2, 0), (sx * (w / 2 - .08), .2, .64)], .018, mat(STEEL, .4, .3))
        tube([(sx * (w / 2 - .08), -.2, .1), (sx * (w / 2 - .08), .2, .1)], .014, mat(STEEL, .4, .3))


def schoolbag(c, c2):
    box(0, 0, 0, .32, .18, .36, mat(c, .8), .05)
    box(0, -.09, .03, .26, .06, .16, mat(c2, .8), .03)
    box(0, -.03, .2, .33, .17, .17, mat(c2, .8), .05)
    for s in (-1, 1):
        box(s * .08, -.12, .17, .03, .02, .06, mat('#ffd23e', .4), .008)
    tube([(-.05, 0, .37), (-.04, 0, .42), (.04, 0, .42), (.05, 0, .37)], .012, c)


def pencils(x, y, z, c='#ff7a4a'):
    cyl(x, y, z, .035, .09, mat(c), bevel=.005)
    for i, k in enumerate(('#ffd23e', '#3f7fd1', '#4da85c', '#e8553c')):
        a = i * 1.6
        cyl(x + math.cos(a) * .015, y + math.sin(a) * .015, z + .03, .006, .13, mat(k), rot=(math.sin(a) * 10, math.cos(a) * 10, 0), seg=8)


def book(x, y, z, w, d, h, c, rot=0):
    box(x, y, z, w, d, h, mat(c), .006, rot)
    box(x, y - .004, z + .006, w - .012, d, h - .012, '#fff6e0', 0, rot)


def globe(x, y, z, r=.17):
    cyl(x, y, z, r * .6, .03, mat('#8a4b2d', wood=True), r2=r * .5)
    cyl(x, y, z + .02, .014, .08, mat('#e0a83a', .3, .7))
    c = z + .09 + r
    ball(x, y, c, r, mat('#3a97dd', .35))
    for a, b, q, sx, sz in ((-.45, .45, .42, 1, .8), (-.25, -.35, .34, .7, 1.2), (.45, .35, .45, 1.1, .9), (.55, -.15, .3, .9, 1.1), (.1, .85, .3, 1.4, .5)):
        n = Vector((a, -math.sqrt(max(0, 1 - a * a - b * b)), b)) * r * .9
        ball(x + n.x, y + n.y, c + n.z, r * q, mat('#6cbf4a', .5), lumpy=.35, scale=(sx, .5, sz), sub=3)
    pts = [(x + math.sin(t) * r * 1.13, y, c + math.cos(t) * r * 1.13) for t in [i / 16 * 3.6 - .25 for i in range(17)]]
    tube(pts, .009, mat('#e0a83a', .3, .7))


def drawing(x, y, z, k):
    """Kinderbild am Brett."""
    bg = ['#fff3cf', '#d8f0ff', '#ffe0e6', '#e4f6d4'][k % 4]
    poster(x, y, z, .34, .26, bg)
    yy = y - .018
    if k % 4 == 0:
        disc(x + .1, yy, z + .19, .03, mat('#ffb52e')); box(x - .05, yy, z + .04, .1, .006, .08, '#e8553c', 0)
        prism([(-.07, 0), (.07, 0), (0, .06)], .006, mat('#8a4b2d'), (x - .05, yy, z + .12))
        box(x, yy, z + .025, .3, .006, .02, '#5db04a', 0)
    elif k % 4 == 1:
        for i, c in enumerate(('#e8553c', '#ffb52e', '#5db04a', '#3f7fd1')):
            tube([(x + math.cos(t) * (.12 - i * .02), yy, z + .05 + math.sin(t) * (.15 - i * .022)) for t in [q / 12 * 3.14 for q in range(13)]], .009, c)
    elif k % 4 == 2:
        for i in range(3):
            tube([(x - .09 + i * .09, yy, z + .03), (x - .09 + i * .09, yy, z + .13)], .006, '#4d9a3a')
            for a in range(6):
                disc(x - .09 + i * .09 + math.cos(a * 1.05) * .024, yy, z + .16 + math.sin(a * 1.05) * .024, .016, mat(('#ff6f91', '#8a5fd0', '#ffb52e')[i]))
            disc(x - .09 + i * .09, yy - .005, z + .16, .014, mat('#fff3a0'))
    else:
        prism([(-.12, .05), (.12, .05), (.08, .01), (-.08, .01)], .006, mat('#8a4b2d'), (x, yy, z + .03))
        prism([(0, 0), (.09, 0), (0, .12)], .006, mat('#e8553c'), (x + .005, yy, z + .09))
        box(x, yy, z + .025, .3, .006, .025, '#3f9fe0', 0)


def shell(front):
    """Klassenraum 7.6 x 7 m. front=True: Tafelwand, sonst Rueckwand mit Garderobe."""
    room(7.6, 7, 3.3, wall='#f3c877', floor='#c48a50', wall2='#5fae9a')
    ceiling(7.6, 7, 3.3, '#fbe6bd')


W = 7.6
# ================= Ansicht a: Blick zur Tafel =================
reset(5)
shell(True)
B = 3.5     # Rueckwand
# Tafel (Mitte x=-.35)
tx = -.45
box(tx, B - .05, 1.0, 3.3, .09, 1.4, mat('#b8763a', wood=True), .03)
box(tx, B - .1, 1.07, 3.16, .03, 1.26, mat('#2c7a58', .9, noise=.16, noise_scale=1.6), .005)
for s in (-1, 1):
    box(tx + s * 2.05, B - .16, 1.0, .8, .06, 1.4, mat('#b8763a', wood=True), .025, s * -14)
    box(tx + s * 2.04, B - .195, 1.07, .68, .03, 1.26, mat('#2c7a58', .9, noise=.16, noise_scale=1.6), .005, s * -14)
box(tx, B - .16, .97, 3.2, .14, .04, mat('#9a6232', wood=True), .01)
ch = mat('#f4fff4', .95)
yy = B - .12
F = 'Baloo2-ExtraBold.ttf'
text('7 x 8 = 56', tx - .8, yy, 2.03, .31, ch, extrude=.001, font=F)
text('12 + 9 = 21', tx - .8, yy, 1.68, .31, ch, extrude=.001, font=F)
text('36 : 4 = ?', tx - .8, yy, 1.33, .31, mat('#ffe27a', .95), extrude=.001, font=F)
# Geometrie auf der Tafel: Haus vom Nikolaus, Kreis, Dreieck
hx, hz = tx + .5, 1.32
sq = [(0, 0), (.42, 0), (.42, .42), (0, .42)]
tube([(hx + a, yy, hz + b) for a, b in ((0, 0), (0, .42), (.42, .42), (.42, 0), (0, 0), (.42, .42), (.21, .7), (0, .42), (.42, 0))], .008, ch)
tube([(tx + 1.27 + math.cos(t) * .17, yy, 1.98 + math.sin(t) * .17) for t in [i / 24 * 6.283 for i in range(24)]], .008, mat('#ff9ab0', .9), True)
tube([(tx + 1.05, yy, 1.3), (tx + 1.48, yy, 1.3), (tx + 1.05, yy, 1.62)], .008, mat('#9fdcff', .9), True)
text('Mathe', tx + 2.02, B - .235, 2.02, .19, mat('#ffe27a', .95), (90, 0, -14), .001, F)
text('S. 12', tx + 2.02, B - .235, 1.76, .17, ch, (90, 0, -14), .001, F)
text('Nr. 3', tx + 2.02, B - .235, 1.52, .17, ch, (90, 0, -14), .001, F)
text('Mo', tx - 2.02, B - .235, 2.06, .19, mat('#9fdcff', .95), (90, 0, 14), .001, F)
for i, L in enumerate((.42, .3, .38, .22)):
    o = box(tx - 2.04, B - .23, 1.82 - i * .15, L, .004, .02, ch, 0, 14)
# Kreide, Schwamm
for i, c in enumerate(('#ffffff', '#ffe27a', '#ff9ab0', '#9fdcff')):
    cyl(tx - .6 + i * .13, B - .19, 1.005, .013, .09, c, rot=(0, 90, 10 * i), seg=10).location.z = 1.02
box(tx + .7, B - .18, 1.01, .2, .09, .07, mat('#ffcf3a', 1, noise=.3, noise_scale=30), .02)
# Alphabet-Leiste und Uhr ueber der Tafel
for i, L in enumerate('ABCDEFGHIJKLM'):
    x = tx - 1.92 + i * .32
    box(x, B - .015, 2.64, .27, .02, .3, mat(['#ff8a5c', '#ffd23e', '#6cc4e8', '#8fce6a', '#f08aa8'][i % 5]), .01)
    text(L, x, B - .03, 2.785, .21, '#ffffff', extrude=.004)
clock(2.62, B, 2.72, .24)
# rechts: Landkarte + Tuer? -> Poster und Regal
poster(2.62, B, 1.42, 1.0, .85, '#8fd3f4')
for (a, b, r, sx, sz, c) in ((-.28, .5, .15, 1.1, 1, '#8fce6a'), (-.2, .24, .1, .8, 1.5, '#5db04a'), (.06, .36, .12, .9, 1.4, '#ffcf5a'), (.05, .62, .09, 1, .7, '#f08a5c'), (.27, .55, .16, 1.2, .8, '#f2a65a'), (.35, .22, .07, 1.3, .8, '#c98de0')):
    o = ball(2.62 + a, B - .018, 1.42 + b, r, mat(c), lumpy=.45, scale=(sx, .05, sz), sub=3)
box(2.62, B - .03, 2.25, 1.08, .04, .05, mat('#8a4b2d', wood=True), .015)
box(2.62, B - .03, 1.38, 1.08, .04, .05, mat('#8a4b2d', wood=True), .015)
# niedriges Regal unter der Karte
box(2.75, B - .22, 0, 1.6, .4, .06, mat('#b8763a', wood=True), .01)
for z in (0, .44, .88):
    box(2.75, B - .22, z, 1.6, .4, .045, mat('#c98746', wood=True), .01)
for x in (1.95, 2.75, 3.55):
    box(x, B - .22, 0, .05, .4, .92, mat('#b8763a', wood=True), .01)
box(2.75, B - .04, 0, 1.6, .03, .9, mat('#8f5a2c', wood=True), 0)
books(2.0, B - .25, .485, 11); books(2.82, B - .25, .485, 6); books(2.82, B - .25, .045, 12)
box(2.35, B - .25, .045, .58, .3, .28, mat('#ff8a5c'), .03); box(2.35, B - .41, .2, .16, .02, .05, '#ffffff', .01)
box(3.33, B - .25, .485, .28, .26, .24, mat('#6cc4e8'), .03)
globe(3.2, B - .24, .925, .17)
books(2.02, B - .24, .925, 5); cyl(2.45, B - .24, .925, .1, .02, mat('#8a4b2d')); cyl(2.45, B - .24, .945, .02, .1, mat('#e0a83a', .3, .7)); ball(2.45, B - .24, 1.09, .055, mat('#ffcf3a', .25, .6), scale=(1, 1, 1.2)); box(2.45, B - .3, .95, .1, .01, .05, '#e0a83a', 0)
pencils(2.72, B - .27, .925)
# Fenster links (Seitenwand), Vorhaenge, Heizung
for y in (.1, 2.0):
    place(lambda: (outlook(1.35, 1.4), tube([(-.95, -.12, 1.56), (.95, -.12, 1.56)], .02, mat('#8a5a33')),
                   curtain(-.98, -.62, -.2, 1.56, mat('#ff8f4a', .95), 4, .035, -.12), curtain(.62, .98, -.2, 1.56, mat('#ff8f4a', .95), 4, .035, -.12)), -W / 2 + .02, y, 1.3, 90)
    for i in range(9):
        cyl(-W / 2 + .1, y - .5 + i * .125, .18, .045, .62, mat('#fff3dc', .4), bevel=.02, seg=14)
    box(-W / 2 + .12, y, .16, .1, 1.1, .04, '#fff3dc', .01)
plant(-3.45, 3.1, 1.1, '#e8553c')
# rechte Wand: Pinnwand mit Kinderbildern
place(lambda: (box(0, -.02, 0, 2.3, .04, 1.15, mat('#c98746', wood=True), .02), box(0, -.045, .06, 2.18, .01, 1.03, mat('#e0b070', 1, noise=.2, noise_scale=30), 0),
               [drawing(-.78 + i % 5 * .4, -.05, .14 + i // 5 * .5, i * 3 + i // 5 * 2) for i in range(10)]), W / 2, 1.7, 1.4, -90)
# Lehrerpult rechts vor dem Regal
def pult():
    box(0, 0, .72, 1.45, .7, .05, mat('#b8703a', wood=True), .02)
    box(0, -.3, .1, 1.32, .04, .62, mat('#d08a4a', wood=True), .01)
    for s in (-1, 1):
        box(s * .64, 0, 0, .06, .6, .72, mat('#a5642f', wood=True), .01)
    for x, r in ((-.42, 0),):
        book(x, 0, .77, .26, .34, .05, '#3f7fd1'); book(x + .02, 0, .82, .24, .32, .04, '#e8553c'); book(x - .01, .01, .86, .22, .3, .05, '#ffbf3a')
        ball(x, 0, .955, .05, mat('#e23b30', .3)); cyl(x, 0, .995, .005, .03, '#5a3a22', seg=6)
    pencils(.05, .05, .77, '#8a5fd0')
    box(.38, -.05, .77, .3, .22, .012, '#fff6e0', .002, 12)
    cyl(.62, .12, .77, .045, .1, mat('#ff6f91'), bevel=.01)
place(pult, 1.95, 2.35, 0, -6)
# Papierkorb
cyl(.95, 3.1, 0, .13, .34, mat('#3f7fd1'), r2=.17); ball(.95, 3.1, .34, .09, '#fff6e0', lumpy=.6, sub=3)
# Schuelertische (Blick zur Tafel: Stuhl vorn)
def pupil(i, open_book=True):
    desk()
    place(lambda: chair(['#e8553c', '#3f8fd0', '#ffb52e', '#5db04a'][i % 4]), .0, -.48, 0, 180 + (i * 17 % 13 - 6))
    book(-.3, .06, .705, .2, .27, .03, ['#3f7fd1', '#5db04a', '#e8553c', '#8a5fd0'][i % 4], 8)
    box(.1, -.03, .705, .22, .3, .01, '#fff6e0', .002, -6)
    pencils(.42, .12, .705, ['#ffd23e', '#ff6f91', '#6cc4e8', '#ff7a4a'][i % 4])
for i, (x, y) in enumerate(((-2.75, 1.35), (2.85, .75), (-2.55, -1.0), (2.6, -1.15))):
    place(lambda: pupil(i), x, y, 0, (4, -5, 2, -3)[i])
place(lambda: schoolbag('#8a5fd0', '#ffb52e'), -1.98, -.95, 0, 25)
place(lambda: schoolbag('#e23b30', '#3f7fd1'), 2.05, .6, 0, -20)
light_room(sun=(50, 0, -32), power=2.0, ambient=.5, fill=55, h=3.0, y=0)
sunpatch([(-.6, 1.35, .75, 2.65), (1.35, 1.35, 2.65, 2.65)], -W / 2, 4.2, 33, slant=-.12, lim=W / 2 - .3)
camera((0, -5.0, 1.42), (0, 1, 1.3), 30)
render('klasse', 'a', {'mitte': (0, .1, 0), 'links': (-1.45, .2, 0), 'rechts': (1.45, .1, 0), 'tafel': (-.5, 2.5, 0), 'tafelrechts': (.7, 2.4, 0), 'vorne': (0, -1.0, 0),
                       'vornelinks': (-1.1, -.9, 0), 'vornerechts': (1.1, -.9, 0)}, exposure=EXP)

# ================= Ansicht b: Pult von vorn, Blick zur Rueckwand =================
reset(8)
shell(False)
# Garderobe mit Jacken und Taschen
box(-2.1, B - .03, 1.55, 2.9, .06, .16, mat('#b8763a', wood=True), .02)
for i, c in enumerate(('#e8553c', '#3f7fd1', '#ffb52e', '#8a5fd0', '#5db04a')):
    x = -3.2 + i * .56
    tube([(x, B - .06, 1.62), (x, B - .14, 1.6), (x, B - .15, 1.65)], .012, mat('#e0a83a', .3, .7))
    if i in (0, 2, 3):
        jm = mat(c, .95, noise=.1)
        ball(x, B - .14, 1.22, .3, jm, scale=(.62, .34, 1.15), lumpy=.1)
        for s in (-1, 1):
            o = ball(x + s * .19, B - .15, 1.18, .22, jm, scale=(.3, .34, 1.25)); o.rotation_euler = (0, s * -.12, 0)
        ball(x, B - .19, 1.5, .09, jm, scale=(1.2, .6, .6))
        box(x, B - .25, 1.0, .012, .01, .42, '#fff3dc', 0)
    else:
        place(lambda: schoolbag(c, '#ffd23e' if i == 1 else '#ff8a5c'), x, B - .14, 1.18)
# Regal unten links, Bank
box(-2.1, B - .25, .34, 2.9, .38, .05, mat('#c98746', wood=True), .015)
for x in (-3.45, -2.1, -.75):
    box(x, B - .25, 0, .06, .34, .34, mat('#a5642f', wood=True), .01)
for i, c in enumerate(('#e23b30', '#3f7fd1', '#ffb52e', '#5db04a', '#ff6f91')):
    for s in (0, .1):
        ball(-3.2 + i * .54 + s, B - .28, .045, .07, mat(c), scale=(.62, 1.4, .65), sub=3)
# Pinnwand und Poster
box(1.0, B - .03, 1.42, 2.3, .05, 1.2, mat('#b8763a', wood=True), .02)
box(1.0, B - .06, 1.48, 2.18, .01, 1.08, mat('#dfa863', 1, noise=.2, noise_scale=30), 0)
for i in range(10):
    drawing(.2 + i % 5 * .4, B - .066, 1.56 + i // 5 * .52, i * 3 + i // 5 * 2)
# 1x1-Poster rechts
poster(2.95, B, 1.4, .95, 1.2, '#6fc3e6')
text('1 x 1', 2.95, B - .02, 2.44, .19, '#ffffff', extrude=.004)
for i in range(5):
    for j in range(5):
        box(2.63 + i * .16, B - .018, 1.5 + j * .16, .135, .012, .135, ['#fff3cf', '#ffd9a0', '#ffe0e6'][(i + j) % 3], .004)
        text(str((i + 1) * (5 - j)), 2.63 + i * .16, B - .026, 1.567 + j * .16, .085, '#2b4a7a', extrude=.001, font=F)
# Wimpelkette
P = [(-3.8 + i * .38, B - .12, 3.02 - .16 * math.sin((i % 7) / 7 * 3.14)) for i in range(21)]
tube(P, .008, '#8a5a33')
for i, p in enumerate(P[:-1]):
    prism([(-.11, 0), (.11, 0), (0, -.24)], .008, mat(['#ff6f5a', '#ffd23e', '#59b8e6', '#7cc65c', '#f08aa8'][i % 5]), (p[0] + .19, p[1], p[2] - .01))
clock(-2.1, B, 2.32, .25, '#3f7fd1')
# Regal rechts unter der Pinnwand
for z in (0, .44, .88):
    box(1.75, B - .22, z, 3.4, .4, .045, mat('#c98746', wood=True), .01)
for x in (.07, 1.2, 2.3, 3.43):
    box(x, B - .22, 0, .05, .4, .92, mat('#b8763a', wood=True), .01)
box(1.75, B - .04, 0, 3.4, .03, .9, mat('#8f5a2c', wood=True), 0)
books(.14, B - .25, .485, 14); books(1.26, B - .25, .485, 9); books(2.36, B - .25, .485, 15); books(.14, B - .25, .045, 8); books(2.75, B - .25, .045, 9)
for x, c in ((.8, '#ff8a5c'), (1.5, '#6cc4e8'), (2.0, '#ffd23e')):
    box(x, B - .25, .045, .42, .3, .3, mat(c), .03); box(x, B - .41, .22, .14, .02, .05, '#ffffff', .01)
globe(3.1, B - .24, .925, .18)
for x, c in ((.35, '#e8553c'), (.8, '#3f7fd1'), (1.25, '#ffb52e')):
    plant(x, B - .24, .42, c)
    for o in list(bpy.context.scene.objects)[-10:]:
        o.location.z += .925
# Fenster links
for y in (.4, 2.3):
    place(lambda: (outlook(1.35, 1.4), tube([(-.95, -.12, 1.56), (.95, -.12, 1.56)], .02, mat('#8a5a33')),
                   curtain(-.98, -.62, -.2, 1.56, mat('#ff8f4a', .95), 4, .035, -.12), curtain(.62, .98, -.2, 1.56, mat('#ff8f4a', .95), 4, .035, -.12)), -W / 2 + .02, y, 1.3, 90)
# hintere Tische
for i, (x, y) in enumerate(((-1.55, 1.55), (1.55, 1.55))):
    place(lambda: (desk(), chair(['#ffb52e', '#5db04a'][i]), book(-.35, -.02, .705, .2, .27, .03, ['#e8553c', '#3f7fd1'][i], 10), box(.05, .02, .705, .22, .3, .01, '#fff6e0', .002, 6), pencils(.42, .1, .705, ['#6cc4e8', '#ff6f91'][i])), x, y, 0, (-3, 4)[i])
# Hauptpult mit Mathearbeit (Vordergrund)
place(lambda: chair('#e8553c'), 0, .62, 0)
def main():
    desk(1.7, top='#d2904c')
    # Arbeitsblatt, liegt zum Kind hin
    place(lambda: exam(), .02, -.02, .707, 180 + 5)
    pencils(.62, .1, .705, '#3f7fd1')
    o = cyl(.33, -.08, .70, .0075, .19, mat('#ffcf3a'), rot=(0, 90, 38), seg=8); o.location.z = .714
    o = cyl(.33 + .084, -.08 + .066, .70, .0076, .02, mat('#ff7a8a'), rot=(0, 90, 38), seg=8); o.location.z = .714
    box(.42, .12, .705, .07, .04, .03, mat('#ff9ab0'), .01, 20)
    book(-.56, .04, .705, .27, .35, .045, '#e8553c', 7); book(-.55, .05, .75, .24, .31, .035, '#3f7fd1', -5)
    ball(-.55, .04, .835, .055, mat('#7cc65c', .3)); cyl(-.55, .04, .88, .005, .03, '#5a3a22', seg=6)
def exam():
    box(0, 0, 0, .36, .48, .004, '#fffaf0', .001)
    k = mat('#2b4a9a')
    r = (0, 0, 0)
    text('Mathearbeit', 0, .195, .0045, .05, k, r, .0004, F)
    for i, t in enumerate(('1)  7 x 8 = 56', '2)  81 : 9 = 9', '3)')):
        text(t, -.15, .12 - i * .06, .0045, .036, k, r, .0004, F, 'LEFT')
    for i in range(5):
        box(.01, -.05 - i * .035, .004, .3, .002, .0006, '#a9c4ea', 0)
    box(.13, .195, .004, .05, .05, .0006, '#ffd2d2', 0)
old = set(o.name for o in bpy.data.objects)
main()
fg = [o for o in bpy.data.objects if o.name not in old]
light_room(sun=(50, 0, -32), power=2.0, ambient=.5, fill=55, h=3.0, y=0)
sunpatch([(-.3, 1.35, 1.05, 2.65), (1.65, 1.35, 2.95, 2.65)], -W / 2, 4.0, 33, slant=-.12, lim=W / 2 - .3)
camera((0, -2.75, 1.42), (0, 1, 1.12), 30)
render('klasse', 'b', {'pult': (0, .5, 0), 'links': (-1.15, .55, 0), 'rechts': (1.15, .55, 0), 'hinten1': (-1.55, 1.95, 0), 'hinten2': (1.55, 1.95, 0), 'gang': (0, 1.7, 0), 'blatt': (.02, -.02, .71)}, fg=fg, exposure=EXP)
