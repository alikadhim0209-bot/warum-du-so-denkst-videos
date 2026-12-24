"""Folge 7: der Ahornweg. Umbau der Wohnstrasse aus Folge 1 (sets/strasse.py bleibt unveraendert, wird geladen und an wenigen Stellen ersetzt).
Ansichten: a = Tag, b = Daemmerung (Morgen, blau, Horizont orange), c = Abendrot. sets/e7_tor.py laedt dieselbe Welt fuer die nahen Fahrten.
Welt: Fahrbahn y -1.9..2.85 (z 0), Gehweg der Familie y 3..4.72 (z .14), Gehweg gegenueber y -5.2..-2.2 (z .14).
Familienhaus Nr. 40 x -2.6..5.8, Front y 7.5, Tor x .9..2.3 steht offen (Fluegel innen rechts). Roter Kasten (.55, 4.72), Vorderseite y 4.585, Schlitz-/Klappenmitte z 1.16, Klappe fehlt.
Graublaue Kaesten gleicher Bauart: Familienseite x = 5.8 + 3.2*i (i 0..15), y 4.72, Nummernschild (leer) bei (x, 4.58, z .99); gegenueber x = .4 + 3.2*i (i 0..18), y -5.05, Vorderseite nach +y (Reihenhaeuser dort Front y -9.6).
Reihenhaus i der Familienseite: Mitte x = 7.45 + 3.2*i, Front y 6.7, Tuer x = 6.6 + 3.2*i, Stufe z .15.
Haus Nr. 1 (Jules Haus, weiss): Mitte x -.6, Front y -9.6, Tuer x -.6.
DUs Fenster: offenes Loch Mitte (-1.1, 7.5), x -1.75..-.45, z 3.5..4.95, Zimmerboden z 2.75; eine Figur kann bei (-1.1, 7.95, 2.75) dahinterstehen. Vorhaenge gelb.
Wohnzimmerfenster: offenes Loch x -1.85..-.35, z .95..2.35, Zimmerboden z .3.
Garage x -5.2..-2.6, Front y 6.4, begehbares Flachdach z 2.5 (y 6.5..10.9). Tonnen (5.2, 4.42) blau, (4.6, 4.42) gruen, Deckel z 1.01.
Fussgaengerampel (3.0, 3.2), schaut nach links vorn; Lampen (2D-Leuchten) siehe AMPEL. Kirchturm (66, -1.5) in der Flucht der Strasse, Massstab 1,55, Zifferblatt ohne Zeiger: Mitte (62.22, -1.5, 14.18), Radius 1.43, schaut nach -x."""
import os, sys, time
_t0 = time.time()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from e7_g2hilfe import quelle, himmel, kopie, sonnen_weg, fahrten, verschmelzen
from e3c_turm import turm

NAME = globals().get('E7_NAME', 'e7_strasse')
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
TAG = VIEW == 'a'
HL_, W0_ = -2.6, 3.1


def fensterloch(x, z, w, h, unten=False):
    """Rahmen um ein echtes Loch in der Hauswand. unten = Wohnzimmer, der rechte Fluegel steht offen."""
    fm = mat('#fffaf0', .5)
    for dx in (-w / 2 + .03, w / 2 - .03):
        box(x + dx, WY + .02, z - .03, .1, .2, h + .06, fm, .015)
    for zz in (z - .05, z + h - .05):
        box(x, WY + .018, zz, w + .02, .21, .1, fm, .015)
    if unten:
        for s, r in ((-1, -100), (1, 100)):                                  # Fluegel nach aussen aufgeklappt
            a = math.radians(r); q = w / 2 - .06; ax = x + s * (w / 2 - .04); mx, my = ax - s * math.cos(a) * q / 2, WY - .06 - abs(math.sin(a)) * q / 2
            box(mx, my, z + .05, q, .035, h - .12, mat('#8fc4e6', .12, emit=.15), 0, -s * 100 if s > 0 else 100)
            for k in (-1, 1):
                box(mx + k * math.cos(math.radians(100)) * q / 2 * -s, my + k * q / 2 * .98, z + .03, .06, .06, h - .08, fm, .01)
            for zz in (z + .03, z + h - .12):
                box(mx, my, zz, q, .06, .06, fm, .01, -s * 100 if s > 0 else 100)
    else:
        box(x, WY + .02, z + h * .74, w - .1, .07, .05, fm, .01)
    box(x, WY - .1, z - .12, w + .24, .26, .07, fm, .015)


