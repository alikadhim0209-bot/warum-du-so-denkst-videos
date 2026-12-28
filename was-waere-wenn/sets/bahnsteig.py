"""Set bahnsteig (Folge 2): Gleis 2. Bahnsteig y -3..1.2 (Kante bei 1.2), Gleis dahinter, Bahnhofsgebaeude und Baeume gegenueber."""
from bl import *
import bl
reset(17)
pf = mat('#d8cdbb', .9, noise=.12, noise_scale=2)
box(0, -2.0, -.3, 60, 6.4, .3, pf, .02)
for i in range(60):
    box(-30 + i, .85, .0, .96, .3, .012, mat('#f4f1e6', .8), .004)
for i in range(40):
    for j in range(5):
        if (i + j) % 2:
            box(-20 + i, -4 + j, .0, .98, .98, .006, mat('#cfc2ae', .9, noise=.1), .003)
box(0, 1.17, -.32, 60, .12, .36, mat('#b8ab98', .9), .02)
box(0, 3.4, -1.0, 80, 4.6, .1, mat('#9b8f86', 1, noise=.5, noise_scale=9, bump=.8), 0)
for i in range(70):
    box(-35 + i * 1.0, 2.9, -.92, .26, 2.3, .12, mat('#7a5236', .9, wood=True), .02)
for y in (2.18, 3.62):
    box(0, y, -.8, 80, .07, .14, mat('#b9bfca', .3, .8), .01)
# gegenueber: Mauer, Hecke, Bahnhof
box(0, 6.0, -1, 80, .5, 1.5, mat('#c98f6a', .9, noise=.15), .03); hedge(-40, 6.9, 40, 6.9, 1.6, 1.0, '#4d9a3a')
house(-6, 14, 12, 6, 6.2, '#f3c98a', '#b5533a', 0, 2, 5, True, '#3f7f78'); house(9, 15, 8, 6, 5.4, '#bfe0d4', '#c65a3a', 0, 2, 3)
for i in range(16):
    tree(-38 + i * 5 + random.uniform(-1, 1), random.uniform(19, 24), random.uniform(5, 7), random.choice(('#4f9e35', '#66b548')), s=1.6)
# Dach auf Saeulen
for x in (-9, -3, 3, 9):
    cyl(x, -2.6, 0, .11, 3.3, mat('#2f7f78', .5), bevel=.02); cyl(x, -2.6, 0, .2, .2, mat('#2f7f78', .5), bevel=.03)
    tube([(x, -2.6, 2.6), (x, -1.5, 3.3)], .05, mat('#2f7f78', .5)); tube([(x, -2.6, 2.6), (x, -3.7, 3.3)], .05, mat('#2f7f78', .5))
box(0, -2.6, 3.3, 26, 4.2, .12, mat('#e8dcc2', .8), .03); box(0, -.52, 3.22, 26, .08, .28, mat('#e8553c', .6), .02)
# Schilder
box(0, -.7, 2.28, 2.3, .1, .62, mat('#2f56a8', .5), .03); text('GLEIS 2', 0, -.77, 2.6, .4, '#ffffff', extrude=.01)
for s in (-1, 1):
    tube([(s * .9, -.7, 2.88), (s * .9, -.7, 3.3)], .02, '#3b3f55')
for x in (-4.5, 6):
    box(x, 1.02 - 3.7, 2.35, 1.9, .1, .5, mat('#2f56a8', .5), .03)
# Lautsprecher (kaputt, haengt schief)
o = cyl(-1.9, -1.0, 2.75, .05, .3, mat('#9aa3b5', .5), r2=.2, rot=(70, 0, 25), bevel=.01); tube([(-1.9, -1.0, 2.9), (-1.85, -.95, 3.3)], .015, '#3b3f55')
bench(-5.2, -1.6, 0, '#b5703a'); bench(4.6, -1.6, 0, '#b5703a')
cyl(2.6, -2.5, 0, .22, .75, mat('#5db04a', .6), bevel=.02); lamp_post(-14, -2.6); lamp_post(14, -2.6)
for a in range(0, 360, 24):
    ball(math.cos(math.radians(a)) * 160, math.sin(math.radians(a)) * 160, -20, 42, mat(('#8cc873', '#7dbd68', '#9ad081')[a // 24 % 3], 1), scale=(1.1, 1.1, random.uniform(.6, .85)), sub=3)
box(0, -11, -.35, 80, 12, .1, mat('#79c24e', .95, noise=.2), 0); hedge(-30, -6.4, 30, -6.4, 1.7, .9, '#4d9a3a')
for i in range(12):
    tree(-30 + i * 5.4, -10, 5.5, '#5aad3e', s=1.5)
cloud(-30, 90, 40, 5); cloud(24, 95, 46, 6)
light_day(sun=(46, 0, -30), power=3.3)
camera((-2.6, -4.3, 1.6), (.3, 1.5, 1.2), 26)
render('bahnsteig', 'a', {'mitte': (0, 0, 0), 'bank': (4.6, -1.6, 0), 'bank2': (-5.2, -1.6, 0)})
