"""Spielzeug-Muellauto (Folge 4). Reine Baufunktion, beim Import entsteht nichts.

    from muellauto_bau import muellauto
    teile = muellauto(x, y, rot=0, klappe=0)      # gibt die Liste aller Objekte zurueck

Masse: 7,6 lang x 2,4 breit x 3,1 hoch (Meter, mit Warnleuchte), Raeder auf z=0, (x,y) = Mitte. Front zeigt bei rot=0 nach +x.
klappe 0..1: Heckklappe schwenkt um die Oberkante auf (offen reicht sie bis x=-5.0, z=3.65). Oeffnung: x=-2.9, y -1.0..1.0,
z .93..2.72. Boden des Laderaums z=.93, Papier darauf bis etwa 1.9. Trittbretter: x=-3.55, y=+-.86, z=.47 (Oberkante).
z=... hebt das ganze Auto, papier=False laesst den Laderaum leer, licht = Watt der warmen Laderaumlampe (nur bei offener Klappe; 0 = aus).
"""
from bl import *
import bl
from mathutils import Matrix, noise as _mn

ORANGE, ORANGE2, CREME, DUNKEL, INNEN = '#f07f22', '#d9651a', '#fff1d6', '#343a55', '#8197a3'
ROT, WEISS = '#dc3b35', '#fbf4e6'


# ---------- Formen ----------
def _netz(name, bm, m):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    bl._link(ob)
    for x in (m if isinstance(m, (list, tuple)) else [m]):
        me.materials.append(M(x))
    return ob


def rund(pts, r, n=5):
    """Ecken eines Umrisses abrunden; r = Zahl oder Liste je Ecke."""
    out, N = [], len(pts)
    for i, p in enumerate(pts):
        q = r[i] if isinstance(r, (list, tuple)) else r
        a, b, c = Vector(pts[i - 1]), Vector(p), Vector(pts[(i + 1) % N])
        u, v = a - b, c - b
        q = min(q, u.length * .48, v.length * .48)
        if q <= 0:
            out.append((b.x, b.y))
            continue
        s, e = b + u.normalized() * q, b + v.normalized() * q
        for k in range(n + 1):
            t = k / n
            w = s * (1 - t) ** 2 + b * 2 * t * (1 - t) + e * t * t
            out.append((w.x, w.y))
    return out


def profil(pts, breite, m, y=0, kante=.06, r=.1):
    """Umriss (x,z), in y um breite ausgezogen, Ecken und Seitenkanten weich."""
    P_ = rund(pts, r) if r else pts
    bm = bmesh.new()
    a = [bm.verts.new((p[0], y - breite / 2, p[1])) for p in P_]
    f = bm.faces.new(a)
    g = bmesh.ops.extrude_face_region(bm, geom=[f])
    vs = [v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, breite, 0), verts=vs)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if kante:
        ed = [e for e in bm.edges if abs(e.verts[0].co.y - e.verts[1].co.y) < 1e-6]
        bmesh.ops.bevel(bm, geom=ed, offset=kante, segments=3, profile=.5, affect='EDGES')
    ob = _netz('profil', bm, m)
    for p in ob.data.polygons:                        # grosse Seitenflaechen bleiben plan (sonst Schattierungsstreifen)
        p.use_smooth = abs(p.normal.y) < .999
    return ob


