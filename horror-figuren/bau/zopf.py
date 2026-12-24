"""Figur fuer den Film "Frisch geflochten". Aufruf: python3 zopf.py  ->  web/modelle/zp-hemd.glb, zp-strick.glb und web/modelle/zp-kopf.json (Kopfhautform fuer web/haar.js).
Die Figur hat hier KEINE Haare: Haar, Scheitel, Zoepfe und das zweite Gesicht baut web/haar.js Straehne fuer Straehne."""
import json
from alle import *
SENF, SENF2, KNOPF = '#d9a02c', '#c08a22', '#f4ecd8'
W_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'modelle')
def nah(f, t, p): return t.W[np.argmin(((t.V - p)**2).sum(1))]
def vorne(t, x, y, r=.2): q = t.V[np.hypot(t.V[:, 0] - x, t.V[:, 1] - y) < r]; return q[:, 2].max() if len(q) else np.nan
def leiste(f, t, farbe, y0, y1, breit, n, knopf, rk=.105, offen=0.):
    """Knopfleiste: aufgesetzter Stoffstreifen mit Naht und richtigen Knoepfen (Rand, Mulde, vier Loecher), folgt dem Hemd Punkt fuer Punkt"""
    ys = np.linspace(y0, y1, 60); z = np.array([vorne(t, 0, y) for y in ys]); g = ~np.isnan(z); z = np.interp(ys, ys[g], z[g]); z = np.convolve(np.pad(z, 3, 'edge'), np.ones(7)/7, 'valid') + .045; V = []; T = []; W = []; C = []
    for y, zz in zip(ys, z):
        w = nah(f, t, [0, y, zz])
        for x, d in ((-breit, -.05), (-breit, 0), (-breit*.8, .012), (breit*.8, .012), (breit, 0), (breit, -.05)): V.append((x, y, zz + d)); W.append(w); C.append(hexc(farbe))
    for i in range(59):
        for j in range(5): a, b = i*6 + j, i*6 + 6 + j; T += [(a, a+1, b), (a+1, b+1, b)]
    f.dazu('leistenstoff', Teil(np.array(V), T, np.array(C), np.array(W), kante=.8))
    for x in (-breit*.72, breit*.72):   # Steppnaht
        for k in range(0, 59):
            if k % 2: continue
            y, zz = ys[k], z[k] + .018; w = nah(f, t, [0, y, zz]); q = quader(.010, (y1-y0)/59*.9, .006, [x, y, zz], dunkel(farbe, .74)); f.dazu('steppnaht', Teil(np.array(q[0]), q[1], np.array(q[2]) if np.ndim(q[2]) > 1 else q[2], np.tile(w, (len(q[0]), 1)), kante=0))
    for k in range(n):
        y = y0 + .22 + (y1 - y0 - .38)*k/(n - 1); zz = np.interp(y, ys, z) + .012; w = nah(f, t, [0, y, zz])
        q = dreh([(0, .030), (rk*.62, .030), (rk*.74, .052), (rk*.92, .052), (rk, .030), (rk, 0)], 26, p=[0, y, zz], farbe=knopf, rot=rotx(90)); f.dazu('knopf', Teil(np.array(q[0]), q[1], q[2], np.tile(w, (len(q[0]), 1)), kante=.9))
        for lx in (-1, 1):
            for ly in (-1, 1): q = dreh([(0, .034), (rk*.13, .034), (rk*.13, .02)], 10, p=[lx*rk*.26, y + ly*rk*.26, zz], farbe='#5a4326', rot=rotx(90)); f.dazu('knopfloch', Teil(np.array(q[0]), q[1], q[2], np.tile(w, (len(q[0]), 1)), kante=0))
        for ly in (-1, 1): q = quader(rk*.52, .016, .010, [0, y + ly*rk*.26, zz + .038], '#c9a14a'); f.dazu('knopfloch', Teil(np.array(q[0]), q[1], q[2], np.tile(w, (len(q[0]), 1)), kante=0))
def dunkel(h, d=.72): return '#' + ''.join('%02x' % int(int(h[i:i+2], 16)*d) for i in (1, 3, 5))
def umschlag(f, t, farbe):
    """runder Halsausschnitt mit aufgesetztem Buendchen: folgt geglaettet dem oberen Rand des Hemds"""
    c = f.g('Neck'); V = t.V; u, z = np.unique(np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1), axis=0, return_counts=True); R = np.unique(u[z == 1]); R = R[(np.hypot(V[R, 0], V[R, 2] - c[2]) < 1.5) & (V[R, 1] > c[1] - 1.6)]
    P = V[R]; m = np.array([0, 0, P[:, 2].mean()]); w = np.arctan2(P[:, 0], P[:, 2] - m[2]); n = 96; L = []
    for i in range(n): a = 2*np.pi*i/n; d = np.angle(np.exp(1j*(w - a))); k = np.exp(-(d/.22)**2) + 1e-9; k /= k.sum(); r = (np.hypot(P[:, 0], P[:, 2] - m[2])*k).sum(); L.append([np.sin(a)*r, (P[:, 1]*k).sum(), m[2] + np.cos(a)*r])
    L = np.array(L); VV = []; T = []; W = []; prof = [(-.045, .05), (-.05, .12), (.0, .155), (.055, .13), (.10, .02), (.115, -.09), (.08, -.115)]
    for i in range(n):
        d = L[i] - m; d[1] = 0; d /= np.linalg.norm(d); g = nah(f, t, L[i])
        for r, y in prof: VV.append(L[i] + d*r + [0, y, 0]); W.append(g)
    q = len(prof)
    for i in range(n):
        for j in range(q - 1): a, b = i*q + j, ((i+1) % n)*q + j; T += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('kragen', Teil(np.array(VV), T, hexc(farbe), np.array(W), kante=.9)); return f
