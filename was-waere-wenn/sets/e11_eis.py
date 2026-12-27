"""Folge 11, Kapitel 09: Kueste der Antarktis mit Forschungsstation. Kaltes klares Licht, Sonne vorn links, 27 Grad hoch. Ansicht t.
Nullpunkt = Mitte der Stationstuer; Schwelle (0, 0, .40), Tuer schaut nach -y (Blick -90). Loch x -.5...5, z .40..2.47. Gitterrost davor x -1..1, y -1.15..0, z .40, zwei Stufen (z .27 und .135) bis y -1.75.
Station: oranger Container x -3.2..3.15 und weisser Laborcontainer bis x 6.6, y 0..2.75, auf Stelzen. Freie Flaeche x -5..8, y -2.2..-14 (Schnee, z hoechstens +-.05; genaue Hoehe: hoehe(x, y)).
Gelbe Doppeltuer (Engine): (5.6, -5.2, 0), Blick -90, 1.86 breit; davor drei Leute mit Klemmbrett (4.5 / 5.6 / 6.7, -6.8). Klasse: Zweierreihen in (-5..2, -5..-10); im Kreis laufen: Mitte (-.5, -8), Radius 2.6.
Meer links hinten ab y 27 mit Eisbergen, rechts Gletscher, vorn (Gegenblick) weisse Weite mit fernen Gipfeln. Schneetreiben, Atem, Pfeife: macht die Engine."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_ahilfe import *
from mathutils import noise as mn

reset(13)
Z0, WZ = .40, -2.2
RISSE = [[(-13, -3.4), (-10.6, -4.3), (-8.2, -7.6), (-6.4, -9.2), (-6.0, -12.2), (-3.6, -14.6)], [(-8.2, -7.6), (-9.6, -9.9), (-9.2, -12.6)], [(8.4, -14.5), (8.9, -11.0), (10.6, -8.4), (13.5, -7.6)], [(8.9, -11.0), (7.4, -12.2)], [(-9.5, 9), (-7.6, 6.6), (-8.8, 4.8)], [(12, -1.0), (15, -3.2), (16.4, -6.2)]]


def abstand(x, y, P):
    """Abstand zu einem Linienzug (etwas zittrig)."""
    x = x + .22 * rau(x * 1.6, y * 1.6, 70); y = y + .22 * rau(x * 1.6, y * 1.6, 71); d = np.full(np.shape(x), 1e9)
    for (a, b), (c, e) in zip(P, P[1:]):
        t = np.clip(((x - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2), 0, 1); d = np.minimum(d, np.hypot(x - a - t * (c - a), y - b - t * (e - b)))
    return d


def kueste(x):
    x = np.asarray(x, float)
    return 27 + 6 * rau(x / 22, 0 * x, 41) + 2.2 * rau(x / 6, 0 * x, 42) + .9 * rau(x / 1.7, 0 * x, 43) + 95 * sm(14, 60, x) + 26 * sm(-20, -90, x)


def hoehe(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); r = np.hypot(x - 1.5, y + 3)
    z = .22 * fbm(x / 14, y / 9, 44, 3) * sm(9, 26, r) + 1.5 * np.maximum(0, rau(x / 40, y / 40, 47)) * sm(20, 60, r)
    d, q = x * .9 + y * .45, x * -.45 + y * .9                           # Windgangeln (Sastrugi), quer zum Wind
    kamm = np.maximum(0, rau(d / 2.6, q / .62, 48)); z = z + kamm * (.055 + .09 * sm(6, 13, r)) + .02 * fbm(x / 1.1, y / .8, 49, 2)
    for cx, cy, a, b, h in ((-3.9, 1.2, 1.1, 1.9, .55), (7.6, 1.6, 1.4, 2.0, .6), (1.6, 3.4, 5.4, .9, .55), (-2.4, -.25, .8, .5, .22), (3.6, -.2, 1.8, .45, .2), (-7.5, 3.5, 2.6, 1.2, .8), (12.5, 2.5, 2.8, 1.5, .9), (9.5, -1.6, 1.4, .7, .28)):
        z = z + h * np.exp(-((x - cx) / a) ** 2 - ((y - cy) / b) ** 2)
    for P in RISSE:
        t = abstand(x, y, P); z = z - .22 * (1 - sm(.03, .15, t)) + .03 * np.exp(-((t - .26) / .1) ** 2)
    z = z + 24 * sm(70, 330, r) * np.maximum(0, .45 + .8 * rau(x / 130, y / 130, 50)) * (1 - sm(20, 60, y))
    k = kueste(x); return np.where(y > k, np.maximum(-6, z - 9 * sm(0, .5, y - k)), z)


def eisfarbe(x, y, z):
    c = misch(hexf('#f4f8fc'), hexf('#d3e4f3'), np.clip(.45 + .8 * fbm(x / 6, y / 3.5, 51, 3), 0, 1))
    blau = sm(.28, .55, rau(x / 7., y / 4.5, 52) + .25 * rau(x / 1.6, y / 1.6, 53)) * sm(4, 8, np.hypot(x - 1.5, y + 4)) * (1 - sm(40, 70, np.hypot(x, y)))
    c = misch(c, hexf('#93cfe8'), blau * .8)
    for P in RISSE:
        t = abstand(x, y, P); c = misch(c, hexf('#2f93bd'), (1 - sm(.03, .13, t)) * .95); c = misch(c, hexf('#a5dcee'), np.exp(-((t - .16) / .09) ** 2) * .5)
    return misch(c, hexf('#7cc8e2'), sm(.4, 1.8, -z))


gelaende(hoehe, punktfarbe(.72, .04, 2, bump=.3, bscale=8, spec=.14), eisfarbe, (0, -6), 700, 330, 760, .12)
H_ = lambda x, y: float(hoehe(np.array([x]), np.array([y]))[0])

# ---------- Eiskante, Meer, Schollen ----------
KANTE = mat('#8fd6ea', .3, noise=.25, color2='#d7f2f8', noise_scale=.8, emit=.10)
SN = mat('#f3f8fd', .8, noise=.06, color2='#dcebf6', noise_scale=.5, bump=.15)
X = np.concatenate([np.arange(-150, -30, 1.6), np.arange(-30, 40, .45), np.arange(40, 170, 1.6)]); V, F, n = [], [], 7
for i, (x, y) in enumerate(zip(X, kueste(X))):
    top = H_(x, y - .3)
    for j in range(n + 1):
        t = j / n; V.append((x + .35 * float(rau(x / 1.2, j * 1.3, 60)), y + .15 + .9 * t + .55 * float(rau(x / 1.5, j * .9, 61)) * math.sin(t * 3.14), top + (WZ - .3 - top) * t))
    if i:
        F += [((i - 1) * (n + 1) + j, (i - 1) * (n + 1) + j + 1, i * (n + 1) + j + 1, i * (n + 1) + j) for j in range(n)]
netz(V, F, KANTE)
gelaende(lambda x, y: WZ + .08 * fbm(x / 3, y / 2, 62, 3), punktfarbe(.12, .12, .3, bump=.3, bscale=1.4, spec=.6), lambda x, y, z: misch(hexf('#1f6c94'), hexf('#123f6b'), sm(30, 260, np.hypot(x, y))), (-15, 70), 1500, 130, 300, 1.0, name='meer')
r = random.Random(5)
for _ in range(170):
    x = r.uniform(-95, 40); y = float(kueste(np.array([x]))[0]) + 2 + r.random() ** 2 * 70
    if x > 14 and y > 60:
        continue
    k, s = r.randint(6, 9), r.uniform(.4, 1.3) + (y - 30) * .035 * r.random()
    prism([(math.cos(q / k * 6.283 + r.uniform(-.2, .2)) * s * r.uniform(.75, 1.15), math.sin(q / k * 6.283) * s * r.uniform(.6, 1)) for q in range(k)], .3 + s * .06, SN if r.random() < .75 else KANTE, (x, y, WZ + .08), (90, 0, 0), .04)


def bergmat():
    k = Knoten('berg'); g = k.n('NewGeometry'); s = k.n('SeparateXYZ'); k.l(g.outputs['True Normal'], s.inputs[0]); p = k.n('SeparateXYZ'); k.l(g.outputs['Position'], p.inputs[0])
    fl = k.rampe(k.rauschen(.12, 5, (1, 1, 3.2)), (.3, '#8fd2e8'), (.5, '#c3e6f3'), (.7, '#eaf6fc')); c = k.mix(k.rampe(s.outputs[2], (.35, 0.), (.6, 1.)), fl, rgb('#f6fbff'))
    u = k.n('MapRange'); k.l(p.outputs[2], u.inputs[0])
    for i, v in enumerate((WZ, WZ + 1.6, .85, 0.)):
        u.inputs[i + 1].default_value = v
    k.l(k.mix(u.outputs[0], c, rgb('#4fb6d6')), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .6; return k.m


BERG = bergmat()


def eisberg(x, y, w, h, seed, tafel=False):
    """Kantiger Eisberg: verrauschter Block, oben Schnee, Flanken tuerkis bis weiss."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1); of = Vector((seed * 3.1, seed, 7))
    for v in bm.verts:
        c = v.co.copy(); a = math.atan2(c.y, c.x)
        k = 1 + .30 * mn.cell(Vector((math.cos(a) * 1.6, math.sin(a) * 1.6, c.z * 1.2)) + of) + .22 * mn.noise(c * 1.7 + of)
        g = 1 if c.z < 0 or tafel else .55 + 1.05 * max(0, mn.noise(Vector((c.x * 1.3, c.y * 1.3, 0)) + of) + .35)
        zz = c.z * .2 if c.z < 0 else min(c.z, .55) / .55 if tafel else c.z ** .9
        v.co = Vector((c.x * w / 2 * k, c.y * w * .36 * k, zz * h * g))
    me = bpy.data.meshes.new('berg'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('berg', me); o.location = (x, y, WZ); o.rotation_euler.z = random.Random(seed).uniform(0, 3); bpy.context.scene.collection.objects.link(o); me.materials.append(BERG)


for i, (x, y, w, h, t) in enumerate(((-34, 72, 24, 12, 0), (-8, 96, 30, 17, 0), (-62, 118, 44, 15, 1), (18, 150, 40, 24, 0), (-26, 190, 60, 20, 1), (-100, 180, 50, 30, 0), (44, 230, 70, 30, 0), (-60, 280, 80, 36, 0), (-130, 90, 34, 16, 1), (4, 330, 110, 30, 1), (-19, 52, 7, 3.2, 0), (-48, 60, 9, 4, 0), (78, 86, 60, 30, 0), (110, 130, 70, 38, 0), (150, 60, 80, 44, 0), (98, 40, 40, 20, 0))):
    eisberg(x, y, w, h, i + 3, bool(t))
k = Knoten('fels'); g = k.n('NewGeometry'); s_ = k.n('SeparateXYZ'); k.l(g.outputs['True Normal'], s_.inputs[0]); k.l(k.rampe(k.r('ADD', s_.outputs[2], k.r('MULTIPLY', k.rauschen(.02, 5), .5)), (.86, '#6f86a8'), (1.0, '#e9f2fb')), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .9; FELS = k.m
for a, d, w, h, sd in ((-62, 520, 150, 62, 1), (-88, 600, 190, 86, 2), (-112, 540, 150, 58, 3), (-136, 600, 200, 80, 4), (-34, 560, 180, 74, 5), (-8, 520, 170, 80, 6), (-160, 560, 170, 60, 7), (178, 600, 190, 76, 8), (16, 560, 180, 90, 9), (34, 600, 170, 70, 10)):     # ferne Gipfel ringsum an Land
    n = 46; V = []
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n * 2 - 1, j / n * 2 - 1; e = max(0, 1 - math.hypot(u, v)); z = e ** 1.15 * (2 - 1.8 * abs(mn.noise(Vector((u * 2.6 + sd * 5, v * 2.6, sd))))) - .45 * e + .3 * e * mn.noise(Vector((u * 7, v * 7 + sd, 3))); V.append((u * w, v * w * .5, max(-.05, z) * h * .8))
    o = netz(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], FELS); o.location = (math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, -4); o.rotation_euler.z = math.radians(a + 90)

# ---------- Station ----------
OR, OR2, WS, GR = lack('#f0742a', '#c9551f', .2, .45, 0, 1.4), lack('#e2631f', '#b84c1c', .2, .5, 0, 1.4), lack('#f3f1ea', '#c9b8a2', .2, .5, 0, 2.), lack('#8e98a6', '#6c7683', .3, .45, .5, 3.)
GB, BL_, CR, ZIN = mat('#ffcf3a', .45), mat('#24406b', .6), mat('#fff6e8', .6), mat('#9aa4b2', .35, .7)


def container(x0, x1, y0, y1, z0, h, m, loecher=(), rippe=.2):
    """Wellcontainer: Rahmen und Sicken; loecher auf der Vorderseite (x0, x1, z0, z1)."""
    f = .11; L = [(x, y, z0, f, f, h) for x in (x0 + f / 2, x1 - f / 2) for y in (y0 + f / 2, y1 - f / 2)]
    for y in (y0 + f / 2, y1 - f / 2):
        L += [((x0 + x1) / 2, y, z0 - .001, x1 - x0 + .004, f + .004, .14), ((x0 + x1) / 2, y, z0 + h - .13, x1 - x0 + .004, f + .004, .135)]
    for x in (x0 + f / 2, x1 - f / 2):
        L += [(x, (y0 + y1) / 2, z0 + .001, f + .008, y1 - y0 - .01, .138), (x, (y0 + y1) / 2, z0 + h - .131, f + .008, y1 - y0 - .01, .134)]
    kisten(L, m, .012); S0 = []
    X = sorted({x0 + f, x1 - f} | {v for l in loecher for v in l[:2]})
    for a, b in zip(X, X[1:]):
        S = [(z0 + .13, z0 + h - .13)]
        for l in loecher:
            if l[0] <= (a + b) / 2 <= l[1]:
                S = [t for s0, s1 in S for t in ((s0, min(s1, l[2])), (max(s0, l[3]), s1)) if t[1] - t[0] > .01]
        for s0, s1 in S:
            box((a + b) / 2, y0 + .085, s0, b - a, .06, s1 - s0, m, 0); n = max(1, int((b - a) / rippe)); S0 += [(a + (k + .5) * (b - a) / n, y0 + .05, s0, (b - a) / n * .52, .05, s1 - s0) for k in range(n)]
    for x, s in ((x0, 1), (x1, -1)):
        box(x + s * .085, (y0 + y1) / 2, z0 + .13, .06, y1 - y0 - 2 * f, h - .26, m, 0); n = int((y1 - y0) / rippe); S0 += [(x + s * .05, y0 + f + (k + .5) * (y1 - y0 - 2 * f) / n, z0 + .13, .05, (y1 - y0 - 2 * f) / n * .52, h - .26) for k in range(n)]
    box((x0 + x1) / 2, y1 - .085, z0 + .13, x1 - x0 - 2 * f, .06, h - .26, m, 0); n = int((x1 - x0) / rippe); S0 += [(x0 + f + (k + .5) * (x1 - x0 - 2 * f) / n, y1 - .05, z0 + .13, (x1 - x0) / n * .5, .05, h - .26) for k in range(n)]
    kisten(S0, m, .018); box((x0 + x1) / 2, (y0 + y1) / 2, z0 + h - .04, x1 - x0 - .1, y1 - y0 - .1, .06, m, 0); box((x0 + x1) / 2, (y0 + y1) / 2, z0 + .02, x1 - x0 - .1, y1 - y0 - .1, .06, m, 0)


FX = ((-2.55, -1.35), (1.45, 2.65)); ZH = 2.75
container(-3.2, 3.15, 0, 2.6, Z0 - .13, ZH, OR, [(-.5, .5, 0, Z0 + TH)] + [(a, b, 1.45, 2.25) for a, b in FX])
container(3.3, 6.6, .25, 2.75, Z0 - .13, 2.55, WS, [(4.35, 5.55, 1.45, 2.2)])
box(3.22, 1.4, Z0, .3, 2.0, 2.3, GR, .02); box(0, .075, Z0 - .13, 1.0, .1, .125, GR, 0)
dunkelraum(-.95, .95, .12, 1.7, Z0, Z0 + 2.2, '#5a6270', '#26303f')
for s in (-1, 1):
    box(s * .56, -.01, Z0, .1, .05, 2.07, WS, .012)
box(0, -.012, Z0 + TH, 1.22, .055, .1, WS, .012)
for a, b, y in ((*FX[0], 0), (*FX[1], 0), (4.35, 5.55, .25)):            # Fenster mit runden Ecken, warmes Licht
    x, w, z0, h = (a + b) / 2, b - a, 1.45, .8 if y == 0 else .75
    box(x, y + .13, z0 - .02, w + .02, .02, h + .04, mat('#ffcf7a', emit=1.15), 0)
    for q, c in ((-.33, '#c98a4a'), (.05, '#8a5a3a'), (.36, '#4f7f78')):
        box(x + q * w, y + .115, z0, .16 * w, .02, h * (.35 + .3 * abs(q)), mat(c, .9), .01)
    box(x, y + .112, z0 + h * .62, w, .015, .03, mat('#a8743f', .9), 0)
    for s in (-1, 1):
        box(x + s * w / 2, y + .03, z0 - .06, .1, .1, h + .12, WS, .03)
    box(x, y + .03, z0 - .07, w + .11, .106, .1, WS, .03); box(x, y + .03, z0 + h - .03, w + .11, .106, .1, WS, .03); box(x, y + .035, z0, .045, .07, h, WS, .01)
    ball(x, y - .02, z0 + .03, .5, SN, (w * .95, .1, .07), lumpy=.15, sub=3)
box(-2.08, -.004, 2.52, 2.0, .012, .3, CR, .01); text('POLARSTATION', -2.08, -.014, 2.672, .235, BL_, extrude=.003)
box(4.95, .243, 2.42, 1.7, .012, .24, mat('#f0742a', .6), .01); text('LABOR', 4.95, .233, 2.54, .19, CR, extrude=.003)
ST = lack('#5d6878', '#8a5a40', .35, .5, .3)
for x in (-3.0, -1.5, .9, 2.95, 3.5, 6.4):
    for y in (.15, 2.45):
        z = H_(x, y); cyl(x, y, z - .3, .055, Z0 - .13 - z + .3, ST, seg=16); cyl(x, y, z - .02, .15, .04, ST, seg=20)


def rost(x0, x1, y0, y1, z):
    L = [((x0 + x1) / 2, y, z - .06, x1 - x0, .04, .06) for y in (y0 + .02, y1 - .02)] + [(x, (y0 + y1) / 2, z - .061, .04, y1 - y0 - .01, .058) for x in (x0 + .02, x1 - .02)]
    n = int((x1 - x0) / .055); L += [(x0 + (i + .5) * (x1 - x0) / n, (y0 + y1) / 2, z - .035, .014, y1 - y0 - .06, .034) for i in range(n)] + [((x0 + x1) / 2, y0 + (i + .5) * (y1 - y0) / 4, z - .042, x1 - x0 - .06, .012, .03) for i in range(4)]
    kisten(L, GR, 0); box((x0 + x1) / 2, (y0 + y1) / 2, z - .078, x1 - x0 - .02, y1 - y0 - .02, .02, mat('#5c6675', .8), 0); box((x0 + x1) / 2, y0 - .008, z - .05, x1 - x0, .012, .048, GB, 0)
    for _ in range(int((x1 - x0) * 5)):                                 # festgetretene Schneereste
        ball(random.uniform(x0, x1), random.choice((y0 + .05, y1 - .06)) + random.uniform(-.04, .04), z + .002, random.uniform(.04, .1), SN, (1.3, .8, .22), lumpy=.3, sub=2)


rost(-1.0, 1.0, -1.15, -.04, Z0); rost(-.72, .72, -1.45, -1.16, .27); rost(-.72, .72, -1.75, -1.46, .135)
for s in (-1, 1):
    tube([(s * .97, -.05, Z0 + .95), (s * .97, -1.1, Z0 + .95), (s * .78, -1.78, .95), (s * .78, -1.82, 0)], .022, GB); tube([(s * .97, -.05, Z0 + .5), (s * .97, -1.1, Z0 + .5)], .014, GB)
    for y in (-.06, -1.1):
        tube([(s * .97, y, -.1), (s * .97, y, Z0 + .95)], .022, GB)
tube([(0, .02, 2.72), (0, -.22, 2.78)], .018, GR); cyl(0, -.24, 2.66, .11, .1, GR, r2=.05); ball(0, -.24, 2.665, .06, mat('#ffe2a0', emit=3), sub=3)
box(.82, -.02, 1.55, .16, .03, .5, CR, .02); cyl(.82, -.045, 1.62, .012, .13, mat('#2f6fc0', .4)); ball(.82, -.045, 1.62, .026, mat('#2f6fc0', .4), sub=3); text('-31', .82, -.042, 1.93, .1, BL_, extrude=.002)
box(-.84, -.02, 1.75, .3, .02, .2, BL_, .02); text('TÜR ZU!', -.84, -.034, 1.885, .078, CR, extrude=.002); text('Es zieht.', -.84, -.034, 1.805, .052, CR, extrude=.002)


def schaufel(c='#e2503c'):
    tube([(0, 0, .3), (0, 0, 1.25)], .016, holz('#c9a26e', '#94714c')); box(0, 0, 0, .32, .03, .36, mat(c, .5), .012); box(0, 0, 1.22, .13, .035, .035, mat(c, .5), .012)


gruppe(schaufel, 1.18, -.12, .02, 10, neig=(-7, 4)); gruppe(lambda: schaufel('#3f86c9'), 1.5, -.1, .02, -14, neig=(-8, -5))


def schneehaube(x0, x1, y0, y1, z, h=.2):
    n, k = 46, 14; V = []
    for j in range(k + 1):
        for i in range(n + 1):
            u, v = i / n, j / k; e = min(1, 6 * min(u, 1 - u, v * .5, (1 - v) * .5)); V.append((x0 + (x1 - x0) * u, y0 + (y1 - y0) * v - .06 * (.5 + float(rau(u * 9, 2, 67))) * (v == 0), z + h * (e ** .4) * (.75 + .6 * float(rau(u * 7, v * 3, 66))) - .02))
    netz(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)], SN, True)