def familienwand():
    """Linke Haushaelfte mit zwei Loechern: Wohnzimmer x -1.85..-.35, z .95..2.35 und DUs Zimmer x -1.75..-.45, z 3.5..4.95; dahinter echte Zimmer."""
    def w(x0, x1, z0, z1):
        box((x0 + x1) / 2, WY + .15, z0, x1 - x0, .3, z1 - z0, WALL, 0)
    w(HL_, -1.85, 0, HH); w(-.35, W0_, 0, HH); w(-1.85, -.35, 0, .95); w(-1.85, -.35, 2.35, 3.5); w(-1.85, -.35, 4.95, HH)
    w(-1.85, -1.75, 3.5, 4.95); w(-.45, -.35, 3.5, 4.95)
    # DUs Zimmer: blau mit Sternen, gelbe Vorhaenge (wie sets/kinderzimmer.py)
    B_ = 9.9
    bw = mat('#3f78ad', .95, noise=.04)
    box(-1.0, B_ + .05, 2.75, 3.2, .1, 2.9, bw, 0); box(-2.28, 8.8, 2.75, .06, 2.1, 2.9, bw, 0); box(.45, 8.8, 2.75, .1, 2.1, 2.9, bw, 0)
    box(-1.0, 8.8, 2.65, 3.2, 2.1, .1, mat('#9a6238', wood=True), 0); box(-1.0, 8.8, 5.6, 3.2, 2.1, .1, '#9fb6d6', 0)
    for i in range(14):
        ball(-2.0 + (i * 37 % 24) * .1, B_ - .005, 3.6 + (i * 53 % 19) * .1, .035, mat('#ffffff', emit=.2), (1, .2, 1), sub=2)
    box(-.35, B_ - .12, 4.0, 1.2, .24, .05, mat('#c98748', wood=True), .01)
    for i, c in enumerate(('#e8553c', '#f3b92e', '#4f8a5a', '#8a5fd0', '#e8553c')):
        box(-.8 + i * .09, B_ - .12, 4.05, .07, .18, .26 + .03 * (i % 2), c, .008)
    ball(-.1, B_ - .14, 4.19, .13, '#e8743c', sub=3)
    for s in (-1, 1):
        for i in range(4):
            cyl(-1.1 + s * (.56 + i * .065), WY + .4 + (i % 2) * .03, 3.0, .045, 2.12, mat('#f2b23c', .95), r2=.038)
    tube([(-2.05, WY + .41, 5.13), (-.15, WY + .41, 5.13)], .022, '#8a5a33')
    # Wohnzimmer: Streifentapete, Sofa, Stehlampe, Bild (wie sets/wohnzimmer.py)
    B2 = 10.6
    box(-1.0, B2 + .05, .3, 3.2, .1, 2.35, mat('#f3dfb4', .95), 0); box(-2.28, 9.1, .3, .06, 2.9, 2.35, mat('#ecd3a0', .95), 0); box(.45, 9.1, .3, .1, 2.9, 2.35, mat('#ecd3a0', .95), 0)
    for i in range(8):
        box(-2.1 + i * .36, B2 - .004, 1.1, .16, .01, 1.55, mat('#f7e9c8', .95), 0)
    box(-1.0, B2 - .01, .3, 3.2, .03, .8, mat('#9fd2bd', .9), 0); box(-1.0, 9.1, .2, 3.2, 2.9, .1, mat('#b97842', wood=True), 0); box(-1.0, 9.1, 2.6, 3.2, 2.9, .05, '#fbeed2', 0)
    sc, sc2 = mat('#3f8f88', .95, noise=.12, noise_scale=12), mat('#4da89f', .95)
    box(-1.35, 10.1, .4, 1.7, .8, .36, sc, .1); box(-1.35, 10.42, .7, 1.7, .26, .6, sc, .12)
    for s in (-1, 1):
        box(-1.35 + s * .84, 10.08, .4, .24, .84, .56, sc, .1); box(-1.35 + s * .38, 10.04, .74, .74, .66, .14, sc2, .06)
    box(-1.8, 10.2, .88, .36, .14, .34, mat('#ffb03a', .95), .06, 10); box(-.95, 10.2, .88, .36, .14, .34, mat('#f26a5a', .95), .06, -8)
    cyl(-.1, 10.1, .3, .16, .04, '#39415c'); cyl(-.1, 10.1, .3, .02, 1.5, '#39415c'); cyl(-.1, 10.1, 1.72, .24, .3, mat('#ffdf9a', .9, emit=.5 if TAG else 1.1), r2=.15)
    picture(-1.4, B2 - .02, 1.65, .8, .55, '#8fd0ff', '#ffe28a')
    for s in (-1, 1):
        for i in range(4):
            cyl(-1.1 + s * (.68 + i * .06), WY + .4 + (i % 2) * .03, .55, .042, 1.95, mat('#e2557a' if i % 2 else '#ee7590', .95), r2=.036)


def kasten40(x, y):
    """Der bissige rote Kasten: Pfosten, Messing-40, Schloss, sichtbare Feder unter dem Schlitz. Die gelbe Klappe kommt als 2D (Mitte (x, 4.57, 1.16), .34 x .13)."""
    R_, D_, MS, ST = mat('#d8432f', .4), mat('#a8301f', .45), mat('#e2ab3c', .28, .7), mat('#cfd6e2', .3, .7)
    box(x, y + .03, .0, .11, .11, .9, mat('#8a5a33', wood=True), .015); box(x, y + .03, .13, .2, .2, .06, '#6f6a78', .02)
    F = y - .135                                                             # Vorderseite
    box(x, y, .85, .40, .27, .235, R_, .025)                                 # unten bis zum Schlitz
    box(x, y, 1.225, .40, .27, .10, R_, .02)                                 # ueber dem Schlitz
    for s in (-1, 1):
        box(x + s * .18, y, 1.06, .04, .27, .19, R_, .008)
    box(x, y + .06, 1.07, .34, .14, .17, '#33141a', 0)                       # dunkler Schlund
    prism([(-.235, 0), (.235, 0), (.235, .03), (.13, .115), (-.13, .115), (-.235, .03)], .33, D_, (x, y - .005, 1.315), bevel=.012)
    box(x, F - .004, 1.075, .33, .02, .022, MS, .006); box(x, F - .004, 1.222, .33, .02, .022, MS, .006)      # Messingleisten um den Schlitz
    tube([(x - .15 + i / 60 * .3, F - .018 - .016 * math.cos(i / 60 * 6.283 * 9), 1.052 + .016 * math.sin(i / 60 * 6.283 * 9)) for i in range(61)], .0045, ST)   # Feder
    for s in (-1, 1):
        ball(x + s * .158, F - .012, 1.052, .016, MS, sub=2)
    box(x, F - .003, .865, .30, .012, .16, mat('#c23a28', .4), .01)          # Kastentuer
    text('40', x - .035, F - .016, .95, .155, MS, extrude=.007)
    cyl(x + .108, F - .014, 0, .024, .014, MS, rot=(90, 0, 0), seg=20, bevel=.003).location.z = .95   # Schloss
    box(x + .108, F - .023, .938, .006, .004, .02, '#33141a', 0)
    for zz in (.885, 1.0):
        cyl(x - .152, F - .008, zz, .008, .03, MS, seg=10)


