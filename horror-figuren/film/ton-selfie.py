"""Ton fuer "Sie schlaeft doch neben dir": Stimmen, vorhandene Geraeusche und Musik, nichts wird neu erzeugt.
KLAENGE=<ordner> python3 ton-selfie.py <build> -> roh.wav. Zeiten aus plan.json"""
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
RAUM = {'zimmer': (.35, 3200, .07), 'nah': (.18, 4200, .04), 'decke': (.12, 1800, .05)}; _r = {}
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
dB = lambda x: 10**(x/20); zimmer = 'zimmer'
st = np.zeros((N, 2), F4); fx = np.zeros((N, 2), F4); bett = np.zeros((N, 2), F4); mus = np.zeros((N, 2), F4)
# ---- Stimmen: Erzaehler trocken, Jule und du im Zimmer. D0 (Nachricht) tippst du nur, gesprochen wird sie trotzdem
SPUR = {q: sf.read(f'{B}/spur_{q}.wav', dtype='float32')[0] for q in {z['wer'] for z in Z.values() if z.get('w')}}
rms = lambda x: np.sqrt((x**2).mean() + 1e-12); satz = [(k, z) for k, z in Z.items() if z.get('w')]
for k, z in satz:
    x = raute(SPUR[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .08)*SR)], .025, .05); x = x*(.115/rms(x)); leg(st, z['a'] - .04, x, 1, 0, 'nah' if z['wer'] in ('erz', 'nachricht') else zimmer)
