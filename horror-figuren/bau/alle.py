"""Die 20 Figuren. Aufruf: python3 alle.py [name ...]"""
import sys, os
from figur import *
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/')
GROSS = {'lr:eyes/eye-scale-incr': 1.75, 'lr:eyes/eye-height2-incr': .75}       # grosse, offene Augen = Grundzug der Reihe
F = {}
def figur(fn): F[fn.__name__] = fn; return fn

@figur
def krause():      # 1 Der Nachbar
    f = Figur(dict(name='Herr Krause', makro=dict(gender=1, age=.78, muscle=.35, weight=.62), form={**GROSS, 'mouth/mouth-scale-horiz-incr': 1., 'chin/chin-width-incr': .6, 'nose/nose-hump-incr': .6}, farben=dict(haut='#d8c4b0', ringstark=.7), mimikstaerke=dict(grinsen=1.25)))
    f.striche_gesicht(falten=3, stirn=3, ringe=3, brauen=.06, braue='#5b5552').augen(rp=.12, ri=.36, iris='#5d6b70').mund(zahn='#ded2a8', gross=1.25)
    f.haar(dict(stirn=62, pony=60, seite=2, hinten=-30, dicke=.07, farbe='#6f6862', reihen=2, luecke=50))
    return f.kleid('male_casualsuit05', ['#4a3b33', '#5d5b52', '#7e2f2c', '#8a8570'], falten=.03, teile=True, mu={2: ['karo', '#c9b48a', 3.2]}).kleid('shoes01', ['#2c1d17', '#6a6256'])

@figur
def ilse():        # 2 Nachtschwester
    f = Figur(dict(name='Schwester Ilse', makro=dict(gender=0, age=.56, muscle=.4, weight=.36, height=.6), form={**GROSS, 'head/head-oval': .8, 'neck/neck-scale-vert-incr': .6}, farben=dict(haut='#dcd8d2', lippe='#7d2b33', ring='#5b4a5e', ringstark=.8)))
    f.striche_gesicht(form='duenn', brauen=.03, wimpern=3, ringe=2).augen(rp=.09, ri=.30, iris='#8fa0a6').mund()
    f.haar(dict(pony=26, seite=-22, hinten=-44, farbe='#1d191d', breite=20, dicke=.13, wild=.4, scheitel=20))
    f.kleid('joepal_crude_t-shirt_female', ['#cfd3d2'], lift=.05).kleid('toigo_mj_cloth_shoes', ['#c9c9c4']); rock(f, 5.6, .28, '#cfd3d2', saum=lambda P, c: c)
    strumpf(f, '#c4bfb8', 'UpLeg')
    # Schuerze mit Flecken
    
    f.huelle(lambda V: (abs(V[:, 0]) < 1.15) & (V[:, 2] > .1) & (V[:, 1] < f.g('Spine2')[1] + 1.2) & (V[:, 1] > f.g('Hips')[1] - .3) & region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', ab=.6), .30, '#f1efe8', glatt=8, weg=False, mu=['blut', '#74141a', 1.15])
    return hut(f, [(.92, .02), (.96, .12), (1.02, .58), (.78, .70), (0, .66)], ['#e8e8e2', '#e8e8e2', '#e8e8e2', '#d8d8d4'], e=38, neig=-10)

@figur
def rolf():        # 3 Hausmeister
    f = Figur(dict(name='Hausmeister Rolf', makro=dict(gender=1, age=.66, muscle=.7, weight=.85, height=.6), form={**GROSS, 'head/head-square': .9, 'neck/neck-double-incr': .8, 'nose/nose-scale-horiz-incr': .7} if os.path.exists(D + '/targets/nose/nose-scale-horiz-incr.target.gz') else {**GROSS, 'head/head-square': .9, 'neck/neck-double-incr': .8}, kopf=1.06, farben=dict(haut='#c9ad95', ringstark=.75)))
    f.striche_gesicht(form='boese', brauen=.085, braue='#2a211e', falten=3, ringe=2, stirn=2).augen(rp=.13, ri=.34, iris='#3b3a30').mund(zahn='#b8a878')
    f.haar(dict(stirn=52, pony=46, seite=0, hinten=-32, dicke=.05, farbe='#2b2422', reihen=2, breite=12)); bart(f, '#3a302c')
    f.kleid('male_worksuit01', ['#2f4350', '#777a73', '#8b7a52'], 3, falten=.03).kleid('shoes03', ['#1d1815'])
    p = f.g('RightHand') + [-.05, -.75, .30]; f.an('RightHand', dreh([(0, 0), (.16, 0), (.16, 1.3), (.26, 1.5), (.26, 1.75), (0, 1.75)], p=p, farbe='#8d1f1b', rot=rotx(80)))
    f.an('RightHand', dreh([(0, 1.76), (.22, 1.76)], p=p, farbe='#fff3c8', rot=rotx(80)), art='licht', name='licht'); return f

@figur
def mia():         # 4 Maedchen im Regenmantel
    f = Figur(dict(name='Mia', makro=dict(gender=.2, age=.24, muscle=.4, weight=.5), form={'lr:eyes/eye-scale-incr': 1.1, 'lr:eyes/eye-height2-incr': .4}, kopf=1.10, farben=dict(haut='#d5cfca', lippe='#8d6a70', ring='#4b3f55', ringstark=.9)))
    f.striche_gesicht(brauen=.035, form='duenn', ringe=1, lid=.034, nase=0).augen(weiss='#0b090d', iris='#0b090d', pupille='#0b090d', rand='#0b090d').mund(gross=.9)
    f.haar(dict(pony=7, seite=-30, hinten=-48, langvorn=2.4, lang=1.2, farbe='#231a18', breite=18, wild=1.2, scheitel=0))
    f.kleid('toigo_wool_pants', ['#23252e'], ueber=2.6); mantel(f, '#d9a51f', .20, 3.6, .34); kapuze(f, '#d9a51f', '#a87a12')
    return f.kleid('scailman_semitransparent_water_boots', ['#8a1d1d'], lift=.10)

@figur
def tankwart():    # 5
    f = Figur(dict(name='Der Tankwart', makro=dict(gender=1, age=.52, muscle=.45, weight=.3, height=.72), form={'lr:eyes/eye-scale-incr': 1.0, 'eyes/l-eye-scale-incr': 1.1, 'eyes/l-eye-height2-incr': 1.2, 'head/head-rectangular': .8, 'chin/chin-height-incr': .7, 'mouth/mouth-scale-horiz-incr': .8}, farben=dict(haut='#cdb99c', ringstark=.8)))
    f.striche_gesicht(falten=2, ringe=3, brauen=.05).augen(rp=.11, ri=.34, iris='#6d7a4a').mund(zahn='#d9cc9c', gross=1.2)
    f.haar(dict(pony=20, seite=-8, hinten=-42, farbe='#4a3524', wild=1.3, dicke=.09)).kleid('namuhekam_male_polo_shirt', ['#9c2620', '#d9cfa8'], 2, lift=.05).kleid('cortu_cargo_pants', ['#2a2c33'], lift=-.02).kleid('shoes03', ['#17151a'])
    hut(f, [(1.04, -.12), (1.09, .08), (1.10, .24), (.96, .52), (0, .64)], ['#9c2620', '#e4dcc0', '#9c2620'], e=26); return schirm(f, '#7b1b17')

@figur
def gesichtslos(): # 6 Frau ohne Gesicht
    f = Figur(dict(name='Die Frau ohne Gesicht', makro=dict(gender=0, age=.5, muscle=.4, weight=.35, height=.65), form={'head/head-oval': .8}, farben=dict(haut='#d9cfc6', ringstark=0, lippe='#d9cfc6', mund='#d9cfc6')))
    glattgesicht(f); f.haar(dict(pony=30, seite=-40, hinten=-46, langvorn=4.6, lang=5.4, farbe='#15131a', breite=15, wild=.7, scheitel=0, bausch=.6))
    f.kleid('toigo_wool_pants', ['#1d1c22']); mantel(f, '#7c2a2f', .16, 4.2, .25); return f.kleid('toigo_ankle_boots_female', ['#121014'])

@figur
def schaffner():   # 7
    f = Figur(dict(name='Der Schaffner', makro=dict(gender=1, age=.7, muscle=.3, weight=.12, height=.95), form={**GROSS, 'head/head-fat-decr': 1., 'cheek/l-cheek-volume-decr': 1.2, 'cheek/r-cheek-volume-decr': 1.2, 'chin/chin-height-incr': .8, 'nose/nose-hump-incr': 1.}, strecken=dict(Neck=1.35, ForeArm=1.18, Leg=1.08), farben=dict(haut='#c4c0b2', ringstark=.95, ring='#4d4656')))
    f.striche_gesicht(falten=3, ringe=3, brauen=.045, stirn=1, braue='#3d3a3c').augen(rp=.10, ri=.28, iris='#c7b46a').mund(zahn='#c9bf98')
    f.haar(dict(pony=30, seite=-6, hinten=-40, farbe='#4d4a4d', dicke=.06, reihen=2, stirn=44)).kleid('toigo_male_double-breasted_suit', ['#1f2b45', '#d8d4c4', '#b08d3a'], 3).kleid('shoes03', ['#121014'])
    hut(f, [(1.03, -.14), (1.05, .12), (1.24, .40), (1.20, .55), (0, .62)], ['#a5832f', '#1f2b45', '#1a243b', '#1f2b45'], e=28); schirm(f, '#0c0b0f')
    return knoepfe(f, '#caa24a')

@figur
def braut():       # 8
    f = Figur(dict(name='Die Braut', makro=dict(gender=0, age=.5, muscle=.35, weight=.22, height=.6), form={**GROSS, 'head/head-fat-decr': .8}, farben=dict(haut='#c9ccca', lippe='#40262c', ring='#2e2632', ringstark=1.)))
    f.striche_gesicht(form='angst', brauen=.035, ringe=2, wimpern=4, krank=1); traenen(f); f.augen(weiss='#e4e2da', rp=.08, ri=.26, iris='#9aa3a8').mund(zahn='#cfc8b4')
    f.haar(dict(pony=30, seite=-30, hinten=-46, langvorn=3.4, lang=3.8, farbe='#2a2220', breite=16, wild=1.5, bausch=.7))
    f.kleid('toigo_ballet_flats', ['#bcb6a8']); dreck = lambda P, c: c*(1 - .45*np.clip(1.2 - (P[:, 1:2] - P[:, 1].min())/2.2, 0, 1))
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.6), .05, '#ddd8ca', falten=.02, mu=['spitze', '#b9b19c', 3.]); rock(f, .55, .75, '#ddd8ca', falten=1, mu=['schmutz', '#3b3026', 1.9])
    return schleier(f)

