"""Actors of the film kit: one call builds a dressed, posed person.

    h = actor('lena', 'strasse', pose='steht'|'sitzt', seed=1, detail='mid'|'close')     # at the origin, faces -Y, feet on z=0
    place(h, marks['kunde'])                     # mark = (x, y, z, heading, 'stand'|'sit'); for 'sit' (x,y,z) = seat point under the pelvis

REGISTRY (people_a.py = jonas, viktor; people_b.py = emil + indoor outfits of lena/karim/ruth; both are optional and merged at import)
  CAST[key] = dict(build=<cast.py person: age, sex, height, macro, detail, expression, skin, eyes, brows, lashes, pose, [pose_sit]>,
                   look =<skin=dict(..skin.apply_skin kwargs), hair=dict(..hair.groom kwargs), brows=.., lashes=.., [beard=..], fuzz=0|1>,
                   outfits={name: builder}, default=<outfit name>)
  people_x.CAST_EXTRA[key] = dict(build=.., look=.., default=..)          # new people (outfits come from OUTFITS_EXTRA)
  people_x.OUTFITS_EXTRA[(key, outfit)] = builder                         # one of
        a dict    -> outfit description in the format of cast.OUTFITS (trousers, top, collar, shirt, coat ..), built by cast.dress
        callable  -> builder(h, sit: bool) dresses h.  When it is called: h is undressed, h.spec['pose'] is already the base pose for
                     standing or sitting.  The cloth functions (wardrobe.make_garment, cast.dress) simulate into h.spec['pose'], cache the
                     result under cache/*.npz (the pose is part of the key, so sitting gets its own bake) and leave an ARMATURE modifier,
                     so later arm moves deform the sleeves.  dress_with(h, outfit_dict) runs cast.dress from inside a builder.

POSES: only the two base poses the cloth is baked for, 'steht' and 'sitzt' (hands on the thighs); everything else is lib/motion.py.
  A sitting actor has the pelvis at x=y=0 of the rig, its underside at z = h.seat (default SEAT); knees point to -Y.  place() on a 'sit' mark
  solves the legs again for the height of that seat (feet stay on the floor).  h.sit tells which bake an actor has: an actor
  built standing cannot be put on a 'sit' mark and vice versa, place() raises then.
h.key, h.outfit, h.sit, h.seat, h.seed, h.detail are set on the returned Human; eyes(h) = point between the eyes (world)."""
import math, os, sys, time, copy, importlib
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
for _p in (ROOT, os.path.join(ROOT, 'lib')):
    if _p not in sys.path: sys.path.insert(0, _p)
import numpy as np, bpy
from mathutils import Vector
import cast

SEAT = .46
# neutral sitting pose: upright, slightly round back, feet flat, forearms resting on the thighs
SIT = dict(sit=True, seat=SEAT, stance='L', hip_roll=0, hip_yaw=0, hip_pitch=-8, chest=(5, 0, 0), neck=(3, 0, 0), head=(-1, 0, 2), eyes=(0, 0),
   foot_L=(.125, -.47, 10), foot_R=(-.125, -.44, -12), clav_L=(0, 3, 0), clav_R=(0, -3, 0),
   arm_L=dict(target=(-.035, -.325, -.345), pole=(.75, .8, -.25), hand=dict(dir=(-.22, -.96, -.16), palm=(-.10, .0, -1), curl=(14, 18, 22, 26), thumb=(8, 10, 12), thumb_in=6)),
   arm_R=dict(target=(.040, -.300, -.350), pole=(-.75, .8, -.25), hand=dict(dir=(.26, -.95, -.16), palm=(.10, .0, -1), curl=(16, 20, 24, 28), thumb=(8, 10, 12), thumb_in=6)))
DETAIL = dict(mid=dict(dens=.6, res=2048, subdiv=2, cloth_fuzz=0.), close=dict(dens=1., res=3072, subdiv=3, cloth_fuzz=1.))

