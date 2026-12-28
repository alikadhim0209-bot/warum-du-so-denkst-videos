"""Folge 5: Wohnzimmer (Umbau von wohnzimmer a samt Raumverlaengerung aus seiner Fahrten-Datei). Zustand = erster Buchstabe der Fahrt:
t heller Schneesamstag, Fenster (2.0, 2.5) offen, draussen echter Schnee und Platz fuer Frau Becker | a Abend, Stehlampe, Fenster zu und dunkel.
Raum x -3.5..3.5, y -4.4..2.5. Zimmertuer links (-3.5, -.4), Blatt steht in den Raum, Klinke (-2.72, .02, 1.05). Achse y -.9 frei. Bei beiden Zustaenden ohne Laken (Requisite)."""
import sys, os, textwrap
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from bl import *
from bl import _world, _sun
from e5_winter import *
from e5_winter import _netz as netz_
ZU = zustand('ta')
TAG = ZU == 't'
SCHNEE[0] = '#edf1ff' if TAG else '#aebbe8'

exec(quelle('wohnzimmer', "camera((0, -4.6, 1.55), (0, 1, 1.02), 30)", (
    ("for wx in (2.0,):", "for wx in ():"),
    ("light_room()\npoint(.62, 1.9, 1.55, 14)", ""),
    ("box(-3.2, .6, 0, .45, 1.5, 1.9,", "box(-3.2, 1.05, 0, .45, 1.4, 1.9,"),
    ("box(-2.98, .0 + i * .13,", "box(-2.98, .52 + i * .13,"),
    ("cyl(.62, 2.05,", "cyl(.42, 2.2,"),
    ("rug(-.2, .1, 2.1, 1.15)", "rug(-.55, .25, 1.75, 1.0)"),
    ("mat('#ffe2a0', emit=1.2)", "mat('#ffe2a0', emit=%s)" % ('.5' if TAG else '2.2')),
    ("picture(.1, 2.48, 1.5, .62, .8, '#a9e0b0', '#ffffff')", ""),
)), globals())
_q = open(os.path.join(ROOT, 'sets', 'fahrten', 'wohnzimmer.py')).read()
_q = _q[_q.index("    _still0 = lambda"):_q.index('    # ---------- Kapitel "wohnzimmer" ----------')]
def _raus(a, b):
    global _q
    assert a in _q and b in _q, (a, b)
    _q = _q[:_q.index(a)] + _q[_q.index(b):]
_raus("    # ---------- draussen vor dem Fenster ----------", "    # ---------- Rueckwand und Sofa ----------")
_raus("    # ---------- Spielzeug vorn links ----------", "    # ---------- rechte Wand: Anrichte ----------")
_raus("    # zweites Fensterlicht", "    area(-1.2, -3.2, 2.75, 2.5, 26, '#fff4e0')")
for _a, _b in (("    area(-1.2, -3.2, 2.75, 2.5, 26, '#fff4e0')", ""), ("(.62, 2.06, .34, .44, '#ffb0a0', '#fff3d6')", "(.42, 2.2, .3, .34, '#ffb0a0', '#fff3d6')"),
               ("-3.2, 1.15, 1.9", "-3.2, 1.5, 1.9"), ("1.15 + .1 * math.sin(_a), 2.12", "1.5 + .1 * math.sin(_a), 2.12"), ("ball(-3.18, .62, 2.12", "ball(-3.18, 1.07, 2.12"), ("ball(-3.12, .58, 2.16", "ball(-3.12, 1.03, 2.16"), ("cyl(-3.18, .62, 1.9", "cyl(-3.18, 1.07, 1.9"),
               ("box(-3.18, .15, 1.9", "box(-3.18, .6, 1.9"), ("box(-3.18, .16, 2.0", "box(-3.18, .61, 2.0"), ("emit=.6), r2=.1)", "emit=%s), r2=.1)" % ('.3' if TAG else '1.4'))):
    assert _a in _q, _a
    _q = _q.replace(_a, _b)
