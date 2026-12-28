"""People, hands (functions taken from leerverkauf-fahrrad), gate, bedroom."""
from modelle import *
from kern import _mesh
import motion as Mo, _poses as Po
Mo.GRIFF_NEU = True
def umfaerben(h, teil, farbe, g=1.):
    """dyes a garment: keeps the weave as brightness and gives it a new colour"""
    for m in h.parts[teil].data.materials:
        if not m or not m.use_nodes: continue
        nt = m.node_tree
        for p in [q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED']:
            i = p.inputs['Base Color']; bw = nt.nodes.new('ShaderNodeRGBToBW'); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = g; mu.use_clamp = True; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*rgb(farbe), 1)
            if i.is_linked: nt.links.new(i.links[0].from_socket, bw.inputs[0])
            else: bw.inputs[0].default_value = i.default_value
            nt.links.new(bw.outputs[0], mu.inputs[0]); nt.links.new(mu.outputs[0], x.inputs[6]); nt.links.new(x.outputs[2], i)
AUFLEGEN = dict(curl=(6, 6, 7, 9), thumb=(5, 7, 9), thumb_in=4, joints=(.3, 1.2, 1.6), spread=.8)
LOCKER = dict(curl=(24, 28, 34, 40), thumb=(4, 8, 8), thumb_in=14, joints=(.8, 1.05, .7), spread=0)
KNEIF = dict(curl=(40, 44, 50, 54), thumb=(16, 18, 18), thumb_in=30, joints=(.8, 1.05, .7), spread=0)
GELD = dict(curl=(9, 10, 12, 14), thumb=(12, 12, 10), thumb_in=34, joints=(1., 1., .7), spread=.6)
def arm(p, dir, palm, pole, finger, pt='palm'): return dict(ziel=Vector(p), dir=dir, palm=palm, pole=pole, finger=finger, pt=pt)      # pt: p is the centre of the palm or the wrist
def haltung(h, f, R='haengt', L='haengt', blend=10, name='steht', **k):
    """pose at frame f: hands go to world points (arm(...)) or keep a named hand. Set emotions and looks BEFORE this and before in_hand: they move the shoulders"""
    import motion as Mo; M = h.rig.matrix_world.inverted(); r3 = M.to_3x3(); S = {}
    if 'chest' not in k and 'lean' not in k: k['chest'] = (0, 0, 0)
    for s, a in (('R', R), ('L', L)):
        if isinstance(a, dict) and 'ziel' in a: S[s] = a
    def spec(s, a, sh): return dict(space='sh', raw=True, still=1, pt=a['pt'], at=tuple(M @ a['ziel']-sh), dir=tuple(r3 @ Vector(a['dir'])), palm=tuple(r3 @ Vector(a['palm'])), pole=tuple(r3 @ Vector(a['pole'])), **a['finger'])
    sh = {s: Vector((-.18 if s == 'R' else .18, 0, 1.39)) for s in 'RL'}
    for _ in range(2 if S else 1):
        o = {'arm_'+s: spec(s, S[s], sh[s]) if s in S else (R if s == 'R' else L) for s in 'RL'}; Mo.set_pose(h, name, f, blend=blend, **{**k, **o})
        if S:
            P = Mo._solve(h, f+round(blend*1.7)+3); sh = {s: P.pos('upperarm01.'+s) for s in 'RL'}
            for s, a in S.items():
                if not _: continue
                W = hand_m(h, s, f+round(blend*1.7)+3).to_3x3(); v, q, x, c = Mo._hand_axes(h, s); d = Vector(a['dir']).normalized(); print(f"  {h.key} {s} f{f}: Weg {(h.rig.matrix_world @ sh[s]-a['ziel']).length:.2f} m, Finger {math.degrees((W @ v).angle(d)):.0f} Grad daneben, Handfläche {math.degrees((W @ q).angle(Vector(a['palm']))):.0f}", flush=True)
def hand_m(h, s, f):
    """world matrix that carries rest-space points of the hand to their place at frame f"""
    import motion as Mo; P = Mo._solve(h, f); D = P.Dof('wrist.'+s); return h.rig.matrix_world @ (Matrix.Translation(P.pos('wrist.'+s)) @ D.to_4x4() @ Matrix.Translation(-P.head('wrist.'+s)))
