"""Arztpraxis. Ansichten: a = Behandlungszimmer (Tag), b = Roentgenecke mit Leuchtkasten (dunkel)."""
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


F = 'Baloo2-ExtraBold.ttf'


def stool(c='#ff8a4a'):
    for a in range(5):
        t = a * 1.2566 + .3
        tube([(0, 0, .11), (math.cos(t) * .21, math.sin(t) * .21, .07)], .017, mat('#cfd6e0', .3, .6)); ball(math.cos(t) * .21, math.sin(t) * .21, .036, .035, '#2b2f55', sub=2)
    cyl(0, 0, .1, .026, .36, mat('#cfd6e0', .3, .6))
    cyl(0, 0, .45, .2, .09, mat(c, .6), bevel=.035)


def liege():
    """Laenge x -1..1, Front -y; Sitzhoehe .62"""
    fr = mat('#dfe6ec', .3, .4)
    for x in (-.8, .8):
        for y in (-.26, .26):
            tube([(x, y, 0), (x, y, .5)], .024, fr)
        tube([(x, -.26, .14), (x, .26, .14)], .018, fr)
    tube([(-.8, 0, .14), (.8, 0, .14)], .018, fr)
    c = mat('#ff7a52', .55, noise=.05)
    box(.26, 0, .48, 1.5, .7, .14, c, .055)
    o = box(-.74, 0, .56, .62, .7, .13, c, .055); o.rotation_euler = (0, math.radians(24), 0)
    # Papierauflage
    pa = mat('#fff8ea', .9, noise=.04)
    box(.27, 0, .617, 1.46, .5, .008, pa, .002)
    o = box(-.73, 0, .69, .6, .5, .008, pa, .002); o.rotation_euler = (0, math.radians(24), 0); o.location.z = .697; o.location.x = -.705
    box(1.017, 0, .5, .008, .5, .12, pa, .002)
    cyl(-1.06, 0, .78, .055, .52, pa, rot=(90, 0, 0)).location.z = .76
    box(.55, 0, .16, .5, .42, .16, mat('#59b8e6', .8), .03)


def sehtafel(x, B, z):
    box(x, B - .02, z, .72, .035, 1.12, mat('#8a4b2d', wood=True), .012)
    box(x, B - .042, z + .04, .64, .01, 1.04, mat('#fff8e6'), 0)
    k = mat('#2b2f55')
    for (t, s, zz) in (('E', .25, .9), ('F P', .17, .68), ('T O Z', .13, .5), ('L P E D', .098, .355), ('P E C F D', .07, .24)):
        text(t, x, B - .05, z + zz, s, k, extrude=.001, font=F)
    box(x, B - .05, z + .135, .5, .004, .018, '#5db04a', 0); box(x, B - .05, z + .09, .5, .004, .018, '#e23b30', 0)


def schrank(lit=False):
    """Medizinschrank, 1.0 breit, 1.75 hoch"""
    w = mat('#fbf0da', .5)
    box(0, 0, 0, 1.0, .4, .8, w, .02)
    for s in (-1, 1):
        box(s * .245, -.205, .08, .46, .02, .66, mat('#ffcf6a', .6), .012); ball(s * .05, -.225, .45, .02, mat('#cfd6e0', .3, .6), sub=2)
    box(0, .18, .8, 1.0, .03, .98, mat('#4b8fa8'), 0)
    for x in (-.485, 0, .485):
        box(x, 0, .8, .03, .4, .98, w, .008)
    for z in (1.12, 1.44, 1.76):
        box(0, 0, z, 1.0, .4, .03, w, .008)
    cs = ['#ff8a5a', '#59b8e6', '#7cc65c', '#f08aa8', '#ffd23e', '#8a5fd0', '#fff3dc']
    for z in (.8, 1.15, 1.47):
        x = -.42
        while x < .42:
            if abs(x) > .05:
                r, h = random.uniform(.03, .042), random.uniform(.11, .19)
                cyl(x, -.05, z, r, h, mat(random.choice(cs), .35), bevel=.006); cyl(x, -.05, z + h, r * .6, .035, '#ffffff')
                box(x, -.05 - r, z + h * .3, r * 1.2, .004, h * .35, '#ffffff', 0)
            x += random.uniform(.095, .12)


