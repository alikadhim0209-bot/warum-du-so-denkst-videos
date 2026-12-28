"""Der Busch in der Gasse neben dem Rathaus (Folge 13, "Ein Klo"): Einzelblaetter auf Zweigen statt glatter Kugeln.
Aufruf in sets/klomarkt.py: busch(((x, y, r), ...)). Groesse und Platz wie die frueheren Laubkugeln: Mitte (x, y, r * .85), Radius r."""
import random
import bpy, numpy as np
import bl
from bl import mat
from mathutils import Vector, noise as _mn

GRUEN = ('#3a7a33', '#559a3c', '#74b54a', '#9bcf60')                            # dunkel bis hell
KERN, INNEN, HOLZ = '#1f4220', '#2f6630', '#8a5c3a'


def _netz(V, k, m, name):
    """V (n * k, 3): lauter einzelne k-Ecke als ein Objekt."""
    V = np.asarray(V, 'f4').reshape(-1, 3); n = len(V) // k
    if not n:
        return
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
    me.loops.add(n * k); me.loops.foreach_set('vertex_index', np.arange(n * k, dtype='i4'))
    me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * k, k, dtype='i4'))
    me.update(calc_edges=True)
    return bl._link(bpy.data.objects.new(name, me), m)


def _zweige(L, m):
    """L = [([(x, y, z), ...], r unten, r oben), ...] als ein Objekt."""
    cu = bpy.data.curves.new('zweig', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 1; cu.use_fill_caps = True
    for P, r0, r1 in L:
        sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
        for i, p in enumerate(P):
            sp.points[i].co = (*p, 1); sp.points[i].radius = r0 + (r1 - r0) * i / (len(P) - 1)
    return bl._link(bpy.data.objects.new('zweig', cu), m)


def busch(K, blatt=.080, dichte=1.0, seed=11):
    """K = [(x, y, r), ...]"""
    for _ in range(3 * len(K)):                                               # die alten Kugeln zogen je 3 Zufallszahlen: alles danach auf dem Platz bleibt so gleich
        random.random()
    g = np.random.default_rng(seed); eins = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-9)
    C, R = np.array([(x, y, r * .85) for x, y, r in K]), np.array([r for *_, r in K])
    mitte = np.array([C[:, 0].mean(), C[:, 1].mean(), 0.])
    beule = lambda d, i: np.array([1 + .30 * _mn.noise(Vector(q) * 2.0 + Vector((7.3 * i + 3, 1.7, 5.1))) for q in d])
    innen = lambda P, i, k: np.any([np.linalg.norm(P - C[j], axis=1) < R[j] * k for j in range(len(K)) if j != i], axis=0)
    # dunkler Kern, damit nirgends die Wand durchscheint
    for i in range(len(K)):
        _kern(C[i], R[i] * .46)
    # Zweige: vom Boden faecherfoermig nach aussen, oben schauen ein paar Spitzen heraus
    Z, spitzen = [], []
    for q in range(26):
        i = q % len(K); a = q * 2.4 + g.uniform(-.2, .2); h = g.uniform(.05, .95); d = eins(np.array([np.cos(a) * np.sqrt(1 - h * h), np.sin(a) * np.sqrt(1 - h * h), h]))
        ende = C[i] + d * R[i] * (g.uniform(1.04, 1.17) if q % 2 else g.uniform(.86, .98)); fuss = mitte + np.array([np.cos(a) * .05, np.sin(a) * .05, 0]) * (1 + q % 3)
        P = [fuss + (ende - fuss) * t + np.array([0, 0, 1]) * (np.sin(t * 3.14) * -.05) + (g.normal(0, .012, 3) if 0 < t < 1 else 0) for t in np.linspace(0, 1, 7)]
        Z.append((P, .017, .005)); spitzen.append((P[-1], eins(P[-1] - P[-2])))
        for s in (3, 4, 5):                                                     # Seitentriebe
            e = P[s] + eins(eins(P[s + 1] - P[s]) + g.normal(0, .6, 3)) * R[i] * g.uniform(.28, .45); Z.append(([P[s], (P[s] + e) / 2 + g.normal(0, .008, 3), e], .008, .004))
    Z = [z for z in Z if min(p[2] for p in z[0][1:]) > .01]
    _zweige(Z, mat(HOLZ, .85))
    # Blaetter in einer lockeren Schale
    PP, NN = [], []
    for i in range(len(K)):
        n = int(5200 * dichte * R[i] ** 2 / .0785 * .33); d = eins(g.normal(0, 1, (n, 3))); t = .97 - np.abs(g.normal(0, .12, n)); P = C[i] + d * (R[i] * beule(d, i) * t)[:, None]
        w = ~innen(P, i, .86) & (P[:, 2] > .025); PP.append(P[w]); NN.append(d[w])
    P, N = np.concatenate(PP), np.concatenate(NN)
    # kleine Loecher im Laub, unten mehr: dort sieht man die Zweige
    L = np.concatenate([P[P[:, 2] < .24][g.integers(0, (P[:, 2] < .24).sum(), 14)], P[g.integers(0, len(P), 12)]]); lr = np.where(np.arange(len(L)) < 14, .086, .050); w = np.ones(len(P), bool)
    for q, r in zip(L, lr):
        w &= np.linalg.norm(P - q, axis=1) > r
    w &= g.uniform(0, 1, len(P)) < np.clip(.55 + P[:, 2] * 2.4, 0, 1)
    P, N = P[w], N[w]
    for p, d in spitzen:                                                        # Blaetter an den Triebspitzen
        q = p - d * g.uniform(0, .07, (7, 1)) + g.normal(0, .006, (7, 3)); P = np.concatenate([P, q]); N = np.concatenate([N, eins(d + g.normal(0, .7, (7, 3)))])
    m = len(P)                                                                  # ab hier: dunkle Blaetter innen, dicht und ohne Loecher
    for i in range(len(K)):
        q = int(3000 * dichte * R[i] ** 2 / .0785 * .33); d = eins(g.normal(0, 1, (q, 3))); p = C[i] + d * (R[i] * g.uniform(.56, .74, q))[:, None]; w = ~innen(p, i, .6) & (p[:, 2] > .02); P = np.concatenate([P, p[w]]); N = np.concatenate([N, d[w]])
    n = len(P); oben = np.array([0, 0, 1.])
    A = eins(N * np.where(np.arange(n) < m, .55, .05)[:, None] + oben * .25 + g.normal(0, .62, (n, 3)))                   # Blattachse: nach aussen, etwas nach oben
    F = N + oben * .55 + g.normal(0, .38, (n, 3)); F = eins(F - A * (F * A).sum(1, keepdims=True)); Q = np.cross(A, F)   # Flaeche schaut nach aussen
    s = blatt * g.uniform(.62, 1.18, (n, 1)); hoch = F * s
    # jede Blatthaelfte: zwei Vierecke zwischen Mittelrippe und rundem Rand, Raender leicht hochgeklappt
    U = (0., .16, .40, .68, 1.); Bb = (0., .17, .27, .22, 0.)
    rippe = lambda j: P + A * s * U[j] - hoch * .10 * U[j] ** 2
    rand = lambda j, v: rippe(j) + Q * s * v * Bb[j] + hoch * .30 * Bb[j]
    V = []
    for v in (1, -1):
        for L_ in ((rippe(0), rand(1, v), rand(2, v), rippe(2)), (rippe(2), rand(2, v), rand(3, v), rippe(4))):
            V += L_ if v > 0 else L_[::-1]
    V = np.stack(V, 1)
    V[:, :, 2] = np.maximum(V[:, :, 2], .012)
    ton = np.clip(P[:, 2] / .55 * 2.5 + .05 + g.normal(0, .75, n) + np.where((N * F).sum(1) > .8, .15, 0), 0, 3.49).astype(int)      # unten dunkler, oben heller
    ton[m:] = 4
    for j, c in enumerate((*GRUEN, INNEN)):
        _netz(V[ton == j], 4, mat(c, .62), 'laub')
    return n


def _kern(c, r):
    import bmesh
    me = bpy.data.meshes.new('kern'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('kern', me); o.location = tuple(c); return bl._link(o, mat(KERN, 1))
