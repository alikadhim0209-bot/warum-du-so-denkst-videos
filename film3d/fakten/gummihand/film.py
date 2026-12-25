"""Gummihand: glossy rubber hand (jelly, per-frame bending), soft toy hammer, two brushes, partition, Karim; head cut (hirnfrost), eye and finger tip in section."""
from kern import *
from kern import _M, _mesh
import kern, os, math, random
import bpy
from mathutils import Matrix, Vector, Quaternion
A = np.array; sm = lambda a, b, x: (lambda u: u*u*(3-2*u))(np.clip((x-a)/(b-a), 0, 1))
Z_ = kern.ROOT+'/cache/fakten/gummihand'; os.makedirs(Z_, exist_ok=True)
TIPS = {1: (.081, -.107, .010), 2: (.032, -.170, .0085), 3: (.006, -.181, .0085), 4: (-.020, -.172, .0085), 5: (-.045, -.146, .008)}          # finger tips of the flat relaxed hand (wrist joint at x = y = 0)
def folge(P, f): return float(np.interp(f, [p[0] for p in P], [p[1] for p in P]))
def jeden(fn):
    """fn(frame) after every frame change (meshes that are recomputed)"""
    bpy.app.handlers.frame_change_post.append(lambda sc, dg=None: fn(sc.frame_current)); fn(1)
# ================================================================= hands
_NR = [0]
def eigen(neu, sleeve):
    """own material names per hand (skin.py reuses materials by name) and a clean light sleeve"""
    _NR[0] += 1
    for o in neu:
        for c in [o]+list(o.children_recursive):
            c.name = f'{c.name}_{_NR[0]}'
            if c.type != 'MESH': continue
            c.data.name = c.name
            for i, sl in enumerate(c.material_slots):
                if not sl.material: continue
                if c.name.startswith('aermel'): c.data.materials[i] = mat('strick'+sleeve, sleeve, .85, relief=.5, korn=420, sss=.05, sss_r=.003)
                else: sl.material.name = f'{sl.material.name}_{_NR[0]}'
def echte_hand(loc=(0, 0, 0), who='mann', sleeve='#2c3a66', **kw):
    """real right hand flat on z = 0, wrist joint at loc, fingers to -y. returns (human, group)"""
    import props_hand as ph; vor = set(bpy.data.objects); h = ph.hand(TIPS, (0, 0, .036), (0, -1, -.02), (0, 0, -1), side='R', who=who, sleeve=sleeve, wander=False, **kw); neu = [o for o in bpy.data.objects if o not in vor and o.parent is None and o.type in ('MESH', 'ARMATURE', 'CURVES', 'CURVE')]; eigen(neu, sleeve)
    g = gruppe(neu, name='echt'); g.location = loc; return h, g
def _gummi_netz():
    """rubber copy of the hand: cut straight behind the wrist, hollow with a 4 mm wall. cached"""
    p = Z_+'/gummi.npz'
    if os.path.exists(p): return np.load(p)
    import bmesh; h, g = echte_hand(); o = h.body; bpy.context.view_layer.update()
    for m in o.modifiers:
        if m.type in ('SUBSURF', 'MULTIRES'): m.show_viewport = True; m.levels = 2
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); me.transform(o.matrix_world)
    names = [q.name for q in o.vertex_groups]; n = len(me.vertices); W = np.zeros((n, 6))
    for v in me.vertices:
        for q in v.groups:
            nm = names[q.group]
            if nm.startswith('finger') and nm.endswith('.R'): W[v.index, int(nm[6])] += q.weight
    b = bmesh.new(); b.from_mesh(me); L = [b.verts.layers.float.new(f'w{k}') for k in range(6)]; b.verts.ensure_lookup_table()
    for i, v in enumerate(b.verts):
        for k in range(6): v[L[k]] = W[i, k]
    y0 = .036; bmesh.ops.bisect_plane(b, geom=b.verts[:]+b.edges[:]+b.faces[:], plane_co=(0, y0, 0), plane_no=(0, 1, 0), clear_outer=True)
    # largest connected piece
    b.verts.ensure_lookup_table(); seen = set(); best = []
    for v in b.verts:
        if v in seen: continue
        st = [v]; seen.add(v); c = []
        while st:
            q = st.pop(); c.append(q)
            for e in q.link_edges:
                w = e.other_vert(q)
                if w not in seen: seen.add(w); st.append(w)
        if len(c) > len(best): best = c
    B = set(best); bmesh.ops.delete(b, geom=[v for v in b.verts if v not in B], context='VERTS')
    rand = [e for e in b.edges if e.is_boundary and all(abs(v.co.y-y0) < 1e-4 for v in e.verts)]; print('Rand', len(rand))
    c = sum((v.co for e in rand for v in e.verts), Vector())/(2*len(rand))
    for dy, s in ((.0015, .985), (.0005, .93), (-.0005, .86), (-.010, .80), (-.022, .74)):          # rounded rim, wall, hole
        r = bmesh.ops.extrude_edge_only(b, edges=rand); vs = [q for q in r['geom'] if isinstance(q, bmesh.types.BMVert)]; rand = [q for q in r['geom'] if isinstance(q, bmesh.types.BMEdge) and q.is_boundary]; m = sum((v.co for v in vs), Vector())/len(vs)
        R0 = [(v.co-m).length for v in vs]
        for v in vs: d = v.co-m; k = s if not hasattr(v, '_') else 1; v.co = Vector((c.x+(d.x)*1, y0+dy, c.z+(d.z)*1))
        # scale relative to the first ring
        first = getattr(_gummi_netz, 'r0', None) if dy != .0015 else None
        ref = 1. if dy == .0015 else alt; 
        for v in vs: v.co.x = c.x+(v.co.x-c.x)*s/ref; v.co.z = c.z+(v.co.z-c.z)*s/ref
        alt = s
    bmesh.ops.holes_fill(b, edges=rand); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.verts.ensure_lookup_table(); V = A([v.co[:] for v in b.verts]); W = A([[v[l] for l in L] for v in b.verts]); T = []
    b.verts.index_update()
    for f in b.faces:
        q = [v.index for v in f.verts]; T += [(q[0], q[i], q[i+1], q[i+1]) for i in range(1, len(q)-1)] if len(q) != 4 else [tuple(q)]
    J = np.zeros((6, 4, 3))
    for k in range(1, 6):
        for j in range(3): J[k, j] = h.rig.matrix_world @ h.rig.pose.bones[f'finger{k}-{j+1}.R'].head
        J[k, 3] = h.rig.matrix_world @ h.rig.pose.bones[f'finger{k}-3.R'].tail
    z = np.percentile(V[:, 2], .3); V[:, 2] -= z; J[..., 2] -= z; print('Gummi', V.min(0), V.max(0), len(V)); np.savez(p, v=V, t=A(T), w=W, j=J); b.free()
    for q in list(bpy.data.objects): bpy.data.objects.remove(q)
    return np.load(p)
