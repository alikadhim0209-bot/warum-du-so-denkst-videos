"""Ton fuer "SCP-096, der Scheue": Stimmen und nur echte ElevenLabs-Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Tonhoehe, Hall; keine Musikdateien; neu erzeugt nur das Weinen weinen_mann_2 und Ronjas Schrei schrei_ronja, beide ElevenLabs).
Kern: der Schrei kommt aus dem Handy und genau zwoelf Sekunden spaeter durch das Tal ans Fenster; ab 48.46 wird daraus Weinen; er hoert am Handy bei 78.6 auf, am Fenster bei 90.6. Beim Sitzen (2:02 bis 2:10,7) weint es noch einmal und bricht ab.
KL=<klaenge> NEU=<neue klaenge> python3 film/ton-scp096.py <build> -> roh.wav, schreck.wav, fx.wav, ereignisse.json"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from schritte import lade, filt, treffer, anschlag, Schritte, SR
import atem as AT
from schreckton import schlag, stille as leer
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); NEU = os.environ.get('NEU', KL); WPD, WMIN, WMAX = 13, .034, .062; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; SC = ZT['s'] + [D]; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t)); _k = {}
def k(n):
    if n not in _k: f = f'{KL}/{n}.ogg'; x = lade(f if os.path.exists(f) else f'{NEU}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def ab_(n, d, vor=.02, ein=.002, aus=.15): i = anschlag(k(n)); return norm(st(n, max(0, i - vor), min(len(k(n))/SR, i + d), ein, aus))
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); amb = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); sch = np.zeros((N, 2)); wes = np.zeros((N, 2)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def lauf(x, ab, n, ub=.6):   # laeuft endlos weiter, an der Naht ueberblendet
    u = int(ub*SR); y = x.copy(); q = np.linspace(0, 1, u); y = np.concatenate([y[u:-u], y[-u:]*np.sqrt(1 - q) + y[:u]*np.sqrt(q)]); return np.take(y, int(ab*SR) + np.arange(n), mode='wrap')
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); q = t0 + np.arange(n)/SR; leg(z, t0, rand(lauf(x, ab, n)*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
T1, T2, T3, T4 = ZT['T1'], ZT['T2'], ZT['T3'], ZT['T4']; F0, F1 = schn(40.3), schn(a('F5', -.1)); G0, G1 = schn(a('R10', -.22)), 92.12   # Fenster offen
innen = lambda t: 0
# ---- Raum: Projektor surrt, Ofen, Uhr; Wind am offenen Fenster und nach dem Bruch
PZ = [T3 + 8.20, T3 + 8.48, T3 + 8.74]   # Projektorlampe zuckt zweimal und geht aus
pr = rms(filt(k('projektor_laeuft_1'), 140, 7000)); of = rms(filt(k('turm_ofen'), 160, 5000)); uh = rms(filt(k('wanduhr'), 250, 7000)); wi = rms(filt(k('wind'), 110, 1500)); stu = rms(filt(k('turm_sturm'), 90, 2600))
teppich(amb, pr, 0, D, [(0, 1), (16.9, 1), (16.95, .55), (26.1, .55), (26.2, 1), (T1 - .9, .9), (T1, .5), (F0, .8), (F0 + .05, .3), (T2, .3), (F1, .3), (F1 + .05, .8), (T3 - .1, .7), (T3, .5), (PZ[2], .5), (PZ[2] + .45, 0), (T4, 0), (T4 + .05, .3), (T4 + 1.3, .7), (D, .7)], .0070, 1, .2)
teppich(amb, of, 0, T3, [(0, 1), (T2 - 2, .8), (T2, .3), (F1, .6), (T3, .6)], .0045, 2, -.5); teppich(amb, uh, 0, T3, [(0, .5), (12, .8), (14.2, 1.3), (15.3, .7), (33, .6), (F0, .4), (F1, .5), (75.5, 1.4), (78, 1.3), (80, .3), (T3 - 3, .8), (T3, 1)], .0042, .3, -.3)
for t0, t1 in ((F0, F1), (G0, G1)): teppich(amb, wi, t0, t1, [(t0, .8), (T2 - .5, .35), (T2, .8), (t1, .9)] if t0 == F0 else [(t0, .9), (t1, 1.1)], .0078, 5, 0, .10, .15)
teppich(amb, stu, T3, D - .02, [(T3, 0), (T3 + 1.5, .9), (T3 + 7, .8), (T3 + 9, 1), (ZT['HAND'], .7), (T4 - 1.6, .06), (T4, .06), (T4 + 1.4, 1.3), (D, 1.0)], .0100, 3, .3)
# ---- Handlung
kl = filt(k('dia_wechsel_1'), 90, 9000); kl = norm(rand(kl[max(0, int((anschlag(kl) - .02)*SR)):][:int(1.0*SR)], .002, .2))
for t, g in ((ZT['k'][0], .22), (ZT['k'][1], .20), (w('R1', 5, -.4), .15)): tr(t, kl, g, 'Klack: naechstes Dia', .1)
hz = ab_('schritt_holz_2', .22); pa = norm(filt(st('papier', .2, .7, .02, .2), 600, 7000)); so = lambda t, g, p=0.: leg(fx, t, norm(filt(st('stoff', .85, 1.35, .03, .2), 300, 5000)), g, p)
so(18.42, .05); leg(fx, 18.20, norm(filt(kl[int(.02*SR):int(.3*SR)], 700, 7000)), .06); tr(22.55, ab_('foto_druck_1', .30), .07, 'Handy macht das Foto', -.1); tr(25.05, norm(filt(kl[:int(.4*SR)], 200, 6000)), .15, 'Dia sitzt im Schacht'); tr(26.15, kl, .24, 'Projektor wirft das Bild')
hv = ab_('handy_vibriert', .28, aus=.1)
tr(38.92, ab_('klinke_2', .45), .13, 'Fenstergriff dreht', -.2); leg(fx, 39.28, norm(rand(filt(k('klassentreffen_fenster_auf'), 150, 6000)[:int(1.2*SR)], .05, .3)), .10, -.2); tr(54.62, ab_('klinke_3', .4), .10, 'Fenster zu', -.3); tr(79.76, ab_('klinke_2', .45), .13, 'Fenstergriff dreht, hastiger', -.2); leg(fx, 79.95, norm(rand(filt(k('klassentreffen_fenster_auf'), 150, 6000)[:int(1.0*SR)], .03, .3)), .11, -.2); tr(92.10, ab_('klinke_3', .4), .13, 'Fenster zu', -.3)
so(63.6, .04); tr(69.46, norm(filt(hz, 700, 7000)), .05, 'Finger an der Nadel'); tr(69.98, norm(filt(ab_('schritt_absatz_2', .10, aus=.05), 900, 8000)), .05, 'Nadel loest sich aus dem Holz'); so(70.05, .04)
S = Schritte(KL); L = json.load(open(B + '/schritte.json')); EV += S.setze(fx, [q for q in L if q[1] == 'ronja' and not T3 < q[0]], boden='holz', laut=.080)
# rennt im Schnee: jeder Tritt genau auf dem Bild (Zeiten aus TRI() im Film), dazu das Rauschen dazwischen
tief = norm(filt(ab_('schritt_holz_3', .30), 38, 420))
for i, t in enumerate(q for q in ZT['tritte'] if 83.85 < q < 85.89): S.setze(fx, [[t, 'wesen', 'Left' if i % 2 else 'Right', 'x', 'rennen']], boden='schnee', laut=.27); tr(t, tief, .24, 'Tritt im Schnee', .1)
# Blut: nasses Klatschen genau beim Zupacken, zwei Nachspritzer, dann einzelne Tropfen
bl = norm(ab_('splat_blut', .5, aus=.2)); na = norm(filt(st('kauen_nass_1', .66, .84, .004, .10), 200, 7000)); FA = ZT.get('FASS', 110.769)
GR = T3 + 2.70; R1, R2, R3 = ZT['RUCK']; bt = np.interp(np.arange(0, len(bl) - 1, .62), np.arange(len(bl)), bl)   # drei Schuebe, jeder genau auf dem Ruck: Spritzer, mehr, der grosse Schwall
kn_ = [norm(filt(ab_(f'knochen_brechen_{q}', .35), 120, 7000)) for q in (1, 2)]; nz_ = [norm(filt(ab_(f'kauen_nass_{q}', .5, aus=.2), 150, 7000)) for q in (1, 2, 3)]
tr(R1, na, .60, 'Erster Ruck: ein paar Tropfen', -.1); leg(fx, R1, kn_[0], .30); leg(fx, R1 + .02, bl, .42, -.15)
tr(R2, bl, 1.10, 'Zweiter Ruck: mehr Blut', -.15); leg(fx, R2, kn_[1], .42); leg(fx, R2 + .02, na, .55, -.2); leg(fx, R2 + .02, bt, .40, -.1); tr(R2 + .16, bl, .28, None, -.3, 1.2)
tr(R3, bl, 1.9, 'Dritter Ruck: der grosse Schwall', -.1); leg(fx, R3 + .02, bt, 1.6, -.1); leg(fx, R3, kn_[1], .55); leg(fx, R3 + .03, na, .45, -.2); tr(R3 + .30, bl, .9, 'Nachspritzer', .1, 1.15); tr(R3 + .48, bl, .40, None, -.3, .85)
leg(fx, GR, norm(filt(st('stoff', .85, 1.35, .03, .2), 200, 5000)), .13, 0); leg(fx, T3 + 3.15, norm(filt(st('stoff', .85, 1.35, .03, .2), 200, 5000)), .12, 0); [leg(fx, T3 + x_, nz_[q], .05, -.1) for x_, q in ((4.65, 0), (5.42, 1), (6.55, 2))]
tr(ZT['hf'], norm(filt(ab_('schritt_holz_2', .25), 350, 8000)), .24, 'Handy faellt auf den Boden', -.1); tr(ZT['hf'] + .16, norm(filt(ab_('schritt_absatz_2', .12, aus=.06), 700, 8000)), .10, None, -.1)
for i, q in enumerate(q[0] for q in json.load(open(B + '/schritte.json')) if q[1] == 'wesen' and T3 < q[0] < T3 + 8): tr(q, norm(filt(ab_('schritt_holz_3', .30), 40, 1400)), .16, 'Schwerer Schritt' if i == 0 else None, .35 - .12*i)
tp_ = ab_('wassertropfen_1', .22, aus=.12)
for i, (t, g) in enumerate(((T3 + 4.62, .060), (T3 + 4.94, .050), (T3 + 5.60, .070), (T3 + 5.80, .055), (T3 + 7.05, .075), (T3 + 7.38, .060), (T3 + 7.75, .070), (118.62, .075), (119.52, .06), (120.95, .07), (122.9, .055), (124.75, .045), (127.6, .04), (129.9, .035))): tr(t, tp_, g, 'Tropfen' if g > .05 else None, -.2, .78 + .05*(i % 3))
rs = k('rennen_schnee_schwer_1'); r0 = schn(a('lauf')); teppich(wes, rms(filt(rs, 60, 5000)), r0, schn(a('R11')), [(r0, .7), (r0 + 1, 1), (r0 + 2, .6)], .022, .5, 0, .02, .08); teppich(wes, rms(filt(rs, 50, 900)), schn(a('F9')), T3 - 1.0, [(schn(a('F9')), .1), (96, .35), (a('R14'), .9), (T3 - 1.0, 1.4)], .020, 1.5, .4, .5, .05)
rg = ab_('riegel_2', .5); leg(fx, 94.17, norm(filt(rg, 400, 6000))[:int(.12*SR)], .06, .3); tr(94.42, rg, .30, 'Riegel schlaegt an', .3); tr(95.02, ab_('koerper_faellt_1', .4), .13, 'Schulter gegen die Tuer', .3)
tr(99.02, norm(filt(kl[:int(.5*SR)], 300, 7000)), .14, 'Dia herausgezogen')
kr = filt(k('kratzen_1'), 900, 9000); i0 = anschlag(kr); kr = norm(kr[int(max(0, i0 - .02)*SR):]); x0 = 99.72
leg(fx, x0, rand(lauf(kr, 0, int(1.60*SR), .05), .01, .06), .13); tr(101.9, norm(filt(hz, 500, 6000)), .05, 'Nadel abgelegt')
nz = ZT['ges'][0]
tr(104.2, hv, .20, 'Handy vibriert', .1)
for i in range(1, len(ZT['ges'])): tr(ZT['ges'][i], hv[:int(.11*SR)] if i > 2 else hv[:int(.2*SR)], .13 + .012*i, 'Handy vibriert', 0)
# ---- Lampen fallen aus: dumpfes Klacken, kommt naeher
la = ab_('stromausfall_1', .5); lk = ab_('lichtschalter_2', .3)
for t, g in zip(PZ, (.05, .05, .08)): tr(t, norm(filt(lk, 150, 5000)), g, 'Projektorlampe geht aus' if t == PZ[2] else None, .15)
for i, t in enumerate(ZT['lampen']):
    if t > 84.1: n = (i - 1)/8; tr(t, norm(filt(la, 60, 700 + 3500*n)), .05 + .13*n, f'Lampe {i} faellt aus' if n > .1 else None, -.4)
# ---- Der Schrei: am Handy (Lautsprecher) und zwoelf Sekunden spaeter durchs Tal
s0 = k('schrei_tal_1'); s0 = s0[max(0, int((anschlag(s0) - .02)*SR)):]; tel = rms(np.tanh(2.5*filt(rms(s0)*.4, 480, 3300))); tal = rms(hall(filt(s0, 180, 2300), 2.6, 1500, .55)); tal = tal[:len(s0)]
p0, p1 = a('schrei'), 78.6
teppich(wes, tel, p0, p1, [(p0, 1.7), (31.3, 1.4), (36.3, 1.2), (36.9, .72), (F0 - .3, .72), (F0 + .3, .30), (41.2, .10), (T2, .10), (T2 + 1, .35), (F1, .4), (F1 + .1, .10), (p1, .10)], .040, 0, .15, .01, .02)
def offen(t): return (F0 <= t < F1) or (G0 <= t < G1)
WE0 = 48.46   # ab hier ist es kein Schreien mehr, sondern Weinen: am Fenster kurz vor "Das ist vier Kilometer weg"
q0, q1 = p0 + 12, p1 + 12; ts = np.arange(int((q1 - q0)*SR))/SR + q0; of_ = np.array([1. if offen(t) else 0. for t in np.arange(q0, q1, .01)]); of_ = np.interp(ts, np.arange(q0, q1, .01), uniform_filter1d(of_, 14))
rein = lauf(tal, 0, len(ts)); dum = rms(filt(rein, 90, 520)); hk = np.interp(ts, [q0, q0 + 2.2, WE0 - .5, WE0 + .1, 80, G0 + .1, 84, 86, q1], [1.0, 1.1, .85, .10, .10, .25, .9, .9, .9]); leg(wes, q0, rand((rein*of_ + .30*dum*(1 - of_))*hk, .005, .05), .046, -.35)
# ---- Das Wesen am Haus
# Sie wehrt sich und schreit (schrei_ronja, ElevenLabs), der letzte Schrei reisst beim dritten Ruck ab; dazwischen sein Atem, tief und nah
ro_ = k('schrei_ronja'); ro_ = rms(ro_)
for t0, x0, x1, g, o_ in ((GR + .16, .02, 1.05, .060, .30), (R1 + .10, 1.42, 2.28, .066, .12), (R2 + .08, 4.12, 4.12 + R3 - R2 - .07, .078, .012)):
    x = rand(filt(ro_, 180, 9000)[int(x0*SR):int(x1*SR)], .04 if t0 < R1 else .012, o_); leg(wes, t0, hall(np.pad(x, (0, int(.45*SR))), .7, 3200, .12), g, -.15)
sh = k('schrei_haende_1'); lz = rms(filt(k('atem_schacht_2'), 70, 2600)); lz = np.interp(np.arange(0, len(lz) - 1, .72), np.arange(len(lz)), lz); s6 = schn(a('sitzt', -.12)); teppich(wes, lz, s6, T4 - 1.55, [(s6, .5), (s6 + 1, 1), (a('F12'), 1.1), (ZT['HEB'], 1.2), (ZT['HEB'] + .4, .05), (T4 - 1.6, .05)], .015, .3, -.3)
teppich(wes, lz, T3 + 1.0, T3 + 7.7, [(T3 + 1.0, .5), (T3 + 1.7, .8), (T3 + 1.95, .22), (GR - .05, .22), (GR + .1, 1.1), (R1, 1.2), (R3, 1.0), (R3 + .7, 1.7), (T3 + 7.7, .5)], .017, 2.4, .25, .3, .25)
# ---- Das Weinen (weinen_mann_2): Schluchzer ohne die Luecken aneinander, etwas tiefer und langsamer, Lautstaerke angeglichen, damit es auch in kurzen Sprechpausen da ist
wm = filt(lade(f'{NEU}/weinen_mann_2.ogg' if os.path.exists(f'{NEU}/weinen_mann_2.ogg') else f'{KL}/weinen_mann_2.ogg'), 170, 7000); wm = np.interp(np.arange(0, len(wm) - 1, .93), np.arange(len(wm)), wm); hp = lambda x: filt(x, 300)
wst = lambda t0, t1: rand(wm[int(t0/.93*SR):int(t1/.93*SR)], .04, .25)
WT = dict(A=(.30, 4.45), B=(4.80, 7.45), C=(8.55, 11.0), D=(12.85, 16.3), E=(16.3, 19.9), d=(13.42, 16.3), a=(.86, 4.45))   # kleine Buchstaben: ohne das Einatmen davor
def kette(folge, n, luft=-.12):   # Schluchzer in dieser Reihenfolge, leicht ueberlappt
    y = np.zeros(n + 6*SR); i = q = 0
    while i < n: x = wst(*WT[folge[q % len(folge)]]); y[i:i + len(x)] += x[:len(y) - i]; i += len(x) + int(luft*SR); q += 1
    e_ = np.sqrt(np.clip(uniform_filter1d(hp(y)**2, int(.35*SR)), 0, None)); return (y*(np.maximum(e_, .12*e_.max())**-.65))[:n]
wei = np.zeros((N, 2)); wfl = np.zeros(N)   # wfl: wo geweint wird, 1 = voll
def weint(t0, t1, folge, art, aus, pan, luft=-.12):
    n = int((t1 - t0)*SR); x = kette(folge, n, luft); x = np.tanh(2.2*filt(rms(x)*.4, 420, 3300)) if art == 'handy' else hall(filt(x, 200, 3600), 2.0, 2200, .35)[:n] if art == 'tal' else hall(filt(x, 180, 5500), 1.1, 3000, .25)[:n]
    h_ = hp(x); l_ = np.sqrt((h_**2).mean()); leg(wei, t0, rand(x/l_, .06, aus), 1., pan); wfl[int(t0*SR):int(t0*SR) + n] = 1
weint(WE0, F1 - .02, 'daE', 'tal', .05, -.25); weint(F1, p1, 'EBDACE', 'handy', .02, .15); weint(G0, q1, 'EDABC', 'tal', .02, -.3); weint(schn(a('sitzt', -.12)), ZT['HEB'], 'ACBD', 'raum', .015, -.25, .05)
leg(wes, ZT['HAND'] + .05, norm(rand(wm[int(1.0/.93*SR):][:int(.85*SR)], .02, .25)), .075, -.2)
nd = ab_('schritt_absatz_2', .10, aus=.05); tn = SC[SC.index(schn(T3 + 9.15))]; leg(fx, tn, norm(rand(filt(k('nadel_gitter')[:int(1.0*SR)], 500, 7000), .01, .4)), .05, .2)
# ---- Atem: nur wo man ihn sieht
ein, aus = AT.zerlege(lade(f'{KL}/keuchen_frau.ogg')); r = np.random.default_rng(4)
def puste(t, d, g): s, m = aus[int(r.integers(len(aus)))]; s = filt(s, 350, 4200); leg(at, t + d*.45 - m/SR, s, g); s, m = ein[int(r.integers(len(ein)))]; s = filt(s, 400, 5000); leg(at, max(0, t - .32 - m/SR), s, g*.45)
stumm = lambda t, d: any(z.get('w') and z['a'] - .05 < t + d*.5 < z['b'] for z in Z.values())
for t, d, g in [(28.05, .5, .07), (35.95, .5, .05)] + [(q[0], q[1], .055) for q in ZT['hauch']] + [(92.98, .3, .10), (93.6, .3, .11), (94.75, .5, .11), (95.35, .5, .11), (95.85, .4, .09), (98.0, .5, .08), (98.6, .5, .08), (99.3, .4, .06), (101.4, .5, .05), (103.7, .5, .06), (104.62, .3, .09), (109.75, .3, .035)]:
    if not stumm(t, d): puste(t, d, g)
# ---- Spannung: tiefer Ton, Brummen, steigende Geigen, Herzschlag; vor jedem Schreck reisst alles ab
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)]); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
ST = T4 - 2.0
for i, (t0, t1, g) in enumerate([(.05, T1 - .95, .012), (T1 + 1.6, T2 - 1.4, .013), (T2 + 2.2, 78.6, .013), (78.6, T3 - .75, .019), (T3 + 8.0, ST, .017)]): teppich(mus, tp[i % 2], t0, t1, [(t0, .5), (t0 + 1.5, .8), (t1, 1.3)], g, 2 + i, 0, .4, .08); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.7, 3*i, 0, .3, .06)
teppich(mus, dr, GR + .1, R3 + .1, [(GR + .1, .7), (R1, 1.1), (R3 + .1, 1.6)], .022, 4, 0, .5, .05); teppich(mus, tp[1], GR + .1, R3 + .05, [(GR + .1, .4), (R3 + .05, 1.3)], .012, 9, 0, .6, .04)
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), .8, .06), g)
bis(ge[0], 18, T1 - .95, .012); bis(ge[1], 33, T2 - 1.4, .006); bis(ge[0], 66, 77.3, .009)
bis(ge[1], 84, 95.9, .010); bis(ge[0], 98, T3 - .75, .018); bis(ge[1], 125, ST, .018); bis(ge[0], GR + .2, R3, .016)
# Herzklopfen wie im eigenen Kopf: Aufnahmen mit hoerbarem Schlag auch auf dem Handy (nicht unter 2500 Hz abschneiden), ganz vorn; je Angststelle eine Fahrt
her = np.zeros((N, 2)); RAS, SCHL = 'herzrasen_handy', 'herzschlag_handy'
for n_, t0, t1, g, kurve in ((SCHL, 20.5, T1 - .95, .30, (.6, 1)), (RAS, 32, 36.55, .46, (.8, 1)), (RAS, 36.55, T2 - 1.4, 1.0, (.92, 1)), (RAS, 43.4, 54.3, .34, (1, .7)), (SCHL, 77.0, 83.9, .34, (.7, 1)), (RAS, 83.95, 86.05, .95, (1, .9)), (RAS, 86.05, 95.9, .46, (.85, 1)), (RAS, 95.9, T3 - .75, .56, (.85, 1)), (RAS, GR + .2, R3 + .05, .42, (.7, 1)), (SCHL, 120.4, ST, .60, (.75, 1))):
    m_ = int((t1 - t0)*SR); x = np.resize(k(n_), m_); leg(her, t0, rand(x*np.linspace(*kurve, m_), .25, .05), g)
for z, g in ((mus, .45), (amb, .75), (at, .7)): z *= np.interp(np.arange(N)/SR, [36.2, 36.7, T2 - 1.4, T2 - 1.2], [1, g, g, 1])[:, None]   # hier traegt das Herz die Spannung
for t, d in ((T1, .90), (T2, 1.35), (T3, .75), (T4, 2.0)): leer(mus, t, d, .04); leer(her, t, d, .04); leer(at, t, min(d, .7), .5)
leer(fx, T3, .78, .10, .10); leer(wes, T3, .78, .10, .06); leer(amb, T3, .72, .30, .3); leer(amb, T4, 1.6, .25, .35); leer(amb, GR, .70, .25, .3)
leg(amb, T4 - 1.45, norm(rand(filt(k('diele_knarrt')[int(.2*SR):int(1.3*SR)], 200, 2600), .1, .3)), .010, -.3)
wes *= np.interp(np.arange(N)/SR, [R1 - .06, R1 - .02, R1 + .08, R1 + .12, R2 - .06, R2 - .02, R2 + .06, R2 + .10, R3 - .06, R3 - .03, R3 + .42, R3 + .75], [1, .4, .4, 1, 1, .4, .4, 1, 1, .2, .2, 1])[:, None]   # der Schrei macht dem Klatschen Platz
# ---- Schreckmomente
kurz = lambda x: x[max(0, int((anschlag(x) - .03)*SR)):][:int(3.2*SR)]
def schreck(t, L, g, halten, weg, laut=None): z = np.zeros((N, 2)); schlag(z, t, [kurz(k(q) if isinstance(q, str) else q) for q in L], laut or [.65] + [1]*(len(L) - 1)); z = np.tanh(z*3.2)*.32; q = np.arange(N)/SR; z *= np.interp(q, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
sh_ = norm(rand(filt(sh, 120, 10000)[max(0, int((anschlag(sh) - .02)*SR)):][:int(3*SR)], .002, .4)); i5 = int(np.argmax(np.diff(np.cumsum(s0**2)[::SR//10], prepend=0)[:-25]))*SR//10; tl = norm(rand(hall(filt(s0[i5:i5 + int(2.5*SR)], 150, 6500), 1.6, 3000, .35), .002, .6)); holz = norm(filt(ab_('fenster_tuer_splittert', 1.6, aus=.5), 90, 9000))
schreck(T1, ['schreck_schlag_1', 'geigen_reissen_1', 'schrei_verzerrt_2', 'knochen_brechen_1'], .84, .55, .9)
schreck(T2, ['schreck_schlag_2', tl, 'geigen_reissen_2', 'schrei_verzerrt_1'], .88, .60, 1.0, [.6, 1.3, .7, .7])
schreck(T3, ['schreck_schlag_1', holz, 'fenster_tuer_splittert', 'turm_schrei', 'geigen_reissen_2'], .92, .55, 1.0, [.8, 1.4, 1, 1, .8])
schreck(GR, ['schreck_schlag_2', 'geigen_reissen_1', 'knochen_brechen_1'], .98, .22, .55, [.8, 1, .8])
schreck(T4, ['schreck_schlag_2', sh_, 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_2', 'schrei_verzerrt_2', tl], 1., 1.40, .5, [.7, 1.5, 1.0, 1, 1.1, .8, 1.1])
for i, q in enumerate(q for q in L if q[1] == 'wesen' and q[0] > T4): sx = norm(filt(ab_('schritt_holz_3', .30), 40, 2600)); tr(q[0], sx, .42 - .08*i, 'Das Wesen rennt hinaus', .2 + .2*i)
teppich(wes, rms(filt(rs, 70, 3000)), T4 + 2.0, D - .05, [(T4 + 2.0, 1), (D, .15)], .030, .5, .5, .05, .3); leg(wes, T4 + 1.9, rand(rms(filt(s0[i5:i5 + int((D - T4 - 1.95)*SR)], 180, 1800)), .3, .4), .020, .5)
for t, n in ((T1, 'Das Gesicht wird scharf'), (T2, 'Der Schrei kommt an'), (T3, 'Die Tuer bricht'), (GR, 'Seine Finger schliessen sich'), (T4, 'Es faehrt herum')): EV.append([round(t, 3), n])
# ---- Stimmen
sp = np.zeros((N, 2))
for n_, gn, pan in (('ronja', 1.05, 0), ('flo', 1.05, .10)):
    x = sf.read(f'{B}/spur_{n_}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x))))
    if n_ == 'ronja': x = hall(filt(x, 80), .30, 3200, .08)[:N]
    else: E0 = (x**2).sum(); y = filt(x, 320, 3700); y = np.tanh(y*4)/4; x = hall(y*np.sqrt(E0/(y**2).sum()), .22, 3000, .10)[:N]   # aus dem Handylautsprecher auf dem Tisch
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*gn
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)
b = uniform_filter1d(np.clip(maximum_filter1d(h, int(.4*SR))/.03, 0, 1), int(.25*SR)); md = 1 - .84*b; wd = 1 - .80*b; hd = 1 - .72*b; sch *= (1 - .75*np.clip(h/.045, 0, 1))[:, None]
# das Weinen richtet sich nach Stimme und Rest: in den Pausen klar davor, unter den Worten 9 dB leiser als die Stimme (beides ab 300 Hz)
HG = fx*(.45 + .55*duck[:, None]) + amb*(1 - .45*b)[:, None] + wes*wd[:, None] + at*duck[:, None] + mus*md[:, None] + her*hd[:, None]
env = lambda x, d: np.sqrt(np.clip(uniform_filter1d(hp(x.mean(1))**2, int(d*SR)), 0, None)); vo = np.interp(np.arange(N), np.arange(0, N, 480), maximum_filter1d(env(sp*.92, .5)[::480], 60)); re_ = env(HG - fx*(.45 + .55*duck[:, None]) - her*hd[:, None]*(np.arange(N)/SR > 120)[:, None], .8)
kern = np.interp(np.arange(N)/SR, [WE0 - .1, WE0, F1 - .05, F1 + .3], [0, 1, 1, 0]); wp = np.clip(re_*10**((WPD + 4*kern)/20), WMIN + .046*kern, WMAX + .040*kern); wu = np.minimum(vo*10**((-12 + 1.5*kern)/20), wp); worte = np.zeros(N)
for z in Z.values():
    for x in z.get('w', []): worte[int((x['a'] - .03)*SR):int((x['b'] + .03)*SR)] = 1
spr = uniform_filter1d(worte, int(.07*SR)); wg = wp**(1 - spr)*np.maximum(wu, 1e-4)**spr
WK = [(0, 1), (83.8, 1), (84.2, .7), (86, .7), (86.4, 1.2), (90.5, 1.2), (91, 1), (N/SR, 1)]; wg *= np.interp(np.arange(N)/SR, *zip(*WK)); wei *= wg[:, None]
sz = np.interp(np.arange(N)/SR, [121, 122], [0, 1]); hz_ = env(her*hd[:, None], .05); hz_ = maximum_filter1d(hz_, int(.05*SR)); wei *= (1 - sz*(1 - .45*(1 - .6*uniform_filter1d(np.clip(hz_/.02, 0, 1), int(.03*SR)))))[:, None]   # beim Sitzen traegt das Herz: das Weinen bleibt darunter und macht jedem Schlag Platz
HG = HG + wei; sf.write(B + '/weinen.wav', wei, SR, subtype='FLOAT'); sf.write(B + '/stimme.wav', sp*.92, SR, subtype='FLOAT')
m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
ber = lambda z, t0, t1: ' '.join(f'{20*np.log10(np.sqrt((z[int(t*SR):int((t + .1)*SR)]**2).mean()) + 1e-9):.0f}' for t in np.arange(t0, t1, .1))
for n_, z in (('fx', fx), ('wes', wes), ('mus', mus), ('amb', amb), ('sch', sch)): print(n_, 'Lauf', ber(z, 83.8, 86), '| Blut', ber(z, T3 + 2.4, T3 + 7.6))
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/herz.wav', her*hd[:, None], SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); f_ = fx + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); R = [(q, int(z['a']*SR), int(z['b']*SR)) for q, z in Z.items() if z.get('w')]
print('Abstand Stimme zu allem dB:', ' '.join(f'{q}:{db(sp[i:j]*.92) - db(HG[i:j]):.0f}' for q, i, j in R)); print('Musik unter Stimme dB:', ' '.join(f'{q}:{db(sp[i:j]*.92) - db((mus*md[:, None])[i:j]):.0f}' for q, i, j in R)); print('Raum unter Stimme dB:', ' '.join(f'{q}:{db(sp[i:j]*.92) - db((amb*(1 - .45*b)[:, None])[i:j]):.0f}' for q, i, j in R)); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