def griffpunkt(h, s, f, a=(.070, .020, .022)):
    """world point between thumb and fingers; a along (fingers, palm normal, thumb side)"""
    import motion as Mo; v, p, x, c = Mo._hand_axes(h, s); return hand_m(h, s, f) @ (c+v*a[0]+p*a[1]+x*a[2])
def in_hand(o, h, s, f0, f1, ref=None, rot=(0, 0, 0), a=(.070, .020, .022), W=None):
    """keys the object so that it stays in the hand from f0 to f1; at frame ref it stands upright with world rotation rot"""
    ref = ref or f0; W = W or Matrix.Translation(griffpunkt(h, s, ref, a)) @ Matrix.Rotation(math.radians(rot[2]), 4, 'Z') @ Matrix.Rotation(math.radians(rot[1]), 4, 'Y') @ Matrix.Rotation(math.radians(rot[0]), 4, 'X'); rel = hand_m(h, s, ref).inverted() @ W; o.rotation_mode = 'QUATERNION'; alt = None
    for f in range(f0, f1+1):
        l, q, _ = (hand_m(h, s, f) @ rel).decompose(); o.location = l; q = -q if alt is not None and alt.dot(q) < 0 else q; alt = q; o.rotation_quaternion = q; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
# ================================================================= faces: all mouths stay closed
def gesichter():
    Po.EMO['laechelt'] = Po._e(puller=.85, pa=.55, up=.22, inn=.10, slit=.18, nel=.0, _blink=.7, _keep=.1, _brow=.2); Po.EMO['maske'] = Po._e(puller=1.25, pa=1.0, up=.60, wide=.20, _blink=.4, _keep=0, _brow=.1); Po.EMO['faellt'] = Po._e(depr=.30, up=.75, inn=.65, wide=.60, rt=.10, _blink=.8, _keep=0, _brow=.1)
    Po.EMO['still'] = Po._e(depr=.10, slit=.10, _blink=.7, _keep=0, _brow=0); Po.EMO['traum'] = Po._e(puller=.80, pa=.50, clo=1.08, inn=.12, _blink=0, _keep=0, _brow=0); Po.EMO['schlaf'] = Po._e(clo=1.08, inn=.08, puller=.06, _blink=0, _keep=0, _brow=0); Po.EMO['gier'] = Po._e(up=.35, puller=.30, wide=.25, _blink=.6, _keep=0, _brow=.2); Po.EMO['sucht'] = Po._e(inn=.95, up=.30, depr=.20, wide=.30, _blink=1.2, _keep=0, _brow=.2)
    for k in ('laechelt', 'maske', 'faellt', 'still', 'traum', 'schlaf', 'gier', 'sucht'): Po.EMO_BODY[k] = (0,)*12
    if hasattr(Mo, '_face0'): return
    Mo._face0 = Mo._face
    def face(h, frames, sp, gz):
        ch = Mo._face0(h, frames, sp, gz); z = A([h.zu(f) for f in frames]) if hasattr(h, 'zu') else None
        for u, k in getattr(h, 'extra', {}).items(): ch[u] = ch[u]+np.interp(frames, [q[0] for q in k], [q[1] for q in k])
        if z is not None:
            for s_ in ('left', 'right'): ch[f'eye-{s_}-closure'] = np.maximum(ch[f'eye-{s_}-closure'], .97*z); ch[f'eye-{s_}-slit'] *= 1-z; ch[f'eye-{s_}-opened-up'] *= 1-z
        return ch
    Mo._face = face
def ruth(t, loc=(0, 1.86), dr=0., seed=3, licht=1.):
    from actors import eyes; gesichter(); h = mensch('ruth', 'drinnen', loc=loc, dreh=dr); Mo.idle(h, 0, t.N+2, seed=seed, amount=.8); [umfaerben(h, q, '#20477f', 6.) for q in ('coat', 'lapels')]; e = Vector(eyes(h)); licht and gesichtslicht(e, licht); return h, e
