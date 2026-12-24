"""Ton fuer "Elternabend": Stimmen, echte Geraeusche und Musik des Nutzers. Alle Klaenge stammen aus ElevenLabs (klaenge/) oder vom Nutzer (klaenge-nutzer/); nichts wird selbst erzeugt, nur bearbeitet (Hall, Filter, Blenden, Tonhoehe).
KLAENGE=<ordner[:ordner2]> NUTZER=<ordner> python3 ton-elternabend.py <build> -> roh.wav"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge').split(':'); ND = os.environ.get('NUTZER', '/home/user/claude-ai/klaenge-nutzer')
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i: Z[k]['w'][i]['a']; schwarz = next(t for t, o in SZ if o == 'schwarz'); licht = a('LICHT', .34)
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def glatt(x, ms): n = int(ms*SR/1000); k = np.hanning(n); return fftconvolve(np.pad(x, (n, n), 'edge'), k/k.sum(), 'same')[n:-n]
def kurve(p): p = np.array(p, float); return np.interp(T, p[:, 0], p[:, 1])
pegel = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
fx, mus, bett = (np.zeros((N, 2)) for _ in range(3))
def leg(t, x, g=1, pan=0, ziel=None):
    ziel = fx if ziel is None else ziel; i = max(0, int(t*SR)); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414
    ziel[i:i+len(x)] += x*g
_h = {}
def hall(x, d=.7, hell=4500, g=.12):   # Nachhall des Raumes
    if (d, hell) not in _h: z = np.arange(int(d*SR))/SR; h = filt(np.random.default_rng(len(_h) + 5).standard_normal(len(z))*np.exp(-z*6.9/d), 180, hell); _h[d, hell] = h/np.sqrt((h**2).sum())
    x = np.pad(x, (0, int(d*.6*SR))); return x + g*fftconvolve(x, _h[d, hell])[:len(x)]
# ---- Aufnahmen: Ausschnitt von..bis (s), Tempo/Tonhoehe v, Spitze 1
AUF = {}; ZAE = {}
def K(name, von=0, bis=None, v=1., lo=None, hi=None, ein=.003, aus=.05):
    if name not in AUF:
        p = next((f'{d}/{n}{x}' for d in KD for n in (name, 'klassentreffen_' + name) for x in ('.wav', '.ogg') if os.path.exists(f'{d}/{n}{x}')), None); assert p, 'Klang fehlt: ' + name
        x, sr = sf.read(p); x = x.mean(1) if x.ndim > 1 else x; AUF[name] = x if sr == SR else np.interp(np.arange(0, len(x), sr/SR), np.arange(len(x)), x)
    x = AUF[name][int(von*SR):int(bis*SR) if bis else None]; x = np.interp(np.arange(0, len(x) - 1, v), np.arange(len(x)), x); x = filt(x, lo, hi); n, m = max(1, int(ein*SR)), max(1, int(min(aus, len(x)/SR/2)*SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m)**1.5
    return x/np.abs(x).max()
def dran(name, liste): ZAE[name] = ZAE.get(name, -1) + 1; return liste[ZAE[name] % len(liste)]   # reihum: nie zweimal hintereinander dieselbe Stelle
def schlag(v=1., d=1.8, hell=1500): return K('schlag_tief', .04, .04 + d*v, v, None, hell, aus=d*.45)
def stoff(d): o = dran('stoff', (.05, 1.20, 1.85, .75)); return K('stoff', o, o + d, ein=.08, aus=.15)
def atem(d, wer='mann'): o = dran('atem' + wer, dict(mann=(.75, 2.4), frau=(.10, 1.55))[wer]); return K('atem_' + wer, o, o + d + .35, ein=.10, aus=.3)
def klopf(): o = dran('klopf', (.0, .62, 1.26)); return hall(K('klopfen', o, o + .34), .4, 3000)
def schritt(ort='holz'): o = dran(ort, dict(holz=(1.06, 2.04, 3.04, 4.00, 5.02, 7.00, 7.94, 8.88), flur=(1.46, 2.10, 2.78, 3.44, 4.12, 4.80, 5.52, 6.90, 7.54, 8.22, 8.92, 9.64, 10.38))[ort]); return K('schritte_' + ort, o, o + .52, aus=.2)
def klinke(): return hall(K('klinke_ruettelt', .88, 1.17, lo=90, aus=.08), .5, 4000, .15)
def ruettel(): o = dran('ruettel', (1.36, 2.08, 1.72, 2.64, 1.18, 3.02)); return K('klinke_ruettelt', o, o + .19, lo=90, aus=.05)
def papier(): return K('papier', 0, .62, dran('papier', (.95, 1.12, .86)), 300, ein=.02, aus=.2)
def faust(): o = dran('faust', (.33, .72, 1.08, 1.48, 1.83, 2.23, 2.63)); return hall(K('faust_tuer', o, o + .33, aus=.12), .7, 1800)
# ---- Stimmen: hinter der Scheibe klingt Frau Albers dumpfer (bleibt aber gut verstaendlich)
st = np.zeros((N, 2)); PAN = dict(lehrerin=-.08, mann=.10, kommissarin=.0); tuer = kurve([[0, 0], [a('ZU', .2), 0], [a('ZU', .22), 1], [D, 1]]); raum12 = kurve([[0, 0], [a('KLINKE', 1.6), 0], [a('M8', -.1), 1], [D, 1]])
for n in PAN:
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x))); y = hall(x, .38, 4200, .11)[:N]
    if n == 'lehrerin': y = y*(1 - tuer) + (hall(filt(x, 140, 2600, 1), .5, 2600, .16)[:N]*1.15)*tuer
    else: y = y*(1 - raum12) + hall(x, .75, 3800, .20)[:N]*raum12
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = (1 - np.clip(huelle/.06, 0, 1))[:, None]
# ---- Raum: nur die Wanduhr des Klassenzimmers, kein Dauerrauschen
stille = kurve([[0, .5], [a('L4'), .8], [a('STILLE', .1), 1.0], [a('STILLE', .7), 2.2], [a('L5', .5), 1.3], [a('AUFSTEHEN'), .9], [a('L6', -.5), 1.7], [a('FLUR', -.1), 1.5], [a('FLUR'), 0], [D, 0]])
for k, t in enumerate(np.arange(.5, a('FLUR') - .3, 1.0)): o = 1.04 + (k % 12); leg(t, hall(K('wanduhr', o - .06, o + .30, ein=.02, aus=.15), .3, 5000, .1), .035*stille[int(t*SR)], .0, bett)
# ---- Geraeusche, jedes genau auf der sichtbaren Bewegung
for o in (0, .24, .48): leg(a('KLOPF', .08) + o, klopf(), .32, .25)
for q in (178, 196, 211, 226, 243): leg(q/24, schritt(), .13, .3)
leg(a('SETZEN', .02), K('stuhl_ruecken', .10, .92, 1.6, ein=.02), .14, .2); leg(a('SETZEN', .5), stoff(.35), .14, .2)
leg(a('BILD'), papier(), .10); leg(w('L2', 5) - .15, papier(), .10); leg(a('NOTIZ', .20), K('stift_schreibt', .38, 1.25), .16, -.1)
leg(w('M5', 0) - .1, schlag(.95), .10); leg(a('STILLE', .1), schlag(.85, 2.4, 700), .22); leg(w('M6', 5) - .05, schlag(1.05, 1.4), .13)
leg(a('AUFSTEHEN', .02), K('stuhl_ruecken', .10, .92, 1.5, ein=.02), .42, .2); leg(a('AUFSTEHEN', .10), stoff(.5), .16, .2); leg(a('M7', -.06), schlag(.95, 2.0, 4000), .40)
leg(a('L6', -.75), atem(.5, 'frau'), .07, -.2); leg(w('L6', 7) - .15, schlag(.85, 2.2, 700), .16)
for k, q in enumerate((1415, 1426, 1436, 1446, 1456, 1468, 1479, 1491, 1505)): leg(q/24, hall(schritt('flur'), 1.2, 3600, .2), .26, .1*(1 if k % 2 else -1))
leg(a('FLUR', .3), K('neonroehre', .45, 1.5, aus=.5), .04)
leg(a('KLINKE', .50), klinke(), .32, .1); leg(a('KLINKE', 1.1), hall(K('tuer_knarrt', 1.55, 2.75, 1., 150, ein=.2, aus=.4), 1.0, 2600, .2), .22, .1); leg(a('KLINKE', 1.05), schlag(.85, 2.4, 700), .20)
for q in (1560, 1570, 1580, 1589, 1599): leg(q/24, hall(schritt(), 1.0, 3000, .2), .17)
leg(a('M8', -.45), atem(.45), .05)
knall = lambda v=1.: hall(K('tuer_knallt', .50, None, v), 1.6, 2600, .15)
leg(a('ZU', .22), knall(), .80); leg(a('ZU', .22), schlag(.8, 2.6, 5000), .50); leg(a('ZU', .20), K('schreck'), .30); leg(a('ZU', .36), klinke(), .24, .1); leg(a('ZU', .55), schritt(), .14); letzte = 0
for t in np.arange(a('M9', -.02), e('M9', .05), .0005):   # Faustschlaege genau dann, wenn die Faust die Tuer trifft (sin(15 t) = 0)
    if abs(np.sin(t*15)) < .01 and t - letzte > .15: letzte = t; leg(t, faust(), .36, .2)
for t in np.arange(a('M9', -.1), e('M9'), .30): leg(t, ruettel(), .14, -.1)
for i, k in enumerate((0, 4, 8)): leg(w('L7', k) - .12, schlag(.95 - .05*i, 2.0, 900), .15 + .04*i)
leg(e('L7', -.4), schlag(.8, 2.8, 1500), .26); leg(a('ZEICHNUNG'), papier(), .06); leg(a('M10', -.5), atem(.5), .06); leg(a('VATER', .75), schlag(.8, 2.6, 2500), .36)
for q in (2144, 2154): leg(q/24, filt(schritt('flur'), None, 900), .20)
leg(licht - .02, K('lichtschalter', 0, .4, lo=120), .45, .1); leg(licht, schlag(.85, 2.6, 5000), .46); leg(licht, K('schreck', v=.92), .30); leg(licht + .02, K('neonroehre', .45, 2.4, aus=.9), .08, .2)
for o in (.75, 1.15): leg(a('LICHT') + o, schritt(), .12)
tq = w('K1', 4) - .2; dq = schwarz - tq; leg(tq, K('spannung_steigt', max(0, 4.55 - dq), 4.55, ein=.3, aus=.01), .26); leg(schwarz, knall(.88), .66); leg(schwarz, schlag(.8, 2.8, 5000), .50)
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .6: q = (t - v)/(b - v); leg(t, K('herzschlag', *dran('herz', ((0, .62), (2.74, 3.36), (5.60, 6.22))), hi=900, aus=.2), g0 + (g1 - g0)*q, 0, bett); t += s0 + (s1 - s0)*q
herz(a('L4'), a('AUFSTEHEN'), 1.05, .80, .04, .10); herz(a('L7', -.4), licht, 1.0, .70, .06, .15); herz(a('K1', -.4), schwarz - .2, .85, .66, .07, .13)
# ---- Musik: nur Stuecke des Nutzers, dazu wenige Klaviertoene (eine Aufnahme aus ElevenLabs, andere Tonhoehe)
STUECK = {k: next(os.path.join(ND, f) for f in sorted(os.listdir(ND)) if f.startswith(v)) for k, v in dict(doppel='Doppelg', unten='The_Sound_From', steigt='Suspense_Sound', horror='Horror_Music', jagd='Horror_Chase').items()}
def stueck(v, b, name, ab, db, ein=2., aus=2.):   # Musik von v bis b ab Sekunde ab; Lautheit geglaettet, Mittel auf db
    d = b - v; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ab), '-t', str(d), '-i', STUECK[name], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float); assert len(x) > (d - .1)*SR, (name, ab, d)
    x = filt(x, 40, 5500); h = 480; k = len(x)//h; q = (x[:k*h]**2).mean(1).reshape(k, h).mean(1); f = np.hanning(401); r = np.sqrt(np.convolve(np.pad(q, 200, mode='edge'), f/f.sum(), 'valid') + 1e-9); x *= np.interp(np.arange(len(x)), np.arange(k)*h, (r/np.median(r))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean())
    n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; i = int(v*SR); x = x[:N - i]; mus[i:i + len(x)] += x
for q in [(1.2, a('BILD'), 'doppel', 255, -41, 5, 1.5), (e('BILD', .3), a('STILLE', .1), 'doppel', 322, -40, 4, .3), (a('L5'), a('AUFSTEHEN'), 'steigt', 60, -38, 2, .1), (a('M7', -.05), a('L6', -.3), 'horror', 30, -34, .1, .8), (a('L6'), a('FLUR', -.05), 'doppel', 572, -40, 2, .3),
          (a('FLUR'), a('ZU', .18), 'unten', 14, -38, 1.5, .1), (a('ZU', .3), a('L7', -.4), 'jagd', 24, -34, .1, .7), (a('L7', -.2), a('ZEICHNUNG'), 'steigt', 78, -38, 1.5, .5), (a('M10', -.4), licht - .05, 'steigt', 100, -36, 1.5, .05), (e('LICHT', .2), schwarz - .02, 'doppel', 382, -39, 2, .03)]: stueck(*q)
LIED = [(659, 0), (587, .5), (523, 1.0), (587, 1.5), (659, 2.0)]
def lied(t, g, v=1.):
    for f, o in LIED: leg(t + o*v, hall(K('klavier_ton', 0, 2.2*f/425.3, f/425.3, ein=.002, aus=.9), 1.6, 4200, .3), g, .2, mus)
lied(a('BILD', .1), .030); lied(a('ZEICHNUNG', .1), .040, 1.05); lied(schwarz + 1.1, .11, 1.15)
# ---- Mischung: unter jedem Satz bleibt die Stimme deutlich vorn
fx *= .52 + .48*duck; grund = mus*(.6 + .4*duck) + bett*(.6 + .4*duck); S = [z for z in Z.values() if z.get('w')]; band = lambda x: filt(x.mean(1), 300, 4000)
def senke(x, ziel, tief):
    q1, q2 = band(st), band(x); g = np.ones(N)
    for z in S:
        i, j = int(z['a']*SR), int(z['b']*SR); f = min(pegel(q1[i:j]) - pegel(q2[i:j]) - ziel, pegel(st[i:j]) - pegel(x[i:j]) - (ziel - 2))
        if f < 0: h = 10**(max(f, -tief)/20); g = np.minimum(g, np.interp(T, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, h, h, 1]))
    x *= g[:, None]
r5 = np.sqrt(glatt((grund**2).mean(1), 500).clip(1e-12)); ziel = 10**((pegel(np.concatenate([st[int(z['a']*SR):int(z['b']*SR)] for z in S])*.95) - 15.5)/20); grund *= glatt(np.minimum(1, ziel/r5), 300)[:, None]   # auch in Pausen bleibt der Hintergrund 15 dB darunter
senke(grund, 23, 16); senke(fx, 16, 9); m = st*.95 + grund + fx
an = int(1.2*SR); m[:an] -= (grund[:an])*np.linspace(1, 0, an)[:, None]; m = filt(m, 28); m = np.tanh(m*1.25)/1.25; m[-int(.4*SR):] *= np.linspace(1, 0, int(.4*SR))[:, None]
assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT')
rede = np.zeros(N, bool); [rede.__setitem__(slice(int(z['a']*SR), int(z['b']*SR)), True) for z in S]; vs = pegel(st[rede]*.95); drin = [pegel(st[i:j]*.95) - pegel(grund[i:j]) for i, j in ((int(z['a']*SR), int(z['b']*SR)) for z in S)]
print('Stimme %.1f dB; Musik+Raum darunter: in Saetzen %.0f dB (kleinster Abstand %.0f), in Pausen %.0f dB' % (vs, vs - pegel(grund[rede]), min(drin), vs - pegel(grund[~rede])))
q = grund[:N//(SR//2)*(SR//2)].reshape(-1, SR//2, 2); p = ~rede[:len(q)*(SR//2)].reshape(-1, SR//2).any(1); L = np.array([pegel(x) for x in q]); L[~p] = -99; i = L.argmax(); print('lauteste Pause (Musik+Raum): %.0f dB unter Stimme bei %.1f s' % (vs - L[i], i*.5))
print('Geraeusche unter Stimme:', ' '.join('%s:%.0f' % (k, pegel(band(st)[int(z['a']*SR):int(z['b']*SR)]) - pegel(band(fx)[int(z['a']*SR):int(z['b']*SR)])) for k, z in Z.items() if z.get('w')))
