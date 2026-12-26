"""Translates the props of the episode scripts (free vocabulary) into calls of props.py.
prop(p) -> prop object or None;  gfx(g) -> png path or None.  Unknown parameters are dropped with a note instead of stopping the render."""
import os, re, json, hashlib, inspect
import props, props_gfx as G
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FONT = ROOT+'/assets/fonts/Montserrat-%d.ttf'
COL = dict(blau='#3a5a86', weiss='#efece4', rot='#a5322c', gelb='#e0b040', gruen='#4c6b4a', dunkelgruen='#2f4a38', schwarz='#1c1d20', braun='#7a4a2c', grau='#8a8c8e')
def _png(name, data, draw):
    p = os.path.join(G.OUT, f"ad_{name}_{hashlib.md5(json.dumps([data, 3], sort_keys=True, default=str).encode()).hexdigest()[:10]}.png")
    if not os.path.exists(p): os.makedirs(G.OUT, exist_ok=True); q = f'{p}.{os.getpid()}.png'; draw().save(q); os.replace(q, p)
    return p
def _fit(d, t, w, s, k=800):
    while s > 12 and max(d.textlength(x, font=ImageFont.truetype(FONT % k, s)) for x in t.split('\n')) > w: s -= 2
    return ImageFont.truetype(FONT % k, s)
