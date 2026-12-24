"""Marktplatz von Obernicken mit Glockenturm (Folge 3). Ringsum geschlossen: Blicke in jede Richtung moeglich.
Welt: Platz x -12..12, y -10..9 (z = 0). Norden: Turm (Front y = TY), rechts daneben das Haus von DU (x 2.7..9.1, Bad = linkes Fenster 1. Stock).
Westen: Rathaus. Osten: Baeckerei (y 4.6), Cafe mit Tischen (y -2.6). Sueden: Zoohandlung (x -8), Zahnarzt (x -1), Post (x 6).
Ansichten = Zustand: a Alltag (Laeden offen, Tueren zu), b alle Laeden und Tueren zu, c alle Tueren nach aussen offen, Laeden offen.
Fahrten: sets/fahrten/obernicken.py. Bausteine kommen aus markt.py (nur die Funktionen, nicht der Platz).
"""
import ast
import numpy as np
import bl
from bl import *
from mathutils import Matrix, Euler
ZUSTAND = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
ZU, OFFEN = ZUSTAND in 'bf', ZUSTAND == 'c'   # a Alltag, b alles zu, e Fest, f Fest alles zu, d Fest ohne Blumenkasten, c dito mit offenen Tueren
reset(23)
_src = open(os.path.join(ROOT, 'sets', 'markt.py')).read()
_ok = {'_stack', '_link0', 'SQ_COLS', 'STR_COLS', 'pl_t', 'pl_f', 'T1', 'FL_T', 'GER', '_wp', 'TILE_V', 'TILE_F', 'ROT', 'BRN', 'BLU', 'ORA', 'LEAF_V', 'LEAF_F', 'GRN', 'HGR', 'FEST'}
_n = [n for n in ast.parse(_src).body if isinstance(n, (ast.FunctionDef, ast.ClassDef)) and n.name not in ('render',) or isinstance(n, ast.Assign) and (isinstance(n.targets[0], ast.Name) and n.targets[0].id in _ok or isinstance(n.targets[0], ast.Tuple) and n.targets[0].elts[0].id == 'T1' or isinstance(n.targets[0], ast.Attribute))]
rs = np.random.RandomState(8); SH = .75
exec(compile(ast.Module(_n, []), 'markt-bausteine', 'exec'), globals())


def H(y):
    return 0.0 if np.ndim(y) == 0 else np.zeros(np.shape(y))


# ---------- Fenster und Tueren je Zustand ----------
_win0, _schau0 = win_mesh, schaufenster


def win_mesh(w, h, sh, box_):
    k = (w, h, sh, box_)
    if k in _wp:
        return _wp[k]
    if not ZU or not sh:
        return _win0(w, h, sh, box_)

    def f():
        fr = mat('#fff4df', .6)
        box(0, .0, 0, w, .06, h, mat('#2b2748', .5), 0)
        for s in (-1, 1):
            box(s * w / 2, -.045, -.04, .09, .11, h + .08, fr, .015, seg=2)
            box(s * w * .245, -.1, .0, w * .47, .05, h, mat(sh, .7), .015, seg=2)
            for i in range(8):
                box(s * w * .245, -.135, .07 + i * (h - .1) / 8, w * .36, .03, .06, mat(sh, .7), .008, seg=1)
        for z in (-.05, h - .04):
            box(0, -.05, z, w + .09, .13, .09, fr, .015, seg=2)
        if box_:
            box(0, -.24, -.3, w + .1, .26, .22, mat('#a4592f', wood=True), .025, seg=2)
            ball(0, -.24, -.06, 1, mat('#4f9a3c', .9, noise=.3, noise_scale=9), scale=(w / 2 + .05, .17, .12), lumpy=.35, sub=3)
        else:
            box(0, -.12, -.12, w + .22, .22, .07, fr, .015, seg=2)
    _wp[k] = proto(f)
    return _wp[k]


def schaufenster(x, y, w, h, c, z=.55):
    if not ZU:
        return _schau0(x, y, w, h, c, z)
    n = max(3, int(w / .42))
    for i in range(n):
        box(x - w / 2 + (i + .5) * w / n, y - .06, z - .04, w / n - .02, .07, h + .08, mat(c, .6, wood=True), .012, seg=2)
    for zz in (z + .3, z + h - .35):
        box(x, y - .12, zz, w, .05, .1, mat('#8c5430', wood=True), .01)
    box(x, y - .06, z - .55, w + .1, .1, .5, mat(c, .6), .02)


