"""Ton fuer "Das vierte Date": Stimmen, vorhandene Geraeusche und Musik, nichts wird neu erzeugt.
KLAENGE=<ordner> python3 ton-blinddate.py <build> -> roh.wav, dazu nur-effekte.wav und ereignisse.json fuer tonpruefe.py. Zeiten aus plan.json wie in web/film-blinddate.js"""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from schritte import Schritte, treffer; from schreckton import schlag as schreck, stille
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
    x = raute(SPUR[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .08)*SR)], .025, .05); leg(st, z['a'] - .04, x*((.105 if z['wer'] == 'kellnerin' else .103 if k == 'C7' else .115)/rms(x)), 1, SEITE[z['wer']], saal)
S = lambda t, n, g, pan=0, ort=saal, nass=1, **k: leg(fx, t, K(n, **k), g, pan, ort, nass)
def T_(t, name, n, g, pan=0, merk=True, **k):
    """Handlungsgeraeusch: der hoerbare Anschlag liegt genau auf t"""
    treffer(fx, t, K(n, **k), g, pan)
    if merk: E.append([round(float(t), 4), name])
def schlag(t, g): S(t, 'schlag_tief', g, 0, None, von=None, bis=2.8, hi=500, aus=1.8)
GEHT, SETZ, ALL, MK, KI, FT, MP, KP, EN = [a(k) for k in ('GEHT', 'SETZT', 'ALLE', 'MARKEN', 'KIPPT', 'FOTO', 'MAPPE', 'KLAPPT', 'ENDE')]
FALL, ZU = FT + 1.12, (FT + 1.42, FT + 2.55); GI = a('GIESST'); GK = [GI + .25, GI + 1.30, GI + 2.10, GI + 2.95]; FL0, FL1 = GK[1] - .14, GK[2] + .20
# ---- Anfang: Restaurant, sein Handy, das Glas
S(.05, 'stoff', .03, .2, von=.3, bis=1.1, aus=.3); T_(a('V0', -.02), 'Glas wird gehoben', 'weinglas_4', .050, .15, von=None, bis=.5, aus=.2)
SU = w('V1', 6, -.55); T_(SU + .02, 'Handy vibriert', 'handy_vibriert', .13, .1, von=None, bis=1.35, aus=.12)
# ---- er steht auf und geht
T_(GEHT + .52, 'Stuhl rueckt zurueck', 'stuhl_1', .15, .15, von=None, bis=1.0, tempo=.92, aus=.3); S(GEHT + .30, 'stoff', .06, .1, von=.5, bis=1.5, ein=.1, aus=.4); S(GEHT + 1.75, 'stoff', .035, .1, von=1.2, bis=2.0, ein=.05, aus=.3)
SC = Schritte(KD); E += SC.setze(fx, json.load(open(B + '/schritte.json')), boden='absatz', laut=.060)
# ---- der Knopf im Ohr: ganz leises Funkknacken
S(a('TELLER', 1.55), 'funk_1', .020, -.2, None, von=None, bis=.5, lo=900, hi=3400, aus=.1); S(a('NICKT', .75), 'funk_2', .024, .1, None, von=None, bis=.6, lo=900, hi=3400, aus=.1); S(a('NICKT', .05), 'stoff', .035, 0, von=.2, bis=.9, aus=.2)
# ---- Wein
WL = FL0 + .06; T_(WL, 'Wein laeuft', 'klassentreffen_wein_eingiessen', .10, -.1, von=None, bis=FL1 - FL0 - .02, ein=.03, aus=.16); S(FL0 - 1.0, 'stoff', .025, -.1, von=.4, bis=1.2, ein=.1, aus=.4)
S(a('K1', -.1), 'stoff', .025, .1, von=1.0, bis=1.8, aus=.3)
# ---- Foto in die Mappe, Mappe zu
S(FT + .02, 'papier', .24, -.1, 'nah', von=.08, bis=.72, ein=.05, aus=.25); T_(FALL + .46, 'Foto liegt', 'papier', .060, -.1, von=3.09, bis=3.26, ein=.002, aus=.08); S(ZU[0] + .1, 'stoff', .03, -.1, 'nah', von=.2, bis=1.0, lo=500, ein=.1, aus=.3); T_(ZU[1] - .10, 'Mappe zu', 'klassentreffen_buch_faellt', .042, 0, von=None, bis=.35, hi=4200, aus=.2)
# ---- er setzt sich
T_(SETZ + 1.02, 'Stuhl ran', 'stuhl_4', .10, .15, von=None, bis=.9, aus=.3); S(SETZ + 1.55, 'stoff', .05, .1, von=1.0, bis=2.1, ein=.1, aus=.4)
KS = w('V3', 5, -.06); T_(KS + .20, 'Schluessel rutscht', 'schluesselbund_2', .080, .1, von=None, bis=.80, ein=.02, aus=.3)
# ---- Rechnung hinueber, auf
S(MP + .24, 'stoff', .065, 0, 'nah', von=.2, bis=1.05, lo=500, ein=.10, aus=.25); S(MP + 1.62, 'papier', .15, .1, 'nah', von=.1, bis=.8, ein=.1, aus=.3); T_(MP + 2.68, 'Mappe liegt offen', 'klassentreffen_buch_faellt', .036, 0, von=None, bis=.35, hi=3800, aus=.2)
schlag(a('STARR', .10), .26); schlag(a('C6', -.08), .14); schlag(w('C6', 6, .02), .20)
# ---- das Foto wird aufgeklappt
T_(KP + .45, 'Foto wird aufgeklappt', 'papier', .38, -.1, von=.0, bis=.78, ein=.01, aus=.2); schlag(KP + 1.15, .30)
# ---- sein Gesicht kippt: nur Herzschlag, dann Stille. Dann alle Stuehle auf einmal
schlag(KI + .5, .22)
for i, (n, v0, p) in enumerate((('stuhl_1', .20, -.5), ('stuhl_2', .19, .5), ('stuhl_3', .18, -.2), ('stuhl_4', .20, .3), ('stuhl_ruecken_1', .19, -.4), ('stuhl_1', .15, .1))): T_(ALL + .56 + .012*(i % 3), 'alle Stuehle', n, v0, p, merk=i == 0, von=None, bis=.95, tempo=1 + .05*(i - 2), aus=.3)
schlag(ALL + .58, .45)
for i in range(4): S(ALL + .8 + .30*i, 'stoff', .05, (-.4, .4, -.2, .2)[i], von=.2 + .5*i, bis=1.0 + .5*i, aus=.3)
# ---- Marken: Leder klappt auf
S(MK, 'stoff', .08, 0, von=.4, bis=1.1, aus=.3)
for i in range(6): T_(MK + .06 + .055*i, 'Marke auf', ('klassentreffen_klapphandy', 'gurt_1')[i % 2], .075, (-.4, .4, -.2, -.5, .1, .2)[i], merk=i == 0, von=None, bis=.16, hi=4200, tempo=.9 + .04*i, aus=.06)
schlag(MK + 1.72, .34); schlag(MK + 3.17, .30)
T_(MK + 1.75, 'Marke gross', 'klassentreffen_klapphandy', .070, -.1, von=None, bis=.16, hi=4200, aus=.06); T_(MK + 3.20, 'zweite Marke gross', 'klassentreffen_klapphandy', .070, .1, von=None, bis=.16, hi=4200, tempo=.93, aus=.06)
# ---- Schluss: das Handy summt auf dem Tisch, drei leise Toene (jeder tiefer), Nachricht, Stille, Fenster, Tuer
ON, NACHR, GES, FEN, TUER, STILL = [EN + 1.70, EN + 2.30, EN + 2.90], EN + 3.65, EN + 6.60, EN + 8.35, EN + 11.05, 2.15; KA = D - 2.5
S(EN + .02, 'handschellen_2', .10, .2, saal, von=None, bis=.7, aus=.2); S(EN + .02, 'stoff', .05, 0, von=.4, bis=1.1, aus=.3)
for i in range(6): T_(EN + .30 + 1.05*i, 'Handy summt', 'handy_vibriert', (.12, .09, .07, .05, .05, .05)[i], .1, merk=i == 0, von=.1, bis=.65, ein=.06, aus=.12)
for i, t in enumerate(ON): T_(t, 'online %d' % (i + 1), 'aufzug_ding_2', .060, (-.15, .15, 0)[i], von=None, bis=.95, tempo=(.84, .75, .63)[i], hi=3400, aus=.7); S(t, 'lichtschalter_2', .035, 0, None, von=None, bis=.16, hi=3000); schlag(t, .10 + .05*i)
T_(NACHR + .02, 'Nachricht', 'aufzug_ding_2', .070, 0, von=None, bis=1.4, tempo=.50, hi=2600, aus=1.0); schlag(NACHR + 1.45, .24)
S(GES + .30, 'keuchen_mann', .060, .1, 'nah', von=2.7, bis=3.6, ein=.10, aus=.25)
S(FEN + .02, 'wassertropfen_2', .09, -.2, None, von=.18, bis=.75, aus=.3)
for i, (x, n, v0, d, tp) in enumerate(((.22, 'kauen_nass_1', .25, .62, .55), (.78, 'kauen_nass_2', .10, .55, .50), (1.36, 'schluck_tief_1', .20, 1.3, 1.15))): S(FEN + x, n, .10 + .025*i, (-.35, .35, 0)[i], 'nah', von=v0, bis=v0 + d, tempo=tp, hi=2600, ein=.06, aus=.35); schlag(FEN + x + .22, .20 + .10*i)
q0 = int((FEN + STILL)*SR); q1 = q0 + int(.09*SR); fx[q0:q1] *= np.linspace(1, 0, q1 - q0)[:, None]; fx[q1:] = 0   # eine halbe Sekunde alles still
T_(TUER - .06, 'Tuer geht auf', 'turm_eisen_knarrt', .022, .2, merk=False, von=.25, bis=1.7, tempo=1.05, hi=5200, ein=.05, aus=.35); 
for i, dt in enumerate((.06, .0, .05, .13, .18, .11, .15, .24)): S(TUER + .36 + dt, 'wassertropfen_1', .055, .1 + .05*(i % 3), 'nah', von=None, bis=.12, tempo=.60 + .04*i, hi=2400, aus=.08)
def herz(t0, t1, s0, s1, g0, g1):
    t = t0
    while t < t1 - .1: u = (t - t0)/(t1 - t0); g = g0 + (g1 - g0)*u; S(t, 'herzschlag', g, 0, None, von=0, bis=.26, hi=400, ein=.05); S(t + .20, 'herzschlag', g*.7, 0, None, von=.30, bis=.75, hi=400, ein=.04, aus=.15); t += s0 + (s1 - s0)*u
