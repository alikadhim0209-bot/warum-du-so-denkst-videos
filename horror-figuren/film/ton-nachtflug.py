"""Ton fuer "Ankunft in 47 Minuten": Stimmen, echte Geraeusche, Musik des Nutzers. Alle Klaenge stammen aus klaenge/ oder klaenge-nutzer/, nichts wird selbst erzeugt.   python3 ton-nachtflug.py <build>  -> roh.wav
Das Kabinenbrummen kommt nur stellenweise und sehr leise. Mit der Maske vor den Augen gibt es nur noch Schritte, Atem und Herz."""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D_ = P['dauer']; N = int(D_*SR); R = np.random.default_rng(5); F4 = np.float32
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge'); ND = os.environ.get('NUTZER', KD + '-nutzer'); TRITTE = next((s[1] for s in json.load(open(B + '/szenen.json')) if s[0] == 'tritte'), [])
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def raute(x, ein=.004, aus=.03):
    x = np.array(x, F4); a, b = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
_k = {}
def K(name, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.06, tempo=1):
    if name not in _k:
        x, s = sf.read(f'{KD}/{name}.ogg', dtype='float32'); x = x.mean(1) if x.ndim > 1 else x; x = x if s == SR else np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x); _k[name] = x/np.abs(x).max()
    x = _k[name][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    return raute(filt(x, lo, hi) if lo or hi else x, ein, aus)
RAUM = {'kabine': (.45, 3000, .13), 'durchsage': (.9, 3200, .20), 'kopf': (.9, 1800, .22)}; _r = {}
def fahne(ort, s):
    if (ort, s) not in _r: d, hell, _ = RAUM[ort]; g = np.random.default_rng(len(_r) + 3); z = np.arange(int(d*SR))/SR; h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 180, hell); h[:int(.006*SR)] = 0; _r[ort, s] = (h/np.sqrt((h**2).sum())).astype(F4)
    return _r[ort, s]
def leg(ziel, t, x, g=1, pan=0, ort='kabine', nass=1):
    l, r = np.sqrt((1 - pan)/2)*1.414, np.sqrt((1 + pan)/2)*1.414
    if ort and nass: w = RAUM[ort][2]*nass; y = np.stack([oaconvolve(x, fahne(ort, s))*w for s in (0, 1)], 1); y[:len(x), 0] += x*l; y[:len(x), 1] += x*r
    else: y = np.stack([x*l, x*r], 1)
    i = int(t*SR); a = max(0, -i); i = max(0, i); y = y[a:a + max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
D = lambda k, d=0: Z[k]['a'] + d
E = lambda k, d=0: Z[k]['b'] + d
W = lambda k, i, d=0: Z[k]['w'][i].get('roh', [Z[k]['w'][i]['a']])[0] + d   # Geraeusche liegen auf den Zeiten des Textplans
st, fx, bett, mus = (np.zeros((N, 2), F4) for _ in range(4)); HI = D('KLICK', .95); AUS = W('E6', 9, -.02); AN2 = W('E6', 13, -.05)
# ---------------------------------------------------------------- Stimmen
SPUR = {n: sf.read(f'{B}/spur_{n}.wav', dtype='float32')[0] for n in ('erz', 'stew', 'kind')}
for k, z in Z.items():
    if not z.get('w'): continue
    x = raute(SPUR[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .08)*SR)], .008, .04); t = z['a'] - .04
    if k == 'S0': leg(st, t, filt(x, 320, 3900)*1.25, 1, .1, 'durchsage', 1.2)                # Lautsprecher in der Decke
    elif k == 'S1': leg(st, t, x, 1.05, -.45, None)                                            # dicht am Ohr
    elif z['wer'] == 'kind': leg(st, t, x, 1, .28, 'kabine', .5)                               # sitzt rechts neben dir
    else: leg(st, t, x, 1, 0, 'kabine', .15)
h = st.mean(1)[::48]**2; q = np.hanning(121); h = np.sqrt(np.convolve(h, q/q.sum(), 'same')); duck = np.interp(np.arange(N), np.arange(len(h))*48, 1 - np.clip(h/.055, 0, 1)).astype(F4)[:, None]
# ---------------------------------------------------------------- Kabine: nur stellenweise, sehr leise
def brumm(a, b, g, ein=1.5, aus=1.2):
    for s in (0, 1):
        x = K('zug_innen_2', 1 + 4*s, min(20, 1 + 4*s + b - a), lo=70, hi=420, ein=ein, aus=aus); x = x/np.sqrt((x**2).mean())*.1; i = int(a*SR); x = x[:N - i]; bett[i:i + len(x), s] += x*g
