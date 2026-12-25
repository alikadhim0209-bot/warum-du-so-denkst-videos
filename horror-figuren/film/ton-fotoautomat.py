"""Ton fuer "Der Fotoautomat": Stimmen, vorhandene Geraeusche und Musik, nichts wird neu erzeugt.
KLAENGE=<ordner> python3 ton-fotoautomat.py <build> -> roh.wav. Zeiten aus plan.json, Blitze wie in web/film-fotoautomat.js"""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); F4 = np.float32
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge'); ND = KD + '-nutzer'
a = lambda k, d=0: Z[k]['a'] + d; b = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][min(i, len(Z[k]['w']) - 1)]['a'] + d
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def raute(x, ein=.004, aus=.05):
    x = np.array(x, F4); p, q = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2)
    if p: x[:p] *= np.linspace(0, 1, p)
    if q: x[-q:] *= np.linspace(1, 0, q)
    return x
_k = {}
def K(name, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.06, tempo=1):
    if name not in _k:
        x, s = sf.read(f'{KD}/{name}.ogg', dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if s != SR: x = np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x)
        _k[name] = x/np.abs(x).max()
    x = _k[name]
    if von is None: von = max(0, np.argmax(np.abs(x) > .25)/SR - .012); bis = None if bis is None else von + bis     # ab dem Anschlag
    x = x[int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    return raute(filt(x, lo, hi) if lo or hi else x, ein, aus)
def musik(name, von, d):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(von), '-t', str(d), '-i', f'{ND}/{name}', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, F4).reshape(-1, 2).copy()
RAUM = {'kabine': (.22, 3800, .06), 'halle': (1.5, 2600, .16), 'nah': (.15, 4200, .04)}; _r = {}
def fahne(ort, s):
    if (ort, s) not in _r:
        d, hell, _ = RAUM[ort]; g = np.random.default_rng(len(_r) + 20); z = np.arange(int(d*SR))/SR; h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 160, hell); h[:int(.010*SR)] = 0
        for q in range(4): h[int((.011 + .010*q + .004*s + g.random()*.006)*SR)] += 6*.7**q
        _r[ort, s] = (h/np.sqrt((h**2).sum())).astype(F4)
    return _r[ort, s]
def leg(ziel, t, x, g=1, pan=0, ort=None, nass=1):
    l, r = np.sqrt((1 - pan)/2)*1.414, np.sqrt((1 + pan)/2)*1.414
    if ort: w = RAUM[ort][2]*nass; y = np.stack([oaconvolve(x, fahne(ort, s))*w for s in (0, 1)], 1); y[:len(x), 0] += x*l; y[:len(x), 1] += x*r
    else: y = np.stack([x*l, x*r], 1)
    i = int(t*SR); y = y[max(0, -i):]; i = max(0, i); y = y[:max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
def huelle(pts): p = sorted(pts); k = np.interp(np.arange(0, N, 480)/SR, [q[0] for q in p], [q[1] for q in p]); return np.interp(np.arange(N), np.arange(len(k))*480, k).astype(F4)[:, None]
kab = 'kabine'; st, fx, bett, mus = [np.zeros((N, 2), F4) for _ in range(4)]
SPUR = {q: sf.read(f'{B}/spur_{q}.wav', dtype='float32')[0] for q in ('jana', 'pia')}; rms = lambda x: np.sqrt((x**2).mean() + 1e-12); satz = [(k, z) for k, z in Z.items() if z.get('w')]
for k, z in satz:
    x = raute(SPUR[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .08)*SR)], .025, .05); fl = z['wer'] == 'jana' and k in ('J7', 'J8', 'J9'); leg(st, z['a'] - .04, x*((.100 if fl else .115)/rms(x)), 1, .12 if z['wer'] == 'jana' else -.12, kab)
