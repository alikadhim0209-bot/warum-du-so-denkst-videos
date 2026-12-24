"""Ton fuer "Station vier": nur ElevenLabs-Stimmen und -Geraeusche und Musik vom Nutzer, nichts Berechnetes. python3 ton-station4.py <build> -> roh.wav
Geraeusche (nicht im oeffentlichen Repo): KLAENGE=<ordner>, sonst /home/user/claude-ai/klaenge (privates Repo Claude-AI, Zweig claude/affectionate-gates-2uiy6z; freiton_1 und kartenleser_1 auf claude/klaenge-station4). Musik: Ordner klaenge-nutzer daneben (NUTZER=<ordner>).
Haengt nur an den Ereignisnamen aus station4.py. Feinabgleich mit dem Bild ohne Aenderung hier:
  vorher noetig: <build>/szenen.json (render.js) und <build>/tritte.json (tritte-station4.js); <build>/ereignisse.json {"lade_zu": Sekunde, ...} ersetzt einzelne Zeiten aus E."""
import json, os, sys, glob, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
B = sys.argv[1]; KL = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge'); SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; NU = os.environ.get('NUTZER', os.path.join(os.path.dirname(KL.rstrip('/')), 'klaenge-nutzer'))
a = lambda k, d=0: Z[k]['a'] + d; b = lambda k, d=0: Z[k]['b'] + d
def lies(p, s): return json.load(open(f'{B}/{p}')) if os.path.exists(f'{B}/{p}') else s
SZ = lies('szenen.json', None)
# ---- Zeiten der sichtbaren Bewegungen, aus den Einstellungen in web/film-station4.js
E = dict(zettel=a('ZETTEL', .35), blatt2=a('ZETTEL', 1.3), handy_tisch=a('KARTE', .2), karte_gibt=a('KARTE', 1.15), lade_zu=a('SCHUBLADE', 1.72), zettel_nimmt=a('ZUMAUFZUG', .1), aufzug_zu=a('TUERN', .88),
  tasche=a('TASCHE', .25), faust=a('FAUST', .55), tasse_ab=a('KAFFEE', 4.05), blatt_kaffee=a('KAFFEE', 2.8), schrank=a('DOSE', .15), dose=a('DOSE', 2.8), eins=a('EINS', .35), rohr=a('WASSER', 6.1), hahn=a('HAHN', .95), krach=a('KRACH', .02),
  licht_aus=a('LICHTAUS', 2.35), tuer_zu=a('LICHTAUS', 2.95), hinsetzen=a('SITZEN', -1.0), klappe_auf3=a('KLAPPE', .5), klappe_zu3=a('KLAPPEZU', .30), klinke_ab=a('SCHATTEN', 4.0), klinke_auf=a('SCHATTEN', 7.55), licht_an=a('LICHTAN', 1.05),
  hoerer_ab=a('HOERER', 1.35), leitung_tot=b('W5', .01), auflegen=a('TOT', 3.95), spind=a('SPIND', .10), lade_auf=a('LADE', .57), ruetteln=a('TREPPE', .4), leser1=a('TREPPE', 2.75), aufzug_knopf=a('AUFZUG', 1.8), aufzug_auf=a('AUFZUG', 2.35), taste_e=a('KARTENROT', .15), leser2=a('KARTENROT', .55),
  lampe1=a('LAMPE', .75), lampe2=a('LAMPE2', .55), lampe3=a('LAMPE3', .55), lampe4=a('GESTALT', -.2), klappe_auf8=a('KLAPPEAUF', .75), papier=a('PAPIER', .4), rueckblick=a('PAPIER', 2.1), gestalt=a('GESTALT', 1.2), knauf=a('TUER', .45), tuer_auf=a('TUER', 1.25), klack=a('KLACK', .10), tasten=a('TASTEN', .35), bett=a('BETT', .1), armband=a('ARMBAND', .9),
  pling=a('PLING', .1), licht_wieder=a('PLING', .1), beugen=a('BEUGEN', .1), aufzug_auf2=a('GEHT', 3.0), aufzug_zu2=a('GEHT', 4.55), klappe_auf10=a('V17', -.75), blatt_raus=a('HAND', 2.7), blatt_auf=a('HAND', 4.6), schwarz=next(t for t, o in SZ if o == 'schwarz'))
