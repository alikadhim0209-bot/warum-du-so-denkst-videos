"""Shots s12 and s22: the sheet is held at its side edge, thumb in front, fingers behind.
python3 episodes/miete-nie-angekommen.blatt.py <shot> [frames=a,b res= spp= out= force=1]      instead of  film.py actors miete-nie-angekommen <shot>"""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import bpy, film, actors as AC, griffe as gr
from mathutils import Matrix, Vector
SL = 'miete-nie-angekommen'; H = {}; SID = ''; _a = AC.actor; _s = film.grade
PLAN = dict(s12=dict(wer='lena', hand='L'), s22=dict(wer='ruth', hand='L'))
def actor(key, *a, **k): h = _a(key, *a, **k); H[key] = h; return h
def setup(*a, **k):
    q = PLAN[SID]; h = H[q['wer']]; ob = next(o for o in bpy.data.objects if o.get('prop') == 'papier'); gr.halte_blatt(h, ob, q['hand'], ob['w'], list(range(0, a[0].get('ende', 0) or 150)), dreh=q.get('dreh'), **q.get('griff', {})); return _s(*a, **k)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); SID = A[0]; AC.actor = actor; film.grade = setup; film.FORCE = O.pop('force', '0') == '1'; fr = O.pop('frames', None); out = O.pop('out', None)
    film.actors(film.load(SL), [SID], fr=[int(v) for v in fr.split(',')] if fr else None, out=out, **{k: int(v) for k, v in O.items()})