def blatt(c):
    """Tuerblatt, Angel bei x = 0, reicht nach +x; Aussenseite -y"""
    box(.53, 0, .02, 1.06, .08, 2.24, mat(c, .5), .02)
    for i in range(2):
        for zz, hh in ((.2, .8), (1.15, .85)):
            for q in (-.05, .05):
                box(.28 + i * .5, q, zz, .36, .03, hh, mat(c, .4), .02)
    for q in (-.09, .09):
        ball(.92, q, 1.05, .05, mat('#ffcf4a', .3, .7))


def tuer(x, y, c='#2f7f78', z=0, auf=None):
    auf = OFFEN if auf is None else auf
    fr = mat('#c7a486', noise=.12)
    for s in (-1, 1):
        box(x + s * .62, y - .06, z, .2, .22, 2.3, fr, .03)
    box(x, y - .06, z + 2.28, 1.5, .26, .24, fr, .03)
    if auf:
        box(x, y - .005, z, 1.06, .02, 2.28, mat('#4a3040', .9), 0)
        box(x, y - .02, z, 1.02, .02, 1.0, mat('#7a5038', .9), 0)
        with At(x - .53, y - .12, z, -112):
            blatt(c)
    else:
        with At(x - .53, y - .02, z):
            blatt(c)
    box(x, y - .3, z - .5, 1.4, .6, .5 + .05, mat('#b9a89c', noise=.12), .02)


# ---------- Boden ----------
hgrid(-90, 90, -90, 90, 2.0, mat('#79b84a', 1, noise=.25, noise_scale=.25), -.12)
hgrid(-13.4, 13.4, -11.4, 10, .8, mat('#8a7264', 1, noise=.2), -.02)
cobbles(-13.2, 13.2, -11.2, 9.4, lambda x, y: (y < 9.3) & (y > -11) & (np.abs(x) < 13), SQ_COLS)
cells = [(s * (12.35 + i * .5), -10.8 + j * .5, .485, .485) for s in (-1, 1) for i in range(2) for j in range(40)]
cells += [(-12 + i * .5, yy, .485, .485) for i in range(49) for yy in (-10.75, -10.25, 8.85, 9.35) if not (yy > 0 and abs(-12 + i * .5) < 2.4)]
slabs(cells, ['#d9b48c', '#cfa67f', '#dfbf99', '#c79f7e'], .3, .05)

# ---------- Haeuser ----------
with At(5.9, 9.1):
    haus(6.4, 6, 2, '#ffd98f', ROT, T1, '#2f8f86', True, 3, eg='#f2c98f', door='#e8553c')
with At(-6.0, 9.1):
    haus(6.6, 6, 2, '#f7c6a2', BRN, T2, '#4a78b8', False, 3, eg='#f0b896', door='#3f8f4a')
for s, w_, r_, sh in ((-1, '#cfe3c4', ORA, '#c65a3a'), (1, '#bfe0d8', BRN, '#c4503c')):
    with At(s * 12.6, 9.4):
        haus(6.2, 6, 2, w_, r_, T1 if s < 0 else T3, sh, True, 3, sides=0)
WEST = [(5.7, dict(w=5.8, d=6, fl=1, wall='#fff0c9', roof=ROT, tm=T2, sh='#4f8f5a', gable=True, cols=3, door='#c4503c')),
        (-8.6, dict(w=6.4, d=6, fl=2, wall='#bfe0d8', roof=ORA, tm=T1, sh='#e07a3a', gable=False, cols=3, door='#8a5fd0'))]
for yy, a in WEST:
    with At(-13.0, yy, 0, 90):
        haus(sides=2, **a)
OST = [(4.7, dict(w=6.4, d=6, fl=2, wall='#ffdf9e', roof=BLU, tm=T1, sh='#c4503c', gable=True, cols=3, laden='#b8433a', schild='BÄCKEREI', aw='#e8483c')),
       (-2.4, dict(w=6.6, d=6, fl=1, wall='#f7bfa0', roof=ROT, tm=T2, sh='#3d8f86', gable=False, cols=3, laden='#2f7f78', schild='CAFÉ', aw='#ffb03a', door='#b8433a')),
       (-9.4, dict(w=6.2, d=6, fl=2, wall='#fff0c4', roof=ORA, tm=T1, sh='#4a78b8', gable=True, cols=3))]
