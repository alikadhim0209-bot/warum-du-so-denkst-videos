"""Zimmer von DU (14) in Obernicken (Folge 3). Ansichten: a = Tag, b = Abend. Masse und Anker: sets/fahrten/e3b_zimmer.py."""
from bl import *
import bl
from mathutils import Matrix, noise as mnoise


# ---------- Helfer (kopiert aus kinderzimmer.py / opazimmer.py) ----------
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


def books(x, y, z, n, dx=.05, cols=('#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#f4efe2', '#8a5fd0', '#f08aa8'), h=(.2, .28), d=.17):
    for i in range(n):
        w = random.uniform(.6, 1) * dx
        o = box(x + dx / 2, y, z, w * .95, d, random.uniform(*h), random.choice(cols), .006)
        if i == n - 1 and n > 4:
            o.rotation_euler = (0, math.radians(-9), 0)
            o.location.x += .025
        x += w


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


def noshadow(o):
    o.visible_shadow = False
    o.visible_diffuse = False
    return o


def woodv(c, rough=.62):
    m = mat(c, rough + .001, wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1)
    return m


def schuh(c='#6b3a1c'):
    m = mat(c, .3)
    ball(0, -.05, .045, .06, m, (.75, 1.4, .75), sub=3)
    box(0, .07, .01, .085, .13, .1, m, .03)
    box(0, -.02, 0, .09, .25, .022, '#2f2018', .01)


def pantoffel():
    ball(0, -.02, .04, .075, mat('#4f8fc0', .95, noise=.15, noise_scale=20), (.75, 1.15, .62), sub=3)
    o = cyl(0, .06, 0, 1, .025, mat('#f0c878', .95), seg=24); o.scale = (.058, .12, 1)


# ================= Masse =================
RW, B, H, VY = 3.8, 2.4, 2.8, -3.4                    # halbe Breite, Rueckwand y, Hoehe, vierte Wand y
BX, BW, BY0, BY1 = -2.55, 1.76, .2, 2.32              # Bett: Mitte x, Breite, Fussende y, Kopfende y
SX, SW, SF, SR, SB, SH = 1.75, 2.6, 1.38, 2.36, .12, 2.3   # Schrank: Mitte x, Breite, Front y, Rueckseite y, Boden, Hoehe
SY, SD = (SF + SR) / 2, SR - SF
PL, PR = .88, 2.62                                    # Pfosten der Regaltuerme; dazwischen 1,70 m frei
FZ = (.56, 1.0, 1.44, 1.87)                           # Oberkanten: Turmfaecher 1-3, Hutfach (ganze Breite)
STZ, STY = 1.76, 1.9                                  # Kleiderstange
TY = -.95                                             # Tuermitte an der rechten Wand
LILA, LILA2, LEISTE = '#a294d0', '#6f62ab', '#fbeed8'


# ================= Raum =================
def raum(night):
    global WM, LM
    WM, LM = mat(LILA, noise=.05, noise_scale=1.5), mat(LILA2, noise=.05)
    tr = mat(LEISTE, .6)
    ym, dy = (B + VY) / 2, B - VY
    box(0, B + .1, 0, 2 * RW + .4, .2, H, WM, 0)
    box(0, B - .012, 0, 2 * RW, .025, .95, LM, 0); box(0, B - .03, .95, 2 * RW, .05, .06, tr, .012); box(0, B - .03, 0, 2 * RW, .06, .13, tr, .012)
    for s in (-1, 1):
        noshadow(box(s * (RW + .1), ym, 0, .2, dy + .4, H, WM, 0))
        box(s * (RW - .012), ym, 0, .025, dy, .95, LM, 0); box(s * (RW - .03), ym, .95, .05, dy, .06, tr, .012); box(s * (RW - .03), ym, 0, .06, dy, .13, tr, .012)
    dots(-RW + .1, RW, 1.15, H - .15, .3, B - .003, '#c3b8e6', .022)
    for s in (-1, 1):
        place(lambda: dots(-dy / 2 + .1, dy / 2 - .05, 1.15, H - .15, .3, 0, '#c3b8e6', .022), s * (RW - .003), ym, 0, -90 * s)
    n = 26
    for i in range(n):
        c = random.choice(('#cf9a62', '#c58f58', '#d6a36c', '#c99560'))
        box(-RW + (i + .5) * 2 * RW / n, ym, -.1, 2 * RW / n - .008, dy + .4, .1, mat(c, .7, wood=True), .004)
    box(0, ym, -.16, 2 * RW, dy + .4, .08, '#5a3a22', 0)
    place(lambda: ceiling(2 * RW, dy, H, '#e9e2f4', LEISTE), 0, ym)

    def tuer():
        dm = mat('#f0dcb4', .6)
        for x in (-.5, .5):
            box(x, -.02, 0, .1, .1, 2.13, tr, .012)
        box(0, -.02, 2.08, 1.1, .1, .1, tr, .012)
        box(0, -.02, .01, .92, .05, 2.07, dm, .01)
        for z, q in ((.2, .7), (1.05, .85)):
            box(0, -.048, z, .64, .014, q, mat('#e2c793', .6), .006)
        ball(-.38, -.09, 1.0, .035, BRASS, sub=3)
        for x, c in ((-.12, '#e8553c'), (.16, '#3f7fd1')):              # Haken mit Jacke und Turnbeutel
            ball(x, -.07, 1.8, .018, BRASS, sub=2)
        prism([(-.17, 0), (.17, 0), (.21, -.5), (-.21, -.5)], .1, mat('#e8553c', .95, noise=.1), (-.1, -.12, 1.78), bevel=.03)
        ball(.2, -.12, 1.42, .13, mat('#3f7fd1', .95), (1, .6, 1.15), sub=3); tube([(.2, -.12, 1.56), (.16, -.08, 1.8)], .006, '#fff6e0')
    place(tuer, RW - .03, TY, 0, -90)


