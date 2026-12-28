"""Folge 5: Hallenbad (nur Ansicht a). Raum x -5.8..5.8, y -7..13.5, Decke 5 m. Becken x -4..4, y 0..12, Tiefe 1.7, Wasser/Eis z -.12.
Startblock (0,-.45) Oberkante .62. Fensterband links (x -5.8), draussen Schnee. Getraenkeautomat rechts (5.35,-1.8), Front nach links, untere Klappe offen; Spindreihe daneben.
Zustand = erster Buchstabe der Fahrt (sonst --zustand):  v voll · l leer, nass, Schwimmnudel (Dampf wird gezeichnet, damit er zieht) · w wie l, dazu .2 m Wasser (z -1.5) und gelber Gartenschlauch · g zugefroren."""
from bl import *
from bl import _world

_a = sys.argv
ZUSTAND = (_a[_a.index('--fahrt') + 1] if '--fahrt' in _a else _a[_a.index('--zustand') + 1] if '--zustand' in _a else 'v')[0]
if '--fahrt' in _a:
    assert len({w[0] for w in _a[_a.index('--fahrt') + 1].split(',')}) == 1, 'Nur Fahrten mit gleichem Anfangsbuchstaben in einem Aufruf (Zustand)'
    assert ZUSTAND in 'vlwg', 'Zustand v, l, w oder g'
LEER, EIS = ZUSTAND in 'lw', ZUSTAND == 'g'

reset(5)
bpy.context.scene.cycles.transparent_max_bounces = 40
XW, Y0, Y1, HD = 5.8, -7.0, 13.5, 5.0          # halbe Breite, Vorder-/Rueckwand, Decke
BX, BY, BT, WZ = 4.0, 12.0, 1.7, -.12          # Becken: halbe Breite, Laenge, Tiefe, Wasserspiegel


# ---------- Helfer ----------
class cap:
    def __enter__(self):
        self.a, self.o = set(bpy.data.objects), []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def group(fn, x, y, z=0, rot=0, s=1.0):
    with cap() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


def hell(o):
    """Huelle des Raums: laesst das Himmelslicht herein."""
    o.visible_shadow = o.visible_diffuse = False
    return o


_kach = {}