def gummimat(name='gummi_rosa', farbe='#ff6f9c'):
    """glossy pink rubber. node 'haut' 0..1 = turns into skin (s8)"""
    if name in _M: return _M[name]
    m = mat(name, farbe, .20, sss=.22, sss_farbe=(1, .32, .38), sss_r=.012, lack=1., relief=.10, korn=55); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); I = p.inputs
    v = N('ShaderNodeValue'); v.name = 'haut'; v.outputs[0].default_value = 0; tc = N('ShaderNodeTexCoord'); n1 = N('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 60; n1.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], n1.inputs['Vector']); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = (*rgb('#d9a07c'), 1); r.color_ramp.elements[1].color = (*rgb('#c98a68'), 1); L(n1.outputs[0], r.inputs[0])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; a, b = [q for q in mx.inputs if q.type == 'RGBA'][:2]; a.default_value = (*rgb(farbe), 1); L(r.outputs[0], b); L(v.outputs[0], mx.inputs[0]); L(next(q for q in mx.outputs if q.type == 'RGBA'), I['Base Color'])
    for s_, x, y in (('Roughness', .20, .48), ('Coat Weight', 1., .08)): q = N('ShaderNodeMapRange'); q.inputs[3].default_value = x; q.inputs[4].default_value = y; L(v.outputs[0], q.inputs[0]); L(q.outputs[0], I[s_])
    g = N('ShaderNodeValue'); g.name = 'glut'; g.outputs[0].default_value = 0; I['Emission Color'].default_value = (*rgb('#ff9a3c'), 1); L(g.outputs[0], I['Emission Strength']); return m
def wert(m, name, paare):
    v = m.node_tree.nodes[name].outputs[0]
    for f, x in paare: v.default_value = x; v.keyframe_insert('default_value', frame=f)
class Gummi:
    """form(frame) -> dict(platt 0..1, k={2..5,1: bend up in radians}, q={..: sideways}, neig=(shear x, shear y), hoch=puff)"""
    def __init__(s, form=None, m=None, loc=(0, 0, 0), name='gummihand', druck=(-.002, -.072)):
        R = _gummi_netz(); s.V, s.W, s.J, s.druck = R['v'], R['w'], R['j'], druck; s.o = _mesh(name, s.V, [tuple(dict.fromkeys(q)) for q in R['t'].tolist()], m or gummimat()); s.o.location = loc; s.form = form; s.g = s.o
        assert len(s.o.data.vertices) == len(s.V)
        if form: jeden(s.setze)
    def setze(s, f): s.o.data.vertices.foreach_set('co', s.rechne(s.form(f)).astype('f4').ravel()); s.o.data.update()
    def rechne(s, p):
        V = s.V.copy(); up = A((0, 0, 1.))
        for k in range(1, 6):
            a, q = p.get('k', {}).get(k, 0.), p.get('q', {}).get(k, 0.)
            if abs(a)+abs(q) < 1e-4: continue
            J = s.J[k]; d = J[3]-J[0]; L = np.linalg.norm(d)*1.06; d = d/np.linalg.norm(d); n = up-d*(d @ up); n /= np.linalg.norm(n); sd = np.cross(n, d); r = s.V-J[0]; u = r @ d; h = r @ n; b = r @ sd; w = s.W[:, k]*sm(-.004, .012, u); th = math.hypot(a, q)+1e-9; e = (n*a+sd*q)/th; c = (n*q-sd*a)/th*-1
            x = np.clip(u, 0, None)/L; an = th*x; R0 = L/th; he = r @ e; hc = r @ c; ax = np.where(u > 0, R0*np.sin(an), u); ay = np.where(u > 0, R0*(1-np.cos(an)), 0); T = J[0]+d*(ax-he*np.sin(an))[:, None]+e*(ay+he*np.cos(an))[:, None]+c*hc[:, None]; V += (T-s.V)*w[:, None]
        pl = p.get('platt', 0.)
        if pl:
            dx, dy = s.V[:, 0]-s.druck[0], s.V[:, 1]-s.druck[1]; g = np.exp(-(dx*dx+dy*dy)/(2*.046**2)); hz = V[:, 2]/.045; V[:, 2] *= 1-.72*pl*g; V[:, 0] += dx*g*(.50*pl)*(1.2-.5*hz); V[:, 1] += dy*g*(.34*pl)
        nx, ny = p.get('neig', (0, 0)); hz = np.clip(V[:, 2], 0, None); V[:, 0] += nx*hz; V[:, 1] += ny*hz; V[:, 2] *= 1+p.get('hoch', 0.); return V
def schwing(f, f0, a, tau=7., per=6.5, ph=0.): return 0. if f < f0 else a*math.exp(-(f-f0)/tau)*math.cos(2*math.pi*(f-f0)/per+ph)
def treffer(f, T, stark=1.):
    """shape of the hand for hits at frames T = [(frame, frames the hammer stays down)]"""
    pl = 0.; k = {i: 0. for i in range(1, 6)}; q = dict(k); nx = ny = ho = 0
    for f0, bl in T:
        if f < f0-1: continue
        if f <= f0+bl: a = min(1., .55+.45*(f-f0+1)); pl += a*stark; an = a*(1+.12*math.cos((f-f0)*1.4)*math.exp(-(f-f0)/5))
        else: an = 0.; pl += schwing(f, f0+bl, .55*stark, 4., 5.5, 1.1)*1.; ho += schwing(f, f0+bl+1, .16, 5, 5.5, math.pi)
        for i in range(1, 6):
            z = {1: .16, 2: .34, 3: .30, 4: .34, 5: .38}[i]*stark; k[i] += z*an if an else schwing(f, f0+bl+(i-2)*.6, z, 8., 5.6+.35*i)
            sp = {1: -.35, 2: -.16, 3: 0, 4: .14, 5: .32}[i]; q[i] += sp*an*stark if an else schwing(f, f0+bl, sp*.8, 8, 5+.3*i)
        nx += schwing(f, f0+bl+1, .22, 7, 6.3, 1.5)*(an == 0)
    return dict(platt=max(-.25, pl), k=k, q=q, neig=(nx, ny), hoch=ho)
# ================================================================= toy hammer: head axis = z (face down at z = 0), handle to +x
def hammer(stauch=None):
    """soft squeaky hammer: red bellows head 12 cm, yellow caps, yellow handle 28 cm. stauch(frame) 0..1 presses the bellows. returns (group, parts)"""
    rot = mat('hammer_rot', '#e00d16', .26, lack=.45); gelb = mat('hammer_gelb', '#ffc400', .24, lack=.9); g = []
    P = [(0, 0), (.026, 0), (.033, .0012), (.0375, .005), (.039, .011), (.039, .017), (.036, .0195)]; k = 5
    for i in range(k): z = .0195+i*(.081/k); w = .081/k; P += [(.0405, z+w*.22), (.0425, z+w*.5), (.0405, z+w*.78), (.0355, z+w)]
    P += [(.039, .103), (.039, .109), (.0375, .115), (.033, .1188), (.026, .12), (0, .12)]
    a = dreh(P, rot, 64, 'kopf'); a.modifiers.remove(a.modifiers['kanten']); kr = [dreh([(.0388, z-.004), (.0408, z-.003), (.0415, z), (.0408, z+.003), (.0388, z+.004)], gelb, 64, 'ring') for z in (.0125, .1075)]
    for o in [a]: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
    st = dreh([(0, .030), (.012, .030), (.0125, .034), (.0105, .040), (.0098, .10), (.0100, .19), (.0125, .22), (.0135, .27), (.0145, .305), (.013, .312), (0, .313)], gelb, 48, 'stiel', (0, 0, .060), 'x'); mu = dreh([(.012, .036), (.019, .037), (.0195, .044), (.0165, .052), (.0115, .054)], rot, 48, 'muffe', (0, 0, .060), 'x')
    for o in (st, mu): s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
    g = gruppe([a]+kr+[st, mu], name='hammer')
    if stauch:
        V = A([v.co[:] for v in a.data.vertices]); z0 = [q.location.z for q in kr]
        def fn(f):
            s = stauch(f); W = V.copy(); W[:, 2] = V[:, 2]+(.12-V[:, 2])*.42*s*(1-V[:, 2]/.12*.35); W[:, :2] *= (1+.22*s*np.sin(np.clip(V[:, 2]/.12, 0, 1)*math.pi))[:, None]; a.data.vertices.foreach_set('co', W.astype('f4').ravel()); a.data.update()
            for q, z in zip(kr, (.0125, .1075)): q.location.z = (.12-z)*.42*s*(1-z/.12*.35)
        jeden(fn)
    return g
# ================================================================= brush: tip at the origin, handle along +z
def pinsel(biege=None):
    """flat paint brush 3 cm wide, 20 cm long; biege(frame) = (drag along local y, press 0..1)"""
    holz = mat('stiel_holz', '#c98a4b', .32, lack=.8, relief=.12, korn=120, fleck=.4); metall = M('stahl'); T = mat('borsten', '#f3dfb4', .5, sss=.1, sss_r=.005, fleck=.5, korn=300, fleck_farbe='#d9b77c')
    st = dreh([(0, .058), (.0100, .058), (.0108, .066), (.0085, .085), (.0062, .115), (.0068, .150), (.0074, .175), (.0066, .192), (.0035, .199), (0, .200)], holz, 40, 'stiel'); st.scale = (1, .8, 1)
    V = []; F_ = []; n = 48
    for z, s, c in [(.030, 1.0, 0), (.032, 1.03, 0), (.034, 1.0, 0), (.036, 1., 0), (.040, 1.0, 0), (.0415, 1.04, 0), (.043, 1.0, 0), (.050, .90, .4), (.058, .72, .8), (.066, .70, .95), (.068, .66, 1)]:
        for i in range(n): a = 2*math.pi*i/n; co, si = math.cos(a), math.sin(a); e = .45+.55*c; V.append((.0155*s*np.sign(co)*abs(co)**e*(1-.05*c), (.0062+.004*c)*s*np.sign(si)*abs(si)**e, z))
    r = len(V)//n; F_ = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(r-1) for i in range(n)]; zw = _mesh('zwinge', V, F_, metall)
    rng = np.random.default_rng(4); B = []; BF = []; ns = 7; nb = 520; U = []
    for q in range(nb):
        x = rng.uniform(-1, 1); y = rng.uniform(-1, 1)*(1-abs(x)**6*.3); l = rng.uniform(.93, 1.02)-.05*abs(x)**3; o = len(B)
        for j in range(ns):
            t = j/(ns-1); rr = .00042*(1-.55*t); cx, cy, cz = x*.0142*(1+.05*t)+rng.normal(0, .0002), y*.0048*(1-.35*t)+rng.normal(0, .0002), .032*(1-t*l)
            for i in range(4): a = i*math.pi/2; B.append((cx+rr*math.cos(a), cy+rr*math.sin(a), cz)); U.append(t)
        BF += [(o+j*4+i, o+j*4+(i+1) % 4, o+(j+1)*4+(i+1) % 4, o+(j+1)*4+i) for j in range(ns-1) for i in range(4)]
    bo = _mesh('borsten', B, BF, T); B = A(B); U = A(U); g = gruppe([st, zw, bo], name='pinsel')
    if biege:
        def fn(f):
            dy, pr = biege(f); W = B.copy(); W[:, 1] += dy*.016*U**1.8+B[:, 1]*pr*1.1*U; W[:, 2] += (.010*pr+.006*abs(dy))*U**1.5; W[:, 0] *= 1+.14*pr*U; bo.data.vertices.foreach_set('co', W.astype('f4').ravel()); bo.data.update()
        jeden(fn)
    return g
def griff(stab, r, art='faust', sleeve='#fff3d6', who='frau'):
    """hand that holds a round stick of radius r along local z through the origin (thumb side = +z for the fist, brush tip = -z for the pen grip)"""
    import props_hand as ph; vor = set(bpy.data.objects)
    if art == 'faust': h = ph.hand({}, (-.034-r*.6, .085, 0), (.42, -.90, 0), (1, .42, 0), side='R', curl={1: (10, 28, 30, 34), 2: (0, 58, 82, 46), 3: (0, 60, 84, 48), 4: (0, 62, 84, 48), 5: (0, 64, 82, 46)}, who=who, sleeve=sleeve, wander=False, arm=.34)
    else: h = ph.hand({1: (.0*r+r*.7, r*.9, .004), 2: (-r*1.0, r*.3, -.008), 3: (-r*.4, -r*.0-r*1.0, .006)}, (.030, .085, .060), (-.25, -.80, -.50), (-.35, -.35, -.55), side='R', curl={4: (0, 52, 62, 34), 5: (0, 58, 62, 34)}, who=who, sleeve=sleeve, wander=True, arm=.34)
    neu = [o for o in bpy.data.objects if o not in vor and o.parent is None and o.type in ('MESH', 'ARMATURE', 'CURVES', 'CURVE')]; eigen(neu, sleeve); return gruppe(neu, name='griff')
# ================================================================= the table (metres, real size). Karim sits at the origin and looks to -y: his right hand is at -x
TZ = .74; GH = Vector((.045, -.40, TZ)); EH = Vector((-.136, -.40, TZ)); WX = -.036       # table top, wrist of the rubber hand, wrist of the real hand, partition
_H = {}
def hoehe(x, y, r=.006):
    """height of the hand surface above the table at a place given relative to the wrist"""
    V = _gummi_netz()['v']; m = np.hypot(V[:, 0]-x, V[:, 1]-y) < r; return float(V[m, 2].max()) if m.any() else 0.
def buehne(key=.62, mitte=(0, -.45, .95), fuell=.7): return studio(s=.62, mitte=mitte, key=key, fuell=fuell, kante=.6)
def tisch(mehr=0.):
    m = mat('tischholz', '#e3b57e', .38, lack=.35); nt = m.node_tree
    if not m.get('f'):          # wood grain along x
        m['f'] = 1; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.3, 17, 6); L(tc.outputs['Object'], mp.inputs[0]); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.4; nz.inputs['Detail'].default_value = 7; nz.inputs['Distortion'].default_value = .7; L(mp.outputs[0], nz.inputs['Vector']); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .32; e[0].color = (*rgb('#c98f55'), 1); e[1].position = .66; e[1].color = (*rgb('#ecc592'), 1); L(nz.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    return box((1.5, .92+mehr, .035), (0, -.655+mehr/2, TZ-.0175), m, .007, 'tisch')
def wand(hoch=.30):
    m = mat('wandweiss', '#fbfbf8', .5, lack=.15); a = box((.010, .36, hoch), (0, 0, hoch/2+.004), m, .0035, 'trennwand'); f = [box((.085, .022, .012), (0, y, .006), mat('fuss', '#dfe3e8', .4), .003, 'fuss') for y in (-.145, .145)]; g = gruppe([a]+f, name='wand'); g.location = (WX, -.465, TZ); return g
def tuch(x0=GH.x, breite=.21, vorn=-.392, hinten=-.193, seed=1):
    """dark blue cloth over the place where the forearm would be; hangs over the edge of the table"""
    r = np.random.default_rng(seed).uniform(0, 6, 8)
    def fn(u, v):
        x = -.072+(breite/2+.072)*u; y = vorn+(hinten-vorn+.10)*v+.006*math.sin(u*9+r[0])*(1-v); ew = math.exp(-(x/.040)**4)*.055+.0035; fa = .0035*math.sin(x*95+r[1]+v*3)+.003*math.sin(y*70+x*40+r[2]); z = TZ+ew+fa*(.5+.5*math.exp(-(x/.07)**2))+.0025
        if y > hinten: z = TZ+(z-TZ)*max(0, 1-(y-hinten)/.05)-(max(0, y-hinten)*1.6); y = hinten+.012*math.sin(min(1, (y-hinten)/.03)*1.57)+.004*math.sin(u*12+r[3])
        return (x0+x, y, z)
    o = flaeche(fn, 90, 80, mat('tuch', '#223a86', .85, relief=.5, korn=420, fleck=.2), 'tuch'); s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .0025; s.offset = 1; return o
def buendchen(r0=.0365):
    """right cuff of the sweater: ends just behind the wrist joint and lies round the arm (it used to gape when the hand bends and let the skin through)"""
    o = bpy.data.objects['karim_top']; rig = bpy.data.objects['karim_rig']; T = o.matrix_world.inverted() @ rig.matrix_world; B = rig.data.bones; a = T @ B['lowerarm02.R'].head_local; w = T @ B['wrist.R'].head_local; k = o.matrix_world.to_scale().x; ax = (w-a).normalized()
    names = {g.index: g.name for g in o.vertex_groups}; ziel = o.vertex_groups['lowerarm02.R']; n = 0; rh = {v.index for v in o.data.vertices if sum(g.weight for g in v.groups if names[g.group].endswith('.R') and names[g.group].startswith(('lowerarm', 'wrist', 'metacarpal', 'finger'))) > .5}
    for i in rh:
        v = o.data.vertices[i]; d = v.co-w; u = d.dot(ax)*k; q = d-ax*d.dot(ax)
        if u < -.085: continue
        m = float(sm(-.085, -.045, u)); un = -.085+(u+.085)*(.080/.115) if u < .03 else -.005; r = q.length*k; v.co = w+ax*(un/k)+q.normalized()*((r+(r0-r)*m)/k); n += 1
        if un > -.055:
            for g in [g.group for g in v.groups]: o.vertex_groups[g].remove([i])
            ziel.add([i], 1., 'REPLACE')
    print('buendchen', n, 'k', k)
def karim(t, seed=2, detail='mid'):
    import motion as Mo; h = mensch('karim', 'drinnen', 'sitzt', detail=detail); buendchen(); Mo.idle(h, 0, t.N, seed=seed); return h, Mo
def lege(Mo, h, f=0, bl=8, lean=11, **kw):
    """right hand flat on the table behind the partition, left hand in the lap"""
    Mo.set_pose(h, 'sitzt', f, bl, table=TZ, lean=lean, arm_L='schoss', arm_R=dict(space='table', at=(-EH.x, EH.y-.085, .030), dir=(-.05, -1, -.03), palm=(0, 0, -1), pole=(.8, .5, -.3), curl=(2, 2, 5, 9), thumb=(4, 5, 6), thumb_in=-19.5, joints=(1, 1, .8), spread=2.5), **kw)
def reisse(Mo, h, f, bl=7, **kw):
    """right hand pulled to the chest"""
    Mo.set_pose(h, 'sitzt', f, bl, table=TZ, arm_L='schoss', chest=(-7, 0, 5), arm_R=dict(space='chest', at=(.010, -.172, -.115), dir=(-.80, .04, .60), palm=(-.08, 1, .05), pole=(.8, .3, -.6), curl=(10, 12, 14, 17), thumb=(6, 8, 8), thumb_in=6, spread=2), **kw)
def weg_(Mo, h, f):
    """first part of the pull: straight back and up, so that the hand does not go through the partition"""
    Mo.set_pose(h, 'sitzt', f, 5, table=TZ, lean=2, arm_L='schoss', chest=(-3, 0, 2), arm_R=dict(space='table', at=(.185, -.285, .215), dir=(.05, -.62, .78), palm=(-.1, -.7, -.7), pole=(.9, .5, -.3), curl=(16, 20, 24, 28), thumb=(6, 8, 8), thumb_in=6))
AUF = Vector((-.002, -.070, 0))          # where the hammer lands on the hand
PIV = .265
def schlag(th, pl=None, yaw=-14, ver=None):
    """hammer with Lena's hand over the rubber hand. th(f) = raised angle in degrees, pl(f) = how far the hand is pressed flat 0..1. returns the pivot group"""
    pl = pl or (lambda f: 0.); hm = hammer(lambda f: pl(f)); gr = griff('x', .0135); bpy.context.view_layer.update(); gr.matrix_world = Matrix.Translation((.245, 0, .060)) @ Matrix.Rotation(math.radians(74), 4, 'X') @ Matrix.Rotation(math.radians(90), 4, 'Y'); bpy.context.view_layer.update()
    P = gruppe([], (PIV, 0, .06), 'pivot'); bpy.context.view_layer.update()
    for q in (hm, gr): q.parent = P; q.matrix_parent_inverse = P.matrix_world.inverted()
    def fn(f):
        a = math.radians(th(f)); z = .046*(1-.72*max(0, pl(f)))+.002+.10*math.sin(a)*.6; ya = math.radians(yaw); o = GH+AUF; P.location = o+Vector((PIV*math.cos(ya), PIV*math.sin(ya), z+.06))+(ver(f) if ver else Vector()); P.rotation_mode = 'XYZ'; P.rotation_euler = (0, a, ya)
    for f in range(1, bpy.context.scene.frame_end+1): fn(f); P.keyframe_insert('location', frame=f); P.keyframe_insert('rotation_euler', frame=f)
    return P
def bogenweg(paare):
    """eased interpolation (smooth) through (frame, value); a third entry 'r' = accelerating (falls onto the target)"""
    def g(f):
        if f <= paare[0][0]: return paare[0][1]
        for a, b in zip(paare, paare[1:]):
            if f <= b[0]: u = (f-a[0])/(b[0]-a[0]); u = u*u if len(b) > 2 else u*u*(3-2*u); return a[1]+(b[1]-a[1])*u
        return paare[-1][1]
    return g
# ================================================================= brushes on the hands
def strichweg(u):
    """u 0..1 from the back of the hand to the tip of the index finger, relative to the wrist"""
    J = _gummi_netz()['j'][2]; P = [A([.012, -.045]), J[0][:2], J[1][:2], J[2][:2], J[3][:2]+A([0, -.004])]; S_ = np.r_[0, np.cumsum([np.linalg.norm(b-a) for a, b in zip(P, P[1:])])]; S_ /= S_[-1]; x, y = (np.interp(u, S_, [q[i] for q in P]) for i in (0, 1)); return x, y
_HO = []
def strichhoehe(u):
    if not _HO: w = [hoehe(*strichweg(a)) for a in np.linspace(0, 1, 40)]; _HO.extend(np.convolve(np.pad(w, 3, mode='edge'), np.ones(7)/7, 'valid'))
    return float(np.interp(u, np.linspace(0, 1, 40), _HO))
def takt(f, f0, per=24, an=None):
    """one brush: (u along the way, lift 0..1, moving). starts its first stroke at f0"""
    if f < f0: q = sm(f0-14, f0, f); return 0., 1.6*(1-q), 0.
    x = ((f-f0)/per) % 1; a = .66
    if x < a: v = x/a; return v*v*(3-2*v)*.985+.0, 0., 1.
    v = (x-a)/(1-a); return 1-v*v*(3-2*v), math.sin(math.pi*v)**.8, 0.
def fuehre(ort, phase, dreh_=180., kipp=33., hand=True, sleeve='#fff3d6', lift=.045):
    """brush (and Lena's hand) over the hand whose wrist is at `ort`; phase(f) -> (u, lift, moving)"""
    st = {}
    def lage(f): u, l, m = phase(f); x, y = strichweg(min(1, max(0, u))); return Vector(ort)+Vector((x, y, strichhoehe(u)+l*lift-.0035*(l < .05))), l, m
    def bg(f): _, l, m = lage(f); k = max(0, 1-l*6); return -(.9 if m else .35)*k, .55*k
    p = pinsel(bg); T = [p]
    if hand: g = griff('x', .0068, 'stift', sleeve=sleeve); g.location = (0, 0, .118); T.append(g)
    G = gruppe(T, name='fuehrung'); G.rotation_mode = 'XYZ'; G.rotation_euler = (-math.radians(kipp), 0, math.radians(dreh_))
    for f in range(1, bpy.context.scene.frame_end+1): G.location = lage(f)[0]; G.keyframe_insert('location', frame=f)
    G['x'] = 1; return G
def lichtring(ort, f0, farbe='#ffffff', r=.030, n=2):
    m = mat('ring'+farbe, farbe, .4, leucht=2.6)
    for i in range(n):
        o = dreh([(.90, -.012), (1, -.012), (1, .012), (.90, .012)], m, 72, 'ring', ort); a = f0+i*4; key(o, 'scale', [(a-1, (0, 0, 0)), (a, (r*.25,)*3), (a+9, (r, r, r)), (a+12, (r*1.05, r*1.05, r*.02)), (a+13, (0, 0, 0))], 'raus')
def schirm(loc, f=None):
    """paper cocktail umbrella, 5 cm"""
    F = ['#ff3b4e', '#ffd21f', '#22b5e8', '#ff8a1f']; g = [zyl(.0011, .075, (0, 0, .0375), mat('zahnstocher', '#dcb57c', .6), n=12)]; n = 8
    for i in range(n):
        V = []; a0, a1 = 2*math.pi*i/n, 2*math.pi*(i+1)/n; k = 8
        for j in range(k+1):
            s = j/k
            for q in range(k+1): a = a0+(a1-a0)*q/k; r = .029*s*(1-.05*math.sin(math.pi*q/k)*s); V.append((r*math.cos(a), r*math.sin(a), .073-.019*s**1.25-.0018*math.sin(math.pi*q/k)*s))
        o = _mesh('schirm', V, [(j*(k+1)+q, j*(k+1)+q+1, (j+1)*(k+1)+q+1, (j+1)*(k+1)+q) for j in range(k) for q in range(k)], mat('papier'+str(i % 4), F[i % 4], .6, sss=.2, sss_farbe=(1, 1, 1), sss_r=.003)); d = o.modifiers.new('d', 'SOLIDIFY'); d.thickness = .0006; g.append(o)
    g.append(kugel(.0026, (0, 0, .0755), mat('perle', '#ff3b4e', .2, lack=1.), sub=3)); return gruppe(g, name='schirm')
# ================================================================= head cut in the middle (model of the film hirnfrost)
def _hf():
    if 'hf_film' in sys.modules: return sys.modules['hf_film']
    import importlib.util; sp = importlib.util.spec_from_file_location('hf_film', kern.HIER+'/hirnfrost/film.py'); m = importlib.util.module_from_spec(sp); sys.modules['hf_film'] = m; sp.loader.exec_module(m); return m
def catmull(P, n):
    P = [A(p, float) for p in P]; Q = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for t in np.linspace(0, 1, 14, endpoint=False): Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q = A(Q+[P[-1]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; u = np.linspace(0, L[-1], n); return np.stack([np.interp(u, L, Q[:, i]) for i in range(3)], 1)
def faden(punkte, r, m, bis=lambda f: 1., n=150, k=10):
    """living nerve: tube through punkte(f), grown up to the share bis(f), slightly thicker at the growing tip"""
    o = _mesh('faden', [(0, 0, i) for i in range(n*k)], [(i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j) for i in range(n-1) for j in range(k)]+[tuple(range(k))[::-1], tuple((n-1)*k+j for j in range(k))], m)
    def fn(f):
        P = catmull(punkte(f), 400); b = max(.002, min(1, bis(f))); u = np.linspace(0, b, n)*399; P = np.stack([np.interp(u, np.arange(400), P[:, i]) for i in range(3)], 1); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]+1e-9; s1_ = np.cross(T, (0.02, 1, .03)); s1_ /= np.linalg.norm(s1_, axis=1)[:, None]+1e-9; s2_ = np.cross(T, s1_); w = np.arange(n)/(n-1); R_ = r*(1.25-.35*w+.10*np.sin(w*40))*np.sqrt(np.clip((1-w)*14, 0, 1))*(1+.5*np.exp(-((w-.95)/.04)**2)*(b < .999)); a = np.arange(k)*2*math.pi/k
        V = P[:, None]+R_[:, None, None]*(np.cos(a)[None, :, None]*s1_[:, None]+np.sin(a)[None, :, None]*s2_[:, None]); o.data.vertices.foreach_set('co', V.astype('f4').ravel()); o.data.update()
    jeden(fn); return o
def kissen(m, gr=(1.05, .72, .26)):
    def fn(u, v): a = u*2*math.pi; b = (v-.5)*math.pi; c = lambda w, e: math.copysign(abs(math.cos(w))**e, math.cos(w)); s_ = lambda w, e: math.copysign(abs(math.sin(w))**e, math.sin(w)); x, y = c(a, .55)*c(b, .75), s_(a, .55)*c(b, .75); ecke = 1+.10*(abs(x)*abs(y))**1.5; d = 1-.35*math.exp(-(x*x+y*y)/.35); return (gr[0]*x*ecke, gr[1]*y*ecke, gr[2]*s_(b, .9)*(d if v > .5 else 1)*(1-.45*(abs(x)*abs(y))**2))
    o = flaeche(fn, 96, 48, m, 'kissen', True); return o
def hirnglut(k, paare, mitte=(6, 0, 6), radien=(12, 9, 9), farbe='#ffb347', st=.55):
    hf = _hf()
    for n in ('grosshirn', 'balken', 'mitte'):
        m = k[n].data.materials[0]; hf.faerben(m, 'glut', mitte, radien, farbe, st, weich=.8, wellig=.05); hf.wert(m, 'glut', paare)
        for q in list(k[n].data.materials)[1:]:
            if q and q != m and 'glut' not in q.node_tree.nodes: hf.faerben(q, 'glut', mitte, radien, farbe, st, weich=.8, wellig=.05); hf.wert(q, 'glut', paare)
def s3(t):
    hf = _hf(); cm = hf.cm; N = t.N; studio(s=1.5, mitte=cm(3, 0, -2)); k = hf.kopfschnitt(); hf.augen(); g, a = t.wort('Gehirn'), t.wort('adoptiert'); fa = t.wort('falsche'); hirnglut(k, [(1, 0), (g-1, 0), (g+7, .8), (g+18, .45), (a, .5), (a+8, .9), (N, .75)])
    zug = lambda f: float(sm(a+1, N-4, f)); schw = lambda f: .10*math.sin(f*.13); H = lambda f: Vector(cm(5.4+1.3*zug(f), -7.0, -14.6+1.6*zug(f)))+Vector((0, 0, .06*math.sin(f*.13)))
    G = Gummi(lambda f: dict(k={i: .10*math.sin(f*.2+i)+schwing(f, a+3, .30, 7, 6+.3*i) for i in range(1, 6)}), None); G.o.scale = (7.2,)*3; G.o.rotation_mode = 'XYZ'; ki = kissen(mat('kissen', '#2f57c9', .8, relief=.4, korn=60)); ki.scale = (.84,)*3; ki.location = (-.50, 0, -.21); e = gruppe([G.o, ki], name='traeger'); G.o.rotation_euler = (math.radians(-5), 0, math.radians(-78))
    for f in range(1, N+1): e.location = H(f); e.rotation_mode = 'XYZ'; e.rotation_euler = (math.radians(12), math.radians(-6+3*math.sin(f*.11)), 0); e.keyframe_insert('location', frame=f); e.keyframe_insert('rotation_euler', frame=f)
    bpy.context.view_layer.update()
    def P(f):
        h = H(f); w = h+Vector((.02, -.02, .26)); enger = float(sm(a-4, a+4, f)); r = .37-.07*enger; z = zug(f)*.1; Q = [Vector(cm(6.2, -.5, 9.6)), Vector(cm(4.4, -2.4, 12.3)), Vector(cm(-1.5, -4.4, 12.0)), Vector(cm(-6.0, -6.0, 6.6)), Vector(cm(-6.6+z*9, -7.6, -.6)), Vector(cm(-2.6+z*6, -9.2, -6.6)), w+Vector((-.30, -.24, .56))]
        for i in range(12): q = math.radians(90-i*48); Q.append(w+Vector((-.12+.026*i, -r*1.05*math.cos(q), r*.85*math.sin(q))))
        return Q
    m = mat('nervgelb', '#ffcf1a', .28, sss=.15, sss_r=.02, lack=.7, leucht=.10); f0 = t.wort('falsche'); faden(P, .062, m, lambda f: float(sm(f0-6, a+3, f)))
    kamera([(1, (.7, -6.6, .2), cm(6.2, 0, -.6)), (fa, (.4, -8.0, -.2), cm(4.6, 0, -6.4)), (N, (.2, -7.7, -.4), cm(4.2, 0, -7.4))], 60)
# ================================================================= shots at the table
TH1 = 34.                                       # raised angle of the hammer in the first and the last picture
KAM0 = ((-.045, -1.03, 1.30), (-.012, -.36, .935))
def s1(t):
    buehne(); tisch(); wand(); tuch(); h, Mo = karim(t); N = t.N; a, b, c = 9, t.wort('Gummihand')+3, t.wort('weg'); y = t.wort('reißt')-1; HT = [(a, 3), (b, 4), (c, 99)]
    Gummi(lambda f: treffer(f, HT), loc=GH); down = lambda f: max([1. if q <= f <= q+l else (.5 if f == q-1 else 0) for q, l in HT])
    schlag(bogenweg([(1, TH1), (a, 0, 'r'), (a+3, 0), (a+14, 44), (b-6, 48), (b, 0, 'r'), (b+4, 0), (b+17, 50), (c-7, 58), (c, 0, 'r'), (N+9, 0)]), down)
    lege(Mo, h); weg_(Mo, h, y); reisse(Mo, h, y+5, 6); Mo.emotion(h, 'misstrauisch', 0); Mo.emotion(h, 'aengstlich', a, blend=3); Mo.emotion(h, 'aengstlich', b, 1.3, blend=3); Mo.emotion(h, 'geschockt', y, 1.7, blend=3); Mo.look(h, GH+Vector((0, -.08, .05)), 0); Mo.look(h, GH+Vector((.05, -.1, .3)), a+12, .4); Mo.look(h, GH+Vector((0, -.08, .05)), b-2); Mo.look(h, (.08, -1.3, 1.20), y+3, .4)
    gesichtslicht((0, -.15, 1.25), .62); kamera([(1, *KAM0), (b+4, (-.04, -1.00, 1.28), (-.01, -.36, .935)), (y+2, (-.03, -1.0, 1.27), (-.01, -.32, .96)), (y+11, (.06, -1.02, 1.22), (-.01, -.2, 1.05)), (N, (.085, -.93, 1.22), (-.005, -.2, 1.065))], 38)
def s2(t):
    buehne(.85, (.03, -.45, .85)); tisch(); tuch(); g = t.wort('Gummi')-2; N = t.N; L_ = {2: 0, 3: 2, 4: 4, 5: 6, 1: 9}; u = 5
    def form(f):
        k = {}; q = {}; hz = sm(u, u+12, f)
        for i in range(1, 6):
            z = {1: .16, 2: .30, 3: .26, 4: .30, 5: .34}[i]; f0 = g+L_[i]; k[i] = z*(1-.10*hz) if f < f0 else schwing(f, f0, z*.9, 6.5, 5.4+.3*i); sp = {1: -.35, 2: -.16, 3: 0, 4: .14, 5: .32}[i]; q[i] = sp if f < f0 else schwing(f, f0, sp, 7, 5.)
        return dict(platt=1-.80*hz-.2*sm(g, g+5, f)+schwing(f, g+2, .16, 5, 5.5), k=k, q=q, neig=(schwing(f, g+3, .16, 7, 6, 1.5), 0))
    Gummi(form, loc=GH); schlag(bogenweg([(1, 0), (u, 0), (u+13, 40), (N, 52)]), lambda f: 1-sm(u-1, u+3, f)); kamera([(1, (-.10, -.86, .875), (.055, -.475, .775)), (N, (-.04, -.80, .885), (.060, -.48, .768))], 50)
def paar(t, form=None, gm=None):
    """both hands lying next to each other, seen from Karim's side"""
    h, g = echte_hand(EH, skin_kw=dict(brightness=1.18, tone='light', redness=.7, saturation=1.12, warmth=.15)); return h, g, Gummi(form, gm, GH)
MI = Vector(((GH.x+EH.x)/2+.004, -.475, TZ))
def oben(t, wege, lens=50): kamera([(f, MI+Vector(p), MI+Vector(z)) for f, p, z in wege], lens)
def fingerspiel(h, f0, a=.26):
    S_ = '.R'; jv = lambda n: Vector(h.rig.data.bones[n+S_].head_local); quer = (jv('finger5-1')-jv('finger2-1')).normalized()
    for k in range(2, 6):
        for j, st in ((1, 1.), (2, .55)):
            pb = h.rig.pose.bones[f'finger{k}-{j}{S_}']; q0 = pb.rotation_quaternion.copy(); ax = pb.bone.matrix_local.to_3x3().inverted() @ quer
            for f in range(1, bpy.context.scene.frame_end+1): x = (f-f0-(k-2)*1.6)/15; an = a*st*math.sin(math.pi*2*x)**2*(0 < x < 1); pb.rotation_quaternion = q0 @ Quaternion(ax, an); pb.keyframe_insert('rotation_quaternion', frame=f)
def s4(t):
    buehne(1.35, (-.07, -.45, .80), 1.1); tisch(.4); h, g, G = paar(t); N = t.N; w = t.wort('Wand'); fingerspiel(h, t.wort('echte')-3); W_ = wand(); W_.scale = (1, 1, 1); key(W_, 'location', [(1, (WX, -1.265, TZ+.05)), (w-20, (WX, -1.165, TZ+.05)), (w-5, (WX, -.465, TZ+.06)), (w+1, (WX, -.465, TZ))])
    c = tuch(); key(c, 'location', [(1, (.45, .08, .10)), (w-2, (.40, .06, .10)), (w+9, (0, .01, .10)), (N-3, (0, 0, 0))], 'raus'); oben(t, [(1, (.05, .20, .86), (.0, .035, 0)), (N, (-.04, .20, .80), (0, .03, 0))])
def s5(t):
    buehne(1.35, (-.07, -.45, .80), 1.1); tisch(.4); wand(.16); tuch(); h, g, G = paar(t); T = t.wort('Takt'); f0 = T-1.64*22
    for o, d in ((GH, -122), (EH, 122)): fuehre(o, lambda f: takt(f, f0, 22), d)
    for o in (GH, EH): x, y = strichweg(.97); lichtring(o+Vector((x, y, .024)), T)
    oben(t, [(1, (.03, .20, .80), (.0, .03, 0)), (t.N, (-.02, .17, .68), (0, .02, 0))])
def s9(t):
    buehne(1.35, (-.07, -.45, .80), 1.1); tisch(.4); wand(.16); tuch(); m = gummimat(); k = t.wort('kaum'); v = t.wort('versetzt'); wert(m, 'haut', [(1, .75), (k-6, .75), (k+4, 0)]); wert(m, 'glut', [(1, .16), (k-6, .16), (k+4, 0)])
    h, g, G = paar(t, lambda f: dict(k={i: schwing(f, k+6, .16, 7, 6+.3*i) for i in range(1, 6)}, neig=(schwing(f, k+6, .2, 6, 6, 1.5), 0)), m); key(G.o, 'rotation_euler', [(1, (0, 0, 0)), (k, (0, 0, 0)), (k+5, (0, math.radians(20), math.radians(5))), (k+9, (0, math.radians(13), math.radians(5)))], 'weich')
    a = lambda f: takt(f+14, 1, 20); b = lambda f: takt(f+14, 1, 20) if f < v-3 else takt(f+14+10*sm(v-3, v+5, f), 1, 20); fuehre(GH, a, -122); fuehre(EH, b, 122); oben(t, [(1, (-.02, .17, .70), (0, .02, 0)), (t.N, (.03, .19, .78), (0, .03, 0))])
def s8(t):
    buehne(); tisch(); wand(); tuch(); h, Mo = karim(t, 5); lege(Mo, h); m = gummimat(); s, g = t.wort('spüren'), t.wort('Gummi'); wert(m, 'haut', [(1, 0), (s, 0), (s+12, 1), (t.N, 1)]); wert(m, 'glut', [(1, 0), (s, 0), (s+8, .16), (s+22, .05), (t.N, .03)])
    Gummi(None, m, GH); fuehre(GH, lambda f: takt(f+8, 1, 22), dreh_=-112, kipp=40); Mo.emotion(h, 'neutral', 0); Mo.emotion(h, 'besorgt', s, .7); Mo.emotion(h, 'geschockt', g-4, 1.3, blend=5); Mo.look(h, GH+Vector((0, -.09, .04)), 0, .7); Mo.look(h, (.08, -1.4, 1.22), g-3, .6); gesichtslicht((0, -.15, 1.25), .62)
    kamera([(1, (-.04, -.98, 1.24), (.015, -.39, .925)), (g-6, (-.03, -.97, 1.22), (.01, -.38, .94)), (t.N, (-.02, -.98, 1.26), (.0, -.32, .995))], 35)
def s10(t):
    buehne(); tisch(); wand(); tuch(); h, Mo = karim(t, 7); lege(Mo, h); N = t.N; d, z = t.wort('droht'), t.wort('Schwitzen'); Gummi(None, loc=GH); hb = bogenweg([(1, 0), (d-10, .05), (d+10, 1), (N, 1.1)]); schlag(bogenweg([(1, 10), (d-10, 14), (d+10, 44), (z, 38), (N, 46)]), yaw=-10, ver=lambda f: Vector((.015*hb(f), .02*hb(f), .13*hb(f))))
    from actors import eyes; Mo.emotion(h, 'misstrauisch', 0); Mo.emotion(h, 'aengstlich', d, 1.1); Mo.look(h, GH+Vector((.02, -.05, .12)), 0, .6); Mo.look(h, GH+Vector((.10, -.05, .30)), d+2, .5, 10); Mo.look(h, GH+Vector((.12, -.05, .32)), z); gesichtslicht((0, -.15, 1.25), .62)
    schweiss(h, z-3, N); kamera([(1, (.06, -1.0, 1.17), (.03, -.27, 1.05)), (d+8, (.0, -.93, 1.18), (.045, -.24, 1.12)), (N, (-.07, -.84, 1.19), (.045, -.22, 1.135))], 44)
def schweiss(h, f0, N):
    """fat drop that rolls from the forehead over the temple; its way is found on the skin, then it follows the head"""
    from mathutils.bvhtree import BVHTree; sc = bpy.context.scene; sc.frame_set(int(f0)); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); o = h.body; bv = BVHTree.FromObject(o, dg); mi = o.matrix_world.inverted(); from actors import eyes; e = eyes(h); hb = lambda: h.rig.matrix_world @ h.rig.pose.bones['head'].matrix; H0 = hb().inverted(); W_ = []
    for x, z in ((-.030, .058), (-.040, .048), (-.050, .034), (-.0575, .018), (-.0610, .000), (-.0605, -.020), (-.0575, -.040)):
        p = e+Vector((x, -.25, z)); q = bv.ray_cast(mi @ p, (mi.to_3x3() @ Vector((-x*.0, 1, 0))).normalized())
        if q[0] is None: q = bv.find_nearest(mi @ (e+Vector((x*.95, 0, z))))
        W_.append((H0 @ (o.matrix_world @ q[0]), (H0.to_3x3() @ (o.matrix_world.to_3x3() @ q[1])).normalized()))
    m = mat('schweiss', '#c4ecff', .04, glas=.55, ior=1.33, lack=1., leucht=.05); me = kugel(1, (0, 0, 0), m, sub=4, name='tropfen')
    for v in me.data.vertices: k = v.co.z; v.co.x *= 1-.45*max(0, k)**1.2; v.co.y *= 1-.45*max(0, k)**1.2; v.co.z = k*1.35 if k > 0 else k
    me.rotation_mode = 'QUATERNION'; rest = [(-.012, .050, .5), (.022, .060, .42), (.040, .046, .5)]; D = [(me, None)]
    for x, z, g in rest:
        q = bv.ray_cast(mi @ (e+Vector((x, -.25, z))), (mi.to_3x3() @ Vector((0, 1, 0))).normalized())
        if q[0] is not None: k = bpy.data.objects.new('perle', me.data); sc.collection.objects.link(k); k.rotation_mode = 'QUATERNION'; D.append((k, (H0 @ (o.matrix_world @ q[0]), (H0.to_3x3() @ (o.matrix_world.to_3x3() @ q[1])).normalized(), g)))
    for f in range(1, N+1):
        sc.frame_set(f); M_ = hb()
        for i, (ob, fest) in enumerate(D):
            if fest: p, n, g = fest; s = .0060*g*1.2*sm(f0-12+i*4, f0-2+i*4, f)
            else:
                u = sm(f0+4, N+3, f)*(len(W_)-1); a = min(len(W_)-2, int(u)); p = W_[a][0].lerp(W_[a+1][0], u-a); n = W_[a][1].lerp(W_[a+1][1], u-a); s = .0068*sm(f0-6, f0+4, f)
            nw = (M_.to_3x3() @ n).normalized(); ob.location = M_ @ p+nw*s*.35; ob.scale = (s, s*.8, s*1.1); ob.keyframe_insert('location', frame=f); ob.keyframe_insert('scale', frame=f)
def s11(t):
    buehne(); tisch(); wand(); tuch(); h, Mo = karim(t, 9); N = t.N; e, g = t.wort('entspannt'), t.wort('Gummihand'); lege(Mo, h); Gummi(None, loc=GH)
    c = schirm(None); c.scale = (1.35,)*3; c.location = GH+Vector((.062, -.142, .0)); c.rotation_mode = 'XYZ'
    for f in range(1, N+1): w = schwing(f, e, .34, 14, 9, -1.57)+.03*math.sin(f*.35)+schwing(f, 6, .16, 9, 9, -1.57); c.rotation_euler = (.02+.35*w, .20+.8*w, .5*w); c.keyframe_insert('rotation_euler', frame=f)
    schlag(bogenweg([(1, 88), (g-2, 88), (g+20, 60), (N-6, 58), (N+4, 0, 'r')])); Mo.emotion(h, 'besorgt', 0); Mo.emotion(h, 'misstrauisch', t.wort('völlig')); Mo.emotion(h, 'aengstlich', g+4); Mo.look(h, GH+Vector((0, -.09, .04)), 0); Mo.look(h, GH+Vector((.1, -.08, .32)), g+2, .4); gesichtslicht((0, -.15, 1.25), .62)
    kamera([(1, (-.03, -1.06, 1.27), (.0, -.33, .965)), (e, (-.02, -.97, 1.27), (.012, -.37, .94), 35), (g+4, (-.03, -.99, 1.28), (.005, -.36, .945), 35.5), (N, *KAM0)], 38)
# ================================================================= eye and skin in section (1 unit = 1 cm for the eye, skin enlarged)
def auge_schnitt(M0):
    """eye cut in the middle, looks to -x. radius 1.2"""
    def schale(ra, ri, a0, a1, m, y=0, n=40):
        W_ = np.radians(np.linspace(a0, a1, n)); return dreh([(ra*math.sin(w), -ra*math.cos(w)) for w in W_]+[(ri*math.sin(w), -ri*math.cos(w)) for w in W_[::-1]], m, 96, 'schale', (0, 0, 0), 'x')
    T = [(schale(1.20, 1.115, 34, 171, mat('sklera', '#fbf6ee', .25, lack=.7)), mat('sk_s', '#f6e6d6', .4)), (schale(1.112, 1.060, 40, 171, mat('ader_h', '#8f1f24', .4)), mat('ad_s', '#a5282c', .35, lack=.3)), (schale(1.058, .985, 48, 171, mat('netzhaut', '#f08a58', .35, lack=.5, relief=.2, korn=6)), mat('ne_s', '#ff9d5c', .35, lack=.4))]
    c = [(-math.cos(w)*.80-.545, math.sin(w)*.80) for w in np.radians(np.linspace(0, 57, 24))]; d = [(-math.cos(w)*.735-.545, math.sin(w)*.735) for w in np.radians(np.linspace(57, 0, 24))]; T.append((dreh([(r_, x) for x, r_ in c+d], mat('hornhaut', '#d9f3ff', .04, lack=1., alpha=.42), 96, 'hornhaut', (0, 0, 0), 'x'), mat('ho_s', '#bfe8fb', .1, lack=.8)))
    T.append((dreh([(.255, -.90), (.30, -.915), (.62, -.86), (.70, -.80), (.70, -.74), (.55, -.80), (.27, -.85)], mat('iris', '#2f8f86', .3, lack=.6, relief=.7, korn=9, fleck=.6, fleck_farbe='#184f5c'), 96, 'iris', (0, 0, 0), 'x'), mat('ir_s', '#1f6d6b', .4)))
    T.append((dreh([(0, -.86)]+[(.47*math.sin(w), -.62-.24*math.cos(w) if w < math.pi/2 else -.62-.30*math.cos(w)) for w in np.linspace(.12, math.pi-.12, 30)]+[(0, -.32)], mat('linse', '#fff3c9', .06, lack=1., sss=.3, sss_farbe=(1, .9, .6), sss_r=.1), 96, 'linse', (0, 0, 0), 'x'), mat('li_s', '#ffeeb4', .12, lack=.9)))
    for s_ in (1,): T.append((dreh([(.50, -.66), (.76, -.80), (.95, -.62), (.90, -.50), (.72, -.62), (.50, -.60)], mat('ziliar', '#c8574f', .4), 64, 'ziliar', (0, 0, 0), 'x'), mat('zi_s', '#d9665c', .35, lack=.3)))
    gl = kugel(.97, (0, 0, 0), mat('glaskoerper', '#dff4ff', .05, lack=.4, alpha=.16)); obs = [gl]; s_ = bpy.data.objects
    for o, i in T: schnitt(o, (0, 0, 0), (0, -1, 0), i, 8.); obs.append(o)
    schnitt(gl, (0, .01, 0), (0, -1, 0), mat('gl_s', '#e6f7ff', .05, alpha=.10), 8.)
    n = [schlauch([(1.05, .03, -.03), (1.5, .03, -.12), (2.1, .03, -.42), (3.2, .03, -.62)], .17, mat('sehnerv', '#ffd24a', .3, lack=.5), [1.1, .95, 1, 1])]; obs += n
    for i, (a0, l) in enumerate([(62, 60), (75, 80), (-64, 60), (-80, 75)]): obs.append(schlauch([(-math.cos(w)*.975*-1*-1, .02, math.sin(w)*.975) for w in np.radians(np.linspace(168*np.sign(a0), a0, 8))], .014, 'ader_rot', list(np.linspace(1.3, .4, 8))))
    g = gruppe(obs+[q for q in s_ if q.name.startswith('schneider')], name='auge'); g.location = M0; return g
def hautblock(M0, druck):
    """skin cut open: horny layer, epidermis with ridges, dermis with a touch body (onion layers) and its nerve, fat. druck(f) = (x, depth)"""
    n, q = 150, 26; X = np.linspace(-3.1, 3.1, n); Y = np.linspace(0, 1.5, q)**1.3; L_ = [(0, -.10, 'horn', .014, 7, .016, 9), (-.10, -.36, 'epi', .016, 9, .10, 7.5), (-.36, -2.35, 'derm', .10, 7.5, .05, 2.6), (-2.35, -3.6, 'fett', .05, 2.6, .05, 3)]
    F_ = dict(horn=mat('h_horn', '#e9b996', .5, relief=.3, korn=26), epi=mat('h_epi', '#f3b8a0', .4, lack=.2, relief=.35, korn=13, fleck=.4, fleck_farbe='#e08f86'), derm=mat('h_derm', '#ee7f80', .32, lack=.35, relief=.45, korn=5.5, fleck=.5, fleck_farbe='#d85a64'), fett=mat('h_fett', '#ffcf5a', .3, lack=.45, relief=.5, korn=4, fleck=.3, fleck_farbe='#f0b03a')); obs = []
    w = lambda x, y, a, f: a*(np.sin(f*x+1.3*np.cos(1.7*y))*np.cos(.6*f*y)+.4*np.sin(2.1*f*x+3*y+1))
    def huelle(z0, z1, a0, f0, a1, f1):
        XX, YY = np.meshgrid(X, Y); o = np.stack([XX, YY, z0+w(XX, YY, a0, f0)], -1).reshape(-1, 3); u = np.stack([XX, YY, z1+w(XX, YY, a1, f1)], -1).reshape(-1, 3); m = 12; v = np.linspace(0, 1, m)[:, None, None]; fr = (o[:n][None]*(1-v)+u[:n][None]*v).reshape(-1, 3); fr[:, 1] = 0; return np.concatenate([o, u, fr]), m
    for (z0, z1, nm, a0, f0, a1, f1) in L_:
        V, m = huelle(z0, z1, a0, f0, a1, f1); k = n*q; F = [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(q-1) for i in range(n-1)]+[(2*k+j*n+i, 2*k+(j+1)*n+i, 2*k+(j+1)*n+i+1, 2*k+j*n+i+1) for j in range(m-1) for i in range(n-1)]; o = _mesh('haut_'+nm, V, F, F_[nm]); o.location = M0; obs.append((o, V))
    kp = Vector((-.10, -.03, -1.25)); ring = []
    for i, r_ in enumerate((1., .84, .68, .52, .36)): z = kugel(1, tuple(Vector(M0)+kp+Vector((0, -.02*i, 0))), mat(f'koerper{i % 2}', '#fff1cf' if i % 2 else '#f3c98f', .25, lack=.6), (.62*r_, .10+.03*i, .40*r_), 5, 'koerper'); ring.append(z)
    kern_ = kugel(1, tuple(Vector(M0)+kp+Vector((.05, -.24, 0))), mat('fuehler', '#ffcf1a', .3, lack=.5, leucht=.15), (.24, .06, .055), 4); m = next(iter(kern_.data.materials)); ne = [(-.05, -.24, -1.25), (.35, -.24, -1.24), (.8, -.10, -1.32), (1.25, -.06, -1.75), (1.9, -.06, -1.98), (3.3, -.06, -2.05)]; schlauch([tuple(Vector(M0)+Vector(p)) for p in ne], .062, mat('nervgelb', '#ffcf1a', .28, sss=.15, sss_r=.02, lack=.7, leucht=.10), [.7, .8, 1, 1, 1, 1])
    for (x0, z, mm, dz) in ((-3.2, -1.95, 'ader_rot', .10), (-3.2, -2.12, 'ader_blau', .08)): schlauch([tuple(Vector(M0)+Vector((x0+i*.65, -.03, z+dz*math.sin(i*1.4)))) for i in range(11)], .055, mm)
    g = random.Random(5)
    for i in range(58):          # fat lobules in the cut face
        u, v = g.uniform(-3.1, 3.1), g.uniform(-3.5, -2.5); kugel(1, tuple(Vector(M0)+Vector((u, .02, v))), mat(f'laepp{i % 3}', ('#ffd566', '#ffcb4c', '#ffdf85')[i % 3], .28, sss=.2, sss_farbe=(1, .7, .2), sss_r=.05, lack=.5), (g.uniform(.17, .30), .085, g.uniform(.13, .22)), 3, 'laeppchen').rotation_euler = (0, g.uniform(-.8, .8), 0)
    for i in range(70):          # collagen strands
        u, v, l, a_ = g.uniform(-3., 3.), g.uniform(-2.2, -.72), g.uniform(.3, .75), g.uniform(-.35, .35)
        if abs(u-kp.x) < .95 and abs(v-kp.z) < .58: continue
        schlauch([tuple(Vector(M0)+Vector((u+l*(q-.5), .004, v+a_*l*(q-.5)+.035*math.sin(q*7+i)))) for q in (0, .33, .66, 1)], .017, mat(f'faser{i % 3}', ('#f7a7a2', '#f9bab0', '#e2696f')[i % 3], .4, lack=.3), [.3, 1, 1, .3])
    def fn(f):
        x, d = druck(f)
        for o, V in obs: Q = V.copy(); Q[:, 2] -= d*np.exp(-((V[:, 0]-x)/.75)**2-(V[:, 1]/1.2)**2)*np.exp(V[:, 2]/1.5); o.data.vertices.foreach_set('co', Q.astype('f4').ravel()); o.data.update()
        g = d*math.exp(-((kp.x-x)/.8)**2); 
        for i, z in enumerate(ring): r_ = (1., .84, .68, .52, .36)[i]; z.scale = (.62*r_*(1+.35*g), .10+.03*i, .40*r_*(1-1.0*g)); z.location.z = M0[2]+kp.z-.35*g
    jeden(fn); return [tuple(p) for p in ne], kern_
def punktlauf(P, r, m, f0, f1, schweif=6):
    """glowing dots along a path in scene units"""
    hf = _hf(); return hf.impuls([tuple(c/hf.C for c in p) for p in P], r/hf.C, m, f0, f1, schweif=schweif)
def s6(t):
    N = t.N; a, si, st, d, h, fu = (t.wort(q) for q in ('Auge', 'sieht', 'Strich', 'deine', 'Haut', 'fühlt')); studio(s=2.6, mitte=(0, 0, .6)); ME = (.50, 0, 2.75); MS = (0, 0, -1.55); auge_schnitt(ME)
    blau = mat('licht_blau', '#39c8ff', .4, leucht=2.4); gelb = mat('licht_gelb2', '#fff02a', .4, leucht=2.6); weg = lambda f: -1.1+2.0*float(sm(h-9, N+6, f))
    G = Gummi(None); G.o.scale = (8.2,)*3; G.o.rotation_euler = (math.radians(-90), 0, math.radians(172)); G.o.location = (-1.50, 1.2, 1.95); p = pinsel(lambda f: (-.8, .5)); p.scale = (8.,)*3; p.rotation_euler = (math.radians(62), math.radians(-14), 0)
    for f in range(1, N+1): q = (f % 26)/26; v = min(1, q/.66); v = v*v*(3-2*v); lo = math.sin(math.pi*max(0, (q-.66)/.34)); p.location = (-1.46-.10*v*(q < .66)-.10*(q >= .66)*(1-(q-.66)/.34), .84-.35*lo, 2.45+.85*(v if q < .66 else 1-(q-.66)/.34)); p.keyframe_insert('location', frame=f)
    e = Vector(ME)
    for i, f0 in enumerate((a-6, a+9, a+24)): punktlauf([(-1.45, .5, 3.0), tuple(e+Vector((-1.5, -.12, .12))), tuple(e+Vector((-.6, -.14, .03))), tuple(e+Vector((.3, -.12, -.02))), tuple(e+Vector((1.0, -.12, -.05))), tuple(e+Vector((1.6, -.20, -.15))), tuple(e+Vector((3.0, -.22, -.62)))], .085, blau, f0, f0+22)
    dr = lambda f: (weg(f), .34*float(sm(h-9, h-2, f))); ne, kk = hautblock(MS, dr); b = pinsel(lambda f: (-.55-.35*float(sm(h-9, h-2, f)), .7*float(sm(h-9, h-2, f)))); b.scale = (42.,)*3
    for f in range(1, N+1): x, dd = dr(f); b.rotation_mode = 'XYZ'; b.rotation_euler = (0, math.radians(5), 0); ho = 1-float(sm(h-16, h-6, f)); b.location = (x+MS[0]+5.*ho, .42, MS[2]-.05-dd*1.45+1.2*ho); b.keyframe_insert('location', frame=f); b.keyframe_insert('rotation_euler', frame=f)
    m = kk.data.materials[0]; p_ = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    for f, v in ((1, .1), (h-1, .1), (h+3, 3.), (h+10, .8), (fu+2, 3.), (N, 1.)): p_.default_value = v; p_.keyframe_insert('default_value', frame=f)
    for f0 in (h, h+10, h+20): punktlauf([tuple(Vector(MS)+Vector(q)+Vector((0, -.09, 0))) for q in ne], .11, gelb, f0, f0+18)
    kamera([(1, (.25, -11.2, 3.3), (-.02, 0, 2.45)), (st+3, (.1, -10.4, 3.0), (.05, 0, 2.35)), (h-2, (.1, -11.2, -.9), (.0, 0, -1.75)), (N, (-.1, -10.2, -1.1), (.05, 0, -1.85))], 60)
def s7(t):
    hf = _hf(); cm = hf.cm; N = t.N; studio(s=2.0, mitte=cm(4, 0, 4)); k = hf.kopfschnitt(); hf.augen(); p, e, ha = t.wort('passt'), t.wort('eine'), t.wort('Hand'); hirnglut(k, [(1, .1), (p, .1), (p+4, .7), (p+14, .3), (e, .35), (ha+6, .9), (N, .7)], (7.5, 0, 7.5), (5, 9, 4.6))
    blau = mat('licht_blau', '#39c8ff', .4, leucht=2.4); gelb = mat('licht_gelb2', '#fff02a', .4, leucht=2.6); weiss = M('licht_weiss'); Z0 = (7.6, -.55, 8.0)
    PB = [(-12, -3.2, -.4), (-5, -3.4, -.1), (.8, -3.3, .1), (3.2, -1.2, .6), (7.0, -.55, 1.6), (12.2, -.55, 3.2), (12.0, -.55, 6.2), Z0]; PG = [(11.1, -.55, -17), (11.0, -.55, -10), (10.6, -.55, -4), (8.6, -.55, -.5), (7.4, -.55, 3.5), Z0]
    schlauch([cm(*q) for q in PB[2:]], .010, mat('bahnblau', '#2aa7f0', .4, leucht=.5)); schlauch([cm(*q) for q in PG], .010, mat('bahngelb', '#f2c811', .4, leucht=.5)); fl = _halo('treff', '#ffffff', 2.2); o = kugel(1, cm(Z0[0], -.9, Z0[2]), fl, (.24, .10, .24)); an = p+4; paare = [(1, .15)]
    for i in range(5): ank = an+i*16; [hf.impuls(P, .55, m, ank-26, ank, schweif=5) for P, m in ((PB, blau), (PG, gelb))]; paare += [(ank-2, .15), (ank+1, 1.3), (ank+9, .3)]
    glimm(fl, paare); hoch = float(1.62); f1, f2 = e-2, ha+4
    for s_, farbe, rand in ((-1, '#2fb8ff', '#d5f3ff'), (1, '#ffc400', '#fff6c0')):
        m = hf.geist('hand'+farbe, farbe, .72, 1., 1.7); q = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); q.inputs['Emission Color'].default_value = (*rgb(farbe), 1); q.inputs['Emission Strength'].default_value = .30; [setattr(q.inputs[c], 'default_value', v) for v, c in ((( *rgb(farbe), 1), 'Base Color'),)]; q.inputs['Base Color'].keyframe_insert('default_value', frame=f2-3); q.inputs['Emission Color'].keyframe_insert('default_value', frame=f2-3); q.inputs['Emission Strength'].keyframe_insert('default_value', frame=f2-3); q.inputs['Base Color'].default_value = q.inputs['Emission Color'].default_value = (1, 1, 1, 1); q.inputs['Emission Strength'].default_value = .45; q.inputs['Base Color'].keyframe_insert('default_value', frame=f2+2); q.inputs['Emission Color'].keyframe_insert('default_value', frame=f2+2); q.inputs['Emission Strength'].keyframe_insert('default_value', frame=f2+2)
        G = Gummi(lambda f, s_=s_: dict(k={i: .10*math.sin(f*.22+i*.8) for i in range(1, 6)}), m, name='lichthand'); G.o.scale = (6.6,)*3; G.o.rotation_mode = 'XYZ'; x1 = .50
        for f in range(1, N+1): u = float(sm(f1, f2, f)); auf = float(sm(-6, 8, f)); pu = 1+.10*schwing(f, f2, 1, 6, 8, -1.57); G.o.scale = (6.6*auf*pu,)*3; G.o.location = (x1+s_*.60*(1-u), -.5+s_*.004, 1.46+.03*math.sin(f*.16+s_)); G.o.rotation_euler = (math.radians(-90), 0, math.radians(180+s_*7*(1-u))); [G.o.keyframe_insert(w, frame=f) for w in ('location', 'scale', 'rotation_euler')]
    kamera([(1, (1.1, -8.6, .85), cm(5.0, 0, 5.2)), (N, (-.1, -7.9, .95), cm(5.0, 0, 6.6))], 62)