# ================= Bett =================
def decke(night):
    """Bettdecke als Gitter: zwei Huegel (zwei Schlafplaetze), haengt seitlich und am Fussende ueber. Kariert."""
    hw, y0, y1, zt = BW / 2 + .02, BY0 - .02, 1.74, .6
    nx, ny, over = 66, 46, .3
    me = bpy.data.meshes.new('decke'); bm = bmesh.new(); g = []

    def fall(d):                                       # d = Meter ueber die Kante hinaus -> (seitlich, runter)
        r = .07
        if d <= 0:
            return 0, 0
        a = min(d / r, math.pi / 2)
        return r * math.sin(a) + .02 * max(0, d - r * 1.57), r * (1 - math.cos(a)) + max(0, d - r * math.pi / 2)
    for j in range(ny + 1):
        t = y0 - over + (y1 - y0 + over) * j / ny
        fy, dzy = fall(y0 - t)
        y = max(t, y0) - fy
        R = []
        for i in range(nx + 1):
            s = -(hw + over) + 2 * (hw + over) * i / nx
            fx, dzx = fall(abs(s) - hw)
            x = math.copysign(min(abs(s), hw) + fx, s)
            k = max(0, min(1, (t - y0) / .25)) * max(0, min(1, (y1 + .2 - t) / .5))
            hu = sum(math.exp(-((s - q) / .2) ** 2) for q in (-.42, .42)) * (.11 + .035 * math.exp(-((t - .45) / .16) ** 2)) * k
            n = mnoise.noise(Vector((s * 3.2, t * 2.4, 1.7))) * .022 + (.018 * math.sin(s * 34 + t * 3) if dzx + dzy > .06 else 0)
            z = zt + hu + n * (1 if dzx + dzy < .05 else 0) - max(dzx, dzy)
            R.append(bm.verts.new((BX + x + (n if dzx > .06 else 0), y - (n if dzy > .06 else 0), z)))
        g.append(R)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])); f.smooth = True
            f.material_index = 3 if j >= ny - 4 else (1 if (i // 3) % 2 else 0) + (1 if (j // 3) % 2 else 0)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('Bettdecke', me)
    bpy.context.scene.collection.objects.link(o)
    for c in ('#f3e3c4', '#e39a86', '#c9483f', '#fbf3e0'):
        me.materials.append(mat(c, .97))
    q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = .045; q.offset = 1
    return o


def kissen(x, y, z, sx, sy, sz, m, rx=0, rz=0, name='Kissen'):
    o = ball(x, y, z, 1, m, (sx / 2, sy / 2, sz / 2), sub=4)
    for v in o.data.vertices:                          # bauchiges Viereck statt Ei
        for a in (0, 1):
            v.co[a] = math.copysign(abs(v.co[a]) ** .5, v.co[a])
    o.rotation_euler = (math.radians(rx), 0, math.radians(rz)); o.name = name
    return o


def bett(night):
    global DECKE
    wd, wd2 = mat('#c98746', .55, wood=True), mat('#dba05c', .55, wood=True)
    box(BX, B - .05, 0, BW + .12, .08, 1.12, wd, .03)
    for i in range(6):
        box(BX - .72 + i * .288, B - .1, .55, .25, .03, .48, wd2, .012)
    box(BX, BY0 + .0, .08, BW + .06, .07, .4, wd, .025)
    for s in (-1, 1):
        box(BX + s * (BW / 2 + .01), (BY0 + BY1) / 2, .16, .05, BY1 - BY0, .24, wd, .015)
        for y in (BY0 + .05, BY1 - .1):
            cyl(BX + s * (BW / 2 - .08), y, 0, .04, .2, mat('#8a5630', .6))
    box(BX, (BY0 + BY1) / 2 + .02, .28, BW - .03, BY1 - BY0 - .06, .29, mat('#f6ecd8', .95), .08)
    DECKE = decke(night)
    for s, c in ((-1, '#f7e9c9'), (1, '#f7e9c9')):
        kissen(BX + s * .43, 2.04, .67, .78, .5, .2, mat(c, .96, noise=.05), 24, s * 3)
        for k in (-1, 1):                              # rote Paspel: gehoert dem Ehepaar
            pass


def bettumfeld(night):
    # Nachttisch: Lampe, Brillen, Wasserglas, Wecker
    nx, ny = -1.36, 2.12
    wd = mat('#dba05c', .55, wood=True)
    box(nx, ny, .06, .42, .4, .46, wd, .02); box(nx, ny, .52, .47, .44, .035, mat('#c98746', .5, wood=True), .012)
    for i in range(2):
        box(nx, ny - .205, .1 + i * .2, .36, .025, .18, mat(('#59b8e6', '#ffd23e')[i], .7), .012); ball(nx, ny - .23, .19 + i * .2, .018, LEISTE, sub=2)
    cyl(nx + .08, ny + .06, .555, .075, .03, mat('#e8553c', .5), bevel=.008); cyl(nx + .08, ny + .06, .58, .014, .24, BRASS)
    noshadow(cyl(nx + .08, ny + .06, .8, .15, .2, mat('#ffd98a', .9, emit=1.0 if night else .35), r2=.09))
    cyl(nx - .13, ny - .06, .555, .032, .1, mat('#cfeaf2', .15), r2=.038, bevel=.004)      # Glas
    for d in (0, .075):
        tube([(nx + .02 + d + .03 * math.cos(a * .52), ny - .13, .59 + .03 * math.sin(a * .52)) for a in range(12)], .005, '#3b2f55', True)
    # Hochzeitsbild des Ehepaars, schief ueber DUs Postern
    poster_gitarre(-3.12, 1.5); poster_ball(-1.98, 1.52)
    def rahmen():
        box(0, 0, 0, .5, .05, .4, BRASS, .02); box(0, -.024, .035, .43, .012, .33, '#f3dcb0', 0)
        for x, c in ((-.07, '#2f3550'), (.07, '#fff6ea')):
            prism([(-.07, 0), (.07, 0), (.035, .14), (-.035, .14)], .008, c, (x, -.034, .04)); ball(x, -.034, .215, .04, '#fffaf0', (1, .12, 1), sub=2)
        box(-.07, -.036, .245, .07, .008, .05, '#2f3550', .003)
    L = place(rahmen, -2.55, B - .05, 1.62)
    for o in L:
        o.matrix_basis = Matrix.Translation((-2.55, 0, 1.8)) @ Matrix.Rotation(math.radians(5), 4, 'Y') @ Matrix.Translation((2.55, 0, -1.8)) @ o.matrix_basis
    # Hocker mit gefalteter Kleidung am Fussende links, davor zwei Paar Hausschuhe
    hx, hy = -3.46, -.3
    cyl(hx, hy, .42, .2, .05, mat('#8a4b24', .5, wood=True), bevel=.014)
    for i in range(3):
        a = i * 2.094 + .5
        tube([(hx + .12 * math.cos(a), hy + .12 * math.sin(a), .43), (hx + .18 * math.cos(a), hy + .18 * math.sin(a), 0)], .018, mat('#6b3a1c', .5))
    for i, (c, w) in enumerate((('#5d6b7d', .32), ('#8a5a48', .31), ('#d9c9a4', .29), ('#7a9a86', .28))):
        box(hx, hy, .472 + i * .052, w, w * .85, .05, mat(c, .97, noise=.1, noise_scale=20), .022, i * 3 - 4)
    cyl(hx, hy, .68, .13, .012, mat('#7d8f9c', .95), bevel=.004); cyl(hx, hy, .685, .08, .09, mat('#7d8f9c', .95), r2=.07, bevel=.015); cyl(hx, hy, .69, .082, .025, '#2f3550', r2=.08)
    for x, c, f, s in ((BX - .42, '#6b7f4a', '#e6d3a0', 1.3), (BX + .42, '#c65a7a', '#ffe0e6', 1.12)):
        for d in (-.085, .085):
            place(lambda: pantoffel2(c, f), x + d * s, BY0 - .32, .0, 180 + d * 40, s)


def pantoffel2(c, f):
    ball(0, -.02, .04, .075, mat(c, .95, noise=.15, noise_scale=20), (.75, 1.15, .62), sub=3)
    o = cyl(0, .06, 0, 1, .025, mat(f, .95), seg=24); o.scale = (.058, .12, 1)
    ball(0, -.075, .08, .022, mat(f, .98), sub=2)


def poster_gitarre(x, z):
    y = B
    box(x, y - .008, z, .6, .012, .84, mat('#26356f', .8), .003)
    disc(x, y - .018, z + .5, .24, mat('#ffb03a'))
    o = prism([(-.03, .1), (.03, .1), (.03, .5), (.06, .52), (.05, .62), (-.05, .62), (-.06, .52), (-.03, .5)], .008, mat('#fbeed8'), (x, y - .03, z + .08)); o.rotation_euler = (0, math.radians(22), 0)
    disc(x - .04, y - .034, z + .24, .12, mat('#e8553c')); disc(x + .0, y - .036, z + .36, .085, mat('#e8553c')); disc(x - .02, y - .042, z + .3, .035, mat('#26356f'))


def poster_ball(x, z):
    y = B
    box(x, y - .008, z, .56, .012, .8, mat('#3f9a62', .8), .003)
    for i in range(4):
        box(x, y - .016, z + .05 + i * .2, .56, .004, .1, mat('#54b076', .8), 0)
    disc(x, y - .026, z + .47, .15, mat('#f7f4ec')); 
    for i in range(6):
        a = i * 1.2566; r = 0 if i == 5 else .105
        disc(x + r * math.cos(a), y - .034, z + .47 + r * math.sin(a), .04, mat('#2b2f55'), sx=1)
    text('FC OBERNICKEN', x, y - .03, z + .16, .068, '#fff6e0', extrude=.002)


# ================= Schreibtisch, Fenster =================
def arbeitsplatz(night):
    X = -.5
    place(lambda: (outlook(1.1, 1.12, night, LEISTE, 2, .8 if not night else .6), tube([(-.82, -.14, 1.26), (.82, -.14, 1.26)], .018, mat('#8a5630')),
                   curtain(-.86, -.54, -.2, 1.26, mat('#ff9f5a', .95), 4, .032, -.14), curtain(.54, .86, -.2, 1.26, mat('#ff9f5a', .95), 4, .032, -.14)), X, B - .01, 1.2)
    wd = mat('#e0a358', .5, wood=True)
    ty = 2.07
    box(X, ty, .7, 1.2, .58, .045, wd, .015)
    box(X + .4, ty, 0, .36, .52, .7, mat('#c98746', .6, wood=True), .015); box(X - .56, ty, 0, .045, .52, .7, mat('#c98746', .6, wood=True), .012)
    for i in range(3):
        box(X + .4, ty - .265, .05 + i * .215, .31, .025, .19, mat(('#59b8e6', '#ffd23e', '#ff7a5a')[i], .7), .012); ball(X + .4, ty - .285, .145 + i * .215, .018, LEISTE, sub=2)
    # Hefte, Stifte, Lampe, Schulbuecher, Geodreieck
    box(X - .12, ty - .1, .745, .2, .28, .012, '#3f7fd1', .003, 9); box(X + .1, ty - .08, .745, .2, .28, .01, '#fff6e0', .003, 4)
    for i, c in enumerate(('#e8553c', '#5db04a', '#8a5fd0', '#ffd23e')):
        box(X + .4, ty + .06, .745 + i * .034, .27 - i * .012, .2, .032, mat(c, .7), .005, i * 6 - 8)
    prism([(-.12, 0), (.12, 0), (0, .12)], .005, mat('#8fe0d0', .3), (X - .1, ty - .16, .762), (-88, 0, 12))
    cyl(X + .16, ty + .16, .745, .038, .1, mat('#8a5fd0'), bevel=.006)
    for i, c in enumerate(('#ffd23e', '#e8553c', '#5db04a')):
        cyl(X + .15 + i * .014, ty + .16, .77, .006, .14, mat(c), rot=(0, i * 9 - 9, 0), seg=8)
    r = mat('#59b8e6', .4)
    cyl(X - .46, ty + .1, .745, .08, .025, r, bevel=.008); tube([(X - .46, ty + .1, .76), (X - .52, ty + .12, 1.0), (X - .36, ty + .05, 1.15)], .011, r)
    cyl(X - .33, ty + .02, 1.07, .095, .11, r, r2=.033, rot=(12, 28, 0)); ball(X - .345, ty + .01, 1.075, .04, mat('#fff1b8', emit=4 if night else .5), sub=3)

    def stuhl():
        for t in (.6, 1.86, 3.1, 4.4, 5.6):
            tube([(0, 0, .1), (math.cos(t) * .22, math.sin(t) * .22, .06)], .016, mat('#4a5070', .4)); ball(math.cos(t) * .22, math.sin(t) * .22, .035, .034, '#2b2f55', sub=2)
        cyl(0, 0, .08, .025, .36, mat('#4a5070', .4)); box(0, 0, .43, .42, .4, .07, mat('#5db04a', .9), .035)
        box(0, -.2, .58, .38, .06, .34, mat('#5db04a', .9), .03); box(0, -.19, .4, .05, .03, .3, mat('#4a5070', .4), .008)
    place(stuhl, X - .1, 1.58, 0, 22)

    def ranzen():
        m, m2 = mat('#e8553c', .9, noise=.08), mat('#2f3f86', .9)
        box(0, 0, .0, .34, .2, .42, m, .07, seg=5); box(0, -.11, .05, .27, .07, .2, m2, .03); box(0, -.105, .3, .3, .03, .02, '#ffd23e', .004)
        tube([(-.05, .02, .41), (-.04, .02, .47), (.04, .02, .47), (.05, .02, .41)], .012, m2)
        box(.02, .02, .3, .2, .03, .2, mat('#fff6e0'), .004, 6)
    place(ranzen, -1.32, 1.52, 0, 14)


# ================= Kleiderschrank =================
SCHLICHT = ('#4f8fc0', '#f3c24a', '#5db04a', '#e8553c', '#8a5fd0', '#fbeed8')


def shirt(c, L=.56, k=None):
    """Haengt an der Stange (z = 0 = Stange)."""
    m = mat(c, .95, noise=.1, noise_scale=9)
    tube([(0, 0, .02), (0, 0, -.06), (-.17, 0, -.12)], .006, mat('#c9d3dc', .3, .6)); tube([(0, 0, -.06), (.17, 0, -.12)], .006, mat('#c9d3dc', .3, .6))
    prism([(-.17, -.08 - L), (.17, -.08 - L), (.175, -.26), (.25, -.36), (.31, -.31), (.2, -.1), (.07, -.07), (-.07, -.07), (-.2, -.1), (-.31, -.31), (-.25, -.36), (-.175, -.26)], .07, m, bevel=.02)
    if k:
        box(0, -.037, -.08 - L * .62, .345, .01, .09, mat(k, .95), .003)


def knaeuel(x0, x1, y0, y1, z, c, c2, seed):
    """Zusammengeschobene Decke: Falten laufen quer, Rand faellt weich ab, Streifen am Saum."""
    me = bpy.data.meshes.new('kn'); bm = bmesh.new(); n = 44; g = []
    for j in range(n + 1):
        R = []
        for i in range(n + 1):
            u, v = i / n, j / n
            e = min(1, 6 * min(u, 1 - u)) ** .5 * min(1, 6 * min(v, 1 - v)) ** .5
            q = mnoise.noise(Vector((u * 2.2, v * 1.6, seed)))
            f = .5 + .5 * math.sin((u * 3.1 + q * 1.1 + .25 * math.sin(v * 5 + seed)) * 6.283)
            h = e * (.035 + .075 * f * (.7 + .6 * q) + .035 * (1 - abs(2 * v - 1)))
            w = .035 * mnoise.noise(Vector((v * 4, u * 4, seed + 5)))
            R.append(bm.verts.new((x0 + (x1 - x0) * u + w * (1 if x0 < SX else -1) * (u if x0 < SX else 1 - u), y0 + (y1 - y0) * v + w * .5, z + h)))
        g.append(R)
    for j in range(n):
        for i in range(n):
            f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])); f.smooth = True
            k = (n - i if x0 < SX else i)
            f.material_index = 1 if k in (4, 5, 6, 9, 10) else 0
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('kn', me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat(c, .97)); me.materials.append(mat(c2, .97))
    return o


