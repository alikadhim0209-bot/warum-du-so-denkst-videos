"""Own close-ups of this film. From film3d/:  python3 episodes/zettel-am-kuehlschrank.inserts.py [s2 s9 ..] [w=720] [spp=28] [out=dir]
One fridge door for all shots (board()), so every note hangs at the same place in every picture."""
import sys, os, math, json, time, traceback
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter
import props as p, props_gfx as G, props_regie as Q, props_insert as I, inserts
from props import MB, pbr, graphic, ry, rx
SL = 'zettel-am-kuehlschrank'; Y0 = -.045; BL, SW = (30, 44, 110), (26, 26, 30)
def lena(t, f='gelb', seed=1): return graphic('zettel', text=t, farbe=f, font='hand7', tinte=BL, seed=seed, size=270)
def karim(t, f='blau', seed=1): return graphic('zettel', text=t, farbe=f, font='gochi', tinte=SW, seed=seed, size=270)
def _kuh(d, S, ox, oy, k, w, col, seed=3):
    """wobbly felt pen cow with five legs, drawn in units of about 100 x 70"""
    g = np.random.default_rng(seed)
    def ln(P, zu=False, ww=1.):
        P = np.array(P+[P[0]] if zu else P, 'f8'); t = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; u = np.linspace(0, t[-1], max(int(t[-1]*3), 8)); n = len(P)
        def cr(c):        # smooth curve through the points
            if n < 3: return np.interp(u, t, c)
            m = np.gradient(c, t); m[0] = m[-1] = (m[0]+m[-1])/2 if zu else m[0]; i = np.clip(np.searchsorted(t, u, 'right')-1, 0, n-2); h = t[i+1]-t[i]; s = (u-t[i])/h
            return (2*s**3-3*s**2+1)*c[i]+(s**3-2*s**2+s)*h*m[i]+(-2*s**3+3*s**2)*c[i+1]+(s**3-s**2)*h*m[i+1]
        x, y = cr(P[:, 0]), cr(P[:, 1]); q = np.convolve(g.normal(size=len(u)+40), np.ones(20)/20, 'same')[20:-20]; x = x+q*.9; y = y+q[::-1]*.9
        for a, b in zip(x, y): r = w*ww*(1+.12*math.sin(a*.7+b)); X, Y = ox+a*k, oy+b*k; d.ellipse([X-r, Y-r, X+r, Y+r], fill=col)
    ln([(22, 24), (40, 19), (62, 21), (78, 26), (81, 40), (74, 50), (50, 53), (28, 50), (19, 38)], True)
    for a, b in ((27, 20), (37, 25), (49, 17), (61, 24), (72, 18)): ln([(a, 50), (a+(b-20)*.15, 60), (a-1, 68+(b % 3))]); ln([(a-3, 69+(b % 3)), (a+3, 69+(b % 3))])       # five legs
    ln([(81, 30), (89, 27), (90, 38), (94, 43)]); [ln([(94, 43), (94+a, 49)]) for a in (-3, 0, 3)]
    ln([(8, 14), (19, 13), (25, 22), (22, 34), (12, 38), (4, 32), (3, 21)], True); ln([(9, 13), (6, 6), (9, 3)]); ln([(18, 13), (21, 6), (18, 3)]); ln([(24, 18), (32, 14), (27, 23)])
    ln([(5, 28), (13, 25), (22, 29)]); ln([(8, 32), (13, 35), (19, 31)]); [d.ellipse([ox+a*k-1.5*w, oy+19*k-b*w, ox+a*k+1.5*w, oy+19*k+b*w], fill=col) for a, b in ((9, 1.6), (17, 2.4))]
    for P in ([(38, 27), (47, 25), (50, 33), (43, 38), (36, 34)], [(61, 32), (70, 31), (72, 40), (63, 42)]): d.polygon([(ox+a*k, oy+b*k) for a, b in P], fill=col); ln(P, True)
