"""Ton fuer "Das vierte Date": Stimmen, vorhandene Geraeusche und Musik, nichts wird neu erzeugt.
KLAENGE=<ordner> python3 ton-blinddate.py <build> -> roh.wav, dazu nur-effekte.wav und ereignisse.json fuer tonpruefe.py. Zeiten aus plan.json wie in web/film-blinddate.js"""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from schritte import Schritte, treffer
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
RAUM = {'saal': (.55, 3200, .07), 'fern': (.9, 2200, .22), 'nah': (.15, 4200, .04)}; _r = {}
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
saal = 'saal'; st, fx, bett, mus = [np.zeros((N, 2), F4) for _ in range(4)]; E = []
WER = ('viktor', 'clara', 'kellnerin'); SPUR = {q: sf.read(f'{B}/spur_{q}.wav', dtype='float32')[0] for q in WER}; rms = lambda x: np.sqrt((x**2).mean() + 1e-12); satz = [(k, z) for k, z in Z.items() if z.get('w')]
SEITE = {'viktor': .10, 'clara': -.10, 'kellnerin': .04}
for k, z in satz:
    x = raute(SPUR[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .08)*SR)], .025, .05); leg(st, z['a'] - .04, x*((.105 if z['wer'] == 'kellnerin' else .115)/rms(x)), 1, SEITE[z['wer']], saal)
S = lambda t, n, g, pan=0, ort=saal, nass=1, **k: leg(fx, t, K(n, **k), g, pan, ort, nass)
def T_(t, name, n, g, pan=0, merk=True, **k):
    """Handlungsgeraeusch: der hoerbare Anschlag liegt genau auf t"""
    treffer(fx, t, K(n, **k), g, pan)
    if merk: E.append([round(float(t), 4), name])
