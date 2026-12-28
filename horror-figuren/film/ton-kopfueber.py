"""Ton fuer "Kopfueber im Vorgarten": Stimmen und nur echte ElevenLabs-Aufnahmen aus dem privaten Repo (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt, keine Musik beim Tanz).
KL=<klaenge> NEU=<weitere klaenge> python3 film/ton-kopfueber.py <build> -> roh.wav, schreck.wav, fx.wav, ereignisse.json   (vorher ko-klang.js und laufpruefe.js)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from schritte import lade, filt, treffer, anschlag, Schritte, SR
import atem as AT
from schreckton import schlag, stille as leer
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); NEU = os.environ.get('NEU', KL); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; SC = ZT['s'] + [D]; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d; _k = {}
def k(n):
    if n not in _k: f = f'{KL}/{n}.ogg'; x = lade(f if os.path.exists(f) else f'{NEU}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def ab_(n, d, vor=.02, ein=.002, aus=.15): i = anschlag(k(n)); return norm(st(n, max(0, i - vor), min(len(k(n))/SR, i + d), ein, aus))
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
tief_ = lambda x, f: np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)
fx = np.zeros((N, 2)); amb = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); sch = np.zeros((N, 2)); wes = np.zeros((N, 2)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def lauf(x, ab, n, ub=.6): u = int(ub*SR); y = x.copy(); q = np.linspace(0, 1, u); y = np.concatenate([y[u:-u], y[-u:]*np.sqrt(1 - q) + y[:u]*np.sqrt(q)]); return np.take(y, int(ab*SR) + np.arange(n), mode='wrap')
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); q = t0 + np.arange(n)/SR; leg(z, t0, rand(lauf(x, ab, n)*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
T1, T2, T3 = ZT['T1'], ZT['T2'], ZT['T3']; OPEN = a('riegel'); ZU = a('zu', .62)
# ---- Orte je Einstellung: g Garten, h Haus, l Leitstelle, s Strasse, w im Wagen
ORT = 'g h h g g g l l s h h l g l h h h h h h h h g h l h h h h h h h l s w w l g g g g w w'.split(); assert len(ORT) == len(SC) - 1, (len(ORT), len(SC))
ort = lambda t: ORT[max(i for i in range(len(ORT)) if SC[i] <= t + 1e-6)]
wi = rms(filt(k('wind'), 110, 1500)); sa = rms(filt(k('turm_sturm'), 90, 2200)); uh = rms(filt(k('wanduhr'), 250, 7000)); br = rms(filt(k('neonroehre'), 90, 1200)); au = rms(filt(k('auto_innen'), 40, 2600)); wp = rms(filt(k('alltag-scheibenwischer'), 90, 6000)); ku = rms(filt(k('neonroehre'), 60, 420)); fu = rms(filt(k('taxi_funk_rauscht'), 400, 3600))
for i, o in enumerate(ORT):
    t0, t1 = SC[i], SC[i + 1]; r = lambda x, g, pan=0.: teppich(amb, x, t0, t1, [(t0, 1), (t1, 1)], g, t0, pan, .05, .05)
    if o == 'g': r(wi, .0075); r(sa, .0030, .3)
    if o == 'h': r(filt(wi, 90, 500), .0040); r(uh, .0045, -.3); (r(ku, .0030, .4) if t0 > 54 else None); (r(wi, .0065, .2) if OPEN - .1 < t0 < ZU else None); (r(wi, .0085, .1), r(sa, .0045)) if t0 > T2 + 1.5 else None
    if o == 'l': r(br, .0032); r(fu, .0012, .4)
    if o == 's': r(wi, .0060); r(filt(au, 40, 900), .0110)
    if o == 'w': r(au, .0085); r(wp, .0085); r(fu, .0016, .3)
# ---- Tanzschritte im Schnee: drei im Takt, draussen klar, hinter dem Fenster dumpf
S = Schritte(KL); nah = {'g': 1., 'h': .42, 'l': 0, 's': 0, 'w': .34}
L = [[t, n, 'Left' if i % 2 else 'Right', 'x', 'gehen', g] for i, (t, n, g) in enumerate(ZT['t']) if t < D and nah[ort(t)] > 0]
sichtbar = lambda t: t < ZT['TSTOPP'] + .3 or t > 105
eins = [q for q in L if q[5] == 1 and sichtbar(q[0])]; zwei = [q for q in L if q[5] < 1 and sichtbar(q[0])]; nf = lambda t, _: nah[ort(t)]
E1 = S.setze(fx, eins, boden='schnee', laut=.150, naehe=nf); E2 = S.setze(fx, zwei, boden='schnee', laut=.085, naehe=nf, seed=5); EV += [q for q in E1 + E2 if ort(q[0]) == 'g' and q[0] < 100]
dump = norm(filt(ab_('schritt_holz_3', .30), 38, 380))
for q in eins: tr(q[0], dump, .10*nah[ort(q[0])]**.5)
# Haende druecken in den Schnee, Knochen knacken beim Beugen
for d, g in ((0, .22), (.03, .16)): S.setze(fx, [[ZT['LAND'] + d, 'er', 'Left', 'x', 'gehen']], boden='schnee', laut=g, seed=9)
tr(ZT['LAND'], dump, .16, 'Haende im Schnee'); kn = [norm(filt(ab_('knochen_brechen_1', .35), 200, 6000)), norm(filt(ab_('knochen_brechen_2', .30), 200, 6000))]; hf = [norm(filt(ab_('holz_frost_1', .5), 150, 4000))]
for t, i, g in ((ZT['TSTOPP'] + .95, 0, .055), (ZT['TSTOPP'] + 1.55, 1, .070), (ZT['TSTOPP'] + 2.15, 0, .075), (ZT['TSTOPP'] + 3.95, 1, .06), (a('M4', 2.35), 0, .07), (a('grins', .25), 1, .09)): leg(fx, t, kn[i], g)
B3 = ZT['BEUG']
for i, d in enumerate((.10, .32, .50, .85, 1.05, 1.4, 1.75)): leg(fx, B3 + d - .1, kn[i % 2], .10 + .02*(i % 3), (-.4, .4, 0)[i % 3])
for d, p in ((2.0, 0), (2.06, -.4), (2.13, .4)): tr(B3 - .9 + d, dump, .14, None, p)
# ---- Haus
so = lambda t, g, p=0.: leg(fx, t, norm(filt(st('stoff', .85, 1.35, .03, .2), 300, 5000)), g, p)
gt = a('glas', 1.05); so(gt - .9, .045); tr(gt, ab_('alltag-tasse_ab', .30, aus=.12), .13, 'Glas abgestellt', .4)
LS = json.load(open(B + '/schritte.json')); LL = [q for q in LS if q[1] in ('lorenz', 'figur') and 54 < q[0] < 61]; EV += [] ; S.setze(fx, [[q[0], q[1], q[2], q[3], 'gehen'] for q in LL], boden='holz', laut=.040); EV += [[q[0], 'Schritt Lorenz rueckwaerts'] for q in LL]
leg(fx, a('M5', 1.0), norm(rand(filt(k('diele_knarrt')[int(.2*SR):int(1.3*SR)], 200, 2600), .1, .3)), .05, .1); leg(wes, a('flur2', .15), norm(filt(st('kratzen_1', .2, 1.2, .1, .4) if os.path.exists(KL + '/kratzen_1.ogg') else st('stoff', .3, 1.2, .1, .4), 700, 6000)), .030, -.1)
tr(a('riegel', .82), norm(filt(ab_('schritt_holz_1', .18), 300, 5000)), .07, 'Hand trifft die Tuerkante', .2); tk = norm(filt(st('tuer_knarrt', .3, 1.0, .05, .2), 150, 5000)); leg(fx, a('zu', .04), tk, .10); tr(ZU, ab_('tuer_zu', .6), .26, 'Hintertuer zu'); rg = ab_('riegel_2', .5); leg(fx, a('zu', 1.05), norm(filt(rg, 400, 6000))[:int(.12*SR)], .07, .2); tr(a('zu', 1.35), rg, .26, 'Riegel schlaegt an', .2)
sq = norm(filt(k('effekt-squeak'), 500, 7000)); kr = norm(filt(k('klassentreffen_kreide_kreischt'), 700, 6000)); kr = kr[int(max(0, anschlag(kr) - .05)*SR):]
leg(fx, T1 + .85, tief_(sq, .72), .11, .3); leg(fx, a('M7', 1.05), tief_(sq, .62), .055, .4); leg(fx, a('N5', .7), tief_(sq, .7), .06, -.2); leg(fx, a('schuettel', .15), tief_(sq, .55), .10, .3); leg(fx, a('schuettel', .85), tief_(sq, .60), .09, .3); leg(fx, a('finger', .35), tief_(sq, .5), .08, .3); leg(fx, a('M10', .4), tief_(sq, .58), .05, .3)
tp = ab_('wassertropfen_1', .25, aus=.12); tr(a('tropf', .30 + .219), tp, .30, 'Tropfen auf der Schulter', .1, .85)
for t, g in ((82.2, .05), (84.9, .06), (89.75, .10), (91.2, .06), (92.4, .07), (93.6, .05)): tr(t, tp, g, None, -.2, .9)
dk = tief_(norm(filt(st('diele_knarrt', .2, 1.3, .1, .3), 120, 2200)), .8); leg(wes, a('tropf', 1.35), dk, .075, -.2); lz = tief_(rms(filt(k('atem_schacht_2'), 70, 2600)), .74); teppich(wes, lz, a('tropf', 1.0), T2 - .85, [(a('tropf', 1.0), .1), (a('M11'), .7), (a('haende'), 1.2), (T2 - .85, .9)], .013, .3, -.2, .3, .15); teppich(wes, lz, a('flur'), a('riegel'), [(a('flur'), .3), (a('riegel'), .9)], .008, 2, 0, .3, .2)
AUF = T2 + .10 + np.sqrt(2*1.45/9.81); hy = norm(filt(ab_('schritt_absatz_2', .16, aus=.08), 250, 8000)); tr(AUF, hy, .35, 'Handy schlaegt auf'); tr(AUF + .22, hy, .14); leg(fx, AUF + .02, norm(rand(filt(k('glas_zerbricht_1')[int(anschlag(k('glas_zerbricht_1'))*SR):][:int(.4*SR)], 1500, 11000), .002, .25)), .07)
leg(fx, a('N7', .30), norm(rand(filt(k('tuer_knarrt'), 150, 4000)[int(.2*SR):int(1.9*SR)], .1, .5)), .06, 0)
# ---- Leitstelle: tippt nur, wenn man sie sieht
ta = rms(filt(k('alltag-tippen_tastatur'), 250, 7000))
for i, o in enumerate(ORT):
    if o == 'l' and SC[i] not in (SC[11], SC[36]): teppich(fx, ta, SC[i], SC[i + 1], [(SC[i], 1), (SC[i + 1], .8)], .0050, .1*i, .1, .03, .05)
fk = {i: norm(filt(k(f'funk_{i}'), 350, 3800)) for i in (1, 2, 3, 4)}
leg(fx, a('N8', -.30), fk[1][:int(.35*SR)], .06, .2); leg(fx, e('N8', .05), rand(fk[2][:int(.7*SR)], .01, .3), .05, .3); leg(fx, a('P0', -.28), fk[1][:int(.3*SR)], .06); leg(fx, a('P1', -.22), fk[3][:int(.25*SR)], .05); leg(fx, e('P1', .05), rand(fk[2][:int(.6*SR)], .01, .3), .045)
# ---- Lichter flackern, drei Paar Fuesse kommen im Dunkeln
FL = a('flack'); la = ab_('stromausfall_1', .4)
for d, g in ((.30, .16), (.55, .10), (.85, .22)): tr(FL + d, norm(filt(la, 80, 5000)), g, 'Scheinwerfer flackern' if g > .12 else None)
rs = [[FL + .33 + i*.105, ('er', 'sie', 'er2')[i % 3], 'Left' if i % 2 else 'Right', 'x', 'rennen'] for i in range(5)]; S.setze(fx, rs, boden='schnee', laut=.075, seed=11)
# ---- Atem von Lorenz
ein, aus = AT.zerlege(lade(f'{KL}/keuchen_mann.ogg')); r = np.random.default_rng(4)
def puste(t, d, g): s, m = aus[int(r.integers(len(aus)))]; s = filt(s, 250, 3800); leg(at, t + d*.45 - m/SR, s, g); s, m = ein[int(r.integers(len(ein)))]; s = filt(s, 300, 4500); leg(at, max(0, t - .32 - m/SR), s, g*.5)
stumm = lambda t, d: any(z.get('w') and z['a'] - .05 < t + d*.5 < z['b'] for z in Z.values())
for t, d, g in [(6.0, .5, .05), (7.4, .5, .05), (35.6, .5, .05), (37.3, .5, .06), (39.2, .5, .08), (51.6, .4, .05), (54.0, .4, .07), (55.1, .4, .08), (58.9, .4, .09), (59.7, .4, .10), (60.6, .4, .10), (61.4, .4, .09), (63.9, .4, .11), (64.6, .4, .10), (69.95, .3, .12), (71.75, .3, .12), (75.2, .4, .08), (81.9, .3, .06), (83.6, .5, .08), (85.2, .5, .07), (88.95, .4, .12), (90.1, .5, .10), (92.75, .4, .11), (93.45, .4, .11), (94.1, .35, .09)]:
    if not stumm(t, d): puste(t, d, g)
wn = tief_(filt(k('frau_schluchzt'), 120, 3600), .70); wn = norm(rand(wn[int(max(0, anschlag(wn) - .02)*SR):][:int(1.1*SR)], .02, .3)); leg(fx, wn_t := ZT['s'][38] + .10, wn, .045)
# ---- Spannung: beim Tanz keine Musik, nur ein ganz tiefer Ton; Herz, wenn er Angst hat
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)]); tpp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
teppich(mus, dr, .02, a('stopp', 2.3), [(0, .5), (20, .8), (36, 1.1)], .009, 0, 0, .3, .2)
for t0, t1, g, i in ((a('stopp', 2.9), a('riegel'), .013, 0), (a('riegel'), T1 - 1.65, .015, 1), (T1 + 1.6, a('tropf', -.05), .012, 0), (a('tropf', .9), T2 - .95, .017, 1), (T2 + 2.2, a('N8', -.1), .011, 0), (a('fahrt'), FL + .28, .016, 1)): teppich(mus, tpp[i], t0, t1, [(t0, .4), (t0 + 1.5, .8), (t1, 1.35)], g, 2 + i, 0, .4, .08); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.7, 3*i, 0, .3, .06)
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), .8, .06), g)
bis(ge[0], 41, a('grins', 1.1), .012); bis(ge[1], 57.6, T1 - 1.65, .014); bis(ge[0], 88.2, T2 - .95, .018); bis(ge[1], 112.4, FL + .28, .013)
# Herz, das man auf dem Handy hoert: eigene Spur, Schlaege im Bild vorn, Teppich darunter leiser
hrz = np.zeros((N, 2)); HERZ = []
SCHL = {'herzschlag_handy': [.26, 1.18, 2.10, 3.02, 3.92, 4.90, 5.82, 6.77, 7.72, 8.67, 9.51, 10.43, 11.35], 'herzrasen_handy': [.25, .58, 1.05, 1.51, 1.95, 2.45, 2.91, 3.37, 3.86, 4.33, 4.76, 5.21, 5.67, 6.14, 6.60, 7.17, 7.51, 7.96, 8.46, 8.91, 9.39, 9.87, 10.34, 10.76, 11.22, 11.66]}
def herz(n, t0, t1, g0, g1):
    x = k(n); x = x/np.abs(x).max(); t = t0; P = SCHL[n]
    while t < t1 - .3:
        L = min(11.0 if n == 'herzschlag_handy' else 10.95, t1 - t); i0 = int((P[0] - .08)*SR); y = x[i0:i0 + int(L*SR)]; y = rand(y, .01, .04); q = np.interp(np.arange(len(y))/SR + t, [t0, t1], [g0, g1]); leg(hrz, t, y*q, 1.); HERZ.extend(t + p - P[0] + .08 for p in P if p - P[0] + .30 < L); t += L
herz('herzschlag_handy', a('stopp', 2.6), a('N3', -.1), .16, .22); herz('herzrasen_handy', a('N4', .24), T1 - 1.65, .22, .46); herz('herzrasen_handy', T1 + 1.7, a('N6'), .32, .24); herz('herzschlag_handy', a('M9', -.1), a('tropf', -.1), .22, .26); herz('herzrasen_handy', a('tropf', .9), T2 - .95, .28, .38); herz('herzrasen_handy', a('fahrt', .3), FL + .28, .18, .60); json.dump([round(float(t), 3) for t in sorted(HERZ)], open(B + '/herz.json', 'w'))
for t, d in ((T1, 1.55), (T2, .90), (T3, .72)): leer(hrz, t, d, .03); leer(mus, t, d, .05); leer(at, t, min(d, .7), .3); leer(wes, t, .8, .1); leer(amb, t, min(d, 1.1), .3, .22)
leer(fx, T3, .62, .08); leer(amb, T3, .62, .12, .10)
leg(amb, T1 - 1.25, tief_(norm(filt(k('klassentreffen_kreide_kreischt'), 900, 5000))[:int(.5*SR)], .6)*0, 0)
# ---- Schreckmomente
kurz = lambda x: x[max(0, int((anschlag(x) - .03)*SR)):][:int(3.2*SR)]
def schreck(t, L, g, halten, weg, laut=None): z = np.zeros((N, 2)); schlag(z, t, [kurz(k(q) if isinstance(q, str) else q) for q in L], laut or [.65] + [1]*(len(L) - 1)); z = np.tanh(z*3.2)*.32; q = np.arange(N)/SR; z *= np.interp(q, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
kl_ = norm(filt(ab_('faust_tuer_1', .5), 120, 9000)); vm = k('viele_muender_schrei_1'); sh = k('schrei_haende_1'); kq = norm(kr[:int(1.6*SR)])
schreck(T1, ['schreck_schlag_1', kl_, 'geigen_reissen_1', 'schrei_verzerrt_2', kq], .84, .55, .9, [.7, 1.5, 1, 1, .8])
schreck(T2, ['schreck_schlag_2', 'stromausfall_1', 'geigen_reissen_2', 'schrei_verzerrt_1', 'knochen_brechen_1'], .90, .60, .8, [.7, 1, 1, 1.2, .8])
schreck(T3, ['schreck_schlag_2', kl_, vm, sh, 'schrei_verzerrt_1', 'geigen_reissen_1', 'schrei_verzerrt_2', 'knochen_brechen_2'], 1., 1.50, .9, [.7, 1.6, 1.3, 1, 1, 1, .8, 1])
# Lorenz schreit, waehrend er hochgezogen wird: Mund geht mit dem Licht auf, der Schrei bricht mit dem Verschwinden ab
WEG2 = min(q for q in SC if q > T2 + .5); mu = k('mann_schreit_1'); SCHREI = T2 + .16; mu = rand(filt(mu[int(.24*SR):int((.24 + WEG2 - SCHREI)*SR)], 90, 9000), .03, .07); leg(sch, SCHREI, hall(mu, .28, 3200, .08)[:len(mu)]*np.interp(np.arange(len(mu)), [len(mu) - int(.06*SR), len(mu)], [1, 0]), .60)
teppich(wes, rms(filt(vm, 150, 3500)), T3 + 1.7, D - .02, [(T3 + 1.7, 1), (D, .7)], .022, 1.0, 0, .4, .12)
for t, n in ((T1, 'Es klatscht an die Scheibe'), (T2, 'Das Licht geht aus'), (T3, 'Sie kleben an der Frontscheibe')): EV.append([round(t, 3), n])
# ---- Stimmen: wer nicht im Bild ist, kommt aus dem Telefon oder dem Funk
sp = np.zeros((N, 2)); tt = np.arange(N)/SR
def spur(n): x = sf.read(f'{B}/spur_{n}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); return np.pad(x[:N], (0, max(0, N - len(x))))
def fern(x, v=4, hi=3500): E0 = (x**2).sum(); y = filt(x, 330, hi); y = np.tanh(y*v)/v; return y*np.sqrt(E0/max(1e-9, (y**2).sum()))
def maske(o): g = np.zeros(N); [g.__setitem__(slice(int(SC[i]*SR), int(SC[i + 1]*SR)), 1) for i in range(len(ORT)) if ORT[i] in o]; return uniform_filter1d(g, int(.02*SR))
x = spur('mann'); m_ = maske('l'); y = hall(filt(x, 80), .28, 3200, .08)[:N]; sp += np.stack([y*(1 - m_) + fern(x)*m_]*2, 1)*1.05
x = spur('notruf'); m_ = maske('l'); y = hall(filt(x, 80), .22, 3500, .05)[:N]; sp += np.stack([y*m_ + fern(x)*(1 - m_)]*2, 1)*1.05
x = spur('polizist'); m_ = maske('w'); y = hall(filt(x, 90), .10, 3000, .10)[:N]; sp += np.stack([y*m_ + fern(x, 7, 3000)*(1 - m_)]*2, 1)*1.05
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)
b = uniform_filter1d(np.clip(maximum_filter1d(h, int(.4*SR))/.03, 0, 1), int(.25*SR)); md = 1 - .82*b; wd = 1 - .75*b; sch *= (1 - .75*np.clip(h/.045, 0, 1))[:, None]
HG = fx*(.45 + .55*duck[:, None]) + amb*(1 - .45*b)[:, None] + wes*wd[:, None] + at*duck[:, None] + mus*md[:, None] + hrz*(1 - .55*b)[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); f_ = fx + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); R = [(q, int(z['a']*SR), int(z['b']*SR)) for q, z in Z.items() if z.get('w')]
print('Abstand Stimme zu allem dB:', ' '.join(f'{q}:{db(sp[i:j]*.92) - db(HG[i:j]):.0f}' for q, i, j in R)); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
