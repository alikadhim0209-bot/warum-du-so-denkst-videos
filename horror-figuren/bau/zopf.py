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
def umschlag(f, farbe, rund=16, h=.40):
    """weicher Hemdkragen: zwei Fluegel, die vorn auseinanderfallen"""
    c = f.g('Neck') + np.array([0, -.10, .0]); sk = f.kopf*f.masst(); V = []; T = []; n = 48; w = f.nur('Spine2')*.75 + f.nur('Neck')*.25
    for i in range(n + 1):
        a = np.radians(rund + (360 - 2*rund)*i/n); v = max(0, np.cos(a)); s = 1 + .55*np.exp(-((np.degrees(a) - rund)/22)**2) + .55*np.exp(-((360 - rund - np.degrees(a))/22)**2)
        for r, y in ((.60, -.12 - .42*v), (.70, h*.62 - .52*v), (.76, h*.66 - .54*v), (.92, h*.42 - .56*v), (1.04, (-.02)*s - .60*v - .14*(s-1)), (1.02, (-.06)*s - .60*v - .14*(s-1))): V.append(c + np.array([np.sin(a)*r*1.02, y, np.cos(a)*r*.96 + .34*v*(y < 0 and r > 1) + .12*v])*sk)
    for i in range(n):
        for j in range(5): a, b = i*6+j, (i+1)*6+j; T += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('kragen', Teil(np.array(V), T, hexc(farbe), np.tile(w, (len(V), 1)))); return f
def frau(strick=False):
    f = Figur(dict(name='Die Frau', id='zopf.frau', makro=dict(gender=0, age=.44, muscle=.52, weight=.46, height=.36), form={**GROSS, 'torso/measure-shoulder-dist-incr': .5}, strecken=dict(Neck=1.12), farben=dict(haut='#f1cbb2', nagel='#e7b3a4')))
    f.striche_gesicht(jung=1).augen().mund(zahn='#f6f1e6')
    f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); hy, ny = f.g('Hips')[1], f.g('Neck')[1]
    f.huelle(lambda V: region(f, 'UpLeg', 'Leg', 'Hips', ab=.6) & (V[:, 1] > V[:, 1].min() + .55), .17, '#6e2f38', falten=.05, glatt=7, mu=['karo', '#d8b98a', 2.6])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', ab=.6) & (V[:, 1] > hy - 1.9), lambda P: .24 + .10*np.clip((ny - 1.2 - P[:, 1])/3, 0, 1), SENF, glatt=9, falten=.035); t = f.teile['kleidung'][-1]; f.weg -= set()
    leiste(f, t, SENF2, hy - 1.75, ny - .42, .19, 7, KNOPF); umschlag(f, SENF2)
    if strick:   # graue Strickjacke, vorn offen
        f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', ab=.6) & (V[:, 1] > hy - 1.1) & ~((abs(V[:, 0]) < .52) & (V[:, 2] > .2)) & (V[:, 1] < ny + .05), .42, '#8b8d92', glatt=9, falten=.05, weg=False)
    return f
def baum(n):
    f = frau(n == 'strick'); K = f.kf; f.fertig(os.path.join(W_, f'zp-{n}.glb'))
    if n == 'hemd': h = f.g('Head'); json.dump(dict(c=((K.c - h)*.1).round(5).tolist(), skal=round(K.skal*.1, 5), R=(K.R*.1).round(5).tolist(), auge=((K.auge - h)*.1).round(5).tolist(), kopf=(h*.1).tolist(), hals=((f.g('Neck') - h)*.1).round(5).tolist()), open(os.path.join(W_, 'zp-kopf.json'), 'w'))
    return n
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(2) as ex: print(*ex.map(baum, sys.argv[1:] or ['hemd', 'strick']))
