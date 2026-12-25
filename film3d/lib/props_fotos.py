"""Renders the small 'photographs' used on phone screens and glued on shopping lists -> assets/props/fotos/*.jpg.   python3 lib/props_fotos.py [name ..]"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, cv2
from mathutils import Vector
import common, props as p, props_insert as I, props_texte as X, props_gfx as G
from props import MB, pbr, texmat, lathe, slab, plane_img, imgmat, rx, ry, rz
from world import srgb, kelvin
def _fertig(name, w, h, exp, spp=48):
    t = f'/tmp/_foto_{os.getpid()}.png'; c = bpy.context.scene.cycles; c.max_bounces = 6; I._render(t, w, h, spp, exp); im = cv2.imread(t); os.remove(t); os.makedirs(X.FOTO, exist_ok=True); cv2.imwrite(os.path.join(X.FOTO, name+'.jpg'), im, [1, 90]); print(name, flush=True)
def _himmel(col, k):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = srgb(col); w.node_tree.nodes['Background'].inputs[1].default_value = k
black_ = lambda: pbr('dunkel_innen', '#15110d', .9)
def schuppen():
    """old narrow garden shed, dark wood, crooked door, watering can, two folding chairs"""
    common.reset(); p._mc.clear(); _himmel('#d8e0e6', 1.5); b = MB(3); g = np.random.default_rng(3); wd = [texmat(f'brett{i}', 'PaintedWood009C_1K-JPG_Color.jpg', 'PaintedWood009C_1K-JPG_NormalGL.jpg', 1.1, c, (.7, .9), 1., .25, 1.) for i, c in enumerate(('#4a382a', '#3d2f25', '#56432f'))]; W, H, D = 2.1, 2.05, 2.2
    for i in range(14): x = -W/2+(i+.5)*W/14; h = H+.55*(1-abs(x)/(W/2)); b.box((x, 0, h/2), (W/14-.008, .03, h), wd[g.integers(3)], rot=ry(g.normal(0, .35)), bevel=.004)
    for s in (-1, 1):
        for i in range(14): b.box((s*W/2, .08+(i+.5)*D/14, H/2), (.03, D/14-.008, H), wd[g.integers(3)], bevel=.004)
        b.box((s*W/4*1.08, D/2-.1, H+.26), (W/2*1.27, D+.5, .05), pbr('dachpappe', '#3a3c3a', .9, bump=1., bscale=60), rot=ry(s*27.5), bevel=.01)
    b.box((0, .06, 1.0), (W-.04, .03, 2.0), black_(), bevel=.002); b.raw(np.array([(-W/2, .05, H-.05), (W/2, .05, H-.05), (0, .05, H+.52)]), [[0, 1, 2]], black_(), np.zeros((3, 2)))
    for i in range(6): b.box((-.38+(i+.5)*.76/6, -.045, .93), (.76/6-.006, .025, 1.80), wd[2 if i % 2 else 0], rot=ry(2.6), bevel=.004)
    for z in (.45, 1.45): b.box((0, -.066, z), (.74, .022, .10), wd[1], rot=ry(2.6), bevel=.004)
    b.box((.29, -.08, .98), (.03, .03, .13), pbr('rost', '#6a3d22', .7, .6)); b.box((.72, -.03, 1.35), (.36, .03, .40), pbr('fensterdunkel', '#1b2024', .08, coat=.5), bevel=.003)
    for q in ((.72, 1.56, .44, .04), (.72, 1.14, .44, .04), (.52, 1.35, .04, .44), (.92, 1.35, .04, .44), (.72, 1.35, .025, .42)): b.box((q[0], -.05, q[1]), (q[2], .03, q[3]), wd[1], bevel=.003)
    m = pbr('giesskanne', '#7c8a86', .35, .8, var=.3); lathe(b, [(0, 0), (.13, 0), (.14, .02), (.13, .26), (.12, .27), (0, .27)], (-1.42, -.35, 0), m); b.tube([(-1.30, -.38, .06), (-1.14, -.42, .18), (-1.02, -.45, .33)], [.028, .022, .018], m, 16); t = np.linspace(-.2, math.pi+.2, 20); b.tube(np.c_[-1.42+.11*np.cos(t), np.full(20, -.35), .24+.17*np.sin(t)], .011, m, 10)
    for x, yw in ((1.45, -18), (1.95, 14)):
        R = rz(yw); f = lambda *v: R @ np.array(v, float)+(x, -.45, 0); cl = wd[2]; [b.box(f(s*.19, 0, .42), (.03, .02, .95), cl, rot=R @ rx(20), bevel=.003) for s in (-1, 1)]; [b.box(f(s*.16, 0, .24), (.03, .02, .60), cl, rot=R @ rx(-42), bevel=.003) for s in (-1, 1)]; [b.box(f(0, -.18+i*.065, .45), (.38, .05, .015), cl, rot=R, bevel=.003) for i in range(6)]; [b.box(f(0, .13+i*.03, .62+i*.09), (.38, .015, .06), cl, rot=R @ rx(-18), bevel=.003) for i in range(3)]
    X_, Y = np.meshgrid(np.linspace(-9, 9, 120), np.linspace(-5, 12, 120), indexing='ij'); b.grid(np.stack([X_, Y, .05*np.sin(X_*1.3)*np.cos(Y*1.1)-.03], -1), pbr('erde', '#40502a', .95, var=.5, bump=1., bscale=30), None, True); b.obj('schuppen', p._col())
    n = 60000; P = np.c_[g.uniform(-5, 5, n), g.uniform(-4.2, 6, n)]; P = P[~((abs(P[:, 0]) < W/2+.03) & (P[:, 1] > -.03) & (P[:, 1] < D))]; k = len(P); a = g.random(k)*6.28; h = g.uniform(.05, .17, k); lean = g.normal(0, .06, (k, 2)); V = np.stack([np.c_[P+.006*np.c_[np.cos(a), np.sin(a)], np.full(k, -.03)], np.c_[P-.006*np.c_[np.cos(a), np.sin(a)], np.full(k, -.03)], np.c_[P+lean, h]], 1).reshape(-1, 3); q = MB(1); mats = [pbr(f'gras{i}', c, .6, var=.3) for i, c in enumerate(('#5f7f35', '#4c6e2b', '#7f9446'))]
    for i in range(3): ix = np.arange(k)[i::3]; q.raw(V.reshape(-1, 3, 3)[ix].reshape(-1, 3), [[3*j, 3*j+1, 3*j+2] for j in range(len(ix))], mats[i], np.zeros((len(ix)*3, 2)))
    q.quad([(-9, 4.8, 0), (9, 4.8, 0), (9, 4.8, 3.3), (-9, 4.8, 3.3)], pbr('heckendunkel', '#1c2a14', .95, bump=1., bscale=20))
    lm = [p.leafmat('hecke', '#3e5f2a', '#6a8a48'), p.leafmat('hecke2', '#55773a', '#7f9d58')]
    for i in range(9000): a = g.random(3); q.quad([tuple(np.array((-6+12*a[0], 3.0+1.6*a[1]-.6*math.sin(a[2]*3), 3.6*a[2]))+d) for d in g.normal(0, .06, (4, 3))], lm[i % 2])
    q.obj('gruen', p._col()); common.camera((-.55, -7.4, 1.5), (.12, 0, 1.12), 50, 8); _fertig('schuppen', 900, 1200, .75)
def hauswand():
    """view through a kitchen window onto a plain grey wall"""
    common.reset(); p._mc.clear(); _himmel('#cfd8de', 1.1); b = MB(1); b.quad([(-6, 3, -5), (6, 3, -5), (6, 3, 7), (-6, 3, 7)], texmat('grauputz', 'plaster_grey_04_diff_1k.jpg', 'plaster_grey_04_nor_gl_1k.jpg', 2.4, '#a9acae', (.8, .95), .8, 0., 1.15)); w = pbr('fensterlack', '#eceae4', .35, coat=.3, bump=.05)
    for c, s in (((-.62, 0, 0), (.09, .09, 1.9)), ((.62, 0, 0), (.09, .09, 1.9)), ((0, 0, .90), (1.33, .092, .09)), ((0, 0, -.80), (1.33, .092, .10)), ((.0, 0, .0), (.07, .08, 1.7))): b.box(c, s, w, bevel=.008)
    b.box((0, -.15, -.88), (1.8, .32, .04), w, bevel=.01); b.box((.04, -.07, -.05), (.022, .03, .11), p.steel(), bevel=.004); iw = pbr('innenwand', '#d9d2c2', .9, bump=.2)
    for c, s in (((-1.39, .03, 0), (1.5, .1, 5)), ((1.39, .03, 0), (1.5, .1, 5)), ((0, .03, 1.91), (1.28, .1, 2.0)), ((0, .03, -1.82), (1.28, .1, 2.0))): b.box(c, s, iw)
    lathe(b, [(0, 0), (.06, 0), (.075, .12), (.07, .125), (0, .11)], (-.40, -.16, -.86), pbr('topf', '#a8583a', .7)); b.obj('fenster', p._col()); o = p.make('pflanze', seed=5, h=.20); o.location = (.40, -.17, -.86); common.camera((.10, -2.5, .12), (0, 0, .0), 38, 8); _fertig('hauswand', 900, 1200, .55)
def hotelbett():
    common.reset(); p._mc.clear(); _himmel('#6a5544', .30); b = MB(2); wa = pbr('hotelwand', '#6d5a4c', .85, bump=.15); b.quad([(-3, 1.1, 0), (3, 1.1, 0), (3, 1.1, 3), (-3, 1.1, 3)], wa); b.quad([(-3, -4, 0), (3, -4, 0), (3, 1.1, 0), (-3, 1.1, 0)], pbr('teppich', '#4a3a34', .95, bump=.8)); lin = texmat('laken', 'Fabric031_1K-JPG_Color.jpg', 'Fabric031_1K-JPG_NormalGL.jpg', .25, '#f2efe8', (.8, .95), .25, 0., 2.0, .5); b.box((0, 1.04, .62), (2.0, .08, 1.15), p.wood('nuss'), bevel=.02); b.box((0, 0, .15), (1.84, 2.05, .26), p.wood('nuss'), bevel=.02); b.box((0, 0, .40), (1.80, 2.0, .26), lin, bevel=.05)
    u, v = np.meshgrid(np.linspace(-1, 1, 150), np.linspace(-1, 1, 150), indexing='ij'); N = p.noise2(u.shape, 30, 4); N2 = p.noise2(u.shape, 12, 5); ed = np.clip((np.abs(u)-.90)/.10, 0, 1)**2; ev = np.clip((-v-.92)/.08, 0, 1)**2
    b.grid(np.stack([u*.96, -.28+v*.80, .575+.022*N+.010*N2-ed*.30-ev*.30], -1), lin, np.stack([u, v], -1), True); a = np.linspace(-1, 1, 60); U, V = np.meshgrid(a, a, indexing='ij')
    for x in (-.46, .46):
        for s in (1, -1): q = np.clip(1-np.abs(U)**3.2, 0, 1)**.5*np.clip(1-np.abs(V)**3.2, 0, 1)**.5; M = p.noise2(U.shape, 16, int(x*9+20)); P_ = np.stack([U*.36*(1-.06*V**2), V*.24*(1-.05*U**2), s*q*(.095+.018*M)], -1) @ rx(24).T; b.grid(P_+(x, .64, .68), lin, np.stack([U*.4, V*.3], -1), True, flip=s < 0)
    b.box((1.30, .82, .27), (.48, .42, .54), p.wood('nuss'), bevel=.01); lathe(b, [(0, 0), (.075, 0), (.08, .015), (.03, .04), (.022, .22), (.02, .30), (0, .30)], (1.30, .82, .54), p.brass()); sh = bpy.data.materials.new('schirm'); sh.use_nodes = True; bs = sh.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = srgb('#e9d9b8'); bs.inputs['Emission Color'].default_value = kelvin(2700)+(1,) if len(kelvin(2700)) == 3 else kelvin(2700); bs.inputs['Emission Strength'].default_value = 5; lathe(b, [(.10, .56), (.15, .30)], (1.30, .82, .54), sh, 64, 0); b.obj('zimmer', p._col())
    l = bpy.data.lights.new('l', 'POINT'); l.energy = 75; l.color = kelvin(4300)[:3]; l.shadow_soft_size = .12; o = bpy.data.objects.new('l', l); o.location = (1.22, .60, 1.25); p._col().objects.link(o); common.area((-1.5, -2.5, 2.4), (0, 0, .5), 1.8, 150, kelvin(5200)); common.camera((-.55, -3.6, 1.62), (.22, .25, .62), 36, 8); _fertig('hotelbett', 1000, 1000, .55, 64)
def _studio(): common.reset(); p._mc.clear(); _himmel('#ffffff', .55); b = MB(1); b.box((0, 0, -.05), (6, 6, .1), pbr('weiss', '#7f9a94', .7, var=0)); b.obj('boden', p._col()); common.area((-.7, -.6, .9), (0, 0, .08), .5, 9, kelvin(5600))
def _pack(name, text, w, h, d, papier=True, farbe='#efeade', band='#8a5a2c'):
    """flour bag / carton with a plain label"""
    b = MB(4); m = pbr('pack'+name, farbe, .75 if papier else .5, bump=.4, bscale=300, var=.06); im = X._druck('etikett_'+name, lambda: _etikett(text, w/h*.9, band))
    if papier:
        n = 40; t = np.linspace(-1, 1, n); u, z = np.meshgrid(t, np.linspace(0, 1, n), indexing='ij'); N = p.noise2(u.shape, 10, 4)
        for q, sg in ((0, -1), (90, -1), (180, -1), (270, -1)): W_, D_ = (w, d) if q % 180 == 0 else (d, w); b.grid(np.stack([u*W_/2, np.full_like(u, -D_/2)-.006*np.sin(z*math.pi)*(1-u**2)-.0022*N*(1-u**2), z*h], -1) @ rz(q).T, imgmat(im) if q == 0 else m, np.stack([u*.5+.5, z], -1), True)
        b.box((0, 0, h+.004), (w*.98, d*.98, .010), m, bevel=.004); b.box((0, 0, h+.013), (w*.95, d*.35, .012), m, bevel=.003)
    else: b.box((0, 0, h/2), (w, d, h), m, bevel=.002); plane_img(b, w*.98, h*.98, .002, imgmat(im, 'karte'), (0, -d/2-.0003, h/2))
    return b
def _etikett(text, asp, band):
    H = 1400; W = int(H*asp); im = G.paper(W, H, (240, 236, 224), 3, .6); d = G.ImageDraw.Draw(im); d.rectangle([0, int(H*.30), W, int(H*.62)], fill=G.hexc(band)); s, ls = X.block(text, 'inter9', W*.90, H*.28, 420, 1.1)
    for i, l in enumerate(ls): X.T(d, W/2, H*.46+(i-(len(ls)-1)/2)*s*1.1, l, X.F('inter9', s), (255, 252, 244), 'mm')
    return im
def mehl(): _studio(); _pack('mehl', 'MEHL', .105, .17, .07).obj('mehl', p._col()); common.camera((-.18, -.75, .30), (0, 0, .092), 118, 14); _fertig('mehl', 640, 700, .45, 32)
def puderzucker(): _studio(); _pack('puder', 'PUDER-\nZUCKER', .085, .125, .055, band='#5c7f9c').obj('puder', p._col()); common.camera((-.18, -.75, .28), (0, 0, .066), 150, 14); _fertig('puderzucker', 640, 700, .45, 32)
def salz(): _studio(); _pack('salz', 'KOCH-\nSALZ', .085, .15, .05, False, band='#27598c').obj('salz', p._col()); common.camera((-.18, -.75, .28), (0, 0, .076), 136, 14); _fertig('salz', 640, 700, .45, 32)
def eier():
    _studio(); b = MB(3); m = pbr('eierkarton', '#8d8578', .95, bump=1., bscale=200, var=.12); b.box((0, 0, .022), (.25, .105, .044), m, bevel=.012); b.box((0, .085, .075), (.25, .012, .10), m, rot=rx(-14), bevel=.006)
    for i in range(5):
        for j in range(2): p.sph(b, (-.096+i*.048, -.024+j*.048, .052), .0205, pbr('ei'+str((i+j) % 2), ('#d9a77c', '#e6c3a0')[(i+j) % 2], .45, var=.05, sss=.2), 28, 18, sq=(1, 1, 1.25))
    b.obj('eier', p._col()); common.camera((-.12, -.62, .46), (0, .01, .045), 88, 13); _fertig('eier', 700, 640, .45, 32)
def mehlglas():
    import props_dinge as Q; common.reset(); p._mc.clear(); S = I.Stage.__new__(I.Stage); S.wandfarbe = None; S.o = {}; S.z = 1; I.Stage.__init__(S, 'tag', 'kueche'); o = p.lay(Q.vorratsglas('MEHL'), 0, 0, flat=False); S.cam((0, 0, .080), .185, 14, -8, 85, .12, aspect=(640, 700)); _fertig('mehlglas', 640, 700, 1.0, 32)
if __name__ == '__main__':
    for n in sys.argv[1:] or ('schuppen', 'hauswand', 'hotelbett', 'mehl', 'puderzucker', 'salz', 'eier', 'mehlglas'): globals()[n]()
