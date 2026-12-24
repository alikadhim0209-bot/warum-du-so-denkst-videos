"""Flur der Familie (Folge 6). Umbau von sets/treppe.py (bleibt unveraendert).
Neu: Haustuer (-3.15, 1.2) mit glatt schwarzem Fensterchen, Messingschloss mit leerem Anzeigefenster (Gruen und Rot kommen mit dem Requisit e6_schloss am Anker 'schloss'),
Schliessblech im Rahmen, Steckdose ueber dem Schuhregal, Regal leer und breit genug fuer fuenf Paar (paar1..paar5), kein Tuerschild oben.
Ansichten: a Abend, Tuer zu; o Nacht, Tuer steht offen (Band links), draussen Vorgarten, Zaun, Strasse mit Laterne (Boden draussen z -.30)."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e6_haus_bau as H6
from e6_g2hilfe import quelle, ansichten, licht_egal

HX, TX0, TX1, TH = -3.15, -3.63, -2.67, 2.15
RX, RW = -1.72, 1.5                                       # Schuhregal: Mitte, Breite
SCHWARZ = '#0b0a14'
_mitte = lambda a, b: (a, b)


def wand():
    for a, b, z0, z1 in ((-4.4, TX0, 0, H), (TX1, 4.4, 0, H), (TX0, TX1, TH, H)):
        box((a + b) / 2, B + .1, z0, b - a, .2, z1 - z0, wall, 0)


def streifen():
    L = []
    for i in range(int(W / .36) + 1):
        a = -W / 2 + i * .36
        L.append((a, 1.02 if a > TX1 - .02 or a + .16 < TX0 else 2.2, a + .16, H))
    quads(L, B - .003, mat('#f6c57c', noise=.04), 'wall')


def sockel():
    for a, b in ((-4.2, HX - .57), (HX + .57, SX)):
        box((a + b) / 2, B - .015, 0, b - a, .03, 1.0, low, 0)
        box((a + b) / 2, B - .035, 1.0, b - a, .07, .07, tr, .015)
        box((a + b) / 2, B - .035, 0, b - a, .07, .15, tr, .015)


def schloss(x, y, z):
    """Messingschloss innen, Mitte (x, z), Vorderseite bei y - .045. Anzeigefenster leer (dunkel), Riegel eingezogen."""
    me, hell, dk = mat('#e2ab3c', .3, .55, noise=.06, noise_scale=18), mat('#f3cd6a', .32, .4), mat('#2b2140', .6)
    box(x - .015, y - .015, z - .162, .262, .03, .324, me, .022)
    box(x - .022, y - .032, z + .036, .182, .012, .092, hell, .01)
    box(x - .022, y - .037, z + .044, .164, .012, .076, dk, .006)
    o = cyl(x - .019, y - .04, z - .052 - .0125, .056, .025, hell, rot=(90, 0, 0), bevel=.006)
    o.location.z = z - .052
    o = cyl(x - .019, y - .055, z - .04, .0135, .006, dk, rot=(90, 0, 0), seg=20); o.location.z = z - .042
    box(x - .019, y - .055, z - .084, .013, .006, .04, dk, .002)
    for sx in (-.137, .107):
        for sz in (-.135, .135):
            ball(x + sx * .9 - .0, y - .031, z + sz, .009, mat('#b9851f', .35, .5), scale=(1, .5, 1), sub=2)


def riegel(x, y, z):
    st = mat('#c3cad8', .25, .6)
    box(x + .125, y - .018, z - .036, .035, .022, .072, st, .006)


def blech():
    """Schliessblech im Rahmen, rechts vom Schloss."""
    me, st = mat('#e2ab3c', .3, .55), mat('#2b2140', .7)
    box(-2.612, 1.085, 1.05 - .1, .085, .05, .2, me, .012); box(-2.622, 1.056, 1.05 - .042, .05, .012, .084, st, .004)
    for q in (-.08, .08):
        ball(-2.612, 1.058, 1.05 + q, .008, mat('#b9851f', .35, .5), scale=(1, .5, 1), sub=2)


def tuerblatt():
    """Band bei x 0, Blatt nach +x (.96), Innenseite -y (Flaeche y -.035)."""
    c, c2 = mat('#d9482f', .5), mat('#e8674a', .5)
    box(.48, 0, .012, .95, .07, 2.12, c, .016)
    for s in (-1, 1):
        box(.48, s * .042, .22, .62, .02, .58, c2, .014)
        box(.48, s * .05, 1.34, .52, .035, .6, mat('#fff0d8', .5), .018)
        box(.48, s * .064, 1.385, .43, .016, .51, mat(SCHWARZ, 1), 0)
        box(.48, s * .072, 1.385, .03, .016, .51, mat('#fff0d8', .5), .004); box(.48, s * .072, 1.62, .43, .016, .03, mat('#fff0d8', .5), .004)
        box(.40, s * .045, .9, .28, .02, .06, mat('#e2ab3c', .3, .6), .008)
    ball(.10, -.0, 1.05, .001, c2, sub=1)


def haustuer(offen):
    for x in (HX - .53, HX + .53):
        box(x, B - .02, 0, .1, .12, 2.26, tr, .02)
    box(HX, B - .02, 2.15, 1.16, .12, .12, tr, .02)
    box(HX, B + .1, -.02, .96, .3, .028, mat('#a8683a', .5, wood=True), .006)
    for x in (TX0 + .012, TX1 - .012):
        box(x, B + .11, 0, .024, .2, TH, tr, .004)
    place(tuerblatt, TX0, B - .07 if not offen else B - .05, 0, -84 if offen else 0)
    if offen:
        place(lambda: (schloss(.81, -.036, 1.05), riegel(.81, -.036, 1.05)), TX0, B - .05, 0, -84)
    else:
        schloss(-2.82, B - .105, 1.05); riegel(-2.82, B - .105, 1.05)
    blech()


def schuhregal():
    """Leeres Regal: Brett z .13 fuer die Schuhe (vier bis fuenf Paar nebeneinander), Deckbrett z .47."""
    st_ = mat('#c98746', .45, wood=True)
    box(RX, B - .22, .43, RW, .37, .045, st_, .015); box(RX, B - .22, .1, RW - .06, .34, .03, st_, .01)
    for x in (RX - RW / 2 + .04, RX + RW / 2 - .04):
        box(x, B - .22, 0, .05, .35, .44, st_, .01)
    box(RX - .48, B - .22, .475, .42, .31, .06, mat('#ff8a5a', .95), .028)
    # Steckdose
    x, z, w = -1.75, .62, mat('#fffaf0', .4)
    box(x, B - .037, z - .055, .11, .02, .11, w, .014)
    o = cyl(x, B - .046, z, .036, .012, mat('#e8e2d2', .5), rot=(90, 0, 0), bevel=.003); o.location.z = z
    for s in (-.011, .011):
        o = cyl(x + s, B - .053, z, .005, .004, mat('#2b2140', .8), rot=(90, 0, 0), seg=10); o.location.z = z


def moebel():
    """Ecke links und vierte Wand, damit in keiner Richtung etwas leer ist."""
    def links():                                          # um (0,0), Wand bei y 0, schaut nach -y
        picture(-1.15, 0, 1.4, .6, .5, '#8fd0ff', '#ffe28a'); picture(-.45, 0, 1.55, .42, .54, '#a9e0b0', '#fff3d6', frame='#fff3dc')
        box(-.9, -.17, .78, 1.1, .3, .04, mat('#c98746', .5, wood=True), .012)
        for s in (-1.38, -.42):
            box(s, -.17, 0, .05, .26, .78, mat('#a5602c', .5, wood=True), .01)
        cyl(-1.2, -.17, .82, .07, .2, mat('#3f8f88', .4), r2=.05, bevel=.01)
        for i in range(7):
            a = i * .9
            ball(-1.2 + .09 * math.cos(a), -.17 + .06 * math.sin(a), 1.13 + .05 * (i % 3), .045, mat(('#ff7f9d', '#ffd23e', '#ff8a5a')[i % 3], .8), sub=2)
        box(-.72, -.17, .82, .26, .16, .05, mat('#3f7fd1', .8), .01); box(-.71, -.17, .87, .22, .15, .04, mat('#ffcf5a', .8), .01)
    place(links, -W / 2 + .03, -1.2, 0, 90)
    L = gegenwand(-3.05, W, H, wall, sockel=low, sockelh=1.0, leiste='#fff3dc', bilder=[(-3.0, 1.5, .6, .5, '#ffd98a'), (-1.9, 1.4, .5, .66, '#8fd3f0'), (.4, 1.5, .7, .5, '#a9dfa8')])
    old = set(o.name for o in bpy.data.objects)
    plant(-3.7, -2.6, 1.2, '#3f7fd1')
    licht_egal(L + [o for o in bpy.data.objects if o.name not in old])


def draussen():
    """Naechtliche Strasse vor der Tuer, Boden z -.30."""
    Z = -.30

    def f():
        terrain(60, 60, mat('#5f9a4c', .95, noise=.25, noise_scale=1.4), y=31.5, z=0)
        box(HX, 1.85, 0, 1.9, .9, .29, mat('#e0c09a', .9, noise=.08), .03); box(HX, 2.45, 0, 1.6, .34, .15, mat('#d9b48c', .9), .03)
        for i in range(9):
            box(HX, 2.9 + i * .4, .0, 1.3, .37, .03, mat(random.choice(('#cdb69b', '#d8c3a8', '#c2aa90')), .9), .012)
        box(-3, 7.5, 0, 50, 1.9, .14, mat('#cdb493', .9, noise=.08), .02); box(-3, 8.5, 0, 50, .16, .15, mat('#c3c1c4', .9), .02)
        box(-3, 11.3, -.02, 50, 5.3, .03, mat('#666d88', .85, color2='#5a617b', noise=.12, noise_scale=1.4), 0)
        for i in range(12):
            box(-14 + i * 2.6, 11.3, .012, 1.3, .12, .004, mat('#f3f0e2', .9), 0)
        box(-3, 14.1, 0, 50, .16, .15, mat('#c3c1c4', .9), .02); box(-3, 15.2, 0, 50, 2.0, .14, mat('#cdb493', .9), .02)
        for a, b in ((-13, HX - .75), (HX + .75, 6)):    # Zaun, Tor offen
            n = int((b - a) / .2)
            for i in range(n + 1):
                x = a + (b - a) * i / n
                box(x, 6.35, .1, .11, .03, .75, mat('#fff6e4', .7), .012)
            for z in (.28, .62):
                box((a + b) / 2, 6.38, z, b - a, .03, .07, mat('#fff6e4', .7), .008)
        for x in (HX - .8, HX + .8):
            box(x, 6.36, 0, .16, .16, 1.05, mat('#fff6e4', .7), .02); ball(x, 6.36, 1.12, .09, mat('#fff6e4', .7), sub=3)
        flowers(-6.5, 2.2, -4.3, 5.9, 60, h=.3); flowers(-2.2, 2.2, 1, 5.9, 60, h=.3)
        bush(-4.9, 3.6, .55, '#3f8a33'); bush(-5.6, 5.4, .5, '#4d9a3a'); bush(-1.4, 3.4, .5, '#3f8a33')
        H6.laterne(-5.75, 7.0, True, 3.1, watt=230)
        H6.laterne(2.5, 7.0, True, 3.1, watt=120); H6.laterne(-13.5, 15.6, True, 3.4, watt=120)
        for x, w, a, b, c in ((-16.5, 7, '#f7a48c', '#a9483a', '#fff0d8'), (-8.4, 6.6, '#9fd2c0', '#d1573a', '#fff0d8'), (0, 7, '#ffe09a', '#8a4a5a', '#3f7fd1')):
            H6.nachbar(x, w, a, b, c, y=17.5, rot=0, lit=.5)
        tree(-12.4, 16.4, 4.4, '#4f9e35'); tree(-4.4, 16.6, 4.0, '#5aad3e')
    H6.gruppe(f, 0, 0, Z)
    # Aussenwand, damit neben der Tuer nichts durchscheint
    for a, b, z0, z1 in ((-12, TX0, Z, 6), (TX1, 8, Z, 6), (TX0, TX1, TH + .1, 6)):
        box((a + b) / 2, B + .23, z0, b - a, .06, z1 - z0, mat('#ffcf78', .9), 0)


_ERS = [
    ("box(0, B + .1, 0, W + .4, .2, H, wall, 0)", "wand()"),
    (re.compile(r"quads\(\[\(-W / 2 \+ i \* \.36, 1\.02.*\n"), "streifen()\n"),
    (re.compile(r"box\(\(-W / 2 \+ SX\) / 2, B - \.015, 0.*\nbox\(\(-W / 2 \+ SX\) / 2, B - \.035, 1\.0.*\nbox\(\(-W / 2 \+ SX\) / 2, B - \.035, 0.*\n"), "sockel()\n"),
    (re.compile(r"hx = -3\.15\n(.*\n)*?gx = -1\.72\n"), "haustuer(ANS == 'o')\nschuhregal()\ngx = -1.72\n"),
    (re.compile(r"box\(gx, B - \.22, \.36.*\n(.*\n)*?(?=# Laeufer unten)"), ""),
]
A6 = {'unten': (-1.25, -.35, 0), 'links': (-2.6, -.4, 0), 'vorne': (.6, -.75, 0), 'schuhregal': (RX, .98, .13), 'hausschuhe': (-1.9, .62, 0), 'steckdose': (-1.75, 1.14, .62),
      'schloss': (-2.82, 1.03, 1.05), 'schwelle': (-3.1, .85, 0), 'haken': (-1.3, 1.05, 1.68), 'regalbrett': (-1.72, .98, .475), 'draussen': (-3.15, 3.4, -.27), 'lampe': (-1.75, .1, 3.3)}
A6.update({'paar%d' % (i + 1): (round(RX - .58 + i * .29, 3), .96, .13) for i in range(5)})
for ANS in ansichten('ao'):
    exec(compile(quelle('treppe', _ERS, bis='light_room(sun=(50, 0, -36)'), 'treppe.py', 'exec'), globals())
    moebel()
    for i in range(1, N):
        A6['stufe%d' % i] = (tread(i)[0], YF + .55, tread(i)[1])
    A6['oben'], A6['mitte'] = (LX + .75, YF + .55, TOP), (tread(5)[0], YF + .55, tread(5)[1])
    if ANS == 'o':
        draussen()
        bl._sun((50, 0, -40), .55, '#9fb6ff', 3)
        bl._world('#23245a', '#4a4f9a', .5)
        area(-1.2, -1.6, 4.3, 3, 62, '#ffd9a0')
    else:
        bl._sun((50, 0, -36), 1.15, '#ffdcae', 5)
        bl._world('#ffe6c4', '#ffe6c4', .46)
        area(0, -1.5, 4.4, 3, 58, '#ffe2b4')
    point(-1.75, -.1, 2.95, 42, '#ffd9a0')
    point(-2.6, -1.3, 2.4, 9, '#ffd9a0', .3)
    camera((.35, -2.3, 1.35), (-1.7, .7, 1.1), 28)
    render('e6_flur', ANS, A6, exposure=.05)
