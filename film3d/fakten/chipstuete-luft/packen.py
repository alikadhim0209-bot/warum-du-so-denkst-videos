"""Bullet settles crisps in the bag. python3 packen.py <job>: -> cache/.../_sim/pack_<job>.npz  T = [n, 8] (variant, x, y, z, quaternion); film.py calls it when the file is missing."""
import sys, os; HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.dirname(HIER), HIER]
import kern, math, random, numpy as np
sys.path.insert(0, HIER)
def welt():
    import bpy; s = bpy.context.scene; bpy.ops.rigidbody.world_add(); w = s.rigidbody_world; w.collection = bpy.data.collections.new('rb'); w.substeps_per_frame = 14; w.solver_iterations = 25; w.point_cache.frame_end = 900; s.gravity = (0, 0, -9.8); return w
def starr(o, typ='PASSIVE', form='MESH', **k):
    import bpy; bpy.context.scene.rigidbody_world.collection.objects.link(o); r = o.rigid_body; r.type = typ; r.collision_shape = form; r.friction = k.get('reib', .45); r.restitution = k.get('hopp', .05); r.use_margin = True; r.collision_margin = k.get('rand', .004); r.linear_damping = .15; r.angular_damping = .3
    if 'masse' in k: r.mass = k['masse']
    return r
def netz(v, f, name='w'): return kern._mesh(name, v, f, None, False)
def gitter(X, zu=False):
    nv, n = X.shape[:2]; g = np.arange(nv*n).reshape(nv, n); r = np.roll(g, -1, 1) if zu else g[:, 1:]; a = g if zu else g[:, :-1]; return netz(X.reshape(-1, 3), np.stack([a[:-1], r[:-1], r[1:], a[1:]], -1).reshape(-1, 4))
def trichter(X, z0=1.45, hoch=14.):
    """rows below z0, then straight up"""
    k = max(3, int((X[..., 2].mean(1) < z0).sum())); Y = X[:k:4].copy(); e = Y[-1:].copy(); e[..., 2] = hoch; m = e.copy(); m[..., 2] = z0+.3; return np.concatenate([Y, m, e])
def holen(O): return np.array([[o['art'], *o.matrix_world.translation, *o.matrix_world.to_quaternion()] for o in O])
def fallen(n, platz, seed, frames=230, r=.94, schritt=.16, z0=1.8, je=2, saettigung=None):
    import bpy, film; from mathutils import Euler; g = random.Random(seed); N = [film.chipnetz(11+i, nr=8, nw=20) for i in range(film.SORTEN)]; O = []; s = bpy.context.scene
    for i in range(n):
        o = bpy.data.objects.new(f'c{i}', N[i % film.SORTEN]); s.collection.objects.link(o); o['art'] = i % film.SORTEN; o.location = platz(g, i)+(z0+schritt*(i//je),) if True else 0; o.rotation_euler = (g.uniform(0, 6), g.uniform(0, 6), g.uniform(0, 6)); O.append(o); starr(o, 'ACTIVE', 'CONVEX_HULL', masse=.02)
    for f in range(1, frames+1): s.frame_set(f)
    bpy.context.view_layer.update(); return O
def job(name):
    import bpy, film, folie as F; kern.reset(); welt()
    if name in ('vorn', 'ganz', 'profil', 'gross'):
        X = film.steht('zu').astype('f8'); nu = X.shape[1]; h, q = nu//2, nu//4
        if name == 'vorn': starr(gitter(trichter(X[:, list(range(h, nu, 4))+[0]]))); w = netz([(-3, .0, -1), (3, .0, -1), (3, .0, 15), (-3, .0, 15)], [(0, 1, 2, 3)]); starr(w); O = fallen(38, lambda g, i: (g.uniform(-.45, .45), .3), 3)
        if name == 'ganz': starr(gitter(trichter(X[:, ::4]), True)); O = fallen(60, lambda g, i: (g.uniform(-.5, .5), g.uniform(-.15, .15)), 5)
        if name == 'profil': starr(gitter(trichter(X[:, q:3*q+1:4]))); w = netz([(0, -3, -1), (0, 3, -1), (0, 3, 15), (0, -3, 15)], [(0, 1, 2, 3)]); starr(w); O = fallen(30, lambda g, i: (g.uniform(.28, .6), g.uniform(-.12, .12)), 7)
    if name == 'liegt':
        X = film.liegt_prall()[0].astype('f8'); nu = X.shape[1]; q = nu//4; Y = X[::4, q:3*q+1:4]; starr(gitter(Y)); w = netz([(-3, 0, -1), (3, 0, -1), (3, 0, 15), (-3, 0, 15)], [(0, 1, 2, 3)]); starr(w)
        for x in (-1.15, 1.15): starr(netz([(x, -1, -1), (x, 3, -1), (x, 3, 3), (x, -1, 3)], [(0, 1, 2, 3)]))
        O = fallen(40, lambda g, i: (-.9+.225*(i % 9), .28+.32*(i//9 % 2)), 9, z0=.14, schritt=.12, je=18, frames=120)
    if name == 'waage':                                    # crisps pour onto the pan: whole path is kept
        bpy.context.scene.gravity = (0, 0, -34); starr(kern.dreh(film.TELLER, None, 64), 'PASSIVE', 'MESH', reib=.8); g = random.Random(4); N = [film.chipnetz(11+i, nr=8, nw=20) for i in range(film.SORTEN)]; O = []; from mathutils import Euler
        for i in range(48):
            o = bpy.data.objects.new(f'c{i}', N[i % film.SORTEN]); bpy.context.scene.collection.objects.link(o); o['art'] = i % film.SORTEN; o.location = (g.uniform(-.28, .28), g.uniform(-.25, .25), 1.1+.155*i); o.rotation_euler = [g.uniform(0, 6) for _ in range(3)]; O.append(o); starr(o, 'ACTIVE', 'CONVEX_HULL', masse=.02, reib=.75)
        Z = []
        for f in range(1, 80): bpy.context.scene.frame_set(f); Z.append(holen(O))
        np.savez(F.C+'/pack_waage.npz', T=np.array(Z)); print('waage MASS', np.array(Z)[-1][:, 3].round(1)); return
    T = holen(O); np.savez(F.C+f'/pack_{name}.npz', T=T); print(name, 'MASS z', np.percentile(T[:, 3], [0, 50, 90, 100]).round(2), 'x', T[:, 1].min().round(2), T[:, 1].max().round(2), 'y', T[:, 2].min().round(2), T[:, 2].max().round(2))
if __name__ == '__main__': job(sys.argv[1])