def schale(x0, x1, w, z0, z1, r, d, aussen, innen):
    """Hohler Kasten laengs x mit runden Kanten, hinten (x0) offen, vorn (x1) zu."""
    def ring(q, rr_):
        return rund([(-w / 2 + q, z0 + q), (w / 2 - q, z0 + q), (w / 2 - q, z1 - q), (-w / 2 + q, z1 - q)], rr_, 6)
    A, B = ring(0, r), ring(d, max(.02, r - d))
    n = len(A)
    bm = bmesh.new()
    V = lambda L, x: [bm.verts.new((x, p[0], p[1])) for p in L]
    a0, a1, b0, b1 = V(A, x0), V(A, x1), V(B, x0), V(B, x1 - d)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((a0[i], a1[i], a1[j], a0[j]))
        f = bm.faces.new((b0[i], b0[j], b1[j], b1[i]))
        f.material_index = 1
        bm.faces.new((a0[i], a0[j], b0[j], b0[i]))
    bm.faces.new(a1)
    f = bm.faces.new(list(reversed(b1)))
    f.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    ob = _netz('schale', bm, [aussen, innen])
    ob.modifiers.new('n', 'WEIGHTED_NORMAL')
    return ob


def streifen(x, y, z, b, h, n, achse='x', tief=.03, schraeg=.6):
    """Rot-weisse Warnbake: b lang, h hoch, n Felder, laengs 'x' oder 'y' (Mitte x,y; z = Unterkante)."""
    o = [box(x, y, z, b if achse == 'x' else tief, tief if achse == 'x' else b, h, WEISS, .008)]
    s = b / n
    bm = bmesh.new()
    for i in range(0, n, 2):
        for sg in (-1, 1):
            q = sg * (tief / 2 + .0025)
            u = [-b / 2 + i * s, -b / 2 + (i + 1) * s]
            k = h * schraeg
            pts = [(u[0], 0), (u[1], 0), (min(b / 2, u[1] + k), h), (min(b / 2, u[0] + k), h)]
            bm.faces.new([bm.verts.new((p[0], q, p[1]) if achse == 'x' else (q, p[0], p[1])) for p in pts])
    r = _netz('streifen', bm, mat(ROT, .5))
    r.location = (x, y, z)
    return o + [r]


def rad(x, y, r=.5, b=.3):
    s = 1 if y > 0 else -1
    g = mat('#2c2f45', .85)
    cyl(x, y, r - b / 2, r, b, g, rot=(90, 0, 0), bevel=.07)
    cyl(x, y + s * .02, r - b / 2, r * .62, b, mat(CREME, .4), rot=(90, 0, 0), bevel=.03)
    cyl(x, y + s * .05, r - b / 2, r * .42, b, mat(ORANGE, .45), rot=(90, 0, 0), bevel=.03)
    ball(x, y + s * (b / 2 + .05), r, r * .16, mat(CREME, .4), sub=3)
    for i in range(6):
        a = i * math.pi / 3
        ball(x + math.cos(a) * r * .52, y + s * (b / 2 + .02), r + math.sin(a) * r * .52, .025, mat('#8f97ad', .3, .5), sub=2)


