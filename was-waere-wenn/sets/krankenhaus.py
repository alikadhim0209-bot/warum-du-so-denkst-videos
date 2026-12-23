"""Krankenhaus um 1980 (Rueckblende). Ansicht a: Krankensaal mit Metallbetten, Vorhang, hohen Fenstern."""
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


W, D, H = 7.4, 5.4, 3.5
B = D / 2
F = 'Baloo2-ExtraBold.ttf'


def metallbett(offen=False):
    """Kopfende an der Wand (+y), Laenge 2.0, Breite .95, Matratze .58"""
    m = mat('#f6f0dc', .35, .1)
    br = mat('#d8a94a', .3, .6)
    for y, h in ((.98, 1.18), (-.98, .88)):
        tube([(-.47, y, 0), (-.47, y, h - .12), (-.44, y, h - .04), (-.36, y, h), (.36, y, h), (.44, y, h - .04), (.47, y, h - .12), (.47, y, 0)], .026, m)
        tube([(-.47, y, .42), (.47, y, .42)], .02, m)
        for i in range(5):
            tube([(-.3 + i * .15, y, .42), (-.3 + i * .15, y, h)], .012, m)
        for s in (-1, 1):
            ball(s * .47, y, h - .08, .036, br, sub=3); cyl(s * .47, y, 0, .04, .05, '#4a4f60')
    for s in (-1, 1):
        box(s * .45, 0, .36, .04, 1.94, .07, m, .012)
    box(0, 0, .4, .9, 1.9, .2, mat('#fdf6e4', .95), .07)
    # Decke: hellgruen mit Umschlag, bei offen zurueckgeschlagen
    dk, um = mat('#86c0a0', .98, noise=.1, noise_scale=14), mat('#fffaee', .95)
    if offen:
        box(.0, -.46, .43, .99, .98, .2, dk, .085); o = box(.06, .06, .53, .96, .42, .15, um, .07, 7)
        box(.03, -.02, .578, .97, .3, .11, dk, .05, 7)
    else:
        box(0, -.2, .43, .99, 1.5, .2, dk, .085); box(0, .42, .445, 1.0, .3, .2, um, .085)
    for i in range(2):
        box(0, -.72 + i * .1, .432, .995, .035, .204, '#f0e6b0', .015)
    o = box(0, .72, .56, .7, .42, .17, mat('#fffdf2', .95), .08); o.rotation_euler = (math.radians(14), 0, 0)
    # Krankenblatt am Fussende
    box(0, -1.015, .5, .26, .015, .32, mat('#b8763a', wood=True), .006); box(0, -1.026, .52, .22, .006, .26, '#fffaf0', 0); box(0, -1.03, .79, .08, .02, .03, mat('#cfd6e0', .3, .6), .005)
    tube([(-.09 + i * .03, -1.031, .6 + [.02, .06, .04, .11, .07, .09, .05][i]) for i in range(7)], .004, '#e23b30')


def nachttisch(blumen=True):
    m = mat('#f1e6c4', .5)
    box(0, 0, .08, .44, .4, .62, m, .025); box(0, -.205, .5, .36, .02, .15, mat('#a9d3b4', .6), .01); box(0, -.205, .13, .36, .02, .33, mat('#a9d3b4', .6), .01)
    for z in (.575, .32):
        ball(0, -.225, z, .018, mat('#d8a94a', .3, .6), sub=2)
    box(0, 0, .7, .48, .44, .03, mat('#c98746', .5, wood=True), .01)
    for x in (-.18, .18):
        cyl(x, -.15, 0, .02, .09, '#4a4f60')
    if blumen:
        cyl(-.09, .05, .73, .045, .16, mat('#59a5d8', .3), r2=.06, bevel=.008)
        for i, c in enumerate(('#ff7a6a', '#ffd23e', '#ff9fc0', '#ffffff', '#ff7a6a')):
            a = i * 1.26
            x, y, z = -.09 + math.cos(a) * .08, .05 + math.sin(a) * .06, 1.02 + (i % 2) * .06
            tube([(-.09, .05, .86), (x, y, z)], .006, '#4d9a3a')
            for q in range(6):
                ball(x + math.cos(q * 1.05) * .03, y - .012, z + math.sin(q * 1.05) * .03, .02, mat(c), sub=2)
            ball(x, y - .025, z, .016, mat('#ffb52e'), sub=2)
        cyl(.12, -.02, .73, .032, .1, mat('#cfeaf2', .15), bevel=.004)
    else:
        # altes Radio
        box(0, .02, .73, .36, .16, .22, mat('#a5602c', .4, wood=True), .025); box(-.06, -.064, .76, .2, .01, .15, mat('#f0d79a', .9, noise=.3, noise_scale=80), .004)
        for z in (.79, .87):
            cyl(.11, -.068, z, .022, .02, mat('#fff3dc'), rot=(90, 0, 0)).location.z = z
        tube([(.14, .05, .95), (.24, .05, 1.2)], .005, mat('#cfd6e0', .3, .6))