def kasten_grau():
    """Baugleich, graublau, ohne Feder; um (0, 0), Vorderseite nach -y."""
    G_, D_ = mat('#7d93ad', .5), mat('#667c98', .5)
    box(0, .03, 0, .1, .1, .9, mat('#6f6a78', .7), .012)
    box(0, 0, .85, .40, .27, .475, G_, .025)
    prism([(-.235, 0), (.235, 0), (.235, .03), (.13, .115), (-.13, .115), (-.235, .03)], .33, D_, (0, -.005, 1.315), bevel=.012)
    box(0, -.138, 1.09, .33, .02, .14, mat('#93a9c2', .45), .012); box(0, -.152, 1.1, .1, .02, .022, mat('#d5dde8', .4), .006)
    box(0, -.137, .92, .2, .012, .13, mat('#f4efe0', .7), .008)


def reihenhaus(wand, dach, tuerf, laden, form):
    """Schmales Haus um x = 0 (3,2 m), Front y = 0 nach -y, Tuer links (x -.85), Vorgarten bis y -1.98."""
    w, d, h = 3.14, 4.2, 2.95 + .12 * (form % 3)
    wm, tr, hz = mat(wand, .9, noise=.06, noise_scale=2), mat('#fff4df', .6), mat(tuerf, .55)
    rh = 1.75 if form % 2 else 1.55
    box(0, d / 2, 0, w, d, h, wm, .02); box(0, d / 2, 0, w + .06, d + .06, .42, mat('#b99a86', .9, noise=.15, noise_scale=5), .02)
    prism([(-w / 2, 0), (w / 2, 0), (0, rh)], d, wm, (0, d / 2, h))
    rm = mat(dach, .85, noise=.22, noise_scale=8, bump=.4)
    a = math.atan2(rh, w / 2); L = math.hypot(w / 2, rh) + .16
    for s in (-1, 1):
        o = box(0, 0, 0, L, d + .5, .11, rm, .025); q = L / 2 - .02
        o.location = (s * math.cos(a) * q, d / 2, h + rh - math.sin(a) * q + .055); o.rotation_euler = (0, s * a, 0)
        o = box(0, 0, 0, L, .06, .15, tr, .015); o.location = (s * math.cos(a) * q, -.23, h + rh - math.sin(a) * q + .02); o.rotation_euler = (0, s * a, 0)
    box(0, d / 2, h + rh + .06, .2, d + .5, .1, rm, .03)
    box(0, -.02, h - .05, w + .02, .08, .12, tr, .015)
    # Tuer
    box(-.85, -.04, .14, 1.04, .12, 2.08, tr, .02); box(-.85, -.08, .15, .84, .08, 1.95, hz, .02); box(-.85, -.125, 1.3, .5, .03, .55, mat('#ffe2a0', .2, emit=.3), .02)
    box(-.85, -.125, .3, .56, .03, .75, mat(tint(tuerf, .85), .5), .02); ball(-.55, -.16, 1.08, .04, mat('#ffd23e', .3, .6), sub=3)
    box(-.85, -.3, 0, 1.2, .62, .15, '#d9b48c', .03)
    o = box(-.85, -.34, 2.34, 1.34, .72, .08, rm, .025); o.rotation_euler = (math.radians(12), 0, 0)
    for s in (-1, 1):
        tube([(-.85 + s * .56, 0, 1.98), (-.85 + s * .56, -.55, 2.28)], .025, tr)
    # Fenster unten und im Giebel
    window(.72, -.02, .98, 1.02, 1.2, glass='#7fbbe0')
    for s in (-1, 1):
        box(.72 + s * .74, -.05, .94, .36, .06, 1.27, mat(laden, .6), .015)
        for i in range(6):
            box(.72 + s * .74, -.085, 1.02 + i * .19, .26, .02, .12, mat(tint(laden, .85), .6), .006, seg=1)
    box(.72, -.26, .68, 1.05, .22, .19, mat('#b5653a', wood=True), .025); geranien(.24, 1.2, -.27, .9, 6, (('#ff7fa0', '#ffd23e', '#ffffff'), ('#f0405a', '#ffffff', '#ff8a3a'))[form % 2])
    gz = h + .28
    window(0, -.02, gz, .78, .8, glass='#7fbbe0')
    for s in (-1, 1):
        box(s * .58, -.05, gz - .03, .24, .06, .86, mat(laden, .6), .015)
    if form % 3 != 1:
        box(.8, d * .62, h + .5, .42, .42, 1.35, mat('#b5563c', noise=.2, noise_scale=8), .03); box(.8, d * .62, h + 1.85, .54, .54, .1, '#d8c5b0', .02)
    # Hausnummernschild (leer), Wandlaterne
    box(-.12, -.05, 1.62, .26, .03, .22, '#2f6fd6', .015)
    cyl(-.12, -.14, 2.0, .06, .2, mat('#ffe2a0', emit=.5 if TAG else 2.2), r2=.085, seg=16); cyl(-.12, -.14, 2.2, .11, .06, '#2f3550', r2=.02, seg=16)
    # Vorgarten
    box(0, -.98, -.02, w + .06, 1.96, .05, mat('#74bf47', .95, noise=.2, noise_scale=3), 0); lawn(-.3, -1.9, 1.5, -.1, 60)
    for i in range(4):
        box(-.85, -.75 - i * .4, .0, .86, .36, .06, mat(tint('#e0c7a2', (.93, 1)[i % 2]), .9), .03)
    flowers(-.25, -.45, 1.45, -.2, 14, h=.35, cols=('#ff6f91', '#ffd23e', '#ffffff', '#b06fe0'))
    f = form % 4
    if f == 0:
        o = mat('#fff4de', .7)
        for i in range(8):
            prism([(-.05, 0), (.05, 0), (.05, .55), (0, .61), (-.05, .55)], .03, o, (-.2 + i * .23, -1.9, .06), bevel=.005)
        for zz in (.2, .45):
            box(.6, -1.87, zz, 1.75, .03, .06, o, .006)
    elif f == 1:
        return made(hedge, -.05, -1.8, 1.4, -1.8, .55, .34, '#3f8a33')
    elif f == 2:
        for i in range(5):
            box(.03 + i * .33, -1.86, 0, .31, .2, .36, mat(tint('#c9a988', (.92, 1, 1.06)[i % 3]), .9, noise=.12), .03)
        box(.69, -1.86, .36, 1.72, .26, .05, '#e9d6b8', .02)
    else:
        return made(bush, .3, -1.55, .3, '#3f8a33') + made(bush, 1.15, -1.5, .26, '#4a9638')
    return []


