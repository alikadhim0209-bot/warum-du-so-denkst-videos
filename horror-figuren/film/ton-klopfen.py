"""Ton fuer "Sein Klopfen": Stimmen, Geraeusche und Musik nur aus vorhandenen Aufnahmen, nichts wird neu erzeugt (nur Hall, Filter, Blenden, Tonhoehe). Das Klopfzeichen liegt genau auf der Beruehrung der Knoechel.
python3 ton-klopfen.py <build> [klangordner mit WAV, sonst Umgebungsvariable KLANG] -> roh.wav"""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.argv += [os.environ.get('KLANG', '')]*(3 - len(sys.argv)); sys.argv += [sys.argv[2]]
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(13)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i: Z[k]['w'][i].get('roh', [Z[k]['w'][i]['a']])[0]; schwarz = next(t for t, o in SZ if o == 'schwarz')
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
# ---- Stimmen. Milo: vier Muender = dieselbe Stimme aus vier Richtungen, seine leise Warnung nah und trocken
st = np.zeros((N, 2)); lade = lambda n: (lambda x: np.pad(x, (0, N - len(x))))(sf.read(f'{B}/spur_{n}.wav')[0][:N])
x = hall(lade('erz'), .14, 3800, .06); st += np.stack([x, x], 1)
x = lade('milo'); mm = int((e('M0') + .8)*SR); vier = x.copy(); vier[mm:] = 0; leis = x.copy(); leis[:mm] = 0
dumpf = filt(vier, 140, 5200)
for d, pan, g in ((0, 0, .80), (.021, -.85, .34), (.034, .85, .34), (.052, -.25, .26)): y = np.roll(dumpf, int(d*SR))*g; y = hall(y, 1.1, 3000, .16); st += np.stack([y*np.sqrt((1 - pan)/2), y*np.sqrt((1 + pan)/2)], 1)*1.414
y = hall(filt(leis, 120, 7000), .3, 3500, .08)*1.35; st += np.stack([y, y], 1)
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .60*np.clip(huelle/.06, 0, 1)
# ---- Klangsammlung: Ausschnitt [von, bis], Tempo v (tiefer/hoeher), lauteste 50 ms auf db
KL = {}
def klang(n, von=0, bis=None, db=-24, v=1., ein=.004, aus=.06):
    if n not in KL: KL[n] = sf.read(f'{sys.argv[2]}/{n}.wav')[0]
    x = KL[n][int(von*SR):None if bis is None else int(bis*SR)]
    if v != 1: q = np.arange(0, len(x) - 1, v); x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    k = int(.05*SR); m = np.sqrt(max(np.convolve((x**2).mean(1), np.ones(k)/k, 'same').max(), 1e-12)); x = x*(10**(db/20)/m); a_, b_ = int(ein*SR), int(aus*SR); x[:a_] *= np.linspace(0, 1, a_)[:, None]; x[-b_:] *= np.linspace(1, 0, b_)[:, None]; return x
def K_(t, n, von=0, bis=None, db=-24, pan=0, ziel=None, **o):
    x = klang(n, von, bis, db, **o); leg(t, x*np.array([np.sqrt((1 - pan)/2), np.sqrt((1 + pan)/2)])*1.414, 1, 0, ziel)
def teppich(n, von, bis, saat):   # lange Aufnahme mit weichen Uebergaengen an wechselnden Stellen, damit keine Schleife hoerbar ist
    x = KL.setdefault(n, sf.read(f'{sys.argv[2]}/{n}.wav')[0]); g = np.random.default_rng(saat); y = np.zeros((N + 30*SR, 2)); t = 0; u = 2*SR
    while t < N: l = int(g.uniform(9, 15)*SR); s0 = int(g.uniform(von, bis - l/SR)*SR); q = x[s0:s0+l].copy(); q[:u] *= np.sin(np.linspace(0, np.pi/2, u))[:, None]; q[-u:] *= np.cos(np.linspace(0, np.pi/2, u))[:, None]; y[t:t+l] += q; t += l - u
    y = y[:N]; return y/np.sqrt((y**2).mean())
