"""Kindergarten, Musikraum (Stopptanz). a = Totale, b = Halbtotale vor der Wand mit den Bildern."""
from bl import *

BUNT = ['#f2473f', '#ffb52e', '#37a86b', '#2f8fdc', '#9a5fd6', '#ff7fab']


def wimpel(p1, p2, sag=.3, n=12, size=.2, cols=BUNT, r=.008):
    """Girlande aus Papierdreiecken zwischen zwei Punkten."""
    a, b = Vector(p1), Vector(p2)

    def P(k):
        q = a.lerp(b, k)
        q.z -= sag * 4 * k * (1 - k)
        return q
    tube([P(i / 24) for i in range(25)], r, '#fff3dc')
    w = math.degrees(math.atan2(b.y - a.y, b.x - a.x))
    for i in range(n):
        q = P((i + .5) / n)
        prism([(-size * .45, 0), (size * .45, 0), (0, -size * 1.1)], .012, mat(cols[i % len(cols)], .9), (q.x, q.y, q.z), (random.uniform(-8, 8), random.uniform(-5, 5), w))


def bogen(x, y, z, r1, r2, m, a0=0, a1=180, n=36, d=.02):
    pts = [(math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r2, math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r2) for i in range(n + 1)]
    pts += [(math.cos(math.radians(a1 - (a1 - a0) * i / n)) * r1, math.sin(math.radians(a1 - (a1 - a0) * i / n)) * r1) for i in range(n + 1)]
    # Bogen als einzelne Segmente (keine konkaven Flaechen)
    for i in range(n):
        q = [pts[i], pts[i + 1], pts[2 * n + 1 - i - 1], pts[2 * n + 1 - i]]
        prism(q, d, m, (x, y, z))


def scheibe(x, y, z, r, m, d=.02, seg=40):
    return cyl(x, y, z - d / 2, r, d, m, seg=seg, rot=(90, 0, 0))


def zeichnung(x, y, z, w, h, art, papier='#fff6e0', dreh=0):
    """Kinderzeichnung mit Klebestreifen, Mitte (x,z), Wandflaeche y."""
    obs = [box(x, y - .008, z - h / 2, w, .012, h, papier, 0)]

    def pr(pts, c, dy=.018):
        obs.append(prism([(px * w, pz * h) for px, pz in pts], .006, mat(c, .9), (x, y - dy, z)))

    def di(px, pz, r, c, dy=.018):
        dy += (len(obs) % 9) * .0006
        obs.append(scheibe(x + px * w, y - dy, z + pz * h, r * h, mat(c, .9), .006))
    if art == 'haus':
        pr([(-.45, -.45), (.45, -.45), (.45, -.28), (-.45, -.28)], '#6cc24a')
        pr([(-.25, -.3), (.15, -.3), (.15, .05), (-.25, .05)], '#ffb52e', .02)
        pr([(-.32, .05), (.22, .05), (-.05, .32)], '#e8453c', .02)
        pr([(-.12, -.3), (.0, -.3), (.0, -.1), (-.12, -.1)], '#8a4b2d', .024)
        di(.32, .32, .1, '#ffd23e')
    elif art == 'sonne':
        for i in range(10):
            a = i * .628
            pr([(math.cos(a - .12) * .2 / w * h, math.sin(a - .12) * .2), (math.cos(a) * .4 / w * h, math.sin(a) * .4), (math.cos(a + .12) * .2 / w * h, math.sin(a + .12) * .2)], '#ff9a2e')
        di(0, 0, .22, '#ffd23e', .022)
    elif art == 'blume':
        pr([(-.02, -.42), (.02, -.42), (.02, .1), (-.02, .1)], '#37a86b')
        pr([(.02, -.25), (.22, -.12), (.1, -.05)], '#37a86b')
        for i in range(6):
            di(math.cos(i * 1.047) * .15 / w * h, .13 + math.sin(i * 1.047) * .15, .1, '#ff6f9f', .02)
        di(0, .13, .09, '#ffd23e', .026)
    elif art == 'rakete':
        pr([(-.1, -.25), (.1, -.25), (.1, .15), (0, .38), (-.1, .15)], '#e8453c', .02)
        pr([(-.22, -.32), (-.1, -.25), (-.1, -.02)], '#2f8fdc', .02)
        pr([(.22, -.32), (.1, -.02), (.1, -.25)], '#2f8fdc', .02)
        pr([(-.08, -.27), (0, -.44), (.08, -.27)], '#ffb52e')
        di(0, .08, .06, '#bfe6ff', .026)
        di(-.32, .3, .03, '#ffd23e'); di(.32, .12, .035, '#ffd23e'); di(.3, .36, .025, '#ffd23e')
    elif art == 'hand':
        for i, c in enumerate(['#2f8fdc', '#f2473f', '#37a86b', '#ffb52e']):
            px, pz = [(-.22, .2), (.22, .2), (-.22, -.22), (.22, -.22)][i]
            di(px, pz - .03, .09, c)
            for f in range(5):
                a = math.radians(20 + f * 35)
                di(px + math.cos(a) * .14 / w * h, pz + math.sin(a) * .13, .035, c)
    elif art == 'boot':
        pr([(-.46, -.45), (.46, -.45), (.46, -.15), (-.46, -.15)], '#3aa0e8')
        pr([(-.3, -.05), (.3, -.05), (.2, -.25), (-.2, -.25)], '#e8453c', .02)
        pr([(0, 0), (.24, 0), (0, .38)], '#ffb52e', .02)
        pr([(-.03, 0), (-.03, .3), (-.2, 0)], '#9a5fd6', .02)
    elif art == 'baum':
        pr([(-.45, -.45), (.45, -.45), (.45, -.32), (-.45, -.32)], '#6cc24a')
        pr([(-.06, -.34), (.06, -.34), (.06, .0), (-.06, .0)], '#8a4b2d', .02)
        for px, pz in ((-.15, .08), (.15, .08), (0, .24)):
            di(px, pz, .17, '#37a86b', .022)
        for px, pz in ((-.15, .1), (.12, .04), (.02, .26)):
            di(px, pz, .035, '#e8453c', .028)
    obs.append(box(x, y - .02, z + h / 2 - .03, .1, .008, .05, random.choice(BUNT), 0))
    for o in obs:   # um die Blattmitte kippen
        d = Vector((o.location.x - x, 0, o.location.z - z))
        a = math.radians(dreh)
        o.location.x = x + d.x * math.cos(a) + d.z * math.sin(a)
        o.location.z = z - d.x * math.sin(a) + d.z * math.cos(a)
        o.rotation_mode = 'XYZ'
        o.matrix_basis = o.matrix_basis @ o.matrix_basis.to_3x3().inverted().to_4x4() @ __import__('mathutils').Matrix.Rotation(a, 4, 'Y') @ o.matrix_basis.to_3x3().to_4x4()


