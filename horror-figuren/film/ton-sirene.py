"""Ton fuer "Der Mast im Wald": Stimmen und nur echte Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Hall; nichts selbst erzeugt).
KL=/pfad/klaenge python3 film/ton-sirene.py <build>  ->  roh.wav, schreck.wav, fx.wav, ereignisse.json, dann schreckton.py misch   (vorher: laufpruefe.js -> schritte.json, atem.json)"""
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
def ab(n, d, lo=60, hi=7000, aus=.3): x = k(n); i = max(0, int((anschlag(x) - .02)*SR)); return norm(rand(filt(x[i:i + int(d*SR)], lo, hi), .002, min(aus, d*.6)))
fx, at, mus, sch, um, hz = (np.zeros((N, 2)) for _ in range(6)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); y = np.take(x, int(ab*SR) + np.arange(n), mode='wrap'); q = t0 + np.arange(n)/SR; leg(z, t0, rand(y*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
T1, T2, T3, T4 = a('SCHRECK1'), a('SCHRECK2'), a('SCHRECK3'), a('SCHRECK4'); DO = a('DORF'); RA = a('RENNT'); RM = RA + 2.55
# ---- Wald: Tropfen von den Aesten, wenig Wind; Dorf: Wind in der Strasse und leiser Niesel
WN = rms(filt(k('wald_nacht_tropfen_1'), 180, 7500)); WI = rms(filt(k('wind'), 150, 1500))
teppich(um, WN, 0, DO, [(0, 1), (DO, 1)], .012, 0, 0, .02, .05); teppich(um, WI, 0, DO, [(0, .7), (20, 1), (60, .8), (DO, 1)], .006, 3); teppich(um, WI, DO, D, [(DO, 1), (T4, 1), (D, .7)], .010, 12); teppich(um, WN, DO, D, [(DO, .3), (e("R1"), .4), (e("R1", 1.2), 1), (D, 1)], .005, 20)   # im Dorf nieselt es weiter
# ---- Der Mast arbeitet: leises Aechzen, immer wenn er sich im Bild neigt
AE = norm(filt(k('mast_aechzt_1'), 60, 3800)); ta = lambda t, t0, d, g, p, n=None: tr(t, norm(rand(filt(k('mast_aechzt_1')[int(t0*SR):int((t0 + d)*SR)], 60, 3800), .15, min(.6, d*.4))), g, n, p)
for t, t0, d, g, p in ((a('M0', .15), 0, 1.9, .11, .25), (w('J3', 7, .1), .8, 1.6, .10, .3), (a('MAST', .5), .3, 1.6, .06, .3), (a('J8', 2.2), .5, 1.5, .06, .3), (a('KLETTERT', 1.0), 0, 2.6, .10, .1), (a('STARR', -.15), .4, 1.6, .13, .1), (a('R2', 1.2), .2, 1.5, .11, .3)): leg(fx, t, norm(rand(filt(k('mast_aechzt_1')[int(t0*SR):int((t0 + d)*SR)], 60, 3800), .15, min(.6, d*.4))), g, p)
# ---- Funk: Knacken und Rauschen gehoeren zur nachgemachten Stimme
FN = rms(filt(k('taxi_funk_rauscht'), 500, 3600))
for q in ('M0', 'M1', 'M2', 'M3', 'F0', 'M4'): leg(fx, a(q, -.16), rand(np.take(FN, int(a(q)*7000) + np.arange(int((e(q) - a(q) + .30)*SR)), mode='wrap'), .004, .02), .0075, .15); leg(fx, e(q, .14), ab('funk_1', .16, 300, 4000, .08), .05, .15)
# ---- Handgriffe: Stoff, Karte, Kasten, Geraet umdrehen
sf_ = lambda t0, d, lo=250, hi=4500: norm(filt(st('stoff', t0, t0 + d, .05, min(.2, d*.4)), lo, hi))
for t, t0, d, g, p in ((.05, .8, .5, .045, 0), (a('J1', .12), .9, .45, .05, -.1), (a('J4', -.05), .3, .5, .045, 0), (T1 + .02, .8, .5, .10, 0), (a('J8', -.10), .9, .4, .05, .1), (a('J9', -.02), .5, .5, .05, 0), (a('J10', .55), .9, .3, .05, .1), (a('GERAET', .40), .85, .45, .06, 0), (T3, .7, .5, .06, 0), (a('SIEHT', .28), .8, .45, .10, 0), (a('STARR', .66), .7, .5, .09, 0)): leg(fx, t, sf_(t0, d), g, p)
tr(a('GERAET', .84), ab('riegel_2', .22, 300, 6000, .12), .09, 'Geraet liegt umgedreht in der Hand')
tr(a('TROPFEN', .62), ab('wassertropfen_1', .35, 200, 7000, .2), .17, 'Tropfen auf die Wange', -.15)
for t, n in ((w('J1', 4, .28), 'Funkgeraet aus der Tasche'), (w('J7', 5, .62), 'Funkgeraet in die Tasche'), (a('TROPFEN', .19), 'Funkgeraet in die Tasche')): leg(fx, t - .18, sf_(.8, .45), .06, .1); tr(t, ab('riegel_2', .16, 400, 5000, .09), .05, n, .1)
# ---- Schritte: jeder genau auf dem Bild; die Riesenschritte beben
S_ = Schritte(KL); L = [q for q in json.load(open(B + '/schritte.json')) if 'jette' in q[1]]; EV += S_.setze(fx, L, boden='kies', laut=.075)
RS = norm(filt(k('riesenschritt_wald_1'), 28, 6000)); RS = RS[max(0, int((anschlag(RS) - .02)*SR)):]; RS = norm(rand(RS[:int(2.2*SR)], .002, 1.0))
for t, g in ((RA - .55 + 1.3, .62), (RA - .55 + 2.6 - .02, .50), (RM - .9 + 1.3, .66), (RM - .9 + 2.6, .70), (RM - .9 + 3.9, .20), (RM - .9 + 5.05, .06)): tr(t, RS, g, 'Riesenschritt' if t < e('RENNT') else None, .1)
bebt = T2 + 3.0; tr(bebt, RS, .85, 'Der Fuss setzt auf', .1)
# ---- Dorf: die Sirene laeuft an, dann ruft sie mit ihrer Stimme; Fenster, Tueren
SI = norm(filt(k('sirene_heult_1'), 180, 5200)); leg(fx, DO, hall(rand(SI[:int(2.7*SR)], .05, .7), 1.2, 2400, .3), .20, .2)
for i, t in enumerate((a('TUEREN', .20), a('TUEREN', .40), a('TUEREN', .65))): leg(fx, t - .1, ab('klinke_1', .3, 250, 5000), .07, (-.4, .4, .3)[i]); leg(fx, t + .05, ab('tuer_knarrt', 1.2, 200, 4500, .4), .055, (-.4, .4, .3)[i])
leg(fx, a('H0', -.10), ab('tuer_knarrt', .7, 200, 4000, .4), .05, -.1)
for i, t in enumerate(np.arange(a('TUEREN', .9), a('TUEREN', 2.7), .52)): leg(fx, t, ab(f'schritt_stein_{i % 2 + 1}', .22, 120, 4000), .045, .3)
# ---- Atem: Wolken im Bild, Keuchen beim Rennen und hinter dem Stamm
ein, aus = AT.zerlege(lade(f'{KL}/keuchen_frau.ogg')); r = np.random.default_rng(4)
def puste(t, d, g):
    s, m = aus[int(r.integers(len(aus)))]; s = filt(s, 350, 4200); leg(at, t + d*.45 - m/SR, s, g); s, m = ein[int(r.integers(len(ein)))]; s = filt(s, 400, 5000); leg(at, max(0, t - .32 - m/SR), s, g*.45)
t = .2; reden = [(q['a'] - .25, q['b'] + .05) for q in Z.values() if q.get('wer') == 'jette']
EV += AT.atme(at, [q for q in json.load(open(B + '/atem.json')) if RA - .1 < q[0] < a('J10')], 'frau', .11, None, KL)   # beim Rennen genau zum Mund
while t < T3:
    s = .72 if a('STARR') < t < a('GERAET') else 1.25 if 31 < t < 42 else 2.3
    if not a('SIEHT') < t < a('J10') and not any(x < t + .3 and t < y for x, y in reden): puste(t, .34 if s < 1 else .8, .060 if s < 1 else .050 if s < 2 else .030)
    t += s
# ---- Musik und Spannung: tiefer Ton, Geigen steigen; vor jedem Schreck reisst alles ab
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)]); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), min(.8, n/SR*.3), .06), g)
S1, S2, S3, S4 = T1 - 1.1, T2 - 1.3, T3 - 1.4, T4 - 1.5
for i, (t0, t1, g) in enumerate(((0, S1, .011), (T1 + 2.0, a('W0'), .013), (a('W0'), S2, .015), (T2 + 3.8, a('GERAET'), .016), (a('GERAET'), S3, .012), (DO + .4, S4, .014))): teppich(mus, tp[i % 2], t0, t1, [(t0, .5), (t0 + 1.2, .8), (t1, 1.35)], g, 2 + i, 0, .4 if t0 else .03, .08); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.6, i, 0, .4 if t0 else .03, .08)
bis(ge[0], a('J4', -2), S1, .012); bis(ge[1], a('W1', -1), S2, .016)
bis(ge[0], T2 + 2, a('J10', -.1), .013, (.6, 1)); bis(ge[1], a('J11'), S3, .014); bis(ge[0], a('H0'), S4, .017)
# ---- Herzrasen: einzelne Doppelschlaege aus herzschlag_handy (ruhig) und herzrasen_handy (Angst), Abstand stufenlos nach der Angst; Toene ueber 250 Hz angehoben, damit das Handy sie wiedergibt
def schlaege(n, erste, lang, zweit):   # Doppelschlaege ausschneiden: Beginn = Anschlag des ersten Tons
    x = k(n); y = filt(x, 250, 2500); L = []
    for t in erste:
        q = x[int((t - .07)*SR):int((t - .07 + lang)*SR)]; q = filt(q, 45)*.62 + 1.75*filt(q, 250, 2500) + 1.3*filt(q, 480, 2500); q = rand(q, .012, lang*.3); L.append(q/np.sqrt((filt(q, 250)**2).sum()/SR))
    return L
