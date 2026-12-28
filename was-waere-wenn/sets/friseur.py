"""Friseursalon. a = Halbtotale: Spiegelwand mit Lampen, ein roter Salonstuhl, Schachbrettboden, Friseurstange."""
from bl import *
from mathutils import Matrix

reset(5)
W, D, H = 7.4, 5, 3.0


# ---------- Helfer ----------
def placed(fn, x, y, rot, z=0, s=1):
    before = set(bpy.data.objects)
    fn()
    bpy.context.view_layer.update()
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        o.matrix_world = T @ o.matrix_world
    return new


def rect(w, h, r, n=8):
    """Umriss mit runden Ecken, Mitte im Ursprung."""
    P = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            P.append((cx + math.cos(a) * r, cz + math.sin(a) * r))
    return P


def entflimmern():
    """Deckungsgleiche Flaechen (Rahmenecken) minimal versetzen, sonst schwarze Flecken."""
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith('b'):
            o.location.x += random.uniform(-.0012, .0012); o.location.y += random.uniform(-.0025, .0025); o.location.z += random.uniform(-.0012, .0012)


chrome = mat('#cdd8e4', .22, .75)
gold = mat('#f3b63c', .35, .35)

# ---------- Raum ----------
room(W, D, H, wall='#7fd0c6', floor='#d9b48a', wall2=None, planks=False, skirting='#fff3df')
n = 15
for i in range(n):                            # Schachbrett
    for j in range(11):
        q = W / n
        c = mat('#fbeedb', .35, noise=.05) if (i + j) % 2 else mat('#e4685f', .35, noise=.08)
        box(-W / 2 + (i + .5) * q, D / 2 - (j + .5) * q, 0, q - .008, q - .008, .012, c, .004, seg=1)
# untere Wand: rosa Fliesen
box(0, D / 2 - .01, 0, W, .03, 1.02, '#fff0e0', 0)
for i in range(30):
    for j in range(5):
        box(-W / 2 + (i + .5) * W / 30, D / 2 - .035, .1 + j * .18, W / 30 - .014, .03, .166, mat(random.choice(['#ff9f9a', '#ffaca4', '#fb948f']), .35), .012, seg=2)
box(0, D / 2 - .04, 1.0, W, .08, .07, '#fff3df', .02)
for s in (-1, 1):
    box(s * (W / 2 - .012), 0, 0, .03, D, 1.0, mat('#ff9f9a', .5), 0)
    for j in range(5):
        box(s * (W / 2 - .03), 0, .09 + j * .18, .012, D, .014, '#fff0e0', 0)
    box(s * (W / 2 - .04), 0, 1.0, .08, D, .07, '#fff3df', .02)
for i in range(12):                           # Punkttapete
    for j in range(8):
        x, z = -W / 2 + .3 + i * .62 + (j % 2) * .31, 1.2 + j * .22
        if x < W / 2 - .1:
            ball(x, D / 2, z, .032, mat('#a6e4da', .9), scale=(1, .15, 1), sub=2)
box(0, D / 2 - .05, H - .13, W, .12, .13, '#fff3df', .03)
for s in (-1, 1):
    box(s * (W / 2 - .05), 0, H - .13, .12, D, .13, '#fff3df', .03).visible_shadow = False
box(0, 0, H, W + .4, D + .4, .1, '#fff3df', 0).visible_shadow = False

BOT = ['#ff6f91', '#ffd23e', '#5fb4ee', '#8fd45a', '#ff914d', '#b67be0', '#fff0d8', '#2f9f97']


