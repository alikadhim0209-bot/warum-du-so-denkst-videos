"""Models for leerverkauf-fahrrad: turquoise city bicycle, split-flap price sign, cardboard sign, name tag, notes. Metres; bicycle faces +X, drive side (chain) faces the camera (-Y), wheels stand on z = 0."""
from kern import *
from kern import _mesh, _M
import bpy, math, random, numpy as np
from PIL import Image, ImageDraw, ImageFont
from mathutils import Vector, Matrix
A = np.array; TAU = 2*math.pi; FDIR = ROOT+'/assets/props/fonts/'
TUERKIS = '#08b0ac'
def font(n, s): return ImageFont.truetype(ROOT+'/assets/fonts/Montserrat-900.ttf' if n == 'm9' else FDIR+n+'.ttf', int(s))
def lackt(): return mat('radlack', TUERKIS, .22, lack=1.)
def creme(): return mat('creme', '#f6ead0', .45, lack=.2)
def chrom(): return mat('chrom', '#dfe4e8', .17, 1.)
def leder(): return mat('leder', '#8f4a1e', .42, lack=.35, relief=.35, korn=130, fleck=.35, fleck_farbe='#6d3312')
def bildmat(name, im, rau=.6, lack=0., leucht=0.):
    """material from a PIL image (packed), uses the UV map"""
    import bpy
    if name in _M: return _M[name]
    I = bpy.data.images.new(name, *im.size, alpha=False); I.pixels.foreach_set((np.asarray(im.convert('RGBA'), 'f4')[::-1]/255).ravel()); I.pack(); m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = I; t.extension = 'EXTEND'
    nt.links.new(t.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = rau; p.inputs['Coat Weight'].default_value = lack; p.inputs['Coat Roughness'].default_value = .1
    if leucht: nt.links.new(t.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = leucht
    _M[name] = m; return m
def uvs(o, fn):
    """fn(x, y, z, face normal) -> (u, v) per corner"""
    me = o.data; l = me.uv_layers.new(name='uv')
    for f in me.polygons:
        for i in f.loop_indices: l.data[i].uv = fn(*me.vertices[me.loops[i].vertex_index].co, f.normal)
    return o
def leer(loc=(0, 0, 0), rot=(0, 0, 0), eltern=None, name='leer'):
    import bpy; e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.rotation_euler = rot
    if eltern: e.parent = eltern
    return e
def an(e, obs):
    """parents without inverse: the objects are given in the frame of e"""
    for o in obs: o.parent = e
    return e
def flach(o, w=38):
    m = o.modifiers.new('kanten', 'EDGE_SPLIT'); m.split_angle = math.radians(w); return o
def platte(P, y0, y1, m, name='platte', r=0):
    """extruded outline P = [(x, z)] between y0 and y1"""
    n = len(P); v = [(x, y0, z) for x, z in P]+[(x, y1, z) for x, z in P]; f = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    import bmesh; o = _mesh(name, v, f, m, False); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    if r: fase(o, r, 2)
    return o
def runde(w, h, r, n=8, c=(0, 0)):
    P = []
    for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)): P += [(c[0]+sx*(w/2-r)+r*math.cos(math.radians(a0+90*i/n)), c[1]+sz*(h/2-r)+r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
    return P
# ================================================================= bicycle
R = .350; HA = A((-.530, 0, .350)); VA = A((.550, 0, .350)); TL = A((-.090, 0, .285))         # rear axle, front axle, bottom bracket
ST = (-.342, .940)                                                                           # direction of the steering axis (x, z)
def sax(z): return .499+ST[0]/ST[1]*(z-.35)                                                   # x of the steering axis at height z
def _staebe(S, r, m, n=6, name='speichen'):
    """many thin straight rods in one mesh: S = [(a, b)]"""
    v = []; f = []
    for a, b in S:
        a, b = Vector(a), Vector(b); q = (b-a).to_track_quat('Z', 'Y'); k = len(v)
        for p in (a, b): v += [p+q @ Vector((r*math.cos(TAU*i/n), r*math.sin(TAU*i/n), 0)) for i in range(n)]
        f += [(k+i, k+(i+1) % n, k+n+(i+1) % n, k+n+i) for i in range(n)]
    return _mesh(name, v, f, m)
def laufrad(hinten=False):
    """wheel around the origin, axle along y; returns the objects"""
    O = [dreh([(.3105, -.013), (.318, -.0175), (.330, -.0195), (.341, -.0165), (.3475, -.010), (.3478, -.0065), (.3462, -.0058), (.3498, -.003), (.350, 0), (.3498, .003), (.3462, .0058), (.3478, .0065), (.3475, .010), (.341, .0165), (.330, .0195), (.318, .0175), (.3105, .013)], creme(), 128, 'reifen', achse='y')]
    O.append(dreh([(.291, -.0065), (.297, -.0118), (.314, -.0128), (.3145, -.0112), (.3085, -.010), (.3085, .010), (.3145, .0112), (.314, .0128), (.297, .0118), (.291, .0065)], chrom(), 128, 'felge', achse='y'))
    O.append(dreh([(0, -.050), (.0055, -.050), (.0055, -.040), (.010, -.040), (.011, -.032), (.0215, -.0305), (.0215, -.0275), (.012, -.025), (.0105, 0), (.012, .025), (.0215, .0275), (.0215, .0305), (.011, .032), (.010, .040), (.0055, .040), (.0055, .050), (0, .050)], chrom(), 40, 'nabe', achse='y'))
    S = []; N = []
    for i in range(32):
        a = TAU*i/32; s = 1 if i % 2 else -1; d = math.radians(62)*(1 if (i//2) % 2 else -1); h = (.020*math.cos(a+d), s*.029, .020*math.sin(a+d)); e = (.293*math.cos(a), s*.003, .293*math.sin(a)); S.append((h, e)); u = (A(e)-A(h))/np.linalg.norm(A(e)-A(h)); N.append((A(e)-u*.013, A(e)))
    O += [_staebe(S, .0012, M('stahl', rau=.18)), _staebe(N, .0021, 'messing', 8, 'nippel')]; O.append(zyl(.0030, .034, (0, 0, .276), 'plastik_schwarz', n=14))
    for a in (.8, .8+math.pi):                                                                # one amber reflector on each side
        o = platte(runde(.052, .020, .009), -.004, .004, mat('reflektor', '#ff9a1a', .15, lack=1.), r=.0015); q = leer(); o.parent = q; o.location = (0, 0, .205); q.rotation_euler = (0, a, 0); O.append(q)
    if hinten: O.append(platte(zahnrad(18, .0364), -.0475, -.0445, 'stahl_matt', 'ritzel')); O.append(zyl(.024, .012, (0, -.041, 0), 'stahl_matt', 'y'))
    return O
def zahnrad(z, r):
    P = []
    for i in range(z):
        for k, q in ((-.34, r-.0034), (-.16, r+.0012), (-.05, r+.0036), (.05, r+.0036), (.16, r+.0012), (.34, r-.0034)): a = TAU*(i+k)/z; P.append((q*math.cos(a), q*math.sin(a)))
    return P
def kette(rc=.0889, rs=.0364, y=-.046, teil=.0127):
    """roller chain on its two wheels, one mesh; returns (steel object, phase function)"""
    a, b = A((TL[0], TL[2])), A((HA[0], HA[2])); d = b-a; L = np.linalg.norm(d); th = math.atan2(d[1], d[0]); be = math.acos((rc-rs)/L); P = []
    c = lambda m, r, w: m+r*A((math.cos(w), math.sin(w)))
    for w in np.linspace(th+be, th-be+TAU, 60): P.append(c(a, rc, w))
    P += [c(a, rc, th-be)+(c(b, rs, th-be)-c(a, rc, th-be))*u+A((0, -.010*math.sin(math.pi*u))) for u in np.linspace(.01, .99, 40)]          # lower run sags a little
    for w in np.linspace(th-be, th+be, 40): P.append(c(b, rs, w))
    P += [c(b, rs, th+be)+(c(a, rc, th+be)-c(b, rs, th+be))*u for u in np.linspace(.01, .99, 40)]; P = A(P+[P[0]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = int(round(s[-1]/teil/2))*2
    q = np.stack([np.interp(np.arange(n)*s[-1]/n, s, P[:, k]) for k in (0, 1)], 1); v = []; f = []
    def koerper(U, y0, y1): k = len(v); m = len(U); v.extend([(x, y0, z) for x, z in U]+[(x, y1, z) for x, z in U]); f.extend([tuple(range(k, k+m)), tuple(range(k+2*m-1, k+m-1, -1))]+[(k+i, k+i+m, k+(i+1) % m+m, k+(i+1) % m) for i in range(m)])
    for i in range(n):
        p0, p1 = q[i], q[(i+1) % n]; t = p1-p0; w = math.atan2(t[1], t[0]); o = .0030 if i % 2 else .0042; r = .0041; U = [p0+A((math.cos(w+z), math.sin(w+z)))*r for z in np.linspace(math.pi/2, 1.5*math.pi, 7)]+[(p0+p1)/2+A((math.sin(w), -math.cos(w)))*r*.72]+[p1+A((math.cos(w+z), math.sin(w+z)))*r for z in np.linspace(-math.pi/2, math.pi/2, 7)]+[(p0+p1)/2-A((math.sin(w), -math.cos(w)))*r*.72]
        for s_ in (-1, 1): koerper(U, y+s_*o-.0005, y+s_*o+.0005)
        koerper([p0+A((math.cos(z), math.sin(z)))*.0036 for z in np.linspace(0, TAU, 8, endpoint=False)], y-.0025, y+.0025); koerper([p0+A((math.cos(z), math.sin(z)))*.0017 for z in np.linspace(0, TAU, 6, endpoint=False)], y-.0052, y+.0052)
    return flach(_mesh('kette', v, f, M('stahl_matt', farbe='#b6a98c', rau=.3)), 30)
def schutzblech(c, a0, a1, m, r=.371, b=.029):
    """mudguard around axle c from angle a0 to a1 (degrees, 0 = +X, 90 = up)"""
    def fn(u, v): a = math.radians(a0+(a1-a0)*u); e = min(1, min(u, 1-u)/.018); w = (v-.5)*2.5*(.45+.55*math.sqrt(1-(1-e)**2)); q = r-.004+.013*math.cos(w)-.004*(abs(w) > 1.12); return (c[0]+q*math.cos(a), b*math.sin(w)/math.sin(1.25), c[2]+q*math.sin(a))
    o = flaeche(fn, 90, 17, m, 'schutzblech'); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .0016; return o
def sattel(m):
    """leather saddle, nose to +X, centre of the top at the origin; copper rivets, rails and two coil springs"""
    L0, L1 = -.125, .150
    def halb(x):                                                                              # half width along the length
        return float(np.interp(x, [-.125, -.118, -.10, -.075, -.045, -.01, .03, .08, .125, .142, .150], [.040, .066, .080, .083, .073, .050, .031, .0215, .0190, .0150, .004]))
    def hoch(x): return float(np.interp(x, [-.125, -.10, -.05, 0, .06, .12, .15], [.016, .013, .004, -.002, 0, .003, -.004]))
    def fn(u, v):
        x = L0+(L1-L0)*(u*u*(3-2*u)*.35+u*.65); w = (v-.5)*2; h = halb(x); a = abs(w); q = min(1, a/.72); y = math.copysign(h*(1-(1-q)**1.5*1)**1 if a < .72 else h*(1+.02*(a-.72)), w); tief = .030 if x < .02 else .030-.006*min(1, (x-.02)/.1); z = hoch(x)-.0135*q**3.2-(tief*((a-.72)/.28) if a > .72 else 0); return (x, y, z)
    o = flaeche(fn, 60, 61, m, 'sattel'); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .0045; s.offset = -1; u = o.modifiers.new('g', 'SUBSURF'); u.levels = u.render_levels = 1; O = [o]
    for x, y in [(-.112, y) for y in (-.052, -.026, 0, .026, .052)]+[(.128, y) for y in (-.009, .009)]: O.append(kugel(.0052, (x, y, hoch(x)-.0135*(abs(y)/halb(x)/1.0)**3.2+.0008), 'kupfer', (1, 1, .45), 3))
    for s_ in (-1, 1):
        O.append(schlauch([(-.100, s_*.050, -.040), (-.055, s_*.026, -.052), (0, s_*.018, -.054), (.060, s_*.015, -.044), (.125, s_*.007, -.022)], .0034, chrom()))
        O.append(schlauch([(-.092+.013*math.cos(q*.7), s_*.050+.013*math.sin(q*.7), -.094+.056*q/54) for q in range(55)], .0026, chrom())); O.append(schlauch([(-.092, s_*.050, -.096), (-.050, s_*.030, -.100), (-.015, s_*.012, -.082)], .0036, chrom()))
    O.append(box((.036, .046, .024), (-.010, 0, -.066), chrom(), .006)); return O
def glocke():
    """round bell, 56 mm, axis along local z, origin = foot"""
    O = [dreh([(.0275, .007), (.0285, .0075), (.0285, .010), (.0272, .017), (.0232, .0245), (.0165, .0300), (.0085, .0328), (0, .0336), (0, .0322), (.008, .0314), (.0158, .0286), (.0222, .0234), (.0260, .0163), (.0272, .010)], chrom(), 72, 'glocke', zu=False), dreh([(0, .0335), (.0042, .0335), (.0050, .0350), (.0036, .0368), (0, .0372)], chrom(), 32), zyl(.0245, .006, (0, 0, .005), 'plastik_schwarz'), zyl(.006, .010, (0, 0, 0), 'dunkelstahl')]
    h = platte([(0, -.0045), (.030, -.0035), (.041, -.005), (.045, 0), (.041, .005), (.030, .0035), (0, .0045)], -.0012, .0012, chrom(), 'hebel', .0006); h.rotation_euler = (math.pi/2, 0, 0); H = leer((0, 0, .0045)); h.parent = H; return O, H
def lampe():
    O = [dreh([(0, -.058), (.010, -.057), (.022, -.050), (.033, -.034), (.039, -.012), (.0405, 0), (.0420, .001), (.0425, .005), (.0400, .008), (.0375, .006), (.0370, 0), (0, -.02)], chrom(), 72, 'lampe', achse='x'), dreh([(0, .0085), (.018, .0075), (.0365, .0035), (.0365, .001), (0, .001)], mat('lampenglas', '#fff3c4', .08, lack=1., leucht=.55), 64, achse='x')]; return O
def fahrrad(loc=(0, 0), dreh_z=0., staender=True, fein=True, lack=None, einschlag=0.):
    """the whole bicycle. Returns dict: wurzel, vorn, hinten (wheel empties, spin about y), kurbel, lenk (steering empty, turn z), hebel (bell lever), glocke (empty)"""
    import bpy; T = lack or lackt(); C = chrom(); W = leer((loc[0], loc[1], 0), (0, 0, math.radians(dreh_z)), name='rad'); F = []; r = dict(wurzel=W)
    P3 = lambda x, z, y=0.: (x, y, z); sr = lambda z: TL[0]-.325*(z-TL[2])                      # x of the seat tube at height z
    # frame: two parallel swan-neck tubes, seat tube, stays
    F += [schlauch([P3(sax(.815), .815), P3(.235, .650), P3(.080, .500), P3(-.060, .455), P3(sr(.475), .475)], .0140, T), schlauch([P3(sax(.742), .742), P3(.260, .570), P3(.110, .400), P3(.010, .315), P3(TL[0], TL[2])], .0165, T)]
    F += [schlauch([P3(TL[0], TL[2]), P3(sr(.52), .52), P3(sr(.770), .770)], .0150, T), schlauch([P3(sr(.76), .76), P3(sr(.85), .85), P3(sr(.900), .900)], .0125, C)]
    k = zyl(.0190, .024, P3(sr(.768), .768), C); k.rotation_euler = (0, -math.atan(.325), 0); F += [k, zyl(.024, .078, tuple(TL), T, 'y'), zyl(.0195, .084, tuple(TL), C, 'y')]
    q = leer((sax(.779), 0, .779), (0, math.atan2(ST[0], ST[1]), 0)); an(q, [zyl(.0195, .135, (0, 0, 0), T), zyl(.0232, .012, (0, 0, .070), C), zyl(.0232, .012, (0, 0, -.071), C)]); b = dreh([(0, .0235), (.012, .0225), (.0145, .0195), (.0145, .016), (0, .016)], 'messing', 40, achse='x'); b.scale = (1.3, 1, 1); b.parent = q; F.append(q)      # head tube with a plain oval brass badge
    for s in (-1, 1):
        F += [schlauch([(TL[0]-.018, s*.022, TL[2]), (-.20, s*.036, .300), (-.40, s*.060, .336), (HA[0], s*.064, HA[2])], .0088, T, [1.1, 1, .85, .72]), schlauch([(sr(.735), s*.012, .735), (-.30, s*.036, .660), (-.42, s*.056, .505), (HA[0], s*.064, HA[2])], .0072, T)]
        F += [zyl(.0085, .008, (HA[0], s*.073, HA[2]), C, 'y'), platte(runde(.040, .026, .012, c=(HA[0], HA[2])), s*.064-.0025, s*.064+.0025, T)]
        F += [schlauch([(HA[0]+.004, s*.069, HA[2]+.01), (-.62, s*.040, .53), (-.70, s*.030, .672)], .0024, C), schlauch([(HA[0]-.004, s*.069, HA[2]), (-.72, s*.045, .33), (-.868, s*.027, .305)], .0022, C)]
        F += [schlauch([(sr(.76)-.01, s*.020, .757), (-.32, s*.055, .770), (-.50, s*.062, .772), (-.72, s*.062, .772), (-.755, s*.045, .772), (-.760, 0, .772)], .0045, C), schlauch([(HA[0]-.01, s*.069, HA[2]+.01), (-.60, s*.066, .57), (-.66, s*.062, .770)], .0042, C)]
    F += [schlauch([(x, y, .7735) for y in (-.062, 0, .062)], .0038, C) for x in (-.40, -.50, -.60, -.70)]+[schlauch([(-.34, y, .7755), (-.55, y, .7755), (-.757, y, .7755)], .0036, C) for y in (-.022, .022)]                       # carrier
    F += [schutzblech(HA, 32, 203, T), platte(runde(.050, .030, .012), -.006, .006, mat('ruecklicht', '#e8141c', .12, lack=1., leucht=.25), 'ruecklicht', .003)]; F[-1].rotation_euler = (0, 0, math.pi/2); F[-1].location = (-.905, 0, .445); F += [box((.012, .020, .012), (-.898, 0, .445), C, .002)]
    sg = leer((sr(.95)-.005, 0, .968), (0, math.radians(1.5), 0)); an(sg, sattel(leder())); F.append(sg); r['sattel'] = sg
    if fein: F.append(kette())
    st = [schlauch([(TL[0]-.050, .035, .270), (TL[0]-.075, .070, .200), (TL[0]-.085, .175, .012)], .0075, C), schlauch([(TL[0]-.050, .035, .270), (TL[0]-.030, .065, .200), (TL[0]+.005, .160, .012)], .0075, C)] if staender else [schlauch([(TL[0]-.050, .042, .255), (TL[0]-.16, .060, .250), (TL[0]-.29, .078, .262)], .0075, C)]; F += st
    an(W, F)
    # crank
    K = leer(tuple(TL), eltern=W); Z = [platte(zahnrad(44, .0889), -.0478, -.0444, M('stahl', rau=.2), 'kettenblatt')]
    if fein:
        loch = [zyl(.0165, .02, (.054*math.cos(a), -.046, .054*math.sin(a)), C, 'y', n=32) for a in [TAU*(i+.5)/5 for i in range(5)]]; bohren(Z[0], *loch); Z += loch
    for s in (-1, 1):
        q = platte([(-.0135, -.014), (.0135, -.014), (.0125, .10), (.0100, .172), (.005, .181), (-.005, .181), (-.0100, .172), (-.0125, .10)], s*.062-.0065, s*.062+.0065, C, 'kurbel', .003); q.rotation_euler = (0, 0 if s < 0 else math.pi, 0); Z.append(q); zp = .170*(-s); y = s*.112
        Z += [zyl(.0125, .010, (0, s*.066, 0), C, 'y'), zyl(.0055, .115, (0, s*.115, zp), C, 'y')]; pe = leer((0, 0, zp)); an(pe, [box((.028, .088, .020), (x, y+s*.012, 0), 'gummi', .005) for x in (-.030, .030)]+[box((.088, .006, .016), (0, y+s*(.012+q_*.047), 0), C, .002) for q_ in (-1, 1)]); Z.append(pe); r.setdefault('pedale', []).append(pe)
    an(K, Z); K.rotation_euler = (0, math.radians(62), 0)
    for pe in r['pedale']: pe.rotation_euler = (0, -math.radians(62), 0)
    r['kurbel'] = K
    H = leer(tuple(HA), eltern=W); an(H, laufrad(True)); r['hinten'] = H
    # steering part: E1 stands on the axis, E2 turns
    E1 = leer((sax(.779), 0, .779), (0, math.atan2(ST[0], ST[1]), 0), W); E2 = leer(eltern=E1); r['lenk'] = E2; E2.rotation_euler = (0, 0, math.radians(einschlag)); bpy.context.view_layer.update(); B = leer(eltern=E2, name='lenkbasis'); B.matrix_basis = (Matrix.Translation((sax(.779), 0, .779)) @ Matrix.Rotation(math.atan2(ST[0], ST[1]), 4, 'Y')).inverted(); G = []
    zk = .712
    for s in (-1, 1): G += [schlauch([(sax(zk)+.002, s*.026, zk), (sax(.60), s*.044, .60), (sax(.45)-.002, s*.047, .46), (VA[0]-.012, s*.048, .372), (VA[0], s*.048, VA[2])], .0110, T, [1.1, 1.1, .95, .72, .62]), zyl(.0085, .010, (VA[0], s*.055, VA[2]), C, 'y'), schlauch([(VA[0], s*.050, VA[2]+.008), (.40, s*.040, .20), (.278, s*.027, .098)], .0021, C)]
    G += [platte(runde(.052, .064, .014, c=(0, 0)), -.012, .012, T, 'gabelkrone', .006)]; G[-1].location = (sax(zk), 0, zk); G[-1].rotation_euler = (0, math.radians(-20), math.pi/2); G += [schutzblech(VA, 28, 222, T)]
    zs = 1.005; G += [schlauch([P3(sax(.84), .84), P3(sax(.93), .93), P3(sax(zs-.005), zs-.005)], .0112, C), schlauch([P3(sax(zs), zs), P3(sax(zs)+.03, zs+.006), P3(sax(zs)+.062, zs+.008)], .0120, C, [1.15, 1, 1.1]), zyl(.0185, .036, (sax(zs)+.066, 0, zs+.008), C, 'y'), zyl(.0128, .010, (sax(zs)-.001, 0, zs+.008), C)]
    x0 = sax(zs)+.066; z0 = zs+.008; r['bar'] = (x0, z0)
    LK = lambda s: [(x0, s*.0, z0), (x0+.004, s*.060, z0), (x0+.012, s*.130, z0+.016), (x0-.004, s*.215, z0+.040), (x0-.070, s*.268, z0+.046), (x0-.150, s*.290, z0+.034), (x0-.235, s*.302, z0+.016)]
    G.append(schlauch(LK(-1)[::-1]+LK(1)[1:], .0111, C, name='lenker'))
    for s in (-1, 1):
        a, b = Vector(LK(s)[-2]), Vector(LK(s)[-1]); d = (b-a).normalized(); a = a+d*-.012; gr = schlauch([a+d*x for x in (0, .03, .06, .095, .112)], .0158, leder(), [1.0, 1.12, 1.12, 1.05, 1.2]); G.append(gr); r['griff'+('R' if s < 0 else 'L')] = tuple(a+d*.056)
        G += [schlauch([a+d*x for x in (.001, .006)], .0180, creme()), schlauch([a+d*x for x in (.106, .113)], .0195, creme())]
        e = Vector(LK(s)[-3]); G += [schlauch([e+Vector((-.004, 0, -.012)), e+Vector((-.030, -s*.018, -.036)), a+d*.05+Vector((0, -s*.010, -.050)), a+d*.092+Vector((0, -s*.004, -.046))], .0042, C, [1.3, 1, 1, 1.35]), box((.026, .020, .026), tuple(e+Vector((0, 0, -.006))), C, .006)]
        G.append(schlauch([e+Vector((.010, 0, -.012)), (x0+.075, s*.150, z0-.005), (x0+.060, s*.060, z0-.075), (sax(.80)+.035, s*.026, .80)], .0026, 'plastik_schwarz'))
    GL = leer((x0+.011, -.118, z0+.020), (math.radians(28), math.radians(16), 0)); O, HB = glocke(); an(GL, O+[HB]); HB.rotation_euler = (0, 0, math.radians(-150)); G += [GL, dreh([(.0112, -.007), (.0150, -.006), (.0150, .006), (.0112, .007)], C, 32, achse='y', loc=(x0+.011, -.118, z0+.013))]; r['glocke'] = GL; r['hebel'] = HB
    LP = leer((sax(.855)+.098, 0, .868)); an(LP, lampe()); G += [LP, schlauch([(sax(.85)+.02, 0, .848), (sax(.85)+.055, 0, .832), (sax(.85)+.072, 0, .840)], .0050, C)]
    an(B, G); V = leer(tuple(VA), eltern=B); an(V, laufrad()); r['vorn'] = V; V.rotation_euler = (0, .3, 0); r['basis'] = B
    for o in loch if fein else []: o.hide_render = True
    bpy.context.view_layer.update(); return r
def rollen(r, wege, art='weich', N=None, x0=None):
    """bicycle moves along its own direction: wege = [(frame, metres)]; wheels turn with it, backwards also the cranks. Sampled per frame"""
    W = r['wurzel']; p0 = W.location.copy(); d = Vector((math.cos(W.rotation_euler.z), math.sin(W.rotation_euler.z), 0)); F = range(1, (N or wege[-1][0])+1); ez = lambda u: u*u*(3-2*u); k0 = r['kurbel'].rotation_euler.y; v0 = r['vorn'].rotation_euler.y; kd = 0; alt = None
    for f in F:
        s = wege[0][1]
        for (a, x), (b, y) in zip(wege, wege[1:]):
            if f >= a: u = min(1, (f-a)/max(1, b-a)); s = x+(y-x)*(ez(u) if art == 'weich' else u)
        W.location = p0+d*s; W.keyframe_insert('location', frame=f); w = s/R
        if alt is not None and s < alt: kd += (s-alt)/R*18/44
        alt = s
        for o, b in ((r['vorn'], v0+w), (r['hinten'], w), (r['kurbel'], k0+kd)): o.rotation_euler.y = b; o.keyframe_insert('rotation_euler', index=1, frame=f)
        for pe in r['pedale']: pe.rotation_euler.y = -(k0+kd); pe.keyframe_insert('rotation_euler', index=1, frame=f)
def klingeln(r, f):
    """thumb lever flicks at frame f and the bell shivers"""
    H = r['hebel']; z = H.rotation_euler.z; key(H, 'rotation_euler', [(1, z), (f-3, z), (f, z+.75), (f+2, z-.1), (f+4, z)], 'raus', 2); G = r['glocke']; e = G.rotation_euler.copy()
    for q in range(f, f+16): G.rotation_euler = (e.x+.10*math.exp(-(q-f)/5)*math.sin((q-f)*2.4), e.y, e.z); G.keyframe_insert('rotation_euler', frame=q)
    G.rotation_euler = e; G.keyframe_insert('rotation_euler', frame=max(1, f-1))
# ================================================================= split-flap sign
ZEI = ' 0123456789€'; FW, FH = .098, .190                                                     # size of one flap field (both halves together)
def _zbild(c, punkt):
    s = 4; w, h = 98*s, 190*s; im = Image.new('RGB', (w, h), (24, 26, 32)); d = ImageDraw.Draw(im)
    for y in range(h): v = int(8*math.cos((y/h)*math.pi*2)); d.line([(0, y), (w, y)], fill=(26+v, 28+v, 35+v))
    if c != ' ':
        f = font('m9', 166*s if c != '€' else 142*s); b = d.textbbox((0, 0), c, font=f); bw, bh = b[2]-b[0], b[3]-b[1]; L = Image.new('L', (bw+8, bh+8)); ImageDraw.Draw(L).text((4-b[0], 4-b[1]), c, font=f, fill=255); L = L.resize((min(int(w*(.78 if not punkt else .70)), bw), int(134*s if c != '€' else 118*s)), Image.LANCZOS); im.paste((255, 255, 250) if c != '€' else (255, 214, 60), (int((w-L.size[0])/2-(w*.085 if punkt else 0)), (h-L.size[1])//2), L)
        if punkt: d.rounded_rectangle([w-20*s, h-50*s, w-4*s, h-29*s], 5*s, fill=(255, 255, 250))
    return im
def _halb(c, oben, punkt, rueck=False):
    """half flap: hinge at the origin, hangs up (oben) or down; its picture looks to -Y (rueck: to +Y, upside down, so that it reads when folded over)"""
    m = bildmat(f'ziffer{ord(c)}{int(punkt)}', _zbild(c, punkt), .34, .25); t = .0016; h = FH/2-.0012; s = 1 if oben else -1; P = runde(FW-.004, h, .006, 4, (0, s*(h/2+.0012))); o = platte(P, -t/2, t/2, m, 'klappe')
    def fn(x, y, z, n):
        if abs(n.y) < .5: return (.02, .02)
        if (n.y < 0) != rueck: return (.5+x/FW, .5+z/FH)
        return (.02, .02)
    if rueck:                                                                                 # lies above the hinge while folded back: shows the lower half of the new digit after the fall
        def fn(x, y, z, n): return (.5+x/FW, .5-z/FH) if n.y > .5 else (.02, .02)
    return uvs(o, fn)
class Klapptafel:
    """split-flap display: stellen fields for digits + euro field, white rounded housing, red cord. Origin = centre of the housing, front to -Y.
    zeige(f, 500) sets a value; every change makes the flaps fall (dauer frames per flap)"""
    def __init__(s, stellen=4, wert=500, eltern=None):
        s.n = stellen; s.g = leer(eltern=eltern, name='tafel'); s.B = (stellen+1)*(FW+.008)+.052; s.H = FH+.060; w, h = s.B, s.H; W = mat('emaille', '#fbfaf4', .25, lack=.8); O = []
        k = platte(runde(w, h, .030, 10), -.034, .040, W, 'gehaeuse'); f = platte(runde(w-.040, h-.046, .012, 6), -.09, .010, mat('innen', '#0e1014', .6), 'fenster'); fase(k, .006); bohren(k, f); O += [k, f]
        s.x = [(-(stellen)/2+i)*(FW+.008) for i in range(stellen+1)]
        for x in s.x: O += [zyl(.0030, FW+.004, (x, -.006, 0), 'dunkelstahl', 'x', n=20)]
        for i in range(stellen): O.append(box((.0035, .020, FH), ((s.x[i]+s.x[i+1])/2, -.012, 0), mat('steg', '#2b2e36', .5), .001))
        rot = mat('kordel', '#e0202c', .6, relief=.6, korn=220)
        for q in (-1, 1): O += [dreh([(.0065, -.004), (.0125, -.003), (.0125, .003), (.0065, .004)], 'messing', 32, achse='y', loc=(q*(w/2-.034), -.036, h/2-.0155)), schlauch([(q*(w/2-.034), -.040, h/2-.016), (q*(w/2-.040), -.030, h/2+.02), (q*.09, 0, h/2+.115), (0, 0, h/2+.150)], .0050, rot)]
        O += [kugel(.0125, (0, 0, h/2+.152), rot, (1, 1, 1.2)), schlauch([(0, 0, h/2+.15), (0, 0, h/2+1.6), (0, 0, h/2+3.2)], .0055, rot)]
        for a in range(4): O.append(dreh([(0, -.0372), (.0046, -.0370), (.0050, -.0340), (0, -.034)], chrom(), 24, achse='y', loc=((1 if a % 2 else -1)*(w/2-.0125), 0, (1 if a//2 else -1)*(h/2-.0125))))
        an(s.g, O); s.zst = s._t(wert); s.alt = list(s.zst); s.K = [[(1, c)] for c in s.zst]; s.frei = [1]*(stellen+1)
    def _t(s, v): t = str(v).rjust(s.n)[-s.n:]; return list(t)+['€']
    def zeige(s, f, wert, dauer=3, versatz=0, ueber=()):
        """ueber = values shown in between"""
        for v in list(ueber)+[wert]:
            for i, c in enumerate(s._t(v)):
                if c != s.K[i][-1][1]: q = max(f+versatz*i, s.K[i][-1][0]+dauer); s.K[i].append((q, c))
            f += dauer
        s.d = dauer
    def fertig(s, N):
        """builds the flaps"""
        import bpy
        def sicht(o, a, b):
            o.hide_render = True; o.keyframe_insert('hide_render', frame=0)
            o.hide_render = False; o.keyframe_insert('hide_render', frame=a)
            if b <= N+1: o.hide_render = True; o.keyframe_insert('hide_render', frame=b)
            for c in kurven(o):
                if c.data_path == 'hide_render':
                    for p in c.keyframe_points: p.interpolation = 'CONSTANT'
        for i, K in enumerate(s.K):
            pk = s.n == 5 and i == 1 or s.n == 4 and i == 0; x = s.x[i]; d = getattr(s, 'd', 3)
            for j, (f, c) in enumerate(K):
                fn = K[j+1][0] if j+1 < len(K) else 10**6; a = _halb(c, True, pk); u = _halb(c, False, pk); a.location = u.location = (x, -.008, 0); an(s.g, [a, u]); sicht(a, 1 if j == 0 else f, fn); sicht(u, 1 if j == 0 else f+d-1, fn+d-1)
                if j:
                    v = _halb(K[j-1][1], True, pk); h = _halb(c, True, pk, True); e = leer((x, -.0102, 0), eltern=s.g); h.location.y = .0009; v.location.y = -.0009; an(e, [v, h])
                    for q in range(d+1): e.rotation_euler = (math.radians([0, 180][q == d] if q in (0, d) else 180*(q/d)**1.25), 0, 0); e.keyframe_insert('rotation_euler', index=0, frame=f+q-1)
                    for c_ in kurven(e):
                        for p in c_.keyframe_points: p.interpolation = 'LINEAR'
                    sicht(v, f, f+d-1); sicht(h, f, f+d-1)
        return s.g
# ================================================================= cardboard sign, tag, notes
def _pappe(w, h, text, sub=None, farbe=(24, 26, 34)):
    s = 5; W, H = int(w*1000*s), int(h*1000*s); g = np.random.default_rng(4); a = np.full((H, W, 3), (250, 247, 238), 'f4'); import cv2; n = cv2.GaussianBlur(g.normal(0, 1, (H, W)).astype('f4'), (0, 0), 3); a += (n/n.std()*1.6)[..., None]; im = Image.fromarray(a.clip(0, 255).astype('u1')); d = ImageDraw.Draw(im)
    q = H*.70; f = font('m9', q)
    while d.textlength(text, font=f) > W*.86: q *= .97; f = font('m9', q)
    b = d.textbbox((0, 0), text, font=f); d.text(((W-b[2]-b[0])/2, (H-b[3]-b[1])/2+H*.02), text, font=f, fill=farbe); return im
def pappschild(vorn='500 €', hinten=None, w=.30, h=.17, farbe=(24, 26, 34), farbe2=(214, 24, 34)):
    """card with string; origin = top of the string loop, hangs down, front to -Y. The back carries `hinten`"""
    e = leer(name='pappe'); z = -.115-h/2; o = platte(runde(w, h, .012, 5), -.0018, .0018, mat('pappkante', '#d9c39a', .8), 'pappe'); o.data.materials.append(bildmat('pp'+vorn, _pappe(w, h, vorn, farbe=farbe), .75)); o.data.materials.append(bildmat('pp'+(hinten or 'leer'), _pappe(w, h, hinten or ' ', farbe=farbe2), .75))
    for f in o.data.polygons: f.material_index = 1 if f.normal.y < -.5 else 2 if f.normal.y > .5 else 0
    uvs(o, lambda x, y, z_, n: (.5+x/w*(1 if n.y < 0 else -1), .5+z_/h)); o.location = (0, 0, z); S = M('papier', farbe='#c98f4a'); O = [o]
    for q in (-1, 1): O += [dreh([(.0035, -.0028), (.0072, -.0024), (.0072, .0024), (.0035, .0028)], 'messing', 28, achse='y', loc=(q*(w/2-.018), 0, z+h/2-.018)), schlauch([(q*(w/2-.018), -.003, z+h/2-.018), (q*(w/2-.026), -.002, z+h/2+.004), (q*.030, 0, -.022), (q*.012, 0, .006), (0, 0, .013)], .0019, S)]
    return an(e, O)
def schildchen(text='Ruths Rad', w=.112, h=.046):
    """enamel name tag on a small ring; origin = ring, hangs down, front to -Y, back is blank"""
    s = 12; W, H = int(w*1000*s), int(h*1000*s); im = Image.new('RGB', (W, H), rgbi('#e4253a')); d = ImageDraw.Draw(im); d.rounded_rectangle([W*.03, H*.07, W*.97, H*.93], H*.18, outline=(255, 246, 226), width=int(H*.035)); q = H*.62; f = font('caveat-700', q)
    while d.textlength(text, font=f) > W*.80: q *= .97; f = font('caveat-700', q)
    b = d.textbbox((0, 0), text, font=f); d.text(((W-b[0]-b[2])/2, (H-b[1]-b[3])/2+H*.03), text, font=f, fill=(255, 250, 236))
    e = leer(name='tag'); z = -.022-h/2; o = platte(runde(w, h, .010, 6), -.0014, .0014, mat('tagrand', '#e4253a', .3, lack=.8), 'tag'); o.data.materials.append(bildmat('tagbild', im, .3, .8))
    for f in o.data.polygons: f.material_index = int(f.normal.y < -.5)
    uvs(o, lambda x, y, z_, n: (.5+x/w, .5+z_/h)); o.location = (0, 0, z); r = [(.012*math.cos(a), 0, -.012+.012*math.sin(a)) for a in np.linspace(0, TAU, 12, endpoint=False)]; return an(e, [o, schlauch(r, .0013, chrom(), zyklisch=True), dreh([(.0028, -.002), (.0058, -.0018), (.0058, .0018), (.0028, .002)], 'messing', 24, achse='y', loc=(0, 0, z+h/2-.007))])
def rgbi(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def _schein():
    """invented note: light green, one circle, two bars, wave lines. No numbers, no words"""
    s = 9; W, H = 140*s, 75*s; yy, xx = np.mgrid[0:H, 0:W].astype('f4'); u, v = xx/W, yy/H; a = np.full((H, W, 3), (150, 222, 150), 'f4'); a += ((np.sin(u*3+v*2)*.5)[..., None])*A((22, 10, 22)); d = A((24, 128, 78), 'f4')
    for k in range(3): l = np.clip(np.abs(((v*22+1.6*np.sin(u*(7+4*k)+k*2)+k*.33) % 1)-.5)*8-2.9, 0, 1)[..., None]*.35; a = a*(1-l)+d*l
    im = Image.fromarray(a.clip(0, 255).astype('u1')); g = ImageDraw.Draw(im); D = (16, 112, 68); g.rounded_rectangle([W*.025, H*.05, W*.975, H*.95], H*.07, outline=D, width=int(H*.026)); q = H*.29; g.ellipse([W/2-q, H/2-q, W/2+q, H/2+q], fill=(226, 247, 222), outline=D, width=int(H*.04)); q *= .52; g.ellipse([W/2-q, H/2-q, W/2+q, H/2+q], fill=D)
    for x in (.155, .845): g.rounded_rectangle([W*(x-.035), H*.18, W*(x+.035), H*.82], H*.05, fill=D)
    return im
def schein(biegung=.35, welle=.0015, seed=0, name='schein', w=.140, h=.075):
    """note, centre at the origin, long side along x, short along z, picture on both sides; biegung = bend about the long axis direction (radians over the length)"""
    g = random.Random(seed); p = [g.uniform(0, 6) for _ in range(4)]
    def fn(u, v): x = (u-.5)*w; z = (v-.5)*h; y = biegung*w*.5*((u-.5)*2)**2*.5+welle*(math.sin(u*7+p[0])*math.cos(v*4+p[1])+.6*math.sin(v*6+p[2]+u*3)); return (x, y, z)
    o = flaeche(fn, 25, 13, bildmat('scheinbild', _schein(), .62), name); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .00025; return uvs(o, lambda x, y, z, n: (.5+x/w, .5+z/h))
def muenze(r=.0125, d=.0022, m=None):
    """plain invented coin: rim, ring, star of dots"""
    o = dreh([(0, 0), (r-.0006, 0), (r, .0004), (r, d-.0004), (r-.0006, d), (r-.0016, d), (r-.0021, d-.0004), (r*.55, d-.0004), (r*.52, d+.0001), (0, d+.0001)], m or 'messing', 48, 'muenze'); return o