def stuhl(x, y, c, rot=0, s=1.0):
    """Niedriger Kinderstuhl, Lehne bei +y (vor Drehung)."""
    a = math.radians(rot)

    def P(dx, dy):
        return x + (dx * math.cos(a) - dy * math.sin(a)) * s, y + (dx * math.sin(a) + dy * math.cos(a)) * s
    holz = mat('#e0a45e', .6, wood=True)
    for dx in (-.14, .14):
        for dy in (-.13, .14):
            cyl(*P(dx, dy), 0, .02 * s, .32 * s, holz)
        cyl(*P(dx, .155), .3 * s, .014 * s, .31 * s, holz)
    box(*P(0, 0), .31 * s, .36 * s, .35 * s, .045 * s, mat(c, .5), .02, rot)
    box(*P(0, .15), .47 * s, .37 * s, .052 * s, .17 * s, mat(c, .5), .018, rot)


def kiste(x, y, z, w, d, h, c, zeichen=None):
    m = mat(c, .7, noise=.06)
    box(x, y, z + .006, w - .02, d - .02, .03, m, 0)
    for s in (-1, 1):
        box(x + s * (w / 2 - .018), y, z + .002, .03, d - .012, h - .004, m, .008)
        box(x, y + s * (d / 2 - .015), z, w, .03, h, m, .008)
    box(x, y - d / 2 - .004, z + h * .72, w * .34, .012, h * .14, '#3b2f45', .004)
    if zeichen == 'stern':
        stern(x, y - d / 2 - .008, z + h * .36, h * .24, '#ffe28a')
    elif zeichen == 'kreis':
        scheibe(x, y - d / 2 - .008, z + h * .36, h * .2, mat('#fff3dc'))


def stern(x, y, z, r, c, d=.015):
    pts = [(math.sin(i * math.pi / 5) * (r if i % 2 == 0 else r * .5), math.cos(i * math.pi / 5) * (r if i % 2 == 0 else r * .5)) for i in range(10)]
    for i in range(5):     # Zacken einzeln + Mitte
        prism([pts[(2 * i - 1) % 10], pts[2 * i], pts[(2 * i + 1) % 10]], d, mat(c), (x, y, z))
    prism([pts[i] for i in range(1, 10, 2)], d, mat(c), (x, y, z))


