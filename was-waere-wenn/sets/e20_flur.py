"""Folge 20: der Flur, Hauptort der Folge. Offen nach -y (Kamera). Raum x -2.2..3.3, y -2.6..2.4, Boden z 0, Decke 2.7.
Zustaende (--view): t Alltag, Sonne | a Abend, eine Lampe | n vor sechs Jahren, dunkel, nur Licht durch die Haustuer; kein Zettel, kein Seil | s schief in der Luft (rechts tief, 9 Grad), Loch, Seil haengt hindurch, Jacken weg
                    | e danach, Abend: Loch mit Zettelstelle, Haustuer schief und offen, draussen blau
Links die HAUSTUER (Wand x -2.2, y .35..1.25). In der Rueckwand (y 2.4) der KUECHENDURCHGANG x -1.85..-.95 mit Messstrichen am Rahmen (bei 4 ein Name in Kinderschrift, N falsch herum), daneben OPAS FOTO (-.62, 1.6),
dann die GARDEROBE x -.35..0.75, darunter der ZETTEL (ZX, ZY). Rechts die TREPPE nach rechts oben, Stufe k: Vorderkante x 1.15 + .27 (k-1), z .18 k, y 1.45..2.4; Pfosten (1.05, 1.5): dort haengt das SEIL.
Anker: zettel, loch, pfosten, tuer (Haustuer innen), kueche, stufe1..stufe8, neben (Platz links neben dem Zettel), neben2 (rechts). RAUM(x, y, z) = Hausmass -> Welt (nur bei s gekippt)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e8_g2hilfe as g8
from mathutils import Matrix, noise as mn
reset(22)
from e20_zettel import papier, knaeuel, blatt, seil
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 't'
assert VIEW in 'tanse'
KIPP, HD, ZX, ZY = (9 if VIEW == 's' else 0), 2.7, .2, 1.5
LOCH = VIEW in 'se'
R0 = random.Random(3)
T_ = Matrix.Rotation(math.radians(KIPP), 4, 'Y')


def RAUM(x, y, z=0):
    return tuple(T_ @ Vector((x, y, z)))


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


def netz(V, F, m, glatt=True):
    me = bpy.data.meshes.new('n'); me.from_pydata(V, [], F)
    if glatt:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('n', me); return bl._link(o, m)


WA, UN, WS_ = mat('#f6dcae', .93, noise=.06, noise_scale=1.6, bump=.1), mat('#7fae9f', .8, noise=.08, noise_scale=2), mat('#fff6e6', .6, noise=.04)
HO, HOD = mat('#a86d3d', .45, wood=True, noise=.2), mat('#7d4c2a', .5, wood=True, noise=.2)
# ---------- Boden: Dielen laufen nach rechts ----------
for j in range(27):
    y = -2.6 + (j + .5) * .186; x = -2.2 - R0.uniform(0, 1.2)
    while x < 3.3:
        l = R0.uniform(1.3, 2.1); a, b = x, min(x + l, 3.35); x += l + .004; c = mat(tint('#b98149', R0.choice([.86, .93, 1, 1.05])), .42, wood=True, noise=.2, bump=.12)
        teile = [(a, b)]
        if LOCH and abs(y - ZY) < .36 and a < ZX + .42 and b > ZX - .42:   # gebrochene Dielen
            q = .40 * math.sqrt(max(.05, 1 - ((y - ZY) / .40) ** 2)); teile = [(a, ZX - q + R0.uniform(-.07, .05)), (ZX + q + R0.uniform(-.05, .07), b)]
        for a, b in teile:
            if b - a > .03: box((a + b) / 2, y, -.05, b - a - .004, .182, .05, c, .004)
if LOCH:
    for i in range(15):                          # Splitter zeigen nach unten
        a = i / 15 * 6.283; q = .36; o = box(0, 0, 0, .05, .2 * R0.uniform(.6, 1.3), .025, mat('#d9ab74', .8, wood=True), .004); o.location = (ZX + math.cos(a) * q, ZY + math.sin(a) * q, -.09); o.rotation_euler = (-R0.uniform(.8, 1.3), 0, a - math.pi / 2)
else:
    o = cyl(ZX, ZY, -.006, .2, .008, mat('#8d5f35', .6, wood=True, noise=.2), bevel=.003)       # Delle: die Dielen haben nachgegeben
if VIEW != 's':
    box(.5, -.1, -.3, 6.5, 5.6, .06, '#3a271a', 0)
else:
    for y in (.9, 2.1): box(.5, y, -.24, 6.2, .14, .18, HOD, .01)
# Laeufer, vom Staubsauger umfahren: helle Kurve um den Zettel
nx, ny = 60, 14
netz([(-2.0 + 4.1 * i / nx, -.75 + 1.15 * j / ny, .010 + .003 * math.sin(i * .7 + j)) for j in range(ny + 1) for i in range(nx + 1)], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], mat('#a9473f', 1, noise=.22, noise_scale=40, bump=.7))
for y in (-.66, .31): box(.05, y, .012, 4.1, .06, .004, mat('#eccb8c', 1, noise=.2, noise_scale=40, bump=.6), 0)
if VIEW in 'ta':
    P = [(ZX + math.cos(a) * .62, ZY - .02 + math.sin(a) * .5) for a in [math.radians(180 + i * 4.5) for i in range(41)]]
    _r = lambda f: [(ZX + math.cos(math.radians(180 + i * 4.5)) * .62 * f, ZY - .02 + math.sin(math.radians(180 + i * 4.5)) * .5 * f, .0035) for i in range(41)]
    netz(_r(.84) + _r(1.16), [(i, i + 1, 42 + i, 41 + i) for i in range(40)], mat('#d6a468', .4, wood=True), False)   # ein Band statt einzelner Kisten (die flackerten schwarz)

# ---------- Waende ----------
KA, KB = -1.85, -.95                              # Durchgang zur Kueche
for a, b in ((-2.3, KA), (KB, 3.4)): box((a + b) / 2, 2.5, 0, b - a, .2, HD, WA, 0)
box((KA + KB) / 2, 2.5, 2.05, KB - KA, .2, HD - 2.05, WA, 0)
box(3.4, -.1, 0, .2, 5.2, HD, WA, 0)
TA, TB = .35, 1.25                                # Haustuer
for a, b in ((-2.6, TA), (TB, 2.6)): box(-2.3, (a + b) / 2, 0, .2, b - a, HD, WA, 0)
box(-2.3, (TA + TB) / 2, 2.08, .2, TB - TA, HD - 2.08, WA, 0)
for a, b in ((KB + .08, 1.1),):
    box((a + b) / 2, 2.388, 0, b - a, .025, .9, UN, 0); box((a + b) / 2, 2.37, .9, b - a, .06, .05, WS_, .01); box((a + b) / 2, 2.37, 0, b - a, .06, .12, WS_, .01)
for a, b in ((-2.6, TA - .1), (TB + .1, 2.4)): box(-2.188, (a + b) / 2, 0, .025, b - a, .9, UN, 0); box(-2.17, (a + b) / 2, .9, .06, b - a, .05, WS_, .01); box(-2.17, (a + b) / 2, 0, .06, b - a, .12, WS_, .01)
box(.55, -.1, HD, 6.0, 5.4, .12, mat('#f7efe0', .95), 0)
# Kuechendurchgang: Rahmen, Messstriche, Kueche dahinter
for x in (KA - .04, KB + .04): box(x, 2.38, 0, .1, .1, 2.09, WS_, .012)
box((KA + KB) / 2, 2.38, 2.05, KB - KA + .2, .1, .1, WS_, .012)
BLAU = mat('#2a58bd', .8)
for z, n, b in ((1.02, '4', .06), (1.12, '5', .04), (1.2, '6', .04), (1.27, '7', .04), (1.33, '8', .04), (1.39, '9', .04)) if VIEW != 'n' else ((.86, '2', .04), (.95, '3', .04), (1.02, '4', .04)):
    box(KB + .02, 2.327, z, b, .004, .008, BLAU if n == '4' and VIEW != 'n' else HOD, 0); text(n, KB + .068, 2.326, z + .012, .045, HOD, extrude=.0008)
if VIEW != 'n':                                   # DU mit vier, eigenhaendig: ICH, dazu ein falsches N
    def st(P): tube([(KB + .012 + a * .05, 2.324, 1.045 + b * .055) for a, b in P], .0032, BLAU)
    st([(0, 0), (.05, 1)]); st([(.9, .9), (.35, 1), (.3, .1), (.9, 0)]); st([(1.15, 0), (1.2, 1)]); st([(1.75, 0), (1.7, .95)]); st([(1.2, .5), (1.72, .45)])
    tube([(KB + .012 + a * .05, 2.324, .95 + b * .055) for a, b in ((.4, 1), (.42, 0), (1.05, 1), (1.1, 0))], .0032, BLAU)
kw = mat('#e9f1dc', .9, noise=.05); hell = {'t': 1, 'a': 1, 'n': 0, 's': 1, 'e': .8}[VIEW]
box((KA + KB) / 2 - .4, 4.6, 0, 4.2, .1, HD, kw, 0); box(-3.3, 3.6, 0, .1, 2.2, HD, kw, 0); box(.35, 3.6, 0, .1, 2.2, HD, kw, 0); box(-1.5, 3.6, -.05, 4, 2.2, .05, mat('#d9c9a8', .5, noise=.1), 0); box(-1.5, 3.6, HD, 4, 2.2, .08, '#f7efe0', 0)
box(-1.4, 4.3, 0, 1.7, .55, .86, mat('#e8efe6', .5), .02); box(-1.4, 4.28, .86, 1.8, .62, .05, HO, .015); window(-1.4, 4.54, 1.2, 1.0, .95, glass='#a9dcff' if VIEW in 'ts' else '#27356e'); cyl(-1.85, 4.25, .91, .13, .16, mat('#d9534a', .35, .2), bevel=.02)
# Opas Foto
gx, gz = -.62, 1.42
def foto():
    box(0, 0, 0, .4, .035, .5, HOD, .012); box(0, -.022, .045, .31, .006, .41, mat('#e6d3ae', .8), 0); y = -.027
    for x, z, r, c, sc in ((0, .27, .085, '#e0b894', (1, .06, 1.12)), (0, .1, .13, '#7f8f6a', (1.05, .05, .62))): ball(x, y, z, r, mat(c, .8), scale=sc, sub=3)
    ball(0, y - .006, .345, .078, mat('#d9d6d2', .9), scale=(1.12, .06, .42), sub=3); ball(0, y - .009, .232, .04, mat('#d9d6d2', .9), scale=(1.3, .06, .4), sub=3); ball(0, y - .009, .262, .017, mat('#cf9a78', .8), scale=(1, .1, 1), sub=2)
    for s in (-1, 1): ball(s * .03, y - .008, .288, .0075, mat('#2a2030', .5), scale=(1, .1, 1), sub=2)
_v = set(o.name for o in bpy.data.objects); foto()
M4 = Matrix.Translation((gx, 2.37, gz + .5)) @ Matrix.Rotation(math.radians(-KIPP), 4, 'Y') @ Matrix.Translation((0, 0, -.5))
for o in bpy.data.objects:
    if o.name not in _v: o.matrix_basis = M4 @ o.matrix_basis
# ---------- Garderobe ----------
box(.2, 2.36, 1.72, 1.2, .05, .14, HO, .012); box(.2, 2.28, 1.9, 1.24, .2, .03, HO, .01)
JACKEN = {'t': '#3f6fc0 #c0504a #e0a83c #5f8a56 #8a5fb0', 'a': '#3f6fc0 #c0504a #e0a83c #5f8a56 #8a5fb0', 'n': '#5f8a56 #8a5fb0', 's': '', 'e': '#3f6fc0 #c0504a'}[VIEW].split()
for i in range(5):
    x = -.28 + i * .24; tube([(x, 2.33, 1.8), (x, 2.24, 1.77), (x, 2.22, 1.83)], .011, mat('#d9b04a', .3, .7))
    if i < len(JACKEN):
        c = JACKEN[i]; m = mat(c, .95, noise=.18, noise_scale=14, bump=.35); l = (.78, .66, .84, .72, .62)[i]; h = l / 2
        prism([(-.05, h), (.05, h), (.14, h - .07), (.17, -h + .02), (.05, -h - .015), (-.06, -h + .01), (-.16, -h), (-.14, h - .07)], .14, m, (x, 2.22, 1.79 - h), (0, 0, 0), bevel=.035)
        for q in (-1, 1): tube([(x + q * .11, 2.2, 1.72), (x + q * .165, 2.17, 1.5), (x + q * .155, 2.16, 1.74 - l * .62)], .04, m)
        cyl(x, 2.21, 1.74, .06, .07, mat(tint(c, .8), .95), r2=.072, bevel=.015); box(x, 2.142, 1.8 - l, .012, .006, l - .1, mat(tint(c, .7), .8), .002)
box(.2, 2.24, 1.93, .3, .17, .11, mat('#5b7fb0', .8), .04)      # Muetzenfach
if VIEW in 'tan':
    for i, c in enumerate(('#d63c30', '#4a3428', '#f2b632')):
        for s in (0, 1): ball(.95 + .0 * i, 2.18 - i * .19 - s * .085, .045, .05, mat(c, .6), scale=(1.9, .8, .8), sub=3)
# ---------- Treppe ----------
for k in range(1, 9):
    x = 1.15 + .27 * (k - 1); box(x + .135 + .27 * 2, 1.925, .18 * (k - 1), .27 * 5 if k < 5 else .27, .95, .15, WS_, .005) if False else None
    box(x + .1, 1.925, 0, .02, .95, .18 * k - .03, WS_, .003); box(x + .125, 1.925, .18 * k - .03, .31, .99, .03, HO, .008)
    prism([(x + .1, 0), (x + .37, 0), (x + .37, .18 * k - .03), (x + .1, .18 * k - .03)], .02, WS_, (0, 1.46, 0))
    box(x + .13, 1.5, .18 * k, .035, .035, .8, WS_, .008)
box(1.05, 1.5, 0, .11, .11, 1.12, HOD, .015); ball(1.05, 1.5, 1.18, .075, HOD); tube([(1.05, 1.5, 1.0), (1.28, 1.5, 1.0), (3.3, 1.5, 2.36)], .032, HOD)
# ---------- Haustuer ----------
for y in (TA - .05, TB + .05): box(-2.19, y, 0, .08, .1, 2.13, WS_, .012)
box(-2.19, (TA + TB) / 2, 2.08, .08, TB - TA + .2, .1, WS_, .012)
ROT = mat('#c93a34', .45, noise=.06)
_v = set(o.name for o in bpy.data.objects)
box(0, .45, 0, .05, .88, 2.05, ROT, .01)
for z, h in ((.2, .6), (.95, .35)): box(.03, .45, z, .02, .6, h, mat('#b02f2c', .5), .012)
for q in (-.17, .17): box(.01, .45 + q, 1.45, .06, .27, .42, mat('#cfe4f5' if VIEW in 'ts' else '#8fb0ea', .1, emit={'t': .9, 's': .9, 'a': .1, 'n': 1.3, 'e': .2}[VIEW]), .006)
ball(.07, .8, 1.02, .035, mat('#e2ab3c', .3, .7))
wi = {'e': 62, 's': 8}.get(VIEW, 0); M4 = (Matrix.Translation((-2.28, TB - .01, .012)) @ Matrix.Rotation(math.radians(wi), 4, 'Z') @ Matrix.Scale(-1, 4, (0, 1, 0)) if VIEW == 'e' else Matrix.Translation((-2.28, TA + .01, .012)) @ Matrix.Rotation(math.radians(-wi), 4, 'Z')) @ Matrix.Rotation(math.radians(-3 if VIEW == 'e' else 0), 4, 'X')
for o in bpy.data.objects:
    if o.name not in _v: o.matrix_basis = M4 @ o.matrix_basis
if VIEW == 'e':                                   # Vorgarten im Dunkeln
    terrain(40, 60, mat('#3f7a4a', .95, noise=.25), x=-22.4, z=-.05, res=8); box(-4.5, .8, -.04, 4.2, .9, .05, mat('#a99a86', .9, noise=.2), .01)
    for i in range(16): prism([(-.05, 0), (.05, 0), (.05, .8), (0, .86), (-.05, .8)], .03, mat('#e8e2d6', .8), (-6.6, -1.6 + i * .3 + (0 if i < 7 else .6), 0), (0, 0, 90))
    house(-15, 3, 6, 5, 5, '#c4a98a', '#7f3f3a', 90, 2, 3, lit=.6); tree(-10, 5.2, 5)
box(-1.75, .8, .012, .55, .8, .015, mat('#6f7f52', 1, noise=.3, noise_scale=40, bump=.9), .004)
# Lampe, haengt senkrecht
lx, ly = .55, .55; q = math.tan(math.radians(KIPP)); an = VIEW in 'ase'
tube([(lx, ly, HD), (lx + .42 * q, ly, HD - .42)], .008, '#3a3f55'); cyl(lx + .5 * q, ly, HD - .62, .19, .18, mat('#ffe9c0', .6, emit=2.2 if an else .15), r2=.1)

# ---------- Zettel, Seil ----------
if VIEW in 'ta':
    r = .095; knaeuel(ZX, ZY, r * .8, r); sm = mat('#d9b071', .95, noise=.25, noise_scale=30, bump=.6)
    for w in (20, 110):
        a = math.radians(w); tube([(ZX + math.cos(t / 24 * 6.283) * math.cos(a) * r, ZY + math.cos(t / 24 * 6.283) * math.sin(a) * r, r * .82 + math.sin(t / 24 * 6.283) * r * .9) for t in range(24)], .0065, sm, True)
    ball(ZX, ZY, r * 1.76, .02, sm, lumpy=.4, sub=3)
    P = [(ZX, ZY, r * 1.76), (.32, 1.44, .1), (.5, 1.36, .022), (.74, 1.4, .022), (.93, 1.44, .05), (.99, 1.44, .2)]
    for a, b in zip(P, P[1:]) if 'ohneseil' not in ' '.join(sys.argv) else (): seil(a, b, .009, .12)
if VIEW in 'tase':                                # Rolle Seil um den Pfosten
    n = 9 if VIEW in 'ta' else 3
    for i in range(n): tube([(1.05 + math.cos(t / 20 * 6.283) * (.085 + .008 * (i % 2)), 1.5 + math.sin(t / 20 * 6.283) * (.085 + .008 * (i % 2)), .2 + i * .028) for t in range(20)], .013, mat(('#d9b071', '#cfa361', '#e0bb80')[i % 3], .95, noise=.2, noise_scale=30, bump=.6), True)
if VIEW == 's' and 'ohneseil' not in ' '.join(sys.argv):   # Fahrten mit ohneseil im Namen einzeln rechnen: dort malt H.seil das Seil (Straenge zaehlen)
    seil((.98, 1.47, .22), (ZX + .16, ZY - .02, .0), .016, .2); seil((ZX + .16, ZY - .02, .0), (ZX - 1.0, ZY, -9.5), .016, .2)
for o in bpy.context.scene.objects:
    if KIPP and o.parent is None: o.matrix_basis = T_ @ o.matrix_basis
# Licht
if VIEW in 'ts':
    light_day(sun=(56, 0, -62), power=2.6, sky='#69b6f4', sky2='#e4f2ff', ambient=.5, soft=1.6); area(.4, -2.6, 2.3, 3.2, 62, '#fff0d8', rot=(66, 0, 0)); area(.4, .2, 2.55, 2.6, 16, '#ffe9c8', rot=(0, 0, 0)); point(-1.4, 3.6, 2.2, 45, '#fff3dc', .3); EX = .0
elif VIEW == 'a':
    bl._world('#4a4f8c', '#8a7fae', .34); point(lx, ly, 1.95, 55, '#ffcf8c', .16); point(-1.4, 3.6, 2.2, 60, '#ffd9a0', .3); area(.4, -2.6, 2.2, 3.2, 20, '#c9bdf0', rot=(66, 0, 0)); EX = .12
elif VIEW == 'n':                                 # dunkel, aber auf dem Handy lesbar: blaues Seitenlicht durch die Haustuer
    bl._world('#22306e', '#5a6bb4', .42); area(-2.05, .8, 1.66, .8, 34, '#bcd0ff', rot=(0, -90, 0)); area(.6, -2.4, 2.3, 3.0, 13, '#8fa4ea', rot=(62, 0, 0)); point(2.9, 1.9, 2.5, 2.2, '#ffcf8c', .2); EX = .3
else:
    g8.himmel([(0, '#ffb88a'), (.06, '#e09ab0'), (.16, '#7f82cc'), (.4, '#3a4a9c'), (.9, '#26347c')], .6); point(lx, ly, 1.95, 60, '#ffcf8c', .16); point(-1.4, 3.6, 2.2, 45, '#ffd9a0', .3); area(.4, -2.6, 2.2, 3.2, 24, '#d9c8f0', rot=(66, 0, 0)); area(-3.2, .8, 1.7, 1.2, 16, '#8fa8ff', rot=(0, -90, 0)); EX = .12
    ST_ = g8.Netz(); m = mat('#fff6d8', emit=1.6); R9 = random.Random(9)
    for i in range(150): a, e = R9.uniform(2.2, 4.2), R9.uniform(.16, .9); ST_.kugel(math.cos(a) * math.cos(e) * 180, math.sin(a) * math.cos(e) * 180, math.sin(e) * 180, R9.uniform(.12, .3), m)
    ST_.fertig()
camera((.3, -3.4, 1.35), (.2, 1.4, 1.0), 24)
AN = {'zettel': RAUM(ZX, ZY, .08), 'loch': RAUM(ZX, ZY, 0), 'pfosten': RAUM(1.05, 1.5, .3), 'tuer': RAUM(-1.7, .8), 'kueche': RAUM(-1.4, 2.35), 'neben': RAUM(-.38, 1.45), 'neben2': RAUM(.72, 1.0), 'foto': RAUM(gx, 2.34, gz + .27), 'strich': RAUM(KB + .02, 2.32, 1.02)}
for k in range(1, 9): AN['stufe%d' % k] = RAUM(1.15 + .27 * (k - 1) + .15, 1.9, .18 * k)
render('e20_flur', VIEW, AN, exposure=EX)
