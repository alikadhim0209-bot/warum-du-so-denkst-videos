"""Folge 9: Garten am Sonntagnachmittag. Ansicht a. Sonne 27 Grad von links (Licht nach +.97/+.24). Boden z 0.
Hinten Hecke (y 5.2), links niedrige Hecke (x -8.4), rechts Zaun (x 4.6) zu Frau Beckers Dahlienbeet (x 5..9, y -.6..3.7).
Monika (-4.2, 1.4), Rohr nach +x, Muendung (-2.7, 1.4, 1.15). Das Gartenklo ist ein Requisit: seine Bodenplatte liegt bei (3.0, 1.6), Landeplatz im Beet (6.8, 1.9) ist frei. Kein Baum, kein Grill."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
from e9_monika import monika, muendung
from e5_winter import quelle

G = {'__file__': __file__, '__name__': 'garten'}
exec(quelle('garten', '# ============ a: Geburtstagsfeier'), G)
hecke, busch, blumenwiese, bluetenmesh, lattenzaun, _instanz = [G[k] for k in ('hecke', 'busch', 'blumenwiese', 'bluetenmesh', 'lattenzaun', '_instanz')]

reset(14)
fein()


def H(x, y):
    r = math.hypot(x, y)
    return 0 if r < 16 else min(1, (r - 16) / 14) * (.8 * mn.noise(Vector((x * .05, y * .05, 2.2))) + .3)


def _fleck(x, y):                                        # kahle Erde rund um die Platte, wo das Gartenklo stand
    d = max(abs(x - 3.0), abs(y - 1.6))
    return max(0., min(1., .5 + (.68 + .16 * mn.noise(Vector((x * 4, y * 4, 1))) - d) / .14)) if d < 1.4 else 0


X = stufen((-60, -12, 4), (-12, 1.8, .9), (1.8, 4.2, .06), (4.2, 12, .9), (12, 60, 4))
Y = stufen((-60, -10, 4), (-10, .4, .9), (.4, 2.8, .06), (2.8, 9, .9), (9, 60, 4))
gitter(X, Y, H, zweierlei(('#7cc64b', '#62b23d'), ('#a5784a', '#8b6038')), maske=_fleck)


def _frei(x, y):
    return ((np.abs(x - 3.0) < .72) & (np.abs(y - 1.6) < .72)) | ((x > 4.95) & (x < 9.1) & (y > -.7) & (y < 3.8)) | (y > 4.9) | (x < -8.1)


rasen([(-8.4, -5.2, 13, 5, 75)], H, frei=_frei)
bluemchen(170, -8, -5, 4.4, 4.8, H, lambda x, y: bool(_frei(np.array([x]), np.array([y]))[0]) or math.hypot(x + 4.3, y - 1.3) < 1.5, h=.1)
# Platte
for i in range(6):
    box(2.58 + i * .168, 1.6, 0, .16, 1.0, .05, mat(('#c9a06a', '#bd935c', '#d3ab77')[i % 3], .9, wood=True), .008)
box(3.0, 1.6, .0, 1.02, .9, .035, mat('#8d6238', .9), .005)
cyl(3.0, 1.75, .046, .17, .006, mat('#4a3226', 1), seg=36)

# Trittsteine zur Platte
for i, (x, y) in enumerate(((-6.6, -3.6), (-5.7, -3.0), (-4.7, -2.6), (-3.7, -2.3), (-2.7, -1.95), (-1.7, -1.55), (-.75, -1.1), (.2, -.65), (1.1, -.1), (1.9, .55))):
    o = cyl(x, y, -.015, .25, .055, mat(('#dcc8a6', '#cfb894', '#e4d3b4')[i % 3], .9, noise=.12), seg=11, bevel=.015); o.scale = (1.15, .85, 1); o.rotation_euler.z = i * 1.3

# ---------- Hecken, Beet, Zaun ----------
hecke(-8.4, 4.4, 5.3, 1.45, .46, 1100)
bau(lambda: hecke(-5.6, 5.2, 0, 1.0, .42, 0), -8.6, 0, 0, 90)
box(-2, 4.62, 0, 11.6, .5, .07, mat('#7d5030', .95, noise=.25, noise_scale=12), .03)
blumenwiese(-7.6, 4.46, 3.6, 4.8, 170, ('#ff5f7f', '#ffd23e', '#ffffff', '#b98cf0', '#ff9a3e'), .32)
bau(lambda: lattenzaun(-6.0, 5.0, 0, .82, dx=.17), 4.6, 0, 0, 90)
for y in (-6.0, -3.25, -.5, 2.25, 5.0):
    box(4.635, y, 0, .09, .09, .95, mat('#fff2dc', .7), .012); ball(4.635, y, .99, .06, mat('#fff2dc', .7), sub=3)
busch(-7.7, 3.9, .5, bl=('#ffffff', '#ffd0df')); busch(3.9, 4.55, .42, bl=('#ff7fab', '#ffd0df'))

# ---------- Frau Beckers Beet mit Dahlien ----------
box(7.0, 1.55, 0, 4.1, 4.4, .06, mat('#7d5030', .95, noise=.25, noise_scale=8, bump=.5), .04)
for i in range(13):                                          # Steinrand
    for y in (-.68, 3.78):
        ball(5.0 + i * .335, y, .04, .15, mat(('#d9cdbb', '#c9bba6', '#e6dccb')[i % 3], .9), (1.1, .8, .7), lumpy=.1, sub=3)


def dahlie(c, r=.1):
    me = bpy.data.meshes.new('da')
    bm = bmesh.new()
    for lage, (n, q, w, z) in enumerate(((11, .72, .25, 0), (9, .5, .65, .28), (6, .26, 1.05, .45))):
        for i in range(n):
            a = i * 2 * math.pi / n + lage * .3
            T = Matrix.Translation((math.cos(a) * r * q, math.sin(a) * r * q, z * r)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(-w, 4, 'Y') @ Matrix.Diagonal((.5, .27, .12, 1))
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=T)
    k = len(bm.faces)
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r * .22, matrix=Matrix.Translation((0, 0, r * .5)))
    bm.faces.ensure_lookup_table()
    for f in bm.faces[k:]:
        f.material_index = 1
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat(c, .75)); me.materials.append(mat('#ffd76a', .8))
    return me


DA = [dahlie(c) for c in ('#e8485f', '#ff8a4a', '#ffc53a', '#c65ad0', '#ff9fc0', '#fff2e6')]
blatt = [mat('#4f9f3a', .9, noise=.3, noise_scale=5, bump=.5), mat('#5fae42', .9, noise=.3, noise_scale=5, bump=.5)]
stiel = mat('#4d8f36', .8)
n = 0
for j in range(9):
    for i in range(9):
        x, y = 5.3 + i * .43 + random.uniform(-.1, .1), -.35 + j * .48 + random.uniform(-.1, .1)
        if math.hypot(x - 6.8, y - 1.9) < .92 or math.hypot(x - 6.0, y - 1.2) < .52 or (5.5 < x < 6.5 and y < 1.1 and abs(x - 6.0) < .3):
            continue
        hoch = random.uniform(.34, .62) if y > .4 else random.uniform(.28, .42)
        ball(x, y, hoch * .42, hoch * .44, blatt[n % 2], (1, 1, .95), lumpy=.4, sub=3)
        for k in range(3):
            a = random.uniform(0, 6.28)
            p = (x + math.cos(a) * .13, y + math.sin(a) * .13, hoch + random.uniform(.0, .14))
            tube([(x, y, hoch * .4), p], .009, stiel)
            o = _instanz(DA[(n + (k == 2)) % 6], *p, random.uniform(.75, 1.1), a)
            o.rotation_euler = (random.uniform(.2, .75), 0, random.uniform(-.9, .9) + .1)
        n += 1
for x, y in ((5.35, 3.55), (8.8, 3.5), (8.85, -.4)):                  # Stuetzstaebe
    cyl(x, y, 0, .014, 1.0, mat('#c98a4e', .8), seg=10)

# ---------- Frau Beckers Seite: winziges Gartenhaus, Regentonne, Haus ----------
def gartenhaus():
    w, d = mat('#a9d8d0', .8, noise=.05), mat('#c65a3a', .85, noise=.2)
    box(0, 0, 0, .95, .8, .72, w, .015)
    prism([(-.475, 0), (.475, 0), (0, .3)], .8, w, (0, 0, .72))
    for s in (-1, 1):
        o = box(0, 0, 0, .66, 1.0, .05, d, .01); o.location, o.rotation_euler = (s * .27, 0, .9), (0, s * math.radians(33), 0)
    box(0, -.41, .02, .36, .03, .58, mat('#fff3dc', .7), .01); box(0, -.42, .04, .3, .03, .52, mat('#e8705a', .7), .01); ball(.1, -.44, .3, .02, mat('#e2ab3c', .3, .7), sub=2)
bau(gartenhaus, 8.4, 4.75, 0, -32)
cyl(9.9, 3.9, 0, .3, .8, mat('#3f7f9a', .6), r2=.34, bevel=.03); cyl(9.9, 3.9, .28, .345, .04, mat('#d9dce6', .4, .5)); cyl(9.9, 3.9, .56, .355, .04, mat('#d9dce6', .4, .5))
haus(17.5, 4.5, -96, 7.5, 6, 4.8, '#f7b8a0', '#a8482f', 0, cols=4, shutters='#fff3dc')
bau(lambda: hecke(-9, 9, 0, 1.0, .5, 0), 13.4, 3, 0, 90)
busch(11.3, -1.2, .6, bl=('#ffffff', '#ffd0df')); busch(11.9, 1.4, .55, c='#58aa3a')

# ---------- auf dem Rasen ----------
monika(-4.2, 1.4, 0, -90, 0)
def karre():
    r, g = mat('#3f8f88', .5), mat('#c98a4e', .7, wood=True)
    prism([(-.4, .5), (.42, .5), (.26, .2), (-.24, .2)], .5, r, bevel=.03); box(0, 0, .46, .72, .4, .02, mat('#7d5030', .95, noise=.3), .01)
    for s in (-1, 1):
        tube([(.62, s * .06, .17), (.2, s * .2, .2), (-.35, s * .24, .3), (-.85, s * .27, .52)], .02, g); tube([(-.3, s * .2, .28), (-.36, s * .23, .02)], .016, g)
    walze(.64, 0, .17, .17, .07, mat('#3a3d50', .8), 'y', bevel=.02); walze(.64, 0, .17, .09, .08, mat('#ffbf3a', .6), 'y', bevel=.01)
bau(karre, -6.9, 3.3, 0, 200)
def kanne():
    m = mat('#ffbf3a', .45)
    cyl(0, 0, 0, .11, .22, m, r2=.1, bevel=.012); tube([(.1, 0, .06), (.22, 0, .16), (.29, 0, .27)], .02, m); o = cyl(.3, 0, .26, .022, .05, m, r2=.045, rot=(0, 40, 0)); tube([(-.02, 0, .22), (-.12, 0, .33), (-.2, 0, .2), (-.1, 0, .06)], .013, m)
bau(kanne, 2.2, 3.95, 0, 25); bau(kanne, 5.75, -1.1, 0, 200)
ball(-1.6, 3.6, .15, .15, mat('#e8553c', .5)); o = cyl(-1.6, 3.6, .135, .1525, .03, '#fffaf0'); o.rotation_euler = (.5, .3, 0)
for i in range(4):                                               # Gartenschlauch, aufgerollt
    tube([(-6.35 + math.cos(k / 30 * 6.2832) * (.2 + .015 * i), .2 + math.sin(k / 30 * 6.2832) * (.2 + .015 * i), .03 + i * .042) for k in range(30)], .02, mat('#5fb84a', .5), True)
tube([(-6.12, .2, .03), (-5.8, .5, .02), (-5.5, .4, .02), (-5.3, .85, .02), (-5.05, 1.15, .1), (-5.05, 1.35, .5)], .02, mat('#5fb84a', .5))
box(-2.6, 3.9, 0, 1.3, .36, .05, mat('#c98a4e', .75, wood=True), .01).location.z = .43            # Gartenbank an der Hecke
for x in (-3.1, -2.1):
    box(x, 3.9, 0, .06, .32, .41, mat('#a96a38', .8, wood=True), .01); box(x, 4.06, .4, .05, .04, .42, mat('#a96a38', .8, wood=True), .008)
for z in (.58, .72):
    box(-2.6, 4.03, z, 1.3, .03, .09, mat('#c98a4e', .75, wood=True), .01)
tuch(lambda u, v: (-3.1 + u * .34, 3.72 - .012 - (.02 * math.sin(u * 9) if v < .5 else 0), .30 + v * .185), 14, 6, mat('#ffe08a', .95))                    # Poliertuch haengt ueber der Bank
tuch(lambda u, v: (-3.1 + u * .34, 3.71 + v * .3, .488), 6, 6, mat('#ffe08a', .95))

# ---------- Umgebung und Licht ----------
huegelring(40, 74, 7, '#8cc95c', 3); huegelring(66, 98, 14, '#7dbd66', 6, wellen=2.0, base=.45)
for a, r, c in ((60, 56, '#e8cf6a'), (110, 58, '#c9dc6a'), (150, 57, '#e3c75f'), (20, 57, '#c9dc6a')):
    huegelring(r - 7, r + 6, 5.2, c, 1, .4, a - 8, a + 8, n=30)
WD = [('#f6dfb2', '#c65a3a'), ('#ffe09a', '#a8482f'), ('#c9cdf0', '#8f4a5a'), ('#a9d8d0', '#b3533a'), ('#f2b98a', '#a8482f')]
for i, (x, y) in enumerate(((-20, 22), (-8, 21), (4, 20), (14, 23), (27, 17), (31, -4), (-30, 14))):
    haus(x, y, math.degrees(math.atan2(-x, y)) + (12 if i % 2 else -10), 6, 5, 4.3 + i % 2 * .4, *WD[i % 5], H(x, y) - .2, cols=3, shutters=('#3f8f88', '#e8705a', '#fff3dc')[i % 3], timber=i % 3 == 1)
ZUR = sonne(27, (.97, .24), 4.2, '#ffeccb', .3)
himmelrund([(0, '#e6f6ff'), (.12, '#b4e0ff'), (.5, '#55abf2'), (1, '#4093e2')], .78, ZUR, '#fff2c4', 90, .75)
sonnenscheibe(ZUR)
wolken([(30, 66, 24, 6), (-22, 74, 30, 7), (76, 30, 24, 6)], k=.5)
camera((-5.6, -4.9, 1.9), (.3, 1.9, 1.0), 26)
render('e9_garten', 'a', {'du': (.9, .85, 0), 'papa': (-4.9, .7, 0), 'wiebke': (.55, 1.25, 0), 'monika': (-4.2, 1.4, 0), 'muendung': muendung(-4.2, 1.4, 0, -90), 'klo_vorher': (3.0, 1.6, .05), 'klo_nachher': (6.8, 1.9, .06),
                          'becker': (6.0, 1.2, .06), 'zaun': (4.6, 1.4, .85)})