_WAND = "box((HL + W0) / 2, WY + .15, 0, W0 - HL, .3, HH, WALL, 0)"
_FEN = "    window(x, WY - .02, z, w, h, glass='#7fbbe0')"
_ERS = [
    (_WAND, "familienwand()"),
    (_FEN, "    fensterloch(x, z, w, h, z < 2) if x < 0 else window(x, WY - .02, z, w, h, glass='#7fbbe0')"),
    ("    if w > 1:\n        box(x, WY - .26", "    if w > 1 and not (x < 0 and z < 2):\n        box(x, WY - .26"),
    ("box(DX + .85, WY - .04, 1.75, .28, .05, .24, '#2f6fd6', .02); text('7', DX + .85, WY - .08, 1.87, .19, '#ffffff')", "box(DX + .85, WY - .04, 1.75, .36, .05, .24, '#2f6fd6', .02); text('40', DX + .85, WY - .08, 1.87, .19, '#ffffff')"),
    # altes Rad, POST-Kasten weg
    ("bike(-1.75, 4.62)\n", ""),
    ("box(bx, 4.3, .14, .12, .12, .8, '#5a6078', .01)\nbox(bx, 4.28, .85, .52, .36, .66, mat('#ffcf1f', .45), .05); box(bx, 4.08, 1.32, .4, .03, .05, '#3a3f55', .01)\ntext('POST', bx, 4.09, 1.13, .15, '#2a2f4a')\n", ""),
    ("lamp_post(-4.5, 3.35, 4.2)", "lamp_post(-6.6, 3.35, 4.2, on=not TAG)"),
    ("cyl(-2.85, 3.3, .14, .035, 2.6, '#b9c0cf'); box(-2.85, 3.26, 2.45, .95, .04, .24, mat('#2f6fd6', .5), .02); text('Ahornweg', -2.85, 3.23, 2.57, .17, '#ffffff')",
     "cyl(-5.6, 3.3, .14, .035, 2.6, '#b9c0cf'); box(-5.6, 3.26, 2.45, .95, .04, .24, mat('#2f6fd6', .5), .02); text('Ahornweg', -5.6, 3.23, 2.57, .17, '#ffffff')"),
    ("tonne(5.35, 4.42, '#3f7fd1', 3); tonne(4.75, 4.42, '#4f9a45', -4)", "tonne(5.2, 4.42, '#3f7fd1', 3); tonne(4.6, 4.42, '#4f9a45', -4)"),
    # Strasse laenger
    ("box(0, .4, -.1, 120, 5.0, .1,", "box(-35, .4, -.1, 190, 5.0, .1,"),
    ("for i in range(-14, 15):                                  # Mittellinie", "for i in range(-24, 31):"),
    ("    while x < 16:                                         # Bordsteine und Rinne", "    while x < 30:"),
    ("    for i in range(-60, 60):\n", "    for i in range(-60, 116):\n"),
    ("paving(-7, 7, -5.2, -2.21, .14, .5, '#dcc3a0')", "paving(-8, 14, -5.2, -2.21, .14, .5, '#dcc3a0')"),
    ("paving(-13, 13, 3.01, 4.72, .14, .5, '#dcc3a0')", "paving(-13, 26, 3.01, 4.72, .14, .5, '#dcc3a0')"),
    # Zaun und Garten enden am ersten Reihenhaus, das Tor steht offen
    ("for x0, x1 in [(-2.9, .75), (2.45, 6.1)]:", "for x0, x1 in [(-2.45, .75), (2.45, 5.55)]:"),
    ("(.98 + i * .205, 5.0, .16), bevel=.006) for i in range(7)]", "(2.27, 5.12 + i * .205, .16), (0, 0, 90), bevel=.006) for i in range(7)]"),
    ("    box(1.6, 5.03, zz, 1.36, .035, .08, mat('#3f8f88'), .008)", "    box(2.24, 5.74, zz, .035, 1.36, .08, mat('#3f8f88'), .008)"),
    ("lawn(-2.9, 5.2, 6.2, 7.4, 150)", "lawn(-2.5, 5.2, 5.7, 7.4, 150)"),
    ("flowers(2.5, 5.3, 6.0, 5.8, 60,", "flowers(2.5, 5.3, 5.6, 5.8, 60,"),
    ("flowers(-2.8, 5.3, .8, 5.8, 60,", "flowers(-2.4, 5.3, .8, 5.8, 60,"),
    ("[(-2.2, .45), (-.1, .38), (2.95, .42), (5.3, .46)]", "[(-2.25, .3), (.12, .3), (2.95, .42), (5.2, .4)]"),
    ("NAH += made(hedge, -3.15, 5.2, -3.15, 9.5, 1.5, .6, '#3f8a33')\nNAH += made(hedge, 6.45, 5.2, 6.45, 9.5, 1.5, .6, '#3f8a33')\n", ""),
    # Tempo-30-Schild aus der Flucht der Kaesten nach links versetzt
    ("cyl(6.35, 3.3, .14, .035, 2.5, '#b9c0cf'); cyl(6.35, 3.25, 2.3, .33, .04, '#e2453a', rot=(90, 0, 0)); cyl(6.35, 3.22, 2.3, .26, .04, '#ffffff', rot=(90, 0, 0))", "cyl(-9.6, 3.3, .14, .035, 2.5, '#b9c0cf'); cyl(-9.6, 3.25, 2.3, .33, .04, '#e2453a', rot=(90, 0, 0)); cyl(-9.6, 3.22, 2.3, .26, .04, '#ffffff', rot=(90, 0, 0))"),
    ("text('30', 6.35, 3.19, 2.33, .27, '#2a2f4a')", "text('30', -9.6, 3.19, 2.33, .27, '#2a2f4a')"),
    # Torpfosten niedriger, damit man aus dem Garten darueber schauen kann
    ("box(x, 5.0, 0, .3, .32, 1.45, mat('#d9b48c', .9, noise=.08), .03)\n    box(x, 5.0, 1.45, .4, .42, .09, '#fff0d8', .02)\n    ball(x, 5.0, 1.63, .12, '#fff0d8')", "box(x, 5.0, 0, .3, .32, 1.0, mat('#d9b48c', .9, noise=.08), .03)\n    box(x, 5.0, 1.0, .4, .42, .08, '#fff0d8', .02)\n    ball(x, 5.0, 1.16, .11, '#fff0d8')"),
    # Nachbarn: links einer rueckt fuer die Garage, rechts kommen die Reihenhaeuser
    ("nachbar(-7.6, 6.2, '#f7a48c', '#a9483a', '#fff0d8')\nnachbar(11.2, 6.4, '#9fd2c0', '#d1573a', '#fff0d8')\nnachbar(-17, 7, '#ffe09a', '#cf5638', '#3f7fd1')\nlawn(-12, 5.2, -3.4, 8.0, 60); lawn(6.7, 5.2, 14, 8.0, 60)",
     "nachbar(-9.1, 6.2, '#f7a48c', '#a9483a', '#fff0d8')\nnachbar(-18, 7, '#ffe09a', '#cf5638', '#3f7fd1')\nnachbar(-27, 6.6, '#9fd2c0', '#d1573a', '#fff0d8')\nlawn(-14, 5.2, -5.4, 8.0, 60)"),
    ("NAH += made(hedge, -12.5, 5.2, -8.4, 5.2, .95, .6, '#3f8a33'); NAH += made(hedge, -6.7, 5.2, -3.5, 5.2, .95, .6, '#3f8a33')\nNAH += made(hedge, 6.8, 5.2, 14, 5.2, .95, .6, '#3f8a33')\nflowers(-6.6, 4.76, -3.5, 4.86, 30, h=.2); flowers(6.8, 4.76, 11, 4.86, 30, h=.2)",
     "NAH += made(hedge, -14, 5.2, -9.9, 5.2, .95, .6, '#3f8a33'); NAH += made(hedge, -8.2, 5.2, -5.6, 5.2, .95, .6, '#3f8a33')\nflowers(-8, 4.76, -5.4, 4.86, 24, h=.2)"),
    ("[(-3.9, 10.5, 6.0, 1.35), (7.0, 11, 6.2, 1.3), (-12.6, 10, 6.4, 1.5), (16, 9, 6, 1.5)]", "[(-4.6, 13.6, 6.4, 1.5), (-13.8, 10, 6.4, 1.5), (13, 15.5, 6.2, 1.7), (22, 16.5, 6, 1.8), (45, 15, 6.2, 1.8)]"),
    ("SCH = made(tree, -7.4, -9.2, 6.4, '#4f9e35', s=1.7)", "SCH = []"),
]
exec(compile(quelle('strasse', _ERS, bis="EX = -.15\n"), 'strasse.py', 'exec'), globals())
from bl import *                                                             # strasse.py hat reset() gerufen, die Namen bleiben
window = bl.window
EX = -.15

