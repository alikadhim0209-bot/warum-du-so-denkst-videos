"""Ton fuer "Du wachst auf deiner eigenen Beerdigung auf" (eigenesgrab): Stimmen und nur echte ElevenLabs-Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt).
KL=<klaenge> python3 film/ton-eigenesgrab.py <build> -> roh.wav, schreck.wav, fx.wav, ereignisse.json, herz.json"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from schritte import lade, filt, treffer, anschlag, Schritte, SR
import atem as AT
from schreckton import schlag, stille as leer
B = sys.argv[1]; KL = os.environ['KL']; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; _k = {}
def k(n):
    if n not in _k: x = lade(f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def ab_(n, d, vor=.02, ein=.002, aus=.15): i = anschlag(k(n)); return norm(st(n, max(0, i - vor), min(len(k(n))/SR, i + d), ein, aus))
def hall(x, d=.5, hell=2600, g=.2, tief_=160): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), tief_, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
tief = lambda x, f: np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)
fx, amb, at, mus, sch, hs = (np.zeros((N, 2)) for _ in range(6)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def lauf(x, ab, n, ub=.6):
    u = min(int(ub*SR), len(x)//4); y = x.copy(); q = np.linspace(0, 1, u); y = np.concatenate([y[u:-u], y[-u:]*np.sqrt(1 - q) + y[:u]*np.sqrt(q)]); return np.take(y, int(ab*SR) + np.arange(n), mode='wrap')
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); q = t0 + np.arange(n)/SR; leg(z, t0, rand(lauf(x, ab, n)*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
TD, TN, TB = a('deckel', 3.55), a('nimmt', 1.15), a('bricht', .10); KLO = [a('klopft', d) for d in (.45, 1.0, 1.55)]; ZUR = [a('zurueck', d) for d in (.30, .92, 1.54)]; DRE = [a('dreht', d) for d in (.45, 1.05, 1.65)]; HAE = [a('haemmert', .18) + i*.34 for i in range(7)]; WUR = [a('erde', d) + .42 for d in (1.62, 4.42)]; AUF = a('hang'); TL = a('legt', 1.75)
# ---- Raum. Draussen: Regen auf Schirmen und Holz, Wind am Berg. Im Sarg: nur dumpf, was oben ist, dann Erde und nichts mehr
reg = rms(filt(k('regen_fenster'), 380, 7500)); trop = rms(filt(k('friedhof_1'), 500, 8000)); wi = rms(filt(k('wind'), 90, 1200)); dumpf = rms(filt(k('regen_fenster'), 90, 520)); eng = rms(filt(k('wind'), 60, 300))
AUS = [(AUF, TD, 1.), (a('schraube'), a('rauscht'), .8), (a('luft'), a('M3'), .8), (a('erde'), a('finger'), .8), (a('leer'), a('klopft'), .9), (a('still'), a('still', 1.5), .5)]; INN = [(0, AUF), (TD, a('schraube')), (a('rauscht'), a('luft')), (a('M3'), a('erde')), (a('finger'), a('leer')), (a('klopft'), a('still')), (a('still', 1.5), D)]
for i, (t0, t1, g) in enumerate(AUS):
    ku = [(t0, g), (t1, g)] if t0 < 98 else [(t0, g), (t1 - .3, g*.7), (t1, .2)]
    if i == 0: ku = [(AUF, 1.1), (a('D0', -1), 1), (a('D0', .2), .55), (e('D1', -.2), .6), (a('grab', .1), 1), (a('steckt'), .9), (a('legt'), .8), (a('N1'), .5), (TD - 1.3, .7), (TD, .4)]   # beim Aufwachen gedaempft wie unter Wasser
    teppich(amb, reg, t0, t1, ku, .0105, 3*i, .1); teppich(amb, trop, t0, t1, ku, .0080, 5*i, -.2); teppich(amb, wi, t0, t1, ku, .0065, 2 + 6*i, .2)
for i, (t0, t1) in enumerate(INN):
    g = 1. if t0 < a('erde') else .55 if t0 < a('klopft') else .10
    teppich(amb, dumpf, t0, t1, [(t0, g), (t1, g)], .0050, 4*i); teppich(amb, eng, t0, t1, [(t0, .8), (t1, .8)], .0034, 3*i, .2)
ba = rms(filt(k('aufzug_fahrt_1'), 90, 900)); teppich(amb, ba, AUF, AUF + 4.2, [(AUF, .6), (AUF + 2.4, 1), (AUF + 4.2, 0)], .0045, 0, .5, .2, .6)     # die kleine Bahn am Hang
gk = [hall(filt(k(f'glocke_{q}'), 180, 5000), 2.2, 3200, .55) for q in (1, 2)]
for i in range(17):
    t = (np.pi/2 + np.pi*i)/3.1; g = .105 if t < 5.4 else .070 if t < 8 else .030
    if t < AUF + .2: continue
    tr(t, gk[i % 2], g, f'Glocke {i + 1}' if t < 5.4 else None, -.35)
# ---- Handlung
so = lambda t, g, p=0., hi=5000: leg(fx, t, norm(filt(st('stoff', .85, 1.35, .03, .2), 300, hi)), g, p)
pa = norm(filt(st('papier', .3, 1.3, .05, .3), 500, 9000)); holz = [k(f'schaufel_holz_{i}') for i in (1, 2, 3)]; erd = [ab_(f'schaufel_erde_{i}', 1.0, aus=.5) for i in (1, 2, 3)]; tk = [filt(ab_(f'kassettentaste_{i}', .15, aus=.08), 400, 7000) for i in (1, 2, 3, 4)]
fau = [norm(filt(ab_(f'faust_tuer_{i}', .16, aus=.09), 60, 1900)) for i in (1, 2, 3)]
so(a('kreis', .3), .06); so(a('D1', .3), .05); leg(fx, a('M0', .1), pa, .07, -.1); wM = Z['M0']['w']; leg(fx, wM[4]['a'], pa, .07); leg(fx, a('falten', .60), pa, .14); leg(fx, a('falten', 1.42), filt(pa[int(.2*SR):], 900, 9000), .10); leg(fx, a('falten', 2.10), pa, .13); leg(fx, a('falten', 2.86), filt(pa[int(.3*SR):], 900, 9000), .09); so(a('steckt', .10), .10); leg(fx, a('steckt', .92), pa, .10); so(a('steckt', 1.44), .06); so(a('steckt', 1.88), .08); so(a('steckt', 2.15), .07)
S = Schritte(KL); L = json.load(open(B + '/schritte.json')); oben_ = [q for q in L if q[1] == 'nichte' and q[0] < 38]; zug = [q for q in L if a('leer') < q[0] < a('klopft') and q[1] in ('bruder', 'pfarrer', 'g4')]
EV += S.setze(fx, oben_, boden='kies', laut=.045); S.setze(fx, zug, boden='kies', laut=.030)
tr(a('N0', .06), norm(tk[0]), .07, 'Kind haelt das Funkgeraet hoch', .1); so(a('legt', .1), .07); so(a('legt', .8), .06, .2); tr(TL + .02, norm(tk[1]), .11, 'Funkgeraet liegt in deiner Hand'); so(TL + .5, .04)
tr(a('zuckt', .85) + .08, norm(filt(tk[2], 1200, 9000)), .10, 'Kleiner Finger zuckt'); so(a('N1', .7), .05); so(a('M1', .1), .05)
sl = norm(filt(st('klassentreffen_schrank_schrammt', .2, min(2.4, len(k('klassentreffen_schrank_schrammt'))/SR), .1, .4), 90, 2600)); leg(fx, a('deckel', .12), sl[:int(1.75*SR)]*np.linspace(1, .3, min(len(sl), int(1.75*SR))), .10, .3)
for i, d in enumerate((.10, .75, 1.40)): leg(fx, a('schraube', d), norm(filt(st('schluessel_dreht', 1.0, 1.32, .01, .1), 200, 6000)), .13 + .01*i, -.1); tr(a('schraube', d + .34), norm(filt(ab_('riegel_1', .25, aus=.12), 150, 5000)), .11, f'Schraube {i + 1}', -.1)
seil = norm(filt(st('mast_aechzt_1', 1.1, 5.4, .3, .8), 160, 3200)); leg(fx, a('schnitt', .3), seil, .075, -.3); leg(fx, a('schnitt', 2.1), tief(seil, 1.12), .06, .3)
tr(a('erde', -1.2), norm(filt(ab_('koerper_faellt_1', .6, aus=.3), 40, 900)), .13, 'Sarg setzt auf'); leg(fx, a('luft', .2), tief(seil, .9)[:int(1.4*SR)], .05)
rau = rms(filt(k('taxi_funk_rauscht'), 380, 3400)); klick = norm(filt(ab_('funk_4', .16, aus=.08), 400, 4200))
for t0, t1, g in ((a('rauscht', .30), e('M2', .25), .020), (a('M3', -.10), e('M3', .22), .016), (a('zurueck', 1.9), e('D5'), .006)): teppich(fx, rau, t0, t1, [(t0, 1.2), (t0 + .5, .55), (t1, .5)], g, t0, 0, .01, .02); leg(fx, t0 - .02, klick, .12); leg(fx, t1, klick, .09)
for i, t in enumerate(WUR):
    leg(fx, t - .42 - 1.42, norm(filt(erd[(i + 2) % 3], 250, 6000)), .12, .4); leg(fx, t - .42 + .04, norm(filt(erd[i % 3], 250, 6000)), .08, .3); tr(t, norm(hall(filt(holz[i % 3], 55, 3800), .3, 900, .5) + .7*np.pad(filt(erd[(i + 1) % 3], 200, 5000), (0, 48000))[:len(hall(holz[i % 3], .3))]), .24 - .02*i, f'Erde auf den Sarg {i + 1}', -.1 + .1*(i % 3))
so(a('finger', .55), .05); so(a('finger', 1.75), .09); tr(a('finger', 2.05), norm(tk[0]), .06, 'Funkgeraet sinkt auf den Stoff'); so(a('finger', 2.3), .07); so(a('D6', 1.4), .035); so(a('D7', -.05), .08)
for i, t in enumerate(HAE): tr(t, hall(fau[i % 3], .16, 1200, .35), .27, f'Haemmern {i + 1}', .15*(-1)**i)
for i in range(4): t = a('D4', .1) + i*.42; leg(fx, t, hall(fau[i % 3], .16, 1200, .35), .10)
so(TN + .03, .12); leg(fx, a('M4', -.02), klick, .08); leg(fx, e('M4', .12), klick, .08)
for i, t in enumerate(KLO): tr(t, hall(norm(filt(ab_('klopfen', .14, aus=.08), 90, 3000)), .18, 1400, .35), .24, f'Du klopfst {i + 1}')
unt = norm(hall(norm(tief(filt(ab_('klopfen', .2, aus=.1), 60, 2600), .80)), .55, 1100, .75))
for i, t in enumerate(ZUR): tr(t, unt, .30, f'Es klopft von unten {i + 1}', -.1)
for i, t in enumerate(DRE): tr(t, norm(hall(norm(tief(filt(ab_('klopfen', .2, aus=.1), 60, 3400), .84)), .3, 1500, .45)), .34 + .03*i, f'Es klopft unter deinem Kopf {i + 1}', -.3)
kr = norm(filt(st('kratzen_1', .8, 7.2, .3, .6), 260, 5200)); leg(fx, a('unten', 1.0), hall(tief(kr, .82), .5, 1600, .4), .10, -.2); leg(fx, a('schluss', .4), hall(tief(kr, .72)[:int(5*SR)], .5, 1400, .4), .07, .2); leg(fx, DRE[2] + .5, hall(tief(kr, .9)[:int(.55*SR)], .3, 1400, .3), .05, -.3)
split = norm(filt(ab_('biss_knacken_2', .5, aus=.3), 120, 6000)); tr(TB + 1.0, norm(tk[3]), .10, None, -.3); so(TB + .7, .09, -.2)
roe = norm(filt(st('kehle_roecheln_1', .1, 1.1, .05, .3), 90, 2600)); leg(fx, a('schluss', .15), hall(tief(roe, .8), .5, 1500, .3), .085, .1); leg(fx, a('schluss', 3.2), hall(tief(roe, .72), .5, 1500, .3), .075, .1)
wein = norm(filt(st('frau_schluchzt', 8.0, 9.9, .1, .4), 250, 3200)); leg(fx, a('sink', .3), hall(wein, .4, 2500, .2), .030, .5); leg(fx, a('grab', .3), hall(wein, .4, 2500, .2), .025, -.5)
# ---- Dein Atem: im Sarg eng und nah
ein_, ausl = AT.zerlege(lade(f'{KL}/keuchen_frau.ogg')); r = np.random.default_rng(4); reden = [(z['a'], z['b']) for z in Z.values() if z.get('w')]
def puste(t, d, g):
    s, m = ausl[int(r.integers(len(ausl)))]; leg(at, max(0, t + d*.45 - m/SR), filt(s, 250, 4200), g); s, m = ein_[int(r.integers(len(ein_)))]; leg(at, max(0, t - .32 - m/SR), filt(s, 350, 5000), g*.5)
for t0, t1, dt, g in ((TD + 1.0, a('schraube'), .9, .05), (a('rauscht', .1), a('luft') - .1, 1.5, .035), (a('finger'), a('haemmert'), .95, .08), (a('haemmert'), a('leer'), .62, .10), (a('klopft', 1.8), a('still'), .7, .05), (a('zurueck', 2.0), a('unten'), .8, .06), (a('unten'), a('dreht'), 1.1, .045), (a('dreht', 2.0), TB - .8, .7, .05), (TB + 1.3, D - .5, .85, .055)):
    for t in np.arange(t0, t1 - .3, dt):
        if not any(p - .3 < t < q + .1 for p, q in reden): puste(t, .5, g)
# ---- Spannung und Herz
dr = rms(filt(k('drone_dunkel'), 34, 420)); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; herz = [rms(filt(k(q), 40, 9000)) for q in ('herzschlag_handy', 'herzrasen_handy')]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
MU = [(AUF, TD - 1.15, .0100, 0), (TD + 1.8, a('leer'), .0130, 1), (a('leer', .3), TN - .95, .0085, 0), (TN + 1.9, a('klopft', -.1), .0100, 1), (a('zurueck', 1.9), TB - 1.75, .0135, 0), (TB + 1.6, D - .03, .0140, 1)]
for i, (t0, t1, g, q) in enumerate(MU): teppich(mus, tp[q], t0, t1, [(t0, .5), (t0 + 1.5, .8), (t1, 1.3)], g, 2 + i, 0, .4, .08); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.8, 3*i, 0, .3, .06)
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), min(.8, n/SR/3), .06), g)
bis(ge[0], a('zuckt'), TD - 1.15, .013); bis(ge[1], a('erde', 2), a('leer'), .016); bis(ge[0], a('leer', 1.5), TN - .95, .011); bis(ge[1], a('unten', 1), TB - 1.75, .017)
HERZ = [(0, a('sink', .7), a('D0', -.1), (.35, .8)), (0, a('D2', .2), a('steckt'), (.6, .8)), (0, a('rauscht', .1), a('luft'), (.9, 1.)), (0, a('M3'), a('erde'), (1., 1.1)), (1, a('finger'), a('D6', -.05), (1., 1.)), (1, a('D6', -.05), e('D7', .1), (.62, .7)), (1, e('D7', .1), a('leer'), (1.05, 1.25)), (1, a('klopft', 1.8), a('still'), (1.1, 1.1)), (1, a('still'), ZUR[0] - .12, (.35, .25)), (1, ZUR[2] + .65, a('unten'), (.9, 1.1)), (0, a('unten'), a('unten', 2.4), (1.1, 1.)), (1, a('dreht', 2.1), TB - 1.6, (.9, 1.1)), (1, a('schluss', .2), D - .05, (.7, 1.2))]
teppich(hs, herz[0], 0, AUF - .04, [(0, 1.), (AUF, 1.2)], .075, .44, 0, .012, .05); teppich(mus, dr, 0, AUF, [(0, .6), (AUF, 1.5)], .012, 0, 0, .02, .05)   # Aufmacher: Herz, erschrockener Atem, alles dumpf
for t0, (s_, m_), g in ((.06, ein_[0], .10), (.62, ausl[0], .075), (1.10, ein_[1 % len(ein_)], .085)): x_ = filt(s_, 250, 5000); leg(at, t0, rand(x_[:int((AUF - t0)*SR)], .005, .05), g)
for i, t0, t1, ku in HERZ: teppich(hs, herz[i], t0, t1, [(t0, ku[0]), (t1, ku[1])], .062, 0, 0, .15, .05)
imh = np.clip(maximum_filter1d((abs(hs[:, 0]) > 1e-3).astype(float), int(.9*SR)), 0, 1); imh = uniform_filter1d(imh, int(.3*SR)); mus *= (1 - .72*imh)[:, None]; amb *= (1 - .55*imh*(T > TD - 3))[:, None]
def schlaege(x):   # Zeiten der einzelnen Schlaege fuer herzpruefe.py
    q = filt(x, 250, 6000); m = 480; h = np.convolve(np.sqrt((q[:len(q)//m*m].reshape(-1, m)**2).mean(1)), np.ones(3)/3, 'same'); L = []
    for i in range(3, len(h) - 3):
        lo = h[max(0, i - 60):i + 60].max()
        if h[i] == h[max(0, i - 14):i + 15].max() and h[i] > .55*lo and h[i] > 1e-4 and (not L or i/100 - L[-1] > .30): L.append(i/100)
    return [round(t, 2) for t in L]
json.dump(schlaege(hs.mean(1)), open(B + '/herz.json', 'w'))
V = ((TD, 1.0), (TN, .8), (TB, 1.6))
for t, d in ((KLO[0], .55), (ZUR[0], .6)): leer(mus, t, d, .1); leer(at, t, d, .15); leer(amb, t, d, .2, .15)          # vor jedem Klopfen ganz still
for t, d in V: leer(hs, t, d, .06); leer(mus, t, d, .05); leer(at, t, min(d, .8), .3); leer(fx, t, min(d, .5), .1); leer(amb, t, d, .3, .22)
# ---- Schreckmomente: jeder mit eigenem Klang, der letzte ist der staerkste
kurz = lambda x: x[max(0, int((anschlag(x) - .03)*SR)):][:int(3.2*SR)]
def schreck(t, Q, g, halten, weg, laut): z = np.zeros((N, 2)); schlag(z, t, [kurz(k(q) if isinstance(q, str) else q) for q in Q], laut); z = np.tanh(z*3.2)*.32; z *= np.interp(T, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
knall = norm(filt(ab_('tuer_knallt', .9, aus=.4), 45, 7000)); brett = norm(filt(ab_('fenster_tuer_splittert', 1.6, aus=.5), 90, 9000)); fp = norm(np.sign(rau[:int(1.2*SR)])*np.abs(rau[:int(1.2*SR)])**.6)
schreck(TD, ['schreck_schlag_1', knall, 'geigen_reissen_1', 'schaufel_holz_1'], 1.24, .55, .55, [.7, 1.4, 1.1, 1.])
schreck(TN, ['schreck_schlag_2', 'geigen_reissen_2', 'schrei_verzerrt_2', fp], 1.2, .55, .55, [.6, 1., .9, .7])
schreck(TB, ['schreck_schlag_2', brett, 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_1', norm(kurz(k('schrei_haende_1'))), split], 1.2, 1.15, .6, [.8, 1.3, 1., 1., 1.1, 1.2, 1.])
for t, n in ((TD, 'Deckel faellt zu'), (TN, 'Mutter greift das Funkgeraet'), (TB, 'Finger brechen durch')): EV.append([round(t, 3), n])
# ---- Stimmen
sp = np.zeros((N, 2)); lies = lambda n: (lambda x: np.pad((x if x.ndim == 1 else x.mean(1))[:N], (0, max(0, N - len(x)))))(sf.read(f'{B}/spur_{n}.wav')[0]); pegel = lambda x, t0, t1: np.sqrt((x[int(t0*SR):int(t1*SR)]**2).mean()) + 1e-9
def funk(x, zz, lo=360, hi=3300):   # nur diese Zeilen klingen wie aus dem Funkgeraet
    y = filt(x, lo, hi); y = np.tanh(y*5)/5; o = x.copy()
    for z in zz: m = (T > a(z, -.1)) & (T < e(z, .2)); o[m] = y[m]*pegel(x, a(z), e(z))/pegel(y, a(z), e(z))
    return o
for n_, gn, pan in (('du', 1.0, 0), ('mutter', 1.05, -.08), ('bruder', 1.0, .15), ('nichte', 1.05, .05), ('vater', 1.05, -.1)):
    x = filt(lies(n_), 75)
    if n_ == 'mutter': x = funk(x, ('M2', 'M3')); y = hall(x, .3, 3200, .08)[:N]
    elif n_ == 'du': y = np.where((T > a('D6', -.1)) & (T < e('D4', .3)) | (T > a('D5', -.1)) & (T < e('D5', .3)), hall(filt(x, 130, 4200), .14, 1800, .30)[:N], x)   # Rufe im Sarg eng und dumpf, Gedanken nah und trocken
    elif n_ == 'vater': y = hall(filt(x, 60), .35, 1700, .22)[:N]
    else: y = hall(x, .3, 3200, .08)[:N]
    sp += np.stack([y*np.sqrt((1 - pan)/2), y*np.sqrt((1 + pan)/2)], 1)*1.414*gn
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)
b = uniform_filter1d(np.clip(maximum_filter1d(h, int(.4*SR))/.03, 0, 1), int(.25*SR)); md = 1 - .84*b; sch *= (1 - .75*np.clip(h/.045, 0, 1))[:, None]
HG = fx*(.45 + .55*duck[:, None]) + amb*(1 - .45*b)[:, None] + at*duck[:, None] + mus*md[:, None] + hs*(1 - .45*b)[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); f_ = fx + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); R = [(q, int(z['a']*SR), int(z['b']*SR)) for q, z in Z.items() if z.get('w')]
print('Abstand Stimme zu allem dB:', ' '.join(f'{q}:{db(sp[i:j]*.92) - db(HG[i:j]):.0f}' for q, i, j in R)); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
