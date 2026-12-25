"""Loch im Flugzeugfenster. Einheit der Fenstermodelle: 1 = 10 cm. x = nach draussen, y = laengs am Rumpf, z = oben. Schnittebene y = 0 (die Haelfte y < 0 fehlt)."""
from kern import *
import kern as K, bpy, bmesh
from mathutils import Vector
A, B, R = 1.15, 1.65, .9                                   # halbe Oeffnung 23 x 33 cm, Eckradius 9 cm
X_I, X_M, X_A = (-.66, -.59), (-.17, .01), (.26, .50)      # innere, mittlere, aeussere Scheibe (Dicken 1.6- bis 2.4fach, damit man sie am Handy sieht)
ZL = -1.30; RL = .052                                      # Loch: Hoehe, Radius
GELB, GRUEN, BLAU = '#ffc21a', '#22c94f', '#1f6df0'
woelb = lambda z: -z*z/44                                  # Rumpfkruemmung (Radius 2.2 m)
# ------------------------------------------------------------------ Material
def klar(name='klar', ton=(.93, .975, 1), spiegel=.75, rau=.02, grund=.03):
    """billiges Acryl: durchsichtig + Spiegelung am Rand, ohne Brechung"""
    if name in K._M: return K._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    t = N('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (*ton, 1); g = N('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = rau; lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5
    p = N('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = 4.; q = N('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = spiegel; q.inputs[2].default_value = grund; x = N('ShaderNodeMixShader'); o = N('ShaderNodeOutputMaterial')
    L(lw.outputs['Facing'], p.inputs[0]); L(p.outputs[0], q.inputs[0]); L(q.outputs[0], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(g.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0]); K._M[name] = m; return m
def kante(farbe): return mat('kante'+farbe, farbe, rau=.18, leucht=.35, lack=.6)
def luftmat(): return mat('luftball', '#9fe6ff', rau=.2, leucht=.45, lack=.6)
def weiss(): return mat('pfeilweiss', '#ffffff', rau=.4, leucht=.75)
def lackweiss():
    """weisser Rumpf, unter dem Fenster ein blauer und ein schmaler roter Zierstreifen (Objektkoordinate z)"""
    if 'rumpflack' in K._M: return K._M['rumpflack']
    m = mat('rumpflack', '#b4cbdf', rau=.24, lack=.8); nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -5; mr.inputs[2].default_value = 5; c = nt.nodes.new('ShaderNodeValToRGB'); r = c.color_ramp; r.interpolation = 'CONSTANT'; u = lambda z: (z+5)/10
    r.elements[0].position = 0; r.elements[0].color = (*rgb('#1766c4'), 1); r.elements[1].position = u(-2.42); r.elements[1].color = (*rgb('#b4cbdf'), 1)
    for z, h in ((-2.36, '#e23a2e'), (-2.24, '#b4cbdf')): e = r.elements.new(u(z)); e.color = (*rgb(h), 1)
    L = nt.links.new; L(tc.outputs['Object'], sp.inputs[0]); L(sp.outputs['Z'], mr.inputs[0]); L(mr.outputs[0], c.inputs[0]); L(c.outputs[0], p.inputs['Base Color']); return m
def innenplastik(): return mat('innenplastik', '#f1efe9', rau=.42, lack=.1, relief=.05, korn=30)
def wolle(): return mat('wolle', '#ffcf5c', rau=.95, relief=1., korn=9, fleck=.55, fleck_farbe='#e8a02e')
# ------------------------------------------------------------------ Formen
def umriss(d=0, halb=True, s=1., k=12):
    """Punkte (y, z) des abgerundeten Fensters, um d nach aussen versetzt; halb: von unten Mitte ueber y > 0 bis oben Mitte"""
    a, b, r = A+d, B+d, R+d; P = [(y, -b) for y in np.linspace(0, a-r, 4)[:-1]]+[(a-r+r*math.sin(w), -(b-r)-r*math.cos(w)) for w in np.linspace(0, math.pi/2, k)]
    P += [(a, z) for z in np.linspace(-(b-r), b-r, 6)[1:-1]]+[(a-r+r*math.cos(w), b-r+r*math.sin(w)) for w in np.linspace(0, math.pi/2, k)]+[(y, b) for y in np.linspace(a-r, 0, 4)[1:]]
    if not halb: P += [(-y, z) for y, z in P[-2:0:-1]]
    return np.array(P)*s
def rechteck(w, h, halb=True, r=.02):
    """gleich viele Punkte wie umriss, auf einem Rechteck"""
    U = umriss(0, halb); return np.array([np.array(p)*min(w/max(1e-9, abs(p[0])), h/max(1e-9, abs(p[1]))) for p in U])
def loft(stationen, m, halb=True, deckel=None, rund=.012, name='loft'):
    """geschlossenes Profil: jede Station = (Punkte (y, z), x). halb: Schnittflaechen bei y = 0 mit Material deckel"""
    n = len(stationen[0][0]); k = len(stationen); V = [(x+woelb(z), y, z) for P, x in stationen for y, z in P]; F = []
    for i in range(k):
        j = (i+1) % k
        for q in range(n-1 if halb else n): w = (q+1) % n; F.append((i*n+q, i*n+w, j*n+w, j*n+q))
    nf = len(F)
    if halb: F += [tuple(i*n for i in range(k)), tuple(i*n+n-1 for i in range(k))]
    o = K._mesh(name, V, F, m); b = bmesh.new(); b.from_mesh(o.data); b.faces.ensure_lookup_table()
    if halb and deckel is not None:
        o.data.materials.append(M(deckel) if isinstance(deckel, str) else deckel)
        for f in b.faces:
            if all(abs(v.co.y) < 1e-6 for v in f.verts): f.material_index = 1
    bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    if rund: fase(o, rund, 2)
    else: e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(38)
    return o
def profil(P, m, halb=True, deckel=None, rund=.012, name='profil'): return loft([(umriss(d, halb), x) for d, x in P], m, halb, deckel, rund, name)
def scheibe(X, farbe, halb=True, d=.02, loch=False, name='scheibe', nr=12, lochr=RL, klarmat=None):
    """dicke klare Scheibe mit farbiger Kante; Formschluessel 'bogen': 1 = eine Einheit nach draussen gewoelbt"""
    U = umriss(d, halb); n = len(U); S = [i/nr for i in range(1, nr+1)]; V = []; F = []; mi = []
    for x in X: V += [(x, 0, 0)]+[(x+woelb(y*0+z*s), y*s, z*s) for s in S for y, z in U]
    q1 = 1+nr*n; r_ = range(n-1 if halb else n)
    for sd, o in ((0, 0), (1, q1)):
        for i in r_: F.append((o, o+1+i, o+1+(i+1) % n)); mi.append(0)
        for k in range(nr-1):
            for i in r_: w = (i+1) % n; F.append((o+1+k*n+i, o+1+(k+1)*n+i, o+1+(k+1)*n+w, o+1+k*n+w)); mi.append(0)
    e = 1+(nr-1)*n
    for i in r_: w = (i+1) % n; F.append((e+i, e+w, q1+e+w, q1+e+i)); mi.append(1)
    if halb:
        for c in (0, n-1):
            F.append((0, 1+c, q1+1+c, q1)); mi.append(1)
            for k in range(nr-1): a, b = 1+k*n+c, 1+(k+1)*n+c; F.append((a, b, q1+b, q1+a)); mi.append(1)
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], F); me.materials.append(klarmat or klar()); me.materials.append(kante(farbe)); me.polygons.foreach_set('material_index', mi); me.polygons.foreach_set('use_smooth', [True]*len(F))
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.shape_key_add(name='Basis'); sk = o.shape_key_add(name='bogen'); sk.value = 0
    for i, v in enumerate(V):
        s = 0 if i in (0, q1) else S[((i-1) if i < q1 else (i-q1-1))//n]; sk.data[i].co.x = v[0]+(1-s*s)*(1-.25*s*s)
    if loch:
        l = X[1]-X[0]; f = .02; mx = (X[0]+X[1])/2+woelb(ZL); c = dreh([(0, -l), (lochr+f+l/2, -l), (lochr+f, -l/2-.002), (lochr, -l/2+f), (lochr, l/2-f), (lochr+f, l/2+.002), (lochr+f+l/2, l), (0, l)], kante(farbe), 48, 'bohrer', (mx, 0, ZL), 'x'); c.modifiers.clear(); bohren(o, c); c.visible_camera = False
    e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = math.radians(38); return o
def biegen(o, paare, art='weich'):
    k = o.data.shape_keys.key_blocks['bogen']; k.slider_min = -2; k.slider_max = 2
    for f, v in paare: k.value = v; k.keyframe_insert('value', frame=f)
    ip, ea = dict(weich=('SINE', 'EASE_IN_OUT'), federnd=('BACK', 'EASE_OUT'), ruck=('ELASTIC', 'EASE_OUT'))[art]; kv = kurven(o.data.shape_keys)
    if 'loch' in o.modifiers:         # der Bohrer wandert mit der Woelbung
        c = o.modifiers['loch'].object; x0 = c.location.x; sl = -ZL/(B+.02); g = (1-sl*sl)*(1-.25*sl*sl)
        for f, v in paare: c.location.x = x0+v*g; c.keyframe_insert('location', index=0, frame=f)
        kv += kurven(c)
    for c in kv:
        P = list(c.keyframe_points)
        for q, w in zip(P, P[1:]+P[-1:]): q.interpolation = ip if abs(q.co.y-w.co.y) > 1e-6 else 'LINEAR'; q.easing = ea          # gleiche Werte: Ruhe (elastisch wuerde sonst schwingen)
def verschmelzen(teile, m, name='teile'):
    """viele kleine (V, F) zu einem Netz"""
    V, F = [], []
    for v, f in teile: k = len(V); V += list(v); F += [tuple(k+i for i in q) for q in f]
    return K._mesh(name, V, F, m, glatt=False)
def nieten(halb=True, x=.505, W=2.6, H=3.6):
    """zwei Reihen Senknieten um das Fenster und entlang der Stringer"""
    T = []
    def niete(y, z, r=.032):
        n = 10; rr = [(r, 0), (r*.85, .012), (0, .016)]; v = [(x+woelb(z)+h, y+q*math.cos(a), z+q*math.sin(a)) for q, h in rr[:2] for a in np.linspace(0, 2*math.pi, n, endpoint=False)]+[(x+woelb(z)+.016, y, z)]
        T.append((v, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[(n+i, n+(i+1) % n, 2*n) for i in range(n)]))
    for d, k in ((.30, 1), (.50, 1)):
        U = umriss(d, False, k=40); L = np.cumsum([0]+[np.linalg.norm(a-b) for a, b in zip(U, np.roll(U, -1, 0))]); nn = 44
        for q in range(nn): s = (q+.5*(d > .4))/nn*L[-1]; i = min(len(U)-1, np.searchsorted(L, s, 'right')-1); t = (s-L[i])/(L[i+1]-L[i]); p = U[i]*(1-t)+U[(i+1) % len(U)]*t; (niete(*p) if not halb or p[0] > .05 else 0)
    for z in (-3.0, -2.75, 2.75, 3.0):
        for y in np.arange(-W+.15, W, .24):
            if (not halb or y > .05) and abs(z) < H: niete(y, z)
    o = verschmelzen(T, M('stahl_matt'), 'nieten'); o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons)); return o
