"""Ton fuer "Säule vier": Stimmen, Geraeusche und Musik, alles selbst erzeugt.  python3 ton-saeule-vier.py <build> -> roh.wav"""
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
schwarz = next(t for t, o in SZ if o == 'schwarz'); kamz = np.zeros(N)
for (t0, o), (t1, _) in zip(SZ, SZ[1:] + [[D, 'schwarz']]):
    if o == 'kam': kamz[int(t0*SR):int(t1*SR)] = 1
kamz = glatt(kamz, 14)
tele = lambda x: np.tanh(filt(x, 420, 3100, 4)*3.4)*.42
# ---- Stimmen
st = np.zeros((N, 2))
for n in ('timo', 'frau', 'mann', 'notruf'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x)))
    if n == 'notruf': y = tele(x)*1.05 + hall(tele(x), .4, 3000, .10)*.25; p = -.12
    elif n == 'mann':   # hinter der Scheibe: dumpf; der letzte Ruf geht durch
        j = int(a('M2', -.3)*SR); y = filt(x, 90, 620, 3)*1.9 + filt(x, 620, 1500)*.16; k = filt(x, 110, 3300)*.95 + filt(x, 90, 620)*.35; y[j:] = k[j:]; y = hall(y, .5, 1600, .22); p = .14
    else: y = hall(x, .42, 4600, .11); p = 0
    if n == 'frau':     # letzter Satz: nah und trocken
        j = int(a('F11', -.2)*SR); y[j:] = (x*1.08 + hall(x, 1.3, 2600, .18)*.25)[j:]
    st += np.stack([y*(1 - p), y*(1 + p)], 1)
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .62*np.clip(huelle/.06, 0, 1)
# ---- Raumton: Kuehlschrank und Neonroehre innen, Nachtluft und Rauschen auf dem Kamerabild
rs = lambda lo, hi: filt(R.standard_normal(N), lo, hi)
tk = a('KLACK', 1.45); stille = kurve([[0, 1], [a('T14', -.12), 1], [a('T14', -.05), .35], [a('M2'), .8], [e('T15'), .8], [e('T15', .15), .12], [tk + .1, .12], [tk + 1.2, .5], [schwarz, .5], [schwarz + .02, 0], [D, 0]])
brumm = sum(np.sin(2*np.pi*f*T + f)*g for f, g in [(50, .30), (100, .42), (150, .10), (200, .16), (300, .07), (400, .04)])*(1 + .06*np.sin(2*np.pi*.7*T)) + rs(120, 700)*.35 + rs(3000, 7000)*.03
nacht = rs(80, 420)*(.7 + .3*np.sin(2*np.pi*.13*T)) + rs(700, 2600)*.10; r_ = (brumm*.013*(1 - kamz) + (nacht*.020 + rs(2500, 7000)*.004 + np.sin(2*np.pi*100*T)*.003)*kamz)*stille
r = np.stack([r_, np.roll(r_, 620)], 1); fx = np.zeros((N, 2))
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
glas = lambda g=1: hall(np.pad(filt(R.standard_normal(6000)*np.exp(-zeit(6000/SR)*48), 70, 900)*1.5 + np.sin(2*np.pi*84*zeit(6000/SR))*np.exp(-zeit(6000/SR)*36) + .22*np.sin(2*np.pi*318*zeit(6000/SR))*np.exp(-zeit(6000/SR)*30), (0, 20000)), .6, 2200, .3)*g
def schloss(t, g=1): leg(fx, t - .16, filt(R.standard_normal(5000)*np.hanning(5000), 1800, 7000), .05*g, .2); leg(fx, t, hall(np.pad(klack(420, .09), (0, 9000)), .5, 4000, .3), .75*g, .2); leg(fx, t + .02, schlag(70, .5, .5), .28*g); leg(fx, t + .11, klack(1300, .05), .32*g, .2)
def schritte(t0, t1, dt, g, pan, hell=900):
    k = 0
    while t0 < t1: leg(fx, t0, filt(R.standard_normal(4200)*np.exp(-zeit(4200/SR)*62), 90, hell), g, pan + .08*(-1)**k); t0 += dt; k += 1
def glocke(t, g): [leg(fx, t + o, hall(np.pad(ton(f, 1.0, 4.5) + .4*ton(f*2.76, 1.0, 9), (0, 30000)), .9, 6500, .3), g, .25) for o, f in ((0, 1568), (.16, 1245))]
def treff(t, f=40, g=.5): leg(fx, t, schlag(f, 2.0, .5), g); leg(fx, t, schlag(f*1.5, .9, .8), g*.4)
# ---- Geraeusche in der Reihenfolge des Films
treff(0, 44, .42); legs(0, streich([147, 156, 220], 3.2, .5, 1.6), .06)
for k, (t, o) in enumerate(SZ):
    if o == 'kam': leg(fx, t, filt(R.standard_normal(3600)*np.exp(-zeit(3600/SR)*45), 1500, 7000), .10); leg(fx, t, ton(1900, .08, 40), .03)
