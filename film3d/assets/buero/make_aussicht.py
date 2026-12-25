"""renders the city view outside the office windows once: python3 make_aussicht.py tag|abend [width] [spp]  -> tex/aussicht_<zeit>.exr (equirect, +X = straight out of the window)"""
import sys, os, math; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', '..', 'lib'))
from common import *; import bpy, numpy as np, world as w
from mathutils import Matrix
Z = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 4096; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 40; day = Z == 'tag'
reset(); sc = bpy.context.scene; col = bpy.data.collections.new('C'); sc.collection.children.link(col); M = w.make_materials('day' if day else 'dusk'); M['timber'] = M['paint']('timber', w.srgb('#33241b'), chips=.7, rough=.65)
rng = np.random.default_rng(4); GROUND = 8.6
SP1 = [  # front row, seen across the street
 dict(floors=[3.8, 3.2, 3.1, 2.9], n=5, colour='#cfc6b4', shutter=None, hood=True, quoins=True, lit=.45, dormers=3, peel=.1),
 dict(floors=[3.6, 3.1, 3.0, 2.9], n=4, wall='brick', colour='#884433', tint=(.95, .85, .8), trim='white', lit=.5, peel=.1),
 dict(floors=[3.8, 3.3, 3.2, 3.0], n=6, colour='#d9d2c0', shutter=None, dent=True, hood=True, lit=.4, balcony=[(1, 1), (2, 1), (1, 4), (2, 4)], dormers=3, peel=.1),
 dict(floors=[3.5, 3.0, 2.9, 2.8], n=4, colour='#b9c0b6', shutter='#4a5a50', lit=.5, dormers=2, peel=.1),
 dict(floors=[3.7, 3.2, 3.1, 2.9], n=5, colour='#c9ad88', shutter=None, quoins=True, lit=.55, hood=True, dormers=2, peel=.1),
 dict(floors=[3.6, 3.1, 3.0], n=4, colour='#d8d5cc', shutter='#6d3f30', lit=.4, dormers=2, peel=.1),
 dict(floors=[3.8, 3.2, 3.1, 2.9], n=5, wall='brick', colour='#777777', tint=(.8, .76, .74), trim='stone', lit=.45, peel=.1)]
y = 82.0; X = 24.0
for i, s in enumerate((SP1*3)[2:16]): s = dict(s); s['n'] += (i*3) % 2; L = s['n']*2.35+.8; w.building(col, M, f'F{i}', (X, y), (X, y-L), s, 700+i); y -= L
# modern office block and further roofs behind the first row
def block(x, y0, y1, h, seed, tone):
    b = w.MB(seed); g = np.random.default_rng(seed); wm = w.mat_simple(f'blk{seed}', w.srgb(tone), .7); gl, n = w.new_mat(f'gl{seed}'); w.finish(n, w.P(n, Base_Color=(.05, .07, .08, 1), Roughness=.04, Metallic=.6))
    lt, n = w.new_mat(f'lt{seed}'); w.finish(n, w.P(n, Base_Color=(.1, .1, .1, 1), Emission_Color=w.srgb('#ffe2b4'), Emission_Strength=.15 if day else 1.4))
    b.bb(x, x+12, y0, y1, 0, h, wm, bevel=.02); n_ = int((y1-y0)/1.5); fl = int(h/3.3)
    for f in range(1, fl):
        for k in range(n_):
            c = y0+(k+.5)*(y1-y0)/n_; z = f*3.3+1.9; b.box((x+.0, c, z), (.1, 1.18, 1.9), lt if g.random() < .3 else gl, bevel=.01); b.box((x-.03, c+.62, z), (.12, .07, 2.0), wm, bevel=.01); b.box((x-.06, c, z-1.0), (.2, 1.3, .06), wm, bevel=.01)
    b.bb(x+3, x+6, y0+2, y0+6, h, h+2.2, wm, bevel=.03); b.tube([(x+5, y1-3, h), (x+5, y1-3, h+4)], .04, wm); b.obj(f'block{seed}', col)