ZD = Z0 - .13 + ZH
schneehaube(-3.28, 3.22, -.07, 2.68, ZD + .01, .22); schneehaube(3.24, 6.67, .18, 2.82, Z0 + 2.43, .2)
r2 = random.Random(8)
for x0, x1, y, z in ((-3.1, 3.1, -.05, ZD), (3.4, 6.5, .2, Z0 + 2.42), (-1.0, 1.0, -1.16, .34)):
    x = x0
    while x < x1:                                                       # Eiszapfen
        l = r2.uniform(.05, .26) if z > 1 else r2.uniform(.04, .12); cyl(x, y, z - l, .003, l, mat('#cfeaf6', .1, emit=.08), r2=.016, seg=8); x += r2.uniform(.06, .32)
WM = mat('#f3f1ea', .5)


def schuessel():
    n = 26; V, F = [], []
    for j in range(8):
        q = j / 7; V += [(math.cos(i / n * 6.283) * .72 * q, -.26 * q * q, math.sin(i / n * 6.283) * .72 * q) for i in range(n)]
        if j:
            F += [((j - 1) * n + i, (j - 1) * n + (i + 1) % n, j * n + (i + 1) % n, j * n + i) for i in range(n)]
    netz(V, F, WM, True).modifiers.new('s', 'SOLIDIFY').thickness = .02
    rohre([[(math.cos(a) * .68, -.24, math.sin(a) * .68), (0, -.72, 0)] for a in (.5, 2.59, 4.69)], .012, GR); ball(0, -.74, 0, .07, mat('#f0742a', .5), sub=3)


