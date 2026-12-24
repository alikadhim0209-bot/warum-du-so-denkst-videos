"""Kleine helle Schulbuecherei (Folge 2, Kapitel "null"). Ansicht a.
Raum: x -3.6..3.6, y -2.9..2.7, z 0..2.9. Lesetisch laengs: x -1.7..1.7, y -.05..0.95, Platte z .74. Drei Stuehle dahinter, zwei davor, Sitz z .45."""
from bl import *
import bl
from mathutils import Matrix

reset(5)
W, YV, YH, H = 3.6, -2.9, 2.7, 2.9
_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=0, seg=3):
    _nb[0] += 1
    k = (_nb[0] * 5 % 11) * .00016
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz, m, bevel, rot, seg)


bl.box = box


class cap:
    def __enter__(self):
        self.a = set(o.name for o in bpy.data.objects)
        self.o = []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o.name not in self.a]


def place(f, x=0, y=0, z=0, rot=0, s=1.0):
    """f() baut im Ursprung (Vorderseite -y). rot 90 = schaut nach +x, -90 = nach -x, 180 = nach +y."""
    with cap() as c:
        f()
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in c.o:
        o.matrix_basis = T @ o.matrix_basis
    return c.o


def licht_durch(o):
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return o


def woodv(c, rough=.62):
    m = mat(c, rough + .001, wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1)
    return m


BUNT = ('#e8553c', '#f5a93a', '#ffd04a', '#4da85c', '#3f8fc9', '#7a62c0', '#ea7f9c', '#f4ead2', '#2f9c98', '#c7472f')
BRASS = mat('#e2ab3c', .3, .7)
HOLZ, HOLZ2 = '#d6a05e', '#a9713c'


def buecher(x0, x1, z, hmax, d=.2, seed=0):
    """Eine Buchreihe als ein Netz (Ruecken bei y=0, nach hinten d), mit Luecken, schraegen Buechern und Baendern."""
    R = random.Random(seed)
    me = bpy.data.meshes.new('bu'); bm = bmesh.new()

    def quader(cx, cy, cz, sx, sy, sz, mi, kipp=0, b=.004):
        g = bmesh.ops.create_cube(bm, size=1)
        T = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(kipp, 4, 'Y') @ Matrix.Diagonal((sx, sy, sz, 1))
        bmesh.ops.transform(bm, matrix=T, verts=g['verts'])
        F = set(f for v in g['verts'] for f in v.link_faces)
        for f in F:
            f.material_index = mi
        if b:
            r = bmesh.ops.bevel(bm, geom=list(set(e for f in F for e in f.edges)), offset=b, segments=1, profile=.5, affect='EDGES')
            for f in r['faces']:
                f.material_index = mi
    x, letzte = x0 + .005, -1
    while x < x1 - .05:
        q = R.random()
        if q < .035:                                                          # Luecke
            x += R.uniform(.05, .11); continue
        if q < .08 and x < x1 - .28:                                           # liegender Stapel
            zz = z
            for _ in range(R.randint(2, 4)):
                t = R.uniform(.025, .045)
                quader(x + .12, d / 2 + .01, zz + t / 2, R.uniform(.19, .24), d * .85, t - .002, R.randrange(len(BUNT))); zz += t
            x += .26; continue
        n = R.randint(2, 6) if q < .25 else 1                                       # Reihe gleicher Baende
        c = R.randrange(len(BUNT))
        while c == letzte:
            c = R.randrange(len(BUNT))
        letzte = c
        w, h, dy = R.uniform(.02, .048), hmax * R.uniform(.66, .97), R.uniform(0, .025)
        for _ in range(n):
            if x + w > x1:
                break
            quader(x + w / 2, dy + d / 2, z + h / 2, w - .002, d, h, c)
            if w > .026:
                quader(x + w / 2, dy - .0005, z + h * .78, w - .008, .004, h * .07, 7 if c != 7 else 0, 0, 0)
                if n > 1 or R.random() < .4:
                    quader(x + w / 2, dy - .0005, z + h * .18, w - .008, .004, h * .035, 2 if c not in (1, 2, 7) else 4, 0, 0)
            x += w
        if R.random() < .06 and x < x1 - .1:
            h = hmax * .75; quader(x + .055, d / 2, z + h / 2 * .97, .028, d, h, R.randrange(len(BUNT)), -.2); x += .12
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('bu', me)
    for c in BUNT:
        me.materials.append(mat(c, .7))
    return bl._link(ob)


