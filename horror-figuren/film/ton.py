"""Ton fuer "Einmal Hawaii": Stimmen + selbst erzeugte Geraeusche + (falls vorhanden) Musik/Effekte aus Dateien.
KLAENGE=<ordner> python3 ton.py <build> -> roh.wav   Ordner mit unten/doppel/jagd/steigend/spannung/knarz/trailer/schreck/klopf.wav (48 kHz stereo); ohne Ordner: Musik synthetisch"""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(7)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i: Z[k]['w'][i]['a']
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
    return x
def glatt(x, ms): n = int(ms*SR/1000); return np.convolve(np.pad(x, (n, n), 'edge'), np.hanning(n)/np.hanning(n).sum(), 'same')[n:-n]
def kurve(pts): p = np.array(pts); return np.interp(T, p[:, 0], p[:, 1])
def zeit(d): return np.arange(int(d*SR))/SR
def leg(ziel, t, x, g=1, pan=0):
    i = int(t*SR); x = x[:max(0, N - i)]; j = max(0, i); ziel[j:j+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; ziel[j:j+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
raum = lambda d, hell: filt(R.standard_normal(int(d*SR))*np.exp(-zeit(d)*6.9/d), 180, hell)
def hall(x, d=.7, hell=4500, g=.25): h = raum(d, hell); h /= np.sqrt((h**2).sum()); return x + g*fftconvolve(x, h)[:len(x)]
# ---- Orte
orte = np.zeros((5, N)); NR = dict(keller=0, leit=1, strasse=2, gang=3, schwarz=4); sz = SZ + [[D, 'schwarz']]
for (t0, o), (t1, _) in zip(sz, sz[1:]): orte[NR[o], int(t0*SR):int(t1*SR)] = 1
schwarz = next(t for t, o in SZ if o == 'schwarz'); om = [glatt(x, 14) for x in orte]; lm = om[1]
tele = lambda x: np.tanh(filt(x, 420, 3100, 4)*3.4)*.42
st = np.zeros((N, 2)); HEIM = dict(mara=0, entfuehrer=0, wache=1, polizist=2)
for n in ('mara', 'entfuehrer', 'wache', 'polizist'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x))); da = om[HEIM[n]].copy()
    if n == 'polizist': da = np.clip(om[2] + om[3] + om[0], 0, 1)
    if n == 'entfuehrer': i = int(a('E11', -.4)*SR); da[i:] = 1
    if n == 'polizist':    # Klopfen/Ruf durch die Tuer: im Gang klar
        pass
    raum_ = {'wache': (.35, 5000, .10), 'polizist': (.8, 4000, .16)}.get(n, (.65, 3600, .15)); nah = hall(x, *raum_)
    y = nah*da + tele(x)*(1 - da)*.95
    if n == 'entfuehrer':   # Fluestern direkt am Ohr
        i = int(a('E11', -.2)*SR); y[i:] = (x[i:]*1.15 + hall(x, 1.6, 2600, .22)[i:]*.35)
    p = {'entfuehrer': .10}.get(n, 0)*np.ones(N)
    if n == 'entfuehrer': p[int(a('E11', -.2)*SR):] = .45
    st += np.stack([y*(1 - np.clip(p, 0, 1)), y*(1 + np.clip(p, -1, 0))], 1)
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .62*np.clip(huelle/.06, 0, 1)
# ---- Raumton
stille = kurve([[0, 1], [a('E6', -.36), 1], [a('E6', -.30), .15], [a('E6', .2), .5], [a('E7'), 1], [B1 := e('W12', .06), 1], [B1 + .05, .1], [a('E8'), .4], [a('P1'), 1], [D, 1]])
licht = kurve([[0, 1], [a('DUNKEL'), 1], [a('DUNKEL', .05), 0], [D, 0]])
rs = lambda lo, hi: filt(R.standard_normal(N), lo, hi)
ofen = rs(40, 190)*(1 + .5*np.sin(2*np.pi*.31*T))*1.5 + sum(np.sin(2*np.pi*f*T + f)*g for f, g in [(100, .16), (200, .07)])*licht
kn = np.zeros(N)
for _ in range(int(D*3)): i = int(R.random()*(N - 3000)); kn[i:i+900] += filt(R.standard_normal(900)*np.exp(-zeit(900/SR)*420), 700, 4500)*R.random()**3*2.2
keller = (ofen*.022 + kn*.012)*om[0]*stille; lz = (np.sin(2*np.pi*50*T)*.4 + rs(90, 700)*.5 + rs(2500, 6000)*.05)*.017*lm
regen = (rs(700, 7000)*.05 + rs(80, 400)*.05)*om[2]; gang = rs(60, 260)*.04*om[3]
r = np.stack([keller + lz + regen + gang, np.roll(keller, 480) + np.roll(lz, 700) + np.roll(regen, 900) + np.roll(gang, 500)], 1)
fx = np.zeros((N, 2))
for t0, o in SZ:
    if o == 'leit' and t0 < a('KLINGEL'):
        for k in range(3): leg(fx, t0 + .25 + R.random()*1.6, filt(R.standard_normal(1400)*np.exp(-zeit(1400/SR)*260), 900, 5200), .035, R.random()*.8 - .4)
