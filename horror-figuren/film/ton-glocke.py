"""Ton fuer "Grab zwoelf": Stimmen, Geraeusche und Musik nur aus vorhandenen Aufnahmen, nichts wird neu erzeugt (nur Hall, Filter, Blenden, Tonhoehe).
Glocke, Spaten, Deckel und Wischen liegen genau auf der sichtbaren Beruehrung (Zeiten wie in web/film-glocke.js).
python3 ton-glocke.py <build> [klangordner mit WAV, sonst Umgebungsvariable KLANG] -> roh.wav"""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.argv += [os.environ.get('KLANG', '')]*(3 - len(sys.argv)); sys.argv += [sys.argv[2]]
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(12)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d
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
# ---- Stimmen: Anton draussen, Uwe im kleinen Pfoertnerhaus, die Stimme erst tief unten im Rohr, am Ende ganz nah
st = np.zeros((N, 2)); lade = lambda n: (lambda x: np.pad(x, (0, N - len(x))))(sf.read(f'{B}/spur_{n}.wav')[0][:N]); beide = lambda x: np.stack([x, x], 1)
st += beide(hall(lade('anton'), .35, 3000, .05)); st += beide(hall(lade('uwe'), .22, 4200, .10))
s = lade('stimme'); nah = int((a('S2') - .3)*SR); r_, n_ = s.copy(), s.copy(); r_[nah:] = 0; n_[:nah] = 0
r_ = filt(r_, 170, 2900); y = r_.copy()
for d, g in ((.0052, .55), (.0104, .32), (.0156, .18), (.067, .22), (.134, .10)): q = int(d*SR); y[q:] += g*r_[:-q]   # Rohr: kurze Rueckwuerfe
st += beide(hall(y, 1.3, 1800, .30))*1.05
t_ = np.interp(np.arange(N)/SR, np.arange(N)/SR, n_); st += np.stack([hall(t_, .5, 3500, .12), np.roll(hall(t_, .5, 3200, .12), int(.011*SR))], 1)*1.12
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
W = lambda k, wort, d=0: next(q.get('roh', [q['a']])[0] for q in Z[k]['w'] if q['t'].strip('.,!? …') == wort) + d
# ---- Glocke: Kloeppel schlaegt rund .1 s nach dem Ruck an
def glocke(t, db, pan=0, v=.86, n=1, d=2.6, nachhall=.35, hell=6500):
    x = klang(f'glocke_{n}', 0, None, db, v=v, ein=.001, aus=.5); x = np.stack([hall(filt(lang(x[:, c], d), None, hell), d, 3400, nachhall) for c in (0, 1)], 1); x[-int(1.2*SR):] *= np.linspace(1, 0, int(1.2*SR))[:, None]; leg(t + .10, x*np.array([np.sqrt((1 - pan)/2), np.sqrt((1 + pan)/2)])*1.414)
