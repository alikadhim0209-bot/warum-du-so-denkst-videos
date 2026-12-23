"""Treppenhaus. Ansicht a: Treppe steigt nach rechts, Gelaender vorn = fg, Familienfotos, freier Boden links unten."""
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


W, D, H = 8.4, 4.4, 4.7
B = 1.2                       # Rueckwand
N, RUN, RISE = 10, .29, .18
SX, TOP = -.75, N * RISE      # Treppenfuss x, Podesthoehe
LX = SX + N * RUN             # Beginn Podest
SW = 1.12                     # Treppenbreite, Vorderkante y = B - SW
YF = B - SW
F = 'Baloo2-ExtraBold.ttf'


def tread(i):
    """Mitte der Stufe i (1..N-1), Hoehe"""
    return SX + (i - .5) * RUN, i * RISE


def photo(x, z, w, h, k, frame):
    """Familienfoto: einfache Spielzeugfiguren"""
    box(x, B - .03, z, w, .05, h, mat(frame, .5, wood=True), .014)
    box(x, B - .058, z + .04, w - .08, .01, h - .08, mat(['#8fd3f0', '#ffd9a0', '#a9dfa8', '#f6b8c4', '#c9b8f0'][k % 5]), 0)
    y = B - .066
    box(x, y, z + .04, w - .08, .006, h * .16, mat(['#7cc65c', '#d98a4a', '#5db04a', '#c98de0', '#5f8fd0'][k % 5]), 0)
    people = [((-.22, 1.0, '#3f7fd1', '#6b3f22'), (.2, .92, '#e8553c', '#e0a040')), ((0, 1.1, '#5db04a', '#8a8f9a'),), ((-.26, .95, '#ffb52e', '#6b3f22'), (.02, .6, '#3f7fd1', '#e0a040'), (.27, 1.02, '#8a5fd0', '#3b2b24')),
              ((-.14, .7, '#2f6fe0', '#6b3f22'), (.16, .68, '#ff7a9a', '#c0582a')), ((0, .8, '#e23b30', '#e0a040'),)][k % 5]
    u = min(h, w * 1.05)
    for px, s, c, hair in people:
        y -= .0015
        cx, zz = x + px * w, z + .04
        r = .125 * u * (s + .25)
        hh = .30 * u * s
        prism([(-r * 1.15, 0), (r * 1.15, 0), (r * .8, hh), (-r * .8, hh)], .008, mat(c), (cx, y - .006, zz))
        disc(cx, y - .012, zz + hh + r * .95, r * 1.13, mat(hair), .006)
        disc(cx, y - .018, zz + hh + r * .8, r, mat('#fff4ea'), .006)
        for q in (-1, 1):
            disc(cx + q * r * .36, y - .023, zz + hh + r * .85, r * .13, mat('#2a2460'), .004, 1, 1.4)
        tube([(cx - r * .3, y - .023, zz + hh + r * .45), (cx, y - .023, zz + hh + r * .32), (cx + r * .3, y - .023, zz + hh + r * .45)], r * .05, '#2a2460')


reset(4)
wall, low, tr = mat('#f0b45e', noise=.05, noise_scale=1.4), mat('#c9603f', noise=.06), '#fff3dc'
# Huelle
box(0, B + .1, 0, W + .4, .2, H, wall, 0)
for s in (-1, 1):
    box(s * (W / 2 + .1), B - D / 2, 0, .2, D + 3, H, wall, 0)
for y0, y1, z0, h, c, t in ((-3, B, 0, 1.0, low, .03), (-3, B, 1.0, .07, tr, .07), (-3, B, 0, .15, tr, .07)):
    box(-W / 2 + t / 2, (y0 + y1) / 2, z0, t, y1 - y0, h, c, 0)
n = 24
for i in range(n):
    c = random.choice([0, .06, .12, .17])
    col = '#%02x%02x%02x' % tuple(int(v * (1 - c)) for v in (0xb9, 0x78, 0x44))
    box(0, B - (i + .5) * .3, -.1, W, .292, .1, mat(col, .5, wood=True), .004)
