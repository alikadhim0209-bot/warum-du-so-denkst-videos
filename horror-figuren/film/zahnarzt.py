"""Zeitplan fuer "Der Zahnarzt zaehlt 33 Zaehne" -> web/plan-zahnarzt.json. Laengen aus bau/zahnarzt-buch, Sprechzeiten geschaetzt (13 Zeichen je Sekunde).
Aufruf: python3 film/zahnarzt.py"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../bau/zahnarzt-buch'); sys.dont_write_bytecode = True
from rechne import S, dur
WER = {'Jonas (erzählt)': 'erz', 'Jonas': 'jonas', 'Der Arzt': 'arzt', 'Dr. Ilmrath (Telefon)': 'tel', 'Das Ding': 'ding'}; FARBE = dict(erz='erz', jonas='lea', arzt='fahrer', tel='frau', ding='zwei')
FPS, PAUSE, VOR = 30, .55, .20; r = lambda x: round(x*FPS)/FPS
ANTEIL = {10: .3, 26: .9, 72: .9, 88: .5}   # wie viel der freien Zeit vor dem Satz liegt (sonst .7)
def worte(text, a, d):
    T = text.split(); g = [len(w) + 1.6 + (4.6 if w[-1] in '.!?…' else 1.4 if w[-1] in ',:' else 0) for w in T]; s = d/sum(g); out = []
    for w, q in zip(T, g): e = q*s; b = a + e*(.66 if w[-1] in '.!?…' else .80 if w[-1] in ',:' else .97); out.append(dict(t=w, a=round(a, 3), b=round(b, 3))); a += e
    return out
KLEBT = set('der die das den dem des ein eine einen einem einer mein meine meinem meiner meinen dein deine ihr ihre ihren ihrem sein seine im in am an auf zu zum zur mit von vom vor für bei nach hinter unter über und oder aber dass wenn wie so sehr noch nicht nur was wo wer sie er es ich man sich doch erst jeder jede solange'.split())
def unter(w, wer):
    L = []; c = []; lang = lambda x: len(' '.join(q['t'] for q in x))
    def teile(c):
        if lang(c) <= 38: return [c]
        k = min(range(1, len(c)), key=lambda i: abs(lang(c[:i]) - lang(c[i:])) + (14 if c[i-1]['t'].lower().strip(',.') in KLEBT else 0) + (-10 if c[i-1]['t'][-1] == ',' else 0)); return teile(c[:k]) + teile(c[k:])
    for q in w:
        if c and (c[-1]['t'][-1] in '.!?…:' or (c[-1]['t'][-1] == ',' and lang(c) > 16)): L += teile(c); c = []
        c.append(q)
    if c: L += teile(c)
    return [dict(a=c[0]['a'], b=round(max(c[-1]['b'] + .14, c[0]['a'] + .5), 3), wer=FARBE[wer], w=[[x['t'], x['a'], x['b']] for x in c]) for c in L]
t = 0.; B = []; Z = {}; U = []; TE = []; z = 0
for s in S:
    if s[0] == 'T': TE.append(dict(teil=s[1], a=r(t))); continue
    if s[0] != 'B': continue
    b = s[1]; d = r(dur(b)); L = []
    for w, reg, x in b['zeilen']:
        q = len(x)/13
        if x.count('ig.') + x.count('hn.') > 1 or 'flat' in reg or w == 'Das Ding' or x.startswith('Eins. Zwei'): q += .22*max(0, x.count('.') - 1)
        L.append((WER[w], x, q))
    frei = d - sum(q + PAUSE for *_, q in L) - b['still']; x0 = t + VOR + max(0, frei)*ANTEIL.get(b['n'], .7); ids = []
    for wer, x, q in L:
        z += 1; k = f'Z{z}'; w = worte(x, x0, q); Z[k] = dict(wer=wer, bild=b['n'], a=round(x0, 3), b=round(x0 + q, 3), t=x, w=w); ids.append(k); U += [dict(u, n=b['n']) for u in unter(w, wer)]; x0 += q + PAUSE
    if ids and Z[ids[-1]]['b'] > t + d + .01: print('zu lang', b['n'])
    B.append(dict(n=b['n'], a=r(t), d=d, g=b['g'], view=b['view'], z=ids)); t = r(t + d)
for q, u in zip(U, U[1:]): q['b'] = min(q['b'], u['a'])
json.dump(dict(fps=FPS, dauer=r(t), echt=False, teile=TE, bilder=B, zeilen=Z, unter=U), open(H + '/../web/plan-zahnarzt.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(B), 'Bilder', z, 'Zeilen', f'{int(t//60)}:{t%60:04.1f}', TE)
