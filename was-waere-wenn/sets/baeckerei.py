"""Baeckerei. a = innen: Theke (fg) rechts, Verkaeuferin dahinter, Kunden/Raeuber links davor. b = aussen vor dem Schaufenster."""
from bl import *
from mathutils import Matrix

VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None


# ---------- Helfer ----------
def placed(fn, x, y, rot, z=0, s=1):
    before = set(bpy.data.objects)
    fn()
    bpy.context.view_layer.update()
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        o.matrix_world = T @ o.matrix_world
    return new


def entflimmern():
    """Deckungsgleiche Flaechen (Rahmenecken) minimal versetzen, sonst schwarze Flecken."""
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith('b'):
            o.location.x += random.uniform(-.0012, .0012); o.location.y += random.uniform(-.0025, .0025); o.location.z += random.uniform(-.0012, .0012)


def krume(c='#d98a3a', c2='#b5642a'):
    return mat(c, .65, noise=.0, noise_scale=9, color2=c2, bump=.12)


# ---------- Backwaren (Mitte unten im Ursprung) ----------
def laib(r=.13, c='#d98a3e'):
    ball(0, 0, r * .55, r, krume(c, '#a5541f'), scale=(1.15, 1, .72))
    for i in (-1, 0, 1):
        o = ball(i * r * .5, 0, r * 1.16 - abs(i) * r * .14, r * .5, mat('#f6d8a0', .9), scale=(.16, 1, .2), sub=3); o.rotation_euler = (0, i * .45, .25)


def kasten(L=.3, c='#d58a3c'):
    box(0, 0, 0, L, .14, .13, krume(c, '#ad5f26'), .045)
    ball(0, 0, .115, .075, krume(c, '#ad5f26'), scale=(L * 6.2, .95, .62))
    ball(0, 0, .155, L * .26, mat('#f6d8a0', .9), scale=(1, .1, .13), sub=3)


def baguette(L=.62):
    ball(0, 0, .045, .05, krume('#dc9440', '#b8692b'), scale=(L * 10, 1, .85))
    for i in range(5):
        o = ball((i - 2) * L * .16, 0, .082, .03, mat('#fae0ae', .9), scale=(1.5, .5, .3), sub=2); o.rotation_euler = (0, 0, .6)


def broetchen(c='#eeb05c', mohn=False, r=.055):
    ball(0, 0, r * .6, r, krume(c, '#d08a40'), scale=(1.1, 1, .75), sub=3)
    if mohn:
        for i in range(12):
            a, q = random.random() * 6.28, random.random() ** .5 * r * .75
            ball(math.cos(a) * q, math.sin(a) * q, r * .6 + r * .75 * math.sqrt(max(0, 1 - (q / r) ** 2)), .005, '#2f2b45', sub=1)
    else:
        ball(0, 0, r * 1.28, r * .5, mat('#fae0ae', .9), scale=(1, .16, .2), sub=2)


def croissant(s=1.0):
    m = [krume('#e09a40', '#bd6c28'), krume('#cf8432', '#a85a20')]
    for i in range(7):
        t = (i - 3) / 3
        a = t * 1.15
        o = ball(math.sin(a) * .085 * s, (math.cos(a) - 1) * .085 * s, .034 * s, (.047 - .026 * abs(t) ** 1.5) * s, m[i % 2], scale=(.62, 1, .95), sub=3); o.rotation_euler = (0, 0, -a)


