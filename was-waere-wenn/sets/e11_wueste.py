"""Folge 11, Kapitel 01: die Wueste. Morgensonne tief von vorn links, Duenen bis zum Horizont, eine verwitterte Wetterstation mit EINER Tuer. Ansicht t.
Nullpunkt = Tuerschwelle der Huette (z .05), Tuer schaut nach -y (Blick -90). Loch x -.5...5, z .05..2.12, Wand 10 cm. Dahinter dunkler Raum.
Huette x -1.75..1.25, y 0..2.5, Pultdach vorn 2.8 hoch. Sand z = 0 im Umkreis von etwa 9 m, danach Duenen: hoehe(x, y).
Rote Tuer (frei stehend, baut die Engine): (5.0, -.9, 0), Blick -90; ringsum 2.2 m frei. Paketbote (-1.9, -2.3) oder (.9, -2.6).
Windrad: Mast (-4.6, 3.6), Nabe (-4.6, 3.3, 5.7), Radius 1.05, Scheibe schaut nach (-.35, -.94); E11_ROTOR=0 laesst das Rad weg (falls die Engine es dreht)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_ahilfe import *
from e11_ahilfe import _merk

reset(11)
HX0, HX1, HD, HV, HR = -1.75, 1.25, 2.5, 2.8, 2.3
AZ, EL = -157, 19                                                       # Sonne: vorn links


# ---------- Duenen ----------
def zug(t, a=.72):
    """Duenenprofil: sanfter Luv-Hang, steiler Lee-Hang, scharfer Kamm."""
    t = t % 1.
    return np.where(t < a, (.5 - .5 * np.cos(np.pi * (t / a) ** 1.15)) * .72 + .28 * (t / a) ** 2, np.clip((1 - t) / (1 - a), 0, 1) ** 1.12)


def hoehe(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); r = np.hypot(x + .5, y - 1)
    wx, wy = x + 11 * fbm(x / 60, y / 60, 1, 2), y + 15 * fbm(x / 52, y / 52, 5, 2)
    u = wx * .34 + wy * .94
    h1 = 6.4 * zug(u / 36 + .30) * np.clip(.66 + .85 * rau(x / 48, y / 48, 9), .1, 1.5)
    v = x * .1 + y * .995 + 46 * fbm(x / 210, y / 210, 12, 2)
    h2 = 33 * zug(v / 150 + .12) * np.clip(.7 + 1.0 * rau(x / 170, y / 170, 15), .1, 1.7)
    h = h1 * sm(8, 34, r) + h2 * sm(45, 170, r) * (1 + r / 900) + .10 * fbm(x / 2.6, y / 2.6, 20, 3) * sm(2, 8, r) + .35 * sm(9, 22, r) * (1 + rau(x / 13, y / 13, 23))
    # vom Wind angewehter Sand an der Huette
    for cx, cy, a, b, q in ((-2.15, 1.2, .75, 1.6, .55), (1.75, 1.7, .8, 1.3, .42), (-1.45, -.12, .5, .42, .17), (-.2, 3.0, 2.0, .7, .5), (-4.6, 3.7, .9, .9, .16)):
        h = h + q * np.exp(-((x - cx) / a) ** 2 - ((y - cy) / b) ** 2) * sm(.72, 1.1, np.hypot(x * .9, np.minimum(y, 0) * .8) + (y > .02) * 9)
    return h


def sandfarbe(x, y, z):
    k = .5 + .5 * fbm(x / 19, y / 19, 30, 3); s = sm(6, 30, z + 4 * rau(x / 60, y / 60, 31))
    c = misch(misch(hexf('#e8b878'), hexf('#f6d298'), np.clip(k, 0, 1)), hexf('#f0ab68'), s * .6)
    return misch(c, hexf('#d8a06c'), .3 * sm(.25, .8, fbm(x / 5, y / 5, 33, 3)))


gelaende(hoehe, punktfarbe(.95, .06, .8, riffel=(.095, 62, .8, 11), bump=.06, bscale=14, spec=.12), sandfarbe, (0, -1), 1500, 300, 620, .1)
H_ = lambda x, y: float(hoehe(np.array([x]), np.array([y]))[0])

# ---------- Huette ----------
GRAU, BRAUN = holz('#b39a80', '#7d6552', 'z', alt=.5), holz('#8f6f52', '#5f4636', 'z')
QUER = holz('#a58a6e', '#6e5743', 'x', alt=.45)
L_ = -HX0 - .5
wand((HX0, 0), (HX1, 0), .02, HV, GRAU, .15, .028, [(L_, L_ + 1.0, -.1, 2.12), (.28, .86, 1.12, 1.68)], .008, seed=5)
wand((HX1, 0), (HX1, HD), .02, HV, GRAU, .16, .028, (), .008, zoben=lambda u: HV - (HV - HR) * u / HD, seed=7)
wand((HX0, HD), (HX0, 0), .02, HV, GRAU, .16, .028, [(1.0, 1.55, 1.1, 1.6)], .008, zoben=lambda u: HR + (HV - HR) * u / HD, seed=8)
wand((HX1, HD), (HX0, HD), .02, HR, GRAU, .16, .028, (), .008, seed=9)
for x0, x1 in ((HX0 + .02, -.5), (.5, HX1 - .02)):                      # Innenschale 7 cm: Wand ist 10 cm dick
    box((x0 + x1) / 2, .064, 0, x1 - x0, .072, HV - .05, mat('#5f4a3a', .95, wood=True), 0)
box(0, .064, 2.12, 1.0, .072, HV - 2.17, mat('#5f4a3a', .95, wood=True), 0)
for x in (HX0 + .03, HX1 - .03):
    box(x, HD / 2, 0, .04, HD - .06, HR - .05, mat('#4a382c', .95), 0)
dunkelraum(-.95, 1.1, .1, HD - .15, .05, 2.25)
kisten([(HX0, -.02, 0, .12, .12, HV), (HX1, -.02, 0, .12, .12, HV), (HX0, HD, 0, .12, .12, HR), (HX1, HD, 0, .12, .12, HR)], BRAUN, .012)
kisten([(-.25, -.03, HV - .13, 3.2, .05, .13), (-1.13, -.032, .25, 1.24, .03, .1, 0, 0, 1.2), (.88, -.032, .22, .74, .03, .1, 0, 0, -1), (0, .04, .0, 1.06, .16, .05), (-.02, -.33, -.05, 1.16, .34, .09, 1.5)], QUER, .008)
# Tuerbekleidung: Bretter um das Loch
kisten([(-.56, -.03, 0, .11, .03, 2.2), (.56, -.03, 0, .11, .03, 2.2)], BRAUN, .008); kisten([(0, -.032, 2.13, 1.34, .04, .13, 0, 0, .6)], QUER, .008)
# Dach: rostiges Wellblech, eine Platte sitzt schief, zwei Steine und ein Reifen obendrauf
R1, R2 = lack('#a9aeb0', '#b0603a', .75, .5, .25, 1.6), lack('#b9b3a4', '#a8542f', .95, .55, .2, 1.9)
dz = lambda y: HV + .05 - (HV - HR) * y / HD
for i, (a, b, m, v, h) in enumerate(((HX0 - .28, HX0 + .75, R1, 0, 0), (HX0 + .66, HX0 + 1.72, R2, .05, .013), (HX0 + 1.62, HX0 + 2.6, R1, -.04, .004), (HX0 + 2.5, HX1 + .3, R2, .07, .016))):
    o = wellblech(a, b, -.42 - v, HD + .3 - v, dz(-.42 - v) + h, dz(HD + .3 - v) + h, m, beulen=.03)
    if i == 3:
        o.rotation_euler.z = .012
kisten([(-.25, y, dz(y) - .1, 3.3, .07, .09) for y in (-.3, 1.2, HD + .12)], QUER, .006)
for x, y, r in ((-1.3, .5, .14), (.4, 1.7, .16), (-.5, 2.1, .11), (.95, .2, .1)):
    steine([(x, y, dz(y) + r * .5, r)], ['#a88468', '#8f7360'], 3, int(x * 10) + 40)
ring(-.55, 1.0, dz(1.0) + .1, .24, .085, mat('#3b3640', .9, noise=.2), 'z')
# Fenster: Kreuz, staubiges Glas, ein haengender Laden
box(.57, .03, 1.12, .58, .02, .56, mat('#7f8f92', .35, noise=.35, noise_scale=5, color2='#b79a72'), 0)
kisten([(.57, -.039, 1.05, .76, .036, .07), (.57, -.039, 1.68, .76, .036, .07), (.245, -.035, 1.05, .07, .035, .7), (.895, -.035, 1.05, .07, .035, .7), (.57, -.02, 1.12, .035, .02, .56), (.57, -.018, 1.385, .58, .02, .035)], BRAUN, .006)
gruppe(lambda: (kisten([(-.13 + k * .13, 0, 0, .122, .022, .6) for k in range(3)], holz('#6fa39a', '#48736e', 'z', alt=.6), .004), kisten([(0, -.018, .1, .38, .018, .07), (0, -.018, .44, .38, .018, .07)], BRAUN, .003)), 1.13, -.045, 1.02, 0, neig=(0, 7))


# Schild ueber der Tuer und Tafel
def schild():
    kisten([(0, 0, -.17, 1.55, .035, .17), (0, .002, 0, 1.6, .035, .18)], holz('#e9d3a4', '#c9a972', 'x', alt=.5), .008)
    text('WETTERSTATION 7', 0, -.026, .005, .168, mat('#5a3527', .9), extrude=.003)
    for s in (-.7, .7):
        for z in (-.1, .1):
            ball(s, -.02, z, .013, mat('#7a5a48', .5, .5), sub=2)


gruppe(schild, -.05, -.075, 2.47, 0, neig=(0, -1.6))


def heute():                                                            # Tafel links neben der Tuer: Vorhersage
    kisten([(0, 0, 0, .62, .03, .8)], holz('#6b5140', '#4a372c', 'z'), .008); box(0, -.02, .06, .52, .012, .68, mat('#2f4a4a', .95, noise=.25, noise_scale=6, color2='#446360'), 0)
    kr = mat('#f7efdc', .95)
    text('HEUTE', 0, -.028, .66, .088, kr, extrude=.001); text('MORGEN', 0, -.028, .325, .088, kr, extrude=.001)
    for z in (.5, .165):
        ring(0, -.028, z, .052, .007, mat('#ffd23e', .9), 'y', 20)
        for k in range(8):
            a = k * .785; tube([(math.cos(a) * .073, -.028, z + math.sin(a) * .073), (math.cos(a) * .1, -.028, z + math.sin(a) * .1)], .006, mat('#ffd23e', .9))


gruppe(heute, -1.12, -.055, 1.02, 0, neig=(0, 1.5))


# Thermometer rechts neben der Tuer, zeigt alles
def thermo():
    box(0, 0, 0, .1, .02, .46, mat('#fff3dc', .6), .012); cyl(0, -.016, .07, .011, .34, mat('#d8362f', .4)); ball(0, -.016, .065, .024, mat('#d8362f', .4), sub=3)
    for k in range(9):
        box(.028, -.012, .11 + k * .035, .02 if k % 2 else .03, .004, .004, mat('#4a3a3a', .8), 0)


gruppe(thermo, 1.02, -.05, 1.86, 0, neig=(0, -2))

# Rueckseite (Blick 90): keine Tuer, nur ein Schild, eine Bank, Harke und Eimer
def hinten():
    kisten([(0, 0, 0, 1.12, .035, .17), (.01, .002, .176, 1.08, .035, .17)], holz('#e9d3a4', '#c9a972', 'x', alt=.5), .008)
    text('HIER IST AUCH', 0, -.026, .262, .125, mat('#5a3527', .9), extrude=.003); text('KEINE TÜR', 0, -.026, .086, .135, mat('#c8432e', .9), extrude=.003)
    for q in (-.5, .5):
        for z in (.08, .27):
            ball(q, -.02, z, .012, mat('#7a5a48', .5, .5), sub=2)
gruppe(hinten, -.2, HD + .075, 1.3, 180, neig=(0, 2.2))
kisten([(-.95, HD + .52, H_(-.95, HD + .5) + .3, 1.15, .3, .05, 2, 2, 0)] + [(-.95 + q * .45, HD + .52, H_(-.95, HD + .5) - .2, .06, .26, .52, 2, 2, 0) for q in (-1, 1)], QUER, .008)
gruppe(lambda: (tube([(0, 0, 0), (0, 0, 1.75)], .017, holz('#c9a26e', '#94714c')), box(0, 0, 1.72, .42, .03, .035, '#8a7468', .005), [box(-.18 + i * .06, -.035, 1.7, .012, .07, .016, '#8a7468', 0) for i in range(7)]), .85, HD + .28, H_(.85, HD + .28) - .04, 180, neig=(-6, 3))
cyl(.45, HD + .4, H_(.45, HD + .4) - .04, .12, .26, lack('#8fa3a8', k_=.6), r2=.15, bevel=.006)

# Lampe, Ofenrohr, Antenne, Solarplatte
cyl(.95, 1.9, HR - .2, .07, 1.15, lack('#7f7a78', k_=.8), bevel=.005); cyl(.95, 1.9, HR + .98, .15, .1, lack('#8a7468', k_=.9), r2=.02)
tube([(-1.55, 2.2, HR), (-1.55, 2.2, HR + 2.3)], .02, lack('#9aa0a6', k_=.5))
for k, l in enumerate((.9, .72, .55, .4)):
    tube([(-1.55 - l / 2, 2.2, HR + 1.4 + k * .24), (-1.55 + l / 2, 2.2, HR + 1.4 + k * .24)], .012, mat('#b9bec4', .4, .5))
for a, b in ((-1.7, .4), (.9, 2.4), (-1.75, 2.45)):
    tube([(-1.55, 2.2, HR + 1.3), (a, b, dz(b) + .02)], .006, '#4a4048')


def solar():
    box(0, 0, 0, 1.0, .04, .62, mat('#c9ccd0', .4, .4), .01); box(0, -.022, .03, .94, .01, .56, mat('#27426f', .2, noise=.2, noise_scale=3, color2='#365c92'), 0)
    for i in range(1, 6):
        box(-.47 + i * .157, -.029, .03, .008, .004, .56, '#c9ccd0', 0)
    for i in range(1, 3):
        box(0, -.029, .03 + i * .187, .94, .004, .008, '#c9ccd0', 0)


gruppe(solar, .15, .75, dz(.75) + .07, 0, neig=(-52, 0)); tube([(-.2, 1.1, dz(1.1)), (-.2, 1.08, dz(1.1) + .36)], .014, '#8a8f96'); tube([(.5, 1.1, dz(1.1)), (.5, 1.08, dz(1.1) + .36)], .014, '#8a8f96')


# ---------- Windrad ----------
def windrad():
    m = lack('#b3b7b6', '#a8562f', .7, .5, .3, 3.); x, y, z = 0, 0, 0; h = 5.55
    E = [(-.62, -.62), (.62, -.62), (.62, .62), (-.62, .62)]
    P = lambda i, t: (E[i % 4][0] * (1 - .86 * t), E[i % 4][1] * (1 - .86 * t), h * t - .25 * (t == 0))
    for i in range(4):
        tube([P(i, 0), P(i, 1)], .032, m)
        for k in range(5):
            t0, t1 = k / 5, (k + 1) / 5
            tube([P(i, t1), P(i + 1, t1)], .016, m); tube([P(i, t0), P(i + 1, t1)] if k % 2 else [P(i + 1, t0), P(i, t1)], .012, m)
    for k in range(13):                                                 # Leiter
        q = .3 + k * .38; w = .62 * (1 - .86 * q / h); tube([(-.14, -w - .02, q), (.14, -w - .02, q)], .01, m)
    cyl(0, 0, h - .02, .1, .16, m, bevel=.01); box(0, .02, h + .1, .16, .62, .16, m, .03)


def rotor():
    f = [lack('#e9e2d0', '#b0603a', .45, .6, .1, 5.), lack('#d95a3c', '#8a4a34', .4, .6, .1, 5.)]
    n = 14
    for k in range(n):
        a = k / n * 6.2832; V = []
        for r, w in ((.3, .05), (.62, .115), (1.03, .17)):
            for s in (-1, 1):
                V.append((math.cos(a) * r - math.sin(a) * w * s, .05 * s, math.sin(a) * r + math.cos(a) * w * s))
        o = netz(V, [(0, 2, 3, 1), (2, 4, 5, 3)], f[1] if k % 7 == 0 else f[0], True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012
        tube([(0, .01, 0), (math.cos(a) * .95, .01, math.sin(a) * .95)], .01, '#8a8078')
    ring(0, .03, 0, .62, .012, mat('#8a8078', .6), 'y', 40); ring(0, .03, 0, .95, .012, mat('#8a8078', .6), 'y', 48)
    o = cyl(0, -.02, -.06, .09, .12, lack('#b3b7b6', k_=.6), rot=(90, 0, 0), bevel=.02)


def schwanz():
    tube([(0, 0, 0), (0, 1.35, .04)], .02, '#8a8078')
    netz([(0, .85, .02), (0, 1.75, -.18), (0, 1.75, .34), (0, .85, .14)], [(0, 1, 2, 3)], lack('#d95a3c', '#8a4a34', .5)).modifiers.new('s', 'SOLIDIFY').thickness = .012


WX, WY = -4.6, 3.6
wz = H_(WX, WY) - .05
gruppe(windrad, WX, WY, wz, 20)
if os.environ.get('E11_ROTOR') != '0':
    gruppe(rotor, WX - .12, WY - .33, wz + 5.72, -20, neig=(0, 9))
gruppe(schwanz, WX + .1, WY + .28, wz + 5.72, -20)


# ---------- Messgeraete ----------
def wetterhuette():                                                    # weisser Lamellenkasten auf Beinen
    w = holz('#f3ead6', '#cdbb9b', 'x', alt=.35)
    kisten([(a * .27, b * .22, -.1, .055, .055, 1.22) for a in (-1, 1) for b in (-1, 1)], holz('#efe5cf', '#c4b08e', 'z', alt=.4), .006)
    L = [(0, 0, 1.06, .66, .54, .05), (0, 0, 1.66, .8, .68, .035, 0, 4), (0, 0, 1.76, .84, .72, .03, 0, 4)]
    for k in range(8):
        for s in (-1, 1):
            L.append((0, s * .25, 1.12 + k * .066, .58, .012, .075, 0, s * 35))
    kisten(L, w, .004)
    kisten([(s * .3, 0, 1.12 + k * .066, .012, .46, .075, 0, 0, -s * 35) for k in range(8) for s in (-1, 1)], holz('#f3ead6', '#cdbb9b', 'y', alt=.35), .004)
    kisten([(a * .3, b * .25, 1.1, .05, .05, .57) for a in (-1, 1) for b in (-1, 1)] , holz('#efe5cf', '#c4b08e', 'z', alt=.4), .005)
    box(0, 0, 1.12, .5, .42, .5, mat('#5a4a44', 1), 0)
    kisten([(-.12, -.42, .25, .035, .035, 1.0, 0, 18), (.12, -.42, .25, .035, .035, 1.0, 0, 18), (0, -.5, .28, .26, .06, .03), (0, -.41, .55, .26, .06, .03), (0, -.32, .82, .26, .06, .03)], holz('#c9a26e', '#94714c', 'z'), .004)


gruppe(wetterhuette, -4.0, .55, H_(-4.0, .55), -14)


def windmesser():                                                       # Schalenkreuz und Windfahne
    m = mat('#e9e4d8', .5); tube([(0, 0, -.2), (0, 0, 2.9)], .026, lack('#e3ddcd', k_=.4)); tube([(-.38, 0, 2.55), (.38, 0, 2.55)], .016, m)
    tube([(-.38, 0, 2.55), (-.38, 0, 2.8)], .012, m); tube([(.38, 0, 2.55), (.38, 0, 2.8)], .012, m)
    for k in range(3):
        a = k * 2.094 + .4; p = (-.38 + math.cos(a) * .17, math.sin(a) * .17, 2.8); tube([(-.38, 0, 2.8), p], .007, m)
        ball(*p, .052, mat('#d8462f', .5), (1, 1, 1), sub=3)
    tube([(.2, .12, 2.82), (.58, -.13, 2.82)], .009, m); netz([(.2, .12, 2.76), (.06, .21, 2.72), (.06, .21, 2.94), (.2, .12, 2.88)], [(0, 1, 2, 3)], '#d8462f').modifiers.new('s', 'SOLIDIFY').thickness = .008
    ball(.6, -.14, 2.82, .026, '#d8462f', sub=2)
    for k in range(3):
        a = k * 2.094 + 1; tube([(0, 0, 1.9), (math.cos(a) * .95, math.sin(a) * .95, .0)], .005, '#6a5a50'); cyl(math.cos(a) * .95, math.sin(a) * .95, -.1, .02, .2, '#8a6a4a')
    box(0, -.06, 1.25, .26, .12, .34, lack('#d9d2c0', k_=.35), .015); cyl(0, -.13, 1.47, .07, .02, '#fff6e2', rot=(90, 0, 0)); tube([(0, -.142, 1.48), (.035, -.142, 1.515)], .006, '#d8362f')


gruppe(windmesser, 2.45, 1.7, H_(2.45, 1.7), 10)


def regenmesser():                                                      # Regenmesser, ziemlich ueberfluessig
    tube([(0, 0, -.2), (0, 0, .78)], .03, holz('#a58a6e', '#6e5743', 'z')); cyl(0, -.05, .55, .06, .3, lack('#c9ced2', k_=.3, metal=.3), bevel=.005); cyl(0, -.05, .83, .055, .07, lack('#c9ced2', k_=.3, metal=.3), r2=.1)
    box(0, -.03, .28, .4, .02, .17, mat('#fff3dc', .7, noise=.12), .008); text('REGEN', 0, -.043, .365, .1, mat('#3f7fa8', .8), extrude=.001)


gruppe(regenmesser, -2.75, -.75, H_(-2.75, -.75), -12)

# ---------- Kram ----------
fass(1.72, .55, H_(1.72, .55) - .06, '#c8553a', rost=.8); fass(2.32, .95, H_(2.32, .95) - .1, '#4f7f8c', rost=.7); fass(-3.15, 2.15, H_(-3.15, 2.15) - .12, '#d9a13f', liegt=35, rost=.75)
kiste_holz(-1.42, -.34, H_(-1.42, -.4) - .02, .52, .36, .3, 6); kiste_holz(-2.5, .35, H_(-2.5, .35) - .08, .6, .45, .4, 24, '#b98a55')
seilrolle(-1.42, -.36, .33, .13, 4)


def kanister(c):
    box(0, 0, 0, .3, .16, .38, lack(c, k_=.35), .035); box(0, 0, .38, .16, .05, .05, lack(c, k_=.2), .015); cyl(.1, 0, .37, .028, .05, '#3a3640')
    for s in (-1, 1):
        o = box(0, -.082, .18, .3, .008, .022, ton(c, .8), 0); o.rotation_euler.y = s * .8


gruppe(lambda: kanister('#5f7f52'), 1.05, -.3, 0, -12); gruppe(lambda: kanister('#d9b13f'), 1.38, -.22, .0, 22, neig=(0, 0))


def stuhl():                                                            # Klappstuhl, halb versandet
    h = holz('#b98a55', '#83603e', 'z'); kisten([(s * .22, q * .02, 0, .035, .03, .82, 0, q * 26) for s in (-1, 1) for q in (-1, 1)], h, .004)
    V = [(sx * .21, -.2 + .4 * t, .5 - .07 * math.sin(t * 3.14)) for t in np.linspace(0, 1, 7) for sx in (-1, 1)]; netz(V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(6)], mat('#d9573d', .9, noise=.2), True).modifiers.new('s', 'SOLIDIFY').thickness = .012


gruppe(stuhl, 2.05, -.35, -.05, 35, neig=(4, -5))


def schaedel():                                                         # gebleichter Rinderschaedel
    k = mat('#f3e6cb', .8, noise=.12); ball(0, 0, .1, .12, k, (1, 1.05, .8), lumpy=.1); ball(0, -.17, .07, .075, k, (.85, 1.7, .75), lumpy=.1)
    for s in (-1, 1):
        ball(s * .062, -.07, .13, .028, '#4a352c', sub=3); tube([(s * .1, .03, .14), (s * .2, .05, .16), (s * .3, .0, .24), (s * .31, -.05, .33)], .022, k); ball(s * .02, -.28, .07, .013, '#4a352c', sub=2)


gruppe(schaedel, 3.35, -4.3, -.02, 38, 1.15)
R_ = random.Random(4)
steine([(x, y, H_(x, y) + .02, r) for x, y, r in ((-3.7, -3.6, .2), (-3.35, -3.85, .11), (-3.9, -3.2, .08), (7.6, 1.6, .3), (8.1, 1.2, .16), (3.05, 2.9, .17), (-6.4, -.4, .24), (-6.05, -.65, .12), (2.8, -5.6, .13), (-7.6, -6.2, .28), (6.9, -5.2, .2), (7.2, -5.4, .1))], ['#b98a68', '#a8775a', '#cba27c'], 3)
steine([(x, y, H_(x, y) + .005, R_.uniform(.012, .04)) for x, y in ((R_.gauss(0, 6), R_.gauss(-2, 5)) for _ in range(150)) if abs(x) > .7 or y < -.7 or y > 3], ['#b98a68', '#9a6e55', '#d9b48c'], 1)


def busch(x, y, s, seed):                                               # duerrer Strauch
    r = random.Random(seed); z = H_(x, y); c = [mat(q, .95) for q in ('#8f7348', '#a88a58', '#74603f')]
    for i in range(26):
        a, b = r.uniform(0, 6.28), r.uniform(.25, 1.1); P = [(x, y, z - .02)]; l = s * r.uniform(.5, 1)
        for k in range(1, 5):
            P.append((x + math.cos(a) * math.sin(b) * l * k / 4 + r.uniform(-.03, .03) * s, y + math.sin(a) * math.sin(b) * l * k / 4 + r.uniform(-.03, .03) * s, z + math.cos(b) * l * k / 4))
        tube(P, .006, c[i % 3]); q = P[2]; tube([q, (q[0] + r.uniform(-.2, .2) * s, q[1] + r.uniform(-.2, .2) * s, q[2] + .25 * s)], .004, c[i % 3])


busch(-5.6, -2.9, .5, 1); busch(8.4, 2.4, .6, 2); busch(4.3, 4.6, .45, 3); busch(-8.8, -5.0, .55, 4); busch(-3.0, 4.9, .5, 6)


def feldrand():                                                         # alte Pfostenreihe mit Draht verschwindet unter der Duene
    P = []
    for i in range(8):
        x, y = -7.2 - i * 2.6, 3.4 + i * 1.35; z = H_(x, y); h = max(.25, 1.05 - i * .1)
        kisten([(x, y, z - .3, .09, .09, h + .3, 20 * i, R_.uniform(-9, 9), R_.uniform(-9, 9))], BRAUN, .012); P.append((x, y, z + h * .82))
    for a, b in zip(P, P[1:]):
        tube([tuple(p + (q - p) * t + (-.12 * math.sin(t * 3.14) if k == 2 else 0) for k, (p, q) in enumerate(zip(a, b))) for t in np.linspace(0, 1, 7)], .006, '#6a5a50')


feldrand()

# ---------- Licht ----------
S = sonne(AZ, EL, 4.7, '#ffcf96', 1.0)
bl._sun((52, 0, 60), .3, '#cfe0ff', 20)
himmel([(0., '#ffe2b8'), (.06, '#fbe6cb'), (.15, '#cfe3e4'), (.34, '#86c6e2'), (1, '#3f93cc')], .66, S, '#ffeec4', 7., .7)
wolken([(74, 700, 128, 17), (118, 760, 96, 13), (-70, 720, 120, 16), (15, 700, 110, 13)], '#ffe9d0', .35, .32, 9)
nebel('#fbdcb4', .0032, 6, 70, 26, .5, .97)

A = {'tuer': (0, 0, .05), 'du': (.05, -.55, 0), 'paket': (-1.45, -1.75, 0), 'rot': (5.0, -.9, 0), 'durot': (4.75, -1.75, 0), 'mitte': (2.4, -1.9, 0), 'windrad': (WX - .12, WY - .33, wz + 5.72), 'leere': (-3.2, -9, 0)}
camera((-3.6, -8.6, 1.7), (.6, 0, 1.75), 27)
if __name__ == '__main__' or True:
    render('e11_wueste', 't', A)
