"""Acting for the cast: poses, emotions, gaze, German lip sync, idle life, props in hands.
Every call only records an event on the Human and re-bakes the sum of all events, so calls can come in any order.

    import motion as M
    actors.place(h, mark)                 # place first: look() converts world points with the rig matrix of that moment
    with M.batch(h):                      # optional, bakes once at the end (faster)
        M.idle(h, 1, 120, seed=3)
        M.set_pose(h, 'sitzt', 1, seat=.46)
        M.emotion(h, 'freundlich', 1); M.emotion(h, 'geschockt', 60)
        M.look(h, other, 1)               # world point, object or other Human
        M.talk(h, [{'word':'Hallo','start':.4,'end':.8}])
        M.attach(h, phone, 'R', 'handy'); M.set_pose(h, 'telefon_ohr', 40)
Frame rule: a change starts at `frame` and has arrived at frame+blend.  Events at frame <= 1 hold from the start.  Details: docs/API_motion.md"""
import math, contextlib
import numpy as np, bpy
from mathutils import Matrix, Vector, Quaternion, Euler
import human as H, cast
from cast import _frame, _eul, _axis
import _facerig as F, _speech as S
from _poses import POSES, HANDS, EMO, EMO_BODY, GRIPS, DEFAULT_SIT, ALIAS, HOLD, BOX, PLATE, KIND

FPS = 24
SIDES = ('L', 'R'); SGN = {'L': 1, 'R': -1}

# ================================================================== event store
class _Mo:
    def __init__(s, h):
        s.pose = []; s.emo = []; s.look = []; s.talk = []; s.idle = []; s.att = []; s.hold = 0; s.lower = {}; s.k = _measure(h)
def _mo(h):
    if not hasattr(h, '_mo'): h._mo = _Mo(h); F.rig_face(h); _tw0(h); _cuffs(h)
    return h._mo
@contextlib.contextmanager
def batch(*hs):
    """collect several calls and bake once"""
    for h in hs: _mo(h).hold += 1
    try: yield
    finally:
        for h in hs:
            h._mo.hold -= 1
            if not h._mo.hold: bake(h)
def clear(h, what=None):
    """forget all events and let go of all props (or only 'pose','emo','look','talk','idle','att')"""
    m = _mo(h); m.lower = {}
    for k in ([what] if what else ('pose', 'emo', 'look', 'talk', 'idle', 'att')):
        for x in (m.att if k == 'att' else []):
            p, o = bpy.data.objects.get(x['prop']), bpy.data.objects.get(x['grip_ob'])
            if p and o: [p.constraints.remove(c) for c in [c for c in p.constraints if getattr(c, 'target', None) == o]]
            if o: bpy.data.objects.remove(o)
        setattr(m, k, [])
def _changed(h):
    if not _mo(h).hold: bake(h)
def _measure(h):
    b = h.rig.data.bones; p = lambda n: b[n].head_local
    arm = (p('lowerarm01.L')-p('upperarm01.L')).length+(p('wrist.L')-p('lowerarm01.L')).length
    leg = (p('lowerleg01.L')-p('upperleg01.L')).length; shin = (p('foot.L')-p('lowerleg01.L')).length
    e = (p('eye.L')+p('eye.R'))/2-p('head'); hd = e.length/.0823; hand = (p('finger3-1.L')-p('wrist.L')).length/.0943
    return dict(arm=arm/.467, a=arm, thigh=leg, shin=shin, head=hd, hand=hand, eye=e, coat='coat' in h.parts or bool(getattr(h, 'spec', {}).get('outfit', {}).get('coat')))

# ================================================================== public calls
def set_pose(h, name, frame=1, blend=10, seat=None, table=None, mirror=False, sit=None, lean=0., **over):
    """name: see POSES.  Sitting: 'sitzt', or any pose with sit=True, or after 'sitzt' (stays seated until a 'steht...' pose).
    The rig origin is on the floor under the seat point; seat = seat height (default h.seat or .46), table = table top height for haende_tisch / tippt / papier (.74 sitting, .95 standing).
    mirror: swap hands.  lean: extra degrees forward.  over: any key of the pose dictionary (arm_R=dict(...), chest=(rx,ry,rz) ...)."""
    m = _mo(h); n = name
    if n.startswith('sitzt_'): sit = True; n = n[6:]
    n = ALIAS.get(n, n)
    if n not in POSES: raise KeyError(f'pose {name}: {sorted(POSES)}')
    m.pose = [e for e in m.pose if e['f'] != frame]; m.pose.append(dict(name=n, f=frame, bl=max(1, blend), seat=seat, table=table, mir=mirror, sit=sit, lean=lean, over=over)); m.pose.sort(key=lambda e: e['f']); m.lower = {}; _changed(h)
def emotion(h, name, frame=1, strength=1., blend=6):
    if name not in EMO: raise KeyError(f'emotion {name}: {sorted(EMO)}')
    m = _mo(h); m.emo = [e for e in m.emo if e['f'] != frame]; m.emo.append(dict(name=name, f=frame, s=strength, bl=max(1, blend))); m.emo.sort(key=lambda e: e['f']); _changed(h)
def look(h, target, frame=1, head=.5, blend=4):
    """target: world point, object, other Human (its eyes) or None (gaze straight ahead).  head = share of the turn done by head and neck (0..1). Eyes jump first, the head follows softly and the eyes compensate."""
    m = _mo(h); bpy.context.view_layer.update()
    if isinstance(target, H.Human): target = eye_point(target, frame)
    elif isinstance(target, bpy.types.Object): target = target.matrix_world.translation.copy()
    T = None if target is None else h.rig.matrix_world.inverted() @ Vector(target)
    m.look = [e for e in m.look if e['f'] != frame]; m.look.append(dict(T=T, f=frame, head=head, bl=max(1, blend))); m.look.sort(key=lambda e: e['f']); _changed(h)
def talk(h, words, fps=None, loud=1., energy=1., offset=0.):
    """words = [{'word','start','end'}] in seconds from the start of the shot (frame 0 = 0 s, frame = seconds*fps); offset (s) is added.  loud: jaw amount, energy: nods, brows and small hand beats."""
    fps = fps or FPS; m = _mo(h); W = [dict(word=w['word'], start=float(w['start'])+offset, end=float(w['end'])+offset) for w in words if str(w.get('word', '')).strip()]
    if W: m.talk.append(dict(words=W, fps=fps, loud=loud, en=energy)); _changed(h)
def idle(h, f0, f1, seed=1, amount=1., blinks=True):
    """breathing, weight shift, small head drift, saccades, blinks between the frames.  Call it for the whole shot."""
    m = _mo(h); m.idle = [dict(f0=f0, f1=f1, seed=seed, a=amount, bl=blinks)]; _changed(h)