def schrank(night):
    W1, W2, W3 = '#b5713c', '#94562c', '#cf8f52'
    wv, wh, inn = woodv(W1), mat(W1, .6, wood=True), mat('#b98755', .8, noise=.08, noise_scale=3)
    dk = mat(W2, .55, wood=True)
    box(SX, SR - .015, .06, SW, .03, SH - .06, inn, 0)
    for i in range(9):
        box(SX - SW / 2 + .15 + i * .2875, SR - .034, SB, .01, .01, SH - SB, '#8a5a33', 0)
    for s in (-1, 1):
        box(SX + s * (SW / 2 - .025), SY, 0, .05, SD, SH, wv, .012)
    box(SX, SY, .02, SW - .02, SD - .01, SB - .02, wh, .008); box(SX, SF + .015, .0, SW + .02, .05, SB, dk, .012)
    box(SX, SY, SH - .05, SW, SD, .05, wh, .01); box(SX, SY - .02, SH - .005, SW + .12, SD + .08, .07, dk, .025)
    # Tuerme rechts und links: Pfosten + Boeden (offen, damit man die Tiere von schraeg sieht)
    for x in (PL, PR):
        for y in (SF + .09, SR - .06):
            box(x, y, SB, .035, .05, FZ[3] - .03 - SB, dk, .008)
    for z in FZ[:3]:
        for s in (-1, 1):
            x0, x1 = (SX - SW / 2 + .05, PL + .02) if s < 0 else (PR - .02, SX + SW / 2 - .05)
            box((x0 + x1) / 2, SY + .03, z - .03, x1 - x0, SD - .09, .03, wh, .006); box((x0 + x1) / 2, SF + .07, z - .045, x1 - x0, .02, .045, dk, .006)
    box(SX, SY + .06, FZ[3] - .035, SW - .1, SD - .16, .035, wh, .006); box(SX, SF + .13, FZ[3] - .05, SW - .1, .022, .05, dk, .006)
    tube([(PL, STY, STZ), (PR, STY, STZ)], .017, BRASS)
    for i, (x, c, L, k, a) in enumerate(((1.0, '#4f8fc0', .58, '#fbeed8', 66), (1.13, '#e8553c', .52, None, 74), (1.27, '#f3c24a', .56, '#e8553c', 62),
                                         (2.24, '#5db04a', .54, None, -64), (2.37, '#8a5fd0', .6, '#f3c24a', -72), (2.5, '#5d6b7d', .56, None, -66))):
        place(lambda: shirt(c, L, k), x, STY, STZ, a)
    # Schlafplatz: Matratze, Laken, zerwuehlte Decke, Kissen
    my, mz = SF + .47, SB
    box(SX, my, mz, 1.66, .84, .14, mat('#dfcfae', .95), .05, seg=5); box(SX, my, mz + .015, 1.665, .845, .02, mat('#5f8fd0', .9), .01)
    knaeuel(.93, 1.5, my - .36, my + .34, mz + .135, '#4a7fc4', '#ffe28a', 3)
    knaeuel(2.2, 2.57, my - .38, my + .1, mz + .135, '#4a7fc4', '#ffe28a', 8)
    kissen(SX + .12, SR - .15, mz + .36, .66, .42, .2, mat('#ffd98a', .96, noise=.05), 78, 0)
    kissen(2.38, SR - .2, mz + .24, .42, .34, .16, mat('#ff9f5a', .96), 60, -24)
    # Kram im Schrank (hinten in den Faechern, vorn bleibt Platz fuer Tiere)
    books(SX - SW / 2 + .07, SR - .14, FZ[1], 5, .042, d=.15); books(PR + .06, SR - .14, FZ[2], 5, .042, d=.15)
    for x, z, c, w in ((PL - .17, FZ[0], '#59b8e6', .26), (PR + .17, FZ[0], '#ff7a5a', .26), (PR + .17, FZ[1], '#ffd23e', .24), (PL - .17, FZ[2], '#5db04a', .25)):
        for i in range(2):
            box(x, SR - .17, z + i * .055, w - i * .02, .22, .052, mat(c if i == 0 else LEISTE, .95, noise=.1, noise_scale=20), .02)
    for x, w, h, c in ((.75, .36, .2, '#59b8e6'), (1.42, .4, .24, '#e8b06a'), (2.1, .42, .18, '#ff7a5a'), (2.72, .36, .22, '#5db04a')):
        box(x, SR - .2, FZ[3], w, .28, h, mat(c, .85), .015); box(x, SR - .2, FZ[3] + h - .05, w + .015, .295, .055, mat(LEISTE, .85), .008)
    for x, r in ((PL - .25, 8), (PL - .13, -4)):
        place(lambda: schuh('#e8553c'), x, SF + .3, SB, r)
    box(PR + .17, SF + .42, SB, .26, .34, .22, mat('#e8b06a', .8, noise=.12), .012); box(PR + .17, SF + .24, SB + .08, .12, .006, .06, LEISTE, 0)
    # Postkarten innen an der Rueckwand
    for x, z, c, c2, a in ((1.52, 1.44, '#86ccff', '#ffe28a', -5), (2.02, 1.5, '#ffb38a', '#fff3d6', 4)):
        for y, w, h, q in ((0, .2, .145, LEISTE), (-.006, .175, .12, c)):
            o = box(x, SR - .044 + y, z + (.145 - h) / 2, w, .006, h, q, 0); o.rotation_euler = (0, math.radians(a), 0)
        ball(x + .04, SR - .056, z + .09, .018, c2, (1, .12, 1), sub=2); prism([(-.08, 0), (.08, 0), (.02, .05), (-.03, .03)], .004, c2, (x, SR - .056, z + .02))
    # Lichterkette: Bogen unter dem Hutfach und an den Pfosten herunter
    P = [(PL + .02, SF + .06, .95 + i * .14) for i in range(6)]
    P += [(PL + .02 + (PR - PL - .04) * i / 24, SF + .1, FZ[3] - .07 - .085 * abs(math.sin(i / 24 * math.pi * 3))) for i in range(25)]
    P += [(PR - .02, SF + .06, 1.65 - i * .14) for i in range(6)]
    tube(P, .005, '#3f5a48')
    for i, p in enumerate(P):
        if i % 2 == 0:
            noshadow(ball(p[0], p[1] - .012, p[2] - .022, .021, mat(('#ffcf5e', '#ffa945', '#ffdf90')[i % 3], .4, emit=1.5 if night else .9), (1, 1, 1.25), sub=2))
    # Taschenlampe haengt an der Stange
    tl = mat('#e8553c', .4)
    tube([(SX + .1, STY, STZ), (SX + .1, STY, STZ - .12)], .005, '#fff6e0')
    cyl(SX + .1, STY, STZ - .27, .024, .15, tl, bevel=.005); cyl(SX + .1, STY, STZ - .33, .045, .07, tl, r2=.026, bevel=.004); cyl(SX + .1, STY, STZ - .335, .04, .008, mat('#fff1b8', emit=9 if night else .8))

    # Tueren, weit offen (links 122 Grad, rechts 110 Grad)
    def blatt(d):
        """Band bei x=0, Blatt nach d*x; Innenseite zeigt nach -y."""
        w = SW / 2 - .02
        box(d * w / 2, .02, .1, w, .04, SH - .14, wv, .012)
        for z, h in ((.2, .85), (1.15, .98)):
            box(d * w / 2, -.004, z, w - .18, .012, h, woodv(W3), .008)
        for z in (.35, 1.8):
            cyl(0, .01, z, .016, .12, BRASS, bevel=.004)
        ball(d * (w - .06), .055, 1.1, .028, BRASS, sub=2)

        def zettel(x, z, w_, h_, c, a=0, c2=None):
            o = box(d * x, -.016, z, w_, .006, h_, c, 0); o.rotation_euler = (0, math.radians(a), 0)
            if c2:
                o = box(d * x, -.02, z + h_ * .12, w_ * .8, .005, h_ * .6, c2, 0); o.rotation_euler = (0, math.radians(a), 0)
        if d < 0:                                      # Stundenplan, Sticker, Wimpel
            zettel(.55, 1.42, .42, .5, '#fff6e0')
            box(d * .55, -.021, 1.85, .38, .004, .045, '#e8553c', 0)
            for i in range(5):
                for j in range(5):
                    if (i * 3 + j * 2) % 7:
                        box(d * .55 - .152 + i * .076, -.021, 1.46 + j * .075, .062, .004, .055, ('#59b8e6', '#ffd23e', '#7cc65c', '#f08aa8')[(i + 2 * j) % 4], 0)
            zettel(.95, 1.62, .2, .27, '#ffcf5a', 6, '#ff7a5a'); zettel(.95, 1.27, .22, .16, '#fff6e0', -5, '#86ccff')
            for x, z, r, c in ((.3, .85, .07, '#ffd23e'), (.5, .72, .055, '#e8553c'), (.72, .86, .06, '#59b8e6')):
                disc(d * x, -.018, z, r, mat(c)); disc(d * x, -.024, z, r * .55, mat(LEISTE))
        else:                                          # Haken mit Schal und Beutel, Fotos
            for x in (.35, .62, .89):
                ball(d * x, -.03, 1.68, .02, BRASS, sub=2)
            for i in range(9):
                box(d * .35, -.04, 1.03 + i * .07, .12, .03, .07, mat('#e8553c' if i % 2 else '#fbeed8', .96), .008)
            ball(d * .89, -.09, 1.3, .14, mat('#59b8e6', .95, noise=.1), (1, .55, 1.2), sub=3); tube([(d * .89, -.08, 1.45), (d * .89, -.04, 1.68)], .006, '#fff6e0')
            zettel(.62, 1.2, .24, .19, '#fff6e0', 4, '#a9e0b0'); zettel(.5, 1.82, .26, .2, '#fff6e0', -4, '#ffb38a'); zettel(.84, 1.84, .24, .18, '#fff6e0', 5, '#86ccff')
    place(lambda: blatt(-1), SX - SW / 2 + .02, SF - .035, 0, 58)
    place(lambda: blatt(1), SX + SW / 2 - .02, SF - .035, 0, -70)
    # elf Naepfe in Reihe vor dem Sockel (Luecke in der Mitte zum Ein- und Aussteigen)
    nc = ('#e8553c', '#ffd23e', '#59b8e6', '#5db04a', '#8a5fd0', '#ff9f5a')
    for i in range(11):
        x = .66 + i * .135 if i < 5 else 2.12 + (i - 5) * .135
        r = (.05, .058, .046)[i % 3]
        cyl(x, SF - .12, 0, r, .04, mat(nc[i % 6], .45), r2=r * .86, bevel=.006); cyl(x, SF - .12, .036, r * .7, .006, mat(('#8a5630', '#9fd8ea', '#6fae4a')[i % 3], .6))
    # auf dem Schrank: Koffer des Ehepaars rechts, links frei fuer ein Tier
    kx = 2.35
    box(kx, SY + .1, SH + .065, .7, .45, .24, mat('#a9683a', .6, noise=.1), .04)
    for dx in (-.2, .2):
        box(kx + dx, SY + .1, SH + .065, .04, .46, .245, mat('#6b3a1c', .6), .008)


