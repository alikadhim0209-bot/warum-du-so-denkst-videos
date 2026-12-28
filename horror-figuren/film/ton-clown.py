"""Ton fuer "Der Clown im Flur": Stimmen und nur echte Aufnahmen (ElevenLabs) aus den privaten Sammlungen (Schnitt, Filter, Hall; nichts selbst erzeugt).
KL=/pfad/klaenge KH=/pfad/weitere python3 film/ton-clown.py <build>  ->  roh.wav, schreck.wav, fx.wav, herz.json, ereignisse.json, dann schreckton.py misch   (vorher: laufpruefe.js -> schritte.json, atem.json)"""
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
def rand(x, ein=.01, aus=.05): x = x.copy(); m = max(1, len(x)//2); i, o = min(m, max(1, int(ein*SR))), min(m, max(1, int(aus*SR))); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
def ab(n, d, lo=60, hi=7000, aus=.3): x = k(n); i = max(0, int((anschlag(x) - .02)*SR)); x = x[i:i + int(d*SR)]; return norm(rand(filt(x, lo, hi), .002, min(aus, len(x)/SR*.6)))
fx, at, mus, sch, um, hz = (np.zeros((N, 2)) for _ in range(6)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); y = np.take(x, int(ab*SR) + np.arange(n), mode='wrap'); q = t0 + np.arange(n)/SR; leg(z, t0, rand(y*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
# ---- Zeiten, genau wie in web/film-clown.js
T1 = w('E4', 2, -.10); TF = a('dunkel', .75); HELL = TF + 2.0; TKU = a('C0'); T2 = a('schrei', .05); RT = a('ruettelt'); TS = a('schluessel'); TG = a('finger'); TR = TG + 1.55; T3 = TR + 1.60 + .35; TW = a('farbe'); T8 = a('E5', -.12); AU_ = a('B6', -.32); TH = a('hand'); TD = a('dritter'); T4 = TD + 3.15; TX = w('E1', 0, -.15); TI = w('E1', 7, -.02); q_ = np.arange(N)/SR
SZ = json.load(open(B + '/schnitte.json')); TA_ = SZ[3]; TIN = SZ[5]; TOUT = SZ[26]; TIN2 = SZ[28]
# ---- Raum: Standuhr (Pendel schlaegt jede Sekunde durch die Mitte), Lampe brummt, draussen Wind, am Tag Voegel hinter den Fenstern
UH = rms(filt(k('wanduhr'), 250, 5000)); LB = rms(filt(k('neonroehre'), 90, 2600)); WI = rms(filt(k('wind'), 120, 1600)); VO = rms(filt(k('raum-voegel_garten'), 500, 7000)); VD = rms(filt(k('raum-voegel_garten'), 200, 1500)); LU = rms(filt(k('wind'), 60, 420))
tick = ab('turm_ticken', .16, 300, 6500, .08); innen = [(0, TA_), (TIN, TOUT), (TIN2, AU_), (TH, D)]
def ist_innen(t): return any(p <= t < q for p, q in innen)
for i in range(int(D) + 1):   # ein Tick je Durchgang des Pendels
    if ist_innen(i) and not any(t - 1.0 < i < t + 1.4 for t in (T1, T2, T3, T4)): leg(um, max(0, i - anschlag(tick)), tick, (.040 if i % 2 else .030)*(1.5 if HELL - 1.1 < i < TKU else 1), .25)
for t0, t1 in innen: teppich(um, LU, t0, t1, [(t0, 1), (t1, 1)], .0040, 3, 0, .04, .05)
for t0, t1 in ((0, TA_), (TIN, TF + .10), (HELL + .02, T2 - .7), (T2 + 1.2, TOUT), (TIN2, T3 - 1.0)): teppich(um, LB, t0, t1, [(t0, 1), (t1, 1)], .0030, 1, -.2, .03, .04)
teppich(um, WI, TA_, TIN, [(TA_, 1), (TIN, .8)], .014, 2, 0, .05, .06); teppich(um, WI, TOUT, TIN2, [(TOUT, 1), (TIN2, 1.1)], .013, 6, 0, .04, .05)
teppich(um, VD, T8, AU_, [(T8, 1), (AU_, 1)], .0075, 1, -.4, .10, .05); teppich(um, VO, AU_, TH, [(AU_, 1), (TH, 1)], .0065, 5, 0, .04, .05); teppich(um, VD, TH, TD + 1.7, [(TH, 1), (TD + 1.7, .5)], .0070, 8, -.4, .05, .04)
# ---- Blumen giessen: Wasser genau solange es im Bild laeuft; Kanne klappert
WS = rms(filt(k('alltag-wasserhahn_leise'), 350, 6500)); WA = a('E1', 4.25); teppich(fx, WS, WA, SZ[6], [(WA, .6), (WA + .4, 1), (SZ[6], 1)], .017, 1, -.3, .10, .04)
ME_ = lambda g, n=.35: ab('effekt-metal', n, 250, 5500, .2); leg(fx, SZ[5] + .10, ME_(1), .030, -.2)
# ---- Kuckuck, Kleidung, Clown: Stoff, Stuhl, Gummischuhe
st1 = norm(filt(st('stoff', .8, 1.4, .05, .2), 250, 4500)); st2 = norm(filt(k('alltag-stoff_jacke')[:int(1.0*SR)], 220, 4500)); KN1 = ab('alltag-stuhl_knarrt', .9, 120, 5000, .3); KN2 = ab('alltag-stuhl_knarrt_2', .9, 120, 5000, .3); QU = ab('effekt-squeak', .3, 300, 5000, .12)
leg(fx, .5, st1, .035); leg(fx, a('still', .9), st1, .040); leg(fx, a('still', 1.2), KN1, .030, -.3); leg(fx, w('E3', 2, .35), KN2, .045, -.3)
leg(fx, TKU - .55, st2, .085, -.4); leg(fx, TKU - .40, norm(rand(filt(k('knochen_brechen_2')[int(anschlag(k('knochen_brechen_2'))*SR):][:int(.6*SR)], 200, 4000), .02, .35)), .045, -.4)
# ---- Lampe flackert, aus, an: jeder Wechsel klackt
KL_ = [ab(n, .25, 200, 7000, .1) for n in ('lichtschalter_1', 'lichtschalter_2', 'lichtschalter_4')]
for i, (t, n_, g) in enumerate(((TF + .05, 'Lampe flackert', .13), (TF + .48, 'Lampe flackert', .16), (TF + .90, 'Lampe aus', .24), (HELL + .03, 'Lampe an', .26), (TD + 1.75, 'Licht aus', .24))): tr(t, KL_[i % 3], g, n_, -.2)
leg(fx, TF + .90, norm(rand(filt(k('stromausfall_1'), 60, 5000)[:int(1.1*SR)], .01, .7)), .10); leg(fx, TD + 1.75, norm(rand(filt(k('stromausfall_1'), 60, 5000)[:int(.9*SR)], .01, .6)), .10)
leg(fx, TF + 1.15, KN1, .060, -.3); leg(fx, TF + 1.45, st2, .050, -.1); leg(fx, HELL + .03, norm(rand(filt(k('schlag_tief'), 45, 2500)[:int(1.6*SR)], .005, 1.0)), .13)
# ---- Schreck im Flur: Kanne und Handy fallen
leg(fx, SZ[23] - .05, ME_(1, .6), .20, .3); leg(fx, SZ[23] + .10, ab('alltag-handy_ablegen', .3, 200, 6500, .15), .16, .2)   # faellt im Schnitt
# ---- Schritte: Dielen mit Teppich, der Clown schwer und mit leisem Gummiquietschen
S_ = Schritte(KL); L = json.load(open(B + '/schritte.json')); L = [q for q in L if q[0] < T4 - .3]; cl = [q for q in L if q[1] == 'lang']; EV += S_.setze(fx, [q for q in L if q[1] != 'lang'], boden='dielen', laut=.075); EV += S_.setze(fx, cl, boden='holz', laut=.13)
for q in cl: leg(fx, q[0] + .05, np.interp(np.arange(0, len(QU) - 1, .72), np.arange(len(QU)), QU), .045, -.1)
for i in (0, 2): leg(fx, L[i][0] + .10, norm(rand(filt(k('diele_knarrt')[int((.2 + .3*i)*SR):int((.62 + .3*i)*SR)], 120, 3000), .06, .2)), .030, .1)
# ---- Tuer: Klinke bei jedem Ausschlag, von draussen dumpf, dann Schluessel
KK = [ab(f'klinke_{i}', .24, 180, 6500, .1) for i in (1, 2, 3)]; i = 0; t = RT + .165
while t < a('D3', 1.75): tr(t, KK[i % 3], .22 if t < a('D3') else .11, 'Klinke', .3); t += np.pi/9.5; i += 1
leg(fx, RT + .02, norm(rand(filt(k('klinke_ruettelt')[:int(1.4*SR)], 120, 5000), .02, .3)), .08, .3)
for j in range(3): leg(fx, TS + .10 + j*np.pi/9.5, filt(KK[j], None, 2200), .20)
SB = norm(filt(k('schluesselbund_2'), 700, 8000)); leg(fx, TS + .02, rand(SB[int(anschlag(k('schluesselbund_2'))*SR):][:int(1.7*SR)], .02, .9), .060)
leg(fx, AU_ + .1, rand(norm(filt(k('schluesselbund_1'), 500, 7000))[int(anschlag(k('schluesselbund_1'))*SR):][:int(1.6*SR)], .03, .4), .050, -.2)
# ---- Finger um den Rahmen, er haengt herein, Farbe tropft
HK = ab('alltag-holz_klopf', .25, 120, 5000, .1); tr(TR + .72, HK, .15, 'Hand am Rahmen links', -.4); tr(TR + 1.22, HK, .19, 'Hand am Rahmen rechts', .4); leg(fx, TR + .20, norm(rand(filt(k('kratzen_1')[int(anschlag(k('kratzen_1'))*SR):][:int(.9*SR)], 250, 5000), .1, .4)), .045, -.4)
leg(fx, w('C1', 2, -.05), norm(rand(filt(k('lippen_blasen_1')[:int(1.0*SR)], 200, 4000), .1, .4)), .030); leg(fx, TW + .1, st1, .06, .2)
TP = [ab(f'wassertropfen_{i}', .3, 250, 7000, .2) for i in (1, 2)]
for j, f in enumerate((0, .37, .74)):
    for n_ in range(3):
        t = TW + (1.1*(n_ + 1) - f*1.0)/1.15 - .15
        if TW + .1 < t < TW + 1.45: leg(fx, t, TP[j % 2], .10, .15)
leg(fx, TW + 1.05, norm(rand(filt(k('sog_schnitt_2'), 90, 6500)[:int(1.2*SR)], .25, .25)), .16)
# ---- Schluss: seine Hand auf ihrer, Stuhl knarrt
leg(fx, TH + 1.15, st2, .060, -.1); leg(fx, TH + 1.95, QU, .035, .1); leg(fx, TD + .75, KN2, .070, .4); leg(fx, TD + 2.35, KN1, .060, .0)
KI = norm(filt(k('clown_kichern_1'), 140, 6500)); leg(fx, TH + 2.05, rand(KI[int(anschlag(k('clown_kichern_1'))*SR):][:int(1.7*SR)], .03, .5), .055, -.2)
# ---- Atem: Keuchen im Lauf genau zum Mund, danach stossweise mit dem Ruecken zur Tuer
ein, aus = AT.zerlege(lade(f'{KL}/keuchen_frau.ogg')); r = np.random.default_rng(4)
def puste(t, d, g):
    s, m = aus[int(r.integers(len(aus)))]; s = filt(s, 300, 4200); leg(at, t + d*.45 - m/SR, s, g); s, m = ein[int(r.integers(len(ein)))]; s = filt(s, 400, 5000); leg(at, max(0, t - .32 - m/SR), s, g*.45)
AT.atme(at, json.load(open(B + '/atem.json')), 'frau', .10, None, KL)
for t, d, g in ((a('auge', .1), .9, .045), (a('auge', 1.0), .7, .050), (a('E4', -.6), .7, .050), (HELL + .35, .6, .055), (HELL + 1.15, .6, .060)) + tuple((x, .5, .070) for x in np.arange(SZ[25] + .1, a('D3') - .1, .62)) + tuple((x, .45, .065) for x in np.arange(TIN2 + .15, TR, .42)): puste(t, d, g)
leg(at, a('dunkel', 1.95), norm(filt(k('mensch-einatmen_schreck_frau'), 200, 6500)), .09)
# ---- Musik: verstimmte Spieluhr als Erkennungszeichen, darunter dunkle Flaeche, vor den Schlaegen steigend
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)]); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]; SU = rms(filt(k('clown_spieluhr_1'), 250, 6500))
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), min(.8, n/SR*.3), .06), g)
S1, S2, S3, S4 = T1 - .95, TKU - .75, T3 - 1.0, T4 - 1.40
for i, (t0, t1, g) in enumerate(((0, S1, .011), (T1 + 1.3, S2, .010), (T2 + 1.3, TOUT, .017), (TOUT, S3, .013), (T3 + 1.6, TW + 1.75, .018), (T8, TH, .008), (TH, S4, .012))): teppich(mus, tp[i % 2], t0, t1, [(t0, .55), (t0 + 1.2, .85), (t1, 1.35)], g, 2 + i, 0, .4 if t0 else .03, .08); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.6, i, 0, .4 if t0 else .03, .08)
bis(ge[0], a('E2'), S1, .014); bis(ge[1], a('B1'), a('E2', -.1), .009); bis(ge[1], T2 + 1.6, TOUT, .016, (.6, 1)); bis(ge[0], TIN2, S3, .014); bis(ge[0], T3 + 1.5, TW + 1.75, .014)
for t0, t1, g, von in ((0, 6.0, .016, 0), (a('B1'), a('B1', 2.6), .010, 6), (a('E6', -.1), a('E6', 5.6), .015, 0), (TH, S4 + .2, .017, 4)): teppich(mus, SU, t0, t1, [(t0, 1), (t1, 1)], g, von, .1, .03 if t0 < 1 else .3, .5)
# ---- Herzrasen
def schlaege(n, erste, lang, zweit):   # Doppelschlaege ausschneiden: Beginn = Anschlag des ersten Tons
    x = k(n); y = filt(x, 250, 2500); L = []
    for t in erste:
        q = x[int((t - .07)*SR):int((t - .07 + lang)*SR)]; q = filt(q, 45)*.62 + 1.75*filt(q, 250, 2500) + 1.3*filt(q, 480, 2500); q = rand(q, .012, lang*.3); L.append(q/np.sqrt((filt(q, 250)**2).sum()/SR))
    return L
