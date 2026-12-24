"""Figuren fuer "Keine Zukunft". Aufruf: python3 wahrsagerin.py [seherin] [tom]"""
import sys
from alle import *

def ohrringe(f, farbe):
    K = f.kf; S = K.skal
    for sx in (1, -1):
        p = K.p(np.radians(90*sx), np.radians(-24), .10); R, r = .25*S, .035*S; V = []; T = []; n, m = 24, 6
        for i in range(n):
            a = 2*np.pi*i/n
            for k in range(m): b = 2*np.pi*k/m; q = R + r*np.cos(b); V.append(p + [r*np.sin(b) + sx*.03, q*np.cos(a) - R, q*np.sin(a)])
        for i in range(n):
            for k in range(m): a, b = i*m + k, i*m + (k + 1) % m; c, d = ((i + 1) % n)*m + k, ((i + 1) % n)*m + (k + 1) % m; T += [(a, c, b), (b, c, d)]
        f.an('Head', (np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))), name='ohrring')
    return f

def stirnband(f, farbe, gold):
    """schmales Tuchband rund um den Kopf, vorn mit kleinen Goldmuenzen"""
    K = f.kf; n = 72; V = []; T = []; C = []; m = 7; H = lambda g: np.interp(abs(g), [0, 60, 110, 180], [36, 26, 8, -4])
    for i in range(n):
        g = i*360/n; g = g - 360 if g > 180 else g; o = np.interp(abs(g), [0, 50, 90], [.15, .20, .22])
        for k in range(m): u = k/(m - 1); V.append(K.p(np.radians(g), np.radians(H(g) + 11*u), o + .05*np.sin(np.pi*u))); C.append(hexc(gold if k in (0, m - 1) else farbe))
    for i in range(n):
        for k in range(m - 1): a, b = i*m + k, ((i + 1) % n)*m + k; T += [(a, b, a + 1), (b, b + 1, a + 1)]
    f.an('Head', (np.array(V), np.array(T), np.array(C).reshape(len(V), -1)), name='tuch')
    for g in range(-48, 49, 12): f.an('Head', dreh([(.075*K.skal*np.sin(t), -.075*K.skal*np.cos(t)) for t in np.linspace(0, np.pi, 6)], 9, p=K.p(np.radians(g), np.radians(H(g) - 2), .19), farbe=gold), name='tuch')
    return f

def wulst(f, farbe):
    """schliesst den Spalt zwischen Kapuze und Halsausschnitt"""
    c = f.g('Neck'); V = []; T = []; na, ne = 40, 10
    for i in range(na):
        a = 2*np.pi*i/na; hin = (1 - np.cos(a))/2
        for j in range(ne): b = 2*np.pi*j/ne; V.append(c + np.array([np.sin(a)*(.86 + .19*np.cos(b)), .16*np.sin(b) - .24 + .28*hin, np.cos(a)*(.80 + .19*np.cos(b)) - .06]))
    for i in range(na):
        for j in range(ne): a, b = i*ne + j, ((i + 1) % na)*ne + j; c2, d = i*ne + (j + 1) % ne, ((i + 1) % na)*ne + (j + 1) % ne; T += [(a, b, c2), (c2, b, d)]
    V = np.array(V); f.dazu('kapuze', Teil(V, T, hexc(farbe), np.tile(f.nur('Spine2'), (len(V), 1))))

def kette(f, farbe, stein='#2fa39a'):
    """Perlenkette mit Anhaenger, liegt auf der Kleidung"""
    P = np.vstack([t.V for t in f.teile['kleidung']]); N = f.g('Neck'); n = 41
    for i in range(n):
        u = -1 + 2*i/(n - 1); x = u*.62; y = N[1] - .35 - 1.15*(1 - u*u)**.8; q = P[(abs(P[:, 0] - x) < .14) & (abs(P[:, 1] - y) < .16)]
        if not len(q): continue
        r = (.20 if stein != farbe else .09) if i == n//2 else .07; f.an('Spine2', dreh([(r*np.sin(t), -r*np.cos(t)) for t in np.linspace(0, np.pi, 6)], 9, p=[x, y, q[:, 2].max() + r*.55], farbe=stein if i == n//2 else farbe), name='kette')
    return f

