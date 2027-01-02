"""Wortzeiten fuer "Zwei Gefesselte im Keller": misst mit film/stimmpruefe.py und bessert die Stellen nach, an denen das Messlineal sich an Schluchzern, Zischen und gefluesterten Einzelbuchstaben vertut.
python3 film/keller-zeiten.py <ordner mit mp3 und zeiten.json> <keller-zeiten.json>
Regel: Liegt ein Wortanfang mehr als 0,35 s neben den mitgelieferten Zeiten, gelten fuer diesen Satz die mitgelieferten, aber auf echten Ton gezogen: Anfang und Ende nie in einer Pause, letztes Wort nie nach dem Ton.
Jeder Satz wird ausserdem gegen den Ton geprueft: liegt ein Wort ganz in einer Pause, steht es da."""
import json, os, sys
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stimmpruefe as sp
def nach(D, k, mess, alt):
    r = sp.huelle(sp.lies(f'{D}/{k}.mp3')); I = []
    for s, e in sp.laeufe(r > r.max() - 32):   # Toninseln, Pausen unter 50 ms zaehlen nicht
        if I and s - I[-1][1] < .05: I[-1][1] = e
        else: I.append([s, e])
    W = [list(w) for w in mess['w']]; d = max(abs(a[1] - b[1]) for a, b in zip(W, alt)); text = ''; ende = W[-1][2]
    if d > .35:
        W = [list(w) for w in alt]; text = f'{k}: mitgelieferte Zeiten genommen (Messung lag {d:.2f} s daneben)'
        for i, w in enumerate(W):
            a, b = min((q for q in I), key=lambda q: abs(q[0] - w[1])), min((q for q in I), key=lambda q: abs(q[1] - w[2]))
            if abs(a[0] - w[1]) < .14 and (not i or a[0] > W[i - 1][1] + .06): w[1] = a[0]
            if abs(b[1] - w[2]) < .14 and b[1] > w[1] + .05: w[2] = b[1]
        W[-1][2] = min(W[-1][2], ende) if W[-1][1] < ende - .1 else ende
        for w in W:   # Ende mitten in einer Pause: zurueck auf das Ende des Tons davor
            for (_, e), (s_, _) in zip(I, I[1:]):
                if s_ - e > .1 and w[1] + .05 < e and s_ < w[2] < s_ + .1: w[2] = e
            v = [e for s_, e in I if s_ < w[2] and e > w[1] + .05]
            if v and not any(s_ <= w[2] <= e for s_, e in I): w[2] = min(w[2], max(v, key=lambda e: e if e <= w[2] else -1))
        for p, q in zip(W, W[1:]): p[2] = min(p[2], q[1])
    stumm = lambda w: sum(max(0, min(w[2], e) - max(w[1], s)) for s, e in I) < .5*(w[2] - w[1])
    for i, w in enumerate(W):   # einzelnes Wort liegt in einer Pause, das mitgelieferte nicht
        vor = W[i - 1][2] if i else 0
        if stumm(w) and not stumm(alt[i]) and alt[i][1] >= vor: W[i] = list(alt[i]); text += f' {k}: „{w[0]}“ mitgeliefert'
        if i + 1 < len(W) and W[i][2] > W[i + 1][1]: W[i + 1][1] = min(W[i][2], W[i + 1][2] - .05)
    leer = [w[0] for w in W if stumm(w)]
    return dict(dauer=mess['dauer'], w=[[w, round(a, 3), round(b, 3)] for w, a, b in W]), text + (f'  {k}: liegt in einer Pause: {leer}' if leer else '')
if __name__ == '__main__':
    D, aus = sys.argv[1:3]; S, d = sp.saetze(D); TX = {k: ' '.join(w[0] for w in v) for k, v in S.items()}
    with Pool() as p: R = p.map(sp.einer, [(D, k, TX, S[k], d[k]) for k in sorted(S)], chunksize=1)
    Z = {}
    for k, m, t in R: Z[k], n = nach(D, k, m, S[k]); print(t + ('\n    ' + n if n else ''))
    json.dump(Z, open(aus, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print('geschrieben:', aus)
