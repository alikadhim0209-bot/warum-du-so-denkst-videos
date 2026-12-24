"""Muellauto (Folge 4, Kapitel papier). Ansicht innen: Laderaum voller Altpapier, Ansicht aussen: Auto mit offener Klappe bei (0,0), Heck
zeigt nach -x, ruhige Strasse mit freier Flaeche bis x=-22; aussen_zu: dasselbe mit geschlossener Klappe.

Masse innen (Boden des Laderaums z=0): x -2.6..2.6, Rueckwand y=1.1, vorn offen (Kamera y -1.2..-3), Decke 2.3.
Zeitungsberg, Mulde um (0,.25): Oberflaeche z=.55 fuer x -1.35..1.05, y -.35..0.6; vorn faellt der Berg ab.
Petersen liegt mit dem Kopf bei x=-1.0 nach rechts, DU sitzt bei (.75,.1). Links Arbeitslaempchen (-1.95,.75,1.62),
rechts ueber der Heckklappe Nachthimmel. gegenseite() baut die zweite Laengswand fuer Blicke nach -y (Kamera y > -1.05).
"""
from bl import *
import bl
from mathutils import Matrix
from muellauto_bau import muellauto, berg, buendel, blatt, streifen, profil, INNEN, ORANGE, ORANGE2, CREME, DUNKEL

ST = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (v - a) / (b - a))))


def hoehe(x, y):
    """Oberflaeche des Zeitungsbergs."""
    h = .55
    h += .66 * ST(1.25, 2.2, -x) + .6 * ST(1.0, 2.1, x)          # Waelle links und rechts
    h += .3 * ST(.6, 1.0, y) + .05 * math.sin(x * 2.3 + 1) * ST(.6, 1, y)                                   # Wall an der Rueckwand
    h -= .62 * ST(.3, 1.7, -y)                                    # vorn abfallend
    return h


def wand(y, vorn=1):
    """Laengswand mit Rippen und Latten; vorn=1: Seite nach -y sichtbar, -1: nach +y."""
    L = []
    s = -vorn
    L.append(box(0, y - s * .1, 0, 5.4, .2, 2.4, mat(INNEN, .85, noise=.07, noise_scale=1.4), 0))
    for x in (-2.0, 2.0):
        L.append(box(x, y + s * .025, 0, .1, .07, 2.3, mat('#6f8592', .7), .02))
    L.append(box(0, y + s * .031, 2.02, 5.2, .075, .09, mat('#6f8592', .7), .02))
    L.append(box(0, y + s * .036, 1.02, 5.2, .08, .13, mat('#c98a4f', .7, wood=True), .015))
    for x in (-2.0, -.67, .67, 2.0):
        L.append(ball(x, y + s * .078, 1.085, .016, mat('#dfe3ea', .3, .6), sub=2))
    return L


def gegenseite():
    """Vordere Laengswand fuer Gegenrichtungen; aendert Licht und Schatten nicht."""
    L = wand(-1.15, -1)
    for o in L:
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return L


def laterne(x, y, z):
    """Arbeitslaempchen im Drahtkorb, haengt an Haken und Kabel."""
    d, g = mat(DUNKEL, .5), mat('#e9b23a', .4)
    tube([(x, y, 2.3), (x + .02, y, z + .34), (x, y, z + .27)], .012, d)
    cyl(x, y, z + .13, .055, .15, g, r2=.04, bevel=.012)
    cyl(x, y, z + .11, .1, .035, g, bevel=.01)
    ball(x, y, z, .075, mat('#ffdc93', emit=7), scale=(1, 1, 1.25), sub=3)
    for i in range(6):
        a = i * math.pi / 3
        tube([(x + math.cos(a) * q, y + math.sin(a) * q, z + h) for q, h in ((.09, .12), (.115, .02), (.1, -.08), (.03, -.135))], .006, d)
    tube([(x + math.cos(i * .4) * .115, y + math.sin(i * .4) * .115, z + .01) for i in range(16)], .006, d, True)


