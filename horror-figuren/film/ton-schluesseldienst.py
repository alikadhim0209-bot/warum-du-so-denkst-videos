"""Ton fuer "Der Schluesseldienst": Stimmen + echte Geraeusche aus der Klangsammlung (klaenge/KATALOG.json, als WAV geladen mit klaenge/holen.py).
python3 ton-schluesseldienst.py <build> <klangordner> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; KO = sys.argv[2]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(29)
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
def klang(name, von=0, bis=None, tempo=1., lo=None, hi=None, ein=4, aus=60, raum=0., d=.6):
    """Ausschnitt einer Aufnahme; lauteste 50 ms haben Pegel 1. tempo < 1 = langsamer und tiefer."""
    x = sf.read(f'{KO}/{name}.wav')[0][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: i = np.arange(0, len(x) - 1, tempo); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    x = np.stack([filt(x[:, c], lo, hi) for c in (0, 1)], 1); n, m = max(1, int(ein*SR/1000)), min(len(x)//2, int(aus*SR/1000)); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-m:] *= (np.linspace(1, 0, m)**1.5)[:, None]
    x = x/np.sqrt(fftconvolve((x**2).mean(1), np.ones(2400)/2400, 'same').max() + 1e-12)
    if raum: x = np.pad(x, ((0, int(d*SR)), (0, 0))); x = np.stack([hall(x[:, c], d, 2600, raum) for c in (0, 1)], 1)
    return x
def bett(name, blende=2., lo=None, hi=None, tempo=1.):   # lange Aufnahme mit weichen Ueberblendungen ueber den ganzen Film
    x = sf.read(f'{KO}/{name}.wav')[0]
    if tempo != 1: i = np.arange(0, len(x) - 1, tempo); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    x = x[int(.3*SR):-int(.3*SR)]; n = int(blende*SR); h = np.ones(len(x)); h[:n] = np.sin(np.linspace(0, np.pi/2, n)); h[-n:] = np.cos(np.linspace(0, np.pi/2, n)); y = np.zeros((N, 2)); i = -n
    while i < N: s = max(0, -i); q = (x*h[:, None])[s:N - i]; y[i + s:i + s + len(q)] += q; i += len(x) - n
    y = np.stack([filt(y[:, c], lo, hi) for c in (0, 1)], 1); return y/np.sqrt((y**2).mean())
tief = lambda t, g, tempo=1., d=2.6: leg(t - .06, klang('schlag_tief', 0, d*tempo, tempo, aus=1200), g)
HOLZ = [(.0, .60), (1.02, 1.62), (2.02, 2.62), (3.02, 3.62), (3.99, 4.59), (4.98, 5.58), (6.98, 7.58), (7.92, 8.5), (8.86, 9.4)]; FLUR = [(1.44, 1.98), (2.08, 2.62), (2.75, 3.3), (3.41, 3.95)]
def schritt(t, i, g, pan=0, raum=.12, tempo=1.): leg(t - .05, klang('schritte_holz', *HOLZ[i % len(HOLZ)], tempo=tempo, raum=raum), g, pan)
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
r = bett('wind', 3, 80, 1400)*(.0035*trep + .011*dach)[:, None] + bett('neonroehre', 1.2, 90, 2600)*(.0028*trep*(T < a('WEG')))[:, None]
# ---- Geraeusche
for i, (k, g) in enumerate(((0.04, .05), (.46, .045))): leg(k, klang('schritte_flur', *FLUR[i], raum=.3, d=.9), g, -.3)
tief(.05, .15); tief(w('M0', 7), .07, 1.1); leg(w('S0', 1) - .05, klang('stoff', .05, .45, hi=3800, ein=50, aus=120), .016, .3)
for i, (k, d) in enumerate((('M1', -.30), ('M4', -.30), ('M10', -.42))): leg(a(k, d), klang('atem_mann', *((.15, .55), (2.9, 3.35), (8.2, 8.62))[i], ein=60, aus=120), .010, -.1)
leg(a('A3', -.42), klang('atem_frau', .15, .60, ein=40, aus=100), .018)
leg(a('S2', -.12), klang('stoff', .6, 1.0, hi=3800, ein=50, aus=120), .018, .3); leg(w('S2', 3) - .02, klang('klinke_ruettelt', .86, 1.02, 1.3, 500), .022, .4); tief(w('S2', 3), .08, 1.05)   # Finger tippt ans Klingelschild
tief(w('S4', 6), .07, 1.1); tief(w('M5', 1), .12, .95, 3.0)
leg(w('M7', 3) - .02, klang('diele_knarrt', .20, .80, 1.1, raum=.2), .018, -.3); leg(a('S8', -.1), klang('stoff', 1.1, 1.6, hi=3800, ein=50, aus=120), .018, .2)
# Werkzeug am Schloss: hoerbare Arbeit, unter der Sprache leiser
leg(a('WERK'), klang('stoff', 1.7, 2.2, hi=3800, ein=50, aus=120), .022, .2)
WERKZEUG = [('werkzeug_schloss', 0, .30), ('schluessel_dreht', .58, .84), ('werkzeug_schloss', 2.42, 2.95), ('schluessel_dreht', .82, 1.08), ('werkzeug_schloss', 7.10, 7.50), ('schluessel_dreht', 1.70, 1.90), ('werkzeug_schloss', 5.10, 5.60), ('klinke_ruettelt', .40, .60), ('werkzeug_schloss', 10.55, 11.0)]
t0, k = a('WERK', .25), 0
while t0 < a('KLICK', .20): leg(t0, klang(*WERKZEUG[k % 9], [1., 1.08, .94][k % 3], 250, aus=90, raum=.12), (.075 + .030*R.random())*(.20 + .80*(duck[int((t0 - .15)*SR):int((t0 + .3)*SR)].min() - .38)/.62), .1 + .15*R.random()); t0 += .34 + .62*R.random(); k += 1
tief(w('S9', 4), .08, 1.08); tief(w('M9', 6), .07, 1.); leg(w('M9', 6) - .02, klang('dachboden_schritte', 4.70, 5.6, raum=.3, d=1.2), .020, .1)
tief(w('M10', 5), .11, .85, 3.2)
leg(a('KLICK', .54) - .17, klang('schluessel_dreht', 1.91, 2.70, raum=.25, d=.8), .110, .1); tief(a('KLICK', .56), .06, 1.15)   # Riegel springt zurueck
leg(a('AUF', .06), klang('tuer_knarrt', .10, 1.70, ein=60, aus=250, raum=.25, d=1.), .050, .2); tief(a('AUF', .1), .10, .8, 3.2)
for k in range(6):   # der Mann geht hinein; ueber die dritte Diele steigt er
    if k != 3: schritt(a('WEG', .30) + k*.55, k, .095*(1 - .10*k), -.1, .25)
leg(a('WEG', 3.75), klang('dachboden_schritte', 9.40, 10.3, raum=.4, d=1.2), .016, .2)
for o, i in ((.10, 6), (.62, 7)): schritt(a('KNARZ') + o, i, .085)
leg(a('KNARZ', 1.10), klang('diele_knarrt', .84, 1.5, .85, raum=.15), .070); leg(a('KNARZ', .98), klang('schritte_holz', 9.78, 10.05), .035); tief(a('KNARZ', 1.25), .09, 1.)
tief(w('S13', 3), .08, 1.1)
leg(a('LICHT', .12), klang('stoff', .05, .75, .9, hi=3800, ein=50, aus=120), .034, -.3); leg(a('LICHT', .50), klang('stoff', 1.5, 2.1, hi=3800, ein=50, aus=120), .028, -.3)   # Maentel
leg(a('LICHT', .77) - .05, klang('lichtschalter', 1.46, 1.75, raum=.10), .060, -.2)
tief(a('A0', -.18), .20, 1.1); leg(a('A0', -.30), klang('schreck', .10, 1.6, aus=900), .13)
tief(w('A1', 5), .17, .85, 3.2); tief(w('A2', 4), .09, 1.05); tief(w('A2', 7), .13, .9)
# Poltern ueber der Decke: Schritte von oben, danach Stille
leg(a('POCH') + .02, klang('dachboden_schritte', 12.24, 12.90, .92, None, 1500, raum=.35, d=1.2), .11, .1); leg(a('POCH') + .60, klang('dachboden_schritte', 10.85, 11.9, .92, None, 1500, raum=.35, d=1.2), .085, .1)
tief(w('A3', 4), .19, .8, 3.4)
for k, (o, v, b, g) in enumerate(((.10, 4.26, 4.36, .7), (.30, 2.33, 2.55, .6), (.50, 4.56, 4.75, .8), (.69, 4.36, 4.54, .8), (.86, 4.26, 4.36, .9), (1.02, 4.56, 4.75, 1.))): leg(a('LUKE') + o, klang('leiter_rattert', v, b, 1 + .03*k, raum=.25, d=.8), .060*g, (-1)**k*.15)
leg(a('LUKE', 1.20) - .51, klang('leiter_hoch', 0, .9, raum=.3, d=.9), .11)   # Leiter wird hochgezogen
tief(a('M12', -.20), .17, .75, 4.); leg(a('M12', -.5), klang('atem_mann', 2.9, 3.6, .85, ein=80, aus=200, raum=.3), .018)
tief(w('M12', 9), .17, .8, 3.4)
tq = a('M13', .55); leg(zu - (4.45 - 2.9), klang('spannung_steigt', 2.9, 4.45, ein=700, aus=15), .12)   # steigt an und bricht mit der Luke ab
leg(zu - .95, klang('luke_zu', 0, 1.84, raum=.4, d=1.7), .30); tief(zu, .24, .8, 4.)   # Luke schlaegt zu
for o, (v, b), g in ((1.50, (3.12, 3.8), .050), (2.15, (6.23, 6.95), .042), (2.80, (13.7, 14.6), .034)): leg(zu + o, klang('dachboden_schritte', v, b, .95, None, 1200, raum=.4, d=1.2), g, -.2 + .15*o)   # Schritte ueber einem, nachdem das Licht aus ist
# ---- Herzschlag
SCHLAEGE = [(0., .62), (2.74, 3.4), (5.61, 6.3)]
def herz(v, b, s0, s1, g0, g1):
    t = v; i = 0
    while t < b - .3: q = (t - v)/(b - v); leg(t, klang('herzschlag', *SCHLAEGE[i % 3], tempo=1.15, hi=400, aus=120), .16*(g0 + (g1 - g0)*q)); t += s0 + (s1 - s0)*q; i += 1
herz(w('M9', 3), a('KLICK', .3), .95, .74, .14, .30); herz(a('AUF', .3), a('LICHT', .6), 1.0, .78, .18, .38); herz(w('A1', 5), a('A3', -.1), .90, .62, .18, .42); herz(a('LUKE', 1.3), zu - .5, .78, .50, .30, .50)
# ---- Musikbett: tiefer Klang, tickende Treppenhausuhr, Puls in den Frage-Antwort-Stellen
stk = kurve([[0, .8], [a('M1'), .6], [a('S2'), .8], [a('M5'), 1.0], [a('S5', -.1), .7], [a('M7'), .9], [a('S8'), .6], [a('WERK'), .8], [a('M9'), 1.0], [w('M10', 5), 1.3], [a('KLICK'), .7], [a('KLICK', .5), .25], [a('AUF', .3), 1.0], [a('WEG'), 1.0], [a('S12'), .9], [a('KNARZ', 1.1), .5], [a('S13'), 1.1], [a('LICHT', .6), 1.3], [a('A0'), .7], [a('S14'), .45], [w('A1', 5), 1.1], [a('A2'), .9], [e('A2'), 1.1], [a('S16'), .5], [a('POCH', -.1), .12], [a('POCH', 1.4), .3], [w('A3', 4), 1.2], [a('LUKE'), .8], [a('M12'), 1.1], [w('M12', 9), 1.4], [a('M13', -.1), .5], [zu - .3, 1.3], [zu, .0], [zu + .8, .35], [D - .8, .35], [D, 0]])
mus += (bett('drone_dunkel', 4) + .5*bett('drone_dunkel', 3, tempo=.667))*(stk*.022)[:, None]
uhr = bett('wanduhr', .05, 300)*.0060; uhr *= (T < a('AUF'))[:, None]; fx += uhr   # Uhr im Treppenhaus
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.60 + .40*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Raum %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.60 + .40*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
