"""python3 clip.py <who> <outdir> w h spp [t0 t1] : 5 s idle portrait, 12 fps rendered (24 fps timeline), slow push-in, gaze aside then back to the lens"""
import sys, os, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib')); from shot import *; import world, cast, skin, hair
who, out = sys.argv[1:3]; w, hh, sp = map(int, sys.argv[3:6]); N = 121; os.makedirs(out, exist_ok=True); F = f'{ROOT}/cache/clip_{who}.blend'
def path(f, eye):
    t = (f-1)/(N-1); s = t*t*(3-2*t); a = Vector(CAM[who]); a = Vector((a.x*(1.0+.6*(1-s)), a.y*(1.08-.22*s), a.z+.006*math.sin(2.1*t*3)+.01)); a.x += .006*math.sin(1.3+t*4.2); return eye+a
if not os.path.exists(F):
    reset(); world.build_world('final', 'dusk'); h = person(who, cam=CAM[who]); e0 = eyes(h); bl = cast.idle_animation(h, 1, N, seed=5, fps=24, blinks=True, saccades=False); print('blinks', bl, flush=True); sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, N
    A0, A1, B0 = 26, 28, 66                                    # glance aside, then back into the lens
    for f in range(1, N+1):
        sc.frame_set(f); k = 0 if f < A0 or f > B0+2 else min(1, (f-A0)/2) if f < B0 else 1-(f-B0)/2
        skin.look_at(h, path(f, e0)+Vector((-.62, .1, -.05))*k*(1 if who != 'karim' else -1), frame=f)
    sc['eye'] = list(e0); sc['bl'] = bl; bpy.ops.wm.save_as_mainfile(filepath=F)
else: bpy.ops.wm.open_mainfile(filepath=F)
sc = bpy.context.scene; e0 = Vector(sc['eye']); world.light_people((e0.x, e0.y, e0.z-.1), portrait=True, strength=1.2, key='lamp' if who == 'karim' else 'cafe'); hair.setup_render(); sc.render.use_persistent_data = True
c = camera(path(1, e0), e0-Vector((0, 0, .05)), 85, 4); cl = area((0, 0, 0), e0, .22, 1.6, (1, .86, .68), 'catch'); cl.visible_camera = False
T = [int(x) for x in sys.argv[6:8]] or [1, N]
for f in range(T[0], T[1]+1, 2):
    p = f'{out}/{f:04d}.png'
    if os.path.exists(p): continue
    sc.frame_set(f); q = path(f, e0); c.location = q; tg = e0-Vector((0, 0, .05)); r = (tg-q).to_track_quat('-Z', 'Y'); c.rotation_euler = r.to_euler(); c.data.dof.focus_distance = (e0-q).dot(r @ Vector((0, 0, -1)))-.022
    cl.location = q+Vector((-.35, .05, .30)); cl.rotation_euler = (e0-cl.location).to_track_quat('-Z', 'Y').to_euler(); sc.cycles.seed = f; t = time.time(); render(p, w, hh, sp, 0, exposure=.35); print(f, round(time.time()-t), flush=True)
