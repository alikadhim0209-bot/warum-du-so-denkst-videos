"""Tretboot-Schwan Nummer 7 (Folge 2) als echtes 3D-Modell. Bug/Hals bei +x, Wasserlinie z = 0. Von seetag.py und schwanbilder.py benutzt."""
from bl import *


def _loft(R, m, zu=(False, False)):
    """Ringe gleicher Punktzahl verbinden."""
    V, F, n = [], [], len(R[0])
    for r in R:
        V += r
    for j in range(len(R) - 1):
        for i in range(n):
            F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    if zu[0]:
        F.append(tuple(range(n))[::-1])
    if zu[1]:
        F.append(tuple((len(R) - 1) * n + i for i in range(n)))
    me = bpy.data.meshes.new('l'); me.from_pydata(V, [], F); me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = len(p.vertices) == 4
    o = bpy.data.objects.new('l', me); bpy.context.scene.collection.objects.link(o)
    return o


def _oval(a, b, z, e=2.4, n=64, heck=0., bug=0., x=0.):
    r = []
    for i in range(n):
        t = i / n * 2 * math.pi
        c, s = math.cos(t), math.sin(t)
        px, py = a * abs(c) ** (2 / e) * (1 if c > 0 else -1), b * abs(s) ** (2 / e) * (1 if s > 0 else -1)
        h = max(0, -px / a) ** 3 * heck + max(0, px / a) ** 3 * bug
        r.append((x + px * (1 + h * .12), py * (1 - max(0, -px / a) ** 4 * .35 - max(0, px / a) ** 4 * .25), z + h))
    return r


