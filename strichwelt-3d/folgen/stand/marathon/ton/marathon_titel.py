"""Schrift fuer das Vorschaubild: python3 marathon_titel.py ROH.jpg ZIEL.jpg (1280 x 720)"""
import sys, glob, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
a = Image.open(sys.argv[1]).convert('RGB').crop((0, 0, 1280, 720)); a.paste(a.crop((40, 0, 80, 26)), (0, 0)); a = ImageEnhance.Color(a).enhance(1.08)
f = subprocess.run(['fc-match', '-f', '%{file}', 'Archivo Black:bold'], capture_output=True, text=True).stdout
g = Image.new('L', (1, 720)); [g.putpixel((0, y), int(225 * max(0, 1 - y / 300) ** .8)) for y in range(720)]; a.paste(Image.new('RGB', a.size, '#0b2a7a'), (0, 0), g.resize(a.size))
d = ImageDraw.Draw(a); T = 'MIT DEM AUTO?!'; n = 200
while True:
    F = ImageFont.truetype(f, n); b = d.textbbox((0, 0), T, font=F, stroke_width=12)
    if b[2] - b[0] <= 1180: break
    n -= 2
x = (1280 - (b[2] - b[0])) / 2 - b[0]; d.text((x + 5, 22 - b[1] + 7), T, font=F, fill='#07122e', stroke_width=14, stroke_fill='#07122e'); d.text((x, 22 - b[1]), T, font=F, fill='#ffcf2e', stroke_width=12, stroke_fill='#07122e'); a.save(sys.argv[2], quality=92)
