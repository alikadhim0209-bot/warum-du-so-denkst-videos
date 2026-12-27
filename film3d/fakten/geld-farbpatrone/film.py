"""geld-farbpatrone: the dye cartridge in a money cassette. Object shots: 1 unit = 1 dm, people shots in metres. Invented cassette, invented notes; no trigger, no tool is shown."""
from kern import *
import kern, bpy, math, random, os
import numpy as np
from mathutils import Vector, Matrix
PI = math.pi; LILA = '#8a14c4'; LILA_D = '#4a0680'; HIER = os.path.dirname(os.path.abspath(__file__))
sm = lambda x: (lambda q: q*q*(3-2*q))(np.clip(x, 0, 1))
def jedes(fn): bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: fn(sc.frame_current)); fn(1)
def kurve(P, f): return float(np.interp(f, [p[0] for p in P], [p[1] for p in P]))
def weg(P, f):          # eased version of kurve
    for (a, u), (b, v) in zip(P, P[1:]):
        if f <= b: return u+(v-u)*float(sm((f-a)/max(1e-6, b-a)))
    return P[-1][1]
def sichtbar(o, paare):
    for f, an in paare: o.hide_render = not an; o.keyframe_insert('hide_render', frame=f)
    for c in kurven(o):
        if c.data_path == 'hide_render': [setattr(k, 'interpolation', 'CONSTANT') for k in c.keyframe_points]
def setze(o, V): o.data.vertices.foreach_set('co', np.asarray(V, 'f4').ravel()); o.data.update()
# ================================================================= materials
def tinte(): return mat('tinte', LILA, .10, lack=1., leucht=.08)
def tinte_hell():       # for the big filling: lighter at the surface, deep at the bottom
    if 'tinte_hell' in kern._M: return kern._M['tinte_hell']
    m = mat('tinte_hell', LILA, .12, lack=1., leucht=.10); nt = m.node_tree; N = nt.nodes; L = nt.links.new; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); mr = N.new('ShaderNodeMapRange'); L(tc.outputs['Generated'], sp.inputs[0]); L(sp.outputs['Z'], r.inputs[0])
    e = r.color_ramp.elements; e[0].color = (*rgb('#5a0a9c'), 1); e[1].color = (*rgb('#c04cf0'), 1); e[1].position = .97; q = e.new(.7); q.color = (*rgb('#8f18cc'), 1); L(r.outputs[0], N['Principled BSDF'].inputs['Base Color']); L(r.outputs[0], N['Principled BSDF'].inputs['Emission Color']); return m
def klarglas(name='klarglas', farbe='#e8f6ff', kante='#bfe4ff'):      # thin clear plastic without refraction: cheap, bright, no black shadows
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links.new; N.clear(); out = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent'); gl = N.new('ShaderNodeBsdfGlossy'); lw = N.new('ShaderNodeLayerWeight'); r = N.new('ShaderNodeMapRange'); lp = N.new('ShaderNodeLightPath'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1
    tr.inputs[0].default_value = (*rgb(farbe), 1); gl.inputs['Color'].default_value = (*rgb(kante), 1); gl.inputs['Roughness'].default_value = .04; lw.inputs[0].default_value = .35; r.inputs[3].default_value = .05; r.inputs[4].default_value = .85
    L(lw.outputs['Facing'], r.inputs[0]); L(lp.outputs['Is Shadow Ray'], iv.inputs[1]); L(r.outputs[0], mu.inputs[0]); L(iv.outputs[0], mu.inputs[1]); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); kern._M[name] = m; return m
def scheinbild(ton=(196, 232, 200), dunkel=(44, 128, 92)):       # free design: light green, one circle, two bars, wavy lines. No numbers, no words
    from PIL import Image, ImageDraw, ImageFilter
    p = f'{kern.W}/_schein_{ton[0]}.png'
    if not os.path.exists(p):
        W, H = 1680, 900; y, x = np.mgrid[0:H, 0:W].astype('f4'); u, v = x/W, y/H; a = np.ones((H, W, 3), 'f4')*np.array(ton, 'f4'); a += (np.sin(u*4+1)*10)[..., None]
        for k in range(3): ph = v*30+2.2*np.sin(u*(7+3*k)+k*1.4)+.8*np.sin(u*23+k); ln = np.clip(1-np.abs((ph % 1)-.5)*7, 0, 1)[..., None]*.30; a = a*(1-ln)+np.array(dunkel, 'f4')*ln
        r = np.hypot(x-W*.5, y-H*.5)/H; th = np.arctan2(y-H*.5, x-W*.5); q = lambda m, c: a*(1-m[..., None])+np.array(c, 'f4')*m[..., None]
        a = q((r < .335)*1., (236, 248, 232)); a = q(np.clip(1-np.abs(r-.33)/.018, 0, 1)**.4, dunkel); a = q((r < .30)*np.clip(1-np.abs(((r*22+1.2*np.cos(th*9)) % 1)-.5)*4, 0, 1)*.8, dunkel); a = q((r < .10)*1., dunkel); a = q((r < .06)*1., (250, 214, 90))
        for c in (.13, .87): m = (np.abs(u-c) < .045)*(np.abs(v-.5) < .36); a = q(m*1., dunkel); a = q((np.abs(u-c) < .030)*(np.abs(v-.5) < .335)*((v*26 % 1) < .5)*.55, (170, 220, 180))
        e = np.minimum(np.minimum(x, W-x), np.minimum(y, H-y)); a = q((e < 26)*1., (238, 246, 234)); a = q(((e > 26) & (e < 36))*1., dunkel)
        os.makedirs(kern.W, exist_ok=True); Image.fromarray(a.clip(0, 255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)).save(p)
    return p
def scheinmat(name='schein', front=-1., korn=1., zacken=.16, nass=1.):
    """banknote whose colour front runs along the point attribute `abst` (dm from the wet edge): coloured where abst < front. Values to key: name -> nodes['front'], ['blass']"""
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links.new; P = N['Principled BSDF']; I = P.inputs
    def mth(op, a, b=0., c=0., cl=False):
        q = N.new('ShaderNodeMath'); q.operation = op; q.use_clamp = cl
        for i, x in enumerate((a, b, c)): L(x, q.inputs[i]) if hasattr(x, 'links') else setattr(q.inputs[i], 'default_value', x)
        return q.outputs[0]
    def mix(f, a, b, art='MIX'):
        q = N.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = art; s = {x.identifier: x for x in q.inputs}
        for k, x in (('Factor_Float', f), ('A_Color', a), ('B_Color', b)): L(x, s[k]) if hasattr(x, 'links') else setattr(s[k], 'default_value', x)
        return next(o for o in q.outputs if o.identifier == 'Result_Color')
    def wert(n, v): q = N.new('ShaderNodeValue'); q.name = n; q.outputs[0].default_value = v; return q.outputs[0]
    uv = N.new('ShaderNodeUVMap').outputs[0]; im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(scheinbild(), check_existing=True); L(uv, im.inputs[0]); im.extension = 'EXTEND'
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'abst'; sa = N.new('ShaderNodeAttribute'); sa.attribute_name = 'saat'
    fr = wert('front', front); bl = wert('blass', 0.)
    def noise(sc, det, verz=0.): n = N.new('ShaderNodeTexNoise'); n.noise_dimensions = '4D'; n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; n.inputs['Distortion'].default_value = verz; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.87, 1, 1); L(uv, mp.inputs[0]); L(mp.outputs[0], n.inputs['Vector']); L(sa.outputs['Fac'], n.inputs['W']); return n.outputs[0]
    n1, n2 = noise(3.2*korn, 2), noise(34*korn, 3)
    d = mth('SUBTRACT', mth('ADD', fr, mth('ADD', mth('MULTIPLY', mth('SUBTRACT', n1, .5), zacken*3.2), mth('MULTIPLY', mth('SUBTRACT', n2, .5), zacken*.55))), at.outputs['Fac'])
    t = mth('SMOOTH_MIN', mth('MULTIPLY', d, 28., cl=True), 1., .1); t = mth('MAXIMUM', t, 0.); rand = mth('MULTIPLY', t, mth('SUBTRACT', 1., mth('MULTIPLY', d, 7., cl=True)))        # rand: darker seam at the front
    fleck = mth('MULTIPLY', mth('SUBTRACT', noise(6, 4, .6), .47), 7., cl=True)          # blotches that stay when it is washed out
    lum = N.new('ShaderNodeRGBToBW'); L(im.outputs[0], lum.inputs[0]); bez = mth('ADD', mth('MULTIPLY', lum.outputs[0], .75), .25)
    grau = N.new('ShaderNodeCombineColor'); [L(bez, grau.inputs[i]) for i in range(3)]
    voll = mix(1., (*rgb('#8c1ac8'), 1), grau.outputs[0], 'MULTIPLY'); voll = mix(mth('MULTIPLY', rand, .75), voll, (*rgb(LILA_D), 1)); papier = mix(mth('MULTIPLY', bl, .76), im.outputs[0], (*rgb('#d9d5c6'), 1))
    rest = mth('MULTIPLY', t, mth('SUBTRACT', 1., mth('MULTIPLY', bl, mth('SUBTRACT', 1., mth('MULTIPLY', fleck, .75))))); c = mix(mth('MULTIPLY', rest, .96), papier, voll); L(c, I['Base Color'])
    L(mth('SUBTRACT', .62, mth('MULTIPLY', t, .36*nass)), I['Roughness']); L(mth('MULTIPLY', t, .55*nass), I['Coat Weight']); I['Coat Roughness'].default_value = .12
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .12; b.inputs['Distance'].default_value = .004; L(noise(120, 3), b.inputs['Height']); L(b.outputs[0], I['Normal']); kern._M[name] = m; return m
def wert_key(m, n, paare, art='weich'):
    s = m.node_tree.nodes[n].outputs[0]
    for f, v in paare: s.default_value = v; s.keyframe_insert('default_value', frame=f)
    for c in kurven(s):
        if n in c.data_path:
            for k in c.keyframe_points: k.interpolation = {'weich': 'SINE', 'linear': 'LINEAR'}[art]; k.easing = 'EASE_IN_OUT'