def kachel(c, c2, fuge, w=.2, h=.2, achse='xy', rough=.28, nass=0.0, mortar=.012, bump=.35):
    """Fliesen in Weltkoordinaten. achse: Ebene ('xy' Boden, 'xz' Wand quer, 'yz' Wand laengs). nass: Pfuetzenflecken."""
    key = (c, c2, fuge, w, h, achse, rough, nass)
    if key in _kach:
        return _kach[key]
    m = bpy.data.materials.new('kachel%d' % len(_kach)); m.use_nodes = True
    nt = m.node_tree; N, K = nt.nodes, nt.links; b = N['Principled BSDF']
    g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); q = N.new('ShaderNodeCombineXYZ'); t = N.new('ShaderNodeTexBrick')
    K.new(g.outputs['Position'], s.inputs[0])
    K.new(s.outputs[achse[0].upper()], q.inputs[0]); K.new(s.outputs[achse[1].upper()], q.inputs[1]); K.new(q.outputs[0], t.inputs['Vector'])
    t.offset, t.squash = 0, 1
    for n, v in (('Scale', 1), ('Mortar Size', mortar), ('Mortar Smooth', .35), ('Bias', 0), ('Brick Width', w), ('Row Height', h)):
        t.inputs[n].default_value = v
    t.inputs['Color1'].default_value, t.inputs['Color2'].default_value, t.inputs['Mortar'].default_value = rgb(c), rgb(c2), rgb(fuge)
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; bp.invert = True
    K.new(t.outputs['Fac'], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = rough
    if nass:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .9; n.inputs['Detail'].default_value = 3
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .47, .53
        K.new(g.outputs['Position'], n.inputs['Vector']); K.new(n.outputs[0], r.inputs['Fac'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = rough, .03
        K.new(r.outputs[0], mr.inputs['Value']); K.new(mr.outputs[0], b.inputs['Roughness'])
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'
        mk = N.new('ShaderNodeMath'); mk.operation = 'MULTIPLY'; mk.inputs[1].default_value = nass
        K.new(r.outputs[0], mk.inputs[0]); K.new(mk.outputs[0], x.inputs['Factor']); K.new(t.outputs['Color'], x.inputs[6]); x.inputs[7].default_value = rgb('#7fc3cf')
        K.new(x.outputs[2], b.inputs['Base Color'])
    else:
        K.new(t.outputs['Color'], b.inputs['Base Color'])
    _kach[key] = m
    return m


def wasser(alpha=.62, c='#41c4d6', c2='#a6ecf2'):
    """Wasserflaeche mit Lichtnetz. Zaehlt als feste Flaeche (Figuren tauchen ein), laesst den Boden aber durchscheinen."""
    m = bpy.data.materials.new('wasser'); m.use_nodes = True
    nt = m.node_tree; N, K = nt.nodes, nt.links; b = N['Principled BSDF']
    g = N.new('ShaderNodeNewGeometry'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.1
    ad = N.new('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = (.55, .55, .55)
    K.new(g.outputs['Position'], n.inputs['Vector']); K.new(n.outputs[1], ad.inputs[0]); K.new(g.outputs['Position'], ad.inputs[2])
    v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = 1.35
    K.new(ad.outputs[0], v.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position, e[1].position, e[0].color, e[1].color = .0, .07, rgb(c2), rgb(c)
    K.new(v.outputs['Distance'], r.inputs['Fac']); K.new(r.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .09
    w = N.new('ShaderNodeValue'); w.outputs[0].default_value = alpha; K.new(w.outputs[0], b.inputs['Alpha'])
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 2.4; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .1
    K.new(g.outputs['Position'], n2.inputs['Vector']); K.new(n2.outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    return m


def eis():
    m = bpy.data.materials.new('eis'); m.use_nodes = True
    nt = m.node_tree; N, K = nt.nodes, nt.links; b = N['Principled BSDF']
    g = N.new('ShaderNodeNewGeometry'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .55; n.inputs['Detail'].default_value = 5
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position, e[1].position, e[0].color, e[1].color = .34, .68, rgb('#8fd0ea'), rgb('#d5f1fb')
    v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = .42
    ad = N.new('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = (.9, .9, .9)
    K.new(g.outputs['Position'], n.inputs['Vector']); K.new(n.outputs[1], ad.inputs[0]); K.new(g.outputs['Position'], ad.inputs[2]); K.new(ad.outputs[0], v.inputs['Vector'])
    s = N.new('ShaderNodeValToRGB'); s.color_ramp.elements[0].position, s.color_ramp.elements[1].position = .002, .014
    s.color_ramp.elements[0].color, s.color_ramp.elements[1].color = (1, 1, 1, 1), (0, 0, 0, 1)
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[7].default_value = rgb('#f6fdff')
    K.new(n.outputs[0], r.inputs['Fac']); K.new(v.outputs['Distance'], s.inputs['Fac']); K.new(s.outputs[0], x.inputs['Factor']); K.new(r.outputs['Color'], x.inputs[6])
    K.new(x.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .14
    return m


SCHNEE = mat('#e9f1ff', .95, noise=.05, noise_scale=1.3, bump=.12)
REIF = mat('#f1f9ff', .95, noise=.05, noise_scale=9, bump=.4)
CHROM = mat('#ccd8e0', .16, .85)
GELB, ROT, TUERK, BLAU, CREME = '#ffc93c', '#f0604d', '#3fb8b4', '#2f7fc4', '#fff6e6'

# ---------- Boden, Beckenrand, Becken ----------
NB = .55 if LEER else 0
B1 = kachel('#bfe6e0' if not EIS else '#9ed0d2', '#aeddd8' if not EIS else '#8fc6ca', '#f2fbf8', .3, .3, 'xy', .3, NB)
P1 = kachel('#6fd0d6', '#5fc6cf', '#d8f6f6', .2, .2, 'xy', .25, .7 if LEER else 0)
P2, P3 = kachel('#6fd0d6', '#5fc6cf', '#d8f6f6', .2, .2, 'xz', .25), kachel('#6fd0d6', '#5fc6cf', '#d8f6f6', .2, .2, 'yz', .25)
for x, y, sx, sy in ((0, Y0 / 2 - .15, 2 * XW, -Y0 - .3), (0, (BY + Y1) / 2 + .15, 2 * XW, Y1 - BY - .3), (-(XW + BX) / 2 - .15, BY / 2, XW - BX - .3, BY + .6), ((XW + BX) / 2 + .15, BY / 2, XW - BX - .3, BY + .6)):
    box(x, y, -.2, sx, sy, .2, B1, 0)
RD = kachel('#fff3da', '#ffeccb', '#e2cfa6', .3, .3, 'xy', .35, NB * .5)
for x, y, sx, sy in ((0, -.15, 2 * BX + .6, .3), (0, BY + .15, 2 * BX + .6, .3), (-BX - .15, BY / 2, .3, BY), (BX + .15, BY / 2, .3, BY)):   # heller Rand
    box(x, y, -.2, sx, sy, .206, RD, 0)
box(0, BY / 2, -BT - .2, 2 * BX + .4, BY + .4, .2, P1, 0)
for s in (-1, 1):
    box(s * (BX + .1), BY / 2, -BT, .2, BY + .4, BT - .2, P3, 0)
    box(s * (BX - .004), BY / 2, -.42, .012, BY, .2, mat(BLAU, .3), 0)
for y in (-.1, BY + .1):
    box(0, y, -BT, 2 * BX, .2, BT - .2, P2, 0)
    box(0, y + (.104 if y < 0 else -.104), -.42, 2 * BX, .012, .2, mat(BLAU, .3), 0)
for x in (-2.0, 0, 2.0):                       # dunkle Bahnstreifen am Grund
    box(x, BY / 2, -BT, .22, BY - 1.8, .006, mat('#2a6fae', .3), 0)
    for y in (.9, BY - .9):
        box(x, y, -BT, .9, .22, .007, mat('#2a6fae', .3), 0)
cyl(1.0, 6.4, -BT, .22, .012, CHROM, bevel=.004)          # Abfluss
for i in range(5):
    box(.88 + i * .06, 6.4, -BT + .01, .022, .3, .006, '#35506a', 0)
if ZUSTAND == 'v':
    o = box(0, BY / 2, WZ - .001, 2 * BX, BY, .001, wasser(), 0); o.visible_shadow = False
if ZUSTAND == 'w':
    o = box(0, BY / 2, -1.501, 2 * BX, BY, .001, wasser(.42, '#5cc6d4', '#8fe0e8'), 0); o.visible_shadow = False
if EIS:
    box(0, BY / 2, -BT, 2 * BX, BY, BT + WZ, eis(), 0)
    kr = mat('#ffffff', .8)
    for i in range(46):                         # Kratzspuren der Kufen: Boegen und Schleifen, dazu Schabeis
        x, y, r = random.uniform(-3.2, 3.2), random.uniform(.8, 11.2), random.uniform(.5, 2.4)
        a0, L = random.random() * 6.28, random.uniform(.5, 1.9)
        pts = [(x + math.cos(a0 + L * k / 16) * r, y + math.sin(a0 + L * k / 16) * r * .8, WZ + .001) for k in range(17)]
        for d in (0, .035):
            Q = [(px + d, py, pz) for px, py, pz in pts if abs(px + d) < BX - .06 and .06 < py < BY - .06]
            if len(Q) > 3:
                tube(Q, .006, kr)
    for i in range(3):
        cx, cy = (-1.9, 1.2, 2.5)[i], (3.4, 9.0, 3.0)[i]
        tube([(cx + math.sin(t / 40 * 6.283) * .8, cy + math.sin(t / 20 * 6.283) * .42, WZ + .001) for t in range(40)], .007, kr, True)
    for _ in range(90):
        ball(random.uniform(-3.8, 3.8), random.uniform(.2, 11.8), WZ + .004, random.uniform(.012, .035), REIF, (1.5, 1, .35), sub=2)

# Leitern
for sx, y in ((-1, 9.6), (1, 3.3), (1, 9.6)):
    for d in (-.24, .24):
        tube([(sx * (BX + .42), y + d, 0), (sx * (BX + .42), y + d, .78), (sx * (BX + .3), y + d, .93), (sx * (BX + .08), y + d, .93), (sx * (BX - .07), y + d, .78), (sx * (BX - .07), y + d, -1.15)], .026, CHROM)
    for z in (-.95, -.62, -.29):
        box(sx * (BX - .08), y, z, .1, .48, .035, CHROM, .008)


# ---------- Startbloecke ----------
def block(nr):
    box(0, 0, 0, .5, .52, .5, mat(TUERK, .4), .04)
    box(0, 0, .5, .6, .62, .12, mat(CREME, .5), .035)
    box(0, 0, .6, .5, .5, .0201, mat('#4a90c8', .85, noise=.12, noise_scale=30), .004)
    box(0, .285, .16, .34, .03, .3, mat(CREME, .5), .012); box(0, -.27, .13, .34, .03, .3, mat(CREME, .5), .012)
    text(str(nr), 0, -.292, .28, .26, mat(ROT, .5)); text(str(nr), 0, .307, .31, .26, mat(ROT, .5), rot=(90, 0, 180))
    for s in (-1, 1):
        box(s * .262, 0, .13, .03, .34, .3, mat(CREME, .5), .012); text(str(nr), s * .284, 0, .28, .26, mat(ROT, .5), rot=(90, 0, 90 * s))
        tube([(s * .2, .27, .48), (s * .2, .36, .44), (s * .2, .36, .3), (s * .2, .27, .26)], .016, CHROM)


for x, nr in ((-2.95, 1), (0, 2), (2.75, 3)):
    group(lambda: block(nr), x, -.45)

# ---------- Waende ----------
WT = '#bfe9e1'
WA = mat(WT, .8, noise=.04, noise_scale=1.4); WO = mat('#d9f0e6', .85, noise=.03)
def_k = ('#4fbfc0', '#46b3b8', '#c9efec')
KX, KY = kachel(*def_k, .25, .25, 'xz', .3), kachel(*def_k, .25, .25, 'yz', .3)
for y, s in ((Y0, -1), (Y1, 1)):
    hell(box(0, y + s * .1, 0, 2 * XW + .4, .2, HD, WA, 0))
    hell(box(0, y - s * .012, 0, 2 * XW, .024, 1.25, KX, 0)); box(0, y - s * .03, 1.25, 2 * XW, .06, .07, CREME, .015)
    box(0, y - s * .025, 0, 2 * XW, .05, .12, mat(BLAU, .4), .01)
hell(box(XW + .1, (Y0 + Y1) / 2, 0, .2, Y1 - Y0 + .4, HD, WA, 0))
hell(box(XW - .012, (Y0 + Y1) / 2, 0, .024, Y1 - Y0, 1.25, KY, 0)); box(XW - .03, (Y0 + Y1) / 2, 1.25, .06, Y1 - Y0, .07, CREME, .015)
box(XW - .025, (Y0 + Y1) / 2, 0, .05, Y1 - Y0, .12, mat(BLAU, .4), .01)
# links: Fensterband
F0, F1, FZ, FH, FN = -5.6, 12.6, 1.05, 3.2, 9
box(-XW - .1, (Y0 + Y1) / 2, 0, .2, Y1 - Y0 + .4, FZ, WA, 0); box(-XW - .1, (Y0 + Y1) / 2, FZ + FH, .2, Y1 - Y0 + .4, HD - FZ - FH, WA, 0)
for a, b in ((Y0 - .2, F0), (F1, Y1 + .2)):
    box(-XW - .1, (a + b) / 2, FZ, .2, b - a, FH, WA, 0)
box(-XW + .012, (Y0 + Y1) / 2, 0, .024, Y1 - Y0, .92, KY, 0); box(-XW + .025, (Y0 + Y1) / 2, 0, .05, Y1 - Y0, .12, mat(BLAU, .4), .01)
RA = mat(CREME, .5)
for i in range(FN + 1):
    box(-XW - .06, F0 + (F1 - F0) * i / FN, FZ, .22, .13, FH, RA, .02)
for z, h in ((FZ - .06, .1), (FZ + FH * .7, .07), (FZ + FH - .05, .1)):
    box(-XW - .06, (F0 + F1) / 2, z, .23, F1 - F0 + .13, h, RA, .015)
box(-XW + .1, (F0 + F1) / 2, FZ - .05, .32, F1 - F0 + .3, .06, RA, .015)
o = box(-XW - .1, (F0 + F1) / 2, FZ, .01, F1 - F0, FH, mat('#d9f2ff', .06, alpha=.16), 0); o.visible_shadow = o.visible_diffuse = False
o = box(-XW - .2, (Y0 + Y1) / 2, HD, .2, Y1 - Y0 + 8, 14, WA, 0); o.visible_camera = o.visible_diffuse = o.visible_glossy = False      # Sonne nur durch die Fenster
for i in range(int((F1 - F0) / .3)):            # Schnee auf dem Sims draussen
    ball(-XW - .3, F0 + .15 + i * .3, FZ + .0, .15, SCHNEE, (1, 1.25, .55 + .25 * random.random()), lumpy=.1, sub=3)

# ---------- Decke ----------
hell(box(0, (Y0 + Y1) / 2, HD, 2 * XW + .4, Y1 - Y0 + .4, .1, mat('#eef7ef', .9), 0))
HZ = mat('#e2a45c', .65, wood=True)
for i in range(9):
    y = -5.9 + i * 2.3
    hell(box(0, y, HD - .42, 2 * XW, .24, .42, HZ, .03))
    if i % 2 == 0 and i < 8:
        for x in (-2.7, 2.7):
            tube([(x, y + 1.15, HD), (x, y + 1.15, HD - .7)], .014, CREME); hell(ball(x, y + 1.15, HD - .88, .24, mat('#fff7dd', .4, emit=1.1)))
# Wimpel quer uebers Becken
for y0 in (8.6, 11.2):
    P = [(-XW + .1 + k / 24 * (2 * XW - .2), y0, 3.25 - .35 * math.sin(k / 24 * math.pi)) for k in range(25)]
    tube(P, .012, CREME)
    for k in range(24):
        x, z = (P[k][0] + P[k + 1][0]) / 2, (P[k][2] + P[k + 1][2]) / 2
        prism([(-.17, 0), (.17, 0), (0, -.34)], .014, mat((ROT, GELB, BLAU, CREME)[k % 4], .9), (x, y0, z), (random.uniform(-8, 8), 0, 0))


def uhr(r=.42):
    cyl(0, 0, -.04, r, .08, mat(ROT, .4), rot=(90, 0, 0), bevel=.015); cyl(0, -.03, -.04, r * .86, .07, mat('#fffaf0', .5), rot=(90, 0, 0))
    for i in range(12):
        a = i * math.pi / 6; ball(math.sin(a) * r * .7, -.068, math.cos(a) * r * .7, .024 if i % 3 else .036, '#2f3550', (1, .4, 1), sub=2)
    for a, L, w in ((-55, r * .42, .04), (60, r * .62, .028)):
        o = box(0, 0, 0, w, .012, L, '#2f3550', .004); q = math.radians(a); o.location = (math.sin(q) * L / 2, -.075, math.cos(q) * L / 2); o.rotation_euler = (0, q, 0)
    ball(0, -.075, 0, .03, mat(ROT, .4), (1, .5, 1), sub=2)


def ring(c1, c2, r=.3, t=.075):
    for i in range(24):
        a = i / 24 * 6.283
        ball(math.cos(a) * r, 0, math.sin(a) * r, t, mat(c1 if (i // 3) % 2 else c2, .5), sub=3)


def handtuch(c, c2, w=.42, h=.8):
    box(0, -.03, -h, w, .03, h, mat(c, .95, noise=.05, noise_scale=20), .012)
    for z in (.1, .18):
        box(0, -.036, -h + z, w, .03, .04, mat(c2, .95), .006)
    ball(0, -.04, 0, .03, CHROM, sub=2)


# ---------- Vorderwand (hinter der Klasse) ----------
group(uhr, 0, Y0 + .06, 3.7, 180, 1.15)
for i in range(9):                              # Schwimmbretter in einer Halterung ueber Kopfhoehe
    c = (ROT, GELB, BLAU, '#5fb86a', '#ff9a3c')[i % 5]
    box(-1.8 + i * .45, Y0 + .1, 2.1, .32, .07, .52, mat(c, .7), .06); box(-1.8 + i * .45, Y0 + .14, 2.24, .16, .02, .06, CREME, .008)
box(0, Y0 + .12, 2.04, 4.2, .2, .06, HZ, .012); box(0, Y0 + .17, 2.24, 4.2, .03, .05, HZ, .008)
box(0, Y0 + .2, .4, 5.2, .34, .06, HZ, .015)
for x in (-2.4, -.8, .8, 2.4):
    box(x, Y0 + .2, 0, .07, .3, .4, CHROM, .01)
for x, c, c2 in ((-2.1, ROT, '#ffd9a0'), (-.35, BLAU, '#a9dcff'), (1.45, '#5fb86a', '#fff0a8'), (2.2, GELB, ROT)):     # Taschen
    box(x, Y0 + .2, .46, .42, .24, .24, mat(c, .85), .07); box(x, Y0 + .33, .54, .3, .02, .07, mat(c2, .85), .01)
    tube([(x - .13, Y0 + .2, .68), (x - .09, Y0 + .2, .8), (x + .09, Y0 + .2, .8), (x + .13, Y0 + .2, .68)], .014, mat(c2, .8))


def tuer(c, zeichen):
    box(0, .0, 0, 1.24, .1, 2.3, RA, .02); box(0, -.05, .02, 1.02, .06, 2.16, mat(c, .5), .02)
    cyl(0, -.075, 1.42, .2, .03, mat('#cfeeff', .15), rot=(90, 0, 0), bevel=.006); box(0, -.09, .95, .7, .04, .06, CHROM, .015)
    box(0, -.03, 2.42, .9, .06, .34, mat(BLAU, .5), .04); text(zeichen, 0, -.07, 2.59, .22, '#ffffff')


group(lambda: tuer(GELB, 'UMKLEIDE'), -4.3, Y0 + .05, 0, 180)
for i in range(3):                              # Schwimmhilfen links neben der Tuer
    group(lambda: ring((ROT, BLAU, '#5fb86a')[i], CREME, .26), 3.35 + (i % 2) * .75, Y0 + .1, 2.2 + i * .42, 180)

# ---------- Rueckwand: Wellenbild ----------
def wellen(z, h, c, ph, y):
    n = 60
    pts = [(-XW, 0)] + [(XW, 0)] + [(XW - 2 * XW * k / n, h + .16 * math.sin(k / n * 6.283 * 4 + ph)) for k in range(n + 1)]
    hell(prism(pts, .02, mat(c, .75), (0, y, z)))


wellen(1.32, 1.2, '#7fd0dc', 0, Y1 - .02); wellen(1.32, .8, '#4db3cf', 1.6, Y1 - .035); wellen(1.32, .42, '#2f8fc0', 3.0, Y1 - .05)
cyl(-3.4, Y1 - .025, 3.05 - .02, .62, .04, mat(GELB, .7), rot=(90, 0, 0), bevel=.01)
for i in range(12):
    a = i * .5236; o = box(0, 0, 0, .1, .03, .28, mat('#ffb23c', .7), .012); o.location = (-3.4 + math.sin(a) * .86, Y1 - .03, 3.05 + math.cos(a) * .86); o.rotation_euler = (0, a, 0)
for x, z, s in ((1.4, 2.42, 1.0), (-.6, 2.5, .7)):                                # Segelboote
    prism([(-.6 * s, .22 * s), (.6 * s, .22 * s), (.42 * s, 0), (-.42 * s, 0)], .03, mat(ROT, .7), (x, Y1 - .06, z)); box(x, Y1 - .06, z + .2 * s, .05, .03, 1.15 * s, HZ, .008)
    prism([(.06 * s, 0), (.6 * s, 0), (.06 * s, 1.0 * s)], .03, mat(CREME, .8), (x, Y1 - .06, z + .3 * s)); prism([(-.06 * s, 0), (-.42 * s, 0), (-.06 * s, .8 * s)], .03, mat(GELB, .8), (x, Y1 - .06, z + .3 * s))
text('STADTBAD', 0, Y1 - .05, 4.05, .62, mat(BLAU, .5), extrude=.03)
group(uhr, 4.1, Y1 - .06, 3.35)
box(-4.6, Y1 - .3, .42, 1.8, .4, .06, HZ, .015); box(-5.3, Y1 - .3, 0, .07, .34, .42, CHROM, .01); box(-3.9, Y1 - .3, 0, .07, .34, .42, CHROM, .01)
for i in range(4):                              # Schwimmnudeln in der Tonne
    o = cyl(0, 0, 0, .045, 1.5, mat((ROT, GELB, '#5fb86a', '#ff8fb0')[i], .8), bevel=.012, seg=20); o.location = (-2.35 + (i - 1.5) * .09, Y1 - .5 + (i % 2) * .1, 1.0); o.rotation_euler = (.06 * (i % 2), .1 * (i - 1.5), 0)
cyl(-2.35, Y1 - .45, 0, .25, .62, mat(BLAU, .5), r2=.3, bevel=.02)
plant(2.6, Y1 - .5, 1.5, ROT); plant(5.2, Y1 - .5, 1.7, GELB)

# ---------- linke Seite: Bank unter dem Fenster, Hochsitz ----------
for y in (-3.4, .2, 3.8, 11.0):
    box(-XW + .3, y, .4, .38, 2.4, .06, HZ, .015)
    for d in (-1.0, 1.0):
        box(-XW + .3, y + d, 0, .3, .07, .4, CHROM, .01)
for y, c, c2 in ((-4.1, ROT, CREME), (-2.9, GELB, ROT), (-.3, BLAU, '#a9dcff'), (.9, '#ff8fb0', CREME), (4.3, '#5fb86a', GELB)):  # gefaltete Handtuecher
    for k in range(2):
        box(-XW + .3, y, .46 + k * .075, .32, .44, .07, mat((c, c2)[k], .95), .025)
hs = mat(ROT, .5)
for sx in (-1, 1):
    for sy in (-1, 1):
        tube([(-4.95 + sx * .36, 7.2 + sy * .36, 0), (-4.95 + sx * .24, 7.2 + sy * .26, 1.75)], .035, hs)
for i in range(4):
    z = .35 + i * .36; q = .36 - .12 * z / 1.75
    box(-4.95 + q, 7.2, z, .05, .6, .05, HZ, .012)
box(-4.95, 7.2, 1.75, .62, .62, .07, HZ, .02); box(-5.23, 7.2, 1.8, .06, .6, .62, hs, .025)
for sy in (-1, 1):
    box(-4.97, 7.2 + sy * .3, 2.02, .5, .06, .05, HZ, .012)

# ---------- rechte Seite: Spinde, Automat, Bank, Dusche ----------
def spinde(n):
    for i in range(n):
        c = (TUERK, GELB, BLAU, ROT, '#5fb86a')[i % 5]
        x = (i - (n - 1) / 2) * .46
        box(x, 0, .1, .455, .5, 1.8, mat('#e9f5f2', .5), .012)
        box(x, -.262, .14, .41, .035, 1.7, mat(c, .45), .018)
        for k in range(3):
            box(x, -.283, 1.58 + k * .06, .22, .012, .022, '#35506a', .004)
        text(str(11 + i), x, -.284, 1.38, .13, '#ffffff', extrude=.004); box(x + .14, -.29, .95, .035, .03, .12, CHROM, .008)
    box(0, .02, 0, n * .46, .4, .1, '#35506a', 0); box(0, 0, 1.9, n * .46 + .04, .54, .05, HZ, .012)
    for i, c in ((1, ROT), (4, BLAU), (6, GELB)):
        if i < n:
            box((i - (n - 1) / 2) * .46, 0, 1.95, .4, .3, .24, mat(c, .85), .07)


group(lambda: spinde(8), XW - .27, -4.62, 0, -90)


def automat():
    """Front nach -y, Breite 1.0, Tiefe .8. Untere Klappe links angeschlagen und offen."""
    R, D = mat('#e8504a', .35), '#30364f'
    for x in (-.47, .47):
        box(x, 0, .06, .06, .8, 1.84, R, .02)
    box(0, .37, .06, .94, .06, 1.84, R, .01); box(0, 0, 1.84, 1.0, .8, .09, R, .03); box(0, 0, 0, .94, .7, .08, D, .01); box(0, 0, .74, .94, .78, .06, R, .01)
    # oben: beleuchtetes Fach
    box(0, .3, .8, .88, .05, 1.04, mat('#fff2c4', .6, emit=.5), 0)
    for r in range(3):
        z = .83 + r * .235
        box(-.09, .02, z - .025, .66, .5, .02, '#cfd8e0', .004)
        for i in range(5):
            c = ('#ff9a2e', '#5fb86a', ROT, '#3f8fdc', '#ff8fb0')[(i + r * 2) % 5]; x = -.34 + i * .125
            cyl(x, -.13, z, .042, .125, mat(c, .3), bevel=.01, seg=20); cyl(x, -.13, z + .125, .02, .035, mat(CREME, .4), seg=14); cyl(x, -.13, z + .04, .0435, .04, CREME, seg=20)
    o = box(-.09, -.34, .82, .68, .012, .78, mat('#dff4ff', .05, alpha=.14), 0); o.visible_shadow = False
    box(-.09, -.36, 1.56, .7, .06, .05, R, .012); box(-.44, -.36, .8, .05, .06, .8, R, .012)
    box(.36, -.36, .8, .26, .06, .82, mat(CREME, .4), .015); box(.36, -.395, 1.4, .17, .02, .11, mat('#8fe3b0', .3, emit=.5), .006)
    for r in range(4):
        for c in range(3):
            box(.30 + c * .06, -.4, 1.12 + r * .06, .042, .025, .042, mat((GELB, BLAU)[(r + c) % 2], .4), .008)
    box(.36, -.4, .95, .12, .02, .08, D, .006); box(.36, -.41, .985, .06, .02, .012, CHROM, .002)
    box(0, -.38, 1.62, .98, .07, .24, mat(GELB, .45), .03); text('DURST', 0, -.42, 1.74, .2, mat(ROT, .5))
    # unten: offenes Innenleben
    box(0, .32, .08, .88, .03, .66, '#59627f', 0)
    for i in range(3):
        cyl(-.27 + i * .27, -.06, .3, .07, .5, CHROM, rot=(90, 0, 0), bevel=.01, seg=24); cyl(-.27 + i * .27, -.31, .53, .05, .03, mat((ROT, GELB, BLAU)[i], .4), rot=(90, 0, 0), seg=24)
        tube([(-.27 + i * .27 + math.cos(t * .9) * .055, -.28 + t * .018, .25 + math.sin(t * .9) * .055) for t in range(30)], .009, CHROM)
    for i, c in enumerate((ROT, GELB, '#5fb86a')):
        tube([(-.4, .1 - i * .05, .7), (-.3 + i * .09, -.2, .62 - i * .03), (-.05 + i * .1, -.26, .66), (.2 + i * .06, -.2, .6), (.4, .05, .68)], .012, mat(c, .5))
    box(.28, -.2, .1, .26, .22, .1, mat('#5fb86a', .5), .01); box(-.2, -.18, .09, .4, .3, .06, '#454c68', .01)

    def klappe():
        box(.46, 0, 0, .92, .05, .66, R, .02); box(.46, .03, .06, .78, .02, .52, '#f3b3a8', .01)
        box(.46, .055, .1, .7, .05, .05, '#59627f', .008); ball(.86, -.04, .33, .03, CHROM, sub=2)
        for i in range(3):
            cyl(.25 + i * .2, .085, .15, .045, .14, mat((GELB, BLAU, '#5fb86a')[i], .3), seg=20, bevel=.01)
    group(klappe, -.48, -.4, .08, -112)
    for i in range(5):                          # rechte Seite: Luftschlitze, Plakat
        box(.505, .1, .22 + i * .055, .02, .42, .025, mat('#a83630', .4), .004)
    box(.505, 0, .8, .02, .56, .84, mat(CREME, .6), .03); box(.517, 0, .84, .01, .5, .76, mat('#7fd0dc', .6), .02)
    cyl(.52, .02, .9, .1, .34, mat('#ff9a2e', .4), seg=28, bevel=.02).scale = (.12, 1, 1); cyl(.52, .02, 1.24, .1, .1, mat('#ff9a2e', .4), r2=.045, seg=28).scale = (.12, 1, 1); cyl(.52, .02, 1.34, .045, .06, mat(CREME, .4), seg=20).scale = (.2, 1, 1)
    box(.53, .02, .98, .014, .17, .13, CREME, .004)
    ball(-.48, -.4, .2, .03, CHROM, (1, 1, 1.6), sub=2); ball(-.48, -.4, .6, .03, CHROM, (1, 1, 1.6), sub=2)


group(automat, 5.35, -1.8, 0, -90)
cyl(5.45, -.55, 0, .19, .56, mat(BLAU, .5), r2=.22, bevel=.02); cyl(5.45, -.55, .56, .235, .05, mat(CREME, .5), bevel=.012)       # Papierkorb
box(XW - .3, 1.3, .4, .38, 2.2, .06, HZ, .015)
for d in (-.9, .9):
    box(XW - .3, 1.3 + d, 0, .3, .07, .4, CHROM, .01)
box(XW - .04, 1.3, 1.78, .05, 2.2, .1, HZ, .012)
for i, (c, c2) in enumerate(((ROT, CREME), ('#5fb86a', GELB), (BLAU, '#a9dcff'), (GELB, ROT))):
    group(lambda: handtuch(c, c2), XW - .05, .5 + i * .55, 1.8, -90)
for y, c, g_ in ((.7, ROT, GELB), (1.9, '#ff9a3c', CREME)):                                                                     # Badelatschen
    for d in (0, .13):
        box(XW - .62, y + d, 0, .25, .095, .03, mat(c, .7), .014); tube([(XW - .68, y + d - .04, .03), (XW - .66, y + d, .07), (XW - .68, y + d + .04, .03)], .012, mat(g_, .7))
group(lambda: tuer(ROT, 'DUSCHEN'), XW - .05, 4.6, 0, -90)
for i, y in enumerate((6.6, 7.6)):
    group(lambda: ring((ROT, BLAU)[i], CREME, .33, .08), XW - .1, y, 1.9, -90)
tube([(XW - .1, 8.5, 2.35), (XW - .1, 11.6, 2.35)], .022, mat(GELB, .5)); group(lambda: ring(GELB, GELB, .16, .03), XW - .1, 8.3, 2.35, -90)      # Rettungsstange
for y in (9.0, 11.1):
    box(XW - .05, y, 2.28, .1, .06, .06, CHROM, .008)
box(XW - .035, 9.9, 1.55, .05, 1.5, .5, mat(BLAU, .5), .04); text('NICHT RENNEN', XW - .07, 9.9, 1.8, .19, '#ffffff', rot=(90, 0, -90))
box(XW - .3, 10.3, .4, .38, 2.4, .06, HZ, .015); box(XW - .3, 9.3, 0, .3, .07, .4, CHROM, .01); box(XW - .3, 11.3, 0, .3, .07, .4, CHROM, .01)
plant(XW - .4, 3.4, 1.25, TUERK)
box(XW - .02, -1.8, 2.35, .03, 2.2, 1.0, mat(CREME, .8), .03); box(XW - .04, -1.8, 2.41, .02, 2.08, .88, mat('#7fd0dc', .8), .02)                    # Plakat ueber dem Automaten
o = prism([(-1.0, 0), (1.0, 0)] + [(1.0 - 2 * k / 30, .3 + .06 * math.sin(k * .85)) for k in range(31)], .02, mat(BLAU, .8), (XW - .055, -1.8, 2.43), (0, 0, -90))
cyl(XW - .06, -1.25, 2.95, .15, .02, mat(GELB, .7), rot=(90, 0, 90))

# ---------- Wasser und Dampfreste, Schlauch, Nudel ----------
if LEER:
    pf = mat('#8fdbe2', .02)
    for i in range(26):                         # flache Pfuetzen am Grund und auf den Kacheln
        x, y = random.uniform(-3.6, 3.6), random.uniform(.5, 11.5)
        cyl(x, y, -BT + .0075 + i * .0004, 1, .002, pf, seg=36).scale = (random.uniform(.12, .5), random.uniform(.1, .35), 1)
    for i in range(14):
        x, y = random.uniform(-3.4, 3.8), random.uniform(-5, -.8)
        cyl(x, y, .001 + i * .0004, 1, .002, mat('#a9dfe2', .02), seg=36).scale = (random.uniform(.08, .3), random.uniform(.06, .22), 1)
if ZUSTAND == 'l':
    nu = mat('#ff9a2e', .85)
    tube([(-1.05 + k * .115, 5.35 + .16 * math.sin(k * .42) + k * .025, -BT + .05) for k in range(15)], .048, nu)
    for x, y, c in ((2.3, 3.9, ROT), (-2.7, 7.6, GELB), (1.7, 8.8, '#5fb86a')):                                                      # Tauchringe
        group(lambda: tube([(math.cos(i / 24 * 6.283) * .1, math.sin(i / 24 * 6.283) * .1, 0) for i in range(24)], .022, mat(c, .5), True), x, y, -BT + .024)
if ZUSTAND == 'w':
    sl = mat('#ffcf2e', .4)
    HY = 5.0                                    # ueber den rechten Beckenrand
    P = [(5.72, 5.75, .5), (5.45, 5.7, .1), (5.1, 5.45, .035), (4.95, 5.0, .03), (4.9, 4.45, .03), (4.65, 4.35, .03), (4.5, 4.7, .03), (4.3, HY, .04), (4.1, HY, .05), (3.95, HY, .02), (3.9, HY, -.12), (3.87, HY, -.4), (3.8, HY, -.6), (3.68, HY, -.68)]
    Q = []
    for i in range(len(P) - 1):                 # Kurve glaetten
        p0, p1, p2, p3 = (Vector(P[max(0, min(len(P) - 1, j))]) for j in (i - 1, i, i + 1, i + 2))
        for k in range(8):
            t = k / 8
            Q.append(tuple(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)))
    tube(Q, .026, sl)
    for r in (.24, .3, .27):                    # aufgerollter Rest
        tube([(4.98 + math.cos(i / 30 * 6.283) * r, 6.2 + math.sin(i / 30 * 6.283) * r * .9, .03 + (.3 - r) * .8) for i in range(30)], .026, sl, True)
    o = cyl(0, 0, 0, .034, .11, mat(ROT, .4), r2=.024, seg=20); o.location = (3.64, HY, -.7); o.rotation_euler = (0, math.radians(-120), 0)
    ball(5.74, 5.75, .5, .05, CHROM, sub=3); tube([(5.78, 5.75, .6), (5.68, 5.75, .6)], .014, mat(ROT, .4))
    st = mat('#e4fbff', .05, emit=.45)
    tube([(3.59 - .2 * t, HY, -.73 - .77 * t * t) for t in (k / 10 for k in range(11))], .014, st)
    for r in (.1, .2, .34):                     # Ringe, wo der Strahl auftrifft
        tube([(3.38 + math.cos(i / 30 * 6.283) * r, HY + math.sin(i / 30 * 6.283) * r, -1.499) for i in range(30)], .008, mat('#f2ffff', .2), True)
if EIS:
    for i in range(150):                        # Reif am Beckenrand
        k = random.random()
        x, y = random.choice(((-BX - random.uniform(-.02, .2), k * BY), (BX + random.uniform(-.02, .2), k * BY), (-BX + k * 2 * BX, -random.uniform(-.02, .2)), (-BX + k * 2 * BX, BY + random.uniform(-.02, .2))))
        ball(x, y, .004, random.uniform(.05, .13), REIF, (1.5, 1.2, .16), lumpy=.16, sub=4 if y < .3 else 3)
    for s in (-1, 1):                           # weisser Saum am Eis
        for k in range(40):
            ball(s * (BX - .02), k * .3 + .1, WZ, random.uniform(.05, .1), REIF, (1, 1.8, .6), lumpy=.2, sub=2)
    for k in range(27):
        for y in (.02, BY - .02):
            ball(-BX + k * .3 + .1, y, WZ, random.uniform(.05, .1), REIF, (1.8, 1, .6), lumpy=.2, sub=2)
    for x in (-2.95, 0, 2.75):                  # Startbloecke: Schneehaube und Zapfen (der mittlere bleibt oben frei)
        for i in range(9):
            for y in (-.76, -.14):
                L = random.uniform(.05, .16); cyl(x - .26 + i * .065, y, .52 - L, .002, L, mat('#dff4ff', .1), r2=.014, seg=8)
        if x:
            ball(x, -.45, .64, .27, REIF, (1.1, 1.1, .22), lumpy=.12)
    for sx, y in ((-1, 9.6), (1, 3.3), (1, 9.6)):
        for d in (-.24, .24):
            ball(sx * (BX + .2), y + d, .955, .05, REIF, (2.6, .9, .6), lumpy=.15, sub=3)
    for i in range(FN):                         # Eisblumen in den Fensterecken
        a, b = F0 + (F1 - F0) * i / FN + .07, F0 + (F1 - F0) * (i + 1) / FN - .07
        for y, s in ((a, 1), (b, -1)):
            for k in range(5):
                ball(-XW - .085, y + s * k * .11, FZ + .04, .16 - k * .022, REIF, (.12, 1, 1), lumpy=.35, sub=3); ball(-XW - .085, y, FZ + .04 + k * .13, .15 - k * .022, REIF, (.12, 1, 1), lumpy=.35, sub=3)
    for i in range(60):                         # Zapfen an den Wimpelleinen und am Hochsitz
        x = random.uniform(-5.2, 5.2); L = random.uniform(.08, .2); z = 3.25 - .35 * math.sin((x + XW) / (2 * XW) * math.pi)
        cyl(x, (8.6, 11.2)[i % 2], z - L, .002, L, mat('#dff4ff', .1), r2=.014, seg=8)

# ---------- draussen: Schnee, Tannen, Hecke ----------
box(-30, 3, -.5, 48, 90, .3, SCHNEE, 0)
for x, y, r in ((-9.5, -8, 1.6), (-8.6, 1, 1.2), (-10.5, 7.5, 1.8), (-9.0, 15, 1.4), (-12, 22, 2.2)):
    ball(x, y, -.45, r, SCHNEE, (1.6, 1.3, .35), lumpy=.1)


def tanne(x, y, h, c='#3b8a68'):
    cyl(x, y, -.3, .13, .7, mat('#7a4f30'))
    for i in range(4):
        z, r = .2 + i * h * .2, h * .3 * (1 - i * .21)
        cyl(x, y, z, r, h * .32, mat(c, .9, noise=.2, noise_scale=5), r2=r * .22, bevel=.03, seg=20); cyl(x, y, z + h * .12, r * .72, h * .225, SCHNEE, r2=r * .2, bevel=.04, seg=20)


for x, y, h in ((-10.5, -5.5, 4.4), (-12.5, -2.0, 5.4), (-10.8, 3.4, 4.0), (-14, 6.0, 6.0), (-11.2, 10.5, 4.6), (-13, 15, 5.6), (-10.6, 19, 4.4), (-15, 23, 6.2), (-13.5, -9.5, 5.4), (-15, 28, 6.5), (-17, 1.5, 6.5)):
    tanne(x, y, h, random.choice(('#3b8a68', '#2f7d5e', '#4a9a72')))
for x, y, c in ((-24, -4, '#e8b98a'), (-26, 9, '#d99a8a'), (-25, 23, '#e6cf9a'), (-27, 38, '#c99ab0')):
    house(x, y, 7, 6, 4.4, wall=c, roof='#eef4ff', rot=90, cols=3, door=False)

# ---------- Licht ----------
SONNE = {'v': ('#fff0d2', 5.0), 'l': ('#fff0d2', 4.6), 'w': ('#fff0d2', 4.6), 'g': ('#f1f6ff', 2.2)}[ZUSTAND]
l = bpy.data.lights.new('sun', 'SUN'); l.energy, l.color, l.angle = SONNE[1], rgb(SONNE[0])[:3], math.radians(2.5)
o = bpy.data.objects.new('sun', l); o.rotation_euler = [math.radians(a) for a in (57, 0, -72)]; bpy.context.scene.collection.objects.link(o)
_world('#a9d6fa', '#eef6ff', .82)
for y in (-4.5, .5, 5.5, 10.5):
    area(0, y, 4.4, 3.5, 85 if not EIS else 60, '#fff4e0' if not EIS else '#eef6ff')
point(4.75, -1.8, 1.25, 7, '#fff0c8', .2)

camera((1.3, 5.6, 1.3), (-.1, -1.6, 1.15), 29)
render('e5_hallenbad', 'a', {
    'block': (0, -.45, .62), 'brandt': (-1.9, -.7, 0), 'klasse': (0, -6.2, 0), 'klasse_l': (-2.6, -6.2, 0), 'klasse_r': (2.6, -6.2, 0), 'rand': (.1, -.25, 0),
    'grund': (-.6, 3.0, -BT), 'grund_h': (-.6, 9.0, -BT), 'drueben': (0, 12.6, 0), 'automat': (4.55, -1.8, 0), 'papa': (4.35, -1.55, 0), 'du_papa': (3.1, -2.2, 0),
    'finger': (-.75, -.22, 0), 'schlauch': (4.62, 5.05, 0), 'eismitte': (.4, 6.2, WZ), 'jule_eis': (2.0, 5.1, WZ)})