@figur
def pippo():       # 9 Clown
    f = Figur(dict(name='Pippo', makro=dict(gender=1, age=.6, muscle=.4, weight=.7), form={**GROSS, 'mouth/mouth-scale-horiz-incr': 1.4, 'cheek/l-cheek-volume-incr': .6, 'cheek/r-cheek-volume-incr': .6}, farben=dict(haut='#e6e2da', lippe='#a3141b', ring='#26343d', ringstark=.35), mimikstaerke=dict(grinsen=1.35)))
    S = f.st
    for sx in (1, -1): S.flaeche([(sx*.31, 7.86), (sx*.38, 7.52), (sx*.35, 7.40), (sx*.27, 7.40), (sx*.24, 7.52)], '#1f5f74'); S.flaeche([(sx*.31, 6.88), (sx*.36, 7.08), (sx*.34, 7.16), (sx*.28, 7.16), (sx*.26, 7.08)], '#1f5f74')
    f.striche_gesicht(falten=2, brauen=0, ringe=1, mund=.02).augen(rp=.10, ri=.34, iris='#c9a227', adern=True).mund(zahn='#d8c98c', gross=1.3)
    for sx in (1, -1): S.strich([(sx*.27, 6.60), (sx*.42, 6.70), (sx*.55, 6.90)], .085, '#a3141b', 14, 'ende')
    n = f.V[target('nose/nose-base-up')[:, 1].argmax()]; n = f.V[np.argmax(np.where(f.W0[:, f.names.index('mixamorig:Head')] > .9, f.V[:, 2], -9))]
    f.an('Head', dreh([(.17*np.sin(a), -.17*np.cos(a)) for a in np.linspace(0, np.pi, 9)], p=n + [0, 0, .02], farbe='#b5161d'), name='nase')
    f.haar(dict(stirn=60, pony=60, seite=-4, hinten=-20, dicke=.5, farbe='#b4481c', reihen=3, luecke=48, wild=2.6, breite=20))
    h = lambda C: C[:, 0] > 0; o = lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', ab=.55) | (region(f, 'Hips', 'Spine', ab=.5) & (V[:, 1] > f.g('Hips')[1] - .1)); u = lambda V: region(f, 'Leg', 'UpLeg', 'Hips', ab=.45)
    f.huelle(lambda V: o(V) & (V[:, 0] > -.30), .34, '#8a2030', falten=.05, mu=['punkte', '#e4d6ab', 1.1]).huelle(lambda V: o(V) & (V[:, 0] < .30), .30, '#d9c99c', falten=.05, mu=['streifen', '#1f5f74', 2.4])
    f.huelle(lambda V: u(V) & (V[:, 0] > -.30), .27, '#d9c99c', falten=.07, mu=['streifen', '#1f5f74', 2.4]).huelle(lambda V: u(V) & (V[:, 0] < .30), .24, '#8a2030', falten=.07, mu=['punkte', '#e4d6ab', 1.1])
    f.kleid('shoes01', ['#8a2030', '#d9c99c'], lift=.17); return krause_kragen(f, '#e9e4d6')

@figur
def hedwig():      # 10 Oma
    f = Figur(dict(name='Oma Hedwig', makro=dict(gender=0, age=.97, muscle=.3, weight=.55, height=.3), form={'lr:eyes/eye-scale-incr': 1.1, 'nose/nose-hump-incr': .5}, kopf=1.18, farben=dict(haut='#d3bfae', ringstark=.7)))
    f.striche_gesicht(falten=3, stirn=4, ringe=3, brauen=.03, braue='#a49c94').augen(rp=.12, ri=.36, iris='#7e93a0').mund(zahn='#d6cba6', gross=1.1)
    f.haar(dict(pony=40, seite=-6, hinten=-34, farbe='#a7a19b', dicke=.13, wild=.5, reihen=2, stirn=44)); dutt(f, '#a7a19b')
    f.kleid('toigo_round_glasses_leopard', ['#c9b25a', '#c9b25a'], 1, weg=False, nur=None, name2='brille', kante=1.) if 0 else brille(f, '#2a2220')
    f.kleid('toigo_fisherman_sweater', ['#6b5470'], lift=.17).kleid('toigo_mj_cloth_shoes', ['#3a2a2a']); rock(f, 2.2, .22, '#3d3a44', falten=.5, mu=['karo', '#5d5466', 2.2])
    return strumpf(f, '#8c7a6c')

@figur
def ertrunkener(): # 11
    f = Figur(dict(name='Der Ertrunkene', makro=dict(gender=1, age=.6, muscle=.4, weight=.55), form={**GROSS, 'head/head-fat-incr': .5, 'mouth/mouth-lowerlip-volume-incr': .8}, farben=dict(haut='#8fa39b', lippe='#4c5a63', ring='#33424d', ringstark=1., mund='#0d1512')))
    f.striche_gesicht(falten=2, ringe=3, krank=1, brauen=.045).augen(weiss='#d5dcd4', iris='#b9c6bf', pupille='#94a49d', rand='#8b9b94', ri=.42, rp=.18, adern=False).mund(zahn='#9aa17c')
    f.haar(dict(pony=1, seite=-26, hinten=-46, langvorn=1.3, lang=1.5, farbe='#1c2624', breite=13, wild=1.9, dicke=.06, bausch=.1))
    return f.kleid('toigo_fisherman_sweater', ['#33454a'], falten=.05, lift=.04).kleid('toigo_wool_pants', ['#1f2a2c'], falten=.03, ueber=3.2).kleid('scailman_semitransparent_water_boots', ['#2f4a35'], lift=.14)

@figur
def jaeger():      # 12 Der Lange
    f = Figur(dict(name='Der lange Jäger', makro=dict(gender=1, age=.72, muscle=.3, weight=.08, height=1.), form={**GROSS, 'head/head-fat-decr': 1., 'mouth/mouth-scale-horiz-incr': 1.4, 'head/head-scale-vert-incr': .8}, kopf=1.02, strecken=dict(Neck=2.7, Arm=1.35, ForeArm=1.6, UpLeg=1.18, Leg=1.32, Hand=1.2), farben=dict(haut='#b9b3a0', ringstark=1., ring='#38313a'), mimikstaerke=dict(grinsen=1.3)))
    f.striche_gesicht(falten=3, ringe=3, stirn=2, brauen=.04).augen(rp=.07, ri=.22, iris='#d9d2bb').mund(zahn='#cbbf92', gross=1.35)
    f.haar(dict(pony=12, seite=-24, hinten=-46, langvorn=.6, lang=.9, farbe='#3a3732', wild=1.7, dicke=.06, breite=13)); f.kleid('toigo_wool_pants', ['#23261f']).kleid('shoes03', ['#1a1613']); mantel(f, '#36402f', .16, 7.0, .22)
    return hut(f, [(1.55, .02), (1.5, .08), (1.03, .06), (1.05, .2), (1.02, .42), (.86, 1.05), (0, .95)], ['#2a3126', '#2a3126', '#2a3126', '#14110f', '#2f372a', '#2f372a'], e=30, neig=-4)