def schlag(t, g): S(t, 'schlag_tief', g, 0, None, von=None, bis=2.8, hi=500, aus=1.8)
GEHT, SETZ, ALL, MK, KI, FT, MP, KP, EN = [a(k) for k in ('GEHT', 'SETZT', 'ALLE', 'MARKEN', 'KIPPT', 'FOTO', 'MAPPE', 'KLAPPT', 'ENDE')]
# ---- Anfang: Restaurant, sein Handy, das Glas
S(.05, 'stoff', .03, .2, von=.3, bis=1.1, aus=.3); T_(a('V0', -.02), 'Glas wird gehoben', 'weinglas_4', .050, .15, von=None, bis=.5, aus=.2)
SU = w('V1', 6, -.55); T_(SU + .02, 'Handy vibriert', 'handy_vibriert', .13, .1, von=None, bis=1.35, aus=.12)
# ---- er steht auf und geht
T_(GEHT + .16, 'Stuhl rueckt zurueck', 'stuhl_1', .13, .15, von=None, bis=.75, aus=.2); S(GEHT + .25, 'stoff', .06, .1, von=.5, bis=1.3, aus=.3)
SC = Schritte(KD); E += SC.setze(fx, json.load(open(B + '/schritte.json')), boden='absatz', laut=.060)
weg = [[GEHT + 2.62 + .56*i, 'viktor', ('Left', 'Right')[i % 2], 'saal', 'gehen'] for i in range(3)]; her = [[SETZ - .98 + .54*i, 'viktor', ('Left', 'Right')[i % 2], 'saal', 'gehen'] for i in range(2)]
for L, f in ((weg, lambda t, q: .62 - .16*(t - GEHT - 2.6)), (her, lambda t, q: .45 + .3*(t - SETZ + 1))): SC.setze(fx, L, boden='absatz', laut=.045, naehe=f)
# ---- der Knopf im Ohr: ganz leises Funkknacken
S(a('TELLER', 1.55), 'funk_1', .020, -.2, None, von=None, bis=.5, lo=900, hi=3400, aus=.1); S(a('NICKT', .75), 'funk_2', .024, .1, None, von=None, bis=.6, lo=900, hi=3400, aus=.1); S(a('NICKT', .05), 'stoff', .035, 0, von=.2, bis=.9, aus=.2)
# ---- Wein
T_(a('GIESST', .33), 'Wein laeuft', 'klassentreffen_wein_eingiessen', .10, -.1, von=None, bis=1.12, ein=.02, aus=.10)
S(a('K1', -.1), 'stoff', .025, .1, von=1.0, bis=1.8, aus=.3)
# ---- Foto in die Mappe, Mappe zu
S(FT - .03, 'papier', .28, -.1, 'nah', von=.08, bis=.62, aus=.2); T_(FT + .965, 'Foto liegt', 'papier', .075, -.1, von=3.09, bis=3.26, ein=.002, aus=.08); T_(FT + 1.83, 'Mappe zu', 'klassentreffen_buch_faellt', .055, 0, von=None, bis=.35, hi=5000, aus=.2)
# ---- er setzt sich
T_(SETZ + .55, 'Stuhl ran', 'stuhl_4', .10, .15, von=None, bis=.8, aus=.25); S(SETZ + .9, 'stoff', .05, .1, von=1.2, bis=2.0, aus=.3)
KS = w('V3', 5, -.06); T_(KS + .14, 'Schluessel rutscht', 'schluesselbund_2', .085, .1, von=None, bis=.55, aus=.2)
# ---- Rechnung hinueber, auf
S(MP + .25, 'stoff', .065, 0, 'nah', von=.2, bis=1.05, lo=500, ein=.08, aus=.25); S(MP + 1.35, 'papier', .20, .1, 'nah', von=.1, bis=.6, aus=.2); T_(MP + 1.90, 'Mappe faellt auf', 'klassentreffen_buch_faellt', .050, 0, von=None, bis=.35, hi=4500, aus=.2)
schlag(a('STARR', .10), .26); schlag(a('C6', -.08), .14); schlag(w('C6', 6, .02), .20)
# ---- das Foto wird aufgeklappt
T_(KP + .45, 'Foto wird aufgeklappt', 'papier', .38, -.1, von=.0, bis=.78, ein=.01, aus=.2); schlag(KP + 1.15, .30)
# ---- sein Gesicht kippt: nur Herzschlag, dann Stille. Dann alle Stuehle auf einmal
schlag(KI + .5, .22)
for i, (n, v0, p) in enumerate((('stuhl_1', .20, -.5), ('stuhl_2', .19, .5), ('stuhl_3', .18, -.2), ('stuhl_4', .20, .3), ('stuhl_ruecken_1', .19, -.4), ('stuhl_1', .15, .1))): T_(ALL + .56 + .012*(i % 3), 'alle Stuehle', n, v0, p, merk=i == 0, von=None, bis=.95, tempo=1 + .05*(i - 2), aus=.3)
schlag(ALL + .58, .60)
for i in range(4): S(ALL + .7 + .12*i, 'stoff', .05, (-.4, .4, -.2, .2)[i], von=.2 + .5*i, bis=1.0 + .5*i, aus=.3)
# ---- Marken: Leder klappt auf
S(MK, 'stoff', .08, 0, von=.4, bis=1.1, aus=.3)
for i in range(6): T_(MK + .06 + .055*i, 'Marke auf', ('klassentreffen_klapphandy', 'gurt_1')[i % 2], .075, (-.4, .4, -.2, -.5, .1, .2)[i], merk=i == 0, von=None, bis=.16, hi=4200, tempo=.9 + .04*i, aus=.06)
schlag(MK + .05, .55); schlag(MK + 1.72, .34); schlag(MK + 3.17, .30)
T_(MK + 1.75, 'Marke gross', 'klassentreffen_klapphandy', .070, -.1, von=None, bis=.16, hi=4200, aus=.06); T_(MK + 3.20, 'zweite Marke gross', 'klassentreffen_klapphandy', .070, .1, von=None, bis=.16, hi=4200, tempo=.93, aus=.06)
# ---- Handschellen klicken neben dem Tisch, dann die Nachricht
S(EN + .04, 'handschellen_2', .13, .2, saal, von=None, bis=.8, aus=.2); T_(EN + .57, 'Nachricht', 'handy_vibriert', .12, 0, von=None, bis=.42, aus=.08)
schlag(EN + 1.5, .26); KA = D - 2.75; schlag(KA + .02, .30)
def herz(t0, t1, s0, s1, g0, g1):
    t = t0
    while t < t1 - .1: u = (t - t0)/(t1 - t0); g = g0 + (g1 - g0)*u; S(t, 'herzschlag', g, 0, None, von=0, bis=.26, hi=400, ein=.05); S(t + .20, 'herzschlag', g*.7, 0, None, von=.30, bis=.75, hi=400, ein=.04, aus=.15); t += s0 + (s1 - s0)*u
