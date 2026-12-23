"""Kinderzimmer. Ansichten: a = Tag, b = Abend (Tuer offen, Flurlicht), c = Bad mit Standspiegel (Nacht), d = Fliesenboden nah."""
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


W, D, H = 6.0, 4.8, 2.95
B = D / 2
F = 'Baloo2-ExtraBold.ttf'
DX0, DX1, DH = .0, .92, 2.08       # Tueroeffnung


def lift(f, dz):
    old = set(o.name for o in bpy.data.objects)
    f()
    for o in bpy.data.objects:
        if o.name not in old:
            o.location.z += dz


def rocket(x, y, z, s=1.0, c='#f4efe2', c2='#e8553c', flat=1):
    ball(x, y, z + .2 * s, .1 * s, mat(c, .5), scale=(.8, .8 * flat, 2), sub=3)
    ball(x, y, z + .345 * s, .055 * s, mat(c2, .5), scale=(.95, .95 * flat, 1.25), sub=3)
    ball(x, y - .078 * s * flat, z + .23 * s, .03 * s, mat('#59b8e6', .3), scale=(1, .4, 1), sub=3)
    for d in (-1, 1):
        prism([(0, .12), (d * .1, .0), (d * .1, -.03), (0, .04)][::d], .02 * flat, mat(c2, .5), (x + d * .055 * s, y, z)).scale = (s, 1, s)
    cyl(x, y, z - .01, .035 * s, .04 * s, '#5a5f7a', r2=.05 * s).scale = (1, flat, 1)


def football(x, y, r=.12):
    ball(x, y, r, r, mat('#f7f4ec', .5))
    d = mat('#2b2f55', .5)
    g = (1 + 5 ** .5) / 2
    for a in (-1, 1):
        for b in (-g, g):
            for v in ((0, a, b), (a, b, 0), (b, 0, a)):
                n = Vector(v).normalized()
                n.rotate(Matrix.Rotation(.4, 3, 'X') @ Matrix.Rotation(.3, 3, 'Y'))
                o = cyl(0, 0, -.004, r * .36, .008, d, seg=5, smooth=False)
                o.location = Vector((x, y, r)) + n * r * .965
                o.rotation_euler = n.to_track_quat('Z', 'Y').to_euler()


def bett():
    """Laenge entlang x (-1..1), Kopfende links, Tiefe y -.48...48"""
    wd = mat('#d99a52', wood=True)
    box(-1.0, 0, 0, .07, 1.0, .95, wd, .03)
    box(1.0, 0, 0, .07, 1.0, .62, wd, .03)
    box(0, -.46, .14, 1.95, .05, .26, wd, .015)
    box(0, .46, .14, 1.95, .05, .26, wd, .015)
    for x in (-.48, .48):
        box(x, -.49, .17, .9, .03, .19, mat('#e8b06a', wood=True), .012)
        ball(x, -.515, .265, .022, mat('#3f7fd1', .4), sub=3)
    box(0, 0, .3, 1.9, .9, .22, mat('#fbf1dc', .95), .07)
    box(.2, -.02, .4, 1.5, .99, .2, mat('#ff9a3c', .98, noise=.08), .085)
    box(-.5, -.02, .415, .22, 1.0, .205, mat('#fff0c9', .98), .08)
    # Sterne auf der Decke
    for i in range(6):
        for j in range(4):
            x, y = -.28 + i * .22 + (j % 2) * .1, -.38 + j * .24
            if x < .9:
                n = 10
                prism([(math.cos(k / n * 6.283 + i) * .042 * (.45 if k % 2 else 1), math.sin(k / n * 6.283 + i) * .042 * (.45 if k % 2 else 1)) for k in range(n)], .004, mat('#fff0c9'), (x, y, .602), (90, 0, 0))
    for i in range(6):
        x = -.24 + i * .22
        n = 10
        prism([(math.cos(k / n * 6.283 + i) * .04 * (.45 if k % 2 else 1), math.sin(k / n * 6.283 + i) * .04 * (.45 if k % 2 else 1)) for k in range(n)], .004, mat('#fff0c9'), (x, -.518, .5))
    o = box(-.76, .0, .5, .36, .66, .16, mat('#8fd0f5', .95), .075)
    o.rotation_euler = (0, math.radians(-14), 0)


