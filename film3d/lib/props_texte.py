"""Screens and papers in the wording of the episode scripts (episodes/*.json): webseite, email, taschenrechner, karte, notiz, big-type versions of zettel, vertrag, rechnung, bon, folie ...
props_gfx.graphic() asks adapt(kind, data) first.  All text is fitted as large as the sheet allows; unknown keys are ignored.  `form` = handy | laptop | quer | a4 | karte ... picks the shape."""
import os, math, re, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import props_gfx as G
from props_gfx import F, tw, fit, wrap, paper, handwrite, hexc, rr, PW, PH
FOTO = os.path.join(G.R, 'assets', 'props', 'fotos')
HAND = dict(lena='hand7', ruth='kalam', karim='druck', viktor='kalam7', jonas='gochi', emil='kind', falk='alt', alt='kalam')
INK = (24, 40, 110); BLACK = (28, 30, 36)
SPEC = '★✓▶→'
# ------------------------------------------------------------------ type
def _w(t, f): return sum(f.size*1.02 if c in SPEC else 0 for c in t)+tw(''.join(c for c in t if c not in SPEC), f)
def T(d, x, y, t, f, fill, anchor='lm', star=None):
    """text with the glyphs my fonts lack (star, tick, play, arrow); y = middle line"""
    if not any(c in SPEC for c in t): d.text((x, y), t, font=f, fill=fill, anchor=anchor); return
    w = _w(t, f); x -= dict(l=0, m=w/2, r=w)[anchor[0]]; s = f.size
    for part in re.split('(['+SPEC+'])', t):
        if not part: continue
        if part in SPEC:
            c = (x+s*.51, y); r = s*.46
            if part == '★': d.polygon([(c[0]+r*(1 if i % 2 == 0 else .42)*math.sin(i*math.pi/5), c[1]-r*(1 if i % 2 == 0 else .42)*math.cos(i*math.pi/5)) for i in range(10)], fill=star or (240, 170, 30))
            elif part == '▶': d.polygon([(c[0]-r*.6, c[1]-r*.8), (c[0]+r*.8, c[1]), (c[0]-r*.6, c[1]+r*.8)], fill=fill)
            elif part == '✓': d.line([(c[0]-r*.8, c[1]), (c[0]-r*.2, c[1]+r*.65), (c[0]+r*.9, c[1]-r*.85)], fill=fill, width=max(3, int(s*.12)), joint='curve')
            else: d.line([(c[0]-r*.8, c[1]), (c[0]+r*.7, c[1])], fill=fill, width=max(3, int(s*.09))); d.line([(c[0]+r*.2, c[1]-r*.5), (c[0]+r*.8, c[1]), (c[0]+r*.2, c[1]+r*.5)], fill=fill, width=max(3, int(s*.09)), joint='curve')
            x += s*1.02
        else: d.text((x, y), part, font=f, fill=fill, anchor='lm'); x += tw(part, f)
def Fit(t, n, s, w, lo=16):
    while s > lo and _w(t, F(n, s)) > w: s *= .97
    return F(n, s)
def wrap2(t, f, w):
    out = []
    for p in str(t).split('\n'):
        cur = ''
        for q in p.split(' '):
            if cur and _w(cur+' '+q, f) > w: out.append(cur); cur = q
            else: cur = cur+' '+q if cur else q
        out.append(cur)
    return out
def block(t, n, w, h, hi=400, lead=1.12, lo=20, brk=True):
    """largest size at which the text fits into w x h -> (size, lines).  Prefers the given line breaks unless wrapping makes the type much larger"""
    def best(split):
        s = hi
        while s > lo:
            f = F(n, s); ls = wrap2(t, f, w) if split else str(t).split('\n')
            if max(_w(l, f) for l in ls) <= w and len(ls)*s*lead <= h: return s, ls
            s *= .97
        return lo, wrap2(t, F(n, lo), w)
    a = best(False)
    if not brk: return a
    b = best(True); return b if b[0] > a[0]*1.18 else a
def hand_lines(im, ls, x, y, n, s, col=INK, lead=1.1, seed=1, cw=None, wob=1., slope=0., bold=0):
    """handwritten lines -> boxes [(x0, y0, x1, y1)]"""
    B = []; d = ImageDraw.Draw(im)
    for i, l in enumerate(ls):
        w = _w(l, F(n, s))*1.03; xx = x if cw is None else x+(cw-w)/2
        for part in re.split('(['+SPEC+'])', l):
            if part and part in SPEC: T(ImageDraw.Draw(im), xx, y+s*.62, part, F('inter7', s*.8), col, star=col); xx += s*.95
            elif part:
                for k in range(1+bold): handwrite(im, (xx+k*s*.014, y+k*s*.010), part, n, s, col, None, seed=seed+i*7, wobble=wob, slope=slope)
                xx += tw(part, F(n, s))*1.04
        B.append((x if cw is None else x+(cw-w)/2, y, (x if cw is None else x+(cw-w)/2)+w, y+s*1.05)); y += s*lead
    return B
def info(im, **k):
    for a, b in k.items(): im.info[a] = json.dumps(b)
    return im
def circled(im, ls, B, word, n, s, col=(196, 30, 34)):
    for l, b in zip(ls, B):
        if word and word in l: x0 = b[0]+_w(l[:l.index(word)], F(n, s))*1.075; w = _w(word, F(n, s))*1.05; G.pen_circle(im, (x0+w/2, (b[1]+b[3])/2+s*.10), w/2+s*.30, s*.62, col, max(8, s*.07), 3); return
