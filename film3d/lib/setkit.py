"""Shared helpers for interior sets (cafe, supermarkt): materials, furniture, crockery, text images, motivated actor light.
Everything is written into a world.MB mesh builder in metres; meshes that repeat are linked (inst).  Nothing happens on import."""
import bpy, os, math, glob
import numpy as np
from mathutils import Matrix, Vector
import world
from world import MB, NT, new_mat, finish, P, uvn, posn, srgb, mat_simple, kelvin, area, lamp_light, place, load_glb
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.join(HERE, '..', 'assets')

# ------------------------------------------------------------------ small helpers
def Rz(a): return np.array(Matrix.Rotation(a, 3, 'Z'))
def Rx(a): return np.array(Matrix.Rotation(a, 3, 'X'))
def Ry(a): return np.array(Matrix.Rotation(a, 3, 'Y'))
def T(x, y, z=0, rot=0.0, s=1.0): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(s, 4)
def wb(k, ref): return world.wb(k, ref)
def spline(pts, n=40):
    """smooth curve through points (Catmull-Rom)"""
    p = np.asarray(pts, float); q = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]]); t = np.linspace(0, len(p)-1-1e-9, n); i = t.astype(int); f = (t-i)[:, None]
    a, b, c, d = q[i], q[i+1], q[i+2], q[i+3]; return .5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f**2+(-a+3*b-3*c+d)*f**3)
def inst(src, col, M, name=None):
    o = bpy.data.objects.new(name or src.name, src.data); col.objects.link(o); o.matrix_world = M; return o
def flag(obs, near=False, wild=False):
    for o in (obs if isinstance(obs, (list, tuple)) else [obs]):
        if near: o['near'] = 1
        if wild: o['wild'] = 1
    return obs
def font(size, family='Caladea', bold=False, italic=False):
    from PIL import ImageFont
    c = [f for f in glob.glob('/usr/share/fonts/**/*.[to]tf', recursive=True)]; key = family.lower().replace(' ', '')
    def ok(f): n = os.path.basename(f).lower(); return key in n and ('bold' in n) == bold and (('italic' in n) or ('oblique' in n)) == italic and 'display' not in n
    m = sorted(f for f in c if ok(f)) or sorted(f for f in c if 'dejavusans' in f.lower()); return ImageFont.truetype(m[0], size)
def visible_only_camera(world_):
    for k in ('diffuse', 'scatter'): setattr(world_.cycles_visibility, k, False)

# ------------------------------------------------------------------ materials
def tint(n, c):
    """multiply with the per-part 'glow' vertex colour when a part has one (used as tint: no two boards alike)"""
    g = n('ShaderNodeAttribute', dict(attribute_name='glow')).outputs['Color']; on = n.m('GREATER_THAN', n.grey(g), .001); return n.mix(1, c, n.mix(on, (1, 1, 1, 1), g), 'MULTIPLY')
def wood(name, col, scale=1.7, rough=.42, tex='oak_col.png', contrast=1.0, coat=0.0, wear=.4):
    """varnished wood, grain along UV u"""
    m, n = new_mat('k_'+name); uv = uvn(n); ps = posn(n); v = n.scale(uv, (scale, scale, 1)); g = n.grey(n.img(tex, v)); lo, hi = (.16, .52) if 'oak' in tex else (.10, .55)
    k = n.ramp(g, lo, hi, 1-.42*contrast, 1+.22*contrast); fine = n.noise(n.scale(uv, (5, 160, 1)), 1, 3, .6); k = n.m('MULTIPLY', k, n.ramp(fine, .3, .75, .86, 1.07)); c = n.mix(1, n.rgb(col), k, 'MULTIPLY')
    big = n.noise(ps, 1.9, 3); c = n.mix(n.ramp(big, .35, .75, 0, .35), c, n.mix(1, c, (.62, .54, .46), 'MULTIPLY')); w = n.m('MULTIPLY', n.ramp(n.noise(ps, 6.5, 6, .7), .52, .72), wear); c = n.mix(w, c, n.mix(.35, c, (.62, .5, .36, 1)))
    r = n.m('ADD', n.ramp(n.noise(ps, 9, 5, .65), .3, .7, rough-.09, rough+.12), n.m('MULTIPLY', w, .12))
    finish(n, P(n, Base_Color=tint(n, c), Roughness=r, Normal=n.bump(n.m('ADD', n.m('MULTIPLY', g, .7), n.m('MULTIPLY', fine, .3)), .0009, .55), Coat_Weight=coat, Coat_Roughness=.12)); return m
