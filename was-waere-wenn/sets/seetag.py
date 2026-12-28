"""Set seetag (Folge 2): der See am Tag, rundum gebaut (Kamera darf in jede Richtung schauen).
Vorderes Ufer y < 0 (Wiese, Hocker der Angler, Steg, Parkbank), Wasser y 0..110 (Spiegel z = -.3), anderes Ufer mit Tretbootverleih ab y = 110.
Sonne steht hinter dem anderen Ufer: Wer vom See zum Ufer schaut, hat sie im Ruecken.
b = See mit Schwan Nummer 7 in der Mitte bei (0, 70), Bug nach -y (offen, mit Loch: SCHWANLOCH)."""
from bl import *
from mathutils import noise as mn
import schwanboot
WZ = -.3
HOCKER = [(-9.6, -1.3), (-8.1, -1.1), (-6.6, -1.35), (-5.1, -1.1), (-3.6, -1.3), (-2.1, -1.1), (-.3, -1.0), (1.5, -1.2), (3.0, -1.35), (4.5, -1.15), (9.2, -1.3), (10.7, -1.1), (12.2, -1.3)]


def boden(x, y):
    """Hoehe des Gelaendes."""
    n = .12 * mn.noise(Vector((x * .11, y * .11, 3))) + .05 * mn.noise(Vector((x * .5, y * .5, 1)))
    k = .25 * math.sin(x * .55) + .15 * math.sin(x * 1.3 + 2)
    return n, k


