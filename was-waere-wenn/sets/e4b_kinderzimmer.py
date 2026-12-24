"""Kinderzimmer von DU (etwa 10) mit Jules Gaestematratze, Folge 4 Teil B. Grundlage: sets/kinderzimmer.py.
Ansichten:
 a = Abend, Lampe und Lichterkette an, Bett gemacht, Chipstuete        b = Nacht, Licht aus, beide Decken liegen ueber einem Koerper
 d = Nacht, DUs Decke zurueckgeschlagen, Zimmertuer offen              c = Morgen, Sonne durchs Fenster, beide Decken zurueckgeschlagen
 e = Flur vor der Zimmertuer (Tag), offene Tuer mit Blick ins Zimmer
Welt: Bett hinten (Kopf links, Liegeflaeche z .50), davor Gasse, dann die Matratze (Liegeflaeche z .17), Fenster ueber dem Bett, Tuer hinten rechts.
Figuren sind Tafeln: Liegende liegen entlang x, die Decke ist echte Geometrie VOR der Figurenebene (siehe decke()). Kamera beim Liegen hoechstens 30 Grad aus der y-Achse."""
from bl import *
import bl
from mathutils import Matrix, noise as mn


# ---------- Helfer (aus kinderzimmer.py, flur.py, opazimmer.py) ----------
_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=0, seg=3):
    """Wie bl.box, aber jede Kiste minimal anders gross: deckungsgleiche Flaechen wuerden sonst schwarz flimmern."""
    _nb[0] += 1
    k = (_nb[0] * 5 % 11) * .00016
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz, m, bevel, rot, seg)


bl.box = box


def place(f, x=0, y=0, z=0, rot=0, s=1.0):
    """f() baut im Ursprung (Vorderseite -y); danach alles gemeinsam verschieben/drehen."""
    old = set(o.name for o in bpy.data.objects)
    f()
    new = [o for o in bpy.data.objects if o.name not in old]
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in new:
        o.matrix_basis = T @ o.matrix_basis
    return new


def _lk(ob, m):
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M(m))
    return ob


def dots(x0, x1, z0, z1, step, y, c, r=.02, star=False):
    """Tapetenmuster an der Rueckwand."""
    me = bpy.data.meshes.new('d')
    bm = bmesh.new()
    n = 10 if star else 8
    j = 0
    z = z0
    while z < z1:
        x = x0 + (step / 2 if j % 2 else 0)
        while x < x1:
            bm.faces.new([bm.verts.new((x + math.cos(k / n * 6.283 + 1.57) * r * (.45 if star and k % 2 else 1), y, z + math.sin(k / n * 6.283 + 1.57) * r * (.45 if star and k % 2 else 1))) for k in range(n)])
            x += step
        z += step * .8
        j += 1
    bm.to_mesh(me)
    bm.free()
    return _lk(bpy.data.objects.new('d', me), mat(c))


def curtain(x0, x1, z0, z1, m, folds=6, amp=.04, y=0, gather=0.0):
    """Gewellter Vorhang in der Ebene y."""
    me = bpy.data.meshes.new('cu')
    bm = bmesh.new()
    nx, nz = folds * 10, 14
    g = []
    cx = (x0 + x1) / 2
    for j in range(nz + 1):
        k = j / nz
        w = 1 - gather * math.sin(k * math.pi) ** 2
        g.append([bm.verts.new((cx + (x0 + (x1 - x0) * i / nx - cx) * w, y + math.sin(i / nx * folds * 6.283) * amp * (1 - .35 * k), z0 + (z1 - z0) * k)) for i in range(nx + 1)])
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me)
    bm.free()
    return _lk(bpy.data.objects.new('cu', me), m)


def books(x, y, z, n, dx=.05, cols=('#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#f4efe2', '#8a5fd0', '#f08aa8'), h=(.2, .28), d=.17):
    for i in range(n):
        w = random.uniform(.6, 1) * dx
        o = box(x + dx / 2, y, z, w * .95, d, random.uniform(*h), random.choice(cols), .006)
        if i == n - 1 and n > 4:
            o.rotation_euler = (0, math.radians(-9), 0)
            o.location.x += .025
        x += w


def poster(x, y, z, w, h, bg, rot=0, pins=True):
    box(x, y - .008, z, w, .012, h, mat(bg, .8), .003)
    if pins:
        for s in (-1, 1):
            ball(x + s * (w / 2 - .035), y - .018, z + h - .035, .014, mat('#ff5a4a', .4), sub=2)


def disc(x, y, z, r, m, t=.008, sx=1, sz=1):
    o = cyl(x, y, z - t / 2, r, t, m, rot=(90, 0, 0), seg=36)
    o.scale = (sx, sz, 1)
    return o


def football(x, y, r=.12):
    ball(x, y, r, r, mat('#f7f4ec', .5))
    d = mat('#2b2f55', .5)
    g = (1 + 5 ** .5) / 2
    for a in (-1, 1):
        for b in (-g, g):
            for v in ((0, a, b), (a, b, 0), (b, 0, a)):
                n = Vector(v).normalized()
                n.rotate(Matrix.Rotation(.4, 3, 'X') @ Matrix.Rotation(.3, 3, 'Y'))
                o = cyl(0, 0, -.004, r * .36, .008, d, seg=5, smooth=False)
                o.location = Vector((x, y, r)) + n * r * .965
                o.rotation_euler = n.to_track_quat('Z', 'Y').to_euler()


def lift(f, dz):
    old = set(o.name for o in bpy.data.objects)
    f()
    for o in bpy.data.objects:
        if o.name not in old:
            o.location.z += dz


def regal():
    """Offenes Regal, Front -y, 1.5 breit"""
    wd = mat('#d99a52', wood=True)
    for z in (0, .42, .84, 1.24):
        box(0, 0, z, 1.5, .36, .04, wd, .01)
    for x in (-.74, 0, .74):
        box(x, 0, 0, .04, .36, 1.26, wd, .01)
    box(0, .17, 0, 1.5, .02, 1.26, mat('#3f78b8'), 0)
    books(-.68, -.02, .46, 9); books(.06, -.02, .88, 11); books(-.68, -.02, .88, 5)
    for x, z, c in ((-.37, .04, '#ff7a5a'), (.37, .04, '#ffd23e'), (.37, .46, '#59b8e6')):
        box(x, -.03, z, .62, .32, .27, mat(c, .9), .035); box(x, -.2, z + .15, .18, .02, .05, '#ffffff', .01)
    ball(-.18, -.04, .98, .1, mat('#8a5fd0', .5)); cyl(-.25, -.04, 1.28, .08, .03, '#3b3f55')
    # oben: Kloetze, Auto, Pokal
    for i, c in enumerate(('#e8553c', '#ffd23e', '#5db04a')):
        box(.3 + i * .15, -.02, 1.28, .13, .13, .13, mat(c), .015, i * 13)
    box(.45, -.02, 1.41, .13, .13, .13, mat('#59b8e6'), .015, 20)
    cyl(-.5, -.02, 1.28, .07, .03, '#8a4b2d'); cyl(-.5, -.02, 1.31, .015, .09, mat('#ffcf3a', .3, .5)); ball(-.5, -.02, 1.47, .075, mat('#ffcf3a', .25, .5), scale=(1, 1, 1.1))


def noshadow(o):
    o.visible_shadow = False
    o.visible_diffuse = False
    return o


def woodv(c, rough=.62):
    m = mat(c, rough + .001, wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1)
    return m


def wall(x0, x1, y, h, m, holes, t=.2):
    cx = x0
    for a, b, z0, z1 in sorted(holes):
        box((cx + a) / 2, y + t / 2, 0, a - cx, t, h, m, 0)
        if z0 > 0:
            box((a + b) / 2, y + t / 2, 0, b - a, t, z0, m, 0)
        box((a + b) / 2, y + t / 2, z1, b - a, t, h - z1, m, 0)
        cx = b
    box((cx + x1) / 2, y + t / 2, 0, x1 - cx, t, h, m, 0)


