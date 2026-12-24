"""Ton fuer "Wie jede Nacht": Stimmen, Geraeusche (alle ElevenLabs) und Musik des Nutzers. Nichts wird selbst erzeugt, nur Aufnahmen werden nachbearbeitet (Hall, Filter, Blenden, Tonhoehe).  python3 ton-taxi.py <build> <klangordner> <musikordner> -> roh.wav"""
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
# ---- Wagen von innen, Regen auf der Scheibe
fahrt = glatt(kurve([[0, .25], [a('T0', .3), .25], [a('L1', .6), .8], [a('ABBIEGEN', -.8), .8], [a('ABBIEGEN'), .6], [a('T7'), .95], [a('T9'), 1], [a('T10'), .75], [a('LEER', .8), .55], [a('LEER', 2.2), .08], [a('WIEDER'), .08], [a('WIEDER', .1), 0], [a('E0', -.2), 0], [a('E0'), .25], [D, .25]]), 300)
draus = kurve([[0, 0], [a('T2', -.15), 0], [a('T2', -.14), 1], [a('L3', -.2), 1], [a('L3', -.19), 0], [w('T10', 8) - .12, 0], [w('T10', 8) - .11, 1], [a('L11', -.2), 1], [a('L11', -.19), 0], [a('WIEDER'), 0], [a('WIEDER', .02), 1], [a('E0', -.12), 1], [a('E0', -.11), 0], [D, 0]]); draus = glatt(draus, 60)
da = kurve([[0, 1], [schwarz, 1], [schwarz + .03, 0], [D, 0]])
r = teppich('auto_innen', 1, 24.5, 1)*(fahrt*10**(-37/20))[:, None] + teppich('regen_fenster', .5, 24.5, 2)*(10**(-46/20) + draus*10**(-39/20))[:, None]; r = np.stack([filt(r[:, c], 40, 750) for c in (0, 1)], 1)*da[:, None]   # nur dumpf und leise
# ---- Geraeusche, jedes auf seiner Bewegung
schl = [0]
def schlag_(t, g):   # tiefer Schlag, jedes Mal etwas anders gestimmt
    schl[0] += 1; K_(t, 'schlag_tief', 0, 2.6 if g < .6 else 4.5, -21 + 20*np.log10(g/.5), v=(.92, 1.06, .85, 1.0, .97, 1.12, .89)[schl[0] % 7], aus=2.0)
def schreck_(t, db, v=1.): K_(t - .05, 'schreck', 0, None, db, v=v, aus=.4)
def atemf(t, k, db=-33): K_(t, 'atem_frau', *((.05, 1.15), (1.5, 2.8), (3.15, 4.05), (4.45, 5.7), (6.05, 7.5))[k], db, -.2, ein=.05, aus=.2)
K_(.0, 'autotuer_zu', .44, None, -23, -.4, ein=.02)
schlag_(w('T0', 0) - .08, .26)
K_(a('GURT', -.10), 'stoff', .1, .85, -34, -.3, aus=.2); K_(a('GURT', .40), 'gurt_klickt', .19, .5, -37, -.4, v=1.3); K_(a('GURT', .52), 'gurt_zieht', 0, None, -27, -.3, v=.95); K_(a('GURT', 1.68), 'gurt_klickt', .19, None, -18, -.2)
K_(a('L2', -.1), 'stoff', 1.0, 1.7, -35, -.3, aus=.2); atemf(w('L2', 4) - .9, 3, -36); K_(w('L3', 0) - .1, 'stoff', 1.9, 2.5, -38, -.2, aus=.2)
K_(a('FUNK', .05), 'funk_rauscht', 2.76, None, -26); K_(a('FUNK', .10), 'funk_rauscht', .15, 2.0, -35, v=1.1 if a('Z0') - a('FUNK') < .6 else 1); K_(e('Z0', .06), 'funk_rauscht', .6, 1.1, -34); K_(e('Z0', .12), 'funk_rauscht', 2.76, None, -31, v=1.15); schlag_(w('Z0', 6), .24)
K_(a('T3', -.10), 'gurt_klickt', .19, .42, -27, .05, v=.8); K_(w('T3', 1) - .2, 'funk_rauscht', 2.76, None, -31, v=.9)
schlag_(w('T3', 3) - .05, .42); schreck_(w('T3', 3), -30, .8)
K_(a('BLICK', .05), 'stoff', .1, .7, -37, aus=.2); schlag_(a('BLICK', .05), .2)
schlag_(w('T6', 4) - .06, .46); schreck_(w('T6', 4), -27)
for k in range(10): K_(a('ABBIEGEN', -.5) + k*.40, 'blinker', .33 + .352*(k % 9), .33 + .352*(k % 9) + .13, -31 - (k % 2)*2, .2, aus=.03)
K_(a('ABBIEGEN', 1.55), 'reifen_kurve', 0, None, -27, -.2, aus=.5)
schlag_(w('L8', 6) - .06, .38); schlag_(a('T8', -.06), .32)
K_(a('RUETTELN', .02), 'klinke_ruettelt', .36, 1.95, -23, -.6); K_(a('RUETTELN', 1.62), 'klinke_ruettelt', 2.06, 3.6, -27, -.6, aus=.3); schlag_(a('RUETTELN'), .38); schlag_(w('L9', 5) - .08, .40); schreck_(w('L9', 5), -24, 1.12)
schlag_(w('T9', 8) - .1, .22); atemf(a('L10', -.95), 2, -33)
schlag_(w('T10', 3) - .08, .42); K_(w('T10', 8) - .3, 'donner', .85, 5.0, -27, aus=1.2)
K_(w('T11', 5) - 1.6, 'spannung_steigt', 1.4, 5.6, -30, 0, fx, ein=.4, aus=.6); schlag_(e('T11', -.45), .52)
schlag_(a('BRUECKE', -.02), .50); K_(a('T12', -.55), 'atem_mann', .2, 1.2, -36, .2, ein=.1, aus=.4); schlag_(a('T12', -.1), .32); atemf(a('L13', -1.0), 1, -31)
tq = a('LEER', .72); K_(tq - 4.42/1.15, 'spannung_steigt', .1, 5.0, -21, 0, fx, v=1.15, ein=.5, aus=.05)   # steigt an, bis das Licht ausgeht
K_(a('LEER', .52), 'neonroehre', .66, 1.5, -31, aus=.1); schlag_(a('LEER', .72), .75); schreck_(a('LEER', 1.45), -21, .9)
TR = [(.10, .50), (2.12, 2.6), (3.92, 4.4), (6.25, 6.6), (8.36, 8.75), (6.58, 7.0)]
for k, o in enumerate((1.95, 2.75, 3.3, 3.95, 4.6, 6.4, 7.3)): K_(a('LEER') + o, 'wassertropfen', *TR[k % 6], -29, -.3, v=1 + .05*(k % 3), aus=.12)
K_(a('T13', -1.0), 'atem_mann', 5.6, 7.2, -32, .1, ein=.2, aus=.6)
K_(a('WIEDER', -.15), 'taxi_haelt', 0, None, -24, .2, ein=.2, aus=.3)
K_(a('E0', -.32), 'autotuer_zu', .44, None, -18, -.4, v=.96); schlag_(schwarz, .7)
# ---- Herzschlag (einzelne Schlaege aus der Aufnahme)
def herz(v, b, s0, s1, g0, g1):
    t, k = v, 0
    while t < b - .2: q = (t - v)/(b - v); c = (0, 2.74, 5.62)[k % 3]; g = 20*np.log10((g0 + (g1 - g0)*q)/.4) - 26; K_(t, 'herzschlag', c, c + .26, g, aus=.08); K_(t + .20, 'herzschlag', c + .30, c + .75, g - 3, aus=.15); t += s0 + (s1 - s0)*q; k += 1