for yy, a in OST:
    with At(13.0, yy, 0, -90):
        haus(sides=2, **a)
SUED = [(-9.0, dict(w=6.6, d=6, fl=2, wall='#c9e2b8', roof=BRN, tm=T2, sh='#3d8f86', gable=False, cols=3, laden='#2f7f48', schild='ZOOHANDLUNG', aw='#4fae5a')),
        (-2.0, dict(w=6.2, d=6, fl=1, wall='#fff0c4', roof=ROT, tm=T1, sh='#4a78b8', gable=True, cols=3, laden='#3f7fb0', schild='ZAHNARZT', aw='#8fd0ea')),
        (4.8, dict(w=6.2, d=6, fl=2, wall='#ffc9a8', roof=ORA, tm=T1, sh='#4f8f5a', gable=False, cols=3, laden='#d99a1c', schild='POST', aw='#ffd23e')),
        (11.4, dict(w=6.2, d=6, fl=1, wall='#ffdf9e', roof=BRN, tm=T2, sh='#2f7f78', gable=True, cols=3))]
with At() as G_SUED:
    for xx, a in SUED:
        with At(xx, -11.2, 0, 180):
            haus(sides=0, **a)
# Rathaus: Mitte der Westseite, Treppe, vier Saeulen, Fenster im 1. Stock (Mama)
RY = -1.6
with At(-13.2, RY, 0, 90) as G_RAT:
    haus(7.4, 6, 1, '#f3b9a8', BLU, T1, '#c4503c', False, 3, sides=2, eg='#f7dcc0', door='#7a3f2c')
    wm = mat('#fff2dc', .8, noise=.06)
    for q in (-1.9, -1.0, 1.0, 1.9):
        cyl(q, -.95, .3, .15, 2.35, wm, r2=.13); box(q, -.95, .1, .42, .42, .22, wm, .03); box(q, -.95, 2.62, .42, .42, .16, wm, .03)
    box(0, -.62, 2.78, 4.6, 1.25, .26, wm, .04)
    box(0, -.65, -.1, 4.8, 1.5, .22, mat('#c8b4a4', .9, noise=.12), .03)
    for i in range(13):
        cyl(-2.1 + i * .35, -1.16, 3.04, .035, .5, wm, r2=.045)
    box(0, -1.16, 3.52, 4.5, .13, .08, wm, .02)
    box(0, -1.27, 2.8, 2.3, .04, .34, mat('#c4503c', .6), .02); text('RATHAUS', 0, -1.3, 2.97, .27, mat('#fff2dc'))

# ---------- Glockenturm ----------
TX, TY, TW = 0.0, 8.0, 4.4          # Mitte, Front, Breite
TAFEL = (0.0, TY - .1, 5.3, 2.7, 2.25)  # x, y, Unterkante, Breite, Hoehe
RINNE = 11.05
wm, sm, dk = mat('#fbe3b8', .9, noise=.1, noise_scale=1.5), mat('#cfa67f', .9, noise=.18, noise_scale=3), mat('#3a2f4a', .8)
box(TX, TY + TW / 2, 0, TW, TW, 11.3, wm, .04)
box(TX, TY + TW / 2, -.1, TW + .4, TW + .4, .75, sm, .06)
for z in (4.55, 10.55):
    box(TX, TY + TW / 2, z, TW + .22, TW + .22, .2, sm, .04)
for sx in (-1, 1):
    for q in range(14):
        z = .65 + q * .78
        if abs(z - 4.5) < .3 or z > 10.3:
            continue
        box(TX + sx * (TW / 2 - .1), TY + .1, z, .62 if q % 2 else .42, .5, .62, sm, .04, seg=2)
for _ in range(26):                                                          # einzelne sichtbare Steine
    x, z = random.uniform(-1.7, 1.7), random.choice([random.uniform(3.4, 4.3), random.uniform(8.0, 8.3), random.uniform(5.0, 10.0)])
    if abs(x) < 1.55 and 4.9 < z < 10.2:
        continue
    box(x, TY - .005, z, random.uniform(.28, .5), .05, .2, mat(random.choice(['#e8c795', '#dcb888', '#f0d3a2'])), .02, seg=1)
