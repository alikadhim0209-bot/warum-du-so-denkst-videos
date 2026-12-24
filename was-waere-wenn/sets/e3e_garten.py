"""Garten hinter unserem Haus in Obernicken, am Abend (Folge 3, Kapitel handstand).
Welt: Rasen x -8.8..9.6, y -9.4..4.2 (z = 0). Norden: Lattenzaun y 4.2 (Krone 1,15 m) mit Rosentor bei x -4.6, dahinter Weg und Garten von Herrn Filz.
Nordosten: Rueckseite unseres Fachwerkhauses (x 1.4..7.8, y 10.6) mit Terrasse, rechts dahinter der Glockenturm (Uhr, Glocke in G_GLOCKE).
Teich (3, 1.6) mit Erdrand, Erdhaufen und Schaufel. Sueden: Hecke mit offenem Tor bei x 0, Schuppen, Gemuesebeet, Schaukel, Haeuser mit Licht.
Ansichten: gleiche Kulisse, nur die Abendsonne (Westen) steht anders: a = Blick nach Norden, b = Blick nach Sueden.
Bausteine: garten.py (Namensraum GA) und markt.py (haus, dach, At ...), nur die Funktionen.
"""
import ast
import numpy as np
import bl
from bl import *
from mathutils import Matrix, Euler
BLICK = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
reset(31)


def _laden(datei, werte, ns):
    q = ast.parse(open(os.path.join(ROOT, 'sets', datei)).read()).body
    n = [k for k in q if isinstance(k, (ast.FunctionDef, ast.ClassDef)) and k.name != 'render' or isinstance(k, ast.Assign) and (
        isinstance(k.targets[0], ast.Name) and k.targets[0].id in werte or isinstance(k.targets[0], ast.Tuple) and k.targets[0].elts[0].id == 'T1'
        or isinstance(k.targets[0], ast.Attribute) and datei == 'markt.py')]
    exec(compile(ast.Module(n, []), datei + '-bausteine', 'exec'), ns)


rs = np.random.RandomState(8); SH = .75
_laden('markt.py', {'_stack', '_link0', 'SQ_COLS', 'STR_COLS', 'pl_t', 'pl_f', 'FL_T', 'GER', '_wp', 'TILE_V', 'TILE_F', 'ROT', 'BRN', 'BLU', 'ORA', 'LEAF_V', 'LEAF_F', 'GRN', 'HGR', 'FEST'}, globals())
import types
_g = types.ModuleType('ga')
exec('import bl\nfrom bl import *\nfrom mathutils import Matrix, noise as mn', _g.__dict__)
_laden('garten.py', {'_ball_roh', '_fenster_roh', 'BUNT', 'HOLZ'}, _g.__dict__)
GA = _g


def _instanz(me, x, y, z, s=1.0, rz=0, rx=0):
    """wie in garten.py, aber mit At(...) verschiebbar"""
    ob = bpy.data.objects.new('i', me)
    ob.location, ob.scale, ob.rotation_euler = (x, y, z), (s, s, s), (rx, 0, rz)
    return bl._link(ob)


GA._instanz = _instanz


def nach_norden(fn, x, y, *a, **k):
    """garten.py setzt Blaetter nur auf die Seite nach -y; fuer Ansicht b gedreht aufstellen"""
    with At(x, y, 0, 180):
        fn(0, 0, *a, **k)


def H(y):
    return 0.0 if np.ndim(y) == 0 else np.zeros(np.shape(y))


# ---------- Licht in den Fenstern ----------
def glut(c, e):
    """Leuchtmaterial, das man sieht, das aber kein Rauschen macht"""
    m = mat(c, .6, emit=e)
    m.cycles.emission_sampling = 'NONE'
    return m


_win0, _wl, LICHT = win_mesh, {}, [.4]


def win_mesh(w, h, sh, box_):
    me = _win0(w, h, sh, box_)
    if random.random() > LICHT[0]:
        return me
    k = (w, h, sh, box_)
    if k not in _wl:
        q = me.copy()
        tausch = {mat('#5f9fc4', .15, emit=.08).name: glut('#ffc761', 1.25), mat('#ffe9c9', .9).name: glut('#ffe0a0', .75)}
        for i, m in enumerate(list(q.materials)):
            if m.name in tausch:
                q.materials[i] = tausch[m.name]
        _wl[k] = q
    return _wl[k]