# ---------- Kaesten ----------
print('BASIS %.0f s' % (time.time() - _t0), len(bpy.data.objects), flush=True)
kasten40(.55, 4.72)
RK = [(5.8 + 3.2 * i, 4.72) for i in range(16)]                              # 39 bis 24
GK = [(.4 + 3.2 * i, -5.05) for i in range(19)]                              # 1, dann weiter nach +x


def _neu(fn):
    a = set(bpy.data.objects); r = fn(); return [o for o in bpy.data.objects if o not in a], r


_KG, _ = _neu(kasten_grau); _KG = verschmelzen(_KG)
for x, y in RK:
    kopie(_KG, x, y)

# ---------- Reihenhaeuser ----------
_FARBEN = [('#ffd9a0', '#b5533a', '#2f9f97', '#3f8f88'), ('#bfe0d8', '#c65a3a', '#e8553c', '#fff0d8'), ('#f7b8a0', '#a9483a', '#3f7fd1', '#fff0d8'), ('#fff0c9', '#cf5638', '#4f8a5a', '#4a78b8'),
           ('#cfe3b4', '#a9483a', '#d9482f', '#fff0d8'), ('#a8cfe6', '#c65a3a', '#f3b92e', '#fff0d8'), ('#ffc98f', '#8f4a3f', '#8a5fd0', '#3f8f88'), ('#efd0e0', '#b5533a', '#3f8f88', '#7a5a9a')]
