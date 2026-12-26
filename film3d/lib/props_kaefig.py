"""Bird cage under a cloth, and a feather (episode papagei-verraet-jonas; free for others).
kaefig_tuch(beule=0..1): origin = middle of the tray on the table; the bird is never visible.  beule: something moves under the cloth on the front side.
python3 lib/props_kaefig.py bakes the cloth once -> assets/props/kaefig_tuch.npz"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from mathutils import Vector
from props import MB, pbr, lathe, done, brass, _col
F = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'props', 'kaefig_tuch.npz')
R, ZB, ZK, ZT = .155, .040, .315, .430          # radius, top of the tray, start of the dome, top of the dome
NR, NA = 90, 240; HALB = .478                   # cloth: rings, spokes, half side length
def _dom(n=12): a = np.linspace(0, math.pi/2, n); return [(R*math.cos(q), ZK+(ZT-ZK)*math.sin(q)) for q in a]
def _flach():
    """square cloth with rounded corners, as rings"""
    t = np.linspace(0, 2*math.pi, NA+1)[:-1]; e = 5.; rm = HALB/(np.abs(np.cos(t))**e+np.abs(np.sin(t))**e)**(1/e); s = np.linspace(0.004, 1, NR)[:, None]; return np.stack([s*rm*np.cos(t), s*rm*np.sin(t), np.zeros((NR, NA))], -1)
def bake(frames=60):
    import common, props_mantel as PM; common.reset(); fl = _flach(); r = np.hypot(fl[..., 0], fl[..., 1]); g = np.random.default_rng(3)
    prof = [(R+.004, 0.)]+[(R+.004, z) for z in np.linspace(.02, ZK, 14)]+[(x+.004, z) for x, z in _dom()[1:-1]]+[(.03, ZT+.004), (.022, ZT+.022), (.004, ZT+.030)]; th = np.linspace(0, 2*math.pi, 73)[:-1]
    c = PM._mesh('form', np.array([[(x*math.cos(a), x*math.sin(a), z) for a in th] for x, z in prof]), True); PM._coll(c, 25)
    q = np.linspace(-1.2, 1.2, 30); T = PM._mesh('tisch', np.stack([*np.meshgrid(q, q, indexing='ij')]+[np.zeros((30, 30))], -1)); PM._coll(T, 25)
    # start shape: laid over the dome like an open umbrella, gentle waves decide where the folds go
    t = np.arctan2(fl[..., 1], fl[..., 0]); L = [0.]; P = [(0., ZT+.040)]+[(x+.010, z+.012) for x, z in _dom()[::-1][1:]]+[(R+.012+k*.030, ZK-k*.055) for k in range(1, 12)]; P = np.array(P); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    wl = np.clip((r-.20)/.25, 0, 1); rad = np.interp(r, L, P[:, 0])+wl*(.020*np.sin(9*t+.4)+.012*np.sin(14*t+2)); z = np.interp(r, L, P[:, 1]); z = np.maximum(z, .012); V = np.stack([rad*np.cos(t), rad*np.sin(t), z], -1)
    ob = PM._mesh('tuch', V, True); M = PM._run(ob, fl.reshape(-1, 3), frames, pin=range(NA*6), bend=.6, selfd=None).reshape(NR, NA, 3); print('z', M[..., 2].min(), M[..., 2].max(), 'r max', np.hypot(M[..., 0], M[..., 1]).max()); M[..., 2] = np.maximum(M[..., 2], .0025); np.savez_compressed(F, V=M.astype('f2'))
def kaefig_tuch(farbe='#5a6f78', streifen='#c9bfa6', beule=0., phase=0., **k):
    from scipy.ndimage import gaussian_filter as gf; import innen
    b = MB(2); ms = brass(); wa = pbr('kaefig_wanne', '#a39c88', .35, .2, coat=.4, var=.08)
    lathe(b, [(0, .002), (R+.004, .002), (R+.008, .006), (R+.008, ZB-.004), (R+.005, ZB), (R-.004, ZB), (R-.006, .010), (0, .010)], (0, 0, 0), wa, 128, 2); lathe(b, [(0, ZB-.012), (R-.005, ZB-.012)], (0, 0, 0), pbr('vogelsand', '#b9a27c', .95, var=.3, bump=.6, bscale=400), 96)
    for z in (ZB+.012, .17, ZK): t = np.linspace(0, 2*math.pi, 97); b.tube(np.stack([R*np.cos(t), R*np.sin(t), z+0*t], -1), .0017, ms, 8, caps=False)
    for i in range(44): a = 2*math.pi*i/44; b.tube([(R*math.cos(a), R*math.sin(a), ZB-.004)]+[(x*math.cos(a), x*math.sin(a), z) for x, z in _dom()[:-1]], .0012, ms, 6)
    lathe(b, [(0, ZT+.022), (.012, ZT+.018), (.020, ZT+.006), (.012, ZT-.004), (0, ZT-.004)], (0, 0, 0), ms, 32)
    sm = lambda A: np.stack([gf(A[..., i], (.8, .8), mode=('nearest', 'wrap')) for i in range(3)], -1); V = sm(np.load(F)['V'].astype(float))
    if beule:          # the bird shifts: a soft push from inside on the front, low on the dome, plus a small shiver of the folds below
        t = np.arctan2(V[..., 1], V[..., 0]); da = np.angle(np.exp(1j*(t-math.radians(-75+8*math.sin(phase))))); g_ = np.exp(-(da/.34)**2-((V[..., 2]-.20)/.075)**2); s = np.exp(-(da/.8)**2)*np.clip(1-V[..., 2]/.30, 0, 1)*np.clip(V[..., 2]/.05, 0, 1)*np.sin(t*7+phase*1.7)
        d = beule*(.017*g_+.0035*s); V[..., 0] += d*np.cos(t); V[..., 1] += d*np.sin(t)
    st = innen.fabric('kaefigtuch', farbe, 'fabric.linen', 5, .92, 1., .22, .3, 1., pattern=('stripe', streifen, .075, .14)); fl = _flach(); W = np.concatenate([V, V[:, :1]], 1); U = np.concatenate([fl, fl[:, :1]], 1)[..., :2]
    # upper side and under side 1.6 mm apart, closed hem
    dr = np.gradient(W, axis=0); dt = np.gradient(np.concatenate([V[:, -1:], V, V[:, :2]], 1), axis=1)[:, 1:-1]; N = np.cross(dr, dt); N /= np.linalg.norm(N, axis=-1, keepdims=True)+1e-9; N *= np.sign(N[5, 5, 2]); H = np.concatenate([W+N*.0010, (W-N*.0010)[::-1]], 0); H[..., 2] = np.maximum(H[..., 2], .0006); b.grid(H, st, np.concatenate([U, U[::-1]], 0), True)
    # sewn hem, 11 mm wide
    b.grid(np.stack([W[-1]+N[-1]*.0022, W[-3]+N[-3]*.0026, W[-4]+N[-4]*.0012], 0), st, np.stack([U[-1], U[-3], U[-4]]), True)
    top = np.concatenate([[V[0].mean(0)+(0, 0, .001)], V[0]+(0, 0, .001)]); b.raw(top, [[0, 1+i, 1+(i+1) % NA] for i in range(NA)], st, np.zeros((NA*3, 2)), True)
    return done(b, 'kaefig_tuch', (0, 0, 0))
def feder(l=.095, farbe='#8c9196', spitze='#5d6267', seed=3, **k):
    """small grey contour feather lying on the table, slightly arched; single barbs"""
    b = MB(seed); g = np.random.default_rng(seed); m = pbr('feder', farbe, .75, var=.10, sss=.05); m2 = pbr('federspitze', spitze, .75, var=.1); kl = pbr('federkiel', '#e4dccb', .4); fl = pbr('federflaum', '#d9dad8', .9)
    s = np.linspace(0, 1, 40); mid = lambda q: np.stack([.010*np.sin(q*2.2), l*q, .0016+.010*np.sin(q*math.pi)**1.0*.9], -1); P = mid(s); b.tube(P, list(.0011*(1-s*.85)), kl, 8)
    for sd in (-1, 1):
        for q in np.linspace(.17, .995, 330):
            fluff = q < .34; w = .017*np.clip((q-.12)/.25, 0, 1)**.6*np.clip((1.03-q)/.42, 0, 1)**.55*(1.15 if sd > 0 else .85); w *= g.uniform(.95, 1.03) if not fluff else g.uniform(.6, 1.15); u = np.linspace(0, 1, 7)[:, None]; o = mid(np.array(q)); an = math.radians(38 if not fluff else 62)+g.normal(0, .02 if not fluff else .3)
            d = np.array([sd*math.sin(an), math.cos(an), 0]); c = o+u*d*w/math.sin(math.radians(45))+u**2*np.array([0, .004, -.0028-.3*o[2]]); c[:, 2] = np.maximum(c[:, 2]+(g.normal(0, .0015)*u[:, 0] if fluff else 0), .0004)
            b.tube(c, list(.00024*(1-.6*u[:, 0])), fl if fluff else m2 if q > .72 else m, 3)
    return done(b, 'feder', (0, l/2, 0))
if __name__ == '__main__': bake()