def offen(f, farbe='#7d7f85'):
    """Strickjacke vorn gerade oeffnen: Dreiecke in der Mitte weg, Kante auf eine glatte Linie ziehen, Buendchen darauf"""
    t = f.teile['kleidung'][-1]; V = t.V; ny = f.g('Neck')[1]; hy = f.g('Hips')[1]; br = lambda y: .50 + .22*np.clip((y - ny + 1.6)/1.6, 0, 1); m = V[t.T].mean(1); t.T = t.T[~((abs(m[:, 0]) < br(m[:, 1])) & (m[:, 2] > .0))]
    u, z = np.unique(np.sort(np.vstack([t.T[:, [0, 1]], t.T[:, [1, 2]], t.T[:, [2, 0]]]), 1), axis=0, return_counts=True); R = np.unique(u[z == 1]); R = R[(V[R, 2] > .0) & (abs(V[R, 0]) < 1.1) & (V[R, 1] > hy - 1.3)]; V[R, 0] = np.sign(V[R, 0])*br(V[R, 1])
    for s in (1, -1):
        ys = np.linspace(hy - 1.05, ny - .1, 50); P = []; 
        for y in ys: q = R[np.sign(V[R, 0]) == s]; k = np.exp(-((V[q, 1] - y)/.16)**2) + 1e-6; P.append([s*br(y), y, (V[q, 2]*k).sum()/k.sum()])
        VV = []; W = []; T = []
        for p in P:
            w = nah(f, t, p)
            for x, d in ((.10, .0), (.10, .06), (.02, .075), (-.09, .06), (-.10, -.04)): VV.append((p[0] + s*x, p[1], p[2] + d)); W.append(w)
        for i in range(49):
            for j in range(4): a, b = i*5 + j, i*5 + 5 + j; T += [(a, a+1, b), (a+1, b+1, b)]
        f.dazu('buendchen', Teil(np.array(VV), T, hexc(farbe), np.array(W), kante=.8))
def frau(strick=False):
    f = Figur(dict(name='Die Frau', id='zopf.frau', makro=dict(gender=0, age=.44, muscle=.52, weight=.46, height=.36), form={**GROSS, 'torso/measure-shoulder-dist-incr': .5}, strecken=dict(Neck=1.12), farben=dict(haut='#f1cbb2', nagel='#e7b3a4')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#f6f1e6')
    f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); hy, ny = f.g('Hips')[1], f.g('Neck')[1]
    f.huelle(lambda V: region(f, 'UpLeg', 'Leg', 'Hips', ab=.6) & (V[:, 1] > V[:, 1].min() + .55), .17, '#6e2f38', falten=.05, glatt=7, mu=['karo', '#d8b98a', 2.6])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', ab=.6) & (V[:, 1] > hy - 1.9), lambda P: .24 + .10*np.clip((ny - 1.2 - P[:, 1])/3, 0, 1), SENF, glatt=9, falten=.035); t = f.teile['kleidung'][-1]; f.weg -= set()
    leiste(f, t, SENF2, hy - 1.75, ny - .36, .19, 7, KNOPF); umschlag(f, t, SENF2)
    if strick:   # graue Strickjacke, vorn offen
        f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', ab=.6) & (V[:, 1] > hy - 1.1) & (V[:, 1] < ny + .05), .40, '#8b8d92', glatt=9, falten=.05, weg=False); offen(f)
    return f
def baum(n):
    f = frau(n == 'strick'); K = f.kf; f.fertig(os.path.join(W_, f'zp-{n}.glb'))
    if n == 'hemd': h = f.g('Head'); json.dump(dict(c=((K.c - h)*.1).round(5).tolist(), skal=round(K.skal*.1, 5), R=(K.R*.1).round(5).tolist(), auge=((K.auge - h)*.1).round(5).tolist(), kopf=(h*.1).tolist(), hals=((f.g('Neck') - h)*.1).round(5).tolist()), open(os.path.join(W_, 'zp-kopf.json'), 'w'))
    return n
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(2) as ex: print(*ex.map(baum, sys.argv[1:] or ['hemd', 'strick']))
