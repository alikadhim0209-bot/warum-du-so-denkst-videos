"""Sommergarten. a = Geburtstagsfeier (Totale), b = Fotoplatz vor der Bluetenhecke, c = Versteckecke mit dickem Baum."""
from bl import *
from mathutils import Matrix, noise as mn

import bl
_ball_roh = bl.ball


def ball(x, y, z, r, *a, **k):
    o = _ball_roh(x, y, z, r, *a, **k)
    o['r'] = r
    return o


_fenster_roh = bl.window


def window(*a, **k):
    """wie bl.window, aber deckungsgleiche Rahmenflaechen minimal versetzt (sonst schwarze Ecken)."""
    alt = set(o.name for o in bpy.context.scene.objects)
    _fenster_roh(*a, **k)
    for i, o in enumerate(q for q in bpy.context.scene.objects if q.name not in alt):
        o.location.y -= i * .002
        o.scale.x *= 1 + .005 * i


bl.window = window

BUNT = ['#f2473f', '#ffc23e', '#37a86b', '#2f8fdc', '#9a5fd6', '#ff7fab']
WILL = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
HOLZ = dict(rough=.8, wood=True)


def zwischen(a, b, vec=False):
    return (Vector(a) + Vector(b)) / 2


def stab(p, q, r, m, r2=None, seg=16):
    p, q = Vector(p), Vector(q)
    o = cyl(0, 0, 0, r, (q - p).length, m, r2=r2, seg=seg)
    o.location = (p + q) / 2
    o.rotation_euler = (q - p).to_track_quat('Z', 'Y').to_euler()
    return o


def wimpel(p1, p2, sag=.4, n=12, size=.24, cols=BUNT):
    a, b = Vector(p1), Vector(p2)

    def P(k):
        q = a.lerp(b, k)
        q.z -= sag * 4 * k * (1 - k)
        return q
    tube([P(i / 24) for i in range(25)], .01, '#fff3dc')
    w = math.degrees(math.atan2(b.y - a.y, b.x - a.x))
    for i in range(n):
        q = P((i + .5) / n)
        prism([(-size * .45, 0), (size * .45, 0), (0, -size * 1.15)], .014, mat(cols[i % len(cols)], .9), (q.x, q.y, q.z), (random.uniform(-10, 10), random.uniform(-5, 5), w))


def ballon(x, y, z, c, unten=None, r=.17):
    m = mat(c, .22)
    ball(x, y, z, r, m, scale=(1, 1, 1.2))
    cyl(x, y, z - r * 1.33, .035, .05, m, r2=.008, seg=14)
    if unten:
        u = Vector(unten)
        o = Vector((x, y, z - r * 1.33))
        tube([o.lerp(u, k / 10) + Vector((math.sin(k / 10 * 3.14) * .04, 0, 0)) for k in range(11)], .005, '#fff3dc')


def _instanz(me, x, y, z, s=1.0, rz=0, rx=0):
    ob = bpy.data.objects.new('i', me)
    ob.location = (x, y, z)
    ob.scale = (s, s, s)
    ob.rotation_euler = (rx, 0, rz)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def bluetenmesh(c, mitte='#ffc93a', r=.05, n=6):
    """Bluete, Gesicht nach +z."""
    me = bpy.data.meshes.new('bl')
    bm = bmesh.new()
    for i in range(n):
        a = i * 2 * math.pi / n
        M_ = Matrix.Translation((math.cos(a) * r * .62, math.sin(a) * r * .62, 0)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Diagonal((.52, .36, .14, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=M_)
    k = len(bm.faces)
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r * .34, matrix=Matrix.Translation((0, 0, r * .08)))
    bm.faces.ensure_lookup_table()
    for f in bm.faces[k:]:
        f.material_index = 1
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat(c, .8))
    me.materials.append(mat(mitte, .8))
    return me


def blumenwiese(x0, y0, x1, y1, n=80, cols=('#ffffff', '#ffd23e', '#ff7fab', '#b98cf0'), h=.17, frei=()):
    ms = [bluetenmesh(c, '#ff9a2e' if c == '#ffd23e' else '#ffc93a', .042) for c in cols]
    st = bpy.data.meshes.new('st')
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, segments=6, radius1=.007, radius2=.005, depth=1)
    bm.to_mesh(st)
    bm.free()
    st.materials.append(mat('#4d9a3a'))
    for _ in range(n):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        if any(math.hypot(x - a, y - b) < r for a, b, r in frei):
            continue
        q = h * random.uniform(.6, 1.3)
        s = _instanz(st, x, y, q / 2)
        s.scale = (1, 1, q)
        _instanz(random.choice(ms), x, y, q, random.uniform(.8, 1.25), random.random() * 6, random.uniform(.5, 1.1))