# ================================================================= banknotes
class Blaetter:
    """n closed thin sheets in one mesh. form(i, X, Y) -> (x, y, z) arrays gives the middle surface of sheet i (X 0..1.4, Y 0..0.75)"""
    def __init__(s, n, form, m, abst=None, dicke=.014, nx=44, ny=12, saat=0, b=1.4, h=.75, name='scheine'):
        s.n = n; s.dicke = dicke; s.X, s.Y = np.meshgrid(np.linspace(0, b, nx), np.linspace(0, h, ny)); g = nx*ny; idx = np.arange(g).reshape(ny, nx); q = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
        ring = np.concatenate([idx[0, :], idx[1:, -1], idx[-1, -2::-1], idx[-2:0:-1, 0]]); r2 = np.roll(ring, -1); seite = np.stack([ring+g, r2+g, r2, ring], -1); F1 = np.concatenate([q, q[:, ::-1]+g, seite]); F = np.concatenate([F1+i*2*g for i in range(n)])
        s.o = kern._mesh(name, np.zeros((n*2*g, 3)), F, m); me = s.o.data; s.g = g; lay = me.uv_layers.new(name='UV'); uv1 = np.stack([s.X/b, s.Y/h], -1).reshape(-1, 2); UV = np.concatenate([uv1, uv1]); li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); lay.data.foreach_set('uv', UV[li % (2*g)].astype('f4').ravel())
        k = len(F1); fl = np.ones(len(me.polygons), bool); fl[(np.arange(len(fl)) % k) >= 2*len(q)] = False; me.polygons.foreach_set('use_smooth', fl); e = s.o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(50)
        a = me.attributes.new('abst', 'FLOAT', 'POINT'); z = me.attributes.new('saat', 'FLOAT', 'POINT'); s.abst(abst or (lambda i, X, Y: X)); z.data.foreach_set('value', np.repeat(np.arange(n)*3.7+saat, 2*g).astype('f4')); s.form(form)
    def abst(s, fn): s.o.data.attributes['abst'].data.foreach_set('value', np.concatenate([np.tile(np.broadcast_to(fn(i, s.X, s.Y), s.X.shape).ravel(), 2) for i in range(s.n)]).astype('f4'))
    def form(s, fn):
        A = []
        for i in range(s.n):
            x, y, z = [np.broadcast_to(q, s.X.shape) for q in fn(i, s.X, s.Y)]; P = np.stack([x, y, z], -1); du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); nn = np.cross(du, dv); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)+1e-9; A += [(P+nn*s.dicke/2).reshape(-1, 3), (P-nn*s.dicke/2).reshape(-1, 3)]
        setze(s.o, np.concatenate(A))
# ================================================================= cartridge (dm): stands upright, nozzles at +x
PB, PH, PD = .56, 1.40, .26
def rundrand(x, b, h, r):          # half height of a rounded rectangle at |x|
    q = np.clip(np.abs(x)-(b/2-r), 0, r); return h/2-r+np.sqrt(np.clip(r*r-q*q, 0, None))
class Fuellung:
    """liquid in a flat box b x h x d (centre at 0): oberflaeche(x, frame) = height of the surface"""
    def __init__(s, b, h, d, r=.07, m=None, nx=64, k=40):
        s.b, s.h, s.d, s.r = b, h, d, r; t = np.linspace(0, PI, nx); s.x = -np.cos(t)*(b/2-.002); a = np.linspace(0, 2*PI, k, endpoint=False); e = 2/7; s.cy = np.sign(np.cos(a))*np.abs(np.cos(a))**e; s.cz = np.sign(np.sin(a))*np.abs(np.sin(a))**e
        F = [(i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j) for i in range(nx-1) for j in range(k)]+[tuple(range(k))[::-1], tuple(range((nx-1)*k, nx*k))]; s.o = kern._mesh('fuellung', np.zeros((nx*k, 3)), F, m or tinte_hell()); s.stelle(lambda x: x*0+h/2)
    def stelle(s, ob):
        zr = rundrand(s.x, s.b, s.h, s.r); top = np.clip(ob(s.x), -zr+.004, zr); c, w = (top-zr)/2, (top+zr)/2; dd = s.d/2*np.clip(rundrand(s.x, s.b, .2, min(s.r, .06))/.1, .3, 1)
        V = np.stack([np.repeat(s.x[:, None], len(s.cy), 1), dd[:, None]*s.cy, c[:, None]+w[:, None]*s.cz], -1); setze(s.o, V.reshape(-1, 3))
def patrone(quer=False, stand=None, huelle=True, duesen=True):
    """returns (group, Fuellung). quer = lies on its long side with the nozzles on top (then the local up is world up)"""
    b, h = (PH, PB) if quer else (PB, PH); w = .022; O = []
    if huelle:
        a = box((b, PD, h), (0, 0, 0), klarglas(), r=0); f1 = a.modifiers.new('ecken', 'BEVEL'); f1.width = .075; f1.segments = 5; f1.limit_method = 'ANGLE'; O.append(a)
        rahmen = [(x, 0) for x in ()]; pl = 'plastik_weiss'
        n = 40; q = [(b/2+.002-.075, h/2+.002-.075, 0), (-b/2-.002+.075, h/2+.002-.075, PI/2), (-b/2-.002+.075, -h/2-.002+.075, PI), (b/2+.002-.075, -h/2-.002+.075, 1.5*PI)]
        P = [(cx+.075*math.cos(a0+s*PI/12), 0, cz+.075*math.sin(a0+s*PI/12)) for cx, cz, a0 in q for s in range(7)]; O.append(schlauch(P, .013, mat('naht', '#dff2ff', .15, lack=.8), zyklisch=True))     # welded seam round the middle
    F = Fuellung(b-2*w, h-2*w, PD-2*w); O.append(F.o)
    if duesen:
        for i in range(8):
            p = -.56+i*.16; d = dreh([(0, 0), (.050, 0), (.050, .018), (.034, .026), (.030, .060), (.016, .088), (.009, .088), (.009, .06), (0, .06)], 'messing', 32, 'duese'); d.location = (p, 0, h/2) if quer else (b/2, 0, p)
            if not quer: d.rotation_euler = (0, PI/2, 0)
            O.append(d)
        st = dreh([(0, 0), (.055, 0), (.055, .05), (.045, .062), (0, .062)], 'plastik_weiss', 40, 'stopfen'); st.location = (-b/2, 0, 0) if quer else (0, 0, h/2); st.rotation_euler = (0, -PI/2, 0) if quer else (0, 0, 0); O.append(st)
    return gruppe(O), F
def blase(F, n=5, seed=1): return [kugel(random.Random(seed*9+i).uniform(.012, .026), (0, 0, 0), mat('blasen', '#a02fd0', .08, lack=1.), sub=3) for i in range(n)]
# ================================================================= cassette (dm), bottom at z = 0, camera looks along +y
KB, KT, KH, WD = 2.62, 1.06, 2.16, .05
PX, PZ = -.92, 1.30             # centre of the cartridge
SX, SY = -.22, -.375            # left front corner of the stack
SZ0, SZ1 = .66, 1.98
LACK = lambda: mat('kassettenlack', '#8794a3', .36, metall=.35, lack=.35, relief=.05, korn=120)
INNEN = lambda: mat('innenblech', '#c3ccd6', .38, metall=.75, relief=.05, korn=60)
SCHNITTF = lambda: mat('schnittflaeche', '#f2f5f8', .5, metall=.1)
def kassette(vorn=False, schlitz=True, feder=True):
    """body without lid; vorn=False: front long side cut away"""
    a = box((KB, KT, KH), (0, 0, KH/2), LACK(), r=0); f = a.modifiers.new('ecken', 'BEVEL'); f.width = .07; f.segments = 4; f.limit_method = 'ANGLE'
    i = box((KB-2*WD, KT-2*WD, KH), (0, 0, KH/2+WD), INNEN(), r=0); W = [i]
    if schlitz: W.append(box((.3, .84, .10), (KB/2, 0, SZ1-.01), INNEN(), r=0))
    if not vorn: W.append(box((KB+1, .3, KH+1), (0, -KT/2-.02, KH/2), SCHNITTF(), r=0))
    bohren(a, *W); O = [a]
    for z in (.45, .95, 1.45): O += [box((.02, KT-.30, .16), (s*(KB/2+.004), .04, z), LACK(), r=.012) for s in (-1, 1)]     # pressed ribs
    O += [zyl(.09, .06, (x, y, -.02), 'gummi') for x in (-1.1, 1.1) for y in (-.36, .36)]
    if vorn:
        O += [box((KB-.5, .025, .30), (0, -KT/2-.006, z), LACK(), r=.012) for z in (.42, .86, 1.30)]+[box((.62, .02, .26), (.72, -KT/2-.008, 1.78), 'plastik_weiss', r=.01)]
        O += [zyl(.035, .02, (x, -KT/2-.006, z), 'stahl', 'y') for x in (-1.2, 1.2) for z in (.12, 2.02)]
    # guide for the cartridge, pressure plate with springs
    sl = mat('fuehrung', '#5b6673', .4, metall=.6)
    O += [box((.66, .62, .035), (PX, .02, PZ-PH/2-.03), sl, r=.008), box((.03, .62, .30), (PX-PB/2-.03, .02, PZ-PH/2+.12), sl, r=.008), box((.03, .62, .16), (PX+PB/2+.03, .02, PZ-PH/2+.05), sl, r=.008)]+[zyl(.028, PZ-PH/2-.05-WD, (x, .1, (PZ-PH/2-.05+WD)/2), 'stahl') for x in (PX-.22, PX+.22)]
    O += [rolle(1.215, SZ1+.06), rolle(1.215, SZ1-.075)] if schlitz else []
    g = gruppe(O+W); return g
def druckplatte(z=SZ0):
    P = box((1.46, .80, .04), (SX+.7, 0, 0), mat('druckplatte', '#e08a1e', .35, lack=.4), r=.012); F = [];
    for x in (SX+.3, SX+1.1): F.append(schlauch([(x+.10*math.cos(q*PI/4), .10*math.sin(q*PI/4), q/72.) for q in range(73)], .014, 'stahl'))
    def stelle(z): P.location.z = z-.03; [(setattr(f.scale, 'z', z-.05-WD), setattr(f.location, 'z', WD)) for f in F]
    stelle(z); return [P]+F, stelle