# ---------- Altpapier ----------
def _seiten():
    """Vier Zeitungsseiten als Bilder (einmal je Szene)."""
    if bpy.data.materials.get('zeitung0'):
        return [bpy.data.materials['zeitung%d' % i] for i in range(4)]
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
    F = lambda s: ImageFont.truetype(os.path.join(ROOT, 'fonts', 'LilitaOne.ttf'), s)
    R, out = random.Random(4), []
    for n, (kopf, papier) in enumerate((('TAGBLATT', '#efe6cf'), ('WETTER', '#e6dcc2'), ('TAGBLATT', '#ddd6c4'), ('MÄRZ', '#f2ead6'))):
        W_, H_ = 300, 420
        im = Image.new('RGB', (W_, H_), papier)
        d = ImageDraw.Draw(im)
        tinte, grau = '#4a4a5e', '#a39d92'
        d.text((W_ / 2, 34), kopf, font=F(46), fill=tinte, anchor='mm')
        d.line((18, 64, W_ - 18, 64), fill=tinte, width=4)
        d.rectangle((18, 78, 200, 92), fill=tinte)
        d.rectangle((18, 98, 150, 110), fill=tinte)
        bild = ('#7f9fae', '#8fb3c4', '#c59a72', '#93a882')[n]
        x0, y0 = ((112, 126), (18, 126), (18, 220), (112, 200))[n]
        d.rectangle((x0, y0, x0 + 170, y0 + 104), fill=bild)
        d.ellipse((x0 + 108, y0 + 14, x0 + 146, y0 + 52), fill='#efe0a8')
        d.polygon([(x0, y0 + 104), (x0 + 60, y0 + 44), (x0 + 104, y0 + 84), (x0 + 132, y0 + 62), (x0 + 170, y0 + 104)], fill='#5f6f78')
        for c in range(3):
            for z in range(24):
                a, b = 18 + c * 91, 122 + z * 12
                if a + 82 > x0 and a < x0 + 170 and b + 6 > y0 - 4 and b < y0 + 110:
                    continue
                d.rectangle((a, b, a + (82 if R.random() < .85 else 50), b + 5), fill=grau)
        g = np.asarray(im.transpose(Image.FLIP_TOP_BOTTOM), 'f4') / 255
        img = bpy.data.images.new('zeitung%d' % n, W_, H_)
        img.pixels.foreach_set(np.dstack([g, np.ones((H_, W_), 'f4')]).ravel())
        img.pack()
        m = bpy.data.materials.new('zeitung%d' % n)
        m.use_nodes = True
        nt = m.node_tree
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = img
        b = nt.nodes.get('Principled BSDF')
        b.inputs['Roughness'].default_value = .95
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        out.append(m)
    return out


def blatt(x, y, z, b=.38, l=.54, rot=(0, 0, 0), welle=.05, seite=None, knick=0.0, falt=False):
    """Loses, gewelltes Zeitungsblatt; (x,y,z) = Mitte, rot in Grad."""
    S = _seiten()
    seite = random.randrange(4) if seite is None else seite
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    nx, ny = 8, 10
    o = Vector((random.random() * 40, random.random() * 40, 0))
    V = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            h = welle * 2 * _mn.noise(Vector((u * 1.7, v * 2.1, 0)) + o) + knick * abs(u - .5) * 2 * b
            V.append(bm.verts.new(((u - .5) * b, (v - .5) * l, h)))
    for j in range(ny):
        for i in range(nx):
            ix = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            f = bm.faces.new([V[q * (nx + 1) + p] for p, q in ix])
            for lp, (p, q) in zip(f.loops, ix):
                lp[uv].uv = (p / nx, q / ny)
    ob = _netz('blatt', bm, S[seite])
    ob.location = (x, y, z)
    ob.rotation_euler = [math.radians(a) for a in rot]
    return ob


def _buendelnetz(i):
    """Netz eines verschnuerten Stapels (4 Sorten, werden geteilt). Unterkante z=0, .42 x .56."""
    me = bpy.data.meshes.get('buendel%d' % i)
    if me:
        return me
    R, S = random.Random(70 + i), _seiten()
    lagen, d = (7, 9, 6, 10)[i], .03
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    for k in range(lagen):
        g = bmesh.ops.create_cube(bm, size=1)['verts']
        bmesh.ops.scale(bm, vec=(.40 + R.uniform(-.01, .02), .54 + R.uniform(-.015, .02), d - .004), verts=g)
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(R.uniform(-.035, .035), 3, 'Z'), verts=g)
        bmesh.ops.translate(bm, vec=(R.uniform(-.008, .008), R.uniform(-.008, .008), (k + .5) * d), verts=g)
        fs = set(f for v in g for f in v.link_faces)
        ed = list(set(e for f in fs for e in f.edges))
        for f in fs:
            f.material_index = 2 + k % 3
            if f.normal.z > .9 or all(v.co.z > (k + .6) * d for v in f.verts):
                f.material_index = 0 if k == lagen - 1 else 2
                for lp in f.loops:
                    lp[uv].uv = (lp.vert.co.x / .42 + .5, lp.vert.co.y / .56 + .5)
        bmesh.ops.bevel(bm, geom=ed, offset=.009, segments=2, profile=.5, affect='EDGES')
    H_ = lagen * d
    for q in ((0, 0, .45, .024), (0, 0, .024, .59)):                 # Schnur ueber Kreuz
        g = bmesh.ops.create_cube(bm, size=1)['verts']
        bmesh.ops.scale(bm, vec=(q[2], q[3], H_ + .016), verts=g)
        bmesh.ops.translate(bm, vec=(0, 0, H_ / 2), verts=g)
        for f in set(f for v in g for f in v.link_faces):
            f.material_index = 1
    me = bpy.data.meshes.new('buendel%d' % i)
    bm.to_mesh(me)
    bm.free()
    for m in (S[i], mat(('#d8483c', '#e9b23a', '#d8483c', '#4f93b0')[i], .7), mat('#e9dfc6', .95), mat('#d2c7ac', .95), mat('#dcd6c8', .95)):
        me.materials.append(m)
    me['h'] = H_
    return me