for i, t in enumerate((.35, 1.05, 1.80)): glocke(t, (-14, -15, -14)[i], .15, .86, (1, 3, 2)[i])
for i, t in enumerate((17.45, 18.05)): glocke(t, -15, 0, .86, (1, 3)[i])
for i, q in enumerate((.10, .95, 1.65)): glocke(a('OBEN', q), (-15, -13, -14)[i], -.35, .86, (1, 3, 2)[i], 2.2, .3)   # oben laeutet es, waehrend der Sarg leer ist
HI = [a('HINTER', q) for q in (.12, .90, 1.62)]; 
for i, t in enumerate(HI): glocke(t, (-21, -15, -9)[i], (.5, .35, .1)[i], (.84, .82, .78)[i], (1, 3, 1)[i], 2.6, (.6, .4, .2)[i], (2600, 4500, 9000)[i])
for t, db in ((a('DREHT', .75), -21), (a('HAND', .55), -23)): glocke(t, db, .2, .78, 2, 1.8, .2)
for i, q in enumerate((.55, 1.35)): glocke(a('NACHHER', q), (-13, -15)[i], -.3, .86, (1, 3)[i], 1.9)
# ---- Allgemeines
nr = [0]
def schlag_(t, g): nr[0] += 1; K_(t, 'schlag_tief', 0, 2.6 if g < .6 else 4.5, -21 + 20*np.log10(g/.5), v=(.92, 1.06, .85, 1.0, .97, 1.12, .89)[nr[0] % 7], aus=1.6)
def schreck_(t, db, v=1.): K_(t - .05, 'schreck', 0, None, db, v=v, aus=.4)
def atem(t, k, db=-34, v=1.0, **o): K_(t, 'atem_mann', *((.35, 2.0), (2.0, 3.6), (5.7, 7.3), (7.3, 9.0))[k], db, 0, v=v, ein=.1, aus=.4, **o)
def funk(t, db=-33): K_(t, 'funk_4', .79, .97, db, .15, ein=.004, aus=.03)
for k in ('A0', 'U0', 'A1', 'U1', 'A2', 'A3', 'U2', 'U3', 'A5', 'U4', 'A6', 'U5'): funk(a(k, -.17))
for k in ('A0', 'U1', 'U3', 'U4'): funk(e(k, .05), -36)
schlag_(0, .34); schlag_(W('A1', 'zwölf', -.05), .34); schlag_(W('A1', 'lebten', -.05), .5); K_(W('A1', 'lebten', -.02), 'stoff', 1.2, 1.6, -30, 0, v=.8, aus=.15)
schlag_(a('WINDSTILL', .05), .32); schlag_(a('ROHR', -.02), .42)
# Atem im Rohr
x = klang('atem_mann', .35, 2.0, -25, v=.82, ein=.15, aus=.4); leg(a('ROHR', -.1), np.stack([hall(lang(filt(x[:, c], 200, 2400), .8), 1.0, 1800, .5) for c in (0, 1)], 1))
x = klang('atem_mann', 5.7, 7.3, -30, v=.85, ein=.15, aus=.4); leg(e('S0', .0), np.stack([hall(lang(filt(x[:, c], 200, 2400), .8), 1.0, 1800, .5) for c in (0, 1)], 1))
schreck_(a('A3', -.12), -29, .9); K_(W('A3', 'Ich', -.3), 'stoff', 1.0, 1.8, -29, 0, aus=.2)
K_(a('U2', -.10), 'stuhl_1', .3, 1.2, -24, 0, aus=.3); schlag_(W('U2', 'Nicht', -.05), .5)
# ---- Graben: Stich, Heben, Erde faellt auf den Haufen
GR = [('GRAB1', .55), ('GRAB1', 2.27), ('A4', .75), ('GRAB2', .45), ('GRAB2', 2.55), ('GRAB2', 4.45), ('GRAB3', .42)]; tief = 0
for i, (k, d) in enumerate(GR):
    t = a(k, d); tief = i/6; v = 1.02 - .16*tief; K_(t - .01, f'schaufel_erde_{(1, 2, 3)[i % 3]}', (.02, 0, .01)[i % 3], .55, -15 if k != 'A4' else -20, .05, v=v, ein=.001, aus=.25); K_(t + .02, 'koerper_faellt_2', .40, .75, -25, 0, v=.8, aus=.2)
    if t + 1.45 < a('U3', -.1) or k in ('GRAB2', 'GRAB3'): K_(t + 1.42, 'schaufel_erde_4', 1.42, 2.1, -23, -.5, v=.85 + .05*(i % 3), ein=.004, aus=.3)
    atem(t + .35, i % 4, -33, 1.12) if k != 'A4' else None
th = a('HOLZ', .14); K_(th - .005, 'schaufel_holz_1', 0, None, -10, 0, v=.72, ein=.001, aus=.1); K_(th, 'schaufel_holz_3', 0, None, -15, .1, v=.5, ein=.001, aus=.12); schlag_(th, .72)
schlag_(a('S1', -.05), .42); K_(a('S1', .35), 'kratzen_1', .5, 1.6, -33, -.2, v=.7, ein=.1, aus=.4)
# ---- Deckel
for q, l in ((.12, .8), (.92, .85)): K_(a('DECKEL', q), 'stoff', 1.0, 1.0 + l, -25, -.1, v=.85, ein=.05, aus=.25); K_(a('DECKEL', q + .05), 'schritt_kies_1', .15, .75, -31, .1, v=.7, aus=.3)
TH, TO = a('DECKEL', 2.75), a('DECKEL', 3.75); K_(TH - .45, 'kratzen_1', 5.9, 6.6, -30, .1, v=.7, aus=.2); K_(TH - .02, 'turm_eisen_knarrt', .4, 1.75, -22, .05, v=.80, ein=.03, aus=.3); K_(TH + .1, 'diele_knarrt', .25, .40, -25, 0, v=.7, aus=.08)
K_(TO + .40, 'koerper_faellt_1', .36, None, -14, -.4, v=.75, ein=.002); K_(TO + .41, 'schaufel_holz_2', 0, None, -20, -.4, v=.55, ein=.002)
K_(a('DECKEL') + .4, 'spannung_steigt', 1.6, 5.0, -29, 0, ein=.8, aus=.12)
schlag_(a('LEER', -.02), .60); atem(a('LEER', .7), 1, -35, 1.05)
K_(a('OBEN', .12), 'atem_mann', 2.0, 2.8, -29, 0, v=1.25, ein=.03, aus=.2); K_(a('OBEN', .95), 'kratzen_1', .5, 1.4, -35, -.3, v=.6, ein=.05, aus=.3); schlag_(a('OBEN', .82), .5); schlag_(a('U4', -.12), .34); schlag_(a('STEIN'), .28)
# ---- Moos wischen: sechs Zuege
for k, d, l in (('MOOS', .22, .73), ('MOOS', 1.12, .73), ('NAME', .12, .68), ('NAME', .92, .58), ('DATUM', .25, .73), ('DATUM', 1.12, .63)): K_(a(k, d), 'stoff', 1.0, 1.0 + l*.9, -21, .1, v=.92, ein=.04, aus=.2); K_(a(k, d + l*.6), 'schaufel_erde_2', .12, .6, -37, .1, v=1.3, ein=.05, aus=.3)
schlag_(W('A7', 'Anton', -.05), .52); schlag_(a('NAME', 1.52), .60); schlag_(a('A8', -.10), .45); schlag_(a('DATUM', 1.78), .50); schlag_(a('HEUTE', .05), .42); schlag_(a('A9', -.1), .56)
def herz(v, b, s0, s1, g0, g1):
    t, k = v, 0
    while t < b - .2: q = (t - v)/(b - v); c = (0, 2.74, 5.62)[k % 3]; g = 20*np.log10((g0 + (g1 - g0)*q)/.4) - 25; K_(t, 'herzschlag', c, c + .26, g, aus=.08); K_(t + .20, 'herzschlag', c + .30, c + .75, g - 3, aus=.15); t += s0 + (s1 - s0)*q; k += 1
