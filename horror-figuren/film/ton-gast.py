"""Ton fuer "Das erste Essen bei ihrer Familie": Stimmen und nur echte Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Hall; nichts selbst erzeugt).
KL=/pfad/klaenge python3 film/ton-gast.py <build>  ->  roh.wav, schreck.wav, fx.wav, herz.json, ereignisse.json, dann schreckton.py misch   (vorher: laufpruefe.js -> schritte.json, atem.json)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from schritte import lade, filt, treffer, anschlag, Schritte, SR
import atem as AT
from schreckton import schlag, stille as leer
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); KH = os.environ.get('KH', KL);   # KH: Ordner mit herzrasen_handy, herzschlag_handy
P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d; _k = {}
def k(n):
    if n not in _k: x = lade(next(q for q in (f'{KL}/{n}.ogg', f'{KH}/{n}.ogg') if os.path.exists(q))); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
def ab(n, d, lo=60, hi=7000, aus=.3): x = k(n); i = max(0, int((anschlag(x) - .02)*SR)); x = x[i:i + int(d*SR)]; return norm(rand(filt(x, lo, hi), .002, min(aus, len(x)/SR*.6)))
fx, at, mus, sch, um, hz = (np.zeros((N, 2)) for _ in range(6)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); y = np.take(x, int(ab*SR) + np.arange(n), mode='wrap'); q = t0 + np.arange(n)/SR; leg(z, t0, rand(y*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
T1 = a('SCHRECK1'); TB = a('SCHRECK2'); T2 = TB + 1.02; T3 = a('SCHRECK3'); TH = a('HANG'); TR = a('RENNT'); TK = TR + 1.62; TE = a('EINSTEIGEN'); FL = a('FLUT') - .05; FE = w('E2', 9) - .10; W_ = a('WAHL'); q_ = np.arange(N)/SR
aus_ = ((0, a('DIELE')), (FL, FE), (TH, D))   # Szenen draussen
# ---- Meer: den ganzen Film da, im Haus dumpf und leise, wird bis zum Schluss immer lauter
ME = [rms(filt(k(f'brandung_{i}'), 90, 6000)) for i in (1, 2, 3, 4)]; MD = [rms(filt(k(f'brandung_{i}'), 70, 520)) for i in (1, 3)]; WI = rms(filt(k('wind'), 150, 1500)); RE = rms(filt(k('regen_fenster'), 500, 5200)); TS = rms(filt(k('turm_sturm'), 110, 3600))
teppich(um, ME[0], 0, a('DIELE'), [(0, 1), (2.9, 1), (3.2, .55), (9.3, .55), (9.6, 1.1), (a('DIELE'), 1.1)], .020, 2, 0, .02, .10); teppich(um, WI, 0, a('DIELE'), [(0, 1), (13, 1)], .008, 1, 0, .02, .1)
teppich(um, MD[0], a('DIELE'), FL, [(a('DIELE'), .8), (T1, 1.2), (FL, 1.5)], .010, 3, 0, .1, .08); teppich(um, RE, a('DIELE'), FL, [(a('DIELE'), .7), (FL, 1)], .0034, 1, .3, .1, .08)
teppich(um, ME[1], FL, FE, [(FL, 1), (FE, 1)], .020, 5, 0, .04, .06); teppich(um, TS, FL, FE, [(FL, 1), (FE, .8)], .013, 2, 0, .04, .06)
teppich(um, MD[1], FE, TH, [(FE, 1.2), (a('L2'), 1.5), (TB, 1.9), (TH, 2.2)], .010, 7, 0, .06, .05); teppich(um, RE, FE, TH, [(FE, .9), (TH, 1.3)], .0036, 9, -.3, .06, .05)
IN = lambda x: np.interp(x, [TE + 1.6, TE + 2.5, TE + 2.55, a('LICHT') - .03, a('LICHT'), a('KOEPFE') - .02, a('KOEPFE'), a('L4', -.12), a('L4', -.10), a('STILL3', -.12), a('STILL3', -.08), W_ - .06, W_ - .04], [1, 1, .4, .4, 1, 1, .45, .45, 1.05, 1.05, .4, .45, 1.5])
kn = [(x, float(IN(x))) for x in np.arange(TH, D + .05, .05)]
teppich(um, ME[2], TH, D, kn, .025, 4, 0, .03, .15); teppich(um, TS, TH, D, kn, .017, 5, 0, .03, .15); teppich(um, RE, TH, D, [(TH, 1), (D, 1)], .0050, 4, 0, .03, .15); teppich(um, ME[3], W_, D, [(W_, .4), (D, 1.6)], .018, 2, 0, .3, .15)
# ---- Auto, Fahrt
AU = rms(filt(k('auto_innen'), 60, 2400)); teppich(fx, AU, 0, a('DIELE'), [(0, .9), (2.9, 1.3), (9.3, 1.3), (9.6, .6), (13.1, .25)], .012, 1, 0, .03, .15); leg(fx, 1.2, ab('turm_welle', 2.2, 90, 6000, .9), .075, .4); leg(fx, a('HUEGEL', .9), ab('turm_welle', 2.6, 80, 6000, 1.0), .12, -.1)
# ---- Donner zu den Blitzen
for t, g in ((a('FLUT', .60), .13), (w('E2', 2, .05), .09), (a('HANG', 1.05), .13), (a('EINSTEIGEN', 1.3), .08), (a('KOEPFE', .3), .10), (a('WAHL', 1.45), .14), (a('WAHL', 3.65), .15), (a('WAHL', 5.25), .16)): leg(um, t, norm(rand(filt(k('donner')[int(anschlag(k('donner'))*SR):int(anschlag(k('donner'))*SR) + int(3.2*SR)], 45, 4200), .02, 1.8)), g, .1)
# ---- Diele und Stube: Ofen, Uhr, Geschirr, Tropfen
OF = rms(filt(k('turm_ofen'), 80, 3500)); UH = rms(filt(k('wanduhr'), 250, 5000))
for t0, t1 in ((a('DIELE'), a('STILL1') + .05), (T1 + 1.5, FL), (FE, a('E4', 1.2))): teppich(fx, OF, t0, t1, [(t0, 1), (t1, 1)], .0042, 1, -.3, .1, .12); teppich(fx, UH, t0, t1, [(t0, 1), (t1, 1)], .0030, 2, .3, .1, .12)
G_ = rms(filt(k('geschirr_tablett_1'), 350, 6500)); teppich(fx, G_, a('STUBE'), TG_ if (TG_ := a('GABEL', .50)) else 0, [(a('STUBE'), 1), (24.0, 1), (24.6, .45), (28.6, .5), (31, .28), (TG_, .7)], .0070, 1, .1, .2, .03)
leg(fx, a('DIELE', 1.22), norm(filt(st('hausschuhe_1', 0, min(.5, len(k('hausschuhe_1'))/SR - .05), .01, .1), 90, 4000)), .10, .1)
tp_ = ab('wassertropfen_1', .35, 200, 7000, .2)
for t in (32.65, 33.35, 34.02, 36.45, 36.95): tr(t, tp_, .10 if t < 36 else .13, None, 0)
for t in (a('LEER', 1.0), a('LEER', 1.45), 78.35, 78.95): leg(fx, t, tp_, .11, .1)
leg(fx, a('GABEL', .45), ab('turm_welle', 1.4, 90, 6500, .7), .11, -.4)
for i, t in enumerate(np.arange(a('FOTOS', 1.5), e('FOTOS') - .3, .82)): leg(fx, t, norm(rand(filt(k('diele_knarrt')[int((.2 + .3*i)*SR):int((.65 + .3*i)*SR)], 120, 3000), .06, .2)), .025, -.1)
# ---- Lena springt auf, Stuhl faellt
tr(a('SPRINGT', .10), ab('stuhl_1', .55, 120, 6500, .2), .20, 'Stuhl rueckt', -.2); tr(a('SPRINGT', .56), ab('koerper_faellt_1', .22, 70, 5500, .2), .20, 'Stuhl kippt um', -.2)
# ---- Lampe ueber dem Tisch: flackert, aus, an (Stuhl leer), aus, an (Enno), aus. Jeder Wechsel klackt, solange sie brennt, brummt sie
LA = a('AUS'); LZ = ((LA + .02, 0), (LA + .37, 1), (LA + .71, 0), (TB, 1), (TB + .37, 0), (T2 + 2.40, 0)); BR = rms(filt(k('neonroehre'), 90, 3200)); KN_ = [ab(n, .25, 200, 7000, .1) for n in ('lichtschalter_1', 'lichtschalter_2', 'lichtschalter_4')]
for i, (t, an) in enumerate(LZ): tr(t, KN_[i % 3], .22 if an else .19, 'Lampe an' if an else 'Lampe aus', .05)
for t0, t1, g in ((LA - .9, LA + .02, .010), (LA + .37, LA + .71, .022), (TB, TB + .37, .026)): teppich(fx, BR, t0, t1, [(t0, .5 if t0 < LA else 1), (t1, 1.3)], g, 1, .05, .02 if t0 > LA else .5, .03)
leg(fx, LA + .71, norm(rand(filt(k('stromausfall_1'), 60, 5000)[:int(.55*SR)], .01, .4)), .08)
# ---- Rennen, Haustuer
S_ = Schritte(KL); L = json.load(open(B + '/schritte.json')); dr_ = [q for q in L if 'wahr' not in q[1] and q[0] < TH]; na = [q for q in L if TH <= q[0] < TE + 1.72]; EV += S_.setze(fx, [q for q in dr_ if q[0] > TR], boden='stein', laut=.085); EV += S_.setze(fx, [q for q in dr_ if q[0] < TR], boden='hausschuh', laut=.075); EV += S_.setze(fx, na, boden='kies', laut=.080, naehe=lambda t, f: .55 + .3*(t - TH)/2.6 if t < TH + 2.6 else 1.)
for q in na:   # nasses Gras und Pfuetzen unter jedem Schritt
    if q[0] > TH + 2.55 and q[4] == 'rennen': leg(fx, q[0] - .01, norm(rand(filt(k('taxi_wassertropfen')[:int(.16*SR)], 300, 5000), .003, .1)), .02)
leg(fx, TR + .02, ab('stuhl_2', .7, 90, 6000, .3), .15, 0)
tr(TK + .06, ab('klinke_1', .35, 200, 6500, .15), .19, 'Klinke gedrueckt', .15); leg(fx, TK + .22, norm(rand(filt(k('tuer_knarrt')[int(.3*SR):int(1.2*SR)], 180, 5000), .08, .4)), .09, .1)
leg(fx, TK + .20, norm(rand(filt(k('turm_sturm')[int(3*SR):int(5.6*SR)], 110, 4500), .5, 1.0)), .14, .1)
# ---- Auto: Tuer auf, zu, Licht an
tr(TE + .53, ab('autotuer_1', .5, 90, 7000, .2), .24, 'Autotuer auf', -.1); tr(TE + 2.52, ab('taxi_autotuer_zu', .8, 60, 7000, .4), .34, 'Autotuer zu', .2); leg(fx, TE + 1.80, norm(filt(st('stoff', .8, 1.4, .05, .2), 250, 4500)), .09)
tr(a('LICHT', .10), ab('taxi_gurt_klickt', .3, 200, 7000, .1), .20, 'Gurt rastet ein', -.1); tr(a('LICHT', .42), ab('lichtschalter_2', .25, 200, 7000, .1), .22, 'Scheinwerfer an'); leg(fx, a('LICHT', .5), norm(rand(filt(k('drone_dunkel')[int(5*SR):int(8.4*SR)], 45, 900), .25, 1.6)), .10)
leg(fx, a('KOEPFE', .60), norm(rand(filt(k('knochen_brechen_1')[int(anschlag(k('knochen_brechen_1'))*SR):][:int(.7*SR)], 200, 4500), .01, .4)), .10); leg(fx, a('KOEPFE', .60), norm(rand(filt(k('geigen_reissen_2')[:int(1.3*SR)], 300, 5500), .02, .9)), .08)
# ---- Wasser laeuft durch die Tueren
WS = rms(filt(k('wasser_schiesst_1'), 200, 5000)); teppich(fx, WS, a('STILL3', .1), T3 - 1.05, [(a('STILL3', .1), .2), (T3 - 1.1, 1)], .008, 1, .3, .2, .1); teppich(fx, WS, T3 + 1.0, D, [(T3 + 1, .7), (W_ - .1, 1), (W_, .5), (D, .6)], .013, 4, .2, .4, .2)
# ---- Atem: Keuchen beim Rennen genau zum Mund, danach stossweise im Wagen
ein, aus = AT.zerlege(lade(f'{KL}/keuchen_mann.ogg')); r = np.random.default_rng(4)
def puste(t, d, g):
    s, m = aus[int(r.integers(len(aus)))]; s = filt(s, 300, 4200); leg(at, t + d*.45 - m/SR, s, g); s, m = ein[int(r.integers(len(ein)))]; s = filt(s, 400, 5000); leg(at, max(0, t - .32 - m/SR), s, g*.45)
AT.atme(at, [q for q in json.load(open(B + '/atem.json')) if TR < q[0] < TE + .6], 'mann', .10, None, KL)
for t, d, g in ((T1 + .55, .5, .05), (TB - 1.15, .7, .035), (TB - .15, .6, .030)) + tuple((x, .5, .055) for x in np.arange(TE + 1.0, a('LICHT') + .1, .85)) + tuple((x, .8, .045) for x in np.arange(a('KOEPFE', .2), a('L4', -.3), 1.1)) + ((a('STILL3', .15), .8, .05), (T3 - .75, .7, .030), (T3 + 2.6, .4, .06), (a('E5', -.35), .4, .05)): puste(t, d, g)
leg(at, a('E5', -1.0), norm(filt(k('einatmen_nass_1')[:int(1.0*SR)], 120, 5000)), .07, -.4)
# ---- Musik und Spannung
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)]); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), min(.8, n/SR*.3), .06), g)
S1, S2, S3 = T1 - 1.0, TB - 1.15, T3 - 1.35
for i, (t0, t1, g) in enumerate(((0, S1, .010), (T1 + 1.9, FL, .012), (FL, FE, .016), (FE, S2, .013), (T2 + 2.4, TH, .018), (TH, a('LICHT'), .018), (a('LICHT', .1), S3, .015), (T3 + 2.4, D, .016))): teppich(mus, tp[i % 2], t0, t1, [(t0, .55), (t0 + 1.2, .85), (t1, 1.35)], g, 2 + i, 0, .4 if t0 else .03, .08); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.6, i, 0, .4 if t0 else .03, .08)
bis(ge[0], a('E0', -1), S1, .013); bis(ge[1], a('FOTOS'), a('E3', -.05), .011); bis(ge[0], a('L2'), S2, .015); bis(ge[1], TR, TE, .015, (.6, 1)); bis(ge[0], a('LICHT', .6), S3, .016)
# ---- Herzrasen: ab „Jemanden, den sie liebt“; einzelne Doppelschlaege, auf dem Handy hoerbar
def schlaege(n, erste, lang, zweit):   # Doppelschlaege ausschneiden: Beginn = Anschlag des ersten Tons
    x = k(n); y = filt(x, 250, 2500); L = []
    for t in erste:
        q = x[int((t - .07)*SR):int((t - .07 + lang)*SR)]; q = filt(q, 45)*.62 + 1.75*filt(q, 250, 2500) + 1.3*filt(q, 480, 2500); q = rand(q, .012, lang*.3); L.append(q/np.sqrt((filt(q, 250)**2).sum()/SR))
    return L
HR = schlaege('herzrasen_handy', (.13, .58, 1.51, 1.96, 3.37, 3.86, 4.33, 4.76, 5.67, 6.13, 6.59, 7.51, 7.96, 8.91, 9.38, 9.86, 10.34, 11.21), .30, .125); HS = schlaege('herzschlag_handy', (.25, 1.18, 2.10, 3.02, 3.92, 4.90, 5.82, 6.76, 7.71, 8.66, 9.51, 10.42), .46, .245)
HERZ = ((e('E3', .05), S2, [(0, .80), (.4, .62), (1, .42)], [(0, 1.0), (.4, 1.0), (1, 1.3)]), (T2 + 2.0, a('LICHT', .3), [(0, .38), (.6, .36), (1, .42)], [(0, 1.5), (1, 1.4)]), (a('LICHT', .9), S3, [(0, .50), (.5, .44), (1, .37)], [(0, 1.2), (1, 1.4)]), (T3 + 2.9, D - .25, [(0, .36), (.5, .38), (1, .42)], [(0, 1.5), (.5, 1.3), (1, 1.5)]))
zz = np.random.default_rng(7); da = np.zeros(N); SCHL = []
for t0, t1, takt, kraft in HERZ:
    t = t0; i = 0
    while t < t1 - .12:
        u = (t - t0)/(t1 - t0); d = float(np.interp(u, *zip(*takt))); g = float(np.interp(u, *zip(*kraft)))*(.95 + .1*zz.random()); Q = HR if d < .60 else HS; leg(hz, t - .07, Q[i % len(Q)], g*.027); SCHL.append(round(t, 3)); i += 1; t += d*(1 + .015*(zz.random() - .5))
    da = np.maximum(da, np.interp(q_, [t0 - .5, t0 + 1.0, t1, t1 + .3], [0, 1, 1, 0]))
json.dump(SCHL, open(B + '/herz.json', 'w'))
for t, d in ((T1, .95), (TB, 1.1), (T3, 1.3)):
    leer(mus, t, d, .06); leer(at, t, d, .10, .5); leer(fx, t, d - .1, .15, .35); leer(um, t, d - .1, .2, .14); leer(hz, t, d - .02, .03)
leer(um, T2, .75, .15, .2); leer(mus, T2, .95, .05)
# ---- Schreckmomente: genau auf dem Bild; der letzte ist der staerkste
def schreck(t, L, g, halten, weg, laut=None): z = np.zeros((N, 2)); schlag(z, t, [k(q) if isinstance(q, str) else q for q in L], laut or [.65] + [1]*(len(L) - 1)); z = np.tanh(z*3.2)*.32; z *= np.interp(q_, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
VM = norm(filt(k('viele_muender_schrei_1'), 90, 9000)); BL = k('blitz_1')
schreck(T1, ['schreck_schlag_1', 'tuer_knallt', 'geigen_reissen_1', 'schrei_verzerrt_2'], .92, .7, 1.5, [.7, 1.2, 1.1, .8])
schreck(T2, ['schreck_schlag_2', 'schrei_verzerrt_1', 'knochen_brechen_1', 'geigen_reissen_2', 'kehle_roecheln_1', 'blitz_1'], .97, 1.0, 1.6, [.6, 1.2, 1.2, 1, .8, .8])
schreck(T3, ['schreck_schlag_2', VM, 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_2', 'schrei_verzerrt_2', 'schreck_schlag_1'], 1.08, 1.8, 1.4, [.7, 1.2, 1.1, 1.2, 1, 1, .6])
for t, n in ((T1, 'Laden schlaegt zu'), (T2, 'Enno ueber dem Tisch'), (T3, 'Enno im Rueckspiegel')): EV.append([round(t, 3), n])
# ---- Stimmen
sp = np.zeros((N, 2))
for n_, gn, pan in (('du', 1.05, 0), ('lena', 1.05, -.06), ('mutter', 1., .06), ('enno', 1.05, 0)):
    x = sf.read(f'{B}/spur_{n_}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75)
    i0, i1 = int(a('DIELE')*SR), int(TB*SR); y = hall(x, .38, 3000, .08)[:N]; x[i0:i1] = y[i0:i1]
    if n_ == 'lena': i = int(a('L4', -.05)*SR); j = int(e('L4', .3)*SR); x[i:j] = (hall(filt(x[i:j], 350, 4200), 1.2, 2400, .30)[:j - i])*1.05   # ruft weit weg vom Haus
    if n_ == 'enno': i = int(a('E2', -.05)*SR); j = int(FE*SR); x[i:j] = hall(x[i:j], 1.0, 2600, .16)[:j - i]
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*gn
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)
md = 1 - .77*uniform_filter1d(np.clip(maximum_filter1d(h, int(.5*SR))/.03, 0, 1), int(.3*SR)); sch *= (1 - .75*np.clip(h/.045, 0, 1))[:, None]
sch[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
hk = (da*(1 - np.clip(uniform_filter1d(maximum_filter1d(h, int(.24*SR)), int(.16*SR))/.03, 0, 1)))[:, None]; hz *= 1 + .5*hk; at *= 1 - .45*hk; mus *= 1 - .5*hk; um *= 1 - .45*hk
da = da[:, None]; HG = (fx + um*(1 - .55*da))*(.45 + .55*duck[:, None]) + at*duck[:, None]*(1 - .35*da) + mus*md[:, None]*(1 - .5*da) + hz*(1 - .77*np.clip(uniform_filter1d(maximum_filter1d(h, int(.3*SR)), int(.2*SR))/.03, 0, 1))[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); sf.write(B + '/herz.wav', hz, SR, subtype='FLOAT') if os.environ.get('HERZWAV') else None; f_ = fx + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); T = [(q, z) for q, z in Z.items() if z.get('w')]; s_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(s_(sp, z)*.92) - db(s_(HG, z)):.0f}" for q, z in T)); print('Pegel Stimme', ' '.join(f"{q}:{db(s_(sp, z)):.0f}" for q, z in T)); print('Musik unter Stimme dB:', ' '.join(f"{q}:{db(s_(sp, z)*.92) - db(s_(mus*md[:, None], z)):.0f}" for q, z in T)); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