S = lambda t, n, g, pan=0, ort=zimmer, nass=1, **k: leg(fx, t, K(n, **k), g, pan, ort, nass)
def schlag(t, g): S(t, 'schlag_tief', g, 0, None, von=None, bis=2.8, hi=500, aus=1.8)
def summen(t, g, pan=.1, d=.55): S(t, 'handy_vibriert', g, pan, von=None, bis=d, lo=60, hi=5000, aus=.08)
VIB = [a('VIB1', .52), a('VIB2', .42), a('N2', -.02)]
# ---- Einstieg: Summen im ersten Bild, Jules ruhiger Atem
summen(.42, .22); schlag(.42, .20); schlag(w('E0', 6, -.12), .22); schlag(w('E1', 0, -.05), .16)
def tipp(t, g=.05): S(t, 'lichtschalter_2', g, 0, von=None, bis=.09, lo=1200, hi=7000, aus=.03)
tipp(w('E1', 3, -.10)); schlag(w('E1', 5, -.05), .20)
for t, g in zip(VIB, (.26, .24, .24)): summen(t, g)
# ---- Atem: zuerst langsam, beim Nachsehen zu schnell, bricht beim Knarren ab
S(1.6, 'atem_frau', .035, .3, von=0, bis=2.6, hi=2500, ein=.4, aus=.5)
STILLE = w('E5', 7, .15); t = a('E2', .1); per = 1/.85
while t < b('E2') - .3: S(t, 'atem_frau', .055 + .045*(t > w('E2', 10, -.2)), .3, von=.35, bis=1.45, hi=3200, ein=.12, aus=.2, tempo=1.25); t += per
S(a('E2', -.2), 'stoff', .06, -.1, von=.3, bis=1.4, aus=.3); schlag(w('E2', 8, -.1), .16); schlag(b('E2', -4.3), .16); schlag(w('E2', 10, -.12), .26)
t = a('E5', -.2)
while t < STILLE - .3: S(t, 'atem_frau', .075, .35, von=.35, bis=1.45, hi=3000, ein=.12, aus=.2, tempo=1.25); t += per
# ---- Abend: Wein, Fotos, Pinsel, Tropfen
S(w('E3', 6, -.55), 'klassentreffen_wein_eingiessen', .10, .2, von=.6, bis=2.2, ein=.1, aus=.4); S(w('E3', 6, .3), 'weinglas_1', .06, -.2, von=None, bis=.9, aus=.4); S(w('E3', 7, .1), 'papier', .06, .1, von=.3, bis=1.1, aus=.3)
S(a('PINSEL', .41), 'wassertropfen_1', .10, -.2, von=None, bis=.7, hi=4000); schlag(a('PINSEL', .43), .30); S(a('PINSEL', .70), 'stoff', .09, 0, von=.4, bis=1.0, aus=.2); schlag(a('LAECHELN', .1), .16)
# ---- Zurueck in die Nacht
S(a('VIB2', -.55), 'sog_schnitt_2', .10, 0, None, von=0, bis=.5, ein=.3, aus=.03); schlag(a('E4', -.25), .16); schlag(w('E4', 7, -.1), .20); schlag(w('E4', 13, -.15), .34)
for i in range(6): tipp(a('D0', -.20 + i*.33), .030)
tipp(a('GELESEN', -.10), .05); schlag(a('GELESEN', .25), .22)
S(a('E5', -.05), 'stoff', .10, -.2, von=.2, bis=1.6, aus=.4); S(w('E5', 3, .25), 'diele_knarrt', .16, -.2, von=0, bis=1.3, aus=.3); S(a('KNARZ', .10), 'diele_knarrt', .10, -.1, von=.3, bis=1.2, tempo=.8, hi=2500, aus=.4)
S(a('KNARZ', .22), 'kratzen_1', .05, -.3, von=1.4, bis=2.0, tempo=.7, hi=2200, ein=.05, aus=.2)
S(a('E6'), 'stoff', .06, -.1, von=.5, bis=1.3); BL = w('E6', 5, .05); S(BL, 'blitz_1', .22, 0, von=None, bis=1.2, aus=.4); tipp(w('E6', 6, .10), .06)
LI = w('E7', 6, .02); tipp(LI, .07); schlag(LI, .55); S(LI - .05, 'schreck', .10, 0, None, von=0, bis=1.6, hi=5000, aus=.5)
S(a('D1', -.4), 'stoff', .09, 0, von=.3, bis=1.5, aus=.4); S(a('D1', .2), 'atem_frau', .05, .3, 'decke', von=2.6, bis=4.2, hi=2200, ein=.1, aus=.3)
# ---- Schnitte: Jule unter der Decke
for i in range(6): tipp(a('SCHNITTE', .06 + i*.12), .04)
for q in (0, .75, 1.22): S(a('SCHNITTE', q), 'foto_druck_1', .06, 0, None, von=None, bis=.22, aus=.08)
S(w('E8', 3, -.1), 'stoff', .15, .2, von=.2, bis=1.5, aus=.3); S(w('E8', 7, -.4), 'stoff', .12, .2, von=1.0, bis=2.2, aus=.3)
S(a('DREHT', .0), 'atem_frau', .08, .1, von=2.6, bis=3.4, tempo=1.2, ein=.1, aus=.2)
# ---- weiche Uebergaenge: leiser Stoff statt voelliger Stille, unter der Decke Stoff und Jules flacher Atem
S(a('E3', -.40), 'stoff', .05, .1, von=.3, bis=1.3, ein=.30, aus=.4, hi=4000); S(b('E3', -.05), 'stoff', .035, 0, von=.5, bis=1.2, ein=.25, aus=.3, hi=3500)
S(a('NICHTS', -.42), 'stoff', .030, .1, von=.9, bis=1.6, ein=.30, aus=.3, hi=2500); S(a('NICHTS', .72), 'atem_frau', .035, .3, von=.35, bis=1.2, ein=.35, aus=.4, hi=2400)
S(a('SCHNITTE', -.10), 'stoff', .11, .1, 'decke', von=.3, bis=1.5, ein=.20, aus=.4, hi=3500); S(a('SCHNITTE', .10), 'atem_frau', .085, .2, 'decke', von=.35, bis=1.3, ein=.15, aus=.3, hi=3000); S(a('SCHNITTE', 1.0), 'atem_frau', .075, .2, 'decke', von=2.6, bis=3.7, ein=.15, aus=.3, hi=3000)
# ---- Dein Foto
schlag(w('S0', 6, -.18), .24); schlag(w('S0', 12, -.05), .34); S(w('S0', 12, .05), 'turm_eisen_knarrt', .035, 0, von=.4, bis=1.0, tempo=.8, hi=2600); S(a('S1', -.20), 'stoff', .10, .2, von=.2, bis=1.4, aus=.3)
schlag(a('GESICHT', -.08), .85); S(a('GESICHT', -.10), 'schreck', .24, 0, None, von=0, bis=1.25, aus=.10); S(a('GESICHT', .05), 'turm_eisen_knarrt', .05, 0, None, von=.4, bis=1.2, tempo=.7, hi=3000)
S(b('S2', .02), 'atem_frau', .05, .2, von=2.6, bis=3.3, hi=2500, ein=.12, aus=.2)
schlag(a('BODEN', -.02), .60); S(a('BODEN', .60), 'diele_knarrt', .045, -.2, von=.2, bis=1.4, tempo=.8, hi=2400, ein=.1, aus=.4); S(a('BODEN', 1.7), 'atem_frau', .035, -.2, von=0, bis=2.3, hi=2200, ein=.5, aus=.5)   # unter dem Bett
summen(b('BODEN', .10), .22); S(b('BODEN', -.05), 'atem_frau', .04, .3, von=0, bis=.85, hi=2500, ein=.3, aus=.3)   # leiser Atem traegt in den Anfang zurueck
def herz(t0, t1, s0, s1, g0, g1):
    t = t0
    while t < t1 - .1: u = (t - t0)/(t1 - t0); g = g0 + (g1 - g0)*u; S(t, 'herzschlag', g, 0, None, von=0, bis=.26, hi=400, ein=.05); S(t + .20, 'herzschlag', g*.7, 0, None, von=.30, bis=.75, hi=400, ein=.04, aus=.15); t += s0 + (s1 - s0)*u
