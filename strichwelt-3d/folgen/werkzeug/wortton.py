"""Geraeusche an Woertern festmachen: nach der echten Aufnahme nur das Skript neu laufen lassen, alles sitzt wieder.
T = Ton('saft'); an=T.an; T.e(an('Keks',2),'plopp',-9); T.bett('raumton',0,T.E,-34); T.fertig()"""
import json, re, pathlib
Z = pathlib.Path(__file__).resolve().parents[1]
class Ton:
    def __init__(s, k):
        s.k, s.L = k, []; z = json.load(open(Z/f'arbeit/{k}/src/{k}.zeit.json')); s.w, s.E = z['woerter'], z['dauer']
    def _s(s, f, n):
        r = lambda q: re.sub(r"[^a-z0-9']", '', q.lower()); F = [r(q) for q in f.split()]; k = 0
        for i in range(len(s.w) - len(F) + 1):
            if all(r(s.w[i+j]['w']) == q for j, q in enumerate(F)):
                k += 1
                if k == n: return i, len(F)
        raise KeyError(f'{f} #{n}')
    def an(s, f, n=1): return s.w[s._s(f, n)[0]]['t']
    def ende(s, f, n=1): i, l = s._s(f, n); return s.w[i+l-1]['e']
    def e(s, t, nm, l, d=None, vorn=0, seed=None, pan=None, **o):
        x = dict(t=round(max(0, t), 3), name=nm, laut=l)
        if d: x['dauer'] = round(d, 3)
        if o: x['optionen'] = o
        if vorn: x['vorn'] = True
        if seed is not None: x['seed'] = seed
        if pan is not None: x['pan'] = pan
        s.L.append(x)
    def bett(s, n, a, b, l, ein=None, aus=None, **o):
        x = dict(name=n, von=round(max(0, a), 3), bis=round(b, 3), laut=l)
        if ein is not None: x['ein'] = ein
        if aus is not None: x['aus'] = aus
        if o: x['optionen'] = o
        s.L.append(x)
    def fertig(s):
        s.L.sort(key=lambda x: x.get('t', x.get('von'))); json.dump(s.L, open(Z/f'arbeit/{s.k}/src/{s.k}.ton.json', 'w'), ensure_ascii=False, indent=0); print(len(s.L), 'Klaenge')
