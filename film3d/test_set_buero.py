"""python3 test_set_buero.py <variant> <cam,cam,..|alle> [w h spp] [exp=0] [who=lena] [cam=x,y,z,tx,ty,tz,lens] [nodof=1] [out=out/buero]  : renders the set, one picture per camera; who= puts a person on the mark"""
import sys, os, time; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [ROOT, ROOT+'/lib']
from common import *; import bpy
A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); var = A[0]; w, h, sp = (map(int, A[2:5]) if len(A) > 4 else (540, 960, 20)); mod = O.get('set', 'set_'+os.path.basename(__file__)[9:-3]); S = __import__(mod); out = O.get('out', ROOT+'/out/'+mod[4:]); os.makedirs(out, exist_ok=True)
CF = ROOT+f'/cache/_{O.get("who")}.blend'
if 'who' in O and os.path.exists(CF): bpy.ops.wm.open_mainfile(filepath=CF)
else: reset()
t = time.time(); bpy.context.scene.render.use_persistent_data = 'who' not in O; s = S.build(var, **({'screen': O['screen']} if 'screen' in O else {})); print('build', round(time.time()-t, 1), flush=True)
names = list(s['cams']) if A[1] == 'alle' else A[1].split(','); P = None
if 'who' in O: import shot, skin, hair; 
if P is None and 'who' in O:
    import human
    if os.path.exists(CF): P = type('H', (), {})(); P.parts = {}; P.rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); P.name = O['who']
    else: P = shot.person(O['who'], res=2048, subdiv=2, dens=.5)
for nm in names:
    if 'cam' in O: q = [float(x) for x in O['cam'].split(',')]; s['cams'][nm] = (q[:3], q[3:6], q[6], 4)
    loc, tgt, lens, f = s['cams'][nm]; c = S.use_cam(s, nm); S.hide_wild(loc, tgt)
    if 'nodof' in O: c.data.dof.use_dof = False
    if P and nm in s['marks']:
        x, y, z, hd, md = s['marks'][nm]; P.rig.location = (x, y, 0 if md == 'stand' else z-.93); P.rig.rotation_euler[2] = math.radians(hd); bpy.context.view_layer.update(); e = shot.eyes(P); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'LIGHT' and o.name[:2] in ('b_', 'a_') and o.name.split('.')[0][2:] in ('key', 'fill', 'rim')]; S.light_actor(e, hd, Vector(loc), var); c = S.use_cam(s, nm, tuple(e-Vector((0, 0, .08)))); hair.setup_render()
    t = time.time(); render(f'{out}/{var}_{nm}.png', w, h, sp, int(O.get('thr', 0)), exposure=float(O.get('exp', s['exposure']))); print(nm, 'render', round(time.time()-t), 's', flush=True)
