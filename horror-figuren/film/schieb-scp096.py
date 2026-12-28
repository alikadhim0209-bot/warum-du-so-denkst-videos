"""Zeit einschieben, ohne die Stimmen anzufassen (Alis Aenderungen vom 28.12.): V1 beim Handy aufheben, V2 bei der Toetung.
python3 schieb-scp096.py <alter Bau> <neuer Bau>"""
import json, sys, wave
A, B = sys.argv[1:3]; V1, V2, C1, C2 = 1.0, 5.0, 104.6, 110.0
s = lambda t: round(t + (V1 if t >= C1 else 0) + (V2 if t >= C2 else 0), 4)
def lauf(x, k=None):
    if isinstance(x, dict): return {a: lauf(b, a) for a, b in x.items()}
    if isinstance(x, list):
        return [s(q) if i > 0 and isinstance(q, (int, float)) and i < 3 and isinstance(x[0], str) else lauf(q) for i, q in enumerate(x)]
    return s(x) if k in ('a', 'b', 'ende', 'dauer') and isinstance(x, (int, float)) else x
json.dump(lauf(json.load(open(A + '/plan.json'))), open(B + '/plan.json', 'w'), ensure_ascii=False)
for n in ('spur_ronja', 'spur_flo'):
    w = wave.open(f'{A}/{n}.wav'); p = w.getparams(); d = w.readframes(p.nframes); f = p.sampwidth * p.nchannels; i = lambda t: int(t * p.framerate) * f
    o = wave.open(f'{B}/{n}.wav', 'w'); o.setparams(p); o.writeframes(d[:i(C1)] + bytes(i(V1)) + d[i(C1):i(C2)] + bytes(i(V2)) + d[i(C2):]); o.close()