box(0, B - 3, -.2, W, 8, .1, '#4a2e1c', 0)
# Streifentapete
quads([(-W / 2 + i * .36, 1.02, -W / 2 + i * .36 + .16, H) for i in range(int(W / .36) + 1)], B - .003, mat('#f6c57c', noise=.04), 'wall')
# Sockel unten links, entlang der Treppe schraeg
box((-W / 2 + SX) / 2, B - .015, 0, SX + W / 2, .03, 1.0, low, 0)
box((-W / 2 + SX) / 2, B - .035, 1.0, SX + W / 2, .07, .07, tr, .015)
box((-W / 2 + SX) / 2, B - .035, 0, SX + W / 2, .07, .15, tr, .015)
prism([(SX, 0), (LX, TOP), (LX, TOP + 1.0), (SX, 1.0)], .03, low, (0, B - .015, 0))
prism([(SX - .01, 1.0), (LX, TOP + 1.0), (LX, TOP + 1.07), (SX - .01, 1.07)], .07, mat(tr), (0, B - .035, 0))
box((LX + W / 2) / 2, B - .015, TOP, W / 2 - LX, .03, 1.0, low, 0)
box((LX + W / 2) / 2, B - .035, TOP + 1.0, W / 2 - LX, .07, .07, tr, .015)
box((LX + W / 2) / 2, B - .035, TOP, W / 2 - LX, .07, .15, tr, .015)
prism([(SX, .02), (LX, TOP + .02), (LX, TOP + .3), (SX, .3)], .05, mat(tr), (0, B - .03, 0))
# Stufen mit rotem Laeufer
st, st2 = mat('#c98746', .45, wood=True), mat('#fff0d2', .6)
rn, rn2 = mat('#d8374a', 1, noise=.12, noise_scale=30), mat('#ffcf5a', 1)
for i in range(1, N + 1):
    x0 = SX + (i - 1) * RUN
    z = i * RISE
    last = i == N
    if last:
        box(x0 + .5, B - SW / 2, 0, 1.0, SW - .04, z - .05, st2, 0)
    else:
        box(x0 + RUN / 2, B - SW / 2, 0, RUN, SW - .04, z - .04, st2, 0)
        box(x0 + RUN / 2 - .02, B - SW / 2, z - .045, RUN + .05, SW + .04, .045, st, .018)
    box(x0 + RUN / 2 - .02 if not last else x0 + 1.0, B - SW / 2, z - .008, RUN + .056 if not last else 2.1, .6, .02, rn, .008)
    box(x0 - .008, B - SW / 2, z - RISE + .01, .016, .6, RISE - .02, rn, 0)
    for s in (-1, 1):
        box(x0 + RUN / 2 - .02 if not last else x0 + 1.0, B - SW / 2 + s * .25, z - .007, RUN + .057 if not last else 2.1, .035, .021, rn2, .006)
        box(x0 - .01, B - SW / 2 + s * .25, z - RISE + .01, .016, .035, RISE - .02, rn2, 0)
# Podest
box((LX + W / 2) / 2, B - SW / 2, TOP - .3, W / 2 - LX, SW - .04, .25, st2, 0)
box((LX + W / 2) / 2 - .02, B - SW / 2, TOP - .045, W / 2 - LX + .05, SW + .04, .045, st, .018)
# Wange vorn: Verkleidung unter der Treppe
sk = mat('#f7dfae', .7, noise=.04)
prism([(SX, 0), (W / 2, 0), (W / 2, TOP - .05), (LX, TOP - .05), (LX - .0, TOP - RISE - .0), (SX + .02, .0)], .05, sk, (0, YF + .03, 0))
prism([(SX - .04, .0), (SX + .16, .0), (LX + .05, TOP - .22), (W / 2, TOP - .22), (W / 2, TOP - .03), (LX - .03, TOP - .03), (SX - .02, RISE - .06)], .05, mat('#c98746', .5, wood=True), (0, YF - .005, 0), bevel=.01)
box((SX + .5 + W / 2) / 2, YF - .01, 0, W / 2 - SX - .5, .05, .13, tr, .012)
# Kassetten + Schranktuer unter der Treppe
pn, pnf = mat('#efcb8a', .7), mat('#fff0d2', .6)
def kass(pts):
    prism(pts, .02, pnf, (0, YF - .008, 0), bevel=.008)
    c = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
    prism([(c[0] + (p[0] - c[0]) * .86, c[1] + (p[1] - c[1]) * .86) for p in pts], .02, pn, (0, YF - .014, 0), bevel=.006)