def rasen(x0, y0, x1, y1, amp=0.0):
    terrain(x1 - x0, y1 - y0, mat('#79c24a', .95, color2='#5fae3b', noise_scale=1.1, bump=.25), (x0 + x1) / 2, (y0 + y1) / 2, 0, amp, .2, 80)


def halme(x0, y0, x1, y1, n):
    for c in ('#86d050', '#6abb42', '#579f38'):
        grass(x0, y0, x1, y1, n // 3, c, .075)


def laub(ks, n, cols=('#7fcb4e', '#5fae3d', '#458f33'), r=.075, bl=None):
    """Blattbueschel auf der Oberflaeche der Laubkugeln ks verteilen (nur sichtbare Seite)."""
    ms = bl or []
    for c in (() if bl else cols):
        me = bpy.data.meshes.new('lb')
        bm = bmesh.new()
        for i in range(5):
            a = i * 1.257
            T = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((r * .75, 0, r * .12)) @ Matrix.Rotation(-.45, 4, 'Y') @ Matrix.Diagonal((1, .48, .1, 1))
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=T)
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = True
        me.materials.append(mat(c, .85))
        ms.append(me)
    ob = []
    gr = [o['r'] ** 2 for o in ks]
    tries = 0
    while len(ob) < n and tries < n * 6:
        tries += 1
        b = random.choices(ks, gr)[0]
        v = random.choice(b.data.vertices)
        nn = v.normal
        if nn.y > (-.15 if bl else .25) or nn.z < -.75:
            continue
        p = b.location + Vector(v.co[k] * b.scale[k] for k in range(3))
        if any(q is not b and (Vector((p - q.location)[k] / q.scale[k] for k in range(3))).length < q['r'] * .93 for q in ks):
            continue
        o = _instanz(random.choice(ms), *p, random.uniform(.7, 1.35))
        o.rotation_euler = (nn + Vector((random.uniform(-.4, .4), random.uniform(-.4, .4), 0 if bl else .3))).to_track_quat('Z', 'Y').to_euler()
        ob.append(o)
    return ob


def wolke(x, y, z, s=1.0):
    m = mat('#ffffff', rough=1, emit=.3)
    for dx, dz, r in ((-1.5, 0, .55), (-.8, .25, .8), (.1, .5, 1.0), (.95, .22, .8), (1.65, 0, .55), (.2, -.05, .7), (-.6, -.05, .6)):
        ball(x + dx * s, y + random.uniform(-.2, .2), z + dz * s, r * s, m, scale=(1.1, .8, .85), sub=5)


def hecke(x0, x1, y, h=1.15, t=.45, n=700, c='#4a9a3a'):
    ks = []
    k = int((x1 - x0) / .36)
    for i in range(k + 1):
        for z in (h * .25, h * .66):
            ks.append((x0 + i * (x1 - x0) / k, y, z, t * random.uniform(.9, 1.1)))
    ms = [mat(c, .9, noise=.35, noise_scale=5, bump=.7), mat('#5aa83e', .9, noise=.35, noise_scale=5, bump=.7)]
    laub([ball(a, b, z, r, ms[i % 5 == 1], lumpy=.25, sub=3) for i, (a, b, z, r) in enumerate(ks)], n, r=.06)


def baum(x, y, h=4.6, s=1.3, c='#58aa3a', r=.2, bl=None, zweige=True, blatt=950):
    """Runder Laubbaum mit Wurzelansatz, optional Blueten im Laub."""
    st = mat('#8a5a36', .9, noise=.35, noise_scale=9, bump=.5)
    cyl(x, y, 0, r, h * .62, st, r2=r * .62, seg=24)
    cyl(x, y, 0, r * 1.65, .28, st, r2=r * .95, seg=24)
    for i in range(6):
        a = i * 1.047 + .3
        stab((x + math.cos(a) * r * .6, y + math.sin(a) * r * .6, .2), (x + math.cos(a) * r * 2.5, y + math.sin(a) * r * 2.5, -.03), r * .32, st, r * .12)
    if zweige:
        for a in (.4, 2.6):
            stab((x, y, h * .42), (x + math.cos(a) * s * .8, y - .1, h * .66), r * .42, st, r * .22)
    ms = [mat(c, .9, noise=.32, noise_scale=3, bump=.6), mat('#6fbf45', .9, noise=.3, noise_scale=3, bump=.6)]
    ks = [(0, 0, h * .84, 1.0 * s)]
    for i in range(9):
        a = i * .698 + random.uniform(-.2, .2)
        ks.append((math.cos(a) * s * .95, math.sin(a) * s * .7, h * (.66 if i % 2 else .8) + random.uniform(-.1, .1), random.uniform(.58, .75) * s))
    ks.append((0, 0, h * .84 + s * .55, .7 * s))
    kugeln = [ball(x + dx, y + dy, z, rr, ms[i % 3 == 2], lumpy=.3) for i, (dx, dy, z, rr) in enumerate(ks)]
    laub(kugeln, blatt, r=.072 * s)
    if bl:
        laub(kugeln, 170, bl=[bluetenmesh(k, r=.075) for k in bl])