def schreibtisch(night):
    wd = mat('#e0a358', .5, wood=True)
    box(0, 0, .7, 1.5, .62, .05, wd, .02)
    box(.5, 0, 0, .44, .56, .7, mat('#c98746', wood=True), .015)
    for i in range(3):
        box(.5, -.285, .05 + i * .215, .38, .03, .19, mat(['#59b8e6', '#ffd23e', '#ff7a5a'][i]), .015)
        ball(.5, -.31, .145 + i * .215, .02, '#ffffff', sub=2)
    box(-.7, 0, 0, .05, .56, .7, mat('#c98746', wood=True), .012)
    # Heft, Stifte, Lampe, Buecher, kleiner Globus
    box(-.18, -.1, .75, .2, .28, .012, '#3f7fd1', .003, 8); box(.03, -.07, .75, .2, .28, .012, '#fff6e0', .003, 8)
    cyl(.32, .12, .75, .042, .1, mat('#8a5fd0'), bevel=.006)
    for i, c in enumerate(('#ffd23e', '#e8553c', '#5db04a')):
        cyl(.31 + i * .014, .12, .78, .006, .14, mat(c), rot=(0, i * 9 - 9, 0), seg=8)
    books(.44, .16, .75, 5)
    r = mat('#ff5f4a', .4)
    cyl(-.55, .1, .75, .085, .025, r, bevel=.008)
    tube([(-.55, .1, .77), (-.62, .12, 1.0), (-.44, .05, 1.17)], .012, r)
    cyl(-.40, .03, 1.09, .1, .12, r, r2=.035, rot=(12, 28, 0))
    ball(-.42, .02, 1.09, .04, mat('#fff1b8', emit=.6), sub=3)
    # Stuhl
    def st():
        for a in range(5):
            t = a * 1.2566
            tube([(0, 0, .1), (math.cos(t) * .22, math.sin(t) * .22, .06)], .016, mat('#4a5070', .4)); ball(math.cos(t) * .22, math.sin(t) * .22, .035, .034, '#2b2f55', sub=2)
        cyl(0, 0, .08, .025, .36, mat('#4a5070', .4))
        box(0, 0, .43, .42, .4, .07, mat('#5db04a', .9), .035)
        box(0, -.2, .58, .38, .06, .36, mat('#5db04a', .9), .03)
        box(0, -.19, .4, .05, .03, .3, mat('#4a5070', .4), .008)
    place(st, -.18, -.52, 0, -24)


def regal():
    """Offenes Regal, Front -y, 1.5 breit"""
    wd = mat('#d99a52', wood=True)
    for z in (0, .42, .84, 1.24):
        box(0, 0, z, 1.5, .36, .04, wd, .01)
    for x in (-.74, 0, .74):
        box(x, 0, 0, .04, .36, 1.26, wd, .01)
    box(0, .17, 0, 1.5, .02, 1.26, mat('#3f78b8'), 0)
    books(-.68, -.02, .46, 9); books(.06, -.02, .88, 11); books(-.68, -.02, .88, 5)
    for x, z, c in ((-.37, .04, '#ff7a5a'), (.37, .04, '#ffd23e'), (.37, .46, '#59b8e6')):
        box(x, -.03, z, .62, .32, .27, mat(c, .9), .035); box(x, -.2, z + .15, .18, .02, .05, '#ffffff', .01)
    ball(-.18, -.04, .98, .1, mat('#8a5fd0', .5)); cyl(-.25, -.04, 1.28, .08, .03, '#3b3f55')
    # oben: Kloetze, Auto, Pokal
    for i, c in enumerate(('#e8553c', '#ffd23e', '#5db04a')):
        box(.3 + i * .15, -.02, 1.28, .13, .13, .13, mat(c), .015, i * 13)
    box(.45, -.02, 1.41, .13, .13, .13, mat('#59b8e6'), .015, 20)
    cyl(-.5, -.02, 1.28, .07, .03, '#8a4b2d'); cyl(-.5, -.02, 1.31, .015, .09, mat('#ffcf3a', .3, .5)); ball(-.5, -.02, 1.47, .075, mat('#ffcf3a', .25, .5), scale=(1, 1, 1.1))


