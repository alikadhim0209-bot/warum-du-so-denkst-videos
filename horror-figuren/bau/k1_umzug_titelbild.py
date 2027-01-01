"""Titelbild 1080 x 1920: python3 bau/k1_umzug_titelbild.py <bild.jpg> <aus.jpg> [Entwurf 1 bis 3]
Bilder aus film/szenen-bilder.js ohne Schrift: 1 = Einstellung 27, 2 = Einstellung 11, 3 = Einstellung 19. Aus horror-figuren/ starten, braucht fonttools und brotli."""
import sys, os, io, numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
n = int(sys.argv[3]) if len(sys.argv) > 3 else 1; im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1920), Image.LANCZOS)
H = np.asarray(im, float); X, Y = np.meshgrid(np.linspace(0, 1, 1080), np.linspace(0, 1, 1920)); cx, cy = {1: (.5, .4), 2: (.5, .5), 3: (.5, .45)}[n]
k = (.42 + .75*np.exp(-((X - cx)**2/.16 + (Y - cy)**2/.09)))[..., None]; H = np.clip(((H/255 - .5)*1.12 + .53)*255*np.minimum(k, 1.08), 0, 255); im = Image.fromarray(H.astype('uint8')); d = ImageDraw.Draw(im)
f = TTFont('web/schrift/dm-serif-display-latin-400-normal.woff2'); f.flavor = None; b = io.BytesIO(); f.save(b); W, T = '#fff6e4', '#ffd23c'
for t, y, g, c in {1: [('WER LIEGT', 1420, 205, W), ('DA?', 1630, 260, T)], 2: [('DA WOHNT', 1400, 205, W), ('WER', 1610, 260, T)], 3: [('EIN ZIMMER', 1420, 200, W), ('ZU VIEL', 1620, 240, T)]}[n]:
    s = ImageFont.truetype(io.BytesIO(b.getvalue()), g); x = 540 - d.textlength(t, font=s)/2; y -= 30
    d.text((x, y), t, font=s, fill=c, stroke_width=16, stroke_fill='#05060f'); d.text((x, y), t, font=s, fill=c, stroke_width=3, stroke_fill=c)
for q in (92, 88, 84, 80, 74):
    im.save(sys.argv[2], quality=q, optimize=True)
    if os.path.getsize(sys.argv[2]) < 380e3: break
print(q, os.path.getsize(sys.argv[2]))
