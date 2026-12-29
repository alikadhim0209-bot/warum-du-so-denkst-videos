"""Folge 19: Kueche der Familie VOSS und Blick hinueber. Umbau von e17_kueche (bleibt unveraendert). Beide Kuechenfenster liegen sich gegenueber, dazwischen 4,2 m Garten mit Zaun.
Ansichten (--view, immer angeben):
  v = bei VOSSENS am Abend, GESPIEGELT zu unserer Kueche (x -> -x), gruene Fliesen, helle Holzschraenke. Hinter dem Fenster DUs Haus mit erleuchtetem Kuechenfenster.
  w = dasselbe am Freitagnachmittag (10), Tageslicht.
  d = DUs Kueche (Masse wie e17_kueche) am Abend, hinter dem Fenster Vossens Haus: durch ihr Fenster sieht man Tisch, drei Stuehle, drei Teller, Lampe.
Meter, x rechts, y hinten, z hoch, Raum x -3.5..3.5, y -3.4..2.5, H 2.85.

VOSS (v, w): Tisch Mitte (.6, .2), Halbmesser .56, Platte z .745. Fenster Mitte (-.1, 2.5), 1.36 breit, z 1.14..2.24. Gartentuer Mitte (-1.9, 2.5). Herd (1.62, 1.9), Kuehlschrank (3.12, 1.77). Uhr ohne Zeiger (-1.27, 2.4, 2.42).
  Stuehle, Sitz z .5:  FRAU VOSS rechts (1.36, .22), Blick 180 · HERR VOSS links (-.16, .18), Blick 0 · der DRITTE, Bennos, zum Fenster hin (.7, .94), Blick -90.
  Teller (Rand z .765, Halbmesser .135): Frau Voss (.97, .2) · Herr Voss (.23, .2) · dritter (.64, .56). Alle voll: Bratenscheibe, zwei Kartoffeln, Bohnen. Sosse, Pfeffer und fehlenden Bissen malt die Engine.
  Schuessel mit Salat (.52, .02), Pfeffermuehle ist Requisit.
DU (d): wie e17_kueche: Tisch (-.6, .2), DU Stuhl links (-1.36, .22), rechts (.16, .18), hinten (-.7, .94), zwei Teller (-.97, .2) und (-.23, .2). Obst fehlt.
DRUEBEN (beide Ansichten): Hauswand y 6.7, Fensterloch x -1.2..1.15, z 1.0..2.5, Fussboden dort z .40. In d steht drueben der Tisch der Vossens: Mitte (-.4, 8.7), Platte z 1.15;
  Stuehle: dritter (zum Fenster) (-.5, 8.0) Blick 90 · Frau Voss (-1.2, 8.75) Blick 0 · Herr Voss (.4, 8.75) Blick 180. Teller: dritter (-.42, 8.36), Frau (-.77, 8.7), Herr (-.03, 8.7), Rand z 1.17, Sitz z .90. MAMA am Fenster gegenueber (v, w): (.1, 7.45, .40), Blick -90.
Fahrten: sets/fahrten/e19_voss.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle as _quelle
from mathutils import Matrix as _Matrix
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'v'
VOSS_, TAG = VIEW in 'vw', VIEW == 'w'
YF, ZB_ = 6.7, .4                                       # Hauswand drueben, Fussboden dort


def essen(x, y, z, sd=0):
    """Voller Teller, Mitte (x, y), Standflaeche z."""
    r = random.Random(sd)
    def f():
        cyl(0, 0, 0, .085, .014, mat('#f7f2e6', .3), r2=.135, bevel=.004); cyl(0, 0, .0075, .1, .008, mat('#fffaf0', .3)); tube([(.128 * math.cos(i / 40 * 6.283), .128 * math.sin(i / 40 * 6.283), .0145) for i in range(41)], .0035, mat('#4f8f6a', .4))
        for i, (a, b) in enumerate(((-.045, .03), (-.015, .052))):
            o = cyl(a, b, .016 + i * .007, 1, .012, mat('#a8623a' if i else '#93502c', .7, noise=.25, noise_scale=30), bevel=0); o.scale = (.052, .034, 1); o.rotation_euler = (0, 0, .5)
        for a, b in ((.052, .02), (.03, -.045)):
            ball(a, b, .034, .026, mat('#f2cf6a', .6, noise=.1, noise_scale=14), (1.2, .95, .85), lumpy=.08, sub=3)
        for i in range(9):
            o = cyl(-.05 + r.uniform(-.022, .026), -.045 + r.uniform(-.016, .016), .02 + .004 * (i % 3), .0052, .058, mat(('#4f9a3a', '#66b04a')[i % 2], .6)); o.rotation_euler = (math.radians(90), 0, r.uniform(.8, 1.6))
        box(.172, 0, 0, .016, .17, .005, mat('#cfd4dc', .3, .8), .002); box(-.172, 0, 0, .016, .17, .005, mat('#cfd4dc', .3, .8), .002)
    bau(f, x, y, z, r.uniform(-6, 6))


def drueben(voss):
    """Das andere Haus: voss = Vossens Haus (von DUs Kueche aus gesehen), sonst DUs Haus."""
    hell = .42 if TAG else .12
    m = lambda c, e=1., **q: mat(c, .95, emit=hell * e, **q)
    pu, ho = (m('#b9d8b8', noise=.06, noise_scale=1.4), '#4f7f5f') if voss else (m('#f2c878', noise=.06, noise_scale=1.4), '#c8563f')
    x0, x1, z0, z1 = -1.2, 1.15, 1.0, 2.5
    if TAG:
        box(0, 60, -9, 160, .1, 60, verlauf([(0, '#cfeaf8'), (.2, '#cfeaf8'), (.5, '#8fcdf2'), (1, '#5fb0ea')], 1.0), 0)
    else:
        box(0, 60, -9, 160, .1, 60, verlauf([(0, '#ffb877'), (.2, '#f7a27c'), (.42, '#a978b0'), (1, '#4a5298')], .8), 0)
    box(0, 14, -.3, 60, 23.6, .16, m('#6fa84a', noise=.25, noise_scale=1.4), 0)
    r = random.Random(4)
    [prism([(-.014, 0), (.014, 0), (r.uniform(-.03, .03), r.uniform(.07, .16))], .004, m(('#6fb040', '#8fcc58', '#5fa03c')[i % 3]), (r.uniform(-5, 5), r.uniform(2.9, 6.5), -.14), (0, 0, r.uniform(0, 180))) for i in range(900)]
    [prism([(-.06, 0), (.06, 0), (.06, .72), (0, .84), (-.06, .72)], .03, m('#fff6e4'), (-7 + i * .19, 4.6, -.13)) for i in range(75)]; [box(0, 4.65, z, 15, .04, .08, m('#eadcc0'), 0) for z in (.1, .5)]
    # Hauswand mit Loch
    for a, b, c, d in ((-7, x0, -.2, 5.2), (x1, 7, -.2, 5.2), (x0, x1, -.2, z0), (x0, x1, z1, 5.2)):
        box((a + b) / 2, YF + .1, c, b - a, .2, d - c, pu, 0)
    box(0, YF - .02, -.2, 14, .06, .5, m('#a08a78', noise=.2, noise_scale=6), .01)
    fr = m('#fff6e4', 1.2)
    for x in (x0, x1, (x0 + x1) / 2):
        box(x, YF, z0 - .04, .09 if x not in (x0, x1) else .13, .14, z1 - z0 + .08, fr, .012)
    for z in (z0 - .05, z1 - .02):
        box((x0 + x1) / 2, YF, z, x1 - x0 + .16, .16, .08, fr, .012)
    box((x0 + x1) / 2, YF - .08, z0 - .1, x1 - x0 + .3, .24, .05, fr, .012)
    for s in (-1, 1):                                       # Laeden
        x = (x0 if s < 0 else x1) + s * .36; box(x, YF - .03, z0 - .04, .5, .05, z1 - z0 + .1, m(ho), .012)
        for i in range(9):
            box(x, YF - .065, z0 + .05 + i * .14, .4, .02, .09, m(shade_(ho)), .006)
    for i in range(6):                                      # Blumenkasten
        ball(x0 + .25 + i * .32, YF - .16, z0 - .09, .075, m(('#e2557a', '#ffd23e', '#f07848')[i % 3]), lumpy=.3, sub=2)
    box((x0 + x1) / 2, YF - .16, z0 - .26, x1 - x0, .18, .14, m('#a5642f'), .012)
    for x, an in ((-3.6, 0), (4.0, 1)):                      # weitere Fenster
        box(x, YF - .01, 1.1, 1.0, .06, 1.15, mat('#ffd890', 1, emit=.9) if an and not TAG else m('#4a5f86'), 0)
        for q in (-.5, 0, .5):
            box(x + q, YF - .05, 1.06, .08, .06, 1.23, fr, .01)
        for z in (1.06, 1.66, 2.22):
            box(x, YF - .05, z, 1.08, .06, .07, fr, .01)
    box(0, YF - .2, 5.1, 14.6, .7, .12, m('#8a4b3a'), .02); tube([(-5.2, YF - .06, 5.1), (-5.2, YF - .06, -.1)], .05, m('#8f98a8'))
    # Raum dahinter
    w = mat('#cfe3c4' if voss else '#f4cd84', .95, emit=.16, noise=.05); T_, B_ = 4.3, YF + .2
    box(0, B_ + T_ / 2, ZB_ - .1, 7, T_, .1, mat('#d8a878' if voss else '#e6b88c', .5), 0); box(0, B_ + T_ + .05, ZB_, 7, .1, 2.8, w, 0); box(0, B_ + T_ / 2, 3.2, 7, T_, .1, mat('#fbeccc', .9, emit=.1), 0)
    for s in (-1, 1):
        box(s * 3.3, B_ + T_ / 2, ZB_, .1, T_, 2.8, w, 0)
    yb = B_ + T_
    if voss:
        for i in range(24):                                 # gruene Fliesen auch hier
            for j in range(8):
                box(-2.9 + i * .25, yb - .01, ZB_ + .02 + j * .15, .24, .03, .14, mat(('#3f8f63', '#4a9a6c', '#378357', '#57a878')[(i * 7 + j * 5) % 4], .3), .005)
        TXb, TYb = -.4, 8.7
        cyl(TXb, TYb, ZB_ + .7, .56, .05, mat('#fbe9c8', .95), bevel=.01); cyl(TXb, TYb, ZB_ + .6, .58, .14, mat('#fbe9c8', .95), r2=.56); cyl(TXb, TYb, ZB_, .06, .7, mat('#b5703a', .6)); cyl(TXb, TYb, ZB_, .26, .06, mat('#b5703a', .6), r2=.16)
        for i, (x, y) in enumerate(((-.42, 8.36), (-.77, 8.72), (-.03, 8.72))):
            essen(x, y, ZB_ + .75, i)
        group(chair, -.5, 8.0, ZB_, 180); group(chair, -1.2, 8.75, ZB_, 88); group(chair, .4, 8.75, ZB_, -88)
        box(1.6, yb - .3, ZB_, 1.3, .5, .95, mat('#c98f52', .6, wood=True), .015); box(1.6, yb - .3, ZB_ + .95, 1.4, .56, .05, mat('#a5642f', .6, wood=True), .012)
        for i in range(4):
            cyl(1.15 + i * .3, yb - .3, ZB_ + 1.0, .06, .16 + .05 * (i % 2), mat(('#e8c65c', '#d9624a', '#5fb0d8', '#fff1d8')[i], .4), r2=.07, bevel=.006)
        box(-.6, yb - .03, 1.95, .9, .05, .62, mat('#a5642f', .6), .012); box(-.6, yb - .06, 2.0, .8, .02, .52, mat('#8fc4a8', .9, emit=.2), 0)
    else:
        box(-2.2, yb - .35, ZB_, .7, .66, 1.86, mat('#ffc24a', .4), .06); box(1.4, yb - .3, ZB_, 1.9, .55, .9, mat(GREEN, .5), .015); box(1.4, yb - .3, ZB_ + .9, 2.0, .6, .05, mat(OAK, .6, wood=True), .012)
        box(.0, yb - .03, 1.7, .5, .05, .62, mat('#8a5a33', .6), .012); box(.0, yb - .06, 1.75, .4, .02, .52, mat('#8fd0ff', .9, emit=.2), 0)
    lx, ly = (-.4, 8.7) if voss else (.6, 8.7)
    cyl(lx, ly, 2.44, .22, .17, mat('#5f9f7a' if voss else '#f0705d', .6), r2=.07); tube([(lx, ly, 2.6), (lx, ly, 3.2)], .01, '#3a3340'); ball(lx, ly, 2.43, .06, mat('#fff1c0', 1, emit=2.2), sub=3)
    if not TAG:
        point(lx, ly, 2.3, 46, '#ffd096', .1); flaechenlicht(.1, 8.4, 3.1, 4, 2.5, 60, '#ffdcaa', (.1, 8.8, 0)); flaechenlicht(.1, B_ + .15, 2.3, 2, .4, 16, '#ffe2bc', (.1, 9.0, .9))
        flaechenlicht(0, 3.4, 4.6, 9, 1.5, 60, '#c99ac0', (0, 6.7, 1.0))
    else:
        flaechenlicht(.1, 8.4, 3.1, 4, 2.5, 60, '#fff0dc', (.1, 8.8, 0)); flaechenlicht(0, 3.2, 5.4, 9, 2, 160, '#fff2dc', (0, 6.7, .8))


def shade_(c, k=.8):
    return '#%02x%02x%02x' % tuple(int(int(c[i:i + 2], 16) * k) for i in (1, 3, 5))


def spiegelbild():
    """Die eigene Kueche an x = 0 spiegeln (nicht das Haus drueben)."""
    bpy.context.view_layer.update(); S = _Matrix.Diagonal((-1, 1, 1, 1))
    for o in list(bpy.context.scene.objects):
        if o.parent is None and o.type != 'CAMERA' and o.name not in DR_:
            o.matrix_world = S @ o.matrix_world
    bpy.context.view_layer.update()


def tischdecken():
    X, S_ = (-.6, 1)
    if VOSS_:                                               # noch ungespiegelt: x wird danach -x
        for i, (x, y) in enumerate(((-.97, .2), (-.23, .2), (-.64, .56))):
            essen(x, y, .7465, i)
        cyl(-.52, .02, .7465, .075, .06, mat('#e9d9b4', .4), r2=.13, bevel=.006); r = random.Random(3)
        for i in range(26):
            a, q = r.uniform(0, 6.28), r.uniform(0, .1); ball(-.52 + q * math.cos(a), .02 + q * math.sin(a), .80 + .02 * r.random(), .03, mat(('#7cc65c', '#5fae45', '#9ad46a', '#e8432f')[min(3, i % 7 // 2)], .6), (1, .8, .35), lumpy=.25, sub=2)
    else:
        for i, x in enumerate((-.97, -.23)):
            essen(x, .2, .7465, i)


DR_ = set()
_farben = [] if not VOSS_ else [
    ("'#f7efdc', skip", "'#3f8f63', skip"), ("['#ffe3a0', '#f6c86a', '#bfe0c8']", "['#57a878', '#357f55', '#8fcfa4', '#2f7550']"), ("GREEN, GREEN2, OAK = '#4c9a78', '#5fae8a', '#c98748'", "GREEN, GREEN2, OAK = '#b9763f', '#d29a5c', '#8a5532'"),
    ("WALL = mat('#f4cd84'", "WALL = mat('#d9e4c0'"), ("tilefloor(-3.6, 3.6, -3.42, 2.52, .36, '#f6dcae', '#dd8a5c')", "tilefloor(-3.6, 3.6, -3.42, 2.52, .36, '#f2e6cc', '#7fa98a')"), ("zip('KIND',", "zip('',"), ("FR = mat('#ffc24a', .32)", "FR = mat('#f0ebdc', .32)"),
    ("'#37584c'", "'#6a4a34'"), ("mat('#f0604d' if i % 2 else '#ffe9c4', .95), r2=.045)", "mat('#4f8f6a' if i % 2 else '#fff4dc', .95), r2=.045)"), ("mat('#f0604d' if i % 2 else '#ffe9c4', .95), r2=.04)", "mat('#4f8f6a' if i % 2 else '#fff4dc', .95), r2=.04)")]
_obst = [("    cyl(TX + .05, TY + .05, .745, .09, .07, mat('#5fb0d8', .3), r2=.17, bevel=.008)\n", ""), ("        ball(TX + dx, TY + dy, .765 + dz, .052, mat(c, .4), sub=3)\n", "        pass\n"), ("    cyl(TX - .27, TY - .12, .745, .036, .09, mat('#f0604d', .3), r2=.042, bevel=.005)\n", "")]
_s = _quelle('e17_kueche', [
    ("ALLE = ('g',)", "ALLE = ('%s',)" % VIEW), ("s = quelle('kueche', [\n", "s = quelle('kueche', [\n        *_farben, *_obst,\n"), ('s[:i] + "vorgarten(ANS)\\n" + s[j:]', 's[:i] + "DR_.update(o.name for o in neu(lambda: drueben(not VOSS_)))\\n" + s[j:]'),
    ("    if v in 'ng':\n", "    if v in 'dv':\n        bl._world('#e8bfc0', '#f4c4b0', .34); flaechenlicht(WX, 2.42, 1.7, 1.2, 1.0, 16, '#ffa67a', (WX, 0, .8)); flaechenlicht(0, 0, 2.7, 5, 4, 34, '#ffdcb0', (0, 0, 0)); flaechenlicht(0, -3.0, 2.2, 4, 1.2, 24, '#ffe0c0', (0, 2, 1)); pendel_(.9); haube(10)\n    elif v == 'w':\n        light_room(sun=(54, 0, 38), power=2.0, ambient=.46, fill=28, warm='#fff0d8'); area(WX, 2.95, 1.75, 1.0, 14, '#dff1ff', rot=(90, 0, 180))\n    elif v in 'ng':\n"),
    ("    render('e17_kueche', v, ANK, exposure=0)", "    tischdecken()\n    if VOSS_:\n        spiegelbild(); ANK = {k: (-p[0], *p[1:]) for k, p in ANK.items()}\n    render('e19_voss', v, ANK, exposure=0)")])
exec(compile(_s, 'e17_kueche.py', 'exec'), globals())
