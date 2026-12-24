"""Tonbibliothek ganz aus eigener Synthese (numpy/scipy, 48 kHz), keine fremden Aufnahmen.
  from geraeusche import klang, NAMEN
  x = klang('aufprall', dauer=1.2, seed=3, art='schwer')   # (n,) mono oder (n, 2) stereo
Jeder Klang ist auf dieselbe Lautheit gebracht (lauteste 0.12 s, K-bewertet, = -18 dBFS), damit "laut" beim
Mischen immer dasselbe bedeutet. Gleiche Angaben -> gleicher Klang. Bilder und Kennwerte: python3 geraeusche.py pruef
"""
import sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, lfilter
SR = 48000
TAU = 2 * np.pi
_K = {}
NAMEN = {}

# ---------------------------------------------------------------- Bausteine
def N(d): return max(1, int(round(d * SR)))
def zeit(d): return np.arange(N(d)) / SR
def filt(x, typ, f, o=2): return sosfilt(butter(o, np.clip(np.asarray(f, float) / (SR / 2), 1e-4, .999), typ, output='sos'), x, axis=0)
def lp(x, f, o=2): return filt(x, 'low', f, o)
def hp(x, f, o=2): return filt(x, 'high', f, o)
def bp(x, a, b, o=2): return filt(x, 'band', [a, b], o)
def rausch(n, R, k=0.0):
    """Rauschen mit Abfall 1/f^k (0 weiss, 0.5 rosa, 1 braun), in sich geschlossen (Schleife), Effektivwert 1"""
    X = np.fft.rfft(R.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X *= 1 / np.maximum(f, 25) ** k; X[0] = 0; x = np.fft.irfft(X, n); return x / (x.std() + 1e-12)
def form(n, R, P):
    """Rauschen mit frei gezeichnetem Spektrum P=[(Hz, dB), ...], in sich geschlossen"""
    X = np.fft.rfft(R.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); g = np.interp(np.log(np.maximum(f, 10)), np.log([p[0] for p in P]), [p[1] for p in P]); x = np.fft.irfft(X * 10 ** (g / 20), n); return x / (x.std() + 1e-12)
def kurve(P, t): return np.interp(t, [p[0] for p in P], [p[1] for p in P])
def wackel(n, R, f):
    """langsame Zufallsbewegung mit Grenzfrequenz f, Effektivwert 1"""
    m = max(8, int(n / SR * f * 2) + 8); y = R.standard_normal(m); x = np.linspace(0, m - 4.001, n) + 1; i = x.astype(int); u = x - i; a, b, c, d = y[i - 1], y[i], y[i + 1], y[np.minimum(i + 2, m - 1)]
    return b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
def ein_aus(x, a=.004, b=.01):
    x = np.array(x, float); n = len(x); i, j = min(n // 2, N(a)), min(n // 2, N(b)); w = np.ones(n); w[:i] = .5 - .5 * np.cos(np.linspace(0, np.pi, i)); w[n - j:] = .5 + .5 * np.cos(np.linspace(0, np.pi, j)); return x * (w if x.ndim == 1 else w[:, None])
def stoss(d, an, ab):
    """schneller Anstieg an, Abklingen mit Zeitkonstante ab"""
    t = zeit(d); return (1 - np.exp(-t / max(an, 1e-5))) * np.exp(-t / ab)
def moden(d, F, ab, A=None, R=None):
    """Klingender Koerper: gedaempfte Eigenschwingungen"""
    t = zeit(d); F = np.atleast_1d(F); ab = np.broadcast_to(ab, F.shape); A = np.ones(F.shape) if A is None else np.broadcast_to(A, F.shape); y = np.zeros(len(t))
    for f, a, g in zip(F, ab, A):
        if 20 < f < 20000: m = min(len(t), N(a * 8)); y[:m] += g * np.exp(-t[:m] / a) * np.sin(TAU * f * t[:m] + (R.random() * TAU if R is not None else 0))
    return y
def dazu(z, x, t, g=1.0):
    """x ab Zeit t in z hineinmischen (z wird nicht laenger)"""
    i = int(round(t * SR)); j = 0
    if i < 0: j, i = -i, 0
    m = min(len(x) - j, len(z) - i)
    if m > 0: z[i:i + m] += g * x[j:j + m]
    return z
def wandel(x, fn, M=1024):
    """Zeitlich veraenderliches Filter: fn(t[:,None], f[None,:]) -> Verstaerkung"""
    h = M // 4; w = np.hanning(M + 1)[:-1]; X = np.pad(x, (M, M)); k = (len(X) - M) // h + 1; i = np.arange(M)[None] + h * np.arange(k)[:, None]; S = np.fft.rfft(X[i] * w, axis=1); t = (np.arange(k) * h + M / 2 - M) / SR; f = np.fft.rfftfreq(M, 1 / SR)
    Y = np.fft.irfft(S * fn(t[:, None], np.maximum(f, 1)[None]), M, axis=1) * w; y = np.zeros(len(X)); np.add.at(y, i.ravel(), Y.ravel()); return y[M:M + len(x)] / 1.5
def glocke(f, m, b): return np.exp(-.5 * (np.log2(f / m) / b) ** 2)  # Durchlass um m Hz, Breite b Oktaven
def ton(f, phase=0.0): return np.sin(TAU * np.cumsum(f) / SR + phase)
def saege(f, H=30, fall=1.0, R=None):
    """obertonreicher Ton ohne Aliasing, f als Verlauf"""
    p = TAU * np.cumsum(f) / SR; y = np.zeros(len(f)); fm = f.max()
    for k in range(1, H + 1):
        if k * fm > 19000: break
        y += np.sin(k * p + (R.random() * TAU if R is not None else 0)) / k ** fall
    return y
def saettige(x, g=1.0): return np.tanh(x * g) / np.tanh(g)
def zus(*L):
    """verschieden lange Klaenge uebereinanderlegen"""
    y = np.zeros(max(len(x) for x in L))
    for x in L: y[:len(x)] += x
    return y
def norm(x): return x / (np.abs(x).max() + 1e-12)
def breit(l, r=None): return np.stack([l, l if r is None else r], 1)
def hall(x, rt=.5, anteil=.25, R=None, hell=6000, vor=.008):
    """Nachhall; aus mono wird stereo"""
    R = R or np.random.default_rng(1); m = N(rt * 1.1); t = np.arange(m) / SR; x2 = x if x.ndim == 2 else breit(x); aus = np.zeros((len(x) + m + N(vor), 2)); aus[:len(x)] += x2
    for c in (0, 1):
        i = lp(R.standard_normal(m) * np.exp(-6.9 * t / rt), hell, 1); i /= np.sqrt((i ** 2).sum()); aus[N(vor):N(vor) + len(x) + m - 1, c] += anteil * fftconvolve(x2[:, c], i)
    return aus
def wandern(x, p0, p1=None):
    """mono -> stereo mit Weg von p0 nach p1 (-1 links .. 1 rechts)"""
    p = np.linspace(p0, p0 if p1 is None else p1, len(x)) * .7; a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
def kbew(x):
    """K-Bewertung nach BS.1770 fuer 48 kHz"""
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0); return lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0)
def lautheit(x, fenster=.12):
    """K-bewerteter Pegel der lautesten 0.12 s in dBFS (Stereo: Summe beider Kanaele wie BS.1770, mono doppelt gezaehlt)"""
    y = kbew(np.concatenate([x, np.zeros((N(fenster),) + x.shape[1:])])); e = y ** 2 if x.ndim == 1 else (y ** 2).sum(1) / 2; m = N(fenster); c = np.cumsum(e); return 10 * np.log10(max((c[m:] - c[:-m]).max() / m, 1e-12))
def pegel(x, ziel=-18.0):
    x = x * 10 ** ((ziel - lautheit(x)) / 20); s = np.abs(x).max()
    if s > .7: x = np.where(np.abs(x) > .5, np.sign(x) * (.5 + .45 * np.tanh((np.abs(x) - .5) / .45)), x)  # Spitzen weich begrenzen
    return x
def reg(*namen):
    def d(f):
        for n in namen: NAMEN[n] = f
        return f
    return d
def klang(name, dauer=None, seed=0, **o):
    n = name.lower().replace('ü', 'ue').replace('ö', 'oe').replace('ä', 'ae').replace('ß', 'ss').replace(' ', '_').replace('-', '_')
    if n not in NAMEN: raise KeyError(f'Klang "{name}" gibt es nicht. Vorhanden: ' + ', '.join(sorted(NAMEN)))
    k = (n, dauer, seed, repr(sorted(o.items())))
    if k not in _K: x = NAMEN[n](dauer, np.random.default_rng(abs(hash_(n)) + seed * 7919), **o); _K[k] = pegel(x if n == 'regen' else ein_aus(x, .0008, .012))  # Regen bleibt nahtlose Schleife
    return _K[k].copy()
