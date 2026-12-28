"""Festplatz am Ortsrand mit Buehne, Erntefest bei Nacht (Folge 12). Bausteine: sets/mais.py
  python3 sets/festplatz.py [--view a|b|c] [--final]   -> build/plates/festplatz_<view>.jpg
a = aus den Reihen auf die Buehne, dahinter faengt der Mais an. Anker 'hocker' und 'mikro' auf der Buehne, 'reihe1' bis 'reihe5' = Sitzplaetze, 'gang'; Vordergrund = letzte Bank
b = von der Buehne in die Reihen: 30 Baenke zu 10 = 300 Plaetze, Buden, Kirche, Haeuser. Vordergrund = Hocker und Mikrofon. Anker 'hocker', 'reihe1' ... 'reihe15', 'gang'
c = zur Seite nach -x auf die Wurstbude (nur fuer Fahrten, kein Standbild noetig): hinten Wiese, Hecke, Haeuser, der Maehdrescher parkt am Feldrand. Anker 'wurst' (davor steht Papa), 'kuchen', 'masch'
Kamerafahrten: sets/fahrten/festplatz.py
Buehne: x -5 bis 5, y 0 bis 6, 1,0 m hoch. Publikum sitzt bei y < -3 und schaut nach +y."""
from mais import *
import mais

FIN = '--final' in sys.argv
ansicht = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'abc'
BH = 1.0
HELL = .18 if '--fahrt' in sys.argv else 1   # in Fahrten Lampen nur knapp ueber Weiss: sonst strahlt der Rand in den Himmel und bleibt als Geisterbirne stehen
REIHE = [-3.6 - i * 1.15 for i in range(15)]


def holz(c, c2=None): return mat(c, .78, noise=.22, noise_scale=4, wood=True, bump=.25, color2=c2)


def wiese(x0, y0, x1, y1, rnd, n):
    """Festwiese: kurz, platt getreten, in den Gaengen erdig, mit Halmen."""
    m = mat('#4d5a2c', .95, noise=.5, noise_scale=1.4, color2='#5e4a2e', bump=.6)
    nx, ny = int((x1 - x0) / .1), int((y1 - y0) / .1)
    o = acker(x0, y0, x1, y1, .10, m); o.scale = (1, 1, .45); o.location.z = -.02
    ms = []
    for k in range(7):
        r2 = random.Random(k); V, F = [], []
        for _ in range(26):
            a, x, y, h, w = r2.uniform(0, 6.28), r2.gauss(0, .09), r2.gauss(0, .09), r2.uniform(.02, .075), .0035; b = r2.uniform(.2, 1.1) * h; i = len(V)
            V += [(x - math.sin(a) * w, y + math.cos(a) * w, 0), (x + math.sin(a) * w, y - math.cos(a) * w, 0), (x + math.cos(a) * b * .4, y + math.sin(a) * b * .4, h * .7), (x + math.cos(a) * b, y + math.sin(a) * b, h)]; F += [(i, i + 1, i + 2), (i + 2, i + 3, i)]
        me = bpy.data.meshes.new('gras%d' % k); me.from_pydata(V, [], F); me.materials.append(mat(('#6d7a34', '#7f8a3e', '#5a6a2c', '#8f8a4a')[k % 4], .8)); ms.append(me)
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if abs(x) < .8 and rnd.random() < .7: continue
        setz(rnd.choice(ms), x, y, bz(x, y) * .45 - .02, (0, 0, rnd.uniform(0, 6.28)), rnd.uniform(.7, 1.4))


def bank(x, y, l=4.6):
    """Bierbank mit Klappgestell."""
    t = []
    t.append(box(x, y, .43, l, .25, .035, holz('#c98f4c', '#a8743a'), .008))
    for q in (-1, 1):
        xx = x + q * (l / 2 - .45); e = mat('#39414f', .5, .5)
        t += [tube([(xx, y - .11, .43), (xx, y - .15, .02), (xx, y + .15, .02), (xx, y + .11, .43)], .013, e), tube([(xx, y, .30), (xx - q * .35, y, .42)], .008, e)]
    return t