def wand(halb=True, W=2.6, H=3.6, innen=True, aussen=True, dichtung=True):
    """Rumpfwand um das Fenster: Haut, Metallrahmen, Dichtung, Daemmung, Stringer, Innenverkleidung mit Trichter"""
    Q = rechteck(W, H, halb); U = lambda d: umriss(d, halb); mix = lambda d, t: U(d)*(1-t)+Q*t; O = {}; schnittalu = M('schnittmetall', farbe='#e3e7eb', rau=.35, metall=.75)
    if aussen:
        T = np.linspace(0, 1, 7); O['haut'] = loft([(mix(.10, t), .50) for t in T]+[(mix(.10, t), .43) for t in T[::-1]], lackweiss(), halb, schnittalu, .008, 'haut'); O['nieten'] = nieten(halb, W=W, H=H)
    O['rahmen'] = profil([(.10, .43), (.62, .43), (.62, .35), (.21, .35), (.21, -.33), (-.05, -.33), (-.05, -.24), (.10, -.24)], M('stahl_matt'), halb, schnittalu, .015, 'rahmen')
    if dichtung: O['dichtung'] = profil([(-.08, .25), (.03, .25), (.03, .49), (.10, .49), (.10, -.24), (-.09, -.24), (-.09, -.18), (.03, -.18), (.03, .02), (-.08, .02)], M('gummi'), halb, mat('gummischnitt', '#34363a', .6), .012, 'dichtung')
    if innen:
        T = np.linspace(0, 1, 5)[1:]; r = random.Random(4); wz = lambda a: a+.03*math.sin(a*9)
        O['verkleidung'] = loft([(U(d), x) for d, x in [(-.06, -.53), (.10, -.53), (.10, -.66), (.28, -.80), (.46, -.92)]]+[(mix(.46, t), -.96) for t in T]+[(mix(.42, t), -1.05) for t in T[::-1]]+[(U(d), x) for d, x in [(.42, -1.02), (.30, -.96), (.18, -.88), (.04, -.76), (-.06, -.73), (-.06, -.67), (.03, -.67), (.03, -.58), (-.06, -.58)]], innenplastik(), halb, mat('plastikschnitt', '#ffffff', .5), .012, 'verkleidung')
        n = 9; S = [(mix(.70, t), .33+.03*math.sin(7*t)) for t in np.linspace(0, 1, n)]+[(mix(.70, t), -.88+.16*(1-t)**3+.05*math.sin(11*t+1)) for t in np.linspace(1, 0, n)]; O['wolle'] = loft(S, wolle(), halb, wolle(), .03, 'wolle')
        O['stringer'] = []
        for z in (-2.87, 2.87):
            Zp = [(.43, .16), (.43, -.03), (.39, -.03), (.39, .11), (.13, .11), (.13, .04), (.09, .04), (.09, .15), (.39, .15), (.39, .16)]; x0 = woelb(z); y0 = -.006 if halb else -W; V = [(x+x0, y, z+h) for y in (y0, W) for x, h in Zp]; k = len(Zp); F = [tuple(range(k)), tuple(range(2*k-1, k-1, -1))]+[(i, i+k, (i+1) % k+k, (i+1) % k) for i in range(k)]; O['stringer'].append(fase(K._mesh('stringer', V, F, schnittalu), .008, 2))
    return O