def flaeche(n, t0, t1, g, ein=.6, aus=.6, **k):
    x = K(n, **k); L = int((t1 - t0)*SR); u = int(.8*SR); y = np.zeros(L + len(x) + u, F4); i = 0; q = raute(x, .8, .8)
    while i < L: y[i:i + len(q)] += q; i += len(q) - u
    leg(bett, t0, raute(y[:L], ein, aus), g)
herz(a('C6'), a('KLAPPT', -.1), .95, .82, .06, .11); herz(KI + .2, ALL + .3, .95, .72, .14, .26); herz(NACHR + .5, FEN, .80, .60, .10, .26)
# Raum: leises Restaurant, das nach und nach verstummt; ab dem Kippen ist es still
flaeche('restaurant_1', 0, a('K0', -.2), .017, .4, .8, von=2, hi=5000); flaeche('restaurant_3', a('K0', -.9), a('NICKT', .3), .010, .8, .9, von=5, hi=3200); flaeche('restaurant_1', SETZ, a('C5', -.1), .013, .8, 1.2, von=14, hi=4200)
flaeche('drone_dunkel', a('K1'), a('C3'), .030, 1., .8, hi=420); flaeche('drone_dunkel', a('C5'), a('KLAPPT', 1.), .036, 1.2, .5, hi=420); flaeche('spannung_steigt', NACHR + .8, FEN + STILL - .02, .050, 1.8, .02, hi=2400); flaeche('drone_dunkel', EN, FEN + STILL, .034, .8, .02, hi=420); flaeche('wasser_schiesst_1', TUER - .05, TUER + 1.05, .010, .1, .05, hi=900); flaeche('spannung_steigt', KI + .4, ALL + .50, .060, 1.4, .03, hi=2600)
def stueck(n, von, t0, t1, g, ein, aus):
    m = musik(n, von, t1 - t0 + .1); m = filt(m, 45, 5000); h = np.sqrt(oaconvolve((m**2).mean(1), np.hanning(2*SR)/SR, 'same').clip(1e-7)); m = m*((h/np.median(h))**-.6)[:, None]; m /= np.sqrt((m**2).mean()) + 1e-9; L = int((t1 - t0)*SR); m = np.array(m[:L], F4); q, r = int(ein*SR), int(aus*SR); m[:q] *= np.linspace(0, 1, q)[:, None]; m[-r:] *= np.linspace(1, 0, r)[:, None]; i = int(t0*SR); m = m[:N - i]; mus[i:i + len(m)] += m*g
