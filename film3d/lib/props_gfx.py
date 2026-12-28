"""2D graphics for props: phone screens, receipts, letters, bank statements, slides ... drawn with PIL, cached as PNG in cache/gfx.
graphic(kind, **data) -> png path.   All texts and numbers are parameters; German, umlauts and the euro sign work.
Marks in texts: a line / row that starts with '!' (or is listed in `markiert`) is highlighted with a text marker."""
import os, json, hashlib, math, calendar
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); FD = os.path.join(R, 'assets', 'props', 'fonts'); OUT = os.path.join(R, 'cache', 'gfx')
FN = dict(inter='inter-400', inter6='inter-600', inter7='inter-700', inter9='inter-900', hand='caveat-400', hand7='caveat-700', kalam='kalam-400', kalam7='kalam-700', kind='schoolbell-400', druck='patrick-hand-400',
          courier='courier-prime-400', courier7='courier-prime-700', serif='libre-baskerville-400', serif7='libre-baskerville-700', gochi='gochi-hand-400', cond='roboto-condensed-400', cond7='roboto-condensed-700', cond9='roboto-condensed-900',
          eilig='reenie-beanie-400', alt='homemade-apple-400', brief='nothing-you-could-do-400', mono='share-tech-mono-400')
_f = {}
def F(n, s):
    k = (n, int(s))
    if k not in _f: _f[k] = ImageFont.truetype(os.path.join(FD, FN[n]+'.ttf'), int(s))
    return _f[k]
def tw(t, f): return f.getlength(t)
def fit(t, n, s, w, lo=12):
    """largest font size <= s at which t fits into w"""
    while s > lo and tw(t, F(n, s)) > w: s *= .96
    return F(n, s)
def wrap(t, f, w):
    out = []
    for para in str(t).split('\n'):
        cur = ''
        for word in para.split(' '):
            if cur and tw(cur+' '+word, f) > w: out.append(cur); cur = word
            else: cur = (cur+' '+word) if cur else word
        out.append(cur)
    return out
def euro(v, sign=False, sym=True):
    if isinstance(v, str): return v
    s = f'{abs(v):,.2f}'.replace(',', 'X').replace('.', ',').replace('X', '.'); s = ('-' if v < 0 else '+' if sign else '')+s
    return s+' €' if sym else s
def hexc(c): c = c.lstrip('#'); return tuple(int(c[i:i+2], 16) for i in (0, 2, 4))
def rr(d, b, r, fill=None, outline=None, width=1): d.rounded_rectangle([int(x) for x in b], int(r), fill=fill, outline=outline, width=width)
def ctext(d, x, y, t, f, fill): d.text((x, y), t, font=f, fill=fill, anchor='mm')
def fbm(h, w, cell, seed=0, octv=3):
    r = np.random.default_rng(seed); o = np.zeros((h, w), 'f4'); a = 1.
    for k in range(octv):
        n = r.standard_normal((max(2, int(h/cell)+3), max(2, int(w/cell)+3))).astype('f4'); o += a*cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC); a *= .5; cell = max(1.5, cell/2)
    return o
# ------------------------------------------------------------------ handwriting
def handwrite(img, xy, text, font='hand', size=80, color=(28, 40, 96), width=None, lead=1.12, seed=1, wobble=1., line_h=None, slope=0., strike=None):
    """writes text with irregular baseline, size, pen pressure and warped letters (no two letters alike).  Returns y after the last line"""
    W, H = img.size; rng = np.random.default_rng(seed); ss = 1
    lay = Image.new('L', (W, H), 0); d = ImageDraw.Draw(lay); f = F(font, size); y = xy[1]; lh = line_h or size*lead
    lines = wrap(text, f, width*.97) if width else str(text).split('\n')
    for ln in lines:
        x = xy[0]+rng.normal(0, size*.05*wobble); y0 = y+rng.normal(0, size*.018*wobble); dr = rng.normal(slope, .008*wobble)
        for word in ln.split(' '):
            fz = F(font, size*(1+rng.normal(0, .022*wobble))); dy = rng.normal(0, size*.022*wobble)
            for i, ch in enumerate(word):
                if font in ('kind', 'druck', 'gochi') and wobble > .8: yy = y0+dy+rng.normal(0, size*.03*wobble)
                else: yy = y0+dy
                d.text((x, yy+(x-xy[0])*dr), ch, font=fz, fill=int(np.clip(232+rng.normal(0, 14), 160, 255)))
                x += tw(word[i:i+2], fz)-tw(word[i+1:i+2], fz) if i+1 < len(word) else tw(ch, fz)
            x += tw(' ', fz)*(1+rng.normal(.05, .16*wobble))
        y += lh
    a = np.asarray(lay, 'f4'); k = size*.022*wobble; c = size*.55
    yy, xx = np.mgrid[0:H, 0:W].astype('f4'); a = cv2.remap(a, xx+fbm(H, W, c, seed+1, 2)*k, yy+fbm(H, W, c, seed+2, 2)*k, cv2.INTER_LINEAR)
    pr = np.clip(.93+.10*fbm(H, W, size*.8, seed+3, 2)+.05*fbm(H, W, 3, seed+4, 1), .55, 1); a = np.clip(a*pr/255, 0, 1)[..., None]
    base = np.asarray(img.convert('RGB'), 'f4'); ink = np.array(color, 'f4')
    img.paste(Image.fromarray(np.clip(base*(1-a)+base/255*ink*a, 0, 255).astype('u1')))
    return y
def marker(img, box, color=(255, 236, 60), seed=1, ang=0.):
    """text marker stroke, multiplied"""
    x0, y0, x1, y1 = [int(v) for v in box]; W, H = img.size; m = np.zeros((H, W), 'f4'); xs = np.arange(max(0, x0), min(W, x1)); r = np.random.default_rng(seed); h = y1-y0
    e = lambda s: cv2.GaussianBlur(np.random.default_rng(s).standard_normal((1, len(xs))).astype('f4'), (0, 0), h*.8)[0]*h*.10
    t, b = y0+e(seed)+(xs-x0)*ang, y1+e(seed+9)+(xs-x0)*ang; yy = np.arange(H)[:, None]; m[:, xs] = np.clip(yy-t, 0, 1)*np.clip(b-yy, 0, 1)
    mid = (t+b)/2; m[:, xs] *= .86+.14*(np.abs(yy-mid) > h*.36); m *= np.clip(.95+.04*fbm(H, W, 40, seed), .7, 1)
    B = np.asarray(img.convert('RGB'), 'f4'); c = np.array(color, 'f4')/255; img.paste(Image.fromarray((B*(1-m[..., None]*(1-c))).clip(0, 255).astype('u1')))
def pen_circle(img, c, rx, ry, color=(200, 30, 35), w=9, seed=1, turns=1.12):
    d = ImageDraw.Draw(img); r = np.random.default_rng(seed); th = np.linspace(-2.2, -2.2+2*math.pi*turns, 160); k = 1+.05*np.sin(th*1.5+r.random()*6)+np.linspace(-.02, .07, 160); p = [(c[0]+rx*q*math.cos(t), c[1]+ry*q*math.sin(t)) for t, q in zip(th, k)]
    d.line(p, fill=color, width=int(w), joint='curve')
    for q in (p[0], p[-1]): d.ellipse([q[0]-w/2, q[1]-w/2, q[0]+w/2, q[1]+w/2], fill=color)
def paper(w, h, col=(250, 249, 245), seed=0, amt=1.2):
    a = np.full((h, w, 3), col, 'f4'); a += (fbm(h, w, 60, seed, 2)*amt)[..., None]; a += np.random.default_rng(seed).normal(0, amt*.8, (h, w, 1)); return Image.fromarray(a.clip(0, 255).astype('u1'))
def grad(w, h, a, b, diag=0.):
    t = (np.linspace(0, 1, h)[:, None]*(1-diag)+np.linspace(0, 1, w)[None]*diag)[..., None]; return Image.fromarray((np.array(a, 'f4')*(1-t)+np.array(b, 'f4')*t).clip(0, 255).astype('u1'))
def unmark(t): return (t[1:].strip(), True) if isinstance(t, str) and t.startswith('!') else (t, False)
# ------------------------------------------------------------------ phone
PW, PH = 1080, 2340
def _status(d, zeit='14:32', fg=(255, 255, 255), akku=72):
    d.text((92, 62), zeit, font=F('inter6', 46), fill=fg, anchor='lm'); x = PW-190
    for i in range(4): d.rounded_rectangle([x-150+i*17, 78-10-i*7, x-139+i*17, 78], 3, fill=fg)
    rr(d, (x+20, 46, x+92, 80), 10, outline=fg, width=4); rr(d, (x+26, 52, x+26+60*akku/100, 74), 5, fill=fg); d.rectangle([x+95, 56, x+99, 70], fill=fg)
    for r in (34, 22, 10): d.arc([x-30-r, 78-r, x-30+r, 78+r], 225, 315, fill=fg, width=7)
