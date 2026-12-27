"""Flugzeug von aussen (erfundene Bemalung), Wolkenmeer, Land, Bahn, Luftteilchen, Rauch."""
from kabine import *
from kabine import _nt
RU, CX, CZ = 1.90, -1.70, .95                                          # Rumpfradius und Achse passend zur Kabine; Nase bei y = +5, Heck -33
def jedes(t, fn):
    """fn(Bild) vor jedem Bild"""
    def lauf(sc, dg=None): fn(sc.frame_current)
    bpy.app.handlers.frame_change_pre.append(lauf); fn(1)
def _ikos(sub=1):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1); b.verts.ensure_lookup_table(); v = np.array([x.co[:] for x in b.verts]); f = np.array([[q.index for q in x.verts] for x in b.faces]); b.free(); return v, f
def schwarm(t, n, fn, m, name='luft', sub=1):
    """n Kügelchen in einem Netz; fn(Sekunden) -> Orte (n, 3), Radien (n,)"""
    v, f = _ikos(sub); k = len(v); o = K._mesh(name, np.zeros((n*k, 3))+np.tile(v, (n, 1)), np.concatenate([f+i*k for i in range(n)]), m)
    def setze(q): p, r = fn((q-1)/FPS); o.data.vertices.foreach_set('co', (v[None]*np.asarray(r)[:, None, None]+np.asarray(p)[:, None]).astype('f4').ravel()); o.data.update()
    jedes(t, setze); return o
def luftstoff(): return mat('luftteilchen', '#8fe0ff', .35, leucht=.95)
def falten(x, a, b): L = b-a; u = np.mod(x-a, 2*L); return a+np.where(u > L, 2*L-u, u)              # prallt an den Wänden ab
def gas(seed, n, lo, hi, v):
    g = np.random.RandomState(seed); lo, hi = np.array(lo, float), np.array(hi, float); p = g.uniform(lo, hi, (n, 3)); d = g.normal(size=(n, 3)); d *= v*g.uniform(.6, 1.4, (n, 1))/np.linalg.norm(d, axis=1)[:, None]; return lambda T: falten(p+d*T, lo, hi)
def _prof(y):          # Radius und Hebung der Achse längs des Rumpfs
    if y > .8: u = min(1, (y-.8)/4.4); return RU*math.sqrt(max(0, 1-u**2.1)), -.42*u**2
    if y < -20: u = min(1, (-20-y)/13); return RU*(1-u**1.7*.93), .95*u**1.6
    return RU, 0.
