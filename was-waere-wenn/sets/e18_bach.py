"""Folge 18 "Schritte": der Bach mit der Weide.  Ansichten: t = Tag (03, 05), n = Nacht (07, 10, 11, 12), m = Nacht bei der Muehle (07, ohne Weide)
Meter: x rechts, y nach hinten, z hoch. Der Bach laeuft in die Tiefe (y), Wasser x -.62..0.62 (1,25 m), Spiegel z -.3, beide Ufer z 0.
DUs Seite x < 0, Miras Seite x > 0. Trampelpfad laengs x bei y 0, Uferkante x +-.64: dort stehen die beiden (x +-.80).
Weide: Stamm (-3.3, 3.2), Krone bis z 6. Laternen (-2.5, -.9 dahinter 1.5) und (2.9, 1.5). Kamera schaut nach +y."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
import bl
from mathutils import Matrix
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'n'
NACHT = VIEW in 'nm'
bl.reset(18)
R = random.Random(18)
rs = np.random.default_rng(18)


def lauf(y):
    """Mitte des Bachs: vorn gerade, hinten Bogen nach rechts"""
    u = max(0, y - 5)
    return .016 * u * u - .00016 * u ** 3 + .05 * math.sin(y * .9) * min(1, abs(y) / 3)


def H(x, y):
    d = abs(x - lauf(y)); k = min(1, max(0, (d - .60) / .16)); k = k * k * (3 - 2 * k)
    g = .025 * mn.noise(Vector((x * .9, y * .9, 2))) + (min(1, (d - 6) / 14) * (.35 * mn.noise(Vector((x * .11, y * .11, 7))) + .22) if d > 6 else 0)
    if abs(y) < .8 and d > .62:
        g *= .3
    return -.62 * (1 - k) + g * k


def erde(x, y):
    d = abs(x - lauf(y)); n = .1 * mn.noise(Vector((x * 2.2, y * 2.2, 4)))
    pf = .5 + (.42 - abs(y + .12 * math.sin(x * 1.1)) + n) * 2 if 0 < 1 else 0
    return max(0., min(1., max(pf, .5 + (.75 - d + n) * 3)))


X = stufen((-60, -14, 4), (-14, -1.3, .22), (-1.3, 1.3, .045), (1.3, 9, .22), (9, 60, 4)); Y = stufen((-14, -4, .5), (-4, 6, .14), (6, 24, .4), (24, 90, 4))
gitter(X, Y, H, zweierlei(('#5c9a3c', '#4a8a33'), ('#8a6a48', '#6d5238'), rauh=(.95, .9), sk=(.8, 4), stoss=.6), maske=erde)
_l = np.vectorize(lauf); _e = np.vectorize(erde)
rasen([(-9, -5, 9, 7, 75), (-14, 6, 20, 20, 16)], H, cols=('#6cb83c', '#93cc4e', '#4c9a33', '#a9c95c'), h=.085, frei=lambda x, y: (np.abs(x - _l(y)) < .66) | (_e(x, y) > .55))
bluemchen(150, -8, -4, 8, 7, H, lambda x, y: abs(x - lauf(y)) < .85 or erde(x, y) > .4)


def wasser():
    m = bpy.data.materials.new('wasser'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = rgb('#1f5f86' if NACHT else '#3f9fc0'); p.inputs['Roughness'].default_value = .06; p.inputs['IOR'].default_value = 1.4
    tc, mp, n, b = [nt.nodes.new('ShaderNode' + q) for q in ('TexCoord', 'Mapping', 'TexNoise', 'Bump')]
    mp.inputs['Scale'].default_value = (3.2, 1.1, 1); n.inputs['Scale'].default_value = 2.6; n.inputs['Detail'].default_value = 3
    b.inputs['Strength'].default_value = .35; b.inputs['Distance'].default_value = .04
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector']); nt.links.new(n.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
    V, F = [], []
    ys = stufen((-14, 24, .4), (24, 90, 3))
    for i, y in enumerate(ys):
        V += [(lauf(y) - 1.0, y, -.3), (lauf(y) + 1.0, y, -.3)]
        if i:
            F.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    me = bpy.data.meshes.new('w'); me.from_pydata(V, [], F); lk(bpy.data.objects.new('wasser', me), m)


wasser()
ST = [mat(c, .85, noise=.25, noise_scale=5, bump=.3) for c in ('#a39c9e', '#8b8690', '#b7aea6')]
for i in range(120):                                       # Ufersteine, der Tritt am Pfad bleibt frei
    y = R.uniform(-5, 16); s = R.choice((-1, 1)); r = R.uniform(.05, .15)
    if abs(y) < .75:
        r *= .5
    ball(lauf(y) + s * (.62 - r * .3), y, -.24 + R.uniform(-.04, .05), r, R.choice(ST), (1.25, 1, .7), lumpy=.18, sub=2)
for s in (-1, 1):                                          # flache Trittsteine an beiden Kanten
    ball(s * .82, 0, -.035, .3, ST[2], (.8, 1.15, .22), lumpy=.08, sub=3)


def schilf(x, y, n):
    V, F = [], []
    for _ in range(n):
        a, h = R.uniform(0, 6.283), R.uniform(.4, .95); px, py = x + R.gauss(0, .16), y + R.gauss(0, .3); w = .013
        b = [(px + math.cos(a) * q * q * .22, py + math.sin(a) * q * q * .22, -.32 + h * q) for q in (0, .5, 1)]; k = len(V)
        V += [(b[0][0] - w, b[0][1], b[0][2]), (b[0][0] + w, b[0][1], b[0][2]), (b[1][0] + w, b[1][1], b[1][2]), (b[1][0] - w, b[1][1], b[1][2]), b[2]]; F += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
    me = bpy.data.meshes.new('s'); me.from_pydata(V, [], F); lk(bpy.data.objects.new('schilf', me), mat(R.choice(('#5f9a48', '#7fae52')), .9))


for y in (1.9, 2.8, 4.2, 5.6, 7.5, 9.5):
    for s in (-1, 1):
        if R.random() < .8:
            schilf(lauf(y) + s * .55, y + R.uniform(-.3, .3), 26)
schilf(-.62, -2.3, 24); schilf(.62, -2.8, 24)


def rohr(P_, R_, m, n=12):
    V, F = [], []
    for i, (p, r) in enumerate(zip(P_, R_)):
        t = (Vector(P_[min(i + 1, len(P_) - 1)]) - Vector(P_[max(i - 1, 0)])).normalized(); a = t.cross(Vector((0, 1, 0))).normalized(); b = t.cross(a)
        for k in range(n):
            w = k / n * 6.2832; q = r * (1 + .12 * math.sin(w * 3 + i * .5)); V.append(tuple(Vector(p) + a * math.cos(w) * q + b * math.sin(w) * q))
        if i:
            F += [((i - 1) * n + k, (i - 1) * n + (k + 1) % n, i * n + (k + 1) % n, i * n + k) for k in range(n)]
    me = bpy.data.meshes.new('ro'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True] * len(F)); return lk(bpy.data.objects.new('ro', me), m)


def weide(x, y):
    """Trauerweide: Zweige haengen wie ein Vorhang, vorn rechts bis ueber den Bach"""
    ri = mat('#6d5642', .95, noise=.4, noise_scale=8, bump=.8)
    rohr([(x, y, -.1), (x + .02, y, .25), (x + .1, y, 1.0), (x + .02, y, 1.9), (x + .15, y, 2.8), (x + .3, y, 3.6)], (.52, .38, .31, .28, .25, .16), ri, 18)
    E = []
    for i in range(17):
        a = i * 2.4 + .3; l = R.uniform(1.2, 2.5); z = R.uniform(3.9, 5.0); e = (x + .3 + math.cos(a) * l * 1.15, y + math.sin(a) * l * .8, z)
        rohr([(x + .15, y, 2.7), (x + .2 + math.cos(a) * l * .4, y + math.sin(a) * l * .3, z - .5), e], (.13, .08, .03), ri, 8); E.append(e)
    Z, C = [], []
    for e in E:
        for _ in range(34):
            a, q = R.uniform(0, 6.283), R.uniform(0, .95); px, py = e[0] + math.cos(a) * q, e[1] + math.sin(a) * q; top = e[2] + .5 - q * .5; un = max(.75 if py > y - .7 else 1.7, top - R.uniform(1.6, 3.4)); Z.append((px, py, top, un, R.uniform(-.2, .2)))
    cols = ('#7fb04a', '#93c257', '#6a9c40', '#a8ce6a'); N = {c: ([], []) for c in cols}
    for px, py, t, u, w in Z:
        n = int((t - u) / .055); V, F = N[R.choice(cols)]
        for i in range(n):
            q = i / n; z = t - (t - u) * q; s = R.choice((-1, 1)); cx, cy = px + w * q * q, py + w * .6 * q; a = R.uniform(0, 6.283); dx, dy = math.cos(a) * .085, math.sin(a) * .085; k = len(V)
            V += [(cx, cy, z), (cx + dx * .5 - dy * .16, cy + dy * .5 + dx * .16, z - .045), (cx + dx, cy + dy, z - .11), (cx + dx * .5 + dy * .16, cy + dy * .5 - dx * .16, z - .055)]; F.append((k, k + 1, k + 2, k + 3))
    for c, (V, F) in N.items():
        me = bpy.data.meshes.new('l'); me.from_pydata(V, [], F); lk(bpy.data.objects.new('laub', me), mat(c, .8))


def muehle(x, y, gier=14, gr=.8):
    """Windmuehle am linken Ufer (nur Ansicht m): verputzter Turm, Holzkappe, vier Gitterfluegel zur Kamera, warme Fenster"""
    alt = set(bpy.data.objects)
    pu, so, ho, da, tu = mat('#efe0c4', .9, noise=.2, noise_scale=3, bump=.35), mat('#8b8690', .9, noise=.3, noise_scale=5, bump=.6), mat('#6d4a33', .85), mat('#b0523a', .8, noise=.2), mat('#dcd2bd', .9)
    li, ra = mat('#ffd27a', emit=2.6), mat('#ffffff', .7); z0 = H(x, y) - .15
    cyl(x, y, z0, 1.62, .9, so, r2=1.5, bevel=.03); cyl(x, y, z0 + .85, 1.45, 3.9, pu, r2=1.02, bevel=.02)
    cyl(x, y, z0 + 4.7, 1.2, .16, ho, bevel=.03); ball(x, y, z0 + 4.8, 1.12, da, (1, 1, .95), sub=4)
    a = math.radians(gier); vx, vy = math.sin(a), -math.cos(a); qx, qy = math.cos(a), math.sin(a)      # v = nach vorn (zur Kamera), q = quer
    def pt(q, v, z): return (x + vx * v + qx * q, y + vy * v + qy * q, z0 + z)
    tube([pt(0, .6, 5.0), pt(0, 1.75, 5.0)], .13, ho); ball(*pt(0, 1.75, 5.0), .22, ho, sub=3)
    for i in range(4):
        w = math.radians(28 + 90 * i); c_, s_ = math.cos(w), math.sin(w)
        def fl(r, t): return pt(c_ * r - s_ * t, 1.68, 5.0 + s_ * r + c_ * t)
        tube([fl(.1, 0), fl(3.05, 0)], .055, ho)
        for t in (.3, .6): tube([fl(.75, t), fl(3.0, t)], .024, ho)
        for k in range(8): r = .75 + k * .32; tube([fl(r, 0), fl(r, .6)], .024, ho)
        P_ = [fl(.8, .04), fl(2.96, .04), fl(2.96, .56), fl(.8, .56)]; me = bpy.data.meshes.new('tuch'); me.from_pydata(P_, [], [(0, 1, 2, 3)]); lk(bpy.data.objects.new('tuch', me), tu)
    def platte(q, z, b, h, v, m, d=.08): X_, Y_, Z_ = pt(q, v, z - h / 2); box(X_, Y_, Z_, b, d, h, m, bevel=.015, rot=gier)
    platte(0, 1.0, .98, 1.72, 1.46, ra); platte(0, .97, .8, 1.6, 1.51, ho)
    for z, v in ((2.75, 1.24), (3.85, 1.13)):
        platte(0, z, .74, .84, v, ra); platte(0, z, .58, .68, v + .05, li if NACHT else mat('#bfe6ff', .2)); platte(0, z, .05, .68, v + .09, ra); platte(0, z, .58, .05, v + .09, ra)
    if NACHT:
        point(*pt(0, 2.4, 2.4), 25, '#ffce86', .2)
    bpy.context.view_layer.update(); O_ = Vector((x, y, z0)); G = Matrix.Translation(O_) @ Matrix.Scale(gr, 4) @ Matrix.Translation(-O_)
    for o in set(bpy.data.objects) - alt:
        o.matrix_world = G @ o.matrix_world


if VIEW != 'm':
    weide(-3.3, 3.2)
else:
    muehle(-3.0, 18.5, gr=.92)
LB = ('#4f9e35', '#458f33', '#5aa83c')
for x, y, h, s in ((-10, 15, 5.5, 1.5), (11.5, 14, 5.8, 1.6), (17, 20, 6.2, 1.7), (-16, 20, 6.4, 1.7), (3, 34, 6.5, 1.8), (-4, 36, 6.5, 1.8), (24, 12, 6, 1.6), (-24, 12, 6, 1.6)):
    tree(x, y, h, R.choice(LB), s=s)
for x, y, r in ((-6.2, 4.6, .5), (5.6, 5.4, .55), (6.6, 4.9, .4), (-7.6, 1.8, .4), (8.2, 2.2, .45)):
    bush(x, y, r, '#5aa83c')
random.seed(4)
WA, DA = ('#f6dfb2', '#e8b9a0', '#cfe0d8', '#f2e6c8', '#d8c8e4', '#f0c98a'), ('#c65a3a', '#7a4a3a', '#5f6f9a')
for i, (x, y, rot) in enumerate(((-19, 9, 40), (-14.5, 16.5, 24), (-7.8, 20.5, 10), (-1.2, 24, 2), (7.2, 26, -8), (13.8, 21.5, -18), (19.5, 14, -36), (-22, 1, 62), (22.5, 5, -60), (-26, 24, 20), (27, 25, -20))):
    if VIEW == 'm' and i == 3:
        continue                                             # hinter der Muehle bleibt der Himmel frei
    haus(x, y, rot, 5.6, 5, 4.6, WA[i % 6], DA[i % 3], H(x, y) - .1, lit=.62 if NACHT else 0, shutters=(None, '#4a78b8', '#3f7f6a')[i % 3])
for x, y in ((-2.35, 1.75), (3.0, 1.9), (-9.5, 1.4), (10.5, 1.6)):
    lamp_post(x, y, 3.0, on=NACHT)
    if NACHT:
        point(x, y - .35, 2.95, 210, '#ffce86', .22)
huegelring(70, 120, 9, '#5f9a5a' if not NACHT else '#3a5f7a', 3, -1)

EX = 0
if NACHT:
    himmelrund([(0, '#7a86d0'), (.12, '#4a5fb8'), (.5, '#2c3f94'), (1, '#223078')], 1.0); bl._sun((52, 0, -28), 1.9, '#b9c9ff', 2.5); EX = .38
    m = mat('#fff6d8', emit=1.5)
    for i in range(130):
        a, e = R.uniform(.2, 2.94), R.uniform(.12, 1.0); ball(math.cos(a) * math.cos(e) * 200, math.sin(a) * math.cos(e) * 200, math.sin(e) * 200, R.uniform(.16, .36), m, sub=1)
else:
    Z_ = sonne(44, (.5, .86), 4.1, '#fff0d0', .35); himmelrund([(0, '#e4f5ff'), (.12, '#b0dfff'), (.5, '#52a9f2'), (1, '#3f92e2')], .8, Z_, '#fff2c4', 90, .75); wolken([(30, 130, 40, 11), (-40, 125, 46, 12)], k=.5)
AN = {'du': (-.80, 0, 0), 'mira': (.80, 0, 0), 'mitte': (0, 0, -.3), 'weide': (-3.3, 3.2, 0)}
camera((0, -6, 1.6), (0, 0, 1.2), 30)
if __name__ == '__main__':
    render('e18_bach', VIEW, AN, exposure=EX)