HR = schlaege('herzrasen_handy', (.13, .58, 1.51, 1.96, 3.37, 3.86, 4.33, 4.76, 5.67, 6.13, 6.59, 7.51, 7.96, 8.91, 9.38, 9.86, 10.34, 11.21), .30, .125); HS = schlaege('herzschlag_handy', (.25, 1.18, 2.10, 3.02, 3.92, 4.90, 5.82, 6.76, 7.71, 8.66, 9.51, 10.42), .46, .245)
HERZ = ((a('auge', -.3), a('E3', -.05), [(0, .62), (1, .50)], [(0, 1.1), (1, 1.4)]), (HELL + .30, S2, [(0, .46), (1, .42)], [(0, 1.4), (1, 1.4)]), (SZ[25] + .1, TOUT - .1, [(0, .38), (1, .36)], [(0, 1.4), (1, 1.4)]), (TIN2 + .1, S3, [(0, .42), (1, .36)], [(0, 1.4), (1, 1.5)]), (TD + .2, S4, [(0, .62), (1, .50)], [(0, 1.2), (1, 1.5)]))
zz = np.random.default_rng(7); da = np.zeros(N); SCHL = []
for t0, t1, takt, kraft in HERZ:
    t = t0; i = 0
    while t < t1 - .12:
        u = (t - t0)/(t1 - t0); d = float(np.interp(u, *zip(*takt))); g = float(np.interp(u, *zip(*kraft)))*(.95 + .1*zz.random()); Q = HR if d < .60 else HS; leg(hz, t - .07, Q[i % len(Q)], g*.030); SCHL.append(round(t, 3)); i += 1; t += d*(1 + .015*(zz.random() - .5))
    da = np.maximum(da, np.interp(q_, [t0 - .5, t0 + .6, t1, t1 + .3], [0, 1, 1, 0]))
