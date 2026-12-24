"""Ton fuer "Wie jede Nacht": Stimmen + echte Geraeusche (Sammlung klaenge/KATALOG.json, ElevenLabs) + eigenes Klaviermotiv.  python3 ton-taxi.py <build> <klangordner> -> roh.wav"""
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
r = (teppich('auto_innen', 1, 24.5, 1)*(fahrt*10**(-35/20))[:, None] + teppich('regen_fenster', .5, 24.5, 2)*(10**(-41/20) + draus*10**(-37/20))[:, None])*da[:, None]
# ---- Geraeusche, jedes auf seiner Bewegung
schl = [0]
def schlag_(t, g):   # tiefer Schlag, jedes Mal etwas anders gestimmt
    schl[0] += 1; K_(t, 'schlag_tief', 0, 2.6 if g < .6 else 4.5, -21 + 20*np.log10(g/.5), v=(.92, 1.06, .85, 1.0, .97, 1.12, .89)[schl[0] % 7], aus=2.0)
def schreck_(t, db, v=1.): K_(t - .05, 'schreck', 0, None, db, v=v, aus=.4)
def atemf(t, k, db=-33): K_(t, 'atem_frau', *((.05, 1.15), (1.5, 2.8), (3.15, 4.05), (4.45, 5.7), (6.05, 7.5))[k], db, -.2, ein=.05, aus=.2)
K_(.0, 'autotuer_zu', .44, None, -17, -.4); schlag_(.04, .26)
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
K_(w('T11', 5) - 1.6, 'spannung_steigt', 1.4, 5.6, -30, 0, mus, ein=.4, aus=.6); schlag_(e('T11', -.45), .52)
schlag_(a('BRUECKE', -.02), .50); K_(a('T12', -.55), 'atem_mann', .2, 1.2, -36, .2, ein=.1, aus=.4); schlag_(a('T12', -.1), .32); atemf(a('L13', -1.0), 1, -31)
tq = a('LEER', .72); K_(tq - 4.42/1.15, 'spannung_steigt', .1, 5.0, -21, 0, mus, v=1.15, ein=.5, aus=.05)   # steigt an, bis das Licht ausgeht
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
# ---- Musikbett: dunkler Klang aus der Sammlung, langsames Klaviermotiv ("Lindenweg")
stk = kurve([[0, .8], [a('L1'), .7], [a('L2'), .6], [a('L3'), .7], [a('FUNK', -.05), .8], [a('FUNK', .1), .3], [e('Z0'), .5], [a('T3', .5), .9], [a('T4'), .8], [a('L5'), .6], [a('T6'), .9], [a('ABBIEGEN'), 1.2], [a('L8'), 1.2], [a('RUETTELN'), 1.4], [a('T9', 1.5), 1.2], [a('L10'), .4], [a('T10'), .7], [a('L11'), .8], [a('T11'), 1.0], [a('BRUECKE'), 1.3], [a('T12'), 1.2], [a('L13'), .7], [a('LEER', .7), 1.4], [a('LEER', .8), .15], [a('LEER', 3), .4], [a('T13'), .5], [a('WIEDER'), .8], [schwarz - .02, 1.4], [schwarz, 0], [D, 0]])
mus += teppich('drone_dunkel', 5, 26, 5)*(stk*10**(-35/20))[:, None]
def klavier(t, g, tempo=1., st_=1.):
    for f, o in ((330, 0), (494, .6), (392, 1.2), (370, 2.1), (247, 2.7)): x = sum(ton(f*st_*h, 2.2, 1.9 + 1.4*h)*q for h, q in ((1, 1), (2.003, .3), (3.01, .1))); leg(t + o*tempo, hall(lang(x, .6), 2.0, 3800, .5), g, .15, mus)
klavier(a('T5', -.2), .024); klavier(a('T10', .1), .022, 1.2); klavier(a('L13', .2), .030, 1.25); klavier(a('T13', -.6), .026, 1.2); klavier(a('WIEDER', .3), .040, 1.0, .985); klavier(schwarz + 1.0, .050, .9)
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Stimme %.1f dB, Musik+Wagen %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.62 + .38*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