t = SZ[1][0]; treff(t, 42, .40); legs(t, streich([233, 247, 262], 1.9, .05, 1.3), .065)
glocke(a('REIN', .02), .085); leg(fx, a('REIN', .85), klack(260, .14), .30, .3); schritte(a('REIN', .15), a('REIN', 1.85), .28, .16, .2, 1500)
leg(fx, a('F1', -.12), stoff(.18), .12); leg(fx, a('F1', -.02), klack(900, .06), .16)
for o in (0, .16): leg(fx, a('T2', -.25) + o, np.sign(np.sin(2*np.pi*780*zeit(.10)))*.3*np.minimum(1, (.10 - zeit(.10))*200), .10, -.2)
t = SZ[9][0] if SZ[9][1] == 'kam' else a('T3', -.35); leg(fx, t, schlag(38, 1.8, .3), .38); legs(t, streich([311, 330, 349], e('T3') - t + .6, 1.2, .5, .007), .055)
# Drucker: Rattern, dann Klemmen
def drucker(t0, d, g): z = zeit(d); leg(fx, t0, filt(R.standard_normal(len(z))*(.25 + .75*(np.sin(2*np.pi*23*z) > .2)), 700, 4600)*np.minimum(1, np.minimum(z*30, (d - z)*30)) + np.sin(2*np.pi*310*z)*.10*np.minimum(1, (d - z)*30), g, -.25)
drucker(a('T4', -.45), .45, .13); schritte(a('T4', -.05), e('T4', -.15), .36, .15, .2, 1300); leg(fx, a('T4', -.02), klack(500, .08), .30, .3)
papier = lambda d, hell=6500: filt(R.standard_normal(int(d*SR))*np.hanning(int(d*SR))*(.35 + .65*(np.sin(2*np.pi*31*zeit(d)) > .1)), 1300, hell)
leg(fx, a('DRUCK', .02), klack(420, .07), .26, .2)
for o in (.45, 1.0): leg(fx, a('DRUCK', o), papier(.40), .20, .2); leg(fx, a('DRUCK', o + .20), klack(360, .08), .34, .2); drucker(a('DRUCK', o + .02), .24, .09)
leg(fx, a('DRUCK', 1.72), papier(.42, 9000), .42, .2); leg(fx, a('DRUCK', 1.98), klack(1500, .06), .30, .2); schritte(e('DRUCK', -.25), a('T5', -.55), .36, .15, .1, 1300)
leg(fx, a('T5', -.45), filt(R.standard_normal(16000)*np.hanning(16000), 1500, 6500), .10); treff(a('BON', -.05), 40, .5); legs(a('BON', -.05), streich([208, 220, 233, 311], 2.7, .08, 1.5, .005, 3400), .09)
schloss(a('SCHLUSS', .55)); schritte(a('SCHLUSS', -.9), a('SCHLUSS', .1), .30, .10, .2, 1500)
# Notruf: Waehltoene, Freizeichen, Knacken in der Leitung
for k, (f1, f2) in enumerate(((697, 1209), (697, 1209), (941, 1336))): z = zeit(.10); leg(fx, a('T8', -.62) + k*.15, (np.sin(2*np.pi*f1*z) + np.sin(2*np.pi*f2*z))*.4*np.minimum(1, np.minimum(z, .10 - z)*300), .075, -.15)
leg(fx, a('N0', -.10), klack(1300, .04), .14, -.1); leg(fx, a('N1', -.10), klack(1300, .04), .10, -.1); leg(fx, e('N1', .10), klack(900, .05), .16, -.1)
for z0, z1 in ((a('N0', -.1), e('N0', .1)), (a('N1', -.1), e('N1', .1))): x = tele(R.standard_normal(int((z1 - z0)*SR))*.05); leg(fx, z0, x, .10, -.1)
# Er steigt aus
t = a('T10') if not Z['T10']['w'] else w('T10', 1) - .12; treff(t, 38, .6); legs(t, streich([311, 330, 466, 494], 1.6, .03, .9, .009, 5200), .11); leg(fx, t + .10, hall(np.pad(klack(180, .16), (0, 16000)), .8, 1600, .3), .55, -.35); schritte(t + .35, a('HAMMER', -.05), .25, .30, -.2, 700)
# Schlaege gegen die Scheibe, gleicher Takt wie im Bild (hieb/HAU in film-saeule-vier.js)
hau = [(a('HAMMER'), e('M0', .1)), (a('M1', -.4), e('M1', .1)), (a('T13', -.4), a('KAMERA', -.25)), (a('KLACK', -.1), a('F10', -.12))]; k = 0; h0 = a('HAMMER', .12)
while h0 + k*.46 < schwarz:
    t = h0 + k*.46 + .10; g = 0
    for i, (x, y) in enumerate(hau):
        if x <= t <= y: g = (.62, .50, .42, .20)[i]
    if g: leg(fx, t, glas(), g, .15); leg(fx, t + .03, filt(R.standard_normal(5000)*np.exp(-zeit(5000/SR)*30), 2200, 6000), g*.05, .25)
    k += 1
