"""Register: eigenes Gesicht und eigener Koerperbau fuer JEDE Figur (Regel des Nutzers, 24.12.: keine Figur zweimal, jede einzigartig).
Figur() sucht hier automatisch nach '<bauskript>.<funktion>' (z. B. 'nadel.frau'), nach sp['id'] oder sp['name'] und ersetzt damit form/striche/augen/mund und ergaenzt farben/haar/makro.
Neue Figur = neuer Eintrag; vorher den Vergleichsbogen ansehen (film/vergleich.py). Teile: bau/gesicht.py. Augenringe (ringe, ringstark) nur bei wenigen."""
from gesicht import form
R = 'ringstark'
def k(gesicht, striche={}, farben={}, **w): return dict(form=form(**gesicht), striche=striche, farben={R: .06, **farben}, **w)
KOEPFE = {
 # ---- Der Rettungswagen kam zu frueh
 'nadel.frau': k(dict(kopf=('dreieck', .8), kiefer=('spitz', .7), augen='mandel', nase=[('schmal', .7), ('lang', .4)], mund=('voll', .4), ohr='klein', wange=('hoch', .8), koerper='schmal'),
    dict(jung=1, lidform='mandel', form='bogen', brauen=.042, braue='#7a5a34', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#f0cfb4', lippe='#b8525e', wange='#e39a86'), augen=dict(rp=.13, ri=.42, iris='#4f7d8c'), haar=dict(farbe='#a87c42', pony=30, lang=.35, langvorn=.55, wild=.5, scheitel=-26)),
 'nadel.mann': k(dict(kopf='hager', stirn='wulst', augen=['vorstehend', ('eng', .7)], nase='schief', kiefer='kantig', wange='hohl', koerper='v'),
    dict(form='tief', brauen=.03, braue='#1a1416', ringe=2, lidform='rund', falten=1, nase='schief'), dict(haut='#b8aa9c', ringstark=.75, ring='#5b1f24'), augen=dict(weiss='#e8d6c2', rp=.045, ri=.17, iris='#c9b98a', adern=True)),
 'nadel.sani': k(dict(kopf=('breit', .8), kiefer=['kantig', ('grube', 1.)], augen=['klein', ('eng', .8)], nase=('knolle', .8), mund=('breit', 1.1), ohr=('abstehend', .8), koerper='fass'),
    dict(form='gerade', brauen=.085, braue='#5a3a22', lidform='zart', nase='knolle', kinn='grube', ecken='hoch', falten=1), dict(haut='#e2ad8c', lippe='#a8655a', wange='#d9836c'), augen=dict(rp=.16, ri=.44, iris='#5c3d22'), mund=dict(zahn='#fbfaf2', gross=.8)),
 'nadel.kioskmann': k(dict(kopf='rund', kiefer='doppel', augen=['schlupf', 'saecke'], nase=('gross', .9), mund=['tief', 'runter'], ohr='lang', wange='haengend', koerper=['bauch', 'kurzhals']),
    dict(lidform='schlupf', form='hoch', brauen=.07, braue='#8a857c', ringe=1, falten=2, nase=1, kinn='doppel', ecken='runter'), dict(haut='#c98f70', ringstark=.3, ring='#8a5a4a')),
 'nadel.pass1': k(dict(kopf='lang', kiefer=('lang', .7), augen='tief', nase=('haken', .6), mund='duenn', ohr='gross', wange=('hohl', .6), koerper='rundruecken'), dict(form='gerade', brauen=.05, braue='#6a6058', nase='haken', falten=2, hohl=1, stirn=2, kinn=0)),
 'nadel.pass2': k(dict(kopf=('rund', .9), kiefer='kurz', augen='gross', nase='breit', mund='voll', ohr='rund', wange='pausbacken', koerper='birne'), dict(form='spitz', brauen=.04, braue='#17110f', nase='breit', wimpern=4, ecken=0, kinn=0), dict(lippe='#8e3f48')),
 'nadel.pass3': k(dict(kopf=('eierkopf', .5), kiefer='fliehend', augen=['mittel', 'weit'], nase='stups', mund='klein', ohr='abstehend', koerper='langbeinig'), dict(jung=1, form='kurz', brauen=.05, braue='#9a6a38', nase='stups', ecken=0, kinn=0), dict(wange='#e69a80'), augen=dict(iris='#7a9a5a')),
 # ---- Spiel mit
 'spielmit.frau': k(dict(kopf=('rund', .75), kiefer=('kurz', .7), augen=('riesig', .75), nase='stups', mund='herz', ohr=('rund', .7), wange=('pausbacken', .5), koerper=('schmal', .5)),
    dict(jung=1, lidform='rund', form='angst', brauen=.05, braue='#3a241a', nase='stups', wimpern=5, ecken=0, kinn=0), dict(haut='#e6b896', lippe='#c26a64', wange='#e08a72'), augen=dict(rp=.14, ri=.44, iris='#7a4a22')),
 'spielmit.mann': k(dict(kopf=('lang', .9), kiefer=('lang', .5), augen=['winzig', ('eng', .8)], nase=('haken', .75), mund=['duenn', 'breit'], ohr='anliegend', wange='hohl', stirn=('hoch', .4), koerper='schmal'),
    dict(form='hoch', brauen=.022, braue='#4a4440', lidform='zart', nase='haken', hohl=1.4, falten=1, stirn=1, ecken='hoch', kinn=0), dict(haut='#c9b3a0', lippe='#7a4c48', ringstark=.28, ring='#6a4a52'), augen=dict(weiss='#efe4d4', rp=.06, ri=.30, iris='#d2d8d4'), mund=dict(zahn='#cdbf94', gross=1.3)),
 'spielmit.kumpel': k(dict(kopf='breit', kiefer='breit', augen='schlupf', nase='knolle', mund=('voll', .5), ohr='kurz', stirn='niedrig', koerper=['fass', 'stiernacken']), dict(form='tief', brauen=.10, braue='#3a2618', lidform='schlupf', nase='knolle', ecken=0, kinn=0), dict(wange='#d07a60'), augen=dict(iris='#4a6a3a')),
 'spielmit.du': k(dict(kopf=('raute', .8), kiefer=('fliehend', .6), augen=['mittel', 'haengend'], nase=[('breit', .5), ('lang', .4)], mund=[('voll', .4), 'tief'], ohr=('lang', .8), koerper='rundruecken'), dict(jung=1, form='angst', brauen=.05, braue='#2a211e', nase='fluegel', lidform='haengend', ecken=0, kinn=0)),
 # ---- Ankunft in 47 Minuten
 'nachtflug.nf_du': k(dict(kopf=('schmal', .6), kiefer=('spitz', .4), augen=['mandel', ('hochsitzend', .5)], nase=('breit', .5), mund=('voll', .6), ohr='rund'), dict(jung=1, form='gerade', brauen=.07, braue='#1c1412', lidform='mandel', nase='breit', ecken=0, kinn=0), augen=dict(iris='#4a2a18')),
 'nachtflug.nf_kind': k(dict(kopf=('rund', .5), augen=('gross', .7), nase=('winzig', .5), wange=('pausbacken', .5), ohr=('abstehend', .4)), dict(jung=1, form='kurz', brauen=.03, braue='#b06a30', lidform='rund', nase='punkte', ecken=0, kinn=0, unter=0)),
 'nachtflug.nf_stew': k(dict(kopf=('eierkopf', .5), kiefer='spitz', augen=('riesig', .9), nase='schmal', mund=('breit', 1.5), ohr='anliegend', wange=('hohl', .6), koerper=['schwanenhals', 'schmal']),
    dict(form='hoch', brauen=.02, braue='#2a1d1c', lidform='rund', nase='punkte', wimpern=5, ecken='hoch', kinn=0, hohl=.8), dict(haut='#efe2d8', ringstark=.45, ring='#6a2a34'), augen=dict(weiss='#e6dcd6', rp=.05, ri=.24, iris='#8a9aa8'), mund=dict(gross=1.4)),
 'nachtflug.nf_neun': k(dict(kopf='birne', kiefer='doppel', augen=['klein', 'weit'], nase='knolle', mund='klein', ohr='kurz', koerper='bauch'), dict(form='kurz', brauen=.09, braue='#3a2a22', lidform='zart', nase='knolle', stirn=1, kinn='doppel', ecken=0)),
 'nf_g1': k(dict(kopf=('birne', .5), augen='schlupf', nase=('haken', .5), mund='duenn', ohr='lang', wange='haengend', koerper='rundruecken'), dict(lidform='schlupf', form='duenn', brauen=.025, braue='#a8a0a4', falten=3, stirn=1, nase='haken', ringe=1, ecken='runter')),
 'nf_g2': k(dict(kopf=('eckig', .8), kiefer='kantig', augen='mandel', nase='breit', mund=('voll', .9), ohr='klein', koerper='v'), dict(form='gerade', brauen=.06, braue='#17110f', lidform='mandel', nase='breit', ecken=0, kinn=0)),
 'nf_g3': k(dict(kopf=('rund', .8), kiefer=('kurz', .5), augen='epikanthus', nase=('flach', .6), mund='herz', ohr='klein'), dict(jung=1, form='gerade', brauen=.04, braue='#14121a', lidform='mandel', nase='punkte', ecken=0, kinn=0)),
 'nf_g4': k(dict(kopf='eierkopf', kiefer='fliehend', augen=['haengend', 'saecke'], nase='gross', mund='runter', ohr=[('gross', .7), ('lang', .6)], wange='haengend', koerper='rundruecken'), dict(form='angst', brauen=.09, braue='#cfcac2', lidform='haengend', nase=1, falten=3, stirn=3, ringe=2, ecken='runter'), dict(ringstark=.25)),
 'nf_g5': k(dict(kopf=('lang', .6), kiefer=('lang', .4), augen=['gross', ('eng', .9)], nase='lang', mund='ueberbiss', ohr='abstehend', koerper='langbeinig'), dict(jung=1, form='bogen', brauen=.035, braue='#c5632c', nase='gerade', ecken=0, kinn=0)),
 'nf_g6': k(dict(kopf='raute', augen='gross', nase=('kurz', .7), mund='voll', ohr='rund', wange='hoch', koerper='birne'), dict(form='spitz', brauen=.035, braue='#1d1514', nase='fluegel', wimpern=4, ecken=0, kinn=0), dict(lippe='#a83a42')),
 'nf_g7': k(dict(kopf='breit', kiefer='breit', augen='tief', nase='knolle', mund='tief', ohr='kurz', wange='pausbacken', koerper=['fass', 'bauch', 'kurzhals']), dict(form='tief', brauen=.09, braue='#8b8580', nase='knolle', stirn=2, ecken=0)),
 'nf_g8': k(dict(kopf=('oval', 1.2), kiefer='weich', augen=['klein', 'tiefsitzend'], nase='gerade', mund='schmoll', ohr='anliegend', koerper='schwanenhals'), dict(jung=1, form='duenn', brauen=.028, braue='#b8924a', lidform='zart', nase='gerade', wimpern=2, ecken=0)),
 'nf_g9': k(dict(kopf='flach', kiefer=('breit', .7), augen=['epikanthus', 'schmal'], nase=('flach', .8), mund='breit', ohr=('gross', .7), koerper='kurzhals'), dict(form='tief', brauen=.055, braue='#1a171c', lidform='zart', nase='breit', ecken=0)),
 'nf_g10': k(dict(kopf=('hager', .8), kiefer='vor', augen='tief', nase='haken', mund='duenn', ohr='lang', wange='hoch'), dict(form='spitz', brauen=.045, braue='#5c5458', falten=2, nase='haken', hohl=1, kinn=0)),
 'nf_g11': k(dict(kopf=('dreieck', 1.), kiefer='weich', augen=['schlupf', 'weit'], nase=('breit', .7), mund=('voll', .5), ohr='abstehend', koerper='schmal'), dict(jung=1, form='kurz', brauen=.055, braue='#1a1311', lidform='schlupf', nase='breit', ecken=0, kinn=0)),
 'nf_g12': k(dict(kopf='schmal', kiefer='spitz', augen='schmal', nase='spitz', mund=['klein', 'runter'], ohr='spitz', wange='hohl', koerper='schwanenhals'), dict(form='hoch', brauen=.025, braue='#7a2f22', lidform='mandel', nase='fluegel', hohl=1, ecken='runter', kinn=0), mund=dict(bogen=.76)),
 # ---- Sein Klopfen
 'klopfen.bruder': k(dict(kopf=('dreieck', .7), kiefer=('grube', .9), augen=('gross', .8), nase='schief', mund=('normal', 1), ohr=('abstehend', .5), wange=('hoch', .5), koerper=('v', .5)), dict(jung=1, form='angst', brauen=.075, braue='#1c1412', nase='schief', kinn='grube', ecken=0)),
 'klopfen.milodamals': k(dict(kopf=('oval', 1.), kiefer=('weich', .6), augen=['mittel', 'weit'], nase=('stups', .8), mund=('breit', .7), ohr=('gross', .8), wange=('pausbacken', .4)), dict(jung=1, form='bogen', brauen=.045, braue='#b08a44', nase='stups', ecken='hoch', kinn=0)),
 'klopfen.milo': k(dict(kopf=('oval', 1.), kiefer=[('lang', .8)], augen=['gross', 'weit'], nase=('stups', .8), mund=('breit', 1.6), ohr=('gross', .8), wange='hohl', extra={'asym/asym-jaw-1-l': 2.2, 'chin/chin-jaw-drop-incr': 1.2}),
    dict(form='angst', brauen=.03, braue='#5a4c34', nase='stups', lidform='rund', falten=1, hohl=1.2, ecken=0, kinn=0), dict(ringstark=1.1, ring='#3a2226'), augen=dict(weiss='#d8cfa8', adern=True), mund=dict(zunge='#4a2028', fleisch='#3a1418'), ekel=dict(art='halb', seed=5)),
 'klopfen.holz1': k(dict(kopf=['hager', ('lang', .7)], kiefer=[('lang', 1.3)], augen=['tief', 'tiefsitzend'], nase=('winzig', 1.), mund=('breit', 1.8), ohr='spitz', wange=('hohl', 1.4), extra={'chin/chin-jaw-drop-incr': 2.2}),
    dict(brauen=0, nase='punkte', falten=3, stirn=3, ringe=2, lidform='rund', ecken=0, kinn=0, hohl=2), mund=dict(zunge='#3f1c24', fleisch='#2e1216'), ekel=dict(art='maul', seed=1)),
 'klopfen.holz2': k(dict(kopf=('schmal', .8), kiefer='spitz', augen='gross', nase=('winzig', 1.4), mund=('klein', .6), wange='hohl', ohr='anliegend', stirn=('hoch', .8)),
    dict(brauen=0, nase=0, lid=.012, unter=0, falten=2, lidform='zart', ecken=0, kinn=0), mund=dict(zunge='#3f1c24', fleisch='#2e1216'), ekel=dict(art='augenlos', seed=2)),
 'klopfen.holz3': k(dict(kopf='breit', kiefer=['breit', 'vor'], augen=['winzig', 'eng'], nase=('flach', 1.2), mund=('breit', 1.2), ohr='kurz', stirn='wulst'),
    dict(brauen=0, nase='breit', falten=2, stirn=2, ringe=1, lidform='zart', ecken='runter', kinn=0), mund=dict(zunge='#3f1c24', fleisch='#2e1216'), ekel=dict(art='loecher', seed=3)),
 'klopfen.holz4': k(dict(kopf='birne', kiefer='fliehend', augen=['ungleich', 'vorstehend'], nase=('haken', .5), mund=['schief', 'breit'], ohr='lang', wange='haengend', stirn=('schlaefen', 1.4)),
    dict(brauen=0, nase='schief', falten=3, ringe=2, lidform='haengend', ecken=0, kinn=0), mund=dict(zunge='#3f1c24', fleisch='#2e1216'), ekel=dict(art='beulen', seed=4)),
 # ---- Er zaehlt die Fenster
 'fenster.mutter_kopf': k(dict(kopf=('birne', .4), kiefer='kurz', augen='haengend', nase=[('knolle', .4), ('gross', .3)], mund='klein', ohr=('lang', .5), wange=('haengend', .7), koerper='birne'), dict(lidform='haengend', form='gerade', brauen=.045, braue='#2e2321', nase='fluegel', wimpern=2, falten=1, ringe=1, ecken='runter', kinn=0), dict(ringstark=.18)),
 'fenster.taeter': k(dict(kopf=['hager', ('eierkopf', .6)], kiefer=('spitz', .6), augen=['vorstehend', 'weit'], nase=('winzig', .8), mund=['duenn', ('breit', .9), ('hoch', .6)], ohr='anliegend', wange='hohl', koerper=['schwanenhals', 'schmal']),
    dict(brauen=0, lidform='rund', nase='punkte', falten=0, ringe=0, stirn=0, hohl=1.5, ecken=0, kinn=0, unter=.010), dict(haut='#ddd8c8', lippe='#a8867c', ringstark=.35, ring='#7a3a3e'), augen=dict(rp=.04, ri=.17, iris='#b8c4b4'), mund=dict(zahn='#e2d8b0', gross=1.6), mimikstaerke=dict(grinsen=1.)),
 'fenster.nachbar': k(dict(kopf='rund', kiefer=['fliehend', 'doppel'], augen=['klein', ('eng', .6)], nase=('knolle', 1.1), mund=('klein', .5), ohr='gross', wange='pausbacken', koerper='bauch'), dict(form='angst', brauen=.09, braue='#cfc9c0', lidform='zart', nase='knolle', stirn=1, falten=1, kinn='doppel', ecken=0)),
 'fenster.polizist': k(dict(kopf='eckig', kiefer='kantig', augen='schmal', nase='gerade', mund='duenn', ohr='klein', koerper=['v', 'stiernacken']), dict(form='tief', brauen=.06, braue='#7a4520', nase='gerade', lidform='normal', ecken=0, kinn=0)),
 'fenster.frau': k(dict(kopf=('oval', .8), augen=['mittel', ('tiefsitzend', .8)], nase='kurz', mund=('voll', .5), ohr='klein'), dict(jung=1, form='duenn', brauen=.035, nase='fluegel', wimpern=3, ecken=0)),
 'fenster.du': k(dict(kopf=('breit', .5), kiefer='kurz', augen='schlupf', nase='kurz', mund=('breit', .5), ohr='rund'), dict(jung=1, form='bogen', brauen=.05, nase='fluegel', lidform='schlupf', ecken=0)),
 # ---- Mama, warum siehst du so aus (Mama, die Falsche und das Doppelwesen tragen absichtlich DASSELBE Gesicht)
 'mama.mama': k(dict(kopf=('oval', .6), kiefer=[('weich', .7), ('kurz', .2)], augen=['gross', ('haengend', .15)], nase=[('stups', .7)], mund=('voll', .35), ohr=('klein', .6), wange=('hoch', .4), koerper=('birne', .5)),
    dict(jung=1, lidform='rund', form='bogen', brauen=.034, braue='#5b3a26', nase='punkte', wimpern=3, ringe=0, ecken=0, kinn=0, unter=.007, lid=.026, mund=.011), dict(ringstark=.18)),
 'mama.falsch': k(dict(kopf=('oval', .9), kiefer=[('weich', .4), ('lang', .5)], augen=['gross', ('haengend', .5), ('weit', 1.2)], nase=[('stups', .5), ('breit', .4)], mund=[('voll', .5), ('breit', .5)], ohr=('klein', .6), wange=('hohl', .8), koerper=('schmal', .6), extra={'head/head-scale-vert-incr': .7}),
    dict(lidform='haengend', form='bogen', brauen=.034, braue='#4a2c1c', nase='fluegel', ringe=2, falten=0, mund=.008, ecken=0, kinn=0, hohl=.5), ekel=dict(art='maske', seed=1)),
 'mama.leib': k(dict(kopf=('oval', .9), kiefer=[('weich', .4), ('lang', .6)], augen=['gross', ('haengend', .5), ('weit', 1.4)], nase=[('stups', .5), ('breit', .4)], mund=[('voll', .5), ('breit', .6)], ohr=('klein', .6), wange=('hohl', 1.1), koerper=('schmal', .6), extra={'head/head-scale-vert-incr': .7}),
    dict(lidform='haengend', form='bogen', brauen=.034, braue='#4a2c1c', nase='fluegel', ringe=3, falten=2, mund=.008, ecken=0, kinn=0, hohl=1.4), ekel=dict(art='maske', seed=7)),
 'mama.cop1': k(dict(kopf=('rund', .8), kiefer=[('breit', .8), ('doppel', .7)], augen=['mittel', ('schlupf', .4)], nase=('knolle', .7), mund=('tief', .8), ohr=('klein', .9), wange=('pausbacken', .8), koerper=['bauch', ('kurzbeinig', .9), ('kurzhals', .8)]),
    dict(lidform='schlupf', form='tief', brauen=.095, braue='#2a1c15', nase='knolle', stirn=1, ecken=0, kinn='doppel'), makro=dict(weight=.95, muscle=.45, height=.42)),
 'mama.cop2': k(dict(kopf=[('lang', .7), ('schmal', .5)], kiefer=('spitz', .9), augen=['mittel', ('eng', .7)], nase=[('lang', .6), ('spitz', .6)], mund=('klein', .7), ohr=('abstehend', 1.1), koerper=['schmal', ('langbeinig', .5), ('schwanenhals', .2)]),
    dict(jung=1, form='kurz', brauen=.045, braue='#8a5f2e', lidform='normal', nase='gerade', ecken=0, kinn=0), makro=dict(weight=.12, muscle=.30, height=.66)),
 'mama.cop3': k(dict(kopf=('eckig', 1.), kiefer=['kantig', ('grube', .8)], augen=['mittel', ('tief', .5)], nase=('haken', 1.), mund=['breit', 'duenn'], ohr=('gross', .9), wange=('hoch', .9), stirn=('wulst', .7), koerper=['v', ('stiernacken', .8)]),
    dict(form='spitz', brauen=.080, braue='#a7a29a', lidform='zart', nase='haken', falten=2, ecken='runter', kinn='grube'), makro=dict(weight=.55, muscle=.95, height=.62)),
 'mama.cop4': k(dict(kopf=[('dreieck', .7), ('flach', .3)], kiefer=('kurz', .8), augen=['riesig', ('weit', .5)], nase=('breit', .9), mund=[('voll', 1.), ('hochsitzend', .4)], ohr=('rund', 1.), wange=('flach', .7), koerper=['birne', ('kurzhals', .4)]),
    dict(jung=1, form='bogen', brauen=.055, braue='#120b0a', lidform='rund', nase='breit', ecken=0, kinn=0), makro=dict(weight=.62, muscle=.40, height=.50)),
 'mama.kind': k(dict(kopf=[('birne', .35), ('rund', .3)], kiefer=('kurz', .5), augen=['mittel', ('hochsitzend', .4)], nase=('kurz', .6), mund=('schmoll', .5), ohr=('spitz', .5), stirn=('niedrig', .5)), dict(jung=1, form='gerade', brauen=.045, braue='#33221a', lidform='normal', nase='fluegel', ecken=0, kinn=0)),
}
def such(sp, tiefe=2):
    """Eintrag zur Figur: sp['id'], sp['name'] oder <bauskript>.<funktion> des Aufrufers."""
    import sys, os
    for n in (sp.get('id'), sp.get('name')):
        if n in KOEPFE: return KOEPFE[n]
    try: fr = sys._getframe(tiefe); return KOEPFE.get(os.path.basename(fr.f_code.co_filename)[:-3] + '.' + fr.f_code.co_name)
    except ValueError: return None
