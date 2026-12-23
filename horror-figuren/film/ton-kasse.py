"""Ton fuer "Kasse 1": alles synthetisch (keine fremden Samples). python3 ton.py <build> -> mix.wav"""
import json, sys, numpy as np, soundfile as sf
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
leit = np.zeros(N); sz = SZ + [[D, 'ende']]
for (t0, o), (t1, _) in zip(sz, sz[1:]):
    if o == 'leit': leit[int(t0*SR):int(t1*SR)] = 1
schwarz = next(t for t, o in SZ if o == 'schwarz'); lm = glatt(leit, 14)
tele = lambda x: np.tanh(filt(x, 420, 3100, 4)*3.4)*.42
st = np.zeros((N, 2))
for n in ('nadine', 'jonas', 'krause', 'wache'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x))); da = lm if n == 'wache' else 1 - lm
    nah = hall(x, .35 if n == 'wache' else .75, 5000, .10 if n == 'wache' else .15); y = nah*da + tele(x)*(1 - da)*.95; pan = {'nadine': 0, 'jonas': .10, 'krause': -.12, 'wache': 0}[n]
    st += np.stack([y*(1 - max(0, pan)), y*(1 + min(0, pan))], 1)
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .62*np.clip(huelle/.06, 0, 1)
# ---- Raumton
dunkel = kurve([[0, 1], [a('DUNKEL', .1), 1], [a('DUNKEL', .16), 0], [e('DUNKEL'), 0], [e('DUNKEL', .05), 1], [D, 1]]); an = (T < schwarz)*1.
flack = 1 + .8*(glatt((R.random(N//2400 + 2) > .6).astype(float).repeat(2400)[:N], 8))*((T > a('N11')) & (T < a('DUNKEL', .15)))
brumm = sum(np.sin(2*np.pi*f*T + p)*g for f, p, g in [(100, 0, .5), (200, 1, .32), (300, 2, .12), (400, 0, .1), (1200, 1, .015)]); kuehl = filt(R.standard_normal(N), 60, 320)*.55
markt = (brumm*.5*flack + kuehl)*.020*(1 - lm)*dunkel*an; lz = (np.sin(2*np.pi*50*T)*.4 + filt(R.standard_normal(N), 90, 700)*.5 + filt(R.standard_normal(N), 2500, 6000)*.05)*.017*lm*an
r = np.stack([markt + lz, np.roll(markt, 480) + np.roll(lz, 700)], 1)
fx = np.zeros((N, 2))
for t0, o in SZ:   # leise Tastatur/Funk in der Leitstelle
    if o == 'leit' and t0 < a('W5'):
        for k in range(3): leg(fx, t0 + .25 + R.random()*1.6, filt(R.standard_normal(1400)*np.exp(-zeit(1400/SR)*260), 900, 5200), .035, R.random()*.8 - .4)
piep = lambda: hall(np.pad((np.sin(2*np.pi*1980*zeit(.11)) + .25*np.sin(2*np.pi*3960*zeit(.11)))*np.minimum(1, np.minimum(zeit(.11)*400, (.11 - zeit(.11))*400)), (0, 20000)), .4, 6000, .25)
for k, ii in (('N0', (2, 3, 4)), ('N2', (0, 1, 2)), ('N9', (0, 1, 2))):
    for i in ii: leg(fx, w(k, i) + .20, piep(), .085, -.15); leg(fx, w(k, i) - .1, filt(R.standard_normal(9000)*np.hanning(9000), 300, 1800), .05)
klack = lambda f=900, d=.05: filt(R.standard_normal(int(d*SR))*np.exp(-zeit(d)*90), f, 5000)
leg(fx, a('N3', .95), klack(), .3, -.2); leg(fx, a('N3', 1.02), klack(500), .22, -.2)
frei = np.sin(2*np.pi*425*zeit(.55))*np.minimum(1, np.minimum(zeit(.55)*200, (.55 - zeit(.55))*200)); leg(fx, e('N3', .06), tele(frei*.4), .3); leg(fx, a('W0', -.06), klack(1200), .12)
for t0 in (w('W5', 4) - .05, w('W5', 7) - .05, w('W5', 9) - .05, w('W6', 3) - .05, a('W8', -.25)): leg(fx, t0, filt(R.standard_normal(int(.14*SR))*np.exp(-zeit(.14)*22), 900, 7000), .16); leg(fx, t0, np.sin(2*np.pi*70*zeit(.2))*np.exp(-zeit(.2)*18), .2)
# ---- Schlaege, Streicher, Herz
def schlag(f=46, d=1.6, hart=.5): t = zeit(d); x = np.sin(2*np.pi*(f*t + 34*(1 - np.exp(-t*22))/22))*np.exp(-t*3.2) + hart*filt(R.standard_normal(len(t))*np.exp(-t*26), 60, 1500); return hall(x, 1.2, 2200, .3)
def streich(fs, d, an_=.1, ab=.4, zitter=.004, hell=3800):
    t = zeit(d); y = np.zeros((len(t), 2))
    for i, f in enumerate(fs):
        for s in range(2): ph = 2*np.pi*np.cumsum(f*(1 + zitter*np.sin(2*np.pi*(5 + i*.37 + s*.2)*t + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.15 for h in range(1, 9))
    g = np.clip(t/an_, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1); return np.stack([filt(y[:, c]*g, 120, hell) for c in (0, 1)], 1)/len(fs)
def legs(t, y, g): i = int(t*SR); y = y[:N - i]; fx[i:i+len(y)] += y*g
riser = lambda d: filt(R.standard_normal(int(d*SR)), 300, 5000)*(zeit(d)/d)**3*(1 + np.sin(2*np.pi*9*zeit(d))*.3)
leg(fx, 0, schlag(52, 1.4, .3), .30)
tw = w('W6', 3) - .05; leg(fx, tw - .8, riser(.8), .10); leg(fx, tw, schlag(40, 2.6, .8), .62); legs(tw, streich([233, 247, 262, 277], 3.4, .04, 1.6), .16)
tn = a('N10', -.75); leg(fx, tn, schlag(36, 2.4, .4), .5); legs(tn, streich([622, 659, 698], 2.8, 1.2, .6, .007), .075)
for i in range(9): x = a('ZETTEL', .45) + 2.1*(i + 1)/9.001; leg(fx, x, schlag(44 + i*3, .7, .7), .26 + .02*i); legs(x, streich([196*2**(i/12), 208*2**(i/12)], .34, .01, .3), .05 + .005*i)
legs(a('K5', 1.0), streich([147, 156, 220, 233], e('K5') - a('K5') - .6, 2.4, .8), .055); leg(fx, a('W7', -.3), schlag(40, 2, .3), .42)
legs(a('W8', -.25), streich([311, 330, 349, 466, 494], 2.3, 1.6, .35, .009), .10)
# Atem der Gesichtslosen direkt am Ohr
for t0 in (a('N11', -.55), e('N11', -.05)): d = 1.0; t = zeit(d); leg(fx, t0, filt(R.standard_normal(len(t))*np.sin(np.pi*t/d)**2, 500, 2600)*(1 + .5*np.sin(2*np.pi*23*t)), .15, .55)
hz = a('W5'); dt = 1.0
while hz < a('DUNKEL') - .2:
    if not (a('ZETTEL') < hz < e('ZETTEL')): q = (hz - a('W5'))/(a('DUNKEL') - a('W5')); [leg(fx, hz + o, np.sin(2*np.pi*(52*zeit(.22) + 1.2*(1 - np.exp(-zeit(.22)*30))))*np.exp(-zeit(.22)*17), g*(.22 + .30*q)) for o, g in ((0, 1), (.19, .7))]
    dt = 1.0 - .42*(hz - a('W5'))/(a('DUNKEL') - a('W5')); hz += dt
t0 = a('DUNKEL'); d = 1.2; t = zeit(d); leg(fx, t0 + .12, klack(300, .12), .7); leg(fx, t0 + .12, schlag(38, 2.0, .6), .55); leg(fx, t0 + .12, np.sin(2*np.pi*np.cumsum(180*np.exp(-t*2.4))/SR)*np.exp(-t*3), .16)
for o in (.5, 1.3): leg(fx, t0 + o, klack(700, .06), .32); leg(fx, t0 + o, np.sign(np.sin(2*np.pi*100*zeit(.07)))*.3, .16)
legs(t0 + 1.28, streich([932, 988, 1047, 1109], .22, .004, .12, .01, 7000), .22); leg(fx, t0 + 1.28, schlag(34, .9, .9), .55); leg(fx, t0 + 1.55, filt(R.standard_normal(int(.7*SR))*np.sin(np.pi*zeit(.7)/.7)**2, 400, 2400), .12, -.4)
leg(fx, e('DUNKEL'), klack(500, .1), .5); leg(fx, e('DUNKEL', .16), klack(700, .05), .3)
legs(a('K6'), streich([147, 220, 294, 370], e('K6') - a('K6') + 1.2, .8, 1.2, .003, 2200), .05)
# Drucker
t0 = a('DRUCK'); x = np.zeros(int(1.5*SR))
for i in range(14): q = int((.05 + i*.1)*SR); m = int(.07*SR); x[q:q+m] += (np.sign(np.sin(2*np.pi*(310 if i % 2 else 280)*zeit(m/SR)))*.35 + filt(R.standard_normal(m), 1500, 7000)*.8)*np.hanning(m)**.4
leg(fx, t0, hall(filt(x, 250, 6500), .4, 5000, .2), .13); leg(fx, t0 + 1.5, klack(1500, .08), .35)
for i in range(9): leg(fx, t0 + .25 + (i + 1)/9.001, schlag(48, .4, .5), .16)
leg(fx, t0 + 1.27, schlag(36, 2.6, .7), .6); legs(t0 + 1.27, streich([233, 247, 311, 330], 2.6, .05, 1.0), .11)
# Schluss
tq = e('W10', .1); d = schwarz - tq; leg(fx, tq, riser(d), .30); legs(tq, streich([466, 494, 523, 554, 988, 1047], d, .95, .01, .012, 7000), .30); leg(fx, tq, schlag(34, d, .6), .6)
b = np.zeros(int((D - schwarz)*SR)); tb = np.arange(len(b))/SR; b = np.sin(2*np.pi*425*tb)*((tb % .96) < .48)*(tb > .25); leg(fx, schwarz, tele(filt(b, 200, 3000)*.5), .22); leg(fx, schwarz + .75, schlag(38, 2.6, .3), .5)
# ---- Musikbett
stk = kurve([[0, .45], [a('N2'), .7], [a('N3'), .55], [a('W0'), .7], [a('K3'), 1.0], [a('W5'), .8], [tw, 1.2], [a('K5'), 1.3], [a('N11'), 1.5], [a('DUNKEL', .1), 1.5], [a('DUNKEL', .16), 0], [a('J3'), 0], [a('N12'), .25], [a('W9'), .35], [a('N14', -.6), .3], [a('N14', -.55), .75], [a('DRUCK'), 1.0], [e('W10'), 1.5], [schwarz - .02, 1.5], [schwarz, 0], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(36.7, .05, 1), (55, .07, .6), (73.4, .09, .5), (77.8, .11, .28), (110, .13, .18), (116.5, .06, .12)])
luft = lambda s: filt(np.random.default_rng(s).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.35
mus = np.stack([(np.tanh(drone(s)*.8) + luft(s + 1))*stk*.050 for s in (0, 1)], 1)
puls = np.zeros(N); tp = a('N3')
while tp < a('W5'): i = int(tp*SR); x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900); puls[i:i+len(x)] += x; tp += .5
mus += (puls*.055*stk)[:, None]
m = st*.92 + (mus*duck[:, None]) + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Raum %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