S = lambda t, n, g, pan=0, ort=kab, nass=1, **k: leg(fx, t, K(n, **k), g, pan, ort, nass)
def schlag(t, g): S(t, 'schlag_tief', g, 0, None, von=None, bis=2.8, hi=500, aus=1.8)
def tipp(t, g=.05, pan=0): S(t, 'lichtschalter_2', g, pan, von=None, bis=.09, lo=900, hi=7000, aus=.03)
WEG = w('J0', 2, -.18)
# ---- Vorschau: leiser tiefer Ton, Bildstoerung, dann Stille
schlag(.50, .22); S(WEG - .10, 'neonroehre', .10, 0, None, von=None, bis=.24, lo=400, hi=7000, aus=.04); schlag(WEG + .02, .16)
S(w('P0', 1), 'stoff', .10, -.2, von=.2, bis=1.5, aus=.4); S(a('P0', 1.9), 'stoff', .09, .2, von=1.4, bis=2.4, aus=.4); S(a('J0', -.1), 'stoff', .04, .1, von=.6, bis=1.5, aus=.4)
# ---- Blitze: jedes Mal anders, beim dritten Mal haerter
BL = [[a('BLITZE1', x) for x in (.55, 1.35, 2.15, 2.95)], [a('BLITZE2', x) for x in (.45, 1.25, 2.05, 2.95)], [a('BLITZE3', x) for x in (.30, .82, 1.34, 1.86)]]
for r, R in enumerate(BL):
    for i, t in enumerate(R):
        drau = r == 0 and i == 2; S(t, f'blitz_{(i + r) % 4 + 1}', (.19, .20, .30)[r]*(.6 if drau else 1), .25 if drau else 0, 'halle' if drau else kab, von=None, bis=1.1, hi=3500 if drau else 9000, tempo=1 + .04*((i*7 + r*3) % 3 - 1), aus=.4)
        if r == 2: schlag(t, .22)
