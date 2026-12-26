"""Old wool coat (dark green, brown satin lining) as a prop: folded lengthwise and draped over a forearm ('arm'), or hung over a chair back ('stuhl').
'arm' = real cloth simulation, once, saved in assets/props/mantel_arm.npz.   Bake again:  python3 lib/props_mantel.py arm
make: props.make('mantel', farbe='dunkelgruen', form='arm').   'arm': origin = middle of the forearm, forearm along X (elbow at +X), front -Y, up +Z.
'stuhl': origin = middle of the upper edge of the chair back (width along X), the coat front looks to -Y (outer side of the chair)."""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from mathutils import Vector
AS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'props')
# arm: rod radius, half length, coat length, folded width, gathered width, length hanging in front (collar side)
FORM = dict(arm=dict(r=.056, L=1.02, B=.38, g=.62, vorn=.44, stange=.30))
NS, NQ, NT, NK = 84, 76, 40, 28
def _mesh(name, V, wrap=False):
    n, m = V.shape[:2]; F = [(i*m+j, i*m+(j+1) % m, (i+1)*m+(j+1) % m, (i+1)*m+j) for i in range(n-1) for j in range(m if wrap else m-1)]
    me = bpy.data.meshes.new(name); me.from_pydata(V.reshape(-1, 3).tolist(), [], F); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob
def _run(ob, rest, frames, pin=None, bend=1.2, kick=None, selfd=.004):
    ob.shape_key_add(name='Basis'); k = ob.shape_key_add(name='rest'); k.data.foreach_set('co', rest.astype('f4').ravel()); k.value = 0
    if pin is not None: g = ob.vertex_groups.new(name='pin'); g.add([int(i) for i in pin], 1., 'REPLACE')
    c = ob.modifiers.new('cloth', 'CLOTH'); s = c.settings; s.quality = 5; s.mass = .35; s.tension_stiffness = s.compression_stiffness = 18; s.shear_stiffness = 8; s.bending_stiffness = bend; s.tension_damping = s.compression_damping = 10; s.shear_damping = 8; s.bending_damping = 1.; s.air_damping = 3.; s.rest_shape_key = k
    if pin is not None: s.vertex_group_mass = 'pin'
    q = c.collision_settings; q.collision_quality = 2; q.distance_min = .004; q.use_self_collision = selfd is not None; q.self_distance_min = selfd or .004; q.self_friction = 12; q.friction = 40
    c.point_cache.frame_start = 1; c.point_cache.frame_end = frames; sc = bpy.context.scene; sc.frame_end = frames
    for f in range(1, frames+1): sc.frame_set(f); f % 10 or print("  Bild", f, flush=True)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); V = np.empty(len(ob.data.vertices)*3, 'f4'); e.data.vertices.foreach_get('co', V); return V.reshape(-1, 3)
