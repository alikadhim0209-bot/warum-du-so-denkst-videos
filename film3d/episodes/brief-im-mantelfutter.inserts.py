"""Own close-ups of this film: key, ring and tag lie on the skin.  From film3d/:  python3 episodes/brief-im-mantelfutter.inserts.py [s16 ..] [w=720] [spp=28] [out=dir] [film=1 [nur=0,12]]"""
import sys, os, math, json, time
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_regie as Q, props_dinge as D, inserts
SL = 'brief-im-mantelfutter'
ALT = Q.R[SL+'/s16']
def liegt(S, d):
    """tag, ring and key hang together and each of them lies on the palm, tilted like the skin below it"""
    ALT(S, d); o = next(q for q in bpy.data.objects if q.get('prop') == 'schluessel' or q.name.startswith('schluessel')); me = o.data; c = p.bounds(o).astype('f8').copy()
    nb = [[] for _ in c]; [nb[a].append(b) or nb[b].append(a) for a, b in (tuple(e.vertices) for e in me.edges)]; los = np.full(len(c), -1); k = 0
    for i in range(len(c)):
        if los[i] >= 0: continue
        st = [i]; los[i] = k
        while st:
            for j in nb[st.pop()]:
                if los[j] < 0: los[j] = k; st.append(j)
        k += 1
    art = np.zeros(len(c), int)      # 0 ring, 1 tag, 2 key
    for i in range(k):
        q = c[los == i]; m = (q.min(0)+q.max(0))/2; art[los == i] = 1 if m[2] > .015 else 0 if abs(m[2]) < .004 and np.hypot(q[:, 0], q[:, 2]).min() > .010 else 2
    print('parts', k, [int((art == i).sum()) for i in range(3)]); c[art == 1, 2] -= .0025; c[art == 2, 2] += .0072; c[art == 2, 0] -= .002
    M = np.array(o.matrix_world); W = c @ M[:3, :3].T+M[:3, 3]; o.hide_viewport = True; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene
    def haut(x, y): h, l, *_ = sc.ray_cast(dg, Vector((x, y, 1.)), Vector((0, 0, -1))); return l.z if h else np.nan
    up = M[:3, :3] @ np.array((0, -1., 0)); s = np.sign(up[2]) or 1.
    for a, dz in ((2, 0.), (1, 0.), (0, .0009)):
        i = np.where(art == a)[0]; q = W[i]; g = np.random.default_rng(1).choice(len(i), min(300, len(i)), False); xy = q[g, :2]; z = np.array([haut(*v) for v in xy]); ok = np.isfinite(z) & (z > np.nanmedian(z)-.03); A = np.c_[xy, np.ones(len(xy))]; f = np.linalg.lstsq(A[ok], z[ok], rcond=None)[0]; r = float((z[ok]-A[ok] @ f).max()); m = q[:, 2].min()
        mz = np.median(q[:, 2]); n = np.array((-f[0], -f[1], 1.)); n /= np.linalg.norm(n); e = q-np.array((0, 0, m)); W[i] = np.c_[q[:, :2], q[:, :2] @ f[:2]+f[2]+min(r, .0016)-.0006+dz]+n*e[:, 2:]
        print('part', a, 'tilt', np.degrees(np.arctan(np.hypot(*f[:2]))).round(1), 'highest skin above plane mm', round(r*1000, 2))
    me.vertices.foreach_set('co', ((W-M[:3, 3]) @ np.linalg.inv(M[:3, :3]).T).astype('f4').ravel()); me.update(); o.hide_viewport = False
EIGEN = dict(s16=liegt); BEW = {}
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json')); od = O.get('out') or R+'/inserts'
    for s in e['shots']:
        if s['id'] not in EIGEN or (A and s['id'] not in A): continue
        t = time.time(); id = f"{SL}/{s['id']}"; Q.R[id] = EIGEN[s['id']]; x = dict(slug=SL, shot=s['id'], insert=s['insert'])
        if O.get('film'):
            import props_bewegt as V
            if s['id'] in BEW: V.B[id] = BEW[s['id']]
            if id in V.B: V.film(x, f'{od}/{id}', int(O.get('w', 720)), int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
        else: inserts.eins(x, f'{od}/{id}.jpg', int(O.get('w', 720)), int(O.get('spp', 28)))
        print('OK', s['id'], round(time.time()-t), 's', flush=True)
