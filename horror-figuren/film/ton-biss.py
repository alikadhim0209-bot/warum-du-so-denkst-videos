"""Ton fuer "Biss oder Schnitt?": Stimmen, Aufnahmen aus klaenge/ (privates Repo) und 18 neue ElevenLabs-Geraeusche (Laute, Biss, Schreie, Murmeln).
KL=<klaenge> KE=<neue Geraeusche> python3 film/ton-biss.py <build>  ->  roh.wav, fx.wav, ereignisse.json   (vorher: node film/bs-zeiten.js <build>, FILM=biss node film/laufpruefe.js <build>)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import Schritte, lade, filt, treffer, anschlag, SR
from atem import atme
from scipy.ndimage import maximum_filter1d as spitze, uniform_filter1d as gleit
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); KN = KL + '-nutzer'; KE = os.environ['KE']; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
_k = {}
def k(n):
    if n not in _k: x = lade(f'{KE}/{n}.mp3' if os.path.exists(f'{KE}/{n}.mp3') else f'{KN}/{n}.mp3' if os.path.exists(f'{KN}/{n}.mp3') else f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, min(len(x), int(ein*SR))), max(1, min(len(x), int(aus*SR))); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean()); tief = lambda x, q: np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
ab = lambda n, d, vor=.01, aus=.1: rand(k(n)[max(0, int((anschlag(k(n)) - vor)*SR)):int((anschlag(k(n)) + d)*SR)], .003, aus)      # ab dem Anschlag
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., tempo=1., pruef=True): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
# ---- Schritte: Klasse Holz-Linoleum (stein gedaempft), Flur Stein; Verwandelte leiser, je weiter weg desto leiser
SCH = Schritte(KL); SL = json.load(open(B + '/schritte.json')); BEF = {'wart', 'p', 'q', 'r', 's', 'p2', 'q2', 'r2', 's2'}; ende = a('NAEHER')
def nah(t, wer):
    if t >= ende: return .30 + .40*np.clip((t - ende)/(D - ende), 0, 1)
    if wer in BEF or (wer == 'enno' and t > 20) or (wer == 'harms' and t > 45): return .9 if t < 9 else .75 if 66 < t < 70 else .45
    return .55 if t < 3.3 else 1.
lauf = np.zeros((N, 2)); PR = {}
for wer in sorted({q[1] for q in SL}): x = np.zeros((N, 2)); E_ = SCH.setze(x, [q for q in SL if q[1] == wer], 'stein', .085, naehe=nah, seed=3 + sum(map(ord, wer))); lauf += x; PR['schritt_' + wer] = (x, E_)
fr = int(a('TUERZU')*SR); kl0, kl1 = int(59.5*SR), int(62.75*SR); trock = lauf.copy(); trock[fr:] = 0; fx += np.stack([hall(trock[:, c], .35, 3000, .10)[:N] + hall((lauf - trock)[:, c], .8, 2600, .25)[:N] for c in (0, 1)], 1)
F = lambda n, lo=70, hi=7000: norm(filt(k(n), lo, hi)); stoff = norm(filt(k('stoff'), 300, 5200)); stueck = lambda x, t0, d, ein=.03, aus=.12: rand(x[int(t0*SR):int((t0 + d)*SR)], ein, aus)
def st_(t, d, g, pan=0., ab_=.2): leg(fx, t, stueck(stoff, ab_, d, min(.1, d/3), min(.3, d/2)), g, pan)
summ = rms(filt(k('neonroehre'), 90, 3800)[int(1.5*SR):int(7.4*SR)]); regen = rms(filt(k('regen_fenster'), 200, 6000)[SR:9*SR]); schleife = lambda x, d: np.take(x, np.arange(int(d*SR)), mode='wrap')
def band(x, t0, t1, g, ein=.05, aus=.05, ziel=None): leg(fx if ziel is None else ziel, t0, rand(schleife(x, t1 - t0), ein, aus), g)
band(summ, 0, a('TUERZU'), .0035); band(regen, 0, a('TUERZU'), .0065, .02); band(summ, a('TUERZU'), a('TUER13'), .0025); band(regen, a('TUERZU'), D, .0045, .05, .2)
# Laute der Verwandelten: jeder nur seine eigene Aufnahme. laut(t, name, g, ab, dauer, pan, hoehe)
LT = {}
def laut(t, n, g, ab_=0., d=None, pan=0., q=1., wo='flur'):
    if (n, q) not in LT: x = F(n, 60, 8000); LT[n, q] = x if q == 1 else tief(x, q)
    x = LT[n, q]; x = x[int(ab_*SR):int((ab_ + d)*SR) if d else None]; x = rand(x, .02, min(.25, len(x)/SR/3)); leg(at, t, hall(x, .7 if wo == 'flur' else .35, 2800, .16 if wo == 'flur' else .06), g, pan)
FLUR = lambda x: hall(x, .8, 2600, .22)
# ---- 0 bis 3,4 Klasse: Murmeln, Kreide, Stuhl. Im Gang rennt etwas heran, Schluessel klirren
mu = rms(F('murmeln', 150, 5500)); leg(fx, 0, rand(mu[int(.2*SR):int((.2 + ZT['tuer'] - .05)*SR)], .02, .06), .020)
kr = F('klassentreffen_kreide_schreibt', 300, 6000); kq = kr[int(2.3*SR):int(2.95*SR)]; leg(fx, .92, rand(np.concatenate([kq, kq[::-1][:int(.35*SR)]]), .01, .06), .10, .15)
leg(fx, .45, stueck(F('stuhl_ruecken_1', 150, 2600), 0, .45, .08, .2), .035, -.4); leg(fx, .55, stueck(F('papier', 300, 6000), .1, .5, .05, .2), .04, .3); leg(fx, 1.9, stueck(F('stift_schreibt_1', 300, 6000), .3, .9, .08, .2), .03, -.3)
T0 = ZT['tuer']; bund = [F(f'schluesselbund_{i}', 400, 8000) for i in (1, 2, 3)]
for i in range(6): t = T0 - 1.30 + i*.215; treffer(fx, t, norm(filt(ab('schritt_stein_2', .16), 60, 1400)), .03 + .03*i, .5, .9 + .05*(i % 2)); treffer(fx, t + .05, bund[i % 3][:int(.35*SR)]*np.linspace(1, 0, int(.35*SR)), .012 + .014*i, .5)
# ---- SCHOCK
tr(T0 + .15, hall(ab('klassentreffen_fluegeltuer_knallt', 1.2, .01, .5), .4, 4200, .12), .62, 'Tuer schlaegt auf', .35); leg(fx, T0 + .02, norm(filt(k('schreck'), 45, 8000)), .26); leg(fx, T0 + .12, norm(filt(k('schlag_tief')[:int(1.6*SR)]*np.linspace(1, 0, int(1.6*SR))**1.4, 30, 700)), .36)
laut(T0 + .18, 'haus_angriff', .46, 0, 1.6, .2, wo='klasse'); leg(at, T0 + .35, norm(filt(k('schreie_kurz'), 180, 7000)), .17, -.2)
for i in range(5): treffer(fx, T0 + .1 + i*.2, bund[i % 3][:int(.4*SR)]*np.linspace(1, 0, int(.4*SR)), .10, .2)
tr(ZT['prall'] + .02, norm(filt(ab('klassentreffen_schlaege_schrank', .5), 60, 3400)), .44, 'Aufprall am Tisch', .1); leg(fx, ZT['prall'] + .04, stueck(F('klassentreffen_schrank_schrammt', 120, 4600), .3, .55, .01, .15), .20, .1); leg(fx, ZT['prall'] + .1, stueck(F('stuhl_ruecken_1', 120, 4600), .1, .7, .01, .15), .20, -.1); leg(fx, ZT['prall'] + .5, F('stuhl_1', 100, 4500), .16, -.4)
st_(ZT['griff'] + .1, .5, .20); laut(ZT['griff'] + .15, 'haus_leise', .20, .3, .8, .1, wo='klasse')
tr(ZT['biss'], norm(filt(k('biss'), 60, 7500)), .55, 'Biss', .05); laut(ZT['biss'] + .5, 'haus_leise', .22, 1.2, .9, .1, wo='klasse'); st_(ZT['los'] - .1, .5, .20)
tp = [norm(filt(ab(f'wassertropfen_{i}', .22, .004, .12), 250, 6000)) for i in (1, 2)]
treffer(fx, ZT['biss'] + .55, norm(filt(tp[0], 200, 2600)), .10); treffer(fx, ZT['biss'] + .9, norm(filt(tp[1], 200, 2600)), .10)
# ---- Sturz und Festklemmen: im Hintergrund bis er frei ist
s0 = ZT['sturz']; leg(fx, s0 - .1, stueck(F('klassentreffen_schrank_schrammt', 100, 4600), .4, .8, .03, .2), .32, .1); tr(s0 + .50, norm(filt(k('koerper_faellt_1'), 45, 4500)), .46, 'Sturz', .3); leg(fx, s0 + .52, bund[1], .14, .3); leg(fx, s0 + .3, F('stuhl_3', 100, 4600), .20, .2); laut(s0 + .35, 'haus_angriff', .22, .2, 1.2, .3, wo='klasse')
leg(at, s0 + .1, norm(filt(k('schreie_flucht'), 200, 6500)), .10, -.3)
for i, t in enumerate(np.arange(s0 + 2.2, ZT['frei'], 1.75)):
    g = .55 if ZT['wandel'] < t else 1.; leg(fx, t, stueck(F('klassentreffen_schrank_schrammt', 120, 3000), .3 + .35*(i % 3), .35, .03, .12), .075*g, .35); treffer(fx, t + .3, bund[i % 3][:int(.3*SR)], .04*g, .35); laut(t + .5, 'haus_leise', .085*g, (.4 + .9*i) % 3.6, 1.1, .35, wo='klasse')
leg(fx, ZT['frei'], stueck(F('stuhl_ruecken_1', 120, 4000), .1, .8), .14, .3)
# ---- vordere Tuer, alle rennen
tr(ZT['vorn'], norm(filt(ab('klinke_1', .3), 100, 6000)), .30, 'Klinke'); leg(fx, ZT['vorn'] + .1, stueck(F('tuer_knarrt', 120, 4200), .5, .5, .02, .2), .16); tr(ZT['vorn'] + .62, norm(filt(ab('tuer_zu', .5), 60, 3000)), .26, 'Tuer schlaegt an')
for i, t in enumerate((a('H1', .15), a('H1', .45), a('RAUS', .1))): leg(fx, t, stueck(tief(F('stuhl_ruecken_1', 120, 4600), 1 + .1*i), .05, .55, .02, .15), .15, (-.5, .4, -.2)[i])
leg(at, a('RAUS', -.1), rand(norm(filt(k('schreie_flucht'), 200, 6500))[int(.6*SR):int(3.0*SR)], .05, .6), .15, .3)
for i in range(4): treffer(fx, a('RAUS', .1 + .36*i), F('schuhe_quietschen_1', 300, 6500)[:int(.3*SR)], .03, .4, 1 + .08*i)
# ---- Enno: kalt, dann Stufe um Stufe
treffer(fx, a('R0', 1.55) + .45, tp[0], .16); zk = norm(filt(k('zaehneklappern'), 400, 8000)); leg(at, e('R0'), rand(zk[:int(.42*SR)], .05, .05), .07); leg(at, e('E1') + .02, rand(zk[int(.3*SR):int(1.6*SR)], .03, .3), .085)
W0 = ZT['wandel']; knack = [norm(filt(ab(n, .10, .005, .07), 220, 5200)) for n in ('kratzen_1', 'stuhl_1')]
def gelenk(t, g, n=3, ab_=.075, pan=0.): [treffer(fx, t + i*ab_*(1 + .25*(i % 2)), knack[i % 2], g*(1 - .15*i), pan, .62 - .05*i) for i in range(n)]
leg(at, W0 + .05, rand(norm(filt(k('keuchen_mann'), 150, 5200))[int(.4*SR):int(1.6*SR)], .05, .3), .09); gelenk(W0 + .55, .13, 3); gelenk(W0 + .80, .17, 3); gelenk(W0 + 1.28, .20, 4, .06); gelenk(W0 + 1.98, .17, 3)
KN_ = norm(filt(tief(k('turm_eisen_knarrt')[int(.2*SR):int(1.65*SR)], .72), 90, 1900)); leg(fx, W0 + .9, rand(KN_[:int(1.2*SR)], .1, .4), .06)
hb = norm(filt(rand(k('herzschlag')[:int(.75*SR)], .003, .2), 30, 600)); [leg(fx, W0 + d, hb, g) for d, g in ((.1, .16), (.85, .15), (1.7, .13), (2.75, .09))]
laut(ZT['hebt'] + .12, 'enno_erwacht', .34, 0, 1.6, wo='klasse'); z0 = ZT['zieh']; st_(z0, .45, .20); laut(z0 + .3, 'enno_erwacht', .22, 1.2, 1.5, -.1, wo='klasse'); leg(at, z0 + .02, stueck(norm(filt(k('erschrecken_1'), 150, 5000)), .72, .43, .03, .1), .09)
# ---- Tuer zu, Harms wird gebissen
laut(ZT['schnapp'] - .75, 'haus_angriff', .30, .1, 1.0, -.1); tr(ZT['schnapp'], ab('schnappen', .5, .02, .2), .50, 'Schnappen'); st_(ZT['schnapp'] + .03, .5, .26); leg(at, ZT['schnapp'] + .10, stueck(norm(filt(k('erschrecken_2'), 120, 5200)), .5, .5, .02, .15), .17)
tr(ZT['zu1'] + .05, FLUR(ab('tuer_knallt', .8, .01, .3)), .58, 'Tuer zu'); st_(ZT['zu1'] + .55, .6, .10)
# Schlagen gegen die 13 b: weit weg, immer weiter, bis kurz vor Harms' Verwandlung
fa = [norm(filt(ab(f'faust_tuer_{i}', .22), 50, 3200)) for i in (1, 3, 2)]; t = ZT['zu1'] + .5; i = 0; aus = ZT['hv'] - 1.1
while t < aus: g = .30*np.interp(t, [ZT['zu1'], a('FLUCHT'), e('FLUCHT'), aus], [1, .8, .26, .20]); x = fa[i % 3] if t < a('FLUCHT', .8) else norm(filt(fa[i % 3], 50, 900)); tr(t, hall(x, 1.1, 1500, .35), g, 'Schlag gegen 13 b', .1, .85 + .06*(i % 3), pruef=t < a('FLUCHT')); t += (.42, .66, .38, 1.05, .55)[i % 5]; i += 1
for t, g in ((ZT['zu1'] + .8, .16), (e('L1') - .1, .035), (e('R1') + .05, .035)): laut(t, 'haus_leise', g, .8, 1.5, .1)
AT = [q for q in json.load(open(B + '/atem.json')) if q[1] - q[0] < .6 and q[0] > a('TUERZU')]
for wer, s, g in (('frau', ['romy'], .070), ('mann', ['levin'], .070)): x = np.zeros((N, 2)); PR['atem_' + wer] = (x, atme(x, [q for q in AT if q[2] in s], wer, g, ordner=KL)); fx += x
for z, f, g in ((e('L1') + .02, 'keuchen_frau', .05), (e('R1') + .02, 'keuchen_mann', .04)): leg(at, z, rand(norm(filt(k(f), 150, 5200))[int(1.0*SR):int(1.4*SR)], .06, .15), g)
leg(at, e('R1') - .15, rand(norm(filt(k('schluchzen'), 200, 6000))[:int(.6*SR)], .05, .2), .05)
# ---- Tropfen: einzeln hoerbar
fall = .40
for i, t in enumerate(ZT['d']): tr(t + fall, FLUR(tp[i % 2]), .26 if i < 2 else .12, 'Tropfen', -.1)
leg(at, a('H3', -.28), rand(zk[int(.2*SR):int(.5*SR)], .03, .05), .05); st_(a('H3', -.45), .5, .10); leg(at, e('H3') - .05, rand(zk[int(.5*SR):int(1.4*SR)], .03, .2), .10)
# ---- Harms verwandelt sich
h = ZT['hv']; tr(h + .52, FLUR(norm(filt(ab('klopfen', .15), 60, 1800))), .20, 'Hand an der Wand', -.2); leg(at, h + .1, rand(norm(filt(k('keuchen_mann'), 150, 4200))[int(.2*SR):int(1.5*SR)], .05, .2), .12); gelenk(h + .80, .16, 3); gelenk(h + 1.18, .20, 4, .06); gelenk(h + 1.74, .20, 3); leg(fx, h + .9, rand(KN_[:int(1.3*SR)], .1, .4), .07); [leg(fx, h + d, hb, .13) for d in (.3, 1.05, 1.9)]
leg(fx, h + 2.62, norm(filt(k('schreck'), 45, 7000)), .20); leg(fx, h + 2.62, norm(filt(k('schlag_tief')[:int(1.6*SR)]*np.linspace(1, 0, int(1.6*SR))**1.4, 30, 700)), .30); laut(h + 2.60, 'harms_angriff', .44, 0, .62); zah = norm(filt(ab('schnappen', .18, .01, .08), 300, 8000)); [tr(h + d, zah, .24, 'Zaehne schnappen') for d in (2.95, 3.30, 3.72)]
f2 = a('FLUCHT2'); laut(f2 - .1, 'harms_leise', .20, .2, 1.4); laut(f2 + .3, 'haus_leise', .09, 2.0, 1.4, .2); laut(f2 + .7, 'enno_leise', .09, .5, 1.4, -.2); laut(w('L3', 3, -.35), 'harms_leise', .09, 1.8, 1.2, .1)
# ---- Tuer 13 a
tr(ZT['tuer13'] - .08, FLUR(norm(filt(ab('klinke_2', .3), 100, 6000))), .28, 'Klinke 13 a'); leg(fx, ZT['tuer13'], FLUR(stueck(F('tuer_knarrt', 120, 4200), .35, .8, .05, .2)), .15, -.2)
q0 = a('KLASSE'); [laut(q0 + d, n, g, ab_, dd, p, wo='klasse') for d, n, g, ab_, dd, p in ((-.0, 'z2_leise', .14, .3, 1.4, -.4), (.75, 'z1_leise', .12, .4, 1.3, .4), (1.55, 'z3_leise', .13, .5, 1.3, -.1), (2.3, 'z4_leise', .11, .6, 1.2, .5))]; laut(e('R3'), 'z2_leise', .06, 2, .5)
kt = ZT['koepfe']; [gelenk(kt + .12 + .13*i, .13, 2, .06, (-.5, .3, 0, .5, -.3, .1)[i]) for i in range(6)]; EV.append([round(kt + .12, 3), 'Koepfe drehen'])
for i, (n, d) in enumerate((('z4_leise', .25), ('z2_leise', .55), ('z3_leise', .85), ('z1_leise', 1.1))): laut(kt + d, n, .15 + .02*i, 1.2, 1.2, (-.4, .4, 0, .2)[i], wo='klasse')
laut(ZT['rennt'] + .05, 'z_angriff', .42, 0, 1.2, wo='klasse'); leg(fx, ZT['rennt'] - .1, stueck(F('stuhl_ruecken_1', 120, 4600), .2, .5), .10, -.3)
# ---- Tuer zu, Stoesse, die Scheibe
tr(ZT['zu13'], FLUR(ab('tuer_knallt', .8, .01, .3)), .52, 'Tuer 13 a zu', -.2); BR = ZT['bruch']
for i, t in enumerate(ZT['stoss']):
    if abs(t - BR) < .02: continue
    tr(t + .01, FLUR(fa[i % 3]), .36, 'Stoss gegen die Tuer', -.15, .82 + .05*(i % 3)); leg(fx, t + .02, norm(filt(ab('klassentreffen_schlaege_schrank', .3), 60, 1400)), .15, -.1); leg(fx, t + .03, stueck(F('fenster_tuer_splittert', 1500, 8000), .0, .15, .01, .08), .02)
laut(a('L6', 1.15), 'z_angriff', .10, 1.2, 1.4, -.2); tr(BR, FLUR(ab('glas_zerbricht_1', 1.3, .01, .5)), .55, 'Scheibe bricht', -.1); leg(fx, BR + .02, F('glas_zerbricht_3', 200, 9000)[:int(1.5*SR)], .22, .2); tr(BR + .10, ab('schnappen', .4, .01, .15), .42, 'Schnappen am Loch', -.1); laut(BR + .02, 'z_angriff', .30, .1, .8, -.2); st_(BR + .15, .4, .20)
r0 = a('SPLITTER'); [leg(fx, r0 + d, stueck(F('glas_zerbricht_2', 1200, 9000), .5 + .2*i, .35, .02, .2), .05, -.1) for i, d in enumerate((.1, .7, 1.2))]; laut(r0 + .1, 'z1_leise', .24, .4, 1.5, -.1)
tr(ZT['auf13'] + .10, FLUR(ab('klassentreffen_fluegeltuer_knallt', 1.3, .01, .6)), .40, 'Tuer fliegt auf'); laut(ZT['auf13'] + .2, 'z_angriff', .22, .8, 1.3, -.1); leg(at, a('KOMMT', 1.75), rand(norm(filt(k('keuchen_mann'), 150, 5200))[int(1.0*SR):int(1.6*SR)], .05, .2), .09)
for i, t in enumerate(ZT['ltr']): y = fall if t < a('WAHL') else fall; tr(t + y, FLUR(tp[i % 2]), (.28, .10, .10, .12, .24)[i], 'Tropfen', .1, pruef=i in (0, 4))
leg(fx, a('BLUT', .9), hb, .14); leg(fx, a('BLUT', 1.75), hb, .14); st_(a('L9', .25), .5, .12); laut(w('L9', 5, .42), 'harms_leise', .13, .6, .7, .1); leg(at, e('L9') + .0, rand(norm(filt(k('schluchzen'), 200, 6000))[int(1.0*SR):int(1.5*SR)], .05, .2), .06); leg(at, e('L10') - .05, rand(norm(filt(k('schluchzen'), 200, 6000))[int(2.0*SR):int(3.2*SR)], .05, .3), .055)
# ---- Sie kommen: einer nach dem anderen, jeder mit seinem Laut, langsam lauter
FOLGE_ = [('z1_leise', -.4), ('z2_leise', .0), ('harms_leise', .4), ('z3_leise', -.2), ('enno_leise', .1), ('haus_leise', .3), ('z4_leise', -.3)]
for i, t in enumerate(np.arange(ende + .15, D - 1.0, .92)): n, p = FOLGE_[i % 7]; laut(t, n, .07 + .15*(t - ende)/(D - ende), (.3 + .8*(i//7)) % 2.4, 1.3, p)
for t in (ende + .5, ende + 2.1, a('WAHL', .4), a('WAHL', 1.4), a('WAHL', 3.9)): leg(fx, t, norm(rand(filt(k('neonroehre'), 90, 3800)[int(.45*SR):int(.8*SR)], .005, .08)), .04, .1)
leg(fx, a('WAHL', .2), stueck(F('tuer_knarrt', 120, 3600), .35, 1.3, .1, .3), .085, .3); tr(a('WAHL', 3.35), norm(filt(ab('riegel_1', .3), 120, 6000)), .16, 'Hand am Riegel', .2, pruef=False); leg(fx, a('WAHL', 3.5), stueck(tief(F('tuer_knarrt', 120, 3600), .9), .5, 1.2, .1, .3), .07, .3)
for t in (ZT['a'], ZT['b']): tr(t, norm(filt(k('schlag_tief')[:int(.5*SR)]*np.linspace(1, 0, int(.5*SR))**2, 40, 1200)), .20, 'Antwort', (-.2 if t == ZT['a'] else .2), 1.3, pruef=False)
t = ZT['frage']; pause = 1.0
while t < D - .5: leg(fx, t, hb, .20 + .15*(t - ZT['frage'])/(D - ZT['frage'])); t += pause; pause = max(.56, pause - .06)
# ---- Musik: am Anfang keine, dann tief, bei den Fluchten treibend
dr = rms(filt(k('drone_dunkel'), 34, 420)[2*SR:27*SR]); tiefm = rms(filt(k('The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe')[int(20*SR):int(70*SR)], 34, 900)); jagd = rms(filt(k('Horror_Chase_Music_-_Scary_Movie_Intense_Suspense_Instrumental_Royalty_Free')[int(24*SR):int(60*SR)], 40, 3200)); sts = filt(k('spannung_steigt'), 60, 5000)
def flaeche(x, t0, t1, kurve, g): n = int((t1 - t0)*SR); x = np.take(x, np.arange(n), mode='wrap'); z = t0 + np.arange(n)/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), .05, .05), g)
flaeche(jagd, T0 + .1, a('RAUS', 1.6), [(T0 + .1, .7), (T0 + .6, 1), (e('WEG'), .8), (e('RAUS'), .7), (e('RAUS', 0), .0)] if False else [(T0 + .1, .7), (T0 + .6, 1), (e('H1'), .9), (a('RAUS', .9), .7), (a('RAUS', 1.6), 0)], .040)
flaeche(dr, a('RAUS', .6), ZT['sinkt'] + .2, [(a('RAUS', .6), 0), (a('R0'), .8), (W0, 1.0), (W0 + 1.6, 1.8), (ZT['sinkt'] + .2, .1)], .012)
flaeche(jagd, z0 - .1, e('FLUCHT', 1.0), [(z0 - .1, .5), (z0 + .5, 1), (e('FLUCHT', -.3), 1), (e('FLUCHT', 1.0), 0)], .042)
flaeche(dr, e('FLUCHT'), h + 2.6, [(e('FLUCHT'), 0), (a('R1'), .9), (a('TROPF'), .5), (e('TROPF'), 1.0), (a('H3'), .9), (h, 1.2), (h + 1.6, 2.0), (h + 2.6, .4)], .012)
flaeche(jagd, h + 2.6, e('L3', .4), [(h + 2.6, .7), (f2, 1), (e('FLUCHT2'), .9), (e('L3', .4), 0)], .042)
flaeche(tiefm, a('TUER13'), kt + 1.4, [(a('TUER13'), .2), (q0, .9), (q0 + 2, 1.6), (e('KLASSE'), 1.2), (a('L5'), .9), (kt, 1.2), (kt + 1.4, 1.6)], .012)
flaeche(jagd, ZT['rennt'], e('KOMMT', .5), [(ZT['rennt'], .8), (a('L6', 1), .8), (BR - .3, 1), (r0, .6), (a('KOMMT'), 1), (e('KOMMT'), .7), (e('KOMMT', .5), 0)], .036)
flaeche(tiefm, a('L8'), D, [(a('L8'), 0), (a('BLUT'), .6), (e('BLUT'), 1.5), (a('L9'), 1.0), (e('NAEHER'), 1.6), (a('R6', .3), 1.0), (e('R7'), 1.4), (D - .5, 3.0), (D, 2.6)], .013)
n = min(len(sts), int(5.0*SR)); leg(mus, D - .15 - n/SR, rand(sts[:n], .5, .05), .16)
# ---- Stimmen: Klassenraum trocken, Flur hallt
sp = np.zeros((N, 2)); fl = int(a('TUERZU')*SR)
for nme, g, pan in (('harms', 1.0, .05), ('romy', 1.0, .04), ('levin', 1.0, -.05), ('enno', 1.0, .05)):
    x = sf.read(f'{B}/spur_{nme}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75); y = x.copy(); y[fl:] = 0; v = x - y
    x = hall(y, .40, 3600, .07)[:N] + hall(v, .75, 2800, .11)[:N]; sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*g
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .5*np.clip(h/.05, 0, 1); d2 = 1 - .90*np.clip(gleit(spitze(h, int(.45*SR)), int(.12*SR))/.04, 0, 1)
HG = fx*(-.1 + 1.1*duck[:, None]) + at*duck[:, None] + mus*d2[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump(sorted(EV), open(B + '/ereignisse.json', 'w')); os.makedirs(B + '/pruef', exist_ok=True)
for q, (x, E_) in PR.items(): sf.write(f'{B}/pruef/{q}.wav', x, SR, subtype='FLOAT'); json.dump(sorted(E_), open(f'{B}/pruef/{q}.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); S_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(S_(sp, z)*.92) - db(S_(HG, z)):.0f}" for q, z in Z.items() if z.get('w'))); print('Stimme zu Musik dB:', ' '.join(f"{q}:{db(S_(sp, z)*.92) - db(S_(mus*d2[:, None], z)):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(S_(sp, z)):.0f}" for q, z in Z.items() if z.get('w')))
print('Ohne Stimme dB:', ' '.join(f"{q}:{db(S_(HG, z)):.0f}" for q, z in Z.items() if not z.get('w')))