GRIFF_NEU = False      # True: every attach fits the fingers to the prop.  False only because the films of 25 Dec 2026 were checked with the old grips
def attach(h, prop, hand='R', grip='klein', frame=None, until=None, offset=(0, 0, 0), rot=(0, 0, 0), fingers=True):
    """Put a prop (origin = grip point, front -Y, up +Z) into the hand.  frame / until: pick up / let go (outside of that the prop stays where it stands in the scene, so hand-overs work:
    attach(a, p, until=40); attach(b, p, frame=38)).  offset in metres along (fingers, palm normal, thumb side), rot in degrees about the prop's own axes.
    fingers='neu' (films from 26 Dec 2026 on: use it, or set Mo.GRIFF_NEU = True at the top of film.py) closes the fingers onto the real surface of the prop (1 mm press, thumb opposite); without `offset` the prop also moves the last millimetres / centimetres to where fingers and thumb meet, with `offset` it stays
    where you put it.  fingers='alt' = the fixed finger shapes of before, fingers=False = fingers of the pose.  Own entries in GRIPS are used as they are.  The visible shape counts: build the prop completely, then attach."""
    kind = str(prop.get('prop', '')); mode = KIND.get(kind) or {'tasse': 'cup', 'becher': 'cup', 'phone': 'phone', 'papier': 'papier', 'karte': 'klein', 'klein': 'klein'}.get(grip, '')
    if mode == 'cup' and grip in ('tasse', 'klein'): grip = 'tasse' if kind in ('', 'tasse') else 'becher'      # no handle: the hand closes around it
    elif grip == 'klein' and mode in ('phone', 'papier'): grip = mode
    if mode == 'mantel': grip = 'mantel'
    if grip not in GRIPS: raise KeyError(f'grip {grip}: {sorted(GRIPS)}')
    m = _mo(h); B = _bounds(prop); wd = B[1].x-B[0].x if mode == 'papier' else 0.; rec = dict(prop=prop.name, hand=hand, grip=grip, mode=mode, w=wd, B=B, f=frame, u=until, fing=fingers)
    if frame is None: _empty(h, hand)
    f, p, a, c = _hand_axes(h, hand); k = m.k['hand']; off = Vector(offset); g = GRIPS[grip]; X = SGN[hand]
    def canon(arm, up, fr, org):
        """rest matrix from the wanted look in the posed hand: org = prop origin relative to the palm centre"""
        w3 = lambda v: Vector((v[0]*X, v[1], v[2])); D = (_frame(w3(arm['dir']).normalized(), w3(arm['palm'])) @ _frame(f, p).transposed()).transposed(); R = Matrix(((-fr).cross(up), -fr, up)).transposed(); return D @ R, c+D @ org
    if mode == 'box':
        q, rel = _box_arm(rec); R, T = canon(q, Vector((0, 0, 1)), Vector((0, -1, 0)), Vector((-X*rel.x, -rel.y, -rel.z)))
    elif mode == 'mantel': q = HOLD['mantel', 'neutral']; d_ = Vector((q['dir'][0]*X, q['dir'][1], 0)).normalized(); R, T = canon(q, Vector((0, 0, 1)), Vector((-d_.y*X, d_.x*X, 0)) if d_.x*X < 0 else Vector((d_.y*X, -d_.x*X, 0)), -d_*.205+Vector((0, 0, -.004)))          # over the middle of the forearm
    elif mode == 'folder': R, T = canon(HOLD['folder', 'neutral'], Vector((0, 0, 1)), Vector((0, -1, 0)), Vector((-X*(.004+max(-B[0].x, B[1].x)), 0, -B[0].z-.052)))
    elif grip == 'zeigen' and wd >= .17:                                                     # sheet shown to somebody: palms behind the lower corners, writing away from the body
        q = POSES['zeigt_blatt']['arms']; R, T = canon(q, Vector((0, .14, .99)), Vector((0, -.99, .14)), Vector((-X*(wd/2-.014), -.036, .040)))
    elif grip == 'schein':                                                                   # note held up by its lower corner, face to the front
        q = POSES['zeigt_schein']['arm_R']; R, T = canon(q, Vector((0, .10, .99)), Vector((0, -.99, .10)), Vector((-X*.050, -.050, .022)))
    elif mode == 'papier' and wd >= .17:                                                     # wide sheet: this hand holds the lower corner so that in 'papier_lesen' the other hand meets the other corner
        q = POSES['papier_lesen']['arms']; R, T = canon(q, Vector((0, -.60, .80)), Vector((0, .80, .60)), Vector((-X*(wd/2-.022), 0, 0))); T = T+p*.012+f*.055
    else:
        up = (f*g['up'][0]+p*g['up'][1]+a*g['up'][2]).normalized(); fr = f*g['front'][0]+p*g['front'][1]+a*g['front'][2]; fr = (fr-up*fr.dot(up)).normalized()
        if g.get('hand_x') and (-fr).cross(up).dot(p) < 0: fr = -fr                          # handle prop: its body is on the palm side for both hands
        R = Matrix(((-fr).cross(up), -fr, up)).transposed(); o = Vector(g['at']); T = c+(f*o.x+p*o.y+a*o.z)*k
    fi = None
    if (fingers == 'neu' or fingers is True and GRIFF_NEU) and grip in _FIT and mode not in ('box', 'folder', 'mantel'):
        try:
            T1 = T+f*off.x+p*off.y+a*off.z; T2, fi = _fit(h, prop, hand, grip, mode, wd, R @ _eul(rot), T1, off.length > 1e-6)
            if (Vector(T2)-T1).length > .12: print(f'attach {prop.name}: passt nicht zum Griff {grip} (laege {(Vector(T2)-T1).length*1000:.0f} mm daneben), Finger wie frueher; Form schon fertig? sonst offset= setzen'); fi = None
            else: T, off = Vector(T2), Vector((0, 0, 0))
        except Exception as e: print(f'attach {prop.name}: Finger nicht angepasst ({e!r})')
    rec['fi'] = fi; T = T+f*off.x+p*off.y+a*off.z; M = Matrix.Translation(T) @ (R @ _eul(rot)).to_4x4(); b = h.rig.data.bones['wrist.'+hand]
    bpy.context.view_layer.update(); o = bpy.data.objects.new(f'griff_{h.name}_{hand}_{prop.name}', None); o.empty_display_size = .02; (prop.users_collection or [bpy.context.scene.collection])[0].objects.link(o); o.scale = prop.matrix_basis.to_scale()
    q = o.constraints.new('CHILD_OF'); q.target = h.rig; q.subtarget = b.name; q.inverse_matrix = b.matrix_local.inverted() @ M       # helper empty in the hand; the prop copies it, so two hands can cross-fade
    con = prop.constraints.new('COPY_TRANSFORMS'); con.name = o.name; con.target = o; o['ab'] = -1e6 if frame is None else float(frame); ab = lambda c: (getattr(c, 'target', None) or {}).get('ab', -1e9); n = len(prop.constraints)-1; i = n
    while i > 0 and ab(prop.constraints[i-1]) > o['ab']: i -= 1                                             # the later hand has the last word
    if i != n: prop.constraints.move(n, i); con = prop.constraints[i]
    rec['grip_ob'] = o.name
    if frame is not None or until is not None:
        path = f'constraints["{con.name}"].influence'; K = []
        if frame is not None: K += [(frame-3, 0.), (frame, 1.)]
        if until is not None: K += ([(0, 1.)] if frame is None else [])+[(until, 1.), (until+3, 0.)]
        F.put(prop, path, 0, [x[0] for x in K], [x[1] for x in K])
    m.att.append(rec); m.lower = {}; prop['near'] = 1; _changed(h); return con
_FIT = {'phone', 'papier', 'zeigen', 'schein', 'karte', 'klein', 'tasse', 'becher'}
def _fit(h, prop, hand, grip, mode, wd, R, T, fest):
    """Fingers closed onto the prop's surface: (prop origin, finger vector).  R, T = prop in the rest space of the hand.  fest = the caller moved the prop himself (offset): only the fingers adapt."""
    import props_hand as ph; from mathutils.bvhtree import BVHTree; key = '_gr'+hand; G = getattr(h, key, None)
    if G is None: G = ph.Griff(h, hand); setattr(h, key, G)
    sc = prop.matrix_basis.to_scale(); M = Matrix.Translation(T) @ R.to_4x4() @ Matrix.Diagonal((*sc, 1.)); vis = []
    for o in [prop, *prop.children_recursive]:                                                  # props that are switched on later still count
        if o.hide_render: vis.append(o); o.hide_render = False
    try: bvh, V, tri = ph.flaechen(prop, M @ prop.matrix_world.inverted())
    finally:
        for o in vis: o.hide_render = True
    if bvh is None: return T, None
    g = GRIPS[grip]; b0 = _fing(g); n = np.array(R @ Vector((0, -1, 0))); n = n*(1 if n @ G.p >= 0 else -1); s = np.zeros(3); druck = .001; dick = 0.; I = None; thick = float(np.ptp(V @ n)); base = [np.array([b0[i]*b0[4+j] for j in range(3)]) for i in range(4)]; ang = {}; flach = grip in ('papier', 'zeigen', 'schein', 'karte', 'klein') and thick < .03
    def move(d): nonlocal bvh, s; s = s+d; bvh = BVHTree.FromPolygons((V+s).tolist(), tri.tolist(), all_triangles=True)
    if flach:                                                                                   # flat thing: fingers behind it, thumb in front
        best = None; fig = lambda c: {i: np.array([c+3*(i-2), 1.1*c+4*(i-2), .65*c]) for i in range(2, 6)}; x0 = V[np.argsort(np.sum((V-np.array(T))**2, 1))[:200]].mean(0)
        r1 = bvh.ray_cast(Vector(x0-n*.05), Vector(n)); r2 = bvh.ray_cast(r1[0]+Vector(n)*1e-5, Vector(n), .03) if r1[0] is not None else (None,)*4; dick = r2[3] if r2[0] is not None else 0.; druck = min(.001, .3*dick)-.0002          # skin must not come out on the other side of a sheet
        if not fest and not (mode == 'papier' and wd >= .17):                                    # small thing: goes to the place where thumb and index finger meet
            A_ = G.pinzette(n, dick); B_ = G.pinzette(-n, dick) if n @ G.p <= .7 else (1e9,)
            if B_[0] < A_[0]-(8 if grip in ('schein', 'zeigen', 'papier') else 1): A_ = B_; n = -n      # thumb in front as a rule: the fingers would cover the printed side
            _, c, I = A_; quer = n @ G.p > .7; e = G.f-n*(G.f @ n); e /= np.linalg.norm(e); z = (V-np.array(T)) @ e; lo, hi = float(z.min()), float(z.max()); mitte = lo < -.004 and abs(lo+hi) < .25*(hi-lo); w = I-np.array(T)-e*((lo+min(.030 if quer else .012, (.62 if quer else .35)*(hi-lo)) if lo > -.09 else 0.) if mitte else 0.); move(w-n*(w @ n)); q = fig(c); d = G.ruecken(bvh, n, (2,), q)
            if d is None:                                                                        # a ring or a frame: its nearest solid part goes between the fingers
                z = V+s-I; z -= np.outer(z @ n, n); j = int(np.sum(z**2, 1).argmin()); move(-z[j]); d = G.ruecken(bvh, n, (2,), q)
            if d is None: return T, None
            move(n*(d-druck)); m = (V.min(0)+V.max(0))/2+s-I; m -= n*(m @ n); e = m/np.linalg.norm(m) if np.linalg.norm(m) > .008 else e; e2 = np.cross(n, e); best = None      # e = where the thing sticks out of the hand
            for w in sorted((a*.005*e+b*.005*e2 for a in range(-2, 15) for b in range(-12, 13)), key=lambda w: w @ w):      # smallest shift that keeps the thing out of the palm and still between the two pads
                if any(bvh.ray_cast(Vector(I-w+x*.005-n*.02), Vector(n), .04)[0] is None for x in ((0*e,) if not np.any(w) else (e, -e, e2, -e2))): continue
                v = Vector(w); C = lambda K: max(0., *(l-r[3] for a, l, d in K for r in (bvh.ray_cast(Vector(a)-v, d, l),) if r[0] is not None), 0.)
                z = C(G.strahlen(2, q[2]))
                if best is None or z < best[0]-.001: best = (z, w)
                if z < .0015: break
            if best is not None and np.any(best[1]): move(best[1])
            best = (0, c, 0., q)
        else:
            for c in (10, 18, 26, 36, 48):
                q = fig(c); d = G.ruecken(bvh, n, (2, 3), q)
                if d is None or fest and abs(d) > .012: continue
                d = 0. if fest else d-druck; z = (abs(d)/.03)**2+(c-22)**2/2500
                if best is None or z < best[0]: best = (z, c, d, q)
        if not fest and (best is None or best[1] > 30 and best[0] > 0):                                                            # sheet beside a small hand: bring it to the index finger first
            q = fig(18); K = G.kette(2, q[2]); I = K[1][1]+K[1][0] @ (G.J[2][2]-G.J[2][1])*.5; r1 = bvh.find_nearest(Vector(I), .06)
            if r1[0] is not None:
                z = np.array(r1[0])-I; m = (V.min(0)+V.max(0))/2+s-np.array(r1[0]); m /= max(1e-6, np.linalg.norm(m)); move(-(z-n*(z @ n))-m*.012); d = G.ruecken(bvh, n, (2, 3), q); best = best if d is None else (0, 18, d-druck, q)
        if best is None: return T, None
        _, c, d, q = best
        if d: move(n*d)
        for i in range(2, 6):
            z = np.array([1., 1.1, .6]); st = next((v for v in (0, 8, -8, 16, -16, 24, -24, 32, -32, 42, -42) if G.tief(bvh, i, q[i]+z*v).max() <= druck+.0008), None)      # nearest shape that is free, so that the fingers stay side by side
            if st is None: ang[i] = G.schliessen(bvh, i, q[i]-np.array([16, 14, 8]), q[i]+np.array([14, 16, 8]), druck)[0]; continue
            lo = q[i]+z*st; v = lo-z*4; w, K = G.schliessen(bvh, i, v if G.tief(bvh, i, v).max() <= 0 else lo, lo+np.array([14, 16, 8]), druck); ang[i] = w if K else lo
    else:
        if grip != 'tasse':                                                                     # tin, glass, phone: against the palm, never inside it
            d = G.ruecken(bvh, G.p, (2, 3, 4, 5), np.array([-6, 0, 0]), teller=True, segs=(0,))
            if d is not None and not fest and (d > 0 or grip == 'becher'): move(G.p*max(-.02, min(.045, d-.001)))
        alt = None; b1 = bvh; s1 = s
        for v in sorted((np.array(v, float)*.006 for v in ((0, 0, 0), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, 0, 1), (0, 0, -1), (2, 0, 0), (-2, 0, 0), (0, 2, 0), (1, 1, 0), (0, 1, 1), (0, 1, -1), (0, 0, 2), (0, 0, -2))), key=lambda v: v @ v) if grip == 'tasse' and not fest else (np.zeros(3),):      # handle: a small way until every finger has room
            bvh, s = b1, s1
            if np.any(v): move(G.f*v[0]+G.p*v[1]+G.a*v[2])
            W_ = {i: G.schliessen(bvh, i) for i in range(2, 6)}; z = max([0.]+[G.tief(bvh, i, w).max() for i, (w, K) in W_.items() if K])
            if alt is None or z < alt[0]-.0005: alt = (z, W_, bvh, s)
            if z < .0022: break
        _, W_, bvh, s = alt; ang = {i: w if K else None for i, (w, K) in W_.items()}
        ok = [i for i in ang if ang[i] is not None]
        for i in ang:
            if ang[i] is None: ang[i] = ang[min(ok, key=lambda j: abs(j-i))]+np.array([5, 6, 3]) if ok else base[i-2]
    K2 = G.kette(2, ang[2]); tip = K2[2][1]+K2[2][0] @ (G.F[2]['pad']-G.J[2][2]); up = np.array(R @ Vector((0, 0, 1))); rund = grip in ('becher', 'tasse'); geg = -G.f+.4*G.p
    D_ = lambda nah: G.daumen(bvh, b0[8:11], b0[11], druck, gegen=n if flach else geg/np.linalg.norm(geg) if rund else G.p if grip == 'phone' else None, ort=(I if I is not None else tip)+n*dick-(G.f*.012 if I is not None and n @ G.p > .7 else 0) if flach else None, hoch=up if rund else None, hoehe=float(tip @ up)-.012, flach=flach, nah=nah); t = D_(.02) or D_(.045)
    th, ti = (t[1], t[2]) if t else (b0[8:11], b0[11])
    if not t:                                                                                   # no place for the thumb: at least not inside the thing
        z = sorted(((a, b, c, e) for a in range(-32, 41, 12) for b in (0, 14, 28) for c in (0, 14) for e in range(-52, 60, 12)), key=lambda z: abs(z[0]-th[0])+.5*abs(z[1]-th[1])+.5*abs(z[2]-th[2])+abs(z[3]-ti)); best = None
        for *q_, e in [(*th, ti)]+z:
            d = G.tief(bvh, 1, q_, e).max()
            if best is None or d < best[0]: best = (d, q_, e)
            if d <= max(druck, 0): break
        th, ti = best[1:]
    x = np.zeros(24); x[:12] = b0[:12]; x[7] = 0.; x[8:11] = th; x[11] = ti
    for i in range(4):
        for j in range(3): x[12+i*3+j] = ang[i+2][j]-b0[i]*b0[4+j]
    return T+Vector(s), x
