"""Folge 7: Herrn Bleis Druckerei, innen, Abend. Ansicht a = Blick nach hinten (Korkwand, Fenster, Maschine), b = Blick nach vorn zur Tuer.
Eine Kulisse fuer beide Ansichten, gleiche Koordinaten. Fahrten und Standorte: sets/fahrten/e7_druckerei.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g1hilfe import *

reset(71)
fein()
X, YV, YH, H = 3.2, -3.0, 2.9, 3.0
OBEN, SOCK, LEI = '#e9c08a', '#a9553f', '#f8e8c8'
GRUEN, GRUEN2 = mat('#1f6049', .38), mat('#2c7a5e', .4)
MESS, MESS2 = mat('#e0a93c', .28, .75), mat('#c98f2c', .4, .6)
STAHL, DUNKEL = mat('#aeb8c8', .28, .7), mat('#2a3140', .5)
HOLZ, HOLZ2, HOLZ3 = mat('#b06a35', .5, wood=True), mat('#8a4d26', .6, wood=True), mat('#d3914f', .5, wood=True)
WAND = mat(OBEN, .85, noise=.06, noise_scale=1.4)
SO = mat(SOCK, .7, noise=.05, noise_scale=2)
F0, F1, FZ0, FZ1 = -1.6, -.1, .95, 2.25                       # Fensterloch hinten

# ---------- Raum ----------
for i in range(20):
    c = random.choice((0, .05, .1, .16))
    q = '#%02x%02x%02x' % tuple(int(v * (1 - c)) for v in (0xb4, 0x75, 0x45))
    box(-3.24 + (i + .5) * .332, 0, -.1, .324, 6.4, .1, mat(q, .5, wood=True), .004)
box(0, 0, -.18, 6.8, 6.5, .1, '#4a2c1c', 0)
wand(-X - .2, X + .2, YH, H, WAND, [(F0, F1, FZ0, FZ1)])
for s in (-1, 1):
    box(s * (X + .1), 0, 0, .2, 6.2, H, WAND, 0)
    box(s * (X - .012), 0, 0, .025, 5.9, .92, SO, 0)
    box(s * (X - .03), 0, .92, .06, 5.9, .06, LEI, .012)
    box(s * (X - .03), 0, 0, .06, 5.9, .13, LEI, .012)
box((-X + F0) / 2, YH - .012, 0, F0 + X, .025, .92, SO, 0); box((X + F1) / 2, YH - .012, 0, X - F1, .025, .92, SO, 0); box((F0 + F1) / 2, YH - .012, 0, F1 - F0, .025, .86, SO, 0)
box((X + F1) / 2, YH - .03, .92, X - F1, .06, .06, LEI, .012); box((-X + F0) / 2, YH - .03, .92, F0 + X, .06, .06, LEI, .012)
box(0, YH - .03, 0, 2 * X, .06, .13, LEI, .012)
licht_egal(box(0, 0, H, 6.8, 6.2, .1, mat('#f0d3a0', .9), 0))
for y in (-2.0, -.2, 1.6):
    licht_egal(box(0, y, H - .16, 6.4, .2, .17, HOLZ2, .02))
for i in range(26):                                           # Farbspritzer auf dem Boden, meist vor der Maschine
    a, q = random.uniform(.4, 3.0), random.uniform(.9, 1.7)
    cyl(a, q, .0, random.uniform(.012, .045), .003, mat(random.choice(('#2f3a5c', '#2f3a5c', '#1f6049', '#a5352a')), .5), seg=16)

# ---------- Fenster hinten, draussen Gasse und blaue Stunde ----------
RA = mat('#f7e9cb', .5)
fx, fw = (F0 + F1) / 2, F1 - F0
for sx in (F0, F1):
    box(sx, YH, FZ0 - .03, .11, .17, FZ1 - FZ0 + .06, RA, .015)
for z in (FZ0 - .05, FZ1 - .04):
    box(fx, YH + .004, z, fw + .1, .165, .1, RA, .015)
box(fx, YH - .09, FZ0 - .07, fw + .3, .3, .055, RA, .015)
GZ, GY = .68, 5.4                                              # Gehweg draussen: Hoehe, Mitte
himmel(-1, 24.0, 60, 12, [(0, '#f2b98a'), (.38, '#f0ab98'), (.5, '#a898d8'), (.66, '#5a70c8'), (1, '#33479c')], .95, -1)
AU = dict(rough=.9, emit=.34)
box(-1, 5.4, GZ - .1, 22, 1.5, .1, mat('#8d90b8', **AU), .01)
for i in range(46):
    for j in range(3):
        box(-11.6 + i * .5 + (j % 2) * .25, 4.9 + j * .5, GZ, .485, .485, .012, mat(('#9a9cc4', '#a6a7cc', '#9094bc')[(i * 3 + j) % 3], **AU), .006)
box(-1, 4.62, 0, 22, .12, GZ + .02, mat('#7a7294', **AU), .01)
box(-1, 6.2, GZ - .02, 22, .1, .13, mat('#c3c0dc', **AU), .02)
box(-1, 10.4, GZ - .12, 26, 8.4, .1, mat('#5a5f8a', **AU), 0)
for x, w_, h_, c, d in ((-10.8, 4.0, 2.7, '#7d6f9c', '#5b4777'), (-6.5, 3.8, 2.3, '#8d7fa8', '#4c5488'), (-2.1, 3.7, 2.8, '#7888b8', '#6a4a72'), (2.2, 3.6, 2.2, '#a0809a', '#4c5488'), (6.8, 4.0, 2.7, '#7f86b0', '#5b4777')):
    y = 15.6
    box(x, y, GZ, w_, 2, h_, mat(c, .9, emit=.3), .02)
    prism([(-w_ / 2 - .25, 0), (w_ / 2 + .25, 0), (w_ / 2 - .9, 1.0), (-w_ / 2 + .9, 1.0)], 2.4, mat(d, .9, emit=.26, noise=.2, noise_scale=6), (x, y, GZ + h_))
    box(x + w_ * .22, y, GZ + h_ + .5, .4, .5, 1.0, mat(d, .9, emit=.26), .02)
    for k in range(3):
        for f in range(1):
            an = (int(x * 7) + k * 3 + f * 5) % 4 == 0
            wx = x + (k - 1) * w_ * .3
            box(wx, y - 1.0, GZ + .95 + f * 1.65, .72, .08, 1.0, mat('#d9d6ee', emit=.4), .01)
            box(wx, y - 1.04, GZ + 1.02 + f * 1.65, .58, .04, .86, mat('#ffcf74', emit=1.25) if an else mat('#3a4a8c', emit=.5), 0)
            box(wx, y - 1.07, GZ + 1.02 + f * 1.65, .035, .03, .86, mat('#d9d6ee', emit=.4), 0)
for x in (-3.7, 1.55):                                       # Laternen und Baeume
    cyl(x, 6.35, GZ, .05, 2.9, mat('#2f3560', emit=.2)); ball(x, 6.35, GZ + 3.0, .19, mat('#ffe3a0', emit=2.2), sub=3); cyl(x, 6.35, GZ + 3.12, .22, .1, mat('#2f3560', emit=.2), r2=.03)
for x, h_ in ((-6.4, 2.2), (4.2, 2.4)):
    cyl(x, 6.7, GZ, .1, h_, mat('#4a3a5c', emit=.25))
    for k in range(7):
        ball(x + math.cos(k * .9) * .55, 6.8, GZ + h_ + .2 + math.sin(k * 1.7) * .4, .6, mat('#3f7a74', .9, noise=.3, noise_scale=3, emit=.28), lumpy=.25, sub=3)
o = box(-1, 11.6, 5.6, 40, 14, .1, '#000000', 0); o.visible_camera = o.visible_diffuse = o.visible_glossy = False         # haelt das Zimmerlicht draussen fern

# ---------- Korkwand, fast leer ----------
KX, KB, KZ, KH = -2.4, 1.32, 1.02, 1.5
box(KX, YH - .03, KZ, KB, .06, KH, HOLZ2, .018)
box(KX, YH - .064, KZ + .06, KB - .12, .012, KH - .12, mat('#d49a5c', 1, noise=.28, noise_scale=38), 0)
o = box(KX + .02, YH - .078, KZ + .74, .19, .006, .24, mat('#f2dfa0', .95), .002); o.rotation_euler = (0, .09, 0)      # das einzige Zettelchen
for k in range(4):
    p = box(KX + .02, YH - .083, KZ + .79 + k * .036, .125 - .04 * (k == 0), .003, .009, '#a08a5c', 0); p.rotation_euler = (0, .09, 0)
ball(KX + .03, YH - .09, KZ + .955, .018, mat('#e2453a', .4), sub=2)
for x, z in ((-.5, 1.2), (.42, .3), (-.38, .25), (.3, 1.28)):                                                      # vergessene Nadeln
    ball(KX + x, YH - .078, KZ + z, .011, mat(random.choice(('#ffd23e', '#4f9bc4', '#5fae5a')), .4), sub=2)
# Setzkasten-Schrank darunter
box(KX - .02, 2.67, .06, 1.42, .44, .68, HOLZ2, .015); box(KX - .02, 2.66, .74, 1.5, .5, .045, HOLZ, .012); box(KX - .02, 2.7, 0, 1.34, .36, .08, '#4a2c1c', 0)
for r_ in range(4):
    for c in (-1, 1):
        x = KX - .02 + c * .345
        box(x, 2.44, .1 + r_ * .155, .65, .03, .142, HOLZ3, .008); box(x, 2.42, .155 + r_ * .155, .16, .014, .05, '#f3e6c4', .004); cyl(x + .15, 2.405, .165 + r_ * .155, .013, .025, MESS, rot=(90, 0, 0))
for i, c in enumerate(('#2f3a5c', '#a5352a', '#1f6049')):
    dose(-2.92 + i * .17, 2.74, .785, c)
bau(lambda: stapel(6, .26, .34, seed=5), -1.98, 2.66, .785, 6)

# ---------- Uhr und Kalender rechts neben dem Fenster ----------
bau(lambda: uhr(.2, '#b98a3a', 7, 32), .32, YH, 2.42)
box(.32, YH - .012, 1.32, .36, .024, .62, HOLZ, .012)
box(.32, YH - .035, 1.38, .29, .026, .38, '#fff6df', .004); box(.32, YH - .038, 1.76, .29, .03, .1, '#cf4632', .006)
for i in range(5):
    for j in range(4):
        box(.215 + i * .0525, YH - .05, 1.42 + j * .078, .036, .004, .05, '#e4d8bd' if (i, j) != (1, 2) else '#ffd84a', 0)
for s in (-1, 1):
    cyl(.32 + s * .08, YH - .06, 1.84, .008, .05, MESS)

# ---------- Druckmaschine ----------
PX0, PX1, PY = .78, 3.02, 2.24
PM = (PX0 + PX1) / 2
box(PM, PY, 0, 2.42, 1.12, .14, DUNKEL, .02); box(PM, PY, .14, 2.34, 1.04, .1, GRUEN, .03)
prof = [(-.5, .22), (.52, .22), (.52, 1.5), (.4, 1.82), (.16, 1.98), (-.16, 1.98), (-.38, 1.8), (-.5, 1.42)]
for x, s in ((PX0, -1), (PX1, 1)):
    prism(prof, .12, GRUEN, (x, PY, 0), (0, 0, 90), bevel=.02)
    tube([(x + s * .055, PY + a * .97, .02 + b * .985) for a, b in prof], .018, MESS, True)
    for a, b, r_ in ((-.36, .4, .024), (.38, .4, .024), (-.36, 1.32, .024), (.38, 1.42, .024), (0, 1.84, .024)):
        walze(x + s * .065, PY + a, b, r_, .03, MESS)
WY, WZ, WR = PY - .02, 1.2, .5
walze(PM, WY, WZ, WR, 2.02, mat('#f5ecd6', .8), seg=80)                                                             # die grosse Walze, darauf laeuft die Zeitung
for x in (PM - .99, PM + .99, PM):
    walze(x, WY, WZ, WR + .012, .05, MESS, seg=64)


def druckbild(x0, b, seed):
    r = random.Random(seed)

    def P(x, w, q=.004):
        return (x, WY - math.cos(w) * (WR + q), WZ + math.sin(w) * (WR + q))
    T, G, K = [], [], []
    for w0 in (-1.15, .28):
        for k in range(4):                                                                                       # Titelbalken gebogen
            T.append((P(x0, w0 + 1.12 + k * .035), P(x0 + b, w0 + 1.12 + k * .035), P(x0 + b, w0 + 1.155 + k * .035), P(x0, w0 + 1.155 + k * .035)))
        for s in range(3):
            xs = x0 + s * b * .345
            for i in range(17):
                w = w0 + .3 + i * .046
                if s == 1 and i > 7:
                    K.append((P(xs, w), P(xs + b * .31, w), P(xs + b * .31, w + .047), P(xs, w + .047)))
                    continue
                e = xs + b * r.uniform(.22, .31)
                G.append((P(xs, w), P(e, w), P(e, w + .019), P(xs, w + .019)))
        for k in range(3):
            K_ = w0 + .1 + k * .05
            Y.append((P(x0, K_), P(x0 + b, K_), P(x0 + b, K_ + .052), P(x0, K_ + .052)))
    flaechen(T, mat('#2f2c48', .7)); flaechen(G, mat('#8f8ca0', .9)); flaechen(K, mat('#b3aec0', .9))


Y = []
druckbild(PX0 + .22, .72, 1); druckbild(PM + .1, .72, 2)
flaechen(Y, mat('#ffd84a', .9))
walze(PM, PY - .1, 1.84, .1, 2.06, DUNKEL); walze(PM, PY + .16, 1.8, .13, 2.06, mat('#2f3a5c', .25)); walze(PM, PY - .36, 1.66, .065, 2.06, MESS)
walze(PM, PY - .3, .5, .17, 2.06, STAHL); walze(PM, PY + .22, .5, .2, 2.06, mat('#f3ead3', .9))
box(PM, PY + .46, .24, 2.1, .06, 1.2, GRUEN2, .01)
box(PM, PY - .5, .24, 2.12, .05, .2, GRUEN2, .012)
for i in range(9):
    ball(PX0 + .16 + i * .235, PY - .528, .34, .018, MESS, sub=2)
box(PM, PY - .02, 1.99, 2.36, .3, .05, MESS2, .015)
box(PM + .1, PY - .46, 1.52, .62, .03, .15, MESS, .02); box(PM + .1, PY - .478, 1.545, .54, .01, .1, GRUEN, .012)            # Typenschild, leer
# Zahnraeder und Kurbelrad links aussen


def rad(y, z, r_, n, m, x=PX0 - .1, d=.05):
    walze(x, y, z, r_, d, m, seg=48)
    walze(x - .012, y, z, r_ * .7, d, GRUEN); walze(x - .02, y, z, r_ * .24, d, m)
    for i in range(4):
        o = box(x - .02, y, 0, d, .035, r_ * 1.5, m, .006); o.location.z = z; o.rotation_euler = (i * math.pi / 4, 0, 0)
    for i in range(n):
        a = i / n * 6.283
        o = box(x, y + math.cos(a) * r_ * 1.03, 0, d, .07 * r_ / .3, .055 * r_ / .3, m, .006); o.location.z = z + math.sin(a) * r_ * 1.03; o.rotation_euler = (a, 0, 0)


rad(PY + .08, 1.24, .32, 18, MESS); rad(PY - .3, .82, .17, 11, STAHL); rad(PY + .34, .66, .2, 12, STAHL)
# Hebel (Blei legt ihn in 19 um), Manometer, Lampen, Oelkanne
HEBEL = (PX0 - .14, PY - .5, 1.36)
tube([(PX0 - .06, PY - .5, .92), HEBEL], .02, STAHL); ball(*HEBEL, .055, mat('#e2392c', .3), sub=3); walze(PX0 - .06, PY - .5, .92, .05, .08, MESS)
for x, r_ in ((PX1 - .25, .1), (PX1 - .5, .075)):
    tube([(x, PY - .3, 1.95), (x, PY - .3, 2.1)], .016, MESS); cyl(x, PY - .33, 2.18 - .02, r_, .04, MESS, rot=(90, 0, 0), bevel=.006); cyl(x, PY - .345, 2.18 - .02, r_ * .8, .04, mat('#fff8e6', .5), rot=(90, 0, 0))
    o = box(x + r_ * .25, PY - .369, 0, .01, .004, r_ * .7, '#e2392c', 0); o.location.z = 2.19; o.rotation_euler = (0, .8, 0)
for i, c in enumerate(('#ff6a4a', '#ffd23e', '#7be07a')):
    cyl(PX0 + .3 + i * .12, PY - .3, 2.03, .028, .03, MESS); ball(PX0 + .3 + i * .12, PY - .3, 2.075, .03, mat(c, .3, emit=1.4), sub=2)
cyl(PM + .3, PY, 2.04, .07, .1, mat('#e2392c', .35), r2=.04, bevel=.008); tube([(PM + .33, PY, 2.12), (PM + .42, PY - .02, 2.2)], .008, MESS)
tube([(PX1 - .08, PY + .3, 1.95), (PX1 - .08, PY + .3, 2.6), (PX1 - .08, YH - .02, 2.7)], .04, MESS2)
# Ablage vorn: hier landet die Zeitung. Oberkante des Tabletts z .80
AX, AY = 1.42, 1.56
for i in range(6):
    tube([(AX - .19 + i * .076, PY - .47, 1.02), (AX - .19 + i * .076, AY + .02, .87)], .008, MESS)
box(AX, AY, .77, .52, .46, .03, HOLZ3, .008)
for s in (-1, 1):
    box(AX + s * .265, AY, .77, .018, .46, .1, MESS2, .005); tube([(AX + s * .22, AY - .16, .77), (AX + s * .22, PY - .45, .42)], .014, STAHL)
bau(lambda: stapel(5, .32, .4, seed=9), AX, AY, .8, 0)

# ---------- Hocker mit rotem Kissen (Jules Platz) ----------
HK = (2.35, .75)
for i in range(4):
    a = i * math.pi / 2 + .6
    tube([(HK[0] + math.cos(a) * .2, HK[1] + math.sin(a) * .2, 0), (HK[0] + math.cos(a) * .12, HK[1] + math.sin(a) * .12, .42)], .02, HOLZ)
tube([(HK[0] + math.cos(i / 20 * 6.283) * .168, HK[1] + math.sin(i / 20 * 6.283) * .168, .16) for i in range(20)], .011, HOLZ2, True)
cyl(*HK, .4, .2, .035, HOLZ, bevel=.01)


def kissen():
    KM = mat('#d8362c', .95, noise=.1, noise_scale=16)
    ball(0, 0, 0, .21, KM, scale=(1, 1, .3), sub=4)
    me = [o for o in bpy.context.scene.objects][-1].data
    for v in me.vertices:                                       # Kuhle
        d = math.hypot(v.co.x, v.co.y + .02) / .21
        if v.co.z > 0:
            v.co.z -= .17 * max(0, 1 - d * 1.35) ** .8 * .9 * (v.co.z / .21)
    tube([(math.cos(i / 30 * 6.283) * .208, math.sin(i / 30 * 6.283) * .208, 0) for i in range(30)], .009, mat('#f2b632', .9), True)
    for i in range(4):
        a = i * math.pi / 2 + .5
        ball(math.cos(a) * .215, math.sin(a) * .215, -.005, .024, mat('#f2b632', .9), sub=2)


bau(kissen, HK[0], HK[1], .47)

# ---------- Theke ----------
T0, T1, TY, TZ = -2.2, 1.2, .55, .95
box((T0 + T1) / 2, TY, .06, T1 - T0 - .1, .5, TZ - .11, HOLZ2, .015); box((T0 + T1) / 2, TY + .02, 0, T1 - T0 - .2, .42, .08, '#3f2418', 0)
box((T0 + T1) / 2, TY, TZ - .055, T1 - T0, .66, .055, HOLZ, .018)
box((T0 + T1) / 2, TY - .335, TZ - .05, T1 - T0 - .02, .012, .03, MESS, .004)
for i in range(5):
    x = T0 + .1 + (i + .5) * (T1 - T0 - .2) / 5
    for s, d in ((-1, 0), (1, 1)):
        box(x, TY + s * .255, .14, .58, .02, .66, HOLZ3 if d == 0 else HOLZ, .01)
        if d == 0:
            box(x, TY - .268, .21, .44, .014, .52, mat('#2c7a72', .6), .01)
        else:
            box(x, TY + .27, .42, .5, .012, .02, HOLZ2, .004); ball(x + .2, TY + .28, .62, .018, MESS, sub=2)
# gelber Block: zwei Reihen zu vier Kaestchen, Layout wie e7_zettel
BL = (-.72, .45)


def block():
    box(0, 0, 0, .36, .27, .03, mat('#f0c23a', .9), .003); box(0, -.002, .03, .36, .266, .004, mat('#ffd84a', .95), .001)
    box(0, .122, .003, .366, .03, .036, mat('#d99a1c', .8), .004)
    for i in range(9):
        cyl(-.16 + i * .04, .122, .037, .0055, .004, '#7a5a1a', seg=10)
    for r_ in range(2):
        for c in range(4):
            x, y = -.1275 + c * .085, .045 - r_ * .095
            box(x, y, .0335, .075, .07, .0012, '#7a5a1a', 0); box(x, y, .034, .069, .064, .0014, '#fffbe8', 0)


bau(block, BL[0], BL[1], TZ, -3)
tube([(BL[0] - .24, BL[1] - .06, TZ + .009), (BL[0] - .215, BL[1] + .1, TZ + .009)], .008, mat('#3f7fd1', .5))
# Messingkasten mit Schlitz
SK = (.95, .5)
box(SK[0], SK[1], TZ, .34, .3, .34, MESS, .03); box(SK[0], SK[1], TZ + .33, .37, .33, .035, MESS2, .012)
box(SK[0], SK[1], TZ + .366, .22, .035, .004, '#2a1c14', 0)
for s in (-1, 1):
    box(SK[0], SK[1] + s * .026, TZ + .364, .25, .012, .012, MESS, .004)
box(SK[0], SK[1] - .153, TZ + .09, .22, .012, .17, MESS2, .01); cyl(SK[0], SK[1] - .175, TZ + .14, .022, .03, DUNKEL, rot=(90, 0, 0))
for a in (-1, 1):
    for b in (0, 1):
        ball(SK[0] + a * .135, SK[1] - .152, TZ + .04 + b * .25, .011, MESS2, sub=2)
# Kleinkram auf der Theke (Mitte x -.45 .. .45 bleibt frei fuer das Zeitungspaket)
cyl(-1.32, .72, TZ, .045, .1, mat('#4f9bc4', .4), bevel=.006)
for i, c in enumerate(('#ffd23e', '#e2453a', '#5fae5a', '#ffd23e')):
    a = i * 1.7
    cyl(-1.32 + math.cos(a) * .018, .72 + math.sin(a) * .018, TZ + .04, .007, .15, mat(c), rot=(math.sin(a) * 11, math.cos(a) * 11, 0), seg=8)
cyl(-1.62, .42, TZ, .062, .012, HOLZ2); ball(-1.62, .42, TZ + .012, .055, MESS, scale=(1, 1, .75), sub=3); cyl(-1.62, .42, TZ + .05, .01, .02, DUNKEL)     # Klingel
bau(lambda: stapel(9, .3, .4, seed=3), -1.93, .6, TZ, 8)
cyl(.62, .74, TZ, .04, .09, mat('#e2604a', .4), r2=.046, bevel=.006); tube([(.665 + .025 * math.sin(k / 8 * 3.14), .74, TZ + .02 + .05 * k / 8) for k in range(9)], .007, mat('#e2604a', .4)); cyl(.62, .74, TZ + .08, .038, .004, '#4a2c1c')
box(-1.1, .74, TZ, .16, .1, .028, mat('#3a3f52', .5), .008); box(-1.1, .74, TZ + .027, .13, .075, .006, mat('#2f3a5c', .9), .002)                              # Stempelkissen
cyl(-1.0, .5, TZ, .024, .02, HOLZ3); cyl(-1.0, .5, TZ + .02, .012, .05, HOLZ3); ball(-1.0, .5, TZ + .08, .02, HOLZ3, sub=2)

# Tritt hinter der Theke: Herr Blei ist klein und steht darauf (Oberkante z .30)
box(-.55, 1.3, .24, 1.7, .72, .06, HOLZ3, .012)
for i in range(4):
    box(-1.27 + i * .48, 1.3, 0, .06, .66, .24, HOLZ2, .008)
for i in range(3):
    box(-.55, 1.06 + i * .24, .3, 1.68, .012, .003, '#8a5a30', 0)

# ---------- linke Wand ----------
for z in (1.35, 1.86):
    box(-X + .16, .75, z, .3, 1.9, .04, HOLZ, .01)
    for y in (0, 1.5):
        prism([(0, 0), (.24, 0), (0, -.2)], .035, HOLZ2, (-X + .01, y, z))
for i, c in enumerate(('#4f9bc4', '#f2b632', '#d9573f', '#5fae5a', '#f3ead3', '#4f9bc4')):
    box(-X + .16, -.02 + i * .3, 1.39, .22, .24, .17 + .05 * (i % 3), mat(c, .8), .012); box(-X + .273, -.02 + i * .3, 1.42, .008, .12, .07, '#fff6df', .002)
for i, c in enumerate(('#2f3a5c', '#a5352a', '#1f6049', '#f2b632', '#2f3a5c', '#7a4a8c', '#a5352a')):
    dose(-X + .16, -.05 + i * .26, 1.9, c, .075, .15 + .04 * (i % 2))
for i in range(4):                                            # Schuerze, Lappen
    ball(-X + .05, -.85 + i * .16, 1.62, .02, MESS, sub=2)
box(-X + .04, -.61, 1.58, .03, .75, .09, HOLZ, .01)
box(-X + .07, -.69, .98, .05, .34, .62, mat('#33507a', .95), .02); box(-X + .1, -.69, 1.06, .02, .2, .16, mat('#4b6c9c', .95), .008); box(-X + .06, -.41, 1.3, .03, .16, .28, mat('#f3ead3', .95), .01)
rolle(-2.86, 1.75, .24, .95); rolle(-2.9, 1.24, .19, .7, '#efe0c0')
bau(lambda: stapel(16, .34, .44, .014, seed=11, schnur=True), -2.82, .55, 0, 84); bau(lambda: stapel(12, .34, .44, .014, seed=12, schnur=True), -2.8, .02, 0, 96); bau(lambda: stapel(11, .34, .44, .014, seed=13, schnur=True), -2.82, .53, .228, 95)

# ---------- rechte Wand ----------


def rahmen(b=.5, h=.66, seed=1, gelb=True):
    """Eingerahmte alte Titelseite, Rueckseite y = 0."""
    box(0, -.02, 0, b, .04, h, HOLZ2, .012); box(0, -.043, .04, b - .08, .006, h - .08, '#f3ead3', 0)
    r = random.Random(seed)
    box(0, -.048, h - .13, b - .14, .004, .055, '#3a3552', 0)
    box(-b * .2, -.048, h * .36, b * .34, .004, h * .36, ('#b9b4c4', '#d8a58a', '#9fc0c8')[seed % 3], 0)
    for i in range(9):
        w = b * r.uniform(.28, .34)
        box(b * .02 + w / 2, -.048, h * .7 - i * h * .045, w, .004, .009, '#8d8a99', 0)
    if gelb:
        box(0, -.048, .07, b - .14, .004, .06, '#ffd84a', 0)


for y, z, s, q in ((1.32, 1.35, .95, 1), (.72, 1.5, 1.1, 2), (.1, 1.4, .95, 3)):
    bau(lambda: rahmen(seed=q), X, y, z, -90, s)
box(X - .16, -1.35, 1.5, .3, 1.5, .04, HOLZ, .01); box(X - .16, -1.35, 2.0, .3, 1.5, .04, HOLZ, .01)
for i, c in enumerate(('#d9573f', '#f3ead3', '#4f9bc4', '#f2b632', '#5fae5a')):
    box(X - .16, -1.95 + i * .3, 1.54, .22, .24, .2 + .06 * (i % 2), mat(c, .8), .012)
for i in range(4):
    walze(X - .15, -1.9 + i * .34, 2.14, .1, .28, mat(('#f4ead0', '#efe0c0')[i % 2], .95), bevel=.008); walze(X - .15, -1.9 + i * .34, 2.14, .03, .285, '#4a2c1c')
rolle(2.85, -.35, .25, 1.05); rolle(2.45, -.62, .2, .8, '#efe0c0'); rolle(2.9, -.92, .2, 1.2, '#f4ead0')
bau(lambda: stapel(18, .34, .44, .014, seed=21, schnur=True), 2.8, -1.65, 0, 88); bau(lambda: stapel(14, .34, .44, .014, seed=22, schnur=True), 2.8, -2.2, 0, 95); bau(lambda: stapel(12, .34, .44, .014, seed=23, schnur=True), 2.79, -1.68, .256, 80)
cyl(2.98, 1.35, 0, .13, .3, mat('#3a4a66', .5), r2=.16, bevel=.01); ball(2.98, 1.35, .3, .12, '#f3ead3', lumpy=.6, sub=3)                                          # Papierkorb

# ---------- Vorderwand (Blick b), ohne Schatten ----------


def vorn():
    y = YV
    gegenwand(y, 2 * X, H, WAND, sockel=SO, sockelh=.92, leiste=LEI)
    # Tuer mit Glas, draussen Abend
    G = verlauf([(0, '#6a5f9c'), (.35, '#6f7fce'), (1, '#33479c')], .85)
    TX = -1.6
    box(TX, y + .03, 0, 1.12, .09, 2.24, LEI, .015); box(TX, y + .07, .01, .94, .05, 2.12, mat('#2c7a72', .5), .012)
    box(TX, y + .1, .98, .68, .012, .98, G, 0); box(TX, y + .105, .2, .66, .02, .58, mat('#3a9187', .5), .02)
    for x_ in (-.34, 0, .34):
        box(TX + x_, y + .108, .98, .04, .02, .98, mat('#2c7a72', .5), .005)
    box(TX, y + .108, 1.45, .7, .02, .04, mat('#2c7a72', .5), .005)
    for x_, z_, w_ in ((-.2, 1.1, .1), (.12, 1.16, .07), (.22, 1.08, .06)):
        box(TX + x_, y + .108, z_, w_, .004, .1, mat('#ffcf74', emit=1.3), 0)
    ball(TX + .38, y + .16, 1.02, .04, MESS, sub=3); cyl(TX + .38, y + .13, .98, .015, .06, MESS, rot=(90, 0, 0))
    tube([(TX + .1, y + .08, 2.3), (TX + .1, y + .24, 2.36)], .01, MESS); ball(TX + .1, y + .24, 2.29, .055, MESS, scale=(1, 1, .9), sub=3)                                # Tuerglocke
    # Schaufenster
    bx, bw, b0, bh = -.12, 1.16, 1.0, 1.2
    box(bx, y + .035, b0 - .06, bw + .14, .1, bh + .12, RA, .015); box(bx, y + .088, b0, bw, .012, bh, G, 0)
    for x_, w_, h_ in ((-.4, .32, .46), (-.02, .34, .62), (.38, .36, .5)):
        box(bx + x_, y + .094, b0, w_, .003, h_, mat('#4a4a88', emit=.35), 0); prism([(-w_ / 2 - .02, 0), (w_ / 2 + .02, 0), (0, .14)], .003, mat('#3a3670', emit=.35), (bx + x_, y + .094, b0 + h_))
        for k in range(2):
            box(bx + x_ - .06 + k * .13, y + .097, b0 + .16 + .16 * (k + int(w_ * 50) % 2), .055, .003, .08, mat('#ffcf74' if (k + int(h_ * 50)) % 2 else '#34407e', emit=1.2 if (k + int(h_ * 50)) % 2 else .4), 0)
    box(bx, y + .1, b0, .045, .02, bh, RA, .006); box(bx, y + .1, b0 + bh * .66, bw, .02, .045, RA, .006); box(bx, y + .13, b0 - .09, bw + .26, .24, .05, RA, .012)
    for i in range(3):
        cyl(bx - .38 + i * .38, y + .14, b0 - .04, .05, .09, mat(('#d9573f', '#f2b632', '#4f9bc4')[i], .6), r2=.066)
        for k in range(8):
            a = k * .8
            ball(bx - .38 + i * .38 + math.cos(a) * .035, y + .14 + math.sin(a) * .03, b0 + .09 + (k % 3) * .04, .034, mat('#57ab4e', .8, noise=.3, noise_scale=12), sub=2)
    # rechts: Garderobe, Titelseiten, Bank mit Zeitungsbuendeln
    box(1.75, y + .05, 1.72, 1.5, .06, .12, HOLZ, .015)
    for i in range(5):
        tube([(1.15 + i * .3, y + .08, 1.77), (1.15 + i * .3, y + .16, 1.76), (1.15 + i * .3, y + .17, 1.81)], .012, MESS)
    box(1.15, y + .16, 1.02, .38, .1, .72, mat('#4a6b8c', .95), .05); box(1.15, y + .215, 1.1, .02, .012, .58, '#2f4660', 0)                                          # Bleis Mantel
    ball(1.75, y + .17, 1.76, .14, mat('#8a5a3a', .9), scale=(1.1, .7, .6), sub=3)
    for x_, z_, q in ((.86, 2.0, 1), (1.5, 2.02, 2), (2.15, 2.0, 0), (2.75, 1.5, 4)):
        bau(lambda: rahmen(seed=q), x_, y, z_, 180, .92)
    box(1.95, y + .26, .4, 1.7, .4, .05, HOLZ, .015)
    for s in (-1, 1):
        box(1.95 + s * .75, y + .26, 0, .06, .34, .4, HOLZ2, .01)
    for i in range(3):
        bau(lambda: stapel(12, .34, .4, .014, seed=31 + i, schnur=True), 1.38 + i * .5, y + .28, .45, 180 + i * 3)
    for i in range(4):
        for s in (0, .12):
            ball(1.3 + i * .4 + s, y + .3, .05, .075, mat(('#4a6b8c', '#a5352a')[i % 2], .7), scale=(.6, 1.4, .62), sub=2)
    # links: Schirmstaender, Pflanze, Matte
    cyl(-2.45, y + .3, 0, .13, .5, mat('#e0a93c', .35, .5), r2=.15, bevel=.01)
    for i, (a, b_, r_) in enumerate(((-.05, -.03, .038), (.05, .03, .045), (-.01, .06, .034), (.06, -.05, .034))):
        cyl(-2.45 + a, y + .3 + b_, .1, r_, .78 - .07 * i, mat(('#f4ead0', '#efe0c0')[i % 2], .95), rot=(b_ * 60, a * 90, 0)); 
    plant(-2.9, y + .35, 1.15, '#d9573f')
    bau(lambda: uhr(.17, '#2c7a72', 7, 32), .82, y, 1.35, 180)
    box(TX, y + .62, 0, 1.0, .6, .018, mat('#6e4a3a', 1, noise=.2, noise_scale=30), .008)
    for i in range(6):
        box(TX - .4 + i * .16, y + .62, .002, .05, .56, .02, mat('#c98f4c', 1), .004)
    bau(lambda: picture(0, 0, 0, .4, .3, '#9fc0c8', '#ffe28a'), -2.75, y + .0, 1.6, 180)


licht_egal(neu(vorn))

# ---------- Licht ----------
haengelampe(-1.55, .55, 2.2, H); haengelampe(.35, .55, 2.2, H); haengelampe(1.9, 1.1, 2.42, H, watt=18); haengelampe(-.6, -1.9, 2.4, H, watt=16)
area(0, -1.4, 2.85, 3.4, 58, '#ffe9c8')
point(PM, PY - .7, 2.3, 10, '#ffcf8a', .2)
bl._sun((46, 0, 26), 1.5, '#fff0d6', 5)
bl._world('#fff0dc', '#fff0dc', .4)
area(-1, 5.2, 4.8, 5, 60, '#8ea2ff')
ANK = {'blei': (-.5, 1.25, .3), 'du': (-.9, -.35, 0), 'jule': (0, -.35, 0), 'nah': (-.75, -.4, 0), 'hocker': (HK[0], HK[1], 0), 'tuer': (-1.6, -2.4, 0), 'kranz': (-.8, GY, GZ), 'ablage': (AX, AY, .86), 'block': (BL[0], BL[1], TZ + .035), 'schlitz': (SK[0], SK[1], TZ + .37), 'paket': (0, .55, TZ), 'hebel': HEBEL}
camera((-1.6, -2.8, 1.55), (.45, 1.3, 1.05), 26)
render('e7_druckerei', 'a', ANK, exposure=.12)
camera((-.45, 1.7, 1.45), (-.45, -.4, 1.15), 27)
render('e7_druckerei', 'b', ANK, exposure=.12)