def hash_(s):
    h = 7
    for c in s: h = (h * 31 + ord(c)) % 1000003
    return h

# ---------------------------------------------------------------- Auto
@reg('reifenquietschen', 'quietschen')
def reifen(d, R, hoehe=1.0, ende='halt'):
    """Haftgleiten: rauer, wandernder Ton um 900 Hz mit Obertoenen, dazu Reibrauschen. ende: halt | weich"""
    d = d or .9; n = N(d); t = zeit(d); y = np.zeros(n); u = t / d; fall = 1 - .2 * np.clip((u - .72) / .28, 0, 1) ** 2 if ende == 'halt' else 1
    for i, (b, g) in enumerate([(880, 1), (1015, .7), (1330, .35)]):
        f = b * hoehe * (1 + .035 * wackel(n, R, 5) + .016 * wackel(n, R, 45) + .012 * wackel(n, R, 160)) * fall * (1.05 - .07 * u); p = TAU * np.cumsum(f) / SR; s = sum(a * np.sin(k * p + i) for k, a in ((1, 1), (2, .62), (3, .4), (4, .2), (5, .12), (6, .06))); y += g * s * np.clip(.75 + .3 * wackel(n, R, 14), .1, 1.4)
    y = saettige(y * .55, 1.6); r = wandel(R.standard_normal(n), lambda tt, f: glocke(f, 2600 * hoehe, .9) + .5 * glocke(f, 900, .8)); return (y * .62 + r * .2) * np.minimum(1, t / .025) * np.clip((d - t) / (.06 if ende == 'halt' else .3), 0, 1) ** .7
@reg('bremsen')
def bremsen(d, R, art='scheibe'):
    """art scheibe: Reiben mit leisem Pfeifen am Schluss | luft: Druckluftzischen (Bus, Abschlepper)"""
    if art == 'luft': return zischen(d or .9, R)
    d = d or .8; n = N(d); t = zeit(d); u = t / d; r = wandel(R.standard_normal(n), lambda tt, f: glocke(f, 1500 - 900 * np.clip(tt / d, 0, 1), .8) + .5 * glocke(f, 260, .7)); q = ton(2350 * (1 + .006 * wackel(n, R, 30) - .03 * u)) + .4 * ton(4700 * (1 + .006 * wackel(n, R, 30) - .03 * u)); return r * .35 * (1 - u) ** .5 * np.minimum(1, t / .06) + q * .1 * np.exp(-((u - .8) / .12) ** 2)
def _blech(R, f, d, hart=1.0):
    """duennes Blech: dichte, unharmonische Eigentoene mit kurzem Rauschanteil"""
    k = np.arange(1, 17); F = f * k ** .92 * (1 + .11 * R.standard_normal(16)); y = moden(d, F, d / 7 / (1 + k * .13), 1 / k ** (1.0 - .35 * hart) * (.4 + R.random(16)), R) * .5; m = min(len(y), N(.02)); y[:m] += .5 * bp(R.standard_normal(m), f, min(f * 9, 9000), 1) * np.exp(-np.arange(m) / SR / .004); return y
def _glaskorn(R, f=None):
    f = f or 2300 * 2 ** (R.random() * 1.9); return moden(.22, f * np.array([1, 1.47, 2.09, 2.71]) * (1 + .02 * R.standard_normal(4)), .012 + .05 * R.random() ** 2, [1, .7, .5, .3], R)
@reg('aufprall', 'krach')
def aufprall(d, R, art='blech', glas=None):
    """art blech (Auffahrunfall) | leicht (Rempler) | schwer (mit Schrott und Glas) | dumpf (Koerper, Sack)"""
    st = {'leicht': .55, 'blech': 1, 'schwer': 1.35, 'dumpf': .8}[art]; d = d or {'leicht': .6, 'blech': 1.1, 'schwer': 1.9, 'dumpf': .5}[art]; n = N(d); t = zeit(d); glas = {'schwer': .8, 'blech': .28}.get(art, 0) if glas is None else glas
    y = 1.1 * st * ton(58 + 110 * np.exp(-t / .03)) * np.exp(-t / (.065 * st)); r = lambda a, b: bp(R.standard_normal(n), a, b, 1)
    if art == 'dumpf': return lp(y + 1.6 * r(90, 500) * np.exp(-t / .045), 1100) + .1 * r(300, 1500) * np.exp(-t / .04)
    y += 1.9 * r(130, 700) * stoss(d, .0008, .05 * st) + 1.3 * r(500, 2600) * stoss(d, .0005, .055 * st) + .7 * r(2200, 8000) * stoss(d, .0004, .03 * st)
    q = np.clip(1 + .9 * wackel(n, R, 60), 0, 3); y += (.5 * r(350, 2200) + .22 * r(1800, 6500)) * q * np.exp(-((t - .09) / (.13 * st)) ** 2)  # Knautschen
    for i in range(int(58 * st)): a = .3 * st * R.random() ** 1.5; dazu(y, _blech(R, 170 * 2 ** (R.random() * 2.6), .06 + .14 * R.random()), a, .34 * np.exp(-a / (.16 * st)) * (.3 + R.random()))
    y += .16 * r(500, 4200) * np.clip(wackel(n, R, 28), 0, 3) * np.exp(-t / (.28 * st)) * np.clip(t / .1, 0, 1)  # Teile rutschen
    for i in range(int(24 * st)): a = .14 + (d - .3) * R.random() ** 1.7; dazu(y, _blech(R, 380 * 2 ** (R.random() * 2.3), .03 + .06 * R.random()), a, .15 * (1 - a / d) * (.2 + R.random()))
    for i in range(int(60 * glas)): a = .02 + (d - .2) * R.random() ** 2; dazu(y, _glaskorn(R), a, .24 * (1 - a / d) * (.3 + R.random()))
    return hall(saettige(y * .7, 1.5) * np.clip((d - t) / .1, 0, 1), .35, .16, R, 4000)[:N(d + .15)]
@reg('blechtonne', 'muelltonne')
def tonne(d, R, n=5):
    """hohler Blechkoerper, der scheppernd wegrollt"""
    d = d or 1.4; y = np.zeros(N(d)); a = 0
    for i in range(n): dazu(y, _blech(R, 210 * (1 + .1 * R.standard_normal()), .5, 1.3) + .5 * _blech(R, 640, .5), a, .85 ** i * (.7 + .4 * R.random())); a += (.2 + .12 * R.random()) * (.86 ** i)
    y += .12 * bp(R.standard_normal(len(y)), 300, 2600) * np.clip(wackel(len(y), R, 9), 0, 2) * np.exp(-zeit(d) / .5); return hall(y, .3, .12, R)[:N(d)]
