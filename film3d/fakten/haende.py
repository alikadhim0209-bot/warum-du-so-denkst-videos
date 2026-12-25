"""Hand check for the fact films. Builds every shot, steps through the frames and measures whether hands go through things or float beside them. Run from film3d/:
 python3 fakten/haende.py <slug> [s3 s4 ..] [schritt=6] [bilder=2] [px=500] [spp=6] [kerne=4] [res=.7]
Result: a table in the terminal, out/haende/<slug>.json, and out/haende/<slug>.jpg = large crops of the hands seen through the film camera (worst frame first, then the middle of the shot),
labelled shot, frame, depth in mm; the red ring marks the deepest point. Hair is switched off in these crops (faster), so a bald head here is no fault. LOOK at the sheet: numbers do not see a wrong left/right hand, a bent wrist or a strange gesture.
How hands are found: (1) meshes with the finger bones of the kit as vertex groups (all people, props_hand.hand); (2) objects marked  o['hand'] = 1  (own models: do this for every hand you
 model or join yourself; 'L' / 'R' is allowed as value); (3) mesh objects whose name starts with hand / finger / daumen / faust.  o['hand'] = 0 takes an object out.
What is ignored: the arm's own sleeve, things completely inside a hand (bones of a glass hand), glow / air / gas, objects with  o['durch'] = 1  (things that MAY go through a hand, e.g. a needle).
What the numbers mean (mm at the size of a real hand, whatever the scale of the scene):
 TIEFE   how far skin is inside a thing or a thing inside the skin. up to 2 = pressed on, fine; 2-4 = look at it; above 4 = visible, repair it.
 eigen   the same against the own body, own clothes and own other hand (soft: above 12 = look; hands resting beside a coat measure up to 11).
 SPALT   for a thing that is held (attached with motion.attach, or thumb and a finger next to it): air under the closest finger / the thumb. above 3 = the thing floats.
Repair: lib/props_hand.py greifen(..) and motion.attach close the fingers onto the surface by themselves, see docs in those files."""
import sys, os, json, math, subprocess, time, re, traceback
HIER = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HIER); AUS = ROOT+'/out/haende'
for p in (HIER, ROOT, ROOT+'/lib'):
    if p not in sys.path: sys.path.insert(0, p)
import numpy as np
SOLL, ROT, EIGEN, LUFT = 2., 4., 12., 3.                 # limits in mm
FN = {1: 'Daumen', 2: 'Zeige', 3: 'Mittel', 4: 'Ring', 5: 'Klein', 0: 'Handteller'}
RX = re.compile(r'^(finger[1-5]-[1-3]|wrist|metacarpal[1-4])\.([LR])$'); ARM = ('finger', 'wrist', 'metacarpal', 'lowerarm', 'upperarm', 'clavicle', 'shoulder')
NAME = re.compile(r'^(l_|r_|linke_?|rechte_?)?(hand|finger|daumen|faust)(?!y|tuch|lauf|tasche|griff|schrift|werk|muenz|hut|abdruck|ring)', re.I)
WEG = re.compile(r'(licht|halo|glimm|luft|strom|rauch|dampf|gas|nebel|blitz|glow|staub|pfeil|welle|ring_|tropf|funk)', re.I)
def _np(me, m=None):
    n = len(me.vertices); v = np.empty(n*3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3).astype('f8')
    if m is not None: v = v @ np.array(m.to_3x3()).T+np.array(m.translation)
    return v
def _tri(me): me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles)*3, 'i4'); me.loop_triangles.foreach_get('vertices', t); return t.reshape(-1, 3)
def _sicht(o, sc):
    """renders at the current frame?"""
    if o.hide_render: return False
    if o.scale.length < 1e-6 or max(abs(x) for x in o.matrix_world.to_scale()) < 1e-7: return False
    return not o.users_collection or any(not c.hide_render for c in o.users_collection)
