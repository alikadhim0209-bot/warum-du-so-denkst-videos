"""Geschaetzte Wortzeiten OHNE Stimme (Regel: nur ElevenLabs, keine Ersatzstimme): baut Zeitplan, Untertitel und eine stille Spur.
Aufruf (in ton/): python3 stumm.py ../src/<folge>.text.json     Tempo an der echten Aufnahme von "pudding" (Enno) geeicht.
Spaeter ersetzt  neue_folge.sh KURZ enno AUFNAHME.mp3  die Zeiten; alles, was an plan.an('Wort') oder "wort" haengt, rutscht von selbst mit."""
import json, os, re, sys
import numpy as np, soundfile as sf
from stimme import gruppen, SR
pfad = sys.argv[1]; J = json.load(open(pfad)); name = os.path.basename(pfad).split('.')[0]; ziel = os.path.dirname(os.path.abspath(pfad)); k = J.get('faktor', 1.0)
W, S, t = [], [], 0.0
for i, s in enumerate(J['saetze']):
    a = t
    for w in s['text'].split():
        rein = re.sub(r'\W', '', w)
        if not rein: continue
        d = (0.086 + 0.048 * len(rein)) * k; z = w.rstrip('“”"')[-1:]; W.append(dict(t=round(t, 3), e=round(t + d * .92, 3), w=w, s=i)); t += d + (0.475 if z in '.!?' else 0.366 if z in ',:;' else 0) * k
    S.append(dict(t=round(a, 3), e=W[-1]['e'], text=s['text'])); t += s.get('pause', 0.28)
dauer = round(np.ceil((W[-1]['e'] + J.get('nachlauf', 1.3)) * 30) / 30, 4); U = gruppen(W, dauer); D = lambda x, p: json.dump(x, open(p, 'w'), ensure_ascii=False, indent=0)
D(dict(dauer=dauer, stimme='geschaetzt', woerter=W, saetze=S), f'{ziel}/{name}.zeit.json'); D(U, f'{ziel}/{name}.untertitel.json'); D(U, f'{ziel}/{name}.de.untertitel.json'); D(dict(dauer=dauer, anker=[[0, 0], [dauer, dauer]]), f'{ziel}/{name}.de.json')
for n in (name, name + '.de'): sf.write(f'{n}.stimme.wav', np.zeros(int(dauer * SR)), SR)
print(name, dauer, 's,', len(W), 'Woerter, geschaetzt, keine Stimme')