herz(a('L6'), a('ABBIEGEN'), .95, .82, .14, .28); herz(a('L8'), e('T9'), .74, .60, .26, .44); herz(a('L11'), a('LEER', .5), .92, .62, .18, .46)
# ---- Musik: nur Stuecke des Nutzers, dazu ein Klavierton von ElevenLabs (eine Aufnahme, andere Tonhoehen)
def stueck(t0, t1, name, ab, db, ein=2., aus=2.):
    """Musik von t0 bis t1 ab Sekunde ab, Lautheit geglaettet und auf db (Mittel) gesetzt"""
    x = sf.read(f'{sys.argv[3]}/{name}.wav', start=int(ab*SR), frames=int((t1 - t0)*SR))[0]; assert len(x) >= int((t1 - t0)*SR) - 1, (name, ab, t1 - t0); x = np.stack([filt(x[:, c], 40, 5500) for c in (0, 1)], 1)
    h = np.sqrt(glatt((x**2).mean(1), 3000).clip(1e-9)); x *= ((h/np.median(h))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean()); n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; leg(t0, x, 1, 0, mus)
for q in [(1.0, a('FUNK', -.05), 'unten', 5, -40, 5, .2), (a('T3', .3), a('T5', -.2), 'steigt', 30, -39, 2, 1.2), (a('T5', .8), a('RUETTELN', -.05), 'doppel', 255, -38, 3, .15), (a('RUETTELN'), a('L10', -.3), 'musik', 28, -33, .05, .5),
          (a('T10', .5), a('BRUECKE', -.05), 'steigt', 72, -37, 2, .1), (a('BRUECKE'), a('L13', -.3), 'unten', 62, -33, .1, .6), (a('L13', -.1), a('LEER', .74), 'steigt', 106, -34, 1, .03), (a('LEER', 3), schwarz, 'doppel', 568, -37, 2.5, .04)]: stueck(*q)
def klavier(t, db, tempo=1., st_=1.):
    for f, o in ((330, 0), (494, .6), (392, 1.2), (370, 2.1), (247, 2.7)): x = klang('klavier_ton', 0, 3.4*f*st_/425.3, db, v=f*st_/425.3, ein=.002, aus=.9); leg(t + o*tempo, np.stack([hall(lang(x[:, c], .6), 2.0, 3800, .5) for c in (0, 1)], 1), 1, 0, mus)
klavier(a('T5', -.2), -32); klavier(a('T10', .1), -33, 1.2); klavier(a('L13', .2), -31, 1.25); klavier(a('T13', -.6), -31, 1.2); klavier(a('WIEDER', .3), -28, 1.0, .985); klavier(schwarz + 1.0, -25, .9)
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
