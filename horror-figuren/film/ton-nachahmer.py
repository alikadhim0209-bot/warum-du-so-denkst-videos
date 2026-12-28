"""Ton fuer "Der Nachahmer sitzt auf deinem Platz": Stimmen und nur echte ElevenLabs-Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt).
KL=<klaenge> python3 film/ton-nachahmer.py <build> -> roh.wav, schreck.wav, fx.wav, ereignisse.json"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from schritte import lade, filt, treffer, anschlag, Schritte, SR
import atem as AT
from schreckton import schlag, stille as leer
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; SC = [q[0] for q in json.load(open(B + '/szenen.json'))] + [D]; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t)); _k = {}
def k(n):
    if n not in _k:
        x = lade(next(f for f in (f'{KL}/{n}.ogg', f'{KL}/{n}.mp3') if os.path.exists(f))); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def ab_(n, d, vor=.02, ein=.002, aus=.15): i = anschlag(k(n)); return norm(st(n, max(0, i - vor), min(len(k(n))/SR, i + d), ein, aus))
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
tief = lambda x, f: np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)
fx, amb, at, mus, sch, wes = (np.zeros((N, 2)) for _ in range(6)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def lauf(x, ab, n, ub=.6):
    u = min(int(ub*SR), len(x)//4); y = x.copy(); q = np.linspace(0, 1, u); y = np.concatenate([y[u:-u], y[-u:]*np.sqrt(1 - q) + y[:u]*np.sqrt(q)]); return np.take(y, int(ab*SR) + np.arange(n), mode='wrap')
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); q = t0 + np.arange(n)/SR; leg(z, t0, rand(lauf(x, ab, n)*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
T1, T2, T3, T4 = a('hebt', 2.15), a('spiegel', 2.9), a('klinke', 8.75), a('hinten', .05); HT, KT, LT, WT = a('hand'), a('klinke'), a('lauf'), a('winkt')
# ---- Raum: draussen Winterwind, drinnen Stube mit Uhr, Ofen und leisem Tischgemurmel (nur solange sie noch essen), im Garten frueher Vogelruhe aus dem Friedhof
E = SC.index
innen0, innen1, gart0, gart1, aus_ = schn(a('flur')), schn(LT), schn(a('garten')), schn(a('N1')), schn(LT)
wi = rms(filt(k('wind'), 110, 1700)); wd_ = rms(filt(k('wind'), 60, 420)); uh = rms(filt(k('wanduhr'), 250, 7000)); of = rms(filt(k('turm_ofen'), 160, 5000)); re = rms(filt(k('restaurant_1'), 200, 3000)); fr = rms(filt(k('friedhof_1'), 900, 8000))
teppich(amb, wi, 0, innen0, [(0, 1), (7, .8), (T1 - 1.1, .6), (T1, .6), (innen0, 1)], .0095, 2); teppich(amb, wi, aus_, D, [(aus_, 1.2), (WT, .9), (T4 - 1.4, .5), (T4, .5), (T4 + 1.5, 1.2), (D, 1.1)], .0100, 9)
leiser = [(0, .25), (4.7, .30), (4.8, .8), (a('hebt', .45), .8), (a('hebt', .75), .0), (innen0, 0), (D, 0)]   # durchs Fenster gehoert; ab hebt+1.0 essen alle nicht mehr
teppich(amb, filt(re, 150, 1100), 0, 7.95, leiser, .0100, 1, -.2)
for t0, t1 in ((innen0, gart0), (gart1, innen1)):
    teppich(amb, uh, t0, t1, [(t0, .7), (a('teller'), .8), (HT, 1.1), (T2 - 1.3, 1.5), (T2 - .1, 1.5), (gart0, .8), (a('still'), 1.5), (a('boden'), 1.5), (a('E6'), .8), (T3 - 1.2, 1.2), (t1, .8)] if t0 == innen0 else [(t0, .8), (a('still'), 1.6), (a('boden'), 1.5), (a('E6'), .8), (T3 - 1.2, 1.2), (t1, .8)], .0060, .3, -.3); teppich(amb, of, t0, t1, [(t0, .7), (t1, .7)], .0040, 2, -.4); teppich(amb, wd_, t0, t1, [(t0, .5), (t1, .6)], .0050, 5, .3)
teppich(amb, fr, gart0, gart1, [(gart0, 1), (gart1, 1)], .0060, 1, .2, .3, .2)
# ---- Handlung
so = lambda t, g, p=0.: leg(fx, t, norm(filt(st('stoff', .85, 1.35, .03, .2), 300, 5000)), g, p)
gl = lambda i: ab_(f'weinglas_{1 + i % 4}', .5, aus=.35); hz = ab_('schritt_holz_2', .22)
au = rms(filt(k('auto_innen'), 60, 1400)); teppich(wes, au, 0, 2.3, [(0, .9), (.35, 1.2), (.9, .8), (1.5, .3), (2.3, .05)], .020, 1, .1, .1, .2)   # der Wagen faehrt quer durchs Bild
gs = [norm(st('geschirr_tablett_1', t - .02, t + .22, .003, .12)) for t in (2.7, 3.8, 4.2, 11.1, 11.4)]   # einzelne kleine Beruehrungen von Besteck und Teller
def besteck(t0, t1, hell, g, sch_=.8, pan=0.): z = np.random.default_rng(int(t0*10)); [tr(t, filt(gs[int(z.integers(5))], 250, hell), g*z.uniform(.6, 1), None, pan + z.uniform(-.25, .25)) for t in np.arange(t0, t1, sch_) + z.uniform(-.12, .12, len(np.arange(t0, t1, sch_)))]
besteck(4.95, a('hebt', .4), 2600, .05, .7); besteck(a('flur', .4), a('N0') - .2, 2400, .035); besteck(a('N0', .1), a('dreh', .2), 8000, .075, .62)
tr(a('hebt', .5), filt(gs[3], 300, 5000), .10, 'Alle Gabeln bleiben stehen', -.1); tr(a('dreh', .75), filt(gs[4], 300, 8000), .11, 'Alle legen das Besteck hin', -.2); tr(a('dreh', .88), filt(gs[1], 300, 8000), .08, None, .2)
so(w('E1', 0, .05), .06); [so(w('E1', 0, .3 + .1*i), .02) for i in range(2)]
S = Schritte(KL); L = [q for q in json.load(open(B + '/schritte.json')) if q[1] == 'du']; oh = set(); L = [q for q in L if not (round(q[0], 2) in oh or oh.add(round(q[0], 2)))]
schnee = lambda t: t < innen0 or t > innen1
EV += S.setze(fx, [q for q in L if schnee(q[0]) and q[4] != 'rennen'], boden='schnee', laut=.075); EV += S.setze(fx, [q for q in L if not schnee(q[0])], boden='holz', laut=.080)
for i, q in enumerate(q for q in L if q[4] == 'rennen' and q[0] > LT + .30): S.setze(fx, [q], boden='schnee', laut=.20); tr(q[0], norm(filt(hz, 45, 500)), .13, 'rennt im Schnee', .1)
so(a('E1', 4.75), .05, .1); tr(a('E1', 5.22), ab_('klinke_2', .4), .15, 'Hand drueckt die Klinke', .2); tr(a('E1', 5.45), norm(filt(ab_('diele_knarrt', .7, aus=.3), 300, 4000)), .07, 'Haustuer geht auf', .2); tr(schn(a('flur')) + .06, ab_('tuer_zu', .8, aus=.4), .10, None, .4)
so(w('E2', 6, .3), .04); so(w('E2', 8, .1), .05, .2); tr(a('dreh', .22), norm(filt(ab_('diele_knarrt', .5, aus=.3), 200, 3500)), .06, 'Alle drehen sich um', -.1); so(a('dreh', .1), .07); tr(a('teller', 1.42), norm(filt(ab_('stuhl_1', .7, aus=.3), 150, 5000)), .11, 'Er steht vom Platz auf', -.1); so(a('teller', 1.6), .05); so(a('wand', .55), .05); tr(a('wand', 1.45), norm(filt(ab_('stuhl_2', .6, aus=.3), 120, 4000)), .10, 'Er setzt sich wieder', -.1)
for i in range(5): tr(a('teller', .35 + .34*i), tief(gl(0), 1/(1 + .06*i)), .12 + .02*i, f'Teller {i + 1}', -.3 + .15*i)
so(HT + .3, .05, .3); so(HT + .55, .05, -.3)
tr(T2 - 1.35, norm(filt(ab_('diele_knarrt', .8, aus=.3), 200, 3000)), .07, 'Diele knarrt vor dem Spiegel')
for i in range(4): tr(a('garten', .12 + .44*i), norm(filt(hz, 120, 3000)), .06, 'Er laeuft ueber die Bretter' if not i else None, -.1)
leg(fx, a('garten', .75), norm(filt(st('stoff', .85, 1.7, .1, .15), 900, 7000)), .05)
tr(a('garten', 1.62), norm(filt(ab_('kratzen_1', .18, aus=.1), 700, 9000)), .15, 'Nagel ritzt die Hand', -.1); [tr(a('garten', q), norm(filt(st('lippen_blasen_1', .85, 1.35, .06, .2), 500, 6000)), .085, 'Mama pustet' if i == 0 else None, .15) for i, q in enumerate((3.70,))]
tr(a('still', 3.3), norm(filt(ab_('diele_knarrt', .9, aus=.4), 90, 1800)), .10, 'Etwas unter dem Tisch', .1)
kn = [filt(ab_(f'knochen_brechen_{1 + i % 2}', .35, aus=.2), 200, 7000) for i in range(2)]; knl = [norm(np.tanh(2.2*norm(filt(tief(ab_(f'knochen_brechen_{1 + i % 2}', .6, aus=.25), .88), 70, 9000)))) for i in range(2)]
for i, q in enumerate((4.02, 4.72, 5.42)): tr(a('still', q), knl[i % 2], (.42, .48, .60)[i], 'Beide Fuesse knacken nach hinten' if not i else 'noch ein Knacken', -.1)   # laut wie brechende Knochen, genau auf der Drehung
tr(KT + 1.14, ab_('klinke_2', .4), .20, 'Hand findet die Klinke', .2); tr(KT + 1.48, ab_('klinke_ruettelt', .5, aus=.2), .20, 'Abgeschlossen', .2)
so(KT + 3.2, .06, .1); tr(KT + 4.20, norm(filt(ab_('schluessel_dreht', .45, aus=.12), 200, 10000)), .20, 'Schluessel dreht sich', .2); tr(KT + 4.60, norm(ab_('riegel_2', .5, aus=.2)), .24, 'Riegel geht auf', .2)
stu = norm(filt(ab_('stuhl_3', .9, aus=.3), 120, 5000)); tr(KT + 5.38, rand(stu[int(.060*SR):], .004, .02), .20, 'Er steht auf', -.1); tr(KT + 6.05, norm(kn[0]), .16, None, -.1)
tr(T3 - 1.20, norm(filt(ab_('lichtschalter_1', .3, aus=.1), 200, 9000)), .16, 'Licht geht aus', -.2)
for i, t in enumerate((T3 + 1.25, T3 + 1.7, T3 + 2.15)): tr(t, norm(kn[i % 2]), (.36, .15, .15)[i], 'Sein Kopf knackt herum', -.1)
tr(LT + .15, ab_('tuer_knallt', .9, aus=.4), .26, 'Tuer fliegt auf', .3)
so(a('waehlt', .1), .05)
pi_ = norm(filt(ab_('handy_vibriert', .5, aus=.2), 300, 3400))
tr(a('waehlt', .75), norm(filt(hz, 1200, 8000)), .05, 'Finger waehlt'); tr(a('waehlt', 1.05), norm(filt(st('telefon_klingelt', .0, .9, .02, .1), 350, 3000)), .06, None, -.1)
so(WT + 2.2, .05); so(T4 + .75, .05, .1)
# ---- Atem: nur wo man ihn sieht oder hoert
puf = AT.zerlege(lade(f'{KL}/keuchen_mann.ogg') if os.path.exists(f'{KL}/keuchen_mann.ogg') else lade(f'{KL}/atem_mann.ogg')); r = np.random.default_rng(4)
def puste(t, d, g, z=at, f=1.): s, m = puf[1][int(r.integers(len(puf[1])))]; leg(z, max(0, t + d*.45 - m/SR), tief(filt(s, 300, 4200), f), g); s, m = puf[0][int(r.integers(len(puf[0])))]; leg(z, max(0, t - .32 - m/SR), tief(filt(s, 400, 5000), f), g*.45)
stumm = lambda t, d: any(z.get('w') and z['a'] - .05 < t + d*.5 < z['b'] for z in Z.values())
AT_L = [(q[0] - .1, .35, .11) for q in json.load(open(B + '/atem.json'))] + [(t, .5, .07) for t in np.arange(LT + 2.9, a('E7') - .3, .95)] + [(t, .5, .05) for t in np.arange(WT + .4, T4 - 1.6, 1.4)] + [(t, .5, .05) for t in (HT + 1.2, HT + 2.6, HT + 4.6, a('spiegel', .4), a('still', 1.0), a('still', 2.6), KT + .3, KT + 2.4, KT + 3.4, KT + 5.1, KT + 6.8)]
for t, d, g in AT_L:
    if not stumm(t, d): puste(t, d, g)
for t in (T2 + 1.0, T3 + 1.5, T3 + 2.4, T4 + 3.0, a('schluss', .9)): puste(t, .8, .09, wes, .72)      # er atmet tiefer als du
# ---- Spannung: vor jedem Schreck reisst alles ab
dr = rms(filt(k('drone_dunkel'), 34, 420)); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; herz = [rms(filt(k(q), 40, 9000)) for q in ('herzschlag_handy', 'herzrasen_handy')]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
V = ((T1, 1.05), (T2, 1.25), (T3, 1.12), (T4, 1.8))
ab = [.05] + [t + 1.7 for t, _ in V]; bi = [t - d for t, d in V] + [D - .04]
for i, (t0, t1) in enumerate(zip(ab, bi)):
    if t1 - t0 < 1: continue
    g = (.011, .012, .013, .017, .018)[i]; teppich(mus, tp[i % 2], t0, t1, [(t0, .5), (t0 + 1.5, .8), (t1, 1.3)], g, 2 + i, 0, .4, .08); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.7, 3*i, 0, .3, .06)
mus *= np.interp(np.arange(N)/SR, [gart0 - .1, gart0 + .1, gart1 - .1, gart1 + .1], [1, .18, .18, 1])[:, None]                 # im Garten von frueher ist fast alles gut
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), min(.8, n/SR/3), .06), g)
bis(ge[0], 4.8, bi[0], .013); bis(ge[1], HT, bi[1], .012);
bis(herz[0], a('still', -1), a('boden'), .022); bis(ge[0], a('still'), a('boden'), .013); bis(ge[1], a('E6'), bi[2], .016); bis(ge[0], a('M1', 2), bi[3], .019);
# Herz: eigene Spur, klar im Vordergrund. Musik und Raum gehen dort zurueck, unter Sprache tritt es etwas zurueck, vor jedem Schreck reisst es ab
hs = np.zeros((N, 2)); HERZ = [(0, T1 - 4.2, bi[0], (.6, 1)), (0, HT, HT + 4.3, (.6, 1)), (1, T2 - 4.6, bi[1], (.7, 1.1)), (0, a('still', -.1), a('boden', .2), (.7, 1)), (1, T3 - 4.4, bi[2], (.7, 1.1)), (1, T3 + 1.3, a('laterne', .6), (1.1, .8)), (0, a('waehlt'), a('waehlt', 1.5), (.7, .8)), (1, WT, bi[3], (.6, 1.25)), (1, T4 + 3.3, a('schluss', 1.5), (.30, .85))]
for i, t0, t1, ku in HERZ: teppich(hs, herz[i], t0, t1, [(t0, ku[0]), (t1, ku[1])], .060, 0, 0, .35, .06)
imh = np.clip(maximum_filter1d((abs(hs[:, 0]) > 1e-3).astype(float), int(.9*SR)), 0, 1); imh = uniform_filter1d(imh, int(.3*SR)); mus *= (1 - .72*imh)[:, None]; amb *= (1 - .60*imh)[:, None]
def schlaege(x):   # Zeiten der einzelnen Schlaege fuer herzpruefe.py
    q = filt(x, 250, 6000); m = 480; h = np.convolve(np.sqrt((q[:len(q)//m*m].reshape(-1, m)**2).mean(1)), np.ones(3)/3, 'same'); L = []
    for i in range(3, len(h) - 3):
        lo = h[max(0, i - 60):i + 60].max()
        if h[i] == h[max(0, i - 14):i + 15].max() and h[i] > .55*lo and h[i] > 1e-4 and (not L or i/100 - L[-1] > .30): L.append(i/100)
    return [round(t, 2) for t in L]
json.dump(schlaege(hs.mean(1)), open(B + '/herz.json', 'w'))
stoer = norm(filt(st('schrei_verzerrt_1', .2, .55, .004, .03), 500, 7000)); tr(HT + 4.42, np.sign(stoer)*np.abs(stoer)**.6, .20, 'Bildstoerung, sein Gesicht')
for d in (1.55, 1.71): tr(a('schluss', d), norm(filt(hz, 2200, 9000)), .09, 'Laterne flackert' if d < 1.6 else None, -.2)
for z, r_ in ((mus, .06), (amb, .25), (hs, .12), (at, .1)): leer(z, a('still', 3.99), .70, .30, r_)   # fast still vor dem Knacken
for t, d in V: leer(hs, t, d, .04); leer(mus, t, d, .04); leer(at, t, min(d, .6), .4); leer(fx, t, min(d, .45), .1); leer(wes, t, min(d, .45), .1); leer(amb, t, min(d, 1.4), .3, .30)
# ---- Schreckmomente: jeder mit eigenem Klang, der letzte ist der staerkste
kurz = lambda x: x[max(0, int((anschlag(x) - .03)*SR)):][:int(3.2*SR)]
def schreck(t, Q, g, halten, weg, laut=None): z = np.zeros((N, 2)); schlag(z, t, [kurz(k(q) if isinstance(q, str) else q) for q in Q], laut or [.65] + [1]*(len(Q) - 1)); z = np.tanh(z*3.2)*.32; z *= np.interp(np.arange(N)/SR, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
hd = norm(tief(ab_('knochen_brechen_1', 1.2, aus=.4), .8)); hol = norm(filt(ab_('fenster_tuer_splittert', 1.6, aus=.5), 90, 9000)); sh = norm(kurz(k('schrei_haende_1')))
schreck(T1, ['schreck_schlag_1', 'geigen_reissen_1', 'schrei_verzerrt_2', hd], .82, .35, .45, [.6, 1, .8, 1.2])
schreck(T2, ['schreck_schlag_2', 'glas_zerbricht_1', 'geigen_reissen_2', 'schrei_verzerrt_1'], .97, 1.45, .9, [.6, 1.2, 1, 1])
schreck(T3, ['schreck_schlag_1', hol, 'geigen_reissen_1', 'turm_schrei', 'knochen_brechen_2'], .92, .70, 1.0, [.8, .9, 1, 1.1, 1.2])
schreck(T4, ['schreck_schlag_2', sh, 'schrei_verzerrt_1', 'geigen_reissen_2', 'knochen_brechen_1', 'schrei_verzerrt_2', 'glas_zerbricht_2'], 1., 2.35, .80, [.7, 1.4, 1, 1, 1.1, .9, .7])
for q, g_ in ((1.75, .20), (2.35, .26), (2.95, .30)): tr(T4 + q, knl[0 if q > 2 else 1], g_, 'Der Mund reisst auf' if q < 2 else None)
for t, n in ((T1, 'Alle Haende gehen hoch'), (T2, 'Gesicht im Spiegel'), (T3, 'Er haengt kopfueber da'), (T4, 'Er steht hinter dir')): EV.append([round(t, 3), n])
# ---- Stimmen: E8 beginnt als Erzaehler und kippt in die Stimme des Nachahmers (N2, gleiche Worte)
sp = np.zeros((N, 2)); lies = lambda n: (lambda x: np.pad((x if x.ndim == 1 else x.mean(1))[:N], (0, max(0, N - len(x)))))(sf.read(f'{B}/spur_{n}.wav')[0]); T = np.arange(N)/SR
pegel = lambda x, t0, t1: np.sqrt((x[int(t0*SR):int(t1*SR)]**2).mean()) + 1e-9
roh, zeit = sf.read(f'{B}/roh_nach.wav')[0], json.load(open(f'{H}/stimme/nachahmer-nach.json')); roh = roh if roh.ndim == 1 else roh.mean(1)
ZW = [q for q in zeit if q['text'] == 'Du'][-1]['start']; Y0 = [q for q in zeit if q['text'] == 'Sehr'][-1]['start'] - .08; n2 = lambda: roh[int(Y0*SR):].copy()   # N2: letzte Zeile der Aufnahme, 'Du' liegt genau auf dem 'Du' des Erzaehlers
kip = w('E8', 2, -.06)
for n_, gn, pan in (('erz', 1.0, 0), ('du', 1.05, .05), ('nach', 1.05, -.12), ('mutter', 1.05, -.10)):
    x = lies(n_)
    if n_ == 'erz': x = filt(x, 70); x *= np.interp(T, [a('E8'), kip, w('E8', 4)], [1, 1, .0])
    elif n_ == 'mutter': y = filt(x, 330, 3600); y = np.tanh(y*4)/4; m = (T > a('M1', -.1)) & (T < e('M1', .2)); y *= pegel(x, a('M1'), e('M1'))/pegel(y, a('M1'), e('M1')); x = np.where(m, y, hall(x, .3, 3200, .08)[:N])
    else: x = hall(filt(x, 80), .30, 3200, .08)[:N]
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*gn
def tiefer(x, f):   # Tonhoehe runter, Tempo gleich
    q = B + '/tief-'; sf.write(q + 'a.wav', x, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', q + 'a.wav', '-af', f'rubberband=pitch={f}:pitchq=quality:window=long:formant=shifted', '-c:a', 'pcm_f32le', q + 'b.wav'], check=True); y = sf.read(q + 'b.wav')[0]; return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
y = n2(); y = tiefer(y, .80); y = filt(y, 45) + .55*filt(y, 60, 220) + .35*filt(y, 1800, 6500); y = hall(y, .5, 3000, .10); y = y/np.abs(y).max()*np.abs(lies('erz')).max(); print('N2 %.2f s ab %.2f' % (len(y)/SR, w('E8', 2))); n0 = w('E8', 2) - (ZW - Y0); q = np.arange(len(y))/SR + n0; leg(sp, n0, y*np.interp(q, [kip - .30, kip], [.0, 1.45]), 1.)
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)
b = uniform_filter1d(np.clip(maximum_filter1d(h, int(.4*SR))/.03, 0, 1), int(.25*SR)); md = 1 - .84*b; wd = 1 - .80*b; sch *= (1 - .75*np.clip(h/.045, 0, 1))[:, None]
HG = fx*(.45 + .55*duck[:, None]) + amb*(1 - .45*b)[:, None] + wes*wd[:, None] + at*duck[:, None] + mus*md[:, None] + hs*(1 - .45*b)[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); f_ = fx + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); R = [(q, int(z['a']*SR), int(z['b']*SR)) for q, z in Z.items() if z.get('w')]
print('Abstand Stimme zu allem dB:', ' '.join(f'{q}:{db(sp[i:j]*.92) - db(HG[i:j]):.0f}' for q, i, j in R)); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
