"""Ton fuer "Entweder, oder": fertige Stimmen, dazu nur Aufnahmen aus dem privaten Repo (KL=Ordner klaenge, KS=zentrale/sounds), alles ElevenLabs. Links nur links, Rechts nur rechts, Mila am Ende in der Mitte.
python3 film/ton-entweder.py <build>  ->  roh.wav, schreck.wav, fx.wav, ereignisse.json, schreckzeiten.json; danach schreckton.py misch   (schritte-entweder.json = Aufsetzzeiten der Fuesse aus dem Bild)"""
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
    if n not in _k: x = lade(next(q for q in (f'{KL}/{n}.ogg', f'{KS}/{n}.mp3') if os.path.exists(q))); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = min(len(x)//2, max(1, int(ein*SR))), min(len(x)//2, max(1, int(aus*SR))); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
norm = lambda x: x/np.abs(x).max()
st = lambda n, t0, t1, ein=.01, aus=.05: norm(rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus))
tempo = lambda x, q: np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
eb = lambda x: x/np.sqrt((x**2).mean() + 1e-12)
fx, at, mus, wz = (np.zeros((N, 2)) for _ in range(4)); EV = []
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
# ---- Szene 1
leg(at, e('K4', .02), filt(st('keuchen_mann', 3.0, 4.6, .03, .2), 200, 5000), .10, .1); tropfen(.35, a('KNOECHEL', .5), .13)
KN0, WU = a('KNOECHEL'), a('WURF'); [tr(t, m_haut, g, 'Muenze auf dem Knoechel', .1) for t, g in ((KN0 + .16, .16), (KN0 + .62, .13))]
def wurf(tf, tl, tc, to, g=1.):
    tr(tf, m_hell, .30*g, 'Daumen schnippt'); flug(tf + .06, tl - .04, .055*g)
    if tl: tr(tl, m_haut, .22*g, 'Muenze auf Handruecken'); tr(tc, dumpf('koerper_faellt_4', 1500, .16), .20*g, 'Hand legt sich drauf'); leg(fx, to - .1, stoffe[0], .10*g)
wurf(WU + .42, WU + 1.36, WU + 1.46, WU + 2.05)
leg(fx, a('K0', .02), stoffe[1], .16); leg(fx, a('K0', .9), norm(filt(st('stuhl_4', .2, 1.1, .1, .3), 120, 1800)), .07); leg(at, a('K0', .70), filt(st('keuchen_mann', 1.0, 1.55, .05, .15), 200, 5000), .10); leg(fx, e('K0', -.22), norm(filt(st('schluck_tief_1', 1.3, 2.0, .05, .2), 120, 4000)), .07)
lauern(a('FERNSEHER', .15), e('FERNSEHER', -.1), 1.0); tr(e('FERNSEHER'), norm(filt(st('tuer_zu', 0, .9, .004, .2), 45, 3000)), .30, 'Schwarz: Tuer zu')
# ---- Ankunft
AN = a('ANKUNFT'); leg(fx, AN + .02, norm(filt(st('klinke_2', .2, .8, .02, .1), 200, 6000)), .07, .2); tr(AN + .32, norm(filt(st('koerper_faellt_2', 0, .4, .003, .1), 50, 900)), .13, 'Tasche steht', .3, pruef=False); leg(at, AN + .5, filt(st('atem_frau', 3.1, 4.4, .1, .3), 250, 5000), .07, .2)
for t in (AN + .9, a('E0', .6), a('E0', 2.6), a('E1', .1), a('E3', .2), a('E4', 1.3)): leg(fx, t, stoffe[2], .035, -.2)
TR = a('TREPPE'); leg(fx, TR + .15, norm(filt(st('diele_knarrt', .2, 1.3, .02, .2), 90, 4200)), .085, .2); lauern(TR + .5, a('L0') + .1, .6)
for t, s in ((e('L0', .02), -1), (e('R0', .06), 1)): leg(wz, t, tempo(nass[1], .8 if s < 0 else 1.1), .16, .97*s)
# ---- Entweder, Oder: der Hals knackt leise bei jedem Wechsel
hals = norm(filt(ab('biss_knacken_2', 0, 1.6, d=.12), 250, 4200))
for z, L in (('H2', (0, 3, 6, 7, 8, 9)), ('H3', (8, 9, 11, 12)), ('H6', (0, 3, 7, 10)), ('H8', (0,))):
    for i in L: tr(w(z, i, -.01), hals, .045, 'Hals', pruef=False)