# ------------------------------------------------------------------ screens
def _zeile_card(d, im, x0, y, x1, h, t, f, fill=(22, 26, 34), bg=(255, 255, 255), anchor='l'): rr(d, (x0, y, x1, y+h), 34, fill=bg); T(d, x0+46 if anchor == 'l' else (x0+x1)/2, y+h/2, t, f, fill, 'lm' if anchor == 'l' else 'mm')
def webseite(titel='', zeilen=(), form='handy', farbe='#23405c', uhr='14:32', **k):
    """neutral app / web page: big title, lines as cards"""
    c = hexc(farbe); zeilen = list(zeilen)
    if form == 'laptop':
        w, h = 1920, 1080; im = Image.new('RGB', (w, h), (244, 245, 248)); d = ImageDraw.Draw(im); d.rectangle([0, 0, w, 74], fill=(222, 225, 231)); [d.ellipse([34+i*46, 26, 58+i*46, 50], fill=q) for i, q in enumerate(((225, 96, 86), (232, 184, 70), (98, 188, 92)))]; rr(d, (230, 14, w-230, 60), 22, fill=(250, 251, 252))
        m = re.match(r'(PLATZ\s+)([\d.]+)(.*)', titel)
        if m:
            T(d, 110, 215, 'PLATZ', F('inter7', 120), (110, 118, 132)); T(d, 100, 480, m[2], Fit(m[2], 'inter9', 430, 1180 if not m[3] else 760), c)
            if m[3]: T(d, 100+_w(m[2], Fit(m[2], 'inter9', 430, 760))+50, 540, m[3].strip(), Fit(m[3].strip(), 'inter9', 200, 1050), c)
            d.line([(100, 700), (w-100, 700)], fill=(208, 212, 220), width=5); y = 800
            for z in zeilen[:2]:
                if z.isupper(): f = Fit(z, 'inter9', 130, 1000); q = _w(z, f); rr(d, (100, y+42, 180+q, y+212), 26, fill=(190, 44, 40)); T(d, 140, y+127, z, f, (255, 255, 255)); y += 230
                else: T(d, 100, y, z, Fit(z, 'inter7', 118, 1300), (34, 40, 52)); y += 40 if any(q.isupper() for q in zeilen) else 150
            return im
        d.rectangle([0, 74, w, 300], fill=c); T(d, 100, 190, titel, Fit(titel, 'inter7', 130, w-200), (255, 255, 255)); y = 380; n = len(zeilen); H = min(300, (h-420)/max(1, n)-30); s = min(Fit(z, 'inter9', 190, w-320).size for z in zeilen) if zeilen else 100
        for z in zeilen: _zeile_card(d, im, 100, y, w-100, H, z, F('inter9', min(s, H*.62))); y += H+30
        return im
    im = Image.new('RGB', (PW, PH), (240, 242, 246)); d = ImageDraw.Draw(im); frei = 'FREIGEBEN' in titel; stern = '★' in titel; f = None
    s, ls = block(titel, 'inter9', PW-120, 430, 190, 1.12); hh = 210+len(ls)*s*1.12+70; d.rectangle([0, 0, PW, hh], fill=(168, 40, 38) if frei else c); G._status(d, uhr); y = 200+s*.56
    for l in ls: T(d, 60, y, l, F('inter9', s), (255, 255, 255)); y += s*1.12
    y = hh+50; txt = '\n'.join(zeilen); fl = len(zeilen) > 1 and all(len(z) > 18 for z in zeilen) or 'Grund' in txt
    if fl:      # running text on one card
        s, ls = block(txt.replace('\n', ' ') if 'Grund' not in txt else txt.replace(':', ':\n', 1).replace('Grund:', 'Grund:\n', 1).replace(',\n', ', '), 'inter7', PW-190, 1000, 150, 1.2); H = len(ls)*s*1.2+110; rr(d, (40, y, PW-40, y+H), 40, fill=(255, 255, 255)); yy = y+55+s*.6
        for l in ls: T(d, 95, yy, l, F('inter7', s), (112, 120, 134) if l.strip().endswith(':') else (22, 26, 34)); yy += s*1.2
        y += H+40
    else:
        for i, z in enumerate(zeilen):
            m = re.match(r'(\d\d:\d\d)\s+(.*)', z); tan = '•' in z; H = 250
            if m: rr(d, (40, y, PW-40, y+H), 40, fill=(255, 255, 255)); T(d, 90, y+85, m[2], Fit(m[2], 'inter9', 120, PW-200), (22, 26, 34)); T(d, 90, y+185, m[1]+' Uhr', F('inter6', 74), (112, 120, 134)); d.ellipse([PW-180, y+80, PW-90, y+170], outline=(60, 170, 100), width=12)
            elif tan and len(zeilen) == 1: H = 420; rr(d, (40, y, PW-40, y+H), 40, fill=(255, 255, 255)); [d.ellipse([110+j*140+(80 if j > 2 else 0), y+155, 200+j*140+(80 if j > 2 else 0), y+245], fill=(24, 30, 42)) for j in range(6)]; T(d, PW/2, y+340, 'Zum Anzeigen tippen', F('inter6', 56), (120, 127, 140), 'mm')
            elif tan: rr(d, (40, y, PW-40, y+H), 40, fill=(255, 255, 255)); T(d, 90, y+H/2, 'TAN', F('inter9', 110), (22, 26, 34)); [d.ellipse([400+j*88+(40 if j > 2 else 0), y+H/2-30, 460+j*88+(40 if j > 2 else 0), y+H/2+30], fill=(24, 30, 42)) for j in range(6)]
            else: f = Fit(z, 'inter9', 190 if len(z) < 12 else 130, PW-190); H = max(230, f.size*1.9); _zeile_card(d, im, 40, y, PW-40, H, z, f)
            y += H+34
    if frei: rr(d, (40, y+20, PW-40, y+230), 100, fill=(38, 140, 82)); T(d, PW/2, y+125, 'FREIGEBEN', F('inter9', 104), (255, 255, 255), 'mm')
    rr(d, (370, PH-38, 710, PH-26), 6, fill=(60, 64, 74)); return im
def email(von='', betreff='', text='', zeit='', nah=False, **k):
    w, h = 1920, 1080; im = Image.new('RGB', (w, h), (250, 250, 252)); d = ImageDraw.Draw(im); d.rectangle([0, 0, w, 84], fill=(38, 58, 84)); T(d, 60, 42, 'Posteingang', F('inter6', 48), (255, 255, 255)); d.ellipse([70, 130, 190, 250], fill=(150, 96, 60)); T(d, 130, 190, von[:1], F('inter7', 76), (255, 255, 255), 'mm')
    T(d, 230, 160, von, F('inter7', 66), BLACK); T(d, 230, 232, betreff, F('inter6', 58), (96, 104, 118)); T(d, w-60, 160, zeit, F('inter6', 54), (120, 126, 138), 'rm'); d.line([(60, 300), (w-60, 300)], fill=(214, 218, 226), width=4)
    ls = text.split('\n'); s = min(Fit(l, 'inter9', 300, w-160).size for l in ls); s = min(s, 700/len(ls)/1.25); y = 330+(h-360)/2-(len(ls)-1)*s*.65; B = []
    for l in ls: T(d, 80, y, l, F('inter9', s), BLACK); B.append((60, y-s*.6, 90+_w(l, F('inter9', s)), y+s*.6)); y += s*1.3
    if len(ls) > 1: G.marker(im, B[-1], (255, 226, 90), 3)
    return im
