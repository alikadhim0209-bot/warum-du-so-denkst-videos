"""Ton fuer "Er liegt seit elf Naechten neben dir": Stimmen und nur echte ElevenLabs-Aufnahmen aus dem privaten Ordner (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt).
KL=<klaenge> python3 film/ton-elfnaechte.py <build> -> roh.wav, schreck.wav, ereignisse.json"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve, butter, sosfilt
from schritte import lade, filt, treffer, anschlag, SR
from schreckton import schlag, stille as leer, moment
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; SC = ZT['s'] + [D]; N = int(D*SR); _k = {}
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
def k(n):
    if n not in _k: x = lade(f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean()); st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
def ab_(n, d, vor=.02, ein=.002, aus=.15): i = anschlag(k(n)); return norm(st(n, max(0, i - vor), min(len(k(n))/SR, i + d), ein, aus))
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
tief = lambda x, f: np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)
fx, amb, wes, mus, sch, sti = (np.zeros((N, 2)) for _ in range(6)); EV = []
def leg(z, t, x, g, pan=0., name=None):
    if t < 0: x = x[int(-t*SR):]; t = 0
    i = int(t*SR); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
    if name: EV.append([round(t, 3), name])
def tr(t, x, g, name=None, pan=0.): leg(fx, t - anschlag(x), x, g, pan, name)
def lauf(x, ab, n, ub=.6): u = int(ub*SR); y = x.copy(); q = np.linspace(0, 1, u); y = np.concatenate([y[u:-u], y[-u:]*np.sqrt(1 - q) + y[:u]*np.sqrt(q)]); return np.take(y, int(ab*SR) + np.arange(n), mode='wrap')
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); q = t0 + np.arange(n)/SR; leg(z, t0, rand(lauf(x, ab, n)*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
S1, S2, S3, S4, ANR = (ZT[q] for q in ('S1', 'S2', 'S3', 'S4', 'ANRUF'))
idx = lambda t: max(i for i in range(len(SC) - 1) if SC[i] <= t + 1e-6)
HAUS = [idx(a('E3')), idx(a('haus2', .3))]; DACH = [idx(a('boden')), idx(a('E9'))]; BAD = [idx(a('bad'))]
# ---- Stimmen: Leitstelle erst im Kopfhoerer, ab "Dann rutsch mal" nah im Raum, von oben
def spur(n): x = sf.read(f'{B}/spur_{n}.wav')[0]; return np.pad(x, (0, max(0, N - len(x))))[:N]
leg(sti, 0, spur('erz'), 1.0)
L = spur('leitstelle'); T = np.arange(N)/SR; j = w('L4', 1, -.06); fern = L*(T < j); nah = L*(T >= j); y = sosfilt(butter(3, [320, 3300], 'bandpass', fs=SR, output='sos'), fern); ip = (T > a('L4', -.05)) & (T < j); fern = np.where(ip, y*1.5, fern)
leg(sti, 0, fern, .92, -.12); n2 = hall(nah + .35*filt(nah, 70, 260), .42, 3400, .30)[:N]; leg(sti, 0, n2, .78, -.22)
F = spur('fremder')   # tiefer (Regel 67), gleiche Laenge, dazu eine leise Unterstimme
import subprocess; sf.write(f'{B}/ftief.wav', F, SR); [subprocess.run(['ffmpeg','-v','error','-y','-i',f'{B}/ftief.wav','-af',f'rubberband=pitch={q}:formant=shifted',f'{B}/ftief{i}.wav'], check=True) for i, q in enumerate((.74, .5))]
F1, F2 = [np.pad(sf.read(f'{B}/ftief{i}.wav')[0], (0, N))[:N] for i in (0, 1)]; Fn = F1 + .28*F2; F = Fn*(np.abs(F).max()/max(1e-9, np.abs(Fn).max())); leg(sti, 0, hall(F, .35, 5000, .16)[:N], 1.02, .30)
# Stimmspitzen glaetten, damit der Schreck Platz hat
from scipy.ndimage import uniform_filter1d, maximum_filter1d
_h = np.sqrt(uniform_filter1d((sti**2).sum(1), int(.18*SR)) + 1e-12); _r = np.sqrt(np.mean(_h[_h > .1*_h.max()]**2)); _g = np.minimum(1, (.86*_r/_h))**.95; sti *= uniform_filter1d(_g, int(.03*SR))[:, None]
# ---- Raumklang je Einstellung
wi, uh, sa = rms(filt(k('wind'), 110, 1500)), rms(filt(k('wanduhr'), 250, 7000)), rms(filt(k('turm_sturm'), 90, 2000)); nr = rms(filt(k('neonroehre'), 60, 420))
for i in range(len(SC) - 1):
    t0, t1 = SC[i], SC[i + 1]; q = lambda x, g, pan=0.: teppich(amb, x, t0, t1, [(t0, 1), (t1, 1)], g, t0, pan, .05, .05)
    if i in HAUS: q(wi, .0085); q(sa, .0030, .3)
    elif i in DACH: q(sa, .0050); q(wi, .0060, .3)
    elif i in BAD: q(nr, .0045)
    else: q(filt(wi, 90, 500), .0040); q(uh, .0036, -.4)
# ---- er summt: Frauenstimme tiefer gestellt, durch die Nase (dumpf). Bricht in "still" ab; nach E8 geht es weiter, obwohl er den Mund zu hat
su = rms(filt(tief(k('mama_summen'), 1.62), 90, 1500))
SU = [(0, a('E1', 3.2), .020), (a('E2'), a('beug', .35), .024), (a('E5', .8), w('E5', 7, -.1), .030), (a('E6'), ZT['ST'], .017), (w('E8', 4, -.1), a('L3', -.1), .034)]
for t0, t1, g in SU: teppich(wes, su, t0, t1, [(t0, .5), (t0 + .6, 1), (t1, 1)], g, 1.5 + t0*.7 % 9, .3, .15, .04)
dz = tief(k('mama_summen'), 1.10); t0, t1 = w('E5', 7, -.05), e('bad'); teppich(fx, rms(filt(dz, 140, 2600)), t0, t1, [(t0, 1), (t1 - .35, 1), (t1 - .28, 0), (t1, 0)], .024, 1.5, -.1)      # Du summst dasselbe Lied, stockt
bu = norm(filt(st('kratzen_1', .2, .42, .02, .06), 1200, 9000)); [leg(fx, t0 + .1 + i*.209, bu, .020 + .006*(i % 2)) for i in range(int((t1 - t0 - .5)/.209))]
# ---- Bett, Stoff, Matratze
so = lambda t, g, p=0., name=None, f=1.: leg(fx, t, norm(filt(tief(st('stoff', .85, 1.6, .04, .25), f), 180, 5000)), g, p, name)
ma = norm(filt(tief(st('diele_knarrt', .1, 1.35, .05, .3), .8), 110, 1700))
for t, g in ((.28, .06), (2.32, .05), (ZT['HB'] + .1, .10), (ZT['HB'] + 1.1, .07), (ZT['WG'], .08), (a('E5', -.2), .09), (a('E5', .9), .10), (w('E8', 1), .09), (w('E8', 3), .09), (ZT['ST'] + .22, .10), (ZT['ST'] + .92, .10)): so(t, g, .3)
for t, g in ((ZT['HB'] + .3, .055), (a('E5', 1.25), .11), (w('E8', 3, .25), .11), (ZT['ST'] + .30, .07), (ZT['ST'] + 1.0, .06), (a('E10', 2.6), .12)): leg(fx, t, ma, g, .2, 'Matratze')
kn = norm(filt(ab_('knochen_brechen_1', .3), 250, 6000)); [leg(fx, t, kn, g, .25) for t, g in ((.30, .10), (2.36, .07), (ZT['HB'] + .7, .05), (ZT['ST'] + .28, .09), (ZT['ST'] + .98, .08), (a('strich', .1), .06))]
# ---- Luke, Kommode, Dachboden
hz = norm(filt(ab_('schritt_holz_1', .3), 90, 3200)); tk = norm(filt(st('tuer_knarrt', .3, 2.2, .06, .4), 150, 4800)); kz = norm(filt(k('klappe_zu_1'), 60, 6000)); ka = norm(filt(k('klappe_auf_1'), 60, 8000))
leg(fx, ZT['LA'], tk, .10, -.4, 'Luke'); [tr(t, hz, g, 'Fuss auf Kommode', -.3) for t, g in ((ZT['SEC'] - .36, .15), (ZT['SEC'] - .22, .12))]; leg(fx, ZT['SEC'] + .3, tk[int(.4*SR):], .07, -.3)
for i, t in enumerate((a('boden', .15), a('boden', .6), a('boden', 1.05), a('boden', 1.5))): tr(t, norm(filt(hz, 60, 900)), .13, 'kriecht', .2*(-1)**i); so(t - .1, .07, 0)
# ---- Schnarchen: Atem tiefer, dazu ein leises Roecheln
at = rms(filt(tief(k('atem_mann'), .62), 70, 1900)); ro = rms(filt(tief(k('kehle_roecheln_1'), .8), 70, 1300))
t = a('E4', .2)
while t < e('schnarch', -.3): n = int(.95*SR); hu = np.sin(np.linspace(0, np.pi, n))**.8; leg(fx, t, (lauf(ro, .3 + (t % 1), n)*.8 + lauf(at, t % 5, n)*.5)*hu, .030, -.2, 'schnarcht'); t += 1.7
# ---- Dein Atem laeuft durch, ganz nah und leise. Er stockt einmal: wenn der Fremde sich ans Ohr beugt
am = rms(filt(k('atem_mann'), 160, 3200))
for t0, t1, g in ((a('E1'), S1 - 1.1, .008), (S1 + 1.3, a('E3', -.05), .013), (a('E6'), a('still', .2), .011), (S2 + 1.6, a('elfmal', -.05), .012), (a('E8', 1.6), a('mund'), .010), (a('L4'), a('luke'), .012), (a('strich'), a('decke', 1.6), .012)): teppich(wes, am, t0, t1, [(t0, .6), (t0 + 1, 1), (t1, 1)], g, 1 + t0 % 4, -.25, .2, .12)
# ---- Handy und Kopfhoerer
kl = norm(filt(ab_('riegel_2', .10, aus=.05), 900, 8000)); [tr(t, kl, .10, 'Seitentaste') for t in ZT['SOS']]
fr = norm(filt(k('freiton_1'), 320, 3300)); leg(fx, a('anruf', 1.12), rand(fr[int(.1*SR):][:int(.72*SR)], .02, .05), .060, -.2, 'Freiton')
ti = norm(filt(ab_('schritt_absatz_2', .06, aus=.04), 500, 6000)); [tr(a(q, .42), ti, .22, 'Daumen tippt') for q in ('tipp1', 'tipp2', 'tipp3')]
fu = rms(filt(k('taxi_funk_rauscht'), 400, 3300)); [teppich(fx, fu, a(q, -.1), e(z, .05), [(a(q), 1), (e(z), 1)], .0030, 2*i, -.1) for i, (q, z) in enumerate((('L0', 'L0'), ('L1', 'L1'), ('L2', 'L2'), ('L3', 'L3')))]; teppich(fx, fu, a('L4', -.1), j, [(a('L4'), 1), (j, 1)], .0030, 5, -.1, .04, .01)
# ---- elf Naechte: je Nacht ein Kratzer in der Tapete, dann der zwoelfte
kr = k('kratzen_1'); nl = (e('elfmal') - a('elfmal'))/11
for i in range(11): leg(fx, a('elfmal') + i*nl, norm(filt(rand(kr[int((.25 + .6*(i % 5))*SR):][:int(.24*SR)], .01, .08), 500, 8000)), .13 + .006*i, .15*(-1)**i, 'Kratzer' if i == 0 else None)
leg(fx, a('strich', .45), norm(filt(rand(tief(kr, .7)[int(1.0*SR):][:int(1.5*SR)], .06, .15), 260, 7500)), .24, 0, 'zwoelfter Strich')
# ---- Mund hinter der Naht, Spalt, Finger an der Luke
lz = rms(filt(tief(k('atem_schacht_2'), .74), 70, 2600)); nm = norm(filt(tief(k('kehle_roecheln_1'), .9), 120, 3600)); leg(wes, a('mund', -.2), rand(nm[int(.3*SR):][:int(1.6*SR)], .1, .4), .075, .3); teppich(wes, lz, a('L3', -.08), a('tipp3'), [(a('L3'), 1), (a('tipp3'), 1)], .022, 1, 0)
leg(fx, a('stille2', .3), tk, .17, -.5, 'Luke geht auf'); teppich(wes, lz, a('stille2'), a('luke', 1.95), [(a('stille2'), .4), (a('luke', 1.9), 1.2)], .018, 2, -.4); teppich(wes, lz, a('luke', 3.4), a('kommt'), [(a('luke', 3.4), 1), (a('kommt'), .7)], .018, 4, -.3)
tr(a('kommt', .50), kz, .26, 'Luke faellt zu', -.3)
hz2 = norm(filt(tief(hz, .75), 45, 2200)); tz = w('E10', 7, -.3); tr(tz, hz2, .26, 'Fuesse auf Kommode', -.4); tr(tz + .16, hz2, .22, None, -.4)
# ---- Spannung: kein Trommeln, nur tiefe Toene und Teppiche, vor jedem Schreck weg
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)]); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
for t0, t1, g, i in ((.02, S1 - 1.0, .012, 0), (S1 + 1.0, w('E5', 7, -.05), .010, 1), (a('E6'), ZT['ST'], .012, 0), (S2 + 1.0, a('E8', -.1), .013, 1), (w('E8', 4), w('L4', 1, -.35), .013, 0), (a('stille2'), a('kommt', .1), .017, 1), (a('E10'), a('decke', 1.2), .015, 0)): teppich(mus, tp[i], t0, t1, [(t0, .4), (t0 + 1.5, .8), (t1, 1.35)], g, 2 + i, 0, .4, .12); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.75, 3*i, 0, .3, .1)
def bis(x, t0, t1, g): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(.25, 1, n), .8, .06), g)
bis(ge[0], ZT['HB'], S1 - 1.0, .010); bis(ge[1], a('luke'), a('kommt', .05), .014); bis(ge[0], a('L5'), a('decke', 1.2), .012)
he = k('herzrasen_handy'); hs = k('herzschlag_handy'); hz_ = np.zeros((N, 2)); leg(hz_, a('E6', 4.4), rand(norm(hs)[:int((a('L0') - a('E6', 4.4))*SR)], .1, .2), .22); leg(hz_, a('tipp2'), rand(norm(hs)[:int((a('L2') - a('tipp2'))*SR)], .1, .2), .22); leg(hz_, a('stille2'), rand(norm(he)[:int((a('luke', 1.9) - a('stille2'))*SR)], .2, .2), .24); leg(hz_, a('decke', .1), rand(norm(hs)[:int(1.9*SR)], .1, .3), .22)
# ---- SCHRECK
sc = lambda n: k(n); at2 = tief(k('einatmen_nass_1'), .9)
schlag(sch, S1, [sc('schreck_schlag_1'), sc('schrei_verzerrt_1'), sc('geigen_reissen_1')], [.80, 1.0, .95])
schlag(sch, S2, [sc('schreck_schlag_2'), sc('schrei_verzerrt_2'), sc('geigen_reissen_2') if os.path.exists(KL + '/geigen_reissen_2.ogg') else tief(sc('geigen_reissen_1'), 1.2), sc('knochen_brechen_1')], [.75, 1.0, 1.0, .8])
schlag(sch, S3, [sc('schreck_schlag_1'), sc('viele_muender_schrei_1'), sc('schrei_verzerrt_1'), ka], [.80, 1.1, .85, .9])
schlag(sch, S4, [sc('schreck_schlag_2'), sc('schreck_schlag_1'), sc('viele_muender_schrei_1'), sc('schrei_verzerrt_2'), sc('schrei_verzerrt_1'), sc('maul_schnappen_1')], [.95, .75, 1.5, 1.25, 1.2, 1.0])
for t0, t1 in ((S1 + .95, S1 + 1.35), (a('F0', -.45), a('F0', -.05)), (a('E10', -.55), a('E10', -.10))): g = np.interp(T, [t0, t1, t1 + 9, t1 + 9.01], [1, 0, 0, 1]) ; sch *= g[:, None] if True else 1
for z in (mus, amb, wes, fx, hz_):
    for t, d in ((S1, 1.0), (S2, 1.0), (S3, .55), (S4, 1.5)): leer(z, t, d, .25, .0 if z is not amb else .12)
leg(wes, S1 - .75, rand(norm(filt(at2, 200, 4000))[:int(.55*SR)], .05, .1), .012, .2); leg(wes, S4 - .9, rand(norm(filt(at2, 200, 4000))[:int(.6*SR)], .05, .1), .012, -.3)
sch = np.tanh(sch/np.abs(sch).max()*2.6); SF = np.interp(T, [S4 - .3, S4 - .2], [.95, 1.])[:, None]; sch *= SF
i = np.interp(T, [D - .06, D - .005], [1, 0])[:, None]; roh = (sti + fx + amb + wes + mus + hz_)*i
# Obergrenze: nichts ausser dem Schreck wird im Augenblick viel lauter als der Durchschnitt
for _ in range(3):
    m = moment(roh); laut_ = 10*np.log10(np.mean(10**(m[m > m.max() - 22]/10))); g = np.minimum(0, laut_ + 2.6 - m); g = -maximum_filter1d(-g, 9); g = np.interp(np.arange(N), np.arange(len(m))*480 + 240, 10**(g/20)); roh = roh*uniform_filter1d(g, int(.05*SR))[:, None]
sf.write(B + '/roh.wav', roh, SR); sf.write(B + '/schreck.wav', sch*i, SR); json.dump(sorted(EV), open(B + '/ereignisse.json', 'w')); print('ok', D, len(EV))
