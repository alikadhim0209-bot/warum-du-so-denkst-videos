"""Builds MakeHuman (CC0) people as Blender objects. Metres, Z up, facing -Y. Character's left = +X.
Usage: h = Human('anna', macro=dict(gender=0,age=.5,muscle=.5,weight=.45,height=.5,proportions=.7,race=dict(caucasian=1)),
                 detail={'nose/nose-hump':.2}, expression={'mouth-corner-puller':.3})
       h.body / h.parts['outfit'] ... ; h.pose({'upperarm01.L':(0,40,0)}) ; see docs of each method."""
import gzip, struct, json, os, math
import numpy as np, bpy
from mathutils import Matrix, Euler, Vector
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'mh')
TARGETS_FIXED = True
      'Before this fix NO shape/age/gender/expression target worked, so re-tune any face/body/expression/hairline values chosen earlier (details mostly 0.1-0.5). '
      'Do NOT patch add_target yourself; delete any workaround such as fix_targets().')
_cache = {}
def read_pack(rel):
    if rel in _cache: return _cache[rel]
    b = gzip.decompress(open(os.path.join(A, rel), 'rb').read())
    n = struct.unpack('<I', b[4:8])[0]; j = json.loads(b[8:8+n]); o = 8+n
    T = dict(Uint32Array='<u4', Float32Array='<f4', Uint8Array='u1', Uint16Array='<u2')
    r = {a['name']: np.frombuffer(b, T[a['type']], a['length'], o+a['offset']) for a in j['arrays']}
    r['meta'] = j['meta']; _cache[rel] = r; return r
def tex(name):
    for e in ('.jpg', '.png'):
        p = os.path.join(A, 'textures', name+e)
        if os.path.exists(p): return p
    raise FileNotFoundError(name)
CATALOG = json.load(open(os.path.join(A, 'catalog.json')))
def add_target(V, name, w):
    if abs(w) < 1e-4: return False
    t = read_pack('targets.pack'); i = t['meta']['targets'].get(name)
    if i is None: return False
    s, n, sc = i; sl = slice(s, s+n)
    d = np.stack([(t[c+'lo'][sl].astype('u2') | (t[c+'hi'][sl].astype('u2') << 8)).astype('i2') for c in 'xyz'], 1)
    ix = np.cumsum(t['idx'][sl].astype(np.int64))  # indices are delta-encoded
    d = np.cumsum(d.astype(np.int64), 0)  # so are the values
    np.add.at(V, ix, d*sc*w); return True
def _seg(v, stops):
    for (a, na), (b, nb) in zip(stops, stops[1:]):
        if v <= b: f = (v-a)/(b-a); return {na: 1-f, nb: f}
    return {stops[-1][1]: 1.0}
def macro_shape(V, gender=.5, age=.5, muscle=.5, weight=.5, height=.5, proportions=.5, cupsize=.5, firmness=.5, race=None):
    """age: .1875 child, .5 = 25 years, 1.0 = 90 years.  Keep age >= .5 (adults only)."""
    race = race or dict(caucasian=1.0); s = sum(race.values())
    G = {'female': 1-gender, 'male': gender}
    Ag = _seg(max(age, .5), [(.5, 'young'), (1., 'old')])
    M = _seg(muscle, [(0, 'minmuscle'), (.5, 'averagemuscle'), (1, 'maxmuscle')])
    W = _seg(weight, [(0, 'minweight'), (.5, 'averageweight'), (1, 'maxweight')])
    H = _seg(height, [(0, 'minheight'), (.5, ''), (1, 'maxheight')])
    P = _seg(proportions, [(0, 'uncommonproportions'), (.5, ''), (1, 'idealproportions')])
    C = _seg(cupsize, [(0, 'mincup'), (.5, 'averagecup'), (1, 'maxcup')])
    F = _seg(firmness, [(0, 'minfirmness'), (.5, 'averagefirmness'), (1, 'maxfirmness')])
    for g, wg in G.items():
        for a, wa in Ag.items():
            for r, wr in race.items(): add_target(V, f'macrodetails/{r}-{g}-{a}', wg*wa*wr/s)
            for m, wm in M.items():
                for w, ww in W.items():
                    x = wg*wa*wm*ww; k = f'{g}-{a}-{m}-{w}'
                    add_target(V, f'macrodetails/universal-{k}', x)
                    for q, wq in H.items(): q and add_target(V, f'macrodetails/height/{k}-{q}', x*wq)
                    for q, wq in P.items(): q and add_target(V, f'macrodetails/proportions/{k}-{q}', x*wq)
                    if g == 'female':
                        for c, wc in C.items():
                            for f, wf in F.items(): add_target(V, f'breast/{k}-{c}-{f}', x*wc*wf)
