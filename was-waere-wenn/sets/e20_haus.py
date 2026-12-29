"""Folge 20: euer Haus haengt in der Luft (Umbau von e14_haus, ohne Haltestelle). Zustaende (--view): l Luft, Samstag 16:12, Sonne, Zettel als Knaeuel | z genauso, nach dem Ruck: Zettel aufgezogen, Schrift zu lesen (ep20-geschenke/zettel.png).
Unten bleibt die Bodenplatte (x -4.4..4.8, y 9.5..17, Oberkante z .04), darauf der ZETTEL (ZX, ZY). Das SEIL (drei Straenge) geht von dort zum Loch im Flur.
Das Haus selbst ist um das Loch gedreht: Hausort (x, y, z) wie in sets/E14.md -> Weltort mit OBEN(x, y, z). Anker: zettel, loch, fenster (DU steht im Zwerchhaus), tuer."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e14_haus.py')).read()
_s = _s[_s.index('import e8_g2hilfe'):_s.index('EX = 0\nif VIEW in')]
_h0, _h1, _n = _s.index('# ---------- Haus ----------'), _s.index('# ---------- Haltestelle ----------'), _s.index('# ---------- Nachbarn ----------')
_s = _s[:_h0] + "\n_VOR = set(o.name for o in bpy.data.objects)\n" + _s[_h0:_h1] + "\n_HAUS = [o for o in bpy.data.objects if o.name not in _VOR]\n" + _s[_n:]
for a, b in (("VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 's'", "VIEW = 's'"),
             ("text('BUS', -2.05, 3.83, .005, .78, GELB_, rot=(0, 0, 0), extrude=.001)", ""),
             ("for zz in Z_:", "for zz in ():"), ("text('7', .88, WY - .06, 1.84, .19, '#ffffff')", "text('22', .88, WY - .06, 1.84, .17, '#ffffff')"), ("latten(-4.95, -.8, 5.0); latten(.8, 5.3, 5.0)", "latten(-4.95, -2.9, 5.0); latten(2.7, 5.3, 5.0)"),
             ("for s in (-1, 1):                                # Torpfosten; Torfluegel steht nach innen offen", "for s in ():"), ("latten(5.12, 6.1, -.66, True, '#6fb0a6')", ""), ("(-5.5, 13.5, 6.4, 1.3), (6.0, 14, 6.6, 1.3), ", "")):
    assert a in _s, a
    _s = _s.replace(a, b)
exec(compile(_s, 'e14_haus.py', 'exec'), globals())
R2 = random.Random(20)
OFFEN = '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] == 'z'
ZX, ZY = .35, 11.2                               # hier liegt der Zettel, darueber war das Loch im Flur
LOCH = Vector((ZX, ZY, -.12))

# ---------- Unterseite des Hauses (noch am Boden gebaut) ----------
_v = set(o.name for o in bpy.data.objects)
bal, erde, roh = mat('#8a5f3c', .9, wood=True, noise=.25), mat('#6d4c34', .97, noise=.4, noise_scale=6, bump=.8), mat('#c9a071', .8, wood=True, noise=.2)
box(.2, 13.25, -.12, 9.0, 7.3, .13, mat('#7b5a40', .95, noise=.35, noise_scale=3, bump=.5), .02)
for i in range(13):                              # Balken quer
    box(-4.0 + i * .7, 13.25, -.32, .16, 7.1, .2, bal, .015)
for y in (10.0, 13.2, 16.4):
    box(.2, y, -.42, 9.0, .2, .14, bal, .02)
for i in range(150):                             # Erdklumpen und Wurzeln haengen noch dran
    x, y = (R2.uniform(-4.4, 4.8), R2.choice((9.6, 16.9)) + R2.uniform(-.15, .15)) if R2.random() < .6 else (R2.choice((-4.3, 4.7)) + R2.uniform(-.12, .12), R2.uniform(9.6, 16.9))
    ball(x, y, -.12 - R2.uniform(0, .18), R2.uniform(.07, .2), erde, lumpy=.5, sub=2)
for x, y, l in ((-2.6, 12.1, .9), (3.6, 10.9, .7), (2.2, 15.2, 1.1)):   # abgerissene Rohre
    tube([(x, y, 0), (x, y, -l * .7), (x + .12, y + .05, -l)], .055, mat('#b9c2cc', .35, .7)); cyl(x + .12, y + .05, -l - .04, .075, .08, mat('#8f98a6', .4, .7))
tube([(-1.2, 11.9, -.1), (-1.25, 11.8, -.7), (-1.0, 11.75, -1.1), (-.75, 11.7, -.85)], .02, '#2f3550')
prism([(math.cos(i / 14 * 6.283) * R2.uniform(.4, .62), math.sin(i / 14 * 6.283) * R2.uniform(.4, .62)) for i in range(14)], .02, mat('#ffcf8a', .8, emit=.55), (ZX, ZY, -.335), (90, 0, 0))   # Loch: drinnen brennt Licht
for i in range(16):                              # Splitter rundum
    a = i / 16 * 6.283 + R2.uniform(-.15, .15); q = R2.uniform(.5, .62)
    o = box(0, 0, 0, .1, .34 * R2.uniform(.7, 1.3), .035, roh, .004); o.location = (ZX + math.cos(a) * q, ZY + math.sin(a) * q, -.42); o.rotation_euler = (R2.uniform(.5, 1.0), 0, a + math.pi / 2 + math.pi)
# Haustuer zu, Geschenke druecken von innen ans Wohnzimmerfenster
rot = mat('#c93a34', .45, noise=.06)
box(0, WY + .08, .15, .98, .07, 2.05, rot, .012)
for z, h in ((.3, .7), (1.15, .85)):
    for s in (-1, 1):
        box(s * .23, WY + .035, z, .34, .03, h, mat('#b02f2c', .5), .015)
ball(.38, WY - .01, 1.12, .035, mat('#e2ab3c', .3, .7))
GF = (('#e2453a', '#ffe28a'), ('#2f8fdc', '#ffffff'), ('#f2b632', '#d63c30'), ('#37a86b', '#ffffff'), ('#a05fc8', '#ffd23e'), ('#ff8ab0', '#ffffff'), ('#40b7b5', '#e2453a'))
for i in range(5):
    for j in range(4):
        w, h = R2.uniform(.24, .3), R2.uniform(.26, .32); x, z = 2.7 - .6 + i * .3, 1.02 + j * .3; a, b = R2.choice(GF)
        box(x, WY - .05, z, w, .02, h, mat(a, .5), .01, 0); box(x, WY - .064, z, .035, .006, h, mat(b, .4), 0); box(x, WY - .066, z + h * .45, w, .006, .035, mat(b, .4), 0)
_HAUS += [o for o in bpy.data.objects if o.name not in _v]

# ---------- anheben, drehen, kippen ----------
HOCH = Vector((-1.1, 1.6, 9.3))                   # hier haengt jetzt das Loch
T_ = Matrix.Translation(HOCH) @ Matrix.Rotation(math.radians(9), 4, 'Y') @ Matrix.Rotation(math.radians(-5), 4, 'X') @ Matrix.Rotation(math.radians(158), 4, 'Z') @ Matrix.Translation(-LOCH)
bpy.context.view_layer.update()
for o in _HAUS:
    if o.parent is None:
        o.matrix_world = T_ @ o.matrix_world


def OBEN(x, y, z):
    return tuple(T_ @ Vector((x, y, z)))


# ---------- Bodenplatte, wo das Haus stand ----------
gelaende(-5.2, 9.0, 5.6, 17.8, mat('#7a5a3e', .97, noise=.4, noise_scale=5, bump=.9), lambda x, y: -.05 + .05 * mn.noise(Vector((x * 2.4, y * 2.4, 5))), .09)
PL = mat('#b9b3aa', .93, noise=.2, noise_scale=3, bump=.35)
for i in range(10):
    for j in range(8):
        if (i, j) in ((0, 7), (9, 0), (9, 7), (0, 0)):
            continue
        o = box(-3.95 + i * .92, 9.95 + j * .94, -.1, .915, .935, .13 + R2.uniform(-.008, .008), mat(tint('#b9b3aa', R2.uniform(.9, 1.04)), .93, noise=.18, noise_scale=3, bump=.35), .02, R2.uniform(-.5, .5))
for i in range(170):                             # Broesel, Putz, Splitter
    a, q = R2.random() * 6.283, abs(R2.gauss(0, 2.6)) + .62; x, y = ZX + math.cos(a) * q, ZY + math.sin(a) * q
    if -4.6 < x < 5 and 9.3 < y < 17.2:
        if i % 3: ball(x, y, .045, R2.uniform(.015, .05), mat(R2.choice(('#d9b98a', '#a89f95', '#8a6a4c', '#f0d9a8')), .95), lumpy=.5, sub=2)
        else: box(x, y, .035, R2.uniform(.05, .09), R2.uniform(.2, .5), .02, roh, .004, R2.uniform(0, 180))
for x, y, w in ((-2.2, 6.0, 25), (-1.3, 7.3, -50), (1.5, 6.4, 70), (2.2, 7.6, 10), (.6, 5.2, -15), (-2.5, 4.9, 80)):      # Zaun mitgerissen: Latten liegen im Gras
    for q in range(3): box(x + q * .16, y + q * .05, .05 + q * .02, .1, .86, .028, mat(tint('#fbf3e2', R2.uniform(.88, 1)), .75, noise=.13), .006, w + R2.uniform(-14, 14))
for x, y in ((-2.6, 12.1), (3.6, 10.9), (2.2, 15.2)):
    cyl(x, y, 0, .06, .32, mat('#b9c2cc', .35, .7)); cyl(x, y, .28, .08, .07, mat('#8f98a6', .4, .7))
for i in range(4):                               # ein Stueck Flurdiele liegt noch unter dem Zettel
    box(ZX - .27 + i * .18, ZY + R2.uniform(-.05, .05), .03, .172, .8 * R2.uniform(.75, 1.1), .045, mat(tint('#b57a48', R2.choice((.9, 1, 1.06))), .5, wood=True), .006, R2.uniform(-3, 3))


# ---------- Zettel und Seil ----------
def knaeuel(x, y, z, r, seed=4, m=None):
    """Zerknuelltes Papier: harte Falten, keine Kugel."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
    R = random.Random(seed); E = []
    for _ in range(30):
        n = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(); E.append((n, R.uniform(.70, .98)))
    for v in bm.verts:
        n = v.co.normalized(); d = min([k / max(.05, n.dot(e)) for e, k in E if n.dot(e) > .05] + [1.12])       # Vieleck aus zufaelligen Ebenen
        d += .15 * abs(mn.noise(n * 1.9 + Vector((seed, 1, 2)))) - .13 * max(0, .12 - abs(mn.noise(n * 2.6 + Vector((3, seed, 2))))) / .12
        v.co = n * d * r; v.co.z *= .86
    me = bpy.data.meshes.new('knaeuel'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('knaeuel', me); o.location = (x, y, z); return bl._link(o, m or mat('#fbf7ea', .85))


def seil(a, b, r=.02, windung=.3, m=None):
    """Straffes Seil aus drei gedrehten Straengen."""
    a, b = Vector(a), Vector(b); d = b - a; L = d.length; d.normalize(); u = d.orthogonal().normalized(); w = d.cross(u); n = int(L / windung * 10)
    for s in range(3):
        P = [a + d * (L * i / n) + (u * math.cos(i / 10 * 6.283 + s * 2.094) + w * math.sin(i / 10 * 6.283 + s * 2.094)) * r for i in range(n + 1)]
        tube([tuple(p) for p in P], r * 1.12, m or mat(('#d9b071', '#cfa361', '#e0bb80')[s], .95, noise=.25, noise_scale=30, bump=.6))


ZR = .115


def blatt(x, y, z, b, h, rot):
    """Aufgezogenes Blatt: Knicke als Flaechen zwischen zufaelligen Punkten, oben (v 1) vom Seil zusammengerafft."""
    import numpy as np
    from scipy.interpolate import LinearNDInterpolator
    q = np.random.RandomState(6); P = q.rand(150, 2) * 1.2 - .1; f = LinearNDInterpolator(P, q.rand(150) * .021); P2 = q.rand(520, 2) * 1.2 - .1; f2 = LinearNDInterpolator(P2, q.rand(520) * .0055)
    n, m = 260, 220; u, v = np.meshgrid(np.linspace(0, 1, n + 1), np.linspace(0, 1, m + 1)); Z = np.nan_to_num(f(u, v)) + np.nan_to_num(f2(u, v))
    k = np.clip((v - .84) / .16, 0, 1); k = k * k * (3 - 2 * k); rand_ = np.minimum(np.minimum(u, 1 - u), v)
    X = (u - .5) * b * (1 - .86 * k); Y = (v - .5) * h * (1 - .0 * k) - .02 * k
    Z = Z * (1 - .4 * k) + .02 * np.exp(-rand_ / .05) + k ** 2 * .085 + k * .02 * np.sin(u * 46)
    me = bpy.data.meshes.new('blatt'); V = np.stack([X, Y, Z], -1).reshape(-1, 3)
    me.from_pydata(V.tolist(), [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)])
    uv = me.uv_layers.new(); lu = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', lu); W_ = np.stack([u, v], -1).reshape(-1, 2)[lu]; uv.data.foreach_set('uv', W_.ravel())
    if not os.path.exists(os.path.join(ROOT, 'ep20-geschenke', 'zettel.png')):                              # liegt nicht im Repository, entsteht aus zettel.js
        import subprocess; subprocess.run(['node', os.path.join(ROOT, 'ep20-geschenke', 'zettel.js')], check=True)
    g = bpy.data.materials.new('schrift'); g.use_nodes = True; nt = g.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .9; b_ = nt.nodes.new('ShaderNodeTexImage'); b_.image = bpy.data.images.load(os.path.join(ROOT, 'ep20-geschenke', 'zettel.png')); nt.links.new(b_.outputs['Color'], p.inputs['Base Color'])
    o = bpy.data.objects.new('blatt', me); o.location = (x, y, z); o.rotation_euler = (0, 0, math.radians(rot)); bl._link(o, g); return o


