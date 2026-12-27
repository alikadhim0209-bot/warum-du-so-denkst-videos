"""Own close-ups of this film: toilet paper that does not glow.  From film3d/:  python3 episodes/bild-ueber-dem-klo.inserts.py [s13 ..] [w=720] [spp=28] [out=dir] [film=1 [nur=0,12]]"""
import sys, os, math, json, time
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_regie as Q, props_dinge as D, inserts
SL = 'bild-ueber-dem-klo'
ALT = Q.R[SL+'/s13']
def klo(S, d):
    """same picture, paper in a darker white: folds and shadow stay visible in the light of the wall"""
    pbr = D.pbr; D.pbr = lambda n, c, *a, **k: pbr('klopapier_matt', '#a5a19a', *a, **k) if n == 'klopapier' else pbr(n, c, *a, **k)
    try: ALT(S, d)
    finally: D.pbr = pbr
EIGEN = dict(s13=klo); BEW = {}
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
