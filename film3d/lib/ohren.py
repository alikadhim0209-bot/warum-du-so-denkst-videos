"""Ears and the hair around them, applied on top of hair.py (people_a.py calls einhaengen() at import, so every actor gets it):
short cuts: strands end in a soft irregular edge above and in front of the ear (no flat dark flap, no strands on or in the ear), the sideburn runs out
towards its tip.  Only strands beside the face are touched, all others stay exactly as hair.py made them.  Ear colour / folds: skin.ear_maps.

    A(s, u) = how likely hair still covers a point of the head (s = distance from the face midline, u = crown -> chin, image units of hair.py);
    every strand gets a random threshold and ends where A falls below it."""
import numpy as np
KURZ = ('short_side', 'short_grey')
#                (u, front edge s of the sideburn, rear edge s)  rear edge = where the ear begins
_KOTELETT = np.array([(760, 74, 420), (785, 83, 420), (800, 90, 420), (806, 93, 168), (815, 97, 141), (825, 102, 136), (838, 107, 132), (850, 111, 129), (866, 114, 126)], 'f8')
_ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x, 'f8')-a)/(b-a), 0, 1))
_stil = [None]

def feld(s, u, spitze=858., weich=1.):
    """A(s, u) for the side of the head; spitze = u of the tip of the sideburn"""
    vorn = np.interp(u, _KOTELETT[:, 0], _KOTELETT[:, 1]); hint = np.interp(u, _KOTELETT[:, 0], _KOTELETT[:, 2])
    a = np.maximum(_ss(-3, 15*weich, s-vorn), 1-_ss(806, 820, u))*_ss(-1.5, 5, hint-s)*(1-_ss(spitze-50, spitze, u))      # sideburn: soft front edge (the fringe above it stays), tip runs out
    ohr = _ss(-3, 13, u-np.interp(s, [128, 139, 150, 168, 184, 194, 201, 209], [838, 822, 812, 810, 814, 830, 852, 873]))      # on the ear: nothing
    a = np.where(u > 806, a**1.8, a)                                                             # dense cuts look closed until few strands are left
    a = np.where(s > 133, 1-ohr*(1-_ss(203, 214, s)), a); return a

def _kuerzen(human, P, rng, spitze):
    """new points and the share of its length that every strand keeps"""
    from hair import Head, MID
    from mathutils.bvhtree import BVHTree
    H = Head(human, sdf=False); n, k, _ = P.shape; T = H.tri[H.head]; V = H.co; C = V[T]; bv = BVHTree.FromPolygons(V.tolist(), T.tolist()); lo = C.reshape(-1, 3).min(0)
    z = P[:, :, 2]; wid = H.wid; m = (np.abs(P[:, :, 0]).max(1) > wid*.72) & (z.min(1) < H.brow[2]+.030) & (P[:, 0, 1] < H.ear[1]+.045); ix = np.nonzero(m)[0]; keep = np.ones(n, 'f4')
    if not len(ix): return P, keep
    js = np.unique(np.linspace(0, k-1, min(k, 6)).round().astype(int)); X = P[ix][:, js].reshape(-1, 3); S = np.zeros(len(X)); U = np.zeros(len(X)); UV = H.uv[H.head]
    for i, p in enumerate(X.tolist()):
        l, _, f, _ = bv.find_nearest(p)
        if l is None: continue
        a, b, c = C[f]; e0, e1, e2 = b-a, c-a, np.array(l)-a; d00, d01, d11, d20, d21 = e0@e0, e0@e1, e1@e1, e2@e0, e2@e1; dn = d00*d11-d01*d01
        if dn <= 1e-20: v = w = 0.
        else: v = (d11*d20-d01*d21)/dn; w = (d00*d21-d01*d20)/dn
        q = UV[f, 0]*(1-v-w)+UV[f, 1]*v+UV[f, 2]*w; U[i] = q[0]; S[i] = abs(q[1]-MID)
    A = feld(S, U, spitze).reshape(len(ix), len(js)); A[(U.reshape(A.shape) < 790)] = 1.; r = rng.uniform(.04, .96, len(ix)); A = np.minimum.accumulate(A, 1); ok = A >= r[:, None]; j = np.where(ok.all(1), len(js)-1, ok.argmin(1)-1); x = js/(k-1)
    f = np.where(j >= len(js)-1, 1., 0.); q = (j >= 0) & (j < len(js)-1); jq = j[q]; iq = np.nonzero(q)[0]; f[q] = x[jq]+(x[jq+1]-x[jq])*np.clip((A[iq, jq]-r[q])/np.maximum(A[iq, jq]-A[iq, jq+1], 1e-6), 0, 1)
    keep[ix] = f; kz = np.nonzero((keep < .999) & (keep > 0))[0]; t = np.linspace(0, 1, k)[None]*keep[kz][:, None]*(k-1); a = np.minimum(t.astype(int), k-2); g = (t-a)[..., None]; r_ = np.arange(len(kz))[:, None]; P = P.copy(); P[kz] = P[kz][r_, a]*(1-g)+P[kz][r_, a+1]*g
    return P, keep