def rolle(x, z, r=.058):
    o = [zyl(r, .60, (0, 0, 0), 'gummi', 'y'), zyl(.018, .9, (0, 0, 0), 'stahl', 'y')]+[zyl(r*1.02, .03, (0, y, 0), 'stahl', 'y') for y in (-.31, .31)]+[box((r*1.2, .012, .012), (0, -.33, 0), 'plastik_gelb', r=.004)]; g = gruppe(o); g.location = (x, 0, z); g.name = 'rolle'; return g
def deckel():
    """lid, hinge line at the origin (back edge); closed at rotation 0"""
    d = KT; O = [box((KB+.03, d+.03, .15), (0, -d/2, .075), LACK(), r=.05), box((KB-.4, d-.3, .03), (0, -d/2, .155), LACK(), r=.015), box((KB-.16, d-.16, .06), (0, -d/2, -.02), INNEN(), r=.02)]
    O += [schlauch([(-.42, -d/2, .16), (-.42, -d/2, .30), (-.34, -d/2, .38), (.34, -d/2, .38), (.42, -d/2, .30), (.42, -d/2, .16)], .045, 'plastik_schwarz')]+[zyl(.08, .03, (x, -d/2, .175), 'stahl') for x in (-.42, .42)]+[box((.24, .05, .20), (x, -d-.02, .03), 'stahl_matt', r=.015) for x in (-.8, .8)]
    O += [zyl(.045, .5, (x, .03, .0), 'stahl', 'x') for x in (-.8, .8)]; g = gruppe(O); g.location = (0, KT/2, KH); return g
def stapel(n=30, z0=SZ0, z1=SZ1, m=None, welle=.007, seed=1, dicke=.018, **k):
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, (n, 3)); jx = rng.normal(0, .007, n); jy = rng.normal(0, .008, n); zz = np.linspace(z0+.012, z1-.01, n)
    def form(i, X, Y, dz=0.): return SX+X+jx[i], SY+Y+jy[i], zz[i]+dz+welle*(np.sin(X*4.1+ph[i, 0])+.6*np.sin(X*9+ph[i, 1]+Y*3)+.5*np.sin(Y*7+ph[i, 2]))
    B = Blaetter(n, form, m or scheinmat(), dicke=dicke, **k); B.f0 = form; B.zz = zz; return B
def st(s=1.5, mitte=(0, 0, 1.1), **k): return studio(s=s, mitte=mitte, **{**dict(key=.95, fuell=.95, kante=.9), **k})
def in_kassette(g): g.location = (PX, .0, PZ); return g
def ruhig(F, h=.60, a=.004): jedes(lambda f: F.stelle(lambda x: h+a*np.sin(x*14+f*.5)))
# ================================================================= ink as a moving surface
class Spritzer:
    """particles (numpy) turned into one liquid surface per frame"""
    def __init__(s, lo, hi, vox=.016, m=None): s.lo = np.array(lo, float); s.dim = np.ceil((np.array(hi)-s.lo)/vox).astype(int); s.v = vox; s.glatt = 0; s.o = kern._mesh('spritzer', [(0, 0, 0)]*3, [(0, 1, 2)], m or tinte())
    def stelle(s, P, R):
        from skimage.measure import marching_cubes; G = np.zeros(s.dim, 'f4'); v = s.v
        if len(P):
            for a, b in ((0, .022), (.022, .04), (.04, .5)):
                k = (R > a) & (R <= b)
                if not k.any(): continue
                Q, r = P[k], R[k]; w = int(np.ceil(r.max()*2.1/v)); o = np.stack(np.meshgrid(*[np.arange(-w, w+1)]*3, indexing='ij'), -1).reshape(-1, 3); c = np.round((Q-s.lo)/v).astype(int); ix = c[:, None]+o[None]; d2 = (((ix*v+s.lo)-Q[:, None])**2).sum(-1)/(r[:, None]**2); w_ = np.exp(-d2*1.1).astype('f4'); ok = ((ix >= 1) & (ix < s.dim-1)).all(-1) & (w_ > .01); np.add.at(G, tuple(ix[ok].T), w_[ok])
        if s.glatt: from scipy.ndimage import gaussian_filter; G = gaussian_filter(G, s.glatt)
        iso = .24 if s.glatt else .333; old = s.o.data; me = bpy.data.meshes.new('spritzer')
        if G.max() > iso+.01: V, F, _, _ = marching_cubes(G, iso); me.from_pydata((V*v+s.lo).tolist(), [], F[:, ::-1].tolist()); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
        me.materials.append(old.materials[0]); s.o.data = me; bpy.data.meshes.remove(old)
def scherben(b, h, d, n=26, seed=3, m=None):      # irregular convex shards of a pane b x h (x, z), centre at 0
    rng = random.Random(seed); T = [[(-b/2, -h/2), (b/2, -h/2), (b/2, h/2), (-b/2, h/2)]]
    fl = lambda P: abs(sum(P[i][0]*P[(i+1) % len(P)][1]-P[(i+1) % len(P)][0]*P[i][1] for i in range(len(P))))/2
    while len(T) < n:
        T.sort(key=fl); P = T.pop(); cx, cz = [sum(p[k] for p in P)/len(P) for k in (0, 1)]; a = rng.uniform(0, PI); nx, nz = math.cos(a), math.sin(a); s = [(p[0]-cx)*nx+(p[1]-cz)*nz for p in P]; A, B = [], []
        for i, p in enumerate(P):
            q, u, v = P[(i+1) % len(P)], s[i], s[(i+1) % len(P)]; (A if u >= 0 else B).append(p)
            if u*v < 0: t = u/(u-v); x = (p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t); A.append(x); B.append(x)
        T += [A, B]
    O = []
    for P in T:
        cx, cz = [sum(p[k] for p in P)/len(P) for k in (0, 1)]; k = len(P); V = [((p[0]-cx)*.985, y, (p[1]-cz)*.985) for y in (-d/2, d/2) for p in P]; o = kern._mesh('scherbe', V, [tuple(range(k)), tuple(range(k, 2*k))[::-1]]+[(i, i+k, (i+1) % k+k, (i+1) % k) for i in range(k)], m or klarglas('scherbenglas', '#f6fbff', '#eef8ff'), glatt=False); O.append((o, cx, cz))
    return O
# ================================================================= shots
def s2(t):          # the cartridge itself
    st(1.0, (0, 0, 0), dreh=70); g, F = patrone(quer=True); k, fa = t.wort('kleine'), t.wort('Farbe')
    dreh_ = lambda f: weg([(1, -200), (k+12, -28), (fa, -14), (t.N, 14)], f); kipp = lambda f: 0 if f < fa-4 else 9*math.sin((f-fa+4)*.42)*math.exp(-(f-fa+4)/26)
    B = blase(F, 7, 2)
    for i, b in enumerate(B): b.parent = g
    def fn(f):
        g.rotation_euler = (0, math.radians(kipp(f)), math.radians(dreh_(f))); g.location = (0, 0, .04*math.sin(f*.12)); w = (dreh_(f+1)-dreh_(f-1))/2
        n = math.tan(math.radians(kipp(f-2.5)*1.9))+.010*w*math.cos(f*.5); ob = lambda x: .135+n*x+(.016+.010*min(3, abs(w)))*np.sin(x*7+f*.55)+(.020 if f > fa-4 else .004)*np.sin(x*15-f*.9); F.stelle(ob)
        for i, b in enumerate(B): u = ((f*.021*(1+.3*(i % 3))+i*.37) % 1); x = -.5+i*.165+.02*math.sin(f*.2+i); b.location = (x, -PD/2+.02, -.22+u*(float(ob(np.array([x]))[0])+.20)); b.scale = (.8, .5, .8)
    jedes(fn); kamera([(1, (.5, -4.9, 1.5), (0, 0, -.16)), (t.N, (.15, -4.8, 1.05), (0, 0, -.16))], 62)
