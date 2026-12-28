"""Crooked, self-made picture frames (episode der-haesslichste-rahmen; free for others).
rahmen_krumm(wer='ruth'|'viktor'): four badly sawn slats, one too short, glue blobs, a crayon drawing on cardboard, pencil note on the back.
Origin = centre of the back (wall plane y = 0), front faces -Y; about .37 x .47 m."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from PIL import Image, ImageDraw, ImageFilter
import props as p, props_gfx as G
from props import MB, pbr, imgmat, slab, sheet, done, ry, rx, rz, sph
C = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'cache', 'gfx')
# name: (cx, cz, length, degrees, width, y layer, wood); right slat = the short one
LEISTEN = dict(
    ruth=[(-.156, .000, .474, 1.6, .044, 0, 'hell'), (.157, .030, .392, -2.4, .043, 0, 'eiche'), (.002, .212, .386, -2.6, .046, 1, 'hell'), (.006, -.213, .392, 1.9, .045, 1, 'hell')],
    viktor=[(-.158, .008, .455, -4.2, .044, 0, 'eiche'), (.150, .050, .350, 5.0, .040, 0, 'nuss'), (-.012, .210, .420, 4.6, .046, 1, 'hell'), (.012, -.212, .372, -5.2, .050, 1, 'eiche')])
BILD = (.292, .392)
def _krakel(im, pts, col, w, g, n=3):
    """wax crayon line: several jittered passes"""
    d = ImageDraw.Draw(im)
    for _ in range(n):
        q = []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            k = max(2, int(math.hypot(x1-x0, y1-y0)/22)); q += [(x0+(x1-x0)*t+g.normal(0, w*.16), y0+(y1-y0)*t+g.normal(0, w*.16)) for t in np.linspace(0, 1, k)]
        d.line(q, fill=col, width=max(2, int(w*g.uniform(.55, .9))), joint='curve')
def _fuell(im, poly, col, g, w=15, ab=15, a=None):
    """hatching inside a polygon, like a child does it"""
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); m = m.filter(ImageFilter.MaxFilter(7)); L = Image.new('RGBA', im.size, (0, 0, 0, 0)); X = np.array(poly, float); c = X.mean(0); r = np.abs(X-c).max()*1.5; a = math.radians(g.uniform(25, 60) if a is None else a); u = np.array((math.cos(a), math.sin(a))); v = np.array((-u[1], u[0]))
    for k in np.arange(-r, r, ab): _krakel(L, [tuple(c+u*-r+v*(k+g.normal(0, 3))), tuple(c+u*r+v*(k+g.normal(0, 5)))], col, w, g, 1)
    im.paste(L, (0, 0), Image.fromarray(np.minimum(np.array(m), np.array(L)[..., 3])))
def _kreis(x, y, r, s=1., n=26): return [(x+r*math.cos(t), y+r*s*math.sin(t)) for t in np.linspace(0, 2*math.pi, n)]
def _mensch(im, g, x, y, h, haar, pulli, hose, haut=(243, 200, 168), lang=False, krawatte=None, froh=True):
    """child's figure, feet at y"""
    r = h*.155; ky = y-h+r; S = (58, 46, 44)
    if lang: _fuell(im, [(x-r*1.25, ky-r*.7), (x-r*.5, ky-r*1.35), (x+r*.5, ky-r*1.35), (x+r*1.25, ky-r*.7), (x+r*1.35, ky+r*1.0), (x-r*1.35, ky+r*1.0)], haar, g, 13, 11)
    b = [(x-h*.13, ky+r*1.05), (x+h*.13, ky+r*1.05), (x+h*.17, y-h*.30), (x-h*.17, y-h*.30)]; ImageDraw.Draw(im).polygon(b, fill=(247, 243, 234)); _fuell(im, b, pulli, g, 15, 12); _krakel(im, b+b[:1], tuple(int(q*.7) for q in pulli), 9, g)
    for s in (-1, 1): _krakel(im, [(x+s*h*.075, y-h*.29), (x+s*h*.085, y-8)], hose, 30, g, 4); _krakel(im, [(x+s*h*.085, y), (x+s*h*.15, y+2)], S, 16, g); _krakel(im, [(x+s*h*.13, ky+r*1.3), (x+s*h*.27, y-h*.38)], pulli, 20, g, 4); _krakel(im, _kreis(x+s*h*.28, y-h*.365, 11), haut, 12, g)
    ImageDraw.Draw(im).polygon(_kreis(x, ky, r), fill=(250, 226, 204)); _fuell(im, _kreis(x, ky, r), haut, g, 12, 12); _krakel(im, _kreis(x, ky, r), S, 7, g, 2)
    if not lang: _fuell(im, [(x-r*1.02, ky-r*.35), (x-r*.7, ky-r*1.15), (x, ky-r*1.35), (x+r*.7, ky-r*1.15), (x+r*1.02, ky-r*.35), (x, ky-r*.62)], haar, g, 13, 10)
    else: _fuell(im, [(x-r*1.02, ky-r*.45), (x-r*.7, ky-r*1.15), (x, ky-r*1.35), (x+r*.7, ky-r*1.15), (x+r*1.02, ky-r*.45), (x, ky-r*.75)], haar, g, 13, 10)
    for s in (-1, 1): ImageDraw.Draw(im).ellipse([x+s*r*.36-8, ky-r*.12-9, x+s*r*.36+8, ky-r*.12+9], fill=S)
    k = 1 if froh else -.6; _krakel(im, [(x+r*.5*math.cos(t), ky+r*.32+k*r*.30*math.sin(t)) for t in np.linspace(.15, math.pi-.15, 9)], (196, 58, 50), 9, g, 2)
    if krawatte: _fuell(im, [(x-9, ky+r*1.05), (x+9, ky+r*1.05), (x+22, ky+r*2.3), (x, ky+r*2.75), (x-22, ky+r*2.3)], krawatte, g, 11, 8)