def eis(x, r=.34, seite=-1, seed=3, n=95):
    """Eiskranz aus gefiederten Nadeln um das Loch auf der Scheibenflaeche bei x"""
    g = random.Random(seed); T = []; x = x+woelb(ZL)
    def nadel(p, w, l, b):
        c, s = math.cos(w), math.sin(w); q = (p[0]+c*l, p[1]+s*l); m_ = (p[0]+c*l*.35, p[1]+s*l*.35); h = seite*b*.8; V = [(x, *p), (x, m_[0]-s*b, m_[1]+c*b), (x, *q), (x, m_[0]+s*b, m_[1]-c*b), (x+h, *m_)]; T.append((V, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]))
    for i in range(n):
        w = 2*math.pi*(i+g.uniform(-.4, .4))/n; r0 = RL+.022+g.uniform(0, .02); l = (r-r0)*g.uniform(.35, 1.)*(1.1 if i % 6 == 0 else .75); p = (r0*math.cos(w), ZL+r0*math.sin(w)); w2 = w+g.uniform(-.12, .12); nadel(p, w2, l, .008+.004*g.random())
        for k in range(int(l/.034)):
            t = (k+1)*.034; e = (l-t)*.42
            for sg in (-1, 1): nadel((p[0]+math.cos(w2)*t, p[1]+math.sin(w2)*t), w2+sg*1.02, e*g.uniform(.6, 1.1), .0045)
    return verschmelzen(T, mat('eis', '#f4fbff', rau=.15, leucht=.55, lack=1.), 'eis')
def gas(n, drin, bereich, t, r=.045, seed=1, tempo=.035, schub=None, m=None, f0=1, f1=None):
    """Luftteilchen, die in einem Raum fliegen und abprallen. drin(P) -> bool je Punkt, bereich = (min, max), schub(f) = Beschleunigung"""
    g = np.random.default_rng(seed); lo, hi = map(np.array, bereich); P = []
    for _ in range(40000):
        p = g.uniform(lo, hi)
        if drin(p[None])[0] and all(np.linalg.norm(p-q) > 2.15*r for q in P): P.append(p)
        if len(P) == n: break
    P = np.array(P); n = len(P); v = g.normal(size=(n, 3)); v *= tempo*g.uniform(.6, 1.5, (n, 1))/np.linalg.norm(v, axis=1)[:, None]; pr = kugel(r, (0, 0, 0), m or luftmat(), sub=3); me = pr.data; bpy.data.objects.remove(pr); O = []
    for i in range(n): o = bpy.data.objects.new('luft', me); bpy.context.scene.collection.objects.link(o); O.append(o); o.scale = [g.uniform(.8, 1.12)]*3
    for f in range(f0, (f1 or t.N)+1):
        for i, o in enumerate(O): o.location = P[i]; o.keyframe_insert('location', frame=f)
        for _ in range(2):
            if schub: v += np.array(schub(f))/2
            sp = np.linalg.norm(v, axis=1)[:, None]; v *= np.clip(tempo*2.6/np.maximum(sp, 1e-9), 0, 1)
            for ax in range(3):
                q = P.copy(); q[:, ax] += v[:, ax]/2; ok = drin(q); P[ok] = q[ok]; v[~ok, ax] *= -1
            d = P[:, None]-P[None]; l = np.linalg.norm(d, axis=2)+np.eye(n)*9
            for i, j in zip(*np.where(np.triu(l < 2*r))):
                e = d[i, j]/l[i, j]; a = (v[i]-v[j])@e
                if a < 0: v[i] -= a*e; v[j] += a*e
    for o in O:
        for c in kurven(o):
            for q in c.keyframe_points: q.interpolation = 'LINEAR'
    return O
kasten = lambda *b: (lambda P: np.all([(P[:, i] > b[i][0]) & (P[:, i] < b[i][1]) for i in range(3)], axis=0))
def oder(*f): return lambda P: np.any([g(P) for g in f], axis=0)
def wachs(p, f, d=7, art='federnd', von=.02, bis=1.): key(p, 'scale', [(1, (von,)*3), (max(1, f-1), (von,)*3), (f+d, (bis,)*3)], art); return p
def druckpfeil(y, z, x0, x1, r=.075): return pfeil((x0, y, z), (x1, y, z), r, weiss(), 2.5)
def licht(von, ziel, gr, kraft, farbe=(1, 1, 1)):
    from common import area
    l = area(Vector(von), Vector(ziel), gr, kraft, farbe, 'licht'); l.visible_camera = l.visible_glossy = False; return l
def softbox(cam, x=0., gr=(1.2, 5), kraft=260, versatz=0., kipp=.35):
    """Lichtstreifen, der sich in den Scheiben (Ebene x) spiegelt: Kamera an der Scheibe gespiegelt"""
    from common import area
    l = area(Vector((cam[0], -cam[1]+versatz, cam[2])), Vector((x, 0, 0)), gr[0], kraft, (1, 1, 1), 'softbox'); l.data.shape = 'RECTANGLE'; l.data.size_y = gr[1]; l.rotation_euler.rotate_axis('Z', kipp); l.visible_camera = l.visible_diffuse = l.visible_transmission = False; return l
