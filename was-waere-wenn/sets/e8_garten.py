"""Folge 8: Garten im November. Umbau der Versteckecke aus 'garten' c (Datei bleibt unveraendert).
Ansicht t = Nachmittag, n = dunkel, warmes Licht aus dem Kuechenfenster rechts ausserhalb des Bildes, Laterne haengt hinten links am Pfosten (-.95, 1.25).
Lange Gartenbank Mitte (1.05, .3), 4,3 m breit (x -1.1..3.2), Sitz z .46, Vorderseite -y. Laubhaufen (-1.75, .1), 1,6 m breit, .55 hoch. Kahler Apfelbaum (1.75, 2.0). Schuppen (-.95, 3).
Fahrten: sets/fahrten/e8_garten.py"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from bl import *
import e8_g2hilfe as g8
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'garten.py')).read()
_kopf = _s[:_s.index('# ============ a: Geburtstagsfeier')]
_c = _s[_s.index("if WILL in (None, 'c'):"):]
_c = _c[:_c.index('    kam = camera((0, -5.6, 1.4)')]
_c = _c[:_c.index('    # Dicker Baum rechts')]
for _a, _b in (                                                              # Gruen wird Herbst
        ("cols=('#7fcb4e', '#5fae3d', '#458f33'), r=.075", "cols=('#c99a3e', '#b5762f', '#8f8a3c'), r=.075"),
        ("mat('#79c24a', .95, color2='#5fae3b'", "mat('#a9b552', .95, color2='#8f9c45'"),
        ("('#86d050', '#6abb42', '#579f38')", "('#bcc062', '#a3b04f', '#8b9a43')"),
        ("mat('#5aa83e', .9, noise=.35, noise_scale=5, bump=.7)]\n    laub([ball", "mat('#b98f42', .9, noise=.35, noise_scale=5, bump=.7)]\n    laub([ball"),
        ("mat('#66b545', .9, noise=.35, noise_scale=4, bump=.6)]", "mat('#c08a3c', .9, noise=.35, noise_scale=4, bump=.6)]"),
        ("'#7cc36a'", "'#b9ac66'"), ("'#69b56e'", "'#a89a5c'"), ("'#86c95f'", "'#c4b06a'"), ("mat('#4f9e4a', .95, noise=.3)", "mat('#a8743c', .95, noise=.3)")):
    assert _kopf.count(_a) == 1, (_kopf.count(_a), _a)
    _kopf = _kopf.replace(_a, _b)
for _a, _b in (
        ("if WILL in (None, 'c'):", "if True:"),
        ("rasen(-14, -8, 14, 18)", "rasen(-30, -14, 30, 20)"), ("    sonne(-36)\n", ""),
        ("halme(-5, -3.5, 5, 4, 4600)", "halme(-6, -3.6, 6.5, 4, 4600)"),
        ("lattenzaun(-8, 8, 4.3, 1.05)", "lattenzaun(-15, 14, 4.3, 1.05)"), ("hecke(-8, 8, 5.6, 1.45, .55, 700)", "hecke(-15, 14, 5.6, 1.35, .55, 1500, c='#a8803c')"),
        ("baum(-4.6, 6.6, 5.2, 1.6); baum(1.4, 7.2, 5.4, 1.7, c='#4f9e35'); baum(6.5, 6.8, 5, 1.6)",
         "[g8.kahl(a, b, c, .15, blatt=n, seed=i + 3, blattr=.1) for i, (a, b, c, n) in enumerate(((-4.8, 7.0, 5.6, 160), (4.6, 7.4, 5.8, 60), (9.6, 7.0, 5.4, 200), (-10.5, 7.2, 5.6, 40)))]"),
        ("    huegel(); wolke(-9, 34, 12, 1.5); wolke(6, 36, 13.5, 1.6)\n",
         "    house(8.6, 15, 6, 5, 4.6, wall='#f2b98a', roof='#b9503a', cols=3, shutters='#5f7fb0', door=False); house(-12.5, 15, 6, 5, 4.6, wall='#a9cfc0', roof='#cf5f3c', cols=3, door=False); huegel()\n"),
        ("i in range(16):\n        ball(sx + .34", "i in range(16):\n        ball(sx + .34"),
        ("('#ff5f7f', '#ffd23e', '#ffffff')", "('#b06fc8', '#ffffff', '#d98ac0')")):
    assert _c.count(_a) == 1, (_c.count(_a), _a)
    _c = _c.replace(_a, _b)
exec(compile(_kopf, 'garten.py', 'exec'), globals())


def bank(x, y, w):
    """Lange Gartenbank mit fuenf Fuessen, Sitz z .46."""
    hz, hz2, g = mat('#b5703a', wood=True), mat('#a8652f', wood=True), mat('#3f8f88', .5)
    for i in range(4):
        box(x, y - .2 + i * .125, .415, w, .11, .045, (hz, hz2)[i % 2], .014)
    for i in range(3):
        o = box(x, y + .275 + i * .025, .57 + i * .145, w, .035, .115, (hz2, hz)[i % 2], .012); o.rotation_euler.x = math.radians(-9)
    for i in range(5):
        q = x - w / 2 + .16 + i * (w - .32) / 4
        for dy in (-.19, .17):
            box(q, y + dy, 0, .06, .06, .42, g, .012)
        box(q, y - .01, .375, .055, .46, .04, g, .01); o = box(q, y + .33, .38, .05, .045, .58, g, .012); o.rotation_euler.x = math.radians(-9)
        if i in (0, 4):
            box(q, y - .02, .64, .07, .46, .045, hz, .014); box(q, y - .2, .42, .05, .05, .23, g, .01)


def laterne(x, y, an):
    p = mat('#3b3f55', .5)
    cyl(x, y, 0, .028, 2.05, p, seg=14); cyl(x, y, 0, .08, .05, p, r2=.05)
    tube([(x, y, 1.98), (x + .06, y - .02, 2.12), (x + .2, y - .06, 2.16), (x + .3, y - .09, 2.08), (x + .3, y - .09, 1.98)], .016, p)
    a, b = x + .3, y - .09
    cyl(a, b, 1.6, .1, .03, p, seg=6); cyl(a, b, 1.87, .13, .1, p, r2=.03, seg=6); cyl(a, b, 1.63, .078, .24, mat('#fff0c0', .3, emit=5 if an else .25), seg=6)
    for i in range(6):
        q = i * 1.047; cyl(a + math.cos(q) * .088, b + math.sin(q) * .088, 1.62, .007, .26, p, seg=6)
    if an:
        point(a, b - .16, 1.72, 22, '#ffc36a', .1)


def bau(v):
    nacht = v == 'n'
    exec(compile(_c, 'garten.py', 'exec'), globals())
    bank(1.05, .3, 4.3)
    g8.kahl(1.75, 2.0, 5.0, .2, '#8a6238', blatt=130, seed=21, tiefe=6, gab=.5, blattr=.075, farben=('#e2b23c', '#d9862e', '#c95f2c'))
    for i in range(6):                                                       # Wurzelansatz, letzte Aepfel im Gras
        a = i * 1.05; stab((1.75 + math.cos(a) * .1, 2.0 + math.sin(a) * .1, .22), (1.75 + math.cos(a) * .42, 2.0 + math.sin(a) * .42, -.03), .07, mat('#8a6238', .9), .025)
    for x, y in ((1.2, 1.55), (2.35, 1.7), (2.5, 1.35)):
        ball(x, y, .055, .055, mat('#d8432f', .4), sub=3)
    g8.laubhaufen(-1.75, .1, .82, .56, 2300, blattr=.075)
    g8.laub(-7, -3.6, 7, 4.1, 1500, .06, z=.045, frei=((1.0, -.3, .5), (.2, -.3, .5)))
    g8.laub(0, 0, 0, 0, 620, .062, z=.04, dicht=(1.75, 1.9, 1.0), seed=6); g8.laub(0, 0, 0, 0, 420, .062, z=.04, dicht=(-1.75, -.1, .75), seed=7)
    g8.laub(-1.05, .12, 3.1, .5, 16, .055, z=.47, seed=9)
    # Rechen lehnt am Schuppen vorn, Schubkarre mit Laub, Busch und Vogelhaus
    x, y = -3.05, 1.75
    r = mat('#d99a5c', **HOLZ); g = mat('#3f8f88', .5)
    prism([(-.24, .27), (.24, .27), (.46, .62), (-.5, .62)], .5, g, (x, y, 0), bevel=.02)
    cyl(x - .52, y, .02, .16, .07, '#3a3f55', rot=(90, 0, 0), bevel=.015).location.z = .17
    for s in (-1, 1):
        stab((x - .5, y + s * .05, .17), (x + .95, y + s * .24, .52), .02, r); stab((x + .28, y + s * .2, .36), (x + .36, y + s * .22, .0), .018, g)
    alt = set(bpy.data.objects); g8.laubhaufen(x - .02, y, .42, .22, 420, blattr=.06)
    for o in set(bpy.data.objects) - alt:
        o.location.z += .58
    busch(-4.3, .6, .75, c='#a8803c'); busch(4.6, 1.5, .8, c='#a86a34'); busch(-5.2, 2.6, .8, c='#8f8a3c'); busch(4.9, 3.3, .7, c='#a8803c')
    cyl(3.9, 2.9, 0, .04, 1.7, r, seg=12); box(3.9, 2.9, 1.7, .34, .28, .03, r, .008); box(3.9, 2.95, 1.73, .24, .18, .2, mat('#e8503f', .6), .01); cyl(3.9, 2.85, 1.83, .04, .02, '#3a2a2a', rot=(90, 0, 0), seg=16)
    for s in (-1, 1):
        o = box(3.9 + s * .085, 2.92, 1.95, .24, .3, .02, mat('#3f8f88', .6), .006); o.rotation_euler.y = math.radians(s * 38)
    laterne(-.95, 1.25, nacht)
    if nacht:
        g8.himmel([(0, '#7a6fb4'), (.08, '#5f63b4'), (.3, '#4454a4'), (.8, '#2f3f8c')], .62)
        bl._sun((54, 0, 52), 1.25, '#a9bcff', 3)
        area(6.5, -4.6, 2.6, 1.8, 420, '#ffc070', rot=(66, 0, 42))          # Kuechenfenster rechts vorn
        for k, m in bl._mats.items():                                        # Fenster der Nachbarn warm
            if len(k) == 10 and k[0] in ('#bfe6ff', '#8fc8ea') and k[3]:
                b = m.node_tree.nodes.get('Principled BSDF'); b.inputs['Emission Color'].default_value = rgb('#ffcf7a'); b.inputs['Emission Strength'].default_value = 1.2; b.inputs['Base Color'].default_value = rgb('#ffcf7a')
        ex = .32
    else:
        light_day(sun=(57, 0, -40), power=3.2, sky='#8fc0ea', sky2='#f4e6cc', ambient=.8, soft=2, warm='#ffe2b4')
        ex = .12
    camera((2.6, -4.7, 1.6), (.1, .4, .95), 27)
    render('e8_garten', v, {'opa': (.7, .3, 0), 'du': (-.25, .3, 0), 'haufen': (-1.75, .1, 0), 'schlaf1': (1.5, .3, 0), 'schlaf2': (2.2, .3, 0), 'schlaf3': (2.9, .3, 0), 'quer': (1.9, -.7, 0),
                            'laterne': (-.65, 1.16, 1.74), 'baum': (1.75, 2.0, 0)}, exposure=ex)


for v in ('t', 'n'):
    if VIEW in (None, v):
        bau(v)