def _gew(me, o, rx=RX):
    """per vertex: dominant hand bone (index into names) and the hand / arm weight per side"""
    nm = {g.index: g.name for g in o.vertex_groups}; n = len(me.vertices); H = {'L': np.zeros(n), 'R': np.zeros(n)}; A = {'L': np.zeros(n), 'R': np.zeros(n)}; dom = np.full(n, '', object); bw = np.zeros(n); tot = np.full(n, 1e-9)
    info = {i: (s[-1] if s[-2:] in ('.L', '.R') else None, bool(rx.match(s)), s.startswith(ARM), s) for i, s in nm.items()}
    for v in me.vertices:
        for g in v.groups:
            q = info.get(g.group)
            if q is None or q[0] is None and not q[3][-2:-1].isdigit() and q[3] not in ('head', 'jaw', 'neck'): continue
            tot[v.index] += g.weight
            if q[2]: A[q[0]][v.index] += g.weight
            if q[1]:
                H[q[0]][v.index] += g.weight
                if g.weight > bw[v.index]: bw[v.index] = g.weight; dom[v.index] = q[3]
    return {s: H[s] for s in 'LR'}, {s: A[s]/np.maximum(tot, A[s]) for s in 'LR'}, dom
class Ding:
    """surface with BVH in world space; rebuilt only when it changed"""
    def __init__(s, V, T):
        from mathutils.bvhtree import BVHTree
        s.V, s.T = V, T; s.lo, s.hi = V.min(0), V.max(0); s.tree = BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True); a = V[T]; s.gr = float(np.linalg.norm(s.hi-s.lo))
        K = np.round((V-s.lo)/max(1e-9, s.gr)*2e5).astype(np.int64); _, w = np.unique(K[:, 0] << 40 | K[:, 1] << 20 | K[:, 2], return_inverse=True); t = w.reshape(-1)[T]; e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); e = e[e[:, 0] != e[:, 1]]
        _, c = np.unique(e[:, 0]*(len(V)+1)+e[:, 1], return_counts=True); s.zu = len(c) > 0 and float(np.mean(c % 2 == 0)) > .985; vol = float(np.einsum('ij,ij->', a[:, 0]-s.lo, np.cross(a[:, 1]-s.lo, a[:, 2]-s.lo))); s.sinn = 1 if vol >= 0 else -1
    def innen(s, P):
        from mathutils import Vector
        o = np.zeros(len(P), int); R = [Vector(d).normalized() for d in ((.31, .52, .795), (-.61, .27, -.744), (.12, -.93, .347))]; eps = s.gr*1e-6+1e-9
        for i, p in enumerate(P):
            for k, d in enumerate(R):
                if k == 2 and o[i] in (0, 2): break
                q = Vector(p); n = 0
                while n < 40:
                    h = s.tree.ray_cast(q, d)
                    if h[0] is None: break
                    n += 1; q = h[0]+d*eps
                o[i] += n % 2
        return o >= 2
