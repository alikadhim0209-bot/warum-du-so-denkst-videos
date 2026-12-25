"""python3 test_set_wohnung.py <variant> <cam[,cam..]|all> <outdir> [w h spp] [dummy=1|0] [who=lena]
renders the set cameras; dummy=1 puts a plain grey body on every mark that is in use (who=... puts a real person on the mark instead)"""
import sys, os, time; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib')); from common import *; import numpy as np
def main(modname):
    A = [a for a in sys.argv[1:] if '=' not in a]; K = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); import importlib; mod = importlib.import_module(modname)
    var, cams, out = A[:3]; w, h, sp = map(int, A[3:6]) if len(A) > 5 else (540, 960, 20); os.makedirs(out, exist_ok=True); reset(); t = time.time(); S = mod.build(var, **({'door': K['door']} if 'door' in K else {})); print('build', round(time.time()-t, 1), 's; faces', sum(len(o.data.polygons) for o in S['col'].objects if o.type == 'MESH'), flush=True)
    names = list(S['cams']) if cams == 'all' else cams.split(','); grey = simple_mat('grau', color=(.42, .30, .24, 1), rough=.6); lights = []
    def body(m):
        import world, innen; x, y, z, hd, kind = m; b = world.MB(1); s = kind == 'sit'; o = z if s else .92; L = lambda p, r: b.lathe([(max(r*math.sin(k), .0005), -r*math.cos(k)) for k in np.linspace(0, math.pi, 14)], p, grey, 20)
        eye = o+(.74 if s else .72)-.0; b.tube([(0, 0, o+.08), (0, .02, o+.3), (0, .01, o+.52), (0, 0, o+.58)], [.15, .14, .17, .06], grey, 20); b.tube([(0, 0, o+.55), (0, 0, o+.66)], .05, grey, 12); L((0, 0, o+.76), .11); L((0, -.11, o+.74), .02)
        for q in (-1, 1): b.tube([(q*.19, 0, o+.50), (q*.23, .02, o+.24), (q*.2, -.18, o+.10)], [.05, .045, .035], grey, 12); b.tube([(q*.09, 0, o+.06), (q*.11, -.45, o+.03), (q*.11, -.45, .06)] if s else [(q*.09, 0, .95), (q*.1, 0, .06)], .065, grey, 12); b.box((q*.11, (-.5 if s else -.05), .045), (.09, .25, .09), grey, bevel=.02)
        return b.obj('dummy', bpy.context.scene.collection, innen.F(x, y, 0, hd)), Vector((x, y, eye))
    for nm in names:
        L, T, f, fs = S['cams'][nm]; tmp = []; mk = [k for k in S['marks'] if k == nm] or ([k for k in S['marks'] if k.startswith(nm) or nm == 'totale'] if nm in ('sofa', 'tisch', 'totale') else [])
        for o in S['col'].objects: o.hide_render = False
        c = camera(L, T, f, fs)
        if K.get('dummy', '1') == '1':
            for k in mk:
                o, e = body(S['marks'][k]); tmp.append(o); tmp += mod.light_actor(e, S['marks'][k][3], Vector(L), var) if len(mk) < 3 else []
        if 'who' in K and nm in S['marks']: import shot; m = S['marks'][nm]; h_ = shot.person(K['who'], (m[0], m[1], m[3]), dens=.5, res=1024, subdiv=1); e = shot.eyes(h_); mod.light_actor(e, m[3], Vector(L), var)
        for o in S['col'].objects:                                                                              # hide wild objects between camera and target (same idea as the engine)
            if o.get('wild') and o.type == 'MESH':
                P_ = np.array([o.matrix_world @ Vector(q) for q in o.bound_box]); a, b_ = P_.min(0)-.05, P_.max(0)+.05; p, d = np.array(L), np.array(T)-np.array(L)
                with np.errstate(divide='ignore', invalid='ignore'): t0, t1 = (a-p)/d, (b_-p)/d
                lo, hi = np.nanmax(np.minimum(t0, t1)), np.nanmin(np.maximum(t0, t1)); inside = (p > a).all() and (p < b_).all()
                if (lo < hi and hi > 0 and lo < .92) or inside: o.hide_render = True; print(nm, 'hides', o.name)
        t = time.time(); render(f'{out}/{nm}_{var}.png', w, h, sp, 0, exposure=S['exposure']+float(K.get('exp', 0))); print(nm, 'render', round(time.time()-t), 's', flush=True)
        for o in tmp: bpy.data.objects.remove(o)
if __name__ == '__main__': main('set_wohnung')
