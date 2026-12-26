"""Stille vor den Schreckmomenten: schiebt Pausen in den fertigen Zeitplan (nach plan.py und laute.py, genau einmal).
python3 film/rn-pause.py <build>   aendert plan.json und spur_*.wav; ein zweiter Aufruf tut nichts"""
import json, sys, numpy as np, soundfile as sf
B = sys.argv[1]; p = json.load(open(B + '/plan.json')); Z = p['zeilen']
if p.get('pausen'): sys.exit('schon eingesetzt')
x, SR = sf.read(B + '/spur_erz.wav'); m = np.convolve(x**2, np.ones(480)/480, 'same'); q = Z['E5']['w'][8]['a']; i = int((q - .09)*SR); t1 = (i + int(np.argmin(m[i:int((q + .09)*SR)])))/SR
L = [(t1, 1.9),                      # "Und alle elf schauen" ... Stille, Schlag, alle schauen hoch ... "zu dir hoch."
     (Z['HEBT']['a'] - .05, .4),     # vor dem Blick in die Maske
     (Z['TUER']['a'] - .05, .3), (Z['TUER']['b'] + .05, .5),   # vor und nach der Haustuer
     (Z['SCHLUSS']['a'] - .025, 1.2)]   # der stumme Schrei, dann Oma
for t, g in sorted(L, reverse=True):
    ka = lambda v: v + g if v > t - .07 else v
    kb = lambda v: v + g if v > t + .07 else v
    def lauf(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == 'a': o[k] = round(ka(v), 3)
                elif k == 'b': o[k] = round(kb(v), 3)
                elif k == 'p': o[k] = [[r[0], round(ka(r[1]), 3), round(kb(r[2]), 3), *r[3:]] for r in v]
                elif k not in ('offen', 'zaehne'): lauf(v)
        elif isinstance(o, list): [lauf(v) for v in o]
    lauf(p['zeilen']); lauf(p['unter']); p['ende'] = round(p['ende'] + g, 3); p['dauer'] = round(p['dauer'] + g, 3)
    for n in ('erz', 'du', 'oma', 'kammer'):
        y = sf.read(f'{B}/spur_{n}.wav')[0]; i = int(t*SR); y = np.concatenate([y[:i], np.zeros(int(round(g*SR))), y[i:]]); 
        if n == 'erz': f = 240; y[i - f:i] *= np.linspace(1, 0, f); j = i + int(round(g*SR)); y[j:j + f] *= np.linspace(0, 1, f)
        sf.write(f'{B}/spur_{n}.wav', y, SR)
p['pausen'] = [[round(a, 3), b] for a, b in L]; json.dump(p, open(B + '/plan.json', 'w'), ensure_ascii=False); print('Dauer', p['dauer'], p['pausen'])
