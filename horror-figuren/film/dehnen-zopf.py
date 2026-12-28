"""Fassung 5: 1,25 s (30 Bilder) mehr Zeit unter dem Bett, eingefuegt in der Pause nach "Staub.". Aufruf: python3 dehnen-zopf.py <build-ordner>"""
import json, sys
B = sys.argv[1]; T, D = 33.17, 1.25; P = json.load(open(f'{B}/plan.json'))
if not P.get('gedehnt'):
    f = lambda x: round(x + D, 3) if x > T else x
    for z in P['zeilen'].values():
        if z['a'] < T < z['b'] and 'offen' in z:
            i = int((T - z['a']) * P['fps'])
            for k in ('offen', 'zaehne'): z[k][i:i] = [0] * round(D * P['fps'])
        z['a'], z['b'] = f(z['a']), f(z['b'])
        for w in z.get('w', []): w['a'], w['b'] = f(w['a']), f(w['b'])
    for u in P['unter']: u['a'], u['b'] = f(u['a']), f(u['b'])
    P['ende'], P['dauer'], P['gedehnt'] = f(P['ende']), f(P['dauer']), [T, D]; json.dump(P, open(f'{B}/plan.json', 'w'), ensure_ascii=False)
print('Dauer', P['dauer'])
