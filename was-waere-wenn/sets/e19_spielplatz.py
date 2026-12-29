"""Folge 19: Spielplatz mit Doppelschaukel, Montagnachmittag. Meter, x rechts, y nach hinten, z hoch, Boden z 0. Ansicht a. Alle Fahrten schauen nach +y.
GERUEST steht leer: Balken z 2,45 laengs x bei y 0, x -1,75..1,75. Die Schaukeln malt die Engine: links haengt an (-0,95, 0, 2,40) und (-0,49, 0, 2,40), rechts an (0,49, 0, 2,40) und (0,95, 0, 2,40), Brett z 0,46 in Ruhe, Mitte x -0,72 und 0,72. Sie schwingen in y.
RUTSCHE hinten rechts (4,2, 4,5), WIPPE (-4,6, 3,2), Sandkasten (2,6, 1,9), BANK (-3,3, 1,3). ANTON kommt von rechts: anton (2,3, -0,6). Zaun y 9."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g2hilfe import *
from e9_g2hilfe import _g1
from e8_g1hilfe import halme
reset(23); fein()
R = random.Random(3)
terrain(240, 240, mat('#7cc24c', .95, noise=.22, noise_scale=.6), z=-.02, res=6)
def flach(x, y, rx, ry, m, z=0, n=48, rauh=.06):
    P_ = [((1 + rauh * math.sin(i * 3.1) + rauh * .6 * math.sin(i * 1.7 + 1)) * rx * math.cos(i / n * 6.283), (1 + rauh * math.sin(i * 2.3)) * ry * math.sin(i / n * 6.283)) for i in range(n)]
    return prism([(a, b) for a, b in P_], .03, m, (x, y, z), (-90, 0, 0))
flach(0, .1, 3.0, 2.5, mat('#e6c58c', .98, noise=.18, noise_scale=9, bump=.5), .012); flach(4.3, 4.0, 2.2, 1.9, mat('#e2bf86', .98, noise=.18, noise_scale=9, bump=.5), .010)
for s in (-.72, .72):                                                             # ausgetretene Mulden unter den Schaukeln
    flach(s, .05, .42, .75, mat('#c79f68', .98, noise=.2, noise_scale=12, bump=.4), .016, rauh=.03)
hz, rot, blau, gelb = mat('#c98146', .65, wood=True), mat('#e2503c', .45), mat('#3f7fd1', .45), mat('#ffc23a', .45)
for s in (-1, 1):                                                                 # Geruest
    for t in (-1, 1):
        tube([(s * 1.75, 0, 2.47), (s * 1.98, t * 1.05, 0)], .055, rot)
    tube([(s * 1.87, -.52, 1.2), (s * 1.87, .52, 1.2)], .03, gelb); ball(s * 1.75, 0, 2.47, .1, gelb, sub=3)
tube([(-1.85, 0, 2.45), (1.85, 0, 2.45)], .06, blau)
for x in (-.95, -.49, .49, .95):
    cyl(x, 0, 2.37, .035, .09, mat('#8b93a8', .3, .8)); ball(x, 0, 2.385, .035, mat('#8b93a8', .3, .8), sub=2)


def rutsche():
    st = mat('#8b93a8', .35, .7)
    for x in (-.32, .32):
        tube([(x, 1.25, 0), (x, .95, 1.75), (x, .95, 2.45)], .03, blau); tube([(x, .3, 1.7), (x, .3, 0)], .03, blau)
    for i in range(6):
        tube([(-.32, 1.22 - i * .05, .22 + i * .28), (.32, 1.22 - i * .05, .22 + i * .28)], .022, gelb)
    box(0, .62, 1.7, .72, .72, .05, hz, .01)
    P_ = [(.3 - 2.9 * u, 1.75 - 1.62 * (u ** .9) + (.1 * max(0, u - .8) * 5)) for u in [i / 16 for i in range(17)]]
    V, F = [], []
    for y, z in P_:
        V += [(-.3, y, z + .2), (-.26, y, z), (.26, y, z), (.3, y, z + .2)]
    for i in range(16):
        F += [(i * 4 + j, i * 4 + j + 1, i * 4 + j + 5, i * 4 + j + 4) for j in range(3)]
    o = netz9(V, F, mat('#e2503c', .3), 'rutsche', True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .03
    tube([(-.36, .95, 2.45), (.36, .95, 2.45)], .03, gelb); tube([(0, -1.6, .55), (0, -1.6, 0)], .035, blau)


bau(rutsche, 4.4, 5.4, 0, 28)
def wippe():
    cyl(0, 0, 0, .1, .5, blau, bevel=.02); o = box(0, 0, 0, 3.0, .2, .07, hz, .015); o.location = (0, 0, .55); o.rotation_euler = (0, math.radians(11), 0)
    for s in (-1, 1):
        z = .55 - s * 1.2 * math.sin(math.radians(11)); tube([(s * 1.05, -.14, z + .3), (s * 1.05, .14, z + .3)], .02, rot); tube([(s * 1.05, 0, z), (s * 1.05, 0, z + .3)], .02, rot)
bau(wippe, -4.7, 3.6, 0, 24)
for i in range(4):                                                                # Sandkasten
    a = i * 90; bau(lambda: box(0, -.95, 0, 2.0, .18, .24, mat(('#ffc23a', '#e2503c', '#3f7fd1', '#5fae5a')[i], .6), .03), 1.2, 5.0, 0, a + 12)
flach(1.2, 5.0, .9, .9, mat('#efd49a', .98, noise=.15, noise_scale=10, bump=.6), .12); cyl(1.0, 4.7, .13, .07, .13, rot, r2=.09); ball(1.5, 5.1, .16, .11, mat('#efd49a', .98), (1, 1, .8), sub=3)
bench(-3.5, 1.9, 20)
# Zaun, Wege, Baeume, Haeuser
for i in range(46):
    x = -13.8 + i * .6; box(x, 9, 0, .1, .035, .95 + .05 * (i % 2), mat(('#fff3dc', '#f3e2c0')[i % 2], .8, noise=.08), .012)
for z in (.25, .72):
    box(0, 9.04, z, 28, .04, .08, mat('#ead6b0', .8), .01)
box(0, 11.2, -.015, 60, 1.7, .03, mat('#e3cba0', .95, noise=.12, noise_scale=4), 0); box(0, 14.6, -.03, 80, 4.6, .03, mat('#7d7a88', .95, noise=.1), 0)
for x, y, h, s in ((-7.6, 6.6, 5.4, 1.9), (7.9, 7.4, 5.0, 1.7), (-12.2, 9.8, 5.6, 1.9), (12.5, 9.6, 5.4, 1.8)):
    baum9(x, y, h, s, ('#8fb53a', '#d0b04b', '#c98a34') if x < 0 else ('#5fb53a', '#a8cf4b', '#d9a83a'), ('#8fa035', '#a89438'))
WD = [('#ffe09a', '#c65a3a', '#e8705a'), ('#a9d8d0', '#b3533a', '#fff3dc'), ('#f7b8a0', '#a8482f', '#3f8f88'), ('#fbe3b8', '#b9503a', '#3f8f88'), ('#c9cdf0', '#8f4a5a', '#fff3dc')]
for i, x in enumerate((-22, -13.5, -5, 3.5, 12, 20.5)):
    w_, r_, s_ = WD[i % 5]; haus(x, 21.5 + (i % 2) * 1.2, 0, 6.8, 6, 4.8, w_, r_, 0, cols=3, shutters=s_, timber=i % 3 == 1)
rf = lambda x, y: (x / 3.2) ** 2 + (y / 2.7) ** 2 > 1 and ((x - 4.3) / 2.3) ** 2 + ((y - 4) / 2) ** 2 > 1
halme(-10, -5, 10, 8.7, 9000, ('#79c245', '#68b23a', '#93d254'), .1, frei=rf)
_g1.bluemchen(90, -9, -4, 9, 8.5, lambda x, y: 0, frei=lambda x, y: rf(x, y))
blaetter([(R.uniform(-9, 9), R.uniform(-3, 8), .02) for _ in range(130)])
huegelring(48, 90, 11, '#8cc95c', 1, -.2); huegelring(80, 120, 21, '#8fc48a', 4, -.2, wellen=2.0, base=.45)
ZUR = sonne(26, (.9, .42), 4.4, '#ffdca6', .3)
himmelrund([(0, '#fff0d4'), (.12, '#d3e9f6'), (.5, '#6fb8f0'), (1, '#4c9ce4')], .9, ZUR, '#fff0b8', 50, .7)
wolken([(24, 76, 24, 6), (-26, 74, 28, 7), (62, 48, 26, 6)], k=.5)
l = bpy.data.lights.new('fuell', 'SUN'); l.energy, l.color, l.use_shadow, l.angle = 1.0, rgb('#ffeed6')[:3], False, 1.0
o = bpy.data.objects.new('fuell', l); o.rotation_euler = (math.radians(62), 0, math.radians(-14)); bpy.context.scene.collection.objects.link(o)
q = os.environ.get('E15_BLICK'); q = [float(a) for a in q.split(',')] if q else None
camera(*((q[:3], q[3:6], q[6]) if q else ((-1.3, -4.4, 1.35), (.15, .2, 1.22), 27)))
render('e19_spielplatz', 'a', {'links': (-.72, 0, 0), 'rechts': (.72, 0, 0), 'anton': (2.3, -.6, 0)}, samples=int(os.environ.get('E15_S', 0)) or None, exposure=.0)