def note(x, y, z, s, c):
    o = scheibe(x, y, z, .07 * s, mat(c), .02)
    o.scale = (1.25, .9, 1)
    box(x + .07 * s, y, z, .022 * s, .02, .36 * s, c, 0)
    prism([(0, 0), (.13 * s, -.1 * s), (.13 * s, -.18 * s), (0, -.09 * s)], .02, mat(c), (x + .07 * s, y, z + .36 * s))


reset(5)
W, D = 8.4, 5.6
Y = D / 2                       # Rueckwand
room(W, D, 3.1, wall='#ffd27a', floor='#e3a968', wall2='#3fb0a4')

# --- Wandbild: Regenbogen mit Wolken und Sonne ---
for i, c in enumerate(['#ef4b42', '#ff9a2e', '#ffd93e', '#4db85a', '#2f8fdc', '#8d5bd0']):
    bogen(.05, Y - .012, 1.3, 1.38 - i * .12 - .12, 1.38 - i * .12, mat(c, .9), d=.02)
wo = mat('#fff4e4', .95)
for sx in (-1, 1):
    for k, (dx, dz, r) in enumerate(((-.27, .0, .16), (0, .1, .23), (.27, .0, .17), (0, -.03, .19))):
        scheibe(.05 + sx * 1.02 + dx, Y - .035 - k * .006, 1.36 + dz, r, wo, .03)

# --- Fenster links mit Aussicht ---
fx = -2.75
window(fx, Y - .04, .98, 1.7, 1.45, frame='#fff6e6', glass='#8fd6ff', cross=False)
gy = Y - .072
prism([(-.84, 0), (.84, 0), (.84, .42), (.4, .56), (0, .4), (-.45, .5), (-.84, .34)], .01, mat('#5fb84a', emit=.3), (fx, gy, .99))
for k, (dx, r) in enumerate(((-.55, .22), (.55, .27), (.2, .16))):
    box(fx + dx, gy - .004, 1.25, .05, .01, .25, '#8a5a33', 0)
    scheibe(fx + dx, gy - .008 - k * .003, 1.6, r, mat('#3f9a45', emit=.25), .01)
for k, (dx, dz, r) in enumerate(((-.4, 2.12, .1), (-.26, 2.17, .13), (-.1, 2.12, .1))):
    scheibe(fx + dx, gy - k * .003, dz, r, mat('#ffffff', emit=.3), .01)
box(fx, Y - .08, .98, .06, .08, 1.45, '#fff6e6', .01)
tube([(fx - 1.2, Y - .16, 2.62), (fx + 1.2, Y - .16, 2.62)], .025, mat('#b5703a'))
for s in (-1, 1):
    for i in range(6):
        cyl(fx + s * (.82 + i * .062), Y - .16, .82, .055, 1.8, mat(['#f2635a', '#ff8a6a'][i % 2], .95), r2=.045)
for i, c in enumerate(['#ef7a3c', '#f2c33e', '#5a8fe0']):   # Toepfe auf der Fensterbank
    px = fx - .5 + i * .5
    cyl(px, Y - .16, .93, .06, .11, c, r2=.08)
    for k in range(6):
        a = k * 1.05
        o = ball(px + math.cos(a) * .045, Y - .16 + math.sin(a) * .03, 1.12, .1, mat('#4fa04a', .7), scale=(.25, .12, 1), sub=2)
        o.rotation_euler = (0, math.cos(a) * .5, a)
    ball(px, Y - .2, 1.24, .045, mat(['#ffd23e', '#ff6f91', '#ffffff'][i]), sub=2)

# --- Regal hinten rechts mit Plattenspieler, Kisten in den Faechern ---
rx, rw, rh = 2.1, 2.6, .74
hz = mat('#e6b071', .6, wood=True)
box(rx, Y - .28, 0, rw - .02, .44, .06, hz, .01)
box(rx, Y - .28, rh - .05, rw + .06, .5, .05, hz, .012)
box(rx, Y - .07, .04, rw, .03, rh - .08, '#b97a42', 0)
box(rx, Y - .28, rh / 2 - .015, rw, .44, .03, hz, .006)
for i in range(5):
    box(rx - rw / 2 + .02 + i * (rw - .04) / 4, Y - .28, .004, .04, .46, rh - .034, hz, .008)
