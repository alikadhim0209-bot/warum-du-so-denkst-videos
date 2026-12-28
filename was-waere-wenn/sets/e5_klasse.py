"""Folge 5: Klassenzimmer (Umbau von klasse a). Zustand = erster Buchstabe der Fahrt:
t heller Schneetag | n Sturmnacht (Fenster vorn eingeschlagen, Kuehlschrank ohne Tuer) | m Morgen danach, Sonne im kaputten Fenster.
Raum x -3.8..3.8, y -3.5..3.5. Tafel leer (Mitte -.45, Ebene y 3.385, z 1.07-2.33). Achse y .9 frei, Platz unter der Tafel frei.
Flaechen fuer Zeichnungen (H.wandbild): TAFEL y 3.385, EIS x -3.765 (y 1.36..2.64, z 1.33..2.67). Ei neun: EI9 (Unterkante, Ei .11 hoch).
Vorschau ohne Fahrt: ZU=n python3 sets/e5_klasse.py --view a"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from bl import _world, _sun
from e5_winter import *
ZU = zustand('tnm')
NACHT, KAPUTT = ZU == 'n', ZU in 'nm'
EI9 = (-3.055, -.87, .945)
TISCHE = ((-3.03, 1.35), (2.85, .95), (-2.7, -2.62), (-1.15, -2.62), (.4, -2.62))

exec(quelle('klasse', "light_room(sun=(50, 0, -32), power=2.0, ambient=.5, fill=55, h=3.0, y=0)", (
    ('((-2.75, 1.35), (2.85, .75), (-2.55, -1.0), (2.6, -1.15))', 'TISCHE'),
    ('(4, -5, 2, -3)[i]', '(0, -5, 2, -3, 3)[i]'),
    ("place(lambda: schoolbag('#8a5fd0', '#ffb52e'), -1.98, -.95, 0, 25)", "place(lambda: schoolbag('#8a5fd0', '#ffb52e'), -1.95, -2.75, 0, 12)"),
    ("place(lambda: schoolbag('#e23b30', '#3f7fd1'), 2.05, .6, 0, -20)", "place(lambda: schoolbag('#e23b30', '#3f7fd1'), 3.5, 1.45, 0, -80)"),
    ("cyl(.95, 3.1, 0, .13, .34, mat('#3f7fd1'), r2=.17); ball(.95, 3.1, .34, .09, '#fff6e0', lumpy=.6, sub=3)", ''),
    ('place(pult, 1.95, 2.35, 0, -6)', 'if not KAPUTT: place(pult, 1.95, 2.35, 0, -6)'),
    ("plant(-3.45, 3.1, 1.1, '#e8553c')", "if not KAPUTT: plant(-3.5, 3.2, .95, '#e8553c')"),
    ('\nW = 7.6\n', '\nW = 7.6\nif KAPUTT: pencils = lambda *a, **k: None\n'),
)), globals())

# ---------- Tafel leer, ABC weg ----------
fort([o for o in bpy.context.scene.objects if o.type == 'FONT'])
fort(-2.95, 2.1, 3.2, 3.45, 1.1, 2.35)
fort(-2.7, 1.8, 3.4, 3.5, 2.6, 3.0)
fort(-3.8, -3.55, -.62, .72, .1, .9)                            # Heizung vorn: dort steht die Buecherbank
fort(-4.2, -3.4, -1.1, 3.05, 1.0, 3.05)                         # alte Fenster mit Vorhaengen
fort([o for o in drin(-4.1, -3.79, -3.8, 3.8, -.1, 3.4) if o.dimensions.z > 3])
F = 'Baloo2-ExtraBold.ttf'
# Kalender: 21 Blaetter (so lange brueten sie), abends und morgens alle bis auf das letzte durchgestrichen
box(tx, B - .02, 2.56, 3.36, .03, .34, mat('#b8763a', wood=True), .012)
for i in range(21):
    x = tx - 1.55 + i * .155
    box(x, B - .042, 2.595, .135, .012, .27, '#fff8e6' if i < 20 else '#ffe28a', .004)
    box(x, B - .05, 2.815, .135, .006, .05, '#e8553c', 0)
    text(str(i + 1), x, B - .052, 2.71, .105, '#2b2f55', extrude=.001, font=F)
    if KAPUTT and i < 20:
        for s in (-1, 1):
            o = box(x, B - .057, 0, .15, .004, .014, '#e23b30', 0)
            o.location.z, o.rotation_euler = 2.7, (0, s * .85, 0)

# Kinderbilder an einer Leine unter der Tafel, links neben den Sitzplaetzen, und zwei Steckdosen
tube([(-2.95 + i * .15, 3.475, .88 - .05 * math.sin(i / 9 * math.pi)) for i in range(10)], .005, '#fff8e6')
for i in range(3):
    drawing(-2.72 + i * .45, 3.468, .5 + .012 * (i % 2), i * 2 + 1); box(-2.72 + i * .45, 3.462, .83, .022, .02, .055, '#e8553c', .003)
for x in (1.15, 1.27):
    box(x, 3.485, .34, .1, .02, .1, '#fffaf0', .012); cyl(x, 3.475, 0, .034, .012, '#e2dccb', rot=(90, 0, 0)).location.z = .39

# ---------- Fensterwand mit zwei echten Oeffnungen ----------
XW, FZ0, FZ1, FB = -3.8, 1.3, 2.7, 1.35
FY = (.1, 2.0)
wm = mat('#f3c877', noise=.05, noise_scale=1.5)
box(-3.9, 0, 0, .2, 7.4, FZ0, wm, 0); box(-3.9, 0, FZ1, .2, 7.4, 3.3 - FZ1, wm, 0)
ka = [-3.7, FY[0] - FB / 2, FY[0] + FB / 2, FY[1] - FB / 2, FY[1] + FB / 2, 3.7]
for a, b in ((0, 1), (2, 3), (4, 5)):
    box(-3.9, (ka[a] + ka[b]) / 2, FZ0, .2, ka[b] - ka[a], FZ1 - FZ0, wm, 0)
WEISS = mat('#fff8ee', .6)


def rahmen(y, kreuz=True):
    for s in (-1, 1):
        box(-3.83, y + s * (FB / 2 - .02), FZ0, .16, .08, FZ1 - FZ0, WEISS, .012)
    for z in (FZ0 - .02, FZ1 - .06):
        box(-3.835, y, z, .17, FB, .08, WEISS, .012)
    box(-3.74, y, FZ0 - .07, .24, FB + .22, .06, WEISS, .015)
    if kreuz:
        box(-3.84, y, FZ0, .06, .055, FZ1 - FZ0, WEISS, .01)
        box(-3.841, y, FZ0 + (FZ1 - FZ0) * .62, .055, FB, .055, WEISS, .01)


def vorhang(y, seiten=(-1, 1)):
    tube([(-3.66, y - (.95 if -1 in seiten else .5), 2.86), (-3.66, y + .95, 2.86)], .02, mat('#8a5a33'))
    vm = mat('#ff8f4a', .95)
    for s in seiten:
        stelle(lambda: curtain(-.17, .17, 0, 1.72, vm, 4, .035, 0), -3.66, y + s * .8, 1.14, 90)


glas = mat('#dff3ff', .05, alpha=.10)
rahmen(FY[1])
if not KAPUTT:
    rahmen(FY[0])
    for y in FY:
        box(-3.87, y, FZ0, .012, FB, FZ1 - FZ0, glas, 0)
        for s in (-1, 1):                                      # Frost in den Ecken
            wulst(-3.86, y - .55, -3.86, y + .55, FZ0 + .07, .05) if s < 0 else None
    vorhang(FY[0], (1,)); vorhang(FY[1])
    for i, (c, k) in enumerate((('#ffffff', 0), ('#ffffff', 1), ('#ffffff', 2))):    # Papiersterne am Fenster
        for a in range(3):
            o = box(-3.852, 1.62 + i * .36, 0, .004, .02, .24, c, 0)
            o.location.z, o.rotation_euler = 2.42 - .12 * (i % 2), (a * 1.047, 0, 0)

# ---------- niedrige Buecherbank unter dem vorderen Fenster ----------
hz = mat('#b8763a', wood=True)
box(-3.45, .1, .4, .47, 1.38, .05, mat('#c98746', wood=True), .012)
for y in (-.56, .1, .76):
    box(-3.45, y, 0, .44, .045, .4, hz, .008)
box(-3.45, .1, .02, .44, 1.34, .035, hz, .005); box(-3.665, .1, .02, .02, 1.34, .38, mat('#8f5a2c', wood=True), 0)
_r = random.Random(4)
for y0 in (-.52, .14):
    y = y0
    while y < y0 + .52:
        w = _r.uniform(.03, .055)
        box(-3.47, y + w / 2, .055, .26, w * .94, _r.uniform(.2, .3), _r.choice(['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#f4efe2', '#8a5fd0', '#f08aa8']), .005)
        y += w

# ---------- Flurtuer rechts, Lichtschalter, Bild ----------
TY = -.6
box(3.79, TY, 0, .06, 1.16, 2.26, WEISS, .012)
box(3.765, TY, .01, .05, .98, 2.14, mat('#4f86b8', .55), .012)
for z, h in ((.2, .7), (1.05, .28)):
    box(3.742, TY, z, .02, .74, h, mat('#6aa0cf', .55), .012)
box(3.742, TY, 1.46, .02, .5, .42, mat('#fff3d2' if not NACHT else '#33406e', .3, emit=.35 if not NACHT else .1), .012)
for q in (-.12, .12):
    box(3.733, TY + q, 1.46, .012, .02, .42, mat('#4f86b8', .55), 0)
box(3.733, TY, 1.66, .012, .5, .02, mat('#4f86b8', .55), 0)
box(3.735, TY + .39, .98, .02, .07, .2, mat('#c9ccd6', .3, .6), .008)          # Schild und Klinke
tube([(3.72, TY + .39, 1.1), (3.66, TY + .39, 1.1), (3.655, TY + .24, 1.1)], .015, mat('#d9dce6', .25, .7))
box(3.785, TY + .82, 1.05, .02, .09, .13, '#fffaf0', .006); box(3.773, TY + .82, 1.08, .012, .045, .07, '#e9e2d0', .004)
stelle(lambda: (box(0, -.02, 0, .72, .03, .92, mat('#8a5a33', wood=True), .012), box(0, -.04, .05, .62, .012, .82, '#8fd3f4', 0),
                prism([(-.31, 0), (.31, 0), (.31, .3), (.1, .52), (-.06, .32), (-.18, .42), (-.31, .22)], .008, mat('#f4f8ff'), (0, -.05, .05)),
                ball(.16, -.05, .7, .07, '#ffcf4a', scale=(1, .1, 1), sub=3)), 3.8, -1.95, 1.25, -90)
stelle(lambda: (box(0, -.14, 0, 1.3, .28, .78, mat('#c98746', wood=True), .012), box(0, -.285, .06, 1.2, .012, .66, mat('#5fae9a', .8), 0),
                [box(-.4 + i * .4, -.292, .12, .35, .012, .54, mat(('#ffcf5a', '#ff8a5c', '#8fce6a')[i], .7), .008) for i in range(3)],
                [ball(-.27 + i * .4, -.305, .4, .018, '#fff3dc', sub=2) for i in range(3)],
                books(-.5, -.14, .78, 7), box(.34, -.15, .78, .36, .22, .16, mat('#6cc4e8'), .02)), 3.8, -2.35, 0, -90)

# ---------- Gegenwand (hinten) mit Garderobe ----------
gegenwand(-3.5, 7.6, 3.3, wm, sockel=mat('#5fae9a', noise=.05), sockelh=1.188)
G = -3.5


def garderobe():
    box(0, -.03, 1.55, 4.3, .06, .16, mat('#b8763a', wood=True), .02)
    for i, c in enumerate(('#e8553c', '#3f7fd1', '#ffb52e', '#8a5fd0', '#5db04a', '#f08aa8', '#2f9ad8')):
        x = -1.86 + i * .62
        tube([(x, -.06, 1.62), (x, -.14, 1.6), (x, -.15, 1.65)], .012, mat('#e0a83a', .3, .7))
        if i in (1, 5):
            place(lambda: schoolbag(c, '#ffd23e' if i == 1 else '#ff8a5c'), x, -.14, 1.18)
        else:
            jm = mat(c, .95, noise=.1)
            ball(x, -.14, 1.22, .3, jm, scale=(.62, .34, 1.15), lumpy=.1)
            for s in (-1, 1):
                o = ball(x + s * .19, -.15, 1.18, .22, jm, scale=(.3, .34, 1.25)); o.rotation_euler = (0, s * -.12, 0)
            ball(x, -.19, 1.5, .09, jm, scale=(1.2, .6, .6))
            box(x, -.25, 1.0, .012, .01, .42, '#fff3dc', 0)
    box(0, -.2, .3, 4.3, .34, .045, mat('#c98746', wood=True), .012)
    for x in (-2.1, -.7, .7, 2.1):
        box(x, -.2, 0, .05, .3, .3, mat('#a5642f', wood=True), .01)
    for i, c in enumerate(('#e23b30', '#3f7fd1', '#ffb52e', '#5db04a', '#ff6f91', '#8a5fd0')):
        for s in (0, .11):
            ball(-1.8 + i * .66 + s, -.22, .045, .07, mat(c), scale=(.62, 1.4, .65), sub=3)


geist(stelle(garderobe, -.9, G, 0, 180))
geist(stelle(lambda: (box(0, -.03, 0, 2.0, .05, 1.05, mat('#b8763a', wood=True), .02), box(0, -.06, .06, 1.88, .01, .93, mat('#dfa863', 1, noise=.2, noise_scale=30), 0),
                      [drawing(-.72 + i % 4 * .48, -.066, .13 + i // 4 * .44, i * 3 + i // 4) for i in range(8)]), 2.55, G, 1.45, 180))
# Deckenlampen
for x, y in ((-1.6, .2), (1.6, .2)):
    geist(cyl(x, y, 2.95, .012, .35, '#fff8ee'), ball(x, y, 2.86, .2, mat('#fff3d2', .5, emit=.5 if ZU == 't' else .05), scale=(1, 1, .7)))

# ---------- der umgebaute Kuehlschrank ----------
KX0, KX1, KY0, KY1, KZ0, KZ1 = -3.76, -2.96, -1.44, -.66, .07, 1.74
kw, kb, kin = mat('#edf4f8', .35), mat('#a9d8ec', .4), mat('#dcecf4', .5, emit=0 if NACHT else .12)
kx, ky, kt, kh = (KX0 + KX1) / 2, (KY0 + KY1) / 2, KX1 - KX0, KY1 - KY0
for x in (KX0 + .1, KX1 - .1):
    for y in (KY0 + .1, KY1 - .1):
        cyl(x, y, 0, .035, .08, '#3b3f55')
box(KX0 + .03, ky, KZ0, .06, kh, KZ1 - KZ0, kw, .01)
for y in (KY0 + .035, KY1 - .035):
    box(kx, y, KZ0, kt, .07, KZ1 - KZ0, kw, .03)
box(kx, ky, KZ1 - .08, kt - .002, kh - .002, .08, kw, .03); box(kx, ky, KZ0, kt - .002, kh - .002, .08, kw, .03)
box(kx - .02, ky, KZ0 + .06, kt - .1, kh - .12, .02, kin, 0)
box(KX0 + .068, ky, KZ0 + .08, .012, kh - .15, KZ1 - KZ0 - .16, kin, 0)
box(kx + .01, ky, 1.42, kt - .04, kh - .13, .04, kb, .008)
box(kx + .3, ky, 1.462, .03, kh - .16, .2, mat('#c9e6f4', .4), .012)                    # Eisfach mit Schneeflocke
for a in range(3):
    o = box(KX1 - .062, ky, 0, .006, .016, .15, '#3f8fe0', 0); o.location.z, o.rotation_euler = 1.56, (a * 1.047, 0, 0)
box(kx, ky, .83, kt - .06, kh - .13, .03, kb, .008)
for i in range(7):                                                                      # Rost unten, Handtuch darauf
    tube([(KX0 + .1, KY0 + .12 + i * .09, .46), (KX1 - .06, KY0 + .12 + i * .09, .46)], .006, mat('#c9ccd6', .3, .6))
box(kx + .05, ky - .05, .468, .44, .4, .06, mat('#ffcf5a', .95), .025); box(kx + .05, ky - .05, .53, .42, .38, .05, mat('#ff8a5c', .95), .022)
box(kx + .08, ky + .02, .16, .5, .46, .22, mat('#d2a060', .9, noise=.2, noise_scale=20), .02)
# Eierfach: drei Holzstufen, neun Strohnester mit Nummer
ho = mat('#dca868', .7, wood=True)
stroh = [mat(c, .95) for c in ('#f0cf6a', '#e6bc4c', '#f7dd8c')]


def ei(x, y, z, n, c='#fbeedd', s=1.0, schief=0):
    V, Fl, seg, rg = [], [], 20, 14
    for j in range(rg + 1):
        t = j / rg * math.pi
        r = .043 * math.sin(t) * (1 + .13 * math.cos(t)) * s
        for q in range(seg):
            V.append((x + math.cos(q / seg * 6.2832) * r, y + math.sin(q / seg * 6.2832) * r, z + (.055 - .055 * math.cos(t)) * s))
    Fl = [(j * seg + q, j * seg + (q + 1) % seg, (j + 1) * seg + (q + 1) % seg, (j + 1) * seg + q) for j in range(rg) for q in range(seg)]
    bl_ = _netz_(V, Fl, mat(c, .5))
    o = text(str(n), x + .0415 * s, y, z + .056 * s, .052 * s, '#2b2f55', rot=(90, 0, 90), extrude=.0035, font=F)
    if schief:
        o.rotation_euler.rotate_axis('Z', math.radians(schief))
    return bl_


from e5_winter import _netz as _netz_
NEST = []
for r in range(3):
    zt = .945 + (2 - r) * .062
    xm = -3.055 - (2 - r) * .17
    box(xm, ky, .86, .168, kh - .16, zt - .86 - .012, ho, .006)
    for q in range(3):
        n = r * 3 + q + 1
        y = -1.23 + q * .18
        NEST.append((xm, y, zt))
        for i in range(42):
            a = _r.uniform(0, 6.28); rr = .05 + _r.uniform(-.012, .013)
            tube([(xm + math.cos(a + d) * rr, y + math.sin(a + d) * rr, zt + .001 + .02 * _r.random() * (1 - abs(rr - .05) * 40)) for d in (-.55, -.2, .2, .55)], .0032, stroh[i % 3])
        if ZU == 't':
            ei(xm, y, zt, n, ['#fbeedd', '#f7e2c8', '#fff4e6'][n % 3], .92 if n == 9 else 1, 14 if n == 9 else 0)
        if r == 2 or KAPUTT:                                    # Nummer am Nest
            box(xm + .078, y + .058, zt - .012, .006, .048, .044, '#fff8e6', .002)
            text(str(n), xm + .083, y + .058, zt + .009, .036, '#e23b30' if n == 9 else '#2b2f55', rot=(90, 0, 90), extrude=.001, font=F)
def schale(x, y, z, kipp, dreh, s=1.0, hoch=1.5):
    """Leere Eierschale: halbes Ei mit gezacktem Rand, Oeffnung nach oben, um kipp Grad zum Raum (+x) geneigt."""
    seg, rg = 22, 8
    K = Matrix.Rotation(math.radians(dreh), 3, 'Z') @ Matrix.Rotation(math.radians(kipp), 3, 'Y')
    def haut(d):
        P = []
        for j in range(rg + 1):
            for q in range(seg):
                t = j / rg * (hoch + (.2 if q % 2 else -.1) + .1 * math.sin(q * 2.3))
                r = .043 * math.sin(t) * d * s
                P.append(K @ Vector((math.cos(q / seg * 6.2832) * r, math.sin(q / seg * 6.2832) * r, -.05 * math.cos(t) * d * s)))
        return P
    A, B = haut(1), haut(.9); u = z + .003 - min(v.z for v in A)
    A, B = ([(v.x + x, v.y + y, v.z + u) for v in L] for L in (A, B))
    F_ = [(j * seg + q, j * seg + (q + 1) % seg, (j + 1) * seg + (q + 1) % seg, (j + 1) * seg + q) for j in range(rg) for q in range(seg)]
    _netz_(A, F_, mat('#fbeedd', .6))
    n = len(A); R = [(rg * seg + q, rg * seg + (q + 1) % seg, n + rg * seg + (q + 1) % seg, n + rg * seg + q) for q in range(seg)]
    _netz_(B, [f[::-1] for f in F_], mat('#d9b48c', .7)); _netz_(A + B, R, mat('#fffaf0', .5), False)


if KAPUTT:                                                      # acht sind geschluepft: offene Schalen in den Nestern
    for n, (x, y, z) in enumerate(NEST[:8]):
        for k in range(1 + n % 2):
            dx, dy, w1, w2 = _r.uniform(-.015, .015), _r.uniform(-.02, .02), _r.uniform(-.8, .8), _r.uniform(-.8, .8)
            if k == 0: schale(x - .008, y + dy * .4 - (.014 if n % 2 else 0), z, 32 + 14 * w1, -25 + 25 * w2)
            else: schale(x + .03 + dx * .3, y + .034, z + .012, 62, 20 + 20 * w1, .78, 1.15)      # abgesprengte Kappe
# Heizlampe, Thermostat vom Heizkoerper, Kabel, Klebeband
cyl(kx, ky, 1.375, .05, .045, '#5a5f70', r2=.03); ball(kx, ky, 1.36, .038, mat('#ffd98a' if ZU == 't' else '#8a8f9f', .3, emit=2.5 if ZU == 't' else 0), sub=3)
ty_ = KY0 - .01
cyl(-3.22, ty_ - .1, 1.2, .062, .12, mat('#fffaf0', .5), rot=(90, 0, 0), bevel=.012).location.z = 1.25
for i in range(10):
    a = i * .628
    box(-3.22 + math.cos(a) * .061, ty_ - .1, 1.25 + math.sin(a) * .061 - .006, .012, .1, .012, '#e2dccb', .003)
cyl(-3.22, ty_ - .17, 1.2, .05, .03, mat('#e8553c', .5), rot=(90, 0, 0)).location.z = 1.25
text('5', -3.22, ty_ - .192, 1.25, .06, '#ffffff', extrude=.002, font=F)
tube([(-3.22, ty_ - .02, 1.25), (-3.36, ty_ - .02, 1.2), (-3.42, ty_ - .015, .95), (-3.36, ty_ - .02, .6), (-3.55, ty_ - .02, .35), (-3.72, ty_ - .02, .3)], .012, '#e8553c')
tube([(-3.1, ty_, 1.62), (-3.05, ty_ - .04, 1.5), (-3.12, ty_ - .03, 1.33), (-3.2, ty_ - .02, 1.3)], .009, '#3f7fd1')
tube([(-3.5, ky, 1.74), (-3.52, ky + .1, 1.86), (-3.72, ky + .12, 1.9), (-3.78, ky + .1, 1.55)], .012, '#2b2f55') if not KAPUTT else None
tb = mat('#b9bec9', .35, .2)
for (x, y, z, sx, sy, sz, w) in ((-3.3, KY0 - .004, 1.42, .34, .006, .055, 8), (-3.45, KY0 - .004, 1.0, .055, .006, .26, 0), (-3.1, KY0 - .004, .8, .3, .006, .055, -12)):
    o = box(x, y, z, sx, sy, sz, tb, .001); o.rotation_euler = (0, math.radians(w), 0)
for (y, z, w) in ((KY0 + .05, 1.5, 6), (KY1 - .06, 1.05, -8), (KY0 + .06, .6, 10)):
    o = box(KX1 + .003, y, z, .006, .13, .05, tb, .001); o.rotation_euler = (math.radians(w), 0, 0)
box(-3.5, KY0 - .006, 1.5, .3, .006, .16, '#d9a86a', .002); text('BITTE LEISE', -3.5, KY0 - .012, 1.58, .05, '#5a3216', extrude=.001, font=F)
box(-3.4, ky - .12, KZ1, .34, .26, .14, mat('#4a5068', .6), .02); box(-3.225, ky - .12, KZ1 + .04, .008, .16, .06, mat('#ff6a4a' if ZU == 't' else '#5a3038', .4, emit=.8 if ZU == 't' else 0), .002)


point(KX1 - .16, ky, 1.33, {'t': 2.2, 'n': .8, 'm': .5}[ZU], '#b9c8ff' if NACHT else '#ffe2b0', .05)
# Schautafel an der Fensterwand: Ei, Riss, Kueken
stelle(lambda: (box(0, -.015, 0, 1.0, .02, .8, '#fff6e0', .004), box(0, -.022, .8, 1.06, .04, .045, mat('#8a4b2d', wood=True), .012), box(0, -.022, -.03, 1.06, .04, .045, mat('#8a4b2d', wood=True), .012),
                [ball(x, -.03, .42, .13, c, scale=(.8, .08, 1.05), sub=4) for x, c in ((-.32, '#f2d3ae'), (0, '#f2d3ae'))], ball(.32, -.03, .38, .14, '#ffd23e', scale=(1, .08, 1), sub=4), ball(.32, -.036, .55, .09, '#ffd23e', scale=(1, .1, 1), sub=4),
                ball(.29, -.046, .57, .014, '#2b2f55', sub=2), ball(.35, -.046, .57, .014, '#2b2f55', sub=2), prism([(-.03, 0), (.03, 0), (0, -.04)], .008, mat('#ff8a3c'), (.32, -.048, .545)),
                tube([(-.09, -.044, .44), (-.05, -.044, .48), (-.02, -.044, .42), (.03, -.044, .47), (.06, -.044, .43), (.1, -.044, .46)], .006, '#5a3a22'),
                [tube([(x - .035, -.03, .42), (x + .035, -.03, .42), (x + .015, -.03, .445), (x + .035, -.03, .42), (x + .015, -.03, .395)], .006, '#5a3a22') for x in (-.17, .16)],
                [box(x, -.03, .14, .22, .006, .02, '#8a7f9a', 0) for x in (-.32, 0, .32)]), -3.8, -2.35, 1.42, 90)


def flocke_ei():
    """zwei Schilder: Schneeflocke 28, Spiegelei 42 (innen auf der Tuer, sichtbar, solange sie offen steht)"""
    box(.21, -.045, 1.22, .3, .008, .36, mat('#d8ecff', .7), .004)
    for a in range(3):
        o = box(.21, -.052, 0, .016, .005, .17, '#3f8fe0', 0); o.location.z, o.rotation_euler = 1.46, (0, a * 1.047, 0)
    text('28', .21, -.052, 1.3, .13, '#2f6fd0', extrude=.002, font=F)
    box(.54, -.045, 1.22, .3, .008, .36, mat('#fff1d0', .7), .004)
    ball(.54, -.05, 1.46, .085, '#ffffff', scale=(1.1, .06, .85), lumpy=.35, sub=3); ball(.555, -.056, 1.465, .036, '#ffb52e', scale=(1, .25, 1), sub=3)
    text('42', .54, -.052, 1.3, .13, '#e2452f', extrude=.002, font=F)


def tuer_oben():
    box(.375, 0, .93, .75, .07, .79, kw, .025); box(.375, -.038, .99, .64, .012, .68, kin, .004)
    flocke_ei()
    box(.68, .05, 1.0, .03, .04, .5, mat('#c9ccd6', .3, .6), .01)


def tuer_unten():
    box(.375, 0, .1, .75, .07, .83, kw, .025); box(.375, -.038, .16, .64, .012, .7, kin, .004)
    for z in (.2, .56):
        box(.375, -.09, z, .62, .1, .02, kb, .006); box(.375, -.138, z, .62, .012, .09, kb, .006)
    o = box(.3, -.047, .42, .4, .004, .05, tb, .001); o.rotation_euler = (0, .3, 0)


if ZU == 't':
    stelle(lambda: (tuer_oben(), tuer_unten()), KX1 + .035, KY1 - .02, .0, 52)
    for z in (.3, 1.5):
        cyl(KX1 + .02, KY1 - .02, z, .018, .1, mat('#c9ccd6', .3, .6))
else:                                                           # in zwei Teilen: oben an der Wand, unten am Boden (Innenseite zu uns)
    stelle(tuer_oben, -3.2, -2.28, -.86, 90, kipp=(-14, 0, 0))     # lehnt an der Wand, Schilder sichtbar
    stelle(tuer_unten, -1.62, -1.62, .045, -31, kipp=(-90, 0, 0))
    for x, y, a in ((-2.35, -1.72, 20), (-1.5, -1.05, 70), (-1.95, -1.2, 130)):
        box(x, y, .002, .1, .035, .012, kw, .004, a)

# ---------- draussen ----------
SCHNEE[0] = '#dfe8ff' if ZU == 't' else '#e4e4ff'
aussen = []
aussen += neu(lambda: feld(-60, -45, -4.02, 45, lambda x, y: (.95 if KAPUTT else .3) + .25 * rausch(x, y, .22) + max(0, -x - 14) * .03, 1.2))
for x, y, w, d, h, wa, ro in ((-34, 12.5, 7, 6, 4.4, '#f2b8a0', '#a8482f'), (-33, 23, 6, 6, 4.8, '#a9d8d0', '#b3533a'), (-20, -3.5, 6, 6, 4.4, '#ffe09a', '#c65a3a'), (-22, 17.5, 6, 6, 4.8, '#ffe09a', '#c65a3a'), (-25, -16, 6.4, 6, 4.8, '#fbe3b8', '#8f4a5a')):
    aussen += neu(winterhaus, x, y, w, d, h, wa, ro, 90, lit=0)
aussen += neu(lambda: [tanne(x, y, h, 1.2) for x, y, h in ((-14, 2.3, 3.3), (-15, 12.0, 5.0), (-13.5, -6.2, 4.2), (-21, 9.9, 3.6))])
aussen += neu(lambda: [kahl(x, y, h, 1.1, seed=i) for i, (x, y, h) in enumerate(((-13, 8.6, 5.0), (-14.5, -1.6, 4.6), (-11, -11.5, 5.0)))])
geist(aussen)

if not KAPUTT:
    pass
else:
    # ---------- Sturmschaden ----------
    rahmen(FY[0], False)
    ho_w = WEISS
    for (y0, z0, y1, z1) in ((.1, FZ0, .13, FZ0 + .34), (.1, FZ1, .07, FZ1 - .22), (.75, FZ0 + .87, .5, FZ0 + .8), (-.55, FZ0 + .87, -.42, FZ0 + .9)):   # Reste vom Kreuz
        rohr([(-3.84, y0, z0), (-3.84, (y0 + y1) / 2, (z0 + z1) / 2), (-3.83, y1, z1)], .03, .024, ho_w, 5)
    gs = mat('#bfe0f2', .08, emit=.12)
    def scherbe(P, x=-3.85, t=.008):
        me = bpy.data.meshes.new('gs'); bm = bmesh.new()
        a = [bm.verts.new((x, p[0], p[1])) for p in P]; b = [bm.verts.new((x + t, p[0], p[1])) for p in P]
        bm.faces.new(a); bm.faces.new(b[::-1])
        for i in range(len(P)):
            j = (i + 1) % len(P); bm.faces.new((a[i], b[i], b[j], a[j]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new('gs', me); bpy.context.scene.collection.objects.link(o); me.materials.append(gs); return o
    yl, yr, zu_, zo = FY[0] - FB / 2 + .03, FY[0] + FB / 2 - .03, FZ0 + .05, FZ1 - .05
    for P in ([(yr, zu_), (yr - .3, zu_), (yr - .12, zu_ + .12), (yr - .16, zu_ + .3), (yr, zu_ + .42)], [(yr, zo), (yr - .34, zo), (yr - .2, zo - .16), (yr - .1, zo - .14), (yr, zo - .36)],
              [(yl, zu_), (yl + .26, zu_), (yl + .1, zu_ + .1), (yl, zu_ + .26)], [(.02, zo), (.26, zo), (.16, zo - .2)], [(yr - .5, zu_), (yr - .36, zu_), (yr - .42, zu_ + .11)], [(yr, 1.9), (yr - .1, 2.0), (yr, 2.12)]):
        scherbe(P)
    # der Ast: oben links herein, liegt auf dem Kuehlschrank
    am = mat('#6f4c36', .9, noise=.35, noise_scale=7, bump=.5)
    A_ = [(-5.6, .75, 4.1), (-4.7, .2, 3.05), (-3.85, -.3, 2.28), (-3.4, -.72, 2.0), (-3.05, -1.12, 1.9), (-2.72, -1.45, 1.86)]
    rohr(A_, .15, .055, am, 12); rohr([(p[0], p[1], p[2] + .09 - i * .012) for i, p in enumerate(A_)], .12, .035, schnee(), 9)
    for P, r in (([(-3.4, -.72, 2.0), (-3.0, -.62, 2.12), (-2.62, -.66, 2.08), (-2.3, -.5, 2.16)], .045), ([(-3.05, -1.12, 1.9), (-2.78, -.96, 1.86), (-2.6, -.9, 1.93)], .03), ([(-2.72, -1.45, 1.86), (-2.45, -1.6, 1.92), (-2.25, -1.62, 1.82)], .03),
                 ([(-3.6, -.52, 2.1), (-3.45, -.35, 2.42), (-3.2, -.3, 2.6)], .035), ([(-3.2, -.95, 1.95), (-3.25, -1.3, 2.12), (-3.1, -1.55, 2.2)], .032), ([(-3.0, -.62, 2.12), (-2.85, -.45, 2.3)], .02), ([(-2.45, -1.6, 1.92), (-2.3, -1.75, 2.05)], .018), ([(-4.7, .2, 3.05), (-4.4, .7, 3.4), (-4.1, 1.0, 3.9)], .06)):
        rohr(P, r, r * .4, am, 8)
        if r > .025:
            rohr([(p[0], p[1], p[2] + r * .8) for p in P], r * .8, r * .3, schnee(), 7)
    # zweites Fenster: dick vereist, matt
    eis = mat('#a9cdf0' if NACHT else '#cfe6fb', .35, emit=.10 if NACHT else .35, noise=.16, noise_scale=5, bump=.25)
    box(-3.8, FY[1], FZ0 + .05, .07, FB - .08, FZ1 - FZ0 - .1, eis, .01)
    for a, b, c, d, r in ((FY[1] - .6, FY[1] + .6, FZ0 + .06, 0, .1), (FY[1] - .58, FY[1] + .58, FZ1 - .1, 0, .06)):
        wulst(-3.76, a, -3.76, b, c, r)
    for s in (-1, 1):
        for i in range(9):
            ball(-3.77, FY[1] + s * (FB / 2 - .06 - .015 * math.sin(i * 2)), FZ0 + .12 + i * .145, .075, schnee(), scale=(.5, .8, 1.15), lumpy=.25, sub=2)
    fm = mat('#dcecff' if NACHT else '#ffffff', .6, emit=.06 if NACHT else .25)                     # Eisblumen vom Rand her
    for y0, z0, w0, L0 in ((1.42, 1.44, 40, .5), (1.66, 1.42, 75, .34), (2.58, 1.44, 140, .46), (2.3, 1.42, 104, .3), (2.58, 2.56, 215, .42), (1.42, 2.56, -40, .4), (2.6, 2.0, 172, .28), (1.4, 1.95, 12, .26)):
        w_ = math.radians(w0); P = [(-3.763, y0 + math.cos(w_ + i * .07) * L0 * i / 7, z0 + math.sin(w_ + i * .07) * L0 * i / 7) for i in range(8)]
        rohr(P, .009, .002, fm, 5)
        for i in range(1, 7):
            for s in (-1, 1):
                L1 = L0 * .34 * (1 - i / 8); w1 = w_ + s * .85
                rohr([P[i], (-3.763, P[i][1] + math.cos(w1) * L1 * .6, P[i][2] + math.sin(w1) * L1 * .6), (-3.763, P[i][1] + math.cos(w1 - s * .3) * L1, P[i][2] + math.sin(w1 - s * .3) * L1)], .006, .0015, fm, 4)
    zapfen(-3.72, FY[1] - .6, -3.72, FY[1] + .6, FZ0 - .05, 9, (.05, .2), .018)
    vorhang(FY[1])
    vm = mat('#ff8f4a', .95)
    tube([(-3.66, .55, 2.86), (-3.66, 1.05, 2.86)], .02, mat('#8a5a33')); stelle(lambda: curtain(-.17, .17, 0, 1.72, vm, 4, .035, 0), -3.66, .9, 1.14, 90)
    # Schnee: Bank, Wehe am Boden, Kuehlschrank, erste Tischreihe, Lehrertisch, Fensterbrett, Kreideleiste
    decke(-3.68, -.62, -3.22, .8, .452, .11, frei=lambda x, y: 1.2 - max(abs(y - .0) / .3, abs(x - .04) / .28) * 1.0)
    decke(-3.86, -.55, -3.62, .75, FZ0 - .012, .09, frei=lambda x, y: 1.1 - abs(y) / .33)
    feld(-3.8, -.62, -2.55, 2.2, lambda x, y: -.012 + .30 * max(0, 1 - (x + 3.8) / (.62 + .22 * rausch(1, y, 1.5) + (.35 if y > .75 else 0))) ** 1.6 * min(1, max(0, (y + .62) / .3)) * min(1, max(0, (2.2 - y) / .6)), .05)
    decke(-3.74, -1.42, -2.98, -.68, KZ1, .09)
    for i, (x, y) in enumerate(TISCHE[:2]):
        r = (0, -5)[i]
        decke(x - .57, y - .28, x + .57, y + .28, .704, .15 if i == 0 else .08, r)
        decke(x - .2, y - .67, x + .2, y - .28, .464, .1 if i == 0 else .05, r)
    for x, y, a, b, w in ((-1.75, 2.35, .85, .3, 20), (-2.0, .28, .95, .34, 8), (.7, 1.9, .6, .2, 25), (-.9, -.6, .95, .27, -12), (1.9, -.35, .6, .2, -5), (1.0, 3.05, .7, .22, 0), (3.3, 2.05, .45, .4, 0), (-3.2, 3.0, .6, .5, 0), (.8, -1.5, .75, .22, -15), (-2.2, 3.15, .6, .3, 0), (.05, .4, .55, .16, 10)):
        k, c_, s_ = _r.uniform(0, 50), math.cos(math.radians(w)), math.sin(math.radians(w))    # flache Schneezungen in Windrichtung (Boden bleibt z 0, hoechstens 4 cm)
        def zunge(u, v):
            p, q = ((u - x) * c_ + (v - y) * s_) / a, (-(u - x) * s_ + (v - y) * c_) / b
            return -.012 + .054 * min(1, max(0, 1.0 - p * p - q * q + .8 * rausch(p * a * 1.1, q * b * 2.2, 3, k) + .12 * rausch(u, v, 16, k)))
        r_ = max(a, b) * 1.25
        feld(x - r_, y - r_ * .75, x + r_, y + r_ * .75 if y < 2.6 else 3.44, zunge, .03)
    for i in range(170):                                        # einzelne Flocken und Klumpen
        x, y = _r.uniform(-3.4, 1.6) - .8 * _r.random(), _r.uniform(-1.6, 3.2)
        ball(max(-3.6, x), y, .004, _r.uniform(.006, .022), schnee(), scale=(1.2, 1, .6), sub=1)
    def pult_leer():
        box(0, 0, .72, 1.45, .7, .05, mat('#b8703a', wood=True), .02); box(0, -.3, .1, 1.32, .04, .62, mat('#d08a4a', wood=True), .01)
        for s in (-1, 1):
            box(s * .64, 0, 0, .06, .6, .72, mat('#a5642f', wood=True), .01)
        decke(-.72, -.35, .72, .35, .768, .085, frei=lambda x, y: 1.5 - max(abs(x + .02) / .5, abs(y + .06) / .2) * 1.05)
    place(pult_leer, 1.95, 2.35, 0, -6)
    wulst(tx - 1.55, 3.33, tx + 1.5, 3.33, 1.015, .022); wulst(2.0, 3.24, 3.5, 3.24, .93, .035)
    for x, y, r, k in ((-2.85, -.05, .1, 0), (-2.6, -.75, .07, 1), (-2.95, .85, .08, 2), (-2.25, .1, .06, 3), (-2.55, .55, .07, 4), (-2.05, -.8, .05, 5), (-2.45, -1.15, .08, 6), (-1.8, -.35, .05, 7), (-2.9, -.45, .06, 8)):  # Scherben
        P = [(x + math.cos(a) * r * _r.uniform(.4, 1.1), y + math.sin(a) * r * _r.uniform(.4, 1.1)) for a in (0, 1.4, 2.6, 4.3, 5.4)]
        o = scherbe([(p[0], p[1]) for p in P], 0, .006)
        for v in o.data.vertices:
            v.co = (v.co.y, v.co.z, .004 + abs(v.co.x))

# ---------- Licht ----------
SZ = [(FY[0] - .6, FZ0 + .05, FY[0] + .6, FZ1 - .05), (FY[1] - .6, FZ0 + .05, FY[1] + .6, FZ1 - .05)]


def scheibe(cam, ziel, dist, r, c, hof):
    """Sonne als leuchtende Scheibe am Himmel in der Blicklinie cam -> ziel (nur fuer die Kamera)"""
    p = Vector(cam) + (Vector(ziel) - Vector(cam)).normalized() * dist
    for q, (k, e, a) in enumerate(((1, 6, 1), (1.7, 2.2, .35), (2.8, 1.4, .18))):
        o = geist(ball(0, 0, 0, r * k, mat(c if q == 0 else hof, 1, emit=e, alpha=a), scale=(1, 1, .02), sub=4))
        o.location = p + (p - Vector(cam)).normalized() * q * .3
        o.rotation_euler = (Vector(cam) - p).to_track_quat('Z', 'Y').to_euler()


if ZU == 't':
    light_room(sun=(50, 0, -32), power=1.9, ambient=.56, fill=55, h=3.0, y=0, warm='#fff2dc')
    _world('#a9cdf5', '#eef5ff', .62)
    sunpatch(SZ, -W / 2, 3.4, 33, slant=-.12, lim=W / 2 - .3, c='#fff0cf')
elif ZU == 'n':
    _sun((50, 0, -32), 1.25, '#9db1ff', 4); _world('#2b3d8c', '#5570cc', .85); area(0, -.3, 3.0, 3, 42, '#a3b6ff')
    sunpatch(SZ[:1], -W / 2, 3.0, 34, slant=.25, lim=W / 2 - .3, c='#a9c4ff')
else:
    _sun((50, 0, -32), 1.25, '#ffd9b8', 4); _world('#8fb4ee', '#ffd9b0', .58); area(0, -.3, 3.0, 3, 40, '#ffe6cf')
    sunpatch(SZ[:1], -W / 2, 6.5, 14.5, slant=.97, lim=W / 2 - .3, c='#ffc988')
    scheibe((-.95, -1.05, 1.4), (-3.8, .22, 2.12), 42, 2.3, '#fff3c8', '#ffd98a')
    scheibe((1.1, 3.1, 1.0), (-3.8, .15, 1.95), 45, 2.3, '#fff3c8', '#ffd98a')
AN = {'kuehlschrank': (-2.35, -.45, 0), 'fensterplatz': (-3.4, .0, .45), 'papa_rein': (-2.7, .3, 0), 'flurtuer': (3.1, -.6, 0), 'tisch_liege': (1.95, 2.35, .78), 'eisfenster': (-3.0, 2.05, 0),
      'tafel_schreibt': (.35, 2.85, 0), 'papa_achse': (-1.05, .9, 0), 'du_achse': (.05, .9, 0), 'papa_sitz': (-.85, 3.15, 0), 'du_sitz': (-.35, 3.15, 0), 'ei9': EI9, 'mitte': (0, .1, 0),
      'bank1': (-2.7, -3.1, 0), 'bank2': (-1.15, -3.1, 0), 'bank3': (.4, -3.1, 0), 'bank4': (2.85, .47, 0)}
camera((2.6, -3.05, 1.75), (-1.0, 1.3, 1.05), 26)
render('e5_klasse', 'a', AN, exposure={'t': .06, 'n': .75, 'm': .1}[ZU])