def _coll(ob, fr=40): ob.modifiers.new('c', 'COLLISION'); ob.collision.thickness_outer = .004; ob.collision.cloth_friction = fr
def bake(form):
    import common, time; common.reset(); f = FORM[form]; t0 = time.time(); r, L, B = f['r'], f['L'], f['B']; g = np.random.default_rng(4)
    x = np.linspace(-f['stange'], f['stange'], 40); th = np.linspace(0, 2*math.pi, 33)[:-1]; ry = r if form == 'arm' else .012; rod = np.stack([np.broadcast_to(x[:, None], (40, 32)), ry*np.cos(th)[None]*np.ones((40, 1)), r*np.sin(th)[None]*np.ones((40, 1))], -1)
    if form == 'stuhl': rod[..., 2] -= r          # flat board with rounded upper edge
    o = _mesh('stange', rod, True); _coll(o)
    if form == 'stuhl': w = _mesh('brett', np.array([[(a, b, -.018), (a, b, -.44)] for a, b in ((-.2, -.011), (.2, -.011), (.2, .011), (-.2, .011), (-.2, -.011))])); _coll(w)
    s = np.linspace(0, L, NS); q = np.linspace(-1, 1, NQ); hw = B*(.80+.20*np.clip(s/.22, 0, 1))[:, None]          # narrower at the neck
    flat = np.stack([hw*q[None], np.broadcast_to(s[:, None], (NS, NQ)), np.zeros((NS, NQ))], -1)          # cut, unfolded
    # folded lengthwise round q=0, gathered in waves
    a = np.abs(q); u = a*B*f['g']-B*f['g']/2; gz = .019*np.sin(a*13+.6)+.008*np.sin(a*24+2); lay = np.sign(q)*np.minimum(.013, .22*a); X = np.broadcast_to(-u[None], (NS, NQ)).copy(); X[:, q > 0] += .022; Y = np.broadcast_to((s-f['vorn'])[:, None], (NS, NQ)); Z = r+.030+gz[None]*(1+.25*np.sin(s*7))[:, None]+lay[None]+.02
    if form == 'stuhl': Z = Z-r
    tmp = f'{AS}/../../cache/work/mantel_{form}.npy'
    if os.path.exists(tmp): M = np.load(tmp); ob = _mesh('mantel', M)
    else: ob = _mesh('mantel', np.stack([X, Y, Z], -1)); M = _run(ob, flat.reshape(-1, 3), 70, bend=1.5).reshape(NS, NQ, 3); np.save(tmp, M)
    from scipy.ndimage import gaussian_filter1d as gf; M = gf(gf(M, 1.1, axis=0, mode='nearest'), 1.1, axis=1, mode='nearest')
    print('Mantel', round(time.time()-t0), 's', M.reshape(-1, 3).min(0), M.reshape(-1, 3).max(0), flush=True)
    bpy.data.objects.remove(ob); fix = _mesh('fest', M); _coll(fix, 25); fix.modifiers.new('d', 'SOLIDIFY')
    # sleeve: hangs down between the two halves, only its lower part shows under the front edge
    LS = .56; t = np.linspace(0, 1, NT)[:, None]; ph = np.linspace(0, 2*math.pi, NK+1)[:-1][None]; rr = .080-.020*t; p0 = (-.055, 0, -.17); out = q > 0
    rest = np.stack([rr*np.cos(ph), -np.broadcast_to(t*LS, (NT, NK)), rr*np.sin(ph)], -1); ini = np.stack([p0[0]+rr*np.cos(ph)*.92, p0[1]+rr*.40*np.sin(ph)-.02*t, np.broadcast_to(p0[2]+.02-.97*t*LS, (NT, NK))], -1)
    so = _mesh('aermel', ini, True); A = _run(so, rest.reshape(-1, 3), 50, pin=np.arange(NK*2), bend=3.).reshape(NT, NK, 3); A = gf(gf(A, 1.2, axis=0, mode='nearest'), 1.2, axis=1, mode='wrap')
    np.savez_compressed(f'{AS}/mantel_{form}.npz', m=M.astype('f2'), a=A.astype('f2'), s=s, w=hw, out=int(out[-1])); print('fertig', round(time.time()-t0), 's', A.reshape(-1, 3).min(0), flush=True)
# ------------------------------------------------------------------ object
def _up(V, k=2, wrap=False):
    from scipy.ndimage import map_coordinates
    n, m = V.shape[:2]; W = np.concatenate([V, V[:, :1]], 1) if wrap else V; a, b = np.meshgrid(np.linspace(0, n-1, n*k), np.linspace(0, W.shape[1]-1, W.shape[1]*k), indexing='ij'); return np.stack([map_coordinates(W[..., c], [a, b], order=3, mode='grid-wrap' if False else 'nearest') for c in range(3)], -1)
def _nor(V, wrap=False):
    if wrap: V = np.concatenate([V[:, -3:-1], V, V[:, 1:3]], 1)
    n = np.cross(np.gradient(V, axis=0), np.gradient(V, axis=1)); n /= np.linalg.norm(n, axis=-1, keepdims=True)+1e-9; return n[:, 2:-2] if wrap else n
