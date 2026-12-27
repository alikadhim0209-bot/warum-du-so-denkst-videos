"""Leerverkauf mit einem geliehenen Fahrrad. Modelle: rad.py. Meter; Kamera schaut nach +Y, das Rad steht in der Ebene y = 0 und zeigt nach +X, Menschen stehen dahinter."""
from kern import *
from kern import _mesh, _M
import bpy, math, random, numpy as np
from mathutils import Vector, Matrix
from rad import *
from rad import _zbild, _schein
ez = lambda u: (lambda q: q*q*(3-2*q))(min(1, max(0, u)))
ORANGE, BEERE = '#f5921e', '#d6336c'
# ================================================================= camera, people, hands
def kam(wege, lens=60, **k):
    """wege = [(frame, picture centre (x, y, z), picture width in m, azimuth, elevation)]; azimuth > 0: camera stands to the right"""
    P = []
    for f, c, b, az, el in wege:
        d = b*16/9*lens/36; a, e = math.radians(az), math.radians(el); P.append((f, tuple(Vector(c)+Vector((math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)))*d), tuple(c)))
    return kamera(P, lens, **k)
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
def person(t, name, x, y, dr=0., seed=1, licht_=.8, amount=1.):
    import motion as Mo; from actors import eyes
    h = mensch(name, 'drinnen', loc=(x, y), dreh=dr); Mo.idle(h, 0, t.N+2, seed=seed, amount=amount)
    if name == 'karim': [umfaerben(h, q, ORANGE, 17) for q in ('top', 'collar')]
    if name == 'ruth': [umfaerben(h, q, BEERE, 7.5) for q in ('coat', 'lapels')]
    e = Vector(eyes(h)); 
    if licht_: gesichtslicht(e, licht_)
    return h, e, Mo
FAUST = dict(curl=(41, 43, 46, 48), thumb=(14, 24, 26), thumb_in=34, joints=(1., 1.2, .7), spread=0); AUF = dict(curl=(10, 10, 12, 15), thumb=(4, 6, 8), thumb_in=4, joints=(1, 1.1, .8), spread=2.); OFFEN = dict(curl=(9, 13, 17, 22), thumb=(4, 6, 8), thumb_in=0, joints=(1, 1.2, .8), spread=3.)
AUFLEGEN = dict(curl=(6, 6, 7, 9), thumb=(5, 7, 9), thumb_in=4, joints=(.3, 1.2, 1.6), spread=.8)
def am_sattel(x=0., z=0., s='R'):
    """palm rests on the saddle, fingers hang softly over the near edge; x = place of the bicycle, z = lift"""
    X = -1 if s == 'R' else 1; return arm((-.372+x, .085, 1.008+z), (-.06*X, -1, .02), (0, .02, -1), (.6*X, .6, -.45), AUFLEGEN, 'wrist')
LOCKER = dict(curl=(24, 28, 34, 40), thumb=(4, 8, 8), thumb_in=14, joints=(.8, 1.05, .7), spread=0)
KNEIF = dict(curl=(40, 44, 50, 54), thumb=(16, 18, 18), thumb_in=30, joints=(.8, 1.05, .7), spread=0)
def arm(p, dir, palm, pole, finger, pt='palm'): return dict(ziel=Vector(p), dir=dir, palm=palm, pole=pole, finger=finger, pt=pt)      # pt: p is the centre of the palm or the wrist
GELD = dict(curl=(9, 10, 12, 14), thumb=(12, 12, 10), thumb_in=34, joints=(1., 1., .7), spread=.6); MUENZE = dict(curl=(10, 46, 58, 64), thumb=(12, 12, 10), thumb_in=34, joints=(1., 1.2, .8), spread=0)
def haelt(q, s, dir, tief=.057, finger=None):
    """flat thing (standing in the plane y = const) between straight fingers in front and the thumb behind it; q = world point of the pinch, dir = (x, z) of the fingers, tief = pinch point ahead of the palm centre"""
    d = Vector((dir[0], 0, dir[1])).normalized(); d = (d+Vector((0, -.21, 0))).normalized(); n = Vector((0, 1, 0)); n = (n-d*n.dot(d)).normalized(); X = -1 if s == 'R' else 1
    return arm(Vector(q)-d*(.078+tief)-n*.018, tuple(d), tuple(n), (.55*X, .45, -1.), finger or GELD, 'wrist')
def am_griff(g, vor=(0, -1, -.12), palm=(0, -.12, -1), pole=(.5, 1, -.6)):
    """fist round a handlebar grip with centre g; vor = direction of the fingers"""
    d, q = Vector(vor).normalized(), Vector(palm).normalized(); return arm(Vector(g)-q*.037-d*.095, vor, palm, pole, FAUST, 'wrist')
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
def rad_folgt(r, h, s, f0, f1, N):
    """the pushing hand moves the bicycle: way = way of the hand along the bicycle"""
    W = r['wurzel']; d = Vector((math.cos(W.rotation_euler.z), math.sin(W.rotation_euler.z), 0)); p0 = griffpunkt(h, s, f0); rollen(r, [(f, (griffpunkt(h, s, min(f1, max(f0, f)))-p0).dot(d)) for f in range(1, N+1)], 'linear', N)
def pendeln(o, N, amp=9., tempo=.42, ab=40., f0=1, achse=1, null=0., phase=0.):
    """swings from the first picture on, dying away"""
    for f in range(1, N+1):
        v = null+math.radians(amp*math.exp(-max(0, f-f0)/ab)*math.cos((f-f0)*tempo+phase) if f >= f0 else 0); o.rotation_euler[achse] = v; o.keyframe_insert('rotation_euler', index=achse, frame=f)
def zeigen_ab(obs, f, weg=False):
    for o in obs:
        for q in [o]+list(o.children_recursive):
            if q.hide_render and not q.animation_data: continue
            q.hide_render = not weg; q.keyframe_insert('hide_render', frame=0); q.hide_render = weg; q.keyframe_insert('hide_render', frame=f)