def _motor(t, U, R, zyl, last, art):
    """Kurbelwinkel -> Wellenform je Arbeitsspiel, dann Auspuff- und Karosserieresonanzen"""
    m = 4096; hk = np.arange(1, 500); A = np.zeros(500); A[1:] = .13 / hk ** .75; z = hk % zyl == 0; A[1:][z] = 1.0 / (hk[z] / zyl) ** (.72 if art == 'sport' else 1.0); A[1:][hk % zyl == zyl / 2] *= 2.4 if art in ('alt', 'lkw') else 1.3
    X = A * np.exp(1j * (np.random.default_rng(5).random(500) * 1.2 - .5 * np.pi)); X[0] = 0; w = np.fft.irfft(np.pad(X, (0, m // 2 + 1 - 500)), m); w /= np.abs(w).max(); n = len(t); fc = U / 120 * (1 + .006 * wackel(n, R, 9)); p = np.cumsum(fc) / SR; q = (p % 1) * m; i = q.astype(int) % m; u = q - np.floor(q); x = w[i] * (1 - u) + w[(i + 1) % m] * u
    zz = np.abs(np.sin(np.pi * p * zyl)) ** 6; r = R.standard_normal(n); last = np.broadcast_to(last, (n,)); k = {'sport': 1.25, 'lkw': .7, 'alt': .9}.get(art, 1.0); u0 = U.mean()
    y = .9 * bp(x, 60 * k, 260 * k, 1) + .8 * bp(x, 330 * k, 720 * k, 1) + .45 * last * bp(x, 1000 * k, 2600 * k, 1) + .16 * bp(r * (.3 + zz), 250, 1900, 1) * (.4 + last) + .05 * hp(r, 2500, 1) * (U / 4000) * (.3 + last)
    if art == 'lkw': y += .22 * bp(r * zz ** 2, 900, 3600)  # Dieselnageln
    if art == 'alt': y += .16 * bp(r, 500, 3000) * np.clip(wackel(n, R, 7), 0, 3)
    return saettige(y * (1.1 + .9 * last), 1.2)
@reg('motor')
def motor(d, R, drehzahl=None, zyl=4, art='pkw', last=None, vorbei=None):
    """drehzahl: Zahl oder [[t, U/min], ...]; art pkw|sport|alt|lkw; last 0..1 (Zahl/Verlauf);
    vorbei={'t':Zeit am naechsten Punkt,'v':m/s,'abstand':m,'von':-1 links|1 rechts} -> Stereo mit Doppler"""
    d = d or 2.0; dz = drehzahl or {'lkw': 750, 'alt': 900}.get(art, 1100); vor = .25 if vorbei else 0; t = zeit(d + vor); U = np.full(len(t), float(dz)) if np.isscalar(dz) else kurve(dz, t - vor)
    if last is None: g = np.gradient(U, 1 / SR); last = np.clip(.18 + U / 9000 + np.clip(lp(g, 6, 1) / 3500, -.15, .8), .05, 1)
    elif not np.isscalar(last): last = kurve(last, t - vor)
    y = _motor(t, U, R, {'lkw': 6}.get(art, zyl), last, art); y *= .55 + .45 * np.clip(U / 3500, 0, 1.3) if vorbei is None else 1
    if vorbei is None: return y
    v, ab, t0, von = vorbei.get('v', 22), vorbei.get('abstand', 4), vorbei.get('t', d / 2), vorbei.get('von', -1); y = y + .55 * form(len(t), R, [(20, -20), (200, -6), (800, 0), (1600, -3), (5000, -14), (16000, -34)]) * .28 * min(1.6, v / 20)
    ta = zeit(d); s = (ta - t0) * v; r = np.hypot(s, ab); q = np.clip((ta + vor - (r - ab) / 343) * SR, 0, len(y) - 2); i = q.astype(int); z = y[i] + (q - i) * (y[i + 1] - y[i]); z = z * (ab / r) ** .9; dunkel = lp(z, 1100, 1); w = np.clip((ab / r) ** .7, 0, 1); z = z * w + dunkel * (1 - w); p = np.clip(s / r, -1, 1) * (-von) * .75; a = (p + 1) * np.pi / 4; return np.stack([z * np.cos(a), z * np.sin(a)], 1)
@reg('vorbeifahrt')
def vorbeifahrt(d, R, v=24, abstand=4, von=-1, art='pkw', drehzahl=2600): d = d or 1.8; return motor(d, R, drehzahl=drehzahl, art=art, last=.45, vorbei={'t': d * .45, 'v': v, 'abstand': abstand, 'von': von})
@reg('motorstart')
def motorstart(d, R, art='pkw', klappt=True):
    """Anlasser leiert, Motor springt an, kurzer Gasstoss, Leerlauf. klappt=False: stirbt ab"""
    d = d or 1.9; n = N(d); t = zeit(d); a = min(.75, d * .42) if klappt else d - .15; k = np.where(t < a, 1, 0.0); f = 9.5; w = .5 + .5 * np.sin(TAU * f * t); an = (ton(190 + 45 * w + 12 * wackel(n, R, 20)) + .6 * ton(610 + 120 * w) + .35 * ton(1240 + 230 * w)) * (.35 + .65 * w) + .5 * bp(R.standard_normal(n), 300, 2600) * w; y = lp(an * k, 3500) * .32 * np.minimum(1, t / .02); y = dazu(y, bp(R.standard_normal(N(.04)), 700, 4000) * stoss(.04, .0005, .006), 0, .8)
    if klappt: U = kurve([[0, 300], [a, 420], [a + .16, 2300], [a + .32, 2100], [a + .8, 1000], [d + 9, 900]], t); m = _motor(t, U, R, 4, np.clip((U - 700) / 1800, .15, .9), art); y += m * np.clip((t - a) / .05, 0, 1) * (.5 + .5 * np.clip(U / 2300, 0, 1))
    return y * np.clip((d - t) / .15, 0, 1)
def _schnapp(R, f=1500, d=.05, g=1.0): return g * (moden(d, f * np.array([1, 1.62, 2.31, 3.4]) * (1 + .04 * R.standard_normal(4)), .006, [1, .8, .6, .35], R) + .9 * bp(R.standard_normal(N(d)), 1500, 7500, 1) * stoss(d, .0002, .0025))
@reg('tuer_auf', 'autotuer_auf')
def tuer_auf(d, R):
    d = d or .5; y = np.zeros(N(d)); dazu(y, _schnapp(R, 900), .01, .7); dazu(y, _schnapp(R, 1700), .065, 1); dazu(y, moden(.2, [115, 190, 310], [.03, .025, .02], [1, .7, .4]), .065, .7); t = zeit(d); return y + .1 * bp(R.standard_normal(len(t)), 250, 1300) * np.exp(-((t - .24) / .09) ** 2)
@reg('tuer_zu', 'autotuer_zu', 'tuer')
def tuer_zu(d, R, art='auto'):
    """art auto | haus (Holztuer) | blech (Transporter)"""
    d = d or .55; t = zeit(d); f = {'auto': 72, 'haus': 105, 'blech': 88}[art]; y = 1.1 * ton(f * (.8 + .7 * np.exp(-t / .02))) * np.exp(-t / .05) + 2.4 * bp(R.standard_normal(len(t)), 140, 800, 1) * np.exp(-t / .028) + .35 * bp(R.standard_normal(len(t)), 600, 2600) * np.exp(-t / .012); y = dazu(y, _schnapp(R, 1250), .012, .45); y = dazu(y, _schnapp(R, 2100), .034, .3)
    if art == 'blech': y = dazu(y, _blech(R, 190, .4), 0, .3)
    if art == 'haus': y += moden(d, [180, 262, 415], [.05, .04, .03], [.8, .6, .4])
    return hall(y, .22, .14, R, 2500)[:N(d)]
@reg('kofferraum')
def kofferraum(d, R, art='zu'):
    """art zu | auf (Schloss, Gasfeder)"""
    d = d or .8; t = zeit(d)
    if art == 'auf': y = np.zeros(len(t)); dazu(y, _schnapp(R, 760, .07), .01, 1); dazu(y, _schnapp(R, 1350), .05, .6); return y + .3 * wandel(R.standard_normal(len(t)), lambda tt, f: glocke(f, 700 + 900 * np.clip(tt / d, 0, 1), .7)) * np.exp(-((t - .36) / .17) ** 2)
    y = 1.2 * ton(66 + 60 * np.exp(-t / .025)) * np.exp(-t / .07) + 2.6 * bp(R.standard_normal(len(t)), 130, 1100, 1) * np.exp(-t / .035); dazu(y, _blech(R, 210, .5), 0, .7); dazu(y, _schnapp(R, 1000, .06), .02, .5); return hall(y, .28, .16, R, 2500)[:N(d)]
@reg('hupe')
def hupe(d, R, art='pkw', mal=1):
    """art pkw | lkw | klein (jaemmerlich); mal: Anzahl Stoesse"""
    d = d or .45 * mal; e = d / mal; F = {'pkw': (415, 522), 'lkw': (172, 218, 262), 'klein': (590,)}[art]; aus = np.zeros(N(d)); t = zeit(e * (.8 if mal > 1 else 1)); n = len(t)
    for k in range(mal): y = sum(saege(f * (1 + .004 * wackel(n, R, 25)) * (1 - .03 * np.exp(-t / .02)), 26, .55, np.random.default_rng(3)) for f in F); y = bp(y, 350, 3400, 1) + .7 * bp(y, 1700, 2900, 2); dazu(aus, norm(y) * np.minimum(1, t / .012) * np.clip((t[-1] - t) / .025, 0, 1), k * e)
    return hall(saettige(aus, 1.4), .3, .1, R, 5000)[:N(d) + N(.1)]
@reg('sirene')
def sirene(d, R, art='heul', fern=0.0):
    """art heul (amerikanisch, auf und ab) | kurz (ein Jaulen) | wechsel (zwei Toene); fern 0..1"""
    d = d or {'kurz': .7, 'heul': 2.4, 'wechsel': 2.0}[art]; t = zeit(d); f = {'heul': 950 - 350 * np.cos(TAU * t / 1.6), 'kurz': 520 + 900 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .8, 'wechsel': np.where((t % 1.0) < .5, 435, 580)}[art]; f = lp(np.r_[np.full(800, f[0]), f], 60, 1)[800:]; y = bp(saettige(saege(f, 14, .8), 1.8), 450, 4200, 1); y = lp(y, 5000 * (1 - fern) + 700); return hall(y * np.minimum(1, t / .04) * np.clip((d - t) / .1, 0, 1), .8, .18 + .4 * fern, R, 3000)[:N(d + .3)]
@reg('rueckfahrpiepen')
def piepen(d, R): d = d or 2; t = zeit(d); a = lp(((t % 1) < .5) * 1.0, 90); return (np.sin(TAU * 1240 * t) + .35 * np.sin(TAU * 2480 * t) + .3 * np.sin(TAU * 3720 * t)) * a
@reg('wischer', 'scheibenwischer')
def wischer(d, R, takt=1.25):
    """ein Hin und Her je Takt: Gummi reibt auf nassem Glas, Umkehrschlag, leiser Motor"""
    d = d or takt * 2; n = N(d); t = zeit(d); u = (t / takt * 2) % 1; hin = (np.floor(t / takt * 2) % 2) == 0; g = np.sin(np.pi * u) ** .7; r = R.standard_normal(n); y = wandel(r, lambda tt, f: glocke(f, 1500 + 700 * np.sin(np.pi * ((tt / takt * 2) % 1)), .55) + .5 * glocke(f, 420, .8)) * g * np.where(hin, 1, .75) * .5; q = ton(1150 * (1 + .12 * np.sin(np.pi * u) + .02 * wackel(n, R, 40))) * np.clip(g - .82, 0, 1) * .5 * np.where(hin, 1, .3); y += q + .05 * saege(np.full(n, 96.0), 10, .7) * (.6 + .4 * g)
    for k in range(int(d / takt * 2) + 1): dazu(y, lp(R.standard_normal(N(.09)), 330) * stoss(.09, .002, .018), k * takt / 2, 1.6)
    return y
@reg('garagentor')
def garagentor(d, R):
    d = d or 2.6; n = N(d); t = zeit(d); u = np.clip(np.minimum(t / .25, (d - .12 - t) / .1), 0, 1); y = (.4 * saege(118 * (1 + .01 * wackel(n, R, 8)), 14, .8) + .6 * bp(R.standard_normal(n), 220, 1500) * (.5 + .5 * np.abs(np.sin(TAU * 5.5 * t)) ** 3)) * u * .5
    for k in range(int(d * 7)): dazu(y, _blech(R, 330 * (1 + .3 * R.random()), .09), k / 7 + .02 * R.random(), .22)
    return hall(dazu(y, aufprall(.4, R, art='leicht').mean(1), d - .16, .5), .4, .15, R, 3000)[:N(d) + N(.2)]
@reg('kette', 'winde')
def kette(d, R):
    d = d or 1.5; n = N(d); t = zeit(d); y = .22 * saege(150 * (1 + .015 * wackel(n, R, 6)), 12, .9) * np.minimum(1, t / .1)
    for a in np.arange(0, d - .05, .062): dazu(y, _blech(R, 1100 * (1 + .25 * R.random()), .07), a + .012 * R.random(), .4 * (.5 + R.random()))
    return y
@reg('hubbrummen', 'hydraulik')
def hub(d, R, hoch=True):
    """Hydraulikpumpe: Brummen mit Zahnradsingen, das unter Last steigt"""
    d = d or 2; n = N(d); t = zeit(d); f = 98 * (1 + (.12 if hoch else -.1) * t / d) * (1 - .25 * np.exp(-t / .12)) * (1 + .004 * wackel(n, R, 8)); y = saege(f, 22, .85) + .45 * ton(f * 9) * (1 + .3 * wackel(n, R, 6)) + .25 * ton(f * 18) + .35 * bp(R.standard_normal(n), 500, 2500); return (.8 * lp(y, 2400) + .2 * y) * np.minimum(1, t / .08) * np.clip((d - t) / .09, 0, 1)
@reg('fahrgeraeusch')
def fahrgeraeusch(d, R, v=25):
    """Bett: im fahrenden Auto (dumpfes Rollen, leiser Motor)"""
    d = d or 4; n = N(d); t = zeit(d); return .9 * form(n, R, [(20, -14), (60, 0), (160, -2), (500, -14), (1500, -26), (6000, -44), (20000, -60)]) * (1 + .12 * wackel(n, R, 1.5)) + .12 * _motor(t, np.full(n, 1500 + v * 30.0), R, 4, .2, 'pkw')

# ---------------------------------------------------------------- Bewegung, Schlaege
@reg('wusch', 'zack', 'reissschwenk')
def wusch(d, R, hoehe=1.0, von=-1, nach=1):
    """Reissschwenk: Rauschband laeuft hoch und wieder herunter, wandert durchs Stereobild"""
    d = d or .34; n = N(d); t = zeit(d); u = t / d; m = lambda x: hoehe * (420 + 2300 * np.exp(-((x - .56) / .24) ** 2)); y = wandel(R.standard_normal(n), lambda tt, f: glocke(f, m(tt / d), .75) + .28 * glocke(f, m(tt / d) * 2.6, .7), 512); return wandern(y * np.exp(-((u - .55) / .2) ** 2) * np.clip(u / .1, 0, 1) * np.clip((1 - u) / .1, 0, 1), von * .8, nach * .8)
@reg('zischen')
def zischen(d, R): d = d or .7; t = zeit(d); return wandel(R.standard_normal(len(t)), lambda tt, f: glocke(f, 5200 - 2200 * np.clip(tt / d, 0, 1), .85)) * np.minimum(1, t / .015) * np.exp(-t / (d * .4)) * np.clip((d - t) / .05, 0, 1)
@reg('schritte')
def schritte(d, R, n=None, tempo=2.0, boden='asphalt'):
    """boden asphalt | holz | kies | nass | wiese | fliesen; tempo Schritte je Sekunde (rennen etwa 3.4)"""
    n = n or max(1, int((d or 2) * tempo)); d = d or (n - 1) / tempo + .35; y = np.zeros(N(d)); m = .16
    for i in range(n):
        t = zeit(m); g = .85 + .3 * R.random(); s = np.zeros(len(t)); r = R.standard_normal(len(t))
        for a, q in ((0, 1), (.052, .5)):  # Ferse, Ballen
            k = np.zeros(len(t)); h = {'asphalt': lambda: 1.0 * bp(r, 180, 900) * stoss(m, .0008, .011) + .4 * bp(r, 1500, 5000, 1) * stoss(m, .0005, .008), 'fliesen': lambda: .8 * bp(r, 500, 2400) * stoss(m, .0003, .008) + moden(m, [820, 1450], .008), 'holz': lambda: moden(m, [128, 215, 340, 610], [.03, .025, .018, .01], [1, .8, .6, .3], R) + .5 * lp(r, 900) * stoss(m, .0008, .01), 'kies': lambda: .7 * bp(r, 900, 6000) * stoss(m, .004, .03) * np.clip(wackel(len(t), R, 130), 0, 2), 'nass': lambda: .8 * bp(r, 350, 1500) * stoss(m, .001, .014) + .5 * bp(r, 2500, 9000) * stoss(m, .006, .03), 'wiese': lambda: .7 * bp(r, 250, 2200) * stoss(m, .008, .03)}[boden](); dazu(k, h, a); s += q * k
        dazu(y, s, i / tempo + .012 * R.standard_normal() * (i > 0), g * (1 if i % 2 else .88))
    return y
@reg('stempel')
def stempel(d, R):
    """Knall des Stempels: Holz auf Papier, Tisch bebt nach, kurzes Federklacken"""
    d = d or .55; t = zeit(d); n = len(t); y = 1.3 * ton(82 + 130 * np.exp(-t / .016)) * np.exp(-t / .05) + 2.4 * bp(R.standard_normal(n), 220, 1500, 1) * stoss(d, .0004, .02) + .7 * hp(R.standard_normal(n), 2200) * stoss(d, .0002, .005) + moden(d, [196, 342, 565, 890], [.05, .035, .02, .012], [1, .8, .6, .4]); dazu(y, _schnapp(R, 1900), .1, .16); return hall(saettige(y * .6, 1.4), .32, .2, R, 3500)[:N(d)]
@reg('hammer', 'richterhammer')
def hammer(d, R, n=3, abstand=.3):
    """Holzhammer auf Klotz im Gerichtssaal"""
    d = d or n * abstand + .6; y = np.zeros(N(d))
    for i in range(n): dazu(y, moden(.3, np.array([238, 512, 905, 1390, 2240]) * (1 + .01 * R.standard_normal(5)), [.05, .034, .022, .013, .008], [1, 1, .8, .5, .35], R) + 1.1 * bp(R.standard_normal(N(.3)), 300, 3800, 1) * stoss(.3, .0003, .006), i * abstand, 1 - .08 * i)
    return hall(y, 1.0, .3, R, 3200)[:N(d)]
@reg('plopp')
def plopp(d, R, hoehe=1.0): d = d or .13; t = zeit(d); f = hoehe * (330 + 760 * (1 - np.exp(-t / .03))); return ton(f) * stoss(d, .003, .028) + .2 * lp(R.standard_normal(len(t)), 900) * np.exp(-t / .006)
@reg('boing')
def boing(d, R, hoehe=1.0):
    """gezupfte Feder: Tonhoehe schwingt, wird enger und klingt aus"""
    d = d or .9; t = zeit(d); w = 10 + 7 * t / d; f = hoehe * 165 * (1 + .55 * np.exp(-t / .07)) * (1 + .3 * np.exp(-t / .32) * np.sin(TAU * np.cumsum(w) / SR)); y = sum(a * ton(f * k) for k, a in ((1, 1), (2.02, .6), (3.1, .42), (5.3, .22), (7.9, .1))); return y * stoss(d, .002, d * .3)
@reg('sturzpfeifen')
def sturz(d, R): d = d or 1.3; t = zeit(d); u = t / d; f = 2350 * np.exp(-1.5 * u ** 1.4) * (1 + .012 * np.sin(TAU * 6.5 * t)); return (ton(f) + .12 * ton(2 * f) + .06 * bp(R.standard_normal(len(t)), 900, 3000)) * np.minimum(1, t / .06) * np.clip((1 - u) / .04, 0, 1) * (.6 + .4 * u)
@reg('metallklaue', 'einrasten', 'parkkralle')
def klaue(d, R, zaehne=5):
    """Ratsche wird schneller, dann rastet das schwere Schloss ein"""
    d = d or .95; y = np.zeros(N(d)); a = 0
    for i in range(zaehne): dazu(y, zus(_schnapp(R, 1450 * (1 + .03 * i), .06), .35 * _blech(R, 900, .08)), a, .5); a += .085 * .88 ** i
    a += .05; dazu(y, zus(1.5 * moden(.2, [92, 160], [.04, .03]), _schnapp(R, 640, .08)), a, 1); dazu(y, moden(.8, np.array([318, 547, 884, 1291, 1862, 2570]) * (1 + .01 * R.standard_normal(6)), [.13, .12, .09, .07, .05, .03], [1, .9, .75, .55, .4, .25], R), a, .55); return hall(y, .4, .16, R, 5000)[:N(d) + N(.15)]
@reg('klick')
def klick(d, R, hoehe=1.0): return _schnapp(R, 1700 * hoehe, d or .06)
@reg('magnet')
def magnet(d, R): d = d or .25; y = np.zeros(N(d)); dazu(y, zus(_schnapp(R, 1150, .07), moden(.1, [240, 420], .015)), 0, 1); dazu(y, _schnapp(R, 1500, .05), .035, .4); return y
@reg('holzbruch', 'zaun')
def holzbruch(d, R):
    d = d or .7; y = np.zeros(N(d))
    for i in range(16): a = .28 * R.random() ** 1.7; dazu(y, moden(.12, 260 * 2 ** (R.random() * 2.6) * np.array([1, 1.7, 2.6]), .012, [1, .7, .4], R) + bp(R.standard_normal(N(.12)), 700, 5000) * stoss(.12, .0003, .007), a, (.3 + R.random()) * np.exp(-a / .15))
    return y + .9 * lp(R.standard_normal(len(y)), 300) * np.exp(-zeit(d) / .05)

# ---------------------------------------------------------------- Geld, Papier, Buero
def _papierkorn(R, d=.03, m=4200): return wandel(R.standard_normal(N(d)), lambda tt, f: glocke(f, m * 2 ** (R.random() * 1.2 - .6), .8), 256) * stoss(d, .0015, d / 4)
@reg('geldrascheln')
def geld(d, R, art='schwall'):
    """art schwall (Scheine fallen in Massen) | zaehlen (Buendel wird durchgeblaettert)"""
    d = d or (1.6 if art == 'schwall' else .7); n = N(d); t = zeit(d); y = np.zeros(n)
    if art == 'zaehlen':
        a = 0
        while a < d - .04: dazu(y, _papierkorn(R, .03, 3400 + 1400 * a / d), a, .7 + .5 * R.random()); a += .034 - .016 * a / d
        return y + .08 * bp(R.standard_normal(n), 1500, 6000) * np.minimum(1, t / .05)
    for i in range(int(d * 95)): a = d * R.random() ** 1.15; dazu(y, _papierkorn(R, .02 + .05 * R.random(), 3600), a, (.25 + R.random() ** 2) * (1 - .6 * a / d))
    return breit(y, np.roll(y, 380)) + .16 * np.stack([bp(R.standard_normal(n), 1200, 7000, 1) for _ in (0, 1)], 1) * (np.exp(-((t / d - .3) / .3) ** 2) * (1 + .3 * wackel(n, R, 12)))[:, None]
@reg('papier')
def papier(d, R, art='blatt'):
    """art blatt (Umblaettern) | knuellen | reissen | flattern | auf_tisch"""
    d = d or {'blatt': .4, 'knuellen': .8, 'reissen': .45, 'flattern': .9, 'auf_tisch': .25}[art]; n = N(d); t = zeit(d); u = t / d; r = R.standard_normal(n)
    if art == 'reissen': return wandel(r, lambda tt, f: glocke(f, 2200 + 3200 * np.clip(tt / d, 0, 1), .8)) * (np.clip(wackel(n, R, 220), 0, 3) * .7 + .3) * np.sin(np.pi * u) ** .5
    if art == 'flattern': return bp(r, 900, 6500, 1) * (.5 + .5 * np.sin(TAU * np.cumsum(13 + 5 * wackel(n, R, 3)) / SR)) ** 3 * np.sin(np.pi * u) ** .6
    if art == 'auf_tisch': return bp(r, 700, 5500, 1) * stoss(d, .001, .02) + .8 * lp(R.standard_normal(n), 380) * stoss(d, .001, .015)
    y = np.zeros(n)
    for i in range(int(d * (170 if art == 'knuellen' else 60))): a = (d - .03) * R.random(); dazu(y, _papierkorn(R, .008 + .02 * R.random(), 3300), a, (.15 + R.random() ** 3) * np.sin(np.pi * np.clip(a / d, 0, 1)) ** .5)
    return y + (.22 if art == 'blatt' else .05) * bp(r, 900, 6500, 1) * np.exp(-((u - .45) / .22) ** 2)
@reg('kasse')
def kasse(d, R):
    """Ka-tsching: Hebel, Lade faehrt aus, zwei Glockenschlaege, Muenzen"""
    d = d or 1.3; n = N(d); y = np.zeros(n); dazu(y, _schnapp(R, 820, .07), 0, .8); dazu(y, _schnapp(R, 1200, .06), .06, .6); dazu(y, bp(R.standard_normal(N(.16)), 500, 3000) * np.hanning(N(.16)), .07, .3)
    for a, g in ((.13, 1), (.215, .8)): dazu(y, moden(1.0, [2093, 2098, 4180, 5650, 7900, 10900], [.32, .3, .17, .11, .06, .04], [1, .7, .55, .42, .25, .15], R), a, .4 * g); dazu(y, hp(R.standard_normal(N(.02)), 3000) * stoss(.02, .0002, .003), a, .5)
    for i in range(12): dazu(y, moden(.12, 3600 * 2 ** (R.random() * 1.1) * np.array([1, 1.52, 2.24]), .022, [1, .7, .4], R), .2 + .45 * R.random() ** 1.5, .12 * (.4 + R.random()))
    dazu(y, lp(R.standard_normal(N(.1)), 420) * stoss(.1, .001, .02), .21, .9); return y
@reg('glocke', 'klingeln')
def klingeln(d, R, f=2350, n=1): d = d or 1.1; y = np.zeros(N(d)); [dazu(y, moden(d, f * np.array([1, 1.003, 2.41, 3.9, 5.2]), [.3, .28, .15, .08, .05], [1, .35, .5, .3, .15], R) + .5 * hp(R.standard_normal(N(d)), 3500) * stoss(d, .0002, .002), i * .16) for i in range(n)]; return y
@reg('kirchenglocke')
def kirchenglocke(d, R): d = d or 3; f = 220; return hall(moden(d, f * np.array([.5, 1, 1.19, 1.5, 2, 2.52, 3.0, 4.1, 5.4]), [1.6, 1.2, .9, .8, .7, .45, .3, .2, .12], [.5, .7, .6, .4, .8, .4, .35, .25, .15], R), 1.2, .2, R, 3000)[:N(d)]
@reg('telefon', 'telefonklingeln')
def telefon(d, R, art='klassisch'):
    """art klassisch (Schalenglocken) | handy | amt (Freizeichen im Hoerer) | summen (Vibrieren) | buero (Tastentelefon)"""
    d = d or {'klassisch': 1.4, 'handy': 1.5, 'amt': 2, 'summen': .8, 'buero': 1.3}[art]; n = N(d); t = zeit(d); y = np.zeros(n)
    if art == 'klassisch':
        lauf = min(d, 1.0) if d < 2.5 else d; k = 0; a = 0.0; schlag = [moden(.7, f * np.array([1, 1.006, 2.32, 3.25, 4.6]), [.16, .15, .08, .05, .03], [1, .6, .6, .4, .2], np.random.default_rng(4)) + .35 * hp(R.standard_normal(N(.7)), 2500) * stoss(.7, .0002, .002) for f in (1310, 1555)]
        while a < lauf - .03: dazu(y, schlag[k % 2], a, (1 if (a % 3.0) < 1.8 or d < 2.5 else 0) * (.85 + .3 * R.random())); a += .045; k += 1
        return hall(y, .3, .08, R)[:n]
    if art == 'buero':
        for a in np.arange(0, d - .2, .62): dazu(y, np.where((zeit(.42) * 15) % 1 < .5, np.sin(TAU * 770 * zeit(.42)), np.sin(TAU * 1010 * zeit(.42))) * ein_aus(np.ones(N(.42)), .01, .02), a)
        return bp(saettige(y, 2), 500, 5000, 1)
    if art == 'amt': return (np.sin(TAU * 440 * t) + np.sin(TAU * 480 * t)) * bool(1) * lp((t % 3 < 1.6) * 1.0, 60)
    if art == 'summen': return (saege(np.full(n, 162.0) * (1 + .01 * wackel(n, R, 20)), 14, .7) + .5 * bp(R.standard_normal(n), 400, 2500)) * lp(((t % .55) < .36) * 1.0, 40)
    for i, h in enumerate([0, 7, 12, 7, 16, 12, 7, 12]):
        a = i * .125
        for b in (0, 1.05):
            if a + b < d: f = 784 * 2 ** (h / 12); dazu(y, moden(.4, [f, 2 * f, 3.93 * f], [.11, .05, .03], [1, .3, .35]), a + b)
    return y
@reg('tuerklingel')
def tuerklingel(d, R): d = d or 1.5; y = np.zeros(N(d)); [dazu(y, moden(1.4, f * np.array([1, 2.0, 2.76, 5.4]), [.4, .2, .12, .05], [1, .35, .3, .15]) + .25 * hp(R.standard_normal(N(1.4)), 2500) * stoss(1.4, .0002, .002), a) for f, a in ((659.3, 0), (523.3, .42))]; return hall(y, .4, .12, R)[:N(d)]
@reg('faxgeraet')
def fax(d, R):
    """Rufton, Antwortton, Zwitschern, Datenrauschen, Papiervorschub"""
    d = d or 2.6; n = N(d); t = zeit(d); k = d / 2.6; s = lambda a, b: lp(((t >= a * k) & (t < b * k)) * 1.0, 150); bit = np.repeat(R.integers(0, 2, int(d * 300) + 2), SR // 300)[:n]; zw = ton(np.where(bit > 0, 1650.0, 1850.0)); da = bp(R.standard_normal(n), 700, 2700, 2) * (1 + .5 * np.sign(np.sin(TAU * 75 * t))); y = np.sin(TAU * 1100 * t) * s(.05, .42) + np.sin(TAU * 2100 * t) * s(.5, .95) + zw * s(1.0, 1.45) + .9 * da * s(1.5, 2.1); y = bp(y, 400, 3400, 1); mo = (.5 * saege(np.full(n, 210.0), 12, .7) + .6 * bp(R.standard_normal(n), 700, 4000)) * (.6 + .4 * np.sign(np.sin(TAU * 26 * t))); return y * .6 + .35 * mo * s(1.9, 2.58)
@reg('drucker')
def drucker(d, R):
    d = d or 1.6; n = N(d); t = zeit(d); T = .34; u = (t / T) % 1; f = 520 + 260 * np.sin(np.pi * u); y = .35 * saege(f, 12, .8) * np.sin(np.pi * u) ** .4 + .8 * bp(R.standard_normal(n), 1400, 7000, 1) * (.35 + .65 * (np.sin(TAU * 95 * t) > 0)) * np.sin(np.pi * u) ** .5 * .6
    for k in range(int(d / T) + 1): dazu(y, _schnapp(R, 700, .05), k * T, .7)
    return y
@reg('funkgeraet')
def funk(d, R):
    """Knacken, verzerrtes Gequassel ohne verstaendliche Worte, Rauschfahne, Quittungston"""
    d = d or 1.5; n = N(d); t = zeit(d); a, b = .1, d - .34; q = _stimme(d, R, 118, 5.5); y = bp(saettige(q * 2.2, 3), 380, 2800, 3) * ((t > a) & (t < b)) + .16 * bp(R.standard_normal(n), 500, 3200, 2) * (t > .02) * (t < d - .2); r = bp(R.standard_normal(N(.12)), 600, 4200) * ein_aus(np.ones(N(.12)), .001, .01); dazu(y, r[:N(.06)], .02, .5); dazu(y, r, b, .75); dazu(y, _schnapp(R, 1500), .0, .6); dazu(y, np.sin(TAU * 1320 * zeit(.12)) * ein_aus(np.ones(N(.12)), .004, .01), d - .16, .45); return y
def _stimme(d, R, f0=120, silben=5.0):
    """Lallen: Stimmbandimpulse durch wandernde Formanten (keine Worte)"""
    n = N(d); t = zeit(d); f = f0 * (1 + .1 * wackel(n, R, 2.5) + .02 * wackel(n, R, 8)); s = saege(f, 40, .9); h = np.clip(np.sin(TAU * np.cumsum(silben * (1 + .25 * wackel(n, R, 2))) / SR) * .8 + .45, 0, 1) * (wackel(n, R, .9) > -1.0); F1 = 480 + 170 * wackel(n, R, 4.5); F2 = 1450 + 420 * wackel(n, R, 4.5); k = len(t) - 1; ix = lambda tt: np.clip((tt * SR).astype(int), 0, k)
    return wandel(s + .12 * R.standard_normal(n), lambda tt, fr: glocke(fr, np.clip(F1[ix(tt)], 250, 900), .28) + .6 * glocke(fr, np.clip(F2[ix(tt)], 800, 2500), .2) + .16 * glocke(fr, 2700, .2)) * lp(h, 25)
@reg('stoppuhr', 'ticken')
def stoppuhr(d, R, rate=5.0, klick=False):
    """rate Schlaege je Sekunde (Stoppuhr 5, Wanduhr 1); klick: Druecker am Anfang"""
    d = d or 2; y = np.zeros(N(d))
    for i in range(int(d * rate)): dazu(y, moden(.04, (3100 if i % 2 else 2650) * np.array([1, 1.74, 2.6]), .0035, [1, .7, .5], R) + .5 * hp(R.standard_normal(N(.04)), 3500) * stoss(.04, .0002, .0014) + .3 * moden(.04, [620], .005), i / rate + (.09 if klick else 0), .8 if i % 2 else 1)
    if klick: dazu(y, _schnapp(R, 1100), 0, 1.6)
    return y

# ---------------------------------------------------------------- Kamera
def _verschluss(R): y = np.zeros(N(.16)); dazu(y, _schnapp(R, 1250, .05) + .5 * moden(.05, [310], .008), 0, 1); dazu(y, _schnapp(R, 2300, .04), .034, .7); dazu(y, bp(R.standard_normal(N(.05)), 1800, 6500) * np.hanning(N(.05)), .04, .22); dazu(y, _schnapp(R, 1500, .05), .092, .8); return y
@reg('kameraverschluss', 'kamera')
def verschluss(d, R, n=1, abstand=.16): d = d or .2 + (n - 1) * abstand; y = np.zeros(N(d)); [dazu(y, _verschluss(R), i * abstand) for i in range(n)]; return y
@reg('kamerablitz', 'blitz')
def blitz(d, R, laden=True):
    """Ausloeser, Verpuffen der Blitzroehre, danach Aufladepfeifen"""
    d = d or (1.4 if laden else .4); n = N(d); t = zeit(d); y = np.zeros(n); dazu(y, _verschluss(R), 0, .8); a = t - .012; y += np.where(a > 0, 1.1 * lp(R.standard_normal(n), 900) * np.exp(-np.maximum(a, 0) / .012) + .5 * hp(R.standard_normal(n), 3000) * np.exp(-np.maximum(a, 0) / .02), 0)
    if laden: u = np.clip((t - .22) / (d - .3), 0, 1); y += .085 * ton(2600 + 5200 * u ** .7) * np.clip((t - .22) / .1, 0, 1) * (1 - .6 * u) * np.clip((d - t) / .1, 0, 1)
    return y
@reg('aufladen')
def aufladen(d, R): d = d or 1.2; t = zeit(d); u = t / d; f = 700 + 6500 * u ** 1.6; return (ton(f) + .3 * ton(f * 2)) * np.minimum(1, t / .1) * np.clip((d - t) / .04, 0, 1) * (1 - .5 * u)

# ---------------------------------------------------------------- Glas, Wasser, Feuer
@reg('glasbruch')
def glasbruch(d, R, gross=True):
    d = d or (1.5 if gross else .8); n = N(d); y = 1.2 * hp(R.standard_normal(n), 1800, 1) * stoss(d, .0003, .02) + .9 * bp(R.standard_normal(n), 350, 1800) * stoss(d, .0004, .012)
    for i in range(130 if gross else 55): a = (d - .12) * R.random() ** 2.3; dazu(y, _glaskorn(R), a, (.12 + .5 * R.random() ** 2) * (1 - .75 * a / d))
    return hall(y, .25, .1, R, 9000)[:n]
@reg('wasserstrahl', 'wasser')
def wasser(d, R, druck=1.0):
    """Schlauch oder Hydrant; druck 0.3 (Gartenschlauch) .. 2 (Fontaene)"""
    d = d or 2; n = N(d); y = np.zeros((n, 2)); t = zeit(d)
    for c in (0, 1): y[:, c] = form(n, R, [(20, -30), (120, -16 + 8 * druck), (400, -3), (1100, 0), (3000, -3), (7000, -9), (18000, -24)]) * (1 + .1 * wackel(n, R, 11))
    for i in range(int(d * 70)): f = 380 * 2 ** (R.random() * 2); m = zeit(.05); b = np.sin(TAU * f * (m + 3 * m * m)) * stoss(.05, .002, .01); a = R.random() * d; g = .55 * R.random() ** 2; dazu(y[:, 0], b, a, g); dazu(y[:, 1], b, a + .0004, g)
    return y * np.minimum(1, t / .05)[:, None] * np.clip((d - t) / .12, 0, 1)[:, None]
@reg('platschen', 'spritzer')
def platschen(d, R, gross=1.0):
    d = d or .7; n = N(d); t = zeit(d); y = wandel(R.standard_normal(n), lambda tt, f: glocke(f, 900 + 2600 * np.clip(tt / .2, 0, 1), 1.0)) * stoss(d, .012, .11 * gross) + .9 * lp(R.standard_normal(n), 300) * stoss(d, .004, .035) * gross
    for i in range(26): m = zeit(.05); f = 600 * 2 ** (R.random() * 1.9); a = .08 + (d - .15) * R.random() ** 1.3; dazu(y, np.sin(TAU * f * (m + 4 * m * m)) * stoss(.05, .002, .009), a, .32 * R.random() * (1 - a / d))
    return y
@reg('tropfen')
def tropfen(d, R): d = d or .16; m = zeit(d); return np.sin(TAU * (900 * m + 5200 * m * m)) * stoss(d, .002, .018) + .15 * hp(R.standard_normal(len(m)), 3000) * np.exp(-m / .002)
@reg('feuerstoss', 'fehlzuendung')
def feuerstoss(d, R): d = d or .5; t = zeit(d); n = len(t); y = 1.6 * ton(55 + 70 * np.exp(-t / .02)) * np.exp(-t / .05) + bp(R.standard_normal(n), 150, 2600, 1) * stoss(d, .0008, .035); return hall(saettige(y + .4 * lp(R.standard_normal(n), 800) * np.exp(-t / .16) * np.clip(1 + wackel(n, R, 30), 0, 3), 1.3), .4, .15, R, 3000)[:n]
@reg('dampf')
def dampf(d, R): d = d or 1.2; t = zeit(d); return bp(R.standard_normal(len(t)), 1800, 9000, 1) * (1 + .2 * wackel(len(t), R, 8)) * np.minimum(1, t / .08) * np.clip((d - t) / .4, 0, 1)

# ---------------------------------------------------------------- Betten (in sich geschlossen, beliebig lang)
@reg('regen')
def regen(d, R, art='strasse', staerke=1.0):
    """Schleife. art strasse | autodach (dumpfes Prasseln von innen) | fenster"""
    d = d or 6; n = N(d); P = {'strasse': [(20, -40), (120, -18), (400, -6), (1200, -1), (2800, 0), (6000, -6), (10000, -13), (18000, -28)], 'autodach': [(20, -22), (90, -7), (260, 0), (700, -3), (2000, -10), (6000, -18), (18000, -34)], 'fenster': [(20, -30), (200, -8), (700, -1), (1800, 0), (4500, -9), (18000, -30)]}[art]; y = np.stack([form(n, R, P), form(n, R, P)], 1) * .5; y += .25 * form(n, R, P)[:, None]
    for i in range(int(d * 130 * staerke)):
        f = (320 if art == 'autodach' else 1500) * 2 ** (R.random() * 2); m = N(.03); q = np.exp(-np.arange(m) / SR / (.004 + .004 * R.random())) * np.sin(TAU * f * np.arange(m) / SR); a = (R.integers(n) + np.arange(m)) % n; g = (.5 + 1.6 * R.random() ** 4) * (1.2 if art == 'autodach' else .7); p = R.random(); y[a, 0] += q * g * np.sqrt(1 - p); y[a, 1] += q * g * np.sqrt(p)
    return y
@reg('donner')
def donner(d, R, fern=1.0):
    d = d or 4.5; n = N(d); t = zeit(d); h = sum(g * np.exp(-((t - a * d) / (b * d)) ** 2) for a, b, g in ((.12, .05, 1), (.22, .08, .8), (.38, .1, .6), (.55, .14, .35))); h *= np.clip(1 + .5 * wackel(n, R, 7), .1, 3); y = np.stack([form(n, R, [(20, -14), (45, -3), (90, 0), (190, -4 - 3 * min(fern, 1)), (420, -13 - 6 * min(fern, 1)), (1200, -30), (4000, -52), (18000, -80)]) for _ in (0, 1)], 1) + .6 * form(n, R, [(20, -12), (60, 0), (140, -2), (300, -12), (1000, -36), (18000, -80)])[:, None]; return y * (h * np.minimum(1, t / .15) * np.clip((d - t) / (.3 * d), 0, 1))[:, None]
@reg('gemurmel')
def gemurmel(d, R, leute=14):
    d = d or 4; y = np.zeros((N(d), 2))
    for i in range(leute): s = _stimme(d, R, R.choice([105, 120, 135, 190, 215]) * (1 + .08 * R.standard_normal()), 4.3 + 1.6 * R.random()); y += wandern(s * (.5 + .7 * R.random()), R.random() * 1.8 - .9)
    return hall(lp(y, 3200, 1), .6, .35, R, 2500)[:N(d)]
@reg('vogelzwitschern', 'voegel')
def voegel(d, R, dichte=1.0):
    d = d or 4; y = np.zeros((N(d), 2)); a = .1
    while a < d - .3:
        art = R.integers(4); f0 = 2700 + 2300 * R.random(); g = .25 + .75 * R.random(); p = R.random() * 1.7 - .85; m = R.integers(2, 7); b = a
        for k in range(m):
            L = [.055, .09, .13, .05][art]; t = zeit(L); u = t / L; f = f0 * [1 + .28 * u, 1.25 - .35 * u, 1 + .16 * np.sin(np.pi * u) + .02 * np.sin(TAU * 38 * t), 1 + .22 * (k % 2) * np.ones_like(u)][art]; s = (ton(f) + .12 * ton(2 * f)) * np.sin(np.pi * u) ** .8
            if b < d: z = wandern(s, p); dazu(y, z, b, g)
            b += L + [.03, .07, .05, .045][art]
        a += (.35 + 1.1 * R.random()) / dichte
    return hall(y, .7, .28, R, 7000)[:N(d)]
@reg('grillen')
def grillen(d, R):
    d = d or 4; n = N(d); t = zeit(d); y = np.zeros((n, 2))
    for f, T, p, g in ((4350, .62, -.6, 1), (4720, .71, .5, .7), (5150, .53, .1, .35)):
        u = (t + R.random()) % T; puls = np.clip(np.sin(TAU * 27 * u), 0, 1) ** .7 * (u < 3 / 27); y += wandern(np.sin(TAU * f * t + .3 * np.sin(TAU * 27 * t)) * lp(puls, 300), p) * g
    return y + .02 * breit(bp(rausch(n, R, .3), 2500, 8000))
@reg('stadtbett', 'stadt')
def stadtbett(d, R):
    d = d or 6; n = N(d); t = zeit(d); P = [(20, -8), (70, 0), (200, -5), (600, -12), (2000, -24), (6000, -38), (18000, -56)]; y = np.stack([form(n, R, P), form(n, R, P)], 1) * .55 + .4 * form(n, R, P)[:, None]
    for i in range(max(1, int(d / 3.2))): a = R.random() * d; b = .5 + .6 * R.random(); s = form(n, R, [(20, -20), (150, -3), (500, 0), (1500, -8), (6000, -30), (18000, -50)]) * np.exp(-((t - a) / b) ** 2); y += wandern(s, -.8, .8) * .5
    return y
@reg('autobahnbett', 'autobahn')
def autobahnbett(d, R):
    d = d or 6; n = N(d); t = zeit(d); P = [(20, -14), (80, -3), (250, 0), (900, -1), (1800, -7), (5000, -20), (18000, -44)]; y = np.stack([form(n, R, P), form(n, R, P)], 1) * .6; a = .2
    while a < d: s = form(n, R, [(20, -20), (200, -6), (900, 0), (2200, -5), (8000, -22), (18000, -44)]) * np.exp(-((t - a) / (.28 + .2 * R.random())) ** 2); w = 1 if R.random() < .5 else -1; y += wandern(s, -w, w) * (.5 + .5 * R.random()); a += .7 + 1.3 * R.random()
    return y
@reg('raumton')
def raumton(d, R): d = d or 5; n = N(d); t = zeit(d); P = [(20, -6), (60, 0), (200, -9), (800, -22), (3000, -34), (18000, -52)]; return np.stack([form(n, R, P), form(n, R, P)], 1) * .7 + .10 * breit(np.sin(TAU * 120 * t) + .4 * np.sin(TAU * 240 * t))
@reg('wind')
def wind(d, R): d = d or 5; n = N(d); c = 420 * 2 ** (.55 * wackel(n, R, .5)); k = n - 1; return breit(wandel(rausch(n, R, .3), lambda tt, f: glocke(f, c[np.clip((tt * SR).astype(int), 0, k)], .5) + .3 * glocke(f, 130, .9), 2048) * (1 + .35 * wackel(n, R, .7)))
@reg('klangteppich')
def teppich(d, R, toene=(329.63, 493.88, 622.25, 880.0)):
    """Sehr leise liegende Toene (e-Moll), wie sie im Original weit unter der Stimme liegen"""
    d = d or 8; n = N(d); t = zeit(d); y = np.zeros((n, 2))
    for i, f in enumerate(toene): h = np.clip(.5 + .6 * np.sin(TAU * t / (6 + 1.7 * i) + R.random() * TAU), 0, 1); y += wandern((np.sin(TAU * f * t) + .3 * np.sin(TAU * f * 1.002 * t) + .12 * np.sin(TAU * 2 * f * t)) * h, (-1) ** i * .5) / (1 + .25 * i)
    return hall(y * np.minimum(1, np.minimum(t / 1.0, (d - t) / 1.0))[:, None], 1.6, .5, R, 3000)[:n]

# ---------------------------------------------------------------- Leute, Tiere, Musikzeichen
@reg('applaus')
def applaus(d, R, leute=45):
    d = d or 2.5; n = N(d); y = np.zeros((n, 2)); h = lambda a: np.clip(a / .25, 0, 1) * np.clip((d - a) / (.35 * d), 0, 1); K = [bp(R.standard_normal(N(.03)), 700 * 2 ** (R.random() * 1.3), 2600 * 2 ** (R.random() * .8), 1) * stoss(.03, .0008, .0055) for _ in range(24)]
    for i in range(leute):
        r = 3.4 + 2 * R.random(); a = R.random() / r; p = R.random(); g = .3 + .7 * R.random(); k = K[i % 24]
        while a < d - .04: s = k * g * h(a) * (.8 + .4 * R.random()); dazu(y[:, 0], s, a, np.sqrt(1 - p)); dazu(y[:, 1], s, a, np.sqrt(p)); a += (1 + .06 * R.standard_normal()) / r
    return hall(y, .8, .3, R, 5000)[:n]
@reg('tada')
def tada(d, R):
    """kurzer Tusch: zwei Blechblaeserakkorde"""
    d = d or 1.35; n = N(d); y = np.zeros(n)
    for a, L, C in ((0, .13, (196, 246.9, 293.7, 392)), (.17, d - .22, (261.6, 329.6, 392, 523.3, 659.3))):
        t = zeit(L); u = t / L
        for f in C:
            for v in (-.004, .003): s = saege(np.full(len(t), f * (1 + v)) * (1 + .004 * np.sin(TAU * 5.5 * t) * np.clip(t / .3, 0, 1)), 24, .9, R); h = np.minimum(1, t / .02) * (.72 + .28 * np.exp(-t / .12)) * np.clip((L - t) / .1, 0, 1); dazu(y, wandel(s, lambda tt, fr: 1 / (1 + (fr / (900 + 2800 * np.exp(-np.maximum(tt, 0) / .16))) ** 2.2)) * h, a, .2)
    b = hp(R.standard_normal(N(d - .17)), 4500) * np.exp(-zeit(d - .17) / .3); dazu(y, b, .17, .16); return hall(y, .7, .25, R, 4500)[:N(d + .35)]
@reg('hund', 'bellen')
def hund(d, R, n=2):
    d = d or n * .34; y = np.zeros(N(d))
    for i in range(n): t = zeit(.17); u = t / .17; f = 330 * (1 + .55 * np.sin(np.pi * u) ** 1.2) * (1 + .03 * wackel(len(t), R, 60)); dazu(y, wandel(saettige(saege(f, 22, .6), 1.6) + .5 * R.standard_normal(len(t)), lambda tt, fr: glocke(fr, 850, .5) + .5 * glocke(fr, 1900, .4), 512) * np.minimum(1, t / .008) * (1 - u) ** .8, i * .33, 1 - .1 * i)
    return hall(y, .4, .15, R, 4000)[:N(d) + N(.1)]
@reg('kuss')
def kuss(d, R): d = d or .22; t = zeit(d); return wandel(R.standard_normal(len(t)), lambda tt, f: glocke(f, 1500 + 3500 * np.clip(tt / .09, 0, 1), .45), 256) * np.exp(-((t - .06) / .03) ** 2) * (1 + .8 * np.sin(TAU * 85 * t)) + .5 * dazu(np.zeros(len(t)), plopp(.08, R, 2.2), .095)
@reg('klavier', 'pling')
def klavier(d, R, f=1046.5): d = d or .9; return moden(d, f * np.array([1, 2.003, 3.01, 4.03, 5.06]), [.35, .22, .14, .09, .05], [1, .5, .25, .14, .08]) + .3 * bp(R.standard_normal(N(d)), 300, 2500) * stoss(d, .0004, .008)
@reg('klavierkrach')
def klavierkrach(d, R): d = d or 1.6; y = np.zeros(N(d)); [dazu(y, klavier(d, R, 65 * 2 ** (R.random() * 4)), .03 * R.random(), .3 + .5 * R.random()) for _ in range(14)]; return hall(y + aufprall(d, R, art='dumpf')[:len(y)] * 2 + 0 * y, .9, .25, R, 4000)[:N(d)]
@reg('geige')
def geige(d, R, f=440.0, kratz=.25):
    d = d or .9; n = N(d); t = zeit(d); v = 1 + .007 * np.sin(TAU * 5.6 * t) * np.clip(t / .25, 0, 1) + .003 * wackel(n, R, 40) * (1 + 6 * kratz); s = saege(f * v, 26, 1.0); y = .5 * s + .7 * bp(s, 380, 620, 1) + .5 * bp(s, 1000, 1500, 1) + .5 * bp(s, 2300, 3400, 1) + kratz * bp(R.standard_normal(n), 900, 5000); return y * np.minimum(1, t / .06) * np.clip((d - t) / .09, 0, 1)

# ---------------------------------------------------------------- Pruefung
def kennwerte(x):
    m = x if x.ndim == 1 else x.mean(1); e = np.abs(m); s = e.max(); h = np.sqrt(np.convolve(m ** 2, np.ones(240) / 240, 'same')); a = np.argmax(h > .1 * h.max()); b = np.argmax(h > .9 * h.max()); z = len(h) - np.argmax(h[::-1] > .03 * h.max()); P = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / SR)
    return dict(dauer=len(m) / SR, hoerbar=z / SR, schwerpunkt=(f * P).sum() / P.sum(), anschlag_ms=(b - a) / SR * 1000, spitze_dB=20 * np.log10(s + 1e-9), pegel_dB=lautheit(x), gleichanteil=abs(m.mean()))
if __name__ == '__main__':
    import os
    if len(sys.argv) > 1 and sys.argv[1] == 'pruef':
        L = sys.argv[2:] or list(dict.fromkeys(NAMEN)); ges = set()
        for n in L:
            if n.split('+')[0] in NAMEN and (NAMEN[n.split('+')[0]] not in ges or sys.argv[2:]): ges.add(NAMEN[n]); k = kennwerte(klang(n)); print(f"{n:18s} Dauer {k['dauer']:5.2f} s  hoerbar {k['hoerbar']:5.2f}  Schwerpunkt {k['schwerpunkt']:6.0f} Hz  Anschlag {k['anschlag_ms']:6.1f} ms  Spitze {k['spitze_dB']:5.1f} dB  Pegel {k['pegel_dB']:5.1f}")
    elif len(sys.argv) > 1:  # python3 geraeusche.py <name> ziel.wav
        import soundfile as sf
        sf.write(sys.argv[2], klang(sys.argv[1]), SR)
    else: print(' '.join(sorted(NAMEN)))