def flasche(x, y, z, s=1.0, k=None):
    k = random.randrange(4) if k is None else k
    c, c2 = random.sample(BOT, 2)
    m = mat(c, .3)
    if k == 0:                                # Pumpflasche
        cyl(x, y, z, .042 * s, .16 * s, m, bevel=.012, seg=20); cyl(x, y, z + .16 * s, .012 * s, .05 * s, '#fff6e6', seg=10)
        box(x + .015 * s, y, z + .205 * s, .07 * s, .025 * s, .018 * s, '#fff6e6', .006)
    elif k == 1:                              # Spruehflasche
        cyl(x, y, z, .05 * s, .13 * s, m, r2=.045 * s, bevel=.01, seg=20); cyl(x, y, z + .13 * s, .045 * s, .05 * s, m, r2=.015 * s, seg=20)
        box(x - .01 * s, y, z + .175 * s, .09 * s, .03 * s, .035 * s, mat(c2, .4), .008); box(x - .035 * s, y, z + .13 * s, .012 * s, .02 * s, .05 * s, mat(c2, .4), .004)
    elif k == 2:                              # Tiegel
        cyl(x, y, z, .055 * s, .07 * s, m, bevel=.01, seg=22); cyl(x, y, z + .068 * s, .058 * s, .03 * s, mat(c2, .4), bevel=.008, seg=22)
    else:                                     # Shampoo
        cyl(x, y, z, .038 * s, .2 * s, m, bevel=.014, seg=20); cyl(x, y, z + .195 * s, .022 * s, .045 * s, mat(c2, .4), bevel=.005, seg=14)
    cyl(x, y, z + (.045 if k != 2 else .02) * s, (.0435 if k == 0 else .0505 if k == 1 else .0565 if k == 2 else .0395) * s, (.055 if k != 2 else .03) * s, '#fff6e6', seg=20)


# ---------- Spiegelplaetze ----------
def platz():
    wd = mat('#b8743c', .6, wood=True)
    prism(rect(1.02, 1.32, .3), .07, wd, (0, 0, 1.86), bevel=.012)
    prism(rect(.86, 1.16, .23), .03, mat('#aadbe8', .1, .35, emit=.12), (0, -.035, 1.86))
    for i, w in enumerate((.11, .04)):
        o = box(0, 0, 0, w, .004, .8, mat('#ffffff', .4, emit=.35, alpha=.45), 0)
        o.location = (-.1 + i * .16, -.055, 1.9); o.rotation_euler = (0, .5, 0)
    P = rect(1.02 - .07, 1.32 - .07, .28, 3)
    L = [(P[i], P[(i + 1) % len(P)]) for i in range(len(P))]
    for z in (1.5, 1.86, 2.22):
        for s in (-1, 1):
            cyl(s * .472, -.045, z - .015, .03, .03, gold, seg=14, rot=(90, 0, 0)); ball(s * .472, -.085, z, .042, mat('#fff0b4', emit=2.6), sub=3)
    for x in (-.2, .2):
        ball(x, -.085, 2.482, .042, mat('#fff0b4', emit=2.6), sub=3); cyl(x, -.045, 2.467, .03, .03, gold, seg=14, rot=(90, 0, 0))
    box(0, -.17, .78, 1.3, .42, .07, mat('#fff1d8', .4), .03)           # Ablage
    box(0, -.15, .42, 1.16, .34, .36, mat('#2f9f97', .6), .03)
    for s in (-1, 1):
        box(s * .285, -.33, .46, .53, .03, .28, mat('#3fb8ae', .6), .02); ball(s * .285, -.36, .6, .022, gold, sub=3)


MX = (-2.15, 0.0, 2.15)
MX = (-2.35, -.75, .85)
_vor_platz = set(bpy.data.objects)            # Folge 15: Ansicht r verschiebt die Spiegelplaetze
for x in MX:
    placed(platz, x, D / 2 - .05, 0)
    for i in range(7):
        xx = x - .54 + i * .18
        if random.random() < .88:
            flasche(xx, D / 2 - .2 + random.uniform(-.06, .04), .85, 1.15)
# Buersten-Glas, Kaemme, Foen
for x in MX[:2]:
    cyl(x + .3, D / 2 - .34, .85, .05, .13, mat('#8fd6ea', .15), r2=.055, seg=20)
    for i, c in enumerate(('#e8463c', '#ffd23e', '#3b3f55')):
        cyl(x + .28 + i * .02, D / 2 - .34, .87, .009, .22, c, seg=8, rot=(0, -12 + i * 12, 0))


def foen():
    m = mat('#ff6f91', .4)
    cyl(0, 0, -.1, .055, .2, m, r2=.045, seg=24, rot=(0, 90, 0), bevel=.012); cyl(.13, 0, -.05, .034, .1, '#3b3f55', r2=.042, seg=24, rot=(0, 90, 0))
    o = box(-.04, 0, -.17, .045, .04, .15, m, .015); o.rotation_euler = (0, .2, 0)


