"""Close-up s14 of letzter-klick-chef: Lena's index finger comes down on a key, the slide changes to her last one.
python3 episodes/letzter-klick-chef.taste.py [film=1] [spp=] [nur=0,20] [out=dir]"""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import inserts as N, props_regie as Q, props_bewegt as V
from mathutils import Matrix, Vector
ID = 'letzter-klick-chef/s14'; W = Vector((0, 0, 0))
def bild(S, d):
    global W
    o = Q.lay(Q.make('laptop', screen=d['img'], strength=.7), 0, .06, yaw=-3, flat=False); T = o.matrix_world; k = lambda x, y, z=.0225: tuple(T @ Vector((x, y, z))); t = Vector(k(-.010, .030, .0186)); w = k(.052, -.118, .050); W = Vector(w)
    Q.hand({2: k(-.010, .030, .0192), 3: k(.012, .040), 4: k(.033, .034), 5: k(.052, .012), 1: k(-.030, -.022, .021)}, w, (-.22, 1, -.16), (0, -.10, -1), (Q.wer(S, d, 'lena')[0], '#26355a'), curl={i: (0, 28, 30, 16) for i in (2, 3, 4, 5)}, arm=.36); Q.kam(S, t+Vector((.004, .012, .018)), .25, 46, 0, 70, .10)
def bewegt(S, d, rec):
    H = V.fest(V.gruppe(rec, 'hand')); neu = Q.graphic('folie', **dict(titel='März: Lager 3 Wochen zu', zeilen=['Fragen?', 'Lena, Zimmer 12'], form='laptop')); alt = os.path.abspath(d['img'])
    def set_(f):      # waits above the key, comes down, presses, rises a little
        h = 1-V.weich(f, 31, 38)+.55*V.weich(f, 43, 50); h += .06*V.wackeln(f)[0]*(f < 31); V.setze(H, V.um(W, V.dreh(5*h, (1, 0, 0)))); V.bild(alt, neu if f >= 39 else alt)
    return V.schritte((0, 30, 5), (31, 52, 1)), set_, None
Q.R[ID] = bild; V.B[ID] = bewegt; O = dict(a.split('=') for a in sys.argv[1:]); e = N.eintraege('letzter-klick-chef', ['s14'])[0]; o = O.get('out', R+'/inserts')+'/'+ID
if O.get('film'): V.film(e, o, 720, int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
else: N.eins(e, o+'.jpg', 720, int(O.get('spp', 28)))
