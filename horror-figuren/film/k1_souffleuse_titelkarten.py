"""Bewegte Titelkarten ueber der laufenden Handlung: python3 film/k1_souffleuse_titelkarten.py <build mit plan.json> <Bilderordner> <Zielordner> [fps 30]
Alle Zeiten haengen an der Einstellung, nicht an festen Sekunden. Im Zielordner liegen danach alle Bilder: unveraenderte als Verknuepfung, die mit Karte neu. Braucht pillow, fonttools, brotli."""
import json, math, os, random, sys
from concurrent.futures import ProcessPoolExecutor
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont
B, EIN, AUS = sys.argv[1:4]; FPS = int(sys.argv[4]) if len(sys.argv) > 4 else 30
S = '/tmp/dm-serif.ttf'; HIER = os.path.dirname(os.path.abspath(__file__))
# (Einstellung, Beginn in der Einstellung, Dauer, kleine Zeile, grosse Zeilen, Mitte x, Mitte y, Groesse) in Bildanteilen von 1920 x 1080
KARTEN = [(1, .15, 2.5, None, ['Sprich', 'NICHT', 'nach!'], .80, .36, 150), (13, .35, 2.3, 'Erster Akt', ['Die Regel'], .70, .22, 120), (36, .25, 2.3, 'Zweiter Akt', ['Kein Ausgang'], .66, .17, 120), (49, 1.25, 2.3, 'Dritter Akt', ['Ganz unten'], .81, .20, 120), (62, .15, 2.1, 'Letzter Akt', ['Die Hand'], .432, .145, 92)]
aus = lambda x: 1 - (1 - max(0, min(1, x)))**3
def karte(im, k, s):
    nr, t0, d, klein, gross, mx, my, gr = k; W, H = im.size; q = W / 1920; rein = aus(s / .38); weg = aus((d - s) / .30) if s > d - .30 else 1
    L = Image.new('RGBA', im.size); D = ImageDraw.Draw(L); f = ImageFont.truetype(S, round(gr * q)); z = gr * .98 * q; y = my * H - z * (len(gross) - 1) / 2; zufall = random.Random(3); x0 = mx * W; n = 0; breit = 0
    for g in gross:
        b = f.getlength(g); breit = max(breit, b); x = x0 - b / 2
        for c in g:
            u = aus((s - n * .028) / .34); n += 1; dreh = zufall.uniform(-1, 1)
            D.text((x + dreh * 60 * q * (1 - u), y - 130 * q * (1 - u) + 2.2 * q * math.sin(s * 3 + n)), c, font=f, anchor='lm', fill=((255, 50, 62) if g == 'NICHT' else (255, 240, 214)) + (round(255 * u * weg),)); x += f.getlength(c)
        y += z
    if klein:
        fk = ImageFont.truetype(S, round(52 * q)); D.text((x0, my * H - gr * .86 * q), klein, font=fk, anchor='mm', fill=(255, 70, 78, round(255 * aus((s - .25) / .35) * weg)))
        D.line([(x0 - breit / 2 * rein, my * H + gr * .62 * q), (x0 + breit / 2 * rein, my * H + gr * .62 * q)], fill=(255, 70, 78, round(230 * weg)), width=max(2, round(5 * q)))
    a = L.getchannel('A'); o = im.convert('RGB'); sch = Image.new('L', im.size); sch.paste(a, (round(4 * q), round(6 * q))); sch = sch.filter(ImageFilter.MaxFilter(2 * max(1, round(3 * q)) + 1)).filter(ImageFilter.GaussianBlur(5 * q)).point(lambda v: min(255, round(v * 1.25))); o.paste((6, 4, 10), (0, 0), sch); o.paste(L, (0, 0), L); return o
def eins(j): i, k, s = j; karte(Image.open(f'{EIN}/{i:05d}.jpg'), k, s).save(f'{AUS}/{i:05d}.jpg', quality=95, subsampling=0)
if __name__ == '__main__':
    F = TTFont(os.path.join(HIER, '../web/schrift/dm-serif-display-latin-400-normal.woff2')); F.flavor = None; F.save(S)
    os.makedirs(AUS, exist_ok=True); SZ = {q[0]: q[1] for q in json.load(open(B + '/plan.json'))['szenen']}; J = []
    for n in sorted(os.listdir(EIN)):
        i = int(n[:5]); t = i / FPS; k = next((k for k in KARTEN if 0 <= t - SZ[k[0]] - k[1] < k[2]), None); z = f'{AUS}/{n}'
        if os.path.lexists(z): os.remove(z)
        if k: J.append((i, k, t - SZ[k[0]] - k[1]))
        else: os.symlink(os.path.abspath(f'{EIN}/{n}'), z)
    with ProcessPoolExecutor(3) as P: list(P.map(eins, J, chunksize=8))
    print(len(J), 'Bilder mit Karte')
