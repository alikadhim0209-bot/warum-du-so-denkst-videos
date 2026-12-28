"""Folge 14: euer Haus mit Vorgarten, Lattenzaun, Bushaltestelle und Strasse. Masse, Anker und Fahrten: sets/E14.md
Zustaende (--view):  d Do 6:00 blaue Stunde mit Muellauto, Klappe offen | z wie d, Klappe zu | f Fr frueh | g Fr Nachmittag | s Sa Tag | n Sa Nacht
                     m So frueh | t So Tag | a So Abend | o Mo 6:00 Morgenrot, Abdruck im Rasen, Zettel | p Di 6:00
Haltebucht: Fahrbahn bis y 4.4 zwischen x -9 und 12 (schraeg ein und aus), Gehweg dahinter 0,6 m, Mast (-1.6, 4.7); der Bus steht mit Front x -.6, Vordertuer am Gartentor.
Das BROT steht NICHT in der Kulisse, es kommt aus ep14-pausenbrot/shots3d/_h.js.
Fahrten: sets/fahrten/e14_haus.py. Neue Fahrt: dort eine Zeile in ALLE (gilt in jedem Zustand) oder JE['s'] ergaenzen, dann
  python3 sets/e14_haus.py --view s --fahrt b_name            (Entwurf)      ... --final  (fertig)
Aufbau aus eigenen Teilen, Helfer (paving, picket, geranien, leafify, hill ...) aus strasse.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e8_g2hilfe as g8
from bl import *
import bl
from mathutils import Matrix, noise as mn
exec(compile(g8.quelle('strasse', bis='# ---------- Boden, Strasse'), 'strasse.py', 'exec'), globals())
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 's'
WY, HL, HR, HB, HH, FIRST = 9.5, -4.4, 4.8, 17.0, 4.05, 7.9
FRUEH, NACHT = VIEW in 'dzop', VIEW == 'n'
NASS = VIEW in 'dz'
LAMPE = VIEW in 'dzna'
TIEF_FR, TIEF_SA = .04, .10                      # so tief liegt / steht das Brot im Rasen (m unter 0)
FR, SA = (.2, 7.2, 2.0, 1.6), (2.2, 6.3, 3.2, 1.1)   # Mitte x, y, Breite x, Tiefe y


def gruppe(fn, x=0, y=0, z=0, rot=0, kipp=(0, 0)):
    """fn baut um (0, 0); danach alles gemeinsam drehen, kippen und hinstellen."""
    alt = set(o.name for o in bpy.data.objects); r = fn()
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Rotation(math.radians(kipp[0]), 4, 'X') @ Matrix.Rotation(math.radians(kipp[1]), 4, 'Y')
    for o in bpy.data.objects:
        if o.name not in alt:
            o.matrix_basis = T @ o.matrix_basis
    return r


# ---------- Rasen ----------
def _drin(x, y, r, rand=0.0):
    return abs(x - r[0]) < r[2] / 2 + rand and abs(y - r[1]) < r[3] / 2 + rand


DRUCK = [(FR, TIEF_FR)] if VIEW in 'fg' else [(SA, TIEF_SA)] if VIEW in 'snmtao' else []


def bodenhoehe(x, y):
    h = .022 * mn.noise(Vector((x * 1.3, y * 1.3, 2))) + .012 * mn.noise(Vector((x * 4, y * 4, 7)))
    if VIEW == 'p' and _drin(x, y, SA):
        h -= .02
    for r, t in DRUCK:
        dx, dy = abs(x - r[0]) - r[2] / 2, abs(y - r[1]) - r[3] / 2
        q = max(dx, dy)
        if q < 0:
            h = -t * min(1, -q / .05) + h * .25
        elif q < .22:
            h += .05 * math.sin((1 - q / .22) * 3.14 * .9 + .15)      # Wulst am Rand
    return h


def gelaende(x0, y0, x1, y1, m, f, s=.06):
    nx, ny = int((x1 - x0) / s), int((y1 - y0) / s)
    V = [(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    o = mesh([(x, y, f(x, y)) for x, y in V], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], m)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


GRUEN = ('#6cb83c', '#93cc4e', '#4c9a33', '#b3c95c')


def halme(x0, y0, x1, y1, per, h, f=lambda x, y: 0, frei=()):
    """Grashalme auf Hoehe f, ungleich dicht und hoch; in den Abdruecken liegen sie flach."""
    R = random.Random(int(x0 * 7 + y0 * 31) + 5)
    for c, teil in zip(GRUEN, (.42, .28, .22, .08)):
        V, F = [], []
        for _ in range(int((x1 - x0) * (y1 - y0) * per * teil)):
            x, y = R.uniform(x0, x1), R.uniform(y0, y1)
            if any(a < x < c_ and b < y < d for a, b, c_, d in frei):
                continue
            platt = any(_drin(x, y, r) for r, _ in DRUCK)
            dick = .75 + .5 * mn.noise(Vector((x * .9, y * .9, 4)))
            q, a = R.uniform(.5, 1.35) * h * dick, R.random() * 6.283
            dx, dy = math.cos(a) * .008, math.sin(a) * .008
            bx, by = R.gauss(0, .022), R.gauss(0, .022)
            if platt and VIEW == 'o' and R.random() < .8:
                continue
            if platt:
                bx, by, q = R.uniform(-.06, .06), R.uniform(-.06, .06), .012
            z, i = f(x, y) - .004, len(V)
            V += [(x - dx, y - dy, z), (x + dx, y + dy, z), (x + bx * .5 + dx * .6, y + by * .5 + dy * .6, z + q * .6), (x + bx * 1.3, y + by * 1.3, z + q)]
            F += [(i, i + 1, i + 2), (i, i + 2, i + 3)]
        mesh(V, F, mat(c, .45 if NASS else .7), 'halme')


ERDE = mat('#5f9a3a', .95, noise=.35, noise_scale=2.2, color2='#4b8230', bump=.5)
terrain(420, 420, mat('#6aae42', .95, noise=.25, noise_scale=.6), z=-.12, res=4)
gelaende(-4.95, 5.02, 5.3, 9.55, ERDE, bodenhoehe)
WEG = (-.62, 5.0, .62, 8.75)
halme(-4.9, 5.1, 5.25, 9.3, 620, .075, bodenhoehe, (WEG, (-.85, 8.65, .85, 9.6), (-4.4, 8.72, -.95, 9.6)))
if VIEW == 'o':                                  # aufgerissene Erde im Abdruck
    gelaende(SA[0] - 1.5, SA[1] - .47, SA[0] + 1.5, SA[1] + .47, mat('#8a6a42', .95, noise=.4, noise_scale=5, color2='#5f7a35', bump=.9), lambda x, y: bodenhoehe(x, y) + .008 + .022 * mn.noise(Vector((x * 5, y * 5, 1))), .05)
R0 = random.Random(3)
for i in range(7):                               # Gehwegplatten zur Tuer, keine gleich
    for s in (-1, 1):
        w = .54 + R0.uniform(-.03, .02)
        o = box(s * .29, 5.26 + i * .5, -.05, w, .47 + R0.uniform(-.02, .015), .075 + R0.uniform(0, .012), mat(tint('#d9bf98', R0.choice([.86, .93, 1, 1.05])), .5 if NASS else .9, noise=.14, noise_scale=7, bump=.25), .018, R0.uniform(-1.6, 1.6))
        o.rotation_euler.x, o.rotation_euler.y = R0.uniform(-.012, .012), R0.uniform(-.012, .012)
for i in range(60):                              # Unkraut in den Fugen
    x, y = R0.choice((-.6, 0, .6)) + R0.uniform(-.02, .02), R0.uniform(5.1, 8.6)
    ball(x, y, .03, R0.uniform(.012, .028), mat(R0.choice(GRUEN), .8), scale=(1, 1, .7), sub=2, lumpy=.3)

# ---------- Strasse ----------
ASP = mat('#5c6480' if NASS else '#737a92', .3 if NASS else .93, color2='#4c5470' if NASS else '#656b83', noise=.12, noise_scale=1.4, bump=.14)
box(0, .4, -.1, 240, 6.0, .1, ASP, 0)
WS = mat('#f0ecdc', .8, noise=.25, noise_scale=12)
for i in range(-32, 33):
    box(i * 2.6 - 1.2, .4, 0, 1.3, .11, .005, WS, 0)
for x, y, sx, sy, w in ((-3.4, 1.9, 1.7, .8, 3), (5.8, -.9, 1.2, 1.3, -4), (10, 2.0, 2.2, .7, 0), (-11, -1.2, 1.4, 1.0, 5)):      # Flickstellen
    box(x, y, 0, sx, sy, .005, mat(tint('#616780', .85 if NASS else 1), .5 if NASS else .95, noise=.14, noise_scale=8, bump=.3), 0, w)
cyl(-1.4, -.9, 0, .33, .008, '#4d5268', bevel=.003); cyl(-1.4, -.9, 0, .27, .012, mat('#6a6f86', .5, .4))
for i in range(5):
    box(-1.4, -1.07 + i * .085, .01, .36, .03, .008, '#4d5268', 0)
SPL = g8.Netz()
for _ in range(1500):
    SPL.quader(random.uniform(-12, 12), random.uniform(-2.5, 3.2), 0, .022, .016, .003, mat(random.choice(['#8d93aa', '#565d75', '#99a0b4']), .9), random.uniform(0, 90))
SPL.fertig()


def pfuetze(x, y, rx, ry, z=.006, seed=1):
    P = [(math.cos(a := i / 40 * 6.283) * rx * (q := 1 + .3 * mn.noise(Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, seed)))), math.sin(a) * ry * q) for i in range(40)]
    mesh([(x + p * 1.05, y + v * 1.07, z - .002) for p, v in P], [tuple(range(40))], mat('#4a5068', .35), 'rand')
    mesh([(x + p, y + v, z) for p, v in P], [tuple(range(40))], mat('#7f98c0', .03, .75), 'pfuetze')


for i, q in enumerate(((3.6, .2, .9, .34), (-2.7, 2.95, 1.3, .22), (6.4, 2.8, .9, .25), (-6.5, .9, .8, .35), (1.0, -1.7, .9, .3)) if NASS else ((-2.7, 3.0, .8, .16), (7.4, 2.95, .7, .16)) if VIEW in 'fop' else ()):
    pfuetze(*q, seed=i)


def kante(y, s):
    x = -20.0
    while x < 20:
        box(x + .5, y, -.06, .985, .15, .2, mat(tint('#c3c1c4', random.choice([.9, 1, 1.05])), .85, noise=.12, bump=.15), .025); x += 1
    for q in (-70, 70):
        box(q, y, -.06, 100, .15, .2, '#bdbbc0', .02)
    for i in range(-60, 60):
        box(i * .25, y - s * .16, -.052, .235, .15, .056, mat(tint('#8b8ea1', random.choice([.9, 1, 1.07])), .9), .01, seg=2)


kante(-2.65, -1)
# Haltebucht vor dem Haus: Bordstein weicht zwischen x -9 und 12 bis y 4.4 zurueck, dahinter bis zum Zaun nur 0,6 m Gehweg
BUCHT = [(-20, 3.45), (-9, 3.45), (-7.8, 4.4), (11.2, 4.4), (12, 3.45), (20, 3.45)]
for (xa, ya), (xb, yb) in zip(BUCHT, BUCHT[1:]):
    L_ = math.hypot(xb - xa, yb - ya); n = max(1, round(L_)); w = math.degrees(math.atan2(yb - ya, xb - xa)); nx, ny = (yb - ya) / L_, -(xb - xa) / L_
    for i in range(n):
        k = (i + .5) / n; box(xa + (xb - xa) * k, ya + (yb - ya) * k, -.06, L_ / n - .012, .15, .2, mat(tint('#c3c1c4', random.choice([.9, 1, 1.05])), .85, noise=.12, bump=.15), .025, w)
    for i in range(int(L_ / .25)):                # Rinne aus kleinen Steinen
        k = (i + .5) / int(L_ / .25); box(xa + (xb - xa) * k + nx * .16, ya + (yb - ya) * k + ny * .16, -.05, .235, .15, .056, mat(tint('#8b8ea1', random.choice([.9, 1, 1.07])), .9), .01, w, seg=2)
for q in (-70, 70):
    box(q, 3.45, -.06, 100, .15, .2, '#bdbbc0', .02)
mesh([(-9, 3.36, .002), (12, 3.36, .002), (11.2, 4.36, .002), (-7.8, 4.36, .002)], [(0, 1, 2, 3)], mat('#6d7288' if NASS else '#858a9f', .35 if NASS else .9, color2='#5a6078' if NASS else '#777d94', noise=.12, noise_scale=1.8, bump=.2), 'bucht')
GELB_ = mat('#f0b93a', .7, noise=.22, noise_scale=14)
Z_ = [(-7.4 + i * .7, 3.5 + (i % 2) * .62) for i in range(7)], [(-.9 + i * .7, 3.5 + (i % 2) * .62) for i in range(17)]
for zz in Z_:                                     # gelbe Zickzacklinie, dazwischen BUS
    for i, ((xa, ya), (xb, yb)) in enumerate(zip(zz, zz[1:])):
        box((xa + xb) / 2, (ya + yb) / 2, .001 + (i % 2) * .0025, math.hypot(xb - xa, yb - ya) + .07, .1, .005, GELB_, 0, math.degrees(math.atan2(yb - ya, xb - xa)))
text('BUS', -2.05, 3.83, .005, .78, GELB_, rot=(0, 0, 0), extrude=.001)
for x0, x1, y0, y1 in ((-14, -9.4, 3.53, 4.88), (-7.8, 11.15, 4.475, 4.95), (12.6, 15, 3.53, 4.88)):
    paving(x0, x1, y0, y1, .14, .45, '#dcc3a0')
for P in ([(-9.45, 3.53), (-9.03, 3.53), (-7.83, 4.47), (-7.75, 4.95), (-9.45, 4.9)], [(11.1, 4.95), (11.23, 4.47), (12.02, 3.53), (12.6, 3.53), (12.6, 4.9)]):
    prism([(a, -b) for a, b in P], .16, mat('#d6bd9a', .9, noise=.14, noise_scale=3, bump=.2), (0, 0, .054), (90, 0, 0))
paving(-14, 15, -4.0, -2.74, .14, .5, '#cfc0ae')
for a, b in ((-110, -14.2), (15.2, 110)):
    for y0, y1 in ((3.53, 4.88), (-4.0, -2.74)):
        box((a + b) / 2, (y0 + y1) / 2, -.05, b - a, y1 - y0, .185, mat('#d2bfa2', .9, noise=.14, noise_scale=2), .01)
box(.4, 3.2, 0, .5, .2, .014, '#3c4058', .004)
for i in range(6):
    box(.2 + i * .08, 3.2, .008, .025, .17, .012, '#8b8ea1', 0)

# ---------- Zaun, Tor ----------
NAH, FERN = [], []
R1 = random.Random(8)


def latten(x0, x1, y, rot90=False, c='#fbf3e2', h=.86, z=.06):
    """Lattenzaun, jede Latte etwas anders. rot90: laeuft laengs y, x0/x1 = y-Werte, y = x-Wert."""
    P = (lambda u, v: (v, u)) if rot90 else (lambda u, v: (u, v)); w = 90 if rot90 else 0
    n = int((x1 - x0) / .165)
    for i in range(n + 1):
        u, hh = x0 + (x1 - x0) * i / n, h + R1.uniform(-.018, .018)
        prism([(-.05, 0), (.05, 0), (.05, hh - .06), (0, hh), (-.05, hh - .06)], .028, mat(tint(c, R1.choice([.9, .96, 1])), .75, noise=.13, noise_scale=6, bump=.15), (*P(u, y), z), (0, R1.uniform(-1.3, 1.3), w), bevel=.006)
    for zz in (.24, .66):
        q = box(*P((x0 + x1) / 2, y + .035), zz, x1 - x0 + .1, .035, .075, mat(tint(c, .88), .8, noise=.12), .008, w)
    k = max(1, round((x1 - x0) / 1.7))
    for i in range(k + 1):
        box(*P(x0 + (x1 - x0) * i / k, y + .06), 0, .08, .08, .9, mat(tint(c, .84), .8, noise=.15), .015)


latten(-4.95, -.8, 5.0); latten(.8, 5.3, 5.0)
latten(5.1, 9.45, 5.3, True); latten(5.1, 9.45, -4.98, True)
for s in (-1, 1):                                # Torpfosten; Torfluegel steht nach innen offen
    box(s * .7, 5.0, -.02, .15, .15, 1.08, mat('#e9dcc4', .8, noise=.15), .02); box(s * .7, 5.0, 1.06, .2, .2, .05, '#fff6e4', .015); ball(s * .7, 5.0, 1.15, .06, '#fff6e4')
latten(5.12, 6.1, -.66, True, '#6fb0a6')
for x, y, sx, sy in ((-4.2, 7.6, .4, .4), (-4.45, 6.3, .33, .5), (4.95, 8.8, .3, .36)):
    NAH += made(bush, x, y, sx, random.choice(('#3f8a33', '#4f9a3c')), 5)
# Beet am Haus links, Erde und Blumen
gelaende(-4.35, 8.75, -.98, 9.5, mat('#7a5636', .97, noise=.4, noise_scale=9, bump=.9), lambda x, y: .05 + .035 * mn.noise(Vector((x * 5, y * 5, 3))), .05)
for i in range(18):
    ball(-4.3 + i * .19, 8.73 + R1.uniform(-.02, .02), .05, R1.uniform(.05, .075), mat(tint('#b9b2ac', R1.uniform(.8, 1.05)), .9, noise=.15), lumpy=.35, sub=3)
flowers(-4.2, 8.85, -1.1, 9.35, 85, h=.42, cols=('#ff6f91', '#ffd23e', '#ffffff', '#b06fe0', '#ff8a3a'))
lm = [mat(c, .7) for c in ('#4fa03a', '#6fbf45', '#3d8733')]
for i in range(420):
    o = ball(R1.uniform(-4.25, -1.05), R1.uniform(8.8, 9.4), .06 + R1.uniform(0, .24), R1.uniform(.03, .06), R1.choice(lm), scale=(1, .45, .3), sub=1); o.rotation_euler = (R1.uniform(-1, 1), R1.uniform(-1, 1), R1.random() * 6)
flowers(-4.7, 5.15, -1.2, 5.4, 26, h=.2); flowers(4.3, 5.2, 5.15, 5.6, 14, h=.2)


def zwerg():
    """Gartenzwerg, 46 cm hoch, schaut nach -y."""
    haut, rot, blau, weiss = mat('#f0b48c', .5), mat('#d63c30', .4, noise=.08), mat('#3f6fb5', .45, noise=.08), mat('#f7f4ec', .7)
    cyl(0, 0, 0, .13, .035, mat('#6f9a4a', .8, noise=.2), bevel=.01)
    for s in (-1, 1):
        ball(s * .045, -.03, .055, .045, mat('#4a3428', .4), scale=(1, 1.4, .8), sub=3)
    cyl(0, 0, .07, .1, .16, blau, r2=.07, bevel=.02); box(0, 0, .125, .2, .2, .022, '#3a2a24', .008); box(0, -.1, .122, .035, .012, .03, mat('#e2b23a', .3, .7), .004)
    for s in (-1, 1):
        o = ball(s * .098, -.02, .17, .034, blau, scale=(1, 1, 1.9), sub=3); o.rotation_euler = (.3, s * -.45, 0); ball(s * .12, -.06, .115, .024, haut, sub=3)
    ball(0, -.01, .275, .07, haut, sub=4); ball(0, -.08, .272, .019, mat('#e8906c', .5), sub=3)
    ball(0, -.045, .23, .058, weiss, scale=(1, .6, 1.15), lumpy=.18)
    for s in (-1, 1):
        ball(s * .027, -.073, .297, .008, '#221a22', sub=2); ball(s * .028, -.07, .262, .02, weiss, scale=(1.5, .7, .6), sub=3)
    cyl(0, 0, .305, .076, .16, rot, r2=.006, bevel=.004); cyl(0, 0, .298, .08, .02, tint('#d63c30', .85), bevel=.006)


ZW = {'s': (1.35, 5.70, -.15, 14, (-22, 9)), 'o': (1.22, 5.52, .06, 40, (-84, 0)), 'p': (1.35, 5.75, 0, 6, (0, 3))}
for v in 'nmta':
    ZW[v] = ZW['s']
x, y, z, r, kp = ZW.get(VIEW, (1.35, 5.75, 0, 12, (0, 0)))
gruppe(zwerg, x, y, z, r, kp)
if VIEW == 'o':                                  # Zettel vom Amt
    q = [(-.105 + .21 * i / 6, -.148 + .296 * j / 6) for j in range(7) for i in range(7)]
    gruppe(lambda: (mesh([(a, b, .06 + .035 * math.sin(a * 16) * math.cos(b * 9)) for a, b in q], [(j * 7 + i, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7) for j in range(6) for i in range(6)], mat('#fdfaf0', .8)), [box(-.01, .1 - k * .035, .098, .13 - k % 3 * .02, .008, .002, '#5a6078', 0) for k in range(6)]), 2.75, 5.95, .02, 24)

# ---------- Haus ----------
WALL = mat('#ffd287', .92, noise=.07, noise_scale=2.2, bump=.18)
HELL = mat('#fff2dc', .7, noise=.05)
fr = mat('#fffaf0', .5)
TL, TR, TO = -.5, .5, 2.22                       # Tuerloch
DX, DW = -2.3, 1.05                              # Zwerchhaus: Mitte, halbe Breite
FL, FRR, FZ0, FZ1 = DX - .5, DX + .5, 4.5, 5.5    # Loch in DUs Fenster
QT, QF = 5.72, 6.85                              # Traufe und First des Zwerchhauses
box((HL + TL) / 2, WY + .15, 0, TL - HL, .3, HH, WALL, 0); box((HR + TR) / 2, WY + .15, 0, HR - TR, .3, HH, WALL, 0)
box(0, WY + .15, TO, 1.0, .3, HH - TO, WALL, 0); box(0, WY + .15, 0, 1.0, .3, .15, mat('#b9a58c', .8, noise=.15), 0)
box((DX - DW + FL) / 2, WY + .15, HH, FL - DX + DW, .3, QT - HH, WALL, 0); box((DX + DW + FRR) / 2, WY + .15, HH, FL - DX + DW, .3, QT - HH, WALL, 0)
box(DX, WY + .15, HH, 1.0, .3, FZ0 - HH, WALL, 0); box(DX, WY + .15, FZ1, 1.0, .3, QT - FZ1, WALL, 0)
prism([(-DW, 0), (DW, 0), (0, QF - QT)], .3, WALL, (DX, WY + .15, QT))
for s in (-1, 1):                                # Wangen des Zwerchhauses
    box(DX + s * (DW - .06), WY + 1.4, HH - .1, .12, 2.3, QT - HH + .1, WALL, 0)
for x in (HL, HR):
    s = 1 if x > 0 else -1
    box(x - s * .15, (WY + HB) / 2 + .15, 0, .3, HB - WY - .3, HH, WALL, 0)
    prism([(-(HB - WY) / 2, 0), ((HB - WY) / 2, 0), (0, FIRST - HH - .5)], .3, WALL, (x - s * .15, (WY + HB) / 2, HH), (0, 0, 90))
    window_ = box(x, 11.8, 1.0, .06, 1.1, 1.3, mat('#7fbbe0', .12, emit=.22), 0); box(x + s * .01, 11.8, .9, .1, 1.3, .1, fr, .01); box(x + s * .01, 11.8, 2.3, .1, 1.3, .1, fr, .01)
box((HL + HR) / 2, HB, 0, HR - HL, .3, HH, WALL, 0)
for a, b in ((HL - .04, -.82), (.82, HR + .04)):  # Sockel
    box((a + b) / 2, WY - .03, 0, b - a, .1, .42, mat('#b98a64', .9, noise=.2, noise_scale=5, bump=.4), .03)
for s, x in ((-1, HL), (1, HR)):
    for i in range(8):
        w = .42 if i % 2 else .28
        box(x - s * w / 2 + s * .03, WY - .01, .43 + i * .44, w, .08, .405, HELL, .025)
SP = g8.Netz()                                   # abgeplatzter Putz, feine Risse und Schmutz unten
for _ in range(26):
    x = R1.choice((R1.uniform(HL + .5, -.9), R1.uniform(.9, HR - .5))); SP.quader(x, WY - .003, R1.uniform(.45, .95) if R1.random() < .7 else R1.uniform(1, 3.6), R1.uniform(.02, .11), .006, R1.uniform(.015, .06), mat(tint('#e8b46a', R1.uniform(.85, 1)), .95))
SP.fertig()
# Tuer: Umrandung mit Messlatte, Podest, Matte, Uhr
for s in (-1, 1):
    box(s * .57, WY - .015, .15, .14, .07, TO - .15, HELL, .012)
box(0, WY - .015, TO, 1.34, .08, .16, HELL, .015)
box(0, 9.1, 0, 1.6, .8, .15, mat('#d3b48e', .85 if not NASS else .4, noise=.15, noise_scale=4, bump=.3), .025)
box(0, 9.05, .148, .8, .5, .022, mat('#8a5f3c', 1, noise=.35, noise_scale=40, bump=1), .008)
box(0, 9.05, .1495, .7, .4, .0225, mat('#a87a4e', 1, noise=.35, noise_scale=45, bump=1), .004); text('HALLO', 0, 9.04, .1735, .17, mat('#5a3a26', 1), rot=(0, 0, 0), extrude=.001)
GRAD = mat('#6a4a34', .8)                        # Messlatte: linke Umrandung aussen und Laibung innen
for i in range(9, 21):
    z = .15 + i * .1; box(-.52, WY - .053, z, .03 if i % 5 else .05, .004, .006, GRAD, 0); box(-.497, WY + .13, z, .004, .05 if i % 5 else .09, .006, GRAD, 0)
for h, n, c in ((1.02, '4', '#3f8f88'), (1.18, '6', '#3f8f88'), (1.32, '8', '#3f8f88'), (1.45, 'DU', '#d63c30'), (1.68, 'MAMA', '#b04f8a'), (1.85, 'PAPA', '#2f6fbf')):
    box(-.575, WY - .053, .15 + h - .004, .12, .005, .01, mat(c, .6), 0); text(n, -.585, WY - .054, .15 + h + .028, .045, mat(c, .6), extrude=.001)
    box(-.497, WY + .15, .15 + h - .004, .005, .2, .01, mat(c, .6), 0); text(n, -.4965, WY + .15, .15 + h + .032, .055, mat(c, .6), rot=(90, 0, 90), extrude=.001)
UX, UZ = 0, 2.62
cyl(UX, WY - .03, UZ, .235, .06, mat('#3a4a5e', .35, .5), rot=(90, 0, 0), bevel=.012).location.z = UZ
cyl(UX, WY - .055, UZ, .2, .012, mat('#fffdf2', .5), rot=(90, 0, 0)).location.z = UZ
for i in range(12):
    a = i * math.pi / 6; o = box(UX + math.sin(a) * .168, WY - .063, 0, .02 if i % 3 == 0 else .011, .004, .05 if i % 3 == 0 else .03, '#2a2f4a', 0); o.location.z = UZ + math.cos(a) * .168; o.rotation_euler = (0, a, 0)
box(.88, WY - .03, 1.72, .26, .05, .24, mat('#2f6fd6', .35), .02); text('7', .88, WY - .06, 1.84, .19, '#ffffff')
LAT = mat('#ffe2a4', .3, emit=5 if LAMPE else .25)
box(.88, WY - .06, 2.32, .05, .16, .04, '#2f3550', .008); cyl(.88, WY - .15, 2.08, .06, .2, LAT, r2=.085, seg=6); cyl(.88, WY - .15, 2.28, .12, .08, '#2f3550', r2=.02, seg=6); cyl(.88, WY - .15, 2.05, .07, .03, '#2f3550', seg=6)
box(.86, WY - .02, 1.3, .08, .035, .13, '#d9d2c4', .012); ball(.86, WY - .04, 1.365, .02, mat('#d63c30', .4), scale=(1, .5, 1), sub=3)      # Klingel
box(-.815, WY - .07, 1.2, .26, .14, .26, mat('#5a8f86', .45, .2, noise=.1), .02); box(-.815, WY - .145, 1.4, .2, .012, .022, '#2f3a40', .003)            # Briefkasten
for x, r, c in ((.68, .13, '#c9643a'), (-.68, .11, '#4a86a8')):                                                                                   # Toepfe
    cyl(x, 8.88, .15, r * .8, r * 1.7, mat(c, .75, noise=.15), r2=r, bevel=.012)
    for i in range(34):
        a = i * 2.4; q = r * 1.1 * math.sqrt(i / 34); ball(x + math.cos(a) * q, 8.88 + math.sin(a) * q, .15 + r * 1.75 + (r - q * .7) * .9, .035, mat(('#ff8fae', '#ffffff', '#4fa03a', '#6fbf45')[i % 4], .8), lumpy=.3, sub=2)
# Fenster unten mit Laeden und Blumenkasten
for x in (DX, 2.7):
    window(x, WY - .02, .98, 1.5, 1.25, glass='#7fbbe1' if x < 0 else '#7fbbe2')   # eigene Farben: einzeln beleuchtbar
    for s in (-1, 1):
        shutter(x + s * 1.06, WY - .05, .94, .46, 1.32, '#3f9f98')
    box(x, WY - .26, .68, 1.5, .24, .2, mat('#a8623c', .8, wood=True), .025); geranien(x - .7, x + .7, WY - .27, .9, 15, ('#ff7fa0', '#ffffff', '#ffd23e'))
# DUs Fenster: Rahmen, offenes Loch, Zimmerchen dahinter (Podest z = 3.65)
for s in (-1, 1):
    box(DX + s * .47, WY + .03, FZ0, .07, .12, 1.0, fr, .012); shutter(DX + s * .78, WY - .05, FZ0 - .03, .44, 1.06, '#3f9f98')
for z in (FZ0 - .01, FZ1 - .06):
    box(DX, WY + .03, z, 1.0, .126, .07, fr, .012)   # 3 mm vor den Seitenleisten, sonst schwarze Ecken
box(DX, WY - .1, FZ0 - .08, 1.2, .3, .07, fr, .015); box(DX, WY - .02, QT - .06, .5, .06, .02, HELL, 0)
PODEST = 3.65
iw = mat('#8fb4d8', .95, noise=.06)
box(DX, 12.65, PODEST - .3, 2.2, .1, 2.4, iw, 0); box(DX, 11.2, PODEST - .1, 2.0, 2.9, .1, mat('#a86f42', .7, wood=True), 0); box(DX, 11.2, QT - .1, 1.9, 2.8, .06, '#e6ecf5', 0)
for s in (-1, 1):
    box(DX + s * .96, 11.2, PODEST - .1, .05, 2.8, 2.2, iw, 0)
picture(DX + .4, 12.6, 4.75, .5, .4, '#ffd27a', '#e8743a'); picture(DX - .42, 12.6, 4.7, .36, .48, '#7fbf9a', '#ffffff')
box(DX - .55, 12.35, PODEST, .7, .4, 1.0, mat('#c98a4f', .7, wood=True), .02)
for i in range(6):
    box(DX - .8 + i * .09, 12.3, PODEST + 1.0, .06, .22, .2 + .05 * (i % 3), mat(('#d63c30', '#3f7fc0', '#e8b53a', '#5a9a5a')[i % 4], .8), .006)
for s in (-1, 1):
    for i in range(4):
        cyl(DX + s * (.42 + i * .05), WY + .24 + i % 2 * .03, FZ0 - .4, .035, 1.5, mat('#f2a63c', .95), r2=.03)
point(DX, 11.0, 5.3, 24 if NACHT or VIEW in 'dza' else 12, '#ffd9a0', .2)

# Dach: Flaechen statt Klotz, Aussparung fuer das Zwerchhaus
RM = mat('#b8492f', .9, noise=.2, noise_scale=7)
TRY, TRZ = WY - .55, HH - .06
D = (WY + HB) / 2 - TRY; RH = FIRST - TRZ; sl = math.atan2(RH, D); LS = math.hypot(D, RH)


def dachflaeche(x0, x1, u0, u1, hinten=False):
    a, b = u0 * LS, u1 * LS; c = (a + b) / 2
    yy = TRY + c * math.cos(sl) if not hinten else 2 * (WY + HB) / 2 - TRY - c * math.cos(sl)
    o = box((x0 + x1) / 2, yy, 0, x1 - x0, b - a, .12, RM, 0); o.location.z = TRZ + c * math.sin(sl) - .05; o.rotation_euler.x = -sl if hinten else sl


UQ = (QT - TRZ) / RH
dachflaeche(HL - .35, DX - DW, 0, 1); dachflaeche(DX + DW, HR + .35, 0, 1); dachflaeche(DX - DW, DX + DW, UQ + .02, 1); dachflaeche(HL - .35, HR + .35, 0, 1, True)
ZIEGEL = [box(0, 0, -50, .238, .47, .045, mat(tint('#c9553a', k), .8, noise=.12, noise_scale=9), .02, seg=2) for k in (.82, .9, .97, 1.03, 1.1)]


def ziegel(M4):
    o = bpy.data.objects.new('zg', random.choice(ZIEGEL).data); bpy.context.scene.collection.objects.link(o); o.matrix_basis = M4 @ Matrix.Rotation(random.uniform(-.012, .012), 4, 'Z')


for r in range(int(LS / .42)):
    k = (r + .5) * .42
    for i in range(41):
        x = HL - .28 + i * .244 + (r % 2) * .12
        if x > HR + .3 or (DX - DW - .14 < x < DX + DW + .14 and k < (UQ + .02) * LS):
            continue
        ziegel(Matrix.Translation((x, TRY + k * math.cos(sl) - .06 * math.sin(sl), TRZ + k * math.sin(sl) + .05)) @ Matrix.Rotation(sl + .06, 4, 'X'))
for i in range(38):
    o = cyl(HL - .28 + i * .27, (WY + HB) / 2, FIRST - .03, .1, .29, ZIEGEL[i % 5].data.materials[0], rot=(0, 90, 0), seg=14); o.location.z = FIRST - .02
q_ = math.atan2(QF - QT, DW); lq = (DW + .22) / math.cos(q_)
for s in (-1, 1):                                # Dach des Zwerchhauses
    for r in range(3):
        for i in range(14):
            k = (r + .5) * lq / 3
            ziegel(Matrix.Translation((DX + s * (DW + .22 - k * math.cos(q_)), WY - .32 + i * .244, QT - .22 * math.tan(q_) + k * math.sin(q_) + .1)) @ Matrix.Rotation(-s * -q_, 4, 'Y') @ Matrix.Rotation(math.pi / 2, 4, 'Z') if s < 0 else
                   Matrix.Translation((DX + s * (DW + .22 - k * math.cos(q_)), WY - .32 + i * .244, QT - .22 * math.tan(q_) + k * math.sin(q_) + .1)) @ Matrix.Rotation(q_, 4, 'Y') @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
    c = lq / 2; o = box(0, 0, 0, lq, 3.4, .1, RM, 0); o.location = (DX + s * (DW + .22 - c * math.cos(q_)), WY + 1.3, QT - .22 * math.tan(q_) + c * math.sin(q_) + .03); o.rotation_euler.y = s * q_
    o = box(0, 0, 0, lq, .05, .16, HELL, .01); o.location = (DX + s * (DW + .22 - c * math.cos(q_)), WY - .42, QT - .22 * math.tan(q_) + c * math.sin(q_) + .02); o.rotation_euler.y = s * q_
for s in (-1, 1):                                # Zwickel zwischen Traufe und Zwerchhaus schliessen
    prism([(WY - .56, HH - .1), (WY + .02, HH - .1), (WY + .02, HH + .5)], .04, HELL, (DX + s * (DW + .02), 0, 0), (0, 0, 90))
for i in range(13):
    cyl(DX, WY - .3 + i * .27, QF + .1, .09, .29, ZIEGEL[i % 5].data.materials[0], rot=(90, 0, 0), seg=14).location.z = QF + .14
KU = mat('#a8653f', .4, .5, noise=.15)
for a, b in ((HL - .42, DX - DW - .05), (DX + DW + .05, HR + .42)):     # Traufbrett, Regenrinne
    box((a + b) / 2, WY - .28, HH - .1, b - a, .52, .07, HELL, .01)
    cyl((a + b) / 2, WY - .6, HH, .075, b - a, KU, rot=(0, 90, 0)).location.z = HH + .0
for x in (HR - .3,):
    tube([(x, WY - .6, HH - .02), (x, WY - .5, HH - .2), (x, WY - .12, HH - .45), (x, WY - .12, .1), (x, WY - .28, .04)], .042, KU)
    for z in (.9, 2.4):
        cyl(x, WY - .12, z, .055, .04, tint('#a8653f', .8))
box(2.1, 14.4, 6.6, .75, .7, 2.0, mat('#b9694a', .9, noise=.2, noise_scale=6, bump=.4), .03); box(2.1, 14.4, 8.55, .9, .85, .1, '#8f8791', .02)

# ---------- Flur hinter der Tuer ----------
FX0, FX1, FY1, FZ, FO = -.9, 1.6, 13.0, .15, 2.65
fw, fl2 = mat('#f3dcb4', .92, noise=.05, noise_scale=2), mat('#7fae9f', .85, noise=.06)
for i in range(9):
    box(FX0 + (i + .5) * .278, 11.4, .05, .272, 3.24, .1, mat(tint('#b57a48', random.choice([.88, .95, 1, 1.06])), .5, wood=True), .004)
box(.35, 11.4, 0, 2.7, 3.4, .05, '#4a3020', 0)
box(FX0 - .05, 11.4, 0, .1, 3.3, FO, fw, 0); box(FX1 + .05, 11.4, 0, .1, 3.3, FO, fw, 0); box(.35, FY1 + .05, 0, 2.7, .1, FO, fw, 0); box(.35, 11.4, FO, 2.7, 3.3, .08, '#fff6e8', 0)
box((FX0 + TL) / 2, 9.812, FZ, TL - FX0, .025, FO - FZ, fw, 0); box((FX1 + TR) / 2, 9.812, FZ, FX1 - TR, .025, FO - FZ, fw, 0); box(0, 9.812, TO, 1.0, .025, FO - TO, fw, 0)
for x in (FX0 + .012, FX1 - .012):
    box(x, 11.4, FZ, .025, 3.2, .85, fl2, 0); box(x, 11.4, FZ + .85, .05, 3.2, .05, HELL, .008); box(x, 11.4, FZ, .04, 3.2, .1, HELL, .008)
box(.35, FY1 - .012, FZ, 2.5, .025, .85, fl2, 0); box(.35, FY1 - .02, FZ + .85, 2.5, .05, .05, HELL, .008)
box(-.25, FY1 - .03, FZ, .92, .06, 2.05, HELL, .01); box(-.25, FY1 - .06, FZ, .8, .05, 1.97, mat('#c9874f', .5, wood=True), .012); ball(.08, FY1 - .11, 1.12, .03, mat('#e2ab3c', .3, .7))  # Kuechentuer
box(FX0 + .03, 11.2, 1.72, .05, 1.5, .13, mat('#9a6238', .6, wood=True), .012)                    # Garderobe links
for i, (c, l) in enumerate((('#3f6fc0', .85), ('#c0504a', .7), (None, 0), ('#5f8a56', .95), (None, 0))):
    y = 10.6 + i * .3; tube([(FX0 + .05, y, 1.8), (FX0 + .13, y, 1.77), (FX0 + .15, y, 1.83)], .01, mat('#d9b04a', .3, .7))
    if c:
        m = mat(c, .95, noise=.18, noise_scale=14, bump=.35); h = l / 2       # Jacke am Haken: Rumpf, Aermel, Kragen, Knopfleiste
        prism([(-.05, h), (.05, h), (.15, h - .07), (.17, -h), (.06, -h - .015), (-.05, -h + .005), (-.17, -h), (-.15, h - .07)], .15, m, (FX0 + .14, y, 1.79 - h), (0, 0, 90), bevel=.035)
        for q in (-1, 1):
            tube([(FX0 + .16, y + q * .12, 1.72), (FX0 + .18, y + q * .175, 1.5), (FX0 + .19, y + q * .165, 1.72 - l * .62)], .042, m)
        cyl(FX0 + .15, y, 1.74, .062, .07, mat(tint(c, .8), .95), r2=.075, bevel=.015); box(FX0 + .225, y, 1.79 - l, .006, .012, l - .1, mat(tint(c, .7), .8), .002)
for i, c in enumerate(('#d63c30', '#d63c30', '#4a3428', '#4a3428', '#f2b632', '#f2b632')):       # Schuhe
    y = 10.55 + i * .16 + (i // 2) * .12; ball(FX0 + .2, y, FZ + .045, .06, mat(c, .6), scale=(1.8, .8, .75), sub=3); ball(FX0 + .13, y, FZ + .08, .05, mat(tint(c, .85), .6), scale=(1, .9, 1.1), sub=3)
box(FX1 - .16, 11.4, FZ, .3, .9, .78, mat('#c98a4f', .6, wood=True), .015); box(FX1 - .16, 11.4, FZ + .78, .34, .96, .035, mat('#a86f3e', .5, wood=True), .01)
box(FX1 - .018, 11.4, 1.25, .035, .62, .9, mat('#d9a04a', .4, .4), .015); box(FX1 - .04, 11.4, 1.3, .012, .53, .8, mat('#dfe8f2', .03, 1), .004)
cyl(FX1 - .18, 11.7, FZ + .815, .05, .16, mat('#5f8fb0', .3), r2=.035, bevel=.01); box(FX1 - .18, 11.15, FZ + .815, .15, .11, .05, mat('#f0c84a', .6), .02)
box(.1, 10.75, FZ + .001, .75, 1.3, .012, mat('#b04f4a', 1, noise=.25, noise_scale=30, bump=.8), .004); box(.1, 10.75, FZ + .003, .6, 1.12, .012, mat('#e8c890', 1, noise=.2, noise_scale=30, bump=.8), .003)
tube([(.35, 11.3, FO), (.35, 11.3, FO - .22)], .008, '#3a3f55'); cyl(.35, 11.3, FO - .38, .17, .16, mat('#ffe9c0', .6, emit=1.4), r2=.09)
point(.35, 11.2, 2.15, 34, '#ffd9a4', .2)
picture(1.1, FY1, 1.45, .5, .62, '#8ec0e0', '#fff3d6')
gruppe(lambda: (picture(-.3, 0, 1.45, .42, .52, '#f0b27a', '#fff3d6'), picture(.22, 0, 1.62, .34, .3, '#9cc7a4', '#ffffff', frame='#d9a04a'), box(.22, -.02, 1.36, .34, .03, .09, mat('#a86f3e', .6, wood=True), .01), [cyl(.1 + k * .08, -.05, 1.27, .008, .1, mat('#d9b04a', .3, .8)) for k in range(4)]), 1.05, 9.826, 0, 180)      # Bilder und Schluesselbrett neben der Tuer

# ---------- Haltestelle ----------
MX, MY = -1.6, 4.72
ga = mat('#9aa3b4', .4, .5)
cyl(MX, MY, .12, .032, 2.75, ga); cyl(MX, MY, .13, .09, .04, '#6f7788', bevel=.01)
for s in (-1, 1):
    cyl(MX, MY + s * .018, 2.62, .27, .03, mat('#3f9a4f', .4), rot=(90, 0, 0), bevel=.005).location.z = 2.68
    cyl(MX, MY + s * .03, 2.62, .235, .025, mat('#ffd52e', .4), rot=(90, 0, 0)).location.z = 2.68
    text('H', MX, MY + s * .046, 2.68, .36, mat('#3f9a4f', .4), rot=(90, 0, 0 if s < 0 else 180), extrude=.003)
    box(MX, MY + s * .02, 2.2, .72, .025, .17, mat('#ffffff', .5), .006); text('Gartenweg', MX, MY + s * .036, 2.285, .115, '#2a2f4a', rot=(90, 0, 0 if s < 0 else 180), extrude=.001)
    box(MX, MY + s * .035, 1.25, .42, .03, .6, mat('#5a6378', .4, .4), .01); box(MX, MY + s * .053, 1.28, .37, .006, .54, mat('#fdfdf8', .3), 0)
    for k in range(9):
        box(MX - .02, MY + s * .058, 1.72 - k * .045, .28 - (k * 37 % 5) * .02, .003, .012, '#6b7288', 0)
    box(MX, MY + s * .058, 1.765, .33, .004, .04, mat('#3f9a4f', .5), 0)
cyl(-9.9, 4.6, .14, .15, .5, mat('#5a8f6a', .5, .2, noise=.1), r2=.18, bevel=.01); cyl(-9.9, 4.6, .62, .2, .035, '#3f6a4c', bevel=.008)      # Papierkorb
for i in range(14):
    ball(R1.uniform(-7, 3.4), R1.uniform(4.55, 4.9), .147, R1.uniform(.02, .035), R1.choice(['#8ed04b', '#ffc24a', '#5fb53a', '#d9a23e']), scale=(1, .55, .12), sub=2)

# ---------- Nachbarn ----------
def nachbar(x, y, w, wall, roof, sh, h=5.6, rot=0, d=6):
    def f():
        house(0, d / 2, w, d, h, wall, roof, 0, 2, 3, True, sh)
        for e in range(2):
            for c in range(3):
                if e or c != 1:
                    xx = (c - 1) * w / 3; zz = e * h / 2 + h / 2 * .32
                    box(xx, -.22, zz - .3, .95, .2, .18, mat('#b5653a', wood=True), .03); geranien(xx - .42, xx + .42, -.22, zz - .1, 6, ('#ff7fa0', '#ffd23e', '#ffffff'))
        box(w * .3, d * .5, h + .8, .6, .6, 1.8, mat('#b9694a', .9, noise=.2), .03)
    gruppe(f, x, y, 0, rot)


nachbar(9.6, 9.4, 6.4, '#b4dccd', '#a9483a', '#fff0d8')                      # Frau Becker
nachbar(-9.4, 9.2, 6.4, '#f7ac95', '#8f4a44', '#fff0d8'); nachbar(-18.2, 9, 7, '#ffe3a4', '#c4573e', '#3f7fd1'); nachbar(-27.5, 9.2, 6.8, '#c9d8ee', '#a9483a', '#fff0d8')
nachbar(18.4, 9.2, 6.8, '#ffd9a0', '#a34a3c', '#3f7fd1'); nachbar(27.4, 9, 6.8, '#e9b9c9', '#c4573e', '#fff0d8'); nachbar(36.6, 9.2, 6.8, '#cfe4ae', '#a9483a', '#3f8f88'); nachbar(-36.6, 9.2, 6.8, '#cfe4ae', '#c4573e', '#fff0d8')
for x, w, c, r, s in ((-22, 7, '#d6e6f2', '#a34a3c', '#3f7fd1'), (-12.6, 6.4, '#ffdca4', '#b9523c', '#3f8f88'), (-3.6, 6.8, '#f4b8a4', '#7f4a4e', '#fff0d8'), (5.6, 6.4, '#cfe6b6', '#b9523c', '#c4503c'), (14.8, 7, '#fff0c4', '#8f4a44', '#3f7fd1'), (24.4, 6.6, '#c4dcec', '#b9523c', '#fff0d8'), (-31.4, 6.6, '#ffe3a4', '#b9523c', '#3f7fd1'), (34, 6.8, '#f4b8a4', '#8f4a44', '#3f8f88')):
    nachbar(x, -8.2, w, c, r, s, rot=180)
    for q in range(4):
        box(x + (0 if q % 2 else .05), -4.55 - q * .95, -.04, 1.0, .8, .06, mat(tint('#d9c3a0', random.choice([.9, 1])), .9, noise=.1), .02)
    if abs(x) < 18:
        NAH += made(hedge, x - 4.2, -4.45, x - .9, -4.45, .85, .5, '#4a9238'); NAH += made(hedge, x + .9, -4.45, x + 4.4, -4.45, .85, .5, '#3f8a33')
        flowers(x - 3, -8.0, x - .8, -7.6, 24, h=.35); NAH += made(bush, x + 2.6, -7.4, .5, '#4f9a3c', 4)
lawn(-17, -8.2, 19, -4.7, 60); lawn(5.4, 5.2, 14, 9.3, 90); lawn(-14, 5.2, -5.1, 9.2, 70)
# Frau Beckers Gaertchen: Beete, Rosenbogen, Vogeltraenke, Liegestuhl
latten(5.5, 9.1, 5.0, c='#c9a27a'); latten(10.3, 14.5, 5.0, c='#c9a27a')
for i in range(5):
    box(9.7, 5.4 + i * .8, -.04, .8, .66, .07, mat('#d2b795', .9, noise=.14), .02, R1.uniform(-3, 3))
flowers(5.6, 8.4, 8.6, 9.1, 60, h=.5, cols=('#ff6f91', '#ffffff', '#b06fe0')); flowers(5.5, 5.3, 8.9, 5.7, 50, h=.4, cols=('#ffd23e', '#ff8a3a', '#e2453a'))
cyl(7.2, 7.0, 0, .12, .6, mat('#c9c5cc', .9, noise=.2), r2=.08); cyl(7.2, 7.0, .6, .1, .1, mat('#c9c5cc', .9, noise=.2), r2=.3, bevel=.01); cyl(7.2, 7.0, .685, .25, .01, mat('#8fc4e8', .05, .4))
for s in (-1, 1):
    tube([(9.7 + s * .5, 5.0, 0), (9.7 + s * .5, 5.0, 1.7), (9.7 + s * .32, 5.0, 2.05), (9.7, 5.0, 2.18)], .025, mat('#e9e2d4', .6))
for i in range(130):
    a = R1.uniform(-.1, 3.24); x, z = (9.7 + math.cos(a) * .52, 1.65 + math.sin(a) * .52) if R1.random() < .6 else (9.7 + R1.choice((-.5, .5)), R1.uniform(.2, 1.7)); ball(x + R1.gauss(0, .05), 5.0 + R1.gauss(0, .06), z, R1.uniform(.03, .055), mat(R1.choice(['#4fa03a', '#6fbf45', '#ff8fae', '#3d8733']), .8), lumpy=.3, sub=2)
NAH += made(hedge, 14.6, 5.2, 14.6, 9.2, 1.2, .5, '#3f8a33'); NAH += made(hedge, -13.4, 5.1, -10.2, 5.1, .95, .5, '#3f8a33'); NAH += made(hedge, -8.6, 5.1, -5.4, 5.1, .95, .5, '#4a9238'); NAH += made(hedge, 15.2, 5.1, 22, 5.1, .95, .5, '#3f8a33'); NAH += made(hedge, -26, 5.1, -14.4, 5.1, .95, .5, '#3f8a33')
for x, y, h, s in [(-5.5, 13.5, 6.4, 1.3), (6.0, 14, 6.6, 1.3), (-13.8, 11, 6.4, 1.4), (14.2, 11.5, 6.2, 1.3), (22.9, 10, 6, 1.4), (-22.9, 10, 6.4, 1.4), (-8.1, -8.6, 6.2, 1.3), (1.0, -10.5, 6.6, 1.4), (10.3, -8.8, 6.2, 1.3), (19.6, -9, 6.4, 1.4), (-17.4, -9, 6.4, 1.4), (-41, 2.0, 7, 2), (-44, -4, 8, 2.2), (42, 6, 7.5, 2), (44, -3, 8, 2.2), (45, 1.5, 7, 2)]:
    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33', '#5aa83c']), s=s)
for y in (23, -21):
    for x in range(-40, 44, 6):
        FERN += made(tree, x + random.uniform(-1, 1), y + random.uniform(-2, 2), random.uniform(6, 8), '#458f33', s=1.8)
leafify(NAH, .09, 1.9)
leafify(FERN, .19, 1.7)

# ---------- Strassenmoebel ----------
LATERNEN = ((-9.7, 3.8), (13.0, 3.75), (-21, 3.8), (26, 3.8), (3.4, -3.75), (-13, -3.75), (19, -3.75))
for x, y in LATERNEN:
    if x == 13.0 and 'b6_alt_s' in sys.argv:       # 06: dort steht der gemalte Altkleidercontainer, die Laterne steckte darin
        continue
    lamp_post(x, y, 4.2, on=LAMPE)
for x in (13.6, 14.2):
    tonne(x, 4.62, '#3f7fd1' if x < 14 else '#7a5a42', random.uniform(-6, 6))
tonne(-6.6, -3.5, '#4f9a45', 183)
cyl(-11, 3.8, .14, .032, 2.6, '#b9c0cf'); box(-11, 3.77, 2.45, 1.0, .035, .22, mat('#2f6fd6', .4), .015); text('Gartenweg', -11, 3.74, 2.56, .16, '#ffffff'); text('Gartenweg', -11, 3.80, 2.56, .16, '#ffffff', rot=(90, 0, 180))
if VIEW in 'dz':
    from muellauto_bau import muellauto
    neu = muellauto(2.6 - 2.92, 2.1, 180, 1.0 if VIEW == 'd' else 0.0, 0, papier=False, licht=16)
    for o in neu:                                # die Folge streitet gerade darueber: keine Aufschrift "PAPIER"
        if o.type == 'FONT' and o.data.body == 'PAPIER':
            bpy.data.objects.remove(o)
    if VIEW == 'd':                              # Saecke und Reste im Laderaum
        for x, y, r, c in ((.35, 1.55, .3, '#4a4f66'), (.2, 2.5, .33, '#5b6b52'), (-.3, 2.0, .36, '#3f4358'), (.75, 2.75, .2, '#6a5a48')):
            ball(x, y, .93 + r * .75, r, mat(c, .35, noise=.1, bump=.2), scale=(1, 1, .85), lumpy=.35); cyl(x, y, .93 + r * 1.45, .04, .1, mat(c, .4), r2=.08)
    # Blinklicht spiegelt sich auf der Strasse
    point(1.9, 1.0, 3.2, 14, '#ffb040', .1)
elif VIEW in 'gsta':
    pass

# ---------- Huegel, Wolken, Licht ----------
for ang, w, h, c in [(35, 60, 19, '#86c069'), (62, 56, 17, '#92c871'), (90, 60, 20, '#7ab765'), (118, 58, 17, '#92c871'), (145, 60, 19, '#86c069'), (5, 60, 15, '#92c871'), (175, 60, 15, '#86c069'), (215, 60, 18, '#86c069'), (245, 60, 17, '#92c871'), (275, 60, 20, '#7ab765'), (305, 60, 17, '#92c871'), (335, 60, 18, '#86c069')]:
    hill(ang, 125, w, h, c, lump=.2)
for ang, w, h in [(50, 80, 30), (78, 70, 26), (104, 80, 32), (132, 80, 28), (230, 80, 30), (262, 80, 27), (290, 80, 31)]:
    hill(ang, 190, w, h, '#8fb9b0', lump=.35)
WOLKE = {'d': '#c9d2f2', 'z': '#c9d2f2', 'n': '#4a5fa8', 'o': '#ffc0b0', 'p': '#ffe0d0', 'a': '#ffd0a8', 'g': '#fff0dc'}.get(VIEW, '#ffffff')
for ang, dist, z, s in [(110, 170, 59, 5), (66, 170, 60, 5), (124, 170, 80, 5), (88, 170, 84, 4), (250, 170, 56, 5), (288, 170, 62, 5), (12, 170, 50, 5), (168, 170, 52, 5)]:
    a = math.radians(ang)
    for i in range(7):
        k = i - 3
        ball(math.cos(a) * dist + k * math.sin(a) * s * .8, math.sin(a) * dist - k * math.cos(a) * s * .8, z + random.uniform(0, .3) * s, s * (1.05 - abs(k) * .17) * random.uniform(.85, 1.1), mat(WOLKE, 1, emit=.5 if not NACHT else .12), lumpy=.1, sub=4)


def glas(farben):
    for k, m in bl._mats.items():
        if len(k) == 10 and k[3] and k[0] in farben:
            c, e = farben[k[0]]; b = m.node_tree.nodes.get('Principled BSDF')
            b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb(c); b.inputs['Emission Strength'].default_value = e


def warm(L):
    """Einzelne Fenster leuchten warm: (x, y, z, b, h)."""
    for x, y, z, b, h in L:
        box(x, y, z, b, .02, h, mat('#ffc268', .4, emit=1.0), 0)


EX = 0
if VIEW in 'dz':
    g8.himmel([(0, '#ffd9b4'), (.05, '#f3c9c8'), (.16, '#b9c4ec'), (.4, '#86a6e6'), (.85, '#5f86d6')], .86)
    bl._sun((58, 0, -34), 1.35, '#d5dcff', 5); bl._sun((80, 0, 62), .9, '#ffb890', 5)
    glas({'#7fbbe0': ('#8fa6e0', .3), '#7fbbe2': ('#8fa6e0', .3), '#bfe6ff': ('#8fa6e0', .3), '#7fbbe1': ('#ffc46c', .95)}); warm([(-9.4 + 2.13, 8.94, 3.75, .8, 1.1), (18.4, 8.94, 3.75, .8, 1.1), (-3.6, -7.94, 3.75, .8, 1.1)])
    EX = .12
elif VIEW == 'n':
    bl._world('#22307c', '#6a7ccc', .95); bl._sun((48, 0, -34), 1.5, '#a9bcff', 2.5)
    glas({'#7fbbe0': ('#2c3c86', .25), '#bfe6ff': ('#2c3c86', .25), '#8fc8ea': ('#2c3c86', .25), '#7fbbe1': ('#2c3c86', .25), '#7fbbe2': ('#ffc46c', 1.0), '#d6f0ff': ('#6f84cc', .18)}); warm([(18.4, 8.94, 3.75, .8, 1.1), (5.6 + 2.13, -7.94, 3.75, .8, 1.1)])
    area(2.7, 9.2, 1.6, 1.4, 26, '#ffcf80', rot=(-90, 0, 0)); EX = .22
    ball(-46, 150, 74, 5.5, mat('#fff6d8', emit=1.6), sub=4)
    ST_ = g8.Netz(); m = mat('#fff6d8', emit=1.4)
    for i in range(170):
        a, e = random.uniform(0, 6.283), random.uniform(.2, 1.2); ST_.kugel(math.cos(a) * math.cos(e) * 205, math.sin(a) * math.cos(e) * 205, math.sin(e) * 205, random.uniform(.15, .34), m)
    ST_.fertig()
elif VIEW == 'f':
    light_day(sun=(62, 0, 40), power=3.0, sky='#74a8ea', sky2='#ffe4c8', ambient=.78, soft=2.2, warm='#ffdcb0'); EX = -.02
elif VIEW == 'g':
    light_day(sun=(60, 0, -46), power=3.7, sky='#6fb2ee', sky2='#ffe9c4', ambient=.66, soft=1.6, warm='#ffd294'); EX = -.08
elif VIEW in 's':
    light_day(sun=(48, 0, -34), power=3.5, sky='#5db4f5', sky2='#d6edff', ambient=.7, soft=1.4); EX = -.14
elif VIEW == 't':
    light_day(sun=(46, 0, 28), power=3.4, sky='#62b2f2', sky2='#dcefff', ambient=.72, soft=1.5); EX = -.12
elif VIEW == 'm':
    light_day(sun=(66, 0, 36), power=2.7, sky='#86b4ee', sky2='#ffeed8', ambient=.82, soft=2.4, warm='#ffe2bc'); EX = -.02
elif VIEW == 'a':
    g8.himmel([(0, '#ffcf8a'), (.08, '#ffb491'), (.24, '#d6a2cc'), (.5, '#8f9ade'), (.9, '#6a82d0')], .74)
    bl._sun((70, 0, -52), 2.9, '#ffb070', 2.5); glas({k: ('#ffcf80', .5) for k in ('#7fbbe0', '#7fbbe1', '#7fbbe2')}); EX = .02
elif VIEW == 'o':
    g8.himmel([(0, '#ffc07a'), (.07, '#ff9f8a'), (.2, '#e8a0bc'), (.45, '#a3a8e6'), (.9, '#7f9ae0')], .84)
    bl._sun((74, 0, 44), 2.5, '#ffb482', 3); bl._sun((50, 0, -40), .6, '#d5dcff', 5); EX = .06
elif VIEW == 'p':
    light_day(sun=(66, 0, 42), power=2.6, sky='#8ab2ec', sky2='#ffe2c4', ambient=.82, soft=2.4, warm='#ffd8b0'); EX = 0
if LAMPE:
    for x, y in LATERNEN[:2] + LATERNEN[4:5]:
        point(x, y + (-.3 if y > 0 else .3), 4.1, 100 if NACHT else 45, '#ffd08a', .15)
    point(.88, WY - .35, 2.15, 24 if NACHT else 12, '#ffc870', .08)
camera((-1.2, -4.6, 1.7), (.4, 9, 2.4), 24)
render('e14_haus', VIEW, {'tuer': (0, 8.9, .15), 'matte': (0, 9.05, .17), 'tor': (0, 4.6, .14), 'fr': (FR[0], FR[1], -TIEF_FR), 'sa': (SA[0], SA[1], -TIEF_SA), 'zwerg': (1.35, 5.75, 0), 'halte': (-1.2, 4.7, .14), 'muell': (2.6, 2.1, .85), 'fenster': (DX, 9.95, PODEST)}, exposure=EX)
