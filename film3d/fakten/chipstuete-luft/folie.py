"""Foil bag as cloth under gas pressure (own position based solver, needs numba: pip install numba). Unit = decimetre.
The bag is a tube: u runs round (0 = left fold, .5 = right fold, front sheet first), v from the bottom seam to the top seam. 2.0 wide, 3.0 high.
Results are kept in cache/fakten/chipstuete-luft/_sim/*.npz as X[frame, nv, nu, 3]."""
import os, math
import numpy as np
try: from numba import njit
except ImportError:
    import subprocess, sys; subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', 'numba']); from numba import njit
HIER = os.path.dirname(os.path.abspath(__file__)); C = os.path.dirname(os.path.dirname(HIER))+'/cache/fakten/chipstuete-luft/_sim'; os.makedirs(C, exist_ok=True)
B, H = 2.0, 3.0; NU, NV = 256, 193; SAUM = .11                    # seam height
def kanten(nu, nv, b=B, h=H):
    g = np.arange(nu*nv).reshape(nv, nu); du, dv = 2*b/nu, h/(nv-1); K = []
    def add(a, c, L, s): K.append((a.ravel(), c.ravel(), np.full(a.size, L), np.full(a.size, s)))
    r = np.roll(g, -1, 1); add(g, r, du, 1.); add(g[:-1], g[1:], dv, 1.); q = math.hypot(du, dv); add(g[:-1], r[1:], q, .5); add(r[:-1], g[1:], q, .5)
    add(g, np.roll(g, -2, 1), 2*du, .06); add(g[:-2], g[2:], 2*dv, .06)                       # bending
    I, J, L, S = (np.concatenate(z) for z in zip(*K)); return I.astype(np.int64), J.astype(np.int64), L, S
@njit(cache=True, fastmath=True)
def vol(X, nu, nv):
    s = 0.
    for j in range(nv-1):
        for i in range(nu):
            a = X[j*nu+i]; k = (i+1) % nu; b = X[j*nu+k]; c = X[(j+1)*nu+k]; d = X[(j+1)*nu+i]
            for p, q, r in ((a, b, c), (a, c, d)): s += p[0]*(q[1]*r[2]-q[2]*r[1])-p[1]*(q[0]*r[2]-q[2]*r[0])+p[2]*(q[0]*r[1]-q[1]*r[0])
    return s/6