def kette(p, q, n, durch, birnen, kabel):
    P = []
    for i in range(41):
        u = i / 40; P.append((p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u - durch * 4 * u * (1 - u)))
    tube(P, .008, kabel)
    for i in range(n):
        u = (i + .5) / n; x, y, z = p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u - durch * 4 * u * (1 - u)
        cyl(x, y, z - .05, .014, .045, kabel, seg=8); ball(x, y, z - .085, .036, birnen[i % len(birnen)], scale=(1, 1, 1.25), sub=2)


def wimpel(p, q, n, durch):
    c = [mat(k, .8) for k in ('#c8392a', '#e2ae2c', '#f2e6c8', '#3f8a4e')]; V = []
    for i in range(n):
        u = (i + .5) / n; x, y, z = p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u - durch * 4 * u * (1 - u)
        me = bpy.data.meshes.new('w'); d = .02 * math.sin(i * 2.1); L_ = (q[0] - p[0], q[1] - p[1]); s = math.hypot(*L_); a, b = L_[0] / s * .11, L_[1] / s * .11
        me.from_pydata([(x - a, y - b, z), (x + a, y + b, z), (x + d, y + d * 2, z - .27)], [], [(0, 1, 2)]); me.materials.append(c[i % 4]); bpy.context.scene.collection.objects.link(bpy.data.objects.new('w', me))
    tube([(p[0] + (q[0] - p[0]) * i / 30, p[1] + (q[1] - p[1]) * i / 30, p[2] + (q[2] - p[2]) * i / 30 - durch * 4 * i / 30 * (1 - i / 30)) for i in range(31)], .006, mat('#3a3428', .9))


def strohballen(x, y, z, rot, rnd):
    m = mat('#d2a94e', .95, noise=.5, noise_scale=28, color2='#a67f34', bump=1.0)
    o = box(0, 0, 0, .95, .46, .42, m, .035); o.location = (x, y, z + .21); o.rotation_euler = (0, 0, math.radians(rot))
    for q in (-.25, .25):
        c = math.cos(math.radians(rot)); s = math.sin(math.radians(rot)); r = tube([(x + c * q - s * a * .235, y + s * q + c * a * .235, z + b) for a, b in ((-1, 0), (-1, .425), (1, .425), (1, 0))], .005, mat('#a8432f', .8))
    for _ in range(26):
        a = rnd.uniform(0, 6.28); d = rnd.uniform(.3, .7); h = cyl(0, 0, 0, .0022, rnd.uniform(.08, .2), m, seg=5); h.location = (x + math.cos(a) * d, y + math.sin(a) * d * .7, z + .008); h.rotation_euler = (math.pi / 2, 0, rnd.uniform(0, 6.28))


def kuerbis(x, y, z, r, rnd):
    c = rnd.choice(('#d9711f', '#e08a2a', '#c65f1c'))
    for i in range(9):
        a = i / 9 * 6.283; ball(x + math.cos(a) * r * .42, y + math.sin(a) * r * .42, z + r * .72, r * .62, mat(c, .5, noise=.15), scale=(1, 1, 1.15), sub=3)
    tube([(x, y, z + r * 1.3), (x + r * .05, y, z + r * 1.6), (x + r * .25, y, z + r * 1.75)], r * .09, mat('#6b7a3a', .9))


