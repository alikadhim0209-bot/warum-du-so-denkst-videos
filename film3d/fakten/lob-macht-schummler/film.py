"""Lob macht Schummler: Emil (10) alone with one face-down card, father Jonas behind the door, a wall of screens, and a card that knew it all along.
One room (lib/set_wohnung.py): Emil sits at the table with his back to the hall door, so his face, the card and the door are always in one picture. Metres.
techniques (AUFTRAG list): s1 s3 s10 s15: 4, 5, 12 | s2: 4, 5 | s4 s5 s9: 4, 5, 12 | s6 s7: 4, 5 | s8: 4 | s11 s12 s13: 7, 13 | s14: 4, 5
extra commands: python3 fakten/lob-macht-schummler/film.py zeiten | schirme | pruef <shot> <frame ..> | schnitt"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kern import *
import kern, math, random, json
import numpy as np
SLUG = 'lob-macht-schummler'; DIR = os.path.dirname(os.path.abspath(__file__)); CW = f'{kern.ROOT}/cache/fakten/{SLUG}'; TEX = CW+'/_tex'; os.makedirs(TEX, exist_ok=True); UNSCHAERFE = 0
if not os.path.exists(DIR+'/timing.json') or 'FPS' in vars(kern): kern.FPS = FPS = 30
TOP = .751; EX, EY = 2.40, -.02                    # table top, Emil's seat point (faces -X, the door is behind him)
CB, CH = .150, .104                                 # cards, landscape
HX = 1.905                                          # edge of the card on Emil's side (hinge when it is turned up)
def V(*a):
    from mathutils import Vector; return Vector(a if len(a) > 1 else a[0])
def st(a, b, x): u = min(1, max(0, (x-a)/(b-a))); return u*u*u*(u*(6*u-15)+10)
_ein0 = getattr(kern, '_ein0', kern.einstellen); kern._ein0 = _ein0
def einstellen(res=.7, spp=6, blur=0):
    """kern.einstellen, but 5-7 samples, short light paths and no subsurface (compared side by side: no visible difference, half the time); far furniture that no camera of the shot sees is left out"""
    import bpy; _ein0(res, spp, blur); s = bpy.context.scene; c = s.cycles; c.samples = 7 if s.get('nah') else 5; c.max_bounces = 3; c.diffuse_bounces = c.glossy_bounces = 1; c.transmission_bounces = 2; c.transparent_max_bounces = 5
    for m in bpy.data.materials:
        for n in (m.node_tree.nodes if m.node_tree else ()):
            if n.type == 'BSDF_PRINCIPLED': q = n.inputs['Subsurface Weight']; [m.node_tree.links.remove(l) for l in list(q.links)]; q.default_value = 0
    if s.camera and s.get('nah'):
        for o in s.objects:
            if o.type == 'MESH' and not o.parent and not o.name.startswith(('wand', 'boden', 'decke', 'vorhaenge', 'karte', 'stapel', 'schatten')) and (o.matrix_world.translation.x < .8 or o.matrix_world.translation.y > 2.3): o.hide_render = True
kern.einstellen = einstellen
# ================================================================= pictures
def kartenbild(art):
    """'rueck' | a number | 'papa' (the note)"""
    p = f'{TEX}/karte_{art}.png'
    if os.path.exists(p): return p
    import props_gfx as G; from PIL import Image, ImageDraw, ImageFilter; W_, H_ = 1500, 1040; g = np.random.default_rng(5)
    if art == 'rueck':
        im = Image.new('RGB', (W_, H_), (246, 242, 230)); d = ImageDraw.Draw(im); d.rounded_rectangle((46, 46, W_-46, H_-46), 46, fill=(38, 84, 158))
        for i in range(-12, 28): d.line((i*86, 60, i*86+980, H_-60), fill=(108, 156, 216), width=9); d.line((i*86+980, 60, i*86, H_-60), fill=(108, 156, 216), width=9)
        d.rounded_rectangle((46, 46, W_-46, H_-46), 46, outline=(246, 242, 230), width=12); d.rectangle((0, 0, W_, 45), fill=(246, 242, 230)); d.rectangle((0, H_-45, W_, H_), fill=(246, 242, 230)); d.rectangle((0, 0, 45, H_), fill=(246, 242, 230)); d.rectangle((W_-45, 0, W_, H_), fill=(246, 242, 230)); d.rounded_rectangle((74, 74, W_-74, H_-74), 34, outline=(246, 242, 230), width=8)
    else:
        im = Image.new('RGB', (W_, H_), (250, 246, 234)); d = ImageDraw.Draw(im)
        if art == 'papa':                            # felt pen, large capitals, the left edge stays free for Emil's fingers
            lay = Image.new('L', (W_, H_), 0); e = ImageDraw.Draw(lay)
            for tx, x, y, s in (('HAB ICH MIR', 372, 0, 250), ('GEDACHT.', 372, 262, 300), ('PAPA.', 560, 580, 300)):
                f = G.fit(tx, 'druck', s*1.25, 1010); X = x
                for c in tx: b = Image.new('L', (420, 480), 0); ImageDraw.Draw(b).text((60, 40), c, font=f, fill=255, stroke_width=11, stroke_fill=255); b = b.rotate(g.normal(0, 1.6), Image.BICUBIC, center=(150, 220)); lay.paste(255, (int(X-60), int(y-40+g.normal(0, 7))), b); X += f.getlength(c)+5
            a = np.asarray(lay.filter(ImageFilter.GaussianBlur(1.6))).astype('f4')/255; a *= .95+.05*G.fbm(H_, W_, 60, 3).clip(-1, 1); q = np.asarray(im).astype('f4'); q = q*(1-a[..., None])+np.array((16, 26, 74), 'f4')*a[..., None]; im = Image.fromarray(q.clip(0, 255).astype('u1'))
        else:
            d.rounded_rectangle((60, 60, W_-60, H_-60), 50, outline=(200, 60, 44), width=16); f = G.F('druck', 900); d.text((W_/2, H_/2-10), str(art), font=f, anchor='mm', fill=(200, 48, 36), stroke_width=20, stroke_fill=(200, 48, 36))
    q = np.asarray(im).astype('f4'); q += g.normal(0, 2.2, q.shape[:2])[..., None]+G.fbm(H_, W_, 200, 4)[..., None]*2.5; Image.fromarray(q.clip(0, 255).astype('u1')).save(p); return p
def bildmat(name, pfad, leucht=0., rau=.62, farbe=None, misch=0.):
    import bpy
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(pfad, check_existing=True); out = t.outputs[0]
    if farbe: x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MIX'; x.inputs[0].default_value = misch; nt.links.new(out, x.inputs[6]); x.inputs[7].default_value = (*rgb(farbe), 1); out = x.outputs[2]
    p.inputs['Roughness'].default_value = rau
    if leucht: p.inputs['Base Color'].default_value = (.01, .01, .01, 1); nt.links.new(out, p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = leucht
    else: nt.links.new(out, p.inputs['Base Color'])
    kern._M[name] = m; return m
def karte(art='rueck', name='karte'):
    """cardboard, face = local -Y, x to the right, z up, origin = middle of the lower edge (the frame griffe.py uses for sheets)"""
    import bpy, bmesh; r = .008; P = []
    for cx, cz, a0 in ((CB/2-r, r, -90), (CB/2-r, CH-r, 0), (-CB/2+r, CH-r, 90), (-CB/2+r, r, 180)): P += [(cx+r*math.cos(math.radians(a0+i*15)), cz+r*math.sin(math.radians(a0+i*15))) for i in range(7)]
    n = len(P); d = .0007; v = [(x, -d, z) for x, z in P]+[(x, d, z) for x, z in P]; o = kern._mesh(name, v, [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)], None, False); me = o.data
    for m in (bildmat('k_'+str(art), kartenbild(art)), bildmat('k_rueck', kartenbild('rueck')), mat('kartenrand', '#efe9d8', .8)): me.materials.append(m)
    u = me.uv_layers.new(name='UVMap')
    for f in me.polygons:
        f.material_index = 0 if f.normal.y < -.5 else 1 if f.normal.y > .5 else 2
        for l in f.loop_indices: q = me.vertices[me.loops[l].vertex_index].co; u.data[l].uv = (q.x/CB+.5, q.z/CH)
    return o
def klapp(phi, y=EY, x=HX, z=TOP+.0009):
    """world matrix of a card whose hinge edge lies on the table on Emil's side: phi 0 = face down, 90 upright with its face to the camera (-X), 180 face up"""
    from mathutils import Matrix; return Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(-90), 4, 'Z') @ Matrix.Rotation(math.radians(90-phi), 4, 'X')