cw = (rw - .04) / 4
for i, (c, z) in enumerate([('#f2473f', 'stern'), ('#2f8fdc', 'kreis'), ('#ffb52e', None), ('#9a5fd6', 'stern')]):
    kiste(rx - rw / 2 + .02 + (i + .5) * cw, Y - .3, .06, cw - .1, .36, .23, c, z)
for f in (0, 2):
    for i in range(8):
        box(rx - rw / 2 + .1 + f * cw + i * .065, Y - .3, rh / 2 + .016, .05, .3, random.uniform(.2, .27), random.choice(BUNT + ['#fff3dc']), .006)
kiste(rx - rw / 2 + .02 + 1.5 * cw, Y - .3, rh / 2 + .015, cw - .1, .36, .22, '#4db85a', 'kreis')
for i in range(4):
    ball(rx - rw / 2 + .16 + 3 * cw + i * .13, Y - .36, rh / 2 + .085, .07, mat(BUNT[i], .5), sub=3)
# Plattenspieler
px = 1.75
box(px, Y - .3, rh, .56, .4, .15, mat('#e2483f', .5), .035)
box(px, Y - .3, rh + .15, .5, .34, .012, '#fff0d0', .004)
cyl(px - .06, Y - .3, rh + .16, .15, .018, mat('#26233a', .35), seg=48)
cyl(px - .06, Y - .3, rh + .178, .055, .004, '#ffc23e')
cyl(px + .18, Y - .2, rh + .15, .03, .06, '#cfd3dc')
tube([(px + .18, Y - .2, rh + .21), (px + .16, Y - .36, rh + .2), (px + .06, Y - .4, rh + .185)], .01, mat('#cfd3dc', .3, .6))
for i in range(2):
    cyl(px + .16 + i * .06, Y - .52, rh + .05, .018, .03, '#ffe6b0', rot=(90, 0, 0))
o = box(px, Y - .1, rh + .14, .54, .03, .38, mat('#ff7a66', .4), .015); o.rotation_euler.x = math.radians(-14)
note(px - .04, Y - .165, rh + .27, .55, '#ffe6b0')
# Kassettenrekorder
kx = 2.45
box(kx, Y - .3, rh, .56, .2, .3, mat('#3f7fd8', .5), .04)
for s in (-1, 1):
    scheibe(kx + s * .17, Y - .405, rh + .13, .085, mat('#26233a', .6), .02)
    scheibe(kx + s * .17, Y - .418, rh + .13, .035, mat('#ffc23e', .6), .02)
box(kx, Y - .4, rh + .07, .13, .02, .1, '#dfe8f5', .006)
for i in range(5):
    box(kx - .1 + i * .05, Y - .4, rh + .225, .035, .03, .03, ['#f2473f', '#fff3dc'][i > 0], .004)
tube([(kx - .2, Y - .3, rh + .28), (kx - .2, Y - .3, rh + .4), (kx + .2, Y - .3, rh + .4), (kx + .2, Y - .3, rh + .28)], .015, '#26233a')
tube([(kx + .24, Y - .25, rh + .3), (kx + .42, Y - .22, rh + .72)], .006, mat('#cfd3dc', .3, .6))
# Schallplatten im Staender, Becher mit Stiften
for i, c in enumerate(['#9a5fd6', '#37a86b', '#ffb52e', '#ff7fab']):
    o = box(1.0 + i * .05, Y - .26, rh - .002, .02, .28, .28, c, .003); o.rotation_euler.y = .16
cyl(3.05, Y - .3, rh, .05, .11, '#ff7fab')
for i in range(5):
    cyl(3.02 + i * .014, Y - .3 + (i % 2) * .03, rh + .05, .008, .16, BUNT[i], rot=(random.uniform(-9, 9), random.uniform(-12, 12), 0))

# --- Zeichnungen ueber dem Regal ---
tube([(1.55 + i * .11, Y - .025, 2.42 - .07 * math.sin(i / 20 * math.pi)) for i in range(21)], .008, '#8a5a33')
arts = [('haus', 1.86, 2.12, -4), ('sonne', 2.5, 2.07, 3), ('rakete', 3.08, 2.09, -3), ('baum', 3.62, 2.12, 4), ('blume', 2.12, 1.56, 3), ('hand', 2.78, 1.52, -3), ('boot', 3.44, 1.55, 3)]
for i, (a, zx, zz, dr) in enumerate(arts):
    zeichnung(zx, Y, zz, .54 if a not in ('blume', 'rakete') else .42, .44 if a not in ('blume', 'rakete') else .54, a, ['#fff6e0', '#dff1ff', '#ffe9ef', '#eaf8dc'][i % 4], dr)
