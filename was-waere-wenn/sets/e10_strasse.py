"""Folge 10: die Ladenstrasse mit acht Laeden, Hausecke, eurem Haus und dem Waescheplatz. Neu, Bausteine aus sets/markt.py (ueber obernicken), baeckerei.py, schuhladen.py, friseur.py, see.py.
Ansicht a = Tag. Welt: Gehweg y .2..3 (z 0), Bordstein y 0..2, Fahrbahn y -4.2..0 (z -.03). Ladenfronten y 3.
Laden n (von rechts gezaehlt 1..8): Tuermitte x = 3.6 * (1 - n), also 0, -3.6 .. -25.2. Tueroeffnung 1.04 breit, z 0..2.16, dahinter dunkler Gang bis y 4.6. Schaufenster links daneben (x-2.3..x-.78).
  1 Haushaltswaren, 2 Friseur, 3 Baecker, 4 Blumen, 5 Schuhe, 6 Buecher, 7 Spielzeug, 8 Angelbedarf. Schilder nur Bilder.
  Tueren: im 3D-Bild gibt es sie zu (mit Messingschlitz z .95 und Buerste) fuer alle Fahrten AUSSER t_tuer1..t_tuer8; dort ist die Oeffnung leer und dunkel, die Tuer kommt als Requisite. laeden_zu(an) schaltet.
Seitengasse x 2.4..5, y 3..14. Euer Haus x 5..14, Front y 3, drei Stockwerke; Haustuer Mitte x 8.6, 1.06 breit, 2.2 hoch, Angel rechts, steht 24 Grad nach innen offen (freie Kante links, etwa bei (8.16, 3.58); Klinke z 1.05).
Waescheplatz x 14.5..20, Wiese y .5..8.6 (z 0); Pfosten (15.4, 1.6) und (18.8, 1.6), Querarm z 1.95, Haken z 1.9; OHNE Leine."""
import os, sys, ast as _ast
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle, himmel, fahrten
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
exec(compile(quelle('obernicken', [("ZUSTAND = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'", "ZUSTAND = 'a'")], bis='# ---------- Boden ----------'), 'obernicken.py', 'exec'), globals())
from bl import *


def leihen(datei, namen, **extra):
    """Nur einzelne Funktionen und Konstanten aus einer alten Kulisse holen, ohne sie zu bauen."""
    g = dict(globals()); g.update(extra)
    n = [n for n in _ast.parse(open(os.path.join(ROOT, 'sets', datei + '.py')).read()).body
         if isinstance(n, _ast.FunctionDef) and n.name in namen or isinstance(n, _ast.Assign) and isinstance(n.targets[0], _ast.Name) and n.targets[0].id in namen]
    exec(compile(_ast.Module(n, []), datei, 'exec'), g)
    return type('Leihe', (), {k: staticmethod(g[k]) if callable(g[k]) else g[k] for k in namen})


BK = leihen('baeckerei', ['krume', 'laib', 'kasten', 'baguette', 'broetchen', 'croissant', 'brezel', 'torte', 'gugel', 'korb', 'spw', 'korb_mit', 'placed'])
SU = leihen('schuhladen', ['placed', 'spw', 'SH', 'loft', 'half', 'interp', 'sole', 'shoe_parts', 'shoe', 'pair'])
FR = leihen('friseur', ['BOT', 'flasche', 'stange'], chrome=mat('#cdd8e4', .22, .75))
SE_ = leihen('see', ['bike'])
P_ = BK.placed
MESS = mat('#d9a441', .3, .7)
WEISS = mat('#fff2dc', .7, noise=.04)


class Bei:
    """with Bei(x, y, z, rot): alles Neue wird gemeinsam gedreht und verschoben (auch direkt verlinkte Objekte)."""
    def __init__(s, x=0, y=0, z=0, rot=0, k=1):
        s.m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(k, 4)

    def __enter__(s):
        s.v = set(bpy.data.objects); return s

    def __exit__(s, *a):
        s.obs = [o for o in bpy.data.objects if o not in s.v]
        for o in s.obs:
            if o.parent is None:
                o.matrix_basis = s.m @ o.matrix_basis


# ---------- Boden ----------
hgrid(-70, 80, -40, 90, 2.5, mat('#86b96a', 1, noise=.2, noise_scale=.25), -.14)
box(-6, -9.4, -.16, 120, 8.4, .12, mat('#cbb79c', .95, noise=.1), 0)
hgrid(-46, 46, -5.4, 0, .9, mat('#7d6b62', 1, noise=.2), -.06)
cobbles(-38, 44, -5.2, -.02, lambda x, y: (y < -.05) & (y > -5.1), SQ_COLS, dz=-.035)
box(4, .1, -.2, 92, .2, .195, mat('#b9ab9c', .9, noise=.12), .012)
for i in range(92):
    box(-41.5 + i, .1, -.12, .985, .19, .125, mat(('#d8ccbc', '#cdbfae', '#e0d5c6')[i % 3], .9, noise=.08), .02)
box(4, 1.6, -.2, 92, 2.86, .16, mat('#9a8874', 1), 0)
_c = [(-40.5 + i * .62 + (j % 2) * .31, .5 + j * .56, .6, .54) for i in range(140) for j in range(5)]
slabs([c for c in _c if not (14.5 < c[0] < 20.1)], ['#dfc39c', '#d6b88f', '#e6cda8', '#cfb088'], .2, .0)


# ---------- Bildzeichen (Mitte im Ursprung, schaut nach -y, etwa .4 gross) ----------
def z_topf():
    m, m2 = mat('#e8483c', .4), mat('#fff6e2', .6)
    cyl(0, 0, -.15, .15, .2, m, r2=.16, bevel=.02); cyl(0, 0, .05, .17, .03, m2, bevel=.01); cyl(0, 0, .08, .12, .035, m, r2=.05); ball(0, 0, .14, .03, m2, sub=2)
    for s in (-1, 1):
        tube([(s * .15, 0, .0), (s * .22, 0, .0), (s * .22, 0, -.07), (s * .15, 0, -.07)], .014, m)


def z_schere():
    s1, r = mat('#cfd9e4', .25, .6), mat('#e8483c', .4)
    for s in (-1, 1):
        beam(-s * .02, -.02, s * .1, .2, 0, .05, s1, .02)
        tube([(s * -.09 + math.cos(i / 20 * 6.283) * .062, -.01, -.12 + math.sin(i / 20 * 6.283) * .07) for i in range(20)], .018, r, True)
    ball(0, -.02, 0, .022, MESS, sub=2)


