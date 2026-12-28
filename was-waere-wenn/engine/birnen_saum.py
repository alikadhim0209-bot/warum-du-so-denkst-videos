#!/usr/bin/env python3
"""Lampen vor Nachthimmel: der helle Saum einer Birne liegt in den Stuetzbildern auf dem Himmel und bleibt in der Fahrt als Geisterring stehen.
Dieses Werkzeug ersetzt den Saum in den fertigen Stuetzbildern durch die Himmelsfarbe daneben und erneuert den Stand (fertige Clips werden neu gerechnet).
Aufruf: python3 engine/birnen_saum.py festplatz_a_feld [weitere Fahrten]    (einmal nach --final; ein zweiter Lauf schadet nicht)"""
import sys, os, json, glob, time, hashlib, numpy as np
from PIL import Image
from scipy.ndimage import label, find_objects, distance_transform_edt
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'build', 'fahrten')
for name in sys.argv[1:]:
    d = os.path.join(D, name); n = 0
    for p in sorted(glob.glob(d + '/k*.png')):
        a = np.asarray(Image.open(p).convert('RGB')).astype(np.int16).copy(); H, W = a.shape[:2]
        L, _ = label(a[..., 0] > 150); m = 0
        for i, s in enumerate(find_objects(L), 1):
            h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
            if not (3 <= h <= 90 and 3 <= w <= 90 and .4 < h / w < 2.5): continue
            y0, y1, x0, x1 = max(0, s[0].start - 16), min(H, s[0].stop + 16), max(0, s[1].start - 16), min(W, s[1].stop + 16)
            q = a[y0:y1, x0:x1]; b = L[y0:y1, x0:x1] == i
            if b.sum() < .5 * h * w: continue
            e = distance_transform_edt(~b); r = (e > 9) & (e < 15); blau = q[..., 2] > q[..., 0] + 25
            if blau[r].mean() < .7: continue                                    # nur Birnen vor Himmel
            f = np.median(q[r & blau], 0); z = (e > 0) & (e <= 9) & (q[..., 0] > f[0] + 2) & (q.sum(2) > f.sum() + 4)
            q[z] = f; m += 1
        if m: Image.fromarray(a.astype(np.uint8)).save(p + '.tmp.png', compress_level=3); os.replace(p + '.tmp.png', p); n += m
    j = os.path.join(d, 'fahrt.json'); F = json.load(open(j))
    if n: F['stand'] = hashlib.md5((F['stand'] + str(time.time())).encode()).hexdigest()[:8]; json.dump(F, open(j + '.tmp', 'w'), indent=1); os.replace(j + '.tmp', j)
    print(name, n, 'Birnen', flush=True)