def flaeche(x0, x1, y0, y1, nx, ny, h, m):
    V = [(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    me = bpy.data.meshes.new('f'); me.from_pydata([(x, y, h(x, y)) for x, y in V], [], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
    me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new('f', me); bpy.context.scene.collection.objects.link(o); return o


def glatt(a, b, v):
    t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t)


def ufer(x, y):          # vorderes Ufer
    n, k = boden(x, y)
    return n * glatt(0, -3, y) * .6 - .85 * glatt(-.55 + k, .9 + k, y)


def drueben(x, y):
    n, k = boden(x * .7, y)
    return -.9 + 1.0 * glatt(108 + k * 3, 110.5 + k * 3, y) + n * 2 + max(0, y - 118) * .05


def schilf(x, y, n=26, r=.6, h=1.25):
    g, g2, b = mat('#6fae3f', .9), mat('#8cc152', .9), mat('#7a4a2b', .9)
    for i in range(n):
        a, q = random.random() * 6.28, r * math.sqrt(random.random()); px, py, H = x + math.cos(a) * q, y + math.sin(a) * q * .6, h * random.uniform(.65, 1.1)
        dx, dy = random.uniform(-.13, .13), random.uniform(-.1, .1)
        tube([(px, py, WZ - .2), (px + dx * .4, py + dy * .4, WZ + H * .6), (px + dx, py + dy, WZ + H)], random.uniform(.011, .02), g if i % 3 else g2)
        if i % 5 == 0:
            cyl(px + dx, py + dy, WZ + H - .06, .032, .2, b, bevel=.012, seg=12)


def steg(x, y0, y1, w=1.5):
    for i in range(int((y1 - y0) / .2)):
        box(x + random.uniform(-.015, .015), y0 + .1 + i * .2, .0, w + random.uniform(-.03, .03), .18, .05, mat(random.choice(('#c08a55', '#b5803f', '#cf9a63')), .85, wood=True), .008)
    for y in (y0 + .5, (y0 + y1) / 2, y1 - .2):
        for s in (-1, 1):
            cyl(x + s * w * .46, y, -1.4, .075, 1.95, mat('#8a5a33', .9, wood=True), bevel=.02, seg=20)
            cyl(x + s * w * .46, y, .5, .085, .05, mat('#fff3dc', .7), bevel=.012, seg=20)


def hocker(x, y, c):
    z = ufer(x, y)
    st = mat('#5a6076', .5, .3)
    for s in (-1, 1):
        for q in (-1, 1):
            tube([(x + s * .2, y + q * .17, z), (x - s * .2, y + q * .17, z + .43)], .014, st)
    box(x, y, z + .42, .46, .4, .035, mat(c, .9), .012)


def angel(x, y, x2, y2, z0=.45, z1=1.55):
    tube([(x, y, z0), ((x + x2) / 2, (y + y2) / 2, (z0 + z1) / 2 + .03), (x2, y2, z1)], .011, mat('#7a4a2b', .6))
    tube([(x2, y2, z1), (x2 + .03, y2 + .12, WZ)], .003, mat('#ffffff', .4))
    ball(x2 + .03, y2 + .12, WZ + .03, .05, mat('#e8453c', .4), scale=(1, 1, 1.2), sub=2); cyl(x2 + .03, y2 + .12, WZ - .02, .046, .05, mat('#ffffff', .5), seg=16)


def verleih(x, y):
    z = .15
    box(x, y, z - .3, 5.4, 3.4, .4, mat('#c08a55', .85, wood=True), .02)
    box(x, y + .4, z + .1, 4.2, 2.4, 2.3, mat('#fff0d2', .85, noise=.06), .03)
    for i in range(14):
        box(x - 1.95 + i * .3, y - .83, z + .1, .04, .05, 2.3, mat('#e9d3a8', .9), 0)
    box(x - .5, y - .84, z + 1.0, 2.0, .06, 1.0, mat('#4a6a80', .5), .01); box(x - .5, y - .95, z + .95, 2.2, .3, .07, mat('#e8453c', .6), .015)
    for i in range(9):
        box(x - 1.38 + i * .22, y - 1.12, z + 2.02, .22, .62, .05, mat('#e8453c' if i % 2 else '#fff6e6', .8), .006).rotation_euler.x = .42
    box(x - .5, y - .87, z + 1.35, 1.3, .03, .42, mat('#ffffff', .8), .01); text('ZU', x - .5, y - .9, z + 1.56, .34, mat('#e8453c', .7), extrude=.006)
    for s in (-1, 1):
        o = box(x + s * 1.2, y + .4, z + 2.72, 2.62, 3.0, .1, mat('#4f9fb0', .8, noise=.2), .02); o.rotation_euler.y = s * .38
    box(x, y - .9, z + 2.55, 3.4, .08, .52, mat('#2f7f98', .6), .03); text('TRETBOOTE', x, y - .97, z + 2.81, .4, mat('#fff3d2', emit=.2), extrude=.02)
    steg(x - 1.4, y - 9, y - 1.6, 1.8)


def baum(x, y, h, s, c):
    z = drueben(x, y) if y > 60 else ufer(x, y); t = tree(x, y, h, c, s=s)
    return t


reset(31)
gras, sand = mat('#6cbf43', .95, color2='#8dd35a', noise_scale=.5), mat('#e6cd94', .95, noise=.2, noise_scale=2)
flaeche(-60, 60, -46, 2, 240, 110, ufer, gras)
flaeche(-60, 60, -1.0, 3, 260, 22, lambda x, y: ufer(x, y) + .035 - .1 * glatt(-.45, -.95, y + .25 * math.sin(x * .55) * -1), sand)
flaeche(-130, 130, 104, 170, 200, 60, drueben, gras)
wm = mat('#2f9fc4', .16, color2='#53bfd6', noise_scale=.22, bump=.12)
flaeche(-130, 130, -1.2, 113, 8, 8, lambda x, y: WZ, wm)
for s in (-1, 1):         # Ufer links und rechts
    flaeche(min(s * 95, s * 170), max(s * 95, s * 170), -60, 170, 30, 90, lambda x, y: -1 + 2.2 * glatt(96, 103, abs(x) + 2.5 * mn.noise(Vector((y * .05, s, 0)))) + max(0, abs(x) - 110) * .12, gras)
for i in range(26):
    for s in (-1, 1):
        y = -40 + i * 7.6 + random.uniform(-2, 2); tree(s * random.uniform(106, 122), y, random.uniform(6, 9), random.choice(('#4f9e35', '#5aad3e', '#458f33')), s=random.uniform(1.8, 2.6))
for i in range(34):
    x = -112 + i * 6.8 + random.uniform(-2, 2)
    if abs(x - 14) > 9:
        tree(x, random.uniform(120, 132), random.uniform(6, 9), random.choice(('#4f9e35', '#5aad3e', '#66b548')), s=random.uniform(1.7, 2.6))
for i in range(30):
    x = -58 + i * 4.0 + random.uniform(-1.2, 1.2); tree(x, random.uniform(-23, -16), random.uniform(5, 7), random.choice(('#4f9e35', '#5aad3e', '#66b548')), s=random.uniform(1.4, 2.0))
for x, y, h, s in ((-15.5, -7.5, 5.4, 1.5), (16.5, -6.5, 5.2, 1.5), (-24, -4, 5.6, 1.6), (25, -5, 5.2, 1.5)):
    tree(x, y, h, '#5fb03f', s=s)
for i in range(12):
    bush(-45 + i * 8 + random.uniform(-2, 2), -12.5 + random.uniform(-1, 1), random.uniform(.6, 1.0))
# ferne Huegel
for a in range(0, 360, 20):
    ball(math.cos(math.radians(a)) * 240, 40 + math.sin(math.radians(a)) * 240, -22, 60, mat(('#8cc873', '#7dbd68', '#9ad081')[a // 20 % 3], 1), scale=(1.1, 1.1, random.uniform(.62, .85)), sub=3)
for x, y, z, s in ((-60, 230, 62, 9), (20, 240, 74, 11), (95, 220, 58, 8), (-120, 60, 60, 9), (130, 40, 66, 10), (-40, -190, 58, 9), (50, -200, 66, 11)):
    cloud(x, y, z, s)
for i, (x, y) in enumerate(HOCKER):
    hocker(x, y, ('#3f7fd1', '#e8553c', '#5db04a', '#ffb52e')[i % 4])
    if i != 6:
        angel(x + .42, y + .35, x + .55, y + 2.9)
        box(x - .48, y + .1, ufer(x, y), .3, .22, .2, mat(('#5db04a', '#3f7fd1', '#e8553c')[i % 3], .7), .02)
steg(6.9, -1.6, 7.5)
for x, y in ((-12.6, .5), (-11.2, 1.0), (14.4, .7), (16, 1.0), (5.4, .9), (8.5, 1.1), (-17, .6), (20, .8), (-22, .8)):
    schilf(x, y)
grass(-16, -9, 16, -1.2, 900, '#7ccb4c', .1); flowers(-15, -9, 15, -2.4, 150)
bench(-5.2, -6.2, 180); bench(3.4, -6.4, 180)      # Lehne zum Wald, Blick zum See
for x in (-11.5, 11.5):
    lamp_post(x, -5.6)
verleih(14, 116)
for i, x in enumerate((9.2, 6.4)):                 # Schwaene am anderen Ufer (nur Umriss)
    pass
import bl
bl._sun((-54, 0, 14), 3.3, '#fff0d2', 2.0)
bl._world('#6cc4f5', '#e2f5ff', .95)
ANKER = {'irmi': (-.3, -1.0, 0), 'steg': (6.9, 5.5, .05), 'bank': (-5.2, -6.2, 0), 'bank2': (3.4, -6.4, 0), 'schwan': (0, 70, WZ), 'verleih': (12.6, 109, .15)}
for i, (x, y) in enumerate(HOCKER):
    ANKER['h%d' % i] = (x, y, ufer(x, y))
ANSICHT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
if ANSICHT == 'b':
    vor = set(bpy.data.objects)
    schwanboot.schwan(loch='--loch' in sys.argv, pedal=True)
    e = bpy.data.objects.new('schwan', None); bpy.context.scene.collection.objects.link(e); e.location = (0, 70, WZ); e.rotation_euler.z = math.radians(-90)
    for o in bpy.data.objects:
        if o not in vor and o != e and o.parent is None:
            o.parent = e
camera((-3.2, -5.2, 1.7), (.6, 6, .9), 26)
render('seetag', ANSICHT, ANKER)
