"""Render engine. Episode json -> frames.
 python3 film.py info   <slug>                      timeline + needed plates
 python3 film.py plates <slug> [shot ids..]         background plate + panorama per shot (once, cached in cache/work/plates)
 python3 film.py actors <slug> [shot ids..]         animated actor layer (every 2nd frame of 24 fps)   opts: res=720 spp=12 step=2 frames=a,b
 python3 film.py inserts <slug> [shot ids..]        close-up stills
 python3 film.py still  <slug> <shot> [frame]       quick composite check -> out/<slug>/check_<shot>.png
Timing comes from episodes/<slug>.timing.json (edit.py timing), else it is estimated from the word count."""
import sys, os, json, math, time, hashlib, re, importlib, numpy as np
ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT+'/lib'); W = ROOT+'/cache/work'; FPS = 24
SIZE = dict(gross=(.44, 85, 4.0), nah=(.66, 75, 4.0), halbnah=(1.05, 55, 4.0), halbtotal=(1.75, 40, 4.))      # frame height at the actor, lens, fstop
EYE = dict(lena=(1.56, .72), karim=(1.67, .77), ruth=(1.50, .69), jonas=(1.71, .78), viktor=(1.66, .77), emil=(1.28, .60))   # eye height standing, above the seat; overwritten by cache/eyes.json
if os.path.exists(ROOT+'/cache/eyes.json'): EYE.update({k: tuple(v) for k, v in json.load(open(ROOT+'/cache/eyes.json')).items()})
def words(t): return re.sub(r'\[[^\]]*\]', '', t).split()
def load(slug):
    e = json.load(open(f'{ROOT}/episodes/{slug}.json')); L = {l['id']: l for l in e['lines']}; tp = f'{ROOT}/episodes/{slug}.timing.json'
    if os.path.exists(tp): T = json.load(open(tp))
    else:
        T = dict(lines={}, shots={}); t = 0.
        for s in e['shots']:
            a = t; t += .1
            for i in s.get('lines', []):
                w = words(L[i]['text']); T['lines'][i] = dict(start=t, words=[dict(word=x, start=t+k*.31, end=t+k*.31+.27) for k, x in enumerate(w)]); t += .31*len(w); T['lines'][i]['end'] = t; t += .1
            t += s.get('pause', 0); T['shots'][s['id']] = [a, t]
    e['T'] = T; e['L'] = L; return e
def frames(e, s): a, b = e['T']['shots'][s['id']]; return round(a*FPS), max(round(b*FPS), round(a*FPS)+2)
# ---------------------------------------------------------------- camera
def build_set(s):
    m = importlib.import_module('set_'+s['set']); import inspect; k = {}
    if 'door' in inspect.signature(m.build).parameters: k['door'] = s.get('door') or 'zu'
    if s.get('wandbild') and 'wandbild' in inspect.signature(m.build).parameters: k['wandbild'] = s['wandbild']      # set 'cafe': wall with one print beside table 1
    if s.get('ware') and 'ware' in inspect.signature(m.build).parameters: k['ware'] = s['ware']      # set 'altstadt': what lies on the stall
    scr = s.get('screen')
    if scr and 'screen' in inspect.signature(m.build).parameters: import adapt; k['screen'] = adapt.gfx(scr)
    if s.get('names') and 'name' in inspect.signature(m.build).parameters: k['name'], k['name2'] = s['names']      # door plates of the set 'flur'
    S = m.build(s['variant'], **k)
    for o in [o for o in __import__('bpy').data.objects if o.name in (s.get('weg') or [])]: __import__('bpy').data.objects.remove(o)      # "weg": names of set objects that are not wanted
    for i, q in enumerate(s.get('dinge') or []):       # extra things in the set: {"kind", "data", "ort": [x, y, z], "dreh": degrees}
        import props, props_dinge as PD; o = (props.make if q['kind'] in props.MAKE else PD.ding)(q['kind'], **(q.get('data') or {})); o.name = f'ding_{i}'; o['near'] = int(q.get('nah', 0)); o.location = q['ort']; o.rotation_euler = (0, 0, math.radians(q.get('dreh', 0)))
    return m, S
def eye_of(key, mark):
    from mathutils import Vector; x, y, z, hd, k = mark; h = math.radians(hd); fw = Vector((math.sin(h), -math.cos(h), 0)); st, si = EYE[key]
    return Vector((x, y, z+(st if k == 'stand' else si)))+(fw*.11+Vector((-fw.y, fw.x, 0))*.028*st if k == 'stand' else fw*.13), fw          # standing: weight on one leg, head 4-5 cm to the side
def shifted(s, marks):
    """actor['shift'] = [dx, dy, turn]: moved on his mark (metres along his left hand side / backwards, degrees); for this shot only"""
    M = dict(marks)
    for a in s.get('actors', []):
        if a.get('shift'): x, y, z, hd, k = marks[a['mark']]; dx, dy, tu = a['shift']; h = math.radians(hd); M[a['mark']] = (x+dx*math.cos(h)-dy*math.sin(h), y+dx*math.sin(h)+dy*math.cos(h), z, hd+tu, k)
    return M