reset(31)
room(W, D, H, wall='#f3e3b4', floor='#cdbf95', wall2='#9ccbaa', planks=False, skirting='#fbf4e0')
ceiling(W, D, H, '#faf0d2')
tiles(-W / 2, W / 2, -3, B, .45, '#efe2b8', '#a9c9a4', '#b3a878', .006, .22)
# hohe Fenster hinten mit Vorhaengen
for x in (-1.45, 1.35):
    place(lambda: (outlook(1.15, 1.85, cross=2, frame='#fbf4e0', e=.8), box(0, -.055, 1.5, 1.1, .05, .05, '#fbf4e0', .01), tube([(-.95, -.14, 2.0), (.95, -.14, 2.0)], .02, mat('#d8a94a', .3, .6)),
                   curtain(-.98, -.58, -.12, 2.0, mat('#f0b98a', .95), 5, .035, -.14), curtain(.58, .98, -.12, 2.0, mat('#f0b98a', .95), 5, .035, -.14)), x, B - .01, 1.28)
# Betten
place(lambda: metallbett(True), -1.45, 1.55, 0)
place(lambda: metallbett(False), 1.35, 1.55, 0)
place(lambda: metallbett(False), 3.05, 1.55, 0)
place(lambda: nachttisch(True), -.55, B - .32, 0)
place(lambda: nachttisch(False), 2.2, B - .32, 0)
# Heizkoerper in der Mitte, darueber Uhr und Bild
for i in range(8):
    cyl(.02 + i * .085, B - .1, .16, .036, .66, mat('#fbf0d0', .4), bevel=.016, seg=14)
box(.32, B - .1, .14, .72, .07, .04, '#fbf0d0', .01); tube([(.68, B - .1, .2), (.78, B - .06, .2), (.78, B - .06, 0)], .016, '#fbf0d0')
clock(-.05, B, 2.62, .24, '#7a9a86')
box(-.05, B - .02, 1.45, .56, .035, .72, mat('#c98746', wood=True), .012); box(-.05, B - .042, 1.49, .48, .01, .64, mat('#e8d9a8'), 0)
box(-.05, B - .05, 1.72, .07, .006, .28, mat('#d8463c'), .002); box(-.05, B - .0515, 1.825, .28, .006, .07, mat('#d8463c'), .002); text('RUHE', -.05, B - .05, 1.6, .13, '#3f6f58', extrude=.002)
# Trennvorhang links an Schiene
tube([(-2.75, B - .02, 2.45), (-2.75, .35, 2.45)], .02, mat('#cfd6e0', .3, .6)); 
for y in (B - .1, .4):
    tube([(-2.75, y, 2.45), (-2.75, y, H)], .012, mat('#cfd6e0', .3, .6))
place(lambda: curtain(-.78, .78, .22, 2.42, mat('#8fc4b4', .95, noise=.06), 9, .055), -2.75, 1.62, 0, 90)
# Bett hinter dem Vorhang
place(lambda: metallbett(False), -3.42, 1.55, 0)
# Pendelleuchten
for x in (-1.5, 1.5):
    tube([(x, 1.0, 3.12), (x, 1.0, H)], .012, '#5a6a62'); cyl(x, 1.0, 2.98, .26, .15, mat('#5f9a80', .4), r2=.07); ball(x, 1.0, 2.97, .1, mat('#fff1c4', emit=1.6), sub=3)