def busch(x, y, r=.6, c='#4f9f3a', n=6, bl=None, h=1.0):
    ob = []
    ms = [mat(c, .9, noise=.35, noise_scale=4, bump=.6), mat('#66b545', .9, noise=.35, noise_scale=4, bump=.6)]
    ks = [(x, y, r * .65 * h, r * .85)]
    for i in range(n):
        a = i / n * 6.28 + .4
        ks.append((x + math.cos(a) * r * .7, y + math.sin(a) * r * .4, r * random.uniform(.38, .62) * h, r * random.uniform(.5, .66)))
    for i, (bx, by, bz, br) in enumerate(ks):
        ob.append(ball(bx, by, bz, br, ms[i % 3 == 1], lumpy=.32, scale=(1, 1, h)))
    alt = list(ob)
    ob += laub(alt, int(260 * r), r=.05)
    if bl:
        ob += laub(alt, int(60 * r), bl=[bluetenmesh(k, r=.06) for k in bl])
    return ob


def bluetenhecke(x0, x1, y, h=1.6, cols=('#ff7fab', '#ffd0df', '#f2527d'), n=620, c='#4a9a3a'):
    ms = [mat(c, .9, noise=.35, noise_scale=5, bump=.7), mat('#5fae42', .9, noise=.35, noise_scale=5, bump=.7)]
    ks = []
    k = int((x1 - x0) / .42)
    for i in range(k + 1):
        for z in (h * .22, h * .55, h * .84):
            ks.append((x0 + i * (x1 - x0) / k + random.uniform(-.08, .08), y + random.uniform(-.08, .08), z, .42 * random.uniform(.85, 1.15)))
    kugeln = [ball(a, b, z, r, ms[i % 4 == 1], lumpy=.3, sub=3) for i, (a, b, z, r) in enumerate(ks)]
    if n:
        laub(kugeln, 1300, r=.055)
        laub(kugeln, n, bl=[bluetenmesh(q, r=.055) for q in cols])


def lattenzaun(x1, x2, y, h=1.0, c='#fff2dc', dx=.17, rot=0):
    n = int(abs(x2 - x1) / dx)
    m = mat(c, .7, noise=.05)
    for i in range(n + 1):
        xx = x1 + (x2 - x1) * i / n
        prism([(-.058, 0), (.058, 0), (.058, h - .09), (0, h), (-.058, h - .09)], .03, m, (xx, y, .03), bevel=.008)
    for z in (.24, h - .3):
        box((x1 + x2) / 2, y + .035, z, abs(x2 - x1) + .1, .035, .09, m, .01)


def torte(x, y, z, kerzen=5, s=1.0):
    cyl(x, y, z, .25 * s, .02, '#fff6e6', bevel=.006)
    cyl(x, y, z + .02, .2 * s, .14 * s, mat('#ffb0c8', .6), bevel=.02)
    cyl(x, y, z + .02 + .14 * s, .13 * s, .11 * s, mat('#fff0dc', .6), bevel=.02)
    for i in range(14):
        a = i * .449
        ball(x + math.cos(a) * .2 * s, y + math.sin(a) * .2 * s, z + .035, .028 * s, '#fff6e6', sub=2)
        ball(x + math.cos(a) * .185 * s, y + math.sin(a) * .185 * s, z + .02 + .14 * s, .022 * s, mat(BUNT[i % 6], .5), sub=2)
    for i in range(8):
        a = i * .785
        ball(x + math.cos(a) * .115 * s, y + math.sin(a) * .115 * s, z + .025 + .25 * s, .024 * s, mat('#e8352c', .4), sub=2)
    for i in range(kerzen):
        a = i / kerzen * 6.28 + .3
        kx, ky = x + math.cos(a) * .065 * s, y + math.sin(a) * .065 * s
        cyl(kx, ky, z + .02 + .25 * s, .01 * s, .1 * s, BUNT[i % 6], seg=10)
        ball(kx, ky, z + .02 + .375 * s, .014 * s, mat('#ffc23e', emit=3), scale=(.8, .8, 1.6), sub=2)


def geschenk(x, y, z, w, h, c, band, rot=0, d=None):
    d = d or w
    box(x, y, z, w, d, h * .93, mat(c, .6), .012, rot)
    box(x, y, z + h * .8, w + .02, d + .02, h * .2, mat(c, .5, noise=.05), .012, rot)
    box(x, y, z - .001, w * .16, d + .026, h + .008, mat(band, .5), .004, rot)
    box(x, y, z - .001, w + .026, d * .16, h + .0095, mat(band, .5), .004, rot)
    for s in (-1, 1):
        o = ball(x + s * w * .15, y, z + h + w * .08, w * .17, mat(band, .5), scale=(1, .4, .6), sub=3)
        o.rotation_euler = (0, -s * .45, math.radians(rot))
    ball(x, y, z + h + w * .05, w * .07, mat(band, .5), sub=2)