def viktor(t, loc=(0, -2.1), dr=180., seed=5, licht=0.):
    from actors import eyes; gesichter(); h = mensch('viktor', 'anzug', 'sitzt', loc=loc, dreh=dr); Mo.idle(h, 0, t.N+2, seed=seed, amount=.7); return h, Vector(eyes(h))
def ohne_manschette(h):
    """the shirt ends inside the coat sleeve (its cuff hung around the wrist as a loose ring)"""
    import bmesh; o = h.parts['top']; gi = {g.index for g in o.vertex_groups if g.name.split('.')[0].rstrip('0123456789-') in ('lowerarm', 'wrist', 'metacarpal', 'finger')}; b = bmesh.new(); b.from_mesh(o.data); d = b.verts.layers.deform.active; w = [q for q in b.verts if sum(x for g, x in q[d].items() if g in gi) > .5]; print('Manschette', len(w), len(b.verts), flush=True); bmesh.ops.delete(b, geom=w, context='VERTS'); b.to_mesh(o.data); b.free()
def aermelende(h, s, N, r0=.059, r1=.052, lang=.17, vor=-.006):
    """a clean end of the coat sleeve: slightly creased cloth tube around the wrist that follows the forearm; the twisted hem of the coat is cut off"""
    import bmesh; o = h.parts['coat']; P = Mo._solve(h, 1); w_ = P.head('wrist.'+s); e_ = P.head('lowerarm01.'+s); ax = (w_-e_).normalized(); b = bmesh.new(); b.from_mesh(o.data); w = [q for q in b.verts if -.045 < (q.co-w_).dot(ax) < .2 and ((q.co-w_)-ax*(q.co-w_).dot(ax)).length < .11]; print('Saum', len(w), flush=True); bmesh.ops.delete(b, geom=w, context='VERTS'); b.to_mesh(o.data); b.free()
    n, m = 64, 40; V = []; F = []
    for j in range(m):
        u = j/(m-1); r = r0+(r1-r0)*min(1, u*1.15)**.8-.016*max(0, 1-u/.35)**2
        for i in range(n): a = 2*PI*i/n; k = 1+.035*math.sin(u*17+1.3*math.sin(a+.5))*(1-u)*min(1, u*5)+.012*math.sin(a*3+u*5); V.append((r*k*math.cos(a), .90*r*k*math.sin(a), -lang+u*(lang+vor)))
    F = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(m-1) for i in range(n)]; c = _mesh('aermelende', V, F, o.data.materials[0]); q = c.modifiers.new('d', 'SOLIDIFY'); q.thickness = .004; q.offset = -1; c.rotation_mode = 'QUATERNION'; alt = None
    for f in range(1, N+1):
        P = Mo._solve(h, f); W = h.rig.matrix_world; b_ = W @ P.pos('wrist.'+s); a_ = W @ P.pos('lowerarm01.'+s); z = (b_-a_).normalized(); x = Vector((0, 0, 1)).cross(z).normalized(); R = Matrix((x, z.cross(x), z)).transposed().to_quaternion(); R = -R if alt is not None and alt.dot(R) < 0 else R; alt = R; c.location = b_; c.rotation_quaternion = R; c.keyframe_insert('location', frame=f); c.keyframe_insert('rotation_quaternion', frame=f)
    return c