def himmel(x=70, gr=130, z=0):
    """Himmel mit Wolkendecke weit draussen (leuchtende Flaeche)"""
    m = bpy.data.materials.new('himmel'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sp.inputs[0])
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .30; e[0].color = (*rgb('#cfeeff'), 1); e[1].position = .75; e[1].color = (*rgb('#1c6fd0'), 1); q = r.color_ramp.elements.new(.47); q.color = (*rgb('#7cc6f7'), 1); L(sp.outputs['Z'], r.inputs[0])
    mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 5, 13); L(tc.outputs['Generated'], mp.inputs[0]); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 7; nz.inputs['Roughness'].default_value = .55; L(mp.outputs[0], nz.inputs['Vector'])
    ad = N('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = -4.2; ad.inputs[2].default_value = 2.35; L(sp.outputs['Z'], ad.inputs[0]); s = N('ShaderNodeMath'); s.operation = 'ADD'; L(ad.outputs[0], s.inputs[0]); L(nz.outputs[0], s.inputs[1])
    c = N('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .93; c.color_ramp.elements[1].position = 1.; mp2 = N('ShaderNodeMapRange'); mp2.inputs[1].default_value = .95; mp2.inputs[2].default_value = 1.35; L(s.outputs[0], mp2.inputs[0]); mi = N('ShaderNodeMix'); mi.data_type = 'RGBA'; L(mp2.outputs[0], mi.inputs[0]); L(r.outputs[0], mi.inputs[6])
    w = N('ShaderNodeValToRGB'); w.color_ramp.elements[0].position = .35; w.color_ramp.elements[0].color = (*rgb('#c3d9ea'), 1); w.color_ramp.elements[1].position = .62; w.color_ramp.elements[1].color = (1, 1, 1, 1); L(nz.outputs[0], w.inputs[0]); L(w.outputs[0], mi.inputs[7])
    em = N('ShaderNodeEmission'); L(mi.outputs[2], em.inputs[0]); o = N('ShaderNodeOutputMaterial'); L(em.outputs[0], o.inputs[0]); g = gr/2
    p = K._mesh('himmel', [(x, -g, z-g), (x, g, z-g), (x, g, z+g), (x, -g, z+g)], [(0, 1, 2, 3)], m); return p, mp
def schluessel(m=None):
    """Haustuerschluessel 6 cm, Spitze im Ursprung, Schaft laeuft nach +z, flach in der xz-Ebene"""
    s = 1.; Z = [(0, .0), (.045, .06), (.03, .10), (.075, .145), (.045, .185), (.07, .23), (.035, .27), (.075, .32), (.055, .36), (.085, .40), (.085, .50), (.115, .52), (.115, .58)]; P = [(-.035, .0)]+Z+[(-.105, .58), (-.105, .52), (-.075, .50), (-.075, .05)]; k = len(P); d = .024
    V = [(x, y, z) for y in (-d, d) for x, z in P]; F = [tuple(range(k)), tuple(range(2*k-1, k-1, -1))]+[(i, i+k, (i+1) % k+k, (i+1) % k) for i in range(k)]; ms = m or M('messing'); a = fase(K._mesh('bart', V, F, ms), .006, 2); nut = fase(box((.02, .02, .44), (.0, -d, .27), M('messing', farbe='#a87f30'), r=0), .004)
    kopf = rohr(.215, .075, .062, (.005, 0, .77), ms, 'y', 64); kopf.scale = (1.1, .92, 1) if False else (1, 1, 1); return [a, nut, kopf]
# ------------------------------------------------------------------ Einstellungen
def s2(t):          # Schnitt durch die Rumpfwand: innen dicht, aussen duenn; auf "drueckt" Pfeile gegen die Scheiben
    studio(s=3.2, mitte=(0, 0, 0)); wand(); scheibe(X_I, GELB); scheibe(X_M, GRUEN, loch=True); a = scheibe(X_A, BLAU); fd = t.wort('drückt')
    s = lambda f: (.004 if f > fd else 0, 0, 0)
    gas(125, oder(kasten((-3.3, -1.15), (-.35, .9), (-3.4, 3.4)), kasten((-1.3, -.70), (-.35, .8), (-1.35, 1.35))), ((-3.3, -.35, -3.4), (-.70, .9, 3.4)), t, .085, 3, .035, s)
    gas(12, kasten((-.50, -.26), (.05, .7), (-1.25, 1.3)), ((-.50, .05, -1.25), (-.26, .7, 1.3)), t, .07, 4, .02)
    gas(9, kasten((.7, 3.2), (-.4, .9), (-3.2, 3.2)), ((.7, -.4, -3.2), (3.2, .9, 3.2)), t, .085, 7, .05)
    for i, z in enumerate((.72, -.62)): wachs(druckpfeil(-.42, z, -2.45, -.80, .15), fd+3*i, 9)
    biegen(a, [(1, 0), (fd, 0), (fd+10, .13), (t.N, .15)], 'federnd')
    kamera([(1, (3.6, -13.5, 1.2), (1.1, 0, .1)), (t.wort('drinnen'), (2.2, -13, 1.), (.7, 0, 0)), (fd+6, (-2.8, -12, .9), (-.75, 0, -.25)), (t.N, (-3.2, -10.8, .8), (-.6, 0, -.25))], 62)
def fenster_frei(halb=False, blende=True):
    """freigestelltes Fenster: Rahmenring + drei Scheiben (volle Form)"""
    i = scheibe(X_I, GELB, False, name='innen'); m = scheibe(X_M, GRUEN, False, loch=True, name='mitte'); a = scheibe(X_A, BLAU, False, name='aussen')
    b = profil([(-.06, -.53), (.10, -.53), (.10, -.66), (.28, -.80), (.46, -.92), (.46, -1.02), (.30, -.97), (.18, -.88), (.04, -.76), (-.06, -.73), (-.06, -.67), (.03, -.67), (.03, -.58), (-.06, -.58)], innenplastik(), False, None, .012, 'blende')
    r = wand(False, innen=False, aussen=False); return i, m, a, b, [r['rahmen'], r['dichtung']]
def s3(t):          # drei Scheiben fahren auseinander, gestaffelt vom Vordergrund unten nach hinten oben
    studio(s=2.6); i, m, a, b, r = fenster_frei(); f = t.wort('drei'); E = eis(X_M[0], .24); g = gruppe([m, E]); m.modifiers['loch'].object.parent = g; ra = gruppe(r)
    for o, p, d in ((b, (-8., -2., -6.5), -7), (i, (-1.35, 0, -.95), -2), (g, (-.2, 0, -.05), 3), (a, (1.0, 0, .95), 8), (ra, (14, -4, 7), 1)): key(o, 'location', [(1, (0, 0, 0)), (f+d-4, (0, 0, 0)), (f+d+6, p)], 'weich' if o in (b, ra) else 'federnd')
    softbox((-11.6, -8.6, 1.7), -1, (1.6, 9), 900, 1.2); kamera([(1, (-9.6, -4.6, 1.3), (0, 0, -.35)), (f-3, (-9.4, -5.8, 1.4), (-.1, 0, -.35)), (t.N, (-10.6, -7.9, 1.6), (-.2, .08, -.72))], 62)
def s4(t):          # eine Hand zieht den Schluessel ueber die innere Scheibe
    from props_hand import hand
    studio(s=2.); i = scheibe(X_I, GELB, False); m = scheibe((.35, .53), GRUEN, False, name='mitte'); f = t.wort('Kratzer'); x = X_I[0]; n = 24
    P = [(x-.006+woelb(z), y, z) for y, z in [(.62-1.15*u, -.42+.55*u+.05*math.sin(u*5)) for u in np.linspace(0, 1, n)]]; w = mat('kratzer', '#ffffff', .8, leucht=.9)
    for k, (dz, r) in enumerate(((0, .012), (.030, .005), (-.024, .004))):
        c = schlauch([(p[0], p[1], p[2]+dz+.003*math.sin(q*2.3+k)) for q, p in enumerate(P)], r, w, [.55+.45*abs(math.sin(q*1.7+k)) for q in range(n)]); key(c, 'data.bevel_factor_end', [(1, 0), (f, 0), (f+13, 1)], 'linear')
    vor = set(bpy.data.objects); hand({1: (-.004, -.0045, .080), 2: (.002, .0045, .083), 3: (.012, .0045, .092)}, (-.045, -.030, .190), (.30, .25, -1.), (.60, .75, .30), curl={4: (0, 48, 60, 34), 5: (0, 55, 66, 38)}, who='mann', sleeve='#1f4f8f')
    hd = [o for o in bpy.data.objects if o not in vor and o.parent is None]; H = gruppe(hd); H.scale = (10,)*3; S = gruppe(schluessel()+[H]); S.scale = (1.15,)*3; d = Vector((-.42, -.52, .80)); S.rotation_mode = 'QUATERNION'; S.rotation_quaternion = d.to_track_quat('Z', 'Y') @ __import__('mathutils').Quaternion((0, 0, 1), HANDDREH); p0 = Vector(P[0])
    key(S, 'location', [(1, p0+Vector((-.9, -.5, .5))), (f-7, p0+Vector((-.12, -.05, .06))), (f, p0)]+[(f+1+q*13/(n-1), Vector(P[q])) for q in range(1, n, 2)]+[(f+14, Vector(P[-1])), (t.N, Vector(P[-1])+Vector((-.30, -.10, .05)))], 'linear')
    softbox((-5., -4.4, .7), 0, (1.0, 7), 330, 1.0); kamera([(1, (-7.0, -4.2, .7), (-.4, 0, .15)), (f, (-6.0, -4.3, .6), (-.4, 0, .10)), (t.N, (-5.6, -4.6, .3), (-.35, 0, -.05))], 62)
HANDDREH = math.pi
def ring(x, f, farbe='#28ff62'):
    r = dreh([(.150+.012*math.cos(a), .012*math.sin(a)) for a in np.linspace(0, 2*math.pi, 10, endpoint=False)], mat('leuchtring', farbe, leucht=2.4), 64, 'ring', (x+woelb(ZL), 0, ZL), 'x'); key(r, 'scale', [(1, (4, 4, 1)), (f-1, (4, 4, 1)), (f+7, (1, 1, 1)), (f+12, (1.18, 1.18, 1)), (f+18, (1, 1, 1))], 'raus'); key(r, 'hide_render', [(1, True), (f-1, False)], 'ruck'); return r
def s5(t):          # innere Scheibe klappt weg, Fahrt ans Loch, gruener Ring
    studio(s=2.); i, m, a, b, r = fenster_frei(); [o.__setattr__('hide_render', True) for o in (b,)]; f = t.wort('mittleren'); E = eis(X_M[0], .24); ring(X_M[0]-.03, f-3)
    p = gruppe([i], (X_I[0], 0, 1.7)); key(p, 'rotation_euler', [(1, (0, 0, 0)), (12, (0, 1.9, 0))], 'rein'); key(p, 'location', [(1, (X_I[0], 0, 1.7)), (16, (X_I[0]-.8, 0, 3.4))], 'rein')
    softbox((-7.6, -6.2, .6), 0, (1.2, 7), 420, .8); kamera([(1, (-7.6, -6.2, .6), (0, 0, -.2)), (f-6, (-3.6, -2.6, -.9), (0, 0, -1.05)), (t.N, (-1.75, -1.0, -1.05), (0, 0, ZL+.03))], 62)
def makro(t, weit=False):
    """Schnitt am Loch: innere, mittlere, aeussere Scheibe + Wandschnitt"""
    wand(); i = scheibe(X_I, GELB); m = scheibe(X_M, GRUEN, loch=True); a = scheibe(X_A, BLAU); return i, m, a
def s6(t):          # Luft stroemt durch das Loch hin und her
    studio(s=1.2, mitte=(0, 0, -1.2)); makro(t); x0 = woelb(ZL); fh, fr = t.wort('hin'), t.wort('her')
    gas(26, kasten((-.55, -.22), (.03, .4), (-1.5, .2)), ((-.55, .03, -1.5), (-.22, .4, .2)), t, .034, 3, .014); gas(16, kasten((.05, .19), (.03, .4), (-1.5, .2)), ((.05, .03, -1.5), (.19, .4, .2)), t, .034, 5, .012)
    w = [(.14+x0, .02, -.45), (.14+x0, 0, -1.0), (.10+x0, -.01, ZL+.02), (-.03+x0, -.01, ZL), (-.20+x0, -.01, ZL), (-.38+x0, 0, -1.12), (-.42+x0, .0, -.55)]
    strom(w, 13, .034, luftmat(), 4, fr-1, 16, .008); strom(w[::-1], 13, .034, luftmat(), fr, t.N, 14, .008, seed=2)
    kamera([(1, (.55, -4.6, -.75), (.02, 0, -1.0)), (fh, (.2, -3.7, -.95), (-.04, 0, -1.1)), (t.N, (-.35, -3.4, -1.0), (.04, 0, -1.08))], 62)
def s7(t):          # gleicher Druck: gleich lange Pfeile, mittlere Scheibe wird gerade
    studio(s=1.9); i, m, a = makro(t); f = t.wort('derselbe'); biegen(m, [(1, .10), (f, .10), (f+9, 0)], 'federnd'); biegen(a, [(1, .02), (f, .02), (f+10, .10)])
    s = lambda q: (0, 0, 0)
    gas(34, kasten((-.53, -.24), (.03, .7), (-1.4, 1.4)), ((-.53, .03, -1.4), (-.24, .7, 1.4)), t, .055, 3, .02); gas(34, kasten((.07, .19), (.03, .7), (-1.4, 1.4)), ((.07, .03, -1.4), (.19, .7, 1.4)), t, .055, 4, .02)
    for z in (.45,):
        for x0, x1 in ((-1.35, -.19), (1.25, .03)): p = druckpfeil(-.12, z, x0, x1, .075); key(p, 'scale', [(1, (.75, .75, .95 if x0 < 0 else .25)), (f, (.8, .8, .95 if x0 < 0 else .3)), (f+9, (1, 1, 1))], 'federnd')
    kamera([(1, (-.9, -7.2, .1), (0, 0, -.1)), (t.N, (.4, -8.4, .35), (.05, 0, -.15))], 62)
def s8(t):          # die aeussere Scheibe traegt die Last
    studio(s=1.9); i, m, a = makro(t); f = t.wort('Last'); v = t.wort('trägt')
    gas(60, kasten((-.53, -.24), (.03, .7), (-1.4, 1.4)), ((-.53, .03, -1.4), (-.24, .7, 1.4)), t, .055, 3, .02); gas(30, kasten((.07, .19), (.03, .7), (-1.4, 1.4)), ((.07, .03, -1.4), (.19, .7, 1.4)), t, .055, 4, .02)
    gas(4, kasten((1.1, 2.4), (-.3, .8), (-1.6, 1.6)), ((1.1, -.3, -1.6), (2.4, .8, 1.6)), t, .055, 8, .05)
    for q, z in enumerate((.6, -.55)): p = druckpfeil(-.12, z, -1.05, .24, .125); key(p, 'scale', [(1, (.02,)*3), (v+2*q, (.02,)*3), (v+2*q+8, (.8, .8, .8)), (f-2, (.8, .8, .8)), (f+7, (1.15, 1.15, 1.06))], 'federnd')
    biegen(a, [(1, .03), (v, .03), (v+12, .16), (f-2, .18), (f+8, .42)], 'federnd'); kamera([(1, (2.2, -7.6, 1.3), (.15, 0, .15)), (t.N, (2.9, -6.6, -.1), (.22, 0, -.2))], 62)
def scherben(X, farbe, f, seed=5, n=34, bogen=.3):
    """aeussere Scheibe (halb) in Stuecken; brechen in Bild f und fliegen nach draussen"""
    g = np.random.default_rng(seed); U = [tuple(p) for p in umriss(.02, True)]; c0 = np.array((.25, .25)); S = []
    while len(S) < n:
        w, r = g.uniform(0, 2*math.pi), 1.9*g.random()**.8; p = c0+r*np.array((math.cos(w), math.sin(w)))
        if 0 < p[0] < A and abs(p[1]) < B and all(np.linalg.norm(p-q) > .16 for q in S): S.append(p)
    def clip(P, p, q):
        m_, d = (p+q)/2, q-p; o = []
        for a, b in zip(P, P[1:]+P[:1]):
            a, b = np.array(a), np.array(b); da, db = (a-m_)@d, (b-m_)@d
            if da <= 0: o.append(tuple(a))
            if da*db < 0: o.append(tuple(a+(b-a)*da/(da-db)))
        return o
    O = []
    for i, p in enumerate(S):
        P = list(U)
        for j, q in enumerate(S):
            if j != i and P: P = clip(P, p, q)
        if len(P) < 3: continue
        P = [a for a, b in zip(P, P[1:]+P[:1]) if np.linalg.norm(np.array(a)-b) > 1e-4]; k = len(P); c = np.mean(P, 0); bx = lambda y, z: bogen*max(0, 1-(y/A)**2)*max(0, 1-(z/B)**2)+woelb(z); cx = (X[0]+X[1])/2+bx(*c)
        V = [(x+bx(y, z)-cx, y-c[0], z-c[1]) for x in X for y, z in P]; F = [tuple(range(k)), tuple(range(2*k-1, k-1, -1))]+[(a, a+k, (a+1) % k+k, (a+1) % k) for a in range(k)]; o = K._mesh('scherbe', V, F, klar(), glatt=False); o.data.materials.append(kante(farbe))
        for q in list(o.data.polygons)[2:]: q.material_index = 1
        b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
        d = c-c0; l = np.linalg.norm(d); s0 = f+int(l*2.2); L0 = np.array((cx, *c)); vel = np.array((.17-.03*l+.05*g.random(), d[0]*.05+.02*g.normal(), d[1]*.045+.02*g.normal())); vel *= .62; rv = g.normal(size=3)*.075; rs = .985
        for q in range(0, 60, 2):
            u = max(0, q); o.location = L0+vel*u+np.array((0, 0, -.0016*u*u)); o.rotation_euler = rv*u; o.keyframe_insert('location', frame=s0+q); o.keyframe_insert('rotation_euler', frame=s0+q)
        o.scale = (1,)*3; O.append(o)
        for kc in kurven(o):
            for q in kc.keyframe_points: q.interpolation = 'LINEAR'
    return O
def s9(t):          # aeussere bricht, mittlere uebernimmt
    studio(s=2.3); wand(); scheibe(X_I, GELB); m = scheibe(X_M, GRUEN, loch=True); f = 4; sp = t.wort('springt'); scherben(X_A, BLAU, f); a = scheibe(X_A, BLAU); biegen(a, [(1, .3), (2, .3)]); key(a, 'hide_render', [(1, False), (f-1, True)], 'ruck')
    biegen(m, [(1, 0), (sp-3, 0), (sp+9, .30), (t.N, .30)], 'ruck')
    gas(60, kasten((-.53, -.24), (.03, .7), (-1.4, 1.4)), ((-.53, .03, -1.4), (-.24, .7, 1.4)), t, .055, 3, .02)
    x0 = woelb(ZL); strom([(-.4+x0, -.01, ZL), (.0+x0, -.01, ZL), (.5, -.02, ZL-.01), (1.4, -.06, ZL+.02), (2.4, -.15, ZL+.1)], 46, .036, luftmat(), sp-6, t.N, 15, .016)
    for q, z in enumerate((.7, -.2)): wachs(druckpfeil(-.12, z, -.95, -.19, .075), sp+2*q, 8)
    kamera([(1, (5.2, -8.2, 1.3), (.35, 0, .05)), (f, (4.9, -7.6, 1.2), (.35, 0, .05)), (f+2, (5.05, -7.75, 1.32), (.45, 0, .15)), (f+5, (4.9, -7.6, 1.15), (.35, 0, .0)), (t.N, (4., -7., .5), (.25, 0, -.2))], 62)
def nebel(x, f0, f1):
    """Beschlag im Spalt: zieht sich zum Loch zurueck"""
    m = bpy.data.materials.new('nebel'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; tc = N('ShaderNodeTexCoord'); vm = N('ShaderNodeVectorMath'); vm.operation = 'DISTANCE'; vm.inputs[1].default_value = (x, 0, ZL); L(tc.outputs['Object'], vm.inputs[0])
    nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], nz.inputs['Vector']); w = N('ShaderNodeMath'); w.operation = 'MULTIPLY_ADD'; w.inputs[1].default_value = 1.5; L(nz.outputs[0], w.inputs[0]); L(vm.outputs['Value'], w.inputs[2])
    R_ = N('ShaderNodeValue'); R_.outputs[0].default_value = 5; s = N('ShaderNodeMath'); s.operation = 'SUBTRACT'; L(R_.outputs[0], s.inputs[0]); L(w.outputs[0], s.inputs[1]); mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = .55; mr.inputs[4].default_value = .82; L(s.outputs[0], mr.inputs[0])
    T = N('ShaderNodeBsdfTransparent'); D = N('ShaderNodeEmission'); D.inputs[0].default_value = (*rgb('#e6f1f8'), 1); D.inputs[1].default_value = .95; mx = N('ShaderNodeMixShader'); o = N('ShaderNodeOutputMaterial'); L(mr.outputs[0], mx.inputs[0]); L(T.outputs[0], mx.inputs[1]); L(D.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0])
    for f, v in ((1, 4.6), (f0, 4.4), (f1, .95)): R_.outputs[0].default_value = v; R_.outputs[0].keyframe_insert('default_value', frame=f)
    U = umriss(0, False); return K._mesh('nebel', [(x+woelb(z), y, z) for y, z in U], [tuple(range(len(U)))], m)
