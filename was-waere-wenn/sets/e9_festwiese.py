"""Folge 9: Festwiese am Feuerwehrtag, nachmittags. Ansicht a = Sonne (33 Grad), b = Wolke (weiches Licht, keine Schlagschatten), c = Abendsonne (19 Grad).
Welt: Rasen z .4. Um das Haeuschen eine Mulde auf z 0 (x -2.3..2.3, y -.45..4.9), vorn mit der Boeschung: Kante y -.62 (z .4), Fuss y -.45 (z 0); seitlich und hinten laeuft sie flach aus.
Alles liegt auf der Achse x 0: Sonne (von -y) -> Monika (0, -9.4, .4), Muendung (0, -7.9, 1.55) -> Kante -> Bretterwand y 0.
Haeuschen x -1.6..1.6, y 0..1.8, 2,4 m hoch, elf alte Tueren. In a steht es (mittlere Tuer zu; Fahrten auf 'tuerauf': innen offen), bei gegen, vorn ist es ausgeblendet.
In b und c liegen die elf Tueren flach nach hinten (y .1..4.5), ausser b_haus, b_wand (steht noch) und b_fall (gar keine Tueren, die fallen als 2D).
Kein Baum, kein Schirm, kein Zelt, keine Hecke. Kirchturm, Schule und Umkleide stehen weit genug weg. Zifferblaetter ohne Zeiger, Mitte und Normale in ANKER."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
from e9_monika import monika, muendung

ANS = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
reset(9)
fein()
Z0 = .4
KANTE, FUSS = -.62, -.45


def weich(a, b, v):
    u = max(0., min(1., (v - a) / (b - a)))
    return u * u * (3 - 2 * u)


def H(x, y):
    """Bodenhoehe"""
    d = .4 * (1 - weich(2.35, 3.7, abs(x))) * max(0., min(1., (y - KANTE) / (FUSS - KANTE))) * (1 - weich(4.9, 6.6, y))
    r = math.hypot(x, y)
    return Z0 - d + (weich(24, 46, r) * (1.1 * mn.noise(Vector((x * .045, y * .045, 4.2))) + .5) if r > 24 else 0)


# ---------- Wiese ----------
G1, G2 = ('#79c24a', '#5fae3b') if ANS == 'a' else ('#79bb58', '#5da24a') if ANS == 'b' else ('#86bf48', '#69a83a')
boden = zweierlei((G1, G2), ('#8f673d', '#74502c'))


def _erde(x, y):                                         # Matsch an der Boeschung, vor der mittleren Tuer breiter
    if abs(x) > 3.4 or y < -1.4 or y > .1:
        return 0
    r = .1 * mn.noise(Vector((x * 3, y * 3, 1))) + .05 * mn.noise(Vector((x * 9, y * 9, 2)))
    o = KANTE - .13 - .22 * max(0, 1 - abs(x - .1) / 1.5) + r * 1.2
    d = min((y - o) / .12, (FUSS + .07 + r - y) / .1, (2.62 + r * 3 - abs(x)) / .25)
    return max(0., min(1., .5 + d * .5))


X = stufen((-64, -20, 4), (-20, -4.2, 1.2), (-4.2, 4.2, .07), (4.2, 14, 1.2), (14, 64, 4))
Y = stufen((-64, -12, 4), (-12, -1.2, 1.2), (-1.2, -.75, .045), (-.75, -.35, .028), (-.35, 0, .07), (0, 7, .25), (7, 14, 1.2), (14, 64, 4))
gitter(X, Y, H, boden, maske=_erde)


def _frei(x, y):
    m = (np.abs(x) < 1.62) & (y > -.02) & (y < 1.85)
    m |= (np.abs(x) < 2.5 + .12 * np.sin(x * 9)) & (y > KANTE - .1 - .22 * np.maximum(0, 1 - np.abs(x - .1) / 1.5) + .05 * np.sin(x * 7)) & (y < FUSS + .07 + .05 * np.sin(x * 11 + 1))
    m |= (np.abs(x + 15.6) < .75) & (y > 10.1) & (y < 11)
    m |= (x > -18.5) & (x < -13) & (y > 11) & (y < 14.6)
    return m


rasen([(-20, -11.5, 15, 12.5, 62), (-9.5, .5, -4, 8, 60), (-17.5, 3.5, -11, 9, 60), (-3, -9.5, 3, 4.8, 70)], H, frei=_frei,
      cols=('#6cbd38', '#97d64c', '#4fa233') if ANS != 'b' else ('#6bb246', '#8cc957', '#4f9a3e'))
bluemchen(260, -19, -11, 14, 12, H, lambda x, y: bool(_frei(np.array([x]), np.array([y]))[0]) or (abs(x) < 3.1 and -9.6 < y < 1.9))

# ---------- Rundum: Huegel, Haeuser, Kirche, Schule ----------
HF = ('#8cc95c', '#7dbd66', '#9ccf66') if ANS != 'c' else ('#a3c85a', '#94bb62', '#b3cc66')
huegelring(42, 78, 7.5, HF[0], 1, .4)
huegelring(70, 104, 15, HF[1], 4, .4, wellen=2.0, base=.45)
# Felder auf den Huegeln: helle Streifen
for a, r, c in ((58, 60, '#e8cf6a'), (100, 56, '#c9dc6a'), (168, 58, '#e8cf6a'), (212, 60, '#b8d868'), (262, 58, '#e3c75f'), (318, 62, '#c9dc6a'), (12, 60, '#d9e07a')):
    huegelring(r - 7, r + 6, 5.4, c, 1, .9, a - 8, a + 8, n=30)
WD = [('#f6dfb2', '#c65a3a'), ('#f7b8a0', '#a8482f'), ('#a9d8d0', '#b3533a'), ('#ffe09a', '#c65a3a'), ('#c9cdf0', '#8f4a5a'), ('#fbe3b8', '#b9503a'), ('#f2b98a', '#a8482f')]
for i, (x, y) in enumerate(((-27, 29), (-16, 35), (-6, 38), (4, 40), (28, 30), (37, 20), (41, 7), (38, -8), (-37, 17), (-42, 4), (-39, -10), (-31, -24), (-20, -34), (-8, -40), (4, -42), (33, -22))):
    w, r_ = WD[i % 7]
    haus(x, y, math.degrees(math.atan2(-x, y)) + 180 + 180 + (14 if i % 2 else -12), 5.6 + i % 3 * .5, 5, 4.2 + i % 2 * .5, w, r_, H(x, y) - .2, cols=3, shutters=('#3f8f88', '#e8705a', '#fff3dc')[i % 3], timber=i % 4 == 1)


def zifferblatt(r, rahmen='#8a5a33'):
    """leeres Zifferblatt, Mitte im Ursprung, zeigt nach -y"""
    cyl(0, 0, -.06, r * 1.12, .12, mat(rahmen, .6), rot=(90, 0, 0), bevel=.03, seg=64)
    cyl(0, -.05, -.06, r, .12, mat('#fff8e6', .7), rot=(90, 0, 0), seg=64)
    for i in range(12):
        a = i * math.pi / 6
        L = r * (.2 if i % 3 == 0 else .12)
        o = box(math.sin(a) * r * .8, -.118, 0, r * (.07 if i % 3 == 0 else .045), .02, L, '#3b2b3a', 0)
        o.location.z = math.cos(a) * r * .8
        o.rotation_euler = (0, a, 0)


KT = (16, 30)                                             # Kirchturm, eine Seite blickt nach (-1, -1)
def kirche():
    st = mat('#f3dcb0', .85, noise=.08)
    box(0, 0, 0, 3.4, 3.4, 11.9, st, .04)
    for z in (4.2, 8.2, 11.7):
        box(0, 0, z, 3.62, 3.62, .24, '#fff3dc', .04)
    cyl(0, 0, 11.9, 2.75, 3.3, mat('#5b7f8f', .7, noise=.2), r2=.03, seg=4, rot=(0, 0, 45), smooth=False)
    ball(0, 0, 15.25, .16, mat('#e2ab3c', .3, .7))
    for q in range(4):
        bau(lambda: (zifferblatt(1.28), [None]), math.sin(math.radians(q * 90)) * 1.72, -math.cos(math.radians(q * 90)) * 1.72, 10.05, q * 90)
        bau(lambda: (box(0, 0, 0, .7, .1, 1.5, mat('#4a5a78', .6), .02), cyl(0, 0, 1.15, .35, .1, mat('#4a5a78', .6), rot=(90, 0, 0)), box(0, -.04, -.1, 1.0, .2, .14, '#fff3dc', .02)), math.sin(math.radians(q * 90)) * 1.7, -math.cos(math.radians(q * 90)) * 1.7, 5.4, q * 90)
    box(0, 7, 0, 6, 11, 5, st, .04)                              # Schiff dahinter
    for s in (-1, 1):
        o = box(0, 0, 0, 4.4, 11.4, .18, mat('#c65a3a', .85, noise=.2), .03); o.location = (s * 1.75, 7, 6.35); o.rotation_euler = (0, s * math.radians(42), 0)
        for k in range(4):
            box(s * 3.02, 3 + k * 2.6, 1.6, .08, .9, 2.2, mat('#9fd0ea', .3, emit=.2), .02)
bau(kirche, *KT, H(*KT) - .1, -45)
_n = 1.72 + .12
ZB = (KT[0] - _n * math.sin(math.radians(45)), KT[1] - _n * math.cos(math.radians(45)), H(*KT) - .1 + 10.05)

SCH = (18, -26)
def schule():
    wa, ra, da = mat('#ffd58a', .85, noise=.06), mat('#f2a65a', .7), mat('#cf5638', .85, noise=.22, noise_scale=3, bump=.3)
    box(0, 4, 0, 17, 8, 6.2, wa, .04); box(0, -.02, 0, 17.1, .16, .5, '#c98f62', .02); box(0, -.03, 3.0, 17.06, .14, .2, ra, .02); box(0, -.03, 6.0, 17.1, .3, .22, ra, .02)
    for s in (-1, 1):
        o = box(0, 0, 0, 17.9, 5.55, .2, da, .04); o.location = (0, 4 + s * 2.12, 7.72); o.rotation_euler = (-s * math.radians(35), 0, 0)
    for s in (-1, 1):
        prism([(-4, 0), (4, 0), (0, 2.8)], .12, wa, (s * 8.44, 4, 6.2), (0, 0, 90))
    for f in (0, 1):
        for c in range(8):
            if f == 0 and c in (3, 4):
                continue
            bl.window(-7.4 + c * 2.114, -.02, .95 + f * 3.1, 1.25, 1.6, frame='#fff8ea', glass='#a9dcff')
    box(0, -.08, 0, 2.5, .16, 2.5, ra, .03); box(0, -.14, .05, 2.1, .1, 2.3, mat('#8a4b2d', .6, wood=True), .02); box(0, -.2, .05, .05, .06, 2.3, ra, .01)
    for i in range(3):
        box(0, -.5 - i * .35, 0, 3.4, .4 + i * .7, .45 - i * .15, '#e8d6b8', .03)
    box(0, .9, 6.0, 4.2, 2.6, 1.9, wa, .03); prism([(-2.35, 0), (2.35, 0), (0, 1.7)], 2.7, wa, (0, .9, 7.9))
    for s in (-1, 1):
        o = box(0, 0, 0, 2.95, 3.4, .16, da, .03); o.location = (s * 1.22, 1.0, 8.82); o.rotation_euler = (0, s * math.radians(36), 0)
    bau(lambda: zifferblatt(.85, '#f2a65a'), 0, -.42, 7.55)
    for x in (-5.5, 5.5):
        box(x, 5.2, 8.0, .7, .7, 1.9, mat('#b5654a', noise=.2), .03)
SROT = math.degrees(math.atan2(18, 26)) + 180
bau(schule, *SCH, H(*SCH) - .1, SROT)
# Weg von der Schule zur Wiese
def weg(P_, b, c='#e6cfa4'):
    q = []
    for i in range(len(P_) - 1):
        a, d = Vector(P_[i]), Vector(P_[i + 1])
        n = max(1, int((d - a).length / .8))
        q += [a.lerp(d, k / n) for k in range(n)]
    q.append(Vector(P_[-1]))
    V, F = [], []
    for i, p in enumerate(q):
        t = (q[min(i + 1, len(q) - 1)] - q[max(i - 1, 0)]).normalized()
        w = b / 2 * (1 + .15 * mn.noise(Vector((i * .4, 3, 1))))
        for s in (-1, 1):
            x, y = p.x - t.y * s * w, p.y + t.x * s * w
            V.append((x, y, H(x, y) + .012))
        if i:
            F.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    me = bpy.data.meshes.new('weg')
    me.from_pydata(V, [], F)
    lk(bpy.data.objects.new('weg', me), mat(c, .95, noise=.12, noise_scale=1.5))
weg([(16.5, -23.6), (13, -19), (12, -15.5), (13, -11), (18, -6), (28, -3), (44, -2)], 1.7)
weg([(12, -15.5), (4, -15.5), (-8, -16.5), (-22, -14), (-44, -13)], 1.5)

# ---------- Umkleide und Zaun ----------
def umkleide():
    pu, tk = mat('#f2dcae', .85, noise=.07, noise_scale=1.5), mat('#3f8f88', .6, noise=.05)
    box(-15.75, 12.75, Z0 - .1, 5.5, 3.5, 2.75, pu, .03); box(-15.75, 10.98, Z0, 5.54, .1, .34, mat('#c98f62', .9, noise=.12), .015)
    box(-15.75, 12.7, Z0 + 2.62, 5.9, 3.95, .2, mat('#cf5638', .8, noise=.12), .03); box(-15.75, 10.74, Z0 + 2.58, 5.94, .08, .26, '#fff3dc', .02)
    box(-15.6, 10.97, Z0, 1.16, .12, 2.16, '#fff3dc', .02); box(-15.6, 10.92, Z0 + .03, .98, .1, 2.02, tk, .015)
    for z, h in ((.2, .8), (1.12, .8)):
        box(-15.6, 10.86, Z0 + z, .7, .03, h, mat('#4fa39b', .6), .012)
    box(-15.24, 10.84, Z0 + .98, .05, .05, .2, mat('#e2ab3c', .3, .7), .012); tube([(-15.24, 10.8, Z0 + 1.1), (-15.36, 10.79, Z0 + 1.1)], .014, mat('#e2ab3c', .3, .7))
    box(-15.6, 10.93, Z0 + 2.24, 1.5, .06, .32, mat('#2f7f78', .5), .02); text('Umkleide', -15.6, 10.89, Z0 + 2.4, .25, '#fff8e6', extrude=.006)
    for x in (-17.4, -13.9):
        bl.window(x, 10.98, Z0 + 1.35, 1.1, .7, frame='#fffaf0', glass='#a9dcff', cross=False); box(x, 10.93, Z0 + 1.35, .05, .08, .7, '#fffaf0', .01)
    tube([(-13.12, 10.93, Z0 + 2.6), (-13.12, 10.93, Z0 + .1), (-13.12, 10.75, Z0 + .04)], .045, mat('#8a7f7a', .5))
    box(-15.6, 10.6, Z0 - .02, 1.3, .7, .06, mat('#d9c3a0', .9, noise=.1), .02)
    for i, c in enumerate(('#e8553c', '#ffbf3a', '#3f7fd1')):                                  # Gummistiefel neben der Tuer
        x = -14.72 + i * .22
        cyl(x, 10.8, Z0, .055, .26, mat(c, .4), bevel=.01, seg=20); ball(x, 10.72, Z0 + .05, .06, mat(c, .4), (.9, 1.5, .85), sub=3)
umkleide()


def zaun(x0, x1, y=8.4, h=.92, dx=.165):
    m = mat('#fffaf0', .7, noise=.04)
    n = int(round((x1 - x0) / dx))
    for i in range(n + 1):
        prism([(-.055, 0), (.055, 0), (.055, h - .09), (0, h), (-.055, h - .09)], .03, m, (x0 + (x1 - x0) * i / n, y, Z0 + .03), bevel=.007)
    for z in (.22, h - .3):
        box((x0 + x1) / 2, y + .034, Z0 + z, x1 - x0 + .1, .035, .085, m, .01)
    for x in (x0 - .06, x1 + .06):
        box(x, y + .02, Z0 - .02, .1, .1, h + .1, m, .012); ball(x, y + .02, Z0 + h + .12, .06, m, sub=3)
zaun(-16.0, -11.0); zaun(-19.6, -17.4)

# ---------- Gasse: Seil mit Wimpeln an Pfosten ----------
SEILY = [-9.2, -7.5, -5.8, -4.1, -2.4]
for s in (-1, 1):
    x = s * 3.1
    for i, y in enumerate(SEILY):
        cyl(x, y, Z0 - .02, .04, .98, mat('#fffaf0', .6), seg=20); cyl(x, y, Z0 + .62, .042, .16, mat('#d8322a', .6), seg=20); cyl(x, y, Z0 + .3, .042, .16, mat('#d8322a', .6), seg=20)
        ball(x, y, Z0 + .99, .055, mat('#e6b041', .3, .6), sub=3); cyl(x, y, Z0 - .01, .1, .03, mat('#3a3f55', .7), bevel=.008)
        if i:
            a, n = SEILY[i - 1], 18
            f = lambda t: (x, a + (y - a) * t, Z0 + .88 - .1 * 4 * t * (1 - t))
            tube([f(k / n) for k in range(n + 1)], .013, mat('#f2e2bd', .9))
            for k in range(7):
                p = f((k + .5) / 7)
                prism([(-.075, 0), (.075, 0), (0, -.17)], .008, mat(('#e8553c', '#ffbf3a', '#4fa8d8', '#fffaf0')[(k + i) % 4], .9), (p[0], p[1], p[2] - .008), (random.uniform(-9, 9), 0, 90))

# ---------- Waffelstand: offener Tisch ----------
def stand():
    hz, hz2 = mat('#c98a4e', .7, wood=True), mat('#a96a38', .75, wood=True)
    for i in range(5):
        box(0, -.32 + i * .16, .74, 2.2, .152, .04, hz, .01)
    for x in (-.92, .92):
        for s in (-1, 1):
            tube([(x, s * .3, .73), (x, -s * .34, .0)], .028, hz2)
        box(x, 0, .68, .07, .7, .06, hz2, .01)
    box(0, 0, .3, 1.84, .06, .05, hz2, .01)
    for i in range(5):                                         # Laeufer quer, weiss-rot
        box(-.42 + i * .0, 0, .781, .0001, .0001, .0001, hz, 0) if 0 else None
    box(-.62, 0, .781, .5, .84, .006, mat('#fffaf0', .95), 0); box(-.62, -.42, .6, .5, .008, .186, mat('#fffaf0', .95), 0)
    for k in range(4):
        box(-.8 + k * .12, -.425, .6, .055, .006, .186, mat('#e8553c', .95), 0); box(-.8 + k * .12, 0, .787, .055, .84, .002, mat('#e8553c', .95), 0)
    z = .782
    kl = mat('#3a3f55', .45)                                     # Waffeleisen, aufgeklappt
    cyl(.5, .02, z, .17, .055, kl, bevel=.012); cyl(.5, .02, z + .055, .145, .012, mat('#5a6078', .5)); o = cyl(.5, .22, z + .13, .17, .05, kl, rot=(72, 0, 0), bevel=.012)
    for k in range(-2, 3):
        L = 2 * math.sqrt(.145 ** 2 - (k * .05) ** 2)
        box(.5 + k * .05, .02, z + .066, .008, L, .006, kl, 0); box(.5, .02 + k * .05, z + .066, L, .008, .006, kl, 0)
    tube([(.5, -.15, z + .035), (.5, -.29, z + .035)], .018, mat('#d8322a', .5)); tube([(.62, .15, z + .02), (.95, .25, z + .015), (1.08, .32, z), (1.12, .33, .3), (1.16, .3, .02)], .009, kl)
    cyl(-.0, .05, z, .11, .015, mat('#ffffff', .4), r2=.15)              # Teller mit Waffeln
    for k in range(4):
        o = cyl(-.0 + random.uniform(-.012, .012), .05, z + .018 + k * .026, .115, .022, mat('#e2a550', .8, noise=.15), bevel=.006); o.rotation_euler.z = k
    for a in range(-2, 3):
        box(a * .045, .05, z + .12, .012, .2 * math.cos(a * .35), .005, mat('#b9772c', .8), 0); box(0, .05 + a * .045, z + .12, .2 * math.cos(a * .35), .012, .005, mat('#b9772c', .8), 0)
    ball(0.02, .05, z + .13, .03, mat('#fff8ec', .8), (1.6, 1.5, .8), sub=3)
    for x, y, c, h in ((-.52, .22, '#d8322a', .13), (-.72, .24, '#6a3f86', .11)):            # Marmelade
        cyl(x, y, z + .006, .05, h, mat(c, .25), bevel=.01); cyl(x, y, z + h + .006, .054, .02, mat('#fffaf0', .8), bevel=.005)
    cyl(-.62, -.1, z + .006, .045, .05, mat('#ffffff', .4), r2=.12, bevel=.004)                      # Schale mit Puderzucker
    ball(-.62, -.1, z + .055, .1, mat('#fffdf6', .95), (1, 1, .4), sub=3)
    cyl(.86, -.2, z, .05, .16, mat('#4fa8d8', .5), r2=.055, bevel=.006)                             # Becher mit Kochloeffeln
    for k in range(3):
        tube([(.86 + (k - 1) * .02, -.2, z + .05), (.86 + (k - 1) * .06, -.2 + k * .02, z + .3)], .008, hz); ball(.86 + (k - 1) * .065, -.2 + k * .02, z + .32, .026, hz, (.9, .4, 1.4), sub=3)
    box(.28, -.27, z, .16, .11, .1, mat('#5fa888', .6), .01); box(.28, -.27, z + .1, .07, .012, .004, '#2b2f45', 0)       # Kasse
bau(stand, -5.4, 6.2, Z0)
def schild():
    hz = mat('#a96a38', .75, wood=True)
    for s in (-1, 1):
        cyl(s * .5, 0, -.05, .025, 1.25, hz, seg=16)
    box(0, -.035, .78, 1.3, .04, .42, mat('#fff3d6', .8), .02); box(0, -.025, .75, 1.36, .035, .48, mat('#d8322a', .7), .02)
    text('Waffeln', 0, -.063, 1.0, .33, '#a8221e', extrude=.006)
bau(schild, -3.45, 6.95, Z0, -14)

# ---------- Fahnenstange ----------
FX, FY = 12, 5.2
cyl(FX, FY, Z0 - .05, .045, 8.0, mat('#fbfbf6', .45), r2=.036, seg=28); cyl(FX, FY, Z0 - .02, .13, .1, mat('#c9cdd6', .5), r2=.09, bevel=.015); ball(FX, FY, Z0 + 8.0, .085, mat('#e6b041', .3, .7), sub=4)
tuch(lambda u, v: (FX + .05 + u * 1.15, FY + .1 * math.sin(u * 7 + 1) * u, Z0 + 7.0 + v * .75 - .07 * u - .03 * math.sin(u * 5)), 26, 8, mat('#d8322a', .85))
tuch(lambda u, v: (FX + .05 + u * 1.15, FY + .1 * math.sin(u * 7 + 1) * u - .008, Z0 + 7.27 + v * .2 - .07 * u - .03 * math.sin(u * 5)), 26, 3, mat('#fffaf0', .85))
tuch(lambda u, v: (FX + .05 + u * 1.15, FY + .1 * math.sin(u * 7 + 1) * u + .008, Z0 + 7.27 + v * .2 - .07 * u - .03 * math.sin(u * 5)), 26, 3, mat('#fffaf0', .85))
tube([(FX - .055, FY - .02, Z0 + 1.0), (FX - .05, FY - .02, Z0 + 7.7)], .006, mat('#d9dce6', .8)); box(FX - .05, FY - .01, Z0 + .98, .05, .025, .12, mat('#c9cdd6', .4, .5), .008)

# ---------- Monika ----------
MO = (0, -9.4, Z0)
monika(*MO, 0, 0)

# ---------- Haeuschen aus elf Tueren ----------
FARBEN = ['#e8a08c', '#8fc3d8', '#f0d58a', '#a9cf9a', '#d8b0d8', '#f2b98a', '#9fd0c4', '#e9b3bd', '#b9c4ea', '#ecd9a8', '#c3dca0']
MESS, EISEN = mat('#e0ab45', .3, .65), mat('#5a5f78', .45, .3)
TH, DICK = 2.28, .05


def tuer(i, w=.63, h=TH, art=0, griff=1, loch=True):
    """alte Tuer: Unterkante Mitte im Ursprung, Aussenseite nach -y (Flaeche y 0), Koerper bis y +.05"""
    m = abgeblaettert(FARBEN[i % 11], wie=.64 + .01 * (i % 3), sk=6 + i % 4)
    hell = abgeblaettert('#%02x%02x%02x' % tuple(int(int(FARBEN[i % 11][j:j + 2], 16) * .75 + 255 * .25) for j in (1, 3, 5)), wie=.66)
    box(0, DICK / 2, .015, w - .012, DICK, h - .015, m, .006)
    felder = [((.14, .62), (.86, .5), (1.46, .7)), ((.14, .72), (1.02, 1.1)), ((.14, 1.0), (1.26, .9)), ((.14, .5), (.74, .5), (1.34, .82))][art % 4]
    for z, q in felder:
        b = w - .2
        for s, (dx, dz, sx, sz) in enumerate(((0, 0, b - .006, .03), (0, q - .03, b - .006, .03), (-b / 2 + .015, -.003, .03, q + .006), (b / 2 - .015, -.003, .03, q + .006))):
            box(dx, -.004, z + dz, sx, .022 + .006 * (s > 1), sz, m, .005)                      # nicht deckungsgleich, sonst schwarze Ecken
        box(0, .0, z + .05, b - .1, .014, q - .1, hell, .006)
    if loch:
        gx = griff * (w / 2 - .075)
        box(gx, -.006, .93, .055, .014, .24, MESS if i % 2 else EISEN, .006)
        tube([(gx, -.01, 1.1), (gx, -.055, 1.1), (gx - griff * .11, -.058, 1.095)], .0105, MESS if i % 2 else EISEN)
        cyl(gx, -.0145, .985, .012, .006, mat('#15132c', 1), rot=(90, 0, 0), seg=20); box(gx, -.0145, .955, .013, .006, .04, mat('#15132c', 1), 0)
    for z in (.35, h - .4):                                      # Baender
        box(-griff * (w / 2 - .06), -.006, z, .12, .012, .035, EISEN, .004)


def haeuschen(offen=0):
    """ohne die mittlere Tuer"""
    hz = mat('#a5703f', .8, wood=True)
    for i, x in enumerate((-1.28, -.64, .64, 1.28)):
        bau(lambda: tuer((0, 1, 3, 4)[i], art=i, griff=1 if x < 0 else -1), x, 0, 0)
    for s in (-1, 1):
        for k in range(2):
            bau(lambda: tuer(5 + (s > 0) * 2 + k, .87, art=k + 1, griff=1 if k else -1), s * 1.6, .5 + k * .88 if s < 0 else .5 + k * .88, 0, 90 * s)
    for k in range(2):
        bau(lambda: tuer(9 + k, 1.56, art=2 + k), -.79 + k * 1.58, 1.88, 0, 180)
    for x in (-1.6, 1.6):
        for y in (.045, 1.83):
            box(x - math.copysign(.03, x), y + (.03 if y < 1 else 0), 0, .06, .06, 2.3, hz, .008)
    box(0, .03, TH, 3.24, .06, .1, mat('#d9a566', .8, wood=True), .01); box(0, 1.85, TH, 3.24, .06, .1, hz, .01)
    for s in (-1, 1):
        box(s * 1.585, .94, TH, .06, 1.8, .1, mat('#d9a566', .8, wood=True), .01)
    for k in range(8):
        box(-1.44 + k * .412, .93, TH + .1, .4, 1.98, .035, mat(('#c08a55', '#b57f4b', '#c99561')[k % 3], .85, wood=True), .006)
    for k in range(6):
        box(0, .2 + k * .31, .0, 3.12, .3, .03, mat(('#b98450', '#ad7a47')[k % 2], .85, wood=True), .005)


HR = neu(haeuschen)
MZ = neu(lambda: bau(lambda: tuer(2, .63, art=0, griff=1), 0, 0, 0))
MA = neu(lambda: bau(lambda: bau(lambda: tuer(2, .63, art=0, griff=1), .315, 0, 0), -.315, .0, 0, 74))


def innen():
    """Lichtfinger aus den Schluesselloechern, Stroh"""
    fi, fl = mat('#fff3b8', 1, emit=1.6, alpha=.03), mat('#fff0a8', 1, emit=2.2)
    for a, b in (((-1.1, .06, 1.0), (.1, .92, .04)), ((-.46, .06, 1.0), (-.2, 1.5, .04)), ((.46, .06, 1.0), (.28, 1.3, .04)), ((1.1, .06, 1.0), (-.05, 1.72, .7)),
                 ((-1.55, .82, 1.0), (.55, 1.76, .3)), ((-1.55, 1.05, 1.0), (.3, .5, .04)), ((1.55, .82, 1.0), (-.55, 1.6, .04)), ((1.55, 1.05, 1.0), (-.3, 1.79, 1.35)), ((.1, 1.82, 1.0), (-.15, .5, .04))):
        a, b = Vector(a), Vector(b)
        o = cyl(0, 0, 0, .012, (b - a).length, fi, r2=.045, seg=16)
        o.location, o.rotation_euler = (a + b) / 2, (b - a).to_track_quat('Z', 'Y').to_euler()
        o.visible_shadow = False
        if b.z < .1:
            cyl(b.x, b.y, .032, .1 if b.x == .1 else .06, .004, fl, seg=28).scale = (1, 1.35, 1)
        else:
            cyl(b.x, b.y, b.z, .05, .006, fl, rot=(90, 0, 0), seg=24)
    st = mat('#ecc865', .9)
    for i in range(170):
        x, y, a = random.uniform(-1.4, 1.4), random.uniform(.25, 1.7), random.uniform(0, 3.14)
        q = random.uniform(.06, .16)
        tube([(x, y, .034), (x + math.cos(a) * q, y + math.sin(a) * q, .038 + random.uniform(0, .03))], .0045, st)
IN = neu(innen)
_pl = bpy.data.lights.new('innen', 'POINT'); _pl.energy, _pl.shadow_soft_size, _pl.color = 9, .3, rgb('#ffe2a8')[:3]
_plo = bpy.data.objects.new('innen', _pl); _plo.location = (.5, 1.2, 1.7); bpy.context.scene.collection.objects.link(_plo)
IN.append(_plo)


def liegend():
    """elf Tueren, nach hinten umgekippt"""
    def flach(i, x, y, z, dreh, kipp=0, seit=0, w=.63, art=0, griff=1):
        bau(lambda: tuer(i, w, art=art, griff=griff), x, y, z, dreh, kipp=(-90 + kipp, seit))
    flach(9, -.75, 1.15, .07, 8, 1, 0, 1.5, 2); flach(10, .85, 1.35, .07, -6, 1, 0, 1.5, 3)
    flach(5, -1.45, 2.05, .13, 13, 2, 0, .85, 1); flach(7, 1.6, 2.15, .13, -15, 2, 0, .85, 1, -1); flach(6, -.5, 2.25, .15, -5, 2, 0, .85, 2); flach(8, .62, 2.3, .16, 7, 2, 0, .85, 2, -1)
    for i, (x, y, z, r_, k, a) in enumerate(((-1.34, .2, .1, 5, 4, 0), (-.68, .16, .12, -3, 5, 1), (.0, .24, .11, 2, 5, 0), (.68, .17, .13, -4, 5, 2), (1.33, .22, .1, 4, 4, 3))):
        flach(i, x, y, z, r_, k, 0, .63, a, 1 if x < .1 else -1)
    hz = mat('#c99561', .85, wood=True)
    for x, y, r_, L in ((-1.9, 1.2, 72, 1.9), (2.0, 1.0, 100, 1.9), (.4, 4.35, 8, 2.6)):
        box(x, y, .03, L, .07, .06, hz, .01, r_)
    for x, y in ((-1.95, .35), (1.85, .3), (.3, 4.65)):                   # abgefallene Klinken
        tube([(x, y, .02), (x + .05, y + .02, .025), (x + .06, y + .12, .025)], .0105, MESS)
LI = neu(liegend)


_WIRFT = {o.name: o.visible_shadow for o in HR + MZ + MA + IN}


def zustand(tuer_='zu', haus_=True, liegt=False, wirft=True):
    """wirft=False: das Haeuschen wirft keinen Schlagschatten (Fahrten quer ueber die Wiese: dort darf es keinen Schatten zum Verstecken geben)"""
    for o in HR + MZ + MA + IN:
        o.visible_shadow = _WIRFT[o.name] and wirft
    zeigen(HR + (MZ if tuer_ == 'zu' else MA + IN), haus_)
    zeigen(MA + IN if tuer_ == 'zu' else MZ, False)
    zeigen(LI, liegt)


# ---------- Licht ----------
if ANS == 'a':
    ZUR = sonne(33, (.12, .99), 4.2, '#fff0d0', .3)
    himmelrund([(0, '#dff3ff'), (.12, '#a9dcff'), (.5, '#4aa3f0'), (1, '#3b8fe0')], .86, ZUR, '#fff2c4', 90, .75)
    sonnenscheibe(ZUR)
    zustand('zu')
    EXP = 0
elif ANS == 'b':
    himmelrund([(0, '#eef3f7'), (.15, '#d6e2ec'), (.5, '#aebfd2'), (1, '#9fb2c8')], 1.62)
    wolken([(-12, -75, 40, 9), (14, -78, 52, 11), (-34, -60, 34, 7), (40, -56, 30, 7), (-55, 20, 26, 6), (-30, 62, 30, 8), (18, 70, 34, 8), (62, 14, 28, 7)], '#f4f6fa', .32)
    zustand('zu', False, True)
    EXP = .02
else:
    ZUR = sonne(19, (.12, .99), 4.4, '#ffcf8e', .3)
    himmelrund([(0, '#ffe6b8'), (.1, '#ffd9a8'), (.3, '#b9d8ee'), (.8, '#6fb0e6')], .62, ZUR, '#fff0b8', 40, .8)
    sonnenscheibe(ZUR, c='#fff3c0')
    wolken([(-60, 45, 17, 5), (34, 68, 20, 6), (66, -34, 17, 5), (-70, -22, 19, 5)], '#fff0dc', .3)
    zustand('zu', False, True)
    EXP = .04

AN = {'du_wand': (0, -.3, 0), 'kante': (0, -.68, Z0), 'monika': MO, 'muendung': muendung(*MO), 'papa': (-1.25, -9.3, Z0), 'jule_monika': (-2.0, -8.9, Z0), 'du_zaun': (-14.4, 6.6, Z0), 'jule_zaun': (-13.2, 6.2, Z0),
      'stand': (-5.4, 6.2, Z0 + .78), 'becker_stand': (-5.2, 6.95, Z0), 'du_stand': (-6.4, 5.0, Z0), 'du_wiese': (-7.0, 3.7, Z0), 'jule_wiese': (-7.0, 2.35, Z0), 'stange': (FX, FY, Z0), 'wiebke_stange': (12.25, 5.25, Z0),
      'umkleide': (-15.6, 10.9, Z0), 'zaun_l': (-16.0, 8.4, Z0 + .92), 'zaun_r': (-11.0, 8.4, Z0 + .92), 'schluesselloch': (.24, -.02, .985), 'lichtpunkt': (.1, .92, .035),
      'uhr_kirche': ZB, 'dach_schule': (18, -26, 10.4), 'ente_b': (0, -.05, 0)}
camera((-4.2, -7.6, 2.2), (.3, .6, 1.15), 26)
render('e9_festwiese', ANS, AN, exposure=EXP)