sl = lambda x: (x - SX) * RISE / RUN - .3
kass([(.12, .19), (.7, .19), (.7, sl(.7))])
kass([(2.42, .2), (3.05, .2), (3.05, 1.48), (2.42, 1.48)]); kass([(3.15, .2), (3.8, .2), (3.8, 1.48), (3.15, 1.48)])
dr = [(.82, .14), (1.72, .14), (1.72, sl(1.72)), (.82, sl(.82))]
prism(dr, .05, mat('#3f8f88', .6), (0, YF - .012, 0), bevel=.012)
prism([(.92, .24), (1.62, .24), (1.62, sl(1.62) - .1), (.92, sl(.92) - .1)], .02, mat('#52a89f', .6), (0, YF - .04, 0), bevel=.006)
ball(1.6, YF - .07, .62, .035, mat('#ffcf3a', .3, .5), sub=3)
disc(1.27, YF - .055, .62, .11, mat('#ffcf5a')); 
prism([(math.cos(k / 10 * 6.283 + 1.57) * .08 * (.45 if k % 2 else 1), math.sin(k / 10 * 6.283 + 1.57) * .08 * (.45 if k % 2 else 1)) for k in range(10)], .008, mat('#fff6e0'), (1.27, YF - .062, .62))
kass([(1.86, .2), (2.32, .2), (2.32, 1.46), (1.86, sl(1.86))])
# Fotowand folgt der Treppe
for x, dz, w, h, k, fr in ((-.55, 1.42, .5, .62, 0, '#8a4b2d'), (.08, 1.5, .44, .44, 1, '#ffffff'), (.62, 1.42, .56, .7, 2, '#e0a83a'), (1.2, 1.55, .42, .5, 4, '#3f7fd1'), (1.75, 1.42, .6, .52, 3, '#8a4b2d')):
    photo(x, max(0, (x - SX) * RISE / RUN) + dz, w, h, k, fr)
photo(.12, 2.6, .34, .42, 3, '#e8553c')
photo(-.12 + .0, 3.2, .5, .4, 2, '#ffffff')
# oben: Tuer zum Zimmer, Lampe
dx = 3.05
box(dx, B - .02, TOP, 1.02, .1, 2.12, tr, .02)
box(dx, B - .06, TOP + .01, .84, .06, 2.02, mat('#59a5d8', .6), .015)
for z, hh in ((.2, .72), (1.08, .76)):
    box(dx, B - .095, TOP + z, .56, .015, hh, mat('#7cc0ea', .6), .006)
ball(dx - .33, B - .13, TOP + 1.0, .038, mat('#ffcf3a', .3, .5), sub=3)
# links: Haustuer mit Glas, Garderobe, Schuhbank, Schirmstaender
hx = -3.15
box(hx, B - .02, 0, 1.16, .12, 2.26, tr, .02)
box(hx, B - .07, .01, .96, .07, 2.14, mat('#c23a34', .5, wood=True), .015)
place(lambda: outlook(.56, .74, cross=1, e=.8), hx, B - .13, 1.2)
box(hx, B - .11, .25, .6, .02, .62, mat('#dd5a48', .5), .01)
box(hx, B - .115, .98, .3, .02, .06, mat('#e0a83a', .3, .6), .008); ball(hx + .4, B - .15, 1.0, .04, mat('#ffcf3a', .3, .5), sub=3)
box(hx, .62, 0, .95, .5, .025, mat('#7a5a3a', 1, noise=.4, noise_scale=60), .01); text('HALLO', hx, .6, .027, .2, '#ffe0a0', (0, 0, 0), .001)
gx = -1.72
box(gx, B - .03, 1.62, 1.25, .06, .14, mat('#8a4b2d', wood=True), .02)
for i, c in enumerate(('#3f7fd1', '#ffb52e', '#5db04a')):
    x = gx - .42 + i * .42
    tube([(x, B - .06, 1.68), (x, B - .14, 1.66), (x, B - .15, 1.72)], .012, mat('#e0a83a', .3, .7))
    jm = mat(c, .95, noise=.1)
    if i == 1:
        tube([(x + math.sin(t) * .1, B - .13, 1.5 + math.cos(t) * .16) for t in [k / 14 * 6.283 for k in range(14)]], .035, jm, True)
        for s in (-1, 1):
            box(x + s * .06, B - .13, .95, .09, .035, .5, jm, .015)
            for q in range(3):
                box(x + s * .06, B - .133, 1.0 + q * .13, .092, .036, .05, '#fff3dc', .01)
    else:
        ball(x, B - .14, 1.26, .3, jm, scale=(.55, .34, 1.2), lumpy=.1)
        for s in (-1, 1):
            o = ball(x + s * .17, B - .15, 1.24, .23, jm, scale=(.28, .34, 1.25)); o.rotation_euler = (0, s * -.1, 0)
        ball(x, B - .19, 1.55, .09, jm, scale=(1.1, .6, .6)); box(x, B - .25, 1.02, .012, .01, .46, '#fff3dc', 0)
