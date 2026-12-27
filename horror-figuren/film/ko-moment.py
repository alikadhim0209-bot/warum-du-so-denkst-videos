"""Setzt den abgeschnittenen Anfang von "Moment." (Zeile M3) wieder vor die Zeile; alle Zeiten danach bleiben gleich. Nach plan.py, vor laute.py: python3 ko-moment.py <build>"""
import json, sys, numpy as np, soundfile as sf
B = sys.argv[1]; P = json.load(open(f'{B}/plan.json')); z = P['zeilen']['M3']; x, SR = sf.read(f'{B}/roh_mann.wav'); y = sf.read(f'{B}/spur_mann.wav')[0]
if P.get('moment'): sys.exit('schon eingesetzt')
t = z['a']; d = z['b'] - t; alt = y[int(t*SR):int(t*SR) + int(d*SR)]
# Lage der alten Zeile in der Rohaufnahme auf die Probe genau
s = alt[int(.3*SR):int(1.3*SR)]; lo = int(17.2*SR); such = x[lo:int(19.8*SR)]; n = 1 << 18; c = np.fft.irfft(np.fft.rfft(such, n)*np.conj(np.fft.rfft(s, n)), n)[:len(such) - len(s)]; a0 = lo + int(c.argmax()) - int(.3*SR)
roh = x[a0:a0 + len(alt)]; g = .115/np.sqrt(np.mean(np.sort(roh**2)[-len(roh)//2:])); a1 = int(17.115*SR); V = a0 - a1; f = 480
neu = x[a1:a0 + int(.45*SR)]*g; neu = np.tanh(neu*1.15)/1.15; neu = np.tanh(neu*1.2)/1.2; neu[:f] *= np.linspace(0, 1, f); h = np.interp(np.arange(len(neu))/SR, [0, .60, .75], [.75, .75, 1]); neu *= h; i = int(t*SR) - V; probe = np.corrcoef(neu[-f:], y[i + len(neu) - f:i + len(neu)])[0, 1]
print('Versatz', round(V/SR, 3), 's, Naht passt zu', round(float(probe), 4)); assert probe > .99; y[i:i + len(neu)] = neu; sf.write(f'{B}/spur_mann.wav', y, SR)
v = V/SR; k = round(v*P['fps']); z['a'] = round(t - v, 3); P['zeilen']['stopp']['b'] = z['a']; w = z['w'][0]; w['a'] = round(z['a'] + .05, 3); w['b'] = round(z['a'] + .05 + .42, 3); w.pop('p', None); z['offen'] = [0]*k + z['offen']; z['zaehne'] = [0]*k + z['zaehne']
for u in P['unter']:
    if u['t'].startswith('Moment'): u['a'] = w['a']; print(u)
P['moment'] = 1; json.dump(P, open(f'{B}/plan.json', 'w'), ensure_ascii=False)