def lackierung(blick=False, y0=-7.5, y1=4.8):
    """weiß, unten hellgrau, Streifen petrol; blick: vorderer Abschnitt wird durchscheinend (Wert 'auf')"""
    m = mat('flugzeuglack', '#eef1f3', .22, lack=.7); n, L, p = _nt(m); g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); L(g.outputs['Object'], s.inputs[0]); r = n.new('ShaderNodeValToRGB'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 3; L(s.outputs[2], mr.inputs[0]); L(mr.outputs[0], r.inputs[0]); e = r.color_ramp; e.interpolation = 'CONSTANT'; e.elements[0].color = (*rgb('#aab4ba'), 1); e.elements[1].position = .285; e.elements[1].color = (*rgb('#1d7f86'), 1)
    for q, c in ((.335, '#f2b73c'), (.350, '#eef1f3')): z = e.elements.new(q); z.color = (*rgb(c), 1)
    L(r.outputs[0], p.inputs['Base Color'])
    if not blick: return m, None
    o = next(q for q in n if q.type == 'OUTPUT_MATERIAL'); t = n.new('ShaderNodeBsdfTransparent'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (*rgb('#a9dcf2'), 1); em.inputs[1].default_value = .8; w = n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .30; a = n.new('ShaderNodeMapRange'); a.inputs[3].default_value = .03; a.inputs[4].default_value = .75; L(w.outputs['Facing'], a.inputs[0]); gl = n.new('ShaderNodeMixShader'); L(a.outputs[0], gl.inputs[0]); L(t.outputs[0], gl.inputs[1]); L(em.outputs[0], gl.inputs[2])
    M_ = lambda op, x, y: (lambda q: (setattr(q, 'operation', op), [L(z, q.inputs[i]) if hasattr(z, 'links') else setattr(q.inputs[i], 'default_value', z) for i, z in enumerate((x, y))], q.outputs[0])[2])(n.new('ShaderNodeMath'))
    v = n.new('ShaderNodeValue'); v.name = 'auf'; c = n.new('ShaderNodeMapRange'); c.interpolation_type = 'SMOOTHSTEP'; c.inputs[1].default_value = y0-1.2; c.inputs[2].default_value = y0; L(s.outputs[1], c.inputs[0]); mx = n.new('ShaderNodeMixShader'); L(M_('MULTIPLY', c.outputs[0], v.outputs[0]), mx.inputs[0]); L(p.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); return m, v
def fluegel(P0, P1, c0, c1, d0, d1, m, name='fluegel', hoch=(0, 0, 1)):
    """Tragfläche: Wurzel P0 (Vorderkante), Spitze P1, Tiefe c, Dicke d (nach -y hin)"""
    pr = [(0, 0), (.02, .30), (.10, .72), (.30, 1.), (.60, .72), (.98, .06), (1, 0), (.98, -.05), (.60, -.38), (.30, -.55), (.10, -.42), (.02, -.2)]; n = len(pr); v = []; f = []; S = 9; h = np.array(hoch, float)
    for i in range(S): u = i/(S-1); p = np.array(P0, float)*(1-u)+np.array(P1, float)*u; c = c0*(1-u)+c1*u; d = d0*(1-u)+d1*u; v += [p+np.array((0, -a*c, 0))+h*b*d*.5 for a, b in pr]
    for i in range(S-1): f += [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for j in range(n)]
    f += [tuple(range(n)), tuple(range((S-1)*n, S*n))[::-1]]; return glaetten(normal(K._mesh(name, v, f, m), 1e-6), 40)
def fahrwerk(loc, r=.56, b=.20, L=1.9):
    """Hauptfahrwerk: zwei Räder mit Profilrillen, Felgen, Federbein. Ursprung = Radachse. gibt (Raeder, Federbein-Teile)"""
    g = mat('reifen', '#1c1c1e', .78, relief=.3, korn=30); fe = chrom(); w = mat('felge', '#d7dbde', .35, .5); R = []; T = []
    for s in (-1, 1):
        k = b*1.0; P = [(r*.52, -k/2), (r*.80, -k/2), (r*.95, -k*.42), (r, -k*.27)]+[(r-(.012 if i % 2 else 0), -k*.27+k*.54*i/12) for i in range(1, 12)]+[(r, k*.27), (r*.95, k*.42), (r*.80, k/2), (r*.52, k/2)]; a = dreh(P, g, 72, 'reifen', achse='x'); f = dreh([(0, -k*.30), (r*.20, -k*.34), (r*.24, -k*.22), (r*.46, -k*.30), (r*.53, -k*.44), (r*.53, k*.44), (r*.46, k*.30), (r*.24, k*.22), (r*.20, k*.34), (0, k*.30)], w, 60, 'felge', achse='x'); B = [zyl(.018, k*.8, (0, r*.33*math.cos(q), r*.33*math.sin(q)), fe, 'x', .004, 16, 'bolzen') for q in np.linspace(0, 2*math.pi, 9)[:-1]]
        e = gruppe([a, f]+B, name='rad'); e.location = np.array(loc)+np.array((s*.29, 0, 0)); R.append(e)
    x, y, z = loc; T += [zyl(.055, .78, (x, y, z), fe, 'x', .01, 32, 'achse'), zyl(.075, .95, (x, y, z+.45), fe, 'z', .01, 40, 'kolben')]; O = [zyl(.125, L-.7, (x, y, z+.7+(L-.7)/2), mat('fahrwerk', '#e8ebec', .35, lack=.4), 'z', .02, 40, 'zylinder'), schlauch([(x, y+.10, z+.9), (x, y+.75, z+1.9)], .05, mat('fahrwerk'), name='strebe'), schlauch([(x+.09, y-.1, z+.05), (x+.12, y-.18, z+.6), (x+.1, y-.13, z+1.3)], .014, dichtgummi(), name='leitung'), box((.03, .55, .62), (x-.40, y+.05, z+1.55), mat('fahrwerk'), .01, 'klappe')]; return R, T, O
def flugzeug(t, blick=False, innen_=False, tag=False, gear=False, tuerauf=False):
    vor = set(bpy.data.objects); m, auf = lackierung(blick); ys = np.concatenate([np.linspace(5.2, .8, 26), np.linspace(.3, -20, 40), np.linspace(-20.7, -33, 24)]); nu = 64
    v = [(CX+_prof(y)[0]*math.cos(a), y, CZ+_prof(y)[1]+_prof(y)[0]*1.02*math.sin(a)) for y in ys for a in np.linspace(0, 2*math.pi, nu, endpoint=False)]; n = len(ys); normal(K._mesh('rumpf', v, [(i*nu+j, i*nu+(j+1) % nu, (i+1)*nu+(j+1) % nu, (i+1)*nu+j) for i in range(n-1) for j in range(nu)]+[tuple(range((n-1)*nu, n*nu))], m), 1e-5)
    X = lambda z, d=0.: math.sqrt((RU+d)**2-((z-CZ)/1.02)**2); gr = mat('fluegelgrau', '#c5ccd1', .35, .2, lack=.3); W = leuchte('fensterlicht', '#ffd99a' if not tag else '#20303c', 2.6 if not tag else .02)
    # Fenster und Türumriss
    fv = []; ff = []
    for s in (-1, 1):
        for y in np.arange(-1.75, -26, -.52):
            if -14.2 < y < -13.4: continue
            i = len(fv); N = 14; P = [(y+.115*np.sign(math.cos(a))*abs(math.cos(a))**.6, 1.16+.165*np.sign(math.sin(a))*abs(math.sin(a))**.6) for a in np.linspace(0, 2*math.pi, N, endpoint=False)]; fv += [(CX+s*X(z, .012), q, z) for q, z in P]; ff.append(tuple(range(i, i+N)))
    K._mesh('fenster', fv, ff, W, False); sc = mat('scheibenrahmen', '#59636b', .4)
    Z = zproben(-.05); P = [(CX+X(z, .008), halb(z, -.05), z) for z in Z]+[(CX+X(z, .008), -halb(z, -.05), z) for z in Z[::-1]]; schlauch(P[::1], .014, sc, name='tuerfuge', zyklisch=True, n=4); K._mesh('tuerfenster', [(CX+X(z, .013), q, z) for q, z in [(.10*math.cos(a), 1.5+.13*math.sin(a)) for a in np.linspace(0, 2*math.pi, 20, endpoint=False)]], [tuple(range(20))], W, False)
    # Cockpitscheiben
    ck = mat('cockpit', '#101820', .06, lack=1.)
    for s in (-1, 1):
        for a0, a1, y0, y1 in ((.98, 1.50, 3.05, 3.85), (.50, .92, 2.75, 3.70)): Q = [(a0, y0+.25), (a1, y0+.35), (a1, y1), (a0, y1-.12)]; q = [(CX+s*(_prof(y)[0]+.02)*math.cos(a), y, CZ+_prof(y)[1]+(_prof(y)[0]+.02)*1.02*math.sin(a)) for a, y in [((1-u)*((1-w)*Q[0][0]+w*Q[3][0])+u*((1-w)*Q[1][0]+w*Q[2][0]), (1-u)*((1-w)*Q[0][1]+w*Q[3][1])+u*((1-w)*Q[1][1]+w*Q[2][1])) for w in np.linspace(0, 1, 7) for u in np.linspace(0, 1, 7)]]; K._mesh('cockpit', q, [(i*7+j, i*7+j+1, i*7+j+8, i*7+j+7) for i in range(6) for j in range(6)], ck)
    pe = petrol()
    for s in (-1, 1):
        fluegel((CX+s*1.5, -10.2, -.35), (CX+s*17, -18.6, 1.0), 6.4, 1.5, .85, .18, gr); fluegel((CX+s*16.9, -18.5, .98), (CX+s*17.6, -19.9, 2.7), 1.45, .55, .16, .08, pe, 'winglet', (1, 0, 0)); fluegel((CX+s*.6, -29.4, 1.9), (CX+s*6.2, -32.6, 2.3), 3.2, 1.3, .34, .12, gr, 'hoehenleitwerk')
        ex, ez = CX+s*5.8, -1.25; dreh([(.0, -13.4), (.42, -13.2), (.72, -12.2), (.98, -10.8), (1.04, -9.6), (.98, -9.02), (.90, -8.95), (.84, -9.1), (.80, -9.9), (0, -9.95)], mat('flugzeuglack'), 64, 'triebwerk', (0, 0, 0)).matrix_world = Matrix.Translation((ex, 0, ez)) @ Matrix.Rotation(-math.pi/2, 4, 'X')
        q = dreh([(.98, -9.02), (.935, -8.93), (.90, -8.95), (.92, -9.1)], chrom(), 64, 'lippe'); q.matrix_world = Matrix.Translation((ex, 0, ez)) @ Matrix.Rotation(-math.pi/2, 4, 'X'); dreh([(0, -9.35), (.10, -9.5), (.20, -9.8), (0, -9.9)], ck, 32, 'nabe').matrix_world = q.matrix_world.copy()
        fk = [K._mesh('schaufel', [(.18, 0, -.05), (.79, 0, -.16), (.79, .06, .16), (.18, .05, .06)], [(0, 1, 2, 3)], mat('schaufel', '#3a4046', .35, .8)) for _ in range(20)]; g_ = gruppe(fk, name='faecher')
        for i, b in enumerate(fk): b.rotation_euler.y = i*2*math.pi/20
        g_.location = (ex, -9.75, ez); key(g_, 'rotation_euler', [(1, (0, 0, 0)), (t.N, (0, t.T*17, 0))], 'linear'); fluegel((ex, -10.2, -.35), (ex, -10.0, -.75), 3.2, 2.6, .30, .34, mat('flugzeuglack'), 'pylon', (1, 0, 0))
    fluegel((CX, -26.0, 2.5), (CX, -31.6, 8.6), 5.6, 2.2, .42, .16, pe, 'seitenleitwerk', (1, 0, 0))
    if innen_:          # Kabinenboden und Sitze im durchsichtigen Abschnitt
        a = sitz(); me = a.data; bpy.data.objects.remove(a); box((3.3, 16, .06), (CX, -6.2, -.04), teppich(), 0, 'boden')
        for j in range(8):
            for x in SX: o = bpy.data.objects.new('sitz', me); bpy.context.scene.collection.objects.link(o); o.location = (x, -1.85-.82*j, 0)
    neu = [o for o in bpy.data.objects if o not in vor and o.parent is None]; return gruppe(neu, name='flugzeug'), auf
# ------------------------------------------------------------ Welt draussen
def nachthimmel(k=1.):
    """dunkelblauer Verlauf nach Blickrichtung, Sterne, heller Saum am Horizont"""
    w = bpy.data.worlds.new('nacht'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; n = nt.nodes; L = nt.links.new; b = n['Background']; g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); L(g.outputs['Generated'], s.inputs[0]); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.25; mr.inputs[2].default_value = .75; L(s.outputs[2], mr.inputs[0]); r = n.new('ShaderNodeValToRGB'); L(mr.outputs[0], r.inputs[0]); e = r.color_ramp; e.elements[0].color = (*rgb('#33507f'), 1); e.elements[1].color = (*rgb('#050a1c'), 1); q = e.elements.new(.27); q.color = (*rgb('#4f74ab'), 1); q = e.elements.new(.45); q.color = (*rgb('#12244d'), 1)
    vo = n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 95; L(g.outputs['Generated'], vo.inputs['Vector']); lt = n.new('ShaderNodeMapRange'); lt.inputs[1].default_value = .085; lt.inputs[2].default_value = .03; lt.inputs[4].default_value = 1.6; L(vo.outputs['Distance'], lt.inputs[0]); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; sp = n.new('ShaderNodeSeparateColor'); L(vo.outputs['Color'], sp.inputs[0]); L(lt.outputs[0], mu.inputs[0]); L(sp.outputs[0], mu.inputs[1]); a = n.new('ShaderNodeMix'); a.data_type = 'RGBA'; a.blend_type = 'ADD'; a.inputs[0].default_value = 1; L(r.outputs[0], a.inputs[6]); L(mu.outputs[0], a.inputs[7]); L(a.outputs[2], b.inputs[0]); b.inputs[1].default_value = k; return w
def sonne(richtung, kraft, farbe=(1, 1, 1), winkel=1.): d = bpy.data.lights.new('sonne', 'SUN'); d.energy = kraft; d.color = farbe; d.angle = math.radians(winkel); o = bpy.data.objects.new('sonne', d); bpy.context.scene.collection.objects.link(o); o.rotation_euler = V(*richtung).to_track_quat('-Z', 'Y').to_euler(); return o
def _fbm(n, seed, beta=1.9):
    g = np.random.RandomState(seed); k = np.fft.fftfreq(n)[:, None]**2+np.fft.rfftfreq(n)[None]**2; k[0, 0] = 1; a = np.fft.irfft2(np.fft.rfft2(g.normal(size=(n, n)))*k**(-beta/2), s=(n, n)); return (a-a.mean())/a.std()
def wolkenmeer(t, z=-85, gr=1500, n=512, v=38.):
    """aufgewölbte Wolkendecke, zieht nach hinten"""
    a = _fbm(n, 4, 1.7); b = _fbm(n, 9, 1.5); h = 11*np.abs(a)**.8+4.5*np.abs(b); x = np.linspace(-gr/2, gr/2, n); XX, YY = np.meshgrid(x, x, indexing='ij'); vv = np.stack([XX, YY, z+h], -1).reshape(-1, 3); i = np.arange(n*n).reshape(n, n); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new('wolken'); me.vertices.add(n*n); me.vertices.foreach_set('co', vv.astype('f4').ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.astype('i4').ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 4, dtype='i4')); me.update(); me.polygons.foreach_set('use_smooth', [True]*len(f)); o = bpy.data.objects.new('wolken', me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat('wolke', '#d5e2f6', 1., leucht=.03, relief=.6, korn=.35)); key(o, 'location', [(1, (0, 0, 0)), (t.N, (0, -v*t.T, 0))], 'linear'); return o
def tageshimmel(richt=(-.55, .45, -.75), kraft=3.6):
    w = bpy.data.worlds.new('tag'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; n = nt.nodes; L = nt.links.new; b = n['Background']; g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); L(g.outputs['Generated'], s.inputs[0]); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.05; mr.inputs[2].default_value = .55; L(s.outputs[2], mr.inputs[0]); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp; e.elements[0].color = (*rgb('#dcebf5'), 1); e.elements[1].color = (*rgb('#3f8fd8'), 1); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 3.2); L(g.outputs['Generated'], mp.inputs[0]); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.6; nz.inputs['Detail'].default_value = 7; L(mp.outputs[0], nz.inputs['Vector']); c = n.new('ShaderNodeMapRange'); c.inputs[1].default_value = .52; c.inputs[2].default_value = .70; c.inputs[4].default_value = .8; L(nz.outputs[0], c.inputs[0]); a = n.new('ShaderNodeMix'); a.data_type = 'RGBA'; L(mr.outputs[0], r.inputs[0]); L(c.outputs[0], a.inputs[0]); L(r.outputs[0], a.inputs[6]); a.inputs[7].default_value = (1, 1, 1, 1); L(a.outputs[2], b.inputs[0]); b.inputs[1].default_value = .85; sonne(richt, kraft, (1, .95, .86)); return w