json.dump(SCHL, open(B + '/herz.json', 'w'))
for t, d in ((T1, .9), (T2, .75), (T3, .95), (T4, 1.3)):
    leer(mus, t, d, .05); leer(at, t, d, .10, .4); leer(fx, t, min(d, .30), .3, .1); leer(um, t, d, .2, .14); leer(hz, t, d - .02, .03)
# ---- Schreckmomente: genau auf dem Bild; der letzte ist der staerkste
def schreck(t, L, g, halten, weg, laut=None): z = np.zeros((N, 2)); schlag(z, t, [k(q) if isinstance(q, str) else q for q in L], laut or [.65] + [1]*(len(L) - 1)); z = np.tanh(z*3.2)*.32; z *= np.interp(q_, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
VM = norm(filt(k('viele_muender_schrei_1'), 90, 9000)); LA = np.interp(np.arange(0, len(k('eigene-boss-lachen')) - 1, 1.35), np.arange(len(k('eigene-boss-lachen'))), k('eigene-boss-lachen'))
schreck(T1, ['schreck_schlag_1', 'geigen_reissen_1', 'knochen_brechen_1', 'schrei_verzerrt_2'], .90, .55, 1.2, [.7, 1.2, 1.1, .5])
schreck(T2, ['schreck_schlag_2', 'schrei_verzerrt_1', 'geigen_reissen_2', 'erschrecken_1', 'blitz_1'], .96, .55, .45, [.6, 1.2, 1.2, 1.1, .7])
schreck(T3, ['schreck_schlag_1', 'geigen_reissen_1', 'schrei_verzerrt_2', 'knochen_brechen_2', 'kehle_roecheln_1'], .95, .7, 1.0, [.6, 1.2, 1.1, 1.2, .8])
schreck(T4, ['schreck_schlag_2', VM, 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_2', 'schrei_verzerrt_2', LA], 1.10, 1.4, .6, [.7, 1.2, 1.1, 1.2, 1, 1, .8])
for t, n_ in ((T1, 'Er steht'), (T2, 'Schreck Kuckuck'), (T3, 'Kopf von oben'), (T4, 'Schluss')): EV.append([round(t, 3), n_])
# ---- Stimmen
sp = np.zeros((N, 2))
for n_, gn, pan in (('erz', 1.05, 0), ('du', 1.05, 0), ('behrens', 1.02, 0), ('clown', 1.10, 0), ('neue', 1.02, .08)):
    x = sf.read(f'{B}/spur_{n_}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75)
    if n_ in ('du', 'neue', 'clown'): x = hall(x, .38, 3000, .08)[:N]
    if n_ == 'clown': x = x + .5*filt(x, 70, 240)
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*gn
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)
md = 1 - .77*uniform_filter1d(np.clip(maximum_filter1d(h, int(.5*SR))/.03, 0, 1), int(.3*SR)); sch *= (1 - np.interp(q_, [0, T1 + .30, T1 + .42, D], [0, 0, .72, .72])*np.clip(h/.045, 0, 1))[:, None]
sch[-int(.12*SR):] *= np.linspace(1, 0, int(.12*SR))[:, None]
hk = (da*(1 - np.clip(uniform_filter1d(maximum_filter1d(h, int(.24*SR)), int(.16*SR))/.03, 0, 1)))[:, None]; hz *= 1 + .5*hk; at *= 1 - .45*hk; mus *= 1 - .5*hk; um *= 1 - .45*hk
da = da[:, None]; HG = (fx + um*(1 - .55*da))*(.45 + .55*duck[:, None]) + at*duck[:, None]*(1 - .35*da) + mus*md[:, None]*(1 - .5*da) + hz*(1 - .77*np.clip(uniform_filter1d(maximum_filter1d(h, int(.3*SR)), int(.2*SR))/.03, 0, 1))[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); sf.write(B + '/herz.wav', hz, SR, subtype='FLOAT') if os.environ.get('HERZWAV') else None; f_ = fx + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); T = [(q, z) for q, z in Z.items() if z.get('w')]; s_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(s_(sp, z)*.92) - db(s_(HG, z)):.0f}" for q, z in T)); print('Pegel Stimme', ' '.join(f"{q}:{db(s_(sp, z)):.0f}" for q, z in T)); print('Musik unter Stimme dB:', ' '.join(f"{q}:{db(s_(sp, z)*.92) - db(s_(mus*md[:, None], z)):.0f}" for q, z in T)); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