def _korn(im, seed):
    """paper shows through the wax"""
    a = np.asarray(im, 'f4'); g = np.random.default_rng(seed); h, w = a.shape[:2]; n = np.asarray(Image.fromarray((g.random((h//2, w//2))*255).astype('u1')).resize((w, h), 3), 'f4')/255; k = np.clip((n-.62)*5, 0, 1)[..., None]*.5; return Image.fromarray((a*(1-k)+np.array((246, 242, 232))*k).clip(0, 255).astype('u1'))
def zeichnung(wer='ruth'):
    fn = os.path.join(C, f'kinderbild_{wer}.png'); os.makedirs(C, exist_ok=True)
    if os.path.exists(fn): return fn
    W, H = 1050, 1410; im = Image.new('RGB', (W, H), (246, 242, 232)); g = np.random.default_rng(4 if wer == 'ruth' else 9)
    if wer == 'ruth':
        _fuell(im, _kreis(850, 230, 95), (244, 190, 40), g, 16, 12); [_krakel(im, [(850+120*math.cos(t), 230+120*math.sin(t)), (850+185*math.cos(t), 230+185*math.sin(t))], (244, 176, 40), 15, g) for t in np.linspace(0, 6.28, 10)[:-1]]
        for x, y in ((250, 260), (520, 190)): _krakel(im, [(x-80, y-20), (x-40, y-50), (x, y), (x+40, y-50), (x+80, y-20)], (70, 80, 110), 11, g)
        [_krakel(im, [(x, 1215+g.normal(0, 8)), (x+g.normal(0, 14), 1150+g.normal(0, 16))], (92, 150, 66), 15, g) for x in range(30, W, 26)]; _fuell(im, [(0, 1215), (W, 1205), (W, 1330), (0, 1330)], (110, 166, 78), g, 20, 17, 4)
        _mensch(im, g, 370, 1200, 800, (150, 150, 158), (62, 122, 108), (70, 70, 92), lang=True); _mensch(im, g, 720, 1205, 560, (74, 48, 34), (198, 82, 52), (60, 84, 140))
        _krakel(im, [(570, 1000), (586, 984), (604, 1000)], (243, 200, 168), 16, g)
    else:
        _fuell(im, [(0, 1190), (W, 1200), (W, 1330), (0, 1330)], (176, 140, 98), g, 20, 17, 3); _mensch(im, g, 520, 1190, 900, (150, 150, 156), (52, 62, 92), (46, 50, 70), krawatte=(196, 48, 44))
        X = [(170, 420), (330, 405), (345, 610), (160, 600)]; _krakel(im, X+X[:1], (160, 104, 54), 24, g, 4); _krakel(im, [(700, 330), (780, 240), (880, 330)], (240, 180, 40), 14, g); _fuell(im, _kreis(860, 240, 74), (244, 190, 40), g, 15, 12)
    _korn(im, 3).save(fn); return fn
def rueckseite(wer='ruth'):
    """grey-brown card with the pencil note; the arrow points to the short slat (seen from behind it is on the left)"""
    fn = os.path.join(C, f'rahmen_rueck_{wer}.png'); os.makedirs(C, exist_ok=True); W, H = 1050, 1410; g = np.random.default_rng(7); a = np.full((H, W, 3), (172, 136, 96), 'f4'); a += g.normal(0, 5, (H, W, 1)); a += np.asarray(Image.fromarray((g.random((60, 44))*255).astype('u1')).resize((W, H), 3), 'f4')[..., None]*.05-6
    fl = g.random((H, W)) > .9992; a[fl] -= 50; im = Image.fromarray(a.clip(0, 255).astype('u1')); B = (52, 50, 54)
    if wer == 'ruth':
        for i, t in enumerate(('Kurze Seite:', 'gesägt', 'von Oma')): G.handwrite(im, (130 if i == 0 else 270, 300+i*200), t, 'kalam7', 158 if i == 0 else 190, B, None, seed=5+i)
        _krakel(im, [(235, 640), (150, 690), (60, 700)], B, 11, g, 2); _krakel(im, [(110, 655), (56, 700), (112, 742)], B, 11, g, 2); [G.handwrite(im, (270+x, 930+i*190+y), t, 'kind', 176, B, None, seed=9+i) for i, t in enumerate(('geleimt', 'von Emil')) for x, y in ((0, 0), (3, 2))]
    im.save(fn); return fn
def _leiste(b, cx, cz, L, grad, w, y, m, seed, d=.0135):
    """sawn slat, slightly uneven, rough ends"""
    g = np.random.default_rng(seed); n = 60; t = np.linspace(-L/2, L/2, n); r = .0022; pr = []
    for sx, sy in ((1, 1), (1, -1), (-1, -1), (-1, 1)):
        a0 = {(1, 1): 0, (1, -1): 270, (-1, -1): 180, (-1, 1): 90}[(sx, sy)]
        pr += [(sx*(w/2-r)+r*math.cos(math.radians(a0+(k if (sx, sy) != (1, -1) else k))), sy*(d/2-r)+r*math.sin(math.radians(a0+k))) for k in (90, 60, 30, 0)]
    pr = np.array(pr+pr[:1]); f = lambda A: sum(A*np.sin(t*g.uniform(8, 60)+g.random()*6) for _ in range(3))*.33; e, dw = f(.0016), 1+f(.05)
    P = np.stack([np.repeat((pr[:, 0]*1.)[None], n, 0)*dw[:, None]+e[:, None], np.broadcast_to(pr[:, 1], (n, len(pr))), np.repeat(t[:, None], len(pr), 1)], -1); sk = g.uniform(-.10, .10, 2); P[0, :, 2] += P[0, :, 0]*sk[0]+g.normal(0, .0005, len(pr)); P[-1, :, 2] += P[-1, :, 0]*sk[1]+g.normal(0, .0005, len(pr)); P[:, -1] = P[:, 0]
    l = np.r_[0, np.cumsum(np.hypot(*np.diff(pr, axis=0).T))]; uv = np.stack(np.broadcast_arrays(t[:, None]+seed*.37, l[None]+seed*.11), -1); R = ry(grad); o = np.array((cx, y, cz)); T = lambda Q: Q @ R.T+o
    b.grid(T(P), m, uv, True, flip=True); hirn = pbr('hirnholz', '#b98d5c', .85, bump=.6, bscale=900, var=.3)
    for q in (P[0, :-1][::-1], P[-1, :-1]): b.raw(T(q), [list(range(len(q)))], hirn, q[:, :2], False)
    return T
def _leim(b, K, m, voxel=.0011):
    """glue: spheres (x, y, z, r, squash) melted together"""
    h = MB(1); [sph(h, c[:3], c[3], m, 20, 14, .10, i, sq=(1, c[4], 1)) for i, c in enumerate(K)]; o = h.obj('leim_tmp', p._col()); q = o.modifiers.new('r', 'REMESH'); q.mode = 'VOXEL'; q.voxel_size = voxel; q = o.modifiers.new('s', 'SMOOTH'); q.iterations = 9; q.factor = .5
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); V = np.array([v.co[:] for v in me.vertices]); F = [list(f.vertices) for f in me.polygons]; e.to_mesh_clear(); bpy.data.objects.remove(o); b.raw(V, F, m, np.zeros((sum(map(len, F)), 2)), True)
def _perlen(g, x0, z0, x1, z1, y, n, r, tropf=0):
    K = [(x0+(x1-x0)*t+g.normal(0, r*.25), y, z0+(z1-z0)*t+g.normal(0, r*.25), r*g.uniform(.7, 1.25), .55) for t in np.linspace(0, 1, n)]
    for _ in range(tropf):
        x = g.uniform(min(x0, x1), max(x0, x1)); L = g.uniform(.012, .034); K += [(x+g.normal(0, .0004), y, min(z0, z1)-L*t, r*(.55-.20*t) if t < .9 else r*.62, .7) for t in np.linspace(0, 1, 11)]
    return K
def rahmen_krumm(wer='ruth', schief=3.2, **k):
    b = MB(3); g = np.random.default_rng(11 if wer == 'ruth' else 23); W, H = BILD; L = LEISTEN[wer]; D = .0135; y0 = -.0045-D/2; y1 = y0-D+.0006
    papp = pbr('pappkante', '#b4926a', .85); sl = lambda img, mat, y, rot=None, w=W, h=H: slab(b, w, h, .0012, .001, .0003, imgmat(img, 'papier'), papp, papp, c=(0, y, 0), rot=rot)
    slab(b, W, H, .0022, .001, .0004, papp, papp, papp, c=(0, -.0016, 0)); p.plane_img(b, W-.001, H-.001, .001, imgmat(rueckseite(wer), 'papier'), (0, -.0003, 0), rz(180)); sl(zeichnung(wer), None, -.0034, ry(-1.2 if wer == 'ruth' else 3.), W*.985, H*.985)
    for i, (cx, cz, l, a, w, s, ho) in enumerate(L): _leiste(b, cx, cz, l, a+(90 if s else 0), w, y1 if s else y0, p.wood(ho), i+(3 if wer == 'ruth' else 13))
    le = pbr('leim', '#d8b25e', .22, coat=.6, sss=.35, var=.10, bump=.25, bscale=300); f0, f1 = y0-D/2-.0002, y1-D/2-.0004; K = []; R = lambda i: L[i]
    # beads along the joints, blobs on the corners, strings over the gap at the short slat
    zt, zb = L[2][1], L[3][1]; xl, xr = L[0][0], L[1][0]; ze = L[1][1]-L[1][2]/2
    K += _perlen(g, xl-.018, zt-.024, xl+.022, zt-.025, f0, 9, .0052, 2)+_perlen(g, xl-.02, zb+.024, xl+.024, zb+.026, f0, 9, .0056, 0)+_perlen(g, xr-.022, zt-.026, xr+.018, zt-.027, f0, 9, .0056, 3)
    K += _perlen(g, xl-.004, zt+.010, xl+.010, zt-.006, f1, 5, .0062, 1)+_perlen(g, xr+.002, zt+.004, xr-.012, zt-.004, f1, 4, .0068, 1)+_perlen(g, xl-.01, zb+.004, xl+.006, zb-.004, f1, 4, .0070, 1)
    K += _perlen(g, xr-.020, ze+.001, xr+.018, ze+.001, y0-.002, 9, .0066, 0)+_perlen(g, xr-.022, zb+.022, xr+.020, zb+.024, y0-.004, 9, .0060, 0)
    for x in (-.013, -.002, .012): K += [(xr+x+.003*math.sin(t*3), y0-.003, ze+(zb+.022-ze)*t, .0024+.0030*abs(2*t-1)**2, .9) for t in np.linspace(0, 1, 16)]
    if wer == 'viktor': K += _perlen(g, -.05, zb+.026, .06, zb+.020, f0, 16, .0065, 0)+_perlen(g, .02, zt+.002, .055, zt+.004, f1, 6, .0085, 2)
    _leim(b, K, le)
    st = p.steel(); N = [(xl, zt), (xl+.006, zb), (xr+.004, zt+.003)]+([(xr, zb), (xl-.008, zt+.008)] if wer == 'viktor' else [])
    for i, (x, z) in enumerate(N):         # nails, one bent over
        c = np.array((x, f1, z)); b.lathe([(0, .0012), (.0024, .0010), (.0027, 0)], (0, 0, 0), st, 18) if False else sph(b, c+(0, .0002, 0), .0028, st, 18, 12, sq=(1, .35, 1))
        if i == 1: b.tube([c+(0, .002, 0), c+(.001, -.004, .001), c+(.006, -.0065, .003), c+(.013, -.005, .005)], .0011, st, 8)
    if wer == 'viktor': kr = pbr('kreppband', '#e2cf94', .75, bump=.7, bscale=700); sheet(b, .030, .095, kr, kr, wave=.0006, crumple=.0005, n=30, c=(xl+.002, f0-.0012, -.02), rot=ry(78), curl=.001)
    o = done(b, 'rahmen_krumm', (0, 0, 0)); o.data.transform(__import__('mathutils').Matrix.Rotation(math.radians(schief), 4, 'Y')); return o
def kranich(gross=.075, seed=1, **k):
    """clumsy origami crane; z = 0 is the table"""
    b = MB(1); s = gross; m = pbr('origami', '#c8473c', .72, bump=.35, bscale=1200, var=.05); m2 = pbr('origami_r', '#efe9dc', .75, bump=.3, bscale=1200, var=.03); P = dict(u=(.012, -.17, .0), w=(-.010, .21, .0), v=(0, -.30, .30), h=(0, .32, .32), g=(0, 0, .62), l=(-.16, 0, .30), r=(.17, .01, .28), kn=(.02, -.72, .78), ko=(.03, -.98, .62), sw=(-.03, .92, .86), fl=(-1.02, -.10, .56), fr=(.98, .14, .40), fl2=(-.55, .22, .70), fr2=(.56, -.12, .64))
    q = lambda *a: [np.array(P[i])*s*(1, 1, .92) for i in a]
    def tri(mm, *a, d=.0004):
        X = np.array(q(*a)); n = np.cross(X[1]-X[0], X[2]-X[0]); n = n/np.linalg.norm(n)*d; b.raw(X+n, [[0, 1, 2]], mm, [(0, 0), (1, 0), (0, 1)]); b.raw(X-n, [[2, 1, 0]], mm, [(0, 0), (1, 0), (0, 1)])
    for t in (('v', 'l', 'u'), ('v', 'u', 'r'), ('h', 'w', 'l'), ('h', 'r', 'w'), ('l', 'w', 'u'), ('r', 'u', 'w'), ('v', 'g', 'l'), ('v', 'r', 'g'), ('h', 'l', 'g'), ('h', 'g', 'r')): tri(m, *t)
    for t in (('v', 'kn', 'l'), ('v', 'r', 'kn'), ('kn', 'ko', 'v'), ('h', 'l', 'sw'), ('h', 'sw', 'r')): tri(m, *t)
    for t in (('l', 'g', 'fl2'), ('l', 'fl2', 'fl'), ('v', 'l', 'fl'), ('r', 'fr2', 'g'), ('r', 'fr', 'fr2'), ('h', 'fr', 'r')): tri(m if t[0] != 'l' else m2, *t)
    return done(b, 'kranich', (0, 0, 0))