class Pruefer:
    def __init__(s):
        import bpy; s.sc = bpy.context.scene; s.gew = {}; s.dc = {}; s.uebersprungen = {}; s.typ = {}
        for o in bpy.data.objects:                                         # hair, brows, fibres are not needed for measuring
            if o.type == 'CURVES' or re.search(r'(hair|haar|fuzz|lash|brow|stubble|bart)', o.name, re.I) and o.type in ('MESH', 'CURVE', 'CURVES') and not o.children:
                try: o.hide_viewport = True
                except Exception: pass
    def netz(s, o, dg):
        ev = o.evaluated_get(dg); me = ev.to_mesh()
        if me is None or not len(me.polygons): ev.to_mesh_clear(); return None
        return ev, me
    def haende(s, dg):
        """[dict(ob, seite, V, T, knochen, ..)] in the current frame"""
        import bpy; o_ = []
        for o in s.sc.objects:
            try:
                if o.type != 'MESH' or not _sicht(o, s.sc) or o.hide_viewport: continue
                t = o.get('hand')
                if t is not None and not t: continue
                g = any(v.name.startswith('finger3-3.') for v in o.vertex_groups); arm = next((m.object for m in o.modifiers if m.type == 'ARMATURE' and m.object), None)
                if g and arm is not None and not (o.name.endswith('_body') or t or len(o.data.materials) and 'skin' in (o.data.materials[0] or o).name.lower()): continue      # sleeves, gloves with weights
                if not (g and arm) and t is None and not NAME.match(o.name): continue
                x = s.netz(o, dg)
                if x is None: continue
                ev, me = x; V = _np(me, ev.matrix_world); T = _tri(me)
                if g and arm is not None:
                    k = (o.name, len(V))
                    if k not in s.gew: s.gew[k] = _gew(me, o)
                    H, A, dom = s.gew[k]; pb = arm.pose.bones
                    for sd in 'LR':
                        m = H[sd] > .5; tm = m[T].all(1)
                        if m.sum() < 60: continue
                        ix = np.nonzero(m)[0]; re_ = np.full(len(V), -1); re_[ix] = np.arange(len(ix)); M = np.array(arm.matrix_world); K = {}
                        for b in pb:
                            if RX.match(b.name) and b.name.endswith(sd): K[b.name] = [(M @ np.array([*p, 1.]))[:3] for p in (b.head, b.tail)]
                        o_.append(dict(ob=o, arm=arm, seite=sd, V=V[ix], T=re_[T[tm]], dom=dom[ix], K=K, mm=1000/max(1e-9, arm.matrix_world.to_scale()[0]), art='Skelett'))
                elif len(V) >= 60:
                    d = V.max(0)-V.min(0); mm = float(o['mm']) if 'mm' in o else 185/max(1e-9, float(d.max()))
                    o_.append(dict(ob=o, arm=None, seite=t if isinstance(t, str) else '', V=V, T=T, dom=np.full(len(V), '', object), K={}, mm=mm, art='Marke' if t is not None else 'Name'))
                ev.to_mesh_clear()
            except Exception as e: s.uebersprungen[o.name] = f'Hand: {e!r}'[:120]
        return o_
    def dinge(s, dg, lo, hi, namen):
        """obstacles near the box lo..hi"""
        import bpy; o_ = []
        for o in s.sc.objects:
            if o.type not in ('MESH', 'CURVE', 'SURFACE', 'FONT', 'META') or o.name in namen or o.hide_viewport or o.name in s.uebersprungen or o.get('durch') or o.get('hand') == 0 and o.get('hand') is not None or not _sicht(o, s.sc): continue
            try:
                if o.name.startswith('aermel') or WEG.search(o.name) or (o.data.materials and o.data.materials[0] and WEG.search(o.data.materials[0].name)): continue
                ev = o.evaluated_get(dg); M = ev.matrix_world; B = np.array([tuple(M @ __import__('mathutils').Vector(c)) for c in ev.bound_box])
                if (B.min(0) > hi).any() or (B.max(0) < lo).any(): continue
                x = s.netz(o, dg)
                if x is None: continue
                if len(x[1].polygons) > 250000:                                     # huge mesh (fine relief of a coin): only the part near the hands counts
                    V = _np(x[1], M); T = _tri(x[1]); x[0].to_mesh_clear(); g = ((V > lo) & (V < hi)).all(1); T = T[g[T].any(1)]
                    if len(T) > 1200000: s.uebersprungen[o.name] = f'{len(T)} Dreiecke an der Hand, zu gross'; continue
                    if len(T): u, w = np.unique(T, return_inverse=True); o_.append((o, Ding(V[u], w.reshape(-1, 3)), None))
                    continue
                ev, me = x; V = _np(me, M); key = hash(V.tobytes()); c = s.dc.get(o.name)
                if c is None or c[0] != key:
                    T = _tri(me)
                    if len(T) > 600000: s.uebersprungen[o.name] = f'{len(T)} Dreiecke, zu gross'; ev.to_mesh_clear(); continue
                    G = _gew(me, o)[1] if any(v.name.startswith(('lowerarm', 'wrist')) for v in o.vertex_groups) and (o.name, len(V)) not in s.gew else s.gew.get((o.name, len(V)))
                    if G is not None: s.gew[(o.name, len(V))] = G
                    c = s.dc[o.name] = (key, Ding(V, T), G if isinstance(G, dict) else G[1] if G is not None else None)
                ev.to_mesh_clear(); o_.append((o, c[1], c[2]))
            except Exception as e: s.uebersprungen[o.name] = f'{e!r}'[:120]
        return o_
    def gehalten(s, h, o):
        """is o attached to this hand by motion.attach?"""
        q = o
        while q is not None:
            for c in q.constraints:
                t = getattr(c, 'target', None)
                if t is not None and t.name.startswith('griff_') and c.influence > .5 and not c.mute:
                    w = [k for k in t.constraints if k.type == 'CHILD_OF']
                    if w and w[0].target == h['arm'] and w[0].subtarget.endswith('.'+h['seite']): return True
            q = q.parent
        return False
    def _achsen(s, h):
        """for every hand vertex the closest point of its bone (inside the flesh)"""
        C = np.zeros_like(h['V'])
        if not h['K']: return None
        for b in set(h['dom']):
            if b not in h['K']: b_ = next(iter(h['K']))
            else: b_ = b
            a, z = h['K'][b_]; m = h['dom'] == b; d = z-a; t = np.clip((h['V'][m]-a) @ d/max(1e-12, d @ d), .0, .92 if '-3' in b_ else 1.); C[m] = a+t[:, None]*d
        return C
    def messen(s, dg):
        from mathutils import Vector; import bpy; E = []; H = s.haende(dg)
        cam = s.sc.camera
        for h in H: h['bild'] = projiziere(s.sc, dg, h['V']) if cam else None
        H = sorted(H, key=lambda h: -(h['bild']['breite'] if h['bild'] else 0))
        if len(H) > 6: s.uebersprungen['weitere Haende'] = f'{len(H)-6} von {len(H)} (nur die 6 groessten im Bild gemessen)'; H = H[:6]
        for h in H:
            if not h['bild'] or h['bild']['anteil'] < .03: continue
            V = h['V']; mm = h['mm']; mar = 30/mm; C = s._achsen(h); fi = np.array([int(b[6]) if b.startswith('finger') else 0 for b in h['dom']]); tip = np.array([b.startswith('finger') and b[8] == '3' for b in h['dom']])
            r = dict(hand=f"{h['ob'].name}{' '+h['seite'] if h['seite'] else ''}", art=h['art'], anteil=round(h['bild']['anteil'], 2), mitte=V.mean(0).tolist(), tiefe=0., an='', eigen=0., eigen_an='', spalt=None, wo=None, finger='', kontakt=[])
            namen = {h['ob'].name} if h['arm'] is None else set(); selbst = lambda o: h['arm'] is not None and (o.parent == h['arm'] or o == h['ob'] or any(m.type == 'ARMATURE' and m.object == h['arm'] for m in o.modifiers)); Hs = None
            for o, D, G in s.dinge(dg, V.min(0)-mar, V.max(0)+mar, namen):
                try:
                    own = selbst(o)
                    if own:
                        if G is None: continue
                        a = G[h['seite']]; k = (a[D.T] < .12).all(1)
                        if o == h['ob']: pass
                        if k.sum() < 8: continue
                        D = Ding(D.V[np.unique(D.T[k])], np.unique(D.T[k], return_inverse=True)[1].reshape(-1, 3)); D.zu = False
                    m = ((V > D.lo-mar) & (V < D.hi+mar)).all(1); ix = np.nonzero(m)[0]
                    if not len(ix): continue
                    ab = np.full(len(V), 99/mm); vor = np.zeros(len(V))
                    for i in ix:
                        q = D.tree.find_nearest(V[i], mar)
                        if q[0] is not None: ab[i] = q[3]; vor[i] = (Vector(V[i])-q[0]).dot(q[1])*D.sinn/max(q[3], 1e-9)
                    nah = ix[ab[ix] < mar]
                    if not len(nah): continue
                    t = np.zeros(len(V)); inn = np.zeros(len(V), bool)
                    if D.zu: inn[nah] = D.innen(V[nah]) & (vor[nah] < .2); inn = s._glatt(h, inn); t[inn] = ab[inn]
                    if D.zu:                                                # a vertex far inside a thick thing has no near surface
                        rest = np.setdiff1d(ix, nah)[::7]
                        for i, w in zip(rest, D.innen(V[rest])) if len(rest) else ():
                            if w: inn[i] = True; t[i] = mar
                    if C is not None:
                        for i in nah:                                       # from the skin towards the bone: does a surface lie in the flesh?
                            d = C[i]-V[i]; l = float(np.linalg.norm(d))
                            if l < 1e-9: continue
                            q = D.tree.ray_cast(V[i], d/l, l)
                            if q[0] is not None and q[3] > t[i]: t[i] = min(q[3], l)
                    if Hs is None: Hs = Ding(V, h['T'])
                    if D.gr < 400/mm and len(D.V) > 3 and not own:             # a thing that lies completely in the hand (bones of a glass hand) is meant to be there
                        P = D.V[::max(1, len(D.V)//60)]; ii = 0
                        for p in P:
                            q = Hs.tree.find_nearest(p)
                            if q[0] is not None and (Vector(p)-q[0]).dot(q[1]) < 0 and q[3]*mm < 25: ii += 1
                        if ii > .9*len(P): s.uebersprungen.setdefault(o.name, 'liegt ganz in der Hand'); continue
                    i = int(np.argmax(t)); dt = float(t[i]*mm)
                    if own:
                        if dt > r['eigen']: r.update(eigen=round(dt, 1), eigen_an=o.name)
                        if dt > EIGEN and r['wo'] is None: r['wo'] = V[i].tolist()
                        continue
                    if dt > r['tiefe']: r.update(tiefe=round(dt, 1), an=o.name, wo=V[i].tolist(), finger=FN[int(fi[i])])
                    f = {k: round(float((-t[(fi == k)].max() if t[fi == k].max()*mm > .3 else ab[fi == k].min())*mm), 1) for k in range(1, 6) if (fi == k).any()}; att = s.gehalten(h, o)
                    if att or (f.get(1, 99) < 14 and min([f.get(k, 99) for k in range(2, 6)] or [99]) < 14 and D.gr*mm < 900):
                        r['kontakt'].append(dict(ding=o.name, fest=att, luft={FN[k]: v for k, v in f.items()}, teller=round(float(ab[fi == 0].min()*mm), 1) if (fi == 0).any() else None))
                except Exception as e: s.uebersprungen[o.name] = f'{e!r}'[:120]
            K = r['kontakt']
            if K:                                                              # gap: the thumb and the best other finger, over all things of this grip (a cup and its handle)
                w = [k for k in K if k['fest']] or K; da = min([k['luft'].get('Daumen', 99) for k in w]); an = min([v for k in w for n, v in k['luft'].items() if n != 'Daumen'] or [99]); te = min([k['teller'] if k['teller'] is not None else 99 for k in w])
                r['spalt'] = round(max(0., sorted([99, 99, *[min([k['luft'].get(FN[q], 99) for k in w]) for q in range(1, 6)], te])[1] if any(k['fest'] for k in w) else max(da, an)), 1)
            E.append(r)
        return E
    def _glatt(s, h, inn):
        """single points without neighbours inside are counting errors"""
        T = h['T']; a = np.concatenate([T[:, 0], T[:, 1], T[:, 2]]); b = np.concatenate([T[:, 1], T[:, 2], T[:, 0]]); n = np.bincount(a, minlength=len(inn))+np.bincount(b, minlength=len(inn)); k = np.bincount(a, inn[b], len(inn))+np.bincount(b, inn[a], len(inn)); return inn & (k >= .3*n)
def projiziere(sc, dg, P):
    """hand in the film camera: share of the vertices inside the picture, box in picture units"""
    from bpy_extras.object_utils import world_to_camera_view as w2c; from mathutils import Vector
    Q = np.array([tuple(w2c(sc, sc.camera, Vector(p))) for p in P[::max(1, len(P)//150)]]); f = Q[:, 2] > 0
    if not f.any(): return None
    q = Q[f, :2]; m = ((q > 0) & (q < 1)).all(1); return dict(anteil=float(m.sum()/len(Q)), lo=q.min(0), hi=q.max(0), breite=float((q.max(0)-q.min(0)).max()) if m.any() else 0.)
def ausschnitt(E, pfad, px, spp, thr):
    """render the hands of the current frame that are close to the first one of E, about px wide"""
    import bpy; from mathutils import Vector; from bpy_extras.object_utils import world_to_camera_view as w2c; sc = bpy.context.scene; r = sc.render; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    B = E['box']; asp = r.resolution_x/r.resolution_y; c = (B[0]+B[1])/2; w = max((B[1]-B[0])[0]*asp, (B[1]-B[0])[1])*1.45; w = min(max(w, .10), 1.0*asp if asp < 1 else 1.); h_ = w/2          # units: picture height
    x0, x1, y0, y1 = c[0]-h_/asp, c[0]+h_/asp, c[1]-h_, c[1]+h_
    dx = max(0, -x0)-max(0, x1-1); dy = max(0, -y0)-max(0, y1-1); x0, x1, y0, y1 = max(0, x0+dx), min(1, x1+dx), max(0, y0+dy), min(1, y1+dy)
    alt = (r.resolution_x, r.resolution_y); H = px/max(.02, y1-y0); H = min(H, 5200); r.resolution_x, r.resolution_y = int(H*asp), int(H); r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, y0, y1
    sc.cycles.samples = spp; r.filepath = pfad; r.threads_mode = 'FIXED'; r.threads = thr; bpy.ops.render.render(write_still=True); r.resolution_x, r.resolution_y = alt; r.use_border = False
    if E.get('wo') is not None: q = w2c(sc, sc.camera, Vector(E['wo'])); return [(q[0]-x0)/(x1-x0), 1-(q[1]-y0)/(y1-y0)]
def einstellung(slug, sid, O):
    """one shot in its own process -> json"""
    import kern, bpy; t0 = time.time(); d = f'{AUS}/_{slug}'; os.makedirs(d, exist_ok=True); R = dict(shot=sid, zeilen=[], bilder=[], fehler='', uebersprungen={}); jp = f'{d}/{sid}.json'
    try:
        t = kern.bauen(slug, sid); kern.einstellen(O['res'], O['spp'], 0); sc = bpy.context.scene; sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 1; R['N'] = t.N; R['bauzeit'] = round(time.time()-t0, 1); sc.render.threads_mode = 'FIXED'; sc.render.threads = O['thr']
        P = Pruefer(); F = sorted({1, t.N, *range(1, t.N+1, O['schritt'])})
        if O.get('f'): F = [int(O['f'])]
        t1 = time.time()
        for f in F:
            sc.frame_set(f); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
            for z in P.messen(dg): R['zeilen'].append(dict(f=f, **z))
            if time.time()-t1 > O['zeit']: R['fehler'] = f'nach Bild {f} abgebrochen (Zeit)'; break
        R['messzeit'] = round(time.time()-t1, 1); R['uebersprungen'] = P.uebersprungen; json.dump(R, open(jp, 'w'))
        Z = R['zeilen']; note = lambda z: max(z['tiefe']/ROT, z['eigen']/EIGEN/1.5, (z['spalt'] or 0)/LUFT*.6)
        if Z and O['bilder']:
            W = []; S = sorted(Z, key=lambda z: -note(z)); S1 = []
            for z in S:                                                        # worst frame of every hand, then the middle, then more of the bad ones
                if z['hand'] not in {q['hand'] for q in S1}: S1.append(z)
            mid = min(Z, key=lambda z: (abs(z['f']-t.N/2), -z['anteil'])); W = S1[:max(1, O['bilder']-1)]; W += [mid] if (mid['f'], mid['hand']) not in [(q['f'], q['hand']) for q in W] else []
            for z in S1[1:]+S:
                if len(W) >= O['bilder']: break
                if all(q['hand'] != z['hand'] or abs(q['f']-z['f']) > 12 for q in W): W.append(z)
            c = sc.camera.data
            for o in bpy.data.objects:
                if o.name.endswith('_fuzz') or o.type == 'CURVES': o.hide_render = True      # hair costs most of the render time and is not the subject
            for j, z in enumerate(W[:O['bilder']]):
                sc.frame_set(z['f']); bpy.context.view_layer.update(); c.dof.use_dof = False; dg = bpy.context.evaluated_depsgraph_get(); q = [h for h in P.haende(dg) if f"{h['ob'].name}{' '+h['seite'] if h['seite'] else ''}" == z['hand']]
                if not q: continue
                b = projiziere(sc, dg, q[0]['V']); p = f'{d}/{sid}_{j}.png'
                try: m = ausschnitt(dict(box=(np.clip(b['lo'], 0, 1), np.clip(b['hi'], 0, 1)), wo=z['wo']), p, O['px'], O['spp'], O['thr']); R['bilder'].append(dict(p=p, marke=m, **{k: z[k] for k in ('f', 'hand', 'tiefe', 'an', 'finger', 'eigen', 'eigen_an', 'spalt')}))
                except Exception as e: R['fehler'] += f' Bild {z["f"]}: {e!r}'[:150]
                R['zeit'] = round(time.time()-t0, 1); json.dump(R, open(jp, 'w'))
    except BaseException as e: R['fehler'] += ' '+repr(e)[:300]; traceback.print_exc()
    R['zeit'] = round(time.time()-t0, 1); json.dump(R, open(jp, 'w'))
def bogen(slug, L, px):
    from PIL import Image, ImageDraw, ImageFont
    try: fo = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 19)
    except Exception: fo = ImageFont.load_default()
    K = []
    for R in L:
        for b in R['bilder']:
            try: im = Image.open(b['p']).convert('RGB')
            except Exception: continue
            im.thumbnail((px, px)); k = Image.new('RGB', (px, px+52), (24, 26, 30)); k.paste(im, ((px-im.width)//2, (px-im.height)//2)); d = ImageDraw.Draw(k); bad = b['tiefe'] > ROT or (b['spalt'] or 0) > LUFT or b['eigen'] > EIGEN; mid = b['tiefe'] > SOLL
            if b['marke'] and (b['tiefe'] > SOLL or b['eigen'] > EIGEN): x, y = b['marke'][0]*im.width+(px-im.width)//2, b['marke'][1]*im.height+(px-im.height)//2; d.ellipse((x-16, y-16, x+16, y+16), outline=(255, 30, 30), width=2)
            col = (255, 90, 80) if bad else (255, 205, 80) if mid else (120, 230, 130); d.text((8, px+3), f"{R['shot']}  Bild {b['f']}  Tiefe {b['tiefe']:.1f} mm {b['finger']}"+(f"  Spalt {b['spalt']:.1f}" if b['spalt'] is not None else ''), fill=col, font=fo); d.text((8, px+27), (f"an {b['an']}  " if b['an'] else '')+(f"eigen {b['eigen']:.0f} {b['eigen_an']}" if b['eigen'] > 3 else '')+f"  {b['hand']}", fill=(200, 205, 212), font=fo); K.append(k)
    if not K: return None
    n = 4; S = Image.new('RGB', (n*(px+8), ((len(K)+n-1)//n)*(px+60)), (0, 0, 0)); [S.paste(k, (i % n*(px+8), i//n*(px+60))) for i, k in enumerate(K)]; p = f'{AUS}/{slug}.jpg'; S.save(p, quality=88); return p
def _frei():
    """free memory in GB"""
    try: return next(int(l.split()[1]) for l in open('/proc/meminfo') if l.startswith('MemAvailable'))/1e6
    except Exception: return 99.
def film(slug, ids, O):
    import kern; e, _ = kern.lade(slug); alle = [s['id'] for s in e['shots']]; ids = ids or alle; os.makedirs(f'{AUS}/_{slug}', exist_ok=True); n = max(1, O['kerne']//O['thr']); offen = list(ids); P = {}; t0 = time.time(); L = {}
    while offen or P:
        while offen and len(P) < n and (not P or _frei() > 5.5 and time.time()-max(t for q, t in P.values()) > 3):      # a street outfit needs up to 5 GB while it is built
            s = offen.pop(0); jp = f'{AUS}/_{slug}/{s}.json'; os.path.exists(jp) and os.remove(jp); P[s] = (subprocess.Popen([sys.executable, os.path.abspath(__file__), slug, s, 'kind=1']+[f'{k}={v}' for k, v in O.items()], stdout=open(jp[:-5]+'.log', 'w'), stderr=subprocess.STDOUT), time.time())
        for s, (q, t) in list(P.items()):
            if q.poll() is None and time.time()-t > O['zeit']*3+300: q.kill(); q.wait(); print(f'{s}: nach {time.time()-t:.0f} s beendet, es fehlen Bilder oder Messungen', flush=True)
            if q.poll() is not None:
                del P[s]; jp = f'{AUS}/_{slug}/{s}.json'; R = json.load(open(jp)) if os.path.exists(jp) else dict(shot=s, zeilen=[], bilder=[], uebersprungen={}, fehler='Absturz, siehe '+jp[:-5]+'.log'); L[s] = R; zeile(R)
        time.sleep(.2)
    L = [L[s] for s in ids]; json.dump(L, open(f'{AUS}/{slug}.json', 'w'), ensure_ascii=False, indent=1); p = bogen(slug, L, O['px'])
    schlecht = [R['shot'] for R in L if any(z['tiefe'] > ROT or (z['spalt'] or 0) > LUFT or z['eigen'] > EIGEN for z in R['zeilen'])]; print(f"{slug}: {time.time()-t0:.0f} s. Ansehen und reparieren: {' '.join(schlecht) or 'keine Einstellung auffaellig'}. Bogen: {p or 'keine Hand im Bild'}")
def zeile(R):
    Z = R['zeilen']; H = {}
    for z in Z: H.setdefault(z['hand'], []).append(z)
    print(f"{R['shot']}: "+('keine Hand im Bild' if not H and not R['fehler'] else '')+(f" FEHLER {R['fehler']}" if R['fehler'] else '')+f"  ({R.get('zeit', 0):.0f} s)", flush=True)
    for h, q in H.items():
        a = max(q, key=lambda z: z['tiefe']); b = max(q, key=lambda z: z['eigen']); c = max(q, key=lambda z: z['spalt'] or 0); u = '!!' if a['tiefe'] > ROT or (c['spalt'] or 0) > LUFT or b['eigen'] > EIGEN else '! ' if a['tiefe'] > SOLL else 'ok'
        print(f"   {u} {h:22s} Tiefe {a['tiefe']:5.1f} mm Bild {a['f']:3d} {a['finger']} in {a['an'] or '-'}"+(f" | eigen {b['eigen']:.1f} Bild {b['f']} {b['eigen_an']}" if b['eigen'] > 3 else '')+(f" | Spalt {c['spalt']:.1f} Bild {c['f']} {', '.join(k['ding'] for k in c['kontakt'][:2])}" if c['spalt'] is not None else ''), flush=True)
    U = R.get('uebersprungen') or {}
    if U: print('   uebersprungen: '+'; '.join(f'{k} ({v})' for k, v in list(U.items())[:5])+(f' .. +{len(U)-5}' if len(U) > 5 else ''), flush=True)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; Q = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a)
    if not A: raise SystemExit(__doc__)
    O = dict(schritt=int(Q.get('schritt', 6)), bilder=int(Q.get('bilder', 2)), px=int(Q.get('px', 500)), spp=int(Q.get('spp', 6)), res=float(Q.get('res', .7)), kerne=int(Q.get('kerne', 4)), thr=int(Q.get('thr', 1)), zeit=int(Q.get('zeit', 60)))
    if Q.get('f'): O['f'] = Q['f']
    if Q.get('kind'): einstellung(A[0], A[1], O); sys.stdout.flush(); os._exit(0)
    film(A[0], A[1:], O)
