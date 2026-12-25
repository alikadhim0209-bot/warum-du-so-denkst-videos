"""Models for etikett-piept. Sticker and pack in cm (scale .01 for metres), gates in metres."""
from kern import *
import kern, math, random, os
import bpy
from mathutils import Vector, Matrix
sin, cos, pi, exp = math.sin, math.cos, math.pi, math.exp
CD = ROOT+'/cache/fakten/etikett-piept'; os.makedirs(CD, exist_ok=True)
ORANGE = '#ff7a12'; ss = lambda x: (lambda q: q*q*(3-2*q))(min(1, max(0, x)))
def pb(m): return next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
def regler(m, name, v=0.):
    n = m.node_tree.nodes.get(name) or m.node_tree.nodes.new('ShaderNodeValue'); n.name = name; n.outputs[0].default_value = v; return n
def regle(m, name, paare, art='weich'):
    """keys a named value node"""
    s = m.node_tree.nodes[name].outputs[0]; ip = dict(weich='SINE', linear='LINEAR', ruck='CONSTANT')[art]
    for f, v in paare: s.default_value = v; s.keyframe_insert('default_value', frame=f)
    for c in kurven(m.node_tree):
        if name in c.data_path:
            for k in c.keyframe_points: k.interpolation = ip
def bahn(o, was, fn, N, i=-1): return key(o, was, [(f, fn(f)) for f in range(0, N+2)], 'linear', i)
def sichtbar(obs, paare):
    for o in obs:
        for q in [o]+list(o.children_recursive):
            for f, v in paare: q.hide_render = not v; q.keyframe_insert('hide_render', frame=f)
            for c in kurven(q):
                if c.data_path == 'hide_render':
                    for k in c.keyframe_points: k.interpolation = 'CONSTANT'
def lampe(ort, farbe, paare, r=.02, art='linear'):
    d = bpy.data.lights.new('lampe', 'POINT'); d.color = rgb(farbe); d.shadow_soft_size = r; o = bpy.data.objects.new('lampe', d); bpy.context.scene.collection.objects.link(o); o.location = ort; o.visible_camera = False
    if paare: key(d, 'energy', paare, art)
    return o
# ------------------------------------------------------------------ pictures
def _schrift(gr, fett=True):
    from PIL import ImageFont; d = ROOT+'/assets/fonts'; L = [f for f in sorted(os.listdir(d)) if 'ontserrat' in f] or [f for f in sorted(os.listdir(d)) if f.lower().endswith(('ttf', 'otf'))]; f = ImageFont.truetype(d+'/'+L[0], gr)
    try: f.set_variation_by_axes([800 if fett else 500])
    except Exception: pass
    return f
def spiralweg(n=8, a=1.78, p=.158, ecke=.42):
    """centre line of the rectangular spiral from outside to inside"""
    N = [(0, 1), (1, 0), (0, -1), (-1, 0)]; d = [a-p*j/4 for j in range(4*n+1)]; C = [(-a, d[0])]
    for j in range(4*n): n1, n2 = N[j % 4], N[(j+1) % 4]; C.append((n1[0]*d[j]+n2[0]*d[j+1], n1[1]*d[j]+n2[1]*d[j+1]))
    n1 = N[(4*n) % 4]; C.append((n1[0]*d[-1]-.10, n1[1]*d[-1])); P = [C[0]]
    for i in range(1, len(C)-1):
        A, B, D = (np.array(q, float) for q in (C[i-1], C[i], C[i+1])); u = (A-B)/np.linalg.norm(A-B); v = (D-B)/np.linalg.norm(D-B); r = max(.07, ecke*(np.abs(B).max()/a)**1.4-.02); c = B+(u+v)*r
        for q in np.linspace(0, pi/2, 9): P.append(tuple(c-v*r*cos(q)-u*r*sin(q)))
    P.append(C[-1]); return np.array(P)
def bild_strich():
    f = CD+'/strich.png'
    if not os.path.exists(f):
        from PIL import Image, ImageDraw; im = Image.new('RGB', (1200, 1200), '#fdfdfb'); d = ImageDraw.Draw(im); g = random.Random(5); x = 190
        while x < 1010: w = g.choice((8, 8, 14, 20, 28)); d.rectangle((x, 250, x+w, 820), fill='#23262c'); x += w+g.choice((10, 14, 20, 28))
        x = 200
        while x < 990: w = g.choice((22, 30, 38)); d.rounded_rectangle((x, 870, x+w, 918), 8, fill='#4a4f58'); x += w+22
        d.rounded_rectangle((60, 60, 1140, 1140), 110, outline='#c9d1da', width=9); im.save(f)
    return f
