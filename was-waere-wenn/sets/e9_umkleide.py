"""Folge 9: Umkleide auf der Festwiese, innen. Eine Ansicht a, zwei Zustaende (erster Buchstabe der Fahrt): h_ = Licht an, d_ = dunkel (dunkelblau, alles noch erkennbar). Nur bei d_ballons steht die Tuer offen.
Raum x -2.6..2.6, y -3..1.6, Hoehe 2.7. Kachelwand hinten y 1.6. Bank x -1.35..2.3, y .82..1.3, Sitz z .45. Haken z 1.62 (x -1.2..2.2 alle .34); ab x .55 sind sie leer, damit Wand und Schatten der Ente frei bleiben.
Tuer links in der Wand x -2.6, Loch y -.85..0.05, z 0..2.05, Band hinten (y .05), geht nach innen auf. Bewegungsmelder an der Kachelwand (.95, 1.55, 2.2) und an der Decke.
Zwei Deckenlampen: (.6, -1.2, 2.6) = Hauptlicht (davon rechnen die Wandschatten), (0, .3, 2.6)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g2hilfe import *
import e9_g2hilfe as g2

W_ = getrennt(('h_tot', 'h_du', 'h_ente', 'h_tuer', 'd_tot', 'd_du', 'd_ente', 'd_ballons'), lambda w: w if w == 'd_ballons' else w[0])
HELL, OFFEN = zustand('hd') == 'h', 'd_ballons' in W_
reset(12)
fein()
_k = leihen({**globals(), 'box': box, 'place': bau}, 'klasse', ['_lk', 'quads', 'tiles', 'walltiles'])
WW, YH, YV, H = 2.6, 1.6, -3.0, 2.7
KA, FU = '#dfeee6', '#a9c4bb'
PU = mat('#f6dfae', .9, noise=.05, noise_scale=1.5)
HZ, HZ2, STAHL = mat('#c98a4e', .6, wood=True), mat('#a96a38', .7, wood=True), mat('#5f7f9c', .4, .4)

# ---------- Huelle ----------
_k['tiles'](-WW, WW, YV, YH, .4, '#c4d6d6', '#aac3c6', '#8aa3a8')
box(0, YH + .12, 0, 2 * WW + .5, .16, H, PU, 0)
wand(YV - .2, YH + .2, -WW - .05, H, PU, [(-.85, .05, 0, 2.05)], t=-.2, achse='y')
box(WW + .15, (YV + YH) / 2, 0, .2, YH - YV + .4, H, PU, 0)
gw = box(0, YV - .1, 0, 2 * WW + .4, .2, H, PU, 0)
dk = box(0, (YV + YH) / 2, H, 2 * WW + .4, YH - YV + .4, .1, mat('#fff3dc', .9), 0)
ZK = 1.92                                                                        # Kachelhoehe
_k['walltiles'](-WW, WW, 0, ZK, .24, .16, YH, KA, FU, 1)
bau(lambda: _k['walltiles'](-YH, -YV, 0, ZK, .24, .16, 0, KA, FU, 1), WW, 0, 0, -90)      # rechts: y = -x_lokal
bau(lambda: _k['walltiles'](YV, -.95, 0, ZK, .24, .16, 0, KA, FU, 1), -WW, 0, 0, 90)
bau(lambda: _k['walltiles'](.15, YH, 0, ZK, .24, .16, 0, KA, FU, 1), -WW, 0, 0, 90)
TK = mat('#3f8f88', .5)
box(0, YH - .02, ZK, 2 * WW, .05, .09, TK, .012); box(WW - .02, -.7, ZK, .05, 4.6, .09, TK, .012)
for a, b in ((YV, -.95), (.15, YH)):
    box(-WW + .02, (a + b) / 2, ZK, .05, b - a, .09, TK, .012); box(-WW + .02, (a + b) / 2, 0, .05, b - a, .12, TK, .01)
box(0, YH - .02, 0, 2 * WW, .05, .12, TK, .01); box(WW - .02, -.7, 0, .05, 4.6, .12, TK, .01)
R = _k['quads']                                                                    # Zierband aus dunklen Kacheln
R([(-WW + .245 * i, 1.285, -WW + .245 * i + .115, 1.4) for i in range(22)], YH - .012, mat('#5fb3a6', .3), 'wall')

# ---------- Bank und Haken ----------
for i in range(4):
    box(.475, .87 + i * .122, .405, 3.65, .112, .045, HZ, .012)
for x in (-1.15, .0, 1.15, 2.1):
    for y in (.88, 1.24):
        box(x, y, 0, .06, .05, .4, STAHL, .01)
    box(x, 1.06, .36, .06, .44, .045, STAHL, .01); box(x, 1.06, .1, .045, .34, .035, STAHL, .01)
box(.5, YH - .035, 1.56, 3.6, .04, .14, HZ, .015)
HX = [-1.2 + i * .34 for i in range(11)]
for x in HX:
    tube([(x, YH - .05, 1.66), (x, YH - .13, 1.64), (x, YH - .15, 1.69)], .012, mat('#e2ab3c', .3, .7)); tube([(x, YH - .05, 1.6), (x, YH - .1, 1.57), (x, YH - .12, 1.6)], .011, mat('#e2ab3c', .3, .7))


def trikot(c, c2, nr=None):
    """Trikot am Haken, Haken im Ursprung, nach -y"""
    prism([(-.17, -.62), (.17, -.62), (.175, -.2), (.3, -.28), (.34, -.16), (.17, -.02), (.07, 0), (0, -.045), (-.07, 0), (-.17, -.02), (-.34, -.16), (-.3, -.28), (-.175, -.2)], .07, mat(c, .9, noise=.08), (0, 0, 0), bevel=.022)
    box(0, -.04, -.6, .33, .012, .05, mat(c2, .9), .003)
    for s in (-1, 1):
        o = box(s * .305, -.04, -.27, .13, .014, .035, mat(c2, .9), .003); o.rotation_euler = (0, s * .36, 0)


def beutel(c, c2):
    ball(0, 0, -.42, .2, mat(c, .95, noise=.1), (1, .55, 1.25), lumpy=.1); ball(0, 0, -.16, .075, mat(c, .95), (1, .7, .6)); cyl(0, 0, -.2, .06, .025, mat(c2, .8), bevel=.008)
    tube([(-.03, 0, -.13), (-.012, .0, .0), (.012, 0, .0), (.03, 0, -.13)], .008, mat(c2, .8)); box(0, -.115, -.5, .13, .02, .13, mat(c2, .9), .02)


def handtuch(c, c2):
    f = lambda u, v: (-.14 + .28 * u + .012 * math.sin(v * 5), -.02 - .035 * math.sin(u * 9.4) ** 2 * (1.2 - v), -.72 * (1 - v))
    tuch(f, 24, 16, mat(c, 1)); tuch(lambda u, v: tuple(a + b for a, b in zip(f(u, .1 + v * .1), (0, -.008, 0))), 24, 3, mat(c2, 1))


bau(lambda: trikot('#3faa58', '#fff6e6'), HX[0] + .1, YH - .17, 1.62)
bau(lambda: handtuch('#ffb52e', '#fff6e6'), HX[2] + .05, YH - .14, 1.6)
bau(lambda: beutel('#e8553c', '#ffd23e'), HX[4], YH - .2, 1.64)
bau(lambda: beutel('#3f7fd1', '#fff6e6'), HX[10], YH - .2, 1.64)
for x, c in ((-.9, '#e8553c'), (-.62, '#2f3550'), (.9, '#3f7fd1')):                    # Schuhe unter der Bank
    for s in (0, .115):
        ball(x + s, 1.12, .05, .075, mat(c, .6), (.62, 1.5, .68), sub=3); box(x + s, 1.12, .005, .085, .21, .02, '#fff6e6', .008)
box(1.75, 1.08, .08, .5, .3, .22, mat('#7a5bd0', .85), .05); box(1.75, .925, .13, .3, .02, .12, mat('#ffd23e', .85), .01); tube([(1.62, 1.08, .28), (1.64, 1.08, .37), (1.86, 1.08, .37), (1.88, 1.08, .28)], .014, '#4a3590')
cyl(-.05, 1.2, .455, .04, .19, mat('#5fc0e8', .2)); cyl(-.05, 1.2, .645, .022, .04, mat('#fff6e6', .5))

# ---------- Spinde hinten links ----------
for i, c in enumerate(('#e86a4a', '#ffbf3a', '#4fa8d8')):
    x = -2.38 + i * .36
    box(x, 1.33, .06, .345, .48, 1.72, mat(c, .5, noise=.04), .014)
    box(x, 1.082, .11, .3, .012, 1.62, mat(c, .45), .01)
    for k in range(4):
        box(x, 1.073, 1.5 + k * .045, .17, .006, .016, '#3a3f55', 0)
    box(x + .1, 1.066, .9, .022, .02, .11, mat('#d9dde6', .3, .6), .005)
box(-2.02, 1.33, 0, 1.06, .46, .06, '#3a3f55', .005)
ball(-2.3, 1.3, 1.9, .13, mat('#fff6e6', .5), sub=4); box(-1.88, 1.32, 1.78, .5, .34, .2, mat('#c98d55', wood=True), .02)
for a, b in ((0, 1), (1.3, .2), (2.5, .5), (-1.2, .4), (4, .7)):
    n = Vector((math.sin(a) * .8, -.75, b - .3)).normalized() * .118
    ball(-2.3 + n.x, 1.3 + n.y, 1.9 + n.z, .036, mat('#3a3f55', .5), (1, 1, 1), sub=2)

# ---------- rechts: Besen, Medizinball, Matten ----------
def besen(c, l=1.35):
    cyl(0, 0, .16, .016, l, HZ, seg=14); box(0, 0, .12, .34, .06, .06, mat(c, .6), .015)
    for i in range(11):
        o = box(-.15 + i * .03, 0, .0, .024, .055, .13, mat('#e9cf8c' if i % 2 else '#d9b96a', .95), .004)


for y, c, k in ((1.2, '#e8553c', -5), (.82, '#3f7fd1', 4), (.44, '#ffbf3a', -3)):
    bau(lambda: besen(c), 2.4, y, 0, 90 + k)
box(2.56, .82, 1.36, .05, 1.1, .07, HZ, .012)
MED = mat('#a8643a', .75, noise=.15, noise_scale=5)


def medizinball():
    ball(0, 0, .2, .2, MED, sub=5)
    for z in (-.09, 0, .09):                                                       # Leder in Bahnen, Naht oben (kein Basketball)
        r = math.sqrt(.04 - z * z)
        tube([(math.cos(t) * r, math.sin(t) * r, .2 + z) for t in [i / 40 * 6.283 for i in range(40)]], .004, mat('#7d4826', .8), True)
    for i in range(5):
        a = i * 1.257
        o = box(math.cos(a) * .198, math.sin(a) * .198, .2, .012, .1, .07, mat('#c07c4c', .8), .012, math.degrees(a)); o.location.z = .2 + .045 * (i % 2 * 2 - 1)
    cyl(0, 0, .388, .055, .014, mat('#c07c4c', .8), bevel=.005)


bau(medizinball, 2.12, .1, 0, 20)
for i, c in enumerate(('#3f7fd1', '#4fa8d8', '#3f7fd1')):
    box(2.1, -1.9, i * .15, .9, 1.7, .14, mat(c, .8), .04)
bau(lambda: picture(0, 0, 0, .75, .95, '#ffd98a', '#3faa58', frame='#c98748'), WW - .0, -1.0, 1.0, -90)

# ---------- links: Tuer, Verbandkasten, Ballnetz, Huetchen ----------
WS = mat('#fff6e6', .6)
for y in (-.9, .1):
    box(-WW - .06, y, 0, .3, .11, 2.09, WS, .014)
box(-WW - .06, -.4, 2.05, .3, 1.12, .12, WS, .014); box(-WW - .1, -.4, -.01, .3, .9, .03, mat('#b8763a', .6, wood=True), .005)


def blatt():
    c, c2, w = mat('#3f8f88', .55), mat('#57aaa2', .55), .87
    box(-w / 2, 0, .012, w, .05, 2.034, c, .012)
    for s in (-1, 1):
        box(-w / 2, s * .028, .2, w - .24, .012, .62, c2, .01); box(-w / 2, s * .028, 1.0, w - .24, .012, .82, c2, .01)
        tube([(-w + .07, 0, .98), (-w + .07, s * .075, .98), (-w + .19, s * .08, .98)], .014, mat('#e2ab3c', .3, .7)); box(-w + .07, s * .03, .88, .05, .012, .2, mat('#e2ab3c', .3, .7), .004)


bau(blatt, -WW + (.02 if OFFEN else -.03), .035, 0, 90 + (118 if OFFEN else 0))                    # Band bei y .035
bau(lambda: (box(0, -.05, 0, .42, .1, .34, mat('#fff6e6', .5), .03), box(0, -.106, .07, .07, .01, .2, '#e23b30', .004), box(0, -.1065, .135, .2, .01, .07, '#e23b30', .004)), -WW, .55, 1.45, 90)


def ballnetz():
    tube([(0, -.05, 1.75), (0, -.16, 1.72)], .014, STAHL)
    B_ = [(0, -.2, 1.12, '#fff6e6'), (.14, -.24, .93, '#e8553c'), (-.14, -.2, .92, '#ffbf3a'), (.02, -.3, .78, '#3f7fd1'), (0, -.16, .74, '#fff6e6')]
    for x, y, z, c in B_:
        ball(x, y, z, .115, mat(c, .5), sub=4)
    L = []
    for k in range(12):
        a = k / 12 * 6.283
        for d in (1, -1):
            L.append([(math.cos(a + d * t * 2.0) * r, -.22 + math.sin(a + d * t * 2.0) * r * .8, z) for t, r, z in [(i / 14, .29 * math.sin(max(.03, i / 14) * 2.75) ** .7 + .01, .6 + 1.1 * (i / 14)) for i in range(15)]])
    linien(L, .0045, mat('#3f8f88', .8))


bau(ballnetz, -WW, -2.1, 0, 90)
for i in range(4):
    cyl(-2.3, -1.35, .03 + i * .07, .12, .24, mat(('#ff7a2e', '#ffbf3a')[i % 2], .6), r2=.03, seg=24)
box(-2.3, -1.35, 0, .3, .3, .03, mat('#ff7a2e', .6), .01)
bau(lambda: picture(0, 0, 0, .6, .75, '#8fd0ff', '#ff8a5c', frame='#c98748'), -WW, -1.45, .98, 90)

# ---------- Decke, Melder ----------
for x, y in ((.6, -1.2), (0, .3)):
    cyl(x, y, H - .05, .24, .05, mat('#d9dde6', .4, .3), bevel=.01); L_ = ball(x, y, H - .05, .2, mat('#fffbea' if HELL else '#5a6aa8', .5, emit=2.2 if HELL else .1), (1, 1, .5), sub=4); L_.visible_shadow = False


def melder():
    box(0, -.03, -.06, .11, .06, .12, mat('#fff6e6', .5), .02); ball(0, -.06, -.02, .036, mat('#c9d6e6', .3), (1, .7, 1), sub=3); ball(.03, -.064, .04, .008, mat('#ff3b30', emit=4), sub=2)


bau(melder, .95, YH - .02, 2.2); box(.3, .3, H - .06, .12, .12, .06, mat('#fff6e6', .5), .02); ball(.3, .3, H - .065, .035, mat('#c9d6e6', .3), sub=3)


# ---------- draussen vor der offenen Tuer ----------
def draussen():
    box(-6.3, -.8, -.2, .1, 14, 7, verlauf([(.0, '#bfe6ff'), (.25, '#9ad4ff'), (.8, '#5fb0f2')], 1.0), 0)
    box(-4.7, -.8, -.12, 4.0, 12, .1, mat('#7cc552', .95, noise=.2, noise_scale=1.5, emit=.35), 0)
    for i in range(9):
        ball(-5.5, -5.5 + i * 1.15, .45, .75, mat(('#5aa83c', '#4f9e35')[i % 2], .9, noise=.3, noise_scale=3, bump=.5, emit=.35), lumpy=.25)
    for i in range(16):
        y = -2.6 + i * .2
        prism([(-.07, 0), (.07, 0), (.07, .7), (0, .8), (-.07, .7)], .03, mat('#fffaf0', .7, emit=.35), (-4.4, y, 0), (0, 0, 90))
    box(-4.38, -1.1, .25, .03, 3.4, .08, mat('#fffaf0', .7, emit=.35), 0); box(-4.38, -1.1, .55, .03, 3.4, .08, mat('#fffaf0', .7, emit=.35), 0)


if OFFEN:
    ohne_schatten(neu(draussen))

# ---------- Licht ----------
if HELL:
    bl._world('#fff8ee', '#fff8ee', .55)
    area(.6, -1.2, 2.45, .5, 84, '#fff6e6'); area(0, .3, 2.45, .6, 34, '#fff6e6')
    for o in (dk, gw):
        o.visible_shadow = False
    EXP = .12
else:
    bl._world('#4258b8', '#4258b8', .42)
    area(-1.2, -1.6, 2.5, 2.2, 24, '#7f98ff')
    for o in (dk, gw):
        o.visible_shadow = False
    EXP = .0 if OFFEN else .4
    if OFFEN:                                                                       # Sonnenkeil durch die Tuer
        q = bpy.data.lights.new('tuer', 'AREA'); q.energy, q.color, q.shape, q.size, q.size_y = 95, rgb('#ffe2a6')[:3], 'RECTANGLE', .8, 1.9
        o = bpy.data.objects.new('tuer', q); o.location = (-3.3, -.75, 1.45); o.rotation_euler = Vector((1, .2, -.42)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
    else:                                                                           # schmaler Lichtspalt unter der Tuer
        box(-WW + .03, -.4, .003, .03, .84, .012, mat('#ffe2a6', emit=3), 0)
camera((-1.7, -2.6, 1.55), (.3, 1.2, .95), 27)
render('e9_umkleide', 'a', {'du': (.35, 1.05, 0), 'ente': (1.25, 1.1, .45), 'brandt': (-2.0, -.6, 0), 'papa': (-.7, .7, 0), 'tuer': (-2.6, -.4, 0), 'medizinball': (2.12, .1, 0), 'melder': (.95, 1.5, 2.2), 'lampe': (.6, -1.2, 2.3)}, exposure=EXP)