def tropfenmat(): return mat('tropfen', '#86c2e8', rau=.08, leucht=.25, lack=1.)
def fluegel():
    """Tragflaeche mit Winglet, vom Fenster aus gesehen"""
    P = [(6, -4, -7.5, 9, 1.1), (30, 2.5, -4.8, 5.2, .55), (44, 6.3, -3.4, 3., .3), (46.2, 7.2, -2.2, 2.4, .2), (47.4, 8.4, 1.6, 1.4, .12)]; V = []; F = []; n = 24
    for x, y, z, c, d in P:
        for a in np.linspace(0, 2*math.pi, n, endpoint=False): q = math.cos(a); V.append((x, y+c*.5*q, z+d*math.sin(a)*(.65-.35*q)))
    for k in range(len(P)-1):
        for i in range(n): w = (i+1) % n; F.append((k*n+i, k*n+w, (k+1)*n+w, (k+1)*n+i))
    F += [tuple(range(n)), tuple(range(len(V)-1, len(V)-n-1, -1))]; o = K._mesh('fluegel', V, F, mat('fluegel', '#aab6c2', .35, lack=.4)); o.data.materials.append(mat('winglet', '#1766c4', .3, lack=.5))
    for q in o.data.polygons: q.material_index = int(q.center.x > 45)
    for a, b in (((8, -5.6), (43.5, 5.1)), ((14, -1.6), (30, 1.6))): schlauch([(a[0], a[1], -7.5+(a[0]-6)/9.3+.75), (b[0], b[1], -7.5+(b[0]-6)/9.3+.42)], .05, mat('fuge', '#5a6672', .6))
    e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = .7; return o
