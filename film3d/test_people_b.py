"""python3 test_people_b.py <key> <outfit> <stand|sit> <out|-> [view=full,bust,side,back] [w=360] [h=640] [spp=12] [skin=0|1]   ('-' = only bake)"""
import sys, os, time; ROOT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ROOT+'/lib')
from common import *; import bpy, numpy as np, cast
A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); key, outfit, mode, out = A; t = time.time()
import actors, skin; reset(); full = O.get('skin', '0') == '1' and out != '-'
if full: h = actors.actor(key, outfit, 'sitzt' if mode == 'sit' else 'steht')
else:                                                                                  # clothes only (placeholder skin): fast
    C = actors.CAST[key]; h = cast.build_body(key); h.key, h.outfit, h.sit, h.seat, h.cloth_fuzz = key, outfit, mode == 'sit', .46, 0.
    if h.sit: h.spec = dict(h.spec, pose=actors.sit_pose(key)); actors._fit_seat(h)
    C['outfits'][outfit](h, h.sit); cast.pose_member(h)
if 'arme' in O:                                                                        # arms test: right hand to the ear, left forearm raised in front
    k = h.spec['height']/1.70; q = dict(h.spec['pose']); q['arm_R'] = dict(target=(.02*k, -.16*k, .10*k), pole=(-1, -.2, -.6), hand=dict(dir=(.35, .25, 1), palm=(1, .3, 0))); q['arm_L'] = dict(target=(-.04*k, -.36*k, -.16*k), pole=(.6, .4, -1), hand=dict(dir=(-.4, -1, .2), palm=(0, 0, 1))); cast.pose_member(h, q)
print('dressed', round(time.time()-t), 's', flush=True)
if out != '-':
    mw = h.rig.matrix_world; pb = h.rig.pose.bones; e = mw @ ((pb['eye.L'].head+pb['eye.R'].head)/2)
    if full: skin.look_at(h, e+Vector((0, -3, 0)))
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.42, .44, .47, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55; area((-1.6, -2.2, e.z+.9), e, 1.2, 60, (1, .93, .85)); area((1.8, 1.2, e.z+.7), e, .8, 45, (.85, .92, 1), 'rim')
    bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(simple_mat('floor', color=(.35, .33, .31, 1), rough=.6))
    if mode == 'sit':
        s = h.spec.get('seat', .46); bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .06, s/2-.012)); c = bpy.context.object; c.scale = (.44, .42, s-.024); c.data.materials.append(simple_mat('seat', color=(.25, .13, .06, 1)))
    top = e.z+.17; m = top/2; V = dict(full=((-.5, -4.2, 1.1), (0, 0, m), 82*1.75/max(top, 1.2)), fullr=((2.6, -3.3, 1.1), (0, -.05, m), 82*1.75/max(top, 1.2)), back=((1.6, 3.8, 1.3), (0, 0, m), 82*1.75/max(top, 1.2)), bust=((-.35, -1.75, e.z-.05), (0, 0, e.z-.16), 62), face=((-.12, -1.3, e.z), (0, 0, e.z-.03), 85), bustr=((1.1, -1.4, e.z-.05), (0, 0, e.z-.18), 62))
    fs = []
    for v in O.get('view', 'full,bust').split(','):
        camera(*V[v]); f = out.replace('.png', f'_{v}.png') if ',' in O.get('view', 'full,bust') else out; w, hh = int(O.get('w', 360)), int(O.get('h', 640)); t = time.time(); render(f, w, hh, int(O.get('spp', 12)), int(O.get('thr', 0)), exposure=float(O.get('exp', 0))); fs.append(f); print(v, round(time.time()-t), 's', flush=True)
    if len(fs) > 1:
        from PIL import Image; I = [Image.open(f).convert('RGB') for f in fs]; Q = Image.new('RGB', (sum(i.width for i in I), I[0].height)); x = 0
        for i, f in zip(I, fs): Q.paste(i, (x, 0)); x += i.width; os.remove(f)
        Q.save(out)
