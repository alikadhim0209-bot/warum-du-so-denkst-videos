"""Integrated scenes. python3 shot.py build <who[,who..]> <name>  -> cache/<name>.blend
python3 shot.py render <name> <view> <out> w h spp [exp=.35] [border=x0,x1,y0,y1] [frame=N] [key=..]"""
import sys, time, os; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT+'/lib')
from common import *; import bpy, numpy as np

LOOK = dict(
 lena=dict(skin=dict(freckles=.35, redness=.45, oiliness=.35, seed=11), hair=dict(style='long_wavy', color='darkbrown', seed=3), brows=dict(color='darkbrown', density=.8, thickness=.7), lashes=dict(length=1.), fuzz=1),
 karim=dict(skin=dict(tone='olive', stubble=.3, redness=.3, oiliness=.4, under_eye=.4, seed=4), hair=dict(style='short_side', color='black', grey=.15, seed=4, crown=2.5), brows=dict(color='black'), lashes=dict(length=.75), beard=dict(style='full_short', color='black', grey=.2), fuzz=1),
 ruth=dict(skin=dict(age_wrinkles=.9, redness=.5, oiliness=.28, seed=6), hair=dict(style='bob', color='brown', grey=.88, seed=6, volume=1.75, wave=.8), brows=dict(color='brown', grey=.75, thickness=.75, density=.8), lashes=dict(length=.8), fuzz=1))
CAM = dict(lena=(.08, -1.4, 0), karim=(-.52, -1.32, .02), ruth=(.50, -1.32, .02))
PLACE = dict(group=dict(lena=(-.70, .08, 14), karim=(.02, .24, 0), ruth=(.68, .0, -16)))
def person(k, loc=(0, 0, 0), dens=1., res=3072, subdiv=3, cam=None):
    import cast, skin, hair; t = time.time(); h = cast.build_cast_member(k); s = h.spec; L = LOOK[k]
    skin.apply_skin(h, s['skin'], res=res, subdiv=subdiv, **L['skin']); skin.apply_eyes(h, 'brown' if s['eyes'] == 'darkbrown' else s['eyes']); skin.apply_mouth(h); hair.setup_render()
    for q in ('brows', 'lashes'):
        if q in h.parts: bpy.data.objects.remove(h.parts.pop(q))
    hair.groom(h, density=dens, **L['hair']); hair.brows(h, **L['brows']); hair.lashes(h, keys=cast.IDLE_KEYS, **L['lashes'])
    if 'beard' in L: hair.beard(h, density=dens, **L['beard'])
    if L['fuzz']: hair.fuzz(h)
    if k == 'lena':     # soften the chest relief that prints through the knit
        ob = h.parts['top']; M = ob.data; co = np.empty(len(M.vertices)*3, 'f4'); M.vertices.foreach_get('co', co); co = co.reshape(-1, 3); Z = eyes(h).z; g = ob.vertex_groups.new(name='soft')
        zc = Z-.40; w = np.clip(1-np.abs(co[:, 2]-zc)/.15, 0, 1)**.5*(co[:, 1] < np.median(co[:, 1]))*np.clip((.17-np.abs(co[:, 0]))/.05, 0, 1)
        for i in np.nonzero(w > .02)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
        m = ob.modifiers.new('soft', 'SMOOTH'); m.factor = .5; m.iterations = 60; m.vertex_group = 'soft'; bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_move_to_index(modifier='soft', index=0); print('soft verts', int((w > .02).sum()), 'of', len(w), 'z', zc, co.min(0), co.max(0))
    h.rig.location = (loc[0], loc[1], 0); h.rig.rotation_euler[2] += math.radians(loc[2]); bpy.context.view_layer.update()
    if cam: skin.look_at(h, eyes(h)+Vector(cam))
    print(k, 'built', round(time.time()-t), 's', flush=True); return h
def eyes(h):
    mw = h.rig.matrix_world; pb = h.rig.pose.bones; return mw @ ((pb['eye.L'].head+pb['eye.R'].head)/2)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); mode = A[0]
    if mode == 'build':
        import world; who = A[1].split(','); name = A[2]; reset(); t = time.time(); W = world.build_world(O.get('q', 'final'), 'dusk'); print('world', round(time.time()-t), flush=True)
        P = PLACE.get(name.split('_')[0], {}); far = len(who) > 1; HS = [person(k, P.get(k, (0, 0, 0)), dens=float(O.get('dens', 1)), res=2048 if far else 3072, subdiv=2 if far else 3, cam=(.0, -6, -.05) if far else CAM[k][:3]) for k in who]
        if 'idle' in O:
            import cast
            for i, h in enumerate(HS): print('blinks', cast.idle_animation(h, 1, int(O['idle']), seed=3+i))
        sc = bpy.context.scene
        for h in HS: sc['eye_'+h.name] = list(eyes(h))
        sc['who'] = ','.join(who); bpy.ops.wm.save_as_mainfile(filepath=f'{ROOT}/cache/{name}.blend', compress=False); print('saved', round(time.time()-t), flush=True)
    else:
        import world; name, view, out = A[1:4]; w, hh, sp = map(int, A[4:7]); bpy.ops.wm.open_mainfile(filepath=f'{ROOT}/cache/{name}.blend'); sc = bpy.context.scene
        who = sc['who'].split(','); foc = O.get('focus', who[0]); eye = Vector(sc['eye_'+foc]); 
        for q in filter(None, O.get('loc', '').split('/')):       # who:x:y  move people closer together at render time
            k, x, y = q.split(':'); rg = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and k in o.name.lower()); d = Vector((float(x), float(y), 0))-rg.location; rg.location += d; sc['eye_'+k] = list(Vector(sc['eye_'+k])+d); print('moved', rg.name, d[:])
        eye = Vector(sc['eye_'+foc]); world.light_people((0, 0, 1.45) if len(who) > 1 else (eye.x, eye.y, eye.z-.1), portrait=len(who) == 1, key=O.get('key', 'cafe'), strength=float(O.get('light', 1.2)))
        if view.count(':') == 6:   # offsets relative to the eyes: x:y:z:tx:ty:tz:lens
            z = [float(x) for x in view.split(':')]; c = camera(eye+Vector(z[:3]), eye+Vector(z[3:6]), z[6], float(O.get('f', 2.8)))
        elif view.startswith('portrait'): L, T, f, fs = world.CAMS[view]; c = camera(eye+Vector(L)-Vector(T), eye-Vector((0, 0, .06)), f, fs)
        else: L, T, f, fs = world.CAMS[view]; c = camera(L, T, f, fs)
        n = c.rotation_euler.to_quaternion() @ Vector((0, 0, -1)); c.data.dof.use_dof = True; c.data.dof.focus_distance = (eye-c.location).dot(n)-.022
        if 'f' in O: c.data.dof.aperture_fstop = float(O['f'])
        if 'border' in O: r = sc.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = map(float, O['border'].split(','))
        if 'frame' in O: sc.frame_set(int(O['frame']))
        cl = area(c.location+Vector((-.35, .05, .30)), eye, .22, float(O.get('catch', 1.6)), (1, .86, .68), 'catch'); cl.visible_camera = False
        import hair; hair.setup_render(); t = time.time(); render(out, w, hh, sp, 0, exposure=float(O.get('exp', .35))); print('render', round(time.time()-t), 's', flush=True)
