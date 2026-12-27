"""Own moving close-up of this film. From film3d/:  python3 episodes/handy-klingelt-am-ohr.inserts.py [nur=0,12] [w=720] [spp=16] [out=dir]
s7: a finger comes from the right, presses the bell on the word 'klingelt' and goes away again"""
import sys, os, math, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import bpy
from mathutils import Matrix
import props_bewegt as V, props_regie as Q
SL = 'handy-klingelt-am-ohr'; T = json.load(open(f'episodes/{SL}.timing.json')); a, b = T['shots']['s7']; N = round((b-a)*24)+2; Z = round((T['lines']['l7']['words'][1]['start']-a)*24)
def s7(S, d): Q.b_klingel(S, dict(d, druck=False, schraeg=True, wer='karim' if 'karim' in Q.WER else 'jonas'))
def b7(S, d, rec):
    H = V.fest(V.gruppe(rec, 'hand'))
    def set_(f): k = 1-V.weich(f, Z-13, Z-2)+1.6*V.weich(f, Z+11, Z+34); g = V.weich(f, Z-1, Z+1)-V.weich(f, Z+7, Z+11); V.setze(H, Matrix.Translation((.045*k, -.050*k+.0175*g+.004*(1-k)*(1-g), -.030*k)))
    return V.schritte((0, Z+36, 1), (Z+37, Z+37, 1), (N, N, 1)), set_, None
if __name__ == '__main__':
    O = dict(q.split('=') for q in sys.argv[1:]); Q.R[SL+'/s7'] = s7; V.B[SL+'/s7'] = b7; s = next(q for q in json.load(open(f'episodes/{SL}.json'))['shots'] if q['id'] == 's7')
    V.film(dict(slug=SL, shot='s7', insert=s['insert']), f"{O.get('out') or R+'/inserts'}/{SL}/s7", int(O.get('w', 720)), int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