def buendel(x, y, z, rot=0, kipp=(0, 0), sorte=None, s=1.0):
    """Verschnuerter Zeitungsstapel (.42 x .56 x .2-.3 m), z = Unterkante. Gibt das Objekt zurueck."""
    me = _buendelnetz(random.randrange(4) if sorte is None else sorte)
    ob = bpy.data.objects.new('buendel', me)
    ob.location = (x, y, z)
    ob.scale = (s, s, s)
    ob.rotation_euler = (math.radians(kipp[0]), math.radians(kipp[1]), math.radians(rot))
    return bl._link(ob)


# ---------- Auto ----------
def muellauto(x=0, y=0, rot=0, klappe=0.0, z=0.0, papier=True, licht=28):
    zustand = random.getstate()                       # Zufall des Sets bleibt unberuehrt
    random.seed(312)
    vorher = set(o.name for o in bpy.data.objects)
    lack, lack2, creme, dunkel = mat(ORANGE, .42), mat(ORANGE2, .45), mat(CREME, .45), mat(DUNKEL, .6)
    glas, chrom, innen = mat('#8fc3dc', .15), mat('#cfd6e2', .3, .5), mat(INNEN, .8, noise=.08)
    # Fahrgestell, Raeder, Kotfluegel
    box(-.1, 0, .5, 6.3, 1.5, .24, dunkel, .05)
    for rx in (2.55, -1.15, -2.2):
        for s in (-1, 1):
            rad(rx, s * (1.05 if rx > 0 else 1.0))
    for s in (-1, 1):
        box(-1.68, s * 1.03, 1.0, 2.4, .36, .07, dunkel, .03)
        box(.6, s * .98, .42, 1.55, .3, .42, creme, .08)
        box(.6, s * 1.135, .5, 1.3, .02, .06, ORANGE, .008)
    # Aufbau (hohl) mit Rippen
    schale(-2.9, 1.72, 2.3, .85, 2.86, .2, .08, lack, innen)
    for rx in (-2.78, -1.3, .18, 1.62):
        for s in (-1, 1):
            box(rx, s * 1.16, 1.0, .11, .07, 1.68, lack2, .03)
        box(rx, 0, 2.83, .11, 1.95, .07, lack2, .03)
    for s in (-1, 1):
        box(-.58, s * 1.185, 1.42, 4.05, .05, .52, creme, .02)
        text('STADTREINIGUNG', -.58, s * 1.211, 1.685, .42, DUNKEL, rot=(90, 0, 0 if s < 0 else 180), extrude=.006)
        streifen(-.58, s * 1.185, 1.1, 4.05, .16, 22, 'x', .05)
    # Fahrerhaus
    profil([(1.86, .56), (3.68, .56), (3.74, 1.5), (3.42, 2.66), (1.86, 2.72)], 2.26, lack, kante=.09, r=[0, .16, .3, .34, .16])
    for s in (-1, 1):
        profil([(2.2, 1.55), (3.42, 1.55), (3.2, 2.42), (2.2, 2.44)], .03, creme, y=s * 1.13, kante=.01, r=.12)
        profil([(2.27, 1.62), (3.33, 1.62), (3.15, 2.35), (2.27, 2.37)], .03, glas, y=s * 1.142, kante=.01, r=.09)
        box(2.42, s * 1.14, 1.32, .26, .05, .06, chrom, .02)
        for qx in (2.12, 3.42):
            box(qx, s * 1.128, .98 if qx < 3 else 1.1, .018, .02, 1.4 if qx < 3 else .4, lack2, .004)
        # Kotfluegel vorn, Tritt, Spiegel
        cyl(2.55, s * .97, .42, .58, .34, mat('#262a40', .9), rot=(90, 0, 0))
        bg = [(math.cos(a * math.pi / 14), math.sin(a * math.pi / 14)) for a in range(15)]
        profil([(2.55 + c * .68, .52 + q * .68) for c, q in bg] + [(2.55 + c * .57, .52 + q * .57) for c, q in reversed(bg)], .16, creme, y=s * 1.12, kante=.03, r=0)
        tube([(3.4, s * 1.1, 2.3), (3.58, s * 1.3, 2.3), (3.58, s * 1.3, 1.95)], .02, dunkel)
        box(3.57, s * 1.3, 1.72, .07, .19, .36, dunkel, .04)
    # Front: Scheibe, Grill, Lichter, Stossstange
    def front(o, dx=0, dz=0):                              # Teile liegen auf der schraegen Scheibe
        o.matrix_basis = Matrix.Translation((3.585 + dx, 0, 2.06 + dz)) @ Matrix.Rotation(math.radians(-15.4), 4, 'Y')
    front(box(0, 0, 0, .05, 1.96, .92, creme, .02)); front(box(0, 0, 0, .05, 1.82, .78, glas, .02), .018)
    for s in (-1, 1):
        tube([(3.76, s * .1, 1.72), (3.66, s * .62, 2.1)], .014, dunkel)
        cyl(3.74, s * .82, 1.13 - .03, .17, .07, creme, rot=(0, 90, 0), bevel=.02)
        cyl(3.76, s * .82, 1.13 - .03, .13, .07, mat('#ffe9ae', .3, emit=.5), rot=(0, 90, 0), bevel=.02)
    for i in range(3):
        box(3.735, 0, 1.0 + i * .11, .05, 1.05, .055, creme, .02)
    box(3.7, 0, .42, .2, 2.3, .3, creme, .07)
    streifen(3.8, 0, .5, 1.9, .14, 12, 'y', .02)
    # Dach: Warnleuchten
    for px, py in ((2.45, -.72), (2.45, .72), (-2.6, -.9), (-2.6, .9)):
        q = 2.70 if px > 0 else 2.84
        cyl(px, py, q, .11, .06, dunkel, bevel=.01)
        cyl(px, py, q + .05, .085, .15, mat('#ffb01f', .25, emit=.9), bevel=.03)
    # Auspuff, Leiter
    cyl(1.79, -.98, .8, .055, 2.0, chrom, bevel=.01)
    # Heckklappe: um die Oberkante gebaut, dann geschwenkt
    alt = set(o.name for o in bpy.data.objects)
    profil([(-2.91, .82), (-3.42, .82), (-3.64, 1.12), (-3.64, 1.62), (-3.2, 2.86), (-2.91, 2.86)], 2.3, lack, kante=.08, r=[0, .16, .14, .2, .2, 0])
    profil([(-3.0, 2.0), (-3.32, 1.98), (-3.14, 2.5), (-3.0, 2.5)], 2.36, lack2, kante=.03, r=.05)
    streifen(-3.652, 0, 1.2, 2.0, .3, 9, 'y', .03)
    box(-3.62, 0, .95, .06, 1.7, .1, creme, .03)
    for s in (-1, 1):
        cyl(-3.5, s * .92, .82, .085, .08, mat('#e8382f', .3, emit=.35), rot=(0, 90, 0), bevel=.02)
        tube([(-3.66, s * 1.0, 1.75), (-3.74, s * 1.0, 1.78), (-3.52, s * 1.0, 2.45), (-3.42, s * 1.0, 2.42)], .025, creme)
    o = text('PAPIER', 0, 0, 0, .34, CREME, extrude=.008)
    o.matrix_basis = Matrix.Translation((-3.465, 0, 2.13)) @ Matrix.Rotation(math.radians(19.5), 4, 'Y') @ Matrix.Rotation(math.radians(-90), 4, 'Z') @ Matrix.Rotation(math.radians(90), 4, 'X')
    prism([(-.92, 0), (.92, 0), (.92, 1.7), (-.92, 1.7)], .02, innen, (-2.90, 0, .98), (0, 0, 90))
    if klappe:
        T = Matrix.Translation((-2.92, 0, 2.86)) @ Matrix.Rotation(math.radians(98 * klappe), 4, 'Y') @ Matrix.Translation((2.92, 0, -2.86))
        for o in [o for o in bpy.data.objects if o.name not in alt]:
            o.matrix_basis = T @ o.matrix_basis
        for s in (-1, 1):                                  # Gasdruckfedern
            e = T @ Vector((-3.05, s * 1.06, 1.75))
            tube([(-2.82, s * 1.06, 1.7), tuple(e)], .03, chrom)
    # Trittbretter und Griffe (bleiben am Fahrgestell)
    for s in (-1, 1):
        box(-3.55, s * .86, .41, .46, .56, .06, dunkel, .02)
        streifen(-3.785, s * .86, .4, .56, .09, 5, 'y', .02)
        box(-3.1, s * .74, .44, .7, .08, .1, dunkel, .02)
    box(-3.0, 0, .5, .14, 2.0, .2, creme, .04)
    # Ladung
    if papier:
        berg(-2.8, 1.55, -1.02, 1.02, lambda a, b: .93 + (.36 + .72 * min(1, max(0, (a + 2.75) / 1.3)) + .1 * math.sin(b * 5 + 1)), n=34, lose=20)
        for by, bz, bs in ((-.62, 1.02, 0), (.05, .97, 3), (.66, 1.0, 1), (-.3, 1.24, 2)):   # Kante zum Zugreifen
            buendel(-2.56, by, bz, 90 + 14 * by, (3, -5), bs)
        blatt(-2.82, .42, 1.0, rot=(4, -52, 80), welle=.06, seite=1)
    if klappe > .05:                                       # Laderaumlampe geht mit der Klappe an
        box(-2.45, 0, 2.7, .16, .5, .06, mat('#ffdf9c', emit=3 * klappe), .02)
        if licht:
            point(-2.3, 0, 2.55, licht * klappe, '#ffc47a', .15)
    neu = [o for o in bpy.data.objects if o.name not in vorher]
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z')
    for o in neu:
        o.matrix_basis = T @ o.matrix_basis
    random.setstate(zustand)
    return neu


