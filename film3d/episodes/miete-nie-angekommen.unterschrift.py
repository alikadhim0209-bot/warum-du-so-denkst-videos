"""Close-up s14 of miete-nie-angekommen: the pen draws the signature, every line grows at its tip.
python3 episodes/miete-nie-angekommen.unterschrift.py [spp=] [nur=0,20] [out=dir]      -> inserts/miete-nie-angekommen/s14/NNNN.jpg (the still stays)"""
import os, sys, math; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, inserts as N, props_regie as Q, props_bewegt as V, props_texte as X
from mathutils import Matrix, Vector
from PIL import Image
ID = 'miete-nie-angekommen/s14'; W, HH, S0 = 1200, 1560, 190; X0, Y0 = 330, HH-345
t = np.linspace(0, 1, 24); P = lambda q: [(X0+a*S0, Y0+b*S0) for a, b in q]; C = lambda *q: [(a+250, b+1100) for a, b in q]; UE = (.905*W-X0)/S0      # end of the long stroke
# strokes of the signature in picture points with their frames (from, to); between them the pen is lifted
ZUEGE = [(4, 13, P([(-.35+.62*a, .10-.38*math.sin(a*2.6)) for a in t])), (13, 17, P([(.27+.10*a, -.09+1.05*a) for a in t])), (17, 24, P([(.37+.85*a**.8, .96-1.55*a+.18*math.sin(a*3)) for a in t])), (28, 29, C((266, 288), (271, 288))),
    (32, 35, C((395, 180), (350, 310))), (37, 39, C((362, 190), (443, 187))), (40, 41, C((372, 243), (425, 240))), (42.5, 46, C((497, 250), (470, 236), (440, 262), (430, 296), (455, 294), (492, 252), (487, 285), (506, 293))), (47.2, 49, C((556, 182), (518, 302))), (50.2, 52, C((598, 182), (553, 302))), (52.6, 54.5, C((610, 245), (572, 270), (606, 304))), (58, 66, P([(-.15, 1.30), (UE, 1.30-.13*(UE+.15)/4.90)]))]
def dicht(q, n=60):
    q = np.array(q, float); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; u = np.linspace(0, 1, n); return u, np.c_[np.interp(u*l[-1], l, q[:, 0]), np.interp(u*l[-1], l, q[:, 1])]
D = [(a, b, *dicht(q, 200 if i == len(ZUEGE)-1 else 60)) for i, (a, b, q) in enumerate(ZUEGE)]
def ort(f):       # tip on the paper (picture points) and lift 0..1
    v = None
    for a, b, u, q in D:
        if f < a:
            if v is None: k = V.weich(f, a-6, a); return q[0]+np.array((60, 40))*(1-k), 1-k
            k = V.weich(f, v[0], a); return v[1]*(1-k)+q[0]*k, math.sin(math.pi*k)*.8
        if f <= b: s = (f-a)/(b-a); return np.array([np.interp(s, u, q[:, i]) for i in (0, 1)]), 0.
        v = (b, q[-1])
    k = V.weich(f, v[0], v[0]+5); return v[1]+np.array((40, 25))*k, .8*k
def bilder(alt):
    """(picture without signature, picture with it, frame at which every point of it appears)"""
    s = X.signatur; X.signatur = lambda im, *a, **k: im; o = X.brief2(Q.QT['nein'], True, 'V. Falk', 'hoch'); X.signatur = s; A = np.asarray(Image.open(alt).convert('RGB')); B = np.asarray(o.convert('RGB').resize((A.shape[1], A.shape[0])))
    Y = np.argwhere(np.abs(A.astype(int)-B).sum(2) > 6); T = np.full(A.shape[:2], 1e9); best = np.full(len(Y), 1e9); z = np.full(len(Y), 1e9); k = A.shape[1]/W
    for a, b, u, q in D:
        i = np.argmin(np.stack([np.hypot(Y[:, 1]-x*k, Y[:, 0]-y*k) for x, y in q]), 0); d = np.hypot(Y[:, 1]-q[i, 0]*k, Y[:, 0]-q[i, 1]*k); m = d < best; best[m] = d[m]; z[m] = (a+(b-a)*u[i])[m]
    T[Y[:, 0], Y[:, 1]] = np.where(best < 26*k, z, 1e9); return B, A, T
def bewegt(S, d, rec):
    o = next(q for q in V.gruppe(rec, 'blatt') if 'bw' in q); alt = os.path.abspath(Q.quittung(Q.QT['nein'])); H = V.fest(V.gruppe(rec, 'hand', 'stift', 'stift_liegend')); t0 = Q.ecke(o, .20+.12*4.75*1.06, .885); B, A, T = bilder(alt); tmp = os.path.join(R, 'cache', 'unterschrift'); os.makedirs(tmp, exist_ok=True)
    def set_(f):
        n = f'{tmp}/{f:04d}.png'; Image.fromarray(np.where((T <= f)[..., None], A, B)).save(n); V.bild(alt, n); (x, y), ab = ort(f); V.setze(H, Matrix.Translation(Q.ecke(o, x/W, y/HH)-t0+Vector((0, -.002*ab, .006*ab))))
    return V.schritte((0, 72, 1)), set_, None
if __name__ == '__main__':
    V.B[ID] = bewegt; O = dict(a.split('=') for a in sys.argv[1:]); e = N.eintraege('miete-nie-angekommen', ['s14'])[0]; V.film(e, O.get('out', R+'/inserts')+'/'+ID, 720, int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