def _bounds(ob):
    """corners of the prop around its origin (a biscuit tin counts without the biscuits beside it)"""
    if ob.type != 'MESH' or not len(ob.data.vertices): return Vector((-.03, -.03, -.03)), Vector((.03, .03, .03))
    v = np.empty(len(ob.data.vertices)*3, 'f4'); ob.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3); a, b = v.min(0), v.max(0)
    if ob.get('prop') == 'keksdose': w = min(-a[0], b[0]); a[0], b[0] = -w, w; a[1], b[1] = -w, w
    return Vector(a), Vector(b)
def _box_arm(rec):
    """(arm data, palm centre relative to the prop origin; x outwards) for things carried with both hands"""
    a, b = rec['B']; w, h_ = b.x-a.x, b.z-a.z; thin = h_ < .07; q = PLATE if thin else BOX; cx, cy = (a.x+b.x)/2, (a.y+b.y)/2
    return q, Vector((w/2+(.004 if thin else .014)+cx*(-1 if rec['hand'] == 'R' else 1), cy, a.z+(.0 if thin else min(.06, h_*.35))))
def _hand_coords(D, v, g):
    """posed direction v -> components along (fingers, palm normal, thumb side); D = _frame(dir, palm)"""
    l = D.transposed() @ v; return l.x, l.z, l.y*g                                             # _frame columns: dir, palm x dir, palm
def _empty(h, hand, off=True):
    """hide the cup / bag of the street outfits when that hand is needed"""
    for q, o in h.parts.items():
        if q.split('_')[0] in ('bag', 'cup') and o.parent_type == 'BONE' and o.parent_bone.endswith('.'+hand): o.hide_render = o.hide_viewport = off
def _noscale(M): l, r, _ = M.decompose(); return Matrix.Translation(l) @ r.to_matrix().to_4x4()
def eye_point(h, frame=1):
    """world position between the eyes in the baked pose at this frame"""
    P = _solve(h, frame) if hasattr(h, '_mo') else None
    if P is None: pb = h.rig.pose.bones; return h.rig.matrix_world @ ((pb['eye.L'].head+pb['eye.R'].head)/2)
    return h.rig.matrix_world @ ((P.pos('eye.L')+P.pos('eye.R'))/2)

# ================================================================== helpers
def _ez(x): x = min(1., max(0., x)); return x*x*x*(x*(6*x-15)+10)                 # minimum jerk
def _lerp(a, b, t): return a+(b-a)*t
def _tl(a, b, t): return tuple(x+(y-x)*t for x, y in zip(a, b))
class _Noise:
    def __init__(s, rng, n=5, lo=.06, hi=.34): s.f = rng.uniform(lo, hi, n); s.p = rng.uniform(0, 6.28, n); a = 1/(1+np.arange(n)*.5); s.a = a/a.sum()*1.6
    def __call__(s, t): return float(np.sum(s.a*np.sin(2*np.pi*s.f*t+s.p)))
class Poser(cast.Poser):
    """cast.Poser with cached joint positions"""
    def __init__(s, h):
        s.h = h; s.b = h.rig.data.bones; s.D = {}; s.local = {}; s.root_loc = Vector((0, 0, 0)); s.C = {}; s._p = {}
        if not hasattr(h, '_order'):
            o = []
            def rec(b): o.append(b.name); [rec(c) for c in b.children]
            [rec(b) for b in s.b if b.parent is None]; h._order = o; h._hd = {b.name: b.head_local.copy() for b in s.b}; h._par = {b.name: b.parent.name if b.parent else None for b in s.b}
        s.order = h._order; s.hd = h._hd; s.par = h._par
    def head(s, n): return s.hd[n].copy()
    def parentD(s, n): p = s.par[n]; return s.Dof(p) if p else Matrix.Identity(3)
    def Dof(s, n):
        if n in s.D: return s.D[n]
        if n in s.C: return s.C[n]
        d = s.parentD(n); l = s.local.get(n); d = d @ l if l is not None else d; s.C[n] = d; return d
    def pos(s, n):
        if n in s._p: return s._p[n].copy()
        q = s.par[n]; r = s.hd[n]+s.root_loc if q is None else s.pos(q)+s.Dof(q) @ (s.hd[n]-s.hd[q]); s._p[n] = r; return r.copy()
    def flush(s): s.C = {}; s._p = {}
_AX = {}
def _hand_axes(h, side):
    """rest axes of a hand: finger direction, palm normal, thumb side, palm centre"""
    k = (h.name, side, id(h))
    if k in _AX: return _AX[k]
    q = '.'+side; b = h.rig.data.bones; p = lambda n: b[n+q].head_local; w = p('wrist'); f = (p('finger3-1')-w).normalized(); ac = (p('finger2-1')-p('finger5-1')).normalized()
    pl = f.cross(ac).normalized(); tip = b['finger3-3'+q].tail_local-p('finger3-1')
    if (tip-f*tip.dot(f)).dot(pl) < 0: pl = -pl
    a = (ac-f*ac.dot(f)-pl*ac.dot(pl)).normalized(); c = w+f*.078*_scale_hand(h)+pl*.018*_scale_hand(h); _AX[k] = (f, pl, a, c); return _AX[k]
def _scale_hand(h): b = h.rig.data.bones; return (b['finger3-1.L'].head_local-b['wrist.L'].head_local).length/.0943
def _twist(R, ax): q = R.to_quaternion(); t = 2*math.atan2(Vector((q.x, q.y, q.z)).dot(ax), q.w); return (t+math.pi) % (2*math.pi)-math.pi
def _tw0(h):
    """upper-arm twist of the pose in which the clothes were simulated: only the difference to it is spread along the sleeve"""
    P = Poser(h); base = dict(h.spec['pose']) if getattr(h, 'spec', None) else None; h._t0 = {'L': 0., 'R': 0.}
    if base is None: return
    Q = cast.solve_pose(h, base)
    for s in SIDES:
        n = 'upperarm01.'+s; u = (Q.head('lowerarm01.'+s)-Q.head(n)).normalized(); h._t0[s] = _twist(Q.parentD(n).transposed() @ Q.Dof(n), u)

