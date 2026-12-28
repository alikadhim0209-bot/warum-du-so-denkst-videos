"""Folge 8: Familienkueche im November. Umbau der Kulisse 'kueche' a (Datei bleibt unveraendert).
Ansicht t = heller Tag, a = Abendrot im Fenster (rechts kein Wechsel im Set, das Weggehen macht H.dunkler).
Draussen vor dem Fenster: Haustuer-Vorbau mit zwei Stufen, auf der oberen sitzt eine Figur (-.85, 5.6, z .5); kahle Birke, Zaun, Nachbarhaeuser. Rechts im Fenster keine Blumentoepfe, damit man die Stufe sieht.
Tisch leer, Stuehle links (1.05, .6) und rechts (2.85, .7), Opas Sessel (-2.6, .6), Rauch-Anker 'ofen'.
Fahrten: sets/fahrten/e8_kueche.py"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e7_g1hilfe as g1
import e8_g2hilfe as g8
from bl import *
import bl
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None


def draussen(abend):
    alt = set(bpy.data.objects)
    e = .12 if abend else .3
    S = [(.1, '#ffd08a'), (.2, '#ffb070'), (.34, '#f58f7a'), (.55, '#b98ac0')] if abend else [(.1, '#fdf3e0'), (.3, '#e6eef2'), (.55, '#bcdcf0'), (.8, '#9accf0')]
    box(-2, 15, -1, 34, .1, 14, g1.verlauf(S, 1.0), 0)
    lm = lambda c, k=e, **q: mat(c if not abend else g8.misch(c, '#c97a6a', .28), .9, emit=k, **q)
    box(-2, 8.6, -.1, 26, 12, .1, lm('#a9a85c', noise=.2, noise_scale=1.5), 0)
    # Haustuer-Vorbau
    vx = -.85
    box(vx, 6.75, 0, 1.75, .9, 2.75, lm('#f2cf86', noise=.05), .02)
    box(vx, 6.28, .5, 1.12, .06, 2.05, lm('#fff6e4'), .015); box(vx, 6.24, .5, .92, .05, 1.94, lm('#3d8f86'), .015)
    for z, q in ((.62, .6), (1.42, .8)):
        for dx in (-.21, .21):
            box(vx + dx, 6.21, z, .32, .03, q, lm('#57aaa0') if q < .7 else mat('#ffdf9a', .3, emit=1.1 if abend else .5), .01)
    ball(vx + .37, 6.18, 1.3, .035, g1.mat('#e2ab3c', .3, .7), sub=3)
    for s in (-1, 1):
        o = box(vx + s * .53, 6.6, 2.86, 1.2, 1.5, .1, lm('#b8523a', noise=.2, noise_scale=8), .02); o.rotation_euler.y = math.radians(s * 30)
        box(vx + s * .78, 6.02, .3, .09, .09, 2.5, lm('#fff6e4'), .012)
    prism([(-.9, 0), (.9, 0), (0, .52)], .8, lm('#f2cf86'), (vx, 6.72, 2.7)); ball(vx + .62, 6.2, 1.95, .08, mat('#fff0c0', .4, emit=2.4 if abend else .8), sub=3)
    box(vx, 5.72, 0, 2.0, 1.1, .25, lm('#d9cbb8', noise=.12), .03); box(vx, 5.84, .25, 1.8, .84, .25, lm('#e2d5c2', noise=.12), .03)
    for x, c in ((-2.02, '#c9772c'), (.28, '#a05fc8')):                       # Heidekraut in Toepfen
        cyl(x, 5.75, 0, .17, .3, lm('#c9704e'), r2=.21, bevel=.02)
        for i in range(16):
            a = i * 2.4; ball(x + math.cos(a) * .12, 5.75 + math.sin(a) * .1, .36 + (i % 4) * .05, .06, lm(c), lumpy=.3, sub=2)
    # Zaun, kahle Baeume, Strauch, Nachbarn
    for i in range(46):
        x = -7 + i * .3
        if not -1.9 < x < .2:
            prism([(-.07, 0), (.07, 0), (.07, .92), (0, 1.02), (-.07, .92)], .035, lm('#fff6e4'), (x, 8.0, 0))
    for z in (.28, .72):
        box(-.25, 8.04, z, 14, .035, .09, lm('#fff6e4'), .01)
    g8.kahl(.95, 7.0, 3.6, .085, '#d8cdbd' if not abend else '#b58a84', blatt=90, seed=5, blattr=.055, farben=('#f0c84a', '#e2b23c'))
    g8.kahl(-3.2, 8.8, 5.2, .13, '#7a5638', blatt=120, seed=8, blattr=.07); g8.kahl(2.6, 10.2, 5.0, .12, '#7a5638', blatt=60, seed=9)
    for x, w, hh, c, d in ((-6.4, 4.4, 3.2, '#eec0a0', '#a8503c'), (-1.4, 4.6, 3.6, '#dfe3cf', '#c9553a'), (3.6, 4.4, 3.2, '#f3dcae', '#8f4a3c')):
        box(x, 12.4, 0, w, 3, hh, lm(c), .02); prism([(-w / 2 - .3, 0), (w / 2 + .3, 0), (0, w * .4)], 3.4, lm(d, noise=.2, noise_scale=5), (x, 12.4, hh))
        for i in range(3):
            for z in (.7, 2.0):
                box(x + (i - 1) * w * .3, 10.88, z, .62, .04, .85, mat('#ffd98a', .3, emit=1.2) if abend and (i + int(z)) % 2 == 0 else lm('#8fb4cc'), .01)
    g8.laub(-5, 3.2, 4, 7.8, 420, .06, seed=6)
    for i in range(7):
        a = i * 1.1; ball(1.9 + math.cos(a) * .3, 5.9 + math.sin(a) * .2, .35 + (i % 3) * .16, .3, lm(('#a8783c', '#b8873f')[i % 2], noise=.3, noise_scale=6), lumpy=.35, sub=3)
    for o in bpy.data.objects:
        if o not in alt and o.type != 'LIGHT':
            o.visible_shadow = False


def sessel():
    """Opas Ohrensessel, Vorderseite -y, Sitz z .45."""
    st, st2, hz = mat('#4f8f9a', .95, noise=.12, noise_scale=20), mat('#5fa3ad', .95, noise=.1, noise_scale=20), mat('#8a5a33', .6, wood=True)
    for x in (-.31, .31):
        for y in (-.29, .27):
            cyl(x, y, 0, .028, .16, hz, r2=.036, seg=14)
    box(0, 0, .14, .78, .72, .2, st, .05, seg=4); box(0, -.05, .32, .56, .6, .14, st2, .055, seg=5)
    o = box(0, .3, .32, .76, .2, .86, st, .08, seg=5); o.rotation_euler.x = math.radians(-9)
    o = box(0, .215, .48, .54, .12, .6, st2, .055, seg=5); o.rotation_euler.x = math.radians(-9)
    for s in (-1, 1):
        box(s * .355, -.02, .2, .15, .64, .43, st, .065, seg=5); o = box(s * .345, .23, .72, .1, .26, .4, st, .045, seg=4); o.rotation_euler.x = math.radians(-9)
    for i in range(3):
        ball((i - 1) * .16, .12, .84 + (i % 2) * .09, .016, '#3a6d76', sub=2)
    for i in range(5):                                                      # Decke ueber der Lehne
        box(-.2 + i * .1, .345, .62, .1, .24, .575, mat(('#e2694a', '#fff1d2')[i % 2], .95), .02)
    box(.36, -.1, .63, .17, .3, .012, mat('#fff1d2', .95), .004)


def e8_aus(abend):
    """Ersatz fuer das Licht der Kueche und Zusaetze."""
    if abend:
        light_room(sun=(62, 0, 38), power=1.35, ambient=.52, fill=22, warm='#ffb27c')
        area(DX, 3.7, 2.7, 1.6, 40, '#ffd9a0'); area(WX, 2.95, 1.75, 1.0, 46, '#ff8a4a', rot=(90, 0, 180)); point(TX, TY + .1, 1.85, 22, '#ffd08a', .1)
        bl._world('#ffd2b0', '#ffc8a0', .5)
    else:
        light_room(sun=(54, 0, 38), power=2.35, ambient=.52, fill=34, warm='#fff0dc')
        area(DX, 3.7, 2.7, 1.6, 48, '#fff0cf'); area(WX, 2.95, 1.75, 1.0, 16, '#eaf4ff', rot=(90, 0, 180)); point(2.0, .75, 1.85, 8)
    point(HX, 2.2, 1.66, 3, '#ffd08a')
    draussen(abend)
    group(uhr, DX, YB - .03, 2.5, 0, .8)
    group(sessel, -2.6, .72, 0, 40)
    with cap() as c:
        # linke Wand: Bilder, Stehlampe, Zeitungskorb
        for y, z, w, hh, a, b in ((1.12, 1.5, .52, .42, '#8fd0ff', '#ffe28a'), (.42, 1.42, .46, .58, '#ffb38a', '#fff3d6'), (-.3, 1.56, .5, .4, '#a9e0b0', '#fff3d6'), (-1.1, 1.45, .6, .5, '#c9b0dc', '#ffe28a')):
            group(lambda: picture(0, 0, z, w, hh, a, b, frame='#c98748'), -3.495, y, 0, 90)
        cyl(-3.2, .25, 0, .15, .03, mat('#c98748', wood=True), bevel=.01); cyl(-3.2, .25, .02, .016, 1.5, BRASS); cyl(-3.2, .25, 1.42, .2, .27, mat('#ffe3b0', .9, emit=1.0 if abend else .12), r2=.13)
        if abend:
            point(-3.0, .3, 1.45, 5, '#ffc88a', .12)
        cyl(-3.15, -.45, 0, .17, .26, mat('#d9a35c', .9, noise=.25, noise_scale=26), r2=.2, bevel=.02)
        for i, q in enumerate(('#fff6e4', '#8fd0ff', '#f4eee0')):
            o = box(-3.19 + i * .05, -.45, .08, .02, .24, .34, q, .004); o.rotation_euler.y = math.radians(-8 + i * 7)
        rug(-2.45, .45, .85, .62, '#e2694a', '#ffd9a0')
        # rechte Wand: Bild und Bord vorn
        group(lambda: picture(0, 0, 1.6, .62, .5, '#8fd0ff', '#ffe28a'), 3.495, -.15, 0, -90); box(3.4, -1.15, 1.5, .2, .9, .035, mat(OAK, wood=True), .01)
        for i, q in enumerate(('#5fb0d8', '#f0604d', '#ffc24a', '#5fae8a')):
            cyl(3.4, -1.48 + i * .22, 1.535, .055, .15, mat(q, .4), r2=.065, bevel=.006)


def bau(view):
    ab = view == 'a'
    s = g8.quelle('kueche', (
        ("render('kueche', 'a', {", "render('e8_kueche', '%s', {'du': (1.05, .6, 0), 'papa': (2.85, .7, 0), 'mama': (.12, 1.35, 0), 'becker': (-.45, 1.35, 0), 'opa': (-2.6, .6, 0), 'ofen': (HX, 1.86, .62), 'platte': (TX, TY, .748), 'stufe': (-.85, 5.6, .5), 'fenster': (WX, YB, 1.7), " % view),
        ("o = box(WX - 1.2, 7.4, -1, 14, .1, 8, mat('#7fc9ff', 1, emit=.75), 0)", ""),
        ("for i in range(7):\n    ball(WX - 2.7", "for i in range(0):\n    ball(WX - 2.7"),
        ("for i in range(4):\n    noshadow(ball(WX - 1.0", "for i in range(0):\n    noshadow(ball(WX - 1.0"),
        ("(('#e07a3f', '#4fae45'), ('#3f8fc9', '#7cc04a'), ('#ffc24a', '#3f9550'), ('#e07a3f', '#8ecb5a'))", "(('#e07a3f', '#4fae45'), ('#3f8fc9', '#7cc04a'))"),
        ("pot(WX - .46 + i * .31,", "pot(WX - .54 + i * .2,"),
        ("mat('#ff9a3c', .5, emit=.55)", "mat('#ff9a3c', .5, emit=.9)"),
        ("lampe(2.0, .75, 1.98)", "lampe(1.98, .72, 2.08)"),
        ("ball(x, y, z, .07, mat('#fff1c0', emit=3), sub=3)", "ball(x, y, z, .07, mat('#fff1c0', emit=%d), sub=3)" % (6 if ab else 2)),
        ("group(chair, TX - .1, TY + .72, 0, 8)", "group(chair, TX - .9, TY, 0, 90)"), ("group(chair, TX + .74, TY - .02, 0, -82)", "group(chair, TX + .9, TY, 0, -90)"),
        ("group(uhr, 1.27, YB - .03, 2.42, 0, .85)", ""), ("point(2.0, .75, 1.85, 9)", "e8_aus(%s)" % ab)), bis="vis(FLUR.o, False); vis(GARTEN2.o, True)")
    for a in (r"    cyl\(TX \+ \.05, TY \+ \.05, \.745.*\n", r"    for dx, dy, dz, c in \(\(-\.03.*\n.*\n", r"    cyl\(TX - \.27, TY - \.12, \.745.*\n",
              r"light_room\(sun=\(54.*\n", r"area\(DX, 3\.7.*\n", r"area\(WX, 2\.95, 1\.75.*\n", r"point\(HX, 2\.2.*\n"):
        s, n = re.subn(a, "", s)
        assert n == 1, (n, a)
    s = s.replace("fg=TA.o)", "fg=TA.o, exposure=%s)" % (.08 if ab else -.04))
    exec(compile(s, 'kueche.py', 'exec'), globals())


g1.fein()
box = g1.box
for v in ('t', 'a'):
    if VIEW in (None, v):
        bau(v)