LI = [w('H3', i) for i in (1, 3, 5, 7)]
for t, n in ((LI[0], 'lichtschalter_1'), (LI[1], 'lichtschalter_2')): tr(t, st(n, 0, .4, .001, .1), .26, 'Lichtschalter')
tr(a('STUHL', .52), norm(filt(st('stuhl_ruecken_1', 0, .5, .003, .2), 90, 4500)), .24, 'Stuhl faellt um', .3); leg(fx, a('STUHL', .52), dumpf('koerper_faellt_4', 700, .3), .28, .3); leg(fx, a('STUHL', .06), norm(filt(st('stuhl_4', .2, .65, .05, .1), 120, 3000)), .09, .3)
tr(LI[2], norm(filt(st('klinke_3', .3, .8, .004, .1), 150, 6000)), .22, 'Klinke'); leg(fx, LI[2] + .10, norm(filt(st('tuer_knarrt', .5, 1.0, .05, .15), 200, 3600)), .06); tr(LI[3], norm(filt(st('tuer_zu', .2, .85, .003, .15), 55, 4200)), .26, 'Tuer zu')
becher = ab('tasse_1', 4.6, 5.1, d=.22)
for i in (8, 10, 11, 13): t = w('H3', i); tr(t, norm(filt(becher, 250, 6500)), .15 if i < 11 else .08, 'Becher', -.35 if i in (8, 11) else .35, .92 if i in (8, 11) else 1.05, pruef=i < 11)
# ---- Ohren zu: alles redet durcheinander, bis Mila die Haende herunternimmt
SP = {}
for n in ('hana', 'ken', 'erika', 'mila', 'links', 'rechts'): x = sf.read(f'{B}/spur_{n}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); SP[n] = np.pad(x[:N], (0, max(0, N - len(x))))
stk = lambda n, t0, t1: rand(SP[n][int(t0*SR):int(t1*SR)], .04, .08)
OH, RISS = a('OHREN'), a('NIMMT', 1.95); L_, R_, hG, hB = stk('links', a('L0'), e('L0')), stk('rechts', a('R0'), e('R0')), stk('hana', w('H2', 6, -.05), w('H2', 7, -.1)), stk('hana', w('H2', 7, -.05), w('H2', 8, -.1)); chaos = np.zeros((N, 2)); r = np.random.default_rng(5); t = OH - .02; i = 0
while t < RISS: x, p = [(L_, -.95), (hG, -.35), (R_, .95), (hB, .35)][i % 4]; leg(chaos, t, x, .5, p); t += .34 - .12*(t - OH)/(RISS - OH); i += 1
for i, (n, p) in enumerate((('fluestern_1', -.8), ('fluestern_3', .8))): leg(chaos, OH, eb(filt(k(n), 300, 6000))[:int((RISS - OH)*SR)], .05, p)
chaos *= (np.interp(T, [OH, OH + 1.4, RISS - .02, RISS + .01], [.38, .75, 1.15, 0]))[:, None]
leg(at, OH + .2, filt(st('keuchen_frau', 7.8, 11.6, .1, .3), 250, 5200), .13); tr(OH + .06, stoffe[0], .14, 'Haende auf die Ohren', pruef=False); leg(fx, a('NIMMT', .85), stoffe[3], .13, -.1); leg(fx, a('NIMMT', 1.5), stoffe[1], .10)
# ---- wirklich still; in der Scheibe gleiten die Haende weg
SB = a('SCHEIBE'); leg(wz, SB + .55, tempo(gleit, .9), .10, .75); leg(wz, SB + .75, tempo(gleit, 1.15), .09, -.75)
ES = a('ESSEN'); uhr = norm(filt(k('wanduhr'), 300, 6000)); leg(fx, ES, rand(uhr[int(1*SR):int(5.3*SR)], .3, .6), .035, .3)
for t, g, p in ((ES + .30, .06, -.3), (ES + .92, .05, .3), (ES + 1.75, .055, -.25), (a('E2', 1.2), .045, .3)): tr(t, norm(filt(ab('weinglas_4', 0, .5, d=.18), 900, 9000)), g, 'Gabel am Teller', p, .8, pruef=False)
# ---- Badezimmer: Neonroehre summt, Hahn tropft, sie fegt den Becher vom Waschbecken
BA, FG = a('BAD'), a('FEGT'); summt = norm(filt(tempo(k('drone_dunkel')[int(3*SR):int(12*SR)], 1.9), 90, 900)); leg(at, BA - .05, rand(summt[:int((e('FEGT') - BA)*SR)], .1, .12), .045)
tropf = norm(filt(ab('weinglas_4', 0, .5, d=.10), 700, 4200)); [leg(fx, BA + d, tempo(tropf, q), .05, -.05) for d, q in ((.35, .62), (1.15, .66), (1.9, .61))]
lauern(BA + .3, a('H10', -.05), .8); lauern(e('H10', -.1), a('H11', .1), .8); lauern(e('H11', -.1), e('FEGT', -.1), .9)
for t in (a('H10', -.1), w('H10', 5, -.1), w('H11', 2, -.05)): leg(fx, t, stoffe[1], .06)
WI = FG + .42; TL = WI + .50; leg(fx, FG + .22, stoffe[4], .20, .1); tr(WI, norm(filt(becher, 250, 7000)), .24, 'Becher fliegt', .15); scherb = ab('weinglas_4', 0, .9, d=.5)
tr(TL, norm(filt(becher, 300, 9000)), .40, 'Becher zerspringt', .4); leg(fx, TL + .004, norm(filt(scherb, 900, 11000)), .28, .4); leg(fx, TL, dumpf('koerper_faellt_4', 1400, .10), .16, .4)
for d, g, q in ((.09, .12, 1.3), (.16, .09, 1.6), (.25, .07, 1.45), (.37, .05, 1.8), (.52, .03, 1.7)): leg(fx, TL + d, tempo(norm(filt(tropf, 900)), q), g, .3 + .4*d)
leg(fx, WI + .57, norm(filt(m_taps[1], 400, 5000)), .07, .3); leg(at, FG + .75, filt(st('keuchen_frau', 9.6, 10.4, .05, .2), 250, 5000), .10)
# ---- Handy, Klingel, Ken
HN, KG, MG_ = a('HANDY'), a('KLINGELT'), a('MILCHGLAS'); brumm = norm(filt(st('handy_vibriert', .05, 1.25, .01, .08), 60, 3000)); [leg(fx, t, brumm, g, -.15) for t, g in ((HN + .12, .15), (HN + 1.42, .13))]; EV.append([round(HN + .18, 3), 'Handy brummt'])
tr(KG + .24, norm(st('tuerklingel_1', .1, 2.3, .003, .5)), .20, 'Es klingelt', .25); K1 = a('K5'); wind = norm(filt(k('wind'), 90, 1500)); leg(at, K1 - .1, rand(np.concatenate([wind[int(2*SR):int(9.5*SR)], wind[int(3*SR):int(9.5*SR)]])[:int((MG_ - K1 + .1)*SR)], .25, .15), .10, .1); leg(fx, K1 - .32, norm(filt(st('tuer_knarrt', .5, 1.6, .1, .3), 180, 3600)), .07, .2)
tr(K1 + .10, norm(filt(st('koerper_faellt_4', 0, .3, .002, .1), 80, 1400)), .08, 'Hand am Rahmen', .3, pruef=False)
MG = a('MILCHGLAS'); leg(fx, MG - .28, stoffe[4], .20); tr(MG + .02, norm(filt(st('tuer_knallt', 0, 1.3, .002, .4), 45, 4200)), .40, 'Tuer knallt zu')
fern = lambda x: filt(filt(x, 45, 1500), None, 2200)
leg(fx, MG + .44, stoffe[1], .24, -.1); leg(at, MG + .50, filt(st('erschrecken_1', .1, .75, .02, .08), 150, 3600), .20, -.1)
for t in (1.16, 1.86): einstich(MG + t, .62, .05, True, 'Stich im Flur')
leg(at, MG + 1.20, filt(st('erschrecken_2', .2, .85, .01, .1), 150, 3400), .34, -.1); leg(at, MG + 1.90, filt(st('keuchen_frau', 7.8, 8.6, .02, .25), 150, 3000), .20, -.1)
tr(MG + 2.58, norm(fern(k('koerper_faellt_1'))), .62, 'Mila faellt', -.15)
for i in range(3): tr(MG + 3.22 + i*.38, norm(fern(k('schritt_stein_4')[:int(.3*SR)])), .20*(1 - .2*i), 'Schritt weg', .1 + .05*i, pruef=False)
SG = a('SPANGE'); klack = norm(filt(ab('taxi_gurt_klickt', 0, .5, d=.14), 700, 9000))
tr(SG + .20, norm(filt(dumpf('koerper_faellt_4', 1300, .2), 60, 1300)), .26, 'Hand faellt auf die Schwelle', .05); leg(fx, SG + .21, nass[2], .16, .05)
for d, g in ((.31, .20), (.42, .11), (.54, .07)): tr(SG + d, klack, g, 'Spange springt', .1, 1.25, pruef=d == .31)
def messer_faellt(t, g, pan=0.): tr(t, stahl, .30*g, 'Messer faellt', pan); leg(fx, t, dumpf('koerper_faellt_4', 1000, .14), .20*g, pan); [leg(fx, t + d, stahl, .12*g*q, pan) for d, q in ((.197, 1), (.39, .4))]
messer_faellt(SG + .77, 1., -.2)
leg(fx, SG + 1.36, norm(filt(rand(np.concatenate([stoffe[2], stoffe[3], stoffe[1]]), .15, .4), 90, 2200)), .22, .15); leg(fx, SG + 1.40, tempo(gleit, .8), .20, .15); tr(SG + 2.0, norm(filt(k('schritt_stein_1')[:int(.32*SR)], 50, 2600)), .14, 'Schuh geht weg', .25, pruef=False)
leg(at, a('H6', -.35), filt(st('keuchen_frau', 9.6, 10.6, .1, .3), 250, 5000), .08)
# ---- Schreck 2 und danach: jeder auf seiner Seite
S1, S2, S3 = w('H1', 0, .0), a('HAENDE', .28), a('FLIEGT', 1.12)
for t, s in ((a('L1', -.02), -1), (e('L1', -.12), -1), (a('R1', -.1), 1), (e('R1', -.05), 1)): leg(wz, t, tempo(nass[2 if s < 0 else 0], .75 if s < 0 else 1.1), .15, .97*s)
lauern(a('L1', .1), e('R1'), .45)
# ---- barfuss durch die Nacht
WG = a('WEG'); leg(at, WG - .1, rand(wind[int(10*SR):int(18.2*SR)], .5, .8), .13)
tap = einzeln(k('hausschuhe_1')); FUSS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'schritte-entweder.json')))
for i, (t, boden, g) in enumerate(FUSS): x = tap[(i*3) % len(tap)]; tr(t, norm(filt(x, 70, 1500 if boden == 'stein' else 900)), .30*g, 'Fuss', .08*(-1)**i); leg(fx, t + .015, norm(filt(nass[i % 4], 500, 3800)), .035*g)
KT = a('KENTUER'); leg(at, KT - .1, rand(tempo(filt(k('atem_mann'), 120, 1500), .8)[:int(2.9*SR)], .2, .3), .16, -.4)
leg(fx, KT + .55, norm(filt(rand(k('schublade_auf_1')[int(.3*SR):int(1.5*SR)], .15, .25), 120, 3200)), .16, .1); tr(KT + 1.66, norm(filt(st('koerper_faellt_4', 0, .3, .002, .1), 60, 900)), .10, 'Tuer haelt', .2, pruef=False)
STI = a('STICH'); leg(at, STI + .02, rand(filt(k('atem_mann'), 120, 1800)[:int(1.15*SR)], .1, .1), .15, .3); leg(fx, STI + .30, stoffe[4], .12, -.2); einstich(STI + 1.28, 1.15, .1); leg(at, STI + 1.32, filt(st('erschrecken_3', .15, 1.1, .005, .15), 150, 5500), .42, .25); leg(fx, STI + 2.02, tempo(gleit, 1.6), .22, .1); tropfen(STI + 2.1, a('SEITEN', 2.4), .09)
SE = a('SEITEN'); [leg(fx, SE + d, norm(filt(m_taps[i % 3], 2500)), .05) for i, d in enumerate((.35, 1.05, 1.75))]; lauern(SE + .1, e('SEITEN'), .55)
leg(at, a('K3', -.32), filt(st('keuchen_mann', 1.0, 1.4, .04, .1), 200, 5000), .11); lauern(a('H7', -.3), a('K6', -.05), .5); leg(at, a('K6', -.22), filt(st('keuchen_mann', 1.0, 1.4, .04, .1), 200, 5000), .15); leg(fx, a('K6', .02), stoffe[3], .14, .3); leg(at, e('K6', .02), filt(st('keuchen_mann', 3.0, 3.6, .03, .15), 200, 5000), .14, .2); lauern(a('H12', -.2), a('H13', -.1), .7)
# ---- Wurf, Schatten, Kreiseln: eine Kippbewegung, ein Tipp auf dem Holz
SS, H13 = a('SCHATTEN'), a('H13', -.30); leg(fx, H13 + .15, stoffe[1], .14, -.1); leg(fx, a('H14', -.05), stoffe[4], .18, -.1); leg(fx, a('H14', .10), stahl, .10, -.1); leg(at, H13 + .2, filt(st('keuchen_mann', 5.0, 6.4, .05, .3), 150, 4200), .10, .3); lauern(H13 + .1, a('H14', .1), .5)
tief = norm(filt(tempo(k('atem_schacht_1')[:int(1.9*SR)], .42), 40, 1100)); leg(at, SS + .05, rand(tief[:int(3.9*SR)], .3, .15), .50); leg(fx, SS + .10, norm(filt(tempo(st('holz_frost_1', 0, 2.2, .1, .3), .7), 60, 2200)), .16)
HIEB = [SS + .85, SS + 1.65, SS + 2.32, SS + 2.92]
for i, h in enumerate(HIEB): einstich(h, (.85, .95, 1.05, 1.15)[i], .12, name='Stich'); leg(wz, h + .10, tempo(nass[i % 4], .65), .17, (-.9, .9)[i % 2])
leg(at, HIEB[0] + .02, filt(st('erschrecken_3', .2, 1.0, .01, .1), 180, 5000), .30, .25); leg(at, HIEB[1] + .02, filt(st('keuchen_mann', 1.0, 1.6, .01, .1), 180, 5000), .26, .25); leg(fx, HIEB[0] + .15, norm(filt(st('stuhl_4', .2, 1.3, .05, .3), 120, 2200)), .16, .3); leg(at, HIEB[3] + .05, filt(st('keuchen_mann', 5.0, 5.9, .02, .4), 150, 2600), .16, .25); tropfen(HIEB[1] + .2, a('KREISELT'), .10, .2)
KR = a('KREISELT'); T1 = 1.95; s_ = np.arange(0, T1, .001); ph = 3.1*s_ + 6*(1 - np.power(1 - s_/T1, .45)); q = np.floor(ph*2); tt = KR + s_[1:][np.diff(q) > 0]; letzt = 0
for i, t in enumerate(tt):
    if t - letzt < .024: continue
    letzt = t; u = (t - KR)/T1; treffer(fx, t, norm(filt(m_taps[i % 3], 250 + 500*u, 9000)), .13*(1 - .45*u), .05, 1. + .25*u)