def png(im, n): f = f'{R}/cache/gfx/{SL}_{n}.png'; os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f); return f
def kuh_bild():
    W, H = 1260, 1050; im = G.paper(W, H, (240, 221, 170), 5, 3.2); a = np.asarray(im, 'f4'); yy, xx = np.mgrid[0:H, 0:W]; e = np.minimum(np.minimum(xx, W-xx), np.minimum(yy, H-yy)); a *= (1-.16*np.exp(-e/70.))[..., None]*np.array([1, 1, 1]); a[..., 2] *= 1-.10*np.exp(-e/110.); im = Image.fromarray(a.clip(0, 255).astype('u1'))
    big = im.resize((W*2, H*2), 3); _kuh(ImageDraw.Draw(big), 2, 330, 560, 19.5, 15, (44, 42, 52)); im = big.resize((W, H), 1); G.handwrite(im, (700, 28), 'Muh!', 'gochi', 215, (150, 40, 36), None, 1., 4); return png(im, 'kuh')
def milch_kuh():
    im = Image.open(lena('Milch ist leer.', 'gelb', 6)).convert('RGB'); W, H = im.size; big = im.resize((W*2, H*2), 3); _kuh(ImageDraw.Draw(big), 2, W*1.08, H*1.50, 6.2, 5.5, BL, 5); return png(big.resize((W, H), 1), 'milch_kuh')
def blatt(S, img, x, z, w, dreh=0., lage=0, curl=.003, magnet=None, seed=1, mx=0.):
    """sheet on the door; lage = how many sheets lie below it"""
    sz = Q.groesse(img, w); o = p.papier(img, sz, curl=curl, wave=.0008, corner=.004, seed=seed); g = tuple(o['mitte']); y = Y0-.0012-.0016*lage
    o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(dreh), 4, 'Y') @ Matrix.Translation((0, 0, -g[2])); bpy.context.view_layer.update()
    if magnet: mag(S, *(Matrix.Translation((x, 0, z)) @ Matrix.Rotation(math.radians(dreh), 4, 'Y') @ Vector((mx, y-.0012, sz[1]/2-.011)))[:], magnet)
    return o
def mag(S, x, y, z, f, r=.0085):
    b = MB(1); b.lathe([(0, 0), (r*.96, 0), (r, .0008), (r, .0044), (r*.93, .0056), (r*.6, .0062), (0, .0064)], (0, 0, 0), pbr('mag'+f, f, .28, coat=.5, var=.03), 48); o = b.obj('magnet', S.col); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(90), 4, 'X'); bpy.context.view_layer.update(); return o
def tuer(S):
    m = pbr('kuehl', '#d9dcda', .30, coat=.35, var=.03, bump=.05, bscale=500); b = MB(1); b.box((.05, Y0+.032, -.10), (.62, .064, 1.25), m, bevel=.012); st = p.steel(); b.obj('tuer', S.col)
    b = MB(1); b.box((-.225, Y0-.040, .06), (.020, .012, .42), st, bevel=.005); [b.box((-.225, Y0-.018, .06+s*.18), (.014, .036, .014), st, bevel=.003) for s in (-1, 1)]; b.obj('griff', S.col)
def board(S, *was, cow=True):
    """the door; was = which of the changing notes hang there"""
    tuer(S)
    if cow: blatt(S, kuh_bild(), 0, 0, .112, 2.5, 0, magnet='#c23b30', seed=3, mx=-.046)
    blatt(S, graphic('zettel', text='Brot\nKäse\nReis\nNudeln', farbe='weiss', font='hand7', tinte=BL, seed=9, size=190), .078, -.088, .088, 3, 1, magnet='#e0a92c', seed=4)
    blatt(S, graphic('zettel', text='Müll: Do', farbe='rosa', font='gochi', tinte=SW, seed=12, size=230), -.076, -.082, .080, -4, 1, seed=5)
    N = dict(milch=(lambda: lena('Milch ist leer.', 'gelb', 1), -.056, .165, -3), kauf=(lambda: karim('Dann kauf welche.', 'blau', 2), .048, .158, 2.5), kaffee=(lambda: lena('Dein Kaffee ist kalt.', 'gruen', 3), -.111, .012, 2), duauch=(lambda: karim('Du auch.', 'rosa', 4), .008, .010, -4), danke=(lambda: lena('Die Kuh sagt danke.', 'gruen', 7), .101, .004, -3), milch_kuh=(milch_kuh, -.056, .165, -3))
    for i, n in enumerate(was): f, x, z, dr = N[n]; blatt(S, f(), x, z, .088, dr, 2 if n != 'duauch' else 3, curl=.005, magnet='#2c5fa8' if n == 'duauch' else None, seed=10+i, mx=.0)