def bild_spirale():
    f = CD+'/maske.png'
    if not os.path.exists(f):
        from PIL import Image, ImageDraw, ImageFilter; S = 1200; im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im); Q = [((x/4+.5)*S, (.5-y/4)*S) for x, y in spiralweg()]; d.line(Q, fill=255, width=int(.105/4*S), joint='curve'); h = .45/4*S; d.rounded_rectangle((S/2-h, S/2-h, S/2+h, S/2+h), 20, fill=255); a = im.filter(ImageFilter.GaussianBlur(5)); b = im.filter(ImageFilter.GaussianBlur(26)); Image.fromarray(np.clip(np.array(a, 'f4')*.85+np.array(b, 'f4')*.35, 0, 255).astype('u1')).save(f)
    return f
def bild_packung(hinten=False):
    f = CD+f'/pack{int(hinten)}.png'
    if not os.path.exists(f):
        from PIL import Image, ImageDraw; W_, H = 2200, 600; im = Image.new('RGB', (W_, H), '#0fae84'); d = ImageDraw.Draw(im)
        if not hinten:
            Y = [H*.80+38*sin(x/W_*7) for x in range(0, W_+20, 20)]; d.polygon([(0, H)]+[(x*20, y) for x, y in enumerate(Y)]+[(W_, H)], fill='#ffffff'); d.line([(x*20, y-24) for x, y in enumerate(Y)], fill='#ffd23c', width=20)
            d.text((90, 34), 'ZAHNBÜRSTE', font=_schrift(104), fill='#ffffff'); d.rounded_rectangle((1700, 44, 2110, 134), 45, fill='#ffd23c'); d.text((1905, 88), 'mittel', font=_schrift(66), fill='#0a5c48', anchor='mm')
        else:
            d.rounded_rectangle((60, 60, 2140, 540), 50, fill='#e9fbf5'); g = random.Random(3)
            for x0, x1 in ((130, 780), (1420, 2070)):
                d.rounded_rectangle((x0, 120, x0+330, 158), 14, fill='#0a7d60')
                for i in range(7): d.rounded_rectangle((x0, 196+i*42, x0+(x1-x0)*g.uniform(.6, 1), 212+i*42), 8, fill='#8fbfb1')
        im.save(f)
    return f
def bild_bon():
    f = CD+'/bon.png'
    if not os.path.exists(f):
        from PIL import Image, ImageDraw; im = Image.new('RGB', (800, 2000), '#fffefa'); d = ImageDraw.Draw(im); g = random.Random(8); t = '#2a2d33'
        d.text((400, 150), 'KASSENBON', font=_schrift(92), fill=t, anchor='mm')
        for i, w in enumerate((380, 300)): d.rounded_rectangle((400-w/2, 235+i*44, 400+w/2, 253+i*44), 8, fill='#8b9099')
        for x in range(60, 740, 34): d.rectangle((x, 370, x+20, 377), fill=t)
        d.text((60, 440), 'Zahnbürste', font=_schrift(60, False), fill=t); d.text((740, 440), '1,99', font=_schrift(60, False), fill=t, anchor='ra')
        for x in range(60, 740, 34): d.rectangle((x, 570, x+20, 577), fill=t)
        d.text((60, 625), 'Summe', font=_schrift(88), fill=t); d.text((740, 625), '1,99 €', font=_schrift(88), fill=t, anchor='ra')
        d.rounded_rectangle((60, 800, 740, 960), 30, outline='#12a150', width=14); d.text((400, 880), 'BEZAHLT', font=_schrift(100), fill='#12a150', anchor='mm')
        for i in range(9): d.rounded_rectangle((60, 1050+i*56, 60+g.uniform(250, 440), 1068+i*56), 8, fill='#a4a9b1'); d.rounded_rectangle((640-g.uniform(0, 60), 1050+i*56, 740, 1068+i*56), 8, fill='#a4a9b1')
        x = 120
        while x < 670: w = g.choice((5, 8, 14)); d.rectangle((x, 1640, x+w, 1840), fill=t); x += w+g.choice((6, 9, 14))
        im.save(f)
    return f
