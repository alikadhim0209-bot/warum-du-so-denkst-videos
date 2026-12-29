"""Folge 20: einzelne Dinge freigestellt nach ep20-geschenke/platten (siehe e20_bild.py). python3 sets/e20_dinge.py [name,name]
fahrrad1 fahrrad2 (haengen am Band, Schleife oben), stuhl, torte, baumkrone, topf (leer, offen, Suppe malt JS)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e20_bild as eb
NUR = sys.argv[1].split(',') if len(sys.argv) > 1 else None


def licht(): light_day(sun=(48, 0, -30), power=3.0, sky='#8fc4f4', sky2='#fff0dc', ambient=.6, soft=1.6); area(0, -3.4, 2.0, 3, 60, '#fff0d8', rot=(68, 0, 0))


def schleife(x, y, z, s, m):
    for q in (-1, 1):
        o = ball(x + q * .11 * s, y, z + .02 * s, .1 * s, m, scale=(1.2, .45, .72), sub=3); o.rotation_euler = (0, -q * .5, 0)
        tube([(x, y, z), (x + q * .06 * s, y - .02, z - .12 * s), (x + q * .13 * s, y - .02, z - .24 * s)], .018 * s, m)
    ball(x, y, z, .05 * s, m, sub=3)


def rad(c, s):
    def f():
        src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e10_g1hilfe.py')).read(); a = src.index('def fahrrad('); src = src[a:]; b = (src + '\n\n\n').index('\n\n\n'); g = dict(globals()); exec(src[:b], g); g['fahrrad'](c, '#f7e8cb')
        m = mat(s, .3); schleife(0, -.04, .78, 1.35, m)
        for x in (-.52, .52): tube([(x + math.cos(t) * .335, -.03, .33 + math.sin(t) * .335) for t in [.5, .8, 1.1]], .012, m)
    return f


def stuhl():
    h = mat('#d9934e', .5, wood=True, noise=.2); box(0, 0, .43, .42, .42, .045, h, .015)
    for sx in (-1, 1):
        for sy in (-1, 1): box(sx * .18, sy * .18, 0, .045, .045, .43 if sy < 0 else .95, h, .01)
    for z in (.62, .8): box(0, .18, z, .36, .03, .09, h, .01)


def torte():
    cyl(0, 0, 0, .2, .02, mat('#ffffff', .25), r2=.22, bevel=.005); cyl(0, 0, .02, .16, .11, mat('#ffe9d2', .6), bevel=.02); cyl(0, 0, .12, .165, .03, mat('#ff8ab0', .4), bevel=.012)
    for i in range(10): cyl(math.cos(i * .628) * .11, math.sin(i * .628) * .11, .14, .007, .08, mat(('#3f8fd0', '#ffd23e', '#37a86b')[i % 3], .5)); ball(math.cos(i * .628) * .11, math.sin(i * .628) * .11, .235, .012, mat('#ffb03a', emit=2), scale=(.7, .7, 1.4), sub=2)


def topf():
    m = mat('#cf4a40', .3, .1); d = mat('#8f2f2c', .5); n = 40
    ring = [(math.cos(i / n * 6.283), math.sin(i / n * 6.283)) for i in range(n)]
    cyl(0, 0, 0, .19, .02, m, bevel=.01)
    import bmesh
    V, F = [], []
    for z, r in ((.01, .18), (.05, .2), (.24, .205), (.25, .212), (.25, .19), (.24, .186), (.06, .182)): V += [(a * r, b * r, z) for a, b in ring]
    for j in range(6): F += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    me = bpy.data.meshes.new('t'); me.from_pydata(V, [], F)
    for p in me.polygons: p.use_smooth = True
    bl._link(bpy.data.objects.new('t', me), m); cyl(0, 0, .058, .18, .004, d)
    for s in (-1, 1): tube([(s * .2, -.05, .19), (s * .26, -.04, .2), (s * .26, .04, .2), (s * .2, .05, .19)], .014, mat('#3a2c30', .5))


def krone():
    random.seed(5); tree(0, 0, 5.2, s=1.35)


DINGE = {'fahrrad1': (rad('#2f8fdc', '#ffe28a'), ((.9, -4.4, 1.0), (0, 0, .5), 50), (0, 0, .78), .7), 'fahrrad2': (rad('#e2453a', '#ffffff'), ((-1.1, -4.4, .2), (0, 0, .5), 50), (0, 0, .78), .7),
         'stuhl': (stuhl, ((-1.3, -3.4, 1.2), (0, 0, .45), 60), (0, 0, 0), .55), 'torte': (torte, ((0, -3, 1.0), (0, 0, .1), 90), (0, 0, 0), .4),
         'topf': (topf, ((0, -2.2, .85), (0, 0, .13), 70), (0, 0, 0), .8), 'baumkrone': (krone, ((0, -11, 3.4), (0, 0, 3.4), 45), (0, 0, 3.6), .9)}
for n, (f, kam, dreh, m) in DINGE.items():
    if NUR and n not in NUR: continue
    reset(20); licht(); bpy.context.scene.view_settings.exposure = .1; f(); bpy.context.view_layer.update()
    eb.bild(n, [o for o in bpy.context.scene.objects if o.type != 'LIGHT'], kam, dreh, m, 12)
os._exit(0)