def tuer(x, y, c='#2f7f78', z=0, auf=None):
    """Haustuer; in Obernicken gehen sie nach AUSSEN auf"""
    fr = mat('#c7a486', noise=.12)
    for s in (-1, 1):
        box(x + s * .62, y - .06, z, .2, .22, 2.3, fr, .03)
    box(x, y - .06, z + 2.28, 1.5, .26, .24, fr, .03)
    if auf:
        box(x, y - .005, z, 1.06, .02, 2.28, glut('#ffb65a', .95), 0)
        box(x, y - .02, z, 1.02, .02, .5, glut('#d98a45', .5), 0)
    with At(x - .53, y - (.12 if auf else .02), z, -112 if auf else 0):
        box(.53, 0, .02, 1.06, .08, 2.24, mat(c, .5), .02)
        for i in range(2):
            for zz, hh in ((.2, .8), (1.15, .85)):
                for q in (-.05, .05):
                    box(.28 + i * .5, q, zz, .36, .03, hh, mat(c, .4), .02)
        for q in (-.09, .09):
            ball(.92, q, 1.05, .05, mat('#ffcf4a', .3, .7))
    box(x, y - .3, z - .5, 1.4, .6, .55, mat('#b9a89c', noise=.12), .02)


# ---------- Boden ----------
TEICH = (3.0, 1.6, 1.45, .95)                                                # Mitte, Halbachsen
teich_r = lambda x, y: np.hypot((x - TEICH[0]) / TEICH[2], (y - TEICH[1]) / TEICH[3])
hgrid(-90, 90, -90, 90, 2.0, mat('#7dbb48', 1, noise=.25, noise_scale=.25), -.03)
GA.terrain(26, 30, mat('#86c04c', .95, color2='#6aa93c', noise_scale=.9, bump=.2), 0, 0, 0)
WEG_S = [(.0, -9.6), (.15, -8.9), (-.15, -8.2), (.2, -7.5), (.75, -6.9)]
WEG_N = [(-4.6, 4.7), (-4.5, 3.9), (-4.2, 3.2), (-3.7, 2.6)]
GA.steine(WEG_S + WEG_N)


def rasen(x0, x1, y0, y1, n, h=.075, cols=('#9ad552', '#7cc043', '#66ab3a', '#b2dc5c'), frei=None, blatt=5):
    """Halme als ein Netz (schnell); frei(x, y) -> True = hier nichts"""
    V, F = [], []
    for i in range(blatt):
        a = i * 6.283 / blatt + .4
        c, s = math.cos(a), math.sin(a)
        r, o = .022, .3 + .45 * (i % 3) / 2
        b = len(V)
        V += [(c * r - s * .011, s * r + c * .011, 0), (c * r + s * .011, s * r - c * .011, 0), (c * (r + .5 * o * .11), s * (r + .5 * o * .11), .62), (c * (r + o * .14), s * (r + o * .14), 1.0 - .3 * (i % 2))]
        F += [(b, b + 1, b + 2), (b + 2, b + 1, b + 3)]
    x, y = rs.uniform(x0, x1, n), rs.uniform(y0, y1, n)
    k = teich_r(x, y) > 1.24
    if frei:
        k &= ~frei(x, y)
    for a, b in WEG_S + WEG_N:
        k &= np.hypot(x - a, y - b) > .27
    x, y = x[k], y[k]
    n = len(x)
    q = h * rs.uniform(.55, 1.3, n)
    R = rotz(rs.uniform(0, 6.28, n), 1, 1, 1)
    R[:, :, 2] *= q[:, None]
    return multi(V, F, R, np.stack([x, y, np.zeros(n) - .003], 1), pick(cols, n, .1), vmat(.9, 0), False)


_vorn = (lambda x, y: (np.abs(x) > 6.2) | (y < -7.4)) if BLICK == 'b' else (lambda x, y: (x < -6.2) | (x > 7.6) | (y < -4.4))
rasen(-2.6, 2.4, -2.2, 2.6, 9000)                                            # Mitte dicht: hier steht die Kamera im Gras
rasen(-8.6, 9.4, -9.2, 4.1, 17000, frei=lambda x, y: (np.abs(x + .1) < 2.5) & (np.abs(y - .2) < 2.4))
rasen(-8.6, 1.2, 4.3, 9.0, 3800, .1)
rasen(1.6, 9.4, 4.1, 9.0, 3400)
rasen(-8.6, 1.2, 4.02, 4.17, 260, .22)                                       # hohes Gras am Zaunfuss
rasen(1.0, 5.0, .2, 3.1, 260, .2, frei=lambda x, y: teich_r(x, y) > 1.42)
bl_frei = ((-.1, .4, 1.5), (0, -3.6, 1.2), (3, 1.6, 2.0), (-2, -3.4, 1.0), (2, -3.4, 1.0))
GA.blumenwiese(-7.5, -8, 8.5, 4, 150, h=.13, frei=bl_frei)

