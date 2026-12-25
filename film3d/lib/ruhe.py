"""Calm pictures: takes the frame-to-frame glitter out of hair, beard and knitwear in finished frames (light motion compensated average over 3 or 5 frames).
 reihe(paths, r=2) -> generator of filtered BGR(A) uint8 pictures of ONE shot, same number and order as paths (never mixes two shots: call it once per shot).
 python3 lib/ruhe.py film <slug>                                 story films: after `film.py actors`, before `edit.py comp`: calms all actor layers (untouched ones stay in <shot>/roh/)
 python3 lib/ruhe.py <frame folder> <output folder> [r=2] [staerke=1] [kerne=4]     any folder with NNNN.png of one shot -> filtered copies
 fact films: fakten/kern.py schnitt does it by itself (ruhe=0 switches it off). About .3-.55 s per frame 756x1344 on 4 cores.
How it stays safe: a neighbour frame only counts where the motion forwards and backwards agrees and the picture without fine detail is the same; what it adds is
limited to the range of values that exists around the pixel in the current frame, so nothing can ghost or smear. Everything else stays the original pixel."""
import os, sys, numpy as np, cv2
def _halb(i): return cv2.resize(i, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
def _grau(i): return cv2.GaussianBlur(cv2.cvtColor(i[..., :3], cv2.COLOR_BGR2GRAY), (0, 0), .7)
def _netz(h, w): return np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4'))
def _g(x, s): return cv2.GaussianBlur(x, (0, 0), s)
def mische(Q, t, staerke=1.):
    """filtered picture t of Q = [(picture float32 BGR or BGRA premultiplied, half size picture, half size grey uint8), ..]. Motion and weights are found in half size."""
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); a, ha, ga = Q[t]; h, w = a.shape[:2]; hh, hw = ga.shape; X, Y = _netz(h, w); U, V = _netz(hh, hw); k = np.ones((5, 5), 'u1')
    lo, hi = cv2.erode(a, k)-2, cv2.dilate(a, k)+2; al = _g(ha, 1.5); S = a.copy(); W = np.ones((h, w), 'f4')
    for q in range(len(Q)):
        if q == t: continue
        f = _g(dis.calc(ga, Q[q][2], None), 1.2); b = _g(dis.calc(Q[q][2], ga, None), 1.2); z = f+cv2.remap(b, U+f[..., 0], V+f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); e = (z*z).sum(2)*4; m = (f*f).sum(2)*4
        d = np.abs(_g(cv2.remap(Q[q][1], U+f[..., 0], V+f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), 1.5)-al).max(2)
        v = np.exp(-(d/14.)**2-e/(.25+.01*m)-m/2500.)*staerke; v = cv2.resize(_g(cv2.erode(v, np.ones((3, 3), 'u1')), 1.), (w, h), interpolation=cv2.INTER_LINEAR); F = cv2.resize(f, (w, h), interpolation=cv2.INTER_LINEAR)
        p = cv2.remap(Q[q][0], X+F[..., 0]*(w/hw), Y+F[..., 1]*(h/hh), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); S += np.clip(p, lo, hi)*v[..., None]; W += v
    return S/W[..., None]
def _lade(p):
    q = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    if q is None: raise FileNotFoundError(p)
    if q.dtype != np.uint8: q = (q/257).astype('u1')
    q = q if q.ndim == 3 else cv2.cvtColor(q, cv2.COLOR_GRAY2BGR); f = q.astype('f4')
    if q.shape[2] == 4: f[..., :3] *= f[..., 3:]/255
    h = _halb(f); return f, h, _grau(np.clip(h, 0, 255).astype('u1'))
def _eins(F, k, staerke):
    Q = [f.result() for f in F]; o = Q[k][0]
    if all(q[0].shape == o.shape for q in Q): o = mische(Q, k, staerke)
    if o.shape[2] == 4: o = o.copy(); o[..., :3] = np.where(o[..., 3:] > .5, o[..., :3]*255/np.maximum(o[..., 3:], .5), 0)
    return np.clip(np.rint(o), 0, 255).astype('u1')
def reihe(paths, r=2, staerke=1., kerne=4):
    """generator: the filtered pictures of one shot in order; only a few frames are in memory at a time"""
    from concurrent.futures import ThreadPoolExecutor
    paths = list(paths); n = len(paths); L = {}; A = {}
    with ThreadPoolExecutor(kerne) as lx, ThreadPoolExecutor(kerne) as ax:
        for t in range(n):
            for j in range(t, min(n, t+kerne+2)):                       # a few frames ahead
                if j in A: continue
                a, b = max(0, j-r), min(n, j+r+1)
                for i in range(a, b):
                    if i not in L: L[i] = lx.submit(_lade, paths[i])
                A[j] = ax.submit(_eins, [L[i] for i in range(a, b)], j-a, staerke)
            o = A.pop(t).result()
            for i in [i for i in L if i < t-r]: del L[i]
            yield o
            for i in [i for i in L if i < t+1-r]: del L[i]
def ordner(quelle, ziel, r=2, staerke=1., kerne=4):
    """filters all NNNN.png of one shot folder; returns the number of pictures"""
    P = sorted(f'{quelle}/{f}' for f in os.listdir(quelle) if f.endswith('.png') and '.tmp' not in f); os.makedirs(ziel, exist_ok=True)
    if os.path.realpath(quelle) == os.path.realpath(ziel): raise SystemExit('Ausgabe muss ein anderer Ordner sein')
    for p, o in zip(P, reihe(P, r, staerke, kerne)): cv2.imwrite(f'{ziel}/{os.path.basename(p)}', o)
    return len(P)
def film(slug, r=2, staerke=1., kerne=4):
    """story films (film.py): calms the finished actor layers cache/work/<slug>/<shot>/NNNN.png in place, before edit.py. The untouched layers are kept in <shot>/roh/. Can be called
    again at any time: only shots with new layers are done, always from the untouched ones, never twice over the same picture."""
    import shutil; W = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'cache', 'work', slug); g = 0
    for sid in sorted(os.listdir(W)):
        d = f'{W}/{sid}'; F = sorted(f for f in os.listdir(d) if f.endswith('.png') and f[:-4].isdigit()) if os.path.isdir(d) else []; mk = f'{d}/roh/fertig'
        if len(F) < 2: continue
        t = os.path.getmtime(mk) if os.path.exists(mk) else 0; neu = [f for f in F if not os.path.exists(f'{d}/roh/{f}') or os.path.getmtime(f'{d}/{f}') > max(t, os.path.getmtime(f'{d}/roh/{f}')) and t]
        if not neu and t: continue
        os.makedirs(d+'/roh', exist_ok=True)
        for f in neu: shutil.copy2(f'{d}/{f}', f'{d}/roh/{f}')              # copy2 keeps the time: a second start after an interruption still knows what is untouched
        if os.path.exists(mk): os.remove(mk)
        for f, o in zip(F, reihe([f'{d}/roh/{f}' for f in F], r, staerke, kerne)): cv2.imwrite(f'{d}/_n.png', o); os.replace(f'{d}/_n.png', f'{d}/{f}')
        open(mk, 'w').close(); g += len(F); print(f'  {sid}: {len(F)} Bilder beruhigt', flush=True)
    return g
if __name__ == '__main__':
    import time; A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); t = time.time(); K = (int(O.get('r', 2)), float(O.get('staerke', 1)), int(O.get('kerne', 4)))
    n = film(A[1], *K) if A[0] == 'film' else ordner(A[0], A[1], *K); print(f'{n} Bilder beruhigt, {(time.time()-t)/max(1, n):.2f} s je Bild')
