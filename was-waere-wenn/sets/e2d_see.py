"""Kulisse e2d_see (Folge 2): der See rundum. Eigentuemer: Teil D. Mitnutzer: Teil B, Teil E.

Masse in Metern, x = rechts, y = ueber den See (vom Anglerufer weg), z = hoch. Wasserspiegel WZ = -.4.
Anglerufer unten (y um 0), Verleih gegenueber (y um 146), Sonne steht hinter dem See (fuer DU im Schwan also im Ruecken).
Rundum ausgestattet: man darf in JEDE Richtung schauen.

Ansichten (--view):  leer     kein Schwan auf dem Wasser, Platz am Verleih frei
                     verleih  Nummer 7 liegt am Verleih
                     m0       Mitte des Sees, heil, Blick zu Irmi (80 m)
                     m1       Mitte, schraeg abgetrieben, Loch im Boden, Fuesse nass
                     m2       Mitte, schraeg, Wasser am Knie, hinten eingetaucht
                     m3       Mitte, wieder zu Irmi gedreht, Wasser am Bauch
                     ruhe     wie leer, aber ohne Angler-Kram (Kap. 10)
                     m0r      wie m0 ohne Angler-Kram, neues Pedal, 50 Loecher im Hals (Epilog)
                     m4       12 m vor dem Steg, im Schlamm, Wasser am Kinn
Alle Orte stehen in ep02-lautstaerke/e2d_see.json (python3 sets/e2d_see.py --orte), fuer die Shots: ep02-lautstaerke/e2d_see.js
Schwan allein, freigestellt:  python3 sets/e2d_see.py --schwanbilder
"""
from bl import *
import bl
from mathutils import noise as _mn, Matrix

WZ = -.4
CX, CY, RA, RB = 0, 75, 74, 73                 # See: Ellipse
STEG_ENDE = 9.4
IRMI = (0.0, 8.5, 0.0)
MITTE = (3.0, 88.4)
VX, VY = 12, 147.2                              # Verleih: Uferpunkt
D_ = math.radians


def see_r(x, y):
    a = math.atan2((y - CY) / RB, (x - CX) / RA)
    n = .012 * math.sin(3 * a + 1) + .02 * math.sin(5 * a + .4) + .008 * math.sin(11 * a)
    k = min(1, abs(math.degrees(a) + 90) / 45)          # Anglerbucht bleibt glatt
    return math.hypot((x - CX) / RA, (y - CY) / RB) / (1 + n * k)


def ufer(x, y):
    """Abstand zur Uferlinie in m, + = Land."""
    return (see_r(x, y) - 1) * RB