_GLAS = mat('#7fbbe0', .12, emit=.22)
_AN = mat('#ffd98a', emit=1.3)
_TYP = []
for i, f in enumerate(_FARBEN):
    objs, laub = _neu(lambda: reihenhaus(*f, i))
    if laub:
        objs += _neu(lambda: leafify(laub, .1, 1.6))[0]
    _TYP.append(verschmelzen(objs, (_GLAS,)))
ANFENSTER = () if TAG else (3, 9, 14, 20, 26, 31) if VIEW == 'b' else (0, 2, 3, 5, 8, 9, 11, 14, 18, 20, 21, 24, 26, 28, 31)


def _haus(i, k, x, y, **a):
    N = kopie(_TYP[k], x, y, **a)
    if i in ANFENSTER:
        for o in N:
            if o.type == 'MESH' and o.data.materials and o.data.materials[0] == _GLAS:
                o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = _AN
    return N


for i in range(16):
    _haus(i, (i * 5 + 1) % 8, 7.45 + 3.2 * i, 6.7 + (0, .12, .05)[i % 3])
_G0 = set(bpy.data.objects)
for x, y in GK:
    kopie(_KG, x, y, 0, 180)
for i in range(1, 19):
    _haus(16 + i, (i * 3 + 2) % 8, .4 + 3.2 * i + 1.65, -9.6 - (0, .12, .05)[i % 3], rot=180, sx=-1)
for objs in [_KG] + _TYP:
    for o in objs:
        bpy.data.objects.remove(o)


# ---------- Gegenseite: Haus Nummer 1 (weiss, Jule), links davon grosse Haeuser ----------
def _gross(w, wall, roof, sh, h=5.6):
    house(0, 3, w, 6, h, wall, roof, 0, 2, 3, True, sh)
    for f in range(2):
        for c in range(3):
            if f or c != 1:
                xx = (c - 1) * w / 3
                box(xx, -.22, f * h / 2 + h / 2 * .32 - .3, .95, .2, .18, mat('#b5653a', wood=True), .03)
                geranien(xx - .42, xx + .42, -.22, f * h / 2 + h / 2 * .32 - .1, 6, ('#ff7fa0', '#ffd23e', '#ffffff'))


for x, w, a in ((-.6, 6.6, ('#eef2ee', '#c2503c', '#3f6f9a')), (-10.2, 6.6, ('#bfe0a0', '#c65a3a', '#fff0d8')), (-19.4, 6.6, ('#ffd9a0', '#a9483a', '#3f7fd1')), (-28.5, 6.6, ('#f7b0a0', '#a9483a', '#fff0d8'))):
    objs, _ = _neu(lambda: _gross(w, *a)); objs = verschmelzen(objs); kopie(objs, x, -9.6, 0, 180)
    for o in objs:
        bpy.data.objects.remove(o)
lawn(-14, -9.4, 3.4, -5.3, 55); lawn(3.4, -7.7, 22, -5.3, 40)
for i in range(1, 19):                                                       # Wege der Reihenhaeuser bis zum Gehweg
    for j in range(4):
        box(.4 + 3.2 * i + .8, -5.45 - j * .56, 0, .86, .5, .03, mat(tint('#e0c7a2', (.93, 1)[j % 2]), .9), .03)
for i in range(8):                                                           # Weg zu Jules Tuer
    box(-.6, -5.45 - i * .52, 0, 1.0, .46, .03, mat(tint('#e0c7a2', (.93, 1)[i % 2]), .9), .03)