# ---------- Masse ----------
W, D, H = 6.4, 4.8, 2.8
B = D / 2
F = 'Baloo2-ExtraBold.ttf'
WX, WW, WZ, WH = -.62, 1.4, 1.14, 1.18            # Fenster (Mitte, Breite, Unterkante, Hoehe)
DX0, DX1, DH = 1.98, 2.86, 2.06                   # Tueroeffnung hinten rechts
BX, BY, BZ = -1.15, 1.86, .52                     # Bett: Mitte, Liegeflaeche
GX, GY, GZ = -1.12, .40, .16                      # Gaestematratze: Mitte, Liegeflaeche
OBEN, UNTEN, LEISTE = '#b7b2e6', '#6a68bd', '#fff6e6'
ORANGE, CREME, TUERKIS = '#ff8f3c', '#fff0c9', '#2fae9f'


def misch(a, b, k):
    return '#%02x%02x%02x' % tuple(int(int(a[i:i + 2], 16) * (1 - k) + int(b[i:i + 2], 16) * k) for i in (1, 3, 5))


def sonne(d, power, c, soft=2.0):
    """Sonne mit Richtungsvektor (wohin das Licht faellt)."""
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy, l.color, l.angle = power, rgb(c)[:3], math.radians(soft)
    o = bpy.data.objects.new('sun', l)
    o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)


def stern(r, n=5, a=0.0):
    return [(math.sin(a + k / (2 * n) * 6.283) * r * (.46 if k % 2 else 1), math.cos(a + k / (2 * n) * 6.283) * r * (.46 if k % 2 else 1)) for k in range(2 * n)]


# ---------- Decken: echte Geometrie, verdeckt den Koerper der liegenden Figur ----------
def _glatt(a, b, x):
    q = max(0.0, min(1.0, (x - a) / (b - a)))
    return q * q * (3 - 2 * q)


def _linie(P, t):
    for (a, u), (b, v) in zip(P, P[1:]):
        if t <= b:
            return u + (v - u) * _glatt(0, 1, (t - a) / (b - a))
    return P[-1][1]


def decke(x0, x1, y0, y1, z, art, farben, vorn=.2, yk=None, muster=None, hoch=1.0, seed=0):
    """Bettdecke als Hoehenfeld. x0 = Saum am Kinn, x1 = Fussende, y0 = Vorderkante (haengt um vorn herunter).
    art 'zu' = liegt ueber einem Koerper mit Achse y = yk; 'glatt' = gemacht; 'auf' = zurueckgeschlagen, liegt als Haufen am Fussende.
    farben = (Flaeche, Saum, Streifen oder None)"""
    nx, ny, nv = 90, 44, 7
    yk = (y0 + y1) / 2 if yk is None else yk
    P = [(0, .43), (.12, .43), (.27, .36), (.4, .29), (.5, .25), (.58, .275), (.70, .13), (.78, .02), (1, .0)]     # Schulter, Huefte, Knie, Fuesse (Kind 1,4 m)

    def hoehe(x, y):
        t = (x - x0) / (x1 - x0)
        w = mn.noise(Vector((x * 3.1 + seed, y * 3.7, 1.7))) * .016 + mn.noise(Vector((x * 8 + seed, y * 6, 4.2))) * .007
        rand = min(1, (y1 - y) / .06 + .25)
        if art == 'zu':
            q = 1 - _glatt(.30, 1.0, abs(y - yk) / .40)
            f = .03 * q * (1 - q) * 4 * math.sin(x * 21 + y * 9 + seed)                      # Zugfalten an der Flanke
            return z + .045 * rand + w + _linie(P, t) * hoch * q + f * .5
        if art == 'glatt':
            return z + .06 * rand + w * .8
        e = _glatt(0, .16, t) * (1 - .55 * _glatt(.8, 1, t)) * (.45 + .55 * _glatt(0, .2, (y - y0) / (y1 - y0))) * (.6 + .4 * rand)
        b = .55 + .45 * math.sin(t * 9.5 + y * 2.2 + seed) + .9 * mn.noise(Vector((x * 4.2 + seed, y * 3.4, 9.1)))
        return z + .02 + (.10 + .10 * max(0, b)) * e * hoch + w
    me = bpy.data.meshes.new('decke')
    bm = bmesh.new()
    G = []
    for i in range(-1, nx + 1):
        x = x0 + (x1 - x0) * max(0, i) / nx
        R = []
        for k in range(nv):
            q = k / (nv - 1)
            hz = z - vorn + (hoehe(x, y0) - (z - vorn)) * math.sin(q * 1.5708)
            R.append((x, y0 - .028 + .028 * (1 - math.cos(q * 1.5708)) + (1 - q) * .014 * math.sin(x * 24 + seed), hz))
        for j in range(1, ny + 1):
            y = y0 + (y1 - y0) * j / ny
            R.append((x, y, hoehe(x, y)))
        if i == -1:
            R = [(p[0] + .012, p[1], min(p[2], z + .004)) for p in R]
        G.append([bm.verts.new(p) for p in R])
    for i in range(len(G) - 1):
        for j in range(len(G[0]) - 1):
            f = bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
            f.smooth = True
            d = (i / nx) * (x1 - x0)
            f.material_index = 1 if d < (.17 if art != 'auf' else .10) else 2 if farben[2] and int(d / .115) % 2 else 0
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('decke', me)
    bpy.context.scene.collection.objects.link(o)
    for c in (farben[0], farben[1], farben[2] or farben[0]):
        me.materials.append(mat(c, .97, noise=.07, noise_scale=5))
    if muster:                                            # Sterne folgen der Oberflaeche
        for i in range(12):
            for j in range(5):
                x, y = x0 + .27 + i * .2 + (j % 2) * .1, y0 + .1 + j * .19
                if x > x1 - .07 or y > y1 - .05:
                    continue
                e = .02
                n = Vector((hoehe(x - e, y) - hoehe(x + e, y), hoehe(x, y - e) - hoehe(x, y + e), 2 * e)).normalized()
                q = prism(stern(.043, 5, i * 1.3 + j), .006, mat(muster, .9), (x, y, hoehe(x, y) + .003))
                q.rotation_euler = (-n).to_track_quat('Y', 'Z').to_euler()
        for i in range(12):
            x = x0 + .3 + i * .2
            if x < x1 - .06:
                prism(stern(.04, 5, i), .008, mat(muster, .9), (x, y0 - .028, z - .06))
    return o


def kissen(x, y, z, sx, sy, sz, m, kipp=-10, rot=0, streifen=None):
    o = ball(x, y, z + sz / 2, 1, M(m), sub=5)
    for v in o.data.vertices:                             # Kugel -> weiches Kissen (Superellipse) mit Zipfeln
        a, b, c = v.co
        p = lambda q, e: math.copysign(abs(q) ** e, q)
        k = 1 + .09 * (abs(a) * abs(b)) ** 1.0 * 2
        v.co = (p(a, .55) * sx / 2 * k, p(b, .55) * sy / 2 * k, p(c, .85) * sz / 2 * (1 - .25 * (abs(a * b)) ** .5))
    o.rotation_euler = (0, math.radians(kipp), math.radians(rot))
    if streifen:
        o.data.materials.append(M(streifen))
        for f in o.data.polygons:
            if int((f.center.y / sy + 9) * 9) % 2:
                f.material_index = 1
    return o


def bettgestell():
    """Laenge entlang x (-1..1), Kopf links, y -.49 .. .48"""
    wd = mat('#d99a52', wood=True)
    prism([(-.5, 0), (.5, 0), (.5, .84), (.42, .96), (.2, 1.02), (-.2, 1.02), (-.42, .96), (-.5, .84)], .07, wd, (-1.0, 0, 0), (0, 0, 90), bevel=.018)
    prism([(-.5, 0), (.5, 0), (.5, .56), (.42, .64), (.2, .69), (-.2, .69), (-.42, .64), (-.5, .56)], .07, wd, (1.0, 0, 0), (0, 0, 90), bevel=.018)
    box(0, -.46, .14, 1.95, .05, .26, wd, .015)
    box(0, .46, .14, 1.95, .05, .26, wd, .015)
    for x in (-.48, .48):
        box(x, -.49, .16, .9, .03, .2, mat('#e8b06a', wood=True), .012)
        ball(x, -.515, .26, .022, mat('#3f7fd1', .4), sub=3)
    box(0, 0, .3, 1.9, .9, .22, mat('#fbf1dc', .95), .07)