tr(KR + T1, m_holz, .24, 'Muenze liegt', .05); EV.append([round(float(tt[0]), 3), 'Muenze kreiselt'])
DU = KR + 2.24; tr(DU + .06, dumpf('koerper_faellt_1', 420, .7), .62, 'Schlag im Schwarz'); leg(fx, DU + .06, norm(filt(k('schlag_tief')[:int(1.6*SR)], 30, 300))*np.linspace(1, 0, int(1.6*SR)), .30)
# ---- allein am Tisch: Tropfen, Atem, Uhr; morgens steht Erika am Telefon
AL, AE = a('ALLEIN'), e('H15', .1); leg(at, AL + .1, filt(st('keuchen_frau', 9.6, 11.8, .2, .4), 250, 4200), .11); tropfen(AL + .3, AE, .12, .1); leg(fx, AL, rand(uhr[int(2*SR):int((2 + AE - AL)*SR)], .3, .4), .032, .3); lauern(AL + .4, AE, .6); leg(fx, AL + 1.0, norm(filt(st('diele_knarrt', .2, 1.3, .02, .2), 90, 4200)), .05, -.4)
# ---- Morgen
MO = a('MORGEN'); leg(at, MO - .05, rand(filt(k('polizei_fern_2'), 250, 1700)[int(1*SR):int(9.6*SR)], .8, 1.6), .060, .45); tr(MO + .95, norm(filt(becher, 250, 6000)), .10, 'Becher', -.1, pruef=False); leg(fx, MO, rand(uhr[int(5*SR):int(12.2*SR)], .4, .5), .022, .3)
lauern(a('KANNE', .35), e('R2', -.1), .75); [leg(wz, a('M3', d), tempo(gleit, q), .13, s*.95) for d, q, s in ((-.10, 1.3, -1), (-.02, 1.5, 1))]
leg(fx, a('DREHT', .7), norm(filt(st('stuhl_2', .5, 1.3, .1, .3), 150, 2600)), .05); leg(wz, a('H8', -.1), tempo(nass[1], .8), .14, -.95); leg(wz, a('H8', .02), tempo(nass[0], 1.1), .14, .95)
FF = a('FLIEGT', .34); tr(FF, rand(m_hell[:int(.24*SR)], .002, .14), .30, 'Daumen schnippt')
# ---- Klangteppich nur aus ElevenLabs-Aufnahmen, unter den Stimmen leise, vor jedem Schreck weg
def spur(q, t0, t1, kurve, g, ab_=0., lo=32, hi=3200, pan=0., ein=.8, aus=.5):
    x = k(q)[int(ab_*SR):]; x = filt(x[:int((t1 - t0)*SR)], lo, hi); x = eb(x); z = t0 + np.arange(len(x))/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), min(ein, len(x)/SR/3), min(aus, len(x)/SR/3)), g, pan)