E.update(lies('ereignisse.json', {}))
KNOPF = [(a('KNOPF', .72), a('ABRISS', .06)), (a('KNOPF2', .42), a('LOS', .10)), (a('LOS', 3.42), b('T6', .36)), (a('L14', -.38), a('KRACH', .10)), (a('DRUECK', .52), a('LOSLASS', .10))]
BAD = (a('WASSER'), a('L14', -.4)); ORT = [(t, 'bad' if o == 'fl' and BAD[0] - .1 <= t < BAD[1] - .1 else {'fl': 'fl', 'sz': 'zi', 'z9': 'z9', 'schwarz': 'zi'}.get(o, 'fl')) for t, o in SZ if t < E['schwarz']]
# ---- Werkzeug
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def glatt(x, ms): n = int(ms*SR/1000); c = np.cumsum(np.pad(x, (n//2 + 1, n - n//2), 'edge')); return ((c[n:] - c[:-n])/n)[:len(x)]
zeit = lambda d: np.arange(int(d*SR))/SR
_c = {}
def kl(n):   # Geraeusch laden, mono, Spitze 1
    if n not in _c: x, s = sf.read(f'{KL}/{n}.ogg'); assert s == SR, n; x = x.mean(1) if x.ndim > 1 else x; _c[n] = filt(x, 45)/np.abs(filt(x, 45)).max()
    return _c[n]
def st(n, von=0, d=None, ein=.004, aus=.05):   # Ausschnitt mit weichen Raendern
    x = kl(n)[int(von*SR):None if d is None else int((von + d)*SR)].copy(); i, j = min(len(x), int(ein*SR)), min(len(x), int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[len(x)-j:] *= np.linspace(1, 0, j); return x/max(.05, np.abs(x).max())
def an(n, vor=.02): x = np.abs(kl(n)); return max(0, np.argmax(x > .30)/SR - vor)   # Einsatz: erste deutliche Stelle
def raum(d, hell, seed=1): h = filt(np.random.default_rng(seed).standard_normal(int(d*SR))*np.exp(-zeit(d)*6.9/d), 180, hell); return h/np.sqrt((h**2).sum())
RAUM = {'zi': (.38, 4200, .10), 'fl': (1.5, 3600, .26), 'bad': (.9, 6500, .34), 'z9': (.55, 3400, .17), 'aus': (.1, 4000, 0)}; IR = {k: [raum(d, h, i) for i in (1, 2)] for k, (d, h, g) in RAUM.items()}
fx, stm, mus = (np.zeros((N, 2), np.float32) for _ in range(3))
def schleife(n, d, f=1.0):   # gleichmaessige Aufnahme ohne hoerbare Naht verlaengern
    x = kl(n); k = int(f*SR); m = int(d*SR) + 1; y = np.zeros(m + len(x)); r_ = np.sin(np.linspace(0, np.pi/2, k)); x = x.copy(); x[:k] *= r_; x[-k:] *= r_[::-1]; p = 0
    while p < m: y[p:p+len(x)] += x; p += len(x) - k
    y = y[:m]; e = min(m//3, int(.03*SR)); y[:e] *= np.linspace(0, 1, e); y[-e:] *= np.linspace(1, 0, e); return y/np.sqrt((y**2).mean())
def leg(ziel, t, x, g=1, pan=0, ort=None, nass=1):
    ort = ort or ortbei(t); y = np.stack([x*np.sqrt((1 - pan)/2)*1.414, x*np.sqrt((1 + pan)/2)*1.414], 1)*g; q = RAUM[ort][2]*nass
    if q: L = len(IR[ort][0]); y = np.pad(y, ((0, L), (0, 0))); m = np.pad(x, (0, L))*g; y += q*np.stack([fftconvolve(m, h)[:len(m)] for h in IR[ort]], 1)
    i = int(t*SR); s = max(0, -i); i = max(0, i); y = y[s:s + N - i]; ziel[i:i+len(y)] += y
def ortbei(t): return [o for k, o in ORT if k <= max(t, 0) + .05][-1]
fern = lambda x, hi=700: filt(x, None, hi)
tuer = lambda x: filt(x, 60, 420, 2)*1.5 + filt(x, 420, 1400)*.10   # durch die dicke Tuer
# ---- Stimmen
sprech = lambda x: np.tanh(filt(x, 330, 3700, 3)*2.6)*.50
tele = lambda x: np.tanh(filt(x, 380, 3300, 4)*3.0)*.46
SP = {n: np.pad(x := sf.read(f'{B}/spur_{n}.wav')[0][:N], (0, N - len(x))) for n in ('lena', 'vera', 'tobias', 'wolff')}
for k, z in Z.items():
    if not z.get('w'): continue
    v = .12; i, j = max(0, int((z['a'] - .02)*SR)), int((z['b'] + v)*SR); x = SP[z['wer']][i:j].copy(); n = int(k[1:]); w, g, pan, ort, nass = z['wer'], 1, 0, ortbei(z['a']), 1
    if w == 'tobias' and (n <= 8 or n == 21): x = sprech(x); nass = .7; pan = .12
    elif w == 'tobias' and n == 9: x = fern(filt(x, 140), 2700)*1.45; nass = 1.3; pan = .35
    elif w == 'tobias' and n <= 14: x = filt(x, 130, 6500); nass = 1.0; ort = 'z9' if n < 14 else 'fl'
    elif w == 'tobias' and n == 15: ort = 'z9'
    elif w == 'wolff' and n <= 5: x = tele(x); nass = 0; pan = .10
    elif w == 'lena' and n == 39: x = sprech(x); nass = .7; pan = -.05
    if k == 'L17': x = x*1.5
    if k == 'T14': x = x*1.35
    if k in ('T3', 'T5', 'W5', 'T8'): c = int(.004*SR); e_ = min(len(x), int((z['b'] - z['a'] + .02)*SR)); x[e_:] = 0; x[e_-c:e_] *= np.linspace(1, 0, c)   # Satz reisst ab
    leg(stm, i/SR, x, g, pan, ort, nass)
hu = glatt(np.sqrt(np.maximum(glatt(stm.mean(1)**2, 90), 0)), 60); duck = 1 - .60*np.clip(hu/.05, 0, 1); duck = glatt(duck, 120)
# ---- Raumton: echte Aufnahme je Ort, weich ueberblendet
def bett(namen, von=0):   # lange Flaeche ohne hoerbare Schleife: Stuecke ueberlappen, wechselnde Aufnahme
    y = np.zeros((N, 2)); t = 0; i = von; f = 3.
    while t < D:
        x = kl(namen[i % len(namen)]); s = int((i*2.7 % 4)*SR); x = x[s:] if len(x) > s + 12*SR else x; x = x/np.sqrt((x**2).mean()); n = int(f*SR); r = np.sin(np.linspace(0, np.pi/2, n)); x = x.copy(); x[:n] *= r; x[-n:] *= r[::-1]
        p = int(t*SR); q = x[:N - p]; y[p:p+len(q), 0] += q; q2 = np.roll(x, 9000)[:N - p]; y[p:p+len(q2), 1] += q2; t += len(x)/SR - f; i += 1
    return y
mk = {o: np.zeros(N) for o in ('zi', 'fl', 'bad', 'z9')}
for (k, o), (k2, _) in zip(ORT, ORT[1:] + [(E['schwarz'], '')]): mk[o][int(k*SR):int(k2*SR)] = 1
mk = {o: glatt(m, 40) for o, m in mk.items()}; dunkel = np.interp(T, [0, E['licht_aus'], E['licht_aus'] + .03, E['licht_an'], E['licht_an'] + .4, E['lampe1'], E['lampe1'] + .02, E['lampe2'], E['lampe2'] + .02, E['lampe3'], E['lampe3'] + .02, E['lampe4'], E['lampe4'] + .02, E['licht_wieder'], E['licht_wieder'] + .05, D], [1, 1, .12, .12, 1, 1, .7, .7, .42, .42, .20, .20, .08, .08, 1, 1])
kb = filt(bett(['klinikflur_1', 'klinikflur_2', 'klinikflur_4']), 60, 6000); nb = filt(bett(['neonroehre'], 1), 90, 7000)
rt = kb*(mk['fl']*.0105 + mk['zi']*.0050 + mk['bad']*.006 + mk['z9']*.0045)[:, None] + nb*((mk['fl']*.0060 + mk['zi']*.0014)*dunkel)[:, None]
uhr = kl('wanduhr'); uh = np.zeros(N); t = 0
while t < D: p = int(t*SR); q = st('wanduhr', .95, 13.0, .02, .02)[:N - p]; uh[p:p+len(q)] += q; t += 13.0
rt += (uh*mk['zi']*np.interp(T, [0, a('SCHREIBEN'), a('SCHREIBEN', .5), b('SCHREIBEN'), b('SCHREIBEN', .5), a('UHR'), a('UHR', .5), a('EINS', 1.5), a('EINS', 2), a('SITZEN'), a('SITZEN', 2), a('SCHLURF'), a('SCHLURF', 1), a('FOTO'), a('FOTO', .3), a('L23'), D], [.018, .02, .05, .05, .018, .018, .10, .10, .018, .03, .055, .055, .03, .02, .075, .075, .02]))[:, None]
still = np.interp(T, [0, E['klack'] + .5, E['klack'] + .6, a('T16'), a('T16', 2), D], [1, 1, .35, .35, 1, 1]); rt *= still[:, None]; rt = rt.astype(np.float32); del kb, nb, mk, uh, dunkel
# ---- Geraeusche
G = lambda t, n, g, pan=0, von=None, d=None, f=None, ort=None, nass=1, aus=.05, ein=.004: leg(fx, t, (f or (lambda x: x))(st(n, an(n) if von is None else von, d, ein, aus)), g, pan, ort, nass)
def zeitstueck(t, n, g, ende, pan=0, von=0, f=None, ort=None, huell=None, ein=.05, aus=.2):   # Dauergeraeusch bis 'ende'
    x = st(n, von, ende - t, ein, aus); x = x if f is None else f(x)
    if huell is not None: x = x*np.interp(np.linspace(0, 1, len(x)), np.linspace(0, 1, len(huell)), huell)
    leg(fx, t, x, g, pan, ort)
def summer(t, g, ort=None, f=None, pan=.2, n='schwesternruf_1'): G(t, n, g, pan, 0, None, f, ort)
G(a('TITEL', .85), 'schwesternruf_1', .09, .1, 0, ort='fl')
G(E['zettel'], 'papier', .10, -.1, d=.9, aus=.3); G(E['blatt2'], 'papier', .07, .1, 1.2, .7, aus=.3)
zeitstueck(a('SCHREIBEN', .1), 'stift_schreibt_1', .20, b('SCHREIBEN', -.1), .05, .6); zeitstueck(b('L3', .05), 'stift_schreibt_1', .07, a('V5', .9), .05, 4.0)
G(E['handy_tisch'], 'tasse_1', .06, .1, 4.5, .22, lambda x: filt(x, 200, 3000)); G(E['karte_gibt'], 'stoff', .06, 0, .1, .6, aus=.3)
G(E['lade_zu'] - 1.1, 'schublade_zu_1', .30, .2, .65, None)
G(E['zettel_nimmt'], 'papier', .09, 0, d=.7, aus=.3); G(E['aufzug_zu'] - 2.45, 'aufzugtuer_1', .24, 0, 0, None, ein=.6)
def ruf(t0, t1, g, schr=2.1):
    while t0 + .9 < t1: sp = any(z.get('w') and z['a'] - .1 < t0 + .5 < z['b'] for z in Z.values()); innen = ortbei(t0) != 'fl'; summer(t0, g*(.35 if sp else 1)*(.35 if innen else 1), 'fl', (lambda x: fern(x, 1500)) if innen else None); t0 += schr
ruf(a('RUFLICHT', .45), a('KNOPF', 1.2), .13); ruf(a('KAFFEE'), a('KNOPF2', .6), .11); ruf(a('KLAPPEAUF', -3), a('KLAPPEAUF', .8), .10, 1.8); ruf(a('LICHT', .1), a('W6', -.6), .08, 1.8)
for on, off in KNOPF:
    G(on, 'sprechanlage_1', .20, .1, .28, .35, aus=.12); G(off, 'sprechanlage_1', .22, .1, 3.38, .35, aus=.2); leg(fx, on, filt(schleife('turm_rauschen', off - on), 700, 4000), .0045, .1, nass=0)
G(E['tasche'], 'papier', .07, -.1, d=.6, aus=.3); G(a('ABRISS', .3), 'atem_frau', .10, 0, .1, 1.0, aus=.3)
fa = lambda t, g, k=3, n=1, f=tuer, pan=.1, ort=None: G(t, f'faust_tuer_{n}', g, pan, None, .27*k, f, ort)
for i in range(3): G(E['faust'] + i*.80, f'faust_tuer_{i + 1}', .50, .1, None, .24, tuer, nass=1.3)
G(E['tasse_ab'] - 2.4, 'tasse_1', .22, 0, 2.15, None); G(E['blatt_kaffee'], 'papier', .09, 0, d=.9, aus=.3)
G(E['schrank'], 'klinke_1', .16, -.2); G(E['schrank'] + 1.1, 'stoff', .10, -.2, .1, 1.0, aus=.4); G(E['dose'], 'tasse_1', .06, -.1, 4.5, .3, lambda x: filt(x, 500)); G(E['eins'], 'klinke_1', .05, 0, None, .10, lambda x: filt(x, 1200))
G(E['rohr'], 'wasser_schiesst_1', .50, .15, d=.9, aus=.3); zeitstueck(E['rohr'] + .25, 'wasser_schiesst_1', .34, E['hahn'] + 1.0, .15, 1.6, huell=[.5] + [1]*13 + [.95, .55, .12, 0], ein=.12); G(E['rohr'], 'koerper_faellt_1', .22, .3, f=lambda x: filt(x, 60, 900)); G(E['hahn'] - .05, 'hahn_zu_1', .10, .1, .6, None, lambda x: filt(x, 500)); G(E['rohr'] + .25, 'erschrecken_1', .08, 0)
G(E['krach'], 'koerper_faellt_2', .85, .1, f=lambda x: filt(x, 40, 1500), nass=1.4); G(E['krach'] + .02, 'faust_tuer_4', .5, .1, None, .3, tuer)
for i, t in enumerate((1.0, 1.7, 2.4)): G(E['krach'] + t, f'faust_tuer_{i % 4 + 1}', .40 - .05*i, .1, None, .25, tuer, nass=1.3)
for k in ('licht_aus', 'licht_an'): G(E[k], 'lichtschalter_2', .30, .2)
G(E['tuer_zu'], 'klinke_2', .20, .2); G(E['hinsetzen'], 'stoff', .10, 0, .05, 1.4, aus=.6)
zu = lambda x: filt(x, 60, 1500)
G(E['klappe_auf3'] - 1.0, 'klappe_auf_1', .22, .35, 1.85, None, zu, 'fl'); zeitstueck(E['klappe_auf3'] + 1.1, 'gemurmel_zwei_1', .085, a('T9', .1), .35, 1.0, lambda x: filt(x, 110, 800), 'fl', [1, .9, .35, .35, .8, 1], aus=.5); G(E['klappe_zu3'], 'klappe_zu_1', .24, .35, f=zu, ort='fl')
zeitstueck(a('SCHLURF', .3), 'geschirr_tablett_1', .13, a('SCHLURF', 5.8), .2, 2.4, zu, 'fl', [.3, .9, 1, .6, .3])
G(E['klinke_ab'], 'klinke_3', .26, .1, .30, 1.0, aus=.4); G(E['klinke_auf'], 'klinke_3', .20, .1, 1.5, None)
G(a('MUND', .2), 'atem_frau', .16, 0, 0, 3.8, lambda x: filt(x, 150, 1600), aus=.8)
G(E['hoerer_ab'], 'hoerer_ab', .28, .1, 1.05); G(E['auflegen'], 'hoerer_ab', .28, .1, 1.05)
leg(fx, E['hoerer_ab'] + 1.0, tele(st('freiton_1', .5, 1.0, .01, .02)*.4), .09, .1, nass=0)
leg(fx, a('W0'), filt(schleife('turm_rauschen', E['leitung_tot'] - a('W0')), 500, 3000), .0028, .1, nass=0); G(E['leitung_tot'], 'sprechanlage_1', .22, .1, 3.38, .3, tele, nass=0)
G(E['spind'], 'spind_auf_1', .42, .2); G(E['spind'] + .1, 'erschrecken_2', .06)
G(E['lade_auf'], 'schublade_auf_1', .36, .1, .5, None); G(E['lade_auf'] + 1.7, 'stoff', .09, 0, .05, 1.6, aus=.5)
G(E['ruetteln'], 'klinke_ruettelt', .30, .2, .85, 2.0, aus=.2)
for t in (E['leser1'], E['leser2']): G(t, 'kartenleser_1', .13, .1, .15, 1.3, lambda x: filt(x, 300), aus=.1)
G(E['aufzug_knopf'], 'sprechanlage_1', .14, .1, .28, .12); G(E['aufzug_auf'], 'aufzugtuer_1', .26, 0, .2, 2.0, ein=.1, aus=.4); G(a('AUFZUG', 5.75), 'sprechanlage_1', .14, .1, .28, .12); G(E['taste_e'], 'sprechanlage_1', .14, .1, .28, .12)
for k, g in (('lampe1', .30), ('lampe2', .36), ('lampe3', .36), ('lampe4', .24)): G(E[k], 'stromausfall_1', g, .4 if k == 'lampe1' else .2, .08, 1.6, aus=.8); G(E[k], 'lichtschalter_2', g*.5, .3)
G(E['klappe_auf8'] - 1.0, 'klappe_auf_1', .38, 0, 1.85); G(E['papier'], 'papier', .15, 0, d=1.2, aus=.4); G(E['rueckblick'] - .1, 'sog_schnitt_1', .07, 0, 0, 1.6, aus=.8)
G(E['knauf'], 'riegel_1', .34, .1, .82); G(E['tuer_auf'], 'stahltuer_2', .20, .1, 0, 1.6, aus=.5); G(E['klack'] - .12, 'stahltuer_3', .62, 0); G(E['klack'], 'riegel_2', .50, 0, 1.0)
for i, o in enumerate((0, .6, 1.25, 1.95, 2.65, 3.25)): G(E['tasten'] + o, 'stoff', .08, (-1)**i*.2, .05 + i*.35, .4, aus=.2)
G(E['bett'], 'stuhl_1', .10, .2, f=lambda x: filt(x, 100, 1800)); G(E['bett'] + .1, 'stoff', .10, .2, .1, 1.0, aus=.4); G(E['armband'], 'papier', .07, 0, d=.5, f=lambda x: filt(x, 900), aus=.2)
for i in range(3): G(a('RUECK', .1) + i*1.75, f'sog_schnitt_{i + 1}', .08, 0, 0, 1.6, aus=.9)
G(E['pling'], 'aufzug_ding_1', .26, .3, f=lambda x: fern(x, 1300), ort='fl'); G(E['pling'] + 1.0, 'aufzugtuer_1', .10, .3, .2, 2.4, lambda x: fern(x, 900), 'fl', ein=.1)
for i in range(6): G(a('L38', -.35) + i*.38, f'faust_tuer_{i % 4 + 1}', .24, 0, None, .3, lambda x: filt(x, 60, 3000), 'z9')
for t, g in [(a('L38', 2.1 + i*.47), .30) for i in range(int((a('W6', -.7) - a('L38', 2.1))/.47))] + [(b('W6', .15), .18), (b('W6', .45), .2), (a('KARTE2', .3), .28), (a('KARTE2', .8), .28), (a('KARTE2', 1.3), .24), (b('V16', .2), .22), (b('V16', .7), .22), (a('GEHT', .6), .3), (a('GEHT', 1.1), .3), (a('GEHT', 1.6), .26), (a('GEHT', 6.9), .24), (a('GEHT', 7.4), .2)]: G(t, f'faust_tuer_{int(t*10) % 4 + 1}', g, .15, None, .25, tuer, 'fl', 1.3)
G(E['licht_wieder'], 'lichtschalter_2', .10, .3, f=lambda x: fern(x, 900)); G(E['beugen'], 'stoff', .07, -.1, .1, .8, aus=.3); G(a('LICHT', .5), 'schluesselbund_1', .09, -.2, .2, 1.6, aus=.4); G(a('GEHT', .2), 'schluesselbund_2', .10, -.2, 0, 2.0, aus=.6)
G(E['aufzug_auf2'], 'aufzugtuer_1', .16, .4, .2, 2.0, ein=.1, aus=.3); G(E['aufzug_zu2'] - 1.2, 'aufzugtuer_1', .18, .4, 1.3, None, ein=.2); zeitstueck(E['aufzug_zu2'] + .2, 'aufzug_fahrt_1', .10, b('GEHT', .3), .4, 1.0, lambda x: fern(x, 800), 'fl', ein=.4, aus=1.5)
G(E['klappe_auf10'] - 1.0, 'klappe_auf_1', .44, 0, 1.85); G(a('HAND', .4), 'stoff', .10, 0, .1, 1.2, aus=.5); G(a('HAND', 1.4), 'atem_frau', .10, 0, .1, 2.0, aus=.5); G(E['blatt_raus'], 'papier', .10, 0, d=.6, aus=.3); G(E['blatt_auf'], 'papier', .17, 0, d=1.5, aus=.4); G(E['schwarz'], 'lichtschalter_2', .36)
# ---- Schritte: vera = Hausschuhe, lena = neue Gummisohlen, wolff = feste Schuhe
def einsatz(n, ab=.18):   # Einzelschritte in der Aufnahme finden
    h = glatt(np.abs(kl(n)), 30); m = h.max(); o = []; i = 0
    while i < len(h) - SR//2:
        if h[i] > ab*m: p = i + int(np.argmax(h[i:i + SR//6])); o.append(max(0, p/SR - .06)); i = p + int(.38*SR)
        else: i += 240
    return o
SCHUH = {'vera': ('hausschuhe_1', .40, .12), 'lena': ('schuhe_quietschen_1', .34, .10), 'wolff': (None, .5, .16)}; EO = {w: einsatz(n) for w, (n, _, _) in SCHUH.items() if n}; zae = dict(vera=0, lena=0, wolff=0)
def schritt(t, w, g=1, ort=None, pan=0, f=None):
    n, d, gg = SCHUH[w]; i = zae[w]; zae[w] += 1
    if n: x = st(n, EO[w][(i*3 + i//len(EO[w])) % len(EO[w])], d, .02, .12); v = .06
    else: m = f'schritt_stein_{i % 4 + 1}'; o = an(m, .03); x = filt(st(m, o, .40, .004, .15), 60, 5000); v = .03
    leg(fx, t - v, x if f is None else f(x), gg*g*(.88 + .24*((i*7) % 5)/4), pan, 'fl' if ort == 'flur' else 'zi' if ort == 'zimmer' else ort)
def gang(t0, t1, n, w, g0=1, g1=1, p0=0, p1=0, ort=None, f=None):
    for i in range(n): u = i/max(1, n - 1); schritt(t0 + (t1 - t0)*u, w, g0 + (g1 - g0)*u, ort, p0 + (p1 - p0)*u, f)
def schlurf(t0, t1, laut, pan, f, ort='fl', schr=.63):
    i = 0
    while t0 < t1: schritt(t0, 'vera', laut(t0), ort, pan(t0), f); t0 += schr + .03*((i*3) % 4 - 1.5); i += 1
tz = lambda x: filt(x, 60, 2600); v0 = a('SCHLURF', 2.25); schlurf(a('SCHLURF', -.9), a('KLAPPE', -1.2), lambda t: .2 + 1.7*np.exp(-((t - v0)/2.6)**2), lambda t: float(np.clip((t - v0)*.22, -.6, .6)), tz)
h0, h1 = a('KLAPPEZU', .9), a('SCHATTEN', 2.4); schlurf(h0, h1, lambda t: .35 + 1.8*((t - h0)/(h1 - h0))**1.5, lambda t: .5*(1 - (t - h0)/(h1 - h0)), tz, schr=.61); g0, g1 = a('SCHATTEN', 9.7), a('LICHTAN', -.4); schlurf(g0, g1, lambda t: .05 + 1.7*max(0, 1 - (t - g0)/6.5)**1.8, lambda t: -.5*(t - g0)/6.5, tz)
schlurf(a('LAMPE', -1.4), a('LAMPE2', .3), lambda t: .9 + .1*(t - a('LAMPE')), lambda t: .2, lambda x: fern(x, 2200), schr=.67); schlurf(a('LAMPE3', -.3), a('LAMPE3', 1.0), lambda t: 1., lambda t: .1, lambda x: fern(x, 2200), schr=.7); schlurf(a('STILLE', .9), a('V17', -.95), lambda t: .9 + .4*(t - a('STILLE')), lambda t: 0., lambda x: fern(x, 1100), 'fl', .68)
gang(a('PLING', 2.0), a('PLING', 5.1), 7, 'wolff', .5, .9, .3, 0, 'fl', lambda x: fern(x, 1100))
letzte = {}   # sichtbare Fussaufsaetze aus tritte-station4.js: [Sekunde, Figur, x, z]
for t, w, X, _z in sorted(json.load(open(B + '/tritte.json'))):
    if t - letzte.get(w, -9) < (.45 if a('RUNDE') < t < b('RUNDE') else .27) or w == 'vera' and t > a('RUECK'): continue
    letzte[w] = t; schritt(t, w, {'lena': 1.0 if t < a('LAMPE2') else 1.5, 'vera': 1.5, 'wolff': 1.1}[w], None, float(np.clip(X*.2, -.4, .4)))
# ---- Musik: Stuecke des Nutzers, Schlaege/Herz/Sog aus der ElevenLabs-Sammlung
def anders(x, r_): return np.interp(np.arange(0, len(x) - 1, r_), np.arange(len(x)), x)   # Tonhoehe einer Aufnahme
_s = {r_: anders(st('schlag_tief', 0, None, .003, .5), r_) for r_ in (.80, .88, .96)}
def schlag(t, g, f=42): leg(sch, t, _s[.80 if f < 37 else .88 if f < 41 else .96], g*.62, 0, 'fl', .4)
def herz(h0, h1, g0, g1, s0, s1):
    t = h0; x = st('herzschlag', 0, .56, .004, .12)
    while t < h1: q = (t - h0)/(h1 - h0); leg(sch, t, x, .75*(g0 + (g1 - g0)*q), 0, 'aus'); t += s0 + (s1 - s0)*q
sch = np.zeros((N, 2), np.float32)
stk = np.interp(T, *zip(*[(0, .5), (a('TITEL', -.05), .7), (a('TITEL'), 1.5), (a('L0'), .35), (a('KARTE'), .5), (a('V9'), .9), (a('ZUMAUFZUG'), .6), (a('ANZEIGE'), 1.1), (a('RUNDE'), .8), (a('T1'), .8), (a('T2'), 1.1), (a('ABRISS', -.02), 1.2), (a('ABRISS'), .4), (a('KAFFEE'), .45), (a('SCHILD'), .9), (a('L13'), .5), (a('T6'), .6), (a('WASSER'), .6), (E['rohr'] - .15, .15), (E['rohr'], 1.3), (b('HAHN'), .4), (a('T8'), 1.1), (E['krach'], 1.5), (b('KRACH'), .6), (E['licht_aus'], .5), (E['licht_aus'] + .1, 0), (a('SCHLURF'), 0), (a('KLAPPE'), .35), (a('L17'), .7), (a('SCHATTEN'), .6), (E['klinke_ab'] - .5, .9), (E['klinke_ab'] + .1, .1), (E['klinke_auf'], .3), (b('SCHATTEN'), .5), (a('LICHTAN'), .3), (a('W0'), .3), (a('W3'), .7), (a('TAFEL'), 1.0), (a('W5'), .8), (E['leitung_tot'] - .02, .9), (E['leitung_tot'], .1), (a('FOTO', -.1), .1), (a('FOTO'), 0), (a('L23'), 0), (a('NAH'), .6), (E['spind'], 1.2), (a('L25'), .7), (a('L26'), 1.2), (a('LADE'), 1.2), (a('AUFZUG'), 1.4), (a('L27'), .9), (a('LAMPE'), 1.2), (a('LAMPE2'), 1.6), (a('KLAPPEAUF'), .9), (a('T10'), .7), (a('T12'), 1), (a('PAPIER'), 1.1), (a('T13'), .8), (a('L33'), 1.1), (a('GESTALT'), 1.7), (a('TUER'), 1.7), (E['klack'] - .02, 1.8), (E['klack'], 0), (a('T16', .5), 0), (a('ARMBAND'), .4), (a('T17'), .6), (a('RUECK'), 1.0), (a('T18'), .6), (a('T19'), .5), (a('L37'), .8), (a('BLICKE'), .3), (a('T20'), .8), (a('PLING'), .3), (a('L38'), 1.2), (a('W6'), .7), (a('KARTE2'), 1.1), (a('V15'), .9), (a('L39', -.05), 1), (a('L39'), 1.6), (a('LOSLASS'), .4), (a('V16'), .9), (a('W10'), .9), (a('GEHT'), 1.0), (b('GEHT'), .8), (a('STILLE', .5), .1), (E['klappe_auf10'], .3), (a('V17'), .9), (a('HAND'), .9), (a('BLATT'), 1.2), (E['schwarz'] - .02, 1.8), (E['schwarz'], 0), (D, 0)]))
def stueck(name):   # laden, Lautstaerkeschwankungen halb ausgleichen, mittlere Lautstaerke 1
    f, = glob.glob(f'{NU}/{name}*.mp3'); y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
    y = filt(y, 45); h = np.sqrt(np.maximum(glatt((y**2).mean(1), 5000), 1e-12)); m = np.sqrt((y**2).mean()); return y/m*((m/np.maximum(h, m*.05))**.75)[:, None]
MU = [(0, E['licht_aus'] + .3, 'Doppelg', 0, 7), (a('SCHLURF', -1), a('LICHTAN', 1), 'The_Sound_From_Below', 0, 4), (a('LICHTAN'), a('LADE', .5), 'Suspense_Sound', 11, 4), (a('LADE', -2), E['klack'], 'Horror_Music', 10, 3), (a('ARMBAND', -1), a('PLING', 1), 'Doppelg', 250, 4),
  (a('PLING', -1), b('STILLE'), 'The_Sound_From_Below', 45, 3), (a('V17', -1.5), E['schwarz'], 'Suspense_Sound', 122.6 - (E['schwarz'] - a('V17', -1.5)), 3)]   # von, bis, Stueck, ab Sekunde, Einblenden
_m = {}
for t0, t1, nm, ab_, ein in MU:
    y = _m.setdefault(nm, stueck(nm)); n = int((t1 - t0)*SR); y = y[int(ab_*SR):int(ab_*SR) + n].copy(); hart = t1 in (E['klack'], E['schwarz']); e1 = int(ein*SR); e2 = int((.02 if hart else 2.0)*SR); assert len(y) == n, nm
    y[:e1] *= np.sin(np.linspace(0, np.pi/2, e1))[:, None]; y[-e2:] *= np.cos(np.linspace(0, np.pi/2, e2))[:, None]; i = int(t0*SR); mus[i:i+n] += y
mus *= (np.minimum(stk, 1.8)/1.2)[:, None]**.7
dr = filt(kl('drone_dunkel'), None, 260); dr = dr/np.sqrt((dr**2).mean())
def grund(t0, d, g): n = int(d*SR); x = dr[2*SR:2*SR + n].copy(); z = np.arange(n)/SR; leg(mus, t0, x*np.clip(z/.8, 0, 1)*np.clip((d - z)/1.2, 0, 1), g, 0, 'aus')
for k, z in Z.items():   # dunkle Flaeche unter Veras Saetzen
    if z.get('wer') == 'vera' and z['a'] > 15: grund(z['a'] - .4, z['b'] - z['a'] + 1.8, .5)
grund(E['schwarz'] + .3, 4.6, .5)
for t1, g, d in [(E['klinke_ab'], .20, 4.4), (E['klack'], .34, 4.4), (E['schwarz'], .34, 4.4), (E['krach'], .10, 3.0), (E['spind'], .16, 3.0)]: leg(sch, t1 - d, st('spannung_steigt', 4.45 - d, d, .3, .03), g, 0, 'aus')
for t, g in [(E['rohr'], .16), (E['krach'], .22), (E['gestalt'], .24), (E['klack'], .16), (E['schwarz'], .20)]: G(t, 'schreck', g, 0, 0, None, lambda x: filt(x, None, 5000))
for t, g, f in [(a('TITEL'), .13, 38), (a('V9', -.05), .18, 40), (b('V12', .05), .26, 38), (a('RUFLICHT', .45), .14, 42), (a('T2', -.05), .22, 40), (a('ERSTARRT'), .26, 36), (E['rohr'], .34, 40), (E['krach'], .44, 38), (a('L17', -.9), .07, 40), (a('TAFEL', .3), .28, 38), (a('L23', -.1), .16, 36), (E['spind'], .30, 42), (a('L26', -.1), .22, 38), (a('L27', -.1), .24, 40), (E['lampe1'], .26, 38), (E['lampe2'], .32, 36), (E['rueckblick'], .26, 40), (E['lampe3'], .32, 36), (E['gestalt'], .46, 34), (E['klack'], .46, 34), (a('L34', 1.0), .20, 38), (a('L37', -.1), .24, 38), (a('T20', .2), .26, 36), (a('L39', -.05), .24, 42), (a('V16', -.05), .30, 36), (E['klappe_auf10'], .22, 40), (E['blatt_auf'] + .8, .26, 38), (E['schwarz'], .55, 32)]: schlag(t, g, f)
herz(a('ERSTARRT'), a('ABRISS'), .16, .26, .95, .75); herz(b('KLAPPEZU', .4), E['klinke_ab'] - .1, .14, .36, 1.05, .75); herz(E['klinke_ab'] + .6, b('MUND'), .34, .16, .72, 1.0); herz(a('LAMPE2', .3), a('KLAPPEAUF'), .24, .32, .7, .6); herz(a('LAMPE3'), E['klack'] - .2, .16, .28, .75, .5); herz(a('BLATT', .5), E['schwarz'] - .2, .16, .38, 1.0, .62)
mus *= np.interp(T, [0, a('FOTO', -.05), a('FOTO', .05), a('L23', -.2), a('L23', -.1), E['klack'] + 1.8, E['klack'] + 2.6, a('T16', .4), a('T16', 1), D], [1, 1, .1, .1, 1, 1, .02, .02, 1, 1])[:, None]
del _m, SP
# ---- Mischung: Stimmen verdichten, Hintergrund (Musik + Raum) gemessen darunter halten
db = lambda x: 20*np.log10(np.sqrt(np.mean(x**2)) + 1e-9)
sf.write(B + '/_st.wav', stm, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', B + '/_st.wav', '-af', 'acompressor=threshold=-20dB:ratio=2.2:attack=10:release=180', '-c:a', 'pcm_f32le', B + '/_sk.wav'], check=True); stm = sf.read(B + '/_sk.wav')[0][:N]
W = {k: z for k, z in Z.items() if z.get('w')}; pg = {k: db(stm[int(z['a']*SR):int(z['b']*SR)]) for k, z in W.items()}; REF = float(np.median(list(pg.values())))
SP_AB, PA_AB = 20.5, 16.5   # Ziel in dB unter der Stimme (verlangt: 18 beim Sprechen, 14 in Pausen)
decke = np.full(N, REF - PA_AB)
for k, z in W.items(): i, j = int((z['a'] - .35)*SR), int((z['b'] + .25)*SR); decke[max(0, i):j] = np.minimum(decke[max(0, i):j], min(REF, pg[k]) - SP_AB)
decke = np.minimum(decke, REF - np.interp(T, [0, 6, 15, 22], [30, 26, 22, PA_AB]))   # ruhiger Anfang
hg = filt(mus*10**((REF - 18.5)/20) + rt, 40); del mus, rt; h = 20*np.log10(np.sqrt(np.maximum(glatt((hg**2).mean(1), 400), 0)) + 1e-9); g = np.minimum(0, decke - h)[::480]; g = np.interp(T, T[::480], uniform_filter1d(minimum_filter1d(g, 61), 41)); hg *= (10**(g/20)*np.interp(T, [0, 3], [0, 1]))[:, None]
eff = filt(fx*(.62 + .38*duck[:, None]) + sch*duck[:, None]**1.7, 28); frei = np.ones(N)
for k, v in (('T14', .42), ('L17', .5), ('L28', .7), ('L38', .7)): frei[int((Z[k]['a'] - .12)*SR):int((Z[k]['b'] + .05)*SR)] = v   # leise Saetze freistellen
eff *= glatt(frei, 120)[:, None]*np.interp(T, [0, 15, 18], [.7, .7, 1])[:, None]
aus = np.ones(N); n = int(.6*SR); aus[-n:] = np.linspace(1, 0, n); aus = aus[:, None]; m = (stm*.95 + hg*.95 + eff)*aus; k_ = max(1, np.abs(m).max()); sf.write(B + '/roh.wav', m/k_, SR, subtype='FLOAT'); sf.write(B + '/hg.wav', hg*.95*aus/k_, SR, subtype='FLOAT')
print('Stimme %.1f dB, Hintergrund %.1f, Effekte %.1f, Spitze %.2f' % (REF, db(hg), db(eff), np.abs(m).max()))
A = {k: pg[k] - db(hg[int(z['a']*SR):int(z['b']*SR)]) for k, z in W.items()}; print('Hintergrund unter der Stimme, kleinster Abstand:', sorted((round(v, 1), k) for k, v in A.items())[:5])
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(stm), sb(hg + eff); A = {k: db(s1[int(z['a']*SR):int(z['b']*SR)]) - db(s2[int(z['a']*SR):int(z['b']*SR)]) for k, z in W.items()}; print('Alles andere unter der Stimme (Sprachbereich), knapp:', sorted((round(v, 1), k) for k, v in A.items())[:8])
sp = np.zeros(N, bool)
for z in W.values(): sp[max(0, int((z['a'] - .1)*SR)):int((z['b'] + .1)*SR)] = True
w = SR//2; P_ = [(REF - db(hg[i:i+w]), i/SR) for i in range(0, N - w, w) if not sp[i:i+w].any()]; print('Pausen, kleinster Abstand:', [(round(v, 1), round(t, 1)) for v, t in sorted(P_)[:4]], 'Mittel %.1f' % np.mean([v for v, _ in P_]))
print('Effekte je Ereignis gegen Stimme dB:', ' '.join(f"{k}:{db(eff[int(z['a']*SR):int(z['b']*SR)]) - REF:.0f}" for k, z in Z.items() if not z.get('w')))
print('Lauteste Stellen (0,5 s, gegen Stimme):', sorted(((round(db(m[i:i+w]) - REF, 1), round(i/SR, 1)) for i in range(0, N - w, w) if not sp[i:i+w].any()), reverse=True)[:14])