def schwan(loch=False, pedal=True):
    w, w2 = mat('#f4f1ea', .5), mat('#dfe3ea', .55)
    rot, holz = mat('#e8453c', .5), mat('#c98746', .6, wood=True)
    # Rumpf aussen, Rand, innen
    _loft([_oval(.95, .42, -.3), _oval(1.25, .62, -.16), _oval(1.38, .74, .05, heck=.04), _oval(1.42, .79, .28, heck=.16, bug=.05), _oval(1.4, .77, .42, heck=.34, bug=.1),
           _oval(1.36, .74, .47, heck=.4, bug=.12), _oval(1.28, .67, .47, heck=.38, bug=.12), _oval(1.2, .6, .38, heck=.2, bug=.05)], w, (True, False))
    _loft([_oval(1.2, .6, .38, heck=.2, bug=.05), _oval(1.16, .57, .1), _oval(1.1, .53, -.08)], mat('#bfe3ee', .6), (False, False))
    # Boden, wenn gewuenscht mit Loch
    fb = mat('#a9d3e2', .6)
    if loch:
        r = [(.18 + .15 * math.cos(i / 64 * 2 * math.pi) * (1 + .22 * math.sin(i * 2.7)), .17 + .13 * math.sin(i / 64 * 2 * math.pi) * (1 + .22 * math.sin(i * 1.9)), -.075) for i in range(64)]
        _loft([_oval(1.12, .55, -.075), r, [(p[0], p[1], -.12) for p in r]], fb)
        _loft([[(.18 + .2 * math.cos(i / 64 * 6.2832), .17 + .18 * math.sin(i / 64 * 6.2832), -.115) for i in range(64)]] * 2, mat('#2f8fb0', .1), (True, True))
    else:
        o = _loft([_oval(1.12, .55, -.08), _oval(1.1, .53, -.075)], fb, (False, True))
    for x in (-.5, .55, .85):
        box(x, 0, -.07, .035, .95, .02, mat('#8fc3d6', .6), .006)
    # Baenke, einander gegenueber
    for s in (-1, 1):
        box(s * .82, 0, -.06, .42, .98, .34, mat('#d9ecf2', .6), .04)
        box(s * .81, 0, .28, .46, 1.0, .08, rot, .035)
        for q in (-.24, .24):
            box(s * .81, q, .355, .36, .4, .025, mat('#f2675c', .7), .012)
    # Pedale (zwischen den Baenken)
    if pedal:
        tube([(.1, -.34, .12), (.1, .34, .12)], .022, mat('#8d95a8', .3, .7))
        cyl(.1, 0, .12, .1, .06, mat('#5a6076', .4, .5), rot=(90, 0, 0), bevel=.01)
        for s in (-1, 1):
            q = s * .2
            tube([(.1, q, .12), (.1 + s * .11, q, .12 + s * .06)], .016, mat('#8d95a8', .3, .7))
            if not (loch and s == 1):
                box(.1 + s * .11, q, .1 + s * .06, .13, .15, .035, mat('#ffc23e', .6), .012)
    # Fluegel aus drei Federlagen
    for s in (-1, 1):
        for j, (l, h, z, x) in enumerate(((.98, .34, .24, -.1), (.78, .27, .38, -.06), (.55, .2, .5, .02))):
            for i in range(5):
                u = i / 4
                b = ball(x - l * (u - .5) * .95 - .12 * j, s * (.8 + .035 * (3 - j)), z + u * .1 - .02 * i * (1 - u), .2, w if (i + j) % 2 else w2, scale=(1.35 - .12 * j, .3, .82 - .08 * i * .6 - .12 * j), sub=3)
                b.rotation_euler = (s * .12, .3 + u * .25, 0)
        # Nummer im roten Kreis
        c = cyl(.42, s * .845, .28, .2, .05, rot, rot=(90, 0, 0), bevel=.01); c.location = (.62, s * .965, .27)
        c = cyl(.42, s * .9, .28, .165, .02, mat('#ffffff', .5), rot=(90, 0, 0)); c.location = (.62, s * .985, .27)
        text('7', .62, s * 1.0, .27, .3, mat('#26315e', .6), rot=(90, 0, 0 if s < 0 else 180), extrude=.006)
    # Schwanz
    for i, (y, h) in enumerate(((-.2, .3), (0, .42), (.2, .3))):
        b = ball(-1.42, y, .72 + h * .2, .2, w if i == 1 else w2, scale=(.55, .75, 1.5), sub=3); b.rotation_euler = (y * -1.2, -.6, 0)
    # Hals: S-Bogen
    P = [(1.12, .3), (1.34, .52), (1.44, .82), (1.36, 1.15), (1.2, 1.42), (1.16, 1.68), (1.28, 1.88), (1.44, 1.94)]
    rr = [.34, .27, .205, .175, .16, .155, .16, .165]
    R = []
    N = 40
    for k in range(N + 1):
        t = k / N * (len(P) - 1); i = min(int(t), len(P) - 2); f = t - i
        p = [P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]]
        q = [.5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * f + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * f * f + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * f ** 3) for d in (0, 1)]
        R.append((q, rr[i] + (rr[i + 1] - rr[i]) * f))
    L = []
    for k, (q, r) in enumerate(R):
        a, b = R[max(0, k - 1)][0], R[min(N, k + 1)][0]
        d = math.hypot(b[0] - a[0], b[1] - a[1]); nx, nz = -(b[1] - a[1]) / d, (b[0] - a[0]) / d
        L.append([(q[0] + nx * r * math.cos(u), r * math.sin(u), q[1] + nz * r * math.cos(u)) for u in [i / 28 * 2 * math.pi for i in range(28)]])
    _loft(L, w, (True, True))
    # Kopf, Schnabel, Augen (halb geschlossen)
    hx, hz = 1.46, 1.97
    ball(hx, 0, hz, .23, w, scale=(1.12, .95, .95))
    o = ball(hx + .33, 0, hz - .06, .15, mat('#ff9a2e', .45), scale=(1.55, .8, .5)); o.rotation_euler = (0, .22, 0)
    ball(hx + .2, 0, hz - .01, .12, mat('#2b2a44', .5), scale=(.85, 1.05, .75)); ball(hx + .26, 0, hz + .07, .07, mat('#2b2a44', .5))
    for s in (-1, 1):
        ball(hx + .09, s * .185, hz + .07, .062, mat('#ffffff', .3), scale=(1, .5, 1)); ball(hx + .115, s * .212, hz + .055, .034, mat('#26224a', .2), scale=(1, .5, 1))
        b = ball(hx + .085, s * .19, hz + .1, .068, w2, scale=(1, .62, .62)); b.rotation_euler = (0, -.1, 0)
        ball(hx + .02, s * .2, hz - .06, .05, mat('#ffb3b8', .8), scale=(1, .4, .8))
