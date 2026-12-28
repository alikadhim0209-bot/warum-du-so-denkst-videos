"""Folge 10: der Kindergarten-Garten. Neu, Pflanzen und Luftballons aus sets/garten.py, Haeuser und Pflaster aus sets/markt.py (ueber obernicken).
Ansichten: a = Dienstag, b = Samstag (Luftballons rot, gelb, blau, orange; langer Tisch mit neun Bechern).
Welt: Rasen x -5.4..5.4, y -9..4.2, z 0. Heller Plattenweg quer durch den Garten y .55..1.5 von Toerchen zu Toerchen (z .0); draussen Gehweg |x| 5.4..7.6, Strasse |x| 7.6..11.2, Haeuser ab |x| 12.
Fassade y 4.2, x -6.4..4.2, sonnengelb. Tuer Mitte x -1.6 (1.0 breit, 2.1 hoch) mit Messingschlitz z .95. Uhrenfenster: Mitte (1.2, 4.17, 1.6), Glas .98 breit, z 1.1..2.1, Platz fuer e10_uhr (Durchmesser bis .8).
Rutsche: Bahn Mitte x 2.2 (1.9..2.5), Fuss y -.25, oben y 1.4 z 1.3; Podest x 1.9..2.9, y 1.4..2.05; kraeftige Pfosten (2.9, 1.9) und (1.9, 1.9), Hoehe 2.25, Leiter hinten (2.4, 2.1..2.6).
  RECHTER Pfosten (2.9, 1.9) ist frei nach rechts: Haende bei z 1.5 Oskar, 1.05 Jule, .6 Becker, Koerper x 3.0..4.5.
Sandkasten: Mitte (-.4, -.8), innen r 1.0, Rand bis r 1.2 (z .2), Sand z .12. Toerchen (-5.4, 1) und (5.4, 1), Oeffnung y .4..1.6, Fluegel nach aussen offen.
Tisch (b): Mitte (-3.2, 2.6), 2.5 x .7, Platte z .56, neun Becher x -4.2..-2.2."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle, himmel, fahrten
from e10_g2hilfe import leihen
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
exec(compile(quelle('obernicken', [("ZUSTAND = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'", "ZUSTAND = 'a'")], bis='# ---------- Boden ----------'), 'obernicken.py', 'exec'), globals())
from bl import *
from mathutils import noise as mn


def _ball_r(x, y, z, r, *a, **k):
    o = bl.ball(x, y, z, r, *a, **k); o['r'] = r
    return o


GA = leihen(globals(), 'garten', ['BUNT', 'HOLZ', 'stab', 'ballon', '_instanz', 'bluetenmesh', 'blumenwiese', 'rasen', 'halme', 'laub', 'hecke', 'baum', 'busch', 'lattenzaun'], ball=_ball_r)
def halme(x0, y0, x1, y1, n):
    for c in ('#b3c98a', '#a1b978', '#8fa86a'):                              # gedaempft: Knallgruen gehoert nur der Schnur
        grass(x0, y0, x1, y1, max(1, n // 3), c, .075)


stab, ballon, laubbaum, busch, hecke_g = GA['stab'], GA['ballon'], GA['baum'], GA['busch'], GA['hecke']
GA['baum'].__globals__['laub'].__defaults__ = (('#9db889', '#88a676', '#728f66'), .075, None)
_mat0 = mat
GA['baum'].__globals__['mat'] = lambda c, *q, **k: _mat0({'#6fbf45': '#9fba86', '#66b545': '#9ab581'}.get(c, c), *q, **k)      # zweite Laubfarbe von garten.py daempfen

def hin(o):
    bpy.context.scene.collection.objects.link(o); return o


MESS, CREME = mat('#d9a441', .3, .7), mat('#fff4dc', .7, noise=.03)

# ---------- Boden ----------
hgrid(-60, 60, -50, 80, 2.5, mat('#9db58a', 1, noise=.2, noise_scale=.25), -.14)
terrain(11.8, 14.4, mat('#acc283', .95, color2='#9bb372', noise_scale=1.1, bump=.25), 0, -2.8, 0, 0, .2, 80)
for q in ((-5.3, -6, 5.3, -2.15, 2200), (-5.3, -2.1, -1.8, .45, 460), (1.0, -2.1, 5.3, .45, 560), (-5.3, 1.6, -2.3, 4.1, 380), (-.9, 1.6, 5.3, 3.6, 600)):      # Wege und Sandkasten bleiben frei
    halme(*q)
GA['blumenwiese'](-5.2, -5.6, 5.2, 4.0, 90, ('#ffffff', '#ffd23e', '#ff9ac0'), .13, frei=((-.4, -.8, 1.5), (-1.6, .6, 1.5), (.4, .9, 1.2), (2.4, 1, 1.3), (-3.2, .4, .9), (-3.2, 2.4, 1.2), (3.6, 1, 1.2)))
_c = [(-5.3 + (i + .5) * .59 + (j % 2) * .1, .79 + j * .48, .56, .455) for i in range(18) for j in range(2)] + [(-1.6 + (k - .5) * .56, 1.75 + j * .5, .54, .47) for j in range(5) for k in (0, 1)]
slabs(_c, ['#f0d9b4', '#e8cda3', '#f5e2c2', '#e3c79c'], .12, .012)
for s in (-1, 1):
    slabs([(s * (5.75 + i * .5), -14.7 + j * .5, .485, .485) for i in range(4) for j in range(64)], ['#dfc39c', '#d6b88f', '#e6cda8'], .2, .0)
    box(s * 7.6, 1, -.2, .2, 32, .2, mat('#d8ccbc', .9, noise=.1), .012); box(s * 6.5, 1, -.2, 2.3, 32, .15, mat('#9a8874', 1), 0)
    box(s * 9.5, 1, -.2, 3.8, 32, .14, mat('#7d6b62', 1, noise=.2), 0)
    if s > 0:
        cobbles(7.7, 11.3, -14, 16, lambda x, y: (x > 7.72) & (x < 11.25), SQ_COLS, dz=-.04)
    else:
        cobbles(-11.3, -7.7, -14, 16, lambda x, y: (x < -7.72) & (x > -11.25), SQ_COLS, dz=-.04)
    slabs([(s * (11.6 + i * .5), -14.7 + j * .5, .485, .485) for i in range(2) for j in range(64)], ['#dfc39c', '#d6b88f', '#e6cda8'], .2, .0)
OST = [(-7.0, dict(w=6.2, d=6, fl=1, wall='#ffdf9e', roof=BLU, tm=T1, sh='#c4503c', gable=True, cols=3, door='#3f6fa0')), (-.2, dict(w=6.4, d=6, fl=2, wall='#f7c6a2', roof=ROT, tm=T2, sh='#3f7f9a', gable=False, cols=3, door='#c4503c')), (6.6, dict(w=6.4, d=6, fl=1, wall='#d6e4ee', roof=ORA, tm=T1, sh='#c65a3a', gable=True, cols=3, door='#8a5fd0')), (13.4, dict(w=6.4, d=6, fl=2, wall='#fff0c4', roof=BRN, tm=T2, sh='#4a78b8', gable=False, cols=3, door='#b8433a'))]
for y, a in OST:
    with At(12.7, y, 0, -90):
        haus(sides=0, **a)
WEST = [(-6.2, dict(w=6.4, d=6, fl=2, wall='#fff0c9', roof=ROT, tm=T2, sh='#c4503c', gable=False, cols=3, door='#3f6fa0')), (.6, dict(w=6.4, d=6, fl=1, wall='#cfe0ea', roof=BRN, tm=T1, sh='#e07a3a', gable=True, cols=3, door='#c4503c')), (7.4, dict(w=6.4, d=6, fl=2, wall='#ffd0b0', roof=ORA, tm=T1, sh='#4a78b8', gable=True, cols=3, door='#7a4fae')), (14.2, dict(w=6.4, d=6, fl=1, wall='#ffdf9e', roof=BLU, tm=T2, sh='#3f7f9a', gable=False, cols=3))]
for y, a in WEST:
    with At(-12.7, y, 0, 90):
        haus(sides=0, **a)
laterne(7.2, 4.4); laterne(-7.2, 3.6); topf(12.1, 1.7, 0, 1.1, ['#ff6f7f', '#ffffff']); topf(-12.1, 2.6, 0, 1.1, ['#ffd23e', '#ffffff'])


# ---------- Fassade ----------
def fassade_kita():
    X0, X1, Y, H_ = -6.4, 4.2, 4.2, 3.05
    wm, sm_ = mat('#ffcf52', .92, noise=.05, noise_scale=1.4), mat('#e8a04a', .92, noise=.1, noise_scale=3)
    for a, b in ((X0, -2.1), (-1.1, X1)):
        box((a + b) / 2, Y + .1, 0, b - a, .2, H_, wm, 0); box((a + b) / 2, Y + .07, 0, b - a, .2, .4, sm_, .012)
    box(-1.6, Y + .1, 2.1, 1.0, .2, H_ - 2.1, wm, 0)
    for x in (X0 + .1, X1 - .1):
        box(x, Y + 3, 0, .195, 5.7, H_, wm, 0); box(x, Y + 2.95, 0, .26, 5.7, .395, sm_, .012)
    with At((X0 + X1) / 2, Y + 2.95, 0, 90):
        prism([(-3.0, 0), (3.0, 0), (0, 1.9)], X1 - X0 - .02, wm, (0, 0, H_)); dach(6.0, X1 - X0, H_, 1.9, ROT, over=.4)
    box((X0 + X1) / 2, Y - .12, H_ - .1, X1 - X0 + .5, .3, .12, CREME, .02); tube([(X0 - .3, Y - .34, H_ + .02), (X1 + .3, Y - .34, H_ - .04)], .06, mat('#8fa3b8', .35, .5)); tube([(X1 + .05, Y - .34, H_ - .04), (X1 + .05, Y - .08, H_ - .3), (X1 + .05, Y - .08, .1)], .045, mat('#8fa3b8', .35, .5))
    # Tuer mit Schlitz
    t, t2 = mat('#3f8fe0', .5), mat('#5fa4ea', .45)
    for s in (-1, 1):
        box(-1.6 + s * .56, Y - .03, 0, .14, .22, 2.2, CREME, .02)
    box(-1.6, Y - .03, 2.1, 1.34, .26, .16, CREME, .02); box(-1.6, Y + .1, 0, 1.0, .06, 2.1, t, .012)
    box(-1.6, Y + .06, .18, .7, .04, .5, t2, .02); box(-1.6, Y + .06, 1.18, .7, .02, .76, mat('#d6ecf6', .12, emit=.3), 0); box(-1.6, Y + .05, 1.18, .035, .04, .76, t, .005); box(-1.6, Y + .05, 1.54, .7, .04, .035, t, .005)
    box(-1.6, Y + .055, .895, .42, .02, .11, MESS, .006); box(-1.6, Y + .044, .915, .34, .02, .07, '#17131c', 0)
    for i in range(17):
        box(-1.76 + i * .02, Y + .036, .918, .006, .012, .064, '#2f2a38', 0)
    ball(-1.2, Y + .03, 1.05, .035, MESS, sub=3)
    box(-1.6, Y - .4, -.01, 1.0, .55, .035, mat('#c0503c', 1, noise=.25, noise_scale=30), .008)
    # Fenster mit bunten Laeden
    for x, c in ((-5.4, '#e8483c'), (-3.5, '#3f8fe0'), (1.2, '#e8483c'), (3.0, '#3f8fe0')):
        box(x, Y - .012, 1.1, .98, .05, 1.0, mat('#e9f3f6', .3, emit=.12) if x == 1.2 else mat('#a9d6ec', .12, emit=.25), 0)
        for s in (-1, 1):
            box(x + s * .51, Y - .045, 1.04, .08, .11, 1.12, CREME, .012)
            box(x + s * .74, Y - .035, 1.02, .36, .06, 1.14, mat(c, .6), .015)
            for k in range(6):
                box(x + s * .74, Y - .07, 1.12 + k * .16, .26, .03, .07, mat(c, .5), .008)
        for z in (1.02, 2.09):
            box(x, Y - .05, z, 1.1, .125, .08, CREME, .012)
        if x != 1.2:
            box(x, Y - .04, 1.1, .045, .07, 1.0, CREME, .006); box(x, Y - .04, 1.62, .98, .065, .04, CREME, .006)
            for k in range(5):                                               # Fensterbilder: bunte Kreise und Sterne
                ball(x - .32 + k * .16, Y - .045, 1.28 + .5 * (k % 2), .055, mat(['#ff8fb0', '#ffc42e', '#ff8a2b', '#8a6fd0', '#e8483c'][k], .6), (1, .15, 1), sub=2)
        box(x, Y - .2, .8, 1.14, .24, .2, mat('#c98748', .7, wood=True), .02)
        ball(x, Y - .2, 1.0, 1, mat('#82a071', .9, noise=.3, noise_scale=9), scale=(.54, .14, .1), lumpy=.35, sub=3)
        blossoms(32, x - .5, x + .5, Y - .34, Y - .08, 1.0, 1.13, ['#ff6f7f', '#ffffff', '#ffd23e'], .05)
    # Sonne ueber der Tuer, Handabdruecke am Sockel, Kleiderhaken-Bilder
    cyl(-1.6, Y - .06, 0, .22, .05, mat('#ff9a2e', .6), rot=(90, 0, 0), seg=40, bevel=.012).location.z = 2.66
    for i in range(12):
        a = i * .5236
        o = prism([(-.045, 0), (.045, 0), (0, .13)], .03, mat('#ff8a2b', .6), (-1.6 + math.sin(a) * .25, Y - .05, 2.66 + math.cos(a) * .25), (0, math.degrees(a), 0), bevel=.006)
    for q in (-1, 1):
        ball(-1.6 + q * .08, Y - .1, 2.7, .025, '#39415c', (1, .4, 1.2), sub=2)
    tube([(-1.6 + math.sin(a) * .1, Y - .1, 2.65 - math.cos(a) * .075) for a in [(-1 + i / 5) for i in range(11)]], .012, '#39415c')
    HC = ['#e8483c', '#3f8fe0', '#ff8a2b', '#8a6fd0', '#ff8fb0', '#fff6e2']
    for i, (x, z) in enumerate([(-4.75 + .3 * k, .62 + .14 * (k % 2)) for k in range(4)] + [(-.75 + .3 * k, .66 + .16 * (k % 3)) for k in range(4)] + [(2.0 + .28 * k, .62 + .14 * (k % 2)) for k in range(3)]):
        m = mat(HC[i % 6], .8)
        ball(x, Y - .005, z, .048, m, (1, .15, 1.1), sub=2)
        for k in range(5):
            a = -.9 + k * .45; o = ball(x + math.sin(a) * .075, Y - .005, z + math.cos(a) * .075, .017, m, (1, .3, 2.0), sub=2); o.rotation_euler = (0, a, 0)
    # Haken mit Gummistiefeln und kleinen Taschen neben der Tuer
    box(-.35, Y - .03, 1.75, .9, .05, .1, mat('#c98748', .7, wood=True), .012)
    for i, c in enumerate(('#ffc42e', '#e8483c', '#3f8fe0')):
        x = -.65 + i * .3; cyl(x, Y - .08, 0, .016, .08, MESS, rot=(90, 0, 0), seg=10).location.z = 1.78
        box(x, Y - .1, 1.42, .2, .08, .24, mat(c, .8), .04); tube([(x - .07, Y - .1, 1.64), (x, Y - .1, 1.78), (x + .07, Y - .1, 1.64)], .01, mat(c, .8))


fassade_kita()


# ---------- Rutsche ----------
def rutsche():
    R, R2, H1 = mat('#e23f33', .35), mat('#c8322a', .4), mat('#e0a566', .7, wood=True)
    n = 26
    P = []
    for i in range(n + 1):                                                   # Bahnlinie: oben flach, unten sanft auslaufend
        t = i / n; y = 1.42 - 1.72 * t
        z = .24 + 1.06 * (1 - t) ** 1.25 if t < .86 else .24 + 1.06 * .14 ** 1.25 * ((1 - t) / .14) ** 1.6
        P.append((y, z))
    V, F = [], []
    prof = [(-.3, .2), (-.3, .02), (-.26, -.02), (.26, -.02), (.3, .02), (.3, .2), (.27, .2), (.25, .035), (-.25, .035), (-.27, .2)]
    for y, z in P:
        V += [(2.2 + a, y, z + b) for a, b in prof]
    k = len(prof)
    for i in range(n):
        for j in range(k):
            F.append((i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k))
    F += [tuple(range(k)), tuple(range(n * k + k - 1, n * k - 1, -1))]
    me = bpy.data.meshes.new('ru'); me.from_pydata(V, [], F); me.materials.append(R)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    hin(bpy.data.objects.new('ru', me))
    for s in (-1, 1):
        tube([(2.2 + s * .29, y, z + .205) for y, z in P], .028, R2)
        tube([(2.2 + s * .2, .15, 0), (2.2 + s * .2, .15, P[19][1] - .02)], .035, R2)
    # Podest
    for i in range(5):
        box(2.4, 1.46 + i * .135, 1.26, 1.04, .13, .05, H1, .008)
    box(2.4, 1.73, 1.18, .98, .6, .08, R2, .015)
    for x in (1.9, 2.9):                                                     # kraeftige Pfosten zum Festhalten
        cyl(x, 1.9, 0, .055, 2.25, R, bevel=.02, seg=28); ball(x, 1.9, 2.27, .085, mat('#ffc42e', .4), sub=3); cyl(x, 1.9, -.01, .13, .06, mat('#cbbfae', .9), bevel=.015)
    tube([(1.9, 1.9, 2.12), (2.9, 1.9, 2.12)], .035, R)
    tube([(1.9, 1.9, 1.75), (1.9, 1.48, 1.75), (1.9, 1.48, 1.28)], .026, R); tube([(1.9, 1.48, 1.2), (1.9, 1.86, .7)], .026, R); tube([(1.9, 1.48, .0), (1.9, 1.48, 1.22)], .04, R)
    for x in (2.12, 2.68):                                                   # Leiter hinten
        tube([(x, 2.62, 0), (x, 2.08, 1.32), (x, 2.02, 1.9)], .028, R)
    for i in range(4):
        z = .28 + i * .28; tube([(2.12, 2.62 - z * .409, z), (2.68, 2.62 - z * .409, z)], .024, H1)
    prism([(0, 0), (.42, .13), (0, .26)], .015, mat('#ffc42e', .8), (1.93, 1.9, 2.36)); tube([(1.9, 1.9, 2.2), (1.9, 1.9, 2.7)], .012, CREME)
    box(2.2, -.62, -.005, .9, .8, .02, mat('#e0bd84', 1, noise=.12), .01)    # Sandmatte am Fuss


rutsche()


# ---------- Sandkasten ----------
def sandkasten():
    x, y = -.4, -.8
    sa = mat('#edd29a', 1, noise=.12, noise_scale=7, bump=.35)
    cyl(x, y, .0, 1.06, .09, sa, seg=48)
    from mathutils import noise as mn_
    me = bpy.data.meshes.new('sa'); V, F = [(0, 0, .13)], []
    for i in range(1, 15):
        r = i / 14 * 1.04
        for j in range(48):
            a = j / 48 * 6.2832; V.append((math.cos(a) * r, math.sin(a) * r, .115 + .035 * mn_.noise(Vector((math.cos(a) * r * 3, math.sin(a) * r * 3, 2)))))
    F += [(0, 1 + j, 1 + (j + 1) % 48) for j in range(48)]
    for i in range(13):
        for j in range(48):
            a, b = 1 + i * 48 + j, 1 + i * 48 + (j + 1) % 48; F.append((a, a + 48, b + 48, b))
    me.from_pydata(V, [], F); me.materials.append(sa)
    for p in me.polygons:
        p.use_smooth = True
    o = hin(bpy.data.objects.new('sa', me)); o.location = (x, y, 0)
    for i in range(22):                                                      # Rand aus bunten Kloetzen
        a = (i + .5) / 22 * 6.2832
        c = ('#e8483c', '#ffc42e', '#3f8fe0', '#ff8a2b')[i % 4]
        cyl(x + math.cos(a) * 1.12, y + math.sin(a) * 1.12, -.02, .15, .2 + .03 * (i % 2), mat(c, .7, noise=.06), bevel=.03, seg=24)
    # Eimer, Schaufel, Foermchen, Burg (alles rechts hinten, Mitte bleibt frei)
    ex, ey = .28, -.35
    cyl(ex, ey, .12, .09, .17, mat('#e8483c', .4), r2=.12, bevel=.01); tube([(ex + math.cos(a / 10 * 3.14) * .115, ey, .29 + math.sin(a / 10 * 3.14) * .11) for a in range(11)], .009, mat('#ffc42e', .5))
    for i, (dx, dy, h) in enumerate(((0, 0, .15), (-.2, .05, .12), (-.1, .17, .19))):
        cyl(-.3 + dx, -.05 + dy, .1, .1, h, sa, r2=.075, bevel=.012, seg=24)
    prism([(0, 0), (.09, .03), (0, .06)], .006, mat('#e8483c', .7), (-.4, .12, .36)); tube([(-.4, .12, .27), (-.4, .12, .43)], .005, '#8a5a33')
    tube([(-1.12, -.45, .15), (-.92, -.33, .17)], .014, mat('#ffc42e', .5)); ball(-1.18, -.49, .15, .055, mat('#ffc42e', .5), (1.2, .8, .4), sub=3)
    for i, (dx, dy, c) in enumerate(((.12, -1.35, '#3f8fe0'), (.38, -1.05, '#ff8a2b'), (-1.1, -1.1, '#8a6fd0'))):
        for k in range(5):
            a = k * 1.257; ball(dx + math.cos(a) * .04, dy + math.sin(a) * .04, .145, .032, mat(c, .4), (1, 1, .6), sub=2)
        ball(dx, dy, .15, .035, mat(c, .4), (1, 1, .6), sub=2)


sandkasten()


# ---------- Zaun und Toerchen ----------
def zaun():
    zc = ['#e8483c', '#ffc42e', '#3f8fe0', '#ff8a2b', '#fff4dc']

    def latten(x0, y0, x1, y1, h=.82):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / .17)); w = math.degrees(math.atan2(y1 - y0, x1 - x0))
        for i in range(n + 1):
            xx, yy = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            prism([(-.058, 0), (.058, 0), (.058, h - .07), (.03, h), (-.03, h), (-.058, h - .07)], .032, mat(zc[i % 5] if i % 6 == 0 else '#f3dcb0', .7, noise=.05), (xx, yy, .03), (0, 0, w), bevel=.008)
        for z in (.2, h - .28):
            box((x0 + x1) / 2, (y0 + y1) / 2 , z, math.hypot(x1 - x0, y1 - y0) + .06, .03, .08, mat('#e3c48e', .7), .008, w).location += Vector((-math.sin(math.radians(w)) * .03, math.cos(math.radians(w)) * .03, 0))
    for s in (-1, 1):
        latten(s * 5.4, -9, s * 5.4, .3); latten(s * 5.4, 1.7, s * 5.4, 4.5 if s < 0 else 8.5)
        for y in (.36, 1.64):
            box(s * 5.4, y, 0, .15, .15, 1.15, mat('#e8483c', .6), .025); ball(s * 5.4, y, 1.22, .09, mat('#ffc42e', .5), sub=3)
        y0 = 1.64                                                            # Fluegel steht nach aussen offen
        for i in range(6):
            x = s * (5.55 + i * .17); prism([(-.055, 0), (.055, 0), (.055, .7), (0, .78), (-.055, .7)], .03, mat(zc[i % 5], .7), (x, y0 + .16 + i * .06, .1), (0, 0, s * 19), bevel=.008)
        for z in (.26, .62):
            box(s * 6.0, y0 + .345, z, 1.02, .03, .07, mat('#e3c48e', .7), .008, s * 19)
    latten(4.35, 4.3, 5.3, 4.3)


zaun()


# ---------- Drumherum ----------
def drumherum():
    laubbaum(4.75, 3.35, 3.7, .95, c='#8fae80', r=.13, blatt=420)
    laubbaum(-4.85, 3.3, 3.5, .9, c='#97b487', r=.13, blatt=420, bl=('#ffd0df', '#ffffff'))
    busch(4.7, -2.4, .55, c='#90ae82', bl=('#ffffff', '#ff9ac0')); busch(-4.8, -3.2, .5, c='#90ae82', bl=('#ffd23e', '#ffffff'))
    box(1.9, 3.85, 0, 3.2, .4, .07, mat('#8a5a3a', .95, noise=.3, noise_scale=14), .02)
    for i in range(7):                                                       # Beet mit Sonnenblumen und Tulpen vor der Fassade
        x = .55 + i * .42
        if abs(x - 1.2) > .55:
            tube([(x, 3.85, 0), (x, 3.87, .42)], .012, '#87a074'); ball(x, 3.84, .47, .06, mat(('#ff6f7f', '#ffd23e', '#ff8a2b')[i % 3], .6), (1, 1, 1.25), sub=3)
            ball(x + .07, 3.85, .16, .07, mat('#87a074', .9), (.4, .6, 1.4), sub=2)
    # Federwippe als Boot, Dreirad, Ball, Pilzhocker, Roller
    x, y = -4.35, -1.4
    tube([(x + math.cos(i * .9) * .1, y + math.sin(i * .9) * .1, .03 + i * .012) for i in range(32)], .018, '#4a4f66')
    prism([(-.5, .3), (.5, .3), (.36, 0), (-.36, 0)], .3, mat('#3f8fe0', .5), (x, y, .4), (0, 0, 20), bevel=.03); box(x, y, .66, .5, .24, .06, mat('#fff4dc', .6), .02, 20); tube([(x + .24, y + .09, .68), (x + .24, y + .09, 1.0)], .016, '#e0a566'); tube([(x + .3, y - .07, .98), (x + .18, y + .25, .98)], .018, mat('#e8483c', .5))
    for i, (px, py, c) in enumerate(((4.0, -.9, '#e8483c'), (4.45, -.35, '#ff8a2b'), (4.6, -1.2, '#3f8fe0'))):
        cyl(px, py, 0, .11, .26, mat('#fff4dc', .8), r2=.09, bevel=.01); ball(px, py, .28, .2, mat(c, .6), (1, 1, .55), sub=3)
        for k in range(6):
            a = k * 1.05 + i; ball(px + math.cos(a) * .12, py + math.sin(a) * .12, .36, .026, mat('#fff4dc', .7), (1, 1, .5), sub=2)
    ball(.95, -2.1, .17, .17, mat('#ffc42e', .4), sub=4); o = cyl(.95, -2.1, .145, .174, .05, mat('#e8483c', .4)); o.rotation_euler = (.6, .4, 0)
    # Dreirad links hinten
    x, y = -4.5, 1.95
    for dx, dy, r in ((.32, 0, .16), (-.25, -.17, .11), (-.25, .17, .11)):
        tube([(x + dx + math.cos(i / 20 * 6.283) * r, y + dy, r + .02 + math.sin(i / 20 * 6.283) * r) for i in range(20)], .024, '#39415c', True)
    tube([(x - .25, y - .17, .13), (x - .25, y + .17, .13)], .016, '#8a93a5'); tube([(x - .25, y, .14), (x + .1, y, .3), (x + .27, y, .5), (x + .32, y, .18)], .025, mat('#e8483c', .4)); tube([(x + .24, y - .17, .56), (x + .26, y, .54), (x + .24, y + .17, .56)], .016, '#8a93a5'); ball(x - .12, y, .34, .1, mat('#ffc42e', .5), (1.2, .8, .5), sub=3)


drumherum()


# ---------- Samstag ----------
if VIEW == 'b':
    BC = ['#e8483c', '#ffc42e', '#3f8fe0', '#ff8a2b']

    def strauss(x, y, z, n=4, seed=0, h=.62):
        r = random.Random(seed)
        for i in range(n):
            a = i / n * 6.283 + seed
            ballon(x + math.cos(a) * .2 * (n > 1), y + math.sin(a) * .12, z + h + .2 * (i % 2) + r.uniform(-.05, .05), BC[(i + seed) % 4], (x, y, z), .165)
    for i, y in enumerate((-6.0, -4.2, -2.4, -.7, 3.2)):
        strauss(-5.4, y, .8, 3, i); strauss(5.4, y, .8, 3, i + 2)
    for s in (-1, 1):
        for k, y in enumerate((.36, 1.64)):
            strauss(s * 5.4, y, 1.25, 3, k + 5 + s, .5)
    strauss(1.9, 1.9, 2.35, 4, 1, .5); strauss(2.9, 1.9, 2.32, 3, 2, .5)
    strauss(-2.25, 4.05, 2.1, 3, 3, .4); strauss(-.95, 4.05, 2.1, 3, 6, .4); strauss(4.0, 3.95, 2.0, 3, 4, .5); strauss(-6.2, 3.95, 2.0, 3, 7, .5)
    with At():
        wimpel((-6.2, 3.75, 2.95), (-1.0, 3.75, 2.95), .28, .24, .3, cols=BC + ['#fff6e2']); wimpel((-1.0, 3.75, 2.95), (4.1, 3.75, 2.95), .28, .24, .3, cols=BC + ['#fff6e2'])
        wimpel((2.9, 1.9, 2.2), (5.4, 1.66, 1.3), .12, .2, .28, cols=BC + ['#fff6e2'])
    # langer Kindertisch mit neun Bechern
    hz = mat('#e0a566', .65, wood=True)
    for sx in (-1.1, 1.1):
        for sy in (-.26, .26):
            box(-3.2 + sx, 2.6 + sy, 0, .07, .07, .5, hz, .01)
    box(-3.2, 2.6, .5, 2.5, .7, .045, hz, .012); box(-3.2, 2.6, .545, 2.54, .74, .012, mat('#fff6e2', .9), .004)
    for i in range(12):
        box(-3.2 - 1.17 + i * .2127, 2.6 - .372, .4, .2, .01, .15, mat(('#fff6e2', '#ff9a4e')[i % 2], .9), .004)
    for i in range(9):
        x, y = -4.2 + i * .25, 2.42 + .22 * (i % 2)
        cyl(x, y, .557, .036, .1, mat(BC[i % 4], .45), r2=.046, seg=24, bevel=.005); cyl(x, y, .645, .041, .008, mat('#6b3f26', .4), seg=20)
    cyl(-2.12, 2.62, .557, .1, .24, mat('#fff6e2', .4), r2=.08, bevel=.012); tube([(-2.03, 2.62, .75), (-1.92, 2.62, .7), (-1.94, 2.62, .6), (-2.03, 2.62, .58)], .013, mat('#fff6e2', .4)); ball(-2.12, 2.62, .82, .026, mat('#e8483c', .4), sub=2)
    for sx in (-.9, 0, .9):
        box(-3.2 + sx, 3.25, 0, .7, .24, .3, mat(BC[int(sx * 2) % 4], .6), .03)

for i, (x, y, s_) in enumerate(((-3, 17, 1.6), (2, 18, 1.8), (7, 16, 1.5), (-9, 19, 1.7), (12, 22, 1.9))):
    ball(x, y, 3.6 * s_ * .8, 1.6 * s_, mat(('#84b56f', '#77aa66')[i % 2], .95, noise=.3), lumpy=.28); cyl(x, y, 0, .2, 3.5, '#7a4f2e')
for i, (x, y, r, h, c) in enumerate(((-40, 95, 45, 20, '#8cc27e'), (10, 110, 50, 24, '#7fb575'), (55, 95, 46, 20, '#90c787'))):
    huegel(x, y, r, h, c)
for x, y, z, s_ in ((-30, 90, 32, 4.5), (4, 95, 38, 5), (38, 85, 31, 4)):
    cloud(x, y, z, s_)
light_day(sun=(46, 0, -34), power=3.6, sky='#55b4f2' if VIEW == 'a' else '#4db3f7', sky2='#d2efff', ambient=.98, warm='#ffe6bc', soft=1.6)
SUN = bpy.data.objects['sun']
camera((-3.6, -6.4, 1.6), (.6, 1.2, .85), 26)
render('e10_kita', VIEW, {'du': (-1.2, .6, 0), 'oskar': (-2.1, .5, 0), 'becker': (-.1, 1.0, 0), 'jule': (.9, .9, 0), 'vater': (1.7, .6, 0), 'wagen': (-2.9, .3, 0), 'pfosten': (2.9, 1.9, 0), 'sand': (-.4, -.8, .12), 'torl': (-5.4, 1, 0), 'torr': (5.4, 1, 0), 'uhr': (1.2, 4.17, 1.6)})