# ---------- Teich: frisch gegraben ----------
tx_, ty_, trx, try_ = TEICH
ERDE = [mat('#7d4d30', .95, noise=.3, noise_scale=9, bump=.6), mat('#6a3f28', .95, noise=.3, noise_scale=9, bump=.6), mat('#8f5c3a', .95, noise=.3, noise_scale=9, bump=.6)]
o = cyl(tx_, ty_, .004, 1, .02, ERDE[1], seg=72); o.scale = (trx * 1.2, try_ * 1.24, 1)
WASSER = mat('#3d8fa3', .07, color2='#2f7c96', noise_scale=1.4)
o = cyl(tx_, ty_, .012, 1, .03, WASSER, seg=72); o.scale = (trx * 1.0, try_ * 1.0, 1)
for i in range(64):
    a = i / 64 * 6.283
    k = random.uniform(1.03, 1.12)
    ball(tx_ + math.cos(a) * trx * k, ty_ + math.sin(a) * try_ * k, .015, random.uniform(.09, .15), ERDE[i % 3], scale=(1.2, 1.1, random.uniform(.55, .85)), lumpy=.35, sub=3)
for i in range(26):
    a, k = random.uniform(0, 6.283), random.uniform(1.18, 1.5)
    ball(tx_ + math.cos(a) * trx * k, ty_ + math.sin(a) * try_ * k, .01, random.uniform(.025, .055), ERDE[i % 3], lumpy=.3, sub=2)


def seerose(x, y, r, bl_=None, rot=0):
    n = 26
    prism([(math.cos(a) * r, math.sin(a) * r) for a in [math.radians(18 + (324 * i / n)) for i in range(n + 1)]] + [(0, 0)], .012, mat(['#5fb04a', '#4f9f42'][int(r * 100) % 2], .6), (x, y, .05), (90, 0, rot))
    if bl_:
        for q, (m_, s_) in enumerate(((6, 1.0), (5, .62))):
            for i in range(m_):
                a = i / m_ * 6.283 + q * .5
                o = ball(x + math.cos(a) * .045 * s_, y + math.sin(a) * .045 * s_, .085 + q * .03, .06 * s_, mat(bl_, .7), scale=(1, .5, .3), sub=2)
                o.rotation_euler = (0, -.6 - q * .4, a)
        ball(x, y, .12, .022, mat('#ffc93a'), sub=2)


for x, y, r, b, q in ((2.25, 1.35, .19, '#ffd0df', 20), (2.6, 1.05, .15, None, 140), (3.75, 1.95, .2, '#ffffff', 200), (3.45, 2.2, .14, None, 60), (4.0, 1.4, .16, None, 300), (2.45, 2.05, .16, '#ff9fc0', 100)):
    seerose(x, y, r, b, q)
for i in range(9):                                                           # Rohrkolben hinten rechts
    x, y, h = 4.05 + random.uniform(-.25, .25), 2.32 + random.uniform(-.12, .12), random.uniform(.55, .95)
    GA.stab((x, y, 0), (x + random.uniform(-.1, .1), y, h), .011, '#6aa63c', .007, 8)
    if i % 2:
        GA.stab((x, y, h - .02), (x, y, h + .13), .026, '#7a4a2a', .024, 10)
# Erdhaufen, Schaufel, Schubkarre
for i in range(26):
    a, q = random.uniform(0, 6.28), random.uniform(0, 1)
    ball(5.35 + math.cos(a) * .62 * (1 - q), 2.5 + math.sin(a) * .42 * (1 - q), .06 + q * .42, random.uniform(.17, .3), ERDE[i % 3], lumpy=.4, sub=3)
SX_, SY_ = 4.95, 2.1
GA.stab((SX_, SY_, .32), (SX_ - .26, SY_ - .1, 1.32), .021, mat('#d99a5c', .7, wood=True))
o = cyl(0, 0, 0, .02, .2, mat('#c98a4a', .7), rot=(0, 90, 0)); o.location = (SX_ - .265, SY_ - .1, 1.33)
o = prism([(-.12, .02), (.12, .02), (.115, -.2), (0, -.3), (-.115, -.2)], .02, mat('#aab6cc', .35, .5), (SX_ + .005, SY_, .36), (6, 14, 0), .006)
with At(6.35, 1.2, 0, 24) as G_KARRE:
    for s in (-1, 1):
        GA.stab((-.75, s * .24, .52), (.55, s * .1, .2), .02, mat('#c98a4a', .7, wood=True))
        GA.stab((-.28, s * .2, .4), (-.34, s * .24, 0), .02, '#3b3f55')
    w_ = cyl(.55, 0, 0, .19, .08, mat('#3a3d52', .7), rot=(90, 0, 0)); w_.location = (.55, 0, .19)
    prism([(-.42, .34), (-.3, 0), (.24, 0), (.44, .34)], .5, mat('#3fa079', .5), (0, 0, .36), bevel=.02)
    for i in range(7):
        ball(random.uniform(-.24, .26), random.uniform(-.13, .13), .72, .14, ERDE[i % 3], scale=(1, 1, .6), lumpy=.35, sub=3)