def land(t, z=-75, tempo=62.):
    """Felder, Wege, Fluss, Bäume von oben; zieht nach hinten"""
    m = mat('felder', '#7fa050', .95); n, L, p = _nt(m); g = n.new('ShaderNodeTexCoord')
    def neu(typ, **k):
        q = n.new('ShaderNode'+typ)
        for a, b in k.items():
            if a in q.inputs: q.inputs[a].default_value = b
            else: setattr(q, a, b)
        return q
    def misch(a, b, w, art='MIX'):
        q = neu('Mix', data_type='RGBA', blend_type=art)
        for i, x in ((0, w), (6, a), (7, b)):
            if hasattr(x, 'links'): L(x, q.inputs[i])
            else: q.inputs[i].default_value = x
        return q.outputs[2]
    wz = neu('TexNoise', Scale=.02, Detail=3); L(g.outputs['Object'], wz.inputs['Vector']); ver = neu('VectorMath', operation='MULTIPLY_ADD'); L(wz.outputs['Color'], ver.inputs[0]); ver.inputs[1].default_value = (26, 26, 0); L(g.outputs['Object'], ver.inputs[2])      # Feldgrenzen leicht krumm
    mp = neu('Mapping'); mp.inputs['Scale'].default_value = (.020, .0105, 0); mp.inputs['Rotation'].default_value = (0, 0, .3); L(ver.outputs[0], mp.inputs[0]); vo = neu('TexVoronoi', Scale=1., Randomness=.8); L(mp.outputs[0], vo.inputs['Vector']); s = neu('SeparateColor'); L(vo.outputs['Color'], s.inputs[0]); r = neu('ValToRGB'); e = r.color_ramp; e.interpolation = 'CONSTANT'; e.elements[0].color = (*rgb('#66794a'), 1); e.elements[1].position = .85; e.elements[1].color = (*rgb('#7d7054'), 1)
    for q, c in ((.2, '#8f9660'), (.38, '#56693f'), (.55, '#b0a272'), (.7, '#738353')): x = e.elements.new(q); x.color = (*rgb(c), 1)
    L(s.outputs[0], r.inputs[0]); c = r.outputs[0]
    for sk, a, b, w in ((.012, .62, 1.25, .8), (.12, .72, 1.22, .8), (1.3, .70, 1.25, .8)):               # grosse, mittlere und feine Unterschiede im Boden
        nz = neu('TexNoise', Scale=sk, Detail=7); L(g.outputs['Object'], nz.inputs['Vector']); q = neu('MapRange'); q.inputs[1].default_value = .3; q.inputs[2].default_value = .7; q.inputs[3].default_value = a; q.inputs[4].default_value = b; L(nz.outputs[0], q.inputs[0]); k = neu('CombineColor'); [L(q.outputs[0], k.inputs[i]) for i in range(3)]; c = misch(c, k.outputs[0], w, 'MULTIPLY')
    ro = neu('VectorRotate', rotation_type='Z_AXIS'); L(ver.outputs[0], ro.inputs['Vector']); wi = neu('Math', operation='MULTIPLY'); wi.inputs[1].default_value = 3.1; L(s.outputs[1], wi.inputs[0]); L(wi.outputs[0], ro.inputs['Angle']); wv = neu('TexWave', Scale=.11, Distortion=.6); L(ro.outputs[0], wv.inputs['Vector']); po = neu('Math', operation='POWER'); po.inputs[1].default_value = 9; L(wv.outputs['Fac'], po.inputs[0]); mu = neu('Math', operation='MULTIPLY'); mu.inputs[1].default_value = .30; L(po.outputs[0], mu.inputs[0]); c = misch(c, (*rgb('#6a5c42'), 1), mu.outputs[0])      # Fahrspuren
    L(c, p.inputs['Base Color'])
    T = [box((3000, 3600, 1), (0, 200, z-.5), m, 0, 'land')]; ys = np.linspace(-1100, 1500, 260); fl = lambda y: 62+30*math.sin(y*.012)+14*math.sin(y*.031+1); nb = len(ys)-1; band = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(nb)]
    T.append(K._mesh('ufer', [(fl(y)+s*(17+3*math.sin(y*.05)+2*math.sin(y*.21+s)), y, z+.08) for y in ys for s in (-1, 1)], band, mat('ufer', '#6f6a4c', .95, relief=1., korn=.8, fleck=.5, fleck_farbe='#4f5a37'))); T.append(K._mesh('fluss', [(fl(y)+s*(13+3*math.sin(y*.05)+1.5*math.sin(y*.19+s)), y, z+.15) for y in ys for s in (-1, 1)], band, mat('flusswasser', '#33565c', .12, relief=.25, korn=.6)))
    st_ = lambda y: -60+.105*y+9*math.sin(y*.008); T.append(K._mesh('strasse', [(st_(y)+s*2.6, y, z+.12) for y in ys for s in (-1, 1)], band, mat('strasse', '#77756f', .92, relief=.4, korn=1., fleck=.3)))
    T.append(baeume([(fl(y)+q*g_, y) for q, g_, y in _ufer()]+_hecken(st_), z)); [dunst(q) for q in ('felder', 'ufer', 'flusswasser', 'strasse', 'laub2')]
    e = gruppe(T, name='welt'); key(e, 'location', [(1, (0, 0, 0)), (t.N, (0, -tempo*t.T, 0))], 'linear'); return e