def _cuffs(h):
    """Sleeve ends follow the forearm only (a bent wrist must not lever the cuff open), and a bit more forearm skin shows inside them."""
    if h.body.get('cuffs') or not getattr(h, 'spec', None): return
    h.body['cuffs'] = 1; bn = set(h.bones); Q = cast.solve_pose(h, h.spec['pose']); T = {}
    def mat(n):
        if n not in T: D = Q.Dof(n); M = Matrix.Translation(Q.pos(n)) @ D.to_4x4() @ Matrix.Translation(-Q.head(n)); T[n] = np.array(M)
        return T[n]
    for part, ob in h.parts.items():
        if ob.type != 'MESH' or part in ('body', 'eyes', 'cornea', 'tears', 'teeth', 'tongue', 'shoes', 'lashes', 'brows', 'trousers') or 'rig' not in ob.modifiers or ob.data.shape_keys: continue
        nm = {g.index: g.name for g in ob.vertex_groups}; hd = {i: n[-1] for i, n in nm.items() if n[:-2].startswith(('wrist', 'finger', 'metacarpal'))}
        if not hd: continue
        co = np.empty(len(ob.data.vertices)*3, 'f4'); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); add = {}
        for v in ob.data.vertices:
            G = [(g.group, g.weight) for g in v.groups if nm.get(g.group) in bn]; q = {}
            for i, w in G:
                if i in hd: q[hd[i]] = q.get(hd[i], 0)+w
            if sum(q.values()) < .01: continue
            tot = sum(w for _, w in G); W = {}
            for i, w in G: n = 'lowerarm02.'+hd[i] if i in hd else nm[i]; W[n] = W.get(n, 0)+w/tot
            A = sum(w/tot*mat(nm[i]) for i, w in G); B = sum(w*mat(n) for n, w in W.items()); x = np.linalg.solve(B, A @ np.array([*co[v.index], 1.]))
            co[v.index] = x[:3]; add[v.index] = W
        for g in [ob.vertex_groups[n] for i, n in nm.items() if i in hd]: g.remove(list(add))
        for i, W in add.items():
            for n, w in W.items(): (ob.vertex_groups.get(n) or ob.vertex_groups.new(name=n)).add([i], w, 'REPLACE')
        ob.data.vertices.foreach_set('co', co.ravel()); ob.data.update()
    g = getattr(h, 'garments', {}).get('coat')                                                  # pockets, lapels, buttons: same weights as the coat under them (never the hand next to them)
    if g is not None:
        from scipy.spatial import cKDTree
        bi = h.body_info.ix; nb = [None]*g.W.shape[1]
        for n, i in bi.items(): nb[i] = n
        ok = np.nonzero(~g.sleeve_v)[0]; low = [i for n, i in bi.items() if n.startswith(('lowerarm', 'wrist', 'finger', 'metacarpal'))]; ok = ok[g.W[ok][:, low].sum(1) < .02]; kd = cKDTree(g.posed[ok]); MB = np.array([mat(n)[:3] for n in nb])
        for part, ob in h.parts.items():
            if not part.startswith(('pocket', 'lapels', 'buttons')) or ob.type != 'MESH' or 'rig' not in ob.modifiers: continue
            nv = len(ob.data.vertices); co = np.empty(nv*3, 'f4'); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); nm = {q.index: q.name for q in ob.vertex_groups}; W0 = np.zeros((nv, len(nb)))
            for v in ob.data.vertices:
                for q in v.groups:
                    if nm[q.group] in bi: W0[v.index, bi[nm[q.group]]] = q.weight
            W0 /= np.maximum(W0.sum(1, keepdims=True), 1e-9); H1 = np.c_[co, np.ones(nv)]; px = np.einsum('vb,bij,vj->vi', W0, MB, H1, optimize=True)
            dd, ii = kd.query(px, k=6); w = 1/np.maximum(dd, .003)**2; w /= w.sum(1, keepdims=True); W1 = (g.W[ok][ii]*w[..., None]).sum(1); W1 /= np.maximum(W1.sum(1, keepdims=True), 1e-9)
            A = np.einsum('vb,bij->vij', W1, MB, optimize=True); co = np.linalg.solve(A[:, :, :3], (px-A[:, :, 3])[..., None])[..., 0]; ob.data.vertices.foreach_set('co', co.astype('f4').ravel())
            for q in [q for q in ob.vertex_groups if q.name in bi]: ob.vertex_groups.remove(q)
            for b_ in np.nonzero(W1.max(0) > .002)[0]:
                q = ob.vertex_groups.new(name=nb[b_])
                for i in np.nonzero(W1[:, b_] > .002)[0]: q.add([int(i)], float(W1[i, b_]), 'REPLACE')
            ob.data.update()
    vg = h.body.vertex_groups.get('visible')
    if vg is None: return
    co = F._read(h.body); arm = {s: h.W[:F.N, [h.bones.index(n+'.'+s) for n in ('lowerarm01', 'lowerarm02', 'wrist')]].sum(1) for s in SIDES}; d_ = np.zeros((F.N, 3), 'f4')
    for s in SIDES:
        b = h.rig.data.bones; e, w = np.array(b['lowerarm01.'+s].head_local), np.array(b['wrist.'+s].head_local); a = (w-e)/np.linalg.norm(w-e); t = (co-w) @ a; m = (arm[s] > .5) & (t < -.03) & (t > -.125); vg.add([int(i) for i in np.nonzero(m & h.hidden[:F.N])[0]], 1., 'REPLACE')
        rad = co-w-t[:, None]*a; rn = np.linalg.norm(rad, axis=1, keepdims=True); k = np.clip((-t-.050)/.030, 0, 1)*m*(np.minimum(rn[:, 0]*.16, .005)); d_ -= rad/np.maximum(rn, 1e-6)*k[:, None]
    F._add_key(h.body, 'forearm', d_); h.body.data.shape_keys.key_blocks['u:forearm'].value = 1.

# ================================================================== poses -> resolved body
def _is_sit(m, i, h=None):
    """seated or not.  Actors of actors.py know it themselves (their clothes are baked for one of the two), others follow the pose names"""
    if i >= 0 and m.pose[i]['sit'] is not None: return m.pose[i]['sit']
    if hasattr(h, 'sit'): return bool(h.sit)
    for e in reversed(m.pose[:i+1]):
        if e['sit'] is not None: return e['sit']
        if e['name'] == 'sitzt': return True
        if e['name'].startswith('steht'): return False
    return None
def _params(h, i):
    """complete parameter set of pose event i (-1 = pose from the outfit)"""
    m = h._mo; k = ('p', i)
    if k in m.lower: return m.lower[k]
    base = dict(getattr(h, 'spec', {}).get('pose') or cast.POSES['lena']); e = m.pose[i] if i >= 0 else dict(name='steht', seat=None, table=None, mir=False, sit=None, lean=0, over={})
    sit = _is_sit(m, i, h)
    if sit is None: sit = bool(base.get('sit'))
    p = dict(POSES[e['name']]); p.update(e['over'])
    st = {x['hand'] for x in m.att if x['f'] is None}
    if e['name'] in ('reicht', 'telefon_ohr', 'handy_schauen', 'trinkt') and st == {'L'} and not e['over']: e = dict(e, mir=not e['mir'])      # the prop is in the left hand: act with that one
    if sit and not base.get('sit'): q = dict(DEFAULT_SIT); lap = {s: q['arm_'+s] for s in SIDES}
    else: q = {k_: base[k_] for k_ in (base if bool(base.get('sit')) == bool(sit) else cast.POSES['lena'])}; lap = {s: dict(space='sh', pt='wrist', raw=True, at=base['arm_'+s]['target'], pole=base['arm_'+s].get('pole', (.3*SGN[s], 1, -.2)), **base['arm_'+s].get('hand', {})) for s in SIDES}
    if e['name'] == 'steht' and i >= 0 and not sit and e['over'].get('arme') == 'frei': lap = {s: HANDS['haengt'] for s in SIDES}
    arms = {}
    for s in SIDES:
        a = p.get('arm_'+({'L': 'R', 'R': 'L'}[s] if e['mir'] else s)); a = p.get('arms') if a is None and 'arms' in p else a
        if isinstance(a, str): a = HANDS[a]
        arms[s] = a or lap[s]
    mx = -1 if e['mir'] else 1; add = lambda k_: tuple(x+y*z for x, y, z in zip(q.get(k_, (0, 0, 0)), p.get(k_, (0, 0, 0)), (1, mx, mx)))
    hk = p.get('head_keep', 1.)
    r = dict(sit=sit, arms=arms, lap=lap, chest=add('chest'), neck=tuple(x*hk for x in q.get('neck', (0, 0, 0))), head=tuple(x*hk for x in q.get('head', (0, 0, 0))), eyes=q.get('eyes', (0, 0)), dyn=p.get('dyn'), q=q)
    r['neck'] = tuple(x+y*z for x, y, z in zip(r['neck'], p.get('neck', (0, 0, 0)), (1, mx, mx))); r['head'] = tuple(x+y*z for x, y, z in zip(r['head'], p.get('head', (0, 0, 0)), (1, mx, mx)))
    r['chest'] = (r['chest'][0]+e['lean'], *r['chest'][1:])
    for s in SIDES:
        c = p.get('clav_'+({'L': 'R', 'R': 'L'}[s] if e['mir'] else s), p.get('clav')); r['clav_'+s] = tuple(q.get('clav_'+s, (0, 4*SGN[s], 0))) if c is None else (c[0], c[1]*SGN[s], c[2]*SGN[s])
    r['table'] = e['table'] or getattr(h, 'table', None) or (.74 if sit else .95); seat = e['seat'] or getattr(h, 'seat', None) or q.get('seat') or .46
    _lower(h, r, q, seat); m.lower[k] = r; return r