# ================================================================= place
def platz(fenster=-.98, markise=False):
    """sunny place in front of a simple bright house wall"""
    studio(s=1.5, mitte=(0, .1, .9), key=.54, fuell=.58, kante=.7); w = box((9, .2, 5), (0, 1.45, 2.4), mat('putz', '#ffdf9e', .9, relief=.45, korn=55, fleck=.12, fleck_farbe='#f7d08a'), 0, 'wand'); box((9, .06, .30), (0, 1.33, .15), mat('sockel', '#cfc3b2', .85, relief=.4, korn=30), .012)
    rng = random.Random(5); V = []; F = []; b = .165                                          # paving stones, one mesh
    for j in range(-9, 9):
        for i in range(-17, 17):
            x = (i+(.5 if j % 2 else 0))*b*1.5; y = j*b; h = rng.uniform(-.0025, .0025); k = len(V); X, Y = b*1.5/2-.004, b/2-.004
            for z, q in ((-.03, 0), (h-.004, 0), (h, .006)): V += [(x+sx*(X-q), y+sy*(Y-q), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            F += [(k+a*4+c, k+a*4+(c+1) % 4, k+a*4+4+(c+1) % 4, k+a*4+4+c) for a in (0, 1) for c in range(4)]+[(k+8, k+9, k+10, k+11)]
    flach(_mesh('pflaster', V, F, mat('pflaster', '#d9d3c8', .8, relief=.35, korn=22, fleck=.28, fleck_farbe='#bfb6a8')), 25); box((9, 4, .02), (0, 0, -.022), mat('fuge', '#a89f90', .95), 0)
    if fenster is not None:
        W = mat('fensterweiss', '#ffffff', .4, lack=.3); L = mat('laden', '#5fb7c9', .5, lack=.2); x = fenster; O = [box((.74, .05, 1.10), (x, 1.345, 1.72), W, .012), box((.62, .03, .98), (x, 1.335, 1.72), mat('scheibe', '#a9dcf2', .35, leucht=.35), 0), box((.035, .05, .98), (x, 1.325, 1.72), W, .006), box((.62, .05, .035), (x, 1.325, 1.86), W, .006), box((.90, .16, .045), (x, 1.29, 1.150), W, .012)]
        for s in (-1, 1):
            O.append(box((.36, .035, 1.10), (x+s*.565, 1.325, 1.72), L, .008)); O += [box((.29, .012, .030), (x+s*.565, 1.302, 1.255+.0535*i), L, .004) for i in range(18)]
        O.append(box((.72, .15, .13), (x, 1.24, 1.235), mat('kasten', '#c8643c', .7), .012)); q = _M['b1'] = mat('blatt', '#3f9a45', .6); B = [mat('bl1', '#ff3f5e', .5), mat('bl2', '#ff8fb0', .5)]
        for i in range(150): a = rng.uniform(-.36, .36); z = rng.uniform(0, .13); kugel(rng.uniform(.016, .030), (x+a, 1.22+rng.uniform(-.09, .06)-z*.15, 1.30+z-abs(a)*.08), q if i % 5 < 3 else B[i % 2], (1, 1, rng.uniform(.55, .85)), 2)
def markise():
    """striped awning, no letters"""
    for i in range(16):
        m = mat('ms%d' % (i % 2), ('#ffffff', '#ff5a4a')[i % 2], .8); x = -1.6+.2*i
        def fn(u, v, x=x): s = v/.8; return (x+.2*u, 1.33-.95*min(1, s), 2.42-.36*min(1, s)**1.2-(.10*(v-.8)/.2*(1-.35*(2*u-1)**2) if v > .8 else 0))
        o = flaeche(fn, 9, 21, m, 'markise'); o.modifiers.new('d', 'SOLIDIFY').thickness = .006
def faecher(n=5, spreiz=15., seed=0):
    """fan of notes; origin = pinched lower corner, notes point up, picture to -Y. Returns (empty, [note empties])"""
    e = leer(name='faecher'); E = []
    for i in range(n): o = schein(0., .0001, seed+i); o.location = (.010, 0, .052); o.rotation_euler = (0, math.radians(90), 0); q = leer((0, -.0008*i, 0), (0, math.radians((i-(n-1)/2)*spreiz), 0), e); o.parent = q; E.append(q)
    return e, E
def schleife():
    """golden bow, centre = knot"""
    g = mat('gold', '#ffb400', .25, .75, lack=.6); e = leer(name='schleife'); O = [kugel(.021, (0, 0, 0), g, (1, .8, 1.15), 3)]
    for s in (-1, 1):
        def ohr(u, v, s=s): a = TAU*u; w = .5-.5*math.cos(a); return (s*(.010+.105*w), -.010+(v-.5)*(.020+.050*w)*.6+.022*math.sin(a), .038*math.sin(a)*(.35+w)+.016*w+(v-.5)*.052*(.25+w))
        def band(u, v, s=s): return (s*(.012+.055*u+.010*math.sin(u*6)), -.012-.012*math.sin(u*5), -.010-.105*u+(v-.5)*.004+(.018*abs(v-.5)*2 if u > .97 else 0)+s*0) if 0 else (s*(.010+.050*u)+(v-.5)*(.018+.022*u), -.014-.014*math.sin(u*5+s), -.008-.105*u-(.020*abs(v-.5)*2 if u > .98 else 0))
        for fn, n in ((ohr, 40), (band, 24)): o = flaeche(fn, n, 9, g, 'band'); o.modifiers.new('d', 'SOLIDIFY').thickness = .0016; O.append(o)
    return an(e, O)
def boden(farbe='#dff3fb'): return zyl(1.6, .04, (0, 0, -.02), mat('boden', farbe, .5, lack=.2), n=128)
# ================================================================= shots
KA = (.045, 0, 1.035); BR = 1.0                                                                  # picture centre and width of the first picture (= last picture)
def karim_am_rad(t, y=.47, x=-.09, **k): return person(t, 'karim', x, y, 0, 4, **k)
def s1(t):          # he pats the saddle, price at the handlebar, the name tag gives him away
    platz(); r = fahrrad(); vk, gar, geh = t.wort('verkauft'), t.wort('gar'), t.wort('gehört'); p = pappschild('500 €', w=.34, h=.20); p.location = (.335, -.052, 1.036); pendeln(p, t.N, 11, .40, 45)
    h, e, Mo = karim_am_rad(t); sa = Vector((-.325, 0, .985)); L = am_griff(r['griffL']); auf = lambda z: am_sattel(0, z)
    Mo.emotion(h, 'strahlt', 0, 1.35); Mo.look(h, (.05, -3, 1.5), 0); Mo.emotion(h, 'geschockt', gar+1, 1.2, blend=4); Mo.look(h, (-.27, -.05, .87), gar, head=.7)
    haltung(h, 0, auf(.055), L, chest=(9, 0, 0)); haltung(h, 3, auf(0), L, 4, chest=(11, 0, 0)); haltung(h, 11, auf(.050), L, 4, chest=(9, 0, 0)); haltung(h, 17, auf(0), L, 4, chest=(11, 0, 0))
    haltung(h, geh, {**auf(.075), 'ziel': Vector((-.40, .27, 1.09))}, L, 4, chest=(5, 0, 1)); haltung(h, geh+6, 'haengt', L, 7, chest=(3, 0, 3))                                             # caught: the hand leaves the saddle
    g = schildchen(); g.scale = (1.15,)*3; g.location = (-.262, -.030, .905); g.rotation_euler.z = math.radians(178)
    for f in range(1, t.N+1): u = min(1, max(0, (f-gar+7)/8)); g.rotation_euler = (0, math.radians(5*math.sin(f*.5)), math.radians(178*(1-ez(u))+(22*math.exp(-(f-gar-1)/7)*math.sin((f-gar-1)*.8) if f > gar+1 else 0)+6*math.sin(f*.31)*(1-u))); g.keyframe_insert('rotation_euler', frame=f)
    kam([(1, KA, BR, 8, 3), (18, (.02, 0, 1.03), 1.04, 5, 3), (gar-12, (-.04, 0, 1.0), .94, 2, 4), (gar+3, (-.24, 0, .855), .46, -4, 6), (t.N, (-.245, 0, .850), .40, -5, 6)], 58)
def muenzpaar(): e = leer(name='muenzen'); a, b = muenze(.0135), muenze(.0120, m='kupfer'); a.location = (-.003, .008, -.0022); b.location = (.005, .007, .0004); return an(e, [a, b])
SCHALE = dict(curl=(17, 19, 22, 26), thumb=(4, 8, 10), thumb_in=2, joints=(.9, 1.1, .8), spread=1.5)
def auf_handflaeche(h, s, f, p=(0, 0), hoch=.016):
    """world matrix lying on the open palm: z = palm normal, x = fingers; p along (fingers, thumb side) from the palm centre"""
    import motion as Mo; v, n, x, c = (Vector(q) for q in Mo._hand_axes(h, s)); n = n.normalized(); a = (v-n*v.dot(n)).normalized(); b = n.cross(a); q = c+a*p[0]+x*p[1]+n*hoch
    return hand_m(h, s, f) @ Matrix(((a.x, b.x, n.x, q.x), (a.y, b.y, n.y, q.y), (a.z, b.z, n.z, q.z), (0, 0, 0, 1)))
def uebergabe(t):
    platz(None); r = fahrrad(staender=False); return r
def s2(t):          # Ruth pushes the bicycle over, wants her fee
    r = uebergabe(t); gl, ge = t.wort('geliehen'), t.wort('Gebühr'); r['wurzel'].location.x = -.10; bpy.context.view_layer.update(); x1 = .16
    ru, e2, Mo = person(t, 'ruth', -.39, .40, 6, 2, licht_=.42); k, e1, _ = person(t, 'karim', .45, .74, -6, 4, licht_=.45); sa = lambda x: am_sattel(x, 0, 'L')
    auf = lambda z: arm((-.47, .02, 1.17+z), (.36, -.72, -.58), (.05, -.62, .78), (-.6, .4, -.9), SCHALE)      # open palm, coins lie on it
    Mo.emotion(ru, 'freundlich', 0, 1.2); Mo.look(ru, k, 0, head=.2); Mo.look(ru, (.1, -3, 1.45), ge+4, head=.6); Mo.emotion(ru, 'schmunzelt', ge-6, 1.4); Mo.emotion(k, 'strahlt', 0, 1.2); Mo.look(k, (-.05, .1, 1.0), 0, head=.25); Mo.look(k, (-.40, 0, 1.26), ge-4, head=.25); Mo.emotion(k, 'lacht', ge, .9)
    haltung(ru, 0, 'haengt', sa(-.10), chest=(8, 0, 3)); haltung(ru, 2, 'haengt', sa(x1), 15, chest=(12, 0, -4)); haltung(ru, ge-9, auf(0), sa(x1), 8, chest=(5, 0, 0))
    g = Vector(r['griffL']); ziel = am_griff((g.x+x1, g.y, g.z), (0, -1, -.12), pole=(-.6, .7, -.7)); haltung(k, 0, arm((.27, .34, 1.18), (-.2, -.95, .1), (0, -.1, -1), (-.6, .7, -.7), OFFEN), 'haengt', chest=(5, 0, 0)); haltung(k, gl-4, ziel, 'haengt', 8, chest=(8, 0, 4))
    rad_folgt(r, ru, 'L', 1, 26, t.N); m = leer(name='muenzen'); a, b = muenze(.0135), muenze(.0120, m='kupfer'); a.location = (-.006, -.007, 0); b.location = (.007, .006, .0023); an(m, [a, b]); m.scale = (1.5,)*3; in_hand(m, ru, 'R', 1, t.N, t.N, W=auf_handflaeche(ru, 'R', t.N) @ Matrix.Scale(1, 4))
    for i, f in enumerate((ge+2, ge+6, ge+10)): haltung(k, f, ziel, 'haengt', 4, chest=(8, 0, 4), head=(8 if i % 2 == 0 else -2, 0, 0))
    kam([(1, (-.02, 0, 1.05), 1.08, -6, 2), (ge-13, (.02, 0, 1.08), 1.08, 1, 2), (ge+1, (-.25, 0, 1.24), .74, -3, 11), (t.N, (-.27, 0, 1.25), .69, -5, 14)], 58)
def s3(t):          # five notes change hands, the bicycle leaves
    platz(None); r = fahrrad((-.02, 0), 180, staender=False); za, fu = t.wort('zahlt'), t.wort('fünfhundert')
    j, e1, Mo = person(t, 'jonas', -.42, .42, 10, 3, licht_=.42); k, e2, _ = person(t, 'karim', .46, .42, -12, 4, licht_=.45); g = Vector(r['wurzel'].matrix_world @ Vector(r['griffR']))
    M = Vector((-.01, -.02, 1.215)); HK = Vector((.078, 0, .042)); gr_ = am_griff(g); G_ = lambda q: haelt(q, 'L', (.80, .60), .078); N_ = lambda q, d=(-.80, .60): haelt(q, 'R', d, .078)             # the bills change hands at M: Jonas holds the left corner, Karim takes the right one
    Mo.emotion(j, 'freundlich', 0, 1.3); Mo.look(j, k, 0, head=.15); Mo.look(j, (-3, -1, 1.4), fu-2); Mo.emotion(k, 'schmunzelt', 0, 1.2); Mo.look(k, M, 0, head=.3); Mo.emotion(k, 'strahlt', za+4, 1.5); Mo.look(k, (.24, -.1, 1.36), za+8); Mo.emotion(k, 'lacht', fu+10, 1.2); Mo.look(k, (.3, -3, 1.5), fu+15)
    haltung(j, 0, 'haengt', G_(M+Vector((-.13, .03, -.03))), chest=(5, 0, -6)); haltung(j, 2, 'haengt', G_(M), 9, chest=(8, 0, -8)); w = za+3
    haltung(k, 0, N_(M+HK+Vector((.17, .02, -.08))), 'haengt', chest=(3, 0, 0)); haltung(k, 4, N_(M+HK), 'haengt', 9, chest=(7, 0, 4)); haltung(j, w, 'haengt', G_(M+Vector((-.13, .02, -.03))), 5, chest=(8, 0, -6)); haltung(j, w+4, 'haengt', gr_, 7, chest=(5, 0, 0)); haltung(k, w+3, N_(M+HK+Vector((.13, .0, -.02))), 'haengt', 9, chest=(0, 0, 0))
    F, E = faecher(5, 15); F.scale = (1.25,)*3; in_hand(F, j, 'L', 1, w, 13, a=(.078, .016, 0)); bpy.context.scene.frame_set(w); bpy.context.view_layer.update(); W = F.matrix_world.copy()
    F2, E2 = faecher(5, 15); F2.scale = (1.25,)*3; in_hand(F2, k, 'R', w, t.N, w, W=W); zeigen_ab([F], w, True); zeigen_ab([F2], w)
    x0 = j.rig.location.x                                                                     # he walks off with it
    for f in range(1, t.N+1): s = 1.75*max(0, (f-fu-3)/21)**1.6; j.rig.location = (x0-s, j.rig.location.y, .012*abs(math.sin(s*5.5))); j.rig.keyframe_insert('location', frame=f)
    rollen(r, [(f, 1.75*max(0, (f-fu-3)/21)**1.6) for f in range(1, t.N+1)], 'linear', t.N)
    kam([(1, (-.06, 0, 1.16), 1.12, -4, 2), (za+6, (-.03, 0, 1.17), 1.06, 2, 2), (t.N, (.33, 0, 1.24), .76, 9, 2)], 58)
def s4(t):          # the price falls: flaps rattle, the sign drops in jerks
    studio(s=.8, mitte=(0, 0, .75), key=.8); fa = t.wort('fällt'); r = fahrrad((-.16, .55), -38, einschlag=-10); boden()
    K = Klapptafel(3, 500); K.g.scale = (1.3,)*3; K.zeige(fa-1, 300, 3, 1, ueber=(480, 420, 350)); K.fertig(t.N); z = 1.50; W = [(1, z+.02), (fa-3, z)]
    for i in range(4): W += [(fa+i*5+3, z-.135*(i+1)), (fa+i*5+5, z-.135*(i+1)+.012)]
    W += [(t.N, z-.54)]; key(K.g, 'location', [(f, (.02, -.15, v)) for f, v in W], 'rein')
    for f in range(1, t.N+1): u = sum(math.exp(-(f-q)/3.)*math.sin((f-q)*1.7) for q in (fa+3, fa+8, fa+13, fa+18) if f >= q); K.g.rotation_euler = (math.radians(1.5*u), math.radians(3.2*u+1.2*math.sin(f*.3)), 0); K.g.keyframe_insert('rotation_euler', frame=f)
    kam([(1, (.02, 0, 1.28), .90, 7, 1), (fa, (.02, 0, 1.24), .86, 5, 1), (fa+20, (.02, 0, .88), .80, -1, 2), (t.N, (.02, 0, .87), .77, -3, 2)], 58, hand=.4)
def s5(t):          # three equal bicycles roll up, 300 on the first one, Karim pops up behind it
    platz(None); markise()
    for o in list(bpy.data.objects):          # the wall stands half a metre further back than in the other shots: room for whole bicycles in front of it
        if re.match(r'(wand|box|markise)', o.name) and o.location.y+max(v[1] for v in o.bound_box) > 1.2 and 'fuge' not in str([m.name for m in o.data.materials]): o.location.y += .5
    q = bpy.data.objects['pflaster'].copy(); bpy.context.scene.collection.objects.link(q); q.location.y += 18*.165; bpy.data.objects.remove(next(o for o in bpy.data.objects if o.data and o.type == 'MESH' and 'fuge' in [m.name for m in o.data.materials])); box((9, 5, .02), (0, .5, -.022), mat('fuge', '#a89f90', .95), 0)
    gl, dr = t.wort('gleiche'), t.wort('dreihundert'); w = -58; d = Vector((math.cos(math.radians(w)), math.sin(math.radians(w)), 0)); q = Vector((-d.y, d.x, 0)); Rr = []
    for i in range(3):
        r = fahrrad(tuple((Vector((-.16, .28, 0))+q*.0+Vector((.60, .06, 0))*i-d*.55).xy), w, einschlag=[0, -4, 5][i], staender=False); f0 = 1+4*i; rollen(r, [(1, 0), (f0, 0), (f0+15, .55), (t.N, .55)], 'weich', t.N); Rr.append(r)
    v = Rr[0]; W = v['wurzel']; p = pappschild('500 €', '300 €', w=.34, h=.20); p.parent = v['basis']; bx, bz = v['bar']; p.location = (bx+.045, 0, bz+.012); p.rotation_euler = (0, 0, math.radians(90))
    f1 = dr; p.rotation_mode = 'QUATERNION'                                                    # hangs from the first frame; on the word it flaps up on its string until it is seen edge-on and drops back with the new price
    for f in range(1, t.N+1):
        n = f-f1-5; auf = ez((f-f1+5)/5) if f <= f1 else 1-max(0, min(1, (f-f1)/5))**2; nick = -32-61*auf+5*math.exp(-f/16)*math.sin(f*.5)-(abs(26*math.exp(-n/6)*math.sin(n*.7)) if n > 0 else 0)
        p.rotation_quaternion = (Matrix.Rotation(math.radians(90), 3, 'Z') @ Matrix.Rotation(math.radians(nick), 3, 'X') @ Matrix.Rotation(math.pi*(f > f1), 3, 'Z')).to_quaternion(); p.keyframe_insert('rotation_quaternion', frame=f)
    X, Y = -.27, 1.32; k, e, Mo = person(t, 'karim', X, Y, 8, 4, licht_=0); haltung(k, 0, 'haengt', 'haengt', chest=(6, 0, 0)); zeig = lambda z: arm((X-.17, Y-.42, 1.30+z), (.45, -.75, .35), (.1, .5, .9), (-.7, .3, -.8), OFFEN); haltung(k, dr+4, zeig(.0), 'haengt', 8, chest=(9, 0, 0)); haltung(k, dr+14, zeig(.05), 'haengt', 7, chest=(4, 0, 0))
    Mo.emotion(k, 'strahlt', 0, 1.4); Mo.look(k, (.10, -.75, 1.05), 0); Mo.look(k, (-.02, -3, 1.45), dr+13)
    for f in range(1, t.N+1): u = min(1, max(0, (f-dr)/11)); q = 1-(1-u)**2; k.rig.location = (X-1.35*(1-q), Y, .030*abs(math.sin(u*TAU))*(1-u*.5)); k.rig.keyframe_insert('location', frame=f)      # he hurries in behind the bicycles
    gesichtslicht(e, .8)
    kam([(1, (.28, 0, .80), 1.62, 14, 7), (gl+16, (.20, 0, .84), 1.40, 6, 6), (dr, (.05, 0, .98), 1.06, 0, 5), (t.N, (-.02, 0, 1.06), .90, -3, 4)], 58)
def s6(t):          # buys one, gives it back, she rings the bell
    r = uebergabe(t); ka, gi, zu = t.wort('kauft'), t.wort('gibt'), t.wort('zurück'); r['wurzel'].location.x = .16; bpy.context.view_layer.update(); x0 = .16; x1 = -.14; g = Vector(r['griffL'])
    ru, e2, Mo = person(t, 'ruth', -.39, .40, 6, 2, licht_=.42); k, e1, _ = person(t, 'karim', .45, .74, -6, 4, licht_=.45); G = lambda x: am_griff((g.x+x, g.y, g.z), (0, -1, -.12), pole=(-.6, .7, -.7)); hoch = lambda q: haelt(q, 'L', (-.12, 1))
    Mo.emotion(ru, 'neutral', 0); Mo.look(ru, k, 0, head=.2); Mo.look(ru, (-.05, 0, 1.0), gi, head=.3); Mo.emotion(ru, 'strahlt', zu-2, 1.5); Mo.look(ru, (-.3, -3, 1.5), zu+6); Mo.emotion(k, 'schmunzelt', 0, 1.2); Mo.look(k, (.6, .0, 1.3), 0); Mo.look(k, ru, gi, head=.25); Mo.emotion(k, 'strahlt', gi+2, 1.3)
    haltung(k, 0, G(x0), hoch((.43, .32, 1.29)), chest=(4, 0, 0)); haltung(k, gi-3, {**G(x1), 'pole': (-.4, .6, -1)}, hoch((.42, .32, 1.27)), 14, chest=(13, 0, 14)); rad_folgt(r, k, 'R', gi-4, t.N, t.N)
    sa = am_sattel(x1, 0, 'L'); haltung(ru, 0, 'haengt', arm((-.30, .02, 1.12), (.3, -.95, .1), (-.2, .2, 1), (.6, .6, -1), OFFEN), chest=(3, 0, 0)); haltung(ru, zu-5, 'haengt', sa, 9, chest=(9, 0, -3))
    F, E = faecher(5, 15); F.scale = (1.25,)*3; in_hand(F, k, 'L', 1, t.N, 1, (0, 0, 0), a=(.057, .016, 0))
    for i, q in enumerate(E):
        a = math.radians((i-2)*15)
        if i >= 2:                                                                            # three notes fly off to the dealer
            f0 = ka+(i-2)*3; key(q, 'location', [(1, tuple(q.location)), (f0, tuple(q.location)), (f0+5, (.12, -.05, .10)), (f0+12, (.85, -.10, .22+.05*i))], 'rein'); key(q, 'rotation_euler', [(1, (0, a, 0)), (f0, (0, a, 0)), (f0+12, (.8, a+1.9, .7))], 'rein')
        else: key(q, 'rotation_euler', [(1, a), (ka+8, a), (ka+14, math.radians(-10+20*i))], 'weich', 1)
    klingeln(r, zu+4)
    kam([(1, (.07, 0, 1.11), 1.08, 6, 2), (gi, (.04, 0, 1.10), 1.08, 3, 2), (t.N, (-.03, 0, 1.12), 1.08, -5, 2)], 58)
def hand_da(who, wrist, dir, palm, curl, sleeve, side='R', contacts=None, wander=False, seed=2):
    import props_hand; vor = set(bpy.data.objects); props_hand.hand(contacts or {}, wrist, dir, palm, side, curl=curl, who=who, sleeve=sleeve, wander=wander, seed=seed); neu = [o for o in bpy.data.objects if o not in vor]
    for o in neu:                                # skin.py removes a material of the same name: a second right hand would turn the first one white
        for m in (o.data.materials if o.type == 'MESH' else ()):
            if m and m.name.startswith('hand'): m.name = who+'_'+m.name
    return gruppe([o for o in neu if o.parent is None], name='hand_'+who)
def auflage(gr, mitte, a, laenge, breite, daumen=.022):
    """plane that rests on the open hand: lowest plane over all skin points under a rectangle (centre mitte, turned by a). Returns an empty, its z = normal"""
    from scipy.optimize import linprog; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in gr.children_recursive:
        if o.type == 'MESH': e = o.evaluated_get(dg); m = e.to_mesh(); q = np.empty(len(m.vertices)*3); m.vertices.foreach_get('co', q); M = np.array(o.matrix_world); P.append(q.reshape(-1, 3) @ M[:3, :3].T+M[:3, 3]); e.to_mesh_clear()
    P = np.concatenate(P)-np.array(mitte); u = P[:, 0]*math.cos(a)+P[:, 1]*math.sin(a); w = -P[:, 0]*math.sin(a)+P[:, 1]*math.cos(a); Q = P[(np.abs(u) < laenge/2) & (np.abs(w) < breite/2)]; med = np.percentile(Q[:, 2], 80); Q = Q[Q[:, 2] < med+daumen]
    r = linprog((0, 0, 1), -np.c_[Q[:, :2], np.ones(len(Q))], -Q[:, 2], bounds=[(-.5, .5), (-.5, .5), (None, None)]); A_, B_, c = r.x; n = Vector((-A_, -B_, 1)).normalized(); x = Vector((1, 0, A_)).normalized(); y = n.cross(x); e = leer(name='auflage'); M = Matrix((x, y, n)).transposed().to_4x4(); M.translation = Vector(mitte)+Vector((0, 0, c)); e.matrix_world = M; print('Auflage', [round(float(v), 4) for v in r.x], len(Q), flush=True); return e
def s7(t):          # 200 left on the open palm, Ruth takes her coins
    studio(s=.30, mitte=(0, 0, .02), key=.85); zw, mi, lg = 1, t.wort('minus'), t.wort('Leihgebühr'); C = {1: (-10, -16, 2, 2), 2: (3, 2, 7, 5), 3: (0, 3, 8, 6), 4: (-3, 4, 9, 7), 5: (-7, 5, 11, 8)}
    H = hand_da('mann', (.120, -.030, -.018), (-1, .16, .03), (0, -.16, 1), C, '#e08a1c'); Hh = gruppe([H]); W0 = math.radians(-9); T = auflage(H, (-.040, -.014, 0), W0, .15, .080); G = []
    for i in range(2):                                                                        # two notes lie flat on the fingers and fan out
        o = schein(.05, .0006, 3+i); o.rotation_euler = (math.radians(-90), 0, 0); q = leer((.040, 0, .0010+.0016*i), eltern=T); o.parent = q; o.location = (-.045, 0, 0); G.append(q)
        a1 = W0+math.radians((-15, 12)[i]); key(q, 'rotation_euler', [(1, W0+i*.05), (zw+3, W0+i*.05), (zw+15, a1), (t.N, a1)], 'federnd', 2)
    M = []; F = Vector((-.030, .006, .0036)); R = .0165
    for i in range(4): m = muenze((R, .0150, .0158, .0145)[i], .0026, m=('messing', 'kupfer', 'stahl', 'messing')[i]); q = leer(F+Vector((.0008*(i % 2), -.0007*(i % 3), .0027*i)), (0, 0, i), T); m.parent = q; M.append(q)
    bpy.context.view_layer.update(); Z = T.matrix_world @ (F+Vector((0, 0, .0065))); S = {1: (0, 20, 20, 14), 2: (0, 40, 38, 22), 3: (4, 46, 42, 26), 4: (2, 56, 50, 32), 5: (0, 62, 54, 34)}
    N = hand_da('oma', Z+Vector((-.105, .035, .085)), (.74, -.16, -.62), (-.45, .10, -.88), S, '#c22f62', contacts={1: Z+Vector((-.004, R+.0075, 0)), 2: Z+Vector((.004, -R-.0070, 0)), 3: Z+Vector((-.012, -R-.0050, .001))}, wander=True, seed=5); Nh = gruppe([N]); g = mi+7
    weg = [(1, (-.24, .10, .16)), (mi-9, (-.24, .10, .16)), (g-3, (0, 0, .004)), (g, (0, 0, 0)), (g+3, (0, 0, .004)), (g+18, (-.22, .08, .15)), (t.N, (-.28, .10, .19))]; key(Nh, 'location', weg, 'weich')
    for f in range(g, t.N+1):                                                                 # from the touch on the coins travel with her hand
        bpy.context.scene.frame_set(f); d = T.matrix_world.to_3x3().inverted() @ Nh.location
        for i, q in enumerate(M): q.location = F+Vector((.0008*(i % 2), -.0007*(i % 3), .0027*i))+d; q.keyframe_insert('location', frame=f)
    for q in M: q.location = q.location; q.keyframe_insert('location', frame=g, index=-1) if 0 else None
    H2 = leer(name='halt'); [setattr(x, 'parent', H2) for x in (Hh, T)]; wackeln(H2, 'location', .0012, 1.4, 2)
    kam([(1, (.012, 0, .008), .31, 6, 50), (mi-6, (.004, 0, .012), .265, 0, 47), (t.N, (.0, 0, .014), .285, -6, 43)], 62)
def klar():
    """thin clear pane without refraction: see-through, with a rim reflection, throws no shadow"""
    if 'klar' in _M: return _M['klar']
    m = bpy.data.materials.new('klar'); m.use_nodes = True; nt = m.node_tree; o = next(q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'); a = nt.nodes.new('ShaderNodeBsdfTransparent'); a.inputs[0].default_value = (.93, .985, 1, 1); g = nt.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .03;  x = nt.nodes.new('ShaderNodeMixShader'); L = nt.links.new
    x.inputs[0].default_value = .07; L(a.outputs[0], x.inputs[1]); L(g.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0]); _M['klar'] = m; return m
def aktie(rad_=True):
    """invented share: heading, bicycle drawing, wave frame"""
    W, H = 1500, 1060; im = Image.new('RGB', (W, H), (252, 250, 242)); d = ImageDraw.Draw(im); T = (8, 150, 148); q = 40
    for k in range(3): d.rounded_rectangle([q+k*16, q+k*16, W-q-k*16, H-q-k*16], 34, outline=T if k != 1 else (150, 214, 210), width=6)
    f = font('m9', 150); b = d.textbbox((0, 0), 'AKTIE', font=f); d.text(((W-b[2]-b[0])/2, 84), 'AKTIE', font=f, fill=(20, 60, 80)); s = 590; X = lambda x: W/2+x*s; Z = lambda z: H-120-z*s
    if not rad_: return im
    L = lambda P, w, c: (d.line([(X(x), Z(z)) for x, z in P], fill=c, width=w, joint='curve'), [d.ellipse([X(x)-w/2, Z(z)-w/2, X(x)+w/2, Z(z)+w/2], fill=c) for x, z in (P[0], P[-1])])
    C = lambda x, z, r, w, c: d.ellipse([X(x)-r*s, Z(z)-r*s, X(x)+r*s, Z(z)+r*s], outline=c, width=w)
    for x in (HA[0], VA[0]):
        [L([(x, .35), (x+.3*math.cos(a), .35+.3*math.sin(a))], 2, (120, 130, 140)) for a in np.arange(0, TAU, TAU/20)]; C(x, .35, .345, 15, (226, 196, 140)); C(x, .35, .305, 4, (90, 100, 110)); d.arc([X(x)-.38*s, Z(.35)-.38*s, X(x)+.38*s, Z(.35)+.38*s], 170, 330, fill=T, width=11)
    sr = lambda z: TL[0]-.325*(z-TL[2]); bez = lambda P: [tuple(sum(math.comb(len(P)-1, i)*(1-u)**(len(P)-1-i)*u**i*A(p) for i, p in enumerate(P))) for u in np.linspace(0, 1, 24)]
    for P, w in ((bez([(sax(.82), .82), (.24, .55), (.05, .43), (sr(.475), .475)]), 11), (bez([(sax(.74), .74), (.2, .42), (.05, .3), (TL[0], TL[2])]), 12), ([(TL[0], TL[2]), (sr(.77), .77)], 12), ([(TL[0], TL[2]), (HA[0], HA[2]), (sr(.74), .74)], 8), ([(sax(.86), .86), (sax(.62), .62), (VA[0], VA[2])], 11)): L(P, w, T)
    G = (110, 120, 130); L([(sr(.77), .77), (sr(.93), .93)], 9, G); L([(sax(.86), .86), (sax(1.), 1.0)], 9, G); L([(sax(1.)+.07, 1.01), (.26, 1.05), (.10, 1.03)], 10, G); L([(-.42, .96), (-.32, .97), (-.17, .965)], 26, (143, 74, 30)); C(TL[0], TL[2], .088, 9, G); return im
def stempelbild():
    im = Image.new('RGB', (1500, 420), (252, 250, 242)); d = ImageDraw.Draw(im); c = (216, 22, 34); d.rounded_rectangle([14, 14, 1486, 406], 46, outline=c, width=26); f = font('m9', 200)
    while d.textlength('LEERVERKAUF', font=f) > 1340: f = font('m9', f.size-4)
    b = d.textbbox((0, 0), 'LEERVERKAUF', font=f); d.text(((1500-b[2]-b[0])/2, (420-b[3]-b[1])/2), 'LEERVERKAUF', font=f, fill=c); a = np.asarray(im, 'f4').copy(); import cv2; n = cv2.GaussianBlur(np.random.default_rng(3).normal(0, 1, a.shape[:2]).astype('f4'), (0, 0), 3); n /= n.std(); k = (n > 1.75)[..., None]; a = np.where(k, A((252, 250, 242)), a); return Image.fromarray(a.astype('u1'))
def blatt(w, h, im, name, dick=.0012):
    o = platte(runde(w, h, .006, 3), 0, dick, mat('blattkante', '#f4f1e6', .8), name); o.data.materials.append(bildmat(name, im, .7))
    for f in o.data.polygons: f.material_index = int(f.normal.y < -.5)
    return uvs(o, lambda x, y, z, n: (.5+x/w, .5+z/h))
def s8(t):          # the bicycle folds flat into shares, the price line falls, the stamp hits
    studio(s=.75, mitte=(0, 0, .62), key=.75); ak, he, le = t.wort('Aktien'), t.wort('heißt'), t.wort('Leerverkauf'); BW = .66; BH = BW*1060/1500; Zp = .60; N = leer((0, 0, Zp), (math.radians(-26), 0, 0), name='stapel'); im = aktie(); B = []
    for i in range(3): b = blatt(BW, BH, aktie(False), 'aktieleer'); q = leer((0, .016*(2-i), 0), eltern=N); b.parent = q; B.append(q)
    for i, q in enumerate(B): a = math.radians((7, -5, 0)[i]); key(q, 'scale', [(1, (.01,)*3), (ak-4+i*2, (.01,)*3), (ak+4+i*2, (1,)*3)], 'federnd'); key(q, 'rotation_euler', [(ak+4+i*2, (0, 0, 0)), (ak+12+i*2, (0, a, 0))], 'federnd'); zeigen_ab([q], ak-3+i*2)
    # the real bicycle becomes as flat as the drawing and sinks into it (same scale and place as in the picture)
    s = 590*BW/1500; f = ak+8; r = fahrrad(); W = r['wurzel']; D = leer((0, 0, 0)); W.parent = D; M1 = N.matrix_world.copy(); bpy.context.view_layer.update(); z0 = (-1060/2+120)/1500*BW; D.rotation_mode = 'XYZ'
    tief = N.matrix_world @ Vector((0, -.004, z0)); S0 = .80; nv = N.matrix_world.to_3x3() @ Vector((0, -1, 0)); key(D, 'location', [(1, (0, -.02, .20)), (ak-5, (0, -.03, .22)), (ak+2, tuple(tief+nv*.10+Vector((0, 0, -.02)))), (f, tuple(tief))]); key(D, 'scale', [(1, (S0, S0, S0)), (ak-5, (S0, S0, S0)), (ak+2, (.55, .02, .55)), (f, (s, .0012, s))]); key(D, 'rotation_euler', [(1, (0, 0, math.radians(-26))), (ak-6, (0, 0, math.radians(-12))), (ak+2, (math.radians(-26), 0, 0)), (f, (math.radians(-26), 0, 0))]); zeigen_ab([W], f+1, True); mitrad = blatt(BW, BH, im, 'aktie'); mitrad.parent = N; mitrad.location = (0, -.0004, 0); zeigen_ab([mitrad], f+1)
    P = [(-.36, 1.235), (-.27, 1.17), (-.21, 1.215), (-.12, 1.10), (-.05, 1.145), (.04, 1.02), (.10, 1.065), (.19, .945), (.23, .975), (.325, .885)]; blau = mat('kurs', '#ff1f2d', .25, lack=.8, leucht=.30)
    c = bpy.data.curves.new('kurs', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .0145; c.bevel_resolution = 6; c.use_fill_caps = True; sp = c.splines.new('POLY'); sp.points.add(len(P)-1); c.materials.append(blau)
    for q, (x, z) in zip(sp.points, P): q.co = (x, -.06, z, 1)
    o = bpy.data.objects.new('kurs', c); bpy.context.scene.collection.objects.link(o); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(A(P), axis=0), axis=1))]; L /= L[-1]; F0, F1 = he-3, le+6; key(o, 'data.bevel_factor_end', [(1, 0.), (F0, 0.), (F1, 1.)], 'linear'); K = dreh([(0, 0), (.040, 0), (.043, .004), (.004, .072), (0, .074)], blau, 40, 'spitze'); c.bevel_factor_mapping_end = 'SPLINE'
    for g in range(F0, t.N+1): u = min(1, (g-F0)/(F1-F0)); K.location = (np.interp(u, L, [p[0] for p in P]), -.06, np.interp(u, L, [p[1] for p in P])); i_ = min(len(P)-2, max(0, int(np.searchsorted(L, u))-1)); K.rotation_euler = (0, math.atan2(P[i_+1][0]-P[i_][0], P[i_+1][1]-P[i_][1]), 0); K.keyframe_insert('location', frame=g); K.keyframe_insert('rotation_euler', frame=g)
    zeigen_ab([K, o], F0); GR = [kugel(.0145, (x, -.06, z), blau, sub=3) for x, z in P[1:-1]]; [zeigen_ab([g], F0+math.ceil(l*(F1-F0))) for g, l in zip(GR, L[1:-1])]
    # stamp in the frame of the paper; local -y = towards the viewer
    A_ = leer((0, -.0022, -.045), (0, math.radians(-7), 0), N); st = blatt(.47, .1316, stempelbild(), 'stempel', .0004); st.parent = A_; zeigen_ab([A_], le+1)
    H = leer(eltern=A_); ho = M('holz', farbe='#c4833f'); q = [box((.50, .045, .155), (0, -.045, 0), ho, .010), box((.485, .022, .145), (0, -.012, 0), mat('stempelgummi', '#c9182a', .6), .004), dreh([(0, 0), (.030, 0), (.026, .02), (.017, .05), (.018, .075), (.034, .105), (.036, .125), (.026, .145), (0, .150)], ho, 48, loc=(0, -.066, 0))]; q[2].rotation_euler = (math.pi/2, 0, 0); an(H, q)
    key(H, 'location', [(1, (.1, -.95, .85)), (le-8, (.1, -.95, .85)), (le+1, (0, 0, 0)), (le+3, (0, 0, 0)), (le+11, (.25, -.75, .75)), (t.N, (.4, -1.2, 1.1))], 'rein'); zeigen_ab([H], le-9)
    for g in range(le+1, le+12): N.location = (0, 0, Zp-.012*math.exp(-(g-le-1)/3)*math.cos((g-le-1)*1.5)); N.keyframe_insert('location', frame=g)
    N.location = (0, 0, Zp); N.keyframe_insert('location', frame=1); N.keyframe_insert('location', frame=le)
    kam([(1, (0, 0, .76), .98, 14, 3), (he, (0, 0, .82), .86, 5, 4), (le+4, (0, 0, .80), .84, 0, 5), (t.N, (0, 0, .78), .78, -5, 5)], 60, hand=.4)
