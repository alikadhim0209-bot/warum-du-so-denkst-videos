"""Shots s12 and s22: the sheet is held upright at its lower corner, thumb in front, fingers behind.
python3 episodes/miete-nie-angekommen.blatt.py <shot> [frames=a,b res= spp= out= force=1]      instead of  film.py actors miete-nie-angekommen <shot>"""
import os, sys, math; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import bpy, film, actors as AC, griffe as gr
from mathutils import Matrix, Vector
SL = 'miete-nie-angekommen'; H = {}; SID = ''; _a = AC.actor; _s = film.grade
PLAN = dict(s12=dict(wer='lena', hand='L', yaw=0, neig=10, weg=(.01, .10, .0)), s22=dict(wer='ruth', hand='L', yaw=0, neig=10, weg=(.01, .075, .0)))
def actor(key, *a, **k): h = _a(key, *a, **k); H[key] = h; return h
def setup(*a, **k):
    q = PLAN[SID]; h = H[q['wer']]; ob = next(o for o in bpy.data.objects if o.get('prop') == 'papier'); zm = sum(c[2] for c in ob.bound_box)/8; D = Matrix.Rotation(math.radians(q['yaw']), 4, 'Z') @ Matrix.Rotation(-math.radians(q['neig']), 4, 'X') @ Matrix.Translation((0, 0, -zm))
    def auf(m, f): c = m @ Vector((0, 0, zm))+Vector(q['weg']); f or print('Blattmitte im Rig', [round(v, 3) for v in c], 'Breite', round(ob['w'], 3)); return Matrix.Translation(c) @ D      # same place, but upright
    ob.data = ob.data.copy(); ob.data.transform(Matrix.Translation((0, -.002, 0)) @ Matrix.Rotation(math.pi, 4, 'Z')); bpy.context.view_layer.update()      # the blank side to the front
    gr.halte_ecken(h, ob, q['hand'], ob['w'], list(range(0, 130)), dreh=auf, kipp=40, oben=55, aussen=-.06, hoch=-.04, finger_=(3, 4), dick=.0068); return _s(*a, **k)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); SID = A[0]; AC.actor = actor; film.grade = setup; film.FORCE = O.pop('force', '0') == '1'; fr = O.pop('frames', None); out = O.pop('out', None)
    film.actors(film.load(SL), [SID], fr=[int(v) for v in fr.split(',')] if fr else None, out=out, **{k: int(v) for k, v in O.items()})
