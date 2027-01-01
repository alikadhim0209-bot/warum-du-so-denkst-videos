"""Titelbild 1080 x 1920: python3 bau/k1_radio_titelbild.py <bild.jpg> <aus.jpg> [Entwurf 1 bis 3]
Bilder aus film/szenen-bilder.js ohne Schrift: 1 = Einstellung 30 (eigenes Bild, nur fuer das Titelbild), 2 = Einstellung 29 bei 1,345 s, 3 = Einstellung 29 bei 0,75 s. Aus horror-figuren/ starten, braucht fonttools und brotli."""
import sys, os, io, numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
n = int(sys.argv[3]) if len(sys.argv) > 3 else 1; im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920), Image.LANCZOS)
H = np.asarray(im, float); X, Y = np.meshgrid(np.linspace(0, 1, 1080), np.linspace(0, 1, 1920)); cx, cy = {1: (.5, .42), 2: (.5, .45), 3: (.5, .42)}[n]
k = (.50 + .70*np.exp(-((X - cx)**2/.25 + (Y - cy)**2/.12)))[..., None]; H = np.clip(((H/255 - .5)*1.12 + .53)*255*np.minimum(k, 1.10), 0, 255); im = Image.fromarray(H.astype('uint8')); d = ImageDraw.Draw(im)
f = TTFont('web/schrift/dm-serif-display-latin-400-normal.woff2'); f.flavor = None; b = io.BytesIO(); f.save(b); W, T = '#fff6e4', '#ff5a3c'
for t, y, g, c in {1: [('UM 2:14', 1330, 250, T), ('IST SCHLUSS', 1560, 178, W)], 2: [('SIE IST', 1380, 230, W), ('DRAN', 1590, 290, T)], 3: [('BLEIB', 1350, 250, W), ('AUF ROT', 1590, 240, T)]}[n]:
    s = ImageFont.truetype(io.BytesIO(b.getvalue()), g); x = 540 - d.textlength(t, font=s)/2; y -= 30
    d.text((x, y), t, font=s, fill=c, stroke_width=16, stroke_fill='#0a0408'); d.text((x, y), t, font=s, fill=c, stroke_width=3, stroke_fill=c)
for q in (92, 88, 84, 80, 74):
    im.save(sys.argv[2], quality=q, optimize=True)
    if os.path.getsize(sys.argv[2]) < 380e3: break
print(q, os.path.getsize(sys.argv[2]))
