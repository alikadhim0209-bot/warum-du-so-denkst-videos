"""Lindenstrasse (Folge 6): Strasse aus sets/strasse.py, verschoben auf den gemeinsamen Nullpunkt (Tuerschwelle = 0,0,0), dazu Nachbarn Nummer 5 und 9,
die lange Strasse nach rechts bis zur letzten Laterne (34, -4.2) und die Haeuser gegenueber.
Ansichten: t Sonntagabend mit Haus (Tuer zu, Papas Laster am Bordstein), n Nacht mit Haus und offener Tuer, l Nacht mit leerer Luecke,
w Nacht, Luecke mit Frau Beckers Waescheleine, m Morgen mit Haus, Waesche auf dem Dach, Deckenzipfel unter der Stufe.
Masse: Vorgarten y -2.4..0, Zaunlinie y -2.5 (offen von x -2.2 bis 1.8), Gehweg y -4.5..-2.8 (z .14), Fahrbahn y -9.6..-4.6, Gehweg gegenueber y -12.7..-9.7.
Turnschuhe, Pizza, Postkarten, gefaltete Decken sind Requisiten."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e6_haus_bau as H
from e6_haus_bau import mesh, leafify, made, lawn, tint, paving, geranien, neu, gruppe, laterne, nachbar, window, hill

SX, SY = -1.02, -7.5                                      # Verschiebung strasse.py -> gemeinsamer Nullpunkt


def _teil(a, b):
    """Stueck aus strasse.py zwischen zwei Ueberschriften, mit den Aenderungen fuer die Lindenstrasse."""
    s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'strasse.py')).read()
    s = s[s.index(a):s.index(b)]
    for alt, neu_ in (
            ("[(-2.9, .75), (2.45, 6.1)]:\n    lowwall", "[(-2.9, -1.18), (2.82, 6.1)]:\n    lowwall"),
            ("for x in (.75, 2.45):", "for x in (-1.18, 2.82):"),
            ("for i in range(7)]\nfor zz in (.35, .8):", "for i in range(0)]\nfor zz in ():"),
            ("lawn(-2.9, 5.2, 6.2, 7.4, 150)", "lawn(-2.9, 5.2, .2, 7.4, 150); lawn(2.35, 5.2, 6.2, 7.4, 150)"),
            ("box(1.6, 5.45 + i * .52, 0, 1.0, .46, .03", "box(1.27, 5.45 + i * .52, -.018, 2.0, .46, .03"),
            ("flowers(2.5, 5.3, 6.0, 5.8, 60", "flowers(3.0, 5.3, 6.0, 5.8, 50"),
            ("flowers(-2.8, 5.3, .8, 5.8, 60", "flowers(-2.8, 5.3, -1.35, 5.8, 30"),
            ("[(-2.2, .45), (-.1, .38), (2.95, .42), (5.3, .46)]", "[(-2.45, .4), (5.4, .42)]"),
            ("nachbar(-7.6, 6.2, '#f7a48c', '#a9483a', '#fff0d8')\nnachbar(11.2, 6.4, '#9fd2c0', '#d1573a', '#fff0d8')\nnachbar(-17, 7, '#ffe09a', '#cf5638', '#3f7fd1')", ""),
            ("SCH = made(tree, -7.4, -9.2, 6.4, '#4f9e35', s=1.7)", "SCH = []"),
            ("lamp_post(-4.5, 3.35, 4.2)\n", ""),
            ("text('Ahornweg', -2.85, 3.23, 2.57, .17", "text('Lindenstraße', 7.62, 3.23, 2.57, .145"),
            ("cyl(-2.85, 3.3, .14, .035, 2.6, '#b9c0cf'); box(-2.85, 3.26", "cyl(7.62, 3.3, .14, .035, 2.6, '#b9c0cf'); box(7.62, 3.26")):
        if alt in s:
            s = s.replace(alt, neu_)
    return s


def strasse():
    g = dict(H.__dict__)
    exec(compile(_teil('# ---------- Boden, Strasse', '# ---------- Haus der Familie'), 'strasse.py', 'exec'), g)
    exec(compile(_teil('# ---------- Nachbarn', '# ---------- Huegel'), 'strasse.py', 'exec'), g)


def lang(nacht):
    """Alles, was strasse.py nicht hat: Strasse nach rechts, Haeuser gegenueber, Garten hinter dem Haus."""
    lit = .4 if nacht else 0
    for x, w, a, b, c in ((-8.62, 6.2, '#f7a48c', '#a9483a', '#fff0d8'), (10.18, 6.4, '#9fd2c0', '#d1573a', '#fff0d8'), (-18, 7, '#ffe09a', '#cf5638', '#3f7fd1')):
        nachbar(x, w, a, b, c, lit=lit)
    for x, w, a, b, c in ((19.2, 7, '#f6dfb2', '#a9483a', '#3f9f98'), (28.4, 6.4, '#f2a98f', '#8a4a5a', '#fff0d8'), (37.4, 7, '#bcd8ea', '#c65a3a', '#e8a53a')):
        nachbar(x, w, a, b, c, lit=lit, blumen=False)
    nachbar(47, 9, '#ffe09a', '#a9483a', '#3f7fd1', y=-7, rot=-90, lit=lit, blumen=False)
    for x, w, a, b, c in ((-15, 7, '#bfe0d4', '#a9483a', '#fff0d8'), (-6, 6.6, '#f3c98a', '#8a4a5a', '#3f9f98'), (3.4, 7, '#f7b8a0', '#c65a3a', '#fff0d8'), (13, 6.6, '#cfe0f2', '#a9483a', '#e8a53a'),
                          (22.5, 7, '#ffe09a', '#8a4a5a', '#3f7fd1'), (32, 7, '#f2a98f', '#c65a3a', '#fff0d8')):
        nachbar(x, w, a, b, c, y=-17.6, rot=180, lit=lit, blumen=-8 < x < 5)
    # Hausnummern 5 und 9, leuchten nachts selbst
    for x, n in ((-6.0, '5'), (7.45, '9')):
        box(x, .62, 2.2, .5, .1, .5, mat('#fff0d8', .5, emit=1.1 if nacht else .1), .03)
        text(n, x, .555, 2.44, .42, '#2a2f6a')
    # Gehwege, Bordsteine, Mittellinie weiter nach rechts
    paving(12.02, 44, -4.49, -2.78, .14, .62, '#dcc3a0')
    box(-18, -3.63, .05, 12, 1.7, .088, mat('#d5bb97', .9, noise=.08), .01)
    for a, b in ((-26, -8), (6, 44)):
        box((a + b) / 2, -11.2, .05, b - a, 2.98, .088, mat('#d5bb97', .9, noise=.08), .01)
    for yk in (-9.63, -4.57):
        for i in range(27):
            box(15.6 + i * 1.1, yk, -.05, 1.085, .16, .19, mat(tint('#c3c1c4', random.choice([.93, 1, 1.05])), .9), .025)
        box(-26, yk, -.05, 21, .16, .19, mat('#c3c1c4', .9), .025)
    for i in range(15, 27):
        box(i * 1.9 - 1.5, -7.1, 0, 1.0, .11, .006, mat('#f3f0e2', .9), 0)
    # Vorgaerten rechts und gegenueber
    L = []
    for a, b in ((15, 22), (24, 31.5), (33.5, 41)):
        L += made(hedge, a, -2.4, b, -2.4, .95, .6, '#3f8a33')
    for a, b in ((-24, -16), (-14, -7), (-5, -1.6), (4.6, 12), (14, 21.5), (23.5, 31), (33, 41)):
        L += made(hedge, a, -13.4, b, -13.4, .9, .6, '#3f8a33')
    lawn(-24, -17.4, 42, -13.0, 14)
    lawn(14, -2.2, 42, .6, 25)
    for x, y, h, s in ((15, 4.5, 6, 1.3), (23.8, 4, 6.4, 1.3), (33, 4, 6, 1.3), (-10.8, -15.2, 5.2, 1.0), (8.2, -15.6, 5.2, 1.1), (17.7, -15.4, 5.4, 1.1), (27, -15.4, 5.4, 1.1), (37, -15.4, 5.6, 1.2)):
        L += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=s)
    # Garten hinter dem Haus: sieht man durch die Luecke
    lawn(-4, 7.1, 5.3, 13, 60)
    L += made(hedge, -4.2, 13.4, 5.4, 13.4, 1.7, .7, '#3f8a33')
    L += made(hedge, -4.17, 2, -4.17, 13, 1.5, .6, '#3f8a33') + made(hedge, 5.43, 2, 5.43, 13, 1.5, .6, '#3f8a33')
    box(3.6, 11.4, 0, 2.2, 1.8, 2.0, mat('#a86a3a', wood=True), .03)
    prism([(-1.35, 0), (1.35, 0), (0, .75)], 2.1, mat('#8a4a3a', .9), (3.6, 11.4, 2.0))
    box(3.2, 10.48, 0, .8, .06, 1.75, mat('#8a5230', wood=True), .02); window(4.2, 10.48, 1.0, .5, .5)
    L += made(tree, -2.4, 11.2, 4.6, '#4f9e35', s=1.0)
    for i in range(7):
        ball(-2.4 + math.cos(i * 1.7) * .8, 10.3 + math.sin(i * 1.7) * .3, 2.9 + i * .16, .07, '#e2453a', sub=2)
    flowers(-1.2, 12.3, 2.0, 12.9, 40, h=.5, cols=('#ffd23e', '#ff8a3a', '#ff6f91'))
    leafify(L, .15, 1.0)
    for x in (-5.52, 7.0, 13.5, 20.2, 27, 34):
        laterne(x, -4.2, nacht, watt=280 if x > 8 else 130)
    if nacht:
        laterne(-3.5, -10.1, True, watt=70); laterne(10, -10.1, True, watt=70)
    # Hausbriefkasten am Zaunpfosten
    cyl(1.75, -2.35, 0, .03, .95, '#5a6078')
    box(1.75, -2.35, .92, .34, .24, .3, mat('#d9482f', .5), .03); box(1.75, -2.48, 1.13, .24, .02, .035, '#2a2f4a', .005)
    text('7', 1.75, -2.476, 1.02, .13, '#fff0d8')


# ---------- Waesche ----------
def _tuch(f, w, h, m, x=0, n=18, welle=.035, streifen=None):
    """Haengendes Stoffstueck: f(u, v) -> False = kein Stoff. Oben z 0, haengt nach -z."""
    V, F, nx, nz = [], [], n, max(6, int(n * h / w))
    ph = random.random() * 6
    for j in range(nz + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / nz
            V.append((x + (u - .5) * w, math.sin(u * 9 + ph + v * 1.5) * welle * (.3 + v) + .02 * v, -v * h - .02 * math.sin(u * math.pi) * (1 - v)))
    for j in range(nz):
        for i in range(nx):
            if f is None or f((i + .5) / nx, (j + .5) / nz):
                F.append((j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i))
    o = mesh(V, F, m, 'tuch')
    if streifen:
        o.data.materials.append(M(streifen))
        for k, p in enumerate(o.data.polygons):
            c = sum((o.data.vertices[q].co.x for q in p.vertices), 0) / 4
            p.material_index = int((c + 9) / .16) % 2
    bl._smooth(o.data)
    s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .012
    return o


def _klammern(x, w):
    for s in (-1, 1):
        box(x + s * (w / 2 - .06), 0, -.06, .025, .03, .11, mat('#e8a53a', .6, wood=True), .005)


def waesche():
    """Frau Beckers Waesche, Leine auf z 0, x -2.9..4.1."""
    hemd = lambda u, v: (.24 < u < .76) or v < .3
    hose = lambda u, v: v < .42 or not (.44 < u < .56)
    def st(x, w, h, m, f=None, **k):
        _tuch(f, w, h, m, x, **k); _klammern(x, w)
    st(-2.35, 1.0, 1.15, mat('#f4f0ff', .95), streifen='#a9c8f0', welle=.05)
    st(-1.5, .28, .42, mat('#ff8a5c', .95)); st(-1.15, .28, .42, mat('#ff8a5c', .95))
    st(-.55, .7, 1.05, mat(H.DECKE2, .95), hemd)
    # Riesenschluepfer
    st(.62, 1.35, 1.0, mat('#fff6f0', .95), lambda u, v: v < .5 or not (.5 - (v - .5) * .24 < u < .5 + (v - .5) * .24), n=90, welle=.06)
    for i in range(19):
        ball(.62 - .65 + i * .072, -.03, -.03, .04, mat('#ffb0c8', .95), sub=2)
    for s in (-1, 1):
        for i in range(8):
            ball(.62 + s * (.17 + i * .07), .03, -1.0, .045, mat('#ffb0c8', .95), sub=2)
    for i in range(9):
        ball(.62 - .5 + i * .125, -.045 + .02 * math.sin(i * 2), -.3 - .2 * (i % 2), .035, mat('#c9b0e0', .9), scale=(1, .3, 1), sub=2)
    st(1.75, .5, .8, mat('#ffd98a', .95), streifen='#ff9a4a'); st(2.4, .3, .62, mat('#5fae9a', .95), hose)
    st(3.05, .28, .42, mat('#e2557a', .95)); st(3.6, .8, 1.1, mat('#8fd0c0', .95), streifen='#f4fff8', welle=.05)
    tube([(-3.1 + 7.4 * i / 24, 0, .0 - .1 * math.sin(i / 24 * math.pi) * 0) for i in range(25)], .012, '#f4efe2')


def leine():
    gruppe(waesche, 0, 1.8, 1.9)
    for x in (-3.1, 4.3):
        cyl(x, 1.8, 0, .045, 2.05, mat('#8a5a33', wood=True), bevel=.01); cyl(x, 1.8, 0, .16, .1, mat('#7a7f92', .9), r2=.1)
        tube([(x, 1.55, 1.98), (x, 2.05, 1.98)], .025, '#8a5a33')
    # Waeschekorb
    cyl(2.6, 1.3, 0, .24, .26, mat('#d9a566', .8, noise=.25, noise_scale=30), r2=.31, bevel=.02)
    for i in range(6):
        ball(2.6 + math.cos(i) * .13, 1.3 + math.sin(i) * .13, .27, .12, mat(('#fff6f0', '#a9c8f0', '#ffb0c8')[i % 3], .95), lumpy=.3, sub=3)


def dachwaesche():
    """dieselbe Waesche, quer ueber der vorderen Dachflaeche"""
    sl = math.degrees(math.atan2(3.0, 4.05))
    alt = random.getstate(); random.seed(5)
    L = neu(waesche)
    random.setstate(alt)
    R = Matrix.Translation((-.1, 1.75, 7.72)) @ Matrix.Rotation(math.radians(-3), 4, 'Y') @ Matrix.Rotation(math.radians(-(90 - sl)), 4, 'X')
    for o in L:
        o.matrix_basis = R @ o.matrix_basis


from mathutils import Matrix

VIEWS = ('t', 'n', 'l', 'w', 'm')
WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
A = {'matte': (0, -.55, 0), 'turnschuhe': (.45, -.6, 0), 'tor': (.58, -2.5, 0), 'gehweg': (.3, -3.6, .14), 'dreirad': (1.8, -5.6, 0), 'briefkasten': (1.75, -2.35, 1.1),
     'becker': (1.5, 1.2, 0), 'leinelinks': (-3, 1.8, 1.9), 'leinerechts': (4.2, 1.8, 1.9), 'decke2': (.6, 3.2, 0), 'laterneletzte': (34, -3.6, .14), 'laster': (-7.5, -5.85, 0),
     'nr5': (-6, .55, 2.44), 'nr9': (7.45, .55, 2.44), 'muelltonne': (4.05, -3.08, .14)}

for v in VIEWS:
    if WANT and v != WANT:
        continue
    reset(21)
    NACHT = v in 'nlw'
    for o in neu(strasse):
        o.matrix_basis = Matrix.Translation((SX, SY, 0)) @ o.matrix_basis
    lang(NACHT)
    if v in 'tnm':
        H.haus(tuer='zu' if v == 't' else 'offen', kueche='zu', matti='zu', fenster='licht' if v == 'n' else 'tag')
        H.fussmatte(.30, -.5)
        flowers(-3.5, -.35, -1.6, -.15, 30, h=.4, cols=('#ff6f91', '#ffd23e', '#ffffff')); flowers(1.9, -.35, 4.6, -.15, 36, h=.4, cols=('#ffd23e', '#ff8a3a', '#ffffff'))
    else:
        H.viereck(leucht=.16)
        point(1.2, -4.4, 4.6, 260, '#ffd9a0', .8)                    # Schein der Strassenlaternen auf Matte und Viereck
        H.fussmatte()
    if v == 'w':
        leine()
        for i, (a, c) in enumerate(((-18, '#fff6e0'), (-6, '#ffd9a0'), (8, '#cfe0f2'), (20, '#fff6e0'))):      # Briefkasten quillt ueber
            o = box(1.68 + i * .05, -2.36, 1.13, .16, .01, .24, mat(c, .9), .002); o.rotation_euler = (math.radians(-12 + i * 6), math.radians(a), 0)
    if v == 't':
        H.laster(-3.1, -5.85, 90)
    if v == 'm':
        dachwaesche()
        H.decke_unter_stufe()
    for ang, w, h, c in [(35, 60, 19, '#86c069'), (62, 56, 17, '#92c871'), (90, 60, 20, '#7ab765'), (118, 58, 17, '#92c871'), (145, 60, 19, '#86c069'), (5, 60, 17, '#86c069'), (-25, 60, 17, '#92c871'),
                         (-60, 60, 18, '#7ab765'), (-90, 60, 20, '#86c069'), (-120, 60, 18, '#92c871'), (178, 60, 18, '#7ab765')]:
        hill(ang, 125, w, h, c, lump=.2)
    if NACHT:
        ball(-7, 90, 26, 3.4, mat('#fff3c4', 1, emit=1.6), sub=4)
        for i in range(70):
            a, e = random.uniform(0, 6.28), random.uniform(.22, 1.1)
            ball(math.cos(a) * 170 * math.cos(e), math.sin(a) * 170 * math.cos(e), 170 * math.sin(e), random.uniform(.18, .42), mat('#ffffff', 1, emit=1.6), sub=1)
        light_day()
        nacht(mond=1.7, himmel=('#23245a', '#4a58b4'), amb=.95, rot=(46, 0, -34))
        if v == 'n':
            point(0, -1.0, 2.3, 26, '#ffc27a', .15)
    else:
        H.wolken([(110, 170, 59, 5), (66, 170, 60, 5), (124, 170, 80, 5)], c='#fff0dc' if v == 't' else '#ffffff')
        if v == 't':
            light_day(sun=(60, 0, -50), power=3.5, sky='#7fb4e8', sky2='#ffd9a8', ambient=.68, warm='#ffc98a', soft=2)
        else:
            light_day(sun=(56, 0, -44), power=3.6, sky='#6fbdf5', sky2='#ffe6c4', ambient=.72, warm='#ffe0b0', soft=1.8)
    camera(*H.KAM['tot'][0])
    render('e6_linde', v, {**H.ANKER, **A}, exposure=.1 if NACHT else -.12)
