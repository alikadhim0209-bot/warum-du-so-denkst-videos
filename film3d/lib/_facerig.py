"""Face rig for motion.py: every MakeHuman expression unit becomes one additive channel that moves skin, teeth, tongue, lashes, brows, beard
and fuzz together.  rig_face(h) once (after skin + hair), then write(h, frames, {unit: values})."""
import numpy as np, bpy
from mathutils import Matrix, Vector
import human as H

UNITS = ['eye-left-closure', 'eye-left-opened-up', 'eye-left-slit', 'eye-right-closure', 'eye-right-opened-up', 'eye-right-slit', 'eyebrows-left-down', 'eyebrows-left-extern-up', 'eyebrows-left-inner-up',
         'eyebrows-left-up', 'eyebrows-right-down', 'eyebrows-right-extern-up', 'eyebrows-right-inner-up', 'eyebrows-right-up', 'mouth-compression', 'mouth-corner-puller', 'mouth-depression', 'mouth-depression-retraction',
         'mouth-elevation', 'mouth-eversion', 'mouth-open', 'mouth-parling', 'mouth-part-later', 'mouth-protusion', 'mouth-pursing', 'mouth-retraction', 'mouth-upward-retraction', 'neck-platysma', 'nose-compression',
         'nose-depression', 'nose-left-dilatation', 'nose-left-elevation', 'nose-right-dilatation', 'nose-right-elevation']
EXTRA = ['tongue-tip', 'tongue-back', 'tongue-out']            # own shapes, tongue mesh only
CHANNELS = UNITS+EXTRA
N = 13380

# ---------------------------------------------------------------- animation data
def fcurve(idb, path, index=0, group=''):
    """F-curve of a datablock (creates action / slot / channelbag)."""
    from bpy_extras import anim_utils
    ad = idb.animation_data or idb.animation_data_create()
    if ad.action is None: ad.action = bpy.data.actions.new(idb.name+'_motion')
    a = ad.action
    if ad.action_slot is None: ad.action_slot = a.slots.new(idb.id_type, idb.name)
    bag = anim_utils.action_ensure_channelbag_for_slot(a, ad.action_slot)
    return bag.fcurves.find(path, index=index) or bag.fcurves.new(path, index=index)
def put(idb, path, index, frames, vals, tol=0.):
    """replace all keys of one channel (linear keys on every sampled frame; the easing is already in the samples)"""
    fc = fcurve(idb, path, index); f = np.asarray(frames, 'f4'); v = np.asarray(vals, 'f4')
    if len(v) > 2:                                             # drop samples inside constant runs
        k = np.ones(len(v), bool); k[1:-1] = (np.abs(v[1:-1]-v[:-2]) > tol) | (np.abs(v[1:-1]-v[2:]) > tol); f, v = f[k], v[k]
    kp = fc.keyframe_points; kp.clear(); kp.add(len(f)); c = np.stack([f, v], 1).ravel(); kp.foreach_set('co', c)
    kp.foreach_set('interpolation', np.ones(len(f), 'i4')); fc.update()

# ---------------------------------------------------------------- build
def _read(ob, key=None):
    d = ob.data.shape_keys.key_blocks[0].data if ob.data.shape_keys else ob.data.vertices; co = np.empty(len(ob.data.vertices)*3, 'f4'); d.foreach_get('co', co); return co.reshape(-1, 3)
def _add_key(ob, name, d):
    if not ob.data.shape_keys: ob.shape_key_add(name='Basis')
    kb = ob.data.shape_keys.key_blocks; k = kb.get('u:'+name) or ob.shape_key_add(name='u:'+name, from_mix=False)
    k.data.foreach_set('co', (_read(ob)+d).astype('f4').ravel()); k.slider_min = -2; k.slider_max = 3; k.value = 0
def _near(P, body, k=4):
    from scipy.spatial import cKDTree
    d, i = cKDTree(body).query(P, k=k); w = 1/np.maximum(d, 1e-4)**2; return i, w/w.sum(1, keepdims=True)
def _rigid(A, B):
    """best rigid motion A -> B"""
    a, b = A.mean(0), B.mean(0); U, _, Vt = np.linalg.svd((A-a).T@(B-b)); S = np.diag([1, 1, np.sign(np.linalg.det(Vt.T@U.T))]); R = Vt.T@S@U.T; return R, b-R@a

