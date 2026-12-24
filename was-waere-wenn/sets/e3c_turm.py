"""Der Glockenturm von Obernicken fuer andere Kulissen: derselbe Turm wie auf dem Marktplatz (sets/obernicken.py, Abschnitt "Glockenturm"), als eine Funktion.
    from e3c_turm import turm
    turm(x, y, s=1, rot=0)      Mitte des Schafts bei (x, y, 0); Vorderseite (Tuer, Uhr, Tafel, offene Glockenstube) nach -y, rot in Grad um z. Gibt alle Objekte zurueck.
NUR die Vorderseite hat Uhr und offene Glockenstube (wie das Original): rot so waehlen, dass sie zur Kamera zeigt (Blick nach +y: rot 0, Blick nach -y: 180, Blick nach +x: -90, nach -x: 90).
Masse bei s=1: Schaft 4,4 x 4,4 m; Tafel z 5,3..7,55 (absichtlich OHNE lesbare Schrift: das letzte Wort ist das Geheimnis der Folge), Uhr z 9,15,
Glockenstube z 11,5..14,4 (Glocke fest eingebaut, z 12,6..14,1), Dachspitze z 19,7, Stange bis 20,65. Rund 11 000 Dreiecke."""
import bpy, math, random
from bl import box, cyl, ball, prism, tube, mat


