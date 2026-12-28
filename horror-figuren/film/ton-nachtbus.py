"""Ton fuer "Um 3 Uhr ruft mein Mann an. Er liegt neben mir." (nachtbus): Stimmen und nur echte ElevenLabs-Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt).
KL=<klaenge> python3 film/ton-nachtbus.py <build> -> roh.wav, schreck.wav, fx.wav, ereignisse.json"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from schritte import lade, filt, treffer, anschlag, Schritte, SR
import atem as AT
from schreckton import schlag, stille as leer
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; SC = [q[0] for q in json.load(open(B + '/szenen.json'))] + [D]; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t)); _k = {}
def k(n):
    if n not in _k:
        x = lade(next(f for f in (f'{KL}/{n}.ogg', f'{KL}/{n}.mp3') if os.path.exists(f))); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def ab_(n, d, vor=.02, ein=.002, aus=.15): i = anschlag(k(n)); return norm(st(n, max(0, i - vor), min(len(k(n))/SR, i + d), ein, aus))
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
tief = lambda x, f: np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)
fx, amb, at, mus, sch, wes = (np.zeros((N, 2)) for _ in range(6)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def lauf(x, ab, n, ub=.6):
    u = min(int(ub*SR), len(x)//4); y = x.copy(); q = np.linspace(0, 1, u); y = np.concatenate([y[u:-u], y[-u:]*np.sqrt(1 - q) + y[:u]*np.sqrt(q)]); return np.take(y, int(ab*SR) + np.arange(n), mode='wrap')
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); q = t0 + np.arange(n)/SR; leg(z, t0, rand(lauf(x, ab, n)*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
T1, T2, T3, S0 = a('sitzt', 1.55), a('holz', .55), a('dreht', 1.35), a('schluss'); AUS, AUF, T4 = S0 + 1.55, S0 + 2.25, S0 + 3.95; F0, LL, KL_, LI = a('fenster'), a('lauf'), a('klick'), a('licht', .15); FS = F0 + 1.05; STOPP = a('J2', 2.05)
bruecke = [(schn(a('J1')), schn(w('J1', 5))), (schn(w('P0', 7)), schn(w('P0', 13)))]; draussen = schn(F0); bad0 = schn(a('E4'))
# ---- Raum: Schlafzimmer mit Uhr, Bad fast still, draussen Nachtwind, an der Bruecke mehr Wind und aechzendes Eisen
wi = rms(filt(k('wind'), 110, 1700)); wd_ = rms(filt(k('wind'), 60, 420)); uh = rms(filt(k('wanduhr'), 250, 7000)); st_ = rms(filt(k('turm_sturm'), 90, 1500)); tr_ = rms(filt(k('wald_nacht_tropfen_1'), 250, 7000))
teppich(amb, uh, 0, bad0, [(0, .5), (a('E2'), .9), (a('spur'), .8), (a('stille', -.1), 1.0), (a('stille', .3), 1.9), (a('J2', -.2), 1.9), (a('J2'), .9), (STOPP, .8), (T1 - 1.0, 1.6), (bad0, .7)], .0062, .3, -.3); teppich(amb, wd_, 0, draussen, [(0, .8), (draussen, .8)], .0042, 5, .2)
for t0, t1 in bruecke: teppich(amb, st_, t0, t1, [(t0, 1), (t1, 1)], .0150, 3, 0, .05, .05); leg(amb, t0 + .3, norm(filt(st('mast_aechzt_1', 1, 3, .1, .4), 120, 3000)), .035, .4)
teppich(amb, wi, draussen, D, [(draussen, 1), (a('P0'), .7), (a('klick'), .7), (S0 + 1.4, .8), (AUS, 1.2), (D, 1.2)], .0085, 9); teppich(amb, tr_, draussen, D, [(draussen, .8), (a('P0'), .5), (AUS, .9), (D, .9)], .0040, 2, .3)
# ---- Handlung
so = lambda t, g, p=0.: leg(fx, t, norm(filt(st('stoff', .85, 1.35, .03, .2), 300, 5000)), g, p)
vib = norm(filt(st('handy_vibriert', .0, 1.1, .01, .1), 90, 6000)); gum = norm(filt(st('handy_vibriert', .0, 1.1, .01, .1), 90, 2600))
tr(.02, vib, .13, 'Handy vibriert', -.2); tr(1.55, vib, .06, 'Handy vibriert', -.2); tr(2.46, norm(filt(ab_('schritt_holz_2', .2), 700, 5000)), .05, 'Handy vom Tisch', -.2); tr(a('J0', -.33), norm(filt(ab_('schritt_holz_2', .2), 900, 8000)), .07, 'Sie nimmt an', -.1)
trpf = [ab_('wassertropfen_1', .30, aus=.2), ab_('wassertropfen_2', .30, aus=.2)]; stoffnass = lambda i: norm(filt(trpf[i % 2], 200, 5000))
for n_, t in enumerate(np.arange(.18, T1, 1.9)):   # Tropfen aus seinem Haar, genau wie im Bild
    if a('E2', -.2) < t < T1 - .5 and not any(p < t < q for p, q in bruecke): tr(t, stoffnass(n_), .055 if t < a('J2') else .075, 'Tropfen aus dem Haar', .3)
for t in (T1 + .9, T1 + 1.45): tr(t, stoffnass(1), .06, None, .2)
so(w('E1', 3, .1), .05); tr(a('spur', .15), norm(filt(st('schluesselbund_1', .3, .9, .02, .3), 700, 9000)), .055, 'Schluessel schwingt an der Tuer', -.3); [tr(a('spur', 1.15 + .42*i), norm(filt(trpf[i % 2], 150, 1600)), .05, None, -.3 + .2*i) for i in range(3)]
so(a('stille', .2), .04); so(a('J2', 2.5), .06, -.1); tr(a('J2', 3.0), norm(filt(ab_('diele_knarrt', .8, aus=.4), 200, 3000)), .06, 'Bettkante knarrt', -.1)
S = Schritte(KL); L = [q for q in json.load(open(B + '/schritte.json')) if q[1] == 'nina']; oh = set(); L = [q for q in L if not (round(q[0], 2) in oh or oh.add(round(q[0], 2)))]
EV += S.setze(fx, [q for q in L if q[0] < draussen], boden='dielen', laut=.055)
gras = norm(filt(ab_('schritte_leicht_1', .25), 90, 4500)); nass_ = norm(filt(ab_('nadel_handy_pfuetze', .25), 300, 5000))
for q in L:
    if q[0] > LL - .1: tr(q[0], gras, .16, 'rennt im nassen Gras', 0); tr(q[0] + .01, nass_, .07)
tr(a('E4', .30), norm(filt(ab_('tuer_zu', .6, aus=.4), 90, 3500)), .12, None, .2); tr(a('E4', .78), norm(filt(st('schluessel_dreht', max(0, anschlag(k('schluessel_dreht')) - .02), anschlag(k('schluessel_dreht')) + .7, .004, .2), 200, 9000)), .24, 'Schluessel dreht sich', .2)
tr(w('E4', 6, .5), norm(filt(trpf[0], 150, 2500)), .10, 'Wasser unter der Tuer'); tr(a('N0', -.15), norm(filt(ab_('diele_knarrt', .9, aus=.4), 90, 1500)), .07, 'Er steht vor der Tuer', .3)
kl = norm(filt(ab_('klinke_2', .5, aus=.2), 150, 8000)); tr(a('N1', .45), tief(kl, .7), .15, 'Klinke geht langsam runter', .2); tr(e('N1', .32), kl, .12, 'Klinke springt zurueck', .2); tr(a('D2', .85), norm(filt(ab_('klinke_ruettelt', .5, aus=.2), 200, 7000)), .10, 'Klinke ruettelt', .3)
tr(T2 - .54, norm(filt(ab_('diele_knarrt', .5, aus=.2), 120, 2500)), .06, 'Holz arbeitet')
tr(F0 + .08, norm(filt(st('klassentreffen_fenster_auf', max(0, anschlag(k('klassentreffen_fenster_auf')) - .02), anschlag(k('klassentreffen_fenster_auf')) + .8, .01, .3), 100, 6000)), .17, 'Fenster auf', -.1); so(F0 + .5, .07); tr(FS + .48, norm(filt(ab_('koerper_faellt_1', .4, aus=.2), 60, 1800)), .13, 'Sie landet im Gras'); tr(FS + .50, nass_, .08)
leg(fx, LL + .7, rand(norm(filt(k('taxi_haelt'), 80, 6000)), .25, .5)[:int(2.9*SR)], .13, .35); EV.append([round(LL + 2.75, 3), 'Streifenwagen haelt']); mo = rms(filt(k('auto_innen'), 50, 500)); teppich(wes, mo, schn(LL + 1.4), D, [(LL + 1.4, 1.2), (a('P0'), .9), (a('P0', 2), .5), (LI, .45), (AUS, .2), (D, .15)], .0070, 1, .4, .3, .3)
tr(a('P0', -.10), ab_('autotuer_2', .7, aus=.35), .13, 'Autotuer', .3); leg(fx, e('D3', -.1), norm(filt(k('funk_1'), 400, 3200)), .040, .5)
tu = norm(filt(st('papier', .3, .9, .05, .2), 900, 9000)); leg(fx, a('P1', .1), tu, .05, .2); leg(fx, w('P1', 4), tu, .05, .2)
frei = norm(filt(st('freiton_1', .05, .75, .01, .1), 350, 3400)); tr(KL_ + .10, norm(filt(ab_('hoerer_ab', .3), 500, 3400)), .13, 'Aufgelegt'); tr(KL_ + .55, frei, .06)
tr(LI, ab_('lichtschalter_1', .3), .24, 'Licht im Schlafzimmer', .3)
for t in (a('E5', -.05), a('E5', 1.45), a('E5', 2.75)): tr(t, gum, .07, 'Zu Hause ruft an')
tr(e('E5', .12), norm(filt(ab_('schritt_holz_2', .2), 900, 8000)), .07, 'Sie nimmt an')
kn = [filt(ab_(f'knochen_brechen_{1 + i % 2}', .35, aus=.2), 200, 7000) for i in range(2)]; tr(a('dreht', .50), norm(kn[1]), .13, 'Der Kopf dreht sich an'); tr(T3 + .42, norm(kn[0]), .20, 'Knochen knackt')
sb = lambda t0, d: norm(filt(st('schluesselbund_1', t0, t0 + d, .01, .3), 500, 11000)); tr(w('E6', 5, .1), sb(.2, .9), .10, 'Schluesselbund klirrt'); tr(S0 + .10, sb(.9, 1.1), .17, 'Schluesselbund klirrt'); [tr(t, trpf[0], .11, 'Tropfen vom Finger') for t in np.arange(.62*np.ceil(S0/.62) + .36, S0 + 1.2, .62)]
tr(AUS, ab_('lichtschalter_2', .3), .26, 'Licht aus', .2); tr(T4 - .05, ab_('lichtschalter_2', .3), .20, 'Licht wieder an', 0.); leg(fx, AUS + .02, rand(norm(filt(k('stromausfall_1')[:int(1.2*SR)], 50, 2500)), .01, .8), .07); knr = norm(filt(k('tuer_knarrt'), 120, 5000)); i_ = anschlag(k('tuer_knarrt')); tr(AUF - .08, kl, .17, 'Haustuer geht auf', -.1); leg(fx, AUF + .05, rand(knr[int(max(0, i_ - .05)*SR):][:int(1.25*SR)], .08, .4), .12, -.1)
tr(T4 - .62, norm(filt(trpf[1], 150, 3000)), .06)
# ---- Atem. Er: wie ein Uhrwerk, genau zur Schulter im Bild, bis er eingeatmet aufhoert. Sie: nur wo man sie sieht
pm = AT.zerlege(lade(f'{KL}/atem_mann.ogg')); pm = pm if pm[0] and pm[1] else AT.zerlege(lade(f'{KL}/keuchen_mann.ogg')); pf = AT.zerlege(lade(f'{KL}/keuchen_frau.ogg')); r = np.random.default_rng(4); er = np.zeros((N, 2))
EI, AU_ = tief(filt(pm[0][0][0], 120, 2600), .42), tief(filt(pm[1][0][0], 90, 2200), .38)
for n_ in range(0, 14):
    s_ = STOPP - 3.2*n_   # Ende des Einatmens
    if s_ - 1.3 < 0 or any(p - .3 < s_ < q for p, q in bruecke): continue
    leg(er, s_ - .95, norm(EI), .050 if s_ > a('E2', -.5) else .022, .25)
    if n_ > 0: leg(er, s_ + .15, norm(AU_), .062 if s_ > a('E2', -1) else .026, .25)

stumm = lambda t, d: any(z.get('w') and z['a'] - .05 < t + d*.5 < z['b'] for z in Z.values())
def puste(t, d, g, f=1.): s, m = pf[1][int(r.integers(len(pf[1])))]; leg(at, max(0, t + d*.45 - m/SR), tief(filt(s, 300, 4600), f), g); s, m = pf[0][int(r.integers(len(pf[0])))]; leg(at, max(0, t - .32 - m/SR), tief(filt(s, 400, 5500), f), g*.45)
for t, d, g in [(q[0] - .1, .35, .11) for q in json.load(open(B + '/atem.json'))] + [(t, .35, .10) for t in np.arange(LL + .1, LL + 2.8, .52)] + [(t, .5, .05) for t in (a('stille', .7), a('stille', 2.1), a('sitzt', .5), T1 + 1.3, a('E4', 1.6), e('E4', .15), e('N0', .1), e('N1', .1), F0 + .3, FS + .8, e('P0', .1), e('D3', .1), a('klick', .6), LI + .4, e('E5', .1), T3 + 1.2)]:
    if not stumm(t, d): puste(t, d, g)
roe = rms(filt(k('kehle_roecheln_1'), 70, 3500)); teppich(wes, roe, a('N1', -.4), a('N1', .1), [(0, 1), (D, 1)], .012, .2, .3); teppich(wes, roe, AUF + .7, T4 - .45, [(AUF + .7, .3), (T4, 1.2)], .020, .3, 0, .4, .05)
# ---- Spannung: vor jedem Schreck reisst alles ab
dr = rms(filt(k('drone_dunkel'), 34, 420)); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; herz = [rms(filt(k(q), 40, 9000)) for q in ('herzschlag_handy', 'herzrasen_handy')]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
V = ((T1, .95), (T2, .62), (T3, 1.0), (T4, 1.45))
ab = [3.3] + [t + 1.6 for t, _ in V]; bi = [t - d for t, d in V] + [D - .04]
for i, (t0, t1) in enumerate(zip(ab, bi)):
    if t1 - t0 < 1: continue
    g = (.010, .012, .012, .015, .015)[i]; teppich(mus, tp[i % 2], t0, t1, [(t0, .4), (t0 + 1.5, .8), (t1, 1.3)], g, 2 + i, 0, .6, .08); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.7, 3*i, 0, .3, .06)
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), min(.8, n/SR/3), .06), g)
bis(ge[0], a('E3', -.2), bi[0], .013); bis(ge[1], a('N1'), bi[1], .013); bis(ge[0], a('N2'), bi[2], .014); bis(ge[1], w('E6', 4), S0 + 1.45, .016)
hs = np.zeros((N, 2)); HERZ = [(0, a('D1', -.3), a('J2'), (.6, 1)), (1, a('E3'), bi[0], (.7, 1.1)), (1, T1 + 1.5, a('E4', 2.4), (1.1, .8)), (1, a('N1'), bi[1], (.7, 1.1)), (1, T2 + 1.3, a('P0', -.3), (1.1, .8)), (0, a('J5'), a('klick', 1.4), (.6, .9)), (1, a('N2'), bi[2], (.7, 1.1)), (1, S0, bi[3], (.7, 1.25))]
for i, t0, t1, ku in HERZ: teppich(hs, herz[i], t0, t1, [(t0, ku[0]), (t1, ku[1])], .060, 0, 0, .35, .06)
imh = np.clip(maximum_filter1d((abs(hs[:, 0]) > 1e-3).astype(float), int(.9*SR)), 0, 1); imh = uniform_filter1d(imh, int(.3*SR)); mus *= (1 - .72*imh)[:, None]; amb *= (1 - .45*imh)[:, None]
def schlaege(x):   # Zeiten der einzelnen Schlaege fuer herzpruefe.py
    q = filt(x, 250, 6000); m = 480; h = np.convolve(np.sqrt((q[:len(q)//m*m].reshape(-1, m)**2).mean(1)), np.ones(3)/3, 'same'); L = []
    for i in range(3, len(h) - 3):
        lo = h[max(0, i - 60):i + 60].max()
        if h[i] == h[max(0, i - 14):i + 15].max() and h[i] > .55*lo and h[i] > 1e-4 and (not L or i/100 - L[-1] > .30): L.append(i/100)
    return [round(t, 2) for t in L]
json.dump(schlaege(hs.mean(1)), open(B + '/herz.json', 'w'))
for z, r_ in ((mus, .10), (amb, .8), (hs, .5)): leer(z, a('stille', 1.4), 1.2, .4, r_)
leer(mus, a('E3', 1.0), 1.5, .5, .1); leer(mus, a('klick', 1.0), .9, .2, .2)
for t, d in V: leer(hs, t, d, .04); leer(mus, t, d, .04); leer(at, t, min(d, .6), .3); leer(fx, t, min(d, .42), .08); leer(wes, t, min(d, .45), .1); leer(amb, t, min(d, 1.3), .3, .30)
# ---- Schreckmomente: jeder mit eigenem Klang, der letzte ist der staerkste
kurz = lambda x: x[max(0, int((anschlag(x) - .03)*SR)):][:int(3.2*SR)]
def schreck(t, Q, g, halten, weg, laut=None): z = np.zeros((N, 2)); schlag(z, t, [kurz(k(q) if isinstance(q, str) else q) for q in Q], laut or [.65] + [1]*(len(Q) - 1)); z = np.tanh(z*3.2)*.32; z *= np.interp(np.arange(N)/SR, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
hol = norm(filt(ab_('fenster_tuer_splittert', 1.6, aus=.5), 90, 9000)); vm = norm(kurz(k('viele_muender_schrei_1')))
schreck(T1, ['schreck_schlag_1', 'geigen_reissen_1', 'schrei_verzerrt_2', 'knochen_brechen_1'], .85, .50, .8, [.7, 1.1, .8, .9])
schreck(T2, ['schreck_schlag_2', hol, 'geigen_reissen_2', 'schrei_verzerrt_1'], .93, .70, .8, [.7, 1.2, 1, 1])
schreck(T3, ['schreck_schlag_1', 'knochen_brechen_2', 'geigen_reissen_1', 'turm_schrei'], .92, .60, .9, [.8, 1.2, 1, 1])
schreck(T4, ['schreck_schlag_2', vm, 'schrei_verzerrt_1', 'geigen_reissen_2', 'knochen_brechen_1', 'schrei_verzerrt_2'], 1., 1.20, .30, [.7, 1.3, 1.1, 1, 1, .9])
for t, n in ((T1, 'Er sitzt auf der Bettkante'), (T2, 'Gesicht im Holz'), (T3, 'Sein Kopf dreht sich herum'), (T4, 'Er kommt aus der Tuer')): EV.append([round(t, 3), n])
# ---- Stimmen: Jan nur durchs Telefon; der andere nah im Raum, hinter der Badtuer etwas gedaempft, zuletzt selbst am Telefon
sp = np.zeros((N, 2)); lies = lambda n: (lambda x: np.pad((x if x.ndim == 1 else x.mean(1))[:N], (0, max(0, N - len(x)))))(sf.read(f'{B}/spur_{n}.wav')[0]); T = np.arange(N)/SR
pegel = lambda x, m: np.sqrt((x[m]**2).mean()) + 1e-9
def telefon(x): y = filt(filt(x, 380, 3300), 380, 3300); m = np.abs(x) > .01; y = y/pegel(y, m)*.12; y = np.tanh(y*2.4)/2.4; return y/pegel(y, m)*pegel(x, m)
for n_, gn, pan in (('erz', 1.0, 0), ('du', 1.05, .05), ('jan', 1.08, -.12), ('neben', 1.12, .10), ('polizist', 1.05, .15)):
    x = lies(n_)
    if n_ == 'erz': x = filt(x, 70)
    elif n_ == 'jan': x = telefon(x)
    elif n_ == 'neben': y = telefon(x); z = filt(x, 70, 4200); z = hall(z*pegel(x, abs(x) > .01)/pegel(z, abs(x) > .01), .35, 2600, .10)[:N]; x = np.where(T > a('N2', -.2), y, z)
    elif n_ == 'du': y = filt(x, 80); x = np.where((T > bad0) & (T < draussen), hall(y, .45, 4200, .14)[:N], hall(y, .22, 3200, .05)[:N])
    else: x = filt(x, 80)
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*gn
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)
b = uniform_filter1d(np.clip(maximum_filter1d(h, int(.4*SR))/.03, 0, 1), int(.25*SR)); md = 1 - .84*b; wd = 1 - .80*b; sch *= (1 - .75*np.clip(h/.045, 0, 1))[:, None]
HG = fx*(.45 + .55*duck[:, None]) + amb*(1 - .45*b)[:, None] + wes*wd[:, None] + at*duck[:, None] + mus*md[:, None] + er*(1 - .6*b)[:, None] + hs*(1 - .72*b)[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); f_ = fx + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV if not any(t - .45 < q[0] < t - .01 for t, _ in V)), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); R = [(q, int(z['a']*SR), int(z['b']*SR)) for q, z in Z.items() if z.get('w')]
print('Abstand Stimme zu allem dB:', ' '.join(f'{q}:{db(sp[i:j]*.92) - db(HG[i:j]):.0f}' for q, i, j in R)); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
