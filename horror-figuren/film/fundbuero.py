"""Zeitplan fuer "Er will etwas abholen, das ich erst morgen verliere" -> web/plan-fundbuero.json
Ohne Aufnahmen: geschaetzte Sprechzeiten (13 Zeichen je Sekunde). Mit Aufnahmen: film/stimme/fundbuero.json = {"Z1": {"dauer": s, "w": [{"t","a","b","p"}]}, ...}, dann passt sich jede Einstellung an die echten Wortzeiten an.
Aufruf: python3 film/fundbuero.py [ausgabe.json]"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from fundbuero_daten import S
WER = {'Erzählstimme': 'erz', 'Nele': 'nele', 'Der Fremde': 'fremder', 'Ruth': 'ruth', 'Der Fremde (mit Neles Stimme)': 'fremder'}
FPS, PAUSE, VOR = 30, .55, .22          # Luft je Zeile, davon VOR davor
SPAET = {6: 0, 25: .5, 45: .6, 46: .7, 50: .5, 51: 0, 52: .9, 57: 1.2, 60: .7, 61: .9, 64: 0, 69: .15, 70: .9, 71: .25, 74: .9, 77: .9, 79: .5, 84: 1.0, 85: .6, 87: 1.75, 91: 2.0, 93: 1.6, 97: .5, 98: 1.2, 102: .8, 105: .3}   # so lange ist das Bild stumm, bevor gesprochen wird
echt = json.load(open(H + '/stimme/fundbuero.json')) if os.path.exists(H + '/stimme/fundbuero.json') else {}
r = lambda x: round(x*FPS)/FPS
def worte(text, a, wer):   # geschaetzte Wortzeiten
    T = text.split(); g = [len(w) + 1.6 + (3.2 if w[-1] in '.!?…' else 1.4 if w[-1] in ',:' else 0) for w in T]; d = len(text)/13; s = d/sum(g); out = []
    for w, q in zip(T, g): e = q*s; b = a + e*(.62 if w[-1] in '.!?…' else .80 if w[-1] in ',:' else .97); out.append(dict(t=w, a=round(a, 3), b=round(b, 3))); a += e
    return out, d
KLEBT = set('der die das den dem des ein eine einen einem einer mein meine meinem meiner meinen dein deine ihr ihre ihren ihrem sein seine im in am an auf zu zum zur mit von vom vor für bei nach hinter unter über und oder aber dass wenn wie so sehr noch nicht nur guten was wo wer sie er es ich man sich doch erst jeder jede null zweimal'.split())
def unter(w, wer):   # Untertitel: ganze Sinnstuecke; zu lange werden an der besten Stelle geteilt, nie zwischen Woertern, die zusammengehoeren
    L = []; c = []
    lang = lambda x: len(' '.join(q['t'] for q in x))
    def teile(c):
        if lang(c) <= 38: return [c]
        k = min(range(1, len(c)), key=lambda i: abs(lang(c[:i]) - lang(c[i:])) + (14 if c[i-1]['t'].lower().strip(',.') in KLEBT else 0) + (-10 if c[i-1]['t'][-1] == ',' else 0))
        return teile(c[:k]) + teile(c[k:])
    for q in w:
        if c and (c[-1]['t'][-1] in '.!?…:' or (c[-1]['t'][-1] == ',' and lang(c) > 16)): L += teile(c); c = []
        c.append(q)
    if c: L += teile(c)
    if len(L) > 1 and L[0][-1]['t'] == '…': L[1] = L[0] + L[1]; L = L[1:]
    return [dict(a=c[0]['a'], b=round(max(c[-1]['b'] + .12, c[0]['a'] + .5), 3), t=' '.join(x['t'] for x in c), wer=wer, w=[[x['t'], x['a'], x['b']] for x in c]) for c in L]
t = 0.; n = 0; z = 0; teil = 0; B = []; Z = {}; U = []; TE = []
for s in S:
    if s[0] == 'TEIL': TE.append(dict(teil=s[1], a=r(t))); teil = s[1]; continue
    if s[0] != 'B': continue
    n += 1; a = t; x = a + SPAET.get(n, 0); ids = []
    for rolle, text in s[3]:
        z += 1; k = f'Z{z}'; rein = re.sub(r'\s*\[[^\]]*\]\s*', '', text); wer = WER[rolle]; x += VOR
        if k in echt: w = [{**q, 'a': round(q['a'] + x, 3), 'b': round(q['b'] + x, 3), **({'p': [[p[0], round(p[1] + x, 3), round(p[2] + x, 3)] for p in q['p']]} if q.get('p') else {})} for q in echt[k]['w']]; d = echt[k]['dauer']
        else: w, d = worte(rein, x, wer)
        Z[k] = dict(wer=wer, a=round(x, 3), b=round(x + d, 3), bild=n, t=rein, w=w, **({'neles': 1} if 'Neles' in rolle else {})); ids.append(k); U += unter(w, 'nele' if 'Neles' in rolle else wer); x += d + PAUSE - VOR
    d = max(s[4] + sum(Z[k]['b'] - Z[k]['a'] + PAUSE for k in ids), x - a, 1.5); d = r(d); B.append(dict(n=n, a=r(a), d=d, g=s[1], teil=teil, z=ids)); t = r(a + d)
for q, u in zip(U, U[1:]): q['b'] = min(q['b'], u['a'])
aus = sys.argv[1] if len(sys.argv) > 1 else H + '/../web/plan-fundbuero.json'
json.dump(dict(fps=FPS, dauer=r(t), echt=bool(echt), teile=TE, bilder=B, zeilen=Z, unter=U), open(aus, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'{n} Bilder, {z} Zeilen, {int(t//60)}:{t%60:04.1f}', [(q['teil'], q['a']) for q in TE], 'echte Stimmen' if echt else 'geschaetzt')
