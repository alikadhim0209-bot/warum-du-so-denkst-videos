"""Folge 10: der See mit dem Steg. Umbau von sets/seetag.py (Folge 2) ohne Angler, Hocker, Parkbaenke, Verleih.
Ansichten: a = heute, klarer Tag; b = frueher, Morgennebel, tiefe Sonne, drei Zelte, Haltestelle. Der Nebel steckt in den Materialien (Abstand zur Kamera und Hoehe), es gibt keine Nebelflaechen.
Welt: Wiese y -14..0 (z ungefaehr 0), Wasser ab y 0, Spiegel z -.3, anderes Ufer ab y 110 mit kleinem Dorf.
Steg x 6.15..7.65, y -1.6..7.5, Oberkante z .05; zwei Anlegepfosten am Kopf (6.05, 7.3) und (7.75, 7.3), z bis 1.0, mit Tauring; zwei Dalben im Wasser (4.6, 9.4) und (9.3, 9.4).
Steguhr: Mast (5.2, -.6), Zifferblatt LEER, Mitte (5.14, -.76, 2.62), Radius .33, Flaeche schaut zur Wiese und zeigt nach (-.36, -.93); dahinter gleiches leeres Blatt. Zeiger als Requisite e10_uhr.
Weide links x -30..-12, Zaun bei x -12 (y -13..-1.6) und hinten y -13; Platz fuers Pferd (-14.5, -6). Bug am Ufer (h_ufer): Platz um (-6.4, 1).
Zelte (b): (-1.5, -4.5) rot, (.6, -5.4) gelb, (2.4, -4.2) blau, Oeffnung nach -y; Haltestellenschild (10, -5) mit Bus als Bild, gelbe Scheibe."""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle, himmel, fahrten
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
_q = quelle('seetag', [
    ("'#6cbf43', .95, color2='#8dd35a'", "'#84b56c', .95, color2='#9cc583'"),
    ("tree(x, random.uniform(-23, -16)", "tree(x, random.uniform(-32, -25)"),
    ("((-15.5, -7.5, 5.4, 1.5), (16.5, -6.5, 5.2, 1.5), (-24, -4, 5.6, 1.6), (25, -5, 5.2, 1.5))", "((-23.5, -5.5, 5.4, 1.5), (17.5, -6.5, 5.2, 1.5), (-31, -4, 5.6, 1.6), (26, -5, 5.2, 1.5))"),
    ("-12.5 + random.uniform(-1, 1), random.uniform(.6, 1.0))", "-21 + random.uniform(-1, 1), random.uniform(.6, 1.0))"),
    ("tree(x, y, h, '#5fb03f', s=s)", "tree(x, y, h, '#7fae6a', s=s)"),
    ("for i, (x, y) in enumerate(HOCKER):\n    hocker(", "for i, (x, y) in enumerate([]):\n    hocker("),
    ("(5.4, .9), (8.5, 1.1)", "(4.4, .9), (9.9, 1.1)"),
    ("grass(-16, -9, 16, -1.2, 900, '#7ccb4c', .1); flowers(-15, -9, 15, -2.4, 150)", ""),
    ("bench(-5.2, -6.2, 180); bench(3.4, -6.4, 180)", ""),
    ("for x in (-11.5, 11.5):", "for x in (12.6,):"),
], bis='verleih(14, 116)')
for a, b in (("'#4f9e35'", "'#6b9a5c'"), ("'#5aad3e'", "'#78a566'"), ("'#458f33'", "'#618f58'"), ("'#66b548'", "'#84ae70'"), ("'#6fae3f'", "'#86a65c'"), ("'#8cc152'", "'#9cb56c'"), ("'#8cc873'", "'#94bd86'"), ("'#7dbd68'", "'#86b27a'"), ("'#9ad081'", "'#a2c692'")):
    _q = _q.replace(a, b)
exec(compile(_q, 'seetag.py', 'exec'), globals())
import bl
ANSICHT = VIEW
random.seed(7)