def unit_deltas(h):
    if hasattr(h, '_ud'): return h._ud
    o = {}
    for u in UNITS:
        V = np.zeros_like(h.V0); H.add_target(V, f'expression/units/{h.race_expr}/{u}', 1.); o[u] = V
    h._ud = o; return o

def _seat_teeth(h, body, D):
    """MakeHuman's upper incisors end above the lip line, so a speaking mouth shows only the lower row. Move both rows (and the tongue) down and slightly forward."""
    ob = h.parts.get('teeth')
    if ob is None or ob.data.get('seated') or ob.data.shape_keys: return
    import skin; L = skin.topo()['lips'][1]; r = body[L]; m = r[np.abs(r[:, 0]-r[:, 0].mean()) < .005]; seam, ly = float(np.median(m[:, 2])), float(m[:, 1].mean())
    co = _read(ob); p = H.read_pack('proxies/teeth_teeth_base.pack')
    if len(p['refs'])//3 != len(co): return
    ref = p['refs'].reshape(-1, 3).astype(np.int64); d = H.to_bl((unit_deltas(h)['mouth-open'][ref]*p['weights'].reshape(-1, 3)[..., None]).sum(1)); up = co[np.linalg.norm(d, axis=1) < .004]
    f = up[np.abs(up[:, 0]) < .010]; f = f[f[:, 1] < f[:, 1].min()+.005]; dz = float(np.clip(seam-.0024-f[:, 2].min(), -.0055, 0)); dy = float(np.clip(ly+.0040-f[:, 1].min(), -.002, 0))
    for part in ('teeth', 'tongue'):
        if part in h.parts: o = h.parts[part]; c = _read(o)+np.array([0, dy, dz], 'f4'); o.data.vertices.foreach_set('co', c.astype('f4').ravel()); o.data['seated'] = 1; o.data.update()