# Infusionsstaender neben dem Hauptbett, Stuhl, Wagen
sx, sy = -2.15, 1.0
for a in range(4):
    t = a * 1.571 + .4
    tube([(sx, sy, .1), (sx + math.cos(t) * .2, sy + math.sin(t) * .2, .06)], .014, mat('#cfd6e0', .3, .6)); ball(sx + math.cos(t) * .2, sy + math.sin(t) * .2, .032, .03, '#4a4f60', sub=2)
tube([(sx, sy, .08), (sx, sy, 1.95)], .013, mat('#cfd6e0', .3, .6)); tube([(sx - .13, sy, 1.9), (sx - .13, sy, 1.95), (sx + .13, sy, 1.95), (sx + .13, sy, 1.9)], .01, mat('#cfd6e0', .3, .6))
cyl(sx + .13, sy, 1.6, .055, .22, mat('#d8f0f0', .15), bevel=.015); cyl(sx + .13, sy, 1.82, .025, .05, mat('#e0a040', .5)); cyl(sx + .13, sy, 1.605, .05, .12, mat('#f5d98a', .2))
tube([(sx + .13, sy, 1.6), (sx + .12, sy, 1.2), (sx + .25, sy + .1, .9), (sx + .33, sy + .2, .72)], .006, '#f5e6b8')
def wagen():
    m = mat('#e6ece8', .3, .3)
    for x in (-.36, .36):
        for y in (-.2, .2):
            tube([(x, y, .08), (x, y, .86)], .015, m); ball(x, y, .045, .045, '#4a4f60', sub=2)
    for z in (.25, .8):
        box(0, 0, z, .78, .46, .025, m, .008)
    tube([(-.36, -.2, .86), (-.46, -.2, .92), (-.46, .2, .92), (-.36, .2, .86)], .015, m)
    for i, c in enumerate(('#b0643a', '#59a5d8', '#7cb07a', '#e0a83a')):
        cyl(-.27 + i * .11, .08, .825, .038, .13, mat(c, .25), bevel=.008); cyl(-.27 + i * .11, .08, .955, .02, .035, '#fff6e0')
    box(.16, -.07, .825, .3, .2, .03, mat('#d3dcd8', .25, .5), .01); box(.12, -.07, .85, .12, .1, .05, '#ffffff', .02)
    for i in range(3):
        box(-.08, 0, .275 + i * .06, .46, .34, .055, mat(['#fffaee', '#a9d3b4', '#fffaee'][i], .95), .022)
place(wagen, 2.62, -.05, 0, -14)
def stuhl():
    wd = mat('#b8703a', .5, wood=True)
    for x in (-.17, .17):
        box(x, -.17, 0, .035, .035, .44, wd, .008); box(x, .17, 0, .035, .035, .9, wd, .008)
    box(0, 0, .43, .42, .4, .035, wd, .014)
    for z in (.6, .76):
        box(0, .17, z, .34, .025, .08, wd, .01)
place(stuhl, -2.35, .1, 0, 118)
light_room(sun=(54, 0, 36), power=1.5, ambient=.6, fill=48, h=3.3, y=0)
sunpatch([(-1.9, 1.0, -.7, 3.2), (.1, 1.0, 1.3, 3.2)], -W / 2, 3.6, 35, '#ffdf9a', slant=.05, lim=W / 2 - .25)
camera((0, -4.45, 1.5), (0, 1, 1.42), 29)
render('krankenhaus', 'a', {'bett': (-.75, .2, 0), 'bettkante': (-.95, 1.1, .6), 'schwester': (.75, .2, 0), 'mitte': (0, .1, 0), 'links': (-1.6, 0, 0), 'rechts': (1.6, .0, 0)}, exposure=-.05)