# Notenschluessel-Deko: bunte Noten links vom Regenbogen, Sterne
for i, (nx, nz) in enumerate([(-1.42, 2.28), (-1.47, 1.72)]):
    note(nx, Y - .02, nz, .9, ['#e8453c', '#2f8fdc'][i])
for sx, sz, r, c in ((.05, 2.42 + .37, .1, '#fff0b8'),):
    stern(sx, Y - .02, sz + .02, r, c)

# --- Instrumente hinten Mitte ---
for (tx, ty, r, h, c) in ((-1.35, 2.35, .2, .34, '#e8453c'), (-.98, 2.42, .15, .5, '#2f8fdc')):
    cyl(tx, ty, .0, r, h, mat(c, .5), bevel=.01)
    cyl(tx, ty, h, r * .98, .02, '#fff0d8')
    for z in (.015, h - .03):
        cyl(tx, ty, z, r + .012, .035, '#ffc23e')
    for k in range(8):
        a = k * .785
        tube([(tx + math.cos(a) * (r + .006), ty + math.sin(a) * (r + .006), .04), (tx + math.cos(a + .39) * (r + .006), ty + math.sin(a + .39) * (r + .006), h - .03)], .006, '#fff3dc')
box(.05, 2.38, 0, 1.15, .44, .3, hz, .02)            # niedrige Bank mit Xylophon und Rassel
for i, c in enumerate(BUNT + ['#3fb0c8']):
    box(-.32 + i * .095, 2.36, .335, .075, .34 - i * .028, .022, mat(c, .35), .006)
for s in (-1, 1):
    o = box(-.03, 2.36 + s * .09, .3, .72, .025, .035, '#8a5a33', .004)
tube([(-.3, 2.2, .37), (.1, 2.28, .385)], .008, '#e0a45e'); ball(.1, 2.28, .385, .024, '#e8453c', sub=2)
ball(.47, 2.32, .37, .065, mat('#ffb52e', .5), sub=3); tube([(.47, 2.32, .34), (.38, 2.22, .312)], .014, '#8a4b2d')