def solve_cam(s, S):
    """-> (loc, target, lens, fstop, focus point)"""
    from mathutils import Vector, Matrix
    M = S['marks']; up = Vector((0, 0, 1))
    if s.get('kamera'):       # camera by hand: [loc, target, frame height in metres at the focus (width = 9/16 of it), fstop]
        l, z, hh, fs = s['kamera']; l, z = Vector(l), Vector(z); q = eye_of(s['focus'], M[next(a for a in s['actors'] if a['key'] == s['focus'])['mark']])[0] if s.get('focus') else z; return l, z, 36*(q-l).dot((z-l).normalized())/hh, fs, q
    if s['type'] == 'totale' and not s.get('focus'):
        c = S['cams'][s.get('cam') or 'totale']; return Vector(c[0]), Vector(c[1]), c[2], c[3], Vector(c[1])
    H, lens, fs = SIZE[s.get('size') or 'nah']; A = {a['key']: a for a in s['actors']}; f = s['focus']; e, fw = eye_of(f, M[A[f]['mark']]); ot = [k for k in A if k != f]; ang = s.get('angle') or 'front'
    tot = Vector(S['cams']['totale'][0]); right = Vector((-fw.y, fw.x, 0))      # right = actor's left hand side seen from above, sign fixed below
    look = None; two = False
    if ot: oe, ofw = eye_of(ot[0], M[A[ot[0]]['mark']]); look = (oe-e).normalized()
    else:
        k = A[f].get('look')
        pm = s.get('partner')        # partner mark: the person he talks to is off camera
        if pm: look = (Vector(M[pm][:3])+up*(e.z-M[pm][2])-e).normalized()
    ax = look or fw; ax = Vector((ax.x, ax.y, 0)).normalized(); sd = Vector((-ax.y, ax.x, 0)); sg = 1 if (tot-e).dot(sd) >= 0 else -1     # stay on the side of the wide shot camera (180 degree rule)
    d = H*lens/36
    if ot and ang == 'ueber':                                                          # over the shoulder with the other one really in the picture: head, shoulder and arm at the edge, face of the focus person beside it
        v = Vector((e.x-oe.x, e.y-oe.y, 0)).normalized(); sd = Vector((-v.y, v.x, 0)); sg = 1 if (tot-e).dot(sd) >= 0 else -1; loc = Vector((oe.x, oe.y, max(oe.z, e.z)+dict(oben=.36, unten=-.02).get(s.get('height'), .10)))-v*1.15+sd*sg*.36
        x = e-loc; o_ = Vector((oe.x-loc.x, oe.y-loc.y, 0)); a1 = math.atan2(x.y, x.x); a2 = math.atan2(o_.y, o_.x); df = (a2-a1+math.pi) % (2*math.pi)-math.pi; am = a1+df*.44; hw = abs(df)*.5+.055
        d = x.length; lens = max(35, min(85, 36*9/16/2/math.tan(hw))); H = d*36/lens; T = loc+Vector((math.cos(am)*d, math.sin(am)*d, e.z-loc.z-.13*H)); return loc, T, lens, fs, e
    if ot and s.get('size') in ('halbnah', 'halbtotal') and ang != 'schulter':       # two shot
        mid = (e+oe)/2; span = (e-oe).length; H = max(H, (span+.62)*16/9*.98); lens = min(lens, 45); d = min(H*lens/36, 3.3); lens = d*36/H
        n = sd*sg*.94+ax*(-.34 if ang == 'links' else .34 if ang == 'rechts' else 0)
        if abs(ax.dot(fw)) < .5: n = fw*.9+sd*sg*.3                                   # side by side people: from the front
        n = n.normalized(); T = mid-up*.12*H; loc = mid+n*d; two = True
    elif ot and ang == 'schulter':
        ub, us, uz = s.get('schulter') or (.55, .34, .04); loc = oe-(e-oe).normalized()*ub+sd*sg*us+up*uz      # schulter: [behind, beside, above] the partner's eyes in m
        n = None; d = (loc-e).length; lens = max(35, min(85, d*36/max(H, .8))); T = e-up*(.15 if s.get('schulter') else .10)*max(H, .8)
    else:
        a = dict(front=14, links=38, rechts=-38, schulter=24)[ang]*(1 if not look else 1)
        base = fw if not look or fw.dot(ax) < .3 else (fw+ax).normalized(); r = Matrix.Rotation(math.radians(a if ang != 'front' else 14), 3, 'Z')
        c1 = r @ base; c2 = r.inverted() @ base; n = c1 if (c1-c2).dot(sd*sg) >= 0 or ang in ('links', 'rechts') else c2
        loc = e+n*d; T = e-up*.135*H
    dz = dict(augen=-.02, unten=-.28, oben=.32)[s.get('height') or 'augen']; loc = loc+up*dz*min(1, d)
    return loc, T, lens, fs, e
