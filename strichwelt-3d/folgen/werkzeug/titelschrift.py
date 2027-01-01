# Legt die Kanalschrift auf ein Titelbild: titelschrift.py KURZ Y ZEILE1 [ZEILE2] (nach titelbild.sh, aus dem Ordner folgen)
import sys, glob
from PIL import Image, ImageDraw, ImageFont
k, y, z = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
p = f'filme/{k}.titelbild.jpg'; im = Image.open(p).convert('RGB'); F = glob.glob('arbeit/*/src/node_modules/@fontsource/abril-fatface/files/abril-fatface-latin-400-normal.woff')[0]
lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
for i, s in enumerate(z):
    g = 200
    while ImageFont.truetype(F, g).getlength(s) > 940: g -= 5
    d.text((540, y + i * 190), s, font=ImageFont.truetype(F, g), fill=('#ffd21e', '#ffffff')[i % 2], anchor='mm', stroke_width=20, stroke_fill='#14101c')
lay = lay.rotate(2.5, resample=Image.BICUBIC, center=(540, y)); im.paste(lay, (0, 0), lay); im.save(p, quality=92)