def zimmer(night):
    wm = mat('#7fbfe2' if not night else '#6fa6d8', noise=.05, noise_scale=1.5)
    low = mat('#3b7cc0', noise=.05)
    tr = '#fff6e6'
    # Boden
    room(W, D, H, wall='#7fbfe2', floor='#d1935a', wall2=None)
    for o in list(bpy.context.scene.objects):      # Rueckwand und Fussleiste durch Wand mit Tuer ersetzen
        if o.location.y > B - .05:
            bpy.data.objects.remove(o)
    for x0, x1, z0 in ((-W / 2, DX0, 0), (DX1, W / 2, 0), (DX0, DX1, DH)):
        box((x0 + x1) / 2, B + .06, z0, x1 - x0, .12, H - z0, wm, 0)
        if z0 == 0:
            box((x0 + x1) / 2, B - .012, 0, x1 - x0, .025, 1.0, low, 0)
            box((x0 + x1) / 2, B - .03, 1.0, x1 - x0, .05, .06, tr, .012)
            box((x0 + x1) / 2, B - .03, 0, x1 - x0, .06, .13, tr, .012)
    for s in (-1, 1):
        box(s * (W / 2 - .012), 0, 0, .025, D, 1.0, low, 0)
        box(s * (W / 2 - .03), 0, 1.0, .05, D, .06, tr, .012)
    dots(-W / 2 + .1, DX0 - .12, 1.2, H - .15, .3, B - .003, '#d6effa', .026, True)
    dots(DX1 + .14, W / 2, 1.2, H - .15, .3, B - .003, '#d6effa', .026, True)
    ceiling(W, D, H, '#dfeef6')
    # Tuerrahmen mit Messstrichen
    for x in (DX0 - .045, DX1 + .045):
        box(x, B - .01, 0, .1, .18, DH + .05, tr, .012)
    box((DX0 + DX1) / 2, B - .01, DH, DX1 - DX0 + .19, .18, .1, tr, .012)
    for i, z in enumerate((.78, .9, 1.01, 1.09, 1.16, 1.24, 1.38)):
        box(DX0 - .055, B - .104, z, .06 if i % 2 else .045, .004, .011, ['#e23b30', '#3f7fd1'][i % 2], 0)
    # Flur dahinter
    yb = B + 1.45
    box(.5, yb + .05, 0, 5, .1, H, mat('#f2b866', noise=.05), 0)
    box(.5, yb - .02, 0, 5, .03, .95, mat('#c9713e'), 0); box(.5, yb - .03, .95, 5, .05, .05, tr, .01)
    box(.5, B + .87, -.1, 5, 1.5, .1, mat('#b5713c', wood=True), 0)
    box(.5, B + .8, .0, 4, .8, .015, mat('#c23f4a', 1, noise=.15, noise_scale=20), .005)
    box(.5, B + .95, H - .15, 5, 1.6, .1, '#ffe9c0', 0)
    picture(.36, yb, 1.35, .42, .52, '#8fd0ff', '#ffe28a')
    # Tuerblatt
    ang = 74 if night else 0
    def leaf():
        w = DX1 - DX0 - .01
        dm = mat('#fbeccb', .6)
        box(-w / 2, 0, .01, w, .045, DH - .02, dm, .01)
        for zz, hh in ((.18, .72), (1.05, .82)):
            box(-w / 2, -.024, zz, w - .28, .012, hh, mat('#ecd3a0', .6), .005)
            box(-w / 2, .024, zz, w - .28, .012, hh, mat('#ecd3a0', .6), .005)
        for s in (-1, 1):
            ball(-w + .08, s * .06, 1.0, .035, mat('#e0a83a', .25, .7), sub=3)
        if not night:
            o = box(-w / 2, -.035, 1.42, .46, .012, .2, '#ff7a5a', .02); o.rotation_euler = (0, math.radians(3), 0)
            text('MEINS!', -w / 2, -.045, 1.52, .115, '#ffffff', extrude=.002)
    place(leaf, DX1 - .005, B - .03 if night else B - .02, 0, ang)
    # Bett, Deko darueber
    place(bett, -1.62, B - .54, 0)
    poster(-2.28, B, 1.55, .66, .9, '#26356f', pins=True)
    rocket(-2.28, B - .03, 1.78, 1.35, flat=.12)
    for x, z, r, c in ((-2.5, 2.27, .06, '#ffb03a'), (-2.06, 1.75, .045, '#6cc4e8'), (-2.5, 1.7, .02, '#ffffff'), (-2.08, 2.3, .015, '#ffffff'), (-2.46, 1.98, .012, '#ffffff')):
        disc(x, B - .02, z, r, mat(c))
    tube([(-2.6, B - .03, 2.25), (-2.4, B - .03, 2.29)], .008, '#ffe28a')
    box(-1.1, B - .13, 1.62, 1.2, .24, .04, mat('#d99a52', wood=True), .012)
    for x in (-1.6, -.6):
        prism([(0, 0), (0, -.16), (.03, -.16), (.03, 0)], .16, mat('#c98746'), (x, B - .1, 1.62))
    books(-1.66, B - .13, 1.66, 7)
    cyl(-1.12, B - .13, 1.66, .05, .025, '#8a4b2d'); cyl(-1.12, B - .13, 1.68, .012, .07, mat('#ffcf3a', .3, .5)); ball(-1.12, B - .13, 1.81, .058, mat('#ffcf3a', .25, .5), scale=(1, 1, 1.15))
    ball(-.9, B - .13, 1.75, .085, mat('#ff7a3c', .6)); tube([(-.9 + math.cos(t) * .086, B - .13 - .02, 1.75 + math.sin(t) * .086) for t in [i / 20 * 6.283 for i in range(20)]], .004, '#7a3b1e', True)
    rocket(-.68, B - .13, 1.67, .75, '#59b8e6', '#ffd23e')
    # Wimpel ueber der Tuer
    P = [(-1.5 + i * .3, B - .06, 2.66 - .13 * math.sin(i / 15 * 9.42) ** 2) for i in range(16)]
    tube(P, .006, '#8a5a33')
    for i, p in enumerate(P[:-1]):
        prism([(-.09, 0), (.09, 0), (0, -.19)], .008, mat(['#ff6f5a', '#ffd23e', '#7cc65c', '#f08aa8'][i % 4]), (p[0] + .15, p[1], (p[2] + P[i + 1][2]) / 2))
    # Fenster und Schreibtisch
    place(lambda: (outlook(1.15, 1.2, night, e=.75 if not night else .55), tube([(-.88, -.14, 1.33), (.88, -.14, 1.33)], .018, mat('#c98746')),
                   curtain(-.92, -.55, -.16, 1.33, mat('#ffc23e', .95), 4, .032, -.14), curtain(.55, .92, -.16, 1.33, mat('#ffc23e', .95), 4, .032, -.14)), 2.05, B - .01, 1.15)
    place(lambda: schreibtisch(night), 2.12, B - .36, 0)
    # links Regal, rechts Truhe
    place(regal, -W / 2 + .2, .45, 0, 90)
    place(lambda: (box(0, 0, 0, .95, .48, .42, mat('#59b8e6', wood=True), .03), box(0, 0, .42, 1.0, .52, .08, mat('#ffd23e'), .03),
                   [prism([(math.cos(k / 10 * 6.283 + 1.57) * .09 * (.45 if k % 2 else 1), math.sin(k / 10 * 6.283 + 1.57) * .09 * (.45 if k % 2 else 1)) for k in range(10)], .012, mat('#fff0c9'), (q, -.243, .22)) for q in (-.28, 0, .28)]), W / 2 - .3, .55, 0, -90)
    ball(W / 2 - .3, .7, .62, .13, mat('#ff6f91', .5)); 
    place(lambda: (poster(0, 0, 0, .85, .62, '#ffcf5a'), ball(-.18, -.02, .36, .14, mat('#ff8a4a'), scale=(1, .06, 1), sub=3), disc(-.18, -.03, .36, .235, mat('#e8553c'), .004, 1, .22), ball(.2, -.02, .2, .09, mat('#59b8e6'), scale=(1, .06, 1), sub=3), ball(.24, -.02, .47, .05, mat('#8a5fd0'), scale=(1, .06, 1), sub=3)), W / 2, .7, 1.42, -90)
    # Teppich und Spielzeug
    rug(-.1, .0, 1.55, .85, '#ff8a4a', '#fff0c9')
    football(1.55, .75, .125)
    # Zug
    def zug():
        box(0, 0, .05, .26, .1, .05, mat('#e23b30', .5), .012); cyl(-.04, 0, .06, .045, .16, mat('#3f7fd1', .5), rot=(0, 90, 0)).location.z = .14
        box(.08, 0, .1, .09, .1, .12, mat('#e23b30', .5), .012); box(.08, 0, .21, .12, .13, .02, '#ffd23e', .008); cyl(-.09, 0, .17, .016, .06, '#2b2f55')
        for k, c in enumerate(('#5db04a', '#ffd23e')):
            box(.27 + k * .24, 0, .05, .2, .1, .09, mat(c, .5), .012)
            ball(.27 + k * .24, 0, .15, .045, mat(['#ff7a5a', '#59b8e6'][k]), sub=3)
        for x in (-.08, .07, .21, .33, .45, .57):
            for y in (-.055, .055):
                cyl(x, y, .03, .032, .02, '#2b2f55', rot=(90, 0, 0)).location.z = .032
    place(zug, -2.15, .1, 0, 14, 1.15)
    for i, (x, y, z, c) in enumerate(((1.95, .25, 0, '#e8553c'), (2.12, .2, 0, '#5db04a'), (2.03, .23, .15, '#ffd23e'), (2.3, .0, 0, '#59b8e6'))):
        box(x, y, z, .15, .15, .15, mat(c), .016, i * 23)
    # eine Socke haengt aus der Bettschublade (die andere ist weg)
    q, yy, zz = -1.05, B - .54 - .53, .36
    prism([(-.045, 0), (.045, 0), (.045, -.17), (.10, -.19), (.125, -.215), (.12, -.245), (.09, -.26), (-.01, -.26), (-.04, -.235), (-.045, -.2)], .03, mat('#e23b30', .95), (q, yy, zz), bevel=.008)
    for i, z in enumerate((-.03, -.075, -.12)):
        box(q, yy - .012, zz + z - .012, .094, .012, .022, '#fff3dc', .002)
    ball(q + .095, yy - .004, zz - .226, .036, '#fff3dc', scale=(1, .5, 1), sub=3)
    box(q, yy + .012, zz - .005, .1, .05, .016, mat('#e23b30', .95), .004)