placed(foen, .55, D / 2 - .36, 25, z=.92)
G_PLATZ = [o for o in bpy.data.objects if o not in _vor_platz]


# ---------- Salonstuhl ----------
def stuhl():
    r = mat('#e23f45', .45); r2 = mat('#ee5a58', .45)
    cyl(0, 0, .012, .36, .05, chrome, bevel=.02); cyl(0, 0, .05, .3, .05, chrome, r2=.09, seg=40)
    cyl(0, 0, .06, .06, .34, chrome); cyl(0, 0, .2, .085, .12, '#3b3f55', bevel=.01)
    box(0, 0, .38, .56, .52, .06, chrome, .025)
    box(0, -.02, .43, .6, .58, .15, r, .065); box(0, -.02, .47, .5, .5, .13, r2, .06)
    def lehne():
        box(0, 0, 0, .6, .14, .72, r, .065)
        for i in range(3):
            box(0, -.055, .06 + i * .21, .48, .08, .19, r2, .038)
        box(0, .075, .06, .5, .03, .6, chrome, .012)
        for s in (-1, 1):
            cyl(s * .1, 0, .7, .014, .14, chrome, seg=12)
        box(0, -.01, .8, .32, .11, .17, r, .05)
    for o in placed(lehne, 0, 0, 0):
        o.matrix_world = Matrix.Translation((0, .3, .5)) @ Matrix.Rotation(math.radians(-9), 4, 'X') @ o.matrix_world
    for s in (-1, 1):
        tube([(s * .33, .2, .44), (s * .36, .2, .74), (s * .36, -.2, .74), (s * .34, -.24, .46)], .018, chrome)
        box(s * .36, 0, .74, .085, .46, .06, mat('#3b3f55', .5), .026)
    tube([(-.13, -.24, .42), (-.13, -.44, .2), (.13, -.44, .2), (.13, -.24, .42)], .016, chrome); box(0, -.45, .17, .36, .16, .035, chrome, .012)


SX, SY = .1, .55
G_STUHL = placed(stuhl, SX, SY, 0, s=1.16)