TISCH = (2.74, .42, .46)
exec(compile(textwrap.dedent(_q), 'fahrten/wohnzimmer.py', 'exec'), globals())
OB = mat('#fdefd2' if TAG else '#f7dcae', .95)

# ---------- Rueckwand mit echter Fensteroeffnung, linke Wand mit echter Tueroeffnung ----------
WX, FB, FZ0, FZ1 = 2.0, 1.5, .95, 2.3
TY0, TY1, TZ = -.88, .08, 2.12
bpy.context.view_layer.update()
_w = [o for o in drin(-3.95, 3.95, 2.38, 2.95, -.3, 3.3) if grenzen(o)[0][1] - grenzen(o)[0][0] > 4 and grenzen(o)[2][1] - grenzen(o)[2][0] > .9]
fort(_w)                                                       # Wand, Tapete, Sockel
fort([o for o in drin(1.05, 2.95, 2.38, 2.6, -.1, 3.2)])          # Streifen und Kassetten am Fenster
fort([o for o in drin(-3.95, -3.38, -4.8, 2.8, -.3, 3.3) if grenzen(o)[1][1] - grenzen(o)[1][0] > 4])   # linke Wand samt Leisten
fort([o for o in drin(-3.52, -3.42, TY0 - .12, TY1 + .12, -.1, 3.2)])
fort([o for o in drin(-3.95, -3.45, -5, -2.4, -.2, 3.2) if grenzen(o)[1][1] - grenzen(o)[1][0] > 1.5])


def wandx(x0, x1, z0, z1):
    """Stueck Rueckwand, unten gruen, oben hell"""
    for a, b, m, y in ((z0, min(z1, 1.04), UNTEN, 2.468), (max(z0, 1.04), z1, OB, 2.488)):
        if b - a > .01:
            box((x0 + x1) / 2, y + .1, a, x1 - x0, .2, b - a, m, 0)


def wandy(y0, y1, z0, z1):
    for a, b, m, x in ((z0, min(z1, 1.04), UNTEN, -3.468), (max(z0, 1.04), z1, OB, -3.488)):
        if b - a > .01:
            box(x - .1, (y0 + y1) / 2, a, .2, y1 - y0, b - a, m, 0)


fx0, fx1 = WX - FB / 2, WX + FB / 2
wandx(-3.7, fx0, 0, 2.9); wandx(fx1, 3.7, 0, 2.9); wandx(fx0, fx1, 0, FZ0 - .03); wandx(fx0, fx1, FZ1, 2.9)
wandy(-4.6, TY0, 0, 2.9); wandy(TY1, 2.6, 0, 2.9); wandy(TY0, TY1, TZ, 2.9)
LE = '#ffffff'
for a, b in ((-3.5, fx0 - .02), (fx1 + .02, 3.5)):
    box((a + b) / 2, 2.455, 1.04, b - a, .05, .068, LE, .01)
box(0, 2.45, .001, 7, .05, .128, LE, .01)
for a, b in ((-4.4, TY0 - .08), (TY1 + .08, 2.5)):
    box(-3.455, (a + b) / 2, 1.04, .05, b - a, .068, LE, .01); box(-3.45, (a + b) / 2, .001, .05, b - a, .128, LE, .01)
    n = int((b - a) / .29)
    for i in range(n):
        box(-3.486, a + (i + .5) * (b - a) / n, 1.07, .008, .085, 1.83, STREIF, 0)
for q in (-1, 0, 1):
    box(WX + q * .6, 2.462, .2, .44, .014, .62, mat('#b9dfd3', .9), .01)

# ---------- Fenster ----------
for s in (-1, 1):
    box(WX + s * (FB / 2 - .02), 2.53, FZ0, .08, .2, FZ1 - FZ0, LE, .012)
    box(WX + s * (FB / 2 + .05), 2.462, FZ0 - .08, .12, .05, FZ1 - FZ0 + .18, LE, .012)
