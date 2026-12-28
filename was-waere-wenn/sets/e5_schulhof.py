"""Folge 5: Schulhof vor der gelben Schule. Zustand = erster Buchstabe der Fahrt:
f Winterfest, blaue Stunde | s Sturm (Ketten gerissen, halbe Buden dunkel, Tisch ohne Laken) | m Morgen danach (Schnee bis zur halben Tuer, Graben 1 m breit).
Front y 0, Tuer Mitte (0, 0), Absatz z .45, drei Stufen (y -.95, -1.25, -1.55). Klassenfenster rechts daneben (x 3.1 und 5.0).
Punschtisch (1.5, -4.8), Platte z .85, Mitte frei fuer den Topf (Requisite). In f liegt das Laken mit der braunen Hand darauf (nach vorn)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from bl import *
from bl import _world, _sun
from e5_winter import *
from e5_winter import _netz as netz_
ZU = zustand('fsm')
FEST, STURM, MORGEN = ZU == 'f', ZU == 's', ZU == 'm'
SCHNEE[0] = {'f': '#e2e4fb', 's': '#d5dcf6', 'm': '#f0f0fb'}[ZU]
F = 'Baloo2-ExtraBold.ttf'
reset()
R_ = random.Random(8)
holz, holz2 = mat('#b87442', .8, wood=True), mat('#8c5430', .85, wood=True)
WEISS = mat('#fff8ee', .6)


# ---------- Boden: festgetretener Schnee, faellt nach links vorn etwas ab ----------
def g(x, y):
    a, b = min(1, max(0, (-x - 2.6) / 7)), min(1, max(0, (-y - 3.6) / 8))
    return -.38 * a * b


def hoch(x, y):
    """Schneehoehe ueber g"""
    tritt = .018 * rausch(x, y, 5.5) + .012 * rausch(x, y, 11, 8)
    rand_ = max(0, abs(x) - 9.5) * .10 + max(0, -y - 13.0) * .15
    z = -.022 + tritt + min(.5, rand_) + .05 * max(0, rausch(x, y, .45, 5)) * min(1, max(0, (abs(x) - 4) / 3))
    if STURM:
        z += .10 * max(0, rausch(x * .5, y * 1.6, .8, 3)) * min(1, max(0, (math.hypot(x + .5, y + 6.2) - 3.6) / 2))
    if MORGEN:
        wehe = 1.18 * math.exp(-max(0, -y - .3) / 1.5) + .50 + .13 * rausch(x, y, .5, 6) + .05 * rausch(x, y, 1.7, 9)
        gb = abs(x - .10 * math.sin(y * 1.3)) - .54 - .46 * min(1, max(0, (y + 1.9) / .5)) - .04 * rausch(x, y, 3)               # Graben
        t = min(1, max(0, gb / .24))
        # Platz, auf dem Jule steht: am Grabenende freigeschaufelt
        pl = math.hypot((x - .1) / 1.55, (y + 4.6) / 1.2) - 1 - .06 * rausch(x, y, 2)
        t = min(t, min(1, max(0, pl / .28)))
        if y < -5.4:                                                                      # Trampelpfad zur Strasse
            t = min(t, max(.0, min(1, (abs(x - .3 - (y + 5.4) * -.16) - .3) / .35)) * .75 + .25 * (1 if pl > 0 else 0))
        z = z * .4 + wehe * (1 - (1 - t) ** 2) ** .6 + .16 * math.exp(-((gb - .42) / .18) ** 2) * (1 if t > .9 else 0)
    return z


feld(-26, -17, -7.5, .8, lambda x, y: g(x, y) + hoch(x, y), .16)
feld(-7.5, -13.5, 7.5, .36, lambda x, y: g(x, y) + hoch(x, y), .05)
feld(7.5, -17, 26, .8, lambda x, y: g(x, y) + hoch(x, y), .16)
feld(-7.5, -17, 7.5, -13.5, lambda x, y: g(x, y) + hoch(x, y), .12)
feld(-70, -90, 70, -16.8, lambda x, y: .1 + (g(x, -17) if y > -22 else 0) + .12 * rausch(x, y, .2), 2.0)
feld(-70, .6, 70, 90, lambda x, y: .2 + .2 * rausch(x, y, .2), 2.2)
for s in (-1, 1):
    feld(min(s * 25, s * 70), -18, max(s * 25, s * 70), 2, lambda x, y: .9 + (g(-26, y) if x < 0 else 0) + .2 * rausch(x, y, .2), 1.6)
# Spuren im Schnee
if not MORGEN:
    dun = mat('#b9bde6' if FEST else '#a4aeda', 1)
    for (x0, y0, x1, y1) in ((-.2, -2.0, .1, -12.5), (-3.2, -4.6, 1.0, -6.0), (-4.6, -7.6, 3.0, -9.4), (3.4, -3.4, 5.6, -11), (-2.6, -2.6, -1.0, -8.0)):
        n = int(math.hypot(x1 - x0, y1 - y0) / .34)
        w = math.atan2(y1 - y0, x1 - x0)
        for i in range(n):
            t, q = i / n, (-1) ** i * .1
            x, y = x0 + (x1 - x0) * t - math.sin(w) * q + R_.uniform(-.05, .05), y0 + (y1 - y0) * t + math.cos(w) * q
            o = ball(x, y, g(x, y) + hoch(x, y) - .001, 1, dun, scale=(.125, .055, .012), sub=2); o.rotation_euler.z = w + R_.uniform(-.2, .2)

# ---------- Schule ----------
gelb, ora, rot_ = mat('#ffd58a', noise=.05), mat('#f2a65a', noise=.05), mat('#cf5638', .85, noise=.25, noise_scale=6)
sock = mat('#c9764a', noise=.12)
FY, TB, TH = .32, 2.15, 8.1                                   # Fluegelfront y, halbe Turmbreite, Turmhoehe
HW = 6.3
for s in (-1, 1):
    x0, x1 = s * TB, s * 11.6
    box((x0 + x1) / 2, FY + 4, 0, abs(x1 - x0), 8, HW, gelb, .02)
    box((x0 + x1) / 2, FY - .03, 0, abs(x1 - x0) + .06, .1, .72, sock, .02)
    box((x0 + x1) / 2, FY - .04, 3.42, abs(x1 - x0) + .04, .12, .16, WEISS, .02)
    wulst(min(x0, x1), FY - .06, max(x0, x1), FY - .06, 3.59, .055)
    box((x0 + x1) / 2, FY - .1, HW - .16, abs(x1 - x0) + .3, .32, .22, WEISS, .03)
# Walmdach mit Schnee
def dach(m, z, k=0.0):
    a, b, h = 12.2 + k, 4.75 + k, 2.7
    V = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a + 3.8, 0, h), (a - 3.8, 0, h), (-a, -b, -.2), (a, -b, -.2), (a, b, -.2), (-a, b, -.2)]
    o = netz_(V, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (6, 7, 1, 0), (7, 8, 2, 1), (8, 9, 3, 2), (9, 6, 0, 3), (9, 8, 7, 6)], m, False)
    o.location = (0, FY + 4, z)
    return o
dach(rot_, HW + .1)
o = dach(schnee(), HW + .36, -.05); bv = o.modifiers.new('b', 'BEVEL'); bv.width, bv.segments = .13, 4
for p in o.data.polygons:
    p.use_smooth = True
zapfen(-12, FY - .72, -TB - .2, FY - .72, HW + .12, 34, (.12, .5), .035); zapfen(TB + .2, FY - .72, 12, FY - .72, HW + .12, 34, (.12, .5), .035)
# Turm mit Tuer, Schild, Uhr
box(0, 2.0, 0, TB * 2, 4.0, TH, ora, .03)
box(0, .02, 0, TB * 2 + .08, .1, .45, sock, .02)
prism([(-2.5, 0), (2.5, 0), (0, 2.0)], 4.6, rot_, (0, 2.0, TH))
for s in (-1, 1):
    o = box(0, 0, 0, 3.28, 4.7, .24, schnee(), .1); o.location, o.rotation_euler = (s * 1.28, 2.0, TH + 1.18), (0, s * math.atan2(2.0, 2.5), 0)
ball(0, 2.0, TH + 2.12, 1, schnee(), scale=(.3, 2.4, .16), sub=4)
box(0, -.09, 3.42, 3.7, .12, .86, '#2f6fd6', .04); text('SCHULE', 0, -.16, 3.84, .74, '#ffffff', extrude=.01, font=F); wulst(-1.8, -.09, 1.8, -.09, 4.3, .07)
cyl(0, -.05, 5.6, .84, .16, WEISS, rot=(90, 0, 0)).location.z = 5.75
cyl(0, -.13, 5.6, .72, .06, mat('#fff3cf', emit=.0 if MORGEN else .45), rot=(90, 0, 0)).location.z = 5.75
for i in range(12):
    a = i * math.pi / 6; box(math.sin(a) * .6, -.165, 5.75 + math.cos(a) * .6 - .03, .05, .02, .06, '#2a2f4a', 0)
stunde = {'f': 17 + 1 / 3, 's': 18 + 1 / 3, 'm': 9.05}[ZU]
for L, d, w in ((.36, .07, stunde / 12), (.55, .045, stunde % 1)):
    a = w * 2 * math.pi
    o = box(0, 0, 0, d, .02, L, '#2a2f4a', .005); o.location, o.rotation_euler = (math.sin(a) * L / 2, -.18, 5.75 + math.cos(a) * L / 2), (0, a, 0)
for s in (-1, 1):                                              # kleine Turmfenster
    box(s * 1.45, -.02, 5.2, .62, .1, 1.1, WEISS, .02); box(s * 1.45, -.05, 5.27, .48, .08, .96, mat('#ffe1a0', .2, emit=1.0) if FEST else mat('#7f9fd0' if MORGEN else '#2b3a70', .15, emit=.1), 0)
# Tuer
tm, tm2 = mat('#3f8f88', .55), mat('#57aaa2', .55)
box(0, -.02, .45, 2.06, .14, 2.62, WEISS, .03)
gl = mat('#ffe1a0', .2, emit=1.3) if FEST else mat('#a9d3ee' if MORGEN else '#33447e', .12, emit=.12)


def fluegel():
    """Tuerblatt .88 x 2.3, Angel im Ursprung, Aussenseite -y"""
    box(.44, 0, 0, .87, .07, 2.3, tm, .015)
    box(.44, -.035, .12, .66, .03, .78, tm2, .012)
    box(.44, -.035, 1.08, .6, .03, 1.02, tm2, .012); box(.44, -.045, 1.13, .5, .03, .92, gl, 0); box(.44, -.062, 1.57, .5, .02, .035, tm2, 0)
    tube([(.8, -.09, .92), (.8, -.09, 1.32)], .018, mat('#e9c46a', .25, .7))


if MORGEN:
    box(0, -.07, .47, 1.8, .062, 2.34, mat('#ffcf8a', 1, emit=.35), 0)     # Flur dahinter, warm
    box(.3, -.103, .5, .55, .006, 1.75, mat('#e8b070', emit=.3), 0)
    stelle(fluegel, -.89, -.08, .5, 0)
    stelle(lambda: stelle(fluegel, -.88, 0, 0, 0), .89, -.08, .5, 58)         # rechter Fluegel steht einen Spalt offen
else:
    for s in (-1, 1):
        stelle(lambda: stelle(fluegel, 0 if s < 0 else -.88), s * .89, -.08, .5, 0)
# Vordach mit Schnee
box(0, -.62, 3.16, 2.7, 1.3, .12, mat('#fff8ee', .6), .03); decke(-1.35, -1.27, 1.35, .0, 3.28, .2)
for s in (-1, 1):
    tube([(s * 1.2, -.02, 2.7), (s * 1.2, -1.15, 3.14)], .035, '#5a617c')
zapfen(-1.25, -1.24, 1.25, -1.24, 3.17, 11, (.08, .26))
ball(0, -.55, 3.08, .11, mat('#fff0c0', emit=5 if FEST else (.0 if STURM else .1)), sub=3)
# drei Stufen
st = mat('#b9b4c4', .9, noise=.12)
for i, (y, z) in enumerate(((-1.55, .15), (-1.25, .30), (-.95, .45))):
    box(0, y / 2, 0, 2.7, -y, z, st, .02)
for s in (-1, 1):
    if not MORGEN:
        for (y0, y1, z) in ((-.93, -.1, .45), (-1.24, -.97, .3), (-1.54, -1.27, .15)):
            decke(min(s * .75, s * 1.33), y0, max(s * .75, s * 1.33), y1, z, .05)
    tube([(s * 1.28, -.05, 1.3), (s * 1.28, -.9, 1.3), (s * 1.28, -1.7, .85)], .025, '#5a617c')
    for y, z0, z1 in ((-.9, .45, 1.3), (-1.65, .0, .9)):
        cyl(s * 1.28, y, z0, .022, z1 - z0, '#5a617c')


# Fenster
def fenster_(x, z, w=1.35, h=1.45, art='zu', bunt=False):
    warm = FEST and R_.random() < .8
    box(x, FY - .03, z - .06, w + .18, .12, h + .12, WEISS, .02)
    if art != 'loch':
        gm = {'zu': mat(('#ffdf9a', '#ffd07a', '#ffe8b8')[int(abs(x * 3)) % 3], .2, emit=1.1) if warm else mat({'f': '#4a5fa8', 's': '#26346a', 'm': '#8fb4e0'}[ZU], .12, emit=.1), 'eis': mat('#cfe6fb', .4, emit=.3, noise=.15, noise_scale=5)}[art]
        box(x, FY - .06, z, w, .1, h, gm, 0)
        box(x, FY - .12, z, .05, .04, h, WEISS, 0); box(x, FY - .12, z + h * .62, w, .04, .05, WEISS, 0)
    else:
        box(x, FY - .06, z, w, .1, h, mat('#3a3a58' if not MORGEN else '#6d6a86', 1), 0)
        for s, q in ((-1, .5), (1, .36), (-1, .2), (1, .7)):
            netz_([(x + s * w / 2, FY - .125, z + q * h), (x + s * (w / 2 - .26), FY - .125, z + q * h + .05), (x + s * w / 2, FY - .125, z + q * h + .3)], [(0, 1, 2)], mat('#cfe8f6', .1, emit=.2), False)
    box(x, FY - .16, z - .12, w + .3, .3, .07, WEISS, .015); wulst(x - w / 2 - .1, FY - .2, x + w / 2 + .1, FY - .2, z - .05, .05 if not MORGEN else .08)
    if bunt and art == 'zu':
        for i in range(3):
            c = ('#ff7f9f', '#5fc0d8', '#ffd23e')[i]
            for a in range(3):
                o = box(0, 0, 0, .025, .01, .24, mat(c if not warm else ('#ff6a4a', '#3f9fd8', '#ffffff')[i], .8, emit=.0 if not warm else .5), 0); o.location, o.rotation_euler = (x - .42 + i * .42, FY - .125, z + .55 + .12 * (i % 2)), (0, a * 1.047, 0)


for x in (3.1, 5.0, 6.9, 8.8, 10.6):
    fenster_(x, 1.3, art='zu' if not MORGEN or x > 5.1 else ('loch' if x < 4 else 'eis'), bunt=x < 7.5)
    fenster_(x, 4.1)
    fenster_(-x, 1.3, bunt=x in (5.0, 8.8)); fenster_(-x, 4.1)
# Turnhalle links hinten, Haeuser rundherum
tk = neu(lambda: (box(-19, 6, 0, 9, 8, 4.4, mat('#8fc7d8', noise=.06), .06), box(-19, 6, 4.4, 9.5, 8.5, .35, '#e9f1f2', .08), decke(-23.7, 1.8, -14.3, 10.2, 4.75, .32, res=.25),
                  [box(-22.2 + i * 2.1, 1.96, 2.3, 1.7, .1, 1.3, mat('#ffe3a8' if FEST else '#a9c8ec', .15, emit=.7 if FEST else .15), .03) for i in range(4)]))
LIT = 1 if FEST else 0
for x, y, w, d, h, wa, ro, rt in ((-25, -4.5, 7, 6, 4.8, '#f7b59a', '#a9483a', 90), (-26, -13.5, 7, 6, 5, '#bfe0d4', '#d1573a', 90), (17.5, -4.5, 7, 6, 4.8, '#bfe0d4', '#b3533a', -90), (18.5, -13, 7, 6, 5, '#f7b59a', '#a9483a', -90),
                                 (-19, -23.5, 7, 6, 4.8, '#fbe3b8', '#8f4a5a', 180), (-10.5, -24, 7, 6, 5, '#a9d8d0', '#c65a3a', 180), (-2, -23.5, 7, 6, 4.8, '#f2b8a0', '#a8482f', 180), (6.5, -24, 7, 6, 5, '#ffe09a', '#b3533a', 180), (15, -24.5, 7, 6, 4.8, '#c9cdf0', '#a8482f', 180)):
    if rt == 180:                                              # house() kann nur 0 und +-90: gespiegelt aufstellen
        for q in neu(winterhaus, -x, -y, w, d, h, wa, ro, 0, lit=LIT):
            q.matrix_basis = Matrix.Rotation(math.pi, 4, 'Z') @ q.matrix_basis
    else:
        winterhaus(x, y, w, d, h, wa, ro, rt, lit=LIT)
# Zaun mit Schneehaube, Hecke
zm = mat('#c98548', .8, wood=True)
for x0, x1 in ((-14.6, -1.6), (1.8, 13.4)):
    yz = -14.4
    n = int((x1 - x0) / .26)
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n; z = g(x, yz)
        box(x, yz, z + .05, .13, .035, .95, zm, .01); ball(x, yz, z + 1.02, .085, schnee(), scale=(1.1, .8, .7), sub=2)
    for q in (.3, .75):
        for a, b in ((x0, (x0 + x1) / 2), ((x0 + x1) / 2, x1)):
            tube([(a, yz + .05, g(a, yz) + q), (b, yz + .05, g(b, yz) + q)], .03, zm)
for x in (-1.6, 1.8):
    box(x, -14.4, -.1, .34, .34, 1.35, mat('#c9764a', noise=.15), .03); ball(x, -14.4, 1.27, .25, schnee(), scale=(1, 1, .6), sub=3)
SCH = schnee()
for x, y, h, sd in ((11.2, -3.4, 5.4, 1), (12.8, -9.8, 5.2, 2), (-12.6, -10.6, 5.4, 3), (-13.4, -2.4, 5.6, 4), (-7.2, -17.4, 5.2, 5), (4.6, -17.6, 5.4, 6)):
    kahl(x, y, h, 1.1, seed=sd, z=g(x, y))
for x, y, h in ((9.4, -1.6, 2.8), (-10.8, -.9, 3.2), (-15.2, -7.0, 3.6), (10.4, -12.4, 3.2), (-11.0, -13.0, 2.6)):
    tanne(x, y, h, 1.1, z=g(x, y))
if MORGEN:                                                     # der Ast im Klassenfenster
    am = mat('#6f4c36', .9, noise=.35, noise_scale=7)
    P = [(4.9, -2.1, 3.9), (4.3, -1.3, 3.1), (3.6, -.4, 2.45), (3.1, .3, 2.1)]
    rohr(P, .13, .09, am); rohr([(a, b, c + .09) for a, b, c in P], .1, .06, schnee())
    for Q in ([(4.6, -1.7, 3.5), (5.2, -1.3, 4.0), (5.5, -1.2, 4.6)], [(4.3, -1.3, 3.1), (3.9, -1.9, 3.3), (3.5, -2.2, 3.8)], [(4.8, -2.0, 3.7), (4.6, -2.8, 4.1), (4.7, -3.2, 4.6)]):
        rohr(Q, .05, .018, am, 7); rohr([(a, b, c + .04) for a, b, c in Q], .04, .012, schnee(), 6)


# ---------- Buden ----------
def bude(c1, c2, name, ware, an=True, dachweg=False):
    def f():
        W, D, H = 2.1, 1.5, 2.15
        for i in range(10):
            box(-W / 2 + (i + .5) * W / 10, -D / 2, 0, W / 10 - .01, .06, .92, mat(('#b87442', '#a96838', '#c6824c')[i % 3], .8, wood=True), .008)
            box(-W / 2 + (i + .5) * W / 10, D / 2, 0, W / 10 - .01, .06, H, mat(('#a96838', '#b87442', '#9c5f33')[i % 3], .8, wood=True), .008)
        for s in (-1, 1):
            for i in range(7):
                box(s * W / 2, -D / 2 + (i + .5) * D / 7, 0, .06, D / 7 - .01, H if i > 1 else (.92 if i == 0 else 1.2), mat(('#a96838', '#b87442')[i % 2], .8, wood=True), .008)
            box(s * W / 2, -D / 2, 0, .1, .1, H, holz2, .012)
        box(0, -D / 2 - .06, .92, W + .16, .5, .06, mat('#dca868', .6, wood=True), .015)
        box(0, -D / 2 - .02, 2.0, W + .1, .1, .36, holz2, .02); box(0, -D / 2 - .08, 2.03, W * .92, .04, .3, c1, .02)
        text(name, 0, -D / 2 - .105, 2.18, .2 if len(name) > 8 else .24, c2, extrude=.006, font=F)
        if not dachweg:
            for s in (-1, 1):
                o = box(0, 0, 0, W + .5, 1.18, .07, rot_, .015); o.location, o.rotation_euler = (0, s * .5, 2.62), (math.radians(-s * 27), 0, 0)
                o = box(0, 0, 0, W + .46, 1.14, .2, schnee(), .085); o.location, o.rotation_euler = (0, s * .55, 2.75), (math.radians(-s * 27), 0, 0)
            zapfen(-W / 2 - .2, -1.03, W / 2 + .2, -1.03, 2.36, 9, (.06, .2), .018)
            for s in (-1, 1):
                prism([(-.62, 0), (.62, 0), (0, .34)], .05, holz2, (s * (W / 2), 0, 2.38), (0, 0, 90))
            n = 13
            for i in range(n):                                  # kurzer Lichterbehang an der Traufe
                x = -W / 2 - .1 + i * (W + .2) / (n - 1)
                ball(x, -1.0, 2.33 - .05 * math.sin(i * 1.7) ** 2, .035, mat(('#ffc24a', '#ff6a45', '#6fd06a', '#ff7fc0')[i % 4], .4, emit=1.9 if an else .05), sub=2)
        ware(W, D)
        box(0, D / 2 - .12, 1.3, W * .84, .2, .04, holz, .008)
        for i in range(8):
            c = ('#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c')[i % 4]
            cyl(-.75 + i * .215, D / 2 - .13, 1.34, .06, .16 + .05 * (i % 3), mat(c, .5), seg=14)
        if an:
            ball(0, .1, 2.12, .07, mat('#fff0c0', emit=6), sub=2)
    return f


def w_lebkuchen(W, D):
    for i in range(5):
        x = -.8 + i * .4
        prism([(0, -.17), (.17, .04), (.15, .14), (.06, .16), (0, .1), (-.06, .16), (-.15, .14), (-.17, .04)], .035, mat('#8a4a24', .8), (x, -D / 2 + .02, 1.72 - .04 * (i % 2)))
        tube([(x, -D / 2 + .02, 1.86), (x, -D / 2 + .02, 2.02)], .008, '#e8553c')
        tube([(x + dx, -D / 2 - .003, 1.73 - .04 * (i % 2) + dz) for dx, dz in ((0, -.11), (.11, .04), (.06, .1), (0, .05), (-.06, .1), (-.11, .04))], .009, ('#ffffff', '#ffb7d0', '#ffe28a')[i % 3], True)
    for i in range(3):
        box(-.6 + i * .6, -D / 2 - .06, .98, .4, .28, .05, mat('#fff3dc'), .015)
        for k in range(4):
            cyl(-.72 + i * .6 + k * .08, -D / 2 - .06, 1.03, .06, .03, mat(('#8a4a24', '#d99a5c')[k % 2]), seg=14)


def w_waffeln(W, D):
    for i in range(3):
        box(-.62 + i * .62, -D / 2 - .05, .98, .42, .3, .035, mat('#e9edf5', .4), .01)
        for k in range(3):
            cyl(-.72 + i * .62 + k * .1, -D / 2 - .05, 1.015 + k * .012, .1, .028, mat('#e2a552', .8, noise=.25, noise_scale=30), seg=18)
    cyl(.05, .1, .98, .15, .1, mat('#3b3f55', .4, .4))


def w_mandeln(W, D):
    cyl(-.5, -D / 2 + .05, .98, .27, .16, mat('#d88a3a', .3, .7), r2=.32)
    ball(-.5, -D / 2 + .05, 1.12, .27, mat('#8a4a24', .7, noise=.5, noise_scale=20), scale=(1, 1, .3), lumpy=.5, sub=4)
    for i in range(6):
        cyl(.1 + i * .14, -D / 2 - .05 + .12 * (i % 2), .98, .02, .2, mat(('#fff2dc', '#e8553c')[i % 2]), r2=.065, seg=14)
        ball(.1 + i * .14, -D / 2 - .05 + .12 * (i % 2), 1.18, .055, mat('#8a4a24'), lumpy=.4, sub=2)


BU = [(-6.0, -3.0, 52, bude('#e8483c', '#fff2dc', 'LEBKUCHEN', w_lebkuchen, FEST)), (-4.0, -4.4 + 1.35, 24, bude('#2f6fd6', '#fff2dc', 'GLÜHWEIN', w_waffeln, not MORGEN)), (-6.4, -6.4, 80, bude('#ffb52e', '#7a2f16', 'MANDELN', w_mandeln, FEST))]
for i, (x, y, w, f) in enumerate(BU):
    z = g(x, y) + .02
    if not MORGEN:
        stelle(f, x, y, z, w)
        for k in range(3):
            a = math.radians(w)
            haufen(x + math.cos(a) * (-1.1 + k * 1.1) - math.sin(a) * .85, y + math.sin(a) * (-1.1 + k * 1.1) + math.cos(a) * .85, z - .05, .7, .35, .3 if FEST else .6)
    else:                                                      # umgeweht, halb im Schnee
        stelle(f, x + (-1.2, -.9, -.4)[i], y + (.6, -.9, -.6)[i], z + (.55, .1, .75)[i], w + (12, -14, 25)[i], 1, ((74, 0, 0), (0, -17, 0), (-68, 14, 0))[i])
if FEST:
    for x, y, w, f in BU:
        a = math.radians(w)
        point(x + math.sin(a) * .35, y - math.cos(a) * .35, 1.95 + g(x, y), 34, '#ffc070', .12)
elif STURM:
    point(-4.0 + .14, -3.05 - .32, 1.95, 30, '#ffc070', .12)

# ---------- Laternen, Lichterketten ----------
def laterne_(x, y, an):
    z = g(x, y); c = '#3a4166'
    cyl(x, y, z - .05, .16, .3, c, r2=.08); cyl(x, y, z, .055, 3.2, c); box(x, y, z + 3.2, .34, .34, .05, c, .01)
    for s in (-1, 1):
        for q in (-1, 1):
            cyl(x + s * .14, y + q * .14, z + 3.25, .014, .4, c, seg=6)
    ball(x, y, z + 3.43, .12, mat('#fff0c0', emit=9 if an else .1), sub=3)
    cyl(x, y, z + 3.65, .27, .16, c, r2=.05, seg=8); ball(x, y, z + 3.74, .2, schnee(), scale=(1.1, 1.1, .55), sub=3)
    if an:
        point(x, y, z + 3.4, 42, '#ffc27a', .15)
laterne_(-2.6, -1.5, FEST or MORGEN and False); laterne_(4.5, -4.7, not MORGEN)

bunt = [mat(c, .4, emit=e) for e in ((1.9,) if not MORGEN else (.15,)) for c in ('#ffc24a', '#ff6a45', '#6fd06a', '#ff7fc0', '#5fb8ff')]
aus = mat('#8f94ad', .3)


def kette(p, q, haengt=.7, an=lambda t: True, n=None):
    L = math.dist(p, q); n = n or int(L / .42)
    pt = lambda t: tuple(p[k] + (q[k] - p[k]) * t - (haengt * 4 * t * (1 - t) if k == 2 else 0) for k in range(3))
    tube([pt(i / 24) for i in range(25)], .012, '#3a4166')
    for i in range(1, n):
        x, y, z = pt(i / n)
        ball(x, y, z - .075, .062, bunt[i % 5] if an(i / n) else aus, scale=(1, 1, 1.25), sub=2); cyl(x, y, z - .035, .025, .05, '#3a4166', seg=7)


def riss(P, an):
    """gerissene Kette: liegt am Ende im Schnee"""
    tube(P, .012, '#3a4166')
    for i in range(len(P) - 1):
        for t in (.25, .75):
            x, y, z = (P[i][k] + (P[i + 1][k] - P[i][k]) * t for k in range(3))
            ball(x, y, z - .05, .06, bunt[(i * 2 + int(t * 2)) % 5] if an(i) else aus, scale=(1, 1, 1.25), sub=2)


MA = [(6.0, -9.6), (-7.6, -9.4)]                               # zwei Masten vorn
for x, y in MA:
    cyl(x, y, g(x, y), .05, 3.9, holz2); ball(x, y, g(x, y) + 3.92, .1, schnee(), scale=(1, 1, .7), sub=2)
TL, TR = (-2.05, -.05, 4.75), (2.05, -.05, 4.75)
ML, MR = (-7.6, -9.4, 3.5), (6.0, -9.6, 3.8)
if FEST:
    kette(TL, ML, 1.0); kette(TR, MR, 1.0); kette(TR, (4.5, -4.7, 3.6), .5); kette((4.5, -4.7, 3.6), MR, .35); kette((-9.4, FY - .1, 5.0), TL, .7); kette(TR, (9.4, FY - .1, 5.0), .7)
else:
    an = (lambda t: False) if MORGEN else (lambda t: t < .42)
    zg = lambda x, y, d=.05: g(x, y) + max(0, hoch(x, y)) + d
    riss([TL, (-2.4, -.5, 3.6), (-2.7, -1.0, 2.5), (-2.9, -1.4, 1.5), (-3.0, -1.7, max(zg(-3, -1.7), .7)), (-2.9, -2.1, zg(-2.9, -2.1)), (-2.4, -2.6, zg(-2.4, -2.6)), (-1.9, -2.5, zg(-1.9, -2.5))], lambda i: STURM and i < 3)
    riss([MR, (5.6, -9.2, 3.0), (5.1, -8.7, 2.0), (4.7, -8.3, 1.1), (4.4, -8.0, zg(4.4, -8.0)), (3.9, -7.9, zg(3.9, -7.9)), (3.5, -8.2, zg(3.5, -8.2)), (3.0, -8.2, zg(3.0, -8.2))], lambda i: False)
    kette(TR, (9.4, FY - .1, 5.0), .7, an); riss([(-9.4, FY - .1, 5.0), (-9.0, .0, 4.0), (-8.7, -.2, 3.0), (-8.6, -.3, 2.2)], lambda i: STURM)

# ---------- Punschtisch ----------
def tisch(tuch):
    for s in (-1, 1):
        tube([(s * .7, -.28, .01), (s * .7, .28, .8)], .025, holz2); tube([(s * .7, .28, .01), (s * .7, -.28, .8)], .025, holz2)
    box(0, 0, .79, 1.8, .74, .055, holz, .012)
    if tuch:
        n, m = 66, 34                                          # das Laken: faellt vorn und an den Seiten, ein Zipfel laenger
        V = []
        for j in range(m + 1):
            for i in range(n + 1):
                u, v = -1.32 + 2.64 * i / n, -.92 + 1.42 * j / m
                x, y = max(-.92, min(.92, u)), max(-.39, min(.39, v))
                dx, dy = abs(u) - abs(x), abs(v) - abs(y)
                z = .852 - max(dx, dy) - .4 * min(dx, dy)
                fa = min(1, max(dx, dy) / .2)
                y2 = y + (-1 if v < 0 else 1) * fa * (.035 + .028 * math.sin(u * 13 + 1) + .012 * math.sin(u * 29)) if dy > 0 else y
                x2 = x + (1 if u > 0 else -1) * fa * (.035 + .025 * math.sin(v * 15)) if dx > 0 else x
                V.append((x2, y2, max(.02, z)))
        netz_(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], mat('#fdfbf6', .95, noise=.03))
        hb = mat('#9a5a2c', 1)                                 # die braune Hand, fuenf Finger, nach vorn
        hx, hz = -.32, .56
        yf = lambda x: -.39 - (.035 + .028 * math.sin(x * 13 + 1) + .012 * math.sin(x * 29)) - .004
        for px, pz, rx, rz, w in [(0, 0, .062, .068, 0)] + [(-.062, .015, .02, .05, 48)] + [(-.045 + i * .031, .1 + (0, .018, .014, -.012)[i], .0165, .062, (-10, -3, 4, 13)[i] * -1) for i in range(4)]:
            V = [(0, 0, 0)] + [(rx * math.cos(a / 18 * 6.283), 0, rz * math.sin(a / 18 * 6.283)) for a in range(18)]
            c, s = math.cos(math.radians(w)), math.sin(math.radians(w))
            V = [(hx + px + x * c - z * s, 0, hz + pz + x * s + z * c) for x, _, z in V]
            netz_([(x, yf(x) - .004, z) for x, _, z in V], [(0, 1 + a, 1 + (a + 1) % 18) for a in range(18)], hb, False)
    for i in range(6):                                         # Becher, rechts und links vom Topf
        x, y = (-.74, -.58, -.7, .6, .76, .68)[i], (.12, -.08, -.18, .14, .0, -.2)[i]
        if STURM and i % 2:
            continue
        cyl(x, y, .858, .036, .1, mat(('#e8483c', '#2f8f7a', '#ffb52e')[i % 3], .4), r2=.042, seg=16); tube([(x + .04, y, .88), (x + .075, y, .905), (x + .042, y, .94)], .008, mat(('#e8483c', '#2f8f7a', '#ffb52e')[i % 3], .4))


if not MORGEN:
    stelle(lambda: tisch(FEST), 1.5, -4.8, 0, 0)
else:
    stelle(lambda: tisch(False), 3.6, -4.2, .72, 40, 1, (72, 0, 0))
# Schild, Muelleimer, Bank, Strohballen
if FEST:
    stelle(lambda: (box(0, 0, 0, .62, .05, 1.0, holz2, .015), box(0, -.03, .3, .52, .02, .62, mat('#2f5f50'), 0), text('WINTER', 0, -.045, .74, .13, '#fff3dc', extrude=.002, font=F), text('FEST', 0, -.045, .57, .16, '#ffcf5a', extrude=.002, font=F)), -2.7, -8.3, -.03, 24, 1, (-10, 0, 0))
if not MORGEN:
    for x, y, w in ((7.0, -5.6, 12), (7.4, -6.7, -20), (-9.2, -8.6, 40)):
        stelle(lambda: (box(0, 0, 0, .95, .5, .45, mat('#e6bc4c', 1, noise=.35, noise_scale=22), .05), [box(s * .25, 0, -.005, .03, .51, .46, '#b8763a', .01) for s in (-1, 1)], decke(-.47, -.25, .47, .25, .45, .06)), x, y, g(x, y), w)
    stelle(lambda: (bench(0, 0), decke(-.85, -.22, .85, .22, .47, .07)), 7.6, -1.6, 0, 0)
if STURM:                                                      # umgefallener Stehtisch, Schild und Zettel im Schnee
    stelle(lambda: (cyl(0, 0, 0, .3, .05, holz2), cyl(0, 0, .05, .04, 1.0, holz2), cyl(0, 0, 1.05, .38, .05, holz)), 6.0, -2.9, .34, 30, 1, (84, 0, 0))
    for x, y, w in ((3.3, -7.4, 20), (3.0, -2.4, 70), (-2.7, -7.7, 130)):
        box(x, y, g(x, y) + .02, .3, .2, .012, '#fff3dc', 0, w)
if MORGEN:                                                     # Schaufeln, Schneehaufen, Lichterkette im Schnee
    def schaufel():
        cyl(0, 0, .45, .02, 1.05, mat('#c98548', .7, wood=True), seg=10); box(0, 0, .05, .38, .03, .46, mat('#e8483c', .5), .012); box(0, 0, 1.49, .17, .036, .036, mat('#c98548', wood=True), .01)
    for x, y, w, k in ((1.62, -2.0, -20, 10), (-1.2, -2.9, 25, -10), (-1.5, -3.5, 50, -7)):
        stelle(schaufel, x, y, hoch(x, y) - .3, w, 1, (k * .6, k, 0))
    for x, y, r in ((2.3, -2.1, .4), (-1.9, -2.3, .42), (2.7, -4.3, .3), (-2.6, -3.9, .36)):
        haufen(x, y, hoch(x, y) - .05, r * 1.2, r, r * .8, .3)
    zapfen(-.95, -.12, .95, -.12, 2.98, 9, (.05, .18), .016)

# ---------- Himmel, Huegel, Licht ----------
HC = {'f': ('#6f78c4', '#6069b4', '#8088ce'), 's': ('#4a578f', '#414d84', '#54619b'), 'm': ('#d6dcf4', '#c4cdec', '#e6e4f6')}[ZU]
for i, (a, dist, w, h) in enumerate(((92, 120, 52, 24), (62, 118, 46, 20), (122, 122, 50, 22), (150, 110, 44, 18), (178, 105, 40, 17), (205, 105, 42, 16), (232, 112, 46, 19), (262, 110, 44, 17), (290, 112, 46, 18), (320, 108, 42, 16), (350, 105, 40, 17), (28, 110, 44, 18))):
    a = math.radians(a)
    ball(math.cos(a) * dist, math.sin(a) * dist, -3, 1, mat(HC[i % 3], 1, noise=.1, noise_scale=1), scale=(w, w * .8, h), sub=5, lumpy=.12)
if FEST:
    _sun((60, 0, 40), .8, '#9fb0ff', 8); _world('#31419e', '#f2a7a4', .62)
    point(0, -.7, 2.9, 26, '#ffd08a', .1); point(1.5, -6.6, 3.4, 48, '#ffc68a', .5)
    for x, z in ((3.1, 2.0), (5.0, 2.0), (-3.1, 2.0)):
        point(x, -.4, z, 12, '#ffc878', .4)
    for i in range(60):
        a, e = R_.uniform(0, 6.283), R_.uniform(.35, 1.3)
        geist(ball(math.cos(a) * math.cos(e) * 150, math.sin(a) * math.cos(e) * 150, math.sin(e) * 150, R_.uniform(.18, .4), mat('#fff6d8', emit=4), sub=1))
elif STURM:
    _sun((48, 0, 38), 1.1, '#a9b9ff', 14); _world('#26316e', '#6573b8', .8)
    point(1.5, -6.8, 3.6, 40, '#b9c6ff', .8)
else:
    _sun((57, 0, 48), 2.5, '#ffe2b8', 2); _world('#5fa6ee', '#ffe6cf', .62)
AN = {'du': (1.0, -4.0, 0), 'mama': (2.1, -3.95, 0), 'brandt': (-1.5, -5.2, 0), 'punsch': (1.5, -4.8, .85), 'papa_bude': (-3.35, -5.0, 0), 'tuer': (0, -.55, .45), 'jule_m': (.15, -4.6, 0), 'du_m': (0, -1.75, 0), 'umarmung_m': (.1, -3.1, 0),
      'gast1': (-4.2, -6.9, -.04), 'gast2': (3.3, -6.2, 0), 'topf_start': (3.4, -4.6, 0), 'topf_ende': (-5.4, -8.8, -.1)}
camera((5.2, -12.4, 2.1), (-.8, -2.8, 1.5), 27)
render('e5_schulhof', 'a', AN, exposure={'f': .35, 's': .55, 'm': .0}[ZU])