# ---------- Wiese ----------
grass(-12, -15, 16, -1.2, 2600, '#8fbb74', .1)
for c, n in ((('#ffffff', '#ffd23e'), 190), (('#ff9ac0', '#c9a0f0'), 110), (('#ff7a5a', '#ffb52e'), 80)):
    flowers(-11.5, -14.5, 16, -1.8, n, c, .16)
for x, y, r in ((-10.4, -1.0, .5), (3.3, -1.0, .4), (10.2, -1.6, .6), (13.8, -11.5, .8), (15.2, -9.8, .6)):
    bush(x, y, r, '#7fae6a')
for x, y, s in ((-3.2, .2, .34), (-2.6, .45, .22), (1.4, .3, .3), (2.0, .55, .2), (-8.8, .5, .3), (9.6, .2, .3), (4.1, .1, .24)):
    ball(x, y, -.16, s, mat('#a9a3a8', .9, noise=.25), (1.3, 1, .7), lumpy=.16, sub=3)


def trampelpfad():
    """Heller Sandweg vom Wiesenrand zum Steg."""
    P = [(1.4, -17), (2.4, -13), (4.4, -9), (6.2, -5.4), (6.9, -1.9)]
    V, F = [], []
    n = 60
    for i in range(n + 1):
        t = i / n * (len(P) - 1); k = min(int(t), len(P) - 2); u = t - k
        p0, p1, p2, p3 = P[max(0, k - 1)], P[k], P[k + 1], P[min(len(P) - 1, k + 2)]
        q = [.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3) for a, b, c, d in zip(p0, p1, p2, p3)]
        w = .55 + .1 * math.sin(i * .7) + .05 * math.sin(i * 1.9)
        for j in range(7):
            x = q[0] + (j / 6 * 2 - 1) * w; V.append((x, q[1], ufer(x, q[1]) + (.022 if 0 < j < 6 else -.05)))
    for i in range(n):
        for j in range(6):
            a = i * 7 + j; F.append((a, a + 1, a + 8, a + 7))
    me = bpy.data.meshes.new('pf'); me.from_pydata(V, [], F); me.materials.append(mat('#dcc494', .95, noise=.18, noise_scale=3))
    for p in me.polygons:
        p.use_smooth = True
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('pf', me))


trampelpfad()


# ---------- Anlegepfosten, Dalben, Steguhr ----------
hz, hz2, seil = mat('#8a5a33', .9, wood=True), mat('#7a4d2b', .9, wood=True), mat('#e8d5a8', .95, noise=.2, noise_scale=40)
for x in (6.05, 7.75):
    cyl(x, 7.3, -1.6, .13, 2.55, hz, bevel=.03, seg=28); cyl(x, 7.3, .95, .145, .07, mat('#fff3dc', .7), bevel=.02, seg=28)
    for k in range(3):
        tube([(x + math.cos(i / 20 * 6.283) * .15, 7.3 + math.sin(i / 20 * 6.283) * .15, .5 + k * .045) for i in range(20)], .024, seil, True)
for x in (4.6, 9.3):
    for k in range(3):
        a = k * 2.094; tube([(x + math.cos(a) * .3, 9.4 + math.sin(a) * .3, -1.4), (x + math.cos(a) * .09, 9.4 + math.sin(a) * .09, 1.15)], .1, hz2)
    cyl(x, 9.4, .78, .23, .1, mat('#e8483c', .6), bevel=.02); cyl(x, 9.4, .88, .23, .1, mat('#fff3dc', .7), bevel=.02)
tube([(6.05 + .16, 7.3, .52), (6.6, 7.2, .1), (6.5, 6.95, .07)], .022, seil)
for k in range(3):                                                           # Tauschnecke auf dem Steg
    tube([(6.42 + math.cos(i / 24 * 6.283) * (.08 + k * .045), 6.86 + math.sin(i / 24 * 6.283) * (.08 + k * .045), .07) for i in range(24)], .021, seil, True)