def setze(o, W_): o.rotation_mode = 'QUATERNION'; a, q, s = W_.decompose(); o.location = a; o.rotation_quaternion = q; o.scale = s
def verdeckt(y=EY, x=HX, dreh=0., name='karte', art='rueck'):
    from mathutils import Matrix; o = karte(art, name); W_ = klapp(0, y, x); c = W_ @ V(0, 0, CH/2); setze(o, Matrix.Translation(c) @ Matrix.Rotation(math.radians(dreh), 4, 'Z') @ Matrix.Translation(-c) @ W_); return o
def stapel(x=1.62, y=-.40, n=14):
    from mathutils import Matrix; g = random.Random(4)
    for i in range(n): o = verdeckt(y+g.uniform(-.0012, .0012), x+g.uniform(-.0012, .0012), 78+g.uniform(-1.2, 1.2), 'stapel'); o.location.z += i*.00155
# ================================================================= the room
WEG = ('tisch_', 'i_light.pendant', 'kabel')
def zimmer(tuer=((1, 0),), licht='mittag', uhrzeit=None):
    """tuer = [(frame, opening angle)], uhrzeit = fn(frame) -> minutes for a moving clock"""
    import bpy, inspect, innen, set_wohnung as W; from innen import F; from world import MB; D0 = innen.door; fr = innen.framed; rahmen = {}
    def door(b, M_, w, h, mat_, leaf_mat=None, ang=0., hinge=-1, th=.30, **k):
        f = M_[mat_]
        for s in (-1, 1): b.box((s*(w/2+.035), -.012, h/2), (.09, .024, h), f, bevel=.003); b.box((s*(w/2-.012), th/2, (h-.024)/2), (.024, th-.002, h-.024), f, bevel=.001)
        b.box((0, -.0125, h+.045), (w+.18, .027, .092), f, bevel=.005); b.box((0, th/2, h-.012), (w-.001, th-.002, .024), f, bevel=.001); rahmen.update(M=M_, w=w, h=h, mat=mat_, hinge=hinge, th=th)
    ur = {}
    def uhr(b, M_, x, z, r=.15):
        src = inspect.getsource(uhr0).split('\n'); src = [q for q in src if not q.strip().startswith('for a, l, w')]; ns = dict(vars(W)); exec('\n'.join(src), ns); ns['uhr'](b, M_, x, z, r); ur.update(M=M_, r=r)
    uhr0 = getattr(W, '_uhr0', W.uhr); W._uhr0 = uhr0; W.door = door; W.uhr = uhr; W.framed = lambda b, M_, x, *a, **k: None if abs(x-3.38) < .001 else fr(b, M_, x, *a, **k); S = W.build('tag'); col = S['col']; W.door = D0; W.framed = fr
    for o in list(col.objects):
        if o.name.startswith(WEG): bpy.data.objects.remove(o)
    for o in col.objects:
        if o.name.startswith('stuhl_b'): o.matrix_world = V_T(.03, EY+.35, 0) @ o.matrix_world
        if o.name.startswith('stuhl_a'): o.matrix_world = V_T(0, .12, 0) @ o.matrix_world
    b = MB(6); D0(b, rahmen['M'], rahmen['w'], rahmen['h'], rahmen['mat'], ang=0., hinge=rahmen['hinge'], th=rahmen['th'], frame=False); X = W.RIGHT @ F((W.DOOR[0]+W.DOOR[1])/2, 0); blatt = b.obj('tuerblatt', col, X); an = X @ V(rahmen['hinge']*(rahmen['w']/2-.026), .03, 0); G = gruppe([blatt], an, 'angel'); s = -rahmen['hinge']
    key(G, 'rotation_euler', [(f, (0, 0, math.radians(s*a))) for f, a in tuer]); S['tuer'] = G
    c = W.RIGHT @ V(2.72, -.026, 1.92); r = ur['r']; H = []
    for L, w in ((r*.5, .008), (r*.74, .0055)): o = box((.002, w, L), (0, 0, L*.42), ur['M']['schwarz'], .0004, 'zeiger'); o.data.transform(V_T(0, 0, L*.42)); o.location = c-V(.001*len(H), 0, 0); H.append(o)
    m0 = 15*60+17
    if uhrzeit: 
        for f in range(1, 200): m = m0+uhrzeit(f); H[0].rotation_euler.x = math.radians(m/2); H[1].rotation_euler.x = math.radians(m*6); [q.keyframe_insert('rotation_euler', frame=f) for q in H]
    else: H[0].rotation_euler.x = math.radians(m0/2); H[1].rotation_euler.x = math.radians(m0*6)
    vs = bpy.context.scene.view_settings; vs.exposure = S['exposure']+.30
    if licht == 'nachmittag':                        # rewound afternoon: the sun is lower and warmer
        for l in bpy.data.lights:
            if l.type == 'SUN': l.color = (1., .74, .46); l.energy *= 1.25
            elif l.type == 'AREA': l.color = (1., .90, .76)
    return S
