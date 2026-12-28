"""python3 film/mama-flicken.py <bilder/> <aus/> : 9:25, Schwenk ueber Mamas Schulter (Bilder 16941 bis 16976).
Schwarzer Spalt in der Achselfalte wird zu glattem Stoff, lose schwarze Strichreste am Hals verschwinden. Alles andere bleibt Pixel fuer Pixel gleich."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
EIN, AUS = sys.argv[1:3]; os.makedirs(AUS, exist_ok=True); rng = np.random.default_rng(7); YY, XX = np.mgrid[0:1920, 0:1080].astype(np.float32)
def weich(b, m, neu, r):   # neu nur innerhalb der Maske, Rand weich
    k = nd.gaussian_filter(m.astype(np.float32), r)[..., None]; k = np.clip(k * 1.0, 0, 1); k[~nd.binary_dilation(m, iterations=int(3 * r))] = 0; return b * (1 - k) + neu * k
# Lage der losen Striche am Hals (Bild: x, y), dazwischen geradlinig
A = {16941: (604, 968), 16944: (566, 950), 16948: (585, 912), 16952: (560, 893), 16955: (540, 862), 16958: (513, 855), 16962: (515, 830)}
B = {16963: (305, 808), 16964: (244, 810), 16966: (148, 823), 16968: (103, 797), 16969: (65, 791), 16970: (28, 806)}; C = {16966: (113, 869), 16968: (62, 842)}
def hals(b, n):
    m = np.zeros((1920, 1080), bool); l = nd.gaussian_filter(b.sum(2) / 3, .7)
    for P, rx, ry in ((A, 34, 46), (B, 40, 34), (C, 40, 30)):
        k = sorted(P)
        if not k[0] <= n <= k[-1]: continue
        x, y = (int(np.interp(n, k, [P[a][e] for a in k])) for e in (0, 1)); x0, y0 = max(0, x - rx), y - ry; t = (slice(y0, y + ry), slice(x0, x + rx)); d = l[t] < .82 * np.median(l[t]); L, z = nd.label(d, np.ones((3, 3)))
        for i, o in enumerate(nd.find_objects(L), 1):   # nur, was ganz im Fenster liegt: Baender und Sehnen laufen hinaus
            if o[0].start > 0 and o[1].start > (0 if x0 else -1) and o[0].stop < d.shape[0] and o[1].stop < d.shape[1] and (L == i).sum() > 5: m[t] |= L == i
    if not m.any(): return b, 0
    m = nd.binary_dilation(m, iterations=4); g_ = ~nd.binary_dilation(m, iterations=1); w = nd.gaussian_filter(g_.astype(np.float32), 7); f = np.stack([nd.gaussian_filter(b[..., k] * g_, 7) / np.maximum(w, 1e-4) for k in range(3)], 2)
    return weich(b, m, f + rng.normal(0, 2.2, (1920, 1080, 1)), 1.2), int(m.sum())
def spalt(b, n):
    r, g, bl = b[..., 0], b[..., 1], b[..., 2]; stoff = (bl > 1.55 * r) & (bl > 1.22 * g) & (bl > 45); stoff[:1000] = 0
    # Schrift und ihr schwarzer Rand bleiben
    schrift = nd.binary_dilation(((r > 150) & (bl < 120)) | ((r > 200) & (g > 200)), iterations=16); schrift[1420:] = 0; band = nd.binary_dilation((r > .9 * bl) & (r > 70), iterations=6)
    T, n = nd.label(stoff); gr = nd.sum(stoff, T, range(1, n + 1)); kern = stoff & ~schrift & ~band; huelle = nd.binary_closing(np.pad(T == (1 + np.argmax(gr)), 80, mode='edge'), iterations=70)[80:-80, 80:-80]
    q = lambda M: np.stack([np.ones(M.sum()), *(lambda x, y: (x, y, x * x, y * y, x * y, x**3, y**3, x * x * y, x * y * y, x**4, y**4, x * x * y * y))(XX[M] / 540 - 1, YY[M] / 960 - 1.4)], 1)
    gut = nd.binary_erosion(kern, iterations=5); l = b.sum(2)
    for _ in range(6):
        i = np.flatnonzero(gut.ravel())[::23]; M = np.zeros(gut.size, bool); M[i] = 1; M = M.reshape(gut.shape); C = np.linalg.lstsq(q(M), np.log(b[M] + 1), rcond=None)[0]
        A = nd.binary_erosion(kern, iterations=5); f = np.exp(q(A) @ C).sum(1); gut = np.zeros_like(A); gut[A] = nd_ok = np.abs(l[A] / f - 1) < .07
    H = huelle & ~schrift & ~band; H[:1380] = 0; mod = np.zeros_like(b); mod[H] = np.exp(q(H) @ C) - 1; v = np.where(H, nd.gaussian_filter(l, 1.5) / np.maximum(mod.sum(2), 1), 1); m = v < .915; m = nd.binary_opening(m, iterations=2); L, n = nd.label(nd.binary_dilation(m, iterations=6)); 
    if n == 0: return b, 0
    gr = nd.sum(m, L, range(1, n + 1)); m = np.isin(L, 1 + np.flatnonzero(gr > 500)) & H; m = nd.binary_fill_holes(m); rand = nd.binary_dilation(~huelle, iterations=14); m &= ~rand; m[:, 700 if n < 16972 else 380:] &= n < 16970
    return weich(b, m, mod + rng.normal(0, 2.2, (1920, 1080, 1)), 3), int(m.sum())
for n in range(16941, 16977):
    b = np.asarray(Image.open(f'{EIN}/{n:05d}.jpg').convert('RGB')).astype(np.float32); c, h = hals(b, n); s = 0
    if 16962 <= n <= 16975: c, s = spalt(c, n)
    if h or s: Image.fromarray(np.clip(c + .5, 0, 255).astype(np.uint8)).save(f'{AUS}/{n:05d}.jpg', quality=96, subsampling=2)
    print(n, h, s)