PAIRS = [('decr', 'incr'), ('down', 'up'), ('in', 'out'), ('backward', 'forward'), ('concave', 'convex'), ('compress', 'uncompress')]
def detail_shape(V, d):
    """'nose/nose-hump': -1..1 picks -decr/-incr etc. 'eyes/eye-scale' (no l-/r-) applies to both sides."""
    T = read_pack('targets.pack')['meta']['targets']
    for k, v in d.items():
        grp, n = k.rsplit('/', 1); hit = False
        for nm in ([n] if any(t.startswith(f'{grp}/{n}') for t in T) else ['l-'+n, 'r-'+n]):
            if f'{grp}/{nm}' in T: add_target(V, f'{grp}/{nm}', v); hit = True; continue
            for lo, hi in PAIRS:
                if f'{grp}/{nm}-{lo}' in T or f'{grp}/{nm}-{hi}' in T:
                    add_target(V, f'{grp}/{nm}-{hi if v > 0 else lo}', abs(v)); hit = True; break
        if not hit: raise KeyError('unknown target '+k)
def to_bl(V): return np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1)*.1
def make_mesh(name, co, sizes, fv, fuv, uvs, keep=None):
    me = bpy.data.meshes.new(name); sizes = np.asarray(sizes, np.int64); fv = np.asarray(fv, np.int64); fuv = np.asarray(fuv, np.int64)
    st = np.concatenate([[0], np.cumsum(sizes)[:-1]])
    if keep is not None:
        lk = np.repeat(keep, sizes); fv, fuv, sizes = fv[lk], fuv[lk], sizes[keep]; st = np.concatenate([[0], np.cumsum(sizes)[:-1]])
    me.vertices.add(len(co)); me.vertices.foreach_set('co', co.astype('f4').ravel())
    me.loops.add(len(fv)); me.loops.foreach_set('vertex_index', fv.astype('i4'))
    me.polygons.add(len(sizes)); me.polygons.foreach_set('loop_start', st.astype('i4'))
    me.update(calc_edges=True)
    u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', np.asarray(uvs, 'f4').reshape(-1, 2)[fuv].ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(sizes), bool)); me.validate(); me.update()
    ob = bpy.data.objects.new(name, me); return ob
