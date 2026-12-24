"""Folge 7, Kulissen Gruppe 1: gemeinsame Helfer (Druckerei, Druckhaus, Klasse, Hausschnitt, Kueche). Keine eigene Kulisse.

Q(set, id, stuetzen..., puppen=[...]) legt eine Fahrt an. Mit E7_PROBE=<ordner> rechnet es statt der Fahrt nur drei kleine Bilder
(Anfang, Mitte, Ende) nach <ordner>/<set>_<id>_<0..2>.png und stellt dabei Testpuppen auf die Standorte."""
from bl import *
import bl
from mathutils import Matrix

BROSCH = 'Baloo2-ExtraBold.ttf'
_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=0, seg=3):
    """Wie bl.box, jede Kiste minimal anders gross: deckungsgleiche Flaechen flimmern sonst schwarz."""
    _nb[0] += 1
    k = (_nb[0] * 5 % 11) * .00016
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz, m, bevel, rot, seg)


def fein():
    """bl.room, bl.house usw. sollen ebenfalls die versetzten Kisten nehmen."""
    bl.box = box


def lk(ob, m):
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M(m))
    return ob


def bau(f, x=0, y=0, z=0, rot=0, s=1.0, kipp=(0, 0)):
    """f() baut im Ursprung (Vorderseite -y); danach alles gemeinsam skalieren, kippen (x, y in Grad), drehen, verschieben. Gibt die neuen Objekte zurueck."""
    old = set(o.name for o in bpy.data.objects)
    f()
    new = [o for o in bpy.data.objects if o.name not in old]
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Rotation(math.radians(kipp[1]), 4, 'Y') @ Matrix.Rotation(math.radians(kipp[0]), 4, 'X')
    T = T @ (Matrix.Scale(s, 4) if not isinstance(s, tuple) else Matrix.Diagonal((*s, 1)))
    for o in new:
        o.matrix_basis = T @ o.matrix_basis
    return new


def neu(f):
    old = set(o.name for o in bpy.data.objects)
    f()
    return [o for o in bpy.data.objects if o.name not in old]


def licht_egal(objs):
    """Nur fuer die Kamera da: kein Schatten, kein Streulicht."""
    for o in objs if isinstance(objs, (list, tuple)) else [objs]:
        if o.type != 'LIGHT':
            o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return objs


def walze(x, y, z, r, L, m, achse='x', bevel=0.0, seg=48):
    """Liegender Zylinder, (x, y, z) = Mitte."""
    return cyl(x, y, z - L / 2, r, L, m, rot=(0, 90, 0) if achse == 'x' else (90, 0, 0), bevel=bevel, seg=seg)


def flaechen(quads, m):
    """Viele Vierecke (je 4 Raumpunkte) als ein Mesh."""
    me = bpy.data.meshes.new('q')
    bm = bmesh.new()
    for q in quads:
        bm.faces.new([bm.verts.new(p) for p in q])
    bm.to_mesh(me)
    bm.free()
    return lk(bpy.data.objects.new('q', me), m)


def wand(a0, a1, fest, h, m, loecher=(), t=.2, achse='x', z0=0):
    """Wand mit Loechern (u0, u1, z0, z1). achse x: laeuft entlang x, Vorderflaeche bei y = fest, Dicke nach +y. achse y: entlang y, Innenflaeche x = fest, Dicke t mit Vorzeichen nach aussen."""
    def B(u0, u1, z_0, z_1):
        if u1 - u0 < .002 or z_1 - z_0 < .002:
            return
        if achse == 'x':
            box((u0 + u1) / 2, fest + t / 2, z_0, u1 - u0, abs(t), z_1 - z_0, m, 0)
        else:
            box(fest + t / 2, (u0 + u1) / 2, z_0, abs(t), u1 - u0, z_1 - z_0, m, 0)
    c = a0
    for u0, u1, za, zb in sorted(loecher):
        B(c, u0, z0, h)
        B(u0, u1, z0, za)
        B(u0, u1, zb, h)
        c = u1
    B(c, a1, z0, h)