# ================= Rest =================
def kram(night):
    place(regal, -RW + .2, -1.75, 0, 90)
    place(lambda: rug(0, 0, 1.15, .82, '#ff9f5a', '#fff0c9'), 1.65, .02)
    football(-1.0, -.1, .115)
    # rechte Wand: Poster, Uhr
    place(lambda: clock(0, 0, 0, .17, '#59b8e6'), RW, .1, 2.05, -90)

    def rakete():
        box(0, -.008, 0, .6, .012, .8, mat('#ffcf5a', .8), .003); disc(0, -.018, .42, .2, mat('#ff7a5a')); disc(.0, -.026, .42, .29, mat('#5f4fa0'), .004, 1, .2)
    place(rakete, -RW, .75, 1.35, 90)
    # Schreibkram am Boden: Heft + Stift neben dem Ranzen
    box(-1.02, 1.12, 0, .2, .28, .014, '#5db04a', .003, 24)


def zimmer(night):
    global BRASS
    BRASS = mat('#e2ab3c', .3, .7)
    raum(night); bett(night); bettumfeld(night); arbeitsplatz(night); schrank(night); kram(night)


def vierte_wand():
    """Fuer Blicke nach -y: Wand hinter der Kamera, eingerichtet. Wird in der Fahrtendatei aufgerufen, wirft keine Schatten."""
    alt = set(bpy.data.objects)
    gegenwand(VY, 2 * RW, H, WM, sockel=LM, sockelh=.95, leiste=mat(LEISTE, .6), bilder=[(-.55, 1.55, .5, .62, '#ffcf5a'), (2.75, 1.6, .55, .42, '#8fd0ff')])
    place(lambda: dots(-RW + .1, RW - .1, 1.15, H - .15, .3, 0, '#c3b8e6', .022), 0, VY + .003, 0, 180)
    place(lambda: (box(0, 0, .08, 1.5, .42, .62, mat('#59b8e6', .6), .02), box(0, 0, .7, 1.56, .46, .05, mat('#e0a358', .5, wood=True), .015),
                   [(box(-.49 + i * .49, -.215, .13 + j * .28, .45, .025, .25, mat(('#7cc9ec', '#ffd23e', '#ff9f5a')[(i + j) % 3], .7), .012), ball(-.49 + i * .49, -.24, .26 + j * .28, .018, LEISTE, sub=2)) for i in range(3) for j in range(2)],
                   books(-.7, .02, .75, 8), cyl(.1, 0, .75, .1, .2, mat('#ff7a5a', .5), r2=.13, bevel=.01), ball(.1, 0, 1.08, .17, mat('#4fa04a', .8, noise=.3), lumpy=.4),
                   cyl(.5, 0, .75, .06, .03, '#8a4b2d'), cyl(.5, 0, .78, .014, .08, BRASS), ball(.5, 0, .93, .065, mat('#ffcf3a', .25, .5), (1, 1, 1.15))), 1.55, VY + .27, 0, 180)

    def gitarre():
        m = mat('#e08a3a', .4, wood=True)
        cyl(0, 0, .16, .19, .09, m, rot=(90, 0, 0), bevel=.012).location.z = .2; cyl(0, 0, .42, .145, .09, m, rot=(90, 0, 0), bevel=.012).location.z = .46
        disc(0, -.05, .37, .06, mat('#3b2418')); box(0, -.05, .5, .05, .03, .55, mat('#5a3420', .5), .006); box(0, -.045, 1.05, .08, .03, .14, mat('#3b2418', .5), .01)
    place(gitarre, .35, VY + .16, 0, 180)
    ball(-1.6, VY + .5, .28, .42, mat('#ff7a5a', .95, noise=.1), (1.1, 1, .72), lumpy=.12); ball(-1.6, VY + .3, .55, .3, mat('#ff7a5a', .95, noise=.1), (1.1, .8, .9), lumpy=.12)
    for o in set(bpy.data.objects) - alt:
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def rueckwand_weg():
    """Fuer den Blick aus dem Schrank heraus: Schrankrueckwand und Zimmerwand fuer die Kamera ausblenden (Licht bleibt), Kamera steht dahinter."""
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and min((o.matrix_world @ Vector(c)).y for c in o.bound_box) > 2.24:
            o.visible_camera = False