box(WX, 2.527, FZ1 - .06, FB - .01, .19, .08, LE, .012); box(WX, 2.456, FZ1 + .004, FB + .25, .056, .12, LE, .012); box(WX, 2.64, FZ0 - .07, FB + .1, .3, .055, LE, .01)
box(WX, 2.44, FZ0 - .06, FB + .3, .32, .06, LE, .015)
tube([(WX - 1.3, 2.36, 2.56), (WX + 1.3, 2.36, 2.56)], .022, mat('#8a5a33'))
vm = mat('#e2557a' if TAG else '#c8486c', .95)
for s in (-1, 1):
    ball(WX + s * 1.32, 2.36, 2.56, .045, mat('#8a5a33'), sub=3)
    for i in range(5):
        cyl(WX + s * (.93 + i * .066), 2.385, .3, .05, 2.24, vm, r2=.042)


def fluegel(s):
    """Fensterfluegel, Angel im Ursprung, Breite .69 nach +x"""
    b, h = .69, FZ1 - FZ0 - .14
    for x in (.03, b - .03):
        box(x, 0, 0, .06, .045, h, LE, .01)
    for z in (0, h - .06):
        box(b / 2, 0, z + .001, b - .004, .039, .058, LE, .008)
    box(b / 2, 0, h * .6, b - .01, .03, .035, LE, .006)
    box(b / 2, 0, .05, b - .1, .008, h - .1, mat('#d8f0ff', .06, alpha=.12), 0) if TAG else None
    box(b - .03, -.04 * s, h * .42, .025, .05, .12, mat('#e9c46a', .3, .7), .008)


if TAG:
    stelle(lambda: fluegel(1), fx0 + .05, 2.44, FZ0 + .03, -98); stelle(lambda: fluegel(-1), fx1 - .05, 2.44, FZ0 + .03, 180 + 98)
else:
    stelle(lambda: fluegel(1), fx0 + .06, 2.5, FZ0 + .03, 0); stelle(lambda: fluegel(1), WX + .0, 2.5, FZ0 + .03, 0)
    # Nacht draussen: gemalte Scheibe mit Schneehaeusern, leicht leuchtend
    e_ = lambda c, e=.55: mat(c, 1, emit=e)
    y = 2.6
    bild = [box(WX, y, FZ0, FB, .004, FZ1 - FZ0, e_('#2b3b86', .5), 0),
            prism([(-.75, 0), (.75, 0), (.75, .42), (.4, .54), (0, .44), (-.4, .6), (-.75, .46)], .004, e_('#4d62b0', .5), (WX, y - .006, FZ0)),
            prism([(-.75, 0), (.75, 0), (.75, .2), (.2, .3), (-.3, .2), (-.75, .28)], .004, e_('#a9b8ec', .5), (WX, y - .02, FZ0)),
            cyl(WX + .48, y - .006, 2.02, .085, .004, e_('#fff1c4', 1.2), rot=(90, 0, 0))]
    for x, z, s_, c in ((-.42, .2, 1.0, '#6c5a94'), (.3, .22, .85, '#5d5a96')):
        bild += [prism([(-.17 * s_, 0), (.17 * s_, 0), (.17 * s_, .3 * s_), (0, .46 * s_), (-.17 * s_, .3 * s_)], .004, e_(c), (WX + x, y - .012, FZ0 + z)),
                 prism([(-.23 * s_, .27 * s_), (0, .47 * s_), (.23 * s_, .27 * s_), (.23 * s_, .33 * s_), (0, .55 * s_), (-.23 * s_, .33 * s_)], .004, e_('#dfe6ff', .7), (WX + x, y - .015, FZ0 + z)),
                 box(WX + x - .06, y - .016, FZ0 + z + .1, .07, .003, .09, e_('#ffd98a', 2.0), 0), box(WX + x + .07, y - .016, FZ0 + z + .1, .06, .003, .09, e_('#ffd98a', 2.0), 0)]
    rr = random.Random(5)
    for i in range(46):
        bild.append(ball(WX + rr.uniform(-.7, .7), y - .03, rr.uniform(FZ0 + .04, FZ1 - .06), rr.uniform(.006, .014), e_('#ffffff', 1.0), (1, .3, 1), sub=1))
    geist(bild)
