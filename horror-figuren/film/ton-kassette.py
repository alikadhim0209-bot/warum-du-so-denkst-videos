"""Ton fuer "Die Kassette": Stimmen, Geraeusche von ElevenLabs, Musik vom Nutzer. Nichts wird selbst erzeugt, nur nachbearbeitet.  python3 ton-kassette.py <build> -> roh.wav
Klaenge: privates Repo claude-ai, klaenge/ und klaenge-nutzer/ (KLAENGE=<ordner>), dazu vier eigene in <build>/klaenge, session_id:
kassette_einlegen 47N4yeIbgkKrph0AWEPR, taste_rekorder JGom2K1nfrLVZv0a7r21, schritt_schleifend UwpML4KVXE7Go17Pgt7l, schritte_leicht YliLtmOwuleXEeAdTaUr"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(29)
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge'); ND = KD + '-nutzer'
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d; schwarz = next(t for t, o in SZ if o == 'schwarz')
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
    return x
def glatt(x, ms): n = int(ms*SR/1000); k = np.hanning(n); return fftconvolve(np.pad(x, (n, n), 'edge'), k/k.sum(), 'same')[n:-n]
def kurve(p): p = np.array(p, float); return np.interp(T, p[:, 0], p[:, 1])
zeit = lambda d: np.arange(int(d*SR))/SR
fx = np.zeros((N, 2)); mus = np.zeros((N, 2))
def leg(t, x, g=1, pan=0, ziel=None):
    ziel = fx if ziel is None else ziel; i = max(0, int(t*SR)); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414
    ziel[i:i+len(x)] += x*g
_h = {}
def hall(x, d=.7, hell=4500, g=.25):   # Raumhall (Nachbearbeitung)
    if (d, hell) not in _h: h = filt(np.random.default_rng(len(_h)).standard_normal(int(d*SR))*np.exp(-zeit(d)*6.9/d), 180, hell); _h[d, hell] = h/np.sqrt((h**2).sum())
    return x + g*fftconvolve(x, _h[d, hell])[:len(x)]
lang = lambda x, d: np.pad(x, (0, int(d*SR)))
def lade(n):
    x, r = sf.read(next(p for p in (f'{B}/klaenge/{n}.wav', f'{KD}/{n}.ogg') if os.path.exists(p))); x = x.mean(1) if x.ndim > 1 else x
    return x if r == SR else np.interp(np.arange(0, len(x), r/SR), np.arange(len(x)), x)
KL = {}
def klang(n, v=0., b=None, tempo=1., aus=.05, an=True):
    if n not in KL: KL[n] = lade(n)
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
# ---- Zeiten (gleich wie in web/film-kassette.js)
E0 = a('EIN'); LIEGT = E0 + 1.45; ZU = E0 + 2.50; DRUCK = E0 + 3.50; STOPP = a('AUS', .30); TAKT = dict(TRITT1=(.30, .36, 5), TRITT2=(.30, .50, 4), TRITT3=(.55, .90, 5))
# ---- Stimmen: Oma klingt nach altem Tonband (enger Klang, Gleichlaufschwankungen, leichte Uebersteuerung)
eier = np.cumsum(.0022*np.sin(2*np.pi*.7*T) + .0012*np.sin(2*np.pi*5.3*T + 1) + .0009*np.sin(2*np.pi*.23*T + 2))/SR*1.0
def tonband(x, staerke=1.): y = np.interp(T + eier*staerke*.9, T, x); y = filt(y, 170, 4300, 3); y = y + .35*filt(y, 900, 2600); y = np.tanh(y*2.6)/2.1; return y*(1 - .10*np.clip(np.sin(2*np.pi*.43*T)*np.sin(2*np.pi*.17*T + 2), 0, 1))
st = np.zeros((N, 2)); PAN = dict(jule=-.12, tom=.12, oma=0)
for n in PAN:
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x)))
    if n == 'oma': y = hall(tonband(x), .28, 3000, .07); i = int(a('O7', -.2)*SR); y[i:] += (filt(x, None, 380)*.35)[i:]
    else:
        y = hall(x, .34, 3600, .09); i0, i1 = int(a('T4', -.2)*SR), int(e('T4', .9)*SR)
        if n == 'tom': y[i0:i1] = hall(x, 1.5, 2600, .42)[i0:i1]   # ruft ins Treppenhaus
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
# ---- Raum: leiser Wind ums Dach bis zum Bandstopp; Bandrauschen nur, solange das Band laeuft
def flaeche(n, von, bis, db, lo, hi, ein, aus, s):   # lange Aufnahme, Stuecke weich ueberblendet
    x = filt(lade(n), lo, hi); x = x/np.sqrt((x**2).mean())*10**(db/20); m_ = int((bis - von)*SR); u = int(1.5*SR); y = np.zeros(m_ + len(x)); i = 0; q = int((s*5.3 % 6)*SR) % max(1, len(x) - 4*u)
    while i < m_: c = x[q:].copy(); c[-u:] *= np.sqrt(np.linspace(1, 0, u)); c[:u] *= np.sqrt(np.linspace(0, 1, u)) if i else 1; y[i:i + len(c)] += c[:len(y) - i]; i += len(c) - u; q = 0
    y = y[:m_]; k1, k2 = int(ein*SR), int(aus*SR); y[:k1] *= np.linspace(0, 1, k1); y[-k2:] *= np.linspace(1, 0, k2); return y
r = np.zeros((N, 2))
for s in (0, 1):
    for n, v, b, db, lo, hi, ein, aus in (('wind', 0, STOPP, -50, 80, 380, 2.5, .05), ('turm_rauschen', DRUCK + .05, STOPP, -56, 900, 6000, .15, .03)): x = flaeche(n, v, b, db, lo, hi, ein, aus, s + 1); i = int(v*SR); x = x[:N - i]; r[i:i + len(x), s] += x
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
leg(.0, knarz(.8, 70, 45), .10, -.5)
for k, d in (('J0', -.12), ('T0', -.25), ('J2', -.35), ('J3', -.55), ('J4', -.5), ('T7', -.4), ('J7', -.2)): leg(max(0, a(k, d)), atem(.42, wer='frau' if k[0] == 'J' else 'mann'), .060)
leg(w('J0', 2) - .1, plast(), .14, -.2); leg(w('T0', 1), schlag(46, 1.4, .15), .24); leg(a('T2', -.15), stoff(.3), .10, .2); leg(a('J1', -.25), stoff(.4), .10, -.2)
leg(E0 + .02, stoff(.5), .16, -.1); leg(E0 + .05, plast(.8), 0.54); leg(E0 + .36, taste(1.3), 0.36); leg(E0 + 1.28, plast(.9), 0.50); leg(LIEGT + .08, taste(1.2), 0.54); leg(LIEGT + .09, plast(.6), 0.40)
leg(ZU - .02, taste(1.0), 0.83); leg(ZU, plast(), 0.54); leg(DRUCK - .02, taste(.75), .62); leg(DRUCK + .02, schlag(50, 1.2, .2), .26)
leg(w('O0', 5) - .05, schlag(40, 2.2, .25), .42); leg(w('O0', 8) - .04, schlag(38, 1.8, .3), .34)
leg(a('O1', -.08), schlag(42, 1.8, .2), .30); leg(w('O2', 0) - .05, schlag(38, 2.3, .5), .46)
leg(w('O3', 4) - .05, schlag(36, 2.3, .4), .44)
leg(a('KNARZ', .02), knarz(.95, 88, 38), .62, .35); leg(a('KNARZ', .05), schlag(40, 2.0, .3), .42); leg(a('KNARZ', .86), klack(1500), .22, .2)
leg(a('KNARZ', .75), stoff(.4), .20, .2)
for k in range(5): leg(a('KNARZ', 1.02) + k*.40, tritt(4), .20, .1); leg(a('KNARZ', 1.12) + k*.40, knarz(.16, 80, 50), .07 + .03*(k % 2), .1)
leg(a('SUCH', .1), hall(lang(klang('wassertropfen_1', 0, 1.2, 1., .4), 1.), 1.6, 3000, .8), .10, .3); leg(a('SUCH', .95), hall(lang(klang('wassertropfen_2', 0, 1.2, 1., .4), 1.), 1.6, 3000, .8), .08, -.1)   # tief unten im Haus
leg(a('T5', -.05), atem(.6, wer='mann'), .08, .1)
leg(w('O4', 1) - .05, schlag(36, 2.4, .5), .42); leg(e('O4', .1), knarz(.7, 46, 28), .30, -.35)
leg(w('O5', 11) - .05, schlag(38, 2.0, .3), .36); leg(w('O5', 16) - .1, tritt(3), .26, -.4); leg(w('O5', 19) - .1, stoff(.5), .16, .2); leg(w('O5', 20) - .05, schlag(42, 1.6, .2), .26)
leg(a('O6', -.05), schlag(42, 1.8, .15), .22)
for key, art, g in (('TRITT1', 1, 1.05), ('TRITT2', 2, .56), ('TRITT3', 3, .66)):
    o, s, n = TAKT[key]
    for k in range(n):
        leg(a(key, o) + k*s, auf_band(tritt(art)), g*(.9 + .2*R.random())); leg(a(key, o + .05) + k*s, auf_band(knarz(.30 if art < 3 else .55, 85, 45)), .10 if art < 3 else .24)
leg(a('TRITT3', .5), schlag(34, 3.0, .4), .50)
leg(w('T7', 5) - .05, schlag(38, 2.0, .3), .36); leg(w('O7', 3) - .05, schlag(34, 2.8, .7), .50)
leg(w('O7', 5) - .05, schlag(34, 2.6, .5), .42)
leg(STOPP - .01, taste(.6), .95); leg(STOPP + .02, hall(lang(klack(500, .1), 1.0), 1.4, 2600, .6), .30)
# danach fast Stille: ein echter Schritt im Raum, Atem direkt hinter ihnen
leg(a('AUS', .92), tritt(3), .50, -.1); leg(a('AUS', .98), knarz(.95, 52, 26), .52, -.15); leg(a('AUS', 1.55), filt(atem(1.15, wer='mann'), None, 1800), .60, .1)
tq = a('AUS', 1.0); dq = schwarz - tq; sp = klang('spannung_steigt', 0, None, 1., .02, False); sp = sp[:np.abs(sp).argmax() + 1][-int(dq*SR):]; leg(schwarz - len(sp)/SR, sp*np.linspace(0, 1, len(sp))**1.5, .30)
leg(schwarz - .02, hall(lang(filt(klang('schreck', 0, None, .9, .4), None, 5000), 1.2), 1.8, 2400, .3), .42); leg(schwarz, schlag(34, 3.0, .6), .78); leg(schwarz + 1.55, tritt(3), .20, .35); leg(schwarz + 2.45, tritt(3), .26, 0)
# ---- Herzschlag
HZ = [klang('herzschlag', 0, .27, 1., .06), klang('herzschlag', .28, .60, 1., .1)]
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .2: q = (t - v)/(b - v); [leg(t + o, HZ[o > 0], g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*q
herz(a('J2'), a('T3', .4), .95, .85, .15, .24); herz(a('KNARZ', .8), a('J4'), .92, .68, .20, .36); herz(a('J7', -1.2), STOPP, .86, .56, .24, .50); herz(STOPP + .4, schwarz - .1, .62, .46, .34, .56)
# ---- Musik: Stuecke des Nutzers, dazu Omas Wiegenlied aus einer einzigen Klavieraufnahme (andere Tonhoehen)
STUECK = {k: next(os.path.join(ND, f) for f in sorted(os.listdir(ND)) if f.startswith(v)) for k, v in dict(doppel='Doppelg', unten='The_Sound_From', steigt='Suspense_Sound', horror='Horror_Music').items()}
def stueck(v, b, name, ab, db, ein=2., aus=2.):   # Musik von v bis b ab Sekunde ab, Lautheit geglaettet und auf db gesetzt
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ab), '-t', str(b - v), '-i', STUECK[name], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
    assert len(x) > (b - v - .1)*SR, (name, ab); x = np.stack([filt(x[:, c], 40, 5500) for c in (0, 1)], 1); h = 480; k = len(x)//h; q = (x[:k*h]**2).mean(1).reshape(k, h).mean(1); f = np.hanning(401); f /= f.sum(); p = np.sqrt(np.convolve(np.pad(q, 200, mode='edge'), f, 'valid') + 1e-9)
    x *= np.interp(np.arange(len(x)), np.arange(k)*h, (p/np.median(p))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean()); n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; i = int(v*SR); x = x[:N - i]; mus[i:i + len(x)] += x
for q in [(1.2, E0, 'doppel', 255, -39, 4, 1.5), (w('O0', 5), a('T2', .2), 'doppel', 568, -37, .8, 1.2), (a('O1'), a('O2', -.05), 'unten', 14, -38, 2, .3), (w('O2', 0), a('O3', .2), 'horror', 0, -36, .3, 1.5), (w('O3', 4), a('KNARZ'), 'steigt', 20, -36, .5, .03),
          (a('KNARZ', .9), a('T4', -.05), 'steigt', 52, -36, .5, .3), (a('SUCH'), a('O4', .3), 'unten', 62, -38, 1.5, .3), (w('O4', 1), a('O6', -.1), 'doppel', 382, -37, .3, 2.), (a('TRITT3', 1.4), a('O7', -.05), 'steigt', 78, -34, 2.5, .3), (w('O7', 3), STOPP, 'steigt', 108, -32, .4, .01)]: stueck(*q)
def klavier(f, d=2.6): return klang('klavier_ton', 0, d*f/425.3, f/425.3, .9)
lied = [(440, 0), (523.3, .5), (493.9, 1.0), (440, 1.5), (392, 2.0), (349.2, 2.75), (329.6, 3.25)]
def wiege(t, g, tempo=1.): [leg(t + o*tempo, hall(lang(klavier(f), .6), 1.6, 5200, .4), g, .25, mus) for f, o in lied]
wiege(a('J1', -.4), .045); wiege(a('O3', -.3), .040); wiege(a('O5', .1), .040, 1.15); wiege(a('O7', -.5), .045, 1.2)
for o, f in ((.95, 440), (1.6, 523.3), (2.25, 466)): leg(schwarz + o, hall(lang(klavier(f*.955), .4), 1.8, 4200, .5), .07)
# ---- Mischung: je Satz so weit absenken, dass die Stimme klar darueber liegt
nl = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); b1 = lambda x: filt(x.mean(1), 300, 4000); SATZ = [z for z in Z.values() if z.get('w')]; an = int(1.5*SR); grund = mus + r; grund[:an] *= np.linspace(0, 1, an)[:, None]; q1 = b1(st)
def senke(x, ziel, tief):
    q2 = b1(x); tk = np.arange(N//480 + 2)*.01; gk = np.ones(len(tk))
    for z in SATZ:
        f = nl(q1[int(z['a']*SR):int(z['b']*SR)]) - nl(q2[int(z['a']*SR):int(z['b']*SR)]) - ziel
        if f < 0: g = 10**(max(f, -tief)/20); gk = np.minimum(gk, np.interp(tk, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, g, g, 1]))
    x *= np.interp(np.arange(N), np.arange(len(gk))*480, gk)[:, None]
senke(grund, 22, 14); senke(fx, 16, 9)
m = st*.95 + grund + fx; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.4)/1.4; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT')
ja = np.zeros(N, bool); [ja.__setitem__(slice(int(z['a']*SR), int(z['b']*SR)), True) for z in SATZ]; g2 = b1(grund); lv = nl(st.mean(1)[ja]); pause = [nl(grund.mean(1)[i:i + SR]) for i in range(0, N - SR, SR//4) if not ja[i:i + SR].any()]
print('Stimme %.1f dB, Musik+Raum %.1f, Geraeusche %.1f, Spitze %.2f' % (nl(st), nl(grund), nl(fx), np.abs(m).max())); print('lauteste Pause Musik+Raum: %.0f dB unter der Stimme' % (lv - max(pause)))
print('Abstand Stimme zu Musik+Raum / Geraeuschen:', ' '.join(f"{k}:{nl(q1[u:v]) - nl(g2[u:v]):.0f}/{nl(q1[u:v]) - nl(b1(fx)[u:v]):.0f}" for k, z in Z.items() if z.get('w') for u, v in [(int(z['a']*SR), int(z['b']*SR))]))