def taschenrechner(zeile='', ergebnis='', quer=False, zeige=True, uhr='14:32', **k):
    """calculator app; quer = landscape image (already rotated for the phone lying on its side)"""
    if quer:
        w, h = PH, PW; im = Image.new('RGB', (w, h), (18, 20, 25)); d = ImageDraw.Draw(im); T(d, w-130, 200, zeile, Fit(zeile, 'inter6', 190, w-300), (170, 176, 188), 'rm')
        if zeige: T(d, w-130, 500, ergebnis, Fit(ergebnis, 'inter9', 330, w-260), (255, 255, 255), 'rm')
        else: T(d, w-130, 500, '=', F('inter9', 260), (90, 96, 108), 'rm')
        for r in range(2):
            for i, t in enumerate(('7 8 9 0 , ÷ ×' if r == 0 else '4 5 6 1 2 − =').split()): x = 150+i*300; rr(d, (x, 720+r*170, x+260, 860+r*170), 60, fill=(236, 146, 38) if i > 4 else (52, 56, 66)); T(d, x+130, 790+r*170, t, F('inter6', 84), (255, 255, 255), 'mm')
        return im.rotate(90, expand=True)
    im = Image.new('RGB', (PW, PH), (18, 20, 25)); d = ImageDraw.Draw(im); G._status(d, uhr); T(d, PW-70, 420, zeile, Fit(zeile, 'inter6', 190, PW-140), (176, 182, 194), 'rm')
    if ' ' in ergebnis and re.search('[a-z]', ergebnis): a, b = ergebnis.split(' € ', 1); s = Fit(a+' €', 'inter9', 330, PW-140); T(d, PW-70, 700, a+' €', s, (255, 255, 255), 'rm'); T(d, PW-70, 930, b, Fit(b, 'inter9', 200, PW-140), (244, 120, 90), 'rm')
    else: T(d, PW-70, 740, ergebnis, Fit(ergebnis, 'inter9', 330, PW-140), (255, 255, 255), 'rm')
    for r, row in enumerate(('7 8 9 ÷', '4 5 6 ×', '1 2 3 −', '0 , = +')):
        for i, t in enumerate(row.split()): c = (150+i*260, 1230+r*265); d.ellipse([c[0]-112, c[1]-112, c[0]+112, c[1]+112], fill=(236, 146, 38) if i == 3 or t == '=' else (52, 56, 66)); T(d, *c, t, F('inter6', 104), (255, 255, 255), 'mm')
    rr(d, (370, PH-38, 710, PH-26), 6, fill=(235, 238, 245)); return im
def depot(gewinn='+100 €', datum='', zeilen=(), seed=3, uhr='14:32', **k):
    im = G.grad(PW, PH, (16, 20, 30), (9, 11, 17)); d = ImageDraw.Draw(im); G._status(d, uhr); up = not gewinn.startswith('-'); c = (56, 208, 128) if up else (240, 78, 76); T(d, 60, 330, gewinn, Fit(gewinn, 'inter9', 260, PW-120), c)
    if datum: f = Fit(datum, 'inter9', 128, PW-120); T(d, 60, 540, datum[:1].upper()+datum[1:], f, (248, 249, 252))
    t, v = G._curve(1 if up else -1, seed=seed); x = 40+t*(PW-80); y0, y1 = 670, 1080; q = y1-(v-v.min())/(v.max()-v.min())*(y1-y0); m = Image.new('L', (PW, PH), 0); ImageDraw.Draw(m).polygon([*zip(x, q), (x[-1], y1+60), (x[0], y1+60)], fill=56); im.paste(Image.new('RGB', (PW, PH), c), (0, 0), m); d.line([*zip(x, q)], fill=c, width=13, joint='curve'); d.ellipse([x[-1]-22, q[-1]-22, x[-1]+22, q[-1]+22], fill=c); y = 1190
    for z in zeilen:
        m = re.match(r'(Kauf|Verkauf|Start:|Jetzt:|Wert dahinter:)\s+(.*)', z); rr(d, (40, y, PW-40, y+245), 34, fill=(28, 34, 48))
        if m and len(z) > 11: T(d, 85, y+66, m[1].rstrip(':'), F('inter6', 66), (160, 168, 186)); T(d, 85, y+162, m[2], Fit(m[2], 'inter9', 118, PW-170), (246, 248, 252))
        elif ', ' in z: a, b = z.split(', ', 1); T(d, 85, y+66, a, F('inter6', 66), (160, 168, 186)); T(d, 85, y+162, b, F('inter9', 118), (246, 248, 252))
        else: T(d, 85, y+122, z, Fit(z, 'inter9', 118, PW-170), (246, 248, 252))
        y += 275
    rr(d, (370, PH-38, 710, PH-26), 6, fill=(235, 238, 245)); return im