herz(a('TIPPT', -.3), VIB[2], .95, .85, .10, .18); herz(a('NICHTS'), LI - .1, .80, .70, .14, .26); herz(a('E8', 2), a('S0', -.2), 1.0, .85, .08, .16); herz(w('S0', 6), a('GESICHT', -.2), .82, .66, .12, .24); herz(a('S2', .7), b('BODEN', -.5), .95, 1.05, .14, .16)
# ---- Flaechen und Musik: sehr leise, reisst an den wichtigen Stellen ab
def flaeche(n, t0, t1, g, ein=.6, aus=.6, **k):
    x = K(n, **k); L = int((t1 - t0)*SR); u = int(.8*SR); y = np.zeros(L + len(x) + u, F4); i = 0; q = raute(x, .8, .8)
    while i < L: y[i:i + len(q)] += q; i += len(q) - u
    leg(bett, t0, raute(y[:L], ein, aus), g)
flaeche('drone_dunkel', a('VIB1'), a('E3', -.3), .030, 1.5, .4, hi=420); flaeche('drone_dunkel', a('PINSEL', -.12), a('J0', 1.), .05, .7, 1.2, hi=420)
flaeche('spannung_steigt', w('E2', 10, -.1), a('E3', -.3), .035, 1., .08, hi=2200); flaeche('drone_dunkel', a('D0'), STILLE, .034, 1.5, .1, hi=420)
flaeche('spannung_steigt', w('S0', 6), a('GESICHT', -.1), .06, 1.2, .03, hi=2600); flaeche('drone_dunkel', a('DREHT'), a('GESICHT', -.08), .035, 1.5, .03, hi=420)
flaeche('drone_dunkel', a('S2', -.05), b('BODEN', .1), .045, .5, .5, hi=420)
def stueck(n, von, t0, t1, g, ein, aus):
    m = musik(n, von, t1 - t0 + .1); m = filt(m, 45, 5000); h = np.sqrt(oaconvolve((m**2).mean(1), np.hanning(2*SR)/SR, 'same').clip(1e-7)); m = m*((h/np.median(h))**-.6)[:, None]; m /= np.sqrt((m**2).mean()) + 1e-9; L = int((t1 - t0)*SR); m = np.array(m[:L], F4); q, r = int(ein*SR), int(aus*SR); m[:q] *= np.linspace(0, 1, q)[:, None]; m[-r:] *= np.linspace(1, 0, r)[:, None]; i = int(t0*SR); m = m[:N - i]; mus[i:i + len(m)] += m*g
U = 'The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe.mp3'; G = 'Doppelg_nger__Dark__Unsettling_Horror_Music__Copyright_Safe.mp3'
stueck(U, 4, .5, a('E2', -.3), .010, 4, .4); stueck(G, 40, a('E2'), a('E3', -.28), .015, 2, .25); stueck(G, 255, a('VIB2', .5), a('GELESEN', .2), .016, 2, .3); stueck(U, 62, a('N2'), STILLE, .017, 1.5, .08); stueck(G, 290, a('SCHNITTE'), a('GESICHT', -.1), .017, 2, .04); stueck(U, 62, a('BODEN'), b('BODEN', .3), .016, .6, .5)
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