# ---------- Friseurstange ----------
def stange(h=.95, r=.115):
    N, S = 48, 40
    me = bpy.data.meshes.new('st')
    vs, fs, mi = [], [], []
    for j in range(S + 1):
        for i in range(N):
            a = i / N * 6.2832 - j / S * 9.4
            vs.append((math.cos(a) * r, math.sin(a) * r, h * j / S))
    for j in range(S):
        for i in range(N):
            a = j * N + i; b = j * N + (i + 1) % N
            fs.append((a, b, b + N, a + N)); mi.append([0, 1, 0, 2][i * 4 // N % 4])
    me.from_pydata(vs, [], fs)
    for c in ('#fff6e6', '#e23f45', '#2f6fd0'):
        me.materials.append(mat(c, .3, emit=.12))
    for p, k in zip(me.polygons, mi):
        p.material_index = k; p.use_smooth = True
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('st', me))
    for z, f in ((-.1, 1), (h, 1)):
        cyl(0, 0, z, r * 1.25, .1, chrome, bevel=.02)
    ball(0, 0, h + .16, r * .95, mat('#fff0b4', .4, emit=1.2)); ball(0, 0, -.12, r * .8, chrome, scale=(1, 1, .6))
    box(0, r * 1.4, h * .15, .07, .2, .07, chrome, .01); box(0, r * 1.4, h * .8, .07, .2, .07, chrome, .01)


placed(stange, 1.72, D / 2 - .2, 0, z=1.45)


# ---------- Fenster rechts ----------
def ausblick(w, h, frame='#fff3df'):
    nn = 6
    for i in range(nn):
        t = i / (nn - 1)
        a, b = (0xd8, 0xf3, 0xff), (0x7c, 0xc8, 0xf5)
        box(0, 0, i * h / nn, w, .02, h / nn + .002, mat('#%02x%02x%02x' % tuple(int(a[k] + (b[k] - a[k]) * t) for k in range(3)), 1, emit=.5), 0)

    def E(c):
        return mat(c, 1, emit=.25)
    for x, ww, hh, c, r in ((-.33, .3, .42, '#ffe0a8', '#d9603f'), (0, .28, .52, '#f7b8a0', '#a8503a'), (.33, .3, .38, '#ffd08a', '#5a74b8')):
        box(x * w, -.025, 0, ww * w, .015, hh * h, E(c), 0)
        prism([(-ww * w * .58, 0), (ww * w * .58, 0), (0, h * .16)], .015, E(r), (x * w, -.03, hh * h))
        for q in (-1, 1):
            box((x + q * ww * .24) * w, -.036, hh * h * .55, ww * w * .22, .01, hh * h * .26, E('#6fb4dc'), 0)
    for x, r in ((-.44, .1), (-.16, .085), (.17, .1), (.42, .09)):
        box(x * w, -.04, 0, .02 * w + .01, .01, h * .2, E('#8a5a33'), 0)
        ball(x * w, -.045, h * .24, r * w, E('#4fa53e'), scale=(1, .02, 1.05), lumpy=.18, sub=3)
    for s in (-1, 1):
        box(s * w / 2, -.057, -.04, .1, .15, h + .06, frame, .02)
    for z in (-.05, h - .05):
        box(0, -.06, z, w + .1, .15, .1, frame, .02)
    box(0, -.055, h * .7, w, .08, .05, frame, .012)
    text('FRISEUR', 0, -.05, h * .86, w * .17, mat('#e23f45', .6), extrude=.005)
    box(0, -.17, -.12, w + .3, .36, .08, frame, .02)


FX = 2.75
G_AUSBLICK = placed(lambda: ausblick(1.35, 1.35), FX, D / 2 - .02, 0, z=1.15)
for i, x in enumerate((-.45, -.12, .4)):
    if i < 2:
        flasche(FX + x, D / 2 - .22, 1.11, 1.5, 3 - i * 2)
cyl(FX + .4, D / 2 - .22, 1.11, .08, .14, '#ffd23e', r2=.1, seg=22, bevel=.01)
for i in range(9):
    a = i * .7
    o = ball(FX + .4 + math.cos(a) * .06, D / 2 - .22 + math.sin(a) * .05, 1.36, .13, mat('#4fa04a', .7, noise=.2), scale=(.2, .08, 1), sub=2); o.rotation_euler = (math.sin(a) * -.45, math.cos(a) * .45, a)


# ---------- Trockenhaube mit Sessel (rechts), Wartestuhl, Beistellwagen (links) ----------
def haube():
    m = mat('#f4b942', .45)
    cyl(0, .35, 0, .26, .05, chrome, bevel=.02); cyl(0, .35, .03, .025, 1.6, chrome, seg=16)
    tube([(0, .35, 1.6), (0, .28, 1.68), (0, .1, 1.7)], .025, chrome)
    ball(0, 0, 1.42, .3, m, scale=(1, 1, 1.05)); cyl(0, 0, 1.2, .305, .07, '#fff3df', bevel=.02); cyl(0, 0, 1.18, .25, .06, '#3b3f55')
    box(0, -.285, 1.42, .12, .04, .06, '#fff3df', .015)
    for i in range(3):
        ball(-.03 + i * .03, -.31, 1.45, .009, '#e23f45', sub=2)
    c = mat('#8f5ad8', .8); c2 = mat('#a274e4', .8)
    box(0, 0, .16, .66, .6, .26, c, .08); box(0, .28, .2, .66, .16, .72, c, .07); box(0, -.03, .36, .48, .5, .12, c2, .05)
    for s in (-1, 1):
        box(s * .33, 0, .16, .14, .6, .46, c, .06)
        for q in (-.2, .2):
            cyl(s * .26, q, 0, .02, .17, gold, r2=.03, seg=10)


G_HAUBE = placed(haube, 2.85, 1.25, -28)


def wagen():
    c = mat('#fff1d8', .5)
    for z in (.16, .44, .74):
        box(0, 0, z, .5, .36, .035, mat('#3a86e0', .5), .015); box(0, -.17, z + .02, .5, .02, .06, c, .008); box(0, .17, z + .02, .5, .02, .06, c, .008)
    for s in (-1, 1):
        for q in (-1, 1):
            cyl(s * .23, q * .16, .06, .012, .76, chrome, seg=10); ball(s * .23, q * .16, .04, .038, '#3b3f55', sub=2)
    for i in range(3):
        flasche(-.17 + i * .15, .05, .775, 1.1, i)
    for i, k in enumerate(('#ff6f91', '#ffd23e', '#8fd45a')):       # Wickler
        for j in range(3 - i):
            cyl(-.13 + (j + i * .5) * .1 + .03, -.09, .8 + i * .055 - .06, .03, .12, k, seg=14, rot=(90, 0, 0), bevel=.006)
    for i in range(3):                       # Handtuecher
        box(.0, 0, .475 + i * .065, .38, .28, .06, mat(['#ff8fa8', '#fff1d8', '#7fd0c6'][i], 1), .025)
    box(-.05, 0, .195, .3, .24, .12, mat('#f4b942', .8), .02)


G_WAGEN = placed(wagen, -1.35, 1.35, 8, s=1.05)
# Handtuchregal + Poster linke Wand, Garderobe
box(-W / 2 + .17, 1.0, 1.95, .3, 1.5, .05, mat('#b8743c', .7, wood=True), .012)
box(-W / 2 + .17, 1.0, 1.4, .3, 1.5, .05, mat('#b8743c', .7, wood=True), .012)
for y in (.45, .85):
    for i in range(3):
        box(-W / 2 + .18, y, 2.0 + i * .08, .26, .34, .075, mat(random.choice(['#ff8fa8', '#fff1d8', '#ffd23e', '#5fb4ee']), 1), .03)
for y in (1.25, 1.42, 1.6):
    flasche(-W / 2 + .18, y, 2.0, 1.4)
for i in range(8):
    flasche(-W / 2 + .18, .36 + i * .18, 1.45, 1.4)


def poster(c, haar, kopf='#ffd9b8', stil=0):
    """Frisuren-Plakat: nur Umriss einer Frisur (kein Gesicht)."""
    def f():
        box(0, 0, 0, .62, .04, .8, mat('#fff3df'), .012); box(0, -.018, .04, .54, .02, .72, mat(c), 0)
        ball(0, -.03, .4, .15, mat(kopf), scale=(1, .04, 1.1), sub=4)
        hm = mat(haar, .8, noise=.15)
        if stil == 0:
            ball(0, -.034, .53, .17, hm, scale=(1, .05, .62), sub=4)
            for i in range(5):
                prism([(-.05, 0), (.05, 0), (.015, .15)], .012, hm, (-.12 + i * .06, -.035, .58), (0, -25 + i * 12, 0))
        else:
            for i in range(9):
                a = -.25 + i / 8 * 3.64
                ball(math.cos(a) * .17, -.034, .45 + math.sin(a) * .15, .075, hm, scale=(1, .1, 1), sub=3)
        text('SCHNITT' if stil == 0 else 'LOCKEN', 0, -.04, .11, .1, '#fffaf0')
    return f


placed(poster('#f4b942', '#7a4522', stil=0), -W / 2 + .03, -.35, 90, z=1.35)
placed(poster('#8f5ad8', '#e2703a', stil=1), W / 2 - .03, .3, -90, z=1.45)
plant(-3.25, 1.95, 1.2, pot='#f4b942'); plant(3.35, .15, .8, pot='#e23f45')
# Besen, Haare am Boden
G_BESEN = [cyl(2.12, 2.27, .1, .017, .88, mat('#e0a052', wood=True), seg=12, rot=(-9, 5, 0)), box(2.08, 2.19, .012, .34, .1, .12, mat('#f4b942', 1, noise=.3), .03)]
hm = [mat('#7a4522', .9), mat('#9a5c2e', .9)]
for i in range(46):
    a, r = random.random() * 6.28, random.uniform(.5, .98)
    x, y, b = SX + math.cos(a) * r, SY - .1 + math.sin(a) * r * .75, random.random() * 6.28
    q = random.uniform(.03, .06)
    tube([(x + math.cos(b + t) * q, y + math.sin(b + t) * q, .037) for t in (0, .5, 1, 1.6, 2.2)], .004, hm[i % 2])
cyl(SX, SY, .006, .98, .014, mat('#3f7fd1', .9, noise=.1), seg=64); cyl(SX, SY, .008, .86, .016, mat('#ffe2ac', .9), seg=64); cyl(SX, SY, .01, .8, .018, mat('#3f7fd1', .9, noise=.1), seg=64)

# Deckenlampen
for x, c in ((-1.75, '#e23f45'), (.1, '#f4b942'), (1.95, '#e23f45')):
    cyl(x, .8, 2.66, .008, .4, '#3b3f55', seg=8); ball(x, .8, 2.5, .17, mat('#fff0c8', .5, emit=1.0)); cyl(x, .8, 2.6, .1, .08, mat(c, .4), r2=.05, seg=28, bevel=.01)
    point(x, .8, 2.25, 8)

entflimmern()
light_room(sun=(50, 0, 32), power=2.2, ambient=.62, fill=36, h=2.85)
camera((.05, -4.45, 1.42), (.05, 1, 1.2), 28)
render('friseur', 'a', {'stuhl': (SX, SY - .1, 0), 'stuhlsitz': (SX, SY - .1, .7), 'links': (-1.35, .05, 0), 'rechts': (1.5, .05, 0), 'hinterstuhl': (.95, .95, 0), 'mitte': (0, -.4, 0), 'warten': (2.75, 1.05, .5), 'vorne': (0, -.9, 0)})


# ==================== Folge 15 "Montag": Ansicht r = Regentag, mit vierter Wand (y -2.5): Schaufenster, Ladentuer, graue Strasse ====================
# Der Stuhl steht umgedreht (Blick +y zum Spiegel), Spiegel bei x -.37. Besen und Haare kommen aus der Engine. Alles andere wie in a. Nur gebaut, wenn --view r verlangt ist.
R_FENSTER = (-2.95, .95, .62, 2.36)                                   # Loch: x0, x1, z0, z1; Scheibe bei y -2.55
R_TUER = (1.75, 2.75)
R_SITZE = ((-1.95, -2.0), (-1.02, -2.0), (1.45, -1.98))                # Hocker der Wartenden, Sitz z .45
if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] == 'r':
    for o in G_STUHL + G_AUSBLICK + G_BESEN + G_HAUBE + [o for o in bpy.data.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    for o in G_PLATZ:                                                    # Platz in der Mitte breiter: ein Spiegel fuer zwei (Mitte x -.37, Glas 1.2 breit)
        o.location.x -= 1.22; o.location.z -= .28
    bpy.context.view_layer.update()
    for o in G_PLATZ:
        if -1.12 < o.matrix_world.translation.x < .5:
            o.matrix_world = Matrix.Translation((-.37, 0, 0)) @ Matrix.Scale(1.4, 4, (1, 0, 0)) @ Matrix.Translation((.37, 0, 0)) @ o.matrix_world
    for o in G_WAGEN:
        o.location.x -= .45; o.location.y -= .25
    placed(stuhl, SX, SY, 180, s=.84)
    # echte Spiegel: Glas durch spiegelndes Metall ersetzen, die gemalten Glanzstreifen weg
    glas = mat('#e8f1f4', .03, 1.0)
    for x in MX:
        x -= 1.22; f_ = 1.4 if x > -.5 else 1
        if x < -3:
            continue
        prism([(p_[0] * f_, p_[1]) for p_ in rect(.86, 1.16, .23)], .012, glas, (x, D / 2 - .05 - .052, 1.58))
    for o in G_PLATZ:
        if o.type == 'MESH' and abs(o.rotation_euler.y - .5) < .02 and o.dimensions.y < .02:
            o.hide_render = True
    for o in G_PLATZ:                                                    # der Platz ganz links steckte in der Wand
        if o.matrix_world.translation.x < -2.72:
            o.hide_render = True
    # Fenster hinten rechts: dasselbe Fenster, aber draussen regnet es
    def grau(o):
        for i, m in enumerate(o.data.materials):
            b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); c = b.inputs['Base Color'].default_value
            h = [v ** (1 / 2.2) for v in c[:3]]; g = sum(h) / 3
            o.data.materials[i] = mat('#%02x%02x%02x' % tuple(int(255 * min(1, (g * .75 + v * .25) * q)) for v, q in zip(h, (.72, .8, .88))), 1, emit=.22)
    neu_ = placed(lambda: ausblick(1.35, 1.35), FX, D / 2 - .02, 0, z=1.15)
    for o in neu_:
        if o.type == 'MESH' and o.dimensions.y < .06 and o.data.materials:
            grau(o)
        elif o.type == 'FONT':
            bpy.data.objects.remove(o)
    # ---- vierte Wand ----
    before = set(bpy.data.objects)
    WM, FL, RA = mat('#7fd0c6', noise=.05, noise_scale=1.5), mat('#ff9f9a', .5), mat('#8a4b24', .5, wood=True)
    x0, x1, z0, z1 = R_FENSTER; yo, t = -2.6, .2
    cx = -W / 2 - .2
    for a, b, u, v in ((x0, x1, z0, z1), (R_TUER[0], R_TUER[1], 0, 2.1)):
        box((cx + a) / 2, yo, 0, a - cx, t, H, WM, 0); box((a + b) / 2, yo, v, b - a, t, H - v, WM, 0)
        if u > 0:
            box((a + b) / 2, yo, 0, b - a, t, u, WM, 0)
        cx = b
    box((cx + W / 2 + .2) / 2, yo, 0, W / 2 + .2 - cx, t, H, WM, 0)
    for a, b in ((-W / 2, R_TUER[0] - .07), (R_TUER[1] + .07, W / 2)):   # Fliesen, Leiste
        box((a + b) / 2, -2.488, 0, b - a, .024, .52, FL, 0); box((a + b) / 2, -2.47, .52, b - a, .06, .05, '#fff3df', .015); box((a + b) / 2, -2.47, 0, b - a, .06, .1, '#fff3df', .01)
        for j in range(3):
            box((a + b) / 2, -2.474, .1 + j * .15, b - a, .006, .012, '#fff0e0', 0)
    box(0, -2.44, H - .13, W, .12, .13, '#fff3df', .03)
    # Schaufenster: Rahmen, Sprossen, Bank mit Kleinkram
    for z in (z0 + .02, z1 - .05):
        box((x0 + x1) / 2, -2.55, z - .03, x1 - x0 + .1, .16, .08, RA, .012)
    for x in (x0, x1):
        box(x, -2.551, z0, .08, .165, z1 - z0, RA, .012)
    for x in (x0 + (x1 - x0) / 3, x0 + (x1 - x0) * 2 / 3):
        box(x, -2.552, z0, .05, .08, z1 - z0, RA, .01)
    box((x0 + x1) / 2, -2.42, z0 - .05, x1 - x0 + .16, .26, .05, '#fff3df', .015)
    for i, x in enumerate((-2.78, -2.62, .62, .78)):
        flasche(x, -2.4, z0, 1.3, i)
    # Scheibengardine oben: schmaler Streifen Markise innen
    for i in range(26):
        x = x0 + .07 + (i + .5) * (x1 - x0 - .14) / 26
        cyl(x, -2.47, z1 - .3, .075, .3, mat('#fff3df' if i % 2 else '#e4685f', .95), r2=.06, seg=12)
    # Ladentuer mit Glas
    a, b = R_TUER; m = (a + b) / 2
    for x in (a + .02, b - .02):
        box(x, -2.55, 0, .09, .2, 2.12, '#fff3df', .012)
    box(m, -2.55, 2.06, b - a + .06, .2, .1, '#fff3df', .012)
    TB_ = mat('#e23f45', .45)
    for x in (a + .13, b - .13):
        box(x, -2.56, .02, .14, .05, 2.03, TB_, .012)
    for z, h_ in ((.02, .5), (1.92, .13)):
        box(m, -2.561, z, b - a - .16, .05, h_, TB_, .012)
    box(m, -2.53, .1, .52, .03, .32, mat('#ee5a58', .45), .02)
    ball(a + .15, -2.49, 1.0, .036, gold, sub=3)
    ball(m + .3, -2.46, 1.98, .05, gold, (1, 1, .8), sub=3); tube([(m + .3, -2.52, 2.05), (m + .3, -2.46, 2.03)], .008, gold)       # Ladenglocke
    box(m, -2.3, .002, .9, .5, .02, mat('#4a5a5a', 1, noise=.4, noise_scale=30), .008)
    # Garderobe mit nassen Jacken links neben der Tuer? nein: rechts der Tuer, roter Helm von hinten auf dem Haken
    box(3.25, -2.46, 1.5, .7, .04, .09, RA, .01)
    for x, c in ((3.05, '#5f8f7a'), (3.42, '#c98a4a')):
        ball(x, -2.4, 1.52, .022, gold, sub=2)
        o = cyl(x, -2.37, .72, .15, .78, mat(c, .6, noise=.1), r2=.09, seg=20); o.scale = (1, .5, 1)
    # Hocker der Wartenden
    for x, y in R_SITZE:
        cyl(x, y, .37, .2, .08, mat('#8f5ad8', .8), bevel=.03); cyl(x, y, .02, .03, .36, chrome); cyl(x, y, 0, .17, .03, chrome, bevel=.01)
    # Schirmstaender mit Pfuetze
    cyl(1.12, -2.3, 0, .1, .42, mat('#3a86e0', .5), r2=.12, bevel=.01)
    for i, c in enumerate(('#d8382f', '#3b3f55')):
        cyl(1.1 + i * .05, -2.3, .1, .03, .66, mat(c, .6), r2=.012, seg=12, rot=(0, -6 + i * 12, 0))
    for o in bpy.data.objects:
        if o not in before:
            o.visible_shadow = False
    # ---- Strasse draussen: nass, grau, gegenueber Haeuser mit dem blauen Strich ----
    drau = set(bpy.data.objects)
    box(0, -3.7, -.1, 40, 2.2, .1, mat('#77808a', .3, noise=.2, noise_scale=3), 0); box(0, -4.85, -.12, 40, .14, .13, mat('#9aa2aa', .45), .02)
    box(0, -7.6, -.16, 40, 5.4, .1, mat('#4c545e', .14, noise=.18, noise_scale=1.4), 0); box(0, -11, -.1, 40, 1.6, .1, mat('#77808a', .3, noise=.2, noise_scale=3), 0)
    STR = mat('#2f6fc0', .9, noise=.35, noise_scale=7)
    for i, (x, w_, c, d_) in enumerate(((-14.5, 6, '#a89a94', '#6a5a5c'), (-8.2, 6.2, '#b8ab96', '#7a5a50'), (-1.9, 6, '#9aa8a6', '#5c5a66'), (4.4, 6.2, '#b3a0a0', '#6f5650'), (10.8, 6, '#a4a894', '#5a5f6a'))):
        house(x, -14.4, w_, 5, 5.6, c, d_, 180, 2, 3, True, None, .45)
        for k_ in range(int(w_ / .32)):
            if random.random() < .88:
                box(x - w_ / 2 + .16 + k_ * .32, -11.89, 2.655 + random.uniform(-.008, .008), .33, .012, .09, STR, 0)
    for x in (-5.0, 7.6):
        cyl(x, -4.6, 0, .05, 3.6, '#2f3550', seg=12); ball(x, -4.6, 3.7, .16, mat('#ffe6b0', .5, emit=2.4), sub=3)
    for o in bpy.data.objects:
        if o not in drau:
            o.visible_shadow = False
    # ---- Licht: grauer Tag durchs Schaufenster, innen warme Lampen ----
    import bl; bl._world('#aeb8c4', '#c3cad2', .5)
    area(-1.0, -2.42, 1.5, 2.6, 58, '#cfe0f2', rot=(90, 0, 0))
    area(0, -.2, 2.86, 3.2, 44, '#ffe6c4')
    area(.1, 1.0, 2.8, 1.6, 15, '#ffe9cc')
    area(0, -5.2, 7.5, 9, 1500, '#d4e0ee', rot=(-52, 0, 0))                 # grauer Himmel auf die Haeuser gegenueber
    for o in bpy.data.objects:
        if o.type == 'LIGHT':
            o.visible_glossy = False                                     # Leuchtflaechen nicht im Spiegel sehen
    for x in (-1.75, .1, 1.95):
        point(x, .8, 2.25, 10)
    entflimmern()
    render('friseur', 'r', {'stuhl': (SX, SY, 0), 'opa': (-.84, .42, 0), 'spiegel': (-.37, 2.39, 1.58), 'fenster': (-1.0, -2.5, 1.5), 'tuer': (2.25, -2.5, 0), 'sitz1': (-1.95, -2.0, .45), 'sitz2': (-1.02, -2.0, .45), 'sitz3': (1.45, -1.98, .45),
           'scheibe_lo': (.91, -2.55, 2.28), 'scheibe_ro': (-2.91, -2.55, 2.28), 'scheibe_ru': (-2.91, -2.55, .7), 'scheibe_lu': (.91, -2.55, .7)})