def planks(name, col, w=.13, L=1.45, rough=.36, spread=.34, gap=.0016):
    """floor boards from a flat sheet with metre UVs: random length offset, tint and grain per board, dark joints, walked-off varnish"""
    m, n = new_mat('k_'+name); uv = uvn(n); ps = posn(n); s = n('ShaderNodeSeparateXYZ', None, _0=uv); u, v = s.outputs[0], s.outputs[1]
    row = n.m('FLOOR', n.m('DIVIDE', v, w)); rr = n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='1D')); n.set(rr, 'W', row); uo = n.m('ADD', n.m('DIVIDE', u, L), rr.outputs[0]); cell = n.m('FLOOR', uo)
    rc = n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='2D'), Vector=n('ShaderNodeCombineXYZ', None, _0=row, _1=cell)); rnd = n('ShaderNodeSeparateColor', None, _0=rc.outputs[1])
    q = n('ShaderNodeCombineXYZ', None, _0=n.m('ADD', u, n.m('MULTIPLY', rnd.outputs[0], 7)), _1=n.m('ADD', v, n.m('MULTIPLY', rnd.outputs[1], 5))); g = n.grey(n.img('oak_col.png', n.scale(q, 1.35))); fine = n.noise(n.scale(q, (4, 130, 1)), 1, 4, .62)
    fv = n.m('FRACT', n.m('DIVIDE', v, w)); fu = n.m('FRACT', uo); ev = n.m('MULTIPLY', n.m('MINIMUM', fv, n.m('SUBTRACT', 1, fv)), w); eu = n.m('MULTIPLY', n.m('MINIMUM', fu, n.m('SUBTRACT', 1, fu)), L); e = n.m('MINIMUM', ev, eu); joint = n.ramp(e, gap*.45, gap*1.6)
    k = n.m('MULTIPLY', n.ramp(g, .16, .52, .66, 1.18), n.m('MULTIPLY', n.ramp(fine, .3, .75, .82, 1.08), n.m('ADD', 1-spread/2, n.m('MULTIPLY', rnd.outputs[2], spread)))); c = n.mix(1, n.rgb(col), k, 'MULTIPLY'); c = n.mix(n.m('MULTIPLY', rnd.outputs[0], .25), c, n.mix(1, c, (1.12, .92, .75), 'MULTIPLY'))
    worn = n.ramp(n.noise(ps, .75, 5, .62), .42, .68); c = n.mix(n.m('MULTIPLY', worn, .30), c, n.mix(.4, c, (.42, .36, .29, 1))); c = n.mix(n.ramp(n.noise(ps, 5, 6, .72), .60, .78, 0, .4), c, n.mix(1, c, (.5, .46, .42), 'MULTIPLY')); c = n.mix(joint, n.rgb((.012, .008, .005)), c)
    r = n.m('ADD', n.ramp(n.noise(ps, 4.5, 6, .7), .3, .72, rough-.10, rough+.14), n.m('MULTIPLY', worn, .13)); h = n.m('ADD', n.m('MULTIPLY', joint, .8), n.m('MULTIPLY', fine, .16)); h = n.m('ADD', h, n.m('MULTIPLY', rnd.outputs[1], .12))
    finish(n, P(n, Base_Color=c, Roughness=r, Normal=n.bump(h, .0022, .6))); return m
def plaster(name, col, grime=.4, bump=1.0):
    m, n = new_mat('k_'+name); uv = uvn(n); ps = posn(n); t = n.grey(n.img('plaster_grey_04_diff_1k.jpg', n.scale(uv, .55))); c = n.mix(1, n.rgb(col), n.ramp(t, .15, .6, .9, 1.07), 'MULTIPLY')
    c = n.mix(n.ramp(n.noise(ps, .9, 5, .6), .4, .75, 0, .35*grime+.05), c, n.mix(1, c, (.80, .73, .62), 'MULTIPLY')); c = n.mix(n.m('MULTIPLY', n.ramp(n.noise(n.scale(ps, (9, 9, 2)), 1, 6, .7), .55, .8), grime*.35), c, n.mix(1, c, (.6, .55, .5), 'MULTIPLY'))
    finish(n, P(n, Base_Color=c, Roughness=.86, Normal=n.bump(n.noise(ps, 55, 5, .6), .0016, .35*bump, n.nmap('plaster_grey_04_nor_gl_1k.jpg', n.scale(uv, .55), .45*bump)))); return m