box(gx, B - .22, .36, 1.25, .36, .05, st, .015); box(gx, B - .22, .1, 1.2, .33, .03, st, .01)
for x in (gx - .58, gx + .58):
    box(x, B - .22, 0, .05, .34, .37, st, .01)
for i, (c, z) in enumerate((('#e23b30', .13), ('#3f7fd1', .13), ('#ffb52e', .13), ('#8a5fd0', .41))):
    for s in (0, .1):
        ball(gx - .45 + i * .27 + s, B - .26, z + .045, .068, mat(c, .6), scale=(.62, 1.4, .68), sub=3)
box(gx - .3, B - .22, .41, .4, .3, .05, mat('#ff8a5a', .95), .025)
cyl(-2.47, B - .2, 0, .11, .42, mat('#3f8f88', .4), r2=.13)
for a, c in ((-6, '#e23b30'), (8, '#ffcf3a')):
    cyl(-2.47 + a * .004, B - .2, .2, .035, .55, mat(c), rot=(0, a, 0), r2=.02); tube([(-2.47 + a * .009, B - .2, .74), (-2.47 + a * .011, B - .2, .86), (-2.42 + a * .013, B - .2, .9), (-2.39 + a * .012, B - .2, .85)], .013, '#8a4b2d')
# Laeufer unten, Pflanze, Pendellampe
box(-2.0, -.75, .0, 2.9, .9, .02, mat('#3f8f88', 1, noise=.14, noise_scale=20), .008)
box(-2.0, -.75, .003, 2.66, .7, .02, mat('#ffe0a0', 1, noise=.1), .008); box(-2.0, -.75, .006, 2.5, .56, .02, mat('#3f8f88', 1, noise=.14, noise_scale=20), .008)
for i in range(5):
    prism([(-.17, 0), (0, .17), (.17, 0), (0, -.17)], .02, mat('#ffb03a', 1), (-3.0 + i * .5, -.75, .019), (90, 0, 0))
cyl(-1.75, -.1 + .2, 3.05, .3, .26, mat('#ffe2a0', emit=1.1), r2=.17); tube([(-1.75, .1, 3.3), (-1.75, .1, H)], .012, '#5a3a22')
plant(3.75, .72, 1.0, '#3f7fd1')
for o in list(bpy.context.scene.objects)[-10:]:
    o.location.z += TOP
# Gelaender vorn (fg)
old = set(o.name for o in bpy.data.objects)
rw, bl_ = mat('#a5602c', .4, wood=True), mat('#fff3dc', .5)
def newel(x, z, h=1.12):
    box(x, YF + .03, z, .12, .12, h, rw, .02); box(x, YF + .03, z + h, .16, .16, .04, rw, .012); ball(x, YF + .03, z + h + .1, .075, rw, sub=3)
newel(SX - .06, 0, 1.12)
newel(LX + .06, TOP, .98)
for i in range(1, N):
    for f in (.22, .72):
        x = SX + (i - 1 + f) * RUN
        cyl(x, YF + .03, i * RISE, .02, .9 + (f - .5) * RISE - .04, bl_, seg=12)
        ball(x, YF + .03, i * RISE + .42, .034, bl_, sub=2)
tube([(SX - .06, YF + .03, 1.02), (LX + .06, YF + .03, TOP + .92)], .042, rw)
x = LX + .22
while x < W / 2:
    cyl(x, YF + .03, TOP, .02, .88, bl_, seg=12); ball(x, YF + .03, TOP + .42, .034, bl_, sub=2)
    x += .15
tube([(LX + .06, YF + .03, TOP + .92), (W / 2, YF + .03, TOP + .92)], .042, rw)
fg = [o for o in bpy.data.objects if o.name not in old]
light_room(sun=(50, 0, -36), power=2.3, ambient=.55, fill=60, h=4.4, y=-1.5)
point(-1.75, -.1, 2.95, 22)
camera((-.1, -6.3, 1.78), (-.1, 1, 1.72), 29)
A = {'oben': (LX + .75, YF + .55, TOP), 'mitte': (tread(5)[0], YF + .55, tread(5)[1]), 'unten': (-1.25, -.35, 0), 'links': (-2.6, -.4, 0), 'vorne': (.6, -.75, 0), 'vornerechts': (2.4, -.7, 0)}
for i in range(1, N):
    A['stufe%d' % i] = (tread(i)[0], YF + .55, tread(i)[1])
render('treppe', 'a', A, fg=fg, exposure=.02)
