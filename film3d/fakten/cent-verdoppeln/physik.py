"""Rigid body runs with true coins (unit = cm). python3 physik.py bett|tasse -> cache/fakten/cent-verdoppeln/_phys/<name>.npz with P (frames, n, 3) in metres and Q (frames, n, 4) wxyz"""
import sys, os, math, random, time
import numpy as np, bpy
D = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/cache/fakten/cent-verdoppeln/_phys'
R, H = .8125, .167
def los(sub=12, it=12):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.gravity = (0, 0, -981); s.render.fps = 24; bpy.ops.rigidbody.world_add(); w = s.rigidbody_world; w.substeps_per_frame = sub; w.solver_iterations = it; return s, w
def fest(o, form='BOX', reib=.5): bpy.context.view_layer.objects.active = o; bpy.ops.rigidbody.object_add(type='PASSIVE'); b = o.rigid_body; b.collision_shape = form; b.friction = reib; b.restitution = .1; b.use_margin = True; b.collision_margin = .0
def quader(gr, loc, rz=0): bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, rz)); o = bpy.context.object; o.scale = gr; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); fest(o); return o
def cents(PS, seed=1):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=R, depth=H); p = bpy.context.object; me = p.data; rng = random.Random(seed); O = [p]; p.location = PS[0]
    for q in PS[1:]: o = bpy.data.objects.new('c', me); bpy.context.scene.collection.objects.link(o); o.location = q; O.append(o)
    for o in O: o.rotation_euler = (rng.gauss(0, .5), rng.gauss(0, .5), rng.uniform(0, 6.28))
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.context.view_layer.objects.active = p; bpy.ops.rigidbody.objects_add(type='ACTIVE')
    for o in O: b = o.rigid_body; b.collision_shape = 'CYLINDER'; b.mass = .0023; b.friction = .35; b.restitution = .22; b.use_margin = True; b.collision_margin = .0; b.linear_damping = .04; b.angular_damping = .12; b.use_deactivation = False
    return O
def lauf(s, w, O, n, name, von=1):
    s.frame_end = n; w.point_cache.frame_end = n; A = []; B = []; t = time.time()
    for f in range(1, n+1):
        s.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
        if f >= von: M = [o.evaluated_get(dg).matrix_world for o in O]; A.append([m.translation[:] for m in M]); B.append([m.to_quaternion()[:] for m in M])
        if f % 10 == 0: print(name, f, round(time.time()-t, 1), 's', flush=True)
    os.makedirs(D, exist_ok=True); np.savez_compressed(f'{D}/{name}.npz', P=np.array(A, 'f4')*.01, Q=np.array(B, 'f4'))
if __name__ == '__main__':
    n = sys.argv[1]; rng = random.Random(3)
    if n == 'bett':
        s, w = los(10, 10); a = 13.; quader((60, 60, 2), (0, 0, -1))
        for i in range(4): c, d = math.cos(i*math.pi/2), math.sin(i*math.pi/2); quader((2, 60, 60) if i % 2 == 0 else (60, 2, 60), (c*(a+1), d*(a+1), 28))
        PS = [(-11.7+1.8*i+rng.uniform(-.05, .05), -11.7+1.8*j+rng.uniform(-.05, .05), 1+1.15*k) for k in range(13) for i in range(14) for j in range(14)]; lauf(s, w, cents(PS), 60, n, 60)
    if n == 'scheibe':       # narrow box 26 x 4.4 cm, 20 cm deep: its front wall shows how coins lie against a pane
        s, w = los(10, 10); a = 13.; quader((60, 60, 2), (0, 0, -1)); quader((2, 60, 90), (a+1, 0, 45)); quader((2, 60, 90), (-a-1, 0, 45)); quader((60, 2, 90), (0, 3.2, 45)); quader((60, 2, 90), (0, -3.2, 45))
        PS = [(-11.7+1.8*i+rng.uniform(-.05, .05), -1.0+2.0*j+rng.uniform(-.05, .05), 1+1.0*k) for k in range(105) for i in range(14) for j in range(2)]; lauf(s, w, cents(PS), 84, n, 84)
    if n == 'tasse':
        s, w = los(16, 12); quader((60, 60, 2), (0, 0, -1)); ri = 3.68; quader((8, 8, .6), (0, 0, .3))       # cup: glass floor .6 cm, wall of 28 staves
        for i in range(28): t = i*2*math.pi/28; quader((.32, 2*ri*math.tan(math.pi/28)*1.08, 8.4), ((ri+.16)*math.cos(t), (ri+.16)*math.sin(t), 4.8), t)
        PS = []; k = 0
        while len(PS) < 512: PS += [(1.85*math.cos(q*2.0944+k*.7)+rng.uniform(-.06, .06), 1.85*math.sin(q*2.0944+k*.7)+rng.uniform(-.06, .06), 1.4+k*.9) for q in range(3)]; k += 1
        lauf(s, w, cents(PS[:512]), 96, n)
