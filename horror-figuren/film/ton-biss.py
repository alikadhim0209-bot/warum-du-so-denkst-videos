"""Ton fuer "Biss oder Schnitt?": Stimmen, ElevenLabs-Geraeusche aus klaenge/ (privates Repo) und 19 neue ElevenLabs-Geraeusche (Laute, Biss, Schreie, Murmeln).
KL=<klaenge> KE=<neue Geraeusche> python3 film/ton-biss.py <build>  ->  roh.wav, schreck.wav, fx.wav, ereignisse.json   (vorher: node film/bs-zeiten.js <build>, FILM=biss node film/laufpruefe.js <build>)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import Schritte, lade, filt, treffer, anschlag, SR
from atem import atme
from schreckton import schlag, stille, moment
from scipy.ndimage import maximum_filter1d as spitze, uniform_filter1d as gleit
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); KE = os.environ['KE']; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
_k = {}
def k(n):
    if n not in _k: x = lade(f'{KE}/{n}.mp3' if os.path.exists(f'{KE}/{n}.mp3') else f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, min(len(x), int(ein*SR))), max(1, min(len(x), int(aus*SR))); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean()); tief = lambda x, q: np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
ab = lambda n, d, vor=.01, aus=.1: rand(k(n)[max(0, int((anschlag(k(n)) - vor)*SR)):int((anschlag(k(n)) + d)*SR)], .003, aus)      # ab dem Anschlag
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); sch = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., tempo=1., pruef=True): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
# ---- Schritte: Klasse Holz-Linoleum (stein gedaempft), Flur Stein; Verwandelte leiser, je weiter weg desto leiser
SCH = Schritte(KL); SL = json.load(open(B + '/schritte.json')); BEF = {'wart', 'p', 'q', 'r', 's', 'p2', 'q2', 'r2', 's2'}; ende = a('NAEHER')
def nah(t, wer):
    if t >= ende: return .30 + .40*np.clip((t - ende)/(D - ende), 0, 1)
    if wer in BEF or (wer == 'enno' and t > 21.26) or (wer == 'harms' and t > 47.14): return .9 if t < 11.26 or 24.26 < t < 29.26 else .75 if 67.94 < t < 71.94 else .45
    return .55 if t < 2.9 else 1.
lauf = np.zeros((N, 2)); PR = {}
for wer in sorted({q[1] for q in SL}): x = np.zeros((N, 2)); E_ = SCH.setze(x, [q for q in SL if q[1] == wer], 'stein', .085, naehe=nah, seed=3 + sum(map(ord, wer))); lauf += x; PR['schritt_' + wer] = (x, E_)
fr = int(a('TUERZU')*SR); kl0, kl1 = int(59.5*SR), int(62.75*SR); trock = lauf.copy(); trock[fr:] = 0; fx += np.stack([hall(trock[:, c], .35, 3000, .10)[:N] + hall((lauf - trock)[:, c], .8, 2600, .25)[:N] for c in (0, 1)], 1)
F = lambda n, lo=70, hi=7000: norm(filt(k(n), lo, hi)); stoff = norm(filt(k('stoff'), 300, 5200)); stueck = lambda x, t0, d, ein=.03, aus=.12: rand(x[int(t0*SR):int((t0 + d)*SR)], ein, aus)
def st_(t, d, g, pan=0., ab_=.2): leg(fx, t, stueck(stoff, ab_, d, min(.1, d/3), min(.3, d/2)), g, pan)
summ = rms(filt(k('neonroehre'), 90, 3800)[int(1.5*SR):int(7.4*SR)]); regen = rms(filt(k('regen_fenster'), 200, 6000)[SR:9*SR]); schleife = lambda x, d: np.take(x, np.arange(int(d*SR)), mode='wrap')
def band(x, t0, t1, g, ein=.05, aus=.05, ziel=None): leg(fx if ziel is None else ziel, t0, rand(schleife(x, t1 - t0), ein, aus), g)
band(summ, 0, a('TUERZU', .5), .0035, .05, 1.0); regen = rms(filt(k('regen_fenster'), 120, 1500)[SR:9*SR]); band(regen, 0, a('TUERZU'), .0050, .02, .8); band(summ, a('TUERZU', -.5), a('TUER13', .6), .0025, 1.0, 1.2); band(summ, a('TUER13', -.6), ZT['still'], .0016, 1.2, .5); band(regen, a('L1', -.1), a('H3', -.3), .0040, .5, .8); band(regen, a('L4', -.2), ZT['rennt'], .0040, .5, .6)
# Laute der Verwandelten: jeder nur seine eigene Aufnahme. laut(t, name, g, ab, dauer, pan, hoehe)
LT = {}
def laut(t, n, g, ab_=0., d=None, pan=0., q=1., wo='flur'):
    if (n, q) not in LT: x = F(n, 60, 8000); LT[n, q] = x if q == 1 else tief(x, q)
    x = LT[n, q]; x = x[int(ab_*SR):int((ab_ + d)*SR) if d else None]; x = rand(x, .02, min(.25, len(x)/SR/3)); leg(at, t, hall(x, .7 if wo == 'flur' else .35, 2800, .16 if wo == 'flur' else .06), g, pan)
FLUR = lambda x: hall(x, .8, 2600, .22)
# ---- 0 bis 3 Klasse: Murmeln, Stift. Ab Sekunde 0 rennt im Gang etwas heran, Schluessel klirren, links im Bild wie die hintere Tuer; kurz vor der Tuer still
mu = rms(F('murmeln', 150, 5500)); leg(fx, 0, rand(mu[int(.2*SR):int((.2 + ZT['tuer'] - .05)*SR)], .02, .06), .020)
leg(fx, .45, stueck(F('stuhl_ruecken_1', 150, 2600), 0, .45, .08, .2), .035, -.4); leg(fx, .55, stueck(F('papier', 300, 6000), .1, .5, .05, .2), .04, .3); leg(fx, .05, stueck(F('stift_schreibt_1', 300, 6500), .3, 1.6, .05, .2), .05, -.15)
T0 = ZT['tuer']; bund = [F(f'schluesselbund_{i}', 400, 8000) for i in (1, 2, 3)]
NG = 11; [(treffer(fx, .06 + i*.225, hall(norm(filt(ab('schritt_stein_2', .16), 60, 1100 + 110*i)), .7, 1800, .30 - .02*i), .046*1.13**i, -.5, .9 + .05*(i % 2)), treffer(fx, .11 + i*.225, filt(bund[i % 3][:int(.35*SR)]*np.linspace(1, 0, int(.35*SR)), 300, 2500 + 450*i), .018*1.14**i, -.5)) for i in range(NG)]
# ---- SCHOCK
tr(T0 + .15, hall(ab('klassentreffen_fluegeltuer_knallt', 1.2, .01, .5), .4, 4200, .12), .62, 'Tuer schlaegt auf', -.3); S1 = T0 + .17; kurz = lambda x, d: rand(x[:int(d*SR)], .001, d*.5); schlag(sch, S1, [kurz(k('schreck_schlag_1'), 1.5), kurz(k('schrei_verzerrt_1'), 1.1), kurz(k('geigen_reissen_1'), .9), k('klassentreffen_fluegeltuer_knallt')[:int(1.2*SR)]], [.65, 1.25, 1.2, 1.])
laut(T0 + .18, 'haus_angriff', .46, 0, 1.6, -.2, wo='klasse'); leg(at, T0 + .35, norm(filt(k('schreie_kurz'), 180, 7000)), .17, -.2)
for i in range(5): treffer(fx, T0 + .1 + i*.2, bund[i % 3][:int(.4*SR)]*np.linspace(1, 0, int(.4*SR)), .10, -.2)
tr(ZT['prall'] + .02, norm(filt(ab('klassentreffen_schlaege_schrank', .5), 60, 3400)), .44, 'Aufprall am Tisch', .1); leg(fx, ZT['prall'] + .04, stueck(F('klassentreffen_schrank_schrammt', 120, 4600), .3, .55, .01, .15), .20, .1); leg(fx, ZT['prall'] + .1, stueck(F('stuhl_ruecken_1', 120, 4600), .1, .7, .01, .15), .20, -.1); leg(fx, ZT['prall'] + .5, F('stuhl_1', 100, 4500), .16, -.4)
st_(ZT['griff'] + .1, .5, .20); laut(ZT['griff'] + .15, 'haus_leise', .20, .3, .8, .1, wo='klasse')
tr(ZT['biss'], norm(filt(k('biss'), 60, 7500)), .55, 'Biss', .05); laut(ZT['biss'] + .5, 'haus_leise', .22, 1.2, .9, .1, wo='klasse'); st_(ZT['los'] - .1, .5, .20)
tp = [norm(filt(ab(f'wassertropfen_{i}', .22, .004, .12), 250, 6000)) for i in (1, 2)]
treffer(fx, ZT['biss'] + .55, norm(filt(tp[0], 200, 2600)), .10); treffer(fx, ZT['biss'] + .9, norm(filt(tp[1], 200, 2600)), .10)
# ---- Levin schlaegt ihn mit dem Stuhl nieder: Ausholen, Treffer, Aufschlag, der Stuhl scheppert weg
s0 = ZT['sturz']; laut(s0 - 1.35, 'haus_angriff', .30, .2, 1.1, .2, wo='klasse'); leg(fx, s0 - .95, stueck(F('stuhl_ruecken_1', 120, 4600), .1, .4, .02, .12), .16, -.1); leg(at, s0 - .42, stueck(norm(filt(k('keuchen_mann'), 150, 5200)), 1.0, .32, .03, .08), .12, -.1)
wusch = norm(filt(k('sog_schnitt_1'), 250, 5000)); iw = int(np.argmax(np.abs(wusch))); leg(fx, s0 - .24, rand(wusch[max(0, iw - int(.2*SR)):iw + int(.12*SR)], .05, .08), .16)
# Treffer in Schichten: dumpf auf den Kopf, Holz kracht, Metallrohr scheppert und klingt nach, Knacken, sein Laut. Danach Koerper und Stuhl (Zeiten aus dem Bild)
RK = lambda x: hall(x, .4, 4200, .13); scharf = lambda n, d, lo, hi, aus=.12: norm(filt(ab(n, d, .008, aus), lo, hi))
tr(s0, RK(scharf('koerper_faellt_4', .45, 50, 1500)), .62, 'Stuhl trifft', .05); treffer(fx, s0, scharf('faust_tuer_1', .22, 45, 900), .46, .05); treffer(fx, s0 + .002, RK(scharf('schaufel_holz_1', .4, 180, 8000)), .54, -.05); treffer(fx, s0 + .012, RK(scharf('holz_frost_1', .25, 300, 7000)), .22, .1)
treffer(fx, s0 + .006, RK(scharf('klassentreffen_schlaege_schrank', .55, 350, 8000, .3)), .40, .1); treffer(fx, s0 + .010, RK(scharf('mama_pfanne', .50, 700, 9000, .4)), .24, .15); treffer(fx, s0 + .022, scharf('knochen_brechen_1', .22, 400, 9000), .34); treffer(fx, s0 + .045, scharf('biss_knacken_2', .25, 200, 6000), .20)
HA_ = tief(F('haus_angriff', 70, 8000), .94); leg(at, s0 + .05, RK(rand(HA_[int(.08*SR):int(.52*SR)], .012, .25)), .36, .05); leg(at, s0 + .1, norm(filt(k('schreie_flucht'), 200, 6500)), .10, -.3)
tr(s0 + .50, RK(norm(filt(k('koerper_faellt_1'), 45, 4500))), .60, 'Koerper schlaegt auf', .1); treffer(fx, s0 + .505, scharf('faust_tuer_3', .2, 45, 700), .32, .1); leg(fx, s0 + .52, bund[1], .14, .1); laut(s0 + .56, 'haus_leise', .16, 1.6, .5, .1, wo='klasse')
SL_ = ZT['stuhlflug'] + .46      # Stuhl schlaegt auf, huepft zweimal, rutscht aus
for d, g, q in ((0, .40, 1.), (.16, .24, 1.12), (.26, .15, 1.2)): treffer(fx, SL_ + d, RK(scharf('klassentreffen_lampe_faellt', .30, 250, 8000)), g, .4, q); treffer(fx, SL_ + d + .004, scharf('schaufel_holz_2', .3, 150, 6000), g*.8, .4, q)
leg(fx, SL_ + .20, stueck(F('stuhl_3', 100, 5200), .62, .75, .04, .4), .12, .42)
leg(at, s0 + 1.05, rand(norm(filt(k('keuchen_mann'), 150, 5200))[int(1.0*SR):int(1.9*SR)], .05, .2), .10, -.1)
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
fr0 = ZT['frei']; [gelenk(fr0 + .02 + d, g, 3, .055, .1) for d, g in ((0, .22), (.20, .20), (.42, .16))]; laut(fr0 + .16, 'haus_angriff', .34, 0, 1.5, .1, wo='klasse'); leg(fx, fr0 + .30, bund[0], .13, .1); leg(at, fr0 + .75, rand(norm(filt(k('schreie_flucht'), 200, 6500))[int(2.2*SR):int(3.6*SR)], .05, .5), .11, .1)
for i, d in enumerate((1.55, 2.35)): treffer(fx, fr0 + d, norm(filt(ab('stuhl_3', .5), 100, 4600)), .16, .3 - .5*i, .95 + .1*i)
laut(fr0 + 2.1, 'haus_leise', .20, .5, 1.1, .2, wo='klasse'); hb = norm(filt(rand(k('herzschlag')[:int(.75*SR)], .003, .2), 30, 600)); pass
laut(ZT['hebt'] + .12, 'enno_erwacht', .34, 0, 1.6, wo='klasse'); z0 = ZT['zieh']; st_(z0, .45, .20); laut(z0 + .3, 'enno_erwacht', .22, 1.2, 1.5, -.1, wo='klasse'); leg(at, z0 + .02, stueck(norm(filt(k('erschrecken_1'), 150, 5000)), .72, .43, .03, .1), .09)
# ---- Tuer zu, Harms wird gebissen
b0 = ZT['schnapp']; hl = ZT['hlos']; laut(b0 - .85, 'haus_angriff', .34, .1, .85, -.1); st_(b0 - .15, .35, .24)
tr(b0, norm(filt(k('biss'), 60, 7500)), .58, 'Biss in den Arm'); treffer(fx, b0 + .005, ab('schnappen', .4, .02, .15), .34); treffer(fx, b0 + .05, norm(filt(ab('biss_knacken_1', .5), 100, 6000)), .30)
harms_s = norm(filt(k('harms_schrei'), 110, 7500)); leg(at, b0 + .07, FLUR(rand(harms_s[int(.10*SR):int(2.32*SR)], .015, .12)), .30, .1)
for i, d in enumerate((.30, .62, .95)): leg(fx, b0 + d, stueck(F('kauen_nass_1', 120, 5200), .2 + .35*i, .32, .02, .1), .13, -.1); st_(b0 + d, .30, .20)
laut(b0 + .25, 'haus_leise', .26, .8, 1.05, -.1); leg(fx, hl - .03, stueck(norm(filt(k('stoff'), 500, 8000)), .2, .30, .005, .15), .30); treffer(fx, hl + .02, norm(filt(ab('koerper_faellt_4', .4), 60, 2400)), .30, -.2); laut(hl + .05, 'haus_angriff', .24, .3, .4, -.3); leg(at, hl + .95, rand(harms_s[int(3.36*SR):int(4.3*SR)], .04, .2), .13)
for q in (ZT['griffz'], ZT['hlosz']): treffer(fx, q, FLUR(norm(filt(ab('klinke_1', .25), 200, 7000))), .22, -.1); leg(fx, q + .03, FLUR(stueck(F('tuer_knarrt', 120, 4200), .5, .30, .03, .12)), .13, -.1)
tr(b0 - .27, FLUR(norm(filt(ab('tuer_zu', .4), 60, 3000))), .34, 'Tuer fliegt auf', -.2)
tr(ZT['zu1'] + .05, FLUR(ab('tuer_knallt', .8, .01, .3)), .62, 'Tuer zu'); st_(ZT['zu1'] + .55, .6, .10)
# Schlagen gegen die 13 b: weit weg, immer weiter, bis kurz vor Harms' Verwandlung
fa = [norm(filt(ab(f'faust_tuer_{i}', .22), 50, 3200)) for i in (1, 3, 2)]; t = ZT['zu1'] + .5; i = 0; aus = ZT['hv'] - 1.1
while t < aus: g = .30*np.interp(t, [ZT['zu1'], a('FLUCHT'), e('FLUCHT'), aus], [1, .8, .26, .20]); x = fa[i % 3] if t < a('FLUCHT', .8) else norm(filt(fa[i % 3], 50, 900)); tr(t, hall(x, 1.1, 1500, .35), g, 'Schlag gegen 13 b', .1, .85 + .06*(i % 3), pruef=t < a('FLUCHT')); t += (.42, .66, .38, 1.05, .55)[i % 5]; i += 1
for t, g in ((ZT['zu1'] + .8, .16), (e('L1') - .1, .035)): laut(t, 'haus_leise', g, .8, 1.5, .1)
AT = [q for q in json.load(open(B + '/atem.json')) if q[1] - q[0] < .6 and q[0] > a('TUERZU')]
for wer, s, g in (('frau', ['romy'], .070), ('mann', ['levin'], .070)): x = np.zeros((N, 2)); PR['atem_' + wer] = (x, atme(x, [q for q in AT if q[2] in s], wer, g, ordner=KL, saat=4 if wer == 'frau' else 5)); fx += x
for z, f, g in ((e('L1') + .02, 'keuchen_frau', .05),): leg(at, z, rand(norm(filt(k(f), 150, 5200))[int(1.0*SR):int(1.4*SR)], .06, .15), g)
leg(at, e('L1') - .05, rand(norm(filt(k('schluchzen'), 200, 6000))[:int(.45*SR)], .05, .2), .05)
# ---- Tropfen: einzeln hoerbar
fall = .40
for i, t in enumerate(ZT['d']): tr(t + fall, FLUR(tp[i % 2]), .26 if i < 2 else .12, 'Tropfen', -.1)
leg(at, a('H3', -.28), rand(zk[int(.2*SR):int(.5*SR)], .03, .05), .05); st_(a('H3', -.45), .5, .10); leg(at, e('H3') - .05, rand(zk[int(.5*SR):int(1.4*SR)], .03, .2), .10)
# ---- Harms verwandelt sich
h = ZT['hv']; tr(h + .52, FLUR(norm(filt(ab('klopfen', .15), 60, 1800))), .20, 'Hand an der Wand', -.2); leg(at, h + .1, rand(norm(filt(k('keuchen_mann'), 150, 4200))[int(.2*SR):int(1.5*SR)], .05, .2), .12); gelenk(h + .80, .16, 3); gelenk(h + 1.18, .20, 4, .06); gelenk(h + 1.40, .20, 2); leg(fx, h + .9, rand(KN_[:int(1.3*SR)], .1, .4), .07);
S2 = h + 2.62; schlag(sch, S2, [kurz(k('schreck_schlag_2'), 1.6), kurz(k('schrei_verzerrt_2'), 1.0), kurz(k('geigen_reissen_2'), .9), k('knochen_brechen_2')], [.9, 1.1, 1., 1.]); laut(h + 2.60, 'harms_angriff', .44, 0, .62); zah = norm(filt(ab('schnappen', .18, .01, .08), 300, 8000)); [tr(h + d, zah, .24, 'Zaehne schnappen') for d in (2.95, 3.30, 3.72)]
f2 = a('FLUCHT2'); laut(f2 - .1, 'harms_leise', .20, .2, 1.4); laut(f2 + .3, 'haus_leise', .09, 2.0, 1.4, .2); laut(f2 + .7, 'enno_leise', .09, .5, 1.4, -.2); laut(w('L3', 3, -.35), 'harms_leise', .09, 1.8, 1.2, .1)
# ---- Tuer 13 a
tr(ZT['tuer13'] - .08, FLUR(norm(filt(ab('klinke_2', .3), 100, 6000))), .28, 'Klinke 13 a'); treffer(fx, ZT['tuer13'] + .47, FLUR(norm(filt(ab('tuer_zu', .35), 60, 1800))), .16, -.2); leg(fx, ZT['tuer13'], FLUR(stueck(F('tuer_knarrt', 120, 4200), .35, .8, .05, .2)), .15, -.2)
q0 = a('KLASSE'); [laut(q0 + d, n, g, ab_, dd, p, wo='klasse') for d, n, g, ab_, dd, p in ((-.0, 'z2_leise', .14, .3, 1.4, -.4), (.75, 'z1_leise', .12, .4, 1.3, .4), (1.55, 'z3_leise', .13, .5, 1.3, -.1), (2.3, 'z4_leise', .11, .6, 1.2, .5))]; laut(e('R3'), 'z2_leise', .06, 2, .5)
kt = ZT['koepfe']; [gelenk(kt + .12 + .13*i, .13, 2, .06, (-.5, .3, 0, .5, -.3, .1)[i]) for i in range(6)]; EV.append([round(kt + .12, 3), 'Koepfe drehen'])
for i, (n, d) in enumerate((('z4_leise', .25), ('z2_leise', .55), ('z3_leise', .85), ('z1_leise', 1.1))): laut(kt + d, n, .15 + .02*i, 1.2, 1.2, (-.4, .4, 0, .2)[i], wo='klasse')
laut(ZT['rennt'] + .05, 'z_angriff', .42, 0, 1.2, wo='klasse'); leg(fx, ZT['rennt'] - .1, stueck(F('stuhl_ruecken_1', 120, 4600), .2, .5), .10, -.3)
# ---- Tuer zu, Stoesse, die Scheibe
tr(ZT['zu13'], FLUR(ab('tuer_knallt', .8, .01, .3)), .52, 'Tuer 13 a zu', -.2); BR = ZT['bruch']
for i, t in enumerate(ZT['stoss']):
    if abs(t - BR) < .02: continue
    tr(t + .01, FLUR(fa[i % 3]), .36, 'Stoss gegen die Tuer', -.15, .82 + .05*(i % 3)); leg(fx, t + .02, norm(filt(ab('klassentreffen_schlaege_schrank', .3), 60, 1400)), .15, -.1); leg(fx, t + .03, stueck(F('fenster_tuer_splittert', 1500, 8000), .0, .15, .01, .08), .02)
laut(a('L6', 1.15), 'z_angriff', .10, 1.2, 1.4, -.2); S3 = BR; schlag(sch, BR, [kurz(k('schreck_schlag_1'), 1.5), kurz(k('schrei_verzerrt_1'), 1.0), kurz(k('geigen_reissen_1'), .8), k('glas_zerbricht_1')[:int(1.4*SR)]], [.75, .85, .7, 1.]); tr(BR, FLUR(ab('glas_zerbricht_1', 1.3, .01, .5)), .55, 'Scheibe bricht', -.1); leg(fx, BR + .02, F('glas_zerbricht_3', 200, 9000)[:int(1.5*SR)], .22, .2); tr(BR + .10, ab('schnappen', .4, .01, .15), .42, 'Schnappen am Loch', -.1); laut(BR + .02, 'z_angriff', .30, .1, .8, -.2); st_(BR + .15, .4, .20)
r0 = a('SPLITTER'); [leg(fx, r0 + d, stueck(F('glas_zerbricht_2', 1200, 9000), .5 + .2*i, .35, .02, .2), .05, -.1) for i, d in enumerate((.1, .7, 1.2))]; laut(r0 + .1, 'z1_leise', .24, .4, 1.5, -.1)
tr(ZT['auf13'] + .10, FLUR(ab('klassentreffen_fluegeltuer_knallt', 1.3, .01, .6)), .40, 'Tuer fliegt auf'); laut(ZT['auf13'] + .2, 'z_angriff', .22, .8, 1.3, -.1); leg(at, a('KOMMT', 1.75), rand(norm(filt(k('keuchen_mann'), 150, 5200))[int(1.0*SR):int(1.6*SR)], .05, .2), .09)
for i, t in enumerate(ZT['ltr']): y = fall if t < a('WAHL') else fall; tr(t + y, FLUR(tp[i % 2]), (.28, .10, .10, .12, .24)[i], 'Tropfen', .1, pruef=i in (0, 4))
st_(a('L9', .25), .5, .12); laut(w('L9', 5, .42), 'harms_leise', .13, .6, .7, .1); leg(at, e('L9') + .0, rand(norm(filt(k('schluchzen'), 200, 6000))[int(1.0*SR):int(1.5*SR)], .05, .2), .06); leg(at, e('L10') - .05, rand(norm(filt(k('schluchzen'), 200, 6000))[int(2.0*SR):int(3.2*SR)], .05, .3), .055)
# ---- Sie kommen: einer nach dem anderen, jeder mit seinem Laut, langsam lauter
FOLGE_ = [('z1_leise', -.4), ('z2_leise', .0), ('harms_leise', .4), ('z3_leise', -.2), ('enno_leise', .1), ('haus_leise', .3), ('z4_leise', -.3)]
for i, t in enumerate(np.arange(ende + .15, ZT['still'] - 1.0, .92)): n, p = FOLGE_[i % 7]; laut(t, n, .07 + .15*(t - ende)/(D - ende), (.3 + .8*(i//7)) % 2.4, 1.3, p)
for i, t in enumerate(np.arange(ende + .55, ZT['still'] - .5, 1.16)): u_ = (t - ende)/(ZT['still'] - ende); treffer(fx, t, FLUR(filt(bund[i % 3][:int(.45*SR)]*np.linspace(1, 0, int(.45*SR)), 300, 3200 + 3800*u_)), .035 + .085*u_, -.25)
for t in (ende + .5, ende + 2.1, a('WAHL', .4), a('WAHL', 1.4), a('WAHL', 3.9)): leg(fx, t, norm(rand(filt(k('neonroehre'), 90, 3800)[int(.45*SR):int(.8*SR)], .005, .08)), .04, .1)
leg(fx, a('WAHL', .2), stueck(F('tuer_knarrt', 120, 3600), .35, 1.3, .1, .3), .085, .3); tr(a('WAHL', 3.35), norm(filt(ab('riegel_1', .3), 120, 6000)), .16, 'Hand am Riegel', .2, pruef=False); leg(fx, a('WAHL', 3.5), stueck(tief(F('tuer_knarrt', 120, 3600), .9), .5, 1.2, .1, .3), .07, .3)
for t in (ZT['a'], ZT['b']): tr(t, norm(filt(k('schlag_tief')[:int(.5*SR)]*np.linspace(1, 0, int(.5*SR))**2, 40, 1200)), .20, 'Antwort', (-.2 if t == ZT['a'] else .2), 1.3, pruef=False)
for q in ZT['blitz']: leg(fx, q - .03, norm(rand(filt(k('neonroehre'), 200, 6000)[int(.45*SR):int(.75*SR)], .005, .08)), .06, .1)
for i, q in enumerate(ZT['greift']): st_(q - .10, .28, .16, -.1); laut(q, ('z_angriff', 'z1_leise')[i % 2], .16, .3 + .4*i, .5, -.1); leg(fx, q + .05, stueck(F('kratzen_1', 400, 7000), .05, .25, .01, .1), .07, -.1)
# ---- Schluss: alles klingt weich aus, der Vorderste stuerzt, der staerkste Schlag klingt bis zum letzten Bild aus
S4 = ZT['schluss']; SW = ZT['schwarz']; schlag(sch, S4 + .03, [kurz(k('schreck_schlag_2'), 1.0), k('schrei_verzerrt_1'), k('geigen_reissen_2'), k('knochen_brechen_2')], [1.2, 1.4, 1.1, 1.1]); schlag(sch, SW - .36, [k('schreck_schlag_1'), k('schrei_verzerrt_2'), k('geigen_reissen_1'), k('knochen_brechen_1')], [1.7, 1.8, 1.4, 1.4]); sch[-int(.24*SR):] *= (.5 + .5*np.cos(np.linspace(0, np.pi, int(.24*SR))))[:, None]; leg(sch, S4 - .02, stueck(F('z_angriff', 60, 8000), 0, .95, .01, .1), .5)
# ---- Herzrasen von Romy und Levin: laut vorn, mit der Angst schneller, alles andere geht dabei zurueck. (Zeit, Schlaege je Minute, Kraft). Heller Schlag, damit man ihn auch am Handy hoert (dort fehlt alles unter 300 Hz)
hz = np.zeros((N, 2)); hx = ab('mensch-herzschlag_handy', .74, .012, .12); hx = norm(filt(hx, 38, 3500)); hx = norm(np.tanh(3.2*hx)*.45 + hx*.55); hx = norm(filt(hx, 38, 3500)); hx = norm(hx - .35*filt(hx, 30, 160) + 2.2*filt(hx, 300, 1800)); puls_ = np.abs(hx); puls_ = gleit(spitze(puls_, int(.09*SR)), int(.03*SR)); puls_ = puls_/puls_.max(); pz = np.zeros(N); zurueck = np.zeros(N)
for st__ in ([(9.16, 140, .60), (10.26, 125, .55), (14.56, 105, .50), (18.56, 115, .62), (21.96, 140, .85), (25.66, 150, .85)], [(30.56, 150, .75), (36.16, 112, .60), (36.77, 98, .45), (40.74, 100, .70), (42.64, 120, .85), (44.64, 112, .60), (47.44, 122, .75), (h + 1.55, 150, .95), (h + 1.65, 145, .16), (h + 1.98, 130, .05)],
    [(f2, 155, .70), (56.74, 125, .70), (62.24, 116, .85), (64.84, 110, .70), (67.84, 135, .95), (70.54, 150, .80), (BR - .95, 155, .80), (BR - .85, 150, .16), (BR - .52, 130, .05)], [(76.04, 155, .80), (79.94, 128, .75), (82.14, 112, .95), (86.64, 102, .70), (92.24, 116, .90), (96.54, 128, 1.05), (100.34, 138, 1.25), (ZT['still'] - .05, 168, 1.55), (ZT['still'] + .05, 160, .22), (ZT['still'] + .38, 140, .06)]):
    T_, M_, G_ = zip(*st__); t = T_[0]
    while t < T_[-1]: b = 60/np.interp(t, T_, M_); g = np.interp(t, T_, G_); y = tief(hx, float(np.clip(.62/b, 1, 1.35))); leg(hz, t, rand(y[:int(b*1.05*SR)], .003, .12), .35*g); i_ = max(0, int(t*SR)); q__ = puls_[:max(0, min(len(puls_), int(b*SR), N - i_))]; pz[i_:i_ + len(q__)] = np.maximum(pz[i_:i_ + len(q__)], q__*min(1, g*1.3)); t += b
    n = np.arange(N)/SR; zurueck = np.maximum(zurueck, np.interp(n, [T_[0] - .3, *T_, T_[-1] + .4], [0, *G_, 0]))
zurueck = (1 - .42*np.clip(zurueck, 0, 1))*10**(-7*pz/20)      # unter jedem Schlag tritt der Rest kurz zurueck
# ---- Spannung: nur Klangteppiche und steigende Geigen (ElevenLabs), keine Trommeln
dr = rms(filt(k('drone_dunkel'), 34, 420)[2*SR:23*SR]); te = rms(filt(k('spannung_teppich_1'), 45, 5000)[3*SR:18*SR]); te2 = rms(filt(k('spannung_teppich_2'), 45, 5000)[2*SR:25*SR]); ub = 1.5
def ring(x): n = int(ub*SR); y = x[:-n].copy(); z = np.linspace(0, 1, n); y[:n] = y[:n]*np.sqrt(z) + x[-n:]*np.sqrt(1 - z); return y
dr, te, te2 = ring(dr), ring(te), ring(te2)
def flaeche(x, t0, t1, kurve, g): n = int((t1 - t0)*SR); x = np.take(x, np.arange(n), mode='wrap'); z = t0 + np.arange(n)/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), .05, .05), g)
def geigen(t1, d, g, n='geigen_steigen_1', spitze_=8.0): x = filt(k(n), 150, 7000)[int((spitze_ - d)*SR):int(spitze_*SR)]; leg(mus, t1 - d, rand(norm(x), .4, .45), g)
flaeche(te, T0 + .3, a('RAUS', 1.6), [(T0 + .3, .5), (T0 + 1, 1), (e('H1'), .9), (a('RAUS', 1.6), 0)], .034)
flaeche(dr, a('RAUS', .6), ZT['hebt'], [(a('RAUS', .6), 0), (a('R0'), .8), (W0, 1.0), (W0 + 1.6, 1.8), (ZT['hebt'], .3)], .013); geigen(ZT['hebt'] + .1, 3.0, .07)
flaeche(te, z0 - .1, e('FLUCHT', 1.0), [(z0 - .1, .5), (z0 + .5, 1), (e('FLUCHT', -.3), 1), (e('FLUCHT', 1.0), 0)], .036)
flaeche(dr, e('FLUCHT'), S2, [(e('FLUCHT'), 0), (e('L1'), .8), (a('TROPF'), .6), (e('TROPF'), 1.0), (a('H3'), .9), (h, 1.2), (h + 1.6, 2.0), (S2, 1)], .012); geigen(S2 - .70, 2.0, .06, 'geigen_steigen_2', 9.0)
flaeche(te, S2 + .3, e('L3', .4), [(S2 + .3, .6), (f2, 1), (e('FLUCHT2'), .9), (e('L3', .4), 0)], .036)
flaeche(te2, a('TUER13'), kt + 1.5, [(a('TUER13'), .2), (q0, .9), (q0 + 2, 1.6), (e('KLASSE'), 1.2), (a('L5'), .9), (kt, 1.2), (kt + 1.5, 1.6)], .015); geigen(ZT['rennt'], 1.6, .08)
flaeche(te, ZT['rennt'], e('KOMMT', .5), [(ZT['rennt'], .8), (a('L6', 1), .8), (BR - .3, .8), (r0, .6), (a('KOMMT'), 1), (e('KOMMT'), .7), (e('KOMMT', .5), 0)], .034)
flaeche(te2, a('L8'), S4, [(a('L8'), 0), (a('BLUT'), .6), (e('BLUT'), 1.4), (a('L9'), .9), (e('NAEHER'), 1.5), (a('R6', .3), 1.0), (e('R7'), 1.4), (ZT['still'], 2.6), (S4, 2.6)], .014); flaeche(dr, a('WAHL'), S4, [(a('WAHL'), 0), (ZT['still'], 1.6), (S4, 1.6)], .013); geigen(ZT['still'] + .30, 4.2, .13, 'geigen_steigen_2', 9.0)
# ---- Stimmen: Klassenraum trocken, Flur hallt
sp = np.zeros((N, 2)); fl = int(a('TUERZU')*SR)
for nme, g, pan in (('harms', 1.0, .05), ('romy', 1.0, .04), ('levin', 1.0, -.05), ('enno', 1.0, .05)):
    x = sf.read(f'{B}/spur_{nme}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75); y = x.copy(); y[fl:] = 0; v = x - y
    x = hall(y, .40, 3600, .07)[:N] + hall(v, .75, 2800, .11)[:N]; sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*g
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .5*np.clip(h/.05, 0, 1); d2 = 1 - .90*np.clip(gleit(spitze(h, int(.45*SR)), int(.12*SR))/.04, 0, 1)
HG = (fx*(-.1 + 1.1*duck[:, None]) + at*duck[:, None] + mus*d2[:, None])*zurueck[:, None]; hz *= (-.2 + 1.2*duck[:, None])
# vor jedem Schreck klingt alles weich aus (Kurve in Dezibel, kein Abreissen), ein leiser Rest Raum bleibt
def ausklang(z, t, dauer, blende, rest_db): q = np.arange(N)/SR; u = np.clip((q - (t - dauer - blende))/blende, 0, 1); d = rest_db*(.5 - .5*np.cos(np.pi*u)); d[q > t + .02] = 0; z *= 10**(d/20)[:, None]
[ausklang(HG, q, d, b_, -23) for q, d, b_ in ((S1, .50, .40), (S2, .72, .45), (S3, .52, .40), (S4, .66, .50))]; [band(regen, q - .9, q + .05, .0022, .4, .05, HG) for q in (S1, S2, S3, S4)]; stille(sp, S1, .56, .12, .15, .3)
q_ = np.arange(N)/SR; vh = 10**(np.interp(q_, [s0 - .16, s0 - .10, s0 - .012, s0, s0 + .9, s0 + 1.6], [0, -13, -13, 0, 0, 0])/20)[:, None]; HG *= vh; hz *= 10**(np.interp(q_, [s0 - .16, s0 - .10, s0 + .5, s0 + 1.6], [0, -13, -9, 0])/20)[:, None]      # kurzer Atem vor dem Stuhl, dann trifft er frei
leg(HG, S4 - .72, rand(norm(filt(k('keuchen_frau'), 200, 4200))[int(1.0*SR):int(1.55*SR)], .12, .2), .018)      # nur noch ein leiser Atem
# jedes Wort bleibt verstaendlich: zu leise Woerter bis 6 dB hoch, unter verdeckten Woertern gehen Geraeusche und Herz kurz bis 10 dB zurueck (Schreie bleiben, wie sie sind)
hub, ab_ = np.zeros(N), np.zeros(N); pg = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); BD = [(filt(sp.mean(1), *q), filt((HG + hz).mean(1), *q)) for q in ((300, 1500), (1500, 4000), (4000, 9000))]
for q, z in Z.items():
    W_ = [(x['a'] - (.25 if i == 0 else .05), x['b'] + .03) for i, x in enumerate(z.get('w') or []) if x['t'] != 'Ah!']; I_ = [slice(max(0, int(u*SR)), int(v_*SR)) for u, v_ in W_]
    if not I_: continue
    pw = [pg(sp.mean(1)[i]) for i in I_]; mitte = np.median(pw)
    for i, x in zip(I_, pw): lift = np.clip(mitte - 4 - x, 0, 6); hub[i] = np.maximum(hub[i], lift); ab_[i] = np.maximum(ab_[i], np.clip(max(z_ - (pg(v_[i]) + lift - pg(h_[i])) for (v_, h_), z_ in zip(BD, (15, 18, 14))), 0, 10))
glatt = lambda x: gleit(gleit(spitze(x, int(.06*SR)), int(.07*SR)), int(.05*SR)); sp *= 10**(glatt(hub)/20)[:, None]; ab_ = 10**(-glatt(ab_)/20)[:, None]; HG *= ab_; hz *= ab_
m = sp*.92 + HG + hz
L_ = moment(m); gz = np.percentile(L_, 72) - 1.2; zu = np.minimum(0, gz - L_); zu = -spitze(-zu, 21); zu = gleit(zu, 15); m *= 10**(np.interp(np.arange(N)/480, np.arange(len(zu)), zu)/20)[:, None]      # einzelne laute Spitzen etwas zurueck, damit der Schreck heraussticht
# der letzte Schreck ist klar der staerkste: weniger Tiefbass (der frisst nur Platz), dichter, gut 2 dB ueber allen anderen
i4 = int((S4 - .14)*SR); l3 = moment(sch[:i4]).max(); sch[:int(10*SR)] *= .92; y = sch[i4:]; y = y - .65*np.stack([filt(y[:, c], 20, 170) for c in (0, 1)], 1); y = np.tanh(3*y/np.abs(y).max()); sch[i4:] = y*10**((l3 + 1.6 - moment(y).max())/20)
e_ = np.sqrt(np.clip(N/SR - .016 - np.arange(N)/SR, 0, .195)/.195)[:, None]; m *= e_; sch *= e_      # die letzten 0,2 s klingen bis auf null aus, kein harter Schnitt am Schluss
assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); json.dump(sorted(EV), open(B + '/ereignisse.json', 'w')); os.makedirs(B + '/pruef', exist_ok=True)
for q, (x, E_) in PR.items(): sf.write(f'{B}/pruef/{q}.wav', x, SR, subtype='FLOAT'); json.dump(sorted(E_), open(f'{B}/pruef/{q}.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); S_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(S_(sp, z)*.92) - db(S_(HG, z)):.0f}" for q, z in Z.items() if z.get('w'))); print('Stimme zu Musik dB:', ' '.join(f"{q}:{db(S_(sp, z)*.92) - db(S_(mus*d2[:, None], z)):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(S_(sp, z)):.0f}" for q, z in Z.items() if z.get('w')))
print('Herz zu Stimme dB:', ' '.join(f"{q}:{db(S_(sp, z)*.92) - db(S_(hz, z)):.0f}" for q, z in Z.items() if z.get('w'))); print('Schreck', *[round(float(q), 3) for q in (S1, S2, S3, S4 + .03)]); print('Ohne Stimme dB:', ' '.join(f"{q}:{db(S_(HG, z)):.0f}" for q, z in Z.items() if not z.get('w')))
