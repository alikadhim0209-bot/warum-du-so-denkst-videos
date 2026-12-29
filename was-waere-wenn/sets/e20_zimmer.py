"""Folge 20: Wohnzimmer. Zustaende (--view):
 v gerade, Samstag 15:45, noch leer, Tisch gedeckt | g gerade, 300 Geschenke unter der Decke, Risse | s schief in der Luft, 16:12, 300 Geschenke, alles nach rechts gerutscht, Fenster zu
 h wie s, 17 Uhr, goldenes Licht, noch 100 Geschenke, Fenster rechts offen | r gelandet, Abend, leer, fast gerade
Raum im Hausmass: x -3.5..3.5, y -2.6..2.6, Boden z 0, Decke z HD. Danach ist ALLES um (0, 0, 0) gekippt: rechts tief (KIPP Grad). RAUM(x, y, z) = Hausmass -> Welt.
Offen nach -y (Kamera). Fenster in der Rueckwand (FX, 2.6), dahinter Himmel und die Daecher der Strasse tief unten."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e8_g2hilfe as g8
from mathutils import Matrix, noise as mn
reset(20)
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 's'
assert VIEW in 'vgshr'
KIPP, HD, FX, FB, FZ0, FZ1 = {'s': 9, 'h': 9, 'r': 1.6}.get(VIEW, 0), 3.05, -1.75, 1.9, .8, 2.15
R0 = random.Random(7)
RUTSCH, ANZAHL, GOLD = VIEW in 'shr', {'g': 300, 's': 300, 'h': 100}.get(VIEW, 0), VIEW in 'hr'
T_ = Matrix.Rotation(math.radians(KIPP), 4, 'Y')


def RAUM(x, y, z=0):
    return tuple(T_ @ Vector((x, y, z)))


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


def gruppe(fn, x=0, y=0, z=0, r=(0, 0, 0)):
    alt = set(o.name for o in bpy.data.objects); fn()
    M4 = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(r[2]), 4, 'Z') @ Matrix.Rotation(math.radians(r[1]), 4, 'Y') @ Matrix.Rotation(math.radians(r[0]), 4, 'X')
    for o in bpy.data.objects:
        if o.name not in alt:
            o.matrix_basis = M4 @ o.matrix_basis


# ---------- Raum ----------
WA, UN, WS_ = mat('#f7d99f', .93, noise=.06, noise_scale=1.6, bump=.1), mat('#5fa59b', .8, noise=.08, noise_scale=2), mat('#fff6e6', .6, noise=.04)
for i in range(22):                              # Dielen laufen nach hinten
    for j in range(4):
        box(-3.5 + (i + .5) * .3182, -4.6 + j * 2.3 + (i % 3) * .55, -.1, .312, 2.29, .1, mat(tint('#c08850', R0.choice([.84, .92, 1, 1.06])), .45, wood=True, noise=.2, bump=.12), .005)
box(0, -.8, -.16, 7.4, 7.6, .06, '#4a3020', 0)
for a, b in ((-3.6, FX - FB / 2), (FX + FB / 2, 3.6)):
    box((a + b) / 2, 2.7, 0, b - a, .2, HD, WA, 0)
box(FX, 2.7, 0, FB, .2, FZ0, WA, 0); box(FX, 2.7, FZ1, FB, .2, HD - FZ1, WA, 0)
for s in (-1, 1):
    box(s * 3.6, -.9, 0, .2, 7.2, HD, WA, 0); box(s * 3.488, -.9, 0, .03, 7.2, .92, UN, 0); box(s * 3.47, -.9, .92, .06, 7.2, .06, WS_, .012); box(s * 3.47, -.9, 0, .06, 7.2, .13, WS_, .012)
box(FX, 2.588, 0, FB + .2, .03, FZ0 - .02, UN, 0); box(0, 2.57, 0, 7, .06, .13, WS_, .012)
for a, b in ((-3.5, FX - FB / 2 - .1), (FX + FB / 2 + .1, 3.5)):
    box((a + b) / 2, 2.588, 0, b - a, .03, .92, UN, 0); box((a + b) / 2, 2.57, .92, b - a, .06, .06, WS_, .012)
box(0, -.9, HD, 7.4, 7.4, .15, mat('#f7efe0', .95, noise=.06), 0)
for k in range(0 if VIEW == 'v' else 3):          # Risse in der Decke und oben an der Wand
    x, y = (-1.4, .2, 1.9)[k], 2.594; P = [(x, y, HD - .02)]
    for i in range(7):
        P.append((P[-1][0] + R0.uniform(-.14, .14), y, P[-1][2] - R0.uniform(.06, .13)))
    tube(P, .006, mat('#6d5138', .95))
# Fenster
fr = mat('#fffaf0', .45)
for x in (FX - FB / 2, FX, FX + FB / 2):
    if VIEW == 'h' and x > FX: gruppe(lambda: (box(-.44, 0, 0, .88, .05, .07, fr, .01), box(-.44, 0, 1.2, .88, .05, .07, fr, .01), box(-.86, 0, 0, .07, .05, 1.27, fr, .01), box(-.02, 0, 0, .07, .05, 1.27, fr, .01), box(-.44, 0, .05, .8, .012, 1.17, mat('#cfe8f8', .05, alpha=.3), 0)), x, 2.56, FZ0 + .05, (0, 0, 78))      # Fluegel offen, nach innen
    box(x, 2.62, FZ0, .09, .12, FZ1 - FZ0, fr, .012)
for z in (FZ0 - .03, FZ1 - .05):
    box(FX, 2.617, z, FB + .1, .13, .09, fr, .012)
box(FX, 2.52, FZ0 - .07, FB + .3, .26, .05, fr, .015)
tube([(FX - 1.35, 2.46, 2.36), (FX + 1.35, 2.46, 2.36)], .022, mat('#8a5a33', .5))


def tuch_(x0, x1, z0, z1, y, c, falten=9, seite=0):
    """Vorhang: haengt senkrecht in der Welt, also schraeg im gekippten Zimmer."""
    n, m = 60, 20; q = math.tan(math.radians(KIPP)); V = []
    for j in range(m + 1):
        for i in range(n + 1):
            u, v = i / n, j / m; z = z1 + (z0 - z1) * v
            V.append((x0 + (x1 - x0) * u + (z1 - z) * q, y + .035 * math.sin(u * falten * 6.283) * (.5 + .5 * v), z))
    me = bpy.data.meshes.new('v'); me.from_pydata(V, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)])
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('v', me); bl._link(o, mat(c, .95, noise=.1, noise_scale=20))


tuch_(FX - 1.3, FX - .92, .5, 2.34, 2.42, '#e2684f'); tuch_(FX + .85, FX + 1.25, .5, 2.34, 2.42, '#e2684f')
# Bilder haengen am Nagel senkrecht, also schraeg zur Wand
for x, z, w, h, a, b in ((.15, 1.95, .62, .5, '#8fd0ff', '#ffe28a'), (1.15, 2.05, .44, .58, '#ffb38a', '#fff3d6'), (2.35, 1.9, .7, .54, '#a9e0b0', '#ffffff')):
    gruppe(lambda: picture(0, 0, -h, w, h, a, b), x, 2.58, z, (0, -KIPP, 0))
# Heizung unter dem Fenster
for i in range(13):
    box(FX - .72 + i * .12, 2.46, .16, .085, .11, .5, mat('#fbf6ea', .4), .03)


# ---------- Moebel, nach rechts gerutscht ----------
def sofa():
    c, k = mat('#3f7fae', .95, noise=.12, noise_scale=14, bump=.2), mat('#4d92c2', .95, noise=.1, noise_scale=14)
    box(0, 0, .12, 2.1, .9, .33, c, .1); box(0, .36, .38, 2.1, .28, .6, c, .12)
    for s in (-1, 1):
        box(s * 1.0, 0, .12, .26, .95, .56, c, .11); box(s * .44, -.06, .43, .87, .76, .17, k, .07)
        for q in (-.35, .35): cyl(s * .9, q, 0, .035, .13, mat('#6b4226', .6))
    box(.62, .12, .6, .42, .15, .4, mat('#ffb03a', .95), .07, 14)


def tisch():
    h = mat('#a86d3d', .45, wood=True, noise=.2)
    box(0, 0, .71, 1.5, .85, .05, h, .02)
    for sx in (-1, 1):
        for sy in (-1, 1): box(sx * .66, sy * .35, 0, .07, .07, .72, h, .012)


def stuhl():
    h = mat('#d9934e', .5, wood=True, noise=.2)
    box(0, 0, .43, .42, .42, .045, h, .015)
    for sx in (-1, 1):
        for sy in (-1, 1): box(sx * .18, sy * .18, 0, .045, .045, .43 if sy < 0 else .95, h, .01)
    for z in (.62, .8): box(0, .18, z, .36, .03, .09, h, .01)


if RUTSCH:
    gruppe(sofa, 2.35, 1.95, 0, (0, 0, -6)); gruppe(tisch, 2.55, .15, .0, (0, 0, 74))
    gruppe(stuhl, 2.95, -1.25, .24, (0, 82, 20)); gruppe(stuhl, 1.6, 1.0, .22, (-78, 0, 150))
    box(2.9, -.35, .765, .5, .36, .012, mat('#ffffff', .8), .004)
else:                                            # aufgeraeumt: Sofa hinten Mitte, gedeckter Tisch rechts davor
    gruppe(sofa, .75, 1.95, 0); gruppe(tisch, 2.2, .35, 0)
    for x, y, w in ((1.7, -.35, 180), (2.7, -.35, 180), (1.7, 1.05, 0), (2.7, 1.05, 0)): gruppe(stuhl, x, y, 0, (0, 0, w))
    box(2.2, .35, .762, 1.56, .9, .008, mat('#fdf6e6', .9, noise=.05, bump=.2), .004)
    for x, y in ((1.7, .1), (2.65, .1), (1.7, .62), (2.65, .62)): cyl(x, y, .77, .12, .015, mat('#ffffff', .25), r2=.14, bevel=.004)
# Regal links ist festgeschraubt, die Buecher liegen rechts
box(-3.3, -.2, 0, .32, 1.3, 1.75, mat('#8f5a34', .55, wood=True), .02)
for z in (.12, .52, .92, 1.32):
    box(-3.17, -.2, z, .2, 1.2, .34, mat('#5a361f', .9), 0)
    for i in range(R0.randint(1, 4) if RUTSCH else 14):
        box(-3.13, -.72 + i * .075, z, .17, .06, R0.uniform(.22, .3), mat(R0.choice(['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#8a5fd0']), .8), .008)
for i in range(16 if RUTSCH else 0):
    x, y = 3.42 - abs(R0.gauss(0, .5)), R0.uniform(-2.4, 1.2); box(x, y, .002 + (i % 3) * .035, .24, .17, .035, mat(R0.choice(['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#f4efe2', '#8a5fd0']), .8), .006, R0.uniform(0, 180))
# Teppich, vorn hochgeschoben
nx, ny = 70, 24; V = []
for j in range(ny + 1):
    for i in range(nx + 1):
        u, v = i / nx, j / ny; f = max(0, min(1, (u - .52) / .4)) if RUTSCH else 0; V.append((-1.7 + 2.9 * u - .5 * f * f, -1.35 + 2.0 * v + .05 * math.sin(u * 9), .012 + .085 * f * (.5 + .5 * math.sin(u * 62 + .5 * math.sin(v * 5)))))
me = bpy.data.meshes.new('te'); me.from_pydata(V, [], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
tm = [mat('#b8433f', 1, noise=.2, noise_scale=40, bump=.7), mat('#f0cf94', 1, noise=.2, noise_scale=40, bump=.7)]
for q in tm: me.materials.append(q)
for p in me.polygons:
    p.use_smooth = True; i, j = p.index % nx, p.index // nx; p.material_index = 1 if (3 <= j <= 4 or ny - 5 <= j <= ny - 4 or 4 <= i <= 6) else 0
bl._link(bpy.data.objects.new('te', me))
# Torte, Teller
TO_ = (3.28, .5, .84, (0, 62, 0)) if RUTSCH else (2.2, .36, .79, (0, 0, 0))
box(*((2.75, .5, .76) if RUTSCH else (2.2, .36, .77)), .3, .3, .02, mat('#ffffff', .3), .01)
gruppe(lambda: (cyl(0, 0, 0, .16, .11, mat('#ffe9d2', .6), bevel=.02), cyl(0, 0, .1, .165, .03, mat('#ff8ab0', .4), bevel=.012), [cyl(math.cos(i * .628) * .11, math.sin(i * .628) * .11, .12, .007, .08, mat(('#3f8fd0', '#ffd23e', '#37a86b')[i % 3], .5)) for i in range(10)]), *TO_)

# ---------- dreihundert Geschenke ----------
FARB = (('#e2453a', '#ffe28a'), ('#2f8fdc', '#ffffff'), ('#f2b632', '#d63c30'), ('#37a86b', '#ffffff'), ('#a05fc8', '#ffd23e'), ('#ff8ab0', '#ffffff'), ('#40b7b5', '#e2453a'), ('#fff4dc', '#e2453a'), ('#ff8a3c', '#3f5fb5'))


def geschenk(x, y, z, a, b, h, c, s, r=(0, 0, 0)):
    """Paeckchen mit Schleife, Mitte (x, y, z). c Papier, s Band."""
    def f():
        box(0, 0, -h / 2, a, b, h, mat(c, .42, noise=.05, noise_scale=5), .012); m = mat(s, .3)
        box(0, 0, -h / 2 - .004, .04 + a * .06, b + .008, h + .008, m, .004); box(0, 0, -h / 2 - .004, a + .008, .04 + b * .06, h + .008, m, .004)
        for q in (-1, 1):                        # Schleife unten: es haengt kopfueber an der Decke
            o = ball(q * .055, 0, -h / 2 - .03, .05, m, scale=(1.15, .5, .62), sub=2); o.rotation_euler = (0, q * .5, 0)
        ball(0, 0, -h / 2 - .022, .022, m, sub=2)
        P = [(.01, 0, -h / 2 - .02)]
        for i in range(1, 7): P.append((.01 + .02 * math.sin(i * 1.4 + x * 9), .015 * math.sin(i + y * 7), -h / 2 - .02 - i * .035))
        tube(P, .006, m)
    gruppe(f, x, y, z, r)


N = 0; GESCHENKE, _GEH = [], set(o.name for o in bpy.data.objects)
for lage, (z0, dx) in enumerate(((HD - .19, .44), (HD - .53, .5), (HD - .85, .62))):      # drei Lagen unter der Decke, unten lichter
    ny_ = int(6.0 / dx); nx_ = int(6.8 / dx)
    for j in range(ny_):
        for i in range(nx_):
            x, y = -3.4 + dx * (i + .5 + (lage % 2) * .3), -3.4 + dx * (j + .5)
            if VIEW == 'h' and R0.random() < .62 and N < 100: continue
            if x > 3.25 or y > 2.35 or N >= ANZAHL or (lage == 2 and R0.random() < .45) or (lage == 2 and abs(x) < 1.2 and y < .3):
                continue
            a, b, h = R0.uniform(.26, dx * .96), R0.uniform(.26, dx * .96), R0.uniform(.2, .34); c, s = R0.choice(FARB)
            geschenk(x + R0.uniform(-.03, .03), y + R0.uniform(-.03, .03), z0 + R0.uniform(-.03, .03) + (.34 - h) / 2, a, b, h, c, s, (R0.uniform(-6, 6), R0.uniform(-6, 6), R0.uniform(-25, 25))); N += 1
            if VIEW == 'g' and '--fahrt' in sys.argv: _nm = set(o.name for o in bpy.data.objects); GESCHENKE.append(_nm - _GEH); _GEH |= _nm      # je Geschenk die Namen seiner Teile (Kapitel 06 laesst sie steigen)
print('GESCHENKE', N, flush=True)
for o in bpy.context.scene.objects:
    if o.parent is None:
        o.matrix_basis = T_ @ o.matrix_basis
# ---------- draussen ----------
if GOLD: light_day(sun=(72, 0, 200), power=3.6, sky='#86aee6', sky2='#ffd9a0', ambient=.5, soft=2.2, warm='#ffbf74')
else: light_day(sun=(52, 0, 205), power=3.0, sky='#5db4f5', sky2='#e4f2ff', ambient=.55, soft=1.6)
for i in range(9):                               # Daecher tief unten
    x = -26 + i * 6.5; house(x, 34 + (i % 2) * 5, 5.4, 6, 5.2, ('#ffe3a4', '#f4b8a4', '#c4dcec', '#cfe6b6')[i % 4], ('#a34a3c', '#b9523c', '#7f4a4e')[i % 3], 0, 2, 3)
for o in list(bpy.context.scene.objects)[-9 * 40:]:
    if o.location.y > 25 and VIEW in 'sh': o.location.z -= 11
cloud(-9, 30, 4.5, 1.6); cloud(2, 42, 7, 2.0)
area(0, -3.6, 2.2, 3.6, 95, '#fff0d8', rot=(68, 0, 0)); area(0, .2, 1.95, 2.6, 22, '#ffe6c0', rot=(180, 0, 0)); area(FX - .1, 2.3, 1.5, 1.7, 60 if GOLD else 45, '#ffd08a' if GOLD else '#f2f8ff', rot=(-80, 0, 0))
camera((0, -5, 1.5), (0, 1, 1.5), 22)
render('e20_zimmer', VIEW, {'mitte': RAUM(-.6, -.3), 'tischplatte': RAUM(2.2, .35, .77), 'sofa': RAUM(.75, 1.75), 'handy': RAUM(-3.1, -.6, 1.4), 'raus': RAUM(FX + .45, 2.6, 1.5), 'decke': RAUM(0, 0, HD), 'du': RAUM(-.35, -.55), 'papa': RAUM(1.55, -.75), 'oma': RAUM(.95, .75), 'fenster': RAUM(FX, 2.2)}, exposure=.14)