brumm(.1, 8.5, .10, 2.5, 3); brumm(D('SCHUH', -1), D('GREIF', .5), .10); brumm(D('KLICK', -.6), HI, .11, .5, .05); brumm(D('REIHE', -1), AUS, .13, 1, .03); brumm(D('E10'), W('E11', 6), .12, 1, .05); brumm(D('ENDE', .9), D_ - 1.8, .12, .8, .6)
# ---------------------------------------------------------------- Geraeusche
G = lambda t, x, g, pan=0, nass=1, ort='kabine': leg(fx, t, x, g, pan, ort, nass)
G(.05, K('atem_mann', .3, 3.4, hi=3500, ein=.3, aus=.6), .10); G(W('E1', 9, .05), K('stoff', 0, .8), .10, .2); G(D('SCHUH', .1), K('schlag_tief', 0, 2.6, hi=700, aus=1), .20)
G(D('TICK', .1), K('kassettentaste_1', 0, .5, hi=2600), .05)
G(D('GREIF', .45), K('stoff', .5, 1.2), .08, .1); G(D('GREIF', .75), K('papier', .1, 1.6, aus=.3), .22, .1); G(W('E4', 6, -.15), K('papier', 1.9, 2.8), .10, .1)
klick = lambda t, g, pan=0: G(t, K('lichtschalter_2'), g, pan, 1.4)
klick(HI - .03, .34); G(HI, K('schlag_tief', 0, 2.4, hi=500, aus=1), .16)
for (t, a) in ((W('E5', 8, .05), .10), (D('REIHE', .45), .13), (D('E6', .4), .12), (D('STILLE', .45), .30)): G(t, K('stoff', 1.0, 1.75, lo=500), a, -.2)
for k, (t, z) in enumerate(TRITTE):                          # Absaetze auf Teppich: gedaempft, naeher = klarer
    maske = t > D('ZIEH'); nah = np.clip(1 - (z - .3)/11, 0, 1); G(t - .01, K('schritt_absatz_%d' % (k % 4 + 1), hi=500 + 1500*nah**2, tempo=1 + .03*(k % 3 - 1)), (.10 + .26*nah**2)*(1.35 if maske else .8), -.25*nah, .8, 'kopf' if maske else 'kabine')
klick(AUS - .03, .36, -.2); klick(AN2 - .03, .34, -.2); klick(AN2 + .15, .14, -.2)
G(D('GURT9', -.05), K('gurt_4', lo=150), .34, -.1); G(D('GURT9', .1), K('schlag_tief', 0, 3, hi=600, aus=1), .26)
G(D('BLICK', -.05), K('sog_schnitt_2', aus=.2), .10); G(D('E7', .55), K('stoff', 0, .7), .12); G(D('ZIEH', .0), K('stoff', .2, 1.2, lo=300), .34)
for t, a, g in ((D('SCHRITTE', .1), 0, .16), (D('SCHRITTE', 2.6), 3.2, .15), (W('E8', 3, -.3), 6.2, .14)): G(t, K('atem_mann', a, a + 2.3, hi=1700, ein=.3, aus=.5), g, 0, 1, 'kopf')
G(D('STILLE', .85), K('atem_frau', .2, 2.6, hi=3000, ein=.3, aus=.6), .17, -.5, .4); klick(D('E9', .33), .34, -.35)
G(D('ROT', .1), K('atem_frau', 3.0, 5.2, hi=3200, ein=.3, aus=.3), .20, -.5, .4)
G(D('GONG', .3), K('aufzug_ding_2', 0, 3.2, hi=5000, aus=1.5), .26, .05, 1.5, 'durchsage')
for i in range(15): G(D('GURTE', .02 + 1.05*(i/15)**.8 + .05*R.random()), K('gurt_%d' % (i % 4 + 1), tempo=1 + .05*R.normal(), hi=2500 + 3500*R.random()), .10 + .14*R.random(), -.8 + 1.6*R.random(), 1.2)
for i in range(4): G(W('E10', 4) + .3*i, K('gurt_%d' % (4 - i), hi=3000), .09, -.6 + .4*i, 1.2)
G(D('E10', -.2), K('gemurmel_zwei_1', 2, 5.6, hi=1100, ein=.8, aus=.10), .07, -.3, 1.2)
G(D('K0', .10), K('sog_schnitt_1', aus=.2), .05); G(W('E11', 6, -.05), K('schlag_tief', 0, 3, hi=500, aus=1), .20)
G(D('PAPA', .2), K('gurt_4', hi=2500), .12, .3); G(D('PAPA', 1.75), K('schlag_tief', 0, 3, hi=700, aus=1), .30); G(D('PAPA', 1.9), K('stromausfall_1', 0, 1.6, aus=.7), .10)
G(D('S1', -.42), K('atem_frau', .2, .75, hi=4000, ein=.1, aus=.1), .16, -.5, .3)
G(D('ENDE', -.08), K('schlag_tief', 0, 4.5, hi=1400, ein=.001, aus=1.5), .55); G(D('ENDE', .2), K('stromausfall_1', 0, 2, aus=.9), .14)
for i in range(9): G(D('ENDE', .7 + .13*i), K('gurt_%d' % (i % 4 + 1), hi=4200 - 250*i), .22 - .013*i, -.7 + .17*i, 1.3)
G(D('ENDE', 3.4), K('aufzug_ding_2', 0, 3.6, hi=5000, aus=1.8), .22, 0, 1.5, 'durchsage')
def herz(a, b, g0, g1, s0, s1):
    t = a
    while t < b: u = (t - a)/(b - a); leg(mus, t, K('herzschlag', 0, .62, hi=900, aus=.2), g0 + (g1 - g0)*u, 0, None); t += s0 + (s1 - s0)*u
