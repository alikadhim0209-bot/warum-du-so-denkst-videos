"""Test bench for sets: quick clothed stand-ins on the marks, wild walls hidden when they are behind the camera, light_actor per view."""
import bpy, os, math, time
from mathutils import Vector, Matrix
from common import reset, camera, render
import world
SIT = {'upperleg01.L': (-86, 0, 4), 'upperleg01.R': (-86, 0, -4), 'lowerleg01.L': (84, 0, 0), 'lowerleg01.R': (84, 0, 0), 'upperarm01.L': (-20, 45, 0), 'upperarm01.R': (-20, -45, 0), 'lowerarm01.L': (-62, 0, 0), 'lowerarm01.R': (-62, 0, 0)}
STAND = {'upperarm01.L': (0, 45, 0), 'upperarm01.R': (0, -45, 0), 'lowerarm01.L': (-14, 0, 0), 'lowerarm01.R': (-14, 0, 0)}
def standin(name, mark, i=0):
    from human import Human
    x, y, z, hd, kind = mark; g = i % 2; h = Human('fig_'+name, macro=dict(gender=g, age=.5, muscle=.5, weight=.5, height=.5, proportions=.6)); h.proxy('outfit_male_elegantsuit01' if g else 'outfit_toigo_female_double-breasted_suit', 'outfit', sub=0); h.proxy('shoes_shoes01' if g else 'shoes_shoes03', 'shoes', sub=0); h.proxy('hair_short02' if g else 'hair_bob01', 'hair', sub=0)
    cl = ('#4a5a6e', '#7a4a3c', '#59624a', '#8a7a60', '#3c4048')[i % 5]; M = dict(body=('#b98468', .45), outfit=(cl, .8), shoes=('#241c18', .4), hair=('#2a1c14', .5))
    for k, (c, r) in M.items(): h.parts[k].data.materials.append(world.mat_simple('fig_'+k, world.srgb(c), r))
    h.pose(SIT if kind == 'sit' else STAND); bpy.context.view_layer.update(); r = h.rig; hip = r.matrix_world @ ((r.pose.bones['upperleg01.L'].head+r.pose.bones['upperleg01.R'].head)/2)
    r.rotation_euler[2] = math.radians(hd); R = Matrix.Rotation(math.radians(hd), 4, 'Z')
    r.location = Vector((x, y, z+.085))-R @ hip if kind == 'sit' else Vector((x, y, 0)); bpy.context.view_layer.update(); return h
def head(h): pb = h.rig.pose.bones; return h.rig.matrix_world @ ((pb['eye.L'].head+pb['eye.R'].head)/2)
def run(mod, name, argv, ROOT):
    A = [a for a in argv if '=' not in a]; O = dict(a.split('=', 1) for a in argv if '=' in a); var = A[0]; cams = A[1].split(','); w, hh, sp = int(O.get('w', 540)), int(O.get('h', 960)), int(O.get('spp', 16)); out = O.get('out', f'{ROOT}/out/{name}'); os.makedirs(out, exist_ok=True)
    reset(); S = mod.build(var); mk, cm = S['marks'], S['cams']; bpy.context.scene.render.use_persistent_data = True
    if cams == ['all']: cams = ['totale']+[m for m in mk]
    R = dict(q.split(':', 1) for q in O.get('real', '').split(',') if q)
    F = {k: standin(k, m, i) for i, (k, m) in enumerate(mk.items()) if k != O.get('at') and k not in R} if int(O.get('who', 1)) else {}
    if 'at' in O:                                                     # real cast member (standing) on one mark: at=theke cast=karim
        import shot; m = mk[O['at']]; F[O['at']] = shot.person(O.get('cast', 'karim'), (m[0], m[1], m[3]), dens=.5, res=1024, subdiv=2, cam=tuple(Vector(cm[O['at']][0])-Vector((m[0], m[1], 1.6)))); import hair; hair.setup_render()
    if R:                                                             # dressed cast members, seated or standing: real=tisch1_a:lena,tisch1_b:karim/outfit
        import actors
        for k, q in R.items(): c, _, of = q.partition('/'); F[k] = actors.actor(c, of or None, 'sitzt' if mk[k][4] == 'sit' else 'steht'); actors.place(F[k], mk[k])
    groups = S.get('test_groups') or {}
    for c in cams:
        loc, tg, lens, fs = cm.get(c) or cm['totale']; loc, tg = Vector(loc), Vector(tg)
        if c in F: d = head(F[c])-Vector((0, 0, .10))-tg; tg += d; loc.z += d.z*.6
        for k, h in F.items():
            near = k in groups.get(c, mk)
            for o in h.parts.values(): o.hide_render = not near
        co = camera(loc, tg, lens, fs); L = mod.light_actor(head(F[c]) if c in F else Vector((0, 0, 1.3)), mk[c][3], loc, var) if c in mk else []
        for o in L: o.hide_render = not int(O.get('actor', 1))
        for o in S['col'].objects:                                    # a wild wall is hidden only when it stands between camera and target
            if o.get('wild'): bb = [o.matrix_world @ Vector(q) for q in o.bound_box]; lo, hi = [min(q[i] for q in bb) for i in range(3)], [max(q[i] for q in bb) for i in range(3)]; o.hide_render = any(all(lo[i]-.02 <= (loc+(tg-loc)*t)[i] <= hi[i]+.02 for i in range(3)) for t in [j/60 for j in range(45)])
        t = time.time(); render(f'{out}/{var}_{c}.png', w, hh, sp, 0, exposure=float(O.get('exp', S['exposure']))); print(c, 'render', round(time.time()-t), 's', flush=True)
        for o in L: bpy.data.objects.remove(o)
