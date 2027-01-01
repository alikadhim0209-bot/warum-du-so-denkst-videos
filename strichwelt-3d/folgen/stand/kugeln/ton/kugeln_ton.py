"""Geraeuschplan der Folge kugeln -> ../src/kugeln.ton.json. Zeiten haengen an den Woertern (an), damit die echte Stimme nichts verschiebt."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); W = json.load(open(H + '/../src/kugeln.zeit.json'))['woerter']; E = json.load(open(H + '/../src/kugeln.zeit.json')).get('dauer', 71.13); L = []
z = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
def an(s, n=1):
    s = [z(x) for x in s.split()]; A = [z(w['w']) for w in W]; T = [i for i in range(len(A)) if A[i:i + len(s)] == s]; return W[T[n - 1]]['t']
def e(t, nm, l, d=None, vorn=0, seed=None, pan=None, **o):
    x = dict(t=round(t, 3), name=nm, laut=l)
    if d: x['dauer'] = round(d, 3)
    if o: x['optionen'] = o
    if vorn: x['vorn'] = True
    if seed is not None: x['seed'] = seed
    if pan is not None: x['pan'] = pan
    L.append(x)
def bett(n, a, b, l, ein=None, aus=None, **o):
    x = dict(name=n, von=round(a, 3), bis=round(b, 3), laut=l)
    if ein is not None: x['ein'] = ein
    if aus is not None: x['aus'] = aus
    if o: x['optionen'] = o
    L.append(x)
mu = lambda a, b, l, art, **k: bett('klangteppich', a, b, l, art=art, **k)
# Orte
bra, zei, alo, mm, jz = an('Kapitän'), an('Und die Zeit'), an('Also zieht'), an('Das Schiff', 2), an('Jetzt')
pm, t1, t2, gae, wen = an('Pumpe'), an('Erst tausend'), an('eine Million'), an('Brack', 3), an('Wenn')
tag, n1, tag2, n2, ud, bl, wo, sch, bri, mee = an('Ein Tag'), an('Nichts'), an('Noch ein'), an('Nichts', 2), an('Und dann', 2), an('blubb'), an('Das Wasser'), an('Und ein ganzes'), an('bricht'), an('Meer')
jk, lu, mi, vor, wer, don, com, ub, mes, gab, mue, nil, sal = an('fast nur') - .12, an('Luft'), an('Millionen'), an('Vor über'), an('Und wer'), an('Donald'), an('Comic'), an('Und Brack'), an('Messer'), an('Gabel'), an('und seine Mütze'), an('Nils reicht'), an('Salz')
pe, sn, ham = an('peng'), an('Das Seil'), an('singt')
bett('moewen', 0, mm - .05, -25, ein=.02); bett('moewen', jz, tag, -26); bett('see', tag, bl + .1, -31); bett('see', sch, jk, -25); bett('moewen', bri, jk, -25); bett('moewen', vor, E, -25)
mu(0, bra, -21, 'verspielt', ein=.03); mu(zei, alo, -22, 'spannung'); mu(alo, pe - .32, -18, 'treibend', aus=.06); mu(jz, gae, -21, 'verspielt'); mu(tag, n2, -25, 'ruhig'); mu(wo - .1, sch - .1, -19, 'spannung', aus=.08); mu(jk, vor, -23, 'ruhig'); mu(vor, ub, -22, 'verspielt'); mu(ub, E - .35, -22, 'verspielt')
# 1 Kugeln prasseln aus dem Sack
e(0, 'papier', -5, 1.2, art='zeitung')
for i in range(15): e(.05 + i * .115, 'plopp', -9 - .25 * i, seed=i, hoehe=.9 + .09 * ((i * 5) % 9), pan=((i * 7) % 11 - 5) / 9)
e(1.83, 'aufprall', -12, .5, art='dumpf'); e(2.6, 'wusch', -12); e(3.7, 'wusch', -14, hoehe=1.2); e(4.68, 'wusch', -11, hoehe=.9); e(an('Kügelchen'), 'plopp', -5, hoehe=1.3); e(an('Kügelchen') + .1, 'glitzer', -15, .8)
# 2 Brack
e(bra - .08, 'wusch', -12, hoehe=.8); e(an('prustet'), 'lachen', -4, 1.1, art='mann', seed=0); e(an('heben'), 'knarzen', -13); e(an('kitzeln'), 'plopp', -11); e(an('kitzeln') + .25, 'lachkurz', -11); e(an('Er hat'), 'wusch', -9, hoehe=.6); e(an('größten'), 'spannung', -7, seed=0, hoehe=.8); e(an('Kran'), 'metall', -6, hoehe=.6); e(an('Kran') + .05, 'einschlag', -8, 1., art='tief')
# 3 Zeit
for i in range(2): e(zei + .02 + i * .62, 'klick', -6, hoehe=.8 + .1 * i)
e(an('drängt'), 'ding', -12, hoehe=.8); e(an('Im Schiff'), 'sprudeln', -11, 1.4); e(an('vergammelt'), 'glibber', -8, seed=1); e(an('vergammelt') + .5, 'blubb', -8, hoehe=.8); e(an('Und aus'), 'platschen', -10, .9); e(an('Trinkwasser'), 'strahl', -12, 1.1); e(an('Stadt'), 'tropfen', -7); e(an('Stadt') + .2, 'schluck', -12)
# 4 Zug bis zum Riss: lauter, dann fast still, dann Knall in drei Schichten
e(alo + .3, 'schalter', -6); e(alo + .35, 'motor', -12, 3., art='lkw'); e(sn, 'spannung', -6, seed=0); e(an('knirscht'), 'spannung', -4, hoehe=.85); e(an('knirscht') + .5, 'knarzen', -7, hoehe=.8); e(ham, 'spannung', -4, hoehe=1.3); e(ham + .2, 'knarzen', -9, hoehe=1.5)
for i in range(3): e(ham + .1 + i * .3, 'klick', -9, hoehe=1.3)
e(pe, 'seilriss', 3, vorn=1); e(pe, 'stahl', 2, vorn=1); e(pe, 'einschlag', 1, 1.5, vorn=1, art='tief'); e(pe + .16, 'wusch', -4, hoehe=.7); e(pe + .42, 'platschen', -3, seed=0); e(pe + .5, 'einschlag', -4, 1., art='tief'); e(pe + .6, 'schreck', -8)
e(an('bewegt') - .05, 'druck', -9); bett('sprudeln', an('bewegt'), jz, -22); e(an('Millimeter'), 'knarzen', -12, hoehe=.6); e(an('Millimeter') + .5, 'blubb', -9)
# 5 Pumpe
e(jz, 'wusch', -12); e(an('Nils', 1) + .2, 'klick', -10); e(an('Schlauch'), 'sprudeln', -9, 1.2); e(an('Schlauch') + .7, 'blubb', -10); e(pm + .3, 'schalter', -3); e(pm + .36, 'motorstart', -11, .9); e(pm + .5, 'pumpen', -10, 2.3)
for i in range(7): e(t1 + .1 + i * .13, 'plopp', -11, seed=i, hoehe=1 + .07 * i, pan=(i % 3 - 1) * .5)
e(an('tausend'), 'ding', -8); e(an('tausend') + .72, 'sprudeln', -9, .6)
for i in range(16): e(t2 - .2 + i * .075, 'plopp', -10, seed=i, hoehe=1 + .05 * i, pan=(i % 5 - 2) * .35)
e(an('Million'), 'kasse', -7, 1.); e(an('Million') + .02, 'ding', -8, hoehe=1.3)
e(gae - .02, 'gaehnen', -4, min(1.75, wen - gae + .25)); e(wen, 'wusch', -15, hoehe=.9); e(an('fresse'), 'aufprall', -10, .4, art='dumpf'); e(an('Mütze'), 'plopp', -6, hoehe=.8); e(an('Mütze') + .1, 'ding', -13, hoehe=.9)
# 6 Warten
for a, n in ((tag, n1), (tag2, n2)):
    e(a, 'stoppuhr', -10, n - a - .15); e(a + .25, 'wusch', -13, hoehe=.6); bett('grillen', a + .35, n - .2, -23, ein=.2, aus=.2)
e(n1 + .15, 'tropfen', -9, seed=0); e(tag2 + .35, 'schnarchen', -5, 1.4); e(n2 + .1, 'tropfen', -9, seed=1); e(bl, 'blubb', 4, vorn=1); e(bl + .12, 'tropfen', -12, seed=1)
# 7 Aufstieg: Grollen waechst, kurz Luft holen, Durchbruch
e(wo, 'grollen', -8, 3.4, hoehe=.7); e(wo + .1, 'sprudeln', -7, 1.4, hoehe=.7); e(an('wölbt'), 'flut', -9, 1.4); e(an('wölbt') + .1, 'spannung', -9, hoehe=.6); e(an('wölbt') + .2, 'luftholen', -11, .6)
e(sch - .2, 'platschen', -4, seed=0, hoehe=.7); e(sch, 'flut', -6, bri - sch - .3); e(sch + .3, 'knarzen', -5, hoehe=.5); e(bri - .55, 'herz', -12, .45)
e(bri - .06, 'einschlag', 4, 2., vorn=1, art='tief'); e(bri - .06, 'platschen', 4, vorn=1, seed=0, hoehe=.7); e(bri - .04, 'druck', 3, vorn=1, hoehe=.8); e(bri, 'flut', 1, jk - bri - .05, vorn=1); e(bri + .2, 'grollen', -5, 2., hoehe=.8); e(mee - .15, 'horn', -4, 1.55); e(bri + .5, 'metall', -7, hoehe=.5); e(mee + .25, 'knarzen', -7, hoehe=.5)
for i in range(6): e(mee + .3 + i * .14, 'tropfen', -12, seed=i, hoehe=1.2)
# 8 Schnitt
bett('sprudeln', jk, vor, -25); e(jk, 'druck', -11); e(lu - .5, 'plopp', -5, hoehe=.7); e(lu, 'glitzer', -11, 1.); 
for i in range(6): e(mi - .2 + i * .17, 'blubb', -12, seed=i, hoehe=.9 + .08 * (i % 5), pan=(i % 5 - 2) * .4)
e(mi + .1, 'strahl', -9, 1.2); e(mi, 'sprudeln', -7, 1.2); e(mi + .1, 'wusch', -10, hoehe=.7); e(an('heben', 2), 'knarzen', -6, hoehe=.5); e(an('heben', 2) + .05, 'einschlag', -6, 1.2, art='tief'); e(an('Frachter'), 'grollen', -11, .8)
# 9 Zeitung und Heft
e(vor - .05, 'papier', -5, art='zeitung'); e(an('so wirklich'), 'wusch', -15); e(an('so wirklich') - .45, 'papier', -9, .6, seed=0); e(an('gehoben'), 'stempel', -5); e(wer + .17, 'wusch', -10); e(wer + .25, 'papier', -3, seed=0); e(an('fünfzehn'), 'klick', -10); e(don - .1, 'blaettern', -3, seed=0); e(don + .33, 'plopp', -5, vorn=0, hoehe=.8); e(com - .03, 'aufprall', -3, .4, art='dumpf'); e(com - .02, 'papier', -8, .4); e(com + .1, 'tada', -14, 1.)
# 10 Muetze mit Salz
e(ub, 'knarzen', -12); e(ub + .25, 'holzball', -13, 1.6); e(an('Deck'), 'metall', -13, hoehe=1.3); e(mes, 'besteck', -4); e(gab, 'besteck', -5, hoehe=1.1); e(mue + .1, 'wusch', -10); e(mue + .35, 'ding', -9); e(an('Mütze', 2) + .1, 'seufzer', -10, .8); e(nil + .2, 'wusch', -14)
for i in range(4): e(sal - .05 + i * .16, 'rassel', -11, .14, seed=i, hoehe=1.5)
e(sal + .36, 'kau', 0, 1., vorn=1); e(sal + .42, 'matsch', -8); e(sal + .7, 'schluchzen', -9, .4, seed=0); e(sal + .95, 'lachen', -12, .3, art='mann', seed=1)
L = [x for x in L if x.get('t', x.get('von')) < E - .05]; L.sort(key=lambda x: x.get('t', x.get('von')))
T = sorted({0, E} | {x['t'] for x in L if 't' in x and x['laut'] >= -13}); g = [(round(a, 1), round(b - a, 1)) for a, b in zip(T, T[1:]) if b - a > 3]; print(len(L), 'Eintraege, Luecken ueber 3 s:', g)
json.dump(L, open(H + '/../src/kugeln.ton.json', 'w'), ensure_ascii=False, indent=0)