H1_ = a('H1', -.3); spur('spannung_teppich_1', 0, H1_, [(0, 1.), (H1_, 1.4)], .020, 1, ein=.05); spur('herz_schneller_1', .1, H1_ - .1, [(.1, .7), (H1_, 1.3)], .018, 2, 30, 1400)
spur('drone_dunkel', a('K0', -.1), e('FERNSEHER', .1), [(a('K0'), .5), (a('FERNSEHER'), .9), (e('FERNSEHER'), 1.6)], .020, 4, 32, 800)
spur('spannung_teppich_1', AN - .2, AN + 13.5, [(AN, .45), (TR, .9), (AN + 13.5, .8)], .017, 0, 40, 2400, ein=1.2, aus=1.5); spur('spannung_teppich_2', AN + 12, OH + .4, [(AN + 12, .5), (a('H2'), .8), (OH, 1.2)], .017, 0, 40, 2400, ein=1.5, aus=.8)
spur('geigen_steigen_1', RISS - 12, RISS, [(RISS - 12, .15), (OH, .6), (RISS, 1.7)], .013, 3, 200, 6500, ein=2, aus=.01); spur('herz_schneller_2', OH - 5, RISS, [(OH - 5, .4), (RISS, 1.6)], .018, 5, 30, 1400, aus=.01)
spur('drone_dunkel', HN - .3, MG + .1, [(HN, .5), (KG + .2, .9), (a('K2'), 1.2), (MG, 1.4)], .020, 2, 32, 700, ein=.8, aus=.1); spur('geigen_steigen_2', KG + .3, MG, [(KG + .3, .2), (K1, .5), (MG, 1.3)], .011, 5, 200, 6000, aus=.05)
spur('spannung_teppich_2', MG + 2.1, S2 - .5, [(MG + 2.1, .5), (a('H6'), .8), (S2 - .5, 1.2)], .017, 3, 32, 2600, ein=.6, aus=.1); spur('drone_dunkel', KR + 2.7, MO + 1.2, [(AL, .9), (MO, .5)], .017, 3, 32, 700, ein=.5, aus=.8); spur('herz_schneller_1', a('H6', -.3), S2 - .5, [(a('H6'), .6), (S2 - .5, 1.6)], .019, 8, 30, 1400, aus=.05)
spur('drone_dunkel', S2 + 1.6, KT + 2.9, [(S2 + 1.6, .5), (WG, .9), (WG + 3, 1.3), (KT + 2.9, 1.0)], .021, 1, 32, 800, ein=.8, aus=.6); leg(at, WG - .1, rand(filt(k('raum-grillen_nacht'), 900, 6500)[:int(5.2*SR)], .6, .8)*np.linspace(1, .55, int(5.2*SR)), .06, .2)
spur('drone_dunkel', SE - .2, SS + .1, [(SE, .6), (a('K3'), .8), (SS, 1.2)], .019, 6, 32, 600); spur('geigen_steigen_1', SS - 5, SS + 3.85, [(SS - 5, .15), (SS, .7), (SS + 3.8, 2.2)], .015, 5.2, 180, 6500, ein=2, aus=.03); spur('herz_schneller_2', SS - 3, SS + 3.85, [(SS - 3, .5), (SS + 3.8, 1.8)], .021, 8, 30, 1400, aus=.03)
spur('spannung_teppich_1', a('KANNE', -.4), a('M3', .12), [(a('KANNE'), .5), (a('M3'), 1.2)], .016, 6, 32, 2600, aus=.04)
spur('drone_dunkel', a('DREHT', .3), S3 - .7, [(a('DREHT'), .3), (S3 - .7, 1.4)], .020, 10, 32, 600, aus=.05); spur('geigen_steigen_2', a('DREHT', .5), S3 - .7, [(a('DREHT', .5), .2), (S3 - .7, 1.7)], .013, 9, 200, 6500, aus=.04); spur('herz_schneller_1', a('DREHT', .3), S3 - .72, [(a('DREHT'), .5), (S3 - .7, 1.7)], .020, 9, 30, 1400, aus=.04)
EN = a('FLIEGT', 2.0); spur('drone_dunkel', EN + .1, D, [(EN, .7), (D, 1.5)], .022, 14, 32, 700, ein=.5, aus=.06); spur('spannung_teppich_1', EN + .2, D, [(EN, .5), (D, 1.4)], .016, 6, 32, 2600, ein=.5, aus=.06); lauern(EN + .1, a('H9', .1), .7); lauern(e('H9', .05), D - .05, 1.1); leg(at, e('H9', .25), filt(st('keuchen_frau', 9.6, 11.4, .1, .2), 250, 5000), .10); leg(fx, a('H9', -.12), stoffe[1], .07)
# ---- Herzrasen vorn, wo jemand Angst hat: wird schneller und lauter, danach ruhiger (Kurve: Zeit, Staerke, Tempo)
herz = np.zeros((N, 2)); HZ = k('mensch-herzschlag_laut'); hz = einzeln(filt(HZ, 32, 1500))
def rasen(P, g=.30):
    t = P[0][0]; i = 0; za, st_, te = zip(*P)
    while t < P[-1][0]:
        x = norm(rand(hz[i % len(hz)][:int(.34*SR)], .004, .10)); leg(herz, t, x, g*np.interp(t, za, st_)); leg(herz, t + .30*60/np.interp(t, za, te), x, .62*g*np.interp(t, za, st_)); t += 60/np.interp(t, za, te); i += 1
