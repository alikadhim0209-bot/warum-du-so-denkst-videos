"""Ton fuer "Frisch geflochten": Stimmen, echte Geraeusche (klaenge/) und Musik des Nutzers (klaenge-nutzer/). Nichts wird selbst erzeugt.  KLAENGE=<ordner> python3 ton-zopf.py <build> -> roh.wav"""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = {k: z for k, z in P['zeilen'].items() if z.get('w')}; S = json.load(open(B + '/szenen.json')); C = S['C']; N = int(P['dauer']*SR); F4 = np.float32; R = np.random.default_rng(5)
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge').split(':'); ND = os.environ.get('NUTZER', KD[0] + '-nutzer')
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def raute(x, ein=.004, aus=.05):
    x = np.array(x, F4); a, b = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
_k = {}
def K(n, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.06, tempo=1):
    if n not in _k:
        x, s = sf.read(next(f'{d}/{n}.ogg' for d in KD if os.path.exists(f'{d}/{n}.ogg')), dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if s != SR: x = np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x)
        _k[n] = x/np.abs(x).max()
    x = _k[n][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    return raute(filt(x, lo, hi), ein, aus)
def nachhall(d, hell, s):   # kleine Wohnung: ein paar Rueckwuerfe und eine duenne Fahne
    g = np.random.default_rng(20 + s); z = np.arange(int(d*SR))/SR; h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 200, hell); h[:int(.012*SR)] = 0
    for q in range(4): h[int((.016 + .013*q + .004*s + g.random()*.006)*SR)] += 6*.65**q
    return (h/np.sqrt((h**2).sum())).astype(F4)
H = [nachhall(.42, 4200, s) for s in (0, 1)]
def leg(ziel, t, x, g=1, pan=0, nass=.14):
    l, r = np.sqrt((1 - pan)/2)*1.414, np.sqrt((1 + pan)/2)*1.414; y = np.stack([oaconvolve(x, h)*nass for h in H], 1) if nass else np.zeros((len(x), 2)); y[:len(x), 0] += x*l; y[:len(x), 1] += x*r
    i = int(t*SR); a = max(0, -i); i = max(0, i); y = y[a:a + max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
hoch = lambda pts: np.interp(np.arange(N)/SR, [p[0] for p in pts], [p[1] for p in pts]).astype(F4)[:, None]
nl = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
st, fx, bett, mus = (np.zeros((N, 2), F4) for _ in range(4)); A = lambda k: Z[k]['a']; E = lambda k: Z[k]['b']; W = lambda k, i: Z[k]['w'][i]['a']
# ---------------------------------------------------------------- Stimmen
SP = {w: sf.read(f'{B}/spur_{w}.wav', dtype='float32')[0] for w in {z['wer'] for z in Z.values()}}
for k, z in Z.items():
    x = raute(SP[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .08)*SR)], .008, .04); p, n, g = 0, .0, 1.
    if z['wer'] == 'mareike': r0 = np.sqrt((x**2).mean()); x = np.tanh(filt(x, 340, 3600, 3)*2)/2; x *= r0/np.sqrt((x**2).mean() + 1e-12); p, n, g = -.10, .10, .95
    if z['wer'] == 'frau': p, n = .03, .12
    if z['wer'] == 'stimme': n = .16
    if z['wer'] == 'wesen': n, p = .18, (.12 if k == 'W0' else 0)
    if k == 'S3': p, n = .22, .10          # dicht hinter dem Ohr
    if k == 'S4': x = filt(x, None, 6500); p, n = .10, .20   # durch das Haar
    leg(st, z['a'] - .04, x, g, p, n)
# ---------------------------------------------------------------- Geraeusche, jedes auf dem Bild
G = lambda t, x, g, pan=0, nass=.14: leg(fx, t, x, g, pan, nass)
def schritt(n):
    x = K(n); e = np.convolve(np.abs(x), np.ones(480)/480, 'same'); a = max(0, int(np.argmax(e > e.max()*.45)) - 500); return raute(x[a:a + int(.26*SR)], .003, .09)
def spitze(n, von=0, bis=None):   # Zeitpunkt des lautesten Augenblicks
    x = K(n, von, bis); e = np.convolve(np.abs(x), np.ones(480)/480, 'same'); return int(np.argmax(e))/SR
