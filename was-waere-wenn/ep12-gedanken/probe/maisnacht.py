"""Probe-Kulisse Folge 12: Maisfeld bei Nacht mit Maehdrescher.
  python3 ep12-gedanken/probe/maisnacht.py [--view a|b] [--final]   -> build/plates/maisnacht_<view>.jpg
a = in der Gasse, der Maehdrescher kommt auf die Kamera zu (Fahrer sitzt als Figur im Anker 'fahrer')
b = Totale ueber das Feld, Ort und Erntefest hinten, Anker 'baer' fuer den Eisbaeren
Masse: Reihenabstand 0,75 m, 8 Reihen = 6 m Schneidwerk, Mais 2,5 m hoch."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'sets'))
from bl import *
import bl


def halm_teile(V, F, I, x, y, h, rnd, blaetter=9, kolben=True):
    def add(vs, fs, m):
        n = len(V); V.extend(vs); F.extend([tuple(n + i for i in f) for f in fs]); I.extend([m] * len(fs))
    lx, ly = rnd.uniform(-.10, .10), rnd.uniform(-.10, .10)
    r = .016
    q = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    add([(x + a * r, y + b * r, 0) for a, b in q] + [(x + lx + a * r * .5, y + ly + b * r * .5, h) for a, b in q], [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], 0)
    a0 = rnd.random() * 6.28
    for k in range(blaetter):
        t = .10 + .80 * k / blaetter
        a = a0 + (k % 2) * math.pi + rnd.uniform(-.5, .5)
        L, bow, w = rnd.uniform(.55, .85) * (1.1 - .4 * t), rnd.uniform(.25, .75), rnd.uniform(.035, .05)
        cx, cy, cz = x + lx * t, y + ly * t, h * t
        vs, fs = [], []
        for s in range(6):
            u = s / 5
            d, z = L * u * (1 - .15 * u), cz + L * (.75 * u - (1.0 + bow) * u * u)
            ww = w * (1 - u ** 2.2) + .003
            px, py = cx + math.cos(a) * d, cy + math.sin(a) * d
            vs += [(px - math.sin(a) * ww, py + math.cos(a) * ww, max(.02, z)), (px + math.sin(a) * ww, py - math.cos(a) * ww, max(.02, z))]
            if s:
                j = 2 * s; fs.append((j - 2, j - 1, j + 1, j))
        add(vs, fs, 1 if rnd.random() < .62 else 2)
    if kolben:
        a, z = rnd.random() * 6.28, h * rnd.uniform(.40, .50)
        cx, cy = x + math.cos(a) * .06, y + math.sin(a) * .06
        ringe, seg = [(0, .02), (.05, .042), (.16, .04), (.24, .012)], 6
        add([(cx + math.cos(i / seg * 6.283) * rr + math.cos(a) * zz * .35, cy + math.sin(i / seg * 6.283) * rr + math.sin(a) * zz * .35, z + zz) for zz, rr in ringe for i in range(seg)],
            [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(3) for i in range(seg)], 3)
    for k in range(4):
        a = k * 1.57 + a0
        add([(x + lx, y + ly, h - .02), (x + lx + math.cos(a) * .012, y + ly + math.sin(a) * .012, h - .02), (x + lx + math.cos(a) * .10, y + ly + math.sin(a) * .10, h + .2)], [(0, 1, 2)], 0)


FARBEN = [('#a98a44', .3), ('#b9a04c', .35), ('#7f8f3c', .35), ('#f0b63a', .15)]


def mais_mesh(name, punkte, seed, blaetter=9, kolben=True):
    rnd = random.Random(seed)
    V, F, I = [], [], []
    for x, y in punkte:
        halm_teile(V, F, I, x, y, rnd.uniform(2.25, 2.65), rnd, blaetter, kolben)
    me = bpy.data.meshes.new(name)
    me.from_pydata(V, [], F)
    for c, n in FARBEN:
        me.materials.append(mat(c, .8, noise=n, noise_scale=1.3))
    for p, i in zip(me.polygons, I):
        p.material_index = i
    return me


def setz(me, x, y, rot=0, s=1.0, z=0):
    o = bpy.data.objects.new('mais', me)
    o.location, o.rotation_euler, o.scale = (x, y, z), (0, 0, math.radians(rot)), (1, 1, s)
    bpy.context.scene.collection.objects.link(o)
    return o


def rad(x, y, r, w, m='#23253a', nabe='#ffcf4a'):
    cyl(x, y, r - w / 2, r, w, mat(m, .9), rot=(0, 90, 0), bevel=.06, seg=48)
    cyl(x, y, r - w / 2 - .02, r * .52, w + .05, mat(nabe, .5), rot=(0, 90, 0), bevel=.03)
    for i in range(18):
        a = i / 18 * 6.283
        o = box(x, y + math.cos(a) * r, 0, w * .96, .16, .07, mat(m, .95), .015)
        o.location = (x, y + math.cos(a) * r, r + math.sin(a) * r)
        o.rotation_euler = (a - math.pi / 2, 0, 0)


def maehdrescher(y0=0):
    """Front bei y0, schaut nach -y. Gibt die Teile zurueck, die VOR dem Fahrer liegen."""
    rot, dunkel, creme = mat('#e8553c', .42, noise=.06), mat('#2b2d48', .6), mat('#fff0cf', .5)
    vorn = []
    # Schneidwerk: 9 Spitzen, Schnecke, Rueckwand
    box(0, y0 + .75, .35, 6.3, .16, .85, rot, .05)
    box(0, y0 + .95, .42, 6.1, .5, .3, dunkel, .05)
    cyl(0, y0 + .45, .30, .24, 6.0, mat('#c9ccdd', .35, .6), rot=(0, 90, 0)).location = (0, y0 + .45, .62)
    for i in range(26):
        o = cyl(0, 0, 0, .33, .035, mat('#d9dcea', .35, .5), seg=24, rot=(0, 90 + 14, 0))
        o.location = (-2.9 + i * .232, y0 + .45, .62)
    for i in range(9):
        x = -3 + i * .75
        o = cyl(x, y0 - .25, .2, .20, 1.5, rot if i % 2 == 0 else mat('#ffcf4a', .45), r2=.03, seg=20)
        o.location, o.rotation_euler, o.scale = (x, y0 - .30, .36), (math.radians(98), 0, 0), (1, .8, 1)
    # Rumpf, Raeder, Korntank
    box(0, y0 + 3.6, 1.05, 3.0, 4.6, 1.75, rot, .16)
    box(0, y0 + 4.2, 2.8, 2.8, 3.2, .75, rot, .14)
    box(0, y0 + 4.2, 3.5, 3.1, 3.4, .12, creme, .04)
    box(0, y0 + 1.75, .7, 1.5, 1.6, .8, dunkel, .08)
    for s in (-1, 1):
        rad(s * 1.75, y0 + 2.35, 1.0, .62)
        rad(s * 1.45, y0 + 5.4, .62, .42)
        box(s * 1.52, y0 + 3.7, 1.55, .04, 3.6, .22, creme, .01)
    # Kabine: Rueckwand warm beleuchtet, Dach, Saeulen vorn
    yk = y0 + 1.25
    box(0, yk + 1.05, 1.95, 1.9, .1, 1.65, mat('#ffcf8a', .8, emit=.55), .02)
    box(0, yk + .15, 1.80, 2.06, 1.9, .18, rot, .05)
    box(0, yk + .1, 3.55, 2.35, 2.2, .2, creme, .08)
    box(0, yk + .75, 1.98, .8, .16, 1.05, mat('#3f7f9a', .8), .07)
    for s in (-1, 1):
        box(s * .98, yk + .1, 1.95, .05, 1.7, 1.6, mat('#ffc477', .8, emit=.2), .01)
        vorn.append(box(s * .97, yk - .78, 1.9, .1, .1, 1.68, dunkel, .02))
    vorn.append(box(0, yk - .80, 1.84, 2.06, .14, .42, rot, .05))
    vorn.append(box(0, yk - .84, 3.42, 2.2, .16, .2, creme, .05))
    vorn.append(tube([(.28 * math.cos(a / 24 * 6.283) + 0, yk - .42 + .05 * math.sin(a / 24 * 6.283), 2.36 + .17 * math.sin(a / 24 * 6.283)) for a in range(24)], .025, dunkel, cyclic=True))
    # Spiegel
    for s in (-1, 1):
        tube([(s * 1.05, yk - .7, 3.3), (s * 1.6, yk - .95, 3.25), (s * 1.6, yk - .95, 3.0)], .025, dunkel)
        box(s * 1.6, yk - .95, 2.45, .28, .07, .6, dunkel, .04)
    # sechs Scheinwerfer
    lampe = mat('#fff6d2', .3, emit=9)
    for x, z, r in ((-.85, 3.86, .13), (-.42, 3.86, .13), (.42, 3.86, .13), (.85, 3.86, .13), (-1.28, 1.95, .16), (1.28, 1.95, .16)):
        y = yk - (.9 if z > 3 else -.02)
        cyl(x, y + .02, z, r * 1.3, .16, dunkel, rot=(90, 0, 0), bevel=.02).location = (x, y + .06, z)
        ball(x, y - .02, z, r, lampe, scale=(1, .45, 1), sub=3)
        l = bpy.data.lights.new('s', 'SPOT'); l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size, l.color = 1500, math.radians(75), .7, .12, rgb('#ffe9b8')[:3]
        o = bpy.data.objects.new('s', l); o.location = (x, y - .2, z); o.rotation_euler = (math.radians(74 if z > 3 else 84), 0, math.radians(180)); o.rotation_euler = Vector((x * .5, -1, -.23 if z > 3 else -.05)).to_track_quat('-Z', 'Y').to_euler()
        bpy.context.scene.collection.objects.link(o)
    ball(0, yk + .1, 3.86, .12, mat('#ff9a2f', .3, emit=5), sub=3)
    return vorn


def acker(w, d, x=0, y=0):
    return terrain(w, d, mat('#6b4a30', .95, noise=.4, noise_scale=1.6, color2='#4a3224', bump=.8), x, y, 0, amp=.06, scale=1.1, res=140)


def nacht(k=.55, mond=.7):
    bl._sun((38, 0, -40), mond, '#9fb4ff', 3)
    bl._world('#0f1644', '#3a4a9a', k)


ansicht = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'ab'

if 'a' in ansicht:
    reset(12)
    acker(60, 70, 0, 12)
    halme = [mais_mesh('h%d' % i, [(0, 0)], 40 + i, 10) for i in range(12)]
    rnd = random.Random(5)
    # stehender Mais: links und rechts der Gasse und hinter der Maschine. Die Gasse vor der Maschine liegt schon frei.
    for j in range(-26, 27):
        x = j * .75 + .375
        for i in range(150):
            y = -6.6 + i * .19 + rnd.uniform(-.03, .03)
            if abs(x) < 3.3 or (y > 16):
                continue
            setz(rnd.choice(halme), x + rnd.uniform(-.04, .04), y, rnd.uniform(0, 360), rnd.uniform(.92, 1.08))
    # Stoppeln in der Gasse und liegende Blaetter
    for j in range(-4, 4):
        for i in range(60):
            y = -7 + i * .19
            if y > -.9: continue
            o = cyl(j * .75 + .375 + rnd.uniform(-.03, .03), y, 0, .018, rnd.uniform(.06, .16), mat('#b59a55', .9), seg=7)
            o.rotation_euler = (rnd.uniform(-.4, .1), rnd.uniform(-.2, .2), 0)
    fall = mais_mesh('liegt', [(0, 0)], 77, 8)
    for i in range(16):
        o = setz(fall, rnd.uniform(-3, 3), rnd.uniform(-5.6, -1.2), 0, 1, .05)
        o.rotation_euler = (math.radians(rnd.uniform(80, 88)), 0, rnd.uniform(0, 6.28)); o.scale = (.9, .9, .8)
    v = maehdrescher(0)
    for i in range(40): ball(-40 + i * 2.1, 38 + rnd.uniform(-2, 2), 1.5, rnd.uniform(1.8, 2.8), '#1f3350', lumpy=.2, sub=3)
    area(-3.5, -7.5, 3.5, 2.5, 260, '#a9c4ff', (55, 0, -25))
    area(2.5, -3.2, 5.2, 3, 300, '#ffe0a8', (25, 0, 0))
    nacht(.9, 1.2)
    camera((.75, -7.4, 1.05), (.1, 0, 1.95), 25)
    render('maisnacht', 'a', {'du': (-1.0, -4.3, 0), 'gasse': (0, -3.6, 0), 'papa': (.95, -4.2, 0), 'fahrer': (0, 1.75, 1.45)}, fg=v, samples=48 if '--final' in sys.argv else 12, exposure=.25)

if 'b' in ansicht:
    reset(13)
    acker(400, 300, 0, 100)
    flick = [mais_mesh('f%d' % q, [(i * .75 + .375 - 3, k * .27 - 3) for i in range(8) for k in range(22)], 90 + q, 6, False) for q in range(5)]
    rnd = random.Random(8)
    # Bahnen von 6 m, die Maschine steht bei x=-24, hinter ihr (+y) ist abgeerntet
    for a in range(-14, 15):
        for b in range(-3, 24):
            x, y = a * 6, -34 + b * 6
            if x == -24 and y > 47: continue
            if x < -26: continue
            setz(rnd.choice(flick), x, y, rnd.choice((0, 180)), rnd.uniform(.95, 1.06))
    v0 = set(bpy.data.objects)
    maehdrescher(0)
    neu = [o for o in bpy.data.objects if o not in v0]
    e = bpy.data.objects.new('dreh', None); bpy.context.scene.collection.objects.link(e)
    for o in neu: o.parent = e
    e.location = (-24, 50, 0)
    # Ort: Haeuser, Kirche, Buehne, Lichterketten
    for i in range(17):
        x = -78 + i * 10.5 + rnd.uniform(-2, 2)
        if abs(x - 46) < 9: continue
        house(x, 128 + rnd.uniform(-4, 9), rnd.uniform(6, 8), 6, rnd.uniform(4.5, 6), rnd.choice(('#e8c890', '#d9a98a', '#cbb6d9', '#e6d3a8')), rnd.choice(('#8a3f3a', '#6b3a4a', '#a04a3a')), lit=.75, door=False)
    box(46, 134, 0, 7, 9, 9, mat('#d9cfb8', noise=.1), .05)
    box(46, 128, 0, 5, 5, 18, mat('#d9cfb8', noise=.1), .05)
    cyl(46, 128, 18, 3.9, 11, '#4a3a5a', r2=.05, seg=4, rot=(0, 0, 45), smooth=False)
    cyl(46, 125.4, 14.2, 1.2, .2, mat('#fff3c0', emit=1.5), rot=(90, 0, 0))
    box(12, 116, 0, 16, 6, 1.2, '#7a4a2e', .05)
    box(12, 119.4, 1, 16, .4, 6.5, mat('#e2557a', emit=.25), .05)
    for s in (-8, 8): cyl(12 + s, 115, 0, .2, 8, '#2b2d48')
    lm = [mat(c, emit=5) for c in ('#ffd23e', '#ff8a5a', '#8fe0ff', '#ff9ec2')]
    for r, (y, x0, x1) in enumerate(((112, -16, 40), (109, -20, 44), (114, -10, 34))):
        for i in range(46):
            u = i / 45
            ball(x0 + (x1 - x0) * u, y, 7.4 - 1.5 * abs(math.sin(u * math.pi * 4)), .2, lm[i % 4], sub=2)
    for i in range(7): box(-18 + i * 4.2 + (30 if i > 3 else 0), 113, 0, 3, 2.6, 2.6, mat(rnd.choice(('#ffb85a', '#e8553c', '#4db4a5')), emit=.5), .05)
    for x in (-14, 0, 14, 28, 40): point(x, 108, 6, 2600, '#ffc070', 1)
    for i in range(80): ball(-150 + i * 3.8, 160 + rnd.uniform(-5, 5), 2, rnd.uniform(4, 7), '#16264a', lumpy=.2, sub=3)
    # Licht des Baeren faellt auf das Feld
    area(-24, 10, 34, 16, 46000, '#cfe6ff', (0, 0, 0))
    area(-24, -12, 18, 14, 9000, '#cfe6ff', (60, 0, 0))
    nacht(.75, .8)
    camera((20, -52, 10.5), (-12.5, 30, 14.5), 24)
    render('maisnacht', 'b', {'baer': (-24, 10, 2.3), 'masch': (-24, 50, 0), 'fest': (12, 110, 0)}, samples=40 if '--final' in sys.argv else 10, exposure=.2)
