"""Zweites Vorschaubild 1280 x 720 (ohne "Übersetz"): python3 bau/k1_dolmetscherin_titelbild2.py <bild bei 5:40 aus dem Film, 1920x1080> <aus.jpg>
Der Mund im Nacken groß rechts, links dunkel mit Schrift. Aus horror-figuren/ starten."""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
MX, MY, Z = 945, 480, .78          # Mitte des Mundes im Film, Vergrößerung
q = Image.open(sys.argv[1]).convert('RGB').crop((0, 0, 1920, 935))     # unten steht der Untertitel
q = q.resize((int(1920 * Z), int(935 * Z)), Image.LANCZOS)
x0, y0 = int(MX * Z - 890), int(MY * Z - 375)
y0 = min(max(y0, 0), q.height - 720)
im = q.crop((x0, y0, x0 + 1280, y0 + 720))
H = np.asarray(im, float); X, Y = np.meshgrid(np.arange(1280.), np.arange(720.))
mund = np.exp(-(((X - 890) / 400)**2 + ((Y - (MY * Z - y0)) / 430)**2)**3)[..., None]
grau = H.mean(2, keepdims=True) / 255
kalt = np.clip(grau * 1.9, 0, 1) * np.array([20, 120, 135.]) + np.array([2, 13, 20])
dunkel = np.clip((X - 120) / 620, .18, 1)[..., None]
out = np.clip(H * 1.28 + 6, 0, 255) * mund + kalt * dunkel * (1 - mund)
im = Image.fromarray(np.clip(out, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
S = '/tmp/dm-serif.ttf'; f0 = TTFont('web/schrift/dm-serif-display-latin-400-normal.woff2'); f0.flavor = None; f0.save(S)
W, R = '#fff6e4', '#ff7a1a'
for t, yy, n, c in [('Das ist', 50, 132, W), ('NICHT', 190, 178, R), ('unser', 388, 112, W), ('Kapitän!', 508, 132, W)]:
    f = ImageFont.truetype(S, n); d.text((44, yy), t, font=f, fill=c, stroke_width=11, stroke_fill='#03100f'); d.text((44, yy), t, font=f, fill=c, stroke_width=3, stroke_fill=c)
for g in (92, 88, 84, 78):
    im.save(sys.argv[2], quality=g, optimize=True)
    if os.path.getsize(sys.argv[2]) < 290e3: break
print(g, os.path.getsize(sys.argv[2]))