# ================================================================= cards and money
def karte_bild(gold=False):
    """invented boarding pass: plane, route, seat 14A"""
    from PIL import Image, ImageDraw
    W, H = 1260, 570; im = Image.new('RGB', (W, H), '#fbfaf5'); d = ImageDraw.Draw(im); d.rectangle([0, 0, W, 118], fill='#ee7a22'); d.text((44, 26), 'BORDKARTE', font=schrift(62), fill='#ffffff'); d.line([(905, 0), (905, H)], fill='#b8b2a4', width=5)
    P = [(0, -50), (9, -28), (9, -8), (52, 20), (52, 32), (9, 18), (7, 38), (20, 48), (20, 55), (0, 50), (-20, 55), (-20, 48), (-7, 38), (-9, 18), (-52, 32), (-52, 20), (-9, -8), (-9, -28)]
    d.polygon([(430-y*2.1, 330+x*2.1) for x, y in P][::1], fill='#1c3f6e')
    for i in range(9): d.ellipse([80+i*24, 324, 92+i*24, 336], fill='#1c3f6e'); d.ellipse([590+i*30, 324, 602+i*30, 336], fill='#1c3f6e')
    d.text((56, 470), 'FLUG 186', font=schrift(50, 800), fill='#1c3f6e'); d.text((560, 470), '10:15', font=schrift(50, 800), fill='#1c3f6e'); d.text((948, 170), 'SITZ', font=schrift(66), fill='#1c3f6e'); d.text((938, 260), '14A', font=schrift(138), fill='#ee7a22'); d.text((938, 30), 'A14', font=schrift(56), fill='#ffffff')
    rng = random.Random(4); x = 950
    while x < 1210: b = rng.choice((4, 7, 11)); d.rectangle([x, 450, x+b, 535], fill='#22252a'); x += b+rng.choice((5, 8))
    return im