def rig_face(h):
    """idempotent"""
    if h.body.get('face_rig'): return
    U = unit_deltas(h); D = {u: H.to_bl(U[u])[:N] for u in UNITS}; body = _read(h.body); vis = np.ones(N, bool)
    for u in UNITS: _add_key(h.body, u, D[u])
    _seat_teeth(h, body, D)
    # --- teeth: upper row fixed to the skull, lower row rigid with the jaw
    jaw = None
    if 'teeth' in h.parts:
        ob = h.parts['teeth']; co = _read(ob); p = H.read_pack('proxies/teeth_teeth_base.pack')
        if len(p['refs'])//3 == len(co):
            ref = p['refs'].reshape(-1, 3).astype(np.int64); w = p['weights'].reshape(-1, 3); d = H.to_bl((U['mouth-open'][ref]*w[..., None]).sum(1)); low = np.linalg.norm(d, axis=1) > .004
            R, t = _rigid(co[low], (co+d)[low]); d = np.zeros_like(co); d[low] = co[low]@R.T+t-co[low]; _add_key(ob, 'mouth-open', d); jaw = (R, t); h.lower_teeth = low
    if 'tongue' in h.parts and jaw:
        ob = h.parts['tongue']; co = _read(ob); R, t = jaw; _add_key(ob, 'mouth-open', co@R.T+t-co); y0, y1 = co[:, 1].min(), co[:, 1].max(); s = 1-(co[:, 1]-y0)/(y1-y0)   # s=1 at the tip
        tip = np.clip((s-.45)/.5, 0, 1)**1.3; back = np.exp(-((s-.35)/.22)**2); z = np.zeros((len(co), 3), 'f4')
        a = z.copy(); a[:, 2] = tip*.0125; a[:, 1] = tip*.0015; _add_key(ob, 'tongue-tip', a)
        a = z.copy(); a[:, 2] = back*.010; a[:, 1] = .004*back; _add_key(ob, 'tongue-back', a)
        a = z.copy(); a[:, 1] = -.010*np.clip(s*1.4, 0, 1); a[:, 2] = .002*tip; _add_key(ob, 'tongue-out', a)
    # --- everything that grows on the face
    for part in ('lashes', 'brows', 'beard', 'fuzz'):
        ob = h.parts.get(part)
        if ob is None: continue
        if ob.type == 'MESH':
            co = _read(ob); i, w = _near(co, body)
            for u in UNITS:
                if part == 'lashes' and u.startswith('mouth') or 'closure' in u and ob.data.shape_keys and 'blink' in ob.data.shape_keys.key_blocks: continue
                d = (D[u][i]*w[..., None]).sum(1)
                if np.abs(d).max() > 1e-4: _add_key(ob, u, d)
        elif ob.type == 'CURVES':
            c = ob.data; n = len(c.points); P = np.empty(n*3, 'f4'); c.attributes['position'].data.foreach_get('vector', P); P = P.reshape(-1, 3); st = np.empty(len(c.curves)+1, 'i4'); c.curve_offset_data.foreach_get('value', st)
            i, w = _near(P[st[:-1]], body); cid = np.repeat(np.arange(len(st)-1), np.diff(st)); us = []
            for u in UNITS:
                d = (D[u][i]*w[..., None]).sum(1)
                if np.linalg.norm(d, axis=1).max() < 4e-4: continue
                at = c.attributes.get('u:'+u) or c.attributes.new('u:'+u, 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', d[cid].astype('f4').ravel()); us.append(u)
            _curve_mod(ob, us)
    h.body['face_rig'] = 1

def _curve_mod(ob, us):
    ng = bpy.data.node_groups.new(ob.name+'_face', 'GeometryNodeTree'); ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    I, O = ng.nodes.new('NodeGroupInput'), ng.nodes.new('NodeGroupOutput'); sp = ng.nodes.new('GeometryNodeSetPosition'); acc = None
    for u in us:
        a = ng.nodes.new('GeometryNodeInputNamedAttribute'); a.data_type = 'FLOAT_VECTOR'; a.inputs['Name'].default_value = 'u:'+u; v = ng.nodes.new('ShaderNodeValue'); v.name = 'u:'+u; v.outputs[0].default_value = 0.
        m = ng.nodes.new('ShaderNodeVectorMath'); m.operation = 'SCALE'; ng.links.new(a.outputs['Attribute'], m.inputs[0]); ng.links.new(v.outputs[0], m.inputs['Scale'])
        if acc is None: acc = m.outputs[0]
        else: s = ng.nodes.new('ShaderNodeVectorMath'); s.operation = 'ADD'; ng.links.new(acc, s.inputs[0]); ng.links.new(m.outputs[0], s.inputs[1]); acc = s.outputs[0]
    ng.links.new(I.outputs[0], sp.inputs['Geometry']); ng.links.new(sp.outputs[0], O.inputs[0])
    if acc: ng.links.new(acc, sp.inputs['Offset'])
    md = ob.modifiers.new('face', 'NODES'); md.node_group = ng

def targets(h, u):
    """[(id datablock, rna path)] of one channel"""
    out = []; nm = 'u:'+u
    for part in ('body', 'teeth', 'tongue', 'lashes', 'brows', 'beard', 'fuzz'):
        ob = h.parts.get(part)
        if ob is None: continue
        if ob.type == 'MESH' and ob.data.shape_keys and nm in ob.data.shape_keys.key_blocks: out.append((ob.data.shape_keys, f'key_blocks["{nm}"].value'))
        elif ob.type == 'CURVES' and 'face' in ob.modifiers and nm in ob.modifiers['face'].node_group.nodes: out.append((ob.modifiers['face'].node_group, f'nodes["{nm}"].outputs[0].default_value'))
    return out
def write(h, frames, ch):
    """ch = {channel: array over frames}. Missing channels are left alone."""
    for u, v in ch.items():
        for idb, path in targets(h, u): put(idb, path, 0, frames, v, 1e-5)
    la = h.parts.get('lashes'); kb = la.data.shape_keys.key_blocks if la is not None and la.type == 'MESH' and la.data.shape_keys else {}
    if 'blink' in kb and 'eye-left-closure' in ch: put(la.data.shape_keys, 'key_blocks["blink"].value', 0, frames, np.clip((ch['eye-left-closure']+ch['eye-right-closure'])/2/.93, 0, 1.1), 1e-5)
def set_now(h, ch):
    """static values (tests)"""
    for u in CHANNELS:
        for idb, path in targets(h, u):
            v = float(ch.get(u, 0))
            if 'key_blocks' in path: idb.key_blocks['u:'+u].value = v
            else: idb.nodes['u:'+u].outputs[0].default_value = v; idb.update_tag()
    la = h.parts.get('lashes')
    if la is not None and la.type == 'MESH' and la.data.shape_keys and 'blink' in la.data.shape_keys.key_blocks: la.data.shape_keys.key_blocks['blink'].value = (ch.get('eye-left-closure', 0)+ch.get('eye-right-closure', 0))/2