def regal(w=1.2, h=2.35, d=.32, boeden=6, seed=0, c=HOLZ, deko=True):
    """Hohes Buecherregal, Mitte x=0, Rueckseite y=0."""
    box(0, -.01, 0, w, .02, h, mat(HOLZ2, .8), 0)
    for s in (-1, 1):
        box(s * (w / 2 - .018), -d / 2, 0, .036, d, h, woodv(c), .008)
    box(0, -d / 2 + .015, 0, w - .06, d - .03, .09, mat(HOLZ2, .7), 0)
    ch = (h - .13) / boeden
    for j in range(boeden + 1):
        box(0, -d / 2, .08 + j * ch, w - .02, d - .006, .03, mat(c, .6, wood=True), .006)
    box(0, -d / 2 - .01, h - .02, w + .03, d + .04, .05, mat(HOLZ2, .55, wood=True), .014)
    for j in range(boeden):
        z = .112 + j * ch
        if deko and (j + seed) % 5 == 3:                                          # halbes Fach mit Auslage
            s = 1 if seed % 2 else -1
            buecher(*((-w / 2 + .045, .02) if s > 0 else (-.02, w / 2 - .045)), z, ch - .055, seed=seed * 17 + j).location.y = -d + .06
            x = s * w * .25
            for i, bc in enumerate((BUNT[(seed + j) % 7], BUNT[(seed + j + 3) % 7])):
                o = box(x + (i - .5) * .21, -d + .1, z, .17, .022, min(.24, ch - .07), mat(bc, .6), .004); o.rotation_euler = (math.radians(-12), 0, 0)
                o = ball(x + (i - .5) * .21, -d + .083, z + .13, .04, mat('#fff3dc' if i else '#ffd04a', .7), (1, .12, 1), sub=2)
        else:
            buecher(-w / 2 + .045, w / 2 - .045, z, ch - .055, seed=seed * 17 + j).location.y = -d + .05


# ---------- Raum ----------
WAND, SOCK, LEIST = mat('#f3cf8e', .9, noise=.04, noise_scale=1.3), mat('#7dbba6', .7, noise=.04), mat('#fff3dc', .6)
for i in range(28):
    c = random.choice(('#c98d55', '#c08349', '#d0965e', '#c68a50'))
    _box0(-W + .13 + i * .262, (YV + YH) / 2, -.05, .256, YH - YV + .1, .05, woodv(c, .6), .003)
box(0, (YV + YH) / 2, -.1, 2 * W, YH - YV, .04, '#6b3f22', 0)
box(0, YH + .1, 0, 2 * W + .4, .2, H, WAND, 0); box(0, YH - .02, 0, 2 * W, .05, .12, LEIST, .01)
for s in (-1, 1):
    licht_durch(box(s * (W + .1), (YV + YH) / 2, 0, .2, YH - YV + .4, H, WAND, 0)); licht_durch(box(s * (W - .02), (YV + YH) / 2, 0, .05, YH - YV, .12, LEIST, .01))
licht_durch(box(0, (YV + YH) / 2, H, 2 * W + .4, YH - YV + .4, .06, mat('#fbf0d8', .95), 0))
for y in (-1.4, .6):
    licht_durch(box(0, y, H - .1, 2 * W, .16, .1, mat('#e6c48c', .7, wood=True), .01))


