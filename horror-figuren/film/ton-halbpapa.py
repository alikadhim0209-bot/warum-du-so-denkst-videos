"""Ton fuer „Papa, warum siehst du so aus?“ (halbpapa). Nur ElevenLabs-Aufnahmen aus dem privaten Ordner klaenge/ und die fertigen Stimmen.
Aufruf:  python3 film/ton-halbpapa.py <build>   (braucht plan.json, spur_*.wav, schritte.json und atem.json aus laufpruefe.js)
  -> roh.wav, schreck.wav, effekte.wav, ereignisse.json, schreck.txt, herz.txt, sprache.txt;  danach film/schreckton.py misch roh.wav schreck.wav mix.wav"""
import json, os, re, sys, numpy as np, soundfile as sf
from scipy.signal import oaconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from schritte import Schritte, treffer, anschlag, filt, SR
from schreckton import schlag, stille
B = sys.argv[1]; KO = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); F4 = np.float32
BI = {b['name']: b for b in P['bilder']}; BL = P['bilder']; b = lambda n, d=0.: BI[n]['a'] + d; e = lambda n, d=0.: P['E'][n][0] + d; za = lambda n, d=0.: Z[n]['a'] + d; zb = lambda n, d=0.: Z[n]['b'] + d; w = lambda n, i, d=0.: Z[n]['w'][i]['a'] + d
_k = {}
def K(n, von=0., bis=None, lo=None, hi=None, ein=.004, aus=.08, tempo=1.):
    """Aufnahme einkanalig, Spitze 1, Ausschnitt in Sekunden"""
    if n not in _k:
        x, s = sf.read(f'{KO}/{n}.ogg', dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if s != SR: x = np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x)
        _k[n] = x/np.abs(x).max()
    x = np.array(_k[n][int(von*SR):None if bis is None else int(bis*SR)], F4)
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    if lo or hi: x = filt(x, lo, hi)
    p, q = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2); x[:p] *= np.linspace(0, 1, p); x[len(x) - q:] *= np.linspace(1, 0, q); return x
st, fx, bett, mus, herz, sch = (np.zeros((N, 2), F4) for _ in range(6)); ER = []; HZ = []
# ---------------------------------------------------------------- Raumhall je Ort (nur Nachhall, kein eigener Klang)
RAUM = {'kabine': (.16, 3600, .10), 'zimmer': (.45, 4200, .13), 'schnitt': (.6, 3600, .15), 'flur': (.9, 3600, .22), 'garten': (.5, 2600, .05), 'strasse': (.8, 2600, .06), 'platz': (.9, 2400, .06), 'land': (.5, 2400, .04), 'schwarz': (.3, 2000, 0)}; _r = {}
ort = lambda t: next((q['ort'] for q in reversed(BL) if q['a'] <= t + .01), 'kabine')
def hall(x, o, s):
    if (o, s) not in _r:
        d, h, _ = RAUM[o]; g = np.random.default_rng(20 + len(_r)); z = np.arange(int(d*SR))/SR; y = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 200, h); y[:int(.008*SR)] = 0; _r[o, s] = y/np.sqrt((y**2).sum())
    return oaconvolve(x, _r[o, s])*RAUM[o][2]
def leg(ziel, t, x, g=1., pan=0., nass=1., o=None):
    o = o or ort(max(0, t)); i = int(round(t*SR)); v = max(0, -i); i = max(0, i)
    for c, q in ((0, np.sqrt((1 - pan)/2)*1.414), (1, np.sqrt((1 + pan)/2)*1.414)):
        y = np.zeros(len(x) + (int(RAUM[o][0]*SR) if nass else 0) + 1, F4); y[:len(x)] = x*q
        if nass: h = hall(x, o, c)*nass; y[:min(len(h), len(y))] += h[:len(y)]
        y = y[v:v + max(0, N - i)]; ziel[i:i + len(y), c] += y*g
def H(t, x, g, name, pan=0., nass=1., o=None):   # Handlung: der hoerbare Anschlag liegt genau auf t
    leg(fx, t - anschlag(x), x, g, pan, nass, o); ER.append([round(float(t), 3), name])