def bordkarte(w=.205, name='bordkarte'): o = tafel(w, w*570/1260, bildmat(karte_bild(), 'bordkarte', .45, .2), .0009, name); return o
def schein_netz(v=100, seed=1, quer=1.): import props_dinge as D; o = D.geldstapel(v, v, seed); o.scale = (quer,)*3; return o
def klar(name='klarglas', spiegel=.010):
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; o = N('ShaderNodeOutputMaterial'); a = N('ShaderNodeBsdfTransparent'); a.inputs[0].default_value = (.95, .985, 1, 1); g = N('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .02; x = N('ShaderNodeMixShader'); x.inputs[0].default_value = spiegel; L(a.outputs[0], x.inputs[1]); L(g.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0]); kern._M[name] = m; return m
# ================================================================= the gate (metres): window front at y = 3.6, counter at y 1.0-1.6, benches at y -2, back wall y = -6
def bank(n=4, farbe='#2c6e77'):
    st = mat('bankstoff'+farbe, farbe, .7, relief=.3, korn=90, fleck=.15); al = mat('bankalu', '#b8c0c7', .28, 1.); O = [box((n*.62, .06, .05), (0, 0, .36), al, .01)]
    for i in range(n): x = (i-(n-1)/2)*.62; s = box((.54, .50, .07), (x, -.02, .425), st, .03); b = box((.54, .06, .46), (x, .27, .72), st, .028); b.rotation_euler.x = math.radians(-12); O += [s, b]
    for i in range(n+1): x = (i-n/2)*.62; O += [box((.035, .42, .03), (x, .0, .62), al, .012), box((.03, .03, .26), (x, .16, .49), al, .008)]
    for x in (-(n/2-.5)*.62, (n/2-.5)*.62): O += [box((.05, .05, .36), (x, 0, .18), al, .01), box((.07, .56, .03), (x, 0, .015), al, .01)]
    return einnetz(O, 'bank')
def steig(schalter=True, flieger=True, banks=True, karren_=True):
    """builds the gate; returns dict(flieger=group of the aircraft outside, zug=[carts])"""
    S = {}; tag(4.2, (.42, -.80, -.62), himmel=.62, unten='#ffe6c2'); X = 7.
    bo = mat('terrazzo', '#cfc8bb', .16, relief=.02, korn=50, fleck=.55, fleck_farbe='#b8ae9d', lack=.5); box((2*X, 9.8, .1), (0, -1.2, -.05), bo, 0); [box((.012, 9.8, .004), (x, -1.2, .0005), mat('fuge', '#8f887b', .6), 0) for x in np.arange(-6, 6.1, 1.5)]; [box((2*X, .012, .004), (0, y, .0005), mat('fuge'), 0) for y in np.arange(-5.5, 3.5, 1.5)]
    al = mat('fensterrahmen', '#59636d', .35, .85); wa = mat('wandwarm', '#efe6d6', .8, relief=.12, korn=60); ho = mat('lamelle', '#b9793f', .5, relief=.25, korn=9, fleck=.45, fleck_farbe='#9c602c')
    for x in np.arange(-6.4, 6.5, 1.6): box((.07, .16, 4.2), (x, 3.62, 2.1), al, .012)
    for z in (.10, 2.95, 4.15): box((2*X, .15, .07 if z > .2 else .2), (0, 3.62, z), al, .01)
    g = _mesh('scheibe', [(-X, 3.63, .1), (X, 3.63, .1), (X, 3.63, 4.1), (-X, 3.63, 4.1)], [(0, 1, 2, 3)], klar()); g.visible_shadow = False
    box((2*X, .2, 4.3), (0, -6.1, 2.1), wa, 0); [box((.05, .05, 4.2), (x, -5.96, 2.1), ho, .008) for x in np.arange(-6.8, 6.9, .16)]; [box((.2, 9.8, 4.3), (s*X, -1.2, 2.1), wa, 0) for s in (-1, 1)]
    box((2*X, 9.8, .1), (0, -1.2, 4.28), mat('decke_w', '#f3f1ec', .9), 0); [box((.10, 8.2, .03), (x, -1.4, 4.215), mat('lichtband', '#fff4df', leucht=5.), 0) for x in (-4.5, -1.5, 1.5, 4.5)]
    from common import area
    for y, k in ((-1.2, 170), (-4.2, 90)): q = area(Vector((0, y, 4.1)), Vector((0, y, 0)), 4.5, k, (1, .95, .88), 'decke'); q.visible_camera = False; q.visible_glossy = False
    # sign with flight and gate
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (1500, 420), '#14181e'); d = ImageDraw.Draw(im); d.rounded_rectangle([36, 60, 400, 360], 36, fill='#ffc21f'); d.text((66, 120), 'A14', font=schrift(150), fill='#14181e'); d.text((460, 70), 'FLUG 186', font=schrift(140), fill='#ffffff'); d.text((464, 240), '10:15   EINSTEIGEN', font=schrift(84, 800), fill='#ffc21f'); S['tafel'] = im
    if schalter:
        box((2.3, .10, .72), (0, 2.75, 2.86), mat('tafelkasten', '#20252c', .4), .02); q = tafel(2.2, .616, bildmat(im, 'anzeige', .3, .2, leucht=.9)); q.location = (0, 2.69, 2.86); [zyl(.012, 1.05, (x, 2.75, 3.72), al, n=12) for x in (-.8, .8)]
        box((1.92, .58, .96), (0, 1.30, .50), mat('schalter', '#f4f1ea', .35, lack=.35), .03); box((1.96, .10, .96), (0, .985, .50), ho, .02); box((1.70, .02, .10), (0, .93, .80), mat('schalterband', '#ee7a22', .35, lack=.4), .008); box((2.06, .74, .045), (0, 1.29, 1.005), mat('schalterplatte', '#3b434c', .22, relief=.03, korn=80, lack=.5), .012); box((1.8, .5, .05), (0, 1.3, .025), mat('sockel', '#2a2f35', .5), .0)
        mo = [box((.44, .025, .28), (0, 0, .30), mat('monitor', '#1b1e23', .35, lack=.3), .012), box((.05, .03, .18), (0, .02, .12), mat('monitor'), .008), box((.20, .14, .012), (0, .02, .008), mat('monitor'), .005)]; o = objekt(einnetz(mo, 'monitor'), (.66, 1.42, 1.028), (0, 0, math.radians(188))); o.scale = (.9,)*3
        o = objekt(einnetz([dreh([(0, 0), (.028, 0), (.028, .012), (.010, .022), (.010, .055), (.019, .072), (.019, .088), (0, .098)], mat('stempelgriff', '#8f3b22', .3, lack=.6), 40), box((.062, .034, .012), (0, 0, .006), mat('gummi_s', '#222', .6) if 0 else mat('stempelfuss', '#25282d', .5), .004)], 'stempel'), (-.50, 1.18, 1.028))
        # rope posts on both sides
        for x in (-1.35, 1.35): objekt(einnetz([dreh([(0, 0), (.15, 0), (.15, .012), (.03, .03), (.022, .05), (.022, .95), (.034, .97), (.034, 1.0), (0, 1.01)], mat('pfostenalu', '#b9bfc5', .2, 1.), 40)], 'pfosten'), (x, .75, 0))
        box((2.3-.034*2, .003, .05), (0, .75, .95), mat('gurt', '#1f3f73', .8), 0) if 0 else None
    # gate door
    box((1.5, .10, 2.7), (3.2, 3.50, 1.35), mat('tuerrahmen', '#e8edf0', .4), .02); box((1.3, .06, 2.5), (3.2, 3.44, 1.27), mat('tuerblau', '#285a8c', .35, lack=.4), .02)
    if banks:
        me = bank(); [objekt(me, (x, -2.35, 0), (0, 0, PI)) for x in (0, -2.75, 2.75)]; [objekt(me, (x, -3.6, 0), (0, 0, PI)) for x in (-1.3, 1.4, 4.1)]
        for x in (-4.9, 4.9): dreh([(0, 0), (.20, 0), (.26, .5), (.24, .5), (.18, .06), (0, .06)], mat('topf', '#e9e4da', .5), 48, loc=(x, -5.2, 0)); pflanze((x, -5.2, .45), 7+int(x))
    if flieger: g = gruppe(flugzeug(False)+fahrwerk(), name='flieger'); g.rotation_euler.z = PI/2; g.location = (-12, 15.5, -1.0); S['flieger'] = g; vorfeld(-3.76)
    if karren_: S['zug'] = [objekt(karren('#ee9a22', q > 0, random.Random(q)), name='zug') for q in range(3)]
    return S
