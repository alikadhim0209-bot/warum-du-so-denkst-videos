"""Laderaum des Pizza-Dreirads bei Nacht (Folge 6). Kasten innen 2.0 x 2.4 x 1.7 m, Boden z 0, Strasse draussen z -.55, hinten (y -1.2) offen.
Links und rechts Borde mit roten Warmhaltetaschen, vorn eine Luke zum Fahrer (Mitte (0, 1.18, 1.1), .8 x .56 m): Oles Ruecken ist ein Requisit am Anker 'luke'.
Sitzkisten fuer Matti und DU (oben z .28). Die schwankende Lampe (e6_lampe, art laderaum) haengt am Haken (0, .1, 1.62). Ansicht: n."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e6_haus_bau as H6
from e6_g2hilfe import ansichten

ROT, ROT2, CR, DK = '#d9402f', '#b8332a', '#fff0d8', '#33344e'


def tasche(x, y, z, w=.5, h=.17, rot=0, c=ROT, t=.4):
    """Warmhaltetasche: flach, gepolstert, mit hellem Rand, Klett und Griff."""
    def f():
        m = mat(c, .7, noise=.05, noise_scale=8)
        box(0, 0, 0, w, t, h, m, .045)
        box(0, 0, h * .62, w + .012, t + .012, .014, mat('#ffb0a0', .6), .004)
        for s in (-1, 1):
            box(s * w * .28, -t / 2 - .004, h * .16, .05, .012, h * .6, mat(DK, .7), .004)
        tube([(-.09, -t / 2 - .012, h * .3), (-.08, -t / 2 - .05, h * .5), (.08, -t / 2 - .05, h * .5), (.09, -t / 2 - .012, h * .3)], .012, mat(DK, .6))
        cyl(0, 0, h - .004, .11, .008, mat('#ffd98a', .7), seg=32); cyl(0, 0, h + .002, .085, .006, mat('#f2a23a', .7), seg=32)
        for a, q in ((.4, .045), (2.2, .05), (4.2, .04), (5.4, .055)):
            cyl(math.cos(a) * q, math.sin(a) * q, h + .005, .018, .005, mat('#d8342c', .6), seg=14)
    H6.gruppe(f, x, y, z, rot)


def karton(x, y, z, rot=0):
    H6.gruppe(lambda: (box(0, 0, 0, .4, .4, .045, mat('#e8c896', .9), .005), box(0, -.201, .01, .2, .004, .02, mat(ROT, .8), 0)), x, y, z, rot)


def kasten():
    innen, rippe, holz = mat('#c9d3e2', .5, noise=.04), mat('#aab6cc', .5), mat('#b5794a', .7, wood=True)
    aussen = mat('#d9482f', .45)
    for i in range(10):                                                            # Bretterboden
        box(-.9 + i * .2, -.03, -.05, .194, 2.42, .05, holz, .005)
    box(0, 0, -.2, 2.1, 2.44, .14, mat(DK, .6), .02)
    for s in (-1, 1):
        box(s * 1.03, 0, 0, .05, 2.4, 1.72, innen, 0); box(s * 1.075, 0, -.1, .04, 2.46, 1.86, aussen, .02)
        for k in range(6):
            box(s * .995, -1.05 + k * .42, 0, .03, .05, 1.7, rippe, .008)
        for z in (.62, 1.16):                                                      # Borde mit Kante
            box(s * .8, .05, z, .4, 2.1, .03, mat('#8f9cb8', .5), .008); box(s * .595, .05, z + .01, .02, 2.1, .06, mat('#e2ab3c', .4, .4), .006)
        box(s * .95, -1.215, 0, .1, .05, 1.72, mat(CR, .5), .012)
        for z in (.35, .55):
            cyl(s * 1.06, -1.26, z, .05, .03, mat('#ff5a3c', .4, emit=1.6 if z == .35 else .3), rot=(90, 0, 0), bevel=.006)
    box(0, 0, 1.7, 2.1, 2.4, .05, innen, 0); box(0, 0, 1.75, 2.2, 2.5, .05, aussen, .02); box(0, -1.215, 1.64, 2.0, .05, .1, mat(CR, .5), .012)
    box(0, -1.24, -.1, 2.0, .06, .1, mat('#8f9cb8', .4, .4), .012)
    for k in range(5):
        box(0, -.95 + k * .5, 1.67, 2.0, .05, .03, rippe, .008)
    # Vorderwand mit Luke
    for a, b, z0, z1 in ((-1, -.4, 0, 1.7), (.4, 1, 0, 1.7), (-.4, .4, 0, .82), (-.4, .4, 1.38, 1.7)):
        box((a + b) / 2, 1.215, z0, b - a, .04, z1 - z0, innen, 0)
    for a in (-.41, .41):
        box(a, 1.18, .8, .05, .06, .6, mat(CR, .5), .012)
    for z in (.79, 1.36):
        box(0, 1.18, z, .87, .06, .05, mat(CR, .5), .012)
    # Haken der Lampe, Netz mit Papier, Notizbrett
    tube([(0, .1, 1.67), (0, .1, 1.63), (.03, .1, 1.61), (0, .1, 1.59)], .008, mat('#4a5070', .4, .5))
    cyl(0, .1, 1.655, .06, .02, mat('#8f9cb8', .4, .4), bevel=.004)
    box(-.68, 1.185, 1.42, .4, .02, .24, mat('#c98b52', .9), .008)
    for x, z, c, r in ((-.78, 1.47, '#fff6e0', -6), (-.62, 1.49, '#ffd98a', 5)):
        o = box(x, 1.17, z, .12, .006, .14, mat(c, .9), .002); o.rotation_euler = (0, math.radians(r), 0)
    # Taschen: links und rechts gestapelt
    for s in (-1, 1):
        for y in (-.78, -.2, .38, .92):
            tasche(s * .79, y, .65, .5, .17 + random.uniform(-.01, .02), s * 90 + random.uniform(-3, 3), ROT if random.random() < .75 else '#e8553c')
            if y != -.2:
                tasche(s * .79, y, .84, .5, .16, s * 90 + random.uniform(-4, 4), '#e8553c' if s > 0 else ROT)
            tasche(s * .79, y, 1.19, .5, .17, s * 90 + random.uniform(-3, 3), ROT if y < .5 else '#e8553c')
        for y in (-.85, .05, .85):                                                 # unten: Taschen am Boden
            tasche(s * .79, y, 0, .5, .19, s * 90, ROT); tasche(s * .79, y, .2, .5, .17, s * 90 + random.uniform(-4, 4), '#e8553c' if y < 0 else ROT)
    for k in range(5):
        karton(-.785, -.2, .83 + k * .048, random.uniform(-5, 5))
    # zwei Sitzkisten, Decke
    for x, y, c in ((-.33, .48, '#4f9fd0'), (.33, .52, '#5fae8a')):
        box(x, y, 0, .44, .4, .24, mat('#c98b52', .75, wood=True), .012); box(x, y, .235, .45, .41, .045, mat(c, .95, noise=.08), .02)
    box(0, 1.0, 0, .5, .3, .2, mat('#8f9cb8', .5), .02); box(0, 1.0, .2, .42, .24, .05, mat('#ffd98a', .95), .02)


def fahrerplatz():
    """Hinter der Luke: Kabine mit Scheibe, dahinter die nasse Strasse im Scheinwerferlicht."""
    box(0, 2.75, -.55, 1.7, .1, 1.35, mat('#8a2f2a', .6), .02); box(0, 2.62, .78, 1.6, .3, .07, mat('#4a3040', .7), .02)
    for s in (-1, 1):
        box(s * .86, 2.0, -.5, .06, 1.5, 2.2, mat('#8a2f2a', .6), .02); box(s * .8, 2.76, .8, .08, .08, .95, mat(CR, .5), .02)
    box(0, 2.0, 1.72, 1.8, 1.6, .06, mat('#8a2f2a', .6), .02); box(0, 2.76, 1.62, 1.7, .08, .1, mat(CR, .5), .02)
    tube([(-.36, 2.35, .98), (-.1, 2.42, 1.0), (.1, 2.42, 1.0), (.36, 2.35, .98)], .02, mat('#2b2f45', .5)); cyl(0, 2.42, .8, .03, .22, mat('#2b2f45', .5))


def strasse():
    Z = -.55
    box(0, 0, Z - .05, 7.4, 160, .05, mat('#3f4766', .13, noise=.35, color2='#2f3654', noise_scale=.9, bump=.05), 0)
    for i in range(30):
        box(-1.8, -44 + i * 4, Z, .12, 1.9, .006, mat('#c9cede', .5), 0)
    for s in (-1, 1):
        box(s * 3.4, 0, Z, .12, 160, .006, mat('#c9cede', .5), 0)
        box(s * 24, 0, Z - .06, 41, 160, .07, mat('#33584a', .95, noise=.3, noise_scale=1.4), 0)
        for i in range(12):
            y = -30 + i * 7
            box(s * 4.2, y, Z, .12, .12, 1.0, mat('#e8ecf6', .6), .03); box(s * 4.2, y - .064, Z + .7, .08, .01, .16, mat('#ff8a3c', .4, emit=.8), .004)
            H6.gruppe(lambda: tree(0, 0, random.uniform(5, 7), '#3f7a52', s=1.3), s * random.uniform(7, 12), y + 2, Z)


A6 = {'matti': (-.33, .44, .28), 'du': (.33, .48, .28), 'luke': (0, 1.24, 1.1), 'fahrer': (0, 1.85, -.1), 'lampe': (0, .1, 1.6), 'mitte': (0, -.2, 0), 'pizza': (0, -.05, 0), 'hinten': (0, -1.1, 0)}
for ANS in ansichten('n'):
    reset(9)
    kasten(); fahrerplatz(); strasse()
    bl._world('#2c376e', '#5a68aa', .75)
    bl._sun((52, 0, -30), .8, '#9fb2ff', 3)
    point(0, .1, 1.3, 26, '#ff9a5a', .09)
    area(.2, -1.7, 1.9, 1.0, 16, '#ffb27a', (55, 0, 0))
    point(0, 2.2, 1.45, 5, '#ffc88a', .1)
    for x in (-.5, .5):                                                            # Scheinwerfer auf die Strasse
        l = bpy.data.lights.new('sw', 'SPOT'); l.energy, l.color, l.spot_size, l.spot_blend = 900, rgb('#ffe9b0')[:3], math.radians(46), .6
        o = bpy.data.objects.new('sw', l); o.location = (x, 3.1, .3); o.rotation_euler = (math.radians(80), 0, 0); bpy.context.scene.collection.objects.link(o)
    camera((.5, -2.6, 1.05), (0, .4, .7), 28)
    render('e6_dreirad', ANS, A6, exposure=.12)
