"""Folge 8: Fussballstadion am Tor (Umbau von e6_stadion.py, dort nur gelesen: Raenge, Feld, Masten). Tag, volle Raenge.
Koordinaten: rechter Pfosten = (0, 0), linker (-7.32, 0), Tor nach -y offen, Netz bis y 2. Feld liegt bei y < 0.
Werbebande hinter dem Tor y 1.25, .9 hoch, weiss mit bunten Formen, ohne Schrift. Unterrang: Reihe i vorn bei y 5 + .8 i, Tritthoehe 1.2 + .44 i.
Reihe zwoelf (i 11): Tritt y 13.8 bis 14.6, z 6.04, Sitzmitte y 14.2, Sitzhoehe .45. Reihen 10 bis 14 sind bei x -1..8 echte leere Sitze (fuer Figuren), sonst sitzt dort Publikum aus bunten Tupfen (keine Figuren).
Anzeigetafel hinten rechts: Anker tafel (Mitte) und tafel_ol, tafel_or, tafel_ur, tafel_ul; Text kommt in 2D darauf."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from e8_g1hilfe import *

src = quelle('e6_stadion', [
    ('    for s in (-1, 1):                                                              # Tore', '    for s in (-1,):'),
    ("        for s in (-1, 1):\n            c = B[(i + 1) % 5]", "        for s in (-1,):\n            c = B[(i + 1) % 5]"),
    ('                if s % GANG < 1.1 or (oben and i < 2 and s % 36 < 5):', '                if s % GANG < 1.1 or (oben and i < 2 and s % 36 < 5) or (not oben and 9 <= i <= 13 and X > 53 and -8.45 < Y < .84):'),
    ('nah = Y < -36 and abs(X - 17) < 13', 'nah = X > 53 and -13 < Y < 9 and not oben'),
    ('for sub, a, b, c_ in ((1, K, KO, M_), (3, NK, NKO, NM)):', 'for sub, a, b, c_ in ((1, K, KO, M_), (2, NK, NKO, NM)):'),
    ('if y < -20 and abs(x - 17) < 16:', 'if x > 48 and -16 < y < 12:'),
], 'WANT = sys.argv')
a, b = src.index('    # Rollrasen rechts vor dem Haus'), src.index('TX, TY, TZ, TW =')
src = src[:a] + '\n\n' + src[b:]
G = {'__name__': 'quelle', '__file__': os.path.join(ROOT, 'sets', 'e6_stadion.py')}
exec(compile(src, 'e6_stadion', 'exec'), G)

REIHE = [(5.0 + i * .8, 1.2 + i * .44) for i in range(14)]


def sitz(x, y, z, c):
    """Klappsitz, Sitzmitte y, Hoehe .45"""
    m = mat(c, .55)
    box(x, y, z + .39, .47, .4, .06, m, .02); o = box(x, y + .24, z + .47, .47, .05, .42, m, .02); o.rotation_euler = (math.radians(-8), 0, 0)
    for s in (-.18, .18):
        box(x + s, y + .16, z, .04, .05, .42, mat('#8b93a8', .5, .3), .005)


def tor():
    w = mat('#ffffff', .4)
    for x in (0, -7.32):
        cyl(x, 0, 0, .06, 2.44, w, seg=28)
        cyl(x, 0, 0, .085, .03, mat('#dfe6f0', .6), seg=28)
        tube([(x, .02, 2.42), (x, .75, 2.3), (x, 1.75, 1.5), (x, 2.0, .04)], .028, mat('#dfe6f0', .5))
    tube([(-7.38, 0, 2.44), (.06, 0, 2.44)], .06, w)
    tube([(-7.32, 2.0, .04), (0, 2.0, .04)], .028, mat('#dfe6f0', .5)); tube([(-7.32, .75, 2.3), (0, .75, 2.3)], .02, mat('#dfe6f0', .5))
    prof = [(0, 2.42), (.35, 2.37), (.75, 2.28), (1.05, 2.03), (1.4, 1.74), (1.72, 1.45), (1.8, 1.1), (1.88, .72), (1.95, .36), (2.0, .04)]
    N = []
    for i in range(50):
        x = -7.32 + i * 7.32 / 49
        N.append([(x, y - .05 * math.sin(math.pi * i / 49) * math.sin(math.pi * j / 9), z) for j, (y, z) in enumerate(prof)])
    fein_ = []
    for (y0, z0), (y1, z1) in zip(prof, prof[1:]):
        fein_ += [(y0, z0), ((y0 + y1) / 2, (z0 + z1) / 2)]
    for y, z in fein_:
        N.append([(-7.32 + 7.32 * i / 14, y, z) for i in range(15)])
    for x in (0, -7.32):                                                       # Seitennetze
        for j in range(14):
            z = .04 + j * .17
            y1 = np.interp(z, [p[1] for p in prof[::-1]], [p[0] for p in prof[::-1]])
            N.append([(x, .02, z), (x, float(y1), z)])
        for j in range(1, 13):
            y = j * .155
            N.append([(x, y, 0), (x, y, float(np.interp(y, [p[0] for p in prof], [p[1] for p in prof])))])
    linien(N, .0065, mat('#ffffff', .8, emit=.15), 1)


FORM = ('#e2453a', '#2f8fd0', '#ffb52e', '#3fa56a', '#8a5fc8', '#ff8a3c')


def bande(x, y, w=2.9):
    """Weisse Werbebande mit bunten Formen"""
    box(x, y, .02, w - .03, .1, .9, mat('#fdfdf8', .6), .02)
    box(x, y - .052, .02, w - .06, .01, .07, mat('#2f56a8', .7), .003)
    for s in (-1, 1):
        prism([(0, 0), (.42, 0), (0, .75)], .05, mat('#8b93a8', .6), (x + s * w * .36, y + .06, .02), (0, 0, 90))
    k = int(round(x * 3)) % 4
    for i in range(5):
        cx, c = x - w * .38 + i * w * .19, mat(FORM[(i + k) % 6], .6)
        q = (i + k) % 4
        if q == 0:
            prism([(math.cos(t / 24 * 6.283) * .19, math.sin(t / 24 * 6.283) * .19) for t in range(24)], .016, c, (cx, y - .055, .52))
        elif q == 1:
            prism([(-.2, -.17), (.2, -.17), (0, .2)], .016, c, (cx, y - .055, .52))
        elif q == 2:
            prism([(-.2, -.12), (-.05, -.12), (.2, .14), (.05, .14)], .016, c, (cx, y - .055, .52)); prism([(-.05, -.12), (.1, -.12), (.32, .11), (.2, .14)][:3], .016, c, (cx, y - .055, .52))
        else:
            prism([(math.cos(math.pi / 2 + t / 10 * 6.283) * (.21 if t % 2 == 0 else .09), math.sin(math.pi / 2 + t / 10 * 6.283) * (.21 if t % 2 == 0 else .09)) for t in range(10)], .016, c, (cx, y - .055, .52))


reset(8)
G['raenge'](True)
G['feld'](False)
G['masten'](False)
M_ = Matrix.Translation((-.16, -48.6, 0)) @ Matrix.Rotation(math.radians(90), 4, 'Z')
for o in list(bpy.context.scene.objects):
    if o.parent is None:
        o.matrix_basis = M_ @ o.matrix_basis
tor()
for i in range(3):
    bande(.2 + 1.47 + i * 2.93, 1.25); bande(-7.52 - 1.47 - i * 2.93, 1.25)
for i in range(3):
    bande(-6.6 + i * 2.93, 2.75)
for s in (-1, 1):                                                              # Eckfahnen
    x = -3.66 + s * 24
    cyl(x, 0, 0, .025, 1.5, '#ffd23e'); prism([(0, 0), (.45, .15), (0, .3)], .02, '#e2453a', (x, 0, 1.18))
# Boden hinter der Torlinie bis zum Rang: heller Kunstrasen und roter Streifen sind schon da; dazu Gitterroste, Wasserkasten, Baelle am Rand
halme(-9, -6.5, 6, 1.1, 9000, ('#74c23f', '#93d44f', '#62b038'), .04, frei=lambda x, y: abs(y) < .09 or abs(y + 5.5) < .09 or abs(x + 3.66) > 9.1)
flaechen([[(-23, -.065, .0062), (15, -.065, .0062), (15, .065, .0062), (-23, .065, .0062)]], mat('#fffdf2', .9))
for i in range(6):                                                             # Flaschenkasten hinter der Bande
    cyl(6.4 + (i % 3) * .13, 1.9 + (i // 3) * .13, .06, .045, .24, mat('#8fd0ff', .3), seg=14)
box(6.53, 1.96, 0, .5, .36, .17, mat('#2f8fd0', .6), .02)
# leere Sitze Reihe 10 bis 14
for i in range(9, 14):
    y, z = REIHE[i]
    for k in range(16):
        x = -.9 + k * .575
        sitz(x, y + .4, z, G['SITZ'][(k // 6 + i) % 4 if i % 7 != 3 else 1])
# Anzeigetafel
G['TX'], G['TY'], G['TZ'] = 26, 27, 25
G['TW'] = math.degrees(math.atan2(-(26 + 13), 27 + 27))
G['tafel'](True)
himmel([(0, '#dcecf8'), (.12, '#c4e0f6'), (.35, '#92c6f0'), (.8, '#5fa4e2')], .74)
sonne((.62, .5, -.62), 3.1, '#fff0d8', 1.6)
sonne((-.3, .6, -.6), .55, '#dfe9ff', 25, False)
for x, y, z, s in ((-60, 180, 82, 7), (10, 200, 96, 7), (90, 170, 84, 6)):
    wolke(x, y, z, s, '#ffffff', .4)
_w = math.radians(G['TW'])
A = {'pfosten': (0, 0, 0), 'pfosten_kopf': (-.07, -.05, 1.5), 'pfosten2': (-7.32, 0, 0), 'torwart': (-.4, 0, 0), 'brandt': (.6, .3, 0), 'edda': (1.35, 1.5, 0), 'edda_reihe': (2.55, 14.2, 6.04), 'papa_reihe': (3.7, 14.2, 6.04), 'tafel': (26, 27, 25)}
for i in range(16):
    for r_ in range(9, 14):
        A['sitz%d_%d' % (r_ + 1, i + 1)] = (round(-.9 + i * .575, 3), round(REIHE[r_][0] + .4, 2), round(REIHE[r_][1], 2))
for n, s, z in (('ol', -8, 3.5), ('or', 8, 3.5), ('ur', 8, -3.5), ('ul', -8, -3.5)):
    A['tafel_' + n] = (round(26 + s * math.cos(_w) + .06 * math.sin(_w), 3), round(27 + s * math.sin(_w) - .06 * math.cos(_w), 3), 25 + z)
bpy.context.view_layer.update()
for o in bpy.context.scene.objects:                                            # der helle Rasen soll weisse Dinge nicht gruen faerben
    if o.type == 'MESH' and o.dimensions.z < .6 and max(o.dimensions.x, o.dimensions.y) > 4 and min(o.dimensions.x, o.dimensions.y) > 4 and o.matrix_world.translation.z < .5:
        o.visible_diffuse = False
camera((-14, -27, 4), (1, 6, 4.6), 24)
render('e8_stadion', 'a', A, exposure=-.08)
