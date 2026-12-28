"""Folge 5: Winter-Baukasten fuer die Kulissen e5_klasse, e5_markt, e5_schulhof, e5_wohnzimmer, e5_bushalt (keine eigene Kulisse).
Benutzung im Set:  from bl import *; import bl; from e5_winter import *
Zustand (Licht, Schnee, Kaputtes) = erster Buchstabe der verlangten Fahrt; ohne --fahrt aus der Umgebung ZU, sonst der erste erlaubte."""
import os, sys, math, random
import bpy, bmesh
import bl
from bl import mat, M, rgb, box, cyl, ball, tube, text, prism, ROOT
from mathutils import Vector, Matrix, noise as mn


def zustand(erlaubt):
    if '--fahrt' in sys.argv:
        z = sys.argv[sys.argv.index('--fahrt') + 1]
        if z == 'alle':
            sys.exit('Zustaende ' + ' '.join(erlaubt) + ': Fahrten mit gleichem Anfangsbuchstaben einzeln verlangen, nicht "alle".')
        b = set(q[0] for q in z.split(','))
        if len(b) > 1 or not b <= set(erlaubt):
            sys.exit('Nur Fahrten mit gleichem Anfangsbuchstaben in einem Aufruf (erlaubt: %s), verlangt: %s' % (' '.join(erlaubt), z))
        return b.pop()
    return os.environ.get('ZU', erlaubt[0])


def quelle(name, bis=None, tausch=()):
    """Quelltext einer vorhandenen Kulisse bis zur Marke 'bis', mit Ersetzungen (alt, neu). Alt muss vorkommen."""
    s = open(os.path.join(ROOT, 'sets', name + '.py')).read()
    if bis:
        assert bis in s, 'Marke fehlt: ' + bis
        s = s[:s.index(bis)]
    for a, b in tausch:
        assert a in s, 'Stelle fehlt: ' + a[:70]
        s = s.replace(a, b)
    return compile(s, name + '.py', 'exec')


# ---------- Objekte finden, stellen ----------
def grenzen(o):
    P = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return [(min(p[i] for p in P), max(p[i] for p in P)) for i in range(3)]


def drin(x0, x1, y0, y1, z0, z1):
    """alle Koerper, die GANZ in diesem Quader liegen"""
    bpy.context.view_layer.update()
    R = []
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE', 'FONT'):
            g = grenzen(o)
            if g[0][0] >= x0 and g[0][1] <= x1 and g[1][0] >= y0 and g[1][1] <= y1 and g[2][0] >= z0 and g[2][1] <= z1:
                R.append(o)
    return R


def fort(*Q):
    """fort(x0, x1, y0, y1, z0, z1) oder fort(objektliste): entfernen"""
    for o in (drin(*Q) if len(Q) == 6 else Q[0]):
        bpy.data.objects.remove(o)


def neu(f, *a, **k):
    """f ausfuehren, die dabei entstandenen Objekte zurueckgeben"""
    alt = set(o.name for o in bpy.data.objects)
    f(*a, **k)
    return [o for o in bpy.data.objects if o.name not in alt]


def stelle(f, x=0, y=0, z=0, rot=0, s=1.0, kipp=None):
    """f() baut im Ursprung; danach gemeinsam (kippen um x,y,z) drehen und schieben."""
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z')
    if kipp:
        for a, w in zip('XYZ', kipp):
            T = T @ Matrix.Rotation(math.radians(w), 4, a)
    T = T @ Matrix.Scale(s, 4)
    L = neu(f)
    for o in L:
        o.matrix_basis = T @ o.matrix_basis
    return L


def geist(*L):
    """nur fuer die Kamera da: wirft keinen Schatten, aendert das Licht nicht"""
    for o in L:
        for q in (o if isinstance(o, (list, tuple)) else [o]):
            q.visible_shadow = q.visible_diffuse = q.visible_glossy = False
    return L[0] if len(L) == 1 else L


# ---------- Schnee ----------
SCHNEE = ['#eaf0ff']


def schnee(c=None):
    return mat(c or SCHNEE[0], rough=.95, noise=.06, noise_scale=1.3, bump=.12)


