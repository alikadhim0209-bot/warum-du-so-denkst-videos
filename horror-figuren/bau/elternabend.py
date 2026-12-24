"""Vier Figuren fuer den Film "Elternabend".  MH_DATA=<ordner> python3 elternabend.py [name ...]"""
import sys, alle
import figur as F_, numpy as np
from alle import *
alle.F.clear()

@figur
def albers():      # Lehrerin: warmherzig, rundlich, graublonder Dutt, senfgelber Pullover
    f = Figur(dict(name='Frau Albers', makro=dict(gender=0, age=.74, muscle=.38, weight=.60, height=.42), form={**GROSS, 'head/head-round': .8, 'nose/nose-point-up': .4, 'nose/nose-volume-incr': .4, 'lr:cheek/cheek-volume-incr': .5, 'chin/chin-height-decr': .4, 'mouth/mouth-scale-horiz-incr': .9}, strecken=dict(Neck=1.1), farben=dict(haut='#ecd0bc', lippe='#b8505a', wange='#e09a8c', ringstark=.3, ring='#a88088'), mimikstaerke=dict(grinsen=1.2)))
    f.striche_gesicht(falten=2, stirn=1, ringe=1, wimpern=3, brauen=.045, braue='#8f7a5e').augen(rp=.12, ri=.38, iris='#4d86a8').mund(zahn='#f4eedf')
    f.haar(dict(pony=36, seite=-8, hinten=-34, farbe='#c9b184', dicke=.13, wild=.45, reihen=2, stirn=42, scheitel=16)); dutt(f, '#c9b184', .70, 56); brille(f, '#7a2f3c')
    f.kleid('toigo_wool_pants', ['#4a4450']).kleid('toigo_flats', ['#5a2f36']).kleid('toigo_fisherman_sweater', ['#b8742c'], lift=.12, falten=.04); return kragenring(f, '#f0e6cf', .30, 0, .44, .62)

def anzug_sauber(f):   # Farben nach zusammenhaengenden Stoffteilen: keine hellen Zacken in der Jacke, keine braunen Flecken auf der Hose; das Hemd bleibt kariert
    c = F_.clo('male_casualsuit05'); P = c.fit(f.V); T = F_.dreiecke(c.F); L = F_.kluster(F_.textur(c), np.array([c.T[list(q)].mean(0) for q in c.FT for _ in range(len(q)-2)]), 3); p = list(range(len(P)))
    def w(a):
        while p[a] != a: p[a] = p[p[a]]; a = p[a]
        return a
    for t in T:
        for b in t[1:]: p[w(b)] = w(t[0])
    K = np.array([w(t[0]) for t in T])
    for k in np.unique(K):
        q = K == k; m = np.bincount(L[q], minlength=3)
        if m.max() > .9*q.sum(): L[q] = m.argmax()
    return lambda _: L

@figur
def falscher():    # der Mann: gross, glatt, dunkles zurueckgekaemmtes Haar, Dreitagebart, Lederjacke
    f = Figur(dict(name='Der Mann', makro=dict(gender=1, age=.58, muscle=.62, weight=.48, height=.70), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.35, 'head/head-rectangular': .7, 'nose/nose-hump-incr': .5, 'nose/nose-scale-vert-incr': .3, 'chin/chin-width-incr': .7, 'chin/chin-prominent-incr': .5, 'chin/chin-cleft-incr': .8, 'mouth/mouth-scale-horiz-incr': .7}, farben=dict(haut='#d6ae90', lippe='#9a625a', wange='#c48672', ringstark=.6, ring='#6a4a50'), mimikstaerke=dict(grinsen=1.3)))
    f.striche_gesicht(falten=1, stirn=1, ringe=2, brauen=.085, braue='#1d1613').augen(rp=.10, ri=.32, iris='#6a7a52').mund(zahn='#f0e8d4', gross=1.15)
    f.haar(dict(pony=54, seite=4, hinten=-40, farbe='#241a17', dicke=.11, wild=.35, reihen=3, stirn=50, scheitel=0)); bart(f, '#3a2c28')
    return f.kleid('male_casualsuit05', ['#43291f', '#2b3140', '#8a8f96'], falten=.02, teilung=anzug_sauber(f)).kleid('toigo_ankle_boots_male', ['#17110f'])

@figur
def vater():       # Mias echter Vater: schmal, rotblond, Vollbart, sanft, Strickpulli
    f = Figur(dict(name='Mias Vater', makro=dict(gender=1, age=.55, muscle=.4, weight=.36, height=.58), form={**GROSS, 'head/head-oval': .8, 'nose/nose-scale-vert-incr': .4, 'nose/nose-point-up': .3, 'lr:ears/ear-wing-incr': .5}, farben=dict(haut='#efcfb8', lippe='#b56a60', wange='#dc9480', ringstark=.7, ring='#96666e')))
    sommersprossen(f); f.striche_gesicht(falten=1, ringe=2, stirn=1, brauen=.065, braue='#8a4a22', form='angst').augen(rp=.12, ri=.36, iris='#4f86b0').mund()
    f.haar(dict(pony=22, seite=-10, hinten=-40, farbe='#b5622c', wild=1.3, dicke=.13, breite=18)); f.kleid('toigo_wool_pants', ['#3a4458']).kleid('shoes05', ['#cfc8ba', '#7a7f88'])
    return f.kleid('toigo_fisherman_sweater', ['#5f8fb0'], lift=.12, falten=.05)

@figur
def beamtin():     # Kommissarin: dunkle Haut, kurzes schwarzes Haar, dunkelblauer Anzug, Marke
    f = Figur(dict(name='Kommissarin', makro=dict(gender=0, age=.56, muscle=.55, weight=.42, height=.68, african=.8), form={**GROSS, 'head/head-square': .4, 'lr:cheek/cheek-bones-incr': .9, 'chin/chin-width-incr': .3, 'mouth/mouth-upperlip-volume-incr': .5}, strecken=dict(Neck=1.15), farben=dict(haut='#8a5c44', lippe='#8a3f3c', wange='#9c6048', ringstark=.35, ring='#5a3530')))
    f.striche_gesicht(ringe=1, wimpern=3, brauen=.06, braue='#120d0e').augen(weiss='#f4efe6', rp=.12, ri=.37, iris='#4a2a18').mund(zahn='#f4efe2')
    f.haar(dict(pony=30, seite=-4, hinten=-32, farbe='#17131a', wild=.5, dicke=.10, scheitel=24, breite=16)); f.kleid('toigo_female_suit_2', ['#27324e', '#e8ecf0']).kleid('toigo_ankle_boots_female', ['#121014'])
    p = f.g('Spine2'); P = np.vstack([t.V for t in f.teile['kleidung']]); x, y = .52, p[1] + .10; q = P[np.hypot(P[:, 0] - x, P[:, 1] - y) < .25]; z = q[:, 2].max()
    f.an('Spine2', dreh([(0, .05), (.15, .05), (.17, 0)], 8, p=[x, y, z - .01], farbe='#e0b84a', rot=rotx(84)), name='marke'); return f

if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for q in ex.map(alle.bau, sys.argv[1:] or list(alle.F)): print(*q, 'KB')