def s10(t):         # Beschlag zieht durch das Loch ab, Sicht wird klar
    studio(s=2.6, fuell=1.); W = wand(False, W=3.4, H=4.4); scheibe(X_I, GELB, False, klarmat=klar('klar2', (.985, .995, 1), .25, .02, 0.)); scheibe(X_M, GRUEN, False, loch=True, klarmat=klar('klar2')); scheibe(X_A, BLAU, False, klarmat=klar('klar2')); eis(X_M[0], .30); f = t.wort('entweicht'); fe = t.wort('weniger'); nebel(.13, f, fe+4); H, mp = himmel()
    for fr, v in ((1, 0), (t.N, .05)): mp.inputs['Location'].default_value[1] = v; mp.inputs['Location'].keyframe_insert('default_value', frame=fr)
    g = random.Random(4); fl = fluegel(); licht((-5, -5, 5), (0, 0, 0), 4, 900, (1, .97, .92)); licht((20, -10, 40), (30, 15, -5), 20, 60000)
    for q in range(75):
        y, z = g.uniform(-1, 1), g.uniform(-1.3, 1.5); r = g.uniform(.016, .042); l = math.hypot(y, z-ZL)
        if l < .25: continue
        d = kugel(r, (X_M[1]+.01+woelb(z), y, z), tropfenmat(), (.55, 1, 1.12), 3); s = f+int(l*9)+g.randint(0, 6); p0 = d.location.copy(); hx = X_M[1]+woelb(ZL)
        key(d, 'location', [(1, p0), (s, p0+Vector((0, 0, -.03))), (s+16, (hx, 0, ZL)), (s+22, (X_M[0]-.35+woelb(ZL), g.uniform(-.1, .1), ZL+g.uniform(0, .25)))], 'rein'); key(d, 'scale', [(1, (.55, 1, 1.12)), (s+8, (.55, 1, 1.3)), (s+16, (.5, .5, .5)), (s+22, (.02,)*3)], 'weich')
    kamera([(1, (-8.9, -2.2, .5), (0, 0, -.18)), (t.N, (-8.0, -1.1, .15), (0, 0, -.22))], 62).data.shift_y = -.09          # Bild angehoben: das Loch bleibt ueber dem Untertitel