flowers(-3.9, -9.3, -1.3, -8.9, 40, h=.4); flowers(.2, -9.3, 2.6, -8.9, 40, h=.4)
_L = made(hedge, -3.9, -5.55, -1.5, -5.55, .8, .5, '#4a9a3c') + made(hedge, 1.0, -5.55, 3.1, -5.55, .8, .5, '#4a9a3c') + made(hedge, -13.6, -5.6, -5.2, -5.6, .95, .6, '#4a9a3c')
leafify(_L, .1, 1.8)
_L = []
for x, y, h, s in ((-5.4, -11.6, 6.2, 1.6), (-15, -11.5, 6.4, 1.6), (3.4, -16.2, 6.4, 1.7), (15, -17, 6.2, 1.7), (28, -17, 6.4, 1.8), (41, -17, 6.2, 1.8), (-24, -12, 6.4, 1.7), (-34, 6, 7, 2), (-35, -7, 7, 2.2), (63.5, 9.6, 6.5, 2.0), (63.5, -9.2, 6.5, 2.0)):
    _L += made(tree, x, y, h, '#4f9e35', s=s)
leafify(_L, .19, 1.6)
for x in range(-30, 64, 8):
    made(tree, x, -24, 7, '#458f33', s=2)
for x in range(36, 66, 7):
    made(tree, x, 20, 7, '#458f33', s=1.9)
_GEG = [o for o in bpy.data.objects if o not in _G0]
for x0, x1, y, w in ((26, 62, 3.86, 1.72), (14, 62, -3.7, 3.0), (-60, -13, 3.86, 1.72), (-60, -8, -3.7, 3.0)):          # Gehwege in der Ferne
    box((x0 + x1) / 2, y, .05, x1 - x0, w, .09, mat('#dcc3a0', .9, noise=.12, noise_scale=3), .01)
for x0, x1 in ((30, 62), (-60, -16)):
    for y in (-2.13, 2.93):
        box((x0 + x1) / 2, y, -.05, x1 - x0, .16, .19, '#c3c1c4', .02)
for ang, w, h, c in [(-90, 60, 19, '#86c069'), (-62, 58, 18, '#92c871'), (-118, 58, 18, '#7ab765'), (0, 60, 15, '#86c069'), (-30, 58, 18, '#92c871'), (180, 60, 17, '#86c069'), (-150, 58, 18, '#92c871'), (15, 50, 16, '#7ab765')]:
    hill(ang, 135, w, h, c, lump=.2)

# ---------- Garage mit Flachdach ----------
_GW = mat('#ffe0a8', .9, noise=.06, noise_scale=2)
box(-3.92, 8.65, 0, 2.5, 4.5, 2.36, _GW, .02); box(-3.92, 8.65, 0, 2.56, 4.56, .3, mat('#c98a5c', .9, noise=.12, noise_scale=5), .02)
box(-3.9, 8.65, 2.34, 2.66, 4.7, .16, mat('#8d93a6', .9, noise=.14, noise_scale=6), .02)
for s in (-1, 1):
    box(-3.9 + s * 1.31, 8.65, 2.4, .1, 4.72, .16, mat('#fff0d8', .7), .02)
box(-3.9, 6.33, 2.32, 2.7, .1, .22, mat('#fff0d8', .7), .02)
box(-3.92, 6.38, .02, 2.06, .08, 2.06, mat('#fff4df', .6), .02)
for i in range(6):
    box(-3.92, 6.35, .06 + i * .325, 1.92, .08, .31, mat('#3f8f88', .55), .03)
box(-3.92, 6.29, .72, .3, .04, .05, mat('#e2ab3c', .3, .6), .01)
for i in range(4):
    for s in (-1, 1):
        box(-3.92 + s * .66, 4.98 + i * .4, 0, .9, .37, .05, mat(tint('#d0b894', (.93, 1)[(i + s) % 2]), .9), .03)
tube([(-2.72, 6.32, .05), (-2.72, 6.32, 2.4)], .04, mat('#a8653f', .4, .3))
_o = cyl(-4.75, 6.05, 0, .19, .32, '#e07a3f', r2=.24, bevel=.015); ball(-4.75, 6.05, .62, .32, mat('#4f9f3c', .9, noise=.35, noise_scale=5, bump=.6), lumpy=.18)

# ---------- Ampel: Kopf schaut nach links vorn ----------
AMPEL = {'pos': (3.0, 3.2), 'rot': (2.905, 3.075, 1.82), 'gruen': (2.905, 3.075, 1.56), 'blick': -128}
cyl(3.0, 3.2, .14, .045, 1.95, '#4a5068'); cyl(3.0, 3.2, .14, .09, .1, '#4a5068', r2=.06)
_a = -38
box(2.96, 3.15, 1.42, .3, .2, .56, mat('#2f3550', .5), .04, _a)
for zz, c in ((1.82, '#7a2a2a'), (1.56, '#24503a')):
    _o = cyl(2.90, 3.07, 0, .095, .03, mat(c, .35), rot=(90, 0, _a), seg=28); _o.location.z = zz
    _o = box(2.885, 3.045, zz + .085, .24, .12, .025, mat('#2f3550', .5), .01, _a)
box(2.97, 3.13, .98, .11, .08, .17, mat('#ffcf1f', .45), .02, _a); ball(2.945, 3.095, 1.07, .022, '#d8432f', sub=3)

# ---------- Laternen, Kirchturm ----------
for x, y in ((13.4, 3.35), (21.4, 3.35), (34.2, 3.35), (47, 3.35), (6.9, -2.6), (18.1, -2.6), (31, -2.6), (44, -2.6)):
    lamp_post(x, y, 4.2, on=not TAG)