def buehne(rnd):
    brett = [holz('#8a5a34', '#6b4326'), holz('#94633a', '#74492a'), holz('#80522e', '#603c22')]
    for i in range(30): box(-4.83 + i * .333, 3, BH - .05, .325, 6.0, .05, brett[i % 3], .006)
    for i in range(34): box(-4.86 + i * .2945, -.02, .02, .285, .03, BH - .08, holz(rnd.choice(('#6b4326', '#74492a', '#5e3b22'))), .006)      # Blende vorn
    box(0, -.04, BH - .09, 10.1, .06, .10, holz('#a8743a'), .01)
    for i in range(4): box(-3.2, -.24 - i * .27, 0, 1.3, .28, BH - .06 - (i + 1) * .19 + .0, brett[i % 3], .01)                               # Treppe
    alu = mat('#aeb3bd', .35, .85)
    def traverse(p, q):
        p, q = Vector(p), Vector(q); d = (q - p); n = int(d.length / .4); u = d.normalized(); s = u.cross(Vector((0, 1, 0))).normalized() * .13; w = Vector((0, .13, 0))
        for a in (s + w, s - w, -s + w, -s - w): tube([p + a, q + a], .02, alu)
        for i in range(n):
            a, b = p + d * i / n, p + d * (i + 1) / n; tube([a + s + w, b - s + w], .008, alu); tube([a + s - w, b - s - w], .008, alu)
    for y in (.2, 5.7):
        for q in (-1, 1): traverse((q * 5.1, y, 0), (q * 5.1, y, 5.0)); box(q * 5.1, y, 0, .6, .6, .05, alu, .01)
        traverse((-5.1, y, 4.9), (5.1, y, 4.9))
    o = box(0, 0, 0, 10.9, 6.6, .06, mat('#cfc6b0', .9, noise=.1), .02); o.location = (0, 3, 5.25); o.rotation_euler = (math.radians(4), 0, 0)
    # Vorhang mit echten Falten
    n = 260; V, F = [], []
    for i in range(n + 1):
        x = -4.85 + 9.7 * i / n; f = .10 * math.sin(i * .62) + .035 * math.sin(i * 1.43 + 1)
        for z, k in ((BH + .02, 1.25), (BH + 1.3, 1.0), (4.75, .55)): V.append((x + .03 * math.sin(i * .62 + 1.5) * k, 5.35 + f * k, z))
        if i: j = 3 * i; F += [(j - 3, j - 2, j + 1, j), (j - 2, j - 1, j + 2, j + 1)]
    me = bpy.data.meshes.new('vorhang'); me.from_pydata(V, [], F); me.materials.append(mat('#7d1f26', .85, noise=.12, noise_scale=30)); me.polygons.foreach_set('use_smooth', [True] * len(F)); bl._link(bpy.data.objects.new('vorhang', me))
    # Schild
    box(0, .02, 4.15, 6.4, .06, .95, holz('#e6cf9c', '#d2b678'), .02); text('ERNTEFEST', 0, -.02, 4.38, .62, mat('#8a2f22', .7), extrude=.02)
    for q in (-2.6, 2.6): tube([(q, .02, 5.1), (q, .02, 4.8)], .012, alu)
    # Scheinwerfer an der Traverse, Boxen, Kabel
    for i, x in enumerate((-4.1, -3.55, 3.55, 4.1)):
        o = cyl(0, 0, 0, .11, .24, '#1c1e24', bevel=.01); o.location = (x, .15, 4.62); o.rotation_euler = (math.radians(-40), 0, 0); ball(x, .24, 4.53, .08, mat('#ffe6b0', emit=7 * HELL), sub=2)
        l = bpy.data.lights.new('b', 'SPOT'); l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size, l.color = 1150, math.radians(58), .6, .1, rgb('#ffdca4')[:3]; o = bpy.data.objects.new('b', l); o.location = (x, .3, 4.5); o.rotation_euler = Vector((-x * .75, 2.6, -3.4)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
    for q in (-1, 1):
        for k in range(2):
            box(q * 4.3, .75, BH + k * .78, .62, .55, .76, mat('#1b1d23', .8, noise=.15, noise_scale=40), .02); cyl(q * 4.3, .47, BH + .30 + k * .78, .22, .02, mat('#33363f', .6), rot=(90, 0, 0), bevel=.01); cyl(q * 4.3, .465, BH + .63 + k * .78, .07, .02, mat('#33363f', .6), rot=(90, 0, 0), bevel=.01)
    tube([(-4.0, .6, BH + .01), (-2.4, .9, BH + .01), (-1.2, .7, BH + .01), (.72, 1.0, BH + .01)], .009, mat('#17181d', .8))
    # Hocker und Mikrofon (in Ansicht b liegen sie vor dem Publikum)
    alt = set(bpy.data.objects)
    cyl(0, 1.7, BH + .42, .19, .045, holz('#c98f4c'), bevel=.012)
    for a in (45, 135, 225, 315):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); tube([(c * .13, 1.7 + s * .13, BH + .42), (c * .2, 1.7 + s * .2, BH)], .016, holz('#a8743a'))
    tube([(.17 * math.cos(i / 24 * 6.283), 1.7 + .17 * math.sin(i / 24 * 6.283), BH + .16) for i in range(24)], .009, alu, cyclic=True)
    cyl(.72, 1.05, BH, .16, .025, '#1c1e24', bevel=.008); tube([(.72, 1.05, BH), (.72, 1.05, BH + 1.25)], .011, alu); tube([(.72, 1.05, BH + 1.25), (.5, .95, BH + 1.33)], .009, alu)
    o = cyl(0, 0, 0, .02, .13, '#22242b', seg=16); o.location = (.44, .93, BH + 1.35); o.rotation_euler = (math.radians(20), math.radians(-72), 0); ball(.37, .91, BH + 1.37, .034, mat('#8a8f9a', .5, .6), sub=3)
    vorn = list(set(bpy.data.objects) - alt)
    # Erntedeko
    for x, y, r in ((-3.9, 1.7, 14), (-3.4, 2.3, -8), (3.5, 1.9, 5), (4.0, 2.5, 80), (-3.75, 1.95, 30)): strohballen(x, y, BH + (.42 if x == -3.75 else 0), r, rnd)
    for x, y, r in ((-2.9, 1.2, .2), (-2.45, 1.45, .14), (3.0, 1.2, .23), (2.55, 1.35, .15), (3.45, 1.15, .12), (-4.1, 1.25, .16)): kuerbis(x, y, BH, r, rnd)
    K = [mais_mesh('garbe%d' % i, [(0, 0)], 500 + i, 9, True, 7, (1.9, 2.2)) for i in range(4)]
    for q in (-1, 1):
        for i in range(7): setz(K[i % 4], q * 4.75 + rnd.uniform(-.15, .15), 2.9 + rnd.uniform(-.2, .2), BH, (rnd.uniform(-.1, .1), rnd.uniform(-.1, .1), rnd.uniform(0, 6)), .95)
    return vorn