def bildmat(name, datei, rau=.5, lack=.15, leucht=.0, maske=None, uv=True, gr=None):
    """picture material; uv or object coordinates (gr = width, height). maske = second picture that glows orange, node 'glut' """
    if name in kern._M: return kern._M[name]
    m = mat(name, '#ffffff', rau, lack=lack); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; tc = N('ShaderNodeTexCoord'); i = N('ShaderNodeTexImage'); i.image = bpy.data.images.load(datei, check_existing=True); i.extension = 'EXTEND'
    if uv: v = tc.outputs['UV']
    else: mp = N('ShaderNodeMapping'); mp.inputs['Location'].default_value = (.5, .5, 0); mp.inputs['Scale'].default_value = (1/gr[0], 1/gr[1], 1); L(tc.outputs['Object'], mp.inputs[0]); v = mp.outputs[0]
    L(v, i.inputs[0]); L(i.outputs[0], pb(m).inputs['Base Color'])
    if maske:
        k = N('ShaderNodeTexImage'); k.image = bpy.data.images.load(maske, check_existing=True); k.image.colorspace_settings.name = 'Non-Color'; L(v, k.inputs[0]); g = regler(m, 'glut'); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(k.outputs[0], mu.inputs[0]); L(g.outputs[0], mu.inputs[1]); m2 = N('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = .55; L(mu.outputs[0], m2.inputs[0]); L(m2.outputs[0], pb(m).inputs['Emission Strength']); pb(m).inputs['Emission Color'].default_value = (*rgb('#ff6a00'), 1)
        mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (*rgb('#d84400'), 1); cl = N('ShaderNodeMath'); cl.operation = 'MULTIPLY'; cl.use_clamp = True; cl.inputs[1].default_value = 1.1; L(mu.outputs[0], cl.inputs[0]); L(cl.outputs[0], mx.inputs[0]); L(i.outputs[0], mx.inputs[6]); L(mx.outputs[2], pb(m).inputs['Base Color'])
    return m
# ------------------------------------------------------------------ sheets
def eckig(x, y, w, h, r):
    """square grid point -> rounded rectangle"""
    a, b = w/2-r, h/2-r; X, Y = abs(x), abs(y)
    if X > a and Y > b: u, v = (X-a)/r, (Y-b)/r; X = a+r*u*math.sqrt(1-v*v/2); Y = b+r*v*math.sqrt(1-u*u/2)
    return math.copysign(X, x), math.copysign(Y, y)
def blatt(w, h, d, r=.3, n=40, vorn=None, hinten=None, rand=None, name='blatt'):
    """thin sheet in the xy plane (z up = front) with uv, rounded corners, thickness d"""
    ny = max(2, round(n*h/w)); G = [eckig(-w/2+w*i/n, -h/2+h*j/ny, w, h, r) for j in range(ny+1) for i in range(n+1)]; k = len(G); V = [(x, y, d/2) for x, y in G]+[(x, y, -d/2) for x, y in G]; F = []; q = n+1
    for j in range(ny):
        for i in range(n): a = j*q+i; F.append((a, a+1, a+q+1, a+q))
    m = len(F); F += [tuple(k+c for c in f[::-1]) for f in F]; R = list(range(q))+[j*q+n for j in range(1, ny+1)]+[ny*q+i for i in range(n-1, -1, -1)]+[j*q for j in range(ny-1, 0, -1)]; F += [(a, k+a, k+b, b) for a, b in zip(R, R[1:]+R[:1])]
    o = kern._mesh(name, V, F); 
    for x in (vorn, hinten or vorn, rand or hinten or vorn): o.data.materials.append(M(x) if isinstance(x, str) else x)
    o.data.polygons.foreach_set('material_index', [0]*m+[1]*m+[2]*len(R)); uv = o.data.uv_layers.new(name='uv')
    for l in o.data.loops: c = V[l.vertex_index]; uv.data[l.index].uv = (c[0]/w+.5, c[1]/h+.5)
    e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(60); return o
def form(o, name, fn):
    """shape key from fn(x, y, z) -> (x, y, z)"""
    if not o.data.shape_keys: o.shape_key_add(name='basis', from_mix=False)
    k = o.shape_key_add(name=name, from_mix=False); k.slider_min = -2; k.slider_max = 2; k.data.foreach_set('co', np.array([fn(*v.co) for v in o.data.vertices], 'f4').ravel()); return k
def rolle(dx, dy, c, R):
    """curl of everything beyond the line (dx,dy)*p = c round a cylinder of radius R above the sheet"""
    q = math.hypot(dx, dy); dx, dy = dx/q, dy/q
    def fn(x, y, z):
        s = x*dx+y*dy-c
        if s <= 0: return x, y, z
        a = s/R; t = (R-z)*sin(a)-s; return x+dx*t, y+dy*t, R-(R-z)*cos(a)
    return fn
# ------------------------------------------------------------------ sticker
def alumat(name='alu_spirale'):
    """aluminium; 'glut' = orange glow, 'reflex' = position 0..1 of a light running along the track"""
    if name in kern._M: return kern._M[name]
    m = mat(name, '#e2e8ef', .30, .92); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; a = N('ShaderNodeAttribute'); a.attribute_name = 'weg'; g = regler(m, 'glut'); r = regler(m, 'reflex', -1.)
    def ma(op, x, y): n = N('ShaderNodeMath'); n.operation = op; [L(q, n.inputs[i]) if not isinstance(q, (int, float)) else setattr(n.inputs[i], 'default_value', q) for i, q in enumerate((x, y)) if q is not None]; return n.outputs[0]
    b = ma('ABSOLUTE', ma('SUBTRACT', a.outputs['Fac'], r.outputs[0]), None); b = ma('MAXIMUM', ma('SUBTRACT', 1., ma('DIVIDE', b, .045)), 0.); st = ma('ADD', ma('MULTIPLY', ma('MINIMUM', g.outputs[0], 1.), .85), ma('MULTIPLY', b, 1.1)); gm = N('ShaderNodeMix'); gm.data_type = 'RGBA'; gm.inputs[6].default_value = (*rgb('#e2e8ef'), 1); gm.inputs[7].default_value = (*rgb('#d23c00'), 1); L(ma('MINIMUM', ma('ADD', g.outputs[0], b), 1.), gm.inputs[0]); L(gm.outputs[2], pb(m).inputs['Base Color']); L(st, pb(m).inputs['Emission Strength'])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb('#ff6a08'), 1); mx.inputs[7].default_value = (*rgb('#ffd24a'), 1); L(b, mx.inputs[0]); L(mx.outputs[2], pb(m).inputs['Emission Color']); return m