o = [(7.68 + math.cos(i / 28 * 6.283) * 0, 3.0 + math.cos(i / 28 * 6.283) * .27, .52 + math.sin(i / 28 * 6.283) * .27) for i in range(28)]   # Rettungsring am mittleren Pfahl
tube(o, .062, mat('#e8483c', .5), True)
for k in range(4):
    a = k * 1.571 + .785; ball(7.68, 3.0 + math.cos(a) * .27, .52 + math.sin(a) * .27, .078, mat('#fff3dc', .6), sub=3)


def steguhr():
    x, y = 5.2, -.6; m, w = mat('#2f5f86', .5), mat('#fff6e2', .6)
    z = ufer(x, y)
    cyl(x, y, z - .1, .2, .16, mat('#b9b0a8', .9, noise=.12), bevel=.03); cyl(x, y, z, .055, 2.35 - z, m, seg=28, bevel=.01); cyl(x, y, 2.22, .09, .07, m, bevel=.015); ball(x, y, 3.07, .055, MESSING, sub=3)
    a = math.radians(-21)                                                    # Blickrichtung (-.36, -.93)
    d = (math.sin(a), -math.cos(a))
    for s in (1, -1):
        for r, t, mm in ((.4, .1, m), (.35, .145, w)):
            o = cyl(0, 0, -t / 2, r, t, mm, seg=56, bevel=.012)
            o.matrix_basis = Matrix.Translation((x + d[0] * .06 * s, y + d[1] * .06 * s, 2.62)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(math.radians(90), 4, 'X') @ o.matrix_basis
        for k in range(12):
            q = k * math.pi / 6; u = math.cos(a) * math.sin(q) * .285, math.sin(a) * math.sin(q) * .285
            ball(x + d[0] * .134 * s + u[0], y + d[1] * .134 * s + u[1], 2.62 + math.cos(q) * .285, .021 if k % 3 == 0 else .012, mat('#39415c', .6), sub=2)
    box(x, y, 1.72, .62, .05, .2, mat('#fff6e2', .7), .02, -21); tube([(x - .2, y - .05, 1.8), (x - .1, y - .09, 1.85), (x, y - .09, 1.8), (x + .1, y - .1, 1.85), (x + .2, y - .12, 1.8)], .012, mat('#3f8fc4', .6))


MESSING = mat('#d9a441', .3, .7)
from mathutils import Matrix
steguhr()


# ---------- Weide ----------
def weide():
    m = mat('#c49a6a', .85, wood=True)

    def zaun(x0, y0, x1, y1):
        L = math.hypot(x1 - x0, y1 - y0); n = max(1, round(L / 1.9)); w = math.degrees(math.atan2(y1 - y0, x1 - x0))
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; cyl(x, y, ufer(x, y) - .2, .075, 1.35, m, bevel=.02, seg=16)
        for i in range(n):
            x, y = x0 + (x1 - x0) * (i + .5) / n, y0 + (y1 - y0) * (i + .5) / n
            for z in (.42, .85):
                box(x, y, ufer(x, y) + z + .015 * (i % 2), L / n + .16, .05, .12, m, .015, w + (1.2 if i % 2 else -1.2))
    zaun(-12, -13, -12, -1.4); zaun(-12, -13, -31, -13)
    grass(-31, -12.6, -12.4, -1.4, 900, '#8fbb74', .1); flowers(-30, -12, -12.5, -2, 60, ('#ffffff', '#ffd23e'), .12)
    x, y = -16.8, -9.8; z = ufer(x, y)                                       # Traenke und Unterstand
    box(x, y, z, 1.6, .6, .5, mat('#b98a55', .9, wood=True), .03); box(x, y, z + .4, 1.44, .44, .105, mat('#5fb4d6', .15), 0)
    x, y = -22.5, -10.6; z = ufer(x, y)
    for sx in (-1.7, 1.7):
        for sy in (-1.1, 1.1):
            cyl(x + sx, y + sy, z - .1, .09, 2.3, m, seg=14)
    box(x, y - 1.15, z, 3.5, .08, 2.0, mat('#c65a3a', .85, wood=True), .01); o = box(x, y, z, 4.2, 3.0, .12, mat('#8a5a4a', .85, noise=.2), .02); o.location.z = z + 2.3; o.rotation_euler.x = .12
    ball(x - .7, y - .3, z + .3, .5, mat('#e8c46a', .95, noise=.3, noise_scale=12), (1.3, 1, .7), lumpy=.2)


weide()


# ---------- kleines Dorf am anderen Ufer ----------
for i, (x, w, h, c, r) in enumerate(((-34, 7, 4.2, '#fff0d2', '#c65a3a'), (-24, 6, 5.4, '#f7c6a2', '#7a5a4a'), (22, 7, 4.4, '#cfe0ea', '#c65a3a'), (33, 6, 5.6, '#ffdf9e', '#4f7f9f'), (44, 7, 4.2, '#fff0d2', '#b5563c'), (4, 6, 4.6, '#ffd9b0', '#c65a3a'))):
    y, z = 115, .3
    box(x, y, z - 1, w, 5, h + 1, mat(c, .9), .05); prism([(-w / 2 - .5, 0), (w / 2 + .5, 0), (0, 2.8)], 5.8, mat(r, .85, noise=.2), (x, y, z + h), bevel=.05)
    for k in range(3):
        for q in range(2 if h > 5 else 1):
            box(x - w / 3.2 + k * w / 3.2, y - 2.53, z + 1.0 + q * 2.2, .95, .08, 1.2, mat('#5f86a0', .4), .02)
x, y = -14, 116                                                              # Kirchturm
box(x, y, -.5, 3.2, 3.2, 10, mat('#fff0d2', .9), .05)
o = cyl(x, y, 9.5, 2.6, 5.5, mat('#4f7f9f', .8), r2=.05, seg=4); o.rotation_euler.z = math.radians(45)
box(x + 7, y + .5, -.5, 10, 5, 5, mat('#ffe2b0', .9), .05); prism([(-3.1, 0), (3.1, 0), (0, 3)], 10.4, mat('#c65a3a', .85, noise=.2), (x + 7, y + .5, 4.5), (0, 0, 90), bevel=.05)
for bx, by, c in ((-46, 62, '#ffffff'), (38, 78, '#ffd23e')):                # zwei ferne Segel
    prism([(0, .8), (3.0, .8), (0, 7.2)], .06, mat(c, .8), (bx, by, WZ)); tube([(bx - .05, by, WZ), (bx - .05, by, WZ + 7.4)], .06, '#7a4a2b'); box(bx + .8, by, WZ - .05, 4.6, 1.3, .6, mat('#e8483c', .6), .2)

if VIEW == 'a':
    bl._sun((48, 0, -36), 3.7, '#ffe4b8', 1.6)                               # alle Fahrten schauen zum See: Sonne im Ruecken
    bl._world('#62bdf2', '#eef6fa', .85)

# ---------- frueher ----------
if VIEW == 'b':
    def zelt(x, y, c, c2, rot):
        """Firstzelt, First laeuft in Blickrichtung, Oeffnung vorn (-y) mit zurueckgeschlagener Bahn."""
        z = ufer(x, y); e = bpy.data.objects.new('zelt', None); bpy.context.scene.collection.objects.link(e)
        a0 = set(bpy.data.objects); a, b = mat(c, .85, noise=.05), mat(c2, .85)
        W, H_, L = .85, 1.38, 2.1

        def netz(V, F, m):
            me = bpy.data.meshes.new('z'); me.from_pydata(V, [], F); me.materials.append(m)
            o = bpy.data.objects.new('z', me); bpy.context.scene.collection.objects.link(o)
            s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .025; s.offset = 0
            for p in me.polygons:
                p.use_smooth = True
        for s in (-1, 1):                                                    # Dachbahnen, leicht durchhaengend
            V, F = [], []
            for i in range(11):
                for j in range(9):
                    u, v = i / 10, j / 8
                    V.append((s * (W * v - .07 * math.sin(v * 3.14)), -L / 2 + L * u, H_ * (1 - v) + .04 - .07 * math.sin(u * 3.14) * (1 - v * .4)))
            F = [(i * 9 + j, i * 9 + j + 1, (i + 1) * 9 + j + 1, (i + 1) * 9 + j) for i in range(10) for j in range(8)]
            netz(V, F, a)
            box(s * W, 0, 0, .05, L, .1, b, .015)
            V = [(0, -L / 2 + .02, H_ - .02), (s * W * .97, -L / 2 + .02, .05), (s * W * .62, -L / 2 - .1, .05), (s * W * .34, -L / 2 - .12, .5)]
            netz(V, [(0, 1, 2, 3)], b)
            tube([(s * W * .42, -L / 2 - .13, .5), (s * W * .6, -L / 2 - .07, .52)], .02, mat('#fff3dc', .7))
            for q in (-L / 2 - .05, L / 2 + .05):
                tube([(s * W, q, .08), (s * (W + .4), q * 1.18, .0)], .009, mat('#fff3dc', .7)); cyl(s * (W + .4), q * 1.18, -.06, .022, .16, hz, seg=10)
        netz([(0, L / 2 - .02, H_), (-W, L / 2 - .02, .04), (W, L / 2 - .02, .04)], [(0, 1, 2)], b)
        for q in (-L / 2, L / 2):
            cyl(0, q, 0, .025, H_ + .16, hz, seg=14)
        tube([(0, -L / 2, H_ + .05), (0, -L / 2 - .75, 0)], .009, mat('#fff3dc', .7)); cyl(0, -L / 2 - .75, -.06, .022, .16, hz, seg=10)
        prism([(0, 0), (.26, .08), (0, .16)], .012, b, (0, -L / 2, H_ + .16)); tube([(0, -L / 2, H_ + .1), (0, -L / 2, H_ + .36)], .01, hz)
        box(0, 0, .0, 1.6, 2.0, .03, mat('#c9a878', .95), .01)
        o = cyl(-.32, .1, .05, .17, 1.5, mat('#5f8fc9', .9), rot=(90, 0, 0), bevel=.06); o.location = (-.32, .1, .16); ball(-.32, -.75, .2, .17, mat('#fff3dc', .9), (1.4, .9, .6), sub=3)
        for o in [o for o in bpy.data.objects if o not in a0]:
            if o.parent is None and o != e:
                o.parent = e
        e.location = (x, y, z); e.rotation_euler.z = math.radians(rot)
    zelt(-1.5, -4.5, '#e2553f', '#fff0d2', -8); zelt(.6, -5.4, '#ffc23a', '#e8803a', 5); zelt(2.4, -4.2, '#4f8fd0', '#fff0d2', 12)
    x, y = 10, -5; z = ufer(x, y)                                            # Haltestelle
    cyl(x, y, z - .1, .2, .14, mat('#b9b0a8', .9), bevel=.02); cyl(x, y, z, .04, 2.5, mat('#8a93a5', .4, .5), seg=20)
    cyl(x, y - .05, 0, .34, .05, mat('#ffc42e', .5), rot=(90, 0, 0), seg=48, bevel=.012).location.z = z + 2.45
    box(x, y - .09, z + 2.36, .38, .03, .2, mat('#2f5f86', .5), .03); box(x, y - .108, z + 2.45, .32, .012, .07, mat('#fff6e2', .5), .005)
    for s in (-.1, .1):
        cyl(x + s, y - .1, 0, .04, .03, mat('#2a2f45', .5), rot=(90, 0, 0), seg=16).location.z = z + 2.36
    box(x, y - .05, z + 1.3, .36, .04, .5, mat('#fff6e2', .7), .012)
    for k in range(5):
        box(x, y - .075, z + 1.36 + k * .08, .26 - .05 * (k % 2), .01, .025, mat('#8a93a5', .8), 0)
    for i, (x, y, c) in enumerate(((-3.0, -6.4, '#e2553f'), (3.9, -6.2, '#4f8fd0'))):      # Rucksack, Kessel, Stiefel, Waschschuessel
        z = ufer(x, y); ball(x, y, z + .27, .24, mat(c, .9), (.9, .7, 1.2), sub=3); box(x, y - .15, z + .1, .28, .12, .2, mat(c, .8), .04); ball(x, y, z + .5, .14, mat('#fff3dc', .9), (1.2, .8, .5), sub=3)
    x, y = 4.4, -4.9; z = ufer(x, y)
    for k in range(3):
        a = k * 2.094 + .4; tube([(x + math.cos(a) * .3, y + math.sin(a) * .3, z), (x, y, z + .75)], .02, hz)
    cyl(x, y, z + .5, .2, .1, mat('#e9edf2', .35, .3), r2=.27, bevel=.015); cyl(x, y, z + .57, .235, .012, mat('#8fd0e6', .12), seg=32); box(x, y - .02, z + .74, .06, .01, .001, hz, 0)
    tube([(-3.4, -3.2, 0), (-3.4, -3.2, 1.6)], .035, hz); tube([(-.4, -2.6, 0), (-.4, -2.6, 1.6)], .035, hz)
    P = [(-3.4 + 3.0 * i / 16, -3.2 + .6 * i / 16, 1.55 - .16 * math.sin(i / 16 * 3.14)) for i in range(17)]; tube(P, .008, '#fff3dc')
    for i, c in ((3, '#ff9a4e'), (7, '#fff3dc'), (11, '#5fb0d8'), (14, '#e2553f')):
        px, py, pz = P[i]; box(px, py, pz - .5, .36, .02, .5, mat(c, .9), .008, 11)
    bl._sun((-74, 0, 20), 3.6, '#ffd9a0', 3.0)
    himmel([(.3, '#ffe9c8'), (.5, '#ffdcb0'), (.62, '#f3d9d2'), (1, '#a9cbe8')], .85)

    def nebel(farbe, dichte, h0, h1, start=4.0):
        """Nebel in jedes Material mischen: Anteil waechst mit dem Abstand zur Kamera, nach oben (h0..h1) duenner."""
        for m in bpy.data.materials:
            if not m.use_nodes:
                continue
            t = m.node_tree; N, K = t.nodes, t.links
            aus = next((n for n in N if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
            if not aus or not aus.inputs['Surface'].links:
                continue
            von = aus.inputs['Surface'].links[0].from_socket

            def rechne(op, a, b, klemm=False):
                n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = klemm
                for i, v in enumerate((a, b)):
                    if isinstance(v, (int, float)):
                        n.inputs[i].default_value = v
                    else:
                        K.new(v, n.inputs[i])
                return n.outputs[0]
            c = N.new('ShaderNodeCameraData'); g = N.new('ShaderNodeNewGeometry'); x = N.new('ShaderNodeSeparateXYZ'); K.new(g.outputs['Position'], x.inputs[0])
            d = rechne('MAXIMUM', rechne('SUBTRACT', c.outputs['View Distance'], start), 0.0)
            f = rechne('SUBTRACT', 1.0, rechne('POWER', 2.718, rechne('MULTIPLY', d, -dichte)))
            r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; K.new(x.outputs['Z'], r.inputs['Value'])
            r.inputs['From Min'].default_value, r.inputs['From Max'].default_value, r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = h0, h1, 1.0, .5
            f = rechne('MULTIPLY', f, r.outputs['Result'], True)
            e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = bl.rgb(farbe); e.inputs['Strength'].default_value = .92
            mi = N.new('ShaderNodeMixShader'); K.new(f, mi.inputs[0]); K.new(von, mi.inputs[1]); K.new(e.outputs[0], mi.inputs[2]); K.new(mi.outputs[0], aus.inputs['Surface'])
    nebel('#ffe6cd', .035, 1.0, 14.0)

camera((3.2, -5.8, 1.7), (6.9, 3.5, .8), 27)
render('e10_see', VIEW, {'du': (6.9, 5.8, .05), 'mama': (6.9, 4.8, .05), 'du8': (6.9, 5.9, .05), 'uhr': (5.14, -.76, 2.62), 'pferd': (-14.5, -6, 0), 'wiese': (0, -4, 0), 'bug': (-6.4, 1, WZ), 'zelt1': (-1.5, -4.5, 0), 'zelt2': (.6, -5.4, 0), 'zelt3': (2.4, -4.2, 0), 'halt': (10, -5, 0), 'pfosten': (6.05, 7.3, .95)})