klack = lambda f=900, d=.05: filt(R.standard_normal(int(d*SR))*np.exp(-zeit(d)*90), f, 5000)
def schlag(f=46, d=1.6, hart=.5): t = zeit(d); x = np.sin(2*np.pi*(f*t + 34*(1 - np.exp(-t*22))/22))*np.exp(-t*3.2) + hart*filt(R.standard_normal(len(t))*np.exp(-t*26), 60, 1500); return hall(x, 1.2, 2200, .3)
def streich(fs, d, an_=.1, ab=.4, zitter=.004, hell=3800):
    t = zeit(d); y = np.zeros((len(t), 2))
    for i, f in enumerate(fs):
        for s in range(2): ph = 2*np.pi*np.cumsum(f*(1 + zitter*np.sin(2*np.pi*(5 + i*.37 + s*.2)*t + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.15 for h in range(1, 9))
    g = np.clip(t/an_, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1); return np.stack([filt(y[:, c]*g, 120, hell) for c in (0, 1)], 1)/len(fs)
def legs(t, y, g): i = int(t*SR); y = y[:max(0, N - i)]; fx[i:i+len(y)] += y*g
riser = lambda d: filt(R.standard_normal(int(d*SR)), 300, 5000)*(zeit(d)/d)**3*(1 + np.sin(2*np.pi*9*zeit(d))*.3)
atem = lambda d, lo=500, hi=2600: filt(R.standard_normal(int(d*SR))*np.sin(np.pi*zeit(d)/d)**2, lo, hi)
def ton(f, d, k=9): t = zeit(d); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t))*np.exp(-t*k)
stoff = lambda d=.3: filt(R.standard_normal(int(d*SR))*np.hanning(int(d*SR)), 250, 2400)
# ---- Geraeusche
leg(fx, 0, schlag(50, 1.5, .4), .42); legs(0, streich([147, 156, 220], 3.0, .6, 1.4), .05)
frei = np.sin(2*np.pi*425*zeit(.42))*np.minimum(1, np.minimum(zeit(.42)*200, (.42 - zeit(.42))*200)); leg(fx, e('E0', .02), tele(frei*.4), .22); leg(fx, a('W0', -.06), klack(1200), .14)
leg(fx, a('M0', -.1), atem(.5), .05)
for k in ('E1', 'E3', 'E9'): leg(fx, a(k, -.12), stoff(), .10, .1)
leg(fx, a('M5', -.2), hall(np.pad(ton(1870, .5, 7) + .7*ton(2790, .5, 9), (0, 30000)), 1.0, 6000, .3), .06, .3); leg(fx, a('M5', -.2), schlag(42, 1.8, .4), .42); legs(a('M5', -.2), streich([233, 247, 262], 2.2, .05, 1.2), .075)
leg(fx, a('E3', .28), schlag(48, .9, .8), .32); tg = w('E4', 1) + .08; leg(fx, tg, stoff(.22), .22); leg(fx, tg + .05, klack(600, .06), .35); leg(fx, tg, schlag(44, 1.1, .6), .34)
leg(fx, w('W10', 2) - .08, klack(1500, .05), .2); leg(fx, w('W10', 2) - .08, ton(990, .25), .06); leg(fx, a('W10', -.2), schlag(46, 1.4, .3), .3)
t0 = a('P0', -.15); d = e('P0', .55) - t0; t = zeit(d); mar = np.where((t % 1.0) < .5, 440, 585); mar = np.sin(2*np.pi*np.cumsum(mar)/SR); mar = np.tanh(mar*2)*.5; leg(fx, t0, filt(mar, 300, 2600)*np.minimum(1, np.minimum(t*8, (d - t)*5)), .075, .3)
leg(fx, a('P0', -.12), tele(R.standard_normal(4000)*.2), .15)
leg(fx, a('E6', -.35), klack(700, .05), .2); legs(a('E6', .7), streich([98, 104, 147], e('E6') - a('E6') + .1, 1.6, .5, .003, 1800), .07)
# Rueckruf: Klingeln + Alarm in der Leitstelle
for o in (.0, .5): t = zeit(.4); leg(fx, a('KLINGEL') + o, hall((np.sin(2*np.pi*880*t) + np.sin(2*np.pi*1108*t))*(.6 + .4*np.sign(np.sin(2*np.pi*22*t)))*np.minimum(1, (.4 - t)*30)*.5, .5, 5000, .2), .15)
leg(fx, a('KLINGEL'), schlag(40, 1.6, .6), .45)
# Kuechenlaerm: Topf, Geschirr, Stimmengewirr aus Rauschen; im Keller durchs Handy
lt0, lt1 = w('W11', 5) - .05, e('W12', .05); lm_ = np.zeros((int((lt1 - lt0)*SR) + SR, )); tt = 0.
while tt < lt1 - lt0 - .1: f = R.choice([523, 610, 742, 1180, 1530]); x = sum(ton(f*q, .5, 8 + 5*i)*.6/(i + 1) for i, q in enumerate((1, 2.31, 3.87, 5.1))); i = int(tt*SR); lm_[i:i+len(x)] += x*(.5 + .5*R.random()); tt += .25   # Takt der Schlaege = SCHLAG in film-hawaii.js
leg(fx, lt0, hall(lm_, .5, 6000, .25), .085, .35)
z = filt(R.standard_normal(int((lt1 - lt0)*SR)), 900, 6500); leg(fx, lt0, z*np.minimum(1, zeit(len(z)/SR)*6)[:len(z)], .022, -.4)
leg(fx, e('W12', .08), schlag(36, 2.2, .2), .28)
for k in range(4): leg(fx, a('P1', -.2) + k*.42, filt(R.standard_normal(5000)*np.exp(-zeit(5000/SR)*50), 90, 900), .22, .2*(-1)**k)
leg(fx, a('W14', -.1), schlag(44, 1.4, .3), .3); legs(a('E9', -.5), streich([311, 330, 349], e('E9') - a('E9') + .7, 2.2, .15, .008), .085)
# Klopfen: drei harte Schlaege
for o in (.05, .30, .55): leg(fx, a('KLOPFEN') + o, hall(np.pad(filt(R.standard_normal(5000)*np.exp(-zeit(5000/SR)*75), 90, 1400)*1.6 + np.sin(2*np.pi*95*zeit(5000/SR))*np.exp(-zeit(5000/SR)*45), (0, 16000)), .7, 2600, .3), .62, .45)
legs(a('E10', -.2), streich([147, 156, 208, 220], a('DUNKEL') - a('E10') + .2, 1.0, .05, .005, 3000), .085)
# Licht aus
t0 = a('DUNKEL'); t = zeit(1.0); leg(fx, t0 + .02, klack(300, .12), .75); leg(fx, t0 + .02, schlag(38, 2.0, .6), .6); leg(fx, t0 + .02, np.sin(2*np.pi*np.cumsum(180*np.exp(-t*2.4))/SR)*np.exp(-t*3), .16)
for o in (.42, .82): leg(fx, t0 + o, klack(700, .06), .32); leg(fx, t0 + o, np.sign(np.sin(2*np.pi*100*zeit(.08)))*.3, .16)
legs(t0 + .42, streich([932, 988, 1047, 1109], .2, .004, .12, .01, 7000), .20); leg(fx, t0 + .5, atem(.35, 300, 2200), .15, -.5); leg(fx, t0 + .62, stoff(.35), .16, -.6)
# Tuer fliegt auf
tb = a('TUER'); leg(fx, tb, schlag(40, 2.0, 1.3), .95); leg(fx, tb, hall(np.pad(filt(R.standard_normal(9000)*np.exp(-zeit(9000/SR)*32), 120, 3200), (0, 20000)), 1.0, 3500, .3), .75, .3); leg(fx, tb + .22, klack(400, .1), .5, .4)
# Er ist weg
leg(fx, a('W16', -.1), atem(.7), .06); tx = w('P5', 2) - .15; leg(fx, a('P5', -.35), schlag(40, 1.8, .2), .26); legs(tx, streich([110, 117, 165, 175], 4.2, 1.3, 1.2, .004, 2200), .13); leg(fx, tx, schlag(34, 2.8, .4), .55); leg(fx, tx + .3, atem(2.4, 200, 900), .16, .2)
for o in (.5, 1.3): leg(fx, tx + o, hall(np.pad(ton(1350, .12, 30), (0, 30000)), 1.4, 5000, .5), .04, -.3)
# 30 Minuten spaeter
ts = a('SPAETER', -.3); leg(fx, ts, schlag(44, 2.4, .2), .32)
for k in range(9): leg(fx, a('SPAETER') + k*.5, klack(2200, .02), .06*(1 if k % 2 else .7), .5)
tk = a('KARTON', .2); leg(fx, tk, filt(R.standard_normal(int(.95*SR))*np.hanning(int(.95*SR))*(.4 + .6*(np.sin(2*np.pi*17*zeit(.95)) > .3)), 500, 4200), .20); leg(fx, tk + 1.0, klack(350, .08), .3)
for i in range(3): leg(fx, w('W18', i) - (.1 if i else .12), schlag(48 - 4*i, 1.2, .5), .24 + .08*i)
tr = w('W18', 2) - .5; dr = a('E11') - tr; legs(tr, streich([233, 247, 311, 330], dr + .2, 2.4, .25, .006, 4200), .13); [leg(fx, tr + .5 + k*.62, filt(R.standard_normal(6000)*np.exp(-zeit(6000/SR)*42), 60, 500), .16 + .05*k, .3) for k in range(5) if tr + .5 + k*.62 < a('E11') - .15]
leg(fx, a('E11', -.28), atem(.9, 400, 2200), .13, .6)
tq = e('E11', .02); dq = schwarz - tq; leg(fx, tq, riser(dq), .32); legs(tq, streich([466, 494, 523, 554, 988, 1047], dq, .7, .01, .012, 7000), .30); leg(fx, tq, schlag(34, max(dq, .6), .6), .6)
tt = zeit(.6); glocke = sum(ton(f, 2.4, 2.2)*g for f, g in ((659, 1), (1318, .35))); glocke2 = sum(ton(f, 2.4, 2.2)*g for f, g in ((523, 1), (1046, .35)))   # Ding-Dong: kein Klingeln
leg(fx, schwarz + .75, hall(glocke, 1.6, 5000, .35), .10); leg(fx, schwarz + 1.3, hall(glocke2, 1.6, 5000, .35), .10); leg(fx, schwarz + .75, schlag(38, 2.6, .3), .45)
# ---- Herz
hz = a('W13'); h0, h1 = hz, a('DUNKEL')
while hz < h1 - .2: q = (hz - h0)/(h1 - h0); [leg(fx, hz + o, np.sin(2*np.pi*(52*zeit(.22) + 1.2*(1 - np.exp(-zeit(.22)*30))))*np.exp(-zeit(.22)*17), g*(.22 + .30*q)) for o, g in ((0, 1), (.19, .7))]; hz += 1.0 - .42*q
# ---- Musikbett
stk = kurve([[0, .9], [a('W0'), .55], [a('W2'), .7], [a('W4'), .6], [a('M5', -.2), 1.0], [a('E3'), 1.1], [a('W8', -.3), 1.0], [a('W10'), 1.15], [a('E6', -.36), 1.1], [a('E6', -.30), 0], [w('E6', 1), .5], [a('KLINGEL'), .9], [a('W11'), 1.3], [e('W12', .06), 1.2], [e('W12', .1), 0], [a('E8', .2), .3], [a('P1'), 1.0], [a('E9'), 1.3], [a('DUNKEL'), 1.5], [a('DUNKEL', .06), .1], [a('TUER'), .4], [a('W15'), .7], [a('P4'), .35], [a('P5'), .3], [tx, 1.1], [a('SPAETER', -.75), .9], [a('SPAETER', -.7), .3], [a('KARTON'), .5], [a('W18'), .9], [a('E11'), 1.5], [schwarz - .02, 1.5], [schwarz, 0], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(36.7, .05, 1), (55, .07, .6), (73.4, .09, .5), (77.8, .11, .28), (110, .13, .18), (116.5, .06, .12)])
luft = lambda s: filt(np.random.default_rng(s).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.35
mus = np.stack([(np.tanh(drone(s)*.8) + luft(s + 1))*stk*.050 for s in (0, 1)], 1)
def puls(von, bis, schritt, g):
    y = np.zeros(N); tp = von
    while tp < bis: i = int(tp*SR); x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900)[:N - i]; y[i:i+len(x)] += x; tp += schritt
    return y*g