# ---------- Zaun im Norden, Rosentor ----------
ZAUNY = 4.2
GA.lattenzaun(-8.9, -5.28, ZAUNY, 1.12)
GA.lattenzaun(-3.92, 1.3, ZAUNY, 1.12)
with At(1.3, 7.35, 0, 90):
    GA.lattenzaun(-3.1, 3.2, 0, 1.12)
wz = mat('#fff2dc', .7)
for x, y in ((-5.2, ZAUNY), (-4.0, ZAUNY), (1.34, ZAUNY)):
    box(x, y, 0, .12, .12, 1.26, wz, .015); ball(x, y, 1.3, .075, wz, sub=3)


def bogen(x, y, b=.66, h=1.75, cols=('#ff7fab', '#ffd0df', '#f2527d')):
    """Rosenbogen"""
    P = [(-b, 0), (-b, .6), (-b, 1.2), (-b, h)] + [(-math.cos(a) * b, h + math.sin(a) * b * .8) for a in [i * math.pi / 8 for i in range(1, 8)]] + [(b, h), (b, 1.2), (b, .6), (b, 0)]
    ks = []
    for dy in (-.13, .13):
        tube([(x + p, y + dy, z) for p, z in P], .02, wz)
    for i, (p, z) in enumerate(P):
        for _ in range(2):
            ks.append(GA.ball(x + p + random.uniform(-.05, .05), y + random.uniform(-.08, .08), max(.15, z + random.uniform(-.15, .15)), random.uniform(.12, .19), mat(['#4f9a3c', '#5fae42'][i % 2], .9, noise=.35, noise_scale=6, bump=.6), lumpy=.35, sub=3))
    GA.laub(ks, 240, r=.045)
    q = P[2:-2]
    for i in range(len(q)):
        blossoms(13, x + q[i][0] - .2, x + q[i][0] + .2, y - .24, y + .24, q[i][1] - .15, q[i][1] + .2, list(cols), .05)


def torfluegel(x, y, rot, b=1.0, h=1.02):
    with At(x, y, 0, rot):
        GA.lattenzaun(.06, b, 0, h, dx=.155)


bogen(-4.6, ZAUNY)
torfluegel(-5.12, ZAUNY - .05, -100)

# ---------- Unser Haus von hinten, Terrasse ----------
HX, HY = 4.6, 10.6
LICHT[0] = .62
with At(HX, HY) as G_HAUS:
    _t = tuer
    tuer = lambda x, y, c='#2f7f78', z=0: _t(x, y, '#3f8f6a', z, True)       # Gartentuer steht offen
    haus(6.4, 6, 2, '#ffd98f', ROT, T1, '#2f8f86', True, 3, eg='#f2c98f', door='#3f8f6a')
    tuer = _t
slabs([(1.75 + i * .5, 8.75 + j * .5, .485, .485) for i in range(12) for j in range(4)], ['#d9b48c', '#cfa67f', '#dfbf99', '#c79f7e'], .2, .03)
bench(3.05, 10.05, 0)
for x, y, s_ in ((1.75, 10.1, 1.1), (5.55, 10.1, 1.0), (7.6, 9.9, 1.15), (7.5, 8.7, .9), (1.8, 8.7, .85)):
    topf(x, y, .03, s_)
GA.gartenstuhl(6.3, 9.3, '#e8553c', 20); GA.gartenstuhl(7.05, 9.2, '#2f8fdc', -30)
box(9.7, 9.6, 0, .1, 3.0, .1, wz, .01)

# ---------- Glockenturm ----------
TX, TY, TW, RINNE = HX + 5.9, HY + 2.7, 4.4, 11.05
wm, sm, dk = mat('#fbe3b8', .9, noise=.1, noise_scale=1.5), mat('#cfa67f', .9, noise=.18, noise_scale=3), mat('#3a2f4a', .8)
box(TX, TY + TW / 2, 0, TW, TW, 11.3, wm, .04)
for z in (4.55, 10.55):
    box(TX, TY + TW / 2, z, TW + .22, TW + .22, .2, sm, .04)
for sx in (-1, 1):
    for q in range(14):
        z = .65 + q * .78
        if abs(z - 4.5) < .3 or z > 10.3:
            continue
        box(TX + sx * (TW / 2 - .1), TY + .1, z, .62 if q % 2 else .42, .5, .62, sm, .04, seg=2)
for _ in range(20):
    box(TX + random.uniform(-1.6, 1.6), TY - .005, random.uniform(2, 7.8), random.uniform(.28, .5), .05, .2, mat(random.choice(['#e8c795', '#dcb888', '#f0d3a2'])), .02, seg=1)
box(TX, TY - .02, 5.6, .7, .1, 1.3, mat('#3a2f4a', .8), .02); box(TX, TY - .05, 5.45, 1.0, .2, .14, sm, .02)
for r, dy, c in ((.92, .12, '#fff2dc'), (1.06, .08, '#c9912e')):
    cyl(TX, TY - dy, 0, r, .1, glut('#ffeebc', .35) if r < 1 else c, rot=(90, 0, 0)).location.z = 9.15