TX, TY, TS, TR = 66.0, -1.5, 1.55, -90                                         # am Ende der Strasse, genau in der Flucht: so sieht man die Uhr ueber den Daechern von ueberall
box(68, -.6, -.05, 16, 26, .12, mat('#d8bf9c', .95, noise=.15, noise_scale=2), .02)          # Kirchplatz
_wm = mat('#fbe3b8', .9, noise=.1, noise_scale=1.5)
box(75.5, TY, 0, 13, 9, 7.5, _wm, .04); prism([(-5.1, 0), (5.1, 0), (0, 5.2)], 13.6, mat('#c65a3a', .85, noise=.2, noise_scale=3), (75.5, TY, 7.5), (0, 0, 90))
_T = turm(TX, TY, TS, TR)
for o in list(_T):
    if o.type == 'MESH' and abs(o.location.y + 2.4) < .004 and 9.05 < o.location.z < 9.5 and (abs(o.location.x - .01) < .003 or abs(o.location.x - .2) < .003):
        bpy.data.objects.remove(o)                                           # Zeiger weg, sie kommen als 2D
_r = math.radians(TR)
UHR = {'pos': (round(TX + math.sin(_r) * 2.44 * TS, 3), round(TY - math.cos(_r) * 2.44 * TS, 3), round(9.15 * TS, 3)), 'r': .92 * TS, 'blick': TR - 90}

# ---------- Licht ----------
sonnen_weg()
_co = bpy.data.collections.new('gegenseite'); bpy.context.scene.collection.children.link(_co)
bpy.context.view_layer.update()
for o in _GEG:
    if o.type in ('MESH', 'CURVE') and o.matrix_world.translation.y < -4.9:
        _co.objects.link(o); o.visible_shadow = o.visible_diffuse = False


def gegensonne(k, c):
    d = bpy.data.lights.new('gegensonne', 'SUN'); d.energy, d.angle, d.color = k, .03, rgb(c)[:3]
    o = bpy.data.objects.new('gegensonne', d); o.rotation_euler = (math.radians(-50), 0, math.radians(25)); bpy.context.scene.collection.objects.link(o)
    o.light_linking.receiver_collection = _co


def glas(c, e):
    for k, m in bl._mats.items():
        if len(k) == 10 and k[0] in ('#bfe6ff', '#7fbbe0', '#d6f0ff', '#8fc8ea', '#8fc4e6') and k[3]:
            b = m.node_tree.nodes.get('Principled BSDF'); q = c if k[0] != '#d6f0ff' else tint(c, 1.35)
            b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb(q); b.inputs['Emission Strength'].default_value = e


if TAG:
    light_day(sun=(50, 0, -38), power=3.4, sky='#5db4f5', sky2='#cfeaff', ambient=.68, soft=1.5)
    gegensonne(3.2, '#fff0d2')
elif VIEW == 'b':                                                            # Morgen kurz vor sechs: Horizont hinten rechts (+x) orange, sonst blau
    himmel([(0, '#ffb273'), (.05, '#ffc08e'), (.16, '#c3a4d6'), (.4, '#6f8fe0'), (.8, '#4a68c4')], .72)
    bl._sun((52, 0, -36), 1.15, '#b9c8ff', 4)
    bl._sun((0, 80, 12), 1.5, '#ffa060', 3)
    gegensonne(1.05, '#b9c8ff'); glas('#4a64ac', .2)
else:                                                                        # Abendrot: Sonne tief von links (-x), Turm und Giebel leuchten
    himmel([(0, '#ffb45e'), (.06, '#ff9f6a'), (.2, '#f58fa0'), (.45, '#a88fd8'), (.85, '#6f86d8')], .66)
    bl._sun((0, -74, 24), 2.9, '#ff9e58', 2.5)
    bl._sun((52, 0, -36), .95, '#ffc9b4', 4)
    gegensonne(1.5, '#ffb894'); glas('#e0a08c', .35)
for x, z, k in ((-1.0, 5.5, (16, 1.6, 5)[('a', 'b', 'c').index(VIEW)]), (-1.0, 2.5, (16, 11, 12)[('a', 'b', 'c').index(VIEW)])):          # Licht in den beiden offenen Zimmern
    area(x, 8.7, z, 1.2, k, ('#fff0d8' if TAG else '#ffcf8a') if z < 3 or TAG else '#a8bcff')
if not TAG:
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type in ('POINT', 'AREA') and o.location.y > 7 and o.location.x > 1]:
        bpy.data.objects.remove(o)                                           # Opas Zimmer schlaeft
    for x, y in ((-6.6, 3.35), (13.4, 3.35), (6.9, -2.6), (21.4, 3.35), (18.1, -2.6)):
        point(x, y, 4.1, 60 if VIEW == 'b' else 30, '#ffd08a', .2)

print('BAUZEIT %.0f' % (time.time() - _t0), 'DREIECKE', sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons) if '--zahl' in sys.argv else '-', 'UHR', UHR, flush=True)
camera((-4.5, 3.9, 1.5), (8, 3.9, 1.3), 28)
render(NAME, VIEW, {'kasten40': (.35, 4.05, .14), 'tor': (1.6, 4.4, .14), 'rad': (-1.45, 4.55, .14), 'fleck': (-.45, 4.15, .14), 'tonne': (4.2, 3.95, .14), 'ampel': (2.4, 3.3, .14), 'garage': (-3.9, 7.0, 2.5),
                    'nummer1': (.4, -4.4, .14), 'kasten1': (5.6, 4.05, .14), 'kasten2': (8.8, 4.05, .14), 'dufenster': (-1.1, 7.95, 2.75), 'uhr': UHR['pos']}, exposure=EX)
