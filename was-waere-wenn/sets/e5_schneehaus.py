"""Folge 5: Haeuser im Schnee (nur Ansicht a), Umbau von hauswinter a. Front y -2.7, Traufe y -3.2 z 3.79, Haustuer x 1.35, Stufe z .15.
Zustand = erster Buchstabe der Fahrt:  t Haus von DU, heller Schneetag, ohne Lichterketten · j Jules Haus (mint, gelbe Tuer, zwei Gauben, elf Fenster, Anker f1..f11), grauer stiller Morgen ·
n Haus von DU bei Stromausfall im Sturm: alle Fenster und Laternen dunkel, Stadt dahinter; der nasse schwarze Weg liegt nur in n2 (n2o = gleiche Kamera, Schnee unberuehrt)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hauswinter.py')).read()
_kopf = _s[:_s.index('# ================= a / c : Vorderseite')]
_vorn = _s[_s.index("if WILL in (None, 'a'):"):_s.index('    kam = camera((-.35, -11.7, 1.5)')]
from bl import *
from e5_teile import zustand, schneehaube
import e5_teile
ZUSTAND = zustand('tjn', 't')
JULE, STURM = ZUSTAND == 'j', ZUSTAND == 'n'
WANDF = '#9fd2c0' if JULE else '#f7dca4'
DACHF = '#5f7fa6' if JULE else '#c65a3a'
SOCKEL = '#6f86a0' if JULE else '#a86a50'
_kopf = _kopf.replace("wand = mat('#f7dca4', .85", "wand = mat(WANDF, .85").replace("mat('#a86a50', .9, noise=.2, noise_scale=8), .02)\n    sl =", "mat(SOCKEL, .9, noise=.2, noise_scale=8), .02)\n    sl =").replace("HW + .9, sl, .16, mat('#c65a3a'", "HW + .9, sl, .16, mat(DACHF")
assert _kopf.count('WANDF') == 1 and _kopf.count('SOCKEL') == 1 and _kopf.count('DACHF') == 1
exec(compile(_kopf, 'hauswinter.py', 'exec'), globals())
from bl import _world, _sun

GLAS = {'t': ('#8fc4e8', .22), 'j': ('#9dbcd6', .2), 'n': ('#1d2a5c', .1)}[ZUSTAND]
FEN = []                                        # (x, y, z Mitte, breit, hoch) aller Fenster


def scheibe(x, y, z, w, h, vorhang):
    box(x, y, z, w, .012, h, mat(GLAS[0], .12, emit=GLAS[1]), 0)
    if vorhang:
        for s in (-1, 1):
            prism([(s * w * .5, 0), (s * w * .5, h), (s * w * .2, h), (s * w * .34, h * .6), (s * w * .4, 0)][::s], .01, mat(vorhang, .9), (x, y - .012, z))


def fenster(x, z, w, h, y=FY, laden='#3f8f88', vorhang='#f2635a', kasten=False, licht=True):
    """Fenster ohne Licht, Schnee auf der Bank."""
    window(x, y - .02, z, w, h, frame='#fff2dc', glass=GLAS[0], cross=False)
    scheibe(x, y - .05, z, w, h, vorhang)
    if laden:
        for s in (-1, 1):
            box(x + s * (w / 2 + .25), y - .04, z - .04, .36, .07, h + .08, mat(laden, .7), .02)
            for k in range(6):
                box(x + s * (w / 2 + .25), y - .08, z + .08 + k * (h - .1) / 6, .27, .03, .05, mat('#58aaa2', .7), .01)
    box(x, y - .064, z, .05, .04, h, '#fff2dc', .01); box(x, y - .067, z + h * .58, w, .04, .05, '#fff2dc', .01)
    schneewulst(x - w / 2 - .11, x + w / 2 + .11, y - .13, z - .05, .22, .11)
    FEN.append((x, y - .09, z + h / 2, w, h))


def tuer(x, y=FY):
    """Haustuer mit Vordach, Stufe, Laterne (aus). Kein Kranz."""
    c, c2 = ('#f2b632', '#dc9d22') if JULE else ('#b83f33', '#a03429')
    box(x, y - .02, 0, 1.24, .12, 2.36, '#fff2dc', .02); box(x, y - .06, .16, 1.0, .1, 2.08, mat(c, .6, wood=True), .03)
    for z in (.36, 1.0):
        for s in (-1, 1):
            box(x + s * .23, y - .115, z, .34, .03, .5, mat(c2, .6), .015)
    box(x, y - .115, 1.66, .74, .02, .42, mat(GLAS[0], .12, emit=GLAS[1]), .01); box(x, y - .13, 1.66, .04, .03, .42, '#fff2dc', .005)
    ball(x + .4, y - .15, 1.12, .045, mat('#ffd23e' if not JULE else '#d8dde6', .3, .6)); box(x - .05, y - .13, .98, .22, .025, .05, mat('#d8dde6', .3, .7), .008)
    box(x, y - .4, 0, 1.6, .9, .15, mat('#b9a48f', .9, noise=.15), .03)
    for s, w in ((-1, .16), (1, .14)):
        ball(x + s * .7, y - .5, .16, w, schnee(), (1, 2.2, .45), lumpy=.15)
    o = box(x, 0, 0, 1.9, .95, .09, mat(DACHF, noise=.25, noise_scale=9), .02); o.location = (x, y - .42, 2.42); o.rotation_euler.x = math.radians(18)
    o = box(x, 0, 0, 1.92, .86, .15, schnee(), .07); o.location = (x, y - .4, 2.54); o.rotation_euler.x = math.radians(18)
    for s in (-1, 1):
        tube([(x + s * .8, y, 1.95), (x + s * .8, y - .62, 2.3)], .035, mat('#8a5230', wood=True))
    box(x + 1.0, y - .1, 1.7, .12, .16, .05, '#2f3550', .01); box(x + 1.0, y - .16, 1.8, .15, .15, .22, mat('#e8dfc8' if not STURM else '#4a5684', .3), .02); cyl(x + 1.0, y - .16, 2.02, .12, .09, '#2f3550', r2=.02)


def lichterkette(*a, **k):
    return


def flocken(*a, **k):
    return


def daemmerung(*a, **k):
    return


_mini = mini_haus


def mini_haus(x, y, w, h, c, lit=2):
    n = len(bpy.data.objects); _mini(x, y, w, h, c, 0)
    for i in range(max(2, int(w / .9))):
        for z in ((.4,) if h < 3 else (.16, .6)):
            box(x + (i - (max(2, int(w / .9)) - 1) / 2) * .82, y - .82, h * z, .36, .03, min(.6, h * .28), mat(GLAS[0], .15, emit=GLAS[1]), 0)
    box(x + w * .25, y + .3, h + w * .2, .3, .3, w * .36, mat('#9c5a48', .9), .02); haufen(x + w * .25, y + .3, h + w * .56, .2, .2, .07, .05)


R_ = [("if WILL in (None, 'a'):", "if True:"),
      ("schneeboden(-15, -9, 15, 5, .07, 170, wege=[(1.35, -3.0, 1.0, -9, .62, .05)])", "BODEN0 = schneeboden(-24, -19, 24, 5, .07, 300, wege=[] if STURM else [(1.35, -3.0, 1.2, -5.6, .55, .05), (1.2, -5.6, .9, -19, .6, .05)])"),
      ("        point(xx, TY - .3, TZ - .3, 9, c, .25)", "        pass"), ("            ball(*p, .055, mat(LICHT[i % 6], .4, emit=1.25), sub=3)", "            pass"),
      ("    point(-5.2, -3.3, 1.6, 26, '#ffb75a', .5)", "    pass"), ("    for a in stops:\n", "    for a in ():\n"),
      ("text('12', 2.25", "text('7' if JULE else '12', 2.25"), ("zaun(-9.5, -4.3, -2.75); zaun(4.3, 9.5, -2.75)", "zaun(-12.5, -4.3, -2.75); zaun(4.3, 12.5, -2.75)")]
if JULE:
    R_ += [("    fenster(-2.3, FL, 1.5, 1.3)                       # Opas Erdgeschossfenster\n    for fx in (-2.7, -.6, 1.5):\n        fenster(fx, 2.84, .95, .78)",
            "    for fx in (-3.0, -1.5, 0, 1.5, 3.0):\n        fenster(fx, 2.8, .84, .84, laden=None, vorhang='#ffd98a')\n    for fx in (-3.0, -1.72, -.44):\n        fenster(fx, .98, .86, 1.1, laden=None, vorhang='#ff9fb0')"),
           ("fenster(3.05, 1.0, .8, 1.15, laden=None, vorhang='#4fa8a0'); ", "fenster(3.05, .98, .8, 1.1, laden=None, vorhang='#ff9fb0')"),
           ("mat('#e8bd84', .9, noise=.08), .02)\n    box(2.25", "mat('#e9f3ea', .9, noise=.08), .02)\n    box(2.25")]
for _a, _b in R_:
    assert _vorn.count(_a) == 1, (_vorn.count(_a), _a)
    _vorn = _vorn.replace(_a, _b)
exec(compile(_vorn, 'hauswinter.py', 'exec'), globals())
box(0, -8, -.42, 170, 100, .2, schnee(), 0)

if JULE:
    def gaube(x):
        y0, z0, w, h = -2.25, 4.62, 1.2, 1.18
        wd = mat(WANDF, .85, noise=.06, noise_scale=2)
        box(x, y0 + .95, z0, w, 1.9, h, wd, .015)
        prism([(-w / 2, 0), (w / 2, 0), (0, .46)], 1.9, wd, (x, y0 + .95, z0 + h))
        a = math.atan2(.46, w / 2); L = math.hypot(w / 2 + .14, math.tan(a) * (w / 2 + .14))
        for s in (-1, 1):
            cx, cz = s * (w / 2 + .14) / 2, z0 + h + .46 - math.tan(a) * (w / 2 + .14) / 2
            for t, d, c, bv in ((.07, .04, mat(DACHF, .8, noise=.25, noise_scale=9), .015), (.17, .15, schnee(), .075)):
                o = box(0, 0, 0, L + .03, 2.1, t, c, bv, seg=4); o.location = (x + cx, y0 + .88, cz + d); o.rotation_euler = (0, s * a, 0)
        fenster(x, z0 + .28, .72, .74, y=y0, laden=None, vorhang='#ffd98a')
        for s in (-1, 1):
            haufen(x + s * (w / 2 + .12), y0 + .1, z0 + .22, .2, .4, .16, .1)
    gaube(-1.75); gaube(1.75)
    assert len(FEN) == 11, len(FEN)
    # Napf neben der Stufe, Zettel am Zaun, leeres Schneckenhaus aus Holz
    cyl(2.42, -3.95, .02, .13, .07, mat('#e8503f', .4), r2=.105, bevel=.012, seg=30); cyl(2.42, -3.95, .075, .09, .02, mat('#8a5a36', .9))
    for i in range(9):
        ball(2.42 + math.cos(i * 2.4) * .05, -3.95 + math.sin(i * 2.4) * .05, .1, .018, mat('#e8b04a', .8), (1, 1.5, .8), sub=2)
    px, py = 4.85, -2.86
    box(px, py, .16, .5, .02, .68, mat('#fffaf0', .8), .004)
    text('VERMISST', px, py - .013, .76, .092, mat('#d9483b', .6), extrude=.003)
    ball(px, py - .012, .5, .15, mat('#e0a45e', .9), (1, .06, .9), sub=3); ball(px, py - .02, .45, .1, mat('#fff0d8', .9), (1, .06, .75), sub=3)
    for s in (-1, 1):
        ball(px + s * .1, py - .012, .62, .045, mat('#c9803e', .9), (1, .1, 1), sub=2); ball(px + s * .05, py - .026, .53, .016, '#2f2a33', (1, .4, 1), sub=2)
    ball(px, py - .03, .485, .013, mat('#ff8fa8', .5), (1.2, .4, .8), sub=2)
    for i in range(5):
        box(px - .16 + i * .08, py - .012, .2, .05, .006, .06, mat('#3f7fd1', .8), 0)
    for s in (-1, 1):
        ball(px + s * .2, py - .02, .8, .014, mat('#3f7fd1', .4), sub=2)

# ---------- Nachbarschaft ringsum ----------
WF = ['#e6cf9a', '#dc9f86', '#a9c4d6', '#e9c07f', '#c9a0b4', '#b9c79a', '#f0b89a']


def nachbar(x, y, rot, c, w=6.4, h=4.3):
    vor = set(bpy.data.objects); house(x, y, w, 5, h, wall=c, roof='#e6ecff', rot=rot, cols=3, door=True)
    for o in bpy.data.objects:
        if o not in vor:
            for s in o.material_slots:
                if s.material == mat('#bfe6ff', rough=.12, emit=.25):
                    s.material = mat(GLAS[0], .12, emit=GLAS[1])


if JULE:
    WF = ['#f7dca4', '#e9c07f', '#dc9f86', '#a9c4d6', '#c9a0b4', '#b9c79a', '#f0b89a']
for i, (x, y, r) in enumerate(((-18.5, -4.5, 90), (-19, -13.5, 90), (18.5, -3.5, -90), (19, -13, -90), (-18, 5, 90), (18.5, 6.5, -90))):
    nachbar(x, y, r, WF[i])
T = e5_teile.tanne
for x, y, h in ((-13.4, -8.8, 4.2), (-14.0, -.6, 4.8), (13.2, -8.2, 4.4), (13.8, 1.4, 5.0), (-12.8, -17, 4.6), (13.6, -17.5, 4.6), (-11.8, 5.6, 5.0)):
    T(x, y, h, ('#3b8a68', '#2f7d5e')[int(x) % 2])
for x0, y0, x1, y1 in ((-12.6, -2.9, -12.6, -19), (12.6, -2.9, 12.6, -19)):   # verschneite Hecken seitlich
    hedge(x0, y0, x1, y1, .95, .7, '#4f8f6a')
    for k in range(38):
        ball(x0, y0 + (y1 - y0) * k / 37, .95, .3, schnee(), (1.35, 1.1, .5), lumpy=.18, sub=3)
for x, y in ((-9.8, -4.4), (9.6, -4.6)):
    lamp_post(x, y, 3.3); haufen(x, y, 3.76, .2, .2, .07, .05)
if STURM:                                       # dunkle Stadt
    _an = mat('#fff1b8', emit=.6)
    for o in bpy.data.objects:                  # Strassenlaternen aus
        for sl_ in o.material_slots:
            if sl_.material == _an:
                sl_.material = mat('#4a5684', .3)
    random.seed(77)
    for r_, y in enumerate((9.5, 14.5, 20, 26, 33, 41)):
        x = -46 + r_ * 1.7
        while x < 26 - r_ * 1.5:
            w = random.uniform(3.0, 4.4)
            if not (abs(x) < 5.4 and y < 12):
                mini_haus(x, y + random.uniform(-1, 1), w, random.uniform(2.4, 3.8), random.choice(WF), 0)
            x += w + random.uniform(.6, 2.2)
    for x, y, h in ((-9, 8, 4.4), (-20, 11.5, 5), (8.4, 11.6, 4.8), (-14, 17.4, 4.6), (-3, 17.5, 4.8), (-27, 17, 5.2), (4, 23, 4.8), (-18, 23, 5)):
        T(x, y, h)
    box(-9, 47, 0, 5, 4, 7.5, mat('#a99ac0', .9), .02); prism([(-3, 0), (3, 0), (0, 6.5)], 4.6, schnee(), (-9, 47, 7.5), bevel=.05)                                          # Kirchturm
    # Schnee mit nassem schwarzem Weg (nur n2)
    WEG = [(1.36, -3.8), (1.42, -4.4), (1.75, -5.3), (2.45, -6.6), (3.2, -7.55), (4.1, -8.6), (5.2, -9.8), (6.6, -11.2)]
    BODEN0.name = 'boden0'
    BODEN1 = schneeboden(-24, -19, 24, 5, .07, 480, wege=[(*a, *b, .38, .13) for a, b in zip(WEG, WEG[1:])])
    me = bpy.data.meshes.new('weg'); bm = bmesh.new(); V, n = [], 60
    P = [Vector((*p, 0)) for p in WEG]
    for i in range(n + 1):
        t = i / n * (len(P) - 1); k = min(int(t), len(P) - 2); p = P[k].lerp(P[k + 1], t - k); d = (P[min(k + 1, len(P) - 1)] - P[max(0, k)]).normalized(); q = Vector((-d.y, d.x, 0))
        V.append([bm.verts.new(p + q * s * (.34 + .05 * mn.noise(Vector((i * .35, s * 4, 1))) + .02 * mn.noise(Vector((i * 1.3, s * 4, 5)))) + Vector((0, 0, .022))) for s in (-1, -.33, .33, 1)])
    for a, b in zip(V, V[1:]):
        for j in range(3):
            bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    WEGO = [bpy.data.objects.new('weg', me)]; bpy.context.scene.collection.objects.link(WEGO[0]); me.materials.append(mat('#232a45', .16, color2='#343d60', noise_scale=5, bump=.25))
    for i in range(300):                        # angetaute Raender, Schmelzwasser
        t = random.random() * (len(P) - 1); k = min(int(t), len(P) - 2); p = P[k].lerp(P[k + 1], t - k); d = (P[k + 1] - P[k]).normalized(); s = random.choice((-1, 1)); q = p + Vector((-d.y, d.x, 0)) * s * random.uniform(.37, .47)
        WEGO.append(ball(q.x, q.y, .0, random.uniform(.07, .14), schnee(), (1.2, 1.2, .55), lumpy=.16, sub=3))
    for o in WEGO + [BODEN1]:
        o.hide_render = True

# ---------- Licht ----------
if ZUSTAND == 't':
    _sun((48, 0, -36), 3.4, '#fff0d8', 2); _world('#6fb8f2', '#dcedff', .62); BEL = .02
elif JULE:
    _sun((44, 0, -30), .95, '#f6f3f2', 22); _world('#b4c2d8', '#dfe5ef', .8); BEL = .08
else:
    _sun((52, 0, -34), .95, '#a4b8ff', 8); _world('#131c4a', '#3a4a8c', .62); BEL = .42
    area(4.5, -9, 6, 5, 160, '#9fb4ff', rot=(38, 0, 20))

A = {'tuer': (1.35, -3.5, .15), 'stufe': (1.35, -3.75, .15), 'du_t': (1.6, -5.0, 0), 'jule_t': (-2.4, -5.0, 0), 'du_j': (-.4, -5.0, 0), 'hinten_weg': (3.8, -8.5, 0), 'weg_anfang': (1.42, -4.15, 0)}
if JULE:                                        # f1-f5 oben, f6-f9 unten, f10 f11 Gauben, je von links; Punkt = Mitte der Scheibe
    A.update({'f%d' % (i + 1): (f[0], f[1], f[2]) for i, f in enumerate(sorted(FEN, key=lambda f: ((0 if 2.7 < f[2] < 4 else 1 if f[2] < 2.7 else 2), f[0])))})
camera((-.9, -9.6, 1.5), (-.4, -4.9, 1.05), 29)
render('e5_schneehaus', 'a', A, exposure=BEL)