def s9(t):          # the price rises, his grin falls
    platz(); we, st = t.wort('wenn'), t.wort('steigt'); k, e, Mo = person(t, 'karim', -.17, .10, 8, 4); hoch = lambda q: haelt(q, 'R', (.12, 1))
    Mo.emotion(k, 'strahlt', 0, 1.4); Mo.look(k, (0, -3, 1.6), 0); Mo.look(k, (.20, -.05, 1.66), we+3, head=.35); Mo.emotion(k, 'geschockt', st-6, 1.25, blend=6); Mo.look(k, (.20, -.05, 1.85), st, head=.35)
    haltung(k, 0, hoch((-.27, -.24, 1.33)), 'haengt', chest=(0, 0, 0)); haltung(k, st+1, hoch((-.27, -.22, 1.25)), 'haengt', 10, chest=(-6, 0, 0)); F, E = faecher(5, 15); F.scale = (1.25,)*3; in_hand(F, k, 'R', 1, t.N, 1, (0, -4, 0), a=(.057, .016, 0))
    K = Klapptafel(4, 500); K.g.scale = (.70,)*3; K.zeige(st-9, 1100, 3, 0, ueber=(600, 800)); K.fertig(t.N); z = 1.50; key(K.g, 'location', [(1, (.165, .02, z)), (st-10, (.165, .02, z)), (st-6, (.165, .02, z+.05)), (st-2, (.165, .02, z+.10)), (st+3, (.165, .02, z+.18)), (t.N, (.165, .02, z+.21))], 'raus')
    for f in range(1, t.N+1): u = (1.2 if f < we else 2.2 if f < st-10 else 4.)*math.sin(f*2.1)*(1 if f < st+6 else math.exp(-(f-st-6)/5)); K.g.rotation_euler = (0, math.radians(u), math.radians(-6)); K.g.keyframe_insert('rotation_euler', frame=f)
    kam([(1, (-.02, 0, 1.40), .88, 6, 1), (we+6, (-.02, 0, 1.41), .86, 4, 1), (t.N, (-.01, 0, 1.47), .80, -2, -1)], 60)
