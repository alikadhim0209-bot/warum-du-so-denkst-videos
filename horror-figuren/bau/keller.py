"""Figuren fuer "Zwei Gefesselte im Keller" (Horror Stories). Alle erwachsen: DU 28, FRAU 39, MANN 46, FREMDER 43.
Aufruf: MH_DATA=<ordner> python3 bau/keller.py [du frau mann fremder]  ->  web/modelle/kl-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import mantel
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/kl-')
K['keller.du'] = k(dict(kopf=[('oval', .7)], kiefer=[('weich', .5)], augen=[('gross', .6), ('weit', .25)], nase=[('kurz', .4), ('breit', .3)], mund=[('voll', .65)], ohr=('rund', .4), wange=('hoch', .45), koerper=[('schmal', .25)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.050, braue='#2a1d18', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#a8734f', lippe='#8a4a42', wange='#b4694c', wangestark=.20, rosig=.7, nagel='#c79a80'), augen=dict(rp=.18, ri=.48, iris='#3a2212'))
K['keller.frau'] = k(dict(kopf=[('schmal', .5), ('lang', .2)], kiefer=[('spitz', .3), ('kantig', .2)], augen=[('mandel', .7), ('mittel', .4)], nase=[('gerade', .5), ('lang', .2)], mund=[('normal', .8)], ohr=('anliegend', .4), wange=('hoch', .8), koerper=[('schmal', .4)]),
    dict(schoen=1, jung=1, lidform='mandel', form='duenn', brauen=.036, braue='#7a5c3e', nase='fluegel', wimpern=2, ecken=0, kinn=0, falten=0), dict(haut='#e0b292', lippe='#a85c50', wange='#d4886f', wangestark=.20, rosig=.9, nagel='#dca992'), augen=dict(rp=.17, ri=.44, iris='#7390a0'))
K['keller.mann'] = k(dict(kopf=[('eckig', .6), ('breit', .3)], kiefer=[('breit', .5), ('kantig', .6)], augen=[('mittel', .5), ('tief', .25)], nase=[('gross', .3), ('gerade', .3)], mund=[('normal', 1)], ohr=('normal', 1), stirn=('hoch', .25), wange=('flach', .3), koerper=[('v', .7), ('fass', .2)]),
    dict(schoen=1, form='gerade', brauen=.070, braue='#3b332e', nase='fluegel', lidform='normal', falten=0, stirn=1, ringe=1, ecken=0, kinn=0), dict(haut='#ca9674', lippe='#8c5044', wange='#ae6a50', wangestark=.16, rosig=.8, ring='#70484a', ringstark=.5, nagel='#c69678'), augen=dict(rp=.18, ri=.43, iris='#55683c'))
K['keller.fremder'] = k(dict(kopf=[('raute', .3), ('schmal', .3)], kiefer=[('spitz', .2), ('grube', .4)], augen=[('schmal', .4), ('eng', .25)], nase=[('spitz', .4), ('schmal', .4)], mund=[('duenn', .7), ('breit', .6)], ohr=('klein', .5), wange=('hohl', .45), koerper=[('langbeinig', .5), ('schmal', .3)]),
    dict(schoen=1, form='gerade', brauen=.050, braue='#241d1b', nase='fluegel', lidform='zart', falten=1, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#dcc3b2', lippe='#8a5f5c', wange='#c8a397', wangestark=.08, rosig=.3, ring='#6a5f70', ringstark=.46, nagel='#d0b8ae'), augen=dict(rp=.10, ri=.36, iris='#93a3ab'))

def muetze(f, farben, neig=-15): return hut(f, [(1.24, -.26), (1.30, -.20), (1.30, -.02), (1.27, .02), (1.30, .22), (1.24, .44), (.98, .62), (.60, .76), (0, .81)], farben, e=22, neig=neig)
def unter(f, farbe):   # Pulli unter dem Mantel: nur am Hals eigene Farbe, sonst wie der Mantel
    y = f.g('Neck')[1] - .30
    return lambda P, col, i: np.where((P[:, 1] > y)[:, None] & (abs(P[:, 0]) < .62)[:, None], col, hexc(farbe))
def armfrei(f):   # Haut am Unterarm behalten: die Aermel werden im Film hochgeschoben, das Seil liegt auf dem Handgelenk
    for s in ('Left', 'Right'):
        a, b = f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = b - a; u = (f.V - a) @ d/(d @ d); r = np.linalg.norm(f.V - a - u[:, None]*d, axis=1); f.weg -= set(np.where((u > .60) & (u < 1.3) & (r < 1.2))[0].tolist())
    return f
# ---- Ersatz, wenn die Kleider von der MakeHuman-Seite fehlen (toigo_, culturalibre_; siehe hol_daten_paket.py): gleiche Farben, gleiche Reihenfolge der Teile, denn film-keller.js sucht Blazer, Hose, Bluse und Stiefel nach Nummer und Hoehe
def blazer_ersatz(f):   # kleidung0 Blazer, 1 Hose, 2 Bluse
    f.kleid('female_elegantsuit01', ['#cdb78f'], 1, teile=True, falten=.02, lift=.05, ueber=8.6, weg=True); t = f.teile['kleidung'][-1]
    f.kleid('female_casualsuit01', ['#cdb78f', '#2b3040'], teile=True, falten=.02, nur=[1]); ny = f.g('Neck')[1]
    f.huelle(lambda V: region(f, 'Spine1', 'Spine2', 'Neck', 'Shoulder', ab=.5) & (V[:, 1] < ny + .75) & (V[:, 1] > ny - 2.6) & (abs(V[:, 0]) < .62 + .5*(V[:, 1] > ny - .1)), .035, '#7d4a50', glatt=3); schneide(f.teile['kleidung'][-1], lambda P: ny + .20 + .25*np.clip(-P[:, 2] + f.g('Neck')[2], -.5, .5) - P[:, 1]); kragenring(f, '#7d4a50', .30, 42, .50, .60)
def schneide(t, feld):   # Netz entlang feld(P) = 0 glatt abschneiden, behalten wird feld > 0
    A = np.hstack([t.V, t.C, t.W, t.N]); q = feld(t.V); neu = []; T = []; nr = {}
    def ecke(a, b):
        k = (min(a, b), max(a, b))
        if k not in nr: u = q[a]/(q[a] - q[b]); nr[k] = len(A) + len(neu); neu.append(A[a]*(1 - u) + A[b]*u)
        return nr[k]
    for tri in t.T.tolist():
        o = []
        for a, b in zip(tri, tri[1:] + tri[:1]):
            if q[a] > 0: o.append(a)
            if (q[a] > 0) != (q[b] > 0): o.append(ecke(a, b))
        T += [(o[0], o[i], o[i + 1]) for i in range(1, len(o) - 1)]
    A = np.vstack([A, np.array(neu)]) if neu else A; u, inv = np.unique(np.array(T), return_inverse=True); A = A[u]; c, w = 3 + t.C.shape[1], 3 + t.C.shape[1] + t.W.shape[1]
    t.V, t.C, t.W, t.N, t.T = A[:, :3], A[:, 3:c], A[:, c:w], A[:, w:]/np.linalg.norm(A[:, w:], axis=1, keepdims=True), inv.reshape(-1, 3)
def latz_ersatz(f):   # lose Knoepfe weg (sie lagen auf dem Aufdruck), dann aus dem Overall eine Latzhose: Hose bis zur Taille, Latz vorn, zwei Traeger ueber die Schultern
    t = f.teile['kleidung'][-1]; k = komponenten(t.T, t.V); t.T = t.T[np.bincount(k)[k] > 400]; hy, br = f.g('Hips')[1], f.g('Spine2')[1]; taille, oben = hy + 1.15, br + .28
    def feld(P):
        x, y, z = abs(P[:, 0]), P[:, 1], P[:, 2] - f.g('Spine1')[2]; u = np.clip((y - taille)/(oben - taille), 0, 1); hose = taille - y; latz = np.minimum.reduce([oben - y, 1.62 - .40*u**.7 - x, z*2]); hinten = np.minimum.reduce([taille + 1.0 - y, .95 - .5*np.clip((y - taille)/1.0, 0, 1) - x, -z*2])
        tr = np.minimum(.17 - abs(x - np.where(z > 0, 1.0, .45 + .55*np.clip((y - taille - .8)/(br + 1.1 - taille), 0, 1))), y - taille); return np.maximum.reduce([hose, latz, hinten, tr])
    schneide(t, feld); t.V = t.V + t.N*(.07*np.clip((t.V[:, 1] - taille + .3)/.6, 0, 1))[:, None]   # sonst sticht der Pulli durch den Latz
def stiefel_ersatz(f, farbe):   # Schuh und Schaft als ein Netz, damit Schnee, Sohle und Fellrand im Film darauf passen
    f.kleid('shoes03', [farbe], lift=.05, ueber=0); schuh = f.teile['kleidung'].pop(); b = f.V[:, 1].min()
    f.huelle(lambda V: region(f, 'Leg', 'Foot', ab=.3) & (V[:, 1] > b + .85) & (V[:, 1] < b + 3.9), .17, farbe, glatt=5, falten=.02); rohr = f.teile['kleidung'].pop(); n = len(schuh.V)
    f.dazu('kleidung', Teil(np.vstack([schuh.V, rohr.V]), np.vstack([schuh.T, rohr.T + n]), np.vstack([schuh.C, rohr.C]), np.vstack([schuh.W, rohr.W]), N=np.vstack([schuh.N, rohr.N]), kante=schuh.kante))
def du():
    f = Figur(dict(id='keller.du', name='Du', kopf=1.06, makro=dict(gender=0, age=.44, muscle=.52, weight=.42, height=.50), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f6f2ec', licht=.115).mund(zahn='#f7f3ea'); f.haar(dict(weich=1, welle=.13, schwung=.5, stirn=26, pony=22, seite=-26, hinten=-44, langvorn=1.0, lang=1.0, farbe='#1d1411', breite=9, wild=.8, scheitel=10, dicke=.11, bausch=.25, reihen=4, kante=.4))
    f.kleid('toigo_fisherman_sweater', ['#565e63'], lift=.02, falten=.04).kleid('male_worksuit01', ['#b07a2c', '#5d5a4e', '#3a352c'], 3, falten=.03, lift=.12, nur=[0, 2]); hat_clo('toigo_fisherman_sweater') or latz_ersatz(f); f.kleid('toigo_ankle_boots_male', ['#4a3322']); muetze(f, ['#2a4a3a']*3 + ['#38624c']*5); f.fertig(AUS + 'du.glb')
def frau():
    f = Figur(dict(id='keller.frau', name='Frau', kopf=1.05, makro=dict(gender=0, age=.58, muscle=.36, weight=.36, height=.56), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f4efe8', licht=.105).mund(zahn='#f4efe2'); f.haar(dict(weich=1, welle=.02, schwung=.25, stirn=36, pony=33, seite=-18, hinten=-40, langvorn=1.3, lang=1.2, farbe='#8f6c48', breite=9, wild=.45, scheitel=-16, dicke=.15, bausch=.35, reihen=4, kante=.4))
    if not hat_clo('toigo_female_suit_2'): blazer_ersatz(f); stiefel_ersatz(f, '#5f3e2a'); armfrei(f); return f.fertig(AUS + 'frau.glb')
    f.kleid('toigo_female_suit_2', ['#cdb78f', '#2b3040', '#7d4a50', '#6b3d44', '#a89269', '#a89269'], teile=True, falten=.02)
    f.kleid('culturalibre_heroine_boots_1', ['#5f3e2a'], lift=.07); armfrei(f); f.fertig(AUS + 'frau.glb')
def mann():
    f = Figur(dict(id='keller.mann', name='Mann', kopf=1.04, makro=dict(gender=1, age=.62, muscle=.62, weight=.58, height=.60), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#efe8dc', licht=.08).mund(zahn='#e9e0c8'); f.haar(dict(weich=1, stirn=44, pony=40, seite=4, hinten=-24, dicke=.09, farbe='#4b423c', reihen=3, breite=9, wild=.9, kante=.4, scheitel=18))
    f.kleid('male_casualsuit05', ['#34373d', '#4a463e', '#5f7f9f', '#3c3a36'], falten=.03, teile=True).kleid('shoes03', ['#85796a']); armfrei(f); f.fertig(AUS + 'mann.glb')
def fremder():
    f = Figur(dict(id='keller.fremder', name='Fremder', kopf=1.03, makro=dict(gender=1, age=.60, muscle=.48, weight=.40, height=.68), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#ece8e2', licht=.05).mund(zahn='#f2eee4'); f.haar(dict(weich=1, stirn=40, pony=36, seite=0, hinten=-26, dicke=.07, farbe='#241e1c', reihen=3, breite=9, wild=.2, kante=.4, scheitel=-22))
    f.kleid('toigo_ankle_boots_male', ['#1c1917'], lift=.04)
    if hat_clo('toigo_male_double-breasted_suit'): f.kleid('toigo_male_double-breasted_suit', ['#3a3e4a', '#5a5f6c'], 2, lift=.05, falten=.03)
    else: f.kleid('male_elegantsuit01', ['#3a3e4a', '#3a3e4a'], teile=True, lift=.05, falten=.02)
    rock(f, 4.9, .10, '#363a46', falten=.35); kragenring(f, '#6b6f7a', .40, 0, .50, .62); hut(f, [(1.06, -.16), (1.10, .0), (1.26, .12), (1.24, .24), (.95, .36), (0, .42)], ['#3a3e48', '#474c58', '#40444f', '#40444f', '#40444f'], e=28); schirm(f, '#23252c'); f.fertig(AUS + 'fremder.glb')
FN = dict(du=du, frau=frau, mann=mann, fremder=fremder)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
