"""Zusaetzliche Kopplungen deutsche Zeit -> Filmzeit, wo das deutsche Verb hinten steht und die Handlung sonst zu frueh kaeme.
python3 feinanker.py [ZIEL.json ...]: traegt sie in <k>.de.json ein (mehrfach aufrufbar)."""
import json, sys, os
FEIN = {'tacho': [(3.95, 3.42), (23.0, 21.95), (25.9, 24.35), (26.75, 24.85), (27.35, 25.65)], 'kralle': [(5.95, 5.05)]}
def rein(p):
    k = os.path.basename(p).split('.')[0]; d = json.load(open(p)); A = [tuple(a) for a in d['anker']]
    A = sorted({a for a in A if all(abs(a[0] - f[0]) > (.25 if k == 'tacho' and f[0] > 25 else .12) for f in FEIN.get(k, []))} | set(FEIN.get(k, [])))
    assert all(b[0] > a[0] and b[1] > a[1] for a, b in zip(A, A[1:])), p
    d['anker'] = A; json.dump(d, open(p, 'w')); print(p, len(A), 'Tempo', round(min((b[1]-a[1])/(b[0]-a[0]) for a, b in zip(A, A[1:])), 2), round(max((b[1]-a[1])/(b[0]-a[0]) for a, b in zip(A, A[1:])), 2))
if __name__ == '__main__': [rein(p) for p in sys.argv[1:]]
