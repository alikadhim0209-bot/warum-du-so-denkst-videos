"""Folge 7: der Marktplatz. Umbau von Obernicken (sets/obernicken.py bleibt unveraendert, wird geladen und an wenigen Stellen ersetzt). Turmtafel ohne Schrift.
Ansichten: a = Tag (Turmuhr 14:00) mit Brunnen und Schreibpult des Polizisten; b = Abend (Turmuhr 19:30) mit Brunnen, Buehne, Mikrofon, Lichterkette, begehbarem Rathausfirst;
           c = Tag (Turmuhr 15:00) mit Kegelbahn ohne Waende, ohne Brunnen und Buehne.
Welt: Platz x -12..12, y -10..9, z 0. Turm Front y 8.0, Rathaus Front x -13.2 (Mitte y -1.6), First x -16.2.
Brunnen: Mitte (0, -2.6), r 1.3, Rand z .55, Fischmaul (0, -3.02, 1.52), Wasser faellt nach -y.
Pult (a): Mitte (-7.2, -1.4), Platte x -7.5..-6.9, y -1.95...-85, z 1.0. POLIZIST (-7.9, -1.4) blick 0, DU (-6.3, -1.4) blick 180.
Buehne (b): x -4..4, y 3.0..6.4, Oberkante z = .55 - .08 * (1 - (x/4)^2), also Mitte .47. Mikrofon (0, 3.4), Kapsel z 1.72. DU (0, 3.8, .47). Treppe rechts bei x 4..4.9, y 4.2..5.2.
First (b): Laufsteg x -16.55..-15.85, y -3.9...7, z 8.62.
Kegelbahn (c): Holz x -.75...75, y -7..4.5, z .06, Rinnen x +-.92, neun Kegel um (0, 3.75), Prellkissen y 4.75. Ruecklauf x 1.45, Kugelablage (1.45, -6.3, z .52). Tuerrahmen (-1.9, -7.4), Oeffnung x -2.36..-1.44, Tuer geht nach +y auf."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle, himmel, fahrten
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
_UHR = {'a': (0, 60), 'b': (180, 225), 'c': (0, 90)}[VIEW]                   # Grad im Uhrzeigersinn: grosser, kleiner Zeiger
_ERS = [
    ("ZUSTAND = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'", "ZUSTAND = 'a'"),
    ("beam(TX, 9.15, TX + .02, 9.72, TY - .2, .09, mat('#2f3550'), .03); beam(TX, 9.15, TX + .4, 9.17, TY - .2, .1, mat('#2f3550'), .03)",
     "for _g, _l, _b in ((_UHR[0], .66, .08), (_UHR[1], .42, .1)):\n    _g = math.radians(_g); beam(TX, 9.15, TX + _l * math.sin(_g), 9.15 + _l * math.cos(_g), TY - .2, _b, mat('#2f3550'), .03)"),
    ("    text(s_, tx, ty - .115, tz + th - .3 - i * .54, q, TT, extrude=.012)", "    pass"),
    ("topf(x, y, .05, s_)", "topf(x, y, .05, s_)"),
]
exec(compile(quelle('obernicken', _ERS, bis="if '--probe' in sys.argv:"), 'obernicken.py', 'exec'), globals())
from bl import *
STEIN, STEIN2 = mat('#cdbfae', .9, noise=.16, noise_scale=5), mat('#b7a898', .9, noise=.18, noise_scale=6)
HOLZ = ('#c98a52', '#bd7e48', '#d0935c', '#c2844d')


def brett(p, q, m):
    return box(*p, *q, m, .012, seg=2)


def brunnen():
    n = 16
    for i in range(n):                                                       # Rand aus einzelnen Steinen
        a = (i + .5) / n * 2 * math.pi
        for z, h, r, m in ((0, .27, 1.2, STEIN2), (.27, .22, 1.18, STEIN)):
            box(math.cos(a) * r, -2.6 + math.sin(a) * r, z, .22, 2 * math.pi * r / n - .02, h, m, .03, math.degrees(a))
        box(math.cos(a) * 1.17, -2.6 + math.sin(a) * 1.17, .47, .32, 2 * math.pi * 1.17 / n + .02, .08, mat('#dccfbd', .85, noise=.1), .025, math.degrees(a))
    cyl(0, -2.6, .02, 1.12, .34, mat('#5fc2e6', .1, noise=.12, noise_scale=3), seg=48)
    for r in (.35, .6, .85):
        o = tube([(math.cos(i / 40 * 6.283) * r, -2.95 + math.sin(i / 40 * 6.283) * r * .8, .362) for i in range(40)], .008, mat('#c9eefa', .3, emit=.15), True)
        if r > .6:
            o.location.y = .15
    cyl(0, -2.6, .1, .3, .5, STEIN, r2=.24, seg=24, bevel=.02); cyl(0, -2.6, .6, .34, .09, mat('#dccfbd', .85), seg=24, bevel=.025)
    f, fd = mat('#a9b3b0', .85, noise=.2, noise_scale=7), mat('#8d9a98', .85, noise=.2, noise_scale=7)
    # der steinerne Fisch: steht auf dem Schwanz, Maul nach vorn (-y)
    P = [(0, -2.42, .74), (0, -2.36, .92), (0, -2.42, 1.12), (0, -2.55, 1.32), (0, -2.72, 1.46)]
    for (x, y, z), r in zip(P, (.13, .19, .235, .25, .225)):
        ball(x, y, z, r, f, (.82, 1, 1), sub=3)
    ball(0, -2.86, 1.5, .16, f, (.85, 1, .85), sub=3)
    o = cyl(0, -2.99, 1.46, .085, .08, f, rot=(80, 0, 0), seg=20, bevel=.015); cyl(0, -3.025, 1.465, .055, .06, '#4b5654', rot=(80, 0, 0), seg=20)
    for s in (-1, 1):
        ball(s * .155, -2.8, 1.58, .055, mat('#e9e4d8', .7), sub=3); ball(s * .19, -2.82, 1.585, .026, '#39415c', sub=2)
        o = prism([(0, 0), (.3, .1), (.26, -.06), (.1, -.14)], .04, fd, (s * .19, -2.5, 1.2), (0, 0, 0 if s > 0 else 180), bevel=.012)
        o = prism([(0, 0), (.22, -.12), (.26, .1), (.08, .16)], .05, fd, (s * .02, -2.42, .73), (0, 0, 0 if s > 0 else 180), bevel=.014)
    prism([(-.24, 0), (.2, 0), (.14, .2), (.02, .26), (-.1, .16), (-.2, .2)], .05, fd, (0, -2.44, 1.5), (0, 0, 90), bevel=.012)
    for i in range(9):                                                       # Schuppen
        a = i * 2.4; z = .95 + i * .05
        ball(math.copysign(.17 + .02 * (i % 3), math.cos(a)), -2.42 - (z - .95) * .35, z, .045, fd, (.35, 1, .8), sub=2)
    w = mat('#d8f3fc', .1, emit=.35)                                         # der hoefliche Strahl
    tube([(0, -3.06 - .42 * k / 10, 1.47 + .12 * math.sin(k / 10 * 2.2) - 1.1 * (k / 10) ** 2.2) for k in range(11)], .022, w)
    for i in range(6):
        a = i * 1.05; ball(math.cos(a) * .09, -3.48 + math.sin(a) * .07, .38 + .02 * (i % 2), .03, w, sub=2)


def pult():
    """Schreibpult des Polizisten auf dem Platz: er steht links (-x), DU rechts."""
    x, y = -7.2, -1.4
    bl_, h1, h2 = mat('#3f5f9a', .6), mat('#a8683a', .6, wood=True), mat('#c98748', .55, wood=True)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(x + sx * .22, y + sy * .46, 0, .07, .07, .9, h1, .012)
    box(x, y, .58, .5, 1.02, .34, h1, .02); box(x, y, .93, .62, 1.12, .07, h2, .02)
    box(x + .262, y, .3, .03, 1.0, .62, bl_, .012); box(x, y, .18, .44, .92, .04, h2, .01)
    for sy in (-1, 1):
        box(x - .26, y + sy * .25, .64, .03, .44, .2, h2, .012); ball(x - .285, y + sy * .25, .74, .022, mat('#e2ab3c', .3, .7), sub=2)
    box(x + .28, y, .62, .02, .34, .2, mat('#ffd23e', .5), .02); prism([(-.07, .02), (.07, .02), (.07, .11), (0, .16), (-.07, .11)], .02, bl_, (x + .295, y, .635), (0, 0, 90))
    box(x - .02, y, 1.0, .42, .6, .008, mat('#3f7a5a', .9), .003)             # Schreibunterlage
    cyl(x - .02, y + .44, 1.0, .045, .07, '#2f3550', bevel=.01, seg=20); tube([(x - .02, y + .44, 1.05), (x + .05, y + .47, 1.2)], .008, '#d8432f')
    cyl(x + .12, y - .43, 1.0, .05, .03, '#39415c', seg=20); cyl(x + .12, y - .43, 1.03, .022, .09, mat('#8a4b2d', wood=True), seg=14, bevel=.006); ball(x + .12, y - .43, 1.13, .032, mat('#8a4b2d', wood=True), sub=3)
    box(x - .12, y - .43, 1.0, .17, .13, .05, mat('#f4efe0', .9), .004)
    box(x, y, .22, .3, .5, .16, mat('#d9a25a', .9, noise=.3, noise_scale=30), .02)


def buehne():
    def zz(x):
        return .55 - .08 * (1 - (x / 4) ** 2)
    n, bn = 24, 14
    for j in range(bn):                                                      # Bretter laengs, in der Mitte durchgebogen
        y0, y1 = 3.0 + j * 3.4 / bn + .008, 3.0 + (j + 1) * 3.4 / bn - .008
        V, F = [], []
        for i in range(n + 1):
            x = -4 + 8 * i / n
            V += [(x, y0, zz(x) - .07), (x, y1, zz(x) - .07), (x, y1, zz(x)), (x, y0, zz(x))]
        for i in range(n):
            for k in range(4):
                a, b = i * 4 + k, i * 4 + (k + 1) % 4; F.append((a, b, b + 4, a + 4))
        F += [(3, 2, 1, 0), (n * 4, n * 4 + 1, n * 4 + 2, n * 4 + 3)]
        me = bpy.data.meshes.new('brett'); me.from_pydata(V, [], F); me.materials.append(mat(HOLZ[j % 4], .6, wood=True))
        bpy.context.scene.collection.objects.link(bpy.data.objects.new('brett', me))
    for x in (-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9):
        for y in (3.08, 4.7, 6.3):
            box(x, y, 0, .12, .12, zz(x) - .06, mat('#8a5a33', wood=True), .012)
        box(x, 4.7, zz(x) - .15, .09, 3.3, .08, mat('#8a5a33', wood=True), .01)
    for i in range(20):                                                      # Stoffbahn vorn, rot und creme
        x = -3.8 + i * .4; h = zz(x) - .1
        box(x, 2.985, .03, .39, .025, h, mat(('#d8573f', '#fff0d4')[i % 2], .95), .008)
    for i in range(3):
        box(4.15 + i * .28, 4.7, 0, .3, 1.0, .42 - i * .14, mat(HOLZ[i], .6, wood=True), .015)
    # Mikrofon
    mx, my, z0 = 0, 3.4, zz(0)
    cyl(mx, my, z0, .15, .03, '#39415c', bevel=.01); cyl(mx, my, z0 + .02, .014, 1.12, mat('#cfd6e2', .3, .7)); tube([(mx, my, z0 + 1.12), (mx, my + .05, z0 + 1.2)], .014, '#39415c')
    o = cyl(mx, my + .06, z0 + 1.16, .032, .13, '#39415c', rot=(-52, 0, 0), seg=20, bevel=.006); ball(mx, my + .13, z0 + 1.27, .055, mat('#9aa3b5', .35, .5), sub=3)
    tube([(mx + .1, my, z0 + .02), (mx + .8, my - .15, zz(.8) + .015), (mx + 1.8, my + .1, zz(1.8) + .015), (3.2, 3.3, zz(3.2) + .015)], .012, '#2f3550')
    for s in (-1, 1):                                                        # Lautsprecher vor der Buehne
        x = s * 4.45
        box(x, 3.0, 0, .5, .42, 1.15, mat('#3b4260', .6), .03)
        for z, r in ((.38, .17), (.82, .11)):
            cyl(x, 2.78, z, r, .03, '#22263a', rot=(90, 0, 0), seg=28, bevel=.008).location.z = z; ball(x, 2.77, z, r * .45, '#4c5478', (1, .4, 1), sub=3)
    # vier Masten, Lichterkette
    M_ = [(-4.6, 6.6), (-4.6, 2.7), (4.6, 2.7), (5.1, 6.6)]
    for x, y in M_:
        cyl(x, y, 0, .06, 4.3, mat('#8a5a33', wood=True)); cyl(x, y, 0, .14, .25, mat('#8a5a33', wood=True), r2=.08); ball(x, y, 4.35, .09, '#ffc02e', sub=3)
    B = mat('#ffd98a', emit=5)
    for (x0, y0), (x1, y1), n in ((M_[0], M_[1], 9), (M_[1], M_[2], 17), (M_[2], M_[3], 9)):
        q = [(x0 + (x1 - x0) * i / (2 * n), y0 + (y1 - y0) * i / (2 * n), 4.25 - .55 * math.sin(i / (2 * n) * math.pi)) for i in range(2 * n + 1)]
        tube(q, .012, '#2f3550')
        for i in range(1, 2 * n, 2):
            ball(q[i][0], q[i][1], q[i][2] - .08, .062, B, sub=2)
    for (x0, y0), (x1, y1) in ((M_[0], M_[2]), (M_[1], M_[3])):              # quer ueber die Buehne
        q = [(x0 + (x1 - x0) * i / 26, y0 + (y1 - y0) * i / 26, 4.25 - .45 * math.sin(i / 26 * math.pi)) for i in range(27)]
        tube(q, .012, '#2f3550')
        for i in range(1, 26, 2):
            ball(q[i][0], q[i][1], q[i][2] - .08, .062, B, sub=2)


def first():
    """Laufsteg auf dem Rathausfirst, Platz fuer zwei Sitzende."""
    x, y0, y1, z = -16.2, -3.9, .7, 8.62
    for i in range(3):
        box(x - .24 + i * .24, (y0 + y1) / 2, z - .06, .22, y1 - y0, .06, mat(HOLZ[i], .6, wood=True), .012)
    for y in (y0 + .2, -1.6, y1 - .2):
        box(x, y, z - .3, .5, .1, .26, mat('#8a5a33', wood=True), .012)
    cyl(x, 1.35, z - .4, .03, 1.5, '#39415c'); box(x, 1.35, z + .9, .03, .8, .03, '#39415c', .005)      # Wetterfahne: Fisch
    o = prism([(-.32, 0), (-.05, .13), (.18, .02), (.34, .14), (.34, -.14), (.18, -.02), (-.05, -.13)], .03, mat('#e2ab3c', .3, .6), (x, 1.35, z + 1.2), (0, 0, 90), bevel=.008)


def kegelbahn():
    n = 6
    box(0, -1.25, 0, 1.52, 11.5, .03, '#7a4a28', 0)
    for i in range(n):
        for j in range(5):
            y0 = -7 + j * 2.3 + (i % 2) * .0
            box(-.75 + (i + .5) * 1.5 / n, y0 + 1.15, .02, 1.5 / n - .006, 2.29, .04, mat(('#e3ad68', '#d99f58', '#eab876')[(i * 2 + j) % 3], .32, wood=True), .005)
    for s in (-1, 1):                                                        # Rinnen mit Kante
        box(s * .92, -1.25, .0, .3, 11.5, .02, mat('#6b7591', .5), 0); box(s * 1.1, -1.25, 0, .07, 11.5, .13, mat('#a8683a', .6, wood=True), .015); box(s * .765, -1.25, 0, .03, 11.5, .055, mat('#a8683a', .6, wood=True), .006)
    box(0, -4.6, .061, 1.48, .06, .003, '#d8432f', 0)
    for i in range(5):                                                       # Zielpfeile
        prism([(-.05, 0), (.05, 0), (0, .16)], .003, '#8a4b2d', (-.5 + i * .25, -2.6 + .25 * (2 - abs(i - 2)), .062), (-90, 0, 0))
    kw, kr = mat('#fff6e2', .35), mat('#d8432f', .4)
    for r in range(5):                                                       # neun Kegel als Raute
        m = (1, 2, 3, 2, 1)[r]
        for i in range(m):
            x, y = (i - (m - 1) / 2) * .34, 3.35 + r * .2
            for (r1, z1), (r2, z2) in zip([(.045, 0), (.072, .13), (.066, .22), (.034, .32)], [(.072, .13), (.066, .22), (.034, .32), (.036, .37)]):
                cyl(x, y, .06 + z1, r1, z2 - z1, kw, r2=r2, seg=20)
            cyl(x, y, .06 + .3, .039, .025, kr, seg=20); ball(x, y, .06 + .41, .05, kw, sub=3)
    box(0, 4.85, 0, 1.9, .3, .62, mat('#3f6fa8', .9, noise=.08), .1); box(0, 4.85, .62, 1.7, .34, .1, mat('#e9c46a', .9), .04)
    # Kugelruecklauf
    ey = mat('#cfd6e2', .3, .6)
    for s in (-1, 1):
        tube([(1.45 + s * .09, 4.4, .5), (1.45 + s * .09, -5.6, .3), (1.45 + s * .09, -5.9, .34)], .018, ey)
    for y in (4.2, 2.2, .2, -1.8, -3.8, -5.5):
        h = .3 + (y + 5.6) * .02
        box(1.45, y, 0, .26, .06, h - .02, mat('#a8683a', .6, wood=True), .01)
    box(1.45, -6.3, 0, .5, .9, .44, mat('#a8683a', .6, wood=True), .02)
    for s in (-1, 1):
        box(1.45 + s * .23, -6.3, .4, .05, .9, .14, mat('#d8432f', .5), .015)
    for y, c in ((-6.62, '#3f6fd1'), (-6.35, '#2f9f97'), (-6.08, '#8a5fd0')):
        ball(1.45, y, .54, .125, mat(c, .15), sub=4)
        for q in ((-.03, -.05), (.03, -.05), (0, -.0)):
            ball(1.45 + q[0], y + q[1] - .02, .54 + .118 + q[1] * .2, .014, '#22263a', sub=2)
    # Anzeigetafel mit neun Lampen, auf einem Bein mitten auf dem Platz (ohne Schrift)
    cyl(-1.9, 4.3, 0, .05, 1.2, '#39415c'); box(-1.9, 4.3, 1.15, 1.1, .1, .95, mat('#2f3550', .6), .03)
    for r in range(3):
        for i in range(3):
            ball(-2.2 + i * .3, 4.23, 1.36 + r * .27, .075, mat('#ffd98a', emit=1.2) if (r + i) % 2 else mat('#6a7190', .5), (1, .5, 1), sub=3)
    bench(-3.4, -5.8, 90)


TUER = []


def tuerrahmen():
    x, y = -1.9, -7.4
    r, b = mat('#fff0d4', .5), mat('#2f8f86', .55)
    for s in (-1, 1):
        box(x + s * .54, y, 0, .16, .2, 2.2, r, .02); box(x + s * .54, y, 0, .24, .5, .08, mat('#b9a89c', .9, noise=.12), .02)
    box(x, y, 2.16, 1.3, .22, .16, r, .02); box(x, y, 0, .94, .2, .05, mat('#b9a89c', .9, noise=.12), .012)
    box(x, y - .02, 2.36, 1.7, .1, .42, mat('#d8432f', .5), .04); text('KEGELBAHN', x, y - .08, 2.57, .25, mat('#fff2dc'), extrude=.015)
    text('KEGELBAHN', x, y + .04, 2.57, .25, mat('#fff2dc'), rot=(90, 0, 180), extrude=.015)
    for s in (-1, 1):
        box(x + s * .5, y, 2.3, .05, .05, .1, '#39415c', .006)
    box(x + .92, y - .3, 0, .46, .3, .02, '#8a5a33', .005) if False else box(x, y - .55, .012, .9, .55, .025, mat('#8f6a45', 1, noise=.25, noise_scale=30), .008)
    e = bpy.data.objects.new('angel', None); e.location = (x - .46, y, .05); bpy.context.scene.collection.objects.link(e)
    a = set(bpy.data.objects)
    box(.455, 0, 0, .91, .06, 2.1, b, .015)
    for z, h in ((.18, .75), (1.1, .82)):
        for q in (-.034, .034):
            box(.455, q, z, .62, .02, h, mat('#3fa89e', .5), .015)
    for q in (-.075, .075):
        ball(.82, q, 1.0, .045, mat('#ffcf4a', .3, .7), sub=3)
    for o in [o for o in bpy.data.objects if o not in a]:
        o.parent = e
    TUER.append(e)


def tuer_auf(g):
    TUER[0].rotation_euler = (0, 0, math.radians(g)); bpy.context.view_layer.update()


for o in list(G_KLEIN.obs):                                                  # Bank am Turm steht sonst in der Menge
    pass
if VIEW in 'ab':
    brunnen()
if VIEW == 'a':
    pult()
if VIEW == 'b':
    buehne(); first()
    himmel([(0, '#ff9d5c'), (.05, '#ffab74'), (.16, '#d98fb8'), (.4, '#6f7fd8'), (.85, '#3d56b0')], .62)
    for k, m in bl._mats.items():                                            # Fenster warm, Laternen an
        if len(k) == 10 and k[3]:
            b = m.node_tree.nodes.get('Principled BSDF')
            if k[0] == '#5f9fc4':
                b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb('#6f78c0'); b.inputs['Emission Strength'].default_value = .16
            elif k[0] in ('#ffe2a0', '#ffe9b0'):
                b.inputs['Emission Strength'].default_value = 5
            elif k[0] == '#ffd996':
                b.inputs['Emission Strength'].default_value = 1.1
    for x, y in ((-10.9, 7.6), (10.9, 7.6), (-10.9, -9.6), (10.9, -9.2)):
        point(x, y, 3.1, 110, '#ffc87a', .2)
    for x, y in ((-2.6, 4.0), (2.6, 4.0), (0, 5.6), (0, 2.4)):
        point(x, y, 3.75, 75, '#ffcf8a', .3)
    bl._sun((40, 0, 150), .5, '#b9c4ff', 6)
if VIEW == 'c':
    kegelbahn(); tuerrahmen()


def licht(el, rz):
    if VIEW == 'b':
        sonne(16, rz, 1.35, '#ffa070')
    else:
        sonne(el, rz)


EXPO = .08 if VIEW == 'b' else 0.0
licht(46, -34)
camera((-.5, -8.5, 1.7), (.5, 8, 4.6), 22)
render('e7_markt', VIEW, {'brunnen': (0, -4.2, 0), 'pult': (-6.3, -1.4, 0), 'polizist': (-7.9, -1.4, 0), 'mikrofon': (0, 3.8, .47), 'hinten': (-3.5, 7.1, 0), 'first': (-16.2, -1.6, 8.62), 'bahn': (0, -6.4, .06), 'tuer': (-1.9, -7.9, 0), 'turm': (0, 6.6, 0)}, exposure=EXPO)