AA = {'mitte': (0, .1, 0), 'links': (-1.25, .2, 0), 'rechts': (1.2, .15, 0), 'bett': (-1.35, 1.1, 0), 'bettsitz': (-1.3, 1.45, .6), 'tuer': (.46, 1.75, 0), 'tuerlinks': (-.35, 1.7, 0),
      'schreibtisch': (1.75, 1.0, 0), 'flur': (.46, B + .7, 0), 'vorne': (0, -.8, 0)}
CAM = ((0, -4.35, 1.38), (0, 1, 1.24), 30)
# ================= a: Tag =================
reset(11)
zimmer(False)
light_room(sun=(50, 0, -34), power=2.2, ambient=.6, fill=45, h=2.8, y=-.3)
camera(*CAM)
render('kinderzimmer', 'a', AA, exposure=.02)
# ================= b: Abend, Flurlicht =================
reset(11)
zimmer(True)
_n = '#5f7fe6'
import bl
bl._world(_n, _n, .2)
bl._sun((55, 0, -30), .28, '#7d9bff', 6)
area(0, -1.5, 2.7, 3, 7, '#6f8cff')
area(.46, B + .75, 2.55, .5, 60, '#ffb45a')
# Lichtkeil durch die Tuer
l = bpy.data.lights.new('door', 'SPOT')
l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = 420, rgb('#ffb65e')[:3], math.radians(60), .3, .12
o = bpy.data.objects.new('door', l)
o.location = (.35, B + 1.35, 2.25)
o.rotation_euler = (Vector((.25, .3, .0)) - Vector(o.location)).to_track_quat('-Z', 'Y').to_euler()
bpy.context.scene.collection.objects.link(o)
camera(*CAM)
render('kinderzimmer', 'b', AA, exposure=.15)