@figur
def klara():       # 13 Puppe
    f = Figur(dict(name='Klara', makro=dict(gender=.1, age=.21, muscle=.4, weight=.5), form={'lr:eyes/eye-scale-incr': 1.5, 'lr:eyes/eye-height2-incr': .7}, kopf=1.22, farben=dict(haut='#eee4d8', lippe='#b3202a', ringstark=.15, wange='#d9807a')))
    f.striche_gesicht(form='duenn', brauen=.03, ringe=0, wimpern=5, nase=0, unter=.012).augen(rp=.16, ri=.52, iris='#4f7fa3').mund()
    for P, d in [([(.62, 7.95), (.50, 7.80), (.54, 7.66), (.42, 7.52), (.45, 7.42)], .02), ([(.50, 7.80), (.36, 7.82), (.28, 7.76)], .014), ([(.45, 7.10), (.50, 6.95), (.43, 6.84), (.48, 6.70)], .018), ([(.50, 6.95), (.60, 6.93), (.66, 6.86)], .013)]: f.st.strich(P, d, '#1a1214', 22, 'ende')
    f.st.flaeche([(.50, 7.80), (.58, 7.74), (.54, 7.66), (.48, 7.70)], '#120c0e'); f.haar(dict(pony=15, seite=-20, hinten=-44, langvorn=2.6, lang=2.8, farbe='#b98a45', breite=19, wild=.5, bausch=.8, dicke=.14))
    f.kleid('toigo_mj_cloth_shoes', ['#1b1519']); strumpf(f, '#e6dfd2')
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.6), .08, '#5d2233', falten=.02); rock(f, 2.6, .75, '#5d2233', falten=1., saum=lambda P, c: np.where(P[:, 1:2] < P[:, 1].min() + .35, hexc('#e6dfd2'), c))
    krause_kragen(f, '#e6dfd2', .55); return schleife(f, '#8e2436')

@figur
def vogt():        # 14 Chirurg
    f = Figur(dict(name='Dr. Vogt', makro=dict(gender=1, age=.6, muscle=.45, weight=.35, height=.7), form={**GROSS}, farben=dict(haut='#cfc0ae', ringstark=.9)))
    f.striche_gesicht(falten=2, ringe=3, stirn=2, brauen=.055, form='boese', mund=0).augen(rp=.09, ri=.30, iris='#7fb0b5')
    f.kleid('toigo_wool_pants', ['#4f8076'], lift=.03).kleid('shoes03', ['#d6d6cf']); mantel(f, '#5b8f84', .14, 4.4, .15, mu=['blut', '#7d1518', 1.0]); maske(f, '#dbe7e2')
    hut(f, [(1.05, -.22), (1.08, .0), (1.06, .22), (.86, .42), (.45, .54), (0, .57)], ['#4f8076'], e=32); f.huelle(lambda V: region(f, *[x for x in ('Hand', 'Index1', 'Index2', 'Index3', 'Middle1', 'Middle2', 'Middle3', 'Ring1', 'Ring2', 'Ring3', 'Pinky1', 'Pinky2', 'Pinky3', 'Thumb1', 'Thumb2', 'Thumb3')], ab=.4), .015, '#d9d3bd', glatt=0, name='handschuh')
    K = f.kf; f.an('Head', dreh([(0, 0), (.30, 0), (.34, .12), (.34, .2)], p=K.p(0, np.radians(42), .16), farbe='#9aa0a4', rot=rotx(80)), name='lampe'); f.an('Head', dreh([(0, .13), (.27, .13)], p=K.p(0, np.radians(42), .16), farbe='#eafcff', rot=rotx(80)), art='licht', name='licht')
    p = f.g('RightHandIndex1') + [0, -.2, .15]; f.an('RightHand', quader(.06, .06, 1.1, p + [0, 0, .3], '#a8adb0'), name='skalpell'); return f.an('RightHand', quader(.02, .16, .55, p + [0, -.03, 1.05], '#e2e6e8'), name='skalpell') and f

@figur
def page():        # 15 Hotelpage
    f = Figur(dict(name='Der Page', makro=dict(gender=.8, age=.45, muscle=.35, weight=.28, height=.45), form={**GROSS, 'mouth/mouth-scale-horiz-incr': 1.5, 'head/head-round': .5}, farben=dict(haut='#e2d2c0', wange='#c98074', ringstark=.4), mimikstaerke=dict(grinsen=1.5)))
    f.striche_gesicht(jung=1, falten=1, ringe=1, brauen=.045, form='duenn').augen(rp=.10, ri=.33, iris='#3d2a20').mund(zahn='#f2ecd8', gross=1.45)
    f.haar(dict(pony=27, seite=-10, hinten=-42, farbe='#20160f', wild=.2, dicke=.08, scheitel=-30)).kleid('toigo_suit_with_dinner_jacket', ['#1a171b', '#8a1c22'], 2).kleid('shoes03', ['#121014']); knoepfe(f, '#d0a848', 4, .33)
    return hut(f, [(.80, .10), (.80, .22), (.80, .72), (.76, .80), (0, .80)], ['#d0a848', '#8a1c22', '#d0a848', '#8a1c22'], e=46, neig=-6)

@figur
def jonas():       # 16 Teenager
    f = Figur(dict(name='Jonas', makro=dict(gender=.95, age=.42, muscle=.4, weight=.35), form={**GROSS}, farben=dict(haut='#e0ccb8', ringstark=.55)))
    f.striche_gesicht(jung=1, form='angst', ringe=1, brauen=.05); schweiss(f); f.augen(rp=.13, ri=.38, iris='#4c3a2a').mund()
    f.haar(dict(pony=4, seite=-14, hinten=-44, farbe='#3b2519', wild=1.5, dicke=.13, breite=18)); f.kleid('toigo_wool_pants', ['#2b3245']).kleid('shoes05', ['#c8c4bb', '#7a7f88'])
    f.kleid('toigo_fisherman_sweater', ['#5a4a80'], lift=.10, falten=.05); return kapuze(f, '#5a4a80', '#43366a', unten=True)

@figur
def lehmann():     # 17 Lehrerin
    f = Figur(dict(name='Frau Lehmann', makro=dict(gender=0, age=.68, muscle=.35, weight=.28, height=.75), form={**GROSS, 'head/head-rectangular': .6, 'nose/nose-hump-incr': .8}, strecken=dict(Neck=1.3), farben=dict(haut='#d2c3b4', lippe='#6d3038', ringstark=.7)))
    f.striche_gesicht(falten=2, ringe=2, form='boese', brauen=.035).augen(rp=.10, ri=.32, iris='#5f6f58').mund()
    f.haar(dict(pony=42, seite=-4, hinten=-36, farbe='#3a2f2c', wild=.25, dicke=.10, reihen=2, stirn=44)); dutt(f, '#3a2f2c', .85, 58); brille(f, '#17141a', eckig=True)
    f.kleid('female_elegantsuit01', ['#55614a', '#2c2a30', '#c9c0a6'], falten=.02, teile=True, mu={0: ['streifen', '#465039', 5.]}).kleid('toigo_ankle_boots_female', ['#1a1518'])
    for i in range(6): x = -.22 + .088*i; f.st.strich([(x, 6.70), (x + .015, 6.62), (x - .01, 6.53)], .014, '#1a0d10', 8, 'voll', heben=.03)
    strumpf(f, '#4a3d42', 'UpLeg')
    p = f.g('RightHandIndex1') + [0, -.15, .2]; f.an('RightHand', quader(.05, .32, 4.2, p + [0, 0, 1.2], '#b48a4e'), name='lineal'); return f

@figur
def sackmann():    # 18 Vogelscheuche
    f = Figur(dict(name='Der Sackmann', makro=dict(gender=1, age=.6, muscle=.5, weight=.4, height=.85), form={}, strecken=dict(ForeArm=1.25), farben=dict(haut='#7f6a4c', ringstark=0)))
    f.kleid('male_casualsuit03', ['#5b2b22', '#3a4652', '#6d4a38'], falten=.05, lift=.05, teile=True, mu={0: ['karo', '#1d1614', 2.2]}).kleid('shoes03', ['#241b15']); sack(f); stroh(f)
    return hut(f, [(2.0, -.12), (1.95, -.04), (1.28, .02), (1.29, .18), (1.24, .34), (1.0, .82), (0, .72)], ['#4a3a25', '#4a3a25', '#4a3a25', '#241810', '#5a4730', '#5a4730'], e=36, neig=4)

@figur
def schlafwandler(): # 19
    f = Figur(dict(name='Der Schlafwandler', makro=dict(gender=1, age=.58, muscle=.35, weight=.45), form={**GROSS, 'head/head-oval': .5}, farben=dict(haut='#d6cbbd', ringstark=1., ring='#4a3f55', lippe='#8e7168')))
    f.striche_gesicht(falten=2, ringe=3, brauen=.055).augen(weiss='#ece7dd', iris='#ece7dd', pupille='#ece7dd', rand='#ece7dd', adern=True, glanz=False).mund()
    f.haar(dict(pony=22, seite=-6, hinten=-40, farbe='#54412f', wild=2.8, dicke=.17, breite=19))
    f.huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Hips', ab=.6), .13, '#6f89a6', falten=.05, glatt=4, mu=['streifen', '#c3cedb', 3.4])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.5), .18, '#6f89a6', falten=.05, glatt=4, mu=['streifen', '#c3cedb', 3.4]); rock(f, f.g('Hips')[1] - f.V[:, 1].min() - 1.0, .04, '#6f89a6', mu=['streifen', '#c3cedb', 3.4]); f.teile['kleidung'][-1].V += f.teile['kleidung'][-1].N*[1, 0, 1]*.16; kragenring(f, '#6f89a6', .2, 24, .66, .78); return knoepfe(f, '#e9e4d6', 4, .5, einreihig=True)