def F(t, x, g, pan=0., nass=1.): leg(fx, t, x, g, pan, nass)   # Flaeche oder langes Geraeusch ohne einzelnen Anschlag
# ---------------------------------------------------------------- Stimmen (liegen schon fertig auf der Zeit)
SP = dict(erz=(1., 0, 0), du=(1., -.04, .7), du_tel=(1., .06, .3), kopie=(1., .15, .7), kopie_tel=(.95, .10, .2), kopie_tuer=(1., .12, 1.), kopie_rechts=(.85, .55, .6), notruf=(.92, .08, 0), papa=(1., .05, .7), papa_keller=(1., -.15, 1.), papa_links=(1., -.45, .6))
for n, (g, pan, nass) in SP.items():
    x = sf.read(f'{B}/spur_{n}.wav', dtype='float32')[0][:N]
    if not nass: leg(st, 0, x, g, pan, 0); continue
    q = np.abs(x) > 1e-4; idx = np.flatnonzero(q)
    if not len(idx): continue
    for s in np.split(idx, np.flatnonzero(np.diff(idx) > SR//3) + 1): a0, a1 = max(0, s[0] - 200), min(N, s[-1] + 200); leg(st, a0/SR, x[a0:a1], g, pan, nass, ort((a0 + a1)/2/SR))
# ---------------------------------------------------------------- Raumton je Ort
GR = {'kabine': [('wind', .020, 80, 420)], 'platz': [('wind', .042, 80, 900)], 'zimmer': [('klassentreffen_keller_raumton', .022, 40, 500)], 'schnitt': [('klassentreffen_keller_raumton', .030, 40, 600)], 'flur': [('klassentreffen_keller_raumton', .030, 40, 600)], 'garten': [('wind', .036, 80, 800)], 'strasse': [('wind', .045, 80, 1000)], 'land': [('wind', .03, 80, 700)], 'schwarz': []}
def endlos(n, d, start, lo, hi):
    x = K(n, lo=lo, hi=hi, ein=0, aus=0); x = x/np.sqrt((x**2).mean() + 1e-12)*.25; m = int(d*SR); u = int(1.2*SR); y = np.zeros(m + u, F4); i = 0; q = int(start*SR) % max(1, len(x) - 4*u)
    while i < m:
        s = x[q:].copy()[:m + u - i]; a = min(u, len(s)//2); s[-a:] *= np.sqrt(np.linspace(1, 0, a))
        if i: s[:a] *= np.sqrt(np.linspace(0, 1, a))
        y[i:i + len(s)] += s; i += max(len(s) - u, 1); q = 0
    return y[:m]
i = 0
while i < len(BL):
    j = i
    while j + 1 < len(BL) and BL[j + 1]['ort'] == BL[i]['ort']: j += 1
    a, d = BL[i]['a'], BL[j]['b'] - BL[i]['a']
    for n, g, lo, hi in GR[BL[i]['ort']]:
        for c in (0, 1):
            x = endlos(n, d + .10, i*3.7 + c*6.1, lo, hi)*g; m = int(.06*SR); x[:m] *= np.linspace(0, 1, m); x[-m:] *= np.linspace(1, 0, m); q = int(a*SR); x = x[:N - q]; bett[q:q + len(x), c] += x
    i = j + 1
# ---------------------------------------------------------------- Schreckmomente
SCH = []
def schreck(t, L, laut=None, still=1.0, nach=0.):
    s = np.zeros_like(sch); schlag(s, t, L, laut); sch[:] += s; SCH.append((t, still)); ER.append([round(float(t), 3), 'Schreck'])
S1, S2 = K('schreck_schlag_1', aus=1), K('schreck_schlag_2', aus=1); V1, V2 = K('schrei_verzerrt_1', aus=.6), K('schrei_verzerrt_2', aus=.6); G1, G2 = K('geigen_reissen_1', aus=.6), K('geigen_reissen_2', aus=.6); KN1, KN2 = K('knochen_brechen_1', aus=.4), K('knochen_brechen_2', aus=.4); FA = K('klassentreffen_faeuste_stahl', 0, 1.6, aus=.3); GL1, GL2 = K('glas_zerbricht_1', aus=.3), K('glas_zerbricht_2', aus=.3)
schreck(e('b1', .55), [S1, FA, G1, V1], [.8, 1.4, 1.3, 1.1], .5)
schreck(e('schlag', .9), [S2, FA, G2], [.8, 1.5, 1.4], .7)
schreck(b('stoss1', .55), [S1, G1, KN1], [.8, 1.5, 1.4], .5)
schreck(b('kipp1', 1.0), [S2, KN2, G2, V1], [.85, 1.3, 1.3, 1.0], .85)
schreck(b('rums1', .25), [S1, FA, G1, V2], [.8, 1.4, 1.3, 1.1], 1.6)
schreck(b('kopf1', .62), [S2, GL1, V1, G2], [.95, 1.1, 1.0, .85], 1.4)
schreck(b('reiss1', .12), [S1, V2, KN1, G1, V1], [1.35, 1.6, 1.45, 1.3, 1.3], .9)
# ---------------------------------------------------------------- Handlungen
def EIN(n, lang=.36, **o):   # genau ein Schlag aus einer Aufnahme mit mehreren
    x = K(n, **o); i = max(0, int((anschlag(x) - .006)*SR)); x = np.array(x[i:i + int(lang*SR)]); h = np.convolve(np.abs(x), np.ones(480)/480, 'same'); p = int(h[:int(.12*SR)].argmax()); T = np.arange(len(x))/SR; x *= np.exp(-np.clip(T - p/SR - .05, 0, None)*11); m = int(.04*SR); x[-m:] *= np.linspace(1, 0, m); return x/np.abs(x).max()
FZ = lambda i: EIN('faust_tuer_%d' % (1 + i % 5))
for i, (d, p_) in enumerate(((.10, -.6), (.36, -.6), (.62, -.6), (.95, .6), (1.20, .6), (1.45, .6))): H(d, EIN('klopfen', .30, hi=6500, tempo=1 + .03*(i % 3)), .55, 'Klopfen Scheibe', p_)   # erste Sekunde: links, dann rechts, erst danach der Satz
for i, d in enumerate((.55, 1.0)): H(e('b1', .55 + d), FZ(i), .55, 'Hand an Scheibe')
for i, d in enumerate((.1, .4, .7, 1.5)): H(w('E1', 5, d), K('klopfen', 0, .5, hi=7000, tempo=1 + .04*i), .26, 'Klopfen Scheibe', -.4)
H(e('knallt', .35), K('tuer_knallt', hi=3400, aus=.5), .95, 'Knall unten', 0, 1.3); leg(fx, e('knallt', .33), EIN('faust_tuer_1', .5, hi=2600), .55, 0, 1.3); F(e('knallt', .55), K('stoff', 0, 1.4), .16); F(b('kalender', .1), K('stoff', 1.4, 2.6), .07)
def tippen(t): H(t, K('lichtschalter_2', hi=5200), .045, 'Tippen', .05, .3)
for q in P.get('tippen', []): tippen(q)
T0 = b('waehl1', .32); tippen(T0)
def klingel(t0, t1, nah, fern):   # nah: Freiton am Ohr, fern: Handy klingelt gedaempft durch den Boden
    t = t0
    while t < t1 - .5:
        d = min(1.4, t1 - t); leg(fx, t, K('freiton_1', .2, .2 + d, lo=350, hi=3400, aus=.05), nah, .1, 0)
        if fern: leg(fx, t + .25, K('telefon_klingelt', 0, min(1.9, t1 - t - .25), hi=fern, aus=.1), .20, 0, 1.4)
        t += 2.6
klingel(T0 + .25, za('K0', -.15), .10, 2600); klingel(b('wahl1', .95), b('draussen', .4), .10, 0)
for i_, t in enumerate((e('ringt', .05), e('ringt', 2.6), b('draussen', .5))): leg(fx, t, K('telefon_klingelt', 0, 1.35 if i_ == 0 else 1.7, hi=(3400, 3000, 3600)[i_], aus=.12), (.36, .16, .22)[i_], .45, 1.2)   # Papas Handy klingelt draussen
for t in (b('draussen', .4), b('griff', .2), b('haus2', .4), b('rasen1', .3)): leg(fx, t, K('handy_vibriert', 0, 1.5, hi=3600, aus=.2), .13, .1, .6)
H(e('pling', .08), K('taste_rekorder_1', hi=7000), .16, 'Handy meldet sich', .1, 1.2)
# Ticken der Klammern im Hoerer
def ticken(a, z, g, takt=.31, pan=.1, hi=7000):
    t, i = a, 0
    while t < z: leg(fx, t, TI[i % len(TI)], g*(.8 + .3*((i*7) % 5)/5), pan, .4); t += takt*(1 + .35*(((i*13) % 7)/7 - .5)); i += 1
def einzel(n, anz, hi, lang=.09):   # einzelne harte Klicks aus einer Aufnahme
    x = K(n, hi=hi, lo=500); h = np.convolve(np.abs(x), np.ones(96)/96, 'same'); L = []
    for _ in range(anz):
        p = int(h.argmax()); L.append(np.array(x[max(0, p - 200):p + int(lang*SR)])); h[max(0, p - int(.12*SR)):p + int(.12*SR)] = 0
    for q in L: q[:100] *= np.linspace(0, 1, 100); q[-1200:] *= np.linspace(1, 0, 1200); q /= np.abs(q).max() + 1e-6
    return L
TI = einzel('turm_ticken', 7, 9000); KL = einzel('muenzen_1', 5, 9000, .16) + einzel('muenzen_2', 4, 9000, .16)
ticken(e('tickte', .08), e('tickte', 1.38), .26); ticken(e('tickte', 1.42), za('D1', -.05), .13); ticken(zb('D1', .1), zb('D1', .85), .07); ticken(b('auflegt', .1), e('tick', .75), .14, .24); tippen(e('tick', .75))
H(w('E9', 4, .1 + .38), K('schluessel_dreht', 0, 1.3), .34, 'Schluessel', -.05, .7)
F(e('knarre', .02), K('diele_knarrt', 0, 2.6, aus=.6), .46, .3, 1.3); leg(fx, e('knarre', .05), K('tuer_knarrt', 0, 1.3, aus=.5), .20, .3, 1.3); F(b('treppe2', .9), K('diele_knarrt', .4, 2.8, aus=.4, tempo=1.07), .24, .1, 1.3); F(b('buecken', .1), K('stoff', .2, 1.8), .09)
F(b('loch2', .9), K('kratzen_1', .4, 2.6, hi=4200, aus=.5), .07, 0, 1.2); ticken(b('half1', .3), b('half1', 2.2), .15, .19, 0); ticken(b('flur3', .5), b('flur3', 3.6), .08, .27, 0); F(b('half1', .0), K('sog_schnitt_1', 0, 2.2, aus=.8), .16)
F(b('zurueck1', .1), K('stoff', 0, 2.7), .16, -.1); F(b('notruf1', .3), K('stoff', .8, 1.6), .06)
for i, d in enumerate((0, .42, .84, 1.5, 1.95, 2.5, 3.0)): H(e('schrei', .15 + d), EIN('faust_tuer_%d' % (1 + i % 5), hi=3200), .62 if i < 3 else .38, 'Faust Kellertuer', -.15, 1.6)
F(b('stimme', .15), K('stoff', 0, 1.6), .11); leg(fx, e('dschlag', .30), EIN('faust_tuer_4', .6, hi=3000), .5, 0, 1.4); H(e('dschlag', .30), K('faust_tuer_2', 0, 1.2, hi=2600, aus=.3), .95, 'Schlag durch den Boden', 0, 1.4)
H(b('klinke1', .95), K('klinke_1', 0, 1.0, aus=.2), .34, 'Klinke runter', -.05, 1.0); H(b('klinke1', 1.75), K('klinke_ruettelt', 0, .7, aus=.2), .26, 'Klinke am Anschlag', -.05); H(b('klinke1', 2.85), K('klinke_2', 0, .6, aus=.2), .20, 'Klinke hoch', -.05)
H(e('schlag', 1.6), FZ(3), .55, 'Schlag nach', -.15, 1.6); F(e('schlag', .95), K('stromausfall_1', 0, 1.6, aus=.7), .16)
tippen(za('K2b', -.12)); ticken(b('jede', .3), b('jede', 3.2), .10, .29, 0)
F(b('schatten1', .5), K('diele_knarrt', .6, 2.0, hi=2600, aus=.4), .14, -.1); F(b('arm1', .25), K('papier', .1, 3.2, aus=.4), .24, -.1); F(b('arm1', 2.6), K('kratzen_1', 1.0, 3.6, hi=5200, aus=.5), .13, -.1); F(b('arm2', .2), K('papier', .6, 3.3, tempo=.85, aus=.5), .17); F(b('arm2', 2.6), K('kratzen_1', 3.0, 5.0, hi=4600, aus=.5), .11)
H(b('stoss1', 1.05), K('schaufel_holz_1', 0, .8, hi=4200), .42, 'Knie am Schreibtisch', .15)
F(b('eis', .1), K('holz_frost_1', 1, 5.2, aus=1), .22, -.1); F(e('pust', .0), K('wind', 4, 9.5, hi=3600, ein=.35, aus=1.2), .30); F(e('pust', .05), K('atem_schacht_1', 0, 1.35, lo=250, aus=.4), .42); tippen(b('wahl1', .75)); F(b('draussen', .5), K('vorhang_1', 0, None), .12)
H(b('griff', .95), K('riegel_2'), .26, 'Fenstergriff', 0, .7); F(b('griff', 1.35), K('klassentreffen_fenster_auf', .4, 3.2, aus=1.4), .24)
ticken(b('kante1', .3), b('klammern1', 1.35), .10, .23, 0); F(b('lernt', .1), K('papier', .2, 2.8, lo=600, aus=.5), .14); ticken(b('lernt', .4), b('pyjama'), .07, .26, 0); F(b('nichts', .6), K('stoff', .3, 1.6), .05)
F(b('renn3', 1.8), K('kratzen_1', 0, 4.2, hi=5600, aus=.6, tempo=1.25), .11, .3)
for t0, t1 in ((b('renn3', .9), b('schatten2', .1)),): ticken(t0, t1, .09, .085, .3)
F(b('kletter1', .3), K('mama_blech', .3, 1.7, hi=2400, aus=.5), .12, .2)
for i, d in enumerate((.35, 1.05, 1.75)): H(b('kletter1', d), EIN('turm_schritt_eisen', .3, hi=2600, tempo=1 + .06*i), .20, 'Tritt am Lkw', .1)
F(b('kletter2', .1), K('stoff', 0, 1.8), .13); H(b('kletter2', 3.70), K('autotuer_1'), .60, 'Tuer zu', -.2, .8); H(b('zu1', .68), K('riegel_1', hi=6000), .30, 'Knopf', -.2, .4); H(b('zu1', 1.36), K('lichtschalter_1'), .45, 'Licht aus', 0, .3)
for i, d in enumerate((.5, .95, 1.35)): H(b('rums1', .25 + d), FZ(i + 1), .58, 'Faeuste', -.3 + .3*i)
# Handy: hinlegen, aufnehmen, in die Tasche und heraus
H(b('stoss1', .56), K('schaufel_holz_1', 0, .25, hi=2600), .17, 'Handy auf den Tisch', .1, .5)
F(b('wahl0', .15), K('stoff', .2, .8), .07); F(b('schleicht', .2), K('stoff', .4, 1.2), .05); F(b('boden', .3), K('stoff', 0, 1.8), .10); F(b('schlag1', .15), K('stoff', .8, 2.0, hi=2600), .08, -.1, 1.4)
for t_ in (b('draussen', 1.1), b('tuer2', .65), b('daumen1', .1), b('klingel1', .95)): F(t_, K('stoff', .3, 1.1, lo=300), .12, -.05, .5)
for t_ in (b('spiegel1', .4), b('klapp1', .4), b('neu2', .3), b('auf1', .5)): F(t_, K('stoff', 0, 1.4), .09)
def pochen(a, z, g, takt=.62):
    t, i = a, 0
    while t < z: H(t, FZ(i), g, 'Klopfen', (-.4, .4)[i % 2]); t += takt*(1 + .2*((i*5 % 3) - 1)); i += 1
F(b('ende21', .3), K('mast_aechzt_1', 0, 3.4, hi=1800, aus=.9), .07)
F(b('daumen1', .1), K('stoff', .3, 1.3), .08); tippen(za('K0b', -.12)); ticken(b('andere', .5), b('klapp1'), .12, .2, .35)
F(b('klapp1', .22), K('papier', 0, 1.2, aus=.2), .34, .3); H(b('klapp1', .82), K('knochen_brechen_1', 0, 1.0, aus=.3), .42, 'Klappt zusammen', .3)
ticken(b('klapp1', .95), b('lang1'), .11, .08, .3); F(b('klapp1', 1.0), K('kratzen_1', 0, 5.0, hi=6000, aus=.8, tempo=1.2), .11, .25)
F(b('lang1', .3), K('holz_frost_1', 5, 9, hi=5000, aus=.8, tempo=.8), .26, .3); F(b('lang1', .4), K('papier', 0, 3.2, tempo=.8, aus=.6), .20, .3); F(b('lang1', 2.0), K('mama_blech', 1, 3.6, hi=3000, aus=.8), .15, .3)
for i in range(5): H(b('dach1', .35 + .62*i), EIN('faust_tuer_%d' % (1 + i), .45, hi=1500), .52, 'Schritt Dach', .5 - .25*i); leg(fx, b('dach1', .37 + .62*i), K('mama_blech', .5 + i, 1.2 + i, hi=3800, aus=.3), .26, .5 - .25*i, .4)
F(b('kopf1', 1.1), K('glas_zerbricht_3', 0, None, lo=1200), .20); F(b('leer1', .2), K('holz_frost_1', 2, 4, lo=900, aus=.7), .08)
H(za('E35', 1.55 + .14), K('riegel_3', hi=6000), .32, 'Knopf hoch', -.2, .4)
H(b('auf1', .10), K('autotuer_2'), .40, 'Tuer auf', -.2); F(b('auf1', .6), K('stoff', 0, 1.8), .18, -.1); H(b('auf1', 2.03), K('autotuer_3'), .62, 'Tuer zu', -.2)
F(b('gewendet'), K('auto_innen', 3, 3 + BI['gewendet']['b'] - BI['gewendet']['a'], hi=2600, ein=.1, aus=.1), .42); F(b('gewendet', .2), K('motor_start_1', 1.8, 5.6, hi=2200, ein=.2, aus=.3), .25)
for i, d in enumerate((.5, .82, 1.14)): H(b('klopf1', d), K('klopfen', 0, .5, hi=6000, tempo=1.05 + .03*i), .55, 'Klopfen unten', .5)
F(b('junge1', .3), K('papier', .2, 2.8, aus=.5), .12, .4); F(b('junge1', .6), K('kratzen_1', 2, 4.4, hi=5000, aus=.6), .12, .4); ticken(b('junge3', .2), b('code2'), .10, .25, .4)
ST = [q for q in P.get('schalter', [])] or [e('schalter', .32), e('schalter', .94)]
for q in ST: H(q, K('turm_schalter', 0, .5), .46, 'Schalter', .05, .4)
leg(fx, b('fern1', .1), K('stromausfall_1', .1, 1.2, lo=200, aus=.8), .13, 0)
for t, d, g in ((b('rollt1', .2), 5.2, .42), (b('fern2', .8), 2., .10)): F(t, K('turm_reissen_brennen', .5, .5 + d, aus=.8), g, .1)
F(b('hand1', .1), K('stoff', .5, 1.4), .06)
RG = np.random.default_rng(5)
for i in range(16): t = b('asche1', .55 + 2.6*(i/15)**1.25 + .05*RG.random()); leg(fx, t, KL[i % len(KL)], .24*(1 - .035*i), .3*RG.uniform(-1, 1), .8)
t = b('klingel1', .25)
while t < b('nimmt1', 1.2): leg(fx, t, K('klassentreffen_klapphandy', .75, 2.55, lo=300, aus=.08), .13 if za('E40') - .4 < t < zb('E40') else .30, .1, .5); leg(fx, t, K('handy_vibriert', 0, 1.6, aus=.2), .14, .1, .4); t += 2.6
F(b('nimmt1', .5), K('stoff', .2, 1.8), .09); F(b('fenster3', .5), K('klassentreffen_fenster_auf', 1, 2.6, aus=.3), .14); H(b('fenster3', 1.86), K('schublade_zu_1'), .30, 'Fenster zu', 0, .5)
ticken(b('kante2', .2), zb('E42', .4), .16, .22, 0); ticken(b('gelernt', .2), b('gelernt', 1.6), .07, .3, 0); F(b('haelt1', .05), K('stoff', 0, .9), .09)
H(b('klick1', .10), K('lichtschalter_1'), .85, 'Klick Innenleuchte', 0, .3)
ticken(b('reiss1', .5), b('ende1', .1), .26, .07, 0); F(b('reiss1', .3), K('papier', 0, 1.8, aus=.4), .4); F(b('ende1', .0), K('neonroehre', 0, 5.8, aus=1.2), .07)
t = b('ende1', .9)
while t < D - .4: leg(fx, t, K('klassentreffen_klapphandy', .75, min(2.55, .75 + D - t - .05), lo=300, hi=2200 if t < b('ende3') else None, aus=.08), .12 if t < b('ende3') else .26, 0, .5); leg(fx, t, K('handy_vibriert', 0, min(1.6, D - t - .05), aus=.2), .10 if t < b('ende3') else .20, 0, .4); t += 2.2
# ---------------------------------------------------------------- Schritte (genau auf den Fuss) und Atem
SJ = json.load(open(B + '/schritte.json')) if os.path.exists(B + '/schritte.json') else []
barf = {'emil': 'hausschuh'}; laut = lambda t, wer: {'platz': .8, 'garten': .6, 'schnitt': .5}.get(ort(t), 1)
if SJ:
    f2 = np.zeros((N, 2)); ER += Schritte(KO).setze(f2, SJ, {'zimmer': 'dielen', 'schnitt': 'dielen', 'flur': 'holz', 'garten': 'kies', 'strasse': 'stein', 'platz': 'stein', 'kabine': 'holz', 'land': 'kies'}, .14, {}, laut); fx += f2.astype(F4)
AJ = json.load(open(B + '/atem.json')) if os.path.exists(B + '/atem.json') else []
if AJ:   # nur Papa keucht hoerbar; der rennende Junge ist die Kopie und atmet nicht
    from atem import atme
    f2 = np.zeros((N, 2)); q = [a for a in AJ if str(a[2]) == 'papa']
    if q: ER += atme(f2, q, 'mann', .07, None, KO)
    fx += f2.astype(F4)
# ---------------------------------------------------------------- Klangteppiche
def teppich(a, z, n, ab, g, ein=2., aus=1.5, hi=6000):
    x = K(n, ab, None, 40, hi, 0, 0); d = z - a
    if len(x) < d*SR: x = endlos(n, d, ab, 40, hi)*3
    x = x[:int(d*SR)]; x = x/np.sqrt((x**2).mean() + 1e-9)*g; i, o = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2); x[:i] *= np.linspace(0, 1, i)**1.5; x[-o:] *= np.linspace(1, 0, o)
    leg(mus, a, x, 1, 0, 0)
for q in [(.0, b('schreck1'), 'spannung_teppich_1', 2, .040, 1), (b('schreck1', .5), b('haus1', .5), 'drone_dunkel', 4, .045, .3), (b('knall1', .5), b('lauscht1', .6), 'spannung_teppich_2', 0, .022), (b('zweimal', .5), za('D0', -.1), 'geigen_steigen_1', 2, .030), (b('tickt'), b('auflegt', 1), 'spannung_teppich_1', 6, .034),
          (b('schleicht'), b('buecken'), 'drone_dunkel', 2, .040), (b('loch2'), b('half1', .3), 'geigen_steigen_2', 4, .045, 1.5, .1), (b('half1', .3), b('notruf1'), 'spannung_teppich_2', 8, .046, .1), (za('K2', -.3), za('N3'), 'spannung_teppich_1', 10, .032), (b('keller1'), za('E13', 3), 'drone_dunkel', 10, .040, .3), (b('klinke1'), e('schlag', .2), 'geigen_steigen_1', 0, .036),
          (b('sprach1', 1), b('gehoert'), 'spannung_teppich_2', 2, .032), (b('neu1'), b('schatten1'), 'drone_dunkel', 14, .030), (b('arm1', .4), b('stoss1', .1), 'geigen_steigen_2', 0, .044), (b('pustet1'), b('griff'), 'spannung_teppich_1', 3, .030), (b('haus2', 1), b('kipp1', .3), 'spannung_teppich_2', 6, .034), (b('kipp1', 1.4), b('schwarz', -.3), 'drone_dunkel', 6, .044, .5, .4),
          (b('renn1', .05), b('spiegel1', .3), 'spannung_teppich_1', 0, .058, .3), (b('machauf'), b('spielt'), 'spannung_teppich_2', 4, .036, 1), (b('scheibe1'), b('klapp1'), 'geigen_steigen_1', 1, .038), (b('klapp1'), b('still51'), 'spannung_teppich_1', 8, .050, .3, .4), (b('klopf1', .5), b('schalter1'), 'spannung_teppich_2', 10, .036, .4), (b('rollt1'), b('vorbei1'), 'drone_dunkel', 8, .036, .6),
          (b('inne1', .4), b('nimmt1'), 'geigen_steigen_2', 1, .030), (b('starr1'), b('mund1'), 'spannung_teppich_1', 4, .034), (b('mund1'), b('klick1', -.6), 'geigen_steigen_1', 5, .026, 3, .2), (b('ende1', .3), D, 'drone_dunkel', 16, .040, .8, .8)]: teppich(*q)
# ---------------------------------------------------------------- Herz: laut in jedem Angstmoment, nur die beiden Handy-Aufnahmen
hx = K('herzschlag_handy', aus=0); hh = np.convolve(np.abs(hx), np.ones(960)/960, 'same')[::480]; gross = np.flatnonzero((hh[1:-1] > hh[:-2]) & (hh[1:-1] >= hh[2:]) & (hh[1:-1] > .45*hh.max())) + 1
anf = [gross[0]]
for q in gross[1:]:
    if q - anf[-1] > 55: anf.append(q)
DOPPEL = []
for q in anf[1:-1]: i = max(0, q*480 - int(.06*SR)); x = np.array(hx[i:i + int(.46*SR)]); x[:240] *= np.linspace(0, 1, 240); m = int(.12*SR); x[-m:] *= np.linspace(1, 0, m); DOPPEL.append(x/np.abs(x).max())
def pump(a, z, s0, s1, g0=.6, g1=.9):
    t, i = a, 0
    while t < z - .1: q = (t - a)/(z - a); x = DOPPEL[i % len(DOPPEL)]; leg(herz, t - anschlag(x), x, g0 + (g1 - g0)*q, 0, 0); HZ.append(round(t, 3)); t += s0 + (s1 - s0)*q; i += 1
for q in [(1.0, b('schreck1', -.6), .72, .56), (b('schreck1', 2.1), b('haus1', -.1), .48, .58), (b('knall1', 1.3), b('kalender', 1.2), .6, .75), (e('still', .1), b('fuss1', -.3), .8, .7), (b('begreift', .3), b('auflegt', 1.3), .7, .55), (e('gehen', .2), b('buecken', 1.6), .66, .56), (b('loch2', .2), za('N0', -.2), .62, .46), (za('N0'), za('N3', 1), .52, .55), (b('stimme', .3), e('schlag', .1), .62, .5),
          (e('still2', .1), za('K2b', -.4), .62, .72), (b('schatten1', .1), b('stoss1', -.1), .62, .44), (b('stoss1', 2.6), za('K3', -.1), .42, .5), (za('E20'), b('griff', .2), .58, .62), (b('rasen1', .4), b('kipp1', .05), .66, .5), (b('kipp1', 1.7), b('schwarz', -.2), .42, .56), (b('renn1', .3), b('kletter1'), .44, .42), (b('zu1', 1.9), b('rums1', -1.7), .5, .62), (b('rums1', 2.4), b('daumen1', 1.6), .42, .52),
          (b('andere', .3), b('still51', .2), .52, .42), (b('kopf1', 1.8), b('papa1', .8), .42, .56), (b('klopf1', 1.4), b('schalter1'), .48, .5), (b('inne1', .5), b('klingel1'), .8, .7), (b('starr1', .2), b('mund1', 1.3), .74, .56), (b('haelt1', .1), b('klick1', -.9), .52, .42)]: pump(*q)
# ---------------------------------------------------------------- Mischung: Sprache immer vorn, Herz darunter, Rest leiser
nl = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
h = np.sqrt(np.convolve(st.mean(1)[::48]**2, np.hanning(121)/np.hanning(121).sum(), 'same')); rede = np.interp(np.arange(N), np.arange(len(h))*48, np.clip(h/.04, 0, 1)).astype(F4)[:, None]
hu = np.sqrt(np.convolve(herz.mean(1)[::48]**2, np.ones(900)/900, 'same')); hz = np.interp(np.arange(N), np.arange(len(hu))*48, np.clip(hu/.05, 0, 1)).astype(F4)[:, None]
for t, d in SCH:
    for z in (mus, bett, herz): stille(z, t, d, .25, 0.)
    if t > D - 12: stille(fx, t, .30, .1, 0.)
q = int(b('schwarz')*SR); q2 = int(b('renn1')*SR)
for z in (mus, bett, herz, fx): z[q:q2] = 0
mus *= (1 - .45*rede)*(1 - .5*hz); bett *= (1 - .35*rede)*(1 - .3*hz); fx *= (1 - .62*rede)*(1 - .3*hz); herz *= 1 - .66*rede
# der Nachklang eines Schrecks geht unter den Satz, der danach kommt (sonst fehlen dessen erste Woerter)
rv = np.max([np.roll(rede, -int(k*SR), axis=0) for k in (0, .06, .12, .18)], axis=0); frei = np.ones((N, 1), F4)
for t, _ in SCH: frei[int(t*SR):int((t + .95)*SR)] = 0
u = np.convolve(frei[::48, 0], np.ones(150)/150, 'same'); sch *= 1 - .88*rv*np.interp(np.arange(N), np.arange(len(u))*48, u).astype(F4)[:, None]
if os.environ.get('KURZ'):   # Kuerzungen nach Regel 56: Musik lang ueberblendet, Herz im Takt, alles andere knapp
    import importlib; kz = importlib.import_module('hp-kurz'); st, fx, sch, rede = [kz.spur(x, SR, .05) for x in (st, fx, sch, rede)]; bett = kz.spur(bett, SR, .6); mus = kz.spur(mus, SR, 1.4); herz = kz.herz(herz, SR, HZ); HZ = kz.herzzeiten(HZ)
    ER = [(kz.ab(e[0]), *e[1:]) for e in ER if not any(a <= e[0]*30 < b for a, b in kz.WEG)]; SCH = [(kz.ab(t), d) for t, d in SCH]; Z = {k: {**z, 'a': kz.ab(z['a']), 'b': kz.ab(z['b'])} for k, z in Z.items()}
    N = min(map(len, (st, fx, sch, bett, mus, herz))); st, fx, sch, bett, mus, herz = [x[:N] for x in (st, fx, sch, bett, mus, herz)]; D = N/SR
m = st*.95 + mus + bett + fx + herz*.52; print('Pegel  Stimme %.1f  Musik %.1f  Raum %.1f  Geraeusche %.1f  Herz %.1f  Schreck %.1f' % tuple(nl(x) for x in (st, mus, bett, fx, herz, sch)))
for c in (0, 1): m[:, c] = filt(m[:, c], 28)
# Lautheit ebnen: kein Wort und kein Geraeusch ausserhalb der Schrecks ragt heraus, damit die Schrecks deutlich lauter sind
from schreckton import moment
for _ in range(2):
    L = moment(m); laut0 = np.median(L[L > -45]); zu = np.clip(L - (laut0 + 2.7), 0, None); g = np.convolve(np.maximum.reduce([np.roll(zu, k) for k in range(-9, 10, 3)]), np.hanning(17)/np.hanning(17).sum(), 'same')
    m *= np.interp(np.arange(N)/480, np.arange(len(g)), 10**(-g*.95/20)).astype(F4)[:, None]
m = np.tanh(m*1.1)/1.1; [stille(m, t, .28, .1, .05) for t, _ in SCH]; sf.write(B + '/roh.wav', m.astype(F4), SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); sf.write(B + '/effekte.wav', (fx + sch*.8).astype(F4), SR)
json.dump(sorted(ER), open(B + '/ereignisse.json', 'w')); open(B + '/schreck.txt', 'w').write(' '.join('%.3f' % t for t, _ in SCH)); json.dump(HZ, open(B + '/herz.json', 'w')); json.dump([[z['a'], z['b']] for z in Z.values()], open(B + '/sprache.json', 'w'))
b1 = lambda x: filt(x.mean(1), 300, 4000); s1, r1 = b1(st), b1(m - st*.95); A = [(k, nl(s1[int(z['a']*SR):int(z['b']*SR)]) - nl(r1[int(z['a']*SR):int(z['b']*SR)])) for k, z in Z.items()]
print('Saetze unter 10 dB Abstand:', ', '.join(f'{k} {d:.0f}' for k, d in A if d < 10) or 'keine')