W = lambda k, wort, d=0: next(q.get('roh', [q['a']])[0] for q in Z[k]['w'] if q['t'].strip('.,!?') == wort) + d
TPACK, TSCHL, TLOS, TAUS = a('E1', .28), W('E1', 'bricht', -.25), a('SCHLEUD', 2.25), a('E3', .55); ENDE = e('HAND', .05); RHY = (0, .27, .80); K1, K1b, K2 = a('KLOPF1', .20), a('KLOPF1', 1.52), a('KLOPF2', .35)
# ---- Fahrt: Motor nur bis zum Aussetzen, danach leiser Nachtwind; Regen dumpf auf dem Dach
fahrt = glatt(kurve([[0, .3], [.8, .8], [TSCHL, .85], [TSCHL + .4, 1], [TLOS, .9], [a('E2'), .55], [a('E3'), .6], [TAUS, .5], [TAUS + .35, 0], [D, 0]]), 200); nacht = kurve([[0, .25], [TAUS, .25], [a('STILLE', 1.0), .8], [a('KLOPF1', -.3), .8], [a('KLOPF1'), .5], [a('E12'), .6], [a('NACHT'), .12], [ENDE, .12], [ENDE + .05, 0], [D, 0]])
r = teppich('auto_innen', 1, 24.5, 1)*(fahrt*10**(-35/20))[:, None] + teppich('regen_fenster', .5, 24.5, 2)*(nacht*10**(-45/20))[:, None] + teppich('friedhof_1', 1, 29, 3)*(nacht*(T > TAUS)*10**(-44/20))[:, None]; r = np.stack([filt(r[:, c], 40, 800) for c in (0, 1)], 1)
schl = [0]
def schlag_(t, g):
    schl[0] += 1; K_(t, 'schlag_tief', 0, 2.6 if g < .6 else 4.5, -21 + 20*np.log10(g/.5), v=(.92, 1.06, .85, 1.0, .97, 1.12, .89)[schl[0] % 7], aus=2.0)
def schreck_(t, db, v=1.): K_(t - .05, 'schreck', 0, None, db, v=v, aus=.4)
def atem(t, k, db=-34, v=1.12): K_(t, 'atem_mann', *((.35, 2.0), (2.0, 3.6), (5.7, 7.3), (7.3, 9.0))[k], db, 0, v=v, ein=.1, aus=.4)
# ---- Das Klopfzeichen: eine Glasaufnahme, erster Schlag daraus. kurz, kurz, LANG (lauter, mit Nachhall). Der Anschlag der Aufnahme liegt genau auf t
gk = sf.read(f'{sys.argv[2]}/glas_klopfen.wav')[0].mean(1); hk = np.abs(gk); ANS = [int(np.argmax(hk > .25*hk.max()))]
_l = [i for i in range(ANS[0] + int(.12*SR), len(hk) - 10) if hk[i] > .5*hk.max()]; SCHN = (_l[0] - ANS[0])/SR if _l else .25; print('Glasaufnahme: Anschlag bei %.3f, naechster nach %.3f s' % (ANS[0]/SR, SCHN))
def klopf(t, db, pan=0, v=1., lang_=False, dumpf_=6500, saal=.25):
    d = min(.5, SCHN - .012); x = gk[max(0, ANS[0] - int(.004*SR)):ANS[0] + int(d*SR)].copy(); x[-int(.03*SR):] *= np.linspace(1, 0, int(.03*SR)); q = np.arange(0, len(x) - 1, v); x = np.interp(q, np.arange(len(x)), x)
    k = klang('klopfen', 1.17, 1.5, -20, v=v*.9, ein=.001, aus=.1).mean(1); y = np.zeros(int(1.9*SR)); y[:len(x)] += x/np.abs(x).max(); y[:len(k)] += .8*k/np.abs(k).max()   # Glas plus Knoechel
    y = filt(y, 70, dumpf_); y = hall(y, 1.5 if lang_ else .5, 2600, saal*(2.2 if lang_ else 1)); y = y/np.abs(y).max()*10**(db/20); leg(t - .004, y, 1, pan)