def ausblick(w, h):
    """Fenster (Mitte x=0, Unterkante z=0, Vorderseite -y) mit Aussicht."""
    f, e = '#fffaf0', .5
    for dx in (-w / 2, w / 2):
        box(dx, -.03, -.03, .08, .12, h + .06, f, .015)
    for zz in (-.06, h - .03):
        box(0, -.034, zz, w + .09, .135, .08, f, .015)
    box(0, -.1, -.11, w + .2, .24, .06, f, .015)
    box(0, -.03, 0, w, .01, h, mat('#8fd2ff', emit=e), 0)
    for a, b, p, m, yy in ((.3, .06, w * 3, '#8fcf6a', -.038), (.15, .04, w * 5, '#62b04e', -.05)):
        prism([(-w / 2, 0), (w / 2, 0)] + [(w / 2 - w * i / 14, h * (a + b * math.sin(i / 14 * 5 + p))) for i in range(15)], .004, mat(m, emit=e * .7), (0, yy, 0))
    for i in range(4):
        ball(-w * .2 + i * w * .1, -.038, h * (.74 + .03 * (i % 2)), w * .075, mat('#ffffff', emit=e), (1, .03, 1), sub=3)
    for i in range(3):
        ball(-w * .34 + i * w * .33, -.044, h * (.3 - .03 * (i % 2)), w * .12, mat('#4f9e3e', emit=e * .55), (1, .03, 1.1), lumpy=.15, sub=3)
    box(0, -.06, 0, .05, .05, h, f, .01); box(0, -.06, h * .64, w, .05, .045, f, .01)


# Rueckwand: Regal, Fenster mit Bank, Regal
for i, x in enumerate((-2.98, -1.76, 1.76, 2.98)):
    place(lambda: regal(1.2, 2.35, .32, 6, i + 1), x, YH - .01)
place(lambda: ausblick(1.9, 1.35), 0, YH - .015, 1.0)
for s in (-1, 1):                                                                       # Vorhaenge
    for i in range(4):
        cyl(s * (1.06 - i * .055), YH - .13 - .02 * (i % 2), .72, .04, 1.72, mat('#ea7f5a' if i % 2 else '#f0926c', .95), r2=.034, seg=16)
tube([(-1.13, YH - .13, 2.46), (1.13, YH - .13, 2.46)], .018, woodv(HOLZ2))
box(0, YH - .25, 0, 2.2, .46, .4, mat('#7dbba6', .6), .012); box(0, YH - .26, .4, 2.22, .48, .035, mat(HOLZ, .5, wood=True), .01)     # Fensterbank zum Lesen
for i in range(4):
    box(-.82 + i * .547, YH - .49, .05, .5, .02, .31, mat('#94cdb8', .6), .008)
for x, c, r in ((-.7, '#ffd04a', 8), (.72, '#3f8fc9', -10)):
    o = box(x, YH - .16, .46, .42, .14, .36, mat(c, .95, noise=.08), .06, r, seg=5); o.rotation_euler = (math.radians(-16), 0, math.radians(r))
for i, c in enumerate(('#e8553c', '#f4ead2', '#4da85c')):
    box(.12, YH - .3, .436 + i * .042, .26 - i * .02, .2, .04, mat(c, .7), .006, i * 9 - 6)
# Linke Wand: Regale
for i, y in enumerate((1.62, .38, -.86)):
    place(lambda: regal(1.2, 2.35, .32, 6, i + 6), -W + .01, y, 0, 90)
# Leiter an der Schiene (linke Regale)
tube([(-3.24, 2.2, 2.2), (-3.24, -1.44, 2.2)], .014, BRASS)
for y in (-.36, .02):
    tube([(-2.9, y, 0), (-3.24, y, 2.22)], .024, woodv('#c5673c'))
for i in range(7):
    k = .11 + i * .13
    tube([(-2.9 - .34 * k, -.36, 2.22 * k), (-2.9 - .34 * k, .02, 2.22 * k)], .018, mat('#c5673c', .6))
# Rechte Wand: Fenster und niedriges Regal
for y in (1.35, -.75):
    place(lambda: ausblick(1.5, 1.35), W - .015, y, 1.15, -90)