herz(a('A7'), a('U5'), 1.0, .9, .14, .24); herz(a('HEUTE'), HI[2], .86, .62, .24, .55); herz(a('HAND', .2), a('SCHWARZ', -.1), .62, .46, .25, .6)
# ---- Der Laeuter
schreck_(HI[2] + .02, -17, .9); schlag_(HI[2], .85); atem(a('HINTER', .3), 3, -33); K_(a('DREHT', .10), 'stoff', 1.0, 2.2, -27, .1, aus=.3); atem(a('DREHT', .6), 0, -27, 1.3); K_(a('DREHT', 1.0), 'erschrecken_3', .78, 1.35, -23, .1, aus=.2)
schlag_(a('S2', -.12), .6); K_(a('S2', -.1), 'kratzen_1', 2.2, 3.6, -38, 0, v=.45, ein=.2, aus=.5); K_(e('S2', .1), 'fluestern_3', 5.8, 9.2, -33, 0, v=.8, ein=.6, aus=.4)
schlag_(a('HAND', -.02), .55); K_(a('HAND', .4), 'kratzen_1', .5, 1.4, -34, -.1, v=.5, ein=.2, aus=.3); K_(a('HAND', 1.45), 'stoff', 1.0, 1.5, -24, 0, v=.75, aus=.2); schreck_(a('HAND', 1.9), -20, .8); schlag_(a('HAND', 1.85), .7); atem(a('HAND', 2.1), 1, -28, 1.35)
K_(a('SCHWARZ', -2.2), 'spannung_steigt', 2.4, 4.6, -25, 0, ein=.6, aus=.05)
x = klang('schaufel_erde_1', 0, .9, -13, v=.72, ein=.001, aus=.3); K_(a('SCHWARZ', .12), 'koerper_faellt_1', .36, None, -13, 0, v=.72, ein=.002); K_(a('SCHWARZ', .13), 'schaufel_holz_2', 0, None, -18, 0, v=.5, ein=.002); leg(a('SCHWARZ', .66), np.stack([hall(filt(x[:, c], None, 1500), .5, 1000, .3) for c in (0, 1)], 1))   # im Schwarz: der Deckel schlaegt zu, dann faellt Erde darauf
# ---- Nacht draussen: leise, bei "kein Wind" voellig still, im Pfoertnerhaus fast weg
def naechte():
    g = np.ones(N)*.8
    for k in ('U0', 'U1', 'U2', 'U3', 'U4', 'U5'): g[int(a(k, -.12)*SR):int(e(k, .1)*SR)] = .18
    for v, b, q in ((a('WINDSTILL'), a('ROHR'), 0), (a('ROHR'), e('S0'), .3), (a('LEER'), e('LEER'), .3), (a('STILLE'), a('HINTER'), 0), (a('SCHWARZ', -.02), a('NACHHER', -.05), 0)): g[int(v*SR):int(b*SR)] = q
    return glatt(g, 160)