def solar():
    box(0, 0, 0, 1.05, .04, .7, ZIN, .01); box(0, -.022, .03, .99, .01, .64, mat('#1f3a68', .12, noise=.2, noise_scale=3, color2='#2f5690'), 0)
    kisten([(-.5 + i * .167, -.029, .03, .008, .004, .64) for i in range(1, 6)] + [(0, -.0285, .03 + i * .213, .99, .004, .008) for i in (1, 2)], ZIN, 0)


gruppe(schuessel, 1.9, 1.5, ZD + .95, 32, neig=(-28, 0)); tube([(1.9, 1.55, ZD), (1.9, 1.55, ZD + .95)], .05, GR)
for x, y, z in ((-2.3, .9, ZD + .2), (-1.15, .9, ZD + .2), (4.6, 1.2, Z0 + 2.6)):
    gruppe(solar, x, y, z, 0, neig=(-38, 0))
cyl(.2, 1.9, ZD, .13, .5, GR, seg=20); cyl(.2, 1.9, ZD + .5, .2, .09, GR, r2=.05); ball(.2, 1.9, ZD + .6, .2, SN, (1, 1, .4), sub=3)


def mast(h=7.2):
    m, w = lack('#e2503c', '#b83c2e', .2), lack('#f3f1ea', '#c9b8a2', .2); E = [(math.cos(a) * .19, math.sin(a) * .19) for a in (0, 2.094, 4.189)]; n = 16; L = [[], []]
    for k in range(n):
        z0, z1 = k * h / n, (k + 1) * h / n
        for i in range(3):
            a, b = E[i], E[(i + 1) % 3]; L[(k // 4) % 2] += [[(*a, z0), (*a, z1)], [(*a, z0), (*b, z1)], [(*a, z1), (*b, z1)]]
    rohre(L[0], .016, m); rohre(L[1], .016, w); tube([(0, 0, h), (0, 0, h + 1.7)], .014, ZIN); rohre([[(-l / 2, 0, h + .3 + k * .35), (l / 2, 0, h + .3 + k * .35)] for k, l in enumerate((1.2, .95, .7))], .012, ZIN)
    ball(0, 0, h + .02, .07, mat('#ff4a3a', emit=2.5), sub=3); rohre([[(0, 0, h * .8), (math.cos(a) * 3.4, math.sin(a) * 3.4, 0)] for a in (.6, 2.7, 4.8)], .007, '#5d6878')


def kuppel():
    cyl(0, 0, 0, 1.35, 1.1, OR2, bevel=.03, seg=40); cyl(0, 0, 1.08, 1.42, .1, WS, bevel=.02, seg=40)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.5); me = bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free(); me.materials.append(mat('#f6fafd', .5)); o = bpy.data.objects.new('k', me); o.location = (0, 0, 2.05); bpy.context.scene.collection.objects.link(o)
    b = o.copy(); b.data = me.copy(); b.data.materials.clear(); b.data.materials.append(mat('#b9c9da', .6)); b.scale = (1.005,) * 3; q = b.modifiers.new('w', 'WIREFRAME'); q.thickness = .035; bpy.context.scene.collection.objects.link(b)


def windrad(h=4.4):
    tube([(0, 0, -.2), (0, 0, h)], .045, WM); ball(0, .06, h + .05, .13, mat('#f0742a', .5), (.8, 1.9, .8), sub=3)
    if os.environ.get('E11_ROTOR') != '0':
        for k in range(3):
            a = k * 2.094 + .5; V = [(math.cos(a) * r_ - math.sin(a) * w, -.14 + dy, h + .05 + math.sin(a) * r_ + math.cos(a) * w) for r_, w0 in ((.1, .035), (.35, .075), (.95, .02)) for w, dy in ((-w0, .02), (w0, -.02))]
            netz(V, [(0, 2, 3, 1), (2, 4, 5, 3)], WM, True).modifiers.new('s', 'SOLIDIFY').thickness = .015
    ball(0, -.15, h + .05, .07, mat('#f0742a', .5), sub=3)


gruppe(mast, 8.8, 3.6, H_(8.8, 3.6), 10); gruppe(kuppel, 9.3, 7.4, H_(9.3, 7.4) - .1, 0, 1.15); gruppe(windrad, -5.3, 2.6, H_(-5.3, 2.6), 18)

# ---------- Fahnen, Faesser, Kisten, Wegweiser ----------
FC = ('#e2503c', '#3f86c9', '#ffcf3a', '#59b38a', '#f0742a', '#8a5fc8', '#fff6e4')
for i in range(7):                                                      # Fahnenreihe rechts neben der freien Flaeche, Wind von links
    x, y = 8.7 + i * .85, -2.6 + i * .32; z = H_(x, y); tube([(x, y, z - .2), (x, y, z + 3.1)], .026, WM); ball(x, y, z + 3.12, .045, GB, sub=3); fahne(x + .02, y, z + 2.98, .8, .5, FC[i], 24 + 5 * math.sin(i * 2), .09 + .03 * math.sin(i), FC[(i + 3) % 7] if i % 2 else None)
for i in range(9):                                                      # Bambusstangen mit Faehnchen
    for x, y in ((-6.5 - i * 2.6, 5 + i * 1.9), (-3 - i * 1.5, -15 - i * 6)):
        z = H_(x, y); tube([(x, y, z - .2), (x + .05, y, z + 1.3)], .014, '#d9b87a'); fahne(x + .05, y, z + 1.2, .34, .22, '#e2503c', 24, .05, dreieck=True)
for x, y, c in ((-4.1, -.6, '#e2503c'), (-4.75, -.35, '#3f7fb8'), (-4.45, .25, '#e2503c'), (-5.1, .3, '#ffcf3a')):
    fass(x, y, H_(x, y) - .05, c, rost=.35); ball(x, y, H_(x, y) + .84, .27, SN, (1, 1, .28), lumpy=.1, sub=3)
fass(-5.75, -.75, H_(-5.75, -.75) - .08, '#3f7fb8', liegt=70, rost=.4)


def alukiste(c, w=.8, d=.55, h=.5, t=None):
    box(0, 0, 0, w, d, h, lack(c, '#8a8f98', .2, .45, .2), .025); box(0, 0, h - .1, w + .02, d + .02, .035, GR, .008)
    kisten([(s * (w / 2 - .03), q * (d / 2 - .03), -.002, .075, .075, h + .01) for s in (-1, 1) for q in (-1, 1)] + [(s * w * .27, -d / 2 - .014, h - .16, .06, .03, .11) for s in (-1, 1)], GR, .01)
    if t:
        text(t, 0, -d / 2 - .006, h * .42, .12, BL_, extrude=.002)


gruppe(lambda: alukiste('#c9d2db', t='PROBEN'), 2.35, -.6, H_(2.35, -.6) - .02, 6); gruppe(lambda: alukiste('#f0742a', .7, .5, .42, 'TEE'), 2.4, -.58, H_(2.35, -.6) + .48, -5); gruppe(lambda: alukiste('#ffcf3a', .9, .6, .55, 'SCHNEE'), 3.45, -.55, H_(3.45, -.55) - .04, -10)
ball(3.45, -.55, H_(3.45, -.55) + .52, .4, SN, (1.05, .68, .2), lumpy=.1, sub=3)


def wegweiser():
    kisten([(0, 0, -.3, .11, .11, 3.1)], holz('#c9a57a', '#97754f', 'z', alt=.5), .012); ball(0, 0, 2.82, .11, SN, (1, 1, .5), sub=3)
    for k, (t, c, w) in enumerate((('SÜDPOL 1.270 km', '#ffcf3a', 14), ('BAGGERSEE 13.980 km', '#fff6e4', -12), ('KLO: IN DER STATION', '#59b38a', 10))):
        def brett():
            l = .082 * len(t) + .3; s = 1 if k % 2 == 0 else -1; P = [(0, 0), (l, 0), (l + .12, .11), (l, .22), (0, .22)]
            prism([(s * a, b) for a, b in P][::s], .03, mat(c, .75, noise=.12), (-.12 * s, 0, 0), bevel=.006); text(t, s * (l / 2 - .1), -.02, .112, .125, BL_, extrude=.002)
        gruppe(brett, 0, -.075, 2.38 - k * .33, w)


gruppe(wegweiser, -4.7, -2.7, H_(-4.7, -2.7), 4)


# ---------- Schneemobil, Schlitten ----------
def schneemobil():
    """Laengs +x = vorn, 2.7 m lang."""
    rt, sw = lack('#ffcf3a', '#c98a2a', .15, .3), mat('#23262f', .75); P = []; R_, L_ = .15, 1.45; w = 2 * L_ + 2 * math.pi * R_; N = 52
    for i in range(N):                                                  # Raupe
        s = i / N * w
        if s < L_: P.append((-1.15 + s, .02))
        elif s < L_ + math.pi * R_: a = (s - L_) / R_; P.append((-1.15 + L_ + math.sin(a) * R_, .17 - math.cos(a) * R_))
        elif s < 2 * L_ + math.pi * R_: P.append((-1.15 + L_ - (s - L_ - math.pi * R_), .32))
        else: a = (s - 2 * L_ - math.pi * R_) / R_; P.append((-1.15 - math.sin(a) * R_, .17 + math.cos(a) * R_))
    netz([q for x, z in P for q in ((x, -.2, z), (x, .2, z))], [(2 * i, 2 * i + 1, 2 * ((i + 1) % N) + 1, 2 * ((i + 1) % N)) for i in range(N)], sw).modifiers.new('s', 'SOLIDIFY').thickness = .03
    kisten([(x, 0, z - .012, .025, .42, .024) for x, z in P[::2]], sw, .004)
    for x in (-1.1, -.7, -.3, .15):
        for s in (-1, 1):
            cyl(x, s * .1, .15, .1, .04, ZIN, rot=(90, 0, 0), seg=20)

    def huelle(S, m):                                                   # Querschnitte (x, breite, z0, z1)
        k = 12; V = [(x, math.copysign(abs(math.cos(i / k * 6.2832)) ** .6, math.cos(i / k * 6.2832)) * b, (z0 + z1) / 2 + math.copysign(abs(math.sin(i / k * 6.2832)) ** .6, math.sin(i / k * 6.2832)) * (z1 - z0) / 2) for x, b, z0, z1 in S for i in range(k)]
        F = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(S) - 1) for i in range(k)] + [tuple(range(k))[::-1], tuple(range((len(S) - 1) * k, len(S) * k))]
        q = netz(V, F, m, True).modifiers.new('u', 'SUBSURF'); q.levels = q.render_levels = 1
    huelle([(.0, .3, .3, .78), (.25, .38, .24, .92), (.6, .42, .22, .88), (.95, .36, .24, .68), (1.22, .2, .28, .48)], rt); huelle([(-1.28, .2, .36, .58), (-1.1, .24, .34, .64), (-.5, .24, .36, .74), (.05, .2, .4, .78)], sw); huelle([(-1.36, .27, .3, .4), (-1.0, .3, .3, .42), (-.2, .3, .28, .42), (.1, .32, .26, .42)], rt)
    V = [(.42 - .22 * v, u * .3 * (1 - .25 * v), .86 + .42 * v - .06 * abs(u)) for v in np.linspace(0, 1, 5) for u in np.linspace(-1, 1, 7)]
    netz(V, [(j * 7 + i, j * 7 + i + 1, j * 7 + i + 8, j * 7 + i + 7) for j in range(4) for i in range(6)], mat('#bfe0f2', .08, emit=.1), True).modifiers.new('s', 'SOLIDIFY').thickness = .012
    tube([(.05, -.36, .98), (.08, -.2, 1.0), (.2, 0, .94), (.08, .2, 1.0), (.05, .36, .98)], .018, sw); RT = mat('#e2503c', .4)
    for s in (-1, 1):
        tube([(.06, s * .27, .985), (.05, s * .37, .975)], .026, mat('#e2503c', .8)); ball(1.02, s * .16, .56, .075, mat('#fff6d8', .2, emit=1.2), (.6, 1, .8), sub=3)
        tube([(.72, s * .3, .36), (.8, s * .44, .1)], .024, ZIN); tube([(.5, s * .3, .3), (.78, s * .44, .12)], .016, ZIN); tube([(.3, s * .44, .035), (.9, s * .44, .035), (1.15, s * .44, .07), (1.32, s * .44, .2)], .03, RT); box(.75, s * .44, .02, .9, .13, .025, RT, .01)
        box(-.3, s * .28, .24, .9, .12, .03, sw, .01); box(.62, s * .425, .5, .5, .01, .1, RT, 0).rotation_euler.y = .1
    box(-1.32, 0, .6, .04, .34, .06, mat('#ff4a3a', emit=.8), .01); box(-1.2, 0, .62, .3, .36, .03, ZIN, .01); ball(-.6, 0, .74, .24, SN, (1.6, .8, .16), lumpy=.15, sub=3)