def bude(x, y, rot, dach, schrift, rnd):
    alt = set(bpy.data.objects)
    h = holz('#a8743a', '#8a5a34')
    box(0, .9, 0, 3.0, .06, 2.3, h, .01); box(-1.5, 0, 0, .06, 1.8, 2.3, h, .01); box(1.5, 0, 0, .06, 1.8, 2.3, h, .01); box(0, -.85, 0, 3.0, .08, 1.0, h, .01); box(0, -.98, 1.0, 3.2, .42, .05, holz('#c98f4c'), .012)
    st = [mat(dach, .85), mat('#f2e6c8', .85)]
    for i in range(12):
        o = box(0, 0, 0, .28, 2.5, .03, st[i % 2], .004); o.location = (-1.54 + i * .28, -.15, 2.55); o.rotation_euler = (math.radians(12), 0, 0); o = box(0, 0, 0, .28, .02, .2, st[i % 2], .004); o.location = (-1.54 + i * .28, -1.37, 2.19)
    box(0, -1.2, 2.62, 2.2, .05, .42, holz('#e6cf9c'), .015); text(schrift, 0, -1.235, 2.70, .27, mat('#5a2a1c', .8), extrude=.008)
    for i in range(6): cyl(-1.2 + i * .13, -.98, 1.05, .038, .12, mat(('#c8392a', '#e2ae2c')[i % 2], .4), r2=.03, bevel=.008)
    box(.6, -.95, 1.05, .8, .3, .06, mat('#b9bcc4', .35, .8), .01)
    for i in range(6): o = cyl(0, 0, 0, .018, .2, mat('#8a4320', .5), bevel=.008); o.location = (.32 + i * .11, -.95, 1.13); o.rotation_euler = (math.radians(90), 0, 0)
    ball(0, 0, 2.15, .06, mat('#ffe2a8', emit=9 * HELL), sub=2)
    l = bpy.data.lights.new('p', 'POINT'); l.energy, l.shadow_soft_size, l.color = 70, .1, rgb('#ffcf8a')[:3]; o = bpy.data.objects.new('p', l); o.location = (0, -.2, 2.0); bpy.context.scene.collection.objects.link(o)
    e = leer('bude'); mais._an(e, alt | {e}); e.location = (x, y, 0); e.rotation_euler = (0, 0, math.radians(rot))