def s10(t):         # normal purchase: the column of money runs empty, then there is a floor
    studio(s=.55, mitte=(0, 0, .35), key=.85); ve, ho = t.wort('verliert'), t.wort('höchstens'); r = fahrrad((.30, .60), 40, einschlag=8); r['wurzel'].scale = (.62,)*3; W, D, HH = .190, .125, .62
    box((.62, .46, .075), (0, .04, -.0375), mat('sockelweiss', '#ffffff', .35, lack=.5), .014); bl = box((W+.05, D+.05, .030), (0, 0, .015), mat('platte', '#f2f5f7', .3, lack=.6), .008); gl = klar()
    for sx, sy, a, b in ((0, -1, W, .003), (0, 1, W, .003), (-1, 0, .003, D), (1, 0, .003, D)): o = box((a, b, HH), (sx*W/2, sy*D/2, .03+HH/2), gl, 0); o.visible_shadow = False
    for sx in (-1, 1):
        for sy in (-1, 1): box((.010, .010, HH+.004), (sx*W/2, sy*D/2, .03+HH/2), chrom(), .003)
    for z in (.03+HH,): [box((W+.016, .012, .012), (0, s*D/2, z), chrom(), .004) for s in (-1, 1)]; [box((.012, D+.016, .012), (s*W/2, 0, z), chrom(), .004) for s in (-1, 1)]
    n = 58; g = random.Random(4); z0 = .0325; dz = .0092; ende = ho-2; f0 = 2                    # notes leave from the top, faster and faster
    for i in range(n):
        o = schein(.05, .0022, i % 7, w=.140*1.12, h=.075*1.25); o.rotation_euler = (math.radians(-90), 0, 0); q = leer((g.uniform(-.004, .004), g.uniform(-.003, .003), z0+dz*i), (0, 0, math.radians(g.uniform(-3, 3)))); o.parent = q; u = (n-1-i)/(n-1); F = f0+(ende-f0)*(u**.62 if u < 1 else 1); p = q.location.copy(); a = g.uniform(0, TAU); f = F; top = Vector((p.x, p.y, max(p.z, .03+HH)+.08))
        K = [(1, p), (f, p), (f+2+2.2*u, top), (f+9+3*u, top+Vector((.55*math.cos(a), -.28-.2*abs(math.sin(a)), .10+g.uniform(0, .28)))), (f+17+3*u, top+Vector((1.25*math.cos(a), -.55, -.10+g.uniform(0, .5))))]; key(q, 'location', K, 'linear'); e = q.rotation_euler.copy(); key(q, 'rotation_euler', [(1, tuple(e)), (f+2+2.2*u, tuple(e)), (f+18, (g.uniform(-4, 4), g.uniform(-4, 4), g.uniform(-3, 3)))], 'linear')
    bl.data.materials[0] = m = mat('platte2', '#ffffff', .3, lack=.6, leucht=.01); em = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    for f, v in ((1, 0.), (ho, 0.), (ho+3, 2.4), (ho+11, .5), (ho+17, 1.5), (t.N, .7)): em.default_value = v; em.keyframe_insert('default_value', frame=f)
    ar = pfeil((-.185, -.03, .26), (-.185, -.03, 0), .026, mat('rotpfeil', '#ff1f2d', .25, lack=.7, leucht=.25), 2.4)     # red arrow follows the level and cannot get through the floor
    for f in range(1, t.N+1):
        u = ((f-f0)/(ende-f0)) if f < ende else 1; h = z0+dz*n*(1-max(0, u)**(1/.62)); h = h if f < ho else .002
        for a, b, w in ((ho, 13, .055), (ho+13, 11, .030), (t.wort('Einsatz')+2, 14, .060)):
            if a <= f < a+b: h = .002+4*w*((f-a)/b)*(1-(f-a)/b)
        ar.location.z = h+.26; ar.keyframe_insert('location', frame=f)
    kam([(1, (-.02, 0, .55), .54, 12, 13), (ve, (-.03, 0, .40), .50, 5, 12), (ho+3, (-.035, 0, .125), .46, 0, 14), (ho+6, (-.035, 0, .145), .46, 0, 14), (t.N, (-.03, 0, .150), .43, -7, 16)], 58, hand=.4)