gruppe(schneemobil, -6.3, -4.2, H_(-6.3, -4.2), -28)


def schlitten():
    h = holz('#d9b07a', '#b0824c', 'x')
    for s in (-1, 1):
        tube([(-1.0, s * .32, .02), (.8, s * .32, .02), (1.05, s * .32, .1), (1.15, s * .32, .28)], .025, h); kisten([(x, s * .32, .02, .05, .04, .22) for x in (-.8, -.1, .6)], h, .005)
    kisten([(-.95 + k * .19, 0, .24, .15, .78, .025) for k in range(10)], holz('#d9b07a', '#b0824c', 'y'), .005)
    box(-.45, 0, .265, .8, .6, .36, mat('#3f7fb8', .95, noise=.2, bump=.4, noise_scale=9), .06); box(.4, .03, .265, .55, .5, .28, mat('#e2503c', .95, noise=.2, bump=.4, noise_scale=9), .07); rohre([[(x, -.36, .26), (x, -.3, z), (x, .3, z), (x, .36, .26)] for x, z in ((-.7, .64), (-.2, .64), (.4, .56))], .012, '#fff3dc')


gruppe(schlitten, -8.6, -2.95, H_(-8.6, -2.95), -28); tube([(-7.55, -3.5, .2), (-7.3, -3.6, .08), (-7.45, -3.62, .34)], .014, '#2f3a4c')