def _lower(h, r, q, seat):
    """pelvis position / angles and feet of one pose"""
    k = h._mo.k; P = Poser(h); sole = h.spec.get('sole', .022); hd = P.head; r['feet'] = {}
    if not r['sit']:
        st = '.'+q.get('stance', 'L'); sg = 1 if st == '.L' else -1; hr = q.get('hip_roll', 4)*sg; r['hip'] = (q.get('hip_pitch', 0), -hr, q.get('hip_yaw', 0)); r['undo'] = (-q.get('hip_pitch', 0), hr*1.35, -q.get('hip_yaw', 0)*.6)
        P.D['root'] = _eul(r['hip'])
        for S_ in SIDES: x, y, yaw = q['foot_'+S_]; z = hd('foot.'+S_).z+sole; r['feet'][S_] = (Vector((x, y, z)), _axis('Z', yaw).to_quaternion(), Vector((0, -1, .02)))
        full = ((hd('lowerleg01'+st)-hd('upperleg01'+st)).length+(hd('foot'+st)-hd('lowerleg01'+st)).length)*q.get('stretch', .994); T = r['feet'][st[1]][0]
        w = Vector((T.x-sg*q.get('over', .045), T.y+.015, 0)); w.z = T.z+math.sqrt(full*full-(w.x-T.x)**2-(w.y-T.y)**2); r['root'] = w-P.pos('upperleg01'+st); r['stance'] = 1.
    else:
        r['hip'] = (q.get('hip_pitch', -8), 0, q.get('hip_yaw', 0)); r['undo'] = (-r['hip'][0], 0, -r['hip'][2]*.6); P.D['root'] = _eul(r['hip']); j = (P.pos('upperleg01.L')+P.pos('upperleg01.R'))/2
        up = h.spec.get('hip_up', .105*k['arm']); H0 = Vector((0, q.get('hip_y', 0), seat+up)); r['root'] = H0-j; r['stance'] = 0.; own = bool(q.get('sit')); reach = (k['thigh']+k['shin'])*.97     # same geometry as cast.solve_pose
        for S_ in SIDES:
            x, y, yaw = q['foot_'+S_]; fz = hd('foot.'+S_).z+sole; a = Vector((x, y, fz)) if own else Vector((x*k['arm'], -k['thigh']*1.05+y*k['arm'], fz)); pitch = 0.
            hang = H0.z-k['shin']*.985-.03                                                                  # short legs on a high seat: feet hang free
            if hang > fz+.03 or (a-H0).length > reach+.1: a = Vector((x, -k['thigh']*.97, max(fz, hang))); pitch = 16. if hang > fz+.03 else 0.
            r['feet'][S_] = (a, (_axis('Z', yaw) @ _axis('X', pitch)).to_quaternion(), Vector((x*.35, -1, .9)))
def _torso(P, pr):
    P.root_loc = pr['root']; P.D['root'] = _eul(pr['hip']); ch = Vector(pr['chest'])+Vector(pr['undo'])
    for n, k in (('spine05', .1), ('spine04', .25), ('spine03', .25), ('spine02', .25), ('spine01', .15)): P.local[n] = _eul(ch*k)
    nk = Vector(pr['neck']); P.local['neck01'] = _eul(nk*.3); P.local['neck02'] = P.local['neck03'] = _eul(nk*.35); P.local['head'] = _eul(pr['head'])
    for s in SIDES: P.local['clavicle.'+s] = _eul(pr['clav_'+s])
    P.flush()
def _arm_goal(h, P, s, a, pr):
    """arm spec -> (wrist position, hand rotation as quaternion, pole vector) in rig space"""
    k = h._mo.k; g = SGN[s]; raw = a.get('raw'); mx = (lambda v: Vector(v)) if raw else (lambda v: Vector((v[0]*g, v[1], v[2]))); sp = a.get('space', 'sh'); at = mx(a['at']); K = k['arm']; R = None
    if sp == 'sh': o = P.pos('upperarm01.'+s); at = at*(1 if raw else K)
    elif sp == 'chest': R = P.Dof('spine01'); o = (P.pos('upperarm01.L')+P.pos('upperarm01.R'))/2; at = R @ (at*K)
    elif sp == 'head': R = P.Dof('head'); o = P.pos('head'); at = R @ (at*k['head'])
    elif sp == 'hip': R = P.Dof('root'); o = P.pos('upperleg01.'+s); at = R @ (at*K)
    elif sp == 'thigh': o = _knee(h, P, s, pr); u = P.pos('upperleg01.'+s)-o; u.normalize(); R = _frame(-u, Vector((1, 0, 0))) @ _frame(Vector((0, -1, 0)), Vector((1, 0, 0))).transposed(); at = R @ (at*K)
    elif sp == 'mid': o = (P.pos('upperarm01.L')+P.pos('upperarm01.R'))/2
    elif sp == 'table': o = Vector((0, 0, pr['table'])); at = Vector((at.x*K, at.y*K, at.z))
    if k['coat'] and 'coat' in a: at = at+(R @ mx(a['coat']) if R else mx(a['coat']))
    d, pl = mx(a['dir']).normalized(), mx(a['palm'])
    if R and sp != 'thigh' and not a.get('world'): d, pl = R @ d, R @ pl
    elif sp == 'thigh': d, pl = R @ d, R @ pl
    f, p0, ax, c = _hand_axes(h, s); D = _frame(d, pl) @ _frame(f, p0).transposed(); pt = o+at
    if a.get('pt') != 'wrist': pt = pt-D @ (c-P.head('wrist.'+s))
    return pt, D.to_quaternion(), mx(a.get('pole', (.35, 1, -.3))).normalized()
def _mixgoal(L):
    G = None; acc = 0
    for g, w in L:
        acc += w
        if G is None: G = g
        else: t = w/acc; G = (G[0].lerp(g[0], t), G[1].slerp(g[1] if G[1].dot(g[1]) >= 0 else -g[1], t), G[2]*(1-t)+g[2]*t)
    return (G[0].copy(), G[1].copy(), G[2].copy())
def _knee(h, P, s, pr):
    T, _, pole = pr['feet'][s]; A = P.pos('upperleg01.'+s); k = h._mo.k; t = T-A; d = min(t.length, (k['thigh']+k['shin'])*.999); td = t.normalized(); ca = (k['thigh']**2+d*d-k['shin']**2)/(2*k['thigh']*d); p = (pole-td*pole.dot(td)).normalized(); return A+td*k['thigh']*ca+p*k['thigh']*math.sqrt(max(0, 1-ca*ca))
_CURL = dict(curl=(14, 20, 25, 30), joints=(1., 1.25, .8), spread=0., thumb=(8, 12, 14), thumb_in=10.)
def _fing(a):
    a = HANDS.get(a.get('hand'), {}) | a if isinstance(a.get('hand'), str) else a
    return np.array([*a.get('curl', _CURL['curl']), *a.get('joints', _CURL['joints']), a.get('spread', 0.), *a.get('thumb', _CURL['thumb']), a.get('thumb_in', 12.), *[0.]*12], 'f8')
TWC = math.radians(0)                                                                                   # centre of the twist range (R side, mirrored for L)
def _hand_rel(h, P, s, goal):
    """hand relative to the forearm for a goal: (twist about the forearm, swing) with the soft wrist limit"""
    q = '.'+s; P.two_bone('upperarm01'+q, 'lowerarm01'+q, 'wrist'+q, goal[0], goal[2]); Dl = P.D['lowerarm01'+q]; ax = (P.head('wrist'+q)-P.head('lowerarm01'+q)).normalized()
    rel = Dl.to_quaternion().inverted() @ goal[1]; tw = 2*math.atan2(Vector((rel.x, rel.y, rel.z)).dot(ax), rel.w); c0 = TWC*(1 if s == 'R' else -1); tw = (tw-c0+math.pi) % (2*math.pi)-math.pi+c0
    sw = rel @ Quaternion(ax, tw).inverted(); sw = sw if sw.w >= 0 else -sw; an = sw.angle; lim = math.radians(68)
    return tw, (Quaternion(sw.axis, lim+(an-lim)*.25) if an > lim else sw)
POLAR = .2
def _polar(h, P, s, x):
    """wrist point -> (direction from the shoulder, elbow angle); blending these two bends the arm evenly and keeps the hand away from the body"""
    A, B, C = (P.head(n+'.'+s) for n in ('upperarm01', 'lowerarm01', 'wrist')); a, b = (B-A).length, (C-B).length; v = x-P.pos('upperarm01.'+s); d = min(v.length, (a+b)*.9995)
    return v.normalized(), math.acos(max(-1, min(1, (a*a+b*b-d*d)/(2*a*b)))), a, b
def _apply_arm(h, P, s, goal, fi, tips=None, rel=None):
    q = '.'+s; pos, Dq, pole = goal; n1, n2, l1, l2, w = ['upperarm01'+q, 'upperarm02'+q, 'lowerarm01'+q, 'lowerarm02'+q, 'wrist'+q]
    tr = _hand_rel(h, P, s, goal); Df = P.D[n1]; Dl = P.D[l1]; u = (P.head(l1)-P.head(n1)).normalized(); pD = P.parentD(n1); R = pD.transposed() @ Df; tw = _twist(R, u); ex = (tw-h._t0[s]+math.pi) % (2*math.pi)-math.pi
    P.D[n1] = Df @ Matrix.Rotation(-ex*.55, 3, u); P.D[n2] = Df
    ax = (P.head(w)-P.head(l1)).normalized(); tw, sw = rel or tr; qt = Quaternion(ax, tw)
    P.D[l1] = Dl @ Matrix.Rotation(tw*.22, 3, ax); P.D[l2] = P.D[l1] @ Matrix.Rotation(tw*.42, 3, ax); P.D[w] = Dl @ (sw @ qt).to_matrix()
    f, palm, across, _ = _hand_axes(h, s); c, jn, sp, th, ti = fi[:4], fi[4:7], fi[7], fi[8:11], fi[11]; xt = fi[12:24] if len(fi) > 23 else [0.]*12; F_ = _finger_axes(h, s)
    for i in range(4):
        for j in range(3):
            n = f'finger{i+2}-{j+1}{q}'; R = Matrix.Rotation(math.radians(c[i]*jn[j]+xt[i*3+j]+(tips[i]*(1., .6, .3)[j] if tips is not None else 0)), 3, F_[n])
            if j == 0: R = Matrix.Rotation(math.radians(sp*(i-1.5))*(1 if s == 'R' else -1)*-1, 3, palm) @ R
            P.local[n] = R
    for j in range(3):
        n = f'finger1-{j+1}{q}'; R = Matrix.Rotation(math.radians(th[j]), 3, F_[n]); P.local[n] = Matrix.Rotation(math.radians(ti), 3, F_['in']) @ R if j == 0 else R