if OFFEN:
    blatt(ZX, ZY + .187, .082, .42, .457, 180 + 5); ZH = (ZX + .014, ZY - .025, .175)
else:
    knaeuel(ZX, ZY, .075 + ZR * .8, ZR, m=mat('#fffdf4', .85, emit=.06))
    for a, l, h_, w in ((.6, .1, .05, .5), (2.7, .085, .1, -.4), (4.4, .09, .02, .2)):                     # Ecken stehen heraus
        c_, s_ = math.cos(a), math.sin(a); p = lambda r, q, z: (ZX + c_ * r - s_ * q, ZY + s_ * r + c_ * q, .15 + z)
        mesh([p(.07, -.045, h_ - .05), p(.07, .045, h_ - .02), p(.075 + l * .6, .03, h_ + .012), p(.075 + l, w * .03, h_ + .03), p(.075 + l * .55, -.035, h_ - .008)], [(0, 1, 2), (0, 2, 4), (2, 3, 4)], mat('#fffdf4', .85, emit=.06), 'ecke')
SM = mat('#d9b071', .95, noise=.25, noise_scale=30, bump=.6)
if OFFEN:
    for q in range(3): tube([(ZH[0] + math.cos(a / 20 * 6.283) * .036, ZH[1] + math.sin(a / 20 * 6.283) * .03, ZH[2] - .012 + q * .013 + .004 * math.sin(a + q)) for a in range(20)], .008, SM, True)
    ball(*ZH, .028, SM, lumpy=.4, sub=3)