prism([(-.95, 0), (.95, 0), (.95, 2.1), (.55, 2.8), (0, 3.1), (-.55, 2.8), (-.95, 2.1)], .4, sm, (TX, TY - .12, 0))
prism([(-.72, 0), (.72, 0), (.72, 2.0), (.4, 2.55), (0, 2.8), (-.4, 2.55), (-.72, 2.0)], .34, mat('#6b3a5a', .7, wood=True), (TX, TY - .17, 0))
for z in (.6, 1.7):
    box(TX, TY - .36, z, 1.3, .05, .1, mat('#3a2f4a', .5, .3), .01)
ball(TX + .42, TY - .4, 1.15, .07, mat('#ffcf4a', .3, .7))
# Uhr
cyl(TX, TY - .12, 0, .92, .1, '#fff2dc', rot=(90, 0, 0)).location.z = 9.15
cyl(TX, TY - .08, 0, 1.06, .1, '#c9912e', rot=(90, 0, 0)).location.z = 9.15
for i in range(12):
    a = i / 12 * 6.283
    box(TX + math.sin(a) * .75, TY - .19, 9.11 + math.cos(a) * .75, .08, .03, .08, '#2f3550', 0)
beam(TX, 9.15, TX + .02, 9.72, TY - .2, .09, mat('#2f3550'), .03); beam(TX, 9.15, TX + .4, 9.17, TY - .2, .1, mat('#2f3550'), .03)
# Tafel
tx, ty, tz, tw, th = TAFEL
box(tx, ty + .02, tz - .12, tw + .3, .16, th + .24, mat('#8c6a50', .8, noise=.2), .05)
box(tx, ty - .05, tz, tw, .1, th, mat('#dcd0b8', .9, noise=.14, noise_scale=5), .03)
TT = mat('#3a2a4a', .8)
for i, (s_, q) in enumerate((('WENN EINER NEIN SAGT,', .245), ('LÄUTE ICH.', .33), ('DANN RENNT', .33), ('HIN.', .36))):
    text(s_, tx, ty - .115, tz + th - .3 - i * .54, q, TT, extrude=.012)
for sx in (-1, 1):
    for z in (tz + .1, tz + th - .1):
        ball(tx + sx * (tw / 2 - .1), ty - .11, z, .05, mat('#9a7a3a', .4, .6))
with At() as G_KASTEN:                                                       # Geranien vor der letzten Zeile (haengen durch: nie gegossen, nur getropft)
    KX_, KY_, KZ_ = tx, ty - .42, tz - .2
    box(KX_, KY_, KZ_, 2.5, .34, .36, mat('#b5653a', .7, wood=True), .03)
    for sx in (-1, 1):
        box(KX_ + sx * .95, KY_ + .2, KZ_ - .06, .08, .5, .08, mat('#3a2f4a', .5, .3), .01)
    for i in range(12):
        ball(KX_ - 1.08 + i * .197, KY_ + random.uniform(-.05, .05), KZ_ + .46, .19, mat('#5a9a3c', .9, noise=.3, noise_scale=9), lumpy=.35, sub=3)
    blossoms(150, KX_ - 1.2, KX_ + 1.2, KY_ - .24, KY_ + .16, KZ_ + .42, KZ_ + .8, ['#ff4d5e', '#e83a4e', '#ff6fa3'], .062)
    blossoms(24, KX_ - 1.2, KX_ + 1.2, KY_ - .3, KY_ - .2, KZ_ + .06, KZ_ + .3, ['#ff4d5e', '#ff6fa3'], .055)
# Traufe, Regenrinne mit EINER Schraube, Fallrohr rechts
box(TX, TY + TW / 2, 11.3, TW + .5, TW + .5, .22, sm, .05)
ZK = mat('#8fa3b8', .35, .5)
with At() as G_RINNE:
    tube([(TX - 2.55, TY - .42, RINNE + .13), (TX + 2.55, TY - .42, RINNE - .07)], .135, ZK)
    for i in range(6):
        x = TX - 2.4 + i * .96
        cyl(x, TY - .42, 0, .15, .05, mat('#6f8398', .4, .5), rot=(0, 90, 0)).location.z = RINNE + .13 - (x + 2.55) / 5.1 * .2
    box(TX + .55, TY - .28, RINNE - .16, .16, .34, .42, mat('#c0503c', .5, .3), .02)
with At() as G_SCHRAUBE:
    cyl(TX + .55, TY - .47, 0, .085, .1, mat('#ffcf4a', .3, .7), rot=(90, 0, 0), seg=24, bevel=.015).location.z = RINNE + .12
    box(TX + .55, TY - .53, RINNE + .105, .12, .02, .03, mat('#7a5a1c', .5), 0)