KALT = ('milch', 'kauf', 'kaffee')
def cam(S, x, z, w, yaw=-7, pitch=2, blur=.05): S.exp += -.10; Q.kam(S, (x, Y0-.004, z), w, pitch, yaw, 85, blur)
def front(S, d): board(S, *KALT, 'duauch'); cam(S, -.012, .012, .325)
def milch(S, d): board(S, 'milch', cow=False); cam(S, -.054, .152, .118, -8)
def kauf(S, d): board(S, *KALT[:2], cow=False); cam(S, .044, .145, .122, 6)
def kaffee(S, d): board(S, *KALT, cow=False); cam(S, -.106, -.002, .124, 5)
def duauch(S, d): board(S, *KALT, 'duauch'); cam(S, .004, -.016, .150, 7)
def kuh(S, d): board(S, *KALT); cam(S, .0, -.020, .165, -4)
def kuh_weit(S, d): board(S, *KALT, 'danke'); cam(S, -.004, .016, .325, 8)
def danke(S, d): board(S, *KALT, 'danke'); cam(S, .074, -.020, .165, 7)
def milch_neu(S, d): board(S, 'milch_kuh', 'danke'); cam(S, -.052, .148, .124, -8)
def flasche(S, d):
    """milk carton on the worktop, sticky note on its front"""
    o = Q.ding('milch', 0, .03, 0, yaw=-8); I._deko(S, .22, .2); img = karim('Für die Kuh.', 'gelb', 6); Q.blatt(S, img, .080, {}, yaw=5, deko=False, kamera=False, x=.004, y=-.075, curl=.0015, wave=.0006); Q.kam(S, (.004, -.030, .030), .205, 47, 0, 85, .08)
def boden(S, d):
    """floor boards, foot of the fridge behind, the pink note with its magnet"""
    b = MB(1); b.box((0, .30, .012), (1.2, .30, .10), pbr('sockel', '#1c1d1f', .5), bevel=.002); b.box((0, .27, .36), (1.2, .30, .60), pbr('kuehl', '#d9dcda', .30, coat=.35, var=.03), bevel=.012); b.obj('fuss', S.col)
    b = MB(2); k = pbr('fuge', '#1a0f08', .9); [b.box((0, y, .0001), (1.4, .0016, .0003), k) for y in (-.215, -.085, .075)]; b.box((.085, -.150, .0001), (.0016, .13, .0003), k); b.obj('fugen', S.col)
    Q.blatt(S, karim('Du auch.', 'rosa', 4), .088, {}, yaw=14, deko=False, kamera=False, x=0, y=.005, curl=.005, wave=.001); o = mag(S, .058, -.052, 0, '#2c5fa8'); o.matrix_world = Matrix.Translation((.060, -.050, .0004)); bpy.context.view_layer.update(); Q.kam(S, (0, -.004, .004), .205, 48, 0, 85, .10)
EIGEN = dict(front=front, milch=milch, kauf=kauf, kaffee=kaffee, duauch=duauch, kuh=kuh, kuh_weit=kuh_weit, danke=danke, milch_neu=milch_neu, flasche=flasche, boden=boden)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json'))
    for s in e['shots']:
        if s['type'] != 'insert' or (A and s['id'] not in A): continue
        t = time.time(); k = s['insert']['data']['eigen']; Q.R[f"{SL}/{s['id']}"] = EIGEN[k]
        try: inserts.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out') or R+'/inserts'}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 28))); print('OK', s['id'], round(time.time()-t), 's', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
