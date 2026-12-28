"""Folge 12 Teil B: Versuchsraum 1987 (Kapitel 09 eisbaer). Nur Ansicht a.
Raum x -3..3, y -3.4..2.3 (vorn offen), Decke 2.8. Tisch (0, .28), Platte z .74, Stuhl dahinter (0, .82), Sitz z .46.
Tischklingel, Wanduhr und Menschen sind Requisiten im Shot. Platz fuer die Uhr: (.95, 2.28, 2.12), fuer den Versuchsleiter (1.35, 1.0)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl

reset(12)
W, T0, T1, H = 6.0, -3.4, 2.3, 2.8
HOLZ = mat('#9a5f34', .55, wood=True); HOLZ2 = mat('#8a522b', .55, wood=True); HOLZ3 = mat('#a86a3c', .55, wood=True); DUNKEL = mat('#6b3d20', .5, wood=True)
TAPETE = mat('#d9b56a', .92, noise=.05, noise_scale=1.5); CHROM = mat('#cfd6e0', .28, .7); STAHL = mat('#7f8c5a', .55); SCHWARZ = mat('#2b2f45', .5); PAPIER = mat('#fff6e2', .9)

# ---------- Boden: Linoleum in zwei Gruentoenen, leicht abgelaufen ----------
box(0, (T0 + T1) / 2, -.1, W, T1 - T0, .098, mat('#7d8a78', .5), 0)
for i in range(15):
    for j in range(15):
        c = ('#a9b79a', '#9caf92')[(i + j) % 2]
        box(-W / 2 + .2 + i * .4, T0 + .2 + j * .4, -.02, .394, .394, .02, mat(c, .42, noise=.09, noise_scale=2.5), 0)
rug(0, .45, 1.45, .95, '#b8573a', '#e0a24a')

# ---------- Waende: Holz bis 1,95 m, darueber Tapete ----------
box(0, T1 + .1, 0, W + .4, .2, H, TAPETE, 0)
for s in (-1, 1):
    box(s * (W / 2 + .1), (T0 + T1) / 2, 0, .2, T1 - T0 + .4, H, TAPETE, 0)
n = 30
for i in range(n):                                                            # Bretter mit Fugen
    x = -W / 2 + (i + .5) * W / n
    if not (-2.3 < x < -.72):
        box(x, T1 - .015, .1, W / n - .008, .03, 1.85, (HOLZ, HOLZ2, HOLZ3)[(i * 7) % 3], .004)
    else:
        box(x, T1 - .015, .1, W / n - .008, .03, .86, (HOLZ, HOLZ2, HOLZ3)[(i * 7) % 3], .004)
for s in (-1, 1):
    for i in range(28):
        box(s * (W / 2 - .015), T1 - .1 - i * .2, .1, .03, .192, 1.85, (HOLZ, HOLZ3, HOLZ2)[(i * 5) % 3], .004)
    box(s * (W / 2 - .03), (T0 + T1) / 2, 1.95, .06, T1 - T0, .06, DUNKEL, .01); box(s * (W / 2 - .025), (T0 + T1) / 2, 0, .05, T1 - T0, .11, DUNKEL, .01)
box((-W / 2 - 2.34) / 2, T1 - .03, 1.95, W / 2 - 2.34, .06, .06, DUNKEL, .01); box((-.68 + W / 2) / 2, T1 - .03, 1.95, W / 2 + .68, .06, .06, DUNKEL, .01); box(0, T1 - .025, 0, W, .05, .11, DUNKEL, .01)
for i in range(26):                                                           # Tapetenmuster: Ringe
    x = -W / 2 + .14 + i * .23
    if not (-2.42 < x < -.58):
        for z in (2.13, 2.35, 2.57):
            cyl(x, T1 - .001, z, .075, .004, mat('#c98d3e'), rot=(90, 0, 0), seg=28); cyl(x, T1 - .005, z, .045, .004, mat('#e8cf92'), rot=(90, 0, 0), seg=24)
o = box(0, (T0 + T1) / 2, H, W + .4, T1 - T0 + .4, .1, mat('#e9e0c8'), 0)
for a in ('visible_diffuse', 'visible_shadow', 'visible_glossy', 'visible_transmission'):
    setattr(o, a, False)
box(0, T1 - .04, H - .09, W, .08, .09, mat('#f3ead2'), .02)

# ---------- Fenster mit Jalousie ----------
FX, FB, FZ, FH = -1.5, 1.4, 1.0, 1.28
box(FX, T1 - .005, FZ, FB, .02, FH, mat('#a9d8f0', emit=.85, color2='#d8f0fb', noise_scale=1.2), 0)
for i, (dx, r) in enumerate(((-.45, .3), (.05, .36), (.5, .28))):
    ball(FX + dx, T1 - .014, FZ + .2, r, mat(('#6fae57', '#86c069', '#5f9e4c')[i], emit=.35), (1, .02, .6), sub=3)
for x in (FX - FB / 2, FX, FX + FB / 2):
    box(x, T1 - .035, FZ - .03, .07, .08, FH + .08, mat('#efe6cf', .5), .012)
for z in (FZ - .05, FZ + FH - .02):
    box(FX, T1 - .036, z, FB + .08, .085, .07, mat('#efe6cf', .5), .012)
box(FX, T1 - .13, FZ - .08, FB + .24, .26, .045, DUNKEL, .012)
box(FX, T1 - .12, FZ + FH - .02, FB + .1, .09, .08, mat('#e8dcc0', .5), .015)
for i in range(17):                                                           # Lamellen, halb gekippt
    o = box(FX, T1 - .12, FZ + FH - .08 - i * .056, FB, .05, .005, mat('#f2e2ba', .55), 0); o.rotation_euler.x = math.radians(34)
for s in (-1, 1):
    tube([(FX + s * .5, T1 - .12, FZ + FH), (FX + s * .5, T1 - .12, FZ + .28)], .004, '#fff6e2')
box(FX, T1 - .12, FZ + .26, FB, .045, .025, mat('#e8dcc0', .5), .008)
tube([(FX + .62, T1 - .16, FZ + FH), (FX + .63, T1 - .17, FZ + .42)], .006, '#fff6e2'); ball(FX + .63, T1 - .17, FZ + .4, .02, '#e07a3f', sub=2)
for dx, c in ((-.4, '#d9733f'), (.3, '#c9a23a')):                              # Topfpflanzen auf der Bank
    cyl(FX + dx, T1 - .15, FZ - .035, .06, .11, mat(c, .6), r2=.078, bevel=.006)
    for k in range(9):
        a = k * .7; ball(FX + dx + math.cos(a) * .07, T1 - .15 + math.sin(a) * .04, FZ + .13 + (k % 3) * .05, .05, mat('#5f9e4c', .8), (1.2, .7, .6), sub=2)

# ---------- Rechts hinten: Aktenschrank, Tonbandgeraet, Kalender, Pinnwand ----------
box(2.42, T1 - .33, 0, .72, .56, 1.24, STAHL, .015)
for i in range(4):
    box(2.42, T1 - .62, .05 + i * .295, .64, .025, .27, mat('#8e9b66', .5), .012); box(2.42, T1 - .645, .2 + i * .295, .16, .03, .03, CHROM, .008); box(2.42, T1 - .637, .26 + i * .295, .13, .006, .04, PAPIER, 0)
box(2.42, T1 - .34, 1.24, .58, .4, .1, mat('#c9c2ae', .5), .015); o = box(2.42, T1 - .32, 1.34, .56, .1, .36, mat('#4a4d5c', .5), .02)
for dx in (-.14, .14):                                                        # zwei Spulen
    cyl(2.42 + dx, T1 - .375, 1.53, .115, .018, mat('#d9dee8', .3, .5), rot=(90, 0, 0), seg=32).location = (2.42 + dx, T1 - .38, 1.53)
    cyl(0, 0, 0, .085, .012, mat('#8a4b2d', .5), rot=(90, 0, 0), seg=28).location = (2.42 + dx, T1 - .395, 1.53); cyl(0, 0, 0, .03, .014, mat('#f2e2ba', .5), rot=(90, 0, 0), seg=18).location = (2.42 + dx, T1 - .405, 1.53)
for i in range(4):
    ball(2.3 + i * .08, T1 - .55, 1.29, .016, mat(('#e2503f', '#fff6e2', '#fff6e2', '#ffc23e')[i], .4), sub=2)
box(1.62, T1 - .045, 1.2, .8, .03, .58, mat('#c98d52', .95, noise=.15, noise_scale=30), .006)
for x, z in ((1.62, 1.18), (1.62, 1.77)):
    box(x, T1 - .05, z, .86, .045, .035, DUNKEL, .008)
for x in (1.2, 2.04):
    box(x, T1 - .05, 1.18, .035, .045, .62, DUNKEL, .008)
random.seed(4)
for i, (x, z, w, h, c) in enumerate(((1.32, 1.5, .17, .22, '#fff6e2'), (1.53, 1.46, .2, .26, '#f6e3a8'), (1.76, 1.52, .17, .2, '#fff6e2'), (1.94, 1.42, .14, .2, '#cfe0d8'), (1.34, 1.25, .18, .2, '#f0c9a0'), (1.57, 1.24, .16, .18, '#fff6e2'), (1.8, 1.26, .2, .18, '#fff6e2'))):
    o = box(x, T1 - .064, z, w, .004, h, mat(c, .9), 0); o.rotation_euler.y = math.radians(random.uniform(-5, 5)); ball(x, T1 - .075, z + h - .025, .012, mat(('#e2503f', '#3f7fc0', '#5fae5a')[i % 3], .4), sub=2)
    for k in range(4):
        box(x, T1 - .068, z + h - .07 - k * .03, w * (.7 if k % 3 else .5), .003, .008, '#8a90a5', 0)
tube([(1.72, T1 - .07, 1.3), (1.76, T1 - .07, 1.35), (1.8, T1 - .07, 1.33), (1.86, T1 - .07, 1.4)], .006, '#e2503f')
box(.14, T1 - .04, 1.3, .36, .02, .46, PAPIER, .004); box(.14, T1 - .052, 1.58, .36, .012, .18, mat('#c9553a', .8), .003); text('1987', .14, T1 - .062, 1.625, .125, '#fff6e2', extrude=.002)
for i in range(7):
    for j in range(4):
        box(.0 + i * .046, T1 - .052, 1.34 + j * .052, .026, .003, .026, mat('#e2503f' if i == 6 else '#9aa0b4'), 0)

# ---------- Links: Schreibtisch mit Telefon, Lampe, Ordnern ----------
box(-2.52, .55, .7, .78, 1.5, .05, HOLZ3, .012); box(-2.52, 1.08, 0, .7, .4, .7, HOLZ2, .012); box(-2.52, -.16, 0, .7, .05, .7, HOLZ2, .012)
for i in range(3):
    box(-2.155, 1.08, .06 + i * .21, .02, .36, .185, HOLZ3, .008); ball(-2.135, 1.08, .15 + i * .21, .018, CHROM, sub=2)
box(-2.6, .15, .75, .24, .22, .06, mat('#c9553a', .45), .025); box(-2.6, .15, .81, .1, .27, .045, mat('#b8482f', .45), .02); cyl(-2.51, .15, .805, .055, .012, mat('#fff6e2', .5), bevel=.003)
for i in range(6):
    box(-2.72, .5 + i * .085, .75, .28, .075, .32 - (i % 3) * .02, mat(('#4a5f8a', '#b8573a', '#c9a23a', '#5a7a58', '#4a4d5c', '#8a4b2d')[i], .7), .008); box(-2.575, .5 + i * .085, .88, .004, .045, .1, PAPIER, 0)
cyl(-2.38, 1.12, .75, .08, .02, mat('#e0963a', .4), bevel=.006); tube([(-2.38, 1.12, .77), (-2.46, 1.14, 1.05), (-2.3, 1.04, 1.18)], .011, mat('#e0963a', .4)); cyl(-2.27, 1.01, 1.08, .09, .11, mat('#e0963a', .4), r2=.035, rot=(-14, 24, 0)); ball(-2.27, 1.01, 1.08, .038, mat('#fff1b8', emit=.6), sub=2)
cyl(-2.3, .42, .75, .038, .085, mat('#f2e2ba', .5), bevel=.004); box(-2.34, .74, .75, .2, .28, .012, PAPIER, .003, 9); box(-2.33, .75, .762, .2, .28, .008, mat('#f6e3a8', .9), .003, -5)
plant(2.62, .62, 1.15, '#c9733f', '#4f8a42')

# ---------- Tisch und Stuhl des Probanden ----------
box(0, .28, .7, 1.24, .62, .04, HOLZ3, .012); box(0, .28, .655, 1.12, .5, .045, DUNKEL, .006)
for x in (-.54, .54):
    for y in (.05, .51):
        cyl(x, y, 0, .022, .66, CHROM, seg=20); cyl(x, y, 0, .028, .03, SCHWARZ, seg=20)
o = box(-.4, .3, .741, .2, .27, .006, PAPIER, .002, 7); box(-.41, .3, .748, .2, .27, .005, mat('#f6e3a8', .9), .002, -4)
for k in range(6):
    box(-.41, .39 - k * .035, .7535, .13, .008, .001, '#8a90a5', 0, -4)
cyl(-.2, .42, .74, .034, .11, mat('#bfe0ea', .15, alpha=.75), bevel=.004); cyl(-.2, .42, .745, .029, .06, mat('#8fcbe0', .2), seg=24)
SITZ = mat('#d9733f', .75)
box(0, .84, .41, .46, .44, .05, SITZ, .022); box(0, 1.08, .66, .44, .04, .3, SITZ, .02)
for s in (-1, 1):
    tube([(s * .19, .66, 0), (s * .2, .68, .4)], .013, CHROM); tube([(s * .2, 1.04, 0), (s * .2, 1.06, .42), (s * .2, 1.1, .92)], .013, CHROM)

# ---------- Licht ----------
for x in (-1.2, 1.2):
    box(x, .3, H - .09, .2, 1.3, .06, mat('#f4f0e0', emit=1.0), .015)
light_room(sun=(48, 0, -36), power=1.7, ambient=.5, fill=42, h=2.7, y=-.5, warm='#ffe6bc')
area(FX, T1 - .3, 1.7, 1.1, 16, '#e6f2ff', rot=(90, 0, 180))
for q in bpy.context.scene.objects:
    if q.type == 'LIGHT':
        q.visible_camera = False
camera((.7, -3.0, 1.5), (.05, .8, 1.15), 26)
render('e12b_labor', 'a', {'mitte': (0, -.6, 0), 'stuhl': (0, .82, 0), 'tisch': (0, .28, .74), 'leiter': (1.35, 1.0, 0), 'uhr': (.95, T1 - .02, 2.12)}, exposure=.05)