LOCH = [cyl(TX + sx * q, TY - .13, 0, .035, .05, dk, rot=(90, 0, 0), seg=12) for sx in (-1, 1) for q in (1.1, 1.9)]
for o in LOCH:
    o.location.z = 10.9
tube([(TX + 2.5, TY - .42, RINNE - .1), (TX + 2.42, TY - .2, RINNE - .5), (TX + 2.42, TY - .14, .25)], .075, ZK)
# Glockenstube: vier Pfeiler, offen. Die Glocke selbst ist eine Requisite (schwingt), Aufhaengung bei GLOCKE
GLOCKE = (TX, TY + 1.0, 14.0)
for sx in (-1, 1):
    for sy in (0, 1):
        box(TX + sx * 1.62, TY + .55 + sy * 3.3, 11.5, .6, .6, 3.0, wm, .03)
box(TX, TY + 3.95, 11.5, 2.8, .1, 3.0, mat('#8d7a94', .9), 0)
for sx in (-1, 1):
    box(TX + sx * 1.86, TY + 2.2, 11.5, .1, 2.8, 3.0, mat('#a58f98', .9), 0)
box(TX, TY + .4, 11.5, 2.7, .1, .55, wm, .02)
box(TX, TY + 2.2, 14.4, 4.1, 4.1, .3, sm, .05)
tube([(TX - 1.5, GLOCKE[1], 14.15), (TX + 1.5, GLOCKE[1], 14.15)], .1, mat('#7a4527', wood=True))
with At(TX, TY + 2.2, 0, 22.5):
    kegel(2.75, 14.7, 5.0, 8, '#c24b33', '#cf5a3e', prof=((0, 1), (.35, .52), (.7, .16), (1, 0)))
    ball(0, 0, 19.75, .2, mat('#ffc02e', .3, .4)); cyl(0, 0, 19.75, .035, .9, mat('#ffc02e', .3, .4))

# ---------- Platz ----------
with At() as G_CAFE:                                                         # Tische vor dem Cafe; Tisch 3 = (8.0, -3.4), Stuhl links davon
    for x, y in ((10.0, -.6), (10.2, -4.4), (8.0, -3.4)):
        cyl(x, y, 0, .26, .04, '#4a4f66'); cyl(x, y, 0, .035, .72, '#4a4f66'); cyl(x, y, .72, .46, .04, mat('#fff2dc', .7), bevel=.01)
        cyl(x + .12, y + .12, .76, .04, .13, mat('#ff8a3c', .4)); blossoms(9, x + .06, x + .18, y + .06, y + .18, .9, 1.0, GER, .04)
        for a in ((180, 0) if (x, y) == (8.0, -3.4) else (180, 0)):
            c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a)); q = mat(['#e8553c', '#2f9ad8', '#43a84f'][int(x * 3) % 3], .6)
            cx, cy = x + c * .78, y + s_ * .78
            box(cx, cy, .42, .42, .42, .05, q, .02)
            for dx in (-.17, .17):
                for dy in (-.17, .17):
                    cyl(cx + dx, cy + dy, 0, .018, .43, '#4a4f66', seg=10)
            box(cx + c * .2, cy, .55, .04, .42, .36, q, .02)
    box(10.9, -6.0, 0, .5, .07, .95, mat('#8a4b2d', wood=True), .02); box(10.9, -6.05, .12, .42, .02, .72, mat('#2f3550'), .01)
with At() as G_KLEIN:
    for x, y, r in ((-11.9, 4.2, 90), (-4.0, 8.35, 0), (-11.9, -9.4, 90)):
        bench(x, y + .05, r)
    for x, y, s_ in ((3.6, 8.4, 1.1), (8.2, 8.4, 1.15), (-2.7, 8.4, 1.15), (-8.6, 8.4, 1.1), (11.9, 1.7, 1.2), (11.9, 7.4, 1.1), (-11.9, 2.1, 1.2), (-11.9, -5.3, 1.2), (-5.4, -10.3, 1.2), (1.5, -10.3, 1.2), (8.0, -10.3, 1.1), (11.9, -6.3, 1.1)):
        topf(x, y, .05, s_)
    fass(11.7, 8.0); kiste(11.3, .9, 0, 10, fill='#ffa02e')
    for x, y in ((-10.9, 7.6), (10.9, 7.6), (-10.9, -9.6), (10.9, -9.2)):
        laterne(x, y, 0)
