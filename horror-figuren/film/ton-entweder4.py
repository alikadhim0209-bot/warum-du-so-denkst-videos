"""Ton fuer "Entweder, oder", Fassung 3: fertige Stimmen, dazu nur Aufnahmen aus dem privaten Repo (KL=Ordner klaenge, KS=zentrale/sounds), alles ElevenLabs. Links nur links, Rechts nur rechts, Mila am Ende in der Mitte.
python3 film/ton-entweder4.py <build>  ->  roh.wav, schreck.wav, fx.wav, ereignisse.json, schreckzeiten.json; danach schreckton.py misch   (schritte-entweder.json = Aufsetzzeiten der Fuesse aus dem Bild)"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.signal import fftconvolve
from scipy.ndimage import maximum_filter1d
from schreckton import schlag, stille
from schritte import lade, filt, treffer, anschlag, einzeln, SR
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); KS = os.environ.get('KS', '/home/user/claude-ai/zentrale/sounds'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
_k = {}
def k(n):
    if n not in _k: x = lade(next(q for q in (f'{KL}/{n}.ogg', f'{KS}/{n}.mp3', f'{KS}/{n}.ogg') if os.path.exists(q))); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = min(len(x)//2, max(1, int(ein*SR))), min(len(x)//2, max(1, int(aus*SR))); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
norm = lambda x: x/np.abs(x).max()
st = lambda n, t0, t1, ein=.01, aus=.05: norm(rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus))
tempo = lambda x, q: np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
eb = lambda x: x/np.sqrt((x**2).mean() + 1e-12)
fx, at, mus, wz = (np.zeros((N, 2), np.float32) for _ in range(4)); EV = []
def leg(z, t, x, g, pan=0.):
    i = int(t*SR); v = max(0, -i); i = max(0, i); x = x[v:v + max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def tr(t, x, g, name, pan=0., q=1., pruef=True): treffer(fx, t, x, g, pan, q); EV.append([round(float(t), 3), name]) if pruef else None
stoffe = [norm(filt(x, 180, 5200)) for x in (st('stoff', .85, 1.35, .06, .15), st('vorhang_2', .95, 1.5, .08, .2), st('stoff', 1.55, 2.0, .05, .15), st('vorhang_3', .60, 1.1, .05, .2), st('vorhang_4', .35, .85, .05, .2))]
dumpf = lambda n, hi=320, d=.55: norm(filt(st(n, 0, min(d, len(k(n))/SR), .002, .15), 38, hi))
# eine Muenze: Anschlag aus der Aufnahme, fuer den Daumen kurz und hell, fuer die Haut dumpf
def ab(n, i0, i1, vor=.004, d=.5): x = k(n)[int(i0*SR):int(i1*SR)]; j = max(0, int((anschlag(x) - vor)*SR)); return norm(rand(x[j:j + int(d*SR)], .002, .12))
m_hell = norm(filt(ab('muenzen_1', 1.5, 2.4, d=.55), 1400)); m_haut = norm(filt(ab('muenzen_2', 1.5, 2.3, d=.10), 300, 3200)); m_holz = ab('muenzen_4', 1.0, 1.6, d=.16); m_taps = [ab('muenzen_3', 1.4, 1.75, d=.09), ab('muenzen_4', 1.1, 1.4, d=.09), ab('muenzen_1', 1.6, 1.9, d=.09)]
nass = [norm(filt(ab('kauen_nass_1', .2, .6, d=.22), 160, 5200)), norm(filt(ab('kauen_nass_2', .1, .5, d=.24), 160, 5200)), norm(filt(ab('kauen_nass_1', .65, .95, d=.20), 160, 4800)), norm(filt(ab('kauen_nass_1', 1.5, 1.95, d=.25), 160, 4800))]
gleit = norm(filt(tempo(k('kauen_nass_1')[int(.15*SR):int(1.05*SR)], .55), 120, 3600)); hauch = norm(filt(k('atem_schacht_1')[:int(1.6*SR)], 110, 3400))
def flug(t0, t1, g, pan=0.):   # die Muenze singt im Flug: dieselben Anschlaege, sehr leise und schnell
    n = int((t1 - t0)*17)
    for i in range(n): q = (i + 1)/(n + 1); treffer(fx, t0 + (t1 - t0)*q, filt(m_taps[i % 3], 2200), g*(1 - .75*np.sin(np.pi*q)), pan, 1.25)
def lauern(t0, t1, g, seiten=(-1, 1)):   # die beiden: feuchter Atem und Schmatzen, jeder nur auf seiner Seite
    r = np.random.default_rng(int(t0*10)); t = t0; i = 0
    while t < t1 - .3:
        s = seiten[i % len(seiten)]; x = tempo(hauch, .80 if s < 0 else 1.12); x = rand(x[:int(min(len(x), (t1 - t)*SR))], .12, .25); leg(wz, t, x, .20*g, .97*s)
        for d in (r.uniform(.15, .4), r.uniform(.7, 1.0)):
            if t + d < t1 - .2: leg(wz, t + d, tempo(nass[r.integers(4)], .72 if s < 0 else 1.05), .13*g, .97*s)
        t += r.uniform(.75, 1.05); i += 1
# Messer und Blut: Schlag, Knacken, Nass zusammen; das Messer klingt wie Stahl (tiefer gestimmte Muenze) auf dumpfem Holz
rausch = norm(filt(st('vorhang_2', .95, 1.35, .10, .12), 900, 7500)); stahl = norm(filt(tempo(ab('muenzen_1', 1.5, 2.4, d=.7), .55), 700, 9000))
def einstich(t, g, pan=0., dumpf_=False, name='Stich'):
    q = (lambda x: norm(filt(x, 45, 2600))) if dumpf_ else (lambda x: x)
    leg(fx, t - .20, q(rausch), .30*g, pan); tr(t, q(dumpf('koerper_faellt_4', 900, .22)), .75*g, name, pan); leg(fx, t + .005, q(norm(filt(ab('biss_knacken_2', 0, 1.6, d=.14), 150, 5000))), .40*g, pan); leg(fx, t + .02, q(nass[0]), .62*g, pan); leg(fx, t + .16, q(tempo(gleit, 1.5)), .30*g, pan)
def tropfen(t0, t1, g, pan=0.):
    r = np.random.default_rng(int(t0*7)); t = t0
    while t < t1: leg(fx, t, norm(filt(nass[r.integers(4)][:int(.10*SR)], 500, 4200)), g*r.uniform(.6, 1), pan + r.uniform(-.2, .2)); t += r.uniform(.28, .6)
# ---- Schritte: Aufsetzzeiten aus dem Bild (laufpruefe.js), barfuss weich, Schuhe hart, draussen auf Stein
tap = einzeln(k('hausschuhe_1')); BARF = [norm(filt(x, 70, 1100)) for x in tap]; HART_ = [norm(filt(k(f'schritt_holz_{i}')[:int(.32*SR)], 60, 3000)) for i in (1, 2, 3, 4)]; STEIN = [norm(filt(k(f'schritt_stein_{i}')[:int(.32*SR)], 60, 3200)) for i in (1, 2, 3, 4)]
drin = lambda t, A, E_: A <= t < E_
S_ = json.load(open(B + '/schritte.json')) if os.path.exists(B + '/schritte.json') else []
for i, (t, wer, s, ort, art) in enumerate(S_):
    if a('VIER') <= t < e('VIER') or t > a('ERSCHEINT'): continue
    if wer == 'mila' and t > a('SPUELT'): continue
    aus = drin(t, a('GEHEN'), e('GEHEN')); weg = drin(t, a('WEG'), e('WEG')); p = -.12 if s == 'Left' else .12
    if wer == 'hana': x, g = BARF[(i*3) % len(BARF)], .19 if not weg else .30
    elif aus: x, g = STEIN[i % 4], .15 if wer == 'mila' else .19
    else: x, g = HART_[i % 4], .13
    if aus: x = norm(filt(x, 60, 1900)); g *= float(np.interp(t, [a('GEHEN'), e('GEHEN')], [1., .6]))
    if wer == 'hana' and t > a('LACHT'): g = .16
    tr(t, x, g, 'Fuss ' + wer, p, pruef=False)
# ---- 1 Anfang bei Ken
leg(at, .0, filt(st('keuchen_mann', 1.0, 1.55, .02, .15), 200, 5000), .13, .1); leg(at, e('K4', .02), filt(st('keuchen_mann', 3.0, 4.6, .03, .2), 200, 5000), .12, .1)
SEIL = [norm(filt(st('taxi_gurt_zieht', .1, .6, .02, .1), 200, 4200)), norm(filt(st('vorhang_3', .6, 1.0, .02, .1), 250, 5000))]
def ruck(t, g=1., pan=.1): leg(fx, t, SEIL[int(t*10) % 2], .16*g, pan); tr(t + .05, norm(filt(st('stuhl_ruecken_1', 0, .35, .003, .15), 60, 1500)), .13*g, 'Sessel ruckt', pan, pruef=False); leg(fx, t + .02, stoffe[int(t*7) % 5], .10*g, pan)
for t, g in ((.75, .7), (a('K0', .12), 1.), (a('K0', 1.05), .8), (a('K0', 1.95), 1.1), (a('K0', 2.75), .8)): ruck(t, g)
WU = a('WURF')
def wurf(tf, tl, tc, to, g=1.):
    tr(tf, m_hell, .30*g, 'Daumen schnippt'); flug(tf + .06, tl - .04, .055*g); tr(tl, m_haut, .22*g, 'Muenze auf Handruecken'); tr(tc, dumpf('koerper_faellt_4', 1500, .16), .20*g, 'Hand legt sich drauf'); leg(fx, to - .1, stoffe[0], .10*g)
wurf(WU + .42, WU + 1.36, WU + 1.46, WU + 2.05); leg(at, a('K0', .70), filt(st('keuchen_mann', 1.0, 1.55, .05, .15), 200, 5000), .10)
lauern(a('FERNSEHER', .15), e('FERNSEHER', -.1), 1.0); tr(e('FERNSEHER'), norm(filt(st('tuer_zu', 0, .9, .004, .2), 45, 3000)), .30, 'Schwarz: Tuer zu', pruef=False)
# ---- 2 Haustuer, Flur
KG = a('KLINGEL'); wind = norm(filt(k('wind'), 90, 1500)); klinkA = norm(filt(st('klinke_3', .3, .8, .004, .1), 150, 6000)); tuzu = norm(filt(st('tuer_zu', .2, .85, .003, .15), 55, 4200)); knarr = norm(filt(st('tuer_knarrt', .5, 1.3, .08, .2), 180, 3600))
tr(KG + 3.70, norm(st('tuerklingel_1', .1, 2.3, .003, .5)), .24, 'Es klingelt', .1); tr(KG + 4.75, klinkA, .20, 'Klinke Haustuer', -.1); leg(fx, KG + 5.05, knarr, .11, -.1); leg(at, KG + 5.1, rand(wind[int(2*SR):int(9*SR)], .4, 1.), .09, -.1)
TR = a('TREPPE'); leg(fx, TR + .15, norm(filt(st('diele_knarrt', .2, 1.3, .02, .2), 90, 4200)), .085, .2); lauern(TR + .3, a('L0') + .1, .6)
for t, s in ((e('L0', .02), -1), (e('R0', .06), 1)): leg(wz, t, tempo(nass[1], .8 if s < 0 else 1.1), .16, .97*s)
for t in (a('E0', .6), a('E0', 2.6), a('M0', .2)): leg(fx, t, stoffe[2], .04, -.2)
# ---- Kueche: Tuer und Licht, jeder Griff hoerbar
TU = a('TUER')
for t, n in ((w('KC', 1), 'lichtschalter_1'), (w('KF', 1), 'lichtschalter_2')): tr(t, st(n, 0, .4, .001, .1), .32, 'Lichtschalter', .2)
for d, dz in ((w('KA', 1, -.12) - TU, w('KB', 1, .04) - TU), (w('KD', 1, -.12) - TU, w('KE', 1, .04) - TU)): tr(TU + d, klinkA, .26, 'Klinke', .1); leg(fx, TU + d + .10, tempo(knarr, 1.8), .10, .1); tr(TU + dz, tuzu, .30, 'Tuer zu', .1)
KO = a('KOMMT'); RS = a('KJ', .95); leg(fx, RS + .1, stoffe[4], .16); leg(fx, RS + .55, stoffe[0], .14); tr(RS + 1.2, dumpf('koerper_faellt_4', 700, .25), .16, 'setzt sich', pruef=False); tr(KO - .25, klinkA, .18, 'Klinke Mila', .15); leg(fx, KO - .08, knarr, .11, .15)
for t in (a('KG', -.1), a('KH'), a('KI'), a('KJ')): leg(fx, t, stoffe[1], .10)
hals = norm(filt(ab('biss_knacken_2', 0, 1.6, d=.12), 250, 4200))
for z, i in (('KG', 0), ('KH', 0), ('KI', 0), ('KJ', 0)): tr(w(z, i, -.01), hals, .05, 'Hals', pruef=False)
SP = {}
for n in ('hana', 'ken', 'erika', 'mila', 'links', 'rechts'): x = sf.read(f'{B}/spur_{n}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); SP[n] = np.pad(x[:N], (0, max(0, N - len(x))))
stk = lambda n, t0, t1: rand(SP[n][int(t0*SR):int(t1*SR)], .04, .08)
OH, RISS = a('KI', -.1), a('NIMMT', 2.35); L_, R_, hG, hB = stk('links', a('L0'), e('L0')), stk('rechts', a('R0'), e('R0')), stk('hana', a('KG'), e('KG')), stk('hana', a('KH'), e('KH')); chaos = np.zeros((N, 2), np.float32); t = OH; i = 0
while t < RISS: x, p = [(L_, -.95), (hG, -.35), (R_, .95), (hB, .35)][i % 4]; leg(chaos, t, x, .42, p); t += .42 - .12*(t - OH)/(RISS - OH); i += 1
for n, p in (('fluestern_1', -.8), ('fluestern_3', .8)): leg(chaos, OH, eb(filt(k(n), 300, 6000))[:int((RISS - OH)*SR)], .045, p)
chaos *= (np.interp(T, [OH, OH + 1.6, KO + 1, RISS - .5, RISS + .6], [.25, .75, .8, .9, 0]))[:, None]
leg(at, OH + .2, filt(st('keuchen_frau', 7.8, 11.6, .1, .3), 250, 5200), .13); leg(fx, a('NIMMT', 1.1), stoffe[3], .12, -.1); leg(fx, RISS - .1, stoffe[1], .12); leg(at, RISS + .7, filt(st('atem_frau', 3.1, 4.4, .1, .3), 250, 5000), .10)
SB = a('SCHEIBE'); leg(wz, SB + 1.3, tempo(gleit, .9), .11, .75); leg(wz, SB + 1.6, tempo(gleit, 1.15), .10, -.75); HR = a('HEREIN'); leg(fx, HR + .7, stoffe[2], .05, .2)
# ---- 3 Tag 3
ES = a('ESSEN'); uhr = norm(filt(k('wanduhr'), 300, 6000)); UHR = lambda t0, t1, g=.035: leg(fx, t0, rand(np.concatenate([uhr]*4)[int(1*SR):int((1 + t1 - t0)*SR)], .3, .4), g, .3)
UHR(ES, e('LAECHELT', -.05), .035); leg(at, a('LAECHELT', -.1), rand(norm(filt(tempo(k('drone_dunkel')[int(3*SR):int(12*SR)], 1.9), 90, 900))[:int(1.6*SR)], .5, .3), .05); becher = ab('tasse_1', 4.6, 5.1, d=.22)
for t, g, p in ((ES + .30, .06, -.3), (ES + .92, .05, .3), (ES + 1.75, .055, -.25), (a('E2', 1.2), .045, .3), (a('H5', .5), .04, -.3)): tr(t, norm(filt(ab('weinglas_4', 0, .5, d=.18), 900, 9000)), g, 'Gabel am Teller', p, .8, pruef=False)
BE_ = a('BETT'); klack = norm(filt(ab('taxi_gurt_klickt', 0, .5, d=.14), 700, 9000)); leg(fx, BE_ + .2, stoffe[3], .07); leg(fx, BE_ + 1.9, stoffe[2], .07); tr(BE_ + 1.9, klack, .10, 'Spange auf', .1, 1.25, pruef=False); tr(BE_ + 4.4, klack, .16, 'Spange klickt', -.1, 1.25); leg(at, BE_, rand(filt(k('raum-grillen_nacht'), 900, 6500)[:int((e('TRAG') - BE_)*SR)], .5, .5), .035, .3)
BA = a('BAD'); summt = norm(filt(tempo(k('drone_dunkel')[int(3*SR):int(12*SR)], 1.9), 90, 900)); leg(at, BA - .05, rand(summt[:int((e('H10') - BA)*SR)], .1, .12), .045)
tropf = norm(filt(ab('weinglas_4', 0, .5, d=.10), 700, 4200)); [leg(fx, BA + d, tempo(tropf, q), .05, -.05) for d, q in ((.25, .62), (.75, .66), (2.4, .61), (3.7, .64))]; lauern(BA + .05, a('LUEGT', .1), .8); lauern(e('RAUS', -.1), e('H10', -.1), .7)
# ---- 4 Tag 5
NA = a('NACHT'); leg(at, NA, rand(np.concatenate([wind, wind])[int(1*SR):int((1 + e('NURMICH') - NA)*SR)], .5, .3), .10, -.3); leg(fx, NA + 1.2, norm(filt(st('diele_knarrt', .2, 1.3, .02, .2), 90, 4200)), .06, .4); leg(fx, a('FASST', .3), stoffe[2], .07); leg(fx, a('FASST', 1.4), norm(filt(tempo(st('holz_frost_1', 0, 1.2, .05, .3), .9), 300, 5000)), .10); leg(at, a('FASST', 1.6), filt(st('erschrecken_1', .1, .6, .02, .08), 250, 4000), .10); lauern(NA + .4, NA + 3.8, .35)
MG = a('MORGENS'); UHR(MG, e('STARR'), .022); leg(at, MG, rand(tempo(k('atem_schacht_1'), .6)[:int(4*SR)], .5, .5), .02)
# ---- 5 Tag 7
HN = a('HANDY'); brumm = norm(filt(st('handy_vibriert', .05, 1.25, .01, .08), 60, 3000)); leg(fx, HN + .12, brumm, .17, -.05); leg(fx, HN + 1.42, brumm[:int(.6*SR)], .10, -.1); EV.append([round(HN + .18, 3), 'Handy brummt']); tr(HN + 1.95, norm(filt(st('faust_tuer_1', 0, .5, .002, .2), 60, 1800)), .20, 'klopft', .4, pruef=False)
TK = a('TUERKEN'); tr(TK + .02, klinkA, .20, 'Klinke Ken', .1); leg(fx, TK + .14, knarr, .12, .1); leg(at, TK + .2, rand(np.concatenate([wind, wind])[int(3*SR):int((3 + e('STILL') - TK)*SR)], .4, .4), .10, .1); leg(fx, a('BEUGT', .5), stoffe[2], .06); leg(wz, a('STILL', -.35), rand(hauch[:int(.5*SR)], .1, .2), .12, .2)
GH, GE = a('GEHEN'), e('GEHEN'); leg(at, GH, rand(np.concatenate([wind, wind])[int(1*SR):int(10.1*SR)], .3, .5), .11); tr(GE - .14, norm(filt(st('tuer_knallt', 0, 1.3, .002, .4), 45, 1700)), .30, 'Kens Tuer faellt zu', -.2)
# ---- 6 Sie spuert es: Wasser, dann dumpf, weit weg ein Fluestern, zuletzt nichts
SPU, RU, STO, H6_, AU = a('SPUELT'), a('RUFT'), a('STOCKT'), a('H6'), a('AUGEN'); was = np.concatenate([rand(k('wasser_schiesst_1'), .2, .2)]*6)
W0 = rand(filt(was, 400, 7000)[:int((RU + .3 - SPU)*SR)], .15, .35); leg(at, SPU, W0, .075, -.2); WD = filt(was, 60, 420)[:int((STO + 3.75 - RU)*SR)]; WH = filt(was, 400, 6000)[:len(WD)]; zw = RU - .1 + np.arange(len(WD))/SR; leg(at, RU - .1, rand(WD, .4, .15)*np.interp(zw, [STO + .5, STO + .9, STO + 2.4, STO + 3.0, STO + 3.7], [1, 1, 1, .5, 0]), .11, -.1); leg(at, RU - .1, rand(WH, .4, .15)*np.interp(zw, [STO + .6, STO + 1.1, STO + 2.4, STO + 2.95, STO + 3.25, STO + 3.7], [0, 1, 1, .5, .4, 0]), .055, -.1); [tr(t, norm(filt(becher, 250, 6500)), .10, 'Tasse', -.2, pruef=False) for t in (SPU + .8, SPU + 2.1, SPU + 3.4)]
UHR(SPU, RU + .4, .03); leg(at, STO + .3, eb(filt(tempo(k('fluestern_1'), .85), 200, 1300))[:int(2.2*SR)]*np.linspace(1, 0, int(2.2*SR)), .012, .5); leg(at, STO + .15, filt(st('erschrecken_1', .1, .75, .02, .08), 250, 3800), .16); leg(at, STO + 1.6, filt(st('atem_frau', 3.1, 4.4, .1, .5), 250, 4500), .10)
leg(fx, STO + .6, norm(filt(tempo(st('holz_frost_1', 0, 2.0, .1, .4), .8), 400, 6000)), .09, .1)
# ---- 7 Geist: Kaelte (Frost), Atem, Lampe flackert
frost = norm(filt(tempo(st('holz_frost_1', 0, 2.2, .1, .5), .75), 350, 6000)); kalt = norm(filt(tempo(k('atem_schacht_1')[:int(1.9*SR)], .5), 90, 1600))
def geist(t, g=1., pan=0.): leg(at, t, rand(kalt[:int(3*SR)], .8, 1.2), .16*g, pan); leg(fx, t + .4, frost, .08*g, pan)
funk = norm(filt(st('neonroehre', 0, 1.0, .01, .2), 300, 6000)); GS = a('GEISTS'); leg(at, GS, rand(summt[:int((e('GESAGT') - GS)*SR)], .1, .2), .045); [leg(fx, GS + d, tempo(tropf, .63), .05) for d in (.4, 1.2, 1.9)]; leg(fx, GS + 1.0, norm(filt(was[int(.3*SR):int(1.0*SR)], 400, 6000))*np.hanning(int(.7*SR)), .06); leg(fx, GS + 2.0, funk, .12); geist(GS + 1.9, 1.1, .2); lauern(GS + .2, GS + 2.0, .6)
GF = a('GEISTF'); leg(fx, GF + 1.7, funk, .11); geist(GF + 1.4, 1.1); geist(GF + 4.0, .8); leg(at, GF + 2.2, filt(st('erschrecken_1', .1, .75, .02, .08), 250, 4200), .15); leg(fx, GF + 3.1, norm(filt(st('diele_knarrt', .2, 1.3, .02, .2), 90, 4200)), .08)
GB = a('GEISTB'); geist(GB + .8, 1., -.2); geist(GB + 3.6, .8, .2); leg(at, GB + .2, filt(st('atem_frau', 3.1, 4.4, .1, .4), 250, 4500), .08); leg(at, GB + 2.5, filt(st('erschrecken_2', .2, .7, .01, .1), 250, 4000), .10); leg(fx, GB + 2.7, stoffe[3], .06)
GHh = a('GEISTH'); geist(GHh + 1.6, 1.); leg(at, GHh + .3, filt(st('atem_frau', 3.1, 4.4, .1, .4), 250, 4500), .10)
SX = a('SECHS'); KE = st('keuchen_frau', 7.8, 11.6, .1, .3)   # der Atem zwischen den sechs wird lauter und schneller
for i, (z0, z1) in enumerate((('T1', 'T2'), ('T2', 'T3'), ('T3', 'T4'), ('T4', 'T5'))):
    l_ = a(z1) - e(z0) - .10; q = 1.05 + .09*i; leg(at, e(z0, .02), rand(filt(tempo(KE, q), 220, 5200)[:int(l_*SR)], .03, .04), (.07, .10, .135, .17, .22)[i])
    leg(fx, a(z0, -.06), stoffe[i], .06 + .02*i)
leg(at, e('T5', .15), filt(tempo(KE, 1.25), 200, 5200), .24); lauern(SX, e('SECHS', -.2), .9); lauern(a('T2'), e('SECHS', -.2), .8); lauern(e('T5'), e('SECHS', -.2), .9); lauern(GF + .5, e('GEISTF', -.2), .5); lauern(GB + .5, e('GEISTB', -.2), .45); lauern(GHh + .5, e('GEISTH', -.2), .55)
# Tasse abstellen, Hahn zudrehen, es tropft nach
tr(STO + .835, norm(filt(st('glas_zerbricht_2', 0, 1.2, .002, .3)[max(0, int((anschlag(st('glas_zerbricht_2', 0, 1.2, .002, .3)) - .004)*SR)):], 200, 6500)), .30, 'Tasse zerbricht', -.15); leg(fx, STO + .60, tempo(gleit, 1.6)[:int(.22*SR)], .10, -.15); HZU = norm(filt(k('hahn_zu_1'), 200, 5200)); [leg(fx, STO + d_, rand(HZU[:int(.6*SR)], .02, .2), .13, .15) for d_ in (2.38, 3.25)]
for i in range(3): leg(fx, STO + 4.05 + .75*i, tempo(tropf, (.62, .66, .60)[i]), .05, -.05) if STO + 4.05 + .75*i < AU - 1.1 else None
# ---- 7b Messer aus dem Block, Haustuer auf, barfuss hinaus
MES, HIN, HEI = a('MESSER'), a('HINAUS'), a('HEIM'); block = norm(filt(tempo(st('schublade_auf_1', .3, 1.3, .05, .2), 1.5), 500, 5200))
leg(at, MES, filt(st('atem_frau', 3.1, 4.4, .1, .4), 250, 4500), .10); leg(fx, MES + 1.1, stoffe[2], .07); tr(MES + 1.40, norm(filt(st('stoff', .85, 1.0, .004, .08), 120, 2600)), .10, 'greift zu', pruef=False)
leg(fx, MES + 1.66, block, .10); sing = norm(rand(stahl[:int(.7*SR)], .16, .3)); leg(fx, MES + 1.90, sing, .17, .05); leg(fx, MES + 2.26, norm(rand(tempo(stahl, 1.35)[:int(.5*SR)], .003, .35)), .13, .1); EV.append([round(float(MES + 2.0), 3), 'Messer aus dem Holz']); lauern(MES + .2, HIN, .8); geist(MES + 1.9, .5)
tr(HIN + .28, klinkA, .24, 'Klinke hinaus', .1); leg(fx, HIN + .48, knarr, .16, .05); leg(fx, HIN + 1.15, tempo(knarr, .8), .09, -.05); leg(at, HIN + .5, rand(wind[int(6*SR):int(10*SR)], .7, .6), .16); leg(at, HIN + .6, rand(filt(k('raum-grillen_nacht'), 900, 6500)[:int(3.6*SR)], .6, .5), .05, .2)
# Heimkehr: Wind durch die offene Tuer, nasse Sohlen, ihr Atem
leg(at, HEI - .1, rand(wind[int(9*SR):int(13.6*SR)], .3, .8), .15); leg(at, HEI + .2, rand(filt(tempo(KE, .8), 220, 4600)[:int(3.6*SR)], .4, .5), .12); leg(fx, HEI + .5, tempo(knarr, .7), .07, -.2); lauern(HEI + .3, e('HEIM'), .7)
for i, (t, wer, s_f, o_, a_) in enumerate(S_):
    if wer == 'hana' and HEI <= t < e('HEIM'): leg(fx, t + .01, nass[i % 4], .16, -.1 if s_f == 'Left' else .1); EV.append([round(float(t), 3), 'nasser Schritt'])
# ---- 8 barfuss durch die Nacht, Kens Haus
WG = a('WEG'); leg(at, WG - .1, rand(wind[int(10*SR):int(18.0*SR)], .4, .8), .15); leg(at, WG - .1, rand(filt(k('raum-grillen_nacht'), 900, 6500)[:int(6.4*SR)], .4, .8), .06, .2); geist(WG + 2.0, .7, .3)
KT = a('KENTUER'); BI = a('BINDET'); schn = rand(tempo(filt(k('atem_mann'), 110, 1500), .8), .3, .4); leg(at, KT, rand(np.concatenate([schn, schn])[:int((e('BINDET') - KT)*SR)], .3, .6), .17, .1)
leg(fx, KT + .40, norm(filt(rand(k('schublade_auf_1')[int(.3*SR):int(1.5*SR)], .15, .25), 120, 3200)), .18, -.4); tr(KT + 1.45, norm(filt(st('koerper_faellt_4', 0, .3, .002, .1), 60, 900)), .10, 'Tuer haelt', -.4, pruef=False); leg(fx, KT + 3.15, stoffe[4], .14, -.4); leg(fx, KT + 3.4, SEIL[1], .12, -.4)
for S0, p, (u_, f_, z1_, z2_) in ((0, -.1, ((2.35, 3.5, 4.45, 5.35), 5.55, 6.95, 8.10)), (9.05, .1, ((-.75, .10, .95, 1.75), 1.95, 3.05, 4.05))):   # Seil: dreimal herum, zwei halbe Knoten, jeder Zug hoerbar
    for i in range(3): leg(fx, BI + S0 + u_[i] + .25, SEIL[i % 2], .12, p); leg(fx, BI + S0 + u_[i] + .6, stoffe[i], .05, p)
    tr(BI + S0 + f_ - .02, norm(filt(st('taxi_gurt_zieht', .1, .6, .005, .1), 150, 3200)), .20, 'Seil straff', p, pruef=False)
    for z_, g_ in ((z1_, .26), (z2_, .32)): leg(fx, BI + S0 + z_ - .5, SEIL[1], .11, p); tr(BI + S0 + z_, norm(filt(st('taxi_gurt_zieht', .1, .6, .005, .1), 150, 3500)), g_, 'Knoten fest', p)
    leg(wz, BI + S0 + z2_ - .1, tempo(gleit, .9), .10, -.9 if p < 0 else .9)
leg(at, e('BINDET', -.9), filt(st('schluck_tief_1', 1.3, 2.0, .05, .2), 120, 3000), .08, .1); lauern(BI + .3, e('BINDET', -.3), .55)
SE = a('SEITEN'); [leg(fx, SE + d, norm(filt(m_taps[i % 3], 2500)), .06) for i, d in enumerate((.60, .95, 1.5, 1.85))]; lauern(SE + .1, e('SEITEN'), .55)
K3, ZR, GL, K6, LA = a('K3'), a('ZERRT'), a('GELACHT'), a('K6'), a('LACHT'); HI = [LA + d for d in Z['LACHT']['stiche']]
for t, g in ((K3 + .25, .6), (K3 + 1.3, .7), (K3 + 2.0, .9), (a('H7', .5), .5), (ZR + .2, 1.2), (ZR + .75, 1.3), (ZR + 1.3, 1.4), (ZR + 1.95, 1.2), (ZR + 2.6, 1.4), (GL + .7, .7), (GL + 2.0, .9), (K6 + .85, 1.0), (LA + 1.2, .8), (LA + 2.4, .9), (LA + 3.3, 1.0), (LA + 4.3, 1.1), (LA + 5.6, 1.2), ): ruck(t, g)
leg(at, K3 - .3, filt(st('keuchen_mann', 1.0, 1.5, .03, .1), 200, 5000), .14); KM = filt(st('keuchen_mann', 1.0, 6.4, .05, .3), 180, 5000); leg(at, ZR + .05, rand(KM[:int(3.3*SR)], .05, .15), .24, .1); leg(at, e('GELACHT', .02), rand(KM[:int(.42*SR)], .03, .1), .18, .1)
leg(at, e('K6', .05), rand(np.concatenate([KM, KM])[:int((HI[0] - e('K6') - .75)*SR)], .05, .25), .15, .2)
leg(fx, LA + 4.6, funk, .13, .3); leg(fx, LA + 5.35, st('stromausfall_1', 0, .5, .002, .3), .12, .3)
# jeder Hieb hat sein eigenes Einstichgeraeusch genau auf dem Treffer, der letzte klingt anders (an den Kopf)
MS = [norm(rand(k('messer_stiche_1')[int(max(0, q - .01)*SR):int((q + .42)*SR)], .002, .12)) for q in (0., .90, 1.76, 2.66)] + [norm(rand(k('messer_letzter_1')[int(.09*SR):int(1.0*SR)], .002, .25))]
for i, h in enumerate(HI): einstich(h, (.75, .70, .72, .74, .85)[i], .12, name='Stich'); leg(fx, h - max(0, anschlag(MS[i])), MS[i], (.62, .60, .60, .60, .80)[i], .12)
# Ken schreit: lang beim ersten Treffer, dann bei jedem weiteren kurz und immer schwaecher. Nach dem letzten ist Stille
KS_ = k('ken_schreie'); leg(at, HI[0] + .04, filt(rand(KS_[int(.56*SR):int((.56 + HI[1] - HI[0] - .12)*SR)], .01, .30), 90, 7000), .62, .15)
for t_, (q0, q1), g_ in ((HI[1] + .03, (.08, .72), .52), (HI[2] + .03, (1.48, 2.18), .44), (HI[3] + .03, (2.92, 3.34), .36), (HI[3] + .62, (4.04, 4.62), .26), (HI[4] + .02, (5.20, 5.60), .18)): leg(at, t_, filt(st('ken_schmerz', q0, q1, .008, .10), 90, 7000), g_, .15)
for h, g in ((HI[0] + .12, 1.4), (HI[1] + .15, 1.2), (HI[2] + .2, 1.), (HI[3] + .1, .8), (HI[4] + .06, .5)): ruck(h, g, .25)
tropfen(HI[4] + 1.9, LA + 17.4, .11, .2); leg(at, LA + 15.4, filt(st('keuchen_frau', 9.6, 11.8, .05, .4), 250, 4600), .20)
KR = a('KREISELT'); T1 = 2.35; s_ = np.arange(0, T1, .001); ph = 3.1*s_ + 6*(1 - np.power(1 - s_/T1, .45)); q = np.floor(ph*2); tt = KR + s_[1:][np.diff(q) > 0]; letzt = 0
for i, t in enumerate(tt):
    if t - letzt < .024: continue
    letzt = t; u = (t - KR)/T1; treffer(fx, t, norm(filt(m_taps[i % 3], 250 + 500*u, 9000)), .17*(1 - .45*u), .05, 1. + .25*u)
tr(KR + T1, m_holz, .28, 'Muenze liegt', .05, pruef=False); EV.append([round(float(tt[0]), 3), 'Muenze kreiselt'])
# ---- 9 Schluss: Kueche, Uhr, Atem; ab Milas Satz nichts mehr
DA = a('DANACH'); UHR(DA, e('PAUSE'), .06); leg(at, DA + .3, rand(filt(tempo(KE, .85), 220, 4800)[:int(4.2*SR)], .3, .5), .14); leg(at, a('VORBEI', -.75), filt(st('atem_frau', 3.1, 3.9, .1, .2), 250, 5000), .13); leg(at, e('VORBEI', .3), filt(st('atem_frau', 3.1, 4.4, .1, .4), 250, 4500), .08); tropfen(DA + .4, e('PAUSE', -1.2), .06, .1)
RE = a('REIF'); geist(RE - .3, 1.2); VI = a('VIER')
for i, p in enumerate((-.6, .5, -.4, .6)): leg(fx, VI + 1.5*i, norm(filt(st('schlag_tief', 0, 1.2, .003, .5), 30, 420)), .30 + .06*i); leg(at, VI + 1.5*i + .1, rand(kalt[int(i*.3*SR):int((i*.3 + 1.35)*SR)], .2, .3), .15, p); leg(fx, VI + 1.5*i + .1, frost[:int(1.3*SR)], .06, p)
LI = a('LICHT'); UHR(LI, a('ERSCHEINT', 1.2), .05); tr(LI + .12, st('lichtschalter_4', 0, .4, .001, .1), .16, 'Licht im Flur', .5, pruef=False); leg(fx, LI + .55, knarr, .10, .5); leg(wz, a('BEUGEN', .1), tempo(gleit, .8), .16, -.9); leg(wz, a('BEUGEN', .3), tempo(gleit, 1.0), .16, .9); lauern(a('BEUGEN', .2), a('TML', -.05), 1.0); lauern(e('TML', .05), a('ERSCHEINT', 1.0), .7); geist(a('ERSCHEINT', .6), 1.4)
# ---- Klangteppich nur aus ElevenLabs-Aufnahmen, unter den Stimmen leise, vor jedem Schreck weg
def spur(q, t0, t1, kurve, g, ab_=0., lo=32, hi=3200, pan=0., ein=.8, aus=.5):
    x = k(q)[int(ab_*SR):]; x = np.concatenate([x]*(1 + int((t1 - t0)*SR)//len(x))); x = filt(x[:int((t1 - t0)*SR)], lo, hi); x = eb(x); z = t0 + np.arange(len(x))/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), min(ein, len(x)/SR/3), min(aus, len(x)/SR/3)), g, pan)
S1, S2, S3 = w('H1', 0, .0), AU + 1.05, HI[0]; H1_ = S1 - .3
spur('spannung_teppich_1', 0, H1_, [(0, 1.), (H1_, 1.4)], .020, 1, ein=.05)
spur('drone_dunkel', a('K0', -.1), e('FERNSEHER', .1), [(a('K0'), .5), (a('FERNSEHER'), .9), (e('FERNSEHER'), 1.6)], .020, 4, 32, 800)
spur('spannung_teppich_1', KG, TU + .5, [(KG, .35), (TR, .9), (TU, .7)], .016, 0, 40, 2400, ein=1.5, aus=1.5); spur('spannung_teppich_2', TU, OH + .6, [(TU, .5), (TU + 3, .9), (OH, 1.4)], .017, 0, 40, 2400, ein=1.5, aus=.8); spur('geigen_steigen_1', OH - 4, RISS, [(OH - 4, .15), (OH + 1, .8), (RISS - .6, 1.2)], .012, 3, 200, 6000, ein=2, aus=1.2)
spur('drone_dunkel', SB, a('H4'), [(SB, .7), (SB + 1.4, 1.3), (a('H4'), .5)], .018, 2, 32, 700); spur('spannung_teppich_2', a('BETT'), e('H10'), [(a('BETT'), .35), (BA, .8), (e('H10'), 1.3)], .016, 8, 32, 2400)
spur('drone_dunkel', NA, e('NURMICH', .2), [(NA, .6), (a('FASST'), 1.1), (e('NURMICH'), 1.)], .020, 5, 32, 700); spur('spannung_teppich_1', MG, HN + 2.2, [(MG, .4), (a('BESSER'), .9), (e('STARR'), 1.3), (HN + 2.2, .7)], .016, 5, 32, 2600)
spur('drone_dunkel', TK, GE, [(TK, .6), (a('K1'), 1.), (GH, .9), (GE, 1.5)], .020, 9, 32, 700, aus=.1); spur('geigen_steigen_2', GH + 3, GE - .2, [(GH + 3, .2), (GE - .2, 1.2)], .011, 5, 200, 5000, aus=.05)
spur('drone_dunkel', GS, e('SCHLAEFT'), [(GS, .5), (GS + 2, 1.2), (GF, .6), (GF + 2, 1.3), (GB, .6), (GB + 3, 1.2)], .021, 1, 32, 800); spur('spannung_teppich_1', GF, SX + 2, [(GF, .5), (GB, .7), (SX, 1.)], .014, 3, 32, 2400)
spur('geigen_steigen_1', SX, a('T5', -.05), [(SX, .2), (a('T2'), .7), (a('T4'), 1.3), (a('T5', -.05), 2.0)], .013, 3, 200, 6500, ein=.8, aus=.04); spur('drone_dunkel', SX, e('SECHS'), [(SX, .8), (a('T4'), 1.3), (e('SECHS'), 1.4)], .020, 11, 32, 700)
spur('drone_dunkel', MES, WG + .5, [(MES, .7), (MES + 2.3, 1.2), (WG, 1.)], .020, 5, 32, 800); spur('drone_dunkel', WG, KT + 4, [(WG, .9), (WG + 3, 1.3), (KT + 4, 1.0)], .021, 1, 32, 800); spur('spannung_teppich_2', KT + 1, K3, [(KT + 1, .5), (BI + 9, .75), (K3, 1.2)], .017, 3, 32, 2600, ein=1.5, aus=.4); spur('geigen_steigen_1', K3, S3 - .7, [(K3, .15), (ZR, .6), (K6, .8), (S3 - .7, 2.)], .013, 1, 180, 6500, ein=2, aus=.03)
spur('spannung_teppich_2', HI[0] + 1.6, LA + 15.1, [(HI[0] + 1.6, .8), (LA + 15.1, 1.5)], .018, 9, 32, 2600, aus=.05); spur('drone_dunkel', KR, a('LICHT'), [(KR, .5), (DA, .7), (e('PAUSE'), .8), (VI, 1.2), (e('VIER'), 1.6)], .019, 3, 32, 700); spur('spannung_teppich_1', LI, a('ERSCHEINT', 3.), [(LI, .5), (a('TML'), 1.), (a('ERSCHEINT', 1.), 1.2), (a('ERSCHEINT', 3.), .3)], .016, 6, 32, 2600, aus=1.4)
# ---- Herzrasen vorn, wo jemand Angst hat
herz = np.zeros((N, 2), np.float32); SCHL = []; _h = k('herzschlag_handy'); HZ = [[norm(rand(_h[int((q - .035)*SR):int((q + .165)*SR)], .006, .06)) for q in L] for L in ((.26, 1.19, 2.11, 3.02, 3.92, 4.91), (.50, 1.42, 2.34, 3.26, 4.17, 5.14))]   # fuers Handy: Klopfen auch ueber 250 Hz
def rasen(P, g=.52):
    t = P[0][0]; i = 0; za, st_, te = zip(*P)
    while t < P[-1][0]:
        v = g*np.interp(t, za, st_); d = .32*60/np.interp(t, za, te); leg(herz, t, HZ[0][i % 6], v); leg(herz, t + d, HZ[1][i % 6], .66*v); SCHL.append(round(float(t), 3)); t += 60/np.interp(t, za, te); i += 1
rasen([(.25, .7, 116), (S1 - .75, 1.1, 146)]); rasen([(a('K0', .1), .9, 122), (a('FERNSEHER'), .9, 128), (e('FERNSEHER', -.3), 1.15, 140)]); rasen([(a('KG'), .8, 104), (OH, 1.5, 122), (RISS - .4, 2.0, 146), (RISS + 1.4, .8, 104)]); rasen([(BA + .1, .55, 108), (e('H10'), .9, 126)])
rasen([(a('FASST', 1.3), .7, 104), (e('EIS'), .6, 100)]); rasen([(GS + 2.1, .9, 124), (e('GESAGT'), .6, 112)]); rasen([(GF + 1.8, 1., 128), (e('WEHGETAN'), .7, 114)]); rasen([(GB + 2.4, .9, 120), (e('SCHLAEFT'), .7, 112)])
rasen([(SX, .6, 100), (a('T2'), .9, 122), (a('T4'), 1.15, 142), (e('SECHS', -.2), 1.3, 154)]); rasen([(MES + .2, .7, 104), (HIN, .95, 118), (WG, .85, 112)]); rasen([(HEI + .1, .8, 100), (e('HEIM', -.1), .75, 106)]); rasen([(WG + .3, .8, 112), (KT + 2, .8, 116), (e('SEITEN'), 1., 128)]); rasen([(K3 + .1, 1.2, 130), (ZR, 1.7, 144), (S3 - .75, 2.1, 164)]); rasen([(LA + 15.6, 1., 128), (e('LACHT'), .8, 116)]); rasen([(DA + .2, .8, 112), (a('VORBEI', -.5), .4, 84)]); rasen([(RE + .3, .7, 104), (e('VIER'), 1.1, 128)])
rasen([(a('E1', .3), .6, 104), (a('TML'), .9, 118), (a('ERSCHEINT', 2.6), .5, 96)])
# ---- drei Schrecks, der Angriff ist der staerkste
DICHT = 7; sch = np.zeros((N, 2), np.float32)
for t, n, g, frei, hart in ((S1, ('schreck_schlag_2', 'geigen_reissen_2', 'knochen_brechen_2', 'schrei_verzerrt_1'), 1.24, a('K0', .02), .34), (S2, ('schreck_schlag_1', 'schrei_verzerrt_2', 'geigen_reissen_1', 'knochen_brechen_1'), .90, e('AUGEN'), .75), (S3, ('schreck_schlag_2', 'schrei_verzerrt_1', 'geigen_reissen_2', 'knochen_brechen_2', 'schrei_verzerrt_2', 'schreck_schlag_1'), 1.30, S3 + 2.2, .85)):
    y = np.zeros((N, 2), np.float32); schlag(y, t, [k(q) for q in n]); y = np.stack([filt(y[:, c], 45) for c in (0, 1)], 1); y = np.tanh(y/np.abs(y).max()*DICHT)
    sch += y*g*np.interp(T, [t + hart, t + hart + .14, frei], [1, .30 if t == S1 else .55, .0])[:, None]; EV.append([round(float(t), 3), 'Schreck'])
[stille(z, S1, .72, .08) for z in (mus, at, wz, herz, fx)]; [stille(z, S2, 1.0, .25) for z in (mus, at, fx, wz)]; [stille(z, S3, .76, .06) for z in (mus, at, wz, herz)]; stille(fx, S3, .74, .04, .06)
TOT = np.interp(T, [HI[4] + .55, HI[4] + .75, HI[4] + 1.7, HI[4] + 2.3], [1, .03, .03, 1])[:, None]; [z.__imul__(TOT) for z in (mus, wz, herz)]   # nach dem letzten Hieb ist Stille
LEI = np.interp(T, [a('GEISTH', 3.5), a('T1', -.2), a('T2', -.1), a('T3', -.1), a('T4', -.1)], [1, .16, .30, .62, 1])[:, None]; LEI[int(a('T4')*SR):] = 1; [z.__imul__(LEI) for z in (mus, at, wz, herz)]
leg(at, a('NIMMT'), filt(np.concatenate([uhr]*3), 200, 5000)[:int((e('E3') - a('NIMMT'))*SR)], .030, .3); leg(at, a('NIMMT'), rand(np.concatenate([wind, wind, wind])[:int((e('E3') - a('NIMMT'))*SR)], .5, .5), .035, -.4)
ZU = np.interp(T, [a('LEBEN', -.4), a('LEBEN', .2)], [1, 0])[:, None]; ST = np.interp(T, [a('NEIN', -1.2), a('NEIN', -.2)], [1, .35])[:, None]
for z in (mus, at, wz, herz, fx): z *= ZU*ST
SPM = np.interp(T, [RU, RU + .4, H6_ - .3, H6_ + .1], [1, .0, .0, 1])[:, None]; mus *= SPM
# ---- Mila fluestert Hana ins Ohr: ab Tag 5 ohne Pause, auch wenn sie an der Tuer steht oder mit Ken geht. Reisst mit ihrem Tod ab, kommt als Geist kaelter zurueck
FL, FT = filt(lade(KS + '/mila_fluestert.mp3'), 260, 7500), RU + .55; PH = [norm(rand(FL[int(x*SR):int(y*SR)], .03, .08)) for x, y in ((.10, 1.66), (1.86, 2.95), (3.06, 4.34), (4.66, 6.24), (6.56, 8.12), (8.26, 9.44), (9.54, 11.38), (11.46, 13.08), (13.30, 14.99))]
flu = np.zeros((N, 2), np.float32); murm = np.zeros((N, 2), np.float32)
def fluester(t0, t1, folge, q, seite, g, luecke, d, hell):
    r = np.random.default_rng(int(t0)); t = t0; i = 0
    while t < t1:
        x = tempo(PH[folge[i % len(folge)]], q); x = hall(filt(eb(x), 350, hell), d, hell, .5); p = seite(i); leg(flu, t, x[:max(1, int((t1 - t)*SR))], g*r.uniform(.8, 1.1), p); t += len(PH[folge[i % len(folge)]])/q/SR + r.uniform(*luecke); i += 1
    for n, v_, p in (('fluestern_2', 0, .75), ('fluestern_4', 4., .45)):   # darunter dasselbe Gemurmel ohne Worte, damit es nie abreisst
        x = eb(filt(tempo(k(n), q*.92), 400, hell)); f = int(.8*SR); x = x[int(.3*SR):-int(.3*SR)]; t_ = t0 - v_
        while t_ < t1: y = rand(x, .8, .8); y = y[:max(1, int((t1 - t_)*SR))]; leg(murm, t_, y, g*.38, p*(1 if seite(0) > 0 else -1)); t_ += (len(x) - f)/SR
fluester(a('NACHT', .5), FT, (0, 2, 3, 1, 5, 4, 6, 2, 1, 3), 1., lambda i: .82 if i % 4 else .55, 1., (.25, .8), .25, 5200)
fluester(a('GEISTS', 1.9), a('LEBEN', -.1), (7, 5, 8, 2, 0, 7, 1, 6, 3), .88, lambda i: (.85, -.6, .7, .3)[i % 4], 1., (.4, 1.1), 1.5, 3600)
# bei „Ich toete ihn“ liegen alle drei dichter uebereinander: Links links, Rechts rechts, Mila doppelt
fluester(SX, e('SECHS', -.1), (2, 0, 5, 7, 1, 6), 1.1, lambda i: (.5, -.3)[i % 2], 1.1, (.0, .12), .6, 4600)
for n_, p_, v_ in (('fluestern_1', -.95, 1.), ('fluestern_3', .95, 5.)): x_ = eb(filt(k(n_)[int(v_*SR):], 280, 6000)); x_ = np.concatenate([x_]*3)[:int((e('SECHS') - SX)*SR)]; leg(flu, SX, rand(x_*np.interp(np.arange(len(x_))/SR + SX, [SX, a('T2'), a('T5'), e('SECHS')], [.5, .9, 1.7, .9]), .3, .4), 1.25, p_)
flu = (flu + murm)*.030*np.interp(T, [a('NACHT', .5), a('NACHT', 3), FT - .05, FT, FT + .001, a('GEISTS', 1.9), a('GEISTS', 3.5), a('SECHS'), a('LICHT'), a('LEBEN')], [0, 1, 1.15, 0, 0, 0, .95, 1.05, 1., .9])[:, None]
STUM = np.interp(T, [FT - .03, FT, STO + .55, STO + .62], [1, .10, .10, 1])[:, None]; [z.__imul__(STUM) for z in (at, wz, mus)]
flu *= LEI**.8; [stille(flu, s_, l_, .06) for s_, l_ in ((S2, 1.), (S3, .76))]
# ---- Stimmen
sp = np.zeros((N, 2), np.float32); LQ = Z['LACHT']['lach0']; LE = LQ + len(Z['LACHT']['lach'])/P['fps']
def pansp(x, p, g): return np.stack([x*np.sqrt((1 - p)/2), x*np.sqrt((1 + p)/2)], 1)*1.414*g
for n, p, g in (('hana', 0, 1.), ('ken', .06, 1.), ('erika', -.06, 1.), ('mila', .05, 1.), ('links', -1., 1.22), ('rechts', 1., 1.22)):
    x = SP[n]; trocken = n in ('links', 'rechts')
    if n == 'mila':   # lebend trocken und nah, als Geist mit kaltem Hall, am Schluss ganz dicht und ohne Raum
        y = filt(x, 75); fe = np.interp(T, [RU - .1, RU, e('RUFT'), e('RUFT', .1)], [0, 1, 1, 0]); ge = np.interp(T, [e('RUFT', .1), GS, a('NEIN', -.2), a('NEIN', -.1)], [0, 1, 1, 0]); na = np.interp(T, [a('NEIN', -.2), a('NEIN', -.1)], [0, 1]); r_ = 1 - np.maximum.reduce([fe, ge, na])
        x = hall(y*r_, .35, 3200, .10)[:N] + hall(filt(y*fe, 200, 1500), 1.6, 1500, .55)[:N]*.8 + hall(y*ge, 1.3, 2600, .28)[:N] + y*na*1.1; p = 0
    elif not trocken: x = hall(filt(x, 75), .35, 3200, .10)[:N]
    else: x = filt(x, 80); tm = np.interp(T, [a('TML', -.15), a('TML', -.1)], [0, 1]); x = x + .25*(1 - tm)*filt(np.pad(x, (int(.011*SR), 0))[:N], 300, 2600) + .9*tm*filt(x, 1500, 7000); x *= 1 + .25*tm
    if n == 'erika': y = x; m_ = np.interp(T, [a('E1', -.1), a('E1')], [0, 1]); x = y*(1 - m_) + hall(filt(y*m_, 250, 2200), .9, 2000, .35)[:N]; p = -.06
    if n == 'hana': x = x*np.interp(T, [HI[4] + .02, HI[4] + .10, HI[4] + 1.85, HI[4] + 1.95], [1, 0, 0, 1])*np.interp(T, [S3 - .1, S3], [1, 1.25])*np.interp(T, [LE, LE + .1], [1, .8])
    sp += pansp(x, p, g)
E_ = np.interp(T, [a('E1', -.05), a('E1'), e('E1'), e('E1', .05)], [0, 1, 1, 0])
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); LM = np.interp(T, [LQ - .1, LQ, LE, LE + .1], [1, .35, .35, 1]); h = h*LM; duck = 1 - .50*np.clip(h/.05, 0, 1); mduck = 1 - .85*np.clip(maximum_filter1d(h, int(.5*SR))/.04, 0, 1); mduck = np.convolve(mduck[::48], np.hanning(301)/np.hanning(301).sum(), 'same').repeat(48)[:N]; mduck = np.pad(mduck, (0, N - len(mduck)), mode='edge'); mduck[:SR//4] = 1
herz *= (1 - .78*np.clip(maximum_filter1d(h, int(.2*SR))/.022, 0, 1))[:, None]
# Leiser Raumton unter allem: nie ein ungewolltes Tonloch. Ganz still ist es nur direkt vor den drei Schrecks, und mit dem Schwarz bricht er hart ab
def raumton(q, versatz, lo, hi):
    x = filt(k(q)[int(.4*SR):], lo, hi); f = int(1.2*SR); x = x[:len(x) - len(x) % 2]; r = np.linspace(0, 1, f); st = len(x) - f; y = np.zeros(N + len(x), np.float32); p_ = 0
    kern = x.copy(); kern[:f] *= np.sqrt(r); kern[-f:] *= np.sqrt(r[::-1])
    while p_ < N: y[p_:p_ + len(kern)] += kern; p_ += st
    y = np.roll(y[:N], int(versatz*SR)); return y/np.sqrt((y**2).mean())
boden = np.stack([raumton('klassentreffen_keller_raumton', 0, 60, 2600), raumton('klassentreffen_keller_raumton', 3.1, 60, 2600)], 1).astype(np.float32)*10**(-51/20)
for s_, l_ in ((S1, .55), (S2, .85), (S3, .30)): stille(boden, s_, l_, .12)
H = {'flu': flu*(1 - .72*np.clip(maximum_filter1d(h, int(.25*SR))/.03, 0, 1))[:, None], 'herz': herz, 'fx': fx*(.45 + .55*duck[:, None]), 'at': at*duck[:, None], 'wz': wz*duck[:, None], 'mus': mus*mduck[:, None], 'chaos': chaos, 'boden': boden}; hg = sum(H.values()).astype(np.float32); m = (sp*.92 + hg).astype(np.float32); assert np.isfinite(m).all(); print('Spitze roh', round(np.abs(m).max(), 2)); m = np.tanh(m*.9)/.9 if np.abs(m).max() > 1 else m; m /= max(1, np.abs(m).max()); m[int(a('SCHWARZ')*SR):] = 0
json.dump(SCHL, open(B + '/herzschlaege.json', 'w')); sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); json.dump([float(q) for q in (S1, S2, S3)], open(B + '/schreckzeiten.json', 'w')); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump([q for q in EV if q[1] != 'Schreck'], open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); sn = lambda x, q: x[int(q['a']*SR):int(q['b']*SR)]
for nm, X in (('Stimme zu allem', hg), ('Stimme zu Musik', H['mus']), ('Stimme zu Fluestern', H['flu'])): print(nm, 'dB:', ' '.join(f"{q}:{db(sn(sp, z)*.92) - db(sn(X, z)):.0f}" for q, z in Z.items() if z.get('w')))
print('Pausen dB:', ' '.join(f"{q}:{db(sn(m, z)):.0f}" for q, z in Z.items() if not z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sn(sp, z)):.0f}" for q, z in Z.items() if z.get('w')))