def zeichen(t, db, wer, **o):
    for i, q in enumerate(RHY):
        for j, (pan, v, g) in enumerate(wer): klopf(t + q, db + g + (3.5 if i == 2 else 0), pan, v*(.94 if i == 2 else 1), i == 2, **o)
VIER = ((-.8, 1.0, 0), (.8, .93, -1), (.15, .88, -4), (-.3, 1.07, -3))
zeichen(K1, -12, VIER); zeichen(K1b, -9.5, VIER); schlag_(K1 + .80, .42); schlag_(K1b + .80, .62)
zeichen(a('E8', .15), -27, VIER, dumpf_=2500); zeichen(a('E8', 2.5), -29, VIER, dumpf_=2500)
for q in (-.55, -.28): klopf(a('E10', q), -17, -.4)
zeichen(W('E6', 'geklopft', .60), -25, ((.15, .8, 0),), dumpf_=1800, saal=.4)   # Milo klopft damals an die Zimmertuer
zeichen(W('E6', 'Zweimal', .05), -30, ((0, .8, 0),), dumpf_=1500, saal=.6)   # Erinnerung: fern und dumpf
zeichen(K2, -8, ((.55, 1.0, 0),), saal=.3)   # ganz nah
# ---- Einstieg: die Hand kriecht
K_(.05, 'stoff', .1, 2.3, -34, .4, v=.8, ein=.2, aus=.4); schlag_(.0, .30); atem(1.0, 0, -36)
K_(2.55, 'klinke_1', 0, None, -31, .5); schlag_(W('E0', 'nicht', -.05), .40); K_(4.75, 'klinke_ruettelt', .36, 1.4, -31, .5, aus=.2)
K_(TPACK - .05, 'stoff', 1.0, 1.7, -24, .3, aus=.2); schlag_(TPACK, .55); K_(TPACK + .1, 'klinke_ruettelt', 2.06, 2.7, -29, .5, aus=.2); atem(TPACK + .3, 1, -33, 1.25)
# ---- Schleudern, Leitplanke, Sturz vom Dach
K_(TSCHL - .35, 'mama_reifen', 2.2, 4.6, -19, -.1, ein=.15, aus=.5); K_(TSCHL + .28, 'mama_blech', 1.0, 2.4, -20, -.7, ein=.01, aus=.4); K_(TSCHL + .55, 'kratzen_1', .9, 2.3, -28, -.7, v=.6, aus=.4)
tf = W('E1', 'etwas', .15); K_(tf - .3, 'kratzen_1', 1.4, 2.6, -25, .1, v=.75, ein=.1, aus=.2); K_(tf + .95, 'koerper_faellt_1', .08, None, -17, .3, v=.82); schlag_(tf + 1.0, .60); K_(a('SCHLEUD', -.05), 'mama_reifen', 2.6, 4.7, -22, .2, v=.93, ein=.1, aus=.6); schreck_(a('SCHLEUD', .05), -25); atem(a('SCHLEUD', .3), 0, -28, 1.3); atem(a('SCHLEUD', 1.7), 2, -32, 1.2)
schlag_(W('E2', 'verschwunden', -.05), .36); schlag_(W('E2', 'Abgeschlossen', -.05), .44); K_(W('E2', 'Abgeschlossen', .02), 'autotuer_1' if 0 else 'klinke_1', 0, None, -26, 0, v=.8); schlag_(W('E2', 'innen', -.05), .50)
# ---- Motor stirbt
K_(TAUS - 1.0, 'motor_start_1', 4.2, 5.95, -26, 0, v=.8, ein=.3, aus=.4); schlag_(TAUS + .25, .50); atem(a('STILLE', .5), 3, -34)
schlag_(a('E4', -.22), .55); schreck_(a('E4', -.15), -27, .85); schlag_(a('E4', 1.55), .45); schlag_(a('E4', 3.35), .38)
for k, (q, pan) in enumerate(((-.07, -.45), (.22, .30), (.49, -.45), (.64, .30))): K_(a('E5') + q - .02, f'schritt_kies_{k + 1}', .05, .5, -32 + (k % 2), pan, v=.72, aus=.15)   # genau auf den sichtbaren Fuessen
schlag_(a('E4', 4.52), .30); schlag_(a('E4', 5.42), .30); schlag_(W('M0', 'Milo', -.10), .40); schlag_(W('E7', 'Eine', -.12), .40)
for q in (0, .26, .52, .74): schlag_(W('E11', 'wissen', -.28) + q, .20)   # Koepfe drehen sich in vier Rucken
for q, pan in ((0, .8), (.10, -.8), (.20, .1), (.30, -.2), (.42, .7)): K_(W('E5', 'legen', .33) + q, 'klopfen', .6, .95, -27, pan, v=.6, aus=.12)
schreck_(W('E5', 'legen', .2), -25, .9); K_(a('KLOPF1', -.2) - 2.1, 'spannung_steigt', 2.2, 4.4, -31, 0, fx, ein=.6, aus=.08)
schlag_(a('M0', -.1), .60); K_(a('M0', -1.5), 'fluestern_1', 2.8, 4.6, -36, .6, ein=.5, aus=.5); schlag_(W('M0', 'Ich', -.08), .5); schreck_(a('E7', -.28), -29, .8)
# ---- Milo
for k in range(4): K_(a('E8', .3) + k*.52, 'koerper_faellt_2', .15, .6, -27 + k, .1, v=.75 + .06*k, aus=.2)
K_(a('E8', .5), 'kratzen_1', 4.0, 5.6, -36, .1, v=.55, ein=.3, aus=.5); schlag_(W('E8', 'Faust', -.1), .5); K_(W('E9', 'packt', -.05), 'stoff', 1.0, 1.7, -27, 0, aus=.2); schlag_(W('E9', 'packt', .02), .55); schlag_(W('E9', 'Genau', -.12), .5); atem(a('M1', -1.0), 2, -34, .9)
schlag_(W('E10', 'drehen'), .45); tw = W('E10', 'Und', -.02); K_(tw, 'station4_schlurfen', 9.0, 11.6, -26, -.3, ein=.1, aus=.8); K_(tw + .1, 'koerper_faellt_1', .08, None, -23, -.2, v=.8); K_(tw + 1.0, 'schritt_kies_2', .05, 1.0, -30, -.5, v=.8)
K_(tw - .1, 'kratzen_1', 2.2, 3.4, -30, -.2, v=.7, aus=.3); atem(a('LEER', .3), 3, -34)
atem(W('E11', 'Ein', -.9), 1, -34); schlag_(W('E11', 'Aber', -.1), .45); schlag_(a('WAHL', -.05), .42); K_(a('WAHL', 2.05), 'lichtschalter_2', 0, None, -30); schlag_(a('WAHL', 2.08), .34)
schlag_(a('E13', -.05), .22); schlag_(a('E14', -.33), .66); schreck_(a('E14', -.33), -24, .78); schlag_(ENDE, .75)
# ---- Herzschlag (einzelne Schlaege aus der Aufnahme)
def herz(v, b, s0, s1, g0, g1):
    t, k = v, 0
    while t < b - .2: q = (t - v)/(b - v); c = (0, 2.74, 5.62)[k % 3]; g = 20*np.log10((g0 + (g1 - g0)*q)/.4) - 26; K_(t, 'herzschlag', c, c + .26, g, aus=.08); K_(t + .20, 'herzschlag', c + .30, c + .75, g - 3, aus=.15); t += s0 + (s1 - s0)*q; k += 1