def flaeche(n, t0, t1, g, ein=.6, aus=.6, **k):
    x = K(n, **k); L = int((t1 - t0)*SR); u = int(.8*SR); y = np.zeros(L + len(x) + u, F4); i = 0; q = raute(x, .8, .8)
    while i < L: y[i:i + len(q)] += q; i += len(q) - u
    leg(bett, t0, raute(y[:L], ein, aus), g)
herz(a('C6'), a('KLAPPT', -.1), .95, .82, .06, .11); herz(KI + .2, ALL + .3, .95, .72, .14, .26)
# Raum: leises Restaurant, das nach und nach verstummt; ab dem Kippen ist es still
flaeche('restaurant_1', 0, a('K0', -.2), .017, .4, .8, von=2, hi=5000); flaeche('restaurant_3', a('K0', -.9), a('NICKT', .3), .010, .8, .9, von=5, hi=3200); flaeche('restaurant_1', SETZ, a('C5', -.1), .013, .8, 1.2, von=14, hi=4200)
flaeche('drone_dunkel', a('K1'), a('C3'), .030, 1., .8, hi=420); flaeche('drone_dunkel', a('C5'), a('KLAPPT', 1.), .036, 1.2, .5, hi=420); flaeche('spannung_steigt', KI + .4, ALL + .50, .060, 1.4, .03, hi=2600)
def stueck(n, von, t0, t1, g, ein, aus):
    m = musik(n, von, t1 - t0 + .1); m = filt(m, 45, 5000); h = np.sqrt(oaconvolve((m**2).mean(1), np.hanning(2*SR)/SR, 'same').clip(1e-7)); m = m*((h/np.median(h))**-.6)[:, None]; m /= np.sqrt((m**2).mean()) + 1e-9; L = int((t1 - t0)*SR); m = np.array(m[:L], F4); q, r = int(ein*SR), int(aus*SR); m[:q] *= np.linspace(0, 1, q)[:, None]; m[-r:] *= np.linspace(1, 0, r)[:, None]; i = int(t0*SR); m = m[:N - i]; mus[i:i + len(m)] += m*g
U = 'The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe.mp3'; G = 'Doppelg_nger__Dark__Unsettling_Horror_Music__Copyright_Safe.mp3'
stueck(U, 6, .0, a('TELLER'), .010, .6, .8); stueck(G, 38, a('TELLER', -.4), a('FOTO', .5), .013, 1., .8); stueck(U, 62, a('FOTO'), a('C5'), .012, 1., .6); stueck(G, 120, a('C5'), KI + .6, .015, 1.2, .8); stueck(G, 255, MK + .1, D, .017, .6, .8)
# ---- Mischung: Musik und Raum im Satz weit unter der Stimme, Geraeusche mindestens 9 dB
sb = lambda x: filt(x.mean(1), 300, 4000); q = lambda x: 20*np.log10(rms(x)); T = np.arange(N)/SR; s1 = sb(st); im = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
def senke(x, ziel, tief):
    s2 = sb(x); g = np.ones(N)
    for k, z in satz: f = min(0, q(im(s1, z)) - q(im(s2, z)) - ziel); g = np.minimum(g, np.interp(T, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, 10**(max(f, -tief)/20), 10**(max(f, -tief)/20), 1]))
    x *= g[:, None].astype(F4)
sf.write(B + '/nur-effekte.wav', fx, SR, subtype='FLOAT'); json.dump(E, open(B + '/ereignisse.json', 'w'), ensure_ascii=False)
grund = bett + mus; senke(grund, 23, 18); senke(fx, 11, 10)
m = st + fx + grund; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.25*SR):] *= np.linspace(1, 0, int(.25*SR))[:, None]; m = np.tanh(m*1.3)/1.3
assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m, SR, subtype='FLOAT')
frei = np.ones(N, bool)
for k, z in satz: frei[max(0, int((z['a'] - .1)*SR)):int((z['b'] + .3)*SR)] = False
s2, s3 = sb(grund), sb(fx); laut = np.mean([q(im(s1, z)) for _, z in satz]); H = SR//2; pa = [q(s2[i:i + H]) for i in range(0, N - H, H) if frei[i:i + H].all()]
print('Musik+Raum unter Stimme:', ' '.join(f'{k}:{q(im(s1, z)) - q(im(s2, z)):.0f}' for k, z in satz)); print('Geraeusche unter Stimme:', ' '.join(f'{k}:{q(im(s1, z)) - q(im(s3, z)):.0f}' for k, z in satz)); print('Pausen: Musik+Raum mindestens %.0f dB unter der Stimme' % (laut - max(pa)))