wulst(fx0 + .06, 2.63, fx1 - .06, 2.63, FZ0 - .005, .07)

# ---------- draussen (Tag) ----------
def draussen():
    feld(-22, 2.72, 26, 60, lambda x, y: (.0 if y < 5 else 0) + .10 * rausch(x, y, .5) * min(1, max(0, (math.hypot(x - 2, y - 3) - 1.2) / 2)) + max(0, y - 14) * .03 - .02, .45)
    hz = mat('#c98548', .8, wood=True)
    for i in range(44):                                        # Zaun mit Hauben
        x = -4.5 + i * .3
        if 1.0 < x < 1.9:
            continue
        box(x, 6.4, .1, .15, .04, .95, hz, .01); ball(x, 6.4, 1.06, .1, schnee(), scale=(1.1, .8, .7), sub=2)
    for z in (.4, .85):
        tube([(-4.6, 6.45, z), (1.0, 6.45, z)], .035, hz); tube([(1.9, 6.45, z), (8.8, 6.45, z)], .035, hz)
    for x, y, w, d, h, wa, ro in ((6.2, 15.5, 6, 5, 4.6, '#a9d8d0', '#b3533a'), (-1.5, 17, 6, 5, 4.6, '#ffe09a', '#c65a3a'), (13.5, 16, 6, 5, 4.8, '#f7b8a0', '#a8482f'), (-9, 16, 6, 5, 4.6, '#c9cdf0', '#8f4a5a')):
        winterhaus(x, y, w, d, h, wa, ro, 0, lit=0)
    kahl(4.9, 8.6, 4.6, 1.0, seed=3); kahl(-1.6, 9.0, 4.4, 1.0, seed=6); tanne(2.4, 11.5, 3.6, 1.1); tanne(8.4, 9.6, 3.4, 1.1); tanne(-4.4, 10, 3.6, 1.1)
    for x, y, r in ((3.6, 5.6, .5), (.3, 5.4, .45), (5.2, 5.0, .55)):
        ball(x, y, r * .5, r, mat('#3f7d4f', .9, noise=.3), lumpy=.25, sub=3); ball(x, y, r * .78, r * .98, schnee(), scale=(1, 1, .72), lumpy=.14, sub=4)
    for x, r, c in ((-14, 14, '#dbe4f8'), (6, 16, '#cdd9f3'), (24, 15, '#dfe6f8')):
        ball(x, 62, -2, 1, mat(c, 1), scale=(r * 1.4, 8, r), sub=5, lumpy=.1)


if TAG:
    geist(neu(draussen))

# ---------- Zimmertuer links ----------
for y in (TY0 + .03, TY1 - .03):
    box(-3.56, y, 0, .26, .08, TZ, LE, .012); box(-3.45, y + (-.06 if y < -.4 else .06), 0, .05, .12, TZ + .1, LE, .012)
box(-3.563, (TY0 + TY1) / 2, TZ - .07, .25, TY1 - TY0, .08, LE, .012); box(-3.444, (TY0 + TY1) / 2, TZ + .004, .056, TY1 - TY0 + .28, .12, LE, .012)