def s11(t):         # he has to give it back, but it stands behind the rope and gets dearer
    platz(None); zu, eg, te = t.wort('zurückgeben'), t.wort('egal'), t.wort('teuer'); H = .13; r = fahrrad((.50, .56), -132, einschlag=6); r['wurzel'].location.z = H
    dreh([(0, 0), (.74, 0), (.75, .012), (.75, .055), (.70, .062), (.70, H-.010), (.69, H), (0, H)], mat('podest', '#ffffff', .3, lack=.6), 128, loc=(.50, .56, 0)); dreh([(.703, .070), (.7085, .073), (.7085, .083), (.703, .086)], 'messing', 128, loc=(.50, .56, 0))
    rot = mat('samt', '#c4122a', .75, relief=.5, korn=160); X = (-.17, .92); Y = -.16; ZP = .98
    for x in X: dreh([(0, 0), (.13, 0), (.13, .012), (.105, .024), (.028, .034), (.017, .05), (.017, ZP-.05), (.026, ZP-.045), (.026, ZP-.01), (.014, ZP), (.014, ZP+.012), (.030, ZP+.030), (.030, ZP+.05), (.017, ZP+.066), (0, ZP+.070)], 'messing', 48, loc=(x, Y, 0))
    n = 17; form = lambda g: mesh(schlauch([(X[0]+(X[1]-X[0])*i/(n-1), Y-.012, ZP-.03-g*(1-((2*i/(n-1))-1)**2)) for i in range(n)], .0190, rot)); S = form(.34); T_ = form(.012); S.shape_key_add(name='b'); kb = S.shape_key_add(name='straff'); co = np.empty(len(T_.data.vertices)*3, 'f4'); T_.data.vertices.foreach_get('co', co); kb.data.foreach_set('co', co); bpy.data.objects.remove(T_); S.data.polygons.foreach_set('use_smooth', [True]*len(S.data.polygons))
    for f, v in ((1, 0), (zu-1, .04), (zu+4, 1.05), (zu+7, .82), (zu+11, .98), (zu+15, .90), (t.N, .93)): kb.value = v; kb.keyframe_insert('value', frame=f)
    k, e, Mo = person(t, 'karim', -.40, .22, 26, 4); hoch = lambda q: haelt(q, 'R', (.12, 1)); lang = lambda p, f: arm(p, (.95, -.15, .12), (.10, -.35, -1), (.3, .6, -.8), f); R0 = hoch((-.47, -.10, 1.31))
    Mo.emotion(k, 'besorgt', 0, 1.1); Mo.look(k, (.25, -.2, 1.1), 0, head=.3); Mo.emotion(k, 'geschockt', zu+2, 1.); Mo.look(k, (.27, -.3, 1.68), eg-4, head=.3); Mo.emotion(k, 'aengstlich', eg, 1.3); Mo.emotion(k, 'traurig', te+4, 1.5); Mo.look(k, (0, -3, 1.6), te+6)
    haltung(k, 0, R0, lang((-.04, .10, 1.10), OFFEN), chest=(4, 0, 0)); haltung(k, zu-9, R0, lang((.13, .20, 1.19), OFFEN), 10, chest=(12, 0, 8)); haltung(k, zu+3, R0, lang((-.06, .02, 1.26), OFFEN), 6, chest=(-5, 0, -4)); haltung(k, te-3, hoch((-.46, -.12, 1.27)), arm((.02, -.06, 1.12), (.55, -.80, .20), (-.1, .1, 1), (.6, .5, -1), OFFEN), 8, chest=(-2, 0, 0), head=(0, 6, 0))
    F, E = faecher(2, 26); F.scale = (1.25,)*3; in_hand(F, k, 'R', 1, t.N, 1, (0, -4, 0), a=(.057, .016, 0)); K = Klapptafel(4, 2000); K.g.scale = (.88,)*3; K.zeige(te-2, 5000, 3, 0, ueber=(3000, 4000)); K.fertig(t.N); z = 1.63
    key(K.g, 'location', [(1, (.27, .02, z)), (te-3, (.27, .02, z+.02)), (te+2, (.27, .02, z+.07)), (te+6, (.27, .02, z+.10)), (te+10, (.27, .02, z+.13)), (t.N, (.27, .02, z+.13))], 'raus')
    for f in range(1, t.N+1): u = 1.6*math.sin(f*.33)+sum(4*math.exp(-(f-q)/4)*math.sin((f-q)*1.6) for q in (te, te+3, te+7) if f >= q); K.g.rotation_euler = (0, math.radians(u), math.radians(-5)); K.g.keyframe_insert('rotation_euler', frame=f)
    kam([(1, (.03, 0, 1.12), 1.28, -10, -1), (zu, (.05, 0, 1.14), 1.20, -4, -1), (eg, (.0, 0, 1.24), 1.16, 0, -1), (t.N, (-.03, 0, 1.33), 1.12, 4, -2)], 58)