def gartenstuhl(x, y, c, rot=0):
    a = math.radians(rot)

    def P(dx, dy):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a)
    m = mat(c, .6)
    for dx in (-.18, .18):
        cyl(*P(dx, -.17), 0, .02, .44, m); cyl(*P(dx, .19), 0, .02, .9, m)
    for i in range(4):
        box(*P(0, -.16 + i * .105), .43, .42, .085, .03, m, .01, rot)
    for i in range(3):
        box(*P(0, .19), .58 + i * .11, .38, .03, .08, m, .01, rot)


def tisch(x, y, l=2.4, t=.85, h=.74):
    """Festtafel mit Tischtuch, Torte, Saft, Muffins."""
    holz = mat('#b97a45', **HOLZ)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(x + sx * (l / 2 - .12), y + sy * (t / 2 - .1), 0, .07, .07, h, holz, .01)
    box(x, y, h - .04, l, t, .05, holz, .012)
    box(x, y, h, l + .06, t + .06, .018, mat('#fff0dc', .9), .006)
    # herabhaengendes Tuch mit bunten Punkten und Bogenkante
    n = int(l / .24)
    for i in range(n):
        xx = x - (l + .06) / 2 + (i + .5) * (l + .06) / n
        w = (l + .06) / n / 2
        pts = [(-w, .24), (-w, 0)] + [(-w * math.cos(k * math.pi / 8), -.09 * math.sin(k * math.pi / 8)) for k in range(1, 8)] + [(w, 0), (w, .24)]
        prism(pts, .012, mat(['#fff0dc', '#ff8fae'][i % 2], .9), (xx, y - t / 2 - .032, h - .225))
    for i in range(n):
        xx = x - (l + .06) / 2 + (i + .5) * (l + .06) / n
        cyl(xx, y - t / 2 - .042, h - .16, .035, .01, mat(['#ff8fae', '#fff0dc'][i % 2], .9), rot=(90, 0, 0), seg=20)
    z = h + .018
    torte(x + .05, y, z, 5, 1.15)
    kx = x - .72                       # Saftkrug und Becher
    cyl(kx, y + .08, z, .075, .2, mat('#ff9a2e', .2), r2=.085, bevel=.01); cyl(kx, y + .08, z + .2, .085, .035, mat('#dff1ff', .1), r2=.09)
    tube([(kx - .08, y + .08, z + .18), (kx - .15, y + .08, z + .15), (kx - .14, y + .08, z + .07), (kx - .075, y + .08, z + .05)], .012, mat('#dff1ff', .1))
    for i, (dx, dy) in enumerate(((-1.0, -.15), (-.55, -.24), (.45, -.24), (.98, .1))):
        cyl(x + dx, y + dy, z, .032, .1, mat(BUNT[i], .5), r2=.042)
        stab((x + dx, y + dy, z + .03), (x + dx + .03, y + dy, z + .17), .006, '#fff6e6')
    cyl(x + .72, y + .02, z, .02, .11, '#fff6e6'); cyl(x + .72, y + .02, z + .1, .2, .015, '#fff6e6', bevel=.005)
    for i in range(6):
        a = i * 1.047
        q = (x + .72 + math.cos(a) * .12, y + .02 + math.sin(a) * .12)
        cyl(*q, z + .115, .032, .045, mat('#8a5230'), r2=.043, seg=16)
        ball(*q, z + .17, .045, mat(['#ff8fae', '#fff0dc', '#a9dcff'][i % 3], .6), scale=(1, 1, .75), sub=2)
        ball(*q, z + .207, .013, mat('#e8352c', .4), sub=1)


def huegel(y=26):
    for hx, dy, rx, rz, c in ((-20, 2, 20, 5.5, '#7cc36a'), (6, 6, 24, 7.4, '#69b56e'), (28, 0, 18, 5.0, '#86c95f')):
        ball(hx, y + dy, -.5, 1, mat(c, 1, noise=.15, noise_scale=2), scale=(rx, 7, rz), sub=5)
    for _ in range(16):
        bx = random.uniform(-24, 26)
        by = y - 6
        ball(bx, by, .8, random.uniform(.9, 1.5), mat('#4f9e4a', .95, noise=.3), lumpy=.3, sub=3)


def sonne(z=38):
    light_day(sun=(50, 0, z), power=3.3, ambient=.72, sky='#4fa8f0', sky2='#cdeaff', soft=1.5)


def steine(pts):
    for i, (x, y) in enumerate(pts):
        o = cyl(x, y, -.01, .27, .085, mat(['#d9c3a0', '#cdb48e', '#e2cfae'][i % 3], .9, noise=.15), seg=9, bevel=.015)
        o.scale = (1.15, .8, 1)
        o.rotation_euler.z = random.random() * 3