def _looks(): import shot; return shot.LOOK                       # single source for lena / karim / ruth
CAST = {k: dict(build=cast.CAST[k], look=_looks()[k], outfits=dict(strasse=cast.OUTFITS[k]), default='strasse') for k in ('lena', 'karim', 'ruth')}
def _merge():
    for m in ('people_a', 'people_b', 'people_schal'):
        if not os.path.exists(os.path.join(ROOT, 'lib', m+'.py')): continue
        try: M = importlib.import_module(m)
        except Exception as e: print(f'actors: {m}.py could not be loaded: {e!r}', flush=True); continue
        for k, v in getattr(M, 'CAST_EXTRA', {}).items(): CAST[k] = dict(v, outfits=dict(v.get('outfits', {}))); cast.CAST[k] = v['build']
        for (k, o), v in getattr(M, 'VARIANTEN', {}).items(): CAST[k].setdefault('varianten', {})[o] = v
        for (k, o), b in getattr(M, 'OUTFITS_EXTRA', {}).items():
            if k in CAST: CAST[k]['outfits'][o] = b; CAST[k].setdefault('default', o)
            else: print(f'actors: outfit {o} for unknown person {k}', flush=True)

def sit_pose(key, seat=SEAT):
    """base sitting pose of a person: SIT plus the person's own 'pose_sit' entries"""
    p = copy.deepcopy(SIT); p.update(CAST[key]['build'].get('pose_sit', {})); p['seat'] = seat; return p
def dress_with(h, outfit, cloth_fuzz=None):
    """cast.dress with an outfit dict (format of cast.OUTFITS)"""
    h.spec['outfit'] = outfit; return cast.dress(h, True, getattr(h, 'cloth_fuzz', 0.) if cloth_fuzz is None else cloth_fuzz)
def eyes(h):
    mw = h.rig.matrix_world; pb = h.rig.pose.bones; return mw @ ((pb['eye.L'].head+pb['eye.R'].head)/2)

def _soften_chest(h):
    """lena: chest relief must not print through the knit (same treatment as shot.person)"""
    ob = h.parts['top']; M = ob.data; co = np.empty(len(M.vertices)*3, 'f4'); M.vertices.foreach_get('co', co); co = co.reshape(-1, 3); Z = eyes(h).z; g = ob.vertex_groups.new(name='soft')
    zc = Z-.40; w = np.clip(1-np.abs(co[:, 2]-zc)/.15, 0, 1)**.5*(co[:, 1] < np.median(co[:, 1]))*np.clip((.17-np.abs(co[:, 0]))/.05, 0, 1)
    for i in np.nonzero(w > .02)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
    m = ob.modifiers.new('soft', 'SMOOTH'); m.factor = .5; m.iterations = 60; m.vertex_group = 'soft'
    with bpy.context.temp_override(object=ob): bpy.ops.object.modifier_move_to_index(modifier='soft', index=0)

def _fit_seat(h):
    """height of the hip joints above the seat so that the pelvis sinks about 1 cm into it"""
    p = h.spec['pose'] = dict(h.spec['pose'], hip_up=.105); cast.pose_member(h); mk = h.body.modifiers.get('mask'); vis = mk and mk.show_viewport
    if mk: mk.show_viewport = False                                                       # emil is masked under the clothes from the start, measure the full surface
    ev = h.body.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); co = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); ev.to_mesh_clear()
    if mk: mk.show_viewport = vis
    m = (np.abs(co[:, 0]) < .2) & (co[:, 1] > -.03) & (co[:, 1] < .06) & (co[:, 2] < p['seat']+.3)      # under the hip joints (the thighs slope down to the knees)
    p['hip_up'] = round(.105-(float(co[m][:, 2].min())-p['seat'])-.004, 3)                # part of the pose, so it is part of the cloth cache key

def _hide_collar_back(h, edge=.010):
    """shirt under a jacket: the back of its collar further than `edge` below the upper edge of the jacket collar is never visible, but pokes through when he leans forward"""
    import wardrobe as W
    c = h.parts['shirtcollar']; q = W._co(c.data); l = W._co(h.parts['lapels'].data); N = h.body_info.J['neck01']; an = lambda p: np.arctan2(p[:, 0], p[:, 1]-N[1]); al, aq = an(l), an(q)      # 0 = straight back
    top = np.array([l[np.abs(al-a) < .12, 2].max() if (np.abs(al-a) < .12).any() else -9. for a in np.linspace(-1.2, 1.2, 49)]); z = np.interp(aq, np.linspace(-1.2, 1.2, 49), np.minimum.reduce([top, np.roll(top, 2), np.roll(top, -2)]))
    m = (np.abs(aq) < .95) & (q[:, 2] < z-edge); W.mask_part(c, m); print('  collar back hidden', int(m.sum()), 'of', len(m))