HR = schlaege('herzrasen_handy', (.13, .58, 1.51, 1.96, 3.37, 3.86, 4.33, 4.76, 5.67, 6.13, 6.59, 7.51, 7.96, 8.91, 9.38, 9.86, 10.34, 11.21), .30, .125); HS = schlaege('herzschlag_handy', (.25, 1.18, 2.10, 3.02, 3.92, 4.90, 5.82, 6.76, 7.71, 8.66, 9.51, 10.42), .46, .245)
HERZ = ((w('J3', 7), S1, [(0, .98), (.45, .74), (1, .46)], [(0, .55), (.35, .9), (1, 1.1)]),   # der Zettel des Vermissten, dann der tote Mast
        (T1 + 2.2, S2, [(0, .38), (.10, .42), (.24, .66), (.34, .74), (.45, .62), (.70, .50), (1, .385)], [(0, 1.5), (.03, 1.15), (.12, 1.05), (.24, .72), (.33, .72), (.42, .95), (1, 1.15)]),   # nach dem Heulen rasend, sie beruhigt sich kurz, dann das Loch und die Stimme von oben
        (T2 + 2.2, S3, [(0, .37), (.45, .36), (.62, .43), (.78, .47), (.86, .40), (1, .36)], [(0, 1.2), (.6, 1.1), (.78, 1.0), (1, 1.2)]),   # Flucht, hinter dem Stamm
        (a('H1', -.1), S4, [(0, .86), (.5, .62), (1, .42)], [(0, .7), (1, 1.15)]))   # im Dorf sieht er den zweiten Mast
