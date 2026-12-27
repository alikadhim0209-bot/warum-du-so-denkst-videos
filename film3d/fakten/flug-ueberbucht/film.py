"""Flug überbucht. Ruth sells 186 tickets for 180 seats and smiles until all of them turn up.
# s1: 1, 2, 4, 5, 7, 12
"""
import sys, os; D_ = os.path.dirname(os.path.abspath(__file__)); D_ in sys.path or sys.path.insert(0, D_)
from modelle import *
def kabine_voll(rng):
    """180 seats, 180 passengers; returns {(row, place): Figur}"""
    me = einnetz(sitz_netz(), 'sitz'); n = 0; P = {}
    for r in range(REIHEN):
        for i, x in enumerate(SX): y = Y0+PITCH*r; objekt(me, (x, y, 0)); n += 1; f = Figur('sitzt', (x, y-.02, SITZ), rng=rng); P[r, i] = f
    assert n == len(P) == 180; return P
ROT = ['#e8352b', '#e8352b', '#e8352b', '#e8352b', '#e8352b', '#e8352b']
def s1(t):          # flight over the open cabin; the last ones hop into their seats, six stay in the aisle, everybody turns to them
    anfang(); rng = random.Random(11); tag(); vorfeld(); flugzeug(); fahrwerk(); P = kabine_voll(rng); w8 = t.wort('hundertsechsundachtzig'); S = []
    km = [koffer(c, h) for c, h in (('#f0c22e', .34), ('#2f7fd0', .30), ('#1f9a86', .38))]
    for i in range(6): f = Figur('steht', (0, Y0+PITCH*(.75+1.9*i), .012), ROT[i], sc=1.12, kopf=(0, 1, 3, 2, 4, 0)[i], haut=HAUT[(0, 4, 1, 3, 0, 2)[i]], rng=rng); S.append(f); o = objekt(km[i % 3], (.33*(-1)**i, -.02, 0), eltern=f.g); o.scale = (.72,)*3; o.rotation_euler.z = PI/2
    Z = [objekt(karren('#ee9a22', q > 0, random.Random(q)), name='zug') for q in range(4)]
    ph = {k: (rng.uniform(0, 6.3), rng.uniform(.05, .11), rng.uniform(.3, .9)) for k in P}; hop = {}; fr = [k for k in P if 3 <= k[0] <= 24]; rng.shuffle(fr)
    for j, k in enumerate(fr[:26]): hop[k] = 4+j*2.9
    Y6 = [f.g.location.y for f in S]
    def lauf(f):
        for q, o in enumerate(Z): o.location = (-3.4+f*.045-3.0*q, -10.2+26.5, -2.75)
        for (r, i), q in P.items():
            p, g, a = ph[r, i]; x, y = SX[i], Y0+PITCH*r; j = min(range(6), key=lambda n: abs(Y6[n]-y)); z = math.atan2(0-x, -(Y6[j]-y)) if abs(Y6[j]-y) > .05 else math.copysign(PI/2, -x)
            z = max(-1.9, min(1.9, -math.atan2(-x, y-Y6[j]) if 0 else math.atan2(-x, y-Y6[j]))); u = ez(f, w8+ph[r, i][2]*9-4, w8+ph[r, i][2]*9+6); b = .55*math.sin(f*g+p)*a; q.kopf(b*(1-u)+z*u, 0, 0)
            if (r, i) in hop:          # free fall of a hop .22 m high: up and down in .42 s, cushion gives way
                T = (f-hop[r, i])/30; h = 2.08*T-4.905*T*T if 0 <= T <= .424 else 0; e = T-.424; q.g.location.z = SITZ+max(0, h)-(.025*math.exp(-e*9)*math.cos(e*22) if e > 0 else 0)
        for n, q in enumerate(S):
            s = f*.11+n*1.7; g = math.sin(s)+.4*math.sin(s*1.9+n); q.kopf(1.15*g/1.4, .05); q.g.rotation_euler = (0, .035*math.sin(s*1.3), .30*math.sin(s*.6+n)); v = ez(f, w8+2, w8+12); q.k.rotation_euler.z *= 1-v; q.g.rotation_euler.z *= 1-v; q.k.rotation_euler.x = .05-.10*v
    takt(lauf)
    kamera([(1, (1.1, -4.6, 7.9), (.0, 5.1, .0), 33), (t.wort('Verkauft'), (.8, -3.7, 6.2), (0, 4.6, .2), 35), (t.N, (.45, -2.6, 4.3), (0, 4.0, .35), 35)], hand=.3)
