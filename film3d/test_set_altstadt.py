"""python3 test_set_altstadt.py <variant> <cam,cam,..|alle> [w h spp] [exp=] [thr=] [nodof=1] [screen=png] [cam=x,y,z,tx,ty,tz,lens] [out=dir]     renders the set, one picture per camera
who=lena  puts a dressed actor on the mark (cam name = mark name) and works like the engine: plate without near objects, panorama at the mark, actor + near objects lit by
panorama + light_actor over it.  Actors are cached in cache/_<who>_<steht|sitzt>.blend"""
import sys, os, time, math; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [ROOT, ROOT+'/lib']
from common import *; import bpy; from mathutils import Matrix
A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); var = A[0]; w, h, sp = (map(int, A[2:5]) if len(A) > 4 else (540, 960, 20)); mod = 'set_'+os.path.basename(__file__)[9:-3]; S = __import__(mod); out = O.get('out', ROOT+'/out/'+mod[4:]); os.makedirs(out, exist_ok=True); thr = int(O.get('thr', 0)); sc = lambda: bpy.context.scene
def flat(): sc().compositing_node_group = None
def actor_test(s, nm, who):
    from PIL import Image; mark = s['marks'][nm]; x, y, z, hd, kind = mark; cf = f"{ROOT}/cache/_{who}_{'sitzt' if kind == 'sit' else 'steht'}.blend"
    if not os.path.exists(cf): sys.exit('missing '+cf)
    col = s['col']; ex = float(O.get('exp', s['exposure'])); loc = s['cams'][nm][0]; flat(); near = [o for o in col.objects if o.get('near') and (not o.get('marks') or nm in o['marks'].split(','))]
    with bpy.data.libraries.load(cf) as (a, b): b.objects = a.objects
    P = bpy.data.collections.new('ACT'); sc().collection.children.link(P); [P.objects.link(o) for o in b.objects if o]; rig = next(o for o in P.objects if o.type == 'ARMATURE'); hh = math.radians(hd); e0 = Vector(rig['eye']); rig.location = (x, y, 0); rig.rotation_euler[2] += hh; bpy.context.view_layer.update(); eye = Matrix.Rotation(hh, 3, 'Z') @ e0+Vector((x, y, 0))
    c = S.use_cam(s, nm, tuple(eye-Vector((0, 0, .10)))); P.hide_render = True; [setattr(o, 'hide_render', True) for o in near]; t = time.time(); render(f'{out}/_{var}_{nm}_{who}_plate.png', w, h, sp, thr, exposure=ex)
    pc = bpy.data.cameras.new('pano'); po = bpy.data.objects.new('pano', pc); sc().collection.objects.link(po); po.location = eye-Vector((0, 0, .2)); po.rotation_euler = (math.pi/2, 0, 0); pc.type = 'PANO'; pc.panorama_type = 'EQUIRECTANGULAR'; [setattr(o, 'hide_render', False) for o in near]; r = sc().render; sc().camera = po; r.image_settings.file_format = 'OPEN_EXR'; r.resolution_x, r.resolution_y = 512, 256; sc().cycles.samples = 24; r.filepath = f'{out}/_{var}_{nm}_{who}_pano.exr'; bpy.ops.render.render(write_still=True); r.image_settings.file_format = 'PNG'; sc().camera = c
    keep = set(near) | set(P.objects); hid = [o for o in sc().objects if o not in keep and o is not c and not o.hide_render]; [setattr(o, 'hide_render', True) for o in hid]; W0 = sc().world; W = bpy.data.worlds.new('env'); W.use_nodes = True; n = W.node_tree.nodes; bg = next(q for q in n if q.type == 'BACKGROUND'); en = n.new('ShaderNodeTexEnvironment'); en.image = bpy.data.images.load(f'{out}/_{var}_{nm}_{who}_pano.exr'); en.image.reload(); W.node_tree.links.new(en.outputs[0], bg.inputs[0]); sc().world = W
    P.hide_render = False; L = S.light_actor(eye-Vector((0, 0, .08)), hd, Vector(loc), var); import hair; hair.setup_render(); r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; render(f'{out}/_{var}_{nm}_{who}_layer.png', w, h, sp, thr, exposure=ex); r.film_transparent = False; r.image_settings.color_mode = 'RGB'
    q = Image.open(f'{out}/_{var}_{nm}_{who}_plate.png').convert('RGBA'); q.alpha_composite(Image.open(f'{out}/_{var}_{nm}_{who}_layer.png').convert('RGBA')); q.convert('RGB').save(f'{out}/{var}_{nm}_{who}.png'); print(nm, who, 'render', round(time.time()-t), 's', flush=True)
    sc().world = W0; [setattr(o, 'hide_render', False) for o in hid]; [bpy.data.objects.remove(o) for o in list(P.objects)+[po]+(list(L) if not isinstance(L, dict) else list(L.values()))]
if __name__ == '__main__':
    reset(); t = time.time(); s = S.build(var, **({'screen': O['screen']} if 'screen' in O else {})); print('build', round(time.time()-t, 1), flush=True)
    for nm in (list(s['cams']) if A[1] == 'alle' else A[1].split(',')):
        if 'cam' in O: q = [float(x) for x in O['cam'].split(',')]; s['cams'][nm] = (q[:3], q[3:6], q[6], 4)
        loc, tgt = s['cams'][nm][:2]; S.hide_wild(loc, tgt)
        if 'who' in O: actor_test(s, nm, O['who']); continue
        c = S.use_cam(s, nm); c.data.dof.use_dof = 'nodof' not in O; t = time.time(); render(f'{out}/{var}_{nm}.png', w, h, sp, thr, exposure=float(O.get('exp', s['exposure']))); print(nm, 'render', round(time.time()-t), 's', flush=True)