herz(a('E4'), a('KLOPF1'), .92, .66, .14, .36); herz(a('E7'), a('E9'), .80, .70, .18, .30); herz(a('E11', 3), a('WAHL', 2.0), .85, .58, .16, .46); herz(a('E12'), a('NACHT', .1), 1.0, 1.15, .30, .12)
# ---- Musik: nur Stuecke des Nutzers
def stueck(t0, t1, name, ab, db, ein=2., aus=2.):
    """Musik von t0 bis t1 ab Sekunde ab, Lautheit geglaettet und auf db (Mittel) gesetzt"""
    x = sf.read(f'{sys.argv[3]}/{name}.wav', start=int(ab*SR), frames=int((t1 - t0)*SR))[0]; assert len(x) >= int((t1 - t0)*SR) - 1, (name, ab, t1 - t0); x = np.stack([filt(x[:, c], 40, 5500) for c in (0, 1)], 1)
    h = np.sqrt(glatt((x**2).mean(1), 3000).clip(1e-9)); x *= ((h/np.median(h))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean()); n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; leg(t0, x, 1, 0, mus)
for q in [(.6, TPACK, 'm_unten', 5, -39, 2.5, .15), (TPACK, a('E2', -.3), 'm_steigt', 100, -34, .1, .7), (a('E2', .2), TAUS + .2, 'm_doppel', 255, -38, 2, .1), (a('E4', -.25), a('KLOPF1', -.1), 'm_unten', 62, -34, .2, .06),
          (a('E6', -.2), a('M0', -.3), 'm_doppel', 290, -37, 2.5, .3), (a('M0', -.25), a('E9', -.3), 'm_steigt', 72, -36, .1, .4), (a('M1', 1.2), a('LEER', .8), 'm_unten', 90, -34, 1, 1.0), (a('E11'), a('WAHL', 2.05), 'm_steigt', 104, -36, 2.5, .05)]: stueck(*q)