# ------------------------------------------------------------------ Karim am Fenster, von draussen gesehen
def fleck(name, mitte, gr, staerke, x, korn=8, farbe='#ffffff', rillen=False):
    """weicher Fleck auf der Scheibe (Hauch, Fettabdruck): Flaeche in Metern mit ovalem, verrauschtem Rand; gibt den Deckungs-Knoten zurueck"""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; tc = N('ShaderNodeTexCoord'); ln = N('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L(tc.outputs['Object'], ln.inputs[0])
    nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = korn*.25; nz.inputs['Detail'].default_value = 5; L(tc.outputs['Object'], nz.inputs['Vector']); w = N('ShaderNodeMath'); w.operation = 'MULTIPLY_ADD'; w.inputs[1].default_value = .55; L(nz.outputs[0], w.inputs[0]); L(ln.outputs['Value'], w.inputs[2])
    mr = N('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs[1].default_value = 1.05; mr.inputs[2].default_value = .45 if rillen else .35; L(w.outputs[0], mr.inputs[0]); q = mr.outputs[0]
    if rillen:                # Hautfalten: waagrechte, leicht gewellte Streifen
        wv = N('ShaderNodeTexWave'); wv.bands_direction = 'Z'; wv.inputs['Scale'].default_value = 1.5; wv.inputs['Distortion'].default_value = 5.5; wv.inputs['Detail'].default_value = 3; wv.inputs['Detail Scale'].default_value = 1.6; L(tc.outputs['Object'], wv.inputs['Vector'])
        a = N('ShaderNodeMapRange'); a.inputs[1].default_value = .1; a.inputs[2].default_value = .6; a.inputs[3].default_value = .45; L(wv.outputs['Fac'], a.inputs[0]); b = N('ShaderNodeMath'); b.operation = 'MULTIPLY'; L(q, b.inputs[0]); L(a.outputs[0], b.inputs[1]); q = b.outputs[0]
    k = N('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = staerke; L(q, k.inputs[0]); T = N('ShaderNodeBsdfTransparent'); D = N('ShaderNodeEmission'); D.inputs[0].default_value = (*rgb(farbe), 1); D.inputs[1].default_value = .9; mx = N('ShaderNodeMixShader'); o = N('ShaderNodeOutputMaterial'); L(k.outputs[0], mx.inputs[0]); L(T.outputs[0], mx.inputs[1]); L(D.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0])
    p = K._mesh(name, [(0, -1.1, -1.1), (0, 1.1, -1.1), (0, 1.1, 1.1), (0, -1.1, 1.1)], [(0, 1, 2, 3)], m); p.location = (x, *mitte); p.scale = (1, *gr); p.visible_shadow = p.visible_diffuse = False; return p, k.inputs[1]
def knoten(s, paare):
    for f, v in paare: s.default_value = v; s.keyframe_insert('default_value', frame=f)
ZF = 1.605                                                 # Fenstermitte ueber dem Boden (m)
def sitzplatz(t, kopf, seite=((1, .062),)):
    """Karim schaut heraus (+x), von draussen gesehen. Fenster in Metern (Modell x .1). kopf = [(Bild, Abstand 0 = Stirn an der Scheibe .. 1 = zurueckgelehnt)]"""
    import motion as Mo; h = mensch('karim', 'drinnen', loc=(0, 0), dreh=90, detail='mid'); hf = bpy.data.objects.new('huefte', None); bpy.context.scene.collection.objects.link(hf); hf.location = (0, 0, .95); bpy.context.view_layer.update(); h.rig.parent = hf; h.rig.matrix_parent_inverse = hf.matrix_world.inverted()
    vor = set(bpy.data.objects); wand(False, W=5.2, H=6.5); k3 = klar('k3', (.99, .997, 1), .25, .02, 0.)
    for X, c, l in ((X_I, '#8fa3b3', 0), (X_M, '#5d6f7d', 1), (X_A, '#55656f', 0)): 
        q = scheibe(X, c, False, loch=bool(l), klarmat=k3); q.visible_shadow = False
        if not l:             # nur die Kante: spart durchsichtige Schichten vor den Augen (Grenze 8)
            b = bmesh.new(); b.from_mesh(q.data); bmesh.ops.delete(b, geom=[f for f in b.faces if f.material_index == 0], context='FACES_ONLY'); b.to_mesh(q.data); b.free()
    eis(X_M[1], .27, 1); g = gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], name='fenster'); g.scale = (.1,)*3; g.location = (0, 0, ZF)
    # Kabine dahinter: Rueckenlehne, gegenueberliegende Wand mit zwei hellen Fenstern
    st = M('stoff_blau', farbe='#2f5fae'); box((.12, .50, .85), (-.68, 0, 1.25), st, .05); box((.13, .30, .20), (-.66, 0, 1.74), M('stoff_blau', farbe='#3f74c4'), .05); box((.05, 6, 3), (-2.6, 0, 1.6), mat('kabine', '#d9dde0', .7), 0)
    for y in (-.62, .62): kugel(.16, (-2.56, y, 1.72), mat('fensterhell', '#eaf7ff', leucht=1.3), (.05, 1, 1.45))
    F0 = -.322; key(hf, 'location', [(f, (F0-.13*d, float(np.interp(f, *zip(*seite))), .962)) for f, d in kopf]); key(hf, 'rotation_euler', [(f, (0, .13-.13*d, 0)) for f, d in kopf])
    Mo.idle(h, 0, t.N+2, seed=2, amount=.6); licht((1.5, -.42, ZF+.30), (-.12, 0, ZF), .40, 26, (1, .97, .92)); licht((-.09, -.24, ZF+.24), (-.24, .02, ZF), .16, 2.4, (1, .95, .88)); licht((-.45, .35, 2.25), (-.25, 0, ZF+.1), .3, 4, (.92, .96, 1))
    return h, Mo
def schwaden(t, seed=1):
    """Wolkenfetzen, die zwischen Kamera und Rumpf schnell nach links vorbeiziehen: oben und unten dicht, vor dem Gesicht nur ein Hauch"""
    g = random.Random(seed); f0 = -14; i = 0
    while f0 < t.N:
        lage = (-.215, .20, -.17, .0)[i % 4]; k = (.95, .8, .85, .28)[i % 4]; p, s = fleck('schwade', (0, 0), (.24*g.uniform(.9, 1.5), .055*g.uniform(.9, 1.4)), k, 0, 9); x = .10+.035*(i % 3); z = ZF+lage+g.uniform(-.02, .02); d = g.randint(13, 18)
        key(p, 'location', [(f0, (x, .62, z)), (f0+d, (x, -.62, z))], 'linear'); key(p, 'hide_render', [(f0-1, True), (f0, False), (f0+d, True)], 'ruck'); f0 += g.randint(6, 10); i += 1
KAM = [((.90, -.13, ZF+.03), (0, 0, ZF-.050)), ((.80, -.07, ZF+.02), (0, 0, ZF-.044))]
def s1(t):          # Stirn an die Scheibe, dann der Blick auf das Loch
    studio(s=.9, mitte=(0, 0, ZF), key=.0, kante=.0, fuell=.75); a, l = t.wort('Stirn'), t.wort('Loch'); h, Mo = sitzplatz(t, [(-6, .80), (a-1, 0), (a+3, .10), (a+7, 0), (t.N, 0)])
    Mo.set_pose(h, 'steht', 0, head=(4, 0, 0)); Mo.set_pose(h, 'steht', a-9, head=(8, 0, 0), blend=9); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'neutral', a+3); Mo.emotion(h, 'geschockt', l-3, 1.25, blend=5)
    Mo.look(h, (3, -.4, ZF+.05), 0, head=0); Mo.look(h, (3, .5, ZF+.05), 40, head=0); Mo.look(h, (.12, .0, ZF-.10), l-10, head=0)
    p, s = fleck('hauch', (0, ZF-.075), (.055, .040), 0, -.058); knoten(s, [(1, 0), (a+2, 0), (a+10, .55), (a+26, .25), (a+36, .55), (a+54, .2), (l-2, .4), (t.N, .15)])
    q, s2_ = fleck('druck', (0, ZF+.050), (.036, .019), 0, -.057, 5, '#ffe3d2'); knoten(s2_, [(1, 0), (a-1, 0), (a+1, .5), (t.N, .5)]); schwaden(t)
    kamera([(1, *KAM[0]), (l-3, *KAM[1]), (l+9, (.42, -.05, ZF-.075), (0, 0, ZF-.118)), (t.N, (.40, -.045, ZF-.08), (0, 0, ZF-.118))], 62)