def _halo(name, farbe, k=3.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; nt.nodes.remove(next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED')); out = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); lw = N('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; i = N('ShaderNodeMath'); i.operation = 'SUBTRACT'; i.inputs[0].default_value = 1; L(lw.outputs['Facing'], i.inputs[1]); pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 3; L(i.outputs[0], pw.inputs[0]); v = N('ShaderNodeValue'); v.name = 'k'; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.use_clamp = True; L(pw.outputs[0], mu.inputs[0]); L(v.outputs[0], mu.inputs[1])
    g = N('ShaderNodeNewGeometry'); nb = N('ShaderNodeMath'); nb.operation = 'MULTIPLY_ADD'; nb.inputs[1].default_value = -1; nb.inputs[2].default_value = 1; L(g.outputs['Backfacing'], nb.inputs[0]); m2 = N('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L(mu.outputs[0], m2.inputs[0]); L(nb.outputs[0], m2.inputs[1]); t = N('ShaderNodeBsdfTransparent'); e = N('ShaderNodeEmission'); e.inputs[0].default_value = (*rgb(farbe), 1); e.inputs[1].default_value = k; x = N('ShaderNodeMixShader'); L(m2.outputs[0], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(e.outputs[0], x.inputs[2]); L(x.outputs[0], out.inputs[0]); return m
def glimm(m, paare): wert(m, 'k', sorted(paare))
