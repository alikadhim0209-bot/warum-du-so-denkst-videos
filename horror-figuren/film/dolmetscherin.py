"""Zeitplan fuer "Uebersetz das nicht. Er sitzt neben dir." -> web/plan-dolmetscherin.json. Laengen aus bau/dolmetscherin-buch, Sprechzeiten geschaetzt (13 Zeichen je Sekunde).
unter = was unten steht. UT = Stellen, an denen das mit Absicht nicht stimmt (nicht verbessern). lippen = stumme Lippensaetze, ohne Untertitel. Aufruf: python3 film/dolmetscherin.py"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../bau/dolmetscherin-buch'); sys.path.insert(0, H); sys.dont_write_bytecode = True
from rechne import S, dur
from importlib import util
WER = {'Samira (erzählt)': 'erz', 'Samira': 'samira', 'Reuter': 'reuter', 'Martin': 'martin'}; FARBE = dict(erz='erz', samira='lea', reuter='fahrer', martin='frau')
FPS, PAUSE, VOR = 30, .55, .20; r = lambda x: round(x*FPS)/FPS
ANTEIL = {25: .2, 29: .4, 61: .5, 93: .5, 96: .2}
# Untertitel mit Absicht anders: {Bild: {Zeile im Bild: Liste der Woerter oder None = nichts}}
UT = {53: {1: None}, 56: {0: 'Ich frage, ob noch jemand da war. Er sagt:'}, 67: {0: 'Wer den Satz nachspricht, neben dem sitzt er. Such ihn neben mir.'}, 83: {0: None}, 92: {0: 'Wenn du den Satz irgendwo siehst: Lies ihn.'}, 93: {0: 'Da fehlt noch ein Satz.'}, 94: {0: 'Das schreibe ich.'}, 95: {0: None}, 96: {0: 'Schau nach unten.'}}
LR = {68, 73, 80}   # Reuters Lippen, sonst Martins
LIP = {37: 'nach0', 46: 'ende', 12: 'mit', 13: 'mit', 36: 'mit', 49: 'mit', 80: 'mit'}   # sonst ab .30 s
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
def anders(w, text):   # gleiche Woerter behalten ihre Zeit, fehlende fallen weg, neue teilen sich die Zeit
    T = text.split(); rein = lambda x: x.strip('.,:!?').lower(); out = []; i = 0
    for k, t in enumerate(T):
        j = next((j for j in range(i, len(w)) if rein(w[j]['t']) == rein(t)), None)
        if j is not None: out.append(dict(w[j], t=t)); i = j + 1
        else: a = out[-1]['b'] + .02 if out else w[0]['a']; e = w[i]['a'] if i < len(w) else w[-1]['b']; out.append(dict(t=t, a=a, b=max(a + .12, e)))
    return out
t = 0.; B = []; Z = {}; U = []; TE = []; LI = {}; z = 0
for s in S:
    if s[0] == 'T': TE.append(dict(teil=s[1], a=r(t))); continue
    if s[0] != 'B': continue
    b = s[1]; n = b['n']; d = r(dur(b)); L = [(WER[w], x, len(x)/13) for w, reg, x in b['zeilen']]; pause = .80 if n == 11 else PAUSE
    frei = d - sum(q + pause for *_, q in L) - b['still']; x0 = t + VOR + max(0, frei)*ANTEIL.get(n, .7); ids = []
    for i, (wer, x, q) in enumerate(L):
        z += 1; k = f'Z{z}'; w = worte(x, x0, q); Z[k] = dict(wer=wer, bild=n, a=round(x0, 3), b=round(x0 + q, 3), t=x, w=w); ids.append(k); neu = UT.get(n, {}).get(i, x)
        if neu is not None:
            uu = unter(anders(w, neu) if neu != x else w, wer)
            if n == 11 and i == 1: uu = [dict(a=w[0]['a'], b=round(w[-1]['b'] + 1.0, 3), wer=FARBE[wer], w=[[q_['t'], q_['a'], q_['b']] for q_ in w])]
            U += [dict(u, n=n) for u in uu]
        x0 += q + pause
    if ids and Z[ids[-1]]['b'] > t + d + .01: print('zu lang', n)
    if b['lip']:
        x = b['lip']; art = LIP.get(n, 'start'); a, e = (Z[ids[0]]['a'] - .16, Z[ids[0]]['b'] - .10) if art == 'mit' else (Z[ids[-1]]['b'] + .35, t + d - .15) if art == 'ende' else (Z[ids[0]]['b'] + .20, t + d - .30) if art == 'nach0' else (t + .30, t + d - .35)
        q = min(e - a, len(x)/(8.6 if n == 7 else 12)); LI[str(n)] = dict(wer='reuter' if n in LR else 'martin', a=round(a, 3), b=round(a + q, 3), cps=round(len(x)/q, 1), t=x, w=worte(x, a, q))
    B.append(dict(n=n, a=r(t), d=d, g=b['g'], view=b['view'], z=ids)); t = r(t + d)
for q, u in zip(U, U[1:]): q['b'] = min(q['b'], u['a'])
json.dump(dict(fps=FPS, dauer=r(t), echt=False, teile=TE, bilder=B, zeilen=Z, unter=U, lippen=LI, absicht=sorted(UT) + [97]), open(H + '/../web/plan-dolmetscherin.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(B), 'Bilder', z, 'Zeilen', f'{int(t//60)}:{t%60:04.1f}', TE); print('Lippen', {n: (q['wer'], q['cps'], round(q['b'] - q['a'], 1)) for n, q in LI.items()})
for u in U:
    if u['n'] in UT or u['n'] == 11: print(u['n'], ' '.join(x[0] for x in u['w']), round(u['a'], 2), round(u['b'], 2))