# ================= c, d: Bad bei Nacht =================
MATTE = []


def bad():
    global BB
    bw, bd, bh = 5.2, 3.6, 2.8
    BB = bd / 2
    room(bw, bd, bh, wall='#4f8fb8', floor='#8a8f9a', planks=False)
    ceiling(bw, bd, bh, '#a9c8dc')
    tiles(-3, 3, -3.2, BB, .3, '#f1e8d2', '#74b4c6', '#8fb0ba')
    walltiles(-bw / 2, bw / 2, 0, 1.38, .22, .115, BB - .04, '#a8d8dc', '#6f9fb0', 1)
    box(0, BB - .05, 1.38, bw, .06, .05, '#fff3dc', .015)
    for s in (-1, 1):
        place(lambda: (walltiles(-bd / 2, bd / 2, 0, 1.38, .22, .115, 0, '#a8d8dc', '#6f9fb0', 1), box(0, -.01, 1.38, bd, .05, .05, '#fff3dc', .015)), s * (bw / 2 - .04), 0, 0, -90 * s)
    dots(-bw / 2, bw / 2, 1.6, bh - .1, .3, BB - .003, '#7fb6d6', .022)
    # Wanne mit Vorhang links
    wm = mat('#f3f1ea', .25)
    box(-1.75, BB - .42, .06, 1.6, .74, .5, wm, .14)
    box(-1.75, BB - .42, .5, 1.68, .82, .07, wm, .035)
    box(-1.75, BB - .42, .56, 1.44, .58, .012, mat('#79c6dd', .15), .005)
    for i in range(9):
        ball(-2.2 + i * .11, BB - .5 + random.uniform(-.13, .2), .58, random.uniform(.05, .1), mat('#ffffff', .4), sub=3)
    for x in (-2.35, -1.15):
        ball(x, BB - .74, .05, .06, mat('#e0a83a', .3, .7), sub=3)
    tube([(-1.12, BB - .06, .8), (-1.12, BB - .2, .82), (-1.12, BB - .24, .74)], .022, mat('#d8dde6', .2, .8))
    tube([(-2.6, BB - .905, 2.2), (-.92, BB - .905, 2.2), (-.92, BB - .02, 2.2)], .016, mat('#d8dde6', .2, .8))
    curtain(-2.58, -2.0, .3, 2.2, mat('#ff8a6a', .9), 6, .045, BB - .905)
    # Gummi-Schiffchen
    prism([(-.11, .05), (.11, .05), (.07, 0), (-.07, 0)], .08, mat('#e23b30', .4), (-1.4, BB - .55, .575), bevel=.008); prism([(0, 0), (.08, 0), (0, .13)], .008, '#fff6e0', (-1.4, BB - .55, .64))
    # Fenster mit Mond ueber der Wanne
    place(lambda: outlook(.85, .8, True, e=.75), -1.55, BB - .03, 1.62)
    # Waschbecken
    cx = -.1
    box(cx, BB - .27, 0, .95, .42, .11, mat('#8a5630', wood=True), .01)
    box(cx, BB - .3, .1, 1.05, .5, .62, mat('#c9824a', wood=True), .02)
    for s in (-1, 1):
        box(cx + s * .26, BB - .56, .16, .48, .03, .5, mat('#e0a062', wood=True), .012); ball(cx + s * .06, BB - .585, .45, .02, mat('#ffcf3a', .3, .5), sub=2)
    box(cx, BB - .3, .72, 1.12, .56, .05, wm, .02)
    ball(cx, BB - .34, .79, .24, wm, scale=(1.1, .82, .3)); ball(cx, BB - .34, .85, .21, mat('#b9cdd4', .3), scale=(1.05, .78, .12))
    tube([(cx, BB - .08, .77), (cx, BB - .08, .98), (cx, BB - .2, 1.0), (cx, BB - .22, .94)], .018, mat('#d8dde6', .2, .8))
    cyl(cx + .4, BB - .22, .77, .04, .1, mat('#ffd23e', .4), bevel=.006)
    for i, c in enumerate(('#e23b30', '#3f7fd1', '#5db04a')):
        cyl(cx + .39 + i * .012, BB - .22, .82, .007, .15, mat(c), rot=(0, i * 12 - 12, 0), seg=8)
    cyl(cx - .4, BB - .24, .77, .05, .14, mat('#ff8fb0', .4), r2=.035, bevel=.01); cyl(cx - .4, BB - .24, .91, .012, .04, '#ffffff')
    # Schraenkchen (geschlossen) und warme Lampe
    box(cx, BB - .1, 1.5, .82, .16, .62, mat('#fff0d2', .5), .025)
    for s in (-1, 1):
        box(cx + s * .2, BB - .19, 1.54, .37, .02, .54, mat('#f5d9a6', .5), .012); ball(cx + s * .045, BB - .21, 1.8, .015, '#c9824a', sub=2)
    cyl(cx, BB - .16, 2.2, .1, .13, mat('#ffd890', emit=2.2), r2=.06); box(cx, BB - .06, 2.32, .1, .12, .04, mat('#e0a83a', .3, .7), .01)
    tube([(cx, BB - .16, 2.32), (cx, BB - .16, 2.35)], .012, mat('#e0a83a', .3, .7))
    # Handtuecher
    tube([(.66, BB - .09, 1.3), (1.2, BB - .09, 1.3)], .014, mat('#d8dde6', .2, .8))
    box(.93, BB - .1, .72, .4, .06, .6, mat('#ffb03a', .98, noise=.12, noise_scale=30), .028); box(.93, BB - .104, .84, .405, .062, .05, '#fff0d2', .01)
    # Standspiegel rechts, zur Mitte gedreht
    def spiegel():
        fr = mat('#b8703a', .5, wood=True)
        gl = mat('#8fb8dc', .25, emit=.22, color2='#b9d8ee', noise_scale=1.4)
        w, h = .86, 1.72
        R = .16
        def rr(w, h, r):
            p = []
            for cx_, cz_, a0 in ((w / 2 - r, h - r, 0), (-w / 2 + r, h - r, 90), (-w / 2 + r, r, 180), (w / 2 - r, r, 270)):
                p += [(cx_ + r * math.cos(math.radians(a0 + q * 15)), cz_ + r * math.sin(math.radians(a0 + q * 15))) for q in range(7)]
            return p
        prism(rr(w, h, R), .06, fr, (0, 0, .12), bevel=.012)
        prism(rr(w - .13, h - .13, R - .05), .01, gl, (0, -.034, .185))
        g2 = mat('#e6f4ff', .3, emit=.4, alpha=.45)
        prism([(-.33, .5), (-.33, .72), (.12, 1.5), (.0, 1.5)], .002, g2, (0, -.041, .185)); prism([(-.33, .36), (-.33, .42), (.27, 1.46), (.235, 1.46)], .002, g2, (0, -.041, .185))
        for s in (-1, 1):
            box(s * (w / 2 + .035), .02, 0, .05, .06, 1.15, fr, .015); box(s * (w / 2 + .035), 0, 0, .06, .5, .05, fr, .02)
            ball(s * (w / 2 + .035), .02, 1.17, .04, mat('#ffcf3a', .3, .5), sub=3)
        box(0, .02, .05, w, .04, .05, fr, .01)
    place(spiegel, 1.52, .72, 0, -36)
    # Waeschekorb, Badematte, Hausschuhe
    cyl(2.3, 1.45, 0, .2, .55, mat('#d9a35e', 1, noise=.3, noise_scale=30, bump=.6), r2=.25); ball(2.3, 1.45, .55, .2, mat('#59b8e6', .98), lumpy=.5, scale=(1, 1, .6))
    MATTE[:] = [box(-1.6, .55, .0, 1.05, .6, .03, mat('#ff8fb0', 1, noise=.25, noise_scale=40, bump=.8), .014),
    box(-1.6, .55, .004, .85, .4, .03, mat('#fff0d2', 1, noise=.15, noise_scale=40, bump=.8), .014)]