with At() as G_FEST:
    wimpel((-9.2, 8.6, 7.2), (-2.2, 8.2, 7.6), .8); wimpel((2.2, 8.2, 7.6), (9.0, 8.6, 7.4), .8)
    wimpel((-12.8, 3.2, 6.0), (-9.4, 8.7, 6.4), .5); wimpel((12.9, 1.4, 7.0), (9.2, 8.7, 6.6), .5)
    wimpel((-12.6, -4.8, 6.4), (-5.5, -11.0, 6.6), .8); wimpel((12.6, -6.0, 5.8), (7.8, -11.0, 6.4), .6); wimpel((-5.5, -11.0, 6.4), (7.8, -11.0, 6.2), .9)
for o in G_FEST.obs:
    o.hide_render = ZUSTAND in 'ab'
for o in G_KASTEN.obs if ZUSTAND in 'cd' else []:
    o.hide_render = True

# ---------- Ferne ----------
for a, dist, r, h, c in ((80, 125, 48, 26, '#6aa65a'), (112, 130, 45, 32, '#5f9d62'), (52, 135, 50, 30, '#74ad60'), (140, 120, 45, 24, '#7cb85a'), (20, 120, 45, 24, '#7cb85a'), (180, 115, 45, 20, '#86bf5a'), (-10, 110, 40, 20, '#7cb85a'), (215, 120, 42, 22, '#7cb85a'), (245, 130, 46, 24, '#6fae5c'), (275, 125, 44, 22, '#86bf5a'), (305, 128, 48, 25, '#6aa65a'), (335, 118, 42, 20, '#7cb85a')):
    huegel(math.cos(math.radians(a)) * dist, math.sin(math.radians(a)) * dist, r, h, c)
wald = [proto(lambda c=c: (ball(0, 0, 2.6, 2.1, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), ball(1.0, .3, 1.7, 1.5, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), cyl(0, 0, -1, .35, 2.5, '#7a4f2e'))) for c in ('#5aa444', '#4a9340', '#6fb54c')]
for i in range(70):
    a = i / 70 * 6.283 + rs.uniform(-.04, .04); d_ = rs.uniform(24, 34)
    put(wald[i % 3], math.cos(a) * d_, math.sin(a) * d_, 0, rs.uniform(0, 360), rs.uniform(1.2, 1.9))
for x, y, z, s_ in ((-40, 120, 47, 5), (22, 130, 58, 5.5), (62, 110, 40, 4.5), (-80, 90, 45, 5), (-30, -120, 36, 5), (28, -130, 45, 5.5), (70, -90, 40, 5), (-75, -80, 42, 4.5), (110, 32, 42, 5), (100, -35, 36, 4), (-110, 0, 40, 5), (4, 120, 80, 6), (-18, 110, 88, 5)):
    cloud(x, y, z, s_)

light_day(sun=(52, 0, -48), power=3.7, sky='#4fb0f2', sky2='#cfeeff', ambient=.9, warm='#ffdca4', soft=1.6)
SUN = bpy.data.objects['sun']
if '--probe' in sys.argv:
    sonne(46, -34)
    for v, (p, t, l) in {'n': ((-.5, -8.5, 1.7), (.5, 8, 4.6), 22), 's': ((0, 6, 2.2), (-1, -11, 2.6), 22), 'o': ((-9, 1, 1.7), (13, 0, 2.4), 24), 'w': ((9, 1, 1.7), (-13, 0, 2.4), 24), 't': ((1.8, 4.6, 6.2), (.1, 8, 6.3), 28), 'x': ((0, -30, 32), (0, 0, 0), 30)}.items():
        if v == 's': sonne(46, 146)
        else: sonne(46, {'o': -70, 'w': 60}.get(v, -34))
        kam(p, t, l); sys.argv += []
        s0, sys.argv = sys.argv, ['x']
        bl.render('obernicken', ZUSTAND + '_' + v, {})
        sys.argv = s0
else:
    sonne(46, -34)
    kam((-.5, -8.5, 1.7), (.5, 8, 4.6), 22)
    render('obernicken', ZUSTAND, {'turm': (0, 6.6, 0), 'mitte': (0, 0, 0), 'pult': (-1.6, 6.4, 0), 'haustuer': (5.9, 8.2, 0), 'tisch3': (7.2, -3.4, 0), 'rathaus': (-11, RY, 0)})
