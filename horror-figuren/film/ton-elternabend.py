"""Ton fuer "Elternabend": Stimmen, echte Geraeusche aus der gemeinsamen Sammlung (klaenge/KATALOG.json) und eigene Musik.  python3 ton-elternabend.py <build> <klangordner> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B, KO = sys.argv[1], sys.argv[2]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(11)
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
# ---- Echte Aufnahmen: Ausschnitt ab von..bis (s), Tempo/Tonhoehe v, Spitze 1
AUF = {}; ZAE = {}
def K(name, von=0, bis=None, v=1., lo=None, hi=None, ein=.003, aus=.05):
    if name not in AUF: AUF[name] = sf.read(f'{KO}/{name}.wav')[0].mean(1)
    x = AUF[name]; x = x[int(von*SR):int(bis*SR) if bis else None]; x = np.interp(np.arange(0, len(x) - 1, v), np.arange(len(x)), x); x = filt(x, lo, hi); n, m = max(1, int(ein*SR)), max(1, int(min(aus, len(x)/SR/2)*SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m)**1.5
    return x/np.abs(x).max()
def dran(name, liste): ZAE[name] = ZAE.get(name, -1) + 1; return liste[ZAE[name] % len(liste)]   # reihum: nie zweimal hintereinander dieselbe Stelle
def schlag(f=46, d=1.6, hart=.5): x = K('schlag_tief', .04, None, np.clip(f/42, .8, 1.35), None, 900 + 5000*hart, aus=.6)[:int((d + .6)*SR)]; x[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR)); return x*.62
def stoff(d=.3): o = dran('stoff', (.05, 1.20, 1.85, .75)); return K('stoff', o, o + d, ein=.08, aus=.15)
def atem(d, wer='mann'): o = dict(mann=(.75, 2.4), frau=(.10, 1.55))[wer]; o = dran('atem' + wer, o); return K('atem_' + wer, o, o + d + .35, ein=.10, aus=.3)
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

def flaeche(name, von, bis, ueb=1.0):   # lange Flaeche ohne hoerbare Naht (gleich laute Ueberblendung)
    x = K(name, von, bis, ein=.001, aus=.001); n, u = len(x), int(ueb*SR); f = np.ones(n); f[:u] = np.sqrt(np.linspace(0, 1, u)); f[-u:] = np.sqrt(np.linspace(1, 0, u)); y = np.zeros(N + n); [y.__setitem__(slice(i, i + n), y[i:i + n] + x*f) for i in range(0, N, n - u)]; return y[:N]/np.sqrt((y[:N]**2).mean())
brumm = flaeche('neonroehre', 3.2, 7.3); luft = lambda s: filt(np.random.default_rng(s).standard_normal(N), 90, 700)
r = np.stack([brumm*.0036*(klasse + 1.7*flur + 1.3*an) + luft(s)*(.0045 + .004*flur + .004*tuer) for s in (1, 2)], 1)*da[:, None]
stille = kurve([[0, .55], [a('L1'), .6], [a('M3'), .8], [a('L4'), .9], [a('STILLE', .1), 1.1], [a('STILLE', .7), 2.6], [a('L5', .5), 1.6], [a('AUFSTEHEN'), 1.0], [a('L6', -.5), 2.0], [a('FLUR', -.1), 1.8], [a('FLUR'), 0], [D, 0]])
def tick(k): o = 1.04 + (k % 12)*1.0; x = K('wanduhr', o - .06, o + .30, ein=.02, aus=.15); return hall(x, .3, 5000, .1)
for k, t in enumerate(np.arange(.5, a('FLUR') - .1, 1.0)): leg(t, tick(k), .055*stille[int(t*SR)], .0, r)
# ---- Geraeusche
def klopf(): o = dran('klopf', (.0, .62, 1.26)); return hall(lang(K('klopfen', o, o + .34), .3), .4, 3000, .12)
def schritt(ort='holz'):   # Einzelschritte aus der Aufnahme
    o = dran(ort, dict(holz=(1.06, 2.04, 3.04, 4.00, 5.02, 7.00, 7.94, 8.88), flur=(1.46, 2.10, 2.78, 3.44, 4.12, 4.80, 5.52, 6.90, 7.54, 8.22, 8.92, 9.64, 10.38))[ort]); return K('schritte_' + ort, o, o + .52, aus=.2)
def klinke_(): return hall(lang(K('klinke_ruettelt', .88, 1.17, lo=90, aus=.08), .3), .5, 4000, .15)
def ruettel(): o = dran('ruettel', (1.36, 2.08, 1.72, 2.64, 1.18, 3.02)); return K('klinke_ruettelt', o, o + .19, lo=90, aus=.05)
def knarz(d): return hall(K('tuer_knarrt', 1.55, 1.55 + d*1.0, 1., 150, ein=.2, aus=.4), 1.0, 2600, .2)
def ruecken(d): return K('stuhl_ruecken', .10, .92, .82/d, ein=.02)
def papier(d=.4): return K('papier', 0, .62, dran('papier', (.95, 1.12, .86)), 300, ein=.02, aus=.2)
def faust(): o = dran('faust', (.33, .72, 1.08, 1.48, 1.83, 2.23, 2.63)); return hall(lang(K('faust_tuer', o, o + .33, aus=.12), .3), .7, 1800, .12)
def knall(v=1.): return lang(K('tuer_knallt', .50, None, v), 1.2)
leg(0, schlag(48, 2.0, .3), .40); leg(0, streich([147, 156, 220], 3.0, .5, 1.6), .05, 0, mus)
for o in (0, .24, .48): leg(a('KLOPF', .08) + o, klopf(), .55, .25)
for q in (178, 196, 211, 226, 243): leg(q/24, schritt(), .15, .3)   # genau auf den Fussaufsaetzen im Bild
leg(a('M1', -.2), schlag(46, 1.2, .1), .16)
leg(a('SETZEN', .02), ruecken(.32), .22, .2); leg(a('SETZEN', .5), stoff(.35), .22, .2); leg(a('SETZEN', .55), schlag(60, .5, .3), .10)
leg(a('BILD', .0), papier(.5), .10); leg(w('L2', 5) - .15, papier(.6), .10)
leg(w('M3', 0) - .35, schlag(42, 1.8, .15), .24); leg(a('M4', -.35), schlag(42, 1.8, .15), .27); leg(w('M5', 0) - .1, schlag(40, 1.8, .15), .27)
leg(a('NOTIZ', .20), K('stift_schreibt', .38, 1.25), .16, -.1)
leg(a('STILLE', .1), schlag(36, 2.6, .1), .42); leg(a('STILLE', .1), streich([622, 659], 3.6, 1.4, 1.2, .006, 5200), .030, 0, mus)
leg(w('L5', 2) - .1, schlag(38, 2.0, .1), .30); leg(w('M6', 5) - .05, schlag(44, 1.4, .3), .28)
leg(a('AUFSTEHEN', .02), ruecken(.42), .55, .2); leg(a('AUFSTEHEN', .12), schlag(48, 1.1, .9), .46); leg(a('M7', -.06), schlag(38, 2.0, .7), .52); leg(a('M7', -.05), streich([233, 247, 262, 349], 1.5, .05, .9, .012, 5200), .085, 0, mus)
leg(a('L6', -.75), atem(.5, 'frau'), .07, -.2); leg(w('L6', 7) - .15, schlag(36, 2.4, .1), .34)
for k, q in enumerate((1415, 1426, 1436, 1446, 1456, 1468, 1479, 1491, 1505)): leg(q/24, schritt('flur'), .30, .1*(1 if k % 2 else -1))
leg(a('FLUR', .3), K('neonroehre', .45, 1.5), .045); leg(a('FLUR', 2.35), schlag(40, 2.0, .1), .28)
leg(a('KLINKE', .50), klinke_(), .34, .1); leg(a('KLINKE', 1.1), knarz(1.2), .30, .1); leg(a('KLINKE', 1.05), schlag(36, 2.6, .1), .40)
for q in (1560, 1570, 1580, 1589, 1599): leg(q/24, schritt(), .20)
leg(a('M8', -.35), atem(.45), .05); leg(w('M8', 1) - .05, streich([98, 104, 147], 2.6, .9, 1.0, .004, 2200), .05, 0, mus)
leg(a('ZU', .22), knall(), .72); leg(a('ZU', .22), schlag(34, 2.6, .8), .66); leg(a('ZU', .36), klinke_(), .24, .1); leg(a('ZU', .20), K('schreck'), .26)
leg(a('ZU', .55), schritt(), .16); letzte = 0
for t in np.arange(a('M9', -.02), e('M9', .05), .0005):   # Faustschlaege genau dann, wenn die Faust die Tuer trifft (sin(15 t) = 0)
    if abs(np.sin(t*15)) < .01 and t - letzte > .15: letzte = t; leg(t, faust(), .40, .2)
for t in np.arange(a('M9', -.1), e('M9'), .30): leg(t, ruettel(), .15, -.1)
leg(a('L7', -.5), schlag(34, 2.8, .1), .40)
for i, k in enumerate((0, 4, 8)): leg(w('L7', k) - .12, schlag(40 - 3*i, 2.2, .3), .34 + .06*i); leg(w('L7', k) - .10, streich([[147, 156], [156, 165], [165, 175, 247]][i], 2.4, .3, 1.4, .005, 3000), .042 + .012*i, 0, mus)
leg(w('L7', 12) - .02 if len(Z['L7']['w']) > 12 else e('L7', -.4), schlag(32, 3.0, .4), .46)
leg(a('ZEICHNUNG'), papier(.3), .06); leg(a('ZEICHNUNG', 1.3), streich([311, 330, 466], 2.2, .4, 1.4, .006, 4600), .060, 0, mus)
leg(a('M10', -.4), atem(.5), .06); leg(a('L8', -.2), schlag(38, 2.4, .1), .34); leg(a('VATER', .1), streich([98, 147, 156, 311], 2.9, .9, .7, .004, 3000), .15, 0, mus); leg(a('VATER', .75), schlag(34, 2.8, .4), .60)
for q in (2144, 2154): leg(q/24, filt(schritt('flur'), None, 900), .22)
# Licht an: Schalter, Starter, Roehren
leg(licht - .02, K('lichtschalter', 0, .4, lo=120), .50, .1); leg(licht, schlag(36, 2.8, .8), .66); leg(licht, K('schreck', v=.92), .28)
leg(licht + .02, K('neonroehre', .45, 3.0, aus=.8), .10, .2)
for o in (.75, 1.15): leg(a('LICHT') + o, schritt(), .13)
leg(a('K1', -.3), schlag(40, 2.2, .1), .30); tq = w('K1', 4) - .2; dq = schwarz - tq; leg(tq, K('spannung_steigt', max(0, 4.55 - dq), 4.55, ein=.3, aus=.01), .30)
leg(schwarz, knall(.88), .62); leg(schwarz, schlag(32, 3.2, .6), .78); leg(schwarz + .1, klinke_(), .3)
# ---- Herzschlag
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .2: q = (t - v)/(b - v); [leg(t + o, K('herzschlag', h, h + .26, aus=.1), g*(g0 + (g1 - g0)*q)*.8) for o, g, h in ((0, 1, dran('lub', (.0, 2.74, 5.62))), (.24, .8, dran('dub', (.30, 3.06, 5.92))))]; t += s0 + (s1 - s0)*q
herz(a('L4'), a('AUFSTEHEN'), .95, .70, .14, .34); herz(a('L7', -.4), licht, .90, .56, .22, .52); herz(a('K1', -.4), schwarz - .2, .74, .52, .26, .44)
# ---- Musikbett: tiefer Klang, Puls, verstimmtes Kinderlied auf der Spieluhr (selbst erfunden)
stk = kurve([[0, .9], [a('L0'), .55], [a('L1'), .6], [a('L2'), .5], [a('M3'), .8], [a('L3'), .7], [a('M4'), .9], [a('L4'), .8], [a('M5'), 1.0], [a('STILLE', .2), .25], [a('L5'), .6], [a('M6'), 1.0], [a('M7'), 1.4], [e('M7'), .4], [a('L6'), .5], [a('FLUR'), 1.1], [a('KLINKE'), 1.2], [a('KLINKE', 1.1), .8], [a('M8'), .8], [a('ZU', .2), 1.2], [a('L7', -.4), .7], [e('L7'), 1.2], [a('M10'), .9], [a('L8'), 1.0], [a('VATER', 1.5), 1.3], [licht - .5, 1.4], [licht - .02, .2], [licht + 1, .5], [a('K0'), .5], [a('K1'), .8], [schwarz - .02, 1.4], [schwarz, 0], [D, 0]])
mus += np.stack([(flaeche('drone_dunkel', 1.5, 28, 4.)*.85 + np.roll(flaeche('drone_dunkel', 3.0, 26, 4.), s*SR*7)*.5)*stk*.026 for s in (0, 1)], 1)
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
