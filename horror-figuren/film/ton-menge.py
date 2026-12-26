"""Ton fuer "Menge: null": Stimmen, dazu nur echte Aufnahmen aus klaenge/ und klaenge-nutzer/ im privaten Repo (nichts wird erzeugt, nur geschnitten, gefiltert, gestimmt).
KL=/pfad/klaenge python3 film/ton-menge.py <build>  ->  roh.wav, fx.wav, ereignisse.json   (vorher: node film/me-zeiten.js <build>, FILM=menge node film/laufpruefe.js <build>)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import Schritte, lade, filt, treffer, anschlag, SR
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); KN = KL + '-nutzer'; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); SC = ZT['s'] + [P['dauer']]; D = P['dauer']; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t))
_k = {}
def k(n):
    if n not in _k: x = lade(f'{KN}/{n}.mp3' if os.path.exists(f'{KN}/{n}.mp3') else f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., tempo=1., pruef=True): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
# ---- Schritte: Lagerhalle, Beton; von oben fern
SCH = Schritte(KL); SL = json.load(open(B + '/schritte.json')); fern = lambda t, wer: .42 if a('E1', -.2) < t < schn(w('E1', 6)) else .72 if t < e('E1') else .62
lauf = np.zeros((N, 2)); EV += SCH.setze(lauf, SL, 'stein', .050, naehe=fern); fx += np.stack([hall(lauf[:, c], .55, 2600, .22)[:N] for c in (0, 1)], 1)
# ---- Ratte huscht: einzelne kurze Kratzer
kr = filt(k('kratzen_1'), 500, 5200)
for i in range(9): treffer(fx, .10 + i*.095, norm(rand(kr[int((.6 + i*.41)*SR):int((.6 + i*.41 + .045)*SR)], .003, .03)), .035 + .004*i, -.05*i, 1.25)
# ---- Zaehler: kurzer Ton der Anlage. Null = tiefer, Eins = hoeher
pi = lambda n, t0, t1: norm(filt(st(n, t0, t1, .004, .05), 250, 4200)); T0, T1 = pi('schwesternruf_1', .10, .24), pi('schwesternruf_2', .52, .68)
for t in (1.02, a('S1', -.34), a('S3', -.34)): tr(t, T0, .085, 'Zaehler', pruef=t < 2)
for t in (a('S2', -.30), a('BLINKT', .06), a('BLINKT', .36)): tr(t, T1, .10, 'Zaehler', pruef=False)
# ---- Der mittlere Deckel hebt sich einen Finger breit und sinkt zurueck
leg(fx, 1.80, norm(filt(st('stoff', .5, 1.1, .12, .25), 500, 5200)), .045, .05); leg(fx, 3.28, norm(filt(rand(k('klappe_auf_1')[int(2.75*SR):int(3.05*SR)], .006, .2), 110, 2400)), .06, .05)
# ---- Finger auf der Brust
for t in ZT['tipp']: tr(t, norm(filt(st('koerper_faellt_4', 0, .12, .002, .08), 70, 900)), .12, 'tippt sich auf die Brust')
leg(fx, a('GESTE', .40), norm(filt(st('stoff', .85, 1.35, .08, .2), 300, 5000)), .05, -.1)
# ---- Sensoren gehen an: Schalterklacken, weit weg
for i, d in enumerate((.55, .95, 1.4, 1.8)): leg(fx, a('E1', d), hall(norm(filt(st('lichtschalter_4', 0, .16, .001, .08), 200, 2600)), .8, 2000, .35), .05 - .006*i, (-.5, .4, -.3, .6)[i])
# ---- Marek: Funk geht auf
for z in ('M0', 'M1', 'M2', 'M3', 'M4'): leg(fx, a(z, -.10), norm(filt(st('taste_rekorder_1', 0, .10, .001, .05), 400, 3200)), .05, .2)
# ---- Karton raschelt
pap = filt(k('papier'), 200, 6000)
for i, t in enumerate(ZT['karton']): tr(t, norm(rand(pap[int(3.02*SR):int(3.28*SR)], .004, .12)), (.15, .11)[i], 'Karton ruckt', .3, (.80, .92)[i]); leg(fx, t + .03, norm(filt(st('stoff', .5 + i*.6, 1.0 + i*.6, .05, .2), 250, 4200)), .07, .3)
leg(fx, schn(a('D1')) - 1.6, norm(rand(kr[int(2*SR):int(2.5*SR)], .05, .2)), .025, .2)
# ---- Ausatmen
atm = filt(k('atem_mann'), 200, 3600); L_ = len(atm)/SR
leg(at, a('ATEM', .10), rand(atm[int(min(1.6, L_ - 1.4)*SR):int(min(3.0, L_)*SR)], .08, .4), .11); leg(fx, schn(a('HANDGELENK')) + .12, norm(filt(st('stoff', 1.0, 1.7, .1, .3), 250, 4800)), .06); leg(fx, a('M2', .30), norm(filt(st('stoff', .2, .8, .1, .2), 250, 4200)), .045)
# ---- Griff: Haende legen sich auf die Stange, Wagen klirrt leise
g0, g1 = ZT['greif']; tr(g0, norm(filt(st('koerper_faellt_4', 0, .16, .002, .1), 80, 1400)), .15, 'Haende am Griff'); leg(fx, g1, hall(norm(filt(st('geschirr_tablett_1', 2.55, 2.95, .004, .2), 200, 4200)), .25, 3000, .15), .045, .15)
# ---- STILL: zwei Sekunden gar nichts. Danach atmet etwas im Karton
tief = lambda x, q: np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
hol = norm(filt(tief(atm[:int(min(L_, 4)*SR)], .55), 60, 1100)); leg(at, e('E5', -.1), rand(hol[:int(1.6*SR)], .2, .5), .10); leg(at, a('E7', .15), rand(hol[int(1.2*SR):int(4.2*SR)], .4, .6), .10)
nass = [norm(filt(rand(k(n)[int(max(0, anschlag(k(n)) - .01)*SR):int((anschlag(k(n)) + .20)*SR)], .003, .1), 160, 4200)) for n in ('wassertropfen_1', 'wassertropfen_2')]
schmatz = lambda t, g, pan=0.: [treffer(fx, t + d, nass[i % 2], g*q, pan, te) for i, (d, q, te) in enumerate(((0, .7, .55), (.13, 1, .48), (.30, .6, .62)))]
for t in (a('E7', .35), a('E7', 1.7), a('E7', 2.7)): schmatz(t, .10)
knist = lambda t, d, g, ab, pan=0.: leg(fx, t, norm(filt(rand(tief(k('stoff')[int(ab*SR):int((ab + d*.8)*SR)], .8), .03, .15), 700, 7000)), g, pan)
# ---- Deckel von links nach rechts
F = ZT['falt']; kl = [norm(filt(rand(k(n)[int(t0*SR):int((t0 + .42)*SR)], .006, .2), 110, 4200)) for n, t0 in (('klappe_auf_1', 2.75), ('station4_tuerklappe', 3.45))]
leg(fx, a('FALTEN', .12), norm(filt(st('reissverschluss_4', .1, .7, .05, .2), 200, 3000)), .06)
for i, t in enumerate(F['TDE']): tr(t + .04, kl[i % 2], .20 + .02*i, 'Deckel', -.6 + .3*i, .92 + .04*i); leg(fx, t, norm(rand(pap[int(3.02*SR):int(3.28*SR)], .004, .12)), .10, -.6 + .3*i)
# ---- Knick fuer Knick
kn = [norm(filt(rand(k('papier')[int(3.02*SR):int(3.28*SR)], .003, .14), 120, 5200)), norm(filt(st('turm_eisen_knarrt', .95, 1.35, .01, .15), 90, 1500))]
for i, t in enumerate(F['TK']): tr(t + .05, kn[0], .34, 'Knick', (-.2, .2, -.1, .1)[i], .66 + .05*i); leg(fx, t + .02, kn[1], .16, 0); knist(t, .75, .15, .3 + .45*i); schmatz(t + .22, .20, (-.3, .3, -.2, .2)[i])
for d, p in ((.45, .5), (.62, -.5), (1.25, .4), (1.50, -.4), (1.8, .5)): treffer(fx, F['TK'][1] + d, kn[0], .13, p, .95)
knist(F['TG'] - .55, .8, .14, 1.9); schmatz(F['TG'] - .30, .18)
tr(F['TG'] + .06, norm(filt(k('schreck')[int(.05*SR):], 45, 7000)), .40, 'Gesicht klappt auf'); leg(fx, F['TG'] + .05, norm(filt(k('schlag_tief')[:int(1.6*SR)]*np.linspace(1, 0, int(1.6*SR))**1.5, 30, 700)), .28); schmatz(F['TG'] + .25, .24); schmatz(F['TG'] + .75, .16, .2); knist(F['TG'] + 1.0, 1.2, .08, .4)
leg(at, F['TG'] + 1.1, rand(hol[:int(1.7*SR)], .15, .1), .20)
# ---- Licht aus, Kopfhoerer faellt
tr(F['TAUS'], norm(filt(st('lichtschalter_4', 0, .2, .001, .1), 100, 6000)), .22, 'Licht aus'); leg(fx, F['TAUS'] + .02, hall(norm(filt(st('klassentreffen_lampe_faellt', 1.36, 1.8, .004, .25), 180, 3600)), .5, 2400, .2), .16)
nr = k('neonroehre'); leg(fx, ZT['an'], norm(rand(nr[int(.55*SR):int(.76*SR)], .004, .02)), .06)
# ---- Musik: ein tiefer Ton; reisst vor der Stille ab, steigt mit dem Aufklappen
dr = rms(filt(k('drone_dunkel'), 34, 420)[2*SR:27*SR]); tiefm = rms(filt(k('The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe')[int(20*SR):int(60*SR)], 34, 900)); sts = filt(k('spannung_steigt'), 60, 5000)
def flaeche(x, t0, t1, kurve, g): n = int((t1 - t0)*SR); x = np.take(x, np.arange(n), mode='wrap'); z = t0 + np.arange(n)/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), .3, .02), g)
flaeche(dr, 0, a('E1'), [(0, .8), (5, .6), (a('E1'), 0)], .013)
flaeche(dr, a('S2'), e('M3', -.2), [(a('S2'), 0), (a('S2', 1.5), 1), (e('E3'), 1.1), (e('D2'), .9), (a('ATEM'), .3), (a('S3'), .2), (a('D3'), .8), (e('M3', -1), 1.1), (e('M3', -.2), 0)], .010)
flaeche(tiefm, a('E5', 1.0), F['TAUS'], [(a('E5', 1.0), 0), (e('E5'), .35), (e('E6'), .5), (e('E7'), .6), (F['TK'][0], 1.6), (F['TG'], 3.0), (F['TAUS'], 3.9)], .013)
n = min(len(sts), int((F['TG'] - a('FALTEN'))*SR)); leg(mus, F['TG'] - n/SR, rand(sts[-n:], .6, .03), .09)
flaeche(dr, e('M4'), D, [(e('M4'), 0), (D - 1, 1), (D, .8)], .015)
# ---- Stimmen: Zaehler und Marek kommen aus dem Kopfhoerer
sp = np.zeros((N, 2)); tel = lambda x, lo=260, hi=3800: filt(filt(filt(filt(x, lo), lo), None, hi), None, hi)*1.4
for nme, g, pan in (('erz', 1., 0), ('stimme', 1.0, .06), ('du', 1.12, -.04), ('marek', 1.0, .10)):
    x = sf.read(f'{B}/spur_{nme}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75)
    if nme == 'erz': x = hall(x, .24, 3600, .05)[:N]
    elif nme == 'stimme': x = hall(.35*x + .65*tel(x, 200, 5200), .30, 3400, .10)[:N]
    elif nme == 'marek': i = int(a('M4', -.3)*SR); y = tel(x)*.95 + .12*x; y[i:] = (hall(tel(x, 420, 2900), .45, 2200, .22)[:N]*.80)[i:]; x = y
    else: x = hall(x, .35, 3000, .07)[:N]
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*g
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .5*np.clip(h/.05, 0, 1)
# zwei Sekunden Stille: wirklich nichts
ruhe = np.ones(N); i0, i1 = int(a('STILL', .02)*SR), int(e('STILL')*SR); ruhe[i0:i1] = 0; ruhe[i0 - 4800:i0] = np.linspace(1, 0, 4800); ruhe = ruhe[:, None]
HG = (fx*(.5 + .5*duck[:, None]) + at*duck[:, None] + mus*(.4 + .6*duck[:, None]))*ruhe; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump(sorted(EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db(HG[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w')))
print('Effekte ohne Stimme dB:', ' '.join(f"{q}:{db(HG[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if not z.get('w')))