@figur
def nadine():      # 20 Kassiererin
    f = Figur(dict(name='Nadine', makro=dict(gender=0, age=.5, muscle=.4, weight=.45), form={**GROSS, 'mouth/mouth-scale-horiz-incr': .8, 'head/head-round': .4}, strecken=dict(Neck=1.4), farben=dict(haut='#e2cfbe', lippe='#b5535c', wange='#d79a8f', ringstark=.45), mimikstaerke=dict(grinsen=1.2)))
    f.striche_gesicht(ringe=1, wimpern=4, form='duenn', brauen=.035).augen(rp=.11, ri=.36, iris='#3f7a6b').mund(zahn='#f4efe2', gross=1.2)
    f.haar(dict(pony=11, seite=-14, hinten=-30, langvorn=1., farbe='#b78946', breite=17, wild=.7, dicke=.11)); zopf(f, '#b78946')
    f.kleid('toigo_basic_tucked_t-shirt', ['#d9d4c6'], lift=.03).kleid('toigo_wool_pants', ['#2a2b33']).kleid('shoes05', ['#d6d2c8', '#9aa0a8'])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'UpLeg', ab=.8) & (V[:, 2] > -.15) & (V[:, 1] > f.g('Hips')[1] - .55) & (V[:, 1] < f.g('Spine2')[1] + .75) & (abs(V[:, 0]) < np.where(V[:, 1] > f.g('Spine1')[1] + .3, .95, 1.55)), .36, '#2d6e62', falten=.02, glatt=8, weg=False); p = f.g('Spine2') + [.55, .25, 0]; z = f.V[np.argmin(np.linalg.norm(f.V[:, :2] - p[:2], axis=1) - f.V[:, 2]*.6)][2]
    return f.an('Spine2', quader(.62, .26, .04, [p[0], p[1], z + .42], '#f1ead8', rotx(-14)), name='schild') and f

@figur
def wache():       # Film: Beamter in der Leitstelle – aelter, rundlich, Glatze, grauer Schnauzer
    f = Figur(dict(name='Herr Brandt', makro=dict(gender=1, age=.68, muscle=.42, weight=.86, height=.42), form={**GROSS, 'head/head-round': 1.0, 'head/head-fat-incr': .9, 'neck/neck-double-incr': .9, 'nose/nose-volume-incr': .9, 'nose/nose-point-width-incr': .8, 'lr:cheek/cheek-volume-incr': .8, 'lr:eyes/eye-bag-incr': .7, 'lr:ears/ear-scale-incr': .6}, farben=dict(haut='#dfb49a', lippe='#b0705f', wange='#cf7f6c', ringstark=.5, ring='#9a6a62')))
    f.striche_gesicht(falten=1, ringe=2, brauen=.085, braue='#8d8880', stirn=2).augen(rp=.12, ri=.36, iris='#5a7fa8').mund(zahn='#ece6d6')
    halbglatze(f, '#8f8a82'); schnauzer(f, '#9c968c')
    f.kleid('toigo_male_suit_tie_and_jacket', ['#4d5f7c', '#a8433c', '#e8edf2', '#b8503f'], teile=False).kleid('shoes03', ['#121014']); K = f.kf
    B = [K.p(np.radians(a), np.radians(e), .10) for a, e in [(90, 0), (90, 25), (90, 50), (90, 75)]] + [K.p(np.radians(-90), np.radians(e), .10) for e in (75, 50, 25, 0)]
    for p, q in zip(B, B[1:]): c = (p + q)/2; d = q - p; f.an('Head', quader(np.linalg.norm(d) + .04, .07, .16, c, '#16171c', rotz(np.degrees(np.arctan2(d[1], d[0])))), name='headset')
    for sx in (1, -1): f.an('Head', dreh([(0, -.12), (.27, -.12), (.30, 0), (.27, .12), (0, .12)], p=K.p(np.radians(90*sx), 0, .10), farbe='#1d1f26', rot=rotz(90)), name='headset')
    M = kurve([K.p(np.radians(88), np.radians(-4), .16), K.p(np.radians(62), np.radians(-24), .24), K.p(np.radians(30), np.radians(-36), .22)], 8)
    for p, q in zip(M, M[1:]): d = q - p; l = np.linalg.norm(d); x = d/l; z = np.cross(x, [0, 1, 0]); z /= np.linalg.norm(z); f.an('Head', quader(l + .03, .05, .05, (p + q)/2, '#16171c', np.array([x, np.cross(z, x), z]).T), name='headset')
    f.an('Head', quader(.16, .11, .11, M[-1], '#0c0d10'), name='headset'); return f

@figur
def kollegin():    # Film: Kollegin in der Leitstelle – blonde Locken, runde rote Brille
    f = Figur(dict(name='Frau Sommer', makro=dict(gender=0, age=.6, muscle=.4, weight=.68, height=.45), form={**GROSS, 'head/head-round': .7, 'head/head-fat-incr': .4, 'chin/chin-height-decr': .6, 'nose/nose-point-up': .8, 'nose/nose-scale-vert-decr': .6, 'mouth/mouth-scale-horiz-incr': .9, 'lr:cheek/cheek-bones-incr': .7}, farben=dict(haut='#eac3ab', lippe='#c2283a', wange='#e0897c', ringstark=.25)))
    f.striche_gesicht(ringe=1, wimpern=4, brauen=.05, braue='#8a5a2a').augen(rp=.12, ri=.38, iris='#6b4a2c').mund()
    f.haar(dict(pony=30, seite=-22, hinten=-44, langvorn=.55, lang=.5, farbe='#d9a441', wild=3.2, dicke=.26, breite=20, bausch=1.3)); brille(f, '#c22733')
    return f.kleid('toigo_female_suit_2', ['#2f9a8c', '#f1ead8']).kleid('toigo_flats', ['#7a2230'])

@figur
def mara():        # Film: die Entfuehrte – jung, Sommersprossen, rote Haare
    f = Figur(dict(name='Mara', makro=dict(gender=0, age=.40, muscle=.4, weight=.36, height=.5), form={**GROSS, 'head/head-oval': .7, 'nose/nose-point-up': .5, 'nose/nose-scale-horiz-decr': .5, 'chin/chin-width-decr': .5, 'mouth/mouth-lowerlip-volume-incr': .4}, strecken=dict(Neck=1.2), farben=dict(haut='#e8cdb8', lippe='#b8565c', wange='#dc9482', ringstark=.4, ring='#a8707a')))
    sommersprossen(f); f.striche_gesicht(jung=1, ringe=1, wimpern=4, form='angst', brauen=.058, braue='#5a2a1c'); schminke(f); f.augen(rp=.12, ri=.40, iris='#4f8a4c').mund()
    f.haar(dict(pony=16, seite=-26, hinten=-46, langvorn=1.8, lang=1.2, farbe='#8c3a20', breite=17, wild=1.4, dicke=.12, scheitel=-18))
    return f.kleid('toigo_wool_pants', ['#33415a']).kleid('shoes05', ['#d6d2c8', '#9aa0a8']).kleid('toigo_fisherman_sweater', ['#d39a3c'], lift=.12, falten=.05)

@figur
def entfuehrer():  # Film: gross, hager, lange fettige Haare, krumme Nase, Narbe ueber dem trueben Auge
    f = Figur(dict(name='Der Entführer', makro=dict(gender=1, age=.62, muscle=.6, weight=.22, height=.66), form={**GROSS, 'head/head-rectangular': 1.0, 'head/head-fat-decr': .8, 'head/head-scale-vert-incr': .5, 'nose/nose-hump-incr': 1.3, 'nose/nose-scale-vert-incr': .6, 'nose/nose-point-down': .7, 'nose/nose-trans-in': .25, 'lr:cheek/cheek-volume-decr': 1.2, 'lr:cheek/cheek-bones-incr': 1.2, 'chin/chin-prominent-incr': .8, 'chin/chin-height-incr': .6, 'mouth/mouth-scale-horiz-incr': .7}, strecken=dict(Neck=1.25), farben=dict(haut='#cfc3b2', lippe='#8a6a66', ringstark=1.1, ring='#4a3a4c')))
    f.striche_gesicht(form='boese', falten=2, ringe=2, stirn=1, brauen=.075, braue='#0f0c0e'); narbe(f); f.augen(rp=.10, ri=.28, iris='#8a7a3a').mund(zahn='#c9b56a', gross=1.1); truebes_auge(f)
    f.haar(dict(stirn=62, pony=58, seite=-24, hinten=-44, langvorn=1.0, lang=1.7, dicke=.06, farbe='#121015', reihen=2, breite=11, wild=1.3, luecke=30, scheitel=0)); bart(f, '#1d1a1c')
    return f.kleid('male_casualsuit05', ['#1e1c21', '#262a33', '#5e1a20']).kleid('toigo_ankle_boots_male', ['#0f0e10'])

@figur
def polizist():    # Film: jung, dunkle Haut, weisse Muetze, gelbe Warnweste
    f = Figur(dict(name='Wagen sieben', makro=dict(gender=1, age=.44, muscle=.74, weight=.55, height=.53, african=1), form={**GROSS, 'head/head-square': .7, 'chin/chin-width-incr': .8, 'chin/chin-cleft-incr': .8, 'lr:ears/ear-wing-incr': .5}, farben=dict(haut='#74503e', lippe='#6b3d38', wange='#84503e', ringstark=.35, ring='#4c2c26')))
    f.striche_gesicht(ringe=0, brauen=.07, braue='#140d0c').augen(weiss='#f4efe6', rp=.13, ri=.38, iris='#3a2214').mund(zahn='#f4efe2')
    f.haar(dict(pony=40, seite=-2, hinten=-26, farbe='#120e0f', wild=.3, dicke=.05, reihen=2, stirn=46)).kleid('toigo_fisherman_sweater', ['#1f2c4d'], lift=.04).kleid('toigo_wool_pants', ['#1a2136']).kleid('shoes03', ['#101014']); weste(f)
    hut(f, [(1.03, -.14), (1.05, .12), (1.30, .40), (1.26, .55), (0, .62)], ['#1b2849', '#f2efe6', '#e4e0d4', '#f2efe6'], e=28); schirm(f, '#0c0b0f'); return f

