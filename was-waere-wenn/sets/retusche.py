"""Entfernt kleine reinschwarze Flecken (ueberlappende Flaechen) aus fertigen Kulissen: python3 sets/retusche.py wohnzimmer_a ..."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as N
B = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'plates')
for n in sys.argv[1:]:
    f = f'{B}/{n}.jpg'; a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); m = a.max(2) < 26; L, k = N.label(m); out = np.zeros_like(m); c = 0
    for i, s in enumerate(N.find_objects(L), 1):
        h, w = s[0].stop - s[0].start, s[1].stop - s[1].start; q = (L[s] == i)
        if q.sum() < 12 or h > 45 or w > 45 or q.sum() < .55 * h * w: continue
        g = tuple(slice(max(0, z.start - 9), z.stop + 9) for z in s); ring = np.ones(a[g].shape[:2], bool); ring[N.binary_dilation(L[g] == i, iterations=4)] = False
        if np.median(a[g][ring].mean(1)) < 150: continue  # nur auf hellem Rahmen
        out[g] |= N.binary_dilation(L[g] == i, iterations=4); c += 1
    if c:
        idx = N.distance_transform_edt(out, return_distances=False, return_indices=True); hell = a.copy()
        lab, _ = N.label(out)
        for i, s in enumerate(N.find_objects(lab), 1):
            g = tuple(slice(max(0, z.start - 6), z.stop + 6) for z in s); ring = ~out[g]; v = a[g][ring]; v = v[v.mean(1) >= np.percentile(v.mean(1), 55)]; hell[g][lab[g] == i] = np.median(v, 0)
        sm = N.gaussian_filter(out.astype(np.float32), 1.2)[..., None]; a = a * (1 - sm) + hell * sm; Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f, quality=95, subsampling=0)
    print(n, c, 'Flecken')