def _finger_axes(h, s):
    k = '_fa'+s
    if hasattr(h, k): return getattr(h, k)
    f, palm, across, _ = _hand_axes(h, s); o = {}; b = h.rig.data.bones; q = '.'+s
    for i in range(1, 6):
        for j in range(1, 4):
            n = f'finger{i}-{j}{q}'; d = (b[n].tail_local-b[n].head_local).normalized(); o[n] = d.cross(palm if i > 1 else (palm*.45-across).normalized()).normalized()
            if i == 1 and j == 1: o['in'] = d.cross(palm).normalized()
    setattr(h, k, o); return o

# ================================================================== per-frame evaluation
def _start(m): return max([1]+[e['f0'] for e in m.idle])
def _xfade(ev, f, m, lag=0., stretch=1., ba=None):
    """[(event index or -1, weight)] : cascade of eased cross-fades"""
    st = _start(m); w = [(-1, 1.)]
    for i, e in enumerate(ev):
        if e['f'] > f and e['f'] > st: break
        a = 1. if e['f'] <= st else _ez((f-e['f']-lag)/((ba or {}).get(i, e['bl'])*stretch)); w = [(j, x*(1-a)) for j, x in w if x*(1-a) > 1e-5]+([(i, a)] if a > 0 else [])
    return w
def _idle_state(m, f):
    if not m.idle: return None
    e = m.idle[0]
    if 'N' not in e:
        rng = np.random.default_rng(e['seed']*7919+13); e['N'] = [_Noise(rng) for _ in range(14)]; e['per'] = rng.uniform(3.7, 4.7); e['ph'] = rng.uniform(0, 1); T = (e['f1']-e['f0'])/FPS; g = []; t = -.2
        while t < T+1: g.append((t, rng.normal(0, 1), rng.normal(0, 1))); t += rng.choice([rng.uniform(.35, .9), rng.uniform(.9, 2.6)])
        e['sac'] = g; e['rng'] = rng
    f = min(max(f, e['f0']), e['f1']); t = (f-e['f0'])/FPS; c = (t/e['per']+e['ph']) % 1; br = .5-.5*math.cos(math.pi*c/.42) if c < .42 else .5+.5*math.cos(math.pi*min(1, (c-.42)/.5)); sx = sy = 0.
    for i, (a, x, y) in enumerate(e['sac']):
        if t >= a: r = min(1, (t-a)*FPS/1.5); px, py = e['sac'][i-1][1:] if i else (0, 0); sx, sy = px+(x-px)*r, py+(y-py)*r
    return dict(t=t, br=br, N=e['N'], a=e['a'], sac=(sx, sy))
def _speech(h, frames):
    """sum of all talk events on these frames, plus body accents"""
    m = h._mo; n = len(frames); R = dict(ch={c: np.zeros(n) for c in S.CH}, act=np.zeros(n), close=np.zeros(n), nod=np.zeros(n), brow=np.zeros(n), yaw=np.zeros(n), roll=np.zeros(n), beat=np.zeros(n), breath=np.zeros(n), blinks=[]); fr = np.asarray(frames, 'f8')
    for i, e in enumerate(m.talk):
        fps = e['fps']; T = S.track(e['words'], fr, fps, e['loud']); t = fr/fps; rng = np.random.default_rng(len(e['words'])*31+i)
        for c in S.CH: R['ch'][c] = np.where(T['act'] > R['act'], T['ch'][c], R['ch'][c]) if i else T['ch'][c]
        R['close'] = np.maximum(R['close'], T['close']); g = lambda c, a, b: np.where(t < c, np.exp(-((t-c)/a)**2), np.exp(-((t-c)/b)**2)); last = -9; side = 1.
        for k, (ts, st, end, qu, b) in enumerate(T['info']):
            if st > .75 and ts-last > .45 or end and ts-last > .3:
                last = ts; A = e['en']*st*rng.uniform(.75, 1.2); side = -side if rng.random() < .6 else side
                if qu and end: R['nod'] += -2.2*A*g(ts+.1, .18, .5); R['brow'] += .55*A*g(ts, .2, .5); R['roll'] += 1.6*side*A*g(ts+.1, .25, .6)
                else: R['nod'] += 2.3*A*g(ts+.03, .11, .22)-.8*A*g(ts-.20, .10, .12); R['brow'] += (.30 if rng.random() < .65 else .08)*A*g(ts-.03, .12, .30)
                R['yaw'] += 1.5*side*A*g(ts+.05, .25, .45); R['beat'] += A*g(ts, .13, .28)
            if end and rng.random() < .75: R['blinks'].append(int(round((b+.06)*fps)))
        R['act'] = np.maximum(R['act'], T['act']); R['breath'] = np.maximum(R['breath'], np.exp(-((t-(T['t0']-.28))/.16)**2)*(T['t0'] > .35))
    return R
def _emo_body(m, f):
    v = np.zeros(12)
    for i, w in _xfade(m.emo, f, m, 1., 1.8):
        if i < 0: continue
        b = EMO_BODY.get(m.emo[i]['name']); v += w*m.emo[i]['s']*np.array(b) if b else 0
    return v                                                    # head xyz, neck xyz, chest x, shoulders up, shoulders forward, eye yaw, eye pitch, breath