for i, y in enumerate((1.55, .3, -.95)):
    place(lambda: regal(1.22, .92, .32, 2, i + 21, deko=False), W - .01, y, 0, -90)
place(lambda: plant(0, 0, .55, '#e8553c'), W - .2, .32, .95, 0, .8)
for i, (y, c) in enumerate(((1.75, '#3f8fc9'), (1.35, '#ffd04a'), (-.7, '#4da85c'), (-1.15, '#ea7f9c'))):
    o = box(W - .17, y, .955, .2, .025, .26, mat(c, .6), .004, -90); o.rotation_euler = (math.radians(-10), 0, math.radians(-90)); ball(W - .19, y, 1.1, .045, '#fff3dc', (.12, 1, 1), sub=2)
plant(3.2, 2.05, 1.25, '#4f8fb8')
# Teppich
rug(0, .45, 2.75, 1.6, c='#4f9fa8', c2='#f3d9a0')


# ---------- Lesetisch ----------
TX, TY, TL, TB, TZ = 0, .45, 3.4, 1.0, .74


def tisch():
    box(0, 0, TZ - .05, TL, TB, .05, mat('#c98746', .45, wood=True), .018)
    box(0, 0, TZ - .13, TL - .2, TB - .2, .085, mat(HOLZ2, .6, wood=True), .006)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(sx * (TL / 2 - .13), sy * (TB / 2 - .13), 0, .035, TZ - .05, mat(HOLZ2, .55), r2=.05, seg=20)
    for x in (-.85, .85):                                                        # Leselampen
        cyl(x, 0, TZ, .1, .025, BRASS, r2=.08, bevel=.006); cyl(x, 0, TZ + .02, .012, .3, BRASS, seg=14)
        o = cyl(x, 0, TZ + .27, .1, .3, mat('#2f9c78', .3, emit=.12), rot=(0, 90, 0), seg=28); o.scale = (.62, 1, 1); o.location.z = TZ + .335
        o = box(x, 0, TZ + .285, .27, .15, .012, mat('#fff0c0', .5, emit=1.2), .005)
        ball(x, 0, TZ + .41, .014, BRASS, sub=2)


def offen(c='#e8553c'):
    """Aufgeschlagenes Buch."""
    box(0, 0, 0, .36, .25, .012, mat(c, .7), .004)
    for s in (-1, 1):
        prism([(0, .012), (s * .17, .012), (s * .17, .02), (s * .09, .036), (s * .02, .03), (0, .018)], .23, mat('#fff8e6', .9))
        for i in range(5):
            o = box(s * .088, .07 - i * .035, .037 - .0, .12, .006, .0015, mat('#b9b0a4', .9), 0); o.rotation_euler = (0, s * .05, 0)


def stapel(n, seed):
    R = random.Random(seed); z = 0
    for i in range(n):
        t = R.uniform(.028, .05); box(R.uniform(-.015, .015), 0, z, R.uniform(.2, .26), .18, t, mat(BUNT[(seed + i * 3) % 7], .7), .006, R.uniform(-14, 14)); z += t


def stuhl(c='#3f8fc9'):
    """Sitz z .45, Lehne bei +y (man sitzt mit Blick nach -y)."""
    m = mat(c, .5)
    box(0, 0, .415, .42, .4, .035, m, .015, seg=4); box(0, .2, .62, .4, .03, .24, m, .014, seg=4)
    for s in (-1, 1):
        tube([(s * .17, -.17, 0), (s * .17, -.15, .42)], .014, mat('#5a6078', .4, .5)); tube([(s * .18, .2, 0), (s * .17, .17, .42), (s * .17, .205, .8)], .014, mat('#5a6078', .4, .5))


