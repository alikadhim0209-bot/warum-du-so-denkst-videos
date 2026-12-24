"""Muender aus einem mundtest-Bogen stark vergroessert.  python3 film/zahnlupe.py bogen.jpg aus.jpg [spalten]"""
import sys
from PIL import Image
im = Image.open(sys.argv[1]); n = int((sys.argv[3:] or ['8'])[0]); W = im.width/n; z = 334*W/372; L = [im.crop((int(i*W + W*.2), int(j*z + z*.28), int(i*W + W*.8), int(j*z + z*.76))) for j in range(round(im.height/z)) for i in range(n)]; b, h = 440, int(440*L[0].height/L[0].width); k = 6
for t in range(0, len(L), 24):
    o = Image.new('RGB', (k*b, 4*h))
    for q, c in enumerate(L[t:t+24]): o.paste(c.resize((b, h), 3), (q % k*b, q//k*h))
    o.save(sys.argv[2].replace('.jpg', f'_{t//24}.jpg'), quality=90)