# ================= a: Behandlungszimmer =================
reset(12)
W, D, H = 6.8, 5, 3.0
B = D / 2
room(W, D, H, wall='#7cc8c0', floor='#cfc7b0', wall2='#3f9a9c', planks=False)
ceiling(W, D, H, '#d9efe6')
tiles(-W / 2, W / 2, -3, B, .5, '#f3dfb4', '#e9b98a', '#c9a377', .008, .4)
dots(-W / 2, W / 2, 1.3, H - .15, .34, B - .003, '#94d8d0', .028)
place(liege, -2.05, 1.72, 0, 0)
sehtafel(-.42, B, 1.38)
# Poster ueber der Liege: Apfel, Zahn, Pflasterherz
poster(-2.55, B, 1.45, .62, .82, '#ffe08a')
ball(-2.55, B - .02, 1.8, .17, mat('#e8453a'), scale=(1.08, .06, 1), sub=3); tube([(-2.55, B - .035, 1.95), (-2.52, B - .035, 2.06)], .012, '#6b3f22')
ball(-2.45, B - .03, 2.03, .06, mat('#5db04a'), scale=(1.2, .1, .6), sub=3); text('gesund!', -2.55, B - .02, 1.54, .11, '#2b4a7a', extrude=.002)
poster(-1.72, B, 1.55, .56, .7, '#ff9fb0')
hp = [(16 * math.sin(t) ** 3 * .0125, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) * .0125) for t in [i / 40 * 6.283 for i in range(40)]]
prism(hp, .008, mat('#e23b4a'), (-1.72, B - .02, 1.92))
for a in (35,):
    o = box(-1.72, B - .032, 1.89, .24, .006, .075, mat('#ffd9a8'), .003); o.rotation_euler = (0, math.radians(-a), 0)
    o = box(-1.72, B - .036, 1.895, .07, .006, .06, mat('#f2b97a'), .003); o.rotation_euler = (0, math.radians(-a), 0)
# Messlatte und Waage
mx = .28
box(mx, B - .03, .1, .17, .04, 1.95, mat('#ffd23e', .6), .01)
for i in range(18):
    box(mx - .035 + (0 if i % 5 else .012), B - .052, .2 + i * .1, .075 if i % 5 else .1, .004, .012, '#2b4a7a', 0)
for i in range(1, 4):
    text(str(i * 50), mx + .045, B - .053, .1 + i * .5 + .045, .06, '#e23b30', extrude=.001, font=F)
box(mx, B - .12, 1.62, .2, .2, .035, mat('#e23b30', .5), .01)
box(mx, B - .3, 0, .42, .42, .07, mat('#e8eef2', .4), .025); box(mx, B - .3, .068, .34, .34, .012, mat('#5a6a8a', .8), .005)
# Schrank
place(schrank, 1.18, B - .21, 0)
plant(.98, B - .2, .42, '#ff8a4a')
for o in list(bpy.context.scene.objects)[-10:]:
    o.location.z += 1.79