def nur_nah(): import bpy; bpy.context.scene['nah'] = 1
def V_T(x, y, z): from mathutils import Matrix; return Matrix.Translation((x, y, z))
def schatten(paare, ort=(3.488, .62, 1.30), gr=.46):
    """his own shadow on the wall behind him, growing, with a crown. paare = [(frame, size, darkness, crown shift, crown tilt)]"""
    import bpy; from PIL import Image, ImageDraw, ImageFilter
    def tex(n):
        p = f'{TEX}/schatten_{n}.png'
        if not os.path.exists(p):
            im = Image.new('L', (800, 800), 0); d = ImageDraw.Draw(im)
            if n == 'kopf': d.ellipse((245, 170, 555, 560), fill=255); d.rounded_rectangle((330, 500, 470, 660), 30, fill=255); d.rounded_rectangle((120, 625, 680, 1000), 130, fill=255); d.ellipse((222, 330, 270, 430), fill=255); d.ellipse((530, 330, 578, 430), fill=255)
            else: d.polygon([(200, 560), (165, 300), (290, 430), (400, 235), (510, 430), (635, 300), (600, 560)], fill=255); [d.ellipse((x-26, y-26, x+26, y+26), fill=255) for x, y in ((165, 292), (400, 226), (635, 292))]
            im.filter(ImageFilter.GaussianBlur(9)).save(p)
        return p
    O = []
    for n, dx in (('kopf', 0), ('krone', -.004)):
        m = bpy.data.materials.new('sch_'+n); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; t = N('ShaderNodeTexImage'); t.image = bpy.data.images.load(tex(n)); t.image.colorspace_settings.name = 'Non-Color'; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; va = N('ShaderNodeValue'); va.name = 'da'; tr = N('ShaderNodeBsdfTransparent'); di = N('ShaderNodeBsdfDiffuse'); di.inputs[0].default_value = (.035, .028, .03, 1); mx = N('ShaderNodeMixShader'); out = N('ShaderNodeOutputMaterial'); L(t.outputs[0], mu.inputs[0]); L(va.outputs[0], mu.inputs[1]); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(di.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
        h = gr/2; o = kern._mesh('schatten_'+n, [(0, h, -h), (0, -h, -h), (0, -h, h), (0, h, h)], [(0, 1, 2, 3)], m, False); u = o.data.uv_layers.new(name='UVMap'); [setattr(u.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; o.visible_shadow = False; O.append(o)
        for f, g, dk, sh, ti in paare:
            q = V(ort)+V(dx, 0, 0); o.scale = (1, g, g) if n == 'kopf' else (1, g*.62, g*.62); o.location = q if n == 'kopf' else q+V(0, -sh, (.150-abs(sh)*.55)*g*gr/.46); o.rotation_euler = (0, 0, 0) if n == 'kopf' else (math.radians(-ti), 0, 0); va.outputs[0].default_value = dk
            [o.keyframe_insert(k, frame=f) for k in ('scale', 'location', 'rotation_euler')]; va.outputs[0].keyframe_insert('default_value', frame=f)
    return O
# ================================================================= people
import motion as Mo, _poses
Mo.GRIFF_NEU = True; Mo.FPS = 30
_E = _poses._e
_poses.EMO.update(lauert=_E(up=(.10, .30), inn=(.45, .25), wide=.30, cp=.22, puller=.10, _keep=.1, _brow=.2, _blink=.7), zu=_E(clo=1., inn=.3, cp=.3, _keep=.1), leer=_E(up=(.30, .15), inn=(.7, .55), wide=.12, depr=.20, pa=.12, _keep=.05, _brow=.2), starr=_E(up=.75, inn=.60, wide=1., op=.12, pa=.35, _keep=0, _brow=0, _blink=.25))
for n in ('lauert', 'zu', 'leer', 'starr'): _poses.EMO_BODY[n] = (0,)*12
FLACH = _poses._h((10, 12, 14, 18), (4, 6, 8), 2, (1, 1.1, .8), 3); KRUMM = _poses._h((30, 32, 34, 36), (8, 12, 14), 8, (1, 1.15, .8), 2); MITTEL = _poses._h((20, 22, 24, 27), (6, 9, 10), 5, (1, 1.1, .8), 2.5)
def arm(x, y, z=.034, form=MITTEL, d=(-.18, -.97, -.10), palm=(-.06, 0, -1), pole=(.9, .5, -.25)): return dict(space='table', at=(x, y, z), dir=d, palm=palm, pole=pole, still=1, **form)

def HT(x=.105, y=-.335): return dict(arm_R=arm(x, y, form=FLACH, d=(-.45, -.88, -.08)), arm_L=arm(x+.012, y+.012, form=FLACH, d=(-.55, -.82, -.08)))
def person(wer, outfit, ort, dreh, sitz=None, seed=1, N=100):
    import actors, set_wohnung as W; h = actors.actor(wer, outfit, pose='sitzt' if sitz else 'steht', seed=seed, detail='mid'); actors.place(h, (*ort, sitz or 0, dreh, 'sit' if sitz else 'stand')); Mo.idle(h, 0, N+2, seed=seed); return h
def kopfhaut(h):
    """the skin under the hair takes the hair colour, so that no light spot shines through where the hair parts"""
    import bpy; from scipy.spatial import cKDTree; b = h.body; K = [o for o in bpy.data.objects if o.type == 'CURVES' and len(o.data.curves) > 3000]
    k = max(K, key=lambda o: len(o.data.curves)); P = np.empty(len(k.data.points)*3, 'f4'); k.data.attributes['position'].data.foreach_get('vector', P); off = np.empty(len(k.data.curves)+1, 'i4'); k.data.curve_offset_data.foreach_get('value', off); R = P.reshape(-1, 3)[off[:-1]]
    V_ = np.empty(len(b.data.vertices)*3, 'f4'); b.data.vertices.foreach_get('co', V_); V_ = V_.reshape(-1, 3); T_ = cKDTree(R); n = np.array([len(q) for q in T_.query_ball_point(V_, .009)]); m = np.clip((n-20)/60, 0, 1).astype('f4')
    far = T_.query_ball_point(V_, .011); c = np.array([np.linalg.norm(R[q].mean(0)-v) if len(q) > 3 else 1 for q, v in zip(far, V_)]); m *= np.clip((.0045-c)/.002, 0, 1)          # at the hairline the roots lie on one side only: skin stays skin
    at = b.data.attributes.new('kopfhaut', 'FLOAT', 'POINT'); at.data.foreach_set('value', m.astype('f4')); print('ZEIT kopfhaut', k.name, len(R), int((m > .5).sum()), int((n > 0).sum()), flush=True)
    for mt in {x for x in b.data.materials if x and x.node_tree}:
        nt = mt.node_tree
        for q in [x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED']:
            i = q.inputs['Base Color']; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; f = nt.nodes.new('ShaderNodeAttribute'); f.attribute_name = 'kopfhaut'; x.inputs[6].default_value = i.default_value; x.inputs[7].default_value = (.030, .017, .010, 1)
            if i.links: nt.links.new(i.links[0].from_socket, x.inputs[6])
            nt.links.new(f.outputs['Fac'], x.inputs[0]); nt.links.new(x.outputs[2], i)
def haarton(ton=(.90, 1.13, 1.)):
    """with short light paths brown hair turns olive: a little less red and more green is absorbed"""
    import bpy
    for m in bpy.data.materials:
        if m.name.startswith('emil') and 'hair' in m.name and m.node_tree:
            for n in list(m.node_tree.nodes):
                if n.type == 'BSDF_HAIR_PRINCIPLED': i = n.inputs['Absorption Coefficient']; nt = m.node_tree; v = nt.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = ton; nt.links.new(i.links[0].from_socket, v.inputs[0]); nt.links.new(v.outputs[0], i)
def emil(t, sitz=.45, outfit='drinnen', seed=5, ort=(EX, EY), dreh=-90): import people_b; people_b.EMIL_LOOK['hair']['color'] = (.56, .22); h = person('emil', outfit, ort, dreh, sitz, seed, t.N); kopfhaut(h); haarton(); return h
def jonas_sitzt(t, seed=3): return person('jonas', 'drinnen', (1.06, -.16), 90, .45, seed, t.N)
def hautpunkte(h, seite, f=None):
    """world points of the skin of one hand (evaluated)"""
    import bpy; sc = bpy.context.scene
    if f is not None: sc.frame_set(f)
    bpy.context.view_layer.update(); ob = h.body; ix = [g.index for g in ob.vertex_groups if g.name.endswith('.'+seite) and g.name.startswith(('finger', 'metacarpal', 'wrist'))]; mk = [m for m in ob.modifiers if m.type == 'MASK' and m.show_viewport]; [setattr(m, 'show_viewport', False) for m in mk]; sb = [m for m in ob.modifiers if m.type == 'SUBSURF' and m.show_viewport]; [setattr(m, 'show_viewport', False) for m in sb]
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.data; sel = [v.index for v in ob.data.vertices if any(g.group in ix and g.weight > .5 for g in v.groups)] if not hasattr(h, '_hv'+seite) else getattr(h, '_hv'+seite); setattr(h, '_hv'+seite, sel); M_ = np.array(ev.matrix_world); P = np.array([me.vertices[i].co[:] for i in sel]); P = P @ M_[:3, :3].T+M_[:3, 3]; [setattr(m, 'show_viewport', True) for m in mk+sb]; return P
def auf_tisch(h, seiten='R', luft=.0006, zmin=TOP):
    """every table pose is lowered / lifted until the lowest skin just rests on the table"""
    import bpy; hair = [o for o in bpy.data.objects if o.type == 'CURVES']; z = [(o, o.hide_viewport) for o in hair]; [setattr(o, 'hide_viewport', True) for o in hair]
    for _ in range(2):
        for i, e in enumerate(h._mo.pose):
            f = int(e['f']+e['bl']*1.6) if e['f'] > 1 else 1; f = min(f, h._mo.pose[i+1]['f'] if i+1 < len(h._mo.pose) else f)
            for s in seiten:
                a = e['over'].get('arm_'+s)
                if isinstance(a, dict) and a.get('space') == 'table' and not a.get('frei'): d = hautpunkte(h, s, f)[:, 2].min()-zmin-luft; a['at'] = (a['at'][0], a['at'][1], a['at'][2]-d)
        h._mo.lower = {}; Mo.bake(h)
    [setattr(o, 'hide_viewport', q) for o, q in z]; print('auf_tisch', [round(e['over']['arm_R']['at'][2], 4) for e in h._mo.pose if isinstance(e['over'].get('arm_R'), dict)], flush=True)
def gesichtlicht(p, k=1.): # window side = camera side
    from common import area; z = V(p); a = area(z+V(-1.15, .75, .55), z, .8, 13*k, (1, .94, .86), 'gl1'); b = area(z+V(-.9, -.9, .1), z, 1., 4*k, (.95, .97, 1), 'gl2'); a.visible_camera = b.visible_camera = a.visible_glossy = b.visible_glossy = False
TIEF = dict(lean=30, neck=(-12, 0, 0), head=(-20, 0, 0))          # crouched over the table, chin low
SITZT = .37
def kriechen(h, plan, basis=TIEF, li=None):
    """plan = [(frame, x, y, form)]: finger tips walk over the table like a caterpillar"""
    li = li or arm(.150, -.300, form=FLACH, d=(-.75, -.66, -.06))
    for i, (f, x, y, form) in enumerate(plan): Mo.set_pose(h, 'sitzt', f, blend=1 if i == 0 else 5, table=TOP, arm_R=arm(x, y, form=form), arm_L=li, **basis)
KAM1 = [(1.17, .15, 1.035), (2.0, -.035, .825)]
def nah_kamera(t, a=0., b=.07, lens=50): p, z = V(KAM1[0]), V(KAM1[1]); return kamera([(1, p.lerp(z, a), z), (t.N, p.lerp(z, b), z)], lens, 5.6, (2.03, EY, 1.0), hand=.4)
# ================================================================= shots
WEGE = [(0, .020, -.360, FLACH), (7, .018, -.372, KRUMM), (14, .016, -.395, FLACH), (22, .012, -.405, KRUMM), (30, .010, -.428, FLACH), (40, .008, -.436, KRUMM), (48, .006, -.455, FLACH), (58, .006, -.460, KRUMM)]
def s1(t):
    nur_nah(); S = zimmer(); verdeckt(); stapel(); h = emil(t, SITZT); d = t.wort('Dann')
    with Mo.batch(h):
        kriechen(h, [w for w in WEGE if w[0] < d-4]); Mo.set_pose(h, 'sitzt', d+1, blend=4, table=TOP, arm_R=arm(.030, -.405, form=FLACH), arm_L=arm(.150, -.300, form=FLACH, d=(-.75, -.66, -.06)), **dict(TIEF, lean=26))
        Mo.emotion(h, 'lauert', 0); Mo.emotion(h, 'aengstlich', d, strength=.7, blend=4); tuer = (3.5, -.75, 1.25)
        Mo.look(h, tuer, 0, head=.28); Mo.look(h, (HX-.05, EY, TOP), 20, head=.4, blend=6); Mo.look(h, tuer, d, head=.42, blend=4)
    auf_tisch(h, 'RL'); gesichtlicht((2.0, EY, 1.0)); nah_kamera(t)
def s2(t):
    S = zimmer(); verdeckt(); stapel(); h = emil(t, .43); a = t.wort('trotzdem')
    with Mo.batch(h):
        li = arm(.150, -.300, form=FLACH, d=(-.75, -.66, -.06)); B = dict(lean=12); C = dict(lean=26, neck=(-6, 0, 0), head=(-8, 0, 0))
        for f, x, y, B_, bl in ((0, .10, -.31, B, 1), (18, .09, -.32, C, 14), (a, .03, -.38, C, 8), (a+12, .01, -.43, C, 8)): Mo.set_pose(h, 'sitzt', f, blend=bl, table=TOP, arm_R=arm(x, y), arm_L=li, **B_)
        Mo.emotion(h, 'lauert', 0); Mo.look(h, (HX, EY, TOP), 0, head=.5); Mo.look(h, (3.5, -.75, 1.2), 36, head=.5, blend=7); Mo.look(h, (HX, EY, TOP), a-6, head=.6, blend=6)
    auf_tisch(h, 'RL'); kamera([(1, (.10, -1.75, 2.42), (2.02, -.14, .80)), (t.N, (.22, -1.65, 2.36), (2.05, -.10, .82))], 47, hand=0)
def s3(t):
    nur_nah(); S = zimmer(); verdeckt(); h = emil(t, SITZT); w = t.wort('Lob')
    with Mo.batch(h):
        Mo.set_pose(h, 'sitzt', 0, table=TOP, arm_R=arm(.030, -.405, form=FLACH), arm_L=arm(.150, -.300, form=FLACH, d=(-.75, -.66, -.06)), **dict(TIEF, lean=32)); Mo.emotion(h, 'lauert', 0); Mo.look(h, (HX-.03, EY, TOP), 0, head=.35); Mo.look(h, (3.4, -.9, 1.2), 14, head=.12, blend=4); Mo.look(h, (HX-.03, EY, TOP), 28, head=.35, blend=4); Mo.emotion(h, 'zu', w+1, blend=3); Mo.emotion(h, 'starr', w+7, strength=.6, blend=4)
    auf_tisch(h, 'RL')
    e = Mo.eye_point(h, 20); gesichtlicht(e, .9); kamera([(1, (e.x-.58, e.y-.10, e.z-.03), (e.x, e.y, e.z-.035)), (t.N, (e.x-.50, e.y-.09, e.z-.03), (e.x, e.y, e.z-.03))], 62, 5.6, tuple(e), hand=.3)
def aufdecken(o, f0, f1, phi0=0, phi1=180, **k):
    for f in range(f0-1, f1+2): setze(o, klapp(phi0+(phi1-phi0)*st(f0, f1, f), **k)); [o.keyframe_insert(p, frame=f) for p in ('location', 'rotation_quaternion')]
def klemme(g, z_mitte=.066, tief=.030, mcp=(54, 56, 58, 61), pip=(2, 3, 4, 6), dick=.0014, dip=-6.):
    """right hand at the side edge of a card (sheet frame of karte: front -y): fingers flat on the front, thumb behind, thumb side up. Built from the hand itself: the finger pads define the plane, the thumb is closed against it"""
    from scipy.optimize import least_squares
    A = {k: (mcp[k-2], pip[k-2], dip, 0.) for k in (2, 3, 4, 5)}; H = {k: g.haut(k, A[k][:3]) for k in A}; pads = np.array([H[k][1] for k in (2, 3, 4)]); n = np.mean([H[k][2] for k in (2, 3, 4)], 0); n /= np.linalg.norm(n)      # n = out of the pads = towards the card
    J = g.G.J; df = np.mean([H[k][3][2][0] @ (J[k][3]-J[k][2]) for k in (2, 3)], 0); x = df/np.linalg.norm(df); n = n-x*(n @ x); n /= np.linalg.norm(n); y = n; z = np.cross(x, y); R = np.stack([x, y, z], 1)          # columns: card axes in the rest space of the hand (det +1 for a right hand with its thumb up)
    spitze = max(float((H[k][0] @ x).max()) for k in (2, 3)); kuppe = lambda k, X: float(np.sort(X[X @ x > spitze-tief-.002] @ n)[-4:].mean()); ebene = kuppe(3, H[3][0])
    for k in (2, 4, 5):
        r = least_squares(lambda q: [(kuppe(k, g.haut(k, (q[0], A[k][1], dip))[0])-ebene)*1000], [A[k][0]], bounds=(-10, 70)); A[k] = (float(r.x[0]), A[k][1], dip, 0.)
    H = {k: g.haut(k, A[k][:3]) for k in A}; tip = max(float((H[k][0] @ x).max()) for k in (2, 3)); m = H[2][1]*.5+H[3][1]*.5
    o = x*(tip-tief+CB/2)+y*(ebene+dick/2-.0004)+z*(float(m @ z)-z_mitte)          # origin of the card (middle of its lower edge)
    pz = lambda P: (P-o) @ R
    def res(q): X, pad, pn, K = g.haut(1, q[:3], q[3]); p = pz(pad); t = pz(X[g.G.F[1]['seg'] == 2])[:, 1]; return [(p[0]-(-CB/2+tief*.62))*400, (np.sort(t)[:6].mean()-dick/2+.0004)*1500, (p[2]-z_mitte-.004)*300, (1+pn @ -n*-1)*4, *(np.array(q)-np.array((10, 14, 12, 20)))*.012]
    B = min((least_squares(res, q0, bounds=([-30, -5, -5, -50], [55, 60, 65, 62])) for q0 in ((10, 14, 12, 20), (30, 5, 5, 40), (0, 30, 30, 0), (20, 20, 20, -20))), key=lambda r: r.cost); A[1] = tuple(float(q) for q in B.x)
    O = np.eye(4); O[:3, :3] = R; O[:3, 3] = o; info = {}
    for k in range(1, 6): P = pz(g.haut(k, A[k][:3], A[k][3] if k == 1 else 0.)[0]); on = (P[:, 0] > -CB/2) & (P[:, 2] > 0) & (P[:, 2] < CH); s = P[on, 1]*(1 if k == 1 else -1)-dick/2; info[k] = (round(float(s.min())*1000, 1) if on.any() else '-', P.min(0).round(3).tolist(), P.max(0).round(3).tolist())
    T = pz(g.G.teller); on = (T[:, 0] > -CB/2) & (T[:, 2] > 0); info['teller'] = (int((on & (np.abs(T[:, 1]) < .004)).sum()), T.max(0).round(3).tolist()); print('klemme', g.h.name, 'Daumen', round(B.cost, 2), [round(q) for q in A[1]], 'det', round(float(np.linalg.det(R)), 2), info, flush=True); return O, A
def karte_in_hand(h, o, phi, rig_ort, frames, umgedreht=False, z_mitte=.066, pole=(-.85, .35, -.55)):
    """h turns a card about its lower edge, right hand at its side edge: phi(f) degrees (0 face down, 90 upright), rig_ort(f) = hinge point in rig space. umgedreht: the picture is on the other side of the card"""
    import griffe as GR; from mathutils import Matrix; O_, A = klemme(GR.Halt(h, 'R'), z_mitte); Oi = Matrix(O_.tolist()).inverted(); x = GR.finger(A); T = Matrix.Rotation(math.pi if umgedreht else 0, 4, 'Z')
    S_ = lambda f: Matrix.Translation(rig_ort(f)) @ Matrix.Rotation(math.radians(90-phi(f)), 4, 'X')
    GR.fuehre(h, 'R', lambda f, goal, fi, P: (GR.ziel(h, 'R', S_(f) @ Oi, V(pole)), x)); Mo.bake(h)
    GR.folge(h, 'R', o, np.array(Matrix(O_.tolist()) @ T), frames)          # the card follows the real hand (the wrist has limits), so it never cuts through the fingers
def s4(t):
    S = zimmer(); stapel(); h = emil(t, .45); j = jonas_sitzt(t); n = t.wort('niedrig'); o = karte('3', 'karte'); R = (0, 0, 0)
    with Mo.batch(h, j):
        Mo.set_pose(h, 'haende_tisch', 0, table=TOP, **HT(), lean=8); Mo.emotion(h, 'freundlich', 0); Mo.look(h, (1.75, -.10, TOP+.05), 0, head=.5); Mo.look(h, j, 24, head=.5); Mo.emotion(h, 'misstrauisch', t.wort('hoch')-3, strength=.5); Mo.look(h, (1.72, -.12, TOP+.05), t.wort('Ist'), head=.5); Mo.emotion(h, 'strahlt', n+9, blend=5); Mo.set_pose(h, 'haende_tisch', n+8, blend=7, table=TOP, **HT(), lean=-2)
        Mo.set_pose(j, 'haende_tisch', 0, table=TOP, **HT(.10, -.40), lean=6); Mo.look(j, h, 0, head=.5)
    # his right hand lifts a card and turns it: the picture side comes up towards the camera, Emil looks down at it
    phi = lambda f: 174-114*st(n-2, n+12, f)+.8*math.sin(f*.13); ort = lambda f: V(.075, -.545-.03*st(n-2, n+12, f), TOP+.116+.044*st(n-4, n+12, f)+.002*math.sin(f*.09)); karte_in_hand(j, o, phi, ort, range(0, t.N+2), True, .072); auf_tisch(h, 'RL')
    e = Mo.eye_point(h, 40); gesichtlicht(e, .8); kamera([(1, (.60, .40, 1.44), (2.12, -.05, .80)), (t.N, (.72, .36, 1.40), (2.14, -.05, .82))], 41, 6.3, tuple(e))
def lob(t, satz, wort, zweite, licht):
    """s5 and s9: same camera, same places. From father to son"""
    import set_wohnung as W; m0 = W.mug; W.mug = lambda b, M, p, *a, **k: None if abs(p[0]-1.25)+abs(p[1]-.08) < .001 else m0(b, M, p, *a, **k)          # no blue mug behind the father's mouth
    S = zimmer(licht=licht); W.mug = m0; stapel(); verdeckt(-.13, 1.80, name='offen', art='3'); setze(__import__('bpy').data.objects['offen'], klapp(180, -.10, 1.72)); h = emil(t, .45, seed=7); j = jonas_sitzt(t, 4); w = t.wort(wort); a = t.wort(satz); W0 = t.w[0]['start']
    ws = [dict(word=q['word'], start=q['start']-t.f0/30, end=q['end']-t.f0/30) for q in t.w]; ws = ws[[norm(q['word']) for q in ws].index(norm(satz)):]
    with Mo.batch(h, j):
        Mo.set_pose(j, 'haende_tisch', 0, table=TOP, **HT(.10, -.40), lean=4); Mo.set_pose(j, 'haende_tisch', a-14, blend=12, table=TOP, **HT(.10, -.40), lean=12 if zweite == 'stolz' else 7); Mo.emotion(j, 'strahlt' if zweite == 'stolz' else 'freundlich', 0); Mo.look(j, h, 0, head=.6); Mo.talk(j, ws, energy=.8)
        Mo.set_pose(h, 'haende_tisch', 0, table=TOP, **HT(), lean=10); Mo.emotion(h, 'freundlich', 0); Mo.look(h, j, 0, head=.6)
        if zweite == 'stolz': Mo.emotion(h, 'strahlt', w, blend=6); Mo.set_pose(h, 'haende_tisch', w-1, blend=8, table=TOP, **HT(), lean=-7, clav=(0, -7, 0), head=(-5, 0, 0))
        else: Mo.emotion(h, 'schmunzelt', w-6, blend=6); Mo.set_pose(h, 'haende_tisch', w-6, blend=7, table=TOP, **HT(), lean=6, clav=(0, -10, -2), head=(0, 5, 0)); Mo.set_pose(h, 'haende_tisch', w+8, blend=9, table=TOP, **HT(), lean=9)
    auf_tisch(h, 'RL'); auf_tisch(j, 'RL'); e, k = Mo.eye_point(h, 60), Mo.eye_point(j, 60); gesichtlicht(e, .7); from common import area; q = area(k+V(.9, -1.1, .5), k, .8, 11, (1, .94, .86), 'gl3'); q.visible_camera = q.visible_glossy = False
    f0, f1 = (t.wort('so')-6, w+1) if zweite == 'stolz' else (t.wort('hast')+4, w-3); C = V(1.42, -1.42, 1.26); kamera([(1, C-V(.03, 0, 0), k+V(.10, 0, -.13)), (f0, C, k+V(.13, 0, -.13)), (f1, C+V(.05, 0, -.02), e+V(-.03, 0, -.13)), (t.N, C+V(.08, .04, -.02), e+V(-.01, 0, -.13))], 50, hand=.4)
def s5(t): lob(t, 'Du', 'schlau', 'stolz', 'mittag')
def s9(t): lob(t, 'Das', 'gemacht', 'ruhig', 'nachmittag')
def s6(t):
    nur_nah(); S = zimmer(); h = emil(t, .45, seed=9); a, b = t.wort('schön'), t.wort('verlieren')
    with Mo.batch(h):
        Mo.set_pose(h, 'sitzt', 0, lean=-5, head=(-5, 0, 0)); Mo.set_pose(h, 'sitzt', t.wort('Nur'), blend=20, lean=2, head=(0, 0, 0)); Mo.emotion(h, 'strahlt', 0); Mo.emotion(h, 'schmunzelt', t.wort('Nur'), blend=14); Mo.emotion(h, 'besorgt', t.wort('etwas')-4, blend=16, strength=.8); Mo.look(h, (1.0, .1, 1.35), 0, head=.4); Mo.look(h, (1.3, -.3, 1.0), t.wort('Emil'), head=.4, blend=8); Mo.look(h, (3.45, .7, 1.45), b-2, head=.30, blend=7)
    schatten([(1, .62, .0, 0, 0), (a, .72, .45, 0, 0), (b-3, 1.16, .60, 0, 2), (b+10, 1.18, .60, .012, 15), (t.N, 1.18, .60, .020, 22)], (3.488, .33, 1.27), .74); e = Mo.eye_point(h, 30); gesichtlicht(e, .8); kamera([(1, (1.12, -.62, 1.10), (e.x+.1, e.y+.04, e.z-.05)), (t.N, (1.26, -.56, 1.11), (e.x+.1, e.y+.05, e.z-.03))], 50, 5.6, tuple(e))
def s7(t):
    f = t.wort('falsch'); nur_nah(); S = zimmer(tuer=[(1, 62), (3, 60), (f+2, 1.2), (f+4, 0)]); import bpy; [setattr(k, 'interpolation', 'SINE') or setattr(k, 'easing', 'EASE_IN') for c in kurven(S['tuer']) for k in c.keyframe_points]
    verdeckt(); h = emil(t, .43, seed=11); j = person('jonas', 'drinnen', (4.22, -.42), -78, None, 6, t.N)
    with Mo.batch(h, j):
        Mo.set_pose(h, 'haende_tisch', 0, table=TOP, lean=14, arm_R=arm(.13, -.30, form=FLACH, d=(-.7, -.7, -.05)), arm_L=arm(.13, -.30, form=FLACH, d=(-.7, -.7, -.05))); Mo.emotion(h, 'schmunzelt', 0); Mo.emotion(h, 'leer', f+3, blend=8); Mo.emotion(h, 'besorgt', t.wort('gar'), blend=12, strength=.8); Mo.look(h, (HX-.05, EY, TOP), 0, head=.45); Mo.look(h, (1.5, -.1, .95), t.wort('vielleicht'), head=.4, blend=10); Mo.look(h, (HX-.05, EY, TOP), t.wort('Schlaue'), head=.6, blend=8)
        Mo.set_pose(j, 'steht_frei', 0); Mo.look(j, h, 0, head=.5); Mo.emotion(j, 'strahlt', 0, strength=.8)
    auf_tisch(h, 'RL'); g = t.wort('gar'); schatten([(1, 1.1, .6, .020, 22), (g, 1.1, .6, .030, 30), (g+14, 1.1, .6, .155, 105), (g+20, 1.1, .0, .20, 130), (t.N, 1.1, .0, .20, 130)], (3.488, .42, 1.33), .62); e = Mo.eye_point(h, 50); gesichtlicht(e, .9); kamera([(1, (1.10, -.20, 1.12), (2.05, -.10, .865)), (f+6, (1.12, -.20, 1.12), (2.10, -.07, .865)), (t.N, (1.20, -.18, 1.12), (2.15, -.01, .85))], 30, 7.1, tuple(e))
def s8(t):          # frames up to `zurück` and from `dieselbe` on; between them s7 runs backwards (see reihe_s8)
    a = t.wort('zurück'); b = t.wort('dieselbe'); k = t.wort('Karte'); S = zimmer(uhrzeit=lambda f: -6.5*max(0, f-3)**1.32*.42); o = karte('3', 'karte'); stapel(1.70, -.36)
    aufdecken(o, b-6, k+3, 180, 0, x=1.85); C = (3.474, 1.18, 1.92); zw = (a+b)//2
    c = kamera([(1, (2.45, .93, 1.80), C), (a+4, (2.62, .95, 1.84), (3.474, 1.13, 1.88)), (a+16, (2.3, .7, 1.7), (3.4, .4, 1.5)), (zw+1, (1.40, -.14, 1.34), (1.85, -.03, .73)), (b, (1.42, -.13, 1.28), (1.83, -.03, .72)), (t.N, (1.47, -.11, 1.20), (1.83, -.025, .73))], 58, hand=.4)
def s10(t):
    nur_nah(); S = zimmer(licht='nachmittag'); verdeckt(); stapel(); h = emil(t, SITZT, seed=8); w = t.wort('Wieder', 1); fi = t.wort('Fingern'); li = arm(.150, -.300, form=FLACH, d=(-.75, -.66, -.06))
    tipp = [(0, .040, -.345, FLACH), (8, .040, -.345, KRUMM), (13, .040, -.345, FLACH), (19, .040, -.345, KRUMM), (24, .040, -.345, FLACH), (30, .040, -.345, KRUMM), (35, .040, -.345, FLACH)]; los = [(w-12, .030, -.352, KRUMM), (w-4, .024, -.378, FLACH), (w+5, .020, -.386, KRUMM), (w+13, .014, -.412, FLACH), (w+22, .010, -.420, KRUMM)]
    with Mo.batch(h):
        kriechen(h, tipp+los); Mo.set_pose(h, 'sitzt', fi, blend=7, table=TOP, arm_R=arm(.10, -.27, .075, d=(-.3, -.92, -.2)) | dict(frei=1), arm_L=li, **dict(TIEF, lean=22)); weg = lambda q: arm(q, -.13, .075, d=(-.3, -.9, -.3)) | dict(frei=1)          # first back over the edge of the table, only then down
        Mo.set_pose(h, 'sitzt', fi+6, blend=6, table=TOP, lean=6, clav=(0, -3, 0), neck=(-3, 0, 0), head=(-6, 0, 0), arm_R=weg(.17), arm_L=weg(.17)); Mo.set_pose(h, 'sitzt', fi+12, blend=8, table=TOP, lean=4, clav=(0, -6, 0), neck=(0, 0, 0), head=(-2, 0, 0), arm_R='haengt', arm_L='haengt')
        Mo.emotion(h, 'lauert', 0); Mo.emotion(h, 'verlegen', fi+3, blend=8); Mo.look(h, (HX-.05, EY, TOP), 0, head=.4); Mo.look(h, (3.5, -.75, 1.25), 38, head=.35, blend=5); Mo.look(h, (HX-.05, EY, TOP), w-6, head=.4, blend=5); Mo.look(h, (.9, .2, 1.30), fi+8, head=.4, blend=8)
    auf_tisch(h, 'RL'); gesichtlicht((2.0, EY, 1.0)); nah_kamera(t)
def s14(t):
    KL = dict(space='sh', at=(-.02, -.40, -.42), dir=(-.1, -.98, -.1), palm=(-.1, 0, -1), pole=(.6, .6, -.8), **MITTEL)
    S = zimmer(); g = t.wort('getan'); j = person('jonas', 'drinnen', (4.22, -.44), -98, None, 13, t.N); key(S['tuer'], 'rotation_euler', [(1, 0), (g+13, 0), (t.N, math.radians(-9))], 'rein', 2)
    with Mo.batch(j):
        Mo.set_pose(j, 'steht_frei', 0, arm_R=KL); Mo.emotion(j, 'freundlich', 0, strength=.6); Mo.look(j, (3.6, -.3, 1.5), 0, head=.4); Mo.look(j, (3.7, .5, 1.95), t.wort('nur')-4, head=.4, blend=8); Mo.look(j, (3.6, -.4, 1.15), t.wort('ist')+4, head=.4, blend=8); Mo.emotion(j, 'schmunzelt', t.wort('Lob', 1), blend=10); Mo.look(j, (3.6, -.25, 1.5), t.wort('gerade'), head=.4, blend=6)
        for f, a in ((g, 9), (g+6, -2), (g+12, 6), (g+18, 0)): Mo.set_pose(j, 'steht_frei', f, blend=6, head=(a, 0, 0), lean=a*.3, arm_R=KL)
    import bpy; [setattr(l, 'color', (1., .88, .74)) for l in bpy.data.lights if l.name.startswith('dielenlicht')]; e = Mo.eye_point(j, 20); from common import area; q = area(e+V(-.45, 1.0, .25), e, .7, 20, (1, .95, .88), 'gl'); q2 = area(e+V(.4, -1.2, .6), e, .5, 10, (1, .84, .62), 'kante'); [setattr(z, 'visible_camera', False) or setattr(z, 'visible_glossy', False) for z in (q, q2)]
    kamera([(1, (4.10, .78, 1.58), (4.10, e.y, e.z-.10)), (t.N, (4.08, .66, 1.59), (4.10, e.y, e.z-.09))], 37, 5.6, tuple(e))
def s15(t):
    d, u = t.wort('Dreht'), t.wort('um'); nur_nah(); S = zimmer(tuer=[(1, 0), (u+14, 0), (u+26, 7), (t.N+4, 74)]); stapel(); h = emil(t, SITZT, seed=5); o = karte('papa', 'karte')
    with Mo.batch(h):
        li = arm(.150, -.300, form=FLACH, d=(-.75, -.66, -.06)); Mo.set_pose(h, 'sitzt', 0, table=TOP, arm_R=arm(.05, -.40), arm_L=li, **TIEF); Mo.set_pose(h, 'sitzt', d, blend=16, table=TOP, arm_R=arm(.05, -.40), arm_L=li, **dict(TIEF, lean=24)); Mo.set_pose(h, 'sitzt', u+6, blend=6, table=TOP, arm_R=arm(.05, -.40), arm_L=li, **dict(TIEF, lean=19, head=(-14, 0, 0)))
        Mo.emotion(h, 'lauert', 0); Mo.emotion(h, 'starr', u+5, blend=4); Mo.look(h, (HX-.05, EY, TOP), 0, head=.4); Mo.look(h, (1.75, -.62, 1.02), 10, head=.2, blend=4); Mo.look(h, (HX-.05, EY, TOP), 22, head=.4, blend=4); Mo.look(h, (HX, EY, TOP+.07), u-2, head=.4, blend=6); Mo.look(h, (.9, -.2, 1.02), u+38, head=.15, blend=4); Mo.look(h, (1.72, -.62, 1.02), u+56, head=.10, blend=4)
    kl = lambda f: math.exp(-(f-u-4)*.18)*math.sin((f-u-4)*.8) if f > u+4 else 0
    phi = lambda f: -14+2*st(1, d, f)+math.sin(f*.33)*.7*(1-st(d, d+4, f))+144*st(d+2, u+5, f)+1.5*kl(f)+.4*math.sin(f*.19)*st(u, u+8, f); ort = lambda f: V(0, -(EX-HX)-.035*st(d, u+4, f), TOP+.0282+.039*(1-st(d+8, u+5, f)))
    karte_in_hand(h, o, phi, ort, range(0, t.N+2)); auf_tisch(h, 'L'); gesichtlicht((2.0, EY, 1.0)); p, z = V(KAM1[0]), V(KAM1[1]); hoch = p+V(-.02, 0, .235)          # from above first (only the back of the card is seen), down to the eye of the card while it turns
    kamera([(1, hoch, z), (d, hoch+V(.01, 0, -.01), z), (u+7, p, z), (t.N, p.lerp(z, .06), z)], 50, 5.6, (2.03, EY, 1.0), hand=.4)
# ----------------------------------------------------------------- the wall of screens
ARTEN = 6
def schirmbild(i, zu):
    """small camera pictures of children at a table (rendered once, cheap)"""
    return f'{TEX}/schirm_{i}_{int(zu)}.png'
def schirme():
    import bpy; T = Zeit(lade(SLUG)[1], 0); T.N = 40
    KA = [((.9, -.9, 1.75), 44), ((.95, .85, 1.65), 44), ((.62, -.1, 1.95), 44)]
    for k, of in enumerate(('strasse_glatt', 'schal')):
        reset(); bpy.context.scene.render.fps = 30; zimmer(); verdeckt(); h = emil(T, .43, of, 20+k); 
        with Mo.batch(h):
            Mo.set_pose(h, 'sitzt', 0, table=TOP, lean=10, arm_R=arm(.13, -.28), arm_L=arm(.13, -.28)); Mo.set_pose(h, 'sitzt', 10, blend=8, table=TOP, lean=28, arm_R=arm(.0, -.44), arm_L=arm(.13, -.28)); Mo.look(h, (.9, .1, 1.3), 0); Mo.look(h, (HX, EY, TOP), 10, head=.6); Mo.emotion(h, 'freundlich', 0); Mo.emotion(h, 'lauert', 10)
        auf_tisch(h, 'RL'); einstellen(1, 10); r = bpy.context.scene.render; r.resolution_x = r.resolution_y = 300
        for q, (p, l) in enumerate(KA):
            c = kamera([(1, p, (2.05, -.03, .93))], l, hand=0); c.data.sensor_fit = 'HORIZONTAL'; c.data.sensor_width = 26
            for zu, f in ((0, 1), (1, 28)): bpy.context.scene.frame_set(f); r.filepath = schirmbild(k*3+q, zu); bpy.ops.render.render(write_still=True)
    import cv2                                                                # other jumpers: hue of the red / dark clothes turned
    for i in range(ARTEN):
        for zu in (0, 1): im = cv2.imread(schirmbild(i, zu)); im = cv2.convertScaleAbs(im, alpha=1.12, beta=8); im[::4] = (im[::4]*.86).astype('u1'); cv2.imwrite(schirmbild(i, zu), im)
RAST = .20
def wand(t, an=lambda k: (None, None)):
    """10 x 10 screens in the plane y = 0, centre (0, 0, 1.5). an(k) -> (frame, colour) at which screen k lights up"""
    import bpy; g = random.Random(12); O = []; rk = mat('gehaeuse', '#17191d', .45, lack=.2); me = {}
    def flaeche_(m, b_, name): h = b_/2; o = kern._mesh(name, [(-h, 0, -h), (h, 0, -h), (h, 0, h), (-h, 0, h)], [(0, 1, 2, 3)], m, False); u = o.data.uv_layers.new(name='UVMap'); [setattr(u.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; return o
    for k in range(100):
        x, z = (k % 10-4.5)*RAST, 1.5+(4.5-k//10)*RAST; art = g.randrange(ARTEN); sp = g.random() < .5; w = g.uniform(.72, .95); p = V(x, 0, z)
        b = box((RAST*.965, .10, RAST*.965), p+V(0, .054, 0), rk, .008, 'geraet'); a = flaeche_(bildmat(f'sb{art}_0', schirmbild(art, 0), .62), RAST*.86, 'bild'); a.location = p; a.scale.x = -1 if sp else 1; f, c = an(k); O.append((a, art, sp, p))
        if f:
            hell = c not in ('still', None); l = flaeche_(bildmat(f'sb{art}_1_{c}', schirmbild(art, 1), 1.0 if hell else .75, farbe=c if hell else None, misch=.34 if hell else 0), RAST*.86, 'an'); l.location = p-V(0, .001, 0); l.scale.x = a.scale.x; Q = [l]
            if hell: r = flaeche_(mat('rand'+c, c, leucht=2.6), RAST*.955, 'rand'); r.location = p-V(0, .0005, 0); r.location.y = -.002; l.location.y = -.004; Q.append(r)
            for q in Q:
                for ff, v in ((1, True), (f-1, True), (f, False)): q.hide_render = v if f > 1 else False; q.keyframe_insert('hide_render', frame=ff)
                for cu in kurven(q): [setattr(kp, 'interpolation', 'CONSTANT') for kp in cu.keyframe_points if cu.data_path == 'hide_render']
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.030, .040, .066, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.; box((12, .1, 8), (0, .16, 1.5), mat('dunkelwand', '#20242c', .8), 0); box((12, 8, .1), (0, -3.6, -.02), mat('dunkelboden', '#1b1d22', .35), 0)
    return O
def s11(t):
    g = random.Random(3); k0 = t.wort('mit'); W_ = {k: k0+int(i*2.1) for i, k in enumerate(g.sample(range(100), 34))}; wand(t, lambda k: (W_[k], 'still') if k in W_ else (None, None)); from common import area
    h = person('lena', 'drinnen', (.42, -1.35), 180, None, 3, t.N); e = Mo.eye_point(h, 1)
    with Mo.batch(h): Mo.set_pose(h, 'steht_arme_verschraenkt', 0); Mo.look(h, (-.5, 0, 1.75), 0, head=.6); Mo.look(h, (.45, 0, 1.55), t.wort('dreihundert')-4, head=.7, blend=14); Mo.look(h, (-.1, 0, 1.6), t.wort('versteckter'), head=.7, blend=12)
    a = area(V(0, -.25, 1.5), V(.1, -1.6, 1.4), 1.8, 40, (.72, .86, 1), 'schein'); b = area(V(-1.7, -3.4, 2.4), e, 1.0, 95, (1, .80, .60), 'warm'); a.visible_camera = b.visible_camera = a.visible_glossy = b.visible_glossy = False
    kamera([(1, (-.35, -1.35, 1.62), (-.32, 0, 1.62)), (int(t.N*.45), (-.20, -2.5, 1.62), (-.04, 0, 1.45)), (t.N, (-.05, -3.75, 1.62), (0, 0, 1.38))], 35, hand=.4)
def menge():
    g = random.Random(41); r = list(range(100)); g.shuffle(r); return r[:41], r[41:60]
ORANGE, ROT = '#ff8a12', '#ff2f22'
def s12(t):
    a, b = t.wort('einundvierzig'), t.wort('hundert'); M_ = sorted(menge()[0]); W_ = {k: a+round(i*(b+6-a)/40) for i, k in enumerate(M_)}; wand(t, lambda k: (W_[k], ORANGE) if k in W_ else (None, None)); kamera([(1, (0, -4.45, 1.52), (0, 0, 1.52)), (t.N, (0, -4.36, 1.52), (0, 0, 1.52))], 40, hand=.2)
def s13(t):
    a = t.wort('sechzig'); M1, M2 = menge(); W_ = {k: (1, ORANGE) for k in M1}; W_.update({k: (a+i//4, ROT) for i, k in enumerate(sorted(M2))}); wand(t, lambda k: W_.get(k, (None, None))); kamera([(1, (0, -4.36, 1.52), (0, 0, 1.52)), (a-1, (0, -4.34, 1.52), (0, 0, 1.52)), (a+6, (0, -4.22, 1.52), (0, 0, 1.52)), (t.N, (0, -4.20, 1.52), (0, 0, 1.52))], 40, hand=.2)
# ================================================================= timing, checks, edit
def zeiten():
    """the last picture stays alive for 2.5 s after the last word"""
    p = DIR+'/timing.json'; T = json.load(open(p)); e = T['shots'][-1]['words'][-1]['end']+2.5; T['shots'][-1]['end'] = T['dur'] = round(e, 3); json.dump(T, open(p, 'w'), ensure_ascii=False, indent=0); print('Dauer', T['dur'])
def pruef(sid, frames):
    """lowest skin of both hands over the table and largest depth into a card (mm)"""
    import bpy; t = bauen(SLUG, sid)
    for h in [q for q in gc_menschen() if q.key == 'emil' or sid == 's4']:
        for f in frames:
            for s in 'RL': P = hautpunkte(h, s, f); m = (np.abs(P[:, 0]-1.75) < .43) & (P[:, 1] < .33); print(sid, f, h.key, s, 'Tisch mm', round((P[m][:, 2].min()-TOP)*1000, 1) if m.any() else '-', 'Mitte', P.mean(0).round(3))
def gc_menschen(): import gc, human; return [o for o in gc.get_objects() if isinstance(o, human.Human)]
def schnitt_eigen():
    """kern.schnitt with: captions that never double the big number, camera look of s2, numbers of s12 / s13, reversed s7 inside s8"""
    import cv2, ruhe as RU; from PIL import Image, ImageDraw, ImageFont; _, T = lade(SLUG); Z = {s['id']: Zeit(T, i) for i, s in enumerate(T['shots'])}; g0 = kern.gruppen; r0 = RU.reihe; F9 = kern.ROOT+'/assets/fonts/Montserrat-900.ttf'; raus = ('einundvierzig', 'sechzig')
    def gruppen(T_):
        G = [[a, b, re.sub('[„“”]', '', tx)] for a, b, tx in g0(T_)]; out = []
        for a, b, tx in G:
            ws = [w for w in tx.split() if norm(w) not in raus]
            if ws and len(ws) == len(tx.split()): out.append([a, b, tx])
            elif ws: out.append([a, b, ' '.join(ws)])
        return out
    kern.gruppen = gruppen
    def zahl(im, tx, f, f0, farbe):
        if f < f0: return im
        u = min(1, (f-f0+1)/5); k = 1+.22*math.sin(u*math.pi) if u < 1 else 1; H, W_ = im.shape[:2]; lay = Image.new('L', (W_, H), 0); ImageDraw.Draw(lay).text((W_/2, H*.135), tx, font=ImageFont.truetype(F9, int(W_*.33*k*(.75+.25*u))), anchor='mm', fill=255); a = np.asarray(lay).astype('f4')/255; gl = cv2.GaussianBlur(a, (0, 0), W_*.03)*.55; c = np.array(farbe[::-1], 'f4'); q = im.astype('f4'); q += gl[..., None]*c*.8; return (q*(1-a[..., None])+a[..., None]*(c*.25+255*.75)).clip(0, 255).astype('u1')
    def reihe(P, r=2, st_=1.):
        sid = os.path.basename(os.path.dirname(P[0])); z = Z[sid]; g = np.random.default_rng(2)
        if sid == 's8': a, b = z.wort('zurück')+9, z.wort('dieselbe')-7; s7 = [f'{CW}/s7/{q:04d}.png' for q in range(1, Z['s7'].N+1)]; n = b-a; ende = Z['s7'].wort('falsch')+26; P = P[:a-1]+[s7[max(0, round(ende*(1-i/(n-1))**1.0))] for i in range(n)]+P[b-1:]
        for i, im in enumerate(r0(P, r, st_)):
            f = i+1
            if sid == 's2':
                im = cv2.resize(im, (756, 1344), interpolation=cv2.INTER_CUBIC); H, W_ = im.shape[:2]; q = im.astype('f4'); gr = q.mean(2, keepdims=True); q = (q*.35+gr*.65)*np.array((1.02, 1.04, .94)); q = (q-128)*1.08+122; n_ = cv2.resize(g.normal(0, 13, (H//2, W_//2)).astype('f4'), (W_, H), interpolation=cv2.INTER_LINEAR); q += n_[..., None]; q[::3] *= .93; y, x = np.mgrid[-1:1:H*1j, -1:1:W_*1j]; q *= (1-.30*(x*x+y*y)/1.4)[..., None]; pl = Image.fromarray(q.clip(0, 255).astype('u1')[..., ::-1]); d = ImageDraw.Draw(pl); s = 52-int(i/30); fo = ImageFont.truetype(kern.ROOT+'/assets/fonts/Montserrat-800.ttf', 62); d.text((W_-54, 176), f'00:{s}', font=fo, anchor='rm', fill=(245, 248, 245), stroke_width=4, stroke_fill=(10, 12, 12)); (i//15) % 2 == 0 and d.ellipse((54, 158, 90, 194), fill=(235, 40, 30)); L = 60
                for cx, cy, sx, sy in ((36, 110, 1, 1), (W_-36, 110, -1, 1), (36, H-60, 1, -1), (W_-36, H-60, -1, -1)): d.line((cx, cy, cx+sx*L, cy), fill=(235, 238, 235), width=5); d.line((cx, cy, cx, cy+sy*L), fill=(235, 238, 235), width=5)
                im = np.asarray(pl)[..., ::-1].copy()
            elif sid == 's12': im = zahl(im, '41', f, z.wort('einundvierzig'), (255, 138, 18))
            elif sid == 's13': k = z.wort('sechzig'); im = zahl(im, '41', f, 1, (255, 138, 18)) if f < 0 else zahl(im, '60', f, k, (255, 52, 36))
            yield im
    # captions sit where neither hands nor cards are: a height per shot, kept as long as one caption stands
    alt = sys.modules.pop('film', None); sys.path[:0] = [kern.ROOT, kern.ROOT+'/lib']; import edit; jetzt = dict(sid='s1', f=1, y=1395, tx=None); c0 = edit.cap_img
    class Y:
        def __index__(q): return jetzt['y']
        def __add__(q, o): return jetzt['y']+o
    def hoehe(sid, f):
        if sid in ('s5', 's9'): return 1090 if f < Z[sid].wort('so' if sid == 's5' else 'hast')+4 else 1420
        return dict(s1=1530, s2=1420, s3=90, s4=1160, s6=1420, s7=1500, s8=1500, s10=1530, s15=1420).get(sid, 1395)
    def cap(tx, *a, **k):
        if (tx, jetzt['sid']) != jetzt['tx']: jetzt['tx'] = (tx, jetzt['sid']); jetzt['y'] = hoehe(jetzt['sid'], jetzt['f'])
        return c0(tx, *a, **k)
    edit.cap_img = cap
    def merk(P, r=2, st_=1.):
        sid = os.path.basename(os.path.dirname(P[0]))
        for i, im in enumerate(reihe(P, r, st_)): jetzt.update(sid=sid, f=i+1); yield im
    RU.reihe = merk; kern.schnitt_film(SLUG, Y())
if __name__ == '__main__':
    sys.modules['film'] = sys.modules['__main__']; c = sys.argv[1] if len(sys.argv) > 1 else ''
    if c == 'zeiten': zeiten()
    elif c == 'schirme': schirme()
    elif c == 'pruef': pruef(sys.argv[2], [int(x) for x in sys.argv[3:]])
    elif c == 'schnitt': schnitt_eigen()