def avatar(im, c, r, name, col=(126, 110, 168), foto=None):
    d = ImageDraw.Draw(im)
    if foto:
        p = Image.open(foto).convert('RGB'); s = min(p.size); p = p.crop(((p.width-s)//2, (p.height-s)//3, (p.width+s)//2, (p.height-s)//3+s)).resize((2*r, 2*r), Image.LANCZOS)
        m = Image.new('L', (4*r, 4*r), 0); ImageDraw.Draw(m).ellipse([0, 0, 4*r-1, 4*r-1], fill=255); im.paste(p, (c[0]-r, c[1]-r), m.resize((2*r, 2*r), Image.LANCZOS)); return
    S = 4; q = Image.new('RGBA', (2*r*S, 2*r*S), (0, 0, 0, 0)); ImageDraw.Draw(q).ellipse([0, 0, 2*r*S-1, 2*r*S-1], fill=tuple(col)+(255,)); q = q.resize((2*r, 2*r), Image.LANCZOS); im.paste(q, (c[0]-r, c[1]-r), q)
    ini = ''.join(w[0] for w in name.replace('.', ' ').split()[:2] if w[0].isalnum()).upper() or '?'; ctext(d, c[0], c[1], ini, F('inter6', r*.8), (255, 255, 255))
def _receiver(im, c, r, col, rot=0, glyph='hoerer'):
    S = 4; q = Image.new('RGBA', (2*r*S, 2*r*S), (0, 0, 0, 0)); d = ImageDraw.Draw(q); n = r*S; d.ellipse([0, 0, 2*n-1, 2*n-1], fill=tuple(col)+(255,)); w = (255, 255, 255, 255)
    if glyph == 'hoerer':
        g = Image.new('RGBA', q.size, (0, 0, 0, 0)); e = ImageDraw.Draw(g); e.arc([n*.50, n*.72, n*1.50, n*1.9], 205, 335, fill=w, width=int(n*.24))
        for s in (-1, 1): e.rounded_rectangle([n+s*n*.41-n*.17, n*.88, n+s*n*.41+n*.17, n*1.28], n*.08, fill=w)
        g = g.rotate(rot, center=(n, n)); q.alpha_composite(g)
    elif glyph == 'mikro':
        d.rounded_rectangle([n*.84, n*.52, n*1.16, n*1.08], n*.16, fill=w); d.arc([n*.68, n*.62, n*1.32, n*1.28], 0, 180, fill=w, width=int(n*.07)); d.line([n, n*1.28, n, n*1.45], fill=w, width=int(n*.07)); d.line([n*.6, n*.55, n*1.4, n*1.45], fill=w, width=int(n*.07))
    elif glyph == 'laut':
        d.polygon([(n*.58, n*.86), (n*.76, n*.86), (n*1.0, n*.62), (n*1.0, n*1.38), (n*.76, n*1.14), (n*.58, n*1.14)], fill=w)
        for k in (.22, .40): d.arc([n*(1.02-k), n*(1-k), n*(1.02+k), n*(1+k)], -45, 45, fill=w, width=int(n*.07))
    elif glyph == 'tasten':
        for i in range(3):
            for j in range(3): d.ellipse([n*(.70+.30*i-.07), n*(.70+.30*j-.07), n*(.70+.30*i+.07), n*(.70+.30*j+.07)], fill=w)
    elif glyph == 'plus': d.line([n, n*.62, n, n*1.38], fill=w, width=int(n*.09)); d.line([n*.62, n, n*1.38, n], fill=w, width=int(n*.09))
    q = q.resize((2*r, 2*r), Image.LANCZOS); im.paste(q, (c[0]-r, c[1]-r), q)
def anruf(name='Mama', zeit='02:47', status=None, uhr='14:32', eingehend=False, foto=None, farbe='#7e6ea8', nummer=''):
    """running call (zeit = duration) or incoming call (eingehend=True)"""
    im = grad(PW, PH, (38, 52, 78), (14, 17, 26), .15); a = np.asarray(im, 'f4'); yy, xx = np.mgrid[0:PH, 0:PW]; g = np.exp(-((xx-300)**2+(yy-600)**2)/2/520**2)[..., None]*np.array(hexc(farbe), 'f4')*.42; im = Image.fromarray((a+g).clip(0, 255).astype('u1')); d = ImageDraw.Draw(im); _status(d, uhr)
    status = status or ('Eingehender Anruf' if eingehend else None)
    ctext(d, PW/2, 285, status or 'Anruf läuft', fit(status or 'Anruf läuft', 'inter', 62, 940), (205, 212, 226)); ctext(d, PW/2, 445, name, fit(name, 'inter7', 190, 970), (255, 255, 255))
    if not eingehend: ctext(d, PW/2, 625, zeit, F('inter6', 124), (222, 228, 240))
    elif nummer: ctext(d, PW/2, 610, nummer, F('inter', 72), (215, 220, 232))
    avatar(im, (PW//2, 1035), 240, name, hexc(farbe), foto)
    if eingehend:
        _receiver(im, (260, 1960), 135, (226, 58, 52), 0); _receiver(im, (PW-260, 1960), 135, (52, 190, 92), -45-90+0)
        for x, t in ((260, 'Ablehnen'), (PW-260, 'Annehmen')): ctext(d, x, 2150, t, F('inter', 52), (230, 233, 240))
    else:
        for x, g, t in ((215, 'mikro', 'Stumm'), (540, 'tasten', 'Tasten'), (865, 'laut', 'Lautsprecher')): _receiver(im, (x, 1560), 105, (72, 82, 104), glyph=g); ctext(d, x, 1715, t, F('inter', 42), (215, 220, 232))
        _receiver(im, (PW//2, 1990), 130, (226, 58, 52), 0)
    rr(d, (370, PH-38, 710, PH-26), 6, fill=(235, 238, 245)); return im
def chat(messages=(('sie', 'Bist du schon da?', '14:30'), ('ich', 'Bin in 5 Minuten da!', '14:31')), name='Lena', status='online', uhr='14:32', foto=None, farbe='#b0687a', groesse=98, tippt=False):
    """messages: (who, text[, time]); who = 'ich' -> right/coloured, everything else left. The last messages are shown."""
    im = Image.new('RGB', (PW, PH), (236, 232, 226)); a = np.asarray(im, 'f4')+(fbm(PH, PW, 260, 5, 2)*2.2)[..., None]; im = Image.fromarray(a.clip(0, 255).astype('u1')); d = ImageDraw.Draw(im)
    f = F('inter6', groesse); ft = F('inter', 42); B = []; lh = groesse*1.24
    for m in messages:
        if m[0] == 'datum': B.append((None, [m[1]], '', 0, 118)); continue          # separator in the middle of the chat, e.g. a month
        who, t = m[0], m[1]; tm = m[2] if len(m) > 2 else ''; ls = wrap(t, f, 830); w = max(max(tw(x, f) for x in ls), tw(tm, ft)+40)+84; h = len(ls)*lh+58+(50 if tm else 0); B.append((who == 'ich', ls, tm, w, h))
    if tippt: B.append((False, ['•  •  •'], '', 300, lh+50))
    tot = sum(b[4]+30 for b in B); top, bot = 330, PH-250; y = top if tot < bot-top else bot-tot
    for me, ls, tm, w, h in B:
        if me is None: fd = F('inter7', 84); w = tw(ls[0], fd)+110; rr(d, ((PW-w)/2, y+4, (PW+w)/2, y+h-4), 55, fill=(52, 62, 82)); d.text((PW/2, y+h/2), ls[0], font=fd, fill=(250, 250, 252), anchor='mm'); y += h+30; continue
        x = PW-44-w if me else 44; c = (47, 98, 168) if me else (255, 255, 255); rr(d, (x+2, y+5, x+w+2, y+h+5), 46, fill=(212, 207, 200)); rr(d, (x, y, x+w, y+h), 46, fill=c); fg = (255, 255, 255) if me else (22, 24, 30)
        d.polygon([(x+w-60, y+h-1), (x+w+12, y+h-1), (x+w-1, y+h-50)] if me else [(x+60, y+h-1), (x-12, y+h-1), (x+1, y+h-50)], fill=c)
        for i, l in enumerate(ls): d.text((x+42, y+26+i*lh), l, font=f, fill=fg)
        if tm: d.text((x+w-40, y+h-34), tm, font=ft, fill=(190, 208, 235) if me else (135, 138, 146), anchor='rm')
        y += h+30
    d.rectangle([0, 0, PW, 290], fill=(35, 52, 84)); _status(d, uhr); d.line([(70, 172), (42, 200), (70, 228)], fill=(255, 255, 255), width=9, joint='curve'); avatar(im, (165, 200), 62, name, hexc(farbe), foto)
    d.text((255, 178 if status else 200), name, font=fit(name, 'inter6', 70, 760), fill=(255, 255, 255), anchor='lm')
    if status: d.text((255, 240), status, font=F('inter', 42), fill=(188, 200, 222), anchor='lm')
    d.rectangle([0, PH-215, PW, PH], fill=(244, 243, 240)); rr(d, (40, PH-185, PW-200, PH-65), 60, fill=(255, 255, 255)); d.text((95, PH-125), 'Nachricht', font=F('inter', 54), fill=(160, 163, 170), anchor='lm'); _receiver(im, (PW-105, PH-125), 62, (47, 98, 168), glyph='plus'); rr(d, (370, PH-30, 710, PH-20), 5, fill=(40, 42, 48)); return im
def sperrbildschirm(uhr='14:32', datum='Montag, 12. Mai', nachrichten=(('Lena', 'Wo bist du?'),), img=None):
    """lock screen with notifications (title, text)"""
    im = Image.open(img or foto_datei('abend')).convert('RGB'); s = max(PW/im.width, PH/im.height); im = im.resize((int(im.width*s)+1, int(im.height*s)+1), Image.LANCZOS); im = im.crop(((im.width-PW)//2, 0, (im.width-PW)//2+PW, PH)); im = Image.fromarray((np.asarray(im)*.62).astype('u1')); d = ImageDraw.Draw(im); _status(d, uhr)
    ctext(d, PW/2, 330, datum, F('inter6', 62), (240, 240, 244)); ctext(d, PW/2, 510, uhr, F('inter7', 270), (250, 250, 252)); y = 800
    for t, m in nachrichten:
        f = F('inter', 72); ls = wrap(m, f, 850); h = 150+len(ls)*88; b = im.crop((40, y, PW-40, y+h)).filter(ImageFilter.GaussianBlur(40)); b = Image.blend(b, Image.new('RGB', b.size, (242, 243, 247)), .86); k = Image.new('L', b.size, 0); ImageDraw.Draw(k).rounded_rectangle([0, 0, b.width-1, b.height-1], 54, fill=255); im.paste(b, (40, y), k)
        d.text((95, y+72), t, font=fit(t, 'inter7', 68, 700), fill=(18, 20, 26), anchor='lm'); d.text((PW-95, y+72), 'jetzt', font=F('inter', 44), fill=(110, 113, 122), anchor='rm')
        for i, l in enumerate(ls): d.text((95, y+118+i*88), l, font=f, fill=(35, 37, 44))
        y += h+28
    rr(d, (370, PH-38, 710, PH-26), 6, fill=(235, 238, 245)); return im
def foto(img=None, uhr='14:32', titel='Heute'):
    """photo viewer"""
    im = Image.new('RGB', (PW, PH), (8, 8, 10)); p = Image.open(img or foto_datei('platz')).convert('RGB'); s = PW/p.width; p = p.resize((PW, int(p.height*s)), Image.LANCZOS); mh = 1780
    if p.height > mh: p = p.crop((0, (p.height-mh)//2, PW, (p.height-mh)//2+mh))
    im.paste(p, (0, 260+(mh-p.height)//2)); d = ImageDraw.Draw(im); _status(d, uhr); ctext(d, PW/2, 180, titel, F('inter6', 56), (240, 240, 244)); ctext(d, PW/2, 2160, 'Teilen          Bearbeiten          Löschen', F('inter', 44), (200, 203, 210)); return im
def _curve(gain, n=180, seed=3):
    r = np.random.default_rng(seed); t = np.linspace(0, 1, n); w = np.cumsum(r.standard_normal(n)); w = w-w[0]-(w[-1]-w[0])*t; w /= np.abs(w).max()+1e-6
    return t, (t**1.25*(1 if gain >= 0 else -1)*1.0+w*.24)
def app_depot(gain=1284.50, date='Heute, 14:32', wert=None, prozent=None, name='Mein Depot', seed=3, uhr='14:32', positionen=(('Welt-Fonds', 812.40), ('Technik-Mix', 340.10), ('Gold', 132.00))):
    """trading account on the phone; gain in euro (negative = loss, red)"""
    im = grad(PW, PH, (16, 20, 30), (9, 11, 17)); d = ImageDraw.Draw(im); _status(d, uhr); up = gain >= 0 if not isinstance(gain, str) else not gain.startswith('-'); c = (56, 208, 128) if up else (240, 78, 76)
    d.text((70, 235), name, font=F('inter7', 72), fill=(245, 247, 250), anchor='lm'); d.text((70, 325), date, font=F('inter', 48), fill=(140, 148, 165), anchor='lm')
    if wert is not None: d.text((70, 450), euro(wert), font=fit(euro(wert), 'inter7', 118, 940), fill=(245, 247, 250), anchor='lm')
    g = euro(gain, True); f = fit(g, 'inter9', 176 if wert is None else 150, 950); d.text((66, 480 if wert is None else 610), g, font=f, fill=c, anchor='lm')
    if prozent is not None: d.text((70, 740), (prozent if isinstance(prozent, str) else f'{prozent:+.1f} %'.replace('.', ',')), font=F('inter7', 84), fill=c, anchor='lm')
    t, v = _curve(1 if up else -1, seed=seed); x = 40+t*(PW-80); y0, y1 = 860, 1430; q = y1-(v-v.min())/(v.max()-v.min())*(y1-y0); lay = Image.new('L', (1, PH), 0); lay.putdata([max(0, int(95*(1-(k-y0)/(y1+120-y0)))) if k > y0-5 else 0 for k in range(PH)]); lay = lay.resize((PW, PH)); m = Image.new('L', (PW, PH), 0); ImageDraw.Draw(m).polygon([*zip(x, q), (x[-1], y1+120), (x[0], y1+120)], fill=255)
    im.paste(Image.new('RGB', (PW, PH), c), (0, 0), Image.fromarray((np.asarray(lay, 'f4')*np.asarray(m, 'f4')/255).astype('u1')))
    for k in range(4): d.line([(40, y0+k*190), (PW-40, y0+k*190)], fill=(38, 44, 58), width=2)
    d.line([*zip(x, q)], fill=c, width=10, joint='curve'); d.ellipse([x[-1]-18, q[-1]-18, x[-1]+18, q[-1]+18], fill=c)
    for i, z in enumerate(('1T', '1W', '1M', '1J', 'Max')):
        X = 140+i*200
        if i == 2: rr(d, (X-70, 1590, X+70, 1670), 40, fill=(48, 56, 74))
        ctext(d, X, 1630, z, F('inter6', 46), (230, 233, 240) if i == 2 else (130, 138, 155))
    y = 1790
    for n, v in positionen[:3]:
        d.line([(60, y-65), (PW-60, y-65)], fill=(36, 42, 56), width=2); d.text((70, y), n, font=F('inter6', 58), fill=(235, 238, 244), anchor='lm'); s = euro(v, True); d.text((PW-70, y), s, font=F('inter6', 58), fill=(56, 208, 128) if not s.startswith('-') else (240, 78, 76), anchor='rm'); y += 140
    rr(d, (370, PH-38, 710, PH-26), 6, fill=(235, 238, 245)); return im
def app_bank(titel='Überweisung gesendet', betrag=50.0, an='Lena Berger', saldo=None, uhr='14:32', ok=True, zeile='Verwendungszweck: Danke!'):
    """banking app: transfer confirmation / balance"""
    im = Image.new('RGB', (PW, PH), (245, 246, 249)); d = ImageDraw.Draw(im); d.rectangle([0, 0, PW, 1010], fill=(24, 62, 74)); _status(d, uhr); c = (62, 190, 130) if ok else (226, 70, 62); S = im
    d.ellipse([PW/2-120, 220, PW/2+120, 460], fill=c); d.line([(PW/2-52, 345), (PW/2-12, 388), (PW/2+58, 298)] if ok else [(PW/2-45, 295), (PW/2+45, 385)], fill=(255, 255, 255), width=24, joint='curve')
    if not ok: d.line([(PW/2+45, 295), (PW/2-45, 385)], fill=(255, 255, 255), width=24)
    ctext(d, PW/2, 570, titel, fit(titel, 'inter6', 76, 980), (255, 255, 255)); ctext(d, PW/2, 780, euro(betrag), fit(euro(betrag), 'inter9', 200, 980), (255, 255, 255)); y = 1130
    for a, b in (('Empfänger', an), ('Kontostand', euro(saldo) if saldo is not None else None)):
        if b is None: continue
        rr(d, (50, y, PW-50, y+260), 40, fill=(255, 255, 255)); d.text((100, y+72), a, font=F('inter', 52), fill=(110, 116, 128), anchor='lm'); d.text((100, y+172), b, font=fit(b, 'inter7', 98, 860), fill=(20, 24, 32), anchor='lm'); y += 300
    for l in wrap(zeile, F('inter', 56), 900): d.text((100, y+40), l, font=F('inter', 56), fill=(80, 86, 98), anchor='lm'); y += 76
    rr(d, (50, 2050, PW-50, 2200), 75, fill=(24, 62, 74)); ctext(d, PW/2, 2125, 'Fertig', F('inter6', 64), (255, 255, 255)); return im
def foto_datei(name='platz', w=1200, h=1600):
    """demo photographs (tone-mapped crops of the CC0 HDRIs): platz, meer, abend, bruecke"""
    p = os.path.join(OUT, f'foto2_{name}_{w}x{h}.jpg')
    if not os.path.exists(p):
        os.makedirs(OUT, exist_ok=True); f, u, v, fov = dict(platz=('san_giuseppe_bridge_2k.hdr', .47, .05, 62), meer=('blouberg_sunrise_2_1k.hdr', .5, .06, 60), abend=('venice_sunset_1k.hdr', .60, .10, 60), bruecke=('pedestrian_overpass_1k.hdr', .75, .06, 65))[name]
        e = cv2.imread(os.path.join(R, 'assets', 'hdr', f), -1); H, W = e.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype('f4'); fl = .5*h/math.tan(math.radians(fov/2)); X, Y = (xx-w/2)/fl, -(yy-h/2)/fl; az = np.arctan(X); el = np.arctan(Y/np.sqrt(1+X*X))+v
        o = cv2.remap(e, (((u+az/2/math.pi)%1)*W).astype('f4'), ((.5-el/math.pi)*H).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP); o = np.clip(np.nan_to_num(o, posinf=500), 0, 500)/np.percentile(o, 60)*.75; o = o*(1+o/9)/(1+o); o = cv2.GaussianBlur((o**(1/2.2)*255).clip(0, 255).astype('u1'), (0, 0), .8); cv2.imwrite(p, o, [1, 93])
    return p
# ------------------------------------------------------------------ paper documents
def bon(items=(('Milch 1,5 %', 1.19), ('Bauernbrot', 3.49), ('Butter', 2.29), ('Äpfel 1 kg', 2.99)), total=None, laden='FRISCHEMARKT AM TOR', datum='12.05.2025  14:32', markiert=None, gegeben=None, rueck=None, fuss='Vielen Dank für Ihren Einkauf!', titel=None, nr='0417'):
    """till receipt 58 mm.  items: (name, price) or (name, price, 'n x'); prefix '!' or index in markiert -> marker line (drawn larger)."""
    W = 760; rows = []; mk = set(markiert if isinstance(markiert, (list, tuple, set)) else [] if markiert is None else [markiert]); add = lambda k, *a: rows.append((k,)+a)
    for l in wrap(laden, F('cond9', 66), W-60): add('c', l, 'cond9', 66)
    add('c', 'Marktgasse 7', 'cond', 42); add('gap', 14); add('lr', datum, 'Bon '+nr, 'cond', 38); add('dash',)
    if titel: add('c', titel, 'cond9', 60)
    s = 0
    for i, it in enumerate(items):
        n, m = unmark(it[0]); p = it[1]; m = m or i in mk; s += p if not isinstance(p, str) else 0
        if len(it) > 2: add('l', it[2], 'cond', 40)
        add('lr', n, euro(p, sym=False), 'cond7' if m else 'cond', 88 if m else 54, m)
    total = s if total is None else total; add('dash',); mt = 'total' in mk or 'summe' in mk; add('lr', 'SUMME', euro(total), 'cond9', 84, mt)
    if gegeben is not None:
        add('lr', 'Bar', euro(gegeben), 'cond7', 56, 'gegeben' in mk); r = rueck if rueck is not None else gegeben-total; add('lr', 'Rückgeld', euro(r), 'cond7', 56, 'rueck' in mk)
    add('dash',); tt = total if not isinstance(total, str) else 0; add('lr', 'enth. MwSt. 7 %', euro(tt-tt/1.07, sym=False), 'cond', 38); add('gap', 16)
    for l in wrap(fuss, F('cond', 44), W-80): add('c', l, 'cond', 44)
    add('bar',); H = 60
    hh = lambda r: dict(c=lambda: r[3]*1.25, l=lambda: r[3]*1.2, lr=lambda: r[4]*(1.42 if len(r) > 5 and r[5] else 1.28), dash=lambda: 34, gap=lambda: r[1], bar=lambda: 170)[r[0]]()
    H += int(sum(hh(r) for r in rows))+60; im = paper(W, H, (247, 247, 246), 3, .9); d = ImageDraw.Draw(im); y = 50; k = (44, 44, 52); M = []
    for r in rows:
        h = hh(r); cy = y+h/2
        if r[0] == 'c': ctext(d, W/2, cy, r[1], F(r[2], r[3]), k)
        elif r[0] == 'l': d.text((36, cy), r[1], font=F(r[2], r[3]), fill=k, anchor='lm')
        elif r[0] == 'lr':
            wr = tw(r[2], F(r[3], r[4])); d.text((W-36, cy), r[2], font=F(r[3], r[4]), fill=k, anchor='rm'); d.text((36, cy), r[1], font=fit(r[1], r[3], r[4], W-100-wr), fill=k, anchor='lm')
            if len(r) > 5 and r[5]: M.append((14, y+h*.06, W-16, y+h*.94))
        elif r[0] == 'dash': d.text((W/2, cy), '-'*200, font=F('cond', 40), fill=k, anchor='mm')
        elif r[0] == 'bar':
            g = np.random.default_rng(int(nr) if str(nr).isdigit() else 5); x = 130
            while x < W-130: b = int(g.integers(1, 4))*4; d.rectangle([x, y+30, x+b-1, y+140], fill=k); x += b+int(g.integers(1, 4))*4
        y += h
    a = np.asarray(im, 'f4'); ink = (a.mean(2) < 150)[..., None]; a = np.where(ink, a+np.clip(fbm(H, W, 90, 8, 2), 0, 2)[..., None]*16+(np.random.default_rng(1).random((H, W, 1)) < .10)*28, a); a[:, ::97] += 3; im = Image.fromarray(a.clip(0, 255).astype('u1')).filter(ImageFilter.GaussianBlur(.7))
    for i, b in enumerate(M): marker(im, b, seed=i+2, ang=.004)
    im.info['marks'] = json.dumps([[b[0]/W, b[1]/H, b[2]/W, b[3]/H] for b in M]); return im
A4 = (1240, 1754)
def _doc(seed=1, col=(251, 250, 247)): return paper(*A4, col, seed, .7)
def _head(im, firma, unter, adr):
    d = ImageDraw.Draw(im); d.rectangle([90, 92, 102, 178], fill=(40, 74, 104)); d.text((124, 116), firma, font=fit(firma, 'inter7', 50, 760), fill=(30, 36, 46), anchor='lm'); d.text((124, 164), unter, font=F('inter', 26), fill=(105, 110, 120), anchor='lm')
    for i, l in enumerate(adr): d.text((90, 250+i*36), l, font=F('inter', 28), fill=(50, 54, 62))
    return d
def _table(im, d, y, rows, cols, fs, mk, M, lw=None):
    """rows of tuples, cols = [(x, anchor)]"""
    for i, r in enumerate(rows):
        t0, m = unmark(r[0]); m = m or i in mk; fz = fs*(1.9 if m else 1); h = fz*(1.5 if m else 1.75); r = (t0,)+tuple(r[1:])
        for j, (t, (x, a, w)) in enumerate(zip(r, cols)):
            if t is None: continue
            t = euro(t, True, False) if not isinstance(t, str) else t; c = (30, 33, 40)
            if a == 'rm' and t.startswith('-'): c = (168, 34, 32)
            if m and len(cols) == 3: x, w = ((100, 135), (250, 500), (1140, 385))[j]
            d.text((x, y+h/2), t, font=fit(t, 'inter7' if m else 'inter', fz, w), fill=c, anchor=a)
        if m: M.append((78, y+h*.08, 1162, y+h*.92))
        d.line([(90, y+h), (1150, y+h)], fill=(214, 216, 220), width=2); y += h
    return y
def _marks(im, M):
    for i, b in enumerate(M): marker(im, b, seed=i+4, ang=.002)
    W, H = im.size; im.info['marks'] = json.dumps([[b[0]/W, b[1]/H, b[2]/W, b[3]/H] for b in M]); return im
def rechnung(firma='Meisterbetrieb Hollberg', an=('Lena Berger', 'Lindenweg 4'), nr='2025-0417', datum='12. Mai 2025', posten=(('Anfahrt', 45.0), ('Arbeitszeit 2 Std.', 130.0), ('Material', 38.5)), total=None, markiert=None, titel='Rechnung', hinweis='Zahlbar innerhalb von 14 Tagen.', stempel=None):
    im = _doc(2); d = _head(im, firma, 'Lindenweg 12 · Telefon 0151 000 000', an); mk = set(markiert if isinstance(markiert, (list, tuple, set)) else [] if markiert is None else [markiert]); M = []
    d.text((1150, 268), datum, font=F('inter', 28), fill=(50, 54, 62), anchor='ra'); d.text((90, 440), titel, font=fit(titel, 'inter9', 92, 1060), fill=(24, 28, 36)); d.text((90, 556), 'Nr. '+nr, font=F('inter', 32), fill=(100, 105, 115))
    y = _table(im, d, 630, [(a, euro(b)) for a, b in posten], [(100, 'lm', 700), (1140, 'rm', 330)], 50, mk, M); total = sum(b for a, b in posten) if total is None else total; y += 26; h = 124
    d.text((100, y+h/2), 'Gesamt', font=F('inter9', 92), fill=(20, 24, 32), anchor='lm'); d.text((1140, y+h/2), euro(total), font=fit(euro(total), 'inter9', 108, 640), fill=(20, 24, 32), anchor='rm')
    if 'total' in mk or 'summe' in mk or not mk and not M: M.append((78, y+4, 1162, y+h-4))
    y += h+50
    for l in wrap(hinweis, F('inter', 36), 1050): d.text((100, y), l, font=F('inter', 36), fill=(60, 64, 72)); y += 50
    _marks(im, M)
    if stempel: im = stempel_auf(im, stempel, (760, min(y+190, 1560)))
    return im
def stempel_auf(im, text, c, col=(186, 36, 40), size=96, ang=9):
    f = F('cond9', size); w = int(tw(text, f)+90); h = int(size*1.55); s = Image.new('L', (w, h), 0); d = ImageDraw.Draw(s); d.rounded_rectangle([6, 6, w-7, h-7], 16, outline=255, width=9); d.text((w/2, h/2), text, font=f, fill=255, anchor='mm'); s = s.rotate(ang, expand=True, resample=Image.BICUBIC)
    a = np.asarray(s, 'f4')/255*np.clip(.78+.30*fbm(s.height, s.width, 26, 3), .15, 1); m = Image.new('L', im.size, 0); m.paste(Image.fromarray((a*255).astype('u1')), (int(c[0]-s.width/2), int(c[1]-s.height/2))); m = np.asarray(m, 'f4')[..., None]/255
    b = np.asarray(im.convert('RGB'), 'f4'); info = im.info; o = Image.fromarray((b*(1-m)+b/255*np.array(col, 'f4')*m).clip(0, 255).astype('u1')); o.info.update(info); return o
def kontoauszug(rows=(('02.05.', 'Gehalt', 2140.00), ('03.05.', 'Miete', -780.00), ('07.05.', '!Unbekannt', -499.00), ('09.05.', 'Supermarkt', -63.20)), saldo=797.8, name='Karim Haddad', bank='Stadtbank Lindental', monat='Mai 2025', markiert=None, alt=None):
    """rows: (date, text, amount).  '!' in front of the text or index in markiert = highlighted"""
    im = _doc(3); d = _head(im, bank, 'Kontoauszug', ()); mk = set(markiert if isinstance(markiert, (list, tuple, set)) else [] if markiert is None else [markiert]); M = []
    d.text((90, 236), 'Kontoauszug', font=F('inter9', 80), fill=(24, 28, 36)); d.text((90, 340), f'{name}  ·  {monat}', font=F('inter', 36), fill=(90, 95, 105)); y = 430; rr(d, (80, y, 1160, y+58), 6, fill=(226, 232, 238))
    for x, a, t in ((100, 'lm', 'Datum'), (290, 'lm', 'Buchung'), (1140, 'rm', 'Betrag €')): d.text((x, y+29), t, font=F('inter6', 32), fill=(50, 58, 70), anchor=a)
    R2 = []
    for i, r in enumerate(rows):
        t, m = unmark(r[1]); R2.append((r[0], t, r[2])); m and mk.add(i)
    y = _table(im, d, y+62, R2, [(100, 'lm', 170), (290, 'lm', 470), (1140, 'rm', 380)], 52, mk, M); y += 30; col = (168, 34, 32) if (saldo if not isinstance(saldo, str) else 0) < 0 else (20, 24, 32)
    d.text((100, y+60), 'Kontostand', font=F('inter9', 66), fill=(20, 24, 32), anchor='lm'); d.text((1140, y+60), euro(saldo), font=fit(euro(saldo), 'inter9', 84, 620), fill=col, anchor='rm')
    if 'saldo' in mk: M.append((78, y+4, 1162, y+116))
    return _marks(im, M)
def brief(text='Liebe Ruth,\nich habe lange überlegt, ob ich dir schreibe. Es tut mir leid.\n\nDein Karl', handschrift=True, size=None, font=None, farbe=None, papier=None, seed=1, liniert=False, betreff=None, absender=None, format='a4'):
    """letter.  handschrift=True: ink handwriting (font hand|kalam|alt|brief|eilig), else typed letter with optional betreff/absender.  '!' at the start of a paragraph = marker"""
    W, H = A4 if format == 'a4' else (1240, 880) if format == 'quer' else (1080, 1530); im = paper(W, H, papier or ((249, 244, 230) if handschrift else (251, 250, 247)), seed, 1.4 if handschrift else .7); d = ImageDraw.Draw(im); mg = 110
    if handschrift:
        font = font or 'hand'; size = size or 128
        while size > 50 and sum(len(wrap(p, F(font, size), W-2*mg)) for p in text.split('\n'))*size*1.08 > H-230: size *= .95
        if liniert:
            for y in range(int(150+size*.95), H-80, int(size*1.08)): d.line([(40, y), (W-40, y)], fill=(190, 205, 226), width=3)
        handwrite(im, (mg, 130), text, font, size, farbe or (26, 38, 92), W-2*mg, seed=seed, lead=1.08, slope=-.008 if not liniert else 0); return im
    size = size or 64; y = 150; M = []
    if absender: d.text((mg, y), absender, font=fit(absender, 'serif7', 50, W-2*mg), fill=(30, 34, 44)); y += 74; d.line([(mg, y), (W-mg, y)], fill=(120, 126, 138), width=3); y += 90
    if betreff:
        for l in wrap(betreff, F('serif7', size*1.35), W-2*mg): d.text((mg, y), l, font=F('serif7', size*1.35), fill=(22, 24, 30)); y += size*1.9
        y += size*.5
    for p in text.split('\n'):
        p, m = unmark(p); f = F('serif7' if m else 'serif', size*(1.1 if m else 1))
        for l in wrap(p, f, W-2*mg):
            d.text((mg, y), l, font=f, fill=(28, 30, 38))
            if m: M.append((mg-16, y-size*.12, mg+tw(l, f)+18, y+size*1.45))
            y += size*1.72
        y += size*.35
    return _marks(im, M)
def zettel(text='Bin gleich zurück!', farbe='gelb', font='hand7', size=None, seed=1, tinte=None):
    """sticky note, square.  farbe gelb|rosa|blau|gruen|weiss"""
    c = dict(gelb=(250, 226, 98), rosa=(248, 164, 178), blau=(150, 206, 232), gruen=(186, 222, 130), weiss=(248, 247, 243))[farbe]; W = 900; im = paper(W, W, c, seed, 1.6); a = np.asarray(im, 'f4')*np.linspace(.93, 1.02, W)[:, None, None]; im = Image.fromarray(a.clip(0, 255).astype('u1')); size = size or 250
    while size > 60:
        ls = wrap(text, F(font, size), W-150)
        if len(ls)*size*.86 < W-170 and max(tw(l, F(font, size)) for l in ls) < W-140: break
        size *= .95
    handwrite(im, (80, (W-len(ls)*size*.86)/2-size*.12), '\n'.join(ls), font, size, tinte or (24, 26, 38), None, .86, seed, slope=-.02); return im
def vertrag(titel='Mietvertrag', absaetze=('§ 1 Mietsache', 'Vermietet wird die Wohnung im zweiten Stock.', '§ 2 Miete', '!Die Miete beträgt 780 Euro im Monat.', '§ 3 Kündigung', 'Die Frist beträgt drei Monate.'), unterschrift=None, name='', datum='12. Mai 2025', size=58, stift='#1c2a66'):
    """contract page; paragraphs starting with § are headings, '!' = marker, unterschrift = handwritten signature (None = empty line)"""
    im = _doc(4); d = ImageDraw.Draw(im); y = 110; M = []; f = fit(titel, 'serif7', 96, 1060); ctext(d, 620, y+50, titel, f, (20, 22, 28)); y += 170; d.line([(110, y), (1130, y)], fill=(60, 64, 72), width=3); y += 50
    for p in absaetze:
        p, m = unmark(p); h = p.startswith('§'); fz = F('serif7' if h or m else 'serif', size*(1.55 if m else 1))
        if h: y += 22
        for l in wrap(p, fz, 1020):
            d.text((110, y), l, font=fz, fill=(28, 30, 36))
            if m: M.append((96, y-8, 110+tw(l, fz)+16, y+size*2.02))
            y += size*(2.12 if m else 1.5)
        y += 14
    _marks(im, M); d = ImageDraw.Draw(im); y = max(y+190, 1480); sx = 560; d.line([(110, y), (480, y)], fill=(40, 42, 50), width=3); d.line([(sx, y), (1130, y)], fill=(40, 42, 50), width=3); d.text((110, y+12), 'Datum', font=F('serif', 28), fill=(80, 84, 92)); d.text((sx, y+12), 'Unterschrift'+(f' {name}' if name else ''), font=F('serif', 28), fill=(80, 84, 92))
    if unterschrift: handwrite(im, (125, y-86), datum.replace('Mai', 'Mai'), 'hand', 72, hexc(stift), None, seed=3); handwrite(im, (sx+20, y-150), unterschrift, 'alt' if len(unterschrift) < 16 else 'hand', 96 if len(unterschrift) < 12 else 80, hexc(stift), None, seed=5, slope=-.05)
    im.info['sign'] = json.dumps([(sx+20)/1240, y/1754]); im.info['marks'] = json.dumps([[b[0]/1240, b[1]/1754, b[2]/1240, b[3]/1754] for b in M]); return im
MON = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split()
def kalenderblatt(monat=5, jahr=2025, markiert=12, eintraege=None, durchgestrichen=(), bild=None, farbe='#b23a34'):
    """wall calendar month sheet with photo on top; markiert = day(s) circled in red, eintraege = {day: 'text'}, durchgestrichen = crossed-out days"""
    W, H = 1240, 1754; im = paper(W, H, (250, 250, 248), 6, .6); p = Image.open(bild or foto_datei('meer')).convert('RGB'); ph = 620; s = max(W/p.width, ph/p.height); p = p.resize((int(p.width*s)+1, int(p.height*s)+1), Image.LANCZOS); im.paste(p.crop(((p.width-W)//2, (p.height-ph)//2, (p.width-W)//2+W, (p.height-ph)//2+ph)), (0, 0)); d = ImageDraw.Draw(im); c = hexc(farbe)
    d.text((60, 715), MON[monat-1], font=F('inter9', 116), fill=(28, 30, 36), anchor='lm'); d.text((W-60, 722), str(jahr), font=F('inter', 84), fill=(120, 124, 132), anchor='rm'); cw = (W-80)/7; y0 = 830
    for i, t in enumerate('Mo Di Mi Do Fr Sa So'.split()): ctext(d, 40+cw*(i+.5), y0, t, F('inter6', 46), c if i == 6 else (110, 114, 124))
    wk = calendar.Calendar(0).monthdayscalendar(jahr, monat); rh = (H-y0-60)/len(wk); mk = [markiert] if isinstance(markiert, int) else list(markiert or ()); pos = {}
    for r, w in enumerate(wk):
        d.line([(40, y0+46+r*rh), (W-40, y0+46+r*rh)], fill=(216, 218, 222), width=3)
        for i, n in enumerate(w):
            if n: pos[n] = (40+cw*(i+.5), y0+46+rh*(r+.42)); ctext(d, *pos[n], str(n), F('inter7', 82), c if i == 6 else (34, 36, 42))
    for n in durchgestrichen: x, y = pos[n]; r = np.random.default_rng(n); q = lambda: r.normal(0, 7); handw = (40, 42, 60); d.line([(x-52+q(), y+42+q()), (x+52+q(), y-42+q())], fill=handw, width=8)
    for k, n in enumerate(mk): pen_circle(im, pos[n], 74, 62, w=11, seed=n)
    for n, t in (eintraege or {}).items(): f = fit(t, 'hand7', 64, cw*1.25); handwrite(im, (pos[int(n)][0]-tw(t, f)/2, pos[int(n)][1]+rh*.25), t, 'hand7', f.size, (190, 30, 36), None, seed=int(n))
    im.info['pos'] = json.dumps({str(k): [v[0]/W, v[1]/H] for k, v in pos.items()}); return im
def folie(title='Unser neues Konzept', lines=('Mehr Umsatz', 'Weniger Kosten', 'Glückliche Kunden'), name='', diagramm=None, farbe='#1f4e79', w=1920, h=1080):
    """presentation slide 16:9; diagramm = list of values -> bar chart on the right"""
    im = Image.new('RGB', (w, h), (250, 250, 251)); d = ImageDraw.Draw(im); c = hexc(farbe); d.rectangle([0, 0, 40, h], fill=c); f = fit(title, 'inter9', 150, w-220); d.text((120, 150), title, font=f, fill=c, anchor='lm'); d.rectangle([124, 262, 480, 274], fill=(235, 150, 50)); y = 400; wmax = w-260 if not diagramm else 900
    for l in lines:
        d.ellipse([126, y-16, 158, y+16], fill=(235, 150, 50)); f = F('inter6', 92)
        for q in wrap(l, f, wmax): d.text((200, y), q, font=f, fill=(38, 44, 56), anchor='lm'); y += 112
        y += 34
    if diagramm:
        m = max(diagramm); bw = 640/len(diagramm)
        for i, v in enumerate(diagramm): x = 1160+i*bw; d.rectangle([x, 900-520*v/m, x+bw*.68, 900], fill=c if i < len(diagramm)-1 else (235, 150, 50))
        d.line([(1130, 902), (1820, 902)], fill=(120, 126, 136), width=5)
    if name: d.text((w-70, h-60), name, font=F('inter', 48), fill=(120, 126, 136), anchor='rm')
    return im
def monitor_depot(gain=1284.50, name='Mein Depot', wert=24310.75, date='Heute, 14:32', seed=3, w=1920, h=1200, positionen=(('Welt-Fonds', 812.40), ('Technik-Mix', 340.10), ('Gold', 132.0))):
    """trading account on a monitor"""
    im = grad(w, h, (18, 22, 32), (10, 12, 19)); d = ImageDraw.Draw(im); gs = euro(gain, True); up = not gs.startswith('-'); c = (56, 208, 128) if up else (240, 78, 76); d.rectangle([0, 0, w, 96], fill=(27, 33, 47)); d.text((60, 48), name, font=F('inter7', 52), fill=(240, 242, 247), anchor='lm'); d.text((w-60, 48), date, font=F('inter', 40), fill=(150, 158, 175), anchor='rm')
    d.text((60, 235), gs, font=fit(gs, 'inter9', 210, 1150), fill=c, anchor='lm')
    if wert is not None: d.text((w-60, 180), 'Gesamtwert', font=F('inter', 44), fill=(150, 158, 175), anchor='rm'); d.text((w-60, 262), euro(wert), font=fit(euro(wert), 'inter7', 88, 600), fill=(240, 242, 247), anchor='rm')
    x0, x1, y0, y1 = 60, 1240, 420, 1130; r = np.random.default_rng(seed); n = 46; t, v = _curve(1 if up else -1, n+1, seed); v = (v-v.min())/(v.max()-v.min()); Y = lambda q: y1-40-q*(y1-y0-90); bw = (x1-x0)/n
    for k in range(6): d.line([(x0, y0+k*142), (x1, y0+k*142)], fill=(38, 44, 60), width=2)
    for i in range(n): a, b = v[i], v[i+1]; X = x0+(i+.5)*bw; q = (56, 208, 128) if b >= a else (240, 78, 76); s = .03+.03*r.random(); d.line([(X, Y(max(a, b)+s)), (X, Y(min(a, b)-s))], fill=q, width=3); d.rectangle([X-bw*.33, Y(max(a, b)+.006), X+bw*.33, Y(min(a, b)-.006)], fill=q)
    y = 440
    for nm, z in positionen: rr(d, (1310, y, w-60, y+180), 18, fill=(29, 35, 50)); s = euro(z, True); d.text((1345, y+55), nm, font=F('inter', 44), fill=(200, 206, 218), anchor='lm'); d.text((1345, y+125), s, font=F('inter7', 62), fill=(56, 208, 128) if not s.startswith('-') else (240, 78, 76), anchor='lm'); y += 215
    return im
# ------------------------------------------------------------------ money, labels, cards
NOTE = {5: ('#8d9793', '#5a6a68', 120, 62), 10: ('#cf6f66', '#8f2f35', 127, 67), 20: ('#5f8fc4', '#22477f', 133, 72), 50: ('#e39a4c', '#a4531a', 140, 77), 100: ('#83b176', '#35663a', 147, 77), 200: ('#d9b84e', '#8d6a17', 153, 77)}
def geldschein(betrag=50, seed=1, rueck=False):
    """invented film money: colour and numeral read like cash, but own ornament design, no map, no stars, no real architecture; marked FILMGELD"""
    c, dk, mw, mh = NOTE[betrag]; c = np.array(hexc(c), 'f4'); dk = np.array(hexc(dk), 'f4'); s = 11; W, H = mw*s, mh*s; yy, xx = np.mgrid[0:H, 0:W].astype('f4'); u, v = xx/W, yy/H; pale = np.array((246, 240, 226), 'f4')
    a = pale*(1-.55*np.clip(.55+.45*np.sin(u*5+.6), 0, 1)[..., None])+c*(.55*np.clip(.55+.45*np.sin(u*5+.6), 0, 1))[..., None]
    for k, (f1, f2, am) in enumerate(((9, 31, .10), (7, 43, .07), (13, 23, .06))): ph = v*H/7+am*H/7*4*np.sin(u*f1+k)+3*np.sin(u*f2); ln = np.clip(np.abs(((ph+k*.33) % 1)-.5)*7-2.2, 0, 1); a = a*(1-.24*ln[..., None])+dk*(.24*ln[..., None])
    for cx, cy, R0, n in ((.60, .50, .43, 12), (.60, .50, .30, 18), (.86, .30, .20, 9)):     # rosettes
        X, Y = (u-cx)*W/H, v-cy; r = np.hypot(X, Y); th = np.arctan2(Y, X); q = r-R0*(.80+.12*np.cos(n*th)+.05*np.cos(3*n*th)); m = np.exp(-(q/.006)**2)+np.exp(-((q+.05)/.005)**2)+.6*(np.sin((r*38+np.cos(n*th)*1.3)*2*math.pi/2) > .7)*(r < R0*.72); m = np.clip(m, 0, 1)[..., None]*.75; a = a*(1-m)+dk*m
    im = Image.fromarray(a.clip(0, 255).astype('u1')); d = ImageDraw.Draw(im); D = tuple(int(x) for x in dk*.72); x0 = .60*W; b = .84*H     # abstract gate
    for k in range(4): rr(d, (x0-H*(.30-.06*k), H*(.24+.055*k), x0+H*(.30-.06*k), b+H*.3), H*.3, outline=D, width=5)
    d.rectangle([0, b, W, H], fill=tuple(int(x) for x in dk*.9)); d.rectangle([0, 0, W, H*.035], fill=tuple(int(x) for x in dk*.9))
    t = str(betrag); d.text((W*.035, H*.05), t, font=F('inter9', H*.42), fill=D); d.text((W*.965, H*.83), t, font=F('inter9', H*.30), fill=D, anchor='rs'); d.text((W*.045, H*.60), 'EURO', font=F('inter9', H*.13), fill=D); d.text((W*.05, H*.955), f'FILMGELD  ·  KEIN ZAHLUNGSMITTEL', font=F('inter6', H*.065), fill=(245, 240, 228), anchor='ls')
    sx = int(W*.80); st = np.asarray(im, 'f4').copy(); w = int(W*.055); sh = np.linspace(0, 1, w)[None, :, None]; hol = np.stack([.72+.2*np.sin(yy[:, :w]/60+k+xx[:, :w]/30) for k in (0, 1.2, 2.2)], -1)*255; st[:, sx:sx+w] = st[:, sx:sx+w]*.25+hol*.75; im = Image.fromarray(st.clip(0, 255).astype('u1'))
    rngs = np.random.default_rng(seed); ImageDraw.Draw(im).text((W*.36, H*.07), 'FG'+''.join(str(z) for z in rngs.integers(0, 10, 9)), font=F('cond7', H*.075), fill=(24, 24, 28))
    a = np.asarray(im, 'f4')*(1-.05*np.clip(fbm(H, W, 160, seed, 3), -1, 1.6))[..., None]; return Image.fromarray(a.clip(0, 255).astype('u1'))
def schulheft(text='Meine Familie\nIch habe eine Mama\nund einen Papa und\neine liebe Oma.', korrektur=None, note=None, seed=1, lineatur='liniert', size=112, font='kind', tinte=(40, 62, 140)):
    """exercise book page, child's handwriting; korrektur = red teacher's note, note = red mark ('1', '5')"""
    W, H = 1240, 1754; im = paper(W, H, (250, 249, 244), seed, .8); d = ImageDraw.Draw(im); lh = int(size*1.26)
    if lineatur == 'kariert':
        for x in range(0, W, 59): d.line([(x, 0), (x, H)], fill=(196, 212, 230), width=2)
        for y in range(0, H, 59): d.line([(0, y), (W, y)], fill=(196, 212, 230), width=2)
        lh = 59*max(2, round(size*1.2/59)); y0 = 59*3
    else:
        y0 = 210
        for y in range(y0, H, lh): d.line([(0, y), (W, y)], fill=(168, 190, 218), width=3)
    d.line([(W-150, 0), (W-150, H)], fill=(222, 120, 120), width=3)
    y = handwrite(im, (70, y0+lh-size*1.02-(12 if lineatur == 'liniert' else 6)), text, font, size, tinte, W-250, seed=seed, wobble=1.25, line_h=lh)
    if korrektur: y = handwrite(im, (90, y+lh*.35), korrektur, 'hand7', size*1.05, (205, 30, 34), W-260, seed=seed+5, slope=-.03)
    if note: handwrite(im, (W-330, min(y, H-330)), str(note), 'hand7', 250, (205, 30, 34), None, seed=seed+7); pen_circle(im, (W-265, min(y, H-330)+170), 130, 125, (205, 30, 34), 9, seed)
    return im
def preisschild(text='Strickjacke', preis=49.90, alt=None, sale=None, w=900, h=1350):
    """hang tag"""
    im = paper(w, h, (245, 240, 228), 4, 1.5); d = ImageDraw.Draw(im); rr(d, (42, 42, w-42, h-42), 36, outline=(90, 76, 60), width=5); f = F('serif', 92); y = 330
    for l in wrap(text, f, w-150): ctext(d, w/2, y, l, fit(l, 'serif', 92, w-140), (52, 44, 38)); y += 115
    d.line([(w*.3, y), (w*.7, y)], fill=(150, 130, 105), width=4); p = euro(preis)
    if alt is not None: a = euro(alt); f = fit(a, 'inter7', 130, w-240); ctext(d, w/2, y+140, a, f, (105, 96, 86)); q = tw(a, f)/2+24; d.line([(w/2-q, y+165), (w/2+q, y+112)], fill=(196, 32, 34), width=13); y += 170
    ctext(d, w/2, y+210, p, fit(p, 'inter9', 250, w-120), (196, 32, 34) if alt is not None or sale else (34, 30, 28))
    if sale: im = stempel_auf(im, sale, (w/2, h-190), size=110, ang=6)
    return im
def schild(text='Suche Arbeit', w=1500, h=1000, font='gochi', seed=1, farbe=(24, 22, 22), pappe=(178, 138, 94)):
    """cardboard sign, thick marker handwriting"""
    rng = np.random.default_rng(seed); a = np.full((h, w, 3), pappe, 'f4'); a *= (1+.035*fbm(h, w, 200, seed, 4)+.02*rng.standard_normal((h, w))+.022*np.sin(np.arange(w)*2*math.pi/27)[None])[..., None]; spk = rng.random((h, w)) < .0012; a[cv2.dilate(spk.astype('u1'), np.ones((2, 5))) > 0] *= .82; im = Image.fromarray(a.clip(0, 255).astype('u1')); size = 460
    while size > 60:
        ls = wrap(text, F(font, size), w-150)
        if len(ls)*size*.98 < h-130 and max(tw(l, F(font, size)) for l in ls) < w-140: break
        size *= .96
    y = (h-len(ls)*size*.98)/2-size*.05; S = []
    for k in range(2):
        for i, l in enumerate(ls): handwrite(im, ((w-tw(l, F(font, size)))/2+k*size*.012, y+i*size*.98+k*size*.012), l, font, size, farbe, None, seed=seed+i, wobble=.9)
    return im
def ausweis(name='LENA BERGER', felder=(('Geboren', '14.03.1997'), ('Gültig bis', '30.06.2031')), titel='AUSWEIS', foto=None, nr='FK 0417 220'):
    """neutral ID card (no coat of arms, no state)"""
    W, H = 1370, 864; yy, xx = np.mgrid[0:H, 0:W].astype('f4'); a = np.stack([198+26*np.sin(xx/300+yy/500), 214+14*np.sin(xx/380), 222+10*np.sin(yy/200+xx/700)], -1)
    for k in range(3): p = yy/11+6*np.sin(xx/(90+40*k)+k)+3*np.sin(xx/41); a -= np.clip(np.abs((p % 1)-.5)*8-2.8, 0, 1)[..., None]*np.array([16, 10, 6])
    im = Image.fromarray(a.clip(0, 255).astype('u1')); d = ImageDraw.Draw(im); d.rectangle([0, 0, W, 118], fill=(58, 92, 122)); d.text((50, 60), titel, font=F('inter9', 70), fill=(245, 248, 250), anchor='lm'); d.text((W-50, 60), nr, font=F('mono', 48), fill=(230, 238, 244), anchor='rm'); rr(d, (50, 165, 480, 725), 14, fill=(176, 188, 198))
    if foto: p = Image.open(foto).convert('RGB'); s = max(430/p.width, 560/p.height); p = p.resize((int(p.width*s)+1, int(p.height*s)+1), Image.LANCZOS); im.paste(p.crop(((p.width-430)//2, 0, (p.width-430)//2+430, 560)), (50, 165))
    else: g = (118, 132, 146); d.ellipse([175, 245, 355, 475], fill=g); d.pieslice([95, 500, 435, 950], 180, 360, fill=g); d.rectangle([50, 726, 480, 960], fill=tuple(int(v) for v in a[740, 200]))
    y = 200; d.text((530, y-14), 'Name', font=F('inter', 38), fill=(70, 84, 98), anchor='lm')
    for l in wrap(name, F('inter9', 104), 800): d.text((530, y+66), l, font=fit(l, 'inter9', 104, 800), fill=(20, 26, 34), anchor='lm'); y += 112
    y += 62
    for a_, b in felder: d.text((530, y), a_, font=F('inter', 38), fill=(70, 84, 98), anchor='lm'); d.text((530, y+58), b, font=fit(b, 'inter7', 74, 800), fill=(20, 26, 34), anchor='lm'); y += 142
    return im
def klingelschild(name='Berger', hand=False, w=900, h=260, seed=1):
    im = paper(w, h, (240, 236, 224), seed, 2.2)
    if hand: f = fit(name, 'hand7', 200, w-90); handwrite(im, ((w-tw(name, f))/2, h/2-f.size*.62), name, 'hand7', f.size, (26, 32, 70), None, seed=seed)
    else: ctext(ImageDraw.Draw(im), w/2, h/2, name, fit(name, 'inter7', 150, w-90), (28, 28, 32))
    return im
def etikett(an='Lena Berger', strasse='Lindenweg 4', ort='12345 Lindental', von='Versand Hollberg', w=1200, h=800, hinweis=None):
    """parcel label"""
    im = paper(w, h, (250, 250, 248), 2, .8); d = ImageDraw.Draw(im); d.rectangle([8, 8, w-9, h-9], outline=(20, 20, 24), width=6); d.text((44, 50), 'Von: '+von, font=F('inter', 40), fill=(40, 42, 48)); d.line([(8, 122), (w-8, 122)], fill=(20, 20, 24), width=5); y = 150
    for t, s in ((an, 140), (strasse, 92), (ort, 92)): d.text((44, y), t, font=fit(t, 'inter9' if s > 100 else 'inter6', s, w-90), fill=(16, 16, 20)); y += s*1.22
    d.line([(8, 545), (w-8, 545)], fill=(20, 20, 24), width=5); r = np.random.default_rng(7); x = 50
    while x < 760: b = int(r.integers(1, 5))*4; d.rectangle([x, 575, x+b-1, 745], fill=(16, 16, 20)); x += b+int(r.integers(1, 4))*4
    ctext(d, 975, 660, hinweis or 'PAKET', fit(hinweis or 'PAKET', 'inter9', 100, 350), (16, 16, 20)); return im
def zifferblatt(stil='modern', w=1600, text=''):
    """clock dial without hands. stil modern | roemisch | striche"""
    S = 1; im = Image.new('RGB', (w, w), (246, 244, 238) if stil != 'roemisch' else (240, 228, 200)); a = np.asarray(im, 'f4')+(fbm(w, w, 300, 4, 3)*(1.0 if stil != 'roemisch' else 4))[..., None]; im = Image.fromarray(a.clip(0, 255).astype('u1')); d = ImageDraw.Draw(im); c = w/2; k = (26, 26, 30)
    for i in range(60):
        t = math.radians(i*6); s, co = math.sin(t), -math.cos(t); big = i % 5 == 0; r1 = .955*c; r0 = (.875 if big else .92)*c; d.line([(c+r0*s, c+r0*co), (c+r1*s, c+r1*co)], fill=k, width=int(w*(.013 if big else .005)))
    if stil != 'striche':
        for i in range(1, 13):
            t = math.radians(i*30); r = (.715 if stil == 'modern' else .70)*c
            if stil == 'modern': ctext(d, c+r*math.sin(t), c-r*math.cos(t), str(i), F('inter7', w*.115), k)
            else:
                z = 'I II III IV V VI VII VIII IX X XI XII'.split()[i-1]; q = Image.new('L', (int(w*.3), int(w*.16)), 0); ImageDraw.Draw(q).text((w*.15, w*.08), z, font=F('serif7', w*.105), fill=255, anchor='mm'); q = q.resize((int(q.width*.72), q.height), Image.LANCZOS).rotate(-i*30, expand=True, resample=Image.BICUBIC); im.paste(Image.new('RGB', q.size, k), (int(c+r*math.sin(t)-q.width/2), int(c-r*math.cos(t)-q.height/2)), q)
    if text: ctext(d, c, c*1.36, text, F('inter6', w*.04), (90, 90, 96))
    return im
def tafel(text='', w=1600, h=1000): return schild(text, w, h, 'druck', farbe=(30, 30, 34), pappe=(246, 246, 242))
def bastelblatt(titel='1 AKTIE', zeilen=('Nr. 1 von', '10.000.000.000')):
    """home-made certificate: drawing paper, thick felt pen, hand-drawn double frame"""
    im = paper(*A4, (252, 249, 240), 9, 1.1); d = ImageDraw.Draw(im); r = np.random.default_rng(5); W, H = im.size; blau, rot = (28, 52, 120), (186, 34, 36)
    for m, w, c in ((62, 17, blau), (98, 7, rot)):
        for a, b in (((m, m), (W-m, m)), ((W-m, m), (W-m, H-m)), ((W-m, H-m), (m, H-m)), ((m, H-m), (m, m))):
            t = np.linspace(-.006, 1.006, 60); n = np.cumsum(r.normal(0, .55, 60)); n -= np.linspace(n[0], n[-1], 60); hz = abs(b[0]-a[0]) > abs(b[1]-a[1]); d.line([(a[0]+(b[0]-a[0])*q+(0 if hz else e), a[1]+(b[1]-a[1])*q+(e if hz else 0)) for q, e in zip(t, n)], fill=c, width=w, joint='curve')
    def row(t, y, mx, col, fat):
        f = mx
        while tw(t, F('gochi', f)) > W-270: f *= .97
        for q in range(fat): handwrite(im, ((W-tw(t, F('gochi', f)))/2+q*f*.013, y-f*.58+q*f*.010), t, 'gochi', f, col, None, seed=3, wobble=.75)
    row(titel, H*.27, 430, rot, 4); d.line([(W*.2+q*W*.012, H*.415+7*math.sin(q*.35)) for q in range(50)], fill=blau, width=13, joint='curve')
    for i, z in enumerate(zeilen): row(z, H*(.54+i*.155), 250, (26, 26, 30), 4 if i else 3)
    return im
KINDS = dict(anruf=anruf, chat=chat, sperrbildschirm=sperrbildschirm, foto=foto, app_depot=app_depot, app_bank=app_bank, bon=bon, rechnung=rechnung, kontoauszug=kontoauszug, brief=brief, zettel=zettel, vertrag=vertrag, kalenderblatt=kalenderblatt, folie=folie, monitor_depot=monitor_depot, geldschein=geldschein, schulheft=schulheft,
             preisschild=preisschild, schild=schild, ausweis=ausweis, klingelschild=klingelschild, etikett=etikett, zifferblatt=zifferblatt, bastelblatt=bastelblatt)
_src = None
def graphic(kind, out=None, **data):
    """draws a screen/document -> png path (cached by content).  See KINDS, props_texte.NEU and docs/API_props.md.  Unknown keys are ignored"""
    global _src
    import inspect, props_texte as X
    if kind not in KINDS and kind not in X.NEU and kind != 'notiz': raise KeyError(f'graphic {kind!r}: unknown, use one of {sorted([*KINDS, *X.NEU])}')
    if _src is None: _src = hashlib.md5(b''.join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), q), 'rb').read() for q in ('props_gfx.py', 'props_texte.py'))).hexdigest()
    st = [os.path.getmtime(v) for v in data.values() if isinstance(v, str) and len(v) < 400 and os.path.isfile(v)]
    p = out or os.path.join(OUT, kind+'_'+hashlib.md5((_src+json.dumps(data, sort_keys=True, default=str)+str(st)).encode()).hexdigest()[:14]+'.png')
    if not os.path.exists(p) or out:
        f, d = X.adapt(kind, data) or (KINDS[kind], data); sg = inspect.signature(f).parameters
        if not any(q.kind == q.VAR_KEYWORD for q in sg.values()): d = {k: v for k, v in d.items() if k in sg}
        os.makedirs(os.path.dirname(os.path.abspath(p)), exist_ok=True); im = f(**d); q = f'{p}.{os.getpid()}.tmp'; im.save(q, 'PNG', compress_level=3); m = {k: json.loads(v) for k, v in im.info.items() if k in ('marks', 'pos', 'sign', 'zeile', 'letzter', 'stift', 'notiz')}; m.update(kind=kind, data=data); json.dump(m, open(q+'j', 'w'), default=str); os.replace(q+'j', p+'.json'); os.replace(q, p)
    return p
def meta(p):
    try: return json.load(open(p+'.json'))
    except Exception: return {}