# ---------- Eisbloecke, Kruemel ----------
EIS = mat('#8fd6ea', .12, noise=.2, color2='#d2f1f8', noise_scale=1.2, emit=.10); q = random.Random(12)


def block(x, y, s, m, sd):
    w = random.Random(sd); o = box(x, y, H_(x, y) - s * .25, s * w.uniform(1, 1.7), s * w.uniform(.7, 1.1), s * w.uniform(.7, 1.15), m, s * .06, w.uniform(0, 90), 2); o.rotation_euler.x, o.rotation_euler.y = w.uniform(-.4, .4), w.uniform(-.4, .4)


for i in range(46):
    a, d = q.uniform(0, 6.28), q.uniform(13, 27); x, y = 1 + math.cos(a) * d * 1.15, -3 + math.sin(a) * d
    if y < 24 and not (abs(x) < 7 and -15 < y < -2) and not (y < -11 and abs(x) < 13) and not (9.5 < x < 14 and -10 < y < -1):
        block(x, y, q.uniform(.25, 1.1), EIS if i % 3 else SN, i)
for x, y, s in ((-10.6, 5.2, 1.5), (-11.8, 4.4, .9), (14.5, 5.5, 1.7), (15.8, 4.6, 1.0), (-11.2, -9.4, .6), (-11.8, -8.8, .35)):
    block(x, y, s, EIS, int(x * 10))
