"""Folge 17 (Teil F, fuer 02, 03 und G: 12): die Familienkueche von der Gartenseite, Umbau von e14_kueche (bleibt unveraendert).
Ansicht g = Morgen 7:40, neutral hell; das Wetter faerbt die Engine (H.laune, innen: 1). Durch Fenster und offene Tuer sieht man den Garten: Rasen (z -.12), Waescheleine, Lattenzaun y 8.4 (Oberkante z .98), links der Apfelbaum bei Herrn Wieland (-3.0, 13.5), freier Himmel (Wolken, Blitz moeglich).
Fenster Mitte (.1, 2.5), 1.36 breit, z 1.14..2.24. Gartentuer Mitte (1.9, 2.5), 1.0 x 2.07, Blatt steht innen offen. Tisch Mitte (-.6, .2), r .56, Platte z .745. Stuehle (Sitz z .5): links (-1.36, .22) schaut nach +x, rechts (.16, .18) schaut nach -x, hinten (-.7, .94) schaut nach -y.
KOERBCHEN (Requisite koerbchen17): welt (2.95, 1.75), rechts neben der Tuer, dahinter Leine an der Wand, Napf (3.3, 2.22). Uhr ohne Zeiger: Mitte (1.27, 2.4, 2.42), Radius .112. Freie Wand fuer Postkarten: Kuehlschranktuer (-3.12, 1.77, 1.4).
SOMMER steht hinter dem Zaun: welt (.35, 9.0, -.12). Fahrten: sets/fahrten/e17_kueche.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *
import e14_band as band

ALLE = ('g',)


def napf():
    cyl(0, 0, 0, .13, .075, mat('#d8433a', .35), r2=.105, bevel=.01); cyl(0, 0, .055, .105, .012, mat('#7fc4e4', .06)); cyl(-.3, .02, 0, .11, .07, mat('#4f8fc0', .35), r2=.09, bevel=.01)
    for i in range(9):
        q = random.Random(i); ball(-.3 + q.uniform(-.06, .06), .02 + q.uniform(-.06, .06), .07, .02, mat('#9a6238', .9), sub=2)
    tube([(.62, .28, 1.42), (.6, .27, 1.1), (.56, .27, .86), (.63, .27, .84), (.66, .27, 1.1), (.64, .28, 1.42)], .012, mat('#c9402f', .7)); cyl(.63, .285, 1.42, .022, .05, mat('#e9c65c', .3, .6), rot=(90, 0, 0))


def waschmaschine():
    w = mat('#f4f1ea', .35)
    box(0, 0, .02, .6, .58, .84, w, .025); box(0, -.292, .72, .56, .012, .11, mat('#dfe5ea', .4), .005); box(-.17, -.3, .745, .16, .012, .06, mat('#8fb8d0', .4), .004)
    cyl(.12, -.305, .777 - .008, .03, .016, mat('#c4ccd6', .4, .6), rot=(90, 0, 0)); ball(.22, -.3, .777, .01, mat('#7fd08a', .4, emit=.6), sub=2)
    for r_, y, m in ((.2, -.3, mat('#c4ccd6', .35, .7)), (.16, -.312, mat('#39506a', .12)), (.105, -.318, mat('#6f93ad', .1))):
        o = cyl(0, y, .40, r_, .022, m, rot=(90, 0, 0), bevel=.005); o.location.z = .4
    box(-.2, -.325, .37, .03, .022, .07, mat('#c4ccd6', .35, .7), .006)
    box(.05, .02, .862, .44, .4, .16, mat('#c99a5c', .95, noise=.3, noise_scale=26), .03)
    for i, c in enumerate(('#5f8fb0', '#f3e6cc', '#d9624a', '#f2b63c')):
        ball(-.08 + i * .09, .02 + .05 * (i % 2), 1.03, .085, mat(c, .95), scale=(1.1, 1.3, .55), lumpy=.2, sub=3)


def buegelbrett(auf=True):
    """Aufgestellt laengs x (Spitze nach -x), Oberkante z .9; sonst zusammengeklappt an der Wand."""
    st = mat('#c4ccd6', .4, .7)

    def platte():
        P_ = [(.68, -.17), (.68, .17), (-.2, .19), (-.55, .1), (-.68, .0), (-.55, -.1), (-.2, -.19)]
        o = prism(P_, .03, mat('#d9dfe4', .5, .4), (0, 0, 0), (0, 0, 0), .008); o.rotation_euler = (math.radians(90), 0, 0)
        o = prism([(x * 1.012, z * 1.03) for x, z in P_], .025, mat('#7fa8cf', .95, noise=.06, noise_scale=20), (0, 0, .024), (0, 0, 0), .01); o.rotation_euler = (math.radians(90), 0, 0)
        for i in range(22):
            r = random.Random(i); ball(-.42 + (i % 8) * .14 + r.uniform(-.03, .03), -.1 + i // 8 * .1, .037, .012, mat(('#fff6e6', '#f2c46a')[i % 2], .95), scale=(1, 1, .15), sub=1)
    if auf:
        bau(platte, 0, 0, .863)
        for y in (-.13, .13):
            tube([(-.45, y, .012), (.42, y * .7, .85)], .013, st); tube([(.45, y, .012), (-.35, y * .7, .85)], .013, st)
        for x in (-.45, .45):
            tube([(x, -.2, .014), (x, .2, .014)], .015, mat('#4a5568', .6))
        bau(lambda: (prism([(-.12, 0), (.1, 0), (.1, .05), (-.02, .075)], .1, mat('#d9624a', .4), (0, 0, .0), bevel=.012), tube([(-.02, 0, .07), (.0, 0, .125), (.09, 0, .125), (.09, 0, .05)], .014, mat('#fff6e6', .5)), box(0, 0, -.008, .23, .105, .01, st, .002)), .53, .02, .92, 90)
        tube([(.55, .1, 1.0), (.66, .2, .8), (.75, .25, .3), (.95, .4, .02)], .006, '#4a4a55')
    else:
        bau(lambda: (platte(), [tube([(-.45, y, -.02), (.5, y, -.02)], .012, st) for y in (-.09, .09)]), 0, 0, .72, 0, kipp=(0, 0))


HIMMEL = {'h': [(0, '#6f86c8'), (.4, '#3d55a8'), (1, '#22307a')], 'l': [(0, '#4a5fb0'), (1, '#1c2a68')], 'n': [(0, '#e4f4ff'), (1, '#86c8f4')], 'a': [(0, '#ffb877'), (.3, '#f28f7a'), (.65, '#a978b0'), (1, '#5a62a8')], 'k': [(0, '#4a5fb0'), (1, '#1c2a68')], 'm': [(0, '#ffd8a8'), (.35, '#f7c4b4'), (1, '#a9bde6')]}
DUNKELN = {'h': '#5468b8', 'l': '#46589f', 'n': None, 'a': '#e08a78', 'k': '#46589f', 'm': '#d8b8c8'}
KD = {'h': .75, 'l': .8, 'n': 0, 'a': .42, 'k': .8, 'm': .22}


def vorgarten(v):
    """Der Garten hinter dem Haus; leuchtet selbst, damit das Licht der Kueche unberuehrt bleibt."""
    m = lambda c, r=.95, e=.62, **q: mat(c, r, emit=e, **q)
    L = neu(lambda: box(0, 70, -9, 160, .1, 60, verlauf([(0, '#cfeaf8'), (.2, '#cfeaf8'), (.5, '#8fcdf2'), (1, '#5fb0ea')], 1.0), 0))
    L += neu(lambda: box(0, 24, -.3, 90, 43, .16, m('#7cbc4c', noise=.25, noise_scale=1.4), 0))
    r = random.Random(4)
    L += neu(lambda: [prism([(-.014, 0), (.014, 0), (r.uniform(-.03, .03), r.uniform(.07, .16))], .004, m(('#6fb040', '#8fcc58', '#5fa03c')[i % 3]), (r.uniform(-6, 7), r.uniform(2.9, 8.3), -.14), (0, 0, r.uniform(0, 180))) for i in range(1500)])
    L += neu(lambda: [ball(r.uniform(-5, 6), r.uniform(3.4, 8.2), -.04, .035, m(('#ffffff', '#ffd23e', '#ff9ab8')[i % 3]), sub=1) for i in range(46)])
    L += neu(lambda: [box(1.9 + .06 * (i % 2), 3.15 + i * .62, -.13, .62, .44, .05, m('#cdb99c', noise=.12), .04, r.uniform(-8, 8)) for i in range(5)])
    L += neu(lambda: [prism([(-.06, 0), (.06, 0), (.06, .98), (0, 1.1), (-.06, .98)], .03, m('#fff6e4'), (-12 + i * .2, 8.4 + .01 * r.uniform(-1, 1), -.13), (0, 0, 0)) for i in range(120)])
    L += neu(lambda: [box(0, 8.46, z, 24, .04, .09, m('#eadcc0'), 0) for z in (.18, .68)])
    # Waescheleine quer, links am Pfosten
    L += neu(lambda: [cyl(x, 5.6, -.14, .045, 2.1, m('#c9b08a'), seg=12) for x in (-2.6, 3.4)])
    L += neu(lambda: tube([(-2.6 + i * .6, 5.6, 1.9 - .09 * math.sin(i / 10 * math.pi)) for i in range(11)], .012, m('#f4f1ea')))
    # Apfelbaum links hinter dem Zaun, Hecken, Haeuser, Huegel
    def baum():
        tube([(-3.0, 13.5, -.2), (-2.9, 13.5, 1.2), (-3.1, 13.5, 2.4)], .2, m('#7a5236', noise=.2)); q = random.Random(8)
        for i in range(17):
            a = q.uniform(0, 6.28); d = q.uniform(0, 1.7); ball(-3.0 + math.cos(a) * d, 13.5 + math.sin(a) * d * .6, 3.4 + q.uniform(-.8, 1.0), q.uniform(.6, .95), m(('#5f9f3f', '#74b54a', '#548f3a')[i % 3], noise=.2, noise_scale=5), lumpy=.25, sub=3)
        for i in range(14):
            ball(-3.0 + q.uniform(-1.9, 1.9), 12.5, 3.3 + q.uniform(-.9, 1.1), .075, m('#c9d24a'), sub=2)
    L += neu(baum)
    L += neu(lambda: [ball(-16 + i * 1.5, 19 + .4 * (i % 3), .5, 1.25, m(('#5a9a44', '#6aac4c')[i % 2], noise=.2), lumpy=.3, sub=3) for i in range(23)])
    L += neu(lambda: [ball(x, y, -14, 20, m(c), scale=(1.7, 1, 1), sub=4) for x, y, c in ((-26, 58, '#93cc72'), (12, 62, '#a5d684'), (40, 58, '#8cc56c'))])
    licht_egal(L)


def band_misch(a, b, k):
    A, B = [int(a[i:i + 2], 16) for i in (1, 3, 5)], [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    d = k * .55
    return '#%02x%02x%02x' % tuple(int(max(0, min(255, (p + (p * q / 255 - p) * min(1, k * 1.25)) * (1 - d * .25)))) for p, q in zip(A, B))


for v in ALLE:
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    G.clear()
    ANS = v
    s = quelle('kueche', [
        ("DX, DW, DH = 1.9, .98, 2.1", "DX, DW, DH = 1.9, 1.0, 2.07"),
        ("from bl import *\n\nreset(11)", "reset(11); bl.box = kiste"),
        ("group(leaf, DX + DW / 2 + .01, YB - .05, 0, -52)", "bau(lambda: tuer('fenster', '#5fae8a', '#7cc0a0', offen=-82), DX, YB - .012)"),
        ("plant(3.2, 2.15, 1.0, pot='#3f8fc9')", "bau(napf, 3.3, 2.22)"),
        ("picture(2.98, YB, 1.55, .46, .56, '#8fd0ff', '#ffe28a')", "bau(lambda: fotokinder(.46, .4, 2), 3.05, YB, 1.5)"),
        ("group(uhr, 1.27, YB - .03, 2.42, 0, .85)", "bau(uhr_leer, 1.27, YB - .012, 2.42)"),
        ("ball(x, y, z, .07, mat('#fff1c0', emit=3), sub=3)", "ball(x, y, z, .07, mat('#fff1c0', emit=%s), sub=3)" % (3 if v in 'la' else 1.2 if v == 'k' else 0)),
        ("mat('#ff9a3c', .5, emit=.55)", "mat('#3a3340', .3)"),
        ("(('#e07a3f', '#4fae45'), ('#3f8fc9', '#7cc04a'), ('#ffc24a', '#3f9550'), ('#e07a3f', '#8ecb5a'))", "(('#e07a3f', '#4fae45'), ('#3f8fc9', '#7cc04a'))"),
        ("pot(WX - .46 + i * .31,", "pot(WX - .56 + i * .17,"),
        ("lampe(2.0, .75, 1.98)", "lampe(-.6, .2, 1.9)"), ("TX, TY = 1.98, .62", "TX, TY = -.6, .2"),
        ("    group(chair, TX - .1, TY + .72, 0, 8)\n    group(chair, TX + .74, TY - .02, 0, -82)", "    group(chair, TX - .1, TY + .74, 0, 5); group(chair, TX + .76, TY - .02, 0, -88); group(chair, TX - .76, TY + .02, 0, 88)")],
        bis='# ---------- Kaffeetafel (Ansicht c) ----------')
    i, j = s.index('# Draussen vor dem Fenster'), s.index('# Kacheln\n'); s = s[:i] + "vorgarten(ANS)\n" + s[j:]
    i, j = s.index('with cap() as FLUR:'), s.index('def leaf():'); s = s[:i] + "for sx in (-1, 1):\n    kiste(DX + sx * .515, YB + .15, 0, .03, .1, 2.07, F, 0)\n\n\n" + s[j:]

    def uhr_leer():
        """Wanduhr ohne Zeiger: Mitte (1.27, 2.45, 2.42), Radius .12 (Zeiger malt die Engine)."""
        cyl(0, 0, 0, .135, .045, mat('#d8362f', .4), rot=(90, 0, 0), bevel=.012).location = (0, -.02, 0); cyl(0, 0, 0, .112, .01, mat('#fffaf0', .5), rot=(90, 0, 0)).location = (0, -.045, 0)
        for q in range(12):
            w = q * math.pi / 6; o = kiste(0, 0, 0, .006 if q % 3 else .011, .003, .016 if q % 3 else .024, mat('#2a2540', .6), 0); o.location = (math.sin(w) * .094, -.051, math.cos(w) * .094); o.rotation_euler = (0, w, 0)
    exec(compile(s, 'kueche.py', 'exec'), globals())
    bl.box = box
    globals().update(leihen(globals(), 'e6_kueche', ['ringsum']))
    ringsum()
    haube = lambda w=30: (spot(-1.62, 2.12, 1.72, (-1.62, 2.02, .9), w, '#ffd49a', 125, .8, .12), flaechenlicht(-1.62, 1.9, 1.7, .5, .3, w * .3, '#ffd8a0', (-1.62, 1.2, 0)))
    pendel_ = lambda w=1: (point(-.6, .2, 1.82, 34 * w, '#ffd096', .1), spot(-.6, .2, 1.9, (-.6, .2, 0), 90 * w, '#ffd49c', 115, .7, .1))
    if v in 'ng':
        light_room(sun=(54, 0, 38), power=2.6, ambient=.46, fill=28, warm='#fff0d8'); area(WX, 2.95, 1.75, 1.0, 14, '#dff1ff', rot=(90, 0, 180))
    elif v == 'a':
        bl._world('#e8bfc0', '#f4c4b0', .30); flaechenlicht(WX, 2.42, 1.7, 1.2, 1.0, 34, '#ff9a66', (WX, 0, .8)); flaechenlicht(0, 0, 2.7, 5, 4, 20, '#ffd0a8', (0, 0, 0)); flaechenlicht(0, -3.0, 2.2, 4, 1.2, 12, '#ffd4b4', (0, 2, 1)); pendel_(.75); haube(8)
    elif v == 'm':
        bl._world('#c4d0ea', '#f4d8cc', .40); flaechenlicht(WX, 2.42, 1.7, 1.2, 1.0, 40, '#ffd9b0', (WX + .6, 0, .7)); flaechenlicht(0, 0, 2.7, 5, 4, 16, '#dfe6f8', (0, 0, 0)); flaechenlicht(0, -3.0, 2.2, 4, 1.2, 9, '#dfe6f8', (0, 2, 1))
    elif v == 'l':
        bl._world('#8c94c8', '#c0a4b0', .24); flaechenlicht(0, 0, 2.7, 5, 4, 20, '#ffd6a0', (0, 0, 0)); flaechenlicht(0, -3.0, 2.2, 4, 1.2, 15, '#ffd8b0', (0, 2, 1)); pendel_(1.1); haube(22)
    elif v == 'h':
        bl._world('#6f80c4', '#6f80c4', .30); flaechenlicht(WX, 2.42, 1.7, 1.2, 1.0, 5, '#8fa8ff', (WX, 0, .8)); flaechenlicht(-1.4, .3, 2.6, 2.4, 2, 9, '#ffc88c', (-1.4, .6, 0)); flaechenlicht(-.4, -2.8, 2.0, 4, 1.2, 9, '#8fa0e0', (-.4, 2, 1)); haube(60)
    else:
        bl._world('#6f80c4', '#6f80c4', .32); flaechenlicht(WX, 2.42, 1.7, 1.2, 1.0, 9, '#9fb8ff', (WX, 0, .8)); flaechenlicht(0, -2.8, 2.0, 4, 1.2, 11, '#a8b4e8', (0, 2, 1)); pendel_(.28)
    ANK = {'tuer': (DX, YB, 0), 'tisch': (TX, TY, .745), 'du': (.95, .2, 0), 'mama': (.1, 1.35, 0), 'kuehlschrank': (-3.12, 1.4, 0), 'waschmaschine': (3.08, 1.5, 0), 'stuhl': (TX - .76, TY + .02, .5), 'herd': (HX, 1.45, 0), 'uhr': (1.27, 2.4, 2.42), 'fenster': (WX, YB, 1.7), 'brot': (.6, 5.6, -.35)}
    camera((-.6, -2.9, 1.55), (.5, 1.6, 1.02), 24)
    render('e17_kueche', v, ANK, exposure=0)
