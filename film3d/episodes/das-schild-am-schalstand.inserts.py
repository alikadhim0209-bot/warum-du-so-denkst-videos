"""Own close-ups of this film: notes stay inside the tin, the pen writes.  From film3d/:  python3 episodes/das-schild-am-schalstand.inserts.py [s2 s15 s9 ..] [w=720] [spp=28] [out=dir] [film=1 [nur=0,12]]"""
import sys, os, math, json, time
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_regie as Q, props_dinge as D, inserts
SL = 'das-schild-am-schalstand'
def dose(id):
    alt = Q.R[SL+'/'+id]
    def f(S, d):
        """no corner of a banknote goes through the wall of the tin"""
        alt(S, d); o = next(q for q in bpy.data.objects if q.get('prop') == 'blechdose'); m = o.data; r, h = o['r'], o['h']; g = {i for i, q in enumerate(m.materials) if q and q.name.startswith('p_img')}
        v = np.array(sorted({a for q in m.polygons if q.material_index in g for a in q.vertices})); c = p.bounds(o).copy(); z0 = h*.5; q = c[v]; z = q[:, 2]+z0; q[:, 2] = np.maximum(z, .008)-z0
        rr = np.hypot(q[:, 0], q[:, 1]); mx = r-.0045+np.clip(z-h-.002, 0, 1)*1.2; k = np.minimum(1, mx/np.maximum(rr, 1e-6)); q[:, :2] *= k[:, None]; print('notes', len(v), 'inside again', int((k < 1).sum())); c[v] = q; m.vertices.foreach_set('co', c.ravel()); m.update()
    return f
# ---------------------------------------------------------------- writing
TIP = Vector((-.035, .045, .0055)); B0, H0 = .0017, .024
def schrift():
    """strokes in line units (x to the right, y up, 1 = height of a digit): 30 Winter"""
    t = lambda a, b, n=16: np.linspace(math.radians(a), math.radians(b), n); el = lambda x, y, rx, ry, a, b, n=16: np.c_[x+rx*np.cos(t(a, b, n)), y+ry*np.sin(t(a, b, n))]; L = lambda *P: np.concatenate([np.linspace(a, b, 8) for a, b in zip(P[:-1], P[1:])])
    drei = np.r_[el(.26, .76, .24, .24, 150, -80), el(.24, .27, .29, .27, 85, -150)]; null = el(.98, .5, .28, .5, 100, 460, 30)
    w = L((1.75, 1.), (1.98, .02), (2.22, .78), (2.46, .02), (2.72, 1.)); rest = np.r_[L((2.95, .5), (2.95, .04)), el(3.05, .10, .10, .10, 180, 330, 8), L((3.24, .52), (3.24, .02)), el(3.40, .32, .16, .18, 180, 0, 12), L((3.56, .3), (3.58, .04), (3.72, .12), (3.90, .95), (3.90, .10)), el(4.0, .10, .10, .10, 180, 340, 8)]
    rest[:, 0] = 2.98+(rest[:, 0]-2.95)*1.35; return [drei, null, w, rest]
def bahn():
    """points of the tip in metres and pen down / up for each; the pen flies between the strokes"""
    P, U = [], []
    for i, q in enumerate(schrift()):
        q = q*H0*np.array((.86, 1.))
        if P: a = P[-1][-1]; P.append(np.linspace(a, q[0], 12)[1:-1]); U.append(np.zeros(10))
        P.append(q); U.append(np.ones(len(q)))
    P, U = np.concatenate(P), np.concatenate(U); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = 900; x = np.linspace(0, s[-1], n); return np.c_[np.interp(x, s, P[:, 0]), np.interp(x, s, P[:, 1])]+np.array((-.100, .030)), np.interp(x, s, U) > .5
def schreibt(S, d, rec):
    """felt pen writes on the cardboard, the line ends at the tip"""
    import props_bewegt as V; P, U = bahn(); k_ = np.exp(-np.linspace(-2, 2, 13)**2); g_ = np.pad(P, ((6, 6), (0, 0)), 'edge'); P = np.c_[np.convolve(g_[:, 0], k_/k_.sum(), 'valid'), np.convolve(g_[:, 1], k_/k_.sum(), 'valid')]; F = V.fest(V.gruppe(rec, 'stift_liegend', 'hand')); n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-9; N = np.c_[-T[:, 1], T[:, 0]]
    m = p.pbr('filzstrich', '#17171a', .55, var=.05); b = p.MB(1); zl = TIP.z+.00012; b.grid(np.array([np.c_[P+N*B0*k, zl+np.arange(n)*2e-7] for k in (1, -1)]), m, None, True); o = b.obj('strich', S.col); me = o.data; c0 = p.bounds(o).copy(); idx = np.tile(np.arange(n), 2)
    if len(c0) != 2*n: raise RuntimeError(f'strich: {len(c0)} points instead of {2*n}')
    lift = np.convolve(np.where(U, 0., 1.), np.ones(15)/15, 'same')*.006*(~U)
    def set_(f):
        u = min(n-1, int(round(n*f/E))); c = c0.copy(); q = P[u]; h = idx > u; c[h] = (q[0], q[1], zl+u*2e-7); z = ~U[idx]; c[z, 2] = -.01; me.vertices.foreach_set('co', c.ravel()); me.update()
        V.setze(F, Matrix.Translation((q[0]-TIP.x, q[1]-TIP.y, float(lift[u])+.0001)))
    E = 62; return sorted(set(range(0, E+1, 2))), set_, None
EIGEN = dict(s2=dose('s2'), s15=dose('s15'), s9=Q.R[SL+'/s9']); BEW = dict(s9=schreibt)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json')); od = O.get('out') or R+'/inserts'
    for s in e['shots']:
        if s['id'] not in EIGEN or (A and s['id'] not in A): continue
        t = time.time(); id = f"{SL}/{s['id']}"; Q.R[id] = EIGEN[s['id']]; x = dict(slug=SL, shot=s['id'], insert=s['insert'])
        if O.get('film'):
            import props_bewegt as V
            if s['id'] in BEW: V.B[id] = BEW[s['id']]
            if id in V.B: V.film(x, f'{od}/{id}', int(O.get('w', 720)), int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
        else: inserts.eins(x, f'{od}/{id}.jpg', int(O.get('w', 720)), int(O.get('spp', 28)))
        print('OK', s['id'], round(time.time()-t), 's', flush=True)
