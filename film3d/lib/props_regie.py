"""Direction for the episode inserts (episodes/_inserts.json).  props_insert.insert() comes here when `surface` is given.
bau(S, kind, surface, img, d) builds the shot: generic builder per kind + recipe per shot (REZEPT, found by its content, or by _id='slug/shot').
Unknown keys of the scripts are ignored."""
import os, math, json, re
import numpy as np, bpy
from mathutils import Vector, Matrix
import props as p, props_gfx as G, props_texte as X, props_dinge as D
from props import MB, lay, onpt, make, graphic, rx, ry, rz
ORT = dict(hand='holz', holztisch='holz', cafetisch='cafe', kassenband='kasse', kueche='kueche', schreibtisch='schreibtisch', wand='wand')
WER = dict(lena=('frau', '#6f4a42'), ruth=('oma', '#5f6e66'), viktor=('opa', '#23262e'), karim=('mann', '#2f4448'), jonas=('mann', '#4d4c38'), emil=('kind', '#8c3f36'), falk=('opa', '#23262e'), fremder=('mann', '#3a3c42'))
MANTEL = dict(WER, lena=('frau', '#91775d'), ruth=('oma', '#4c252b'), karim=('mann', '#474647'))      # sleeves of the street coats (cast.py), for shots outdoors: d['aussen']
STILLE = {}
def wer(S, d, std='lena'):
    n = d.get('wer') or next((k for k in WER if k in str(d.get('hand', '')).lower()), None) or std; w = (MANTEL if d.get('aussen') else WER)[n]; return (w[0], d['aermel']) if str(d.get('aermel')).startswith('#') else w      # data aermel = '#rrggbb': sleeve like the outfit in this episode
def hand(c, wrist, dir, palm, w, **k): from props_hand import hand as H; return H(c, wrist, dir, palm, who=w[0], sleeve=w[1], **k)
def kiste(o):
    """the bounding box of a held thing for hand(..., box=...): finger pads touch its surface, no skin goes into it"""
    V = np.array([tuple(q.co) for q in o.data.vertices]); return o.matrix_world.copy(), V.min(0), V.max(0)
def ding(n, x=0., y=0., z=0., yaw=0., flat=False, lift=0., **k): return lay(D.ding(n, **k) if n in D.DINGE else make(n, **k), x, y, z, yaw=yaw, flat=flat, lift=lift)
def kam(S, t, width, pitch, yaw=0., lens=85, blur=.16, roll=0.): S.cam([float(q) for q in t], width/S.z, S.o['winkel'] or pitch, S.o['dreh'] or yaw, lens, S.o['unsch'] or blur, roll=roll)
def flach(S, t, w, z=0., side='R', spread=1., k=1., dy=0.):
    """hand resting flat, finger tips round t, coming from the camera"""
    x, y = t[:2]; s = 1 if side == 'R' else -1; q = lambda a, b: (x+s*a*k*spread, y+b*k, z+.0075); return hand({2: q(-.028, .010), 3: q(-.004, .018), 4: q(.020, .010), 5: q(.043, -.012), 1: q(-.066, -.060)}, (x+s*.020*k, y-.150*k+dy, z+.040), (-.02*s, 1, -.12), (0, -.05, -1), w, side=side, curl={i: (0, 10, 12, 6) for i in (2, 3, 4, 5)})
def zeigen(S, t, w, side='R', druck=True, von=(.075, -.140, .062)):
    """index finger on t (lying surface)"""
    s = 1 if side == 'R' else -1; return hand({2: tuple(t)}, (t[0]+s*von[0], t[1]+von[1], t[2]+von[2]), (-.36*s, .86, -.34), (-.15*s, -.34, -.92), w, side=side, curl={2: (0, 22, 20, 10), 1: (.0, 25, 35, 30), 3: (0, 62, 88, 45), 4: (0, 68, 90, 48), 5: (0, 70, 88, 48)})
def _stifthand(S, t, ax, w, ab=.042, r=.0135, k=1., wand=False):
    """hand holding a pen of axis ax whose tip is at t: thumb and index at the sides, middle finger below"""
    F = (lambda v: Vector((v[0], -v[2], v[1]))) if wand else Vector; pa = F((-.55, -.50, -.70)).normalized(); di = F((-.70, .68, .05)).normalized(); a = t+ax*ab; rad = di.cross(pa).normalized(); rad = rad if (-rad.y if wand else rad.z) > 0 else -rad; q = lambda d: (d-ax*d.dot(ax)).normalized()
    return hand({1: a+q(pa+rad*.25)*r+ax*.004, 2: a+q(-pa*.35+rad)*r-ax*.002, 3: a+q(-pa-rad*.15)*r-ax*.006}, tuple(t+F((.115, -.095, .030))*k), tuple(di), tuple(pa), w, curl={4: (0, 58, 66, 36), 5: (0, 62, 66, 38)})
def schreiben(S, t, w, stift='blau'):
    """right hand with a pen, tip exactly at t"""
    t = Vector(t); ax = Vector((.50, .10, .86)).normalized(); o = D.ding('bleistift') if stift == 'bleistift' else make('stift', farbe=dict(blau='#1d3a9a', schwarz='#1a1a1e').get(stift, stift)); o.matrix_world = Matrix.Translation(t+ax*(.030 if stift == 'bleistift' else .028)) @ Vector((0, 0, 1)).rotation_difference(ax).to_matrix().to_4x4(); bpy.context.view_layer.update(); return _stifthand(S, t, ax, w)
def greifen(S, a, b, w, von=(.06, -.13, .06), dir=None, palm=(-.2, 0, -1), mitte=None, side='R'):
    """thumb at a, index (and middle) at b"""
    a, b = Vector(a), Vector(b); m = (a+b)/2; c = {1: tuple(a), 2: tuple(b)}
    if mitte is not None: c[3] = tuple(mitte)
    wr = m+Vector(von); return hand(c, tuple(wr), dir or tuple((m-wr).normalized()), palm, w, side=side, curl={3: (0, 56, 78, 42), 4: (0, 62, 82, 44), 5: (0, 64, 80, 44)} if mitte is None else {4: (0, 44, 58, 30), 5: (0, 50, 60, 34)})
def teiler(S, z0=.2):      # highest point under (x, y)
    pass
def auflegen(ob, x, y, clear=.0004, yaw=0., flat=True, lift=0.):
    """drops an object on whatever is there (ray cast on the evaluated scene)"""
    lay(ob, x, y, 5., yaw=yaw, flat=flat, lift=lift); V = p.bounds(ob) @ np.array(ob.matrix_world.to_3x3()).T+np.array(ob.matrix_world.translation); dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene; ob.hide_set(False); mx = -1e9; ix = np.random.default_rng(0).choice(len(V), min(500, len(V)), False)
    for q in V[ix]:
        h, l, *_ = sc.ray_cast(dg, Vector((q[0], q[1], 1.)), Vector((0, 0, -1)))
        if h: mx = max(mx, l.z-(q[2]-5.)) if q[2]-5. < .004 else mx
    ob.matrix_world.translation.z += (mx if mx > -1 else 0)-5.+clear; bpy.context.view_layer.update(); return ob
# ------------------------------------------------------------------ paper
def groesse(img, w): from PIL import Image; a, b = Image.open(img).size; return (w, w*b/a)
def neu(img, **k):
    """same graphic with other data"""
    m = G.meta(img); return graphic(m['kind'], **{**m['data'], **k})
def blatt(S, img, w=.21, d={}, yaw=-3, pitch=62, breite=None, y=0., z=.0002, fold=None, crumple=0., curl=.002, wave=.0014, deko=True, fokus=(.5, .5), blur=.16, kamera=True, x=0., corner=None):
    sz = groesse(img, w); o = p.papier(img, sz, fold=fold, crumple=crumple, curl=curl, wave=wave, corner=corner); lay(o, x, y, z, yaw=yaw); o['bw'], o['bh'] = sz
    if kamera:
        if deko: import props_insert as I; I._deko(S, onpt(o, .5, 0, *sz).y+.02, w)
        t = onpt(o, *fokus, *sz); t.z = z+.002; kam(S, t, (breite or w*1.07), pitch, 0., 85, blur)
    return o
def ecke(o, u, v): return onpt(o, u, v, o['bw'], o['bh'])
def stift(x, y, z=0., yaw=-20, kappe=False, dick=False, farbe='#1d3a7a'): return ding('stift_liegend', x, y, z, yaw=yaw, kappe=kappe, dick=dick, farbe=farbe)
def gehalten(S, img, w, d, breite=None, uv=None, std='lena', crumple=0., fokus=(.5, .5), neig=-16, fold=None, deko=True):
    """sheet held up in one hand"""
    import props_insert as I; sz = groesse(img, w); o = p.papier(img, sz, curl=.004, wave=.0016, crumple=crumple, fold=fold); o['bw'], o['bh'] = sz; o.matrix_world = Matrix.Translation((0, -.06, .20)) @ Matrix.Rotation(math.radians(neig), 4, 'X') @ Matrix.Rotation(math.radians(3), 4, 'Y'); bpy.context.view_layer.update(); R3 = o.matrix_world.to_3x3(); w_ = wer(S, d, std); t = ecke(o, *(uv or (1-.030/sz[0], 1-.012/sz[1]))); n = R3 @ Vector((0, -1, 0)); up = R3 @ Vector((0, 0, 1)); r = up.cross(n).normalized(); q = lambda a, b, c: tuple(t+r*a+up*b+n*c)
    hand({1: q(0, 0, .0095), 2: q(-.010, .016, -.0115), 3: q(-.004, -.004, -.0125), 4: q(.006, -.022, -.0135)}, q(.112, -.082, .012), tuple(-r*.80+up*.58-n*.12), tuple(r*.25+n-up*.1), w_, curl={5: (0, 48, 60, 34)})
    S.exp += .32
    if deko: I._deko(S, .14, .1)
    kam(S, ecke(o, *fokus), breite or w*1.10, 17, 0., 80, .14); return o
def b_papier(S, d):
    img = d['img']; m = G.meta(img); kd = m.get('kind'); s = str(d.get('surface')); alt = 'vergilbt' in str(d.get('zustand', '')); neben = ' '.join(str(d.get(k, '')) for k in ('beilage', 'daneben', 'neben', 'stift', 'darauf')).lower()
    if s == 'hand': return gehalten(S, img, .19, d)
    A4 = d.get('size') == 'a4' or kd in ('vertrag', 'rechnung'); w = .21 if A4 else .058 if kd == 'bon' else .148 if d.get('size') == 'karte' else .150
    o = blatt(S, img, w, d, fold=[(.34, 7), (.67, 7)] if A4 else None, corner=.006 if not A4 else None)
    if 'stift' in neben or 'kugelschreiber' in neben or 'true' in neben: b = ecke(o, .5, 1); stift(b.x+.01, b.y-.030*w/.15, yaw=8, farbe='#1d3a7a')
    return o
# ------------------------------------------------------------------ phones
def handy_liegt(S, d, yaw=-5, breite=.088, deko=True, pitch=64, x=0., y=0., blur=.2):
    o = lay(make('handy', screen=d['img'], strength=.62 if S.tag else .52), x, y, yaw=yaw)
    if deko: import props_insert as I; I._deko(S, .125, .08)
    kam(S, (.001, .006, .008), breite, pitch, 0, 85, blur); return o
