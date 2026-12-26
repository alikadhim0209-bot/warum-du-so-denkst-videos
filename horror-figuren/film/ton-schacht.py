"""Ton fuer "Der Schacht hinter deinem Haus": Stimmen und nur Aufnahmen aus klaenge/ und klaenge-nutzer/ im privaten Repo. Der Schacht atmet leise und kommt bei jedem Blick naeher.
Voellige Stille bei "Jonas ist noch da" und vor dem letzten Satz. Biss, Kauen und Schlucken (lauteste Stelle) liegen getrennt in schreck.wav und werden von mix-schacht.sh (film/schreckton.py) dazugemischt.
KL=/pfad/klaenge python3 film/ton-schacht.py <build>  ->  roh.wav, fx.wav, ereignisse.json   (zeiten.json = {s: window.schnitte, z: window.zeiten})"""
import json, os, sys, glob, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.signal import fftconvolve
from schreckton import schlag, moment
from schritte import lade, filt, treffer, anschlag, einzeln, SR
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); SC = ZT['s']; T = ZT['z']; D = P['dauer']; N = int(D*SR); TE = T['T_ENDE']
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d; sn = lambda t: min(SC, key=lambda q: abs(q - t))
_k = {}
def k(n):
    if n not in _k: x = lade(glob.glob(f'{KL}/{n}.ogg')[0] if '-' not in n[:1] else n); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = min(len(x)//2, int(ein*SR)), min(len(x)//2, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
norm = lambda x: x/np.abs(x).max(); tempo = lambda x, q: np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
def st(n, t0, t1, ein=.01, aus=.05, lo=None, hi=None, q=1.): return norm(rand(filt(tempo(k(n)[int(t0*SR):int(t1*SR)], q), lo, hi), ein, aus))
def ab(n, d, lo=None, hi=None, q=1.): x = k(n); i = max(0, int((anschlag(x) - .004)*SR)); return norm(rand(filt(tempo(x[i:i + int(d*q*SR)], q), lo, hi), .002, d*.55))   # ab dem Anschlag
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 120, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); EV = []
def tr(t, x, g, name=None, pan=0.):
    treffer(fx, t, x, g, pan)
    if name: EV.append([round(t, 3), name])
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
# ---- Atem des Schachts: tief gelegtes Ausatmen
am = k('atem_mann'); hu = np.convolve(np.abs(am), np.ones(4800)/4800, 'same'); i0 = int(np.argmax(hu[:int(6*SR)])); am_ = am[max(0, i0 - int(.55*SR)):i0 + int(.8*SR)]
hauch = norm(rand(hall(filt(tempo(am_, .52), 60, 900), 1.6, 900, .6), .5, 1.2))
for t, g in ((w('E0', 6, .1), .12), (sn(a('LAUSCH')) + .1, .15), (sn(a('E2')) + .2, .09), (w('E2', 15, .5), .17), (sn(a('RAUCH')) - .05, .22), (sn(a('E9', 2.3)) + .1, .16), (a('AUGEN', -.1), .18)): leg(at, t, hauch, g)
stoffe = [st('stoff', .85, 1.35, .05, .15, 180, 5200), st('vorhang_2', .95, 1.5, .08, .2, 180, 5200), st('vorhang_3', .60, 1.1, .05, .2, 180, 5000), st('vorhang_4', .35, .85, .05, .2, 180, 5000)]
gras = [ab(f'schaufel_erde_{i}', .30, 500, 6500) for i in (1, 2, 3, 4)]; plump = [ab('koerper_faellt_1', .5, 35, 380), ab('koerper_faellt_2', .5, 35, 300), ab('koerper_faellt_4', .45, 40, 420)]
tropf = [ab('wassertropfen_1', .22, 150, 5000, .7), ab('wassertropfen_2', .24, 150, 5000, .62), ab('taxi_wassertropfen', .24, 150, 4500, .55)]
wein = k('klassentreffen_wein_eingiessen'); hw = np.convolve(np.abs(wein), np.ones(9600)/9600, 'same'); iw = int(np.argmax(hw)); gluck = wein[max(0, iw - int(.6*SR)):iw + int(1.4*SR)]
schmatz = lambda q, d, o=0.: norm(rand(filt(tempo(gluck[int(o*SR):], q), 70, 1900)[:int(d*SR)], .04, d*.5))
# ---- Rueckblende
t0 = sn(w('E1', 4)); leg(fx, t0 + .05, stoffe[0], .10, .2); tr(t0 + .42, ab('papier', .30, 400, 9000), .24, 'Geldscheine greifen'); leg(fx, t0 + .62, st('papier', .2, .8, .05, .2, 500, 9000), .13, -.1)
tw = sn(w('E1', 9)); leg(at, tw, st('wind', 1, 5.0, .5, .5, 90, 1300), .075)
t0 = sn(w('E1', 16)); tr(t0 + .40, stoffe[1], .30, 'Stoss, nur Stoff', .2); leg(fx, t0 + .42, st('sog_schnitt_1', 0, min(.9, len(k('sog_schnitt_1'))/SR - .01), .05, .35, 60, 1400), .11)
t0 = sn(w('E1', 18)); tr(t0 + .42, gras[0] , .26, 'Brille faellt ins Gras', .1); leg(fx, t0 + .42, ab('schluesselbund_1', .12, 1800, 9000), .05, .1)
# ---- Probe
t0 = sn(a('E2')); tr(t0 + .10, plump[2]*.6 + np.pad(stoffe[2], (0, max(0, len(plump[2]) - len(stoffe[2]))))[:len(plump[2])]*.6, .16)
t0 = sn(w('E2', 5)); leg(fx, t0 + .02, st('klassentreffen_schrank_schrammt', .3, 1.0, .06, .15, 200, 2600), .10); leg(fx, t0 + .72, st('vorhang_2', .4, 1.6, .5, .15, 90, 2200, .8), .24)
t1 = sn(w('E2', 11)); leg(fx, t1 + .05, st('turm_eisen_knarrt', .3, 1.0, .05, .2, 150, 4000), .14); tr(t1 + .84, ab('klappe_auf_1', .35, 120, 6000), .30, 'Kuehlschranktuer klappt auf'); leg(fx, t1 + .85, st('sog_schnitt_2', 0, min(1.0, len(k('sog_schnitt_2'))/SR - .01), .3, .15, 60, 1800), .16)
t2 = sn(w('E2', 15)); leg(fx, t2 + .5, st('schaufel_erde_2', 0, .7, .2, .3, 600, 4500, .8), .035)
# ---- Buero: Schritte hinter Glas, dumpf
ST = [s for q in ('schritt_holz_1', 'schritt_holz_2', 'schritt_holz_3') for s in einzeln(k(q))]; t = np.ceil(sn(a('E3'))*5.2/np.pi)*np.pi/5.2; i = 0
while t < sn(w('E3', 10)): leg(at, t, norm(filt(ST[i % len(ST)], 60, 520)), .085*(1 + .3*np.sin(i*2)), .4*np.sin(t*.9)); t += np.pi/5.2; i += 1
# ---- Jonas, Kerze
kz = k('klassentreffen_kerzen_flackern'); tk = sn(a('E4')); lk = lambda t0, t1: rand(filt(np.resize(kz, int((t1 - t0)*SR)), 150, 5000), .3, .1); leg(at, tk, lk(tk, sn(w('E5', 4))), .045)
leg(at, tk, st('wind', 2, 9, .8, 1., 90, 1000), .035); leg(fx, a('E5', .22), stoffe[3], .06)
tr(sn(a('HEBT')) + .10, ab('schluesselbund_3', .14, 1500, 9000), .10, 'Brille in der Hand', -.1); leg(fx, sn(a('HEBT')), gras[2], .06)
tz = sn(a('KERZE')); sg = st('sog_schnitt_3', 0, min(1.2, len(k('sog_schnitt_3'))/SR - .01), .3, .02, 45, 700); sg = sg[:int(.74*SR)]; leg(fx, tz, rand(sg, .25, .015), .30)
tc = T['T_AUS']; td = sn(a('KERZE', .78)); leg(at, td, lk(td, tc), .13); pu = filt(tempo(am_, .9), 700, 5000); pu = pu[int(np.argmax(np.convolve(np.abs(pu), np.ones(2400)/2400, 'same'))) - int(.10*SR):][:int(.40*SR)]; tr(tc, norm(rand(pu, .02, .3)), .13, 'Kerze geht aus')
# ---- Morgen
t0 = sn(a('E7')); tr(t0 + .10, stoffe[2], .08); STI0, STI1 = w('E7', 5, -.12), sn(a('E8'))
# ---- Kueche: Uhr, spaeter ferne Stimmen
u0, u1 = sn(a('E8')), sn(w('E8', 7)); leg(at, u0, rand(filt(k('wanduhr'), 200, 5000)[:int((u1 - u0 + .8)*SR)], .1, .6), .09, .3)
ge = filt(k('gemurmel_zwei_1'), 180, 1100); u2 = sn(a('SEIL')); g0 = T['T_L5']; mg = rand(np.resize(ge, int((sn(w('E9', 8)) - g0)*SR)), 1.5, .5); leg(at, g0, hall(mg, 1.2, 1200, .5)[:len(mg) + 9600]*np.interp(np.arange(len(mg) + 9600)/SR, [0, 3, 7.5], [.5, 1, 1]), .055, -.2)
tr(T['T_L1'], ab('lichtschalter_1', .15, 300, 3500), .07, 'Erste Lampe geht an', -.3)
# ---- Seil
tr(T['T_ZUG'], ab('diele_knarrt', .55, 150, 3500, 1.25), .34, 'Seil spannt sich', .2); leg(fx, T['T_ZUG'] + .45, st('diele_knarrt', .2, 1.2, .1, .3, 200, 2600, 1.4), .09, .3); leg(fx, sn(a('E9')) + .5, st('diele_knarrt', .5, 1.6, .2, .4, 150, 2200, .8), .11)
t0 = sn(w('E9', 8)); leg(fx, t0 + .15, st('stoff', .1, 1.6, .15, .3, 300, 4500), .10); tr(t0 + .85, tropf[0], .10, 'Tropfen')
for i, (t, g) in enumerate(((T['T_ST'], .55), (T['T_ST'] + .44, .50))): pl = plump[2*i]; x = pl + .35*np.pad(schmatz(.55, .4, .2*i), (0, max(0, len(pl) - int(.4*SR))))[:len(pl)]; tr(t, norm(x), g, 'Stiefel sinkt ein', .1 - .2*i); leg(fx, t, gras[1 + i], .14)
# ---- bei Jonas
leg(fx, a('AUGEN', .02), gras[3], .07); tr(a('AUGEN', .80), tropf[1], .05)
# ---- Verwandlung: Steine schieben, Fleisch schmatzt
t0 = sn(a('SCHMATZ')); leg(fx, t0 + .1, st('klassentreffen_schrank_schrammt', .2, 2.2, .3, .5, 40, 420, .55), .30); leg(fx, t0 + .25, schmatz(.42, 2.0), .34); leg(fx, t0 + 1.3, schmatz(.6, 1.1, .5), .22, .3)
for i, (d, g) in enumerate(((.45, .20), (.95, .24), (1.4, .26), (1.75, .22), (2.2, .26))): tr(t0 + d, tropf[i % 3], g, None, .5*(-1)**i)
t0 = sn(a('E10')); klack = [ab(f'schritt_stein_{i}', .16, 90, 1500, .7) for i in (1, 2, 3, 4)]
for i, d in enumerate((.35, .95, 1.45, 2.3, 3.0, 4.1, 5.0, 5.8, 6.9)): leg(fx, t0 + d, klack[i % 4], .12, .5*(-1)**i); leg(fx, t0 + d + .12, tropf[(i + 1) % 3], .13, -.4*(-1)**i)
t0 = w('E10', 11); leg(fx, t0 + .5, schmatz(.38, 2.6), .20); leg(fx, T['T_ZAHN'] + .75, norm(hall(filt(tempo(am_, .36), 40, 650), 1.8, 700, .7)), .42); leg(fx, T['T_ZAHN'] + 1.9, schmatz(.33, 1.8, .4), .26)
# ---- Zunge
t0 = T['T_S']
for i, (d, g) in enumerate(((.12, .42), (1.05, .36), (1.98, .32))): leg(fx, t0 + d - .12, schmatz(.36 + .03*i, .9, .2 + .25*i), g); leg(fx, t0 + d, st('stoff', .1 + .3*i, .8 + .3*i, .15, .3, 60, 1400, .75), .22*(1 - .15*i)); leg(fx, t0 + d + .05, gras[i], .13); leg(fx, t0 + d + .20, plump[(1 + i) % 3], .20*(1 - .15*i))
leg(fx, sn(a('LICHT')) + .1, st('sog_schnitt_4', 0, min(.8, len(k('sog_schnitt_4'))/SR - .01), .3, .3, 90, 1500), .07)
S0, S1 = a('STILLE', .02), w('J5', 0, -.05)
# ---- Biss, Kauen, Schlucken, zufriedenes Atmen: eigene Spur, laeuft in mix-schacht.sh deutlich lauter als alles andere
es = np.zeros((N, 2)); TB = T['T_BISS']; satt = lambda x, q: np.tanh(norm(x)*q)/np.tanh(q); tief = lambda d: norm(rand(filt(k('schlag_tief'), 28, 260)[max(0, int((anschlag(k('schlag_tief')) - .004)*SR)):][:int(d*SR)], .002, d*.7))
bi = k('biss_knacken_4'); i = int((anschlag(bi) - .004)*SR); hb_ = np.convolve(bi**2, np.ones(960)/960, 'same'); i = int(np.argmax(hb_ > hb_.max()*.12)); bi = rand(bi[max(0, i - 100):i + int(.62*SR)], .001, .15); bi2 = k('biss_knacken_1'); hb_ = np.convolve(bi2**2, np.ones(960)/960, 'same'); i = int(np.argmax(hb_ > hb_.max()*.12)); bi2 = rand(tempo(bi2[max(0, i - 100):i + int(.45*SR)], .78), .001, .2)
EV.append([round(TB, 3), 'Biss']); leg(es, TB, satt(bi, 5.), .95); leg(es, TB + .035, satt(bi2, 4.), .50, .15); leg(es, TB, tief(.6), .55)
# vor dem Biss bleibt es ganz still
ka = lambda n, t0, t1, q=.80: rand(tempo(k(n)[int(t0*SR):int(t1*SR)], q), .02, .10)
for d, (n, t0, t1), (n2, u0, u1), g, pan in ((.74, ('kauen_nass_3', .95, 1.47), ('kauen_nass_1', .55, .95), .62, -.18), (1.36, ('kauen_nass_3', 1.95, 2.50), ('kauen_nass_2', .95, 1.30), .60, .18), (2.00, ('kauen_nass_1', 1.40, 1.92), ('kauen_nass_3', 1.0, 1.3), .56, -.06)):
    leg(es, TB + d, satt(ka(n, t0, t1), 6.), g*1.2, pan); leg(es, TB + d + .02, satt(ka(n2, u0, u1), 4.), g*.60, -pan); leg(es, TB + d + .06, tief(.4), .22)
