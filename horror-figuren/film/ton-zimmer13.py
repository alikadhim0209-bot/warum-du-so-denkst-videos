"""Ton fuer "Zimmer 13": Stimmen + selbst erzeugte Geraeusche und Musik (keine fremden Aufnahmen). python3 ton-zimmer13.py <build> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(13)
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
# ---- Orte und Stimmen
flur = np.zeros(N); sz = SZ + [[D, 'ende']]
for (t0, o), (t1, _) in zip(sz, sz[1:]): flur[int(t0*SR):int(t1*SR)] = o == 'fl'
schwarz = next(t for t, o in SZ if o == 'schwarz'); fm = glatt(flur, 14); st = np.zeros((N, 2))
tele = lambda x: np.tanh(filt(x, 380, 3300, 4)*3.0)*.44
wand = lambda x: filt(x, 90, 1150, 2)*1.15 + filt(x, 1150, 3000)*.24   # Stimme durch die geschlossene Tuer, bleibt verstaendlich
def spur(n): x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; return np.pad(x, (0, N - len(x)))
x = hall(spur('adele'), .45, 4200, .11); st += np.stack([x, x], 1)
x = spur('paul'); y = hall(x, .9, 4200, .17)*fm + hall(wand(x), .5, 2200, .14)*(1 - fm)*1.12; pan = .22*(1 - fm); st += np.stack([y*(1 - pan), y*(1 + pan*.4)], 1)
x = spur('rezeption'); i = int(a('R15', -.2)*SR); y = tele(x); y[i:] = 0; st += np.stack([y*.93, y*1.03], 1); q = x.copy(); q[:i] = 0; q = q*1.12 + filt(q, 70, 230)*.7 + hall(q, .28, 3000, .10)*.12; st += np.stack([q*1.06, q*.94], 1)   # letzter Satz: echte Stimme, ganz nah
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .64*np.clip(huelle/.06, 0, 1)
# ---- Raumton
TK, TS = a('KLICK', .16), a('STILLE', .02); rs = lambda lo, hi: filt(R.standard_normal(N), lo, hi)
an = (T < schwarz)*1.; still = kurve([[0, 1], [TS, 1], [TS + .05, .25], [a('KABEL'), .3], [schwarz, .5], [D, .5]])
zimmer = (rs(50, 240)*.030 + rs(400, 1600)*.0016 + np.sin(2*np.pi*50*T)*.0035*(T < TK))*(1 - fm)*an*still; gang = (rs(60, 260)*.034 + sum(np.sin(2*np.pi*f*T)*g for f, g in ((100, .006), (200, .003))))*fm*an
r = np.stack([zimmer + gang, np.roll(zimmer, 600) + np.roll(gang, 480)], 1); fx = np.zeros((N, 2))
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
def klopf(t0, g, pan, nah):
    for i, o in enumerate((.12, .36, .60)): z = zeit(5000/SR); x = filt(R.standard_normal(5000)*np.exp(-z*75), 90, 1500 if nah else 900)*1.6 + np.sin(2*np.pi*98*z)*np.exp(-z*42); leg(fx, t0 + o, hall(np.pad(x, (0, 18000)), .7, 2600, .3), g*(1 + .12*i), pan)
# ---- Geraeusche
def glocke(d): z = zeit(d); s = (z*21) % 1; an_ = np.exp(-s*5.5); y = (np.sin(2*np.pi*1420*z) + .8*np.sin(2*np.pi*1785*z) + .35*np.sin(2*np.pi*3110*z) + .25*np.sin(2*np.pi*3920*z))*an_; return np.concatenate([y, y[-1]*0 + (np.sin(2*np.pi*1420*zeit(.5)) + .8*np.sin(2*np.pi*1785*zeit(.5)))*np.exp(-zeit(.5)*11)*.6])
leg(fx, .03, hall(np.pad(glocke(1.22), (0, 12000)), .5, 7000, .25), .115, -.15); leg(fx, 0, schlag(48, 1.5, .25), .30); leg(fx, a('A0', -.20), klack(900, .06), .42, .1); leg(fx, a('A0', -.13), klack(500, .05), .25, .1)
for i in range(int((TS - 2)/.5)):   # Wecker tickt
    t = 2 + i*.5; leg(fx, t, klack(2600, .02), (.030 if i % 2 else .040)*(1 - .75*flur[int(t*SR)]), -.45)
leg(fx, e('R0', -.15), schlag(44, 1.2, .2), .2)
leg(fx, a('R1', -.1), klack(1500, .05), .15); leg(fx, w('R1', 5), schlag(42, 1.8, .3), .32); legs(w('R1', 5), streich([147, 156, 233], 2.6, .3, 1.6), .055)
tn = a('R2', .02); leg(fx, tn, schlag(40, 2.0, .4), .42); legs(tn, streich([233, 247, 262, 311], 2.4, .05, 1.7, .007), .085)
knarz = lambda d, f=120: (lambda z: hall(filt(np.sign(np.sin(2*np.pi*np.cumsum(f*(1 + .55*np.sin(2*np.pi*.7*z + 1) + .12*np.sin(2*np.pi*3.1*z)))/SR))*np.exp(-((np.cumsum(f*(1 + .55*np.sin(2*np.pi*.7*z + 1)))/SR) % 1)*14), 300, 2600)*np.hanning(len(z)), .8, 2600, .35))(zeit(d))
leg(fx, a('SCHRANK', .1), knarz(1.7, 34), .13, .4); leg(fx, a('SCHRANK'), schlag(38, 2.0, .2), .3); legs(a('SCHRANK'), streich([110, 117, 165], 4.6, 1.2, 1.4, .004, 2200), .075)
leg(fx, w('A5', 1), atem(.7), .035, .1)
def tropf(g, t, pan=-.4): z = zeit(.13); leg(fx, t, hall(np.pad(np.sin(2*np.pi*np.cumsum(620 + 900*np.exp(-((z - .03)/.02)**2))/SR)*np.exp(-z*38), (0, 40000)), 1.7, 5200, .6), g, pan)
for t in (0, .82, 1.64, 2.46, 3.28): tropf(.13, a('BAD', .1) + t)
for t in np.arange(a('A8', .3), a('GEHEN'), 1.64): tropf(.035, t)
leg(fx, a('BAD'), schlag(36, 2.2, .2), .34); legs(a('BAD'), streich([98, 104, 147, 156], e('A6') - a('BAD') + .3, 1.3, .3, .005, 2400), .085)
klopf(a('KLOPFEN'), .62, .45, 1); leg(fx, a('KLOPFEN', .1), atem(.35, 600, 3000), .10); legs(a('KLOPFEN', .1), streich([294, 311, 330], 1.0, .02, .8, .008), .06)
leg(fx, a('R7', -.03), schlag(44, 1.2, .5), .36); leg(fx, w('R8', 3), schlag(36, 2.4, .3), .48); legs(w('R8', 3), streich([208, 220, 233, 311], 3.4, .4, 1.6, .007), .09)
leg(fx, a('KAMERA', -.1), klack(1500, .05), .18); leg(fx, a('KAMERA', -.1), tele(R.standard_normal(int(2.1*SR))*.12), .10)
leg(fx, a('P1', -.05), schlag(40, 2.0, .3), .30); legs(a('P1'), streich([87, 92, 131, 139], a('R9') - a('P1') + .5, 1.0, .5, .005, 2000), .10)
leg(fx, TK, klack(1100, .05), .62, -.5); leg(fx, TK + .05, klack(500, .06), .4, -.5); leg(fx, TK, schlag(34, 2.6, .3), .42)
leg(fx, a('A8', -.3), atem(.8), .05); leg(fx, e('A8', .02), atem(.45, 250, 1500), .05)   # ein zweiter Atem im Raum
legs(a('R10', -.2), streich([116.5, 123.5, 175], 3.4, 1.0, 1.4, .004, 2000), .07)
nv, wd = 4, 3.65
for n in range(1, 6): u = n/5; u = .5*(2*u)**(1/1.18) if u < .5 else 1 - .5*(2*(1 - u))**(1/1.18); t = a('GEHEN', -.35) + wd*u; z = int(.2*SR); leg(fx, t - .10, filt(R.standard_normal(z)*np.hanning(z), 500, 2600), .055, -.1*n); leg(fx, t, filt(R.standard_normal(5000)*np.exp(-zeit(5000/SR)*55), 70, 700), .20, -.1*n)
leg(fx, a('GEHEN', 1.9), knarz(.6, 60), .05, .3); leg(fx, a('A9', -.12), schlag(42, 1.6, .4), .40); legs(a('A9', -.1), streich([233, 247, 349], 2.0, .1, 1.4, .008), .075)
sp = a('R12', .4); legs(sp, streich([220, 233, 311, 330], a('VORHANG', .12) - sp + .25, 1.6, .08, .008, 4200), .11); leg(fx, a('VORHANG', .10), filt(R.standard_normal(int(.85*SR))*np.hanning(int(.85*SR))**.6, 500, 5200), .24, -.3)
for k in range(9): leg(fx, a('VORHANG', .15) + k*.085, ton(2300 + 160*(k % 4), .09, 45), .035, -.3)
leg(fx, a('VORHANG', .12), schlag(40, 1.8, .6), .46); leg(fx, a('A10', -.35), atem(.6), .06)
tb = w('A11', 4); legs(tb, streich([82, 87, 123, 131], 4.0, 1.4, 1.2, .004, 1700), .12); leg(fx, tb + .75, atem(.9, 220, 1300), .055, .15); leg(fx, a('R13'), schlag(34, 2.6, .3), .42)
klopf(a('KLOPFEN2'), .70, .45, 1); leg(fx, a('KLOPFEN2', .1), atem(.35, 600, 3000), .11)
leg(fx, a('R14', 3.0), knarz(.5, 90), .13); leg(fx, a('R14', 3.05), stoff(.35), .16); leg(fx, a('R14', 3.6), knarz(.35, 140), .06, .15)
for k in range(9): leg(fx, a('RUETTELN') + .02 + k*.125, hall(np.pad(klack(900 + 300*(k % 2), .05) + .5*ton(1250, .06, 60)[:int(.05*SR)], (0, 9000)), .5, 4500, .25), .34, .45)
leg(fx, a('RUETTELN'), schlag(44, 1.4, .8), .5); legs(a('RUETTELN'), streich([311, 330, 349, 466], a('STILLE') - a('RUETTELN') + .02, .3, .02, .009, 5000), .075)
leg(fx, w('P4', 6), schlag(36, 2.6, .5), .60)
leg(fx, a('STILLE', .1), filt(R.standard_normal(int(4.6*SR)), 1200, 5200)*np.minimum(1, zeit(4.6)*2)[:int(4.6*SR)], .0035)
leg(fx, a('STILLE', 1.2), stoff(.5), .08, .1); leg(fx, a('STILLE', 1.7), tele(atem(1.1, 400, 2600)*.7), .10, .15)   # es atmet im Hoerer
tk = a('KABEL'); legs(tk, streich([220, 233, 247, 311, 330], a('R15') - tk, 4.0, .02, .008, 4800), .17); leg(fx, tk + .3, knarz(1.1, 26), .05, .2); leg(fx, tk + 2.9, schlag(32, 2.8, .5), .62); leg(fx, tk + 2.75, atem(1.5, 200, 1500), .16, .1); legs(tk + 2.9, streich([932, 988, 1047], 1.2, .02, .8, .012, 6500), .09)
tq = e('R15', .0); dq = schwarz - tq; leg(fx, tq - .15, riser(dq + .15), .34); legs(tq - .1, streich([466, 494, 523, 554, 988, 1047], dq + .1, .3, .01, .012, 7000), .26); leg(fx, schwarz, schlag(32, 2.6, .8), .72)
bz = zeit(.40); bs = tele(np.sin(2*np.pi*425*bz)*np.minimum(1, np.minimum(bz*250, (.40 - bz)*250))*.5)
for k in range(6):
    if schwarz + .85 + k*.72 < D - .5: leg(fx, schwarz + .85 + k*.72, bs, .17*(1 - k*.10))   # Besetztzeichen
# ---- Herz
def herz(h0, h1, g0, g1, s0, s1):
    t = h0
    while t < h1: q = (t - h0)/(h1 - h0); z = zeit(.22); x = np.sin(2*np.pi*(52*z + 1.2*(1 - np.exp(-z*30))))*np.exp(-z*17); [leg(fx, t + o, x, g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*q
herz(a('R8'), TK - .3, .18, .34, .95, .75); herz(a('R11'), a('VORHANG'), .16, .36, .95, .65); herz(a('KLOPFEN2'), a('RUETTELN'), .2, .34, .8, .6); herz(a('STILLE', .5), tk + 2.6, .30, .55, 1.0, .62)
# ---- Musikbett
stk = kurve([[0, .5], [a('R0'), .6], [a('R1'), .8], [a('R2', -.1), .8], [a('R2'), 1.2], [a('A3'), .7], [a('R4'), 1.0], [a('BAD'), 1.2], [a('KLOPFEN', -.1), 1.1], [a('KLOPFEN'), .4], [a('R7'), .9], [a('KAMERA'), 1.3], [TK, 1.2], [TK + .1, .35], [a('R10'), .7], [a('GEHEN'), 1.1], [a('VORHANG', .1), 1.4], [a('A10', -.2), .3], [w('A11', 4), .8], [a('R13'), 1.1], [a('KLOPFEN2'), .9], [a('RUETTELN'), 1.4], [a('P4', 2.2), 1.5], [e('P4', -.02), 1.5], [e('P4', .05), 0], [a('A13'), .1], [tk, .4], [tk + 2.9, 1.5], [a('R15'), 1.2], [schwarz - .02, 1.6], [schwarz, 0], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(34.6, .05, 1), (51.9, .07, .6), (69.3, .09, .5), (73.4, .11, .28), (103.8, .13, .18), (110, .06, .12)])
luft = lambda s: filt(np.random.default_rng(s).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.35
mus = np.stack([(np.tanh(drone(s)*.8) + luft(s + 1))*stk*.052 for s in (0, 1)], 1)
def puls(von, bis, schritt, g):
    y = np.zeros(N); tp = von; z = zeit(.3); x = filt(np.sin(2*np.pi*69.3*z)*np.exp(-z*14) + .3*np.sin(2*np.pi*138.6*z)*np.exp(-z*24), 50, 900)
    while tp < bis: i = int(tp*SR); q = x[:N - i]; y[i:i+len(q)] += q; tp += schritt
    return y*g
mus += ((puls(a('R4'), a('KLOPFEN'), .5, .055) + puls(a('KAMERA'), TK, .5, .06) + puls(a('RUETTELN'), e('P4'), .25, .075))*np.clip(stk, .6, 1.4))[:, None]
spieluhr = [(0, 1047), (.42, 1245), (.84, 1568), (1.26, 1480), (2.1, 1047), (2.52, 1245), (2.94, 988)]   # kleine Spieluhr-Figur als Leitmotiv
for t0, g in ((e('A0', .1), .020), (a('A3', .2), .018), (a('A10', .1), .022)):
    for o, f in spieluhr: leg(mus, t0 + o, hall(np.pad(ton(f, .9, 5), (0, 20000)), 1.4, 6000, .4), g, .3*np.sin(o*3))
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.55 + .45*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.4*SR):] *= np.linspace(1, 0, int(.4*SR))[:, None]
m = np.tanh(m*1.5)/1.5; sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Raum %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.55 + .45*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
