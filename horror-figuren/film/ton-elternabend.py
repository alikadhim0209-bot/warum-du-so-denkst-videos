"""Ton fuer "Elternabend": Stimmen + vollstaendig selbst erzeugte Geraeusche und Musik.  python3 ton-elternabend.py <build> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(11)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i: Z[k]['w'][i]['a']; schwarz = next(t for t, o in SZ if o == 'schwarz')
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
    return x
def glatt(x, ms): n = int(ms*SR/1000); k = np.hanning(n); return fftconvolve(np.pad(x, (n, n), 'edge'), k/k.sum(), 'same')[n:-n]
def kurve(p): p = np.array(p, float); return np.interp(T, p[:, 0], p[:, 1])
zeit = lambda d: np.arange(int(d*SR))/SR
rausch = lambda d: R.standard_normal(int(d*SR))
fx = np.zeros((N, 2)); mus = np.zeros((N, 2))
def leg(t, x, g=1, pan=0, ziel=None):
    ziel = fx if ziel is None else ziel; i = max(0, int(t*SR)); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414
    ziel[i:i+len(x)] += x*g
def hall(x, d=.7, hell=4500, g=.25): h = filt(rausch(d)*np.exp(-zeit(d)*6.9/d), 180, hell); h /= np.sqrt((h**2).sum()); return x + g*fftconvolve(x, h)[:len(x)]
lang = lambda x, d: np.pad(x, (0, int(d*SR)))
def ton(f, d, k=9): t = zeit(d); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t))*np.exp(-t*k)
def schlag(f=46, d=1.6, hart=.5): t = zeit(d); return hall(np.sin(2*np.pi*(f*t + 34*(1 - np.exp(-t*22))/22))*np.exp(-t*3.2) + hart*filt(rausch(d)*np.exp(-t*26), 60, 1500), 1.2, 2200, .3)
klack = lambda f=900, d=.05: filt(rausch(d)*np.exp(-zeit(d)*90), f, 6000)
stoff = lambda d=.3: filt(rausch(d)*np.hanning(int(d*SR)), 250, 2400)
atem = lambda d, lo=500, hi=2600: filt(rausch(d)*np.sin(np.pi*zeit(d)/d)**2, lo, hi)
def streich(fs, d, auf=.1, ab=.4, zitter=.004, hell=3800):
    t = zeit(d); y = np.zeros((len(t), 2))
    for i, f in enumerate(fs):
        for s in range(2): ph = 2*np.pi*np.cumsum(f*(1 + zitter*np.sin(2*np.pi*(5 + i*.37 + s*.2)*t + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.15 for h in range(1, 9))
    g = np.clip(t/auf, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1); return np.stack([filt(y[:, c]*g, 120, hell) for c in (0, 1)], 1)/len(fs)
# ---- Stimmen: hinter der Scheibe klingt Frau Albers dumpfer (bleibt aber gut verstaendlich)
st = np.zeros((N, 2)); PAN = dict(lehrerin=-.08, mann=.10, kommissarin=.0); tuer = kurve([[0, 0], [a('ZU', .2), 0], [a('ZU', .22), 1], [D, 1]]); raum12 = kurve([[0, 0], [a('KLINKE', 1.6), 0], [a('M8', -.1), 1], [D, 1]]); flur = kurve([[0, 0], [a('FLUR', -.05), 0], [a('FLUR', -.04), 1], [a('KLINKE', 1.6), 1], [a('M8', -.1), 0], [D, 0]])
for n in PAN:
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x))); y = hall(x, .38, 4200, .11)
    if n == 'lehrerin': y = y*(1 - tuer) + (hall(filt(x, 140, 2600, 1), .5, 2600, .16)*1.15)*tuer
    else: y = y*(1 - raum12) + hall(x, .75, 3800, .20)*raum12
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .60*np.clip(huelle/.06, 0, 1)
# ---- Raum: Leuchtstoffroehren, Wanduhr, Luft
klasse = kurve([[0, 1], [a('FLUR', -.05), 1], [a('FLUR', -.03), 0], [D, 0]]); licht = a('LICHT', .34); an = kurve([[0, 0], [licht, 0], [licht + .01, 1], [schwarz, 1], [schwarz + .02, 0], [D, 0]]); da = kurve([[0, 1], [schwarz, 1], [schwarz + .03, 0], [D, 0]])
brumm = sum(np.sin(2*np.pi*f*T + f)*g for f, g in ((100, 1), (200, .5), (300, .22), (400, .12))); luft = lambda s: filt(np.random.default_rng(s).standard_normal(N), 90, 700)
r = np.stack([brumm*.0042*(klasse + 1.7*flur + 1.3*an) + luft(s)*(.0045 + .004*flur + .004*tuer) for s in (1, 2)], 1)*da[:, None]
stille = kurve([[0, .55], [a('L1'), .6], [a('M3'), .8], [a('L4'), .9], [a('STILLE', .1), 1.1], [a('STILLE', .7), 2.6], [a('L5', .5), 1.6], [a('AUFSTEHEN'), 1.0], [a('L6', -.5), 2.0], [a('FLUR', -.1), 1.8], [a('FLUR'), 0], [D, 0]])
def tick(f): return hall(lang(filt(rausch(.03)*np.exp(-zeit(.03)*240), 900, 7000) + ton(f, .03, 160)*.5, .15), .3, 5000, .2)
for k, t in enumerate(np.arange(.5, a('FLUR') - .1, 1.0)): leg(t, tick(2300 if k % 2 else 1850), .075*stille[int(t*SR)], .0, r)
# ---- Geraeusche
def klopf(): return hall(lang(filt(rausch(.09)*np.exp(-zeit(.09)*60), 110, 1500)*1.1 + ton(170, .09, 45)*.9, .3), .4, 3000, .25)
def schritt(s=1.): return hall(lang(filt(rausch(.09)*np.exp(-zeit(.09)*55), 70, 900) + .22*filt(rausch(.09)*np.exp(-zeit(.09)*130), 1200, 5000), .4*s), .9*s, 3200, .35*s)
def klinke_(): x = np.zeros(int(.6*SR)); [x.__setitem__(slice(int(o*SR), int(o*SR) + len(q)), x[int(o*SR):int(o*SR) + len(q)] + q) for o, q in ((.0, klack(1500, .06)*.6), (.10, ton(950, .08, 60)*.35), (.30, klack(700, .07)))]; return hall(x, .5, 4000, .25)
def knarz(d): t = zeit(d); f = 150 + 70*np.sin(2*np.pi*.7*t) + 30*np.sin(2*np.pi*2.1*t); return hall(filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*t/d)*(.5 + .5*np.sin(2*np.pi*11*t)), 300, 2600), 1.0, 2600, .4)
def ruecken(d): t = zeit(d); return filt(rausch(d)*np.sin(np.pi*t/d)*(.6 + .4*np.sin(2*np.pi*31*t)), 160, 2200)*.5 + filt(np.sign(np.sin(2*np.pi*(118*t + 9*t*t)))*np.sin(np.pi*t/d), 200, 1600)*.16
def papier(d=.4): return filt(rausch(d)*np.hanning(int(d*SR))*(.4 + .6*(np.sin(2*np.pi*17*zeit(d)) > .1)), 1200, 7000)
leg(0, schlag(48, 2.0, .3), .40); leg(0, streich([147, 156, 220], 3.0, .5, 1.6), .05, 0, mus)
for o in (0, .24, .48): leg(a('KLOPF', .08) + o, klopf(), .55, .25)
t0, t1 = w('L0', 3) + .1, a('M1', -.05)
for t in np.arange(t0 + .2, t1, .5): leg(t, schritt(.5), .20, .3)
leg(a('M1', -.2), schlag(46, 1.2, .1), .16)
leg(a('SETZEN', .02), ruecken(.32), .22, .2); leg(a('SETZEN', .5), stoff(.35), .22, .2); leg(a('SETZEN', .55), schlag(60, .5, .3), .10)
leg(a('BILD', .0), papier(.5), .10); leg(w('L2', 5) - .15, papier(.6), .10)
leg(w('M3', 0) - .35, schlag(42, 1.8, .15), .24); leg(a('M4', -.35), schlag(42, 1.8, .15), .27); leg(w('M5', 0) - .1, schlag(40, 1.8, .15), .27)
tn = a('NOTIZ', .22)
for k in range(9): d = .06 + .04*R.random(); leg(tn + k*.092, filt(rausch(d)*np.hanning(int(d*SR)), 2200, 8000), .11, -.1)
leg(a('STILLE', .1), schlag(36, 2.6, .1), .42); leg(a('STILLE', .1), streich([622, 659], 3.6, 1.4, 1.2, .006, 5200), .030, 0, mus)
leg(w('L5', 2) - .1, schlag(38, 2.0, .1), .30); leg(w('M6', 5) - .05, schlag(44, 1.4, .3), .28)
leg(a('AUFSTEHEN', .02), ruecken(.42), .55, .2); leg(a('AUFSTEHEN', .12), schlag(48, 1.1, .9), .46); leg(a('M7', -.06), schlag(38, 2.0, .7), .52); leg(a('M7', -.05), streich([233, 247, 262, 349], 1.5, .05, .9, .012, 5200), .085, 0, mus)
leg(a('L6', -.6), atem(.5, 400, 2400), .05, -.2); leg(w('L6', 7) - .15, schlag(36, 2.4, .1), .34)
ab, bis, sl = a('FLUR', -1), a('KLINKE', -.72), .74/(6.45/(a('KLINKE', -.72) - a('FLUR', -1)))
for t in np.arange(ab, bis, sl):
    if t > a('FLUR', -.1): leg(t, schritt(1.3), .42, .1*(1 if int(t/sl) % 2 else -1))
leg(a('FLUR', .3), filt(np.sign(np.sin(2*np.pi*100*zeit(.7)))*np.repeat(R.random(36) > .5, 1000)[:int(.7*SR)], 200, 3500), .020); leg(a('FLUR', 2.35), schlag(40, 2.0, .1), .28)
leg(a('KLINKE', .45), klinke_(), .50, .1); leg(a('KLINKE', 1.1), knarz(1.2), .30, .1); leg(a('KLINKE', 1.05), schlag(36, 2.6, .1), .40)
for t in np.arange(a('KLINKE', 1.8), a('M8', -.1), .48): leg(t, schritt(.6), .26)
leg(a('M8', -.35), atem(.45), .05); leg(w('M8', 1) - .05, streich([98, 104, 147], 2.6, .9, 1.0, .004, 2200), .09, 0, mus)
leg(a('ZU', -.12), filt(rausch(.34)*(zeit(.34)/.34)**2, 90, 1200), .30); knall = filt(rausch(.35)*np.exp(-zeit(.35)*20), 50, 2400)*1.4 + ton(72, .35, 12)*1.2; leg(a('ZU', .22), hall(lang(knall, 1.6), 1.8, 2600, .5), .72); leg(a('ZU', .22), schlag(34, 2.6, .8), .66); leg(a('ZU', .36), klinke_(), .34, .1); leg(a('ZU', .24), streich([622, 659, 698, 932], .9, .008, .7, .012, 7000), .10, 0, mus)
leg(a('ZU', .55), schritt(.6), .22); letzte = 0
for t in np.arange(a('M9', -.02), e('M9', .05), .0005):   # Faustschlaege genau dann, wenn die Faust die Tuer trifft (sin(15 t) = 0)
    if abs(np.sin(t*15)) < .01 and t - letzte > .15: letzte = t; leg(t, hall(lang(filt(rausch(.13)*np.exp(-zeit(.13)*36), 55, 900) + ton(84, .13, 28)*.9, .4), .8, 1800, .35), .46, .2)
for t in np.arange(a('M9', -.1), e('M9'), .30): leg(t, klinke_()[:int(.3*SR)], .16, -.1)
leg(a('L7', -.5), schlag(34, 2.8, .1), .40)
for i, k in enumerate((0, 4, 8)): leg(w('L7', k) - .12, schlag(40 - 3*i, 2.2, .3), .34 + .06*i); leg(w('L7', k) - .10, streich([[147, 156], [156, 165], [165, 175, 247]][i], 2.4, .3, 1.4, .005, 3000), .060 + .015*i, 0, mus)
leg(w('L7', 12) - .02 if len(Z['L7']['w']) > 12 else e('L7', -.4), schlag(32, 3.0, .4), .46)
leg(a('ZEICHNUNG'), papier(.3), .06); leg(a('ZEICHNUNG', 1.3), streich([311, 330, 466], 2.2, .4, 1.4, .006, 4600), .060, 0, mus)
leg(a('M10', -.4), atem(.5), .06); leg(a('L8', -.2), schlag(38, 2.4, .1), .34); leg(a('VATER', .1), streich([98, 147, 156, 311], 2.9, .9, .7, .004, 3000), .15, 0, mus); leg(a('VATER', .75), schlag(34, 2.8, .4), .60)
for o in (.1, .5): leg(a('VATER') + o, filt(schritt(.6), None, 700), .24)
# Licht an: Schalter, Starter, Roehren
leg(licht - .03, klack(900, .07), .60, .1); leg(licht, schlag(36, 2.8, .8), .66); leg(licht, streich([466, 494, 523, 988], 1.6, .008, 1.3, .012, 6500), .13, 0, mus)
for o in (.0, .20, .27): leg(licht + o, ton(3100, .09, 40), .07, .3); leg(licht + o, filt(np.sign(np.sin(2*np.pi*100*zeit(.10))), 200, 4000), .05)
for o in (.75, 1.15): leg(a('LICHT') + o, schritt(.5), .20)
leg(a('K1', -.3), schlag(40, 2.2, .1), .30); tq = w('K1', 4) - .2; dq = schwarz - tq; leg(tq, streich([466, 494, 523, 554, 988], dq, dq*.8, .01, .010, 6500), .12, 0, mus); leg(tq, filt(rausch(dq), 300, 5000)*(zeit(dq)/dq)**3, .13)
leg(schwarz, hall(lang(knall, 1.8), 2.0, 2200, .5), .60); leg(schwarz, schlag(32, 3.2, .6), .78); leg(schwarz + .1, klinke_(), .3)
# ---- Herzschlag
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .2: q = (t - v)/(b - v); [leg(t + o, np.sin(2*np.pi*(52*zeit(.22) + 1.2*(1 - np.exp(-zeit(.22)*30))))*np.exp(-zeit(.22)*17), g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*q
herz(a('L4'), a('AUFSTEHEN'), .95, .70, .14, .34); herz(a('L7', -.4), licht, .90, .56, .22, .52); herz(a('K1', -.4), schwarz - .2, .74, .52, .26, .44)
# ---- Musikbett: tiefer Klang, Puls, verstimmtes Kinderlied auf der Spieluhr (selbst erfunden)
stk = kurve([[0, .9], [a('L0'), .55], [a('L1'), .6], [a('L2'), .5], [a('M3'), .8], [a('L3'), .7], [a('M4'), .9], [a('L4'), .8], [a('M5'), 1.0], [a('STILLE', .2), .25], [a('L5'), .6], [a('M6'), 1.0], [a('M7'), 1.4], [e('M7'), .4], [a('L6'), .5], [a('FLUR'), 1.1], [a('KLINKE'), 1.2], [a('KLINKE', 1.1), .8], [a('M8'), .8], [a('ZU', .2), 1.2], [a('L7', -.4), .7], [e('L7'), 1.2], [a('M10'), .9], [a('L8'), 1.0], [a('VATER', 1.5), 1.3], [licht - .5, 1.4], [licht - .02, .2], [licht + 1, .5], [a('K0'), .5], [a('K1'), .8], [schwarz - .02, 1.4], [schwarz, 0], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(36.7, .05, 1), (55, .07, .6), (73.4, .09, .5), (77.8, .11, .28), (110, .13, .20), (116.5, .06, .13), (174.6, .10, .07)])
mus += np.stack([(np.tanh(drone(s)*.8) + filt(np.random.default_rng(s + 9).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.3)*stk*.052 for s in (0, 1)], 1)
def puls(v, b, s, g):
    t = v
    while t < b: x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900); leg(t, x, g, 0, mus); t += s
puls(a('NOTIZ'), a('STILLE'), .5, .05); puls(a('M6'), e('M7'), .25, .07); puls(a('FLUR', .2), a('KLINKE', 1.0), .5, .08); puls(a('L7'), licht - .3, .5, .07)
lied = [(659, 0), (587, .4), (523, .8), (587, 1.2), (659, 1.6), (784, 2.0), (740, 2.8)]
def spieluhr(t, g, tempo=1., stimmung=1.):
    for f, o in lied:
        x = sum(ton(f*stimmung*h, 1.6, 3 + 2*h)*q for h, q in ((1, 1), (2.01, .35), (4.03, .12))); leg(t + o*tempo, hall(lang(x, .6), 1.6, 5200, .4), g, .25, mus)
spieluhr(a('L0', .6), .026); spieluhr(a('BILD', .0), .034); spieluhr(a('L3', .5), .022, 1.1, .985); spieluhr(a('L4', -.2), .024, 1.1, .975); spieluhr(w('L6', 3), .024, 1.2, .96); spieluhr(a('ZEICHNUNG', .1), .050, .95, .945); spieluhr(schwarz + .9, .060, 1.15, .93)
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Zug %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