def wecker(x, y, z, std, mi, rot=0):
    def w():
        r = mat('#e8453c', .35)
        cyl(0, 0, .02, .078, .055, r, rot=(90, 0, 0), bevel=.012).location.z = .095
        cyl(0, -.03, 0, .064, .012, mat('#fffaf0', .5), rot=(90, 0, 0)).location.z = .095
        for k in range(12):
            a = k / 12 * 6.283
            ball(math.sin(a) * .052, -.037, .095 + math.cos(a) * .052, .0045 if k % 3 else .007, '#2b2f55', sub=1)
        for a, L, t in (((std % 12 + mi / 60) / 12 * 6.283, .032, .009), (mi / 60 * 6.283, .049, .006)):
            o = box(math.sin(a) * L / 2, -.04, 0, t, .004, L, '#2b2f55', .001); o.location.z = .095 + math.cos(a) * L / 2; o.rotation_euler = (0, a, 0)
        for s in (-1, 1):
            ball(s * .046, 0, .172, .03, mat('#ffcf3a', .3, .5), (1, .9, .75), sub=3)
            cyl(s * .045, 0, 0, .011, .04, '#2b2f55')
        tube([(-.02, 0, .185), (0, 0, .205), (.02, 0, .185)], .006, '#2b2f55')
    place(w, x, y, z, rot)


def lampe(x, y, z, an):
    c = mat('#59b8e6', .35)
    cyl(x, y, z, .065, .02, c, bevel=.006)
    ball(x, y, z + .085, .065, c, (1, 1, 1.05), sub=4)
    cyl(x, y, z + .14, .012, .07, mat('#ffcf3a', .3, .5))
    cyl(x, y, z + .19, .125, .16, mat('#ffe3a0', .9, emit=1.5) if an else mat('#efe3c6', .9), r2=.08, bevel=.004)