@figur
def seherin():     # Mitte 50, dunkle Wellen mit grauer Straehne, goldenes Muenzband, Creolen, pflaumenfarbenes Gewand
    f = Figur(dict(name='Madame Vesna', makro=dict(gender=0, age=.60, muscle=.4, weight=.42, height=.5), form={**GROSS, 'head/head-oval': .7, 'lr:cheek/cheek-bones-incr': .8, 'lr:eyes/eye-scale-incr': 1.2}, strecken=dict(Neck=1.15), farben=dict(haut='#d9a884', lippe='#a8493f', wange='#cf8468', ringstark=.35, ring='#7a5560')))
    f.striche_gesicht(ringe=1, wimpern=4, brauen=.045, braue='#2a1c22').augen(rp=.12, ri=.38, iris='#4f9a86').mund(zahn='#f1ead8')
    f.haar(dict(pony=27, seite=-30, hinten=-46, langvorn=2.0, lang=2.5, farbe='#33212b', breite=17, wild=.45, dicke=.12, bausch=.7, scheitel=0, luecke=64))
    f.kleid('toigo_ballet_flats', ['#3a2230']); mantel(f, '#5e2a5c', .17, 1.6, .26)
    stirnband(f, '#1f8a86', '#e0b040'); ohrringe(f, '#e0b040'); return kette(f, '#e0b040')

@figur
def tom():         # 28, Spoetter: sandblonder Undercut, Stoppeln, orangefarbener Kapuzenpulli
    f = Figur(dict(name='Tom', makro=dict(gender=1, age=.47, muscle=.52, weight=.42, height=.58), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.35, 'head/head-square': .5, 'chin/chin-width-incr': .4, 'chin/chin-cleft-incr': .6, 'nose/nose-point-up': .3, 'mouth/mouth-scale-horiz-incr': .9, 'lr:ears/ear-scale-incr': .3}, strecken=dict(Neck=1.1), farben=dict(haut='#eac8ac', lippe='#c9846f', wange='#dd9a82', ringstark=.3, ring='#a07a80')))
    f.striche_gesicht(ringe=0, brauen=.075, braue='#8a6232').augen(rp=.12, ri=.37, iris='#4a86b8').mund(zahn='#f6f1e4', gross=1.1)
    f.haar(dict(pony=27, seite=0, hinten=-28, farbe='#c9984a', wild=1.5, dicke=.10, breite=15, scheitel=-30))
    f.kleid('toigo_wool_pants', ['#2f3b52']).kleid('shoes05', ['#e6e1d6', '#3a3f4a']).kleid('toigo_fisherman_sweater', ['#d8662a'], lift=.13, falten=.05); wulst(f, '#d8662a'); return kapuze(f, '#d8662a', '#a94a1c', unten=True)

@figur
def gastbraut():   # Gast in der Rueckblende: junge Braut mit Schleier
    f = Figur(dict(name='Braut', makro=dict(gender=0, age=.48, muscle=.4, weight=.4, height=.55), form={**GROSS, 'head/head-oval': .5, 'lr:eyes/eye-scale-incr': 1.2}, strecken=dict(Neck=1.15), farben=dict(haut='#dfb598', lippe='#b5434f', wange='#d98f82', ringstark=.25)))
    f.striche_gesicht(ringe=0, wimpern=4, brauen=.04, braue='#5a3a22').augen(rp=.12, ri=.37, iris='#5a7a9a').mund(zahn='#f6f1e4')
    f.haar(dict(pony=27, seite=-10, hinten=-34, farbe='#8a5a30', breite=17, wild=.3, dicke=.11, luecke=64))
    f.kleid('toigo_ballet_flats', ['#ffffff']).kleid('toigo_fisherman_sweater', ['#f7f6ff'], lift=.06); rock(f, 1.0, .6, '#f7f6ff', falten=1); schleier(f); return kette(f, '#fffdf2', '#fffdf2')

if __name__ == '__main__':
    for n in sys.argv[1:] or ['seherin', 'tom', 'gastbraut']: print(*bau(n), 'KB')