def vordergrund(name, view, fg):
    """Vordergrund-Ebene, bei der Krone, Aeste und Gras das Verdeckte ausstanzen (Holdout) statt es freizulegen."""
    s = bpy.context.scene
    final = '--final' in sys.argv
    behalten = set(o.name for o in fg)
    for o in s.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and o.name not in behalten:
            o.is_holdout = True
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    base = os.path.join(OUT, '%s_%s' % (name, view))
    s.render.filepath = base + ('_fg.png' if final else '_fg_prev.png')
    with open(os.path.join(ROOT, 'build', 'render.lock'), 'w') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        bpy.ops.render.render(write_still=True)
    d = json.load(open(base + '.json'))
    d['fg'] = True
    json.dump(d, open(base + '.json', 'w'), indent=1)
    print('RENDER %s_%s fg' % (name, view), flush=True)


# ============ a: Geburtstagsfeier ============
if WILL in (None, 'a'):
    reset(8)
    rasen(-22, -9, 22, 24)
    sonne()
    halme(-6, -5, 6, 4.4, 5200)
    steine([(-4.6, 3.6), (-4.1, 2.9), (-3.3, 2.35), (-2.45, 2.2), (-1.6, 2.35), (-.8, 2.7), (.0, 2.95)])
    house(-4.6, 11.5, 7, 5, 4.6, wall='#f7dca4', roof='#cf5f3c', cols=3, shutters='#3f8f88')
    house(6.5, 17, 5.5, 4, 4.0, wall='#f2b98a', roof='#b9503a', cols=2, door=False)
    huegel()
    for cx, cy, cz, cs in ((-1, 34, 12.5, 1.5), (9.5, 36, 14.0, 1.9), (-15, 36, 14.5, 1.8)):
        wolke(cx, cy, cz, cs)
    hecke(-8, 8, 5.4, 1.15, .45, 800)
    # Blumenbeet vor der Hecke
    box(0, 4.75, 0, 9.4, .55, .07, mat('#7a4a2c', .95, noise=.3, noise_scale=14), .03)
    blumenwiese(-4.6, 4.55, 4.6, 4.95, 130, ('#ff5f7f', '#ffd23e', '#ffffff', '#b98cf0', '#ff9a3e'), .34)
    baum(-3.95, 2.1, 4.7, 1.45, r=.24)
    baum(4.55, 3.3, 4.9, 1.4, c='#4f9e35', r=.22)
    # Reifenschaukel am linken Baum
    sx = -2.75
    stab((-3.7, 2.05, 2.55), (-2.35, 1.95, 2.95), .075, mat('#8a5a36', .9, noise=.35, noise_scale=9), .05)
    tube([(sx, 1.97, 2.85), (sx, 1.97, 1.02)], .015, '#e0c08a')
    bpy.ops.mesh.primitive_torus_add(major_radius=.27, minor_radius=.095, major_segments=40, minor_segments=16, location=(sx, 1.97, .76), rotation=(math.pi / 2, 0, .35))
    bpy.context.object.data.materials.append(mat('#3a3d52', .7)); bpy.ops.object.shade_smooth()
    # Wimpelketten
    wimpel((-3.75, 1.9, 3.0), (4.4, 3.1, 3.05), .5, 24, .26)
    wimpel((4.4, 3.1, 3.1), (-1.6, 8.9, 4.0), .55, 18, .28)
    # Tafel rechts hinten, Geschenke, Stuehle, Ballons
    tisch(1.95, 3.1, 2.5)
    gartenstuhl(.75, 3.9, '#2f8fdc', 8); gartenstuhl(1.6, 4.0, '#ffc23e', -5); gartenstuhl(2.5, 4.0, '#ff7fab', 4)
    geschenk(3.62, 2.75, 0, .42, .36, '#2f8fdc', '#ffd23e', 12); geschenk(3.98, 2.35, 0, .3, .24, '#f2473f', '#fff0dc', -18)
    geschenk(3.6, 2.7, .37, .27, .2, '#ff8fae', '#9a5fd6', -8); geschenk(3.45, 2.2, 0, .24, .32, '#37a86b', '#ffc23e', 25)
    for i, (dx, dy, dz) in enumerate(((-.25, 0, 1.75), (.02, .1, 1.98), (.28, 0, 1.78), (.1, -.1, 1.6))):
        ballon(.68 + dx, 2.95 + dy, dz, BUNT[i], (.72, 2.7, .7))
    for i, (dx, dy, dz) in enumerate(((-.24, 0, 1.75), (.06, .1, 2.0), (.3, 0, 1.72))):
        ballon(3.15 + dx, 3.0 + dy, dz, BUNT[(i + 3) % 6], (3.18, 2.75, .7))
    for i, (dx, dz) in enumerate(((-.2, 0), (.15, .12), (-.02, -.26))):
        ballon(-3.62 + dx, 1.72, 2.0 + dz, ['#ffc23e', '#2f8fdc', '#f2473f'][i], None, .15)
    # Ball, Giesskanne, Konfetti
    ball(-3.5, .2, .17, .17, mat('#f2473f', .5)); b = cyl(-3.5, .2, .155, .1725, .03, '#ffffff'); b.rotation_euler = (.5, .3, 0)
    for _ in range(170):
        box(random.uniform(-3.4, 3.6), random.uniform(-2.8, 3), .045, .035, .022, .004, random.choice(BUNT), 0, random.random() * 360)
    blumenwiese(-6, -4, 6, 4.2, 150, frei=((0, 0, 1.6), (-1.8, 0, .7), (1.8, 0, .7), (0, 1.6, .8)))
    busch(-5.4, 3.6, .75, bl=('#ffffff', '#ffd0df')); busch(6.0, 2.4, .6, bl=('#ff7fab', '#ffd0df'))
    kam = camera((0, -7.2, 1.5), (0, 0, 1.5), 30); kam.data.shift_y = .02
    render('garten', 'a', {'mitte': (0, -.3, 0), 'links': (-1.95, -.2, 0), 'rechts': (1.95, -.2, 0), 'hinten': (-.5, 1.9, 0), 'baum': (-3.1, .9, 0),
                           'tisch': (1.95, 2.35, 0), 'vorne': (0, -1.5, 0), 'vornelinks': (-1.7, -1.4, 0), 'vornerechts': (1.7, -1.4, 0)})