def platz(rnd, vorne_y=-24):
    kabel = mat('#22201c', .8); birnen = [mat(c, emit=6 * HELL) for c in ('#ffd98a', '#ffcf70', '#ffe6b4')]
    mast = holz('#6b4a30')
    ys = [-1.6, -8.4, -15.2, -22]
    for y in ys:
        for q in (-1, 1): cyl(q * 7.0, y, 0, .055, 4.7, mast, bevel=.01)
    for i, y in enumerate(ys):
        if i: kette((-7, y, 4.6), (7, y, 4.6), 22, .55, birnen, kabel)
        if i: 
            for q in (-1, 1): kette((q * 7, ys[i - 1], 4.6), (q * 7, y, 4.6), 11, .4, birnen, kabel)
            if i > 1: wimpel((-7, ys[i - 1], 4.5), (7, y, 4.5), 34, .6)
        point(-3.4, y, 3.6, 120, '#ffcf88', .25); point(3.4, y, 3.6, 120, '#ffcf88', .25)
    B = []
    for y in REIHE:
        for q in (-1, 1): B.append(bank(q * 3.3, y))
    bude(-9.6, -7.5, 90, '#c8392a', 'WURST', rnd); bude(-9.6, -13, 90, '#3f8a4e', 'KUCHEN', rnd); bude(9.6, -9.5, -90, '#e2ae2c', 'LIMO', rnd)
    for x, y in ((8.6, -4.6), (9.2, -4.2), (8.9, -5.3), (-8.9, -3.9), (-9.4, -4.4)): strohballen(x, y, 0, rnd.uniform(-60, 60), rnd)
    for x, y, r in ((8.1, -4.9, .2), (-8.4, -4.5, .22), (-8.1, -4.1, .13)): kuerbis(x, y, 0, r, rnd)
    # Kleinkram: Becher, Servietten, Zettel im Gras
    for _ in range(26):
        x, y = rnd.uniform(-6.4, 6.4), rnd.uniform(-22, -2.6)
        if rnd.random() < .5: o = cyl(0, 0, 0, .035, .1, mat('#f2e6c8', .6), r2=.042, seg=16); o.location = (x, y, .05); o.rotation_euler = (math.pi / 2, 0, rnd.uniform(0, 6)) if rnd.random() < .6 else (0, 0, 0)
        else: o = box(0, 0, 0, .15, .21, .003, mat('#efe6d0', .9), 0); o.location = (x, y, .035); o.rotation_euler = (.05, .08, rnd.uniform(0, 6))
    return B


def maiswand(rnd, y0, y1, x1=26, ab=None):   # ab: linker Rand (sonst -x1), fuer Stuecke neben der Hauptwand
    H = [mais_mesh('m%d' % i, [(0, 0)], 300 + i, 10, True, 6) for i in range(12)]
    erde = mais._erde(); xl = -x1 if ab is None else ab; acker(xl - (4 if ab is None else -4 if ab > 0 else 0), y0 - .4, x1 + (4 if ab is None else 0 if ab > 0 else -4), y1 + 6, .12 if ab is None else .4, erde)
    for j in range(int(xl / .75), int(x1 / .75)):
        x0 = j * .75 + .375; y = y0
        while y < y1:
            y += .17 * rnd.uniform(.8, 1.25); x = x0 + rnd.uniform(-.04, .04)
            setz(rnd.choice(H), x, y, bz(x, y) - .02, (rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(0, 6.28)), rnd.uniform(.9, 1.08))


