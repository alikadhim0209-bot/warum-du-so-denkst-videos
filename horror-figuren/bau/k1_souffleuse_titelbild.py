"""Vorschaubild 1280 x 720: python3 bau/k1_souffleuse_titelbild.py <mit.jpg> <ohne Figuren.jpg> <aus.jpg>
Beide Bilder kommen aus Einstellung 58 mit window.TITEL = 1 und 2 (film/szenen-bilder.js, s 1.6, kam [[1.6,.86,-.50],[.83,.625,-1.45],39], ohne 1). Figuren bleiben in Farbe, alles dahinter wird nachtblau."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
G = (1280, 720); a, b = [Image.open(x).convert('RGB').resize((1408, 792), Image.LANCZOS).crop((128, 40, 1408, 760)) for x in sys.argv[1:3]]
A, B = [np.asarray(x.filter(ImageFilter.GaussianBlur(1.2)), float) for x in (a, b)]
m = Image.fromarray(((np.abs(A - B).max(2) > 16) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.3)); m.paste(0, (0, 540, 300, 720)); M = np.asarray(m, float)[..., None] / 255   # unten links schaut sonst nur der Haarknoten herein
H = np.asarray(a, float); y = H.mean(2, keepdims=True) / 255; F = np.clip(H * 1.12 + 4, 0, 255)
blau = np.clip(y * 1.05, 0, 1) * np.array([42, 96, 205.]) + np.array([3, 6, 22]); X, Y = np.meshgrid(np.linspace(0, 1, 1280), np.linspace(0, 1, 720)); blau *= (.45 + .75 * np.exp(-((X - .68)**2 / .07 + (Y - .42)**2 / .22)))[..., None]
schein = np.asarray(m.filter(ImageFilter.GaussianBlur(20)), float)[..., None] / 255 * (1 - M) * np.array([120, 24, 50]) * .8
im = Image.fromarray(np.clip(F * M + (blau + schein) * (1 - M), 0, 255).astype('uint8')); d = ImageDraw.Draw(im); S = '/tmp/dm-serif.ttf'; from fontTools.ttLib import TTFont; f0 = TTFont('web/schrift/dm-serif-display-latin-400-normal.woff2'); f0.flavor = None; f0.save(S)   # aus horror-figuren/ starten, braucht fonttools und brotli
schrift = lambda n: ImageFont.truetype(S, n); W, R = '#fff6e4', '#ff2b3d'
# drei Entwuerfe, klein verglichen; genommen: 1
ENTWURF = {1: [('Sprich', 30, 158, W), ('NICHT', 168, 196, R), ('nach!', 352, 158, W)], 2: [('SPRICH', 54, 132, W), ('NICHT', 186, 184, R), ('NACH!', 378, 132, W)], 3: [('Wer', 30, 150, W), ('flüstert', 168, 176, R), ('da?', 346, 150, W)]}[int(sys.argv[4]) if len(sys.argv) > 4 else 1]
for t, yy, n, c in ENTWURF: d.text((50, yy), t, font=schrift(n), fill=c, stroke_width=11, stroke_fill='#05060f'); d.text((50, yy), t, font=schrift(n), fill=c, stroke_width=3, stroke_fill=c)
for q in (92, 88, 84, 78):
    im.save(sys.argv[3], quality=q, optimize=True)
    if __import__('os').path.getsize(sys.argv[3]) < 290e3: break
print(S, q, __import__('os').path.getsize(sys.argv[3]))