def _netz(V, F, m, glatt=True):
    me = bpy.data.meshes.new('n')
    me.from_pydata(V, [], F)
    ob = bpy.data.objects.new('n', me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(M(m))
    if glatt:
        for p in me.polygons:
            p.use_smooth = True
    return ob


def feld(x0, y0, x1, y1, hoehe, res=.12, m=None):
    """Schneeflaeche als Gitter, hoehe(x, y) -> z"""
    nx, ny = max(2, int((x1 - x0) / res)), max(2, int((y1 - y0) / res))
    V = [(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    V = [(x, y, hoehe(x, y)) for x, y in V]
    F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    return _netz(V, F, m or schnee())


def rausch(x, y, s=.8, k=2.2):
    return mn.noise(Vector((x * s, y * s, k)))


def buckel(amp=.05, k=2.2):
    return lambda x, y: amp * rausch(x, y, .8, k) + amp * .5 * rausch(x, y, 2.6, k + 5)


def decke(x0, y0, x1, y1, z, h=.08, rot=0, frei=None, rand=.1, m=None, res=None, ueber=.02):
    """Schneehaube auf einer ebenen Flaeche (Tisch, Dach, Bank): weiche Kante, wellig. frei(x, y) -> 0..1 nimmt Schnee weg (lokale Masse um die Mitte)."""
    w, d = x1 - x0 + 2 * ueber, y1 - y0 + 2 * ueber
    r = res or max(.02, min(.07, min(w, d) / 14))
    nx, ny = max(6, int(w / r)), max(5, int(d / r))
    off = random.random() * 60
    V, F = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = -w / 2 + w * i / nx, -d / 2 + d * j / ny
            e = max(0, min(1, min(w / 2 - abs(x), d / 2 - abs(y)) / rand))
            q = h * (1 - (1 - e) ** 2) ** .5 * (1 + .35 * mn.noise(Vector((x * 3.1, y * 3.1, off))))
            if frei:
                q *= 1 - max(0, min(1, frei(x, y)))
            wx = .02 * mn.noise(Vector((x * 7, y * 7, off + 9))) if e < .05 else 0
            R = min(rand * 1.3, w * .3, d * .3)                    # Ecken rund
            a, b = abs(x) - (w / 2 - R), abs(y) - (d / 2 - R)
            if a > 0 and b > 0:
                k = max(a, b) / math.hypot(a, b)
                x, y = math.copysign(w / 2 - R + a * k, x), math.copysign(d / 2 - R + b * k, y)
            V.append((x + wx, y + wx, q if q > .004 else -.006))
    F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    o = _netz(V, F, m or schnee())
    o.location = ((x0 + x1) / 2, (y0 + y1) / 2, z)
    o.rotation_euler = (0, 0, math.radians(rot))
    return o


def haufen(x, y, z, rx, ry, rz, lumpy=.18, sub=4):
    return ball(x, y, z, 1, schnee(), scale=(rx, ry, rz), lumpy=lumpy, sub=sub)


def wulst(x1, y1, x2, y2, z, r=.09):
    """weicher Schneestreifen auf Kanten"""
    d = math.hypot(x2 - x1, y2 - y1)
    n = max(8, int(d / .06))
    a = math.atan2(y2 - y1, x2 - x1)
    off = random.random() * 40
    V, F = [], []
    for i in range(n + 1):
        t = i / n
        e = max(.05, 1 - (1 - min(1, min(t, 1 - t) * d / (r * 1.6))) ** 2) ** .5
        q = r * e * (1 + .4 * mn.noise(Vector((t * d * 2.4, off, 0))))
        cx, cy = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
        for k in range(12):
            b = k / 12 * 2 * math.pi
            V.append((cx - math.sin(a) * math.cos(b) * q * 1.15, cy + math.cos(a) * math.cos(b) * q * 1.15, z + math.sin(b) * q * (.9 if math.sin(b) > 0 else .25)))
    for i in range(n):
        for k in range(12):
            F.append((i * 12 + k, i * 12 + (k + 1) % 12, (i + 1) * 12 + (k + 1) % 12, (i + 1) * 12 + k))
    F += [tuple(range(12)), tuple(n * 12 + k for k in range(11, -1, -1))]
    return _netz(V, F, schnee())


def zapfen(x1, y1, x2, y2, z, n, l=(.08, .3), r=.022, c='#d3eaff'):
    """Eiszapfen an einer Kante"""
    for i in range(n):
        t = (i + random.random()) / n
        L = random.uniform(*l)
        q = r * (.7 + L / l[1] * .5)
        cyl(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z - L, .003, L, mat(c, .12, emit=.12), r2=q, seg=9)


# ---------- Baeume, Haeuser ----------
def tanne(x, y, h=3.2, s=1.0, c='#2f7d56', z=0):
    """verschneite Tanne aus Kegelstufen"""
    cyl(x, y, z, .12 * s, .5, mat('#6b4327', noise=.3))
    n = 5
    for i in range(n):
        k = i / n
        r, zz, hh = (1 - k * .82) * h * .3 * s, z + .35 + k * h * .8, h * .34
        for sn in (0, 1):
            seg, rings, ph = 28, 6, i * 1.3
            V, F = [], []
            for j in range(rings + 1):
                t = j / rings
                t = .3 + t * .7 if sn else t
                for q in range(seg):
                    a = q / seg * 2 * math.pi
                    rad = r * (1 - t) ** .85 * (1 + .11 * math.sin(a * 9 + ph) * (1 - t)) + .01
                    zp = zz + hh * t + .05 * math.sin(a * 9 + ph) * (1 - t)
                    if sn:
                        rad, zp = rad * 1.05 + .02 * (j > 0), zp + .035 + (.06 * math.sin(a * 5 + ph * 2) if j == 0 else 0)
                    V.append((x + math.cos(a) * rad, y + math.sin(a) * rad, zp))
            F = [(j * seg + q, j * seg + (q + 1) % seg, (j + 1) * seg + (q + 1) % seg, (j + 1) * seg + q) for j in range(rings) for q in range(seg)]
            F += [tuple(range(seg - 1, -1, -1)), tuple(rings * seg + q for q in range(seg))]
            _netz(V, F, schnee() if sn else mat(c, .9, noise=.3, noise_scale=6))


def rohr(P, r0, r1, m, seg=9):
    """Ast: Schlauch durch Punkte, Radius von r0 nach r1"""
    P = [Vector(p) for p in P]
    n = len(P)
    V, F = [], []
    for i, p in enumerate(P):
        d = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized()
        u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized()
        v = d.cross(u)
        r = r0 + (r1 - r0) * i / (n - 1)
        for k in range(seg):
            a = k / seg * 2 * math.pi
            V.append(tuple(p + (u * math.cos(a) + v * math.sin(a)) * r))
    F = [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for i in range(n - 1) for k in range(seg)]
    F += [tuple(range(seg - 1, -1, -1)), tuple((n - 1) * seg + k for k in range(seg))]
    return _netz(V, F, m)


def kahl(x, y, h=5.0, s=1.0, c='#7a553c', z=0, seed=0, snow=True):
    """kahler Baum mit Schnee auf den Aesten"""
    R = random.Random(seed * 77 + 3)
    m = mat(c, .9, noise=.3, noise_scale=6)

    def ast(p, d, L, r, tiefe):
        P = [p]
        for i in range(4):
            d = (d + Vector((R.uniform(-.16, .16), R.uniform(-.16, .16), .1))).normalized()
            P.append(P[-1] + d * L / 4)
        rohr(P, r, r * .5, m, 8)
        if snow and abs(d.z) < .93:
            rohr([q + Vector((0, 0, r * .75)) for q in P], r * .85, r * .5, schnee(), 7)
        if tiefe:
            for i in range(3):
                q = P[2 + i % 3]
                a = R.uniform(0, 6.28)
                ast(q, (d * .75 + Vector((math.cos(a), math.sin(a), .25)) * .8).normalized(), L * R.uniform(.5, .68), r * .52, tiefe - 1)
    rohr([(x, y, z - .1), (x + .03, y, z + h * .2), (x - .02, y, z + h * .42)], .17 * s, .12 * s, m, 12)
    for i in range(6):
        a = i / 6 * 6.28 + R.uniform(-.3, .3)
        ast(Vector((x - .02, y, z + h * R.uniform(.3, .42))), Vector((math.cos(a), math.sin(a), R.uniform(.7, 1.2))).normalized(), h * R.uniform(.34, .46), .075 * s, 2)
    ast(Vector((x - .02, y, z + h * .4)), Vector((0, 0, 1)), h * .5, .09 * s, 2)


def dachschnee(x, y, w, d, h, rot=0, dick=.24, wulst_=True):
    """Schnee auf dem Satteldach von bl.house (gleiche Masse wie dort)"""
    a = math.radians(rot)
    rh = w * .34
    sl = math.hypot(w / 2 + .45, rh * (w / 2 + .45) / (w / 2))
    ang = math.atan2(rh, w / 2)
    for s in (-1, 1):
        cx, cz = s * (w / 2 + .45) / 2, h + rh - rh * (w / 2 + .45) / 2 / (w / 2) + .08
        cx, cz = cx + s * math.sin(ang) * (.08 + dick / 2) - s * .06 * math.cos(ang), cz + math.cos(ang) * (.08 + dick / 2) + .06 * math.sin(ang)
        o = box(0, 0, 0, sl - .08, d + .66, dick, schnee(), .1)
        o.location = (x + cx * math.cos(a), y + cx * math.sin(a), cz)
        o.rotation_euler = (0, s * ang, a)


def winterhaus(x, y, w=6, d=5, h=5.2, wall='#f6dfb2', roof='#c65a3a', rot=0, floors=2, cols=3, lit=0, **k):
    bl.house(x, y, w, d, h, wall, roof, rot, floors, cols, lit=lit, **k)
    dachschnee(x, y, w, d, h, rot)


# ---------- Fahrten ----------
def fahrten(name, liste):
    """liste: {id: (pos, [pos2], ziel, linse, extra)}: rechnet, was mit --fahrt verlangt ist"""
    fin = '--final' in sys.argv
    for id, a in liste.items():
        S, extra = a[0], (a[1] if len(a) > 1 else {})
        bl.fahrt(name, id, [dict(pos=p, ziel=z, linse=l) for p, z, l in S], **{'flicken': 4 if fin else 0, 'samples': 6 if fin else 3, **extra})
