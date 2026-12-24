"""Folge 10: der Marktplatz. Umbau von Obernicken (sets/obernicken.py bleibt unveraendert, wird geladen und an wenigen Stellen ersetzt) mit dem Fischbrunnen aus sets/e7_markt.py.
Ansichten: a = Tag, b = Mittwochabend (Laternen, Lichterketten, Himmel violett), c = Samstag (Wimpel rot/gelb/blau/weiss, Blumen am Podest, hellster Himmel).
Welt: Platz x -12..12, y -10..9, z 0. Turm Front y 8.0, Zifferblatt LEER: Mitte (0, 7.82, 9.15), Radius .92, schaut nach -y (Zeiger als e10_uhr).
Rathaus: Front x -13.2, Mitte y -1.6, alles 75 cm hoch. Podest x -13.2..-11.0, y -4.75..1.55, z .75. Sechs Stufen: Trittmitte x = -10.85 + .3*i, Oberkante z = .75*(6-i)/7 (i 0..5), unterste endet bei x -9.2.
  Tuer: Mitte (-13.2, -1.6), 1.06 breit, z .75..3.03, Angel bei y -1.07 (rechts im Bild), geht nach innen auf; dahinter ein echter Flur mit Licht. Saeulen x -12.25, y -4.1, -3.35, .15, .9. Vordach-Unterkante z 3.4.
Brunnen: Mitte (0, -2.6), Rand r .94..1.40, Oberkante z .55; Fischmaul nach -y, Wasser faellt bei (0, -3.4). Auf dem Rand stehen: (-.6, -3.6), (.7, -3.55), (-1.15, -2.5).
Rosis Kiosk: Mitte x 6.4, Tresen Vorderkante y 2.75 (z .98), Breite 2.6, Markise bis y 1.95, Unterkante z 2.25. Davor frei: x 2.6..8.4, y -.2..2.5 (dort liegt das Seil als Requisite, Sitz z .5)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle, himmel, fahrten
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
_ERS = [
    ("ZUSTAND = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'", "ZUSTAND = 'a'"),
    ("beam(TX, 9.15, TX + .02, 9.72, TY - .2, .09, mat('#2f3550'), .03); beam(TX, 9.15, TX + .4, 9.17, TY - .2, .1, mat('#2f3550'), .03)", ""),
    ("    text(s_, tx, ty - .115, tz + th - .3 - i * .54, q, TT, extrude=.012)", "    pass"),
    ("WEST = [(5.7, dict(w=5.8", "WEST = [(6.3, dict(w=5.8"),                                                      # Gasse neben dem Rathaus breiter
    ("sh='#4f8f5a', gable=True, cols=3, door='#c4503c'))", "sh='#3f7f9a', gable=True, cols=3, door='#c4503c'))"),
    ("door='#3f8f4a'", "door='#3f6fa0'"), ("laden='#2f7f48', schild='ZOOHANDLUNG', aw='#4fae5a'", "laden='#7a4fae', schild='ZOOHANDLUNG', aw='#8a6fd0'"),
    ("with At(-13.2, RY, 0, 90) as G_RAT:", "with At(-13.2, RY, .75, 90) as G_RAT:"),
    ("for q in (-1.9, -1.0, 1.0, 1.9):", "for q in (-2.5, -1.75, 1.75, 2.5):"),
    ("cyl(q, -.95, .3, .15, 2.35, wm, r2=.13); box(q, -.95, .1, .42, .42, .22, wm, .03)", "cyl(q, -.95, .1, .15, 2.55, wm, r2=.13); box(q, -.95, 0, .42, .42, .16, wm, .03)"),
    ("box(0, -.62, 2.78, 4.6, 1.25, .26, wm, .04)", "box(0, -.62, 2.78, 5.8, 1.25, .26, wm, .04)"),
    ("box(0, -.65, -.1, 4.8, 1.5, .22, mat('#c8b4a4', .9, noise=.12), .03)", "pass"),
    ("for i in range(13):\n        cyl(-2.1 + i * .35, -1.16, 3.04, .035, .5, wm, r2=.045)", "for i in range(16):\n        cyl(-2.7 + i * .36, -1.16, 3.04, .035, .5, wm, r2=.045)"),
    ("box(0, -1.16, 3.52, 4.5, .13, .08, wm, .02)", "box(0, -1.16, 3.52, 5.7, .13, .08, wm, .02)"),
    ("for c in ('#5aa444', '#4a9340', '#6fb54c')]", "for c in ('#6f9f62', '#628f58', '#84ae70')]"),                                 # Baeume zwischen den Haeusern: gedaempft, nie Knallgruen
]
exec(compile(quelle('obernicken', _ERS, bis="if '--probe' in sys.argv:"), 'obernicken.py', 'exec'), globals())
from bl import *
STEIN, STEIN2 = mat('#cdbfae', .9, noise=.16, noise_scale=5), mat('#b7a898', .9, noise=.18, noise_scale=6)
_q = open(os.path.join(ROOT, 'sets', 'e7_markt.py')).read()
_q = _q[_q.index('def brunnen():'):_q.index('def pult():')]
for _a, _b in (("math.sin(a) * 1.17, .47, .32, 2 * math.pi * 1.17 / n + .02, .08", "math.sin(a) * 1.17, .47, .46, 2 * math.pi * 1.17 / n + .05, .08"),):
    assert _q.count(_a) == 1; _q = _q.replace(_a, _b)
_q = _q.replace("math.sin(a) * 1.17, .47, .46", "math.sin(a) * 1.17, .47 + .004 * (i % 2), .46")
exec(compile(_q, 'e7_markt-brunnen', 'exec'), globals())
FARBEN = ['#e8483c', '#ffc42e', '#3f8fe0', '#fff6e2']                        # Fest: nie Gruen
WX = lambda ly: -13.2 - ly                                                   # Tiefe vor der Rathausfront -> Welt-x


# ---------- Rathaus: Erdgeschoss mit echter Tueroeffnung und Flur, Podest, Stufen ----------
def rathaus():
    # der volle Erdgeschossblock (7.4 x 6 x 2.95) wird durch Waende mit Loch ersetzt, das alte Tuerblatt faellt weg
    bpy.context.view_layer.update()
    block = [o for o in G_RAT.obs if o.type == 'MESH' and abs(o.dimensions.x - 7.4) < .02 and abs(o.dimensions.z - 2.95) < .02]
    assert len(block) == 1
    em = block[0].data.materials[0]
    sock = [o for o in G_RAT.obs if o.type == 'MESH' and abs(o.dimensions.x - 7.5) < .02 and abs(o.dimensions.z - 3.02) < .02]
    assert len(sock) == 1
    sm0 = sock[0].data.materials[0]
    weg_ = block + sock + [o for o in G_RAT.obs if o.type == 'MESH' and abs(o.matrix_basis.translation.y - RY) < .7 and .7 < o.matrix_basis.translation.z < 3.3 and -13.5 < o.matrix_basis.translation.x < -12.7 and max(o.dimensions) < 2.4]
    for o in weg_:
        G_RAT.obs.remove(o); bpy.data.objects.remove(o)
    Z = .75
    with At(-13.2, RY, Z, 90):
        for s in (-1, 1):
            box(s * (.53 + 1.585), .1, 0, 3.17, .2, 2.95, em, 0)             # Front links und rechts der Tuer
        box(0, .1, 2.28, 1.06, .2, .67, em, 0)
        for s in (-1, 1):
            box(s * 3.6, 3, 0, .2, 5.8, 2.95, em, 0)
        box(0, 5.9, 0, 7.4, .2, 2.95, em, 0)
        box(0, 3, -2.6, 7.5, 6.1, 2.55, sm0, .03)                                # Sockel, in der Tueroeffnung ausgespart
        for s in (-1, 1):
            box(s * (.6 + 1.575), -.01, -.1, 3.15, .08, .52, sm0, .02); box(s * 3.72, 3, -.1, .08, 6.1, .52, sm0, .02)
        # Flur
        w1, w2 = mat('#f6dfae', .95), mat('#c9604a', .9)
        box(0, 3.1, 0, 3.0, .1, 2.9, w1, 0); box(0, 3.04, 0, 3.0, .03, .95, w2, 0); box(0, 3.02, .95, 3.0, .06, .06, '#fff2dc', .01)
        for s in (-1, 1):
            box(s * 1.45, 1.6, 0, .1, 3.0, 2.9, w1, 0); box(s * 1.39, 1.6, 0, .03, 3.0, .95, w2, 0)
        box(0, 1.6, -.03, 3.0, 3.1, .05, mat('#b97a48', .6, wood=True), 0); box(0, 1.5, 2.86, 3.0, 3.0, .05, '#fff2dc', 0)
        box(0, 1.5, .02, 1.0, 2.4, .02, mat('#b8352c', 1, noise=.12), .006)  # roter Laeufer
        picture(0, 3.03, 1.35, .9, .65, '#8fd0ff', '#ffe28a', frame='#d9a441')
        for s in (-1, 1):
            topf(s * 1.0, 2.7, 0, 1.0)
        # Rahmen
        fr = mat('#fff2dc', .8, noise=.06)
        for s in (-1, 1):
            box(s * .62, -.05, 0, .2, .24, 2.34, fr, .03)
        box(0, -.05, 2.28, 1.56, .28, .24, fr, .03); box(0, -.1, 2.5, 1.8, .34, .1, fr, .03)
        prism([(-.8, 0), (.8, 0), (0, .24)], .16, fr, (0, -.06, 2.6), bevel=.015)
        box(0, -.55, 0, 1.3, .7, .025, mat('#8f6a45', 1, noise=.25, noise_scale=30), .008)          # Matte
    point(-14.6, RY, Z + 2.3, 60, '#ffdca0', .25)
    # Podest und sechs Stufen
    pm, sm_, km = mat('#d8c7b2', .9, noise=.12, noise_scale=3), mat('#cbb8a2', .9, noise=.14, noise_scale=4), mat('#e6d8c4', .85, noise=.08)
    y0, y1 = -4.75, 1.55
    box(-12.12, (y0 + y1) / 2, -.1, 2.16, y1 - y0, .81, sm_, .01)
    for i in range(4):                                                       # Platten mit Fugen
        for j in range(9):
            box(-12.98 + i * .55, y0 + .35 + j * .7, .6, .54, .69, .15, mat(('#dccbb6', '#d4c2ab', '#e2d3bf')[(i * 2 + j) % 3], .9, noise=.08), .012)
    for i in range(6):
        h = .75 * (6 - i) / 7
        for j in range(5):
            w = (y1 - y0) / 5
            box(-10.85 + .3 * i + .01, y0 + (j + .5) * w, -.1, .34, w - .012, h + .1, (pm, km, sm_)[(i + j * 2) % 3], .022)
    for s, y in ((-1, y0 - .2), (1, y1 + .2)):                               # Wangen
        box(-12.1, y, -.1, 2.2, .4, 1.02, km, .03); box(-10.62, y, -.1, .8, .4, .78, km, .03); box(-9.72, y, -.1, 1.04, .4, .46, km, .03)
        box(-11.25, y, .92, .5, .46, .07, mat('#fff2dc', .85), .02); box(-9.5, y, .36, .5, .46, .07, mat('#fff2dc', .85), .02)
        topf(-11.25, y, .99, 1.0, ['#ff6f7f', '#ffffff', '#ffd23e']); topf(-9.5, y, .43, .85, ['#ffd23e', '#ff8fb0', '#ffffff'])


RTUER = []


def rathaustuer():
    """Blatt extra, Angel bei Welt (-13.12, -1.07), geht nach innen auf."""
    e = bpy.data.objects.new('angel', None); e.location = (-13.16, RY + .53, .76); bpy.context.scene.collection.objects.link(e)
    a = set(bpy.data.objects)
    c, c2 = mat('#7a3f2c', .55, wood=True), mat('#93513a', .5, wood=True)
    box(0, -.53, 0, .08, 1.05, 2.26, c, .015)                                # geschlossen: Blatt laeuft nach -y
    for sx in (-1, 1):
        for sy in (-1, 1):
            for z, h in ((.18, .72), (1.05, 1.0)):
                box(sx * .045, -.53 + sy * .25, z, .03, .38, h, c2, .015)
        ball(sx * .1, -.95, 1.05, .05, mat('#ffcf4a', .3, .7), sub=3); box(sx * .05, -.95, .95, .02, .09, .22, mat('#e2ab3c', .3, .7), .008)
    for o in [o for o in bpy.data.objects if o not in a]:
        o.parent = e
    RTUER.append(e)


def tuer_auf(g):
    """0 = zu, 100 = weit offen (nach innen)."""
    RTUER[0].rotation_euler = (0, 0, math.radians(-g)); bpy.context.view_layer.update()


# ---------- Rosis Kiosk ----------
def kiosk():
    w, D = 2.6, 1.7
    hz, hz2, cr = mat('#e07a4a', .7, wood=True), mat('#d56c3e', .7, wood=True), mat('#fff0d4', .8, noise=.05)
    with At(6.4, 3.75):                                                      # Tresen vorn bei y -.85
        n = 13
        for i in range(n):
            box(-w / 2 + (i + .5) * w / n, -D / 2 + .05, .06, w / n - .012, .07, .86, (hz, hz2)[i % 2], .012, seg=1)
        box(0, 0, 0, w + .1, D + .1, .07, mat('#8c5430', .8, wood=True), .015)
        box(0, -D / 2 + .05, .91, w + .22, .46, .07, mat('#e6b06c', .55, wood=True), .02)
        for s in (-1, 1):
            box(s * (w / 2 - .03), 0, .06, .07, D, 2.45, hz, .012)
            for y in (-D / 2, D / 2):
                box(s * w / 2, y, 0, .13, .13, 2.55, cr, .02)
            box(s * (w / 2 + .012), .05, 1.15, .02, 1.05, .9, cr, .03)       # helles Feld an der Seite: Brezel und Becher als Bild
            with At(s * (w / 2 + .03), .05, 1.6, 90 * s):
                tube([(math.sin(t * .1047) * .2 * (1 + .25 * math.cos(t * .2094)), -.01, math.cos(t * .1047) * .2 - .02) for t in range(60)], .03, mat('#b5702e', .6), True)
                tube([(-.11, -.02, -.19), (.03, -.02, .02), (.13, -.02, .12)], .024, mat('#b5702e', .6)); tube([(.11, -.02, -.19), (-.03, -.02, .02), (-.13, -.02, .12)], .024, mat('#b5702e', .6))
        box(0, D / 2 - .03, .06, w, .06, 2.45, mat('#c98a56', .8, wood=True), 0)
        box(0, 0, 2.5, w + .5, D + .45, .1, cr, .03); box(0, .1, 2.6, w + .1, D, .12, hz, .03)
        # Klappe, hochgestellt unter der Markise
        o = box(0, 0, 0, w - .2, .72, .045, cr, .015); o.location = (0, -D / 2 - .3, 2.34); o.rotation_euler = (math.radians(-12), 0, 0)
        for s in (-1, 1):
            tube([(s * 1.1, -D / 2, 1.9), (s * 1.1, -D / 2 - .5, 2.24)], .014, '#4a4f66')
        with At(0, 0, 0):
            markise(w + .5, .95, 2.78, -D / 2 + .1, '#ffc42e', '#fffaf0', .42, 11)
        # Regal: Glaeser, Dosen, Hefte
        for z in (1.12, 1.52, 1.92):
            box(0, D / 2 - .17, z, w - .12, .26, .04, mat('#a8683a', .8, wood=True), .008)
        cols = ['#e8483c', '#ffc42e', '#3f8fe0', '#ff8fb0', '#ff8a2b', '#8a5fd0', '#fff6e2']
        for k, z in enumerate((1.16, 1.56, 1.96)):
            for i in range(10):
                x = -w / 2 + .2 + i * .243
                c = mat(cols[(i * 3 + k) % 7], .4)
                if (i + k) % 3 == 0:
                    cyl(x, D / 2 - .17, z, .075, .19, mat('#dff0f5', .15), seg=20); cyl(x, D / 2 - .17, z + .01, .079, .12, c, seg=20); cyl(x, D / 2 - .17, z + .19, .08, .03, mat('#d8432f', .5), seg=20)
                elif (i + k) % 3 == 1:
                    box(x, D / 2 - .17, z, .17, .13, .22, c, .015); box(x, D / 2 - .24, z + .07, .11, .01, .08, mat('#fff6e2', .8), .004)
                else:
                    for q in range(3):
                        box(x - .05 + q * .05, D / 2 - .17, z, .035, .16, .22 + .02 * q, mat(cols[(i + q * 2 + k) % 7], .6), .005)
        # auf dem Tresen: Bonbonglaeser, Kakaokanne, Becherstapel, kleine Fahne, Klingel
        for i, c in enumerate(('#ff8fb0', '#ffc42e', '#3f8fe0')):
            x = -1.05 + i * .24
            cyl(x, -.72, .98, .085, .2, mat('#e6f3f8', .12), seg=24, bevel=.01); cyl(x, -.72, .985, .088, .13, mat(c, .5), seg=24); cyl(x, -.72, 1.18, .07, .035, mat('#d8432f', .45), seg=24, bevel=.008)
        cyl(.62, -.66, .98, .1, .26, mat('#e8483c', .35), r2=.075, bevel=.015); ball(.62, -.66, 1.27, .03, '#fff6e2', sub=2); tube([(.7, -.66, 1.18), (.8, -.66, 1.14), (.79, -.66, 1.04), (.71, -.66, 1.02)], .014, mat('#e8483c', .35))
        for i in range(5):
            cyl(.95, -.7, .98 + i * .035, .042, .09, mat('#fffaf0', .6), r2=.05, seg=20)
        ball(.12, -.74, 1.0, .06, mat('#e2ab3c', .3, .7), (1, 1, .7), sub=3); ball(.12, -.74, 1.05, .015, '#8a5a1c', sub=2)
        # Hocker, Blumentopf, Lampe
        cyl(-1.75, .2, 0, .17, .45, mat('#3f8fe0', .6), r2=.15, bevel=.02); topf(1.72, -.55, 0, 1.15, ['#ffd23e', '#ffffff', '#ff8fb0']); topf(-1.68, -.6, 0, 1.0, ['#e8483c', '#ffffff'])
        cyl(0, -.35, 2.3, .1, .1, mat('#d8432f', .5), r2=.05); ball(0, -.35, 2.28, .055, mat('#fff0c0', emit=2.5), sub=3)
    point(6.4, 3.3, 2.1, 14, '#ffdca0', .15)


def glocke_tafel():
    """Statt Schrift: eine goldene Glocke auf der Turmtafel."""
    g = mat('#e2ab3c', .35, .5)
    P = [(-.62, 0), (.62, 0), (.6, .1), (.45, .28), (.38, .75), (.26, 1.0), (0, 1.1), (-.26, 1.0), (-.38, .75), (-.45, .28), (-.6, .1)]
    prism(P, .07, g, (0, TY - .2, 5.85), bevel=.02); ball(0, TY - .22, 5.82, .13, g, (1, .5, 1), sub=3); ball(0, TY - .2, 7.0, .1, g, (1, .5, 1), sub=3)


rathaus(); rathaustuer(); brunnen(); kiosk(); glocke_tafel()
for o in list(G_KLEIN.obs):                                                  # Topf (11.9, 1.7) und Kiste bleiben; der Topf (-11.9, 2.1) steht sonst in der Wange
    if (o.matrix_basis.translation.xy - Vector((-11.9, 2.1))).length < .45:
        o.hide_render = True


def kette(a, b, sag, step, r=.062, m=None):
    """Lichterkette mit warmen Birnen."""
    n = max(4, int(math.dist(a, b) / step))
    P = [tuple(p + (q - p) * i / n - (sag * 4 * i / n * (1 - i / n) if k == 2 else 0) for k, (p, q) in enumerate(zip(a, b))) for i in range(n + 1)]
    tube(P, .013, '#2f3550')
    for i, p in enumerate(P[1:-1]):
        ball(p[0], p[1], p[2] - .085, r, m or mat('#ffd98a', emit=5), sub=2)


if VIEW == 'b':
    himmel([(0, '#ffa878'), (.05, '#f79a8e'), (.16, '#c07cc4'), (.4, '#7d68cc'), (.85, '#4a4bb0')], .7)
    for k, m in bl._mats.items():                                            # Fenster warm, Laternen an
        if len(k) == 10 and k[3]:
            b = m.node_tree.nodes.get('Principled BSDF')
            if k[0] == '#5f9fc4':
                b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb('#8378c4'); b.inputs['Emission Strength'].default_value = .18
            elif k[0] in ('#ffe2a0', '#ffe9b0'):
                b.inputs['Emission Strength'].default_value = 5
            elif k[0] == '#ffd996':
                b.inputs['Emission Strength'].default_value = 1.1
    for x, y in ((-10.9, 7.6), (10.9, 7.6), (-10.9, -9.6), (10.9, -9.2)):
        point(x, y, 3.1, 110, '#ffc87a', .2)
    with At():
        MA_ = [(-8.2, -8.0), (-8.2, 4.6), (3.4, -8.4), (3.4, 4.9)]           # vier Masten am Rand der Menge
        for x, y in MA_:
            cyl(x, y, 0, .06, 4.6, mat('#8a5a33', wood=True)); cyl(x, y, 0, .14, .25, mat('#8a5a33', wood=True), r2=.08); ball(x, y, 4.65, .09, '#ffc02e', sub=3)
        H4 = 4.55
        for a, b_, s_ in (((-8.2, 4.6, H4), (3.4, 4.9, H4), .6), ((-8.2, -8.0, H4), (3.4, -8.4, H4), .6), ((3.4, -8.4, H4), (3.4, 4.9, H4), .6), ((-8.2, 4.6, H4), (3.4, -8.4, H4), .9), ((-8.2, -8.0, H4), (3.4, 4.9, H4), .9),
                          ((-12.0, 1.3, 4.35), (-8.2, 4.6, H4), .35), ((-12.0, -4.5, 4.35), (-8.2, -8.0, H4), .35), ((3.4, 4.9, H4), (12.8, 2.0, 5.2), .6), ((-12.0, -4.4, 4.2), (-12.0, 1.2, 4.2), .3)):
            kette(a, b_, s_, .55)
    for x, y in ((-5.4, 1.2), (-5.2, -4.6), (.8, 1.4), (.4, -5.4), (-2.3, -1.8), (-9.0, -1.6)):
        point(x, y, 3.7, 85, '#ffcf8a', .35)
    point(-11.9, RY, 3.2, 40, '#ffd9a0', .3); point(6.4, 1.6, 2.6, 40, '#ffd9a0', .3)
    bl._sun((40, 0, 150), .5, '#c4b4ff', 6)
if VIEW == 'c':
    himmel([(0, '#eaf8ff'), (.08, '#c2ebff'), (.3, '#7fcdfa'), (.8, '#45b2f5')], 1.0)
    with At():
        for a, b_, s_ in (((-9.2, 8.6, 7.2), (-2.2, 8.2, 7.6), .8), ((2.2, 8.2, 7.6), (9.0, 8.6, 7.4), .8), ((-12.8, 4.2, 6.0), (-9.4, 8.7, 6.4), .5), ((12.9, 1.4, 7.0), (9.2, 8.7, 6.6), .5), 
                          ((12.6, -6.0, 5.8), (7.8, -11.0, 6.4), .6), ((-5.5, -11.0, 6.4), (7.8, -11.0, 6.2), .9), ((-13.0, 1.6, 6.2), (-1.9, 7.9, 7.0), 1.0), ((1.9, 7.9, 7.0), (12.9, -2.4, 5.6), 1.2), ((-12.05, -4.5, 4.28), (-12.05, 1.3, 4.28), .22)):
            wimpel(a, b_, s_, .38 if a[2] > 5 else .24, .46 if a[2] > 5 else .3, cols=FARBEN)
        for a, b_, s_ in (((-9.7, 8.75, 4.1), (-2.35, 7.75, 4.3), .45), ((2.35, 7.75, 4.3), (9.0, 8.75, 4.1), .45), ((12.75, 7.2, 4.0), (12.75, 1.2, 4.0), .4), ((12.75, .6, 4.0), (12.75, -5.6, 4.0), .4), ((-5.6, -11.0, 4.0), (1.0, -11.0, 4.0), .4)):
            wimpel(a, b_, s_, .32, .4, cols=FARBEN)
        bunt = ['#ff6f7f', '#ffffff', '#ffd23e', '#ff9ac0', '#6fa8f0']
        for s, y in ((-1, -5.3), (1, 2.1)):                                  # Blumen zu beiden Seiten von Podest und Stufen
            for i in range(5):
                topf(-11.6 + i * .62, y + .06 * (i % 2), 0, 1.15 + .15 * (i % 2), bunt[i % 3:] + bunt[:2])
        for y in (-4.4, 1.2):                                                # Kuebel oben neben den Saeulen, Girlande an der Front
            topf(-11.3, y, .75, 1.15, bunt)
        for y in (-4.1, -3.35, .15, .9):                                     # Schleifen an den Saeulen
            cyl(-12.25, y, 2.35, .165, .1, mat('#e8483c', .6), seg=28)
            for q in (-1, 1):
                o = ball(-12.07, y + q * .11, 2.4, .1, mat('#e8483c', .6), (.4, 1, .7), sub=3)
        for i in range(27):                                                  # Blumenkante unter dem Balkon
            blossoms(5, -11.98, -11.86, -4.45 + i * .215, -4.3 + i * .215, 3.42, 3.6, bunt, .06)
        for a in range(8):                                                   # Blumenschalen am Brunnen
            q = a / 8 * 6.283 + .4
            if math.cos(q) > -.3 and not (-2.3 < q - 6.283 < -.6 or 3.9 < q < 5.6):
                topf(1.85 * math.cos(q), -2.6 + 1.85 * math.sin(q), 0, .95, bunt)


def licht(el, rz):
    if VIEW == 'b':
        sonne(16, rz, 1.3, '#ff9f8a')
    else:
        sonne(el, rz, *((3.9, '#fff0cc') if VIEW == 'c' else ()))


EXPO = {'a': 0.0, 'b': .25, 'c': .08}[VIEW]
licht(46, -34); tuer_auf(0 if VIEW == 'a' else 100)
camera((-.5, -8.5, 1.7), (-3.5, 8, 3.6), 22)
render('e10_markt', VIEW, {'du': (-3.6, 1.6, .2), 'mama': (-4.65, 1.35, 0), 'becker': (-2.5, 1.2, 0), 'redner': (-11.3, -1.8, .75), 'tuer': (-12.4, -1.0, .75), 'brunnen': (-.6, -3.6, .55), 'jule': (-1.7, -3.3, 0), 'rosi': (4.8, 1.8, .5), 'pferd': (-7.4, -1.2, 0), 'turm': (0, 6.6, 0)}, exposure=EXPO)