def wolke(p, g, seed):
    q = random.Random(seed); m = mat('wolke', '#ffffff', .9, leucht=.25); O = [kugel(q.uniform(.16, .27)*(1-.35*abs(i-3)/3), ((i-3)*.17, q.uniform(-.06, .06), q.uniform(-.03, .10)), m, (1, .8, .85), 4) for i in range(7)]+[kugel(.17, ((i-1)*.2, 0, .17), m, sub=4) for i in range(3)]; e = leer(p, name='wolke'); an(e, O); e.scale = (g,)*3; return e
def s12(t):         # the sign shoots out of the picture, no ceiling in sight
    studio(s=1.2, mitte=(0, 0, 1.6), key=.8, oben='#1b7fd6', unten='#a9e0fa'); ob = t.wort('oben'); k, e, Mo = person(t, 'karim', -.02, .0, 180, 4, licht_=0); haltung(k, 0, 'haengt', 'haengt', chest=(-7, 0, 0)); haltung(k, ob, arm((-.20, .22, 1.52), (.1, .5, .9), (.3, -.9, .2), (-.8, -.1, -.6), OFFEN), arm((.17, .22, 1.52), (-.1, .5, .9), (-.3, -.9, .2), (.8, -.1, -.6), OFFEN), 9, chest=(-12, 0, 0)); Mo.look(k, (0, 1.5, 2.6), 0, head=.9); Mo.look(k, (0, 1.2, 8), ob+1, head=1.)
    gr = t.wort('Grenze'); K = Klapptafel(4, 5000); K.g.scale = (1.15,)*3; werte = [5300+200*i for i in range(23)]+[9900]; K.zeige(ob-3, werte[-1], 2, 0, ueber=werte[:-1]); K.fertig(t.N)
    # camera height u: races after the sign; the sign runs ahead, is caught up with, and is gone for good on "Grenze"
    v = [0]; [v.append(v[-1]+.30*ez((f-ob-1)/12)) for f in range(1, t.N+1)]; mitte = lambda f: 1.94+v[f]+.55*ez((f-ob)/10); zs = lambda f: 2.12-.05*ez((f-1)/(ob-1)) if f < ob else mitte(f)+.13+.72*ez((f-ob)/7)-.62*ez((f-ob-7)/12)+.06*math.sin((f-ob)*.6)*ez((f-ob-7)/8)-.10*ez((f-gr+6)/5)+(.055*(f-gr)**2 if f > gr else 0)
    for f in range(1, t.N+1): K.g.location = (0, .55, zs(f)); K.g.keyframe_insert('location', frame=f); K.g.rotation_euler = (0, math.radians((2.0*math.sin(f*2.) if f < ob else 3.5*math.sin(f*.9))), 0); K.g.keyframe_insert('rotation_euler', frame=f)
    for i, (x, y, z, g) in enumerate(((-.62, .9, 4.4, .9), (.66, 1.5, 5.6, 1.1), (-.60, 1.1, 6.9, .8), (.62, 1.2, 8.2, 1.2), (-.66, 1.3, 9.6, 1.1), (.55, 1.0, 10.9, .9), (-.5, 1.4, 12.1, 1.2), (.7, 1., 13.4, 1.2), (-.6, .8, 14.8, 1.2))): wolke((x, y, z), g, i)
    c = kamera([(1, (.10, -3.3, 1.62), (0, .4, 1.90)), (t.N, (.10, -3.3, 1.62), (0, .4, 1.90))], 50, hand=0); z = c.constraints[0].target
    for o in (c, z): o.animation_data_clear()
    for f in range(1, t.N+1): u = 1.92+v[f]; c.location = (.10+.12*math.sin(f*.09), -3.3, u-.36+.2*ez((f-ob)/12)); z.location = (0, .4, mitte(f)); c.keyframe_insert('location', frame=f); z.keyframe_insert('location', frame=f)