else:
    for w_ in (0, 90):                               # Seil um den Zettel, Knoten oben
        q = math.radians(w_ + 20); tube([(ZX + math.cos(t / 24 * 6.283) * math.cos(q) * ZR * 1.0, ZY + math.cos(t / 24 * 6.283) * math.sin(q) * ZR * 1.0, .155 + math.sin(t / 24 * 6.283) * ZR * .9) for t in range(24)], .0075, SM, True)
    ball(ZX, ZY, .155 + ZR * .98, .024, SM, lumpy=.4, sub=3)
seil(ZH if OFFEN else (ZX, ZY, .155 + ZR), OBEN(ZX, ZY, -.3))

light_day(sun=(44, 0, 152), power=3.5, sky='#4fa8f2', sky2='#d6edff', ambient=.74, soft=1.4); EX = -.12
p_ = OBEN(DX, 9.95, PODEST)
camera((1, 13, .3), (0, 5, 8), 16)
render('e20_haus', 'z' if OFFEN else 'l', {'zettel': (ZX, ZY, .16), 'loch': OBEN(ZX, ZY, -.3), 'fenster': p_, 'fenster_u': OBEN(DX, WY - .02, FZ0), 'fenster_o': OBEN(DX, WY - .02, FZ1), 'tuer': OBEN(0, 9.4, .15)}, exposure=EX)
