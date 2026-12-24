"""Ton fuer "Keine Zukunft": Stimmen + vollstaendig selbst erzeugte Geraeusche und Musik.  python3 ton-wahrsagerin.py <build> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(22)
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
    g = np.clip(t/auf, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1); return np.stack([filt(y[:, c]*g, 120, hell) for c in (0, 1)], 1)/len(fs)# ---- Stimmen
st = np.zeros((N, 2)); PAN = dict(tom=.10, seherin=-.10)
for n in ('tom', 'seherin'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x))); y = hall(x, .30, 4200, .08)
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .60*np.clip(huelle/.06, 0, 1)
AUS = a('AUS', .55); UM = a('KLACK', .15); NEIN = w('S3', 9) - .34
# ---- Rummel draussen: Drehorgel-Walzer, Stimmengewirr, Riesenrad; bricht bei AUS ab
org = np.zeros((N, 2)); mel = [(67, 0), (71, 1), (74, 2), (79, 3), (78, 4), (76, 5), (74, 6), (71, 7), (67, 8), (69, 9), (72, 10), (76, 11), (74, 12), (72, 13), (69, 14), (66, 15), (69, 16), (72, 17), (71, 18), (74, 19), (79, 20), (67, 21)]
bass = [(43, 59, 62), (43, 59, 62), (43, 59, 62), (43, 59, 62), (45, 60, 64), (38, 60, 66), (38, 60, 66), (43, 59, 62)]
def pfeife(m, d): t = zeit(d); f = 440*2**((m - 69)/12); return sum(np.sin(2*np.pi*f*h*t + .25*np.sin(2*np.pi*6.1*t))*g for h, g in ((1, 1), (2, .45), (3, .30), (4, .12), (6, .06)))*np.minimum(1, np.minimum(t*40, (d - t)*25))
t0 = 0; sch = .30
while t0 < AUS + 1:
    for m, o in mel: leg(t0 + o*sch, pfeife(m, sch*(2.6 if o == 21 else .95)), .5, .1, org)
    for k, (b1, b2, b3) in enumerate(bass): leg(t0 + k*3*sch, pfeife(b1, sch*.8), .5, -.1, org); [leg(t0 + (k*3 + q)*sch, pfeife(m, sch*.5), .22, -.1, org) for q in (1, 2) for m in (b2, b3)]
    t0 += 24*sch
stop = AUS + .9; L = np.interp(T, [0, AUS, stop, D], [0, AUS, AUS + .42, AUS + .42]); I = L*SR   # Orgel leiert beim Stromausfall aus
org = np.stack([np.interp(I, np.arange(N), org[:, c]) for c in (0, 1)], 1)*kurve([[0, 1], [AUS + .5, 1], [stop, 0], [D, 0]])[:, None]
org = np.stack([hall(filt(org[:, c], 260, 1500), 1.6, 1900, .5) for c in (0, 1)], 1); org *= .016/np.sqrt((org[:int(AUS*SR)]**2).mean())
mm = np.stack([filt(np.random.default_rng(s).standard_normal(N), 260, 900)*(1 + .5*np.sin(2*np.pi*.23*T + s) + .4*np.sin(2*np.pi*.71*T + 2*s)) for s in (1, 2)], 1)*.012
fern = kurve([[0, 1.5], [1.6, 1.1], [a('LEGT'), .8], [NEIN, .8], [NEIN + .1, .25], [a('T4'), .5], [a('T5'), .9], [a('T7'), .7], [UM, .45], [a('T8'), .9], [a('S10'), .6], [a('S12'), .4], [a('ZEIGT'), .45], [a('UHR'), .7], [a('AUS'), 1.6], [AUS, 1.9], [stop, 1.2], [D, 1.2]])
r = (org + mm*kurve([[0, 1], [AUS + .2, 1], [AUS + 1.6, 0], [D, 0]])[:, None])*fern[:, None]
for o, f, g in ((9.0, 900, .02), (39.5, 1000, .02), (61.5, 850, .022), (75.5, 950, .018)):   # ferne Juchzer aus den Fahrgeschaeften
    d = 1.3; t = zeit(d); x = filt(sum(np.sin(2*np.pi*np.cumsum(f*q*(1 + .25*np.sin(np.pi*t/d) - .15*t/d + .02*np.sin(2*np.pi*7*t + q)))/SR) for q in (1, 1.19, .87))*np.sin(np.pi*t/d)**1.5, 500, 2200); leg(o, hall(lang(x, 1.2), 1.8, 2200, .6), g*.5, .4, r)
wind = filt(R.standard_normal(N), 90, 420)*kurve([[0, 0], [AUS + .3, 0], [AUS + 1.8, .040], [schwarz, .055], [schwarz + .02, 0], [D, 0]])*(1 + .5*np.sin(2*np.pi*.35*T)); r += wind[:, None]
# ---- Geraeusche
def blatt(g=1.): x = filt(rausch(.09)*np.exp(-zeit(.09)*75), 500, 7000)*1.1 + ton(1450, .09, 60)*.35 + ton(240, .09, 38)*.8; y = np.zeros(int(.5*SR)); k = filt(rausch(.2)*np.hanning(int(.2*SR)), 900, 5000)*.10; y[:len(k)] += k; i = int(.2*SR); y[i:i+len(x)] += x; return y*g
papier = lambda d=.4: filt(rausch(d)*np.hanning(int(d*SR))*(.5 + .5*(np.sin(2*np.pi*19*zeit(d)) > .1)), 1200, 7000)
glas = lambda f=2100, d=1.4: sum(ton(f*h, d, 5 + 2*h)*g for h, g in ((1, 1), (1.51, .5), (2.4, .3)))
leg(0, schlag(48, 2.0, .4), .42); leg(0, streich([147, 156, 220], 3.0, .4, 1.6), .050, 0, mus)
leg(w('T0', 7) - .05, papier(.5), .14, .2); leg(w('T0', 7) + .55, stoff(.25), .12, .2)
leg(w('S0', 6), stoff(.7), .13, .1); leg(a('LEGT', .1), stoff(.5), .10, -.2); leg(a('LEGT', .3), schlag(46, 1.6, .15), .22); leg(w('S1', 1), schlag(44, 1.4, .1), .16)
leg(w('S2', 5), schlag(42, 1.8, .2), .30); leg(w('S2', 5), streich([110, 117, 165], 2.8, .7, 1.4, .004, 2200), .070, 0, mus)
leg(w('S3', 5), streich([466, 494, 523], NEIN - w('S3', 5), 1.0, .05, .010, 5200), .085, 0, mus); leg(NEIN - .02, schlag(38, 2.4, .8), .60); leg(NEIN, streich([622, 659, 932], 1.0, .008, .7, .012, 6500), .10, 0, mus); leg(NEIN, stoff(.4), .24, -.2); leg(NEIN + .15, glas(2300, 1.2), .012)
leg(w('S4', 1), papier(.6), .15, -.1); leg(w('S4', 1), stoff(.7), .10)
leg(a('S5', -.12), schlag(46, 1.2, .5), .34); leg(a('S5', -.1), stoff(.35), .2, -.2); leg(a('S6', -.2), schlag(42, 1.8, .15), .24); leg(a('T7', -.1), schlag(40, 1.8, .1), .22)
leg(UM - .2, hall(lang(blatt(), .5), .8, 5200, .35), .55, -.25); leg(UM, schlag(38, 2.0, .2), .34)
leg(w('S7', 1) - .05, streich([98, 104, 147, 156], 4.2, .5, 2.0, .004, 2200), .100, 0, mus); leg(w('S7', 1) - .05, schlag(36, 2.4, .3), .40)
leg(a('S9', -.2), schlag(42, 1.6, .1), .20); leg(w('S11', 1), schlag(42, 1.8, .15), .26)
leg(a('S12', -.2), streich([110, 117, 165, 175], 3.6, .6, 1.4, .005, 2600), .085, 0, mus); leg(w('S12', 2) - .05, schlag(38, 2.0, .3), .38); leg(w('S12', 4) - .05, schlag(36, 2.4, .4), .46)
leg(a('ZEIGT', -.05), schlag(34, 2.6, .8), .60); leg(a('ZEIGT', -.05), streich([311, 330, 466, 622], 2.4, .02, 1.6, .010, 5600), .100, 0, mus); leg(a('S13', .2), stoff(.5), .14, -.2)
leg(a('UHR'), schlag(36, 2.2, .2), .38); leg(a('UHR'), streich([233, 247], 2.0, .1, 1.0, .006, 4200), .055, 0, mus)
for o, g in ((0, 1), (.42, .7), (.70, .7), (.97, .6), (1.3, .5)): leg(AUS + o, hall(lang(filt(rausch(.14)*np.exp(-zeit(.14)*34), 70, 1300) + .7*ton(70, .14, 22), .8), 1.6, 1800, .6), .34*g, .3 - .4*o)   # Schalter fallen reihenweise
t = zeit(2.0); leg(AUS, filt(np.sign(np.sin(2*np.pi*np.cumsum(110*np.exp(-t*1.1))/SR))*np.exp(-t*1.4), 50, 500), .10); leg(AUS + .1, schlag(34, 3.0, .4), .55)
for k in range(9): leg(AUS + 1.2 + k*.33 + .1*R.random(), glas(3100 + 500*R.random(), .3), .006 + .002*k)   # Kristallkugel zittert
leg(a('HAND', .2), stoff(.6), .14); leg(a('HAND', .9), schlag(44, 1.4, .1), .24)
tb = a('HAND'); db = schwarz - tb; t = zeit(db); leg(tb, filt(rausch(db), 28, 110)*(t/db)**2, .75); leg(tb, streich([104, 110, 466, 494, 988], db, db*.85, .01, .010, 6500), .150, 0, mus)   # Grollen waechst
for k in range(4): leg(a('ENDE', .05) + k*.40, klack(1500, .05), .10 + .03*k, -.1)
leg(schwarz - .55, hall(lang(blatt(1.3), .2), .5, 5200, .3), .75); leg(schwarz, hall(lang(filt(rausch(.2)*np.exp(-zeit(.2)*30), 60, 1800)*1.2, 1.6), 1.8, 2400, .5), .50); leg(schwarz, schlag(32, 3.2, .6), .78)
for o, m in ((1.0, 67), (1.5, 71), (2.0, 74), (2.75, 66)): leg(schwarz + o, hall(lang(filt(pfeife(m, .7), 250, 2200), 1.0), 1.8, 2600, .6), .030)   # letzter, verstimmter Rest der Drehorgel
# ---- Herzschlag
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .2: q = (t - v)/(b - v); [leg(t + o, np.sin(2*np.pi*(52*zeit(.22) + 1.2*(1 - np.exp(-zeit(.22)*30))))*np.exp(-zeit(.22)*17), g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*q
herz(w('S3', 5), a('S4'), .9, .7, .16, .32); herz(a('T7'), a('T8', -.5), .95, .85, .16, .26); herz(a('S12'), a('UHR'), .92, .66, .18, .42); herz(a('S14', -.3), schwarz - .3, .74, .46, .32, .56)
# ---- Musikbett: dunkler Klang + Spieluhr
stk = kurve([[0, .55], [a('LEGT'), .7], [a('S2'), .9], [a('T3'), 1.0], [NEIN - .05, 1.2], [NEIN + .1, .5], [a('T4'), .9], [a('T5'), .6], [a('S5'), 1.0], [a('T6'), .7], [a('S6'), .9], [a('T7'), 1.0], [UM - .1, .5], [a('S7'), 1.1], [a('T8'), .6], [a('S8'), .9], [a('T9'), .7], [a('S10'), .9], [a('S11'), 1.0], [a('S12'), 1.2], [a('S13'), 1.2], [a('UHR'), .9], [AUS, .6], [AUS + .2, 1.1], [a('S14'), 1.1], [schwarz - .02, 1.5], [schwarz, 0], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(36.7, .05, 1), (55, .07, .6), (73.4, .09, .5), (77.8, .11, .28), (110, .13, .20), (116.5, .06, .13), (174.6, .10, .07)])
mus += np.stack([(np.tanh(drone(s)*.8) + filt(np.random.default_rng(s + 9).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.3)*stk*.050 for s in (0, 1)], 1)
def puls(v, b, s, g):
    t = v
    while t < b: x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900); leg(t, x, g, 0, mus); t += s
puls(a('S5'), a('T7'), .5, .06); puls(a('S10'), a('S12'), .5, .06); puls(a('S12'), a('ZEIGT'), .5, .085)
def spieluhr(t, g, tempo=1.):
    for f, o in ((587, 0), (698, .5), (880, 1.0), (831, 1.5), (698, 2.25), (554, 2.75)): x = sum(ton(f*h, 1.6, 3 + 2*h)*q for h, q in ((1, 1), (2.01, .35), (4.03, .12))); leg(t + o*tempo, hall(lang(x, .6), 1.6, 5200, .4), g, .25, mus)
spieluhr(a('S1', -.2), .028); spieluhr(a('S2', -.2), .026); spieluhr(a('S8', -.3), .028); spieluhr(a('S10', -.2), .028); spieluhr(a('S13', -.2), .030, 1.1); spieluhr(a('S14', -.6), .030, 1.2)
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Zug %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