def _ufer():
    g = np.random.RandomState(3); return [(g.choice((-1, 1)), 18+abs(g.normal(0, 4)), g.uniform(-700, 1100)) for _ in range(900)]
def _hecken(strasse):
    """Baumreihen an Feldrändern und der Straße, kleine Wäldchen"""
    g = np.random.RandomState(5); P = []
    for i in range(46):
        x, y, a, l = g.uniform(-420, 420), g.uniform(-500, 1000), .3+g.choice((0, math.pi/2))+g.normal(0, .08), g.uniform(50, 170); k = 0
        while k < l: k += g.uniform(2.5, 9)*(3 if g.uniform() < .08 else 1); P.append((x+math.cos(a)*k+g.normal(0, 1.2), y+math.sin(a)*k+g.normal(0, 1.2)))
    for i in range(16):
        x, y, r = g.uniform(-420, 420), g.uniform(-450, 1000), g.uniform(16, 42); P += [(x+r*1.5*g.normal(0, .5), y+r*g.normal(0, .5)) for _ in range(int(r*4))]
    for y in np.arange(-600, 1000, 17): P.append((strasse(y)+7+g.normal(0, .5), y+g.normal(0, 3)))
    return P
def baeume(P, z=0., gross=1., blaetter=7):
    """Laubbäume aus vielen kleinen Blattballen, jeder anders"""
    g = np.random.RandomState(9); v, f = _ikos(1); V_, F_ = [], []; m = 0
    for x, y in P:
        h = gross*g.uniform(3.2, 8.5); r = h*g.uniform(.30, .42)
        for j in range(blaetter): a, q = g.uniform(0, 6.28), math.sqrt(g.uniform(0, 1))*r*.75; s = r*g.uniform(.38, .68)*(7/blaetter)**.45; V_.append(v*(1+.35*g.uniform(-1, 1, (len(v), 1)))*np.array((s, s, s*g.uniform(.7, 1.05)))+np.array((x+q*math.cos(a), y+q*math.sin(a), z+h*g.uniform(.14, .85)))); F_.append(f+m); m += len(v)
    return K._mesh('baeume', np.concatenate(V_), np.concatenate(F_), mat('laub2', '#3a4a2a', .95, relief=1., korn=1.6, fleck=.8, fleck_farbe='#66703f'))