sl = k('schluck_tief_2'); leg(es, TB + 2.66, satt(rand(sl[int(1.08*SR):int(1.90*SR)], .03, .08), 1.8), .74); leg(es, TB + 2.66, rand(filt(sl[int(.34*SR):int(.80*SR)], 60, 3000), .02, .1), .8); leg(es, TB + 2.92, tief(.7), .5)
at_ = k('atem_schacht_2'); leg(es, TB + 3.72, satt(rand(at_[:int(3.1*SR)], .05, 1.7), 1.3), .27)
# ---- Drei Schreckmomente: die Zaehne schnappen zu, der Himmel schnappt zu, und am Schluss (am staerksten) der Biss. Der Biss klingt schnell ab, damit das Kauen frei steht
TZ = T['T_ZAHN']; sch = np.zeros((N, 2)); s2 = np.zeros((N, 2)); EV.append([round(TZ, 3), 'Zaehne schnappen zu'])
schlag(sch, TZ, [k(q) for q in ('schreck_schlag_1', 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_1')]); dicht = lambda x, q: np.tanh(np.stack([filt(x[:, c], 60) for c in (0, 1)], 1)/np.abs(x).max()*q)/np.tanh(q); sch = dicht(sch, 3.); sch *= np.interp(np.arange(N)/SR, [TZ + 1.0, TZ + 2.6], [1, 0])[:, None]
TH = T['T_HIM']; s3 = np.zeros((N, 2)); EV.append([round(TH, 3), 'Himmel schnappt zu']); schlag(s3, TH, [k('schreck_schlag_1'), k('knochen_brechen_2'), k('schrei_verzerrt_2'), norm(tempo(k('geigen_reissen_1'), .85))], [.8, 1.2, .8, .9]); s3 = dicht(np.stack([filt(s3[:, c], 140) for c in (0, 1)], 1), 6.); s3 *= np.interp(np.arange(N)/SR, [TH + .6, TH + 1.7], [1, 0])[:, None]**1.5
schlag(s2, TB, [k(q) for q in ('schreck_schlag_2', 'schrei_verzerrt_2', 'geigen_reissen_2', 'knochen_brechen_2')], [.8, 1., .9, 1.2]); s2 = dicht(np.stack([filt(s2[:, c], 80) for c in (0, 1)], 1), 16.); s2 *= np.interp(np.arange(N)/SR, [TB + .38, TB + .72, TB + 1.6], [1, .10, 0])[:, None]
hoch = lambda x, t0, t1: moment(x[int(t0*SR):int(t1*SR)]).max(); s2[:] = s2*10**(-hoch(s2, TB - .2, TB + 1)/20); sch *= 10**((-4.0 - hoch(sch, TZ - .2, TZ + 2))/20); es *= 10**((-6.5 - hoch(es, TB + .7, TB + 2.6))/20); s3 *= 10**((-5.52 - hoch(s3, TH - .2, TH + 1.5))/20); s2 += sch + s3
# das Laub sinkt ein, die Kirsche faellt hinein
kl = k('schluck_tief_4'); leg(fx, TE + .15, rand(filt(kl[int(.3*SR):int(1.5*SR)], 40, 900), .2, .4), .20); tr(T['T_KIR'], tropf[0], .34, 'Kirsche faellt hinein'); leg(fx, TE + .50, ab('schaufel_erde_2', .5, 500, 4500), .07, -.1); leg(fx, T['T_KIR'] + .12, schmatz(.5, .6), .22)
leg(fx, T['T_KARTE'], tief(1.4), .20)
fx = np.stack([hall(fx[:, c], .35, 1500, .10)[:N] for c in (0, 1)], 1)
# ---- Musik: tiefer Ton, ab dem Seil die Klangflaeche "from below"
dr = filt(k('drone_dunkel'), 32, 420); rms = lambda x: x/np.sqrt((x**2).mean())
def lang(x, n): 
    q = int(2*SR); y = x.copy(); f = np.linspace(0, 1, q)
    while len(y) < n: y = np.concatenate([y[:-q], y[-q:]*np.sqrt(1 - f) + x[:q]*np.sqrt(f), x[q:]])
    return y[:n]
_f = glob.glob(os.path.join(os.path.dirname(KL), 'klaenge-nutzer', 'The_Sound_From_Below*'))[0]; un = lade(_f)[int(20*SR):int(75*SR)]; tm = np.arange(N)/SR
hd = np.interp(tm, [0, .5, 3.9, 4.1, 9, 11.4, 11.6, 13, 19.1, 19.3, 28, tz, tz + .74, tz + .76, 47, STI0 - .1, STI0, STI1, 58, S0 - .1, S0, D], [0, .7, .7, .4, .9, .9, .3, .5, .8, .3, .35, .7, 1.4, .15, .3, .3, 0, 0, .5, .8, 0, 0])
hb = np.interp(tm, [u2, u2 + 3, a('AUGEN'), a('J2'), a('SCHMATZ'), a('E10'), w('E10', 11), a('MAUL', 2), a('RUF2'), a('J3'), S0 - .15, S0, TE, TE + .6, D - .3, D], [0, .6, .8, .5, .7, .6, .9, 1.4, .55, .45, .5, 0, 0, .5, .5, 0])
mus += (rms(lang(dr, N))*hd*.012 + rms(lang(filt(un, 35, 3500), N))*hb*.017)[:, None]
# Spannung: Brummen, ein Herz, das schneller wird, und schiefe steigende Geigen; beides reisst vor dem Schreck ab
tp = rms(lang(filt(k('spannung_teppich_1'), 40, 6000), N)); mus += (tp*np.interp(tm, [0, 13, 20, 27, 31, 43, 47, STI0 - .1, STI0, STI1, 60, a('AUGEN'), a('SCHMATZ'), e('E10'), TZ + 1, a('J3'), S0 - .1, S0, D], [0, 0, .5, .5, .3, .6, .4, .6, 0, .2, .8, .9, 1.1, 1.3, 1.0, .9, 1.0, 0, 0])*.012)[:, None]
for hz, gg, t1 in ((k('herz_schneller_1'), k('geigen_steigen_1'), e('E10', .06)), (k('herz_schneller_2'), k('geigen_steigen_2'), S0)):
    for x, g, d in ((rms(filt(hz, 35, 3000)), .013, 12.5), (rms(filt(gg, 120, 7000)), .009, 9.)):
        if t1 == S0: d = S0 - (TZ + 2.5)
        x = x[max(0, len(x) - int(d*SR)):]; n = len(x); x = x*np.linspace(.12, 1, n)**1.3; x[-480:] *= np.linspace(1, 0, 480); leg(mus, t1 - n/SR, x, g)
# ---- Stimmen
sp = np.zeros((N, 2)); lo = lambda n: (lambda x: np.pad((x if x.ndim == 1 else x.mean(1))[:N], (0, max(0, N - len(x)))))(sf.read(f'{B}/spur_{n}.wav')[0])
ez, jo, ru = lo('erz'), lo('jonas'), lo('rufer'); jj = jo.copy(); grenze = int(a('AUGEN')*SR); jj[:grenze] = hall(filt(jo[:grenze], 80), .25, 3200, .05)[:grenze]; jj[grenze:] = hall(filt(jo[grenze:], 80), 1.1, 2200, .17)[:N - grenze]
sp += (hall(filt(ez, 70), .22, 3600, .05)[:N]*1.0 + jj*1.12)[:, None]
ruf = ru[int(a('R0', -.05)*SR):int(e('R0', .1)*SR)]; fern = hall(filt(ruf, 220, 3000), 1.6, 1700, .55); leg(sp, a('R0', -.05), fern, .55, -.25); tief = hall(filt(ruf, 150, 950), 1.4, 800, .7); leg(sp, a('RUF2', .02), tief, .62, .15)
# einzelne herausknallende Woerter sanft auf die Hoehe der uebrigen holen
Lm = moment(sp); zl = np.percentile(Lm[Lm > Lm.max() - 25], 96)
for _ in range(3): Lm = moment(sp); gm = np.minimum(0, zl - np.interp(np.arange(len(Lm))/100, [a('MAUL', 1.5), a('RUF2')], [0, 3.3]) - Lm); gm = np.convolve(np.pad(gm, 12, 'edge'), np.hanning(25)/np.hanning(25).sum(), 'valid'); sp *= 10**(np.interp(tm, np.arange(len(gm))/100, gm)/20)[:, None]; print('Woerter angeglichen, hoechstens', round(gm.min(), 1), 'dB')
lange = np.hanning(9600)/np.hanning(9600).sum(); h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, lange, 'same'), 0, None)); duck = (1 - .55*np.clip(h/.05, 0, 1))[:, None]
fxm = fx*(.45 + .55*duck) + at*duck + mus*(.4 + .6*duck)
st_ = np.interp(tm, [STI0 - .25, STI0, STI1 - .02, STI1, S0 - .25, S0, S1, S1 + .1, e('J5'), e('J5', .1)], [1, 0, 0, 1, 1, 0, 0, .0, 0, 1])[:, None]; fxm *= st_; fxm *= np.interp(tm, [a('MAUL', 1.5), a('RUF2'), a('J3', -.2), a('J3'), S0, S1], [1, .75, .75, .55, .55, 1])[:, None]; fxm *= np.interp(tm, [Z['J4']['b'] - .1, Z['J4']['b'], S0, S1, S1 + .1], [1, .4, 0, 0, 1])[:, None]   # die beiden Stellen voelliger Stille
zs = np.interp(tm, [Z['E10']['w'][-1]['b'] + .02, Z['E10']['w'][-1]['b'] + .08, TZ - .005, TZ], [1, 0, 0, 1])[:, None]; fxm *= zs; sp *= zs; sp *= np.interp(tm, [e('J5', .02), e('J5', .10), TB + .5, TB + .6], [1, 0, 0, 1])[:, None]; fxm *= np.interp(tm, [e('J5'), e('J5', .05), TB, TB + .1], [1, 0, 0, 1])[:, None]   # kurz vor beiden Schlaegen ganz still
m = sp*.92 + fxm; es[-int(.02*SR):] *= np.linspace(1, 0, int(.02*SR))[:, None]; m[-int(.02*SR):] *= np.linspace(1, 0, int(.02*SR))[:, None]; es *= np.interp(np.arange(N)/SR, [TB + .3, TB + .6], [.35, 1])[:, None]; es = es + s2; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', es, SR, subtype='FLOAT'); FE = fx*st_*zs + es; sf.write(B + '/fx.wav', FE/max(1, np.abs(FE).max()), SR, subtype='FLOAT'); json.dump(EV, open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); q_ = lambda x, z: db(x[int(z['a']*SR):int(z['b']*SR)])
print('Stimme minus Hintergrund dB:', ' '.join(f"{q}:{q_(sp, z) - q_(fxm, z):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{q_(sp, z):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel stumme Stellen', ' '.join(f"{q}:{q_(m, z):.0f}" for q, z in Z.items() if not z.get('w'))); print('Essen Spitze', round(20*np.log10(np.abs(es).max()), 1))