def s13(t):         # today it is a collector's piece
    platz(); r = fahrrad(); he, sa_ = t.wort('heute'), t.wort('Sammlerstück'); au = t.wort('ausgerechnet'); p = pappschild('500 €', '50.000 €', w=.34, h=.20); p.location = (.335, -.052, 1.036); f1 = he-1
    for f in range(1, t.N+1): u = ez((f-f1)/8); a = 180*u+(28*math.exp(-(f-f1-8)/7)*math.sin((f-f1-8)*.7) if f > f1+8 else 0); q = 4*math.sin(f*.36)*(1-u)+7*u*math.exp(-max(0, f-f1-8)/22)*math.cos((f-f1)*.42)+3.*u*math.sin(f*.40); p.rotation_euler = (0, math.radians(q), math.radians(a)); p.keyframe_insert('rotation_euler', frame=f); vor = .16*ez((f-f1+4)/5)*math.exp(-max(0, f-f1-8)/8); p.location.y = -.052-vor; p.keyframe_insert('location', frame=f)  # swings forward, clear of the lamp
    s = schleife(); s.scale = (1.25,)*3; s.location = (.335, -.030, 1.062); pendeln(s, t.N, 2.5, .3, 300)
    k, e, Mo = karim_am_rad(t, licht_=.5); ru, e2, _ = person(t, 'ruth', .47, .50, -12, 2, licht_=.32); L = am_griff(r['griffL']); R = am_sattel()
    Mo.emotion(k, 'verlegen', 0, 1.2); Mo.look(k, ru, 0, head=.3); Mo.emotion(k, 'besorgt', he-8, 1.1); Mo.look(k, (.33, -.06, .95), he-2, head=.6); Mo.emotion(k, 'geschockt', he+7, 1.35); Mo.look(k, (0, -3, 1.55), sa_+8, head=.6); Mo.emotion(k, 'aengstlich', sa_+14, 1.5)
    Mo.emotion(ru, 'ueberheblich', 0, 1.); Mo.look(ru, k, 0, head=.25); Mo.emotion(ru, 'strahlt', he+4, 1.4); Mo.look(ru, (.33, -.06, 1.0), he-3, head=.35); Mo.look(ru, (.2, -3, 1.45), sa_+14, head=.7)
    haltung(k, 0, R, L, chest=(9, 0, 0)); haltung(k, he+6, R, L, 8, chest=(15, 0, 0)); haltung(k, sa_+10, R, L, 10, chest=(6, 0, 0))
    will = lambda z: arm((.27, .06, 1.27+z), (-.62, -.75, .10), (-.05, .10, 1), (-.5, .5, -1), OFFEN); haltung(ru, 0, will(0), 'haengt', chest=(4, 0, 0))
    for i, f in enumerate((au+2, au+9, au+16, au+23)): haltung(ru, f, will(.035 if i % 2 == 0 else -.01), 'haengt', 5, chest=(4, 0, 0))
    b = sa_+3; gl = Vector((.375, -.105, 1.135)); kl = lambda z: arm(gl+Vector((.045, .055, .012+z)), (-.62, -.62, -.42), (-.25, .10, -1), (-.45, .2, -1), dict(curl=(26, 60, 66, 70), thumb=(10, 14, 16), thumb_in=20, joints=(.9, 1.2, .8), spread=0)); haltung(ru, b-13, kl(.05), 'haengt', 9, chest=(11, 0, 5)); haltung(ru, b-3, kl(.006), 'haengt', 3, chest=(11, 0, 5)); haltung(ru, b+2, kl(.045), 'haengt', 4, chest=(11, 0, 5)); klingeln(r, b)
    kam([(1, (.19, 0, 1.13), 1.02, 2, 2), (he-14, (.18, 0, 1.11), .97, 5, 2), (he+5, (.18, 0, 1.07), .83, 8, 3), (sa_+8, (.14, 0, 1.06), .88, 8, 3), (t.N, KA, BR, 8, 3)], 58)