treff(a('HAMMER', .1), 36, .7); legs(a('HAMMER', .1), streich([466, 494, 523, 554], 1.0, .008, .6, .012, 7000), .14)
leg(fx, a('F9', -.2), schlag(40, 1.6, .2), .24)
# Kamerabild: die Haende
tk2 = a('KAMERA', -.08); treff(tk2 + .55, 36, .62); legs(tk2, streich([233, 247, 311, 330], 2.9, 1.0, .3, .006, 4200), .12)
treff(a('M2', -.1), 34, .60); legs(a('M2', -.1), streich([494, 523, 932, 988], 1.5, .01, .9, .012, 6500), .13)
legs(a('T15', -.1), streich([98, 104, 147], e('T15') - a('T15') + .2, .8, .2, .004, 1800), .09)
schloss(tk, 1.15); leg(fx, tk, schlag(32, 2.6, .3), .55); leg(fx, a('KLACK', 2.25), hall(np.pad(ton(3100, .2, 26) + .6*ton(4300, .2, 30), (0, 9000)), .6, 9000, .3), .05, .2)
for o in (0, .11, .19): leg(fx, a('F11', -.25) + o, hall(np.pad(ton(3300 + 700*o*5, .16, 30), (0, 9000)), .6, 9000, .3), .035, -.4)
tq = e('F11', .02); dq = schwarz - tq; leg(fx, tq, riser(max(dq, .3)), .30); treff(tq, 34, .55); legs(tq, streich([466, 494, 523, 554, 988, 1047], max(dq, .3), .3, .01, .012, 7000), .26)
leg(fx, schwarz, schlag(32, 3.0, .7), .95); schloss(schwarz + .02, .7); glocke(schwarz + .80, .10)
# ---- Herz: ab den Schlaegen gegen die Scheibe, nach der Erkenntnis wieder
def herz(h, bis, q0, q1):
    h0 = h
    while h < bis: q = q0 + (q1 - q0)*(h - h0)/(bis - h0); [leg(fx, h + o, np.sin(2*np.pi*(52*zeit(.22) + 1.2*(1 - np.exp(-zeit(.22)*30))))*np.exp(-zeit(.22)*17), g*(.20 + .28*q)) for o, g in ((0, 1), (.19, .7))]; h += 1.0 - .40*q
herz(a('N1'), a('T10'), 0, .5); herz(a('M1'), tk2, .3, .8); herz(tk + .5, tq, .2, 1)
# ---- Musikbett
stk = kurve([[0, .9], [SZ[1][0], 1.1], [a('REIN'), .5], [a('F2'), .6], [a('T3', -.3), 1.0], [a('F4'), .75], [a('T5'), .95], [a('BON'), 1.2], [a('F5'), .9], [a('SCHLUSS'), 1.0], [a('T7'), .6], [a('T8', -.5), 1.0], [a('N1'), 1.0], [a('F7'), .6], [w('T10', 1) - .12, .7], [w('T10', 1), 1.5], [a('HAMMER'), 1.6], [a('M1'), 1.4], [a('T12'), .9], [a('F9'), .8], [a('T13'), 1.1], [tk2, 1.4], [tk2 + 2.4, 1.0], [a('M2'), 1.5], [e('M2'), 1.3], [a('T15'), .8], [e('T15'), .5], [e('T15', .15), 0], [tk, 0], [tk + .05, .6], [a('F10'), .8], [a('F11'), 1.2], [schwarz - .02, 1.7], [schwarz, 0], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(36.7, .05, 1), (55, .07, .6), (73.4, .09, .5), (77.8, .11, .28), (110, .13, .18), (116.5, .06, .12)])
luft = lambda s: filt(np.random.default_rng(s).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.35
mus = np.stack([(np.tanh(drone(s)*.8) + luft(s + 1))*stk*.060 for s in (0, 1)], 1)
def puls(von, bis, schritt, g):
    y = np.zeros(N); tp = von
    while tp < bis: i = int(tp*SR); x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900)[:N - i]; y[i:i+len(x)] += x; tp += schritt
    return y*g
mus += ((puls(SZ[1][0], a('REIN'), .5, .06) + puls(a('T3'), a('BON'), .5, .055) + puls(a('F5'), a('SCHLUSS', .5), .25, .05) + puls(a('T8', -.5), a('F7'), .5, .05) + puls(w('T10', 1), e('M1'), .23, .08) + puls(a('T13'), tk2 + 2.4, .46, .065) + puls(a('F10'), schwarz, .5, .065))*np.clip(stk, .6, 1.4))[:, None]
m = st*.92 + (mus*duck[:, None]) + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Raum %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]))   # Abstand Stimme zu allem anderen (Sprachbereich)
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
