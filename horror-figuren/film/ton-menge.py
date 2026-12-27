"""Ton fuer "Menge: null": Stimmen, dazu nur echte Aufnahmen aus klaenge/ und klaenge-nutzer/ im privaten Repo (nichts wird erzeugt, nur geschnitten, gefiltert, gestimmt).
KG = Ordner mit zentrale/sounds aus der gemeinsamen Sammlung (privates Repo, Zweig claude/bold-cerf-z1u105)
KL=/pfad/klaenge KG=/pfad/sounds python3 film/ton-menge.py <build>  ->  roh.wav (alles ohne Schreck), schreck.wav, fx.wav, ereignisse.json, schreckzeiten.txt; danach film/schreckton.py misch   (vorher: node film/me-zeiten.js <build>, FILM=menge node film/laufpruefe.js <build>)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import Schritte, lade, filt, treffer, anschlag, SR
from schreckton import schlag, stille
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); KN = KL + '-nutzer'; KG = os.environ['KG']; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); SC = ZT['s'] + [P['dauer']]; D = P['dauer']; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t))
_k = {}
def k(n):
    if n not in _k: x = lade(f'{KG}/{n}.mp3' if os.path.exists(f'{KG}/{n}.mp3') else f'{KN}/{n}.mp3' if os.path.exists(f'{KN}/{n}.mp3') else f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); sch = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., tempo=1., pruef=True): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
# ---- Schritte: Lagerhalle, Beton; von oben fern
SCH = Schritte(KL); SL = [q for q in json.load(open(B + '/schritte.json')) if q[0] < json.load(open(B + '/zeiten.json'))['falt']['TAUS']]   # danach wird er geschleift, keine Schritte
fern = lambda t, wer: .42 if a('E1', -.2) < t < schn(w('E1', 6)) else .72 if t < e('E1') else .62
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
for i, t in enumerate(F['TK']): tr(t + .05, kn[0], .34, 'Knick', (-.2, .2, -.1, .1)[i], .66 + .05*i, pruef=i != 2); leg(fx, t + .02, kn[1], .16, 0); knist(t, .75, .15, .3 + .45*i); schmatz(t + .22, .20, (-.3, .3, -.2, .2)[i])
for d, p in ((.45, .5), (.62, -.5), (1.25, .4), (1.50, -.4), (1.8, .5)): treffer(fx, F['TK'][1] + d, kn[0], .13, p, .95)
knist(F['TG'] - .55, .8, .14, 1.9); schmatz(F['TG'] - .30, .18)
schmatz(F['TG'] + .25, .24); schmatz(F['TG'] + .75, .16, .2); knist(F['TG'] + 1.0, 1.2, .08, .4)
leg(at, F['TG'] + 1.1, rand(hol[:int(1.7*SR)], .15, .1), .20)
# ---- Lampe: am Wagen aushaken, in der Hand; spaeter wieder einhaengen
klick = norm(filt(st('taste_rekorder_1', 0, .12, .001, .06), 300, 5200)); bl = lambda g_, t: leg(fx, t, hall(norm(filt(st('geschirr_tablett_1', 2.55, 2.85, .003, .18), 260, 4600)), .2, 3000, .12), g_, .2)
tr(ZT['lampe'][0], klick, .20, 'Lampe vom Wagen'); bl(.035, ZT['lampe'][0] + .02); tr(ZT['lampe'][1], klick, .24, 'Lampe eingehaengt'); bl(.045, ZT['lampe'][1] + .02)
# ---- Hauch im Nacken
leg(at, ZT['hauch'], norm(filt(rand(atm[int(min(1.6, L_ - 1.4)*SR):int(min(2.9, L_)*SR)], .25, .5), 300, 5200)), .19, .15); leg(at, ZT['hauch'] + .05, rand(hol[:int(1.3*SR)], .25, .5), .16)
# ---- Er stoesst den Wagen weg: Schlag gegen die Stange, Rollen klappern aus
tr(ZT['schub'], norm(filt(st('koerper_faellt_4', 0, .2, .002, .12), 70, 1600)), .24, 'stoesst den Wagen weg'); leg(fx, ZT['schub'] + .01, hall(norm(filt(rand(k('geschirr_tablett_1')[int(2.50*SR):int(3.10*SR)], .003, .4), 180, 5200)), .35, 3200, .2), .15, .35)
# ---- Die Finger packen zu, dann reisst es ihn nach hinten
g0_, g1_ = ZT['griff']
for i in range(4): treffer(fx, g0_ - .03 + i*.022, kn[0], .12, (-.4, .4, -.25, .25)[i], 1.2 + .06*i)
tr(g0_ + .04, norm(filt(st('koerper_faellt_4', 0, .16, .002, .1), 90, 2400)), .38, 'packt zu'); leg(fx, g1_, norm(filt(st('stoff', .5, 1.0, .01, .2), 260, 6500)), .30); leg(fx, g1_ + .01, norm(filt(rand(k('sog_schnitt_1')[int(max(0, anschlag(k('sog_schnitt_1')) - .02)*SR):][:int(.4*SR)], .01, .25), 80, 5000)), .16)
# ---- Licht kippt auf Rot, Kopfhoerer schlaegt auf und springt noch zweimal
tr(ZT['rot'], norm(filt(st('lichtschalter_4', 0, .2, .001, .1), 100, 6000)), .20, 'Licht kippt auf Rot'); lf = norm(filt(st('klassentreffen_lampe_faellt', 1.36, 1.8, .002, .25), 180, 4200)); h0, h1 = ZT['hoerer']
for t, g_ in ((h0, .40), (h1, .16), (h1 + .17, .08)): tr(t, hall(lf, .5, 2600, .2), g_, 'Kopfhoerer am Boden', pruef=t == h0)
# ---- In Rucken ueber den Beton gezogen: Stoff, Schuhgummi
sl = filt(k('schritt_schleifend_1'), 120, 5200); sl = norm(sl[int(max(0, anschlag(sl) - .03)*SR):]); qu = filt(k('schuhe_quietschen_1'), 500, 5200); qu = norm(qu[int(max(0, anschlag(qu) - .02)*SR):])
for i, t in enumerate(ZT['schleif']): leg(fx, t, hall(rand(sl[:int(.34*SR)], .02, .16), .4, 2600, .15), .36 - .04*i); leg(fx, t + .02, norm(filt(st('stoff', .5 + .3*i, .85 + .3*i, .03, .15), 200, 4200)), .13 - .02*i); leg(fx, t + .03, hall(rand(qu[:int(.20*SR)], .01, .10), .4, 3000, .2), .09 - .015*i, -.1)
nr = k('neonroehre'); leg(fx, ZT['an'], norm(rand(nr[int(.55*SR):int(.76*SR)], .004, .02)), .06)
# ---- Musik: ein tiefer Ton; reisst vor der Stille ab, steigt mit dem Aufklappen
dr = rms(filt(k('drone_dunkel'), 34, 420)[2*SR:27*SR]); tiefm = rms(filt(k('The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe')[int(20*SR):int(60*SR)], 34, 900)); sts = filt(k('spannung_steigt'), 60, 5000)
def flaeche(x, t0, t1, kurve, g): n = int((t1 - t0)*SR); x = np.take(x, np.arange(n), mode='wrap'); z = t0 + np.arange(n)/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), .3, .02), g)
tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 7000)) for i in (1, 2)]; gs = [rms(filt(k(f'geigen_steigen_{i}'), 90, 7000)) for i in (1, 2)]; hz = [norm(filt(k(f'herz_schneller_{i}'), 30, 1600)) for i in (1, 2)]
# Spannung ueber den ganzen Film: Teppich weich ueberblendet, unter den Stimmen leise, in den Pausen vorn
T1_ = a('FUND', .51)
flaeche(tp[0], 0, 34, [(0, .7), (3, 1), (16, 1), (27, 1.05), (30, 1.4), (34, 0)], .030)
flaeche(tp[1], 33.0, 62, [(33.6, 0), (36, .9), (44, 1.25), (47, 1), (58, 1), (62, 0)], .028)
flaeche(tp[0], 59, a('STILL'), [(59, 0), (62, 1.1), (a('STILL', -.3), 1.7), (a('STILL'), 1.6)], .030)
flaeche(tp[1], a('E5', .2), F['TK'][2], [(a('E5', .2), 0), (74, .9), (F['TK'][2], 1.7)], .030); flaeche(tp[0], F['TK'][2] + .4, F['TG'], [(F['TK'][2] + .4, .3), (F['TG'], 1.6)], .034)
flaeche(tp[1], F['TG'] + .8, D - .9, [(F['TG'] + .8, .2), (F['TAUS'], 1.3), (e('M4'), 1), (D - 2.2, 1.9), (D - .9, 1.9)], .032)
def steig(x, bis, d, g): n = int(d*SR); leg(mus, bis - d, rand(x[-n:]*np.linspace(.15, 1, n)**1.3, .5, .03), g)
steig(gs[0], T1_ - .85, 5.5, .034); steig(gs[1], a('STILL'), 7, .034); steig(gs[0], F['TK'][2] - .7, 9, .045); steig(gs[1], D - 2.1, 3.4, .05)
def herz(x, t0, t1, g): flaeche(x, t0, t1, [(t0, 0), (t0 + 1.5, .6), (t1, 1)], g)
herz(hz[0], a('E2', -.6), T1_ - .9, .13); herz(hz[1], a('M3', .5), a('STILL'), .13); herz(hz[0], a('E7', -1), F['TK'][2] - .8, .16); herz(hz[1], a('M4', -.2), D - 2.1, .15)
flaeche(dr, 0, a('E1'), [(0, .8), (5, .6), (a('E1'), 0)], .013)
flaeche(dr, a('S2'), e('M3', -.2), [(a('S2'), 0), (a('S2', 1.5), 1), (e('E3'), 1.1), (e('D2'), .9), (a('ATEM'), .3), (a('S3'), .2), (a('D3'), .8), (e('M3', -1), 1.1), (e('M3', -.2), 0)], .010)
flaeche(tiefm, a('E5', 1.0), F['TAUS'], [(a('E5', 1.0), 0), (e('E5'), .35), (e('E6'), .5), (e('E7'), .6), (F['TK'][0], 1.6), (F['TG'], 3.0), (F['TAUS'], 3.9)], .013)
n = min(len(sts), int((F['TG'] - a('FALTEN'))*SR)); leg(mus, F['TG'] - n/SR, rand(sts[-n:], .6, .03), .09)
flaeche(dr, e('M4'), D, [(e('M4'), 0), (D - 1, 1), (D, .8)], .015)
# ---- Schreckmomente: davor fast still, mehrere Klaenge genau auf dem Bild, der Schluss ist der staerkste
T1_, T2_, T3_, T4_ = a('FUND', .51), F['TK'][2] + .09, F['TG'] + .13, D - .92 + .04; kurz = lambda x, d, aus=.3: rand(x[max(0, int((anschlag(x) - .012)*SR)):][:int(d*SR)], .0005, min(aus, d*.8)); HS = lambda n, lo=None, hi=None: filt(k(n), lo, hi) if lo or hi else k(n)
quiek = norm(filt(k('kratzen_1')[int(2*SR):int(2.6*SR)], 900, 9000)); ton = lambda n, d, aus=.3, **q: kurz(HS(n, **q), d, aus)
schlag(sch, T1_, [ton('schreck_schlag_2', .55, .35), ton('geigen_reissen_2', .50, .25), ton('knochen_brechen_2', .4), kurz(quiek, .4)], [x*2.4 for x in (.7, 1.3, 1.2, .9)])
schlag(sch, T2_, [ton('schreck_schlag_1', 1.6, 1.2), ton('knochen_brechen_1', 1.4, .8), ton('geigen_reissen_1', 1.2, .8), kurz(norm(kn[1]), .4)], [x*2.1 for x in (.8, 1.4, 1.3, .7)])
schlag(sch, T3_, [ton('schreck_schlag_2', 2.6, 1.8), ton('schrei_verzerrt_1', 2.4, 1.2), ton('geigen_reissen_2', 2.0, 1.2), ton('knochen_brechen_2', 1.2), kurz(norm(tief(k('monster-zombie_angriff'), .8)), 2.2, 1.), ton('schreck', 1.6, 1.)], [x*1.5 for x in (.9, 1.2, 1., 1., .9, .6)])
r_ = D - .21 - T4_; schlag(sch, T4_, [ton('schreck_schlag_1', r_, .10), ton('schrei_verzerrt_2', r_, .08), ton('schrei_verzerrt_1', r_, .08), ton('geigen_reissen_1', r_, .10), ton('knochen_brechen_1', r_, .15), kurz(norm(tief(k('monster-zombie_angriff_2'), .8)), r_, .1), ton('turm_schrei', r_, .1)], [x*1.7 for x in (1., 1.3, .9, 1.1, 1., .9, .6)])
open(B + '/schreckzeiten.txt', 'w').write(' '.join(f'{t:.2f}' for t in (T1_, T2_, T3_, T4_)))
# ---- Finger tasten sich ueber den Kopfhoerer, im Notlicht atmet es
for i, t in enumerate(a('M4', q) for q in (.35, .58, .80, 1.02, 1.24, 1.50)): leg(fx, t, norm(filt(rand(k('knochen_brechen_1')[int((.25 + .33*i)*SR):int((.25 + .33*i + .16)*SR)], .004, .1), 300, 5200)), .055, -.2 + .08*i); knist(t + .05, .3, .05, .3 + .2*i)
leg(at, e('M4', .1), rand(hol[int(.4*SR):int(2.0*SR)], .2, .4), .16); schmatz(D - 2.47, .16)
# ---- Alles Sichtbare ist zu hoeren. Raum: leises Lager, auch das Surren der Lampen; aus in der Stille, unter dem Schreck und im Dunkeln
ra = rms(filt(k('klassentreffen_keller_raumton'), 60, 3000)); su = rms(filt(k('neonroehre')[int(1.0*SR):], 90, 2400)); n = len(su); su = np.concatenate([su[:n//2], su[:n//2][::-1]]); flaeche_ = lambda x, t0, t1, g: leg(at, t0, rand(np.take(x, np.arange(int((t1 - t0)*SR)), mode='wrap'), .4, .4), g)
flaeche_(ra, 0, a('STILL'), .0075); flaeche_(ra, e('STILL'), D - .95, .0075); flaeche_(su, 0, schn(a('E1')), .0022); flaeche_(su, schn(a('E4', .5)), a('STILL'), .0022)
# Ratte: kleine Kratzer auf dem Beton und hohes Fiepen beim Zittern
fi = filt(k('schuhe_quietschen_1'), 900, 7000); i0 = anschlag(fi); fiep = lambda t, g, q=2.6, pan=.1: leg(fx, t, norm(rand(np.interp(np.arange(0, int(.42*SR), q), np.arange(int(.42*SR)), fi[int(max(0, i0 - .01)*SR):][:int(.42*SR)]), .006, .06)), g, pan)
kratz_ = lambda t, g, i: leg(fx, t, norm(rand(kr[int((.5 + i*.37)*SR):int((.5 + i*.37 + .05)*SR)], .003, .03)), g, .1)
fiep(.16, .035, 2.4, -.1)
RB = schn(a('E3', .3))
for i, d in enumerate((.35, .50, 1.00, 1.12, 1.75)): kratz_(T1_ + .45 + d, .030, i)
for i, (d, q) in enumerate(((.55, 2.7), (1.25, 2.3), (1.75, 2.9))): fiep(RB + d, .032, q)
for i in range(6): kratz_(RB + .3 + i*.31, .022, i)
# Er: Stoff beim Drehen, Finger am Kopfhoerer, Atem, der mit der Angst schneller wird
stf = lambda t, ab, d, g, pan=0.: leg(fx, t, norm(filt(st('stoff', ab, ab + d, .08, .2), 250, 4600)), g, pan)
for t, ab in ((schn(a('D0')) + .05, .4), (schn(a('D2', 1.2)) + .05, .9), (schn(a('D1', 1.3)) + .05, .6), (schn(a('E6')) + .1, 1.1), (schn(a('M3', 2.)) + .1, .5)): stf(t, ab, .55, .038)
for z in ('D0', 'D2'): leg(fx, schn(a(z, .1 if z == 'D0' else 1.2)) + .22, norm(filt(st('taste_rekorder_1', 0, .09, .001, .05), 300, 2400)), .025, .3)
keu = norm(filt(k('keuchen_mann'), 150, 4200))
def atmen(t0, t1, ab, g): leg(at, t0, rand(keu[int(ab*SR):int((ab + t1 - t0)*SR)], .5, .5), g)
atmen(a('STILL', -3.5), a('STILL'), 1, .05); atmen(e('E5', -.2), schn(a('E7')), 4, .08); atmen(F['TDE'][0] - .4, F['TK'][2], 6, .16); atmen(F['TK'][3] - .1, F['TG'] - .1, 8.4, .20); atmen(F['TG'] + 1.85, F['TAUS'], 9.6, .20)
# Das Wesen hat eine eigene Stimme: tiefes Roecheln, leise schon im Karton, beim Aufrichten, ueber ihm und im Dunkeln; beim Angriff ein Schrei
roe = [norm(filt(tief(k(n), .72), 50, 3600)) for n in ('monster-zombie_ruhig', 'monster-zombie_ruhig_2')]; ang = [norm(filt(tief(k(n), .80), 60, 9000)) for n in ('monster-zombie_angriff', 'monster-zombie_angriff_2')]
def stimme_(t0, t1, i, ab, g, pan=0.): leg(at, t0, hall(rand(roe[i][int(ab*SR):int((ab + t1 - t0)*SR)], .25, .3), .6, 2400, .25), g, pan)
stimme_(a('E7', .2), e('E7', -.1), 0, .2, .07); stimme_(F['TK'][0] - .1, F['TK'][2] - .3, 1, .3, .16); stimme_(F['TK'][3] - .1, F['TG'] - .2, 0, 2.2, .20); stimme_(F['TG'] + 1.3, F['TAUS'], 1, 1.6, .26); stimme_(F['TAUS'] + .4, e('M4', .3), 0, .8, .10); stimme_(e('M4', .5), D - 2.3, 1, 3.6, .20)
for z_, r in ((mus, 0), (at, .3), (fx, .22)):
    for t, d in ((T1_, .55), (T2_, .75), (T3_, .85), (T4_, 1.25)): stille(z_, t, d, .15, r)
# ---- Stimmen: Zaehler und Marek kommen aus dem Kopfhoerer
sp = np.zeros((N, 2)); tel = lambda x, lo=260, hi=3800: filt(filt(filt(filt(x, lo), lo), None, hi), None, hi)*1.4
for nme, g, pan in (('erz', 1., 0), ('stimme', 1.0, .06), ('du', 1., -.04), ('marek', 1.0, .10)):
    x = sf.read(f'{B}/spur_{nme}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75)
    if nme == 'erz': x = hall(x, .24, 3600, .05)[:N]
    elif nme == 'stimme': x = hall(.35*x + .65*tel(x, 200, 5200), .30, 3400, .10)[:N]
    elif nme == 'marek': i = int(a('M4', -.3)*SR); y = tel(x)*.95 + .12*x; y[i:] = (hall(tel(x, 420, 2900), .45, 2200, .22)[:N]*.80)[i:]; x = y
    else: x = hall(x, .35, 3000, .07)[:N]
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*g
# Stimmen gleichmaessiger: laute Silben zurueck, damit der Schreck weit darueber liegt
kb = filt(sp.mean(1), 40) + .58*filt(sp.mean(1), 1500); hs = np.sqrt(np.clip(fftconvolve(kb**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 1e-12, None)); sp *= np.minimum(1, (.050/hs)**.95)[:, None]; sp *= 1.75
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .5*np.clip(h/.05, 0, 1)
# zwei Sekunden Stille: wirklich nichts
ruhe = np.ones(N); i0, i1 = int(a('STILL', .02)*SR), int(e('STILL')*SR); ruhe[i0:i1] = 0; ruhe[i0 - 4800:i0] = np.linspace(1, 0, 4800); ruhe = ruhe[:, None]
HG = (fx*(.5 + .5*duck[:, None]) + at*duck[:, None] + mus*(1 - 1.5*(1 - duck[:, None])))*ruhe; m = sp*.92 + HG; assert np.isfinite(m).all() and np.isfinite(sch).all()
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); json.dump(sorted(EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db(HG[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w')))
print('Effekte ohne Stimme dB:', ' '.join(f"{q}:{db(HG[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if not z.get('w')))
