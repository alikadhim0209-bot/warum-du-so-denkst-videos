"""Set ziegelei (Folge 2): Wiese vor der alten Ziegelei. Der Schornstein ist eine 2D-Requisite bei (0, 62). Halle links dahinter, Absperrung bei y = 9."""
from bl import *
import bl
from mathutils import noise as mn
reset(23)
gras = mat('#79c24e', .95, color2='#93d364', noise_scale=.4)
n = 90
V = [(-90 + 180 * i / n, -40 + 180 * j / n) for j in range(n + 1) for i in range(n + 1)]
h = lambda x, y: .16 * mn.noise(Vector((x * .12, y * .12, 2)))
me = bpy.data.meshes.new('w'); me.from_pydata([(x, y, h(x, y) * min(1, abs(y) / 6 + .1)) for x, y in V], [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]); me.materials.append(gras)
for p in me.polygons:
    p.use_smooth = True
bpy.context.scene.collection.objects.link(bpy.data.objects.new('w', me))
zg, zd = mat('#c06a48', .9, noise=.25, noise_scale=2), mat('#8e4630', .85, noise=.2)
# Halle mit Saegezahndach
def halle(x, y, w, d, hh, k):
    box(x, y, 0, w, d, hh, zg, .05)
    for i in range(k):
        b = w / k; prism([(0, 0), (b, 0), (0, b * .5)], d, zd, (x - w / 2 + i * b, y, hh), (0, 0, 0))
    for i in range(int(w / 3)):
        xx = x - w / 2 + 1.5 + i * 3
        box(xx, y - d / 2 - .04, 1.4, 1.5, .1, hh - 2.6, mat('#5d7f96', .3), .02); box(xx, y - d / 2 - .1, 1.25, 1.8, .2, .16, mat('#e6cfae'), .02)
        for q in (-.4, 0, .4):
            box(xx + q, y - d / 2 - .1, 1.4, .06, .05, hh - 2.6, mat('#3d4a5c'), 0)
        box(xx, y - d / 2 - .1, 1.4 + (hh - 2.6) * .5, 1.5, .05, .06, mat('#3d4a5c'), 0)
halle(-24, 60, 27, 14, 8, 5); halle(24, 66, 24, 14, 6.4, 4)
box(-24, 52.7, 5.9, 13, .15, 1.4, mat('#f0dcb8', .9), .02); text('ZIEGELEI', -24, 52.55, 6.6, 1.3, mat('#8e3a26'), extrude=.03)
for i in range(7):          # Ziegelstapel
    x, y = -15 + i * 4.7 + random.uniform(-1, 1), random.uniform(42, 50)
    for k in range(3):
        box(x, y, k * .42, 1.8 - k * .3, 1.0, .4, mat(('#c8694a', '#d17a52', '#b85c40')[(i + k) % 3], .9, noise=.2), .03)
for i in range(34):
    a = i / 34 * 6.283; r = random.uniform(78, 92); x, y = math.cos(a) * r, 40 + math.sin(a) * r
    if y > -36:
        tree(x, y, random.uniform(6, 8), random.choice(('#4f9e35', '#5aad3e', '#66b548')), s=random.uniform(1.8, 2.5))
for i in range(12):
    tree(-44 + i * 8 + random.uniform(-2, 2), -16 + random.uniform(-3, 1), 5.6, random.choice(('#5aad3e', '#66b548')), s=1.6)
for a in range(0, 360, 20):
    ball(math.cos(math.radians(a)) * 230, 40 + math.sin(math.radians(a)) * 230, -20, 58, mat(('#8cc873', '#7dbd68', '#9ad081')[a // 20 % 3], 1), scale=(1.1, 1.1, random.uniform(.6, .85)), sub=3)
# Absperrung: rot-weisse Baender
for i in range(16):
    x = -24 + i * 3.2; cyl(x, 9, 0, .045, 1.0, mat('#ffffff', .6), seg=16); cyl(x, 9, .7, .047, .12, mat('#e8453c', .6), seg=16)
    for k in range(8):
        box(x + .2 + k * .4, 9, .82, .39, .01, .08, mat('#e8453c' if k % 2 else '#ffffff', .7), 0)
grass(-12, -6, 12, 7, 1300, '#8ad055', .1); flowers(-11, -5, 11, 8, 160)
cloud(-46, 170, 62, 9); cloud(38, 180, 74, 10); cloud(90, 150, 60, 8)
light_day(sun=(50, 0, 32), power=3.5)
camera((-2.6, -4.6, 1.6), (0, 12, 4.6), 24)
render('ziegelei', 'a', {'mitte': (0, 0, 0), 'schornstein': (0, 62, 0)})