def pflanze(loc, seed=1):
    rng = random.Random(seed); m = mat('blatt', '#3f8a46', .4, lack=.2, fleck=.3, fleck_farbe='#2c6b38', korn=8); O = []
    for i in range(34):
        a = rng.uniform(0, 6.28); L_ = rng.uniform(.6, 1.15); n = rng.uniform(.25, .9); V = []; F = []
        for j in range(9): u = j/8; r = L_*n*u; z = L_*(u-.45*n*u*u*1.3); b = .055*math.sin(PI*min(1, u*.93+.07))*L_; V += [(r*math.cos(a)-b*math.sin(a), r*math.sin(a)+b*math.cos(a), z), (r*math.cos(a), r*math.sin(a), z-.02*math.sin(PI*u)), (r*math.cos(a)+b*math.sin(a), r*math.sin(a)-b*math.cos(a), z)]
        F = [(j*3+k, j*3+k+1, j*3+k+4, j*3+k+3) for j in range(8) for k in (0, 1)]; O.append(_mesh('blatt', V, F, m))
    return objekt(einnetz(O, 'pflanze'), loc)
# ================================================================= bedroom: the sleeper stands, "up" is -y, head end +z (see einschlafzucken/schlaf.py)
def _schlaf():
    p = kern.HIER+'/einschlafzucken'; p in sys.path or sys.path.append(p); import schlaf; return schlaf