def z_brezel():
    o = P_(lambda: BK.brezel(1.7, .02, salz=True), 0, 0, 0)
    for q in o:
        q.matrix_world = Matrix.Rotation(math.radians(90), 4, 'X') @ q.matrix_world


def z_blume():
    for i in range(7):
        a = i * .8976; ball(math.cos(a) * .12, 0, .03 + math.sin(a) * .12, .068, mat('#ff6f91', .6), (1, .35, 1), sub=3)
    ball(0, -.02, .03, .065, mat('#ffd23e', .5), (1, .5, 1), sub=3)


def z_stiefel():
    prism([(-.1, .2), (.04, .2), (.05, 0), (.16, -.05), (.19, -.14), (-.11, -.14)], .06, mat('#a8602e', .5), (0, 0, .0), bevel=.012)
    box(.03, 0, -.19, .32, .08, .05, mat('#5a3320', .7), .012); box(-.03, 0, .16, .17, .08, .05, mat('#f2c98a', .7), .012)


def z_buch():
    for s in (-1, 1):
        o = box(0, 0, 0, .2, .03, .26, mat('#3f7fd1', .5), .01, s * 16); o.location = (s * .1, .0, 0)
        o = box(0, 0, 0, .18, .03, .23, mat('#fff6e2', .8), .006, s * 16); o.location = (s * .095, -.022, .005)
        for i in range(4):
            o = box(0, 0, 0, .12, .006, .014, mat('#a9a3b5', .9), 0, s * 16); o.location = (s * .095, -.042, .07 - i * .045)


def z_ball():
    ball(-.05, 0, -.03, .13, mat('#ffc42e', .4), (1, .5, 1), sub=4)
    o = cyl(-.05, 0, -.055, .134, .05, mat('#e8483c', .4)); o.scale = (1, .5, 1); o.rotation_euler = (0, .5, 0)
    prism([(-.08, .08), (.08, .08), (.0, -.1)], .1, mat('#3f7fd1', .4), (.13, -.02, .02), bevel=.015); cyl(.13, -.02, .1, .012, .08, mat('#e8483c', .4), seg=10)


def z_fisch():
    m = mat('#5fa8d8', .4)
    ball(-.03, 0, 0, .12, m, (1.25, .35, .8), sub=4); prism([(0, 0), (.13, .1), (.1, 0), (.13, -.1)], .035, m, (.09, 0, 0), bevel=.01)
    ball(-.12, -.04, .03, .018, '#ffffff', sub=2); ball(-.125, -.052, .03, .009, '#22263a', sub=2)
    tube([(-.02, -.03, .24), (-.02, -.03, .15)], .006, '#22263a')
    prism([(-.03, 0), (.04, .07), (.07, 0)], .03, mat('#3f7fb0', .4), (0, 0, .09), bevel=.006)


# ---------- Auslagen (x -2.2..-.9, y .22..0.68, z 0 = Fensterboden) ----------
def g_haushalt():
    em = [mat(c, .35) for c in ('#e8483c', '#3f8fe0', '#ffc42e', '#fff6e2')]
    for i, (x, r, h) in enumerate(((-2.0, .15, .2), (-2.0, .12, .15), (-1.62, .17, .13))):
        z = .0 if i != 1 else .23
        cyl(x, .5, z, r, h, em[i], r2=r * 1.05, bevel=.015); cyl(x, .5, z + h, r * 1.08, .025, em[3], bevel=.008); ball(x, .5, z + h + .04, .022, '#39415c', sub=2)
        tube([(x + r, .5, z + h * .7), (x + r + .16, .5, z + h * .8)], .014, '#39415c')
    cyl(-1.22, .5, 0, .13, .24, mat('#b9c4d0', .35, .5), r2=.17); tube([(-1.22 + math.cos(a / 12 * 3.14) * .17, .5, .24 + math.sin(a / 12 * 3.14) * .16) for a in range(13)], .008, '#5a6076')
    for i in range(4):                                                       # haengende Pfannen und Kellen
        x = -2.12 + i * .3
        tube([(x, .55, 1.42), (x, .55, 1.12)], .009, '#39415c'); o = cyl(x, .55, .98, .1 + .02 * (i % 2), .03, mat(('#39415c', '#b5652a')[i % 2], .35, .4), rot=(90, 0, 0), seg=24); o.location.z = 1.02
    cyl(-1.62, .32, .0, .045, .3, mat('#e0a566', .7, wood=True), rot=(0, 90, 0)).location.z = .06


def g_friseur():
    for i in range(9):
        FR.flasche(-2.16 + i * .15, .36 + .1 * (i % 2), 0, 1.15, i % 4)
    box(-1.55, .6, .22, 1.3, .16, .03, mat('#b8743c', .6, wood=True), .01)
    for i in range(3):
        for k in range(4 - i % 2):
            box(-2.0 + i * .24, .6, .25 + k * .05, .2, .14, .045, mat(('#5fb4ee', '#ff8fb0', '#fff6e2')[(i + k) % 3], .95), .018)
    cyl(-1.12, .64, .3, .25, .03, MESS, rot=(90, 0, 0), bevel=.01).location.z = .78; cyl(-1.12, .62, .3, .22, .03, mat('#d6ecf6', .12, emit=.15), rot=(90, 0, 0)).location.z = .78