zz = np.random.default_rng(7); da = np.zeros(N); SCHL = []
for t0, t1, takt, kraft in HERZ:
    t = t0; i = 0
    while t < t1 - .12:
        u = (t - t0)/(t1 - t0); d = float(np.interp(u, *zip(*takt))); g = float(np.interp(u, *zip(*kraft)))*(.95 + .1*zz.random()); Q = HR if d < .60 else HS; leg(hz, t - .07, Q[i % len(Q)], g*.0270); SCHL.append(round(t, 3)); i += 1; t += d*(1 + .015*(zz.random() - .5))
    q = np.arange(N)/SR; da = np.maximum(da, np.interp(q, [t0 - .5, t0 + 1.0, t1, t1 + .3], [0, 1, 1, 0]))
json.dump(SCHL, open(B + '/herz.json', 'w'))
for t, d in ((T1, 1.05), (T2, 1.25), (T3, 1.35), (T4, 1.45)):
    leer(mus, t, d, .06); leer(at, t, d, .10); leer(fx, t, d - .1, .15, .16); leer(um, t, d - .1, .15, .16); leer(hz, t, d - .02, .03)
for t in (T1 - .7, T2 - .8, T3 - .8): puste(t, .5, .022)
# ---- Schreckmomente: mehrere Aufnahmen uebereinander, genau auf dem Bild; der letzte ist der staerkste
def schreck(t, L, g, halten, weg, laut=None): z = np.zeros((N, 2)); schlag(z, t, [k(q) if isinstance(q, str) else q for q in L], laut or [.65] + [1]*(len(L) - 1)); z = np.tanh(z*3.2)*.32; q = np.arange(N)/SR; z *= np.interp(q, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
VM = norm(filt(k('viele_muender_schrei_1'), 90, 9000)); SH = norm(filt(k('sirene_heult_1')[int(.8*SR):], 250, 7000)); SH[:480] *= np.linspace(0, 1, 480)
schreck(T1, ['schreck_schlag_1', SH, 'geigen_reissen_1', 'schrei_verzerrt_2'], 1.0, .9, 2.0, [.65, 1.2, 1, .8]); schreck(T2, ['schreck_schlag_2', 'knochen_brechen_1', 'geigen_reissen_2', 'schrei_verzerrt_1', 'knochen_brechen_2', AE], .95, .7, 1.8, [.6, 1.1, 1.2, 1.1, 1, .6])
schreck(T3, ['schreck_schlag_1', VM, 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_2'], .97, 1.0, 1.4); schreck(T4, ['schreck_schlag_2', VM, 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_2', 'schrei_verzerrt_2', RS], 1.08, 1.7, 2.2, [.7, 1.2, 1.1, 1.1, 1, 1, 1])
for t, n in ((T1, 'Die Sirene heult los'), (T2, 'Das Seil greift zu'), (T3, 'Der Kopf kommt von oben'), (T4, 'Der zweite Mast beugt sich')): EV.append([round(t, 3), n])
teppich(sch, rms(VM), T4 + 1.2, D, [(T4 + 1.2, 0), (T4 + 2.0, 1), (D - 1, .8), (D, .3)], .035, .5, 0, .2, .12)
# ---- Stimmen: Funk eng, Wanderer hoch oben, die gestohlene Stimme erst ueber ihr, dann aus der Dorfsirene
sp = np.zeros((N, 2)); SPUR = {}
for n_, gn, pan in (('jette', 1.05, 0), ('marten', 1., .12), ('funkw', 1., .12), ('wanderer', 1.05, .12), ('ruf', 1.08, 0), ('heim', 1.05, 0)):
    x = sf.read(f'{B}/spur_{n_}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 80); SPUR[n_] = x.copy()
    if n_ == 'jette':   # erschrocken Luft holen, genau zum Zusammenzucken
        q = lade(H + '/stimme/sirene-schreckatem.mp3'); q = filt(q if q.ndim == 1 else q.mean(1), 120); q = q/np.sqrt(np.mean(np.sort(q**2)[-len(q)//2:]))*.085; i = int((a('SIEHT') + .27)*SR); x[i:i + len(q)] += q[:max(0, N - i)]; EV.append([round(a('SIEHT') + .30, 3), 'Sie zieht erschrocken die Luft ein'])
    if n_ in ('jette', 'heim'): x = hall(x, .35, 2800, .07)[:N]
    if n_ == 'wanderer': x = hall(filt(x, 160, 5200), 1.4, 2200, .34)[:N]
    if n_ == 'ruf': i = int(DO*SR); y = hall(filt(x, 120, 7000), 1.1, 2600, .22)[:N]; q = filt(x, 330, 3400); u = hall(q, 1.3, 2400, .30)[:N]; o = np.zeros(N); m = int(.19*SR); o[m:] = u[:-m]; u = u + .28*o; u *= np.sqrt((x[i:]**2).sum()/max(1e-9, (u[i:]**2).sum())); x = np.concatenate([y[:i], u[i:]])
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*gn
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)
md = 1 - .77*uniform_filter1d(np.clip(maximum_filter1d(h, int(.5*SR))/.03, 0, 1), int(.3*SR)); sch *= (1 - .75*np.clip(h/.045, 0, 1))[:, None]
# Schluss: gestohlene Stimmen durcheinander aus den vielen Maeulern
for q, t0, n_, g, p, tempo in (('R1', T4 + 1.55, 'ruf', .55, -.5, .86), ('W1', T4 + 2.1, 'wanderer', .60, .5, .80), ('M2', T4 + 2.9, 'marten', .55, -.2, .84), ('R0', T4 + 3.3, 'ruf', .50, .4, .78)): x = SPUR[n_][int(a(q, -.05)*SR):int(e(q, .1)*SR)]; x = np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x); leg(sch, t0, rand(filt(x, 200, 6000), .03, .2), g, p)
sch[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
q = np.arange(N)/SR; hw = np.ones(N)
for x in P['zeilen'].values():   # „Ich bin hier oben“ des Wanderers: Herz unter jedem Wort 3 dB leiser, sonst wird aus „oben“ „rum“
    if x.get('wer') == 'wanderer' and x['w'][0]['t'] == 'Ich' and x['w'][-1]['t'] == 'oben.':
        for y in x['w']: hw = np.minimum(hw, np.interp(q, [y['a'] - .10, y['a'] - .03, y['b'] + .05, y['b'] + .15], [1, .70, .70, 1]))
hz *= hw[:, None]
# Hier war das Herz auf dem Handy noch zu leise: zwischen den Saetzen Herz lauter, Musik und Wind zurueck (unter Sprache bleibt alles, wie es war)
hk = np.zeros(N)
for x0, x1 in ((24.6, 30.6), (34.0, 35.4), (54.2, 60.6), (69.2, 70.7), (74.0, 76.2)): hk = np.maximum(hk, np.interp(q, [x0 - .4, x0 + .2, x1 - .2, x1 + .4], [0, 1, 1, 0]))
hk = (hk*(1 - np.clip(uniform_filter1d(maximum_filter1d(h, int(.24*SR)), int(.16*SR))/.03, 0, 1)))[:, None]; hz *= 1 + .50*hk; at *= 1 - .55*hk; mus *= 1 - .55*hk; um *= 1 - .45*hk
da = da[:, None]; HG = (fx + um*(1 - .55*da))*(.45 + .55*duck[:, None]) + at*duck[:, None]*(1 - .35*da) + mus*md[:, None]*(1 - .5*da) + hz*(1 - .77*np.clip(uniform_filter1d(maximum_filter1d(h, int(.3*SR)), int(.2*SR))/.03, 0, 1))[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); sf.write(B + '/herz.wav', hz, SR, subtype='FLOAT') if os.environ.get('HERZWAV') else None; f_ = fx + um + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); T = [(q, z) for q, z in Z.items() if z.get('w')]; s_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(s_(sp, z)*.92) - db(s_(HG, z)):.0f}" for q, z in T)); print('Pegel Stimme', ' '.join(f"{q}:{db(s_(sp, z)):.0f}" for q, z in T)); print('Musik unter Stimme dB:', ' '.join(f"{q}:{db(s_(sp, z)*.92) - db(s_(mus*md[:, None], z)):.0f}" for q, z in T)); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