def chat2(messages=(), name='Jonas', status='online', uhr=None, bild=None, **k):
    M = [(m.get('von', 'er'), m.get('text', ''), m.get('zeit', '')) if isinstance(m, dict) else m for m in messages]; uhr = uhr or (M[-1][2] if M and len(M[-1]) > 2 and M[-1][2] else '14:32')
    if not any(m[1].startswith('Foto:') for m in M): return G.chat([(m[0] if m[0] in ('ich', 'datum') else 'sie',)+tuple(m[1:]) for m in M], name, status, uhr, groesse=100 if any(m[0] == 'datum' for m in M) else 118 if sum(len(m[1]) for m in M) < 90 else 104)
    im = G.chat([], name, status, uhr); d = ImageDraw.Draw(im); y = 330
    for v, t, z in M:
        if t.startswith('Foto:'): p = Image.open(foto_fuer('hotelbett')).convert('RGB'); w = 800; h = 600; s = max(w/p.width, h/p.height); p = p.resize((int(p.width*s)+1, int(p.height*s)+1)); p = p.crop(((p.width-w)//2, (p.height-h)//2, (p.width-w)//2+w, (p.height-h)//2+h)); rr(d, (44, y, 44+w+24, y+h+24), 40, fill=(255, 255, 255)); k_ = Image.new('L', (w, h), 0); ImageDraw.Draw(k_).rounded_rectangle([0, 0, w-1, h-1], 32, fill=255); im.paste(p, (56, y+12), k_); y += h+54
        else:
            f = F('inter6', 112); ls = wrap(t, f, 850); w = max(tw(l, f) for l in ls)+84; h = len(ls)*132+100; rr(d, (44, y, 44+w, y+h), 46, fill=(255, 255, 255)); [d.text((86, y+26+i*132), l, font=f, fill=(22, 24, 30)) for i, l in enumerate(ls)]; T(d, 44+w-36, y+h-38, z, F('inter', 46), (130, 134, 142), 'rm'); y += h+30
    return im
def folie2(titel='', zeilen=(), name='', hervorheben='', form='laptop', **k):
    """slide; lines 'Label: number' become bars"""
    w, h = 1920, 1080; im = Image.new('RGB', (w, h), (250, 250, 251)); d = ImageDraw.Draw(im); c = (24, 66, 110); o = (226, 118, 36); num = [re.match(r'(.+?):\s*([\d.]+)$', z) for z in zeilen]; dj = name == 'DJ'
    if dj: im = Image.new('RGB', (w, h), (22, 24, 32)); d = ImageDraw.Draw(im); c = (240, 242, 248)
    s, ls = block(titel, 'inter9', w-200, 250 if any(num) else 420, 230, 1.1); y = 90+s*.55
    for l in ls: T(d, 100, y, l, F('inter9', s), c); y += s*1.1
    y += 10-s*.45; d.rectangle([104, y, 520, y+14], fill=o); y += 60
    if any(num):
        M = [(m[1], float(m[2].replace('.', '')), m[2]) for m in num if m]; mx = max(v for _, v, _ in M); rh = (h-y-60)/len(M)
        for (a, v, z), r in zip(M, zeilen):
            low = v < mx*.5; q = (206, 44, 38) if low else c; T(d, 100, y+rh/2, a, F('inter9', 120), q if low else (38, 44, 56)); x0 = 640; x1 = x0+780*v/mx; d.rectangle([x0, y+rh*.16, x1, y+rh*.84], fill=q); T(d, x1+40, y+rh/2, z, F('inter9', 170 if low else 130), q if low else (38, 44, 56)); y += rh
        return im
    if dj:
        r = np.random.default_rng(3); n = 64
        for i in range(n): a = 40+190*abs(math.sin(i*.35)+.5*r.normal()); d.rectangle([110+i*26.5, 560-a/2, 124+i*26.5, 560+a/2], fill=(70, 200, 150) if i < 24 else (84, 90, 108))
        x = 110
        for z in zeilen: f = F('inter7', 96); q = _w(z, f)+90; rr(d, (x, 780, x+q, 950), 50, fill=(48, 54, 70)); T(d, x+45, 865, z, f, (235, 238, 244)); x += q+36
        return im
    frei = h-y-(260 if name else 60); s = min([Fit(z, 'inter7', 190, w-320).size for z in zeilen]+[frei/max(1, len(zeilen))/1.2])
    for z in zeilen: d.ellipse([110, y+s*.6-18, 146, y+s*.6+18], fill=o); T(d, 200, y+s*.6, z, F('inter7', s), (38, 44, 56)); y += s*1.25
    if name: f = F('inter9', 170); q = _w(name, f); rr(d, (w-q-200, h-270, w-60, h-50), 30, fill=c); T(d, w-130, h-160, name, f, (255, 255, 255), 'rm')
    return im
# ------------------------------------------------------------------ papers
def karte(text='', w=1500, h=1000, stil=None, farbe=None, rand=True, marge=.075, **k):
    """card, sign or label; stil druck (type) | hand | kind; first line bold when there are more"""
    im = paper(w, h, hexc(farbe) if farbe else (250, 249, 244), 3, .8); d = ImageDraw.Draw(im); mg = w*marge; stil = stil or 'druck'
    if stil == 'druck':
        if rand: rr(d, (w*.025, w*.025, w-w*.025, h-w*.025), w*.02, outline=(70, 78, 92), width=max(4, int(w*.004)))
        ls = text.split('\n'); s, L = block(text, 'inter7', w-2*mg, h-.15*w, 700, 1.16)
        if len(ls) > 1 and L == ls: H = [Fit(l, 'inter9' if i == 0 or l.isupper() else 'inter7', s*1.35, w-2*mg).size for i, l in enumerate(ls)]; H = [min(H[0], s*1.35)]+[min(q, s*1.12) for q in H[1:]]
        else: H = [s]*len(L)
        tot = sum(H)*1.16; kf = min(1, (h-.12*w)/tot); y = (h-tot*kf)/2
        for i, l in enumerate(L): z = H[i]*kf; T(d, w/2, y+z*.58, l, F('inter9' if i == 0 or l.isupper() else 'inter7', z), (24, 30, 42), 'mm'); y += z*1.16
        return im
    n = 'kind' if stil == 'kind' else HAND.get(stil, 'hand7'); lead = 1.0 if n == 'hand7' else 1.12; s, L = block(text, n, w-2.1*mg, h-1.7*mg, 640, lead); hand_lines(im, L, mg, (h-len(L)*s*lead)/2, n, s, (178, 40, 60) if stil == 'kind' else INK, lead, 5, w-2*mg, bold=1)
    if stil == 'kind': herz(im, (w*.88, h*.80), w*.045); herz(im, (w*.10, h*.20), w*.035)
    return im
def herz(im, c, r, col=(214, 46, 66)):
    t = np.linspace(0, 2*math.pi, 60); ImageDraw.Draw(im).polygon([(c[0]+r*16*math.sin(a)**3/16, c[1]-r*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))/16) for a in t], fill=col)
