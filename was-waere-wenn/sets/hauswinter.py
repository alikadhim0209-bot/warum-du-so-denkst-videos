"""Familienhaus im Schnee, Dezember-Daemmerung. a = Vorderseite (Leiter/Schubkarre), b = Garten hinterm Haus, c = Fenster nah (Opa)."""
from bl import *
from mathutils import noise as mn

import bl
_fenster_roh = bl.window


def window(*a, **k):
    """wie bl.window, aber deckungsgleiche Rahmenflaechen minimal versetzt (sonst schwarze Ecken)."""
    alt = set(o.name for o in bpy.context.scene.objects)
    _fenster_roh(*a, **k)
    for i, o in enumerate(q for q in bpy.context.scene.objects if q.name not in alt):
        o.location.y -= i * .002
        o.scale.x *= 1 + .005 * i


bl.window = window
WILL = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None


def schnee():
    return mat('#e6ecff', rough=.95, noise=.07, noise_scale=1.3, bump=.12)


def schneeboden(x0, y0, x1, y1, amp=.06, res=130, wege=(), tritte=()):
    """Schneeflaeche mit sanften Buckeln; wege = Liste (x0,y0,x1,y1,breite,tiefe) flachgetretener Pfade."""
    me = bpy.data.meshes.new('sn')
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=res, y_segments=res, size=.5)
    for v in bm.verts:
        x = v.co.x * (x1 - x0) + (x0 + x1) / 2
        y = v.co.y * (y1 - y0) + (y0 + y1) / 2
        z = amp * mn.noise(Vector((x * .8, y * .8, 2.2))) + amp * .5 * mn.noise(Vector((x * 2.6, y * 2.6, 7.7)))
        for a in wege:
            p, q = Vector(a[:2]), Vector(a[2:4])
            d = q - p
            k = max(0, min(1, (Vector((x, y)) - p).dot(d) / d.length_squared))
            e = (Vector((x, y)) - p - d * k).length
            z += -a[5] * max(0, 1 - (e / a[4]) ** 2) ** .5 if e < a[4] else a[5] * .5 * math.exp(-((e - a[4]) / .16) ** 2)
        for tx, ty in tritte:
            if abs(x - tx) < .3 and abs(y - ty) < .3:
                e = math.hypot((x - tx) / .085, (y - ty) / .14)
                z += -.07 * (1 - e ** 4) if e < 1 else .02 * math.exp(-((e - 1) / .3) ** 2)
        v.co = Vector((x, y, z))
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    return _link(bpy.data.objects.new('sn', me))


def _link(ob, m=None):
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(m or schnee())
    return ob