def innen():
    reset(41)
    bl._world('#1d2a5e', '#3a4c92', 1.0)
    # Huelle
    wand(1.1)
    box(0, -.75, 2.3, 5.4, 3.9, .1, mat('#90a4ae', .85), 0)
    for x in (-2.0, -.67, .67, 2.0):
        box(x, -.75, 2.24, .1, 3.7, .08, mat('#6f8592', .7), .02)
    box(0, -.75, -.1, 5.4, 3.9, .1, '#5a5666', 0)
    # Stirnwand links: Holzbohlen, Haken mit Kalles Sachen
    box(-2.7, -.75, 0, .2, 3.9, 2.4, mat('#7a8f9b', .85, noise=.07), 0)
    for i in range(6):
        box(-2.575, -.75, .5 + i * .3, .05, 3.7, .27, mat(('#c98a4f', '#bd7d44', '#d0935a')[i % 3], .7, wood=True), .02)
    # Heckklappe rechts (halb zu), darueber Nacht
    box(2.7, -.75, 0, .2, 3.9, 1.42, mat(ORANGE, .5), .04)
    streifen(2.585, -.35, 1.12, 2.7, .2, 13, 'y', .03)
    box(2.68, 1.05, 0, .24, .2, 2.4, mat(ORANGE2, .5), .04)
    bm_ = mat('#fff3cf', emit=1.6)
    ball(6.4, .55, 2.45, .3, bm_, sub=3)                                              # Mond
    for i in range(26):
        ball(8, random.uniform(-7, 3), random.uniform(1.6, 4.2), random.uniform(.012, .026), bm_, sub=1)
    # Papier
    frei = lambda x, y: (-1.55 < x < 1.4 and -1.0 < y < .8) or y < -1.9 or (abs(x) < 1.3 and y > .7)
    berg(-2.6, 2.6, -2.6, 1.1, hoehe, n=46, lose=40, frei=frei, glatt=lambda x, y: -1.6 < x < 1.45 and -1.05 < y < .78, res=70)
    for x, y, z, r, so in ((-2.25, .72, 1.12, 8, 1), (-2.2, .74, 1.38, -12, 0), (-1.62, .8, .86, 78, 3), (2.2, .72, .98, -8, 3), (2.18, .76, 1.27, 14, 2), (1.6, .82, .82, 95, 1)):
        buendel(x, y, z, r, (random.uniform(-4, 4), random.uniform(-4, 4)), so)
    # Kleinkram, bewusst ausserhalb der Koepfe
    laterne(-1.95, .75, 1.72)
    tube([(-1.95, .75, 2.22), (-1.2, 1.02, 2.2), (0, 1.02, 2.21), (1.4, 1.02, 2.19), (2.5, 1.0, 2.21)], .012, DUNKEL)
    # rechts: Besen in Klemmen, ausserhalb der Koepfe
    tube([(1.98, 1.02, .9), (2.06, 1.02, 2.0)], .018, mat('#d0935a', .7, wood=True))
    box(1.97, 1.02, .8, .1, .07, .3, mat('#e9b23a', .9), .03)
    # Licht: warm vom Laempchen, weiches Fuelllicht von vorn oben, kuehler Schein von hinten rechts
    point(-1.95, .6, 1.6, 46, '#ffb45c', .12)
    area(-.6, -1.2, 2.2, 1.8, 62, '#ffd2a0', (18, 0, 0))
    area(.2, -2.5, 1.7, 1.6, 30, '#ffdcb0', (68, 0, 0))
    area(2.45, -.2, 2.0, .8, 10, '#8fb0ff', (0, 62, 0))
    camera((0, -3.0, 1.42), (0, .5, .98), 26)
    render('muellauto', 'innen', {'mitte': (0, .25, .55), 'petersen': (-1.0, .25, .55), 'du': (.75, .1, .55), 'links': (-1.6, .1, .7), 'rechts': (1.5, .1, .7), 'lampe': (-1.95, .75, 1.72)})


def aussen(klappe=1, view='aussen'):
    """Ruhiger Platz: Auto bei (0,0), Heck nach links; freie Flaeche bis x=-22, Rueckseite Mauer mit Haeusern dahinter."""
    reset(42)
    bl.light_day(sun=(50, 0, -32), power=2.5, sky='#33427e', sky2='#6478b0', ambient=.85, warm='#ffe9cc', soft=6)
    box(-6, 2, -.12, 70, 34, .1, mat('#6f7899', .9), 0)
    box(-6, -1.2, -.02, 70, 8.6, .02, mat('#7c86a8', .9, noise=.08, noise_scale=.8), 0)
    box(-6, 3.2, 0, 70, .22, .1, '#a9b0c6', .03)
    box(-6, 5.0, -.02, 70, 3.4, .1, mat('#8f97b2', .9, noise=.08), 0)
    box(-6, 6.6, 0, 70, .3, 1.15, mat('#7a6f94', .9, noise=.08), .03)
    box(-6, 6.6, 1.15, 70, .42, .1, '#a79fbd', .03)
    for i, (hx, c, d) in enumerate(((-26, '#c9a27e', '#7d4a4a'), (-18.6, '#a9b98f', '#5a4f78'), (-11.2, '#d2b083', '#84504a'), (-3.8, '#9fb2c4', '#5a4f78'), (3.6, '#cf9f8a', '#7d4a4a'), (11, '#b9b487', '#5a4f78'))):
        house(hx, 11.6, 5.8, 5, 4.9, wall=c, roof=d, lit=.35, door=False)
    for bx in (-22.3, -14.9, -7.5, -.1, 7.3):
        bush(bx, 7.4, .9, '#4c7f55', 3)
    muellauto(0, 0, 0, klappe)
    if klappe:
        camera((-9.6, -5.6, 2.1), (-1.6, .3, 1.55), 32)
    else:
        camera((-1.0, -9.4, 1.9), (0, .3, 1.5), 34)
    render('muellauto', view, {'seite': (0, -1.8, 0), 'heck': (-5.0, -.4, 0), 'mitte': (-3, -2, 0), 'platz': (-13, 0, 0)})


if __name__ == '__main__':
    v = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
    if v in (None, 'innen'):
        innen()
    if v in (None, 'aussen'):
        aussen()
    if v in (None, 'aussen_zu'):                           # nur zum Pruefen: Klappe zu, von der Seite
        aussen(0, 'aussen_zu')