def automat():
    """cash machine as a plain grey shape, front at y = 0, opening at the origin for the cassette"""
    g = mat('automat', '#aab4bf', .42, lack=.25); d = mat('automat_d', '#6f7b88', .4, lack=.2); a = box((6.4, 4, 13), (0, 2, 3.4), g, r=0); f = a.modifiers.new('ecken', 'BEVEL'); f.width = .45; f.segments = 6; f.limit_method = 'ANGLE'
    bohren(a, box((2.9, 2.6, 2.75), (0, .9, 1.22), mat('hoehle', '#39424d', .6), r=0), box((5.0, .9, 3.3), (0, 0, 7.3), d, r=0)); O = [a]
    O += [box((3.7, .1, 2.5), (-.4, .40, 7.45), 'plastik_schwarz', r=.05), box((3.4, .06, 2.2), (-.4, .34, 7.45), mat('schirm', '#3fb4f2', .2, leucht=.9), r=.04)]+[box((1.8, .03, .22), (-.9, .30, 8.0-i*.42), mat('schirmzeile', '#e9f8ff', .3, leucht=1.), r=.03) for i in range(4)]+[box((.5, .03, .22), (.85, .30, 8.0-i*.42), 'plastik_gelb', r=.03) for i in range(4)]
    O += [box((2.0, .3, 1.4), (-1.1, -.12, 4.6), d, r=.08)]+[box((.36, .12, .24), (-1.72+(i % 4)*.42, -.32, 5.02-(i//4)*.32), ['plastik_weiss', 'plastik_weiss', 'plastik_weiss', ['plastik_rot', 'plastik_gelb', 'licht_gruen', 'plastik_grau'][i//4]][i % 4], r=.03) for i in range(16)]
    O += [box((1.7, .16, .34), (1.55, -.03, 4.35), d, r=.06), box((1.45, .1, .09), (1.55, -.10, 4.35), 'plastik_schwarz', r=.02), box((1.1, .16, .5), (1.55, -.03, 5.1), d, r=.06), box((.8, .1, .05), (1.55, -.10, 5.1), 'licht_gruen', r=.01)]
    O += [box((5.6, .06, .10), (0, -.01, 3.35), d, r=.02), box((3.05, .10, .08), (0, -.02, 2.64), 'stahl_matt', r=.02)]+[box((.08, .10, 2.7), (s*1.50, -.02, 1.25), 'stahl_matt', r=.02) for s in (-1, 1)]; return gruppe(O)
def s3(t):          # out of the machine, then the cartridge drops into its place
    st(3.2, (0, -2.6, 2.5), key=.8); ga, gk = t.wort('Geldautomaten'), t.wort('Geldkassette'); au = automat(); k = kassette(); P, _ = druckplatte(); s = stapel(34); g, F = patrone(); d = deckel(); d.rotation_euler = (math.radians(-104), 0, 0); alles = gruppe([k, s.o, d]+P); ruhig(F)
    y0, y1 = 1.0, -5.2; Y = lambda f: weg([(1, y0), (ga-6, y0-.25), (ga+24, y1), (t.N, y1)], f); auf = lambda f: 0 if f > ga+14 else 1
    def fn(f):
        y = Y(f); alles.location = (0, y, 0); z = weg([(1, 2.6), (gk-14, 2.6), (gk+5, -.03), (gk+8, .012), (gk+11, 0)], f); g.location = (PX, y, PZ+z); d.rotation_euler.x = math.radians(-weg([(1, 0), (ga+12, 0), (ga+26, 108), (t.N, 104)], f))
    jedes(fn); sichtbar_g(g, [(1, False), (gk-15, True)])
    kamera([(1, (1.6, -19.5, 6.4), (.0, 0, 4.3)), (ga, (1.4, -16.5, 4.9), (0, -.6, 3.3)), (ga+26, (.9, -13.0, 2.9), (0, y1, 1.45)), (gk+4, (.5, -14.6, 3.6), (0, y1, 1.35)), (t.N, (.25, -13.9, 3.2), (0, y1, 1.22))], 62)
def sichtbar_g(g, paare): [sichtbar(o, paare) for o in g.children_recursive if o.type != 'EMPTY']
def s4(t):          # everyday: notes leave one by one, the cartridge rests
    st(1.5, (.2, 0, 1.1)); al, sti = t.wort('Alltag'), t.wort('still'); k = kassette(); P, pl = druckplatte(); d = deckel(); g, F = patrone(); in_kassette(g); T = 9; n = 30; s = stapel(n, dicke=.016); m = scheinmat(); E = [Blaetter(1, lambda i, X, Y: (X, Y, X*0), m, dicke=.012, saat=50+i) for i in range(8)]
    ph = np.linspace(SZ0, SZ1, n); R = [o for o in k.children if o.name.startswith('rolle')]; dz = (SZ1-SZ0)/n
    def fn(f):
        ab = max(0, (f+5))/T; sink = ab*dz*.8; pl(SZ0+sink); u = ab % 1
        s.form(lambda i, X, Y: (lambda q: (q[0], q[1], np.minimum(q[2]+sink, SZ1-.012-.0001*(n-i))))(s.f0(i, X, Y)))
        for j, e in enumerate(E):
            w = ab-j; x = max(0., w)**1.5*.62 if w < 2.2 else .62*2.2**1.5+(w-2.2)*1.38
            e.form(lambda i, X, Y: (SX+X+x, SY+Y, SZ1+.004-.0*X-.16*np.clip(SX+X+x-1.55, 0, 9)**2+(.012*np.sin(X*5+f*.5) if w > 0 else 0))); e.o.hide_render = w < 0
        for q, r in enumerate(R): r.rotation_euler = (0, (1 if q == 0 else -1)*f*.42, 0)
        F.stelle(lambda x: .60+.006*np.sin(x*14+f*.45))
    jedes(fn)
    kamera([(1, (1.75, -4.7, 2.75), (.80, 0, 1.62)), (al+6, (1.4, -4.9, 2.6), (.55, 0, 1.45)), (sti+4, (-.50, -4.7, 2.05), (-.42, 0, 1.28)), (t.N, (-.85, -4.2, 1.95), (-.50, 0, 1.24))], 56)
def s5(t):          # nobody and no tool in the picture; how it is triggered is left out on purpose
    st(1.6, (0, 0, 1.2), dreh=60); br, au = t.wort('bricht'), t.wort('auf'); k = kassette(True); P, _ = druckplatte(); s = stapel(34); d = deckel(); g, F = patrone(); in_kassette(g); G = gruppe([k, s.o, d, g]+P)
    gl = mat('warnglut', '#ff1c10', .4, leucht=1.); gl.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0; e = gl.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    ring = schlauch([(PX+sx*(PB/2-.05)+.075*math.cos(a), sy*(PD/2-.05)+.075*math.sin(a), PZ+PH/2-.10) for sx, sy, a0 in ((1, 1, 0), (-1, 1, PI/2), (-1, -1, PI), (1, -1, 1.5*PI)) for a in (a0+q*PI/12 for q in range(7))], .020, gl, zyklisch=True); ring.parent = G
    from common import area; rl = area(Vector((PX+.1, -.1, 2.9)), Vector((PX, 0, 2.0)), .5, 1, (1, .08, .03), 'rot'); rl.visible_camera = False; rl.data.energy = 0
    def fn(f):
        r = sum(math.exp(-(f-q)/3.)*math.sin((f-q)*2.1)*a for q, a in ((2, .35), (14, .5), (br, 1.6), (br+7, 1.)) if f >= q); G.location = (.030*r, 0, .012*abs(r)); G.rotation_euler = (0, math.radians(1.6*r), math.radians(-.8*r)); a = weg([(1, 0), (br+1, 0), (br+6, 96), (br+10, 84), (br+14, 91), (t.N, 90)], f); d.rotation_euler = (math.radians(-a), 0, 0)
        p = 0 if f < br+6 else (.55+.45*math.sin((f-br)*.85))*min(1, (f-br-6)/5)*(1.4 if f > au else 1); e.default_value = 9*p; rl.data.energy = 26*p; F.stelle(lambda x: .60+(.004+.02*abs(r))*np.sin(x*12+f*1.1))
    jedes(fn); kamera([(1, (2.7, -6.9, 4.5), (0, 0, 1.18)), (br, (2.3, -6.2, 4.6), (0, 0, 1.25)), (au-3, (.45, -2.9, 5.2), (-.45, 0, 1.70)), (t.N, (-.55, -1.55, 4.5), (-.72, -.12, 1.72))], 56)
def farbstoss(t, los, N, seed=4):    # all ink particles for the burst, positions per frame (dm). Returns list of (P, R)
    rng = np.random.default_rng(seed); xa, xs = PX+PB/2+.09, SX-.01; P = []; V = []; R = []; B = []; A = []; S = []
    def neu(p, v, r, a, s): P.append(p); V.append(v); R.append(r); B.append(np.zeros(len(p))); A.append(np.full(len(p), a)); S.append(np.full(len(p), s))
    dz = [-.56+i*.16 for i in range(8)]; f_ = []
    for f in np.arange(los-1, N+.01, 1/3):          # jets: 3 emissions per frame
        kraft = float(np.interp(f, [los-1, los+2, los+24, los+42], [.5, 1, .8, .30])); n = 5
        for i in dz: k = rng.normal(0, 1, (n, 3)); neu(np.array((xa, 0, PZ+i))+k*(.006, .012, .012), np.array((.075, 0, .003*np.sin(f*.7+i*9)))*kraft+k*(.0016, .0020, .0020), rng.uniform(.022, .034, n)*(.65+.35*kraft), f, 0)
    n = 2600; q = rng.uniform(-.5, .5, (n, 3))*(PB-.06, PD-.06, PH-.06); d = q*(1.1, 3.2, .8)+rng.normal(0, .22, (n, 3)); d[:, 1] -= .22; d /= np.linalg.norm(d, axis=1)[:, None]+.12; w = lambda a, b, c, e: np.sin(q @ np.array((a, b, c))+e); tempo_ = .025*(1+.75*w(9, 4, 6, 1)*w(-5, 3, 8, 2)+.45*w(17, 9, -13, .4)).clip(.12)
    neu(q+(PX, 0, PZ), d*tempo_[:, None]*(.8+rng.gamma(3, .08, (n, 1)))+.006*np.stack([w(11, 0, 9, 0), w(7, 5, -9, 2), w(-9, 6, 7, 4)], 1), rng.choice([.016, .030, .044], n, p=[.40, .38, .22]), los, 1)
    P, V, R, A, S = [np.concatenate(z) for z in (P, V, R, A, S)]; tot = np.zeros(len(P)); fest = np.zeros(len(P), bool); r0 = rng.uniform(0, 1, len(P)); L = []
    for f in range(1, N+1):
        act = (A <= f) & (tot < 1); dt = np.clip(f-A[act], 0, 1)[:, None]; p, v = P[act], V[act]; v = v*.985; v[:, 2] -= .0011; p = p+v*dt; hit = (p[:, 0] > xs) & (V[act][:, 0] > 0) & (np.abs(p[:, 1]) < .40) & (p[:, 2] > SZ0-.02) & (p[:, 2] < SZ1+.02) & ~fest[act]; u = r0[act]
        fr = hit & (u < .62); zu = hit & (u >= .62); ang = rng.uniform(0, 2*PI, len(p)); sp = rng.gamma(2, .010, len(p))
        v[fr] = np.stack([0*ang, np.cos(ang)*sp-.006, np.sin(ang)*sp], 1)[fr]*.75; v[zu] = np.stack([-sp*1.1, np.cos(ang)*sp*1.5-.014, np.sin(ang)*sp*1.5], 1)[zu]; p[hit, 0] = xs-.012
        ix = np.nonzero(act)[0]; fest[ix[fr]] = True; P[act], V[act] = p, v; a = fest & (tot < 1); V[a, 0] = 0; V[a, 1:] *= .86; V[a, 2] -= .0012; R[a] *= .992; tot[(P[:, 2] < .02) | (P[:, 1] < -1.9)] = 1; k = (A <= f) & (tot < 1) & (R > .008); w = np.clip((f-A[k])/2, .3, 1)
        vk = V[k]; sp_ = np.linalg.norm(vk, axis=1); f3 = np.clip(sp_/.02, 0, 1)*(1-.5*fest[k]); u_ = vk/(sp_[:, None]+1e-6)*(R[k]*1.15*f3)[:, None]; L.append((np.concatenate([P[k], P[k]+u_, P[k]-u_*1.3]), np.concatenate([R[k]*w, R[k]*w*.80, R[k]*w*.62])))
    return L
def s6(t):          # hero shot: the cartridge bursts, ink shoots between the notes and creeps into the paper from the edge
    st(1.5, (0, 0, 1.3), key=1.05, dreh=50); sp, zw = t.wort('spritzt'), t.wort('zwischen'); los = sp-4; N = t.N; k = kassette(); P, _ = druckplatte(); n = 24; m = scheinmat('schein_s6', -1, zacken=.13); s = stapel(n, m=m, welle=.008, dicke=.017, nx=60, ny=16); g, F = patrone(huelle=False); in_kassette(g); rng = np.random.default_rng(5)
    ver = rng.uniform(-.16, .20, n); s.abst(lambda i, X, Y: X+ver[i]-.10*np.cos((Y/.75-.35)*2.2)); front = lambda f: weg([(1, -.6), (los+4, -.30), (zw, .36), (N, 1.04)], f); wert_key(m, 'front', [(f, front(f)) for f in range(1, N+1, 2)], 'linear')
    # tongues of ink in the gaps
    nx, ny = 54, 12; gx = np.linspace(0, 1, nx); Yk = np.linspace(-.02, .77, ny); q = np.arange(nx*ny).reshape(ny, nx); fa = np.stack([q[:-1, :-1], q[:-1, 1:], q[1:, 1:], q[1:, :-1]], -1).reshape(-1, 4); g2 = nx*ny; ra = np.concatenate([q[0, :], q[1:, -1], q[-1, -2::-1], q[-2:0:-1, 0]]); r2 = np.roll(ra, -1); F1 = np.concatenate([fa, fa[:, ::-1]+g2, np.stack([ra+g2, r2+g2, r2, ra], -1)]); ng = n-1
    Z = kern._mesh('zungen', np.zeros((ng*2*g2, 3)), np.concatenate([F1+i*2*g2 for i in range(ng)]), tinte()); vz = rng.uniform(-.22, .16, ng); pz = rng.uniform(0, 6.28, (ng, 3)); sg = kern  # noqa
    spr = Spritzer((-1.75, -1.6, .0), (.35, .75, 2.75), .015); spr.glatt = 1.6; L = farbstoss(t, los, N); H = scherben(PB, PH, .022, 24); H2 = scherben(PB, PH, .022, 10, 8); rs = random.Random(7); W = []
    for (o, cx, cz), y in [(h, -PD/2) for h in H]+[(h, PD/2) for h in H2]: W.append((o, Vector((PX+cx, y, PZ+cz)), Vector((cx*.045+rs.uniform(-.010, .012), -.030-rs.uniform(0, .030) if y < 0 else .008, cz*.030+rs.uniform(-.004, .014))), Vector([rs.uniform(-.13, .13) for _ in range(3)])))
    D = [o for o in g.children if o.name.startswith('duese')]
    def fn(f):
        a = max(0, f-los); fl = math.exp(-a/16)*(a > 0)
        def form(i, X, Y): x, y, z = s.f0(i, X, Y); return x, y, z+.020*fl*np.exp(-X*3.2)*np.sin(f*1.25+i*1.9+Y*4)+.004*(a > 0)*np.sin(X*7-f*.35+i)*np.exp(-((X-front(f))/.3)**2)
        s.form(form); V = []
        for i in range(ng):
            z1, z2 = [form(j, *np.meshgrid(gx, Yk))[2] for j in (i, i+1)]; r_ = (front(f)+vz[i]+.09)+.10*np.sin(Yk*6+pz[i, 0])*1+.05*np.sin(Yk*15+pz[i, 1]+f*.05); r_ = np.clip(r_, 0, 1.36)[:, None]; X = r_*gx[None]; _, _, z1 = form(i, X, np.repeat(Yk[:, None], nx, 1)); _, _, z2 = form(i+1, X, np.repeat(Yk[:, None], nx, 1)); c = (z1+z2)/2; pr = np.sqrt(np.clip((r_-X)/.055, 0, 1))*np.clip(r_/.05, 0, 1)*np.clip(.80+.22*np.sin(X*11+pz[i, 2]), 0, .93); hh = np.clip((z2-z1)/2-.0085, .001, 1)*pr
            yy = SY+.004+Yk[:, None]*(.99)+.012*np.sin(X*9+pz[i, 2])*(Yk[:, None] < 0); V += [np.stack([SX-.004+X, yy, c+hh], -1).reshape(-1, 3), np.stack([SX-.004+X, yy, c-hh], -1).reshape(-1, 3)]
        setze(Z, np.concatenate(V)); Z.hide_render = f < los+4; spr.stelle(*L[f-1]); F.stelle(lambda x: weg([(1, .62), (los, .62), (los+9, .12), (N, -.62)], f)+(.01+.10*fl)*np.sin(x*11+f*.8)); F.o.scale = (1-.10*min(1, a/10), 1, 1)
        for o, p, v, w in W: b = a+(a > 0)*0; ruck = .0 if a > 0 else .006*max(0, f/los); o.location = p+v*b+Vector((0, -ruck, -.0009*b*b)); o.rotation_euler = w*b
        for i, d in enumerate(D): d.location.x = PB/2+.02*fl*math.sin(f*2+i)
    jedes(fn)
    kamera([(1, (-.95, -4.6, 1.95), (-.72, 0, 1.30)), (los+3, (-.85, -4.5, 1.98), (-.62, 0, 1.28)), (zw, (.10, -4.0, 2.2), (-.12, 0, 1.30)), (N, (.85, -3.7, 2.35), (.38, 0, 1.36))], 58)

def fasern(n, L=.55, r=.011, seed=1, halb=1.05, z=(-.10, .0), m=None):       # felt of paper fibres (scene: 1 unit = 1 cm)
    rng = np.random.default_rng(seed); c = bpy.data.curves.new('fasern', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 1; c.resolution_u = 3; k = 9
    for i in range(n):
        p = rng.uniform(-halb, halb, 2)*(1, 1.55); a = rng.uniform(0, PI); kr = rng.normal(0, 1.5); l = L*rng.uniform(.6, 1.6); z0 = rng.uniform(*z); ph = rng.uniform(0, 6); u = np.linspace(-.5, .5, k); w = a+kr*u; d = np.cumsum(np.stack([np.cos(w), np.sin(w)], 1)*l/k, 0); d -= d[k//2]
        s = c.splines.new('NURBS'); s.points.add(k-1); s.order_u = 4; s.use_endpoint_u = True; co = np.ones((k, 4), 'f4'); co[:, :2] = p+d; co[:, 2] = z0+.018*np.sin(u*9+ph); s.points.foreach_set('co', co.ravel()); s.points.foreach_set('radius', (rng.uniform(.6, 1.5)*(1-.45*np.abs(u*2)**3)).astype('f4'))
    o = bpy.data.objects.new('fasern', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def fasermat():     # fibres turn violet inside a star-shaped front round the origin (value node 'front' = radius)
    m = mat('faser', '#fdfcf6', .7); nt = m.node_tree; N = nt.nodes; L = nt.links.new; P = N['Principled BSDF']
    def mth(op, a, b=0., cl=False):
        q = N.new('ShaderNodeMath'); q.operation = op; q.use_clamp = cl
        for i, x in enumerate((a, b)): L(x, q.inputs[i]) if hasattr(x, 'links') else setattr(q.inputs[i], 'default_value', x)
        return q.outputs[0]
    g = N.new('ShaderNodeNewGeometry').outputs['Position']; s = N.new('ShaderNodeSeparateXYZ'); L(g, s.inputs[0]); r = mth('SQRT', mth('ADD', mth('MULTIPLY', s.outputs[0], s.outputs[0]), mth('MULTIPLY', s.outputs[1], s.outputs[1]))); w = mth('ARCTAN2', s.outputs[1], s.outputs[0])
    f = N.new('ShaderNodeValue'); f.name = 'front'; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 7; n.inputs['Detail'].default_value = 4; L(g, n.inputs[0]); stern = mth('ADD', mth('MULTIPLY', mth('SINE', mth('MULTIPLY', w, 9)), .06), mth('MULTIPLY', mth('SINE', mth('ADD', mth('MULTIPLY', w, 23), 1)), .055))
    R = mth('MULTIPLY', f.outputs[0], mth('ADD', 1, mth('ADD', stern, mth('MULTIPLY', mth('SUBTRACT', n.outputs[0], .5), .9)))); d = mth('SUBTRACT', R, r); t = mth('MULTIPLY', d, 22, True); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; q = {i.identifier: i for i in x.inputs}
    c2 = N.new('ShaderNodeMix'); c2.data_type = 'RGBA'; q2 = {i.identifier: i for i in c2.inputs}; L(mth('MULTIPLY', d, 3.5, True), q2['Factor_Float']); q2['A_Color'].default_value = (*rgb('#b04be6'), 1); q2['B_Color'].default_value = (*rgb('#8112bd'), 1); L(next(o for o in c2.outputs if o.identifier == 'Result_Color'), q['B_Color'])
    q['A_Color'].default_value = (*rgb('#fdfcf6'), 1); L(t, q['Factor_Float']); L(next(o for o in x.outputs if o.identifier == 'Result_Color'), P.inputs['Base Color']); L(mth('SUBTRACT', .7, mth('MULTIPLY', t, .35)), P.inputs['Roughness']); return m
def tuchfinger():       # finger wrapped in a white cloth, tip at the origin, pointing down -z; folds run up
    def fn(u, v):
        a = 2*PI*u; s = v*2.3; r = .40*math.sin(min(s/.46, PI/2)) if s < .72 else .40; r = .40*math.sin(min(1, s/.62)*PI/2)+max(0, s-.62)*.13; z = .42*(1-math.cos(min(1, s/.62)*PI/2))+max(0, s-.62)*1.0; k = max(0, min(1, (s-.35)/.9)); r *= 1+k*(.20*math.sin(a*6+1.5*s)+.10*math.sin(a*11-s*2+1)); return (r*math.cos(a)*1.12, r*math.sin(a), z)
    return flaeche(fn, 160, 90, mat('tuch', '#dfe6ec', .95, relief=.9, korn=34), 'tuch', zu_u=True)
def s7(t):          # paper fibres, 1 unit = 1 cm: the drop sinks in and creeps outwards; the cloth takes nothing away
    st(1.2, (0, 0, 0), key=1.0, fuell=.8, dreh=20); zi, ble = t.wort('zieht'), t.wort('bleibt'); m = fasermat(); fasern(3000, L=.50, seed=1, z=(-.14, -.06), m=m, r=.0075); fasern(2600, L=.60, seed=2, z=(-.06, .01), m=m, r=.0062); fasern(160, L=.8, seed=5, z=(.01, .04), m=m, r=.0045); b = box((8, 8, .05), (0, 0, -.19), m, r=0)
    wert_key(m, 'front', [(1, .16), (zi, .20), (zi+8, .42), (t.wort('ein')+6, .72), (ble, .80), (t.N, .90)]); T = kugel(.34, (0, 0, 0), tinte(), sub=5); V0 = np.array([v.co for v in T.data.vertices]); w = np.arctan2(V0[:, 1], V0[:, 0])
    def fn(f):
        h = weg([(1, 1.0), (zi, .92), (zi+20, .02), (t.N, -.3)], f); br = weg([(1, .92), (zi, 1.), (zi+20, 1.35)], f); V = V0.copy(); V[:, 2] = np.where(V[:, 2] > 0, V[:, 2]*.78*max(h, 0)*(1+.05*math.sin(f*.9)), V[:, 2]*.2); V[:, :2] *= (br*(1+.05*np.sin(w*5+1)+.04*np.sin(w*8)))[:, None]; V[:, 2] += .03-.10*(1-min(1, h*2)); setze(T, V); T.hide_render = h < .03
    jedes(fn); c = tuchfinger(); c.scale = (.72,)*3; f0 = ble-7; c.rotation_euler = (math.radians(-32), math.radians(24), 0)
    key(c, 'location', [(1, (2.6, 1.0, 1.2)), (f0, (2.4, .9, .9)), (ble-1, (.95, .28, .06)), (ble+5, (-.62, -.12, .05)), (ble+11, (.55, .16, .05)), (t.N, (.95, .55, .50))])
    kamera([(1, (.10, -1.6, 4.0), (0, .02, 0)), (ble-4, (.0, -1.15, 3.15), (0, .0, 0)), (t.N, (-.05, -1.45, 4.0), (.04, .02, .0))], 58)
def s8(t):          # washed out is just as suspicious (no agents, no recipe)
    st(1.7, (0, 0, .4), key=1.); aw, bl, ve = t.wort('Auswaschen'), t.wort('Blasse'), t.wort('verdächtig'); R = 1.42
    dreh([(0, 0), (.9, 0), (1.25, .14), (R, .52), (R+.03, .82), (R-.03, .83), (R-.06, .53), (1.19, .19), (.88, .05), (0, .05)], klarglas('schalenglas', '#f6fcff', '#d8eeff'), 128, 'schale'); zyl(2.0, .12, (0, 0, -.062), mat('tisch', '#eef4f8', .3, lack=.3, leucht=.25), kante=.03)
    r_ = np.linspace(0, 1, 40); a_ = np.linspace(0, 2*PI, 96, endpoint=False); wf = kern._mesh('wasser', np.zeros((40*96, 3)), [(i*96+j, i*96+(j+1) % 96, (i+1)*96+(j+1) % 96, (i+1)*96+j) for i in range(39) for j in range(96)], klarglas('wasserfl', '#dcf3ff', '#ffffff')); RR, AA = np.meshgrid(r_*1.34, a_, indexing='ij')
    lm = scheinmat('schein_nass', 9, nass=1.); wert_key(lm, 'blass', [(1, 0), (bl-3, .10), (bl+16, 1.), (t.N, 1.)]); sauber = scheinmat('schein_sauber', -9)
    N1 = Blaetter(1, lambda i, X, Y: (X, Y, X*0), lm, dicke=.012, nx=60, ny=30, saat=4); N2 = Blaetter(1, lambda i, X, Y: (X, Y, X*0), sauber, dicke=.012, nx=60, ny=30, saat=9); hoch = bl+20
    wolke = Spritzer((-1.3, -1.3, .05), (1.3, 1.3, .7), .03, mat('schlieren', '#b45ae6', .4, alpha=.55)); rng = np.random.default_rng(3); q0 = rng.uniform(-.5, .5, (260, 3))*(1.3, .7, .05)
    def fn(f):
        e = float(sm((f-hoch)/14)); s_ = min(1, max(0, (f-aw+3)/5))*math.exp(-max(0, f-aw-14)/22)+.18
        w = .030*s_*np.sin(RR*np.cos(AA)*4-f*.62)+.018*s_*np.sin(RR*np.sin(AA)*6+f*.5); setze(wf, np.stack([RR*np.cos(AA), RR*np.sin(AA), .60+w], -1))
        def form(i, X, Y):
            x, y = X-.7, Y-.375; z = .575+.045*s_*np.sin(x*4-f*.62)+.03*np.sin(y*6+f*.3)*s_; sw = math.radians(14*math.sin(f*.13)); xa, ya, za = x*math.cos(sw)-y*math.sin(sw), x*math.sin(sw)+y*math.cos(sw), z
            zb = 1.16+y*.93+.018*np.sin(x*5+f*.1); xb = x*.99; yb = -.15+.30*y+.05*np.sin(x*3.3+.6+f*.05); return xa*(1-e)+xb*e, ya*(1-e)+yb*e, za*(1-e)+zb*e+.25*math.sin(e*PI)
        N1.form(form); k = float(sm((f-hoch-3)/12)); N2.form(lambda i, X, Y: (X-.7+(1-k)*3.2, .14+.30*(Y-.375)+.03*np.sin(X*3), 2.00+(Y-.375)*.95+.012*np.sin(X*4+f*.1)))
        a = max(0, f-aw); p = q0.copy(); an = .02*a*(1.2-np.hypot(q0[:, 0], q0[:, 1])); p[:, 0], p[:, 1] = q0[:, 0]*np.cos(an)-q0[:, 1]*np.sin(an), q0[:, 0]*np.sin(an)+q0[:, 1]*np.cos(an); p[:, :2] *= 1+.004*a; p[:, 2] = .5-.004*a*(1+np.sin(q0[:, 0]*9)); wolke.stelle(np.clip(p, -1.2, 1.2), np.full(260, .035*min(1, a/8)*max(0, 1-a/60)+1e-3))
    jedes(fn); tr = [kugel(.022, (0, 0, 0), mat('troepfchen', '#cba6e6', .05, lack=1.), (1, 1, 1.35), 3) for _ in range(5)]
    for i, o in enumerate(tr):
        a = hoch+12+i*4; x = -.5+i*.24; key(o, 'location', [(1, (x, -.27, .82)), (a, (x, -.27, .80)), (a+7, (x, -.27, .55))], 'rein'); sichtbar(o, [(1, False), (a-3, True), (a+7, False)])
    kamera([(1, (.5, -4.9, 4.9), (0, 0, .48)), (bl+8, (.2, -3.8, 3.9), (0, 0, .50)), (hoch+13, (.1, -6.0, 2.5), (0, 0, 1.22)), (t.N, (-.15, -5.6, 2.3), (0, 0, 1.28))], 60)
def s10(t):         # steel did not stop the thief: the open empty safe, then the last drop
    st(2.2, (0, 0, 1.0), key=.9); sa, ti = t.wort('Stahl'), t.wort('Tinte'); B = box((2.5, 2.2, 2.6), (-1.75, .6, 1.38), 'stahl_matt', r=0); fs = B.modifiers.new('e', 'BEVEL'); fs.width = .12; fs.segments = 5; fs.limit_method = 'ANGLE'; bohren(B, zyl(.90, 1.7, (-1.75, -.3, 1.38), 'dunkelstahl', 'y'), zyl(.99, .3, (-1.75, -.5, 1.38), 'stahl', 'y')); es = B.modifiers.new('k', 'EDGE_SPLIT'); es.split_angle = math.radians(25); zyl(4.6, .12, (0, .6, -.062), mat('tisch', '#e7f0f6', .22, lack=.5), kante=.03)
    [zyl(.16, .1, (-1.75+x, .6+y, .04), 'gummi') for x in (-.95, .95) for y in (-.8, .8)]; [zyl(.05, .04, (-1.75+x, -.50, 1.38+z), 'stahl', 'y') for x in (-1.08, 1.08) for z in (-1.1, 1.1)]
    T = [zyl(.95, .20, (0, 0, 0), 'stahl', 'y'), zyl(.86, .30, (0, .16, 0), 'stahl_matt', 'y'), rohr(.80, .70, .05, (0, -.12, 0), 'messing', 'y'), zyl(.16, .22, (0, -.16, 0), 'stahl', 'y'), rohr(.42, .36, .06, (0, -.26, 0), 'messing', 'y')]+[box((.80, .045, .05), (0, -.26, 0), 'messing', r=.02) for _ in range(3)]+[zyl(.06, .16, (.88*math.cos(a), .20, .88*math.sin(a)), 'stahl', 'y') for a in np.linspace(0, 2*PI, 12, endpoint=False)]
    for i in range(3): T[5+i].rotation_euler = (0, i*PI/3, 0)
    rad = gruppe(T[3:8]); tg = gruppe(T[:3]+T[8:]+[rad], (-.95, 0, 0)); tg.location = (-2.70, -.55, 1.38); A_ = [box((.16, .16, .36), (-2.86, -.60, 1.38+z), 'stahl', r=.03) for z in (-.45, .45)]
    key(tg, 'rotation_euler', [(1, (0, 0, math.radians(-12))), (t.wort('kein')-4, (0, 0, math.radians(-30))), (sa+10, (0, 0, math.radians(-118))), (sa+18, (0, 0, math.radians(-112)))]); key(rad, 'rotation_euler', [(1, (0, 0, 0)), (sa, (0, 3.6, 0))])
    g, F = patrone(quer=False); F.stelle(lambda x: -.655+.004*np.sin(x*20)); g.location = (1.55, .15, 1.02); g.rotation_euler = (0, math.radians(52), math.radians(-14))      # hangs tilted over the puddle on a small stand
    zyl(.045, 1.10, (1.62, 1.55, .55), 'stahl'); zyl(.30, .07, (1.62, 1.55, .035), 'stahl_matt'); zyl(.04, 1.40, (1.60, .90, 1.02), 'stahl', 'y'); kl = box((.66, .33, .09), (0, 0, .05), 'stahl_matt', r=.02); kl.parent = g
    bpy.context.view_layer.update(); D = [o for o in g.children if o.name.startswith('duese')]; du = D[0]; p = du.matrix_world @ Vector((0, 0, .09)); px, py = p.x, p.y; c0 = (px-.05, py-.15)
    r_ = np.linspace(0, 1, 90); a_ = np.linspace(0, 2*PI, 160, endpoint=False); RR, AA = np.meshgrid(r_, a_, indexing='ij'); U = 1.02*(1+.11*np.sin(AA*3+1)+.06*np.sin(AA*5+2)+.03*np.sin(AA*9)); pf = kern._mesh('pfuetze', np.zeros((90*160, 3)), [(i*160+j, i*160+(j+1) % 160, (i+1)*160+(j+1) % 160, (i+1)*160+j) for i in range(89) for j in range(160)], tinte()); [kugel(q, (c0[0]+x, c0[1]+y, .0), tinte(), (1, 1, .3), 3) for q, x, y in ((.07, -1.2, -.35), (.04, -1.32, -.1), (.05, .95, -.75), (.035, .5, -1.1), (.06, 1.25, .1))]
    tr = kugel(.055, (0, 0, 0), tinte(), sub=4); los = ti-9; auf = ti+1
    def fn(f):
        X, Y = c0[0]+RR*U*np.cos(AA), c0[1]+RR*U*np.sin(AA); d = np.hypot(X-px, Y-py); h = .035*np.sqrt(np.clip((1-RR)*7, 0, 1))
        for q in (auf-34, auf): b = f-q; h = h+(.030*np.exp(-b/14)*np.sin(d*24-b*1.15)*np.exp(-np.clip(d-b*.055, 0, 9)/.05)*np.exp(-d*1.1)*np.clip(1-RR**6, 0, 1) if b > 0 else 0)
        setze(pf, np.stack([X, Y, h], -1)); u = max(0, f-los); w = min(1, max(0, f-(los-26))/26); z = p.z-.03*w if u == 0 else p.z-.03-.0085*u*u; tr.location = (px, py, z); s_ = .25+.75*w; tr.scale = (s_, s_, s_*(1+.35*min(1, u/3)*(u > 0)+.2)); tr.hide_render = z < .03 or f > auf+2
    jedes(fn)
    kamera([(1, (-1.5, -9.0, 2.9), (-1.95, 0, .85)), (sa+8, (-1.2, -10.4, 2.9), (-2.32, 0, .75)), (ti-3, (1.1, -6.2, 2.9), (1.42, 0, .62)), (t.N, (1.2, -4.8, 2.4), (1.40, 0, .45))], 58)

# ================================================================= people (metres)
def faecher(n=11, m=None):      # fan of notes held at the lower end; origin = grip point, front -Y. Returns (object, set(spread 0..1, frame))
    m = m or scheinmat('schein_faecher', -.2, zacken=.05, nass=.45); B = Blaetter(n, lambda i, X, Y: (X, Y, X*0), m, abst=lambda i, X, Y: np.minimum(np.minimum(X, 1.4-X), np.minimum(Y, .75-Y))+.03*math.sin(i*2.3), dicke=.012, nx=40, ny=22, name='faecher'); B.o.scale = (.1,)*3
    def setz(auf, f=0):
        def form(i, X, Y):
            u = (i-(n-1)/2)/((n-1)/2); a = math.radians(5+u*(7+43*auf)); x, z = Y-.375, X-.16; xx, zz = x*math.cos(a)+z*math.sin(a), -x*math.sin(a)+z*math.cos(a); y = .018*(i+.5)+.05*np.clip(zz, 0, 2)**2+.05*xx*xx+.006*np.sin(zz*5+f*.25)*np.clip(zz-.3, 0, 1); return xx, y, zz
        B.form(form)
    setz(0); return B.o, setz, m
def farbfinger(h, nase=False, alle=False):       # violet fingers (soft edge at the knuckles), optional blot on the nose
    b = h.body; W = np.zeros(len(b.data.vertices), 'f4'); G = {g.index: g.name for g in b.vertex_groups}
    for v in b.data.vertices: W[v.index] = sum(g.weight for g in v.groups if G[g.group].startswith('finger') and (alle or not G[g.group].endswith(('1.R', '1.L'))))
    if nase:
        from actors import eyes; e = eyes(h); C = np.array([b.matrix_world @ v.co for v in b.data.vertices]); k = np.nonzero((np.abs(C[:, 0]-e[0]) < .02) & (C[:, 2] < e[2]-.02) & (C[:, 2] > e[2]-.06))[0]; q = C[k[np.argmin(C[k, 1])]]; W = np.maximum(W, np.clip((.0135-np.linalg.norm(C-q-(.004, 0, .002), axis=1))/.006, 0, 1))
    a = b.data.attributes.new('lila', 'FLOAT', 'POINT'); a.data.foreach_set('value', W)
    for m in {s.material for s in b.material_slots if s.material}:
        nt = m.node_tree; N = nt.nodes
        for P in [n for n in N if n.type == 'BSDF_PRINCIPLED']:
            i = P.inputs['Base Color']; at = N.new('ShaderNodeAttribute'); at.attribute_name = 'lila'; no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 90; r = N.new('ShaderNodeMath'); r.operation = 'MULTIPLY_ADD'; r.use_clamp = True; nt.links.new(at.outputs['Fac'], r.inputs[0]); r.inputs[1].default_value = 1.8; ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; nt.links.new(no.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = 1.; ad.inputs[2].default_value = -.95; nt.links.new(ad.outputs[0], r.inputs[2]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; nt.links.new(r.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = .88
            x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; q = {z.identifier: z for z in x.inputs}; q['B_Color'].default_value = (*rgb('#8416b8'), 1); nt.links.new(mu.outputs[0], q['Factor_Float'])
            if i.links: nt.links.new(i.links[0].from_socket, q['A_Color'])
            else: q['A_Color'].default_value = i.default_value
            nt.links.new(next(z for z in x.outputs if z.identifier == 'Result_Color'), i)
def fingerkuppe(h, k=5):          # lowest skin point of a finger tip of the right hand; follows the bone
    M = []
    def fn(f=None):
        b = h.rig.matrix_world @ h.rig.pose.bones[f'finger{k}-3.R'].matrix
        if not M:
            ev = h.body.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); t_ = h.rig.matrix_world @ h.rig.pose.bones[f'finger{k}-3.R'].tail; W = [ev.matrix_world @ v.co for v in me.vertices]; q = min((v for v in W if (v-t_).length < .022), key=lambda v: v.z); M.append(b.inverted() @ q); print('KUPPE', q, t_); ev.to_mesh_clear()
        return b @ M[0]
    return fn
def tropfen(quelle, starts, r=.0055, g=.01703, boden=.6):       # g = 9.81 m/s2 in metres per frame^2       # quelle(frame) -> world point; a drop grows there, hangs, comes off and falls
    O = [kugel(r, (0, 0, 0), tinte(), sub=3) for _ in starts]; ab = {}
    def fn(f):
        jetzt = Vector(quelle(f))
        for i, (o, (a, _)) in enumerate(zip(O, starts)):
            if f <= a: ab[i] = jetzt
            u = max(0, f-a); q = ab.get(i, jetzt); w = min(1, max(0, (f-a+9)/9)); fall = g*u*u*.5; h_ = w*(1.15+.35*max(0, min(1, (f-a+4)/4))*(u < 1)+.15*(u > 0)); o.location = q-Vector((0, 0, fall+r*h_*(.80 if u < 1 else 1.))); o.scale = (w, w, h_); o.hide_render = w <= 0 or q.z-fall < boden
    return fn
GRIFF = dict(dir=(-.90, -.08, .30), palm=(.05, 1, .10), pole=(.55, .30, -1), curl=(10, 13, 16, 20), thumb=(4, 6, 6), thumb_in=40, joints=(.7, .9, .6), spread=0)      # back of the hand to the camera: fingers lie across the front of the notes, thumb behind
HOCH = dict(arm_R=dict(GRIFF, space='sh', at=(-.045, -.345, -.020)))
FAECHER = ((.018457, .091202, -.036627, .053548), (.091014, -.001796, .041392, .134335), (.037092, -.040976, -.083338, -.009147), (0, 0, 0, 1))
SCHEIN = ((.014505, .094501, -.029312, .045862), (.09083, -.00097, .04182, .134549), (.039236, -.03269, -.085976, -.016509), (0, 0, 0, 1))
ZU = dict(curl=(19, 14, 23, 28), thumb_in=34); ZU9 = dict(curl=(22, 14, 18, 22))      # fingers closed until the skin touches the paper (solved numerically for FAECHER / SCHEIN)
def am_griff(h, o, ref=1, dreh_=0., versatz=(0, -.009, 0), fest=None):      # fest = solved place of the notes relative to the wrist; puts the notes between fingers and thumb and keeps them fixed to the hand. Call the returned function after every frame change
    P = h.rig.pose.bones; mw = lambda n: h.rig.matrix_world @ P[n].matrix; sc = bpy.context.scene; M0 = [Matrix(fest)] if fest else []
    def fn(f=None):
        if not M0:
            sc.frame_set(ref); bpy.context.view_layer.update(); a, b, c = [h.rig.matrix_world @ P[f'finger{k}-2.R'].head for k in (2, 3, 4)]; m = (a+b+c)/3; y = max((h.rig.matrix_world @ P[f'finger{k}-{q}.R'].tail).y for k in (2, 3, 4) for q in (1, 2, 3)); M = Matrix.Translation(Vector((m.x, y+.0095, m.z))+Vector(versatz)) @ Matrix.Rotation(dreh_, 4, 'Z') @ Matrix.Diagonal((.1, .1, .1, 1)); M0.append(mw('wrist.R').inverted() @ M); print('GRIFF', [tuple(round(q, 3) for q in v) for v in (a, b, c)], 'Ebene y', round(y+.0095, 4))
        o.matrix_world = mw('wrist.R') @ M0[0]
    fn(); return fn
def viktor(t, detail='close', loc=(0, 0), dr=0, seed=2, nase=False, finger=True):
    import motion as Mo; from actors import eyes; h = mensch('viktor', 'drinnen', loc=loc, dreh=dr, detail=detail); Mo.idle(h, 0, t.N, seed=seed)
    if finger: farbfinger(h, nase, nase)
    return h, eyes(h), Mo
def K1(e): return (e[0]-.02, e[1]-1.16, e[2]-.11), (e[0]-.03, e[1], e[2]-.165)
def s1(t):          # the thief shows his fan of notes; on "lila" the colour runs from the edges over every note
    studio(s=.6, mitte=(0, 0, 1.5), key=.85, fuell=.75); ge, li = t.wort('Geld'), t.wort('lila'); pl = t.wort('plötzlich'); h, e, Mo = viktor(t); o, setz, m = faecher(); wert_key(m, 'front', [(1, .07), (ge, .085), (pl, .10), (li+4, .30), (li+13, .55), (t.N, .60)])
    with Mo.batch(h): Mo.set_pose(h, 'zeigt_schein', 0, arm_R=dict(HOCH['arm_R'], **ZU)); Mo.emotion(h, 'schmunzelt', 0, 1.5); Mo.emotion(h, 'strahlt', ge-10, 1.); Mo.emotion(h, 'misstrauisch', pl-2, 1.); Mo.emotion(h, 'geschockt', li+1, 1.45, blend=5); Mo.look(h, (e[0], -3, e[2]-.05), 0); Mo.look(h, (e[0]-.08, e[1]-.38, e[2]-.22), pl-4); Mo.look(h, (e[0], -3, e[2]), li+3)
    gesichtslicht(e, 1.); print('AUGEN', e, 'FAECHER', o.matrix_world.translation)
    halt = am_griff(h, o, fest=FAECHER); dr_ = tropfen(fingerkuppe(h), [(3, -.01), (24, .02), (li-6, -.01), (li+7, .03)])
    jedes(lambda f: setz(weg([(1, .10), (ge-7, .55), (ge+5, 1.08), (ge+10, 1.), (t.N, 1.)], f), f)); bpy.app.handlers.frame_change_post.append(lambda sc, dg=None: (halt(), dr_(sc.frame_current))); kamera([(1, *K1(e)), (t.N, (.0, e[1]-1.00, e[2]-.09), (-.015, e[1], e[2]-.155))], 58)

def kiosk(x0=-1.3, x1=1.3, y=-.30, regal=True):       # bright counter (top at 1.00 m) and a shelf with jars, no writing
    h = mat('tresen_holz', '#d9a56a', .4, lack=.4, relief=.15, korn=14, fleck=.3); w = mat('tresen_weiss', '#f3f6f8', .4, lack=.2); m = (x0+x1)/2; b = x1-x0; O = [box((b, .56, .045), (m, y, .978), h, r=.012), box((b-.06, .48, .95), (m, y+.02, .478), w, r=.01)]+[box((b-.06, .02, .05), (m, y-.225, z), h, r=.006) for z in (.20, .80)]
    if regal:
        rng = random.Random(4); F = ['#ff6b5a', '#ffc53d', '#39b7a5', '#4a8df0', '#ff8fb8', '#f4f6f8']
        for z in (1.18, 1.52, 1.86, 2.20): O.append(box((2.6, .30, .03), (0, 1.25, z), h, r=.006))
        for z in (1.195, 1.535, 1.875):
            x = -1.2
            while x < 1.2:
                f = mat('bonbon'+(c := rng.choice(F)), c, .35, lack=.4)
                if rng.random() < .5: a = rng.uniform(.045, .062); O += [zyl(a, .17, (x+a, 1.2, z+.085), f), zyl(a*.85, .035, (x+a, 1.2, z+.19), 'plastik_weiss')]; x += 2*a+.03
                else: a = rng.uniform(.09, .16); k = rng.uniform(.12, .22); O.append(box((a, .12, k), (x+a/2, 1.2, z+k/2), f, r=.006)); x += a+.02
        O += [box((.04, .3, 1.35), (s_*1.32, 1.25, 1.55), h, r=.006) for s_ in (-1, 1)]
    return O
def registrierkasse(loc):       # small till seen from the customer's side
    d = mat('kassenkoerper', '#3a4350', .35, lack=.4); O = [box((.30, .26, .09), (0, 0, .045), d, r=.012), box((.26, .16, .05), (0, .03, .112), d, r=.012), zyl(.014, .12, (.06, .04, .19), 'stahl'), box((.15, .03, .075), (.06, .04, .28), d, r=.01), box((.125, .006, .05), (.06, .022, .282), mat('anzeige', '#8fe8c0', .3, leucht=.7), r=.003)]; g = gruppe(O); g.location = loc; g.rotation_euler = (0, 0, .25); return g
def fleckschein():      # one stained note, origin = lower edge near the left corner (grip), front -Y
    m = scheinmat('schein_fleck', .17, zacken=.16, nass=.3); B = Blaetter(1, lambda i, X, Y: (X-.16, .008+.05*np.clip(X-.4, 0, 2)**2+.02*np.sin(np.clip(X-.4, 0, 2)*4), Y-.33), m, abst=lambda i, X, Y: np.minimum(np.minimum(X*1.2, 1.4-X), np.minimum(Y*1.3, .75-Y)), dicke=.010, nx=50, ny=26, saat=11, name='fleckschein'); B.o.scale = (.1,)*3; return B.o
def s9(t):          # the cashier hands it back and shakes her head
    import motion as Mo; from actors import eyes; studio(s=.7, mitte=(0, 0, 1.4), key=.8, fuell=.8); kiosk(y=-.42); sc, ni, an = t.wort('Schein'), t.wort('nicht'), t.wort('annehmen'); h = mensch('ruth', 'drinnen', loc=(0, .10), detail='close'); Mo.idle(h, 0, t.N, seed=6); e = eyes(h); o = fleckschein()
    with Mo.batch(h):
        Mo.set_pose(h, 'zeigt_schein', 0, arm_R=dict(HOCH['arm_R'], **ZU9)); Mo.set_pose(h, 'zeigt_schein', sc, blend=9, arm_R=dict(HOCH['arm_R'], at=(-.055, -.42, .035), **ZU9)); Mo.emotion(h, 'misstrauisch', 0, 1.2); Mo.emotion(h, 'genervt', ni-3, 1.35); Mo.look(h, (e[0]-.04, e[1]-.34, e[2]-.20), 0); Mo.look(h, (e[0], -3, e[2]), sc+4)
        for i, x in enumerate((-1.5, 1.5, -1.4, 1.3, -.8, 0)): Mo.look(h, (e[0]+x, e[1]-2.4, e[2]-.03), ni-2+i*5, head=.95, blend=5)
    halt = am_griff(h, o, fest=SCHEIN); bpy.app.handlers.frame_change_post.append(lambda sc, dg=None: halt()); gesichtslicht(e, 1.); kamera([(1, (.10, e[1]-1.28, e[2]-.06), (-.01, e[1], e[2]-.155)), (t.N, (.0, e[1]-1.02, e[2]-.07), (-.01, e[1], e[2]-.145))], 58, fstop=5., scharf=(e[0], e[1]-.24, e[2]-.1))
def s11(t):         # "my fountain pen leaked": violet fingers, violet nose; the last picture is the first one again
    import motion as Mo, _poses; from actors import eyes; studio(s=.8, mitte=(0, 0, 1.4), key=.75, fuell=.8); kiosk(x0=-1.3, x1=1.4, y=-.66); registrierkasse((.33, -.62, 1.0)); fu, au, er = t.wort('Füller'), t.wort('ausgelaufen'), t.wort('er')
    h, e, _ = viktor(t, loc=(-.21, .02), dr=8, nase=True, seed=5); q = mensch('ruth', 'drinnen', loc=(.27, .36), dreh=-18); Mo.idle(q, 0, t.N, seed=9); eq = eyes(q); o, setz, m = faecher(); wert_key(m, 'front', [(1, .55), (t.N, .60)])
    LEER = dict(space='sh', at=(.135, -.255, -.225), dir=(.74, -.66, .02), palm=(.12, -.22, .97), pole=(.35, .7, -1), curl=(3, 5, 7, 10), thumb=(4, 5, 6), thumb_in=6, joints=(1, 1, .8), spread=1)          # empty hand of the shrug: flat, palm up, fingers together
    with Mo.batch(h, q):
        TIEF = dict(arm_R=dict(HOCH['arm_R'], at=(-.045, -.345, -.060), **ZU)); Mo.set_pose(h, 'zeigt_schein', 0, **TIEF); Mo.emotion(h, 'verlegen', 0, 1.2); Mo.set_pose(h, 'zeigt_schein', fu-3, blend=6, **TIEF, arm_L=LEER, clav=(0, -13, -3), head=(-1, 9, 0)); Mo.emotion(h, 'strahlt', fu-2, .9); Mo.emotion(h, 'verlegen', au+8, 1.3); Mo.look(h, eq, 0, head=.25); Mo.look(h, (e[0]+.05, -3, e[2]), fu-3)
        Mo.emotion(q, 'misstrauisch', 0, 1.2); Mo.look(q, e, 0); Mo.look(q, (e[0], e[1]-.38, e[2]-.22), er, blend=7); Mo.emotion(q, 'genervt', fu+4, 1.3)
    gesichtslicht(e, .9); gesichtslicht(eq, .3, 1); halt = am_griff(h, o, fest=FAECHER); dr_ = tropfen(fingerkuppe(h), [(8, .02), (26, -.02), (au, .0), (au+14, .03)], boden=1.0)
    jedes(lambda f: setz(1, f)); bpy.app.handlers.frame_change_post.append(lambda sc, dg=None: (halt(), dr_(sc.frame_current))); a, b = K1(e); kamera([(1, (.06, e[1]-2.5, e[2]+.02), (-.01, e[1], e[2]-.24)), (au+4, (.05, e[1]-2.35, e[2]+.0), (.02, e[1], e[2]-.22)), (au+15, (-.06, e[1]-1.80, e[2]-.05), (-.10, e[1], e[2]-.18)), (t.N, a, b)], 58, fstop=5., scharf=(e[0], e[1]-.24, e[2]-.1))