box(1.42, B - .2, 1.79, .3, .24, .2, mat('#e23b30', .6), .03); box(1.42, B - .325, 1.86, .12, .006, .035, '#ffffff', 0); box(1.42, B - .3265, 1.8175, .035, .006, .12, '#ffffff', 0)
# Fenster, Schreibtisch mit Bildschirm
place(lambda: (outlook(1.15, 1.25), tube([(-.88, -.14, 1.38), (.88, -.14, 1.38)], .018, mat('#c98746')), curtain(-.92, -.56, -.2, 1.38, mat('#ffb03a', .95), 4, .032, -.14), curtain(.56, .92, -.2, 1.38, mat('#ffb03a', .95), 4, .032, -.14)), 2.5, B - .01, 1.2)
def tisch():
    wd = mat('#d99a52', .5, wood=True)
    box(0, 0, .71, 1.35, .66, .05, wd, .02)
    box(0, .28, .2, 1.2, .03, .5, mat('#c98746', wood=True), .01)
    for s in (-1, 1):
        box(s * .62, 0, 0, .06, .6, .71, mat('#c98746', wood=True), .012)
    box(.12, .12, .76, .22, .16, .02, mat('#5a6a8a', .4), .008); box(.12, .14, .77, .04, .03, .14, mat('#5a6a8a', .4), .005)
    box(.12, .12, .86, .56, .04, .36, mat('#3b4668', .4), .015); box(.12, .097, .89, .5, .005, .3, mat('#8fd8f0', emit=.5), 0)
    prism(hp, .004, mat('#ff6f7a', emit=.4), (.0, .09, 1.05)).scale = (.45, 1, .45)
    for i in range(3):
        box(.22, .092, .96 + i * .06, .18, .003, .02, mat('#ffffff', emit=.3), 0)
    box(.12, -.12, .76, .4, .14, .018, mat('#e8eef2', .5), .006)
    box(-.42, -.08, .76, .22, .3, .02, '#3f7fd1', .004, 10); box(-.42, -.08, .78, .2, .28, .006, '#fffaf0', .001, 10)
    cyl(-.5, .2, .76, .045, .11, mat('#ff6f91', .5), bevel=.006)
    for i, c in enumerate(('#ffd23e', '#3f7fd1', '#5db04a')):
        cyl(-.51 + i * .014, .2, .8, .006, .14, mat(c), rot=(0, i * 10 - 10, 0), seg=8)
    # Stethoskop liegt auf dem Tisch
    tube([(.5 + math.cos(t) * .09 * (1 + t * .05), -.05 + math.sin(t) * .12, .772) for t in [i / 16 * 5 for i in range(17)]], .009, '#2b2f55'); cyl(.53, -.19, .76, .03, .02, mat('#cfd6e0', .3, .6))
place(tisch, 2.45, B - .5, 0)
place(lambda: stool('#59b8e6'), 1.9, 1.05)
# Paravent links hinten, Muelleimer, Spielkiste, Pflanze
place(lambda: [(box(-.31 + i * .62, 0, .12, .56, .02, 1.5, mat(['#ffd98a', '#ff9a7a'][i % 2], .95), 0), [tube([(-.6 + i * .62 + q, 0, .02), (-.6 + i * .62 + q, 0, 1.68)], .016, mat('#dfe6ec', .3, .5)) for q in (0, .58)], tube([(-.6 + i * .62, 0, 1.64), (-.02 + i * .62, 0, 1.64)], .016, mat('#dfe6ec', .3, .5))) for i in range(1)], -3.02, .75, 0, 62)
plant(3.1, .9, 1.05, '#e8553c')
cyl(-.65, B - .22, 0, .13, .34, mat('#ff8a4a', .4), bevel=.01); cyl(-.65, B - .22, .34, .135, .04, mat('#cfd6e0', .3, .6), bevel=.01)
place(lambda: stool('#ffd23e'), -.85, 1.35)
rug(.1, -.05, 1.15, .62, '#ff8f5a', '#fff0c9')
clock(1.18, B, 2.52, .19, '#ff8a4a')
light_room(sun=(50, 0, -34), power=2.0, ambient=.55, fill=46, h=2.8, y=-.3)
sunpatch([(-1.3, 1.1, -.2, 2.5)], -W / 2, 3.2, 32, slant=.12, lim=W / 2 - .3)
camera((0, -4.35, 1.38), (0, 1, 1.24), 30)
render('arzt', 'a', {'liege': (-1.75, 1.15, 0), 'liegesitz': (-1.75, 1.5, .62), 'arzt': (.75, .3, 0), 'du': (-.7, .2, 0), 'mitte': (0, .1, 0), 'links': (-1.5, .1, 0), 'rechts': (1.6, .1, 0)}, exposure=.1)