# ============ b: Fotoplatz ============
if WILL in (None, 'b'):
    reset(12)
    rasen(-14, -8, 14, 14)
    sonne()
    halme(-3.6, -2.2, 3.6, 2.2, 3600)
    bluetenhecke(-5.4, 5.4, 2.6, 1.75)
    baum(-3.0, 2.3, 4.3, 1.25, c='#58aa3a', r=.2, bl=('#ffd0df', '#ffffff', '#ff9fc0'))
    baum(3.9, 4.4, 4.8, 1.4)
    baum(-6, 7, 5.2, 1.6)
    house(-2.6, 12.5, 6.5, 5, 4.6, wall='#f7dca4', roof='#cf5f3c', cols=3, shutters='#3f8f88')
    huegel()
    wolke(2.8, 34, 10.5, 1.4); wolke(-13, 36, 12, 1.5)
    wimpel((-2.9, 2.0, 2.65), (4.4, 2.3, 2.75), .42, 24, .23)
    box(0, 2.0, 0, 8, .35, .06, mat('#7a4a2c', .95, noise=.3, noise_scale=14), .03)
    blumenwiese(-4, 1.85, 4, 2.12, 110, ('#ffffff', '#ffd23e', '#b98cf0', '#ff9a3e'), .3)
    # Hocker mit Torte links, goldene 14 und Ballons rechts
    hx = -2.05
    for a in range(3):
        stab((hx + math.cos(a * 2.09) * .2, 1.25 + math.sin(a * 2.09) * .2, 0), (hx + math.cos(a * 2.09) * .12, 1.25 + math.sin(a * 2.09) * .12, .6), .024, mat('#d99a5c', **HOLZ))
    cyl(hx, 1.25, .6, .26, .045, mat('#e0a45e', **HOLZ), bevel=.012); torte(hx, 1.25, .645, 6, .95)
    gold = mat('#ffc23a', .28)
    for ch, gx, gz in (('1', 1.98, 1.82), ('4', 2.36, 1.88)):
        t = text(ch, gx, 1.35, gz, .62, gold, extrude=.045); t.data.bevel_depth = .035; t.data.bevel_resolution = 4
        tube([(gx, 1.35, gz - .22), (gx + .02, 1.33, .9), (2.18, 1.3, .36)], .005, '#fff3dc')
    geschenk(2.18, 1.3, 0, .42, .34, '#2f8fdc', '#ffd23e', 10); geschenk(1.75, 1.12, 0, .26, .22, '#f2473f', '#fff0dc', -14)
    for i, (dx, dz) in enumerate(((-.3, 1.35), (.33, 1.42), (.05, 1.24))):
        ballon(2.2 + dx, 1.5, dz, ['#f2473f', '#37a86b', '#ff7fab'][i], (2.18, 1.3, .36), .14)
    for i, (dx, dz) in enumerate(((-.16, 0), (.14, .1), (.0, -.25))):
        ballon(-2.75 + dx, 1.8, 2.0 + dz, ['#2f8fdc', '#ffc23e', '#f2473f'][i], None, .14)
    for _ in range(110):
        box(random.uniform(-2.5, 2.5), random.uniform(-1.6, 1.8), .045, .03, .02, .004, random.choice(BUNT), 0, random.random() * 360)
    blumenwiese(-3.4, -1.6, 3.4, 1.7, 60, frei=((0, 0, 1.5), (-1, 0, .7), (1, 0, .7)))
    kam = camera((0, -4.3, 1.42), (0, 0, 1.42), 33); kam.data.shift_y = -.004
    render('garten', 'b', {'mitte': (0, .15, 0), 'links': (-.85, .15, 0), 'rechts': (.85, .15, 0), 'vorne': (0, -.9, 0)})

