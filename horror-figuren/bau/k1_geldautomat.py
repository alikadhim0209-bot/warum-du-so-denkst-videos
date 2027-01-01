"""Figuren fuer "Der Geldautomat schreibt: Drehen Sie sich nicht um." (Horror Stories). FRAU 29, gelber Regenmantel, nass. MANN 46, seit Dienstag hier, trocken. HAND: Finger aus Papier und Haut.
Aufruf: MH_DATA=<ordner> python3 bau/k1_geldautomat.py [frau mann hand]  ->  web/modelle/k1-geldautomat-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import mantel, kapuze
from gondel import kurzbart, weiter, jacke
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-geldautomat-')
GELB, GELB2 = '#e0a80f', '#9c7410'
K['k1_geldautomat.frau'] = k(dict(kopf=[('dreieck', .25), ('oval', .4)], kiefer=[('weich', .35), ('spitz', .15)], augen=[('gross', .5), ('mandel', .4)], nase=[('kurz', .35), ('schmal', .35)], mund=[('voll', .5), ('normal', .4)], ohr=('klein', .5), wange=('hoch', .6), koerper=[('schmal', .35)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', brauen=.050, braue='#3a241c', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#e8bfa4', lippe='#b25f60', wange='#dd8d7c', wangestark=.20, rosig=.8, nagel='#dca998'), augen=dict(rp=.17, ri=.46, iris='#4f7a5c'))
K['k1_geldautomat.mann'] = k(dict(kopf=[('lang', .55), ('hager', .35)], kiefer=[('lang', .35), ('grube', .4)], augen=[('tief', .45), ('haengend', .45), ('gross', .25)], nase=[('haken', .35), ('schmal', .3)], mund=[('duenn', .4), ('runter', .25)], ohr=('abstehend', .45), stirn=('hoch', .4), wange=('hohl', .55), koerper=[('langbeinig', .3), ('schmal', .5)]),
    dict(form='angst', brauen=.062, braue='#5d5650', nase='haken', lidform='schlupf', ringe=2, falten=2, stirn=2, ecken=0, kinn=0), dict(haut='#cfb29c', lippe='#8d665e', wange='#b58a78', wangestark=.06, rosig=.2, ring='#5c4450', ringstark=.72, nagel='#bfa698'), augen=dict(rp=.12, ri=.42, iris='#7d8fa0'))
def haube(f, farbe, innen):   # weite Regenkapuze: liegt locker ueber dem Haar, faellt seitlich bis auf die Schultern, vorn ein weicher Saum
    n, m = 64, 26; cy, top, un = 6.95, 8.20, 5.22; V = []; T = []; C = []; W = []; ih, ib = f.nur('Head'), f.nur('Spine2')
    def punkt(t, s, d=0.):   # t -1..1 quer ueber den Kopf, s 0 vorn..1 hinten
        w = max(1 - s**2.6, 0)**.5; bogen = .62; a = abs(t); sg = np.sign(t) if t else 1.
        if a < bogen: phi = a/bogen*np.pi/2; X, Y = np.sin(phi), cy + (top - cy)*np.cos(phi)*(.42 + .58*w)*(1 + .03*np.sin(s*3.1)); u = 0
        else: u = (a - bogen)/(1 - bogen); X, Y = 1 - .10*u - .22*u*u*(1 - s), cy + (un - cy)*u
        rx = (1.17 - d)*w + .02; h = np.clip(np.cos(min(a/bogen, 1)*np.pi/2), 0, 1); zv = .92 + .46*h**1.4 + .22*u; z = zv + (-1.16 + d - zv)*(1 - (1 - s)**1.35)
        fal = .030*np.sin(a*23 + s*5)*np.clip(a - .55, 0, 1)*2 + .022*np.sin(s*17 + a*4)
        return np.array([sg*X*(rx + fal), Y - d*h, z])
    for lage, d, fa in ((0, 0., farbe), (1, .045, innen)):
        o = len(V)
        for i in range(n + 1):
            for j in range(m + 1): t = -1 + 2*i/n; V.append(punkt(t, j/m, d)); g = np.clip((V[-1][1] - 5.5)/.9, 0, 1); W.append(ih*g + ib*(1 - g)); C.append(hexc(fa))
        for i in range(n):
            for j in range(m): a, b = o + i*(m + 1) + j, o + (i + 1)*(m + 1) + j; q = [(a, b, a + 1), (a + 1, b, b + 1)]; T += q if lage else [(x, z_, y) for x, y, z_ in q]
    f.dazu('kapuze', Teil(np.array(V), np.array(T), np.array(C), np.array(W), kante=.8)); V = []; W = []; T = []; k_ = 8   # Saum mit Kordel
    Q = np.array([punkt(-1 + 2*i/n, 0) for i in range(n + 1)])
    for i, p in enumerate(Q):
        e = Q[min(i + 1, n)] - Q[max(i - 1, 0)]; e /= np.linalg.norm(e); x = np.cross(e, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(e, x); g = np.clip((p[1] - 5.5)/.9, 0, 1)
        for j in range(k_): b = 2*np.pi*j/k_; V.append(p + .052*(x*np.cos(b) + y*np.sin(b))); W.append(ih*g + ib*(1 - g))
    for i in range(n):
        for j in range(k_): a, b = i*k_ + j, i*k_ + (j + 1) % k_; T += [(a, b, a + k_), (b, b + k_, a + k_)]
    f.dazu('kapuze', Teil(np.array(V), np.array(T), hexc(farbe), np.array(W), kante=.6)); return f
def frau():
    f = Figur(dict(id='k1_geldautomat.frau', name='Mira', kopf=1.05, makro=dict(gender=0, age=.46, muscle=.42, weight=.38, height=.52), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f2ee', licht=.115).mund(zahn='#f5f1e8')
    f.haar(dict(weich=1, welle=.03, schwung=.3, stirn=30, pony=22, seite=-22, hinten=-40, langvorn=1.5, lang=.5, farbe='#2e1d18', breite=8, wild=.7, scheitel=18, dicke=.10, bausch=.05, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#2b3144']).kleid('toigo_ankle_boots_male', ['#31403a']); mantel(f, GELB, .20, 4.9, .09); f.teile['kleidung'][-1].kante = .1; weiter(f); haube(f, GELB, GELB2); f.fertig(AUS + 'frau.glb')
def mann():
    f = Figur(dict(id='k1_geldautomat.mann', name='Mann', kopf=1.04, makro=dict(gender=1, age=.60, muscle=.38, weight=.26, height=.56)))
    f.striche_gesicht().augen(weiss='#e9e2da', licht=.09).mund(zahn='#e6dcc6'); f.haar(dict(weich=1, stirn=40, pony=20, seite=-16, hinten=-40, langvorn=.3, lang=.35, dicke=.11, farbe='#6e675f', reihen=3, breite=8, wild=1.3, kante=.4, scheitel=10)); kurzbart(f, ['#6b645c', '#8a837a', '#57514b', '#a19a90'])
    f.kleid('toigo_wool_pants', ['#3d3a36']).kleid('shoes01', ['#8a8378', '#5f5a52']).kleid('toigo_fisherman_sweater', ['#6a3232', '#6a3232'], teilung=lambda c, y=f.g('Neck')[1]: 1 - ((abs(c[:, 0]) < 1.25) & (c[:, 1] > y - .95)), nur=[0], weg=False); kragenring(f, '#6a3232', .34, 0, .46, .60); jacke(f, '#56594c'); leiste(f); f.fertig(AUS + 'mann.glb')
def leiste(f):   # Reissverschluss vorn auf der Jacke
    t = f.teile['kleidung'][-1]; P = t.V; ys = np.linspace(P[:, 1].min() + .12, f.g('Neck')[1] - .25, 26); z = []
    for y in ys: q = P[(abs(P[:, 1] - y) < .25) & (abs(P[:, 0]) < .35)]; z.append(q[:, 2].max())
    z = np.convolve(np.pad(np.array(z), 2, 'edge'), np.ones(5)/5, 'valid') + .03; V = []; T = []; W = []
    for y, zz in zip(ys, z):
        for x in (-.045, .045): u = np.clip((y - f.g('Hips')[1])/2, 0, 1); V.append((x, y, zz)); W.append(f.nur('Hips')*(1 - u) + f.nur('Spine1')*u)
    for i in range(25): a = 2*i; T += [(a, a + 1, a + 2), (a + 1, a + 3, a + 2)]
    f.dazu('leiste', Teil(V, T, hexc('#1b1b18'), np.array(W), art='tusche', kante=0)); return f
def hand():
    f = Figur(dict(id='k1_geldautomat.hand', name='Hand', kopf=.92, makro=dict(gender=.7, age=.8, muscle=.30, weight=.05, height=.7), strecken=dict(Arm=1.3, ForeArm=1.5, Hand=1.15, **{f'Hand{n}1': a*1.7 for n, a in (('Index', 1.0), ('Middle', 1.06), ('Ring', 1.10), ('Pinky', 1.25))}, **{f'Hand{n}2': a*2.1 for n, a in (('Index', 1.05), ('Middle', 1.0), ('Ring', 1.12), ('Pinky', 1.2))}, **{f'Hand{n}3': 1.9 for n in ('Index', 'Middle', 'Ring', 'Pinky')}, **{f'HandThumb{i}': 1.5 for i in (2, 3)}), farben=dict(haut='#d9cbb4', lippe='#c9c6bd', ringstark=0, mund='#8b8983', nagel='#efe9da'))); f.fertig(AUS + 'hand.glb')
FN = dict(frau=frau, mann=mann, hand=hand)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