def flur():
    box(-4.6, -.4, -.1, 2.0, 5.2, .1, mat('#c98a52', wood=True), 0); box(-5.3, -.4, 0, .1, 5.2, 2.9, mat('#f3c98a' if TAG else '#d9a86a'), 0)
    box(-5.24, -.4, 0, .03, 5.2, 1.04, UNTEN, 0); box(-5.22, -.4, 1.04, .04, 5.2, .07, LE, .01); box(-4.6, -.4, 2.9, 2.0, 5.2, .1, '#fffaf0', 0)
    for y in (-3, 2.2):
        box(-4.6, y, 0, 2.0, .1, 2.9, mat('#f3c98a'), 0)
    stelle(lambda: (box(0, -.03, 1.6, 1.1, .05, .12, mat('#9c6236', wood=True), .012), [(ball(x, -.13, 1.25, .26, mat(c, .95), scale=(.7, .4, 1.2), lumpy=.1), ball(x, -.1, 1.66, .025, '#ffd23e', sub=2)) for x, c in ((-.3, '#3f7fd1'), (.28, '#e8553c'))],
                    box(.0, -.2, 0, 1.0, .32, .3, mat('#b8763a', wood=True), .015), [ball(x, -.22, .35, .08, mat(c), scale=(.7, 1.5, .7), sub=3) for x, c in ((-.3, '#5a3a22'), (-.14, '#5a3a22'), (.2, '#e8553c'), (.36, '#e8553c'))]), -5.22, .15, 0, 90)


geist(neu(flur))


def blatt():
    m, m2 = mat('#d98a4a', .55, wood=True), mat('#e6a066', .55, wood=True)
    box(.43, 0, .01, .86, .045, TZ - .08, m, .012)
    for z, h in ((.16, .72), (1.02, .86)):
        for s in (-1, 1):
            box(.43, s * .024, z, .62, .014, h, m2, .012)
    gr = mat('#f2c84a', .25, .8)
    for s in (-1, 1):                                          # grosse Klinke
        box(.77, s * .03, .92, .075, .018, .3, gr, .008); cyl(.77, s * .055, 0, .022, .07, gr, rot=(90, 0, 0)).location.z = 1.1
        tube([(.77, s * .095, 1.1), (.68, s * .1, 1.1), (.56, s * .095, 1.085)], .021, gr)
        ball(.56, s * .095, 1.085, .026, gr, sub=3)


stelle(blatt, -3.44, TY1 - .06, 0, 4)
# ---------- Buegelecke ----------
def buegelbrett():
    P = [(-.62, -.17), (.36, -.17), (.55, -.1), (.66, 0), (.55, .1), (.36, .17), (-.62, .17)]
    for z, c, k in ((.86, '#c9ccd6', 1.0), (.885, '#7fc3e8', 1.03)):
        prism([(x * k, y * k) for x, y in P], .03, mat(c, .9 if z > .87 else .4), (0, 0, z), (-90, 0, 0))
    for i in range(5):
        for j in range(2):
            ball(-.5 + i * .22 + .1 * j, -.08 + .16 * j, .903, .028, '#ffffff', scale=(1, 1, .1), sub=2)
    g_ = mat('#d9dce6', .3, .6)
    for s in (-1, 1):
        tube([(-.45, s * .1, .85), (.38, s * .17, .02)], .014, g_); tube([(.35, s * .1, .85), (-.42, s * .17, .02)], .014, g_)
    tube([(.38, -.2, .02), (.38, .2, .02)], .016, g_); tube([(-.42, -.2, .02), (-.42, .2, .02)], .016, g_)
    # kaltes Eisen auf der Ablage
    tube([(-.62, -.12, .89), (-.86, -.12, .89), (-.86, .12, .89), (-.62, .12, .89)], .01, g_)
    prism([(-.1, 0), (.12, 0), (.03, .07), (-.1, .08)], .1, mat('#e8553c', .4), (-.75, 0, .905)); tube([(-.83, 0, .97), (-.8, 0, 1.03), (-.7, 0, 1.03), (-.67, 0, .97)], .014, '#3b3f55')


stelle(buegelbrett, .95, 1.35, 0, 0)