@figur
def nele():        # Film "Der letzte Schaffner": Studentin, hellbraune Haut, schwarzer Bob mit Pony, gruener Pulli, weinroter Schal
    f = Figur(dict(name='Nele', makro=dict(gender=0, age=.41, muscle=.4, weight=.46, height=.5), form={**GROSS, 'head/head-round': .8, 'nose/nose-scale-vert-decr': .6, 'nose/nose-width2-incr': .5, 'chin/chin-height-decr': .5, 'mouth/mouth-lowerlip-volume-incr': .8, 'mouth/mouth-upperlip-volume-incr': .6, 'lr:cheek/cheek-volume-incr': .4}, strecken=dict(Neck=1.12), farben=dict(haut='#c99a78', lippe='#a04a4a', wange='#bf7a62', ringstark=.3, ring='#8a5a54')))
    f.striche_gesicht(jung=1, ringe=1, wimpern=4, form='angst', brauen=.062, braue='#17110f').augen(rp=.13, ri=.41, iris='#6b3f1e').mund(zahn='#f6f1e6')
    f.haar(dict(pony=9, seite=-34, hinten=-42, langvorn=.75, lang=.55, farbe='#1b1620', breite=20, wild=.35, dicke=.15, bausch=.7, scheitel=0))
    f.kleid('toigo_wool_pants', ['#3a3440']).kleid('shoes05', ['#e0d9cc', '#a83a3a']).kleid('toigo_fisherman_sweater', ['#1f7a63'], lift=.12, falten=.05); return kragenring(f, '#8e2438', .44, 0, .50, .68)

@figur
def fremder():     # Film "Der letzte Schaffner": breit, muede, dunkle Augenringe, grauer Stoppelbart, Wollmuetze, alter Parka
    f = Figur(dict(name='Der Fremde', makro=dict(gender=1, age=.72, muscle=.62, weight=.62, height=.55), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.2, 'head/head-square': .9, 'nose/nose-volume-incr': .8, 'nose/nose-scale-horiz-incr': .5, 'nose/nose-width2-incr': .6, 'lr:eyes/eye-bag-incr': 1.4, 'chin/chin-width-incr': .7}, farben=dict(haut='#b9977c', lippe='#80594e', ringstark=1.2, ring='#43303a')))
    f.striche_gesicht(falten=3, ringe=3, stirn=3, brauen=.095, braue='#4a443f').augen(rp=.11, ri=.31, iris='#4a5a4a', adern=True).mund(zahn='#cfc29a')
    f.haar(dict(stirn=52, pony=46, seite=-16, hinten=-38, dicke=.07, farbe='#6e6962', reihen=2, breite=12, wild=1.4)); vollbart(f)
    f.kleid('toigo_wool_pants', ['#2b2a2c']).kleid('shoes03', ['#1b1714']); kragenring(f, '#5a3530', .40, 0, .40, .60); mantel(f, '#565a38', .17, 4.6, .16); kapuze(f, '#565a38', '#3c3f28', unten=True)
    return hut(f, [(1.10, -.20), (1.14, -.02), (1.13, .18), (1.06, .36), (.88, .54), (.50, .66), (0, .70)], ['#33363f', '#33363f', '#3f434e', '#3f434e', '#3f434e', '#3f434e'], e=22, neig=-10)

@figur
def kontrolleur(): # Film "Der letzte Schaffner": freundlicher Alter, rosige Wangen, weisse Haare und Koteletten, rote Muetze, alte blaue Uniform mit Goldknoepfen
    f = Figur(dict(name='Der letzte Schaffner', makro=dict(gender=1, age=.84, muscle=.38, weight=.44, height=.72), form={**GROSS, 'head/head-oval': .9, 'nose/nose-point-up': .4, 'nose/nose-volume-incr': .4, 'mouth/mouth-scale-horiz-incr': 1.1, 'lr:cheek/cheek-bones-incr': .9, 'lr:ears/ear-scale-incr': .5, 'chin/chin-height-decr': .3}, farben=dict(haut='#ecd2c4', lippe='#b06a68', wange='#dd8a80', ringstark=.35, ring='#a88a92'), mimikstaerke=dict(grinsen=1.4)))
    f.striche_gesicht(falten=2, ringe=1, stirn=2, brauen=.075, braue='#d8d4cc').augen(rp=.10, ri=.33, iris='#7fb4d6').mund(zahn='#efe7d0', gross=1.2)
    f.haar(dict(stirn=50, pony=44, seite=-14, hinten=-34, dicke=.09, farbe='#e3dfd6', reihen=2, breite=12, wild=.6)); f.kleid('toigo_male_double-breasted_suit', ['#1d2c55', '#efeadd', '#c79a3a'], 3, lift=.07).kleid('shoes03', ['#121014'])
    hut(f, [(1.04, -.14), (1.06, .14), (1.24, .42), (1.20, .58), (0, .64)], ['#d0a23a', '#b3202a', '#a01a24', '#b3202a'], e=29); schirm(f, '#0c0b0f'); return knoepfe(f, '#dcae48')

@figur
def adele():       # Film Zimmer 13: Hotelgast, 71 – Lockenwickler, Morgenmantel
    f = Figur(dict(name='Frau Adler', makro=dict(gender=0, age=.90, muscle=.35, weight=.50, height=.38), form={**GROSS, 'head/head-oval': .8, 'nose/nose-hump-incr': .7, 'nose/nose-point-down': .4, 'chin/chin-prominent-incr': .5, 'lr:cheek/cheek-bones-incr': .8, 'mouth/mouth-scale-horiz-incr': .4}, strecken=dict(Neck=1.1), farben=dict(haut='#e6c8b4', lippe='#b4535c', wange='#d98e84', ringstark=.45, ring='#a87c86')))
    f.striche_gesicht(falten=2, stirn=2, ringe=1, wimpern=3, brauen=.04, braue='#8d8490').augen(rp=.12, ri=.38, iris='#4f7f9c').mund(zahn='#efe6d2')
    f.haar(dict(pony=40, seite=2, hinten=-34, farbe='#c9c4d2', dicke=.14, wild=.6, reihen=2, stirn=42)); wickler(f, '#e07a9a', '#a84a6c')
    f.huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Hips', ab=.6), .13, '#e9dccb', falten=.05, glatt=4, mu=['streifen', '#d9a3a8', 3.2]).kleid('toigo_flats', ['#c2566f'])
    mantel(f, '#2f8f8a', .20, 4.6, .16); return f

def wickler(f, farbe, innen):   # drei Reihen Lockenwickler oben auf dem Kopf
    K = f.kf; S = K.skal
    for e, A in ((50, (-42, 0, 42)), (74, (-60, 60)), (72, (150, 210)), (44, (145, 180, 215))):
        for a in A:
            p = K.p(np.radians(a), np.radians(e), .30); r, l = .17*S, .30*S; f.an('Head', dreh([(0, -l), (r*.55, -l), (r, -l*.94), (r, -l*.3), (r*1.06, -l*.28), (r*1.06, l*.28), (r, l*.3), (r, l*.94), (r*.55, l), (0, l)], 14, p=p, farbe=farbe, rot=roty(a) @ rotz(90)), name='wickler', kante=.7)
    return f

@figur
def rezeption():   # Film Zimmer 13: die Stimme am Telefon – hager, wachsbleich, angeklatschter Scheitel, duenner Schnurrbart
    f = Figur(dict(name='Die Rezeption', makro=dict(gender=1, age=.70, muscle=.3, weight=.18, height=.6), form={**GROSS, 'head/head-oval': 1.0, 'head/head-fat-decr': .9, 'nose/nose-scale-vert-incr': .7, 'nose/nose-scale-horiz-decr': .7, 'lr:cheek/cheek-volume-decr': 1.0, 'lr:cheek/cheek-bones-incr': 1.0, 'chin/chin-width-decr': .9, 'chin/chin-height-incr': .5, 'mouth/mouth-scale-horiz-incr': 1.6}, farben=dict(haut='#d9dccf', lippe='#7d4a52', ringstark=1.1, ring='#4a4358'), mimikstaerke=dict(grinsen=1.4)))
    f.striche_gesicht(falten=3, stirn=1, ringe=3, form='duenn', brauen=.03, braue='#15121a').augen(weiss='#f3efdc', rp=.05, ri=.24, iris='#b9c4a8').mund(zahn='#e0d6a8', gross=1.5)
    f.haar(dict(pony=52, seite=8, hinten=-34, farbe='#0f0d14', wild=.1, dicke=.05, reihen=2, stirn=54, scheitel=28)); bleistiftbart(f, '#15121a')
    return f.kleid('toigo_male_suit_tie_and_jacket', ['#2c2a33', '#6d1f2a', '#cfd0c4', '#7a2430'], teile=False).kleid('shoes03', ['#121014'])