def s11(t):         # fettiger Stirnabdruck, Ekel, Schulterzucken, wieder nach vorn (= Anfang von s1)
    studio(s=.9, mitte=(0, 0, ZF), key=.0, kante=.0, fuell=.75); a, n = t.wort('Stirnabdruck'), t.wort('nicht'); h, Mo = sitzplatz(t, [(1, .25), (a, .25), (a+8, .75), (n, .75), (t.N, .58)], ((1, -.012), (n, -.012), (t.N, .062)))
    Mo.set_pose(h, 'steht', 0, head=(4, 0, 0)); Mo.set_pose(h, 'achselzucken', n-14, blend=8); Mo.set_pose(h, 'steht', n+8, head=(4, 0, 0), blend=10); Mo.emotion(h, 'neutral', 0); Mo.emotion(h, 'misstrauisch', 4); Mo.emotion(h, 'geschockt', a+2, 1.2); Mo.emotion(h, 'genervt', a+20); Mo.emotion(h, 'freundlich', n+4)
    Mo.look(h, (.02, .05, ZF+.06), 0, head=.3); Mo.look(h, (3, -.4, ZF+.05), n+6, head=0)
    for nm, mi, gr, k in (('abdruck', (.050, ZF+.070), (.054, .038), 1.), ('nase', (.050, ZF+.018), (.013, .019), .9)):       # Stirn und Nase des Vorgaengers
        p, s = fleck(nm, mi, gr, 0, -.057, 6, '#fff0cf', nm == 'abdruck'); knoten(s, [(1, .35*k), (a-1, .4*k), (a+5, .92*k), (t.N-12, .85*k), (t.N, 0)])
    schwaden(t, 3)
    kamera([(1, (.86, .08, ZF+.03), (0, 0, ZF-.05)), (a+4, (.70, .05, ZF+.03), (0, 0, ZF-.036)), (n-12, (.74, .02, ZF+.03), (0, 0, ZF-.040)), (t.N, *KAM[0])], 62)