def turm(x, y, s=1, rot=0):
    alt = set(bpy.data.objects)
    zustand = random.getstate(); random.seed(23)
    F, B = -2.2, 4.4                                           # Front, Breite
    wm, sm, dk = mat('#fbe3b8', .9, noise=.1, noise_scale=1.5), mat('#cfa67f', .9, noise=.18, noise_scale=3), mat('#2f3550')
    box(0, 0, 0, B, B, 11.3, wm, .04); box(0, 0, -.1, B + .4, B + .4, .75, sm, .06)
    for z in (4.55, 10.55):
        box(0, 0, z, B + .22, B + .22, .2, sm, .04)
    for sy in (F + .1, -F - .1):                               # Eckquader
        for sx in (-1, 1):
            for q in range(14):
                z = .65 + q * .78
                if abs(z - 4.5) < .3 or z > 10.3:
                    continue
                box(sx * (B / 2 - .1), sy, z, .62 if q % 2 else .42, .5, .62, sm, .04, seg=2)
    for _ in range(26):                                        # einzelne sichtbare Steine
        px, z = random.uniform(-1.7, 1.7), random.choice([random.uniform(3.4, 4.3), random.uniform(8.0, 8.3), random.uniform(5.0, 10.0)])
        if abs(px) < 1.55 and 4.9 < z < 10.2:
            continue
        box(px, F - .005, z, random.uniform(.28, .5), .05, .2, mat(random.choice(['#e8c795', '#dcb888', '#f0d3a2'])), .02, seg=1)
    # Tuer
    prism([(-.95, 0), (.95, 0), (.95, 2.1), (.55, 2.8), (0, 3.1), (-.55, 2.8), (-.95, 2.1)], .4, sm, (0, F - .12, 0))
    prism([(-.72, 0), (.72, 0), (.72, 2.0), (.4, 2.55), (0, 2.8), (-.4, 2.55), (-.72, 2.0)], .34, mat('#6b3a5a', .7, wood=True), (0, F - .17, 0))
    for z in (.6, 1.7):
        box(0, F - .36, z, 1.3, .05, .1, mat('#3a2f4a', .5, .3), .01)
    ball(.42, F - .4, 1.15, .07, mat('#ffcf4a', .3, .7), sub=2)
    # Uhr
    cyl(0, F - .12, 0, .92, .1, '#fff2dc', rot=(90, 0, 0)).location.z = 9.15
    cyl(0, F - .08, 0, 1.06, .1, '#c9912e', rot=(90, 0, 0)).location.z = 9.15
    for i in range(12):
        a = i / 12 * 6.283; box(math.sin(a) * .75, F - .19, 9.11 + math.cos(a) * .75, .08, .03, .08, dk, 0)
    box(.01, F - .2, 9.15, .09, .03, .57, dk, .012); box(.2, F - .2, 9.11, .42, .03, .1, dk, .012)
    # Tafel ohne Schrift, davor der Geranienkasten
    tz, tw, th = 5.3, 2.7, 2.25
    box(0, F - .08, tz - .12, tw + .3, .16, th + .24, mat('#8c6a50', .8, noise=.2), .05)
    box(0, F - .15, tz, tw, .1, th, mat('#dcd0b8', .9, noise=.14, noise_scale=5), .03)
    for sx in (-1, 1):
        for z in (tz + .1, tz + th - .1):
            ball(sx * (tw / 2 - .1), F - .21, z, .05, mat('#9a7a3a', .4, .6), sub=2)
    ky, kz = F - .52, tz - .2
    box(0, ky, kz, 2.5, .34, .36, mat('#b5653a', .7, wood=True), .03)
    for i in range(12):
        ball(-1.08 + i * .197, ky + random.uniform(-.05, .05), kz + .46, .19, mat('#5a9a3c', .9, noise=.3, noise_scale=9), lumpy=.35, sub=2)
    for i in range(70):
        ball(random.uniform(-1.2, 1.2), ky + random.uniform(-.24, .16), kz + random.uniform(.42, .8), random.uniform(.05, .08), random.choice(['#ff4d5e', '#e83a4e', '#ff6fa3']), sub=1)
    # Traufe, Regenrinne, Fallrohr
    box(0, 0, 11.3, B + .5, B + .5, .22, sm, .05)
    zk, r = mat('#8fa3b8', .35, .5), 11.05
    tube([(-2.55, F - .42, r + .13), (2.55, F - .42, r - .07)], .135, zk)
    tube([(2.5, F - .42, r - .1), (2.42, F - .2, r - .5), (2.42, F - .14, .25)], .075, zk)
    for i in range(6):
        px = -2.4 + i * .96; cyl(px, F - .42, 0, .15, .05, mat('#6f8398', .4, .5), rot=(0, 90, 0), seg=20).location.z = r + .13 - (px + 2.55) / 5.1 * .2
    # Glockenstube
    for sx in (-1, 1):
        for sy in (0, 1):
            box(sx * 1.62, F + .55 + sy * 3.3, 11.5, .6, .6, 3.0, wm, .03)
        box(sx * 1.86, 0, 11.5, .1, 2.8, 3.0, mat('#a58f98', .9), 0)
    box(0, F + 3.95, 11.5, 2.8, .1, 3.0, mat('#8d7a94', .9), 0); box(0, F + .4, 11.5, 2.7, .1, .55, wm, .02)
    box(0, 0, 14.4, 4.1, 4.1, .3, sm, .05)
    gy = F + 1.0; tube([(-1.5, gy, 14.15), (1.5, gy, 14.15)], .1, mat('#7a4527', wood=True))
    go = mat('#e0a030', .3, .55)
    prof = [(.72, 12.62), (.66, 12.74), (.54, 12.95), (.46, 13.25), (.42, 13.55), (.31, 13.76), (.08, 13.84)]
    for (r1, z1), (r2, z2) in zip(prof, prof[1:]):
        cyl(0, gy, z1, r1, z2 - z1, go, r2=r2, seg=30)
    cyl(0, gy, 12.57, .745, .07, mat('#c98a22', .3, .5), seg=30); cyl(0, gy, 13.8, .08, .35, go, seg=12); ball(0, gy, 12.52, .13, '#39415c', sub=2)
    # Spitzdach, achteckig, geschweift, abwechselnd zwei Rot
    pr, n, rd = ((0, 1), (.35, .52), (.7, .16), (1, 0)), 8, 2.75
    for k, c in ((0, '#c24b33'), (1, '#cf5a3e')):
        for i in range(k, n, 2):
            a, b = (math.radians(22.5) + 2 * math.pi * q / n for q in (i, i + 1)); V, Fl = [], []
            for w, t in pr:
                V += [(math.cos(a) * rd * w, math.sin(a) * rd * w, 14.7 + 5 * t), (math.cos(b) * rd * w, math.sin(b) * rd * w, 14.7 + 5 * t)]
            for q in range(3):
                Fl.append((2 * q, 2 * q + 1, 2 * q + 3, 2 * q + 2))
            me = bpy.data.meshes.new('dach'); me.from_pydata(V, [], Fl); me.materials.append(mat(c, .85)); bpy.context.scene.collection.objects.link(bpy.data.objects.new('dach', me))
    cyl(0, 0, 14.66, rd * .99, .05, '#a8432e', seg=8, smooth=False).rotation_euler = (0, 0, math.radians(22.5))
    ball(0, 0, 19.75, .2, mat('#ffc02e', .3, .4), sub=3); cyl(0, 0, 19.75, .035, .9, mat('#ffc02e', .3, .4), seg=10)
    random.setstate(zustand)
    e = bpy.data.objects.new('turm', None); e.location, e.rotation_euler, e.scale = (x, y, 0), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    N = [o for o in bpy.data.objects if o not in alt and o is not e]
    for o in N:
        o.parent = e
    return N


if __name__ == '__main__':                                    # Probe: python3 sets/e3c_turm.py
    from bl import *
    reset(1); terrain(300, 300, '#7cc04c', res=2); T = turm(0, 0)
    bpy.context.view_layer.update(); print('Dreiecke', sum(len(p.vertices) - 2 for o in T if o.type == 'MESH' for p in o.data.polygons))
    light_day(sun=(44, 0, -34), power=3.7, sky='#4fb0f2', sky2='#cfeeff', ambient=.9, warm='#ffdca4')
    camera((7, -27, 3), (0, 0, 10.2), 32); render('e3c_turm', 'a', {'tuer': (0, -3, 0)})
    camera((-.5, -18.7, 1.7), (.5, -2.2, 6.6), 22); render('e3c_turm', 'b', {'tuer': (0, -3, 0)})