def _solve(h, f, sp=None, fi=0, want=None):
    """full body at frame f -> Poser (rest-space rotations, root location)"""
    m = _mo(h); P = Poser(h); st = _start(m); I = _idle_state(m, f); eb = _emo_body(m, f); lau = _laugh(m, f)
    W = _xfade(m.pose, f, m); Wa = _xfade(m.pose, f, m, .7, 1.12); Wh = _xfade(m.pose, f, m, 1.5, 1.15); pp = {i: _params(h, i) for i in {i for i, _ in W+Wa+Wh}}
    mix = lambda k_: tuple(sum(w*pp[i][k_][j] for i, w in W) for j in range(3))
    pr = {k_: mix(k_) for k_ in ('chest', 'neck', 'head', 'hip', 'undo', 'clav_L', 'clav_R')}; pr['root'] = Vector(mix('root')); pr['feet'] = {}; pr['table'] = sum(w*pp[i]['table'] for i, w in W)
    sitw = sum(w for i, w in W if pp[i]['sit']); rise = 4*sitw*(1-sitw); pr['chest'] = (pr['chest'][0]+26*rise, *pr['chest'][1:]); pr['root'].y -= .07*rise
    for s in SIDES:
        T = Vector((0, 0, 0)); pole = Vector((0, 0, 0)); q = None; acc = 0
        for i, w in W:
            t_, q_, p_ = pp[i]['feet'][s]; T += t_*w; pole += p_*w; acc += w; q = q_.copy() if q is None else q.slerp(q_, w/acc)
        acc = 0
        for (i0, _), (i, w) in zip([(None, 0)]+W, W):                                                      # a moving foot is lifted
            acc += w; t = w/acc
            if i0 is not None: T.z += min(.06, (pp[i0]['feet'][s][0]-pp[i]['feet'][s][0]).length*.35)*4*t*(1-t)*acc
        pr['feet'][s] = (T, q, pole)
    # --- idle, emotion, speech on top
    hd, nk, ch = np.array(pr['head'], 'f8'), np.array(pr['neck'], 'f8'), np.array(pr['chest'], 'f8'); br = 0.
    if I:
        N, t, a, br = I['N'], I['t'], I['a'], I['br']*I['a']; stn = 1-sitw; pr['root'] = pr['root']+Vector((a*.0050*N[0](t*.8)*(stn+.2), 0, 0)); pr['hip'] = (pr['hip'][0], pr['hip'][1]+a*.35*N[2](t)*stn, pr['hip'][2]+a*.5*N[1](t)*stn)
        ch += (-.9*br+a*.5*N[3](t), a*.45*N[4](t), a*.7*N[1](t+1)); nk += (.5*br+a*.8*N[5](t), a*.5*N[6](t), a*1.1*N[7](t)); hd += (a*1.0*N[5](t+.4), a*.9*N[6](t+.3), a*1.5*N[7](t+.25))
    hd += eb[0:3]; nk += eb[3:6]; ch[0] += eb[6]; beat = act = 0.
    if sp is not None: act = sp['act'][fi]; beat = sp['beat'][fi]; br = max(br*(1-.4*act), sp['breath'][fi]*.9); hd += (sp['nod'][fi]*.65, sp['roll'][fi], sp['yaw'][fi]*.6); nk += (sp['nod'][fi]*.45, 0, sp['yaw'][fi]*.5); ch[0] += sp['nod'][fi]*.18
    hd[0] += lau*2.5; ch[0] += lau*2.2; br = br+eb[11]
    pr['head'], pr['neck'], pr['chest'] = tuple(hd), tuple(nk), tuple(ch)
    for s in SIDES: c = pr['clav_'+s]; g = SGN[s]; pr['clav_'+s] = (c[0], c[1]-g*(.8*br+eb[7]+2.2*lau), c[2]-g*eb[8])
    P.br = br; _torso(P, pr)
    # --- gaze: head part first, then arms (phone at the ear follows the head)
    L = _gaze(h, P, m, f, pr, I, eb, act)
    ag = lambda s, i: _mixgoal([(_arm_goal(h, P, s, q_, pp[i] | dict(feet=pr['feet'], table=pr['table'])), v_) for q_, v_ in _adapt(m, pp[i], s, f, h)])
    ba = m.lower.setdefault('ba', {})
    for (i0, _), (i, _) in zip(W, W[1:]):                                                                  # long ways take longer: the hand peaks at about 2.5 m/s (at most 1.6 x blend)
        if i not in ba: b_ = m.pose[i]['bl']; ba[i] = min(1.6*b_, max(b_, 17*max((ag(s, i0)[0]-ag(s, i)[0]).length for s in SIDES)))
    Wa = _xfade(m.pose, f, m, .7, 1.12, ba); Wh = _xfade(m.pose, f, m, 1.5, 1.15, ba)
    for i, _ in Wa+Wh:
        if i not in pp: pp[i] = _params(h, i)
    for s in SIDES:
        T, q, pole = pr['feet'][s]; D = q.to_matrix(); fwd = D @ Vector((0, -1, 0)); a = P.head('lowerleg01.'+s)-P.head('upperleg01.'+s); po = Vector((pole.x+fwd.x*(1 if abs(pole.x) < 1e-6 else .3), pole.y if pole.z > .1 else fwd.y, pole.z))
        P.two_bone('upperleg01.'+s, 'lowerleg01.'+s, 'foot.'+s, T, po, rest_hinge=Vector((0, -1, 0)).cross(a.normalized())); P.D['foot.'+s] = D
        G = None; acc = 0; arms = {i: _adapt(m, pp[i], s, f, h) for i, _ in Wa}; goal = lambda i: _mixgoal([(_arm_goal(h, P, s, q_, pp[i] | dict(feet=pr['feet'], table=pr['table'])), v_) for q_, v_ in arms[i]])
        ay = ax = 0.; g0 = rl = None
        for i, w in Wa:                                                                                    # hands travel on an arc in front of the body
            acc += w; g1 = goal(i); t = w/acc
            if len(Wa) > 1: r1 = _hand_rel(h, P, s, g1); rl = r1 if G is None else (rl[0]+(r1[0]-rl[0])*t, rl[1].slerp(r1[1], t))      # in a transition the hand turns with the forearm
            if G is None:
                G = g1
                if len(Wa) > 1: dr, el, la, lb = _polar(h, P, s, g1[0])
            else: d_ = (g0[0]-g1[0]).length; G = _mixgoal([(G, 1-t), (g1, t)]); v1, e1, *_ = _polar(h, P, s, g1[0]); dr = Quaternion().slerp(dr.rotation_difference(v1), t) @ dr; el += (e1-el)*t; ay = ay*(1-t)+min(.09, d_*.22)*4*t*(1-t); ax = ax*(1-t)+min(.03, d_*.08)*4*t*(1-t)
            g0 = g1
        G = ((G[0].lerp(P.pos('upperarm01.'+s)+dr*math.sqrt(la*la+lb*lb-2*la*lb*math.cos(el)), POLAR) if len(Wa) > 1 else G[0])+Vector((SGN[s]*ax, -ay, 0)), G[1].copy(), G[2].copy())
        ah = {i: arms[i] if i in arms else _adapt(m, pp[i], s, f, h) for i, _ in Wh}; fi_ = sum(w*v_*_fing(q_) for i, w in Wh for q_, v_ in ah[i]); fr_ = sum(w*v_ for i, w in Wa for q_, v_ in arms[i] if q_.get('space', 'sh') in ('sh', 'chest') and not q_.get('still')); g = SGN[s]; tips = None
        if beat and fr_ > 0: b_ = beat*fr_*(1. if s == 'R' else .45); G[0].z += .016*b_; G[0].y -= .012*b_; G = (G[0], G[1] @ Quaternion((1, 0, 0), math.radians(-3.5*b_)), G[2])
        if I and fr_ > 0: G[0].x += .0025*I['N'][8](I['t'])*I['a']*fr_; G[0].z += .002*I['N'][9](I['t'])*I['a']*fr_; fi_[:4] += 2.*I['N'][10](I['t'])*I['a']*fr_
        ty = sum(w for i, w in Wa if pp[i]['dyn'] == 'tippt')
        if ty > .5: tips, dx = _typing(f, s); G[0].x += dx*ty; tips = tips*ty
        gw = _grip_w(m, s, f)
        for gn, w in gw: fi_ = fi_*(1-w)+(gn if isinstance(gn, np.ndarray) else _fing(GRIPS[gn]))*w
        _apply_arm(h, P, s, (G[0], G[1], G[2]), fi_, tips, rl)
    P.C = {}; P._p = {}; _eyes(h, P, L); return P
def _adapt(m, p, s, f, h):
    """[(arm spec, weight)]: the pose arm, adjusted to what the hands hold"""
    A = p['arms'][s]; out = [(A, 1.)]; ctx = _ctx(A)
    for x in m.att:
        w = _att_w(x, f); b = None; own = x['hand'] == s; md = x['mode']; other = {'L': 'R', 'R': 'L'}[x['hand']]
        if w <= 0: continue
        if md == 'box':
            c = ctx if own else _ctx(p['arms'][x['hand']])
            if ctx or own: b = _carry(x, c or 'neutral', s, p, h)
        elif md == 'cup' and own:
            if A is HANDS['_trinkt'] and x['grip'] == 'tasse': b = dict(A, at=(A['at'][0]+.034, A['at'][1]+.010, A['at'][2]+.012))
            elif ctx: b = dict(HOLD['cup', ctx]); b['at'] = (b['at'][0], b['at'][1], b['at'][2]-x['B'][0].z+.002-GRIPS[x['grip']]['at'][2]) if ctx == 'table' else b['at']
        elif md == 'papier' and not own and A is POSES['papier_lesen']['arms'] and x['w'] < .17: b = p['lap'][s]      # small slip: one hand is enough
        elif md == 'papier' and not own and ctx == 'table' and x['w'] >= .17: b = HOLD['papier', 'table']
        elif own and ctx and (md, ctx) in HOLD: b = HOLD[md, ctx]
        if b is not None: out = [(q, v*(1-w)) for q, v in out]+[(b, w)]
    return [(q, v) for q, v in out if v > 1e-4]
def _ctx(a):
    if a.get('raw') or a.get('space') == 'thigh' or a is HANDS['haengt']: return 'neutral'
    if a.get('space') == 'table': return 'table'
    return 'give' if a is POSES['reicht']['arm_R'] or a is POSES['hand_offen']['arm_R'] else None
def _carry(x, ctx, s, p, h):
    q, rel = _box_arm(x); a, b = x['B']; d = b.y-a.y; K = h._mo.k['arm']; y = -(.185+d/2)+(-.03 if h._mo.k['coat'] else 0); zb = -.36*K
    if ctx == 'give': y -= .10; zb += .06
    y = max(y, -.43*K); w = (b.x-a.x)/2+(.004 if q is PLATE else .014)
    if ctx == 'table': return dict(q, space='table', at=(w/K, -.40, .004+(.018 if q is PLATE else 0)-a.z+rel.z))
    return dict(q, space='mid', at=(w, y, zb-a.z+rel.z))
def _att_w(a, f):
    w = 1. if a['f'] is None else _ez((f-a['f']+5)/6)
    return w*(1-_ez((f-a['u'])/6)) if a['u'] is not None else w
def _papierpose(m, f):
    e = [e for e in m.pose if e['f'] <= max(1, f)]; return bool(e) and e[-1]['name'] in ('papier_lesen', 'papier', 'zeigt_blatt', 'zeigt_blatt_tief')          # both hands hold the sheet
def _grip_w(m, s, f):
    o = []
    for a in m.att:
        if a['hand'] != s and not (a['mode'] == 'papier' and a['w'] >= .17 and a.get('fi') is not None and _papierpose(m, f)) or not a['fing']: continue
        w = _att_w(a, f)
        if w > 0 and a['mode'] not in ('box', 'folder'): o.append((a['fi'] if a.get('fi') is not None else a['grip'], w))
    return o
def _typing(f, s):
    k = f/3.+(.5 if s == 'L' else 0); r = [math.sin(k*(1.7+.37*i)+i*2.1+(1 if s == 'L' else 0)) for i in range(4)]; return np.array([16*max(0, x)**2-5 for x in r]), .008*math.sin(k*.45)
def _laugh(m, f):
    v = 0.
    for i, w in _xfade(m.emo, f, m):
        if i >= 0 and m.emo[i]['name'] == 'lacht': t = max(0, f-m.emo[i]['f'])/FPS; v += w*m.emo[i]['s']*(.55+.45*math.exp(-t/1.6))*(.5+.5*math.sin(2*math.pi*3.1*t-1.2))*(.75+.25*math.sin(2*math.pi*.43*t))
    return v

# ================================================================== gaze
def _ang(d): return math.degrees(math.atan2(d.x, -d.y)), math.degrees(math.asin(max(-1, min(1, d.normalized().z))))
def _wrap(a): return (a+180) % 360-180
def _gaze(h, P, m, f, pr, I, eb, act):
    """turn neck + head towards the target; returns the wanted eye direction per blend state"""
    D0 = P.Dof('head'); e0 = P.pos('head')+D0 @ h._mo.k['eye']; fw = D0 @ Vector((0, -1, 0)); yh, ph = _ang(fw); yc, pc = _ang(P.Dof('spine01') @ Vector((0, -1, 0)))
    tilt = {}; ty = tp = 0.
    for i, w in _xfade([dict(e, bl=max(9, e['bl']*2.6)) for e in m.look], f, m, .8):
        if i < 0 or m.look[i]['T'] is None: continue
        e = m.look[i]; y, p = _ang(e['T']-e0); dy = _wrap(y-yh); dp = p-ph; hs = e['head']; need = max(0., abs(dy)-24)                  # the eyes stay inside a comfortable cone
        sy = math.copysign(max(abs(dy)*hs, need), dy); sp_ = dp*hs*.8; sy = max(-68-_wrap(yh-yc), min(68-_wrap(yh-yc), sy)); sp_ = max(-34, min(26, sp_)); ty += w*sy; tp += w*sp_
    if ty or tp:
        for n, k in (('neck01', .14), ('neck02', .16), ('neck03', .18), ('head', .52)): P.local[n] = P.local[n] @ _eul((-tp*k, 0, 0)); 
        nk = P.Dof('spine01'); up = Vector((0, 0, 1)); acc = Matrix.Identity(3)
        for n, k in (('neck01', .16), ('neck02', .17), ('neck03', .19), ('head', .48)): P.local[n] = Matrix.Rotation(math.radians(ty*k), 3, 'Z') @ P.local[n]
        P.flush()
    return dict(m=m, f=f, I=I, eb=eb, act=act)
