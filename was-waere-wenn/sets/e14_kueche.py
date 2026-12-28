"""Folge 14, Teil C: die Familienkueche, Umbau von sets/kueche.py ueber e11_kueche (beide bleiben unveraendert). Fuer 02 (Teil B) und 07, 08, 11.
Ansichten: h  frueh, 4:55, dunkel, nur das Licht der Dunstabzugshaube      l  frueh, 4:30, Haube und Lampe ueber dem Tisch (11)
           n  Nachmittag, Sonne (02 Leitbild)                               a  Sonntagabend, Abendlicht im Fenster (07)
           k  Sonntagnacht, eine kleine Lampe, Mond (08 Z1)                 m  Montag 5:41, leer, fruehes Morgenlicht (08 Z10)
Masse wie e11_kueche: Fenster Mitte (.1, 2.5), 1.36 breit, z 1.14..2.24, Tisch (1.98, .62), Platte z .745, Kuehlschrank (-3.12, 2.13), Tuer (1.9, 2.5).
Draussen vor dem Fenster der eigene Vorgarten (Rasen z -.35, Lattenzaun y 7.4, Haltestelle, Strasse), OHNE Brot: das kommt als Requisite aus der Engine, welt etwa (.6, 5.6, -.35).
Uhr ueber der Tuer ohne Zeiger, Haken ohne Jacke neben der Tuer, freie Kuehlschranktuer fuer den Fahrplan (alles Requisiten).
Fahrten: sets/fahrten/e14_kueche.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *
import e14_band as band

ALLE = ('h', 'l', 'n', 'a', 'k', 'm')


def flurstueck(v):
    """Hinter der Kuechentuer: Tapete, Vertaefelung, Dielen und die Abstellkammertuer wie im Flur."""
    y0, y1 = 2.7, 4.8
    tp = mat(TAPETE, .9, noise=.04, noise_scale=1.3)
    dielen(1.12, 5.2, y0 - .2, y1, '#c78a50', .15, 0, 5); laeufer(1.2, 5.0, 3.33, 4.17, '#2f6f86', '#f3d9a4', '#d9795c')
    L = [(DX + .1, 1.0)]
    lochwand('x', 1.12, 5.2, y1, -1, FH, tp, L); streifen('x', 1.12, 5.2, y1, -1, FH, TAP2, loecher=L); vertaefelung('x', 1.12, 5.2, y1, -1, L)
    bau(lambda: tuer('latten', '#c9a86a', '#d9bc84'), DX + .1, y1)
    bau(lambda: bild(0, 0, 0, .46, .36, 1), DX - .62, y1, 1.4); bau(lambda: fotokinder(.36, .3, 0), DX + 1.05, y1, 1.42)
    for x in (1.07, 5.25):
        box(x, 3.75, 0, .1, 2.2, FH, tp, 0)
    licht_durch([box(3.15, 3.75, FH, 4.2, 2.2, .05, mat('#fbeed3', .9), 0)])
    point(2.3, 3.7, 2.2, 34 if v == 'a' else 30, '#ffd9a6' if v == 'a' else '#fff2dc', .15)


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
    """Was man durchs Kuechenfenster sieht; leuchtet selbst, damit das Licht der Kueche unberuehrt bleibt."""
    zc, kd, e = DUNKELN[v], KD[v], {'h': .30, 'l': .24, 'n': .75, 'a': .55, 'k': .26, 'm': .62}[v]
    f = lambda c: dunkler(c, 1) if zc is None else band_misch(c, zc, kd)
    m = lambda c, r=.95, **q: mat(f(c), r, emit=e, **q)
    alt_mat = band.mat
    try:
        band.mat = lambda c, r=.9, me=0, emit=0, **q: alt_mat(f(c) if not emit else c, r, 0, emit=max(e, emit), **{a: b for a, b in q.items() if a in ('noise', 'noise_scale')})
        L = neu(lambda: box(0, 40, -8, 90, .1, 40, verlauf([(0, HIMMEL[v][0][1]), (.22, HIMMEL[v][0][1])] + [(.24 + .5 * a, c) for a, c in HIMMEL[v][1:]], 1.0), 0))
        L += neu(lambda: box(0, 14, -.5, 60, 24, .1, m('#77787f'), 0))                                                              # Strasse
        L += neu(lambda: box(0, 5.2, -.4, 44, 4.9, .06, m('#7fae52', noise=.25, noise_scale=3), 0)); L += neu(lambda: box(0, 9.0, -.4, 60, 2.4, .08, m('#d6bda4', noise=.1), 0))
        r = random.Random(4)
        L += neu(lambda: [prism([(-.012, 0), (.012, 0), (r.uniform(-.03, .03), r.uniform(.08, .17))], .004, m(('#6f9f46', '#8fbf5c', '#5f8f40')[i % 3]), (r.uniform(-7, 7), r.uniform(3.2, 7.2), -.34), (0, 0, r.uniform(0, 180))) for i in range(900)])
        L += neu(lambda: [prism([(-.055, 0), (.055, 0), (.055, .82), (0, .92), (-.055, .82)], .03, m('#fff6e4'), (-9 + i * .19, 7.4, -.32)) for i in range(96) if not 3.2 < -9 + i * .19 < 4.5])
        L += neu(lambda: [box(x, 7.45, z, w, .04, .08, m('#f0e2c6'), 0) for x, w in ((-2.9, 12.2), (6.8, 4.6)) for z in (-.05, .32)])
        L += neu(lambda: (cyl(-1.3, 8.3, -.32, .04, 2.6, m('#8a93a3'), seg=12), cyl(-1.3, 8.27, 2.0, .3, .04, m('#f2c53d'), rot=(90, 0, 0)), text('H', -1.3, 8.2, 2.03, .42, m('#3d8f56'), extrude=.004)))
        L += neu(lambda: bau(lambda: [band.haus(x, w, h, *q) for x, w, h, q in ((-12, 8, 5.2, ('#eec48f', '#b8523a', '#3d8f86', .3)), (-3, 7.4, 4.9, ('#dfe3cf', '#8f4a3c', '#3f7fb8', .4)), (6, 8.4, 5.4, ('#f0b9a0', '#a8503c', '#fff1d6', .3)), (15, 8, 5.0, ('#c9d6df', '#b8523a', '#d9624a', .3)))], 0, 21, -.45))
        L += neu(lambda: bau(lambda: [band.baum(x, h, c) for x, h, c in ((-7.6, 6, '#5a8f4a'), (-1.2, 5.4, '#6b9a4c'), (10.6, 6.4, '#4f8550'))], 0, 19.5, -.45))
    finally:
        band.mat = alt_mat
    licht_egal(L)
    if v in 'lk':
        licht_egal(neu(lambda: [ball(r.uniform(-14, 14), 39, r.uniform(7, 20), r.uniform(.04, .08), mat('#ffffff', emit=2), sub=1) for i in range(60)]))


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
        ("plant(3.2, 2.15, 1.0, pot='#3f8fc9')", "bau(waschmaschine, 3.08, 2.17)"),
        ("picture(2.98, YB, 1.55, .46, .56, '#8fd0ff', '#ffe28a')", "bau(lambda: fotokinder(.46, .4, 2), 3.05, YB, 1.5)"),
        ("group(uhr, 1.27, YB - .03, 2.42, 0, .85)", "bau(uhr_leer, 1.27, YB - .012, 2.42)"),
        ("ball(x, y, z, .07, mat('#fff1c0', emit=3), sub=3)", "ball(x, y, z, .07, mat('#fff1c0', emit=%s), sub=3)" % (3 if v in 'la' else 1.2 if v == 'k' else 0)),
        ("mat('#ff9a3c', .5, emit=.55)", "mat('#3a3340', .3)"),
        ("(('#e07a3f', '#4fae45'), ('#3f8fc9', '#7cc04a'), ('#ffc24a', '#3f9550'), ('#e07a3f', '#8ecb5a'))", "(('#e07a3f', '#4fae45'), ('#3f8fc9', '#7cc04a'))"),
        ("pot(WX - .46 + i * .31,", "pot(WX - .56 + i * .17,"),
        ("lampe(2.0, .75, 1.98)", "lampe(1.98, .62, 1.9)"),
        ("    group(chair, TX - .1, TY + .72, 0, 8)\n    group(chair, TX + .74, TY - .02, 0, -82)", "    group(chair, TX - .1, TY + .72, 0, 8); group(chair, TX + .74, TY - .02, 0, -82); group(chair, TX - .76, TY + .02, 0, 86)")],
        bis='# ---------- Kaffeetafel (Ansicht c) ----------')
    i, j = s.index('# Draussen vor dem Fenster'), s.index('# Kacheln\n'); s = s[:i] + "vorgarten(ANS)\n" + s[j:]
    i, j = s.index('with cap() as FLUR:'), s.index('def leaf():'); s = s[:i] + "with cap() as FLUR:\n    flurstueck('a')\nfor sx in (-1, 1):\n    kiste(DX + sx * .515, YB + .15, 0, .03, .1, 2.07, F, 0)\n\n\n" + s[j:]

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
    pendel_ = lambda w=1: (point(1.98, .62, 1.82, 34 * w, '#ffd096', .1), spot(1.98, .62, 1.9, (1.98, .62, 0), 90 * w, '#ffd49c', 115, .7, .1))
    if v == 'n':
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
    render('e14_kueche', v, ANK, exposure=.0 if v == 'n' else .05)