# ear targets the grooms were designed on.  The ears lie closer to the head now (cast.py, people_a.py, people_b.py); hair and beard keep drawing their random
# roots on the surface areas of the old ears, otherwise every lock of every person would change
_ALT = dict(lena=dict(lw=.18, rw=.32, ll=.1, rs=-.06), karim=dict(lw=.12, rw=.02, ll=.35, rl=.25, ls=.02, rs=-.02), ruth=dict(ll=.50, rl=.42, ls=.22, rs=.18, rw=-.05, lw=-.15),
            jonas=dict(lw=.30, rw=.16, ll=-.10, rl=-.05, ls=.06, rs=.10), viktor=dict(ls=.30, rs=.24, ll=.60, rl=.50, lw=.05, rw=.20), emil=dict(lw=.25, rw=.35, ls=.05, rs=.05))
def _alte_ohren(human):
    """body vertices (Blender space, float32) with the old ears and the mask of the vertices that differ from today, None if unknown"""
    import human as HU
    a = _ALT.get(human.name); d = getattr(human, 'spec', {}).get('detail')
    if a is None or not d: return None
    N = dict(w='wing', l='lobe', s='scale'); A, B = np.zeros((2, len(human.V0), 3)); HU.detail_shape(A, {f'ears/{k[0]}-ear-{N[k[1]]}': v for k, v in a.items()}); HU.detail_shape(B, {k: v for k, v in d.items() if k.startswith('ears/')}); return human.bl(human.V+A-B)[:13380].astype('f4'), (np.abs(A-B)[:13380] > 0).any(1)

def einhaengen():
    """wrap hair.groom / hair._curves once; falls back to the untouched hair if anything does not fit"""
    import hair as HA
    if getattr(HA, '_ohren', False): return
    init = HA.Head.__init__
    def init2(s, human, *a, **k):
        init(s, human, *a, **k)
        if k.get('V') is not None or len(a) > 4: return                                   # heads with another expression: area is not used
        try:
            bl = k.get('below', a[0] if a else .12); q = human.__dict__.setdefault('_ohr_alt', {}).get(bl); me = human.body.data
            if q is None:
                D = _alte_ohren(human)
                if D is None or me.shape_keys or len(me.vertices) != len(D[0]): return
                co = np.empty(D[0].size, 'f4'); me.vertices.foreach_get('co', co); me.vertices.foreach_set('co', np.where(D[1][:, None], D[0], co.reshape(-1, 3)).ravel()); me.update(); o = object.__new__(HA.Head)
                try: init(o, human, below=bl, sdf=False)
                finally: me.vertices.foreach_set('co', co); me.update()
                q = human._ohr_alt[bl] = (o.area, o.ear, o.C, o.crown)
            if len(q[0]) == len(s.area): s.area, s.ear, s.C, s.crown = q
        except Exception as e: print('ohren (area):', repr(e), flush=True)
    HA.Head.__init__ = init2; HA._ohren = True; groom, curves = HA.groom, HA._curves
    def groom2(human, style='long_wavy', *a, **k):
        _stil[0] = style
        try: return groom(human, style, *a, **k)
        finally: _stil[0] = None
    def curves2(human, key, P, R, *a, **k):
        if key == 'hair' and _stil[0] in KURZ:
            try:
                n = len(P); kind = getattr(human, 'spec', {}).get('age', 30) < 16; Q, keep = _kuerzen(human, P, np.random.default_rng(17), 834. if kind else 866.); L = np.linalg.norm(np.diff(Q, axis=1), axis=2).sum(1); m = (keep >= .999) | (L > .0012)
                cut = lambda v: v[m] if isinstance(v, np.ndarray) and v.ndim and len(v) == n else v
                a, k, P, R = [cut(v) for v in a], {q: cut(v) for q, v in k.items()}, Q[m], cut(np.asarray(R)); print(f'  ohren: {int((keep < .999).sum())} strands shortened, {int((~m).sum())} removed of {n}', flush=True)
            except Exception as e: print('ohren:', repr(e), flush=True)
        return curves(human, key, P, R, *a, **k)
    for f, g in ((groom2, groom), (curves2, curves)): f.__doc__ = g.__doc__; f.__name__ = g.__name__
    HA.groom, HA._curves = groom2, curves2
