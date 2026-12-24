"""Ton fuer "Die Kassette": Stimmen, echte Geraeusche (ElevenLabs, WAV in <build>/klaenge) und selbst erzeugte Musik.  python3 ton-kassette.py <build> -> roh.wav
Klaenge: gemeinsame Sammlung klaenge/KATALOG.json (mit klaenge/holen.py laden) und vier eigene aus demselben Flow, session_id:
kassette_einlegen 47N4yeIbgkKrph0AWEPR, taste_rekorder JGom2K1nfrLVZv0a7r21, schritt_schleifend UwpML4KVXE7Go17Pgt7l, schritte_leicht YliLtmOwuleXEeAdTaUr"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(29)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d; schwarz = next(t for t, o in SZ if o == 'schwarz')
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
# ---- Aufnahmen: Ausschnitt [v, b] s, Tempo/Tonhoehe, beginnt genau auf dem Anschlag, Spitze 1
KL = {}
def klang(n, v=0., b=None, tempo=1., aus=.05, an=True):
    if n not in KL: KL[n] = sf.read(f'{B}/klaenge/{n}.wav')[0].mean(1)
    x = KL[n][int(v*SR):int(b*SR) if b else None]; x = x/np.abs(x).max()
    if an: x = x[max(0, np.nonzero(np.abs(x) > .12)[0][0] - 240):]
    x = np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x); k = min(int(aus*SR), len(x)); x[-k:] *= np.linspace(1, 0, k)**1.5; x[:96] *= np.linspace(0, 1, 96); return x
reihe = {}
def naechste(n, L): reihe[n] = reihe.get(n, -1) + 1; return L[reihe[n] % len(L)]   # nie zweimal hintereinander dieselbe Aufnahme
def schlag(f=46, d=1.6, hart=.5): d = max(d, 1.6); x = klang('schlag_tief', 0, None, f/44, 1.2)[:int(d*SR)]; return x*np.clip((d - np.arange(len(x))/SR)/1.1, 0, 1)*.72
klack = lambda f=900, d=.05: klang('kassette_einlegen', .06, .30, .8 + f/3000)*.5
stoff = lambda d=.3: klang('stoff', *naechste('stoff', [(.0, .60), (1.05, 1.66), (.70, 1.02), (1.80, 2.30)]), 1., .15, False)[:int((d + .15)*SR)]*.35
def atem(d, lo=0, hi=0, wer='frau'):
    x = klang('atem_' + wer, *(naechste('af', [(.05, 1.15), (1.45, 2.7), (3.2, 4.05)]) if wer == 'frau' else naechste('am', [(.15, 2.2), (5.6, 7.9)])), 1., .3, False); x = filt(x, 220); n = min(len(x), int(d*2.2*SR)); x = x[:n]*np.minimum(1, np.arange(n)/(.12*SR)); k = int(.45*n); x[-k:] *= np.linspace(1, 0, k); return x*.5
def streich(fs, d, auf=.1, ab=.4, zitter=.004, hell=3800):
    t = zeit(d); y = np.zeros((len(t), 2))
    for i, f in enumerate(fs):
        for s in range(2): ph = 2*np.pi*np.cumsum(f*(1 + zitter*np.sin(2*np.pi*(5 + i*.37 + s*.2)*t + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.15 for h in range(1, 9))
    g = np.clip(t/auf, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1); return np.stack([filt(y[:, c]*g, 120, hell) for c in (0, 1)], 1)/len(fs)
# ---- Zeiten (gleich wie in web/film-kassette.js)
E0 = a('EIN'); LIEGT = E0 + 1.45; ZU = E0 + 2.50; DRUCK = E0 + 3.50; STOPP = a('AUS', .30); TAKT = dict(TRITT1=(.30, .36, 5), TRITT2=(.30, .50, 4), TRITT3=(.55, .90, 5))
band = kurve([[0, 0], [DRUCK, 0], [DRUCK + .05, 1], [STOPP - .02, 1], [STOPP + .03, 0], [D, 0]])
# ---- Stimmen: Oma klingt nach altem Tonband (enger Klang, Gleichlaufschwankungen, leichte Uebersteuerung)
eier = np.cumsum(.0022*np.sin(2*np.pi*.7*T) + .0012*np.sin(2*np.pi*5.3*T + 1) + .0004*glatt(R.standard_normal(N), 40)*20)/SR*1.0
def tonband(x, staerke=1.): y = np.interp(T + eier*staerke*.9, T, x); y = filt(y, 170, 4300, 3); y = y + .35*filt(y, 900, 2600); y = np.tanh(y*2.6)/2.1; return y*(1 - .10*np.clip(np.sin(2*np.pi*.43*T)*np.sin(2*np.pi*.17*T + 2), 0, 1))
st = np.zeros((N, 2)); PAN = dict(jule=-.12, tom=.12, oma=0)
for n in PAN:
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x)))
    if n == 'oma': y = hall(tonband(x), .28, 3000, .07); i = int(a('O7', -.2)*SR); y[i:] += (filt(x, None, 380)*.35)[i:]
    else:
        y = hall(x, .34, 3600, .09); i0, i1 = int(a('T4', -.2)*SR), int(e('T4', .9)*SR)
        if n == 'tom': y[i0:i1] = hall(x, 1.5, 2600, .42)[i0:i1]   # ruft ins Treppenhaus
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .60*np.clip(huelle/.06, 0, 1)
# ---- Raum: Wind ums Dach; Bandrauschen, solange das Band laeuft
da = kurve([[0, 1], [STOPP, 1], [STOPP + .15, .12], [schwarz - .01, .12], [schwarz + .01, 0], [D, 0]])
def flaeche(n, vers, lage=1.):   # lange Aufnahme ohne hoerbare Naht: Stuecke ueberblenden, jedes anders lang und versetzt
    x = sf.read(f'{B}/klaenge/{n}.wav')[0]; x = x/np.sqrt((x**2).mean()); y = np.zeros((N, 2)); z = np.random.default_rng(vers); t = 0; ue = int(3*SR)
    while t < N: l = int((15 + 6*z.random())*SR); o = int(z.random()*(len(x) - l)); c = x[o:o + l].copy(); g = np.sin(np.linspace(0, np.pi/2, ue))[:, None]; c[:ue] *= g if t else 1; c[-ue:] *= g[::-1]; m_ = min(l, N - t); y[t:t+m_] += c[:m_]; t += l - ue
    return y
WI = flaeche('wind', 5); DU = flaeche('drone_dunkel', 9)
def wind(s): return filt(WI[:, s - 1], 60, 1400)*.0085
laut = kurve([[0, 1], [a('O3', .9), 1], [a('KNARZ', 1.0), .45], [a('J4', -.5), .45], [a('J4', -.45), 1], [D, 1]])
def zisch(s): g = np.random.default_rng(s).standard_normal(N); return filt(g, 1500, 7500)*.0068*(1 + .25*np.sin(2*np.pi*.55*T)) + filt(g, 60, 240)*.004 + (.0026*np.sin(2*np.pi*50*T) + .0014*np.sin(2*np.pi*150*T))
r = np.stack([wind(1)*da + zisch(3)*band*laut, wind(2)*da + zisch(4)*band*laut], 1)
kn = np.zeros(N); [kn.__setitem__(slice(i, i + 40), R.random()*.05) for i in R.integers(int(DRUCK*SR), int(STOPP*SR) - 99, 130)]; r += (filt(kn, 700, 5000)*.6)[:, None]
dreh_ = filt(np.sign(np.sin(2*np.pi*1.53*T))*.0 + np.random.default_rng(8).standard_normal(N)*(np.sin(2*np.pi*1.53*T) > .96), 300, 1500)*.012*band; r += dreh_[:, None]
# ---- Geraeusche
def knarz(d=1.1, f0=95, f1=60, g=1.):   # echte Diele; lang = ganze Aufnahme, tiefer und langsamer
    x = klang('diele_knarrt', 0, None, .62 + f1/170, .3) if d > .6 else klang('diele_knarrt', *naechste('kn', [(.24, .56), (.88, 1.24), (.26, .42), (1.0, 1.24)]), .75 + f1/300, .08)
    return hall(lang(x, .4), .7, 2600, .18)*g*.9
def taste(tief_=1.): return klang('taste_rekorder', 0, .5, tief_, .2)*1.1
plast = lambda g=1.: klang('kassette_einlegen', 0, .45, .9 + .25*R.random(), .2)*g*.8
SCHWER = [(1.24, 1.80), (3.60, 4.16), (4.82, 5.38), (12.10, 12.62), (13.25, 13.90)]
def tritt(art):   # 1 = leicht und schnell (Turnschuh), 2 = schwerer Schuh, 3 = tiefer Auftritt, dann schleift der andere Fuss nach, 4 = Tom auf den Dielen
    if art == 1: x = klang('schritte_leicht', *naechste('l', [(.38, .80), (.90, 1.36)]), 1.05 + .10*R.random(), .12)*.8
    elif art == 2: x = klang('schritte_treppe', *naechste('s', SCHWER), .92 + .06*R.random(), .15)*1.15; x = x + .5*filt(x, None, 160)
    elif art == 4: x = klang('schritte_holz', *naechste('h', [(1.0, 1.5), (1.98, 2.5), (2.98, 3.5), (3.95, 4.5), (4.95, 5.4)]), 1., .15)
    else:
        x = klang('schritte_treppe', *naechste('t', SCHWER[::-1]), .66 + .05*R.random(), .2)*1.3; x = x + .8*filt(x, None, 130); sch = filt(klang('schritt_schleifend', .62, 1.72, 1.25 + .2*R.random(), .25, False), 200, 3200)*.42; y = np.zeros(int(1.35*SR)); y[:min(len(x), len(y))] += x[:len(y)]; k = int(.30*SR); sch = sch[:len(y) - k]; y[k:k+len(sch)] += sch; x = y
    return hall(lang(x, .5), .9, 2400, .28)
auf_band = lambda x: np.tanh(filt(x, 60, 3800, 3)*1.8)/1.6
leg(0, schlag(44, 2.2, .3), .40); leg(0, streich([147, 156, 220], 3.4, .6, 1.8), .050, 0, mus); leg(.0, knarz(.8, 70, 45), .10, -.5)
for k, d in (('J0', -.12), ('T0', -.25), ('J2', -.35), ('J3', -.55), ('J4', -.5), ('T7', -.4), ('J7', -.2)): leg(max(0, a(k, d)), atem(.42, wer='frau' if k[0] == 'J' else 'mann'), .060)
leg(w('J0', 2) - .1, plast(), .14, -.2); leg(w('T0', 1), schlag(46, 1.4, .15), .24); leg(a('T2', -.15), stoff(.3), .10, .2); leg(a('J1', -.25), stoff(.4), .10, -.2)
leg(E0 + .02, stoff(.5), .16, -.1); leg(E0 + .05, plast(.8), 0.54); leg(E0 + .36, taste(1.3), 0.36); leg(E0 + 1.28, plast(.9), 0.50); leg(LIEGT + .08, taste(1.2), 0.54); leg(LIEGT + .09, plast(.6), 0.40)
leg(ZU - .02, taste(1.0), 0.83); leg(ZU, plast(), 0.54); leg(DRUCK - .02, taste(.75), .62); leg(DRUCK + .02, schlag(50, 1.2, .2), .26)
hoch = zeit(.45); leg(DRUCK + .03, auf_band(np.sin(2*np.pi*np.cumsum(60 + 260*(1 - np.exp(-hoch*9)))/SR)*np.exp(-hoch*5) + filt(rausch(.45)*np.exp(-hoch*4), 500, 4000)*.5), .10)   # Band laeuft an
leg(w('O0', 5) - .05, schlag(40, 2.2, .25), .42); leg(w('O0', 5), streich([110, 117, 165], 3.4, .6, 1.6, .004, 2300), .080, 0, mus); leg(w('O0', 8) - .04, schlag(38, 1.8, .3), .34)
leg(a('O1', -.08), schlag(42, 1.8, .2), .30); leg(w('O2', 0) - .05, schlag(38, 2.3, .5), .46); leg(w('O2', 0), streich([233, 247, 349], 2.2, .02, 1.6, .006, 4200), .055, 0, mus)
leg(w('O3', 4) - .05, schlag(36, 2.3, .4), .44); leg(w('O3', 4), streich([98, 104, 147], 3.0, .5, 1.4, .004, 2000), .085, 0, mus)
leg(a('KNARZ', .02), knarz(.95, 88, 38), .62, .35); leg(a('KNARZ', .05), schlag(40, 2.0, .3), .42); leg(a('KNARZ', .05), streich([311, 330, 466], 1.6, .02, 1.3, .006, 4600), .060, 0, mus); leg(a('KNARZ', .86), klack(1500), .22, .2)
leg(a('KNARZ', .75), stoff(.4), .20, .2)
for k in range(5): leg(a('KNARZ', 1.02) + k*.40, tritt(4), .20, .1); leg(a('KNARZ', 1.12) + k*.40, knarz(.16, 80, 50), .07 + .03*(k % 2), .1)
leg(a('SUCH', .1), hall(lang(ton(1650, .05, 40)*.7, 1.2), 1.6, 3000, .8), .07, .3); leg(a('SUCH', .9), hall(lang(ton(1500, .05, 40)*.7, 1.2), 1.6, 3000, .8), .06, -.1)   # Tropfen/Hall unten
leg(a('T5', -.05), atem(.6, wer='mann'), .08, .1)
leg(w('O4', 1) - .05, schlag(36, 2.4, .5), .42); leg(a('O4', .1), streich([466, 494, 523], 2.4, 1.0, 1.0, .010, 5200), .070, 0, mus); leg(e('O4', .1), knarz(.7, 46, 28), .30, -.35)
leg(w('O5', 11) - .05, schlag(38, 2.0, .3), .36); leg(w('O5', 16) - .1, tritt(3), .26, -.4); leg(w('O5', 19) - .1, stoff(.5), .16, .2); leg(w('O5', 20) - .05, schlag(42, 1.6, .2), .26)
leg(a('O6', -.05), schlag(42, 1.8, .15), .22)
for key, art, g in (('TRITT1', 1, 1.05), ('TRITT2', 2, .56), ('TRITT3', 3, .66)):
    o, s, n = TAKT[key]
    for k in range(n):
        leg(a(key, o) + k*s, auf_band(tritt(art)), g*(.9 + .2*R.random())); leg(a(key, o + .05) + k*s, auf_band(knarz(.30 if art < 3 else .55, 85, 45)), .10 if art < 3 else .24)
leg(a('TRITT3', .5), schlag(34, 3.0, .4), .50); leg(a('TRITT3', 1.4), streich([117, 124, 175, 185], a('J7') - a('TRITT3') - 1.2, 2.6, .8, .005, 2600), .110, 0, mus)
leg(w('T7', 5) - .05, schlag(38, 2.0, .3), .36); leg(w('O7', 3) - .05, schlag(34, 2.8, .7), .50); leg(w('O7', 3), streich([233, 247, 262, 349], w('O7', 9) - w('O7', 3) + .4, .5, .5, .010, 5000), .060, 0, mus)
leg(w('O7', 5) - .05, schlag(34, 2.6, .5), .42)
leg(STOPP - .01, taste(.6), .95); leg(STOPP + .02, hall(lang(klack(500, .1), 1.0), 1.4, 2600, .6), .30)
# danach fast Stille: ein echter Schritt im Raum, Atem direkt hinter ihnen
leg(a('AUS', .92), tritt(3), .50, -.1); leg(a('AUS', .98), knarz(.95, 52, 26), .52, -.15); leg(a('AUS', 1.55), filt(atem(1.15, wer='mann'), None, 1800), .60, .1)
tq = a('AUS', 1.0); dq = schwarz - tq; leg(tq, streich([466, 494, 523, 554, 988, 1047], dq, dq*.85, .01, .012, 7000), .20, 0, mus); sp = klang('spannung_steigt', 0, None, 1., .02, False); sp = sp[:np.abs(sp).argmax() + 1][-int(dq*SR):]; leg(schwarz - len(sp)/SR, sp*np.linspace(0, 1, len(sp))**1.5, .30)
leg(schwarz - .02, hall(lang(filt(klang('schreck', 0, None, .9, .4), None, 5000), 1.2), 1.8, 2400, .3), .42); leg(schwarz, schlag(34, 3.0, .6), .78); leg(schwarz + 1.55, tritt(3), .20, .35); leg(schwarz + 2.45, tritt(3), .26, 0)
# ---- Herzschlag
HZ = [klang('herzschlag', 0, .27, 1., .06), klang('herzschlag', .28, .60, 1., .1)]
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .2: q = (t - v)/(b - v); [leg(t + o, HZ[o > 0], g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*q
herz(a('J2'), a('T3', .4), .95, .85, .15, .24); herz(a('KNARZ', .8), a('J4'), .92, .68, .20, .36); herz(a('J7', -1.2), STOPP, .86, .56, .24, .50); herz(STOPP + .4, schwarz - .1, .62, .46, .34, .56)
# ---- Musikbett: tiefer Klang und Omas Wiegenlied als verstimmte Spieluhr
stk = kurve([[0, .8], [a('T0'), .7], [a('J1'), .8], [E0, .9], [DRUCK - .1, 1.0], [DRUCK, .25], [w('O0', 5), .5], [a('T2'), .7], [a('J2'), .95], [a('T3'), .8], [a('O2'), 1.0], [a('J3'), .6], [a('KNARZ'), 1.2], [a('SUCH'), 1.2], [a('T5'), .8], [a('O4'), .4], [w('O4', 1), 1.3], [a('J4'), .9], [a('O5'), .7], [e('O5'), 1.1], [a('O6'), .8], [a('TRITT1'), .35], [a('T6'), .3], [a('TRITT3'), .5], [a('TRITT3', 1.5), 1.2], [a('J7'), 1.3], [w('O7', 3), 1.45], [STOPP - .02, 1.5], [STOPP + .02, 0], [tq, 0], [schwarz - .02, 1.4], [schwarz, 0], [D, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(36.7, .05, 1), (55, .07, .6), (73.4, .09, .5), (77.8, .11, .28), (110, .13, .20), (116.5, .06, .13), (174.6, .10, .07)])
mus += np.stack([(np.tanh(drone(s)*.8) + filt(np.random.default_rng(s + 9).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.3)*stk*.036 for s in (0, 1)], 1) + filt(DU.T, None, 500).T*stk[:, None]*.010
def puls(v, b, s, g):
    t = v
    while t < b: x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900); leg(t, x, g, 0, mus); t += s
puls(a('J2'), a('T3'), .5, .06); puls(a('KNARZ', .9), a('O4', -.1), .5, .075); puls(a('J7'), a('O7', -.4), .25, .070)
lied = [(440, 0), (523.3, .5), (493.9, 1.0), (440, 1.5), (392, 2.0), (349.2, 2.75), (329.6, 3.25)]
def spieluhr(t, g, tempo=1., stimmung=1.):
    for f, o in lied: x = sum(ton(f*stimmung*h, 1.6, 3 + 2*h)*q for h, q in ((1, 1), (2.01, .35), (4.03, .12))); leg(t + o*tempo, hall(lang(x, .6), 1.6, 5200, .4), g, .25, mus)
spieluhr(a('J1', -.4), .034); spieluhr(a('O3', -.3), .028); spieluhr(a('O5', .1), .030, 1.15, .985); spieluhr(a('T6', .0), .024); spieluhr(a('O7', -.5), .036, 1.2, .955)
for o, f in ((.95, 440), (1.6, 523.3), (2.25, 466)): leg(schwarz + o, hall(lang(ton(f*.955, 1.6, 2.4), .4), 1.8, 4200, .5), .055)
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Zug %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