def bleistiftbart(f, farbe):
    for sx in (1, -1): f.st.strich([(sx*.03, 6.815), (sx*.18, 6.80), (sx*.36, 6.715)], .034, farbe, 12, 'ende', heben=.028)
    return f

@figur
def paul():        # Film Zimmer 13: der Page – jung, Sommersprossen, abstehende Ohren, blaue Uniform
    f = Figur(dict(name='Paul', makro=dict(gender=.95, age=.41, muscle=.35, weight=.24, height=.52), form={**GROSS, 'head/head-round': .3, 'nose/nose-point-up': .6, 'lr:ears/ear-wing-incr': 1.2, 'lr:ears/ear-scale-incr': .5, 'chin/chin-width-decr': .5, 'mouth/mouth-scale-horiz-incr': 1.0}, strecken=dict(Neck=1.25), farben=dict(haut='#e9cdb6', lippe='#b8645c', wange='#d98c78', ringstark=.6, ring='#96707c')))
    sommersprossen(f); f.striche_gesicht(jung=1, ringe=2, brauen=.055, braue='#6b3a1e').augen(rp=.11, ri=.36, iris='#5a7a4a').mund(zahn='#f2ecd8', gross=1.2)
    f.haar(dict(pony=30, seite=-6, hinten=-34, farbe='#9a5426', wild=1.2, dicke=.09, scheitel=20)).kleid('toigo_suit_with_dinner_jacket', ['#15161c', '#234a78'], 2).kleid('shoes03', ['#121014']); knoepfe(f, '#e0b84a', 4, .33)
    return hut(f, [(.80, .10), (.80, .22), (.80, .72), (.76, .80), (0, .80)], ['#e0b84a', '#234a78', '#e0b84a', '#234a78'], e=46, neig=-6)

# ------------------------------------------------------------------ Zubehoer
def vollbart(f):
    """dichter grauer Bart aus kurzen Strichen, Mund bleibt frei"""
    rng = np.random.default_rng(11)
    for i in range(420):
        x = rng.uniform(-.50, .50); y = rng.uniform(6.14, 6.86)
        if abs(x) < .30 and 6.44 < y < 6.72: continue
        if abs(x) < .30 and y >= 6.72 and y > 6.83: continue
        if abs(x) > .30 and (y < 6.12 + (abs(x) - .30)*1.4 or (y > 6.62 and abs(x) < .44)): continue
        f.st.strich([(x, y), (x*1.01, y - .045), (x*1.03, y - .085)], .018, ['#5e5953', '#7d776f', '#8f8a82'][i % 3], 4, 'ende')
    return f

def mantel(f, farbe, ab, bis, weite, saum=None, mu=None):
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.6), ab, farbe, saum=saum, falten=.03, glatt=5, mu=mu); rock(f, bis, weite, farbe, saum=saum, kante=1., mu=mu); f.teile['kleidung'][-1].V += (f.teile['kleidung'][-1].N*[1, 0, 1])*ab*.6
    b = f.V[:, 1].min(); t = f.teile['kleidung']; y0 = b + bis + .4; y1 = f.g('Neck')[1] - .15; y0 += .15; ys = np.linspace(y0, y1, 26); P = np.vstack([t[-1].V, t[-2].V]); z = []
    for y in ys: q = P[(abs(P[:, 1]-y) < .28) & (abs(P[:, 0]) < .4)]; z.append(q[:, 2].max() if len(q) else np.nan)
    z = np.array(z, float); gut = ~np.isnan(z); z = np.interp(ys, ys[gut], z[gut])
    z = np.convolve(np.pad(z, 2, 'edge'), np.ones(5)/5, 'valid') + .03; W = f.nur('Spine1')*0; V = []; T = []; ww = []
    for y, zz in zip(ys, z):
        for x in (.02, .075): V.append((x, y, zz)); u = np.clip((y - f.g('Hips')[1])/2, 0, 1); ww.append(f.nur('Hips')*(1-u) + f.nur('Spine1')*u)
    for i in range(25): a = 2*i; T += [(a, a+1, a+2), (a+1, a+3, a+2)]
    f.dazu('leiste', Teil(V, T, hexc('#0b090c'), np.array(ww), art='tusche', kante=0)); kragenring(f, farbe); return f

def kapuze(f, farbe, innen, unten=False):
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; V = []; T = []; na, ne = 40, 14
    if unten:   # Kapuze haengt im Nacken
        c = f.g('Neck') + np.array([0, .10, -.10]); 
        for i in range(na + 1):
            a = 2*np.pi*i/na; hin = (1 - np.cos(a))/2
            for j in range(ne + 1): b = 2*np.pi*j/ne; r = .13 + .32*hin; R = .92 + .20*hin; V.append(c + np.array([np.sin(a)*(R + r*np.cos(b)), r*np.sin(b)*(1.1) + .02 - .25*(1-hin) + .12*hin, np.cos(a)*(R*.92 + r*np.cos(b))]))
        for i in range(na):
            for j in range(ne): a, b = i*(ne+1)+j, (i+1)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
        V = np.array(V); f.dazu('kapuze', Teil(V, T, hexc(farbe), np.tile(f.nur('Spine2'), (len(V), 1)))); return f
    for i in range(na + 1):
        a = np.radians(40 + 280*i/na)
        for j in range(ne + 1):
            e = np.radians(-52 + 142*j/ne); r = K.r(a, max(e, np.radians(-20))) + .34*S; p = K.c + K.richt(a, e)*r; p[2] -= .12*S*np.sin(max(0, e)); V.append(p)
    n1 = len(V)
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, (i+1)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    # Oeffnung nach vorn ziehen
    for sd, k in ((0, 0), (1, na)):
        for j in range(ne + 1): V.append(V[k*(ne+1)+j] + np.array([0, .05, .30])*S)
        o = n1 + sd*(ne+1)
        for j in range(ne): a, b = k*(ne+1)+j, o+j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); C = np.tile(hexc(farbe), (len(V), 1)); f.dazu('kapuze', Teil(V, T, C, np.tile(f.nur('Head'), (len(V), 1)))); 
    o = len(V); r2 = []   # Stirnteil
    V2 = []; T2 = []
    for i in range(21):
        a = np.radians(-42 + 84*i/20)
        for j in range(5): e = np.radians(40 + 50*j/4); p = K.c + K.richt(a, e)*(K.r(a, e) + .36*S); p[2] += .30*S*(1 - j/4); V2.append(p)
    for i in range(20):
        for j in range(4): a, b = i*5+j, (i+1)*5+j; T2 += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('kapuze', Teil(np.array(V2), T2, hexc(farbe), np.tile(f.nur('Head'), (len(V2), 1)))); return f

def glattgesicht(f):
    T = koerper(); V0 = base()[0]; V = f.V; kopf = (V0[:, 1] > 6.0) & (V0[:, 2] > .15) & (abs(V0[:, 0]) < .72) & (V0[:, 1] < 8.0); K = Kopfform(f.V, f.J, f.kopf*f.masst())
    ell = np.array([.80, 1.12, 1.02])*K.skal*1.08; c = K.c + np.array([0, -.42, .02])*K.skal; d = V - c; n = d/ell; q = np.linalg.norm(n, axis=1, keepdims=True); P = c + d/np.maximum(q, 1e-6)
    u = np.clip(np.minimum((V0[:, 2]-.15)/.45, (.72 - abs(V0[:, 0]))/.22), 0, 1)*np.clip((V0[:, 1]-6.05)/.35, 0, 1)*np.clip((8.0-V0[:, 1])/.4, 0, 1); u = (u*u*(3-2*u))[:, None]*kopf[:, None]
    Vn = V*(1-u) + P*u; V[:] = Vn; ne = n/ell; ne /= np.linalg.norm(ne, axis=1, keepdims=True); N = normalen(V, T); fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); f.falsch = (u[T].min(1)[:, 0] > .5) & ((fn*ne[T[:, 0]]).sum(1) <= 0); f.Nk = N*(1-u) + ne*u; f.M = {'weit': f.M['weit']*0}
    # Nur die Aussenflaeche behalten: Mund- und Augenhoehlen raus
    S = f.st; S.strich([(.18, 7.20), (.30, 7.17), (.42, 7.21)], .010, '#6d5a58', 16, 'mitte', True, heben=.05); S.strich([(-.12, 6.60), (.02, 6.585), (.14, 6.605)], .010, '#6d5a58', 16, 'mitte', heben=.05); return f

def bart(f, farbe):
    rng = np.random.default_rng(5)
    for i in range(150):
        x = rng.uniform(-.55, .55); y = rng.uniform(6.12, 6.62) if abs(x) > .3 else rng.uniform(6.12, 6.42); 
        if abs(x) > .33 and y < 6.12 + (abs(x)-.33)*1.3: continue
        f.st.strich([(x, y), (x*1.01, y-.03), (x*1.03, y-.055)], .011, farbe, 4, 'ende')
    return f

def schminke(f):
    """leicht verlaufene Wimperntusche, waechst mit 'schminke'"""
    for sx in (1, -1):
        for x, l, d in ((.27, .20, .020), (.35, .28, .024), (.42, .15, .016)): f.st.strich([(sx*x, 7.195), (sx*(x+.012), 7.19-l*.5), (sx*(x+.004), 7.19-l)], d, '#4a3a40', 16, 'ende', heben=.013, wachs={'schminke': 1})
    return f