AA = {'mitte': (.1, -.7, 0), 'links': (-1.0, -.6, 0), 'rechts': (2.6, -.7, 0), 'vorne': (.3, -1.7, 0),
      'schrank': (SX, SF + .4, .27), 'schrank_sitz': (SX, SF + .42, .27), 'schoss': (SX, SF + .2, .5),
      'fach1': (.7, SF + .24, FZ[0]), 'fach2': (.7, SF + .24, FZ[1]), 'fach3': (.7, SF + .24, FZ[2]),
      'fach4': (2.8, SF + .24, FZ[0]), 'fach5': (2.8, SF + .24, FZ[1]), 'fach6': (2.8, SF + .24, FZ[2]),
      'fach7': (1.08, SF + .3, FZ[3]), 'fach8': (2.42, SF + .3, FZ[3]), 'fach9': (SX, SF + .3, FZ[3]), 'fach10': (1.55, STY, STZ + .017), 'fach11': (1.15, SY - .1, SH + .065),
      'vorschrank': (1.65, .1, 0), 'schrankkante': (SX, SF - .3, 0), 'bett_links': (BX - .43, 1.97, .74), 'bett_rechts': (BX + .43, 1.97, .74), 'deckenkante': (BX, 1.74, .68),
      'bettkante': (BX + BW / 2 - .1, 1.0, .62), 'vorbett': (-1.35, .75, 0), 'bettfuss': (BX, -.45, 0), 'tuer': (3.2, TY, 0), 'schreibtisch': (-.55, 1.15, 0), 'fenster': (.05, 1.45, 0)}