def actor(key, outfit=None, pose='steht', seed=1, detail='mid', hair=True, clothes=True, keys=None):
    """dressed Human at the origin facing -Y.  pose 'steht'|'sitzt' (also 'stand'/'sit').  keys: expression dicts that get shape keys on the
    lashes (default cast.IDLE_KEYS).  hair=False / clothes=False: quick previews."""
    import skin, hair as HA
    t = time.time(); C = CAST[key]; outfit = outfit or C['default']; D = DETAIL[detail]; L = C['look']; sit = pose.startswith('sit')
    if outfit not in C['outfits']: raise KeyError(f'{key} has no outfit {outfit!r}, only {sorted(C["outfits"])}')
    V = C.get('varianten', {}).get(outfit)                          # outfit with its own body / look (e.g. the same man 25 years younger)
    if V: L = V['look']; cast.CAST[key] = V['build']
    try: h = cast.build_body(key)
    finally: cast.CAST[key] = C['build']
    h.spec = dict(h.spec, pose=sit_pose(key) if sit else h.spec['pose'])
    h.key, h.outfit, h.sit, h.seat, h.seed, h.detail, h.cloth_fuzz = key, outfit, sit, SEAT if sit else None, seed, detail, D['cloth_fuzz']
    if sit: _fit_seat(h)
    if clothes:
        b = C['outfits'][outfit]; dress_with(h, b) if isinstance(b, dict) else b(h, sit)
    if 'shirtcollar' in h.parts and 'lapels' in h.parts: _hide_collar_back(h)
    cast.pose_member(h); s = h.spec
    skin.apply_skin(h, s['skin'], res=D['res'], subdiv=D['subdiv'], **L['skin']); skin.apply_eyes(h, **dict(dict(color='brown' if s['eyes'] == 'darkbrown' else s['eyes']), **L.get('eyes', {}))); skin.apply_mouth(h); HA.setup_render()
    for q in ('brows', 'lashes'):
        if q in h.parts: bpy.data.objects.remove(h.parts.pop(q))
    HA.brows(h, **L['brows']); HA.lashes(h, keys=keys or cast.IDLE_KEYS, **L['lashes'])
    if hair:
        dn = L['hair'].get('density', 1.); HA.groom(h, **dict(L['hair'], density=min(D['dens']*dn, max(1., min(dn, 1.3)))))
        if 'beard' in L: HA.beard(h, **dict(L['beard'], density=D['dens']*L['beard'].get('density', 1.)))
        if L.get('fuzz'): HA.fuzz(h, density=1. if detail == 'close' else .6)
    if key == 'lena' and outfit == 'strasse': _soften_chest(h)
    for o in list(h.col.objects):
        if o.name.endswith('_collider'): bpy.data.objects.remove(o)
    bpy.context.view_layer.update(); print(f'actor {key}/{outfit}/{"sitzt" if sit else "steht"} {detail}: {time.time()-t:.0f}s', flush=True); return h

def tuck(h, gap=.010, reach=.030):
    """seated: trousers that lie on or outside the open coat / cardigan go under it (no dark patches at the hip). Only trouser vertices directly below or above the coat surface move."""
    import numpy as np; from mathutils.bvhtree import BVHTree; tr, co = h.parts.get('trousers'), h.parts.get('coat')
    if not tr or not co or tr.get('tucked', 0) > 2: return 0
    sol = [(m, m.show_viewport) for o in (co, tr) for m in o.modifiers if m.type == 'SOLIDIFY']; [setattr(m, 'show_viewport', False) for m, _ in sol]      # outer faces only
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bv = BVHTree.FromObject(co, dg); ev = tr.evaluated_get(dg); me = ev.data
    if len(me.vertices) < len(tr.data.vertices): return 0
    inv = co.matrix_world.inverted() @ tr.matrix_world; mv = np.zeros(len(tr.data.vertices))
    for i in range(len(mv)):
        p = inv @ me.vertices[i].co; q, n, _, d = bv.find_nearest(p, reach)
        if q is None: continue
        s = (p-q).dot(n)
        if s > -gap and (p-q-n*s).length < .002: mv[i] = min(s+gap, .035)
    [setattr(m, 'show_viewport', b) for m, b in sol]
    E = np.empty(len(tr.data.edges)*2, int); tr.data.edges.foreach_get('vertices', E); E = E.reshape(-1, 2); m0 = mv.copy()
    for _ in range(4):       # soft transition
        a = np.zeros(len(mv)); c = np.zeros(len(mv)); np.add.at(a, E[:, 0], mv[E[:, 1]]); np.add.at(a, E[:, 1], mv[E[:, 0]]); np.add.at(c, E.ravel(), 1); mv = np.maximum(m0, a/np.maximum(c, 1)*.9)
    no = [v.normal.copy() for v in tr.data.vertices]
    for i in np.nonzero(mv > .0005)[0]: v = tr.data.vertices[i]; v.co = v.co-no[i]*mv[i]
    tr['tucked'] = tr.get('tucked', 0)+1; tr.data.update(); print(f'  tuck {h.key}: {int((m0 > gap).sum())} outside, {int((mv > .0005).sum())} moved', flush=True); return int((m0 > gap).sum())
