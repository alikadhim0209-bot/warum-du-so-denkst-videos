"""rigid body collapse of the tower, 24 steps per second -> npz (frame 0 = standing)"""
import sys, os; HIER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HIER, HIER+'/..']
import kern; from modelle import *; import bpy
kern.reset(); sc = bpy.context.scene; sc.render.fps = 24; sc.frame_start = 1; N = 96; sc.frame_end = N
T = turmteile(); F = turmfiguren(); O = [t[0] for t in T]; g = np.random.default_rng(3)
bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.substeps_per_frame = 24; w.solver_iterations = 30; w.point_cache.frame_end = N; sc.gravity = (0, 0, -7.5)
def koerper(o, form='CONVEX_HULL', masse=1., art='ACTIVE', reib=.6, prall=.12):
    bpy.context.view_layer.objects.active = o; [q.select_set(False) for q in bpy.context.selected_objects]; o.select_set(True); bpy.ops.rigidbody.object_add(type=art); r = o.rigid_body; r.collision_shape = form; r.mass = masse; r.friction = reib; r.restitution = prall; r.use_margin = True; r.collision_margin = .0; r.linear_damping = .05; r.angular_damping = .15
def mitte(o):       # origin into the middle, a hair smaller so that nothing overlaps
    P = np.array([v.co for v in o.data.vertices]); c = (P.min(0)+P.max(0))/2; o.data.transform(Matrix.Translation(-Vector(c))); o.location = c; return c
C = []
for o, e, art, s in T: C.append(mitte(o)); o.data.transform(Matrix.Scale(.992, 4)); koerper(o, masse=1.2 if art == 'wand' else 1.6)
boden = box((12, 12, .4), (0, 0, -.2), None, r=0); koerper(boden, 'BOX', art='PASSIVE', reib=.8)
K = []; fig = figur('rot', False, augen=False).data
def neu(me, loc, s, rot=(0, 0, 0)): o = bpy.data.objects.new('k', me); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = (s,)*3; return o
skal = {}
for n in ('gruen', 'gelb', 'blau'):
    for p in F[n]:
        s = HO[n]
        if s not in skal: m = fig.copy(); m.transform(Matrix.Translation((0, 0, -.45))); m.transform(Matrix.Scale(s*.98, 4)); skal[s] = m
        o = neu(skal[s], (p[0], p[1], p[2]+.45*s+.001), 1.); koerper(o, masse=.12, reib=.4, prall=.3); K.append(o)
HP, HE = haufen(); mz = muenze(False).data; mz.transform(Matrix.Scale(.043, 4))
for p, e in zip(HP, HE): o = neu(mz, p+A([0, 0, .002]), 1., e); koerper(o, masse=.05, reib=.35, prall=.25); K.append(o)
G = []
for c, l in glieder(): o = zyl(RR, l*.97, c, None, n=16); G.append(o); koerper(o, masse=.15, prall=.3)
# the crack: the lowest walls are pushed outwards for a few frames, some faster than others
for (o, e, art, s), c in zip(T, C):
    if art == 'wand' and e in (0, 2):
        r = o.rigid_body; r.kinematic = True; r.keyframe_insert('kinematic', frame=1); a = PI*(s+.5)/SEK; v = g.uniform(.030, .06)*(1. if e == 0 else .45); o.keyframe_insert('location', frame=1); o.keyframe_insert('rotation_euler', frame=1); k = 4 if e == 0 else 6
        o.location = Vector(c)+Vector((math.cos(a)*v*k, (math.sin(a)*(1 if s % 2 else -1.4))*v*k, 0)); o.rotation_euler = (g.uniform(-.25, .25), g.uniform(-.25, .25), g.uniform(-.3, .3)); o.keyframe_insert('location', frame=1+k); o.keyframe_insert('rotation_euler', frame=1+k); r.keyframe_insert('kinematic', frame=k); r.kinematic = False; r.keyframe_insert('kinematic', frame=1+k)
        for fc in kern.kurven(o):
            for q in fc.keyframe_points: q.interpolation = 'LINEAR' if 'kinematic' not in fc.data_path else 'CONSTANT'
alle = O+K+G; L = np.zeros((N, len(alle), 3), 'f4'); Q = np.zeros((N, len(alle), 4), 'f4')
for f in range(1, N+1):
    sc.frame_set(f)
    for i, o in enumerate(alle): m = o.matrix_world; L[f-1, i] = m.translation; Q[f-1, i] = m.to_quaternion()
nt, nf = len(O), sum(map(len, F.values())); os.makedirs(os.path.dirname(SIM), exist_ok=True); np.savez(SIM, L=L, Q=Q, C=np.array(C), nt=nt, nf=nf, nm=len(HP), ng=len(G)); print('Einsturz', L[24, :nt, 2].max(), L[-1, :nt, 2].max(), np.abs(L[-1]).max())
