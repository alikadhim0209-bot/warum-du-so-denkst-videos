"""Folge 14: Oberflaechen des Pausenbrots (Krume, Kruste, Gurke, Koernung). Aufruf: python3 ep14-pausenbrot/brot/texturen.py  -> *.jpg daneben.
Je Bild: Farbe (<name>.jpg) und Hoehe (<name>_h.jpg, 128 = eben). Krume: Breite 0.8, Hoehe 1.0 der Brotlaenge, unten = flache Kante."""
import numpy as np, os
from scipy.ndimage import gaussian_filter as G, map_coordinates, zoom
from PIL import Image, ImageDraw
R = np.random.default_rng(14); D = os.path.dirname(os.path.abspath(__file__))
def rausch(h, w, s, wrap=False):
    a = G(R.normal(size=(h, w)), s, mode='wrap' if wrap else 'reflect'); return (a - a.mean()) / a.std()
def farbe(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
def mix(a, b, k): return a + (b - a) * np.clip(k, 0, 1)[..., None]
def save(n, rgb, h):
    Image.fromarray(np.clip(rgb, 0, 255).astype('u1')).save(os.path.join(D, n + '.jpg'), quality=90)
    Image.fromarray(np.clip(128 + h * 127, 0, 255).astype('u1')).save(os.path.join(D, n + '_h.jpg'), quality=92)

def krume(name, daumen):
    H, W = 2000, 1600; S = 2
    hm = np.zeros((H, W)); loch = np.zeros((H, W)); rand = np.zeros((H, W)); n1 = rausch(H, W, 6); n2 = rausch(H, W, 40); n3 = rausch(H, W, 1.4); n4 = rausch(H, W, 2.6)
    # Poren: viele kleine, wenige grosse, leicht nach oben gezogen, Rand unregelmaessig
    for r0, r1, n in ((4, 8, 2600), (8, 15, 1100), (15, 27, 300), (27, 46, 70)):
        for _ in range(n):
            r = R.uniform(r0, r1); x, y = R.uniform(0, W), R.uniform(0, H); a = R.uniform(0, 3.14); e = R.uniform(.5, .9); q = int(r * 1.7) + 3
            x0, x1, y0, y1 = int(max(0, x - q)), int(min(W, x + q)), int(max(0, y - q)), int(min(H, y + q))
            if x1 - x0 < 3 or y1 - y0 < 3: continue
            Y, X = np.mgrid[y0:y1, x0:x1]; dx, dy = X - x, Y - y; u, v = dx * np.cos(a) + dy * np.sin(a), (-dx * np.sin(a) + dy * np.cos(a)) / e
            w = np.arctan2(v, u); d = np.hypot(u, v) / (r * (1 + .15 * np.sin(2 * w + x) + .05 * np.sin(3 * w + y)))
            t = np.clip((1 - d) / .7, 0, 1); t = t * t * (3 - 2 * t); k = R.uniform(.5, 1) * min(1, .45 + r / 24)
            loch[y0:y1, x0:x1] = np.maximum(loch[y0:y1, x0:x1], t * k); rand[y0:y1, x0:x1] = np.maximum(rand[y0:y1, x0:x1], np.exp(-((d - 1.12) / .14) ** 2) * k * .8)
    c = np.broadcast_to(farbe('#dfba84'), (H, W, 3)).copy()
    c = mix(c, farbe('#cda06a'), .5 * np.clip(n2 * .5 + .4, 0, 1)); c = mix(c, farbe('#efd3a2'), .45 * np.clip(n1 * .6, 0, 1)); c = c * (1 + .035 * n3 + .03 * n4)[..., None]
    # Schrot und Koerner
    im = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(im)
    for _ in range(900):
        x, y, r = R.uniform(0, W), R.uniform(0, H), R.uniform(1.6, 4.6); dr.ellipse((x - r * 1.5, y - r, x + r * 1.5, y + r), fill=int(R.uniform(120, 255)))
    ko = G(np.asarray(im, float) / 255, .8); c = mix(c, farbe('#8a5a33'), ko * .75)
    c = mix(c, farbe('#f6e2b8'), rand * .7); c = mix(c, farbe('#9c6b3c'), loch * .92); c = mix(c, farbe('#6e4524'), np.clip(loch - .62, 0, 1) * 1.5)
    hm = -.75 * loch + .16 * rand + .05 * n1 * .5 + .035 * n3 + .1 * ko
    if daumen:   # DUs Daumenabdruck: Mitte u=.19, v=.60 (Bild: x=(u+.4)/.8, y=1-v), 0.115 x 0.165, etwas schraeg
        Y, X = np.mgrid[0:H, 0:W]; dx, dy = X - (.19 + .4) / .8 * W, Y - (1 - .60) * H; a = np.radians(-14); u, v = (dx * np.cos(a) + dy * np.sin(a)) / 122, (-dx * np.sin(a) + dy * np.cos(a)) / 172
        d = (np.abs(u) ** 2.2 + np.abs(v) ** 2.2) ** (1 / 2.2); m = np.clip((1 - d) / .16, 0, 1); m = m * m * (3 - 2 * m); wall = np.exp(-((d - 1.05) / .08) ** 2)
        # Rillen: Schleife um einen Punkt etwas ueber der Mitte
        rr = np.hypot(u * 1.05, np.where(v > -.12, (v + .12) * .62, (v + .12) * 1.05)); ril = np.sin(rr * 41 + 1.3 * np.sin(u * 3) + .35 * n1)
        c = mix(c, farbe('#c08a50'), m * .62); c = mix(c, farbe('#8f5c30'), m * np.clip(ril * 1.6 - .1, 0, 1) * .85); c = mix(c, farbe('#f3dcae'), wall * .55)
        hm = hm * (1 - .8 * m) + m * (-.30 - .20 * ril) + wall * .28
    save(name, c, G(hm, .7))

def kruste():
    H, W = 512, 2048; n1, n2, n3 = rausch(H, W, 34, 1), rausch(H, W, 9, 1), rausch(H, W, 1.6, 1)
    c = np.broadcast_to(farbe('#8a4a20'), (H, W, 3)).copy(); c = mix(c, farbe('#b86f30'), np.clip(n1 * .5 + .35, 0, 1) * .8); c = mix(c, farbe('#5a2b12'), np.clip(-n1 * .6 + n2 * .35 - .1, 0, 1) * .85)
    # feine Risse (Schrumpfrisse) aus der Kruemmung eines Rauschens
    z = rausch(H, W, 13, 1) + .35 * n2; ri = np.exp(-(np.abs(z) / .055) ** 1.2) * np.clip(rausch(H, W, 40, 1) * .8 + .5, 0, 1); c = mix(c, farbe('#3d1c0c'), ri * .75)
    bl = np.clip(rausch(H, W, 5, 1) - 1.5, 0, 1); c = mix(c, farbe('#d59048'), bl * 1.0)                    # Blasen
    me = np.clip(rausch(H, W, 60, 1) * .7 - .1, 0, 1) * np.clip(n3 * .6 + .55, 0, 1); c = mix(c, farbe('#f0dcb8'), me * .62)   # Mehl
    c = c * (1 + .06 * n3)[..., None]; save('kruste', c, .12 * n2 + .07 * n3 - .7 * ri + .5 * bl)

def koernung():
    a = .55 * rausch(512, 512, 1.1, 1) + .45 * rausch(512, 512, 3.2, 1); save('korn', np.repeat((128 + a * 30)[..., None], 3, 2), a * .28)

def gurke():
    N = 512; Y, X = np.mgrid[0:N, 0:N]; x, y = (X - N / 2) / (N / 2), (Y - N / 2) / (N / 2); r = np.hypot(x, y); w = np.arctan2(y, x)
    c = np.broadcast_to(farbe('#d9ec9a'), (N, N, 3)).copy(); c = mix(c, farbe('#b4d873'), np.clip((r - .55) / .25, 0, 1)); c = mix(c, farbe('#7fb84a'), np.clip((r - .84) / .05, 0, 1)); c = mix(c, farbe('#2f7a33'), np.clip((r - .91) / .03, 0, 1))
    stern = np.exp(-((((w * 3 / 6.2832 + .5) % 1) - .5) / .05) ** 2) * np.clip(1 - r / .5, 0, 1); c = mix(c, farbe('#f3fad0'), stern * .9); h = np.zeros((N, N)) - .12 * stern
    for i in range(27):
        a = i / 27 * 6.2832 + R.normal(0, .04); q = .42 + .07 * (i % 3 - 1); sx, sy = np.cos(a) * q, np.sin(a) * q; u, v = (x - sx) * np.cos(a) + (y - sy) * np.sin(a), -(x - sx) * np.sin(a) + (y - sy) * np.cos(a)
        d = np.hypot(u / .075, v / .034); k = np.clip((1.12 - d) / .2, 0, 1); c = mix(c, farbe('#f6f7cf'), k); c = mix(c, farbe('#93b85a'), np.exp(-((d - 1.1) / .16) ** 2) * .75); h += .4 * k
    n = rausch(N, N, 3); c = c * (1 + .025 * n)[..., None]; save('gurke', c, h + .03 * n)

krume('krume_o', True); krume('krume_u', False); kruste(); koernung(); gurke()
