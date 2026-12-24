"""Wiese vor dem Ortsschild von Obernicken (Folge 3). Nach +y: Schild, Weg, Stadt mit Turm. Nach -y: Weide, Huegel. Abendlicht."""
from bl import *
reset(31)
G = '#74bd4a'
terrain(160, 160, mat(G, .95, noise=.22, noise_scale=.5, color2='#5aa83c'), amp=0)
# Weg von Sueden in die Stadt
pts = [(math.sin(y * .09) * 1.6 + .4 - y * .012, y) for y in range(-60, 62, 2)]
W = 1.35
me = bpy.data.meshes.new('weg'); V = []; F = []
for i, (x, y) in enumerate(pts):
    V += [(x - W, y, .02), (x + W, y, .02)]
    if i:
        F.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
me.from_pydata(V, [], F); o = bpy.data.objects.new('weg', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat('#dcb989', .95, noise=.18, noise_scale=2.2, color2='#c9a06c'))
def weg(x, y):
    return abs(x - (math.sin(y * .09) * 1.6 + .4 - y * .012)) < W + .06
# Halme: dichte Bueschel nahe am Geschehen
def halme(x0, y0, x1, y1, n, h, cols):
    M_ = [mat(c, .9) for c in cols]
    for q, m_ in enumerate(M_):
        V, F = [], []
        for _ in range(n // len(M_)):
            x, y = random.uniform(x0, x1), random.uniform(y0, y1)
            if weg(x, y):
                continue
            for _b in range(4):
                a, l = random.uniform(0, 6.28), h * random.uniform(.6, 1.25); bx, by = x + random.uniform(-.05, .05), y + random.uniform(-.05, .05); w = .012
                k = len(V); V += [(bx - w * math.cos(a), by - w * math.sin(a), 0), (bx + w * math.cos(a), by + w * math.sin(a), 0), (bx + random.uniform(-.05, .05), by + random.uniform(-.05, .05), l)]; F.append((k, k + 1, k + 2))
        me = bpy.data.meshes.new('h'); me.from_pydata(V, [], F); o = bpy.data.objects.new('h', me); bpy.context.scene.collection.objects.link(o); me.materials.append(m_)
halme(-9, -9, 9, 9, 26000, .1, ('#8fd05a', '#6fbf45', '#5aa83c'))
halme(-24, -24, 24, 24, 24000, .15, ('#82c653', '#64b340'))
for a in ((-9, -8, -1.6, 8), (2.6, -8, 9, 8), (-20, 6, -4, 22), (5, 6, 20, 22), (-20, -24, -3, -8), (4, -24, 20, -8)):
    flowers(*a, n=46)
# Ortsschild (gelb), Schrift nach -y
SX, SY = -1.75, 2.2
for d in (-.82, .82):
    cyl(SX + d, SY, 0, .05, 2.35, '#8b93ad')
box(SX, SY - .06, 1.32, 2.1, .06, 1.0, '#2b2a35', .05); box(SX, SY - .1, 1.36, 2.02, .04, .92, '#ffd21f', .04)
text('Obernicken', SX, SY - .125, 1.86, .4, '#2b2a35', extrude=.004); text('800 Einwohner', SX, SY - .125, 1.52, .2, '#2b2a35', extrude=.004)
# Weidezaun rechts und hinten
def zaun(x0, y0, x1, y1):
    n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 1.8)); r = math.degrees(math.atan2(y1 - y0, x1 - x0)); L = math.hypot(x1 - x0, y1 - y0)
    for i in range(n + 1):
        u = i / n; cyl(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0, .07, 1.15, mat('#a8703f', .85, wood=True))
    for z in (.45, .85):
        box((x0 + x1) / 2, (y0 + y1) / 2, z, L, .05, .11, mat('#bd8450', .8, wood=True), .015, r)
zaun(5.6, 6.5, 5.9, -9); zaun(5.6, 6.5, 22, 9); zaun(-5.5, 7, -22, 9)
for x, y, h in ((-7.4, 5.4, 4.6), (9.5, 11, 5.4), (-11, 13, 6), (14, 4, 5.2), (-13, -6, 5.6), (12, -15, 6), (-8, -17, 5.2), (4.6, -23, 5.8)):
    tree(x, y, h, random.choice(['#55a83a', '#4d9a36', '#69b544']), s=1.35)
for x, y, r in ((-4.6, 4.6, .55), (4.4, 7.4, .6), (-6.5, -4.5, .6), (7.4, -6.6, .7)):
    bush(x, y, r)
# Die Stadt in der Ferne
for x, y, w, wall, roof in ((-9, 40, 6, '#f6dfb2', '#b8493a'), (-2.8, 42, 6, '#ffd3a0', '#c9583a'), (8.6, 42, 6.4, '#f7b59a', '#a9483a'), (15.4, 40, 6, '#bfe0d4', '#c0503a'), (-15.5, 43, 6, '#ffe2a0', '#c9583a'), (22, 45, 6, '#f6dfb2', '#b8493a'), (4, 49, 6, '#d8e6f0', '#b04a38'), (-7, 51, 6, '#f7c9a8', '#b8493a')):
    house(x, y, w, 5, 5.4, wall, roof, 0, 2, 3, True, '#3f8f88')
box(2.6, 44, 0, 4.0, 4.0, 14.5, mat('#ead7ae', .85, noise=.1), .1); cyl(2.6, 41.95, 10.6, 1.25, .12, '#fffaf0', rot=(90, 0, 0)); box(2.6, 44, 14.5, 4.5, 4.5, .4, '#c9a878', .05); cyl(2.6, 44, 14.9, 3.4, 4.6, '#b8493a', r2=.05, seg=4, smooth=False)
for a, d, r, h, c in ((90, 150, 60, 20, '#86c069'), (60, 140, 55, 26, '#7cb85a'), (120, 140, 55, 24, '#93cc74'), (30, 130, 55, 18, '#86c069'), (150, 130, 55, 22, '#7cb85a'), (180, 120, 50, 18, '#93cc74'), (210, 125, 55, 22, '#86c069'), (240, 130, 55, 18, '#7cb85a'), (270, 130, 60, 24, '#93cc74'), (300, 130, 55, 20, '#86c069'), (330, 125, 55, 24, '#7cb85a'), (0, 125, 50, 20, '#93cc74')):
    ball(math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, -2, r, mat(c, 1, noise=.15, noise_scale=.1), scale=(1, 1, h / r), sub=5)
for x, y, z, s in ((-40, 110, 48, 5), (28, 120, 60, 5.5), (70, 95, 44, 4.5), (-90, 60, 46, 5), (-34, -110, 44, 5), (30, -120, 52, 5.5), (95, -20, 48, 5)):
    cloud(x, y, z, s)
light_day(sun=(58, 0, -52), power=3.5, sky='#6db8ea', sky2='#ffe3bd', ambient=.85, warm='#ffcf8a', soft=1.8)
camera((0, -6, 1.5), (0, 2, 1.4), 27)
render('ortsschild', 'a', {'schild': (SX, SY, 0), 'mitte': (0, 0, 0)})