def b_handy(S, d):
    import props_insert as I
    if d.get('surface') == 'hand':
        w = wer(S, d, 'lena'); o = make('handy', screen=d['img'], strength=.62 if S.tag else .52); quer = d.get('quer'); f = str(d.get('finger') or '')
        if quer:
            o.matrix_world = Matrix.Translation((-.012, -.05, .16)) @ Matrix.Rotation(math.radians(-24), 4, 'X') @ Matrix.Rotation(math.radians(90), 4, 'Y'); bpy.context.view_layer.update(); M = o.matrix_world @ Matrix.Translation(Vector(o['mitte'])); R3 = Matrix.Rotation(math.radians(-24), 3, 'X'); c = M.translation; e = lambda a, b, n: tuple(c+R3 @ Vector((a, -n, b)))
            for s, sd in ((1, 'R'), (-1, 'L')): hand({1: e(s*.0705, .004, .0095), 2: e(s*.052, .030, -.0135), 3: e(s*.046, .010, -.0140), 4: e(s*.048, -.012, -.0135)}, e(s*.128, -.080, -.018), tuple(R3 @ Vector((-s*.58, .10, .80))), tuple(R3 @ Vector((-s*.45, -.90, .0))), w, side=sd, curl={5: (0, 40, 50, 30)}, box=kiste(o))
            I._deko(S, .12, .1); kam(S, c, .172, 24, 0, 70, .10); return
        o.matrix_world = Matrix.Translation((0, -.05, .16)) @ Matrix.Rotation(math.radians(-24), 4, 'X') @ Matrix.Rotation(math.radians(4), 4, 'Y'); bpy.context.view_layer.update(); M = o.matrix_world @ Matrix.Translation(Vector(o['mitte'])); q = lambda x, y, z: tuple(M @ Vector((x, y, z))); R3 = M.to_3x3(); v = lambda *a: tuple(R3 @ Vector(a))
        I._hold_phone(S, o, w)
        if f: hand({2: q(*dict(auf_bild=(-.006, -.0125, .004)).get(f, (.002, -.0125, -.040)))}, q(-.070, -.070, -.150), v(.42, .48, .77), v(.10, .90, -.35), w, side='L', curl={2: (0, 18, 18, 8), 1: (.0, 25, 35, 30), 3: (0, 62, 88, 45), 4: (0, 68, 90, 48), 5: (0, 70, 88, 48)})
        I._deko(S, .12, .1); kam(S, q(0, 0, -.004 if not f else .004), .104, 24, 0, 70, .16); return
    handy_liegt(S, d); n = str(d.get('daneben') or d.get('beilage') or '')
# ------------------------------------------------------------------ computers
def b_laptop(S, d):
    import props_insert as I; n = str(d.get('daneben', '')).lower(); st = .72 if S.tag else .55; o = lay(make('laptop', screen=d['img'], strength=st), 0, .06, yaw=-3); lay(o, 0, .06, yaw=-3, flat=False); t = o.matrix_world @ Vector(o['mitte'])
    if 'kopf' in n: ding('kopfhoerer', .085, -.150, yaw=20, lift=-80); ding('mischpult', -.075, -.155, yaw=8)
    elif not d.get('hand'): ding('tasse', .10, -.16, yaw=200, farbe='#d9d5cb')
    I._deko(S, .33, .3); h = d.get('hand')
    if h:
        w = wer(S, d, 'viktor'); T = o.matrix_world; k = lambda x, y, z=.018: tuple(T @ Vector((x, y, z))); hand({2: k(.028, .012), 3: k(.048, .020), 4: k(.066, .016), 5: k(.084, -.002), 1: k(.004, -.022)}, k(.090, -.128, .046), (-.12, 1, -.16), (0, -.05, -1), w, curl={i: (0, 26, 28, 14) for i in (2, 3, 4, 5)}, arm=.36)
    kam(S, t+Vector((0, -.02, -.030)), .336, 17, 0, 60, .06)
def b_monitor(S, d): 
    b = MB(1); w, h = .96, .54; b.box((0, -.012, 0), (w+.03, .024, h+.03), p.black(), bevel=.004); p.plane_img(b, w, h, .001, p.screen(d['img'], .80, True), (0, -.0245, 0)); b.obj('wandschirm', S.col); kam(S, (0, -.02, 0), w*1.04, -4, -5, 70, .02)
# ------------------------------------------------------------------ wall things
def b_uhr(S, d):
    import props_insert as I
    if d.get('art') == 'digital' or S.variante == 'stoppuhr': ding('stoppuhr', 0, 0, yaw=-7, flat=True, zeit=d.get('zeit', '00:11')); I._deko(S, .10, .1); return kam(S, (0, 0, .010), .098, 58, 0, 85, .22)
    I.i_uhr(S, dict(zeit=d.get('zeit', '16:00'), stil=d.get('stil', 'modern')))
def b_kuckuck(S, d): import props_insert as I; S.exp += .7; I.i_kuckucksuhr(S, dict(zeit=d.get('zeit', '21:00'), kuckuck=True))
def b_klingel(S, d):
    n = d.get('zeilen') or ([d['name']]); f = d.get('fokus', 0); n = list(n); std = dict(kind='emil').get(str(d.get('finger')), 'jonas'); w = wer(S, d, d.get('wer') or std)
    if len(n) == 1: n = n+d.get('andere', ['Vogt', 'Aydin'] if 'Brandt' not in n[0] else ['Lorenz', 'Yilmaz'])
    dr = d.get('druck', True); o = make('klingel', namen=n, gedrueckt=f if dr else None); o.location = (0, -.0005, 0); bpy.context.view_layer.update(); z = o['H']/2-.056-f*o['p']; t = (.042, -.0125 if dr else -.034, z); k = d.get('arm') or (.8 if w[0] == 'kind' else 1.); schraeg = d.get('schraeg'); hand({2: t}, (t[0]+.118*k, t[1]-.102*k, t[2]-.070*k) if schraeg else (t[0]+.060*k, t[1]-.150*k, t[2]-.072*k), (-.70, .58, .41) if schraeg else (-.42, .86, .30), (-.28, .30, -.91) if schraeg else (-.35, .15, -.92), w, curl={2: (0, 14, 16, 8), 1: (.0, 25, 35, 30), 3: (0, 62, 88, 45), 4: (0, 68, 90, 48), 5: (0, 70, 88, 48)}); m = len(n)*o['p']/2; kam(S, (.013, -.01, o['H']/2-.056-(len(n)-1)*o['p']/2*(1 if len(n) > 3 else .6)), .142, 6, -14, 85, .07)
def b_bild(S, d):
    """framed picture on the wall"""
    img = d['img']; S.exp += .25 if S.tag else .8; w = d.get('w', .30); sz = groesse(img, w); o = make('bilderrahmen', img=img, w=sz[0]+.030, h=sz[1]+.034, holz=d.get('rahmen', '#17181a'), steht=False); o.location = (0, -.012, 0); bpy.context.view_layer.update(); lay(o, 0, 0, -.5, flat=False); V = p.bounds(o); o.matrix_world = Matrix.Translation((0, -.012, -float(V[:, 2].min()+V[:, 2].max())/2)); return o
def b_wandzettel(S, d): 
    b = MB(1); T = p.wood('eiche'); b.box((0, -.020, 0), (1.2, .04, 2.4), T, bevel=.001); b.obj('tuer', S.col); o = p.papier(d['img'], groesse(d['img'], .20), curl=.002, wave=.002, corner=.008); o['bw'], o['bh'] = groesse(d['img'], .20); o.location = (0, -.044, 0); g = tuple(o['mitte']); o.location = (0, -.044, -g[2]); tp = p.pbr('tesa', '#e4dcb8', .25, coat=.7); b = MB(2); b.box((0, -.0475, o['bh']/2-.004), (.055, .0003, .020), tp, rot=ry(3)); b.obj('tesa', S.col); kam(S, (0, -.045, 0), .232, 2, -6, 85, .06)
def b_kalender(S, d):
    img = d['img']; m = G.meta(img)
    if m.get('kind') == 'notiz':
        txt = m['data'].get('text', ''); img = graphic('strichkalender', n=d.get('striche', 24), voegel=bool(d.get('zeichnung')), letzter=.62 if d.get('hand_mit_stift') else 1.) if '|' in txt else graphic('freitage', text=txt)
    if S.ort == 'wand':
        o = make('kalender', img=img); o.location = (0, -.002, 0); bpy.context.view_layer.update(); W, H = .297, .42; pt = lambda u, v: Vector(((u-.5)*W, -.0062, (.5-v)*H)); l = G.meta(img).get('letzter')
        if d.get('hand_mit_stift') and l:
            t = pt(*l); s = D.ding('bleistift'); ax = Vector((.50, -.86, .10)).normalized(); s.matrix_world = Matrix.Translation(t+ax*.030) @ Vector((0, 0, 1)).rotation_difference(ax).to_matrix().to_4x4(); bpy.context.view_layer.update(); _stifthand(S, t, ax, wer(S, d, 'ruth'), wand=True)
        nah = d.get('nah'); return kam(S, pt(*(nah or (.5 if not d.get('hand_mit_stift') else .56, .47))), .272 if nah else .305 if not d.get('hand_mit_stift') else .345, 3, -5, 85, .08)
    o = blatt(S, img, .11, d, yaw=-5, breite=.135)
def b_schulheft(S, d):
    img = d['img']; t_ = str(G.meta(img)['data'].get('text') or '')
    if t_.startswith('Bestätigungsfehler:'): img = neu(img, text='Bestätigungs-\nfehler:\nnur das JA\nsuchen')
    if d.get('surface') == 'hand':
        w = wer(S, d, 'emil'); o = make('schulheft', img=img); o.matrix_world = Matrix.Translation((-.066, -.06, .20)) @ Matrix.Rotation(math.radians(-22), 4, 'X'); bpy.context.view_layer.update(); R3 = o.matrix_world.to_3x3(); T = lambda x, y, z: tuple(o.matrix_world @ Vector((x, y, z))); v = lambda *a: tuple(R3 @ Vector(a)); hand({1: T(.128, -.0175, -.070), 2: T(.118, .015, -.050), 3: T(.120, .016, -.070), 4: T(.126, .017, -.088)}, T(.236, -.022, -.150), v(-.80, .14, .58), v(.25, -1, 0), w, curl={5: (0, 44, 60, 34)}); import props_insert as I; S.exp += .32; I._deko(S, .14, .1); return kam(S, T(.074, 0, .0), .168, 20, 0, 80, .12)
    o = make('schulheft', img=img); lay(o, 0, 0, yaw=-3); import props_insert as I; I._deko(S, .145, .15); kam(S, (.074, -.002, .004), .165, 62, 0, 85, .15)
    if d.get('stift'): stift(.03, -.125, yaw=6, farbe='#c9a028')
    return o
# ------------------------------------------------------------------ money, keys, envelopes
def karte_kuvert(S, text, geld, dick, v=100, w=.20, x=0., y=0., yaw=-3, z=0., hs=None, **k):
    img = graphic('karte', text=text, w=1500, h=950, rand=False, marge=.09, stil=hs) if text else None; return ding('kuvert', x, y, z, yaw=yaw, img=img, geld=geld, dick=dick, scheinwert=v, w=w, h=w*950/1500, **k)
def b_umschlag(S, d):
    import props_insert as I; m = G.meta(d['img']) if d.get('img') else {}; t = m.get('data', {}).get('text', ''); b = int(d.get('betrag') or 0); v = 100 if b > 900 else 50; o = karte_kuvert(S, t, b/v if 'geld' in str(d.get('inhalt', '')) else 0, .004+.007*min(1.6, b/1500), v, hs='lena' if m.get('kind') == 'zettel' else None); I._deko(S, .13, .2); kam(S, (0, .012, .004), .222, 60, 0, 85, .18); return o
def b_geld(S, d):
    b = float(d.get('betrag', 50)); ding('geldstapel', 0, 0, yaw=-6, betrag=b, v=100 if b >= 100 else 50); kam(S, (0, 0, .01), .19, 52, 0, 85, .16)