def glatt(a, b, v):
    t = min(1, max(0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)


def gz(x, y):
    d = ufer(x, y)
    z = -1.5 + 1.5 * glatt(-2.6, .75, d)
    if d > .75:
        z += .085 * min(d - .75, 7) + .05 * max(0, min(d - 8, 60)) + (.05 * _mn.noise(Vector((x * .35, y * .35, 1))) if d > 1 else 0) * glatt(1, 3, d)
        z += 1.6 * glatt(18, 60, d) * (1 + _mn.noise(Vector((x * .03, y * .03, 4))))
    return z


def am_ufer(x, d):
    """Punkt am Anglerufer bei x mit Uferabstand d."""
    lo, hi = -40.0, 40.0
    for _ in range(40):
        m = (lo + hi) / 2
        if ufer(x, m) > d:
            lo = m
        else:
            hi = m
    return lo


# ---------- 64 Angler ----------
ANGLER = []
_r = random.Random(7)
for reihe, d, n, x0, dx in ((0, 1.15, 34, 2.35, 1.32), (1, 3.5, 30, 3.0, 1.5)):
    for i in range(n):
        s = -1 if i % 2 else 1
        x = s * (x0 + (i // 2) * dx + _r.uniform(-.1, .1))
        y = am_ufer(x, d)
        zu = math.degrees(math.atan2(70 - y, -x * .8))
        ANGLER.append({'x': round(x, 3), 'y': round(y, 3), 'z': round(gz(x, y), 3), 'blick': round(zu, 1), 'reihe': reihe})
ANGLER.sort(key=lambda a: a['x'])

SCHWAN = {  # x, y, z (Schwimmhoehe ueber WZ), kurs (Grad, Schnabelrichtung), nick (Grad, + = hinten tiefer), roll, kaputt
    'verleih': (6.0, 141.0, 0, -90, 0, 0, 0),
    'm0': (*MITTE, 0, -92.1, 0, 0, 0),
    'm0r': (*MITTE, 0, -92.1, 0, 0, 0),
    'm1': (*MITTE, -.11, -57, 2, 0, 1),
    'm2': (*MITTE, -.34, -57, 9, 2, 1),
    'm3': (*MITTE, -.62, -92.1, 9, 0, 1),
    'm4': (1.9, 20.5, -1.0, -97, 11, -3, 1),
}
ORTE = {
    'wasser': WZ, 'irmi': IRMI, 'stegende': (0, STEG_ENDE, 0), 'steg': (0, 4, 0),
    'quast': (-1.5, -1.6), 'quasttisch': (-2.9, -2.0), 'eimer': (-.75, -1.9), 'du': (.55, -2.5), 'mama': (3.4, -3.3), 'pelin': (5.1, -3.0), 'decken': (6.2, -2.6),
    'bank': (-6.2, -5.2), 'reiher': (-14.0, 25.0, WZ), 'sommer': (-9.0, 149.6), 'post': (-8.0, 149.9),
    'verleihsteg': (6.0, 143.3, .0), 'verleihbude': (15.5, 151.0), 'geld': (13.6, 149.0), 'verleihland': (11.0, 148.6),
}
ORTE = {k: ([round(float(q), 3) for q in v] if len(v) == 3 else [v[0], v[1], round(gz(*v), 3)]) if isinstance(v, tuple) else v for k, v in ORTE.items()}
# Punkte im Schwan: [vorn, links, hoch] vom Schwanmittelpunkt auf der Wasserlinie (heil schwimmend)
IM_SCHWAN = {'du': [-.76, .34, .06], 'gegenueber': [.76, .34, .06], 'kanne': [-.86, -.32, .47], 'schild': [1.44, 0, 1.0], 'loch': [-.12, .34, .07], 'fuss': [-.12, .34, .06],
             'kopf': [1.5, 0, 2.25], 'pfeife': [-.62, .34, .2]}

if '--orte' in sys.argv:
    p = os.path.join(ROOT, 'ep02-lautstaerke', 'e2d_see.json')
    json.dump({'orte': ORTE, 'imschwan': IM_SCHWAN, 'schwan': {k: dict(zip(('x', 'y', 'z', 'kurs', 'nick', 'roll', 'kaputt'), v)) for k, v in SCHWAN.items()}, 'angler': ANGLER}, open(p, 'w'), separators=(',', ':'))
    print('Orte ->', p, len(ANGLER), 'Angler')
    sys.exit()

reset(77)


# ---------- Kopien (gemeinsame Netze, spart Speicher) ----------
def bauen(fn, *a, **k):
    vor = set(bpy.data.objects)
    fn(*a, **k)
    return [o for o in bpy.data.objects if o not in vor]


def kopie(L, x, y, z=0, rot=0, s=1.0, sz=None):
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(D_(rot), 4, 'Z') @ Matrix.Diagonal((s, s, sz or s, 1))
    R = []
    for o in L:
        c = o.copy()
        c.matrix_basis = T @ o.matrix_basis
        bpy.context.scene.collection.objects.link(c)
        R.append(c)
    return R


def weg(L):
    for o in L:
        bpy.data.objects.remove(o)


def netz(V, F, mats, idx=None, smooth=False):
    me = bpy.data.meshes.new('n')
    me.from_pydata(V, [], F)
    for m in mats:
        me.materials.append(M(m))
    if idx:
        me.polygons.foreach_set('material_index', idx)
    if smooth:
        _smooth_(me)
    ob = bpy.data.objects.new('n', me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def _smooth_(me):
    for p in me.polygons:
        p.use_smooth = True


# ---------- Schwan ----------
def schwan(nr, alt=False, kaputt=0, loecher=0):
    """Tretboot-Schwan, Schnabel nach +x, z = 0 Wasserlinie. Sitze gegenueber, Bordrand .60 hoch, Boden .06."""
    weiss = mat('#f4ecd8' if alt else '#fbfaf6', .42, noise=.13 if alt else .03, noise_scale=2.4, color2='#d9c9a2' if alt else None)
    innen = mat('#e6d3ab' if alt else '#dfeaf0', .7, noise=.1)
    n, m = 40, 16
    HL = 1.72
    TT = [math.sin((i / n - .5) * math.pi) for i in range(n + 1)]

    def hw(t):
        return max(.004, .93 * (1 - min(1, abs(t)) ** 2.7) ** .56)

    def rand(t):
        return .60 + (.34 * abs(t) ** 3 if t < 0 else .26 * t ** 3)
    V, F, I = [], [], []
    for lay in (0, 1):
        for i in range(n + 1):
            t = TT[i]
            w, h = hw(t), rand(t)
            for j in range(m + 1):
                a = -math.pi / 2 + math.pi * j / m
                q = math.copysign(abs(math.sin(a)) ** .72, math.sin(a))
                if lay == 0:
                    V.append((t * HL, q * w * (1 + .05 * math.cos(a)), h - (h + .34) * max(0, math.cos(a)) ** .62))
                else:
                    V.append((t * (HL - .09), q * max(.012, w - .09), max(.03, h - (h + .3) * max(0, math.cos(a)) ** .5)))
        b0 = lay * (n + 1) * (m + 1)
        for i in range(n):
            for j in range(m):
                a = b0 + i * (m + 1) + j
                F.append((a, a + 1, a + m + 2, a + m + 1))
                I.append(lay)
    netz(V, F, [weiss, innen], I, True)
    for s in (-1, 1):
        tube([(t * (HL - .045), s * max(0, hw(t) - .045), rand(t) + .005) for t in TT], .055, weiss)

    def seite(u, z):
        """Rumpfoberflaeche: Abstand y und Drehung (Grad) der Aussenseite bei u, Hoehe z."""
        def y_(u):
            t = u / HL
            c = max(0, min(1, (rand(t) - z) / (rand(t) + .34))) ** (1 / .62)
            return hw(t) * (max(0, 1 - c * c) ** .5) ** .72 * (1 + .05 * c)
        return y_(u), math.degrees(math.atan2(y_(u + .03) - y_(u - .03), .06))
    for s in (-1, 1):
        tube([(t * HL, s * (seite(t * HL, .1)[0] + .004), .1) for t in TT[2:-2]], .022, '#5b8fc0' if not alt else '#a98f6a')
    for t in (-1, 1):
        tube([(t * HL, 0, -.33), (t * HL, 0, rand(t))], .035, weiss)
    # Boden
    box(0, 0, -.02, 2.3, 1.42, .08, mat('#c9b487' if alt else '#c3d2da', .8, noise=.12), .01)
    for i in range(-3, 4):
        box(i * .32, 0, .055, .02, 1.36, .008, '#a8916a' if alt else '#a3b6c0', 0)
    # Verdeck vorn (Brust) und hinten (Buerzel)
    # als Deck, das dem Bordrand folgt: hinter den Rueckenlehnen (|u| > 1.10) und nirgends durch den Rumpf
    for q, u0 in ((1, 1.10), (-1, 1.10)):
        V, F, nu, nv = [], [], 14, 16
        for i in range(nu + 1):
            u = q * (u0 + (HL - .05 - u0) * math.sin(i / nu * math.pi / 2))
            t = u / HL
            for j in range(nv + 1):
                v = -1 + 2 * j / nv
                V.append((u, v * max(.004, hw(t) - .04), rand(t) - .035 + .10 * (1 - v * v) * (1 - (i / nu) ** 2)))
        for i in range(nu):
            for j in range(nv):
                a = i * (nv + 1) + j
                F.append((a, a + 1, a + nv + 2, a + nv + 1))
        b = len(V)                                                                   # senkrechte Kante zum Innenraum
        for j in range(nv + 1):
            V.append((V[j][0], V[j][1] * .85, .05))
        for j in range(nv):
            F.append((j, j + 1, b + j + 1, b + j))
        netz(V, F, [weiss], None, True)
    for i, (dy, h) in enumerate(((-.24, .30), (.24, .30), (-.1, .42), (.1, .42), (0, .52))):
        o = ball(-1.62 - .05 * i, dy, .74 + h * .4, .2, weiss, scale=(1.35, .42, .62), sub=3)
        o.rotation_euler = (0, D_(38 + i * 3), D_(dy * 60))
    # Fluegel: gestaffelte Federn aussen
    for s in (-1, 1):
        for r_, (z, L, k) in enumerate(((.40, .60, 4), (.26, .52, 4), (.50, .5, 3))):
            for i in range(k):
                u = .22 - i * .34 - r_ * .07
                o = ball(u, s * (seite(u, z)[0] + .02), z - .02 * i + .05, .2, weiss, scale=(L / .4, .24, .62), sub=3)
                o.rotation_euler = (0, D_(-9 - r_ * 4), D_(s * seite(u, z)[1]))
    # Hals und Kopf
    P = [(1.36, .62), (1.62, .92), (1.70, 1.22), (1.60, 1.52), (1.42, 1.78), (1.38, 2.02), (1.50, 2.2)]
    Q = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for j in range(6):
            t = j / 6
            Q.append(tuple(.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t ** 3) for c in (0, 1)))
    Q.append(P[-1])
    V, F, g = [], [], 20                                                             # Hals als glatter Schlauch
    QQ = [(1.40, .30), (1.385, .46)] + Q                                              # unteres Ende steckt im Deck
    for i, (x, z) in enumerate(QQ):
        p, q = QQ[max(0, i - 1)], QQ[min(len(QQ) - 1, i + 1)]
        a = math.atan2(q[1] - p[1], q[0] - p[0])
        r = .235 - .115 * min(1, max(0, i - 2) / 20) ** .8
        for j in range(g):
            b = j / g * 6.2832
            V.append((x + math.sin(a) * math.cos(b) * r, math.sin(b) * r, z - math.cos(a) * math.cos(b) * r))
    for i in range(len(QQ) - 1):
        for j in range(g):
            F.append((i * g + j, i * g + (j + 1) % g, (i + 1) * g + (j + 1) % g, (i + 1) * g + j))
    netz(V, F, [weiss], None, True)
    ball(1.56, 0, 2.27, .185, weiss, scale=(1.18, .92, .95), sub=4)
    o = cyl(1.86, 0, 2.12, .095, .34, mat('#f08a2c', .5), r2=.03, rot=(0, 100, 0), bevel=.01)
    o.scale = (.75, 1.15, 1)
    ball(1.71, 0, 2.31, .06, '#2b2a3a', scale=(1, 1.1, .8), sub=3)
    for s in (-1, 1):
        ball(1.62, s * .155, 2.32, .034, mat('#22203a', .25), scale=(1, .5, 1.1), sub=3)
        if alt:                                                                      # muedes Lid
            ball(1.62, s * .157, 2.335, .038, weiss, scale=(1.05, .5, .7), sub=3)
    if alt:
        tube([(1.645 + math.cos(i / 20 * 6.283) * .165, math.sin(i / 20 * 6.283) * .155, 1.42 + .07 * math.cos(i / 20 * 6.283)) for i in range(20)], .018, '#c98d4a', True)
    if loecher:                                                                      # Hakenloecher
        g = random.Random(5)
        for _ in range(50):
            i = g.randrange(2, len(Q) - 4)
            r, b = .235 - .115 * min(1, i / 20) ** .8, g.uniform(0, 6.28)
            a = math.atan2(Q[i + 1][1] - Q[i - 1][1], Q[i + 1][0] - Q[i - 1][0])
            ball(Q[i][0] + math.sin(a) * math.cos(b) * r, math.sin(b) * r, Q[i][1] - math.cos(a) * math.cos(b) * r, .013, '#4a4038', sub=1)
    # Baenke (gegenueber)
    rot = mat('#c9503c' if alt else '#3f8fd0', .75, noise=.12)
    for u, q in ((-.80, -1), (.80, 1)):
        box(u, 0, .06, .40, 1.28, .33, weiss, .03)
        box(u, 0, .38, .46, 1.28, .085, rot, .035)
        box(u + q * .24, 0, .44, .09, 1.2, .34, rot, .035)
        for k in (-.3, 0, .3):
            box(u, k, .463, .4, .012, .006, '#8f3426' if alt else '#2b6aa3', 0)
    # Pedale vor DEINEM Platz (und gegenueber)
    st = mat('#8d99a6', .35, .7)
    for v in (.34, -.34):
        if kaputt and v > 0:
            continue
        cyl(-.12, v, .20, .02, .5, st, rot=(90, 0, 0)).location.z = .22
        for s in (-1, 1):
            tube([(-.12, v + s * .1, .22), (-.12 + s * .1, v + s * .1, .22 + s * .07)], .014, st)
            box(-.12 + s * .1, v + s * .15, .21 + s * .07, .11, .1, .03, '#3b3f55', .008)
        for q in (-.18, .18):
            box(-.12, v + q, .06, .05, .03, .17, st, .005)
    if kaputt:                                                                       # Loch im Boden, verbogenes Pedal
        v = .34
        pts = [(math.cos(a / 13 * 6.283) * (.20 + .055 * ((a * 7) % 3 - 1)), math.sin(a / 13 * 6.283) * (.17 + .05 * ((a * 5) % 3 - 1))) for a in range(13)]
        netz([(-.12 + p[0], v + p[1], .0665) for p in pts] + [(-.12, v, .0665)], [(i, (i + 1) % 13, 13) for i in range(13)], [mat('#1c4a5c', .15)])
        for i, p in enumerate(pts):
            a = math.atan2(p[1], p[0])
            netz([(-.12 + p[0] - math.sin(a) * .05, v + p[1] + math.cos(a) * .05, .064), (-.12 + p[0] + math.sin(a) * .05, v + p[1] - math.cos(a) * .05, .064), (-.12 + p[0] * .72, v + p[1] * .72, .03 + .11 * (i % 2)), (-.12 + p[0] * 1.14, v + p[1] * 1.14, .07)], [(0, 1, 2), (0, 2, 3), (1, 3, 2)], [mat('#8a6f45', .8)])
            tube([(-.12 + p[0] * 1.02, v + p[1] * 1.02, .066), (-.12 + p[0] * 1.35 + .02 * (i % 3), v + p[1] * 1.35, .066), (-.12 + p[0] * (1.55 + .2 * (i % 2)), v + p[1] * 1.6, .066)], .005, '#6b5230')
        tube([(-.30, v + .22, .10), (-.22, v + .12, .16), (-.02, v + .16, .05)], .018, st)
        box(-.31, v + .23, .09, .12, .1, .03, '#3b3f55', .008, 30)
    # Nummer
    for s in (-1, 1):
        y, w = seite(.80, .33)
        text(str(nr), .80, s * (y + .012), .33, .4, mat('#c9503c' if alt else '#2b6aa3', .6), rot=(90, 0, -w if s < 0 else 180 + w), extrude=.014)


def stellen(L, x, y, z, kurs, nick=0, roll=0):
    T = Matrix.Translation((x, y, WZ + z)) @ Matrix.Rotation(D_(kurs), 4, 'Z') @ Matrix.Rotation(D_(-nick), 4, 'Y') @ Matrix.Rotation(D_(roll), 4, 'X')
    for o in L:
        o.matrix_basis = T @ o.matrix_basis
    return L


# ---------- Schwan freigestellt (fuer fahrende Einstellungen) ----------
if '--schwanbilder' in sys.argv:
    Z = os.path.join(ROOT, 'ep02-lautstaerke', 'e2d_schwan')
    os.makedirs(Z, exist_ok=True)
    s = bpy.context.scene
    WZ = 0
    light_day(sun=(50, 0, 40), power=2.3, sky='#cfe6f7', sky2='#fff6e6', ambient=.85)
    s.render.film_transparent = True
    s.render.resolution_x, s.render.resolution_y = 900, 760
    s.cycles.samples = 12
    s.render.image_settings.file_format, s.render.image_settings.color_mode = 'PNG', 'RGBA'
    pl = box(0, 0, -3, 60, 60, 3, '#3f9fc0', 0)
    pl.is_holdout = True
    nur = sys.argv[sys.argv.index('--schwanbilder') + 1] if sys.argv[-1] != '--schwanbilder' else None
    info = {'breite': 900, 'hoehe': 760, 'ppm': 0, 'fuss': 0}
    for zust, (z, nick, kap) in {'heil': (0, 0, 0), 'tief': (-.42, 9, 1)}.items():
        if nur and nur != zust:
            continue
        L0 = bauen(schwan, 7, True, kap)
        ruhe = [(o, o.matrix_basis.copy()) for o in L0]
        for dreh in range(0, 360, 30):
            for o, mb in ruhe:
                o.matrix_basis = mb
            # dreh wie bei Figuren: 0 = Schnabel zur Kamera, 90 = nach rechts
            stellen(L0, 0, 0, z, dreh - 90, nick)
            DI, H_ = 14.0, 1.5
            cam = camera((0, -DI, H_), (0, 0, .95), 100)
            info['ppm'] = 100 / 36 * 900 / math.hypot(DI, H_ - .95)
            q = world_to_camera_view(s, cam, Vector((0, 0, 0)))
            bpy.context.view_layer.update()
            q = world_to_camera_view(s, cam, Vector((0, 0, 0)))
            info['fuss'] = round((1 - q.y) * 760, 1)
            sitz = Matrix.Rotation(D_(dreh - 90), 4, 'Z') @ Vector((-.76, .34, 0))
            for teil in ('ganz', 'vorn'):
                cam.data.clip_end = 100 if teil == 'ganz' else DI + sitz.y - .28
                s.render.filepath = os.path.join(Z, '%s_%03d_%s.png' % (zust, dreh, teil))
                bpy.ops.render.render(write_still=True)
                from PIL import Image
                Image.open(s.render.filepath).save(s.render.filepath[:-4] + '.webp', quality=90, method=5)
                os.remove(s.render.filepath)
            bpy.data.objects.remove(cam)
        weg(L0)
    json.dump(info, open(os.path.join(Z, 'info.json'), 'w'))
    sys.exit()

# ---------- Boden: Ring um den See ----------
DD = [-9, -5, -3.4, -2.6, -2.1, -1.7, -1.35, -1.05, -.8, -.6, -.4, -.2, 0, .2, .4, .6, .8, 1.05, 1.4, 1.9, 2.5, 3.2, 4, 5, 6.2, 7.6, 9.2, 11, 13.5, 17, 21, 26, 32, 40, 50, 62, 80, 105, 140]
W_ = []
a = -math.pi
while a < math.pi - 1e-6:
    W_.append(a)
    q = abs(math.degrees(a) + 90)
    a += D_(.32 if q < 24 else .9)
VV, FF, II = [], [], []
for a in W_:
    k = see_r(CX + RA * math.cos(a), CY + RB * math.sin(a))          # 1/(1+n)
    for d in DD:
        r = (1 + d / RB) / k
        x, y = CX + RA * math.cos(a) * r, CY + RB * math.sin(a) * r
        VV.append((x, y, gz(x, y)))
nd, na = len(DD), len(W_)
for i in range(na):
    for j in range(nd - 1):
        a, b = i * nd + j, ((i + 1) % na) * nd + j
        FF.append((a, a + 1, b + 1, b))
        II.append(1 if DD[j] < .35 else 0)
netz(VV, FF, [mat('#7fbf45', .95, noise=.22, noise_scale=.5), mat('#dcb87c', .95, noise=.15, noise_scale=2.5)], II, True)
# Wasser: helles Tuerkis mit weichen Wellen
terrain(420, 420, mat('#35a3bf', .2, noise=.22, noise_scale=.18, color2='#2c8fb4', bump=.10), CX, CY, WZ, res=4)


def huegelring(r0, h, c, seed, tiefe=40, z=-1, base=.35):
    n, m = 260, 7
    V, F = [], []
    for i in range(n):
        a = i / n * 2 * math.pi
        k = base + (1 - base) * (.5 + .85 * _mn.noise(Vector((math.cos(a) * 3.2, math.sin(a) * 3.2, seed)))) + .1 * _mn.noise(Vector((math.cos(a) * 11, math.sin(a) * 11, seed)))
        for j in range(m + 1):
            t = j / m
            V.append((CX + math.cos(a) * (r0 + tiefe * t), CY + math.sin(a) * (r0 + tiefe * t), z + h * max(.06, k) * math.sin(t * math.pi / 2) ** .85))
    for i in range(n):
        for j in range(m):
            a, b = i * (m + 1) + j, ((i + 1) % n) * (m + 1) + j
            F.append((a, a + 1, b + 1, b))
    netz(V, F, [mat(c, .95, noise=.1, noise_scale=.06)], None, True)


huegelring(150, 13, '#6fae4a', 1.3)
huegelring(205, 28, '#6aa86a', 5.1)
huegelring(275, 52, '#86b9a8', 9.7, 60)

# ---------- Pflanzen ----------
BAUM = [bauen(tree, 0, 0, h, c, s=s) for h, c, s in ((5.2, '#5aa63a', 1.45), (6.2, '#4d9a3a', 1.6), (4.6, '#79b440', 1.3), (5.6, '#3f8f45', 1.5))]
BUSCH = [bauen(bush, 0, 0, r, c) for r, c in ((.75, '#5aa83c'), (.95, '#4d9a3a'))]
_f = random.Random(3)
FREI = [(12, 150, 15), (-8.5, 151, 5)]                                       # Verleih und Weg frei halten


def frei(x, y, r=0):
    return all(math.hypot(x - a, y - b) > c + r for a, b, c in FREI)


n = 0
while n < 150:
    a = _f.uniform(0, 2 * math.pi)
    d = _f.choice([_f.uniform(9, 16), _f.uniform(14, 34), _f.uniform(30, 62)])
    x, y = CX + (RA + d) * math.cos(a), CY + (RB + d) * math.sin(a)
    if not frei(x, y, 2) or (abs(x) < 30 and y < 5 and ufer(x, y) < 10.5):
        continue
    kopie(_f.choice(BAUM), x, y, gz(x, y) - .1, _f.uniform(0, 360), _f.uniform(.85, 1.45))
    n += 1
for i in range(110):
    a = _f.uniform(0, 2 * math.pi)
    d = _f.uniform(4, 26)
    x, y = CX + (RA + d) * math.cos(a), CY + (RB + d) * math.sin(a)
    if not frei(x, y, 0) or (abs(x) < 32 and y < 8 and ufer(x, y) < 8.6):
        continue
    kopie(_f.choice(BUSCH), x, y, gz(x, y) - .05, _f.uniform(0, 360), _f.uniform(.8, 1.7))


def schilfbueschel(n, r, h):
    V, F, I = [], [], []
    for i in range(n):
        a, q = _f.random() * 6.28, r * math.sqrt(_f.random())
        bx, by, hh = math.cos(a) * q, math.sin(a) * q, h * _f.uniform(.6, 1.1)
        lx, ly, w = _f.uniform(-.3, .3) * h * .5, _f.uniform(-.3, .3) * h * .5, .026
        b = _f.random() * 3.14
        cx, cy = math.cos(b) * w, math.sin(b) * w
        k = len(V)
        V += [(bx - cx, by - cy, -.6), (bx + cx, by + cy, -.6), (bx + lx * .25 + cx, by + ly * .25 + cy, hh * .5), (bx + lx * .25 - cx, by + ly * .25 - cy, hh * .5), (bx + lx * .8, by + ly * .8, hh)]
        F += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
        I += [i % 3] * 2
        if i % 9 == 0:
            cyl(bx + lx * .4, by + ly * .4, hh * .72, .036, .24, mat('#7a4526', .95), bevel=.02, seg=10)
            tube([(bx, by, -.6), (bx + lx * .4, by + ly * .4, hh * .72)], .011, mat('#8f9a40', .9))
    netz(V, F, [mat(c, .9) for c in ('#7fa83a', '#98b845', '#6b9b3f')], I)


SCHILF = [bauen(schilfbueschel, 60, .8, 1.7), bauen(schilfbueschel, 80, 1.1, 1.9)]
i = 0
while i < 74:
    a = _f.uniform(0, 2 * math.pi)
    x, y = CX + RA * math.cos(a), CY + RB * math.sin(a)
    d = _f.uniform(-2.2, -.7)
    k = 1 + d / RB
    k /= see_r(CX + RA * math.cos(a) * k, CY + RB * math.sin(a) * k) / k
    x, y = CX + RA * math.cos(a) * k, CY + RB * math.sin(a) * k
    if (abs(x) < 27 and y < 30) or (-13 < x < 30 and y > 120):
        i += .2
        continue
    kopie(_f.choice(SCHILF), x, y, WZ, _f.uniform(0, 360), _f.uniform(.85, 1.25))
    i += 1
for x, y, s in ((-15.4, 26.6, 1.0), (-13.4, 27.0, .85), (-16.6, 25.2, .8), (-27.5, 9.5, 1), (-29, 11, 1.1), (27.8, 9.7, 1), (29.5, 11.4, 1.1), (3.2, 144.8, .7), (26.5, 143.2, 1)):
    kopie(SCHILF[int(x) % 2], x, y, WZ, x * 40, s)
ball(-14.6, 26.0, WZ - .28, 1.0, mat('#c9a56a', .95, noise=.2), scale=(2.1, 1.3, .34), sub=4)       # Sandbank des Reihers
# Seerosen
for i in range(70):
    cx, cy, r = _f.choice([(-9, 9.5, 3), (13, 11, 3.4), (-20, 20, 4), (24, 137, 4), (-6, 139, 4)])
    x, y, q = cx + _f.gauss(0, r * .5), cy + _f.gauss(0, r * .45), _f.uniform(.16, .32)
    if ufer(x, y) > -1.4 or abs(x) < 2.4:
        continue
    cyl(x, y, WZ + .012 + .004 * (i % 5), q, .02, mat('#5fae4a', .6, noise=.2), seg=20)
    if i % 3 == 0:
        for k in range(6):
            a = k / 6 * 6.283
            ball(x + math.cos(a) * .06, y + math.sin(a) * .06, WZ + .07, .06, mat('#ffd0e2', .7, emit=.1), scale=(.6, .6, 1), sub=1)
        ball(x, y, WZ + .08, .035, '#ffd23e', sub=1)


def halme(cols, n, x0, x1, d0, d1, h, wd=.02, mitte=None):
    for c in cols:
        v, f = [], []
        for _ in range(n):
            x = _f.uniform(x0, x1)
            y = am_ufer(x, _f.uniform(d0, d1)) if mitte is None else mitte + _f.uniform(d0, d1)
            z = gz(x, y)
            if z < -.1 or (abs(x) < 1.05 and y > .3 and y < 20):
                continue
            for _ in range(4):
                a = _f.random() * 6.28
                ox, oy, q, k = _f.uniform(-.06, .06), _f.uniform(-.06, .06), h * _f.uniform(.6, 1.3), len(v)
                v += [(x + ox - math.cos(a) * wd, y + oy - math.sin(a) * wd, z - .02), (x + ox + math.cos(a) * wd, y + oy + math.sin(a) * wd, z - .02), (x + ox + _f.uniform(-.07, .07), y + oy, z + q)]
                f.append((k, k + 1, k + 2))
        netz(v, f, [mat(c, .9)])


halme(['#8fcc4c', '#6fb03c', '#a6cf55'], 2600, -11, 11, .7, 9, .12)
halme(['#8fcc4c', '#6fb03c'], 2600, -30, 30, .7, 9, .15, .026)
halme(['#8fcc4c', '#6fb03c'], 900, -14, 30, -1.5, 9, .15, .026, 149)
BL = [bauen(lambda c=c: (cyl(0, 0, 0, .008, .2, '#4d9a3a', seg=5), ball(0, 0, .2, .042, mat(c), scale=(1, 1, .6), sub=2))) for c in ('#ffffff', '#ffd23e', '#ff8fb0', '#b98af0')]
for i in range(330):
    if i < 260:
        x = _f.uniform(-26, 26)
        y = am_ufer(x, _f.uniform(1.8, 9))
    else:
        x, y = _f.uniform(-14, 30), 149 + _f.uniform(0, 8)
    if gz(x, y) < .03:
        continue
    kopie(BL[i % 4], x, y, gz(x, y) - .01, 0, _f.uniform(.8, 1.4))

# ---------- Steg am Anglerufer ----------
HOLZ = [mat(c, .75, wood=True) for c in ('#c98a55', '#b97a48', '#d39a62', '#c08050')]
DK, POST = mat('#8a5533', .8, wood=True), mat('#9a6038', .8, wood=True)


def pfosten(x, y, top, r=.09):
    cyl(x, y, -1.8, r, 1.8 + top, POST, bevel=.015, seg=18)
    cyl(x, y, top, r * 1.12, .03, '#e8c79a', r2=r * .6, seg=18)
    for q in range(3):
        tube([(x + math.cos(i / 12 * 6.283) * r * 1.07, y + math.sin(i / 12 * 6.283) * r * 1.07, top - .16 + q * .03) for i in range(12)], .014, mat('#efd9ae', .95), True)


def bretter(x0, x1, y0, y1, laengs_y=True, z=0):
    """Bohlen quer zur Laufrichtung (laengs_y: Steg laeuft in y)."""
    p, e = (y0, y1) if laengs_y else (x0, x1)
    while p < e - .05:
        if laengs_y:
            box((x0 + x1) / 2 + _f.uniform(-.015, .015), p + .1, z - .07, x1 - x0, .19, .07, _f.choice(HOLZ), .012, _f.uniform(-.4, .4), 2)
        else:
            box(p + .1, (y0 + y1) / 2 + _f.uniform(-.015, .015), z - .07, .19, y1 - y0, .07, _f.choice(HOLZ), .012, _f.uniform(-.4, .4), 2)
        p += .207


bretter(-.95, .95, .5, 7.0)
bretter(-1.5, 1.5, 7.0, STEG_ENDE)
for s in (-.72, .72):
    box(s, 4.8, -.24, .12, 8.8, .17, DK, .02)
for yy in (2.6, 4.8):
    for s in (-1, 1):
        pfosten(s * 1.04, yy, .28)
for yy in (7.05, STEG_ENDE - .05):
    for s in (-1, 1):
        pfosten(s * 1.58, yy, .3)
# Kleinkram auf dem Steg
cyl(1.2, 7.7, 0, .15, .22, mat('#c98d4a', .9, wood=True, bump=.4), r2=.2)
ball(1.2, 7.7, .24, .13, mat('#ffd9a0', .95), scale=(1.15, 1, .5), lumpy=.3, sub=3)

# ---------- Angelplaetze ----------
def hocker(c):
    st = mat('#8d99a6', .4, .6)
    for s in (-1, 1):
        for q in (-1, 1):
            tube([(q * .19, s * .17, 0), (-q * .19, s * .17, .39)], .013, st)
        tube([(-.2, s * .17, .39), (.2, s * .17, .39)], .013, st)
    box(0, 0, .385, .42, .37, .022, mat(c, .9, noise=.08), .01)


def eimer(c):
    cyl(0, 0, 0, .1, .24, mat(c, .5), r2=.135, seg=20)
    cyl(0, 0, .2, .125, .012, '#4aa3c0', seg=20)
    tube([(math.cos(i / 10 * 3.1416) * .135, 0, .24 + math.sin(i / 10 * 3.1416) * .05) for i in range(11)], .006, '#5b6270')


def rute(c):
    """Angelrute auf Gabel, zeigt nach +y, Spitze ueber dem Wasser, Schnur und Schwimmer (Schnur endet am Wasser bei z = -.4 - .1)."""
    tube([(0, 0, -.2), (0, 0, .5)], .014, '#6b7280')
    tube([(0, 0, .5), (-.05, 0, .57)], .01, '#6b7280')
    tube([(0, 0, .5), (.05, 0, .57)], .01, '#6b7280')
    tube([(0, -.55, .42), (0, 0, .54), (0, 1.2, .86)], .016, mat(c, .5))
    tube([(0, 1.2, .86), (0, 2.8, 1.32)], .009, mat(c, .5))
    cyl(0, -.42, .33, .045, .06, '#3b3f55', rot=(0, 90, 0), seg=14)
    tube([(0, 2.8, 1.32), (0, 3.3, .3), (0, 3.55, -.5)], .0035, '#eef4f7')
    ball(0, 3.55, -.47, .05, '#e8453c', sub=2)


KRAM0 = set(bpy.data.objects)
HO = [bauen(hocker, c) for c in ('#3f7f5a', '#3f6fb0', '#c9503c', '#d9a23a')]
EI = [bauen(eimer, c) for c in ('#e8e2d0', '#4f9fd0', '#e0703c', '#6fb04a')]
RU = [bauen(rute, c) for c in ('#7a4a2b', '#2f4f7a', '#a8442f')]
KISTE = bauen(lambda: (box(0, 0, 0, .4, .24, .2, mat('#3f7f5a', .6), .02), box(0, 0, .2, .4, .24, .05, mat('#d9a23a', .6), .015), box(0, -.125, .16, .08, .02, .06, '#e8e2d0', .004)))
for i, a in enumerate(ANGLER):
    x, y, z, b = a['x'], a['y'], a['z'], a['blick'] - 90
    kopie(HO[(i * 7) % 4], x, y, z, b)
    c, s = math.cos(D_(b)), math.sin(D_(b))
    q = 1 if i % 2 else -1
    if a['reihe'] == 0:
        kopie(RU[i % 3], x + c * .36 * q - s * .5, y + s * .36 * q + c * .5, max(-.02, gz(x, y) - .02), b * .4)
        if i % 3 == 0:
            kopie(EI[(i * 5) % 4], x - c * .42 * q, y - s * .42 * q, gz(x - c * .42 * q, y - s * .42 * q) - .01)
    else:
        kopie(RU[i % 3], x + c * .36 * q - s * .5, y + s * .36 * q + c * .5, z + .12, b * .4)
        kopie(KISTE if i % 2 else EI[i % 4], x - c * .45 * q, y - s * .45 * q, gz(x - c * .45 * q, y - s * .45 * q) - .01, b)


def klappstuhl(c, x, y, z, rot):
    def f():
        st = mat('#8d99a6', .4, .6)
        for s in (-1, 1):
            tube([(s * .27, -.2, 0), (s * .27, .24, .42), (s * .27, .24, .62)], .014, st)
            tube([(s * .27, .24, 0), (s * .27, -.2, .42), (s * .27, -.36, .98)], .014, st)
            box(s * .27, .02, .62, .05, .46, .03, '#c98d55', .01)
        box(0, .02, .40, .52, .46, .03, mat(c, .9), .01)
        o = box(0, 0, 0, .52, .03, .5, mat(c, .9), .01)
        o.location = (0, -.31, .72)
        o.rotation_euler = (D_(15), 0, 0)
    L = bauen(f)
    kopie(L, x, y, z, rot)
    weg(L)


KRAM = [o for o in bpy.data.objects if o not in KRAM0]
o_ = ORTE
klappstuhl('#d9527a', *IRMI, 0)                                              # Irmi, Blick ueber den See
KRAM1 = set(bpy.data.objects)
klappstuhl('#4f8fd0', *o_['mama'], 24)
# Quasts Tisch mit Liste, Stempel, Stoppuhr
x, y, z = o_['quasttisch']
box(x, y, z + .68, 1.05, .6, .04, mat('#d9b27a', .7, wood=True), .012)
for a in (-.44, .44):
    for b in (-.23, .23):
        box(x + a, y + b, z - .05, .045, .045, .74, '#8d99a6', .005)
for i in range(6):
    box(x - .28, y + .05, z + .72 + i * .028, .3, .22, .026, ('#3f6fb0', '#c9503c', '#3f7f5a')[i % 3], .004, i * 5 - 9)
box(x + .22, y - .05, z + .72, .3, .38, .012, '#fffdf2', .002, 8)
cyl(x + .1, y + .2, z + .72, .035, .1, '#7a4a2b', bevel=.01, seg=16)
# Schild am Weg
x, y = -4.6, -2.6
z = gz(x, y)
for s in (-.5, .5):
    box(x + s, y, z - .1, .07, .07, 1.5, POST, .01)
box(x, y - .02, z + .82, 1.35, .05, .72, mat('#f3e2b8', .8, noise=.06), .02)
box(x, y - .015, z + .78, 1.43, .045, .8, POST, .02)
text('SCHWEIGE-', x, y - .05, z + 1.36, .2, '#2f4f7a', extrude=.008)
text('ANGELN', x, y - .05, z + 1.17, .2, '#2f4f7a', extrude=.008)
text('Wer redet, fliegt raus', x, y - .05, z + .95, .095, '#c9503c', extrude=.006)
text('SCHWEIGE-', x, y + .035, z + 1.36, .2, '#2f4f7a', rot=(90, 0, 180), extrude=.03)
# Pelins Deckenstand
x, y, z = o_['decken']
box(x, y, z, 1.0, .55, .42, mat('#c98d55', wood=True), .02)
for i in range(5):
    box(x - .26, y, z + .42 + i * .075, .42, .42, .07, ('#ff9a5a', '#5fb0d8', '#ffd23e', '#c06bb0', '#6fc08a')[i], .03, i * 3)
box(x + .26, y - .02, z + .42, .36, .05, .34, mat('#fff6e0', .8), .01, -6)
text('DECKE 2 €', x + .26, y - .055, z + .66, .082, '#c9503c', rot=(90, 0, -6), extrude=.004)
text('je Stunde', x + .26, y - .055, z + .55, .07, '#2f2c55', rot=(90, 0, -6), extrude=.004)
KRAM += [o for o in bpy.data.objects if o not in KRAM1]
for o in bauen(bench, *o_['bank'][:2], 180):
    o.location.z += o_['bank'][2]
cyl(-8.2, -5.3, gz(-8.2, -5.3), .2, .7, mat('#2f7f78', .6), r2=.23, bevel=.02)
for o in bauen(lamp_post, -9.4, -4.9, 3.2):
    o.location.z += gz(-9.4, -4.9)
# Weg hinter dem Anglerufer
V, F = [], []
for i in range(81):
    x = -40 + i
    for q in (6.2, 7.7):
        y = am_ufer(x, q + .3 * math.sin(x * .3))
        V.append((x, y, gz(x, y) + .05))
netz(V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(80)], [mat('#d9bf92', .95, noise=.15, noise_scale=2)], None, True)

# ---------- Verleih gegenueber ----------
bretter(3.2, 26.5, 142.3, 144.2, False)
bretter(10.0, 12.0, 144.2, 149.2)
for x in (3.3, 8.9, 14.5, 20.1, 26.4):
    pfosten(x, 142.25, .42)
    pfosten(x, 144.25, .3)
box(15, 142.6, -.24, 23, .1, .17, DK, .02)
box(15, 143.9, -.24, 23, .1, .17, DK, .02)
bx, by, bz = o_['verleihbude']
box(bx, by + 1.1, bz - .4, 4.4, 2.2, .5, mat('#b7a28a', noise=.12), .03)
box(bx, by + 1.1, bz, 4.2, 2.1, 2.5, mat('#58b0c8', .8, noise=.06), .02)
for i in range(14):
    box(bx - 2.0 + i * .308, by + .035, bz + .05, .012, .02, 2.4, '#3f8fa8', 0)
box(bx - .5, by - .03, bz + .95, 2.3, .1, 1.05, mat('#e8dcc0', .8), .01)              # heruntergelassener Laden
for i in range(7):
    box(bx - .5, by - .09, bz + .98 + i * .145, 2.2, .03, .12, mat('#d9c79a', .8, noise=.08), .008)
box(bx - .5, by - .28, bz + .86, 2.6, .5, .07, mat('#c98d55', wood=True), .012)       # Tresen: hier liegt das Geld
box(bx + 1.4, by - .03, bz, .85, .08, 2.0, mat('#c9503c', .7), .012)
ball(bx + 1.12, by - .09, bz + 1.0, .035, mat('#ffd23e', .3, .6), sub=3)
box(bx - .5, by - .13, bz + 1.3, .74, .03, .36, '#fffdf2', .008, -4)
text('HEUTE ZU', bx - .5, by - .155, bz + 1.48, .15, '#c9503c', extrude=.006)
box(bx, by + .6, bz + 2.5, 4.9, 3.6, .12, mat('#f0b03a', .8, noise=.06), .03)
box(bx, by - .16, bz + 2.62, 3.5, .1, .62, mat('#fff3d2', .8), .04)
text('TRETBOOTE', bx, by - .23, bz + 2.93, .46, '#c9503c', extrude=.02)
for i in range(3):
    box(bx + 2.35, by + .4 + i * .5, bz + .75, .12, .38, .55, ('#ff8a3a', '#ffd23e', '#ff5d5d')[i], .05)
for o in bauen(lamp_post, 9.2, 148.7, 3.0):
    o.location.z += gz(9.2, 148.7)
for o in bauen(bench, -8.4, 151.2, 180):
    o.location.z += gz(-8.4, 151.2)
FARBE = [(1, 11.3), (4, 14.9), (3, 18.4), (6, 21.9), (2, 25.2)]
S0 = bauen(schwan, 3)
SN = {nr: bauen(schwan, nr) for nr, _ in FARBE}
for nr, x in FARBE:
    L = kopie([o for o in S0 if o.type != 'FONT'], 0, 0, 0) + kopie([o for o in SN[nr] if o.type == 'FONT'], 0, 0, 0)
    stellen(L, x, 141.0, 0, -90 + _f.uniform(-4, 4))
weg(S0)
for L in SN.values():
    weg(L)
# Dorf rechts und links hinter dem Verleih
for x, y, w, c, r, rot in ((44, 163, 6, '#f6dfb2', '#c65a3a', 0), (54, 158, 5.4, '#f3c4a0', '#a8503c', 0), (-30, 166, 6, '#cfe3d0', '#b0563a', 0), (-42, 160, 5.6, '#f6dfb2', '#c65a3a', 0), (34, 171, 6.2, '#e9d0e0', '#8f4f45', 0)):
    house(x, y, w, 5, 5, c, r, rot)
box(48.5, 172, 0, 3.6, 3.6, 13, mat('#f3e6cc', noise=.05), .05)
cyl(48.5, 172, 13, 2.8, 7, '#b0563a', r2=.03, seg=4, rot=(0, 0, 45), smooth=False)

# ---------- Himmel und Licht ----------
def wolke(x, y, z, s):
    m = mat('#ffffff', 1, emit=.45)
    for i in range(7):
        t = (i - 3) / 3
        o = ball(x + t * 1.9 * s, y, z + (1 - t * t) * .5 * s * _f.uniform(.6, 1.2), (.45 + .5 * (1 - t * t)) * s, m, scale=(1.15, .8, .75), lumpy=.08, sub=3)
        o.visible_shadow = False


for a, r, z, s in ((60, 260, 95, 13), (95, 290, 120, 11), (125, 265, 85, 12), (160, 280, 100, 12), (205, 270, 90, 13), (245, 290, 105, 12), (285, 270, 92, 12), (320, 280, 115, 13), (20, 270, 88, 12)):
    L = bauen(wolke, 0, 0, 0, s)
    for o in L:
        o.matrix_basis = Matrix.Translation((CX + r * math.cos(D_(a)), CY + r * math.sin(D_(a)), z)) @ Matrix.Rotation(D_(a + 90), 4, 'Z') @ o.matrix_basis
light_day(sun=(50, 0, 152), power=3.3, sky='#5fb4ee', sky2='#d6efff', ambient=.95, warm='#fff0d0')
KRAM = [o.name for o in KRAM if not any(o in L for L in HO + EI + RU + [KISTE])]
for L in BAUM + BUSCH + SCHILF + BL + HO + EI + RU + [KISTE]:
    weg(L)

# ---------- Ansichten ----------
STAND = {'leer': ((1.2, -6.5, 2.0), (.2, 20, .6), 28), 'ruhe': ((-9, -7.5, 2.2), (0, 12, .4), 28), 'verleih': ((2.5, 134.5, 1.5), (8, 143, .6), 28)}
for v in ('leer', 'ruhe', 'verleih', 'm0', 'm0r', 'm1', 'm2', 'm3', 'm4'):
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    for o in KRAM:
        bpy.data.objects[o].hide_render = v in ('ruhe', 'm0r')
    L = []
    A = {k: p for k, p in ORTE.items() if isinstance(p, list)}
    if v not in ('leer', 'ruhe'):
        x, y, z, kurs, nick, roll, kap = SCHWAN[v]
        L = stellen(bauen(schwan, 7, True, kap, v == 'm0r'), x, y, z, kurs, nick, roll)
        T = Matrix.Translation((x, y, WZ + z)) @ Matrix.Rotation(D_(kurs), 4, 'Z') @ Matrix.Rotation(D_(-nick), 4, 'Y') @ Matrix.Rotation(D_(roll), 4, 'X')
        A.update({'s_' + k: tuple(T @ Vector(p)) for k, p in IM_SCHWAN.items()})
    if v in STAND:
        camera(*STAND[v])
    else:
        q = T @ Vector((3.2, 3.0, 1.75))
        camera(q, T @ Vector((-.1, 0, .75)), 28)
    render('e2d_see', v, A)
    weg(L)