class Human:
    def __init__(self, name, macro=None, detail=None, expression=None, race_expr='caucasian', collection=None, scale=1.0):
        self.name = name; self.parts = {}; self.race_expr = race_expr
        self.col = collection or bpy.data.collections.new(name)
        if self.col.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(self.col)
        b = read_pack('base.pack'); V = b['positions'].reshape(-1, 3).astype('f8').copy()
        macro_shape(V, **(macro or {})); detail_shape(V, detail or {})
        self.V0 = V.copy()                                   # neutral, used for rig + scale + eyes/teeth fit
        self.V = V; self.V = self.express(expression or {})  # with baked expression
        self.ground = self.V0[:13380, 1].min(); self.hidden = np.zeros(len(V), bool)
        self._rig(); self._body()
    def express(self, ex, amount=1.0):
        """Vertices (MH space) for an expression dict of units, e.g. {'eye-left-closure':1}"""
        V = self.V0.copy()
        for k, w in ex.items():
            if not add_target(V, f'expression/units/{self.race_expr}/{k}', w*amount) and abs(w) > 1e-3: raise KeyError(k)
        return V
    def bl(self, V): V = V.copy(); V[:, 1] -= self.ground; return to_bl(V)
    # ---------- skeleton
    def _rig(self):
        b = read_pack('base.pack'); J = {k: self.V0[v].mean(0) for k, v in b['meta']['joints'].items()}
        arm = bpy.data.armatures.new(self.name+'_rig'); ob = bpy.data.objects.new(self.name+'_rig', arm); self.col.objects.link(ob); self.rig = ob
        bpy.context.view_layer.objects.active = ob; bpy.ops.object.mode_set(mode='EDIT')
        P = {k: Vector(self.bl(v[None])[0]) for k, v in J.items()}; E = {}
        for q in b['meta']['bones']:
            e = arm.edit_bones.new(q['name']); e.head = P[q['head']]; e.tail = P[q['tail']]
            if (e.tail-e.head).length < 1e-4: e.tail = e.head+Vector((0, 0, .01))
            E[q['name']] = e
        for q in b['meta']['bones']:
            if q['parent']: E[q['name']].parent = E[q['parent']]
        bpy.ops.object.mode_set(mode='OBJECT'); ob.hide_render = True; ob.data.display_type = 'STICK'
        self.bones = [q['name'] for q in b['meta']['bones']]
        n = len(self.V0); W = np.zeros((n, len(self.bones)), 'f4'); off = b['wOff']; r = np.repeat(np.arange(n), np.diff(off.astype(np.int64)))
        W[r, b['wBone']] = b['wVal']; self.W = W/np.maximum(W.sum(1, keepdims=True), 1e-9)
    def _skin(self, ob, W):
        me = ob.data
        for i, bn in enumerate(self.bones):
            nz = np.nonzero(W[:, i] > 1e-3)[0]
            if len(nz):
                g = ob.vertex_groups.new(name=bn)
                for v in nz: g.add([int(v)], float(W[v, i]), 'REPLACE')
        m = ob.modifiers.new('rig', 'ARMATURE'); m.object = self.rig; m.use_deform_preserve_volume = False
        ob.parent = self.rig
    def pose(self, d, frame=None):
        """{'bone': (rx,ry,rz) degrees about WORLD axes in the rest pose} – X = nod/pitch, Y = roll(side), Z = turn.
        Rotations accumulate down the chain. frame=int inserts keyframes."""
        for bn, r in d.items():
            pb = self.rig.pose.bones[bn]; B = pb.bone.matrix_local.to_3x3()
            R = Euler([math.radians(x) for x in r], 'XYZ').to_matrix()
            pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (B.inverted() @ R @ B).to_quaternion()
            if frame is not None: pb.keyframe_insert('rotation_quaternion', frame=frame)
        bpy.context.view_layer.update()
    # ---------- meshes
    def _body(self):
        b = read_pack('base.pack'); fv = b['faceVerts'].astype(np.int64); n = 13380
        ob = make_mesh(self.name+'_body', self.bl(self.V)[:n], np.full(len(fv)//4, 4), fv, b['faceUVs'], b['uvs'])
        self.col.objects.link(ob); self.body = ob; self.parts['body'] = ob; self._skin(ob, self.W[:n]); self._subsurf(ob, 1, 2)
    def _subsurf(self, ob, v, r):
        m = ob.modifiers.new('subsurf', 'SUBSURF'); m.levels = v; m.render_levels = r; return m
    def proxy(self, file, key, sub=1, V=None, hide_body=True):
        """Fit a proxies/*.pack (clothes, shoes, hair cards, eyes, teeth, brows, lashes, tongue) to this body."""
        p = read_pack('proxies/'+file+'.pack'); V = self.V if V is None else V
        ref = p['refs'].reshape(-1, 3).astype(np.int64); w = p['weights'].reshape(-1, 3); o = p['offsets'].reshape(-1, 3)
        sc = np.array([abs(self.V0[a, i]-self.V0[c, i])/d for i, (a, c, d) in enumerate(p['meta']['scale'])])
        co = (V[ref]*w[..., None]).sum(1)+o*sc
        ob = make_mesh(f'{self.name}_{key}', self.bl(co), p['faceSizes'], p['faceVerts'], p['faceUVs'], p['uvs'])
        self.col.objects.link(ob); self.parts[key] = ob
        W = (self.W[ref]*np.abs(w)[..., None]).sum(1); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); self._skin(ob, W)
        if sub: self._subsurf(ob, 1, sub)
        ob['material_json'] = json.dumps(p['meta'].get('material', {}))
        if hide_body and len(p['deleteVerts']): self.hide(p['deleteVerts'])
        return ob
    def hide(self, verts):
        """mask body verts that lie under clothes"""
        self.hidden[np.asarray(verts, np.int64)] = True; ob = self.body
        g = ob.vertex_groups.get('visible') or ob.vertex_groups.new(name='visible')
        g.remove(list(range(13380))); vis = np.nonzero(~self.hidden[:13380])[0]; g.add([int(i) for i in vis], 1, 'REPLACE')
        if 'mask' not in ob.modifiers:
            m = ob.modifiers.new('mask', 'MASK'); m.vertex_group = 'visible'
            with bpy.context.temp_override(object=ob): bpy.ops.object.modifier_move_to_index(modifier='mask', index=0)
    def shape_key(self, name, ex):
        """expression as shape key on body only (value 0..1) – animate blinks/talking. Relative to baked expression."""
        ob = self.body
        if not ob.data.shape_keys: ob.shape_key_add(name='Basis')
        k = ob.shape_key_add(name=name); D = self.express(ex)-self.V0; k.data.foreach_set('co', self.bl(self.V+D)[:13380].astype('f4').ravel()); k.value = 0; return k
    def standard_parts(self, brows='eyebrow001', lashes='eyelashes01'):
        self.proxy('eyes_high-poly', 'eyes', V=self.V0); self.proxy('teeth_teeth_base', 'teeth', V=self.V); self.proxy('tongue_tongue01', 'tongue', V=self.V)
        if brows: self.proxy('eyebrows_'+brows, 'brows', sub=0)
        if lashes: self.proxy('eyelashes_'+lashes, 'lashes', sub=0)