def attribut(o, w): a = o.data.attributes.new('weg', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.asarray(w, 'f4')); return o
def band(P, b, h, m, name='bahn', w0=0., w1=1.):
    """flat metal track with bevelled edges along the 2D line P"""
    P = np.array(P, float); T = np.gradient(P, axis=0); d = np.diff(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; T[0] = d[0]; T[-1] = d[-1]; t = d[:-1]+d[1:]; T[1:-1] = t/np.linalg.norm(t, axis=1)[:, None]; Q = np.c_[-T[:, 1], T[:, 0]]; f = np.ones(len(P)); f[1:-1] = 1/np.maximum(.75, (T[1:-1]*d[:-1]).sum(1)); k = min(b, h)*.28; pr = [(-b/2+k, -h/2), (b/2-k, -h/2), (b/2, -h/2+k), (b/2, h/2-k), (b/2-k, h/2), (-b/2+k, h/2), (-b/2, h/2-k), (-b/2, -h/2+k)]
    V = [(P[i][0]+Q[i][0]*s*f[i], P[i][1]+Q[i][1]*s*f[i], z) for i in range(len(P)) for s, z in pr]; F = [(i*8+q, i*8+(q+1) % 8, i*8+8+(q+1) % 8, i*8+8+q) for i in range(len(P)-1) for q in range(8)]+[tuple(range(8)), tuple(range(len(P)*8-8, len(P)*8))[::-1]]; F = [f_[::-1] for f_ in F]
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; s = w0+(w1-w0)*s/s[-1]; o = kern._mesh(name, V, F, m); attribut(o, np.repeat(s, 8)); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(35); return o
def spirale(h=.05, m=None, z=0.):
    """aluminium spiral with eight turns and the middle plate 9 x 9 mm"""
    m = m or alumat(); a = band(spiralweg(), .108, h, m); p = blatt(.90, .90, h*1.25, .10, 16, m, name='platte'); attribut(p, [1.]*len(p.data.vertices)); a.location.z = p.location.z = z; return [a, p]
def folie(z=0., m=None, rueck=True):
    """clear film; on its back the second plate and the track that joins it to the outer end of the spiral"""
    m = m or alumat(); fm = mat('folie', '#58b4ea', .5, alpha=.45); f = blatt(4, 4, .05, .42, 30, fm, name='folie'); O = [f]
    if rueck: b = blatt(.90, .90, .05, .10, 16, m, name='platte2'); attribut(b, [1.]*len(b.data.vertices)); s = band([(-1.78, 1.78), (-1.5, 1.5), (-.9, .9), (-.36, .36)], .16, .045, m, 'zuleitung'); s.location.z = b.location.z = -.055; O += [b, s]
    for o in O: o.location.z += z
    return O
def papier(z=0., d=.045):
    m = bildmat('etikettdruck', bild_strich(), .55, .12, maske=bild_spirale()); p = blatt(4, 4, d, .42, 44, m, mat('klebeseite', '#f3ead2', .28, lack=.5), mat('papierkante', '#ffffff', .7), 'papier'); p.location.z = z; return p
# ------------------------------------------------------------------ pack and receipt (cm)
def zahnbuerste():
    """lies along x, bristles towards +z, 18.5 cm"""
    X = np.linspace(-9.2, 9.2, 24); r = [.38 if x < -8.8 else .52+.08*sin((x+9)*.7) if x < 2 else .52-.30*ss((x-2)/2.6) if x < 5.6 else .24 for x in X]; g = schlauch([(x, 0, -.10+.12*sin(x*.35)) for x in X], 1., mat('griff', '#ff4f7b', .28, lack=.4), r, 'griff'); g2 = schlauch([(x, 0, .22+.12*sin(x*.35)+.10*sin((x+7)/7*pi)) for x in np.linspace(-6.5, .5, 12)], 1., mat('griffgummi', '#ffffff', .5), [.18]+[.36]*10+[.18], 'gummi')
    k = box((2.7, 1.15, .42), (7.8, 0, -.02), 'griff_' if False else mat('griff'), .19, 'kopf'); O = [g, g2, k]; w = [mat('borste1', '#ffffff', .6), mat('borste2', '#3fc6ff', .5)]; pr = [zyl(.105, 1.05, (0, 0, 0), q, kante=.03, n=12, name='borste') for q in w]
    for i in range(9):
        for j in range(4): q = pr[1 if i in (0, 1, 7, 8) else 0]; o = bpy.data.objects.new('b', q.data); bpy.context.scene.collection.objects.link(o); o.location = (6.72+i*.27, -.39+j*.26, .68+(.06 if i in (0, 8) else 0)); O.append(o)
    for q in pr: q.hide_render = True
    return O
def packung(glut=False, mitte=(0, 0)):
    """toothbrush pack 22 x 6 x 2, long side x, front +z, sticker on the back (-z). Returns (group, sticker paper)"""
    k = mat('karton', '#0fae84', .42, lack=.35); b = box((22, 6, 2), (0, 0, 0), k, .16, 'pack'); b.data.materials.append(bildmat('packvorn', bild_packung(), .38, .4, uv=False, gr=(22, 6))); b.data.materials.append(bildmat('packhinten', bild_packung(True), .42, .3, uv=False, gr=(22, 6))); b.data.polygons[5].material_index = 1; b.data.polygons[4].material_index = 2
    w = box((19.4, 2.5, 3), (0, -.12, .72), mat('innenkarton', '#eafaf6', .6), .5, 'fenster'); b.modifiers.clear(); bohren(b, w); fase(b, .13, 3)
    bu = gruppe(zahnbuerste()); bu.location = (0, -.12, .15); s = blatt(19.4, 2.5, .03, .5, 30, mat('blister', '#e9fbff', .03, lack=1., alpha=.13), name='blister'); s.location = (0, -.12, 1.0); p = papier(0); p.rotation_euler = (pi, 0, 0); p.location = (mitte[0], mitte[1], -1.03); p.scale = (1.1,)*3
    return gruppe([b, w, bu, s, p]), p
def bon(wellen=1.):
    o = blatt(8, 20, .05, .06, 28, bildmat('bonbild', bild_bon(), .6, .1), mat('bonrueck', '#f7f6f0', .7), name='bon'); form(o, 'welle1', lambda x, y, z: (x, y*.985, z+wellen*min(1., max(0., (y+5.5)/8))*(.55*sin(y*.42)+.18*sin(x*.5+y*.3)))); form(o, 'welle2', lambda x, y, z: (x, y*.985, z+wellen*min(1., max(0., (y+5.5)/8))*(.55*cos(y*.42)+.20*cos(x*.6-y*.25)))); return o
def flattern(o, N, tempo=.35, staerke=1.):
    K = o.data.shape_keys.key_blocks; bahn(K['welle1'], 'value', lambda f: staerke*sin(f*tempo), N); bahn(K['welle2'], 'value', lambda f: staerke*cos(f*tempo), N)
# ------------------------------------------------------------------ gates (m): plane yz, thickness x, foot at z = 0
def ring(b, z0, z1, r0, r1, n=14):
    """closed centre line in (y, z), counter-clockwise, corner radius r0 below, r1 above"""
    P = []
    for cy, cz, r, a in ((b/2-r0, z0+r0, r0, -pi/2), (b/2-r1, z1-r1, r1, 0), (-b/2+r1, z1-r1, r1, pi/2), (-b/2+r0, z0+r0, r0, pi)):
        for q in np.linspace(a, a+pi/2, n): P.append((cy+r*cos(q), cz+r*sin(q)))
        if a in (-pi/2, pi/2): z = np.linspace(z0+r0, z1-r1, 26)[1:-1]; P += [((b/2 if a < 0 else -b/2), w) for w in (z if a < 0 else z[::-1])]
    return np.array(P)
def zug(P, prof, m, name='rahmen'):
    """closed sweep: prof = polygon (outwards, x)"""
    T = np.roll(P, -1, 0)-np.roll(P, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; Q = np.c_[T[:, 1], -T[:, 0]]; k = len(prof); n = len(P); V = [(x, P[i][0]+Q[i][0]*a, P[i][1]+Q[i][1]*a) for i in range(n) for a, x in prof]; F = [(i*k+q, i*k+(q+1) % k, ((i+1) % n)*k+(q+1) % k, ((i+1) % n)*k+q) for i in range(n) for q in range(k)]
    import bmesh; o = kern._mesh(name, V, F, m); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(42); return o
def rahmenmat(name):
    """white plastic with an orange glow band that climbs: 'glut' = strength, 'hoehe' = centre z"""
    if name in kern._M: return kern._M[name]
    m = mat(name, '#e4eaf0', .32, lack=.4); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sp.inputs[0]); g = regler(m, 'glut'); h = regler(m, 'hoehe', .8); s = N('ShaderNodeMath'); s.operation = 'SUBTRACT'; L(sp.outputs[2], s.inputs[0]); L(h.outputs[0], s.inputs[1]); a = N('ShaderNodeMath'); a.operation = 'ABSOLUTE'; L(s.outputs[0], a.inputs[0]); r = N('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value = .0; r.inputs[2].default_value = .17; r.inputs[3].default_value = 1; r.inputs[4].default_value = 0; L(a.outputs[0], r.inputs[0]); u = N('ShaderNodeMath'); u.operation = 'MULTIPLY'; L(r.outputs[0], u.inputs[0]); L(g.outputs[0], u.inputs[1]); u2 = N('ShaderNodeMath'); u2.operation = 'MULTIPLY'; u2.inputs[1].default_value = .55; L(u.outputs[0], u2.inputs[0]); L(u2.outputs[0], pb(m).inputs['Emission Strength']); pb(m).inputs['Emission Color'].default_value = (*rgb('#ff7208'), 1); gm = N('ShaderNodeMix'); gm.data_type = 'RGBA'; gm.inputs[6].default_value = (*rgb('#e4eaf0'), 1); gm.inputs[7].default_value = (*rgb('#e04a00'), 1); L(u.outputs[0], gm.inputs[0]); L(gm.outputs[2], pb(m).inputs['Base Color']); return m
def rotlicht(name):
    m = mat(name, '#7a070c', .14, lack=.6); pb(m).inputs['Emission Color'].default_value = (*rgb('#ff1208'), 1); g = regler(m, 'an', .05); m.node_tree.links.new(g.outputs[0], pb(m).inputs['Emission Strength']); return m
def schranke(x=0., y=0., dreh_=0., offen=0, name='a'):
    """offen: +1 / -1 = side (x) on which the cover can come off; returns dict g (group), deckel, kupfer (material), rahmen (material), rot (material)"""
    P = ring(.39, .075, 1.57, .05, .13); rm = rahmenmat('rahmen_'+name); O = []; w = .030; t = .025; i = .0065; s = offen or 1; R = {}
    if offen:
        U = [(w, s*t*.62), (w, -s*(t-.006)), (w-.006, -s*t), (-w+.006, -s*t), (-w, -s*(t-.006)), (-w, s*t*.62), (-w+i, s*t*.62), (-w+i, -s*(t-i)), (w-i, -s*(t-i)), (w-i, s*t*.62)]; O.append(zug(P, U, rm)); D = [(w, s*t*.64), (w, s*(t-.006)), (w-.006, s*t), (-w+.006, s*t), (-w, s*(t-.006)), (-w, s*t*.64)]; de = zug(P, D, mat('deckel_'+name, '#e4eaf0', .32, lack=.4), 'deckel'); R['deckel'] = de
    else: O.append(zug(P, [(w, t-.007), (w-.007, t), (-w+.007, t), (-w, t-.007), (-w, -t+.007), (-w+.007, -t), (w-.007, -t), (w, -t+.007)], rm))
    if offen:
        kf = mat('kupfer_'+name, '#e08548', .22, 1.); g = regler(kf, 'glut'); kf.node_tree.links.new(g.outputs[0], pb(kf).inputs['Emission Strength']); pb(kf).inputs['Emission Color'].default_value = (*rgb('#ff6a10'), 1); R['kupfer'] = kf
        for a, b in ((-.0145, -.007), (0, -.007), (.0145, -.007), (-.0072, .0045), (.0072, .0045)): O.append(zug(P, [(a+.0066*cos(q), s*(b+.0066*sin(q))) for q in np.linspace(0, 2*pi, 12, endpoint=False)], kf, 'draht'))
    ac = blatt(.335, 1.44, .004, .10, 12, mat('acryl', '#cfeefc', .05, lack=1., alpha=.16), name='scheibe'); ac.rotation_euler = (pi/2, 0, pi/2); ac.location = (0, 0, .822); O.append(ac)
    O.append(box((.15, .47, .035), (0, 0, .0175), mat('fuss', '#5c6670', .4, .3), .012, 'fuss')); O += [box((.052, .07, .05), (0, q, .05), mat('fuss'), .010, 'halter') for q in (-.13, .13)]
    O.append(zyl(.044, .018, (0, 0, 1.607), mat('sockel', '#39414a', .4), kante=.004)); ro = rotlicht('rot_'+name); q = np.linspace(0, pi/2, 12); O.append(dreh([(0, 0), (.036, 0)]+[(.036*cos(a), .034+.034*sin(a)) for a in q], ro, 48, 'lampe', (0, 0, 1.616))); R['rot'] = ro; R['rahmen'] = rm
    g = gruppe(O+([R['deckel']] if offen else [])); g.location = (x, y, 0); g.rotation_euler = (0, 0, math.radians(dreh_)); R['g'] = g; return R
def alarm(S, f0, N, takt=9, licht=None, stark=.80):
    """the red lamps blink from f0 on"""
    L = []
    for s in S: regle(s['rot'], 'an', [(1, .02)]+[(f0+i*takt//2, stark if i % 2 == 0 else .02) for i in range(int((N-f0)*2/takt)+2)], 'ruck')
    if licht: key(licht.data, 'energy', [(1, 0.)]+[(f0+i*takt//2, licht['e'] if i % 2 == 0 else 0.) for i in range(int((N-f0)*2/takt)+2)], 'ruck')
# ------------------------------------------------------------------ waves
def wellenmat(name, farbe, rand='#ffffff', fuell=.22, k=1.6):
    """glowing sheet, bright rim, fades with the object's colour alpha"""
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; at = N('ShaderNodeAttribute'); at.attribute_name = 'rand'; oi = N('ShaderNodeObjectInfo'); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.75, .75, .75, 1); e[1].position = 1; e[1].color = (.0,)*3+(1,)
    for p, v in ((.05, .5), (.09, fuell), (.30, fuell), (.36, .70), (.42, fuell), (.60, fuell), (.665, .85), (.73, fuell), (.86, fuell*1.2), (.91, 1.), (.975, 1.)): q = e.new(p); q.color = (v,)*3+(1,)
    L(at.outputs['Fac'], r.inputs[0]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(r.outputs[0], mu.inputs[0]); L(oi.outputs['Alpha'], mu.inputs[1]); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*rgb(farbe), 1); mx.inputs[7].default_value = (*rgb(rand), 1); mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = .80; mr.inputs[2].default_value = .95; mr.inputs[4].default_value = .8; L(at.outputs['Fac'], mr.inputs[0]); L(mr.outputs[0], mx.inputs[0])
    em = N('ShaderNodeEmission'); em.inputs[1].default_value = k; L(mx.outputs[2], em.inputs[0]); tr = N('ShaderNodeBsdfTransparent'); s = N('ShaderNodeMixShader'); L(mu.outputs[0], s.inputs[0]); L(tr.outputs[0], s.inputs[1]); L(em.outputs[0], s.inputs[2]); o = N('ShaderNodeOutputMaterial'); L(s.outputs[0], o.inputs[0]); kern._M[name] = m; return m
def wellenform(b, h, r, bauch, m, name='welle', n=16):
    """curved sheet in yz that bulges towards +x; attribute rand = 0 centre .. 1 rim"""
    q = ring(b, -h/2, h/2, r, r, n); V = [(bauch, 0, 0)]; W_ = [0.]; F = []; k = len(q); S = np.linspace(0, 1, 15)[1:]
    for s in S: V += [(bauch*(1-s*s), y*s, z*s) for y, z in q]; W_ += [s]*k
    F += [(0, 1+i, 1+(i+1) % k) for i in range(k)]+[(1+j*k+i, 1+j*k+k+i, 1+j*k+k+(i+1) % k, 1+j*k+(i+1) % k) for j in range(len(S)-1) for i in range(k)]; o = kern._mesh(name, V, F, m); a = o.data.attributes.new('rand', 'FLOAT', 'POINT'); a.data.foreach_set('value', W_); o.visible_shadow = False; o.hide_render = True; return o
def wellenzug(proto, von, nach, f0, f1, dauer=26, abstand=9, s0=.7, s1=1.05, voll=1., eltern=None, dreh_=None, ende=.12):
    """copies of proto travel from `von` to `nach`; starts from f0 to f1. Returns list of start frames"""
    A, B = Vector(von), Vector(nach); f = f0; St = []; proto.hide_render = True
    while f <= f1:
        o = bpy.data.objects.new('w', proto.data); bpy.context.scene.collection.objects.link(o); o.visible_shadow = False; o.rotation_euler = dreh_ or (0, 0, 0); o.parent = eltern; St.append(f)
        for i in range(0, 13): u = i/12; g = f+dauer*u; o.location = A.lerp(B, u); o.keyframe_insert('location', frame=g); q = s0+(s1-s0)*u; o.scale = (q,)*3; o.keyframe_insert('scale', frame=g); o.color = (1, 1, 1, voll*min(1, u/.10, (1-u)/ende)); o.keyframe_insert('color', frame=g)
        for c in kurven(o):
            for k in c.keyframe_points: k.interpolation = 'LINEAR'
        f += abstand
    return St
def zug_glut(m, treffer, hoch=3., ab=7, N=100, grund=0., name='glut'):
    """glow that jumps up at every hit and fades"""
    f_ = lambda f: grund+hoch*sum(exp(-(f-t)/ab*2.2)*min(1, (f-t+1)/2) for t in treffer if f >= t-1); regle(m, name, [(f, f_(f)) for f in range(0, N+2)], 'linear')

def podest(r=.95, loc=(0, 0, -.03)): return zyl(r, .06, loc, mat('podest', '#d7ecf8', .45, lack=.2), kante=.012, n=160)
def netz_licht(ziel, s, e=60):
    """extra soft box above the subject so that flat metal is bright"""
    from common import area; z = Vector(ziel); a = area(z+Vector((-.3, 1.6, 2.6))*s, z, 3.2*s, e*s*s, (1, .98, .95), 'oben'); a.visible_camera = False; return a