def _calc(zeile='', ergebnis='', **k):
    im = Image.new('RGB', (1080, 2240), (18, 19, 22)); d = ImageDraw.Draw(im)
    if zeile: d.text((1010, 520), zeile, font=_fit(d, zeile, 940, 90), fill=(170, 172, 178), anchor='rm')
    if ergebnis: d.text((1010, 700), ergebnis, font=_fit(d, ergebnis, 940, 150, 900), fill=(255, 255, 255), anchor='rm')
    for i, c in enumerate('C()÷789×456−123+0,%='):
        x, y = 150+(i % 4)*260, 980+(i//4)*250; d.ellipse([x-108, y-108, x+108, y+108], fill=(226, 142, 38) if i % 4 == 3 else (52, 54, 60)); d.text((x, y), c, font=ImageFont.truetype(FONT % 800, 84), fill=(255, 255, 255), anchor='mm')
    return im
def _pack(d, x, y, w, h, t):
    d.rounded_rectangle([x, y, x+w, y+h], 10, fill=(176, 196, 206)); m = w*.2; d.polygon([(x+m, y+h*.24), (x+w-m, y+h*.24), (x+w-m*.8, y+h*.92), (x+m*.8, y+h*.92)], fill=(250, 249, 244)); d.rectangle([x+m*1.1, y+h*.12, x+w-m*1.1, y+h*.26], fill=(238, 236, 228))
    d.text((x+w/2, y+h*.58), t.upper(), font=_fit(d, t.upper(), w-2*m-12, 54, 900), fill=(40, 70, 120), anchor='mm')
def _photos(text='', fotos=(), **k):
    im = G.paper(1240, 1754, (250, 249, 244), 5, .8); d = ImageDraw.Draw(im); n = max(1, len(fotos)); H = 1560//n
    for i, f in enumerate(fotos):
        y = 90+i*H; _pack(d, 90, y, 420, min(H-60, 460), f.get('produkt', '')); G.handwrite(im, (570, y+40), f.get('produkt', ''), 'hand', 150, (28, 40, 96), None, seed=i+1); G.handwrite(im, (570, y+230), f.get('notiz', ''), 'hand', 130, (190, 34, 40), None, seed=i+7); d = ImageDraw.Draw(im)
    return im
def _box_label(t, col):
    im = Image.new('RGB', (900, 1300), (246, 243, 234)); d = ImageDraw.Draw(im); d.rectangle([0, 160, 900, 330], fill=col); d.rectangle([0, 1090, 900, 1180], fill=col); w = t if len(t) < 9 else re.sub(r'(ZUCKER|SALZ|SCHUHE)$', r'\n\1', t); w = w.strip('\n'); d.multiline_text((450, 700), w, font=_fit(d, w, 800, 190, 900), fill=(30, 40, 60), anchor='mm', align='center', spacing=20); return im
def _label(t): im = Image.new('RGB', (900, 420), (246, 243, 234)); d = ImageDraw.Draw(im); d.text((450, 210), t, font=_fit(d, t, 780, 200, 900), fill=(40, 40, 46), anchor='mm'); return im
def gfx(g):
    if not g: return None
    k = g['kind']; d = dict(g.get('data') or {})
    if d.pop('direkt', 0) or (k == 'rechnung' and 'items' in d): return props.graphic(k, **d)      # same picture as in the close-ups (props_texte.py)
    if k == 'taschenrechner': return _png('calc', d, lambda: _calc(**d))
    if k == 'zettel' and d.get('fotos'): return _png('fotos', d, lambda: _photos(**d))
    if k in ('karte', 'notiz', 'zettel'): k = 'zettel'; d = dict(text=d.get('text', ''), farbe=d.get('farbe') if d.get('farbe') in ('gelb', 'rosa', 'blau', 'gruen') else 'weiss')
    if k == 'zettel' and not d['text'].strip(): return _png('leer', {}, lambda: G.paper(1240, 1754, (250, 249, 244), 5, .8))
    if k == 'preisschild' and 'preis' not in d: k = 'schild'
    if k == 'app_depot':
        if 'gewinn' in d: d['gain'] = float(re.sub(r'[^\d,-]', '', d.pop('gewinn')).replace(',', '.') or 0)
        if 'datum' in d: d['date'] = d.pop('datum')
        d.pop('zeilen', None)
    if k == 'vertrag':
        z = d.pop('zeilen', None)
        if z: d['absaetze'] = ['!'+z[0]]+list(z[1:])
    if k == 'foto' and 'beschreibung' in d:
        import props_texte; t = d.pop('beschreibung'); d.setdefault('img', props_texte.foto_fuer(t)); d.setdefault('uhr', '21:08' if 'bett' in t.lower() else '09:12')
    if k == 'folie':
        for a, b in (('titel', 'title'), ('zeilen', 'lines')):
            if a in d: d[b] = d.pop(a)
    if k == 'brief' and ('unterschrift' in d or 'form' in d): return props.graphic(k, **d)      # same signed sheet as in the inserts
    if k not in G.KINDS: print('adapt: Bild unbekannt:', k); return None
    ok = inspect.signature(G.KINDS[k]).parameters
    for q in [q for q in d if q not in ok]: print(f'adapt: {k}.{q} entfällt'); d.pop(q)
    return props.graphic(k, **d)
def prop(p):
    k = p['kind']; d = dict(p.get('data') or {}); g = p.get('graphic')
    if k == 'handy' and 'tasten' in str(p.get('variant', '')).lower(): return props.make('tastenhandy')      # "variant": "altes Tastenhandy" = same old keypad phone as in the close-ups
    if d.get('farbe') in COL: d['farbe'] = COL[d['farbe']]
    if isinstance(d.get('anhaenger'), str) and d['anhaenger'] in COL: d['anhaenger'] = COL[d['anhaenger']] if False else d['anhaenger']
    if k == 'schluessel' and d.get('anhaenger') == 'rot': import props_dinge as D; return D.schluessel_rot()      # same key as in the close-ups
    if k == 'geld' and d.get('form') == 'buendel':          # banded bundle, held at one short end (grip karte)
        import props_dinge as D; b = props.MB(1); D.buendel(b, d.get('schein', 50), (0, 0, 0), 0, int(d.get('n', 80)), 2); o = props.done(b, 'geldbuendel', (0, 0, 0)); from mathutils import Matrix
        o.data.transform(Matrix.Translation((0, 0, .035)) @ Matrix(((0, 1, 0, 0), (0, 0, -1, 0), (-1, 0, 0, 0), (0, 0, 0, 1)))); return o
    if k == 'geld' and (d.get('form') or d.get('betrag', 50) < 5):
        b = props.MB(1); m = props.pbr('muenze', '#b99a52', .28, 1.); m2 = props.pbr('muenze2', '#b9b9b4', .25, 1.)
        for i, (x, y) in enumerate(((0, 0), (.024, .006), (-.018, .017), (.007, .025), (.012, -.018))): props.lathe(b, [(0, .0022), (.0105, .0022), (.0118, .0016), (.0118, 0), (0, 0)], (x, y, .0008*i), m if i % 2 else m2, 48, 0)
        return props.done(b, 'muenzen')
    if k == 'geld' and d.get('betrag') not in G.NOTE: n = d.get('betrag') or 50; d = dict(betrag=100 if n >= 500 else 50, scheine=[100 if n >= 500 else 50]*min(12, max(2, int(n)//(100 if n >= 500 else 50))))
    if k == 'geld' and isinstance(d.get('scheine'), int): d['scheine'] = [d['betrag']]*d['scheine']
    if k == 'keksdose': d['kekse'] = max(1, round(d.get('kekse', 9)))
    if k == 'umschlag' and g: d['text'] = (g.get('data') or {}).get('text', ''); g = None
    if k == 'papiertuete' and g: d['aufdruck'] = _png('tuete', g, lambda: _label((g.get('data') or {}).get('text', ''))); g = None
    if k == 'paket' and d.get('aufschrift'):
        t = d['aufschrift']
        if 'klein' in str(d.get('form', '')):
            b = props.MB(1); m = props.pbr('papierpack', '#f4f1e8', .6, bump=.3); im = props.imgmat(_png('pack', t, lambda: _box_label(t, (70, 110, 170)))); props.slab(b, .098, .150, .062, .006, .005, m, m, m, c=(0, 0, .075))
            for r, w, q in ((0, .088, .0315), (180, .088, .0315), (90, .052, .0495), (-90, .052, .0495)): R = props.rz(r); props.plane_img(b, w, .138, .003, im, tuple(R @ props.np.array((0, -q, 0))+props.np.array((0, 0, .075))), R)
            return props.done(b, 'ware', (0, 0, .055))
        d = dict(an=t, strasse='', ort='')
    if k == 'papier' and d.get('size', 'a4') not in props.SIZES: d.pop('size')
    if k == 'papier' and 'size' not in d and g: d['size'] = dict(karte='karte', notiz='karte', zettel='a5').get(g['kind'], 'a4')
    if k == 'papier' and 'zweimal gefaltet' in str(d.get('zustand', '')): d['fold'] = [(.33, 12), (.66, 12)]
    if g and g['kind'] == 'vertrag' and 'gebastelt' in str(d.get('schrift', '')): g = dict(g, kind='bastelblatt')      # home-made share, felt pen
    im = gfx(g)
    if im: d['screen' if k in ('handy', 'laptop', 'monitor') else 'img'] = im
    elif k == 'handy' and not d.get('screen'): d['screen'] = props.graphic('sperrbildschirm', nachrichten=())
    elif k == 'papier' and d.get('size') == 'bon': d['img'] = props.graphic('bon')
    import props_dinge
    if k not in props.MAKE and k not in props_dinge.DINGE: print('adapt: Requisite unbekannt, Hand bleibt leer:', k); return None
    try: return props.make(k, **d)
    except Exception as e: print('adapt:', k, d, 'geht nicht:', repr(e), '-> Standard'); return props.make(k)
GRIP = dict(handy='phone', tastenhandy='phone', papier='papier', umschlag='papier', schulheft='papier', schild='papier', ordner='papier', tasse='tasse', glas='tasse', papiertuete='tuete', ausweis='karte', geld='papier')