def teppich(x0, x1, y0, y1, h, glatt=None):
    """Schicht aus flach liegenden Blaettern, die der Oberflaeche h folgen (dachziegelartig, Ecken leicht hoch).
    glatt(x,y) True = dort ganz flach (Liegeflaeche)."""
    S, bm = _seiten(), bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    P_ = [(x0 + (i + .5 + random.uniform(-.4, .4)) * .3, y0 + (j + .5 + random.uniform(-.4, .4)) * .34) for i in range(int((x1 - x0) / .3)) for j in range(int((y1 - y0) / .34))]
    random.shuffle(P_)
    for k, (a, b) in enumerate(P_):
        w, ecke, hub, sorte = random.uniform(0, 6.28), random.randrange(4), random.choice((.02, .05, .11)), random.randrange(4)
        ph = Vector((random.random() * 40, random.random() * 40, 0))
        welle = .022
        if glatt and glatt(a, b):
            hub, welle = .008, .006
        V = []
        for j in range(9):
            for i in range(7):
                u, v = i / 6, j / 8
                p, q = (u - .5) * .4, (v - .5) * .56
                e = [(u, v), (1 - u, v), (u, 1 - v), (1 - u, 1 - v)][ecke]
                px, py = a + p * math.cos(w) - q * math.sin(w), b + p * math.sin(w) + q * math.cos(w)
                px, py = min(x1 - .01, max(x0 + .01, px)), min(y1 - .01, max(y0 + .01, py))
                z = h(px, py) + .002 + k * .00025 + welle * (_mn.noise(Vector((u * 2, v * 2.6, 0)) + ph) + .5) + hub * max(0, e[0] + e[1] - 1.25) ** 1.5
                V.append(bm.verts.new((px, py, z)))
        for j in range(8):
            for i in range(6):
                ix = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                f = bm.faces.new([V[y_ * 7 + x_] for x_, y_ in ix])
                f.material_index = sorte
                for lp, (x_, y_) in zip(f.loops, ix):
                    lp[uv].uv = (x_ / 6, y_ / 8)
    return _netz('teppich', bm, S)