block(44, -40, -18, 30, 1, '#b9bbb8'); block(48, 20, 46, 33, 2, '#8f8a82'); block(56, -9, 7, 31, 3, '#c9c3b4'); block(40, 60, 90, 28, 4, '#a9a59c'); block(38, -90, -62, 27, 5, '#c4bfb2')
b = w.MB(9); tile = w.mat_simple('roofs', w.srgb('#6b3d2e'), .8); wl = w.mat_simple('w2', w.srgb('#c9c0ae'), .85)
for k in range(14):
    x = 40+rng.uniform(0, 30); q = rng.uniform(-90, 90); h = rng.uniform(13, 18); d, l = rng.uniform(8, 11), rng.uniform(9, 16); b.bb(x, x+d, q, q+l, 0, h, wl); P = [(x-.4, q, h), (x-.4, q+l, h), (x+d/2, q+l, h+d*.45), (x+d/2, q, h+d*.45)]; b.quad(P[::-1], tile); b.bb(x+d/2-1.2, x+d/2-.6, q+2, q+2.8, h+2, h+d*.45+1, wl)
b.bb(-100, 200, -200, 200, -.3, 0, M['stone'] if 'stone' in M else wl); b.obj('roofs', col)
# trees along the street: crowns just reach the window line
lc = bpy.data.collections.new('leaf'); lm, n = w.new_mat('leaf'); c = n.mix(n('ShaderNodeObjectInfo').outputs['Random'], w.srgb('#4f6b2c'), w.srgb('#7d8f3a')); w.finish(n, n('ShaderNodeMixShader', None, _0=.35, _1=w.P(n, Base_Color=c, Roughness=.5), _2=n('ShaderNodeBsdfTranslucent', None, Color=c)))
for k in range(3): b = w.MB(k); t = np.linspace(0, 1, 6); ww = np.sin(np.pi*t**.8)*.32; A, U = np.meshgrid(t, np.linspace(-1, 1, 3), indexing='ij'); b.grid(np.stack([U*ww[:, None], A, .15*np.abs(U)-.2*A**2], -1), lm); b.obj(f'lf{k}', lc)
bark = w.mat_simple('bark2', w.srgb('#4a4036'), .9); tb = w.MB(5); pts, ro, sc_ = [], [], []
for ty, tx in ((-52, 13), (-44, 13.3), (-36, 13), (-27.5, 13.2), (-19, 13), (-10, 13.4), (-1.5, 13), (7.5, 13.2), (16, 13.4), (24.5, 13), (33, 13.3), (42, 13), (51, 13.2)):
    top = rng.uniform(8.8, 10.2); tb.tube([(tx, ty, 0), (tx+.1, ty+.1, 3), (tx, ty, 6)], [.2, .16, .1], bark)
    for q in range(16):
        d = rng.normal(size=3); d /= np.linalg.norm(d); d[2] = abs(d[2])*.9; e = np.array([tx, ty, 5.0])+d*np.array([2.4, 2.6, top-6]); tb.tube([(tx, ty, 4+q*.1), (np.array([tx, ty, 5])+e)/2+rng.normal(size=3)*.15, e], [.07, .04, .015], bark, 5); n_ = 900
        p = e+rng.normal(size=(n_, 3))*[.66, .66, .55]; pts.append(p); ro.append(rng.normal(size=(n_, 3))*[1, 1, 3]); sc_.append(rng.uniform(.09, .16, n_))
tb.obj('trunks', col); pts = np.concatenate(pts); sc_ = np.concatenate(sc_)[:, None].repeat(3, 1); w.scatter('leaves', col, pts, np.concatenate(ro), sc_, rng.integers(0, 3, len(pts)), lc)
w.sky('day' if day else 'dusk', 205 if day else 118, 1.0 if day else 5.4)
if day: s = bpy.data.lights.new('sun', 'SUN'); s.energy = 3.4; s.angle = .01; s.color = (1, .93, .82); o = bpy.data.objects.new('sun', s); col.objects.link(o); o.rotation_euler = (Vector((.62, -.55, -.62))).to_track_quat('-Z', 'Y').to_euler()
c = bpy.data.cameras.new('pano'); o = bpy.data.objects.new('pano', c); col.objects.link(o); sc.camera = o; o.location = (4.5, 0, GROUND+1.5); o.rotation_euler = (math.pi/2, 0, -math.pi/2); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'
cy = sc.cycles; cy.max_bounces = 5; cy.sample_clamp_indirect = 4; r = sc.render; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGB'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'DWAA'
r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .2, .8, .3, .85
p = os.path.join(H, 'tex', f'aussicht_{Z}.exr'); render(p, W, W//2, SP); print('ok', os.path.getsize(p)//1024, 'KB')
im = bpy.data.images.load(p); sc.view_settings.exposure = 0; r.image_settings.file_format = 'JPEG'; im.save_render(os.environ.get('PREV', '/tmp/prev')+f'_{Z}.jpg', scene=sc)
