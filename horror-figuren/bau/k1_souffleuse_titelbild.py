"""Vorschaubild 1280 x 720: python3 bau/k1_souffleuse_titelbild.py <mit.jpg> <ohne Figuren.jpg> <aus.jpg>
Beide Bilder kommen aus Einstellung 58 mit window.TITEL = 1 und 2 (film/szenen-bilder.js). Figuren bleiben in Farbe, alles dahinter wird nachtblau."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
G = (1280, 720); a, b = [Image.open(x).convert('RGB').resize((1408, 792), Image.LANCZOS).crop((128, 40, 1408, 760)) for x in sys.argv[1:3]]
A, B = [np.asarray(x.filter(ImageFilter.GaussianBlur(1.2)), float) for x in (a, b)]
m = Image.fromarray(((np.abs(A - B).max(2) > 16) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.3)); m.paste(0, (0, 540, 300, 720)); M = np.asarray(m, float)[..., None] / 255   # unten links schaut sonst nur der Haarknoten herein
H = np.asarray(a, float); y = H.mean(2, keepdims=True) / 255; F = np.clip(H * 1.12 + 4, 0, 255)
blau = np.clip(y * 1.05, 0, 1) * np.array([42, 96, 205.]) + np.array([3, 6, 22]); X, Y = np.meshgrid(np.linspace(0, 1, 1280), np.linspace(0, 1, 720)); blau *= (.45 + .75 * np.exp(-((X - .68)**2 / .07 + (Y - .42)**2 / .22)))[..., None]
schein = np.asarray(m.filter(ImageFilter.GaussianBlur(20)), float)[..., None] / 255 * (1 - M) * np.array([120, 24, 50]) * .8
im = Image.fromarray(np.clip(F * M + (blau + schein) * (1 - M), 0, 255).astype('uint8')); d = ImageDraw.Draw(im); S = '/tmp/montserrat-800.ttf'; from fontTools.ttLib import TTFont; f0 = TTFont('web/schrift/montserrat-latin-800-normal.woff2'); f0.flavor = None; f0.save(S)   # aus horror-figuren/ starten, braucht fonttools und brotli
schrift = lambda n: ImageFont.truetype(S, n)
for t, yy, n, c in [('SPRICH', 62, 122, '#ffffff'), ('NICHT', 190, 168, '#ff2b3d'), ('NACH!', 372, 122, '#ffffff')]: d.text((56, yy), t, font=schrift(n), fill=c, stroke_width=12, stroke_fill='#05060f')
for q in (92, 88, 84, 78):
    im.save(sys.argv[3], quality=q, optimize=True)
    if __import__('os').path.getsize(sys.argv[3]) < 290e3: break
print(S, q, __import__('os').path.getsize(sys.argv[3]))
