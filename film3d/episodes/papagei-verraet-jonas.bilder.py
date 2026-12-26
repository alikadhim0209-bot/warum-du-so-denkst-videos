"""Close-ups of the covered cage for papagei-verraet-jonas, taken in the real flat (set_wohnung), not in the insert studio.
python3 episodes/papagei-verraet-jonas.bilder.py s1 [w=720 spp=48 test=1 film=1]      film=1: moving close-up, every 2nd frame -> inserts/<slug>/<shot>/NNNN.jpg"""
import os, sys, math; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']
import film, bpy, cv2, common, numpy as np, props_kaefig as K, props_dinge as D; from mathutils import Vector
SL = 'papagei-verraet-jonas'; KO = (1.75, .06, .752)
# loc, target, frame height, fstop, extra stops
B = dict(s1=('nacht', (1.05, -1.75, 1.22), (1.75, .04, .985), .92, 3.2, -.35), s3=('nacht', (1.62, -.95, .98), (1.72, -.13, .800), .27, 9., -.2, -.2), s16=('nacht', (2.25, -.98, 1.02), (1.675, -.185, .806), .30, 9., -.2, -.2), s20=('abend', (1.40, -1.95, 1.24), (1.80, -.10, .930), 1.08, 3.2, 0.))
B['s22'] = B['s1']
def szene(i, beule=0., phase=0.):
    v, l, t, h, fs, ex = B[i][:6]; fy = (B[i]+(-.12,))[6]; s = dict(id=i, set='wohnung', variant=v, type='totale', weg=['tisch_dinge', 'tisch_glas'], dinge=[]); common.reset(); m, S = film.build_set(s); sc = bpy.context.scene; exp = film.grade(sc, s, S.get('exposure', 0))+ex; film.post_off(sc)
    kaefig(beule, phase)
    if i != 's20': f = K.feder(); f.location = (1.70, -.205, .7522); f.rotation_euler = (0, 0, math.radians(-64))
    else:
        import props
        for x, y, a in ((1.60, -.70, 200), (1.755, -.63, -20)): o = props.make('tasse'); V = props.bounds(o); o.location = (x, y, .752-V[:, 2].min()); o.rotation_euler = (0, 0, math.radians(a))
    l, t = Vector(l), Vector(t)
    m.light_actor(Vector((1.75, .0, 1.0)), 0, l, v)
    film.cam_obj((l, t, 36*(t-l).length/h, fs, Vector((1.75, fy, t.z))), 1.); sc.render.use_persistent_data = True; return sc, exp
def kaefig(b, ph):
    for o in [o for o in bpy.data.objects if o.name.startswith('prop_kaefig')]: bpy.data.objects.remove(o)
    o = K.kaefig_tuch(beule=b, phase=ph); o.location = KO; o.rotation_euler = (0, 0, math.radians(12))
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); w = int(O.get('w', 720)); spp = int(O.get('spp', 48)); od = O.get('out') or f'{R}/inserts/{SL}'; os.makedirs(od, exist_ok=True)
    for i in A:
        sc, exp = szene(i); t = f'{od}/{i}.tmp.png'; common.render(t, w, w*16//9, spp, 0, exposure=exp); cv2.imwrite(f'{od}/{i}.jpg', cv2.imread(t), [1, 93]); os.remove(t); print('OK', i, flush=True)
        if O.get('film'):
            import json; e = film.load(SL); s = next(q for q in e['shots'] if q['id'] == i); a, b = film.frames(e, s); os.makedirs(f'{od}/{i}', exist_ok=True)
            for f in range(0, b-a+2, 2):
                fn = f'{od}/{i}/{f:04d}.jpg'
                if os.path.exists(fn): continue
                x = f/24; k = max(0, math.sin(x*3.1+.2))**2*.75+max(0, math.sin(x*5.3))**4*.5; kaefig(k*min(1, x/.2+.3), x*3); common.render(t, w, w*16//9, spp, 0, exposure=exp); cv2.imwrite(fn, cv2.imread(t), [1, 92]); os.remove(t)