G(0, K('stoff', 0, .8, ein=.002, aus=.4), .07, 0)
G(C['mo2'] + .12, K('stoff', 1.2, 1.8, aus=.3), .07, .1)
G(C['kette'] + .02, K('handschellen_2', 0, .75, aus=.25), .10, -.1); G(C['kette'] + .30 - spitze('riegel_2'), K('riegel_2', aus=.2), .12, -.1); G(C['kette'] + .62, K('handschellen_3', 0, .8, aus=.5), .05, -.1)
G(C['rolle'] + 1.45, K('papier', 0, .9, aus=.4), .06, .1); G(C['zettel'] - .08, K('papier', .9, 1.6, aus=.4), .08)
x = K('wasser_schiesst_1', 0, C['z2'] - C['dusche'] + .02, lo=250, hi=7000, ein=.03, aus=.04); G(C['dusche'], x, .055, 0, .25)
G(C['oben'] + .25, K('atem_frau', 0, 1.3, lo=200, hi=5000, aus=.5), .05, 0, .06)
G(C['flur'] + .10, K('stoff', .3, .9, aus=.25), .15); G(C['flur'] + .32, schritt('schritt_holz_1'), .12); G(C['flur'] + .60, schritt('schritt_holz_3'), .14, .1); G(C['flur'] + 1.25, K('diele_knarrt', 0, .9, aus=.5), .05, .3)
G(C['bett'] + .02, K('stoff', 1.6, 2.4, aus=.4), .09, -.1); G(S['LICHTAUS'] - spitze('lichtschalter_2'), K('lichtschalter_2'), .13, .2)
G(C['nacht'], K('kassettentaste_2', 0, .5, lo=300, hi=4000, aus=.2), .08); G(C['nah'] - .12, K('kassettentaste_2', 0, .4, lo=300, hi=4000, aus=.2), .07); G(C['sitz'] + .05, K('stoff', 0, 1.0, lo=350, hi=3200, aus=.4), .10); G(C['nah'] - .5, K('stoff', 2.0, 2.7, lo=350, hi=3200, aus=.3), .05)
G(S['DRUCK'] - .01, K('lichtschalter_4', 0, .08, lo=700, hi=6000, aus=.04), .08, .05, .02)
G(C['dreht'] + .06, K('stoff', .3, .9, aus=.25), .15); G(C['dreht'] + .30, schritt('schritt_stein_1'), .10, -.1); G(C['dreht'] + .66, schritt('schritt_stein_3'), .11, .1); G(C['leer'] + .05, K('diele_knarrt', 0, .8, aus=.5), .035, .3)
x = K('neonroehre', 0, None, lo=90, hi=5000); L = int((C['still'] - C['bad'])*SR); x = np.tile(x, L//len(x) + 1)[:L]; G(C['bad'], raute(x, .04, .25), .040, 0, .1)
for t in (W('E7', 2) + .05, W('E7', 4)): G(t, K('klappe_auf_1', 0, .6, lo=300, aus=.3), .05, -.2 if t < W('E7', 4) else .2)
for i in range(2):   # Haargummis: weicher Aufschlag, ein kleiner Huepfer
    t = C['gummi'] + .10 + i*.34 + .293; G(t, K('lichtschalter_2', 0, .12, hi=2200, aus=.07), .16, .1 - .2*i, .3); G(t, K('tasse_1', 0, .25, lo=900, aus=.2), .035, .1 - .2*i, .3); G(t + .28, K('lichtschalter_2', 0, .1, hi=1800, aus=.06), .06, .1 - .2*i, .3)
G(C['vorhang'] - .06, K('vorhang_1', 0, .8, lo=250, hi=6000, aus=.4), .10)
G(C['still'] + .10, K('atem_frau', 0, .5, lo=150, hi=2600, aus=.25), .16, .05, .05); G(C['still'] + .58, K('atem_frau', .0, .6, lo=150, hi=2600, aus=.3, tempo=.85), .20, .05, .05)
T0, T1 = S['TEIL']; G(C['teilt'] + .35, K('stoff', 1.0, 1.6, aus=.3), .07); G(T0, K('vorhang_2', 0, 1.1, lo=200, hi=6000, aus=.4), .13)
for t, g, q in ((T0 + .42, .16, .42), (T0 + .78, .20, .36), (T1 + .22, .18, .40)): G(t, K('wassertropfen_1', 0, .5, hi=3800, aus=.3, tempo=q), g, 0, .08)
for t, g, q in ((T1 - .02, .14, .62), (T1 + .12, .14, .55), (T1 + 1.0, .09, .7), (T1 + 1.9, .09, .5)): G(t, K('wassertropfen_2', 0, .5, aus=.3, tempo=q), g, .1, .08)
G(T1 + .6, K('atem_frau', 0, 1.3, lo=120, hi=2400, aus=.5, tempo=.7), .12, 0, .1)
k = spitze('spannung_steigt', 1, 4.6); G(T1 + .05 - 2.6, K('spannung_steigt', 1.7, 4.35, ein=.6, aus=.05), .10); G(T1 + .05, K('schlag_tief', 0, 2.4, hi=1100, aus=1.4), .24)
# Der Blick trifft die Kamera: harter Schlag, tiefer Druck, danach kippt alles ins Schwarz
b0 = S['BLICK']; G(b0 - .02, K('schreck', aus=.6), .40, 0, .2); G(b0, K('schlag_tief', 0, 1.9, aus=.25), .42); G(b0 + .10, K('erschrecken_1', .45, 1.9, lo=120, hi=5000, aus=.6), .16, 0, .2)
# Freitag: sie atmet unter dem Haar, dann zieht der Mund das Haar ein
G(E('E9') - .15, K('stoff', 0, 1.1, lo=150, hi=2600, ein=.2, aus=.6), .045); G(E('E9') + .22, K('atem_frau', 0, 1.3, lo=150, hi=1900, ein=.1, aus=.5, tempo=.95), .10, 0, .06)
G(S['SOG'][0] - .06, K('atem_frau', 0, 1.35, lo=180, hi=3400, ein=.05, aus=.35, tempo=1.15), .20, 0, .06); G(S['SOG'][0] + .10, K('stoff', 1.0, 1.7, lo=500, hi=5000, aus=.3), .05)
# Das Wesen spricht aus dem Spiegel; danach schwenkt der Blick zurueck, sie ruft stumm unter dem Haar
G(A('W0') - .10, K('wassertropfen_2', 0, .5, aus=.3, tempo=.55), .10, .1, .1); G(A('W1') - .55, K('stoff', .3, .9, lo=200, aus=.3), .07); G(A('W1') - .10, K('schlag_tief', 0, 1.9, hi=700, aus=1.2), .14)
G(E('W1') - .05, K('atem_frau', 0, 1.3, lo=150, hi=1300, ein=.08, aus=.5, tempo=1.1), .17, 0, .06); G(E('W1') + .10, K('stoff', 1.0, 1.7, lo=300, hi=3200, aus=.4), .045)
G(C['fr'] + .05, K('stoff', 0, .6, aus=.3), .04); G(C['karte'] + .05, K('schlag_tief', 0, 1.9, hi=500, aus=1.2), .07)
# Summen: erst aus dem Handy, nach dem Ausschalten laeuft dieselbe Melodie nah am Ohr weiter, wandert hinter sie und bricht ab
hs = K('mama_summen'); hs = hs/np.sqrt((hs**2).mean())*.1; a, b = C['nah'] + .35, C['leer'] + .30; n = int((b - a)*SR); x = np.tile(hs, n//len(hs) + 1)[:n].copy(); t = a + np.arange(n)/SR
fern = filt(x, 420, 3000)*1.1; nah = filt(x, 130, 7000); u = np.clip((t - S['DRUCK'] - .10)/.5, 0, 1); g = np.interp(t, [a, a + 1.2, C['lacht'] - .1, C['lacht'], C['anruf'], C['video'], C['mund1'], S['DRUCK'], S['DRUCK'] + .1, S['DRUCK'] + .7, C['schwarz'], C['summt'], C['dreht'], b - .05, b], [0, .20, .24, .06, .34, .42, .16, .20, .02, .20, .24, .46, .62, .72, 0])
y = (fern*(1 - u) + nah*u)*g; pan = np.interp(t, [C['summt'], C['hinter'], C['dreht'], C['dreht'] + .5, C['leer']], [0, .35, .5, -.6, .55])
hm = np.zeros((N, 2), F4); i = int(a*SR); hm[i:i + n, 0] = y*np.sqrt((1 - pan)/2)*1.414; hm[i:i + n, 1] = y*np.sqrt((1 + pan)/2)*1.414
a, b = C['hell'] + .55, P['dauer'] - .15; n = int((b - a)*SR); x = np.resize(hs, n); t = a + np.arange(n)/SR; y = filt(x, 130, 5200)*np.interp(t, [a, a + 1.2, A('W0'), E('W0'), A('W1'), E('W1'), C['karte'], b], [0, .30, .26, .16, .10, .10, .16, 0]); i = int(a*SR)
for c, h in enumerate(H): hm[i:i + n, c] += y + (oaconvolve(y, h)[:n]*.2)
# ---------------------------------------------------------------- Musik des Nutzers
ST = {k: next(os.path.join(ND, f) for f in sorted(os.listdir(ND)) if f.startswith(v)) for k, v in dict(doppel='Doppelg', unten='The_Sound_From', steigt='Suspense_Sound', jagd='Horror_Chase').items()}
def stueck(a, b, n, ab, db, ein=2., aus=1.):
    d = b - a; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ab), '-t', str(d + .1), '-i', ST[n], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, F4).reshape(-1, 2)[:int(d*SR)].copy()
    x = filt(x, 40, 5000); h = 480; k = len(x)//h; q = (x[:k*h]**2).mean(1).reshape(k, h).mean(1); f = np.hanning(301); f /= f.sum(); r = np.sqrt(np.convolve(np.pad(q, 150, mode='edge'), f, 'valid') + 1e-9); x *= np.interp(np.arange(len(x)), np.arange(k)*h, (r/np.median(r))**-.6)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean())
    x *= np.minimum(1, np.arange(len(x))/(ein*SR))[:, None]**1.4; x *= np.minimum(1, np.arange(len(x))[::-1]/(aus*SR))[:, None]; i = int(a*SR); x = x[:N - i]; mus[i:i + len(x)] += x.astype(F4)