def ort(rnd, y):
    for i in range(9):
        x = -44 + i * 10.5 + rnd.uniform(-1.5, 1.5)
        if abs(x - 13) < 8: continue
        house(x, y + rnd.uniform(-3, 4), rnd.uniform(6.5, 8.5), 6, rnd.uniform(4.6, 6), rnd.choice(('#d9c08c', '#c99a7c', '#cdb99a', '#d8c7a0')), rnd.choice(('#7a3a34', '#5e3440', '#8a4334')), lit=.6)
    st = mat('#b9ae98', .9, noise=.3, noise_scale=3, bump=.4)
    box(14, y + 4, 0, 7, 12, 8, st, .05); box(14, y - 4, 0, 5, 5, 16, st, .05); cyl(14, y - 4, 16, 3.8, 10, mat('#3a3340', .8, noise=.2), r2=.05, seg=4, rot=(0, 0, 45), smooth=False)
    prism([(-3.8, 0), (3.8, 0), (0, 4)], 12, mat('#5e3440', .85, noise=.2), (14, y + 4, 8), (0, 0, 0), .02)


for v in ansicht:
    reset(40 + ord(v)); mais.neu(); rnd = random.Random(17)
    if v == 'a':
        wiese(-16, -17, 16, 7.4, rnd, 7000); [wiese(q, -17, q + 10, 7.4, random.Random(int(31 + q)), 1500) for q in (15.5, -25.5)]
        maiswand(rnd, 7.4, 17)
        r2 = random.Random(23); maiswand(r2, 7.4, 13, 54, 26); maiswand(r2, 7.4, 13, -26, -54)   # sonst endet der Mais in a_feld und a_julefeld im Nichts
        gr = mat('#3c4a2a', .95, noise=.4, noise_scale=.6, color2='#4a4430'); acker(-80, 22.6, 80, 70, .9, gr)
        for q in ((23, 70), (-70, -23)): o = acker(q[0], -40, q[1], 8, .5, gr); o.scale = (1, 1, .45); o.location.z = -.09
        buehne(rnd); B = platz(rnd)
        baeume(-60, 60, 48, 40, rnd); sterne(zmin=.1)
        area(0, -1.5, 6.2, 5, 330, '#ffd9a0', (-30, 0, 0)); [point(q * 9, 5.6, 4.4, 260, '#ffd08a', .3) for q in (-1, 1)]; nacht(.42, .4)
        camera((1.0, -13.6, 2.25), (0, 2.2, 2.35), 27)
        A = {'hocker': (0, 1.7, BH), 'mikro': (.55, .95, BH), 'buehne': (-1.6, 1.4, BH), 'treppe': (-3.2, -1.4, 0), 'gang': (0, -8, 0), **{'reihe%d' % (i + 1): (3.3, REIHE[i], 0) for i in range(7)}, **{'links%d' % (i + 1): (-3.3, REIHE[i], 0) for i in range(7)}}
        fg = [o for t in B[10:16] for o in t]
        render('festplatz', 'a', A, fg=fg, samples=56 if FIN else 10, exposure=.6)
    if v == 'b':
        wiese(-16, -26, 16, 0, rnd, 9000)
        gr = mat('#3c4a2a', .95, noise=.4, noise_scale=.6, color2='#4a4430'); acker(-60, -90, 60, -26, .8, gr); acker(-60, -26, -16, 4, .5, gr); acker(16, -26, 60, 4, .5, gr)
        vorn = buehne(rnd); platz(rnd)
        alt = set(bpy.data.objects); ort(rnd, 0); e = leer('ort'); mais._an(e, alt | {e}); e.rotation_euler = (0, 0, math.pi); e.location = (0, -44, 0)
        baeume(-70, 70, -74, 50, rnd)
        for x in (-34, -22, -10, 2, 24, 36): lamp_post(x, -37, 4.2, on=True); point(x, -37.2, 4.4, 620, '#ffca80', .3)
        for q in (-1, 1): area(-14 + q * 5, -33, 1, 2, 420, '#ffcf90', (-60, 0, 180))
        cyl(-14, -37.4, 12.2, 1.15, .12, mat('#fff0c0', emit=1.6), rot=(90, 0, 0)); [box(-14 + q[0], -37.28, 12.1 + q[1], q[2], .03, q[3], mat('#2a2622'), 0) for q in ((0, .1, .09, .8), (.22, .08, .5, .09))]
        s_ = sterne(zmin=.1); s_.rotation_euler = (0, 0, math.pi)
        area(0, 2.5, 5.0, 4, 90, '#ffd9a0', (10, 0, 0)); nacht(.42, .4)
        camera((-1.15, 5.0, BH + 1.72), (.35, -9, 1.35), 24)
        A = {'hocker': (0, 1.7, BH), 'mikro': (.55, .95, BH), 'gang': (0, -4, 0), **{'reihe%d' % (i + 1): (3.3, REIHE[i], 0) for i in range(15)}, **{'links%d' % (i + 1): (-3.3, REIHE[i], 0) for i in range(15)}}
        render('festplatz', 'b', A, fg=vorn, samples=56 if FIN else 10, exposure=.6)
    if v == 'c':
        wiese(-24, -26, 8, 7.4, rnd, 9000)
        acker(-90, -90, 60, -26, .8, mat('#3c4a2a', .95, noise=.4, noise_scale=.6, color2='#4a4430')); acker(-90, -26, -24, 7, .8, mat('#3c4a2a', .95, noise=.4, noise_scale=.6, color2='#4a4430'))
        maiswand(rnd, 7.4, 15)
        buehne(rnd); platz(rnd)
        alt = set(bpy.data.objects); ort(rnd, 0); e = leer('ort'); mais._an(e, alt | {e}); e.rotation_euler = (0, 0, math.pi); e.location = (0, -44, 0)
        for i in range(5): house(-46 + rnd.uniform(-2, 3), -23 + i * 10.5, rnd.uniform(6.5, 8.5), 6, rnd.uniform(4.6, 6), rnd.choice(('#d9c08c', '#c99a7c', '#cdb99a')), rnd.choice(('#7a3a34', '#5e3440', '#8a4334')), rot=90, lit=.6)
        baeume(-70, 70, -74, 50, rnd); baeume(-90, 60, 48, 40, rnd)
        for i in range(34): y = -26 + i * 1.02; ball(-27 + rnd.uniform(-.5, .5), y, .75, rnd.uniform(.75, 1.05), mat(rnd.choice(('#2f4326', '#38502b', '#2a3d24')), .95, noise=.5, noise_scale=6, bump=1), scale=(1, .8, 1.05), lumpy=.5, sub=3)   # Hecke
        for y in (-20, -9, 2): lamp_post(-23.5, y, 4.2, on=True); point(-23.2, y, 4.4, 420, '#ffca80', .3)
        for x, y, r in ((-11.2, -3.2, 20), (-12.1, -3.5, -12), (-11.6, -3.3, 8)): strohballen(x, y, .42 if r == 8 else 0, r, rnd)
        M_ = Maschine(); M_.stell(-15.5, 2.0, 0); M_.wurzel.rotation_euler = (0, 0, math.radians(180)) if hasattr(M_, 'wurzel') else (0, 0, 0)
        point(-12.8, -1.5, 3.2, 240, '#ffd9a0', .4); point(-6.4, -5.6, 3.4, 90, '#ffcf88', .3)
        s_ = sterne(zmin=.1); s_.rotation_euler = (0, 0, math.pi / 2)
        nacht(.42, .4); camera((-4.6, -6.2, 1.75), (-7.8, -7.3, 1.3), 28)
        A = {'wurst': (-7.7, -7.4, 0), 'kuchen': (-7.7, -13, 0), 'masch': (-15.5, 2.0, 0), 'hocker': (0, 1.7, BH), 'gang': (0, -8, 0), **{'reihe%d' % (i + 1): (3.3, REIHE[i], 0) for i in range(15)}, **{'links%d' % (i + 1): (-3.3, REIHE[i], 0) for i in range(15)}}
        render('festplatz', 'c', A, samples=56 if FIN else 10, exposure=.6)