def brezel(s=1.0, dicke=.016, m=None, salz=True):
    full = [(-.04, -.062), (-.012, -.02), (.022, .016), (.062, .05), (.1, .062), (.128, .03), (.12, -.03), (.08, -.085), (0, -.108), (-.08, -.085), (-.12, -.03), (-.128, .03), (-.1, .062), (-.062, .05), (-.022, .016), (.012, -.02), (.04, -.062)]
    cu = bpy.data.curves.new('z', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = dicke * s; cu.bevel_resolution = 5; cu.resolution_u = 8
    sp = cu.splines.new('NURBS'); sp.points.add(len(full) - 1); sp.use_endpoint_u = True; sp.order_u = 4
    for i, (x, y) in enumerate(full):
        d = .012 * s * (1 if i in (1, 2) else -1 if i in (14, 15) else 0)
        sp.points[i].co = (x * 1.12 * s, -y * 1.12 * s, dicke * s + max(0, d), 1)
        sp.points[i].radius = 1.25 if 6 <= i <= 10 else .85
    ob = bpy.data.objects.new('z', cu); bpy.context.scene.collection.objects.link(ob); cu.materials.append(m or krume('#b5602a', '#8f4319'))
    if salz:
        for i in range(12):
            a = random.uniform(.25, 2.9)
            ball(math.cos(a) * .108 * s, math.sin(a) * .1 * s, dicke * 2.3 * s, .0045 * s, '#fff6e6', sub=1)


def donut(c):
    P = [(math.cos(i / 24 * 6.283) * .05, math.sin(i / 24 * 6.283) * .05, .03) for i in range(24)]
    tube(P, .03, krume('#dd9a48', '#bd7230'), True); tube([(p[0], p[1], .041) for p in P], .027, mat(c, .35), True)
    for i in range(9):
        a = i * .7
        ball(math.cos(a) * .05, math.sin(a) * .05, .068, .005, mat(random.choice(['#ffd23e', '#5fb4ee', '#ffffff', '#ff5f6d'])), sub=1)


def torte(c, c2, deko, r=.17, h=.14):
    cyl(0, 0, 0, r * 1.28, .014, '#fff6e6', bevel=.005); cyl(0, 0, .012, r, h, mat(c, .5), bevel=.018)
    cyl(0, 0, .012 + h * .42, r + .003, h * .16, mat(c2, .5))
    for i in range(10):
        a = i * .6283
        ball(math.cos(a) * r * .78, math.sin(a) * r * .78, h + .024, .026, mat('#fff3e0', .6), sub=3); ball(math.cos(a) * r * .78, math.sin(a) * r * .78, h + .052, .018, mat(deko, .3), sub=3)
        ball(math.cos(a + .3) * r, math.sin(a + .3) * r, .024, .022, mat('#fff3e0', .6), sub=2)


def gugel():
    m = krume('#b5662c', '#8f481c')
    for i in range(12):
        a = i * .5236
        ball(math.cos(a) * .085, math.sin(a) * .085, .06, .05, m, scale=(1, 1, 1.35), sub=3)
    cyl(0, 0, .09, .1, .035, mat('#fff6e6', .8), r2=.07, bevel=.01)


def muffin(c, k):
    cyl(0, 0, 0, .03, .05, mat(k, .8), r2=.042, seg=16); ball(0, 0, .06, .046, mat(c, .6), scale=(1, 1, .75), sub=3); ball(0, 0, .098, .03, mat(c, .6), scale=(1, 1, .8), sub=3); ball(0, 0, .125, .014, '#e23f45', sub=2)


def korb(w=.44, d=.3, h=.13):
    m = [mat('#c8894a', .95), mat('#b27338', .95)]
    n = 5
    for j in range(n):
        k = .82 + .18 * j / (n - 1)
        P = [(spw(math.cos(a), .6) * w / 2 * k, spw(math.sin(a), .6) * d / 2 * k, .014 + j * h / n) for a in [i / 32 * 6.283 for i in range(32)]]
        tube(P, h / n * .62, m[j % 2], True)
    P = [(spw(math.cos(a), .6) * w / 2 * 1.02, spw(math.sin(a), .6) * d / 2 * 1.02, h) for a in [i / 32 * 6.283 for i in range(32)]]
    tube(P, .02, mat('#d79a58', .95), True)
    box(0, 0, 0, w * .74, d * .74, .03, m[1], .01); box(0, 0, .02, w * .8, d * .8, h * .55, mat('#fff1dc', 1), .03)


def spw(v, p):
    return math.copysign(abs(v) ** p, v)


def korb_mit(fn, n, rot=None, w=.44, d=.3, h=.13):
    def f():
        korb(w, d, h)
        for lvl, k in ((0, 1.0), (1, .6)):
            for i in range(int(n * k)):
                a = i * 2.4 + lvl
                q = math.sqrt((i + .5) / (n * k)) * k ** .5
                placed(fn, math.cos(a) * q * (w / 2 - .085), math.sin(a) * q * (d / 2 - .07), random.uniform(0, 360) if rot is None else rot + random.uniform(-14, 14), z=h * .8 + lvl * .055)
    return f


def preis(x, y, z, t, w=.13, c='#fff6e6', tc='#c8453c'):
    box(x, y, z, w, .012, .075, mat(c), .006); text(t, x, y - .009, z + .036, .05, tc, extrude=.001)


PM = lambda: broetchen(mohn=True)

# =====================================================================
if VIEW in (None, 'a'):
    reset(9)
    W, D, H = 7.4, 5, 3.0
    room(W, D, H, wall='#9fcfe8', floor='#d98a5c', wall2=None, planks=False, skirting='#fff3df')
    n = 14
    for i in range(n):                        # Fliesenboden: warmes Terrakotta mit hellen Rauten
        for j in range(10):
            q = W / n
            x, y = -W / 2 + (i + .5) * q, D / 2 - (j + .5) * q
            box(x, y, 0, q - .012, q - .012, .012, mat(random.choice(['#dd8d5d', '#e39868', '#d58453']), .45, noise=.1), .006, seg=1)
            o = box(x + q / 2, y + q / 2, .002, .13, .13, .013, mat('#fff0d6', .45), .004, rot=45, seg=1)
    # Holzvertaefelung unten, Fliesenspiegel
    for i in range(37):
        box(-W / 2 + (i + .5) * .2, D / 2 - .02, .1, .188, .04, .86, mat(random.choice(['#c47d42', '#bb743b', '#cc884c']), .7, wood=True), .012, seg=2)
    box(0, D / 2 - .04, .95, W, .1, .07, '#fff3df', .02)
    for s in (-1, 1):
        for i in range(25):
            box(s * (W / 2 - .02), -D / 2 + (i + .5) * .2, .1, .04, .188, .86, mat(random.choice(['#c47d42', '#bb743b', '#cc884c']), .7, wood=True), .012, seg=2)
        box(s * (W / 2 - .04), 0, .95, .1, D, .07, '#fff3df', .02)
    box(0, D / 2 - .05, H - .13, W, .12, .13, '#fff3df', .03)
    for s in (-1, 1):
        box(s * (W / 2 - .05), 0, H - .13, .12, D, .13, '#fff3df', .03).visible_shadow = False
    box(0, 0, H, W + .4, D + .4, .1, '#fff3df', 0).visible_shadow = False
    wd = mat('#b06b34', .65, wood=True); wd2 = mat('#d99c5a', .65, wood=True)

    # Brotregal hinter der Theke (rechts)
    BX, BW = 1.75, 3.3
    Y = D / 2 - .2
    box(BX, D / 2 - .03, .95, BW, .04, 1.62, mat('#ffe6b8', .9, noise=.04), 0)
    for s in (-1, 0, 1):
        box(BX + s * (BW / 2 - .03), Y, .0, .07, .4, 2.55, wd, .015)
    box(BX, Y, 2.52, BW + .12, .46, .09, wd, .025)
    box(BX, Y, 0, BW, .38, .95, mat('#c98245', .7, wood=True), .02)
    for z in (.95, 1.47, 2.0):
        box(BX, Y, z - .045, BW, .4, .045, wd2, .01)
        box(BX, Y - .2, z - .05, BW, .03, .075, wd2, .01)
    K = [korb_mit(broetchen, 9), korb_mit(PM, 9), korb_mit(croissant, 6), korb_mit(lambda: broetchen('#a8602c'), 9)]
    for i, k in enumerate((K[0], K[2], K[1], K[3])):
        for o in placed(k, 0, 0, 0, s=1.42):          # nach vorn gekippt
            o.matrix_world = Matrix.Translation((BX - 1.23 + i * .82, Y - .03, 1.545)) @ Matrix.Rotation(math.radians(24), 4, 'X') @ o.matrix_world
    for i in range(3):
        placed(laib, BX - 1.38 + i * .43, Y - .03, random.uniform(-10, 10), z=2.0, s=1.45)
    for i in range(4):
        placed(kasten, BX + .22 + i * .37, Y, 62 + random.uniform(-5, 5), z=2.0, s=1.4)
    for i in range(4):
        placed(kasten if i % 2 else laib, BX - 1.38 + i * .4, Y, 62 if i % 2 else 0, z=.96, s=1.35)
    for i in range(3):
        placed(gugel, BX + .35 + i * .45, Y, 0, z=.96, s=1.3)
    for i, t in enumerate(('0,40', '1,20', '0,55', '0,60')):
        preis(BX - 1.23 + i * .82, Y - .225, 1.445, t)
    # Baguettes im hohen Korb oben auf dem Regal
    placed(lambda: korb(.5, .3, .2), 2.75, Y, 0, z=2.6)

    # Schild
    def schild():
        box(0, 0, 0, 1.9, .07, .46, mat('#8a4a2a', .7, wood=True), .06); box(0, -.03, .035, 1.8, .03, .39, mat('#a85c33', .7, wood=True), .05)
        text('BÄCKEREI', .16, -.055, .23, .27, '#ffe3a0', extrude=.015)
        for o in placed(lambda: brezel(1.35, salz=False, m=mat('#ffc65a', .5)), 0, 0, 0):
            o.matrix_world = Matrix.Translation((-.7, -.06, .235)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ o.matrix_world
    placed(schild, -1.05, D / 2 - .03, 0, z=2.3)

    # Kreidetafel
    def tafel():
        box(0, 0, 0, 1.0, .06, 1.02, wd, .02); box(0, -.02, .05, .9, .04, .92, mat('#33504a', .95, noise=.08), .005)
        text('HEUTE', 0, -.045, .85, .16, '#ffe27a', extrude=.001)
        for i, (a, b) in enumerate((('Mohnbrötchen', '0,55'), ('Croissant', '1,20'), ('Brezel', '0,90'), ('Apfelkuchen', '2,40'))):
            text(a, -.4, -.045, .68 - i * .15, .085, '#fff6e6', extrude=.001, font='Baloo2-ExtraBold.ttf', align='LEFT'); text(b, .4, -.045, .68 - i * .15, .085, '#ff9fb0', extrude=.001, font='Baloo2-ExtraBold.ttf', align='RIGHT')
    placed(tafel, -.7, D / 2 - .03, 0, z=1.12)

    # Fenster + Tuer links
    def ausblick(w, h, frame='#fff3df', tief=False):
        nn = 6
        for i in range(nn):
            t = i / (nn - 1); a, b = (0xd8, 0xf3, 0xff), (0x7c, 0xc8, 0xf5)
            box(0, 0, i * h / nn, w, .02, h / nn + .002, mat('#%02x%02x%02x' % tuple(int(a[k] + (b[k] - a[k]) * t) for k in range(3)), 1, emit=.5), 0)

        def E(c):
            return mat(c, 1, emit=.25)
        for x, ww, hh, c, r in ((-.33, .3, .42, '#ffe0a8', '#d9603f'), (0, .28, .5, '#cfe3f2', '#5a74b8'), (.33, .3, .38, '#f7b8a0', '#a8503a')):
            box(x * w, -.025, 0, ww * w, .015, hh * h, E(c), 0); prism([(-ww * w * .58, 0), (ww * w * .58, 0), (0, h * .16)], .015, E(r), (x * w, -.03, hh * h))
            for q in (-1, 1):
                box((x + q * ww * .24) * w, -.036, hh * h * .55, ww * w * .22, .01, hh * h * .26, E('#6fb4dc'), 0)
        for x, r in ((-.42, .1), (-.16, .085), (.17, .1), (.41, .09)):
            box(x * w, -.04, 0, .02 * w + .01, .01, h * .2, E('#8a5a33'), 0); ball(x * w, -.045, h * .24, r * w, E('#4fa53e'), scale=(1, .02, 1.05), lumpy=.18, sub=3)
        for s in (-1, 1):
            box(s * w / 2, -.057, -.04, .1, .15, h + .06, frame, .02)
        for z in (-.05, h - .05):
            box(0, -.06, z, w + .1, .15, .1, frame, .02)
        box(0, -.055, 0, .05, .08, h, frame, .012); box(0, -.051, h * .66, w, .08, .05, frame, .012)
        box(0, -.17, -.12, w + .3, .36, .08, frame, .02)
    placed(lambda: ausblick(1.3, 1.25), -2.62, D / 2 - .02, 0, z=1.1)
    for i in range(9):                        # Scheibengardine
        box(-2.62 - .6 + i * .15, D / 2 - .16, 2.12, .145, .03, .28, mat(['#e8605a', '#fff3df'][i % 2], .95), .012)
    tube([(-3.35, D / 2 - .16, 2.4), (-1.9, D / 2 - .16, 2.4)], .02, wd)
    for x, c in ((-2.95, '#ff6f91'), (-2.6, '#ffd23e'), (-2.25, '#ff6f91')):
        cyl(x, D / 2 - .22, 1.06, .06, .11, '#e07a3f', r2=.08, seg=20, bevel=.008)
        ball(x, D / 2 - .22, 1.25, .1, mat('#4fa04a', .9, noise=.3), lumpy=.3, sub=3)
        for i in range(7):
            a = i * .9
            ball(x + math.cos(a) * .08, D / 2 - .3 + math.sin(a) * .02, 1.25 + math.sin(a) * .07, .026, c, sub=2)

    # Stehtisch links hinten
    def stehtisch():
        cyl(0, 0, 0, .26, .04, '#3b3f55', bevel=.015); cyl(0, 0, .03, .035, .98, '#8a5a33'); cyl(0, 0, 1.0, .4, .045, wd2, bevel=.018)
        cyl(-.12, -.1, 1.045, .1, .01, '#fff6e6', bevel=.003); cyl(-.12, -.1, 1.055, .045, .08, '#5fb4ee', r2=.055, seg=24); cyl(-.12, -.1, 1.125, .048, .008, '#7a4522')
        placed(croissant, .14, -.05, 20, z=1.05, s=1.2); cyl(.14, -.05, 1.045, .13, .01, '#fff6e6', bevel=.003)
        cyl(.02, .2, 1.045, .035, .12, '#fff6e6', r2=.025, seg=18)
        for i in range(3):
            cyl(.02 + (i - 1) * .02, .2, 1.13, .004, .14, '#4d9a3a', seg=6, rot=(0, (i - 1) * 14, 0)); ball(.02 + (i - 1) * .045, .2, 1.29, .028, ['#ff6f91', '#ffd23e', '#ffffff'][i], sub=2)
    placed(stehtisch, -2.85, 1.35, 0)
    # Mehlsaecke + Baguettekorb links neben der Theke hinten
    for x, y, r in ((-1.35, 2.12, 8), (-1.78, 2.05, -12)):
        def sack():
            m = mat('#f1dcb4', 1, noise=.1, bump=.25)
            ball(0, 0, .27, .25, m, scale=(1, .8, 1.12), lumpy=.12); cyl(0, 0, .5, .09, .1, m, r2=.16, seg=20); cyl(0, 0, .5, .1, .025, '#c8453c', bevel=.008)
            text('MEHL', 0, -.25, .27, .12, '#a8653a', extrude=.004)
        placed(sack, x, y, r)

    def bagkorb():
        for j in range(8):
            tube([(math.cos(a) * (.17 + j * .005), math.sin(a) * (.17 + j * .005), .03 + j * .06) for a in [i / 24 * 6.283 for i in range(24)]], .034, mat(['#c8894a', '#b27338'][j % 2], .95), True)
        cyl(0, 0, 0, .16, .05, '#b27338')
        for i in range(7):
            a = i * .9; T = placed(baguette, 0, 0, 0)
            M4 = Matrix.Translation((math.cos(a) * .085, math.sin(a) * .085, .52)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(math.radians(-90 + 7), 4, 'Y') @ Matrix.Rotation(random.random() * 3, 4, 'X')
            for o in T:
                o.matrix_world = M4 @ o.matrix_world
    placed(bagkorb, -.72, 2.1, 0, s=1.1)
    rug(-1.35, .0, 1.2, .72, '#c8453c', '#ffe2ac')

    # ---------- Theke (fg) ----------
    FG0 = set(bpy.data.objects)
    TX0, TX1, TY = .1, 3.68, .62
    tw = TX1 - TX0; tm = (TX0 + TX1) / 2
    cream = mat('#fff0d4', .5); tk = mat('#c8733a', .6, wood=True)
    # Kassenblock links (massiv, holzgetaefelt)
    KB = .95
    box(TX0 + KB / 2, TY, 0, KB, .72, .98, mat('#a85c30', .7, wood=True), .02)
    for i in range(4):
        box(TX0 + (i + .5) * KB / 4, TY - .365, .12, KB / 4 - .02, .04, .8, tk, .015)
    for i in range(3):
        box(TX0 - .005, TY - .24 + i * .24, .12, .04, .22, .8, tk, .015)
    # Vitrine
    vx0 = TX0 + KB; vw = TX1 - vx0; vm = (vx0 + TX1) / 2
    box(vm, TY, 0, vw, .72, .34, mat('#a85c30', .7, wood=True), .02)
    for i in range(10):
        box(vx0 + (i + .5) * vw / 10, TY - .365, .1, vw / 10 - .02, .04, .22, tk, .012)
    box(vm, TY + .34, .3, vw, .04, .68, mat('#ffe2ac', .8, emit=.12), 0)
    box(vm, TY, .34, vw, .68, .025, cream, .005); box(vm, TY + .08, .655, vw, .5, .018, mat('#d9f2f5', .2), .004)
    for x in (vx0 + .02, vm, TX1 - .02):
        box(x, TY - .335, .34, .04, .04, .64, mat('#e8b04a', .35, .35), .01)
    box(vm, TY - .335, .34, vw, .045, .035, mat('#e8b04a', .35, .35), .01); box(vm, TY - .335, .945, vw, .045, .035, mat('#e8b04a', .35, .35), .01)
    box(vm, TY - .335, .37, vw, .008, .58, mat('#dff6ff', .05, alpha=.04), 0)
    for i in range(4):                        # Glanzstreifen auf dem Glas
        o = box(0, 0, 0, .07 if i % 2 else .03, .004, .5, mat('#ffffff', .4, emit=.3, alpha=.3), 0); o.location = (vx0 + .42 + (i // 2) * 1.32 + (i % 2) * .1, TY - .345, .66); o.rotation_euler = (0, .45, 0)
    # Kuchen in der Vitrine
    TT = [('#ff9fb8', '#fff3e0', '#e23f45'), ('#7a4522', '#f6d8a0', '#ffd23e'), ('#fff0d6', '#ff9fb8', '#e23f45'), ('#ffd86a', '#fff3e0', '#5a8f3a'), ('#a8dcc0', '#fff3e0', '#e23f45')]
    for i, t in enumerate(TT):
        placed(lambda: torte(*t), vx0 + .3 + i * .5, TY - .06, i * 11, z=.365, s=1.08)
    for i in range(18):
        x = vx0 + .13 + i * .142
        k = i // 6
        if k == 0:
            placed(lambda: donut(['#ff8fb6', '#7a4522', '#fff0d6'][i % 3]), x, TY - .05, 0, z=.675, s=1.15); placed(lambda: donut(['#fff0d6', '#ff8fb6', '#7a4522'][i % 3]), x, TY + .12, 0, z=.675, s=1.15)
        elif k == 1:
            placed(lambda: muffin(['#ff9fb8', '#fff0d6', '#a8dcc0'][i % 3], ['#5fb4ee', '#ffb03a', '#ff6f91'][i % 3]), x, TY - .05, 0, z=.675, s=1.25); placed(lambda: muffin(['#fff0d6', '#a8dcc0', '#ff9fb8'][i % 3], '#8f5ad8'), x, TY + .12, 0, z=.675, s=1.25)
        else:
            placed(croissant, x, TY + (.0 if i % 2 else .1), 0, z=.675, s=1.1)
    for i, p in enumerate(('2,90', '3,20', '2,80', '2,60', '3,10')):
        preis(vx0 + .3 + i * .5, TY - .3, .372, p, .15)
    # Platte
    box(tm - .01, TY, .98, tw + .1, .84, .06, mat('#efc284', .45, wood=True), .022)

    # Kasse
    def kasse():
        r = mat('#e2453f', .4); g = mat('#e8b04a', .35, .35)
        box(0, 0, 0, .46, .4, .13, r, .025); box(0, .205, .02, .4, .02, .09, g, .008)
        prism([(-.19, 0), (.17, 0), (.17, .1), (-.02, .27), (-.19, .27)], .42, r, (0, 0, .12), (0, 0, 90), bevel=.012)
        for i in range(4):
            for j in range(3):
                cyl(-.13 + i * .087, .15 - j * .06, .235 + j * .05, .026, .03, '#fff6e6', seg=14, bevel=.006)
        box(0, -.09, .39, .36, .1, .15, '#3b3f55', .02); box(0, -.142, .41, .3, .01, .11, mat('#8fe0b0', .4, emit=.5), .004)
        text('0,55', .13, -.15, .465, .08, '#1f4a35', extrude=.001, align='RIGHT')
        cyl(.1, .06, .4, .03, .1, '#fff6e6', seg=14, rot=(0, 90, 0))
    placed(kasse, TX0 + .52, TY + .08, 0, z=1.04, s=.92)

    def glocke():
        cyl(0, 0, 0, .06, .015, '#8a5a33', bevel=.004); ball(0, 0, .02, .05, mat('#f3b63c', .25, .5), scale=(1, 1, .8)); ball(0, 0, .068, .012, '#f3b63c', sub=2)
    placed(glocke, TX0 + .14, TY - .22, 0, z=1.04)
    placed(lambda: (cyl(0, 0, 0, .075, .015, '#fff6e6', bevel=.004), [cyl(random.uniform(-.03, .03), random.uniform(-.03, .03), .012 + .01 * i, .02, .008, mat('#e8b04a', .3, .5), seg=16) for i in range(4)]), TX0 + .88, TY - .27, 0, z=1.04)
    placed(korb_mit(brezel, 5, rot=0, w=.5, d=.34, h=.11), 3.2, TY - .05, 0, z=1.04, s=1.05)
    placed(lambda: (box(0, 0, 0, .3, .22, .015, '#8a5a33', .005), [box(0, 0, .015 + i * .012, .24, .17, .011, mat(['#f1dcb4', '#e6cc9c'][i % 2], 1), .002) for i in range(6)]), 2.45, TY + .12, 6, z=1.04)
    FG = [o for o in bpy.data.objects if o not in FG0 and o.type != 'LIGHT']

    # rechte Wand: Uhr, linke Wand: Bild + Tuer
    placed(lambda: (cyl(0, 0, -.03, .27, .06, '#e2453f', rot=(90, 0, 0)), cyl(0, -.035, -.01, .23, .02, '#fff6e6', rot=(90, 0, 0)), box(0, -.05, 0, .018, .01, .16, '#3b3f55', .003), box(.05, -.05, -.01, .12, .01, .018, '#3b3f55', .003)), -1.63, D / 2 - .06, 0, z=1.62)

    def tuer():
        box(0, 0, 0, 1.05, .1, 2.2, '#fff3df', .02); box(0, -.03, 0, .92, .08, 2.1, mat('#2f9f97', .6), .02); box(0, -.05, .85, .66, .07, 1.05, mat('#a9dcf2', .15, emit=.4), .01)
        for s in (-1, 1):
            box(s * .33, -.075, .82, .05, .04, 1.12, '#fff3df', .01)
        for z in (.8, 1.9):
            box(0, -.075, z, .71, .04, .05, '#fff3df', .01)
        ball(.38, -.12, 1.0, .045, mat('#e8b04a', .3, .5)); box(0, -.09, 1.35, .42, .02, .2, '#ffd23e', .02); text('OFFEN', 0, -.105, 1.45, .11, '#c8453c', extrude=.002)
        ball(0, -.15, 2.28, .06, mat('#e8b04a', .3, .5))
    placed(tuer, -W / 2 + .03, .7, 90)
    # Lampen
    for x, c in ((-1.75, '#e2453f'), (.55, '#2f9f97'), (1.75, '#f4b942'), (2.95, '#e2453f')):
        yy = .75
        cyl(x, yy, 2.72, .008, .3, '#3b3f55', seg=8); cyl(x, yy, 2.54, .19, .19, mat(c, .5), r2=.045, seg=36); ball(x, yy, 2.55, .07, mat('#fff1b8', emit=3), sub=3); point(x, yy, 2.4, 7)
    entflimmern()
    light_room(sun=(50, 0, 32), power=2.2, ambient=.62, fill=34, h=2.85)
    camera((.05, -4.55, 1.45), (.05, 1, 1.24), 28)
    render('baeckerei', 'a', {'kunde': (-1.75, .0, 0), 'raeuber': (-.45, .1, 0), 'theke': (TX0 + .52, TY, 1.04), 'links': (-2.2, .4, 0), 'rechts': (2.2, -.35, 0), 'verkaeuferin': (1.62, 1.4, 0), 'mitte': (-.9, -.3, 0),
                               'thekevorne': (.75, -.3, 0), 'tuer': (-2.95, .6, 0), 'kasse': (TX0 + .52, TY + .08, 1.04), 'vorne': (0, -.9, 0)}, fg=FG)

# =====================================================================
if VIEW in (None, 'b'):
    reset(12)
    # Gehweg, Bordstein, Strasse
    for j in range(6):
        x = -9 + (j % 2) * .3
        while x < 9:
            box(x + .3, 1.9 - j * .6, -.05, .585, .585, .07, mat(random.choice(['#e6c493', '#dcb681', '#f0d2a4', '#e0bd8a']), .85, noise=.1), .014, seg=2); x += .6
    box(0, .4, -.1, 19, 4.4, .09, '#a18a6c', 0)
    for i in range(20):
        box(-9.2 + i * .95, -1.52, -.16, .93, .22, .2, mat('#c9c0b6', .9, noise=.12), .03)
    box(0, -5.2, -.2, 40, 7.2, .1, mat('#7a7f92', .95, noise=.15, noise_scale=10), 0)
    FY = 2.2                                  # Fassadenebene
    wall = mat('#ffd592', .9, noise=.06, noise_scale=2)
    brown = mat('#a4572f', .65, wood=True); cr = mat('#fff1d6', .7); teal = mat('#2f9f97', .6)
    # Fassade: Schaufenster-Oeffnung x -1.55..1.75, z .62..2.25; Tuer x 2.2..3.2
    SX0, SX1, SZ0, SZ1 = -2.0, 1.35, .68, 2.2
    X0, X1 = -3.0, 3.35
    box((X0 + SX0) / 2, FY + .15, 0, SX0 - X0, .3, 6.2, wall, 0)
    box((SX0 + SX1) / 2, FY + .15, 0, SX1 - SX0, .3, SZ0, wall, 0); box((SX0 + X1) / 2, FY + .15, SZ1, X1 - SX0, .3, 6.2 - SZ1, wall, 0); box((SX1 + X1) / 2, FY + .15, 0, X1 - SX1, .3, SZ1, wall, 0)
    for i in range(13):                       # Sockelsteine
        w = (X1 - X0) / 13
        for j in range(2):
            box(X0 + (i + .5) * w, FY - .03, j * .24, w - .02, .08, .225, mat(random.choice(['#c98a5c', '#bd7d50', '#d39768']), .9, noise=.12), .025)
    # Laden innen (warm beleuchtet)
    sm = (SX0 + SX1) / 2; sw = SX1 - SX0
    box(sm, FY + 1.35, 0, sw + .3, .05, 2.6, mat('#ffd79a', .9, emit=.3), 0); box(sm, FY + .75, SZ0 - .08, sw + .3, 1.3, .07, mat('#e0a35e', .6, wood=True), 0)
    for s in (SX0 - .1, SX1 + .1):
        box(s, FY + .8, 0, .05, 1.2, 2.6, mat('#ffc987', .9, emit=.1), 0)
    box(sm, FY + .8, 2.4, sw + .3, 1.2, .05, mat('#ffe2b4', .9), 0)
    for z in (1.12, 1.55):
        box(sm, FY + 1.15, z, sw, .34, .04, brown, .01)
    K = [korb_mit(broetchen, 9), korb_mit(croissant, 6), korb_mit(PM, 9), korb_mit(lambda: broetchen('#a8602c'), 9)]
    for i in range(4):
        placed(K[i], SX0 + .45 + i * .82, FY + 1.12, 0, z=1.16, s=1.25)
        placed([laib, kasten, laib, kasten][i], SX0 + .3 + i * .82, FY + 1.12, 0, z=1.59, s=1.25); placed([kasten, laib, kasten, laib][i], SX0 + .68 + i * .82, FY + 1.12, 60 if i % 2 == 0 else 0, z=1.59, s=1.15)
    TT = [('#ff9fb8', '#fff3e0', '#e23f45'), ('#7a4522', '#f6d8a0', '#ffd23e'), ('#fff0d6', '#ff9fb8', '#e23f45')]
    for i, t in enumerate(TT):                # Auslage vorn
        cyl(SX0 + .5 + i * 1.18, FY + .52, SZ0 - .01, .1, .16, '#fff6e6', r2=.045); placed(lambda: torte(*t), SX0 + .5 + i * 1.18, FY + .52, 0, z=SZ0 + .14, s=1.15)
    placed(lambda: [placed(brezel, (k - 1) * .2, 0, 0, z=.02 * (k % 2), s=1.1) for k in range(3)] and box(0, 0, -.02, .7, .32, .02, '#c98a4d', .006), SX0 + 1.09, FY + .5, 0, z=SZ0 + .01)
    placed(korb_mit(broetchen, 9), SX0 + 2.27, FY + .5, 0, z=SZ0, s=1.15)
    area(sm, FY + .75, 2.36, 1.2, 48, '#ffe6b8')
    # Fensterrahmen + Glanz
    for x in (SX0, SX1):
        box(x, FY - .02, SZ0 - .05, .12, .16, SZ1 - SZ0 + .1, teal, .025)
    for z in (SZ0 - .08, SZ1 - .04):
        box(sm, FY - .02, z, sw + .12, .16, .12, teal, .025)
    for k in (1, 2):
        box(SX0 + sw * k / 3, FY - .02, SZ0, .055, .1, SZ1 - SZ0, teal, .012)
    box(sm, FY - .12, SZ0 - .13, sw + .4, .3, .07, cr, .02)
    box(sm, FY + .0, SZ0, sw, .006, SZ1 - SZ0, mat('#dff6ff', .06, alpha=.08), 0)
    for i in range(6):
        o = box(0, 0, 0, .1 if i % 2 else .035, .004, 1.1, mat('#ffffff', .4, emit=.3, alpha=.13), 0); o.location = (SX0 + .42 + (i // 2) * sw / 3 + (i % 2) * .14, FY - .012, 1.38); o.rotation_euler = (0, .5, 0)
    # Blumenkasten
    box(sm, FY - .3, .36, sw - .1, .26, .2, brown, .03)
    for s in (-1, 1):
        box(sm + s * 1.2, FY - .2, .24, .06, .36, .13, brown, .01)
    for i in range(22):
        ball(sm + (i - 10.5) * .148, FY - .3 + random.uniform(-.05, .05), .6, random.uniform(.09, .13), mat('#4f9f3c', .9, noise=.35), lumpy=.3, sub=3)
    for i in range(60):
        ball(sm + random.uniform(-1.6, 1.6), FY - .4 + random.uniform(-.05, .1), .62 + random.uniform(-.05, .13), .036, mat(random.choice(['#ff5f8a', '#ff8fb0', '#ffd23e', '#ffffff'])), sub=2)

    # Tuer
    DX = 2.42
    box(DX, FY - .02, 0, 1.24, .14, 2.32, cr, .03); box(DX, FY - .07, .06, 1.02, .1, 2.14, teal, .025); box(DX, FY - .12, .95, .72, .05, 1.1, mat('#ffdf9e', .2, emit=.55), .01)
    box(DX, FY - .125, .22, .72, .04, .56, mat('#3fb8ae', .6), .03)
    for s in (-1, 1):
        box(DX + s * .37, FY - .14, .92, .05, .05, 1.16, cr, .01)
    for z in (.9, 2.03):
        box(DX, FY - .14, z, .79, .05, .05, cr, .01)
    box(DX - .43, FY - .19, .95, .035, .04, .34, mat('#e8b04a', .3, .5), .012)
    box(DX, FY - .16, 1.42, .5, .02, .24, mat('#ffd23e', .7, emit=.35), .03); text('OFFEN', DX, FY - .175, 1.53, .12, '#c8453c', extrude=.002)
    box(DX, FY - .35, 0, 1.35, .62, .12, mat('#cbbfb0', .9, noise=.1), .03)
    # Markise
    MZ, MY, tl = 2.98, FY - .02, .56
    mw = X1 - X0 - .5; mx0 = X0 + .25; nn = 22
    red, crm = mat('#e8504a', .85), mat('#fff1d6', .85)
    for i in range(nn):
        L = 1.15; m = [red, crm][i % 2]
        o = box(0, 0, 0, mw / nn - .003, L, .04, m, .012); xx = mx0 + (i + .5) * mw / nn
        o.location = (xx, MY - L / 2 * math.cos(tl), MZ - L / 2 * math.sin(tl)); o.rotation_euler = (tl, 0, 0)
        yf, zf = MY - L * math.cos(tl), MZ - L * math.sin(tl)
        box(xx, yf, zf - .13, mw / nn - .003, .03, .15, m, .008); cyl(xx, yf, zf - .13 - .015, mw / nn / 2 - .004, .024, m, seg=20, rot=(90, 0, 0))
    # Ladenschild
    SM = (X0 + X1) / 2
    box(SM, FY - .06, 3.12, 4.4, .12, .74, brown, .07); box(SM, FY - .11, 3.18, 4.26, .06, .62, mat('#8a4424', .7, wood=True), .06)
    text('BÄCKEREI', SM + .3, FY - .16, 3.49, .54, '#ffe3a0', extrude=.03)
    for o in placed(lambda: brezel(2.2, salz=False, m=mat('#ffc65a', .5)), 0, 0, 0):
        o.matrix_world = Matrix.Translation((SM - 1.55, FY - .17, 3.5)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ o.matrix_world
    # Obergeschoss: Fenster mit Laeden (oben angeschnitten)
    for x in (-1.85, .2, 2.25):
        window(x, FY - .02, 4.2, 1.0, 1.4, glass='#8fd0f0')
        for s in (-1, 1):
            box(x + s * .76, FY - .05, 4.15, .38, .06, 1.5, teal, .02)
    # Nachbarhaeuser
    house(-6.3, FY + 2.6, 6.2, 5, 5.6, wall='#a9d8c8', roof='#b8503a', cols=4, shutters='#fff1d6')
    house(6.7, FY + 2.6, 6.2, 5, 5.2, wall='#f7a98c', roof='#7a4a5e', cols=4, shutters='#fff1d6')

    # Aufsteller
    def aufsteller():
        for s in (-1, 1):
            o = box(0, 0, 0, .56, .035, .95, brown, .012); o.location = (0, s * .13, .47); o.rotation_euler = (s * .27, 0, 0)
        o = box(0, 0, 0, .46, .02, .78, mat('#33504a', .95), .005); o.location = (0, -.155, .49); o.rotation_euler = (-.27, 0, 0)
        for t, z, q, c in (('FRISCHE', .73, .11, '#ffe27a'), ('MOHN-', .56, .12, '#fff6e6'), ('BRÖTCHEN', .42, .1, '#fff6e6'), ('0,55', .24, .13, '#ff9fb0')):
            text(t, 0, -.17 + (z - .49) * .277 - .006, z, q, c, rot=(90 - 15.5, 0, 0), extrude=.001)
    placed(aufsteller, 1.45, 1.0, 10, z=.02, s=1.08)
    # Lampe, Buchsbaeumchen neben der Tuer, Fahrrad-Kiste
    def kugelbaum():
        cyl(0, 0, 0, .19, .34, '#e07a3f', r2=.24, bevel=.015); cyl(0, 0, .3, .03, .5, '#7a4f2e'); ball(0, 0, 1.02, .33, mat('#4f9f3c', .9, noise=.35, noise_scale=5, bump=.6), lumpy=.18)
    placed(kugelbaum, 3.28, 1.72, 0, z=.02); placed(kugelbaum, X0 + .3, 1.72, 0, z=.02)
    lamp_post(-3.5, 1.75, 3.3, c='#2f6e68')

    def rad():
        g, dk = mat('#e8504a', .4), mat('#3b3f55', .6)
        for x in (-.5, .5):
            tube([(x + math.cos(a) * .32, 0, .34 + math.sin(a) * .32) for a in [i / 32 * 6.283 for i in range(32)]], .024, dk, True)
            for i in range(6):
                a = i * .5236
                tube([(x - math.cos(a) * .31, 0, .34 - math.sin(a) * .31), (x + math.cos(a) * .31, 0, .34 + math.sin(a) * .31)], .004, '#e8e2d8')
        for p in ([(-.5, 0, .34), (-.05, 0, .34), (.36, 0, .78), (-.18, 0, .74), (-.05, 0, .34)], [(-.5, 0, .34), (-.18, 0, .74), (-.22, 0, .88)], [(.5, 0, .34), (.36, 0, .78), (.33, 0, .95)]):
            tube(p, .022, g)
        tube([(.42, -.24, .97), (.33, 0, .96), (.42, .24, .97)], .016, dk); ball(-.22, 0, .92, .1, '#8a4a2a', scale=(1.3, .7, .45), sub=3)
        placed(lambda: korb(.36, .3, .2), .6, 0, 0, z=.78)
        for i in range(3):
            T = placed(lambda: baguette(.5), 0, 0, 0)
            for o in T:
                o.matrix_world = Matrix.Translation((.56 + i * .05, (i - 1) * .07, 1.12)) @ Matrix.Rotation(math.radians(-72 - i * 6), 4, 'Y') @ o.matrix_world
        tube([(-.05, 0, .34), (-.1, .12, .02)], .01, dk)
    placed(rad, -2.55, 1.25, 6, z=.02, s=1.1)
    for x, y, z, s in ((-9, 26, 13, 1.3), (9, 26, 14, 1.4)):
        cloud(x, y, z, s)
    entflimmern()
    light_day(sun=(48, 0, 28), power=3.3, sky='#5bb8f5', sky2='#c4ecff', ambient=.72)
    camera((.1, -4.6, 1.4), (.1, 1, 1.42), 28)
    render('baeckerei', 'b', {'polizist': (.35, .2, 0), 'links': (-1.35, .25, 0), 'rechts': (2.0, .25, 0), 'mitte': (.1, .2, 0), 'tuer': (DX, 1.3, 0), 'vorne': (0, -1.0, 0)})