for i in range(12):
    a = i / 12 * 6.283
    box(TX + math.sin(a) * .75, TY - .19, 9.11 + math.cos(a) * .75, .08, .03, .08, '#2f3550', 0)
beam(TX, 9.15, TX + .02, 8.62, TY - .2, .09, mat('#2f3550'), .03); beam(TX, 9.15, TX + .5, 9.75, TY - .2, .07, mat('#2f3550'), .03)   # kurz nach sieben
box(TX, TY + TW / 2, 11.3, TW + .5, TW + .5, .22, sm, .05)
tube([(TX - 2.55, TY - .42, RINNE + .03), (TX + 2.55, TY - .42, RINNE + .03)], .135, mat('#8fa3b8', .35, .5))
GLOCKE = (TX, TY + 1.0, 14.0)                                                # Aufhaengung
for sx in (-1, 1):
    for sy in (0, 1):
        box(TX + sx * 1.62, TY + .55 + sy * 3.3, 11.5, .6, .6, 3.0, wm, .03)
box(TX, TY + 3.95, 11.5, 2.8, .1, 3.0, mat('#b98a86', .9), 0)
for sx in (-1, 1):
    box(TX + sx * 1.86, TY + 2.2, 11.5, .1, 2.8, 3.0, mat('#c79c8e', .9), 0)
box(TX, TY + .4, 11.5, 2.7, .1, .55, wm, .02)
box(TX, TY + 2.2, 14.4, 4.1, 4.1, .3, sm, .05)
tube([(TX - 1.5, GLOCKE[1], 14.15), (TX + 1.5, GLOCKE[1], 14.15)], .1, mat('#7a4527', wood=True))
with At() as G_GLOCKE:                                                       # ausblenden, wenn die Requisite O.glocke schwingt
    gm = mat('#f0b429', .35, .35)
    prof, zz = [(.13, 0), (.3, .12), (.36, .4), (.42, .66), (.52, .86), (.6, .95)], 13.95
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        cyl(GLOCKE[0], GLOCKE[1], zz - z1, r1, z1 - z0, gm, r2=r0)
    cyl(GLOCKE[0], GLOCKE[1], zz - .72, .455, .035, mat('#c4851a', .4, .4))
    ball(GLOCKE[0], GLOCKE[1], zz - 1.0, .1, '#6b4a2c')
with At(TX, TY + 2.2, 0, 22.5):
    kegel(2.75, 14.7, 5.0, 8, '#c24b33', '#cf5a3e', prof=((0, 1), (.35, .52), (.7, .16), (1, 0)))
    ball(0, 0, 19.75, .2, mat('#ffc02e', .3, .4)); cyl(0, 0, 19.75, .035, .9, mat('#ffc02e', .3, .4))

# ---------- Garten von Herrn Filz und was dahinter kommt ----------
with At(-6.6, 14.5):
    haus(6.2, 6, 1, '#cfe3c4', ORA, T2, '#c65a3a', True, 3, eg='#e8c9a0', door='#7a4f8a')
GA.hecke(-3.2, 1.0, 10.4, 1.2, .45, 260)
GA.busch(-8.2, 7.2, .7, bl=('#ffffff', '#ffd0df')); GA.busch(.35, 8.4, .6, bl=('#b98cf0', '#e0c8ff')); GA.busch(-6.4, 8.6, .55, bl=('#ffd23e', '#fff0b0'))
for i in range(3):                                                           # akkurate Salatreihen
    box(-1.7, 7.3 + i * .75, 0, 3.0, .42, .07, mat('#7a4a2c', .95, noise=.3, noise_scale=14), .03)
    for j in range(7):
        ball(-3.0 + j * .43, 7.3 + i * .75, .13, .15, mat(['#9fd35a', '#7cc04a', '#c4553f'][i], .9, noise=.3, noise_scale=8), scale=(1, 1, .7), lumpy=.35, sub=3)

# ---------- Osten und Westen ----------
with At(9.7, -.3, 0, 90):
    GA.hecke(-9.2, 9.8, 0, 1.35, .48, 0)
with At(-9.1, -2.6, 0, 90):
    GA.hecke(-6.8, 6.6, 0, .95, .4, 0)
if BLICK == 'a':                                                              # in b liegt er hinter der Kamera und wuerde den Platz der Leute beschatten
    GA.baum(-7.5, 1.9, 4.4, 1.25, r=.2)
