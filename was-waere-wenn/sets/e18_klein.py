"""Folge 18 "Schritte": kleine Orte, je Ansicht eine eigene Welt. Meter, x rechts, y nach hinten, z hoch, nach vorn (-y) offen.
f = Flur am Abend | fm = derselbe Flur am Morgen | fn = tiefe Nacht | w = Wohnzimmer am Abend | s = Supermarkt | k = Kirche
g = Garten nebenan, Nacht | l = Fahrerkabine von vorn durch die Scheibe | lh = Laderaum von hinten | a = Ampel an der Strassenecke, Nacht
Schalter fuer vorher= in den Fahrten: haustuer(auf), fernsehen(an), ampel('rot'|'gruen').
Masse, Anker, Fahrten: sets/E18_KLEIN.md. Probe: E11_PROBE=<ordner> E11_EINS=1 python3 sets/e18_klein.py --view f --fahrt alle"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
from e15_klein import *
import bl
CHROM = '#c4ccd6'
klositz = leihen(globals(), 'e11_klein', ['klositz'])['klositz']
ANK = {}


# ================================================================ Helfer
class Haufen:
    """Viel Kleinkram in wenigen Netzen: je Farbe eins."""
    def __init__(self):
        self.d = {}

    def roh(self, V, F_, m, glatt=False):
        v, f, g = self.d.setdefault(m, ([], [], [])); n = len(v)
        v += V; f += [tuple(i + n for i in q) for q in F_]; g += [glatt] * len(F_) if isinstance(glatt, bool) else glatt

    def kiste(self, x, y, z, sx, sy, sz, m, rot=0):
        c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        V = [(x + a * sx / 2 * c - b * sy / 2 * s, y + a * sx / 2 * s + b * sy / 2 * c, z + q * sz) for q in (0, 1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        self.roh(V, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)

    def rund(self, x, y, z, r, h, m, r2=None, n=12):
        r2 = r if r2 is None else r2
        V = [(x + math.cos(i / n * 6.2832) * q, y + math.sin(i / n * 6.2832) * q, w) for q, w in ((r, z), (r2, z + h)) for i in range(n)]
        self.roh(V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n)), tuple(range(n - 1, -1, -1))], m, [True] * n + [False] * 2)

    def fertig(self):
        L = []
        for m, (v, f, g) in self.d.items():
            me = bpy.data.meshes.new('hf'); me.from_pydata(v, [], f); me.polygons.foreach_set('use_smooth', g); L.append(lk(bpy.data.objects.new('hf', me), M(m)))
        self.d = {}
        return L


def leuchte(x, y, z, r, c='#fff0cc', e=3.0, **k):
    o = ball(x, y, z, r, mat(c, .4, emit=e), sub=3, **k); o.visible_shadow = False
    return o


def nachthimmel(k=.5, sonne_=1.6, rot=(52, 0, -28), sterne=130, seed=3):
    """Nacht wie in e18_bach: blau, hell genug fuers Handy."""
    himmelrund([(0, '#7a86d0'), (.12, '#4a5fb8'), (.5, '#2c3f94'), (1, '#223078')], k)
    if sonne_:
        bl._sun(rot, sonne_, '#b9c9ff', 2.5)
    r = random.Random(seed); H_ = []
    for i in range(sterne):
        a, e = r.uniform(.2, 2.94), r.uniform(.12, 1.0); H_.append(ball(math.cos(a) * math.cos(e) * 200, math.sin(a) * math.cos(e) * 200, math.sin(e) * 200, r.uniform(.16, .36), mat('#fff6d8', emit=1.5), sub=1))
    return licht_egal(H_)


WA_, DA_ = ('#f6dfb2', '#e8b9a0', '#cfe0d8', '#f2e6c8', '#d8c8e4', '#f0c98a'), ('#c65a3a', '#7a4a3a', '#5f6f9a')


def haeuser(liste, lit=.6):
    for i, (x, y, rot) in enumerate(liste):
        haus(x, y, rot, 5.6, 5, 4.6, WA_[i % 6], DA_[i % 3], -.05, lit=lit, shutters=(None, '#4a78b8', '#3f7f6a')[i % 3])


def kissen(x, y, z, b, t, h, m, rot=0, kipp=0):
    """Weiches Kissen mit Zipfeln, Mitte (x, y), Unterkante z."""
    n = 16; V, F_ = [], []
    for s in (1, -1):
        for j in range(n + 1):
            for i in range(n + 1):
                u, v = i / n * 2 - 1, j / n * 2 - 1; q = max(0, (1 - u ** 4) * (1 - v ** 4)) ** .5
                V.append((u * b / 2 * (1 - .07 * (1 - abs(v) ** 3) * abs(u) ** 6), v * t / 2 * (1 - .07 * abs(v) ** 6 * (1 - abs(u) ** 3)), h / 2 + s * q * h / 2 + .006 * mn.noise(Vector((u * 3, v * 3, x * 7 + s)))))
    k = (n + 1) ** 2
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i; F_ += [(a, a + 1, a + n + 2, a + n + 1), (k + a, k + a + n + 1, k + a + n + 2, k + a + 1)]
    me = bpy.data.meshes.new('ki'); me.from_pydata(V, [], F_); me.polygons.foreach_set('use_smooth', [True] * len(F_)); o = lk(bpy.data.objects.new('ki', me), m)
    o.location = (x, y, z); o.rotation_euler = (math.radians(kipp), 0, math.radians(rot))
    return o


def decke_ueber(x0, x1, y0, y1, z, ueber, m, falten=.018, seed=1, rand=0.02):
    """Decke, die ueber eine Flaeche (z) gelegt ist und an den Seiten um ueber herunterhaengt."""
    def f(u, v):
        x, y = x0 - ueber[0] + (x1 - x0 + ueber[0] + ueber[1]) * u, y0 - ueber[2] + (y1 - y0 + ueber[2] + ueber[3]) * v
        dx, dy = max(x0 - x, x - x1, 0), max(y0 - y, y - y1, 0); d = max(dx, dy)
        w = mn.noise(Vector((x * 5, y * 5, seed))) * falten + abs(mn.noise(Vector((x * 2.3, y * 9, seed + 4)))) * falten * 2
        fx, fy = (min(dx, .035) * (1 if x > x1 else -1)), (min(dy, .035) * (1 if y > y1 else -1))
        px, py = min(max(x, x0), x1) + fx, min(max(y, y0), y1) + fy
        if d > 0:
            q = .02 * math.sin((x if dy > dx else y) * 26 + seed); px += q * (dx > dy); py += q * (dy >= dx)
        return (px, py, max(rand, z + .012 + max(0, w) - max(0, d - .03)))
    return tuch(f, 60, 44, m)


def wanduhr(x, y, z, r=.17):
    bau(lambda: zifferblatt(r, mat('#b9783f', .5, wood=True)), x, y, z)


def tasse(x, y, z, c='#e8705a'):
    cyl(x, y, z, .038, .085, mat(c, .4), r2=.043, bevel=.006, seg=24); cyl(x, y, z + .078, .037, .004, mat('#5a3420', .3), seg=24); tube([(x + .04, y, z + .068), (x + .068, y, z + .06), (x + .066, y, z + .032), (x + .038, y, z + .02)], .006, mat(c, .4))


def krams(x, y, z, cols, n, b, t, seed=1):
    """Lose Kleinteile auf einer Flaeche."""
    r, H_ = random.Random(seed), Haufen()
    for i in range(n):
        H_.kiste(x + r.uniform(-b, b), y + r.uniform(-t, t), z, r.uniform(.02, .06), r.uniform(.02, .05), r.uniform(.006, .02), r.choice(cols), r.uniform(0, 90))
    H_.fertig()


# ================================================================ Flur
MATR = (-1.1, .7, -1.3, -.5, .18)


def haustuer(auf=0):
    """Schalter: 0 zu, 1 offen, None = gar kein Blatt (dann malt die Engine die Tuer)."""
    zeigen(gruppen('zu'), auf == 0); zeigen(gruppen('auf'), auf == 1)


def fernsehen(an=1):
    zeigen(gruppen('tv_an'), bool(an)); zeigen(gruppen('tv_aus'), not an)


def haustuerblatt18(v):
    """Blatt .86 x 2,0, Band rechts im Ursprung, laeuft nach -x: gruen gestrichen, oben Glas mit Sprossen, Kratzer vom Hund, Briefschlitz."""
    f, f2, g = anstrich('#2f8060', .42, .35, .5, unten=.35), anstrich('#3f8a66', .42, .35, .45), messing(); W = .856
    gl = mat({'f': '#2f3f86', 'fn': '#33459a', 'fm': '#ffe9b8'}[v], .12, emit={'f': .5, 'fn': .6, 'fm': 1.5}[v])
    for a, b, z0, z1 in ((0, .15, .01, 2.0), (W - .15, W, .01, 2.0), (.15, W - .15, .01, 1.3), (.15, W - .15, 1.84, 2.0)):
        kiste(-(a + b) / 2, 0, z0, b - a, .045, z1 - z0, f, 0)
    box(-W / 2, 0, 1.3, W - .3, .008, .54, gl, 0)
    for s in (-1, 1):
        for q in (.33, .66):
            box(-.15 - (W - .3) * q, s * .008, 1.3, .022, .022, .54, f2, .004)
        box(-W / 2, s * .008, 1.56, W - .3, .022, .022, f2, .004)
        for z in (1.27, 1.83):
            box(-W / 2, s * .024, z, W - .25, .02, .035, f2, .006)
        for x0, x1 in ((.12, .41), (W - .41, W - .12)):
            box(-(x0 + x1) / 2, s * .024, .16, x1 - x0, .016, .62, f2, .007); box(-(x0 + x1) / 2, s * .032, .2, x1 - x0 - .08, .014, .54, f, .006)
        box(-W / 2, s * .025, .95, .32, .012, .075, g, .004); box(-W / 2, s * .032, .965, .26, .006, .045, metall('#b98a3a', .35), .003)
        box(-W + .065, s * .026, .9, .045, .01, .22, g, .005); tube([(-W + .065, s * .028, 1.04), (-W + .065, s * .08, 1.04), (-W + .18, s * .084, 1.035)], .012, g); ball(-W + .185, s * .084, 1.035, .015, g, sub=2)
        cyl(-W + .065, s * .032, .945, .008, .006, '#2a2430', rot=(90, 0, 0), seg=12)
    for i in range(7):
        box(-W + .2 + i * .022, -.0385, .22 + .012 * (i * 3 % 4), .003, .0015, .17 + .03 * (i % 3), mat('#c9d8c4', .9), 0)
    for z in (.25, 1.0, 1.75):
        cyl(.006, 0, z, .012, .1, g, seg=12)
    cyl(-W + .065, -.05, .945 - .012, .004, .024, g, rot=(90, 0, 0), seg=8); box(-W + .065, -.066, .87, .02, .006, .06, mat('#d9422f', .5), .004); box(-W + .075, -.07, .84, .024, .004, .05, metall(), .003)


def flur(v):
    X0, X1, Y0, H = -2.2, 2.4, -5.2, 2.55
    NACHT, MORGEN = v == 'fn', v == 'fm'
    wt = tapete('#d3dccb', '#bfcdbf', .2, '#c8794a', .25); wh = mat('#fff3dc', .6)
    TV, HT, KL = -1.45, 1.4, -2.45
    with grp('h'):
        wand(X0 - .12, X1 + .12, 0, H, wt, [(TV - .5, TV + .5, 0, 2.07), (.42, .76, 1.02, 2.0), (HT - .5, HT + .5, 0, 2.07)], t=.12)
        vertaefelung('x', X0, X1, 0, -1, [(TV, 1.0), (HT, 1.0)], h=.9, w='#f4e6c8', w2='#ead8b2'); stuck('x', X0, X1, 0, -1, H)
        fenster_ein('scheibe', .59, 0, 1.02, 0, .34, .98, 1, (.5,), .12, griff=False, brett_=False)
        box(.59, -.05, .985, .5, .14, .035, wh, .008)
    with grp('l'):
        wand(Y0, 0, X0, H, wt, [(KL - .5, KL + .5, 0, 2.07)], t=-.12, achse='y'); vertaefelung('y', Y0, 0, X0, 1, [(KL, 1.0)], h=.9, w='#f4e6c8', w2='#ead8b2'); stuck('y', Y0, 0, X0, 1, H)
    with grp('r'):
        kiste(X1 + .05, Y0 / 2, 0, .1, -Y0, H, wt, 0); vertaefelung('y', Y0, 0, X1, -1, h=.9, w='#f4e6c8', w2='#ead8b2'); stuck('y', Y0, 0, X1, -1, H)
    licht_durch([kiste(.1, Y0 / 2, H, X1 - X0 + .2, -Y0 + .2, .08, mat('#fff0d8', .9, noise=.04), 0)])
    bretter(X0, X1, Y0 - .5, .1, 'x', '#b57a44', .15, 0, 5, .34)
    # ---- Haustuer: Rahmen fest, zwei Blaetter zum Umschalten, draussen blaue Nacht
    for x, w in ((HT - .465, .07), (HT + .465, .07)):
        box(x, .06, 0, w, .124, 2.07, wh, .008)
    box(HT, .06, 2.0, .86, .124, .07, wh, .008); box(HT, .06, -.004, .86, .16, .02, mat('#8a6a48', .5, wood=True), .004)
    for s in (-1, 1):
        box(HT + s * .54, -.018, 0, .1, .034, 2.13, wh, .01)
    box(HT, -.018, 2.07, 1.18, .034, .11, wh, .01)
    with grp('zu'):
        bau(lambda: haustuerblatt18(v), HT + .428, .02)
    with grp('auf'):
        bau(lambda: haustuerblatt18(v), HT + .42, -.03, 0, 97)
    draussen_f(v, HT)
    # ---- Wohnzimmertuer, Spalt offen: Fernsehlicht
    for x in (TV - .465, TV + .465):
        box(x, .06, 0, .07, .124, 2.07, wh, .008)
    box(TV, .06, 2.0, .86, .124, .07, wh, .008)
    for s in (-1, 1):
        box(TV + s * .54, -.018, 0, .1, .034, 2.13, wh, .01)
    box(TV, -.018, 2.07, 1.18, .034, .11, wh, .01)
    def wblatt():
        f, f2, g = anstrich('#f3e4c4', .45, .3, .4, unten=.3), anstrich('#e9d6b0', .45, .3, .3), messing(); W = .856
        kiste(-W / 2, 0, .01, W, .04, 1.985, f, 0)
        for s in (-1, 1):
            for z0, z1 in ((.16, .78), (.98, 1.86)):
                box(-W / 2, s * .02, z0, W - .22, .016, z1 - z0, f2, .007); box(-W / 2, s * .027, z0 + .04, W - .3, .014, z1 - z0 - .08, f, .006)
            box(-W + .06, s * .024, .92, .045, .01, .2, g, .004); tube([(-W + .06, s * .025, 1.03), (-W + .06, s * .075, 1.03), (-W + .17, s * .078, 1.03)], .012, g)
    bau(wblatt, TV + .428, .05, 0, -27)
    def stube():
        kasten(2.0, 1.9, 2.5, '#6f86a8', '#6a4a38')
        box(-.62, 1.5, 0, .7, .4, .5, mat('#7a5238', .6, wood=True), .015); box(-.62, 1.5, .53, .78, .1, .5, '#20243a', .02); buecher(.1, .8, 1.9, 1.3, 4); box(.45, 1.88, 1.26, .8, .2, .03, mat('#7a5238', .6, wood=True), .006)
        o = box(-.62, 1.444, .565, .7, .01, .43, mat('#7fa6ff', .5, emit=1.5), 0); G.setdefault('tv_an', []).append(o)
        with grp('tv_aus'):
            box(-.62, 1.446, .566, .7, .01, .43, mat('#1a2038', .25), 0)
        with grp('tv_an'):
            flaechenlicht(-.3, 1.3, 1.0, .9, .7, 75, '#8fb4ff', (.15, -1.2, .5)); point(-.2, 1.0, 1.4, 24, '#86a8ff', .25)
    bau(stube, TV, 0)
    if not MORGEN:
        with grp('tv_an'):
            spot(TV - .28, .5, 1.5, (TV - .55, -1.5, 0), 90, '#8fb4ff', 60, .5, .12)
    fernsehen(not MORGEN)
    # ---- Klo links vorn: Tuer offen, Licht an
    def klo_():
        box(-.465, .06, 0, .07, .124, 2.07, wh, .008); box(.465, .06, 0, .07, .124, 2.07, wh, .008); box(0, .06, 2.0, .86, .124, .07, wh, .008)
        for s in (-1, 1):
            box(s * .54, -.018, 0, .1, .034, 2.13, wh, .01)
        box(0, -.018, 2.07, 1.18, .034, .11, wh, .01)
        kasten(1.5, 1.35, 2.5, '#e6eee6', mat('#9fb6b0', .4), sockelf='#79b0ae')
        plattenboden(-.75, .75, .12, 1.45, .2, .004, '#e8efe8', '#9cc4c4')
        bau(klositz, .05, 1.43); bau(lambda: tuer('kassette', '#f3e4c4', '#e9d6b0', ohne_rahmen=True, offen=99, seite=1), 0, .05)
        tube([(-.5, 1.4, .72), (-.5, 1.3, .72), (-.36, 1.3, .72)], .008, messing()); walze(-.43, 1.3, .72, .055, .1, mat('#fffaf0', 1)); tuch(lambda p, q: (-.48 + .1 * p, 1.245, .72 - .17 * (1 - q)), 4, 4, mat('#fffaf0', 1))
        bau(lambda: bild(0, 0, 0, .3, .24, 2), .05, 1.45, 1.5); cyl(-.36, 1.28, 0, .05, .13, mat('#d9795c', .5)); cyl(-.36, 1.28, .1, .01, .32, WEISS)
        for i in range(3):
            walze(.52, 1.33, .06 + .11 * i, .055, .1, mat('#fffaf0', 1), achse='y')
        leuchte(0, .8, 2.3, .11, e=2.4 if not NACHT else .5)
        if not NACHT:
            point(0, .75, 2.1, 17, '#ffe6c0', .12)
    bau(klo_, X0, KL, 0, 90)
    # ---- Matratze, Laken, Decke, Kissen
    a, b, c, d, mh = MATR
    ml, br_ = flausch('#efe6d2', '#cfc4ac', 30), flausch('#7f9fc4', '#5f7fa6', 30)
    box((a + b) / 2, (c + d) / 2, 0, b - a, d - c, mh, br_, .05, 0, 5); box((a + b) / 2, (c + d) / 2, .045, b - a + .012, d - c + .012, mh - .04, ml, .055, 0, 5)
    for z in (.03, mh - .025):
        tube([(a + .03, c - .006, z), (b - .03, c - .006, z)], .006, '#e8dcc0')
    kissen(a + .27, (c + d) / 2 + .02, mh - .005, .42, .62, .15, flausch('#fff6e6', '#e2d6c0', 30), 6)
    def streifendecke():
        k_ = K('decke'); p = k_.n('SeparateXYZ'); k_.l(k_.n('NewGeometry').outputs['Position'], p.inputs[0])
        w = k_.r('FRACT', k_.r('MULTIPLY', p.outputs[0], 6.2)); col = k_.mix(k_.r('GREATER_THAN', w, .62), rgb('#d9604a'), rgb('#f2c46a')); col = k_.mix(k_.r('GREATER_THAN', w, .88), col, rgb('#2f6f86'))
        k_.l(k_.mix(k_.rampe(k_.rauschen(90, 3), (.3, .35), (.7, 0.)), col, rgb('#7a3a3a')), k_.b.inputs['Base Color']); k_.b.inputs['Roughness'].default_value = 1.
        return k_.m
    decke_ueber(-.32, b, c, d, mh + .012, (0, .07, .13, .05), streifendecke(), .022, 3)
    tuch(lambda p, q: (-.38 + .15 * p + .02 * math.sin(q * 13), c - .06 + (d - c + .1) * q, mh + .012 + .055 * math.sin(p * math.pi) + .012 * math.sin(q * 21)), 10, 40, flausch('#f7e2b0', '#d9c08a', 30))
    # Kleinkram am Bett: Wecker, Wasserglas, Buch, Hase, Socken, Taschenlampe
    bau(lambda: (cyl(0, 0, .02, .05, .035, mat('#d9422f', .4), rot=(90, 0, 0), bevel=.006), cyl(0, -.018, .0205, .042, .034, mat('#fff6e2', .5), rot=(90, 0, 0)), ball(-.03, 0, .1, .018, messing(), sub=2), ball(.03, 0, .1, .018, messing(), sub=2)), a - .16, -1.02, 0, -12)
    cyl(a - .2, -.78, 0, .032, .11, mat('#cfe6ec', .1, alpha=.5), r2=.036, seg=20); cyl(a - .2, -.78, .004, .03, .07, mat('#a9d0de', .1, alpha=.6), seg=20)
    box(-.55, c - .24, 0, .2, .15, .022, mat('#3f7fb8', .7), .004, 24); box(-.55, c - .24, .003, .19, .146, .017, mat('#fff6e2', .9), .002, 24); box(-.52, c - .2, .024, .19, .14, .02, mat('#d9a441', .7), .004, 8)
    def hase():
        q = flausch('#c9a88a', '#a8866a', 60); ball(0, 0, .07, .07, q, (1, .85, 1.05), sub=3); ball(0, -.02, .17, .052, q, sub=3)
        for s in (-1, 1):
            ball(s * .025, .0, .25, .05, q, (.32, .25, 1), sub=3).rotation_euler = (.1, s * .25, 0); ball(s * .05, -.05, .03, .028, q, (1, 1.6, .8), sub=2); ball(s * .018, -.068, .18, .006, '#2a2430', sub=2)
        ball(0, -.072, .162, .007, '#d98a8a', sub=2)
    bau(hase, a + .16, d - .12, mh, 20)
    for x, y, rt in ((.42, c - .3, 30), (.6, c - .2, -40)):
        ball(x, y, .02, .05, flausch('#f3e6cc', '#d8c8a8', 60), (1.6, .8, .4), lumpy=.2, sub=3).rotation_euler = (0, 0, math.radians(rt))
    # ---- Garderobe und Schuhregal hinter der Matratze
    bau(lambda: hakenleiste(.62, (-.22, 0, .22)), -.49, 0)
    for x, cc, L_, w_, i in ((-.7, '#3f5f7f', .82, .18, 1), (-.49, '#d9604a', .62, .15, 2), (-.27, '#f2b63c', .5, .13, 3)):
        bau(lambda: mantel(cc, None, L_, w_, seed=i, knoepfe='#f0e0c0'), x, -.12, 1.68)
    tuch(lambda p, q: (-.4 + .05 * p + .01 * math.sin(q * 9), -.13 - .02 * math.sin(p * 9), 1.7 - .75 * (1 - q)), 8, 14, flausch('#5f9f7a', '#f3e6cc', 14))
    ball(-.68, -.12, 1.99, .09, flausch('#7a5f9f', '#5a4480', 40), (1.1, 1, .6), sub=3); ball(-.28, -.12, 2.0, .1, flausch('#c98746', '#a8672f', 40), (1.2, 1, .55), sub=3); cyl(-.45, -.12, 1.95, .12, .015, mat('#e0c080', .9)); cyl(-.45, -.12, 1.96, .08, .08, mat('#e0c080', .9), r2=.07, bevel=.02)
    hz = mat('#a5662f', .5, wood=True)
    for z in (.1, .3):
        box(-.38, -.17, z, 1.0, .3, .022, hz, .005)
    for s in (-1, 1):
        box(-.38 + s * .51, -.17, 0, .025, .32, .5, hz, .006)
    box(-.38, -.17, .49, 1.08, .34, .025, hz, .008)
    for i, cc in enumerate(('#3f7fb8', '#7a4a2f', '#d9422f', '#2f3550')):
        bau(lambda: schuhpaar(cc, 0, 0), -.76 + i * .25, -.18, .322, 3 * (i % 3) - 3)
    for i, cc in enumerate(('#5f9f7a', '#f2b63c', '#8a4b2d', '#c9c4bc')):
        bau(lambda: schuhpaar(cc, 0, 0), -.76 + i * .25, -.18, .122, 4 - 3 * (i % 4))
    box(-.02, -.17, .515, .22, .16, .1, mat('#8fb8a4', .8), .01, 8); bau(lambda: stiefel('#e2b23a', s=.75), -.74, -.17, .515, 12); bau(lambda: stiefel('#e2b23a', s=.75), -.6, -.17, .515, -6)
    # ---- Uhr, Schalter, Bilder, Kinderbild
    wanduhr(.1, 0, 1.75, .165)
    box(.84 - .02, -.008, 1.1, .075, .016, .075, mat('#fffaf0', .4), .006); box(.82, -.018, 1.118, .045, .01, .04, mat('#f3ead6', .4), .004)
    # rechte Wand: Kommode mit Lampe, Spiegel, Schirme
    def rechts():
        box(0, -.18, .08, .9, .34, .72, hz, .012); box(0, -.19, .8, .98, .4, .03, hz, .008)
        for i in range(3):
            for s in (-1, 1):
                box(s * .22, -.355, .12 + i * .225, .42, .014, .21, mat('#b97a42', .5, wood=True), .007); ball(s * .22, -.372, .225 + i * .225, .015, messing(), sub=2)
        for s in (-1, 1):
            for y in (-.05, -.31):
                box(s * .41, y, 0, .05, .05, .09, hz, .006)
        lampenschirm(-.3, -.18, .83, .12, .16, 1.6 if v == 'f' else .25 if MORGEN else .05)
        cyl(.18, -.2, .83, .05, .02, mat('#5f8fb0', .3), r2=.1, bevel=.005); krams(.18, -.2, .846, ('#d9a94e', '#c9ccd6', '#d9422f'), 9, .05, .04)
        for i in range(4):
            box(.36, -.18, .83 + .004 * i, .2, .13, .003, mat(('#fff6e2', '#e8dcc0', '#cfe0ea', '#f7e8cb')[i], .9), 0, 6 * i - 8)
        box(0, -.02, 1.18, .62, .04, .8, mat('#b9783f', .5, wood=True), .014); box(0, -.042, 1.23, .52, .006, .7, mat('#dfe9ea', .06, .95), 0)
        for i, cc in enumerate(('#fff27a', '#ffb0a0')):
            box(.2, -.047, 1.72 - i * .1, .075, .002, .075, mat(cc, .9), 0, 0)
    with grp('r'):
        bau(rechts, X1 - .02, -1.75, 0, -90)
        def schirme():
            cyl(0, 0, 0, .11, .5, mat('#5f7f9f', .5), r2=.13, bevel=.01)
            for i, (cc, dx) in enumerate((('#d9422f', -.05), ('#2f3550', .05))):
                tube([(dx, 0, .1), (dx * 1.7, .02, .92)], .009, '#8a4f26'); cyl(dx * 1.35, .01, .35, .035, .42, mat(cc, .8), r2=.014, seg=12); tube([(dx * 1.7, .02, .92), (dx * 1.8, .02, .96), (dx * 1.8 + .04, .02, .98), (dx * 1.8 + .07, .02, .94)], .012, '#8a4f26')
        bau(schirme, X1 - .18, -1.05)
        bau(lambda: fotokinder(.34, .27, 0), X1, -2.7, 1.5, -90); bau(lambda: fotokinder(.27, .34, 1), X1, -3.12, 1.42, -90)
    with grp('l'):
        bau(lambda: fotokinder(.36, .28, 3), X0, -1.1, 1.45, 90); bau(lambda: bild(0, 0, 0, .3, .24, 2), X0, -.6, 1.6, 90)
        bau(lambda: zimmerpflanze(.75, '#d9795c', '#4f9a72', 4), X0 + .28, -1.55)
    # Laeufer und Fussmatte
    laeufer(-1.9, 1.9, -3.15, -2.05, '#2f6f86', '#f3d9a4', '#d9795c', .002)
    box(HT + .02, -.38, 0, .72, .44, .018, flausch('#a87f4c', '#6a4a2a', 40), .006); box(HT + .02, -.38, .001, .6, .33, .019, flausch('#7a3a30', '#4a221c', 40), .004)
    krams(HT, -.8, 0, ('#6a4a32', '#8a6a4a'), 16, .45, .35, 5)
    # ---- Licht
    lampe_an = v == 'f'
    g = messing(); cyl(.35, -2.0, H - .03, .06, .03, g, bevel=.008); cyl(.35, -2.0, H - .24, .008, .22, g); leuchte(.35, -2.0, H - .34, .12, e=3 if lampe_an else .12)
    if v == 'f':
        bl._world('#6a6fae', '#ffd9a8', .3); point(.35, -2.0, H - .36, 46, '#ffca88', .13); flaechenlicht(.2, -3.9, 2.4, 3, 1.4, 26, '#ffdcb0', (.1, -.4, .7)); point(X1 - .2, -2.05, 1.12, 9, '#ffc27a', .1)
        flaechenlicht(HT, .7, 1.7, .9, 1.2, 14, '#7f9cff', (HT - .4, -1.6, 0))
        ex = .04
    elif v == 'fn':
        bl._world('#39479c', '#4a5cb8', .62); flaechenlicht(.2, -3.8, 2.4, 3.4, 1.6, 34, '#7488e6', (.0, -.4, .6)); flaechenlicht(.59, .3, 1.7, .3, .9, 26, '#a9bcff', (.1, -1.5, 0)); flaechenlicht(HT, .7, 1.7, .9, 1.4, 30, '#93a8ff', (HT - .5, -1.8, 0)); spot(HT, .9, 1.75, (HT - .75, -1.0, 0), 70, '#a9bcff', 42, .5, .1)
        ex = .52
    else:
        bl._world('#fff0dc', '#ffe6c4', .5); flaechenlicht(.2, -3.8, 2.4, 3.2, 1.6, 34, '#fff0dc', (.0, -.4, .6)); spot(.62, 2.2, 3.0, (.2, -1.0, .1), 900, '#ffd08a', 16, .15, .03); spot(HT + .5, 2.4, 3.0, (HT - .55, -1.35, 0), 700, '#ffd08a', 24, .3, .03); flaechenlicht(HT, -.12, 1.57, .5, .5, 16, '#ffdca0', (HT - .5, -1.8, .2))
        ex = .3
    haustuer(0)
    ANK.update({'haustuer': (HT, 0, 0), 'klinke': (HT - .36, -.06, 1.04), 'tvspalt': (TV - .32, 0, 1.0), 'tvtuer': (TV, 0, 0), 'klotuer': (X0, KL, 0), 'klo': (X0 - 1.0, KL, 0), 'matratze': (-.2, -.9, mh), 'kopfkissen': (a + .27, -.88, mh + .1), 'matratze_vorn': (-.2, c, mh), 'uhr': (.1, -.06, 1.75), 'du': (.9, -1.75, 0), 'mama': (-1.35, -1.9, 0), 'garderobe': (-.38, -.15, 1.7), 'schwelle': (HT, -.45, 0)})
    return dict(cam=((.5, -4.6, 1.5), (.0, 0, 1.0), 24), exp=ex)


def draussen_f(v, HT):
    """Vor der Haustuer: Stufe, Gehweg, Hecke, Laterne, Haeuser gegenueber, Sterne."""
    m = v == 'fm'
    kiste(HT, .62, -.16, 1.8, 1.0, .15, mat('#a8a2a0', .8, noise=.2), .02); kiste(HT, 9, -.4, 40, 17.6, .2, mat('#4f8a44' if m else '#3f6a4a', .95, noise=.3, noise_scale=1.5), 0)
    plattenboden(HT - .6, HT + .6, 1.15, 5.2, .4, -.17, '#b8b0a8', '#a49c98'); kiste(HT, 7.2, -.27, 40, 3.8, .1, mat('#6a6c78', .9, noise=.15), .02)
    for s in (-1, 1):
        bl.hedge(HT + s * 1.0, 5.0, HT + s * 6, 5.0, .85, .5, '#4d9a3a' if m else '#3f7f4a')
    bush(HT - 1.1, 1.9, .32, '#5aa83c'); bush(HT + 1.15, 2.2, .3, '#5aa83c')
    haeuser(((HT - 4.6, 15, 4), (HT + 19.5, 27, -24), (HT + 4.2, 36, 0)), 0 if m else .75); tree(HT + 9.6, 27, 4.2, '#4f9e35', s=1.3)
    lamp_post(HT + .8, 7.6, 2.9, on=not m); tree(HT - 3.4, 10, 3.8, '#4f9e35', s=.8)
    if m:
        himmelstafel = [(0, '#ffe2b0'), (.4, '#ffd0a0'), (1, '#8fc0ea')]
        himmel(HT, 40, 90, 34, himmelstafel, 1.0); point(HT + 1, 4, 6, 900, '#ffe0b0', 1.0)
    else:
        himmel(HT, 40, 90, 34, [(0, '#7a86d0'), (.25, '#4a5fb8'), (1, '#25358a')], .9)
        r = random.Random(2); licht_egal([ball(HT + r.uniform(-16, 16), 39, r.uniform(5, 24), r.uniform(.05, .1), mat('#fff6d8', emit=2), sub=1) for i in range(60)])
        licht_egal([ball(HT + 11.6, 39.3, 6.9, 1.15, mat('#fff3cf', emit=1.6), sub=4)])
        point(HT + .8, 7.2, 2.9, 200, '#ffce86', .2); flaechenlicht(HT - 2, 2.5, 7, 6, 4, 420, '#93a8ff', (HT, 8, 0)); point(HT + .1, 1.0, 2.35, 5, '#ffcf90', .1)


# ================================================================ Wohnzimmer
YW = .9


def sessel18():
    """Papas Sessel, Sitz .45, Mitte im Ursprung: durchgesessen, Decke ueber der Lehne."""
    s1, s2, hz = flausch('#3f8f88', '#2f6f6a', 40), flausch('#4fa39b', '#3a827c', 40), mat('#7a4a28', .6, wood=True)
    box(0, 0, .13, .72, .72, .2, s1, .05, 0, 4); ball(0, -.04, .36, .3, s2, (1.02, 1.04, .3), sub=4); box(0, -.05, .3, .6, .62, .12, s2, .055, 0, 5)
    box(0, .33, .16, .78, .19, .98, s1, .085, 0, 5); box(0, .23, .46, .58, .13, .6, s2, .06, 0, 5)
    for q in (-1, 1):
        box(q * .4, -.02, .13, .17, .74, .5, s1, .075, 0, 5); ball(q * .33, .22, .92, .12, s1, (.7, 1, 1.5), sub=3); cyl(q * .4, -.385, .52, .06, .02, s2, rot=(90, 0, 0), bevel=.006)
        for y in (-.29, .3):
            cyl(q * .32, y, 0, .026, .14, hz, r2=.036, seg=16)
    for x, z in ((-.16, .9), (.16, .9), (0, .74), (-.16, .6), (.16, .6)):
        ball(x, .165, z, .014, s1, (1, .5, 1), sub=2)
    k_ = flausch('#d9604a', '#a8402f', 30); tuch(lambda p, q: (.33 + .17 * math.sin(math.pi * (q - .5)) * 1.05, -.3 + .4 * p + .01 * math.sin(q * 20), .655 - .3 * max(0, abs(q - .5) - .22) * 2.2 + .008 * math.sin(p * 22)), 20, 20, k_)


def wohnzimmer18(v):
    X0, X1, Y0, H = -3.3, 2.7, -4.6, 2.6; LX = -1.9
    wt = tapete('#d9a9a0', '#cf9a92', .24, '#f3dcc0', .25); wh = mat('#fff3dc', .6)
    TX = LX - .53 + .07                                                   # Tuerloch links vom Messlatten-Pfosten
    wand(X0 - .1, X1 + .1, YW, H, wt, [(TX - .5, TX + .5, 0, 2.07), (-1.2, -.1, .95, 2.1)], t=.14)
    vertaefelung('x', X0, X1, YW, -1, [(TX, 1.0)], h=.72, w='#f4e6c8', w2='#ead8b2'); stuck('x', X0, X1, YW, -1, H)
    for x, n in ((X0, 1), (X1, -1)):
        kiste(x - n * .05, (Y0 + YW) / 2, 0, .1, YW - Y0 + .2, H, wt, 0); vertaefelung('y', Y0, YW, x, n, h=.72, w='#f4e6c8', w2='#ead8b2'); stuck('y', Y0, YW, x, n, H)
    licht_durch([kiste((X0 + X1) / 2, (Y0 + YW) / 2, H, X1 - X0 + .2, YW - Y0 + .2, .08, mat('#fff0d8', .9), 0)])
    bretter(X0, X1, Y0, YW + .1, 'x', '#a8703c', .15, 0, 7, .36)
    # ---- Tuerrahmen mit Messlatte: breiter Pfosten, Mitte x -1.9, Vorderseite y YW - .045
    pf = anstrich('#fbf1de', .5, .35, .5, unten=.3)
    box(LX, YW - .02, 0, .15, .05, 2.13, pf, .008); box(TX - .5 - .03, YW - .02, 0, .12, .05, 2.13, pf, .008); box(TX - .015, YW - .02, 2.07, 1.24, .05, .13, pf, .008)
    for x in (TX - .465, TX + .465):
        box(x, YW + .07, 0, .07, .14, 2.07, pf, .006)
    box(TX, YW + .07, 2.0, .86, .14, .07, pf, .006)
    r = random.Random(4); yl = YW - .0465
    for i, z in enumerate((1.0, 1.06, 1.13, 1.19, 1.26, 1.31, 1.36, 1.41, 1.45)):
        c = ('#3f5f9f', '#d9422f', '#3a3f55', '#3f8f5a')[i % 4]
        o = box(LX - .012 + r.uniform(-.006, .006), yl, z, .092 - .022 * (i % 2), .002, .009, mat(c, .9), 0); o.rotation_euler = (0, r.uniform(-.05, .05), 0)
        for k in range(3 + i % 2):                                         # Kritzel statt Schrift: das Datum daneben
            tube([(LX + .038 + k * .009, yl - .001, z + .006 + .008 * (k % 2)), (LX + .043 + k * .009, yl - .001, z + .016 - .006 * (k % 2))], .0012, mat(c, .9))
    for z in range(17):
        box(LX - .066, yl, .8 + z * .05, .014 if z % 2 else .022, .002, .0025, mat('#8a7a68', .9), 0)
    # hinter der Tuer: Flur mit warmem Licht
    def dahinter():
        kasten(1.9, 1.5, 2.5, '#ecc98e', '#a8703c', sockelf='#ead8b2'); bau(lambda: hakenleiste(.7, (-.2, .05, .25)), 0, 1.6); bau(lambda: mantel('#d9604a', None, .7, .18, seed=2), -.2, 1.48, 1.68); bau(lambda: mantel('#3f5f7f', None, .85, .2, seed=1), .25, 1.48, 1.68)
        point(0, .7, 2.2, 15, '#ffd29a', .12)
    bau(dahinter, TX, YW + .04)
    # ---- Fenster mit Nacht
    fenster_ein('scheibe', -.65, YW, .95, 0, 1.1, 1.15, 2, (.62,), .14)
    aussicht(-4, 3.5, YW + 2.2, -.4, 4.2, 'n'); licht_egal([box(x, YW + 2.5, 1.15 + .1 * k, .09, .02, .12, mat('#ffd98a', emit=1.6), 0) for x, k in ((-1.35, 0), (-1.2, 0), (-.5, 1), (.1, 0), (.24, 0))]); licht_egal([ball(-.3, YW + 2.55, 2.3, .13, mat('#fff3cf', emit=1.7), (1, .1, 1), sub=3)])
    vh = flausch('#d9a441', '#b8822f', 30)
    for x0, x1 in ((-1.62, -1.17), (-.13, .32 - .1)):
        vorhang(x0, x1, .2, 2.3, vh, 4, .035, YW - .12)
    tube([(-1.75, YW - .12, 2.32), (.4 - .1, YW - .12, 2.32)], .014, messing())
    for x in (-1.75, .3):
        ball(x, YW - .12, 2.32, .028, messing(), sub=2)
    bau(lambda: zimmerpflanze(.34, '#5f8fb0', '#5a9a70', 3), -.95, YW - .09, .95); tasse(-.36, YW - .1, .95, '#f2b63c'); buecher(-.68, -.5, YW - .08, .95, 9, .12, .18)
    # ---- Uhr, Bilder
    wanduhr(.62, YW, 1.92, .17)
    bau(lambda: fotokinder(.34, .27, 1), .5, YW, 1.32); bau(lambda: bild(0, 0, 0, .28, .22, 1), .92 - .02, YW, 1.36)
    # ---- Regal rechts hinten
    hz, hz2 = mat('#9a5f30', .5, wood=True), mat('#7a4a28', .6, wood=True); RX = 2.12
    box(RX, YW - .02, 0, 1.0, .02, 1.95, hz2, 0)
    for s in (-1, 1):
        box(RX + s * .5, YW - .17, 0, .03, .32, 1.98, hz, .006)
    for i, z in enumerate((.06, .5, .88, 1.24, 1.6, 1.95)):
        box(RX, YW - .17, z, .99, .31, .025, hz, .005)
    buecher(RX - .47, RX + .2, YW - .16, .525, 2, .2, .3); buecher(RX - .3, RX + .46, YW - .16, .905, 3, .2, .27); buecher(RX - .47, RX - .02, YW - .16, 1.265, 5, .2, .28); buecher(RX + .05, RX + .47, YW - .16, 1.625, 6, .2, .25)
    bau(lambda: karton(.4, .26, .3, zeichen=None), RX - .2, YW - .18, .085); bau(lambda: karton(.3, .24, .22, c='#8fb0b8', band=False), RX + .27, YW - .18, .085)
    cyl(RX - .4, YW - .2, .905, .045, .12, mat('#d9795c', .4), r2=.03, bevel=.01); bau(lambda: fotokinder(.2, .16, 4), RX + .2, YW - .1, 1.265); ball(RX - .25, YW - .18, 1.74, .11, mat('#5f9fc0', .35, noise=.4, noise_scale=8, color2='#7fae52'), sub=4); cyl(RX - .25, YW - .18, 1.625, .06, .02, hz); bau(lambda: zimmerpflanze(.4, '#f3e6cc', '#4f9a72', 6), RX + .1, YW - .18, 1.975)
    # ---- Sessel, Stehlampe, Tischchen
    bau(sessel18, .9, -.2, 0, -6)
    LAX, LAY = 1.62, .3; g = messing()
    cyl(LAX, LAY, 0, .15, .025, g, bevel=.008); cyl(LAX, LAY, .02, .012, 1.42, g); sch = cyl(LAX, LAY, 1.4, .23, .29, mat('#ffd59a', .8, emit=1.5), r2=.14); u_ = cyl(LAX, LAY, 1.395, .235, .02, mat('#d98a4a', .8, emit=.5)); licht_durch([sch, u_]); tube([(LAX + .06, LAY - .1, 1.4), (LAX + .06, LAY - .1, 1.2)], .002, g); ball(LAX + .06, LAY - .1, 1.19, .01, g, sub=2)
    cyl(1.66, -.42, .48, .2, .028, hz, bevel=.01); cyl(1.66, -.42, .02, .02, .46, hz); cyl(1.66, -.42, 0, .13, .025, hz, bevel=.008)
    tasse(1.72, -.36, .508); box(1.6, -.46, .508, .15, .21, .02, mat('#3f7fb8', .7), .004, 18); tube([(1.56, -.52, .535), (1.6, -.5, .54), (1.64, -.48, .535)], .003, '#2a2430')
    bau(lambda: zeitung(), 1.35, -.72, .003, 20); bau(lambda: schuhpaar('#8a4b2d', 0, 0), .55, -.92, 0, 14)
    # Teppich, rund gewebt mit Fransen
    tp = [flausch(c, None, 24) for c in ('#c2503f', '#f0d29a', '#2f6f86')]
    for i, (rx, ry, k) in enumerate(((1.75, 1.05, 0), (1.55, .9, 1), (1.45, .82, 2), (1.1, .6, 1), (1.02, .54, 0))):
        o = cyl(-.1, -1.15, -.008 + i * .0022, 1, .016, tp[k], seg=72); o.scale = (rx, ry, 1)
    # Vordergrund: niedriger Tisch, Pflanze, Spielzeug
    bau(lambda: zimmerpflanze(1.15, '#d9795c', '#4a9068', 8), -2.98, -.35)
    def hocker():
        cyl(0, 0, .06, .26, .3, flausch('#e0a84a', '#b8822f', 26), bevel=.07); [cyl(math.cos(a) * .17, math.sin(a) * .17, 0, .02, .08, hz2, seg=12) for a in (.6, 2.2, 3.8, 5.4)]
    bau(hocker, 2.2, -1.35); box(2.2, -1.35, .36, .24, .17, .025, mat('#5f9f7a', .7), .004, 30)
    r = random.Random(6)
    for i in range(9):
        c = r.choice(('#d9422f', '#f2b63c', '#3f7fb8', '#5f9f7a')); box(-1.15 + r.uniform(-.3, .3), -1.75 + r.uniform(-.16, .16), .012, .055, .055, .055, mat(c, .6, wood=True), .006, r.uniform(0, 90))
    bau(lambda: spielauto(.24, '#3f7fb8', False), -.6, -1.55, .012, 40)
    # ---- Licht
    bl._world('#5a5fa0', '#ffd0a0', .3); point(LAX, LAY - .02, 1.5, 48, '#ffc47c', .13); spot(LAX, LAY, 1.42, (LAX - .3, LAY - .4, 0), 60, '#ffc88a', 110, .7, .1); flaechenlicht(-.6, -3.6, 2.45, 3.6, 1.6, 52, '#ffdcb4', (-.6, .2, .7)); point(-1.7, -.8, 2.3, 14, '#ffd2a0', .25); flaechenlicht(-.65, YW + .3, 1.6, 1.0, 1.1, 14, '#8fa4ff', (-.5, -1.2, 0))
    ANK.update({'sessel': (.9, -.24, .45), 'papa': (.9, -.24, .45), 'lampe': (LAX, LAY, 1.52), 'uhr': (.62, YW - .06, 1.92), 'latte': (LX, yl, 1.0), 'latte_oben': (LX, yl, 1.45), 'latte_boden': (LX, YW - .3, 0), 'du_latte': (LX, YW - .3, 0), 'neben_latte': (-1.42, .5, 0), 'du': (-.25, -.55, 0), 'fenster': (-.65, YW, 1.5), 'tuer': (TX, YW, 0)})
    return dict(cam=((-.2, -4.3, 1.5), (-.4, 0, 1.0), 25), exp=.08)


# ================================================================ Supermarkt
WARE = ('#d9422f', '#f2b63c', '#3f7fb8', '#5f9f4a', '#f7efe0', '#e8792e', '#8a4f9f', '#e2557a', '#2f8f8f', '#8a4b2d', '#a9d05a', '#6fb7e0')


def ware(H_, x0, x1, y, z, h, tief, seed, art=None):
    """Eine Reihe Ware, Vorderkante y, Blick von -y (lokal): Schachteln, Dosen, Flaschen, Tueten, jeweils in Gruppen gleicher Sorte."""
    r = random.Random(seed); P_ = []
    x = x0
    while x < x1 - .05:
        a = art or r.choice('kkkdddfftg'); c, c2 = r.sample(WARE, 2); w = {'k': r.uniform(.085, .17), 'd': .082, 'f': .078, 't': r.uniform(.12, .17), 'g': .09}[a]; n = r.randint(3, 6)
        hh = min(h * .93, {'k': r.uniform(.17, .3), 'd': .115, 'f': r.uniform(.24, .3), 't': r.uniform(.17, .24), 'g': .13}[a])
        for i in range(n):
            if x + w > x1:
                break
            cx = x + w / 2; x += w + .006
            if r.random() < .06:
                continue                                                  # Luecke: da hat jemand zugegriffen
            v = r.uniform(0, .025); rot = r.uniform(-4, 4)
            for st in range(2 if a in 'dg' and hh * 2 < h * .95 else 1):
                zz = z + st * (hh + .002)
                if a == 'k':
                    H_.kiste(cx, y + v + .06, zz, w, .12, hh, c, rot * .5); H_.kiste(cx, y + v - .0012, zz + hh * .52, w * .98, .002, hh * .3, c2); H_.kiste(cx, y + v - .0024, zz + hh * .1, w * .6, .002, hh * .26, '#fff3dc')
                elif a == 'd':
                    H_.rund(cx, y + v + .045, zz, .039, hh, c); H_.rund(cx, y + v + .045, zz + hh * .22, .0398, hh * .5, c2); H_.rund(cx, y + v + .045, zz + hh, .037, .003, '#c9ccd2')
                elif a == 'f':
                    H_.rund(cx, y + v + .045, zz, .035, hh * .66, c); H_.rund(cx, y + v + .045, zz + hh * .66, .035, hh * .18, c, .014); H_.rund(cx, y + v + .045, zz + hh * .84, .016, hh * .12, c2); H_.rund(cx, y + v + .045, zz + hh * .16, .0357, hh * .34, '#fff3dc')
                elif a == 'g':
                    H_.rund(cx, y + v + .045, zz, .04, hh * .8, c); H_.rund(cx, y + v + .045, zz + hh * .8, .041, hh * .2, '#f2ead8'); H_.rund(cx, y + v + .045, zz + hh * .2, .0406, hh * .35, '#fff3dc')
                else:
                    n0 = [(cx - w / 2, y + v, zz), (cx + w / 2, y + v, zz), (cx + w / 2, y + v + .09, zz), (cx - w / 2, y + v + .09, zz)]
                    m0 = [(cx - w / 2 * 1.02, y + v - .02, zz + hh * .5), (cx + w / 2 * 1.02, y + v - .02, zz + hh * .5), (cx + w / 2, y + v + .1, zz + hh * .5), (cx - w / 2, y + v + .1, zz + hh * .5)]
                    o0 = [(cx - w / 2, y + v + .035, zz + hh), (cx + w / 2, y + v + .035, zz + hh), (cx + w / 2, y + v + .045, zz + hh), (cx - w / 2, y + v + .045, zz + hh)]
                    H_.roh(n0 + m0 + o0, [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)] + [(4 + k, 4 + (k + 1) % 4, 8 + (k + 1) % 4, 8 + k) for k in range(4)] + [(8, 9, 10, 11)], c, True)
                    H_.kiste(cx, y + v - .017, zz + hh * .3, w * .66, .004, hh * .36, c2)
        x += r.choice((.0, .0, .03))


def warenregal(L_, seed, hoch=2.0, boeden=(.12, .5, .86, 1.2, 1.54), tief=.42, farbe='#e9e4da', art=None):
    """Regalmeter, Mitte x 0, Rueckseite y 0, Schauseite -y, voll."""
    H_ = Haufen(); f = mat(farbe, .5, .1); r = random.Random(seed)
    box(0, -.02, 0, L_, .04, hoch, mat('#d3cec4', .6), .004); box(0, -tief / 2, 0, L_, tief, .1, mat('#8f8a86', .6), .006)
    for x in [-L_ / 2 + i * L_ / max(1, round(L_ / 1.2)) for i in range(max(1, round(L_ / 1.2)) + 1)]:
        box(x, -.05, 0, .035, .05, hoch + .03, f, .004)
    for i, z in enumerate(boeden):
        t = tief - .02 * i
        kiste(0, -t / 2, z - .02, L_, t, .02, f, 0); kiste(0, -t - .006, z - .042, L_, .014, .046, mat('#f2c63c' if i % 2 else '#d9422f', .5), 0)
        for k in range(int(L_ / .19)):                                    # Preisschilder ohne Schrift
            u = -L_ / 2 + .1 + k * .19 + r.uniform(-.03, .03); H_.kiste(u, -t - .0145, z - .037, .058, .003, .034, '#fffaf0'); H_.kiste(u + .008, -t - .0165, z - .026, .026, .001, .014, '#3a3f55')
            if r.random() < .06:
                H_.kiste(u, -t - .03, z - .1, .1, .003, .1, '#ffd23e'); H_.kiste(u, -t - .032, z - .07, .06, .001, .03, '#d9422f')
        hh = (boeden[i + 1] if i + 1 < len(boeden) else z + .34) - z - .045
        ware(H_, -L_ / 2 + .03, L_ / 2 - .03, -t + .012, z, hh, .1, seed * 31 + i, art); ware(H_, -L_ / 2 + .03, L_ / 2 - .03, -t + .15, z, hh, .1, seed * 31 + i, art)
    H_.fertig()


def einkaufswagen(voll=True):
    """Drahtwagen, Griff nach -y, Mitte im Ursprung."""
    m, g = metall('#c9ced6', .3), mat('#d9422f', .5); z0, z1, y0, y1 = .48, .92, -.42, .42
    E = lambda q: (.2 + .07 * q, y0 - .02 * q, y1 + .06 * q)
    for q in (0, .33, .66, 1):
        b, a, c = E(q); z = z0 + (z1 - z0) * q; tube([(-b, a, z), (b, a, z), (b * .86, c, z), (-b * .86, c, z)], .006 if q in (0, 1) else .003, m, True)
    b0, a0, c0 = E(0); b1, a1, c1 = E(1)
    for i in range(9):
        u = i / 8
        for s in (-1, 1):
            k0, k1 = b0 * (1 - .14 * u), b1 * (1 - .14 * u); tube([(s * k0, a0 + (c0 - a0) * u, z0), (s * k1, a1 + (c1 - a1) * u, z1)], .003, m)
        tube([(-b0 + 2 * b0 * u, a0, z0), (-b1 + 2 * b1 * u, a1, z1)], .003, m); tube([(-b0 + 2 * b0 * u, a0, z0), ((-b0 + 2 * b0 * u) * .86, c0, z0), ((-b1 + 2 * b1 * u) * .86, c1, z1)], .003, m)
    for s in (-1, 1):
        tube([(s * .25, -.42, .9), (s * .25, -.5, 1.0)], .01, m); tube([(s * .2, -.42, .48), (s * .22, -.38, .16), (s * .2, .42, .14)], .012, m)
        for y in (-.36, .4):
            cyl(s * .21, y, .05, .05, .03, mat('#3a3f4a', .7), rot=(0, 90, 0), seg=20); box(s * .21, y, .1, .035, .04, .05, m, .004)
    walze(0, -.5, 1.0, .016, .52, g)
    if voll:
        H_ = Haufen(); r = random.Random(8)
        for i in range(16):
            c = r.choice(WARE); H_.kiste(r.uniform(-.13, .13), r.uniform(-.3, .33), .49 + .1 * (i % 3), r.uniform(.08, .16), r.uniform(.08, .14), r.uniform(.12, .24), c, r.uniform(0, 90))
        H_.rund(.06, -.2, .6, .04, .3, '#5f9f4a'); H_.fertig()
        tube([(-.05, .1, .7), (-.1, .12, 1.0)], .03, mat('#d9a860', .9)); tube([(.02, .14, .7), (.02, .1, 1.04)], .032, mat('#c9924a', .9))


def supermarkt(v):
    HW = 3.1; m_w = mat('#f2ead8', .85, noise=.05)
    # Boden: glaenzende Fliesen mit Laufspur
    k = K('boden'); f = fliesen(.4, .4, '#e9e2d2', '#dcd2bf', '#b5ab9a', 0, .07, True, dreck=.08, bump=.15); kiste(0, 2.5, -.1, 9, 17, .1, f, 0)
    kiste(0, 9.6, 0, 9, .2, HW + .4, m_w, 0)
    for s in (-1, 1):
        kiste(s * 4.2, 2.5, 0, .2, 15, HW + .4, m_w, 0)
    licht_durch([kiste(0, 2.5, HW + .3, 9, 17, .1, mat('#e6e2da', .9), 0)])
    # Regale links und rechts vom Gang, dahinter schauen die naechsten hervor
    for j in range(3):
        for s in (-1, 1):
            bau(lambda: warenregal(2.36, 3 + j * 2 + (s > 0)), s * 1.44, .55 + j * 2.42, 0, -s * 90)
    for s in (-1, 1):
        bau(lambda: warenregal(.92, 20 + s, 1.9, (.12, .5, .86, 1.2, 1.5), .34), s * 1.52, -.66)
        for y in (-.655, 6.6):
            box(s * 1.49, y, 0, .92, .02, 2.0, mat('#3f8f7a' if s < 0 else '#d98a3c', .5), .004)
        bau(lambda: warenregal(2.4, 40 + s, 2.0), s * 3.4, 1.2, 0, s * 90); bau(lambda: warenregal(2.4, 44 + s, 2.0), s * 3.4, 3.7, 0, s * 90)
        # Kopfschild ueber dem Regal: Bilder statt Woerter
        box(s * 1.52, -.68, 2.06, .92, .05, .36, mat('#3f8f7a' if s < 0 else '#d98a3c', .6), .02)
    def apfel(c, x, z):
        ball(x, -.715, z, .1, mat(c, .5), (1, .12, .95), sub=3); box(x, -.72, z + .08, .012, .01, .06, '#6a4a2a', 0); ball(x + .05, -.72, z + .12, .035, mat('#7fc04a', .6), (1.4, .2, .6), sub=2)
    apfel('#ffe9c0', -1.72, 2.23); ball(-1.36, -.715, 2.2, .07, mat('#fff3dc', .5), (1.5, .12, .9), sub=3); box(-1.36, -.715, 2.14, .2, .01, .02, '#fff3dc', 0)
    prism([(-.06, 0), (.06, 0), (.06, .15), (.0, .21), (-.06, .15)], .02, mat('#fff3dc', .6), (1.36, -.715, 2.13)); cyl(1.62, -.715, 2.14, .055, .02, mat('#fff3dc', .6), rot=(90, 0, 0)); box(1.62, -.715, 2.13, .11, .02, .14, '#fff3dc', .01)
    # Kuehlregal hinten: hell, Joghurts, Milch, Kaese
    def kuehl():
        w = mat('#f4f6f6', .35); L_ = 5.4
        box(0, -.03, 0, L_, .06, 2.15, w, .01); box(0, -.38, 0, L_, .76, .32, mat('#cfd8da', .4, .2), .02); box(0, -.36, 2.1, L_ + .04, .74, .34, mat('#3f7fb8', .5), .03); box(0, -.735, 2.16, L_ - .1, .012, .22, mat('#5f9fd0', .5), 0)
        for s in (-1, 1):
            box(s * L_ / 2, -.36, 0, .06, .74, 2.15, w, .02)
        H_ = Haufen()
        for i, (z, t) in enumerate(((.34, .68), (.74, .56), (1.08, .5), (1.42, .46), (1.74, .42))):
            kiste(0, -t / 2, z - .02, L_ - .08, t, .02, w, 0); kiste(0, -t - .005, z - .045, L_ - .08, .012, .05, mat('#5f9fd0', .5), 0); kiste(0, -t - .0, z - .05, L_ - .1, .02, .006, mat('#ffffff', emit=2.4), 0)
            r = random.Random(60 + i); x = -L_ / 2 + .1
            while x < L_ / 2 - .12:
                c = r.choice(('#fffaf0', '#f7a8b8', '#6fb7e0', '#f2d06a', '#a9d05a', '#fffaf0')); c2 = r.choice(('#d9422f', '#3f7fb8', '#5f9f4a', '#8a4f9f', '#e8792e')); n = r.randint(4, 7)
                for _ in range(n):
                    if x > L_ / 2 - .12: break
                    if i in (1, 2, 3):
                        for st in range(2 + (i == 1)):
                            H_.rund(x, -t + .07, z + st * .098, .033, .085, c, .041); H_.rund(x, -t + .07, z + .085 + st * .098, .043, .006, c2); H_.rund(x, -t + .07, z + .02 + st * .098, .0365, .035, c2, .0395)
                        x += .092
                    else:
                        H_.kiste(x, -t + .08, z, .085, .085, .22, '#fffaf0'); H_.kiste(x, -t + .036, z + .05, .086, .002, .09, c2); H_.kiste(x, -t + .08, z + .22, .085, .02, .035, c2); x += .094
        H_.fertig()
        for q in (-1.8, 0, 1.8):
            flaechenlicht(q, -.7, 2.05, 1.6, .2, 16, '#eaf6ff', (q, -.3, .6))
        prism([(-.1, 0), (.1, 0), (.1, .16), (.05, .24), (.05, .3), (-.05, .3), (-.05, .24), (-.1, .16)], .02, mat('#fffaf0', .5), (0, -.75, 2.13), bevel=.004)
    bau(kuehl, 0, 9.48)
    # Licht: Leuchtbaender laengs, Haengeschilder mit Bildern
    for x in (-2.6, 0, 2.6):
        for y in (-2.4, .6, 3.6, 6.6):
            box(x, y, HW + .16, .2, 2.0, .06, mat('#e9e6e0', .5), .01); o = box(x, y, HW + .13, .15, 1.94, .035, mat('#fff8ea', .5, emit=4), .008); o.visible_shadow = False
    for y, c, art in ((2.2, '#5f9f4a', 0), (5.4, '#d9604a', 1)):
        box(0, y, 2.42, 1.0, .03, .38, mat(c, .6), .02)
        for s in (-1, 1):
            tube([(s * .42, y, 2.8), (s * .42, y, HW + .3)], .004, '#8a8f98')
        if art == 0:
            [box(-.24 + i * .16, y - .02, 2.5, .1, .012, .16 + .05 * (i % 2), '#fff3dc', .02) for i in range(4)]
        else:
            [cyl(-.2 + i * .2, y - .02, 2.52, .06, .012, mat('#fff3dc', .6), rot=(90, 0, 0)) for i in range(3)]
    # Vordergrund: Dosenpyramide, Wagen, Korb, Kram auf dem Boden
    H_ = Haufen()
    for l_ in range(5):
        for a in range(5 - l_):
            for b_ in range(3 if l_ < 3 else 2):
                H_.rund(-2.36 + (a + l_ / 2) * .125, -1.65 + b_ * .12, .14 + l_ * .15, .06, .148, ('#d9422f', '#f2b63c')[(a + l_ + b_) % 2]); H_.rund(-2.36 + (a + l_ / 2) * .125, -1.65 + b_ * .12, .18 + l_ * .15, .0607, .07, '#fff3dc')
    H_.fertig(); box(-2.1, -1.53, 0, .76, .5, .14, mat('#8a5a33', .7, wood=True), .01)
    bau(einkaufswagen, 1.95, -1.55, 0, 158)
    def korb():
        c = mat('#3f8f7a', .5); box(0, 0, 0, .4, .28, .02, c, .008)
        for s in (-1, 1):
            box(0, s * .15, .0, .42, .012, .22, c, .004); box(s * .21, 0, 0, .012, .3, .22, c, .004)
        tube([(-.2, .0, .21), (-.19, .1, .24), (.19, .1, .24), (.2, .0, .21)], .008, mat('#3a3f4a', .5))
        H2 = Haufen(); [H2.rund(-.13 + .085 * (i % 4), -.06 + .1 * (i // 4), .02, .033, .085, '#fffaf0', .041) for i in range(8)]; [H2.rund(-.13 + .085 * (i % 4), -.06 + .1 * (i // 4), .105, .043, .006, '#e2557a') for i in range(8)]; H2.fertig()
    bau(korb, .62, .42, 0, 24)
    H_ = Haufen(); H_.rund(-.42, .1, 0, .033, .085, '#fffaf0', .041); H_.rund(-.47, .24, 0, .033, .085, '#fffaf0', .041); H_.kiste(-.3, -.02, 0, .08, .05, .001, '#fffaf0', 30); H_.fertig()      # zwei leere Becher, Kassenzettel
    box(.88, 2.9, 0, .3, .24, .26, mat('#c9965c', .95), .006, 8); box(.86, 2.9, .26, .28, .22, .18, mat('#b98650', .95), .006, 14)
    bl._world('#f6f8ff', '#f6f8ff', .55)
    for y in (-1.6, 1.4, 4.4, 7.2):
        flaechenlicht(0, y, HW + .05, 3.0, 2.2, 62, '#fbfaff', (0, y, 0))
    flaechenlicht(0, -4.6, 2.6, 3, 1.4, 60, '#fff2e0', (0, 0, .9))
    ANK.update({'mann': (0, .5, 0), 'mitte': (0, 0, 0), 'links': (-.62, 0, 0), 'rechts': (.62, 0, 0), 'hinten': (0, 3.4, 0), 'kuehlregal': (0, 8.5, 0), 'becher': (-.45, .17, 0)})
    return dict(cam=((.3, -4.2, 1.6), (0, 1, 1.1), 26), exp=-.08)


# ================================================================ Kirche
def spitzbogen(b, h, n=10):
    """Umriss eines Spitzbogenfensters, Mitte unten im Ursprung."""
    R_ = b; z = h - b * .866; P_ = [(-b / 2, 0), (b / 2, 0)]
    P_ += [(-b / 2 + R_ * math.cos(math.radians(60) * i / n), z + R_ * math.sin(math.radians(60) * i / n)) for i in range(n + 1)]
    return P_ + [(b / 2 - R_ * math.cos(math.radians(60) * (1 - i / n)), z + R_ * math.sin(math.radians(60) * (1 - i / n))) for i in range(1, n + 1)]


def buntglas(b, h, seed, e=1.5, cols=('#e8483a', '#f2b63c', '#3f7fd0', '#4fa86a', '#8a5fc0', '#f7dc8a', '#5fc0d8'), motiv=0):
    """Bleiverglasung im Spitzbogen: kleine Scheiben, dunkle Stege, in der Mitte eine Blume oder Sonne. Rueckseite y 0, Schauseite -y."""
    r = random.Random(seed); U = spitzbogen(b, h); z1 = h - b * .866
    prism(spitzbogen(b + .22, h + .16), .16, mat('#d8c8ac', .85, noise=.12), (0, .0, -.08), bevel=.01); prism(spitzbogen(b + .04, h + .03), .02, mat('#2f2a38', .7), (0, -.085, -.015))
    def halb(z):                                                          # halbe Breite auf Hoehe z
        return b / 2 if z <= z1 else max(0, math.sqrt(max(0, b * b - (z - z1) ** 2)) - b / 2)
    nx, nz = max(3, round(b / .13)), round(h / .16); G_ = {}
    cx, cz, R0 = 0, z1 * .72, b * .36
    for j in range(nz):
        for i in range(nx):
            za, zb = h * j / nz + .007, h * (j + 1) / nz - .007; ha, hb = halb(za) * 2 - .02, halb(zb) * 2 - .02
            if hb < .05: continue
            u0, u1 = i / nx - .5, (i + 1) / nx - .5; q = .007
            P_ = [(u0 * ha + q, -.098, za), (u1 * ha - q, -.098, za), (u1 * hb - q, -.098, zb), (u0 * hb + q, -.098, zb)]
            rand = i in (0, nx - 1) or j == 0; d = math.hypot((u0 + u1) / 2 * ha - cx, (za + zb) / 2 - cz)
            c = (cols[(j + motiv) % 2 * 2] if rand else cols[1] if d < R0 * .6 else cols[(0, 2, 4)[motiv % 3]] if d < R0 * 1.15 else r.choice(cols[2:]))
            G_.setdefault(c, []).append(P_)
    for c, P_ in G_.items():
        flaeche(P_, mat(c, .3, emit=e))
    P_ = [[(math.cos(a) * .05, -.1, cz + math.sin(a) * .05) for a in [k / 14 * 6.283 for k in range(14)]]]
    for k in range(8):
        a = k * .7854; P_.append([(math.cos(a + t) * q_, -.1, cz + math.sin(a + t) * q_) for t, q_ in ((-.2, .075), (.2, .075), (.26, R0 * .7), (0, R0 * .95), (-.26, R0 * .7))])
    flaeche(P_, mat('#fff0b0', .3, emit=e * 1.15))


def bank18(b=2.0):
    """Kirchenbank, Blick nach +y (Lehne vorn bei -y), Mitte im Ursprung, Sitz .45."""
    h, h2 = holz_('#9a5f30', 'x', .42), holz_('#8a5228', 'z', .45)
    box(0, .02, .42, b, .38, .035, h, .01); box(0, -.2, .5, b, .03, .42, h, .008); box(0, -.21, .9, b + .02, .06, .035, h, .012); box(0, -.2, .16, b, .025, .2, h, .006); box(0, -.36, .66, b, .13, .022, h, .006)
    for s in (-1, 1):
        prism([(-.26, 0), (.22, 0), (.24, .44), (.1, .56), (-.13, .62), (-.15, .98), (-.24, .98), (-.26, .62)], .045, h2, (s * b / 2, 0, 0), (0, 0, 90), .008)


def strauss(x, y, z, r=.2, seed=1, cols=('#ffffff', '#f7b8c8', '#fff0b8', '#e2557a'), vase=None):
    q = random.Random(seed)
    if vase:
        cyl(x, y, z, r * .32, r * 1.1, mat(vase, .35), r2=r * .42, bevel=.01); z += r * 1.1
    for i in range(26):
        a, b, c = q.uniform(0, 6.283), q.uniform(0, 1) ** .5 * r, 0; h = (1 - (b / r) ** 2) * r * .8
        ball(x + math.cos(a) * b, y + math.sin(a) * b, z + h, r * q.uniform(.16, .27), mat(q.choice(cols), .8), (1, 1, .8), lumpy=.3, sub=2)
    for i in range(14):
        a = q.uniform(0, 6.283); o = ball(x + math.cos(a) * r * .95, y + math.sin(a) * r * .95, z + q.uniform(-.02, .06), r * .3, mat(q.choice(('#4f8a44', '#6fa858')), .8), (1, .45, .14), sub=2); o.rotation_euler = (0, q.uniform(-.2, .5), a)


def kerze(x, y, z, h, r=.022, an=True):
    cyl(x, y, z, r, h, mat('#fff3d8', .6, emit=.12), bevel=.004, seg=20); tube([(x, y, z + h), (x, y, z + h + .015)], .0025, '#3a2a20')
    if an:
        o = ball(x, y, z + h + .036, .015, mat('#ffd070', .5, emit=9), (.8, .8, 1.9), sub=2); o.visible_shadow = False


def kirche(v):
    BR, YR, HR = 4.0, 5.6, 6.2
    pu, st = putz('#ecdcc0', .22), putz('#d9c4a0', .3)
    kiste(0, 0, -.1, BR * 2 + 1, 14, .1, fliesen(.5, .5, '#cdb795', '#bda27c', '#8f7a5c', 0, .32, True, dreck=.3), 0)
    kiste(0, YR + .15, 0, BR * 2 + .6, .3, HR + 1.5, pu, 0)
    for s in (-1, 1):
        kiste(s * (BR + .15), -.4, 0, .3, 12.6, HR, pu, 0); box(s * (BR - .03), -.4, 0, .06, 12.4, .9, mat('#a88458', .6, wood=True), .01); box(s * (BR - .05), -.4, .9, .1, 12.4, .05, mat('#8a6238', .5, wood=True), .012)
        for y in (-3.4, -.6, 2.2, 5.0):                                    # Wandpfeiler, Bogen, Balken
            box(s * (BR - .18), y, 0, .36, .46, 4.4, st, .03); box(s * (BR - .2), y, 4.4, .46, .56, .14, st, .03); box(s * (BR - .2), y, 0, .46, .56, .3, st, .03)
            tube([(s * (BR - .2 - (1 - math.cos(t)) * (BR - .2)), y, 4.5 + math.sin(t) * 2.0) for t in [i / 16 * math.pi / 2 for i in range(17)]], .13, st)
        for y in (-2.0, .8, 3.6):
            bau(lambda: buntglas(1.0, 2.9, 5 + int(y * 3) + s, 1.2, motiv=int(y + 4)), s * (BR + .06), y, 1.45, -s * 90)
    licht_durch([kiste(0, -.4, HR + .5, BR * 2 + .6, 12.6, .1, mat('#a87c4a', .7, wood=True), 0)])
    # Chorwand: drei hohe Fenster, Mitte am groessten; Bogen davor
    for x, b, h, z, m_ in ((-1.75, 1.0, 3.0, 1.75, 1), (0, 1.35, 3.9, 1.6, 0), (1.75, 1.0, 3.0, 1.75, 2)):
        bau(lambda: buntglas(b, h, 11 + m_, 1.75, motiv=m_), x, YR + .06, z)
    # Altarstufe, Altar mit Decke, Kerzen, Blumen
    box(0, 3.55, 0, 5.4, 2.9, .15, fliesen(.4, .4, '#dcc8a4', '#cdb48c', '#8f7a5c', 0, .35, False, dreck=.25), .02); AY, AZ = 3.0, .15
    box(0, AY, AZ, 1.7, .66, .84, st, .02); box(0, AY, AZ, 1.86, .8, .08, st, .015); box(0, AY, AZ + .84, 2.0, .84, .09, mat('#d8c4a0', .6, noise=.15), .015)
    for x in (-.55, 0, .55):
        prism(spitzbogen(.4, .58), .02, mat('#c4a878', .8), (x, AY - .335, AZ + .14), bevel=.005)
    lein = flausch('#fffaf0', '#e8dfca', 40); decke_ueber(-1.0, 1.0, AY - .42, AY + .42, AZ + .93, (.16, .16, .2, .1), lein, .004, 2)
    P_ = []                                                                # Spitzenkante aus Boegen
    for i in range(30):
        x = -1.0 + 2.0 * (i + .5) / 30; P_.append([(x + .036 * math.cos(a), AY - .475, AZ + .775 + .036 * math.sin(a)) for a in [k / 8 * 6.283 for k in range(8)]])
    flaeche(P_, mat('#e2b65a', .7))
    for s in (-1, 1):
        for i, h in enumerate((.42, .32, .24)):
            cyl(s * (.82 - i * .14), AY + .05 - .06 * i, AZ + .945, .045, .03, messing(), r2=.03, bevel=.004); kerze(s * (.82 - i * .14), AY + .05 - .06 * i, AZ + .97, h)
        strauss(s * .32, AY - .02, AZ + .945, .17, 3 + s, vase='#f7efe0')
        # grosse Standleuchter und Bodenstraeusse
        x = s * 1.45; cyl(x, AY - .2, AZ, .15, .03, messing(), bevel=.008); cyl(x, AY - .2, AZ, .018, 1.12, messing()); [ball(x, AY - .2, AZ + q, .04, messing(), sub=2) for q in (.4, .8)]; cyl(x, AY - .2, AZ + 1.12, .03, .03, messing(), r2=.085); kerze(x, AY - .2, AZ + 1.15, .34, .034)
        strauss(s * 2.05, AY - .3, AZ, .36, 7 + s, vase='#c98a5a')
    box(0, AY - .02, AZ + .95, .32, .22, .03, mat('#7a3a2a', .6), .006); box(0, AY - .02, AZ + .98, .3, .21, .015, mat('#fff6e2', .9), .006)      # Buch
    # Roter Teppich, an den Raendern goldene Borte; Stufe hinauf
    tp, bo = flausch('#b8322f', '#8a1f24', 30), flausch('#e2b04a', '#b8822f', 30)
    kiste(0, -2.0, .0, 1.5, 8.2, .012, bo, 0); kiste(0, -2.0, .001, 1.36, 8.2, .014, tp, 0); kiste(0, 2.092, 0, 1.36, .014, .16, tp, 0); kiste(0, 2.33, .15, 1.36, .5, .012, tp, 0)
    # Baenke mit Schleifen, Gesangbuecher, ein Hut
    bk = neu(lambda: bank18(2.35)); r = random.Random(5)
    for s in (-1, 1):
        for j, y in enumerate((-3.35, -2.4, -1.45, -.5, .45)):
            for o in bk:
                q = o.copy(); bpy.context.scene.collection.objects.link(q); q.matrix_world = Matrix.Translation((s * 2.1, y, 0)) @ o.matrix_basis
            x = s * .895
            for t in (-1, 1):
                ball(x, y - .05 + t * .06, .84, .06, mat('#fffaf4', .9), (.35, 1.1, .65), sub=2); tube([(x, y - .05, .84), (x - s * .01, y - .05 + t * .04, .7), (x, y - .05 + t * .06, .58)], .009, mat('#fffaf4', .9))
            strauss(x, y - .05, .85, .07, j + 9, ('#ffffff', '#f7b8c8', '#f2d06a'))
            for i in range(3):
                if r.random() < .7:
                    box(s * (1.3 + i * .6) + r.uniform(-.1, .1), y - .36, .683, .11, .1, .025, mat(r.choice(('#7a2f2a', '#2f4a6f', '#3a5a3f')), .7), .004, r.uniform(-15, 15))
    for o in bk:
        bpy.data.objects.remove(o)
    cyl(1.75, -1.42, .455, .15, .01, mat('#5a4a6f', .9)); cyl(1.75, -1.42, .46, .085, .09, mat('#5a4a6f', .9), bevel=.02)
    # Bluetenblaetter auf dem Teppich
    H_ = Haufen()
    for i in range(90):
        x, y, a = r.gauss(0, .34), r.uniform(-3.6, 1.7), r.uniform(0, 3); q = r.uniform(.012, .024)
        if abs(x) < .7:
            H_.roh([(x + math.cos(a) * q, y + math.sin(a) * q, .018), (x - math.sin(a) * q * .6, y + math.cos(a) * q * .6, .021), (x - math.cos(a) * q, y - math.sin(a) * q, .017), (x + math.sin(a) * q * .6, y - math.cos(a) * q * .6, .022)], [(0, 1, 2, 3)], r.choice(('#fff4f0', '#f7b8c8', '#fbd8d8')))
    H_.fertig()
    # Orgel hinten links, Kanzel aus Holz hinten rechts
    def orgel():
        h = holz_('#8a5228', 'z', .42); box(0, -.35, 0, 1.5, .7, 1.25, h, .015); box(0, -.35, 1.25, 1.62, .78, .06, h, .015); box(0, -.76, .66, 1.0, .2, .05, h, .008)
        for i in range(26):
            box(-.45 + i * .036, -.77, .71, .032, .16, .018, mat('#fffaf0', .3), .003)
        for i in range(13):
            u = abs(i - 6); l_ = 1.5 - .11 * u if i % 2 == 0 else 1.32 - .1 * u; x = -.66 + i * .11
            cyl(x, -.45, 1.31, .012, .14, metall('#d9dce2', .24), r2=.045, seg=20); cyl(x, -.45, 1.45, .045, l_, metall('#d9dce2', .24), seg=20); box(x, -.494, 1.5, .04, .008, .05, '#3a3440', .004)
        for s in (-1, 1):
            box(s * .76, -.4, 1.3, .08, .2, 1.4, h, .015)
        box(0, -1.15, .44, .9, .28, .04, h, .01); [box(s * .38, -1.15, 0, .05, .24, .44, h, .006) for s in (-1, 1)]
    bau(orgel, -3.0, 4.95, .0, 18)
    bau(lambda: (cyl(0, 0, .5, .46, .75, holz_('#8a5228', 'z', .42), seg=8, smooth=False), cyl(0, 0, 1.25, .5, .06, holz_('#9a5f30', 'x', .42), seg=8, smooth=False), cyl(0, 0, 0, .14, .5, holz_('#8a5228', 'z', .42), r2=.34, seg=8, smooth=False), box(0, -.25, 1.31, .44, .3, .03, holz_('#9a5f30', 'x', .42), .006)), 3.0, 4.2, 0, 22.5)
    # Haengeleuchter
    for y in (-1.2, 1.7):
        for s in (-1, 1):
            tube([(s * 2.2, y, 3.5), (s * 2.2, y, HR + .5)], .008, '#6a4a2a'); tube([(s * 2.2 + math.cos(a) * .3, y + math.sin(a) * .3, 3.2) for a in [k / 24 * 6.283 for k in range(24)]], .016, messing(), True)
            for k in range(6):
                a = k * 1.047; tube([(s * 2.2, y, 3.5), (s * 2.2 + math.cos(a) * .3, y + math.sin(a) * .3, 3.2)], .005, messing()); leuchte(s * 2.2 + math.cos(a) * .3, y + math.sin(a) * .3, 3.27, .045, e=3.2)
            point(s * 2.2, y, 3.1, 46, '#ffcf90', .3)
    bl._world('#ffe6c4', '#ffeed8', .42); flaechenlicht(0, -4.6, 4.2, 4.5, 2, 230, '#ffe6c2', (0, 1.0, .8)); flaechenlicht(0, 1.0, 5.6, 3.4, 3.4, 150, '#ffeccc', (0, 1.6, 0)); point(0, 2.4, 1.75, 22, '#ffc070', .3); point(-1.45, 2.55, 1.85, 9, '#ffb860', .1); point(1.45, 2.55, 1.85, 9, '#ffb860', .1)
    spot(5.6, 3.0, 5.0, (-.6, .6, 0), 900, '#ffd9a0', 20, .6, .1)
    ANK.update({'altar': (0, 3, .15), 'braeutigam': (.0, .95, .015), 'braut': (-.75, .75, .015), 'pfarrer': (0, 2.45, .165), 'drei_schritte': (0, .95, .015), 'orgel': (-3.0, 4.6, 0), 'gang': (0, -1.5, .015)})
    return dict(cam=((.2, -5.2, 1.6), (0, 2, 1.3), 24), exp=-.02)


# ================================================================ Garten nebenan, Nacht
def gartenzwerg():
    """40 cm, Muetze, Bart, Laterne in der Hand, etwas verwittert. Fuss im Ursprung."""
    bl_, ro, ba, ha = mat('#3f6fa8', .6, noise=.2, noise_scale=20), mat('#d23a2c', .6, noise=.2, noise_scale=20), mat('#f7f2e6', .8), mat('#e8b48c', .7)
    cyl(0, 0, 0, .1, .025, mat('#6f8f5a', .9), bevel=.006)
    for s in (-1, 1):
        ball(s * .04, -.03, .045, .036, mat('#4a3020', .6), (1, 1.5, .8), sub=3); tube([(s * .065, 0, .19), (s * .1, -.04, .15), (s * .075, -.085, .15)], .021, bl_); ball(s * .072, -.09, .15, .02, ha, sub=2)
    ball(0, 0, .13, .085, bl_, (1, .9, 1.05), sub=4); cyl(0, 0, .105, .086, .014, mat('#3a2a20', .6)); box(0, -.084, .104, .024, .01, .018, messing(), .002)
    ball(0, -.006, .245, .055, ha, sub=3); ball(0, -.04, .215, .05, ba, (1, .6, 1.25), lumpy=.18, sub=3); ball(0, -.06, .248, .014, ha, sub=2)
    for s in (-1, 1):
        ball(s * .019, -.053, .262, .006, '#2a2430', sub=2); ball(s * .02, -.053, .238, .016, ba, (1.5, .6, .6), sub=2)
    cyl(0, 0, .268, .06, .15, ro, r2=.008, seg=24).rotation_euler = (.08, .05, 0); tube([(math.cos(a) * .058, math.sin(a) * .058, .272) for a in [k / 20 * 6.283 for k in range(20)]], .009, ro, True)
    cyl(.078, -.1, .075, .02, .05, mat('#ffd98a', .4, emit=2.5), seg=12); cyl(.078, -.1, .125, .024, .012, mat('#3a3f4a', .5), r2=.008, seg=12); cyl(.078, -.1, .068, .023, .008, mat('#3a3f4a', .5), seg=12)


def waeschespinne():
    m = metall('#c9ced6', .35); cyl(0, 0, 0, .06, .05, mat('#8a8f98', .8)); cyl(0, 0, 0, .022, 1.85, m)
    A = [(math.cos(math.radians(20 + 90 * i)), math.sin(math.radians(20 + 90 * i))) for i in range(4)]
    for a, b in A:
        tube([(0, 0, 1.35), (a * 1.25, b * 1.25, 1.85)], .012, m); tube([(0, 0, 1.75), (a * .6, b * .6, 1.6)], .008, m)
    for q in (.45, .65, .85, 1.05, 1.24):
        z = 1.35 + .5 * q / 1.25; tube([(a * q, b * q, z) for a, b in A], .0035, '#e8ecf0', True)
    r = random.Random(12)
    def stueck(i, q, u, b, h, c, art):
        (ax, ay), (bx, by) = A[i], A[(i + 1) % 4]; z = 1.35 + .5 * q / 1.25; L_ = q * 1.414
        P0, d = Vector((ax * q, ay * q, 0)), Vector((bx - ax, by - ay, 0)).normalized(); n = Vector((-d.y, d.x, 0)); w = r.uniform(0, 6)
        m_ = c if not isinstance(c, str) else flausch(c, None, 30, .1)
        def f(p, s):
            x = u + (p - .5) * b; k = P0 + d * x + n * ((1 - s) * (.035 * math.sin(p * 11 + w) + .06 * (1 - s))); return (k.x, k.y, z - .01 - (1 - s) * h)
        if art == 'hemd':
            tuch(f, 14, 12, m_)
            for s_ in (-1, 1):
                k = P0 + d * (u + s_ * b * .5); tuch(lambda p, s: tuple(k + d * s_ * (.13 * p + .08 * (1 - s)) + n * .02 * math.sin(p * 5) + Vector((0, 0, z - .015 - .1 * p - .17 * (1 - s)))), 5, 5, m_)
        elif art == 'socke':
            for s_ in (0, .11):
                k = P0 + d * (u + s_); tube([(k.x, k.y, z - .01), (k.x, k.y, z - .2), (k.x + d.x * .07, k.y + d.y * .07, z - .235)], .027, m_)
        else:
            tuch(f, 18, 12, m_)
        for e in (-.42, .42):
            k = P0 + d * (u + e * b); box(k.x, k.y, z - .035, .014, .014, .06, mat(r.choice(('#d9422f', '#f2b63c', '#3f7fb8')), .5), .003, r.uniform(0, 90))
    for a in ((3, 1.24, .45, .62, .8, '#f3ecdc', 'tuch'), (3, 1.24, 1.2, .42, .55, '#d9604a', 'hemd'), (2, 1.24, .5, .5, .6, '#5f8fc0', 'hemd'), (2, 1.24, 1.3, .55, .7, '#f2c46a', 'tuch'), (3, .85, .5, .1, .2, '#7a5f9f', 'socke'), (0, 1.24, .9, .7, .8, '#cfe0d8', 'tuch'), (1, 1.05, .7, .45, .55, '#f7b8c8', 'hemd')):
        stueck(*a)


def garten18(v):
    WX_, WY = 1.9, 3.6                                                     # Terrassentuer: Mitte x, Hauswand y
    def boden(x, y):
        return .03 * mn.noise(Vector((x * .7, y * .7, 3))) * (0 if x > -.6 and y > 1.6 else 1)
    def weg(x, y):
        return .5 + (min(x + .55 + .1 * mn.noise(Vector((x * 3, y * 3, 1))), 5) if y > 1.75 + .06 * math.sin(x * 3) else -1)
    gitter(stufen((-30, -7, 2), (-7, 7, .2), (7, 30, 2)), stufen((-9, -4, .5), (-4, 6, .2), (6, 50, 2)), boden, zweierlei(('#4f8a3a', '#3f7830'), ('#8a7a60', '#6d6048'), rauh=(.95, .9), stoss=.5))
    rasen([(-7, -4.5, 7, 3.6, 120), (-9, 3.6, -.6, 8, 40)], boden, cols=('#6cb83c', '#8cc44a', '#4c9a33', '#a0c456'), h=.075, frei=lambda x, y: (x > -.65) & (y > 1.72))
    bluemchen(70, -7, -4, 6, 1.6, boden)
    # Terrasse aus Platten, Haus mit Terrassentuer
    plattenboden(-.6, 6.2, 1.75, WY, .45, .03, '#c9b89c', '#b8a586')
    pu = putz('#ecd6ac', .4); HX0, HX1 = -.35, 6.6
    wand(HX0, HX1, WY, 3.1, pu, [(WX_ - .85, WX_ + .85, .04, 2.2), (4.1, 5.2, .95, 2.15)], t=.25); [kiste((q0 + q1) / 2, WY - .01, 0, q1 - q0, .06, .28, mat('#9a8f88', .8, noise=.15), .01) for q0, q1 in ((HX0 - .02, WX_ - .9), (WX_ + .9, HX1 + .02))]; kiste(HX0 + .12, WY + 2.6, 0, .24, 5, 3.1, pu, 0)
    dz = mat('#a8523f', .8, noise=.25, noise_scale=9, bump=.4); H_ = Haufen()
    o = box((HX0 + HX1) / 2, WY - .1, 3.02, HX1 - HX0 + .7, .16, .14, mat('#7a5236', .6, wood=True), .01); walze((HX0 + HX1) / 2, WY - .32, 3.1, .07, HX1 - HX0 + .7, metall('#8d9298', .5))
    prism([(-.35, 3.12), (3.6, 5.4), (3.6, 5.1), (-.35, 2.98)], HX1 - HX0 + .7, dz, ((HX0 + HX1) / 2, WY, 0), (0, 0, 90))
    tube([(HX0 - .1, WY - .3, 3.05), (HX0 - .1, WY - .08, 2.8), (HX0 - .1, WY - .08, .1)], .04, metall('#8d9298', .5))
    wh = anstrich('#f7efdc', .5, .3, .5, unten=.3)
    # Terrassentuer: linker Fluegel einen Spalt offen, warmes Licht, Vorhang, Zimmer dahinter
    for x in (-.85, .85):
        box(WX_ + x, WY + .06, .03, .09, .2, 2.2, wh, .008)
    box(WX_, WY + .06, 2.16, 1.75, .2, .09, wh, .008); box(WX_, WY + .02, .0, 1.8, .34, .05, mat('#a8a2a0', .8, noise=.2), .01)
    def fluegel():
        for x in (.04, .72):
            box(x, 0, 0, .08, .05, 2.08, wh, .008)
        for z, h in ((0, .24), (2.0, .08), (1.0, .05)):
            box(.38, 0, z, .7, .05, h, wh, .008)
        tube([(.7, -.03, 1.05), (.7, -.07, 1.05), (.62, -.07, 1.05)], .009, messing())
    bau(fluegel, WX_ - .79, WY + .05, .055, 24, 1); bau(fluegel, WX_ + .79, WY + .05, .055, 0, (-1, 1, 1))
    def zimmer():
        zw = mat('#e8b878', .9, noise=.04); kiste(0, 2.55, 0, 3.6, .1, 2.6, zw, 0); [kiste(q * 1.75, 1.3, 0, .1, 2.5, 2.6, zw, 0) for q in (-1, 1)]; bretter(-1.7, 1.7, .1, 2.5, 'x', '#a8703c', .15, .055, 3); kiste(0, 2.49, .05, 3.4, .03, .14, mat('#fff3dc', .6), 0); licht_durch([kiste(0, 1.3, 2.6, 3.6, 2.6, .05, mat('#fff0d8', .9), 0)])
        lampenschirm(-.75, 2.1, .78, .17, .22, 2.2); box(-.75, 2.12, 0, .8, .4, .78, mat('#8a5228', .5, wood=True), .012); bau(lambda: bild(0, 0, 0, .7, .5, 2), .3, 2.5, 1.35); buecher(.5, 1.2, 2.36, .9, 4); box(.85, 2.38, .87, .8, .22, .03, mat('#8a5228', .5, wood=True), .006); bau(lambda: zimmerpflanze(.9, '#d9795c', '#4f9a72', 2), 1.25, 2.0)
        point(-.1, 1.3, 2.2, 70, '#ffc67a', .15)
        for x0, x1 in ((-.95, -.62), (.6, .95)):
            vorhang(x0, x1, .05, 2.3, flausch('#d9604a', '#b84a38', 30), 4, .03, .36)
    bau(zimmer, WX_, WY + .1)
    fenster_ein('scheibe', 4.65, WY + .25, .95, 180, 1.1, 1.2, 2, (.62,), .2, brett_=False); box(4.65, WY + .5, .8, 1.5, .03, 1.5, mat('#ffcf86', .8, emit=.75), 0); box(4.65, WY - .08, .88, 1.3, .24, .06, wh, .012)
    for x, h, c in ((4.3, .2, '#e2557a'), (4.55, .24, '#f7efe0'), (4.8, .2, '#e2557a'), (5.05, .22, '#f2b63c')):
        strauss(x, WY - .1, .98, .13, int(x * 10), (c, c, '#fff0c8'))
    box(4.65, WY - .1, .93, 1.05, .16, .13, mat('#b5603f', .8), .015)
    # Wandlampe, Schlauch, Gummistiefel, Grill, Tisch, Stuhl
    box(.72, WY - .03, 2.0, .1, .05, .16, mat('#3a3f4a', .5), .01); leuchte(.72, WY - .12, 2.02, .075, '#ffd890', 4); point(.72, WY - .22, 2.0, 34, '#ffc878', .1)
    for k in range(5):
        tube([(.18 + math.cos(a) * (.17 + .012 * k), WY - .06 - .018 * k, .95 + math.sin(a) * (.2 + .012 * k)) for a in [i / 26 * 6.283 for i in range(26)]], .012, mat('#4f9a5a', .5), True)
    bau(lambda: stiefel('#4f7a4a', s=1.05), .95, WY - .25, .035, 14); bau(lambda: stiefel('#4f7a4a', s=1.05), .8, WY - .28, .035, -8)
    def tisch():
        w = holz_('#9a7450', 'x', .6)
        for i in range(6):
            box(0, -.32 + i * .128, .7, 1.1, .115, .03, w, .006)
        for x in (-.45, .45):
            for y in (-.28, .28):
                box(x, y, 0, .05, .05, .7, w, .006)
        cyl(.1, 0, .73, .09, .13, mat('#b5603f', .8), r2=.11, bevel=.008); strauss(.1, 0, .85, .13, 2); tasse(-.3, -.15, .73, '#f7efe0')
    bau(tisch, 4.4, 2.55, .03, 4)
    def stuhl():
        w = holz_('#9a7450', 'x', .6); [box(0, -.2 + i * .1, .43, .46, .085, .022, w, .005) for i in range(5)]; [box(0, .24, .55 + i * .12, .46, .02, .09, w, .005) for i in range(4)]
        for x in (-.21, .21):
            box(x, -.2, 0, .04, .04, .43, w, .005); box(x, .24, 0, .04, .04, 1.0, w, .005)
    bau(stuhl, 3.5, 2.35, .03, -70); bau(stuhl, 5.3, 2.3, .03, 60)
    # Hecke links und hinten, Beet, Zaunluecke, Gartentor
    bl.hedge(-6.6, -2.2, -6.4, 6.4, 1.7, .8, '#3f8a3a'); bl.hedge(-6.4, 6.6, -.6, 6.9, 1.6, .8, '#3f8a3a'); bl.hedge(6.9, -1.5, 6.9, 3.5, 1.5, .7, '#3f8a3a')
    kiste(-3.2, 5.55, -.02, 5.0, .9, .06, mat('#6a4a34', 1, noise=.3, noise_scale=9), .02)
    r = random.Random(7)
    for i in range(16):
        x = -5.5 + i * .31; h = r.uniform(.45, .95); cyl(x, 5.5 + r.uniform(-.2, .2), 0, .012, h, '#4d9a3a', seg=6); y = 5.5; c = r.choice(('#f2b63c', '#e2557a', '#fffaf0', '#b98cd0')); ball(x, y, h, .075, mat(c, .8), (1, .6, 1), lumpy=.3, sub=2); ball(x, y - .05, h, .028, '#7a4a28', sub=2); ball(x + .05, y, h * .5, .08, mat('#4f9a3a', .8), (1.2, .4, .3), sub=2)
    bau(waeschespinne, -3.75, 2.3, 0, 8)
    bau(lambda: (box(0, 0, .12, .56, .38, .26, mat('#e8dcc0', .9, noise=.2, noise_scale=30), .03), kissen(0, 0, .28, .5, .34, .22, flausch('#8fb8d0', '#6f98b8', 30), 10)), -3.1, 1.15, -.1, 20)
    bau(gartenzwerg, -.62, .85, 0, 14, 1.15); bau(gartenzwerg, 3.35, .75, .0, -25, .85)
    def giesskanne():
        m = mat('#5f8fa8', .4, .4, noise=.2); cyl(0, 0, 0, .12, .24, m, r2=.11, bevel=.01); tube([(.1, 0, .06), (.24, 0, .2), (.32, 0, .33)], .02, m); cyl(.33, 0, .33, .025, .03, m, r2=.05).rotation_euler = (0, .7, 0); tube([(-.1, 0, .22), (-.17, 0, .28), (-.2, 0, .16), (-.12, 0, .06)], .01, m); tube([(-.08, 0, .24), (0, 0, .34), (.08, 0, .24)], .01, m)
    bau(giesskanne, 2.75, .95, .0, 20); ball(-4.6, -.5, .1, .11, mat('#d9422f', .5, noise=.6, noise_scale=3, color2='#fff3dc'), sub=4)
    for x, y in ((-1.35, 1.85), (-1.2, 2.6), (-1.05, 3.4)):                 # kleine Solarlampen am Terrassenrand
        cyl(x, y, 0, .012, .26, '#3a3f4a', seg=10); leuchte(x, y, .3, .045, '#ffe6a8', 4); cyl(x, y, .335, .055, .015, '#3a3f4a', seg=16); point(x, y, .34, 3, '#ffd890', .05)
    # Vordergrund: Gras und Busch unscharf am Rand
    bush(-5.6, -1.6, .55, '#4a9a3c'); bush(5.4, -.9, .5, '#4a9a3c')
    # hinten: Baeume, Nachbarhaeuser, Mond
    tree(-7.6, 9.5, 4.8, '#4f9e35', s=1.3); tree(-1.4, 11, 5.0, '#458f33', s=1.4); haeuser(((-14.5, 14, 16), (-17, 24, 8), (3, 30, 0)), .6); tree(-9.5, 22, 4.6, '#458f33', s=1.4); tree(-5.6, 26, 4.6, '#4f9e35', s=1.5); huegelring(60, 100, 8, '#3a5f7a', 3, -1)
    licht_egal([ball(-19.5, 74, 21.5, 3.3, mat('#fff3cf', emit=1.5), sub=4)] + [ball(-19.5 + x * .8, 71.2, 21.5 + z * .8, q * .8, mat('#eadcae', emit=1.25), (1, .1, 1), sub=3) for x, z, q in ((-1.2, 1.1, .8), (1.0, -.6, 1.0), (.4, 1.6, .5))])
    nachthimmel(.42, 2.0, (50, 0, -30))
    flaechenlicht(WX_, WY - .1, 1.3, 1.5, 1.9, 46, '#ffc070', (WX_ - .9, -1.2, .2)); flaechenlicht(-.6, -5.5, 3.6, 4, 2, 70, '#aebcff', (-.5, .5, .8))
    ANK.update({'einbrecher': (.9, 0, 0), 'polizist': (-2.0, 0, 0), 'terrassentuer': (WX_, WY, .05), 'zwerg': (-.62, .85, 0), 'waesche': (-3.75, 2.3, 0), 'mitte': (-.55, 0, 0)})
    return dict(cam=((-.4, -6, 1.6), (-.4, 0, 1.1), 28), exp=.3)


# ================================================================ Laster: Kabine von vorn
PL = (-1.05, -.35, .35, 1.05)


def kabine18(v):
    """Kabinenboden z 0. Scheibe y -.86 (unten) bis -.7 (oben), Loch x -1.42..1.42, z .82..1.72."""
    lk_ = anstrich('#3f7f9a', .32, .35, .6, '#c9d8d8', .5, .4); du_, gr = mat('#2b3044', .6), mat('#4a5068', .7); ch = metall('#cfd4da', .25); X = 1.42
    # Aussen: Bug, Scheibenrahmen, Dach
    def bogen(y0, y1, z0, z1, m, b0, b1, rund=.05):
        prism([(-b0, z0), (b0, z0), (b1, z1), (-b1, z1)], .07, m, (0, (y0 + y1) / 2, 0), (0, 0, 0), .02)
    box(0, -.9, -1.0, 3.14, .16, 1.74, lk_, .07, 0, 5); box(0, -.955, .62, 3.0, .1, .16, lk_, .04)
    for s in (-1, 1):
        o = box(s * (X + .075), -.79, .74, .15, .16, 1.06, lk_, .05, 0, 4); o.rotation_euler = (math.radians(-9), 0, 0)
        box(s * 1.52, -.2, -.4, .08, 1.3, 2.3, lk_, .03)
    box(0, -.74, 1.72, 3.14, .3, .2, lk_, .07, 0, 5); box(0, .05, 1.86, 3.1, 1.7, .1, lk_, .05); box(0, -.98, 1.78, 2.9, .3, .035, du_, .015)       # Sonnenblende aussen
    for x in (-1.2, -.6, 0, .6, 1.2):
        ball(x, -.86, 1.95, .045, mat('#ffb84a', .4, emit=4), (1.5, 1, .8), sub=3).visible_shadow = False
    for i in range(6):                                                     # Kuehlergrill
        box(0, -.99, -.62 + i * .17, 1.9, .03, .1, du_, .012); box(0, -1.012, -.565 + i * .17, 1.9, .012, .02, ch, .004)
    box(0, -1.03, .42, .34, .03, .13, ch, .03); box(0, -1.05, .476, .2, .012, .02, mat('#f3e3c0', .4), .004)
    for s in (-1, 1):                                                      # Scheinwerfer
        box(s * 1.24, -.99, -.42, .44, .05, .34, ch, .04); cyl(s * 1.24, -1.02, -.25 - .02, .12, .04, mat('#fff3d0', .3, emit=5), rot=(90, 0, 0), bevel=.01); box(s * 1.24, -.99, -.03, .4, .04, .08, mat('#ff9a3a', .4, emit=1.4), .02); point(s * 1.24, -1.3, -.25, 10, '#ffe6b0', .1)
        # Spiegel an Armen
        tube([(s * 1.52, -.75, 1.62), (s * 1.78, -.95, 1.6), (s * 1.78, -.95, 1.0), (s * 1.52, -.78, .92)], .016, du_); box(s * 1.8, -.96, 1.06, .22, .08, .46, du_, .03); box(s * 1.8, -.918, 1.09, .18, .006, .4, metall('#c9d4dc', .08), .01)
    for x, a in ((-.95, 62), (.0, 62), (.8, 62)):                          # Wischer
        t = math.radians(a); p = (x, -.92, .82); q = (x + math.sin(t) * .52, -.9, .82 + math.cos(t) * .2); tube([p, q], .009, '#1f2333'); tube([(q[0] - .3, q[1] - .012, q[2] - .11), (q[0] + .12, q[1] - .005, q[2] + .045)], .007, '#1f2333')
    H_ = Haufen(); r = random.Random(3)                                    # Muecken und Staub auf dem Bug
    for i in range(70):
        H_.kiste(r.uniform(-1.5, 1.5), -.9812, r.uniform(-.4, .6), r.uniform(.004, .012), .001, r.uniform(.004, .01), '#5a3a34', r.uniform(-3, 3))
    H_.fertig()
    # Innen: Boden, Rueckwand mit Schlafkabine, Himmel, Tueren
    kiste(0, .3, -.05, 3.0, 2.2, .05, mat('#3a3f55', .9), 0); bl_ = flausch('#7a6f8a', '#655a78', 30)
    kiste(0, 1.02, 0, 3.0, .08, 1.9, bl_, 0); kiste(0, .1, 1.8, 3.0, 1.9, .05, flausch('#b8a890', '#a08f78', 30), 0)
    for s in (-1, 1):
        kiste(s * 1.47, .1, 0, .04, 1.9, .86, mat('#5a5f7a', .7), 0); box(s * 1.45, .1, .72, .07, 1.3, .08, gr, .02); kiste(s * 1.47, .75, .8, .05, .6, 1.05, bl_, 0)
        for y in (-.62, .42):
            box(s * 1.47, y, .84, .05, .06, 1.0, du_, .01)
    vh = flausch('#c9604a', '#a84a38', 30); tube([(-1.4, .93, 1.7), (1.4, .93, 1.7)], .01, ch); vorhang(-1.4, -.62, .95, 1.69, vh, 6, .025, .93); vorhang(.66, 1.4, .95, 1.69, vh, 6, .025, .93)
    box(.02, .96, 1.1, 1.24, .02, .56, mat('#2a3566', .3, emit=.5), .01); [box(.02, .945, z, 1.3, .03, .035, gr, .008) for z in (1.08, 1.66)]
    for i in range(9):                                                      # Wimpelkette
        x = -1.2 + i * .3; prism([(-.055, 0), (.055, 0), (0, -.11)], .003, mat(('#f2b63c', '#5f9f7a', '#f7efe0', '#3f7fb8')[i % 4], .8), (x, .86, 1.725 - .02 * math.sin(i * 1.3)))
    # vier Sitze (Sitz .5), Kopfstuetzen, Gurte
    st, st2 = flausch('#4a6f9a', '#3a587c', 30), flausch('#c9a45a', '#a8843f', 26)
    for i, x in enumerate(PL):
        box(x, .06, .1, .5, .56, .28, gr, .04); box(x, .04, .34, .62, .6, .16, st, .07, 0, 5); ball(x, .02, .47, .24, st2, (1, 1.05, .14), sub=3)
        box(x, .38, .45, .6, .16, .78, st, .07, 0, 5); box(x, .29, .56, .4, .05, .56, st2, .03); box(x, .4, 1.26, .3, .11, .2, st, .05, 0, 4); [cyl(x + q, .4, 1.18, .008, .12, ch, seg=10) for q in (-.08, .08)]
        tube([(x + .26, .3, 1.2), (x + .27, .28, .95), (x + .26, .1, .55)], .016, '#2b3044')
    # Armaturenbrett mit Kram: liegt vor den Knien, Oberkante z .84
    box(0, -.58, .5, 2.86, .42, .3, gr, .06, 0, 4); box(0, -.6, .78, 2.8, .4, .035, flausch('#3a4058', '#30364c', 30), .015)
    box(1.05, -.5, .78, .56, .2, .08, gr, .05, 0, 4)
    # Instrumente schauen zum Fahrer: Schein nach hinten, vorn nur Kontrolllampen
    for x, c in ((.9, '#7fffb0'), (1.05, '#ffd070'), (1.2, '#7fffb0')):
        cyl(x, -.395, .85, .05, .01, mat(c, .4, emit=3), rot=(90, 0, 0))
    for i in range(7):
        ball(-.14 + i * .05, -.80, .8, .009, mat(('#5fff9a', '#ffb84a', '#ff5a4a', '#6fb7ff')[i % 4], .4, emit=5), sub=2)
    def lenkrad():
        g = mat('#23273a', .5); tube([(math.cos(a) * .235, 0, math.sin(a) * .235) for a in [k / 40 * 6.283 for k in range(40)]], .019, g, True); ball(0, .0, 0, .07, g, (1, .5, .8), sub=3)
        for a in (-20, 200, 270):
            t = math.radians(a); tube([(0, 0, 0), (math.cos(t) * .23, 0, math.sin(t) * .23)], .014, g)
        ball(0, -.02, 0, .03, ch, sub=2)
    bau(lenkrad, 1.05, -.34, .97, 0, 1, (-40, 0)); tube([(1.05, -.35, .95), (1.05, -.55, .78)], .03, du_)
    # Becher, Brottuete, Karte, Wackelhund, Duftbaum, Handschuhe
    for x, c in ((-1.18, '#f7efe0'), (-.62, '#d9604a')):
        cyl(x, -.66, .815, .034, .11, mat(c, .6), r2=.042, seg=20); cyl(x, -.66, .925, .044, .014, mat('#3a3f55', .5), seg=20)
    box(-.28, -.62, .815, .34, .24, .012, mat('#f2e8cc', .9), .002, 14); box(-.24, -.6, .827, .16, .22, .006, mat('#a9cfa0', .9), .001, 20); [tube([(-.4 + .1 * i, -.7, .834), (-.34 + .1 * i, -.6, .834), (-.36 + .1 * i, -.54, .834)], .002, '#d9422f') for i in range(2)]
    tuch(lambda p, q: (.24 + (.075 + .004 * math.sin(p * 40)) * math.cos(p * 6.283) * (1 - .1 * q), -.64 + (.05 + .005 * math.sin(p * 31)) * math.sin(p * 6.283) * (1 - .75 * q), .815 + (.16 + .008 * math.sin(p * 25)) * q), 40, 8, mat('#c9a06a', .95, noise=.2, noise_scale=20))
    def wackelhund():
        c, d = mat('#b87a44', .7), mat('#7a4a28', .7); ball(0, 0, .05, .05, c, (1, 1.3, .8), sub=3); [ball(s * .035, -.045, .016, .018, c, (1, 1.4, .8), sub=2) for s in (-1, 1)]; ball(0, -.055, .115, .042, c, (1, 1.05, .95), sub=3); ball(0, -.095, .105, .02, c, (1.2, 1, .8), sub=2); ball(0, -.114, .112, .008, '#2a2430', sub=2)
        [(ball(s * .04, -.045, .11, .024, d, (.45, .9, 1.4), sub=2), ball(s * .016, -.09, .127, .006, '#2a2430', sub=1)) for s in (-1, 1)]; cyl(0, -.02, .07, .028, .012, mat('#d9422f', .6), seg=16)
    bau(wackelhund, .56, -.66, .815, -8, 1.15)
    tube([(0, -.6, 1.72), (0, -.6, 1.6)], .002, '#fff3dc'); box(0, -.62, 1.62, .24, .03, .09, du_, .015); prism([(-.045, 0), (.045, 0), (.025, .045), (.035, .045), (0, .11), (-.035, .045), (-.025, .045)], .005, mat('#5f9f5a', .8), (.0, -.6, 1.49))
    # Nacht draussen: Strasse, Baeume, Hof
    kiste(0, 20, -1.35, 120, 80, .1, mat('#4a4f66', .9, noise=.15), 0); kiste(0, 34, -1.3, 120, 40, .1, mat('#3a5f3f', .95, noise=.2), 0)
    kf = mat('#f3e3c0', .6, noise=.06); kiste(0, 4.4, -.6, 3.3, 6.2, 3.3, kf, .03); box(0, 1.28, -.6, 3.34, .04, 3.32, mat('#e2d0aa', .6), .02); box(0, 1.25, 2.38, 3.3, .03, .16, mat('#3f7f9a', .6), .01); kiste(0, .3, -.85, 2.7, 2.2, .4, du_, .02)
    for s in (-1, 1):
        cyl(s * 1.3, .1, -.8, .5, .3, mat('#23273a', .9), rot=(0, 90, 0), bevel=.05)
        kiste(s * 1.3, .1, -.3, .5, 1.5, .1, lk_, .04)
    for x, y, h, s in ((-6.5, 9, 5, 1.4), (6.8, 10, 5.4, 1.5), (-11, 14, 6, 1.6), (11.5, 13, 5.6, 1.5), (-4.2, 16, 5, 1.4), (4.6, 17, 5, 1.4)):
        tree(x, y, h, '#458f45', s=s)
    haeuser(((-9.5, 19, 12), (9.8, 20, -12), (-17, 15, 24), (17.5, 16, -24)), .5)
    for x in (-4.6, 4.9):
        lamp_post(x, 5.5, 3.2, on=True); point(x, 5.1, 3.2, 170, '#ffce86', .2)
    nachthimmel(.42, 1.3, (48, 0, -30), 110)
    # Innenlicht: Deckenlampe und Schein der Armaturen auf die Gesichter
    leuchte(-.5, -.1, 1.775, .06, '#ffe2b0', 3, scale=(1.6, 1, .3)); leuchte(.7, -.1, 1.775, .06, '#ffe2b0', 3, scale=(1.6, 1, .3))
    for x in (-.75, .05, .85):
        point(x, -.25, 1.66, 4, '#ffcf96', .12)
    flaechenlicht(1.05, -.42, .92, .5, .15, .9, '#8fffc0', (1.05, .3, 1.2)); flaechenlicht(-.3, -.5, .9, 1.8, .2, 1.4, '#ffb870', (-.3, .4, 1.2)); flaechenlicht(0, -5.5, 2.6, 4, 2, 60, '#aebcff', (0, 0, .7))
    ANK.update({'fahrer1': (-1.05, 0, .5), 'fahrer2': (-.35, 0, .5), 'fahrer3': (.35, 0, .5), 'fahrer4': (1.05, 0, .5), 'lenkrad': (1.05, -.34, .97), 'mira': (-1.44, -.1, 1.2), 'mitte': (0, 0, .5)})
    return dict(cam=((0, -4.2, 1.35), (0, 0, 1.05), 30), exp=.28)


# ================================================================ Laster: Laderaum von hinten
def laderaum(v):
    """Boden z 0, Oeffnung y -1.6, Stirnwand y 3.0, innen 2,5 breit, 2,3 hoch."""
    B, Y0, Y1, HL = 1.25, -1.6, 3.0, 2.3
    hz = holz_('#b98a54', 'y', .6, .5); al = metall('#b8bec6', .4); kf = anstrich('#d8c8a8', .5, .4, .4)
    ah.kisten([(-B + .1 + i * .208, .7, -.05, .2, 4.6, .05) for i in range(13)], hz, .003)
    kiste(0, Y1 + .04, 0, 2 * B + .1, .08, HL, kf, 0)
    for s in (-1, 1):
        kiste(s * (B + .04), .7, 0, .08, 4.6, HL, kf, 0)
        for y in [Y0 + .25 + i * .6 for i in range(8)]:
            box(s * (B - .012), y, 0, .03, .06, HL, al, .006)
        for z in (.55, 1.15, 1.75):
            box(s * (B - .025), .7, z, .03, 4.5, .1, holz_('#a5743f', 'y', .6), .004)
        box(s * (B - .01), .7, 0, .04, 4.6, .22, mat('#8a8f98', .5, .4), .006)
    for x in [-1.0 + i * .4 for i in range(6)]:
        box(x, Y1 - .012, 0, .06, .03, HL, al, .006)
    licht_durch([kiste(0, .7, HL, 2 * B + .2, 4.6, .06, mat('#e8e0cc', .8), 0)]); [box(0, y, HL - .06, 2 * B, .05, .06, al, .006) for y in (-1.0, 0, 1.0, 2.0)]
    # Hecköffnung von aussen: Rahmen, offene Tueren, Ladekante, Rueckleuchten, Klappe
    r_ = anstrich('#3f7f9a', .4, .4, .7, '#c9d8d8', .5)
    for s in (-1, 1):
        box(s * (B + .1), Y0 - .04, -.12, .16, .12, HL + .34, r_, .02); box(s * (B + .1 + .06), Y0 - .62, -.06, .05, 1.1, HL + .2, kf, .02); [box(s * (B + .125), Y0 - .62, z, .03, 1.0, .05, al, .008) for z in (.4, 1.7)]; cyl(s * (B + .1), Y0 - .13, .1, .012, 2.0, al, seg=10)
        box(s * (B + .02), Y0 - .1, -.36, .3, .06, .14, mat('#d2281e', .4, emit=2.6), .02); box(s * (B - .24), Y0 - .1, -.36, .16, .06, .14, mat('#ff9a3a', .4, emit=.8), .02)
    box(0, Y0 - .04, HL, 2 * B + .36, .12, .2, r_, .02); box(0, Y0 - .05, -.16, 2 * B + .36, .14, .14, r_, .02); box(0, Y0 - .08, -.4, 2 * B + .3, .08, .22, mat('#3a3f55', .6), .02)
    [box(x, Y0 - .125, -.14, .24, .006, .06, mat('#fff3dc' if i % 2 else '#d2281e', .5), 0) for i, x in enumerate([-1.2 + .24 * k for k in range(11)])]
    # Sofa mit Decken, Sitz .42
    s1, s2 = flausch('#c98a3f', '#a86f2f', 40), flausch('#d9a050', '#b8803a', 40); fu = mat('#7a4a28', .5, wood=True); SY = .02
    box(0, SY, .1, 1.86, .8, .2, s1, .05, 0, 4); box(0, SY + .36, .15, 1.9, .2, .86, s1, .08, 0, 5)
    for s in (-1, 1):
        box(s * .405, SY - .06, .26, .8, .68, .165, s2, .065, 0, 5); box(s * .405, SY + .24, .42, .78, .17, .5, s2, .075, 0, 5); box(s * .94, SY - .01, .1, .18, .82, .55, s1, .08, 0, 5); [cyl(s * .84, SY + y, 0, .028, .11, fu, r2=.035, seg=14) for y in (-.32, .32)]
    k_ = K('karo'); p = k_.n('SeparateXYZ'); k_.l(k_.n('NewGeometry').outputs['Position'], p.inputs[0]); a1 = k_.r('GREATER_THAN', k_.r('FRACT', k_.r('MULTIPLY', p.outputs[0], 7.)), .5); a2 = k_.r('GREATER_THAN', k_.r('FRACT', k_.r('MULTIPLY', k_.r('ADD', p.outputs[2], p.outputs[1]), 7.)), .5)
    k_.l(k_.mix(k_.r('MULTIPLY', k_.r('ADD', a1, a2), .5), rgb('#3f6f8f'), rgb('#cfe0e0')), k_.b.inputs['Base Color']); k_.b.inputs['Roughness'].default_value = 1.
    tuch(lambda q, w: (.72 + .26 * w + .012 * math.sin(q * 20), SY - .36 + .82 * q, .68 + .012 * math.sin(q * 16) - (.5 * max(0, w - .72) / .28) + .02 * math.sin(w * 3.1)), 30, 20, k_.m)
    kissen(-.98, SY - .08, .62, .4, .36, .14, flausch('#5f9f8a', '#4a806e', 30), 80, 0)
    # Kartons: dahinter bis fast unter die Decke, links und rechts, davor nur niedrige
    r = random.Random(4); z_ = [0] * 6
    for reihe, y, hmax in ((0, 2.65, 2.1), (1, 2.15, 1.95), (2, 1.62, 1.62)):
        for i, x in enumerate((-.98, -.48, .04, .56, 1.0)):
            z = 0
            while z < hmax - .3:
                w, h = r.uniform(.42, .5), r.uniform(.3, .46); h = min(h, hmax - z)
                bau(lambda: karton(w if i < 4 else .4, .44, h, c=r.choice(('#c9965c', '#c08a50', '#d2a26a')), zeichen=r.choice((None, 0, 1, 2)) if reihe > 0 else None), x + r.uniform(-.01, .01), y, z, r.uniform(-3, 3)); z += h + .006
    for x, y, z, w, d, h, rt, zc, off in ((-1.0, .98, 0, .44, .42, .42, 4, 1, 0), (-1.0, .98, .426, .4, .38, .36, -5, None, 0), (-1.0, .98, .79, .36, .34, .3, 8, 2, 0), (-.96, -1.12, 0, .46, .4, .34, 10, 2, 1), (.98, -1.1, 0, .4, .36, .3, -9, 0, 0), (.55, 1.0, 0, .46, .4, .4, -3, None, 0), (.1, 1.0, 0, .42, .4, .36, 3, 1, 0), (-.4, 1.02, 0, .46, .4, .42, -2, 0, 0)):
        bau(lambda: karton(w, d, h, bool(off), zeichen=zc), x, y, z, rt)
    # aus dem offenen Karton schauen Teddy und Kochloeffel; auf dem rechten steht der Wecker
    q = flausch('#b87a44', '#96602f', 60); ball(-.98, -1.12, .42, .085, q, sub=3); [ball(-.98 + s * .06, -1.11, .485, .032, q, (1, .6, 1), sub=2) for s in (-1, 1)]; ball(-.98, -1.195, .405, .035, mat('#e8c8a0', .9), (1.1, .7, .8), sub=2); [ball(-.98 + s * .03, -1.19, .44, .008, '#2a2430', sub=2) for s in (-1, 1)]; ball(-.98, -1.225, .415, .01, '#2a2430', sub=2)
    tube([(-.84, -1.06, .2), (-.8, -1.04, .5)], .009, '#c98746'); ball(-.795, -1.038, .53, .03, mat('#c98746', .6, wood=True), (.8, .35, 1.2), sub=2); tube([(-.88, -1.0, .2), (-.86, -.98, .52)], .006, metall())
    bau(lambda: zimmerpflanze(.5, '#5f8fb0', '#5a9a70', 3), .98, -1.1, .305)
    # Stehlampe (brennt), Teppichrolle, Bild, Fahrrad-Ersatz: Stuhl kopfueber, Gurte
    LX_, LY_ = 1.05, .5; g = messing(); cyl(LX_, LY_, 0, .13, .022, g, bevel=.006); cyl(LX_, LY_, .02, .011, 1.5, g); licht_durch([cyl(LX_, LY_, 1.44, .19, .25, mat('#ffd59a', .8, emit=1.7), r2=.115), cyl(LX_, LY_, 1.435, .194, .018, mat('#d98a4a', .8, emit=.5))])
    o = cyl(-1.02, .52, .0, .1, 1.75, flausch('#8a3f4a', '#6a2f3a', 30), bevel=.02); o.rotation_euler = (.05, .04, 0); [tube([(-1.02 + math.cos(a) * .104, .52 + math.sin(a) * .104, z) for a in [k / 16 * 6.283 for k in range(16)]], .008, '#e8dcc0', True) for z in (.45, 1.3)]
    for z, y in ((1.2, 1.36), (1.75, 1.88)):
        tube([(-B + .03, y, z), (-.6, y - .02, z - .03), (.6, y - .02, z - .03), (B - .03, y, z)], .012, mat('#f28a2a', .8)); box(.25, y - .035, z - .055, .1, .03, .06, al, .006)
    bau(lambda: (box(0, -.012, 0, .52, .024, .4, mat('#b9783f', .5, wood=True), .01), bild(0, -.01, .02, .48, .36, 3)), -.42, .82, .43, 3)
    bau(lambda: zifferblatt(.13, mat('#3f7fb8', .4)), .36, .8, .54, 0)
    bau(lambda: schuhpaar('#6a4a3a', 0, 0), -.45, -.62, 0, 6); bau(lambda: schuhpaar('#a8405a', 0, 0), .42, -.6, 0, -8); box(.0, -.95, 0, .16, .11, .06, mat('#8fb8a4', .6), .008, 20); tasse(.12, -.86, 0, '#f2b63c')
    # draussen: Nachtstrasse, Hauskante, Himmel
    kiste(0, 6, -1.15, 60, 50, .1, mat('#4a4f66', .85, noise=.2), 0); kiste(0, 3, HL + .06, 2 * B + .36, 9.3, .05, kf, 0)
    for s in (-1, 1):
        kiste(s * 9, 6, -1.1, 8, 50, .14, mat('#7a7a88', .85, noise=.2), .03); kiste(s * 9.6, 8, -1.02, 6.2, 40, .1, mat('#3f6a45', .95, noise=.3), 0); cyl(s * .98, .6, -.95, .46, .3, mat('#23273a', .9), rot=(0, 90, 0), bevel=.05)
    bau(lambda: haeuser(((-9.8, 9.5, 20), (9.9, 9.5, -20), (-8.6, 18, 10), (8.8, 18.5, -10), (0, 27, 0)), .5), 0, 0, -1.0); lamp_post(-4.7, 4.6, 2.4, on=True); point(-4.7, 4.2, 2.4, 170, '#ffce86', .2); lamp_post(5.0, 8.5, 2.4, on=True); point(5.0, 8.1, 2.4, 170, '#ffce86', .2)
    cyl(-4.7, 4.6, -1.05, .06, 1.1, '#2f3550'); cyl(5.0, 8.5, -1.05, .06, 1.1, '#2f3550'); tree(-7.2, 5, 4, '#458f45', s=1.2); tree(7.4, 5.2, 4.2, '#458f45', s=1.2)
    nachthimmel(.42, 1.3, (50, 0, -30), 90)
    point(LX_, LY_ - .02, 1.54, 26, '#ffc47c', .12); point(LX_ - .12, LY_ - .35, 1.42, 9, '#ffc88a', .15); box(0, .1, HL - .1, .34, .1, .03, mat('#fff3d8', .5, emit=2), .01); flaechenlicht(0, -.1, HL - .12, 1.6, 1.0, 26, '#ffdcae', (0, .0, 0)); flaechenlicht(0, -5.2, 2.6, 3.4, 2, 80, '#aebcff', (0, 0, .7))
    ANK.update({'papa': (-.4, 0, .42), 'mama': (.4, 0, .42), 'sofa': (0, 0, .42), 'lampe': (LX_, LY_, 1.55), 'kante': (0, Y0, 0)})
    return dict(cam=((0, -4.6, 1.3), (0, 0, .9), 30), exp=.2)


# ================================================================ Ampel an der Strassenecke
def ampel(f='rot'):
    """Schalter: 'rot', 'gruen' oder None (beide aus). Gilt fuer alle Fussgaengerampeln samt Lichtschein."""
    for c in ('rot', 'gruen'):
        zeigen(gruppen(c + '_an'), f == c); zeigen(gruppen(c + '_aus'), f != c)


def ampelkasten():
    """Fussgaengerampel: zwei Felder, oben rot (steht), unten gruen (geht). Mitte unten im Ursprung, Schauseite -y, .34 x .72."""
    d, w = mat('#2b3044', .5), mat('#e8dcc0', .6)
    box(0, .03, -.03, .46, .02, .8, w, .03); box(0, -.02, 0, .34, .2, .72, d, .035)
    steht = [[(-.052, 0), (-.01, 0), (-.007, .085), (.007, .085), (.01, 0), (.052, 0), (.046, .1), (.05, .15), (.062, .075), (.084, .08), (.072, .17), (.045, .192), (-.045, .192), (-.072, .17), (-.084, .08), (-.062, .075), (-.05, .15), (-.046, .1)]]
    geht = [[(-.085, .0), (-.05, -.012), (-.005, .075), (.045, .035), (.06, -.01), (.095, .0), (.075, .055), (.03, .1), (.03, .13), (.075, .115), (.085, .135), (.03, .165), (.01, .188), (-.035, .185), (-.075, .13), (-.06, .115), (-.03, .14), (-.035, .09)]]
    for z, fz, c, dk, P_ in ((.37, 'rot', '#ff2a1c', '#4a2028', steht), (.03, 'gruen', '#3fff8a', '#1c4634', geht)):
        cyl(0, -.125, z + .155 - .01, .145, .02, mat('#181b28', .5), rot=(90, 0, 0), seg=36)
        tube([(math.cos(a) * .15, -.13 - .1, z + .155 + math.sin(a) * .15) for a in [math.radians(-10 + k * 200 / 18) for k in range(19)]], .006, d)
        flaechen([[(math.cos(a) * .15, -.125, z + .155 + math.sin(a) * .15), (math.cos(b) * .15, -.125, z + .155 + math.sin(b) * .15), (math.cos(b) * .15, -.23, z + .155 + math.sin(b) * .15), (math.cos(a) * .15, -.23, z + .155 + math.sin(a) * .15)] for a, b in [(math.radians(-10 + k * 200 / 18), math.radians(-10 + (k + 1) * 200 / 18)) for k in range(18)]], d)
        for an_, m in (('_an', mat(c, .4, emit=1.7 if fz == 'rot' else 2.2)), ('_aus', mat(dk, .4, emit=.25))):
            with grp(fz + an_):
                for q in P_:
                    prism(q, .006, m, (0, -.14, z + .055))
                cyl(0, -.14, z + .276, .029, .006, m, rot=(90, 0, 0), seg=20)


def ecke(v):
    """Gehweg vorn (z 0), Querstrasse rechts x 1.75..6.4 (laeuft in y), Strasse hinten y 2.4..7.2 (laeuft in x). Zebra quer ueber die rechte Strasse bei y -.95 .. .95."""
    BX, BY, RT = 1.75, 2.4, -.12
    asp = mat('#5a5f74', .55, noise=.25, noise_scale=1.6, bump=.15); kiste(0, 20, RT - .1, 90, 70, .1, asp, 0)
    pf = fliesen(.3, .3, '#b0a49c', '#9c918c', '#6f6a70', .5, .6, dreck=.35, nass=(-1.6, -1.2, .5)); bs = mat('#c9c4bc', .7, noise=.15)
    # Gehwegecke mit abgeschraegtem Bordstein
    kiste(-9.2, -2.0, -.13, 21.6, 8.6, .13, pf, 0); kiste(-9.3, BY - .04, -.13, 21.7, .16, .135, bs, .02)
    for y0, y1, z in ((-6.3, -1.25, .005), (1.25, BY + .02, .005), (-1.25, 1.25, -.09)):
        kiste(BX - .08, (y0 + y1) / 2, -.13, .16, y1 - y0 - .004, .13 + z, bs, .02)
    kiste(BX - .28, 0, -.128, .32, 2.4, .131, mat('#e8dcc0', .7, noise=.1), .004); H_ = Haufen()
    for i in range(7):
        for j in range(48):
            H_.rund(BX - .41 + i * .043, -1.17 + j * .05, .002, .012, .006, '#f7efdc', n=6)
    H_.fertig()
    # Zebra: Balken liegen in Fahrtrichtung, abgefahren
    zb = abgeblaettert('#eee8da', '#6a6e80', .6, 5.0, .7)
    for i in range(5):
        kiste(BX + .5 + i * .95, 0, RT, .5, 2.1, .006, zb, 0)
    for i in range(12):
        kiste(-20 + i * 3.2, (BY + 7.2) / 2, RT, 1.5, .12, .005, zb, 0)
    # gegenueber: Gehwege, Haeuser
    kiste(16.4, -2, -.13, 20, 8.6, .13, pf, .02); kiste(0, 9.4, -.13, 90, 4.4, .13, pf, .02); kiste(0, 7.24, -.13, 90, .16, .14, bs, .02)
    haeuser(((-13.4, 13.6, 0), (-7.4, 13.4, 0), (.0 - 1.4, 13.6, 0), (4.7, 13.4, 0), (10.8, 13.7, 0), (17, 13.5, 0), (14.6, 4.6, -90)), .6)
    # Laden im Erdgeschoss gegenueber: Schaufenster mit warmem Licht, Markise
    def laden():
        box(0, -.06, .0, 4.6, .16, 2.7, mat('#3f7f7a', .6, noise=.1), .02); box(-.7, -.16, .55, 2.7, .04, 1.7, mat('#ffd99a', .4, emit=1.1), 0); box(1.45, -.16, .1, .95, .05, 2.2, mat('#2f5f5a', .5), .01); box(1.45, -.19, .9, .65, .02, 1.2, mat('#ffcf86', .4, emit=.7), 0)
        for x in (-2.06, -.7, .66):
            box(x, -.19, .5, .06, .06, 1.8, mat('#2f5f5a', .5), .008)
        for i in range(9):
            o = box(-2.0 + i * .5, -.6, 2.42, .5, 1.05, .03, mat('#d9604a' if i % 2 else '#fff3dc', .8), .004); o.rotation_euler = (math.radians(24), 0, 0)
        q = random.Random(3); [cyl(-1.9 + i * .22, -.24, .56, .07, q.uniform(.1, .3), mat(q.choice(WARE), .6), seg=16) for i in range(11) if i not in (5, 6)]
    bau(laden, -1.4, 11.06, 0)
    # ---- Ampeln: gross an der Ecke (schaut nach links vorn), klein drueben
    ms = mat('#4a5068', .5, .3); PX, PY = 1.46, .95
    def mast(h=2.75):
        cyl(0, 0, 0, .055, h, ms, seg=24); cyl(0, 0, 0, .085, .3, ms, r2=.06, seg=24); cyl(0, 0, h, .06, .03, ms, seg=24); [tube([(math.cos(a) * .057, math.sin(a) * .057, z) for a in [k / 16 * 6.283 for k in range(16)]], .006, metall(), True) for z in (1.25, 1.95, 2.6)]
        box(0, -.09, 1.0, .12, .08, .2, mat('#f2b63c', .5), .02); cyl(0, -.137, 1.055, .034, .014, mat('#d9422f', .4), rot=(90, 0, 0), seg=20); box(0, -.134, 1.15, .06, .004, .025, '#2b3044', .002)
        for z, c, rt in ((.7, '#6fb7e0', 8), (.62, '#f7efe0', -14), (1.5, '#e2557a', 5)):                  # Aufkleber
            o = box(0, -.0565, z, .07, .004, .05, mat(c, .6), .001); o.rotation_euler = (0, math.radians(rt), 0)
        bau(ampelkasten, 0, -.1, 1.9)
    bau(mast, PX, PY, 0, -20)
    bau(lambda: (cyl(0, 0, 0, .055, 2.75, ms, seg=24), bau(ampelkasten, 0, -.1, 1.9)), 7.0, 1.6, 0, -34)
    a = math.radians(-20); vx, vy = PX + math.sin(a) * .7, PY - math.cos(a) * .7
    for c, f, z in (('#ff4a38', 'rot', 2.42), ('#4affa0', 'gruen', 2.08)):
        with grp(f + '_an'):
            point(vx, vy, z, 26, c, .12); point(7.0 - .5, 1.0, z, 10, c, .1); spot(PX - .15, PY - .35, z, (PX - 1.2, PY - 2.1, 0), 90, c, 80, .8, .1)
    # Autoampel haengt am Arm ueber der Strasse (dunkel)
    # ---- Laterne links, Vorder- und Mittelgrund
    lamp_post(-2.15, 1.35, 3.1, on=True); point(-2.15, 1.0, 3.05, 230, '#ffce86', .2)
    def muell():
        g = mat('#4f7f6a', .5, noise=.2); cyl(0, 0, .3, .17, .55, g, r2=.2, bevel=.02); cyl(0, 0, .85, .21, .06, mat('#3a5f50', .5), bevel=.015); box(0, -.19, .68, .22, .05, .1, '#1f2a28', .01); cyl(0, .14, 0, .03, .95, ms, seg=14); kissen(.05, -.05, .86, .2, .16, .08, mat('#f7efe0', .9), 30); ball(.3, -.25, .035, .04, mat('#f7efe0', .9), lumpy=.5, sub=2); box(.18, -.3, 0, .1, .14, .005, '#e8dcc0', 0, 24)
    bau(muell, -1.35, 1.55)
    def verteiler():
        g = mat('#8f9a94', .6, noise=.15); box(0, 0, 0, .9, .32, 1.05, g, .02); box(0, 0, 1.05, .96, .38, .04, g, .012); box(0, -.163, .1, .008, .006, .9, '#5a625e', 0); box(.06, -.17, .5, .02, .02, .1, '#3a3f44', .004)
        for x, z, c, rt, w in ((-.25, .62, '#e2557a', 12, .16), (-.12, .45, '#f2b63c', -8, .13), (.28, .7, '#6fb7e0', 6, .15), (.2, .3, '#fff3dc', -15, .2)):
            o = box(x, -.1635, z, w, .004, w * .75, mat(c, .7), .001); o.rotation_euler = (0, math.radians(rt), 0)
        ball(-.25, -.168, .69, .03, mat('#fff3dc', .7), (1, .08, 1), sub=2)
    bau(verteiler, -3.6, 1.85, 0, 3)
    for y in (1.5, 2.05, -1.5, -2.05):                                      # Poller an der Kante
        cyl(BX - .35, y, 0, .05, .85, mat('#3a4058', .5), bevel=.01, seg=20); cyl(BX - .35, y, .68, .052, .07, mat('#f7efe0', .4), seg=20)
    def rad():
        fahrrad('#5f9fc0', '#f7e8cb')
    bau(rad, -3.0, 1.45, .0, 4, 1, (9, 0))
    cyl(-.9, 1.5, .0, .3, .006, metall('#6a6e78', .5), seg=40)
    bau(lambda: box(0, 0, 0, .34, .24, .003, mat('#e8d8a8', .9), 0), -2.6, -.9, .001, 30)
    r = random.Random(9); H_ = Haufen()
    for i in range(46):
        x, y, a_ = r.uniform(-5, 1.6), r.uniform(-2.6, 2.3), r.uniform(0, 3); q = r.uniform(.025, .045)
        H_.roh([(x + math.cos(a_) * q, y + math.sin(a_) * q, .006), (x - math.sin(a_) * q * .6, y + math.cos(a_) * q * .6, .012), (x - math.cos(a_) * q, y - math.sin(a_) * q, .005), (x + math.sin(a_) * q * .6, y - math.cos(a_) * q * .6, .014)], [(0, 1, 2, 3)], r.choice(('#d98a3c', '#c9603a', '#e2b04a', '#8a9a4a')))
    H_.fertig()
    # Baum im Gitter links, parkendes Auto hinten
    cyl(-5.0, 1.3, 0, .55, .02, mat('#6a4a34', 1, noise=.3), seg=8); tree(-5.0, 1.3, 4.4, '#4f9e35', s=1.0); tree(-10, 9.6, 4.2, '#458f33', s=1.1); tree(8.4, 9.4, 4.0, '#4f9e35', s=1.0)
    def auto(c):
        m, gl = mat(c, .25, .1), mat('#2f3f70', .1, emit=.12); du_ = mat('#23273a', .9)
        box(0, 0, .28, 3.7, 1.55, .5, m, .16, 0, 5); prism([(-1.25, 0), (1.05, 0), (.65, .5), (-.95, .5)], 1.36, m, (0, 0, .76), bevel=.08)
        for s in (-1, 1):
            prism([(-1.06, 0), (-.14, 0), (-.14, .36), (-.86, .36)], .01, gl, (0, s * .685, .82)); prism([(-.06, 0), (.86, 0), (.56, .36), (-.06, .36)], .01, gl, (0, s * .685, .82))
            for x in (-1.15, 1.15):
                cyl(x, s * .68, .31 - .1, .31, .2, du_, rot=(90, 0, 0), bevel=.03); cyl(x, s * .785, .31 - .01, .16, .02, metall('#b8bec6', .4), rot=(90, 0, 0), seg=20)
            ball(1.82, s * .52, .55, .1, mat('#fff3d8', .3, emit=.4), (.4, 1.2, .8), sub=3); box(-1.84, s * .55, .5, .04, .26, .12, mat('#c22a20', .4, emit=.4), .01)
    bau(lambda: auto('#d9a83c'), -6.2, 6.35, RT, 0); bau(lambda: auto('#5f8fb0'), 9.4, 6.4, RT, 180)
    nachthimmel(.5, 1.8, (52, 0, -28)); huegelring(60, 100, 9, '#3a5f7a', 3, -1)
    lamp_post(9.2, 8.2, 3.2, on=True); point(9.2, 7.8, 3.2, 200, '#ffce86', .2); lamp_post(-7.6, 8.2, 3.2, on=True); point(-7.6, 7.8, 3.2, 200, '#ffce86', .2); point(-2.1, 10.2, 1.6, 60, '#ffc878', .4)
    flaechenlicht(-.4, -5.8, 3.4, 4, 2, 90, '#b9c4ff', (0, .2, .8))
    ampel('rot')
    ANK.update({'mann': (.7, 0, 0), 'du': (-.5, 0, 0), 'ampel': (PX + math.sin(a) * .25, PY - math.cos(a) * .25, 2.26), 'ampel_rot': (PX + math.sin(a) * .24, PY - math.cos(a) * .24, 2.42), 'ampel_gruen': (PX + math.sin(a) * .24, PY - math.cos(a) * .24, 2.08), 'knopf': (PX + math.sin(a) * .15, PY - math.cos(a) * .15, 1.06), 'kante': (BX, 0, 0), 'drueben': (6.6, 0, 0), 'laterne': (-2.15, 1.35, 3.25)})
    return dict(cam=((-.3, -6, 1.6), (.2, 0, 1.2), 28), exp=.3)


BAU = {'f': flur, 'fm': flur, 'fn': flur, 'w': wohnzimmer18, 's': supermarkt, 'k': kirche, 'g': garten18, 'l': kabine18, 'lh': laderaum, 'a': ecke}


def bauen(v):
    t = time.time(); G.clear(); LOCH.clear(); ANK.clear()
    reset(18); random.seed(18); fein(); bpy.context.scene.cycles.max_bounces = 6
    r_ = BAU[v](v)
    camera(*r_['cam']); print('AUFBAU %s %.1f s, %d Objekte' % (v, time.time() - t, len(bpy.data.objects)), flush=True)
    render('e18_klein', v, dict(ANK), exposure=r_.get('exp', 0.))


if __name__ == '__main__':
    for v in BAU:
        if '--view' not in sys.argv or sys.argv[sys.argv.index('--view') + 1] == v:
            bauen(v)