def korb(voll=True):
    m = mat('#d9a66a', .9, noise=.25, noise_scale=25)
    for i in range(7):
        k = .2 + i * .012
        tube([(math.cos(a * .2618) * k * 1.35, math.sin(a * .2618) * k, .03 + i * .042) for a in range(24)], .024, m, True)
    ball(0, 0, .03, .22, m, scale=(1.3, .95, .1), sub=3)
    for i, (x, y, c) in enumerate(((-.12, .03, '#fff6ea'), (.1, -.05, '#7fc3e8'), (.02, .1, '#ffcf5a'), (-.05, -.1, '#ff9d8a'))):
        ball(x, y, .27, .14, mat(c, .95, noise=.05), scale=(1.1, .9, .55), lumpy=.35, sub=3)


stelle(korb, 1.98, 1.55, 0, 20)
# leerer Waeschestaender
def staender():
    g_ = mat('#eef1f7', .4)
    for s in (-1, 1):
        tube([(s * .48, -.3, .02), (s * .48, .12, .95)], .013, g_); tube([(s * .48, .3, .02), (s * .48, -.12, .95)], .013, g_)
        tube([(s * .48, -.3, .95), (s * .48, .3, .95)], .013, g_)
    for i in range(6):
        tube([(-.48, -.3 + i * .12, .95), (.48, -.3 + i * .12, .95)], .008, g_)
    for y in (-.3, .3):
        tube([(-.48, y, .02), (.48, y, .02)], .011, g_)
    for i, c in enumerate(('#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c')):
        box(-.3 + i * .19, -.3, .925, .018, .03, .07, c, .004)


stelle(staender, -2.7, -1.75, 0, 32)
# Messlatte: noch zwoelf Striche dazu (DU ist dreizehn)
for i in range(12):
    box(.98, -4.339, .84 + i * .068, .2, .006, .014, ('#e8453c', '#3f7fd1')[i % 2], 0)
# zwei Buecher und ein Brettspiel statt Spielzeug
box(-2.95, -3.3, 0, .5, .36, .07, mat('#e8553c', .6), .01, 14); box(-2.95, -3.3, .07, .46, .33, .06, mat('#3f7fd1', .6), .01, 4)

# ---------- Licht ----------
if TAG:
    light_room(sun=(52, 0, -30), power=1.9, ambient=.6, fill=60, h=2.75, y=-1.0, warm='#fff4e2')
    _world('#a9cdf5', '#f3f7ff', .66)
    w1 = area(2.0, 2.35, 1.65, 1.2, 34, '#e6f0ff')
    for o in bpy.context.scene.objects:
        if o.type == 'LIGHT' and o.data.type == 'AREA' and abs(o.location.y - 2.35) < .01:
            o.rotation_euler = (math.radians(-65), 0, 0)
    area(-1.2, -3.2, 2.75, 2.5, 24, '#fff4e0')
else:
    _sun((48, 0, -30), .8, '#ffdcb4', 8); _world('#a59ad2', '#ffe0c0', .42)
    area(0, -1.0, 2.75, 3.2, 30, '#ffd9ae'); point(.42, 2.05, 1.62, 40, '#ffb866', .16); point(-2.85, -3.95, 1.25, 16, '#ffb866', .12)
    point(-4.4, -.4, 2.3, 22, '#ffc27a', .3)
AN = {'du_buegeln': (.35, .75, 0), 'mama': (1.35, .85, 0), 'becker': (2.0, 2.98, 0), 'papa_tuer': (-2.95, -.42, 0), 'klinke': (-2.72, -.04, 1.08), 'papa_achse': (-.95, -.9, 0), 'du_achse': (.15, -.9, 0), 'papa_vier': (-2.0, -.9, 0), 'du_vier': (1.2, -.9, 0),
      'staender': (-2.7, -1.75, .97), 'sofa': (-1.5, 1.35, 0), 'brett': (.95, 1.35, .9)}
camera((2.7, -3.7, 1.65), (-.9, .6, 1.0), 26)
render('e5_wohnzimmer', 'a', AN, exposure=.04 if TAG else .32)