# ============ c: Versteckecke ============
if WILL in (None, 'c'):
    reset(17)
    rasen(-14, -8, 14, 18)
    sonne(-36)
    halme(-5, -3.5, 5, 4, 4600)
    lattenzaun(-8, 8, 4.3, 1.05)
    hecke(-8, 8, 5.6, 1.45, .55, 700)
    baum(-4.6, 6.6, 5.2, 1.6); baum(1.4, 7.2, 5.4, 1.7, c='#4f9e35'); baum(6.5, 6.8, 5, 1.6)
    house(-1.9, 14, 6, 5, 4.8, wall='#f7dca4', roof='#cf5f3c', cols=3, shutters='#3f8f88', door=False)
    huegel(); wolke(-9, 34, 12, 1.5); wolke(6, 36, 13.5, 1.6)
    # Schuppen hinten Mitte-links
    sx, sy, w, d, h = -.95, 3.0, 2.1, 1.5, 1.85
    n = 11
    for i in range(n):
        box(sx - w / 2 + (i + .5) * w / n, sy - d / 2, 0, w / n - .008, .06, h, mat(['#4f9aa0', '#478f96', '#58a4a8'][i % 3], **HOLZ), .012)
    box(sx, sy, 0, w - .02, d, h, mat('#3f858c', .9), .01)
    prism([(-w / 2, 0), (w / 2, 0), (0, w * .3)], d, mat('#4f9aa0', **HOLZ), (sx, sy, h))
    a = math.atan2(w * .3, w / 2); L = math.hypot(w / 2 + .22, math.tan(a) * (w / 2 + .22))
    for s in (-1, 1):
        for k in range(5):
            q = (k + .5) / 5
            o = box(0, 0, 0, L / 5 + .05, d + .5, .06, mat(['#d0603e', '#c4563a'][k % 2], .85, noise=.2, noise_scale=9), .015)
            o.location = (sx + s * (w / 2 + .22) * q, sy, h + w * .3 - math.tan(a) * (w / 2 + .22) * q + .06); o.rotation_euler = (0, s * (a + .06), 0)
    f = sy - d / 2 - .04
    ws = mat('#fff2dc', .7)
    box(sx - .4, f, 0, .88, .05, 1.68, ws, .012); box(sx - .4, f - .02, .02, .76, .05, 1.6, mat('#ffb84a', **HOLZ), .012)
    for z in (.22, 1.3):
        box(sx - .4, f - .05, z, .72, .03, .1, ws, .008)
    o = box(sx - .4, f - .05, .77, 1.16, .025, .09, ws, .006); o.rotation_euler.y = math.radians(55)
    ball(sx - .1, f - .08, .82, .03, mat('#3a3d52', .4), sub=2)
    window(sx + .58, f, 1.0, .5, .5, frame='#fff2dc', glass='#8fd0ee')
    box(sx + .58, f - .16, .74, .6, .18, .15, mat('#b5703a', **HOLZ), .012)
    ms = [bluetenmesh(c, r=.055) for c in ('#ff5f7f', '#ffd23e', '#ffffff')]
    for i in range(16):
        ball(sx + .34 + i * .032, f - .16, .9, .05, mat('#5fae42', .9), sub=2)
        _instanz(ms[i % 3], sx + .33 + i * .033, f - .22 + random.uniform(-.03, .03), .95 + random.uniform(-.03, .05), 1, 0, 1.0)
    # Schubkarre? nein: Spaten, Harke, Giesskanne, Regentonne
    cyl(sx + 1.32, sy - .5, 0, .24, .72, mat('#3f7fd1', .6), r2=.27, bevel=.02)
    for z in (.12, .52):
        cyl(sx + 1.32, sy - .5, z, .268, .04, '#2c5a9a')
    stab((sx - 1.02, f - .28, .02), (sx - 1.12, f - .02, 1.3), .018, mat('#d99a5c', **HOLZ))
    for i in range(5):
        cyl(sx - 1.16 + i * .055, f - .3, 0, .006, .1, '#f2473f')
    box(sx - 1.05, f - .3, .09, .27, .03, .03, '#f2473f', .006)
    gx, gy = .75, 1.55
    cyl(gx, gy, 0, .13, .24, mat('#ffc23e', .45), r2=.115, bevel=.012)
    stab((gx + .1, gy, .08), (gx + .34, gy, .3), .022, mat('#ffc23e', .45), .02); stab((gx + .32, gy, .28), (gx + .37, gy, .33), .025, mat('#ffc23e', .45), .055)
    tube([(gx - .1, gy, .2), (gx - .2, gy, .28), (gx - .12, gy, .36), (gx + .05, gy, .3), (gx + .06, gy, .23)], .014, mat('#ffc23e', .45))
    vorn = []
    # Dicker Baum rechts (vor den Figuren: Stamm als fg)
    bx, by, R = 2.35, .55, .46
    st = mat('#94623a', .95, color2='#6e4526', noise_scale=7, bump=.8)
    me = bpy.data.meshes.new('stamm'); bm = bmesh.new(); seg, rg = 56, 46; rows = []
    for j in range(rg + 1):
        z = j / rg * 4.6
        row = []
        for q in range(seg):
            an = q / seg * 2 * math.pi
            fl = .62 * math.exp(-z / .22) * (1 + .75 * math.cos(an * 5 + .6)) * .5 + .12 * math.exp(-z / .7)
            fur = .035 * math.sin(an * 17 + 3 * mn.noise(Vector((an, z * .7, 2)))) + .05 * mn.noise(Vector((math.cos(an) * 2, math.sin(an) * 2, z * 1.4)))
            r = R * (1 - .06 * z + .012 * z * z) * (1 + fur) + fl * R * 1.6
            row.append(bm.verts.new((bx + math.cos(an) * r + .05 * z * .5, by + math.sin(an) * r, z - .02)))
        rows.append(row)
    for j in range(rg):
        for q in range(seg):
            bm.faces.new((rows[j][q], rows[j][(q + 1) % seg], rows[j + 1][(q + 1) % seg], rows[j + 1][q]))
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(st)
    so = bpy.data.objects.new('stamm', me); bpy.context.scene.collection.objects.link(so); vorn.append(so)
    ah = ball(bx - .1, by - R - .0, 1.75, .13, mat('#5a3720', .95), scale=(1, .3, 1.25)); vorn.append(ah)       # Astloch
    for (dx, z) in ((-1.5, 2.95), (1.3, 3.0)):
        stab((bx + .05, by, 2.3), (bx + dx, by - .1, z), .17, st, .09)
    krone = []
    for i in range(13):
        aa = i * .5
        krone.append(ball(bx + math.cos(aa) * 1.75, by + math.sin(aa) * 1.1, 3.75 + random.uniform(-.25, .3), random.uniform(.75, 1.0), mat(['#58aa3a', '#6fbf45', '#4a9a35'][i % 3], .9, noise=.32, noise_scale=3, bump=.6), lumpy=.32))
    krone.append(ball(bx, by, 4.4, 1.7, mat('#58aa3a', .9, noise=.32, noise_scale=3, bump=.6), lumpy=.3))
    laub(krone, 1100, r=.09)
    for i in range(4):      # Pilze am Stamm
        px, py = bx - .75 + i * .13, by - .72 + (i % 2) * .1
        q = .07 + .03 * (i % 3)
        vorn += [cyl(px, py, 0, .022, q, '#fff0dc'), ball(px, py, q, .055, mat('#e8453c', .5), scale=(1, 1, .7), sub=3)]
    # Buesche links: grosser zum Verstecken (fg), kleiner dahinter
    vorn += busch(-2.35, -.35, .62, n=7, bl=('#ffffff', '#ffd0df'), h=1.05)
    busch(-3.6, 1.6, .95, c='#458f3a'); busch(-3.0, 2.9, .7, bl=('#ff7fab', '#f2527d')); busch(3.9, 2.2, .8, bl=('#ffd23e', '#fff0b0')); busch(1.6, 3.4, .5, bl=('#b98cf0', '#e0c8ff'))
    steine([(-1.3, 1.75), (-1.0, 1.15), (-.55, .5), (-.15, -.2), (.2, -.95), (.5, -1.7)])
    blumenwiese(-5, -2.4, 5, 3.6, 130, frei=((0, 0, 1.1), (-2.3, .5, .8), (1.4, .8, .5), (sx, sy, 1.4)))
    ball(1.15, .9, .16, .16, mat('#ffffff', .5)); b = cyl(1.15, .9, .145, .163, .03, '#f2473f'); b.rotation_euler = (.6, -.4, 0)
    kam = camera((0, -5.6, 1.4), (0, 0, 1.4), 31); kam.data.shift_y = .02
    render('garten', 'c', {'mitte': (0, -.2, 0), 'baum': (1.7, 1.15, 0), 'busch': (-2.3, .45, 0), 'links': (-1.3, -.1, 0), 'rechts': (1.2, -.35, 0), 'hinten': (.2, 1.6, 0), 'schuppen': (sx, 1.85, 0)})
    vordergrund('garten', 'c', vorn)