mus += ((puls(a('W4'), a('E6', -.4), .5, .055) + puls(a('W10', -.2), a('E6', -.4), .25, .05) + puls(a('KLINGEL'), e('W12'), .25, .07) + puls(a('P1'), a('E9'), .5, .055))*np.clip(stk, .6, 1.4))[:, None]
# ---- Musik und Effekte aus Dateien (vom Auftraggeber geliefert)
KL = os.environ.get('KLAENGE')
if KL:
    mu = np.zeros((N, 2)); _k = {}
    def datei(n, von, d, tempo=1.):
        if n not in _k: _k[n] = sf.read(f'{KL}/{n}.wav')[0]
        x = _k[n][int(von*SR):int((von + d*tempo)*SR)]
        return x if tempo == 1 else np.stack([np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    def musik(n, von, t0, t1, laut, auf=.6, ab=.6, kurve_=None):   # laut = Effektivwert; Sprachbereich leicht abgesenkt
        x = datei(n, von, t1 - t0).copy(); x = np.stack([filt(x[:, c], 35) for c in (0, 1)], 1); x -= .42*np.stack([filt(x[:, c], 900, 3600) for c in (0, 1)], 1); x *= laut/np.sqrt((x**2).mean() + 1e-9)
        u = np.arange(len(x))/SR; g = np.clip(u/max(auf, .003), 0, 1)*np.clip((len(x)/SR - u)/max(ab, .003), 0, 1)
        if kurve_: q = np.array(kurve_); g *= np.interp(u/(t1 - t0), q[:, 0], q[:, 1])
        i = int(t0*SR); x = x[:N - i]; mu[i:i+len(x)] += x*g[:len(x), None]
    def treffer(n, von, t0, d, spitze, ab=.3, tempo=1.):   # Schlag mit fester Spitze, beginnt genau bei t0
        x = datei(n, von, d, tempo).copy(); x *= spitze/np.abs(x).max(); k = int(ab*SR); x[-k:] *= np.linspace(1, 0, k)[:, None]; x[:96] *= np.linspace(0, 1, 96)[:, None]; i = int(t0*SR); x = x[:N - i]; fx[i:i+len(x)] += x
    still0, tdun = a('E6', -.33), a('DUNKEL', .03)
    musik('unten', 0, 0, tg, .042, .05, .5); treffer('trailer', .55, 0, 1.6, .30, .8)
    treffer('trailer', 8.9, a('M5', -.2), 2.2, .34, 1.2); treffer('schreck', 67.3, a('E3', .28), 1.8, .26, 1.0)
    treffer('trailer', 27.75, tg, 2.6, .46, 1.6); musik('doppel', 96, tg, a('W10', -.2), .034, .5, .3)
    musik('jagd', 44, a('W10', -.2), still0, .036, .15, .02)
    musik('spannung', 1.0, a('E6', .75), a('E6', 7.6), .022, .3, 1.5); musik('unten', 62, a('M9'), a('KLINGEL'), .034, 1.2, .03)
    musik('jagd', 21.3, a('KLINGEL'), e('W12', .07), .085, .004, .02)
    musik('doppel', 250, a('E8', .4), a('E9', -.4), .042, 1.6, .8)
    musik('steigend', 124 - (tdun - a('W14')), a('W14'), tdun, .085, 1.0, .01, [[0, .28], [.22, .30], [.48, .34], [.52, .65], [.80, .60], [.83, .24], [.965, .24], [1, 1.7]])
    treffer('klopf', 0, a('KLOPFEN', .05), .9, .30, .2, .8)
    treffer('schreck', 2.65, a('DUNKEL', .42), 1.1, .62, .35); treffer('schreck', 31.85, tb, 2.4, .72, 1.2); musik('jagd', 23, tb + .1, a('W15', .3), .050, .1, 1.2)
    musik('unten', 96, a('W15'), tx, .020, 1.0, .6); treffer('knarz', .8, tx - 2.7, 7.0, .15, 1.5); treffer('schreck', 67.3, tx, 2.5, .30, 1.2)
    musik('unten', 104, a('SPAETER', -.6), a('W18', -.1), .030, .8, .6)
    musik('steigend', 124 - (schwarz - a('W18', -.3)), a('W18', -.3), schwarz, .090, 1.0, .01, [[0, .25], [.40, .40], [.52, .75], [.56, .28], [.88, .28], [.90, 1.1], [1, 1.6]])
    treffer('schreck', 10.45, tq, max(.4, schwarz - tq), .60, .03); treffer('trailer', 56.9, schwarz, 3.2, .50, 2.2)
    mus = mu + mus*.10
m = st*.92 + (mus*duck[:, None]) + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Raum %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]))   # Abstand Stimme zu allem anderen (Sprachbereich)
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