# --- links: Bauklotzturm, Spielkisten, Kuschelecke ---
box(-3.55, 2.2, 0, .9, .5, .42, hz, .025)
kc = ['#f2473f', '#ffb52e', '#2f8fdc', '#37a86b', '#9a5fd6']
for i in range(9):
    o = box(-3.86 + (i % 5) * .15, 2.1 + (i // 5) * .16, .42 + (i // 5) * .02, .12, .12, .12, kc[i % 5], .012, random.uniform(-20, 20))
for i, c in enumerate(['#ff7fab', '#37a86b']):
    kiste(-2.62 + i * .62, 2.42, 0, .54, .42, .36, c, ['stern', 'kreis'][i])
    for k in range(5):
        ball(-2.62 + i * .62 + random.uniform(-.17, .17), 2.42 + random.uniform(-.1, .1), .34 + random.uniform(-.02, .05), .085, mat(kc[(k + i) % 5], .5), sub=3)
z = 0
for i, (s, c) in enumerate([(.24, '#2f8fdc'), (.2, '#ffb52e'), (.17, '#f2473f'), (.13, '#37a86b')]):
    box(-3.35, 1.25, z, s, s, s, mat(c, .6), .02, i * 17); z += s
prism([(-.09, 0), (.09, 0), (0, .15)], .13, mat('#9a5fd6'), (-3.35, 1.25, z), (0, 0, 30), .01)
box(-3.0, 1.0, 0, .17, .17, .17, mat('#ff7fab', .6), .02, 30)
ball(-3.45, .7, .17, .17, mat('#ff8a2e', .5))
bnd = cyl(-3.45, .7, .16, .172, .03, '#fff3dc'); bnd.rotation_euler = (.6, .3, 0)

# --- rechts: niedriger Tisch mit Stuehlen, Pflanze ---
cyl(3.3, .75, .44, .5, .05, mat('#ffd65a', .5), bevel=.015)
for a in range(4):
    cyl(3.3 + math.cos(a * 1.57 + .78) * .34, .75 + math.sin(a * 1.57 + .78) * .34, 0, .028, .45, hz)
stuhl(2.8, .98, '#2f8fdc', 70)
stuhl(3.35, 1.42, '#f2473f', 8)
stuhl(2.85, .22, '#37a86b', 150)
box(3.2, .72, .49, .3, .22, .008, '#fff6e0', 0, 12)
for i in range(4):
    o = cyl(3.42 + i * .035, .62 + i * .03, .49, .009, .13, BUNT[i], rot=(90, 0, 25 + i * 14)); o.location.z = .5
cyl(3.08, .95, .49, .04, .09, '#ff7a3c')
plant(3.85, 2.3, 1.0, '#ff7a3c')

# --- Decke mit Balken (wirft keinen Schatten), Poster an den Seitenwaenden ---
for o in [box(0, 0, 3.1, W + .4, D + .4, .1, mat('#fff0d2', .95), 0)] + [box(0, yy, 2.98, W, .16, .13, mat('#c98a4e', wood=True), .015) for yy in (Y - .1, 1.0, -.7)]:
    o.visible_shadow = o.visible_diffuse = False
for s, t, c in ((1, 'ABC', '#2f8fdc'), (-1, '123', '#e8453c')):
    box(s * (W / 2 - .015), 1.55, 1.45, .03, .95, .62, mat('#fff0d8'), .008)
    for k, ch in enumerate(t):
        text(ch, s * (W / 2 - .036), 1.55 - s * (k - 1) * .27, 1.76, .36, mat(BUNT[(k * 2 + (s > 0)) % 6]), (90, 0, -90 * s))
box(-W / 2 + .12, .4, 1.5, .24, 1.0, .04, hz, .008)

# --- Teppich mit bunten Segmenten ---
tx, ty = 0, .25
for i, (r, c) in enumerate([(1, '#f2574c'), (.9, '#ffe2a0'), (.82, '#37a5a0'), (.6, '#ffe2a0'), (.54, '#ffb53a'), (.3, '#ffe2a0'), (.25, '#f2574c')]):
    cyl(tx, ty, 0, 1, .016 + i * .003, mat(c, 1, noise=.1, noise_scale=14), seg=72).scale = (2.25 * r, 1.45 * r, 1)
for i in range(12):
    a = i * math.pi / 6
    cyl(tx + math.cos(a) * 2.25 * .71, ty + math.sin(a) * 1.45 * .71, 0, .13, .034, mat(['#ffe2a0', '#ff8f5a'][i % 2], 1), seg=28).scale = (1.1, .75, 1)

# --- Girlanden und Lampions ---
wimpel((-4.2, 1.9, 2.95), (.1, 2.3, 3.02), .42, 17, .21)
wimpel((.1, 2.3, 3.02), (4.2, 1.9, 2.95), .42, 17, .21)
for lx, ly, lz, r, c in ((-1.55, 1.7, 2.62, .19, '#ff7a5a'), (1.35, 1.6, 2.7, .16, '#5ab4e8'), (.95, 1.9, 2.5, .12, '#ffcf4a'), (-1.15, 1.95, 2.42, .12, '#8fce5a')):
    ball(lx, ly, lz, r, mat(c, .9, emit=.12), scale=(1, 1, .88))
    tube([(lx, ly, lz + r * .8), (lx, ly, 3.1)], .005, '#8a5a33')
    for k in (-.5, 0, .5):
        cyl(lx, ly, lz + k * r * 1.1 - .004, r * math.sqrt(1 - (k * 1.2) ** 2 * .9) * 1.01, .008, mat(c, .9))

light_room(sun=(50, 0, 32), power=2.3, ambient=.55, fill=40, h=3.4)

camera((0, -5.35, 1.45), (0, 1, 1.13), 29)
render('kindergarten', 'a', {
    'mitte': (0, .1, 0), 'links': (-1.75, .35, 0), 'rechts': (1.55, .3, 0), 'hinten': (-.55, 1.45, 0),
    'erzieherin': (2.1, 1.6, 0), 'vorne': (0, -1.0, 0), 'vornelinks': (-1.5, -.8, 0), 'vornerechts': (1.5, -.8, 0), 'plattenspieler': (1.6, 2.05, 0)}, exposure=-.05)
camera((1.35, -2.0, 1.2), (1.75, 2.7, 1.2), 31)
render('kindergarten', 'b', {'mitte': (1.45, 1.5, 0), 'links': (.5, 1.45, 0), 'rechts': (2.35, 1.5, 0), 'davor': (1.5, .6, 0)}, exposure=-.05)