def g_baecker():
    P_(BK.korb_mit(BK.broetchen, 9), -1.98, .4, 0, 0, 1.0); P_(BK.korb_mit(BK.croissant, 6), -1.42, .4, 0, 0, 1.0)
    box(-1.55, .62, .3, 1.36, .22, .03, mat('#c98748', .6, wood=True), .01)
    for i, f in enumerate((BK.laib, BK.kasten, BK.laib, BK.gugel)):
        P_(f, -2.05 + i * .34, .62, 20 * (i % 2), .33)
    P_(lambda: BK.torte('#f7a8bd', '#fff3e0', '#e2453a'), -1.04, .4, 0, 0, .95)
    for i in range(3):
        o = P_(lambda: BK.brezel(1.25), 0, 0, 0)
        for q in o:
            q.matrix_world = Matrix.Translation((-1.95 + i * .42, .66, 1.12)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ q.matrix_world


def g_blumen():
    for i, c in enumerate((['#ff6f91', '#ffb3c8'], ['#ffd23e', '#ff9a2e'], ['#ffffff', '#f0e2ff'], ['#e8483c', '#ff7a5a'], ['#8a6fd0', '#c9a0f0'])):
        topf(-2.1 + i * .29, .42 + .1 * (i % 2), 0, .95 + .2 * (i % 2), c, ('#6f86b8', '#d9703a')[i % 2])
    for i in range(3):
        topf(-1.95 + i * .4, .6, .55, .7, ['#ff6fa3', '#ffd23e'][i % 2:] + ['#ffffff'], '#fff2dc')
    box(-1.55, .62, .52, 1.36, .2, .03, mat('#c98748', .6, wood=True), .01)


def g_schuhe():
    for k, (z, y) in enumerate(((0, .33), (.26, .5), (.55, .6))):
        if k:
            box(-1.55, y + .02, z - .03, 1.36, .24, .03, mat('#c98748', .6, wood=True), .01)
        for i in range(4 - k % 2):
            kd = (('sneaker', '#e8463c', '#ffd23e'), ('boot', '#9a5a30', '#e2b071'), ('ballerina', '#ff5f8f', '#ffd23e'), ('sneaker', '#2f7fe0', '#ffb03a'), ('gummi', '#ffcf2e', '#f29a1f'), ('boot', '#b5462f', '#f2c98a'))[(i * 2 + k) % 6]
            SU.pair(-2.05 + i * (.34 if not k % 2 else .46), y, z, -62, *kd, s=1.0)


def g_buecher():
    cols = ['#e8553c', '#ffbf3a', '#3f7fd1', '#8a5fd0', '#f08aa8', '#fff6e2', '#2f8f97']
    for k, z in enumerate((0, .46, .92)):
        if k:
            box(-1.55, .6, z - .03, 1.36, .22, .03, mat('#a8683a', .7, wood=True), .008)
        x = -2.18
        i = 0
        while x < -.98:
            if (i + k) % 5 == 2:                                             # ein Buch mit dem Umschlag nach vorn, Bild statt Titel
                o = box(x + .1, .52, z, .2, .03, .28, mat(cols[(i + k * 3) % 7], .6), .006); ball(x + .1, .5, z + .16, .05, mat(cols[(i + k * 3 + 3) % 7], .6), (1, .15, 1), sub=2); x += .24
            else:
                w = random.uniform(.04, .07); box(x + w / 2, .6, z, w - .004, .16, random.uniform(.22, .32), mat(cols[(i * 3 + k) % 7], .7), .005); x += w
            i += 1


def g_spielzeug():
    ball(-2.0, .45, .16, .16, mat('#e8483c', .3), sub=4); o = cyl(-2.0, .45, .135, .163, .05, mat('#fff6e2', .4)); o.rotation_euler = (.5, .3, 0)
    for i, (x, z, c) in enumerate(((-1.68, 0, '#3f8fe0'), (-1.52, 0, '#ffc42e'), (-1.6, .15, '#e8483c'), (-1.36, 0, '#8a5fd0'))):
        box(x, .42, z, .145, .145, .145, mat(c, .5), .02, 8 * (i % 3)); 
    for i, c in enumerate(('#e8483c', '#ffc42e', '#3f8fe0')):                # Holzeisenbahn auf dem oberen Brett
        x = -2.0 + i * .3
        box(x, .6, .54, .24, .13, .1, mat(c, .5), .015)
        for sx in (-.07, .07):
            for sy in (-.07, .07):
                cyl(x + sx, .6 + sy, .5, .04, .02, mat('#39415c', .5), rot=(90, 0, 0), seg=16).location.z = .53
    cyl(-2.07, .6, .64, .03, .1, mat('#39415c', .5)); box(-1.93, .6, .64, .1, .12, .1, mat('#fff6e2', .5), .01)
    box(-1.55, .62, .46, 1.36, .2, .03, mat('#c98748', .6, wood=True), .01)
    prism([(0, .26), (.18, 0), (0, -.26), (-.18, 0)], .012, mat('#ff8fb0', .6), (-1.12, .64, 1.05), (0, 12, 0)); tube([(-1.12, .62, .8), (-1.05, .6, .7), (-1.16, .6, .6)], .006, '#ffc42e')
    cyl(-1.1, .42, 0, .02, .1, mat('#e8483c', .4), r2=.12); cyl(-1.1, .42, .1, .12, .05, mat('#ffc42e', .4), bevel=.01); cyl(-1.1, .42, .15, .012, .09, mat('#3f8fe0', .4))


def g_angel():
    for i in range(5):
        x = -2.14 + i * .15
        tube([(x, .6, 0), (x + .1, .62, 1.5)], .012, mat(('#7a4a2b', '#c98748', '#39415c')[i % 3], .5)); cyl(x + .012, .56, .16, .035, .04, mat('#b9c4d0', .3, .6), rot=(90, 0, 0), seg=16)
    box(-1.75, .38, 0, .4, .2, .18, mat('#3f7fb0', .5), .02); box(-1.75, .38, .18, .42, .22, .04, mat('#ffc42e', .5), .015); tube([(-1.83, .38, .22), (-1.83, .38, .28), (-1.67, .38, .28), (-1.67, .38, .22)], .01, '#39415c')
    SU.pair(-1.28, .4, 0, -62, 'gummi', '#ffcf2e', '#f29a1f', s=1.15)
    tube([(-1.15 + math.cos(i / 24 * 6.283) * .17, .62, 1.02 + math.sin(i / 24 * 6.283) * .2) for i in range(24)], .014, mat('#c98748', .6), True); tube([(-1.15, .62, .82), (-1.15, .62, .3)], .014, mat('#c98748', .6))
    for i in range(5):
        tube([(-1.29 + i * .07, .63, 1.13), (-1.2 + i * .025, .64, .8)], .004, '#fff6e2')
    for i in range(6):                                                       # Schwimmer an der Schnur
        x = -2.05 + i * .13; ball(x, .3, 1.3 - .03 * (i % 2), .035, mat('#e8483c', .35), sub=2); cyl(x, .3, 1.26 - .03 * (i % 2), .033, .03, mat('#fff6e2', .4), seg=14)
    tube([(-2.2, .3, 1.36), (-1.3, .3, 1.36)], .005, '#39415c')


def a_haushalt():
    fass(-2.2, -.42, 0, s=.8)
    for i, c in enumerate(('#e8483c', '#3f8fe0', '#ffc42e')):
        x, y = -2.28 + i * .1, -.42 + .05 * (i % 2)
        tube([(x, y, .3), (x - .06 + i * .1, y + .1, 1.42)], .014, mat('#e0a566', .7, wood=True)); box(x - .06 + i * .1, y + .1, 1.4, .24, .06, .13, mat(c, .9), .02)
    cyl(-1.6, -.4, 0, .22, .2, mat('#b9c4d0', .35, .5), r2=.28); cyl(-1.15, -.36, 0, .15, .28, mat('#3f8fe0', .5), r2=.19); cyl(-1.15, -.36, .28, .195, .02, mat('#fff6e2', .5))


def a_friseur():
    bench(-1.6, -.35, 0, w=1.1, c='#c98d55')


def a_baecker():
    kiste(-2.05, -.4, 0, 6, fill='#e0a04e'); kiste(-1.3, -.38, 0, -5, fill='#d98a3a')


def a_blumen():
    for i in range(6):
        x, y = -2.35 + i * .3, -.32 - .24 * (i % 2)
        cyl(x, y, 0, .11, .26, mat('#b9c4d0', .35, .5), r2=.15); ball(x, y, .36, .16, mat('#5a9a5a', .9, noise=.3), lumpy=.3, sub=2)
        blossoms(20, x - .15, x + .15, y - .14, y + .14, .4, .62, [['#ff6f91', '#ffffff'], ['#ffd23e', '#ff9a2e'], ['#c9a0f0', '#ffffff'], ['#e8483c', '#ff8a7a']][i % 4], .055)


def a_schuhe():
    cyl(-1.9, -.4, 0, .22, .36, mat('#c4503c', .8), bevel=.05); cyl(-1.4, -.4, 0, .18, .3, mat('#ffc42e', .8), bevel=.05)


def a_buecher():
    box(-1.7, -.42, 0, .9, .42, .5, mat('#a8683a', .7, wood=True), .02)
    for i in range(12):
        box(-2.07 + i * .066, -.42, .42, .055, .3, .2 + .03 * (i % 3), mat(['#e8553c', '#ffbf3a', '#3f7fd1', '#8a5fd0', '#f08aa8', '#fff6e2'][i % 6], .7), .006)


def a_spielzeug():
    box(-1.95, -.38, .1, .5, .34, .18, mat('#3f8fe0', .5), .03)
    for sx in (-.17, .17):
        cyl(-1.95 + sx, -.56, .02, .08, .04, mat('#e8483c', .4), rot=(90, 0, 0), seg=20).location.z = .09
    tube([(-1.7, -.38, .16), (-1.4, -.42, .4)], .012, '#39415c'); ball(-1.28, -.36, .16, .16, mat('#ffc42e', .35), sub=4)


def a_angel():
    fass(-2.15, -.42, 0, s=.75); SU.pair(-1.45, -.4, 0, -60, 'gummi', '#3aa8e8', '#2466b8', s=1.3)


# ---------- ein Laden ----------
LADEN = []
TUEREN = []


def ladentuer(c):
    """Blatt zu, Angel links: Glas oben, Fuellung unten, Messingschlitz mit Buerste (Mitte z .95)."""
    m, m2 = mat(c, .5), mat(c, .4)
    for s in (-1, 1):
        box(s * .44, .06, .01, .14, .06, 2.13, m, .012)
    box(0, .06, .01, .76, .06, .22, m, .012); box(0, .06, 1.98, .76, .06, .16, m, .012); box(0, .06, .78, .76, .06, .36, m, .012)
    box(0, .065, .2, .76, .03, .6, m2, .01); box(0, .035, .3, .52, .03, .4, m2, .015)
    box(0, .07, 1.12, .76, .02, .88, mat('#cfe6ee', .12, emit=.2), 0); box(0, .05, 1.52, .76, .03, .035, m, .006)
    box(0, .022, .895, .42, .02, .11, MESS, .006); box(0, .012, .915, .34, .02, .07, '#17131c', 0)
    for i in range(17):
        box(-.16 + i * .02, .004, .918, .006, .012, .064, '#2f2a38', 0)
    ball(.4, .0, 1.05, .04, MESS, sub=3); box(.4, .024, .97, .06, .012, .17, MESS, .008)


def laden(n, wand, dachf, tm, sh, giebel_, fl, farbe, markise_, zeichen, auslage, davor, sockel='#a08d86', eg=None, x1=.95):
    X = 3.6 * (1 - n); x0 = -2.65
    span, cx = x1 - x0, (x0 + x1) / 2
    g = globals(); alt = {k: g[k] for k in ('tuer', 'schaufenster', 'markise', 'topf')}
    for k in alt:
        g[k] = lambda *a, **kw: None                                         # nur das Obergeschoss von haus() nehmen
    w = span - .36
    with At(X + cx, 3.0) as G:
        haus(w, 6, fl, wand, dachf, tm, sh, giebel_, 2 if span < 4 else 3, laden='#000000', sides=0 if n != 1 else 'l', chimney=n % 2 == 0)
    g.update(alt)
    for o in list(G.obs):                                                    # Erdgeschossblock, Sockel und Wandlaterne raus
        d = o.dimensions if o.type == 'MESH' else None
        if d and (abs(d.x - w) < .02 and abs(d.z - 2.95) < .02 or abs(d.x - w - .1) < .02 and abs(d.z - 3.02) < .02) and abs(d.y - 6) < .2:
            G.obs.remove(o); bpy.data.objects.remove(o)
        elif o.type == 'CURVE' and abs(o.data.bevel_depth - .02) < 1e-5 or o.type == 'MESH' and abs(o.matrix_basis.translation.x - (X + cx + w * .5 - .25)) < .03 and 1.9 < o.matrix_basis.translation.z < 2.5 and o.matrix_basis.translation.y < 2.8:
            G.obs.remove(o); bpy.data.objects.remove(o)
    em, sm0, tr = mat(eg or wand, .9, noise=.08, noise_scale=1.6), mat(sockel, .95, noise=.2, noise_scale=3), mat(farbe, .55)
    with Bei(X, 3.0) as B:
        F = [(-2.3, -.78)] + ([(1.14, 2.14)] if x1 > 2 else [])
        kanten = [x0] + [v for f in ([F[0], (-.52, .52)] + F[1:]) for v in f] + [x1]
        for a, b in zip(kanten[::2], kanten[1::2]):
            box((a + b) / 2, .12, 0, b - a, .24, 2.95, em, 0); box((a + b) / 2, .1, 0, b - a + (.0 if a == x0 or b == x1 else .0), .24, .42, sm0, 0)
        for a, b in F:
            box((a + b) / 2, .12, 0, b - a, .24, .6, tr, 0); box((a + b) / 2, .12, 2.2, b - a, .24, .75, em, 0)
        box(0, .12, 2.16, 1.04, .24, .79, em, 0)
        box((x0 + x1) / 2, 5.9, 0, span, .2, 2.95, em, 0)
        for s in (x0 + .02, x1 - .1):
            box(s + .04, 3.0, 0, .1, 5.7, 2.95, em, 0)
        # dunkler Gang hinter der Tuer
        dk, dk2 = mat('#4a3640', .95), mat('#5f4548', .95)
        for s in (-1, 1):
            box(s * .62, .95, 0, .2, 1.45, 2.4, dk, 0)
        box(0, 1.65, 0, 1.3, .1, 2.4, dk2, 0); box(0, .95, 2.2, 1.3, 1.5, .1, dk, 0); box(0, .8, -.06, 1.06, 1.7, .06, mat('#6b4a38', .8, wood=True), 0)
        for z in (.7, 1.2, 1.7):                                             # Ahnung von Regal
            box(0, 1.52, z, 1.0, .16, .03, mat('#5c4238', .9), 0)
            for i in range(6):
                box(-.4 + i * .16, 1.52, z + .03, .1, .1, .14 + .05 * (i % 3), mat(('#6f4a4a', '#6a5f45', '#4a5670')[i % 3], .9), .01)
        # Tuerrahmen, Laibung, Schwelle
        for s in (-1, 1):
            box(s * .513, .13, 0, .03, .24, 2.16, tr, 0)
            box(s * .58, -.03, 0, .13, .2, 2.24, tr, .02)
        box(0, -.03, 2.16, 1.4, .24, .16, tr, .02); box(0, .1, -.05, 1.04, .3, .058, mat('#b9a89c', .8, noise=.1), .01)
        # Schaufenster
        for q, (a, b) in enumerate(F):
            m_, w_ = (a + b) / 2, b - a
            box(m_, .82, .5, w_ + .1, .06, 1.8, mat('#ffe0a8', .8, emit=.42), 0); point(m_, .3, 2.05, 5, '#ffe2b0', .12); box(m_, .5, .52, w_ + .06, .66, .08, mat('#d9a566', .6, wood=True), 0); box(m_, .5, 2.2, w_ + .1, .66, .05, mat('#fff0d0', .8, emit=.35), 0)
            for s in (-1, 1):
                box(m_ + s * (w_ / 2 + .034), .5, .5, .06, .66, 1.8, mat('#f2cf98', .8), 0); box(m_ + s * w_ / 2, -.03, .52, .11, .16, 1.76, tr, .02)
            box(m_, -.05, .52, w_ + .12, .22, .1, tr, .02); box(m_, -.03, 2.17, w_ + .12, .18, .12, tr, .02); box(m_, -.02, 1.82, w_, .05, .045, tr, .006)
            box(m_, -.01, .1, w_ - .2, .05, .34, mat(farbe, .4), .02)
        with Bei(0, 0, .6):
            auslage()
            if len(F) > 1:                                                   # zweites Fenster der Ecke: Eimer, Kannen, Waescheklammern
                for i, c in enumerate(('#ffc42e', '#e8483c', '#3f8fe0')):
                    cyl(1.32 + i * .32, .45, 0, .12, .22, mat(c, .4), r2=.155); tube([(1.32 + i * .32 + math.cos(a / 12 * 3.14) * .15, .45, .22 + math.sin(a / 12 * 3.14) * .13) for a in range(13)], .007, '#5a6076')
                box(1.64, .62, .55, .96, .2, .03, mat('#c98748', .6, wood=True), .01)
                for i in range(4):
                    cyl(1.26 + i * .25, .62, .58, .07, .16, mat(('#fff6e2', '#5fa8d8', '#ff8fb0', '#ffc42e')[i], .4), bevel=.012); ball(1.26 + i * .25, .62, .77, .03, MESS, sub=2)
        davor()
        if markise_:
            with Bei(-1.54, 0, 0):
                markise(1.95, .85, 2.62, -.02, *markise_, .36, 7)
            if len(F) > 1:
                with Bei(1.64, 0, 0):
                    markise(1.4, .85, 2.62, -.02, *markise_, .36, 5)
        # Bildzeichen: rund ueber der Tuer, klein neben der Tuer
        for x, z, k, y in ((0, 2.6, 1.0, -.1), (.79, 1.62, .62, -.04)):
            if n == 2 and x:
                P_(lambda: FR.stange(.62, .085), x, -.16, 0, 1.32); continue
            cyl(x, y, 0, .3 * k, .05, mat(farbe, .5), rot=(90, 0, 0), seg=48, bevel=.012).location.z = z; cyl(x, y - .025, 0, .262 * k, .03, WEISS, rot=(90, 0, 0), seg=48).location.z = z
            with Bei(x, y - .06, z, 0, k):
                zeichen()
        if n != 1:
            topf(.78, -.3, 0, .8, [['#ff6f7f', '#ffffff'], ['#ffd23e', '#ffffff'], ['#ff9ac0', '#ffffff']][n % 3])
        a = set(bpy.data.objects)
        ladentuer(farbe)
        TUEREN.extend(o for o in bpy.data.objects if o not in a)


laden(1, '#ffdf9e', ROT, T1, '#3f7fb0', False, 1, '#b8433a', ('#e8483c', '#fff2dc'), z_topf, g_haushalt, a_haushalt, x1=2.4)
laden(2, '#cfe0ea', BRN, T2, '#c4503c', True, 1, '#2f6f9a', ('#4a8fe0', '#fff2dc'), z_schere, g_friseur, a_friseur)
laden(3, '#f7c6a2', ORA, T1, '#7a4fae', False, 1, '#c9762a', ('#ffb03a', '#fff2dc'), z_brezel, g_baecker, a_baecker)
laden(4, '#fff0c9', BLU, T3, '#c4506a', True, 1, '#c4506a', ('#ff8fb0', '#fff2dc'), z_blume, g_blumen, a_blumen)
laden(5, '#e9c9b0', ROT, T2, '#2f7f8f', False, 1, '#7a4a2e', None, z_stiefel, g_schuhe, a_schuhe)
laden(6, '#ffd9a0', BRN, T1, '#3f5f9a', True, 1, '#3f5f9a', ('#5a76b8', '#ffe9b8'), z_buch, g_buecher, a_buecher)
laden(7, '#d6d0ea', ORA, T3, '#e07a3a', False, 1, '#d9543c', ('#ffd23e', '#fff6e2'), z_ball, g_spielzeug, a_spielzeug)
laden(8, '#cfe3e0', BLU, T2, '#b5562e', True, 1, '#2f7f8f', ('#3f8f9f', '#fff2dc'), z_fisch, g_angel, a_angel)


def laeden_zu(an):
    for o in TUEREN:
        o.hide_render = not an


# ---------- links weiter ----------
for i, (x, a) in enumerate(((-31.2, dict(w=6.2, d=6, fl=2, wall='#fff0c4', roof=ROT, tm=T1, sh='#4a78b8', gable=False, cols=3, door='#b8433a')), (-37.9, dict(w=6.4, d=6, fl=1, wall='#f7bfa0', roof=BRN, tm=T2, sh='#3d8f96', gable=True, cols=3, door='#3f6fa0')))):
    with At(x, 3.0):
        haus(sides=0, **a)
topf(-28.6, 2.65, 0, 1.1); laterne(-34.6, 2.5)


# ---------- Seitengasse ----------
cobbles(2.4, 5.0, 3.0, 14, lambda x, y: (x > 2.45) & (x < 4.95) & (y > 3.05), SQ_COLS, dz=-.03)
hgrid(2.2, 5.2, 2.9, 15, .8, mat('#7d6b62', 1, noise=.2), -.06)
with At(3.7, 14.0):
    haus(6.0, 5, 2, '#ffd98f', ROT, T1, '#3f7f9a', True, 3, sides=0, door='#c4503c')
for y, s in ((4.4, 1.0), (7.2, 1.15), (10.4, 1.0)):
    topf(2.75, y, -.03, s, ['#ff6f7f', '#ffffff', '#ffd23e']); topf(4.65, y + 1.4, -.03, s, ['#ff9ac0', '#ffffff'])
laterne(4.6, 11.6, -.03, 3.2); fass(2.85, 8.8, -.03)


# ---------- euer Haus ----------
HAUST = []


def haus_eures():
    wm, sm_, tr = mat('#f5c08e', .92, noise=.07, noise_scale=1.4), mat('#c98f6a', .92, noise=.12, noise_scale=3), mat('#fff4df', .7, noise=.03)
    X0, X1, H_, Dx = 5.0, 14.0, 8.7, 8.6
    y = 3.0
    for a, b, d in ((X0, Dx - .53, -.004), (Dx + .53, X1, .004)):            # Front mit Tueroeffnung; Sockel d in der Laibung zurueck, gleiche Ebenen wurden dort schwarz
        box((a + b) / 2, y + .12, 0, b - a, .24, H_, wm, 0); box((a + b) / 2 + d, y + .08, 0, b - a, .24, .62, sm_, .012)
    for x in (X0 - .012, X1 + .012):
        box(x, y + .09, 0, .06, .3, .612, sm_, .01)
    box(Dx, y + .12, 2.2, 1.06, .24, H_ - 2.2, wm, 0)
    for x in (X0 + .125, X1 - .125):
        box(x, y + 3.7, 0, .235, 6.9, H_, wm, 0); box(x, y + 3.62, 0, .32, 7.05, .615, sm_, .012)
    for f in range(3):                                                       # Giebelwand zur Gasse: zwei Fenster je Stock
        for yy in (5.0, 7.9):
            put(win_mesh(.95, 1.3, '#3f7f9a', f == 1), X0 - .02, yy, (1.15, 3.8, 6.6)[f], -90)
    tube([(X0, 4.0 - .4, 2.55), (X0 - .3, 3.6, 2.66), (X0 - .3, 3.6, 2.5)], .02, '#2f3550'); cyl(X0 - .3, 3.6, 2.22, .07, .24, mat('#ffe2a0', emit=1.2), r2=.1); cyl(X0 - .3, 3.6, 2.46, .13, .07, '#2f3550', r2=.02)
    box((X0 + X1) / 2, y + 7.1, 0, X1 - X0, .24, H_, wm, 0)
    for z in (3.0, 5.9):
        box((X0 + X1) / 2, y - .02, z, X1 - X0 + .12, .16, .13, tr, .02); box(X0 - .02, y + 3.6, z, .16, 7.2, .13, tr, .02); box(X1 + .02, y + 3.6, z, .16, 7.2, .13, tr, .02)
    for j in range(16):                                                      # Eckquader
        for x, s in ((X0, 1), (X1, -1)):
            if j > 1:
                box(x + s * (.2 if j % 2 else .15), y - .015, .1 + j * .53, .44 if j % 2 else .34, .1, .49, tr, .02)
    # Dach
    box((X0 + X1) / 2, y + 3.55, H_, X1 - X0 + .7, 8.0, .2, tr, .03)
    with At((X0 + X1) / 2, y + 3.55, 0, 90):
        dach(7.2, X1 - X0, H_ + .15, 2.9, ORA, over=.35)
        prism([(-3.6, 0), (3.6, 0), (0, 2.9)], X1 - X0, wm, (0, 0, H_ + .15))
    box(11.8, y + 4.6, H_ + 1.6, .7, .7, 1.9, mat('#b5563c', noise=.25, noise_scale=8), .02); box(11.8, y + 4.6, H_ + 3.5, .85, .85, .14, tr, .02)
    # Fenster: Erdgeschoss, 1., 2. Stock
    for f in range(3):
        for x in (6.5, 10.35, 12.85):
            put(win_mesh(1.0, 1.35, '#3f7f9a', f > 0 and x != 12.85), x, y - .02, (1.0, 3.75, 6.6)[f])
            if f > 0 and x != 12.85:
                blossoms(30, x - .45, x + .45, y - .42, y - .14, (1.0, 3.75, 6.6)[f] - .1, (1.0, 3.75, 6.6)[f] + .08, ['#ff6f7f', '#ffffff', '#ffd23e'] if f == 1 else ['#ff9ac0', '#ffffff'], .055)
        if f:
            put(win_mesh(.8, 1.7, None, False), Dx, y - .02, (0, 3.45, 6.3)[f])
    # Haustuer: Rahmen, Vordach, Klingeln, Lampe, Briefkaesten
    for s in (-1, 1):
        box(Dx + s * .62, y - .03, 0, .18, .26, 2.32, tr, .025)
    box(Dx, y - .03, 2.2, 1.6, .3, .2, tr, .025)
    box(Dx, y - .5, 2.62, 2.0, 1.1, .1, mat('#3f7f9a', .6), .03)
    for s in (-1, 1):
        tube([(Dx + s * .85, y - .02, 2.35), (Dx + s * .85, y - .8, 2.62)], .025, '#4a4f66')
    box(Dx + .92, y - .04, 1.15, .2, .06, .42, mat('#cfd6e2', .35, .5), .015)
    for i in range(6):
        ball(Dx + .87 + .1 * (i % 2), y - .075, 1.24 + .12 * (i // 2), .018, mat('#fff6e2', .5), (1, .5, 1), sub=2)
    ball(Dx - .95, y - .16, 2.12, .1, mat('#ffe9b0', .3, emit=.9), sub=3); tube([(Dx - .95, y, 2.28), (Dx - .95, y - .16, 2.26)], .016, '#4a4f66')
    box(Dx, y - .5, -.01, 1.1, .6, .03, mat('#8f6a45', 1, noise=.25, noise_scale=30), .008)
    for i in range(6):                                                       # sechs Briefkaesten an der Wand
        x, z = 11.32 + (i % 2) * .4, .8 + (i // 2) * .4
        box(x, y - .09, z, .38, .18, .37, mat(('#6f93b8', '#7d9fc2')[i % 2], .5), .02); box(x, y - .185, z + .26, .24, .012, .035, '#39415c', .003); box(x, y - .185, z + .08, .14, .01, .06, mat('#fff6e2', .7), .003)
    # Treppenhaus-Ahnung hinter der Tuer: bunte Fliesen, warme Wand
    for i in range(5):
        for j in range(9):
            box(Dx - .48 + i * .24, y + .36 + j * .24, -.03, .232, .232, .03, mat(('#d9634a', '#f3d9a0', '#4a86a8', '#f3d9a0')[(i + j * 2 + (i * j) % 2) % 4], .4), .004)
    w2 = mat('#f3d2a0', .95)
    box(Dx, y + 1.3, -.09, 1.3, 2.7, .07, mat('#c9b49a', .8), 0)
    for s in (-1, 1):
        box(Dx + s * .72, y + 1.35, 0, .2, 2.2, 2.6, w2, 0)
    box(Dx, y + 2.5, 0, 1.6, .1, 2.6, w2, 0); box(Dx, y + 1.3, 2.5, 1.6, 2.4, .1, WEISS, 0)
    point(Dx, y + 1.5, 2.2, 30, '#ffd9a0', .15)
    # Blatt, Holz petrolblau mit Fenster
    e = bpy.data.objects.new('angel', None); e.location = (Dx + .52, y + .16, .01); bpy.context.scene.collection.objects.link(e)
    a = set(bpy.data.objects)
    c, c2 = mat('#2b6777', .5, wood=True), mat('#357a8b', .45, wood=True)
    for x in (-.09, -.95):
        box(x, 0, 0, .18, .07, 2.17, c, .012)
    box(-.52, 0, 0, .7, .07, .3, c, .012); box(-.52, 0, .95, .7, .07, .22, c, .012); box(-.52, 0, 1.95, .7, .07, .22, c, .012)
    box(-.52, .0, .28, .7, .035, .7, c2, .012); box(-.52, 0, 1.15, .7, .02, .82, mat('#cfe6ee', .12, emit=.25), 0); box(-.52, 0, 1.15, .04, .05, .82, c, .006)
    for q in (-.075, .075):
        box(-.93, q * .6, .95, .06, .012, .22, MESS, .006); tube([(-.93, q * .6, 1.06), (-.93, q * 1.15, 1.06), (-.8, q * 1.15, 1.06)], .014, MESS)
    for o in [o for o in bpy.data.objects if o not in a]:
        o.parent = e
    e.rotation_euler = (0, 0, math.radians(-24)); HAUST.append(e)
    # Vor dem Haus
    bench(12.1, 2.62, 0, w=1.5, c='#c98d55')
    for x, s_, c_ in ((7.45, 1.35, ['#ff9ac0', '#ffffff']), (9.95, 1.35, ['#ff9ac0', '#ffffff']), (13.5, 1.2, ['#ffd23e', '#ffffff', '#ff6f7f'])):
        topf(x, 2.62, 0, s_, c_)
    SE_.bike(6.25, 2.5, '#e8553c', 4, .92)


haus_eures()


# ---------- Waescheplatz ----------
def waescheplatz():
    gr = mat('#93b98c', .98, color2='#84ab80', noise_scale=1.3, bump=.15)
    box(17.3, 4.6, -.15, 5.7, 8.2, .15, gr, .02)
    grass(14.6, .8, 20.0, 8.4, 700, '#8db084', .06); flowers(14.7, 3.2, 19.9, 8.0, 46, ('#ffffff', '#ffd23e', '#ff9ac0'), .12)
    slabs([(17.1 + .06 * (i % 2), .85 + i * .62, .52, .5) for i in range(12)], ['#dfc39c', '#d6b88f', '#e6cda8'], .1, .012)
    st, bt = mat('#7f96b6', .45, .2), mat('#c9bfb2', .9, noise=.12)
    for x, s in ((15.4, 1), (18.8, -1)):                                     # zwei Pfosten, ohne Leine
        cyl(x, 1.6, -.02, .16, .09, bt, r2=.12, bevel=.02); cyl(x, 1.6, 0, .045, 2.0, st, bevel=.01); tube([(x, 1.6 - .5, 1.95), (x, 1.6 + .5, 1.95)], .032, st); ball(x, 1.6, 2.02, .06, st, sub=3)
        for q in (-.42, -.14, .14, .42):
            tube([(x + s * .02, 1.6 + q, 1.92), (x + s * .07, 1.6 + q, 1.9), (x + s * .08, 1.6 + q, 1.94)], .01, '#39415c')
    # Backsteinmauer hinten, Hecke, Schuppen, Baum
    br = ['#c97a5a', '#bd6d4e', '#d28a68']
    for j in range(8):
        for i in range(15):
            box(14.7 + i * .39 + (j % 2) * .19, 8.75, .0 + j * .19, .375, .2, .175, mat(br[(i * 3 + j) % 3], .9, noise=.12), .012, seg=1)
    box(17.4, 8.75, 1.52, 6.0, .32, .1, mat('#e0cdb8', .9), .02)
    for i in range(9):
        x = 14.9 + i * .62; h = 1.5 + .25 * (i % 3)
        tube([(x, 8.35, 0), (x + .04, 8.35, h)], .018, '#6f9f5a'); ball(x + .04, 8.28, h, .06, '#7a4a2b', (1, .5, 1), sub=2)
        for k in range(10):
            a = k * .628; ball(x + .04 + math.cos(a) * .11, 8.29, h + math.sin(a) * .11, .045, mat('#ffc42e', .7), (1, .3, 1), sub=1)
        for k in (.4, .8):
            ball(x + .1 * (-1) ** i, 8.33, h * k, .09, mat('#6f9f5a', .9), (1.3, .3, .7), sub=2)
    with At(18.9, 6.9):                                                      # Schuppen
        for i in range(8):
            box(-.84 + i * .24, 0, 0, .23, .08, 1.95, mat(('#6f93b8', '#7d9fc2', '#658ab0')[i % 3], .8, wood=True), .012)
        box(0, .7, 0, 1.9, 1.3, 1.95, mat('#658ab0', .9), .01); o = box(0, .6, 0, 2.3, 1.9, .1, mat('#c65a3a', .8, noise=.2), .02); o.location.z = 2.05; o.rotation_euler.x = -.12
        box(-.25, -.05, .05, .8, .05, 1.65, mat('#fff0d4', .7), .012); box(-.25, -.08, .1, .68, .04, 1.55, mat('#e8a04a', .7, wood=True), .012); ball(.05, -.12, .85, .03, '#39415c', sub=2)
    tree(15.6, 7.2, 4.2, '#83aa74', s=.95)
    # Teppichstange, Bank, Wasserfass
    tube([(17.2, 5.6, 0), (17.2, 5.6, 1.6), (16.0, 5.0, 1.6), (16.0, 5.0, 0)], .035, st)
    fass(19.7, 6.1, 0, s=.95); bench(15.35, 4.2, 62, w=1.2, c='#d9954e')
    for y in (.75, 1.6, 2.45, 3.3):                                          # niedriger Zaun rechts, Hecke dahinter
        pass
    lat = mat('#fff2dc', .7, noise=.05)
    for i in range(24):
        prism([(-.055, 0), (.055, 0), (.055, .72), (0, .8), (-.055, .72)], .03, lat, (20.15, .95 + i * .17, .02), (0, 0, 90), bevel=.008)
    for z in (.2, .55):
        box(20.18, 2.9, z, .035, 4.1, .08, lat, .008)


waescheplatz()
for x, a in ((24.0, dict(w=6.4, d=6, fl=1, wall='#cfe0ea', roof=ROT, tm=T2, sh='#c4503c', gable=True, cols=3, door='#8a5fd0')), (30.9, dict(w=6.4, d=6, fl=2, wall='#ffe2ac', roof=BRN, tm=T1, sh='#3f7f9a', gable=False, cols=3, door='#c4503c')),
             (37.8, dict(w=6.4, d=6, fl=1, wall='#f7bfa0', roof=BLU, tm=T1, sh='#4a78b8', gable=True, cols=3)), (44.6, dict(w=6.4, d=6, fl=2, wall='#fff0c4', roof=ORA, tm=T2, sh='#c4503c', gable=True, cols=3))):
    with At(x, 3.0):
        haus(sides=2 if x < 25 else 0, **a)
for x in (20.7, 27.5, 34.3):
    topf(x, 2.6, 0, 1.15); 
for x in (14.25, 27.4, 34.4):
    laterne(x, 2.65)
# Haeuser und Baeume hinter dem Hof
with At(18.5, 19):
    haus(7, 6, 2, '#f7c6a2', BRN, T1, '#3f7f9a', True, 3, sides=0)
with At(26, 21):
    haus(7, 6, 1, '#fff0c9', ROT, T2, '#c4503c', False, 3, sides=0)
wald = [proto(lambda c=c: (ball(0, 0, 2.6, 2.1, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), ball(1.0, .3, 1.7, 1.5, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), cyl(0, 0, -1, .35, 2.5, '#7a4f2e'))) for c in ('#78a070', '#6d9468', '#86aa7a')]
for i in range(26):
    put(wald[i % 3], -45 + i * 4.2, 17 + 5 * math.sin(i * 2.1) + (7 if 0 < -45 + i * 4.2 < 32 else 0), 0, i * 47, 1.4 + .3 * (i % 3))
for i, (x, y, r, h, c) in enumerate(((-50, 95, 45, 20, '#86bf7a'), (0, 110, 50, 26, '#7ab274'), (48, 100, 46, 22, '#8cc482'), (95, 70, 40, 18, '#7ab274'))):
    huegel(x, y, r, h, c)
for x, y, z, s_ in ((-40, 90, 34, 4.5), (-8, 100, 42, 5), (26, 95, 36, 4), (62, 80, 34, 4.5)):
    cloud(x, y, z, s_)

light_day(sun=(48, 0, -36), power=3.6, sky='#55b4f2', sky2='#d2efff', ambient=.95, warm='#ffe4b8', soft=1.6)
SUN = bpy.data.objects['sun']
laeden_zu(True)
camera((-6, -9, 2.4), (-4, 3, 1.6), 24)
render('e10_strasse', VIEW, {'tuer1': (-.35, 1.7, 0), 'laden1': (.25, 3.2, 0), 'haustuer': (8.6, 2.6, 0), 'becker': (17.1, 1.2, 0), 'du': (15.9, 1.1, 0), 'pfostenl': (15.4, 1.6, 0), 'pfostenr': (18.8, 1.6, 0), 'ecke': (2.4, 3, 0), 'gehweg': (-3, 1.4, 0), 'rad': (-3, -.4, 0)})