U = 'The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe.mp3'; G = 'Doppelg_nger__Dark__Unsettling_Horror_Music__Copyright_Safe.mp3'
stueck(U, 6, .0, a('TELLER'), .010, .6, .8); stueck(G, 38, a('TELLER', -.4), a('FOTO', .5), .013, 1., .8); stueck(U, 62, a('FOTO'), a('C5'), .012, 1., .6); stueck(G, 120, a('C5'), KI + .6, .015, 1.2, .8); stueck(G, 255, MK + .1, FEN + STILL, .017, .6, .03); stueck(G, 285, KA - .02, D, .015, .3, .8)
# ---- Spannung aus Angst: Brummen ab der Warnung, Herzschlag, der schneller wird, schiefe Geigen, die steigen
flaeche('spannung_teppich_1', a('K0'), a('NICKT', .3), .10, 2., 1.2); flaeche('spannung_teppich_2', a('FOTO', .5), a('C5'), .10, 2., 1.2); flaeche('spannung_teppich_1', a('C5'), ALL, .15, 1.5, .1); flaeche('spannung_teppich_2', MK + 1., EN, .10, 1.5, .8); flaeche('spannung_teppich_1', EN, FEN + STILL, .20, 1., .05)
flaeche('herz_schneller_1', a('C5'), KI + .3, .10, 1.5, .5); flaeche('herz_schneller_2', EN + .4, FEN + STILL, .22, 1., .03)
flaeche('geigen_steigen_1', KI - .6, ALL + .1, .10, 1.8, .08); flaeche('geigen_steigen_2', NACHR + .4, FEN + STILL, .20, 2.4, .03)
# ---- Drei Schlaege: A auf dem Schnitt zu den Ausweisen, danach Totenstille; B das erste Gesicht im Fenster; C die Finger an der Tuer, der lauteste im ganzen Film. Davor immer fast still
sch = np.zeros((N, 2)); SA, SB, SC_ = np.ceil(MK*24)/24, FEN + .80, TUER + .22; kl = lambda aus, *n: [K(x, bis=aus, aus=aus*.7) for x in n]
schreck(sch, SA, kl(1.3, 'schreck_schlag_2', 'geigen_reissen_2', 'knochen_brechen_2', 'schrei_verzerrt_2'), [.90, .90, .82, .36])
schreck(sch, SB, kl(1.2, 'schreck_schlag_2', 'geigen_reissen_1', 'schrei_verzerrt_2', 'knochen_brechen_2'), [.62, .60, .50, .50])
schreck(sch, SC_, kl(2.7, 'schreck_schlag_1', 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_1'), [.8, 1., .8, .9]); schreck(sch, SC_ + .16, kl(2.4, 'knochen_brechen_2', 'schrei_verzerrt_2', 'geigen_reissen_2'), [.6, .5, .4])
E += [[round(SB, 4), 'Schlag B: erstes Gesicht'], [round(SC_, 4), 'Schlag C: Finger an der Tuer']]   # A liegt auf 'Marke auf'
for z in (bett, mus, fx): stille(z, SA - .02, .75, .2, .06)
for z in (bett, mus, fx): stille(z, SB - .02, .70, .2, .05)
for z in (bett, mus): stille(z, MK + 1.68, MK + 1.68 - SA, .02, .0); stille(z, TUER, TUER - SB, .02, .0)
fx[int((MK + .5)*SR):int((MK + 1.66)*SR)] *= .15; fx[int((SB + .9)*SR):int(TUER*SR)] *= .10
stille(mus, KA, .9, .1)
sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT')
# ---- Mischung: Musik und Raum im Satz weit unter der Stimme, Geraeusche mindestens 9 dB
sb = lambda x: filt(x.mean(1), 300, 4000); q = lambda x: 20*np.log10(rms(x)); T = np.arange(N)/SR; s1 = sb(st); im = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
def senke(x, ziel, tief):
    s2 = sb(x); g = np.ones(N)
    for k, z in satz: f = min(0, q(im(s1, z)) - q(im(s2, z)) - ziel); g = np.minimum(g, np.interp(T, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, 10**(max(f, -tief)/20), 10**(max(f, -tief)/20), 1]))
    x *= g[:, None].astype(F4)
sf.write(B + '/nur-effekte.wav', (fx + sch).astype(F4), SR, subtype='FLOAT'); json.dump(E, open(B + '/ereignisse.json', 'w'), ensure_ascii=False)
grund = bett + mus; senke(grund, 23, 18); senke(fx, 11, 10)
m = st + fx + grund; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.25*SR):] *= np.linspace(1, 0, int(.25*SR))[:, None]; m = np.tanh(m*1.3)/1.3
assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m, SR, subtype='FLOAT')
frei = np.ones(N, bool)
for k, z in satz: frei[max(0, int((z['a'] - .1)*SR)):int((z['b'] + .3)*SR)] = False
s2, s3 = sb(grund), sb(fx); laut = np.mean([q(im(s1, z)) for _, z in satz]); H = SR//2; pa = [q(s2[i:i + H]) for i in range(0, N - H, H) if frei[i:i + H].all()]
print('Musik+Raum unter Stimme:', ' '.join(f'{k}:{q(im(s1, z)) - q(im(s2, z)):.0f}' for k, z in satz)); print('Geraeusche unter Stimme:', ' '.join(f'{k}:{q(im(s1, z)) - q(im(s3, z)):.0f}' for k, z in satz)); print('Pausen: Musik+Raum mindestens %.0f dB unter der Stimme' % (laut - max(pa)))