for i, t in enumerate(BL[0][:2] + BL[1][:2]): S(t + .34, 'stoff', .045, (-.2, .2)[i % 2], von=.2 + .4*i, bis=.75 + .4*i, aus=.15)
S(a('BLITZE2', 1.6), 'stoff', .08, .2, von=1.0, bis=1.7, aus=.2)
# ---- Streifen kommt heraus, wird genommen
for n, (k, d, q) in enumerate((('FALL1', .10, 1.), ('FALL2', .08, 1.), ('FALL3', .10, .8))): S(a(k, d), f'foto_druck_{n + 1}', .17, 0, von=.0, bis=.95 if n < 2 else 1.2, tempo=q, hi=6500, ein=.02, aus=.15)
for k, d, v0 in (('J1', .0, .3), ('STREIFEN1', .15, 1.6), ('STREIFEN2', -.05, .9), ('P3', -.05, 2.0), ('P6', .05, .4), ('DRAUSSEN', .0, 1.5)): S(a(k, d), 'papier', .075, .1, 'nah', von=v0, bis=v0 + .55, aus=.2)
for i, d in enumerate((1.0, 1.95, 2.95)): schlag(a('STREIFEN1', d + .1), (.18, .24, .32)[i])
for i, d in enumerate((.70, 1.55, 2.45, 3.40)): schlag(a('STREIFEN2', d + .1), (.26, .32, .38, .50)[i])
S(a('STREIFEN2', 3.38), 'atem_mann', .07, 0, 'nah', von=.3, bis=1.5, tempo=.7, hi=1800, ein=.1, aus=.4); schlag(a('NAH1', .05), .40); schlag(a('P3', 1.3), .16)
S(w('P2', 5, .16), 'muenzen_2', .16, .3, von=None, bis=1.1, aus=.3); S(w('P2', 4, -.05), 'stoff', .06, .2, von=.5, bis=1.2, aus=.2)
# ---- Wand, Automat springt von allein an
S(a('J3', 1.7), 'stoff', .07, .2, von=.3, bis=1.2, aus=.3); S(a('P4', .5), 'stoff', .07, .2, von=1.3, bis=2.1, aus=.3); S(a('WAND', .52), 'faust_tuer_1', .035, 0, von=None, bis=.25, hi=900, aus=.1); S(a('WAND', .60), 'stoff', .05, 0, von=2.0, bis=2.6, lo=800, aus=.2)
for i in range(3): tipp(a('ANLAUF', .02 + i*.418), .10)
S(a('ANLAUF', .25), 'neonroehre', .05, 0, von=0, bis=1.1, hi=5000, ein=.5, aus=.05); schlag(a('ANLAUF', .0), .28)
S(BL[2][0] + .12, 'erschrecken_1', .09, -.2, von=None, bis=.8, aus=.2)
schlag(a('J5', 1.1), .20); schlag(w('J6', 3), .14); schlag(w('J7', 2, -.05), .30); schlag(w('J8', 8), .18); S(w('J8', 12, -.1), 'schuhe_quietschen_1', .035, -.2, von=None, bis=.35, hi=4000, aus=.1)
# ---- Bilder zwei bis vier entwickeln sich
for i in range(3): schlag(a('HAND3', .20 + i*.92), (.36, .46, .62)[i]); S(a('HAND3', .12 + i*.92), 'papier', .05, 0, 'nah', von=.4 + i*.7, bis=.8 + i*.7, hi=5000, aus=.2)
S(a('HAND3', 1.1), 'vorhang_2', .04, .4, 'halle', von=.1, bis=.9, tempo=.7, hi=2500, aus=.3)
# ---- er ist da: zwei schwere Schritte, Atem, Stoff, Ringe
S(a('P9', -.05), 'schritt_stein_2', .15, .4, 'halle', von=None, bis=.5, tempo=.72, hi=2600, aus=.2); S(a('P9', .72), 'schritt_stein_4', .11, .4, 'halle', von=None, bis=.5, tempo=.70, hi=2600, aus=.2)
S(w('J9', 2, .1), 'atem_mann', .055, .5, von=.2, bis=1.9, tempo=.62, hi=1700, ein=.2, aus=.4); S(w('J9', 4, .0), 'stoff', .11, .5, von=.2, bis=1.4, tempo=.75, hi=4500, aus=.3)
S(a('HAND', .45), 'kratzen_1', .06, .4, von=1.2, bis=2.1, tempo=.7, hi=3500, ein=.05, aus=.3); S(a('HAND', 1.0), 'vorhang_1', .13, .5, von=.1, bis=1.3, tempo=.65, hi=5000, aus=.2); S(a('HAND', 1.6), 'atem_frau', .12, -.1, von=2.6, bis=3.4, tempo=1.25, ein=.08, aus=.1)
RI = a('RISS'); S(RI - .02, 'vorhang_3', .42, .3, von=None, bis=.7, tempo=1.35, aus=.2); S(RI + .02, 'schreck', .50, 0, None, von=0, bis=1.15, aus=.05); S(RI + .02, 'erschrecken_3', .28, -.2, kab, von=0, bis=1.10, aus=.05); schlag(RI + .02, .95); S(RI + .10, 'turm_schrei', .18, .1, None, von=None, bis=1.0, tempo=.62, hi=4200, aus=.04)
KA = D - 2.95; tipp(KA, .12); schlag(KA + .05, .26); S(KA + .5, 'atem_mann', .05, 0, 'nah', von=.2, bis=2.0, tempo=.66, hi=1700, ein=.3, aus=.5)
def herz(t0, t1, s0, s1, g0, g1):
    t = t0
    while t < t1 - .1: u = (t - t0)/(t1 - t0); g = g0 + (g1 - g0)*u; S(t, 'herzschlag', g, 0, None, von=0, bis=.26, hi=400, ein=.05); S(t + .20, 'herzschlag', g*.7, 0, None, von=.30, bis=.75, hi=400, ein=.04, aus=.15); t += s0 + (s1 - s0)*u
herz(a('P5', -.2), a('P6', -.2), .95, .85, .09, .13); herz(w('J8', 0), b('J8'), .92, .80, .10, .18); herz(a('J9'), RI - .1, .78, .50, .14, .32)
def flaeche(n, t0, t1, g, ein=.6, aus=.6, **k):
    x = K(n, **k); L = int((t1 - t0)*SR); u = int(.8*SR); y = np.zeros(L + len(x) + u, F4); i = 0; q = raute(x, .8, .8)
    while i < L: y[i:i + len(q)] += q; i += len(q) - u
    leg(bett, t0, raute(y[:L], ein, aus), g)