def schneewulst(x0, x1, y, z, t, h):
    """Zusammenhaengende Schneehaube mit welliger Ober- und Unterkante (Nahansicht)."""
    me = bpy.data.meshes.new('sw')
    bm = bmesh.new()
    nx, na = max(24, int((x1 - x0) / .02)), 20
    off = random.random() * 50
    rows = []
    for i in range(nx + 1):
        k = i / nx
        xx = x0 + (x1 - x0) * k
        e = min(1, min(k, 1 - k) * (x1 - x0) / (h * .8))
        e = max(.02, 1 - (1 - e) ** 2) ** .5
        hh = h * e * (1 + .3 * mn.noise(Vector((xx * 2.6, off, 0))) + .12 * mn.noise(Vector((xx * 9, off, 4))))
        ue = h * .45 * max(0, .25 + mn.noise(Vector((xx * 4.5, off, 9))))      # haengt vorn etwas ueber
        rows.append([bm.verts.new((xx, y + math.cos(a) * t / 2 * (.75 + .25 * e), z + math.sin(a) * (hh if math.sin(a) > 0 else ue) if math.cos(a) < .2 or math.sin(a) > 0 else z)) for a in (q / na * 2 * math.pi for q in range(na))])
    for i in range(nx):
        for q in range(na):
            bm.faces.new((rows[i][q], rows[i][(q + 1) % na], rows[i + 1][(q + 1) % na], rows[i + 1][q]))
    bm.faces.new(rows[0]); bm.faces.new(rows[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    return _link(bpy.data.objects.new('sw', me))


def haufen(x, y, z, rx, ry, rz, lumpy=.18):
    return ball(x, y, z, 1, schnee(), scale=(rx, ry, rz), lumpy=lumpy, sub=4)


def schneekante(x1, y1, x2, y2, z, r=.09, n=None):
    """Weicher Schneewulst auf Kanten (Dachrand, Fensterbank)."""
    d = math.hypot(x2 - x1, y2 - y1)
    n = n or max(3, int(d / (r * 1.5)))
    for i in range(n + 1):
        k = i / n
        ball(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, z, r * random.uniform(.85, 1.2), schnee(), scale=(1.25, 1, .75), sub=3)


def tanne(x, y, h=3.2, s=1.0, c='#2f7d56'):
    """Verschneite Tanne aus knubbeligen Kegelstufen."""
    cyl(x, y, 0, .12 * s, .5, mat('#6b4327', noise=.3))
    n = 5
    for i in range(n):
        k = i / n
        r = (1 - k * .82) * h * .3 * s
        z = .35 + k * h * .8
        hh = h * .34
        for snow in (0, 1):
            me = bpy.data.meshes.new('t')
            bm = bmesh.new()
            seg, rings = 36, 7
            vs = []
            ph = i * 1.3
            for j in range(rings + 1):
                t = j / rings
                if snow:
                    t = .28 + t * .72
                row = []
                for q in range(seg):
                    a = q / seg * 2 * math.pi
                    za = 1 + .11 * math.sin(a * 9 + ph) * (1 - t)
                    rad = r * (1 - t) ** .85 * za + .01
                    zz = z + hh * t + .05 * math.sin(a * 9 + ph) * (1 - t)
                    if snow:
                        rad = rad * 1.05 + .02 * (j > 0)
                        zz += .035
                        if j == 0:
                            zz += .06 * math.sin(a * 5 + ph * 2)
                    row.append(bm.verts.new((x + math.cos(a) * rad, y + math.sin(a) * rad, zz)))
                vs.append(row)
            for j in range(rings):
                for q in range(seg):
                    bm.faces.new((vs[j][q], vs[j][(q + 1) % seg], vs[j + 1][(q + 1) % seg], vs[j + 1][q]))
            bm.faces.new(vs[0][::-1])
            bm.faces.new(vs[-1])
            bm.to_mesh(me)
            bm.free()
            for p in me.polygons:
                p.use_smooth = len(p.vertices) == 4
            _link(bpy.data.objects.new('t', me), schnee() if snow else mat(c, .9, noise=.3, noise_scale=6))
    ball(x, y, .35 + h * .8 * .8 + h * .34 + .02, .07 * s, schnee(), sub=3)


LICHT = ['#ffcf5a', '#ff6a4a', '#5fd07a', '#58b4ff', '#ffcf5a', '#ff8ad0']


def lichterkette(pts, abstand=.24, r=.045, kabel='#24523f', leucht=None, start=0):
    """Kabel durch pts, daran bunte leuchtende Birnen."""
    P = [Vector(p) for p in pts]
    tube([tuple(p) for p in P], .011, kabel)
    rest = abstand / 2
    i = start
    for a, b in zip(P, P[1:]):
        L = (b - a).length
        while rest < L:
            q = a.lerp(b, rest / L)
            cyl(q.x, q.y, q.z - .045, .017, .05, kabel, seg=12)
            c = LICHT[i % len(LICHT)]
            ball(q.x, q.y, q.z - .045 - r * 1.05, r, mat(c, .4, emit=1.25), scale=(1, 1, 1.35), sub=3)
            i += 1
            rest += abstand
        rest -= L


def gaube_licht(x, y, z, p=30):
    point(x, y, z, p, '#ffb75a', .3)


def familienhaus(back=False):
    """Haus 7.4 x 5.4, Traufseite vorn: Dach faellt zur Kamera ab, Schnee drauf. Front bei y = FY."""
    wand = mat('#f7dca4', .85, noise=.06, noise_scale=2)
    box(0, 0, 0, HW, HD, HH, wand, .02)
    # Giebel seitlich
    prism([(-HD / 2, 0), (HD / 2, 0), (0, RH)], HW, wand, (0, 0, HH), (0, 0, 90))
    box(0, 0, 0, HW + .06, HD + .06, .42, mat('#a86a50', .9, noise=.2, noise_scale=8), .02)
    sl = math.hypot(HD / 2 + UEB, RH * (HD / 2 + UEB) / (HD / 2))
    ang = math.degrees(math.atan2(RH, HD / 2))
    for s in (-1, 1):
        cy = s * (HD / 2 + UEB) / 2
        cz = HH + RH - RH * (HD / 2 + UEB) / 2 / (HD / 2)
        n = Vector((0, s * math.sin(math.radians(ang)), math.cos(math.radians(ang))))
        o = box(0, 0, 0, HW + .9, sl, .16, mat('#c65a3a', .8, noise=.25, noise_scale=9, bump=.4), .03)
        o.location = Vector((0, cy, cz)) + n * .08
        o.rotation_euler = (math.radians(-s * ang), 0, 0)
        o = box(0, 0, 0, HW + .94, sl - .3, .2, schnee(), .09, seg=4)
        o.location = Vector((0, cy, cz)) + n * .24 - Vector((0, s * .12, 0)) * 1
        o.rotation_euler = (math.radians(-s * ang), 0, 0)
    return ang


HW, HD, HH, RH, UEB = 7.6, 5.4, 4.25, 2.5, .5
FY = -HD / 2
TZ = HH - RH * UEB / (HD / 2)      # Hoehe der Traufkante
TY = FY - UEB


def fenster(x, z, w, h, y=FY, laden='#3f8f88', vorhang='#f2635a', kasten=False, licht=True):
    """Erleuchtetes Fenster mit Vorhaengen innen, Laeden und Schnee auf der Bank."""
    window(x, y - .02, z, w, h, frame='#fff2dc', glass='#ffd27a', cross=False)
    box(x, y - .05, z, w, .012, h, mat('#ffbe55', emit=.85), 0)
    for s in (-1, 1):
        prism([(s * w * .5, 0), (s * w * .5, h), (s * w * .06, h), (s * w * .26, h * .62), (s * w * .34, 0)][::s], .012, mat(vorhang, .9, emit=.45), (x, y - .062, z))
        if laden:
            box(x + s * (w / 2 + .25), y - .04, z - .04, .36, .07, h + .08, mat(laden, .7), .02)
            for k in range(6):
                box(x + s * (w / 2 + .25), y - .08, z + .08 + k * (h - .1) / 6, .27, .03, .05, mat('#58aaa2', .7), .01)
    box(x, y - .06, z, .05, .04, h, '#fff2dc', .01)
    box(x, y - .063, z + h * .58, w, .04, .05, '#fff2dc', .01)
    schneewulst(x - w / 2 - .11, x + w / 2 + .11, y - .13, z - .05, .22, .11)
    if licht:
        area(x, y - .22, z + h * .4, w * .8, 14, '#ffb65c', rot=(-62, 0, 0))


def tuer(x, y=FY):
    """Haustuer mit Vordach, Kranz, Stufe und Laterne."""
    box(x, y - .02, 0, 1.24, .12, 2.36, '#fff2dc', .02)
    box(x, y - .06, .16, 1.0, .1, 2.08, mat('#b83f33', .6, wood=True), .03)
    for z in (.36, 1.0):
        for s in (-1, 1):
            box(x + s * .23, y - .115, z, .34, .03, .5, mat('#a03429', .6), .015)
    box(x, y - .115, 1.66, .74, .02, .42, mat('#ffd07a', emit=1.6), .01)
    box(x, y - .13, 1.66, .04, .03, .42, '#fff2dc', .005)
    ball(x + .4, y - .15, 1.12, .045, mat('#ffd23e', .3, .6))
    for i in range(16):     # Kranz
        a = i * math.pi / 8
        ball(x + math.cos(a) * .2, y - .17, 1.36 + math.sin(a) * .2, .075, mat('#2f7d46', .9, noise=.35, noise_scale=12), lumpy=.4, sub=3)
        if i % 3 == 0:
            ball(x + math.cos(a) * .2, y - .235, 1.36 + math.sin(a) * .2, .026, mat('#ff4a3a', .4, emit=.3), sub=2)
    for s in (-1, 1):
        ball(x + s * .07, y - .24, 1.13, .06, mat('#e8352c', .6), scale=(1.2, .5, .75), sub=3)
    box(x, y - .4, 0, 1.6, .9, .15, mat('#b9a48f', .9, noise=.15), .03)
    # Vordach
    o = box(x, 0, 0, 1.9, .95, .09, mat('#c65a3a', noise=.25, noise_scale=9), .02); o.location = (x, y - .42, 2.42); o.rotation_euler.x = math.radians(18)
    o = box(x, 0, 0, 1.92, .86, .15, schnee(), .07); o.location = (x, y - .4, 2.54); o.rotation_euler.x = math.radians(18)
    for s in (-1, 1):
        tube([(x + s * .8, y, 1.95), (x + s * .8, y - .62, 2.3)], .035, mat('#8a5230', wood=True))
    box(x + 1.0, y - .1, 1.7, .12, .16, .05, '#2f3550', .01)
    box(x + 1.0, y - .16, 1.8, .15, .15, .22, mat('#ffd98a', emit=3), .02)
    cyl(x + 1.0, y - .16, 2.02, .12, .09, '#2f3550', r2=.02)
    point(x + 1.0, y - .42, 1.9, 22, '#ffb75a', .12)


def daemmerung(p=1.35, rot=(58, 0, -38), amb=.62):
    _s = bpy.data.lights.new('sun', 'SUN'); _s.energy = p; _s.color = rgb('#b9b4ff')[:3]; _s.angle = .06
    o = bpy.data.objects.new('sun', _s); o.rotation_euler = [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(o)
    from bl import _world
    _world('#2f3f8f', '#f2a08c', amb)


def flocken(x0, y0, x1, y1, zmax, n=260, r=.018):
    m = mat('#ffffff', emit=.5)
    for _ in range(n):
        ball(random.uniform(x0, x1), random.uniform(y0, y1), random.uniform(.2, zmax), r * random.uniform(.6, 1.3), m, sub=2).visible_shadow = False


def huegel_hinten(y=16):
    for (hx, hy, rx, rz, c) in ((-14, y + 10, 14, 4.2, '#9fb0e8'), (10, y + 13, 18, 5.4, '#8f9fdd'), (24, y + 6, 12, 3.4, '#a9b8ee')):
        ball(hx, hy, -.6, 1, mat(c, 1, noise=.08), scale=(rx, 5, rz), sub=4)


def mini_haus(x, y, w, h, c, lit=2):
    box(x, y, 0, w, 1.6, h, mat(c, .9), .02)
    prism([(-w / 2 - .15, 0), (w / 2 + .15, 0), (0, w * .5)], 1.9, schnee(), (x, y, h), bevel=.05)
    for i in range(lit):
        box(x + (i - (lit - 1) / 2) * w / lit * .9, y - .82, h * .4, w * .16, .03, h * .32, mat('#ffc866', emit=1.8), 0)


def zaun(x1, x2, y, h=.75, c='#fff0dc', dx=.2):
    n = int(abs(x2 - x1) / dx)
    for i in range(n + 1):
        xx = x1 + (x2 - x1) * i / n
        prism([(-.055, 0), (.055, 0), (.055, h - .08), (0, h), (-.055, h - .08)], .03, mat(c, .8), (xx, y, 0), bevel=.006)
        ball(xx, y, h, .05, schnee(), scale=(1.1, .9, .7), sub=2)
    for z in (.2, h - .28):
        box((x1 + x2) / 2, y + .03, z, abs(x2 - x1), .03, .07, mat(c, .8), .008)


# ================= a / c : Vorderseite =================
if WILL in (None, 'a'):
    reset(11)
    schneeboden(-15, -9, 15, 5, .07, 170, wege=[(1.35, -3.0, 1.0, -9, .62, .05)])
    terrain(80, 40, schnee(), 0, 24, -.05, .5, .12)
    familienhaus()
    FL = 0.95
    fenster(-2.3, FL, 1.5, 1.3)                       # Opas Erdgeschossfenster
    for fx in (-2.7, -.6, 1.5):
        fenster(fx, 2.84, .95, .78)
    box(0, FY - .02, 2.36, HW + .04, .08, .13, '#fff0d6', .015)
    for s in (-1, 1):       # Eckquader
        for i in range(9):
            box(s * (HW / 2 - (.17 if i % 2 else .12)), FY - .02, .44 + i * .42, .34 if i % 2 else .24, .07, .36, mat('#e8bd84', .9, noise=.08), .02)
    box(2.25, FY - .03, 1.5, .26, .03, .2, mat('#2f5fb0', .5), .01); text('12', 2.25, FY - .055, 1.6, .16, '#ffffff')
    fenster(3.05, 1.0, .8, 1.15, laden=None, vorhang='#4fa8a0'); 
    tuer(1.35)
    # Dachrinne, Fallrohr, Schneewulst, Eiszapfen
    tube([(-HW / 2 - .42, TY - .05, TZ - .02), (HW / 2 + .42, TY - .05, TZ - .02)], .07, mat('#8a5a48', .5))
    schneewulst(-HW / 2 - .46, HW / 2 + .46, TY + .06, TZ + .1, .42, .2)
    for i in range(26):
        xx = random.uniform(-HW / 2 - .35, HW / 2 + .35)
        if -3.6 < xx < .7:
            continue
        L = random.uniform(.1, .26)
        cyl(xx, TY - .05, TZ - .07 - L, .003, L, mat('#cfe6ff', .15, emit=.15), r2=.022, seg=8)
    # Balkenkoepfe unter der Traufe
    for i in range(14):
        box(-HW / 2 + .15 + i * (HW - .3) / 13, FY - .2, TZ + .02, .1, .5, .12, mat('#8a5230', wood=True), .01)
    tube([(3.68, FY - .3, TZ - .05), (3.68, FY - .06, TZ - .35), (3.68, FY - .06, .2)], .045, mat('#8a5a48', .5))
    # Lichterkette: rechts fertig aufgehaengt, links haengt sie noch lose herunter
    kette = []
    stops = [4.1, 3.2, 2.3, 1.4, .5, -.4, -1.3]
    for a, b in zip(stops, stops[1:]):
        for k in range(8):
            t = k / 8
            kette.append((a + (b - a) * t, TY - .15, TZ - .06 - .13 * 4 * t * (1 - t)))
    kette.append((-1.3, TY - .15, TZ - .06))
    lose = [(-1.36, TY - .16, TZ - .3), (-1.42, TY - .17, TZ - .75), (-1.5, TY - .17, TZ - 1.15), (-1.66, TY - .16, TZ - 1.45), (-1.88, TY - .15, TZ - 1.5), (-2.02, TY - .15, TZ - 1.3)]
    lichterkette(kette + lose, .23)
    for a in stops:
        tube([(a, TY - .06, TZ + .02), (a, TY - .15, TZ - .03)], .012, '#3b3f55')
    for xx, c in ((3.4, '#ffb0a0'), (1.8, '#ffcf8a'), (0, '#ffc08a'), (-1.3, '#ffb0a0')):
        point(xx, TY - .3, TZ - .3, 9, c, .25)
    # Schornstein
    box(-2.2, .5, HH + 1.1, .6, .6, 1.9, mat('#a85a44', .9, noise=.25, noise_scale=10), .02)
    box(-2.2, .5, HH + 3.0, .72, .72, .12, '#8a4636', .02); haufen(-2.2, .5, HH + 3.14, .36, .36, .1, .05)
    # Beete, Buesche, Lichterbusch, Tannen, Zaun
    for (hx, hr) in ((-3.4, .42), (-2.7, .34), (-.4, .4), (.15, .3), (2.55, .36), (3.3, .44)):
        bush(hx, FY - .42, hr, '#3f8a55', 4)
        haufen(hx, FY - .42, hr * 1.1, hr * 1.12, hr * .85, hr * .42)
    haufen(-3.1, FY - .35, 0, 1.3, .55, .2); haufen(0, FY - .35, 0, .95, .5, .18); haufen(2.95, FY - .3, 0, 1.0, .55, .18)
    tanne(-5.5, -1.6, 4.0); tanne(-7.0, .4, 5.0, c='#2a7050'); tanne(5.6, -1.1, 3.6); tanne(7.0, .9, 5.2, c='#2a7050'); tanne(-9.6, 2, 4.6); tanne(9.6, 2.5, 4.8)
    tl = []
    for i in range(46):       # beleuchtete Tanne links
        k = i / 45
        a = k * 4.6 * 2 * math.pi
        rr = (1 - k) * 4.0 * .3 * 1.02 + .1
        tl.append((-5.5 + math.cos(a) * rr, -1.6 + math.sin(a) * rr, .62 + k * 3.35))
    for i, p in enumerate(tl):
        if p[1] < -1.5:
            ball(*p, .055, mat(LICHT[i % 6], .4, emit=1.25), sub=3)
    point(-5.2, -3.3, 1.6, 26, '#ffb75a', .5)
    zaun(-9.5, -4.3, -2.75); zaun(4.3, 9.5, -2.75)
    # Briefkasten, Schlitten, Laterne im Schnee
    box(3.55, -3.75, 0, .09, .09, 1.05, mat('#8a5230', wood=True), .01)
    box(3.55, -3.8, 1.02, .3, .42, .3, mat('#e8453c', .5), .06); haufen(3.55, -3.8, 1.34, .19, .24, .08, .05)
    # Schneeschaufel lehnt neben der Tuer
    o = tube([(2.12, -3.05, .3), (2.2, FY - .1, 1.45)], .018, mat('#c98548', .6, wood=True))
    o = box(0, 0, 0, .4, .03, .42, mat('#e8453c', .5), .012); o.location = (2.11, -3.08, .24); o.rotation_euler = (-.28, .05, 0)
    huegel_hinten()
    for (mx, my, mw, mh, c) in ((-12.5, 12, 3, 2.2, '#c98f86'), (-8.6, 14, 2.6, 2.6, '#d9b184'), (9.2, 13, 3, 2.4, '#b98fae'), (13.5, 12, 2.8, 2.1, '#d9a884')):
        mini_haus(mx, my, mw, mh, c)
    flocken(-6, -6.5, 6, -3.2, 5, 150, .017)
    daemmerung()

    kam = camera((-.35, -11.7, 1.5), (-.35, 0, 1.5), 31); kam.data.shift_y = .052
    render('hauswinter', 'a', {
        'leiter': (-1.2, -3.5, 0), 'schubkarre': (-2.3, -4.5, 0), 'links': (-3.3, -4.7, 0), 'rechts': (2.4, -4.5, 0), 'vorne': (0, -5.0, 0),
        'fenster': (-2.3, FY - .1, .5), 'fensterbank': (-2.3, FY - .15, FL), 'mitte': (-.1, -4.6, 0), 'tuer': (1.35, -3.5, .15), 'traufe': (-1.35, TY - .15, TZ), 'ecke': (4.2, -3.9, 0)})




# ================= b : Garten hinter dem Haus =================
def verschieben(vorher, dx, dy):
    for o in bpy.context.scene.objects:
        if o.name not in vorher:
            o.location.x += dx
            o.location.y += dy


def kugelschneemann(x, y, s=1.0, rot=-.25):
    ball(x, y, .34 * s, .42 * s, schnee(), scale=(1, 1, .9), lumpy=.05)
    ball(x, y, .93 * s, .31 * s, schnee(), lumpy=.05)
    ball(x, y, 1.4 * s, .24 * s, schnee(), lumpy=.03)
    kohle = mat('#2b2a3d', .6)

    def V(dx, dy, z):
        return x + (dx * math.cos(rot) - dy * math.sin(rot)) * s, y + (dx * math.sin(rot) + dy * math.cos(rot)) * s, z * s
    for dx in (-.085, .085):
        ball(*V(dx, -.215, 1.46), .032 * s, kohle, sub=2)
    for k in range(5):
        a = math.radians(-50 + k * 25)
        ball(*V(math.sin(a) * .12, -.225, 1.4 - math.cos(a) * .09), .018 * s, kohle, sub=2)
    for z in (.8, .95, 1.09):
        ball(*V(0, -.3 + abs(z - .93) * .12, z), .034 * s, kohle, sub=2)
    a, b = Vector(V(0, -.2, 1.4)), Vector(V(.03, -.5, 1.37))
    c = cyl(0, 0, 0, .042 * s, (b - a).length, mat('#ff8a2e', .6), r2=.006, seg=16)
    c.location = (a + b) / 2
    c.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
    for k in range(22):     # Schal
        t = k / 22 * 6.28
        ball(x + math.cos(t) * .235 * s, y + math.sin(t) * .235 * s, 1.19 * s, .062 * s, mat(['#e8453c', '#ffcf5a'][(k // 2) % 2], .95), sub=2)
    o = box(*V(.13, -.29, .82), .1 * s, .04 * s, .36 * s, mat('#e8453c', .95), .015, math.degrees(rot))
    box(*V(.13, -.295, .88), .105 * s, .045 * s, .06 * s, mat('#ffcf5a', .95), .01, math.degrees(rot))
    hut = mat('#3a3f7a', .8)
    cyl(x, y, 1.57 * s, .25 * s, .03 * s, hut, bevel=.01)
    cyl(x, y, 1.59 * s, .16 * s, .24 * s, hut, r2=.17 * s, bevel=.015)
    cyl(x, y, 1.6 * s, .168 * s, .06 * s, mat('#e8453c', .8))
    haufen(x, y, 1.83 * s, .15 * s, .15 * s, .04 * s, .08)
    zw = mat('#6b4327', .9)
    for q in (-1, 1):
        p0, p1, p2 = V(q * .27, 0, .98), V(q * .55, -.05, 1.18), V(q * .72, -.05, 1.38)
        tube([p0, p1, p2], .018 * s, zw)
        tube([p1, V(q * .74, -.08, 1.2)], .013 * s, zw)


def schuppen(x, y, w=2.2, d=1.7, h=1.95):
    """Holzschuppen mit Schneedach, Tuer, Fenster und Laterne."""
    for i in range(int(w / .2)):
        n = int(w / .2)
        box(x - w / 2 + (i + .5) * w / n, y - d / 2, 0, w / n - .008, .06, h + .02, mat(random.choice(['#b5523c', '#ab4a37', '#bd5a42']), .8, wood=True), .012)
    box(x, y, 0, w - .02, d, h, mat('#9c4433', .9), .01)
    prism([(-w / 2, 0), (w / 2, 0), (0, w * .32)], d, mat('#a84a37', .8, wood=True), (x, y, h))
    a = math.atan2(w * .32, w / 2)
    L = math.hypot(w / 2 + .22, math.tan(a) * (w / 2 + .22))
    for s_ in (-1, 1):
        cx, cz = s_ * (w / 2 + .22) / 2, h + w * .32 - math.tan(a) * (w / 2 + .22) / 2
        o = box(0, 0, 0, L, d + .5, .07, mat('#7a4a35', .8, wood=True), .01); o.location = (x + cx, y, cz + .04); o.rotation_euler = (0, s_ * a, 0)
        o = box(0, 0, 0, L + .04, d + .54, .2, schnee(), .09, seg=4); o.location = (x + cx, y, cz + .17); o.rotation_euler = (0, s_ * a, 0)
        schneekante(x + s_ * (w / 2 + .2), y - d / 2 - .26, x + s_ * .05, y - d / 2 - .26, h - .08, .001, 1)
    ball(x, y - d / 2 - .1, h + w * .32 + .2, .14, schnee(), scale=(1.2, 1.4, .8), sub=3)
    weiss = mat('#fff0dc', .7)
    f = y - d / 2 - .04
    box(x - .45, f, 0, .86, .05, 1.72, weiss, .012)
    box(x - .45, f - .02, .02, .74, .05, 1.64, mat('#3f8f88', .7, wood=True), .012)
    for z in (.25, 1.35):
        box(x - .45, f - .05, z, .7, .03, .1, weiss, .008)
    o = box(x - .45, f - .05, .82, 1.16, .025, .09, weiss, .006); o.rotation_euler.y = math.radians(56)
    ball(x - .17, f - .08, .85, .03, mat('#ffd23e', .3, .5), sub=2)
    window(x + .55, f, 1.0, .52, .52, frame='#fff0dc', glass='#ffc866')
    box(x + .55, f - .03, 1.0, .5, .012, .5, mat('#ffb850', emit=.7), 0)
    box(x + .55, f - .04, 1.0, .04, .04, .52, weiss, 0); box(x + .55, f - .04, 1.25, .52, .04, .04, weiss, 0)
    schneewulst(x + .24, x + .86, f - .12, .94, .2, .1)
    tube([(x + .1, f, 1.86), (x + .1, f - .2, 1.86)], .015, '#2f3550')
    box(x + .1, f - .2, 1.6, .13, .13, .19, mat('#ffd98a', emit=2.6), .02); cyl(x + .1, f - .2, 1.79, .1, .07, '#2f3550', r2=.02)
    point(x + .1, f - .42, 1.65, 26, '#ffb75a', .12)
    # Herz am Giebel
    for q in (-1, 1):
        cyl(x + q * .045, y - d / 2 - .045, h + .28, .06, .02, '#5a2a22', rot=(90, 0, 0))
    prism([(-.1, .0), (0, -.13), (.1, 0)], .02, mat('#5a2a22'), (x, y - d / 2 - .035, h + .27))


if WILL in (None, 'b'):
    reset(21)
    tr = []
    P = [(-2.15, 1.7), (-1.75, 1.0), (-1.2, .45), (-.6, .1), (-.2, -.25)]
    for (ax, ay), (bx, by) in zip(P, P[1:]):
        for t in (0, .5):
            q = len(tr)
            nx, ny = by - ay, ax - bx
            L = math.hypot(nx, ny)
            tr.append((ax + (bx - ax) * t + (.11 if q % 2 else -.11) * nx / L, ay + (by - ay) * t + (.11 if q % 2 else -.11) * ny / L))
    schneeboden(-6, -4.5, 6, 6, .07, 330, tritte=tr)
    terrain(80, 40, schnee(), 0, 24.5, -.06, .5, .12)
    vor = set(o.name for o in bpy.context.scene.objects)
    familienhaus()
    fenster(2.35, .95, 1.15, 1.2, laden='#3f8f88'); fenster(2.35, 2.84, .95, .78)
    box(0, FY - .02, 2.36, HW + .04, .08, .13, '#fff0d6', .015)
    for i in range(9):
        box(HW / 2 - (.17 if i % 2 else .12) + .035, FY + (.12 if i % 2 else .17) - .055, .44 + i * .42, .34 if i % 2 else .24, .24 if i % 2 else .34, .36, mat('#e8bd84', .9, noise=.08), .02)
    tube([(-HW / 2 - .42, TY - .05, TZ - .02), (HW / 2 + .42, TY - .05, TZ - .02)], .07, mat('#8a5a48', .5))
    schneewulst(0, HW / 2 + .46, TY + .06, TZ + .1, .42, .2)
    for i in range(16):
        L = random.uniform(.12, .3)
        cyl(random.uniform(0, HW / 2 + .35), TY - .05, TZ - .07 - L, .003, L, mat('#cfe6ff', .15, emit=.15), r2=.022, seg=8)
    bush(2.0, FY - .42, .4, '#3f8a55', 4); haufen(2.0, FY - .42, .46, .46, .34, .17); haufen(2.6, FY - .3, 0, 1.2, .5, .17)
    verschieben(vor, -6.3, 4.6)
    # Regentonne mit Schneehaube, Vogelhaus, Schuppen, Holzstapel, Schneemann
    cyl(-2.0, 2.05, 0, .27, .8, mat('#3a6f9a', .6), r2=.3, bevel=.02)
    for z in (.15, .6):
        cyl(-2.0, 2.05, z, .3, .04, '#2c4f73')
    haufen(-2.0, 2.05, .82, .29, .29, .12, .06)
    schuppen(2.95, 2.9)
    for r_, n in enumerate((6, 5, 4)):
        for i in range(n):
            o = cyl(1.2 + r_ * .09 + i * .18 - .35, 3.05, .09 + r_ * .155 - .3, .088, .6, mat(random.choice(['#a8693c', '#96592f', '#b67a48']), .9, noise=.2), rot=(90, 0, 0), seg=18)
            cyl(1.2 + r_ * .09 + i * .18 - .35, 2.745, .09 + r_ * .155 - .005, .07, .01, '#e8c08a', rot=(90, 0, 0), seg=18)
    haufen(1.28, 3.05, .53, .42, .34, .09, .1)
    kugelschneemann(.62, 2.0, 1.0)
    cyl(-.95, 3.4, 0, .045, 1.5, mat('#8a5230', wood=True))        # Vogelhaus
    box(-.95, 3.4, 1.5, .5, .42, .04, mat('#c98548', wood=True), .01)
    for q in (-1, 1):
        box(-.95 + q * .17, 3.4, 1.54, .04, .3, .22, mat('#c98548', wood=True), .006)
        o = box(0, 0, 0, .4, .5, .035, mat('#b83f33'), .008); o.location = (-.95 + q * .15, 3.4, 1.84); o.rotation_euler.y = q * .62
        o = box(0, 0, 0, .38, .5, .09, schnee(), .04); o.location = (-.95 + q * .15, 3.4, 1.905); o.rotation_euler.y = q * .62
    for i in range(7):
        ball(-.95 + random.uniform(-.1, .1), 3.3 + random.uniform(-.05, .05), 1.555, .016, '#e8b04a', sub=1)
    # Schlitten
    ho = mat('#d99350', .6, wood=True)
    for q in (-1, 1):
        tube([(-1.05 + q * .17, 1.75, .36), (-1.05 + q * .17, 1.62, .22), (-1.05 + q * .17, 1.7, .08), (-1.05 + q * .17, 2.55, .08)], .02, mat('#e8453c', .4))
    for i in range(4):
        box(-1.14 + i * .06, 2.2, .24, .05, .8, .022, ho, .005)
    for yy in (1.95, 2.45):
        box(-1.05, yy, .08, .36, .04, .16, ho, .006)
    # Zaun mit Lichterkette, Tannen, Baum, Nachbarhaeuser
    zaun(-2.4, 7.5, 4.6, .85)
    kk = []
    for i in range(7):
        for k in range(8):
            t = k / 8
            kk.append((-2.4 + (i + t) * 1.3, 4.52, .9 - .5 * t * (1 - t)))
    lichterkette(kk, .26, .042)
    for lx in (-1.5, .5, 2):
        point(lx, 4.2, .7, 5, '#ffb07a', .3)
    tanne(-.6, 6.3, 3.8); tanne(1.1, 7.2, 4.4, c='#2a7050'); tanne(4.7, 5.7, 3.8); tanne(6.2, 7.5, 5, c='#2a7050'); tanne(-2.2, 8, 4.2, c='#2a7050'); tanne(3.0, 9.5, 4.6)
    haufen(4.35, 1.9, 0, .7, .5, .35); haufen(-3.1, 1.6, 0, .6, .3, .16)
    huegel_hinten(14)
    for (mx, my, mw, mh, c) in ((-1.0, 15, 3, 2.4, '#d9b184'), (4.4, 16, 2.8, 2.4, '#c98f86'), (9.2, 14, 3, 2.4, '#b98fae')):
        mini_haus(mx, my, mw, mh, c)
    flocken(-4.5, -2.5, 4.5, 3, 4.5, 150, .013)
    daemmerung(1.5, (56, 0, -40), .66)
    kam = camera((0, -5.9, 1.4), (0, 0, 1.4), 31); kam.data.shift_y = .035
    render('hauswinter', 'b', {'du': (-.15, -.35, 0), 'links': (-1.75, -.2, 0), 'rechts': (1.7, -.2, 0), 'ecke': (-2.0, 1.2, 0), 'schneemann': (.62, 2.0, 0), 'vorne': (0, -1.4, 0)})




# ================= c : Opas Fenster von aussen, nah =================
if WILL in (None, 'c'):
    reset(31)
    # innen: warmes Wohnzimmer (Wand, Bild, Lampe, Regal) -> Opa kommt spaeter dazwischen
    FX, FW, FH = 0, 1.7, 1.4
    box(0, 2.6, 0, 6, .1, 3, mat('#f0b56a', .9, noise=.05), 0)
    box(0, 2.54, 0, 6, .03, 1.12, mat('#d98f4e', .9), 0); box(0, 2.52, 1.12, 6, .05, .06, '#fff0d8', .01)
    box(-2.6, 1.3, 0, .1, 2.6, 3, mat('#e8ab62'), 0); box(2.6, 1.3, 0, .1, 2.6, 3, mat('#e8ab62'), 0)
    box(0, 1.3, 2.75, 6, 2.6, .1, mat('#f3cf98'), 0); box(0, 1.3, -.1, 6, 2.6, .1, mat('#a9683a'), 0)
    picture(.12, 2.55, 1.6, .62, .5, '#8fd0ff', '#ffe28a')
    picture(-.5, 2.55, 1.72, .36, .46, '#ffb38a', '#fff3d6', frame='#fff0d8')
    cyl(.98, 2.1, 0, .02, 1.7, '#3b3f55'); cyl(.98, 2.1, 1.62, .26, .34, mat('#ffdf9a', emit=1.6), r2=.16)
    box(-1.15, 2.35, 0, .8, .36, 2.1, mat('#9c6236', wood=True), .02)
    for z in (1.1, 1.52):
        box(-1.15, 2.16, z - .05, .74, .03, .04, '#7a4a26', 0)
        for i in range(8):
            box(-1.44 + i * .083, 2.15, z, .066, .08, random.uniform(.24, .33), random.choice(['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#f4efe2', '#8a5fd0']), .008)
    point(.95, 1.7, 1.75, 34, '#ffc070', .2); area(0, 1.0, 2.6, 1.6, 40, '#ffd296')
    vor = set(o.name for o in bpy.context.scene.objects)
    # aussen: Wand mit Oeffnung
    wand = mat('#f7dca4', .85, noise=.07, noise_scale=2.2, bump=.05)
    z0 = .95
    box(-(FW / 2 + 2), -.1, 0, 4, .2, 3.6, wand, 0); box(FW / 2 + 2, -.1, 0, 4, .2, 3.6, wand, 0)
    box(0, -.1, 0, FW, .2, z0, wand, 0); box(0, -.1, z0 + FH, FW, .2, 1.25, wand, 0)
    box(0, -.13, 0, 9.6, .2, .42, mat('#a86a50', .9, noise=.2, noise_scale=8), .02)
    box(0, -.24, 2.86, 9.6, .1, .13, '#fff0d6', .015)
    rahmen = mat('#fff0dc', .6)
    for s in (-1, 1):
        box(s * FW / 2, -.17, z0 - .04, .13, .2, FH + .08, rahmen, .025)
        box(s * (FW / 2 - .09), -.12, z0, .07, .1, FH, rahmen, .015)
        # Laden
        lx = s * (FW / 2 + .36)
        box(lx, -.235, z0 - .06, .52, .06, FH + .12, mat('#3f8f88', .7), .02)
        for k in range(12):
            o = box(lx, -.275, z0 + .05 + k * (FH - .06) / 12, .38, .03, .085, mat('#5bb0a6', .7), .012); o.rotation_euler.x = -.35
        box(lx, -.27, z0 + FH * .5 - .05, .5, .05, .09, mat('#3f8f88', .7), .012)
        for zz in (z0 + .15, z0 + FH - .2):
            box(s * (FW / 2 + .1), -.265, zz, .14, .03, .05, '#2f3550', .008)
        # Vorhaenge innen, gerafft
        for i in range(7):
            k = i / 6
            x0_, xm, xu = s * (FW / 2 - .04 - k * .4), s * (FW / 2 - .06 - k * .12), s * (FW / 2 - .04 - k * .24)
            tube([(x0_, .14, z0 + FH + .06), (x0_ * .98 + xm * .02, .14, z0 + FH * .82), (xm + (x0_ - xm) * .35, .14, z0 + FH * .55), (xm, .13, z0 + FH * .36), (xu, .14, z0 - .1)], .042, mat(['#f2635a', '#e0524e'][i % 2], .95))
        ball(s * (FW / 2 - .12), .1, z0 + FH * .36, .1, mat('#ffcf5a', .9), scale=(1.1, .7, .45), sub=3)
    for zz in (z0 - .05, z0 + FH - .06):
        box(0, -.176, zz, FW + .14, .2, .13, rahmen, .025)
    box(0, -.12, z0, .055, .07, FH, rahmen, .012)
    box(0, -.124, z0 + FH * .7, FW, .07, .05, rahmen, .012)
    box(0, -.22, z0 - .13, FW + .4, .36, .09, rahmen, .025)
    # Schnee auf Fensterbank, Rahmen, Sims; Eisblumen-Ecken; Zapfen
    schneewulst(-FW / 2 - .2, FW / 2 + .2, -.27, z0 - .05, .34, .16)
    schneewulst(-FW / 2 - .06, FW / 2 + .06, -.19, z0 + FH + .05, .2, .1)
    for s in (-1, 1):
        schneewulst(s * (FW / 2 + .36) - .26, s * (FW / 2 + .36) + .26, -.24, z0 + FH + .04, .13, .09)
    schneewulst(-2.8, 2.8, -.26, 2.97, .2, .12)
    for i in range(16):
        L = random.uniform(.06, .17)
        cyl(random.uniform(-1.0, 1.0), -.37, z0 - .1 - L, .002, L, mat('#dcecff', .15, emit=.1), r2=.018, seg=8)
    # Lichterkette ueber dem Fenster, Zweige mit Beeren auf der Bank
    kk = []
    for i in range(5):
        for k in range(9):
            t = k / 8
            kk.append((-2.5 + (i + t), -.36, 2.84 - .16 * 4 * t * (1 - t)))
    lichterkette(kk, .2, .045)
    for lx in (-1.5, 0, 1.5):
        point(lx, -.55, 2.6, 5, '#ffb888', .25)
    for i in range(26):     # Tannenzweig-Gesteck links auf der Bank
        a = random.uniform(-1.25, 1.25)
        L = random.uniform(.12, .24)
        b0 = Vector((-.62 + random.uniform(-.12, .12), -.33, z0 + .08))
        b1 = b0 + Vector((math.sin(a) * L, random.uniform(-.09, .02), math.cos(a) * L * .55))
        o = cyl(0, 0, 0, .03, L * 1.3, mat(random.choice(['#2f7d46', '#3b8f55']), .9), r2=.004, seg=7)
        o.location = (b0 + b1) / 2
        o.rotation_euler = (b1 - b0).to_track_quat('Z', 'Y').to_euler()
    for i in range(6):
        ball(-.62 + random.uniform(-.17, .17), -.41, z0 + .1 + random.uniform(0, .08), .026, mat('#ff4a3a', .4, emit=.15), sub=2)
    cyl(-.62, -.35, z0 + .06, .036, .16, '#fff0d8'); ball(-.62, -.35, z0 + .25, .018, mat('#ffd060', emit=5), scale=(.8, .8, 1.7), sub=2)
    point(-.62, -.45, z0 + .3, 3, '#ffb050', .05)
    flocken(-2.4, -1.9, 2.4, -.5, 3.2, 110, .009)
    bush(-2.0, -.6, .4, '#3f8a55', 4); haufen(-2.0, -.6, .46, .5, .36, .18)
    bush(1.95, -.6, .36, '#3f8a55', 4); haufen(1.95, -.6, .42, .46, .34, .17)
    _s = bpy.data.lights.new('sun', 'SUN'); _s.energy = 1.5; _s.color = rgb('#b9b4ff')[:3]; _s.angle = .06
    o = bpy.data.objects.new('sun', _s); o.rotation_euler = [math.radians(a) for a in (52, 0, -36)]
    bpy.context.scene.collection.objects.link(o)
    from bl import _world
    _world('#4a58b0', '#e0a0a0', .62)
    fg = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE') and o.name not in vor]
    camera((0, -4.1, 1.62), (0, 0, 1.68), 34)
    render('hauswinter', 'c', {'fenster': (0, .55, .5), 'links': (-.42, .6, .5), 'rechts': (.42, .6, .5), 'bank': (0, -.3, z0 + .05)}, fg=fg)