def _sticker(im, src, box, seed=1, ang=0.):
    """glued-on cut-out photo with white edge and soft shadow"""
    x0, y0, x1, y1 = [int(v) for v in box]; w, h = x1-x0, y1-y0; p = Image.open(src).convert('RGB'); s = max(w/p.width, h/p.height); p = p.resize((int(p.width*s)+1, int(p.height*s)+1), Image.LANCZOS); p = p.crop(((p.width-w)//2, (p.height-h)//2, (p.width-w)//2+w, (p.height-h)//2+h)); e = max(5, w//40); q = Image.new('RGBA', (w+2*e, h+2*e), (252, 252, 250, 255)); q.paste(p, (e, e)); q = q.rotate(ang, expand=True, resample=Image.BICUBIC); a = q.split()[3]; sh = Image.new('L', im.size, 0); sh.paste(a, (x0-e+7, y0-e+11)); sh = sh.filter(ImageFilter.GaussianBlur(9)); im.paste(Image.new('RGB', im.size, (92, 90, 86)), (0, 0), sh.point(lambda v: int(v*.5))); im.paste(q.convert('RGB'), (x0-e, y0-e), a)
def zettel2(text='', fotos=(), handschrift='lena', rueckseite=False, eingekreist='', form='hoch', farbe=None, liniert=False, tinte=None, **k):
    """hand-written sheet (white).  fotos = cut-outs glued next to the lines; eingekreist = word with a red ring"""
    n = HAND.get(str(handschrift), 'hand7') if not isinstance(handschrift, bool) else 'hand7'; w, h = dict(hoch=(1200, 1500), quer=(1500, 1050), quadrat=(1200, 1200), a4=(1240, 1754), schmal=(1000, 1700), pappe=(1500, 1500))[form]; col = tinte or (INK if n not in ('druck', 'kalam7') else (30, 32, 44)); lead = 1.0 if n == 'hand7' else 1.12
    im = paper(w, h, hexc(farbe) if farbe else (250, 248, 240), 7, 1.2); d = ImageDraw.Draw(im); mg = 90
    if rueckseite: a = np.asarray(im, 'f4'); im = Image.fromarray((a-np.asarray(zettel2(**{**k, 'text': 'Mehl\nKochsalz\nEier', 'fotos': [{'produkt': p} for p in ('Mehl', 'Kochsalz', 'Eier')], 'form': form}).transpose(Image.FLIP_LEFT_RIGHT).filter(ImageFilter.GaussianBlur(9)).convert('L'), 'f4')[..., None]*-.055-13).clip(0, 255).astype('u1')); return im
    if liniert:
        for y in range(150, h, 100): d.line([(0, y), (w, y)], fill=(196, 208, 226), width=3)
    ls = text.split('\n'); fotos = [f for f in fotos if f]
    if fotos and len(fotos) >= len(ls):         # one row per product
        rh = (h-2*60)/len(ls); ph = rh*.84
        for i, (l, f) in enumerate(zip(ls, fotos)):
            y = 60+i*rh; _sticker(im, foto_fuer(f.get('produkt', l)), (w-80-ph*.92, y+rh*.08, w-80, y+rh*.92), i, (-3, 2.5, -2)[i % 3]); W = w-110-ph*.92-mg; s = Fit(l, n, 300, W).size; hand_lines(im, [l], mg, y+rh*.30-s*.5, n, s, col, seed=i+2, bold=1); t = f.get('notiz', '')
            if t: s2 = Fit(t, n, 190, W*.92).size; hand_lines(im, [t], mg+20, y+rh*.72-s2*.55, n, s2, (196, 30, 34), seed=i+9, bold=1)
        return im
    if fotos:
        f = fotos[0]; ph = 560; _sticker(im, foto_fuer(f.get('bild', '') if 'leer' in f.get('bild', '') else f.get('produkt', '')), (w-80-ph*.95, 80, w-80, 80+ph), 1, -3); W = w-130-ph*.95-mg; s = Fit(ls[0], n, 330, W).size; hand_lines(im, ls[:1], mg, 190, n, s, col, seed=2, bold=1); t = f.get('notiz', '')
        if t: hand_lines(im, [t], mg+10, 430, n, 200, (196, 30, 34), seed=8, bold=1)
        s, L = block('\n'.join(ls[1:]), n, w-2*mg, h-ph-220, 330, lead, brk=False); hand_lines(im, L, mg, ph+170, n, s, col, lead, 3, bold=1); return im
    s, L = block(text, n, w-2*mg, h-2*mg, 520 if len(text) > 6 else 430, lead, brk=not re.match(r'^[\d?]+\s+[\d?]', text)); B = hand_lines(im, L, mg, max(mg*.7, (h-len(L)*s*lead)/2-s*.05) if len(text) > 3 else 110, n, s, col, lead, 3, bold=1)
    if eingekreist: circled(im, L, B, eingekreist, n, s)
    return im
def signatur(im, x, y, s=150, text='V. Falk', col=(26, 48, 150), seed=4, zug=1.):
    """always the same signature: big swing on the V, long straight stroke below"""
    d = ImageDraw.Draw(im); w = max(5, int(s*.055)); P = lambda q: [(x+a*s, y+b*s) for a, b in q]; t = np.linspace(0, 1, 40)
    d.line(P([(-.35+.62*a, .10-.38*math.sin(a*2.6)) for a in t]), fill=col, width=w, joint='curve'); d.line(P([(.27+.10*a, -.09+1.05*a) for a in t]), fill=col, width=w, joint='curve'); d.line(P([(.37+.85*a**.8, .96-1.55*a+.18*math.sin(a*3)) for a in t]), fill=col, width=w, joint='curve')
    handwrite(im, (int(x+s*.86), int(y+s*.04)), '. Falk' if text.startswith('V') else text, 'hand7', int(s*1.02), col, None, seed=seed, wobble=.5); d = ImageDraw.Draw(im); zug > 0 and d.line(P([(-.15, 1.30), (-.15+4.90*zug, 1.30-.13*zug)]), fill=col, width=w); return im
def brief2(text='', handschrift=True, unterschrift=None, form=None, stil=None, zug=1., **k):
    if handschrift and unterschrift is None and text.rstrip().endswith('V. Falk'): unterschrift = 'V. Falk'
    if unterschrift and text.rstrip().endswith(unterschrift): text = text.rstrip()[:-len(unterschrift)].rstrip()
    if not handschrift:
        w, h = 1240, 1754; im = paper(w, h, (251, 250, 247), 4, .7); d = ImageDraw.Draw(im); y = 150; ls = text.split('\n'); big = next((i for i, l in enumerate(ls) if l.replace('.', '').isupper()), None)
        for i, l in enumerate(ls):
            s, L = block(l, 'serif7' if i == big else 'serif', w-190, 420, 190 if i == big else 104, 1.32)
            for q in L: T(d, 95, y+s*.66, q, F('serif7' if i == big else 'serif', s), (18, 20, 26)); y += s*1.32
            y += 60
        for i in range(7): d.rectangle([95, y+80+i*62, 95+(1050 if i % 4 != 3 else 640), y+96+i*62], fill=(206, 206, 204))
        return im
    w, h = dict(quer=(1500, 1060), hoch=(1200, 1560), umschlag=(1760, 880), a5=(1080, 1530), quittung=(1500, 1150))[form or ('quer' if len(text) < 60 else 'hoch')]; im = paper(w, h, (246, 238, 214) if unterschrift is None else (250, 247, 236), 5, 1.4); n = stil or ('kalam' if unterschrift is None else 'hand7'); lead = 1.18 if n == 'kalam' else 1.02; low = 330 if unterschrift else 0
    if unterschrift: text = re.sub(r'(?<!\d)\. ', '.\n', text).replace('QUITTUNG, ', 'QUITTUNG, ').replace('Oktober.\n', 'Oktober.\n').strip()
    s, L = block(text, n, w-200, h-150-low, 330, lead); hand_lines(im, L, 100, (h-low-len(L)*s*lead)/2, n, s, (30, 44, 100) if unterschrift is None else (34, 36, 44), lead, 3, slope=-.006, wob=1.5 if unterschrift is None else .9)
    if unterschrift: signatur(im, 330, h-345, 190, zug=zug); info(im, sign=[.22, (h-300)/h])
    return im
def vertrag2(titel='', zeilen=(), hand=(), betont='', selbst=False, vergilbt=False, unterstrichen='', **k):
    """contract with few, large lines; '____' = empty line; hand = lines written by hand (index or beginning)"""
    w, h = 1240, 1754; im = paper(w, h, (244, 230, 196) if vergilbt else (251, 250, 247), 4, 1.8 if vergilbt else .7); d = ImageDraw.Draw(im); nT, nL = ('gochi', 'gochi') if selbst else ('serif7', 'serif7'); col = (30, 28, 34)
    s, ls = block(titel, nT, w-150, 330, 330 if selbst else 230, 1.15); y = 110; M = []; sg = None
    for l in ls:
        if selbst: hand_lines(im, [l], 0, y, nT, s, col, cw=w, seed=4, bold=2)
        else: T(d, w/2, y+s*.6, l, F(nT, s), (18, 20, 26), 'mm')
        y += s*1.18
    d = ImageDraw.Draw(im); d.line([(95, y+28), (w-95, y+28)], fill=(60, 64, 72), width=5); y += 90; rest = [z for z in zeilen]; n_ = lambda z: re.sub('_+', '', z)
    for i, z in enumerate(rest):
        lin = '__' in z; q = n_(z).strip(); H = i in hand or any(isinstance(a, str) and z.startswith(a) for a in hand); nn = 'gochi' if selbst else 'hand7' if H else nL
        if lin and not q: y += 100; d.line([(95, y), (w-95, y)], fill=(34, 36, 44), width=6); sg = [.10, y/h]; y += 70; continue
        s, L = block(q, nn, (w-190)*(1 if not lin else .98), 300, 250 if z == betont or H else 132, 1.18)
        for l in L:
            y0 = y
            if H or selbst: hand_lines(im, [l], 95 if not selbst else 0, y, nn, s, INK if H else col, cw=w if selbst else None, seed=i+5, bold=1+selbst)
            else: T(d, 95, y+s*.62, l, F(nn, s), BLACK)
            if unterstrichen and unterstrichen in l: x = 95+_w(l[:l.index(unterstrichen)], F(nn, s)); M.append((x, y0, x+_w(unterstrichen, F(nn, s)), y0+s*1.25))
            y += s*1.22
        if lin: y += 95; d.line([(95, y), (w-95, y)], fill=(34, 36, 44), width=6); sg = [.10, y/h]; y += 40
        y += 44
    if not selbst:
        for i in range(max(0, int((h-y-160)//64))): d.rectangle([95, y+50+i*64, 95+(1050 if i % 4 != 3 else 640), y+62+i*64], fill=(216, 215, 210))
    info(im, zeile=[[b[0]/w, b[1]/h, b[2]/w, b[3]/h] for b in M])
    if sg: info(im, sign=sg)
    return im
def rechnung2(items=(), summe='', titel='RECHNUNG', gross=(), **k):
    w, h = 1240, 1754; im = paper(w, h, (251, 250, 247), 6, .7); d = ImageDraw.Draw(im); T(d, 80, 150, titel, F('inter9', 130), (24, 28, 36)); d.line([(80, 250), (w-80, 250)], fill=(60, 64, 72), width=6); y = 290; n = len(items); rh = min(210, (h-290-420)/max(1, n)); s0 = min(118, rh*.62)
    pw = max(_w(p, F('inter7', s0)) for _, p in items); sz = [min(s0, Fit(a, 'inter6', s0, w-200-pw).size) for a, _ in items]
    for i, (a, p) in enumerate(items):
        new = '×' in a and i == n-1; q = s0
        if sz[i] < s0*.72: L = block(a, 'inter7', w-210-pw, rh*1.5, s0*.92, 1.1); H = len(L[1])*L[0]*1.12+50; 
        else: L = (sz[i], [a]); H = rh
        if new: G.marker(im, (60, y+6, w-60, y+H-4), seed=3); d = ImageDraw.Draw(im)
        for j, l in enumerate(L[1]): T(d, 90, y+H/2+(j-(len(L[1])-1)/2)*L[0]*1.1, l, F('inter7' if new else 'inter6', L[0]), BLACK)
        T(d, w-90, y+H/2, p, F('inter7', q), BLACK, 'rm'); y += H; d.line([(80, y), (w-80, y)], fill=(206, 208, 214), width=3)
    y += 40; T(d, 90, y+130, 'SUMME', F('inter9', 130), (20, 24, 32)); T(d, w-90, y+130, summe, Fit(summe, 'inter9', 230, 510), (20, 24, 32), 'rm'); d.line([(80, y+10), (w-80, y+10)], fill=(30, 34, 42), width=8); return im
def bon2(items=(), summe='', notiz='', kopf='', alt=False, geschrieben=1., laden='KASSENBON', **k):
    """receipt with a big note at the bottom: 'TISCH 7' printed on top, everything else blue handwriting"""
    w = 760; tisch = notiz.upper().startswith('TISCH'); h = 1330 if not tisch else 1000; im = paper(w, h, (236, 216, 170) if alt else (248, 248, 246), 3, 2.6 if alt else .9); d = ImageDraw.Draw(im); g = (120, 108, 92) if alt else (44, 44, 52); y = 45
    if tisch: T(d, w/2, y+90, notiz, Fit(notiz, 'cond9', 210, w-70), g, 'mm'); y += 200
    else: T(d, w/2, y+45, laden, F('cond7', 66), g, 'mm'); y += 95
    if kopf:
        a, b = (kopf.split(': ', 1)+[''])[:2]; T(d, w/2, y+34, a+(':' if b else ''), F('cond', 58), g, 'mm'); y += 72
        if b: T(d, w/2, y+42, b, Fit(b, 'cond9', 92, w-60), g, 'mm'); y += 96
    dash = lambda y: T(d, w/2, y, '-'*70, F('cond', 40), g, 'mm'); dash(y+14); y += 36
    for a, p in items: p = str(p); T(d, 36, y+46, a, Fit(a, 'cond7' if tisch else 'cond', 88, w-280), g); T(d, w-36, y+46, p, F('cond7' if tisch else 'cond', 88), g, 'rm'); y += 98
    dash(y+14); y += 34; T(d, 36, y+58, 'SUMME', F('cond9', 96), g); T(d, w-36, y+58, summe+' €' if '€' not in summe else summe, F('cond9', 104), g, 'rm'); y += 140
    if alt: a = np.asarray(im, 'f4'); a = a+14*np.clip(G.fbm(h, w, 160, 9, 3), -1, 1)[..., None]*np.array((.6, .8, 1.1)); im = Image.fromarray(a.clip(0, 255).astype('u1'))
    if notiz and not tisch:
        n = int(len(notiz)*geschrieben+.5); ls = notiz[:n].split('\n'); s = min(Fit(l, 'hand7', 300, w-90).size for l in notiz.split('\n')); y0 = y+10; B = hand_lines(im, ls, 45, y0, 'hand7', s, (22, 58, 176), 1.0, 5, bold=2, slope=-.03); info(im, stift=[(B[-1][2]+8)/w, (B[-1][1]+s*.85)/h], notiz=[y0/h, (y0+2*s)/h])
    return im
def schild2(text='', w=1500, h=1000, pappe=True, handschrift=None, **k):
    if pappe: im = G.schild(' ', w, h)
    else: im = paper(w, h, (246, 243, 232), 4, 1.2)
    n = HAND.get(handschrift, 'gochi'); s, L = block(text, n, w-130, h-110, 560, 1.03); hand_lines(im, L, 65, (h-len(L)*s*1.03)/2-s*.04, n, s, (24, 22, 22), 1.03, 3, w-130, wob=.9, bold=2); return im
def tag(text='12 €', w=900, h=1350, **k):
    """hang tag with one big price"""
    if '\n' in text or len(text) > 12: return schild2(text)
    im = paper(w, h, (245, 240, 228), 4, 1.5); d = ImageDraw.Draw(im); rr(d, (42, 42, w-42, h-42), 36, outline=(90, 76, 60), width=5); a, _, b = text.rpartition(' ') if text.count(' ') == 1 else ('', '', text); T(d, w/2, h*.50, a or b, Fit(a or b, 'inter9', 520, w-170), (34, 30, 28), 'mm')
    if a: T(d, w/2, h*.50+390, b, F('inter9', 300), (34, 30, 28), 'mm')
    return im
def tagesblatt(tag='1', monat='Mai', wochentag='', feiertag=None, **k):
    """page of a pocket / tear-off calendar"""
    w, h = 1100, 1500; im = paper(w, h, (250, 249, 245), 5, .7); d = ImageDraw.Draw(im); f = 'Feiertag' in wochentag or wochentag.startswith('S'); c = (190, 36, 36) if f else (30, 34, 42); d.rectangle([0, 0, w, 250], fill=(168, 34, 34)); T(d, w/2, 128, monat.upper()+(' 2026' if monat == 'Mai' else ''), F('inter9', 150), (255, 255, 255), 'mm'); T(d, w/2, 690, str(tag)+'.', F('inter9', 760), c, 'mm'); a, _, b = wochentag.partition(', '); T(d, w/2, 1160, a, Fit(a, 'inter9', 190, w-120), c, 'mm')
    if b: s = Fit(b.upper(), 'inter9', 150, w-160); q = _w(b.upper(), s); rr(d, (w/2-q/2-50, 1275, w/2+q/2+50, 1455), 40, fill=c); T(d, w/2, 1365, b.upper(), s, (255, 255, 255), 'mm')
    return im
def strichkalender(monat='MÄRZ', n=24, voegel=False, letzter=1., **k):
    """wall calendar page with rows of pencil strokes (and a pencil bird)"""
    w, h = 1240, 1754; im = paper(w, h, (249, 247, 240), 6, .8); d = ImageDraw.Draw(im); T(d, w/2, 150, monat, F('inter9', 190), (34, 36, 44), 'mm'); d.line([(70, 275), (w-70, 275)], fill=(168, 60, 52), width=10); g = np.random.default_rng(4); rh = 262; W = np.asarray(im, 'f4'); lay = Image.new('L', (w, h), 0); q = ImageDraw.Draw(lay)
    for r in range(4): d.line([(70, 310+rh*(r+1)), (w-70, 310+rh*(r+1))], fill=(214, 210, 200), width=3)
    P = []
    for i in range(n):
        r, c = divmod(i, 6); x = 170+c*180+g.normal(0, 9); y = 345+r*rh; L = 190*(letzter if i == n-1 else 1); a = g.normal(-.06, .05); pt = [(x+a*L*t+3*math.sin(t*5+i), y+L*t) for t in np.linspace(0, 1, 24)]; q.line(pt, fill=int(g.uniform(205, 240)), width=17, joint='curve'); P.append((pt[-1][0]/w, pt[-1][1]/h))
    if voegel:      # simple pencil bird, lower right
        cx, cy, s = 850, 1545, 1.45; el = lambda a, b, rx_, ry_, t0, t1, rot=0: [(cx+s*(a+rx_*math.cos(t)*math.cos(rot)-ry_*math.sin(t)*math.sin(rot)), cy+s*(b+rx_*math.cos(t)*math.sin(rot)+ry_*math.sin(t)*math.cos(rot))) for t in np.linspace(t0, t1, 60)]
        for path in (el(0, 0, 115, 66, 0, 6.6, -.18), el(112, -78, 47, 44, 0, 6.6), [(cx+s*155, cy-s*88), (cx+s*204, cy-s*72), (cx+s*153, cy-s*60)], el(-22, -6, 70, 34, .1, 3.4, .25), [(cx-s*108, cy+s*14), (cx-s*200, cy+s*52), (cx-s*186, cy+s*18), (cx-s*112, cy-s*6)], [(cx-s*8, cy+s*64), (cx-s*14, cy+s*112), (cx-s*36, cy+s*122)], [(cx-s*14, cy+s*112), (cx+s*10, cy+s*122)], [(cx+s*32, cy+s*60), (cx+s*28, cy+s*110), (cx+s*6, cy+s*120)], [(cx+s*28, cy+s*110), (cx+s*52, cy+s*119)]): q.line(path, fill=225, width=12, joint='curve')
        e = (cx+s*126, cy-s*88); q.ellipse([e[0]-10, e[1]-10, e[0]+10, e[1]+10], fill=245)
    a = np.asarray(lay.filter(ImageFilter.GaussianBlur(1.2)), 'f4')/255*np.clip(.80+.22*G.fbm(h, w, 3, 5, 1)+.1*G.fbm(h, w, 14, 6, 2), .25, 1); im = Image.fromarray((np.asarray(im, 'f4')*(1-a[..., None])+np.array((66, 66, 72), 'f4')*a[..., None]).clip(0, 255).astype('u1')); return info(im, letzter=P[-1])
def freitage(text='', n=6, **k):
    """calendar page: six Fridays crossed out"""
    w, h = 1240, 1754; im = paper(w, h, (250, 249, 245), 6, .7); d = ImageDraw.Draw(im); d.rectangle([0, 0, w, 330], fill=(40, 74, 104)); T(d, w/2, 170, 'FREITAG', F('inter9', 220), (255, 255, 255), 'mm'); tage = ['5.', '12.', '19.', '26.', '3.', '10.']
    for i in range(6): r, c = divmod(i, 2); x, y = 60+c*565, 380+r*455; rr(d, (x, y, x+545, y+430), 24, outline=(150, 156, 166), width=6); T(d, x+40, y+80, tage[i], F('inter7', 110), (70, 76, 88))
    for i in range(n):
        r, c = divmod(i, 2); x, y = 60+c*565+290, 380+r*455+235; g = np.random.default_rng(i)
        for s in (-1, 1): d.line([(x-165+g.normal(0, 14), y-150*s+g.normal(0, 14)), (x+165+g.normal(0, 14), y+150*s+g.normal(0, 14))], fill=(200, 34, 36), width=34)
    return im
def heft(text='', durchgestrichen='', neu='', handschrift='emil', **k):
    """exercise book page with very large child's writing"""
    w, h = 1240, 1754; im = paper(w, h, (250, 249, 244), 2, .8); d = ImageDraw.Draw(im); tinte = (36, 56, 150); s, L = block(text, 'kind', w-230, 1250, 330, 1.26); lh = int(s*1.26); y0 = 180+lh if (durchgestrichen or len(L)*lh < 1100) else 120
    for y in range(int(y0-lh+s*.98), h, lh): d.line([(0, y), (w, y)], fill=(168, 190, 218), width=4)
    d.line([(w-110, 0), (w-110, h)], fill=(222, 120, 120), width=4)
    if durchgestrichen and neu:
        i = next(i for i, l in enumerate(L) if neu in l); a, _, b = L[i].partition(neu); s = min(s, Fit(a+durchgestrichen+b, 'kind', 330, w-230).size); L2 = list(L); L2[i] = a+durchgestrichen+b; B = hand_lines(im, L2, 70, y0, 'kind', s, tinte, lh/s, 2, bold=1); d = ImageDraw.Draw(im); x0 = B[i][0]+tw(a, F('kind', s))*1.03; x1 = x0+tw(durchgestrichen, F('kind', s))*1.04; ym = B[i][1]+s*.66
        for q in (-.07, .06): d.line([(x0-24, ym+s*q+10), (x1+24, ym+s*q-14)], fill=(200, 34, 36), width=15)
        hand_lines(im, [neu], x1+s*.42, B[i][1]-s*.30, 'kind', s*1.05, (200, 34, 36), seed=9, bold=2); return im
    hand_lines(im, L, 70, y0, 'kind', s, tinte, lh/s, 2, bold=1, wob=1.2); return im
def kassenanzeige(text='FEHLT: 4,80 €', **k):
    im = Image.new('RGB', (1500, 560), (10, 26, 30)); d = ImageDraw.Draw(im); a, _, b = text.partition(': '); T(d, 80, 140, a+':', F('inter7', 170), (120, 236, 190)); T(d, 1420, 380, b, Fit(b, 'inter9', 330, 1340), (150, 255, 214), 'rm'); return im
def stoppuhr(zeit='00:11', **k):
    """seven-segment display"""
    w, h = 1300, 560; im = Image.new('RGB', (w, h), (164, 178, 152)); d = ImageDraw.Draw(im); S = dict(zip('0123456789', ('abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcfgd'))); x = 90; on, off = (22, 28, 24), (150, 164, 140)
    for ch in zeit:
        if ch == ':': [d.rectangle([x+20, y, x+66, y+46], fill=on) for y in (190, 330)]; x += 120; continue
        W, H, t = 215, 420, 48; y = 70; seg = dict(a=(x+t*.6, y, x+W-t*.6, y+t), b=(x+W-t, y+t*.6, x+W, y+H/2-6), c=(x+W-t, y+H/2+6, x+W, y+H-t*.6), d=(x+t*.6, y+H-t, x+W-t*.6, y+H), e=(x, y+H/2+6, x+t, y+H-t*.6), f=(x, y+t*.6, x+t, y+H/2-6), g=(x+t*.6, y+H/2-t/2, x+W-t*.6, y+H/2+t/2))
        for n, b in seg.items(): d.rounded_rectangle(b, 12, fill=on if n in S[ch] else off)
        x += W+42
    return im
def tastendisplay(name='Unbekannt', text='ruft an', **k):
    """small grey-green display of an old phone"""
    im = Image.new('RGB', (740, 680), (176, 206, 150)); d = ImageDraw.Draw(im); c = (22, 34, 22); T(d, 370, 270, name, Fit(name, 'inter9', 200, 690), c, 'mm'); T(d, 370, 460, text, F('inter7', 120), c, 'mm'); [d.rectangle([40+i*34, 90-i*18, 62+i*34, 96], fill=c) for i in range(4)]; rr(d, (600, 50, 690, 94), 6, outline=c, width=8); d.rectangle([612, 62, 660, 82], fill=c); return im
# ------------------------------------------------------------------ photos by description
FOTOS = dict(schuppen='schuppen', hauswand='hauswand', bett='hotelbett', kreis='druck_kreis', farbfl='druck_farben', puderzucker='puderzucker', mehlglas='mehlglas', vorratsglas='mehlglas', leer='mehlglas', mehl='mehl', kochsalz='salz', salz='salz', eier='eier')
def foto_fuer(t):
    t = str(t).lower()
    if 'kreis' in t: druck_kreis()
    if 'farbfl' in t: druck_farben()
    for k, v in FOTOS.items():
        if k in t:
            for q in (os.path.join(FOTO, v+'.jpg'), os.path.join(G.OUT, v+'.png')):
                if os.path.exists(q): return q
    return G.foto_datei('platz')
def _druck(name, f):
    p = os.path.join(G.OUT, name+'.png')
    if not os.path.exists(p): os.makedirs(G.OUT, exist_ok=True); im = f(); q = f'{p}.{os.getpid()}'; im.save(q, 'PNG'); os.replace(q, p)
    return p
def druck_kreis():
    """abstract print: big blue circle, crooked ochre stroke below"""
    def f():
        w, h = 1000, 1300; im = paper(w, h, (243, 235, 214), 5, 1.6); m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).ellipse([190, 170, 810, 790], fill=255); a = np.asarray(m.filter(ImageFilter.GaussianBlur(1.5)), 'f4')/255*np.clip(.95+.09*G.fbm(h, w, 90, 3, 5), .6, 1); B = np.asarray(im, 'f4'); B = B*(1-a[..., None])+np.array((28, 72, 158), 'f4')*a[..., None]; m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon([(150, 1010), (850, 880), (862, 962), (160, 1094)], fill=255); a = np.asarray(m.filter(ImageFilter.GaussianBlur(2)), 'f4')/255*np.clip(.93+.12*G.fbm(h, w, 30, 4, 3), .5, 1); return Image.fromarray((B*(1-a[..., None])+np.array((204, 138, 34), 'f4')*a[..., None]).clip(0, 255).astype('u1'))
    return _druck('druck_kreis', f)
def druck_farben():
    """abstract print: soft colour fields"""
    def f():
        w, h = 1300, 1000; g = np.random.default_rng(12); im = Image.new('RGB', (w, h), (240, 226, 200)); d = ImageDraw.Draw(im); C = ((214, 92, 70), (240, 178, 62), (66, 128, 150), (128, 170, 116), (222, 150, 160), (72, 76, 120))
        for i in range(15): x, y = g.uniform(0, w), g.uniform(0, h); r = g.uniform(130, 330); t = np.linspace(0, 6.28, 40); k = 1+.25*np.sin(t*2+g.random()*6)+.15*np.sin(t*3+g.random()*6); d.polygon([*zip(x+r*k*np.cos(t), y+r*.8*k*np.sin(t))], fill=C[i % 6])
        a = np.asarray(im.filter(ImageFilter.GaussianBlur(5)), 'f4'); return Image.fromarray((a*(1+.035*G.fbm(h, w, 9, 3, 3))[..., None]).clip(0, 255).astype('u1'))
    return _druck('druck_farben2', f)
def fotoapp(beschreibung='', img=None, uhr='21:08', **k):
    p = img or foto_fuer(beschreibung); im = G.foto(p, uhr); return im
# ------------------------------------------------------------------ dispatch
NEU = dict(webseite=webseite, email=email, taschenrechner=taschenrechner, karte=karte, depot=depot, tagesblatt=tagesblatt, strichkalender=strichkalender, freitage=freitage, tag=tag, kassenanzeige=kassenanzeige, stoppuhr=stoppuhr, tastendisplay=tastendisplay, pappschild=schild2, blatt=zettel2)
def adapt(kind, data):
    """script wording -> (function, keywords) or None for the plain kinds of props_gfx"""
    d = dict(data); h = lambda *k: any(q in d for q in k)
    if kind in NEU: return NEU[kind], d
    if kind == 'anruf': s = str(d.get('status') or ''); d['eingehend'] = d.get('eingehend', 'ruft an' in s.lower() and True); d['nummer'] = d.get('nummer', ''); return G.anruf, d
    if kind == 'app_depot' and h('gewinn', 'datum', 'zeilen'): return depot, d
    if kind == 'chat' and d.get('messages') and isinstance(d['messages'][0], dict): return chat2, d
    if kind == 'folie' and h('titel', 'zeilen'): return folie2, d
    if kind == 'foto' and h('beschreibung'): return fotoapp, d
    if kind == 'notiz': return G.zettel, {k: v for k, v in d.items() if k in ('text', 'farbe', 'font', 'size', 'seed', 'tinte')}
    if kind == 'zettel' and not h('farbe', 'font', 'size'): return zettel2, d
    if kind == 'vertrag' and h('zeilen'): return vertrag2, d
    if kind == 'rechnung' and h('items', 'summe'): return rechnung2, d
    if kind == 'bon' and h('summe', 'notiz', 'kopf'): return bon2, d
    if kind == 'brief' and h('unterschrift', 'form') or kind == 'brief' and set(d) <= {'text', 'handschrift', 'zug'} and d: return brief2, d
    if kind == 'schulheft' and set(d) <= {'text', 'durchgestrichen', 'neu', 'handschrift'} and d: return heft, d
    if kind == 'preisschild' and set(d) <= {'text', 'form'} and d: return tag, d
    if kind == 'kalenderblatt' and h('tag', 'wochentag'): return tagesblatt, d
    return None