def klavier(t, db, tempo=1., st_=1.):
    for f, o in ((330, 0), (494, .6), (392, 1.2), (370, 2.1), (247, 2.7)): x = klang('klavier_ton', 0, 3.4*f*st_/425.3, db, v=f*st_/425.3, ein=.002, aus=.9); leg(t + o*tempo, np.stack([hall(lang(x[:, c], .6), 2.0, 3800, .5) for c in (0, 1)], 1), 1, 0, mus)
klavier(W('E2', 'Dein', -.1), -31); klavier(W('E6', 'geklopft', .3), -30, 1.1); klavier(a('E9', .4), -30, 1.1); klavier(a('E11', .2), -31, 1.2); klavier(ENDE + .5, -25, .75)
# ---- Mischung: je Satz Musik+Raum 22 dB und Geraeusche 13 dB unter die Stimme, Anfang ruhig eingeblendet
q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1 = sb(st*.95); SATZ = [(k, z) for k, z in Z.items() if z.get('w')]; stueck_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
def senke(x, ziel, tief):
    s2 = sb(x); g = np.ones(N)
    for k, z in SATZ: f = min(0, q(stueck_(s1, z)) - q(stueck_(s2, z)) - ziel); g = np.minimum(g, np.interp(T, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, 10**(max(f, -tief)/20), 10**(max(f, -tief)/20), 1]))
    x *= g[:, None]
grund = mus*(.55 + .45*duck[:, None]) + r*(.6 + .4*duck[:, None]); fx *= (.55 + .45*duck[:, None]); an = int(2.5*SR); grund[:an] *= np.linspace(0, 1, an)[:, None]; laut = np.mean([q(stueck_(s1, z)) for _, z in SATZ]); hg = 10*np.log10(glatt(sb(grund)**2, 400).clip(1e-12)); grund *= glatt(10**(np.minimum(0, laut - 17 - hg)/20), 150)[:, None]   # auch in Pausen nie naeher als rund 15 dB
senke(grund, 23, 16); senke(fx, 13, 8)
m = st*.95 + grund + fx; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT')
frei = np.ones(N, bool)
for k, z in SATZ: frei[max(0, int((z['a'] - .1)*SR)):int((z['b'] + .3)*SR)] = False
s2, s3 = sb(grund), sb(fx); laut = np.mean([q(stueck_(s1, z)) for _, z in SATZ]); B1 = SR//2; pa = [q(s2[i:i+B1]) for i in range(0, N - B1, B1) if frei[i:i+B1].all()]
print('Musik+Raum unter Stimme, je Satz:', ' '.join(f'{k}:{q(stueck_(s1, z)) - q(stueck_(s2, z)):.0f}' for k, z in SATZ)); print('Geraeusche unter Stimme:', ' '.join(f'{k}:{q(stueck_(s1, z)) - q(stueck_(s3, z)):.0f}' for k, z in SATZ)); print('Pausen: Musik+Raum mindestens %.0f dB unter der Stimme' % (laut - max(pa)))
