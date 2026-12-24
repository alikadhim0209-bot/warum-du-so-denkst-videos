"""Figuren fuer "Der Schluesseldienst". Aufruf: MH_DATA=<ordner> python3 schluesseldienst.py   (nutzt alle.py als Baukasten)"""
import alle; from alle import *
F.clear()

def stoppeln(f):
    """kurze graue Stoppeln nur dort, wo die Haut fest am Kopf haengt und nach vorn zeigt: am Hals oder ums Kinn herum wuerden sie sich beim Kopfdrehen in die Laenge ziehen"""
    from figur import anheften
    V = base()[0]; rng = np.random.default_rng(11); kopf = f.kn.index('mixamorig:Head')
    for i in range(900):
        x = rng.uniform(-.50, .50); y = rng.uniform(6.10, 6.86)
        if abs(x) < .30 and (6.44 < y < 6.72 or y > 6.83) or abs(x) > .30 and (y < 6.12 + (abs(x) - .30)*1.4 or (y > 6.62 and abs(x) < .44)): continue
        P = [(x, y), (x*1.005, y - .025), (x*1.01, y - .050)]; I, B = anheften(P); Q = (V[I]*B[..., None]).sum(1); w = (f.W[I][:, :, kopf]*B).sum(1)
        if w.min() < .97 or np.linalg.norm(Q[2] - Q[0]) > .085 or np.linalg.norm(Q[1] - Q[0]) > .045: continue
        f.st.strich(P, .017, ['#5e5953', '#7d776f', '#8f8a82'][i % 3], 4, 'ende')

@figur
def untermieter():   # der Mann vor der Tuer: schlank, sehr blass, freundlich, dunkle Augenringe, blonder Seitenscheitel, petrolfarbener Pullover, Hausschuhe
    f = Figur(dict(name='Der Mann', makro=dict(gender=1, age=.52, muscle=.40, weight=.30, height=.64), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.55, 'head/head-oval': .9, 'head/head-fat-decr': .5, 'nose/nose-scale-vert-incr': .5, 'nose/nose-point-up': .3, 'nose/nose-scale-horiz-decr': .4, 'lr:cheek/cheek-bones-incr': .9, 'lr:cheek/cheek-volume-decr': .6, 'chin/chin-prominent-incr': .4, 'mouth/mouth-scale-horiz-incr': .9}, strecken=dict(Neck=1.18), farben=dict(haut='#e3d6cc', lippe='#a8706e', wange='#d5b0a6', ringstark=.95, ring='#6d5a72'), mimikstaerke=dict(grinsen=1.3)))
    f.striche_gesicht(ringe=2, brauen=.060, braue='#7a5d38', falten=1).augen(rp=.10, ri=.34, iris='#8fa9a4').mund(zahn='#ece4d0', gross=1.1)
    f.haar(dict(stirn=46, pony=34, seite=-8, hinten=-34, dicke=.12, farbe='#a98850', reihen=2, breite=14, wild=.4, scheitel=26))
    f.kleid('toigo_wool_pants', ['#4b4f5c']); h = f.teile['kleidung'][-1]; y = f.g('Hips')[1]; h.V = h.V - h.N*[1, 0, 1]*(.24*np.clip((h.V[:, 1] - y + .15)/.35, 0, 1))[:, None]   # Bund enger, damit er nicht durch den Pullover sticht
    return f.kleid('toigo_flats', ['#8c4a3c']).kleid('toigo_fisherman_sweater', ['#2a6670'], lift=.10, falten=.05)

@figur
def schlosser():     # Monteur: breit, um die 60, graue Bartstoppeln, runde Brille, rote Arbeitsjacke, dunkelblaue Schirmmuetze
    f = Figur(dict(name='Der Monteur', makro=dict(gender=1, age=.76, muscle=.62, weight=.76, height=.50), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.45, 'head/head-round': .7, 'head/head-square': .4, 'nose/nose-volume-incr': 1.0, 'nose/nose-width2-incr': .8, 'lr:cheek/cheek-volume-incr': .5, 'lr:ears/ear-scale-incr': .5}, farben=dict(haut='#d9a98c', lippe='#a5645a', wange='#cc7a64', ringstark=.4, ring='#8a5a54')))
    f.striche_gesicht(falten=2, ringe=2, stirn=2, brauen=.095, braue='#b9b3a8').augen(rp=.12, ri=.35, iris='#5b4630').mund(zahn='#e6dcc0')
    f.haar(dict(stirn=52, pony=46, seite=-14, hinten=-34, dicke=.08, farbe='#c9c4ba', reihen=2, breite=12, wild=.9)); stoppeln(f); brille(f, '#2b2624')
    f.kleid('male_worksuit01', ['#a8402c', '#c9c2b0', '#8b7a52'], 3, falten=.03).kleid('shoes03', ['#1d1815'])
    hut(f, [(1.05, -.14), (1.08, .10), (1.10, .30), (1.00, .48), (.60, .60), (0, .63)], ['#1f3150', '#253b60', '#253b60', '#253b60', '#253b60'], e=26); schirm(f, '#17233a'); return f

@figur
def anna():          # die Bewohnerin: Mitte 30, dunkles Haar mit Dutt, fliederfarbener Schlafanzug
    f = Figur(dict(name='Anna', makro=dict(gender=0, age=.52, muscle=.4, weight=.44, height=.52), form={**GROSS, 'head/head-oval': .6, 'head/head-square': .2, 'nose/nose-scale-vert-incr': .3, 'nose/nose-hump-incr': .3, 'chin/chin-prominent-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .5, 'lr:cheek/cheek-bones-incr': .5}, strecken=dict(Neck=1.15), farben=dict(haut='#dbb092', lippe='#b05a58', wange='#cf8a74', ringstark=.45, ring='#8d6470')))
    f.striche_gesicht(ringe=1, wimpern=3, form='angst', brauen=.062, braue='#2c1c18').augen(rp=.12, ri=.40, iris='#5a3a22').mund(zahn='#f4eee0')
    f.haar(dict(pony=30, seite=-6, hinten=-34, farbe='#3a2320', breite=16, wild=.8, dicke=.12, scheitel=14)); dutt(f, '#3a2320')
    return f.kleid('toigo_female_suit_2', ['#a58fc9', '#e9e2f2']).kleid('toigo_flats', ['#e8e2ee'])

if __name__ == '__main__':
    for n in sys.argv[1:] or list(F): print(*bau(n), 'KB')