for q in [(1.7, C['kette'], 'unten', 14, -43, 3, 1.), (C['mi'], C['dusche'], 'unten', 40, -41, 2, .3), (C['oben'], C['bett'], 'unten', 70, -40, 1.5, .5), (C['handy'], C['lacht'], 'doppel', 255, -38, 2, .3), (C['aus'] + 1.5, C['leer'] + .3, 'steigt', 40, -37, 2.5, .04), (C['bad'], C['gummi'], 'unten', 100, -41, 1.2, 1.), (C['teilt'] + .3, C['schwarz2'], 'steigt', 78, -33, 1.2, .02)]: stueck(*q)
# ---------------------------------------------------------------- Mischung: unter jedem Satz so weit absenken, dass die Stimme klar darueber liegt
b1 = lambda x: filt(x.mean(1), 300, 4000); q1 = b1(st); tk = np.arange(N//480 + 1)*.01
def senke(x, ziel, tief, extra={}):
    q2 = b1(x); gk = np.ones(len(tk))
    for k, z in Z.items():
        a, b = int(z['a']*SR), int(z['b']*SR); f = nl(q1[a:b]) - nl(q2[a:b]) - extra.get(k, ziel)
        if f < 0: g = 10**(max(f, -tief)/20); gk = np.minimum(gk, np.interp(tk, [z['a'] - .25, z['a'] - .02, z['b'], z['b'] + .35], [1, g, g, 1]))
    x *= np.interp(np.arange(N)/SR, tk, gk).astype(F4)[:, None]
n0 = int(C['schwarz2']*SR); n1 = int(C['fr']*SR); grund = mus*.8; senke(grund, 23, 16); senke(fx, 18, 14); senke(hm, 12, 10, dict(M0=9)); fx += hm; fx[n0:n1] *= np.exp(-np.arange(n1 - n0)/SR/.03)[:, None]; bg = grund + fx; m = st*.95 + bg
for c in (0, 1): m[:, c] = filt(m[:, c], 30)
m = np.tanh(m*1.2)/1.2; n4 = int(.25*SR); m[-n4:] *= np.linspace(1, 0, n4)[:, None]; m /= max(1, np.abs(m).max()); sf.write(B + '/roh.wav', m.astype(F4), SR, subtype='FLOAT')
print('Stimme %.1f dB, Musik %.1f, Regen %.1f, Geraeusche %.1f' % (nl(st), nl(mus), nl(bett), nl(fx))); s2 = b1(bg); s1 = b1(st)
print('Abstand Stimme zu Rest:', ' '.join('%s %.0f' % (k, nl(s1[int(z['a']*SR):int(z['b']*SR)]) - nl(s2[int(z['a']*SR):int(z['b']*SR)])) for k, z in Z.items()))
ST_ = nl(st[np.abs(st).max(1) > .01]); g = sorted([(z['a'], z['b']) for z in Z.values()]); print('Pausen (Pegel unter Stimme, lauteste 0,4 s):', ' '.join('%.1f:%.0f' % (a, ST_ - max(nl(bg[int(t*SR):int((t + .4)*SR)]) for t in np.arange(a, max(a + .01, b - .4), .1))) for (_, a), (b, _) in zip(g, g[1:] + [(N/SR - .5, 0)]) if b - a > .45))
