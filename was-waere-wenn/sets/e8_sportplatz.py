"""Folge 8: Schulsportplatz im November (Umbau von sportplatz a, dort nur gelesen: Rasen, Laufbahn, Schule, Banden, Huegel). Kahle Pappeln, gelbes Gras, tiefe helle Sonne.
Sandgrube x 1.2..6.0, y 1.2..3.0 (Sand z .01 bis .05), Balken bei x .9, Anlaufbahn rot x -11...9, y 1.6..2.6 (Oberkante z .015). Kleines Tor links hinten (-4, 7), drei Meter breit, nach -y offen."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from bl import *
from e8_g1hilfe import *

SAND, BAHN = (1.2, 6.0, 1.2, 3.0), (-11, .9, 1.6, 2.6)
FERN, NAH = [], []
src = quelle('sportplatz', [
    ('GX = 4.6 ', 'GX = 9.2 '),
    ('LINES = []', 'LINES = [(1.0, 6.2, 1.0, 3.2), (-11.1, 1.1, 1.5, 2.7)]'),
    ("mat('#6fb944', .95, noise=.22, noise_scale=1.2)", "mat('#a3a452', .95, noise=.2, noise_scale=1.2)"),
    ("color2='#4fa030'", "color2='#8f9a44'"), ("mat('#62b338'", "mat('#9aa54a'"), ("mat('#8ed14c'", "mat('#b9bd62'"), ("color2='#78c23f'", "color2='#a9b054'"),
    ("cols=('#6cbd38', '#97d64c', '#4fa233')", "cols=('#a2ad48', '#c3c468', '#8a963e')"),
    ("line(GX, -9, GX, 17)\nline(-44, 17, GX, 17)\nline(1.4, .8, 1.4, 10.2); line(1.4, .8, GX, .8); line(1.4, 10.2, GX, 10.2)\nline(-4.6, -3.2, -4.6, 14); line(-4.6, 14, GX, 14)\ncyl(-1.9, 5.5, .0, .13, .013, '#f7f8ee')",
     "line(-44, 17, GX, 17); line(-44, -3.4, GX, -3.4)"),
    ("NAH, FERN = made(hedge, 10.5, -4, 10.5, 16, 1.25, .8, '#3f8a33'), []", "NAH = made(hedge, 10.5, -4, 10.5, 16, 1.25, .8, '#8f7f3e')"),
    ("FERN += made(hedge, -44, 26.4, 14, 26.4, 1.7, 1.0, '#3f8a33')", "NAH += made(hedge, -44, 26.4, 14, 26.4, 1.7, 1.0, '#8f7f3e')"),
    ("    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=1.45)", "    pappel(x, y, h * 1.7, i, blaetter=90)"),
    ("    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=1.6)", "    pappel(x, y, h * 1.8, int(x * 3) + 200, blaetter=(110 if int(x) % 3 == 0 else 30))"),
    ("['#86c069', '#7ab765', '#92c871']", "['#b59a62', '#a88f5e', '#bfa56c']"), ("['#8fb9b0', '#86b0b4', '#9cc0b4']", "['#a8a08e', '#9c9a94', '#b0a594']"),
], '# ---------- Trainerzone ----------')
a, b = src.index('# ---------- Tor ----------'), src.index('# ---------- Hinter dem Tor (Osten)')
src = src[:a] + src[b:]
exec(compile(src, 'sportplatz', 'exec'), globals())
leafify(NAH, .11, 1.3, ('#a8893e', '#c39a45', '#7f7a3a'))

# ---------- Anlaufbahn, Balken, Sandgrube ----------
rot_ = mat('#d2533a', .92, noise=.1, noise_scale=5)
box((BAHN[0] + BAHN[1]) / 2, 2.1, -.05, BAHN[1] - BAHN[0], 1.0, .065, rot_, 0)
for y in (1.6, 2.6):
    box((BAHN[0] + BAHN[1]) / 2, y, -.04, BAHN[1] - BAHN[0], .055, .061, mat('#fff6ea', .8), 0)
for i in range(6):
    box(-10.4 + i * 2.0, 2.1, -.04, .05, .9 if i == 0 else .22, .0605, mat('#fff6ea', .8), 0)
box(.9, 2.1, -.04, .22, 1.22, .062, mat('#fffdf4', .6), .004); box(1.03, 2.1, -.04, .06, 1.22, .064, mat('#2f8fd0', .6), .004)
hz = mat('#c98d55', .85, wood=True)
x0, x1, y0, y1 = SAND
for (x, y, w, d) in (((x0 + x1) / 2, y0 - .05, x1 - x0 + .2, .1), ((x0 + x1) / 2, y1 + .05, x1 - x0 + .2, .1), (x0 - .05, (y0 + y1) / 2, .1, y1 - y0), (x1 + .05, (y0 + y1) / 2, .1, y1 - y0)):
    box(x, y, -.04, w, d, .1, hz, .015)
from mathutils import noise as mn
nx, ny = 150, 56
P = []
for j in range(ny + 1):
    for i in range(nx + 1):
        x, y = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny
        z = .036 + .02 * mn.noise(Vector((x * 1.6, y * 1.6, 2))) + .007 * mn.noise(Vector((x * 9, y * 9, 5))) + .006 * math.sin(y * 42) * (.4 + .6 * mn.noise(Vector((x * .8, y * .8, 9))))
        for a_, b_, r_, t in ((3.35, 2.05, .3, .05), (3.8, 2.2, .22, .035), (2.7, 1.9, .17, .03)):           # Landestellen
            q = math.hypot(x - a_, (y - b_) * 1.2) / r_
            z += -t * math.exp(-q * q) + t * .55 * math.exp(-((q - 1.35) / .3) ** 2)
        P.append((x, y, max(.006, z)))
netz(P, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], mat('#ecd29a', .97, noise=.1, noise_scale=9), 'sand', True)
tupfen([(random.uniform(x0 - .5, x1 + .4), y0 - .16 - abs(random.gauss(0, .12)), .008) for _ in range(160)], mat('#ecd29a', .97), .02, 1, (1, 1, .4), .5, 'laubz')
# Harke, Weitenanzeiger (Pfloecke ohne Zahlen), Eimer
tube([(6.55, 1.3, .05), (7.7, 3.1, .07)], .02, hz); box(6.52, 1.25, .02, .55, .06, .05, hz, .01, 57)
for i in range(8):
    box(1.9 + i * .55, y1 + .2, 0, .07, .03, .2 if i % 2 else .28, mat('#ffffff' if i % 2 else '#ffb52e', .6), .006)
cyl(6.7, 3.3, 0, .15, .3, mat('#2f8fd0', .5), r2=.19, bevel=.01); ball(6.7, 3.3, .27, .16, mat('#ecd29a', .97), scale=(1, 1, .4), sub=3)
# kleines Tor (3 m breit)
w = mat('#ffffff', .4)
for s in (-1.5, 1.5):
    cyl(-4 + s, 7, 0, .045, 1.55, w); tube([(-4 + s, 7, 1.55), (-4 + s, 7.35, 1.5), (-4 + s, 7.95, .04), (-4 + s, 7, .04)], .022, w)
tube([(-5.545, 7, 1.55), (-2.455, 7, 1.55)], .045, w); tube([(-5.5, 7.95, .04), (-2.5, 7.95, .04)], .022, w)
N = [[(-5.5 + i * .15, 7, 1.55), (-5.5 + i * .15, 7.35, 1.47), (-5.5 + i * .15, 7.95, .05)] for i in range(21)]
N += [[(-5.5, 7.35 + .6 * t, 1.47 - 1.42 * t), (-2.5, 7.35 + .6 * t, 1.47 - 1.42 * t)] for t in [i / 10 for i in range(11)]]
for s in (-5.5, -2.5):
    N += [[(s, 7, z), (s, 7.35 + .6 * (1.47 - z) / 1.42, z)] for z in [.15 * i for i in range(1, 10)]] + [[(s, 7 + .15 * i, 0), (s, 7 + .15 * i, min(1.5, 1.47 - (.15 * i - .35) / .6 * 1.42))] for i in range(1, 6)]
linien(N, .007, mat('#f6f8ff', .8))
# Bank mit Sporttaschen, Huetchen, Ballnetz, Kasten
bench(-9.6, 6.3, 38, c='#e0893f', w=2.2)
for x, y, z, c, r_ in ((-9.9, 6.0, .5, '#2f6fd6', 38), (-9.2, 6.55, .5, '#e2453a', 30), (-8.6, 5.6, 0, '#3f9f98', -20)):
    box(x, y, z, .46, .28, .28, mat(c, .8), .09, r_)
for x, y, c in ((7.4, 5.0, '#ff7a1f'), (7.7, 6.4, '#ffcf1f'), (7.4, 7.8, '#ff7a1f'), (-7.6, 4.0, '#ffcf1f'), (-11.4, 1.4, '#ff7a1f'), (-11.4, 2.8, '#ff7a1f')):
    cone(x, y, 1, c)
for i, (a_, b_, z) in enumerate(((0, 0, .115), (.24, .03, .115), (.12, .22, .115), (.12, .08, .3))):
    football(7.9 + a_, 9.0 + b_, z, c=('#fbfbf5', '#ffd23e', '#fbfbf5', '#ff8a3a')[i])
def kasten():
    for i in range(4):
        prism([(-.62 + i * .035, 0), (.62 - i * .035, 0), (.585 - i * .035, .2), (-.585 + i * .035, .2)], .5 - i * .03, mat('#d9a066', .8, wood=True), (0, 0, i * .205), bevel=.01)
    box(0, 0, .82, 1.02, .4, .12, mat('#8a5a3a', .8), .05)
bau(kasten, 8.0, 2.8, 0, 70)
# Laub
for x, y, r_, n in ((-2.2, -2.2, .7, 120), (8.6, -.6, .7, 150), (5.0, 6.2, .8, 130), (-7.6, 7.8, .8, 130), (.6, 9.5, .9, 130), (7.0, .4, .5, 90), (-5.5, -.4, .5, 80)):
    laubecke(x, y, r_, n, z=.02)
laubflaeche(-14, -5, 9.4, 16, 900, frei=lambda x, y: 1.1 < x < 6.1 and 1.1 < y < 3.1, z=.03, s=.085)

sonne((.72, .5, -.62), 3.3, '#ffe6bc', 1.6)
sonne((-.5, .5, -.6), .55, '#dfe9ff', 25, False)
himmel([(0, '#ffe9cc'), (.08, '#f3e8d8'), (.2, '#cfe2ec'), (.45, '#98c8ee'), (.8, '#66a8e2')], .74, (-.6, .7, .2), '#ffedc4', 12, .5)
A = {'brandt': (.2, 3.2, 0), 'edda': (2.6, 3.2, 0), 'du': (1.25, 3.55, 0), 'balken': (.9, 2.1, .015), 'grube': (3.4, 2.1, 0), 'tor': (-4, 7, 0), 'tor_l': (-5.5, 7, 1.55), 'tor_r': (-2.5, 7, 1.55), 'lauf0': (-8, 2.1, .015), 'lauf1': (.6, 2.1, .015),
     'liegt1': (-.6, 4.4, 0), 'liegt2': (.7, 4.8, 0), 'liegt3': (-1.4, 3.9, 0), 'ben0': (-2.3, 7.6, 0), 'ben1': (5, 7.6, 0)}
camera((-3.4, -7.2, 1.9), (1.2, 3.2, 1.0), 26)
render('e8_sportplatz', 'a', A, exposure=-.08)