# ================= b: Roentgenecke =================
reset(13)
W, D, H = 6.2, 4, 2.9
B = D / 2
room(W, D, H, wall='#4a86a8', floor='#8a8f9a', wall2='#2f6488', planks=False, skirting='#d9e6ee')
ceiling(W, D, H, '#7fa6c0')
tiles(-W / 2, W / 2, -3, B, .5, '#b9c4c0', '#8fa9b4', '#64808e', .008, .3)
LZ = 1.86
LK = (-.1, B - .13, LZ)
# Leuchtkasten
box(LK[0], B - .06, LZ - .56, 1.62, .12, 1.12, mat('#dfe6ec', .4), .035)
box(LK[0], B - .125, LZ - .49, 1.48, .012, .98, mat('#3b4668', .4), .004)
box(LK[0], B - .134, LZ - .46, 1.42, .008, .92, mat('#b0dcff', emit=.8), 0)
box(LK[0], B - .15, LZ + .43, 1.46, .04, .045, mat('#cfd6e0', .3, .5), .008)
for i in range(4):
    box(LK[0] - .54 + i * .36, B - .17, LZ + .41, .07, .02, .06, mat('#e23b30' if i % 2 else '#ffd23e', .5), .006)
for i in range(3):
    cyl(LK[0] + .52 + i * .08, B - .125, LZ - .525, .016, .02, mat(['#ff5a4a', '#ffd23e', '#6fe08a'][i], emit=.8), rot=(90, 0, 0))
# Schreibtisch darunter mit Akte und Lampe
def rtisch():
    wd = mat('#c07a40', .5, wood=True)
    box(0, 0, .7, 1.75, .66, .05, wd, .02)
    for s in (-1, 1):
        box(s * .62, 0, 0, .46, .58, .7, mat('#a5642f', wood=True), .015)
        for i in range(3):
            box(s * .62, -.295, .05 + i * .215, .4, .03, .19, mat('#d08a4a', wood=True), .012); box(s * .62, -.318, .14 + i * .215, .1, .015, .02, mat('#e0a83a', .3, .6), .004)
    # Akte, aufgeschlagen
    box(-.02, -.1, .75, .56, .36, .012, mat('#ffc24a', .8), .004, 4); box(-.155, -.1, .762, .24, .32, .01, '#fffaf0', .002, 4); box(.12, -.08, .762, .24, .32, .008, '#fffaf0', .002, 6)
    for i in range(6):
        box(-.16 + (i % 2) * .01, -.21 + i * .04, .772, .17, .008, .001, '#5a78b0', 0, 4)
    box(.12, -.02, .77, .1, .1, .002, '#8fd0ff', 0, 6)
    text('AKTE', -.62, -.12, .815, .07, '#ffffff', (0, 0, 0), .001)
    box(-.62, -.08, .75, .27, .35, .03, mat('#e8553c', .8), .006, 0); box(-.6, -.07, .78, .25, .33, .032, mat('#3f7fd1', .8), .006, -7)
    g = mat('#3fae6a', .35)
    cyl(.62, .12, .75, .1, .025, mat('#e0a83a', .3, .6), bevel=.008); cyl(.62, .12, .77, .014, .3, mat('#e0a83a', .3, .6))
    o = cyl(.62, .08, 1.05, .1, .3, g, rot=(0, 90, 0), bevel=.03); o.location.z = 1.12
    ball(.62, .07, 1.045, .06, mat('#ffe6a0', emit=4), scale=(2, 1, .5), sub=3)
    cyl(.32, .16, .75, .043, .1, mat('#ff6f91', .5), bevel=.006)
    for i, c in enumerate(('#ffd23e', '#3f7fd1', '#5db04a')):
        cyl(.31 + i * .014, .16, .79, .006, .14, mat(c), rot=(0, i * 10 - 10, 0), seg=8)