def nachtlicht():
    n = '#6a8cf0'
    bl._world(n, n, .3)
    bl._sun((52, 0, -38), .5, '#8fb0ff', 4)
    area(0, -1.2, 2.7, 2.5, 9, '#86a4ff')
    point(-.1, BB - .3, 2.12, 26, '#ffb35c', .08)


reset(21)
bad()
nachtlicht()
camera((0, -3.5, 1.36), (0, 1, 1.22), 30)
render('kinderzimmer', 'c', {'spiegel': (.5, .15, 0), 'mitte': (-.35, .3, 0), 'links': (-1.35, .1, 0), 'boden': (.1, -.2, 0), 'spiegelglas': (1.5, .69, 1.05), 'waschbecken': (-.1, .9, 0)}, exposure=.22)
# d: Fuesse auf Fliesen
for o in MATTE:
    o.location.x += .72; o.location.y -= .3
point(.9, .3, 1.5, 9, '#ffb060', .12)
# Mondlicht als Fensterfleck
sunpatch([(-.42, 1.5, .42, 2.45)], -2.6, 3.4, 36, '#b4ccff', slant=-.1, lim=-9)
camera((0, -1.55, .92), (0, .12, .16), 38)
render('kinderzimmer', 'd', {'boden': (0, -.05, 0), 'links': (-.35, 0, 0), 'rechts': (.35, 0, 0)}, exposure=.3)
