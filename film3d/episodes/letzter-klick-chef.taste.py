"""Close-up s14 of letzter-klick-chef: Lena's index finger comes down on a key, the slide changes to her last one.
python3 episodes/letzter-klick-chef.taste.py [film=1] [spp=] [nur=0,20] [out=dir]"""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import inserts as N, props_regie as Q, props_bewegt as V
from mathutils import Matrix, Vector
ID = 'letzter-klick-chef/s14'; W = Vector((0, 0, 0))
def bild(S, d):
    global W
    o = Q.lay(Q.make('laptop', screen=d['img'], strength=.7), 0, .06, yaw=-3, flat=False); T = o.matrix_world; t = T @ Vector((-.010, .038, .0186)); von = (.062, -.128, .066); W = t+Vector(von)
    Q.zeigen(S, tuple(t), (Q.wer(S, d, 'lena')[0], '#26355a'), von=von); Q.kam(S, t+Vector((0, .010, .020)), .235, 30, 0, 70, .10)
def bewegt(S, d, rec):
    H = V.fest(V.gruppe(rec, 'hand')); neu = Q.graphic('folie', **dict(titel='März: Lager 3 Wochen zu', zeilen=['Fragen?', 'Lena, Zimmer 12'], form='laptop')); alt = os.path.abspath(d['img'])
    def set_(f):      # waits above the key, comes down, presses, rises a little
        h = 1-V.weich(f, 31, 38)+.55*V.weich(f, 43, 50); h += .06*V.wackeln(f)[0]*(f < 31); V.setze(H, V.um(W, V.dreh(6.5*h, (1, 0, 0)))); V.bild(alt, neu if f >= 39 else alt)
    return V.schritte((0, 30, 5), (31, 52, 1)), set_, None
Q.R[ID] = bild; V.B[ID] = bewegt; O = dict(a.split('=') for a in sys.argv[1:]); e = N.eintraege('letzter-klick-chef', ['s14'])[0]; o = O.get('out', R+'/inserts')+'/'+ID
if O.get('film'): V.film(e, o, 720, int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
else: N.eins(e, o+'.jpg', 720, int(O.get('spp', 28)))