with cap() as TISCH:
    place(tisch, TX, TY)
    place(offen, -1.15, TY + .2, TZ, 176); place(lambda: offen('#3f8fc9'), .35, TY + .22, TZ, 188); place(lambda: offen('#4da85c'), -.45, TY - .26, TZ, -8)
    place(lambda: stapel(4, 3), 1.35, TY + .12, TZ, 10); place(lambda: stapel(2, 1), -.3, TY + .25, TZ, -12); place(lambda: stapel(3, 5), .95, TY - .28, TZ, 20)
    cyl(1.32, TY - .25, TZ, .035, .1, mat('#ffd04a', .5), r2=.04)
    for i, c in enumerate(('#e8553c', '#3f8fc9', '#4da85c')):
        o = cyl(1.31 + i * .012, TY - .25, TZ + .03, .005, .17, mat(c, .5), seg=8); o.rotation_euler = (.12 * (i - 1), .14 * (i - 1), 0)
SP = [(-1.15, 1.2), (0, 1.2), (1.15, 1.2), (-.62, -.32), (.62, -.32)]
STUEHLE = [place(lambda: stuhl(('#e8553c', '#ffbf3a', '#4da85c', '#3f8fc9', '#7a62c0')[i]), x, y, 0, (4, -3, -5, 184, 176)[i]) for i, (x, y) in enumerate(SP)]

# ---------- vierte Wand: Ausleihe, Tuer, Plakate ----------
with cap() as VORN:
    box(0, YV - .1, 0, 2 * W + .4, .2, H, WAND, 0); box(0, YV + .02, 0, 2 * W, .05, .12, LEIST, .01)
    box(2.2, YV + .03, 0, 1.06, .08, 2.14, LEIST, .01); box(2.2, YV + .06, 0, .9, .05, 2.05, mat('#4f8fb8', .5), .01); box(2.2, YV + .09, 1.1, .5, .02, .75, mat('#cfe9f0', .3), .01); ball(1.85, YV + .13, 1.03, .035, BRASS, sub=3)
    place(lambda: regal(1.2, 2.35, .32, 6, 31), -2.9, YV + .01, 0, 180); place(lambda: regal(1.2, 2.35, .32, 6, 32), -1.68, YV + .01, 0, 180)
    box(.35, YV + .02, 1.25, 1.3, .035, .85, mat(HOLZ2, .6, wood=True), .012)
    for i, (x, z, c, d) in enumerate(((-.1, 1.36, '#8fd0ff', '#ffd04a'), (.35, 1.32, '#fff3dc', '#e8553c'), (.78, 1.38, '#ffd0a8', '#4da85c'))):
        box(x, YV + .045, z, .34, .01, .5, c, .002); ball(x, YV + .053, z + .27, .1, d, (1, .08, 1), sub=2)
    box(.4, YV + .42, 0, 1.5, .4, .9, mat('#7dbba6', .6), .015); box(.4, YV + .42, .9, 1.58, .48, .04, mat(HOLZ, .5, wood=True), .012)
    place(lambda: stapel(5, 2), .85, YV + .42, .94, 10); place(lambda: stapel(3, 4), -.1, YV + .42, .94, -20)
for o in VORN.o:
    licht_durch(o)

# ---------- Licht ----------
light_room(sun=(50, 0, -34), power=2.2, ambient=.5, fill=46, h=2.8, y=0)
area(W - .2, .4, 1.9, 1.6, 30, '#e4f2ff', rot=(0, 75, 0))
for x in (-.85, .85):
    point(TX + x, TY, TZ + .22, 2.2, '#ffe0a0', .06)

A = {'mitte': (0, -1.2, 0), 'tisch': (0, .45, TZ), 'vorn': (0, -1.0, 0), 'regal': (-2.3, 1.75, 0), 'fenster': (0, 1.75, 0), 'tuer': (2.2, YV + .45, 0), 'links': (-2.3, -.4, 0), 'rechts': (2.4, -.2, 0), 'tresen': (.4, YV + .95, 0)}
for i, (x, y) in enumerate(SP):
    A['platz%d' % (i + 1)] = (x, y - (.0 if i < 3 else -.0), 0)
camera((-2.55, -2.2, 1.55), (.2, .8, .98), 27)
render('e2c_buecherei', 'a', A, exposure=.02)
