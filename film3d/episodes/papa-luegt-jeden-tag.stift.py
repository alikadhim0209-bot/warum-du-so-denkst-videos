"""Shot s21 of papa-luegt-jeden-tag: Emil holds the pen between thumb, index and middle finger, crosses the word out and writes the new one.
python3 episodes/papa-luegt-jeden-tag.stift.py [frames=a,b res= spp= out= force=1]      instead of  film.py actors papa-luegt-jeden-tag s21"""
import os, sys, math; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy, film, hair, actors as AC, motion as M, griffe as gr, props as p
from mathutils import Matrix, Vector
SL = 'papa-luegt-jeden-tag'; H = {}; _a = AC.actor; _s = film.grade
def actor(key, *a, **k): h = _a(key, *a, **k); H[key] = h; return h
def bauen():
    h = H['emil']; sd = 'R'; bpy.context.view_layer.update(); buch = next(o for o in bpy.data.objects if o.get('prop') == 'schulheft'); st = p.make('stift', farbe='#b3231d'); g = gr.Halt(h, sd); I = h.rig.matrix_world.inverted()
    st.data.transform(Matrix.Translation((0, 0, .028)))           # origin = tip
    B, A = gr.stiftgriff(g)
    def blatt(u, v):      # point of the right page -> rig space, on the paper
        q = buch.matrix_world @ Vector((u*.148, -.05, (.5-v)*.210)); m = buch.matrix_world.inverted(); ok, l, n, _ = buch.ray_cast(m @ Vector((q.x, q.y, q.z+.2)), m.to_3x3() @ Vector((0, 0, -1))); return I @ (buch.matrix_world @ l)
    Hw = gr.schreibhand(g, B, A); fi0 = gr.finger(A)
    # way of the tip on the page: crossing out (0-14), over to the free place beside the word, small letters (from 24)
    def spitze(f):
        if f <= 13: k = gr.weich(f, 1, 12); return blatt(.05+.37*k, .585-.012*k), 0.
        if f < 22: k = gr.weich(f, 13, 22); return blatt(.42+.08*k, .573+.017*k), .010*math.sin(math.pi*k)
        k = min(f, 72)-22; v = .5-.5*math.cos(k*2*math.pi/7.5); a = blatt(.50+.0048*k, .590-.016*v-.006*math.sin(k*2*math.pi/15)); return a, .003*max(0, math.sin(k*2*math.pi/30))**6
    def tinte(a, b, n):       # the line grows under the tip
        c = bpy.data.curves.new('tinte', 'CURVE'); c.dimensions = '3D'; q = [spitze(a+(b-a)*i/n) for i in range(n+1)]; l = c.splines.new('POLY'); l.points.add(n)
        for i, (v, ab) in enumerate(q): l.points[i].co = (*(h.rig.matrix_world @ (v+Vector((0, 0, .0007 if ab < .0012 else -.004)))), 1)
        c.bevel_depth = .0009; c.bevel_resolution = 1; c.bevel_factor_mapping_end = 'SEGMENTS'; m = bpy.data.materials.new('tinte'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.55, .018, .014, 1); c.materials.append(m); o = bpy.data.objects.new('tinte', c); bpy.context.scene.collection.objects.link(o)
        for f in range(-2, 92): c.bevel_factor_end = min(1, max(0, (f-a)/(b-a))); c.keyframe_insert('bevel_factor_end', frame=f)
    tinte(1, 13, 24); tinte(22, 72, 200)
    def fn(f, goal, fi, P):
        t, ab = spitze(f); s = math.sin(f*2*math.pi/7.5) if f > 22 else 0; T = Matrix.Translation(t+Vector((0, 0, ab+.0003))) @ Matrix.Rotation(math.radians(1.6*s), 4, 'X') @ Matrix.Rotation(math.radians(1.3*math.cos(f*2*math.pi/15) if f > 22 else 0), 4, 'Y') @ Hw; return gr.ziel(h, sd, T, (-.8, .35, -.5)), fi0
    gr.fuehre(h, sd, fn); M.set_pose(h, 'haende_tisch', 0, blend=0, chest=(9, 0, 3), head=(6, 0, 0), neck=(5, 0, 0)); M.look(h, h.rig.matrix_world @ blatt(.45, .58), 0, blend=0, head=.7); M.bake(h); gr.folge(h, sd, st, B, list(range(0, 90)))
    for k in (0, 40): W = gr.hand_m(h, M._solve(h, k), sd); print('Bild', k, 'Spitze daneben mm', round(((W @ Matrix(B.tolist())).translation-spitze(k)[0]).length*1000, 1))
def setup(*a, **k): bauen(); return _s(*a, **k)
if __name__ == '__main__':
    O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); AC.actor = actor; film.grade = setup; film.FORCE = O.pop('force', '0') == '1'; fr = O.pop('frames', None); out = O.pop('out', None); e = film.load(SL)
    s = next(q for q in e['shots'] if q['id'] == 's21'); s['actors'][0].pop('prop', None)
    film.actors(e, ['s21'], fr=[int(v) for v in fr.split(',')] if fr else None, out=out, **{k: int(v) for k, v in O.items()})
