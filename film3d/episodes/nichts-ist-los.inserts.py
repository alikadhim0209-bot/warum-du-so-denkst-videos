"""Own close-ups of this film. From film3d/:  python3 episodes/nichts-ist-los.inserts.py [s5 s9 ..] [w=720] [spp=28] [out=dir]"""
import sys, os, math, json, time, traceback
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_regie as Q, props_insert as I, props_dinge as PD, inserts
from props import MB, pbr
SL = 'nichts-ist-los'; WEISS = '#e9e4d8'
def tasse(S, x, y, yaw, **k): I.lay(p.make('tasse', farbe=WEISS, untertasse=True, **k), x, y, flat=False, yaw=yaw)
def deko(): I.lay(p.make('glas'), .13, .24, flat=False)
def lache(b, m, x, y, z, r, seed, h=.0011, el=(1., 1.), rot=0.):
    """flat puddle with a rounded edge"""
    g = np.random.default_rng(seed); t = np.linspace(0, 2*math.pi, 73); e = 1+sum(g.normal()*.11/k**.7*np.cos(k*t+g.random()*6) for k in range(2, 7)); e[-1] = e[0]; P = []
    for s, q in ((1., 0), (.985, .45), (.95, .8), (.88, 1), (.5, 1.05), (.001, 1.05)): u, v = r*s*e*np.cos(t)*el[0], r*s*e*np.sin(t)*el[1]; P.append(np.stack([x+u*math.cos(rot)-v*math.sin(rot), y+u*math.sin(rot)+v*math.cos(rot), np.full_like(t, z+h*q)], -1))
    b.grid(np.array(P), m, None, True)
def kaffee(): return pbr('lache', '#3a1a08', .05, coat=1., var=.05)
def tasse_laut(S, d):
    """cup put down hard: coffee has jumped onto the saucer and the table"""
    tasse(S, 0, .02, 205); m = kaffee(); b = MB(3); lache(b, m, .030, -.032, .0128, .017, 4, .0014, (1.6, .8), .75); g = np.random.default_rng(8)
    for x, y, r in ((.056, -.080, .0165), (.026, -.092, .0075), (.090, -.058, .0065), (.018, -.083, .0030), (.076, -.090, .0024), (.092, -.078, .0018), (.052, -.103, .0020), (-.020, -.094, .0020)): lache(b, m, x, y, .0004, r, int(r*1e5), min(.0013, r*.22), (1.15, .9), g.random()*3)
    b.obj('kaffee', S.col); deko(); Q.kam(S, (.012, -.012, .034), .215, 31, 6, 85, .14)
def tasse_voll(S, d):
    """untouched cup, biscuit still beside it"""
    tasse(S, 0, .02, 210); b = MB(5); PD.keks(b, (.105, -.030, .0065), .024, 3); b.obj('keks', S.col); deko(); Q.kam(S, (.020, .002, .036), .215, 34, -8, 85, .14)
def tassen_beide(S, d):
    tasse(S, -.078, .03, 200); tasse(S, .078, .012, 330); deko(); Q.kam(S, (0, .006, .034), .325, 32, 3, 85, .14)
def ausweis(S, d):
    """Lena's new staff badge on the table, beside her saucer"""
    img = p.graphic('ausweis', name='LENA', titel='NEU IM TEAM', nr='', felder=(('Erster Tag', 'heute'),), foto=foto()); o = p.make('ausweis', img=img); I.lay(o, 0, -.004, yaw=-7); tasse(S, -.050, .125, 200); Q.kam(S, (.0, .002, .004), .118, 50, 4, 85, .16)
def foto():
    f = f'{R}/episodes/{SL}.passbild.jpg'; return f if os.path.exists(f) else None
EIGEN = dict(ausweis=ausweis, tasse_laut=tasse_laut, tasse_voll=tasse_voll, tassen_beide=tassen_beide)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json'))
    for s in e['shots']:
        if s['type'] != 'insert' or (A and s['id'] not in A): continue
        t = time.time(); k = s['insert']['data'].get('eigen')
        if k: Q.R[f"{SL}/{s['id']}"] = EIGEN[k]
        try: inserts.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out') or R+'/inserts'}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 28))); print('OK', s['id'], round(time.time()-t), 's', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