def sommersprossen(f):
    rng = np.random.default_rng(4)
    for i in range(34):
        x = rng.uniform(.03, .56)*(1 if i % 2 else -1); y = 7.03 + rng.normal(0, .065) - abs(x)*.05; d = rng.uniform(.014, .024); f.st.strich([(x - d*.5, y), (x, y + .002), (x + d*.5, y)], d, '#b97a58', 8, 'mitte', heben=.007)

def narbe(f):
    P = [(-.20, 7.86), (-.27, 7.66), (-.30, 7.47), (-.33, 7.18), (-.37, 6.98), (-.36, 6.84)]
    f.st.strich(P, .040, '#a5605c', 34, 'mitte', heben=.013); f.st.strich([(x + .012, y) for x, y in P], .012, '#3a1a1e', 34, 'mitte', heben=.016)
    for x, y in ((-.235, 7.76), (-.285, 7.60), (-.35, 7.09), (-.37, 6.93)): f.st.strich([(x - .045, y + .012), (x + .045, y - .012)], .013, '#3a1a1e', 8, 'mitte', heben=.017)

def truebes_auge(f):
    """rechtes Auge milchig"""
    t = f.teile['augen'][1]; C = t.C; dunkel = C.max(1) < .55; t.C = C.copy(); t.C[dunkel] = hexc('#b9c4c2')

def schnauzer(f, farbe):
    for sx in (1, -1):
        for k in range(26):
            x = .012 + .30*k/25; y = 6.80 - .05*(k/25)**2; f.st.strich([(sx*x, y + .035), (sx*(x + .02), y - .03), (sx*(x + .045), y - .115 - .03*(k/25))], .040, ['#9c968c', '#b8b2a6', '#7c766d'][k % 3], 7, 'ende', heben=.030 + .010*(k % 3))
    for k in range(9):   # Mitte unter der Nase schliessen
        x = -.056 + .014*k; f.st.strich([(x, 6.838), (x*1.25, 6.775), (x*1.7, 6.690)], .040, ['#9c968c', '#b8b2a6', '#7c766d'][k % 3], 7, 'ende', heben=.034 + .010*(k % 3))
    return f

def halbglatze(f, farbe):
    """Haarkranz an den Seiten und hinten"""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; D = np.radians; V = []; T = []; na, ne = 44, 8; rng = np.random.default_rng(2)
    for i in range(na + 1):
        a = D(74 + 212*i/na); u = abs(i/na - .5)*2; e0 = -34 + 26*u**2; e1 = 30 + 4*np.sin(i*1.3)
        for j in range(ne + 1): V.append(K.p(a, D(e0 + (e1 - e0)*j/ne), .02 + .13*np.sin(np.pi*min(1, j/ne*.8 + .15)) + .02*rng.uniform(-1, 1)))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, (i+1)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('haare', Teil(np.array(V), T, hexc(farbe), np.tile(f.nur('Head'), (len(V), 1)), kante=.6)); return f

def weste(f):
    """gelbe Warnweste mit Leuchtstreifen"""
    h = f.g('Hips')[1]; o = f.g('Neck')[1]
    def saum(P, C): y = P[:, 1]; C = C.copy(); m = ((y > h + .95) & (y < h + 1.45)) | ((y > h + 2.2) & (y < h + 2.7)); C[m] = hexc('#e9eef0'); return C
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', ab=.55) & (V[:, 1] > h - .35) & (V[:, 1] < o - .02) & (abs(V[:, 0]) < 1.95), .30, '#e6e23a', saum=saum, glatt=5, falten=.02, weg=False)

def traenen(f):
    for sx in (1, -1):
        for x, l in ((.25, .42), (.36, .62), (.31, .30)): f.st.strich([(sx*x, 7.19), (sx*(x+.02), 7.19-l*.5), (sx*(x+.01), 7.19-l)], .028, '#141014', 16, 'ende')
    return f

def schweiss(f):
    for x, y in ((.60, 7.35), (.55, 6.95), (-.58, 7.20), (-.35, 7.85), (.22, 7.90), (-.50, 6.80)): f.st.flaeche([(x, y+.07), (x+.022, y+.01), (x, y-.02), (x-.022, y+.01)], '#f4fbff', heben=.014); f.st.strich([(x-.024, y+.02), (x-.012, y-.02), (x+.015, y-.02), (x+.026, y+.015)], .010, '#2a2f38', 10, 'mitte', heben=.016)
    return f

def schleier(f):
    K = f.kf; S = K.skal; V = []; T = []; na, ne = 48, 22
    for i in range(na + 1):
        a = np.radians(62 + 236*i/na)
        for j in range(ne + 1):
            u = j/ne
            if u < .45: p = K.p(a, np.radians(80 - 78*u/.45), .22)
            else: b = K.p(a, np.radians(2), .22); p = b + np.array([np.sin(a), 0, np.cos(a)])*(.5*(u-.45) + .10*np.sin(i*1.05)*(u-.45)*2)*S; p[1] -= (u-.45)*8.2*S
            V.append(p)
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, (i+1)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); f.dazu('schleier', Teil(V, T, hexc('#e8e6de'), np.tile(f.nur('Head'), (len(V), 1)), art='glas', kante=0)); rng = np.random.default_rng(2)
    for i in range(17):   # Kranz aus welken Blueten
        a = np.radians(-100 + 200*i/16); p = K.p(a, np.radians(50 - 6*np.cos(a)), .22); r = rng.uniform(.10, .16)*S; f.an('Head', dreh([(r*np.sin(t), -r*np.cos(t)) for t in np.linspace(0, np.pi, 5)], 7, p=p, farbe=['#cfc6b2', '#8d6f64', '#b8a894'][i % 3]), name='kranz')
    return f

def krause_kragen(f, farbe, gr=1.):
    c = f.g('Neck') + np.array([0, .12, .02]); V = []; T = []; n = 120; k = 6; sk = f.kopf*f.masst()
    for i in range(n):
        a = 2*np.pi*i/n; w = np.sin(a*15)
        for j in range(k): u = j/(k-1); r = (.62 + 1.05*gr*u)*sk; V.append(c + np.array([np.sin(a)*r, (.20*w*u - .10*u)*sk, np.cos(a)*r*.96]))
    for i in range(n):
        for j in range(k-1): a, b = i*k+j, ((i+1) % n)*k+j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); f.dazu('kragen', Teil(V, T, hexc(farbe), np.tile(f.nur('Spine2')*.5 + f.nur('Neck')*.5, (len(V), 1)))); return f

def dutt(f, farbe, r=.62, e=52):
    K = f.kf; S = K.skal; p = K.p(np.pi, np.radians(e), .28); f.an('Head', dreh([(r*S*np.sin(t), -.8*r*S*np.cos(t)) for t in np.linspace(0, np.pi, 12)], 20, p=p, farbe=farbe, rot=rotx(-40)), name='dutt', kante=.6); return f

def zopf(f, farbe):
    K = f.kf; S = K.skal; p = K.p(np.pi, np.radians(28), .10); rng = np.random.default_rng(4)
    for i in range(7):
        x = (i-3)*.09; V = []; T = []; n = 12
        for q in range(n): u = q/(n-1); w = .16*(1-u**3)*S + .004; y = -2.5*u**1.2*(1+.1*np.sin(i*3))*S; z = (-.45*np.sin(u*2.4) - .06*np.cos(i))*S; V += [p + [x*S*(1+u) - w, y, z], p + [x*S*(1+u), y, z - .07*S], p + [x*S*(1+u) + w, y, z]]
        for q in range(n-1):
            for k in (0, 1): a = 3*q+k; T += [(a, a+1, a+3), (a+1, a+4, a+3)]
        f.an('Head', (np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))), name='zopf', kante=.6)
    f.an('Head', dreh([(0, -.12*S), (.24*S, -.1*S), (.24*S, .1*S), (0, .12*S)], p=p + [0, 0, -.05], farbe='#a3323a', rot=rotx(-60)), name='band'); return f

def schleife(f, farbe):
    K = f.kf; S = K.skal; p = K.p(np.radians(32), np.radians(62), .30)
    for sg in (1, -1): f.an('Head', dreh([(.03*S, 0), (.27*S, .42*S), (.23*S, .5*S), (0, .46*S)], 12, p=p, farbe=farbe, rot=rotz(-32 + sg*88)), name='schleife')
    f.an('Head', dreh([(.13*S*np.sin(t), -.13*S*np.cos(t)) for t in np.linspace(0, np.pi, 7)], 10, p=p, farbe=farbe), name='schleife'); return f

