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

def kette(f, farbe):
    """Perlenkette mit Anhaenger, liegt auf der Kleidung"""
    P = np.vstack([t.V for t in f.teile['kleidung']]); N = f.g('Neck'); n = 25
    for i in range(n):
        u = -1 + 2*i/(n - 1); x = u*.62; y = N[1] - .35 - 1.15*(1 - u*u)**.8; q = P[(abs(P[:, 0] - x) < .14) & (abs(P[:, 1] - y) < .16)]
        if not len(q): continue
        r = .20 if i == n//2 else .075; f.an('Spine2', dreh([(r*np.sin(t), -r*np.cos(t)) for t in np.linspace(0, np.pi, 6)], 9, p=[x, y, q[:, 2].max() + r*.55], farbe='#2fa39a' if i == n//2 else farbe), name='kette')
    return f

@figur
def seherin():     # 66, Kopftuch, graue Locken, Creolen, pflaumenfarbenes Gewand
    f = Figur(dict(name='Madame Vesna', makro=dict(gender=0, age=.84, muscle=.38, weight=.48, height=.45), form={**GROSS, 'head/head-oval': .6, 'nose/nose-hump-incr': .9, 'nose/nose-scale-vert-incr': .3, 'lr:cheek/cheek-bones-incr': 1.1, 'chin/chin-prominent-incr': .3, 'mouth/mouth-scale-horiz-incr': .5, 'mouth/mouth-lowerlip-volume-incr': .5}, strecken=dict(Neck=1.12), farben=dict(haut='#c99b78', lippe='#8c2f3c', wange='#b9745c', ringstark=.7, ring='#5a3f58')))
    f.striche_gesicht(falten=2, stirn=1, ringe=2, wimpern=4, brauen=.06, braue='#3a3236').augen(rp=.12, ri=.37, iris='#4f9a86').mund(zahn='#eee4cc')
    f.haar(dict(pony=44, seite=-34, hinten=-46, langvorn=1.3, lang=1.6, farbe='#6f6a74', breite=17, wild=1.9, dicke=.14, bausch=.9, stirn=50))
    f.kleid('toigo_ballet_flats', ['#3a2230']); mantel(f, '#5e2a5c', .17, 1.6, .26)
    hut(f, [(1.10, -.16), (1.13, .02), (1.12, .22), (1.05, .42), (.86, .60), (.48, .70), (0, .73)], ['#c79a3e', '#1f8a86', '#1f8a86', '#1f8a86', '#1f8a86', '#1f8a86'], e=27, neig=-12, name='tuch')
    ohrringe(f, '#e0b040'); return kette(f, '#e0b040')

@figur
def tom():         # 28, Spoetter: sandblonder Undercut, Stoppeln, orangefarbener Kapuzenpulli
    f = Figur(dict(name='Tom', makro=dict(gender=1, age=.47, muscle=.52, weight=.42, height=.58), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.35, 'head/head-square': .5, 'chin/chin-width-incr': .4, 'chin/chin-cleft-incr': .6, 'nose/nose-point-up': .3, 'mouth/mouth-scale-horiz-incr': .9, 'lr:ears/ear-scale-incr': .3}, strecken=dict(Neck=1.1), farben=dict(haut='#eac8ac', lippe='#c9846f', wange='#dd9a82', ringstark=.3, ring='#a07a80')))
    f.striche_gesicht(ringe=0, brauen=.075, braue='#8a6232').augen(rp=.12, ri=.37, iris='#4a86b8').mund(zahn='#f6f1e4', gross=1.1)
    f.haar(dict(pony=27, seite=0, hinten=-28, farbe='#c9984a', wild=1.5, dicke=.10, breite=15, scheitel=-30))
    f.kleid('toigo_wool_pants', ['#2f3b52']).kleid('shoes05', ['#e6e1d6', '#3a3f4a']).kleid('toigo_fisherman_sweater', ['#d8662a'], lift=.13, falten=.05); return kapuze(f, '#d8662a', '#a94a1c', unten=True)

if __name__ == '__main__':
    for n in sys.argv[1:] or ['seherin', 'tom']: print(*bau(n), 'KB')