from e6_haus_bau import tupfen
tupfen([(x, y, H_(x, y) + .004) for x, y in ((q.uniform(-10, 12), q.uniform(-14, -1.9)) for _ in range(1100))], SN, .024, 1, (1.4, 1, .5), .7)

# ---------- Licht, Nebelschicht dicht ueber dem Eis ----------
S = sonne(-140, 27, 3.7, '#fff0d8', .8)
himmel([(0., '#eef7fd'), (.05, '#d5ebf8'), (.2, '#8cc8ee'), (1, '#2f7fcb')], .56, S, '#fffaf0', 12., .55)
wolken([(100, 640, 128, 15), (64, 640, 92, 12), (138, 620, 80, 11), (-80, 640, 190, 16), (-122, 640, 172, 14)], '#ffffff', .4, .3, 9)
nebel('#e4f1fa', .0042, .2, 26, 24, .30, 1.)

A = {'tuer': (0, 0, Z0), 'du': (.05, -.5, Z0), 'brandt': (1.75, -2.5, 0), 'gelb': (5.6, -5.2, 0), 'pruef1': (4.5, -6.7, 0), 'pruef2': (5.6, -6.9, 0), 'pruef3': (6.7, -6.6, 0), 'klasse': (-1.6, -6.8, 0), 'kreis': (-.5, -8, 0), 'schneemobil': (-6.3, -4.2, 0), 'wegweiser': (-4.7, -2.7, 0)}
A = {k: (v[0], v[1], v[2] or round(H_(v[0], v[1]), 3)) for k, v in A.items()}
camera((4.8, -11.5, 1.7), (.4, 0, 1.75), 26)
render('e11_eis', 't', A)