GA.baum(8.4, 5.6, 4.6, 1.3, c='#5fae3a', r=.2, bl=('#ffd0df', '#ffffff', '#ff9fc0'))
GA.busch(8.6, 3.0, .7, bl=('#ff7fab', '#f2527d')); GA.busch(-8.0, -.9, .6, bl=('#ffd23e', '#fff0b0')); GA.busch(8.5, -.6, .55, bl=('#ffffff', '#ffd0df'))
# Waescheleine im Westen: Ringelsocken und ein Nachthemd
for y in (-4.6, -1.8):
    cyl(-7.2, y, 0, .04, 1.95, mat('#c98a4a', .7, wood=True)); GA.stab((-7.45, y, 1.85), (-6.95, y, 1.85), .03, mat('#c98a4a', .7, wood=True))
tube([(-7.2, -4.6 + 2.8 * i / 12, 1.86 - .14 * math.sin(i / 12 * 3.14)) for i in range(13)], .009, '#fff3dc')
with At(-7.2, -3.2, 0, 72):
    prism([(-.62, 1.72), (-.62, 1.5), (-.4, 1.5), (-.42, .78), (.42, .78), (.4, 1.5), (.62, 1.5), (.62, 1.72)], .02, mat('#cfe0f5', .9), bevel=.006)
    for i, x in enumerate((-1.1, -.88, .82, 1.02)):
        c = ['#ff8f7a', '#ff8f7a', '#ffd23e', '#ffd23e'][i]
        prism([(-.07, 0), (.07, 0), (.07, -.27), (.19, -.3), (.17, -.38), (-.05, -.38), (-.07, -.3)], .02, mat(c, .9), (x, 0, 1.74), bevel=.006)

# ---------- Sueden: Hecke mit offenem Tor, Schuppen, Schaukelbaum, Gemuese ----------
SY0 = -9.6
with At(0, SY0, 0, 180):
    GA.hecke(-9.2, -1.25, 0, 1.3, .48, 460); GA.hecke(1.25, 8.8, 0, 1.3, .48, 460)
nach_norden(bogen, 0, SY0, .95, 1.75, ('#ffd23e', '#fff0b0', '#ff9a3e'))
torfluegel(-.86, SY0 + .1, 100, .85); torfluegel(.86, SY0 + .1, 80, .85)
with At(-6.0, -7.6, 0, 158):                                                 # Schuppen, Front (-y) zeigt nach Nordosten in den Garten
    w, d, h, n = 2.3, 1.6, 1.95, 12
    for i in range(n):
        box(-w / 2 + (i + .5) * w / n, -d / 2, 0, w / n - .008, .06, h, mat(['#4f9aa0', '#478f96', '#58a4a8'][i % 3], .8, wood=True), .012)
    box(0, 0, 0, w - .02, d, h, mat('#3f858c', .9), .01)
    prism([(-w / 2, 0), (w / 2, 0), (0, w * .3)], d, mat('#4f9aa0', .8, wood=True), (0, 0, h))
    a = math.atan2(w * .3, w / 2)
    for s in (-1, 1):
        o = box(0, 0, 0, math.hypot(w / 2 + .22, w * .33) + .06, d + .5, .07, mat('#d0603e', .85, noise=.2, noise_scale=9), .02)
        o.location = (s * (w / 2 + .2) / 2, 0, h + w * .15 + .03); o.rotation_euler = (0, s * a, 0)
    f = -d / 2 - .04
    box(-.42, f, 0, .88, .05, 1.68, wz, .012); box(-.42, f - .02, .02, .76, .05, 1.6, mat('#ffb84a', .8, wood=True), .012)
    for z in (.22, 1.3):
        box(-.42, f - .05, z, .72, .03, .1, wz, .008)
    ball(-.1, f - .08, .82, .03, mat('#3a3d52', .4), sub=2)
    box(.6, f - .01, 1.0, .5, .04, .5, glut('#ffc761', 1.25), 0)
    for q in (.35, .85):
        box(q, f - .03, .97, .06, .06, .56, wz, .01)
    for z in (.95, 1.48):
        box(.6, f - .03, z, .58, .06, .06, wz, .01)
    box(.6, f - .03, 1.0, .035, .05, .5, wz, 0)
    cyl(1.45, -.45, 0, .24, .72, mat('#3f7fd1', .6), r2=.27, bevel=.02)
    GA.stab((-1.05, f - .28, .02), (-1.12, f - .02, 1.4), .018, mat('#d99a5c', .7, wood=True))
    box(-1.05, f - .3, .06, .3, .03, .03, '#f2473f', .006)