@njit(cache=True, fastmath=True)
def lauf(X, V, I, J, L, S, nu, nv, n, P, fuell, fuellP, achse, ks, ko, ziel, zielk, boden, dose, huegel, daempf, K, V0, kern, seite, ko_z):
    """n sweeps. P pressure, below height `fuell` (z) extra pressure by the crisps; ks rows of seam below / ko above; ziel = targets for the top row (zielk = strength);
    boden = floor height; dose = (x, y, z of the underside, r); huegel = (cx, cy, a, b, h): mound of crisps from below that the foil cannot enter; kern = seam thickness"""
    N = nu*nv; A = np.zeros((N, 3))
    for it in range(n):
        A[:] = 0
        p = P
        if K > 0: p = P+K*(V0/max(.05, abs(vol(X, nu, nv)))-1)
        p = min(max(p, 0.), .03)
        for j in range(nv-1):
            for i in range(nu):
                k = (i+1) % nu; a = j*nu+i; b = j*nu+k; c = (j+1)*nu+k; d = (j+1)*nu+i
                e0 = X[c, 0]-X[a, 0]; e1 = X[c, 1]-X[a, 1]; e2 = X[c, 2]-X[a, 2]; f0 = X[d, 0]-X[b, 0]; f1 = X[d, 1]-X[b, 1]; f2 = X[d, 2]-X[b, 2]
                n0 = e1*f2-e2*f1; n1 = e2*f0-e0*f2; n2 = e0*f1-e1*f0; q = p
                if fuellP > 0 and X[a, 2] < fuell: q += fuellP*(fuell-X[a, 2])
                for w in (a, b, c, d): A[w, 0] += n0*q; A[w, 1] += n1*q; A[w, 2] += n2*q
        for w in range(N):
            for c in range(3): V[w, c] = V[w, c]*daempf+A[w, c]
            if boden > -90: V[w, 2] -= 2e-5
            s = math.sqrt(V[w, 0]**2+V[w, 1]**2+V[w, 2]**2); f = min(1., .02/(s+1e-12))
            for c in range(3): V[w, c] *= f; A[w, c] = X[w, c]; X[w, c] += V[w, c]
        for sw in range(2):
            for q in range(I.size):
                m = q if sw == 0 else I.size-1-q; i = I[m]; j = J[m]; d0 = X[j, 0]-X[i, 0]; d1 = X[j, 1]-X[i, 1]; d2 = X[j, 2]-X[i, 2]; l = math.sqrt(d0*d0+d1*d1+d2*d2)+1e-9; g = .5*S[m]*(l-L[m])/l
                if S[m] < .1 and l > L[m]: continue
                X[i, 0] += d0*g; X[i, 1] += d1*g; X[i, 2] += d2*g; X[j, 0] -= d0*g; X[j, 1] -= d1*g; X[j, 2] -= d2*g
            for r in range(ks+ko):
                j = r if r < ks else nv-1-(r-ks)
                for i in range(nu//2+1):
                    a = j*nu+i; b = j*nu+(nu-i) % nu
                    for c in range(3): m_ = .5*(X[a, c]+X[b, c]); X[a, c] = m_; X[b, c] = m_
                    if a != b: X[a, achse] -= kern*(1 if achse == 1 else -1); X[b, achse] += kern*(1 if achse == 1 else -1)
                if j == 0 or j == nv-1 or True:                                # seam is stiff: keep it nearly flat
                    m_ = 0.
                    for i in range(nu): m_ += X[j*nu+i, achse]
                    m_ /= nu
                    for i in range(nu): X[j*nu+i, achse] += (m_-X[j*nu+i, achse])*.05
            if seite > 0:                                                    # side folds stay out (width at half height = seite)
                for j in range(ks, nv-1):
                    w_ = 1-(1-seite)*math.sin(math.pi*j/(nv-1))**.8; ax = 0 if achse == 1 else 1
                    for a, z in ((j*nu, -w_), (j*nu+nu//2, w_)): X[a, ax] += (z-X[a, ax])*.3
            if zielk > 0:
                for k in range(ko_z):
                    for i in range(nu):
                        a = (nv-1-k)*nu+i
                        for c in range(3): X[a, c] += (ziel[i, c]-(k*L[nu*nv] if c == 2 else 0.)-X[a, c])*zielk
            if boden > -90:
                for w in range(N):
                    if X[w, 2] < boden: X[w, 2] = boden
            if huegel[4] > 0:
                for j in range(nv):
                    for i in range(nu//2+1):                              # upper sheet only
                        w = j*nu+i; q = ((X[w, 0]-huegel[0])/huegel[2])**4+((X[w, 1]-huegel[1])/huegel[3])**4
                        if q < 1:
                            z = boden+.02+huegel[4]*(1-q)**.5*(1+.10*math.sin(X[w, 0]*13+2*math.sin(X[w, 1]*9))*math.sin(X[w, 1]*15+1))
                            if X[w, 2] < z: X[w, 2] = z
            if dose[3] > 0:
                for w in range(N):
                    dx = X[w, 0]-dose[0]; dy = X[w, 1]-dose[1]; r = math.sqrt(dx*dx+dy*dy)
                    if r < dose[3] and X[w, 2] > dose[2] and X[w, 2] < dose[2]+1.2:
                        if X[w, 2]-dose[2] < .3 or r < dose[3]*.8: X[w, 2] = max(dose[2], boden)
                        else: X[w, 0] = dose[0]+dx/r*dose[3]; X[w, 1] = dose[1]+dy/r*dose[3]
        for w in range(N):
            for c in range(3): V[w, c] = X[w, c]-A[w, c]
        if boden < -90:                                                        # hangs freely: keep the middle in place
            for c in range(3):
                m_ = 0.
                for w in range(N): m_ += X[w, c]
                m_ = m_/N-(1.5 if c == 2 else 0.)
                for w in range(N): X[w, c] -= m_
class Tuete:
    def __init__(s, liegend=False, b=B, h=H, seed=1): s.lie = liegend; s.b, s.h = b, h; s.rng = np.random.default_rng(seed); s.netz(NU//4, (NV-1)//4+1); s.start()
    def netz(s, nu, nv): s.nu, s.nv = nu, nv; s.I, s.J, s.L, s.S = kanten(nu, nv, s.b, s.h); s.ks = max(1, round(SAUM/(s.h/(nv-1))))
    def start(s):
        u = np.arange(s.nu)/s.nu; x = np.where(u <= .5, -1+4*u, 3-4*u)*s.b/2; z = np.linspace(0, s.h, s.nv); X = np.zeros((s.nv, s.nu, 3)); vorn = np.where((u > 0) & (u < .5), -1, np.where(u > .5, 1, 0)); d = vorn*.12*np.sin(np.pi*np.linspace(0, 1, s.nv))[:, None]*(1-(x/(s.b/2))**2)
        X[..., 0] = x; X[..., 1] = d; X[..., 2] = z[:, None]; X += s.rng.normal(0, .004, X.shape)
        if s.lie: X = np.stack([s.h/2-X[..., 2], X[..., 0], .4-X[..., 1]], -1)      # length along x, front sheet on top, floor z = 0
        s.X = X.reshape(-1, 3).copy(); s.V = np.zeros_like(s.X)
    def fein(s):
        X = s.X.reshape(s.nv, s.nu, 3); X = np.stack([X, (X+np.roll(X, -1, 1))/2], 2).reshape(s.nv, s.nu*2, 3); Y = np.zeros((2*s.nv-1, s.nu*2, 3)); Y[::2] = X; Y[1::2] = (X[1:]+X[:-1])/2; s.netz(s.nu*2, 2*s.nv-1); Y += s.rng.normal(0, .0015, Y.shape); s.X = Y.reshape(-1, 3).copy(); s.V = np.zeros_like(s.X)
    def lauf(s, n, P=.02, fuell=0., fuellP=0., offen=False, ziel=None, zielk=0., dose=(0, 0, 0, 0), huegel=(0, 0, 1, 1, 0), daempf=.985, K=0., V0=1., kern=.006, boden=None, seite=.86):
        lauf(s.X, s.V, s.I, s.J, s.L, s.S, s.nu, s.nv, n, P, fuell, fuellP, 2 if s.lie else 1, s.ks, 0 if offen else s.ks, np.zeros((s.nu, 3)) if ziel is None else np.asarray(ziel, float), zielk, (0. if s.lie else -99.) if boden is None else boden, tuple(map(float, dose)), tuple(map(float, huegel)), daempf, K, V0, kern, seite, s.ks+1)
    def vol(s): return abs(vol(s.X, s.nu, s.nv))
    def bild(s): return s.X.reshape(s.nv, s.nu, 3).astype('f4').copy()
    def dehnung(s): l = np.linalg.norm(s.X[s.J]-s.X[s.I], axis=1)/s.L; k = s.S == 1; return float(l[k].mean()), float(np.percentile(l[k], 99))
def cache(name, fn):
    p = f'{C}/{name}.npz'
    if not os.path.exists(p): X = fn(); np.savez(p, **(X if isinstance(X, dict) else dict(X=X)))
    return np.load(p)
def oben_ellipse(s, b, d, z=None):
    """target ring for the open top: half width b, half depth d"""
    u = np.arange(s.nu)/s.nu; a = np.pi*(1-2*u); q = np.zeros((s.nu, 3)); q[:, 0] = b*np.cos(a); q[:, 1] = -d*np.sin(a); q[:, 2] = s.h-.03 if z is None else z; return q
if __name__ == '__main__':
    import time; t0 = time.time(); s = Tuete()
    s.lauf(1500, .02); print(s.vol(), s.dehnung(), time.time()-t0); s.fein(); s.lauf(1500, .02); print(s.vol(), s.dehnung(), time.time()-t0); s.fein(); s.lauf(1200, .02); print(s.vol(), s.dehnung(), time.time()-t0, s.bild().reshape(-1, 3).min(0), s.bild().reshape(-1, 3).max(0)); np.savez(C+'/_probe.npz', X=s.bild())