rasen([(a('K0', .1), .9, 122), (a('FERNSEHER'), .9, 128), (e('FERNSEHER', -.3), 1.15, 140)])
rasen([(a('H10', -.1), .55, 108), (a('H11', .2), .85, 124), (FG + .4, 1.0, 134), (e('FEGT', -.05), .8, 124)])
rasen([(OH + .1, .7, 112), (RISS - .15, 1.25, 152)])
rasen([(a('K5', .1), .55, 104), (a('K2'), .95, 126), (MG + .1, 1.1, 134), (MG + 2.0, 1.2, 146), (a('H6', -.1), .85, 118)])
rasen([(a('K6', -.1), .95, 134), (SS + .85, 1.25, 148), (SS + 3.8, 1.35, 160)])
rasen([(e('H9', .15), .8, 104), (D - .1, 1.25, 138)])
rasen([(AL + .1, .8, 112), (AE, .5, 96)])
rasen([(KT + .2, .8, 116), (STI + 1.3, 1.1, 138), (SE, .9, 128), (a('K3'), .9, 132), (a('H7', -.2), .9, 130)])
# ---- drei Schrecks, der letzte ist der staerkste
DICHT = 7; sch = np.zeros((N, 2))
for t, n, g, frei, hart in ((S1, ('schreck_schlag_2', 'geigen_reissen_2', 'knochen_brechen_2', 'schrei_verzerrt_1'), 1.09, a('K0', .02), .24), (S2, ('schreck_schlag_1', 'schrei_verzerrt_2', 'geigen_reissen_1', 'knochen_brechen_1'), .96, a('L1', .02), .75), (S3, ('schreck_schlag_2', 'schrei_verzerrt_1', 'geigen_reissen_2', 'knochen_brechen_2', 'schrei_verzerrt_2', 'schreck_schlag_1'), 1.12, a('H9', .05), .95)):
    y = np.zeros((N, 2)); schlag(y, t, [k(q) for q in n]); y = np.stack([filt(y[:, c], 45) for c in (0, 1)], 1); y = np.tanh(y/np.abs(y).max()*DICHT)
    sch += y*g*np.interp(T, [t + hart, t + hart + .14, frei], [1, .30 if t == S1 else .62, .0])[:, None]; EV.append([round(float(t), 3), 'Schreck'])