nach_norden(GA.baum, 6.4, -7.4, 4.9, 1.45, r=.24)                                         # Schaukelbaum
bx, by = 5.1, -7.0
GA.stab((6.2, -7.3, 2.65), (4.75, -6.95, 3.0), .075, mat('#8a5a36', .9, noise=.35, noise_scale=9), .05)
tube([(bx, by, 2.92), (bx, by, 1.02)], .015, '#e0c08a')
bpy.ops.mesh.primitive_torus_add(major_radius=.27, minor_radius=.095, major_segments=40, minor_segments=16, location=(bx, by, .76), rotation=(math.pi / 2, 0, -.35))
bpy.context.object.data.materials.append(mat('#3a3d52', .7)); bpy.ops.object.shade_smooth()
for i in range(3):                                                           # Beet mit Bohnenstangen im Osten
    x = 7.1 + i * .75
    box(x, -3.4, 0, .5, 2.6, .08, mat('#7a4a2c', .95, noise=.3, noise_scale=14), .03)
    for j in range(5):
        y = -4.4 + j * .5
        if i == 1:
            GA.stab((x, y, 0), (x + .05, y, 1.5), .014, '#d9a86a', .01, 8)
            for k in range(5):
                ball(x + random.uniform(-.08, .08), y + random.uniform(-.08, .08), .2 + k * .26, random.uniform(.08, .13), mat('#5fae42', .9, noise=.3, noise_scale=8), lumpy=.35, sub=2)
        else:
            ball(x, y, .16, .17, mat(['#8fcf52', '#7cc04a'][j % 2], .9, noise=.3, noise_scale=8), scale=(1, 1, .75), lumpy=.35, sub=3)
bench(3.4, -8.55, 180); nach_norden(GA.busch, 2.0, -8.95, .45, bl=('#ff7fab', '#ffd0df')); nach_norden(GA.busch, -2.3, -8.95, .5, bl=('#b98cf0', '#e0c8ff')); nach_norden(GA.busch, -8.0, -5.8, .6, bl=('#ff7fab', '#ffd0df'))
LICHT[0] = .5
hgrid(-20, 20, -14.5, -11.4, 1.0, mat('#cbb09a', 1, noise=.2, noise_scale=1.2), .012)
for x, y, q in ((-12.0, -19.5, dict(fl=1, wall='#fff0c9', roof=BRN, tm=T2, sh='#4f8f5a', gable=False, door='#c4503c')),
                (-4.4, -20.5, dict(fl=1, wall='#f7c6a2', roof=ORA, tm=T1, sh='#4a78b8', gable=True, door='#3f8f4a')),
                (3.2, -20.0, dict(fl=1, wall='#bfe0d8', roof=ROT, tm=T3, sh='#c4503c', gable=False, door='#8a5fd0')),
                (10.6, -19.5, dict(fl=1, wall='#ffdf9e', roof=BLU, tm=T1, sh='#3d8f86', gable=True, door='#e8553c'))):
    with At(x, y, 0, 180):
        haus(6.3, 6, cols=3, sides=2, **q)
laterne(-2.1, -11.2); laterne(6.8, -11.2)
for x, y, h, s in ((-8.6, -14.6, 4.6, 1.3), (7.2, -15.2, 4.4, 1.2), (-.7, -17.0, 4.2, 1.1)):
    nach_norden(GA.baum, x, y, h, s, zweige=False, blatt=350)

# ---------- Lichterkette ----------
BIRNE = [glut(c, 2.6) for c in ('#ffd98a', '#ffc45a', '#ffe6b0', '#ff9f6a')]
PF = mat('#8a5a36', .8, wood=True)


def lichterkette(a, b, sag=.45, step=.42):
    a, b = Vector(a), Vector(b)
    n = max(4, int((b - a).length / step))

    def P(k):
        q = a.lerp(b, k); q.z -= sag * 4 * k * (1 - k); return q
    tube([P(i / 28) for i in range(29)], .011, '#3f3a4e')
    for i in range(n):
        q = P((i + .5) / n)
        cyl(q.x, q.y, q.z - .06, .022, .06, '#3f3a4e', seg=10)
        ball(q.x, q.y, q.z - .11, .055, BIRNE[i % 4], scale=(1, 1, 1.25), sub=3)


MAST = {'nw': (-6.6, 3.8), 'n': (-2.7, 3.95), 'no': (1.34, 3.98), 'sw': (-5.0, -6.2), 's': (0, -8.7), 'so': (4.5, -6.6)}
for n_, (x, y) in MAST.items():
    if n_ == 's':
        continue
    cyl(x, y, 0, .045, 3.05, PF, r2=.035); ball(x, y, 3.07, .06, PF, sub=2)
M_ = {k: (x, y, 3.0) for k, (x, y) in MAST.items()}
lichterkette(M_['nw'], M_['n'], .38); lichterkette(M_['n'], M_['no'], .4); lichterkette(M_['no'], (3.0, 10.35, 3.5), .5)
lichterkette(M_['nw'], M_['sw'], .75); lichterkette(M_['sw'], (0, SY0 + .1, 2.75), .55); lichterkette((0, SY0 + .1, 2.75), M_['so'], .5)
lichterkette(M_['so'], (7.9, 5.2, 3.3), .9)