def tuch(f, nu, nv, m):
    """Gewelltes Tuch: f(u, v) -> (x, y, z), u und v 0..1."""
    me = bpy.data.meshes.new('tu')
    bm = bmesh.new()
    g = [[bm.verts.new(f(i / nu, j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])).smooth = True
    bm.to_mesh(me)
    bm.free()
    return lk(bpy.data.objects.new('tu', me), m)


def verlauf(stufen, k=1.0):
    """Leuchtendes Material mit senkrechtem Farbverlauf ueber das Objekt: [(0..1, farbe), ...] von unten nach oben."""
    m = bpy.data.materials.new('verl')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    tc, sp, r, e, out = [nt.nodes.new('ShaderNode' + n) for n in ('TexCoord', 'SeparateXYZ', 'ValToRGB', 'Emission', 'OutputMaterial')]
    nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    nt.links.new(sp.outputs['Z'], r.inputs['Fac'])
    nt.links.new(r.outputs['Color'], e.inputs['Color'])
    nt.links.new(e.outputs[0], out.inputs[0])
    e.inputs['Strength'].default_value = k
    c = r.color_ramp.elements
    while len(c) < len(stufen):
        c.new(.5)
    for q, (p, f) in zip(c, stufen):
        q.position = p
    for q, (p, f) in zip(sorted(c, key=lambda q: q.position), sorted(stufen)):
        q.color = rgb(f)
    return m


def himmel(x, y, b, h, stufen, k=1.0, z=-2):
    """Himmelstafel hinten: nur Kamera, kein Licht auf die Dinge davor."""
    return licht_egal(box(x, y, z, b, .05, h, verlauf(stufen, k), 0))


# ---------- Dinge aus Papier ----------
ZT, ZL = '#f3ead3', '#8d8a99'


def zeitung(b=.3, t=.4, gelb=False, seed=0):
    """Gefaltete Zeitung, liegt flach, Mitte im Ursprung, lesbar von -y. Kein lesbarer Text."""
    r = random.Random(seed)
    box(0, 0, 0, b, t, .012, mat(ZT, .95), .004)
    z = .0125
    R = [((-b * .42, t * .36, z), (b * .42, t * .36, z), (b * .42, t * .45, z), (-b * .42, t * .45, z))]
    flaechen(R, mat('#3a3552', .9))
    R = []
    for s in range(2):
        for i in range(8):
            y = t * .27 - i * t * .075
            if s == 0 and i < 4:
                continue
            x0 = -b * .42 + s * b * .44
            R.append(((x0, y, z), (x0 + b * r.uniform(.3, .4), y, z), (x0 + b * .36, y + t * .022, z), (x0, y + t * .022, z)))
    flaechen(R, mat(ZL, .95))
    flaechen([((-b * .42, -t * .005, z), (-b * .06, -t * .005, z), (-b * .06, t * .3, z), (-b * .42, t * .3, z))], mat('#b9b4c4', .95))
    if gelb:
        flaechen([((-b * .42, -t * .46, z), (b * .42, -t * .46, z), (b * .42, -t * .34, z), (-b * .42, -t * .34, z))], mat('#ffd84a', .9))


def stapel(n=10, b=.3, t=.4, d=.012, seed=1, schnur=False):
    """Zeitungsstapel, Unterkante z = 0."""
    r = random.Random(seed)
    for i in range(n):
        if i < n - 1:
            box(r.uniform(-.006, .006), r.uniform(-.006, .006), i * d, b, t, d * .82, mat(('#f3ead3', '#e6dcc2', '#efe5cb')[i % 3], .95), .003, r.uniform(-1.6, 1.6))
        else:
            bau(lambda: zeitung(b, t, seed=seed), 0, 0, i * d, r.uniform(-2, 2))
    if schnur:
        h = n * d + .002
        s = mat('#b5793a', .9)
        for a, q in ((b, 0), (t, 1)):
            P = [(-a / 2 - .004, 0, 0), (-a / 2 - .004, 0, h), (a / 2 + .004, 0, h), (a / 2 + .004, 0, 0)]
            tube([(p[0], p[1], p[2]) if not q else (p[1], p[0], p[2]) for p in P], .006, s, True)
        for w in (35, 145):
            bau(lambda: tube([(math.cos(k / 12 * 6.283) * .035 + .035, math.sin(k / 12 * 6.283) * .02, h + .008) for k in range(12)], .005, s, True), 0, 0, 0, w)


def rolle(x, y, r=.2, h=.9, c='#f4ead0', liegend=False):
    """Papierrolle, stehend oder liegend entlang x."""
    if liegend:
        walze(x, y, r, r, h, mat(c, .95), bevel=.012); walze(x, y, r, r * .3, h + .006, mat('#b98a55', .9)); walze(x, y, r, r * .18, h + .01, '#3a2c2c')
    else:
        cyl(x, y, 0, r, h, mat(c, .95), bevel=.012); cyl(x, y, h, r * .3, .004, mat('#b98a55', .9)); cyl(x, y, h + .003, r * .18, .004, '#3a2c2c')
        for k in (.55, .75, .9):
            tube([(x + math.cos(a / 24 * 6.283) * r * k, y + math.sin(a / 24 * 6.283) * r * k, h + .001) for a in range(24)], .0022, '#cdbf9c', True)


def dose(x, y, z, c, r=.07, h=.14):
    """Farbdose mit Klecks."""
    cyl(x, y, z, r, h, mat('#b8bfcc', .3, .6), bevel=.006)
    cyl(x, y, z + h * .2, r * 1.012, h * .55, mat(c, .6))
    cyl(x, y, z + h, r * .9, .008, mat(c, .3))


def uhr(r=.2, c='#b98a3a', h=7, m=30):
    """Wanduhr, Rueckseite bei y = 0, Mitte im Ursprung."""
    cyl(0, -.025, -.025, r, .05, M(c), rot=(90, 0, 0), bevel=.012)
    cyl(0, -.045, -.02, r * .86, .04, mat('#fff8e6', .6), rot=(90, 0, 0))
    for i in range(12):
        a = i * math.pi / 6
        ball(math.sin(a) * r * .7, -.066, math.cos(a) * r * .7, r * (.06 if i % 3 == 0 else .035), '#2b2f55', scale=(1, .3, 1), sub=1)
    for a, L, t in (((h % 12 + m / 60) * math.pi / 6, .42, .1), (m * math.pi / 30, .64, .07)):
        o = box(math.sin(a) * L * r / 2, -.071, 0, t * r, .008, L * r, '#2b2f55', .002)
        o.location.z = math.cos(a) * L * r / 2
        o.rotation_euler = (0, a, 0)


def haengelampe(x, y, z, decke, c='#2f7d5c', r=.24, an=3.0, watt=14, farbe='#ffd08a'):
    tube([(x, y, z + .18), (x, y, decke)], .01, '#2b2f45')
    o = [cyl(x, y, z, r, .16, mat(c, .4), r2=.06, bevel=.0), cyl(x, y, z + .15, .06, .07, mat('#d9a441', .3, .7), r2=.03)]
    ball(x, y, z + .02, .06, mat('#fff0c0', emit=an), sub=3)
    if watt:
        point(x, y, z - .08, watt, farbe, .1)
    return o


# ---------- Probe ----------
def _puppe(P):
    """Testfigur: (x, y, z, hoehe, farbe, 'steh'|'sitz'|'kopf'). Kopf .72 breit, fast halb so hoch wie der Koerper."""
    x, y, z, h, c, art = P
    kh = .33 * h ** .3
    top = z + (h if art == 'steh' else h if art == 'kopf' else h * .74)
    ball(x, y, top - kh, .335, mat('#fbfaf5', .9), scale=(1.06, .75, kh / .335), sub=3)
    for s in (-1, 1):
        ball(x + s * .11, y - .24, top - kh, .035, '#2a2140', scale=(1, .5, 1.3), sub=2)
    if art != 'kopf':
        cyl(x, y, z + (.42 if art == 'sitz' else .4 * h / 1.7), .2, top - 2 * kh - z - (.42 if art == 'sitz' else .4 * h / 1.7) + .06, mat(c), r2=.15, bevel=.03)
        for s in (-1, 1):
            cyl(x + s * .09, y, z, .06, .45, '#3a3f66', bevel=.02)


def Q(satz, id, *S, puppen=(), **k):
    """S: ((pos), (ziel), linse) je Stuetze."""
    want = sys.argv[sys.argv.index('--fahrt') + 1]
    if want != 'alle' and id not in want.split(','):
        return
    final, probe = '--final' in sys.argv, os.environ.get('E7_PROBE')
    if not probe:
        return bl.fahrt(satz, id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if final else 0, 'samples': 6 if final else 3, **k})
    s = bpy.context.scene
    P = neu(lambda: [_puppe(p) for p in puppen]) if puppen and not os.environ.get('E7_LEER') else []
    s.render.resolution_x, s.render.resolution_y = 672, 378
    s.cycles.samples, s.render.use_persistent_data = 4, True
    s.render.image_settings.file_format = 'PNG'
    n = len(S)
    for i, u in enumerate((0, .5, 1) if n > 1 else (0,)):
        a = u * (n - 1)
        j = min(int(a), max(0, n - 2))
        a -= j
        A, B = S[j], S[min(j + 1, n - 1)]
        c = camera([p + (q - p) * a for p, q in zip(A[0], B[0])], [p + (q - p) * a for p, q in zip(A[1], B[1])], A[2] + (B[2] - A[2]) * a)
        s.render.filepath = os.path.join(probe, '%s_%s_%d.png' % (satz, id, i))
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(c)
    for o in P:
        bpy.data.objects.remove(o)
    print('PROBE %s_%s' % (satz, id), flush=True)
