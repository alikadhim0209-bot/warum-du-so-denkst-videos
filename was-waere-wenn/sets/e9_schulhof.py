"""Folge 9: der Schulhof. Eine Ansicht a, zwei Zustaende (erster Buchstabe der Fahrt): f_ = frueh, Sonne 10 Grad; t_ = Vormittag, Sonne 21 Grad.
Licht nach (+.98, +.2): Sonne von links, Schatten nach rechts. Alle Fahrten schauen nach +y (hinten), nach -y ist nichts gebaut.
Welt: Pflaster x -11.5..9, y -12..9, z 0. Schule Front y 9, x -17..3.6. Eingangstreppe x -7..-3, fuenf Stufen je .15 hoch und .32 tief (y 7.4, 7.72, 8.04, 8.36, 8.68), Absatz z .75, Doppeltuer Mitte (-5, 9).
Bank quer zur Kamera: Sitzmitte (1.15, .55), Sitz z .45, Lehne auf der +x-Seite, y -.2..1.3. Papierkorb (2.6, 2.1). Huepfkaestchen x -2.9..-1.7, y 2.4..5.8.
Hofuhr: eigener Mast (1.9, 8.2), leeres Zifferblatt, Mitte und Normale in ANKER uhr und uhr_n, Halbmesser .42. Zaun x 9 zur Strasse und y 9 rechts neben der Schule (x 3.6..9); dahinter steht in 24 Frau Becker (5.0, 9.8).
Zwei Kastanien ganz aussen (-14, 5) und (14, 5), ohne Schlagschatten, damit nichts auf den Platz faellt."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g2hilfe import *
from e9_g2hilfe import _g1

getrennt(('f_tot', 'f_boden', 'f_treppe', 't_tot', 't_boden', 't_bank', 't_banknah', 't_ruecken', 't_foto', 't_fotonah', 't_seite'))
ZU = zustand('tf')
FRUEH = ZU == 'f'
reset(19)
fein()
_b = leihen({**globals(), 'box': box}, 'bushalt', ['_mesh', 'paving', 'curb', 'bin_', 'flowerbox', 'pot'])
paving, curb, bin_, flowerbox, pot = [_b[k] for k in ('paving', 'curb', 'bin_', 'flowerbox', 'pot')]
WEISS, SOCK = mat('#fff3dc', .7), mat('#c9764a', .85, noise=.12)
PUTZ, ORA, DACH = mat('#ffd58a', .85, noise=.05, noise_scale=1.5), mat('#f2a65a', .8, noise=.05), mat('#cf5638', .85, noise=.22, noise_scale=3, bump=.3)

# ---------- Boden ----------
terrain(260, 260, mat('#79c04a', .95, noise=.2, noise_scale=.6), z=-.12, res=6)
PF = ('#ebcb96', '#e4c088', '#f0d6a6', '#e0bb84', '#edca8e')
paving(-11.5, -4, 9, 9.0, .5, .5, PF, jitter=.006, joint='#b8976a')
paving(-11.5, -12, 9, -4, 1.0, 1.0, PF, jitter=.006, joint='#b8976a')
for y0, y1, x in ((-12, 9, -11.6), (-12, 9.1, 9.1)):                                       # Kantensteine
    n = int((y1 - y0) / .9)
    for i in range(n):
        box(x, y0 + (i + .5) * (y1 - y0) / n, -.1, .2, (y1 - y0) / n - .02, .14, mat(('#cbb99c', '#c2af92')[i % 2], .9, noise=.08), .02)
rasen([(-20, -4, -11.8, 9, 60), (9.3, -8, 15.4, 12, 60), (3.8, 9.3, 15.4, 16, 60)], lambda x, y: -.12, h=.1, frei=lambda x, y: (x > 3.6) & (x < 9.3) & (y < 9.3) & (y > 9.0))


def farbe(R, m, z=.0035):
    """aufgemalte Streifen (x0, y0, x1, y1)"""
    flaechen([[(a, b, z), (c, b, z), (c, d, z), (a, d, z)] for a, b, c, d in R], m)


# Huepfkaestchen: 1, 2, 3, 4 5, 6, 7 8, Bogen
kr = mat('#fffdf2', .9)
HK, q = [], .56
felder_ = [(-2.3, 0), (-2.3, 1), (-2.3, 2), (-2.58, 3), (-2.02, 3), (-2.3, 4), (-2.58, 5), (-2.02, 5)]
for x, j in felder_:
    a, b, c, d = x - q / 2, 2.4 + j * q, x + q / 2, 2.4 + (j + 1) * q
    w = .03
    HK += [(a - w, b - w, c + w, b + w), (a - w, d - w, c + w, d + w), (a - w, b, a + w, d), (c - w, b, c + w, d)]
farbe(HK, kr, .005)
for i, (x, j) in enumerate(felder_):
    farbe([(x - q / 2 + .05, 2.4 + j * q + .05, x + q / 2 - .05, 2.4 + (j + 1) * q - .05)], mat(('#f2a03c', '#5fb0d8', '#e86a5a', '#8cc152')[i % 4], .9), .0032)
    text(str(i + 1), x, 2.4 + (j + .5) * q, .006, .36, kr, (0, 0, 0), .0005)
flaechen([[(-2.3 + math.cos(t0) * r0, 2.4 + 6 * q + math.sin(t0) * r0, .005) for t0, r0 in ((a, .53), (a + .11, .53), (a + .11, .59), (a, .59))] for a in [k * .1047 for k in range(30)]], kr)
# Spielfeldlinien vom Ballspielen
farbe([(3.4, -8, 3.5, 6.2), (3.4, 6.1, 8.6, 6.2)], mat('#fff6dc', .9), .0035)


# ---------- Schule ----------
def fenster(x, z, w=1.45, h=1.55, deko=0):
    bl.window(x, 8.98, z, w, h, frame='#fffaf0', glass='#9fd3f2')
    for s in (-1, 1):                                                              # Vorhaenge
        box(x + s * (w / 2 - .14), 8.945, z + .05, .2, .012, h - .1, mat('#ff9a4f', .95, emit=.08), 0)
    if deko:
        r = random.Random(int(x * 10) + deko)
        for k in range(3):                                                         # Basteleien: Blaetter, Drachen, Igel
            c = ('#e8553c', '#ffb52e', '#6fb34a', '#d9792e')[(k + deko) % 4]
            u, v = x - .36 + k * .36, z + .32 + .16 * (k % 2)
            if deko % 2:
                ball(u, 8.93, v, .1, mat(c, .9), (1, .1, 1.3), sub=2); box(u, 8.925, v - .2, .02, .01, .1, '#8a5a33', 0)
            else:
                prism([(0, -.17), (.11, .02), (0, .13), (-.11, .02)], .012, mat(c, .9), (u, 8.93, v), (0, r.uniform(-14, 14), 0))


def schule():
    X0, X1, H1 = -17.0, 3.6, 6.7
    cx, w = (X0 + X1) / 2, X1 - X0
    box(cx, 13.0, 0, w, 8, H1, PUTZ, .03)
    n = int(w / .92)
    for i in range(n):                                                             # Sockel aus Steinen
        x = X0 + (i + .5) * w / n
        if -7.1 < x < -2.9:
            continue
        for j in range(2):
            u = x + (j * .5 - .25) * w / n * .9
            box(min(max(u, X0 + .3), X1 - .3), 8.97, j * .32, w / n - .02, .14, .3, mat(('#c9764a', '#bf6c42', '#d28354')[(i + j) % 3], .9, noise=.1), .025)
    box(cx, 8.96, 3.4, w + .04, .14, .2, ORA, .03); box(cx, 8.85, H1 - .14, w + .5, .5, .24, WEISS, .04)
    for x in (X0 + .28, -8.0, -2.0, X1 - .28):
        box(x, 8.96, .64, .5, .12, H1 - .8, ORA, .03)
    for i, x in enumerate((-15.6, -13.6, -11.6, -9.6, -.7, 1.7)):
        fenster(x, 1.15, deko=i % 3 + 1); fenster(x, 4.1, deko=(i + 1) % 4)
        if i in (3, 4, 5):
            flowerbox(x, 8.72, .92, 1.5, (('#ff5f7e', '#ffffff'), ('#ffb52e', '#ff7a4a'), ('#ffffff', '#c98de0'))[i % 3])
    for s in (-1, 1):                                                              # Dach
        o = box(0, 0, 0, w + 1.0, 5.6, .2, DACH, .05); o.location = (cx, 13 + s * 2.12, H1 + 1.42); o.rotation_euler = (-s * math.radians(34), 0, 0)
    for x in (X0 + .06, X1 - .06):
        prism([(-4, 0), (4, 0), (0, 2.75)], .12, PUTZ, (x, 13, H1), (0, 0, 90))
    for y in (10.6, 12.8, 15):                                                        # Giebelseite rechts
        bl.window(X1 + .02, y, 4.0, 1.2, 1.5, frame='#fffaf0', glass='#9fd3f2', rot=90)
    # Eingang: leicht vorgezogener Bau mit Giebel
    box(-5, 9.6, 0, 4.6, 1.5, 7.3, ORA, .04)
    prism([(-2.6, 0), (2.6, 0), (0, 1.9)], 1.7, DACH, (-5, 9.7, 7.3), bevel=.04)
    box(-5, 8.82, .75, 2.5, .1, 2.75, WEISS, .03)
    tk, tk2 = mat('#3f8f88', .55), mat('#57aaa2', .55)
    for s in (-1, 1):
        box(-5 + s * .52, 8.775, .78, 1.0, .07, 2.3, tk, .015); box(-5 + s * .52, 8.74, .92, .74, .03, .66, tk2, .012); box(-5 + s * .52, 8.735, 1.72, .7, .03, 1.2, mat('#9fd3f2', .12, emit=.2), 0)
        box(-5 + s * .52, 8.715, 2.3, .7, .02, .04, tk2, 0); tube([(-5 + s * .12, 8.73, 1.62), (-5 + s * .12, 8.66, 1.64), (-5 + s * .12, 8.66, 2.0), (-5 + s * .12, 8.73, 2.02)], .018, mat('#e9c46a', .25, .7))
    box(-5, 8.76, 3.12, 2.1, .05, .3, mat('#9fd3f2', .12, emit=.2), 0)
    box(-5, 8.76, 3.86, 3.3, .12, .72, mat('#2f6fd6', .6), .04); text('SCHULE', -5, 8.69, 4.22, .62, '#ffffff', extrude=.01, font='Baloo2-ExtraBold.ttf')
    for s in (-1, 1):
        fx = -5 + s * 1.62
        ball(fx, 8.72, 3.0, .14, mat('#fff3c8', emit=.6), sub=3); cyl(fx, 8.72, 3.13, .1, .07, '#3b4160', r2=.03)
    # Treppe: fuenf Stufen
    for i in range(5):
        y0 = 7.4 + i * .32
        m = mat(('#cdbfae', '#c5b6a4', '#d3c6b6')[i % 3], .9, noise=.1)
        for k in range(4):
            box(-6.5 + k * 1.0, (y0 + 9.1) / 2, i * .15 if i else 0, .985, 9.1 - y0, .15, m, .018)
    for s in (-1, 1):
        x = -5 + s * 2.16
        box(x, 8.3, 0, .3, 1.9, .5, SOCK, .03); box(x, 8.3, .5, .38, 1.96, .08, WEISS, .02)
        P_ = [(x, 7.42, .56), (x, 7.42, 1.35), (x, 7.5, 1.42), (x, 8.75, 1.95), (x, 8.75, 1.2)]
        tube(P_, .032, mat('#3b4b78', .4, .3)); tube([(x, 7.45, 1.0), (x, 8.75, 1.55)], .02, mat('#3b4b78', .4, .3))
        pot(-5 + s * 2.75, 8.45, .3, .5, '#d9714a', ('#ff5f7e', '#ffd23e') if s < 0 else ('#ffffff', '#ff8f3a'))
    # Regenrohr
    tube([(2.95, 8.86, 6.5), (2.95, 8.86, .12), (2.95, 8.66, .06)], .05, mat('#8f8a86', .5, .2))


schule()


# ---------- Bank, Papierkorb, Hofuhr, Tischtennis, Raeder ----------
def bank():
    hz, st = [mat(c, .65, wood=True) for c in ('#c98146', '#bd7539')], mat('#3b4b78', .5, .2)
    for i in range(4):
        box(0, -.2 + i * .13, .405, 1.5, .115, .045, hz[i % 2], .014)
    for i in range(3):
        o = box(0, .29 + i * .02, .56 + i * .145, 1.5, .04, .12, hz[i % 2], .014); o.rotation_euler = (math.radians(-8), 0, 0)
    for s in (-.56, .56):
        box(s, .0, 0, .07, .42, .05, st, .012); box(s, 0, .36, .07, .46, .05, st, .012)
        for y in (-.15, .15):
            box(s, y, .04, .07, .06, .34, st, .012)
        tube([(s, .2, .38), (s, .3, .55), (s, .36, .98)], .028, st)


bau(bank, 1.15, .55, 0, -90)
bin_(2.6, 2.1)
UHR = (1.9, 8.2, 3.05)


def hofuhr():
    st = mat('#2f7f78', .5, .2)
    cyl(0, 0, 0, .16, .12, st, bevel=.03); cyl(0, 0, .1, .06, 2.45, st); cyl(0, 0, .1, .1, .3, st, r2=.06)
    ball(0, 0, 3.62, .07, mat('#e2ab3c', .3, .7), sub=3); cyl(0, 0, 3.5, .17, .1, st, r2=.04)
    for q in (0, 180):
        bau(lambda: zifferblatt(.42, '#2f7f78'), math.sin(math.radians(q)) * .06, -math.cos(math.radians(q)) * .06, UHR[2], q)


UROT = -48
bau(hofuhr, UHR[0], UHR[1], 0, UROT)
_n = (math.sin(math.radians(UROT)), -math.cos(math.radians(UROT)))


def pingpong():
    st = mat('#c9c0b4', .85, noise=.12)
    for s in (-.7, .7):
        box(s, 0, 0, .22, 1.0, .68, st, .03)
    box(0, 0, .68, 2.74, 1.52, .09, mat('#3f8f88', .6, noise=.06), .03)
    for r_ in ((0, 0, .02, 1.5), (0, -.74, 2.7, .03), (0, .74, 2.7, .03), (-1.34, 0, .03, 1.5), (1.34, 0, .03, 1.5)):
        box(r_[0], r_[1], .77, r_[2], r_[3], .004, '#fffaf0', 0)
    box(0, 0, .77, .035, 1.6, .16, mat('#8f8a9a', .5, .4), .008)


bau(pingpong, 6.3, 6.9, 0, 12)
for x, y, r_, c in ((-9.8, 8.3, 90, '#e8553c'), (-9.1, 8.3, 90, '#3f7fd1'), (-8.35, 8.3, 90, '#ffb52e')):
    fahrrad(x, y + .0, r_ + (x * 7 % 5 - 2), c)
tube([(-10.3, 8.75, .02), (-10.3, 8.75, .5), (-7.9, 8.75, .5), (-7.9, 8.75, .02)], .025, mat('#8b93a8', .4, .5))


# ---------- Zaeune ----------
def zaun9(p, q, h=1.15):
    st, L = mat('#3f8f88', .5, .1), math.dist(p, q)
    n = max(1, round(L / 2.0))
    P_ = lambda t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
    w = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))
    for i in range(n + 1):
        x, y = P_(i / n)
        box(x, y, -.05, .08, .08, h + .12, st, .012, w); ball(x, y, h + .1, .06, mat('#ffbf3a', .5), sub=3)
    for z in (.16, h - .1):
        x, y = P_(.5)
        box(x, y, z, L, .035, .05, st, .008, w)
    m = round(L / .125)
    for i in range(m):
        x, y = P_((i + .5) / m)
        cyl(x, y, .1, .0115, h - .08, st, seg=8)


zaun9((9.0, -12), (9.0, 9.0)); zaun9((3.7, 9.0), (9.0, 9.0))

# ---------- Strasse und Haeuser rechts, Gaerten links und hinten ----------
box(18.6, 0, -.17, 5.0, 90, .06, mat('#7d7a88', .95, noise=.1, noise_scale=2), 0)
for x in (15.7, 21.5):
    box(x, 0, -.12, .9, 90, .1, mat('#d9c8a8', .9, noise=.08), .02)
for i in range(24):
    box(18.6, -34 + i * 3, -.109, .14, 1.5, .004, '#fff6e0', 0)
WD = [('#a9d8d0', '#b3533a', '#fff3dc'), ('#f7b8a0', '#a8482f', '#3f8f88'), ('#ffe09a', '#c65a3a', '#e8705a'), ('#c9cdf0', '#8f4a5a', '#fff3dc'), ('#fbe3b8', '#b9503a', '#3f8f88')]
HR = []
for i, y in enumerate((-13.5, -5.5, 2.5, 10.5, 18.5, 27)):                                     # gegenueber, Front nach -x
    w_, r_, s_ = WD[i % 5]
    HR += haus(26, y, -90, 6.6, 6, 4.8, w_, r_, -.12, cols=3, shutters=s_, timber=i % 3 == 1)
for i, (x, y) in enumerate(((8, 31), (16, 34), (0, 36))):
    w_, r_, s_ = WD[(i + 2) % 5]
    HR += haus(x, y, 0, 6.6, 6, 4.8, w_, r_, -.12, cols=3, shutters=s_)
HL = []
for i, y in enumerate((-2, 6.5, 15, 23)):                                                  # links hinter der Hecke
    w_, r_, s_ = WD[(i + 1) % 5]
    HL += haus(-25, y, 90, 6.6, 6, 4.8, w_, r_, -.12, cols=3, shutters=s_)
HL += neu(lambda: hedge(-17.6, -6, -17.6, 8.6, 1.1, .7, '#4d9a3a'))
ohne_schatten(HL)
for x, y in ((11.2, 13.5), (13.2, 20), (7.0, 18.5)):
    baum9(x, y, 4.6, 1.35, blatt=.12)
baum9(-14, 5.0, 5.2, 1.75, ('#8fb53a', '#d0b04b', '#c98a34'), ('#8fa035', '#a89438'), schatten=False)
baum9(14, 5.0, 5.2, 1.75, ('#8fb53a', '#d0b04b', '#c98a34'), ('#8fa035', '#a89438'))
R_ = random.Random(6)
blaetter([(R_.uniform(-11.3, -8), R_.uniform(1, 7.5), .01) for _ in range(40)] + [(R_.uniform(6.6, 8.9), R_.uniform(-3, 8.5), .01) for _ in range(34)] + [(R_.uniform(-7, 6), R_.uniform(3.5, 7.2), .01) for _ in range(16)]
         + [(R_.uniform(9.4, 15), R_.uniform(1, 9), -.08) for _ in range(60)])
huegelring(48, 90, 11, '#8cc95c', 1, -.2)
huegelring(80, 120, 21, '#8fc48a', 4, -.2, wellen=2.0, base=.45)

# ---------- Licht ----------
if FRUEH:
    ZUR = sonne(10, (.98, .2), 5.6, '#ffcf96', .35)
    himmelrund([(0, '#ffe3b4'), (.1, '#ffe9cb'), (.3, '#b9ddf0'), (.8, '#86c0ee')], .9, ZUR, '#fff0b8', 40, .7)
    wolken([(-60, 45, 20, 5), (20, 76, 22, 6), (60, 48, 26, 5)], '#fff0dc', .3)
else:
    ZUR = sonne(21, (.98, .2), 4.0, '#ffe6bd', .3)
    himmelrund([(0, '#e9f5ff'), (.12, '#bfe3fb'), (.5, '#5fb0f2'), (1, '#4496e4')], .85, ZUR, '#fff2c4', 60, .75)
    wolken([(24, 76, 24, 6), (-22, 74, 30, 7), (62, 44, 26, 6)], k=.5)
l = bpy.data.lights.new('fuell', 'SUN')                                                # weiches Fuelllicht von vorn auf die Schulfront, ohne Schatten
l.energy, l.color, l.use_shadow, l.angle = 1.1, rgb('#ffeed6')[:3], False, 1.0
o = bpy.data.objects.new('fuell', l); o.rotation_euler = (math.radians(66), 0, math.radians(-12)); bpy.context.scene.collection.objects.link(o)
AN = {'du': (.75, .5, 0), 'wiebke': (0, .5, 0), 'bank': (1.05, .5, .45), 'kiste24': (.4, .5, 0), 'du05': (.7, .4, 0), 'jule05': (1.65, .75, 0), 'kiste06': (-4.6, 6.6, 0), 'jule06': (-3.75, 6.7, 0), 'brandt06': (-4.6, 3.6, 0), 'becker24': (5.0, 9.8, -.12),
      'uhr': (UHR[0] + _n[0] * .185, UHR[1] + _n[1] * .185, UHR[2]), 'uhr_n': (_n[0], _n[1], 0), 'tuer': (-5, 8.7, .75)}
camera((-5.2, -6.4, 2.3), (.8, 2.4, .8), 26)
render('e9_schulhof', 'a', AN, exposure=.0)