def cam_obj(c, extra=1.10):
    """The frame is rendered a bit wider (extra) so that the 2D move has room."""
    import common; loc, T, lens, fs, foc = c; o = common.camera(loc, T, lens/extra, fs); n = o.rotation_euler.to_quaternion() @ __import__('mathutils').Vector((0, 0, -1)); o.data.dof.focus_distance = max(.2, (foc-loc).dot(n)-.02); return o
def key_of(s): return hashlib.md5(json.dumps([s['set'], s['variant'], s.get('door'), s.get('screen'), s['type'], s.get('cam'), s.get('partner'), s.get('focus'), s.get('size'), s.get('angle'), s.get('height'), [(a['key'], a['mark']) for a in s.get('actors', [])]]+([s['names']] if s.get('names') else [])+([s['kamera']] if s.get('kamera') else [])+[a['shift'] for a in s.get('actors', []) if a.get('shift')]+([s['dinge']] if s.get('dinge') else [])+([s['weg']] if s.get('weg') else [])+([s['wandbild']] if s.get('wandbild') else [])+([s['schulter']] if s.get('schulter') else [])+([s['ware']] if s.get('ware') else []), sort_keys=True).encode()).hexdigest()[:12]
def pano_key(s):
    f = next((a for a in s.get('actors', []) if a['key'] == s.get('focus')), None); return hashlib.md5(json.dumps([s['set'], s['variant'], s.get('door'), f and f['mark']]).encode()).hexdigest()[:10]
def post_off(sc):
    for a in ('compositing_node_group',):
        if hasattr(sc, a): setattr(sc, a, None)
    if hasattr(sc, 'use_nodes'):
        try: sc.use_nodes = False
        except Exception: pass
GRADE = dict(abend=(4600, .85), nacht=(4800, 1.75), daemmerung=(5200, .2), bank=(6200, 0.), buero=(6200, 0.), tag=(5900, .1))      # variant -> white balance (K), extra exposure
def grade(sc, s, exp):
    g = s.get('grade') or (0, 0); k, x = (g if g[0] > 1000 else None) or S_GRADE.get((s['set'], s['variant'])) or GRADE.get(s['variant'], (6500, 0)); v = sc.view_settings; v.use_white_balance = True; v.white_balance_temperature = k; v.white_balance_tint = 10; return exp+x
S_GRADE = {('supermarkt', 'abend'): (5900, .1)}
# ---------------------------------------------------------------- plates
def see_through(o):
    """glass panes and the like"""
    ms = [m.material for m in o.material_slots if m.material] if hasattr(o, 'material_slots') else []
    def g(m): return any((n.type == 'BSDF_PRINCIPLED' and n.inputs['Transmission Weight'].default_value > .4) or n.type in ('BSDF_GLASS', 'BSDF_TRANSPARENT') for n in m.node_tree.nodes) if m.node_tree else False
    return bool(ms) and all(g(m) for m in ms)
def is_near(o, s): return o.name not in s.get('ohne', []) and (not o.get('marks') or any(a['mark'] in o['marks'].split(',') for a in s.get('actors', [])))     # obj['marks']: near only for these marks; shot['ohne'] = names of near objects that are left out
def ghost(key, mark):
    """rough invisible body that throws the actor's shadow into the plate"""
    import bpy; from mathutils import Matrix, Vector; x, y, z, hd, kind = mark; st, si = EYE[key]; k = st/1.6; R = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(hd), 4, 'Z'); out = []
    if kind == 'stand': B = [((0, 0, z+st+.02), (.09, .10, .12)), ((0, 0, z+st*.70), (.21*k, .12*k, .34*k)), ((-.09*k, 0, z+st*.27), (.075*k, .085*k, st*.29)), ((.09*k, 0, z+st*.27), (.075*k, .085*k, st*.29)), ((-.09*k, -.05, z+.04), (.045, .13, .04)), ((.09*k, -.05, z+.04), (.045, .13, .04))]
    else: B = [((0, -.10, z+si+.02), (.09, .10, .12)), ((0, -.02, z+si*.42), (.21*k, .13*k, si*.46))]+[q for sx in (-.10*k, .10*k) for q in [((sx, -.24*k, z+.05), (.08*k, .28*k, .075)), ((sx, -.45*k, z*.5), (.06*k, .065*k, z*.55)), ((sx, -.52*k, .04), (.045, .13, .04))]]
    for c, r in B:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12); o = bpy.context.object; o.matrix_world = R @ Matrix.Translation(c) @ Matrix.Diagonal((*r, 1)); o.name = 'ghost'; o.visible_camera = False; o.visible_glossy = False; out.append(o)
    return out
