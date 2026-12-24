"""Ton fuer "Keine Zukunft": Stimmen, echte Geraeusche aus der gemeinsamen Sammlung (klaenge/KATALOG.json, geladen nach <build>/klang), Musik.  python3 ton-wahrsagerin.py <build> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(22)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i: Z[k]['w'][i]['a']; schwarz = e('ENDE'); ganz = e('STILL'); K18 = a('STILL', 2.5); KN = a('KNALL', .15)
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
KL = {}
def klang(n, a0=0., b0=None, tempo=1., ein=.01, aus=.05):   # Ausschnitt einer echten Aufnahme, tempo < 1 = tiefer und langsamer
    if n not in KL: KL[n] = sf.read(f'{B}/klang/{n}.wav')[0]
    x = KL[n][int(a0*SR):None if b0 is None else int(b0*SR)]
    if tempo != 1: i = np.arange(0, len(x) - 1, tempo); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    t = np.arange(len(x))/SR; d = len(x)/SR; return x*np.clip(np.minimum(t/ein, (d - t)/aus), 0, 1)[:, None]
spitz = lambda x, g=1.: x*(g/(np.abs(x).max() + 1e-9))
st2 = lambda f, x: np.stack([f(x[:, c]) for c in (0, 1)], 1)
def schlag(f=46, d=1.6, hart=.5): return spitz(klang('schlag_tief', 0, min(5.4, d*1.5*f/42), f/42, .003, d*.7), .72)
_so = [.0]
def stoff(d=.3): _so[0] = (_so[0] + .83) % 1.9; return spitz(klang('stoff', _so[0], _so[0] + d, 1, d*.4, d*.4), .75)
def atem(wer, a0, b0): return spitz(klang('atem_' + wer, a0, b0, 1, .3, .4), .8)
def streich(fs, d, auf=.1, ab=.4, zitter=.004, hell=3800):
    t = zeit(d); y = np.zeros((len(t), 2))
    for i, f in enumerate(fs):
        for s in range(2): ph = 2*np.pi*np.cumsum(f*(1 + zitter*np.sin(2*np.pi*(5 + i*.37 + s*.2)*t + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.15 for h in range(1, 9))
    g = np.clip(t/auf, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1); return np.stack([filt(y[:, c]*g, 120, hell) for c in (0, 1)], 1)/len(fs)# ---- Stimmen
st = np.zeros((N, 2)); PAN = dict(tom=.10, seherin=-.10)
for n in ('tom', 'seherin'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x))); y = hall(x, .30, 4200, .08)
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .72*np.clip(huelle/.06, 0, 1)
AUS = a('AUS', .55); UM = a('KLACK', .15); NEIN = w('S3', 9) - .34
# ---- Rummel draussen: Drehorgel-Walzer, Stimmengewirr, Riesenrad; bricht bei AUS ab
org = np.zeros((N, 2)); t0 = 0; k = 0
while t0 < AUS + 3: o = (0., 3.1, 1.4, 4.6, 2.2)[k % 5]; leg(t0, klang('rummelplatz', o, 24.6, 1, 1.5, 1.5), 1, 0, org); t0 += 24.6 - o - 1.5; k += 1
stop = AUS + .9; L = np.interp(T, [0, AUS, stop, D], [0, AUS, AUS + .42, AUS + .42]); I = L*SR   # Orgel leiert beim Stromausfall aus
org = np.stack([np.interp(I, np.arange(N), org[:, c]) for c in (0, 1)], 1)*kurve([[0, 1], [AUS + .5, 1], [stop, 0], [D, 0]])[:, None]
org *= .0165/np.sqrt((org[:int(AUS*SR)]**2).mean())
fern = kurve([[0, 1.5], [1.6, 1.1], [a('LEGT'), .8], [NEIN, .8], [NEIN + .1, .25], [a('T4'), .5], [a('T5'), .9], [UM - .1, .7], [UM, .45], [a('T8'), .9], [a('S10'), .6], [a('S12'), .4], [a('ZEIGT'), .45], [a('UHR'), .7], [a('AUS'), 1.6], [AUS, 1.9], [stop, 1.2], [D, 1.2]])
r = org*fern[:, None]
wi = np.zeros((N, 2)); leg(AUS + .2, klang('wind', 3, 22, 1, 1.5, .1), 1, 0, wi); r += wi*kurve([[0, 0], [AUS + .2, 0], [AUS + 1.8, .16], [schwarz, .22], [schwarz + .02, 0], [schwarz + 1.5, .05], [D - .5, .06], [D, 0]])[:, None]
# ---- Geraeusche
def blatt(g=1., tempo=1.): x = spitz(klang('klappuhr', 0, None, tempo, .003, .05).mean(1)); m = int(np.argmax(np.abs(x))); y = np.zeros(int(1.4*SR)); i = int(.2*SR) - m; x = x[max(0, -i):]; i = max(0, i); y[i:i+len(x)] += x; return y*g
glas = lambda f=2100, d=1.4: sum(ton(f*h, d, 5 + 2*h)*g for h, g in ((1, 1), (1.51, .5), (2.4, .3)))
leg(0, schlag(48, 2.0, .4), .42); leg(0, streich([147, 156, 220], 3.0, .4, 1.6), .050, 0, mus)
leg(w('T0', 7) - .05, spitz(klang('papier', 0, .7, 1, .01, .3)), .16, .2); leg(w('T0', 7) + .55, stoff(.25), .12, .2)
leg(w('S0', 6), stoff(.7), .13, .1); leg(a('LEGT', .1), stoff(.5), .10, -.2); leg(a('LEGT', .3), schlag(46, 1.6, .15), .22); leg(w('S1', 1), schlag(44, 1.4, .1), .16)
leg(w('S2', 5), schlag(42, 1.8, .2), .30); leg(w('S2', 5), streich([110, 117, 165], 2.8, .7, 1.4, .004, 2200), .070, 0, mus)
ris = klang('spannung_steigt', 4.9 - (NEIN - w('S3', 5)), 4.9, 1, .4, .03); leg(NEIN - len(ris)/SR, spitz(ris), .20, 0, mus); leg(NEIN - .02, schlag(38, 2.4, .8), .60); leg(NEIN - .02, spitz(klang('schreck', 0, 1.6, .9, .003, .8)), .24, 0, mus); leg(NEIN, stoff(.4), .24, -.2); leg(NEIN + .15, glas(2300, 1.2), .012)
leg(w('S4', 1), spitz(klang('papier', 1.4, 2.35, 1, .05, .3)), .15, -.1); leg(w('S4', 1), stoff(.7), .10)
leg(a('S5', -.12), schlag(46, 1.2, .5), .34); leg(a('S5', -.1), stoff(.35), .2, -.2); leg(w('T6', 5), schlag(42, 1.8, .15), .24)
leg(UM - .2, hall(lang(blatt(), .5), .8, 5200, .35), .55, -.25); leg(UM, schlag(38, 2.0, .2), .34)
leg(w('S7', 1) - .05, streich([98, 104, 147, 156], 4.2, .5, 2.0, .004, 2200), .100, 0, mus); leg(w('S7', 1) - .05, schlag(36, 2.4, .3), .40)
leg(a('S9', -.2), schlag(42, 1.6, .1), .20); leg(w('S11', 1), schlag(42, 1.8, .15), .26)
leg(a('S12', -.2), streich([110, 117, 165, 175], 3.6, .6, 1.4, .005, 2600), .085, 0, mus); leg(w('S12', 2) - .05, schlag(38, 2.0, .3), .38); leg(w('S12', 4) - .05, schlag(36, 2.4, .4), .46)
leg(a('ZEIGT', -.05), schlag(34, 2.6, .8), .60); leg(a('ZEIGT', -.05), spitz(klang('schreck', 0, 1.9, .72, .003, 1.4)), .26, 0, mus); leg(a('S13', .2), stoff(.5), .14, -.2)
leg(a('UHR'), schlag(36, 2.2, .2), .38); leg(a('UHR'), streich([233, 247], 2.0, .1, 1.0, .006, 4200), .055, 0, mus)
for o, g, tp in ((0, 1, .5), (.42, .7, .56), (.70, .7, .47), (.97, .6, .6), (1.3, .5, .52)): leg(AUS + o - .2, hall(lang(filt(blatt(1., tp), 60, 2200), .8), 1.6, 1800, .6), .42*g, .3 - .4*o)   # Schalter fallen reihenweise
leg(AUS + .1, schlag(34, 3.0, .4), .55)
for k in range(9): leg(AUS + 1.2 + k*.33 + .1*R.random(), glas(3100 + 500*R.random(), .3), .006 + .002*k)   # Kristallkugel zittert
leg(a('HAND', .2), stoff(.6), .14); leg(a('HAND', .9), schlag(44, 1.4, .1), .24)
leg(a('HAND', 1.5), stoff(.4), .12, -.2)
leg(KN - .02, schlag(34, 3.0), 1.3); leg(KN - .12, spitz(klang('stahl_einsturz', .62, 2.3, 1.12, .01, .9)), .62, .2); leg(KN, spitz(klang('schreck', 0, None, 1, .003, .6)), .26, 0, mus); leg(KN + .1, glas(2500, 1.2), .02)
kd = schwarz - KN; kp = spitz(klang('riesenrad_kippt', 10.55 - kd, 10.55, 1, .15, .04)); leg(KN, kp*np.interp(np.arange(len(kp))/SR, [0, 1.2, kd], [.9, 1.1, 1.3])[:, None], 1.25)
me = spitz(klang('menge_schreit', .7, .7 + schwarz - a('RAD', -.1), 1, .1, .05)); draussen = np.interp(np.arange(len(me))/SR + a('RAD', -.1), [a('RAD'), a('BLICK', -.05), a('BLICK'), a('NAH', -.05), a('NAH'), e('NAH'), e('NAH') + .05], [1, 1, .55, .55, 1.15, 1.15, .6]); leg(a('RAD', -.1), me*draussen[:, None], .46)
tb = a('KNALL', .2); db = schwarz - tb; t = zeit(db); leg(tb, filt(rausch(db), 28, 110)*(.15 + .85*(t/db)**1.6), .75)   # Boden bebt
ris = klang('spannung_steigt', .9, 4.9, .92, .3, .03); leg(schwarz - len(ris)/SR, spitz(ris), .34, 0, mus)
ei = spitz(klang('stahl_einsturz', .72, 8.5, 1, .004, 1.5)); leg(schwarz - .02, ei*np.interp(np.arange(len(ei))/SR, [0, .9, 2.2, 8], [1, .7, .30, .22])[:, None], 1.05)
# Stille danach: Staub rieselt, Kugel rollt aus, Uhr klappt weiter, Toms Lachen als fernes Echo
d = 2.0; t = zeit(d); leg(a('STILL', .2), filt(rausch(d), 200, 1500)*(1 - t/d)**1.2*(.6 + .4*np.sin(2*np.pi*np.cumsum(7*(1 - t/d) + 1)/SR)), .11, -.3); leg(a('STILL', 2.15), glas(1900, .6), .02, -.2)
leg(K18 - .2, hall(lang(blatt(1.2), .5), 1.2, 5200, .5), .75); leg(K18, schlag(36, 1.8, .1), .30)
q0 = a('T8', -.05); lach = sf.read(f'{B}/spur_tom.wav')[0][int(q0*SR):int((w('T8', 0) - .03)*SR)]; lach = lach*np.minimum(1, np.minimum(np.arange(len(lach))/600, np.arange(len(lach))[::-1]/600)); lach = np.concatenate([lach, lach*.7])
leg(K18 + .35, hall(lang(filt(lach, 300, 2600), 2.0), 2.4, 2600, 1.0), .55, .1)
leg(schwarz - .55, hall(lang(blatt(1.3), .2), .5, 5200, .3), .75); leg(schwarz, schlag(32, 3.2, .6), .78)
leg(ganz + .2, st2(lambda x: hall(lang(filt(x, 250, 2200), .5), 1.8, 2600, .6), klang('rummelplatz', 9, 12.2, .86, .5, 1.6)), .16)   # letzter Rest der Drehorgel
# ---- Herzschlag
def herz(v, b, s0, s1, g0, g1):
    t = v; k = 0
    while t < b - .2: q = (t - v)/(b - v); ab = s0 + (s1 - s0)*q; o = (0, 2.75, 5.5)[k % 3]; x = klang('herzschlag', o, o + min(.95, ab*1.02), 1, .008, .12); leg(t, spitz(x, .95), g0 + (g1 - g0)*q); t += ab; k += 1
herz(w('S3', 5), a('S4'), .9, .7, .16, .32); herz(w('T6', 5), a('T8', -.5), .95, .85, .16, .26); herz(a('S12'), a('UHR'), .92, .66, .18, .42); herz(a('S14', -.3), KN, .74, .60, .20, .42); herz(a('BLICK'), schwarz - .3, .42, .32, .40, .55)
for wer, t, a0, b0, g in (('mann', a('UHR', .1), 0, 2.6, .10), ('frau', a('AUS', .9), 0, 1.4, .07), ('frau', a('HAND', .3), 2.0, 3.7, .10), ('mann', a('BLICK', .05), 5.5, 6.4, .12), ('frau', a('BLICK', .8), 4.0, 4.9, .12)): leg(t, atem(wer, a0, b0), g, .15 if wer == 'mann' else -.15)
# ---- Musikbett: dunkler Klang + Spieluhr
stk = kurve([[0, .55], [a('LEGT'), .7], [a('S2'), .9], [a('T3'), 1.0], [NEIN - .05, 1.2], [NEIN + .1, .5], [a('T4'), .9], [a('T5'), .6], [a('S5'), 1.0], [a('T6'), .7], [UM - .1, .5], [a('S7'), 1.1], [a('T8'), .6], [a('S8'), .9], [a('T9'), .7], [a('S10'), .9], [a('S11'), 1.0], [a('S12'), 1.2], [a('S13'), 1.2], [a('UHR'), .9], [AUS, .6], [AUS + .2, 1.1], [a('S14'), 1.1], [schwarz - .02, 1.5], [schwarz, 0], [D, 0]])
dr = np.zeros((N, 2)); t0 = 0; k = 0
while t0 < D: o = (1.5, 4.0, 2.5, 6.0)[k % 4]; leg(t0, klang('drone_dunkel', o, 27, (1, .94)[k % 2], 3, 3), 1, 0, dr); t0 += (27 - o)/(1, .94)[k % 2] - 3; k += 1
mus += dr*(.034/np.sqrt((dr**2).mean()))*stk[:, None]
def puls(v, b, s, g):
    t = v
    while t < b: x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900); leg(t, x, g, 0, mus); t += s
puls(a('S5'), UM - .4, .5, .06); puls(a('S10'), a('S12'), .5, .06); puls(a('S12'), a('ZEIGT'), .5, .085)
def spieluhr(t, g, tempo=1.):
    for f, o in ((587, 0), (698, .5), (880, 1.0), (831, 1.5), (698, 2.25), (554, 2.75)): x = sum(ton(f*h, 1.6, 3 + 2*h)*q for h, q in ((1, 1), (2.01, .35), (4.03, .12))); leg(t + o*tempo, hall(lang(x, .6), 1.6, 5200, .4), g, .25, mus)
spieluhr(a('S1', -.2), .028); spieluhr(a('S2', -.2), .026); spieluhr(a('S8', -.3), .028); spieluhr(a('S10', -.2), .028); spieluhr(a('S13', -.2), .030, 1.1); spieluhr(a('S14', -.6), .030, 1.2)
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Zug %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