def berg(x0, x1, y0, y1, h, n=40, lose=30, frei=None, res=40, glatt=None):
    """Papierberg: knittriger Untergrund h(x,y) + Buendel + lose Blaetter. frei(x,y) True = dort keine Buendel,
    glatt(x,y) True = Liegeflaeche, dort nur flache Blaetter."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    ny = max(8, int(res * (y1 - y0) / (x1 - x0)))
    V = {}
    for i in range(res + 1):
        for j in range(ny + 1):
            a, b = x0 + (x1 - x0) * i / res, y0 + (y1 - y0) * j / ny
            V[i, j] = bm.verts.new((a, b, h(a, b) - .03 + .05 * _mn.noise(Vector((a * 4, b * 4, 1)))))
    for i in range(res):
        for j in range(ny):
            f = bm.faces.new([V[p] for p in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))])
            for lp in f.loops:
                lp[uv].uv = (lp.vert.co.x * 1.9, lp.vert.co.y * 1.4)
    out = [_netz('berg', bm, mat('#cfc4a8', .95, noise=.2)), teppich(x0, x1, y0, y1, h, glatt)]

    def lage(a, b):
        e = .16
        return h(a, b), math.degrees(math.atan((h(a, b + e) - h(a, b - e)) / (2 * e))), -math.degrees(math.atan((h(a + e, b) - h(a - e, b)) / (2 * e)))
    P_ = []
    for _ in range(n * 30):
        if len(P_) >= n:
            break
        a, b = random.uniform(x0 + .25, x1 - .25), random.uniform(y0 + .28, y1 - .28)
        if (frei and frei(a, b)) or any((a - p) ** 2 + (b - q) ** 2 < .2 for p, q in P_):
            continue
        P_.append((a, b))
        c, kx, ky = lage(a, b)
        out.append(buendel(a, b, c - .13, random.uniform(-50, 50), (kx * .8 + random.uniform(-7, 7), ky * .8 + random.uniform(-7, 7))))
    for _ in range(lose):
        a, b = random.uniform(x0 + .2, x1 - .2), random.uniform(y0 + .25, y1 - .25)
        if glatt and glatt(a, b):
            continue
        c, kx, ky = lage(a, b)
        dr = any((a - p) ** 2 + (b - q) ** 2 < .1 for p, q in P_)
        out.append(blatt(a, b, c + (.17 if dr else .05), rot=(kx, ky, random.uniform(0, 360)), welle=.07))
    return out
