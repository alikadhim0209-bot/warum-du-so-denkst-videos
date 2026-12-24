"""Ton fuer "Der Schluesseldienst": Stimmen + vollstaendig selbst erzeugte Geraeusche und Musik.  python3 ton-schluesseldienst.py <build> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(29)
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
zu = a('M13', 2.02)   # Luke schlaegt zu (wie TZU im Film)
# ---- Stimmen
st = np.zeros((N, 2)); PAN = dict(mann=-.10, schlosser=.10, anna=0)
for n in ('mann', 'schlosser', 'anna'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x)))
    y = hall(x, .55, 3800, .13)   # Treppenhaus
    if n == 'schlosser': i = int(a('S12', -.1)*SR); x[i:int(e('S13', .1)*SR)] *= 1.25; y[i:] = hall(x, .28, 3600, .08)[i:]   # in der Wohnung trockener
    if n == 'anna': y = hall(x, .28, 3800, .08)
    if n == 'mann': i = int(a('M12', -.2)*SR); y[i:] = (hall(x, 1.1, 2600, .22) + filt(x, None, 420)*.35)[i:]   # vom Dachboden herab
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .62*np.clip(huelle/.06, 0, 1)
# ---- Raum: Treppenhaus-Brummen, Wind; in der dunklen Wohnung leiser und dumpfer, am Ende Dachboden
trep = kurve([[0, 1], [a('WEG'), 1], [a('S12'), .45], [a('LICHT'), .30], [a('M12', -.3), .30], [schwarz, .5], [schwarz + .02, 0], [D, 0]])
dach = kurve([[0, 0], [a('LUKE'), 0], [a('LUKE', .6), .7], [a('M12'), 1], [schwarz - .05, 1], [schwarz, 0], [D, 0]])
def raum(s):
    g = np.random.default_rng(s).standard_normal; wind = .6 + .4*np.sin(2*np.pi*.09*T + s)*np.sin(2*np.pi*.037*T + 2*s)
    return filt(g(N), 60, 220)*trep*.030 + (np.sin(2*np.pi*100*T) + .5*np.sin(2*np.pi*200*T + s))*trep*.0022 + filt(g(N), 300, 900)*wind*(.004*trep + .012*dach)
r = np.stack([raum(1), raum(2)], 1)
# ---- Geraeusche
def metall(f=2100, g=1.): d = .16; return g*(filt(rausch(d)*np.exp(-zeit(d)*95), 1500, 9000)*.9 + ton(f, d, 46)*.35 + ton(f*1.63, d, 60)*.2 + ton(330, d, 50)*.25)
def kratz(d): t = zeit(d); return filt(rausch(d)*(.35 + .65*np.abs(np.sin(2*np.pi*7*t)))*np.hanning(len(t))**.5, 1800, 7000)
def riegel(g=1.):   # Schloss springt auf: zwei schwere Klacks
    y = np.zeros(int(.8*SR))
    for o, q in ((.0, .7), (.13, 1.)): x = metall(1250, q) + ton(150, .16, 30)*.7*q + filt(rausch(.16)*np.exp(-zeit(.16)*50), 120, 1600)*.8*q; i = int(o*SR); y[i:i+len(x)] += x
    return y*g
def schritt(holz=False, g=1.): d = .20; t = zeit(d); return g*(filt(rausch(d)*np.exp(-t*(34 if holz else 48)), 70, 700 if holz else 1500)*.9 + np.sin(2*np.pi*(88 if holz else 120)*t)*np.exp(-t*30)*(.7 if holz else .3))
def knarz(d=.8, f0=150, f1=260):   # Holz: viele kleine Rucke mit wandernder Tonhoehe
    y = np.zeros(int((d + .3)*SR)); t = 0.
    while t < d:
        q = t/d; f = f0 + (f1 - f0)*np.sin(np.pi*q); k = .035; x = (np.sin(2*np.pi*f*3.1*zeit(k)) + .6*np.sin(2*np.pi*f*5.3*zeit(k)) + .5*filt(rausch(k), 300, 3000))*np.exp(-zeit(k)*120)*np.sin(np.pi*min(1, q*1.05))**.5; i = int(t*SR); y[i:i+len(x)] += x*(.7 + .5*R.random()); t += 1/f*(1.6 + .8*R.random())
    return filt(y, 150, 3600)
def tuerauf(d=1.45): t = zeit(d); return knarz(d, 90, 170)*.7 + lang(filt(rausch(d)*np.sin(np.pi*t/d)**2, 120, 700)*.25, .3)[:int((d + .3)*SR)]
leg(0, schlag(46, 2.0, .5), .46); leg(0, streich([139, 147, 208], 3.0, .5, 1.5), .050, 0, mus)
for k, g in ((0, .22), (.42, .20)): leg(k, hall(lang(schritt(), .5), .9, 2500, .5), g, -.3)
leg(w('M0', 7) - .06, schlag(44, 1.5, .2), .26); leg(w('S0', 1) - .05, stoff(.3), .12, .3)
for k, d in (('M1', -.22), ('M4', -.22), ('M6', -.3), ('M10', -.4), ('S13', -.0), ('S16', -.4), ('A3', -.1)): leg(a(k, d), atem(.42), .040)
leg(a('S2', -.12), stoff(.28), .16, .3); leg(w('S2', 3), metall(2600, .5), .14, .4); leg(w('S2', 3) - .04, schlag(44, 1.6, .2), .28)   # Finger tippt ans Klingelschild
leg(w('M4', 3) - .05, schlag(42, 1.3, .1), .20); leg(w('S4', 6) - .1, schlag(44, 1.6, .2), .26)
leg(w('M5', 1) - .06, schlag(40, 2.0, .4), .36); leg(w('M5', 1) - .02, streich([233, 247], 2.0, .02, 1.6), .050, 0, mus)
for k in ('M6', 'M7', 'M8'): leg(a(k, -.08), ton(73.4, .9, 4), .13, 0, mus)
leg(w('M7', 3) - .02, hall(lang(knarz(.35, 140, 200), .3), .8, 2500, .3), .05, -.3); leg(a('S8', -.1), stoff(.35), .14, .2)
# Werkzeug am Schloss: es wird gearbeitet (Klacken, Schaben), kein Ablauf ablesbar
leg(a('WERK'), stoff(.3), .20, .2); leg(a('WERK', .25), metall(1700, .6), .30, .2); leg(a('WERK', 1.10), metall(2300, .9), .40, .1)
t0 = a('WERK', 1.4)
while t0 < a('KLICK', .25):
    reden = duck[min(N - 1, int(t0*SR))]; leg(t0, metall(1700 + 1100*R.random(), .5 + .4*R.random()), .26*(.3 + .7*reden), .1 + .2*R.random())
    if R.random() > .45: leg(t0 + .07, kratz(.16 + .2*R.random()), .12*(.3 + .7*reden), .2)
    t0 += .30 + .65*R.random()
leg(w('S9', 4) - .04, schlag(44, 1.8, .2), .28); leg(w('M9', 5) - .06, schlag(40, 1.8, .2), .28); leg(w('M9', 6) - .02, hall(lang(knarz(.5, 110, 170), .5), 1.4, 1800, .5), .055, .1)
leg(w('M10', 5) - .06, schlag(38, 2.4, .5), .42); leg(w('M10', 5), streich([220, 233, 330], 2.2, .02, 1.8, .006, 4200), .070, 0, mus)
leg(a('KLICK', .27), kratz(.28), .10, .1); leg(a('KLICK', .54), hall(lang(riegel(), .6), 1.0, 4200, .45), .42, .1); leg(a('KLICK', .54), schlag(44, 1.8, .3), .28)
leg(a('AUF', .10), hall(lang(tuerauf(), .5), 1.2, 3000, .35), .20, .2); leg(a('AUF', 0), schlag(38, 2.6, .1), .38); leg(a('AUF', .1), streich([98, 104, 147], 3.4, 1.0, 1.4, .004, 2000), .085, 0, mus)
for k in range(6):   # der Mann geht hinein; ueber die dritte Diele steigt er
    if k != 3: leg(a('WEG', .30) + k*.55, hall(lang(schritt(True), .3), .5, 1800, .25), .30*(1 - .11*k), -.1)
leg(a('WEG', 3.75), hall(lang(knarz(.45, 100, 150), .5), 1.2, 1500, .5), .05, .2)
for o in (.10, .62): leg(a('KNARZ') + o, hall(lang(schritt(True), .3), .5, 1800, .25), .32)
leg(a('KNARZ', 1.14), hall(lang(knarz(.85, 150, 290), .5), .7, 3400, .3), .20); leg(a('KNARZ', 1.14), schlag(42, 2.0, .2), .34); leg(a('KNARZ', 1.2), streich([311, 330], 2.2, .1, 1.6, .006, 4200), .055, 0, mus)
leg(w('S12', 1) + .5, schlag(44, 1.6, .1), .16); leg(w('S13', 3) - .05, schlag(42, 1.8, .15), .30)
for o in (.12, .50): leg(a('LICHT') + o, stoff(.34), .22, -.3)   # Maentel
leg(a('LICHT', .77), metall(1500, .9), .36, -.2); leg(a('LICHT', .78), hall(lang(ton(180, .12, 40), .3), .4, 3000, .3), .25, -.2); leg(a('LICHT', .80), (np.sin(2*np.pi*100*zeit(.5)) + .4*np.sin(2*np.pi*300*zeit(.5)))*np.exp(-zeit(.5)*6), .035)
leg(a('A0', -.20), schlag(48, 1.8, .9), .55); leg(a('A0', -.18), streich([466, 494, 698, 740], 1.1, .01, .8, .010, 6500), .13, 0, mus); leg(a('A0', -.12), atem(.3, 700, 4200), .13)
leg(w('A1', 5) - .06, schlag(36, 2.6, .5), .50); leg(w('A1', 5) - .02, streich([311, 330, 466], 2.8, .02, 2.2, .006, 4600), .075, 0, mus)
leg(w('S15', 4) - .05, schlag(42, 1.5, .2), .26); leg(w('A2', 4) - .05, schlag(40, 1.8, .2), .28); leg(w('A2', 7) - .05, schlag(38, 2.2, .3), .36)
# Poltern ueber der Decke: Schritte und Knarren von oben, danach Stille
for o, g in ((.05, 1.), (.62, .8)): leg(a('POCH') + o, hall(lang(filt(rausch(.3)*np.exp(-zeit(.3)*24), 45, 420)*1.3 + np.sin(2*np.pi*62*zeit(.3))*np.exp(-zeit(.3)*15), .7), .9, 900, .5), .52*g, .1)
leg(a('POCH', .16), hall(lang(knarz(.55, 100, 170), .6), 1.0, 1900, .5), .22, .1); leg(a('POCH', .72), hall(lang(knarz(.75, 90, 150), .6), 1.0, 1700, .5), .20, .1); leg(a('POCH', .05), schlag(36, 2.4, .2), .34)
leg(w('A3', 4) - .05, schlag(36, 2.6, .6), .52); leg(w('A3', 4) - .02, streich([466, 494, 523, 554], 2.4, .02, 1.6, .010, 6000), .10, 0, mus)
for k in range(9): leg(a('LUKE', .10) + k*.115, metall(700 + 60*k, .8) + schritt(True, .5)[:int(.16*SR)], .20 - .008*k, (-1)**k*.15)   # Leiter wird hochgezogen
leg(a('LUKE', .08), filt(rausch(1.15)*np.hanning(int(1.15*SR)), 150, 1600), .11); leg(a('LUKE', 1.20), hall(lang(filt(rausch(.2)*np.exp(-zeit(.2)*30), 60, 1500), .6), .8, 1600, .4), .40)
leg(a('M12', -.25), schlag(34, 3.0, .3), .52); leg(a('M12', -.25), streich([98, 104, 147, 156], 5.5, .8, 1.5, .004, 2000), .11, 0, mus); leg(a('M12', -.2), atem(.5, 400, 2400), .08)
leg(w('M12', 7) - .05, schlag(36, 2.2, .2), .34); leg(w('M12', 9) - .10, schlag(34, 2.6, .5), .46); leg(w('M12', 9) - .05, streich([233, 247, 349, 370], 2.6, .3, 1.2, .010, 5200), .10, 0, mus)
tq = a('M13', 1.0); dq = zu - tq; leg(tq, streich([466, 494, 523, 554, 988, 1047], dq, dq*.8, .01, .012, 7000), .17, 0, mus); leg(tq + .2, filt(rausch(dq - .2), 250, 4500)*(zeit(dq - .2)/(dq - .2))**3, .20); leg(zu - .50, knarz(.42, 170, 330), .16, -.3)
leg(zu, hall(lang(filt(rausch(.3)*np.exp(-zeit(.3)*22), 50, 1900)*1.4 + np.sin(2*np.pi*70*zeit(.3))*np.exp(-zeit(.3)*14), 1.6), 1.7, 2400, .5), .66); leg(zu, schlag(34, 3.2, .6), .75); leg(zu + .34, metall(1100, .9), .20, .1)   # Luke schlaegt zu, Haken faellt ein
for o, g in ((1.55, .30), (2.10, .24), (2.65, .18)): leg(zu + o, hall(lang(filt(rausch(.3)*np.exp(-zeit(.3)*24), 45, 380)*1.3 + np.sin(2*np.pi*60*zeit(.3))*np.exp(-zeit(.3)*15), .7), 1.0, 800, .5), g, -.2 + .2*o)   # Schritte ueber einem, nachdem das Licht aus ist
leg(zu + 2.7, hall(lang(knarz(.7, 90, 150), .6), 1.2, 1500, .5), .10, .3)
# ---- Herzschlag
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .2: q = (t - v)/(b - v); [leg(t + o, np.sin(2*np.pi*(52*zeit(.22) + 1.2*(1 - np.exp(-zeit(.22)*30))))*np.exp(-zeit(.22)*17), g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*q
herz(w('M9', 3), a('KLICK', .3), .95, .74, .14, .30); herz(a('AUF', .3), a('LICHT', .6), 1.0, .78, .18, .38); herz(w('A1', 5), a('A3', -.1), .90, .62, .18, .42); herz(a('LUKE', 1.3), zu - .5, .78, .50, .30, .50)
# ---- Musikbett: tiefer Klang, tickende Treppenhausuhr, Puls in den Frage-Antwort-Stellen
stk = kurve([[0, .8], [a('M1'), .6], [a('S2'), .8], [a('M5'), 1.0], [a('S5', -.1), .7], [a('M7'), .9], [a('S8'), .6], [a('WERK'), .8], [a('M9'), 1.0], [w('M10', 5), 1.3], [a('KLICK'), .7], [a('KLICK', .5), .25], [a('AUF', .3), 1.0], [a('WEG'), 1.0], [a('S12'), .9], [a('KNARZ', 1.1), .5], [a('S13'), 1.1], [a('LICHT', .6), 1.3], [a('A0'), .7], [a('S14'), .45], [w('A1', 5), 1.1], [a('A2'), .9], [e('A2'), 1.1], [a('S16'), .5], [a('POCH', -.1), .12], [a('POCH', 1.4), .3], [w('A3', 4), 1.2], [a('LUKE'), .8], [a('M12'), 1.1], [w('M12', 9), 1.4], [a('M13', -.1), .5], [zu - .3, 1.3], [zu, .0], [zu + .8, .35], [D - .8, .35], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(34.6, .05, 1), (51.9, .07, .6), (69.3, .09, .5), (73.4, .11, .28), (103.8, .13, .20), (110, .06, .13), (164.8, .10, .07)])
mus += np.stack([(np.tanh(drone(s)*.8) + filt(np.random.default_rng(s + 9).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.3)*stk*.052 for s in (0, 1)], 1)
def puls(v, b, s, g):
    t = v
    while t < b: x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900); leg(t, x, g, 0, mus); t += s
puls(a('S5'), a('S8', -.2), .5, .075); puls(a('M9'), w('M10', 5), .5, .075); puls(a('S15'), a('A2', -.2), .375, .080); puls(w('M12', 7), a('M13', -.3), .375, .085)
t0, k = .5, 0
while t0 < a('AUF'): leg(t0, hall(ton(2900 if k % 2 else 2500, .05, 110) + klack(2500, .05)*.3, .4, 4000, .3), .018 if t0 < a('WERK') else .012, .45); t0 += .5; k += 1   # Uhr
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.60 + .40*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Raum %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.60 + .40*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