place(rtisch, LK[0], B - .5, 0)
place(lambda: stool('#ff8a4a'), LK[0] - .1, .72)
# Aktenregal rechts
def aktenregal():
    wd = mat('#a5642f', wood=True)
    for z in (0, .45, .9, 1.35, 1.8):
        box(0, 0, z, 1.25, .36, .04, wd, .01)
    for x in (-.61, .61):
        box(x, 0, 0, .04, .36, 1.84, wd, .01)
    box(0, .17, 0, 1.25, .02, 1.84, mat('#6b3f22'), 0)
    for k, z in enumerate((.04, .49, .94, 1.39)):
        x = -.56
        while x < .5:
            w = random.uniform(.07, .1)
            c = random.choice(['#e8553c', '#ffbf3a', '#3f9fd1', '#4da85c', '#f4efe2', '#8a5fd0'])
            if random.random() < .9:
                box(x + w / 2, -.02, z, w * .94, .28, .33, mat(c, .7), .008); box(x + w / 2, -.163, z + .18, w * .6, .004, .08, '#fffaf0', 0)
            x += w
place(aktenregal, 2.25, B - .2, 0)
plant(2.45, B - .2, .5, '#ffb52e')
for o in list(bpy.context.scene.objects)[-10:]:
    o.location.z += 1.84
box(1.95, B - .2, 1.84, .42, .28, .2, mat('#59b8e6', .8), .02)
# Poster und Regenbogen links, Garderobenhaken mit Bleischuerze
poster(-1.55, B, 1.42, .72, .95, '#ffcf7a')
for i, c in enumerate(('#e8553c', '#ff9a3c', '#ffe27a', '#5db04a', '#3f7fd1')):
    tube([(-1.55 + math.cos(t) * (.28 - i * .042), B - .025, 1.72 + math.sin(t) * (.3 - i * .042)) for t in [q / 16 * 3.1416 for q in range(17)]], .02, c)
for s in (-1, 1):
    for q in range(3):
        ball(-1.55 + s * .2 + (q - 1) * .07, B - .03, 1.7 + (q % 2) * .03, .06, '#ffffff', scale=(1, .15, 1), sub=3)
text('Kinderarzt', -1.55, B - .025, 1.53, .105, '#2b4a7a', extrude=.002)
place(lambda: outlook(.8, 1.0, True, e=.7), -2.55, B - .01, 1.35)
box(-2.45, B - .26, 0, 1.1, .4, .46, mat('#59b8e6', .8), .04); box(-2.45, B - .26, .46, 1.12, .42, .09, mat('#ffcf3a', .9), .04)
for i, (x, z, c, a) in enumerate(((-2.75, .55, '#e8553c', 0), (-2.57, .55, '#5db04a', 15), (-2.66, .7, '#ff9fd0', 30))):
    box(x, B - .26, z, .15, .15, .15, mat(c), .016, a)
for i in range(7):
    a = i * 2.4
    x, z = .95 + (i % 3) * .2, 1.5 + i * .15
    prism([(math.cos(k / 10 * 6.283 + a) * .05 * (.45 if k % 2 else 1), math.sin(k / 10 * 6.283 + a) * .05 * (.45 if k % 2 else 1)) for k in range(10)], .006, mat(['#ffd23e', '#ff9fd0', '#8fe0c0'][i % 3]), (x, B - .006, z))
rug(0, .0, 1.5, .7, '#3f7fa8', '#ffcf7a')
import bl
n = '#7fa8f0'
bl._world(n, n, .3)
bl._sun((50, 0, 34), .55, '#a9c0ff', 5)
area(LK[0], B - .25, LZ, 1.2, 30, '#a8dcff', (-90, 0, 0))
for q in bpy.context.scene.objects:
    if q.type == 'LIGHT':
        q.visible_camera = False
area(0, -1.2, 2.75, 2.5, 12, '#9fb8ff')
point(LK[0] + .62, B - .47, .98, 12, '#ffb35c', .06)
point(2.3, -.3, 2.3, 24, '#ffb870', .3)
camera((0, -4.05, 1.42), (0, 1, 1.32), 30)
render('arzt', 'b', {'aerztin': (1.05, .15, 0), 'du': (-1.05, .1, 0), 'links': (-1.6, .1, 0), 'rechts': (1.6, .1, 0), 'mitte': (0, .0, 0), 'lichtkasten': (LK[0], B - .138, LZ), 'lk_links': (LK[0] - .71, B - .138, LZ - .46), 'lk_rechts': (LK[0] + .71, B - .138, LZ + .46)}, exposure=.3)