def blocked(sc, dg, c):
    """goods, shelves or furniture that cannot be hidden stand between camera and face or chest"""
    from mathutils import Vector
    for z in (.03, -.28):
        tp = c[4]+Vector((0, 0, z)); d = c[0]-tp; hit, p, n, i, ob, mx = sc.ray_cast(dg, tp+d.normalized()*.3, d.normalized(), distance=max(.05, d.length-.2))
        if hit and not ob.get('wild') and not ob.get('near') and (ob.name not in sc.collection.all_objects or not any(w in ob.name.lower() for w in ('wand', 'wall', 'decke', 'fenster', 'tuer', 'ceil'))): return True
    return False
def plates(e, only, res=720, spp=24):
    import bpy, common; from mathutils import Vector; os.makedirs(W+'/plates', exist_ok=True); G = {}
    for s in e['shots']:
        if s['type'] == 'insert' or (only and s['id'] not in only): continue
        k = key_of(s)
        if os.path.exists(f'{W}/plates/{k}.json') and not FORCE: continue
        G.setdefault((s['set'], s['variant'], s.get('door') or 'zu', json.dumps(s.get('screen')))+((json.dumps(s['names']),) if s.get('names') else ())+((json.dumps(s['dinge']),) if s.get('dinge') else ())+((json.dumps(s['weg']),) if s.get('weg') else ())+((s['wandbild'],) if s.get('wandbild') else ())+((s['ware'],) if s.get('ware') else ()), {})[k] = s
    for g, D in G.items():
        common.reset(); t = time.time(); m, S = build_set(next(iter(D.values()))); sc = bpy.context.scene; print('SET', g, round(time.time()-t), 's', flush=True)
        exp = grade(sc, next(iter(D.values())), S.get('exposure', 0)); near = [o for o in sc.objects if o.get('near')]; post_off(sc); sc.render.use_persistent_data = True; bpy.context.view_layer.update()
        nk = hashlib.md5(json.dumps(g).encode()).hexdigest()[:10]; nf = f'{W}/plates/near_{nk}.blend'
        for o in near: o['mw'] = [x for r in o.matrix_world for x in r]
        bpy.data.libraries.write(nf, set(near), fake_user=True) if near else None
        S0 = S
        for k, s in D.items():
            S = dict(S0, marks=shifted(s, S0['marks'])); c = solve_cam(s, S); hid = []; dg = bpy.context.evaluated_depsgraph_get()
            if s.get('focus') and not s.get('kamera') and blocked(sc, dg, c):           # camera stands in a shelf or behind furniture: take the next free angle
                for q in [dict(s, angle=x) for x in ('front', 'links', 'rechts')]+[dict(s, angle='front', size='halbnah')]:
                    c2 = solve_cam(q, S)
                    if not blocked(sc, dg, c2): c = c2; print('  KAMERA VERSTELLT', s['id'], q['angle'], q.get('size'), flush=True); break
                else: print('  KAMERA VERDECKT', s['id'], flush=True)
            tg = [c[4]+Vector((0, 0, z)) for z in (.05, -.25, -.5)] if s.get('focus') else [c[1]]
            for tp in tg:                                       # take walls away that stand between camera and actor
                for _ in range(8):
                    d = c[0]-tp; hit, p, n, i, ob, mx = sc.ray_cast(dg, tp+d.normalized()*.25, d.normalized(), distance=max(.05, d.length-.2))
                    if not hit: break
                    if not s.get('focus') and not ob.get('wild'): break
                    if ob.get('near') or ob.name not in sc.collection.all_objects or not ob.visible_get(): break      # scattered goods are not walls
                    ob.visible_camera = False; ob.hide_viewport = True; hid.append(ob); dg = bpy.context.evaluated_depsgraph_get(); print('  hidden for camera:', ob.name, '' if ob.get('wild') else '(NOT marked wild)', flush=True)
            for o in near: o.hide_render = o.name in s.get('ohne', []); o.visible_camera = not (bool(s.get('actors')) and is_near(o, s))      # unseen here (they are in the actor layer), but their shadows fall on the floor
            ghosts = [g for a in s.get('actors', []) for g in ghost(a['key'], S['marks'][a['mark']])]
            cam = cam_obj(c); t = time.time(); common.render(f'{W}/plates/{k}.png', res, res*16//9, spp, 0, exposure=exp); print('plate', s['id'], k, round(time.time()-t), 's', flush=True)
            if s.get('actors'):
                pk = pano_key(s)
                if not os.path.exists(f'{W}/plates/pano_{pk}.exr') or FORCE:
                    pc = bpy.data.cameras.new('pano'); po = bpy.data.objects.new('pano', pc); sc.collection.objects.link(po); po.location = c[4]-Vector((0, 0, .2)); po.rotation_euler = (math.pi/2, 0, 0); pc.type = 'PANO'
                    try: pc.panorama_type = 'EQUIRECTANGULAR'
                    except Exception: pc.cycles.panorama_type = 'EQUIRECTANGULAR'
                    for o in near: o.visible_camera = True
                    for g in ghosts: g.hide_render = True
                    r = sc.render; sc.camera = po; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGB'; r.resolution_x, r.resolution_y = 768, 384; sc.cycles.samples = 24; r.filepath = f'{W}/plates/pano_{pk}.exr'
                    t = time.time(); bpy.ops.render.render(write_still=True); r.image_settings.file_format = 'PNG'; sc.camera = cam; print('pano', round(time.time()-t), 's', flush=True)
            json.dump(dict(hid=[o.name for o in hid], cam=[list(c[0]), list(c[1]), c[2], c[3], list(c[4])], exposure=exp, near=near and nf or None, marks={n: list(v) for n, v in S['marks'].items()}, pano=pano_key(s)), open(f'{W}/plates/{k}.json', 'w'))
            for o in hid: o.visible_camera = True; o.hide_viewport = False
            for g in ghosts: bpy.data.objects.remove(g)
# ---------------------------------------------------------------- actors
def pose_over(a):
    """actor['over'] = changes of single pose entries (lib/_poses.py), e.g. {"arm_R": {"at": [-.06, -.44, -.2]}, "chest": [3, 0, 7]}; an arm keeps the other values of the pose (or of the pose named in "base")"""
    from _poses import POSES; P = POSES[a.get('pose') or 'steht']; tu = lambda v: tuple(tu(x) for x in v) if isinstance(v, list) else {k: tu(x) for k, x in v.items()} if isinstance(v, dict) else v; out = {}
    for k, v in (a.get('over') or {}).items(): v = dict(v) if isinstance(v, dict) else v; B = POSES[v.pop('base')] if isinstance(v, dict) and 'base' in v else P; b = B.get(k) or B.get('arms') or B.get('arm_R'); out[k] = {**b, **tu(v)} if isinstance(v, dict) and k.startswith('arm') and isinstance(b, dict) else tu(v)
    return out
def on_table(sc, p, mark):
    """prop (or entry of 'props') with 'hand': 'tisch': stands on the table, at=[to his left, forward] metres from the mark, dreh = degrees, flach = lies on its back"""
    import bpy, adapt; from mathutils import Matrix, Vector; ob = adapt.prop(p)
    if not ob: return
    h = math.radians(mark[3]); x, y = p.get('at', (0, .46)); X = Vector((mark[0]+math.cos(h)*x+math.sin(h)*y, mark[1]+math.sin(h)*x-math.cos(h)*y, 0)); bpy.context.view_layer.update(); z = 0.
    for o in sc.objects:
        if o.type != 'MESH' or not o.get('near') or o == ob or o.get('prop') or o.name.endswith('dinge'): continue
        i = o.matrix_world.inverted(); ok, q, n, _ = o.ray_cast(i @ Vector((X.x, X.y, 1.25)), i.to_3x3() @ Vector((0, 0, -1)))
        if ok: z = max(z, (o.matrix_world @ q).z)
    if p.get('flach'): ob.data.transform(Matrix.Rotation(math.radians(-90), 4, 'X'))
    bpy.context.view_layer.update(); B = [Vector(c) for c in ob.bound_box]; lo = Vector([min(c[k] for c in B) for k in range(3)]); hi = Vector([max(c[k] for c in B) for k in range(3)])
    ob.matrix_world = Matrix.Translation((X.x, X.y, z+.001)) @ Matrix.Rotation(h+math.radians(p.get('dreh', 0)), 4, 'Z') @ Matrix.Translation((-(lo.x+hi.x)/2, -(lo.y+hi.y)/2, -lo.z)); print('  auf dem Tisch:', p['kind'], 'z', round(z, 3), flush=True)
def actor_blend(a, sit, close):
    """Dressed actor at the origin, cached as .blend (built in a child process)."""
    f = f"{W}/actors/{a['key']}_{a['outfit']}_{'sit' if sit else 'steh'}_{'close' if close else 'mid'}.blend"; os.makedirs(W+'/actors', exist_ok=True)
    return f
def actors(e, only, res=720, spp=12, step=2, fr=None, out=None):
    import bpy, common, numpy as np; from mathutils import Vector, Matrix; import actors as AC, motion, hair
    for s in e['shots']:
        if s['type'] == 'insert' or not s.get('actors') or (only and s['id'] not in only): continue
        P = json.load(open(f'{W}/plates/{key_of(s)}.json')); od = out or f"{W}/{e['slug']}/{s['id']}"; os.makedirs(od, exist_ok=True); f0, f1 = frames(e, s); N = f1-f0
        st = s.get('schritt') or (6 if s['type'] == 'totale' else step); todo = [N//2-N//2 % 2] if fr == 'mid' else fr if fr is not None else list(range(0, N+st, st)); 
        if fr is None and not FORCE: todo = [f for f in todo if not os.path.exists(f'{od}/{f:04d}.png')]
        if not todo: continue
        t = time.time(); common.reset(); sc = bpy.context.scene; sc.render.fps = FPS; H = {}; M = {k: tuple(v) for k, v in P['marks'].items()}
        for i, a in enumerate(s['actors']):
            h = AC.actor(a['key'], a['outfit'], pose='sitzt' if M[a['mark']][4] == 'sit' else 'steht', seed=1+i, detail='close' if s.get('size') == 'gross' and a['key'] == s['focus'] else 'mid'); AC.place(h, M[a['mark']]); H[a['key']] = h
            if a.get('fuss') and (h.spec or {}).get('pose'): p_ = h.spec['pose']; h.spec = dict(h.spec, pose=dict(p_, **{q: (p_[q][0], p_[q][1]+a['fuss'], *p_[q][2:]) for q in ('foot_L', 'foot_R') if q in p_}))      # fuss = metres: shoes further back (under the chair), away from the feet of the table
        bpy.context.view_layer.update(); print(s['id'], 'actors built', round(time.time()-t), 's', flush=True)
        c = P['cam']; foc = AC.eyes(H[s['focus']]) if s.get('focus') else Vector(c[4]); cam = cam_obj((Vector(c[0]), Vector(c[1]), c[2], c[3], foc)); T = e['T']
        for a in s['actors']: d = AC.eyes(H[a['key']])-eye_of(a['key'], M[a['mark']])[0]; print(f"  eyes {a['key']} {a['mark']}: off by {d.x:.3f} {d.y:.3f} {d.z:.3f} m", flush=True)
        def tgt(a, lk):
            lk = lk or a.get('look') or 'kamera'; h = H[a['key']]; ey = AC.eyes(h); m = M[a['mark']]; hd = math.radians(m[3]); fw = Vector((math.sin(hd), -math.cos(hd), 0))
            if isinstance(lk, list): return ey+Vector((fw.y*-lk[0], fw.x*lk[0], 0))+fw*lk[1]+Vector((0, 0, lk[2]))      # [to his left, forward, up] in metres from the eyes
            if lk == 'kamera': return Vector(c[0])
            if lk in H: return AC.eyes(H[lk])
            if lk == 'boden': return ey+fw*.9-Vector((0, 0, .75))
            if lk == 'hand': return ey+fw*.52-Vector((0, 0, .30))
            if lk == 'weg': return ey+Matrix.Rotation(.6, 3, 'Z') @ fw*2-Vector((0, 0, .1))
            if lk in M: return Vector(M[lk][:3])+Vector((0, 0, EYE['lena'][0 if M[lk][4] == 'stand' else 1]))
            if lk in EYE:                                                   # somebody who is not in this picture: look to the place where he is in the nearest shot of this set
                I = e['shots'].index(s); q = [(abs(j-I), j, b['mark']) for j, r in enumerate(e['shots']) if r.get('set') == s['set'] for b in r.get('actors', []) if b['key'] == lk and b['mark'] in M and b['mark'] != a['mark']]
                if q: return eye_of(lk, M[min(q)[2]])[0]
            if s.get('partner'): return Vector(M[s['partner']][:3])+Vector((0, 0, 1.55 if M[s['partner']][4] == 'stand' else .74))
            return ey+fw*2
        for i, a in enumerate(s['actors']):
            h = H[a['key']]; motion.idle(h, 0, N+8, seed=int(hashlib.md5((e['slug']+s['id']+a['key']).encode()).hexdigest()[:4], 16))
            motion.set_pose(h, a.get('pose') or 'steht', 0, blend=0, **pose_over(a)); motion.emotion(h, a.get('emotion') or 'neutral', 0, a.get('staerke', 1.), blend=0); motion.look(h, tgt(a, None), 0, blend=0)
            for b in a.get('beats', []):
                l = T['lines'][b['line']]; w = l['words']; fb = round(w[min(b.get('word', 0), len(w)-1)]['start']*FPS)-f0 if w else round(l['start']*FPS)-f0; fb = max(1, fb-4)
                if b.get('pose'): motion.set_pose(h, b['pose'], fb, **pose_over(b))
                if b.get('emotion'): motion.emotion(h, b['emotion'], fb, b.get('staerke', 1.))
                if b.get('look'): motion.look(h, tgt(a, b['look']), fb)
            for li in s.get('lines', []):
                l = e['L'][li]
                if l['who'] == a['key'] and not l.get('off'): motion.talk(h, [dict(w, start=w['start']-f0/FPS, end=w['end']-f0/FPS) for w in T['lines'][li]['words']], fps=FPS)
            for q in a.get('empty', ''): motion._empty(h, q)                 # "empty": "R" = no coffee cup / bag of the street outfit in this hand
            for p in ([a['prop']] if a.get('prop') else [])+a.get('props', []):      # props: more things, e.g. a coat over the other arm
                if p.get('hand') == 'tisch': continue
                import adapt; ob = adapt.prop(p)
                if ob and p.get('als'): ob['prop'] = p['als']      # held like another thing: 'paket' = both hands at the sides
                if ob: con = motion.attach(h, ob, hand=p.get('hand', 'R'), grip=p.get('grip') or adapt.GRIP.get(p['kind'], 'klein'), rot=tuple(p.get('rot') or (0, 0, 0)), offset=tuple(p.get('offset') or (0, 0, 0)), fingers=p.get('finger', True))      # finger 'neu' = fingers closed on the real shape; rot [0, 0, 180] = front away from the holder
                if ob and p.get('pendel'):       # pendel = degrees: a hanging thing (key) swings about the place where it is held, softer and softer
                    for f in range(0, N+9, 2): con.target.rotation_euler = [math.radians(p['pendel'])*k*math.exp(-f/90)*math.sin(f/FPS*2*math.pi*1.25+u) for k, u in ((.35, .8), (1., 0.), (0., 0.))]; con.target.keyframe_insert('rotation_euler', frame=f)
        for d in s.get('deko', []):          # things that lie or hang in the shot: prop fields + at = [x, y, z], yaw, flat = 1 (sheet on a table)
            import adapt, props; ob = adapt.prop(d)
            if ob and d.get('flat'): props.lay(ob, *d['at'], yaw=d.get('yaw', 0))
            elif ob: ob.matrix_world = Matrix.Translation(d['at']) @ Matrix.Rotation(math.radians(d.get('yaw', 0)), 4, 'Z') @ Matrix.Rotation(math.radians(d.get('lift', 0)), 4, 'X')
        if P['near']:
            with bpy.data.libraries.load(P['near']) as (src, dst): dst.objects = src.objects
            for o in dst.objects:
                if 'mw' not in o or not is_near(o, s): continue          # without mw: prototypes of scattered goods
                q = Matrix([list(o['mw'])[z:z+4] for z in (0, 4, 8, 12)]); bb = [q @ Vector(z) for z in o.bound_box]; lo = Vector([min(z[i] for z in bb) for i in range(3)]); hi = Vector([max(z[i] for z in bb) for i in range(3)]); cl = Vector(c[0])
                if max(hi-lo) < .75 and (Vector([min(max(cl[i], lo[i]), hi[i]) for i in range(3)])-cl).length < .42: print('  too close to the lens, left out:', o.name, flush=True); continue
                sc.collection.objects.link(o); o.parent = None; v = list(o['mw']); o.matrix_world = Matrix([v[q:q+4] for q in (0, 4, 8, 12)])
        for a in s['actors']:
            for p in [q for q in [a.get('prop') or {}]+a.get('props', []) if q.get('hand') == 'tisch']: on_table(sc, p, M[a['mark']])
        if s['type'] == 'totale' or s.get('size') == 'halbtotal' or s.get('verdeckt'):       # shot['verdeckt'] = 1 (somebody stands in a doorway): furniture between camera and actor cuts him out (camera only, no influence on the light)
            old = set(sc.objects); build_set(s)
            for o in list(sc.objects):
                if o in old: continue
                if o.type == 'LIGHT' or o.type == 'CAMERA' or o.get('near') or o.name in P.get('hid', []) or see_through(o): bpy.data.objects.remove(o); continue
                o.is_holdout = True; o.visible_diffuse = o.visible_glossy = o.visible_transmission = o.visible_shadow = o.visible_volume_scatter = False
        w = bpy.data.worlds.new('env'); w.use_nodes = True; n = w.node_tree.nodes; bg = next(x for x in n if x.type == 'BACKGROUND'); en = n.new('ShaderNodeTexEnvironment'); en.image = bpy.data.images.load(f"{W}/plates/pano_{P['pano']}.exr"); w.node_tree.links.new(en.outputs[0], bg.inputs[0]); sc.world = w
        m = importlib.import_module('set_'+s['set'])
        for k, h in H.items():
            a = next(a for a in s['actors'] if a['key'] == k)
            if a.get('licht', 1) and (k == s.get('focus') or len(H) > 1 or s.get('licht')):          # actor['licht'] = 0: no key light (somebody's back in the foreground)
                     # licht = 1: also in a wide shot with one person
                for l in m.light_actor(AC.eyes(h)-Vector((0, 0, .08)), M[a['mark']][3], Vector(c[0]), s['variant'], **(dict(strength=s['lichtstaerke']) if 'lichtstaerke' in s else {})) or []: l.data.energy *= s.get('hell', 1.)      # shot['hell'] = 1.5: brighter light on the people, works in every set
        grade(sc, s, 0); hair.setup_render(); r = sc.render; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.use_persistent_data = True; sc.cycles.denoising_prefilter = 'ACCURATE'; sc.cycles.denoising_quality = 'BALANCED'; sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 12; post_off(sc)
        print(s['id'], 'ready', round(time.time()-t), 's,', len(todo), 'frames', flush=True)
        for q, f in enumerate(todo):
            t = time.time(); sc.frame_set(f); common.render(f'{od}/{f:04d}.png', res, res*16//9, spp, 0, exposure=P['exposure']); sc.cycles.denoising_prefilter = 'ACCURATE'; sc.cycles.denoising_quality = 'BALANCED'
            if q < 3 or q % 20 == 0: print(f"  {s['id']} frame {f} {time.time()-t:.1f} s ({q+1}/{len(todo)})", flush=True)
def clean_layer(i):
    """Actor layer (h, w, 4; 0-255, straight alpha) -> premultiplied float picture without the sampling noise of the alpha channel: only the soft edge is smoothed, stronger where it is wide (hair, out of focus)."""
    import cv2; i = i.astype('f4'); s = i.shape[1]/720; a = i[..., 3]/255; pm = np.dstack([i[..., :3]*a[..., None], i[..., 3]]); e = ((a > .002) & (a < .985)).astype('f4')
    if not e.any(): return pm
    g = lambda x, q: cv2.GaussianBlur(x, (0, 0), q*s); w = np.maximum(np.clip((g(e, 3.5)-.16)/.30, 0, 1), np.clip(1.4-g(a, 2.)/.18, 0, 1))[..., None]; z = np.clip(g(cv2.dilate(e, np.ones((3, 3), 'u1')), 1.2)*2.2, 0, 1)[..., None]
    return pm*(1-z)+(g(pm, .75)*(1-w)+g(pm, 2.3)*w)*z
# ---------------------------------------------------------------- inserts
def insert_path(slug, sid):
    """finished close-up: committed picture first, else own render in the cache"""
    for q in (f'{ROOT}/inserts/{slug}/{sid}.jpg', f'{ROOT}/inserts/{slug}/{sid}.png'):
        if os.path.exists(q): return q
    return f'{W}/{slug}/{sid}.png'
def inserts(e, only, res=1080, spp=40):
    for s in e['shots']:
        if s['type'] != 'insert' or (only and s['id'] not in only): continue
        o = f"{W}/{e['slug']}/{s['id']}.png"; os.makedirs(os.path.dirname(o), exist_ok=True)
        if os.path.exists(insert_path(e['slug'], s['id'])) and not FORCE: continue
        import inserts as N; t = time.time()                              # same route as the props session: shot id and untouched graphic, otherwise the direction of props_regie is not found
        N.eins(dict(slug=e['slug'], shot=s['id'], insert=s['insert']), o, res*2//3, spp); print('insert', s['id'], round(time.time()-t), 's', flush=True)
FORCE = False
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = {a.split('=')[0]: a.split('=')[1] for a in sys.argv[1:] if '=' in a}; FORCE = O.pop('force', '0') == '1'; mode, slug, only = A[0], A[1], A[2:]; e = load(slug)
    if mode == 'info':
        for s in e['shots']: a, b = frames(e, s); print(s['id'], s['type'], f'{(b-a)/FPS:.1f}s', s.get('set'), s.get('variant'), [x['key']+'@'+x['mark'] for x in s.get('actors', [])], s.get('size'), s['type'] != 'insert' and key_of(s))
        print('unique plates', len({key_of(s) for s in e['shots'] if s['type'] != 'insert'}), 'animated frames', sum((frames(e, s)[1]-frames(e, s)[0])//2 for s in e['shots'] if s['type'] == 'actor'))
    elif mode == 'plates': plates(e, only, **{k: int(v) for k, v in O.items()})
    elif mode == 'inserts': inserts(e, only, **{k: int(v) for k, v in O.items()})
    elif mode == 'actors': fr = O.pop('frames', None); actors(e, only, fr='mid' if fr == 'mid' else [int(x) for x in fr.split(',')] if fr else None, **{k: int(v) for k, v in O.items()})
    elif mode == 'still':
        s = next(x for x in e['shots'] if x['id'] == only[0]); f = int(only[1]) if len(only) > 1 else (frames(e, s)[1]-frames(e, s)[0])//2; o = f'{ROOT}/out/{slug}'; os.makedirs(o, exist_ok=True); plates(e, only[:1], res=540, spp=24)
        if s.get('actors'): actors(e, only[:1], fr=[f], out=f'{o}/_layer')
        from PIL import Image; p = Image.open(f'{W}/plates/{key_of(s)}.png').convert('RGBA').resize((540, 960))
        if s.get('actors'): p.alpha_composite(Image.open(f'{o}/_layer/{f:04d}.png').convert('RGBA').resize((540, 960)))
        p.convert('RGB').save(f'{o}/check_{s["id"]}.png'); print('->', f'{o}/check_{s["id"]}.png')
