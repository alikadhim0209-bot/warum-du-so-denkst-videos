"""Ton fuer "Dein Mann teilt seinen Standort": Stimmen, dazu nur echte Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt).
Der Punkt ist ein leises Gloeckchen (glocke_2), das schwere Wasser auf Holz ist station4_wasser_schiesst mit taxi_wassertropfen. Nach "mit ihm da unten" zwei Sekunden voellige Stille.
KL=/pfad/klaenge python3 film/ton-standort.py <build>  ->  roh.wav, fx.wav, ereignisse.json   (vorher: laufpruefe.js -> schritte.json, st-zeiten.js -> zeiten.json)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import lade, filt, treffer, anschlag, Schritte, SR
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); SC = ZT['s'] + [P['dauer']]; D = P['dauer']; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
MU = P['mund']; ZK = float(os.environ.get('ZK', .5)); WK, HK_ = float(os.environ.get('WK', .12)), float(os.environ.get('HK', .08)); schn = lambda t: min(SC, key=lambda q: abs(q - t)); nach = lambda t: min(q for q in SC if q > t + .02); _k = {}
def k(n):
    if n not in _k: x = lade(f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., tempo=1., pruef=True): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
# ---- Der Punkt: ein leises, helles Gloeckchen genau auf dem Puls
GL = norm(hall(filt(rand(k('glocke_2'), .001, .5), 700, 6500), .7, 5000, .25)); PU = ZT['puls']
def punkt(t0, t1, g, name=None):
    for i in range(int(D/PU) + 1):
        t = (i + .16)*PU
        if t0 <= t < t1: tr(t, GL, g, 'Punkt', 0, 1.0, pruef=bool(name))
punkt(0, a('E0'), .20, 1); punkt(a('E0'), schn(a('K0')), .055); s = schn(w('E3', 5)); punkt(s, schn(a('D1')), .05, None); s = schn(w('E5', 7)); punkt(s, schn(a('LICHT')), .05); punkt(schn(a('VIBR')), schn(a('LAMPE')), .024); punkt(schn(w('E8', 5)), a('BAUCH'), .05); punkt(a('BAUCH'), schn(a('SEIL')), .13, None); punkt(ZT['ende'] + .25, D - .3, .16, 1)
# ---- Kueche: Uhr tickt leise, Hand legt sich auf das Handy
uh = filt(k('wanduhr'), 300, 7000); t0, t1 = schn(a('K0')), schn(a('E2')); leg(fx, t0, rand(uh[int(1*SR):int((1 + t1 - t0)*SR)], .03, .05), .035, .3)
leg(fx, ZT['leg'] - .55, norm(filt(st('stoff', .3, .85, .1, .2), 300, 5200)), .05); tr(ZT['leg'] - .06, norm(filt(st('koerper_faellt_4', 0, .32, .002, .16), 70, 900)), .15, 'Hand liegt auf dem Handy')
# ---- Garderobe: Tuer zu, Fuss in den Stiefel
tr(schn(a('E2')) + .32, norm(filt(k('tuer_zu')[:int(1.4*SR)], 60, 1500)), .11, 'Haustuer, draussen', .5, pruef=False)
leg(fx, ZT['an'] - .75, norm(filt(st('stoff', .95, 1.75, .12, .12), 150, 3600)), .12); tr(ZT['an'] - .06, norm(filt(st('schritt_holz_2', max(0, anschlag(k('schritt_holz_2')) - .02), anschlag(k('schritt_holz_2')) + .25, .002, .12), 60, 1600)), .20, 'Fuss im Stiefel')
# ---- Auto: von aussen faehrt es weg, innen gedaempft
m0, m1 = ZT['fahr'], schn(a('E3')); mo = rms(filt(k('auto_innen'), 45, 1200)); n = int((m1 - m0)*SR); leg(fx, m0, rand(mo[int(9*SR):int(9*SR) + n]*np.linspace(1, .35, n), .03, .05), .026); tr(m0 + .05, norm(filt(st('taxi_reifen_kurve', 0, .5, .01, .3), 200, 3000)), .03, 'x', pruef=False)
m2 = schn(a('STEG')); n = int((m2 - m1)*SR); inn = rms(filt(k('auto_innen'), 40, 420)); leg(fx, m1, rand(np.take(inn, np.arange(2*SR, 2*SR + n), mode='wrap'), .05, .06), .010)
tr(ZT['aus'], norm(filt(st('schlag_tief', 0, 1.2, .001, 1.0), 30, 260)), .10, 'Lichter im Spiegel aus')
# ---- Steg: jeder Schritt genau auf dem Bild; einmal schwappt das Wasser, das Boot stoesst an
S = Schritte(KL); L = json.load(open(B + '/schritte.json')); EV += S.setze(fx, L, boden=dict.fromkeys({q[3] for q in L}, 'holz'), laut=.13)
leg(fx, schn(a('STEG')) + .05, norm(filt(st('turm_welle', .3, 3.4, .3, 1.4), 120, 2400)), .055, -.3); sb = schn(w('E4', 5)); leg(fx, sb - .3, norm(filt(st('turm_welle', .55, 2.2, .1, .8), 150, 1800)), .035, .2); tr(sb + .42, norm(filt(st('schritt_holz_3', max(0, anschlag(k('schritt_holz_3')) - .02), anschlag(k('schritt_holz_3')) + .3, .002, .15), 50, 700)), .10, 'Boot stoesst an', .3, pruef=False)
tro = []
for n_, L_ in (('wassertropfen_1', (.22, 1.91, 4.69)), ('taxi_wassertropfen', (.21, 1.92, 3.98, 8.41, 10.4))):
    for q in L_: x = k(n_)[int((q - .02)*SR):int((q + .2)*SR)]; tro.append(norm(rand(filt(x, 180, 4000), .002, .12)))
for i, h in enumerate(ZT['haufen']):
    for j in range(7): tr(h + .06 + j*.085 + .02*(j*7 % 3), tro[(i*3 + j) % len(tro)], (.055, .08, .12)[i]*(1 - .09*j), 'Blasen', (-.15, .1, 0)[i], .62 + .11*(j*5 % 4), pruef=j == 0)
# ---- Taschenlampe, Herumfahren
li = schn(a('LICHT')); tr(li + .03, st('lichtschalter_1', 0, .45, .001, .1), .30, 'Taschenlampe an'); tr(li + .03, norm(filt(st('schlag_tief', 0, 2.2, .001, 1.7), 30, 500)), .26, 'x', pruef=False); atf = filt(k('atem_frau'), 380, 3800); leg(at, ZT['dreh'] - .32, rand(atf[int(.05*SR):int(.62*SR)], .01, .15), .16); leg(fx, ZT['dreh'] + .08, norm(filt(st('stoff', .85, 1.7, .08, .25), 250, 5000)), .10)
leg(at, e('K2', -1.0), rand(atf[int(1.45*SR):int(2.6*SR)], .1, .35), .05); leg(fx, a('D2', -.25), norm(filt(st('stoff', .1, .6, .05, .2), 300, 5000)), .06)
# ---- nach der Stille: Licht wandert, Handy brummt, Wasser laeuft auf Holz
stille = (e('D3', .10), e('D3', 2.10))
leg(fx, schn(a('BAND')) + .05, norm(filt(st('stoff', .95, 1.5, .05, .25), 300, 5000)), .05); tr(schn(a('BAND', .82)) + .03, norm(filt(st('schlag_tief', 0, 1.4, .001, 1.1), 30, 420)), .17, 'x', pruef=False)
leg(at, e('E6', -.35), rand(atf[int(3.15*SR):int(4.7*SR)], .05, .4), .06)
vb = filt(k('handy_vibriert'), 60, 5000); tr(a('VIBR', .12), rand(vb[:int(1.3*SR)], .002, .06), .055, 'Handy brummt'); tr(a('VIBR', 1.55), rand(vb[int(1.0*SR):int(1.5*SR)], .002, .06), .04, 'x', pruef=False)
la = a('LAMPE', -.10); ws = norm(filt(k('station4_wasser_schiesst'), 70, 1500)); x = np.concatenate([ws[int(.33*SR):int(6.4*SR)]]); n = min(len(x), int((a('E8') - la)*SR)); kurve = np.interp(np.arange(n)/SR + la, [la, la + .5, a('K4'), a('HOLGER'), a('HOLGER', 1.4), a('H0', -.1), a('H0'), a('E8')], [1, .55, .20, .5, .3, .2, .1, .03]); leg(fx, la, rand(x[:n]*kurve, .02, .3), .30, .15); EV.append([round(la + .05, 3), 'Wasser faellt schwer auf Holz'])
fall = norm(hall(filt(st('koerper_faellt_2', 0, .9, .002, .5), 40, 800), .2, 1500, .2)); tr(la + .06, fall, .26, 'x', .15, .8, pruef=False)
for j, t in enumerate(np.arange(a('HOLGER', .15), a('E8', .4), .37)): tr(t + .06*(j*5 % 3), tro[j % len(tro)], .07, 'x', .3*(j % 3 - 1), .55 + .1*(j % 3), pruef=False)
# ---- Der Schluss am Mund (27.12.): Umgebung ist still, jedes Geraeusch gehoert zu einer sichtbaren Bewegung (Zeiten P['mund'], Bild in web/holger-schluss-standort.js). Liegt auf eigener Spur und wird am Ende hart abgeschnitten
mund = np.zeros((N, 2)); ma = lambda t, x, g, pan=0., name=None: (leg(mund, t, x, g, pan), EV.append([round(t, 3), name]) if name else None); sw_ = norm(filt(k('station4_wasser_schiesst'), 90, 3200)); kur = lambda x, *q: x*np.interp(np.arange(len(x))/SR, *zip(*q))
def lang(x, f): return np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)   # f < 1: tiefer und langsamer
ma(MU['ein'], norm(filt(lang(st('einatmen_nass_1', .38, 1.52, .10, .16), .92), 70, 5200)), .34, 0, 'nasses Einatmen')
g_ = norm(lang(k('kehle_gurgeln_1')[int(.35*SR):int(3.05*SR)], .93)); T_ = MU['schnapp'] - MU['gurgel']; g_ = rand(g_[:int(T_*SR)], .15, .06); dum, hel, u_ = filt(g_, 45, 480), filt(g_, 60, 6500), MU['auf'] - MU['gurgel']
ma(MU['gurgel'], kur(dum, (0, .25), (u_, 1.0), (u_ + .5, .8), (T_, .5)), .85, 0, 'Gurgeln steigt in der Kehle'); ma(MU['gurgel'], kur(hel, (0, 0), (u_, .02), (u_ + .5, .55), (T_, 1)), .60)
for d_, a_, b_, g in ((.02, .24, .32, .30), (.30, .43, .55, .34), (.62, 1.32, 1.42, .30)): ma(MU['auf'] + d_, norm(filt(st('maul_schnappen_1', a_, b_, .003, .03), 120, 7000)), g)   # Lippen loesen sich klebrig voneinander
wl_ = MU['schnapp'] + .5 - MU['auf']; ma(MU['auf'] + .15, kur(rand(sw_[int(.6*SR):int((.6 + wl_)*SR)], .2, .4), (0, .3), (.5, 1), (1.3, .45), (wl_, .15)), .13); pf = norm(filt(k('nadel_handy_pfuetze')[:int(1.2*SR)], 120, 5000)); ma(MU['auf'] + .72, pf, .22, 0, 'Mundwasser klatscht')
ma(MU['schnapp'] - .03, norm(filt(st('maul_schnappen_1', .84, 1.06, .002, .05), 80, 8000)), .55, 0, 'schnappt nach Luft'); ma(MU['schnapp'] + .02, norm(filt(lang(st('einatmen_nass_1', 1.68, 2.10, .02, .10), 1.05), 90, 6000)), .40); ma(MU['schnapp'] + .33, norm(filt(st('maul_schnappen_1', 1.56, 1.72, .002, .04), 80, 8000)), .42)
ma(MU['hier'] + .05, filt(rand(g_[int(.9*SR):int(1.75*SR)], .1, .2), 60, 1400), .30); ma(MU['bin'] + .04, filt(rand(g_[int(1.5*SR):int(2.1*SR)], .05, .15), 60, 1400), .26)
ma(MU['roechel'], norm(filt(lang(st('kehle_roecheln_1', .10, .66, .02, .12), .80), 45, 4200)), .42*ZK, 0, 'Roecheln'); bl = k('lippen_blasen_1'); ma(MU['blase'] - .42, norm(filt(bl[int(.60*SR):int(1.36*SR)], 60, 7000))*np.linspace(1, .8, int(1.36*SR) - int(.60*SR)), .52*ZK, 0, 'Blase platzt an der Lippe')
ma(MU['rassel'], norm(filt(lang(st('kehle_roecheln_1', 2.02, 2.78, .06, .10), .96), 45, 4600)), .46*ZK, 0, 'rasselndes Einatmen'); ma(MU['rassel'] + .10, norm(filt(st('einatmen_nass_1', 1.62, 2.22, .1, .12), 90, 5200)), .24*ZK)
ma(MU['ich'] + .10, filt(rand(g_[int(.4*SR):int(1.0*SR)], .1, .2), 60, 700), .14); x = norm(filt(lang(k('ausatmen_wasser_1')[int(.22*SR):int(2.3*SR)], .90), 45, 6000)); ma(MU['aus'], rand(kur(x, (0, 1), (.4, 1), (.6, 1.6), (1.5, 3.2), (2.3, 3.2)), .01, .01), .46, 0, 'falsches Ausatmen'); ma(MU['aus'] + .45, norm(filt(rand(bl[int(.62*SR):int(.88*SR)], .01, .05), 60, 5000)), .22)
hart = np.interp(np.arange(N)/SR, [MU['still'] - .006, MU['still']], [1, 0]); mund *= hart[:, None]
wd = np.ones(N); _t = np.arange(N)/SR
for a_, b_ in MU['woerter'].values(): wd = np.minimum(wd, np.interp(_t, [a_ - .10, a_, b_ - .05, b_ + .12], [1, WK, WK, 1]))
mund *= wd[:, None]   # unter den drei Woertern treten die Wassergeraeusche zurueck, sonst versteht man sie nicht
weg = np.interp(np.arange(N)/SR, [MU['schlag'] + .55, MU['stumm'] - .4, MU['stumm'], schn(a('STARR')) - .01, schn(a('STARR')) + .25], [1, .22, 0, 0, 1])   # Wind, Wasser und Musik ziehen sich zwei Sekunden lang zurueck, danach gar nichts
leg(at, a('HOLGER', .15), rand(filt(k('keuchen_frau'), 380, 4200)[int(4.55*SR):int(5.1*SR)], .02, .12), .08); leg(at, a('STARR', .1), rand(atf[int(.05*SR):int(.8*SR)], .02, .25), .15)
for t in (w('E8', 5, .5), e('E8', .25), a('BAUCH', .9)): tr(t, tro[3], .06, 'x', 0, .5, pruef=False)
# ---- Schlussbild: Wasser tropft, ihr Atem stockt, das Seil knarrt leise und strafft sich einmal; danach nur noch Schwarz
se = lambda d: a('SEIL', d); kn = norm(filt(k('diele_knarrt'), 220, 3200)); i0 = anschlag(k('diele_knarrt')); kn = kn[max(0, int((i0 - .03)*SR)):]
for t in (.35, 1.15, 1.9, 2.75, 3.3): tr(se(t), tro[int(t*10) % len(tro)], .065, 'x', -.3, .55, pruef=False)
leg(at, se(.55), rand(atf[int(1.45*SR):int(2.5*SR)], .15, .4), .055); leg(at, se(2.1), rand(atf[int(3.15*SR):int(4.3*SR)], .1, .4), .07)
leg(fx, se(1.1), norm(filt(st('stoff', .85, 1.6, .15, .3), 250, 4200)), .035); leg(fx, se(2.55), rand(kn[:int(.7*SR)], .12, .3), .035, -.2)
tr(se(3.95), rand(kn[:int(.95*SR)], .004, .4), .20, 'Seil strafft sich', -.15, .72); tr(se(3.97), norm(filt(st('stoff', 1.5, 2.0, .004, .25), 180, 3000)), .16, 'x', pruef=False); tr(se(3.96), norm(filt(st('schlag_tief', 0, 2.2, .001, 1.7), 30, 420)), .30, 'x', pruef=False); leg(at, se(4.0), rand(atf[int(.05*SR):int(.62*SR)], .01, .12), .17)
# Beide schlagen ins Wasser (Koerper, dann Wasserschwall und Welle), Spritzer prasseln herunter; danach schlaegt das Handy auf den Steg und huepft einmal nach
pl = [norm(filt(k(n_)[max(0, int((anschlag(k(n_)) - .01)*SR)):], 45, h_)) for n_, h_ in (('station4_wasser_schiesst', 3600), ('wasser_schiesst_1', 4200))]; we_ = norm(filt(st('turm_welle', .55, 3.2, .01, 1.2), 70, 2600))
for i, t in enumerate(ZT['platsch']):
    x = pl[i][:int(1.5*SR)]; leg(fx, t - .01, rand(x*np.interp(np.arange(len(x))/SR, [0, .25, .7, 1.5], [1, .8, .35, .08]), .003, .4), (.62, .50)[i], (-.2, -.1)[i]); EV.append([round(t, 3), 'Platsch']); tr(t, norm(filt(st('koerper_faellt_2', 0, .8, .002, .4), 35, 500)), (.42, .32)[i], 'x', -.15, (.75, .9)[i], pruef=False)
leg(fx, ZT['platsch'][0] - .02, we_, .30, -.15)
for j in range(16): tr(ZT['platsch'][1] + .42 + .055*j + .02*(j*7 % 3), tro[(j*5) % len(tro)], .085*(1 - .045*j), 'x', .3*(j % 3 - 1), .6 + .12*(j*3 % 5), pruef=False)
VO = float(os.environ.get('VORN', 2.6)); vorn = np.zeros((N, 2))   # muss man durch den Schrei hindurch hoeren: Handy auf Holz, Schritte
for q_, g_ in ((0, .85), (.22, .42), (.32, .18)): h_ = norm(filt(k('schaufel_holz_4')[:int(.2*SR)], 200, 6000)); l_ = norm(filt(k('klassentreffen_lampe_faellt')[int(1.435*SR):int(1.555*SR)], 700, 7500)); leg(vorn, ZT['handy'] + q_, rand(h_, .001, .08), g_*.99); leg(vorn, ZT['handy'] + q_, rand(l_, .001, .05), g_*1.41); EV.append([round(ZT['handy'] + q_, 3), 'Handy faellt auf den Steg']) if q_ == 0 else None
# Die Kommissarin rennt los: schnelle, schwere Schritte auf dem Holz, sie kommt zu spaet; danach nur ihr Atem
for t, n_, g_ in ((ZT['renn'][1] + .10, 1, .34), (ZT['renn'][1] + .34, 4, .42), (ZT['renn'][1] + .54, 2, .40), (ZT['renn'][1] + .70, 3, .46)):
    x = k(f'schritt_holz_{n_}'); i_ = max(0, anschlag(x) - .01); leg(vorn, t, rand(norm(filt(x[int(i_*SR):int((i_ + .22)*SR)], 70, 4200)), .002, .08), g_*.75, .25)
leg(at, ZT['ende'] - .55, rand(filt(k('keuchen_frau'), 380, 3600)[int(4.55*SR):int(5.1*SR)], .03, .15), .055, .2)
tr(ZT['renn'][0] - .30, norm(filt(st('stoff', .85, 1.35, .04, .2), 250, 4800)), .07, 'x', .1, pruef=False)
# ---- Musik: ein tiefer Ton, nur an vier Stellen
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)])
def flaeche(t0, t1, kurve, g): n = int((t1 - t0)*SR); x = np.take(dr, np.arange(n), mode='wrap'); z = t0 + np.arange(n)/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), .3, .05), g)
flaeche(.2, schn(a('K0')), [(.2, 0), (2.5, .8), (a('K0', -.8), 1), (a('K0', -.2), 0)], .012)
flaeche(w('E2', 6), schn(a('STEG')), [(w('E2', 6), 0), (a('E3'), .6), (ZT['aus'], 1), (a('STEG', -.2), .4)], .013)
flaeche(a('E5'), li, [(a('E5'), 0), (w('E5', 7), .8), (li, 1.5)], .015); flaeche(a('K2'), e('D3', -.35), [(a('K2'), 0), (a('D2'), .5), (a('D3'), 1.1), (e('D3', -.35), 0)], .012)
flaeche(a('BAND', .1), a('SEIL', 3.9), [(a('BAND', .1), 0), (a('E6'), .8), (a('VIBR'), .5), (a('LAMPE'), 1.4), (a('HOLGER', 1.4), 1.2), (a('STARR'), 1.3), (a('E8', 2), .9), (a('BAUCH', .9), 1.1), (a('SEIL', .3), .45), (a('SEIL', 2.4), .9), (a('SEIL', 3.55), 1.35), (a('SEIL', 3.8), 0)], .016)
# ---- Spannung aus Angst: Brummen ueber den ganzen Film, Herz wird schneller, schiefe Geigen steigen bis kurz vor den Schlag. Keine Trommeln.
from schreckton import schlag, stille as ruhe
_falt = np.convolve; np.convolve = lambda x, y, mode='full': np.clip(fftconvolve(x, y, mode), 0, None) if len(y) > 2000 and np.min(y) >= 0 else _falt(x, y, mode)   # gleiche Rechnung, nur schnell
TS = [li + .03, schn(a('HOLGER', 1.45)) + .02, se(3.95)]; VOR = [1.45, 1.45, 1.5]   # Licht an, Holgers Gesicht, Seil strafft sich
def spur(z, x, t0, t1, kurve, g, ein=.6, aus=.12): n = min(len(x), int((t1 - t0)*SR)); q = t0 + np.arange(n)/SR; leg(z, t0, rand(x[:n]*np.interp(q, *zip(*kurve)), ein, aus), g)
def lauter(x): h = np.sqrt(np.clip(fftconvolve(x**2, np.ones(SR//2)/(SR//2), 'same'), 0, None)); return x/h.max()
tp = [lauter(filt(k(f'spannung_teppich_{i}')[int(2.5*SR):int(c*SR)], 45, 3800)) for i, c in ((1, 17), (2, 25))]
def teppich(t0, t1, kurve, g):   # weich ueberblendet, abwechselnd aus zwei Aufnahmen und mit anderer Tonhoehe
    t, i = t0, 0
    while t < t1 - .5:
        x = tp[i % 2]; f = (1, .94, 1.05, .9)[i % 4]; x = np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x); n = min(len(x), int((t1 - t)*SR)); q = t + np.arange(n)/SR; leg(mus, t, rand(x[:n]*np.interp(q, *zip(*kurve)), 2.2 if i else .8, 2.2 if t + n/SR < t1 - .1 else .1), g); ende = n < len(x); t += n/SR - 2.2; i += 1
        if ende: break
teppich(.5, TS[0] - VOR[0], [(.5, .25), (15, .45), (30, .7), (a('E5'), .8), (TS[0] - VOR[0], 1.5)], .021)
teppich(TS[0] + 1.2, e('D3', -.2), [(TS[0] + 1.2, .4), (a('D2'), .7), (e('D3', -.2), 1.1)], .020); teppich(a('BAND', .3), TS[1] - VOR[1], [(a('BAND', .3), .4), (a('E7'), .9), (TS[1] - VOR[1], 1.6)], .021); teppich(TS[1] + 1.4, TS[2] - VOR[2], [(TS[1] + 1.4, .5), (a('E8'), .7), (a('SEIL'), 1.1), (TS[2] - VOR[2], 1.9)], .022)
# Herz (27.12.): nur die beiden Aufnahmen, die man auf dem Handy hoert. Jeder Schlag wird einzeln gesetzt, das Tempo zieht an und reisst dann ab. Eigene Spur, damit Stimmen und Musik es nicht verschlucken
from scipy.signal import find_peaks
hrz = np.zeros((N, 2)); HERZ = []; HP = np.zeros(N); HG_ = float(os.environ.get('HERZ', .34)); MD = float(os.environ.get('MD', .45))
def schlaege(n, paar):   # schneidet die Doppelschlaege der Aufnahme auseinander
    x = k(n); q = SR//100; L = 10*np.log10((filt(x, 250, 9000)[:len(x)//q*q].reshape(-1, q)**2).mean(1) + 1e-9); p = find_peaks(L, height=L.max() - 14, distance=8)[0]*.01; r = []
    for u, v in zip(p[:-1], p[1:]):
        if v - u < paar and u > .1 and v + .25 < len(x)/SR: y = filt(rand(x[int((u - .07)*SR):int((v + .16)*SR)], .02, .07), 40, 12000); r.append((y/np.sqrt((filt(y, 250, 9000)**2).mean())*.12, v - u))
    return r
HS = [schlaege('herzschlag_handy', .30), schlaege('herzrasen_handy', .20)]
def herz(t0, t1, p0, p1, g0, g1, schnell=.62):   # Pause zwischen den Schlaegen von p0 auf p1 Sekunden, Lautstaerke von g0 auf g1
    zt = []; t = t0
    while True:
        r = (t - t0)/(t1 - t0); pz = p0 + (p1 - p0)*r**1.3
        if t + .33 > t1: break
        zt.append((t, pz, r)); t += pz
    for i, (t, pz, r) in enumerate(zt):
        A_ = HS[int(pz < schnell)]; y, d_ = A_[(i*5 + 2) % len(A_)]; leg(hrz, t - .07, y, HG_*(g0 + (g1 - g0)*r)); HERZ.append([round(t, 3), round(t + d_, 3), t1])
    HP[:] = np.maximum(HP, np.interp(np.arange(N)/SR, [t0 - .6, t0 + 1.2, t1 - .02, t1 + .1], [0, 1, 1, 0]))
herz(27.35, schn(a('STEG')) - .15, .62, .44, .75, 1.05)                     # Auto, Rueckspiegel
herz(TS[0] - VOR[0] - 11.0, TS[0] - VOR[0], .86, .45, .55, 1.15)            # Steg bis zur Taschenlampe
herz(e('D3', -8.6), e('D3', -.1), .70, .47, .60, 1.0)                       # Verhoer, bis sie sich verraet
herz(a('E6', -.6), TS[1] - VOR[1], .80, .40, .60, 1.25)                     # Handy, Null Meter, Drehen Sie sich nicht um
herz(TS[2] - VOR[2] - 6.0, TS[2] - VOR[2], .60, .39, .75, 1.2)              # Seil
json.dump(HERZ, open(B + '/herz.json', 'w'))
for i, T, v, d_, g in ((0, TS[0], VOR[0], 5.5, .055), (1, TS[1], VOR[1], 6.5, .055), (0, TS[2], VOR[2], 5.0, .075)):
    x = k(f'geigen_steigen_{i+1}'); m = int((7.9 if i == 0 else 9.2)*SR); x = lauter(filt(x[m - int(d_*SR):m], 160, 5200)); leg(mus, T - v - d_, rand(x, .8, .03), g)
# ---- Schreckmomente: jeweils mindestens vier Klaenge genau auf dem Bild, davor fast still
sch = np.zeros((N, 2)); SQ = np.arange(N)/SR
def schreck(t, namen, laut, kraft, huelle):
    z = np.zeros((N, 2)); schlag(z, t, [k(n) for n in namen], laut); z *= kraft*np.interp(SQ, [t + q for q, _ in huelle], [q for _, q in huelle])[:, None]; sch[:] += z; EV.append([round(t, 3), 'Schreck'])
schreck(TS[0], ['schreck_schlag_1', 'geigen_reissen_1', 'knochen_brechen_1', 'schrei_verzerrt_2'], [.9, 1.2, 1.1, 1.2], 1.15, [(0, 1), (.55, 1), (1.15, .10), (1.6, 0)])
schreck(TS[1], ['schreck_schlag_2', 'schrei_verzerrt_1', 'geigen_reissen_2', 'knochen_brechen_2'], [.7, 1.2, 1.1, 1.1], float(os.environ.get('ZW', 1.02)), [(0, 1), (.9, 1), (1.65, .12), (2.4, 0)])
schreck(TS[2], ['schreck_schlag_1', 'schrei_verzerrt_2', 'schrei_verzerrt_1', 'geigen_reissen_1', 'geigen_reissen_2', 'knochen_brechen_1'], [1, 1.2, 1.1, 1.2, 1.1, 1.2], float(os.environ.get('LETZT', 1.4)), [(0, 1), (.42, 1), (.60, .50), (1.15, .30), (1.5, .16), (3.0, 0)])
for t, v in zip(TS, VOR):
    ruhe(mus, t, v, .06); ruhe(fx, t, v, .15, .22)
for z in (mus, fx): z *= np.interp(SQ, [ZT['ende'] - .02, ZT['ende'] + .05], [1, .9])[:, None]
leg(at, TS[1] - 1.0, rand(atf[int(3.15*SR):int(3.95*SR)], .1, .2), .055)
mus *= (1 - (1 - np.where(SQ > a('E8'), MD*.6, MD))*HP)[:, None]; fx *= (1 - .3*HP)[:, None]   # Musik macht dem Herzen Platz
for z in (fx, at, mus, hrz): z *= weg[:, None]
sch *= np.where((np.arange(N)/SR > MU['stumm']) & (np.arange(N)/SR < MU['still'] + .5), 0, 1)[:, None]
# ---- Stille: gar nichts
i0, i1 = int(stille[0]*SR), int(stille[1]*SR); o = int(.08*SR); g = np.ones(N); g[i0:i1] = 0; g[i0 - o:i0] = np.linspace(1, 0, o); g[i1:i1 + o] = np.linspace(0, 1, o)
for z in (fx, at, mus, sch, hrz): z *= g[:, None]
EV = [q for q in EV if not stille[0] < q[0] < stille[1]]
# ---- Stimmen
sp = np.zeros((N, 2)); lin = lambda t: np.interp(np.arange(N)/SR, [t - .02, t + .02], [0, 1]); drin = 1 - lin(m1)
for n_, gn, pan in (('erz', 1., 0), ('du', 1.05, -.05), ('kommissarin', 1.05, .05), ('holger', 1.12, 0)):
    x = sf.read(f'{B}/spur_{n_}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75 if n_ != 'holger' else 50)
    if n_ in ('du', 'kommissarin'): y = hall(x, .32, 3000, .10)[:N]; x = y*drin + hall(x, .7, 1800, .035)[:N]*(1 - drin)
    if n_ == 'erz': x = hall(x, .24, 3600, .05)[:N]
    if n_ == 'holger': x = 1.33*(x + float(os.environ.get('SK', 1.8))*filt(x, 1400, 3200))   # 2,5 dB lauter und mehr Klarheit, bleibt tief und nass
    if n_ == 'holger': nah = np.interp(np.arange(N)/SR, [MU['ich'] - .05, MU['ich'] - .04], [0, 1]); x = hall(x*(1 - nah), HK_, 1800, .09)[:N]*(1 - nah)*.92 + x*nah*1.12 + filt(x*nah, 45, 170)*.35   # das letzte Wort trocken und ganz nah
    x = x*(g if n_ != 'du' else np.maximum(g, np.interp(np.arange(N)/SR, [e('D3', .1), e('D3', .3)], [1, 0])*(np.arange(N)/SR < e('D3', .4)) )); sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*gn
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .5*np.clip(h/.05, 0, 1)
HG = fx*(.5 + .5*duck[:, None]) + at*duck[:, None] + mus*np.clip(1.62*duck - .62, .17, 1)[:, None] + hrz*(.35 + .65*duck[:, None]); m = sp*.92 + HG + mund
# In der langen Pause bleibt das Ufer ganz leise hoerbar: kleine Wellen und ein paar Tropfen, kein Loch im Ton
uf = np.zeros((N, 2)); wv = norm(filt(k('turm_welle'), 110, 1500)); n_ = int((stille[1] - stille[0] + .5)*SR); x = np.take(wv[int(.3*SR):int(min(len(wv)/SR, 5.0)*SR)], np.arange(n_), mode='wrap'); h_ = np.sqrt(np.clip(fftconvolve(x**2, np.hanning(SR//3)/np.hanning(SR//3).sum(), 'same'), 1e-9, None)); x = x/(h_ + .02*h_.max()); leg(uf, stille[0] - .15, rand(x/np.sqrt((x**2).mean())*.0065, .25, .45), 1.0, -.1)
for q_, j in ((.55, 2), (1.35, 5)): leg(uf, stille[0] + q_, tro[j], .012, .25)
m += uf; sch *= (1 - .88*np.exp(-((np.arange(N)/SR - ZT['handy'] - .04)/.07)**4))[:, None]; from schreckton import moment as _mo; sch += vorn*VO*10**(_mo(sch).max()/20)   # der Schrei macht dem Aufschlag des Handys kurz Platz
# laute Spitzen der Stimmen sanft auf eine Hoehe bringen (Fenster 200 ms, vorausschauend), damit der Schreck darueber wirklich heraussticht
from schreckton import moment; ML = moment(m); mi = ML[ML > ML.max() - 25]; grenze = 10*np.log10((10**(mi/10)).mean()) + float(os.environ.get('GR', .1)); gr = -np.clip(ML - grenze, 0, 9)*.95; gr = np.convolve(np.minimum.reduce([np.roll(gr, q) for q in range(-6, 7)]), np.hanning(13)/np.hanning(13).sum(), 'same'); m = m*10**(np.interp(np.arange(N)/SR, np.arange(len(gr))*.01, gr)/20)[:, None]; print('Spitzen gesenkt um hoechstens %.1f dB' % -gr.min()); assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); print('Schrecks', ' '.join(f'{q:.2f}' for q in TS)); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); jj = np.arange(N)/SR
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db(HG[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Stille', [round(q, 2) for q in stille], f'{db(m[int((stille[0]+.3)*SR):int(stille[1]*SR)]):.0f} dB'); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
