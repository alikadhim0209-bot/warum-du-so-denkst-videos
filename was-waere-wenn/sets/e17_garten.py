"""Folge 17 "Wetter": euer Haus von hinten, zwei Gaerten, Apfelbaum, Wiese, Festwiese mit Buehne und Stroh-100. Masse, Anker, Fahrten: sets/E17.md
Zustaende (--view):  g gruen, Sonne | t gelb trocken, Sonne | f nach dem Blitz: kalt grau, Brandfleck um die Hundert, nur noch eine Null | b Brand nah: dunkel, roter Schein von der Wiese
                     r Regen, alles nass, Tonnen voll | n Nacht vor Tag 0 (gruen, ohne Steine und Tonnen, Laterne unter dem Baum) | m trockene Nacht (05, 06: Steine, Tonnen, keine Laterne) | e Ende: Sonne, alles nass und wieder gruen
Meter: x rechts, y nach hinten (Hauswand y 0), z hoch. Rundum gebaut: Kamera darf in jede Richtung schauen."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
import bl
import e8_g2hilfe as g8
from e5_winter import quelle

VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'g'
TROCKEN, NACHT, NASS, BRAND = VIEW in 'tfbm', VIEW in 'nm', VIEW in 're', VIEW in 'fbr'
DUERR = TROCKEN or VIEW == 'r'
R = random.Random(17)

# ---------- Haus: Bauteile aus e14_haus (Front dort y 9.5, hier y 0) ----------
HG = {'__file__': __file__, '__name__': 'strasse'}
exec(compile(g8.quelle('strasse', bis='# ---------- Boden, Strasse'), 'strasse.py', 'exec'), HG)
_s = open(os.path.join(ROOT, 'sets', 'e14_haus.py')).read()
_t = lambda a, b: _s[_s.index(a):_s.index(b)]
HG.update(VIEW='s', WY=9.5, HL=-4.4, HR=4.8, HB=17.0, HH=4.05, FIRST=7.9, NACHT=NACHT, NASS=False, LAMPE=False, g8=g8, bl=bl, Matrix=Matrix, mn=mn, math=math, random=random, R1=random.Random(8))
exec(compile(_t('def gruppe(', '# ---------- Rasen'), 'e14', 'exec'), HG)
fein()
_haus = _t('# ---------- Haus ----------', '# Tuer: Umrandung mit Messlatte') + _t('# Fenster unten mit Laeden', '# ---------- Flur hinter der Tuer')
bau(lambda: exec(compile(_haus, 'e14_haus.py', 'exec'), HG), 0, -9.5, 0)
tint, geranien, mesh = HG['tint'], HG['geranien'], HG['mesh']
GH = {'__file__': __file__, '__name__': 'garten'}
exec(quelle('garten', '# ============ a: Geburtstagsfeier'), GH)
hecke, busch, laub, lattenzaun, wimpel, stab, bluetenmesh, blumenwiese = [GH[k] for k in ('hecke', 'busch', 'laub', 'lattenzaun', 'wimpel', 'stab', 'bluetenmesh', 'blumenwiese')]
for o in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN']:
    bpy.data.objects.remove(o)

HELL, HOLZ = mat('#fff2dc', .7, noise=.05), mat('#c98a4f', .75, wood=True)


def netz(V, F, m, glatt=False, name='n'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F)
    me.polygons.foreach_set('use_smooth', [glatt] * len(F))
    return lk(bpy.data.objects.new(name, me), m)


# Kuechentuer (Loch x -.5...5, Schwelle z .15): Rahmen, Stufe, Raum dahinter, Blatt zu / offen
for s in (-1, 1):
    box(s * .56, -.01, .15, .12, .07, 2.07, HELL, .012)
box(0, -.01, 2.2, 1.3, .08, .15, HELL, .015)
STUFE = mat('#cdb08c', .5 if NASS else .88, noise=.16, noise_scale=4, bump=.3)
box(0, -.42, -.06, 1.7, .84, .23, STUFE, .03); box(0, -.98, -.06, 2.1, .42, .12, STUFE, .03)
box(0, 1.35, .05, 2.4, 2.1, .1, mat('#d98f5a', .6, noise=.1), 0); box(0, 2.42, .15, 2.4, .1, 2.4, mat('#ffe3ae', .9), 0)
for s in (-1, 1):
    box(s * 1.2, 1.35, .15, .1, 2.1, 2.4, mat('#ffe3ae', .9), 0)
box(0, 1.35, 2.5, 2.4, 2.1, .08, '#fff6e8', 0)
box(-.75, 2.2, .15, .8, .4, .85, mat('#5fa79c', .6), .02); box(-.75, 2.18, 1.0, .86, .46, .05, HOLZ, .01); picture(.45, 2.37, 1.35, .5, .6, '#8ec0e0', '#fff3d6')
point(0, 1.4, 2.2, 26 if NACHT else 12, '#ffd9a4', .2)


def _blatt():
    m = mat('#4f9a8f', .55, noise=.06)
    box(.43, 0, 0, .86, .045, .95, m, .01); box(.43, 0, 1.86, .86, .045, .12, m, .01)
    for x in (.06, .8):
        box(x, 0, .95, .12, .045, .91, m, .01)
    box(.43, 0, 1.38, .66, .04, .05, m, .006); box(.43, .0, .95, .66, .012, .9, mat('#a8d4ea', .08, emit=.2), 0); box(.43, -.03, .2, .6, .02, .6, mat('#63ada2', .55), .012)
    tube([(.78, -.02, .92), (.78, -.07, .92), (.68, -.07, .92)], .012, mat('#e2ab3c', .3, .7))


T_ZU = neu(lambda: bau(_blatt, -.43, .02, .17)); T_AUF = neu(lambda: bau(_blatt, -.43, .06, .17, 82))


def tuer(auf=False):
    zeigen(T_ZU, not auf); zeigen(T_AUF, auf)


tuer(False)
# neben der Tuer: Giesskanne, Gummistiefel, Bank, Napf
def kanne():
    m = mat('#e2563c', .45)
    cyl(0, 0, 0, .11, .22, m, r2=.1, bevel=.012); tube([(.1, 0, .06), (.22, 0, .16), (.29, 0, .27)], .02, m); cyl(.3, 0, .26, .022, .05, m, r2=.045, rot=(0, 40, 0)); tube([(-.02, 0, .22), (-.12, 0, .33), (-.2, 0, .2), (-.1, 0, .06)], .013, m)
bau(kanne, 1.35, -.5, 0, 200)
for i, c in enumerate(('#3f7fd1', '#3f7fd1', '#ffbf3a', '#ffbf3a')):
    x = -1.35 - i * .2 - (i // 2) * .1; h = .3 if i < 2 else .22
    cyl(x, -.3, 0, .06, h, mat(c, .35), bevel=.01, seg=20); ball(x, -.39, .05, .065, mat(c, .35), (.9, 1.5, .85), sub=3)

# ---------- Boden ----------
def H(x, y):
    """Bodenhoehe: Garten fast eben, Wiese leicht wellig, ab 70 m Huegel"""
    r = math.hypot(x - 3, y + 28)
    h = .02 * mn.noise(Vector((x * 1.1, y * 1.1, 2)))
    if y < -10:
        h += min(1, (-10 - y) / 8) * .14 * mn.noise(Vector((x * .13, y * .13, 5)))
    if r > 62:
        k = min(1, (r - 62) / 40); h += k * k * (3.2 * mn.noise(Vector((x * .02, y * .02, 1.2))) + 2.2)
    return h


ZAUN2, WEIDE = -9.0, -22.0
HUNDERT = (4.0, -48.0)
BUEHNE = (-14.0, -36.0, 1.0)


def _r(x, y, s=0):
    return mn.noise(Vector((x * .35, y * .35, 3 + s))) + .5 * mn.noise(Vector((x * 1.3, y * 1.3, 8 + s)))


def verbrannt(x, y):
    """0..1: schon abgebrannte Wiese"""
    if not BRAND:
        return 0.
    if VIEW == 'f':
        d = math.hypot((x - HUNDERT[0]) / 1.35, y - HUNDERT[1] - 1.5) - 5.4 + _r(x, y) * 1.6
    else:                                               # Feuer lief nach +y, wird breiter
        front = (-13.6 if VIEW == 'b' else -9.35) + _r(x * .7, 0) * (1.1 if VIEW == 'b' else .25)
        breit = 7 + (y + 52) * .42; mitte = HUNDERT[0] + (y + 48) * .12
        d = max(y - front, -53 + _r(x, 5) * 2 - y, abs(x - mitte) - breit + _r(3, y) * 2.5)
    return max(0., min(1., .5 - d / 1.1))


GRUEN_, GELB_ = ('#6cb83c', '#93cc4e', '#4c9a33', '#b3c95c'), ('#dfb653', '#ecd07a', '#c79a40', '#b9a457')
MISCH = ('#8fb848', '#b4c95c', '#6fa03c', '#d0c060')
HALM = GELB_ if TROCKEN else MISCH if VIEW == 'r' else GRUEN_
B1 = ('#cfa450', '#b98a3c') if TROCKEN else ('#8d9a44', '#74803a') if VIEW == 'r' else ('#6cae42', '#569a36')
boden = zweierlei(B1, ('#3a302c', '#241d1c') if VIEW != 'e' else ('#5a6a36', '#46502c'), rauh=(.6 if NASS else .95, .55 if NASS else .95), sk=(.7, 2.2), stoss=.5)
X = stufen((-230, -70, 16), (-70, -20, 2.5), (-20, 24, .45), (24, 70, 2.5), (70, 230, 16)); Y = stufen((-250, -90, 16), (-90, -60, 2.5), (-60, -10, .5), (-10, 2, .3), (2, 40, 3), (40, 200, 16))
gitter(X, Y, H, boden, maske=verbrannt)
_vb = np.vectorize(verbrannt)
PFAD = [(0, -1.4), (.15, -2.4), (.55, -3.4), (1.1, -4.4), (1.6, -5.5), (1.9, -6.7), (2.0, -8.0), (2.0, -9.2)]
GRAB = (12.0, -2.75)


def _frei(x, y):
    m = (y > -1.25) & (np.abs(x) < 1.12) | (y > -.05)
    for a, b in PFAD:
        m |= (np.abs(x - a) < .3) & (np.abs(y - b) < .24)
    m |= (np.abs(x - GRAB[0]) < .62) & (np.abs(y - GRAB[1]) < .42) & (VIEW != 'n')
    m |= (np.abs(x - 12) < .34) & (np.abs(y + 5) < .34)
    m |= (np.abs(x - 16.75) < .5) & (y > -8.75) & (y < -3.3)
    m |= (x > 15.8) & (y > -3.1) & (y < 0)
    m |= (np.abs(x - BUEHNE[0]) < 4.6) & (np.abs(y - BUEHNE[1]) < 3.1)
    if BRAND:
        m |= _vb(x, y) > .42
    return m


rasen([(-6.2, -9, 18.2, 0, 85), (-9, -14, 22, -9, 42), (-14, -24, 24, -14, 22)], H, cols=HALM, h=.075 if not TROCKEN else .085, frei=_frei)
rasen([(-34, -66, 34, -24, 9), (-10, -58, 18, -40, 16), (-24, -14, -9, -6, 14), (22, -24, 36, -4, 10)], H, cols=HALM, h=.13, frei=_frei, seed=8)
rasen([(-9, -21.5, 21, -9.3, 9)], H, cols=HALM[:3], h=.42, frei=lambda x, y: _frei(x, y) | (np.abs(x - 2) < 1.1), seed=11)     # hohes Gras vor Zaun 2
if VIEW in 'gne':
    bluemchen(230, -5.8, -8.8, 17.6, -1, H, lambda x, y: bool(_frei(np.array([x]), np.array([y]))[0])); bluemchen(260, -14, -30, 22, -10, H, cols=('#ffffff', '#ffd23e', '#e8485f', '#7f8fe0'), h=.28)
if TROCKEN or VIEW == 'r':                                 # Risse in der Erde: dunkle Netze, dazu Steinchen
    N = g8.Netz(); m = mat('#8a6430' if VIEW != 'r' else '#4d4128', .95)
    for i in range(46):
        x, y = R.uniform(-5.6, 17), R.uniform(-8.6, -1.2)
        if _frei(np.array([x]), np.array([y]))[0]:
            continue
        for a in range(R.randint(3, 5)):
            w = R.uniform(0, 6.283); px, py = x, y
            for k in range(R.randint(3, 6)):
                w += R.uniform(-.7, .7); L = R.uniform(.07, .16); qx, qy = px + math.cos(w) * L, py + math.sin(w) * L; b = .011 * (1 - k / 7)
                nx, ny = -math.sin(w) * b, math.cos(w) * b; N.poly([(px + nx, py + ny, H(px, py) + .006), (px - nx, py - ny, H(px, py) + .006), (qx - nx, qy - ny, H(qx, qy) + .006), (qx + nx, qy + ny, H(qx, qy) + .006)], m); px, py = qx, qy
    N.fertig()
if BRAND:                                                  # verkohlte Halme, Asche, in b und r
    P_ = [(R.uniform(-26, 34), R.uniform(-56, -9.4)) for _ in range(9000)]; P_ = [p for p in P_ if verbrannt(*p) > .55]
    N = g8.Netz(); m1, m2 = mat('#191314', .9), mat('#8d8580', .95)
    for x, y in P_:
        a, q = R.uniform(0, 6.283), R.uniform(.03, .13); z = H(x, y); b = .012
        N.poly([(x - math.cos(a) * b, y - math.sin(a) * b, z), (x + math.cos(a) * b, y + math.sin(a) * b, z), (x + R.uniform(-.06, .06), y + R.uniform(-.06, .06), z + q)], m1)
        if R.random() < .3:
            N.quader(x + .1, y, z - .004, R.uniform(.05, .2), R.uniform(.04, .16), .008, m2, R.uniform(0, 90))
    N.fertig()
for i, (x, y) in enumerate(PFAD):                          # Trittsteine
    o = cyl(x, y, -.015, .26, .055, mat(('#dcc8a6', '#cfb894', '#e4d3b4')[i % 3], .45 if NASS else .9, noise=.12), seg=11, bevel=.015); o.scale = (1.12, .85, 1); o.rotation_euler.z = i * 1.3
if NASS:                                                   # Pfuetzen, spiegeln
    wm = mat('#8fa6b8' if VIEW == 'r' else '#a9cde8', .03, .82)
    for i, (x, y, a, b) in enumerate(((10.2, -3.0, .75, .4), (13.9, -4.0, .6, .42), (8.3, -6.4, .9, .5), (3.4, -3.2, .9, .4), (-2.6, -5.6, 1.1, .5), (1.0, -7.2, .7, .3), (14.6, -6.9, .7, .4), (5.0, -12, 1.4, .7), (12, -14, 1.7, .8), (-3, -15, 1.4, .6), (9, -20, 1.8, .9))[:99 if VIEW == 'r' else 6]):
        P_ = [(x + math.cos(w := k / 40 * 6.2832) * a * (q := 1 + .32 * mn.noise(Vector((math.cos(w) * 1.4, math.sin(w) * 1.4, i)))), y + math.sin(w) * b * q) for k in range(40)]
        netz([(px, py, H(x, y) + .028) for px, py in P_], [tuple(range(40))], wm)

# ---------- Beete, Leine, Komposter im eigenen Garten ----------
WELK = TROCKEN or VIEW == 'r'
erde = mat('#a8834e' if TROCKEN else '#6d4a30', .6 if NASS else .97, noise=.35, noise_scale=9, bump=.9)
for a, b, y in ((-4.3, -1.7, -.28), (1.8, 4.7, -.28)):
    box((a + b) / 2, y, -.05, b - a, .5, .1, erde, .04)
    for i in range(int((b - a) / .2)):
        ball(a + .1 + i * .2, y - .28, .03, .085, mat(tint('#c9bfb4', R.uniform(.82, 1.05)), .9, noise=.15), lumpy=.35, sub=3)
    n = 34 if not WELK else 12
    blumenwiese(a + .1, y - .15, b - .1, y + .18, n, ('#ff5f7f', '#ffd23e', '#ffffff', '#b98cf0', '#ff9a3e') if not WELK else ('#b98a4a', '#c9a05a', '#a87a48'), .36 if not WELK else .24)
LEINE = (-4.0, 1.0, -4.0, 1.95)                            # x von, x bis, y, z
for x in (LEINE[0] - .12, LEINE[1] + .12):
    cyl(x, LEINE[2], 0, .045, 2.1, mat('#e9e2d4', .6, noise=.1), bevel=.01); cyl(x, LEINE[2], 0, .13, .06, mat('#8a8f9e', .9), r2=.08); tube([(x, LEINE[2] - .28, 2.05), (x, LEINE[2] + .28, 2.05)], .022, mat('#e9e2d4', .6))
for dy in (-.25, .25):
    tube([(LEINE[0] - .12 + 5.24 * i / 24, LEINE[2] + dy, 2.05 - .1 * math.sin(i / 24 * math.pi)) for i in range(25)], .007, '#fbf6ea')
bau(lambda: ([box(0, s * .42, .12 + i * .17, .9, .05, .12, HOLZ, .01) for i in range(5) for s in (-1, 1)], [box(s * .42, 0, .12 + i * .17, .05, .8, .12, HOLZ, .01) for i in range(5) for s in (-1, 1)], ball(0, 0, .7, .4, mat('#7a5c36', .95, noise=.4, bump=.8), (1, 1, .5), lumpy=.35)), -5.2, -8.1, 0, 4)
for x, y, r in ((-5.6, -1.4, .55), (-5.5, -6.2, .5), (5.2, -.9, .45)):
    if VIEW in 'gne':
        busch(x, y, r, bl=('#ff7fab', '#ffd0df') if x > 0 else ('#ffffff', '#ffd0df'))
    else:
        busch(x, y, r * .9, c='#a89a4a' if TROCKEN else '#7f8a3e', n=4)
hecke(0, .1, 0, .1, .1, 0) if False else bau(lambda: hecke(-9, 0, 0, 1.45, .46, 3200, c='#4a9a3a' if not TROCKEN else '#8f9a42'), -6.6, 0, 0, 90)

# ---------- Zaeune ----------
ZF, ZF2 = '#e8c79a', '#fbf3e2'


def latte(x, y, z, b, h, c, rot=0, kipp=0, spitz=True):
    s = b / 2
    return prism([(-s, 0), (s, 0), (s, h - .06), (0, h) if spitz else (s * .9, h - .02), (-s, h - .06)], .028, mat(tint(c, R.choice([.88, .95, 1, 1.04])), .5 if NASS else .8, noise=.18, noise_scale=6, bump=.2), (x, y, z), (0, R.uniform(-.9, .9) + kipp, rot), bevel=.006)


LOCH = -4.55                                               # Zaun 1: hier fehlt ein Brett
n1 = 26
for i in range(n1):
    y = -8.85 + (i + .5) * 8.8 / n1
    if abs(y - LOCH) < .18:
        continue
    latte(6.0, y, .05, .3, 1.05, ZF, 90)
for a, b in ((-8.9, LOCH - .17), (LOCH + .17, -.05)):
    for z in (.2, .82):
        box(6.045, (a + b) / 2, z, .045, b - a, .09, mat(tint(ZF, .85), .8, noise=.15), .01)
for y in (-8.9, -6.7, LOCH - .24, LOCH + .24, -2.3, -.1):
    box(6.08, y, -.05, .09, .09, 1.12, mat(tint(ZF, .8), .8, noise=.15), .012)
o = latte(6.42, LOCH - .35, .03, .3, 1.0, tint(ZF, .9), 64); o.rotation_euler = (math.radians(-86), 0, .5)      # das Brett liegt daneben
TORX = 2.0


def zaun2(x0, x1, y, h=1.05, c=ZF2, kohle=lambda x: 0):
    n = int((x1 - x0) / .175)
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        if abs(x - TORX) < .52:
            continue
        k = kohle(x)
        latte(x, y, .05, .115, h * (1 - .28 * k * R.random()), c if k < .3 else g8.misch(c, '#2a2020', min(1, k * R.uniform(.8, 1.1))), kipp=R.uniform(-4, 4) * k)
    for a, b in ((x0, TORX - .55), (TORX + .55, x1)):
        for z in (.24, .74):
            q = max(1, round((b - a) / 2))
            for i in range(q):
                u = a + (b - a) * (i + .5) / q; k = kohle(u); box(u, y + .035, z, (b - a) / q, .035, .08, mat(g8.misch(tint(c, .88), '#2a2020', min(1, k)), .8, noise=.12), .008)
        q = max(1, round((b - a) / 1.9))
        for i in range(q + 1):
            u = a + (b - a) * i / q; box(u, y + .07, -.05, .09, .09, 1.1, mat(g8.misch(tint(c, .84), '#2a2020', min(1, kohle(u))), .8, noise=.15), .015)


zaun2(-6.5, 18.2, ZAUN2, kohle=(lambda x: max(0, min(1, (x - 5.5) / 2)) * max(0, min(1, (17.6 - x) / 2)) * .85) if VIEW == 'r' else (lambda x: 0))
if VIEW == 'e':                                            # neue, noch ungestrichene Latten
    for i in range(24):
        latte(7.2 + i * .35, ZAUN2 - .03, .05, .12, 1.06, '#d9a566')
for s in (-1, 1):                                          # Gartentor nach innen offen
    box(TORX + s * .56, ZAUN2, -.05, .12, .12, 1.25, mat('#efe2c8', .8, noise=.12), .02); ball(TORX + s * .56, ZAUN2, 1.24, .07, '#fff6e4', sub=3)
bau(lambda: ([latte(.1 + i * .165, 0, .1, .115, .92, '#6fb0a6') for i in range(6)], [box(.5, .03, z, .95, .03, .07, mat('#5f9f96', .8), .008) for z in (.25, .7)]), TORX - .5, ZAUN2 + .04, 0, 78)


def weidezaun():
    n = 22
    for i in range(n + 1):
        x = -20 + i * 2.1; weg = VIEW in 'br' and verbrannt(x, WEIDE) > .4; kh = mat('#241c1c', .95) if weg else mat('#9a6f42', .9, noise=.25, noise_scale=8, bump=.3)
        if weg and i % 3 == 1:
            o = cyl(x, WEIDE, .0, .055, 1.1, kh, seg=12); o.rotation_euler = (math.radians(82), 0, R.uniform(-.6, .6)); o.location.z = .1; continue
        o = cyl(x, WEIDE, H(x, WEIDE) - .08, .06, 1.2 if not weg else R.uniform(.35, .8), kh, r2=.05, seg=12); o.rotation_euler = (R.uniform(-.05, .05), R.uniform(-.05, .05), 0)
        if i < n and not weg and not (VIEW in 'br' and verbrannt(x + 2.1, WEIDE) > .4) and i not in (10,):
            for z in (.5, .95):
                box(x + 1.05, WEIDE - .06, H(x, WEIDE) + z, 2.16, .035, .1, mat(tint('#b58450', R.uniform(.88, 1.05)), .85, wood=True), .012).rotation_euler.y = R.uniform(-.018, .018)


weidezaun()

# ---------- Herrn Wielands Garten ----------
def apfelbaum(x, y):
    """Krone bis 4,5 m; Zustand aus VIEW: g kleine gruene Aepfel, t/f/b fast kahl, e gruen mit roten Aepfeln"""
    st = mat('#6f5a48' if not NASS else '#4a3a30', .5 if NASS else .95, noise=.4, noise_scale=12, bump=.9)
    N0 = [(x, y, -.05), (x + .03, y, .7), (x - .06, y + .03, 1.35), (x + .02, y, 1.75)]
    cu = [(N0[i], N0[i + 1], r1, r2) for i, (r1, r2) in enumerate(((.24, .17), (.17, .15), (.15, .13)))]
    for a, b, r1, r2 in cu:
        stab(a, b, r1, st, r2)
    for q, r_ in ((N0[1], .172), (N0[2], .152), (N0[3], .16)):
        ball(*q, r_, st, sub=4)
    for i in range(6):
        a = i * 1.047 + .3; stab((x + math.cos(a) * .1, y + math.sin(a) * .1, .22), (x + math.cos(a) * .5, y + math.sin(a) * .5, -.04), .09, st, .03)
    ENDE, rr = [], random.Random(4)

    def ast(p, d, L, r, t):
        q = Vector(p); d = Vector(d).normalized()
        for s in range(3):
            d = (d + Vector((rr.uniform(-.28, .28), rr.uniform(-.28, .28), rr.uniform(-.1, .2)))).normalized(); n_ = q + d * L / 3
            stab(q, n_, r * (1 - s * .18), st, r * (1 - (s + 1) * .18), seg=9 if t else 12); q = n_
            if t < 2 and s:
                for w in (-1, 1):
                    ast(q, d + Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(0, .5))) * 1.1, L * .55, r * .5, t + 1)
        ENDE.append(tuple(q))
    ball(x + .02, y, 1.74, .15, st, (1, 1, 1.1), sub=3)
    for i in range(6):
        a = i * 1.047 + rr.uniform(-.2, .2); ast((x + .02, y, 1.68 + i % 2 * .1), (math.cos(a), math.sin(a), .62 + i % 2 * .5), 1.75, .085, 0)
    kahl = TROCKEN; cols = ('#c9a64a', '#a8893c', '#8f9a42') if kahl else ('#8fa04a', '#6f8a3c', '#a8a050') if VIEW == 'r' else ('#5fae3d', '#7fcb4e', '#458f33')
    ms = [mat(c, .45 if NASS else .75) for c in cols]; V = [[], [], []]; F = [[], [], []]
    n = 5200 if not kahl and VIEW != 'r' else 420 if kahl else 700
    for _ in range(n):
        e = rr.choice(ENDE); s = .25 if n > 1000 else .16
        p = Vector(e) + Vector((rr.gauss(0, s), rr.gauss(0, s), rr.gauss(0, s * .8))); k = rr.randrange(3); a = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-.5, .5))).normalized(); b = a.cross(Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), 1))).normalized(); l = rr.uniform(.05, .085)
        i = len(V[k]); V[k] += [p - a * l, p + b * l * .55, p + a * l, p - b * l * .55]; F[k].append((i, i + 1, i + 2, i + 3))
    for k in range(3):
        netz(V[k], F[k], ms[k], name='laub')
    if not kahl and VIEW != 'r':                           # Laubballen als Kern, damit die Krone dicht ist
        for e in ENDE[::3]:
            ball(*e, rr.uniform(.26, .4), mat('#4f9a36', .9, noise=.35, noise_scale=4, bump=.7), lumpy=.35, sub=3)
    if VIEW in 'gne':
        for i in range(34 if VIEW == 'e' else 26):
            e = rr.choice(ENDE); ball(e[0] + rr.gauss(0, .2), e[1] + rr.gauss(0, .2), e[2] - rr.uniform(.1, .3), .05 if VIEW != 'e' else .062, mat('#a9d24a' if VIEW != 'e' else rr.choice(['#e0503a', '#d9a03a', '#c8d04a']), .35), sub=3)
    return ENDE


BAUM = (12.0, -5.0); apfelbaum(*BAUM)
if TROCKEN:                                                # trockenes Laub unter dem Baum
    N = g8.Netz()
    for _ in range(420):
        a, q = R.uniform(0, 6.283), abs(R.gauss(0, 1.5)); x, y = 12 + math.cos(a) * q, -5 + math.sin(a) * q; g8._blatt(N, x, y, H(x, y) + .03, R.uniform(.035, .06), mat(R.choice(['#b9853a', '#a06c30', '#cfa352']), .9), R)
    N.fertig()
# Weisse Steine auf der Hausseite des Baums: ruhig, ohne Schrift
if VIEW != 'n':
    # flacher, bewachsener Huegel: nie dunkle Erde, sonst sieht es wie ein Loch aus
    ball(GRAB[0], GRAB[1], -.02, .5, mat({'t': '#cfa85a', 'f': '#b99a58', 'b': '#c49a52', 'm': '#cfa85a', 'r': '#8fa050'}.get(VIEW, '#79b84a'), .95, noise=.25, noise_scale=5, bump=.6), (1.02, .64, .2), sub=4)
    _hg = lambda x, y: -.02 + .1 * math.sqrt(max(0, 1 - ((x - GRAB[0]) / .51) ** 2 - ((y - GRAB[1]) / .32) ** 2))
    rasen([(GRAB[0] - .46, GRAB[1] - .28, GRAB[0] + .46, GRAB[1] + .28, 190)], _hg, cols=HALM, h=.06, frei=lambda x, y: ((x - GRAB[0]) / .47) ** 2 + ((y - GRAB[1]) / .29) ** 2 > 1, seed=21)
    for i in range(15):
        a = i / 15 * 6.2832; ball(GRAB[0] + math.cos(a) * .55, GRAB[1] + math.sin(a) * .36, .035, R.uniform(.062, .085), mat(tint('#f6f2ea', R.uniform(.94, 1.03)), .35 if NASS else .75, noise=.06), (1.1, 1, .78), lumpy=.2, sub=3)
if VIEW == 'e':                                            # Gaensebluemchen und ein Napf mit Wasser
    blumenwiese(GRAB[0] - .4, GRAB[1] - .22, GRAB[0] + .4, GRAB[1] + .22, 22, ('#ffffff', '#ffd23e'), .15)
    cyl(GRAB[0] + .85, GRAB[1] + .1, 0, .13, .075, mat('#e2563c', .4), r2=.11, bevel=.012); cyl(GRAB[0] + .85, GRAB[1] + .1, .062, .092, .008, mat('#8fc4e8', .05, .5))
# Bank vor dem Baum, schaut zum Haus (+y). Sitz z .45, Vorderkante y -3.82
BANK = (12.0, -4.12)
def bank():
    h = mat('#a9743f', .4 if NASS else .75, wood=True, noise=.2); g = mat('#3b4a44', .5, .3)
    for i in range(4):
        box(0, -.17 + i * .115, .42, 1.75, .1, .035, h, .01)
    for i in range(3):
        o = box(0, .27, .56 + i * .13, 1.75, .03, .1, h, .01); o.rotation_euler.x = -.12
    for d in (-.72, .72):
        box(d, .2, 0, .05, .06, .9, g, .01); box(d, -.17, 0, .05, .05, .42, g, .01); box(d, .02, .385, .05, .42, .04, g, .008)
bau(bank, *BANK, 0, 180)
# Schuppen und sieben Regentonnen an der rechten Hecke
def schuppen():
    m = [mat(tint('#a8694a', k), .5 if NASS else .85, wood=True, noise=.2) for k in (.88, .96, 1.04)]
    for i in range(13):
        box(-1.0 + i * .1667, -1.35, 0, .16, .04, 2.0, m[i % 3], .006)
    for i in range(17):
        for s in (-1, 1):
            box(s * 1.08, -1.28 + i * .165, 0, .04, .158, 2.0 + .0, m[(i + 1) % 3], .006)
    for s in (-1, 1):
        prism([(-1.08, 0), (1.08, 0), (0, .62)], .04, m[1], (0, s * 1.35 + (.0 if s < 0 else .1), 2.0))
        o = box(0, 0, 0, 1.42, 3.0, .05, mat('#6d7a80', .4 if NASS else .7, noise=.15), .01); o.location = (s * .6, 0, 2.36); o.rotation_euler.y = s * math.atan2(.62, 1.08)
    box(.25, -1.385, .05, .8, .035, 1.8, mat('#5f9f8a', .7, noise=.12), .01); box(-.62, -1.38, 1.1, .5, .04, .5, HELL, .01); box(-.62, -1.4, 1.14, .42, .03, .42, mat('#7fa6bf', .1, emit=.12), 0)
    for i, (x, h) in enumerate(((-.95, 1.3), (-.82, 1.5))):
        stab((x, -1.46, 0), (x, -1.4, h), .016, HOLZ); box(x, -1.45, .0, .22 if i else .05, .03, .1, mat('#8a8f98', .4, .6), .006)
bau(schuppen, 17.0, -1.55, 0, 0)
TONNEN = [(16.75, -8.35 + i * .72) for i in range(7)]


def regentonne(i, x, y):
    c = ('#3f7fa0', '#4f8f5a', '#b5653a', '#3f7fa0', '#5f7f8a', '#4f8f5a', '#3f6f9f')[i]; m = mat(c, .3 if NASS else .55, noise=.1)
    voll = VIEW in 're'
    V, F, n = [], [], 40; prof = [(.255, 0), (.285, .22), (.3, .47), (.285, .74), (.262, .95), (.235, .95), (.25, .7), (.262, .47), (.24, .06)]
    for r, z in prof:
        V += [(x + math.cos(k / n * 6.2832) * r, y + math.sin(k / n * 6.2832) * r, z) for k in range(n)]
    for j in range(len(prof) - 1):
        F += [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for k in range(n)]
    netz(V, F, m, True, 'tonne'); cyl(x, y, .03, .25, .03, mat(tint(c, .5), .9))
    for z in (.2, .72):
        cyl(x, y, z, .292, .035, mat('#8a8f98', .35, .6), seg=40)
    if voll:
        cyl(x, y, .925, .238, .008, mat('#9fc0d0', .04, .6), seg=40)
    else:
        cyl(x, y, .06, .235, .012, mat('#6a5a40', .95, noise=.4, bump=.5), seg=30)
    if i == 6:
        bau(lambda: (box(0, 0, 0, .2, .006, .2, mat('#fffaf0', .7), 0), text('22', 0, -.008, .1, .17, '#2a2f4a', extrude=.001)), x - .297, y, .39, -90)


if VIEW != 'n':
    for i, (x, y) in enumerate(TONNEN):
        regentonne(i, x, y)
bau(lambda: hecke(-9, 0, 0, 1.6, .5, 3400, c='#4a9a3a' if not TROCKEN else '#9a9a46'), 18.35, 0, 0, 90)
# Wielands Beet und Terrasse
box(8.6, -1.0, -.05, 2.4, .9, .1, erde, .04)
if VIEW in 'gne':
    blumenwiese(7.5, -1.35, 9.7, -.65, 44, ('#ffd23e', '#ffffff', '#ff9a3e', '#b98cf0'), .4)
else:
    blumenwiese(7.5, -1.35, 9.7, -.65, 16, ('#b98a4a', '#a87a48'), .22)
for i in range(6):
    for j in range(2):
        box(10.4 + i * .62, .3 + j * .62, -.04, .6, .6, .07, mat(tint('#cdb597', R.uniform(.9, 1.04)), .4 if NASS else .9, noise=.1), .015)
haus(12.2, 4.6, 0, 7.2, 5.6, 4.4, '#cfe0d0', '#8f4a44', 0, cols=3, shutters='#c4503c')
# Nachbarn links, dahinter Dorf
haus(-11.5, 4.4, 0, 6.6, 5.6, 4.8, '#f7b8a0', '#a8482f', 0, cols=3, shutters='#fff3dc')
haus(23.5, 4.8, 0, 6.8, 5.6, 4.6, '#ffe09a', '#a8482f', 0, cols=3, shutters='#3f8f88')

# ---------- Festwiese ----------
FEST = VIEW in 'tf'
BX, BY, BZ = BUEHNE


def buehne():
    """Podest 8 x 5, z 1, vorn = -y; Dach auf Traversen, Banner ueber der Vorderkante"""
    for i in range(27):
        box(-4.0 + (i + .5) * 8 / 27, 0, .93, 8 / 27 - .008, 5, .07, mat(tint('#b98450', R.uniform(.88, 1.06)), .75, wood=True), .004)
    box(0, 0, 0, 7.9, 4.9, .9, mat('#5a4632', .9), .01)
    tuch(lambda u, v: (-4.0 + u * 8, -2.52 - .035 * math.sin(u * 70), .02 + v * .92), 150, 3, mat('#d8463a', .9))
    for i in range(3):
        box(4.45 + i * .3, -.6, 0, .3, 1.3, .84 - i * .26, mat('#b98450', .8, wood=True), .01)
    al = mat('#c9ced8', .35, .7)
    for x in (-3.85, 3.85):
        for y in (-2.3, 2.3):
            for a in (-.12, .12):
                for b in (-.12, .12):
                    cyl(x + a, y + b, 1.0, .02, 4.1, al, seg=10)
            for k in range(9):
                z = 1.1 + k * .45; stab((x - .12, y - .12, z), (x + .12, y - .12, z + .42), .011, al, seg=6); stab((x - .12, y + .12, z + .42), (x - .12, y - .12, z), .011, al, seg=6)
    for y in (-2.3, 2.3):
        for a in (-.12, .12):
            stab((-3.95, y, 5.0 + a), (3.95, y, 5.0 + a), .022, al, seg=8)
        for k in range(20):
            stab((-3.9 + k * .39, y, 4.88), (-3.7 + k * .39, y, 5.12), .01, al, seg=6)
    tuch(lambda u, v: (-4.3 + u * 8.6, -2.7 + v * 5.4, 5.18 + .5 * math.sin(v * math.pi) + .02 * math.sin(u * 20)), 40, 16, mat('#fff3dc', .9))
    tuch(lambda u, v: (-4.05 + u * 8.1, 2.4 + .05 * math.sin(u * 34), 1.0 + v * 4.0), 130, 3, mat('#3f7f9a', .95))
    for i in range(9):                                     # Sonnen aus Pappe am Vorhang
        a = i * 40; q = 1.05; box(0, 2.28, 0, .12, .03, .5, mat('#ffc93a', .7), .01).matrix_basis = Matrix.Translation((math.sin(math.radians(a)) * q, 2.28, 3.1 + math.cos(math.radians(a)) * q)) @ Matrix.Rotation(math.radians(a), 4, 'Y')
    cyl(0, 2.3, 2.4, .72, .04, mat('#ffd23e', .7), rot=(90, 0, 0), seg=48).location.z = 3.1
    # Banner
    box(0, -2.78, 4.35, 7.0, .03, .98, mat('#fffaf0', .85), .006); box(0, -2.765, 4.31, 7.1, .02, 1.06, mat('#d8463a', .8), .006)
    text('@alis.clips_22', .0, -2.81, 4.94, .62, '#2a2f6a', extrude=.004); text('22', 0, -2.81, 4.54, .3, '#d8463a', extrude=.004)
    for s in (-1, 1):                                      # Boxen
        for z in (1.0, 1.75):
            box(s * 3.4, -2.0, z, .7, .55, .72, mat('#2b2d38', .6, noise=.1), .03); cyl(s * 3.4, -2.29, z + .1, .26, .03, mat('#15161e', .8), rot=(90, 0, 0)).location.z = z + .36
    for i in range(5):
        cyl(-2.8 + i * 1.4, -2.25, 4.6, .1, .24, mat('#2b2d38', .5), r2=.14, rot=(-35, 0, 0))


bau(buehne, BX, BY, 0)
STROH = [mat(c, .92, noise=.3, noise_scale=16, bump=.9) for c in ('#e0b04a', '#cf9a3a')]


def strohfell(teile, m, n):
    """Halme auf den Flaechen von Quadern (x, z, b, h, t) um y 0"""
    V, F = [], []
    ges = sum(b * h for _, _, b, h, _ in teile)
    for x, z, b, h, t in teile:
        for _ in range(int(n * b * h / ges)):
            s = R.choice((-1, 1)); px, pz = x + R.uniform(-b, b) / 2, z + R.uniform(-h, h) / 2; py = s * t / 2; a = R.gauss(0, .9); L = R.uniform(.08, .26); i = len(V); w = .008
            V += [(px - w, py, pz), (px + w, py, pz), (px + math.sin(a) * L, py + s * R.uniform(.02, .13), pz + math.cos(a) * L * R.choice((-1, 1)))]; F.append((i, i + 1, i + 2))
    return netz(V, F, m, name='stroh')


def ziffer(null, x0, kohle=False):
    """5 m hoch, aus Strohballen, mit Seilen und Pfosten"""
    ms = STROH if not kohle else [mat('#2a2020', .95, noise=.4, noise_scale=12, bump=.9), mat('#3a2a22', .95, noise=.4, noise_scale=12, bump=.9)]
    T_ = []
    if null:
        for i in range(26):
            a = i / 26 * 6.2832; T_.append((math.cos(a) * 1.02, 2.5 + math.sin(a) * 2.02, .66, .62, math.degrees(a)))
    else:
        T_ = [(0, .31 + i * .62, .82, .62, 90) for i in range(8)] + [(-.62, 4.05, .7, .5, 40), (-.0, .28, 1.9, .52, 90)]
    fl = []
    for i, (x, z, b, h, a) in enumerate(T_):
        w = math.radians(a - 90) if null else 0; o = box(0, 0, 0, b, .85, h, ms[i % 2], .07); o.location = (x0 + x, 0, z); o.rotation_euler.y = -w if null else math.radians(-35) if i == 8 else 0
        fl.append((x0 + x, z, b * 1.02, h * 1.02, .87))
    strohfell(fl, mat('#efc866' if not kohle else '#191314', .9), 5200 if not kohle else 1200)
    for z in (1.2, 2.6, 3.9):
        for s in ((-1, 1) if null else (0,)):
            q = x0 + s * 1.02 * math.sqrt(max(0, 1 - ((z - 2.5) / 2.02) ** 2)); box(q, 0, z, .8 if null else .9, .93, .035, mat('#8a5a33' if not kohle else '#1c1616', .9), .01)
    for s in (-1, 1):
        stab((x0 + s * .5, .5, 0), (x0 + s * .5, .5, 4.2), .05, mat('#8a5a33' if not kohle else '#1c1616', .9)); stab((x0 + s * .5, 2.0, 0), (x0 + s * .5, .5, 2.6), .045, mat('#8a5a33' if not kohle else '#1c1616', .9))


HX, HY = HUNDERT
H_GANZ = neu(lambda: bau(lambda: (ziffer(False, -3.35), ziffer(True, -.55), ziffer(True, 2.75)), HX, HY, H(HX, HY) - .05))
H_NULL = neu(lambda: (bau(lambda: ziffer(True, -.55, True), HX, HY, H(HX, HY) - .05), [ball(HX + R.uniform(-4.6, 4.6), HY + R.uniform(-1.4, 1.4), .1, R.uniform(.12, .4), mat(R.choice(['#241b1a', '#3a2c26', '#5a4a40']), .95, noise=.4, bump=.8), (1.3, 1, .45), lumpy=.4, sub=3) for _ in range(46)]))
H_REST = neu(lambda: [ball(HX + R.uniform(-4.6, 4.6), HY + R.uniform(-1.4, 1.4), .08, R.uniform(.15, .45), mat(R.choice(['#241b1a', '#3a2c26', '#6a5a50']), .95, noise=.4, bump=.8), (1.3, 1, .4), lumpy=.4, sub=3) for _ in range(40)])


def hundert(art):
    """'ganz' | 'null' (verkohlte Null steht noch) | 'rest' (nur Asche) | 'weg'"""
    zeigen(H_GANZ, art == 'ganz'); zeigen(H_NULL, art == 'null'); zeigen(H_REST, art == 'rest')


hundert({'t': 'ganz', 'f': 'null', 'b': 'rest', 'r': 'rest'}.get(VIEW, 'weg'))
# Seil rund um die Hundert: niemand steht naeher als 7 m
SEIL = [(HX + math.cos(a := i / 20 * 6.2832) * 9.2, HY + math.sin(a) * 6.6) for i in range(20)]
if VIEW == 't' or VIEW == 'f':
    for i, (x, y) in enumerate(SEIL):
        z = H(x, y); cyl(x, y, z - .05, .03, 1.0, mat('#fffaf0', .6), seg=12); cyl(x, y, z + .55, .032, .16, mat('#d8322a', .6), seg=12)
        x2, y2 = SEIL[(i + 1) % 20]; tube([(x + (x2 - x) * k / 8, y + (y2 - y) * k / 8, z + .9 - .4 * (k / 8) * (1 - k / 8)) for k in range(9)], .011, mat('#f2e2bd', .9))


def bude(c, c2, waren):
    for x in (-1.35, 1.35):
        for y in (-.9, .9):
            cyl(x, y, 0, .035, 2.3 if y < 0 else 2.5, HELL, seg=12)
    for i in range(9):
        a = -1.5 + i / 9 * 3.0; tuch(lambda u, v: (a + u * 3.0 / 9, -1.15 + v * 2.2, 2.28 + v * .3 + .04 * math.sin(u * 3.14)), 4, 6, mat(c if i % 2 else c2, .9)); prism([(0, 0), (3.0 / 9, 0), (3.0 / 9, -.2), (1.5 / 9, -.3), (0, -.2)], .012, mat(c if i % 2 else c2, .9), (a, -1.16, 2.3))
    box(0, -.75, 0, 2.7, .06, .9, mat(c2, .85), .01); box(0, -.6, .9, 2.9, .55, .06, HOLZ, .01)
    for i in range(waren):
        ball(-1.1 + i * 2.2 / max(1, waren - 1), -.6 + R.uniform(-.1, .1), 1.02, .09, mat(R.choice(['#e2453a', '#ffc93a', '#6fbf45', '#ff9a4a']), .5), sub=3)


if FEST:
    for x, y, r, c, w in ((-26, -40, 35, '#e2563c', 9), (-29, -47, 70, '#3f8fc0', 7), (-28.5, -54, 95, '#ffbf3a', 10), (17, -37, -30, '#5aa86a', 8), (21, -43, -60, '#e2563c', 9)):
        bau(lambda: bude(c, '#fff6e4', w), x, y, H(x, y), r)
    MASTEN = [(-22, -38), (-6, -38), (-24, -56), (-8, -60), (-1.5, -39)]
    for x, y in MASTEN:
        cyl(x, y, 0, .05, 4.6, mat('#fffaf0', .6), seg=14); ball(x, y, 4.65, .1, mat('#ffd23e', .4), sub=3)
    for a, b in ((0, 1), (0, 2), (2, 3), (3, 1), (1, 4)):
        wimpel((*MASTEN[a], 4.5), (*MASTEN[b], 4.5), .8, 26, .34)

# ---------- Rundum: Dorf, Baeume, Huegel ----------
HF = ('#8cc95c', '#7dbd66', '#9ccf66') if not DUERR else ('#d9bd62', '#c4b25e', '#e0c878') if VIEW != 'r' else ('#a9ab5c', '#969c5e', '#b5b068')
MITTE = (3, -28)
bau(lambda: (huegelring(92, 135, 12, HF[0], 1, 1.0), huegelring(125, 185, 26, HF[1], 4, 1.0, wellen=2.0, base=.45), [huegelring(108, 128, 11, c, 1, 1.8, a - 9, a + 9, n=30) for a, c in ((58, '#e8cf6a'), (100, '#c9dc6a'), (212, '#e3c75f'), (262, '#d9c45a'), (318, '#c9dc6a'))]), *MITTE, 0)
WD = [('#f6dfb2', '#c65a3a'), ('#f7b8a0', '#a8482f'), ('#a9d8d0', '#b3533a'), ('#ffe09a', '#c65a3a'), ('#c9cdf0', '#8f4a5a'), ('#fbe3b8', '#b9503a'), ('#f2b98a', '#a8482f')]
ORTE = [(-22, 7), (-34, 3), (-40, -9), (-44, -22), (-45, -36), (-42, -50), (-35, -64), (36, 6), (42, -6), (45, -20), (44, -35), (40, -52), (30, -68), (14, -78), (-3, -82), (-20, -76), (-27, 22), (-14, 21), (-2, 22), (10, 22), (22, 21), (34, 20)]
for i, (x, y) in enumerate(ORTE):
    w, r_ = WD[i % 7]; dx, dy = MITTE[0] - x, MITTE[1] - y
    haus(x, y, math.degrees(math.atan2(dx, -dy)) + (13 if i % 2 else -11), 6 + i % 3 * .5, 5.4, 4.4 + i % 2 * .5, w, r_, H(x, y) - .2, cols=3, shutters=('#3f8f88', '#e8705a', '#fff3dc')[i % 3], timber=i % 4 == 1)
def kirche():
    st = mat('#f3dcb0', .85, noise=.08); box(0, 0, 0, 3.4, 3.4, 13, st, .04)
    for z in (4.6, 9, 12.8):
        box(0, 0, z, 3.62, 3.62, .24, '#fff3dc', .04)
    cyl(0, 0, 13, 2.75, 4.4, mat('#5b7f8f', .7, noise=.2), r2=.03, seg=4, rot=(0, 0, 45), smooth=False); ball(0, 0, 17.5, .16, mat('#e2ab3c', .3, .7))
    box(0, 7, 0, 6, 11, 5, st, .04)
    for s in (-1, 1):
        o = box(0, 0, 0, 4.4, 11.4, .18, mat('#c65a3a', .85, noise=.2), .03); o.location = (s * 1.75, 7, 6.35); o.rotation_euler = (0, s * math.radians(42), 0)
bau(kirche, -30, -84, H(-30, -84), 160); bau(kirche, 6, 34, H(6, 34), 0) if False else None
LB = ('#4f9e35', '#458f33', '#5aa83c') if not DUERR else ('#a89a3e', '#8f9a3e', '#b8a244')
BL_ = []
for x, y, h, s in ((-8.6, -12, 5.6, 1.5), (-15, -9, 6.2, 1.7), (-19, -17, 6.6, 1.8), (22.5, -11, 6, 1.6), (27, -18, 6.8, 1.9), (30, -29, 6.4, 1.8), (-31, -28, 6.8, 1.9), (-36, -40, 6.5, 1.8), (33, -44, 6.6, 1.8), (-17, 12, 7, 1.8), (6.8, 10.5, 7, 1.8), (17.5, 9.5, 6.6, 1.7), (28, 11, 7, 1.9), (-27, 10, 7, 1.9), (0, 14, 7.5, 2), (-6.8, 9, 6.6, 1.6), (22, -70, 7, 2), (4, -73, 6.6, 1.9), (-13, -72, 7, 2)):
    BL_ += bau(lambda: bl.tree(0, 0, h, R.choice(LB), s=s), x, y, H(x, y))
HG['leafify']([o for o in BL_ if len(o.data.vertices) > 500], .16, 1.5, LB if len(LB) == 3 else LB[:3])

# ---------- Licht und Himmel ----------
EX = 0
if VIEW in 'gt':
    ZUR = sonne(46, (.42, .9), 4.2 if VIEW == 'g' else 4.6, '#fff0d0' if VIEW == 'g' else '#ffe6b0', .35)
    himmelrund([(0, '#e4f5ff'), (.12, '#b0dfff'), (.5, '#52a9f2'), (1, '#3f92e2')] if VIEW == 'g' else [(0, '#fff0cc'), (.1, '#e6ecdc'), (.35, '#8cc6ee'), (1, '#4a9ae0')], .8, ZUR, '#fff2c4', 90, .75); sonnenscheibe(ZUR, weit=190)
    if VIEW == 'g':
        wolken([(60, 130, 50, 11), (-70, 120, 58, 12), (140, 20, 46, 10), (-130, -60, 50, 11), (50, -160, 54, 12)], k=.5)
elif VIEW == 'f':
    ZUR = sonne(40, (.42, .9), 1.5, '#cfdcf2', 6); himmelrund([(0, '#c9c4bd'), (.08, '#aab2bf'), (.3, '#7d8aa0'), (1, '#56637e')], .92); EX = .05
elif VIEW == 'b':
    ZUR = sonne(38, (.2, .95), .55, '#aebde0', 8); himmelrund([(0, '#e08a54'), (.05, '#a8685a'), (.16, '#5c5468'), (.45, '#3a3f58'), (1, '#2c3148')], .85); EX = .32
    for x, y, w in ((4, -14.5, 520), (12, -14.2, 620), (19, -14.8, 360), (-3, -15.5, 300)):
        point(x, y, 1.6, w, '#ff7a2e', 1.2)
elif VIEW == 'r':
    ZUR = sonne(52, (.3, .9), 1.1, '#dfe8f4', 12); himmelrund([(0, '#d5dde0'), (.1, '#b9c6d0'), (.4, '#93a4b4'), (1, '#7f91a4')], 1.05); EX = .08
elif VIEW == 'e':
    ZUR = sonne(34, (.75, .66), 4.0, '#ffe9bc', .4); himmelrund([(0, '#fff3da'), (.12, '#d2e9f6'), (.5, '#7cbcec'), (1, '#58a2de')], .85, ZUR, '#fff0c0', 60, .8); sonnenscheibe(ZUR, weit=190)
    wolken([(60, 130, 48, 13), (-60, 125, 52, 13), (20, 150, 70, 12), (-130, -60, 50, 12), (120, -40, 50, 11)], '#f4f6fa', .5)
elif VIEW in 'nm':
    himmelrund([(0, '#4a60b0'), (.12, '#34479a'), (.5, '#22307c'), (1, '#1a2464')], .8); bl._sun((48, 0, -34), 1.15, '#a9bcff', 2.5); EX = .2
    ST_ = g8.Netz(); m = mat('#fff6d8', emit=1.4)
    for i in range(190):
        a, e = R.uniform(0, 6.283), R.uniform(.2, 1.3); ST_.kugel(math.cos(a) * math.cos(e) * 215, math.sin(a) * math.cos(e) * 215, math.sin(e) * 215, R.uniform(.15, .34), m)
    ST_.fertig()
    # Laterne auf dem Boden neben dem Baum
    if VIEW == 'n':
        LA = (12.85, -3.35)
        cyl(*LA, 0, .1, .04, mat('#2f3550', .5)); cyl(*LA, .04, .075, .2, mat('#ffdf9a', .3, emit=4), seg=20); cyl(*LA, .24, .1, .05, mat('#2f3550', .5), r2=.04); tube([(LA[0] - .08, LA[1], .27), (LA[0], LA[1], .4), (LA[0] + .08, LA[1], .27)], .008, '#2f3550')
        point(*LA, .5, 60, '#ffbf6a', .12)
AN = {'tuer': (0, -.1, .17), 'stufe': (0, -.5, .17), 'leine': (LEINE[0], LEINE[2], LEINE[3]), 'fenster': (-2.3, .45, 3.65), 'loch': (6, LOCH, 0), 'baum': (*BAUM, 0), 'krone': (*BAUM, 4.5), 'grab': (*GRAB, 0), 'bank': (*BANK, .455), 'bank_w': (11.55, -4.0, .455), 'bank_du': (12.42, -4.0, .455),
      'tor': (TORX, ZAUN2, 0), 'schuppen': (17, -1.55, 0), 'buehne': (BX, BY, BZ), 'du_buehne': (BX + .2, BY - 1.2, BZ), 'sommer_buehne': (BX - 1.3, BY - 1.1, BZ), 'hundert': (HX, HY, 0), 'null': (HX - .55, HY, 2.5), 'laterne': (12.85, -3.35, .15), **{'tonne%d' % (i + 1): (x, y, .95) for i, (x, y) in enumerate(TONNEN)}}
camera((-3.4, -8.4, 1.8), (1.5, 0, 1.6), 24)
if __name__ == '__main__':
    render('e17_garten', VIEW, AN, exposure=EX)