def mantel(farbe='#38493b', futter='#7a5f3c', form='arm', **k):
    import props as p, props_dinge as D
    if farbe in ('dunkelgruen', '#2f4a38'): farbe = '#38493b'          # worn, a bit greyer than mantel_offen
    if form == 'stuhl':
        import bmesh; o = D.mantel_haengend(farbe=farbe, L=.80, B=.47); m = bmesh.new(); m.from_mesh(o.data); st = [i for i, x in enumerate(o.data.materials) if x and 'stahl' in x.name]; bmesh.ops.delete(m, geom=[q for q in m.faces if q.material_index in st], context='FACES'); m.to_mesh(o.data); m.free(); return o          # without the hook
    f = f'{AS}/mantel_{form}.npz'; d = np.load(f); M = _up(d['m'].astype('f8')); A = _up(d['a'].astype('f8'), wrap=True); wo = D.wolle(farbe); st = p.pbr('futter'+futter, futter, .30, var=.10, bump=.25, bscale=1800, rvar=.06, spec=.7); b = p.MB(1); n, m = M.shape[:2]
    N = _nor(M); mid = M[:, m//2-6:m//2+6].mean((0, 1)); c = M.mean((0, 1)); fold = N[:, m//2-4:m//2+4].mean((0, 1)); N = N*(1 if fold @ (mid-c) > 0 else -1)          # outside of the fold points away from the middle
    s = np.linspace(0, d['s'][-1], n); q = np.linspace(-1, 1, m); w = np.interp(s, d['s'], d['w'][:, 0])[:, None]; uv = np.stack([w*q[None], np.broadcast_to(s[:, None], (n, m))], -1); T = .0022
    O, I = M+N*T, M-N*T; b.grid(O, wo, uv, True); z = int(n*.09); [b.grid(I[a_], m_, uv[a_], True, flip=True) for a_, m_ in ((slice(0, z), st), (slice(z-1, n-z+1), wo), (slice(n-z, n), st))]          # lining only where one can look in
    e = max(4, int(.055/(2*w.mean()/m)))          # wool facing along the front edges, inside
    for a_, z_ in ((slice(0, e), 1), (slice(m-e, m), -1)): b.grid(I[:, a_]-N[:, a_]*.0012, wo, uv[:, a_], True, flip=True)
    h = int(.035/(s[-1]/n)); b.grid(I[-h:]-N[-h:]*.0010, wo, uv[-h:], True, flip=True)
    for E1, E2, uu in ((O[:, 0], I[:, 0]-N[:, 0]*.0012, uv[:, 0]), (O[:, -1], I[:, -1]-N[:, -1]*.0012, uv[:, -1]), (O[0], I[0], uv[0]), (O[-1], I[-1]-N[-1]*.001, uv[-1])):
        mm = (E1+E2)/2; ou = np.gradient(mm, axis=0); R = np.stack([E1, mm+(mm-mm), E2]); b.grid(R, wo, np.stack([uu, uu+.002, uu+.004]), True)
    # sleeve with cuff and lining edge
    NA = _nor(A, True); ca = A.mean(1, keepdims=True); NA = NA*np.sign((NA*(A-ca)).sum()); la = np.linspace(0, .56, len(A)); ua = np.linspace(0, .40, A.shape[1]); UA = np.stack(np.meshgrid(ua, la), -1); Ao = A+NA*.0015; b.grid(Ao, wo, UA, True); b.grid(A-NA*.0015, wo, UA, True, flip=True); b.grid(np.stack([Ao[-1], (A-NA*.0015)[-1]]), wo, np.stack([UA[-1], UA[-1]+.003]), True)
    kc = int(.075/(.56/len(A))); fl = np.clip(np.linspace(0, 1, kc)*12, 0, 1)[:, None, None]; Cu = Ao[-kc:]+NA[-kc:]*.0045*fl; b.grid(Cu, wo, UA[-kc:]+.2, True); b.grid(np.stack([Cu[-1], Ao[-1]]), wo, np.stack([UA[-1], UA[-1]+.004]), True)
    # buttons on the outer front edge
    J = m-1-int(.028/(2*w.mean()/m)) if d['out'] else int(.028/(2*w.mean()/m))
    for i in range(4):
        r = int(n*(.24+.17*i)); nn = N[r, J]; pt = O[r, J]+nn*.0025; R3 = np.array(Vector(nn).to_track_quat('Z', 'Y').to_matrix()); p.sph(b, pt, .0115, p.pbr('knopf_m', '#2a1c12', .25, coat=.5), 28, 14, sq=(1, 1, .26), rot=R3)
    return p.done(b, 'mantel', (0, 0, 0), form=form)
if __name__ == '__main__':
    for x in sys.argv[1:]: bake(x)