RAUM = Matrix(((0, 1, 0, -1.79), (0, 0, -1, .74), (-1, 0, 0, -1.30), (0, 0, 0, 1)))          # flat -> bed world: the window wall stands behind the head board
def wecker():
    """mechanical alarm clock with two bells; stands on z = 0, faces -Y, .15 m high"""
    r = mat('weckerrot', '#d8362a', .28, lack=.7); ch = mat('weckerchrom', '#d9dee3', .12, 1.); w = mat('zifferblatt', '#fffdf4', .5); s = mat('zeiger', '#17191d', .4); O = [dreh([(0, -.030), (.052, -.030), (.060, -.022), (.060, .022), (.056, .030), (.051, .030), (.051, .022), (0, .022)], r, 64, loc=(0, 0, .072), achse='y')]
    O[0].rotation_euler = (PI/2, 0, 0); O.append(dreh([(0, 0), (.0505, 0), (.0505, .002), (0, .002)], w, 48, loc=(0, -.0225, .072))); O[-1].rotation_euler = (PI/2, 0, 0); O.append(dreh([(.049, 0), (.057, 0), (.057, .006), (.049, .006)], ch, 64, loc=(0, -.028, .072))); O[-1].rotation_euler = (PI/2, 0, 0)
    for i in range(12): a = i*PI/6; l = .010 if i % 3 == 0 else .005; b = box((.0028, .001, l), (.042*math.sin(a), -.0252, .072+.042*math.cos(a)), s, 0); b.rotation_euler.y = a; O.append(b)
    for a, l, d in ((math.radians(225), .024, .0045), (math.radians(90), .036, .003)): b = box((d, .001, l), (.5*l*math.sin(a), -.0262, .072+.5*l*math.cos(a)), s, 0); b.rotation_euler.y = a; O.append(b)
    for x in (-1, 1):
        g = dreh([(.004, .020), (.020, .014), (.026, 0), (.024, 0), (.018, .012), (.004, .017)], ch, 40, loc=(x*.030, 0, .134)); g.rotation_euler.y = x*.42; O += [g, zyl(.003, .02, (x*.027, 0, .130), ch, n=12)]; f = schlauch([(x*.034, 0, .025), (x*.046, 0, .004)], .005, ch, n=6); O += [f, kugel(.0065, (x*.046, 0, .0065), ch, sub=2)]
    O += [schlauch([(-.022, 0, .160), (0, 0, .176), (.022, 0, .160)], .0028, ch, n=6), schlauch([(0, 0, .128), (0, 0, .150)], .002, ch, n=4), kugel(.006, (0, 0, .152), ch, sub=2)]; return einnetz(O, 'wecker')
def schlafzimmer(t, steigt=False):
    """Karim in bed in the flat, morning sun through the window; returns (h, blanket, clock empty, plane)"""
    import set_wohnung as W, actors; S = _schlaf(); gesichter(); anfang(); w = W.build('tag'); col = w['col']; weg = ('sofa', 'kissen', 'esstisch', 'tisch', 'theke', 'konsole', 'graeser', 'regal', 'i_', 'teppich', 'kuechen', 'kuehl', 'stehlampe', 'kabel', 'stuhl')
    for o in list(col.objects):
        c = o.matrix_world.translation
        if o.type == 'MESH' and o.name.startswith(weg) and not o.name.startswith(('i_light', 'fenster')): bpy.data.objects.remove(o)
    r = leer(name='raum'); 
    for o in list(col.objects):
        if o.parent is None: o.parent = r
    r.matrix_world = RAUM; h = actors.actor('karim', None, pose='steht', seed=1, detail='mid', clothes=False); m = S.stoff_mat('pyjama', '#f6efe0', '#3b7fc4', .021); h.kleider = [S.kleid(h, 'hemd', m, 'hemd')]
    for n_ in [n_ for q_ in bpy.data.materials if q_.use_nodes for n_ in q_.node_tree.nodes if n_.type == 'BSDF_PRINCIPLED']: n_.subsurface_method = 'BURLEY'
    S.bettgestell(False); lk = S.stoff_mat('laken', '#f3f1ea', None, korn=60, relief=.2); box((1.10, .03, 2.14), (0, S.LIEGE+.004, .93), lk, .012); ki = S.kissen(farbe='#fbf8ee')
    hz = mat('esche', '#d9a86a', .45); box((.46, .48, .42), (.82, .45, 1.78), mat('tisch', '#c98d52', .45, relief=.1, korn=12, fleck=.3), .02); g = leer((.77, .208, 1.68), name='wecker'); g.rotation_euler = (PI/2, 0, 0); k = leer(eltern=g); objekt(wecker(), eltern=k, sc=1.25)          # local z = up
    from common import area
    for ort, ziel, gr, st, fa in (((1.3, -1.9, 2.05), (0, 0, 1.45), .7, 34, (1, .80, .54)), ((-1.2, -2.0, .5), (0, 0, 1.4), 1.6, 26, (1, .95, .90))): q = area(Vector(ort), Vector(ziel), gr, st, fa, 'morgen'); q.visible_camera = False
    bpy.context.scene.view_settings.exposure = w['exposure']-.18; return h, S, k, r, ki