# draussen ist der Bahnhof zu hoeren, drinnen nur ganz gedaempft beim Schnitt; nie durchgehend
flaeche('bahnhof_nacht_1', BL[0][1] + .36, BL[0][2] + .42, .055, .05, .08, von=6, hi=4500); flaeche('bahnhof_nacht_2', a('DRAUSSEN'), a('DRAUSSEN', 2.0), .022, .5, .6, von=4, hi=2500); flaeche('bahnhof_nacht_2', w('J8', 12, -.1), a('HAND3'), .05, .05, .1, von=9, hi=4500)
flaeche('drone_dunkel', a('J2'), a('P2'), .034, 1., .5, hi=420); flaeche('drone_dunkel', a('STREIFEN2'), a('J3'), .040, .6, .6, hi=420); flaeche('drone_dunkel', a('J7', .4), RI - .06, .046, 1.5, .04, hi=420); flaeche('spannung_steigt', a('STREIFEN2', .4), a('P3', -.1), .032, 1.5, .1, hi=2200); flaeche('spannung_steigt', w('J9', 4), RI - .05, .065, 1.5, .03, hi=2600)
def stueck(n, von, t0, t1, g, ein, aus):
    m = musik(n, von, t1 - t0 + .1); m = filt(m, 45, 5000); h = np.sqrt(oaconvolve((m**2).mean(1), np.hanning(2*SR)/SR, 'same').clip(1e-7)); m = m*((h/np.median(h))**-.6)[:, None]; m /= np.sqrt((m**2).mean()) + 1e-9; L = int((t1 - t0)*SR); m = np.array(m[:L], F4); q, r = int(ein*SR), int(aus*SR); m[:q] *= np.linspace(0, 1, q)[:, None]; m[-r:] *= np.linspace(1, 0, r)[:, None]; i = int(t0*SR); m = m[:N - i]; mus[i:i + len(m)] += m*g
U = 'The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe.mp3'; G = 'Doppelg_nger__Dark__Unsettling_Horror_Music__Copyright_Safe.mp3'
stueck(U, 4, .0, WEG, .012, .3, .06); stueck(U, 30, a('J1', 1.2), a('BLITZE2', .2), .013, 1.5, .4); stueck(G, 40, a('STREIFEN2'), BL[2][0] - .02, .015, 1.5, .05); stueck(U, 62, a('P5'), a('J6'), .013, 1., .4); stueck(G, 255, w('J7', 1), RI - .08, .018, 1.5, .05)
# ---- Mischung: Musik und Raum im Satz weit unter der Stimme, Geraeusche mindestens 9 dB
sb = lambda x: filt(x.mean(1), 300, 4000); q = lambda x: 20*np.log10(rms(x)); T = np.arange(N)/SR; s1 = sb(st); im = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
def senke(x, ziel, tief):
    s2 = sb(x); g = np.ones(N)
    for k, z in satz: f = min(0, q(im(s1, z)) - q(im(s2, z)) - ziel); g = np.minimum(g, np.interp(T, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, 10**(max(f, -tief)/20), 10**(max(f, -tief)/20), 1]))
    x *= g[:, None].astype(F4)
grund = bett + mus; senke(grund, 23, 18); senke(fx, 11, 10)
m = st + fx + grund; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.25*SR):] *= np.linspace(1, 0, int(.25*SR))[:, None]; m = np.tanh(m*1.3)/1.3
assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m, SR, subtype='FLOAT')
frei = np.ones(N, bool)
for k, z in satz: frei[max(0, int((z['a'] - .1)*SR)):int((z['b'] + .3)*SR)] = False
s2, s3 = sb(grund), sb(fx); laut = np.mean([q(im(s1, z)) for _, z in satz]); H = SR//2; pa = [q(s2[i:i + H]) for i in range(0, N - H, H) if frei[i:i + H].all()]
print('Musik+Raum unter Stimme:', ' '.join(f'{k}:{q(im(s1, z)) - q(im(s2, z)):.0f}' for k, z in satz)); print('Geraeusche unter Stimme:', ' '.join(f'{k}:{q(im(s1, z)) - q(im(s3, z)):.0f}' for k, z in satz)); print('Pausen: Musik+Raum mindestens %.0f dB unter der Stimme' % (laut - max(pa)))