def chips(x, y, z=0, rot=0, leer=False):
    """Offene Chipstuete, davor ein paar Chips; leer = zerknuellt, liegt."""
    def t():
        r = mat('#e8453c', .35, noise=.05)
        o = ball(0, 0, .16, 1, r, sub=5)
        for v in o.data.vertices:
            a, b, c = v.co
            e = 1 - abs(c) ** 5
            v.co = (math.copysign(abs(a) ** .6, a) * .125 * (.93 + .07 * e), math.copysign(abs(b) ** .8, b) * .075 * max(.12, e if c < 0 else .55 + .45 * e), c * .165 + .012 * mn.noise(Vector((a * 3, b * 3, c * 3 + rot))))
        box(0, -.066, .085, .15, .02, .12, mat('#fff0c9', .5), .01)
        ball(0, -.08, .115, .036, mat('#ffc23e', .6), (1.25, .25, .8), sub=3); ball(.03, -.084, .14, .03, mat('#ffd76a', .6), (1.2, .25, .8), sub=3)
        text('CHIPS', 0, -.072, .245, .062, '#fff6e6', extrude=.003)
        if not leer:
            for i in range(7):
                q = ball(math.cos(i * 2.4) * .05, math.sin(i * 2.4) * .025, .318 + .012 * (i % 3), .036, mat('#ffcf5a', .7), (1, .75, .2), sub=3); q.rotation_euler = (i, i * 1.7, i * 2.1)
    n = place(t, x, y, z, rot)
    if leer:
        T = Matrix.Translation((x, y, z + .06)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Rotation(math.radians(82), 4, 'X') @ Matrix.Rotation(math.radians(-rot), 4, 'Z') @ Matrix.Translation((-x, -y, -z))
        for o in n:
            o.matrix_basis = T @ o.matrix_basis
    for i in range(6 if not leer else 4):
        q = ball(x + .19 + .07 * math.cos(i * 2.4) * (1 + i * .16), y - .05 + .06 * math.sin(i * 2.4) * (1 + i * .2), z + .012 + .004 * (i % 2), .032 if not leer else .02, mat('#ffcf5a', .7), (1, .75, .22), sub=3); q.rotation_euler = (.2 * (i % 3 - 1), .25, i)


# ---------- Aussicht: die Strasse ----------
def strasse(zeit):
    """Kleine Strasse hinter dem Fenster (alles selbstleuchtend, wirft kein Licht ins Zimmer). zeit: 'tag' | 'abend' | 'nacht'"""
    n = zeit != 'tag'
    e = .5 if not n else .5
    f = (lambda c, k=.66: misch(c, '#1b2a78', k)) if n else (lambda c, k=0: c)
    alt = set(bpy.data.objects)
    Y, Z = 6.0, 1.16                                       # Hausfront, Strassenhoehe
    box(-.4, 8.2, -1, 16, .1, 8, mat('#93d4ff', 1, emit=e, color2='#d5f0ff', noise_scale=.35) if not n else mat('#22348f', 1, emit=.7, color2='#2f49b0', noise_scale=.35), 0)
    box(-.4, Y - .8, Z - .3, 14, 4.0, .3, mat(f('#a7adbd'), 1, emit=e * .8), 0)              # Fahrbahn
    box(-.4, Y - .28, Z, 14, .55, .035, mat(f('#ddd3c2'), 1, emit=e * .8), 0)
    box(-.4, Y - .57, Z, 14, .03, .036, mat(f('#ffffff', .4), 1, emit=e), 0)                 # weisser Strich am Bordstein
    if n:
        ball(.42, 8.0, 3.05, .17, mat('#fff3c4', 1, emit=1.5), (1, .1, 1), sub=4)
        for i in range(26):
            ball(-3.6 + (i * 1.93) % 6.4, 8.05, 2.35 + (i * .377) % 1.35, .011 + .006 * (i % 3), mat('#ffffff', 1, emit=1.6), (1, .2, 1), sub=1)
    else:
        for i in range(5):
            ball(-1.5 + i * .22, 8.0, 3.0 + .05 * (i % 2), .2, mat('#ffffff', 1, emit=e), (1, .2, .8), sub=3)
        for i in range(4):
            ball(.75 + i * .2, 8.0, 3.35 + .05 * (i % 2), .16, mat('#ffffff', 1, emit=e), (1, .2, .8), sub=3)
    for i, (x, w, h, wc, rc) in enumerate(((-3.35, 1.2, .92, '#e9b7a0', '#7a6a9c'), (-2.0, 1.12, 1.02, '#f3d58f', '#b85a3f'), (-.62, 1.16, .86, '#a9cbe0', '#c4563a'), (.76, 1.12, 1.0, '#f0c3b0', '#6f7fae'), (2.1, 1.2, .9, '#c9d79a', '#b85a3f'))):
        box(x, Y + .5, Z, w, 1, h, mat(f(wc), 1, emit=e * .8), 0)
        prism([(-w / 2 - .08, 0), (w / 2 + .08, 0), (0, .5)], 1.12, mat(f(rc), 1, emit=e * .7), (x, Y + .5, Z + h))
        box(x + w * .28, Y + .3, Z + h + .15, .1, .1, .36, mat(f('#a8604a'), 1, emit=e * .6), 0)
        tx = x + (.0 if i == 2 else -.3 if i % 2 else .3)
        box(tx, Y - .01, Z + .03, .2, .04, .4, mat(f('#3f6f9c' if i == 2 else '#8a5a3c'), 1, emit=e * .7), 0)
        hell = zeit == 'abend'
        for wx, wz in ([(-.36, .16), (.36, .16)] if i == 2 else [(tx * 0 + (.22 if i % 2 else -.22), .16)]) + [(-.28, .58), (.28, .58)]:
            an = hell and (i * 3 + int(wx * 9) + int(wz * 7)) % 3 != 0
            box(x + wx, Y - .01, Z + wz, .24, .04, .25, mat(f('#ffffff', .5), 1, emit=e * .7), 0)
            box(x + wx, Y - .035, Z + wz + .02, .2, .03, .21, mat('#ffd27a', 1, emit=1.1) if an else mat(f('#bfe3f7', .72), 1, emit=e * .8), 0)
        if i == 2:                                        # gegenueber: Haus mit der Lampe ueber der Tuer
            box(tx, Y - .06, Z + .0, .3, .12, .05, mat(f('#c9c2b8'), 1, emit=e * .7), 0)
            box(tx, Y - .05, Z + .475, .05, .1, .015, mat(f('#3b3f55'), 1, emit=e * .4), 0)
            ball(tx, Y - .1, Z + .455, .032, mat('#ffe9a8', 1, emit=3.0 if n else .9), sub=3)
            if n:
                for r_, a_ in ((.055, .28), (.085, .12)):
                    ball(tx, Y - .09, Z + .44, r_, mat('#ffb860', 1, emit=.7, alpha=a_), (1, .05, 1), sub=3)
    # Laterne mit Schaumstoff-Pulli
    lx, ly = -1.06, Y - .62
    cyl(lx, ly, Z, .018, .95, mat(f('#4a5070'), 1, emit=e * .6)); cyl(lx, ly, Z + .06, .042, .42, mat(f('#f08aa8'), 1, emit=e * .7), bevel=.01)
    ball(lx, ly, Z + .99, .055, mat('#fff0b8', 1, emit=1.6 if n else .8), sub=3); cyl(lx, ly, Z + 1.03, .06, .03, mat(f('#4a5070'), 1, emit=e * .6), r2=.01)
    for i in range(4):
        ball(-1.32 + (i % 2) * .1 + (i // 2) * 2.76, Y - .12, Z + .1 + .07 * (i % 2), .13, mat(f('#5fae52'), 1, emit=e * .6), lumpy=.25, sub=3)
    for o in bpy.data.objects:
        if o not in alt:
            noshadow(o)


def fenster():
    fr = mat('#ffffff', .5)
    for s in (-1, 1):
        box(WX + s * WW / 2, B + .05, WZ - .02, .09, .3, WH + .06, fr, .015)
    for zz in (WZ - .05, WZ + WH - .03):
        box(WX, B + .05, zz, WW + .08, .3, .08, fr, .015)
    box(WX, B + .06, WZ, .05, .05, WH, fr, .01)
    box(WX, B + .06, WZ + WH * .64, WW, .05, .045, fr, .01)
    box(WX, B - .07, WZ - .075, WW + .26, .26, .05, fr, .015)
    vh = mat('#ff7f66', .95, noise=.06)
    tube([(WX - WW / 2 - .34, B - .12, WZ + WH + .15), (WX + WW / 2 + .34, B - .12, WZ + WH + .15)], .018, mat('#c98746', wood=True))
    for s in (-1, 1):
        ball(WX + s * (WW / 2 + .35), B - .12, WZ + WH + .15, .034, mat('#c98746'), sub=3)
        o = curtain(-.2, .2, 0, WH + .42, vh, 5, .032, 0, .25)
        o.location = (WX + s * (WW / 2 + .12), B - .13, WZ - .28)
        box(WX + s * (WW / 2 + .12), B - .13, WZ + .22, .3, .1, .045, mat('#ffd9c9', .9), .018)
    # Fensterbank: Kaktus und Papierflieger
    cyl(WX + .5, B - .08, WZ - .025, .045, .08, mat('#59b8e6', .5), r2=.058, bevel=.006); ball(WX + .5, B - .08, WZ + .11, .05, mat('#4f9e5a', .8, noise=.2, noise_scale=20), (.85, .85, 1.35), sub=3); ball(WX + .5, B - .08, WZ + .185, .018, '#ff6f91', sub=2)


def tuerblatt(schild=True):
    w = DX1 - DX0 - .01
    dm = mat('#fbeccb', .6)
    box(-w / 2, 0, .01, w, .045, DH - .02, dm, .01)
    for zz, hh in ((.18, .72), (1.05, .82)):
        for s in (-1, 1):
            box(-w / 2, s * .024, zz, w - .28, .012, hh, mat('#ecd3a0', .6), .005)
    for s in (-1, 1):
        ball(-w + .08, s * .06, 1.0, .035, mat('#e0a83a', .25, .7), sub=3)
    if schild:
        # innen: Jahresplan und Aufkleber
        for i, (x, z, c) in enumerate(((-.3, 1.55, '#ff7a5a'), (-.55, 1.66, '#59b8e6'), (-.42, 1.32, '#7cc65c'))):
            o = disc(x, -.036, z, .055 + .012 * (i % 2), mat(c, .5), .006); o.rotation_euler = (math.radians(90), 0, 0)
            prism(stern(.03, 5, i), .004, mat('#fffaf0'), (x, -.042, z))


def schreibtisch():
    wd = mat('#e0a358', .5, wood=True)
    dw = mat('#c98746', wood=True)
    box(0, 0, .7, 1.24, .58, .05, wd, .02)
    box(.4, 0, 0, .38, .52, .7, dw, .015)
    for i in range(3):
        box(.4, -.265, .05 + i * .215, .32, .03, .19, mat(['#59b8e6', '#ffb03a', '#ff7a5a'][i]), .015)
        ball(.4, -.29, .145 + i * .215, .018, '#ffffff', sub=2)
    box(-.58, 0, 0, .05, .52, .7, dw, .012)
    # Hausaufgaben, Stifte, Globus, Lampe
    box(-.16, -.1, .75, .2, .27, .012, '#3f7fd1', .003, 8); box(.05, -.08, .75, .2, .27, .01, '#fff6e0', .003, -6)
    for i in range(4):
        box(.05, -.16 + i * .05, .7605, .13, .006, .001, '#8a9ad8', 0, -6)
    cyl(.26, .12, .75, .04, .1, mat('#8a5fd0'), bevel=.006)
    for i, c in enumerate(('#ffb03a', '#e8553c', '#5db04a')):
        cyl(.25 + i * .013, .12, .78, .006, .14, mat(c), rot=(0, i * 9 - 9, 0), seg=8)
    cyl(.47, .08, .75, .07, .015, dw, bevel=.004); tube([(.47 + .125 * math.cos(a), .08, .915 + .125 * math.sin(a)) for a in [-1.7 + i * .2 for i in range(17)]], .007, mat('#e0a83a', .3, .7))
    g = ball(.47, .08, .915, .105, mat('#59b8e6', .4), sub=4)
    for a, b, r in ((-.4, .3, .05), (.5, .1, .055), (.1, -.5, .045), (-.9, -.2, .04)):
        ball(.47 + .098 * math.sin(a) * math.cos(b), .08 - .098 * math.cos(a) * math.cos(b), .915 + .098 * math.sin(b), r, mat('#7cc65c', .5), (1, .35, .9), sub=3).rotation_euler = (0, 0, a)
    r = mat('#ff5f4a', .4)
    cyl(-.45, .12, .75, .08, .022, r, bevel=.008); tube([(-.45, .12, .77), (-.52, .13, .98), (-.36, .07, 1.13)], .011, r)
    cyl(-.32, .05, 1.05, .09, .11, r, r2=.032, rot=(12, 28, 0))


def stuhl():
    g = mat('#4a5070', .4)
    for a in range(5):
        t = a * 1.2566
        tube([(0, 0, .1), (math.cos(t) * .22, math.sin(t) * .22, .06)], .016, g); ball(math.cos(t) * .22, math.sin(t) * .22, .035, .034, '#2b2f55', sub=2)
    cyl(0, 0, .08, .025, .36, g)
    box(0, 0, .43, .42, .4, .07, mat('#ff7f66', .9), .035)
    box(0, -.2, .58, .38, .06, .36, mat('#ff7f66', .9), .03); box(0, -.19, .4, .05, .03, .3, g, .008)
    # DUs Kapuzenpulli haengt ueber der Lehne
    p = mat('#1f9d8f', .95, noise=.08)
    box(0, -.205, .62, .46, .13, .35, p, .06); box(0, -.275, .74, .465, .02, .1, mat('#ffcf4a', .95), .008)
    for s in (-1, 1):
        o = cyl(s * .235, -.2, .5, .045, .4, p, r2=.055); o.rotation_euler = (0, math.radians(-s * 6), 0); ball(s * .216, -.2, .9, .056, p, sub=3)
    ball(0, -.15, .97, .13, p, (1.1, .6, .5), sub=4)


def sockenfuss(c, c2):
    prism([(-.045, 0), (.045, 0), (.045, -.13), (.10, -.15), (.125, -.175), (.12, -.205), (.09, -.22), (-.01, -.22), (-.04, -.195), (-.045, -.16)], .03, mat(c, .95), (0, 0, 0), bevel=.008)
    box(0, 0, -.03, .098, .036, .03, mat(c2, .95), .006)


def reisetasche():
    """Jules Uebernachtungstasche"""
    m = mat('#ffb0a0', .9, noise=.06); r = mat('#2f9fb5', .8)
    o = cyl(0, 0, .02, .15, .48, m, rot=(0, 90, 0), bevel=.05); o.location.z = .15; o.scale = (.95, 1, 1)
    for s in (-1, 1):
        cyl(s * .12, 0, 0, .156, .045, r, rot=(0, 90, 0)).location.z = .15
        tube([(s * .12, -.13, .22), (s * .1, -.1, .36), (0, -.09, .4)][:2] + [(0, -.09, .4)], .012, r)
    box(0, -.005, .29, .4, .015, .015, '#fff6e6', .004)
    ball(.22, -.12, .2, .04, mat('#ffd23e', .6), sub=3)
    # Aermel haengt heraus
    q = cyl(-.1, -.12, .2, .035, .2, mat('#6fd0c4', .95), rot=(24, 12, 0)); ball(-.12, -.03, .3, .09, mat('#6fd0c4', .95), (1.2, .7, .5), sub=3)


def turnschuh(c):
    m = mat(c, .7)
    ball(0, -.055, .045, .05, m, (.8, 1.45, .8), sub=3); box(0, .05, .012, .078, .12, .08, m, .03); box(0, -.015, 0, .082, .22, .024, mat('#fff3dc', .8), .01)


def kommode():
    """rechts an der Wand, Front -y"""
    wd = mat('#e9dcc6', .6)
    box(0, 0, .06, 1.15, .44, .78, wd, .02); box(0, -.01, .84, 1.2, .48, .04, mat('#d99a52', wood=True), .012)
    for i in range(3):
        for s in (-1, 1):
            box(s * .285, -.225, .1 + i * .25, .54, .03, .225, mat(('#8fd0f5', '#ff9f8a', '#b7e0a0')[(i + (s > 0)) % 3], .7), .014); ball(s * .285, -.25, .21 + i * .25, .02, '#ffffff', sub=2)
    q = box(-.285, -.29, .6, .5, .14, .2, mat(('#8fd0f5'), .7), .014)                       # offene Schublade, Socke
    place(lambda: sockenfuss('#e23b30', '#fff3dc'), -.36, -.375, .8)
    # Goldfischglas
    ball(.28, 0, 1.03, .15, mat('#bfe9ff', .1, emit=.12, alpha=.45), (1, 1, .92), sub=4); ball(.28, 0, .99, .135, mat('#6cc4e8', .2, emit=.1, alpha=.6), (1, 1, .72), sub=4)
    ball(.25, -.06, 1.0, .034, mat('#ff8a2a', .5, emit=.2), (1.4, .7, 1), sub=3); prism([(0, 0), (.045, .03), (.045, -.03)], .01, mat('#ff8a2a', .5), (.29, -.06, 1.0))
    books(-.45, .02, .88, 5); ball(-.08, 0, .96, .075, mat('#ffcf3a', .3, .4), sub=3)


def flurstueck(licht):
    """Flur hinter der Zimmertuer, Farben wie sets/flur.py."""
    yb = B + 1.35
    box(2.65, yb + .05, 0, 2.5, .1, H, mat('#f6cf8c', noise=.05), 0)
    for i in range(8):
        box(1.55 + i * .3, yb - .003, .98, .075, .006, H - 1.0, mat('#fadfa9', .9), 0)
    box(2.65, yb - .012, 0, 2.5, .024, .92, mat('#3f8fb0', .6), 0); box(2.65, yb - .03, .92, 2.5, .05, .06, '#fff3dc', .012); box(2.65, yb - .03, 0, 2.5, .05, .13, '#fff3dc', .012)
    box(2.65, B + .8, -.1, 2.5, 1.4, .1, mat('#c98a52', .5, wood=True), 0)
    box(2.65, B + .75, 0, 2.5, .7, .014, mat('#d9573f', 1, noise=.1, noise_scale=20), .004)
    box(2.65, B + .75, H, 2.7, 1.6, .1, '#fbe9c8', 0)
    for x in (1.4, 3.9):
        box(x, B + .84, 0, .1, 1.4, H, mat('#f6cf8c'), 0)
    picture(2.24, yb - .003, 1.38, .4, .5, '#8fd0ff', '#ffe28a')


def zimmer(zeit, bett='glatt', gast='glatt', tuer=0, uhr=(10, 58)):
    nacht = zeit == 'nacht'
    lampe_an = zeit == 'abend'
    room(W, D, H, wall=OBEN, floor='#c98d5a', wall2=None)
    for o in list(bpy.context.scene.objects):                    # Rueckwand neu: mit Fenster und Tuer
        if o.location.y > B - .05:
            bpy.data.objects.remove(o)
    wm, low = mat(OBEN, noise=.05, noise_scale=1.5), mat(UNTEN, noise=.05)
    wall(-W / 2 - .2, W / 2 + .2, B, H, wm, [(WX - WW / 2, WX + WW / 2, WZ, WZ + WH), (DX0, DX1, -.01, DH)], .12)
    for x0, x1 in ((-W / 2, DX0), (DX1, W / 2)):
        box((x0 + x1) / 2, B - .012, 0, x1 - x0, .025, .98, low, 0)
        box((x0 + x1) / 2, B - .03, .98, x1 - x0, .05, .055, LEISTE, .012)
        box((x0 + x1) / 2, B - .03, 0, x1 - x0, .06, .13, LEISTE, .012)
    for s in (-1, 1):
        box(s * (W / 2 - .012), 0, 0, .025, D, .98, low, 0)
        box(s * (W / 2 - .03), 0, .98, .05, D, .055, LEISTE, .012)
    sc = '#e3e0fb'
    dots(-W / 2 + .1, WX - WW / 2 - .1, 1.2, H - .15, .3, B - .003, sc, .028, True)
    dots(WX + WW / 2 + .12, DX0 - .1, 1.2, H - .15, .3, B - .003, sc, .028, True)
    dots(DX1 + .14, W / 2, 1.2, H - .15, .3, B - .003, sc, .028, True)
    dots(WX - WW / 2 - .1, WX + WW / 2 + .12, WZ + WH + .14, H - .1, .3, B - .003, sc, .028, True)
    # Decke mit Leuchtsternen
    c = box(0, 0, H, W + .4, D + .4, .1, mat('#dcd9f6'), 0)
    if zeit in ('tag', 'abend'):
        noshadow(c)
    for s in (-1, 1):
        box(s * (W / 2 - .05), 0, H - .12, .1, D, .12, LEISTE, .03)
    box(0, B - .05, H - .118, W, .1, .12, LEISTE, .03)
    for i in range(16):
        o = prism(stern(.034 + .012 * (i % 3), 5, i), .006, mat('#f4f7b0', .8, emit=.55 if nacht else .1), (-2.2 + (i * .83) % 4.2, .3 + (i * .47) % 1.9, H - .006), (90, 0, 0))
    # Tuer
    for x in (DX0 - .045, DX1 + .045):
        box(x, B - .0, 0, .1, .2, DH + .05, LEISTE, .012)
    box((DX0 + DX1) / 2, B - .0, DH, DX1 - DX0 + .19, .2, .1, LEISTE, .012)
    if tuer:
        flurstueck(1)
    place(tuerblatt, DX1 - .005, B - (.03 if tuer else .02), 0, tuer)
    tube([(DX0 - .32, B - .02, 1.62), (DX0 - .32, B - .09, 1.6)], .012, mat('#e0a83a', .3, .7))
    # Bademantel am Haken
    p = mat('#ffb0a0', .97, noise=.1)
    o = cyl(DX0 - .32, B - .1, .78, 1, .78, p, r2=.72); o.scale = (.15, .075, 1); ball(DX0 - .32, B - .1, 1.555, 1, p, (.112, .06, .05), sub=4)
    for s in (-1, 1):
        o = cyl(DX0 - .32 + s * .135, B - .115, .98, .042, .55, p, r2=.05); o.rotation_euler = (0, math.radians(-s * 6), 0)
    box(DX0 - .32, B - .17, 1.13, .25, .02, .04, mat('#ffffff', .9), .008)
    fenster()
    strasse('tag' if zeit in ('morgen', 'tag') else zeit)
    # ---- Bett ----
    place(bettgestell, BX, BY, 0)
    kissen(BX - .66, BY, BZ - .02, .52, .78, .13, mat('#8fc7f2', .95), -4)
    f = (ORANGE, CREME, None)
    if bett == 'zu':
        decke(BX - .29, BX + .95, BY - .515, BY + .43, BZ, 'zu', f, .22, BY - .02, CREME, seed=3)
    elif bett == 'glatt':
        decke(BX - .47, BX + .95, BY - .515, BY + .43, BZ, 'glatt', f, .22, None, CREME, seed=3)
    else:
        decke(BX + .46, BX + .95, BY - .53, BY + .43, BZ, 'auf', f, .26, None, CREME, 1.15, seed=5)
    # Teddy: sitzt am Bettende auf dem Boden, nachts im Dunkeln (nur klein)
    # ---- Nachttisch ----
    nx, ny = BX - 1.36, BY + .24
    wd = mat('#d99a52', wood=True)
    box(nx, ny, 0, .42, .4, .5, wd, .02); box(nx, ny - .01, .5, .47, .45, .035, mat('#e8b06a', wood=True), .012)
    box(nx, ny - .2, .28, .34, .02, .17, mat('#ff7a5a', .7), .01); ball(nx, ny - .22, .365, .016, '#ffffff', sub=2); box(nx, ny - .195, .06, .34, .02, .18, mat('#7a4c26', .9), .004)
    books(nx - .15, ny - .1, .065, 5, .045, h=(.12, .16), d=.1)
    lampe(nx - .08, ny + .06, .535, lampe_an)
    wecker(nx + .1, ny - .09, .535, *uhr, rot=-14)
    # ---- Wand links: Planeten, Regalbrett ----
    poster(-2.62, B, 1.3, .7, .92, '#26356f')
    for x, z, r, c in ((-2.72, 1.95, .1, '#ffb03a'), (-2.42, 1.84, .045, '#6cc4e8'), (-2.5, 1.55, .075, '#ff8a6a'), (-2.78, 1.6, .035, '#9ad67a'), (-2.8, 1.42, .05, '#c9a6ff'), (-2.4, 2.08, .012, '#ffffff'), (-2.55, 1.74, .01, '#ffffff'), (-2.4, 1.4, .012, '#ffffff'), (-2.62, 1.4, .009, '#ffffff'), (-2.86, 2.1, .011, '#ffffff')):
        disc(x, B - .02, z, r, mat(c))
    disc(-2.5, B - .026, 1.55, .125, mat('#ffe28a'), .003, 1, .2)
    box(-1.74, B - .13, 1.5, .62, .24, .035, wd, .012)
    for x in (-1.96, -1.52):
        prism([(0, 0), (0, -.13), (.028, -.13), (.028, 0)], .14, mat('#c98746'), (x, B - .09, 1.5))
    books(-2.02, B - .13, 1.535, 5, .048)
    cyl(-1.62, B - .13, 1.535, .046, .022, '#8a4b2d'); cyl(-1.62, B - .13, 1.55, .011, .065, mat('#ffcf3a', .3, .5)); ball(-1.62, B - .13, 1.665, .054, mat('#ffcf3a', .25, .5), (1, 1, 1.15))
    # Lichterkette
    n = 26
    P = [(-3.1 + i * 5.0 / n, B - .07, 2.6 - .11 * abs(math.sin(i / n * 3 * 3.1416))) for i in range(n + 1)]
    tube(P, .005, '#5f8a4a')
    for i, (x, y, z) in enumerate(P):
        c = ('#ffd98a', '#ff9f7a', '#fff0c0', '#ffc46a')[i % 4]
        ball(x, y - .01, z - .035, .024, mat(c, .5, emit=2.4 if lampe_an else 0.0), (1, 1, 1.25), sub=2)
    # ---- Schreibtisch ----
    place(schreibtisch, 1.0, B - .34, 0)
    place(stuhl, .84, B - .92, 0, 158)
    box(.78, B - .015, 1.28, .78, .02, .62, mat('#c99a63', .95, noise=.15, noise_scale=30), .006)      # Pinnwand
    for dx in (-.39, .39):
        box(.78 + dx, B - .02, 1.27, .035, .035, .64, wd, .008)
    for zz in (1.265, 1.885):
        box(.78, B - .02, zz, .81, .035, .035, wd, .008)
    for i, (x, z, w, h, c1, c2, r) in enumerate(((-.24, .38, .2, .15, '#8fd0ff', '#ffe28a', -4), (.02, .33, .15, .2, '#fff6e6', '#ff7a5a', 5), (.25, .4, .18, .14, '#ffb38a', '#fff3d6', 3), (-.22, .1, .16, .2, '#fff6e6', '#59b8e6', 6), (.02, .08, .2, .15, '#a9e0b0', '#ffffff', -5), (.26, .1, .14, .19, '#ffd9e6', '#e8553c', -3))):
        def zettel():
            box(0, 0, -h / 2, w, .005, h, mat('#ffffff'), .001); box(0, -.004, -h / 2 + .012, w - .024, .004, h - .024, mat(c1), 0)
            ball(w * .15, -.006, h * .12, min(w, h) * .16, mat(c2), (1, .1, 1), sub=2); prism([(-w * .36, -h * .36), (w * .36, -h * .36), (w * .05, -h * .02), (-w * .12, -h * .14)], .003, mat(c2), (0, -.008, 0)); ball(0, -.012, h / 2 - .012, .011, '#e8453c', sub=2)
        for o in place(zettel, 0, 0, 0):
            o.matrix_basis = Matrix.Translation((.78 + x, B - .03, 1.28 + z)) @ Matrix.Rotation(math.radians(r), 4, 'Y') @ o.matrix_basis
    # Schulranzen neben dem Tisch
    place(lambda: (box(0, 0, 0, .32, .2, .38, mat('#3f7fd1', .85), .06), box(0, -.105, .03, .25, .06, .15, mat('#ffb03a', .85), .03), box(0, -.1, .22, .29, .04, .13, mat('#5b97e0', .85), .025), box(0, -.125, .2, .05, .02, .05, '#ffffff', .006)), 1.76, B - .62, 0, -12)
    # ---- links Regal, rechts Kommode ----
    place(regal, -W / 2 + .2, -.2, 0, 90)
    place(kommode, W / 2 - .24, .35, 0, -90)
    place(lambda: (poster(0, 0, 0, .8, .6, '#7cc65c'), box(0, -.02, .02, .74, .004, .012, '#ffffff', 0), disc(0, -.018, .3, .1, mat('#ffffff'), .003), disc(0, -.02, .3, .088, mat('#7cc65c'), .003), box(0, -.021, .02, .01, .003, .56, '#ffffff', 0), ball(.16, -.02, .42, .05, mat('#ffffff'), (1, .1, 1), sub=3)), W / 2, .4, 1.38, -90)
    place(lambda: (box(0, 0, .055, .7, .2, .018, mat('#ff6f91', .5), .008), [cyl(a, b, .02, .03, .025, mat('#fff3dc', .4), rot=(90, 0, 0)) for a in (-.24, .24) for b in (-.07, .07)]), 2.55, -.55, 0, 62)
    football(2.35, 1.35, .115)
    # Teppich: blau mit Ring (der gelbe Teppich gehoert woanders hin)
    rug(1.08, .18, .92, .72, '#3f63b5', '#fff0dc')
    # ---- Gaestematratze ----
    box(GX, GY, .0, 1.96, .84, .13, mat('#e9e4f4', .95), .05)
    box(GX, GY, .035, 1.99, .87, GZ - .035, mat('#fffaf0', .96, noise=.04), .055)                 # Laken
    kissen(GX - .65, GY, GZ - .02, .5, .74, .12, mat('#ffffff', .95), -3, 0, mat('#ffa9bd', .95))
    f = (TUERKIS, '#fff6e6', '#5fcabb')
    if gast == 'zu':
        decke(GX - .29, GX + .95, GY - .455, GY + .43, GZ, 'zu', f, .115, GY - .01, seed=8)
    elif gast == 'glatt':
        decke(GX + .52, GX + .96, GY - .46, GY + .43, GZ, 'auf', f, .115, None, None, .8, seed=2)
    else:
        decke(GX + .42, GX + .98, GY - .47, GY + .43, GZ, 'auf', f, .115, None, None, 1.1, seed=11)
    place(reisetasche, .22, .92, 0, -18)
    for x, y, r in ((.12, .52, 20), (.25, .5, -8)):
        place(lambda: turnschuh('#ffffff' if x else '#ffffff'), x, y, 0, r + 180)
    # Comics, Taschenlampe, Karten
    for i, (x, y, r, c, c2) in enumerate(((.1, -.32, 16, '#ff7a5a', '#ffe28a'), (.32, -.42, -12, '#59b8e6', '#ffffff'))):
        box(x, y, .0 + i * .008, .2, .28, .012, mat(c, .6), .003, r); box(x, y, .003 + i * .008, .14, .1, .0115, mat(c2, .6), .003, r)
    if zeit != 'morgen':
        chips(-.42, -.28, 0, 12)
    else:
        chips(-.3, -.36, 0, 35, True)


AA = {'mitte': (.75, .2, 0), 'links': (-1.6, -.75, 0), 'rechts': (1.9, .7, 0), 'vorne': (0, -1.0, 0), 'gasse': (-.9, 1.12, 0), 'bettkante': (-.78, 1.42, 0), 'fussende': (.12, 1.35, 0),
      'bettkopf': (-1.74, 1.84, BZ), 'gastkopf': (-1.71, .39, GZ), 'gastsitz': (-1.45, .36, GZ), 'gastsitz1': (-1.6, .38, GZ), 'gastsitz2': (-.72, .34, GZ),
      'chips': (-.42, -.28, 0), 'tuer': (2.42, 2.1, 0), 'flur': (2.42, 3.05, 0), 'fenster': (WX, 2.4, WZ + .5), 'wecker': (BX - 1.26, 2.0, .6), 'petersenlampe': (-.62, 5.9, 1.62)}
CAM = ((.0, -4.2, 1.5), (-.05, 1, 1.12), 30)


def nachtlicht():
    n = '#9dacf2'
    bl._world(n, n, .75)
    sonne((-.16, -1, -.66), 2.6, '#a9c2ff', 1.6)                  # Mond durchs Fenster
    area(0, -1.4, 2.6, 3.4, 26, '#a6b6ff')
    area(-.3, 1.0, 2.7, 2.4, 11, '#a6b6ff')


# ================= a: Abend =================
reset(11)
zimmer('abend', 'glatt', 'glatt', 0, (10, 56))
light_room(sun=(50, 0, -30), power=.95, ambient=.34, fill=16, h=2.7, y=-.4, warm='#ffd09a')
bl._world('#ffe2c4', '#ffe2c4', .46)
point(BX - 1.44, BY + .3, .82, 26, '#ffb45c', .1)
point(BX - 1.44, BY + .16, 1.25, 16, '#ffb45c', .12)
for _x in (-2.0, -.4, 1.2):
    point(_x, B - .28, 2.42, 7, '#ffbf74', .3)
camera(*CAM)
render('e4b_kinderzimmer', 'a', AA, exposure=.38)
# ================= b: Nacht, beide liegen =================
reset(11)
zimmer('nacht', 'zu', 'zu', 0, (3, 11))
nachtlicht()
camera(*CAM)
render('e4b_kinderzimmer', 'b', AA, exposure=.75)
# ================= d: Nacht, DU ist auf, Tuer offen =================
reset(11)
zimmer('nacht', 'auf', 'zu', 68, (3, 12))
nachtlicht()
point(2.42, B + .8, 1.9, 9, '#ffb869', .2)
camera(*CAM)
render('e4b_kinderzimmer', 'd', AA, exposure=.75)
# ================= c: Morgen =================
reset(11)
zimmer('morgen', 'auf', 'auf', 0, (7, 24))
bl._world('#fff1de', '#fff1de', .85)
sonne((-.2, -1, -.68), 4.6, '#ffdf9e', 1.0)
area(0, -1.2, 2.6, 3.2, 70, '#fff0d6')
area(.4, .9, 2.7, 2.4, 22, '#fff0d6')
camera(*CAM)
render('e4b_kinderzimmer', 'c', AA, exposure=.35)


# ================= e: Flur vor der Zimmertuer (Tag) =================
FW, FB, TX, TW = 5.6, 1.2, .55, .9                       # Breite, Rueckwand y, Tuermitte, Tuerbreite


def flur():
    wm, wv = mat('#f6cf8c', noise=.05, noise_scale=1.5), mat('#3f8fb0', .6, noise=.05)
    wall(-FW / 2 - .2, FW / 2 + .2, FB, H, wm, [(TX - TW / 2, TX + TW / 2, -.01, DH)], .14)
    for s in (-1, 1):
        noshadow(box(s * (FW / 2 + .1), -1.2, 0, .2, 5.2, H, wm, 0))
        box(s * (FW / 2 - .012), -1.2, 0, .024, 4.8, .92, wv, 0); box(s * (FW / 2 - .03), -1.2, .92, .06, 4.8, .06, LEISTE, .012); box(s * (FW / 2 - .03), -1.2, 0, .06, 4.8, .14, LEISTE, .012)
    noshadow(box(0, -1.2, H, FW + .4, 5.2, .1, '#fbe9c8', 0))
    box(0, FB - .035, H - .1, FW, .07, .1, LEISTE, .015)
    for a, b in ((-FW / 2, TX - TW / 2 - .1), (TX + TW / 2 + .1, FW / 2)):
        box((a + b) / 2, FB - .012, 0, b - a, .024, .92, wv, 0); box((a + b) / 2, FB - .032, .92, b - a, .064, .06, LEISTE, .012); box((a + b) / 2, FB - .028, 0, b - a, .056, .14, LEISTE, .012)
        n = max(1, round((b - a) / .46)); w = (b - a) / n
        for i in range(n):
            box(a + (i + .5) * w, FB - .028, .22, w - .12, .02, .62, mat('#4fa0c2', .6), .01)
    for i in range(19):
        u = -FW / 2 + .15 + i * .3
        t = abs(u - TX) < TW / 2 + .16
        box(u, FB - .002, DH + .14 if t else .98, .075, .006, H - (DH + .22 if t else 1.06), mat('#fadfa9', .9), 0)
    for i in range(24):
        box(-FW / 2 + .1 + i * .24, -1.3, -.1, .234, 5.2, .1, woodv(random.choice(('#c98a52', '#bd7e48', '#d0935c', '#c2844d')), .5), .004)
    box(0, -1.2, -.17, FW + .4, 5.4, .08, '#5a3a22', 0)
    # Laeufer
    for z, d, c in ((0, 0, '#d9573f'), (.003, .16, '#fff0dc'), (.006, .22, '#d9573f')):
        box(-.1, .12, z, 4.4 - d, .95 - d, .016, mat(c, 1, noise=.1, noise_scale=20), .005)
    for i in range(12):
        for k, (q, c) in enumerate(((.2, '#3f8f88' if i % 2 else '#fff0dc'), (.09, '#fff0dc' if i % 2 else '#d9573f'))):
            box(-2.05 + i * .355, .12, .009 + k * .003, q, q, .016, mat(c, 1), .003, 45)
    # Tuerrahmen, Blatt geht ins Zimmer auf
    fr = mat('#fff8ea', .45)
    for s in (-1, 1):
        box(TX + s * (TW / 2 + .06), FB - .02, 0, .14, .08, DH + .04, fr, .014); box(TX + s * (TW / 2 - .01), FB + .07, 0, .024, .16, DH, fr, .005)
    box(TX, FB - .024, DH, TW + .3, .09, .13, fr, .014); box(TX, FB + .07, -.03, TW, .2, .04, mat('#a8683a', .5, wood=True), .01)

    def blatt():
        tuerblatt(False)
        w = DX1 - DX0 - .01
        # Schilder aussen
        o = box(-w / 2, -.04, 1.36, .5, .014, .27, mat('#ff7a5a', .7), .03); o.rotation_euler = (0, math.radians(-3), 0)
        for t, z, g in (('BITTE', 1.555, .085), ('KLOPFEN', 1.455, .085)):
            text(t, -w / 2, -.052, z, g, '#ffffff', extrude=.002, font=F).rotation_euler = (math.radians(90), math.radians(-3), 0)
        for x, z, c in ((-.2, 1.2, '#59b8e6'), (-.62, 1.74, '#ffb03a')):
            o = disc(x, -.036, z, .05, mat(c, .5), .006); o.rotation_euler = (math.radians(90), 0, 0); prism(stern(.028, 5, x), .004, mat('#fffaf0'), (x, -.042, z))
    place(blatt, TX + TW / 2 - .02, FB + .12, 0, -64)
    # ---- Blick ins Zimmer ----
    y2 = 4.7
    box(.4, y2 + .1, 0, 6, .2, H, mat(OBEN, noise=.05), 0); box(.4, y2 - .012, 0, 6, .024, .98, mat(UNTEN, noise=.05), 0); box(.4, y2 - .03, .98, 6, .05, .055, LEISTE, .012); box(.4, y2 - .03, 0, 6, .06, .13, LEISTE, .012)
    for x in (-2.0, 3.0):
        box(x, 3.0, 0, .2, 3.4, H, mat(OBEN, noise=.05), 0)
    box(.4, 3.0, -.1, 5.2, 3.6, .1, mat('#c98d5a', .55, wood=True), 0)
    noshadow(box(.4, 3.0, H, 5.4, 3.6, .1, '#dcd9f6', 0))
    dots(-1.8, 2.8, 1.2, H - .15, .3, y2 - .003, '#e3e0fb', .028, True)
    place(bettgestell, .1, 4.15, 0, 0); kissen(-.6, 4.15, BZ - .015, .42, .72, .17, mat('#8fc7f2', .95), -9)
    decke(-.36, 1.05, 3.635, 4.58, BZ, 'glatt', (ORANGE, CREME, None), .22, None, CREME, seed=3)
    poster(.62, y2, 1.35, .7, .92, '#26356f')
    for x, z, r, c in ((.5, 1.98, .1, '#ffb03a'), (.8, 1.86, .05, '#6cc4e8'), (.72, 1.58, .08, '#ff8a6a'), (.44, 1.62, .04, '#9ad67a')):
        disc(x, y2 - .02, z, r, mat(c))
    disc(.72, y2 - .026, 1.58, .13, mat('#ffe28a'), .003, 1, .2)
    rug(.4, 2.6, .8, .6, '#3f63b5', '#fff0dc')
    football(.72, 2.05, .115)
    # ---- links: Garderobe, Bank; rechts: Kommode mit Bild ----
    gx = -1.55
    ok = mat('#c98748', .55, wood=True)
    box(gx, FB - .03, 1.6, 1.5, .05, .14, ok, .014)
    for i in range(5):
        cyl(gx - .6 + i * .3, FB - .1, 1.665, .012, .09, mat('#e2ab3c', .3, .7), rot=(90, 0, 0)); ball(gx - .6 + i * .3, FB - .15, 1.675, .024, mat('#e2ab3c', .3, .7), sub=3)

    def jacke(c, c2, L, w):
        m, k = mat(c, .9, noise=.1, noise_scale=9), mat(c2, .9)
        o = cyl(0, 0, -.1 - L, 1.12, L, m, r2=.95, seg=28); o.scale = (w, .085, 1); ball(0, 0, -.115, 1, m, (w * 1.03, .083, .07), sub=4)
        for s in (-1, 1):
            a = cyl(s * w * 1.03, -.01, -.1 - L * .84, .048, L * .74, m, r2=.058, seg=20); a.rotation_euler = (0, math.radians(-s * 5), 0); ball(s * (w * 1.03 - L * .032), -.01, -.1 - L * .1, .0585, m, sub=3)
            box(s * w * .52, -.094, -.1 - L * .74, .085, .02, .075, k, .008)
        ball(0, -.04, -.1, 1, k, (w * .62, .062, .075), sub=4); box(0, -.095, -.1 - L + .01, .016, .016, L - .12, k, .004)
    place(lambda: jacke('#3f6fd1', '#29499c', .56, .16), gx - .6, FB - .13, 1.68, 5); place(lambda: jacke('#a8442f', '#6b2a1c', .8, .185), gx - .1, FB - .13, 1.68, -4); place(lambda: jacke('#e2557a', '#a8325a', .76, .17), gx + .42, FB - .13, 1.68, 4)
    box(gx, FB - .24, .4, 1.45, .38, .05, ok, .016); box(gx, FB - .24, .14, 1.36, .34, .03, ok, .008)
    for dx in (-.69, 0, .69):
        box(gx + dx, FB - .24, 0, .045, .36, .41, mat('#b5703a', .55, wood=True), .01)
    box(gx - .3, FB - .24, .45, .75, .35, .07, mat('#59a7c9', .95, noise=.08), .03)
    for x, c, r in ((-.56, '#ff7a3d', 5), (-.44, '#ff7a3d', -6), (-.2, '#4a2f22', 3), (-.07, '#4a2f22', -4), (.18, '#7a2f5a', 4), (.3, '#7a2f5a', -5)):
        place(lambda: turnschuh(c), gx + x, FB - .25, .17, r)
    box(gx + .42, FB - .22, .45, .34, .24, .2, mat('#d9a25a', .9, noise=.35, noise_scale=30), .03); ball(gx + .36, FB - .22, .66, .07, mat('#d9573f', .95), (1, 1, .7), sub=3); ball(gx + .48, FB - .24, .66, .065, mat('#59b8e6', .95), (1, 1, .7), sub=3)
    picture(gx - .4, FB - .003, 1.95, .36, .3, '#8fd0ff', '#ffe28a', frame='#fff3dc'); picture(gx + .1, FB - .003, 1.92, .42, .42, '#ffb38a', '#fff3d6'); picture(gx + .58, FB - .003, 1.95, .32, .32, '#a9e0b0', '#ffffff', frame='#c98748')
    kx = 1.95
    box(kx, FB - .21, .1, 1.0, .36, .7, mat('#fbe3c0', .55), .016); box(kx, FB - .22, .8, 1.06, .42, .04, ok, .012)
    for sx in (-1, 1):
        for y_ in (.08, .34):
            cyl(kx + sx * .43, FB - y_, 0, .022, .11, ok, r2=.032)
    for i in range(3):
        for s in (-1, 1):
            box(kx + s * .245, FB - .4, .13 + i * .22, .46, .025, .195, mat('#fff3dc', .5), .012); ball(kx + s * .245, FB - .42, .23 + i * .22, .017, mat('#e2ab3c', .3, .7), sub=2)
    cyl(kx + .3, FB - .2, .84, .05, .15, mat('#4fa0c2', .3), r2=.065, bevel=.012)
    for i in range(11):
        a = i * 2.4; q = .03 + .012 * i; hz = 1.26 - .014 * i + .04 * (i % 2); px, py = kx + .3 + q * math.cos(a), FB - .2 + q * .7 * math.sin(a)
        tube([(kx + .3, FB - .2, .96), (px, py, hz)], .005, '#4d9a3a'); ball(px, py, hz, .036, mat(('#ff7f9d', '#fff0dc', '#ff9a3c')[i % 3], .8), (1, 1, .75), sub=2)
    box(kx - .12, FB - .2, .84, .3, .22, .035, mat('#8a5fd0', .7), .006, 6); box(kx - .12, FB - .2, .875, .26, .19, .03, mat('#59b8e6', .7), .006, -4)
    cyl(kx - .4, FB - .18, .84, .06, .02, mat('#e2ab3c', .3, .7)); cyl(kx - .4, FB - .18, .85, .012, .17, mat('#e2ab3c', .3, .7)); cyl(kx - .4, FB - .18, .98, .12, .15, mat('#ffe3a0', .9, emit=.5), r2=.08)
    o = cyl(kx, FB - .02, 1.55, 1, .03, mat('#c98748', .5, wood=True), rot=(90, 0, 0), seg=48); o.scale = (.3, .38, 1); o = cyl(kx, FB - .037, 1.55, 1, .012, mat('#bfe0ea', .3, .2, emit=.1), rot=(90, 0, 0), seg=48); o.scale = (.26, .34, 1)
    cyl(-.52, FB - .24, 0, .15, .5, mat('#d9a35e', 1, noise=.3, noise_scale=30, bump=.6), r2=.19); ball(-.52, FB - .24, .5, .16, mat('#ffffff', .98), (1, 1, .55), lumpy=.5); ball(-.46, FB - .3, .54, .09, mat('#ff9a7a', .98), (1, 1, .6), lumpy=.5)
    tube([(-.35, .55, 2.3), (-.35, .55, H)], .01, mat('#e2ab3c', .3, .7)); cyl(-.35, .55, 2.12, .2, .18, mat('#ffd98a', .9, emit=.6), r2=.14, bevel=.004)


reset(11)
flur()
light_room(sun=(50, 0, 33), power=2.3, ambient=.5, fill=26, y=-.9, h=2.65, warm='#fff0d8')
area(.4, 3.0, 2.6, 2.4, 50, '#fff4e0')
camera((.0, -3.6, 1.45), (.0, 1, 1.12), 30)
render('e4b_kinderzimmer', 'e', {'mitte': (0, .1, 0), 'links': (-.75, .1, 0), 'rechts': (1.0, .05, 0), 'schwelle': (TX, 1.05, 0), 'zimmer': (.4, 2.4, 0), 'vorne': (0, -.8, 0)}, exposure=.02)