def place(h, mark, dx=0., dy=0., turn=0.):
    """puts the actor on a mark (x, y, z, heading, 'stand'|'sit').  dx, dy (metres, in the mark's own frame) and turn (degrees) shift it a little."""
    x, y, z, hd = mark[:4]; kind = mark[4] if len(mark) > 4 else 'stand'; sit = kind == 'sit'
    if sit != h.sit: raise ValueError(f"mark is '{kind}' but {h.key} was built with pose {'sitzt' if h.sit else 'steht'}")
    a = math.radians(hd); x += dx*math.cos(a)-dy*math.sin(a); y += dx*math.sin(a)+dy*math.cos(a)
    if sit: h.seat = z; h.spec['pose'] = dict(h.spec['pose'], seat=z); cast.pose_member(h); z = 0.; [tuck(h) for _ in range(3)]
    h.rig.location = (x, y, z); h.rig.rotation_mode = 'XYZ'; h.rig.rotation_euler = (0, 0, math.radians(hd+turn)); bpy.context.view_layer.update(); return h
_merge()

if __name__ == '__main__':       # python3 lib/actors.py key outfit steht|sitzt out.png w h spp [view=full|bust|face|side|back] [detail=mid] [nohair]  -> test render
    from common import reset, hdri, camera, area, render
    A = [a for a in sys.argv[1:] if '=' not in a and a != 'nohair']; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); key, out, pose, path = A[:4]; w, hh, sp = map(int, A[4:7]) if len(A) > 6 else (360, 640, 24)
    reset(); h = actor(key, out, pose, detail=O.get('detail', 'mid'), hair='nohair' not in sys.argv); hdri(O.get('hdr', sorted(f for f in os.listdir(os.path.join(ROOT, 'assets', 'hdr')) if f.endswith(('.hdr', '.exr')))[0]), float(O.get('env', .6)), float(O.get('rot', 0)))
    bpy.ops.mesh.primitive_plane_add(size=12); import skin; g = bpy.context.object; from common import simple_mat; g.data.materials.append(simple_mat('floor', color=(.32, .29, .26, 1), rough=.7))
    if h.sit:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .02, h.seat-.03)); c = bpy.context.object; c.scale = (.46, .44, .06); c.data.materials.append(simple_mat('seat', color=(.15, .09, .05, 1)))
    e = eyes(h); area(e+Vector((-1.1, -1.5, .7)), e, .9, 38, (1, .93, .84)); area(e+Vector((1.6, -.8, .2)), e, 1.4, 9, (.85, .92, 1)); area(e+Vector((.9, 1.5, .8)), e, .7, 30, (1, .9, .8))
    for i, v in enumerate(O.get('view', 'full').split(',')):
        mid = Vector((0, -.2 if h.sit else 0, (e.z+.12)/2)); V = dict(full=(mid+Vector((-.5, -4.6, .25)), mid, 60), bust=(e+Vector((-.30, -1.7, .02)), e-Vector((0, 0, .13)), 70), face=(e+Vector((.05, -1.25, 0)), e-Vector((0, 0, .03)), 100), q=(e+Vector((.75, -1.05, .03)), e-Vector((0, 0, .03)), 100), side=(mid+Vector((4.6, -.6, .2)), mid, 60), back=(mid+Vector((1.2, 4.4, .3)), mid, 60), hands=(Vector((-.5, -1.9, e.z-.35)), Vector((0, -.2, e.z-.62)), 70))
        L, T, f = V[v]; c = camera(L, T, f); p = path if ',' not in O.get('view', '') else path.replace('.png', f'_{v}.png'); skin.look_at(h, L); render(p, w, hh, sp, 0, exposure=float(O.get('exp', 0))); print('wrote', p, flush=True)