CAM = ((.1, -3.3, 1.5), (-.15, 1, 1.05), 23)
_nur = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None


def innenlicht(p):
    """Licht im Schrank, damit man hineinsieht."""
    point(1.35, SF + .16, 1.62, p, '#ffdca4', .12); point(2.15, SF + .16, 1.62, p, '#ffdca4', .12); point(SX, SF + .25, .95, p * .35, '#ffdca4', .2)


# ================= a: Tag =================
if _nur in (None, 'a'):
    reset(11)
    zimmer(False)
    light_room(sun=(50, 0, 26), power=2.1, ambient=.55, fill=46, h=2.75, y=-.6)
    innenlicht(3.2)
    camera(*CAM)
    render('e3b_zimmer', 'a', AA, exposure=.0)
# ================= b: Abend =================
if _nur in (None, 'b'):
    reset(11)
    zimmer(True)
    bl._world('#8f9ce8', '#8f9ce8', .34)
    bl._sun((52, 0, 26), .32, '#9fb0ff', 6)
    area(0, -.8, 2.72, 2.4, 34, '#ffc98a')
    point(-1.28, 2.0, .98, 13, '#ffb45e', .12)
    point(-.85, 1.95, 1.02, 5, '#ffc47a', .08)
    innenlicht(8)
    l = bpy.data.lights.new('taschenlampe', 'SPOT')
    l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = 45, rgb('#ffe9b8')[:3], math.radians(75), .5, .04
    o = bpy.data.objects.new('taschenlampe', l)
    o.location = (SX + .1, STY, STZ - .35)
    o.rotation_euler = (Vector((SX, SF + .15, .3)) - Vector(o.location)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    camera(*CAM)
    render('e3b_zimmer', 'b', AA, exposure=.24)