def tiles(name, col, w=.15, h=.075, grout='#b9b2a4', rough=.12, spread=.10, offset=.5, mortar=.0022, dirt=.3):
    """glazed wall tiles from metre UVs"""
    m, n = new_mat('k_'+name); uv = uvn(n); ps = posn(n); br = n('ShaderNodeTexBrick', dict(offset=offset), Vector=uv, Scale=1.0, Mortar_Size=mortar, Mortar_Smooth=.25, Brick_Width=w, Row_Height=h)
    n.set(br, 'Color1', [c*(1-spread) for c in col[:3]]); n.set(br, 'Color2', [min(1, c*(1+spread*.6)) for c in col[:3]]); n.set(br, 'Mortar', srgb(grout)); fac = br.outputs[1]
    c = n.mix(n.m('MULTIPLY', n.ramp(n.noise(ps, 3.5, 6, .7), .5, .8), dirt), br, n.mix(1, br, (.62, .56, .46), 'MULTIPLY')); wav = n.noise(ps, 7, 2)
    finish(n, P(n, Base_Color=c, Roughness=n.m('ADD', n.m('MULTIPLY', fac, .6), n.ramp(n.noise(ps, 11, 4), .3, .7, rough*.7, rough*1.8)), Normal=n.bump(n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', 1, fac), 1), n.m('MULTIPLY', wav, .8)), .0016, .7))); return m
def brick(name, tintc=(1, 1, 1), kind='red', scale=.75):
    m, n = new_mat('k_'+name); v = n.scale(uvn(n), scale); ps = posn(n); c = n.mix(1, n.img(f'brick-{kind}_col.png', v), n.rgb(tintc), 'MULTIPLY'); c = n.mix(n.ramp(n.noise(ps, 1.6, 5), .4, .75, 0, .5), c, n.mix(1, c, (.66, .6, .55), 'MULTIPLY'))
    finish(n, P(n, Base_Color=c, Roughness=.8, Normal=n.nmap(f'brick-{kind}_nor.png', v, 1.3))); return m
def metal(name, col, rough=.28, brushed=0.0, dirt=.12):
    m, n = new_mat('k_'+name); ps = posn(n); t = n.noise(ps, 5, 6, .7); r = n.ramp(t, .15, .9, max(.03, rough-.03), rough+.04+.3*dirt)
    kw = dict(Normal=n.bump(n.noise(n.scale(uvn(n), (2, 420, 1)), 1, 2), .0004, .5*brushed)) if brushed else {}
    finish(n, P(n, Base_Color=n.mix(n.ramp(t, .35, .85, 0, dirt), col, [c*.6 for c in col[:3]]), Metallic=1.0, Roughness=r, **kw)); return m
def fabric(name, col, col2=None, scale=6, stripe=0.0):
    m, n = new_mat('k_'+name); uv = uvn(n); ps = posn(n); c = n.rgb(col)
    if col2 is not None: x = n('ShaderNodeSeparateXYZ', None, _0=uv).outputs[0]; c = n.mix(n.m('GREATER_THAN', n.m('FRACT', n.m('DIVIDE', x, stripe or .08)), .62), c, n.rgb(col2))
    t = n.grey(n.img('Fabric031_1K-JPG_Color.jpg', n.scale(uv, scale))); c = n.mix(1, c, n.ramp(t, .1, .7, .72, 1.12), 'MULTIPLY'); c = n.mix(n.ramp(n.noise(ps, 3, 4), .4, .8, 0, .35), c, n.mix(1, c, (.72, .68, .64), 'MULTIPLY'))
    finish(n, P(n, Base_Color=tint(n, c), Roughness=.86, Sheen_Weight=.25, Normal=n.nmap('Fabric031_1K-JPG_NormalGL.jpg', n.scale(uv, scale), .8))); return m
def clear(name, col=(.96, .98, .97), rough=.02, k=1.5):
    """thin clear or coloured glass / plastic: tint + fresnel reflection, no refraction noise, lets shadow rays pass"""
    m, n = new_mat('k_'+name); f = n('ShaderNodeLayerWeight', None, Blend=.5).outputs[1]; fr = n.m('MULTIPLY', n.m('ADD', .045, n.m('MULTIPLY', .85, n.m('POWER', f, 4))), k, clamp=True)
    tr = n('ShaderNodeBsdfTransparent', None, Color=n.mix(n.ramp(f, .3, 1.0), col, [c**2.0*.93 for c in col[:3]])); finish(n, n('ShaderNodeMixShader', None, _0=n.m('MULTIPLY', fr, n.m('SUBTRACT', 1, n('ShaderNodeLightPath').outputs['Is Shadow Ray'])), _1=tr, _2=n('ShaderNodeBsdfGlossy', None, Color=(1, 1, 1, 1), Roughness=rough))); return m
def lacquer(name, col, rough=.34, chips=.12):
    """brushed satin paint on wood: faint brush marks, dust in the lower corners, few worn spots"""
    m, n = new_mat('k_'+name); uv = uvn(n); ps = posn(n); br = n.noise(n.scale(uv, (4, 90, 1)), 1, 3, .5); big = n.noise(ps, 1.1, 3); c = n.mix(big, n.rgb([q*.90 for q in col[:3]]), n.rgb([min(1, q*1.08) for q in col[:3]])); z = n('ShaderNodeSeparateXYZ', None, _0=ps).outputs[2]
    c = n.mix(n.m('MULTIPLY', n.ramp(z, .35, .0), n.ramp(n.noise(ps, 9, 5, .7), .35, .7, .1, .5)), c, n.mix(.6, c, (.25, .20, .15, 1))); w = n.m('MULTIPLY', n.ramp(n.noise(ps, 23, 6, .75), .70, .74), chips); c = n.mix(w, c, n.mix(.5, c, (.5, .42, .32, 1)))
    finish(n, P(n, Base_Color=c, Roughness=n.ramp(n.noise(ps, 6, 5, .65), .3, .7, rough-.05, rough+.10), Normal=n.bump(br, .0005, .45))); return m
def plain(name, col, rough=.4, var=.2, **k):
    """painted / plastic part with a little unevenness; per-part tint possible"""
    m, n = new_mat('k_'+name); ps = posn(n); t = n.noise(ps, 14, 4, .6); finish(n, P(n, Base_Color=tint(n, n.mix(n.ramp(t, .4, .8, 0, var*.45), col, [c*.7 for c in col[:3]])), Roughness=n.ramp(t, .3, .7, max(.03, rough-.06), min(1, rough+.1)), **k)); return m
def picture(name, file, rough=.5, emit=0.0, ext='EXTEND'):
    m, n = new_mat('k_'+name); c = n.img(file, uvn(n), ext=ext); kw = dict(Emission_Color=c, Emission_Strength=emit) if emit else {}; finish(n, P(n, Base_Color=c, Roughness=rough, **kw))
    if emit: m.cycles.emission_sampling = 'NONE'
    return m
def label_sheet(file, seed=4, n=(6, 4), px=(256, 256), words=None):
    """atlas of invented product labels (PIL): plain German product words, no brands"""
    from PIL import Image, ImageDraw
    rng = np.random.default_rng(seed); W = words or ['Rotwein', 'Riesling', 'Himbeere', 'Holunder', 'Olivenöl', 'Apfelsaft', 'Kaffee', 'Schwarztee', 'Pfefferminz', 'Kakao', 'Zucker', 'Honig', 'Kamille', 'Birne', 'Rhabarber', 'Traube', 'Zitrone', 'Vanille', 'Zimt', 'Mandel', 'Quitte', 'Kirsche', 'Espresso', 'Ingwer']; im = Image.new('RGB', (n[0]*px[0], n[1]*px[1])); d = ImageDraw.Draw(im); pal = [('#efe6d0', '#6b2a22'), ('#f3efe4', '#2f4a3c'), ('#2d2a2c', '#d9b872'), ('#e9d9b4', '#3b3a44'), ('#7a2c26', '#f0e2c4'), ('#33504a', '#eadfc4'), ('#f2ead8', '#8a5a1f'), ('#d7a64a', '#3a2418'), ('#3c4d66', '#efe6d2')]
    for i in range(n[0]*n[1]):
        x, y = (i % n[0])*px[0], (i//n[0])*px[1]; w, h = px; bg, fg = pal[rng.integers(len(pal))]; s = int(rng.integers(5)); d.rectangle((x, y, x+w, y+h), fill=bg); t = W[i % len(W)]; f = font(int(min(46, 1.65*w*.8/len(t))), ('Caladea', 'Carlito')[int(rng.integers(2))], True, bool(rng.integers(2))); c = pal[rng.integers(len(pal))][int(rng.integers(2))]
        if s == 0: d.rectangle((x+10, y+10, x+w-10, y+h-10), outline=fg, width=3); d.ellipse((x+w/2-42, y+36, x+w/2+42, y+120), fill=c)
        elif s == 1: d.rectangle((x, y+h*.62, x+w, y+h), fill=c); d.polygon([(x+w*.2, y+h*.55), (x+w*.5, y+h*.16), (x+w*.8, y+h*.55)], fill=fg)
        elif s == 2: d.rectangle((x, y, x+w, y+h*.16), fill=c); d.rectangle((x, y+h*.88, x+w, y+h), fill=c); [d.rectangle((x+w*(.26+.18*k)-9, y+62, x+w*(.26+.18*k)+9, y+118+14*(k % 2)), fill=fg) for k in range(4)]
        elif s == 3: [d.line((x+w/2, y+130, x+w/2+80*math.cos(a), y+130-90*math.sin(a)), fill=fg, width=7) for a in np.linspace(.3, 2.84, 7)]
        else: d.rectangle((x+18, y+28, x+w-18, y+h*.45), fill=c); d.line((x+18, y+h*.52, x+w-18, y+h*.52), fill=fg, width=4)
        ty = y+h*.70; tw = d.textlength(t, font=f); d.rectangle((x+w/2-tw/2-10, ty-26, x+w/2+tw/2+10, ty+26), fill=bg); d.text((x+w/2, ty), t, font=f, fill=fg, anchor='mm'); d.text((x+w/2, y+h*.88), rng.choice(['750 ml', '0,5 l', '250 g', '500 g', '1 l', '125 g']), font=font(20, 'Carlito'), fill=fg, anchor='mm')
    im.save(file, quality=90)
def wrap(b, c, r, z0, z1, mat, cell, n=(6, 4), turn=0.0, reps=2, seg=20):
    """printed label round a bottle / tin; cell = index in the label atlas"""
    ix, iy = cell % n[0], n[1]-1-(cell//n[0]) % n[1]; k = 1/n[0], 1/n[1]
    for j in range(reps): th = -math.pi/2+turn+(np.linspace(0, 1, seg//reps+1)+j-.5)*2*np.pi/reps; A, Z = np.meshgrid(th, [z0, z1], indexing='ij'); U = np.stack([(ix+np.clip(np.linspace(0, 1, len(th)), .01, .99))*k[0], 0*th], 1)[:, None]+np.array([[0, (iy+.01)*k[1]], [0, (iy+.99)*k[1]]])[None]; b.grid(np.stack([r*np.cos(A), r*np.sin(A), Z], -1)+np.asarray(c, float), mat, U)
def sticker(b, p, mat, cell, n=(6, 4)):
    ix, iy = cell % n[0], n[1]-1-(cell//n[0]) % n[1]; a, c, d, e = (ix+.01)/n[0], (ix+.99)/n[0], (iy+.01)/n[1], (iy+.99)/n[1]; b.quad(p, mat, [(a, d), (c, d), (c, e), (a, e)])
def cutout(name, file, rough=.5):
    m, n = new_mat('k_'+name); im = bpy.data.images.load(file, check_existing=True); t = n('ShaderNodeTexImage', dict(image=im, extension='EXTEND')); n.set(t, 'Vector', uvn(n)); finish(n, n('ShaderNodeMixShader', None, _0=t.outputs[1], _1=n('ShaderNodeBsdfTransparent'), _2=P(n, Base_Color=t.outputs[0], Roughness=rough))); return m
def glow(name, col, k): return world_emit(name, col, k)
def world_emit(name, col, k):
    """visible lamp surface; the light itself comes from a lamp object inside, shadow rays pass"""
    m, n = new_mat('k_'+name); finish(n, n('ShaderNodeMixShader', None, _0=n('ShaderNodeLightPath').outputs['Is Shadow Ray'], _1=n('ShaderNodeEmission', None, Color=tuple(col)[:3]+(1,), Strength=k), _2=n('ShaderNodeBsdfTransparent'))); m.cycles.emission_sampling = 'NONE'; return m

# ------------------------------------------------------------------ surfaces with openings
def img_quad(b, p0, ex, ez, w, h, mat):
    """picture: lower left corner p0, unit vectors ex (right) ez (up)"""
    p0, ex, ez = (np.array(x, float) for x in (p0, ex, ez)); b.quad([p0, p0+ex*w, p0+ex*w+ez*h, p0+ez*h], mat, [(0, 0), (1, 0), (1, 1), (0, 1)])
def wall_sheet(b, o, ex, W, H, ops, mat, z0=0.0, z1=None, nrm=None, depth=0.0, reveal=None, step=.5):
    """wall face from o along ex (width W) between z0 and z1 with rectangular openings (u0,u1,v0,v1); depth>0 adds reveals going against the normal nrm"""
    o, ex = np.array(o, float), np.array(ex, float); z1 = H if z1 is None else z1; nrm = np.cross(ex, [0, 0, 1]) if nrm is None else np.array(nrm, float); flip = np.dot(np.cross(ex, [0, 0, 1]), nrm) < 0
    us = np.unique(np.round(np.concatenate([[0, W], np.arange(step, W, step), *[[a, c] for a, c, _, _ in ops]]), 4)) if len(ops) else np.unique(np.concatenate([[0, W], np.arange(step, W, step)]))
    vs = np.unique(np.round(np.concatenate([[z0, z1], *[[np.clip(d, z0, z1), np.clip(f, z0, z1)] for _, _, d, f in ops]]), 4)); U, V = np.meshgrid(us, vs, indexing='ij'); mk = np.ones((len(us)-1, len(vs)-1), bool); uc, vc = (us[1:]+us[:-1])/2, (vs[1:]+vs[:-1])/2
    for a, c, d, f in ops: mk &= ~((uc[:, None] > a) & (uc[:, None] < c) & (vc[None] > d) & (vc[None] < f))
    b.grid(o+U[..., None]*ex+V[..., None]*np.array([0, 0, 1]), mat, np.stack([U, V], -1), False, mask=mk, flip=flip)
    if depth:
        for a, c, d, f in ops:
            d, f = max(d, z0), min(f, z1)
            if f <= d: continue
            q = lambda u, v, w: o+ex*u+np.array([0, 0, v])-nrm*w; m = reveal or mat
            for pts, uv in (([q(a, d, 0), q(a, d, depth), q(a, f, depth), q(a, f, 0)], None), ([q(c, d, depth), q(c, d, 0), q(c, f, 0), q(c, f, depth)], None), ([q(a, f, 0), q(a, f, depth), q(c, f, depth), q(c, f, 0)], None), ([q(a, d, depth), q(a, d, 0), q(c, d, 0), q(c, d, depth)], None)): b.quad(pts, m)
class Frame:
    """local frame on a wall: at(u, v, w) = along, up, out into the room; box() etc. take these coordinates"""
    def __init__(self, b, o, ex, nrm): self.b, self.o, self.ex, self.n = b, np.array(o, float), np.array(ex, float), np.array(nrm, float); self.R = np.stack([self.ex, self.n, [0, 0, 1]], 1)
    def at(self, u, v, w=0.0): return self.o+self.ex*u+np.array([0, 0, 1])*v+self.n*w
    def box(self, u0, u1, v0, v1, w0, w1, mat, bevel=.003, rot=None, glow=None): R = self.R if rot is None else self.R @ rot; self.b.box(self.at((u0+u1)/2, (v0+v1)/2, (w0+w1)/2), (abs(u1-u0), abs(w1-w0), abs(v1-v0)), mat, R if np.linalg.det(R) > 0 else R @ np.diag([-1, 1, 1]), bevel, glow)
    def tube(self, pts, r, mat, n=8): self.b.tube([self.at(*p) for p in pts], r, mat, n)
    def pic(self, u, v, w, h, d, mat):
        r = np.cross(self.n, [0, 0, 1])*-1; s = np.sign(np.dot(r, self.ex)) or 1; p = self.at(u if s > 0 else u+w, v, d); img_quad(self.b, p, r, (0, 0, 1), w, h, mat)
def wainscot(f, u0, u1, H, mat, panel=.46, w=.0):
    """panelling: base board, rails, recessed fields, cap"""
    n = max(1, round((u1-u0)/panel)); d = (u1-u0)/n; f.box(u0, u1, .10, H-.03, w, w+.012, mat, .001)
    f.box(u0, u1, 0, .13, w, w+.026, mat, .006); f.box(u0, u1, H-.045, H, w, w+.05, mat, .008); f.box(u0, u1, H-.13, H-.045, w, w+.028, mat, .003); f.box(u0, u1, .13, .20, w, w+.028, mat, .003)
    for i in range(n+1): u = u0+i*d; f.box(max(u0, u-.04), min(u1, u+.04), .19, H-.12, w, w+.028, mat, .004)
    for i in range(n): a, c = u0+i*d+.055, u0+(i+1)*d-.055; f.box(a, c, .215, H-.145, w+.008, w+.020, mat, .008)
def window(b, f, u0, u1, v0, v1, mat, glass, bars=(1, 1), depth=.18, casement=True, t=.055):
    """wooden window set back into the reveal; bars = number of vertical / horizontal glazing bars"""
    w = -depth*.6
    for a, c, d, e in ((u0, u1, v0, v0+t), (u0, u1, v1-t, v1), (u0, u0+t, v0+t, v1-t), (u1-t, u1, v0+t, v1-t)): f.box(a, c, d, e, w-.035, w+.035, mat, .005)
    for i in range(1, bars[0]+1): u = u0+(u1-u0)*i/(bars[0]+1); f.box(u-.028, u+.028, v0+t, v1-t, w-.028, w+.03, mat, .004)
    for i in range(1, bars[1]+1): v = v0+(v1-v0)*(i/(bars[1]+1) if bars[1] > 1 else .74); f.box(u0+t, u1-t, v-.022, v+.022, w-.026, w+.026, mat, .004)
    b.quad([f.at(u0+t, v0+t, w), f.at(u1-t, v0+t, w), f.at(u1-t, v1-t, w), f.at(u0+t, v1-t, w)], glass)
def radiator(f, u0, u1, v0, h, mat):
    """ribbed steel radiator with valve and pipes"""
    n = int((u1-u0)/.045); 
    for i in range(n): u = u0+(i+.5)*(u1-u0)/n; f.box(u-.018, u+.018, v0, v0+h, .05, .13, mat, .014)
    for v in (v0+.05, v0+h-.05): f.tube([(u0, v, .09), (u1, v, .09)], .016, mat)
    f.tube([(u1, v0+.05, .09), (u1+.06, v0+.05, .09), (u1+.06, 0, .09)], .009, mat, 7); f.tube([(u1+.0, v0+h-.05, .09), (u1+.05, v0+h-.05, .09)], .022, mat, 10); f.tube([(u1+.05, v0+h-.05, .09), (u1+.12, v0+h-.05, .09)], .021, mat, 12)

# ------------------------------------------------------------------ furniture (origin on the floor under the seat / table centre)
def bent_chair(b, m, seat, z=.46):
    """classic bentwood cafe chair, sitter faces -Y"""
    b.lathe([(.001, z-.024), (.185, z-.026), (.205, z-.018), (.212, z-.006), (.205, z+.003), (.185, z+.001), (.13, z-.004), (.001, z-.006)], (0, 0, 0), m, 40)
    b.lathe([(.178, z+.0012), (.13, z-.003), (.001, z-.0052)], (0, 0, 0), seat, 32); a = np.linspace(0, 2*np.pi, 41); b.tube(np.stack([.19*np.cos(a), .19*np.sin(a), 0*a+z-.045], 1), .013, m, 8, caps=False)
    for s in (-1, 1): b.tube(spline([(s*.150, -.115, z-.03), (s*.158, -.135, .30), (s*.172, -.165, .12), (s*.182, -.195, .0)], 14), np.linspace(.0165, .011, 14), m, 9)
    hoop = [(-.178, .265, 0), (-.168, .205, .22), (-.172, .172, z-.02), (-.190, .205, .62), (-.178, .245, .77), (-.115, .272, .875), (0, .282, .905), (.115, .272, .875), (.178, .245, .77), (.190, .205, .62), (.172, .172, z-.02), (.168, .205, .22), (.178, .265, 0)]
    b.tube(spline(hoop, 70), .0145, m, 9); b.tube(spline([(-.092, .165, z-.02), (-.112, .195, .60), (-.095, .232, .73), (0, .255, .795), (.095, .232, .73), (.112, .195, .60), (.092, .165, z-.02)], 40), .0095, m, 8)
    b.tube(np.stack([.148*np.cos(a), .02+.165*np.sin(a), 0*a+.215], 1), .0095, m, 7, caps=False)
def ladder_chair(b, m, z=.46, cushion=None):
    """painted kitchen chair with slats"""
    b.box((0, -.01, z-.016), (.42, .41, .032), m, bevel=.012)
    for s in (-1, 1):
        b.tube([(s*.17, -.17, z-.03), (s*.178, -.185, .22), (s*.182, -.195, 0)], (.019, .021, .014), m, 10); b.tube(spline([(s*.175, .235, 0), (s*.172, .185, .25), (s*.172, .175, z), (s*.176, .205, .70), (s*.180, .255, .93)], 18), np.linspace(.016, .015, 18), m, 9); b.tube([(s*.178, -.185, .17), (s*.172, .20, .17)], .010, m, 7)
    b.tube([(-.178, -.187, .24), (.178, -.187, .24)], .010, m, 7); b.tube([(-.172, .2, .20), (.172, .2, .20)], .010, m, 7)
    for zz, y, h in ((.62, .196, .05), (.75, .217, .05), (.885, .245, .085)):
        x = np.linspace(-.172, .172, 9); 
        for k, sg in ((.0, -1), (.012, 1)): X, Z = np.meshgrid(x, np.array([zz-h/2, zz+h/2]), indexing='ij'); b.grid(np.stack([X, y+k+.028*(1-(X/.172)**2)+(Z-zz)*.2, Z], -1), m, flip=sg > 0)
        for q in (-h/2, h/2): b.grid(np.stack([np.stack([x, y+.028*(1-(x/.172)**2)+q*.2, 0*x+zz+q], 1), np.stack([x, y+.012+.028*(1-(x/.172)**2)+q*.2, 0*x+zz+q], 1)], 1), m, flip=q < 0)
    if cushion: pillow(b, cushion, (0, -.01, z+.002), .40, .39, .035)
def pillow(b, mat, c, w, d, h, rot=None, seed=0):
    """soft cushion lying on c (bottom centre)"""
    u = np.linspace(-1, 1, 17); U, V = np.meshgrid(u, u, indexing='ij'); e = (1-np.abs(U)**3.2)*(1-np.abs(V)**3.2); hh = np.sqrt(np.clip(e, 0, 1)); pinch = 1-.05*(1-np.abs(V)**2)*np.abs(U)**6; pin2 = 1-.05*(1-np.abs(U)**2)*np.abs(V)**6; wr = 1+.06*np.sin(U*5+seed)*np.sin(V*4+seed*2)
    for s in (1, -1):
        Q = np.stack([U*w/2*pinch, V*d/2*pin2, h/2+s*hh*h/2*(wr if s > 0 else 1)], -1); Q = Q if rot is None else Q @ np.asarray(rot).T; b.grid(Q+np.asarray(c, float), mat, np.stack([U*w/2, V*d/2], -1)+seed*.37, flip=s < 0)
def table_top(b, m, w, d, z=.75, t=.032, boards=5, rng=None):
    """board top; grain along the longer side; every board has its own tint"""
    rng = rng or np.random.default_rng(1); e = d/boards if w >= d else w/boards
    for i in range(boards):
        k = rng.uniform(.80, 1.12); g = np.array([k, k*rng.uniform(.95, 1.0), k*rng.uniform(.88, 1.0)]); q = -(d if w >= d else w)/2+(i+.5)*e; dz = rng.normal()*.0004
        b.box((0, q, z-t/2+dz) if w >= d else (q, 0, z-t/2+dz), (w, e-.0012, t) if w >= d else (e-.0012, d, t), m, bevel=.0035, glow=g)
def pedestal(b, iron, z=.72, r=.26):
    """cast iron cafe table foot"""
    b.lathe([(.001, .045), (.05, .05), (.055, .075), (.036, .10), (.030, .14), (.027, .35), (.032, .42), (.027, .48), (.027, z-.05), (.05, z-.02), (.05, z-.005), (.001, z-.005)], (0, 0, 0), iron, 20)
    for a in range(4):
        R = Rz(a*math.pi/2+math.pi/4); b.tube([R @ np.array(p) for p in spline([(.02, 0, .085), (.10, 0, .075), (.20, 0, .040), (r+.06, 0, .018)], 12)], np.linspace(.026, .014, 12), iron, 9); b.lathe([(.001, 0), (.024, 0), (.024, .012), (.001, .016)], R @ np.array([r+.06, 0, 0]), iron, 12); b.box(R @ np.array([.13, 0, z-.008]), (.26, .035, .010), iron, R)

# ------------------------------------------------------------------ crockery and table goods
def cup(b, M, c, rot=0.0, full=True, spoon=True, s=1.0, mat=None):
    """cappuccino cup with saucer"""
    ch = mat or M['china']; c = np.array(c, float); R = Rz(rot); b.lathe([(.001, .003), (.036, .002), (.060, .009), (.0735, .016), (.0745, .0175), (.0725, .0178), (.058, .0115), (.034, .006), (.001, .006)], c, ch, 36)
    b.lathe([(.001, .008), (.020*s, .008), (.0215*s, .011), (.029*s, .020), (.038*s, .036), (.0425*s, .056), (.0435*s, .064), (.0418*s, .0645), (.0405*s, .056), (.036*s, .038), (.026*s, .021), (.001, .017)], c, ch, 36)
    if full: b.lathe([(.0412*s, .0585), (.036*s, .0592), (.001, .0597)], c, M['foam'], 28)
    a = np.linspace(-1.45, 1.45, 12); b.tube([c+R @ np.array([(.0405+.021*math.cos(t))*s, 0, .038+.016*math.sin(t)]) for t in a], .0034, ch, 8)
    if spoon: spoon_(b, M, c+R @ np.array([-.012, -.055, .017]), rot+.25)
def spoon_(b, M, c, rot):
    R = Rz(rot); c = np.array(c, float); x = np.linspace(0, .085, 9); b.tube([c+R @ np.array([q, 0, .0025+.0045*math.sin(q*30)]) for q in x], np.interp(x, [0, .06, .085], [.0014, .0018, .0032]), M['steel'], 6)
    u, v = np.meshgrid(np.linspace(-1, 1, 7), np.linspace(-1, 1, 7), indexing='ij'); r = np.maximum(np.abs(u), np.abs(v)); th = np.arctan2(v, u); X = -.014+.016*r*np.cos(th); Y = .0095*r*np.sin(th); b.grid((np.stack([X, Y, .001+.004*r**2], -1) @ R.T)+c, M['steel'])
def tumbler(b, M, c, r=.033, h=.095, fill=.6, water=None):
    b.lathe([(.001, .0), (r*.86, 0), (r*.88, .004), (r, h), (r-.0018, h), (r*.86-.0015, .009), (.001, .009)], c, M['clear'], 28)
    if fill: q = .010+(h-.012)*fill; b.lathe([(.001, .0095), (r*.86-.002, .0095), (r*.86+(r*.12)*fill-.002, q), (.001, q)], c, water or M['water'], 24)
def candle(b, M, c, lit=True):
    b.lathe([(.001, 0), (.030, 0), (.034, .008), (.036, .06), (.033, .072), (.0312, .072), (.034, .058), (.031, .010), (.001, .008)], c, M['clear_amber'], 24); b.lathe([(.001, .010), (.028, .010), (.028, .036), (.001, .034)], c, M['wax'], 18); b.tube([np.array(c)+[0, 0, .034], np.array(c)+[.001, 0, .042]], .0007, M['rubber'], 5)
    if lit: b.lathe([(.001, .040), (.0042, .046), (.0045, .052), (.0022, .062), (.0003, .071)], c, M['flame'], 10)
def sugar(b, M, c):
    """glass sugar pourer"""
    b.lathe([(.001, 0), (.031, 0), (.034, .006), (.034, .085), (.030, .10), (.028, .105)], c, M['clear'], 24); b.lathe([(.001, .004), (.030, .004), (.032, .055), (.012, .062), (.001, .064)], c, M['sugar'], 20); b.lathe([(.0295, .098), (.031, .100), (.031, .112), (.020, .126), (.009, .131), (.0085, .150), (.0065, .150), (.0065, .13), (.001, .13)], c, M['steel'], 20)
def stand_card(b, c, rot, w, h, img, back, tilt=.20):
    """folded A-shape card, front to -Y"""
    for s, m in ((1, img), (-1, back)):
        R = Rz(rot+(0 if s > 0 else math.pi)) @ Rx(-tilt); o = np.array(c, float)+Rz(rot+(0 if s > 0 else math.pi)) @ np.array([0, -math.sin(tilt)*h, 0]); p = [o+R @ np.array(q) for q in ((-w/2, 0, 0), (w/2, 0, 0), (w/2, 0, h), (-w/2, 0, h))]; b.quad(p, m, [(0, 0), (1, 0), (1, 1), (0, 1)])
def bud_vase(b, M, c, rng, vase, petals, n=3, h=.13):
    """small vase with field flowers"""
    c = np.array(c, float); b.lathe([(.001, 0), (.022, 0), (.032, .018), (.034, .04), (.022, .075), (.012, .098), (.0125, h), (.0165, h+.008), (.0145, h+.008), (.0105, h), (.0105, .098), (.001, .09)], c, vase, 24)
    for i in range(n):
        a = i*2.4+rng.random(); L = rng.uniform(.10, .17); e = np.array([math.cos(a), math.sin(a), 0])*rng.uniform(.03, .075); tip = c+[0, 0, h+L]+e; pts = spline([c+[0, 0, .05], c+[0, 0, h]+e*.08, c+[0, 0, h+L*.6]+e*.6, tip], 12); b.tube(pts, .0013, M['stem'], 5); d = pts[-1]-pts[-3]; d /= np.linalg.norm(d); bl = np.array(Vector(d).to_track_quat('Z', 'Y').to_matrix()); m = petals[i % len(petals)]; k = rng.integers(9, 14); rr = rng.uniform(.017, .024)
        for j in range(k):
            t = j/k*2*np.pi; U, V = np.meshgrid(np.linspace(0, 1, 4), np.linspace(-1, 1, 3), indexing='ij'); w = .30*np.sin(np.pi*(.10+.82*U))**.7; q = np.stack([U*rr*np.cos(t)-V*w*rr*np.sin(t), U*rr*np.sin(t)+V*w*rr*np.cos(t), (.22*U-.3*U**2+.05*rng.normal())*rr], -1); b.grid(q @ bl.T+tip, m)
        b.lathe([(.001, .0045), (.004, .0035), (.0055, .0), (.001, -.004)], tip, M['pollen'], 10)
        for j in range(3):
            q = pts[3+j*2]; a2 = rng.random()*6.28; U, V = np.meshgrid(np.linspace(0, 1, 5), np.linspace(-1, 1, 3), indexing='ij'); w = .16*np.sin(np.pi*U)**.8; l = rng.uniform(.03, .05); b.grid(np.stack([U*np.cos(a2)-V*w*np.sin(a2), U*np.sin(a2)+V*w*np.cos(a2), .55*U-.4*U**2], -1)*l+q, M['leaf'])
def bottle(b, c, r, h, glassm, capm, label=None, neck=.32, liquid=None, shoulder=.62):
    """bottle with separate cap and label"""
    rn = r*neck; b.lathe([(.001, 0), (r*.92, 0), (r, .006), (r, h*shoulder), (r*.86, h*(shoulder+.07)), (rn*1.15, h*(shoulder+.18)), (rn, h*.88), (rn*1.12, h*.93), (rn*1.12, h*.945), (.001, h*.945)], c, glassm, 20); b.lathe([(rn*1.2, h*.915), (rn*1.22, h), (.001, h*1.002)], c, capm, 14)
    if liquid: b.lathe([(.001, .008), (r*.93, .008), (r*.93, h*(shoulder-.05)), (.001, h*(shoulder-.05))], c, liquid, 16)
    if isinstance(label, tuple): wrap(b, c, r*1.008, h*.14, h*(shoulder-.10), *label, turn=float(b.rng.normal()*.35))
    elif label is not None: b.lathe([(r*1.006, h*.14), (r*1.006, h*(shoulder-.10))], c, label, 20)
def jar(b, c, r, h, glassm, fill, lid, level=.8): b.lathe([(.001, 0), (r*.95, 0), (r, .006), (r, h*.82), (r*.86, h*.9), (r*.86, h*.93)], c, glassm, 20); b.lathe([(.001, .005), (r*.94, .005), (r*.94, h*.80*level), (r*.4, h*.82*level), (.001, h*.84*level)], c, fill, 18); b.lathe([(r*.92, h*.90), (r*.93, h), (.001, h*1.005)], c, lid, 18)

def croissant(b, mat, c, rot, s=1.0, rng=None):
    t = np.linspace(-1, 1, 25); a = t*1.25; P = np.stack([.075*np.sin(a), .055*(1-np.cos(a)), .024+0*a], 1)*s @ Rz(rot).T+np.asarray(c, float); r = .029*(1-np.abs(t)**1.8)**.7*(1+.10*np.sign(np.sin(t*15))*np.abs(np.sin(t*15))**.5)+.004; b.tube(P, r*s, mat, 12, glow=np.array(srgb('#b9742f')[:3])*(rng.uniform(.8, 1.15) if rng is not None else 1))

# ------------------------------------------------------------------ light for actors
def rig(target, cam, src, k=1.0, key=(80, 5600), fill=(14, 6500), rim=(50, 3200), ref=5000, size=(1.2, 1.5), dist=1.9, side=None, up=.55, col='SET_ACTOR_LIGHT'):
    """motivated three point light for a face: the soft key stands 42-55 degrees beside the camera axis on the side where src (window, lamp) lies.
    Lights are invisible to the camera, only the key is seen in reflections (eyes)."""
    C = bpy.data.collections.get(col) or bpy.data.collections.new(col); sc = bpy.context.scene
    if col not in sc.collection.children: sc.collection.children.link(C)
    for o in list(C.objects): bpy.data.objects.remove(o)
    T_ = Vector(target); a = Vector(cam)-T_; a.z = 0; a.normalize(); r = Vector((-a.y, a.x, 0)); s = Vector(src)-T_; s.z = 0; sg = side or (1 if s.dot(r) >= 0 else -1); r = r*sg; f = max(-.2, min(1, s.normalized().dot(a))) if s.length > .01 else .5; th = math.radians(62-14*max(0, f))
    kd = a*math.cos(th)+r*math.sin(th); K = area(C, T_+kd*dist+Vector((0, 0, up)), T_, size[0], size[1], key[0]*k, wb(key[1], ref), 'key'); F = area(C, T_+(a*.85-r*.6)*2.4+Vector((0, 0, .5)), T_, 2.6, 2.0, fill[0]*k, wb(fill[1], ref), 'fill', False)
    B = area(C, T_+(-a*1.15-r*.75)*1.7+Vector((0, 0, .95)), T_, .5, .7, rim[0]*k, wb(rim[1], ref), 'rim', False); return [K, F, B]
