"""Own close-ups of this film: fingers go through the handle of the mug.  From film3d/:  python3 episodes/laptop-bleibt-im-buero.inserts.py [s14 ..] [w=720] [spp=28] [out=dir] [film=1 [nur=0,12]]"""
import sys, os, math, json, time
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_regie as Q, props_dinge as D, inserts
SL = 'laptop-bleibt-im-buero'
def tasse(S, d):
    """Lena sets her mug down: handle on the side of the hand"""
    teetasse = Q.teetasse; Q.teetasse = lambda S, x, y, z=0., yaw=30: teetasse(S, x, y, z, yaw=yaw+180)
    try: ALT(S, d)
    finally: Q.teetasse = teetasse
ALT = Q.R[SL+'/s14']; EIGEN = dict(s14=tasse); BEW = {}
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json')); od = O.get('out') or R+'/inserts'
    for s in e['shots']:
        if s['id'] not in EIGEN or (A and s['id'] not in A): continue
        t = time.time(); id = f"{SL}/{s['id']}"; Q.R[id] = EIGEN[s['id']]; x = dict(slug=SL, shot=s['id'], insert=s['insert'])
        if O.get('film'):
            import props_bewegt as V
            if s['id'] in BEW: V.B[id] = BEW[s['id']]
            if id in V.B: V.film(x, f'{od}/{id}', int(O.get('w', 720)), int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
        else: inserts.eins(x, f'{od}/{id}.jpg', int(O.get('w', 720)), int(O.get('spp', 28)))
        print('OK', s['id'], round(time.time()-t), 's', flush=True)