herz(D('SCHRITTE', .2), D('GONG', -.1), .13, .30, 1.0, .62); herz(D('K2'), D('ENDE', -.2), .08, .18, .95, .66)
# ---------------------------------------------------------------- Musik des Nutzers
STUECK = {k: next(os.path.join(ND, f) for f in sorted(os.listdir(ND)) if f.startswith(v)) for k, v in dict(doppel='Doppelg', unten='The_Sound_From', steigt='Suspense_Sound', horror='Horror_Music').items()}
def stueck(a, b, name, ab, db, ein=2., aus=2.):
    d = b - a; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ab), '-t', str(d), '-i', STUECK[name], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, F4).reshape(-1, 2).copy(); assert len(x) > (d - .1)*SR, (name, ab, d)
    x = filt(x, 40, 5000); h = 480; k = len(x)//h; q = (x[:k*h]**2).mean(1).reshape(k, h).mean(1); f = np.hanning(201); f /= f.sum(); r = np.sqrt(np.convolve(np.pad(q, 100, mode='edge'), f, 'valid') + 1e-9); x *= np.interp(np.arange(len(x)), np.arange(k)*h, (r/np.median(r))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean())
    n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; i = int(a*SR); x = x[:N - i]; mus[i:i + len(x)] += x.astype(F4)
for q in [(10.5, D('E3', .5), 'doppel', 255, -42, 4, 1), (W('E4', 5), HI, 'doppel', 322, -39, 2, .06), (HI + .6, AUS, 'steigt', 20, -37, 2.5, .03), (D('GURT9'), D('ZIEH', .4), 'steigt', 60, -34, .2, .12), (W('E11', 6), D('S1', -.35), 'unten', 14, -36, 1, .10), (D('ENDE', -.05), D('ENDE', 3.5), 'horror', 30, -32, .05, .5)]: stueck(*q)
# ---------------------------------------------------------------- Mischung
hoch = lambda k: np.interp(np.arange(N), np.arange(len(k))*480, k).astype(F4)
nl = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); b1 = lambda x: filt(x.mean(1), 300, 4000); grund = mus*(.55 + .45*duck) + bett*(.6 + .4*duck); fx *= .52 + .48*duck; q1 = b1(st); SATZ = [(k, z) for k, z in Z.items() if z.get('w')]
def senke(x, ziel, tief):
    q2 = b1(x); gk = np.ones(N//480 + 1); tk = np.arange(len(gk))*.01
    for k, z in SATZ:
        a, b = int(z['a']*SR), int(z['b']*SR); f = nl(q1[a:b]) - nl(q2[a:b]) - ziel
        if f < 0: g = 10**(max(f, -tief)/20); gk = np.minimum(gk, np.interp(tk, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .4], [1, g, g, 1]))
    x *= hoch(gk)[:, None]
senke(grund, 24, 16); senke(fx, 19, 12); bg = grund + fx; an = int(1.5*SR); bg[:an] *= np.linspace(.1, 1, an)[:, None]; m = st*.95 + bg
for c in (0, 1): m[:, c] = filt(m[:, c], 28)
m = np.tanh(m*1.25)/1.25; n4 = int(.8*SR); m[-n4:] *= np.linspace(1, 0, n4)[:, None]; m /= max(1, np.abs(m).max()); sf.write(B + '/roh.wav', m.astype(F4), SR, subtype='FLOAT')
s2 = b1(bg); print('Stimme %.1f dB, Musik %.1f, Raum %.1f, Geraeusche %.1f' % (nl(st), nl(mus), nl(bett), nl(fx)))
print('Abstand je Satz:', ' '.join(f"{k}:{nl(q1[int(z['a']*SR):int(z['b']*SR)]) - nl(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in SATZ)); print('Tritte', len(TRITTE))
print('Pegel je Halbsekunde in Pausen:', ' '.join(f"{k}:{nl(m[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if not z.get('w')))