r = teppich('friedhof_2', 1, 29, 3)*(naechte()*10**(-46/20))[:, None]; wi = kurve([[0, 0], [2.7, .8], [8, 1], [16.5, 1], [17.05, 0], [30, 0], [31, .8], [a('HOLZ'), 1], [a('DECKEL'), .2], [a('STEIN'), .5], [a('A9', -.5), .5], [a('STILLE'), 0], [a('NACHHER', .1), 0], [a('NACHHER', 1.2), .8], [D, .8]]); r += teppich('wind', 5, 24, 5)*(wi*naechte()*10**(-47/20))[:, None]; r = np.stack([filt(r[:, c], 60, 2200) for c in (0, 1)], 1)
# ---- Musik: nur Stuecke des Nutzers (n9 = Sound From Below, n3 = Doppelgaenger, n8 = Rising Horror)
def stueck(t0, t1, name, ab, db, ein=2., aus=2.):
    """Musik von t0 bis t1 ab Sekunde ab, Lautheit geglaettet und auf db (Mittel) gesetzt"""
    x = sf.read(f'{sys.argv[3]}/{name}.wav', start=int(ab*SR), frames=int((t1 - t0)*SR))[0]; assert len(x) >= int((t1 - t0)*SR) - 1, (name, ab, t1 - t0); x = np.stack([filt(x[:, c], 40, 5500) for c in (0, 1)], 1)
    h = np.sqrt(glatt((x**2).mean(1), 3000).clip(1e-9)); x *= ((h/np.median(h))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean()); n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; leg(t0, x, 1, 0, mus)
for q in [(3.0, a('WINDSTILL', .1), 'n9', 6, -38, 3., .25), (a('ROHR'), a('U2', -.1), 'n3', 250, -36, 1.2, .3), (a('GRAB1'), a('U3', -.1), 'n8', 84, -33, .5, .1), (a('U3', .1), a('GRAB2', -.05), 'n9', 40, -37, .8, .2), (a('GRAB2', -.05), a('HOLZ', .10), 'n8', 98, -31, .5, .04), (a('DECKEL', .2), a('LEER', -.05), 'n9', 70, -35, 1.0, .05),
          (a('A5', .2), a('NAME', 1.5), 'n3', 300, -37, 2.0, .3), (a('A8', .8), a('STILLE', .3), 'n9', 96, -35, 1.5, .5), (HI[2], a('SCHWARZ', -.03), 'n8', 110, -28, .05, .03)]: stueck(*q)
x = klang('klavier_ton', 0, 2.9, -27, v=.62, ein=.002, aus=1.2); leg(a('NACHHER', .05), x, 1, 0, mus); x = klang('klavier_ton', 0, 2.0, -29, v=.585, ein=.002, aus=.9); leg(a('NACHHER', 2.0), x, 1, 0, mus)
# ---- Mischung: je Satz Musik+Raum 22 dB und Geraeusche 13 dB unter die Stimme, Anfang ruhig eingeblendet
q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1 = sb(st*.95); SATZ = [(k, z) for k, z in Z.items() if z.get('w')]; stueck_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
def senke(x, ziel, tief):
    s2 = sb(x); g = np.ones(N)
    for k, z in SATZ: f = min(0, q(stueck_(s1, z)) - q(stueck_(s2, z)) - ziel); g = np.minimum(g, np.interp(T, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, 10**(max(f, -tief)/20), 10**(max(f, -tief)/20), 1]))
    x *= g[:, None]
grund = mus*(.55 + .45*duck[:, None]) + r*(.6 + .4*duck[:, None]); fx *= (.55 + .45*duck[:, None]); laut = np.mean([q(stueck_(s1, z)) for _, z in SATZ]); hg = 10*np.log10(glatt(sb(grund)**2, 400).clip(1e-12)); grund *= glatt(10**(np.minimum(0, laut - 17 - hg)/20), 150)[:, None]   # auch in Pausen nie naeher als rund 15 dB
senke(grund, 23, 16); senke(fx, 13, 8)
m = st*.95 + grund + fx; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT')
frei = np.ones(N, bool)
for k, z in SATZ: frei[max(0, int((z['a'] - .1)*SR)):int((z['b'] + .3)*SR)] = False
s2, s3 = sb(grund), sb(fx); laut = np.mean([q(stueck_(s1, z)) for _, z in SATZ]); B1 = SR//2; pa = [q(s2[i:i+B1]) for i in range(0, N - B1, B1) if frei[i:i+B1].all()]
print('Musik+Raum unter Stimme, je Satz:', ' '.join(f'{k}:{q(stueck_(s1, z)) - q(stueck_(s2, z)):.0f}' for k, z in SATZ)); print('Geraeusche unter Stimme:', ' '.join(f'{k}:{q(stueck_(s1, z)) - q(stueck_(s3, z)):.0f}' for k, z in SATZ)); print('Pausen: Musik+Raum mindestens %.0f dB unter der Stimme' % (laut - max(pa)))