def dunst(name, farbe=(.60, .70, .82), weit=1500.):
    """Luft zwischen Kamera und Boden: ferne Teile werden heller und blauer"""
    m = K._M.get(name)
    if not m or m.get('dunst'): return
    m['dunst'] = 1; n = m.node_tree.nodes; L = m.node_tree.links.new; o = next(q for q in n if q.type == 'OUTPUT_MATERIAL'); alt = o.inputs[0].links[0].from_socket; c = n.new('ShaderNodeCameraData'); a = n.new('ShaderNodeMath'); a.operation = 'DIVIDE'; a.inputs[1].default_value = -weit; L(c.outputs['View Distance'], a.inputs[0]); e = n.new('ShaderNodeMath'); e.operation = 'EXPONENT'; L(a.outputs[0], e.inputs[0]); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = (*farbe, 1); em.inputs[1].default_value = .9; x = n.new('ShaderNodeMixShader'); L(e.outputs[0], x.inputs[0]); L(em.outputs[0], x.inputs[1]); L(alt, x.inputs[2]); L(x.outputs[0], o.inputs[0])
def rauchstoff(farbe='#e9e7e2', deck=.13):
    if 'rauch' in K._M: return K._M['rauch']
    m = bpy.data.materials.new('rauch'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links.new; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeBsdfTransparent'); d = n.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (*rgb(farbe), 1); w = n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .5; r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .1; r.inputs[2].default_value = .85; r.inputs[3].default_value = deck; r.inputs[4].default_value = 0; r.interpolation_type = 'SMOOTHSTEP'; L(w.outputs['Facing'], r.inputs[0]); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 5; u = n.new('ShaderNodeMath'); u.operation = 'MULTIPLY'; L(r.outputs[0], u.inputs[0]); L(nz.outputs[0], u.inputs[1]); u2 = n.new('ShaderNodeMath'); u2.operation = 'MULTIPLY'; u2.inputs[1].default_value = 1.8; L(u.outputs[0], u2.inputs[0]); x = n.new('ShaderNodeMixShader'); L(u2.outputs[0], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(d.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0]); K._M['rauch'] = m; return m