stille(mus, S1, .55, .15); stille(fx, S1, .5, .05, .15); stille(mus, S2, .60, .10); stille(at, S2, .60, .1); stille(wz, S2, .6, .1); stille(at, S1, .5, .1, .1)
for z in (mus, at): stille(z, S3, .72, .06)
stille(wz, S3, .72, .06); m3 = np.interp(T, [a('M3', -.02), a('M3', .10), e('M4', -.05), e('M4', .4)], [1, 0, 0, 1])[:, None]; mus *= m3; at *= m3
m1 = np.interp(T, [RISS - .01, RISS + .02, e('H4'), e('H4', .5)], [1, 0, 0, 1])[:, None]; mus *= m1; at *= m1
# ---- Stimmen
sp = np.zeros((N, 2)); KUE = np.interp(T, [0, e('FERNSEHER'), e('FERNSEHER') + .01, MG - .05, MG + .05, D], [.10, .10, .07, .07, .05, .05])
def pansp(x, p, g): return np.stack([x*np.sqrt((1 - p)/2), x*np.sqrt((1 + p)/2)], 1)*1.414*g
for n, p, g in (('hana', 0, 1.), ('ken', .06, 1.), ('erika', -.06, 1.), ('mila', .05, 1.), ('links', -1., 1.22), ('rechts', 1., 1.22)):
    x = SP[n]; trocken = n in ('links', 'rechts'); 
    if not trocken:
        nah = np.interp(T, [a('M3', -.2), a('M3', -.1)], [0, 1]) if n == 'mila' else np.interp(T, [a('H9', -.2), a('H9', -.1)], [0, 1]) if n == 'hana' else np.zeros(N); y = filt(x, 75); x = y*nah*1.15 + hall(y*(1 - nah), .35, 3200, .10)[:N]; p = 0 if n == 'mila' else p
    else: x = filt(x, 80); x = x + .25*filt(np.pad(x, (int(.011*SR), 0))[:N], 300, 2600)   # nass und ganz dicht am Ohr
    sp += pansp(x*np.interp(T, [a('H1', -.4), a('H1', -.1)], [.90, 1]), p, g)
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .50*np.clip(h/.05, 0, 1); mduck = 1 - .85*np.clip(maximum_filter1d(h, int(.5*SR))/.04, 0, 1); mduck = np.convolve(mduck[::48], np.hanning(301)/np.hanning(301).sum(), 'same').repeat(48)[:N]; mduck[-SR//4:] = 1; mduck[:SR//4] = 1
herz *= (1 - .55*np.clip(maximum_filter1d(h, int(.2*SR))/.05, 0, 1))[:, None]
H = {'herz': herz, 'fx': fx*(.45 + .55*duck[:, None]), 'at': at*duck[:, None], 'wz': wz*duck[:, None], 'mus': mus*mduck[:, None], 'chaos': chaos}; hg = sum(H.values()); m = sp*.92 + hg; assert np.isfinite(m).all(); print('Spitze roh', round(np.abs(m).max(), 2)); m = np.tanh(m*.9)/.9 if np.abs(m).max() > 1 else m; m /= max(1, np.abs(m).max()); e0 = int(.12*SR); m[-e0:] *= np.linspace(1, 0, e0)[:, None]
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); json.dump([float(q) for q in (S1, S2, S3)], open(B + '/schreckzeiten.json', 'w')); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump([q for q in EV if q[1] != 'Schreck'], open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); sn = lambda x, q: x[int(q['a']*SR):int(q['b']*SR)]
for nm, X in (('Stimme zu allem', hg), ('Stimme zu Musik', H['mus'])): print(nm, 'dB:', ' '.join(f"{q}:{db(sn(sp, z)*.92) - db(sn(X, z)):.0f}" for q, z in Z.items() if z.get('w')))
print('Pausen dB:', ' '.join(f"{q}:{db(sn(m, z)):.0f}" for q, z in Z.items() if not z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sn(sp, z)):.0f}" for q, z in Z.items() if z.get('w')))
