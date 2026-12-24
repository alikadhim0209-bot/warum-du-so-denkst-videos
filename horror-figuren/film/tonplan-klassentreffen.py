"""Ergaenzt plan.json um "ton" (Ereigniszeiten) und "schritte" (jeder Fussaufsatz) und schreibt szenen.json fuer ton-klassentreffen.py.   python3 tonplan-klassentreffen.py <build>   (vorher: schritte.js)"""
import json, sys
B = sys.argv[1]; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = lambda k, d=0: round(Z[k]['a'] + d, 3); E = lambda k, d=0: round(Z[k]['b'] + d, 3); W = lambda k, i: round(Z[k]['w'][i]['a'], 3)
OW = {'aula': 'aula', 'flur': 'flur', 'klasse': 'klasse', 'treppe': 'treppe', 'gang': 'gang', 'raum': 'keller', 'schwarz': 'schwarz'}
SZ = []
for t, o in json.load(open(B + '/szenen-roh.json')):
    o = 'morgen' if o == 'aula' and t >= D('MORGEN', -.5) else OW[o]
    if t < D('MORGEN', -.5) and t > D('SCHRITTE', 6.1): o = 'schwarz'
    if not SZ or SZ[-1][1] != o: SZ.append([round(t, 3), o])
json.dump(SZ, open(B + '/szenen.json', 'w'))
P['ton'] = {'TITEL': D('TITEL', .1), 'KARTE': D('V0', -.6), 'MIRIAM_TUER': D('TUERAUF', .15), 'MIRIAM_STUHL': D('S1', -1.2), 'WEIN2': [D('EINGIESSEN', .4), D('EINGIESSEN', 2.6)], 'FLASCHE_AB': D('F2', 1.6), 'ANSTOSSEN': D('ANSTOSSEN', .6), 'GLAESER_AB': E('A1', .1), 'TUER_KNALLT': D('ZUFALL', .55), 'SCHLOSS1': D('ZUFALL', 1.7), 'KLINKE': [D('RUETTELN', .45), D('RUETTELN', 1.9)],
 'HANDY': D('NETZ', .2), 'FOTO': D('GLAS', .7), 'STILLE_FOTO': D('UHR', -.3), 'FOTO_WEITER': D('REICHEN', .3), 'KLINGEL': D('KLINGEL'), 'SEITENTUER': D('SEITE', .3), 'FLUR_AN': D('FLUR', -.3), 'FLUR_AUS': D('HAKEN', 5), 'HAKEN': D('HAKEN', .9), 'KLASSE_TUER': D('TUERSTOSS', .15), 'TAFEL1': D('TAFEL1'), 'SCHLAEGE': D('SCHRANK', .62), 'SCHRANK_AUF': D('SCHRANK', 3.7), 'BUCH': D('SCHRANK', 5.37), 'BLAETTERN': D('BUCH', 1.2), 'BUCH_ZU': D('DUNKEL', .38), 'LICHT_AUS': D('DUNKEL', .75), 'KREISCHEN': D('DUNKEL', 1.3), 'LICHT_AN': D('TAFEL2'), 'KRAGEN': D('PACKEN'), 'SCHLUESSEL': D('PACKEN', 2.1), 'FENSTER': D('FENSTER', .15), 'MAENNCHEN': D('BAENKE', .3), 'MAENNCHEN2': E('A7', .1), 'WISCHEN': D('WEG', .3), 'ROHR': D('TOCK', .2), 'AUFHEBEN': D('BUECKEN', 1.2),
 'TREPPE_AN': D('ABSTIEG'), 'TREPPE_AUS': D('UNTEN', .6), 'SCHRANK1': D('SCHIEBEN'), 'EINSTECKEN': D('SCHLOSS', 1.3), 'SCHLOSS2': D('SCHLOSS', 2.3), 'STAHLTUER_AUF': D('SCHLOSS', 4.4), 'STILLE_FUENF': E('A10', .05), 'KLAPPHANDY': D('HANDY', .1), 'HANDY_AUS': D('AUS', .1), 'STAHLTUER_ZU': D('TUERZU', 1.12), 'SCHLOSS3': D('TUERZU', 2.0), 'FAUST': D('HAEMMERN', .1), 'LAMPE_FAELLT': D('HAEMMERN', 3.1), 'SCHUH': D('HAEMMERN', 6.2), 'FUESSE': D('FUESSE'), 'TAFEL2': D('KRATZT', .2), 'FALSCH': D('FALSCH', .3), 'LAMPE_AUS': D('FALSCH', 2.6), 'TROPFEN': D('NICHTS', 2.2), 'LAMPE_AN': D('LICHT', .1), 'RUECKBLENDE': [D('RUECKBLICK'), D('RUECKBLICK', 3.2), D('RUECKBLICK', 6.2)], 'HALLO': D('RUECKBLICK', 8.9), 'GEHT': D('GEHT'), 'STAHLTUER_AUF2': D('GEHT', 2.0), 'STAHLTUER_ZU2': D('ZIEHTZU', 1.7), 'SCHLOSS4': D('ZIEHTZU', 2.3), 'FAUST2': D('ZIEHTZU', 1.5), 'SCHRITTE_FELIX': D('F16', -.4), 'SCHRANK2': D('SCHRITTE', 3.1), 'MORGEN': D('MORGEN', -.4), 'ROHR2': D('MORGEN', 6.6)}
SCH = []; ROH = sorted(set(map(tuple, json.load(open(B + '/schritte-roh.json'))))); SN = [t for t, *_ in json.load(open(B + '/szenen-roh.json'))]
for t, f, fu, x, y, z, o in ROH:
    if any(q[1] == f and q[2] != fu and abs(q[0] - t) < .13 for q in ROH) or any(abs(t - s) < .05 for s in SN): continue   # beide Fuesse zugleich oder direkt am Schnitt: Umstellen, kein Schritt
    if f == 'f': continue                      # Felix hoert man nie, erst am Schluss (SCHRITTE_FELIX)
    b = {'aula': 'holz', 'klasse': 'holz', 'flur': 'stein', 'treppe': 'treppe', 'gang': 'stein', 'raum': 'stein'}[o]
    SCH.append([t, b, round(max(-.5, min(.5, x*.45)), 2), {'aula': .55, 'flur': .55, 'treppe': .5, 'gang': .45, 'raum': .4, 'klasse': .5}[o]])
P['schritte'] = SCH; json.dump(P, open(B + '/plan.json', 'w'), ensure_ascii=False); print(len(P['ton']), 'Ereignisse,', len(SCH), 'Schritte,', len(SZ), 'Orte'); print(SZ)
