"""Ton fuer "Wie jede Nacht": Stimmen + vollstaendig selbst erzeugte Geraeusche und Musik.  python3 ton-taxi.py <build> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(13)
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
# ---- Stimmen
tele = lambda x: np.tanh(filt(x, 420, 3100, 4)*3.4)*.42
st = np.zeros((N, 2)); PAN = dict(lea=-.10, echo=-.10, taxi=.10, zentrale=.05)
for n in PAN:
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x)))
    y = tele(x) if n == 'zentrale' else hall(x, .14, 3800, .09)   # kleiner Raum: Autokabine
    if n == 'lea': i = int(a('L13', -.2)*SR); z = hall(x, 2.0, 2600, .42); y[i:] = z[i:]   # sie erinnert sich: weiter weg
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
st *= glatt(kurve([[0, 1], [a('T13', -.3), 1], [a('T13', -.2), 1.5], [e('T13', .2), 1.5], [e('T13', .3), 1], [D, 1]]), 80)[:, None]   # leise Zeile anheben
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .60*np.clip(huelle/.06, 0, 1)
# ---- Motor, Reifen auf nasser Strasse, Regen auf dem Dach
fahrt = glatt(kurve([[0, 0], [a('T0', .3), 0], [a('L1', .6), .8], [a('ABBIEGEN', -.8), .8], [a('ABBIEGEN'), .5], [a('T7'), .95], [a('T9'), 1], [a('T10'), .72], [a('BRUECKE'), .72], [a('LEER', .8), .5], [a('LEER', 2.2), 0], [D, 0]]), 300)
draus = kurve([[0, 0], [a('T2', -.15), 0], [a('T2', -.14), 1], [a('L3', -.2), 1], [a('L3', -.19), 0], [w('T10', 8) - .12, 0], [w('T10', 8) - .11, 1], [a('L11', -.2), 1], [a('L11', -.19), 0], [a('WIEDER'), 0], [a('WIEDER', .02), 1], [a('E0', -.12), 1], [a('E0', -.11), 0], [D, 0]])
bruecke = kurve([[0, 0], [a('BRUECKE', -.05), 0], [a('BRUECKE', .05), 1], [a('WIEDER', -.1), 1], [a('WIEDER'), 0], [D, 0]]); da = kurve([[0, 1], [schwarz, 1], [schwarz + .03, 0], [D, 0]])
mot = kurve([[0, 1], [a('WIEDER'), 1], [a('WIEDER', .02), .15], [a('WIEDER', 2.4), 1], [D, 1]]); f0 = 27 + 17*fahrt + 1.2*np.sin(2*np.pi*.23*T); ph = 2*np.pi*np.cumsum(f0)/SR
def wagen_(s):
    g = np.random.default_rng(s).standard_normal; m_ = sum(np.sin(ph*h + s*h)*q for h, q in ((1, .5), (2, 1), (3, .35), (4, .45), (6, .2)))*(1 + .15*np.sin(ph/2)); tropf = (g(N) > 4.0)*g(N)
    return filt(np.tanh(m_), 40, 420)*.020*(.75 + .5*fahrt)*mot + filt(g(N), 60, 700)*.030*fahrt + filt(g(N), 1200, 6000)*(.0022 + .0050*fahrt + .012*draus) + filt(tropf, 500, 3800)*(.10 + .08*draus) + filt(g(N), 90, 380)*bruecke*.020
r = np.stack([wagen_(1), wagen_(2)], 1)*da[:, None]
t0 = a('BRUECKE')   # Dehnfugen der Bruecke
while t0 < a('LEER', 1.6): leg(t0, np.sin(2*np.pi*58*zeit(.2))*np.exp(-zeit(.2)*22) + .5*filt(rausch(.2)*np.exp(-zeit(.2)*50), 200, 1500), .11); leg(t0 + .16, np.sin(2*np.pi*54*zeit(.2))*np.exp(-zeit(.2)*24), .08); t0 += .88
# ---- Geraeusche
def rauschfunk(d, auf=1): x = filt(rausch(d), 700, 3200); return x*np.minimum(1, np.minimum(zeit(d)*80, (d - zeit(d))*60))
klick = lambda f=1500: hall(lang(filt(rausch(.03)*np.exp(-zeit(.03)*160), f, 8000) + ton(f*1.3, .03, 90)*.3, .1), .1, 6000, .2)
leg(0, schlag(46, 2.0, .3), .34); leg(.02, hall(lang(filt(rausch(.16)*np.exp(-zeit(.16)*26), 60, 1400), .4), .3, 2000, .3), .42, -.5)   # Wagentuer faellt zu
leg(w('T0', 0) - .08, schlag(42, 1.8, .2), .28); leg(w('T0', 0) - .08, streich([233, 247], 2.2, .1, 1.6), .045, 0, mus)
leg(a('GURT', -.05), stoff(.7), .16, -.3); leg(a('GURT', .50), filt(rausch(.95)*(.5 + .5*np.sin(2*np.pi*38*zeit(.95)))*np.hanning(int(.95*SR)), 900, 5000), .09, -.3); leg(a('GURT', .34), klick(1800), .20, -.3); leg(a('GURT', 1.66), klick(1300), .60, -.3); leg(a('GURT', 1.69), klick(900), .5, -.3)
leg(a('L2', -.1), stoff(.5), .14, -.3); leg(w('L2', 4) - .3, atem(.45), .045, -.2)
leg(w('L3', 0) - .1, stoff(.3), .08, -.2)
leg(a('FUNK', .05), klick(1100), .35); leg(a('FUNK', .08), rauschfunk(a('Z0') - a('FUNK') + .1), .055); leg(a('Z0'), rauschfunk(e('Z0') - a('Z0') + .15), .010); leg(e('Z0', .1), rauschfunk(.25), .045); leg(w('Z0', 6), schlag(40, 1.8, .2), .28)
leg(a('T3', -.24), klick(1500), .45); leg(a('T3', .17) if False else w('T3', 1) - .2, klick(1200), .35)
leg(w('T3', 3) - .05, schlag(38, 2.2, .3), .44); leg(w('T3', 3), streich([220, 233, 311], 2.8, .3, 1.6), .070, 0, mus)
leg(a('BLICK', .05), stoff(.4), .08); leg(a('BLICK', .05), schlag(44, 1.6, .1), .22); leg(w('T6', 4) - .06, schlag(36, 2.4, .4), .48); leg(w('T6', 4), streich([208, 220, 311, 330], 2.6, .05, 1.8, .006, 4200), .075, 0, mus)
for k in range(9): leg(a('ABBIEGEN', -.5) + k*.42, klick(1000 if k % 2 else 1350), .22, .2)   # Blinker
leg(a('ABBIEGEN', 1.9), filt(rausch(1.1)*np.hanning(int(1.1*SR)), 500, 2600)*.7 + np.sin(2*np.pi*np.cumsum(640 + 40*np.sin(2*np.pi*3*zeit(1.1)))/SR)*np.hanning(int(1.1*SR))*.06, .13, -.2)
leg(w('L8', 6) - .06, schlag(42, 1.6, .7), .40); leg(a('T8', -.06), schlag(38, 1.6, .5), .34)
for o in (0, .14, .29, .42, .58, .72, 1.05, 1.2, 1.36, 1.6, 1.75): leg(a('RUETTELN', .02) + o, filt(rausch(.10)*np.exp(-zeit(.10)*50), 180, 3200) + ton(320, .1, 45)*.4, .34*(.7 + .4*R.random()), -.6)
leg(a('RUETTELN'), schlag(42, 1.8, .6), .40); leg(w('L9', 5) - .08, schlag(40, 2.0, .6), .42); leg(a('L9'), streich([233, 247, 262, 349], e('L9') - a('L9') + .2, .5, .3, .012, 5000), .075, 0, mus)
leg(w('T9', 8) - .1, schlag(44, 1.6, .2), .24); leg(a('L10', -.5), atem(.6), .06, -.2)
leg(w('T10', 3) - .08, schlag(38, 2.2, .3), .44); leg(w('T10', 3), streich([110, 117, 165, 233], 3.4, .7, 1.6, .004, 2400), .060, 0, mus)
leg(w('T11', 5) - .1, streich([311, 330, 466], 2.8, .5, 1.6, .006, 4600), .060, 0, mus); leg(e('T11', -.45), schlag(34, 2.6, .6), .60)
leg(a('BRUECKE', -.02), schlag(36, 2.4, .4), .52); leg(a('T12', -.1), schlag(42, 1.4, .6), .34); leg(a('L13', -.4), atem(.8, 400, 2400), .07, -.2)
tq = e('L13', -.2); dq = a('LEER', .72) - tq; leg(tq, streich([466, 494, 523, 554, 988, 1047], dq, dq*.8, .01, .012, 7000), .16, 0, mus); leg(tq, filt(rausch(dq), 300, 5000)*(zeit(dq)/dq)**3, .20)
leg(a('LEER', .55), filt(np.sign(np.sin(2*np.pi*100*zeit(.7)))*np.repeat(R.random(36) > .5, 1000)[:int(.7*SR)], 200, 3500), .035); leg(a('LEER', .72), schlag(33, 3.0, .6), .75)
leg(a('LEER', 1.45), streich([622, 659, 932], 1.8, .01, 1.5, .010, 6000), .075, 0, mus)
def tropfen(f=900): t = zeit(.16); return hall(lang(np.sin(2*np.pi*np.cumsum(f*(1 + 1.4*t/.16))/SR)*np.exp(-t*34), .8), .9, 5000, .5)
for o in (1.75, 2.45, 2.95, 3.5, 4.0, 4.55, 6.4, 7.3): leg(a('LEER') + o, tropfen(820 + 260*R.random()), .20, -.3)
leg(a('T13', -.5), atem(.7, 400, 2000), .08, .1)
leg(a('WIEDER', .2), filt(rausch(2.6)*np.clip(zeit(2.6)/2.2, 0, 1)**2*np.clip((2.6 - zeit(2.6))/.5, 0, 1), 200, 3200), .10, .2); leg(a('WIEDER', 2.35), np.sin(2*np.pi*np.cumsum(1450 - 260*zeit(.5))/SR)*np.hanning(int(.5*SR)), .012, .2)
leg(a('E0', -.32), hall(lang(filt(rausch(.16)*np.exp(-zeit(.16)*26), 60, 1400), .4), .3, 2000, .3), .42, -.5); leg(schwarz, schlag(34, 3.0, .6), .75)
# ---- Herzschlag
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .2: q = (t - v)/(b - v); [leg(t + o, np.sin(2*np.pi*(52*zeit(.22) + 1.2*(1 - np.exp(-zeit(.22)*30))))*np.exp(-zeit(.22)*17), g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*q
herz(a('L6'), a('ABBIEGEN'), .95, .82, .14, .28); herz(a('L8'), e('T9'), .74, .55, .26, .44); herz(a('L11'), a('LEER', .6), .92, .58, .18, .46)
# ---- Musikbett: tiefer Klang, langsames Klaviermotiv ("Lindenweg"), Puls in den Druckstellen
stk = kurve([[0, .8], [a('L1'), .7], [a('L2'), .6], [a('L3'), .7], [a('FUNK', -.05), .8], [a('FUNK', .1), .3], [e('Z0'), .5], [a('T3', .5), .9], [a('T4'), .8], [a('L5'), .6], [a('T6'), .9], [a('ABBIEGEN'), 1.2], [a('L8'), 1.2], [a('RUETTELN'), 1.4], [a('T9', 1.5), 1.2], [a('L10'), .4], [a('T10'), .7], [a('L11'), .8], [a('T11'), 1.0], [a('BRUECKE'), 1.3], [a('T12'), 1.2], [a('L13'), .7], [a('LEER', .7), 1.4], [a('LEER', .8), .15], [a('LEER', 3), .4], [a('T13'), .5], [a('WIEDER'), .8], [schwarz - .02, 1.4], [schwarz, 0], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(41.2, .05, 1), (61.7, .07, .6), (82.4, .09, .5), (87.3, .11, .24), (123.5, .13, .2), (130.8, .06, .12), (196, .10, .07)])
mus += np.stack([(np.tanh(drone(s)*.8) + filt(np.random.default_rng(s + 9).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.3)*stk*.050 for s in (0, 1)], 1)
def puls(v, b, s, g):
    t = v
    while t < b: x = filt(np.sin(2*np.pi*82.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*164.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900); leg(t, x, g, 0, mus); t += s
puls(a('ABBIEGEN'), a('RUETTELN'), .5, .07); puls(a('RUETTELN'), e('T9', -.8), .25, .080); puls(a('T11'), a('L13'), .5, .075)
def klavier(t, g, tempo=1., st_=1.):
    for f, o in ((330, 0), (494, .6), (392, 1.2), (370, 2.1), (247, 2.7)): x = sum(ton(f*st_*h, 2.2, 1.9 + 1.4*h)*q for h, q in ((1, 1), (2.003, .3), (3.01, .1))); leg(t + o*tempo, hall(lang(x, .6), 2.0, 3800, .5), g, .15, mus)
klavier(a('T5', -.2), .024); klavier(a('T10', .1), .022, 1.2); klavier(a('L13', .2), .030, 1.25); klavier(a('T13', -.6), .026, 1.2); klavier(a('WIEDER', .3), .040, 1.0, .985); klavier(schwarz + 1.0, .050, .9)
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Wagen %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