# ---------- Ferne ----------
for a, dist, r, h, c in ((80, 125, 48, 24, '#8fae62'), (112, 130, 45, 28, '#86a566'), (52, 135, 50, 26, '#98b566'), (140, 120, 45, 17, '#a4bd62'), (20, 120, 45, 20, '#a4bd62'), (180, 115, 45, 13, '#a9c062'), (-10, 110, 40, 18, '#a4bd62'), (215, 120, 42, 14, '#a4bd62'), (245, 130, 46, 22, '#93b062'), (275, 125, 44, 22, '#a4bd62'), (305, 128, 48, 24, '#8fae62'), (335, 118, 42, 20, '#a4bd62')):
    huegel(math.cos(math.radians(a)) * dist, math.sin(math.radians(a)) * dist, r, h, c)
wald = [proto(lambda c=c: (ball(0, 0, 2.6, 2.1, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), ball(1.0, .3, 1.7, 1.5, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), cyl(0, 0, -1, .35, 2.5, '#7a4f2e'))) for c in ('#6fae48', '#5f9f44', '#86bb50')]
for i in range(60):
    a = i / 60 * 6.283 + rs.uniform(-.04, .04)
    if abs(math.degrees(a) - 180) < 38:                                      # Westen frei: von dort kommt die Sonne
        continue
    d_ = rs.uniform(30, 40)
    put(wald[i % 3], math.cos(a) * d_, math.sin(a) * d_, 0, rs.uniform(0, 360), rs.uniform(1.2, 1.8))


def wolke(x, y, z, s=1.0, c='#ffc9b4'):
    m = mat(c, 1, emit=.42)
    for i, (dx, dz, r) in enumerate(((-1.7, 0, .5), (-.9, .2, .75), (.1, .36, .95), (1.0, .18, .75), (1.8, 0, .5), (.3, -.05, .7), (-.6, -.05, .6))):
        ball(x + dx * s * 1.3, y, z + dz * s, r * s, m, scale=(1.5, .8, .62), sub=4)


for x, y, z, s, c in ((-42, 120, 36, 6, '#ffc3b0'), (14, 130, 47, 7, '#ffd0b4'), (58, 110, 34, 5, '#ffb9a8'), (-12, 125, 60, 6, '#ffc9c4'), (-30, -120, 34, 6, '#ffc3b0'), (24, -130, 42, 7, '#ffd0b4'), (70, -90, 36, 5, '#ffb9a8'), (-75, -80, 36, 5, '#ffc9b4'), (110, 32, 36, 5, '#ffc3b0'), (-2, -120, 58, 6, '#ffc9c4')):
    wolke(x, y, z, s, c)

# ---------- Abendlicht ----------
light_day(sun=(70, 0, -62), power=3.6, sky='#c795cf', sky2='#ffd99c', ambient=.8, warm='#ffb878', soft=2.2)
SUN = bpy.data.objects['sun']
_r = [n for n in bpy.context.scene.world.node_tree.nodes if n.type == 'VALTORGB'][0].color_ramp       # Himmel: goldener Horizont, orange, rosa, flieder
for p_, c_ in ((.1, '#ffbd86'), (.24, '#fda694')):
    _r.elements.new(p_).color = rgb(c_)
[e for e in _r.elements][-1].position = .6
SONNE = {'a': (21, -60), 'b': (21, -121)}
sonne(*SONNE[BLICK], 5.6, '#ffb870')
for x, y, z, p_ in ((-2.7, 2.6, 2.7, 26), (2.2, 6.6, 2.6, 22), (5.2, 9.2, 1.9, 30)) if BLICK == 'a' else ((-3.4, -6.8, 2.6, 26), (2.4, -7.4, 2.6, 26), (-4.6, -5.9, 1.4, 8)):
    point(x, y, z, p_, '#ffb45e', .3)

ANK = {'mitte': (0, 0, 0), 'du': (-.55, .35, 0), 'lotte': (.4, .4, 0), 'filz': (-1.9, 4.62, 0), 'teich': (3.0, 1.6, .04), 'kroko': (3.75, .55, 0), 'schaufel': (SX_, SY_ - .45, 0), 'tor': (-4.6, 3.8, 0), 'tor2': (0, -9.2, 0),
       'terrasse': (4.6, 9.6, .03), 'glocke': (GLOCKE[0], GLOCKE[1], 13.95), 'mama': (-1.5, -1.7, 0), 'herbert': (.1, -2.0, 0),
       'leute1': (-3.6, -3.0, 0), 'leute2': (-2.2, -3.7, 0), 'leute3': (-.75, -4.1, 0), 'leute4': (.75, -4.1, 0), 'leute5': (2.2, -3.7, 0), 'leute6': (3.6, -3.0, 0)}
if BLICK == 'a':
    kam((-1.4, -6.6, 1.7), (1.6, 5, 2.9), 24)
else:
    kam((.6, 3.0, 1.7), (-.2, -6, 1.7), 25)
render('e3e_garten', BLICK, ANK)