# ------------------------------------------------------------------ rows of cups
def reihe(S, n, voll, farbe='#efece4', fehlt=0, extra=None):
    """two staggered rows seen along the table; always the camera for 12 cups"""
    import props_insert as I; p_ = [(-.082+.0+(i % 2)*.110+.012*(i//2)*0, -.10+(i//2)*.118) for i in range(12)]
    for i, (x, y) in enumerate(p_):
        if i < fehlt: continue
        ding('tasse', x, y, yaw=205+(i % 2)*130, farbe=farbe, drink='kaffee' if voll else None)
    if extra: ding('tasse', .165, .235, yaw=330, farbe='#2f62b4', drink='kaffee' if False else 'tee')
    kam(S, (.012 if not extra else .030, .155, .035), .40, 36, 0, 60, .05)
# ------------------------------------------------------------------ recipes per shot
R = {}
def rez(*ids):
    def f(fn):
        for i in ids: R[i] = fn
        return fn
    return f
B = 'bank-anruf-schreibtisch/'; Q = 'bestes-restaurant-gibt-es-nicht/'; K = 'bild-ueber-dem-klo/'; M = 'brief-im-mantelfutter/'; V = 'da-ist-kein-vogel/'; SC = 'das-schild-am-schalstand/'; J = 'der-junge-der-klingelt/'; E = 'elf-sekunden-bonus/'; FK = 'falscher-kommissar-zimmer-214/'; FO = 'fotos-auf-dem-einkaufszettel/'; HH = 'halbe-halbe-sechs-steaks/'; HK = 'handy-klingelt-am-ohr/'; KU = 'kuckuck-im-hotelfoto/'; LA = 'laptop-bleibt-im-buero/'; LK = 'letzter-klick-chef/'; MI = 'miete-nie-angekommen/'; PA = 'papa-luegt-jeden-tag/'; RM = 'reichster-mann-eine-aktie/'; TG = 'trading-guru-erster-mai/'; VE = 'vier-euro-achtzig/'; VK = 'vier-kekse-tisch-acht/'; ZV = 'zwei-vier-acht-ein-nein/'; ZW = 'zweiundzwanzig-jahre/'; ZT = 'zwoelf-tassen-niemand-kommt/'
WERS = {SC+'s9': 'lena', B: 'ruth', Q: 'jonas', K+'s18': 'viktor', V+'s6': 'viktor', V+'s10': 'emil', FK: 'ruth', FO+'s9': 'karim', HH+'s5': 'jonas', HH+'s13': 'lena', HH+'s20': 'karim', HK+'s2': 'lena', HK+'s21': 'lena', HK+'s11': 'karim', KU: 'lena', MI+'s7': 'lena', MI+'s11': 'viktor', MI+'s15': 'lena', MI+'s20': 'ruth', RM: 'jonas', TG+'s9': 'jonas', VK: 'viktor', J+'s5': 'emil', M: 'lena', LK+'s1': 'viktor', LK+'s3': 'viktor', LK+'s14': 'lena', LK+'s22': 'lena', HK+'s7': 'lena', VE+'s21': 'jonas', ZT+'s10': 'karim', KU+'s17': 'lena', M+'s11': 'lena'}
# --- vier-kekse
@rez(VK+'s4', VK+'s8', VK+'s10', VK+'s17')
def _(S, d):
    n = d['kekse']; h = d.get('hand'); ding('blechdose', 0, 0, kekse=n, kruemel=bool(d.get('kruemel')), deckel=False); 
    if d.get('tassen'): ding('tasse', .088, .175, yaw=330, untertasse=True); ding('tischschild', -.092, .165, yaw=8, img=graphic('karte', text='7') if d.get('schild') == '7' else None, leer=d.get('schild') != '7')
    if h:
        import props_dinge as DD; b = MB(1); c = np.array((.012, .004, .092)); T = rz(20) @ rx(28); DD.keks(b, c, seed=3, rot=T); b.obj('keks3', S.col); e = T @ np.array((1, 0, 0)); f = T @ np.array((0, 1, 0)); up = T @ np.array((0, 0, 1)); m = c+up*.003
        greifen(S, m-f*.029+e*.012-(0, 0, .002), m+f*.026+e*.016, wer(S, d, 'karim'), von=(.125, -.055, .070), palm=(-.35, .15, -.9), mitte=m+f*.010+e*.029)
    if n == .5: return kam(S, (0, 0, .015), .205, 60, 0, 85, .12)
    kam(S, (0, .050 if d.get('tassen') else .012, .025), .285 if d.get('tassen') else .215, 55 if d.get('tassen') else 58, 0, 85, .06)
@rez(VK+'s14')
def _(S, d): gehalten(S, d['img'], .080, d, std='viktor', breite=.094, uv=(.80, .90))
@rez(VK+'s15', VK+'s16')
def _(S, d): t7 = G.meta(d['img'])['data']['text'] == '7'; ding('tischschild', 0, 0, yaw=-7, img=d['img'], w=.105, h=.080); ding('tasse', -.10 if t7 else .10, .15, yaw=200, untertasse=True); ding('glas', .10 if t7 else -.09, .19); kam(S, (0, 0, .040), .135, 14, 0, 85, .24)
# --- fotos auf dem einkaufszettel
@rez(FO+'s1', FO+'s22', FO+'s7')
def _(S, d):
    nah = 'Regal' in G.meta(d['img'])['data']['text']; o = blatt(S, d['img'], .16, d, yaw=-2, breite=.172 if not nah else .168, corner=.004); b = ecke(o, .5, 1)
    if 'Klebestift' in str(d.get('daneben')):
        ding('klebestift', b.x+.034, b.y-.030, yaw=14); g = np.random.default_rng(3); b_ = MB(1)
        for i in range(7): w, h = g.uniform(.008, .026), g.uniform(.004, .012); p.sheet(b_, w, h, p.pbr('schnipsel'+str(i % 3), ('#f4f1ea', '#8a5a2c', '#27598c')[i % 3], .6), None, curl=.002, n=8, c=(b.x-.055+g.uniform(-.030, .045), b.y-.030+g.uniform(-.017, .010), .001+i*.0003), rot=rz(g.random()*180) @ rx(-90))
        b_.obj('schnipsel', S.col)
    elif not nah: stift(b.x-.03, b.y-.026, yaw=7)
@rez(FO+'s14')
def _(S, d): o = blatt(S, d['img'], .16, d, yaw=-4, breite=.178, corner=.004); c = ecke(o, .5, .52); stift(c.x-.062, c.y-.018, .0025, yaw=22)
@rez(FO+'s16')
def _(S, d): o = blatt(S, d['img'], .16, d, yaw=-3, breite=.182); c = ecke(o, 1, .55); b = ecke(o, .5, 1); stift(b.x-.05, b.y-.024, yaw=6)
@rez(FO+'s6')
def _(S, d): img = graphic('karte', text='SPÜL-\nMASCHINEN-\nSALZ', w=1050, h=1400, farbe='#d7e6ee', marge=.06); ding('karton', 0, 0, yaw=-8, img=img, w=.150, h=.200, d=.075); ding('topf', .06, .27); kam(S, (0, -.02, .105), .185, 10, 0, 85, .16)
@rez(FO+'s20')
def _(S, d): schrank(S); S.exp += 1.15; kam(S, (-.005, -.02, .085), .27, 6, -5, 70, .05)
def schrank(S):
    """open kitchen cupboard: shelf boards, jar in front, plain tins behind, door at the left"""
    for o in list(S.col.objects):
        if o.name.startswith('tisch'): bpy.data.objects.remove(o)
    b = MB(1); m = p.pbr('schrankinnen', '#e2d9c6', .6, bump=.1, var=.05); f = p.pbr('schranktuer', '#55705f', .4, coat=.2, bump=.1, bscale=900); W, H, T = .52, .36, .30
    b.box((0, T/2-.10, -.010), (W, T, .02), m, bevel=.001); b.box((0, T/2-.10, H), (W, T, .02), m, bevel=.001); b.box((0, T-.10, H/2), (W, .01, H+.4), m); [b.box((s*W/2, T/2-.10, H/2), (.02, T, H+.4), m, bevel=.001) for s in (-1, 1)]; b.box((0, T/2-.10, -.21), (W, T, .02), m); b.box((-W/2-.035, -.29, H/2), (.02, .40, H+.34), f, rot=rz(-10), bevel=.003); b.box((W/2+.20, -.09, H/2), (.36, .02, H+.4), f, bevel=.003); b.obj('schrank', S.col); ding('vorratsglas', -.02, -.035, yaw=2)
    for x, y, c, w, h in ((-.17, .09, '#b9b4a6', .075, .12), (.10, .10, '#c98b3c', .080, .16), (.185, .06, '#8a9a90', .070, .11), (-.09, .12, '#a5482f', .070, .15)): b = MB(2); p.lathe(b, [(0, .001), (w/2-.002, .001), (w/2, .004), (w/2, h-.004), (w/2-.002, h), (0, h-.002)], (x, y, 0), p.pbr('dose_s'+c, c, .35, .2, coat=.3), 64, 2); b.obj('dose', S.col)
# --- trading guru
def vertrag_kurz(img): return img
@rez(TG+'s1', TG+'s22')
def _(S, d):
    handy_liegt(S, d, breite=.136, deko=False, yaw=-4, x=-.0255, y=0, pitch=62); ding('tasse', -.105, .185, yaw=200, untertasse=True); ding('glas', .085, .20)
    if d.get('daneben'): bn = graphic('bon', items=[['2 Kaffee', '7,60']], summe='7,60', kopf=''); o = p.papier(bn, (.050, groesse(bn, .050)[1])); lay(o, .0395, -.012, .0002, yaw=-5); 
@rez(TG+'s4')
def _(S, d): o = blatt(S, d['img'], .21, d, yaw=-2, fold=None, deko=False, breite=.222, fokus=(.5, .42), curl=.001); s = G.meta(d['img'])['sign']; t = ecke(o, .60, s[1]+.10); stift(t.x-.05, t.y, .003, yaw=14, farbe='#1a1a1e')
@rez(TG+'s11')
def _(S, d): o = blatt(S, d['img'], .21, d, yaw=-2, deko=False, breite=.215, fokus=(.52, .25), curl=.0, wave=.0); s = G.meta(d['img'])['sign']; t = ecke(o, .20, s[1]-.004); t.z = .0012; schreiben(S, t, wer(S, d, 'karim'), 'schwarz')
@rez(TG+'s17', ZW+'s20')
def _(S, d): o = blatt(S, d['img'], .21, d, yaw=-2, deko=False, breite=.222, fokus=(.5, .30), curl=.001, blur=.12); s = G.meta(d['img'])['sign']; t = ecke(o, .22, s[1]+.17); stift(t.x, t.y, .003, yaw=24, kappe=True, farbe='#1a1a1e')
@rez(TG+'s14')
def _(S, d):
    img = graphic('app_depot', gewinn='+8.740 €', datum='1. Mai 2026', zeilen=['Deutsche Aktie, Xetra', 'Kauf 10:14 Uhr', 'Verkauf 10:25 Uhr']); taschenkalender(S, d['img'], -.052, .0, 3, .088); lay(make('handy', screen=img, strength=.62), .052, -.004, yaw=-4); ding('tasse', -.05, .19, yaw=200, untertasse=True); kam(S, (0, .004, .008), .200, 60, 0, 85, .14)
def taschenkalender(S, img, x, y, yaw, w):
    h = w*1500/1100; b = MB(1); T = rz(yaw) @ rx(-90); p.slab(b, w+.006, h+.008, .010, .003, .0018, p.texmat('kalleder', 'leather_col.jpg', 'leather_nor.jpg', .12, '#8a5140', (.4, .6), .6), c=(x, y, .0050), rot=T, uv='m'); p.slab(b, w, h, .006, .001, .0004, p.pbr('seiten', '#efe9da', .8), c=(x, y, .0110), rot=T); b.obj('kalbuch', S.col); o = p.papier(img, (w, h), curl=.0006, wave=.0008, corner=.004); lay(o, x, y, .0142, yaw=yaw); return o
@rez(TG+'s19')
def _(S, d): taschenkalender(S, d['img'], 0, 0, -4, .11); ding('tasse', .07, .19, yaw=200, untertasse=True); kam(S, (0, 0, .012), .134, 62, 0, 85, .16)
# --- bank
@rez(B+'s12')
def _(S, d): ding('tischschild', 0, 0, yaw=-7, img=graphic('karte', text='Herr\nSANDNER\nKundenberatung', w=1500, h=900), w=.150, h=.090); ding('tasse', .10, .16, yaw=160, farbe='#d9d5cb'); ding('buch', -.11, .20, yaw=80); kam(S, (0, 0, .044), .180, 13, 0, 85, .22)
# --- restaurant
@rez(Q+'s3')
def _(S, d): o = blatt(S, d['img'], .21, d, yaw=-3, fold=[(.5, 7)]); b = ecke(o, .5, 1); stift(b.x-.05, b.y-.030, yaw=7)
@rez(Q+'s7')
def _(S, d): ding('toertchen', -.022, 0); ding('spruehdose', .072, .070, yaw=-6, img=graphic('karte', text='RASIER-\nSCHAUM', w=1000, h=1360, marge=.21, rand=False)); kam(S, (.002, .03, .066), .285, 20, 0, 85, .10)
@rez(Q+'s9')
def _(S, d): n = G.meta(d['img'])['data']['name']; ding('tastenhandy', 0, 0, yaw=-9, flat=True, img=graphic('tastendisplay', name=n)); import props_insert as I; I._deko(S, .10, .1); kam(S, (0, .012, .010), .078, 56, 0, 85, .24)
@rez(Q+'s13')
def _(S, d): o = blatt(S, d['img'], .15, d, yaw=-3, breite=.170, deko=False, fokus=(.5, .42)); a = ecke(o, .5, 0); ding('tastenhandy', a.x+.02, a.y+.055, yaw=-24, flat=True); b = ecke(o, .5, 1); stift(b.x-.045, b.y-.020, yaw=8)
@rez(Q+'s18')
def _(S, d): ding('fertiggericht', -.035, -.070, yaw=5, img=graphic('karte', text='FERTIG-\nGERICHT\n1 £', w=1500, h=1125, rand=False, farbe='#f0dfae')); ding('nudeln', .03, .165, r=.12); kam(S, (-.030, .030, .02), .345, 42, 0, 85, .05)
# --- bild ueber dem klo
@rez(K+'s5')
def _(S, d): S.exp += .8; b_bild(S, dict(d, img=X.druck_kreis())); kam(S, (0, -.02, 0), .50, 2, -10, 70, .03)
@rez(K+'s7', K+'s9', K+'s11')
def _(S, d): ding('geldstapel', 0, -.025, yaw=-6, betrag=d['betrag'], v=100 if d['betrag'] < 900 else 50, seed=2); ding('tasse', .058, .115, yaw=330, untertasse=True, drink='milchkaffee'); kam(S, (.004, .020, .014), .215, 40, 0, 85, .12)
@rez(K+'s13')
def _(S, d):
    S.exp += .4
    for o in list(S.col.objects):
        if o.name.startswith('wand'): bpy.data.objects.remove(o)
    b = MB(3); g = np.random.default_rng(3); fu = p.pbr('fuge', '#cfc6bd', .9); b.quad([(-1.5, .004, -1.6), (1.5, .004, -1.6), (1.5, .004, 1.6), (-1.5, .004, 1.6)], fu); T = [p.pbr(f'fliese{i}', c, .10, coat=.6, var=.05, rvar=.04) for i, c in enumerate(('#dba7a6', '#d59d9d', '#dfb0ad'))]
    for i in range(-7, 8):
        for j in range(-8, 9): b.box((i*.152, 0, j*.152), (.148, .012, .148), T[g.integers(3)], rot=rx(g.normal(0, .25)) @ rz(g.normal(0, .25)), bevel=.0025)
    b.obj('fliesen', S.col); o = b_bild(S, dict(d, img=X.druck_kreis(), w=.24)); o.location.x -= .02; o.location.z += .115; o.location.y -= .008; r = D.ding('klorolle'); r.location = (.07, -.006, -.155); bt = MB(1); bt.box((-.12, -.05, -.29), (.17, .10, .012), p.china(), bevel=.003); bt.obj('ablage', S.col); h = D.ding('haekelhut'); h.location = (-.115, -.066, -.284); h.scale = (.80, .80, .80); kam(S, (0, -.03, -.03), .47, 3, -8, 70, .03)
@rez(K+'s15')
def _(S, d):
    b = MB(1); w, h = .19, .24; m = p.pbr('rahmenklo', '#17181a', .35, coat=.3); [b.box((s*w/2, 0, .008), (.016, h+.016, .016), m, bevel=.001) for s in (-1, 1)]; [b.box((0, s*h/2, .008), (w-.016, .016, .016), m, bevel=.001) for s in (-1, 1)]; b.box((0, 0, .010), (w-.016, h-.016, .004), p.pbr('pappe_h', '#9a7448', .9, bump=.6, bscale=700, var=.14), bevel=.0005)
    for s in (-1, 1): [b.box((s*(w/2-.018), q, .0135), (.020, .007, .0012), p.steel(), bevel=.0004) for q in (-.07, .07)]
    b.tube([(-.012, h/2-.014, .013), (0, h/2-.008, .016), (.012, h/2-.014, .013)], .0012, p.steel(), 10); o = b.obj('rueck', S.col); o.rotation_euler[2] = math.radians(-4); im = graphic('karte', text='9,99 €', w=1500, h=900, farbe='#f3cf3a', rand=False); q = MB(2); p.sheet(q, .130, .078, p.imgmat(im, 'aufkleber'), None, wave=.0004, c=(0, -.008, .0128), rot=rz(-7) @ rx(-90), n=40); q.obj('kleber', S.col); ding('tasse', .09, .22, yaw=330, untertasse=True, drink='milchkaffee'); kam(S, (0, 0, .012), .215, 62, 0, 85, .14)
@rez(K+'s19')
def _(S, d): S.exp -= .15; o = b_bild(S, dict(d, img=X.druck_farben(), w=.34, rahmen='#f2f1ed')); o.location.x -= .055; l = bpy.data.lights.new('spot', 'SPOT'); l.energy = 16; l.spot_size = math.radians(38); l.spot_blend = .55; l.shadow_soft_size = .03; l.color = (1, .93, .82); q = bpy.data.objects.new('spot', l); q.location = (-.05, -1.25, 1.45); q.rotation_euler = (Vector((-.055, 0, -.02))-q.location).to_track_quat('-Z', 'Y').to_euler(); S.col.objects.link(q); m = D.ding('museumslabel', img=graphic('karte', text='Arnhem,\n2015', w=1500, h=1000, rand=False), w=.120, h=.080); m.location = (.225, -.001, -.090); kam(S, (.030, -.02, -.0), .59, 2, 8, 70, .02)
@rez(K+'s20')
def _(S, d): m = D.ding('museumslabel', img=graphic('karte', text='Schätzung\neines Besuchers:\n2.500.000 €', w=1500, h=1100, rand=False), w=.21, h=.154); kam(S, (0, -.005, 0), .232, 2, -9, 85, .08)
# --- mantel
def mantel(S, d, slit=True): return D.ding('mantel_offen')
@rez(M+'s1', M+'s22')
def _(S, d):
    D.ding('mantel_offen')
    if d.get('inhalt') == 'umschlag': img = graphic('karte', text='An den, der\ndiesen Mantel\nkauft', stil='alt', w=1500, h=950, farbe='#e6d3a6', rand=False); u = D.ding('kuvert', img=img, w=.158, h=.100, dick=.003, farbe='#e6d3a6', knick=.5); u.matrix_world = Matrix.Translation((.004, -.030, .0245)) @ Matrix.Rotation(math.radians(-6), 4, 'Z')
    else: auflegen(D.ding('schluessel_nr', nummer='47'), .004, -.070, yaw=38)
    kam(S, (.042, -.030, .028), .268, 62, 0, 85, .06)
@rez(M+'s2')
def _(S, d):
    b = MB(1); D._tuch(b, -.3, .3, -.3, .35, D.wolle(), .02, .020, 130, 5); b.obj('wolle', S.col); q = MB(2); t = np.linspace(-.3, .3, 60); q.tube(np.c_[-.02+.012*np.sin(t*9), t, .020+.010*np.sin(t*11)], .060, D.wolle(), 48); o = q.obj('aermel', S.col); o.scale = (1, 1, .55); auflegen(make('preisschild', img=d['img'], w=.072), .012, -.020, yaw=-7); kam(S, (.012, -.020, .050), .128, 62, 0, 85, .14)
@rez(M+'s4')
def _(S, d):
    b = MB(1); D._tuch(b, -.4, .4, -.35, .4, D.wolle(), .002, .010, 130, 6); b.obj('wolle', S.col); b = MB(2)
    for i in range(10): a = (i-4.5)*7.5; r = .150; c = np.array((r*math.sin(math.radians(a)), -.165+r*math.cos(math.radians(a)), .0175+i*.0011)); D.scheine(b, 50, c, rz(-a) @ rz(90) @ rx(-90), i+1, curl=.0012, wave=.0014, crumple=.0006, n=40)
    b.obj('faecher', S.col); u = D.ding('kuvert', img=None, w=.17, h=.105, dick=.0035, farbe='#e6d3a6', knick=.6, offen=True); u.matrix_world = Matrix.Translation((-.008, .118, .021)) @ Matrix.Rotation(math.radians(8), 4, 'Z'); kam(S, (0, .025, .02), .300, 60, 0, 85, .08)
@rez(M+'s5')
def _(S, d): lay(D.ding('schluessel_nr', nummer='47'), -.022, -.030, yaw=30); im = graphic('brief', text='', handschrift=True, form='hoch'); o = p.papier(graphic('blatt', text=' ', farbe='#efe2bd', form='quadrat'), (.10, .10), fold=[(.5, 16)], curl=.002); lay(o, .040, .072, .0002, yaw=-18); kam(S, (-.012, .002, .003), .128, 54, 0, 100, .16)
@rez(M+'s6')
def _(S, d): o = blatt(S, d['img'], .19, d, yaw=-3, fold=[(.5, 9)], fokus=(.5, .52), breite=.200, blur=.05)
@rez(M+'s10')
def _(S, d): u = ding('kuvert', 0, .005, yaw=-6, w=.18, h=.112, dick=.006, farbe='#e6d3a6', geld=10, scheinwert=50, knick=.6, raus=.055); lay(D.ding('schluessel_nr', nummer='47'), .020, -.092, yaw=82); import props_insert as I; I._deko(S, .14, .2); kam(S, (.0, -.016, .004), .222, 58, 0, 85, .14)
def offene_hand(S, w, z=.0):
    """palm up, fingers pointing away from the camera"""
    hand({}, (.012, -.115, .10), (-.05, 1, .10), (.0, -.22, 1), w, curl={1: (.25, 5, 12, 10), 2: (.04, 12, 16, 10), 3: (0, 14, 18, 12), 4: (-.04, 16, 20, 12), 5: (-.10, 20, 24, 14)}, wander=False)
@rez(M+'s16', LA+'s15')
def _(S, d):
    rot = d.get('anhaenger'); offene_hand(S, wer(S, d, 'viktor' if rot else 'lena')); auflegen(D.ding('schluessel_rot') if rot else D.ding('schluessel_nr', nummer='47'), *((-.004, -.066) if rot else (.006, -.074)), yaw=24 if rot else -14); b = MB(1); m = D.wolle('#1f222a' if rot else D.GRUEN)
    if not rot: D._tuch(b, -.5, .5, -.45, .5, m, .004, .035, 130, 9)      # coat below and behind the hand
    x, z = np.meshgrid(np.linspace(-.5, .5, 60), np.linspace(-.3, .7, 60), indexing='ij'); b.grid(np.stack([x, .30+.03*np.sin(x*14+z*2)+.012*np.sin(x*31), z], -1), m, np.stack([x, z], -1), True); b.obj('stoff', S.col); S.exp -= .15; kam(S, (.0, -.040, .115), .185, 50, 0, 85, .12)
@rez(M+'s20')
def _(S, d): o = gehalten(S, d['img'], .185, d, std='lena', breite=.202, fokus=(.5, .5))
# --- vogel
@rez(V+'s17')
def _(S, d): ding('tasse', -.030, -.045, yaw=215, farbe='#d99a2b'); ding('tasse', .030, .150, yaw=35, farbe='#efece4'); ding('stuhl', 0, 0) if False else None; kam(S, (0, .045, .035), .235, 34, 0, 85, .05)
@rez(V+'s18')
def _(S, d):
    o = make('handy'); M_ = Matrix.Translation((-.045, .02, .0090)) @ Matrix.Rotation(math.radians(14), 4, 'Z') @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Translation(Vector(o['mitte'])*-1); o.matrix_world = M_; bpy.context.view_layer.update(); V_ = p.bounds(o) @ np.array(o.matrix_world.to_3x3()).T+np.array(o.matrix_world.translation); o.location.z -= float(V_[:, 2].min()); flach(S, (.072, .0), ('opa', '#24473f')); kam(S, (.010, -.012, .012), .235, 48, 0, 85, .12)
@rez(V+'s15')
def _(S, d): b_kalender(S, dict(d, nah=(.5, .44)))
# --- schal
def schale(S, n, x=0., y=0., je=6, z=0.):
    for a, b, c, yw, f, s in D.schalstapel(n, je=je): o = lay(D.ding('schal', farbe=f, seed=s), x+a, y+b, z+c, flat=False, yaw=yw)
@rez(SC+'s2', SC+'s15')
def _(S, d):
    voll = d.get('fuellung') == 'voll'; ding('blechdose', -.055, 0, geld='voll' if voll else 'halb', deckel=False, farbe='#7d6a58')
    if voll: lay(D.ding('schal', seed=2, schief=.8, w=.16, d=.13), .110, .13, flat=False, yaw=-12); kam(S, (.012, .035, .035), .34, 40, 0, 85, .05)
    else:
        for i in range(8): lay(D.ding('schal', seed=i+1, w=.17, d=.13, farbe=('#243a5e', '#28406a', '#203454')[i % 3]), .125 if i < 4 else -.07, .15 if i < 4 else .215, (i % 4)*.0325, flat=False, yaw=-6+i % 3*3)
        kam(S, (.020, .05, .045), .36, 40, 0, 85, .05)
@rez(SC+'s4', SC+'s10')
def _(S, d):
    hinten = d.get('blick'); schale(S, 30, 0, .20 if not hinten else .13, je=10 if not hinten else 5); img = graphic('pappschild', text='Schals\n10 €'); o = make('schild', img=img, w=.30, h=.20); lay(o, 0, .035 if not hinten else .02, flat=False, yaw=-4, lift=-13)
    if hinten: S.exp += .1
    kam(S, (0, .06, .135 if not hinten else .115), .345, 13 if not hinten else 20, 0, 70, .05)
@rez(SC+'s9')
def _(S, d): b = MB(1); p.slab(b, .34, .23, .005, .003, .0012, p.cardboard(), c=(0, .02, .0027), rot=rz(-3) @ rx(-90), uv='m'); b.obj('pappe', S.col); t = Vector((-.035, .045, .0055)); o = D.ding('stift_liegend', dick=True, farbe='#1a1a1e'); ax = Vector((.50, .10, .86)).normalized(); o.matrix_world = Matrix.Translation(t) @ Vector((1, 0, 0)).rotation_difference(ax).to_matrix().to_4x4() @ Matrix.Translation((0, 0, -o['r'])); bpy.context.view_layer.update(); _stifthand(S, t, ax, wer(S, d, 'ruth'), .046, .0170, 1.03); kam(S, (.0, .012, .02), .27, 48, 0, 85, .10)
@rez(SC+'s12')
def _(S, d):
    schale(S, 29, 0, .10, je=5); v = 20; wn, hn = [q/1000 for q in G.NOTE[v][2:]]; b = MB(1); c = Vector((-.035, -.015, .245)); T = rz(-6) @ rx(-52); m = p.imgmat(graphic('geldschein', betrag=v)); p.sheet(b, wn, hn, m, m, curl=.004, wave=.002, crumple=.0008, seed=2, n=50, c=tuple(c), rot=T); b.obj('schein', S.col); n = Vector(T @ np.array((0, -1, 0))); up = Vector(T @ np.array((0, 0, 1))); r = Vector(T @ np.array((1, 0, 0))); t = c+r*wn*.42-up*.004; q = lambda a, b_, e: tuple(t+r*a+up*b_+n*e)
    hand({1: q(0, 0, .0100), 2: q(-.004, .010, -.0100), 3: q(.002, -.010, -.0105)}, q(.115, -.060, -.030), tuple(-r*.86+up*.46+n*.12), tuple(n), wer(S, d, 'karim'), curl={4: (0, 40, 58, 30), 5: (0, 48, 60, 34)}); kam(S, (.012, .02, .195), .30, 32, 0, 85, .06)
@rez(SC+'s16')
def _(S, d): lay(D.ding('schal', seed=2, schief=1., farbe='#2a4468'), 0, .01, flat=False, yaw=-9); kam(S, (0, .02, .02), .32, 40, 0, 85, .08)
@rez(SC+'s19')
def _(S, d): img = graphic('pappschild', text='30 Winter, 30 Schals\nfür meinen Mann.\nBlau wie seine Augen.\nEr friert nicht mehr.\nAber Sie vielleicht.', w=1500, h=1500, handschrift='ruth'); gehalten_schild(S, img, .30, d)
def gehalten_schild(S, img, w, d):
    sz = groesse(img, w); o = make('schild', img=img, w=sz[0], h=sz[1]); o.matrix_world = Matrix.Translation((0, -.02, .16)) @ Matrix.Rotation(math.radians(-10), 4, 'X'); bpy.context.view_layer.update(); W_ = wer(S, d, 'ruth'); R3 = o.matrix_world.to_3x3(); g = lambda x, y, z: tuple(o.matrix_world @ Vector((x, y, z))); v = lambda *a: tuple(R3 @ Vector(a)); hand({1: g(.088, -.020, -.004), 2: g(.080, .014, .030), 3: g(.100, .014, .032), 4: g(.118, .014, .026)}, g(.128, -.006, -.110), v(-.22, 0, 1), v(-.25, -1, .1), W_, curl={5: (0, 40, 50, 30)}); t = g(0, -.005, sz[1]/2-.045); kam(S, t, w*1.06, 12, 0, 70, .08)
@rez(SC+'s22')
def _(S, d): lay(D.ding('schal', seed=2, schief=1., farbe='#2a4468', tile=.055), 0, .01, flat=False, yaw=-5); flach(S, (.030, .020), wer(S, d, 'ruth'), z=.036); kam(S, (-.010, .008, .036), .180, 52, 0, 85, .10)
# --- junge
@rez(J+'s6')
def _(S, d): b_wandzettel(S, d)
@rez(J+'s5')
def _(S, d): b_schulheft(S, dict(d, surface='hand'))
@rez(J+'s22')
def _(S, d): b_klingel(S, dict(d, druck=False, wer='emil'))
@rez(J+'s14')
def _(S, d): o = blatt(S, d['img'], .15, d, yaw=-3); b = ecke(o, .5, 1); stift(b.x-.04, b.y-.022, yaw=7)
# --- elf sekunden
@rez(E+'s5', E+'s8')
def _(S, d):
    b = d['betrag']; t = 'Jonas\n500 €' if b == 500 else 'Lena\n1.500 €'; o = karte_kuvert(S, t, 5 if b == 500 else 14, .005 if b == 500 else .015, 100, w=.19, y=.028); w = wer(S, d, 'viktor'); z = .010 if b == 500 else .018; hand({2: (.064, -.044, z), 3: (.084, -.040, z), 4: (.101, -.046, z), 1: (.044, -.080, .008)}, (.104, -.176, .045), (-.14, 1, -.18), (-.05, -.1, -1), w, curl={5: (0, 24, 26, 14)}); import props_insert as I; I._deko(S, .16, .2); kam(S, (0, .010, .006), .215, 58, 0, 85, .16)
@rez(E+'s13', E+'s17')
def _(S, d):
    q = bool(d.get('daneben')); karte_kuvert(S, 'Jonas\n500 €', 5, .005, 100, w=.154, x=-.0815, yaw=1); karte_kuvert(S, 'Lena\n1.500 €', 14, .014, 100, w=.154, x=.0815, yaw=-1)
    if q: ding('einzeln', -.080, -.090, was='gurke'); ding('einzeln', .080, -.090, was='traube')
    import props_insert as I; I._deko(S, .15, .2); kam(S, (0, -.012 if q else .008, .006), .335, 58, 0, 85, .10)
@rez(E+'s14', E+'s15', E+'s16')
def _(S, d):
    t = G.meta(d['img'])['data']['text']; tr = 'traube' in str(d['inhalt']).lower(); weg = 'weggeschoben' in str(d.get('zustand')); ding('affenteller', .0 if not weg else .030, 0 if not weg else .010, inhalt='traube' if tr else (None if weg else 'gurke'), stein=not weg)
    if weg: ding('einzeln', -.048, -.055, was='gurke', yaw=30)
    ding('tischschild', -.012, .128, yaw=3, img=graphic('karte', text=t, w=1500, h=900), w=.110, h=.066); kam(S, (-.004, .022, .018), .225, 38, 0, 85, .08)
# --- falscher kommissar
@rez(FK+'s4')
def _(S, d): o = blatt(S, d['img'], .15, d, yaw=-3, corner=.005); b = ecke(o, .5, 1); stift(b.x-.04, b.y-.022, yaw=6)
@rez(FK+'s9')
def _(S, d): ding('geldbuendel', 0, .01, betrag=18000); import props_insert as I; I._deko(S, .24, .2); kam(S, (0, .005, .02), .37, 42, 0, 85, .08)
@rez(FK+'s11')
def _(S, d): gehalten(S, d['img'], .15, d, std='ruth', crumple=.007, breite=.168, neig=-22)
@rez(FK+'s16', FK+'s20', B+'s16', B+'s20')
def _(S, d): handy_liegt(S, d, breite=.092)
@rez(FK+'s19')
def _(S, d): im = graphic('karte', text='DIENSTAUSWEIS\nKriminalpolizei\nKarim Demir', w=1712, h=1080, farbe='#dfe9ee'); o = make('ausweis', img=im); lay(o, 0, -.030, yaw=-4); h = make('handy', screen=graphic('anruf', name='Unbekannte Nummer', zeit='54:12', status='Lautsprecher an'), strength=.55); lay(h, .012, .085, yaw=-9); kam(S, (0, -.008, .001), .099, 58, 0, 85, .12)
# --- halbe halbe
@rez(HH+'s13')
def _(S, d): b = MB(1); m = p.texmat('karteleder', 'leather_col.jpg', 'leather_nor.jpg', .2, '#6b2b26', (.4, .6), .6); T = rx(-16); im = graphic('karte', text='SPEISEKARTE', w=1000, h=1400); [p.slab(b, .15, .23, .004, .003, .001, p.imgmat(im, 'papier') if s < 0 else p.pbr('kartenpapier', '#efe6d0', .7), c=(s*.079, .02, .215), rot=rz(s*7) @ T) for s in (-1, 1)]; b.obj('speisekarte', S.col); gehalten(S, d['img'], .125, d, std='lena', breite=.150, deko=False)
@rez(HH+'s14')
def _(S, d):
    ding('papiertuete', .0, .075, yaw=-8); g = np.random.default_rng(2)
    S.exp += .55
    for i in range(6): ding('essensbox', -.050+.108*(i % 2)+g.normal(0, .004), .075+(.0 if i % 2 else .004), .345+(i//2-1)*.054, yaw=-8+g.normal(0, 7))
    D.ding; b = MB(1); p._plate(b, (0, 0, 0), .080); b.obj('leerteller', S.col).location = (-.105, -.115, 0); o = p.papier(graphic('blatt', text=' '), (.10, .14)); lay(o, .100, -.105, yaw=-14); kam(S, (0, .02, .215), .46, 24, 0, 70, .03)
@rez(HH+'s19')
def _(S, d): img = graphic('blatt', text='6 Freitage\n× 21 €\n= 126 €', handschrift='jonas', form='quadrat'); o = blatt(S, img, .105, d, yaw=-4, breite=.120, deko=False, corner=.004); S.exp += .3; ding('papiertuete', -.02, .20, yaw=6)
# --- handy klingelt
@rez(HK+'s6')
def _(S, d): im = graphic('karte', text='Gute Besserung\nfürs Knie, Karim!\nDeine Lena', stil='lena', w=1500, h=1200, farbe='#f7efd9'); o = blatt(S, im, .17, d, yaw=-3, wave=.0006, curl=.001); b = ecke(o, .5, 1); stift(b.x-.05, b.y-.026, yaw=6)
@rez(HK+'s11')
def _(S, d):
    im = graphic('karte', text='Für meinen\nBruder Jonas', stil='karim', w=1500, h=950, farbe='#ece6d6', rand=False); sz = (.205, .130); o = p.papier(im, sz, curl=.003, wave=.003, crumple=.007, fold=[(.5, 6)]); o['bw'], o['bh'] = sz; o.matrix_world = Matrix.Translation((0, -.06, .20)) @ Matrix.Rotation(math.radians(-18), 4, 'X') @ Matrix.Rotation(math.radians(2), 4, 'Y'); bpy.context.view_layer.update(); n = o.matrix_world.to_3x3() @ Vector((0, -1, 0)); up = o.matrix_world.to_3x3() @ Vector((0, 0, 1)); r = up.cross(n); S.exp += .3; t = ecke(o, .86, .90); q = lambda a, b, c: tuple(t+r*a+up*b+n*c); hand({1: q(0, 0, .0115), 2: q(-.010, .016, -.0135), 3: q(-.004, -.004, -.0145), 4: q(.006, -.022, -.0145)}, q(.112, -.082, .012), tuple(-r*.80+up*.58-n*.12), tuple(r*.25+n-up*.1), wer(S, d, 'karim'), curl={5: (0, 48, 60, 34)}); import props_insert as I; I._deko(S, .14, .1); kam(S, ecke(o, .5, .5), .222, 17, 0, 80, .12)
# --- schubladen
def lade(S, inhalt=(), schl=True, zettel=None, w_hand=None, offen=.27, karte=None):
    """desk drawer from above; everything of the table stage is replaced"""
    for o in list(S.col.objects):
        if o.name.startswith('tisch'): bpy.data.objects.remove(o)
    D.ding('schublade', offen=offen); f = -offen; z = .012
    if 'laptop' in inhalt: l = D.ding('laptop_zu') if False else D.ding('geschlossen_laptop'); l.matrix_world = Matrix.Translation((0, f+.155, z)) @ Matrix.Rotation(math.radians(2), 4, 'Z'); z += .0172
    if 'praesentation' in inhalt: im = graphic('folie', titel='Mehr Bestellungen', zeilen=['Der neue Plan'], name='Lena'); o = p.papier(im, (.25, .1406), wave=.0008, curl=.0008); lay(o, .012, f+.120, z+.0005, yaw=-3); z += .0030
    if zettel: o = p.papier(zettel, groesse(zettel, .125 if 'praesentation' in inhalt else .110), corner=.004); lay(o, -.015 if 'praesentation' in inhalt else .055, f+.120 if 'praesentation' in inhalt else f+.140, z+.0006, yaw=-5)
    if karte: o = p.papier(karte, groesse(karte, .20), wave=.0010, curl=.0010); lay(o, 0, f+.130, .012, yaw=-5)
    if schl: k = D.ding('schluessel_im_schloss'); k.location = (0, f-.0225, .135*.62)
    return f
@rez(LA+'s2', LA+'s17', LA+'s20')
def _(S, d):
    z = None; ganz = d.get('offen') == 'ganz'; s20 = d.get('aufkleber'); 
    if ganz: z = graphic('blatt', text='Für morgen.\nAlles fertig.\nSchönen Feierabend!\nLena', farbe='#fae262', form='quadrat')
    if s20: z = graphic('blatt', text='Bitte mitnehmen!\nViktor', handschrift='viktor', farbe='#fae262', form='quadrat')
    f = lade(S, d['inhalt'], True, z)
    if s20: k = Vector((0, f-.0225, .135*.62)); greifen(S, k+Vector((-.009, -.030, .0)), k+Vector((.009, -.030, .002)), wer(S, d, 'lena'), von=(.080, -.120, .040), palm=(-.7, .2, -.6))
    kam(S, (0, f+.075, .04), .36 if not ganz else .315, 68, 0, 70, .03)
@rez(LA+'s11')
def _(S, d): lade(S, (), False, offen=.0); kam(S, (0, -.022, .135*.62), .105, 6, -10, 85, .20)
@rez(HK+'s19')
def _(S, d): lade(S, (), False, karte=graphic('karte', text='Gute Besserung\nfürs Knie, Karim!\nDeine Lena', stil='lena', w=1500, h=1200, farbe='#f7efd9')); kam(S, (0, -.27+.115, .02), .30, 74, 0, 70, .03)
@rez(LA+'s8')
def _(S, d): handy_liegt(S, d, breite=.120, deko=False, x=-.012); teetasse(S, .062, .118); kam(S, (.004, .016, .008), .125, 58, 0, 85, .10)
def teetasse(S, x, y, z=0., yaw=30): return ding('tasse', x, y, z, yaw=yaw, farbe='#7f9c96', drink='tee')
@rez(LA+'s14')
def _(S, d):
    teetasse(S, 0, 0, .004, yaw=-32); q = rz(-32); hp = lambda a, b, c: tuple(q @ np.array((a, b, c))); hand({1: hp(.064, -.010, .076), 2: hp(.062, .012, .058), 3: hp(.060, .013, .040), 4: hp(.056, .013, .024)}, hp(.150, -.045, .062), tuple(q @ np.array((-1, .30, -.05))), tuple(q @ np.array((-.30, -.95, .1))), wer(S, d, 'lena'), curl={5: (0, 40, 50, 30)}); import props_insert as I; I._deko(S, .15, .2); kam(S, (.022, 0, .046), .185, 24, 0, 85, .16)
@rez(LA+'s19')
def _(S, d): ding('geschlossen_laptop', 0, 0, yaw=-3); z = graphic('blatt', text='Bitte\nmitnehmen!\nViktor', handschrift='viktor', farbe='#fae262', form='quadrat'); o = p.papier(z, (.105, .105), corner=.009, curl=.001); lay(o, .0, -.005, .0175, yaw=-5); import props_insert as I; I._deko(S, .20, .2); kam(S, (0, 0, .018), .245, 58, 0, 85, .10)
# --- letzter klick
@rez(LK+'s1', LK+'s3', LK+'s22')
def _(S, d): d['hand'] = d.get('hand') or 'Viktors Hand'; b_laptop(S, d)
@rez(LK+'s14')
def _(S, d): 
    o = lay(make('laptop', screen=d['img'], strength=.7), 0, .06, yaw=-3, flat=False); T = o.matrix_world; t = T @ Vector((-.010, .038, .0190)); hand({2: tuple(t), 1: tuple(t+Vector((-.006, -.048, .016)))}, tuple(T @ Vector((.062, -.108, .056))), (-.42, .88, -.22), (-.30, -.20, -.93), wer(S, d, 'lena'), arm=.36, curl={2: (0, 24, 24, 12), 3: (0, 26, 42, 26), 4: (0, 32, 48, 28), 5: (0, 36, 50, 30)}); kam(S, t+Vector((0, .010, .020)), .235, 30, 0, 70, .10)
@rez(LK+'s18', LK+'s6')
def _(S, d): im = neu(d['img'], hand=['Lena'], betont='Lena') if 'Lena' in str(G.meta(d['img'])['data']['zeilen']) else d['img']; o = blatt(S, im, .21, d, yaw=-3, fold=None); b = ecke(o, .5, .80); stift(b.x-.04, b.y, .003, yaw=10)
@rez(LK+'s21')
def _(S, d): im = graphic('karte', text='KRYPTOMNESIE\nFremde Idee,\nehrlich für die\neigene gehalten', w=1500, h=1300); o = blatt(S, im, .16, d, yaw=-3, wave=.0006, curl=.001)
# --- miete
@rez(MI+'s2')
def _(S, d): karte_kuvert(S, 'Miete Oktober\n780 €', 14, .008, 50, w=.20, hs='lena'); import props_insert as I; I._deko(S, .14, .2); kam(S, (0, .014, .004), .222, 60, 0, 85, .16)
def quittung(t): return graphic('brief', text=t, handschrift=True, unterschrift='V. Falk', form='hoch')
QT = dict(okt='QUITTUNG\n1. Oktober\nMiete 780 €\nbar erhalten.', maerz='QUITTUNG\n2. März\nMiete 640 €\nbar erhalten.', nein='5. Oktober\nMiete nicht\nbekommen.')
@rez(MI+'s14')
def _(S, d): o = blatt(S, quittung(QT['nein']), .15, d, yaw=-3, deko=False, breite=.170, curl=0, wave=0); t = ecke(o, .905, .955); t = ecke(o, .20+.12*4.75*1.06, .885); t.z = .001; schreiben(S, t, wer(S, d, 'viktor'))
@rez(MI+'s15')
def _(S, d): gehalten(S, quittung(QT['okt']), .15, d, std='lena', breite=.166)
@rez(MI+'s20')
def _(S, d): gehalten(S, quittung(QT['maerz']), .15, d, std='ruth', breite=.166)
@rez(MI+'s18')
def _(S, d):
    for im, x, sd in ((quittung(QT['okt']), -.080, 'L'), (quittung(QT['nein']), .080, 'R')):
        sz = groesse(im, .150); o = p.papier(im, sz, curl=.0, wave=.0012); o.matrix_world = Matrix.Translation((x, -.004, 0)) @ Matrix.Rotation(math.radians(1 if x < 0 else -1), 4, 'Y'); o['bw'], o['bh'] = sz; bpy.context.view_layer.update(); o.matrix_world.translation.z -= ecke(o, .5, .5).z; bpy.context.view_layer.update(); s = 1 if sd == 'R' else -1; c = ecke(o, .5+s*.18, 1.02); q = lambda a, b: (c.x+s*a, -.0125, c.z+b); hand({2: q(-.006, .016), 3: q(.014, .022), 4: q(.033, .014), 1: q(-.018, -.034)}, (c.x+s*.052, -.050, c.z-.135), (-s*.16, .12, 1), (0, 1, .1), wer(S, d, 'lena'), side=sd, arm=.34, curl={5: (0, 16, 18, 10)})
    kam(S, (0, -.01, -.002), .335, 2, -4, 80, .03)
# --- papa
def echter_mantel(S, key, teile, haken, farbe=None, breit=.86, tief=.50, dreh=0.):
    """the simulated street coat of an actor without the actor, arms hanging, pressed flat against the wall (y=0); haken = where the collar hangs"""
    import actors, cast, motion; C = actors.CAST[key]; alt = set(bpy.data.objects); h = cast.build_body(key); h.key, h.outfit, h.sit, h.seat, h.cloth_fuzz = key, 'strasse', False, .46, 0.; o = C['outfits']['strasse']
    if callable(o): o(h, False)
    else: actors.dress_with(h, o)
    cast.pose_member(h); motion.set_pose(h, 'steht_frei', 1); bpy.context.scene.frame_set(1); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); neu = []
    for q in [q for q in bpy.data.objects if q not in alt and q.type == 'MESH' and any(q.name.startswith(key+'_'+t) for t in teile)]:
        e = q.evaluated_get(dg); m = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg); m.transform(e.matrix_world); neu.append(bpy.data.objects.new('haengt_'+q.name, m))
    for q in [q for q in bpy.data.objects if q not in alt and q not in neu]: bpy.data.objects.remove(q)
    V = np.concatenate([p.bounds(q) if False else np.array([v.co for v in q.data.vertices]) for q in neu]); hals = V[V[:, 2] > V[:, 2].max()-.05]; cx = (hals[:, 0].min()+hals[:, 0].max())/2; top = V[:, 2].max(); T = Matrix.Translation(haken) @ Matrix.Rotation(math.radians(dreh), 4, 'Y') @ Matrix.Diagonal((breit, tief, 1, 1)) @ Matrix.Translation((-cx, -V[:, 1].max(), -top))
    for q in neu:
        S.col.objects.link(q); q.data.transform(T)
        if farbe and 'coat' in q.name or farbe and 'pocket' in q.name or farbe and 'hood' in q.name: q.data.materials.clear(); q.data.materials.append(farbe)
    print('Mantel', key, [q.name for q in neu], flush=True); return neu
def _haken(S, x, z):
    b = MB(1); st = D.steel(); D.sph(b, (x, -.024, z+.016), .011, st); b.tube([(x, 0, z), (x, -.022, z-.004), (x, -.032, z+.004), (x, -.030, z+.018)], .0045, st, 14); D.lathe(b, [(0, .0), (.016, 0), (.016, .004), (0, .005)], (x, -.021, z), st); b.obj('haken', S.col)
def gross_tisch(S):
    """deeper table top: no dark edge at the upper border of the picture"""
    for o in [o for o in S.col.objects if o.name.startswith('tisch')]: bpy.data.objects.remove(o)
    getattr(S, 'o_'+S.ort)(1.1)
@rez(PA+'s4')
def _(S, d):
    gelb = p.pbr('regenjacke', '#e0ac12', .20, coat=.8, var=.05, rvar=.05, bump=.06, bscale=90)
    a = echter_mantel(S, 'emil', ('coat', 'pocket', 'band', 'buttons', 'zip', 'collar_coat'), (-.235, -.022, .315), gelb, breit=.92, dreh=1.5); echter_mantel(S, 'karim', ('coat', 'lapels', 'pocket', 'buttons'), (.185, -.022, .385), breit=.80, dreh=-1.)
    b = MB(1); b.box((0, -.010, .36), (1.4, .02, .09), p.wood('eiche'), bevel=.004); b.obj('leiste', S.col); _haken(S, -.235, .330); _haken(S, .185, .395)
    k = next(q for q in a if 'coat' in q.name); g = np.random.default_rng(4); n = [v for v in k.data.vertices if v.normal.y < -.25]; dr = p.glass('tropfen', (1, 1, 1)); b = MB(1)
    for i in g.choice(len(n), min(len(n), 330), replace=False): v = n[i]; r = .0011+.0030*g.random()**2.5; D.sph(b, tuple(v.co+v.normal*r*.25), r, dr, 12, 8, sq=(1, .6, 1.3))
    b.obj('tropfen', S.col); kam(S, (-.01, -.05, -.03), .97, 2, -7, 60, .02)
@rez(PA+'s9', VE+'s2')
def _(S, d): im = neu(d['img']); o = blatt(S, im, .21, d, yaw=-3, fold=[(.34, 9), (.67, 9)], deko=False); a = ecke(o, .5, 0); u = D.ding('kuvert', w=.20, h=.10, knick=.8, offen=True); lay(u, a.x+.015, a.y+.050, 0, yaw=9, flat=False)
@rez(PA+'s13')
def _(S, d): gross_tisch(S); ding('nudeln', -.010, .03, fuellung='halb', yaw=0); ding('gabel', -.135, .02, .012, yaw=-12); hand({1: (.098, -.062, .026), 2: (.126, -.018, .012), 3: (.122, -.036, .008), 4: (.110, -.052, .006)}, (.170, -.150, .040), (-.45, .88, -.10), (-.62, .10, -.75), wer(S, d, 'emil'), curl={5: (0, 40, 50, 30)}); kam(S, (.0, .005, .012), .325, 52, 0, 85, .06)
@rez(PA+'s18')
def _(S, d): gross_tisch(S); ding('nudeln', -.150, .10); ding('nudeln', .150, .10, seed=2); im = graphic('brief', text='KÜNDIGUNG\nWir beenden Ihr\nArbeitsverhältnis.', handschrift=False); o = p.papier(im, groesse(im, .215), fold=[(.34, 9), (.67, 9)]); lay(o, .0, -.235, yaw=-3); dampf(S, ((-.15, .03), (.15, .03))); kam(S, (0, -.085, .012), .49, 55, 0, 70, .02)
def dampf(S, pt): return
@rez(PA+'s20')
def _(S, d): gross_tisch(S); ding('nudeln', -.142, .06, fuellung='leer'); ding('nudeln', .142, .06, fuellung='leer', seed=2); ding('gabel', -.120, .055, .012, yaw=28); ding('gabel', .165, .055, .012, yaw=-22); b = MB(1); p.slab(b, .148, .21, .006, .003, .001, p.pbr('heft', '#2f6aa0', .5), c=(0, -.165, .003), rot=rz(-6) @ rx(-90)); im = graphic('karte', text='Deutsch\nEmil', stil='kind', w=1500, h=900, rand=False); p.plane_img(b, .10, .060, .002, p.imgmat(im, 'karte'), (.003, -.130, .0064), rz(-6) @ rx(-90)); b.obj('heft', S.col); kam(S, (0, -.030, .012), .47, 55, 0, 70, .02)
@rez(PA+'s1', PA+'s11', PA+'s22')
def _(S, d): b_schulheft(S, d)
# --- reichster mann
AKT = dict(titel='1 AKTIE', zeilen=['Nr. 1 von', '10.000.000.000'])
@rez(RM+'s6')
def _(S, d): o = blatt(S, graphic('bastelblatt', **AKT), .21, d, yaw=-3); b = ecke(o, .5, .85); stift(b.x-.03, b.y, .003, yaw=14, dick=True, farbe='#1a1a1e')
@rez(RM+'s11')
def _(S, d): im = graphic('karte', text='WIRKLICH PASSIERT\nLondon: 1 Aktie\nfür 50 Pfund\nauf dem Papier:\n500 Mrd. Pfund', w=1500, h=1350); blatt(S, im, .16, d, yaw=-3, wave=.0006, curl=.001)
@rez(RM+'s16')
def _(S, d): o = blatt(S, graphic('bastelblatt', **AKT), .21, d, yaw=-3, wave=0, curl=0, fokus=(.52, .50)); c = ecke(o, .47, .955); s = MB(1); D.scheine(s, 10, (c.x, c.y, .0035), rz(-8) @ rx(-90), 1, curl=.001, wave=.001); s.obj('zehner', S.col); greifen(S, (c.x+.052, c.y-.026, .010), (c.x+.050, c.y+.012, .012), wer(S, d, 'ruth'), von=(.095, -.105, .040), palm=(-.3, .1, -.95), mitte=(c.x+.064, c.y+.004, .012))
@rez(RM+'s21')
def _(S, d): im = graphic('pappschild', text='letzter Preis\n× Zahl der Aktien\n= Börsenwert', w=1500, h=1150); o = make('schild', img=im, w=.36, h=.276); lay(o, 0, .06, flat=False, yaw=-4, lift=-11); import props_insert as I; I._deko(S, .16, .4); kam(S, (0, .05, .138), .385, 8, 0, 70, .08)
# --- vier euro achtzig
def altbon(S, x=0, y=0, w=.080, z=.0002, yaw=-3, **k): im = graphic('bon', items=[['Brot', '1,90'], ['Milch', '0,70'], ['Kuchen', '5,40']], summe='8,00', notiz='Offen: 4,80\nHat Zeit.', kopf='Es bediente Sie: Ruth Sommer', alt=True); sz = groesse(im, w); o = p.papier(im, sz, fold=[(.25, 9), (.5, -8), (.75, 9)], crumple=.0018, curl=.001, kind='papier'); o['bw'], o['bh'] = sz; lay(o, x, y, z, yaw=yaw); return o
@rez(VE+'s6')
def _(S, d): o = altbon(S, w=.095); w = wer(S, d, 'jonas'); b = ecke(o, .95, .60); hand({2: (b.x+.006, b.y+.004, .011), 3: (b.x+.026, b.y+.004, .009), 4: (b.x+.045, b.y-.004, .009), 1: (b.x-.006, b.y-.052, .010)}, (b.x+.075, b.y-.140, .045), (-.32, 1, -.18), (0, -.1, -1), w, curl={5: (0, 24, 26, 14)}); import props_insert as I; kam(S, ecke(o, .52, .52), .112, 62, 0, 85, .12)
@rez(VE+'s12')
def _(S, d): im = graphic('bon', items=[['Brot', '1,90'], ['Milch', '0,70'], ['Kuchen', '5,40']], summe='8,00', notiz='Offen: 4,80\nHat Zeit.', kopf='Es bediente Sie: Ruth Sommer', geschrieben=.93); m = G.meta(im); o = blatt(S, im, .095, d, yaw=-3, breite=.112, deko=False, curl=0, wave=0, fokus=(.55, .55)); t = ecke(o, *m['stift']); t.z = .001; schreiben(S, t, wer(S, d, 'ruth'))
@rez(VE+'s9')
def _(S, d): o = ding('kuchenschachtel', -.01, .05, yaw=-10); c = graphic('karte', text='Alles Gute,\nMAMA!', stil='kind', w=1500, h=1050, farbe='#fdf6d8'); k = p.papier(c, (.150, .105), wave=.001, curl=.002); lay(k, .0, -.075, .004, flat=False, yaw=-5, lift=-24); ding('milch', .155, .12, yaw=-14); ding('brot', -.17, .20, yaw=24); ding('muenzen', .118, -.075, werte=(20, 10, 50, 20, 10, 100, 100), haufen=True); kam(S, (.018, .015, .055), .335, 28, 0, 85, .05)
@rez(VE+'s11')
def _(S, d):
    D.ding('kasse', img=graphic('kassenanzeige', text='FEHLT: 4,80 €')); m = MB(1); c = np.array((-.040, -.075, .080)); D.muenze(m, 200, c, rz(20) @ rx(55)); m.obj('muenzehand', S.col); greifen(S, c+(.004, -.013, -.002), c+(.004, .013, .012), wer(S, d, 'ruth'), von=(.105, -.115, .065), palm=(-.5, .2, -.85)); ding('geldboerse', -.115, -.205, .0, yaw=10); kam(S, (.0, .045, .07), .40, 42, 0, 70, .03)
@rez(VE+'s14')
def _(S, d):
    altbon(S, .020, .118, .080, yaw=-7); x0 = -.0; W_ = (200, 200, 50, 20); m = MB(1); 
    for i, v in enumerate(W_): D.muenze(m, v, ((i-2)*.0285, 0, .0001), rz((-6, 5, -3, 8)[i]))
    c = np.array((2*.0285, 0, .007)); D.muenze(m, 10, c, rz(4) @ rx(9)); m.obj('reihe', S.col); greifen(S, c+(.004, -.011, .002), c+(.004, .010, .003), wer(S, d, 'jonas'), von=(.085, -.115, .055), palm=(-.4, .1, -.9)); kam(S, (.004, .034, .003), .172, 56, 0, 85, .10)
@rez(VE+'s19')
def _(S, d): im = graphic('vertrag', titel='MIETVERTRAG', zeilen=['Mieterin:', 'Ruth Sommer', 'Gilt weiter.', 'Die Miete bleibt gleich! Jonas'], hand=['Die Miete']); o = blatt(S, im, .21, d, yaw=-2, fokus=(.5, .47)); b = ecke(o, .0, 1); altbon(S, b.x+.034, b.y-.054, .054, yaw=5); ding('muenzen', b.x+.136, b.y-.030, yaw=4)
# --- zwei vier acht
def hunderter(S, x, y, z=.0004, yaw=-6): b = MB(1); D.scheine(b, 100, (0, 0, 0), rx(-90), 1, curl=.0015, wave=.0016, crumple=.0006); o = b.obj('hunderter', S.col); o.location = (x, y, z); o.rotation_euler[2] = math.radians(yaw); bpy.context.view_layer.update(); return o
@rez(ZV+'s1', ZV+'s22')
def _(S, d):
    im = graphic('blatt', text='2  4  6' if '2' in G.meta(d['img'])['data']['text'] else '?  ?  ?', form='quer'); o = blatt(S, im, .20, d, yaw=-3, deko=False, breite=.222); b = ecke(o, .5, 1); stift(b.x-.02, b.y-.022, yaw=5)
    if '2' in G.meta(d['img'])['data']['text']: a = ecke(o, .5, 0); hunderter(S, a.x+.01, a.y+.048)
@rez(ZV+'s4', ZV+'s8')
def _(S, d):
    fl = 'flach' in str(d['hand']); hunderter(S, 0, .03, yaw=-5); w = wer(S, d, 'viktor')
    if fl: flach(S, (.018, .035), w, z=.002, spread=.95)
    else: hand({2: (.020, -.004, .010), 3: (.042, .000, .010), 4: (.062, -.006, .010), 1: (-.008, -.030, .010)}, (.066, -.135, .046), (-.14, 1, -.18), (-.05, -.1, -1), w, curl={5: (0, 24, 26, 14)})
    ding('tasse', -.075, .20, yaw=200, untertasse=True); kam(S, (.004, .012, .008), .205, 46, 0, 85, .14)
@rez(ZV+'s6', ZV+'s13', ZV+'s17')
def _(S, d):
    t = re.sub(r' +(?=[JN])', '   ', re.sub(r'  +', ' ', G.meta(d['img'])['data']['text'])); im = graphic('blatt', text=t, form='hoch', eingekreist=d.get('eingekreist', '')); o = blatt(S, im, .15, d, yaw=-3, deko=False, breite=.162); b = ecke(o, .5, 1); stift(b.x-.04, b.y-.020, yaw=6); ding('tasse', .03, .22, yaw=200, untertasse=True)
@rez(ZV+'s10')
def _(S, d):
    for i in range(5):
        x, y = -.128+i*.064, .055+.0; o = make('tasse', farbe='#efece4', drink=None)
        if i != 2: lay(o, x, y+(.0 if i % 2 else .045), flat=False, yaw=80, lift=180)
        else: lay(o, x, y+.045, flat=False, yaw=300)
    im = graphic('karte', text='Experiment 1960\nauf Anhieb richtig:\netwa 1 von 5', w=1500, h=900); ding('tischschild', 0, -.120, yaw=0, img=im, w=.215, h=.129); kam(S, (0, -.02, .050), .365, 40, 0, 85, .03)
@rez(ZV+'s19')
def _(S, d): o = b_schulheft(S, d); h = hunderter(S, .070, -.052, .0125, yaw=8)
# --- zweiundzwanzig jahre
@rez(ZW+'s3')
def _(S, d): im = graphic('karte', text='DANKE,\nKARIM!\n20 Jahre dabei', w=1500, h=1100, farbe='#f6efdc'); b_bild(S, dict(d, img=im, w=.34, rahmen='#a5803e')); kam(S, (0, -.02, 0), .45, 2, -8, 70, .03)
@rez(ZW+'s7')
def _(S, d):
    b = MB(1); w, h, t = .30, .32, .075; T = rz(-4); m = p.pbr('ordnerblau', '#27425f', .5, bump=.5, bscale=900, var=.15); pg = p.pbr('seiten', '#efeadc', .85, var=.12, vscale=8); b.box((0, 0, .002), (w, h, .004), m, rot=T, bevel=.001); b.box((0, 0, t), (w, h, .004), m, rot=T @ ry(-1.5), bevel=.001); b.box(T @ np.array((-w/2, 0, t/2)), (.004, h, t), m, rot=T, bevel=.001); g = np.random.default_rng(2)
    for i in range(24): b.box(T @ np.array((.006+g.normal(0, .0016), g.normal(0, .0016), .006+i*(t-.010)/24)), (w-.022, h-.024, .0022), pg, rot=T @ rz(g.normal(0, .5)), bevel=.0002)
    im = graphic('blatt', text='FÜR LENA\nKunden\nListen\nTricks', handschrift='karim', form='quadrat'); p.plane_img(b, .215, .215, .004, p.imgmat(im, 'karte'), T @ np.array((.012, .010, t+.0075)), T @ rx(-90) @ rz(0)); b.obj('ordner', S.col); ding('tasse', .10, .31, yaw=160, farbe='#d9d5cb'); kam(S, (0, .0, t), .315, 52, 0, 70, .06)
@rez(ZW+'s8')
def _(S, d): im = graphic('vertrag', titel='AUFHEBUNGS-\nVERTRAG', zeilen=['Karim: letzter Tag', '31. Januar', 'Abfindung:', '2 Wochengehälter', 'Unterschrift: ______']); o = blatt(S, im, .21, d, yaw=-2, fokus=(.5, .5)); b = ecke(o, .5, 1); stift(b.x-.05, b.y-.028, yaw=6)
@rez(ZW+'s15')
def _(S, d): im = graphic('vertrag', titel='ARBEITSVERTRAG', zeilen=['Karim', 'Beginn:', '1. Oktober 2004'], betont='1. Oktober 2004', vergilbt=True, unterstrichen='2004'); m = G.meta(im)['zeile'][0]; o = blatt(S, im, .21, d, yaw=-2, fold=[(.34, 9), (.67, 9)], deko=False, fokus=(.5, .42)); t = ecke(o, m[0]+.02, m[3]+.045); t.z = .012; zeigen(S, t, wer(S, d, 'karim'))
@rez(ZW+'s17')
def _(S, d): im = graphic('blatt', text='Angebot:\n2 WOCHEN\nGesetz:\n7 MONATE', handschrift='karim', eingekreist='7 MONATE'); o = blatt(S, im, .15, d, yaw=-3); b = ecke(o, .5, 1); stift(b.x-.04, b.y-.022, yaw=6)
# --- zwoelf tassen
@rez(ZT+'s1', ZT+'s8', ZT+'s20')
def _(S, d): reihe(S, 12, bool(d.get('voll')), fehlt=2 if d.get('luecken') else 0, extra=d.get('extra'))
EINL = 'EINLADUNG\nSamstag, 16 Uhr\nKaffee und Kuchen\nRuth, 2. Stock'
@rez(ZT+'s3', ZT+'s18')
def _(S, d):
    im = graphic('karte', text=EINL, stil='ruth', w=1500, h=1150, farbe='#fbf4e2'); f = d.get('faecher'); g = np.random.default_rng(4); sz = (.150, .115)
    for i in range(12):
        o = p.papier(im, sz, wave=.0010, curl=.001, crumple=.0010 if f else 0, seed=i+1); l = i == 11; x, y, a = (0, -.010, -4) if l else ((i % 4-1.5)*.050+g.normal(0, .006), .115-(i//4)*.040+g.normal(0, .006), g.normal(0, 14)) if f else (g.normal(0, .0012), g.normal(0, .0012), -4+g.normal(0, 1.4)); lay(o, x, y, .0004+i*(.0024 if f else .0007), yaw=a)
    b_ = None if f else __import__('props_insert')._deko(S, .10, .15); kam(S, (0, .020 if f else 0, .022 if f else .008), .215 if f else .163, 60, 0, 85, .10)
@rez(ZT+'s10')
def _(S, d): b_klingel(S, d); kam(S, (.020, -.012, .004), .172, 4, -24, 85, .07)
# ------------------------------------------------------------------ dispatch
def b_schild(S, d):
    im = graphic('pappschild', text=G.meta(d['img'])['data'].get('text', '')) if d.get('img') else graphic('pappschild', text=' '); o = make('schild', img=im, w=.36, h=.24); lay(o, 0, .06, flat=False, yaw=-4, lift=-11); kam(S, (0, .05, .125), .385, 8, 0, 70, .08)
def b_dose(S, d): ding('blechdose', 0, 0, kekse=d.get('kekse', 4)); kam(S, (0, 0, .025), .215, 58)
def b_schluessel(S, d): lay(D.ding('schluessel_nr', nummer=str(d['nummer'])) if d.get('nummer') else D.ding('schluessel_rot'), 0, 0, yaw=30); kam(S, (0, 0, .003), .10, 54, 0, 100, .16)
def b_paket(S, d):
    t = d.get('aufschrift')
    if t:
        import props_insert as I; o = make('paket', w=.34, d=.24, h=.18, etikett=graphic('blatt', text=t, form='quer', farbe='#f4efe2')); lay(o, 0, .06, yaw=-6, flat=False); b = MB(1); im = graphic('pappschild', text=t, w=1500, h=700); q = o.matrix_world; b.obj; pl = MB(2); p.plane_img(pl, .27, .126, .001, p.imgmat(im, 'pappe'), (0, -.1235, .09)); x = pl.obj('auf', S.col); x.matrix_world = q.copy(); I._deko(S, .26, .3); return kam(S, (0, -.04, .105), .385, 22, 0, 70, .06)
    ding('karton', 0, 0, yaw=-8, img=d.get('img')); kam(S, (0, -.02, .10), .19, 10)
def b_teller(S, d): ding('nudeln', 0, 0, fuellung=d.get('fuellung', 'voll')); kam(S, (0, 0, .012), .30, 50)
def b_ordner(S, d): R[ZW+'s7'](S, d)
def b_tassen(S, d): reihe(S, 12, bool(d.get('voll')))
def b_tasse(S, d): teetasse(S, 0, 0); kam(S, (0, 0, .046), .17, 24)
def b_mantel(S, d): D.ding('mantel_offen'); kam(S, (.012, -.022, .03), .36, 62)
KINDER = dict(handy=b_handy, papier=b_papier, laptop=b_laptop, monitor=b_monitor, uhr=b_uhr, kuckucksuhr=b_kuckuck, klingel=b_klingel, kalender=b_kalender, schulheft=b_schulheft, umschlag=b_umschlag, geld=b_geld, schild=b_schild, keksdose=b_dose, schluessel=b_schluessel, paket=b_paket, teller_salat=b_teller, ordner=b_ordner, tassenreihe=b_tassen, tasse=b_tasse, mantel=b_mantel, bilderrahmen=lambda S, d: (b_bild(S, d), kam(S, (0, -.02, 0), .50, 2, -8, 70, .03)), papiertuete=lambda S, d: R[HH+'s14'](S, d), stift=lambda S, d: R[TG+'s17'](S, d), schrank_schublade=lambda S, d: R[LA+'s11'](S, d), kasse=lambda S, d: R[VE+'s11'](S, d), ausweis=lambda S, d: R[FK+'s19'](S, d), preisschild=lambda S, d: R[M+'s2'](S, d))
_L = None
def finde(kind, d):
    """slug/shot of a script insert by its content (film.py does not pass the shot)"""
    global _L
    if _L is None: f = os.path.join(G.R, 'episodes', '_inserts.json'); _L = json.load(open(f)) if os.path.exists(f) else []
    m = G.meta(d['img']) if d.get('img') else {}; norm = lambda x: json.dumps(x or {}, sort_keys=True, ensure_ascii=False); mine = {k: v for k, v in d.items() if k not in ('img', 'surface', '_id')}
    for e in _L:
        i = e['insert']; g = i.get('graphic') or {}
        if i['kind'] == kind and i.get('surface') == d.get('surface') and norm(i.get('data')) == norm(mine) and (g.get('kind'), norm(g.get('data'))) == (m.get('kind'), norm(m.get('data'))): return e['slug']+'/'+e['shot']
def bau(S, kind, d, id=None):
    if id:
        w = WERS.get(id) or WERS.get(id.split('/')[0]+'/')
        if w and not d.get('wer') and not (d.get('hand') and any(k in str(d['hand']).lower() for k in WER)): d['wer'] = w
        if id.startswith(SC): d['aussen'] = 1
    f = R.get(id) or KINDER.get(kind)
    if f is None: raise KeyError(f'insert {kind!r}: no direction')
    return f(S, d)
