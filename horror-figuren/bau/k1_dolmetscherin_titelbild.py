"""Vorschaubild 1280 x 720: python3 bau/k1_dolmetscherin_titelbild.py <mit.jpg> <ohne Figuren.jpg> <aus.jpg> [Entwurf 1-3]
Beide Bilder 1920 x 1080 aus derselben Einstellung, einmal mit, einmal ohne Figuren. Figuren bleiben in Farbe, dahinter wird alles petrol, das Licht um sie orange."""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
a, b = [Image.open(x).convert('RGB').crop((0, 60, 1813, 1080)).resize((1280, 720), Image.LANCZOS) for x in sys.argv[1:3]]
A, B = [np.asarray(x.filter(ImageFilter.GaussianBlur(1.2)), float) for x in (a, b)]
m = Image.fromarray(((np.abs(A - B).max(2) > 14) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.3))
M = np.asarray(m, float)[..., None] / 255
H = np.asarray(a, float); y = H.mean(2, keepdims=True) / 255; F = np.clip(H * 1.14 + 5, 0, 255)
X, Y = np.meshgrid(np.linspace(0, 1, 1280), np.linspace(0, 1, 720))
hin = np.clip(y * 1.1, 0, 1) * np.array([18, 128, 136.]) + np.array([2, 16, 22]); hin *= (.45 + .8 * np.exp(-((X - .70)**2 / .08 + (Y - .40)**2 / .25)))[..., None]
schein = np.asarray(m.filter(ImageFilter.GaussianBlur(22)), float)[..., None] / 255 * (1 - M) * np.array([235, 104, 20]) * .75
im = Image.fromarray(np.clip(F * M + (hin + schein) * (1 - M), 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
S = '/tmp/dm-serif.ttf'; f0 = TTFont('web/schrift/dm-serif-display-latin-400-normal.woff2'); f0.flavor = None; f0.save(S)   # aus horror-figuren/ starten
W, R = '#fff6e4', '#ff7a1a'
ENTWURF = {1: [('Übersetz', 48, 138, W), ('das', 196, 138, W), ('NICHT!', 346, 190, R)], 2: [('Übersetz das', 60, 100, W), ('NICHT!', 180, 214, R)], 3: [('ÜBERSETZ', 60, 112, W), ('DAS NICHT!', 210, 112, R)]}[int(sys.argv[4]) if len(sys.argv) > 4 else 1]
for t, yy, n, c in ENTWURF:
    f = ImageFont.truetype(S, n); d.text((44, yy), t, font=f, fill=c, stroke_width=11, stroke_fill='#03100f'); d.text((44, yy), t, font=f, fill=c, stroke_width=3, stroke_fill=c)
for q in (92, 88, 84, 78):
    im.save(sys.argv[3], quality=q, optimize=True)
    if os.path.getsize(sys.argv[3]) < 290e3: break
print(q, os.path.getsize(sys.argv[3]))