def brille(f, farbe, eckig=False):
    ks = f.kopf; V = []; T = []
    def rohr(P, r):
        o = len(V); P = np.array(P); n = len(P); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); u = np.array([.13, .2, 1.])
        for i in range(n):
            a = np.cross(tg[i], u); a /= np.linalg.norm(a); b = np.cross(tg[i], a)
            for k in range(6): V.append(P[i] + r*(a*np.cos(k*np.pi/3) + b*np.sin(k*np.pi/3)))
        for i in range(n-1):
            for k in range(6): a, b = o+i*6+k, o+i*6+(k+1) % 6; T.extend([(a, b, a+6), (b, b+6, a+6)])
    E = [f.V[gruppe(g)] for g in ('helper-l-eye', 'helper-r-eye')]; z = max(e[:, 2].max() for e in E) + .20*ks; W = []
    for e in E:
        c = e.mean(0); R = np.ptp(e[:, 0])/2*1.62; sx = np.sign(c[0]); t = np.linspace(0, 2*np.pi, 33)
        p = [(c[0] + sx*.02 + R*np.sign(np.cos(a))*abs(np.cos(a))**(.45 if eckig else 1)*1.05, c[1] - .05 + R*(.72 if eckig else 1)*np.sign(np.sin(a))*abs(np.sin(a))**(.45 if eckig else 1), z - .10*abs(np.cos(a))*(np.cos(a)*sx > 0)) for a in t]; rohr(p, .022*ks)
        x = c[0] + sx*(R*1.05 + .02); rohr([(x, c[1] + .05, z - .10), (x + sx*.10, c[1] + .06, z - .35*ks), (x + sx*.16, c[1] + .02, z - 1.35*ks)], .02*ks); W.append((c[0] - sx*(R*1.03), c[1]))
    rohr([(W[0][0], W[0][1], z), (0, W[0][1] + .05, z + .03), (W[1][0], W[1][1], z)], .022*ks); return f.an('Head', (np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))), name='brille') and f

def maske(f, farbe):
    """OP-Maske: glatte Schale ueber Nase, Mund und Kinn mit Falten und Ohrbaendern"""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; f.weg |= set(f.hinten.tolist()); na, ne = 33, 13; P = np.zeros((na, ne, 3))
    for i, a in enumerate(np.radians(np.linspace(-66, 66, na))):
        k = abs(np.degrees(a))/66; oben, unten = -31 - 11*k**2, -69 + 13*k**2
        for j, e in enumerate(np.radians(np.linspace(unten, oben, ne))): P[i, j] = K.p(a, e, .10 + .07*(1-k**4) + .012*np.sin(j*2.1))
    for _ in range(6): Q = P.copy(); Q[1:-1, 1:-1] = .5*P[1:-1, 1:-1] + .125*(P[2:, 1:-1] + P[:-2, 1:-1] + P[1:-1, 2:] + P[1:-1, :-2]); P = Q
    V = P.reshape(-1, 3); T = [t for i in range(na-1) for j in range(ne-1) for t in ((i*ne+j, (i+1)*ne+j, i*ne+j+1), (i*ne+j+1, (i+1)*ne+j, (i+1)*ne+j+1))]
    f.an('Head', (V, np.array(T), np.tile(hexc(farbe), (len(V), 1))), name='maske')
    for j in (4, 7): f.st.strich if 0 else None; q = P[5:-5, j] + [0, 0, .012]; n = len(q); w = .014; f.an('Head', (np.vstack([q - [0, w, 0], q + [0, w, 0]]), np.array([t for i in range(n-1) for t in ((i, i+1, i+n), (i+1, i+n+1, i+n))]), np.tile(hexc('#5d8078'), (2*n, 1))), name='maskenfalte', kante=0)
    for sx, i in ((1, na-1), (-1, 0)):
        for j in (1, ne-2):
            q, z = P[i, j], K.p(np.radians(88*sx), np.radians(-20 if j > 4 else -38), .10); d = z - q; l = np.linalg.norm(d); x = d/l; u = np.cross(x, [0, 1, 0]); u /= np.linalg.norm(u); f.an('Head', quader(l, .045, .02, (q + z)/2, farbe, np.array([x, np.cross(u, x), u]).T), name='maskenband')
    return f

def knoepfe(f, farbe, n=4, x=.42, einreihig=False):
    P = np.vstack([t.V for t in f.teile['kleidung']]); y1 = f.g('Neck')[1] - 1.1; y0 = f.g('Hips')[1] + .4
    for i in range(n):
        y = y0 + (y1-y0)*i/(n-1)
        for xx in ((0,) if einreihig else (x, -x)):
            d = np.hypot(P[:, 0]-xx, P[:, 1]-y); q = P[d < .35]; z = q[:, 2].max() if len(q) else 1.; u = i/(n-1); f.an('Spine1' if u > .4 else 'Spine', dreh([(0, .06), (.08, .05), (.09, 0)], 12, p=[xx, y, z - .01], farbe=farbe, rot=rotx(90)), name='knopf')
    return f

def sack(f):
    K = Kopfform(f.V, f.J, f.kopf*f.masst()); f.kf = K; S = K.skal; V = []; T = []; na, ne = 60, 26; rng = np.random.default_rng(7)
    for i in range(na):
        a = 2*np.pi*i/na
        for j in range(ne + 1):
            u = j/ne; e = np.radians(90 - 138*u); r = K.r(a, max(e, np.radians(-34)))*(1 if u < .8 else 1 - (u-.8)*1.2) + (.16 + .05*np.sin(a*7 + u*5) + .03*np.sin(a*13 - u*9))*S
            if abs(np.sin(a/2)) < .5 and -40 < np.degrees(e) < 20: r = max(r, .86*S)
            V.append(K.c + K.richt(a, e)*r)
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, a+1, b), (a+1, b+1, b)]
    V = np.array(V); f.dazu('sack', Teil(V, T, hexc('#a08a5e'), np.tile(f.nur('Head'), (len(V), 1)))); f.teile['sack'][0].mu = ['karo', '#8a7549', 9.]
    f.weg |= set(np.where(f.W0[:, f.names.index('mixamorig:Head')] > .55)[0].tolist())
    def auf(x, y):   # Punkt vorn auf dem Sack
        q = V[(V[:, 2] > K.c[2])]; d = np.hypot(q[:, 0]-x, q[:, 1]-y); k = np.argsort(d)[:4]; w = 1/(d[k] + .02); return (q[k, 2]*w).sum()/w.sum()
    def fl(P, farbe, h): P = kurve(P + [P[0]], 40); c = P.mean(0); k = 5; X = [[*(c + (p-c)*(q+1)/k), 0] for q in range(k) for p in P]; X = np.array([[c[0], c[1], 0]] + X); X[:, 2] = [auf(x, y) + h for x, y, _ in X]; Q = [(0, i, i+1) for i in range(1, 40)] + [z for q in range(k-1) for i in range(39) for z in ((1+q*40+i, 1+(q+1)*40+i, 2+q*40+i), (2+q*40+i, 1+(q+1)*40+i, 2+(q+1)*40+i))]; f.an('Head', (X, np.array(Q), np.tile(hexc(farbe), (len(X), 1))), art='tusche', kante=0, name='sackgesicht')
    ey = K.auge[1]
    for sx, r in ((1, .30), (-1, .23)): fl([(sx*.40*S + r*np.cos(a)*S*(1 + .1*np.sin(a*5)), ey + r*np.sin(a)*S*1.05) for a in np.linspace(0, 2*np.pi, 14)[:-1]], '#080608', .10)
    for sx in (1, -1): fl([(sx*.40*S + .035*np.cos(a), ey + .035*np.sin(a)) for a in np.linspace(0, 2*np.pi, 9)[:-1]], '#e8dca0', .13)
    m = [(x*S, ey + (-.95 + .55*(x/.75)**2)*S) for x in np.linspace(-.75, .75, 11)]; m2 = [(x, y - .07*S*np.sin((i+.5)/11*np.pi)) for i, (x, y) in enumerate(m)]; fl(m + m2[::-1], '#080608', .10)
    for i, (x, y) in enumerate(m[1:-1]): fl([(x-.012, y+.13*S), (x+.012, y+.13*S), (x+.03, y-.17*S), (x+.005, y-.17*S)], '#120c0a', .12)
    c = f.g('Neck') + [0, .25, .02]; f.an('Neck', dreh([(.80, -.08), (.86, 0), (.80, .08)], p=c, farbe='#5b4526'), name='strick'); return f

def stroh(f):
    rng = np.random.default_rng(9); 
    for kn, n, R in (('LeftHand', 26, .42), ('RightHand', 26, .42), ('Neck', 34, .8)):
        p = f.g(kn); ax = (f.g(kn, 1) - p) if kn != 'Neck' else np.array([0, -1., 0]); ax = ax/np.linalg.norm(ax)
        for i in range(n):
            d = ax*rng.uniform(.6, 1.2) + rng.normal(0, .45, 3); d /= np.linalg.norm(d); a = np.cross(d, [0, 0, 1.]); a /= np.linalg.norm(a)+1e-9; o = p + rng.normal(0, .16, 3) if kn != 'Neck' else p + np.array([np.sin(i)*R, .1, np.cos(i)*R]); l = rng.uniform(.5, 1.25)
            f.an(kn, (np.array([o - a*.025, o + a*.025, o + d*l]), np.array([(0, 1, 2)]), np.tile(hexc(['#c9a552', '#a5833c', '#dcbf73'][i % 3]), (3, 1))), name='stroh', kante=.8)
    return f

def bau(n):
    f = F[n](); f.fertig(AUS + n + '.glb'); return n, os.path.getsize(AUS + n + '.glb')//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor, as_completed
    L = sys.argv[1:] or list(F)
    with ProcessPoolExecutor(4) as ex:
        fu = {ex.submit(bau, n): n for n in L}
        for q in as_completed(fu):
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', fu[q], repr(e)); print(''.join(traceback.format_exception(e))[-900:])