def _eyes(h, P, L):
    m, f, I = L['m'], L['f'], L['I']; D = P.Dof('head'); fw0 = D @ Vector((0, -1, 0)); base = None; W = _xfade(m.look, f, m, 0., 1.); act = [(i, w) for i, w in W]; pit = 0
    for s in SIDES:
        n = 'eye.'+s; o = P.pos(n); d = None; acc = 0; lk = 0.
        for i, w in act:
            if i < 0 or m.look[i]['T'] is None:
                b = h.spec['pose'].get('eyes', (0, 0)) if i < 0 and not m.look and not h._mo.pose else (0, 0); v = D @ (_eul((b[0], 0, b[1])) @ Vector((0, -1, 0)))
            else: v = (m.look[i]['T']-o).normalized(); lk += w
            acc += w; d = v if d is None else d.slerp(v, w/acc) if d.angle(v) > 1e-4 else v
        l = D.transposed() @ d; y, p = _ang(l); y += L['eb'][9]*(1-.75*lk); p += L['eb'][10]*(1-.75*lk)
        if I: y += I['sac'][0]*(1.5-.7*lk)*I['a']; p += I['sac'][1]*(.8-.3*lk)*I['a']
        y = 30*math.tanh(y/30) if abs(y) > 18 else y; p = max(-26, min(20, p)); r = _eul((-p, 0, 0)); P.local[n] = Matrix.Rotation(math.radians(y), 3, 'Z') @ r; P.D.pop(n, None)
        for bn, k in (('orbicularis03.'+s, .55), ('orbicularis04.'+s, .28)):
            if bn in P.hd: P.local[bn] = _eul((-p*k, 0, 0))
    P.C = {}; P._p = {}

# ================================================================== face
def _face(h, frames, sp, gz):
    m = h._mo; n = len(frames); bk = getattr(h, 'spec', {}).get('expression', {}) or {}; ch = {u: np.zeros(n) for u in F.CHANNELS}; age = getattr(h, 'spec', {}).get('age', 30); I = m.idle[0] if m.idle else None
    for j, f in enumerate(frames):
        a = sp['act'][j]; lau = _laugh(m, f); nz = 1+(.05*I['N'][11](f/FPS) if I and 'N' in I else 0)
        for i, w in _xfade(m.emo, f, m):
            if i < 0: T = bk; k = 1.
            else: e = m.emo[i]; T = _emo_target(bk, e['name'], e['s'], nz)
            for u, v in T.items(): ch[u][j] += w*v
        if lau: ch['mouth-open'][j] += .10*lau; ch['eye-left-slit'][j] += .12*lau; ch['eye-right-slit'][j] += .12*lau
    act, cl = sp['act'], sp['close']; keep = {'mouth-corner-puller': .52, 'mouth-depression': .55, 'mouth-retraction': .55, 'mouth-upward-retraction': .45, 'mouth-elevation': .45, 'mouth-compression': .15}
    for u in ch:
        if u.startswith('mouth'): v = ch[u]*(1-act*(1-keep.get(u, .10))); v = v*(1-cl) if u in ('mouth-open', 'mouth-parling', 'mouth-depression-retraction', 'mouth-upward-retraction', 'mouth-elevation', 'mouth-part-later', 'mouth-protusion') else v; ch[u] = v
        if u in sp['ch']: ch[u] = ch[u]+sp['ch'][u]
    for s in ('left', 'right'):
        ch[f'eyebrows-{s}-up'] += .55*sp['brow']; ch[f'eyebrows-{s}-inner-up'] += .25*sp['brow']
    bl = np.zeros(n); fr = np.asarray(frames, 'f8')
    for b in _blinks(h, frames, sp, gz):
        x = fr-b; bl = np.maximum(bl, np.interp(x, [-.6, 1, 2, 3, 4, 5, 6.5, 8], [0, .62, 1, 1, .72, .38, .10, 0]))
    for s in ('left', 'right'):
        c = f'eye-{s}-closure'; ch[f'eye-{s}-slit'] = np.minimum(ch[f'eye-{s}-slit'], .34)*.7; ch[f'eye-{s}-opened-up'] += .10; ch[c] = np.clip(ch[c], 0, .08)*(1-bl)+.95*bl; ch[f'eye-{s}-opened-up'] *= 1-bl; ch[f'eye-{s}-slit'] *= 1-.55*bl
    for u, v in bk.items(): ch[u] = ch[u]-v
    return ch
def _emo_target(bk, name, s, nz=1.):
    """absolute unit weights: the personal resting face fades out, the emotion fades in"""
    T = {}; E = EMO[name]; g = E.get('_keep', .25)
    for u, v in bk.items(): k = g if u.startswith('mouth') else .45 if u.startswith('eye-') else E.get('_brow', .5); T[u] = v*(1-min(1, s)*(1-k))
    for u, v in E.items():
        if u[0] == '_': continue
        T[u] = T.get(u, 0)+v*s*nz
    return T
def _blinks(h, frames, sp, gz):
    m = h._mo; o = []
    if m.idle and m.idle[0]['bl']:
        e = m.idle[0]; rng = np.random.default_rng(e['seed']*101+7); f = e['f0']+rng.uniform(.5, 3.)*FPS
        while f < e['f1']-6:
            q = [i for i, w in _xfade(m.emo, f, m) if w > .5 and i >= 0]; nm = m.emo[q[0]]['name'] if q else ''; k = EMO.get(nm, {}).get('_blink', 1.); o.append(round(f)); f += rng.gamma(4., .85)*FPS/k
            if rng.random() < .10: o.append(round(o[-1]+9))
        o += [b for b in sp['blinks'] if e['f0'] < b < e['f1']-6]
    o += gz; o.sort(); r = []
    for b in o:
        if not r or b-r[-1] >= (9 if b in gz else 14): r.append(b)
    sh = [e['f'] for e in m.emo if e['name'] in ('geschockt', 'aengstlich')]                                    # eyes stay wide right after a shock
    return [b for b in r if not any(-2 <= b-x < 26 for x in sh)]

# ================================================================== bake
def _range(m):
    a = min([1]+[e['f'] for e in m.pose+m.emo+m.look]+[e['f0'] for e in m.idle]); z = [a+1]
    z += [e['f']+int(e['bl']*1.9)+6 for e in m.pose]+[e['f']+int(e['bl']*2)+4 for e in m.emo]+[e['f']+int(max(9, e['bl']*2.6))+4 for e in m.look]+[e['f1'] for e in m.idle]+[x[k]+8 for x in m.att for k in 'fu' if x[k] is not None]
    z += [int(t['words'][-1]['end']*t['fps'])+30 for t in m.talk]
    if m.idle: z = [max(a+1, m.idle[0]['f1'])]+[x for x in z]
    return a, max(z)
def bake(h, step=1):
    """write all F-curves from the recorded events (called automatically)"""
    m = _mo(h); a, b = _range(m); frames = list(range(a, b+1, step)); sp = _speech(h, frames); rig = h.rig; names = None; Q = {}; L = []; SC = []
    for j, f in enumerate(frames):
        P = _solve(h, f, sp, j)
        if names is None: names = _written(h, P); B = {n: rig.data.bones[n].matrix_local.to_3x3() for n in names}; Bt = {n: B[n].transposed() for n in names}
        for n in names: R = P.parentD(n).transposed() @ P.Dof(n); Q.setdefault(n, []).append((Bt[n] @ R @ B[n]).to_quaternion())
        L.append(rig.data.bones['root'].matrix_local.to_3x3().transposed() @ P.root_loc); SC.append(P.br)
    pb = rig.pose.bones
    for n in names:
        q = np.array([tuple(x) for x in Q[n]]); d = np.sign((q[1:]*q[:-1]).sum(1)); d[d == 0] = 1; q[1:] *= np.cumprod(d)[:, None]; q *= np.sign(q[0, 0]) or 1; pb[n].rotation_mode = 'QUATERNION'
        for c in range(4): F.put(rig, f'pose.bones["{n}"].rotation_quaternion', c, frames, q[:, c], 1e-6)
    L = np.array([tuple(x) for x in L]); pb['eye.L'].location = pb['eye.R'].location = (0, 0, 0)
    for c in range(3):
        F.put(rig, 'pose.bones["root"].location', c, frames, L[:, c], 1e-6)
    br = np.array(SC)
    for n, k in (('spine01', .010), ('spine02', .007)):
        for c in rig.data.bones[n].children: c.inherit_scale = 'NONE'
        for c, q in ((0, k), (1, 0), (2, 1.8*k)): F.put(rig, f'pose.bones["{n}"].scale', c, frames, 1+q*br, 1e-6)
    gz = []
    for i, e in enumerate(m.look):                                                                        # large gaze shifts come with a blink
        if i and e['f'] > _start(m) and m.look[i-1]['T'] is not None and e['T'] is not None:
            o = Vector((0, 0, h.rig.data.bones['eye.L'].head_local.z))
            if math.degrees((m.look[i-1]['T']-o).angle(e['T']-o)) > 22 and i % 2: gz.append(e['f'])
    F.write(h, frames, _face(h, frames, sp, gz)); h.rig['motion_range'] = (a, b)
    for s in SIDES: _empty(h, s, any(not _params(h, i)['arms'][s].get('raw') for i in range(len(m.pose))) or any(x['hand'] == s and x['f'] is None for x in m.att))
    f = bpy.context.scene.frame_current; bpy.context.scene.frame_set(f); return a, b
def _written(h, P):
    k = ('root', 'spine', 'neck', 'clavicle', 'upperarm', 'lowerarm', 'wrist', 'finger', 'upperleg01', 'lowerleg01', 'foot', 'eye', 'orbicularis'); return [n for n in P.order if n.startswith(k) or n == 'head']
